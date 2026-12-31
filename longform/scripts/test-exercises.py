"""Cross-check the offline exercises against their shots, independently redo math.
Run after npm run guide. Requires only the Python standard library.
"""
from collections import Counter
from pathlib import Path
import math,os,re,json
from math import ceil,comb,log2,isclose
os.chdir(Path(__file__).resolve().parents[1])
def read(path):return json.loads(Path(path).read_text())
a=read('work/atlas.json')
flags=read('work/flags.json')
assert len(flags)==24 and sum(map(len,flags.values()))==122
for n in range(1,25):
    film=a['films'][n]
    assert flags[f'Ch{n:02}']==film['flags']
    assert len(film['highlights'])==3
    assert sorted(item['key'] for item in film['flags'].values() if 'key' in item)==[1,2,3]
assert sum('topic' in item for obj in flags.values()for item in obj.values())==51
print('72 handbook markers and 51 case clips match the video edit.')
tasks=a['tasks']
assert len(tasks)==len({row[5]for row in tasks})==1165
assert Counter(t[3]for t in tasks)==dict(review=72,check=428,test=260,desk=234,process=49,goal=39,field=83)
assert set(t[2]for t in tasks)==set(a['ref'])
steps={(n,t):(code,k)for n,items in enumerate(a['steps'])for t,h,k,code,_ in items}
for n,ts,code,k,title,q,choices,ans,solution,why in tasks:
    assert 0<ts<a['films'][n]['duration']
    assert title.strip() and q.strip() and solution.strip() and why.strip() and code in a['ref']
    assert steps[n,ts]==(code,k)
    if k=='check':assert len(choices)==len(set(choices))==3 and choices.index(solution)==ans
    elif k=='test':assert choices==['成立','不成立'] and ans in (0,1)
    else:assert not choices and ans==-1
# Verify the resolution shown at both ends of each problem using the actual
# displayed number cards. Other operands come from stated assumptions per case.
def performance(index,x,y):
    pct=lambda x,y:round(100*x/y,2)
    return {
       1:lambda:(pct(y,x),max(0,ceil(x*.8)-y)),
       2:lambda:(pct(y,x),x-y),
       3:lambda:(pct(y,40),pct(y-x,40)),
       4:lambda:(pct(y,x),x-y),
       5:lambda:(x-y,pct(x-y,x)),
       6:lambda:(x-y,pct(x-y,10)),
       7:lambda:(pct(y,x),x-y),
       8:lambda:(x-y,pct(x-y,x)),
       9:lambda:(pct(y,x),x-y),
       10:lambda:(max(x,y)+3,max(x,y)-max(x,y-2)),
       11:lambda:(y-x,pct(y-x,x)),
       12:lambda:(max(0,8-max(3,x,y)),max(0,5-max(0,8-max(3,x,y)))),
       13:lambda:(6*x+y,max(0,6*x+y-14)),
       14:lambda:(pct(y,x),x-y),
       15:lambda:(pct(y,x),x-y),
       16:lambda:(1+x+y,max(0,1+x+y-4)),
       17:lambda:(x-y,x-y-(40-4)),
       18:lambda:(x-y,pct(x-y,x)),
       19:lambda:(pct(y,x),x-y),
       20:lambda:(x+y+2,100-x-y-2),
       21:lambda:(x+y-1,10-(x+y-1)),
       22:lambda:(x+y,pct(x,x+y)),
       23:lambda:(pct(y,x),pct(8,100)-pct(y,x)),
       24:lambda:(pct(y,x),x-y),
       25:lambda:(pct(y,x),90-pct(y,x)),
       26:lambda:(1+x+y,max(0,6-(1+x+y))),
       27:lambda:(pct(y,x),x-y),
       28:lambda:(pct(y,x),pct(x,100)),
       29:lambda:(20+y,pct(20+y,1000+x)),
       30:lambda:((x*y+8)/10,pct(x if y>5 else 0,10)),
       31:lambda:(x+y,max(0,x+y-8)),
       32:lambda:(ceil(max(0,x-y)/30),ceil(max(0,x-y-20)/30)),
       33:lambda:(pct(x,y),y-x),
       34:lambda:(x-y,pct(x-y,10)),
       35:lambda:(max(x,y)+2,max(x,9)+2),
       36:lambda:(x/100*8,y/100*2-x/100*8),
       37:lambda:(x+y,25-x-y),
       38:lambda:(x*2000,x*2000-y),
       39:lambda:(8-x,max(0,y-(8-x)))
    }[index]()

