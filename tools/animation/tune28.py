from tune27 import *
origK=lambda k:read('term-recipe.json')[k]
def fast(k,rows=None,src=None,mod=None):
 a=deepcopy(src or manual(k))
 if mod:mod(a)
 if rows:a['rows']=rows
 fixdata(k,a)
def cutRows(k,rows):fast(k,[rows] if isinstance(rows[0],int) else rows)
if __name__=='__main__':
 applyclear('b1.4.3',[['阈','@14.3.3',12.421,12.686,'遇']])
 k='b26.2a'
 s=manual(k);s['edits'][-1][0]=12.31;mk(k,spec=s)
 k='b23.3.3';applyclear(k,[['维修','@23.3.1',12.195,12.618]])
 applyclear('i8.4.2',[['收集','@b18.8.1',10.462,10.948]],origK('i8.4.2'))
 k='i8.4.3';v=bestsofar(k);v['trim']={'0':[None,4.67,'这道默写题只有一个总的输出，项目管理计划。']};v['rows']=[[0,1],[1,2]];mk(k,spec=v)
 k='i8.5.3';fast(k,[[0,1],[2,3]])
 k='i8.7.3';v=manual(k);v['edits']=[q for q in v['edits']if q[0]<8];applyclear(k,[['绩效','@6.4.5',8.25,8.705]],v,[[0,1]])
 fast('i9.3.3',[[0,2]])
 fast('i9.4.1',[[0,5]])
 fast('i9.5.1',[[0,2],[5,6]])
 applyclear('i9.5.2',[['方案','@15.2.3',9.725,10.174]])
 applyclear('i9.5.3',[['描述','@9.1.1',3.707,4.193],['成果','@8.9.3',6.19,6.768]],origK('i9.5.3'),[[0,3]])
 fast('i9.6.2',[[0,2]])
 applyclear('i9.6.3',[['结构','@b13.4.3',9.182,9.873]],origK('i9.6.3'),[[0,5]])
 applyclear('i9.7.1',[['质量','@12.4.3',2.796,3.289],['成果','@8.9.3',4.853,5.515],['绩效','@b11.3.3',8.463,8.903]],origK('i9.7.1'),[[0,4]])
 fast('i9.7.3',[[0,3]])
 fast('i9.8.1',[[0,2]])
 applyclear('i9.8.3',[['绩效','@6.4.5',6.128,6.58]],origK('i9.8.3'),[[0,2],[4,5]])
 reviewit('b1.4.3 b26.2a b23.3.3 i8.4.2 i8.4.3 i8.5.3 i8.7.3 i9.3.1 i9.3.3 i9.4.1 i9.4.3 i9.5.1 i9.5.2 i9.5.3 i9.6.1 i9.6.2 i9.6.3 i9.7.1 i9.7.2 i9.7.3 i9.8.1 i9.8.3','t28x',False)

