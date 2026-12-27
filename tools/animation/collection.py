from tune9 import *
def listen(name,requests):
 a=[]
 for req in requests:
  word,*srcs=req.split(' ')
  if not srcs:srcs=[k for k,v in index().items()if word in v[0]][:15]
  for k in srcs:
   if k not in index():continue
   if word not in index()[k][0]:continue
   i,j=findrange(k,word)
   t=trans(k);left=bound(k,i,True);right=bound(k,j,False)
   if left>=right:continue
   a.extend([norm(take(k))[rc(max(left-.39,0)):rc(right+.47)],np.zeros(rc(.275))])
   print(k,index()[k][0][max(0,i-2):j+2],left,right)
  a.extend([np.zeros(rc(.5))])
 save('draft/'+name+'.wav',np.concatenate(a))
if __name__=='__main__':
 listen('cb1',['提交','平均','根因','网络层'])

