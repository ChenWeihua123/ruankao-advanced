from improve import *
def optimum(k,word,targets,base=None):
 spec=base or bestsofar(k)
 ranks=[]
 for src in targets:
  dest=deepcopy(spec)
  try:
   mk(k,swap=[[word,src]],spec=dest,keep=False)
   v=verified(k,'fix')
   ranks.append((v[1],src,dest))
  except ValueError:pass
 ranks.sort(key=lambda t:-t[0]);besttake=ranks[0]
 print('found',besttake)
 mk(k,spec=besttake[-1])
def t5():
 a=loadif("manual.json")["17.3.3"]
 a["rows"]=[[0,2],[2,4]]
 mk("17.3.3",spec=a)
 a=loadif("manual.json")["9.4.3"]
 optimum('9.4.3','跟踪矩阵',['z96.13','z96.13r'],a)
 if verified("9.4.3","fix")[1]<1:optimum('9.4.3','矩阵',['z96.13','z91.95r','z96.27','z96.9','z96.9r','z91.95'],a)
 optimum('16.5.2','执行',['z91.38r','z97.6.9r','z96.80'])
 optimum('22.2.5','单',['z94.31','z95.60','z92.53r'])
 review('9.4.3 16.5.2 17.3.3 22.2.5'.split(),'op5',False)
 review([k for n in [21,22,23] for k in chapter(n) if zkey(k).exists()],'u23',True)
 review('23.1.6 23.2.1 23.3.5 23.4.3'.split(),'e23',False)
if __name__=='__main__':t5()
