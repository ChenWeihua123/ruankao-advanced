from pathlib import Path
import sys
sys.path.insert(0,'/workspace/scratch/pmpro')
from brvideo import canvas
import json, numpy as np, time, subprocess as sp, os, shutil, av, wave, re, warnings
from fractions import Fraction
from av.video.reformatter import VideoReformatter
from PIL import Image
D=Path('deep');plans=D/'plans'
web=Path('/workspace/ruankao-advanced/web')
base=Path('/workspace/ruankao-advanced/信息系统项目管理师/高项专题/全章串讲')
out=base/'视频'
site=Path('/workspace/sites/ke-du/dist')
still=D/'pictures'
for d in [out,still]:d.mkdir(parents=True,exist_ok=True)
rate=12;FR=4000
def load(n):return json.loads((plans/f'{n}.json').read_text())
def wav(o):
 k=o['kind']
 if k=='intro':return D/'audio'/('i'+o['file'].rsplit('/n',1)[1].split('.')[0]+'.wav')
 if k=='series':return Path("work")/(o['file'].split('/')[-1][:-4].replace('-','.')+'.wav')
 if k=='clinic':return Path('clinic/work')/(o['file'].split('/')[-1][:-4]+'.wav')
def pts(v):
 with av.open(str(v))as c:
  b=c.streams.video[0].time_base*12
  ts=sorted(int(p.pts*b)for p in c.demux(video=0) if p.pts!=None)
  assert ts[0]==0 and len(set(ts))==len(ts)and all(x-y<=25 for x,y in zip(ts[1:],ts)),v
  return set(ts)
