from qcodec import *
from multiprocessing import get_context
import sys
def nextqual(g):
 qs=[30,31]
 prep(g,{'q'+str(n):n for n in qs})
 result=[]
 for q in qs:
  k='q'+str(q);f=dir/k/(g.replace('.','-')+'.json')
  result.append(read(f) if f.is_file() else comp(g,k))
 return result
if __name__=='__main__':
 cfg=read(Path('weave/merged.json'))
 gs=sorted(cfg,key=lambda v:-(v['minimum']-.985)**1.7*v['size'])
 keep=[];saved=0
 with get_context('fork').Pool(3,maxtasksperchild=6)as pool:
  for res in pool.imap(nextqual,['10.7','18.6','21.2','1.1','8.3','8.4']if 'test'in sys.argv else[v['g']for v in gs],chunksize=1):
   key=res[0]['g'];oldv=next(t for t in cfg if t['g']==key);s=oldv['size'];best=0
   for v in res:
    if v['minimum']<=.990 or v['score']<=.9925 or v['size']>=s:continue
    best=max(best,s-v['size']);keep.append(v)
   saved+=best
   print('Capacity',key,len(keep),saved,flush=True)
 write(Path('board/choices'+('-test'if'test'in sys.argv else'')+'.json'),keep)
 print('quality selection',len(keep),saved,flush=True)
