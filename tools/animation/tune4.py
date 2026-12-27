from improve import *
def fix4():
 mk("15.2.1",rows=[[0,1],[2,3]],prune=[],spec=dict(use="15.2.1",edits=[],trim={'0':[2.82,None,'工作就做完了吗？']}))
 mk("16.5.2",spec=bestsofar("16.5.2"))
 mk("16.6.3",rows=[[0,2]],prune=[])
 mk("17.1.2",rows=[[1,3]],prune=[0])
 a=bestsofar('17.3.3');a['trim']={'1':[2.68,3.775,'姓名、部门。']}
 mk("17.3.3",rows=[[0,4]],spec=a,prune=[])
 mk("17.5.3",rows=[[1,2]],prune=[])
 mk("17.6.1",rows=[[0,1]],prune=[])
 a=loadif('manual.json')['18.2.1'];mk('18.2.1',spec=a,swap=[['鼓励','@22.3.1']])
 a=bestsofar('18.5.1');a['trim']={'0':[2.793,None,'谁把路线变化通知司机，谁跟供应商要零件？']}
 mk("18.5.1",spec=a,prune=[],rows=[[0,3]])
 mk('19.2.1',rows=[[2,3]],prune=[])
 mk('19.2.4',rows=[[2,3]],prune=[0])
 mk('20.2.1',swap=[['培养','6.3.1d']],rows=[[0,2]],prune=[])
 mk("9.4.3",prune=[2,4],rows=[[0,3]],swap=[['矩阵','z96.27r']])
 review('15.2.1 16.5.2 17.3.3 18.2.1 18.5.1 19.2.4 20.2.1 9.4.3 22.2.5'.split(),'ns',False)
if __name__=='__main__':fix4()
