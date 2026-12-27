from build import *
import av,numpy as np,subprocess as sp,hashlib,sys,os
from concurrent.futures import ThreadPoolExecutor
cache=Path("compact")
raw=Path('/workspace/ruankao-advanced/web/series')
def checksum(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def inspect(g):
 s=g.replace('.','-')
 orig=raw/(s+'.mp4')
 new=cache/(s+'-web.mp4')
 m=Path('work/'+g+'.json');j=read(m);j0=read('work/checked/'+g+'.json');secs=j['length']/j['fps']
 assert [checksum(orig),checksum(m)]==j0['hash']
 assert new.stat().st_size<orig.stat().st_size
 assert (raw/(s+'.srt')).read_bytes()==(LESSONS/(s+'.srt')).read_bytes()==m.with_suffix('.srt').read_bytes()
 with av.open(str(new)) as a:
  v,au=a.streams
  assert v.codec_context.name=='h264'and au.codec_context.name=='aac' and v.codec_context.width==1280 and v.codec_context.height==720 and au.metadata['language']=='zho'
  assert abs(v.duration*v.time_base-secs)<.0001 and abs(au.duration*au.time_base-secs)<.004 and not au.start_time and not v.start_time
  key=set();indices=set();last=-1;count=0
  for pkt in a.demux(v):
   if pkt.pts is None:continue
   index=round(pkt.pts*v.time_base*j['fps']);count+=1
   assert last<index<=last+24
   last=index;indices.add(index)
   if pkt.is_keyframe:key.add(index)
  assert count==v.frames and last==j['length']-1
  for u in j['units']:
   assert u['start']in key
   for b in u['boards']:assert b['f0']in indices,(g,u['code'],b['f0'])
  for fromSec,toSec,txt in j['subs']:
   assert np.ceil(fromSec*j['fps']) in indices,(g,fromSec,txt)
 # Compare every voiced passage against the final approved mix at the same timebase.
 def decode(p,vid=False):
  b=sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','1','-i',str(p),'-map','0:a','-ac','1','-ar','16000','-f','f32le','pipe:1']+(['-map','0:v','-an','-threads','1','-fps_mode','vfr','-f','null','-']if vid else[]))
  return np.frombuffer(b,dtype='<f4')
 a=decode(new,True);b=decode(m.with_suffix('.wav'))
 assert abs(len(a)/16000-secs)<.038 and max(np.abs(a))<1
 ratios=[]
 for u in j['units']:
  for r in u['parts']:
   start=round(r['fromTime']*16000);end=round((r['fromTime']+r['duration'])*16000)
   x=a[start:end];y=b[start:end];match=float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum()))
   assert match>.96,(g,r['k'],match)
   ratios.append(match)
 obj=dict(g=g,hash=checksum(new),original=checksum(orig),size=new.stat().st_size,duration=secs,frames=len(indices),correlation=min(ratios),parts=len(ratios),captions=len(j['subs']),units=len(j['units']))
 write(cache/(s+'-web.json'),obj)
 print(g,obj['size'],round(obj['correlation'],6),flush=True)
 return obj
def examine(g):
 f=cache/(g.replace('.','-')+'-web.json')
 if f.exists()and read(f)['hash']==checksum(f.with_suffix('.mp4')):return read(f)
 return inspect(g)
if __name__=='__main__':
 gs=[g for g in groups if (cache/(g.replace('.','-')+'-web.mp4')).exists() and ('all'in sys.argv or 'ready'in sys.argv or g in sys.argv)]
 with ThreadPoolExecutor(max_workers=2)as pool:rows=list(pool.map(examine,gs))
 if 'all'in sys.argv:
  assert len(rows)==147
  write(cache/'qa.json',rows)
 print(len(rows),min(x['correlation']for x in rows),{k:sum(x[k] for x in rows) for k in ('size','duration','frames','units','captions','parts')})
