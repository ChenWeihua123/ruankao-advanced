from tune6 import *
def tryit(k,words,prune=None):
 y=bestsofar(k)
 if prune is not None:y['edits']=[q for j,q in enumerate(y['edits'])if j in prune]
 for w,default in words:
  extra=[s[1]for s in targets('@'+k,*findrange('@'+k,w)) if len(s)>2]
  tries=list(dict.fromkeys(default+extra))[:5]
  bestScore=0;good=None
  for key in tries:
   z=deepcopy(y)
   try:
    st=mk(k,spec=z,swap=[[w,key]],keep=False)
    if st is None:continue
    pos=next(i for i,r in enumerate(st['edits'])if r[2]==key)
    score=verified(k,'fix')[1]
    if score>bestScore:bestScore=score;good=st
    if score>=.9999:break
   except (KeyError,IndexError,StopIteration,ValueError):pass
  if good:y=good
 a=scored(k,y)
 if a[1]<.9999 and y['edits'] and not y.get('rows'):a=optimize(k,a,count=10)
 mk(k,spec=a[0])
 print("result",k,a[1],a[2],a[0]['edits'],flush=True)
if __name__=='__main__':
 adjust('24.1.1',[[2,3]],trim={'2':[None,10.94,'遇到争议，先查谁代表谁作了承诺。']},prune=[2])
 adjust('24.1.2',[[2,3]],trim={'2':[7.81,12.105,'招投标要遵循公开、公平、公正和诚实信用。']})
 adjust('23.3.4',[[2,3]],[0])
 tryit('23.3.5',[('故障',['z96.56','10.1.2d']),('采购',['z24.1.3','z91.106'])])
 tryit('b1.1.1',[('平均',['z92.80','z95.300','13.6.3d'])],[])
 tryit('b1.1.2',[('编码',['z5.2.2','z97.14.6'])],[2])
 tryit('b1.3.2',[('预测',['z97.8.6r','z91.239r'])],[])
 tryit('b1.4.2',[('提交',['z94.88','z94.86'])],[])
 tryit('b1.4.3',[('散',['z95.68r','z95.68']),('阈值',[])])
 tryit('b1.5.1',[('上显示',['@18.7.1','2.1.1r'])],[])
 review('23.3.5 24.1.1 24.1.2 b1.1.1 b1.1.2 b1.3.2 b1.4.2 b1.4.3 b1.5.1'.split(),'c7x',True)

