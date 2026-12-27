"""Join individually reviewed lecture takes, align to scene boundaries, render AAC in untouched video."""
from pathlib import Path
import os,sys,json,wave,subprocess as sp
import numpy as np
os.chdir(Path(__file__).parent)
R=48000
fallback=Path('/workspace/scratch/novocal')
export=Path('/workspace/sites/ke-du/dist/media')
vids={v['id']:v for v in json.load(open('captions.json'))}
def cmd(args,**kwargs):
 return sp.run(args,capture_output=True,check=True,**kwargs).stdout
def read(k,t0=0,t1=0):
 with wave.open('takes/'+k+'.wav','rb') as f:
  assert f.getframerate()==R and f.getsampwidth()==2
  x=np.frombuffer(f.readframes(f.getnframes()),dtype=np.int16).reshape(-1,f.getnchannels()).mean(axis=1,dtype=np.float64)/32768
  x=x[int(t0*R):int(t1*R)if t1 else len(x)].copy()
  x-=np.mean(x)
  # All full takes begin with the same 20 ms impulse. Only attenuate before a quiet leading interval.
  if not t0 and np.sqrt(np.mean(x[:960]**2))<.003 and np.sqrt(np.mean(x[960:2400]**2))<.004:
   x[:2250]=0
   x[2250:2850]*=np.sin(np.linspace(0,np.pi/2,600))**2
  assert np.max(np.abs(x))>0.001,k
  # Limit trimming to inactive beginnings and tails. Keep a little natural room tone.
  active=np.flatnonzero(np.abs(x)>max(.001,np.max(np.abs(x))*.008))
  x=x[max(0,active[0]-1100):active[-1]+2150]
  n=min(round(R*.009),len(x)//5)
  x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2
  x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
  a=x[:len(x)//480*480].reshape(-1,480)
  e=np.mean(a**2,axis=1)
  norm=np.sqrt(np.mean(e[e>np.max(e)*.002]))
  gain=min(7,.104/norm)
  x=x*gain
  peaks=np.abs(x)>.70
  x[peaks]=np.sign(x[peaks])*(.70+.23*np.tanh((np.abs(x[peaks])-.70)/.23))
  return x
def resize(y,l):
 if len(y)<=l:return y
 speed=(len(y)+2250)/l
 assert speed<1.19,(speed,l,len(y))
 raw=cmd(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(R),'-i','pipe:0','-af','atempo=%.6f'%speed,'-f','f32le','pipe:1'],input=np.pad(y.astype(np.float32),(0,9000)).tobytes())
 out=np.frombuffer(raw,dtype=np.float32)
 assert np.max(np.abs(out[l:]),initial=0)<.01,('clip',speed)
 return out[:l]
def assemble(key,edit,mux=True):
 v=vids[key]
 singles=v['scenes'];n=round(v['seconds']*R);x=np.zeros(n)
 details=[]
 for i,s in enumerate(singles):
  k=f'{key}-s{i}'
  parts=edit.get(k,[[k]])
  if type(parts)==str:parts=[[parts]]
  if not parts:
   details.append({'id':k,'secs':0});continue
  ys=[]
  for p in parts:
   if type(p) in [int,float]:ys.append(np.zeros(round(p*R)));continue
   if type(p)==str:p=[p]
   ys.append(read(*p))
  joined=np.concatenate(ys)
  maximum=round(s['seconds']*R)
  y=resize(joined,maximum-int(R*.24))
  space=maximum-len(y)
  a=round(s['fromSec']*R)+min(round(.52*R),round(space*.47))
  x[a:a+len(y)]=y
  details.append({'id':k,'secs':round(len(y)/R,3),'time':round(a/R,3),'parts':parts})
 out='tracks/'+key+'.wav'
 with wave.open(out,'wb') as f:
  f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes(np.round(x*32767).astype(np.int16).tobytes())
 Path('tracks/'+key+'.json').write_text(json.dumps(details,ensure_ascii=False))
 dest='tracks/'+key+'.mp4'
 if mux:
  cmd(['ffmpeg','-loglevel','error','-y','-i',str(fallback/(key+'.mp4')),'-i',out,'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-metadata','title=知序 · '+v['title'],'-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart',dest])
  data=json.loads(cmd(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,duration,width,height','-of','json',dest]))
  assert [s['codec_name']for s in data['streams']]==['h264','aac']
  for stream in data['streams']:assert abs(float(stream['duration'])-v['seconds'])<.03,(key,stream)
  dec=cmd(['ffmpeg','-v','error','-xerror','-i',dest,'-map','0:a','-ac','1','-ar','48000','-f','f32le','pipe:1'])
  ds=np.frombuffer(dec,dtype=np.float32)[:n]
  assert len(ds)==n and np.max(np.abs(ds))<1.03
  assert np.sqrt(np.mean(ds**2))>.025
 coverage=sum(j['secs']for j in details)/v['seconds']
 print(key,'coverage %d%%'%(100*coverage),'voice %.2f'%np.sqrt(np.mean(x**2)),[round(j['secs'],1)for j in details])
if __name__=='__main__':
 edit=json.load(open('cuts.json'))
 for k in sys.argv[1:]:
  if k=='--install':continue
  assemble(k,edit)
  if '--install' in sys.argv:os.replace('tracks/'+k+'.mp4',export/(k+'.mp4'))
