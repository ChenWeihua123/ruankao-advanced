"""Local dialogue editing. Store exact fragments, positions, and verification data for the assembly pass."""
from selections import *
from difflib import SequenceMatcher
from collections import Counter
from math import ceil
from scipy.signal import resample_poly
from itertools import groupby,chain
from functools import lru_cache
import subprocess as sp
import time
import glob,copy
sys.path[:0]=['/workspace/scratch/asr','/workspace/scratch/asr-core']
from pypinyin import lazy_pinyin,Style
def clean(s):return re.sub('[^一-鿿A-Za-z0-9]','',s)
def sy(s):return lazy_pinyin(clean(s),style=Style.NORMAL)
def loadif(p,defval={}):return read(p) if Path(p).exists()else defval
def qa(k):return info(k)
def orig(k):
 o=qa(k);return o.get('target','')
def stats(a,b):
 l1,l2=sy(a),sy(b)
 q=SequenceMatcher(None,l1,l2,autojunk=False)
 return q.ratio(),[(a1,a2,b1,b2,' '.join(l1[a1:a2]),' '.join(l2[b1:b2]))for typ,a1,a2,b1,b2 in q.get_opcodes()if typ!='equal']
def storytxt(o):
 return ''.join(t['text']for t in o['transcript'])
def marks(o):return [[r['start'],r['end'],r['text']]for r in o['transcript']]
def parsed(k):
 p=qa(k)
 out=[]
 for i,(v,t) in enumerate(zip(p['tokens'],p['ts'])):
  if not clean(v):continue
  nt=p['ts'][i+1] if i+1<len(p['ts'])else t+.32
  s=sy(v);w=clean(v)
  for j,tok in enumerate(s):
   out.append((w[j]if len(w)==len(s)else w,tok,round(t+(nt-t)*j/len(s),4)))
 return out
def build_index(incremental=True):
 a=loadif('source/syll.json',{}).copy() if incremental else {}
 for f in chain((P/'sound/qa').glob('*.json'),Path('qa').glob('*.json')):
  key=f.stem if f.parent!=Path('qa')else '@'+f.stem
  if key in a:continue
  v=read(f)
  if type(v)!=dict or not v.get('tokens')or not v.get('target') or not v.get('ts'):continue
  if key[0]!='@'and not (P/'sound/takes'/(f.stem+'.wav')).is_file():continue
  label=v['target']
  zh=clean(label);g=sy(label)
  if not g or len(g)!=len(zh):continue
  x=parsed(key);sounds=[r[1]for r in x]
  # Use full sentence pronunciation to disambiguate polyphonic characters.
  h=sy(v['text'])
  if len(h)==len(sounds):sounds=h
  m=SequenceMatcher(None,g,sounds,autojunk=False)
  ticks=[]
  for i,j,k in m.get_matching_blocks():
   if k==0:continue
   ticks.append([i,j,k])
  a[key]=[zh,g,[z[2]for z in x],ticks,v.get('duration')or x[-1][2]+.36,round(m.ratio(),4),label]
 write('source/syll.json',a)
 return a
@lru_cache(maxsize=1)
def index():
 return loadif('source/syll.json',{}) or build_index()
def trans(k):
 a=index()[k];zh,g,ts,ticks,dur,sc,label=a
 m={x+d:y+d for x,y,n in ticks for d in range(n)}
 def pos(i):
  if i<=0:return ts[0]
  if i>=len(zh):return min(dur,ts[-1]+.25)
  if i in m:return ts[m[i]]
  t=max([j for j in range(i)if j in m],default=0)
  u=min([j for j in range(i+1,len(zh))if j in m],default=len(zh))
  return pos(t)+(pos(u)-pos(t))*(i-t)/(u-t)
 return [pos(i)for i in range(len(zh)+1)]
def badlist(k):
 zh,g,ts,ticks,dur,sc,label=index()[k]
 m=[False]*len(g)
 for a,b,n in ticks:
  for j in range(a,a+n):m[j]=True
 miss=[(a,b,zh[a:b])for a,b in runs(m)]
 return miss
