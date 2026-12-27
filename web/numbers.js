'use strict';
const calcTypes=[];
const calcDef=(tracks,id,name,category,formula,create,tip='')=>calcTypes.push({tracks:tracks.split(' '),id,name,category,formula,create,tip});
const all='pm arch sa',eng='arch sa',mg='pm sa';
const rnd=(n,d=2)=>{const val=Math.abs(n)*10**d;return Math.sign(n)*Number((Math.round(val+Math.max(1,val)*Number.EPSILON*6)/10**d).toFixed(d))};
const num=(label,answer,unit,steps,digits=2)=>({label,answer:rnd(answer,digits),unit,steps,digits});
function simple(txt,...fields){return {prompt:txt,fields}}
function makeNum(id,seed){
 const def=calcTypes.find(c=>c.id===id);
 if(!def)return;
 let st=seed>>>0;
 const r=(lo,hi,scale=1)=>{st=(Math.imul(1664525,st)+1013904223)>>>0;return (lo+Math.floor(st/(2**32)*(hi-lo+1)))*scale};
 const data=def.create(r);
 return {...data,track,id:'m_'+id+'_'+seed,name:def.name,title:def.name,type:id,seed,numbers:true,category:def.category,formula:def.formula,tip:def.tip}
}
calcDef(mg,'evm','挣值分析与完工预测','成本','CV = EV − AC　·　SV = EV − PV　·　CPI = EV / AC　·　SPI = EV / PV',r=>{
 const B=r(6,21,20),R=r(2,6,5),cont=r(2,5),pv=r(5,8)*10,ev=pv-r(1,3)*10,E=rnd(B*ev/100),P=rnd(B*pv/100),A=E+r(2,8)*2,k=E/A;
 return simple(`机房项目总预算 ${B+R} 万元，内含管理储备 ${R} 万元、应急储备 ${cont} 万元。状态日计划完成预算工作的 ${pv}%，实际完成预算工作的 ${ev}%，已支出 ${A} 万元。假定后续成本效率保持不变。`,
 num('完工预算 BAC',B,'万元',`项目总预算 − 管理储备 = ${B+R} − ${R}。应急储备已经计入基准。`),
 num('挣值 EV',E,'万元',`BAC × 实际完成比例 = ${B} × ${ev}%。`),
 num('成本偏差 CV',E-A,'万元',`EV − AC = ${E} − ${A}，负值表示超支。`),
 num('进度偏差 SV',E-P,'万元',`PV = ${B} × ${pv}% = ${P}，SV = ${E} − ${P}，负值表示落后。`),
 num('成本绩效指数 CPI',k,'',`EV ÷ AC = ${E} ÷ ${A}。`),
 num('进度绩效指数 SPI',E/P,'',`EV ÷ PV = ${E} ÷ ${P}。`),
 num('完工估算 EAC',B/k,'万元',`BAC ÷ CPI = ${B} × ${A} ÷ ${E}，按未舍入的效率计算。`),
 num('完工尚需估算 ETC',B/k-A,'万元',`EAC − AC = ${rnd(B/k)} − ${A}。`))
},'题干若注明偏差不再发生，应改用剩余预算工作量。SV 表示价值差额，不能直接当作天数。')
calcDef(mg,'forecast','偏差假设与 TCPI','成本','ETC = BAC − EV（非典型）　·　TCPI = (BAC − EV) / (BAC − AC)',r=>{
 const B=r(8,24,20),E=r(3,6)*B/10,A=E+r(2,6,3),P=E+B/10;
 return simple(`项目 BAC 为 ${B} 万元，状态日 PV、EV、AC 分别为 ${P}、${E}、${A} 万元。下列各问假设相互独立。`,
 num('本次偏差不再发生时的 ETC',B-E,'万元',`剩余工作按原预算完成，${B} − ${E}。`),
 num('本次偏差不再发生时的 EAC',A+B-E,'万元',`AC + ETC = ${A} + ${B-E}。`),
 num('进度和成本效率共同作用时 EAC',A+(B-E)*A*P/E/E,'万元',`AC + (BAC − EV) ÷ (CPI × SPI) = ${A} + ${B-E} ÷ [(${E}/${A}) × (${E}/${P})]。`),
 num('按原 BAC 完成所需 TCPI',(B-E)/(B-A),'',`剩余预算价值 ÷ 剩余资金 = ${B-E} ÷ ${B-A}。指数大于 1 表示剩余效率需高于单位水平。`))
})
calcDef(all,'cpm','关键路径与浮动时间','进度','EF = ES + 工期；LS = LF − 工期；TF = LS − ES；FF = min(紧后 ES) − EF',r=>{
 let A=r(1,4),B=r(2,5),C=B+r(1,4),D=r(2,5),E=r(2,6),F=r(1,4);
 const t=A+Math.max(B+D,C+E)+F,tf=t-A-F-D-B;
 return {...simple('某系统共六项活动，图中数字为天数。均为完成到开始、无时滞的依赖，项目从第 0 天开始，不限资源，不另设强制截止日。',num('最短总工期',t,'天',`路线 A–B–D–F 用 ${A+B+D+F} 天，A–C–E–F 用 ${A+C+E+F} 天，取最大值。${B+D===C+E?'两条路都关键。':(tf?'下':'上')+'方路径为关键路径。'}`),num('活动 D 最早开始 ES',A+B,'天',`A 与 B 完成后开始：${A} + ${B}。`),num('活动 B 最迟完成 LF',t-F-D,'天',`完工时点减去 F 与 D 的工期：${t} − ${F} − ${D}。`),num('活动 B 总浮动时间',tf,'天',`LF − EF = ${t-F-D} − ${A+B}。`),num('活动 B 自由浮动时间',0,'天',`D 的最早开始就是 B 的最早完成，${A+B} − ${A+B} = 0。`),num('活动 D 自由浮动时间',tf,'天',`汇合活动 F 的最早开始减去 D 的最早完成：${t-F} − ${A+B+D}。`)),diagram:[A,B,C,D,E,F]}
},'先从左到右取最大，再从右到左取最小。同一非关键链上各活动的总浮动时间不一定能相加使用。')
calcDef(mg,'crash','多关键路径赶工','进度','检查全部关键路径，比较共同活动与分支同时压缩的增量费用。',r=>{
 const n=r(6,12),p=r(2,6),q=r(3,8),t=p+q+r(-2,3),cost=p+q+Math.min(t,p+q);
 return simple(`A 为 2 天，随后并行 B 与 C 各 ${n} 天，两者都结束后执行 D 3 天。B 和 C 各可最多压缩 2 天，每天分别增加 ${p}、${q} 千元；D 最多压 1 天，增加 ${t} 千元。A 不可压缩。`,
 num('仅把 B 压缩 2 天后的工期',n+5,'天',`C 仍需 ${n} 天，工期为 2 + ${n} + 3。`),
 num('比原计划提前 1 天的最低增量费用',Math.min(t,p+q),'千元',`D 压 1 天花 ${t}，B、C 各压 1 天花 ${p+q}，取较小值。`),
 num('比原计划提前 2 天的最低增量费用',cost,'千元',`D 最多压一天，所以第二天必需同时压 B 与 C。比较 ${t} + ${p+q} 与 2 × ${p+q}。`))
})
calcDef(all,'pert','三点估算与标准差','进度','PERT 期望 = (O + 4M + P)/6；σ = (P − O)/6；独立任务的方差相加。',r=>{
 const a=r(1,6),m=a+r(2,5),b=m+r(3,6),d=r(1,4),x=(a+4*m+b)/6,s=(b-a)/6;
 return simple(`活动甲的乐观、最可能、悲观工期分别为 ${a}、${m}、${b} 天。串行的独立活动乙期望工期为 8 天，标准差 ${d} 天。用 PERT 近似计算。`,
 num('甲的期望时间',x,'天',`(${a} + 4 × ${m} + ${b}) ÷ 6。`),num('甲的标准差',s,'天',`(${b} − ${a}) ÷ 6。`),num('串行工期期望',x+8,'天','两个活动的期望工期相加。'),num('串行工期标准差',Math.hypot(d,s),'天',`√[((${b}−${a})/6)² + ${d}²]，先加方差再开方。`))
})
calcDef(mg,'com','沟通渠道与增量','资源','n 人两两双向沟通时，渠道数为 n(n−1)/2。',r=>{
 const a=r(5,18),b=r(2,7),f=n=>n*(n-1)/2;
 return simple(`团队最初有 ${a} 人（已含经理），后来增加 ${b} 人。假设任意两人之间存在一条双向沟通渠道。`,
 num('原渠道总数',f(a),'条',`${a} × ${a-1} ÷ 2。`),num('新增渠道数',f(a+b)-f(a),'条',`新总数 ${f(a+b)} 减旧总数 ${f(a)}。也可用 ${a} × ${b} + ${f(b)}。`))
})
calcDef(all,'emv','期望货币价值','决策','EMV = Σ(概率 × 影响)；确定发生的成本单独相加。',r=>{
 const p=r(2,6,10),loss=r(4,12,10),fee=r(2,12),post=r(1,p/10-1,10),a=p*loss/100,b=fee+post*loss/100;
 return simple(`系统中断概率 ${p}%，一次中断会损失 ${loss} 万元。备用方案需要固定投入 ${fee} 万元，将概率降到 ${post}%，每次损失不变。无其他收益或成本。`,num('不准备备用方案的期望成本',a,'万元',`${loss} × ${p}%。`),num('准备备用方案的期望成本',b,'万元',`${fee} + ${loss} × ${post}%。`),num('实施后的期望节约额（增加费用填负）',a-b,'万元',`原期望成本 − 新期望成本 = ${a} − ${b}。${a===b?'两者期望成本相同。':a>b?'按期望成本可采用备用方案。':'按期望成本不宜采用。'}`))
})
calcDef(all,'npv','净现值与静态回收期','决策','NPV = −初始投资 + Σ CFₜ/(1+i)ᵗ',r=>{
 const inv=r(3,7,10),cf=r(26,43),i=r(4,12),y=1+i/100,pv=cf/y+cf/y**2+cf/y**3;
 return simple(`项目期初投资 ${inv} 万元，连续 3 年每年末净流入 ${cf} 万元，无残值，年折现率 ${i}%。仅计算静态回收期时假定年内均匀流入。`,num('三年净流入的现值之和',pv,'万元',`${cf}/${y} + ${cf}/${y}² + ${cf}/${y}³。`),num('净现值 NPV',pv-inv,'万元',`流入现值 − 期初投资 = ${rnd(pv)} − ${inv}，期初不再折现。`),num('静态投资回收期',inv/cf,'年',`${inv} ÷ ${cf}，静态口径不折现。`))
})
calcDef(all,'regret','最小最大后悔值','决策','按销路逐列求最大收益；再逐格相减；每行找最大损失，最后选最小。',r=>{
 const a=[[r(80,98),r(15,27),-r(23,34)],[r(50,72),r(27,37),r(3,11)],[r(32,49),r(20,26),r(14,21)]],mx=a[0].map((_,j)=>Math.max(...a.map(x=>x[j]))),vals=a.map(row=>Math.max(...row.map((x,j)=>mx[j]-x)));
 return {...simple('没有销量概率。下表为三种建设方案在不同销路下的净收益（万元），按最小最大后悔值准则比较。',...vals.map((v,i)=>num('方案 '+('ABC'[i])+' 的最大后悔值',v,'万元',`各列最佳收益为 ${mx.join('、')}，后悔值为 ${a[i].map((x,j)=>mx[j]-x).join('、')}，取最大值。`)),num('最优方案的最大后悔值',Math.min(...vals),'万元',`对各行最大值取最小。可选 ${vals.flatMap((v,i)=>v===Math.min(...vals)?['ABC'[i]]:[]).join('、')}。`)),table:[['方案','好','中','差'],...a.map((x,i)=>['ABC'[i],...x])]}
})
calcDef('pm','contract','成本加激励费用合同','采购','实际激励费用 = 目标费用 + (目标成本 − 实际成本) × 卖方分担比例，受上下限约束。',r=>{
 let a=r(8,18,10),b=a+r(-6,6,5),pct=r(2,4,10),f=10+(a-b)*pct/100,c=Math.max(4,Math.min(f,15));
 return simple(`某成本加激励费用合同的目标成本 ${a} 万元，目标费用 10 万元，卖方分担比例 ${pct}%，费用下限 4 万元、上限 15 万元。认可实际成本 ${b} 万元。`,num('未应用上下限时的费用',f,'万元',`10 + (${a} − ${b}) × ${pct}%。`),num('卖方实际获得费用',c,'万元',`将 ${f} 限制在 [4, 15]。`),num('买方向卖方支付总价',b+c,'万元',`可报销成本 ${b} + 最终费用 ${c}。`))
})

