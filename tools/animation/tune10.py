from tune9 import *
def stitch(k,patch,base=None):
 s=deepcopy(base or loadif('manual.json').get(k,bestsofar(k)))
 for p in patch:
  s['edits']=[q for q in s['edits'] if q[0]>=p[1]-.01 or q[1]<=p[0]+.01]
 s['edits']=sorted(s['edits']+patch,key=lambda x:-x[0])
 return mk(k,spec=s)
def ti(t1,mid,t2):
 return [[t1,mid,'z91.126r',2.052,2.271],[mid,t2,'z91.92',9.594,9.821]]
if __name__=='__main__':
 stitch('b1.1.1',[[20.307,20.974,'z98.20.3',.107,.596]])
 stitch('b1.4.2',ti(1.858,2.065,2.315))
 stitch('b2.1.2a',[[11.373,12.195,'@b2.1.2',3.806,4.601]])
 stitch('b2.1.3a',ti(22.093,22.316,22.671))
 stitch('b4.1.4',[[13.629,13.864,'z95.249',5.612,5.861]])
 stitch('b4.2.2a',[[10.423,12.456,'@b4.2.2a',12.202,12.441]])
 stitch('b5.1.2d',ti(3.036,3.317,3.541))
 review('b1.1.1 b1.4.2 b2.1.2a b2.1.3a b4.1.4 b4.2.2a b5.1.2d'.split(),'t10x',True)