plan=read('work/plans/Ch18.json')
seen=set()
for i,cut in enumerate(plan['cuts']):
    if cut['k']!='goal' or cut['m'][2]!=0:continue
    m=cut['m'];code=m[0]
    other=plan['cuts'][i+1]
    assert other['m'][:2]==m[:2] and other['m'][2]==1 and other['m'][3:]==m[3:]
    assert cut['end']==other['fromFrame']
    assert cut['end']-cut['fromFrame']>=10*plan['fps'] and cut['thinking']>=2.5*plan['fps']
    assert other['end']-other['fromFrame']>=9*plan['fps']
    assert code not in seen
    seen.add(code)
    prompt,=[t for t in tasks if t[3]=='goal' and t[4].startswith(code+' ')]
    expected=performance(int(code[1:]),*(v for l,u,v in m[5]))
    assert len(m[6])==2
    for (label,v),value in zip(m[6],expected):
        written=float(re.match(r'-?\d+(?:[.]\d+)?',v).group())
        assert written==value and label+' '+v in prompt[8],(code,expected,v)
    assert '第几天' not in prompt[5]
    assert all(s in prompt[5]for s in [m[7],*cut['exercise'].values()])
    assert all(s in prompt[9]for s in m[11])
assert len(seen)==39
print('39/39 performance cases match both on-screen values, worked steps and seek targets.')

def norm(s):return s.replace('−','-').replace('－','-').replace('＝','=').replace(' ', '')
def point(i,value):
    k=tasks[i][3]
    if isinstance(value,bool):
        assert k=='test' and tasks[i][7]==(0 if value else 1),(i,tasks[i][5],value)
    elif isinstance(value,str):
        assert norm(value) in norm(tasks[i][8]),(i,tasks[i][8],value)
    else:
        s=norm(tasks[i][8])
        pos=s.rfind('=')
        matches=re.findall(r'-?\d+(?:\.\d+)?',s[pos+1:])
        assert matches and isclose(float(matches[0]),value,rel_tol=1.e-8,abs_tol=1.e-8),(i,value,s,matches)
def equilibrium(rows):
    p=max(map(min,rows));q=min(map(max,zip(*rows)))
    assert p==q
    return p
def regret(rows):
    best=list(map(max,zip(*rows)))
    loss=[max(b-v for b,v in zip(best,row))for row in rows]
    return loss.index(min(loss))
# Stable card indices (the original 760 are preserved when extending the deck).
mathcases={
 1:log2(8/4),31:f'共 {log2(8):g} 比特',
 183:70-55==15,184:115-95,190:11/1.1-10,280:(23-20)/20>.10,
 291:(2+5+14)/3,292:(2+4*5+14)/6==7,
 296:max(6,5)-max(6-2,5)==1,299:30-20,302:max(12-2,12),303:max(6,9),304:7-3,
 306:8+3*3<10+3,307:-3+3*2,310:9-12==-3,311:2+(50-40)/(60-40),
 321:1200+300*8==3600,325:90+6==96 and 90+6+4==100,326:120+12,328:200/(80/100),
 329:120/(48/60)==132,331:(132+3)+(8-3),332:f'SV={8-10}万，CV={8-9}万',
 348:2+3,349:3+4==7,366:6*.8-9*.4,378:ceil(760/(5*40)),379:3*2==6,
 417:comb(7,2)-comb(5,2)==10,427:comb(11,2)-comb(9,2),428:comb(5,2),429:comb(7,2)-comb(5,2),
 459:.6*20+.4*5-6==14,460:128-116,474:f'恰好{10/200:.0%}，尚未触发',
 475:(.3-.1)*20-2,477:.2*-15,487:60000/(500-200),488:60000+1000*10<4000*10,
 499:90+10+(100-90)*.2,504:90+12+(80-90)*.4,
 616:6/12==.5,617:86+24-30,635:10*1.1**2==12,636:121/(1.1**2),
 637:isclose(6.05/1.1+6.05/1.1**2-10,.5),638:121/1.1-100,
 639:5*4==max(5*x+4*y for x in range(5)for y in range(4)if 2*x+y<=8 and x+2*y<=7),
 640:max(3*x+2*y for x in range(6)for y in range(7)if x+y<=8),
 641:1+9<=2+2,642:min(n*(1+2)+(5-n)*(4+3)for n in range(6)),
 643:min(2+9,3+4)==7,644:min(2+8,3+3),645:min(2+min(7,8),4+min(3,6))==7,
 646:min(2+9,5+3),647:6==min(6,2+1),648:sum(sorted([2,3,4])[:2]),
 649:equilibrium([(4,2),(3,1)])==2,650:equilibrium([(4,6),(2,7)]),
 651:regret([(10,0),(6,6)])==0,652:'甲乙丙'[regret([(90,20),(60,50),(70,40)])],
 653:12/5,654:100*1.1**2,655:sum(sorted([2,3,4])[:2]),
 692:30-24+3-5,694:f'{6/20:.0%}',731:f'{8/40:.0%} 和 {8/10:.0%}',
 869:f'结果为 {(7+4*8+12)/6:g}',873:f'={sum([2,4,10,4,5,8,5,6])}',
 874:f'每天 {(4800-4600)/(8-6):g} 元',875:f'仍有 {44-2-3} 天',
 876:'原关键线路至少要省六天',880:f'负 {5-4} 万',
 886:f'={(6+4*9+18)/6:g} 万元',891:f'={120-132} 万',932:f'增加 {comb(10,2)-comb(8,2)} 条',
 948:f'={.5*8-.25*4:g} 万元',966:f'={90+10+(80-90)*.4:g} 万元',
 1045:f'={121/1.1-100:g} 万',1046:f'优先净现值 {max(9,12)} 万',
 1048:f'={(9+1)/4:g} 年',1049:f'余 {360-9*20-4*24}',1051:f'共 {(4-1)*2} 千米',
 1052:f'第{"一二三"[[7,3,5].index(min([7,3,5]))]}项的 {min([7,3,5])} 万'
}
for i,v in mathcases.items():point(i,v)
assert f'{2*100+3*120+150} 元' in tasks[876][5]
print(len(mathcases),'additional numerical answers checked.')
# Solve the independent prompts as well as their extensions on film. The first
# answer shown in the player need not be the last result of the animation.
fields={}
for n in range(1,25):
    p=read(f'work/plans/Ch{n:02}.json')
    start,review=p['units'][-2:]
    assert start['stage']=='field' and review['stage']=='review'
    assert review['fromFrame']-start['fromFrame']==p['practiceLength']
    for c in p['cuts']:
        if c['k']=='field':fields[n,c['index']+1]=c
