"""Encode on exact 24 fps boundaries. Retain verified video ranges across interrupted sessions."""
from batch import *
from contextlib import contextmanager
from pathlib import Path
import hashlib,fcntl
def prepared(n):
 fp=Path('final')/(slug(n)+'.json')
 return fp.exists() and wt(n).exists() and sub(n).exists()
def verify_online(n,d,aud):
 dur=d["total"]/1000
 f=ffinfo(aud)
 assert f['streams'][0]['codec_name']=='aac'
 assert abs(float(f['format']['duration'])-dur)<.075
 cp=sh(['ffmpeg','-v','error','-nostdin','-i',aud,'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1'],stdout=sp.PIPE)
 import numpy as np
 pcm=np.frombuffer(cp.stdout,'<f4')
 assert abs(len(pcm)/16000-dur)<.078,(len(pcm)/16000,dur)
 rms=np.mean(pcm[:len(pcm)//160*160].reshape(-1,160)**2,axis=1)
 x=np.flatnonzero(rms>.0025**2)
 gap=float(max(max(np.diff(x)-1),x[0],len(rms)-x[-1])*.01)
 peak=float(max(abs(pcm.max()),abs(pcm.min())))
 assert gap<1.12 and peak<.998,(n,gap,peak)
 assert [v['c']for v in d['units']]==chapter(n)
 assert all(s['q'] and s['a']<s['b'] and s.get('tm')for s in d['steps'])
 assert len({s['c']for s in d['steps']if s['k']=='story'})==len(chapter(n))
 if n in range(8,18):
  assert sum(s['k']=='term'or 'echo'in s for s in d['steps'])==sum(bool(B[c].get('proc'))for c in chapter(n))
 rows=sum(len(x['q'])for x in d['steps'])
 stats=dict(n=n,duration=d['total'],units=len(d['units']),parts=len(d['steps']),cues=rows,gap=round(gap,3),peak=round(peak,3),bytes=aud.stat().st_size)
 print('Online chapter checked',stats,flush=True)
 write(Path('qa')/('online'+slug(n)+'.json'),stats)
def digest(file):
 h=hashlib.sha256()
 with Path(file).open('rb') as stream:
  while True:
   block=stream.read(2**20)
   if not block:break
   h.update(block)
 return h.hexdigest()
def cutpcm(n,t,online=True):
 from cut import make
 f=slug(n);key=t/f
 d=make(n,dest=key)
 if online:
  rate=os.environ.get('ABA','49')
  q=key.with_suffix('.m4a');afrate(n,key.with_suffix('.wav'),q,rate)
  verify_online(n,d,q)
  for ext in ('.json','.srt'):stablecopy(key.with_suffix(ext),Path('final')/(f+ext))
  stablecopy(key.with_suffix('.srt'),sub(n))
  stablecopy(q,wt(n))
 else:
  assert digest(key.with_suffix('.json'))==digest(Path('final')/(f+'.json')),'timings changed since online export'
 return d
def metadata(d):
 def escape(s):return re.sub(r'([\x5c=#;])',lambda m:chr(92)+m.group(0),s).replace('\n',' ')
 raw=[';FFMETADATA1','title='+escape(d['title']),'artist=知序 · 趣味讲义']
 for i,u in enumerate(d['units']):
  start=u['start'] if i else 0
  end=d['units'][i+1]['start']if i+1<len(d['units'])else d['total']
  raw+=['[CHAPTER]','TIMEBASE=1/1000',f'START={start}',f'END={end}','title='+escape(u['c']+'  '+u['h'])]
 return '\n'.join(raw)+'\n'
def assembled(n,key,d):
 target=mp(n)
 if shutil.disk_usage(target.parent).free<270*2**20:raise ValueError('Insufficient room for chapter '+str(n))
 f=slug(n);t=key.parent
 # Include the scene cut list and encoder settings. Only use the ranges from this edit.
 speed=os.environ.get('PRESET','fast');crf=os.environ.get('Q','21')
 mark=digest(key.with_suffix('.json'))[:18]+'-'+speed+'-'+crf
 root=Path('clips-save')/f/mark
 root.mkdir(exist_ok=True,parents=True)
 frames=math.ceil(d['total']*24/1000)
 start=time.monotonic()
 listing=[];batch=4320
 for x in range(0,frames,batch):
  y=min(x+batch,frames);v=root/(str(x)+'.mp4')
  ready=False
  if v.exists():
   try:ready=int(ffinfo(v)['streams'][0]['nb_frames'])==y-x
   except Exception:ready=False
  if not ready:
   p=t/f'{x}.mp4'
   sh(['node','--expose-gc','range.cjs',key,p,x,y,crf,speed])
   assert int(ffinfo(p)['streams'][0]['nb_frames'])==y-x
   stablecopy(p,v)
  print('video part',n,round(y*100/frames,1),'%','restored' if ready else 'encoded',round(time.monotonic()-start),'s',flush=True)
  listing.append("file '"+str(v.resolve())+"'")
  listing.append('duration %.8f'%((y-x)/24))
 l=t/'manifest.txt';l.write_text('\n'.join(listing)+'\n');m=t/'metadata.txt';m.write_text(metadata(d))
 v=t/(slug(n)+'.mp4')
 sh(['ffmpeg','-nostdin','-hide_banner','-v','error','-y','-f','concat','-safe','0','-i',l,'-i',key.with_suffix('.wav'),'-f','ffmetadata','-i',m,'-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','32000','-b:a','64k','-metadata:s:a:0','language=zho','-movflags','+faststart',v])
 check(n,d,v,wt(n))
 assert int(ffinfo(v)['streams'][0]['nb_frames'])==frames
 stablecopy(v,target)
 # Keep these working files only until the final MP4 is validated and saved.
 shutil.move(root,t/'encoder-scratch')
 print('video saved',f,round(time.monotonic()-start),'s',flush=True)
def run(n,vid=True):
 with tempfile.TemporaryDirectory(prefix='chapter-',dir='/dev/shm')as t:
  t=Path(t);lock=Path('qa/working-'+slug(n)+'.lock')
  with lock.open('w')as guard:
   fcntl.flock(guard,fcntl.LOCK_EX)
   ok=prepared(n)
   if ok and (not vid or mp(n).exists()):
    print('already done',n);return
   d=cutpcm(n,t,not ok)
   if vid:assembled(n,t/slug(n),d)
if __name__=='__main__':
 mode=sys.argv[1]
 assert mode in ('online','both','check')
 for arg in sys.argv[2:]:
  n=int(arg)
  if mode=='check':
   d=read(Path('final')/(slug(n)+'.json'))
   verify_online(n,d,wt(n))
   if mp(n).exists():check(n,d,mp(n),wt(n))
  else:run(n,mode=='both')