def checks():
 d={};ct=[0,0];count=0;z=[]
 for n in range(1,27):
  p=load(n);files={}
  for o in p['items']:
   f=wav(o);k=o['kind']
   if not f:continue
   count+=1
   with wave.open(str(f),'rb')as w:
    assert w.getsampwidth()==2 and w.getframerate()==48000 and w.getnchannels()==1 and w.getnframes()%FR==0
    assert o['a']==files.get(f,[0])[0] and o['b']<=w.getnframes()/FR
    files[f]=(o['b'],w.getnframes()//FR)
    w.setpos(o['a']*FR)
    dat=np.frombuffer(w.readframes(FR*o['len']),'<i2').astype('i4')
    if abs(dat).max()<200:z.append((n,o['key'],'zero'))
    if max(abs(dat[:240]).max(),abs(dat[-240:]).max())>100:z.append((n,o['key'],int(abs(dat[:240]).max()),int(abs(dat[-240:]).max())))
   if k=='intro':continue
   f=o['file']
   if f not in d:
    a=pts(site/f);b=pts(web/f)
    assert a<=b,(f,sorted(a-b)[:12])
    d[f]=(a,b);ct[0]+=len(a);ct[1]+=len(b)
   a,b=d[f]
   assert o['a'] in b and o['a'] in a,(f,o['key'],o['a'])
   if o['kind']=='clinic':
    assert o['reveal']-o['start']+o['a'] in b
  assert all(a==b for a,b in files.values()),[p['n'],[(str(i),a,b)for i,(a,b)in files.items()if a!=b]]
 print('checked',len(d),count,ct,len(z),z[:16])
def pictures(n,full=False):
 plan=load(n);goals={}
 for o in plan['items']:
  key=o["key"]
  if o['kind']=='intro':goals[o['start']+o['len']//2]=key
  if o['kind']=='end':goals[o['start']+48]=key
  if o['kind']=='card' and (o['idx']==2 or key in ['p2','p84','p234','p329','p334','p348','p369','p370','p371','p505','p529','p668','p691','p790','p791']):
   goals[o['start']]=key+'A';goals[o['reveal']+60]=key+'B';goals[o['solve']]=key+'C'
 for line in (plans/f'{n}.jsonl').open():
  f,k,ops=json.loads(line)
  if f in goals:
   pic=canvas(ops)
   pic.resize((896,504),Image.Resampling.LANCZOS).save(still/f'{n}-{goals[f]}.png')
   del goals[f]
  elif full and k:canvas(ops)
 assert not goals
 print(n,'checked',flush=True)


def sources(plan):
 # Insert every original online animation frame from the higher resolution offline masters.
 # The clinic uses the offline calendar directly. The series has an additional lossless 12 Hz master.
 index={};nexts={}
 cv=VideoReformatter()
 def get_frames(f,source):
  keep=None if source=='clinic' else pts(site/f)
  with av.open(str(web/f))as c:
   v=c.streams.video[0];v.cctx.thread_count=1
   assert v.cctx.width==1280 and v.cctx.height==720
   for vf in c.decode(video=0):
    sample=vf.pts*v.time_base*12
    assert sample.denominator==1
    if keep is None or int(sample)in keep:
     yield int(sample),vf
 def card(ops):
  pic=canvas(ops)
  frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
  return cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
 with (plans/(str(plan['n'])+'.jsonl')).open() as fp:
  item=next(fp,None)
  for o in plan['items']:
   f=o.get('file');k=o['kind']
   if k in ['series','clinic']:
    if f not in index:
     index[f]=get_frames(f,k)
     nexts[f]=next(index[f])
    assert nexts[f][0]==o['a']
    while nexts[f] and nexts[f][0]<o['b']:
     pt,vf=nexts[f]
     x=o["start"]+pt-o['a']
     assert x>=o['start'] and x<o['stop']
     yield x,x in (o['start'],o.get('reveal')),vf
     nexts[f]=next(index[f],None)
   else:
    first=True
    while item is not None:
     x,key,ops=json.loads(item)
     if x>=o['stop']:break
     assert not first or x==o['start']
     first=False
     yield x,key,card(ops)
     item=next(fp,None)
    assert not first
  assert item is None and not any(nexts.values())
def pcm(o):
 f=wav(o)
 if not f:return bytes(FR*2*o['len'])
 with wave.open(str(f),'rb')as inp:
  inp.setpos(FR*o['a'])
  raw=inp.readframes(o['len']*FR)
  assert len(raw)==o['len']*FR*2
  return raw
def verif(p,mp,count=None):
 tags=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',str(mp)]))
 info=tags['streams'];units=tags['chapters'];assert len(units)==len(p['items']),(len(units),len(p['items']))
 for ch,o in zip(units,p['items']):
  assert abs(float(ch['start_time'])-o['start']/12)<.002 and abs(float(ch['end_time'])-o['stop']/12)<.002 and o['label'] in ch['tags']['title'],ch
 assert info[0]['codec_name']=='h264' and info[1]['codec_name']=='aac'
 assert info[0]['width']==1280 and info[0]['height']==720
 if count:assert int(info[0]['nb_frames'])==count
 assert all(abs(float(x['duration'])-p['ticks']/12)<.05 for x in info[:2]),(info[0]['duration'],info[1]['duration'],p['ticks']/12)
 assert '全章串讲' in tags['format']['tags']['title']
 with av.open(str(mp))as c:
  v=c.streams.video[0]
  times={int(pack.pts*v.time_base*12):pack.is_keyframe for pack in c.demux(video=0)if pack.pts!=None}
  for o in p['items']:
   assert times[o['start']]
   if o.get('solve'):assert times[o['solve']]and times[o['reveal']]
   if o.get('reveal') and o['kind']=='clinic':assert times[o['reveal']]
  assert max(times)==p['ticks']-1
 return int(info[0]['nb_frames'])
def make(n):
 t=time.time();m=load(n);stem=f'j{n}';path=D/(stem+'.tmp.mp4');dest=out/(stem+'.mp4')
 vid=av.open(str(path),'w')
 stream=vid.add_stream('libx264',rate=12)
 cc=stream.codec_context;cc.width=1280;cc.height=720;cc.pix_fmt='yuv420p'
 cc.time_base=Fraction(1,12);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
 cc.thread_count=1
 cc.options={'preset':'fast','crf':'19','x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.39:deblock=-1,-1:rc-lookahead=15:ref=3'}
 cc.gop_size=1000
 count=0;last=-1
 for i,key,frame in sources(m):
  frame.pts=i;frame.time_base=Fraction(1,12)
  frame.pict_type=av.video.frame.PictureType.I if key else av.video.frame.PictureType.NONE
  count+=1;assert last<i<=last+25,(last,i,n);last=i
  for packet in stream.encode(frame):vid.mux(packet)
 for packet in stream.encode():vid.mux(packet)
 vid.close()
 assert last==m['ticks']-1
 meta=D/(stem+'.ffmeta');lines=[';FFMETADATA1']
 for o in m['items']:
  value=re.sub(r'([=#;\\])',r'\\\1',o['label'])
  lines.extend(['[CHAPTER]','TIMEBASE=1/12',f'START={o["start"]}',f'END={o["stop"]}','title='+value])
 meta.write_text('\n'.join(lines)+'\n',encoding='utf8')
 tmp=D/f'{stem}.done.mp4'
 cmd=['ffmpeg','-v','error','-y','-threads','1','-i',str(path),'-f','s16le','-ar','48000','-ac','1','-i','pipe:0','-f','ffmetadata','-i',str(meta),'-map','0:v','-map','1:a','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','32000','-b:a','52k','-metadata','title=高项全章串讲 · '+m['title']+' · '+m['theme'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=信息系统项目管理师 · 原创串讲与自主练习 · 合成普通话、中文字幕、静音图解','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲师','-movflags','+faststart',str(tmp)]
 with sp.Popen(cmd,stdin=sp.PIPE)as pr:
  for o in m['items']:pr.stdin.write(pcm(o))
  pr.stdin.close();assert not pr.wait()
 verif(m,tmp,count)
 os.replace(tmp,dest)
 shutil.copyfile(plans/f'{n}.srt',out/f'{stem}.srt')
 print(n,len(m['items']),count,m['ticks']/12,dest.stat().st_size,'render',round(time.time()-t,2),flush=True)
 path.unlink()

def job(n):
 if 'pictures' in sys.argv:pictures(n,'full'in sys.argv)
 if 'encode'in sys.argv:make(n)
 if 'verify' in sys.argv:print(n,verif(load(n),out/f'j{n}.mp4'),flush=True)
if __name__=='__main__':
 from multiprocessing import get_context
 if 'checks' in sys.argv:checks()
 ns=[int(i)for i in sys.argv if i.isdigit()]
 if 'all'in sys.argv:ns=list(range(1,27))
 if ns:
  with get_context('fork').Pool(int(os.environ.get('WORKERS','3')),maxtasksperchild=2) as pool:pool.map(job,ns,chunksize=1)
