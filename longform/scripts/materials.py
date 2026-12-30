"""Build the self-contained viewing materials and validate every supplied stream.

Reads only whitelisted exports. A volume has its own working player and local
playlist. It can be unpacked independently of the other archive files.
"""
from pathlib import Path
import csv,codecs,hashlib,io,json,os,sys,re,zipfile,shutil
from datetime import datetime
from guide import page,tracklist
from produce import D,ART,CAP,LOG,probe,j,titlepath,ident,sp
from verify import sha
PACK=Path('packages')
DRAFT=Path('work/pack')
COLLECTION='知序-小签的项目课'
pieces=[(1,5),(6,9),(10,13),(14,17),(18,21),(22,24)]
MAX=988_000_000
BOM=codecs.BOM_UTF8
def filehash(x):
    return sha(x)if isinstance(x,Path)else hashlib.sha256(x).hexdigest()
def table(rows):
    a=io.StringIO()
    csv.writer(a,lineterminator='\n',delimiter='\t').writerows(rows)
    return BOM+a.getvalue().encode()
def seconds(t):
    v=int(t+.5)
    return f'{v//3600:02d}:{v//60%60:02d}:{v%60:02d}'
def titleid(n):return 'Promo'if not n else f'Ch{n:02}'
def audio_identity(src):
    result=sp.check_output(['ffmpeg','-nostdin','-threads','1','-v','error','-i',str(src),'-map','0:a:0',
                                '-c','copy','-f','hash','-hash','sha256','-'],text=True)
    assert result.startswith('SHA256=')
    return result.strip().partition('=')[2]
def record(n,atlas,deep=False):
    ep=titleid(n)
    profile=j(LOG/(ep+'.checked.json'))
    movie=atlas['films'][n]
    video=D/movie['file']
    plan=j('work/plans/'+ep+'.json')
    source=D/movie['sub']
    assert profile['name']==video.name and video.stat().st_size==profile['bytes']
    assert profile['mode']=='full_decode' and profile['decoded']==profile['frames']==plan['frames']
    assert not profile['black'] and not profile['holds'] and not profile['long_silences'],(ep,profile)
    assert profile['sha256']==sha(video)
    assert profile['captions']['sha256']==sha(source)
    assert source.read_bytes()==Path('work/plans',ep+'.srt').read_bytes()
    assert profile['chapters']==len(movie['cues'])==plan['markerCount']
    assert profile['captions']['count']==plan['captionCount']
    assert abs(profile['AV_ms'])<=34
    assert abs(profile['seconds']-movie['duration']/1000)<.0011
    assert len(movie['cues'])==len(plan['units'])+2 if n else 18==len(movie['cues'])
    if deep:
        back=Path('public/mix',ep+'.m4a')
        assert audio_identity(video)==audio_identity(back),ep+' mix differs'
        if Path('work/asr/mixed').is_dir():
            readback=j(Path('work/asr/mixed')/(ep+'.json'))
            assert readback['sha256']==[sha(Path('work/plans',ep+'.json')),sha(back)],ep+' audio review pending'
            assert [r['idx']for r in readback['rows']]==list(range(len(plan['cuts'])))
            assert all((r['instrumental'] and r['peak']>.01) if c['k']=='field' else r['heard']
                      for c,r in zip(plan['cuts'],readback['rows'],strict=True)),ep+' empty audio'
    return profile
def teaser():
    f=D/'开场15秒.mp4'
    meta=probe(f)
    v,a=meta['streams']
    assert v['width']==1920 and v['height']==1080 and int(v['nb_frames'])==450
    assert a['codec_name']=='aac' and a['channels']==2
    assert all(abs(float(row['duration'])-15)<.001 for row in [a,v,meta['format']])
    assert (CAP/'开场15秒.srt').read_text().strip().split('\n\n')==(CAP/'知序-找回那一分.srt').read_text().strip().split('\n\n')[:4]
    return f
