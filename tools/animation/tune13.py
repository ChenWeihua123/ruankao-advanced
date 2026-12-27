from tune12 import *
def insert(k,de=None,base=None,put=None,trim=None):
 s=deepcopy(base or manual(k))
 if de:
  s['edits']=[u for i,u in enumerate(s.get('edits',[]))if i in de]
 if trim:s['trim']=trim
 add=[]
 for item in put or []:
  if isinstance(item[0],str):
   key,src,A,B,*r=item
   fix=donor(k,key,src,r[0]if r else key)
   fix[0]=A;fix[1]=B
  else:fix=item
  add.append(fix)
 return stitch(k,add,s)
if __name__=='__main__':
 s=bestsofar('b6.1')
 mk('b6.1',spec=s)
 stitch('b6.2.3',[[1.325,1.897,'20.1.1e',5.938,6.545]])
 y=manual('b6.2.5')
 y['trim']={'2':[None,None,read('meta/b6.2.5.json')['transcript'][2]['text'].replace('本项目中','本项目')]}
 mk('b6.2.5',spec=y)
 s=bestsofar('b6.4.4')
 s['edits'][0]=[17.331,18.177,'z91.56r',8.83,9.336]
 mk('b6.4.4',spec=s)
 insert('b8.1.2',put=[['通道','@15.10',10.065,11.558]])
 insert('b9.4.3',put=[['需要','@11.2.2',18.303,18.826]])
 insert('b9.8.3',put=[[3.482,4.188,'8.2.3d',.072,.53],*ti(17.194,17.546,17.69),['请求','z96.6r',18.102,18.716]])
 reviewit('b6.1 b6.2.3 b6.2.5 b6.4.4 b8.1.2 b9.4.3 b9.8.3','t13x')

