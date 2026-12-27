from pathlib import Path
import numpy as np, subprocess as sp, wave,json,os
folder=Path('terms')
subs=folder/'audio'
subs.mkdir(exist_ok=True)
jobs=[json.loads(s) for s in open(folder/'jobs.jsonl')]
R=48000
def sec(n):return round(n*R)
def load(p):
 with wave.open(str(p),'rb')as w:
  assert w.getsampwidth()==2 and w.getframerate()==R
  return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,w.getnchannels()).mean(axis=1)/32768
def save(p,y):
 with wave.open(str(p),'wb')as w:
  w.setparams((1,2,R,len(y),'NONE','not compressed'))
  w.writeframes(np.clip(np.round(y*32767),-32767,32767).astype('<i2').tobytes())
def splice(x,a,b,t=.006):
 i=sec(a);j=sec(b);k=sec(t)
 assert k<min(i,len(x)-j)
 weight=.5+.5*np.cos(np.linspace(0,np.pi,k))
 return np.r_[x[:i-k],x[i-k:i]*weight+x[j-k:j]*(1-weight),x[j:]]
from functools import lru_cache
@lru_cache(maxsize=25)
def take(k):
 if type(k)==int or '.'not in k and not k.startswith("z"):k='z89.'+str(k)
 p=Path('sound/takes/'+k+'.wav')
 assert p.with_suffix(".dat").exists(),k
 y=load(p)
 v=np.sqrt(np.mean(y*y))
 return y/max(v,.01)*.073
def patch(x,i,j,k,a,b,gain=1,dt=.01):
 w=take(k)[sec(a):sec(b)]*gain
 t=sec(dt);c=np.cos(np.linspace(0,np.pi/2,t))**2
 y=np.r_[x[:sec(i)],w,x[sec(j):]]
 p=sec(i);q=p+len(w)
 y[p:p+t]=x[p:p+t]*c+w[:t]*(1-c)
 if j<89:y[q-t:q]=w[-t:]*c+x[sec(j)-t:sec(j)]*(1-c)
 return y

def seq(*parts):
 out=[]
 for k,a,b in parts:
  z=take(k)[sec(a):sec(b)].copy();z[:480]*=np.linspace(0,1,480);z[-480:]*=np.linspace(1,0,480)
  out.extend([z,np.zeros(sec(.10))])
 return np.r_[tuple(out)]
def merge(n):
 x=take(n)
 for spec in recipes.get(n,[]):
  if spec[0]=='take':x=take(spec[1])
  elif spec[0]=='seq':x=seq(*spec[1:])
  else:x=patch(x,*spec)
 return x
def build(n):
 j=jobs[n-1];src=Path('sound/takes/'+j['key']+'.wav')
 if not src.exists()or not src.with_suffix('.dat').exists():return
 x=merge(n)
 edge=sec(.006)
 y=x-np.mean(x)
 v=np.convolve(np.mean(y[:len(x)//480*480].reshape(-1,480)**2,axis=1),np.ones(5)/5,mode='same')
 norm=np.sqrt(np.mean(v[v>v.max()*.002]))
 y*=min(5,.097/norm)
 z=np.abs(y)>.70
 y[z]=np.sign(y[z])*(.70+.15*np.tanh((np.abs(y[z])-.70)/.15))
 y[:edge]*=np.linspace(0,1,edge)**2;y[-edge:]*=np.linspace(1,0,edge)**2
 save(subs/f'n{n}.wav',y)
recipes={int(k):v for k,v in json.load(open('terms/mix.json')).items()}
if __name__=='__main__':
 for n in range(1,27):build(n)