calcDef(eng,'parallel','串并联可靠度','可靠性','串联系统 R = ∏Rᵢ；并联且任一可用即可工作时 R = 1 − ∏(1−Rᵢ)。',r=>{
 const a=r(90,98),b=r(91,99),c=r(92,99),p=1-(1-a/100)*(1-b/100);
 return simple(`在同一任务期内，A、B 可靠度分别为 ${a}% 和 ${b}%，并联且任一成功即可运行。它们还共用可靠度 ${c}% 的唯一网关。假定三个部件失效独立、切换可靠。`,num('仅并联部分可靠度',p*100,'%',`[1−(1−${a}/100)×(1−${b}/100)]×100%。`,4),num('全系统可靠度',p*c,'%',`并联部分 × ${c}%，共同网关只计一次。`,4),num('全系统失效概率',(1-p*c/100)*100,'%',`1 − 全系统可靠度，转为百分数。`,4))
},'独立失效和任一节点承载全部请求是使用理想并联公式的前提。')
calcDef(eng,'availability','可用度与停机时长','可靠性','A = U / (U + D)，U 为平均正常运行时长，D 为平均修复时长。',r=>{
 const u=r(3,19,100),d=r(1,7),a=u/(u+d),target=r(1,5);
 return simple(`某服务每次平均正常工作 ${u} 小时，平均修复 ${d} 小时。一年按 8760 小时计，另要求每年最多中断 ${target} 小时。`,num('当前稳态可用度',a*100,'%',`${u} ÷ (${u}+${d}) × 100%。`,4),num('当前年均中断时间',(1-a)*8760,'小时',`8760 × ${d} ÷ ${u+d}。`),num('目标最低可用度',(1-target/8760)*100,'%',`(1−${target}/8760) × 100%。当前预计一年中断约 ${rnd((1-a)*8760)} 小时，${(1-a)*8760<=target?'满足':'未达到'}每年最多 ${target} 小时的要求。`,4))
})
calcDef(eng,'majority','三模冗余表决','可靠性','至少两个成功 = 3R²(1−R) + R³。',r=>{
 const n=r(82,97),q=r(97,99),p=n/100,v=3*p*p*(1-p),s=v+p**3;
 return simple(`三个同构模块相互独立，各自在本次任务成功的概率为 ${n}%。系统至少需要两个模块成功并由可靠度为 ${q}% 的独立表决器正确表决。`,num('恰好两个模块成功的概率',v*100,'%',`C(3,2) × ${p}² × (1−${p})。`,4),num('含表决器的系统成功概率',s*q,'%',`(恰好两个成功的概率 + ${p}³) × ${q}%。`,4))
})
calcDef(eng,'mttf','恒定失效率模型','可靠性','R(t) = e^(−λt)，MTTF = 1/λ。',r=>{
 const k=r(1,9),t=r(1,12,100),a=k/10000;
 return simple(`某不可修复单元失效率在模型中恒为每小时 ${a}，服从指数寿命分布。任务持续 ${t} 小时。`,num('平均失效前时间',1/a,'小时',`1 ÷ ${a}。`),num('任务可靠度',Math.exp(-a*t)*100,'%',`exp(−${a}×${t}) × 100%。`,3))
})
calcDef(eng,'cache','缓存命中与平均时延','系统性能','先查缓存且未命中再查后端，平均耗时 = 缓存时间 + 未命中率 × 后端额外时间。',r=>{
 const h=r(75,98),d=r(1,4),b=r(3,9,10),t=rnd(d+(1-h/100)*b),n=r(2,9,100);
 return simple(`查询量为每秒 ${n} 次，每次先查缓存 ${d} ms，命中率 ${h}%，未命中时额外访问后端 ${b} ms。忽略其他延迟。`,num('平均响应时间',t,'ms',`${d} + (1 − ${h}%) × ${b}。`),num('后端平均请求速率',n*(1-h/100),'次/秒',`${n} × (1 − ${h}%)。`),num('相对直接访问后端的加速比',b/t,'倍',`${b} ÷ ${t}。`))
})
calcDef(eng,'throughput','吞吐与并发规模','系统性能','Little 定律 L = λW，在稳定系统内使用同一观察边界和时间单位。',r=>{
 const q=r(3,15,100),d=r(2,18,50),h=r(2,8),n=r(3,8,100);
 return simple(`服务稳定运行，平均每秒完成 ${q} 个请求，平均停留时间 ${d} 毫秒。峰值需额外保留 ${h*10}% 的处理能力（相对当前吞吐），每个实例稳定处理 ${n} 请求/秒。`,num('系统内平均请求数',q*d/1000,'个',`${q} × ${d} / 1000。毫秒先换成秒。`),num('满足峰值的最少实例数',Math.ceil(q*(10+h)/(10*n)),'台',`${q} × (1+${h*10}%) ÷ ${n}，向上取整。`,0))
})
calcDef(eng,'amdahl','Amdahl 加速比','系统性能','加速比 = 1 / [(1−p)+p/n]，p 为可并行比例。',r=>{
 const p=r(5,9,10),n=[2,4,8,16][r(0,3)],T=r(5,14,10),f=(1-p/100)+p/(100*n);
 return simple(`单核运行 ${T} 秒的任务，${p}% 可理想并行，使用 ${n} 个同速核心，不计调度开销。`,num('并行后总耗时',T*f,'秒',`${T} × (${100-p}% + ${p}% ÷ ${n})。`),num('实际加速比',1/f,'倍',`原耗时除以并行后耗时，使用未舍入数据。`),num('核心无限多时的加速比极限',100/(100-p),'倍',`1 ÷ ${100-p}%，串行部分限制上界。`))
})
calcDef(eng,'pipeline','流水线周期','系统性能','理想同步流水线时间 = (级数 + 任务数 − 1) × 最慢段耗时。',r=>{
 const a=r(2,6),b=r(7,12),c=r(2,5),n=r(6,20),raw=n*(a+b+c),pipeline=(n+2)*b;
 return simple(`三段同步流水线耗时依次为 ${a}、${b}、${c} ns，连续执行 ${n} 项任务，无停顿，无锁存开销，统一时钟按最慢段确定。`,num('流水线周期',b,'ns','取三段耗时最大值。'),num('完成全部任务的流水时间',pipeline,'ns',`(3 + ${n} − 1) × ${b}。`),num('相对逐项顺序执行的加速比',raw/pipeline,'倍',`顺序耗时为 ${n} × (${a}+${b}+${c})，除以流水时间。`))
})
calcDef(eng,'net','传输与传播时延','网络','发送时延 = 数据位数 / 传输速率，传播时延 = 距离 / 传播速度。',r=>{
 const n=r(1,12,100),b=r(2,10,5),d=r(1,12,100),send=n*8/(b*1000),prop=d/200;
 return simple(`单条链路长 ${d} km，信号传播速度 2×10⁸ m/s，传输速率 ${b} Mbps（十进制）。发送一个 ${n} 字节报文，忽略处理和排队。`,num('发送时延',send,'ms',`${n} × 8 ÷ (${b} × 1000)，按毫秒表示。`,4),num('传播时延',prop,'ms',`${d} × 1000 ÷ (2×10⁸) × 1000。`,4),num('完整报文单向总时延',send+prop,'ms','从开始发送到最后一个比特到达，两项相加。',4))
})
calcDef(eng,'bits','网络子网容量','网络','传统 IPv4 子网可用主机地址为 2^(32−前缀长度) − 2。',r=>{
 const h=r(3,7),p=32-h,n=2**h-2;
 return simple(`把一个 /24 网段等长划为 /${p} 子网，使用传统网络地址和广播地址规则，每个子网另预留 1 个可用地址作网关。`,num('子网数量',2**(p-24),'个',`借用 ${p-24} 位，得到 2^${p-24} 个子网。`,0),num('每个子网可供终端分配的地址数',n-1,'个',`2^${h} − 2 − 1。`,0))
})
calcDef(eng,'cc','控制流环路复杂度','软件工程','单个连通控制流图 V(G)=E−N+2；全为二分支判断时亦为判断数 + 1。',r=>{
 const n=r(9,19),k=r(2,5),e=n+k-1;
 return simple(`程序控制流图是单入口单出口、一个连通分量，含 ${n} 个节点、${e} 条边，判定均为二分支。`,num('环路复杂度',k+1,'',`${e} − ${n} + 2 = ${k+1}。基本路径集合有这么多条线性独立路径。`,0),num('二分支判定节点数',k,'个','单个连通图且都是二分支时，判断节点数 = V(G) − 1。',0))
})
calcDef(eng,'db','关系运算与连接基数','数据库','笛卡尔积的元组数相乘、列数相加。连接再按匹配条件筛选。',r=>{
 const a=r(10,40),b=r(3,6),c=r(4,7),m=r(2,8),n=r(1,6),v=(a-n)*m;
 return simple(`部门表有 ${a} 行 ${b} 列，员工表 ${c} 列。恰有 ${n} 个部门无员工，其余每部门 ${m} 人。每人只属于一个已存在的部门，两表仅有部门号同名。`,num('笛卡尔积元组数',a*v,'行',`员工共 (${a}−${n})×${m}=${v} 人。笛卡尔积有 ${a}×${v} 行。`,0),num('自然连接的列数',b+c-1,'列',`${b}+${c}−1，共同属性仅保留一列。`,0),num('以部门为左表按部门号左连接的行数',v+n,'行',`匹配的每个员工一行，再加 ${n} 个没有员工的部门。`,0))
})
calcDef(eng,'capacity','数据存储与备份容量','数据库','容量按单位逐级换算。副本系数包含原件与否，须以题设为准。',r=>{
 const n=r(2,15,1024),k=r(2,9),d=r(5,20),c=r(2,4),size=n*k/1024;
 return simple(`每天写入 ${n} 条日志，每条 ${k} KiB，保留 ${d} 天。副本共 ${c} 份（含原件），并在总数据量基础上增加 25% 作为额外空间。1 MiB = 1024 KiB。`,num('原始单日容量',size,'MiB',`${n} × ${k} ÷ 1024。`),num('需要分配的总容量',size*d*c*1.25,'MiB',`${size} × ${d} × ${c} × 1.25。`))
})

