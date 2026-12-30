"""从成品时间表跳到每个真实 MP4。独立核对开头、停留的全景、最后一帧和接片。"""
import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path, PurePosixPath

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools/validation'))
from local_media import export_paths, checked_path
from start import TITLE, TABLE, SCREEN

BASE=ROOT/'exports'
PROJECT=BASE/TITLE
FPS=24
COUNT=Counter(film=77,change=76,concept=189,case=191,study=788,solve=238,relay=11,explain=487)
CACHE=ROOT/'tools/local/route/seek'
FORMAT=1

def timestamp(text):
    """表格按最近的毫秒显示，首尾应能还原到唯一帧。"""
    assert re.fullmatch(r'\d{2}:[0-5]\d:[0-5]\d\.\d{3}',text),text
    h,m,s,ms=map(int,re.split(r'[:.]',text))
    millis=((h*60+m)*60+s)*1000+ms
    frame=round(millis*FPS/1000)
    assert round(frame*1000/FPS)==millis,text
    return frame

def plan():
    config=(ROOT/'web/route/index-data.js').read_text(encoding='utf-8')
    expected=export_paths(json.loads(config.split('=',1)[1].strip().rstrip(';')))
    screen=(PROJECT/SCREEN).read_text(encoding='utf-8')
    data=json.loads(screen.split('id="library">',1)[1].split('</script>',1)[0])
    assert data['fps']==FPS and len(data['files'])==len(expected)==230
    raw=(PROJECT/TABLE).read_text(encoding='utf-8-sig')
    rows=list(csv.DictReader(io.StringIO(raw),delimiter='\t'))
    assert len(rows)==len(data['clips'])==2057
    cuts=defaultdict(list)
    links=defaultdict(set)
    counts=Counter()
    locations=set()
    total=subs=0
    for i,(row,item)in enumerate(zip(rows,data['clips']),1):
        source=row['相对影片位置']
        rel=PurePosixPath(source)
        assert rel.as_posix()==source and not rel.is_absolute()and '\\' not in source,source
        if rel.parts[0]=='视频':
            name=TITLE+'/'+source
        else:
            assert rel.parts[0]=='..'and len(rel.parts)==3,source
            name=PurePosixPath(*rel.parts[1:]).as_posix()
        assert name in expected,name
        video=data['files'][item['index']]
        assert video['file']==source and row['主题']==item['title']
        start=int(row['起始帧'])
        stop=int(row['结束帧（不含）'])
        size=int(row['总帧数'])
        n=int(row['字幕条数'])
        assert i==int(row['顺序']) and 0<=start<stop<=video['frames']
        assert start==item['from']==timestamp(row['起点']) and stop==item['until']==timestamp(row['终点（不含）'])
        assert size==stop-start>10 and n==len(item['cues'])>0
        key=row['放映位置'].removeprefix(SCREEN+'#')
        assert key==item['key']and key not in locations and row['放映位置']==SCREEN+'#'+key
        locations.add(key)
        kind=key.split('/',1)[0]
        counts[kind]+=1
        total+=size
        subs+=n
        cuts[name].append((start,stop,kind))
        origin=row['原讲解集号']
        if origin:
            assert re.fullmatch(r'\d\d',origin)and item['origin']==origin
            at=timestamp(row['回看起点'])
            assert at==round(item['at']*FPS)
            links[TITLE+'/视频/'+origin+'.mp4'].add(at)
        else:
            assert not row['回看起点'] and kind in {'film','relay'}
    assert set(cuts)==expected and counts==COUNT and total==3021873 and subs==24377
    assert set(links)<=set(cuts)and sum(map(len,links.values()))==430
    for name,spans in cuts.items():
        spans.sort()
        assert spans[0][0]==0 and len({k for a,b,k in spans})==1
        assert all(x[1]==y[0]for x,y in zip(spans,spans[1:]))
        assert all(0<=t<spans[-1][1]for t in links[name])
    return cuts,links

def faststart(path):
    """只查顶层盒子，不能把媒体数据里碰巧出现的 moov 字样当成索引。"""
    size=path.stat().st_size
    boxes=[]
    with path.open('rb')as stream:
        at=0
        while at<size:
            stream.seek(at)
            header=stream.read(8)
            assert len(header)==8,path
            n=int.from_bytes(header[:4],'big')
            extra=0
            if n==1:
                n=int.from_bytes(stream.read(8),'big')
                extra=8
            elif n==0:n=size-at
            assert 8+extra<=n<=size-at,path
            boxes.append(header[4:])
            at+=n
        assert at==size
    assert boxes[0]==b'ftyp' and boxes.count(b'moov')==1 and b'mdat'in boxes
    assert boxes.index(b'moov')<boxes.index(b'mdat'),path

