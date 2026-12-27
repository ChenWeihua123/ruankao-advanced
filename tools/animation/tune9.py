from tune8 import *
def analyze(k):
 print(k,verified(k,'fix')[1:3])
def tryvar(k,word,keys,t0,t1,base=None,new='',dests=(),bounds=None):
 a=base or loadif('manual.json').get(k,bestsofar(k));o=[]
 for src in keys:
  if ':'in src:src,sub=src.split(':',1)
  else:sub=new or word
  try: patch=donor(k,word,src,sub)
  except:continue
  for v in [(0,0)]+list(dests):
   p=patch.copy();p[0]=t0;p[1]=t1;p[3]+=v[0];p[4]+=v[1]
   if p[4]-p[3]<.132:continue
   z=deepcopy(a)
   z['edits']=[e for e in z['edits'] if (e[1]<t0 or e[0]>t1)]+[p]
   z['edits'].sort(key=lambda h:-h[0])
   try:
    u=scored(k,z);o.append(u)
    if u[1]==1:break
   except:continue
  if o and o[-1][1]==1:break
 if not o:
  print('did not patch',k);return
 result=max(o,key=lambda s:s[1])
 print('result',k,result[0]['edits'],result[3][-36:]);mk(k,spec=result[0])
if __name__=='__main__':
 mk('b1.1.1',spec=first('b1.1.1'))
 tryvar('b1.4.2','提交',['z94.88','z96.79','z94.86r','z97.2.7'],1.824,2.346,dests=[(-.036,.064)])
 tryvar('b2.1.3a','提交',['z94.88','z96.79','z94.86r','z97.2.7'],22.055,22.697,dests=[(-.046,.058)])
 tryvar('b2.1.2a','帧',['2.1.2','15.1.4e:真','z92.80:真','z17.6.1:真'],16.789,17.374,dests=[(-.046,.062)])
 tryvar('b2.1.2a','网络层',['z99.2.2.1r','z2.2.1','z99.2.2.1'],11.378,12.128,dests=[(-.037,.026)])
 tryvar('b2.2.2a','操作',['z24.1.7','z97.5.8','z96.35'],15.762,16.137,dests=[(-.026,.047)])
 tryvar('b4.1.4','根因',['z97.4.9r','z97.4.9'],13.657,14.247,dests=[(-.055,.027)])
 refine('b4.2.2a',[[10.691,12.48,'@b4.2.2a',12.281,12.441]],[1,2],trim={'2':[None,None,'怎样预测容量，要有技术能力。']})
 tryvar('b4.2.3','序',['z91.285','z91.155:需','z97.1.1:需','@11.6.1:续','@1.1.1:续'],8.835,9.046,dests=[(-.081,.06)])
 review('b1.1.1 b1.4.2 b2.1.2a b2.1.3a b2.2.2a b4.1.4 b4.2.2a b4.2.3'.split(),'t9x',True)

