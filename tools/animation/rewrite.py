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
def build_index():
 a={}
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
if __name__=='__main__':
 if 'index'in sys.argv:
  d=build_index();print('indexed',len(d))
 for c in sys.argv[1:]:
  if c=='index':continue
  if c.isnumeric():
   for k in chapter(int(c)):
    if '@'+k not in index()or not badlist('@'+k):continue
    details(k,1)
  else:details(c)

