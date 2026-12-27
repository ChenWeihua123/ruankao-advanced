"""Time each caption from phonetic matches in the final dialogue mix.
Use the human-authored script for every displayed word. The decoder only contributes timings.
"""
from difflib import SequenceMatcher
import re
import numpy as np
import sys,math
import json
from pathlib import Path
from functools import lru_cache
sys.path[:0]=['/workspace/scratch/asr','/workspace/scratch/asr-core']
from pypinyin import lazy_pinyin as syll, Style
def py(s):return syll(re.sub('[^一-鿿0-9A-Za-z]','',s),style=Style.NORMAL)
def join(s):return ''.join(q[2]for q in s)
def ident(seg):
 ref=seg['ref']
 return ref+('-2'if seg['k']=='story2'else '-'+seg['c']if seg['k']=='desk'else '')
def namefile(seg):
 return Path('qa/extra'if seg['k'] in ('lens','point','term') else'qa/core')/(ident(seg)+'.json')
def match(seg,y,create=False):
 key=ident(seg);src=namefile(seg)
 dur=len(y)/48000
 reco=json.loads(src.read_text())if src.exists()else {}
 cp=seg['q'];a=seg['a'];b=seg['b']
 if not reco or reco['t']!=join(cp) or abs(reco['dur']-dur)>.003 or (seg['k'] in ('lens','point','term') and reco.get('hash')!=fingerprint(y)):
  if not create:return {}
  from hear import record
  st=[[(x-a)/1000,(t-a)/1000,l] for x,t,l in cp]
  reco=record(key,st,y);reco.update(n=seg['c'].split('.')[0],c=seg['c'],kind=seg['k'],hash=fingerprint(y));src.parent.mkdir(exist_ok=True)
  src.write_text(json.dumps(reco,ensure_ascii=False,separators=(',',':')))
 return reco
def fingerprint(y):
 from hashlib import blake2s
 return blake2s(np.rint(y*32000).astype('int16'),digest_size=10).hexdigest()
def aligned(t,q):
 times=[]
 m=py(t);v=py(q['text']);steps=[]
 for j,(k,ts)in enumerate(zip(q['tokens'],q['ts'])):
  sy=py(k)
  if not sy:continue
  till=q['ts'][j+1] if j+1<len(q['ts'])else min(q['dur'],ts+.31)
  times.extend([ts+(till-ts)*l/len(sy)for l in range(len(sy))])
  steps+=sy
 if len(steps)!=len(v):v=steps
 if not times:return []
 lm=SequenceMatcher(None,m,v,autojunk=False)
 slots={i+r:times[j+r]for i,j,n in lm.get_matching_blocks()for r in range(n)}
 if len(slots)<max(len(m)*.69,2):return []
 slots.setdefault(0,times[0]);slots[len(m)]=q['dur']
 indices=sorted(slots)
 a=np.interp(range(len(m)),indices,[slots[i]for i in indices])
 return list(np.maximum.accumulate(a))
def boundaries(text,st,base):
 it=re.finditer('[一-鿿]|[A-Za-z0-9]+',text);row=[]
 for j,m in enumerate(it):
  if j>=len(st):break
  row.extend([round(st[j]*1000)+base]*len(m.group()))
 if not row:return []
 x=0;output=[]
 for s in text:
  output.append(row[min(x,len(row)-1)]-base)
  if re.match('[一-鿿A-Za-z0-9]',s):x+=1
 return output
def reweld(cp):
 # Short fragments from an earlier caption export may in fact form a single sentence.
 d=[]
 for s,u,r in cp:
  if d and len(d[-1][2])+len(r)<=21 and ((d[-1][2][-1]not in '，。！？；、：'and len(d[-1][2])<=5)or (u-s<825 and d[-1][2][-1]not in '。！？')):
   d[-1][2]+=r;d[-1][1]=u
  else:d.append([s,u,r])
 return d
def timeit(seg,y,create=False):
 q=match(seg,y,create)
 if not q:return
 cp=seg['q'];full=join(cp);st=aligned(full,q)
 if not st:return
 times=boundaries(full,st,seg['a'])
 if len(times)!=len(full):return
 seg['tm']=times
 if seg['c'] not in ['1.1.1','10.7.2']:cp=reweld(cp)
 if not cp:return
 k=0
 for i,r in enumerate(cp):
  if i:
   prev=cp[i-1]
   # Display slightly before the recognized onset. At a pause, a little anticipation helps the viewer.
   new=seg['a']+times[k]-121
   lo=prev[0]+min(795,round(.76*(prev[1]-prev[0])))
   hi=r[1]-min(810,round(.76*(r[1]-r[0])))
   if lo<new<hi and abs(new-r[0])<1570:
    r[0]=prev[1]=new
   elif lo<=hi and abs(new-r[0])<1570:r[0]=prev[1]=min(hi,max(lo,new))
  k+=len(r[2])
 seg['q']=cp
def assemble(c,create=False):
 assert len(c.v)*2==len(c.out)
 for j,s in enumerate(c.v):
  timeit(s,c.out[2*j+1],create)
  if create and 'tm' not in s:print('manual timing',s['ref'],flush=True)

