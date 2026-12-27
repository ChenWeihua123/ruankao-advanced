from tune11 import *
def joinfix(k,auto,ex=(),trim=None,prune=None):
 o=manual(k)
 if prune!=None:o['edits']=[x for i,x in enumerate(o.get('edits',[]))if i in prune]
 if trim:o['trim']=trim
 ls=list(ex)
 for req in auto:
  w,src,start,end,*rest=req
  it=donor(k,w,src,w)
  it[0]=start;it[1]=end;ls.append(it)
 return stitch(k,ls,o)
if __name__=='__main__':
 stitch('b5.3.5',[[20.828,21.351,'@1.2.3',12.381,12.862]])
 stitch('b5.4.2',[[10.546,11.437,'z99.3.2.2',2.648,3.355]])
 stitch('b6.1',[[3.928,4.494,'z91.56r',8.842,9.358]],{**manual('b6.1'),'edits':manual('b6.1')['edits']})
 stitch('b6.2.3',[[1.329,1.88,'@6.2.1',5.505,6.042],[1.88,2.412,'@15.1.1',13.499,13.952]])
 stitch('b6.2.5',[[19.668,20.269,'@8.2.1',11.457,11.895]])
 s=manual('b6.4.4')
 s['edits'][0]=[17.299,18.226,'z91.56r',8.831,9.358]
 joinfix('b6.4.4',[['识别','@15.3.3',2.389,2.968]],ex=[s['edits'][0]],prune=[1,2])
 joinfix('b6.4.5',[['周期','@10.2.3',10.821,11.598]])
 s=manual('b8.1.2')
 # Leave out a redundant adjective while keeping the shared-channel example.
 s['trim']={'1':[None,None,'三台机器同时开工，居然都卡住了。原来它们共用一条通道！']}
 stitch('b8.1.2',[[10.113,10.966,'@b8.1.2',11.252,11.302]],s)
 joinfix('b8.4.3',[['批准','@11.2.1',.678,1.195],['进度','@11.6.1',10.092,10.632]])
 reviewit('b5.3.5 b5.4.2 b6.1 b6.2.3 b6.2.5 b6.4.4 b6.4.5 b8.1.2 b8.4.3','t12x')