def runs(bits):
 j=0
 for v,group in groupby(bits):
  n=len(list(group))
  if not v:yield j,j+n
  j+=n
def punc(zh):
 p={};j=0
 for t in zh:
  if clean(t):j+=1
  else:p[j]=t
 return p
def targets(k,lo,hi,focus=1):
 db=index();zh,g,ts,ticks,dur,sc,label=db[k];s=zh[lo:hi];p=punc(label);b0=trans(k)
 aa=b0[lo];bb=b0[hi]
 rate=(bb-aa)/(hi-lo)
 out=[]
 same=k+'r' if not k.endswith('r')else k[:-1]
 for name,(z,h,tk,tix,d,score,lab) in db.items():
  if s not in z or name==k:continue
  spans=punc(lab)
  for offset in [m.start() for m in re.finditer('(?='+re.escape(s)+')',z)]:
   end=offset+hi-lo;chunk=next(((ii,jj,nn)for ii,jj,nn in tix if ii<=offset and ii+nn>=end),None)
   if not chunk:continue
   if h[offset:end]!=g[lo:hi]:continue
   a,b,n=chunk;ii=b+offset-a;jj=b+end-a
   st=tk[ii];stop=tk[jj]if jj<len(tk)else min(d,tk[-1]+.24)
   r=(stop-st)/(hi-lo)
   if (r<.086 or r>.54 or not(.069<st or ii==0)) and name!=same:continue
   if (hi-lo>=3 and any(m in p for m in range(lo+1,hi))!=any(m in spans for m in range(offset+1,end)))and name!=same:continue
   cost=(1-score)*.8+abs(r-min(rate,.305))*.8+abs(r-.222)*.6
   if name.startswith('@'):cost-=.095
   if name==same:cost-=1.4
   if lo and offset and zh[lo-1]==z[offset-1]:cost-=.26
   if hi<len(zh) and end<len(z)and zh[hi]==z[end]:cost-=.28
   if (not lo or lo in p)!=(not offset or offset in spans):cost+=.2
   if (hi in p or hi==len(zh))!=(end in spans or end==len(z)):cost+=.31
   if (lo and g[lo-1].endswith('n'))!=(offset and h[offset-1].endswith('n')):cost+=.072
   if score<.88:cost+=.15
   if n==1:cost+=.15
   out.append((round(cost,4),name,offset,end,st,stop,z[max(0,offset-3):min(len(z),end+3)]))
 out.sort()
 return out
def choices(k,lo,hi,maxlen=4):
 zh=index()[k][0];p=punc(index()[k][-1])
 opts=[]
 for a in range(max(0,hi-maxlen),lo+1):
  for b in range(hi,min(a+maxlen,len(zh))+1):
   if any(j in p for j in range(a+1,b)):continue
   if b<=a:continue
   o=targets(k,a,b)
   fac=-.16*min(3,b-a)+.187*(b-a==1)+.09*max(0,b-a-3)
   if b-a>=2 and b-a<=3:fac-=.045
   if a==0 or a in p:fac-=.09
   if b==len(zh) or b in p:fac-=.11
   for cost,name,x,y,st,en,caption in o[:5]:
    opts.append((round(cost+fac,3),a,b,name,x,y,st,en,caption))
 return sorted(opts)
def details(k,mode=2):
 if k[0]!='@':k='@'+k
 zh=index()[k][0];t=trans(k);q=badlist(k)
 print(k,' '.join(str(a)+zh[a:b]for a,b,v in q),end='   ')
 for i,(a,b,w) in enumerate(q):
  o=choices(k,a,b,4)[:mode]
  ss=[(zh[x[1]:x[2]],x[3],x[-1])for x in o];print(f"{round(t[a],2)} {w}",ss,end=' ')
 print()
