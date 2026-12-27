"""Output one complete chapter at a time, using temporary PCM files in memory.
Use   OPENBLAS_NUM_THREADS=1 python -u batch.py 1 2 ...   from this directory.
"""
from prep import *
import os,sys,tempfile,subprocess as sp,math,hashlib,shutil,re,time
from collections import Counter
os.environ['OPENBLAS_NUM_THREADS']='1'
out=W/'信息系统项目管理师/趣味讲义-从入门到精通'
for name in ['视频','字幕','讲义']:
 (out/name).mkdir(parents=True,exist_ok=True)
for name in ['voice','art','chapters','assets']:
 (site/name).mkdir(parents=True,exist_ok=True)
def ffinfo(f,chap=False):
 return json.loads(sp.check_output(['ffprobe','-v','error','-of','json','-show_streams','-show_format',*(['-show_chapters']if chap else []),str(f)]))
def sh(cmd,**kwargs):return sp.run(list(map(str,cmd)),check=True,**kwargs)
def slug(n):return f'ch{n:02}'
def pretty(n):
 return str(n).zfill(2)+'-'+names[n]
def mp(n):return out/'视频'/(pretty(n)+'.mp4')
def sub(n):return out/'字幕'/(pretty(n)+'.srt')
def wt(n):return site/'voice'/(slug(n)+'.m4a')
def afrate(n,src,dest,rate):
 sh(['ffmpeg','-y','-hide_banner','-v','error','-nostdin','-i',src,'-ac','1','-acodec','aac','-ar','32000','-b:a',str(rate)+'k','-aac_coder','twoloop','-movflags','+faststart','-metadata','title='+names[n],'-metadata','artist=知序 · 趣味讲义',dest])
def check(n,d,vid,aud):
 dur=d['total']/1000
 meta=ffinfo(vid,True)
 assert vid.stat().st_size>8000
 v,a=meta['streams'][:2];assert v['width']==1280 and v['height']==720 and v['codec_name']=='h264'
 assert v['avg_frame_rate']=='24/1'
 assert a['codec_name']=='aac'
 assert abs(float(a['duration'])-dur)<.046
 assert abs(float(v['duration'])-dur)<.046
 assert len(meta['chapters'])==len(d['units'])
 for j,(m,u)in enumerate(zip(meta['chapters'],d['units'])):
  assert abs(float(m['start_time'])*1000-(u['start'] if j else 0))<1.6
  assert m['tags']['title'].strip()==u['c']+'  '+u['h']
 for f in [aud,vid]:
  f0=ffinfo(f)
  assert abs(float(f0['format']['duration'])-dur)<.075
  cp=sh(['ffmpeg','-v','error','-nostdin','-i',f,'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1'],stdout=sp.PIPE)
  import numpy as np
  pcm=np.frombuffer(cp.stdout,'<f4')
  assert abs(len(pcm)/16000-dur)<.078,(len(pcm)/16000,dur)
  rms=np.mean(pcm[:len(pcm)//160*160].reshape(-1,160)**2,axis=1)
  x=np.flatnonzero(rms>.0025**2)
  gap=max(max(np.diff(x)-1),x[0],len(rms)-x[-1])*.01
  assert gap<1.12,(n,f,gap)
  assert max(abs(pcm.max()),abs(pcm.min()))<.998,(n,f,pcm.min(),pcm.max())
  print('QA',f.name,len(pcm),round(gap,3),round(max(abs(pcm.max()),abs(pcm.min())),3),round(10*np.log10(rms.mean()),1),f.stat().st_size,flush=True)
 assert [v['c']for v in d['units']]==chapter(n)
 assert all(s['q'] and s['a']<s['b'] and s.get('tm')for s in d['steps'])
 assert len({s['c']for s in d['steps']if s['k']=='story'})==len(chapter(n))
 assert all(max(r[1]-r[0] for r in s['q'])<14400 for s in d['steps'])
def stablecopy(f,o):
 tmp=o.with_name('.'+o.name+'.part')
 shutil.copyfile(f,tmp)
 assert tmp.stat().st_size==f.stat().st_size
 os.replace(tmp,o)
def export(n):
 from cut import make
 assert shutil.disk_usage(out).free>410*1024**2
 f=slug(n);dest=mp(n);existing=dest.exists()and wt(n).exists()and sub(n).exists()
 if existing and os.environ.get('FORCE','')!='yes':
  print('Existing chapter',f,dest.name)
  return
 start=time.monotonic()
 with tempfile.TemporaryDirectory(prefix='cinema-',dir='/dev/shm')as tmp:
  t=Path(tmp);key=t/f;save=t/(f+'.mp4');q=t/(f+'.m4a')
  d=make(n,dest=key);np=Counter(i['k']for i in d['steps']);print('mix',n,np)
  assert d['total']>15000
  assert np['story']==len(chapter(n))
  if n in range(8,18):
   assert np['term']+sum('echo'in i for i in d['steps'])==sum(bool(B[c].get('proc'))for c in chapter(n))
  assert all(s['q']and s.get('tm')for s in d['steps']),[(s['c'],s['k'])for s in d['steps']if not s.get('tm')]
  assert [v['c']for v in d['units']]==chapter(n)
  print('caps',sum(len(s['q'])for s in d['steps']),flush=True)
  crf=os.environ.get('Q','21');speed=os.environ.get('PRESET','fast')
  rate=os.environ.get('ABA','49')
  afrate(n,key.with_suffix('.wav'),q,rate)
  sh(['node','--expose-gc','render.cjs',key,save,'1280','24',crf,speed])
  try:check(n,d,save,q)
  except Exception:
   for a in [save,q,key.with_suffix('.json'),key.with_suffix('.srt')]:
    shutil.copyfile(a,'/dev/shm/videoQA-'+a.name)
   raise
  for extension in ('.json','.srt'):
   stablecopy(key.with_suffix(extension),Path('final')/(f+extension))
  stablecopy(key.with_suffix('.srt'),sub(n))
  stablecopy(q,wt(n));stablecopy(save,dest)
  print('published local chapter',n,round(time.monotonic()-start,2),'seconds',flush=True)
if __name__=='__main__':
 for x in sys.argv[1:]:export(int(x))