def media_info(recs):
    rows=[['文件名','时长（秒）','视频帧率','视频帧数','解码帧数','声道数','音画时长差（毫秒）','响度（LUFS）','真峰值（dBTP）','字幕条数','片内书签数','字节数','SHA-256']]
    for r in recs:
        rows.append([r['name'],f"{r['seconds']:.3f}",r['rate'],r['frames'],r['decoded'],r['channels'],r['AV_ms'],
                 r['integratedLUFS'],r['peakDBTP'],r['captions']['count'],r['chapters'],r['bytes'],r['sha256']])
    return table(rows)
def readme(ids,atlas):
    ns=[n for n in ids if n]
    if not ns:
        return '''知序 · 软考高级研习室
找回那一分

先看「开场15秒.mp4」。若想跟着做题，播放 10 分钟正片「知序-找回那一分.mp4」。
01:07 开始赶工实验，02:02 左右先暂停，在手册第 39 页填六条线路的工期。
做完后用第 40 页复盘，也可以按影片的章节标记跳到专题。

正片 1920 × 1080，30 帧/秒，中文合成旁白，立体声原创配乐。
已烧录中文字幕。另附两份同名 SRT，观看时无需重复加载。
结尾二维码通往知序的私有网站，需联网且拥有站点权限。
影片可直接离线播放。功能演示取自当时的站点版本。
本包的学习手册保留全部课程的索引，章节视频另见课程包。
'''
    total=seconds(sum(atlas['films'][n]['duration']for n in ns)/1000)
    full=len(ns)==24
    title='全 24 章' if full else f'第 {ns[0]} 至 {ns[-1]} 章'
    text=f'''知序 · 小签的项目课
信息系统项目管理师   /   {title}   /   课程时长 {total}

开始看片
1. 完整解压到一个文件夹。可以直接播放「章节」内的 MP4，或用支持 M3U8 本地列表的播放器打开「顺序播放.m3u8」。
2. 想按教材小节定位时，用浏览器打开「选课.html」。保留章节、字幕、封面与手册的相对位置。
3. 遇到浏览器限制本地文件读取，在装有 Python 3.9 或更新版本的电脑上运行「本机播放.py」。也可以在本目录运行 python3 本机播放.py，Windows 可用 py 本机播放.py。该程序只在本机提供本目录中的播放文件，无需联网，按 Ctrl+C 结束。
4. 点「学习手册」可打开本章学习页。用打印件时，学习页页码等于章号加 2。第 27 至 32 页列出快测答案。
'''
    if not full:
        text+='\n本辑可独立观看。手册和知识点清单保留全书结构，选课、定位与自测只跳到本辑视频。各辑请分开解压。\n'
    if 0 in ids:
        text+='''
宣传片
打开「知序-找回那一分.mp4」观看完整 10 分钟正片，或只看「开场15秒.mp4」。
在 02:02 左右暂停，用手册最后两页试算赶工题。二维码指向知序的私有站点，需要联网和访问权限。
'''
    text+='''
使用方法
• 本章目录中「重点 1」到「重点 3」与手册各章的三个辨析主题一一对应。遇到「案例高频」，可以点标记跳到相应讲解。
• 按 / 搜索考点、图解标签、字幕、小节号或教材印刷页码。搜索命中教材页会定位到相应小节开头。电子页对应本项目使用的第 4 版文件，其他版本可能有偏移。
• 「目录」中的「11-每章重点」可按时间回看三处重点。「12-逐章核对」列出小节、题型和书签数。历年记录可能涉及多章，同一记录会在相应章节分别计入。
• 每章有三道快测。选择题与判断题可自动核对。简答、过程案例、绩效域演算等请先说理由或写出步骤，再展开答案。按「看这道题」能回到原片中的对应讲解。
• 三问快测前有一段「考点加练」。音乐响起时先读图作答，再看动画拆解。想单独练习或复查计算依据，可在「自测」里选择「考点加练」，也可查「目录」中的「13-考点加练」。
• 想留出计算和思考时间，可在选课页打开「遇题暂停」。视频会在倒计时结束前停住。可在下方答题，或直接点「继续听讲」。全屏时可用播放键继续。该功能默认关闭。
• 收藏、进度和练习结果尝试保存在当前浏览器。隐私模式或关闭本地存储时可能无法持久保存。
• MP4 为 1920 × 1080，H.264 视频，AAC 音频。正课 24 帧/秒，中文合成旁白，单声道混音。所有影片有画面字幕，SRT 另存于「字幕」中，播放时无需再次叠加。
• 支持章节书签的播放器可以直接定位小节。在「目录」中也有时间表，可用表格软件按 UTF-8、制表符分隔打开。时长按秒显示，精确帧数和秒数见「成片信息.tsv」。

材料口径
使用清华大学出版社《信息系统项目管理师教程》第 4 版，配合 2023 版考纲及知序的课程、题目、动画图形和讲课录音改编。手册和视频中的案例用于讲解，结合原书核对定义和图表。法律、标准的具体应用须以现行有效文本为准。
历年考点取自站内 2022 年至 2026 年上半年的公开整理、考生回忆与考情汇总。2022 年属旧考纲时期。高频主题根据 58 条案例分析样本归类，一例可以属于多个主题。计数用于安排复习，不能推断命题概率。
「文件校验.sha256」采用每行一个 SHA-256 值和相对路径的格式，可供核对解压完整性。
'''
    return text
