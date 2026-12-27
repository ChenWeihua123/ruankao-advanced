from tune18 import *
if __name__=='__main__':
 for k,t in [('b16.4.2',18.669),('b15.9.2',17.93)]:
  v=manual(k);v['trim']['2'][1]=t;v['rows']=[[0,3]]
  mk(k,spec=v)
 k='b16.6.1a';insert(k,base=bestsofar(k),put=[['资','@1.3.2',19.914,20.178],['质','@12.1.1',20.178,20.573]])
 k='b18.7.1c';mk(k,swap=[['影响','@13.8.3']])
 reviewit('b16.4.2 b15.9.2 b16.6.1a b18.7.1c','t19x',False)

