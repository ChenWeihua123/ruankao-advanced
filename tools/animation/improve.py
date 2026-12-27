from cleaner import *
from copy import deepcopy
def mk(k,rows=None,swap=None,prune=None,use=None,spec=None,keep=True):
 y=spec or (bestsofar(k) if not use else dict(use=use,edits=[]))
 if rows:y['rows']=rows
 if prune is not None:y['edits']=[p for i,p in enumerate(y.get('edits',[])) if i in prune]
 if swap:
  for q in swap:
   if isinstance(q[0],float):a,b,src,i,j=q
   else:
    k0='@'+y['use']
    word,origin,*pos=q
    l,h=findrange(k0,word,pos[0] if pos else 0)
    src,start,stop=(origin, *findrange(origin,word,pos[1]if len(pos)>1 else 0))
    a,b,src,i,j=cutbound(k0,[l,h,src,start,stop])
   y['edits']=[p for p in y['edits'] if not (p[0]<b-.06 and a+.06<p[1])]
   y['edits'].append([a,b,src,i,j])
   y['edits'].sort(key=lambda v:-v[0])
 try:mark(k,y)
 except Exception as e:
  print('warning',k,e,flush=True)
  return
 if keep:fixdata(k,y)
 return y
def improve1():
 manual=loadif('manual.json')
 mk('2.1.1',spec=first('2.1.1'))
 mk('3.1.4',spec=manual['3.1.4'],swap=[[3.365,3.76,'@7.3',10.68,11.028]])
 mk('5.1.3',swap=[[13.709,14.329,'z96.84',3.432,3.946]])
 mk('6.1',rows=[[0,2]],prune=[1])
 mk('6.2.6',swap=[['阵','z95.321'],['的资源','z97.6.4r']])
 mk('6.4.1',swap=[['重复','z95.9']])
 mk('6.4.3',swap=[['执行','z91.8']]) if '执行' in index().get('z91.8',[''])[0] else None
 mk('8.1.4',rows=[[0,3]],prune=[1])
 mk('8.3.1',rows=[[0,3]],prune=[2])
 mk('8.4.2',swap=[['人说明','z92.60']])
 mk('8.5.3',rows=[[0,2]],prune=[])
 mk('8.6.2',swap=[['索','z91.99']]) if '索' in index().get('z91.99',[''])[0] else None
 mk('8.6.3',rows=[[0,2]],prune=[])
 mk('8.7.2',swap=[[6.05,6.705,'z91.131',11.129,11.649]])
 mk('8.8.2',rows=[[0,2],[3,4]],prune=[2,3])
 mk('9.4.1',swap=[['日','@10.3.1']])
 mk('9.4.3',swap=[['阵','z95.321']],rows=[[0,3]],prune=[2,3,4])
 mk('10.1.1',swap=[['航','z92.8']])
 mk('10.7.3',rows=[[0,3]],prune=[1])
 mk('10.8.3',rows=[[0,2]],prune=[])
 mk('11.4.3',rows=[[0,3]],prune=[3])
 mk('12.2.2',swap=[['裁剪','z92.44']])
 mk('12.5.1',swap=[['修改','z95.9']]) if '修改'in index()['z95.9'][0] else None
 mk('13.2.2',swap=[['区','z91.297']])
 mk('13.3.2',swap=[['阵','z95.321']])
 mk('13.4.3',spec='skip') if False else None
 mk('14.1.2',swap=[['可靠','z99.17.1.2']])
 mk('14.2.2',swap=[['语和','z96.67']])
 mk('14.4.1',rows=[[0,3]],prune=[1,2])
def main():
 improve1()
 review('2.1.1 3.1.4 5.1.3 6.2.6 6.4.1 8.4.2 8.7.2 9.4.1 9.4.3 10.1.1 12.2.2 13.2.2 13.3.2 14.1.2 14.2.2'.split(),'wc',True)
if __name__=='__main__':main()