def index_tables(ids,filtered):
    keep=set(ids);tables={}
    for src in sorted((D/'目录').glob('[0-9][0-9]-*.tsv')):
        if filtered:
            with src.open(encoding='utf-8-sig',newline='')as h:rows=list(csv.reader(h,delimiter='\t'))
            j0=rows[0].index('章号')
            body=[rows[0]]+[a for a in rows[1:]if int(a[j0])in keep]
            if len(body)==1:continue
            tables['目录/'+src.name]=table(body)
        else:tables['目录/'+src.name]=src
    return tables
def items_for(ids,deep=False,dry=False):
    ids=list(ids)
    atlas=j('work/atlas.json')
    movies=atlas['films']
    full=ids==list(range(25))
    tiny=ids==[0]
    assert full or tiny or (len(ids)>0 and list(range(ids[0],ids[-1]+1))==ids and ids[0]>0)
    files={'学习手册.pdf':D/'学习手册.pdf','先读我.txt':BOM+readme(ids,atlas).encode()}
    if not dry:
        recs=[record(n,atlas,deep)for n in ids]
        files['成片信息.tsv']=media_info(recs)
    if not tiny:
        files.update(index_tables(ids,not full))
        files['本机播放.py']=D/'本机播放.py'
        files['选课.html']=D/'选课.html'if full else page(atlas,ids).encode()
        files['顺序播放.m3u8']=D/'顺序播放.m3u8'if full else tracklist(atlas,ids).encode()
    else:
        just=index_tables(ids,True)
        files['正片书签.tsv']=next(value for key,value in just.items()if key.startswith('目录/02-'))
    if 0 in ids:
        files['开场15秒.mp4']=teaser()
        files['字幕/开场15秒.srt']=CAP/'开场15秒.srt'
    for n in ids:
        f=movies[n]
        poster='封面/'+Path(f['file']).stem+'.jpg'
        for sub in (f['file'],f['sub'],poster):files[sub]=D/sub
    if dry:return files
    for key,it in files.items():
        assert not Path(key).is_absolute() and '..' not in Path(key).parts and not key.startswith('.')
        if isinstance(it,Path):assert it.is_file()and it.stat().st_size>0 and not it.is_symlink(),(key,it)
    files['文件校验.sha256']=''.join(filehash(v)+'  '+k+'\n'for k,v in sorted(files.items())).encode()
    return files
