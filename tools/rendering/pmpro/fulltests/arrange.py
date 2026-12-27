from pathlib import Path
import json,math,itertools,random,collections
from itertools import permutations as perm
D=Path(__file__).parent
def slurp(k):return json.loads((D/(k+'.json')).read_text())
def dump(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
def c(s):return int(s.split('.')[0])
rng=random.Random(20261227)
def shuffled(l):
 l=list(l)
 rng.shuffle(l)
 return l
codes=[r[0]for r in slurp('units')]
print('units',len(codes),codes[:2],codes[-3:])
q=[r for n in range(1,27)for r in slurp('q'+str(n))]
assert [r[0]for r in q]==codes
where={x[0]:x for x in q}
extra=slurp('qcalc')
en=q[-2:]+slurp('qen')
z=q[:-2]+extra
assert len(set(r[1]for r in z+en))==len(z)+len(en)==450
assert all(len(r)==7 and len(set(r[2:6]))==4 and len(r[-1])>=20 and r[0]in codes and all(s.strip()for s in r) for r in z+en)
assert not any('；'in ''.join(r)for r in z+en)
# 通过独立枚举或计算核对各题的量值，不由选项反推。
checked=set()
def numeric(r,a,exact=False):
 ref=r[2].replace('−','-')
 valid=str(a) in ref if not exact else str(a)==ref
 assert valid,(r[0],a,r[2])
 checked.add(r[1])
v=lambda k,a:numeric(where[k],a)
v('1.1.1',int(math.log2(16)-math.log2(2)))
v('7.2.3',130-96)
v('10.6.1',math.ceil(12/(2*.5)))
v('10.6.2',(4+7*4+16)//6)
v('10.7.2',sum([4,4]))
v('10.8.2',5-3)
v('11.1.1',abs((80+16*4)-(100+9*4)))
v('11.1.3',7-9)
v('11.2.3','%s 至 %s'%(8*5,8*7))
v('11.5.3',str(800+60)+'、'+str(800+60+40))
v('11.6.1',55+9)
v('11.6.2',int(250+(500-200)*250/200))
v('11.6.3',420-465)
v('12.3.2',4+6)
assert 90<108<110 and 108>105
v('13.4.2',5*3+math.ceil(5/2))
choose=lambda n:n*(n-1)//2
v('14.3.2',choose(11)-choose(8))
v('16.3.2',next(i for i in range(300) if i*400==60000+100*i))
v('21.1.1','%.2f'%(10*1.05**3))
v('21.1.2','%.2f'%(-120+66/1.1+66/1.1**2))
v('21.2.1',max(3*x+2*y for x in range(7)for y in range(7)if x+y<=6 and 2*x+y<=8))
v('21.2.2',min(i+(4-i)*5+(5-i)*3+(1+i)*2 for i in range(5)))
a=[[2,5,8],[3,8,6],[7,4,5]]
v('21.2.3',min(sum(a[j][i] for j,i in enumerate(p))for p in perm(range(3))))
v('21.2.4',min(3+8,6+4))
def tree(t):
 p=set('A')
 for _ in range(3):
  for i,j,w in t:
   if i in p or j in p:p.update((i,j))
 return len(p)==4
v('21.2.5',min(sum(e[2]for e in t)for t in itertools.combinations([('A','B',1),('A','C',4),('B','C',2),('B','D',5),('C','D',3)],3)if tree(t)))
v('21.2.6',max(min(4,2),min(5,3)))
assert max(min(4,2),min(5,3))==min(max(4,5),max(2,3))
v('21.2.7',min(max(90-a,50-b)for a,b in [(90,10),(70,40),(50,50)]))
v('23.1.4',str(100*12//15)+'%')
answers=[7//2+1,280-110-95+15,int(math.hypot(18/6,24/6)),max(6,4)-max(3,4),str(10-9)+' 和 '+str(13-9),str(480+6)+' 和 '+str(20-6),'%.2f'%((600-240)/(600-300)),str(270-225),'%.1f%%'%(10/80*100),math.ceil(720/8/.75/10),choose(12)-choose(11),round(.7*40-.3*20-18),int(.2*100-8-.05*100),int((82*.7+92*.3)-(90*.7+70*.3)),min(125,120+12-round(20*.3)),2+(150-50-60)/80,round(.6*120-.4*20)]
assert len(extra)==len(answers)
for i,(s,k) in enumerate(zip(extra,answers)):
 numeric(s,k,i not in [7,11,13,16])
assert 2*.03/.04==1.5 and en[19][2].endswith('50%.') and en[26][2]=='Eight.'
print('numeric',len(checked),len([x for x in z if x[1]in checked]))
def counts(rows):return [sum(r[1]in checked for r in s)for s in rows]
# 每轮同章内交叉分配。穷举种子控制定量题、章覆盖和重题分散。
def assemble():
 rows=[[]for _ in range(6)]
 rank=shuffled(range(6))
 col=0
 for ch in range(1,26):
  for s in shuffled(x for x in z if c(x[0])==ch):
   if col%6==0: rank=shuffled(range(6))
   idx=rank[col%6]
   rows[idx].append(s)
   col+=1
 return rows
for attempt in range(30000):
 rows=assemble()
 if any(len(set(r[0]for r in s))!=70 for s in rows):continue
 if max(counts(rows))-min(counts(rows))>1:continue
 if any(sorted(ch for ch in range(1,25) if not any(c(r[0])==ch for r in s))not in [[],[7]]for s in rows):continue
 if max(abs(sum(8<=c(r[0])<=18 for r in s)-sum(8<=c(r[0])<=18 for r in z)/6)for s in rows)>1.8:continue
 break
else: raise ValueError('distribution')
print('sets',attempt,counts(rows))
parts={k:shuffled(r for r in en if r[0]=='26.'+str(k)) for k in [1,2]}
totals=[0,0,0,0]
paper=[]
for n,s in enumerate(rows):
 a=2+n%2
 mix=shuffled([parts[1].pop()for _ in range(a)]+[parts[2].pop()for _ in range(5-a)])
 order=[]
 for g in [range(1,8),range(8,11),range(11,15),range(15,19),range(19,26)]:
  group=shuffled(r for r in s if c(r[0])in g)
  order.extend(group)
 order+=mix
 assert len(order)==75
 # 每个位置分布均衡，固定答案避免导入备份后顺序错位。
 while True:
  target=shuffled(list(range(4))*18+[k for k in range(4) if k!=[1,3,2,0,3,0][n]])
  if any(len(set(target[i:i+4]))==1 for i in range(72)):continue
  if max(target[-5:].count(i) for i in range(4))>3:continue
  if any(len(set(target[i:i+12]))<3 for i in range(64)):continue
  break
 menu=[]
 for (code,p,right,b,d,e,why),t in zip(order,target):
  opts=shuffled([b,d,e]);opts.insert(t,right)
  totals[t]+=1
  menu.append([code,p,opts,t,why])
 sheets=[r[0]for r in menu]
 print(n+1,len(set(map(c,sheets))),sum(8<=c(k)<=18 for k in sheets),[target.count(i) for i in range(4)],len(menu))
 paper.append(menu)
assert not parts[1] and not parts[2]
key={r[1]:r[2] for r in z+en}
assert all(key[p]==opts[t] for s in paper for code,p,opts,t,why in s)
print('total',totals)
(D/'sheets.json').write_text(dump(paper))
if (D/'cases.json').exists():
 cases=slurp('cases')
 assert len(cases)==6
 text="'use strict';\nconst pmFullSheets="+dump([dict(q=q,**p)for q,p in zip(paper,cases)])+";\n"
 print('total sheets bytes',len(text.encode()))
 (Path('/workspace/sites/ke-du/dist/data')/'sheets.js').write_text(text)