@lru_cache(maxsize=44)
def env(k):
 x=take(k)
 rms=np.mean(x[:len(x)//48*48].reshape(-1,48)**2,axis=1)
 sd=np.convolve(rms,np.ones(11)/11,'same')
 high=np.mean(np.diff(x[:len(x)//48*48].reshape(-1,48),axis=1)**2,axis=1)
 return sd,np.convolve(high,np.ones(11)/11,'same')
def bound(k,j,initial,offset=0):
 az=index()[k]
 zh,g,ts,ticks,dur,sc,txt=az
 t=trans(k);pos=t[j]+offset
 p=punc(txt);a=env(k)[0];b=env(k)[1];n=len(zh)
 if not j:return max(0,t[0]-.08)
 if j==n:return min(len(a)/1000-.008,t[-1]+.12)
 prev=t[j-1]
 dt=pos-prev
 beginning=g[j][0]if j<n else ''
 end=g[j-1][-1]if j>0 else ''
 ns=mx=int(pos*1000)
 left=.078 if beginning in 'cqfxhtpsk'and initial else .067
 right=.059
 if j in p:left=min(.175,max(left,dt*.43))
 if dt<.12:left=.038
 lo=max(int(mx-left*1000),1,int(prev*1000+min(dt*560,112)))
 hi=min(len(a)-3,int(mx+min(right*1000,(t[j+1]*1000-mx)*.41)))
 ix=np.arange(lo,hi)
 if hi-lo<3:return max(0,min(pos,len(a)/1000))
 h=(ix+14-mx)/max(40,(hi-lo)*.47)
 weight=7.2
 if j in p:h=(ix+left*1000*.42-mx)/max(39.,left*500);weight=6
 en=10*np.log10(2.e-7+a[ix]+b[ix]*2.21)
 floor=min(-37.,np.percentile(en,17)-4)
 v=np.maximum(floor,en)+weight*h*h
 result=ix[np.argmin(v)]
 return int(result)/1000
def findrange(k,word,n=0):
 zh=index()[k][0]
 if isinstance(word,int):return word,word+n
 x=[m.start()for m in re.finditer(word,zh)][n]
 return x,x+len(word)
def pick(k,word,fromk='',n=0,m=None):
 l,u=findrange(k,word,n)
 cand=targets(k,l,u)
 if fromk:cand=[x for x in cand if x[1]==fromk]
 if not cand:raise KeyError((k,word,n,fromk))
 cost,src,i,j,_,__,cap=cand[m or 0]
 return l,u,src,i,j
def cutbound(k,z):
 l,u,src,i,j,*rest=z
 a=bound(k,l,False);b=bound(k,u,True);p=bound(src,i,True);q=bound(src,j,False)
 return [a,b,src,p,q]
def autos(k,bad,maxn=4):
 zh=index()[k][0];fault=[i for a,b,s in bad for i in range(a,b)];opts=[]
 for a,b,s in bad:
  if b-a<=maxn: opts+=choices(k,a,b,maxn)[:8]
  if b-a>=2 and (b-a>=3 or not any(a>=f[1]and f[2]>=b for f in opts)):
   for j in range(a,b):opts+=choices(k,j,j+1,3)[:6]
 result=[]
 for t in sorted(opts,key=lambda x:(x[0]-.216*sum(x[1]<=v<x[2] for v in fault),x)):
  cost,l,u,src,i,j,st,en,quote=t
  if any(u>a and l<b for a,b,*rest in result):continue
  if not any(l<=j<u for j in fault):continue
  if u-l==1 and len(zh)>35 and cost>.16:continue
  result.append([l,u,src,i,j]);fault=[j for j in fault if j<l or j>=u]
 return sorted(result),fault
def pointer(k,cor,manual):
 az=index()[k];bad=badlist(k)
 if not cor:base,miss=autos(k,bad)
 else:base=cor;miss=[]
 specs=[]
 for q in base:
  if isinstance(q[0],str):q=pick(k,*q)
  if not isinstance(q[0],int):specs.append(q)
  else:specs.append(cutbound(k,q))
 return sorted(specs+manual,key=lambda x:-x[0]),miss
def convert(original,edits):
 x=norm(take(original))
 k=original.lstrip('@')
 parts=marks(read('meta/'+k+'.json'))
 right=len(x)/R
 for a,b,key,from0,to0,*rest in edits:
  if right<b-.016:raise ValueError((original,edits,'overlap'))
  if right<b:b=right
  right=a
  oldlen=len(x)/R
  x=replace(x,a,b,key,from0,to0,*rest)
  dt=len(x)/R-oldlen
  for r in parts:
   if r[0]>a+.07:r[0]+=dt
   if r[1]>a+.06:r[1]+=dt
 return x,parts
def selectparts(x,rows,keep,lead=.055):
 if not keep:return x,rows
 out=[];timeline=[];run=0
 for a,b in keep:
  use=copy.deepcopy(rows[a:b])
  if not use:continue
  start=max(0,use[0][0]-lead);end=min(len(x)/R,use[-1][1]+lead)
  m=x[rc(start):rc(end)].copy();f=min(280,len(m)//4)
  m[:f]*=np.linspace(0,1,f);m[-f:]*=np.linspace(1,0,f)
  if out:out+=[np.zeros(rc(.16))];run+=.16
  out.append(m)
  timeline.extend([[t-start+run,u-start+run,s]for t,u,s in use])
  run+=len(m)/R
 return np.concatenate(out),timeline
def splitdata(k,spec):
 k0=spec.get('use',k)
 if spec.get('parts'):
  clips=[];t=[];running=0
  for a,b,s in spec['parts']:
   z,q=splitdata(k,s)
   y,r=selectparts(z,q,[[a,b]])
   if clips:clips.append(np.zeros(rc(.15)));running+=.15
   clips.append(y);t.extend([[i+running,j+running,u]for i,j,u in r]);running+=len(y)/R
  return np.concatenate(clips),t
 y,j=convert('@'+k0,spec.get('edits',[]))
 for a,b in spec.get('trim',{}).items():
  i=int(a);x0,x1,label=b
  j[i][2]=label
  if x0:j[i][0]=x0
  if x1:j[i][1]=x1
 y,j=selectparts(y,j,spec.get('rows',[]))
 return y,j
def verify(k,s):
 import voice as sr
 y,j=splitdata(k,s)
 tx,ts,tok=sr.recognize(resample_poly(y.astype(np.float32),1,3))
 target=''.join(t for a,b,t in j)
 sc,df=sr.ratio(sr.norm(target),sr.norm(tx))
 return sc,df,tx
def prepare(k,words=None,manual=None,trim=None,rows=None,report=False):
 p='@'+k
 w=words or []
 if w==['skip']:ops,remain=[],[]
 else:ops,remain=pointer(p,w,manual or [])
 return dict(use=k,edits=ops,trim=trim or {},rows=rows or [])
def mix(k,spec):return prepare(k,**spec)
def compare(keys,dst='v1',audit=True):
 d=Path('qa/'+dst);d.mkdir(exist_ok=True)
 for k in keys:
  if not Path('qa/'+k+'.json').exists():continue
  spec=prepare(k)
  if k.endswith('r') and k[:-1]in ['1.1.3','10.7.2']:continue
  if audit:score,diff,tx=verify(k,spec)
  else:score=0;diff=[];tx=''
  print(k,round(score,4),','.join(diff),flush=True)
  write(d/(k+'.json'),[spec,score,diff,tx])
if __name__=='__main__':
 keys=[]
 for n in sys.argv[1:]:
  if n.isdigit():
   for c in chapter(int(n)):
    for i in (c,c+'r'):
     if '@'+i not in index()or not badlist('@'+i):continue
     if c=='10.7.2':continue
     keys.append(i)
  else:keys.append(n)
 if keys:compare(keys)

