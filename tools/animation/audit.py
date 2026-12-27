from selections import *
from itertools import chain
from collections import defaultdict
def qaKeys(n):return ['10.7.2r'if c=='10.7.2'else c for c in chapter(n)if Path('takes/'+c+'.wav').exists() or c=='10.7.2']
def show(keys,limit=.999,detail=False):
 for k in keys:
  d=info('@'+k)
  if d['score']>limit:continue
  print(k,round(d['score'],3),' '.join(d['diff']),d['text']if detail else '')
  if detail:print(d['target'])
def collect(keys,lim=70):
 total=[];tracks=[];samples=0
 for k in keys:
  x,j=splitcuts(k)
  if samples+len(x)>lim*R and tracks:
   total.append(tracks);tracks=[];samples=0
  samples+=len(x)
  tracks.append((k,x))
 for index,t in enumerate(total+([tracks]if tracks else [])):
  p='draft/listen'+str(index)+'.wav';y=np.concatenate([a for k,x in t for a in [x,np.zeros(rc(.27))]]);save(p,y);print(p,round(len(y)/R,2),','.join(k for k,x in t))
def snips(keys,block=63):
 chunks=[];samples=0;total=[]
 for k in keys:
  d=info('@'+k)
  x,j=splitcuts(k)
  if k in changes or d['score']<.94:
   pp=[(0,len(x)/R)]
  else:
   pp=[(max(0,i-.02),min(len(x)/R,b+.084)) for [i,b,t],r in zip(j,d['rows']) if r['score']<.985]
  for a,b in pp:
   if samples+(b-a)>block and chunks:total.append(chunks);samples=0;chunks=[]
   chunks.append((k,x[rc(a):rc(b)]));samples+=b-a+.18
 if chunks:total.append(chunks)
 for j,tracks in enumerate(total):
  p='draft/quick'+str(j)+'.wav';y=np.concatenate([a for k,x in tracks for a in [x,np.zeros(rc(.19))]]);save(p,y);print(p,round(len(y)/R,2),','.join(k for k,x in tracks))
if __name__=='__main__':
 keys=list(chain.from_iterable(qaKeys(int(q))if q.isdigit() else [q] for q in sys.argv[2:]))
 if sys.argv[1]=='brief':show(keys)
 if sys.argv[1]=='details':show(keys,1,True)
 if sys.argv[1]=='all':collect(keys)
 if sys.argv[1]=='short':snips(keys)

