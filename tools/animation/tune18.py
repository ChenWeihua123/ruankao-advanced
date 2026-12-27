from tune17 import *
if __name__=='__main__':
 for k,t in [('b16.4.2',19.10),('b15.9.2',18.32)]:
  v=manual(k);v['edits']=[j for j in v['edits']if j[0]<t]
  line=read('meta/'+k+'.json')['transcript'][2]['text'].split('，把打分')[0].split('。需要调整')[0].strip('。')+'。'
  insert(k,base=v,trim={'2':[None,t,line]})
 k='b16.5.2';insert(k,base=bestsofar(k),put=[['记录','@17.6.3',16.118,16.728]])
 k='b16.6.1a';insert(k,base=bestsofar(k),put=[['质','@12.1.1',20.39,20.703]])
 k='b16.6.3a';mk(k,spec=bestsofar(k))
 reviewit('b16.4.2 b15.9.2 b16.5.2 b16.6.1a b16.6.3a','t18x')