assert len(fields)==83
prompt=dict(zip(fields,tasks[1082:],strict=True))
computed=set()
for key,c in fields.items():
    n,time,code,k,title,q,choices,correct,answer,why=prompt[key]
    assert n==key[0]and time==round(c['fromFrame']*1000/24)and k=='field'
    assert c['c']==code and c['h']==title and q.endswith(c['q'][0][2])
    assert answer and why and answer!=why
def check_field(n,m,answer,*reveals):
    computed.add((n,m))
    item=prompt[n,m]
    shot=fields[n,m]
    assert norm(answer)in norm(item[8]),(n,m,answer,item[8])
    visible=''.join(text for _,_,text in shot['q'][1:])+shot['field']['result']
    for x in reveals:assert norm(x) in norm(visible),(n,m,x,visible)
check_field(1,2,f'{log2(8/4):g} 比特',f'{log2(4):g} 比特',f'{log2(8):g} 比特')
check_field(1,3,f'{log2(1):g} 比特','0 比特')
outage=35-15;lost=15-0
check_field(4,1,f'{outage} 分钟',f'少 {30-outage} 分钟')
check_field(4,2,f'{lost} 分钟',f'容限 {lost-5} 分钟')
check_field(7,1,f'{8-12} 万元',f'{8-12}万元')
check_field(7,2,f'{6*10/60:g} 万小时',f'{6*10} 万分钟')
check_field(9,1,f'{100-60-25} 人时','15 人时')
arrival=max(4,6);finish=arrival+3
check_field(10,1,f'时点 {arrival} 会合',f'时点 {finish} 完工')
check_field(10,2,f'时点 {finish-3-4} 开始',f'自由时差 {arrival-4}')
check_field(10,3,f'{min(6,5)-4} 天','1 天')
assert [max(4+i,6)+3 for i in (1,2)]==[finish]*2
check_field(10,4,f'时点 {arrival} 开始',f'{max(4+3,6)+3} 天','晚 1 天')
mean=(2+4*5+14)/6;std=(14-2)/6
z=(8-mean)/std
check_field(10,5,f'{z:g} 个标准差',f'期望是 {mean:g}',f'约为 {std:g}',
            f'{.5*(1+math.erf(z/math.sqrt(2))):.1%}')
