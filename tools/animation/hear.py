from cut import *
import voice as sr
import time
import shutil
from scipy.signal import resample_poly
from collections import Counter
rootq=Path('qa/core')
rootq.mkdir(exist_ok=True)
def record(k,t,sig):
 y=resample_poly(np.asarray(sig,dtype=np.float32),1,3)
 return transcribe(k,t,y)
def transcribe(k,t,y):
 tx,ts,tok=sr.recognize(y)
 expected=''.join(q[2]for q in t)
 sc,df=sr.ratio(sr.norm(expected),sr.norm(tx))
 q=dict(key=k,t=expected,text=tx,tokens=tok,ts=[round(a,3)for a in ts],dur=len(y)/16000,score=sc,diff=df,q=t)
 return q
def core(n,force=False):
 c=Collector(n)
 for k in chapter(n):makeUnit(c,k)
 # Each voiced scene has one lead pause, then the recording.
 assert len(c.out)==len(c.v)*2
 rows=[]
 for a,s in enumerate(c.v):
  source=s['ref']
  k=source
  if s['k']=='lens':continue
  if s['k']=='story2':k+='-2'
  if s['k']=='desk':k+='-'+s['c']
  p=rootq/(k+'.json')
  y=c.out[a*2+1]
  t=[[(a-s['a'])/1000,(b-s['a'])/1000,x]for a,b,x in s['q']]
  if p.exists()and not force:
   v=read(p)
   if abs(v['dur']-len(y)/48000)<.002 and v.get('t','')==''.join(z[-1]for z in t):rows.append(v);continue
  v=record(k,t,y);v['n']=n;v['c']=s['c'];v['kind']=s['k']
  write(p,v);rows.append(v)
 print(n,len(rows),round(np.mean([v['score']for v in rows]),4),dict(Counter(round(v['score'],1)for v in rows)),flush=True)
 return rows
if __name__=='__main__':
 for n in ([int(k) for k in sys.argv[1:]] or range(1,27)):core(n)

