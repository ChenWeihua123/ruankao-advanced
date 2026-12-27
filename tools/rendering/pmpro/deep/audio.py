from pathlib import Path
import numpy as np, subprocess as sp, wave,json,os
folder=Path('deep')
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
 if type(k)==int or '.'not in k:k='z90.'+str(k)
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
def merge(n):
 x=take(n)
 if n==1:x=splice(x,5.191,5.350,.011)
 if n in (5,11,18):x=take(str(n)+'r')
 if n==6:x=patch(x,2.618,2.821,'21r',8.402,8.574,1.13,.018)
 if n==9:x=patch(x,2.129,2.319,'24.1.2d',3.828,4.029,1.04)
 if n==12:
  x=patch(x,4.253,4.391,'8.2.3d',.156,.289,.82,.014)
  y=patch(take("12r"),.925,1.324,"z94.54",5.828,6.214,.94)
  x=np.r_[y[:sec(3.1)],x[sec(2.67):]]
 if n==13:
  x=patch(x,9.771,99,'z21.2.2',3.274,3.88,1.02)
  x=patch(x,1.378,1.865,'z92.86r',14.28,14.672,1.71)
 if n==16:
  x=np.r_[x[:sec(4.65)],take('16r')[sec(5.409):]]
  x=patch(x,8.189,8.932,'z91.194',4.632,5.213,1.04)
 if n==19:
  x=patch(x,7.346,7.906,'z94.96',9.709,10.078,.99,.022)
  x=patch(x,2.644,3.06,'z92.60r',13.156,13.524,1.08,.015)
  x=patch(x,6.070,6.59,'14.1.3d',8.176,8.658,1.16)
 if n==21:x=patch(x,2.097,2.429,'z92.60r',13.156,13.522,1.01,.016)
 if n==22:x=np.r_[take('22r')[:sec(4.82)],x[sec(4.236):]]
 if n==24:x=patch(x,7.781,8.331,'z91.284',.716,1.467,.93)
 if n==26:x=patch(take('26r'),8.317,8.713,'z91.297',2.936,3.427,1.02)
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
if __name__=='__main__':
 for n in range(1,27):build(n)