bac=30+50+20;pv=30+50;ev=30+50*.6;ac=70
check_field(11,1,f'{pv} 万元',f'={pv}万元')
check_field(11,2,f'多 {ac-ev:g} 万元',f'CV={ev-ac:g}万元',f'SV={ev-pv:g}万元')
eac=ac+bac-ev
check_field(11,3,f'{eac:g} 万元',f'约为 {bac/(ev/ac):.2f}')
check_field(11,4,f'还需 {eac-ac:g} 万元',f'偏差为负 {eac-bac:g}')
counts=sorted([48,15,5,32],reverse=True)
share=sum(counts[:2])/sum(counts)
check_field(12,1,f'{share:.0%}',f'前两类占 {share:.0%}')
check_field(13,1,f'至少需要 {ceil(4/(4//3))} 人','4 人')
check_field(14,1,f'{comb(7,2)-comb(5,2)} 条','21 − 10 ＝ 11')
check_field(15,2,f'{(.2-.05)*10-.8:.1f} 万元',f'共 {.05*10+.8:.1f} 万元')
check_field(16,1,f'{200*40+2000:,} 元',f'{200*40+2000:,}元')
check_field(16,2,f'买方多付 {200*10:,} 元',f'{200*10:,} 元')
check_field(18,1,f'{8+5} 分钟升到 {12+3} 分钟',f'{8+5} 变成 {12+3}')
check_field(20,2,f'{90-40} 万元，两项合计 {50+35} 万元','85 万元')
# Independently perform Vogel's penalty method, stopping once only one
# destination remains. Do not treat the first feasible allocation as optimal.
supply=[20,25];demand=[15,10,20];cost=[[4,9,12],[5,6,8]]
assert sum(supply)==sum(demand)
check_field(21,1,f'{sum(demand)} 箱',f'总库存 {sum(supply)} 箱')
allocation=[[0,0,0],[0,0,0]]
remain=supply.copy();need=demand.copy()
def assign(i,j):
    qty=min(remain[i],need[j])
    assert qty>0
    allocation[i][j]+=qty;remain[i]-=qty;need[j]-=qty
    return qty
def vogel():
    rows=[i for i,q in enumerate(remain)if q]
    cols=[j for j,q in enumerate(need)if q]
    candidates=[]
    for group in ([[(i,j)for j in cols]for i in rows]+[[(i,j)for i in rows]for j in cols]):
        a,b,*_=sorted((cost[i][j],i,j)for i,j in group)
        candidates.append((b[0]-a[0],a[1],a[2]))
    largest=max(candidates)
    assert sum(k[0]==largest[0]for k in candidates)==1
    return largest
penalty,i,j=vogel()
assert (i,j)==(0,0)
check_field(21,2,f'{penalty} 元',f'罚数 {penalty}')
qty=assign(i,j)
check_field(21,3,f'填 {qty} 箱',f'余 {remain[i]} 箱')
penalty,i,j=vogel()
assert (i,j)==(1,2)
check_field(21,4,f'罚数 {penalty} 最大',f'三店列为 {penalty}',f'{cost[i][j]} 元格')
assert assign(i,j)==20 and need==[0,10,0]
for i in range(2):assign(i,1)
assert list(map(sum,allocation))==supply and list(map(sum,zip(*allocation)))==demand
totals=[sum(allocation[i][j]*cost[i][j]for i in range(2))for j in range(3)]
check_field(21,5,f'{sum(totals)} 元',f'一店 {totals[0]}，二店 {totals[1]}，三店 {totals[2]}',f'共 {sum(totals)} 元')
check_field(22,1,f'甲 {20/100:.0%}，乙 {4/80:.0%}','甲 20%，乙 5%')
assert len(computed)==30
print(len(fields),'fieldwork prompts, answer keys and',len(computed),'numerical walkthroughs checked.')
# Confirm both hard deadlines and the two equivalent least-cost 38-day
# schedules in the video, independently of the website's own solver.
site=read('content/website.json')
routes=site['routes']
data={r['id']:r for r in site['table']}
assert len(data)==14 and len(routes)==6
def duration(choices):
    return max(sum(data[k]['normal']-choices.get(k,0)for k in path)for path in routes)
def fee(choices):return sum(data[k]['rate']*v for k,v in choices.items())
assert duration({})==44 and duration({'M':1})==duration({'M':2})==43
assert duration({'J':2,'N':3})==39 and fee({'J':2,'N':3})==560
for d in data.values():
    assert d['normal']-d['fast']==d['limit'] and d['cost']+d['rate']*d['limit']==d['total']
def schedules(target,limit,items,plan):
    if duration(plan)<=target:
        yield fee(plan),sorted(plan.items())
        return
    if not items:return
    k,*tail=items
    yield from schedules(target,limit,tail,plan)
    for v in range(1,data[k]['limit']+1):
        amount=v*data[k]['rate']
        if amount<=limit:yield from schedules(target,limit-amount,tail,{**plan,k:v})
for goal in (38,42):
    expected=site['best'][str(goal)]
    found=list(schedules(goal,expected['fee'],list(data),{}))
    assert found and min(f for f,s in found)==expected['fee']
    assert sorted(s for f,s in found)==sorted(sorted(v.items())for v in expected['plans'])
    print('deadline',goal,'days, least cost',min(f for f,s in found),'solutions',len(found))
print('PASS',len(tasks),'distinct exercises,',len(a['ref']),'units checked.')