def check_video(path,cuts):
    faststart(path)
    metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json',
         '-show_entries','stream=codec_type,codec_name,avg_frame_rate,width,height,pix_fmt,nb_frames:chapter=start_time,end_time:chapter_tags=title',str(path)]))
    v,=[s for s in metadata['streams']if s['codec_type']=='video']
    audio=[s['codec_name']for s in metadata['streams']if s['codec_type']=='audio']
    kind=cuts[0][2]
    assert v['codec_name']=='h264'and v['pix_fmt']=='yuv420p'and v['avg_frame_rate']=='24/1'
    assert int(v['nb_frames'])==cuts[-1][1]
    size=(v['width'],v['height'])
    assert size==((1280,720)if kind in {'study','explain','solve'}else(1920,1080))
    assert audio==(['aac']if kind=='film'else[])
    chapters=metadata['chapters']
    assert all(ch['tags']['title'].strip()for ch in chapters)
    if kind!='film':
        assert len(chapters)==len(cuts)
        for ch,(a,b,_)in zip(chapters,cuts):
            assert abs(float(ch['start_time'])-a/FPS)<.002 and abs(float(ch['end_time'])-b/FPS)<.002,(path,a,b)
    else:
        assert len(cuts)==1 and float(chapters[0]['start_time'])==0
        assert 0<=cuts[0][1]/FPS-float(chapters[-1]['end_time'])+.002<1/FPS+.004
    return size

def sample(path,frames,size):
    """从指定位置做一次独立随机访问。保留 PTS，按原 YUV 计算像素摘要。"""
    first=frames[0]
    pos=max(0,(first-.5)/FPS)
    expr='+'.join(f'eq(n,{frame-first})'for frame in frames)
    cmd=['ffmpeg','-hide_banner','-nostdin','-loglevel','error','-xerror','-threads','1','-filter_threads','1',
         '-ss',f'{pos:.6f}','-copyts','-i',str(path),'-map','0:v:0','-an','-frames:v',str(len(frames)),
         '-vf',"select='"+expr+"'",'-fps_mode','passthrough','-c:v','rawvideo','-threads','1',
         '-pix_fmt','yuv420p','-f','framehash','-hash','sha256','-']
    raw=subprocess.check_output(cmd,text=True)
    assert '#tb 0: 1/24'in raw.splitlines() and '#dimensions 0: %dx%d'%size in raw.splitlines()
    values=[]
    for row in csv.reader(raw.splitlines(),skipinitialspace=True):
        if not row or row[0].startswith('#'):continue
        stream,dts,pts,duration,length,h=row
        assert stream=='0'and dts==pts and duration=='1'and int(length)==size[0]*size[1]*3//2
        assert re.fullmatch(r'[0-9a-f]{64}',h)
        values.append((int(pts),h))
    assert [i for i,_ in values]==frames,(path,frames,values)
    return values

def inspect(path,cuts,links):
    size=check_video(path,cuts)
    first={a for a,b,k in cuts}
    finish={b-1 for a,b,k in cuts}
    origin={}
    # 先在每段开头单独定位，再连续解码上一段的尾部。两个路径取出的接片帧应完全一致。
    for frame in sorted(first|links):
        origin[frame]=sample(path,[frame],size)[0][1]
    transitions=0
    for a,b,k in cuts:
        pts=[b-10,b-1]
        if b in first:pts.append(b)
        captured=sample(path,pts,size)
        if len(pts)==3:
            assert captured[-1][1]==origin[b],(path,'接片不符',b)
            transitions+=1
    assert len(finish)==len(cuts)==transitions+1
    return len(origin)+len(cuts),len(origin)+2*len(cuts)+transitions,transitions

def main():
    if not __debug__:raise RuntimeError('请启用 Python 断言')
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--plan',action='store_true',help='只对照放映页和时间表，不读取影片')
    ap.add_argument('--ready',action='store_true',help='略过尚未生成的影片')
    ap.add_argument('--fresh',action='store_true',help='不复用已核对且文件和时间表摘要都没变的结果')
    ap.add_argument('--only',choices=sorted(COUNT),nargs='+',help='仅检查指定片种')
    args=ap.parse_args()
    cuts,links=plan()
    print('放映时间表与播放器对应，230 部、2,057 个片段、430 个正课回看点。',flush=True)
    if args.plan:return
    CACHE.mkdir(parents=True,exist_ok=True)
    totals=Counter()
    for name,items in sorted(cuts.items()):
        if args.only and items[0][2]not in args.only:continue
        path=checked_path(BASE,name)
        if args.ready and not path.is_file():continue
        tag=hashlib.sha256(name.encode()).hexdigest()
        cache=CACHE/(tag+'.json')
        with path.open('rb')as stream:filehash=hashlib.file_digest(stream,'sha256').hexdigest()
        config=json.dumps([FORMAT,name,filehash,items,sorted(links[name])]).encode()
        signature=hashlib.sha256(config).hexdigest()
        data=json.loads(cache.read_text(encoding='utf-8'))if cache.exists()and not args.fresh else {}
        if data.get('signature')!=signature:
            print('核对',name,flush=True)
            visits,frames,transitions=inspect(path,items,links[name])
            data=dict(signature=signature,path=name,sha256=filehash,visits=visits,frames=frames,transitions=transitions)
            target=cache.with_suffix('.part')
            target.write_text(json.dumps(data,ensure_ascii=False)+'\n',encoding='utf-8')
            target.replace(cache)
        assert data['path']==name and data['sha256']==filehash
        assert data['transitions']==len(items)-1
        assert data['visits']==len(items)+len(links[name]|{a for a,b,k in items})
        assert data['frames']==data['visits']+2*len(items)-1
        totals.update(movies=1,clips=len(items),visits=data['visits'],frames=data['frames'],transitions=data['transitions'])
        if totals['movies']%10==0:print('已检查',dict(totals),flush=True)
    if not args.ready and not args.only:
        assert totals['movies']==230 and totals['clips']==2057 and totals['transitions']==1827
    print('实际寻址检查通过',dict(totals),flush=True)

if __name__=='__main__':main()
