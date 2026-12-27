from qcodec import *
import itertools
from multiprocessing import get_context
def nextqual(g):
 prep(g,{'q29':29})
 f=dir/'q29'/(g.replace('.','-')+'.json')
 return read(f) if f.is_file() else comp(g,'q29')
if __name__=='__main__':
 cfg=read(dir/'selection.json')
 gs=sorted(cfg,key=lambda v:-(v['minimum']-.985)**1.7*v['size'])
 # Compare independent encodings to the same reference. No second pass on compressed text.
 keep=[];saved=0
 with get_context('fork').Pool(3,maxtasksperchild=8)as pool:
  for v in pool.imap(nextqual,[v['g']for v in gs],chunksize=1):
   oldv=next(t for t in cfg if t['g']==v['g'])
   if v['minimum']<=.990 or v['score']<=.9925 or v['delta']<=oldv['delta']:continue
   saved+=v['delta']-oldv['delta'];keep.append(v)
   print('Reserve',len(keep),saved,flush=True)
   if saved>3850000:break
 write(Path('trial/choices.json'),keep)
 print('quality selection',len(keep),saved,flush=True)
