from tune76 import *
keys=[]
def patch(key,cmd):
 k='x'+key;keys.append(k)
 if k not in read('manual.json'):fixdata(k,read('adv-recipe.json')[k])
 updateEdit(k,cmd)
def zoom(k0,func):
 k='x'+k0;keys.append(k)
 s=deepcopy(manual(k));func(s);fixdata(k,s)
patch('2.1.3e2',[(0,{0:15.054,3:3.144}),(1,{0:11.392,3:7.755})])
patch('2.1.3e4',[('trim',{'2':[None,None,'混合型怎么分？明细留在关系库，汇总结果交给多维库。考试先认清两样东西分别放在哪儿。']}),(0,{0:16.489,1:16.934,3:14.268,4:14.647}),(1,{4:15.806}),(2,{4:15.808})])
patch('20.4.2e7',[(1,{0:4.591,3:13.788,4:13.985}),(2,{0:3.849,1:4.066,4:3.635})])
patch('24.2.2e6',[(1,{3:2.282,4:2.421}),(2,{4:3.017})])
def fix8(s):
 ed=s['parts'][-1][2]['edits']
 ed[1]=[14.102,14.488,'@15.2.2',1.243,1.484]
 ed[0][3]=6.437
def fix9(s):
 ed=s['parts'][0][2]['edits']
 ed[2]=[3.905,4.197,'@15.2.2',1.251,1.48]
 ed.insert(2,[4.197,4.585,'@z22.1.5e1',6.401,6.842])
def fix5(s):
 ed=s['parts'][-1][2]['edits']
 ed.insert(0,[17.96,18.461,'@15.3.2',.2,.8])
 t=targets('@x20.4.2e5',*findrange('@x20.4.2e5','调查'))
 print('possible',t[:2])
 if t:
  _,src,_,_,lt,rt,_=t[0];ed[0][2:]=[src,round(lt-.065,3),round(rt-.062,3)]
 else:ed.pop(0)
zoom('24.2.2e8',fix8);zoom('24.2.2e9',fix9);zoom('20.4.2e5',fix5)
for k in keys:print(k,*verify(k,manual(k))[:2])
review(keys,'ax10',False)
