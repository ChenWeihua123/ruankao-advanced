from tune76 import *
def select(k,lo,hi,s,base=None):
 old=base or manual(k);assert not old.get('rows')
 raw=k+'r'
 c=read('meta/'+k+'.json')['transcript'];T=len(c)
 new=read('meta/'+raw+'.json')['transcript']
 assert c[lo:hi]and[t['text']for t in c[lo:hi]]==[t['text']for t in new]
 p=[]
 if lo:p.append([0,lo,old])
 p.append([0,hi-lo,s])
 if hi<T:p.append([hi,T,old])
 return dict(edits=[],parts=p)
def test(label):
 keys=[];r=loadif('adv-recipe.json');m=loadif('manual.json')
 for k,a,b in [('x24.2.2e8',1,3),('x24.2.2e9',0,2),('x20.4.2e5',0,2)]:
  name=k+'r'
  base=read('adv-original.json').get(k,r[k])
  s=deepcopy(best(name)[0]);z=s['edits']
  if k=='x24.2.2e8':
   z[:6]=[[14.488,14.981,'@z22.1.5e1',6.40,6.852],[14.091,14.488,'z94.63',1.158,1.378],[10.244,10.605,'@z22.1.5e1',6.423,6.874],[9.946,10.244,'@15.2.2',1.247,1.483]]
  if k=='x24.2.2e9':
   _,src,a0,b0,tx=dict(read('qa/poolmx1.json'))['调用'][2]
   z[1]=[9.659,10.053,src,a0-.059,b0-.059]
   z[2][3:]=[1.256,1.47]
  v=select(k,a,b,s,base)
  sc,df,tx=verify(k,v)
  print(k,sc,','.join(df),tx)
  keys.append(k);fixdata(k,v);r[k]=v
 write('adv-recipe.json',r)
 review(keys,label,False)
if __name__=='__main__':
 if not Path('adv-original.json').exists():write('adv-original.json',read('adv-recipe.json'))
 test('pickad')