calcDef(mg,'makebuy','自制与外购临界量','决策','总成本 = 一次费用 + 单位变动成本 × 数量。令两方案总成本相等。',r=>{
 let p=r(3,8,10),d=r(2,6,5),n=r(3,14,10),f=d*n,x=r(1,5,10);
 return simple(`自制的固定投入 ${f} 元，每件 ${p} 元。外购不收固定费用，每件 ${p+d} 元，质量相同。`,num('恰好等价的采购量',n,'件',`${f} ÷ (${p+d} − ${p})。`,0),num('需求为 '+(n+x)+' 件时自制节约',x*d,'元',`(${n+x}) × ${d} − ${f}。`))
})
calcDef('pm','baseline','储备与成本基准','成本','成本基准包括应急储备，项目预算再加管理储备。',r=>{
 let a=r(1,9,10),b=r(3,6,20),c=r(4,13),v=r(1,3,10);
 return simple(`两个工作包的基础估算为 ${a}、${b} 万元，均未含储备。额外应急储备合计 ${c} 万元，管理储备 ${v} 万元。按统一基准管理，不另计其他费用。`,num('成本基准',a+b+c,'万元',`${a} + ${b} + ${c}。`),num('项目总预算',a+b+c+v,'万元',`成本基准 ${a+b+c} 加管理储备 ${v}。`))
})
calcDef(mg,'roi','投入产出与折现','决策','净收益率 = (总收益 − 总成本) / 总成本；效益成本比 = 收益现值 / 成本现值。',r=>{
 let a=r(2,8,5),d=r(3,9,2),b=a+d,h=r(3,12);
 return simple(`现在支出 ${a} 万元，一年后取得一次性总收益 ${b} 万元，无其他流入流出。年折现率 ${h}%。`,num('不计折现的净收益率',d/a*100,'%',`(${b} − ${a}) ÷ ${a} × 100%。`),num('计折现的效益成本比 BCR',b/(1+h/100)/a,'',`收益现值 ${b}/(1+${h}%)，除以初始成本 ${a}。`))
})
calcDef(all,'estimate','线性估算与工期','估算','工作量 = 规模 / 生产率；可并行时工期 = 工作量 / 同时投入人数。',r=>{
 const n=r(20,65,10),p=r(2,8),k=r(2,6),rte=r(3,9,100),w=n/p;
 return simple(`开发规模 ${n} 个功能点。每人日可完成 ${p} 个功能点，${k} 人作业可完全并行，每人日 ${rte} 元。工作量可计小数，工期向上取整，费用按实际人日计，不加管理开销。`,num('理想工作量',w,'人日',`${n} ÷ ${p}。`),num('最少完整工作日',Math.ceil(n/(p*k)),'天',`${n} ÷ (${p} × ${k}) 向上取整。`,0),num('人工费用',w*rte,'元',`${n} ÷ ${p} × ${rte}，不可使用向上取整后的天数。`))
})
calcDef(all,'assign','指派问题','决策','每人一项、每项一人。比较所有可行的互斥指派，不可单独取各行最小值。',r=>{
 const a=Array.from({length:3},()=>Array.from({length:3},()=>r(2,14))),perms=['123','132','213','231','312','321'],costs=perms.map(k=>sum(k.split('').map((n,i)=>a[i][n-1]))),best=Math.min(...costs);
 return {...simple('三位成员甲乙丙分配到任务 1、2、3，每人恰好一项，每项只分一人。表中是每个人独立完成相应任务所需的人日。按总工作量最小选择。',num('最少总工作量',best,'人日',`按甲乙丙对应的任务编号表示分配。${perms.map((p,i)=>p+' 用 '+costs[i]).join('，')}。选 ${perms.filter((_,i)=>costs[i]===best).join(' 或 ')}。`,0)),table:[['成员','任务 1','任务 2','任务 3'],...a.map((v,i)=>['甲乙丙'[i],...v])]}
})
calcDef(mg,'float','提前量与滞后量','进度','基于时点法，FS + L 要求后项 ES ≥ 前项 EF + L，SS + L 要求后项 ES ≥ 前项 ES + L。',r=>{
 const a=r(4,8),b=r(2,7),c=r(6,12),x=r(1,3),y=r(1,3);
 return simple(`A 在时点 0 开始，持续 ${a} 天。B 持续 ${b} 天，与 A 为 FS + ${x} 天。C 持续 ${c} 天，与 A 为 SS + ${y} 天。B、C 均完成时项目结束，不考虑其他约束。`,num('B 最早开始',a+x,'天',`FS 从 A 完成时点算：${a} + ${x}。`),num('C 最早完成',c+y,'天',`SS 从 A 开始时点算：0 + ${y} + ${c}。`),num('最短工期',Math.max(a+x+b,c+y),'天',`取 max(${a+x+b}, ${c+y})。`))
})
calcDef('pm','cpq','质量成本分类','成本','一致性成本 = 预防 + 评价；非一致性成本 = 内部失败 + 外部失败。',r=>{
 let a=r(1,6),b=r(2,6),c=r(3,8),d=r(3,9),e=r(1,6);
 return simple(`单位均为万元。质量培训 ${a}、预防性流程设计 ${b}、成品检验 ${c}、交付前缺陷返工 ${d}、交付后保修赔付 ${e}。`,num('一致性成本',a+b+c,'万元',`预防 ${a+b} + 评价 ${c}。`),num('非一致性成本',d+e,'万元',`内部失败 ${d} + 外部失败 ${e}。`))
})
function nextExample(key){
 const seed=(Math.random()*4294967295)>>>0;
 const ex=makeNum(key,seed);if(!ex)return;
 db.exercises[ex.id]=ex;
 const expired=Object.keys(db.exercises).filter(k=>!db.stars[k]&&!db.results[k]&&!db.recent.includes(k));
 for(const k of expired.slice(0,-24))delete db.exercises[k];
 save();go('number/'+ex.id)
}
actions.example=nextExample;
views.math=()=>{
 const category=state.category||'全部';
 const list=trackCalc.filter(c=>category==='全部'||c.category===category);
 return heading('计算专练',`${trackCalc.length} 类题型 · 随机出题，逐步核对公式与单位`,`<button class="btn primary" data-act="example" data-id="${pick(list,Math.floor(Math.random()*list.length)).id}">${I('shuffle',16)} 随机练习</button>`)+
 tabs(['全部',...uniq(trackCalc.map(c=>c.category))].map(k=>[k,k]),category,'category')+
 `<div class="formulaGrid">${list.map(c=>`<article class="panel formula"><div class="row between">${tag(c.category,'blue')}<small>练过 ${Object.values(db.exercises).filter(x=>x.type===c.id&&db.results[x.id]).length} 题</small></div>
 <h3>${c.name}</h3><p>${esc(c.formula)}</p><button class="btn" data-act="example" data-id="${c.id}">开始练习</button></article>`).join('')}</div>`
};
function numTask(){
 let id=params[0];if(Object.hasOwn(db.exercises,id))return db.exercises[id];
 const parts=validExercise(id,track);if(parts&&trackCalc.some(c=>c.id===parts[1])){
  db.exercises[id]=makeNum(parts[1],Number(parts[2]));save();return db.exercises[id]
 }
}
function tableView(rows){return `<div class="scrollTable"><table><thead><tr>${rows[0].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function chartNetwork(vals){
 return `<svg class="netGraph" viewBox="0 0 610 202" role="img" aria-label="A 完成后 B 和 C 并行，B 后 D，C 后 E，D 和 E 完成后 F"><defs><marker id="pointer" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker></defs>
 ${['M108 102 L186 49','M108 102 L186 155','M278 49H334','M278 155H334','M426 49L502 102','M426 155L502 102'].map(p=>`<path d="${p}" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#pointer)"/>`).join('')}
 ${[[62,102],[232,49],[232,155],[380,49],[380,155],[548,102]].map(([x,y],i)=>`<rect x="${x-46}" y="${y-23}" width="92" height="46" stroke="currentColor" rx="8" fill="var(--mist)"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="18" fill="currentColor">${'ABCDEF'[i]} · ${vals[i]} 天</text>`).join('')}</svg>`
}
views.number=()=>{
 const a=numTask();if(!a)return;recent(a.id);
 const digits=Math.max(...a.fields.map(f=>f.digits));
 return `${crumb('math','计算专练')}<div class="reader"><section class="panel article practice">
 <div class="row between">${tag('原创计算题 · '+a.category,'blue')}${heart(a.id)}</div><h1>${a.name}</h1>
 <p class="story">${esc(a.prompt)}</p>${a.diagram?chartNetwork(a.diagram):a.graph?calculationGraph(a.graph):''}${a.table?tableView(a.table):''}
 <p class="desc">只填数值，百分数填百分号前的数。${digits?'非整数保留各题指定的小数位，中间结果不舍入。':'结果为整数。'}</p>
 <form id="numForm">${a.fields.map((f,i)=>`<label class="numfield"><span>${esc(f.label)}</span><input type="text" autocomplete="off" aria-label="${esc(f.label)}" placeholder="${f.digits?f.digits+' 位小数':'整数'}" inputmode="text" name="n${i}" required maxlength="24" pattern="[+\\-]?([0-9]+(\\.[0-9]*)?|\\.[0-9]+)" title="仅填数字、小数点或正负号"><small>${esc(f.unit)}</small></label>`).join('')}
 <div class="buttons footerRow"><button class="btn primary" type="submit">核对答案</button><button type="button" class="btn" data-act="solutionOnly">查看步骤</button><button type="button" class="minor" data-act="example" data-id="${a.type}">${I('refresh-cw',15)} 换一题</button></div></form><div id="numAnswer"></div></section>
 <div class="stack sticky"><section class="panel sideBox"><details><summary>${I('lightbulb')} 公式提示 ${I('chevron-down',16)}</summary><p>${esc(a.formula)}</p></details></section>
 <section class="panel sideBox"><h3>计算草稿</h3><p class="desc">在这里写下代入过程，方便复盘。</p>${selfText(a.id,'已知量、公式、计算结果…',8)}</section></div></div>`
};
function initNumber(){if($('#numForm'))$('#numForm').onsubmit=e=>{e.preventDefault();if(!$('#numForm .buttons').hidden)gradeNumber(false)}}
actions.solutionOnly=()=>gradeNumber(true);
function gradeNumber(skip){
 const a=numTask(),els=$$('.numfield input'),val=els.map(el=>el.value.trim());
 let correct=0;const view=a.fields.map((f,i)=>{
  const hit=!skip&&val[i]!==''&&(f.digits===0?Number(val[i])===f.answer:rnd(Number(val[i]),f.digits)===f.answer);
  if(hit)correct++;
  els[i].readOnly=true;if(!skip)els[i].classList.add(hit?'good':'bad');
  return `<div class="solutionStep">${skip?'':I(hit?'circle-check':'circle-x',18)}<div><b>${esc(f.label)}　${f.answer} ${f.unit}</b><p>${esc(f.steps)}</p></div></div>`
 }).join('');
 if(!skip){results(a.id,correct===a.fields.length,val.join(' / '));tick('calc',a.id);shell()}
 $('#numForm .buttons').hidden=true;
 $('#numAnswer').innerHTML=`<h2>${skip?'分步解析 · 未计入成绩':`答对 ${correct} / ${a.fields.length} 问 · ${correct===a.fields.length?'已完成':'已加入错题本'}`}</h2>${view}${a.tip?`<p class="tip">${esc(a.tip)}</p>`:''}${pmReview(a)}<div class="buttons footerRow"><button data-act="repeatNumber" class="btn">重做本题</button><button data-act="example" data-id="${a.type}" class="btn primary">再练一道</button></div>`;
 $('#numAnswer').scrollIntoView({block:'start'})
}
actions.repeatNumber=()=>render()
