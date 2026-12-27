from tune28 import *
def updateEdit(k,cmd,s=None,rr=None):
 s=deepcopy(s or manual(k))
 for where,d in cmd:
  if where=='prune':
   s['edits']=[v for j,v in enumerate(s['edits'])if j not in d];continue
  if where=='trim':s['trim']=d;continue
  if where=='rows':s['rows']=d;continue
  e=s['edits'][where]
  for j,val in d.items():e[j]=val
 if rr:s['rows']=rr
 fixdata(k,s)
def cutfor(k,edges,rows=None):
 orig=manual(k)
 orig['trim']=edges
 if rows:orig['rows']=rows
 fixdata(k,orig)
def audits(keys,name):
 for k in keys.split():
  try:
   res=scored(k,manual(k))
   print(k,res[1],','.join(res[2]),flush=True)
  except Exception as e:print('error',k,e)
 reviewit(keys,name,False)
if __name__=='__main__':
 # Compare alternative readings in the same context.
 k='b6.4.5';updateEdit(k,[(1,{0:11.163,1:11.697,3:10.003})],best(k+'r')[0])
 k='b10.5.2b';applyclear(k,[['服务器','@2.1.3',5.055,5.65]])
 k='b13.1.1d';fast(k,src=best(k+'r')[0])
 k='b16.6.3a';fast(k,src=read('plus-recipe.json')[k])
 k='b21.1.2c';fast(k,src=best(k+'r')[0])
 k='b24.1.6';fast(k,src=bestsofar(k))
 k='b26.1b';v=best(k+'r')[0];v['edits'][3][3:5]=[18.64,19.009];v['edits'][5][3:5]=[18.64,19.009];v['edits'][4][3:5]=[3.507,4.301];fast(k,src=v)
 k='i8.3.1';updateEdit(k,[(-1,{0:8.295,1:8.779})])
 k='i8.4.3';cutfor(k,{'0':[None,4.243,'这道默写题只有一个总的输出，项目管理计划。']})
 k='i8.5.3';applyclear(k,[['项目文件','@i9.6.1',17.401,18.248]])
 k='i8.7.3';applyclear(k,[['绩效','@b11.3.3',8.326,8.694]])
 k='i9.3.1';fast(k,[[0,3]])
 k='i9.4.3';updateEdit(k,[(-1,{3:8.61,4:9.125,1:13.99})])
 k='i9.5.3';updateEdit(k,[('prune',[0])])
 k='i9.6.3';updateEdit(k,[(5,{3:20.374,4:20.79})])
 k='i9.8.1';applyclear(k,[['范围','@i9.6.1',4.883,5.294]])
 k='i9.8.3';applyclear(k,[['工作绩效信息','@i8.7.1',5.794,7.099]],dict(use=k,edits=[]),[[0,2],[4,5]])
 audits('b6.4.5 b10.5.2b b13.1.1d b16.6.3a b21.1.2c b24.1.6 b26.1b i8.3.1 i8.4.3 i8.5.3 i8.7.3 i9.3.1 i9.4.3 i9.5.3 i9.6.3 i9.8.1 i9.8.3','t29x')

