from pathlib import Path
import json,math,itertools
papers=json.loads(Path(__file__).with_name('cases.json').read_text())
assert len(papers)==6
def net(b=5,c=4,d=3,e=2):
 durations=dict(zip('ABCDEFG',[3,b,c,d,e,4,2]))
 pred=dict(zip(durations,['','A','A','B','BC','DE','F']))
 ef={};lf={}
 for k,t in durations.items():ef[k]=max([ef[j]for j in pred[k]],default=0)+t
 for k in reversed(durations):lf[k]=min([lf[j]-durations[j]for j in durations if k in pred[j]],default=ef['G'])
 return ef['G'],ef['E']-e,lf['C']-ef['C'],ef['E']-e-ef['C']
r1=[*net(),net(c=6)[1],net(d=1)[0],min(d*4+2*e for d in range(3)for e in range(2)if net(d=3-d,e=2-e)[0]<=15)]
p2=papers[1]['c'][1]
bac,pv,ev,ac=map(sum,zip(*[[int(x)for x in row[1:]] for row in p2['g'][1:]]))
r2=[ev-ac,ev-pv,ev/ac,ev/pv,ac+bac-ev,ac+(bac-ev)*ac/ev,bac*(1-ac/ev),(bac-ev)/(bac-ac)]
scores3=[.3*80,9+.1*50,16]
income=[w*.4+d*.6 for w,d in [(100,10),(65,35),(30,45)]]
prefer=.4*max(100,65,30)+.6*max(10,35,45)
r3=[*scores3[:2],scores3[0]-min(scores3),16-.1*50,*income[:2],prefer,prefer-max(income)]
t={x:((int(a)+4*int(m)+int(b))/6,((int(b)-int(a))/6)**2) for x,a,m,b in papers[3]['c'][1]['g'][1:]}
length,variance=max([tuple(map(sum,zip(*(t[x]for x in r)))) for r in ['ABD','ACD']]);sd=math.sqrt(variance)
from statistics import NormalDist
r4=[*t['B'],length,variance,sd,NormalDist(length,sd).cdf(17+math.sqrt(6))*100,length+sd*1.645]
def npv(flows):return sum(x/(1.1**i)for i,x in enumerate(flows))
def recover(flows):
 for i in range(1,len(flows)):
  if sum(flows[:i+1])>=0:return i-1-sum(flows[:i])/flows[i]
a,b=[[float(x.replace('−','-'))for x in r[1:]]for r in papers[4]['c'][1]['g'][1:]]
r5=[a[2]/1.21,npv(a),npv(b),npv(b)-npv(a),recover(a),recover(b),(npv(a)-npv(b[:-1]))*1.1**3]
def cost(x):return min(260,(x-200)*.6+230)
w=[[int(v)for v in row[1:]]for row in papers[5]['c'][1]['g'][1:]]
def assignments(fixed):return min(sum(w[i][p[i]] for i in range(3))for p in itertools.permutations(range(3)) if not fixed or p[0]==0)
r6=[cost(230)-230,cost(230),cost(270),cost(270)-270,min(x for x in range(200,301)if cost(x)==260),assignments(False),assignments(True)]
count=[0,0,0,0]
for i,r in enumerate([r1,r2,r3,r4,r5,r6]):
 p=papers[i]
 nums=[v for c in p['c'] for s in c['s']for v in s.get('v',[])]
 assert len(nums)==len(r)
 for v,b in zip(nums,r):assert round(b,v[3])==v[4],(i,v,b)
 for a in p['c']:
  checks=[pt for s in a['s']for pt in s.get('b',[])]
  subnum=[pt for s in a['s']for pt in s.get('v',[])]
  assert sum(b[0]for b in checks+subnum)==25
  count[0]+=len(checks);count[1]+=len(subnum);count[2]+=sum(b[0] for b in checks);count[3]+=sum(b[0] for b in subnum)
 assert len(p['e']['p'])==3 and sum(len(a)-1 for a in p['e']['p'])==9
 print(i+1,[a[4]for a in nums])
print('Self criteria, numeric fields, self points, numeric points',count)
