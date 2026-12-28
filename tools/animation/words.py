from prep import *
from collections import defaultdict
import re,sys,math
from pathlib import Path
from functools import lru_cache
import wave,numpy as np
R=48000
def rc(t):return int(round(t*R))
def info(k):
 path=Path(f'qa/{k[1:]}.json')if k.startswith('@')else P/f'sound/qa/{k}.json'
 return read(path)
@lru_cache(maxsize=42)
def take(k):
 if '/'in str(k):p=Path(k)
 elif k.startswith('@'):p=Path(f'takes/{k[1:]}.wav')
 else:p=P/f'sound/takes/{k}.wav'
 with wave.open(str(p),'rb')as w:
  assert w.getsampwidth()==2 and w.getframerate()==R
  y=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,w.getnchannels()).mean(axis=1)/32768
 return y
def norm(y,target=.094):
 y=y-np.mean(y)
 q=np.mean(y[:len(y)//480*480].reshape(-1,480)**2,axis=1)
 peak=q.max()
 voiced=q[q>max(.00001,.012*peak)]
 if not len(voiced):return y  # intentional silent splice
 scale=np.sqrt(np.mean(voiced))
 if not np.isfinite(scale):return y
 y=y*min(target/scale,7)
 mask=np.abs(y)>.695
 y[mask]=np.sign(y[mask])*(.695+.192*np.tanh((np.abs(y[mask])-.695)/.192))
 return y
def save(file,y):
 with wave.open(str(file),'wb') as w:
  w.setparams((1,2,R,0,'NONE','not compressed'))
  w.writeframes(np.clip(np.round(y*32767),-32767,32767).astype('<i2').tobytes())
def seq(cuts):
 arr=[]
 for spec in cuts:
  key,i,j,*etc=spec
  y=norm(take(key)[rc(i):rc(j)].copy())*float(etc[0]if etc else 1)
  y[:280]*=np.linspace(0,1,280);y[-280:]*=np.linspace(1,0,280)
  arr.extend([np.zeros(6000),y])
 return np.concatenate(arr)
def soft(f,t,d=.012):return .5+.5*np.cos(np.linspace(0,np.pi,int(rc(d))))
def replace(y,start,end,k,t1,t2,gain=1,dt=.009):
 n=rc(dt);i=rc(start);j=rc(end);a=rc(t1);b=rc(t2);z=norm(take(k)[a:b].copy())*gain
 g=soft(0,n,dt)
 out=np.r_[y[:i],z,y[j:]];m=i+len(z)
 if i>0:out[i:i+n]=y[i:i+n]*g+z[:n]*(1-g)
 if j<len(y):out[m-n:m]=z[-n:]*g+y[j-n:j]*(1-g)
 return out
if __name__=="__main__":
 if 'index'in sys.argv:
  a=[]; 
  for f in (P/'sound/qa').glob('*.json'):
   ob=read(f)
   if not (P/f'sound/takes/{f.stem}.wav').exists()or not isinstance(ob,dict)or not ob.get('tokens'):continue
   txt=''.join(ob['tokens'])
   a.append([f.stem,txt,ob['ts']])
  write('source/corpus.json',a);print('dictionary',len(a))
 for key in sys.argv[1:]:
  if key=='index':continue
  z=info(key)
  print(key,' '.join(str(c)+str(t)for c,t in zip(z['tokens'],z['ts'])))