def verify_zip(path,label,files):
    with zipfile.ZipFile(path)as z:
        assert len(z.infolist())==len(files)
        assert set(z.namelist())=={label+'/'+n for n in files}
        digest=files.get('文件校验.sha256')
        if digest:
            hashes={k:d for d,k in (row.split('  ',1)for row in digest.decode().splitlines())}
            assert set(hashes)==set(files)-{'文件校验.sha256'}
            assert z.read(label+'/文件校验.sha256')==digest
            for name,hexid in hashes.items():
                with z.open(label+'/'+name)as fd:inside=hashlib.file_digest(fd,'sha256').hexdigest()
                assert hexid==inside,name
        else:assert not z.testzip()
def write_zip(path,label,files):
    path.parent.mkdir(parents=True,exist_ok=True)
    # A previously distributed volume must keep its download checksum. Reuse
    # only after comparing all current checksums with the actual archived bytes.
    if path.is_file() and '文件校验.sha256' in files:
        try:verify_zip(path,label,files)
        except (AssertionError,KeyError,EOFError,zipfile.BadZipFile):pass
        else:
            print(path,len(files),'files, contents reverified, kept existing ZIP',flush=True)
            return
    draft=path.with_suffix('.building')
    with zipfile.ZipFile(draft,'w',allowZip64=True)as z:
        for name,x in files.items():
            arc=label+'/'+name
            c=zipfile.ZIP_STORED if Path(name).suffix in ('.mp4','.jpg','.m4a','.pdf','.png')else zipfile.ZIP_DEFLATED
            if isinstance(x,Path):z.write(x,arc,compress_type=c,compresslevel=4 if c else None)
            else:z.writestr(arc,x,compress_type=c,compresslevel=4 if c else None)
    verify_zip(draft,label,files)
    draft.replace(path)
    print(path,len(files),'files',round(path.stat().st_size/1e6,2),'MB',flush=True)
def package(ids,label,deep=False):
    ids=list(ids);files=items_for(ids,deep)
    dest=PACK/(label+'.zip')
    write_zip(dest,label,files)
    if len(ids)==25:
        for name in ('成片信息.tsv','先读我.txt','文件校验.sha256'):(D/name).write_bytes(files[name])
        assert set(k.relative_to(D).as_posix() for k in D.rglob('*')if k.is_file())==set(files), 'Check stray delivery files'
    else:assert dest.stat().st_size<1_000_000_000
    return dest
def divide():
    a=j('work/atlas.json')['films']
    for l,r in pieces:
        start=l;size=4_000_000
        for n in range(l,r+1):
            item=(D/a[n]['file']).stat().st_size+500_000
            if size+item>MAX:
                assert n>start
                yield start,n-1
                start=n;size=4_000_000
            size+=item
        yield start,r
def manifest():
    paths=sorted(PACK.glob('*.zip'))
    assert all(p.name.startswith('知序-')for p in paths)
    out=PACK/'下载校验.sha256'
    out.write_text(''.join(sha(p)+'  '+p.name+'\n'for p in paths))
    with (PACK/'下载目录.tsv').open('wb')as entries:
        entries.write(table([['压缩包','字节数','SHA-256']]+[[p.name,p.stat().st_size,d.split('  ')[0]]for p,d in zip(paths,out.read_text().splitlines())]))
if __name__=='__main__':
    def create_ad():return package([0],'知序-宣传片-找回那一分',True)
    if sys.argv[1:]==['promo']:create_ad()
    elif sys.argv[1:]==['all']:
        package(range(25),COLLECTION+'-完整成片',True)
        create_ad()
        for l,r in divide():
            package(range(l,r+1),COLLECTION+f'-第{l:02}至{r:02}章')
        manifest()
    elif sys.argv[1:]==['manifest']:manifest()
    elif len(sys.argv)==3 and all(v.isdigit()for v in sys.argv[1:]):
        l,r=map(int,sys.argv[1:]);package(range(l,r+1),COLLECTION+f'-第{l:02}至{r:02}章',True)
    else:raise SystemExit('Usage: python3 scripts/materials.py all | promo | manifest | FIRST LAST')
