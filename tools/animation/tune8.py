from tune7 import *
# Micro-edit syllables by their boundaries in other passages with the same voice.
def donor(k,word,src,srcword,sto=0,dto=0,dl=0,dr=0,gain=.97,dt=.007):
 v='@'+k
 l,u=findrange(v,word,sto);i,j=findrange(src,srcword,dto)
 a,b,name,t,r=cutbound(v,[l,u,src,i,j])
 return [round(a+dl,4),round(b+dr,4),name,t,r,gain,dt]
def refine(k,donors=(),prune=None,row=None,trim=None,opts=False,base=None):
 s=base or bestsofar(k)
 if prune!=None:s['edits']=[p for j,p in enumerate(s['edits'])if j in prune]
 for req in donors:
  e=donor(k,*req)if type(req[0])==str else req
  s['edits']=[p for p in s['edits']if not (p[0]<e[1] and p[1]>e[0])]
  s['edits'].append(e)
 s['edits'].sort(key=lambda p:-p[0])
 if trim:s['trim']=trim
 if row:s['rows']=row
 if opts and s['edits']:
  t=optimize(k,scored(k,s),count=10,mode=1)
  s=t[0]
 print('use',k,s['edits'])
 mk(k,spec=s)
def custom8():
 refine('24.1.2',[],[],[[2,3]],{'2':[7.81,12.038,'招投标要遵循公开、公平、公正和诚实信用。']})
 refine('b1.1.2',[],[2],[[0,3],[3,4]],{'3':[16.306,None,'测试、交付，投入使用后还要运行和维护。']})
 refine('b1.4.2',[['提交','z94.86','提交']],[])
 refine('b1.4.3',[[11.162,11.507,'z95.68r',5.764,6.209],['阈','z99.18.8.3','遇']],base=loadif('manual.json')['b1.4.3'])
 refine('b2.1.2a',[['帧','z92.3r','真',0,0,-.079,.08],['网络','@2.1.2','网络']]if '网络' in index()['@2.1.2'][0] else [['帧','z92.3r','真',0,0,-.079,.08]],[2,3,4],[[0,3]])
 refine('b2.1.3a',[['提交','z97.2.7r','提交']],[1])
 refine('b2.1.3c',[['地址','z93.13','地址']],[0,2,3,4],opts=True)
 refine('b2.2.2',[['软件','z92.28','软件']],[0,1])
 refine('b2.2.2a',[['权限','8.10e','权限']],[1,2])
 refine('b2.2.3',[],[1,2],[[0,3]])
 refine('b2.2.4',[],[],[[0,1],[1,4]],{'0':[None,5.4,'果园、物流和超市共同记账，只有获准的机构能参加。']})
 refine('b2.2.5',[['数字','8.5.3e','数字']],[0,1,2,3,4],opts=True)
 refine('b3.1.4',[],[0,1,2,4],[[0,3],[4,5]])
 refine('b3.2.1',[],[0,1],[[0,1],[1,4]],{'0':[None,3.812,'把固有风险、控制风险和检查风险相乘。']})
 refine('b3.2.4',[],[2,4,5],[[0,1],[1,2],[2,3]],{'1':[None,11.905,'接着抽查多个系统，离职后账号是否及时停用。'],'2':[13.91,18.92,'只看报销系统能不能自动挡住同一张发票重复报销。']})
 review('24.1.1 24.1.2 b1.1.2 b1.4.2 b1.4.3 b2.1.2a b2.1.3a b2.1.3c b2.2.2 b2.2.2a b2.2.3 b2.2.4 b2.2.5 b3.1.4 b3.2.1 b3.2.4'.split(),'t8x',True)
if __name__=='__main__':custom8()
