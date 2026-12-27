'use strict';
/* 一箱鲜桃进校园 · 大纲逐项训练。分开记录判断、关键证据和开放追问。 */
const pmTrail=(()=>{
 const base='major/bridge',book='major-bridge',pdf=pmPrintData[book],art=bridgeArt,fmt=pmClock;
 const films=pmBridgeSource.map(art.toMovie),film=id=>films.find(f=>f.p.id===id),nOf=n=>films[Number(n)-1];
 const totalTime=sum(films.map(f=>f.ff))/12,voiceTime=sum(films.map(f=>f.voice));
 const lookup=new Map(),byScope=new Map(),byCode=new Map(),byPage=new Map(),byKey=new Map(),main=[],writing=[];
 const {picks,word,solve}=art,letter=k=>'AB'[k],verdict=b=>b?'成立':'不成立',strip=weaveArt.clean;
 const unitName=u=>u.code+'　'+u.caption;
 const artLabel=q=>q.scope+'　'+q.topic;
 const titleOf=f=>f.p.section+'　'+f.p.name;
 for(const f of films){
  const {p,scenes}=f;
  f.items=p.qs.map(q=>{
   const k=q.anchor,n=p.num,id='pmh-'+k,exam=pmCut(q.scope),units=exam.units.map(pmFind);
   const o={trail:true,k,q,n,id,f,kind:0,units,exam,title:k+' '+q.name,prompt:q.setup+' '+q.claim,scene:scenes[2*q.j-1],solution:scenes[2*q.j]};
   const plus={...o,id:id+'-p',kind:1,title:k+' 追问 · '+q.name,prompt:q.swap[2]};
   o.plus=plus;o.root=plus.root=o;
   main.push(o);writing.push(plus);lookup.set(id,o);lookup.set(plus.id,plus);byKey.set(k,o);byScope.set(q.scope,o);
   if(q.page){if(!byPage.has(q.page))byPage.set(q.page,[]);byPage.get(q.page).push(o)}
   for(const u of units)byCode.set(u.code,o);
   return o
  });
  f.units=f.items.flatMap(o=>o.units)
 }

 const seriesMath={"T035":["保持扫码 2 秒不变，每箱等候从 45 分钟降至 5 分钟。两段合计省多少时间？","调前 2700＋2，调后 300＋2。每箱省 2400 秒，即 40 分钟。并行处理时还要另算总吞吐量。",[["节省时间","秒",2400,"扫码时间没有改变，先把等待时间差换成秒。"],["折合","分钟",40,"用节省的总秒数除以 60。"]]],"T038":["若协议规定接报后 12 分钟内恢复，恢复是否超时？能从成功时刻减去接单时刻吗？","从接报算 15 分钟，超时 3 分钟。减去接单的 2 分钟就换了计时起点。",[["接报到恢复","分钟",15,"响应和恢复从同一时点开始计时。"],["超时","分钟",3,"以恢复时长减去新的 12 分钟门槛。"]]],"T066":["若当前每天恰有 10 张未结单，至少还需减少百分之几才符合原目标？","减少 5 张，按当前值计算是 5÷10＝50%。目标值作分母得到的不是所需降幅。",[["至少减少","张",5,"从实际值减去目标上限。"],["最低降幅","%",50,"以当前未结单数为分母，填百分数。"]]],"T074":["照原变化，另想办法减少卸货等候，至少要再省几分钟才能使全程不变慢？","净增 5－2＝3 分钟。再省 3 分钟恰好持平，想让全程更快须省得更多。",[["另需节省","分钟",3,"先把上游减少与下游增加按方向相加。"]]],"T083":["建成后另有 8 万元当期维护费未计入，不建的估计不变。明年增量还有多少？","只修正建成方案。增量＝70－8－55＝7 万元。两边都有的补贴相减抵消。",[["修正后的净效益","万元",62,"只扣建成方案的新增维护费。"],["明年增量","万元",7,"与同一年的不建方案比较。"]]],"T085":["两台秤分别已在前两处，称重各需半小时，再转场需 15 分钟。第三处最早多久称完？","两地同时开始，闲出一台后转到第三地。最短用时 30＋15＋30＝75 分钟，前提是允许错峰。",[["最短历时","分钟",75,"两处并行使用两台秤，只需一台再转场。先假设允许错峰。"]]],"T099":["新评审纳入 3 条原来未入选的愿望，原入选项同时撤回 2 条。此刻排除几条？","总数仍为 40。现在入选 25＋3－2＝26 条，排除 40－26＝14 条。留存决定依据。",[["新入选总数","条",26,"从原入选数加新增再扣撤回。"],["当前未入选","条",14,"从 40 条愿望中扣掉现有入选数。"]]],"T105":["三周累计的额外工时中，第三周占比过半吗？","累计 2＋5＋9＝16 小时，第三周 9÷16＝56.25%。占比和相邻两周增长率用途不同。",[["总额外工时","小时",16,"合计三周，不要把每周数当累计数。"],["第三周占比","%",56.25,"用第三周工时除以三周之和，填百分数。"]]],"T109":["若仍以超过 10% 为界，基准为 24 个工作日，预测用整天填报。最早多少天触发？","24×1.1＝26.4。最小越界整数为 27，预测 26 天只延误约 8.33%。",[["工期临界值","天",26.4,"把延误 10% 加到新基准上，先别取整。"],["最早触发","整天",27,"必须严格超过临界值，再找最小整数。"]]],"T111":["两项改用 SS＋3 小时，贴标仍 8 点开始，复核员最早 11 点半到。何时可复核？","依赖给出 11 点，资源给出 11 点半。两项都满足的最早开始时刻是 11 点半。",[["仅考虑依赖","时刻",11,"从贴标开始加时距，不从结束时算。"],["含资源限制","时刻",11.5,"依赖和人员都允许时才能开工。"]]],"T112":["乐观、悲观仍为 2 和 14 小时。加权期望须为 7 小时，最可能用时应是多少？","令最可能值为 m，2＋4m＋14＝6×7，解得 m＝6.5 小时。不能把三项等权。",[["最可能用时","小时",6.5,"先把期望乘以总权重，减去两端值后除以中间值的权重。"]]],"T113":["以最初工期为起点，只能缩短 B 和 C。要将总工期降到 7 天，至少各缩多少？","公共段 A＋D 占 3 天。两条并行段各至多 4 天，因此 B 至少缩 2 天，C 至少缩 1 天。",[["B 至少缩短","天",2,"总工期目标减掉公共段 A 和 D 后，留给 B 的时间有多少？"],["C 至少缩短","天",1,"不管 B 缩多少，A、C、D 也必须在 7 天内完成。"]]],"T114":["结束前还有 4 个工作日，范围无新增，剩 13 点。若每日只能交付整点，日上限至少多少？","13÷4＝3.25 点。上限为 3 则最多完成 12 点。至少需有一天能交付 4 点，实际还看工作能否拆分。",[["匀速平均需求","点/日",3.25,"总剩余点数除以可用工作日。"],["日上限至少","整点",4,"假设工作可按点安排，向上取整后核对四天总量。"]]],"T115":["在同等服务条件下，使用多少年两套累计费用相等？","按万元计算，8＋3t＝10＋t，得 t＝1 年。两边都是 11 万元，继续使用时甲更贵。",[["费用相等时间","年",1,"采购价差要靠每年维护费差抵消。"],["相等时费用","万元",11,"在任一方案中代入计算出的年数并复核另一方案。"]]],"T116":["前期费无法收回，继续投入 18 万可节约 17 万。退出另付 2 万，其他相同，如何选？","以万元计，继续的未来净额为 17－18＝－1，退出为－2。其他条件相同，继续少损失 1 万。",[["继续的未来净额","万元",-1,"节约为正，支出为负，前期费不再计算。"],["退出的未来净额","万元",-2,"退出只计新增费用，按负数填入。"]]],"T117":["若要求 SPI(t) 至少为 0.9，实际仍经过 12 天，挣得进度最少是多少天？","令 ES÷12≥0.9，得到 ES≥10.8 天。若计划曲线只按整日取值，至少到第 11 天。",[["最小挣得进度","天",10.8,"先按连续时间算。ES 等于目标指数乘实际时间。"]]],"T120":["只有 4200 元，仍是一趟出车，且模型在预算范围内适用。最多安装几所？","先扣固定费用。可安装（4200－1200）÷300＝10 所。最后把 10 代回模型复核。",[["最多学校数","所",10,"先减一次固定费，再用余额除以每校单价。"]]],"T121":["总预算限 100 万，管理储备必须留 5 万，应急仍为 6 万。工作估算上限是多少？","先算成本基准上限 100－5＝95 万，再扣应急储备 6 万，得到 89 万。需据实评估能否实施。",[["成本基准上限","万元",95,"总预算中排除管理储备。"],["工作估算上限","万元",89,"再剔除应急储备，勿把两项储备混同。"]]],"T122":["仍按原数据，若坚持在 BAC 内完工，剩余工作需要多高的成本绩效指数？","TCPI＝（BAC－EV）÷（BAC－AC）＝72÷60＝1.2。现有 CPI 为 0.8，须提出可行的改进依据。",[["尚需完成的预算工作量","万元",72,"BAC 减去已实现的挣值。"],["剩余可支出","万元",60,"从 BAC 中扣掉已经花掉的成本。"],["所需 TCPI","比值",1.2,"用剩余工作量除以剩余预算，不能照抄已发生的 CPI。"]]],"T128":["再花 1 万做预防，内部失败费用减半，其他项不变。总质量成本怎样变化？","多投入 1 万，少返工 1.5 万，总额从 10 万降至 9.5 万。先列全类别再作净比较。",[["新总质量成本","万元",9.5,"先合计四类成本，预防多花一万，内部失败只算原来的一半。"]]],"T130":["工艺不变，客户把规格上限收紧为 4.8 毫米。这一点需分别如何判读？","5 已高于新规格上限，也超过原控制上限 4.5。既需处置该产品，也需调查过程的特殊原因。",[["高于新规格上限","毫米",0.2,"用采样值减去新规格上限。"],["高于控制上限","毫米",0.5,"工艺未变，控制界限未随合同收紧。"]]],"T135":["若共 6 台，其中 1 台校准过期，按三校同时收货的计划还有多少缺口？","需求 3×2＝6 台，可用 6－1＝5 台，缺 1 台。设备在库与校准合格要分开核实。",[["可用设备数","台",5,"在库中扣掉校准过期的设备。"],["缺口","台",1,"同时需要的设备数减去合格可用设备。"]]],"T139":["最初四支合格，调回余下两支后发现其中一支损坏。现在归还率和按计划可用率各多少？","数量归还率为 6÷6＝100%。合格可用率为 5÷6≈83.33%，须再处理受损的一支。",[["归还率","%",100,"看设备是否已归还，暂不看状态。"],["按计划可用率","%",83.33,"用完好可用数除以计划数，填百分数。"]]],"T146":["两两直连、无向且不含自身，若记录到 36 条潜在渠道，可反推有多少人？","代入 n(n－1)＝72。9×8＝72，得到 9 人。若改成有向计数，答案会随模型改变。",[["团队人数","人",9,"每人可与其余人相连，每对只计一次。用 n(n－1) 反推。"]]],"T148":["若团队有 12 人，只有 10 人收到指令，仍是 6 人照做。两个不同分母给出什么结果？","收件人中照做的有 6÷10＝60%，团队整体是 6÷12＝50%。报告时写清目标人群。",[["收件人中执行","%",60,"分母只算收到指令的人。"],["团队整体执行","%",50,"分母是团队全体成员。"]]],"T152":["保险事后赔付设备费的一半。原来两项合计的毛损失和扣赔后的自留额各多少？","毛损失 20000＋8000＝28000 元。仅设备获赔 10000 元，自留 18000 元。先分类再算净额。",[["两项毛损失","元",28000,"把直接设备损失和间接窝工费按元相加。"],["扣赔自留额","元",18000,"只赔付设备费的一半。"]]],"T158":["保持 20 万和 5 万两种节省额及原概率不变，租金等于多少时净期望为零？","扣租前期望为 20×0.6＋5×0.4＝14 万。租金等于 14 万时净期望为零，实际单次仍可能亏损。",[["临界租金","万元",14,"令租金等于未扣租前的加权平均节省额。"]]],"T161":["应急储备原来 8 天，现需覆盖剩余 4 天风险，最多已用多少天才正好够用？","8－4＝4 天。实际已用 5 天，多出 1 天。重估风险和应对，不自行把计划日期延后。",[["最多可已用","天",4,"从原始储备扣去仍需覆盖的风险缓冲。"]]],"T166":["一次投入增为 9 万元，单价不变。新平衡点是多少台？","按万元计，9＋0.1n＝0.4n，n＝30。此时均为 12 万元，超过 30 台后自制在本模型中更省。",[["平衡点","台",30,"固定投入除以两种单位变动成本之差，统一万元和元。"],["平衡点成本","万元",12,"把数量代入任一成本式。"]]],"T169":["费用上限 2800 元，探头仍用 8 个。以整小时计最多可结算多少工时？","材料费 50×8＝400 元，余 2400 元。按每小时 200 元，最多结算 12 小时，仍需实耗凭据。",[["可用工时费","元",2400,"费用上限先扣固定数量的材料费。"],["最多工时","小时",12,"剩余可用金额除以小时单价。"]]],"T183":["若每箱都省掉 3 分钟重复录入，一班串行处理 40 箱，可释放多少人时？","3×40＝120 人分，即 2 人时。仍需 40 分钟必要核验，且人时减少不直接等于日历工期减少。",[["释放人工","人时",2,"每箱节约分钟数乘箱数，再除以 60。"],["保留核验","分钟",40,"留存核验这道工序没有取消。"]]],"T201":["目标改成半年累计少跑 240 趟，首月已少跑 10 趟，后五个月平均每月还要少跑几趟？","（240－10）÷5＝46 趟。能追平累计目标，也不能把首月记成已达原来的月目标。",[["剩余累计目标","趟",230,"半年累计目标减首月已实现量。"],["后五个月平均","趟/月",46,"剩余任务只平摊到未来五个月。"]]],"T206":["投资仍为 12 万，若简化 ROI 至少要 25%，当年应避免多少损失？","设避免损失 S 万元。（S－12）÷12≥25%，即 S≥15 万元。先分清收益总额与净额。",[["最低净收益","万元",3,"投资总额乘目标收益率。"],["至少避免损失","万元",15,"总收益还需覆盖投资成本。"]]],"T211":["同一统计期交接 150 次，新学校的 2% 上限最多容许几次超时？","150×2%＝3 次，恰等于上限仍满足。若 4 次则约 2.67%，不能用其他学校均值来抵消。",[["最多超时","次",3,"把比例上限乘同口径交接次数，等于上限仍可接受。"]]],"T213":["采取措施后预计能追回一天，预计总延误仍受原两天容限约束。应如何报告？","4－1＝3 天，仍超 1 天。说明假设、剩余偏差和选择，请上级决策。不能把追回一天当作恢复授权。",[["追回后预计总延误","天",3,"从原预测减掉预计能追回的一天。"],["仍超容限","天",1,"只计超过授权上限的部分。"]]],"T214":["按同一利率，今天至少存入多少万元，两年末才有 24.2 万？","用终值反推现值。24.2÷1.1²＝20 万元。两年末的数额须连续折回两期。",[["期初存入","万元",20,"用目标终值连续除以两次 1.1。"]]],"T215":["回款不变，基准收益率仍为 10%。使净现值恰好为零的期初投资是多少？","两期折现流入分别是 5.5 万元和 5 万元。最大不亏的期初投入为 10.5 万元，正好抵消。",[["期初投入","万元",10.5,"原图两期回款现值之和正好抵消初始支出。"]]],"T216":["若甲每箱利润涨到 9 元，乙仍为 4 元，旧交点还最优吗？","交点利润为 9×3＋4×2＝35 元。顶点（4，0）为 36 元，另两点为 14 和 0。改选全做甲。",[["原交点利润","元",35,"将原交点代入新目标函数。"],["甲的最优数量","箱",4,"比较每个可行域顶点的利润。"],["新最大利润","元",36,"别忘了检查坐标轴上的顶点。"]]],"T217":["保持另外三格不变，乙到西的单价为多少时两种安排同价？","令单价为 c。顺排 1＋c，交叉 2＋2，两者相等时 c＝3 元。约束不变，核对两边都满足供需。",[["乙到西单价","元",3,"甲到东单价加未知数，等于交叉运输的总价。"]]],"T218":["只把乙复核改为 4 分钟。按总工时最小重排。两人可同时开始，比较两种方案的完工历时。","顺排 2＋4＝6 分钟，交叉 3＋4＝7 分钟。甲扫码、乙复核。若改为看完工历时，则两种都是 4 分钟。",[["顺排总工时","分钟",6,"把甲扫码与乙复核的新工时相加。"],["交叉总工时","分钟",7,"甲复核与乙扫码没有变化。"],["两方案的共同历时","分钟",4,"并行时分别取两人中较长的用时。"]]],"T219":["从乙出发最便宜的 3 元路线停运，其他路段不变。第一段应选谁？","经乙变为 4＋6＝10 元，经甲仍为 2＋7＝9 元。选甲。先更新余程最优值，再回到起点比较。",[["经甲总费用","元",9,"从甲出发选仍可用的最便宜余程，再加前段。"],["经乙总费用","元",10,"更新乙的最小余程，不能再选停运的路段。"]]],"T220":["只把果园到甲缩为 3 公里。现在能找到几条同长的最短路径？","园甲校为 3＋2＝5，园乙甲校为 2＋1＋2＝5。园乙校为 8。保留并列前驱可得两条最短路。",[["最短距离","公里",5,"比较园甲校、园乙甲校和园乙校。"],["最短路径数量","条",2,"在两条前驱同样短时都要保留。"]]],"T221":["若甲把两行的顺序颠倒，数字随行移动，鞍点位置和博弈值如何变化？","新行最小为 1、2，两列最大仍为 4、2。鞍点随行移到第二行第二列，值仍为 2。",[["鞍点行号","行",2,"整行交换后先找各行的最小值，再取大。"],["鞍点列号","列",2,"逐列取最大值后再取小。"],["博弈值","收益",2,"交点对应的实际收益不会因行标改变。"]]],"T222":["若甲晴天收益从 10 改为 12 万元，另外三个收益不变，准则还能唯一选出乙吗？","两列最佳为 12、6。甲悔值为（0，6），乙为（6，0），最大悔值同为 6 万，须另定平局处理规则。",[["甲的最大悔值","万元",6,"按晴雨两列分别用最佳收益减甲的收益。"],["乙的最大悔值","万元",6,"更新晴天最佳收益后，重新计算乙的机会损失。"]]],"T231":["若两校统一从入门计时，西校入门到卸完的平均用时须满足什么条件才能更快？","西校全程为 t＋8，需满足 t＋8＜12，即 t＜4 分钟。同批数据且不重叠时可相加，等于 4 分钟只算持平。",[["两校持平时西校卸完用时","分钟",4,"用东校全程减西校已知的后半段。更快要严格小于这个值。"]]]};
 const drills=main.filter(o=>seriesMath[o.k]).map(o=>{
  const [prompt,answer,steps]=seriesMath[o.k];
  const id=o.id+'-r',item={...o,id,kind:2,title:o.k+' 再算 · '+o.q.name,prompt,answer,steps};
  o.retry=item;lookup.set(id,item);return item
 });
 const recalcPath=(t,k='')=>base+'/recalc'+(t?'/'+t.k:'')+(k&&k!=='math'?'/'+k:'');
 const recalcRef=(o,txt='看图再算',cls='minor')=>o.root.retry?href(recalcPath(o),txt,cls):'';
 const recalcNav=(txt='看图再算 · 45 题',cls='btn small')=>href(recalcPath(),txt,cls);
 const mathSets=[['math','全部'],['mathBad','待订正'],['mathDue','到期'],['mathDraft','有草稿'],['mathLeft','未提交'],['mathSaved','已收藏']];
 function recalcMark(a,s){
  if(a.length!==s.length)return {valid:false,pass:false};
  const values=a.map((v,i)=>{
   const unit=s[i][1];
   let x=String(v).normalize('NFKC').replace(/[−﹣]/g,'-').trim();
   if(unit==='时刻'){
    const v=/^(\d{1,2})[:时点](\d{1,2})分?$/.exec(x);
    if(v)return +v[1]<=23&&+v[2]<60?+v[1]+ +v[2]/60:null;
    if(/^\d{1,2}[时点]半$/.test(x))return parseInt(x,10)+.5;
    x=x.replace(/[时点]$/,'')
   }
   if(unit==='%'&&x.endsWith('%'))x=x.slice(0,-1).trim();
   if(!/^[-+]?(?:\d{1,3}(?:,\d{3})+|\d+|)(?:\.\d+)?$/.test(x)||!/\d/.test(x))return null;
   const n=Number(x.replaceAll(',',''));
   return Number.isFinite(n)?n:null
  });
  const bits=values.map((v,i)=>v!==null&&Math.abs(v-(s[i][2]===83.33?500/6:s[i][2]))<=(s[i][2]===83.33 ? .005 : 1e-7));
  const right=bits.filter(Boolean).length,valid=values.every(v=>v!==null),pass=right===bits.length;
  return {valid,values,bits,right,pass,label:'看图再算　'+right+' / '+bits.length+' 项正确'}
 }
 function parseSteps(t,d){
  try{
   const a=JSON.parse(d);
   if(Array.isArray(a)&&a.length===t.steps.length&&a.every(x=>typeof x==='string'&&x.length<=32))return a
  }catch{}
  return t.steps.map(()=>'')
 }
 const recalcInputs=(t,raw)=>`<form id="brCalcForm" autocomplete="off" novalidate>
  <div class="brNums">${t.steps.map(([name,unit],i)=>`<label class="brNum"><b>${esc(name)}</b><span><input value="${esc(raw[i])}" inputmode="${['时刻', '万元'].includes(unit)?'text':'decimal'}" maxlength="32" data-br-number="${i}" aria-label="${esc(name+'，'+unit)}" aria-describedby="brNum${i}" /> <small>${unit}</small></span><em id="brNum${i}"></em></label>`).join('')}</div>
  <small>${t.k==='T111'?'时间可填 09:30 或 9.5。':t.steps.some(x=>x[1]==='%')?'按百分数填值，保留两位小数或填精确值。例如 0.72 填 72。':'按每格的单位填写数值，不用写单位。'}</small>
  <div class="buttons"><button class="btn primary small" id="brCalcSubmit" type="submit">核对数值</button>
   <button type="button" class="minor" id="brCalcRead">只看推导</button>
   <button type="button" class="minor" id="brCalcLast"${get(t)?'':' hidden'}>上次作答</button>
   <button type="button" class="minor" id="brCalcClear">清空重算</button>
  </div></form>`;
 const mathSet=k=>mathSets.some(([m])=>m===k)?k:'math';
 const calculations=k=>mathSet(k)==='math'?drills:drills.filter(mathFilters[k]);
 function calcIndex(raw){
  const k=mathSet(raw),items=calculations(k),a=drills.filter(t=>get(t)),solved=sum(a.map(t=>recalcMark(parseSteps(t,db.reviews[t.id]?.typed),t.steps).right||0));
  return hd('list','看图再算','45 道条件变化题，80 个数值。读原图，再按题目里的新条件列式。',pmPDF(book,[[319,333]],'看图再算题纸','btn'))+
   `<div class="brWrap pmGrid"><div class="stack">
   <section class="panel pmData"><div class="row between"><h2>推导与单位</h2>${items.length?href(recalcPath(first(items),k),'开始练习','btn primary small'):''}</div>
    <div class="buttons">${mathSets.map(([key,lab])=>href(recalcPath(null,key),lab+' '+calculations(key).length,'btn small'+(key===k?' primary':''),key===k?'aria-current="page"':'')).join('')}</div></section>
    ${items.length?films.filter(f=>items.some(t=>t.f===f)).map(f=>`<div class="panel brGroup"><div class="brGroupTitle"><h2>${href(procPath(f),esc(titleOf(f)),'link')}</h2></div>
     ${items.filter(t=>t.f===f).map(t=>`<div class="brListRow">${href(recalcPath(t,k),topicInfo(t),'brLink')}<div class="brActions">${href(recalcPath(t,k),'重算 '+t.steps.length+' 项 '+badges(t,true),'minor')}${href(path(t.root),'原判断','minor')}</div></div>`).join('')}</div>`).join(''):empty('当前范围内没有练习。',recalcNav('显示全部'))}</div>
    <aside class="stack pmAside brRail">
     <section class="panel pmData"><h2>最近一次提交</h2>${mini(drills,'整题通过')}<p>数值正确 ${solved} / ${sum(a.map(t=>t.steps.length))} 项　·　已答 ${a.length} / 45 题。</p><p>保留中间步骤，数值全部答对才通过。重复提交会更新本题的记录。</p>${href(base+'/report','查看学习记录','pmPair')}</section>
     <section class="panel pmData"><h2>复习工具</h2>${pmPDF(book,[[334,341]],'重算核对页','pmPair')}${href(listPath('math'),'45 组原判断与追问','pmPair')}${href('major/lab','计算推演','pmPair')}${mdBtn('math','导出讲义与推导')}</section>
    </aside></div>`
 }
 function recalc(t,raw){
  const k=mathSet(raw),a=calculations(k),pos=a.indexOf(t),[sheet,answer]=pdf.diagrams[t.k],{q}=t;
  const nxt=pos<0?first(a):a[pos+1];
  return `<div class="row between pmBack">${crumb(recalcPath(null,k),'看图再算')}${href(base,'考纲跟学','minor')}</div>
  <div class="pmGrid brWrap"><div class="stack">
  <section class="panel brNote" id="brCalc" data-id="${t.id}" data-scope="${k}">
  <div class="row between"><h1>${titleLink(t)}</h1>${heart(t.id)}</div>
  <p class="brSetup">${esc(q.setup)}</p>${chartHtml(t)}
  <h2>按新条件计算</h2><blockquote>${esc(t.prompt)}</blockquote>
  ${recalcInputs(t,parseSteps(t,db.drafts[t.id]))}
  <div id="brCalcResult" aria-live="polite" tabindex="-1"></div></section>
  <div class="buttons brPager">
   ${pos>0?href(recalcPath(a[pos-1],k),'上一题','minor'):''}
   ${href(recalcPath(null,k),esc(mathSets.find(x=>x[0]===k)[1])+'　'+(pos>=0?pos+1+' / ':'')+a.length,'minor')}
   ${nxt?href(recalcPath(nxt,k),'下一题','minor'):href(base+'/report','复习记录','minor')}</div>
  </div>
  <aside class="stack pmAside brRail">
  <section class="panel pmData"><div class="row between"><h2>看图再算</h2><div id="brCalcStatus">${badges(t)}</div></div>
    <p>${esc(pointText(t))}</p><p>图上是原题。请按新要求计算，未改变的条件沿用原设定。数值判分后，可对照推导复查自己的方法。</p>
    ${pmPDF(book,[[sheet]],'本题纸笔版','pmPair')}${pmPDF(book,[[answer]],'核对推导','pmPair')}
    ${href(path(t.root),'原判断与证据','pmPair')}${href(play(t,true),'原题讲解','pmPair')}
    ${href(path(t.plus),'另一道追问','pmPair')}${ref(t)}
  </section>
  <div class="panel pmData">${noteEditor(t.id,'试着补上推导、单位和关键假设…')}</div>
  </aside></div>`
 }
 const pointText=t=>t.q.scope+'　'+t.q.topic;

 function bindCalc(root){
  const t=lookup.get(root.dataset.id),k=mathSet(root.dataset.scope),form=$('#brCalcForm'),fb=$('#brCalcResult'),fields=$$('[data-br-number]',root);
  const submit=$('#brCalcSubmit'),read=$('#brCalcRead'),prior=$('#brCalcLast'),stateBox=$('#brCalcStatus');
  const values=()=>fields.map(el=>el.value.trim());
  const fieldMsg=(i,txt='',bad=false)=>{
   const el=fields[i];el.setAttribute('aria-invalid',String(!!bad));
   $('#brNum'+i).textContent=txt
  };
  const confirmRead=()=>`<div class="brExtend"><h3>推导过程</h3><p>${esc(t.answer)}</p>${t.steps.map(([label,unit,n])=>`<p>${label}　<b>${unit==='时刻'?(n===11?'11:00':'11:30'):n+' '+unit}</b></p>`).join('')}</div>`;
  function status(){
   stateBox.innerHTML=badges(t);read.textContent='只看推导';submit.disabled=false;fb.innerHTML=''
  }
  db.pmHLast=t.id;save();
  form.oninput=e=>{
   const i=fields.indexOf(e.target);if(i<0)return;
   fieldMsg(i);const a=values();
   if(a.some(Boolean))db.drafts[t.id]=JSON.stringify(a);else delete db.drafts[t.id];
   save();status()
  };
  function show(keep=false){
   const a=keep?parseSteps(t,db.reviews[t.id]?.typed):values();
   const res=recalcMark(a,t.steps);
   if(!res.valid){
    const i=res.values.indexOf(null);
    fields.forEach((_,j)=>fieldMsg(j,res.values[j]===null?'请填写数值':'',res.values[j]===null));
    fb.innerHTML='<p class="brError">每一栏都要填写有效数值，填写完整再核对。</p>';fields[i].focus();return
   }
   if(!keep){grade(t,res.pass,JSON.stringify(a),res.label);shell()}
   prior.hidden=false;if(!keep)submit.disabled=true;stateBox.innerHTML=badges(t);
   const list=calculations(k),i=list.indexOf(t);
   const n=i<0?list.find(x=>x.q.i>t.q.i)||first(list):list[i+1];
   const nav=n?href(recalcPath(n,k),'下一题 · '+n.k,'btn small'):href(recalcPath(null,k),'查看本组记录','minor');
   fields.forEach((_,j)=>fieldMsg(j,keep?'':res.bits[j]?'正确':t.steps[j][3],!keep&&!res.bits[j]));
   const history=keep?`<p>${t.steps.map(([name],j)=>esc(name+' '+a[j]+'（'+(res.bits[j]?'正确':'待订正')+'）')).join('　')}</p>`:'';
   fb.innerHTML=`<div class="brGrade"><h3>${res.right} / ${t.steps.length} 项正确</h3>${history}<p>${keep?'上次作答，未重复计分。':res.pass?'所有数值都正确。对照推导检查假设。':'请按各栏提示修正，改好后再次核对。'}下次复习 ${esc(db.reviews[t.id]?.next)}</p>
   ${res.pass?confirmRead():`<details><summary>展开推导与答案</summary>${confirmRead()}</details>`}
   <div class="buttons">${nav}${href(path(t.root),'复习原题','minor')}</div></div>`;
   fb.focus({preventScroll:true});fb.scrollIntoView({block:'nearest'})
  }
  form.onsubmit=e=>{e.preventDefault();if(!submit.disabled)show()};
  read.onclick=()=>{
   if(fb.querySelector('.brExtend')){
    const det=$('details',fb);if(det)det.open=true
   }else fb.innerHTML='<p>只看推导，未计分。</p>'+confirmRead();
   fb.scrollIntoView({block:'nearest'})
  };
  prior.onclick=()=>{if(get(t))show(true)};
  $('#brCalcClear').onclick=()=>{
   fields.forEach((el,i)=>{el.value='';fieldMsg(i)});delete db.drafts[t.id];
   save();status();fields[0].focus()
  }
 }

 const all=main.flatMap(o=>o.retry?[o,o.plus,o.retry]:[o,o.plus]),topic=k=>byKey.get(k);
 const path=(o,scope='')=>o.kind===2?recalcPath(o,mathSet(scope)):base+(o.kind?'/apply/':'/')+o.k+(!scope||scope==='all'?'':'/'+scope);
 const procPath=f=>base+'/'+f.p.id,viewPath=(f,key='')=>base+'/watch/'+f.p.id+(key?'/'+key:'');
 const play=(o,ans=false)=>viewPath(o.f,o.k+(ans?'a':''));
 const listPath=(k='all')=>base+'/list'+(k==='all'?'':'/'+k);
 const paperPath=(k='all',mode='')=>base+'/paper/'+k+(mode?'/'+mode:'');
 const syllabusPath=o=>'major/syllabus/'+o.n+'/'+pmDash(o.q.scope);
 const source=q=>q.page?'教材第 '+q.page+' 页':'大纲补充 '+q.scope;
 const get=o=>db.results[o.id],done=o=>!!get(o)&&!get(o).miss,miss=o=>!!get(o)?.miss,star=o=>!!db.stars[o.id];
 const due=o=>db.reviews[o.id]?.next<=dateKey(),fresh=o=>!get(o),draft=o=>!!db.drafts[o.id]?.trim()&&(!o.kind||db.drafts[o.id]!==db.reviews[o.id]?.typed);
 const progress=o=>draft(o)?'有草稿':miss(o)?'待订正':due(o)?'到期复习':done(o)?get(o).wrong?'已订正':'已通过':'未练习';
 const blank=['',''],unpack=s=>/^[10-][AB-]$/.test(s)?s.split('').map(x=>x==='-'?'':x):blank.slice();
 const mark=(o,a)=>{
  const q=o.q,correct=[q.ok?'1':'0',letter(q.place)];
  const bits=correct.map((v,i)=>v===a[i]),right=bits.filter(Boolean).length;
  return {bits,right,pass:right===2,correct,raw:a,valid:/^[10]$/.test(a[0])&&/^[AB]$/.test(a[1]),label:['判断和证据都需订正',bits[0]?'判断正确，证据不符':'证据正确，判断需订正','判断和证据都正确'][right]}
 };
 const last=o=>mark(o,unpack(db.reviews[o.id]?.typed)),gap=(o,i)=>miss(o)&&!last(o).bits[i];
 const passed=a=>a.filter(done).length,summary=a=>passed(a)+' / '+a.length;
 const first=a=>a.find(draft)||a.find(miss)||a.find(due)||a.find(fresh)||a[0];
 const watch=()=>film(db.pmHWatch)||films[0];
 const nextTask=()=>{
  const saved=lookup.get(db.pmHLast)?.root;
  const prior=lookup.get(db.pmHLast);if(prior?.kind&&(draft(prior)||miss(prior)||due(prior)))return prior;
  const pivot=saved?main.indexOf(saved):0;
  return first(main.slice(pivot).concat(main.slice(0,pivot)))
 };
 const plans=new Map();
 function day(n,d){
  if(!plans.has(n)){
   const blocks=pmBuildDays(n),ready=new Map();
   blocks.forEach((row,i)=>row.list.forEach(u=>ready.set(u.code,i)));
   const index=blocks.map(()=>[]);
   for(const o of main)index[Math.max(...o.units.map(u=>ready.get(u.code)))].push(o);
   plans.set(n,index)
  }
  return plans.get(n)[d.day-1]||[]
 }
 function grade(o,pass,typed,detail=''){
  const prev=db.reviews[o.id],old=prev?.level||0;
  const level=pass?prev?.day===dateKey()&&old?old:Math.min(5,old+1):0;
  const next=dateKey([1,3,7,14,30,60][level]);
  db.reviews[o.id]={day:dateKey(),typed,level,next};
  if(o.kind!==1)delete db.drafts[o.id];else db.drafts[o.id]=typed;
  db.pmHLast=o.id;
  rememberResult(o.id,pass,o.kind===2?detail:o.kind?'追问自评'+(pass?'通过':'待订正'):mark(o,unpack(typed)).label);
  tick('trail',o.id);return next
 }
 const mathFilters={mathBad:miss,mathDue:due,mathSaved:star,mathDraft:draft,mathLeft:fresh};
 const filters={all:['全部考点',()=>true],miss:['待订正',miss],claim:['判断有误',o=>gap(o,0)],proof:['证据有误',o=>gap(o,1)],todo:['还未练习',fresh],
  due:['到期复习',due],draft:['未提交',draft],ok:['两项都对',done],saved:['已收藏',o=>star(o)||star(o.plus)||o.retry&&star(o.retry)],
  change:['追问待订正',o=>miss(o.plus)],again:['追问到期',o=>due(o.plus)],unwritten:['未评追问',o=>fresh(o.plus)],
  math:['图解与计算',o=>!!art.chart(o.q)],areas:['十大管理',o=>o.n>=8&&o.n<=17],domains:['八大绩效域',o=>o.n===18],
  cases:['案例范围',o=>pmCaseNums.includes(o.n)],essay:['论文范围',o=>o.n>=5&&o.n<=20]};
 function dateSet(k){
  const m=/^d(30|60)_([1-9]\d?)$/.exec(k||'');
  return m&&+m[2]<=+m[1]?[+m[1],+m[2]]:null
 }
 const validKey=k=>Object.hasOwn(filters,k)||topic(k)||film(k)||dateSet(k)?k:'all';
 const label=k=>film(k)?titleOf(film(k)):topic(k)?k+' '+topic(k).q.name:dateSet(k)?dateSet(k)[0]+' 天计划 · 第 '+dateSet(k)[1]+' 天':filters[validKey(k)][0];
 const choose=k=>{
  k=validKey(k);
  if(topic(k))return [topic(k)];
  if(film(k))return film(k).items;
  if(dateSet(k)){const [size,d]=dateSet(k);return day(size,{day:d})}
  return main.filter(filters[k][1])
 };
 const opts=()=>[...Object.entries(filters).map(([k,[s]])=>[k,s]),...films.map(f=>[f.p.id,titleOf(f)])];
 const writingSet=k=>['change','again','unwritten'].includes(k);
 const seq=(k,o,after=false)=>{
  const rows=choose(k).map(x=>o.kind?x.plus:x),i=rows.indexOf(o);
  if(i<0)return rows.find(x=>x.q.i>o.q.i)||first(rows);
  return rows[i+1]||(after?null:rows[0])
 };
 const badges=(o,brief=false)=>{
  const tags=[];
  if(o.kind===0&&miss(o)){
   const a=last(o);
   if(a.valid)tags.push(!a.right?'两项有误':a.bits[0]?'证据有误':'判断有误')
  }
  if(!tags.length)tags.push(progress(o));
  if(!brief&&draft(o)&&miss(o))tags.push('有草稿');
  return '<small class="brState'+(miss(o)?' brNeed':'')+'">'+tags.join(' · ')+'</small>'
 };
const selector=(id,opts,val,label)=>`<label class="select"><select aria-label="${esc(label)}" id="${id}">${opts.map(([k,s])=>`<option value="${esc(k)}"${String(k)===String(val)?' selected':''}>${esc(s)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const selectProc=(id,color,label,cur)=>selector(id,films.map(f=>[f.p.id,titleOf(f)]),cur.p.id,label);
 const back=(f,txt='本节讲义')=>crumb(procPath(f),txt);
 const scope=(k,id)=>{const a=opts();if(!a.some(x=>x[0]===k))a.unshift([k,label(k)]);return selector(id,a,k,'练习范围')};
 const refs=[['','课程','library-big'],['list','考点索引','list-tree'],['report','复习记录','calendar-check'],['paper','选印与导出','printer']];
 const nav=key=>`<nav class="pmNav brNav" aria-label="考纲跟学">${refs.map(([id,t,i])=>href(base+(id?'/'+id:''),I(i,16)+t,id===key?'active':'',id===key?'aria-current="page"':'')).join('')}${href('major/syllabus',I('book-open',16)+' 大纲原条目')}${href('major','高项专题')}</nav>`;
 const hd=(key,h,t,actions='',f)=>`<div class="row between pmBack">${f?crumb(base,'考纲跟学'):crumb('major','高项专题')}${f?selectProc('brCourse','','切换章节',f):href('outline/info','考试说明与要求','minor')}</div>`+heading(esc(h),esc(t),actions)+nav(key);
 const printBook=(cls='btn',txt='跟学讲义 PDF')=>pmPDF(book,null,txt,cls);
 const pg=(o,answers=false)=>pdf.items[o.k][+answers];
 const pdfItem=(o,answers=false,cls='minor')=>pmPDF(book,[[pg(o,answers)]],answers?'解析':'题纸',cls);
 const mdBtn=(k,txt='讲义 Markdown')=>`<button class="btn small" type="button" data-act="brExport" data-id="${k}">${I('download',15)}${txt}</button>`;
 const viewBtn=(f,cls='btn')=>href(viewPath(f),I('circle-play',16)+' '+(db.pmHAt[f.p.id]?'续播 '+fmt(db.pmHAt[f.p.id]):'播放 '+duration(f.seconds)),cls);
 const titleLink=o=>o.k+'　'+esc(o.q.name);
 const strength=o=>'<b>'+esc(word(o.q))+'</b>';
 const why=o=>esc(o.q.why).replace('【'+esc(word(o.q))+'】',strength(o));
 const unitLine=o=>o.units.map(u=>`<div class="brRef">${pmUnit(u,esc(unitName(u)),'link')}${pmUnit(u,I('circle-play',15)+' '+fmt(u.start),'minor',true)}</div>`).join('');
 const ref=o=>o.q.page?href(pmPageIndex(o.q.page),source(o.q),'minor'):href(syllabusPath(o),source(o.q),'minor');
 const meta=o=>[o.k,artLabel(o.q),o.q.name,o.q.setup,o.q.claim,o.q.red,o.q.proof,o.q.why,...o.q.swap,o.retry?.prompt,o.retry?.answer,db.notes[o.retry?.id],...o.units.map(unitName),source(o.q),o.f.p.name,o.f.p.title,db.notes[o.id],db.notes[o.plus.id]].join(' ');
 function artLogo(){
  return `<svg class="brStamp" viewBox="0 0 204 134" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">
    <g opacity=".34" stroke-width="1"><path d="M6 88 99 40l100 51-88 40Z M16 108l36-18m96-4 37 20M2 61l27-14M69 122 31 103M120 121l72-35"/><path stroke-dasharray="2 4" d="M17 66 97 25l89 46M100 4v122M66 69l88 43"/></g>
    <path d="m37 43 60-30 70 35-61 30Z" fill="var(--soft)"/><path d="M47 43 97 19l57 29-48 23Z" fill="var(--mist)"/>
    ${[[80,38],[111,31],[134,47],[100,53]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0-9C-14-17-23 1 0 16 23 1 13-16 0-9Z" fill="var(--card)"/><path d="M-2-9Q5-3 1 6M0-9q4-10 15-8Q10-8 0-9Z" fill="var(--tint)"/></g>`).join('')}
    <path d="M37 43v42l69 36V78Z" fill="var(--card)"/><path d="M167 48v42l-61 31V78Z" fill="var(--tint)"/>
    <path d="M37 56l69 36 61-30M37 71l69 36 61-31M46 51v34l7 4V55Zm42 22v34l8 4V77Z" fill="var(--mist)"/>
    <path d="m124 82 26-13v16l-26 13Z" fill="var(--card)"/><path d="M129 84v7m4-10v7m5-9v7m3-9v7m4-9v7" stroke-width="1.3"/>
    <path d="M29 22h-9v9m157-8h9v9M21 89v9h9m146 0h9v-9"/></svg>`
 }
 function banner(){
  const o=nextTask(),n=passed(main),w=watch(),inProgress=!!db.pmHAt[w.p.id];
  return `<section class="panel brBanner"><div class="brBannerText">
    <div class="brFlag">${I('list-tree',16)} 2023 版大纲　/　全程跟学</div>
    <h2>一箱鲜桃进校园</h2><p>跟着一次冷链配送项目走完 26 节课。每个考点做一次判断，找一条证据，再回答一次追问。</p>
    <div class="buttons">${href(base,'考纲跟学 · '+n+' / 271','btn primary')}${inProgress?viewBtn(w,'btn'):href(path(o),db.pmHLast?'继续作答 · '+o.k:'先试一道题','btn')}${href('major/syllabus','核对考试范围','minor')}</div></div>${artLogo()}</section>`
 }
 function hero(){
  const o=nextTask(),f=db.pmHWatch?watch():lookup.get(db.pmHLast)?.f||o.f,warm=db.pmHLast||db.pmHWatch;
  return `<section class="panel brBanner brFeature"><div class="brBannerText">
    <div class="brFlag">${I('circle-play',16)} ${warm?'上次学习':'从这里开始'}　/　${esc(titleOf(f))}</div>
    <h2>${esc(f.p.title)}</h2>
    <p>${esc(f.p.lead)}</p>
    <div class="buttons">${viewBtn(f,'btn primary')}${href(procPath(f),'本节讲义','btn')}${href(path(o),(db.pmHLast?'接着练':'先做题')+' · '+o.k,'minor')}</div>
    </div>${artLogo()}</section>`
 }
 function mini(a,mode0=''){
  const m=a.filter(miss).length,d=a.filter(due).length,solveN=passed(a);
  return `<div class="brMeter"><div class="row between"><b>${mode0||'判断与证据'}</b><small>${solveN} / ${a.length}</small></div>${meter(solveN,a.length)}
   <div class="row between"><small>${m} 待订正</small><small>${d} 到期</small></div></div>`
 }
 function courseRow(f,rows=f.items,detail=false){
  return `<section class="brCourse">
   <div class="brCourseLine">
    ${href(procPath(f),`<span class="brNo">${pad(f.p.num)}</span><div><b>${esc(f.p.name)}</b><small>${esc(f.p.title)}　·　${f.items.length} 题</small></div>`,'brCTitle')}
    <div class="brDone">${meter(passed(f.items),f.items.length)}<small>${summary(f.items)}</small></div>
    <div class="buttons">${href(viewPath(f),I('circle-play',16)+' '+duration(f.seconds),'minor')}${href(procPath(f),'讲义','minor')}${href(path(first(rows),f.p.id),'练习','btn small')}</div></div>
   ${detail?`<div class="brTinyList">${rows.map(o=>href(path(o),esc(o.q.scope+' '+o.q.topic),'minor')).join('')}</div>`:''}</section>`
 }
 function rail(){
  const min=main.filter(miss).length,d=main.filter(due).length;
  const busy=main.filter(o=>miss(o)||due(o)||draft(o));
  return `<aside class="stack pmAside brRail">
    <section class="panel pmData"><div class="row between"><h2>学习进度</h2>${href(base+'/report','详情','minor')}</div>
    ${mini(main)}${mini(writing,'追问自评')}${mini(drills,'看图再算')}
    <div class="brRailLinks">${href(listPath('claim'),'判断有误 <small>'+choose('claim').length+'</small>','pmPair')}${href(listPath('proof'),'证据有误 <small>'+choose('proof').length+'</small>','pmPair')}
    ${href(listPath('miss'),'主问题待订正 <small>'+min+'</small>','pmPair')}${href(listPath('due'),'主问题到期 <small>'+d+'</small>','pmPair')}
    ${href(listPath('saved'),'收藏的考点 <small>'+choose('saved').length+'</small>','pmPair')}</div>
    ${busy.length?href(path(first(busy)),I('rotate-ccw',15)+' 继续复习','btn small full'):''}</section>
    <section class="panel pmData"><h2>核心练习</h2>${recalcNav('看图再算 · 45 题 / 80 项','pmPair')}
     ${[['areas','十大管理'],['domains','八大绩效域'],['math','读图与计算']].map(([k,t])=>href(listPath(k),t+'<small>'+summary(choose(k))+'</small>','pmPair')).join('')}
     ${href('major/cases','案例分析 <small>20 个方向</small>','pmPair')}${href('major/papers','论文训练 <small>16 个方向</small>','pmPair')}${href('major/schedule','30 / 60 天计划','pmPair')}</section>
    <section class="panel pmData"><h2>怎样使用</h2><p>${pmLong(totalTime)} 含读题、停顿和复述。合成普通话约 ${pmLong(voiceTime)}，配中文字幕，11 道题的解析只用板书。选「只看讲解」可跳过题面。</p>
    <p>情境、数据和参考作答均为原创练习。跟学成绩与教材掌握记录分开统计。</p>${printBook('btn small')} ${mdBtn('all','全部 Markdown')}</section></aside>`
 }
 function catalog(){
  const s=(state.brQuery||'').trim(),k=validKey(state.brFilter);
  const ls=new Set(choose(k).filter(o=>!s||match(meta(o),s)));
  const groups=pmAreas.map(([key,start,end,txt])=>{
   const fs=films.slice(start-1,end).map(f=>[f,f.items.filter(o=>ls.has(o))]).filter(a=>a[1].length);
   return fs.length?`<div class="panel brGroup"><div class="brGroupTitle"><h2>${txt}</h2><small>${sum(fs.map(a=>a[1].length))} 个考点</small></div>
    ${fs.map(([f,a])=>courseRow(f,a,!!s||k!=='all')).join('')}</div>`:''
  });
  return ls.size?`<div class="row between brFiltered"><small>${ls.size} 个考点</small>${s||k!=='all'?'<button class="minor" data-act="brReset" type="button">清除筛选</button>':href(listPath(),'按大纲编号查找','minor')}</div>`+groups.join(''):empty('没有匹配的考点。','<button class="btn" data-act="brReset" type="button">清除筛选</button>')
 }
 actions.brReset=()=>{state.brQuery='';state.brFilter='all';render(false)};
 function home(){
  return hd('','考纲跟学','一箱鲜桃进校园 · 26 节视频 · 271 道判断与证据题 · 271 道追问',recalcNav())+
  `<div class="pmGrid brWrap"><div class="stack">${hero()}
   <div class="brFilters">${queryBox('brQuery','搜索编号、证据、页码或关键词')}${scope(validKey(state.brFilter),'brFilter')}</div>
   <div id="brCatalog" class="stack">${catalog()}</div></div>${rail()}</div>`
 }
function topicInfo(o){
  const {q}=o;
  return `<div class="brTopic"><span class="brNo">${o.k}</span>
   <div><b>${esc(artLabel(q))}</b><small>${esc(q.name)}　·　${source(q)}</small></div></div>`
 }
 function bridges(o){
  const a=o.units,b=o.q;
  const cases=pmCaseNums.includes(o.n),essay=pmEssay(o.n);
  const process=pmWeave.films.find(f=>f.p.section===o.q.scope);
  const other=uniq(a.flatMap(pmLabList).map(s=>s[1])).slice(0,3);
  return `<section class="brFurther">
   <div class="row between"><h3>回到教材</h3>${ref(o)}</div>
   ${unitLine(o)}
   <div class="buttons">${href(syllabusPath(o),'大纲对照','minor')}${pmBookLink(a,'教材精讲','minor')}${pdfItem(o,true)}
    ${href(pmClinic.path(pmClinic.byCode.get(a[0].code)),'随堂辨析','minor')}
    ${process?href(pmWeave.procPath(process),'过程拆解','minor'):''}${o.n===18?href(pmBoard.procPath(pmBoard.nOf(b.j)),'绩效推演','minor'):''}
    ${other.length?href(other[0],'计算推演','minor'):''}${cases?href('major/cases/'+o.n,'练案例','minor'):''}${essay?href('major/papers/'+o.n,'练论文','minor'):''}
   </div></section>`
 }
 function diagnosis(o,res){
  const {q}=o;
  const a=verdict(res.raw[0]==='1'),b=res.raw[1],msg=res.label;
  return `<div class="brGrade">
    <div class="row between"><b>${msg}</b><small>${res.right} / 2</small></div>
    <div class="brChecks">${['判断','证据'].map((t,i)=>`<div class="${res.bits[i]?'':'brFix'}">${I(res.bits[i]?'circle-check':'rotate-ccw',15)}
     <span>${t}　${i===0?a:'记录 '+b}${res.bits[i]?'':' → '+(i?'记录 '+letter(q.place):verdict(q.ok))}</span></div>`).join('')}</div>
   <p>${res.pass?'两步都通过了。接下来试着改变一个条件，看看你的理由是否依然成立。':
    !res.right?'先圈出待判断的动作和限制条件，再比较两条记录各自能说明什么。':
    !res.bits[0]?'你找到了关键记录。把「'+esc(q.swap[1])+'」代回题干，再核对它支持还是反驳原话。':
    '你的结论正确。你引用的记录说明「'+esc(q.swap[0])+'」，本题更需要核实「'+esc(q.swap[1])+'」。'}</p></div>`
 }
 function chartHtml(o){
  return art.chart(o.q)?`<figure class="brChart">${art.diagram(o.q)}</figure>`:''
 }
 const evidences=o=>`<div class="brContrast">${picks(o.q).map((opt,i)=>{
  const good=i===o.q.place;
  return `<div class="brFact${good?' isProof':''}"><span>${letter(i)}</span><div><strong>${good?'关键':'次要'} · ${esc(o.q.swap[+good])}</strong><p>${esc(opt)}</p></div></div>`
 }).join('')}</div>`;
 function explanation(o,all=true){
  return `<div class="brSolution">
    <div class="row between"><h3>${esc(artLabel(o.q))}</h3><b class="brResult">${solve(o.q)}</b></div>
    <p class="brWhy">${why(o)}</p>${evidences(o)}${chartHtml(o)}
    ${all?`<div class="brTeacher">${I('book-open',17)}<div><small>讲义提示</small><p>${esc(o.q.voice)}</p></div></div>`:''}</div>`
 }
 function applyPreview(o){
  const {q}=o;
  return `<div class="brExtend"><h3>换个条件</h3><p>${esc(q.swap[2])}</p>
    <details><summary>对照参考作答</summary><p>${esc(q.swap[3])}</p></details>
    <div class="buttons">${href(path(o.plus),'写下回答并自评','minor')}${recalcRef(o,'看图再算 · '+(o.retry?.steps.length||0)+' 项','btn small')}</div></div>`
 }
 function nextChapter(f){
  return `<div class="brPager buttons">${nOf(f.p.num-1)?href(procPath(nOf(f.p.num-1)),'上一节','btn small'):href(base,'课程目录','btn small')}
   ${nOf(f.p.num+1)?href(procPath(nOf(f.p.num+1)),'下一节 · '+esc(nOf(f.p.num+1).p.name),'btn small'):href(base+'/report','查看复习记录','btn small')}</div>`
 }
 function course(f){
  const {p,items,units}=f,firstQ=first(items);
  const task=pmCh(p.num).work;
  return hd('',titleOf(f),p.title+'　·　'+items.length+' 个考点　·　'+units.length+' 项课程',viewBtn(f,'btn primary'),f)+
  `<div class="brWrap pmGrid">
   <div class="stack">
    <section class="panel pmData brGuide"><div class="row between"><h2>${esc(p.frame.replaceAll('→',' → '))}</h2>${href('major/syllabus/'+p.num,'查看大纲','minor')}</div>
     <p>${esc(p.lead)}</p>
     <div class="buttons">${href(path(firstQ,p.id),'开始练习 · '+firstQ.k,'btn primary small')}${href(viewPath(f,'intro'),'从头播放','btn small')}${mdBtn(p.id)}${href(paperPath(p.id),'选印','minor')}</div>
     <div class="brCourseLinks">${items.map(o=>`<button type="button" data-br-jump="${o.k}" class="minor" title="${esc(o.q.topic)}">${o.q.scope} ${esc(o.q.topic)}</button>`).join('')}</div>
    </section>
    ${items.map(o=>{
     const {q,scene,solution}=o;
     return `<article class="panel brNote" id="br-${o.k}" tabindex="-1">
      <div class="row between">${topicInfo(o)}${heart(o.id)}</div>
      <div class="brUnitLessons">${o.units.map(u=>`<div>${pmUnit(u,esc(unitName(u)),'link')}<p>${esc(u.key)}</p></div>`).join('')}</div>
      <p class="brSetup">${esc(q.setup)}</p>
      <blockquote>${esc(q.claim)}</blockquote>
      <div class="buttons">${href(path(o,p.id),'独立作答','btn small')}${href(play(o),I('circle-play',15)+' 题面 '+fmt(scene.start/12),'minor')}${href(play(o,true),'解析 '+fmt(solution.start/12),'minor')}${badges(o)}</div>
      <details class="brShow"><summary>看证据对照与解法</summary>${explanation(o)}${applyPreview(o)}${bridges(o)}</details>
     </article>`
    }).join('')}
    <section class="panel brNote brRecall"><div class="row between"><h2>合上书说一遍</h2>${href(viewPath(f,'end'),'看小结','minor')}</div>
     <p>${esc(p.prompt)}</p><details><summary>参考要点</summary><p>${esc(p.answer)}</p><p>${esc(p.next)}</p></details>
     ${task?pmUnit(task,'单独练习 · '+esc(task.caption),'pmPair'):''}</section>
    ${nextChapter(f)}
   </div>
   <aside class="pmAside stack brRail">
    <section class="panel pmData"><h2>本节记录</h2>${mini(items)}${mini(items.map(o=>o.plus),'追问自评')}
     ${href(listPath(p.id),'查看每题记录','pmPair')}${pmPDF(book,[[pdf.guide[p.id]]],'本节导读与时间表','pmPair')}${pmPDF(book,[[pdf.toc[p.id],pg(items.at(-1))]],'本节题纸','pmPair')}${href(pmChapter(p.num),'逐项精讲 · '+units.length+' 项','pmPair')}
     <p>${p.num>24?'大纲补充，教材未单列此章。':'讲义中的页码指教程印刷页。'}参考作答按题中条件判断。${p.num===24?'法规和标准按教材版本学习，实际使用前核对现行规定。':''}</p></section>
    ${extension(f)}</aside></div>`
 }
 function extension(f){
  const n=f.p.num;
  return `<section class="panel pmData"><h2>相关训练</h2>
   ${pmCaseNums.includes(n)?href('major/cases/'+n,'案例分析','pmPair'):''}${pmEssay(n)?href('major/papers/'+n,'论文训练','pmPair'):''}
   ${n===26?href('major/english','专业英语词表','pmPair'):''}
   ${pmWeave.chapter(n)}${pmBoard.chapter(n)}${pmWorkshop.chapterLink(n)}${pmAtlas.chapter(n)}${pmEvidence.chapter(n)}
   ${href('major/clinic/report/'+n,'辨析成绩','pmPair')}${href('major/schedule','全书计划','pmPair')}</section>`
 }
 const verdictText=['成立','不成立'];
 function fields(o,live=false,ignoreDraft=false){
  const {q}=o,d=ignoreDraft?blank:unpack(db.drafts[o.id]);
  return `<form data-br-form="${o.id}" novalidate>
   ${[verdictText,picks(q)].map((opts,i)=>`<fieldset class="brField brStep${i}"><legend>${i?'2　选出最能支持你判断的记录':'1　这句话成立吗？'}</legend>
     ${i?'<small>判断不成立时，选能反驳原话的记录。</small>':''}
     <div>${opts.map((opt,j)=>{
      const value=i?letter(j):String(1-j);
      return `<label class="brRadio"><input type="radio" value="${value}" name="br${i}"${value===d[i]?' checked':''}><span>${i?'<b>'+letter(j)+'</b>':''}${esc(opt)}</span></label>`
     }).join('')}</div></fieldset>`).join('')}
    <div class="brError" role="alert"></div>
    <div class="buttons"><button type="submit" class="btn small primary">提交两项</button>
     <button type="button" class="minor" data-br-reveal>只看解析</button>
     ${get(o)&&last(o).valid?'<button type="button" class="minor" data-br-last>上次作答</button>':''}
     <small class="brHint">${draft(o)&&!ignoreDraft?'已恢复本机草稿':live?'选择时会暂停播放':'两项都对才通过'}</small>
    </div>
   </form>`
 }
 function task(o,live=false,k='all'){
  return `<div class="brCard" data-br-task="${o.id}" data-scope="${k}" data-live="${+live}">
    <div class="row between"><h2>${titleLink(o)}</h2>${heart(o.id)}</div>
    <p class="brSetup">${esc(o.q.setup)}</p><blockquote>${esc(o.q.claim)}</blockquote>
    <div class="brAttempt">${fields(o,live)}</div><div class="brFb" hidden tabindex="-1"></div></div>`
 }
 function score(o,a,k,live,mode){
  const res=mark(o,a),isGrade=mode!=='show',n=seq(k,o,true);
  const nav=live?`<button type="button" data-br-replay class="btn primary small">播放本题讲解</button>${href(path(o.plus),'试一试追问','btn small')}`:
    `${n?href(path(n,k),'下一题 · '+n.k,'btn primary small'):href(listPath(k),'本组记录','btn primary small')}${href(path(o.plus,k),'回答追问','btn small')}${href(play(o,true),I('circle-play',15)+' 听讲解','minor')}`;
  return `<small>${mode==='last'?'上次作答 · 未重复计分':mode==='show'?'只看解析 · 未计分':'本次已记录'}${isGrade?'　·　下次复习 '+esc(db.reviews[o.id]?.next):''}</small>
   ${isGrade?diagnosis(o,res):''}
   ${explanation(o,!live)}<div class="buttons">${nav}${recalcRef(o)}<button type="button" class="minor" data-br-retry>重新作答</button></div>${live?'':bridges(o)}`
 }
function shift(o,k){
  const a=choose(k),i=a.indexOf(o.root),to=x=>path(o.kind?x.plus:x,k);
  const n=seq(k,o,true);
  return `<div class="brPager buttons">
   ${i>0?href(to(a[i-1]),I('chevron-left',15)+' 上一题','minor'):''}
   ${href(listPath(k),(i>=0?(i+1)+' / '+a.length+'　':'')+esc(label(k)),'minor')}
   ${n?href(path(n,k),'下一题 '+I('chevron-right',15),'minor'):href(base+'/report','学习记录','minor')}</div>`
 }
 function aside(o,k){
  const x=o.root,nxt=seq(k,o,true),a=choose(k);
  return `<aside class="stack pmAside brRail">
    <section class="panel pmData">
     <div class="row between"><h2>${o.k}　${o.kind?'追问':'主问题'}</h2>${badges(o)}</div>
     <p>${esc(titleOf(o.f))} · ${o.q.scope}</p>
     ${get(o)?`<p>练习 ${get(o).attempts} 次　·　失误 ${get(o).wrong} 次${db.reviews[o.id]?'　·　下次 '+esc(db.reviews[o.id].next):''}</p>`:''}
     ${href(play(x),I('circle-play',15)+' 跟学视频 · '+fmt(o.scene.start/12),'pmPair')}
     ${href(path(o.kind?x:o.plus,k),o.kind?'返回判断与证据':'练习同题追问','pmPair')}
     ${recalcRef(o,'看图再算','pmPair')}${href(procPath(o.f),'本节讲义','pmPair')}${href(paperPath(o.k,o.kind?'apply':'questions'),'打印本题','pmPair')}
     <div class="buttons">${ref(o)}${pdfItem(x,false)}</div>
    </section>
    <section class="panel pmData"><h2>本组练习</h2>
     ${mini(o.kind?a.map(x=>x.plus):a,label(k))}
     ${nxt?href(path(nxt,k),'下一题 · '+nxt.k,'pmPair'):''}${href(listPath(k),'返回索引','pmPair')}${href(base+'/report','待复习与错因','pmPair')}
    </section>
    <div class="panel pmData">${noteEditor(o.id,'记下哪条现场记录会改变结论…')}</div></aside>`
 }
 function exercise(o,mode){
  const k=validKey(mode),x=o.root;
  return `<div class="row between pmBack">${crumb(base,'考纲跟学')}${href(listPath(k),'考点索引','minor')}</div>`+
   `<div class="brWrap pmGrid"><div class="stack"><section class="panel brNote brSolo" id="brExercise">${task(x,false,k)}</section>
   ${shift(x,k)}</div>${aside(x,k)}</div>`
 }
 function bindTasks(host,player=null){
  const el=sel=>$(sel,host),isHere=(o)=>o&&(!player||player.point().q===o.q&&player.point().pane===1);
  const values=form=>[0,1].map(i=>$('[name="br'+i+'"]:checked',form)?.value||'');
  function saveDraft(form,o){
   const a=values(form),msg=$('.brHint',form);
   if(a.some(Boolean)){db.drafts[o.id]=a.map(v=>v||'-').join('');msg.textContent='已保存草稿'}
   else{delete db.drafts[o.id];msg.textContent=''}
   db.pmHLast=o.id;save()
  }
  host.onchange=e=>{
   const form=e.target.closest('[data-br-form]');if(!form)return;
   const o=lookup.get(form.dataset.brForm);if(!isHere(o))return;
   player?.pause();$('.brError',form).textContent='';$$('input',form).forEach(x=>x.removeAttribute('aria-invalid'));
   saveDraft(form,o)
  };
  function evaluate(form,mode){
   const o=lookup.get(form.dataset.brForm);if(!isHere(o))return;
   const box=form.closest('[data-br-task]'),main=$('.brAttempt',box),fb=$('.brFb',box);
   if(main.hidden)return;
   player?.pause();
   const a=mode==='last'?unpack(db.reviews[o.id]?.typed):values(form);
   if(mode==='submit'){
    const ix=a.findIndex(x=>!x);
    if(ix>=0){
     const input=$('[name="br'+ix+'"]',form);
     input.setAttribute('aria-invalid','true');$('.brError',form).textContent=ix?'还需选择一条记录。':'还需判断这句话是否成立。';input.focus();return
    }
    if(!mark(o,a).valid)return;
    grade(o,mark(o,a).pass,a.join(''));shell()
   }
   main.hidden=true;fb.innerHTML=score(o,a,box.dataset.scope,!!player,mode);fb.hidden=false;
   if(!player)refresh(o,box.dataset.scope);
   fb.focus({preventScroll:true});fb.scrollIntoView({block:'nearest'})
  }
  function refresh(o,k){
   const side=$('.brWrap>aside'),pa=$('.brPager');
   if(side)side.outerHTML=aside(o,k);
   if(pa)pa.outerHTML=shift(o,k)
  }
  host.onsubmit=e=>{
   const form=e.target.closest('[data-br-form]');if(!form)return;
   e.preventDefault();evaluate(form,'submit')
  };
  host.onclick=e=>{
   const btn=e.target.closest('button'),box=btn?.closest('[data-br-task]');
   if(!box)return;
   const o=lookup.get(box.dataset.brTask);
   if(!isHere(o))return;
   if(btn.hasAttribute('data-br-last')||btn.hasAttribute('data-br-reveal')){
    evaluate($('[data-br-form]',box),btn.hasAttribute('data-br-last')?'last':'show');return
   }
   if(btn.hasAttribute('data-br-replay')&&player){
    player.jump(o.solution.start/12,true);
    $('#wvStage')?.scrollIntoView({block:'nearest'})
   }
   if(btn.hasAttribute('data-br-retry')){
    const area=$('.brAttempt',box),fb=$('.brFb',box);
    if(db.drafts[o.id]){delete db.drafts[o.id];save()}
    fb.hidden=true;fb.innerHTML='';area.innerHTML=fields(o,!!player,true);
    area.hidden=false;$('input',area).focus({preventScroll:true});box.scrollIntoView({block:'nearest'})
   }
  };
  if(!player){const active=el('[data-br-task]');if(active&&db.pmHLast!==active.dataset.brTask){db.pmHLast=active.dataset.brTask;save()}}
 }
 function apply(o,mode){
  const {q}=o,k=validKey(mode);
  const saved=db.drafts[o.id]||'',old=db.reviews[o.id];
  return `<div class="row between pmBack">${crumb(base,'考纲跟学')}${href(path(o.root,k),'主问题','minor')}</div>
    <div class="brWrap pmGrid"><div class="stack">
    <section class="panel brNote" id="brApply" data-id="${o.id}" data-scope="${k}">
     <div class="row between"><h1>${o.k}　换个条件</h1>${heart(o.id)}</div>
     <p class="brSetup">${esc(q.setup)}</p>
     <details class="brShow"><summary>原说法与两条记录</summary><p>${esc(q.claim)}</p>${picks(q).map((s,i)=>`<p>${letter(i)}　${esc(s)}</p>`).join('')}</details>
     <blockquote>${esc(q.swap[2])}</blockquote>
     <label for="brWriting">你的回答</label><textarea rows="5" maxlength="2000" id="brWriting" placeholder="什么发生了变化？写下依据和结论，计算题保留单位与中间结果。">${esc(saved)}</textarea>
     <div class="row between"><small id="brCount">${saved.trim().length} 字　·　仅保存在本机</small><button id="brCheck" type="button" class="btn small primary">对照参考作答</button></div>
     <div id="brMessage" role="status" class="brError"></div>
     <div class="brSelf" id="brSelf" hidden>
      <h2>参考作答</h2><p>${esc(q.swap[3])}</p>
      <p class="desc">核对条件、依据和结论，给自己的回答打分。只查看不会记录成绩。</p>
      <div class="buttons"><button type="button" data-br-self="0" class="btn small">还要再练</button><button type="button" data-br-self="1" class="btn small primary">能独立回答</button></div>
      <div id="brSaved" role="status" tabindex="-1"></div>
      <details class="brShow"><summary>回看原判断与解析</summary><p>${esc(q.claim)}</p>${explanation(o.root,false)}${bridges(o.root)}</details>
     </div>
     ${old?.typed?`<details class="brOld"><summary>上次自评稿件 · ${esc(old.day)}</summary><p>${esc(old.typed)}</p></details>`:''}</section>
     ${shift(o,k)}</div>${aside(o,k)}</div>`
 }
 function bindApply(host){
  const {id,scope}=host.dataset,o=lookup.get(id);
  const input=$('#brWriting'),show=$('#brSelf'),msg=$('#brMessage'),saved=$('#brSaved'),checks=$$('[data-br-self]',host);
  const enable=()=>{for(const b of checks)b.disabled=false;msg.textContent='';saved.innerHTML=''};
  db.pmHLast=id;save();
  input.oninput=()=>{
   const s=input.value;if(s.trim())db.drafts[id]=s;else delete db.drafts[id];
   save();$('#brCount').textContent=s.trim().length+' 字　·　已保存到本机';enable()
  };
  const check=$('#brCheck');check.onclick=()=>{
   show.hidden=!show.hidden;check.textContent=show.hidden?'对照参考作答':'收起参考作答';check.setAttribute('aria-expanded',String(!show.hidden))
  };
  check.setAttribute('aria-expanded','false');check.setAttribute('aria-controls','brSelf');
  for(const b of checks)b.onclick=()=>{
   if(!input.value.trim()){msg.textContent='先写下你的回答，再对照自评。';input.focus();return}
   if(b.disabled||show.hidden)return;
   const pass=b.dataset.brSelf==='1',next=grade(o,pass,input.value);
   for(const c of checks)c.disabled=true;
   const n=seq(scope,o,true);
   saved.innerHTML=`<p>已记录自评 · ${pass?'通过':'待订正'}　·　下次复习 ${next}</p><div class="buttons">${n?href(path(n,scope),'下一道追问 · '+n.k,'btn small'):href(base+'/report','本组结束 · 查看记录','minor')}${href(path(o.root,scope),'主问题','minor')}</div>`;
   $('.brWrap>aside').outerHTML=aside(o,scope);$('.brPager').outerHTML=shift(o,scope);shell();saved.focus({preventScroll:true})
  }
 }
function support(f,s,shown){
  const {p}=f,{pane,q}=s;
  if(!q){
   if(pane===4)return `<h2>${shown?'参考要点':'合上书说一遍'}</h2><p>${esc(p.prompt)}</p>${shown?`<p>${esc(p.answer)}</p><p>${esc(p.next)}</p>`:''}
    <div class="buttons">${href(listPath(p.id),'本节练习与记录','btn small')}${href(procPath(f),'本节讲义','minor')}</div>`;
   return `<h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p><p>${esc(p.frame.replaceAll('→',' → '))}</p>
    <p>一共 ${p.qs.length} 题。每题想一想原话能否成立，接着找一条支持判断的记录。在这里作答即可计分。</p>
    <div class="buttons">${href(procPath(f),'本节讲义','btn small')}${href(path(first(f.items),p.id),'只做题','minor')}</div>`
  }
  const o=topic(q.anchor);
  if(pane===1)return task(o,true,p.id);
  return `<div class="brInline"><div class="row between"><h2>${titleLink(o)}</h2>${heart(o.id)}</div>
    <p>${esc(q.setup)}</p><blockquote>${esc(q.claim)}</blockquote>
    ${get(o)&&last(o).valid?`<small>最近记录 · ${esc(last(o).label)}</small>`:''}
    ${explanation(o,false)}${applyPreview(o)}
    <div class="buttons">${href(path(o,p.id),'独立作答','btn small')}${ref(o)}${pdfItem(o,true)}${pmUnit(o.units[0],'教材讲义','minor')}</div></div>`
 }
 function motion(o,frame,shown,still){
  if(o.pane===4)return shown?o.t[1]:o.start;
  if(o.pane===1){
   if(frame>=o.t[2])return Math.max(o.t[2],o.stop-Math.ceil((o.stop-frame)/12)*12);
   const base=shown?o.t[1]:o.start;
   return still?base:base+Math.floor((frame-base)/10)*10
  }
  if(still)return o.stop-1;
  const step=o.pane===0?2:frame-o.start<110?4:10;
  return o.start+Math.floor((frame-o.start)/step)*step
 }
 const atPause=o=>o.pane===1?o.stop/12:o.pane===4?o.t[1]/12:Infinity;
 const skipToAnswer=o=>o.pane===1?o.stop/12:o.pane===4?o.t[1]/12:o.start/12;
 const {bind:bindWatch,player,frameOf,pointOf,trackSrt,ceiling,watchModes}=pmLessonPlayer({
  course:'考纲跟学',rootId:'brPlayer',stem:'c',prefix:'pmH',firstKey:'intro',
  infoText:'每节有普通话开场，逐题配解题图或证据对照。读题、思考和回顾使用静音板书，部分提示为纯文字。原题、追问和换算见本节讲义。',
  art,fmt,atPause,viewName:o=>o.title,segmentNote:o=>o.q?o.pane===1?'读题与找证据':source(o.q)+' · 静音板书':'静音复述',
  back,selectProc,selector,titleOf,procPath,mdBtn,paperPath,resources:f=>pmPDF(book,[[pdf.toc[f.p.id]]],'本节题纸','minor'),
  nOf,viewPath,base,film,support,motion,skipToAnswer,
  keepCard:o=>o.pane===1,installCard:(root,api)=>bindTasks($('#wvCard',root),api)
 });
 function stats(a){
  const graded=a.filter(o=>get(o)&&last(o).valid);
  const total=graded.length,yes=graded.filter(o=>last(o).bits[0]).length,proof=graded.filter(o=>last(o).bits[1]).length;
  return {total,yes,proof,both:passed(graded),onlyClaim:graded.filter(o=>last(o).bits[0]&&!last(o).bits[1]).length,
   onlyProof:graded.filter(o=>last(o).bits[1]&&!last(o).bits[0]).length,neither:graded.filter(o=>!last(o).right).length}
 }
 const groupButtons=(k,a=choose(k))=>`<div class="buttons">
  ${a.length?href(path(writingSet(k)?first(a.map(o=>o.plus)):first(a),k),writingSet(k)?'开始追问':'开始练习','btn small primary'):''}
  ${a.length?href(paperPath(k,writingSet(k)?'apply':'questions'),'选印','btn small'):''}${k==='math'?recalcNav():''}
  ${a.length?mdBtn(k,'导出讲义'):''}</div>`;
 function listRows(k){
  const s=(state.brList||'').trim(),a=choose(k).filter(o=>!s||match(meta(o),s));
  if(!a.length)return empty('当前范围没有匹配项。',s?'<button data-act="brListReset" class="btn" type="button">清除搜索</button>':'<button data-act="brListAll" class="btn" type="button">显示全部考点</button>');
  return `<div class="brFiltered row between"><small>${a.length} 个考点　·　${passed(a)} 个主问题已通过　·　${passed(a.map(o=>o.plus))} 个追问自评通过</small>
   ${s?'<button data-act="brListReset" class="minor" type="button">清除搜索</button>':''}</div>
   ${films.map(f=>{
    const ls=a.filter(o=>o.f===f);
    return ls.length?`<section class="panel brGroup">
     <div class="brGroupTitle"><h2>${href(procPath(f),esc(titleOf(f)),'link')}</h2>${viewBtn(f,'minor')}</div>
     ${ls.map(o=>`<div class="brListRow">
      ${href(path(o,k),topicInfo(o),'brLink')}
      <div class="brActions">${href(path(o,k),'判断 '+badges(o,true),'minor')}${href(path(o.plus,k),'追问 '+badges(o.plus,true),'minor')}${o.retry?recalcRef(o,'再算 '+badges(o.retry,true)):''}
      ${href(play(o),I('circle-play',15)+' '+fmt(o.scene.start/12),'minor','aria-label="播放 '+o.k+'"')}</div></div>`).join('')}
    </section>`:''
   }).join('')}`
 }
 actions.brListReset=()=>{const k=$('#brResults')?.dataset.scope;state.brList='';go(listPath(k))};actions.brListAll=()=>{state.brList='';go(listPath())};
 function list(raw){
  const k=validKey(raw),a=choose(k);
  if(k!==state.brPrev)state.brList='';state.brPrev=k;
  return hd('list','考点索引','每个大纲考点有主问题和追问。可按题号、教材页码、关键词与错因查找。',groupButtons(k,a))+
   `<div class="brWrap stack"><div class="brFilters">${queryBox('brList','搜 T113、关键路径、第 318 页…')}${scope(k,'brScope')}</div>
    <div id="brResults" class="stack" data-scope="${k}">${listRows(k)}</div>
   </div>`
 }
 function report(){
  const c=stats(main),checked=writing.filter(o=>get(o)).length;
  const list=main.filter(o=>miss(o)||miss(o.plus)||due(o)||due(o.plus));
  const group=(k,t,s,a)=>`<div class="brReportRow"><div>${href(listPath(k),esc(t),'link')}<small>${esc(s)}</small></div><div class="buttons"><b>${a}</b>${href(listPath(k),'查题','minor')}${a?href(paperPath(k,writingSet(k)?'apply':'questions'),'选印','minor'):''}</div></div>`;
  return hd('report','复习记录','统计最近一次提交的结果。追问按本人对照自评，草稿和只看答案不计分。','<button type="button" class="btn" id="brLog">'+I('download',16)+' 我的复盘</button>')+
   `<div class="brWrap pmGrid"><div class="stack">
    <section class="panel pmData brReport"><div class="row between"><h2>主问题 · 最近表现</h2><small>已提交 ${c.total} / 271</small></div>
     <div class="brTiles">${[['判断正确',c.yes],['证据正确',c.proof],['两项都对',c.both]].map(([t,x])=>`<div><small>${t}</small><b>${c.total?Math.round(x*100/c.total)+'%':'—'}</b><small>${x} / ${c.total}</small></div>`).join('')}</div>
     <p>判断对、依据错 ${c.onlyClaim} 题。依据对、判断错 ${c.onlyProof} 题。两项都错 ${c.neither} 题。</p>
     ${group('claim','判断有误','检查动作、限制条件和计算前提',choose('claim').length)}
     ${group('proof','证据有误','对照两条记录各自能说明什么',choose('proof').length)}
     ${group('change','追问待订正','已自评 '+checked+' 题',choose('change').length)}
     ${group('due','主问题到期','答错次日复习，答对后按间隔复习',choose('due').length)}
     ${group('again','追问到期','复述并对照自己的理由',choose('again').length)}
     <p>两项都错时，两类错因各计一次。同一天重复答对不会连续提高复习等级。</p></section>
    <section class="panel pmData"><div class="row between"><h2>看图再算</h2>${recalcNav('进入再算','minor')}</div>${mini(drills,'整题通过')}${mathSets.slice(1).map(([key,title])=>href(recalcPath(null,key),esc(title)+'　'+calculations(key).length,'pmPair')).join('')}</section>
    <section class="panel pmData"><h2>按大纲检查</h2>
     ${films.map(f=>{
      const a=f.items,c=stats(a);
      return `<div class="brReportRow"><div>${href(listPath(f.p.id),esc(titleOf(f)),'link')}<small>已答 ${c.total} · 判断对 ${c.yes} · 证据对 ${c.proof} · 追问通过 ${passed(a.map(o=>o.plus))}</small></div>
       <div class="brDone">${meter(c.both,a.length)}<small>${summary(a)}</small></div></div>`
     }).join('')}</section>
   </div><aside class="pmAside stack brRail">
    <section class="panel pmData"><h2>接着复习</h2>${list.length?list.slice(0,15).map(o=>{
     const v=miss(o)||due(o)?o:o.plus;
     return href(path(v,v.kind?miss(v)?'change':'again':miss(v)?'miss':'due'),`<span>${o.k} ${v.kind?'追问':'判断'}</span>${badges(v)}`,'pmPair')
    }).join(''):'<p>暂无错题或到期项目。</p>'}${href(listPath('todo'),'未练习 · '+choose('todo').length,'pmPair')}
     ${href(listPath('draft'),'未提交 · '+choose('draft').length,'pmPair')}${href(listPath('saved'),'已收藏','pmPair')}</section>
    <section class="panel pmData"><h2>区分三类进度</h2><p>主问题看判断和证据，追问靠对照自评。教材掌握情况需要回到相应学习项确认。完整学习记录仅保存在本机浏览器。</p>
     ${href('major/clinic/report','教材辨析成绩','pmPair')}${href('major/syllabus','大纲掌握进度','pmPair')}<button type="button" class="minor" data-act="settings">备份与恢复</button></section>
   </aside></div>`
 }
const modes=[['questions','主问题'],['apply','追问'],['answers','解析与作答']];
 const modeKey=m=>modes.find(a=>a[0]===m)?.[0]||'questions';
 const mdSafe=t=>String(t||'').replace(/\r\n?/g,'\n').replace(/^/gm,'    ');
 function markdown(src,mode='answers',title='一箱鲜桃进校园',links=true){
  const ans=mode==='answers',ap=mode==='apply',out=[],line=(s='')=>out.push(s);
  const jump=(txt,url)=>links?'['+txt+']('+pmPublic+url+')':txt;
  line('# 信息系统项目管理师 · 考纲跟学 · '+title);line();
  line('2023 版考试大纲　·　《信息系统项目管理师教程》第 4 版　·　'+modes.find(a=>a[0]===modeKey(mode))[1]);line();
  line('“一箱鲜桃进校园”为虚构教学项目。每题按各自给出的假设作答。正文中的页码为教程印刷页，大纲第 25、26 项另作补充。法规与标准以教材口径讲解，实务另核现行文本。');line();
  line(ans?'先做判断，再选最能支持判断的记录。答对两步后，改变一个条件再回答追问。参考答案用于学习与复述。':ap?'写下条件变化、推理依据与结论。计算题要给出单位。':'先判断说法能否成立，再选最能支持自己判断的记录。如果不成立，就找能反驳原话的记录。');line();
  if(links){line(jump('视频与练习',base)+'　·　'+jump('大纲对照','major/syllabus')+'　·　'+jump('选印',paperPath()));line()}
  for(const f of films){
   const {p}=f,a=src.map(o=>o.root).filter(o=>o.f===f);
   if(!a.length)continue;
   line('## '+titleOf(f)+' · '+p.title);line();
   if(ans){
    line(p.lead);line();line('**本节线索**　'+p.frame.replaceAll('→',' → '));line();
    if(links){line(jump('从头播放',viewPath(f,'intro'))+'　·　'+jump('本节讲义',procPath(f))+'　·　'+jump('本节练习',listPath(p.id)));line()}
   }
   for(const o of a){
    const {q}=o;
    line('### '+o.k+'　'+(ans?artLabel(q):q.name));line();
    if(ans){
     line('**'+q.name+'**　·　'+source(q)+'　·　主问题 '+fmt(o.scene.start/12)+'　·　解析 '+fmt(o.solution.start/12));line();
     for(const u of o.units)line('- '+jump(unitName(u),pmPath(u))+'　'+u.key);
     line()
    }
    line(q.setup);line();
    if(!ap){
     line('> '+q.claim);line();
     picks(q).forEach((v,i)=>line('- '+letter(i)+'　'+v));line()
    }
    if(ans){
     line('**参考判断**　'+solve(q));line();
     line(q.why.replace('【'+word(q)+'】','**'+word(q)+'**'));line();
     line('选 '+letter(q.place)+' 看「'+q.swap[1]+'」。另一个记录谈的是「'+q.swap[0]+'」。');line();
     line('**讲义提示**　'+q.voice);line()
    }
    if(ap){line('**可查记录**');line();picks(q).forEach((v,i)=>line('- '+letter(i)+'　'+v));line()}
    if(ap||ans){line('**换个条件**　'+q.swap[2]);line()}
    if(ans){
     line('**参考作答**　'+q.swap[3]);line();
     if(o.retry){line('**'+jump('看图再算',recalcPath(o))+'**　'+o.retry.prompt);line();line('推导　'+o.retry.answer);line()}
     if(links){
      line(jump('独立作答',path(o))+'　·　'+jump('看讲解',play(o,true))+'　·　'+jump('回答追问',path(o.plus))+'　·　'+jump('大纲条目',syllabusPath(o))+(q.page?'　·　'+jump('核对第 '+q.page+' 页',pmPageIndex(q.page)):''));
      line()
     }
    }else{
     line(ap?'我的回答　____________________________________________':'判断　□ 成立　□ 不成立　　　记录　□ A　□ B');line();
     line('依据　________________________________________________');line()
    }
   }
   if(ans){line('**合上书再想**　'+p.prompt);line();line('**要点**　'+p.answer);line();line(p.next);line()}
  }
  return out.join('\n')
 }
 function myNotes(){
  const parts=['# 我的考纲跟学复盘　'+dateKey(),'最近一次提交与本地自评。按大纲顺序列出，未练习且未留记录的条目略去。'];
  for(const o of main){
   const rows=[o,o.plus,o.retry].filter(Boolean).filter(x=>get(x)||draft(x)||db.notes[x.id]||star(x));if(!rows.length)continue;
   const {q}=o;
   parts.push('## ['+o.k+'　'+artLabel(q)+']('+pmPublic+path(o)+')　'+source(q),q.setup);
   for(const t of rows){
    const s=get(t),a=db.reviews[t.id],v=db.drafts[t.id];
    if(t.kind===2){
     parts.push('### ['+t.k+' 看图再算]('+pmPublic+recalcPath(t)+')'+(star(t)?'　★':''),t.prompt);
     if(s)parts.push('作答 '+s.attempts+' 次，失误 '+s.wrong+' 次。'+(s.miss?'需订正。':'已通过。')+(a?'复习日 '+a.next:''));
     for(const [label,text]of [['上次作答',a?.typed],['当前草稿',v]])if(text)parts.push(label,mdSafe(parseSteps(t,text).map((value,i)=>t.steps[i][0]+'　'+(value||'未填')).join('\n')));
     if(db.notes[t.id])parts.push('笔记',mdSafe(db.notes[t.id]));
     parts.push('**推导**　'+t.answer);continue
    }
    parts.push('### '+(t.kind?'追问':'判断和证据')+(star(t)?'　★':''),t.kind?q.swap[2]:q.claim);
    if(!t.kind)parts.push(picks(q).map((s,i)=>'- '+letter(i)+'　'+s).join('\n'));
    if(s)parts.push('作答 '+s.attempts+' 次，失误 '+s.wrong+' 次。'+(s.miss?'需订正。':'已通过。')+(a?'复习日 '+a.next:''));
    if(a&&t.kind)parts.push('上次自评的回答',mdSafe(a.typed));
    if(a&&!t.kind&&last(t).valid)parts.push('上次选择　'+verdict(last(t).raw[0]==='1')+' / '+last(t).raw[1]+'　·　'+last(t).label);
    if(!t.kind&&v)parts.push('未交草稿　'+(unpack(v)[0]?verdict(unpack(v)[0]==='1'):'尚未判断')+' / '+(unpack(v)[1]||'尚未选记录'));
    if(t.kind&&v&&a?.typed!==v)parts.push('当前草稿',mdSafe(v));
    if(db.notes[t.id])parts.push('笔记',mdSafe(db.notes[t.id]));
    parts.push('**核对**　'+(t.kind?q.swap[3]:solve(q)+'　'+strip(q.why)))
   }
  }
  return parts.join('\n\n')+'\n'
 }
 
 function paperHTML(a,mode,title){
  const ans=mode==='answers',ap=mode==='apply';
  return `<header><h1>考纲跟学 · ${esc(title)}</h1><p>高项 · 2023 版大纲 · 一箱鲜桃进校园　/　${a.length} 题　/　${modes.find(x=>x[0]===modeKey(mode))[1]}</p></header>`+
   a.map(o=>{
    const {q}=o;
    return `<article class="brPrint"><h2>${o.k}　${esc(ans?artLabel(q):q.name)}</h2>
      <p>${esc(q.setup)}</p>${ap?'':`<p><b>${esc(q.claim)}</b></p>`}${picks(q).map((s,i)=>`<p>${letter(i)}　${esc(s)}</p>`).join('')}
      ${ans?`<p><b>${solve(q)}</b>　·　${source(q)}　·　${why(o)}</p><p>关键　${esc(q.swap[1])}　　次要　${esc(q.swap[0])}</p>
       <p><b>追问</b>　${esc(q.swap[2])}</p><p>${esc(q.swap[3])}</p>${o.retry?`<p><b>看图再算</b>　${esc(o.retry.prompt)}</p><p>${esc(o.retry.answer)}</p>`:''}`:
       `<p>${ap?esc(q.swap[2]):'判断　□ 成立　□ 不成立　　关键记录　□ A　□ B'}</p><div class="atPencil"></div>`}</article>`
   }).join('')
 }
 actions.brExport=k=>{const a=choose(k);if(a.length)download('高项-考纲跟学-'+k+'.md',markdown(a,'answers',label(k)),'text/markdown;charset=utf-8')};
 function paper(raw,requested){
  const k=validKey(raw),mode=modeKey(requested),ans=mode==='answers',ap=mode==='apply',a=choose(k);
  return hd('paper','选印与导出','勾选后直接打印，也可保存带链接的 Markdown，或复制整册 PDF 的对应页码。',printBook())+
   `<section class="panel pmData wvPaper brWrap" id="brPaper" data-range="${k}" data-mode="${mode}">
    <div class="buttons">${scope(k,'brPaperScope')}${modes.map(([id,n])=>href(paperPath(k,id),n,'btn small'+(mode===id?' primary':''),mode===id?'aria-current="page"':'')).join('')}</div>
    ${!a.length?empty('当前范围没有可打印的题目。',href(paperPath(),'全部考点','btn')):
    `<div id="brPrintSummary" class="wvPrintSummary" aria-live="polite"></div>
     <p>网页仅打印勾选的${ans?'解析与追问答案':ap?'追问':'主问题'}。整册 PDF 按页选取，${ans?'附带同页的其他解析。':'题纸含同页的主问题和追问。'}</p>
     <div class="buttons"><button class="btn small primary" id="brPrint">${I('printer',15)} 打印已选</button>
      <button class="btn small" id="brPaperMD">${I('download',15)} 导出 Markdown</button>
      <button type="button" class="minor" id="brCopy">复制 PDF 页码</button><button type="button" class="minor" id="brAll">全选</button><button type="button" class="minor" id="brNone">全不选</button></div>
     <div class="wvPrintList">${a.map(o=>`<label><input type="checkbox" data-br-paper="${o.id}" checked>
      <span><small>${o.k}　·　${o.q.scope}　·　${esc(o.f.p.name)}</small>${esc(ap?o.q.swap[2]:o.q.name)}</span>
      <small>${pg(o,ans)} 页</small></label>`).join('')}</div>`}
   </section>
   <div id="atPrintContent" class="atPrintContent wvPrinted"></div>`
 }
function bindPaper(host){
  const {range,mode}=host.dataset,ans=mode==='answers',opts=$$('[data-br-paper]',host);
  $('#brPaperScope').onchange=e=>go(paperPath(e.target.value,mode));
  if(!opts.length)return;
  const action=$('#brPrint'),copy=$('#brCopy'),md=$('#brPaperMD'),title=label(range);
  const selected=()=>opts.filter(b=>b.checked).map(b=>lookup.get(b.dataset.brPaper));
  const update=()=>{
   const ls=selected(),ranges=ls.map(o=>[pg(o,ans)]),pr=pmRanges(ranges);
   $('#brPrintSummary').innerHTML=ls.length?`<div class="row between"><b>已选 ${ls.length} 道</b>${pmPDF(book,ranges,'打开 PDF · '+pr.pages+' 页','minor')}</div>
    <label>PDF 页码<input id="brRange" readonly value="${pr.range}"></label>`:'<p>请勾选要打印的题目。</p>';
   for(const b of [action,copy,md])b.disabled=!ls.length
  };
  for(const b of opts)b.onchange=update;
  $('#brAll').onclick=()=>{for(const b of opts)b.checked=true;update()};
  $('#brNone').onclick=()=>{for(const b of opts)b.checked=false;update()};
  update();
  md.onclick=()=>download('高项-考纲跟学-'+range+'-'+mode+'.md',markdown(selected(),mode,title),'text/markdown;charset=utf-8');
  copy.onclick=async()=>{
   const input=$('#brRange');if(!input)return;
   try{await navigator.clipboard.writeText(input.value);toast('已复制所选页码。')}
   catch{input.focus();input.select();toast('已选中页码，请复制。')}
  };
  const print=$('#atPrintContent');
  const clear=()=>{print.innerHTML='';document.body.classList.remove('atPrint')};
  window.addEventListener('afterprint',clear);cleanups.push(()=>{window.removeEventListener('afterprint',clear);clear()});
  action.onclick=()=>{
   print.innerHTML=paperHTML(selected(),mode,title);document.body.classList.add('atPrint');
   try{window.print()}catch{clear();toast('此浏览器暂不支持打印，可使用 PDF 或 Markdown。')}
  }
 }
const chapter=(n,cls='pmPair')=>{
  const f=nOf(n);
  return f?href(procPath(f),'考纲跟学 · '+f.items.length+' 题',cls):''
 };
 const forUnit=u=>{
  const o=byCode.get(u.code);
  return o?href(path(o),'跟学 · '+titleLink(o),'pmPair')+href(play(o),I('circle-play',15)+' 判断与证据 · '+fmt(o.scene.start/12),'pmPair'):u.exercise?chapter(u.chapter):''
 };
 function syllabus(x){
  const o=byScope.get(x.scope);if(!o)return '';
  return `<div class="brScopeLine">${href(path(o),`<span>${I('list-tree',16)} 跟学 · ${titleLink(o)}</span>${badges(o)}`,'pmPair brScope')}${href(play(o),I('circle-play',15)+' '+fmt(o.scene.start/12),'minor')}${href(path(o.plus),'追问','minor')}</div>`
 }
 function page(n){
  const a=byPage.get(+n);if(!a)return '';
  return `<section class="panel pmData"><div class="row between"><h2>考纲跟学</h2>${href(procPath(a[0].f),'本节讲义','minor')}</div>
   ${a.map(o=>`<div class="atPageRow">${href(path(o),titleLink(o),'link')}<div class="buttons">${href(play(o),I('circle-play',15)+fmt(o.scene.start/12),'minor')}${href(path(o.plus),'换个条件','minor')}${pdfItem(o,true)}</div></div>`).join('')}</section>`
 }
 const dayKey=(n,d)=>'d'+n+'_'+d.day;
 function daily(n,d){
  const a=day(n,d);if(!a.length)return '';
  return href(listPath(dayKey(n,d)),`<span>${I('list-tree',16)} 加练　考纲跟学 · ${a.length} 个考点</span><small>通过 ${summary(a)} 题</small>`,'pmPair')
 }
 function dailyMD(n,d){
  const a=day(n,d),k=dayKey(n,d);
  return a.length?'\n- 考纲跟学　['+a.length+' 个考点]('+pmPublic+listPath(k)+')　[主问题]('+pmPublic+path(a[0],k)+')　[追问]('+pmPublic+path(a[0].plus,k)+')　[选印]('+pmPublic+paperPath(k)+')':''
 }
 function include(add){
  for(const [k,t] of refs)add('pm',base+(k?'/'+k:''),'高项专题','考纲跟学 · '+t,'鲜桃 一箱鲜桃进校园 271 个考点');
  add('pm',recalcPath(),'考纲跟学','看图再算','大纲 图解与计算 45 题 80 项');
  for(const t of drills)add('pm',recalcPath(t),'看图再算',t.title,[t.q.topic,t.prompt,t.q.setup,t.answer,local.data.pm?.notes?.[t.id]].join(' '));
  for(const f of films)add('pm',procPath(f),'考纲跟学',titleOf(f),[f.p.title,f.p.frame,f.p.lead,f.p.prompt].join(' '));
  for(const o of main){
   add('pm',path(o),'判断与证据',o.k+'　'+o.q.name,[o.q.topic,o.q.scope,o.q.setup,o.q.claim,o.q.why,o.q.red,o.q.proof,source(o.q),local.data.pm?.notes?.[o.id]].join(' '));
   add('pm',path(o.plus),'跟学追问',o.k+'　'+o.q.swap[2],[o.q.topic,o.q.scope,...o.q.swap,local.data.pm?.notes?.[o.plus.id]].join(' '))
  }
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  if(lookup.has(data.pmHLast))d.pmHLast=data.pmHLast;
  if(film(data.pmHWatch))d.pmHWatch=data.pmHWatch;
  if(pmSpeeds.includes(data.pmHPace))d.pmHPace=data.pmHPace;
  if(watchModes.some(([k])=>k===data.pmHMode))d.pmHMode=data.pmHMode;
  d.pmHMute=data.pmHMute===true;d.pmHNoSub=data.pmHNoSub===true;d.pmHAuto=data.pmHAuto===true;
  for(const f of films){
   const v=data.pmHAt?.[f.p.id];if(Number.isFinite(v)&&v>=0&&v<f.seconds)d.pmHAt[f.p.id]=v
  }
 }
 function search(k){
  if(k==='brQuery'&&$('#brCatalog')){$('#brCatalog').innerHTML=catalog();return true}
  const a=$('#brResults');
  if(k==='brList'&&a){a.innerHTML=listRows(a.dataset.scope);return true}
  return false
 }
 function view(p,x,y){
  if(p==='recalc')return topic(x)?.retry?recalc(topic(x).retry,y):calcIndex(x);
  if(film(p))return course(film(p));
  if(topic(p))return exercise(topic(p),x);
  if(p==='apply'&&topic(x))return apply(topic(x).plus,y);
  if(p==='list')return list(x);
  if(p==='watch'&&film(x))return player(film(x),y);
  if(p==='report')return report();
  if(p==='paper')return paper(x,y);
  return home()
 }
 function bind(){
  if($('#brFilter'))$('#brFilter').onchange=e=>{state.brFilter=e.target.value;search('brQuery')};
  if($('#brCourse'))$('#brCourse').onchange=e=>go(procPath(film(e.target.value)));
  if($('#brScope'))$('#brScope').onchange=e=>go(listPath(e.target.value));
  if($('#brExercise'))bindTasks($('#brExercise'));
  if($('#brApply'))bindApply($('#brApply'));
  if($('#brCalc'))bindCalc($('#brCalc'));
  if($('#brPaper'))bindPaper($('#brPaper'));
  if($('#brLog'))$('#brLog').onclick=()=>download('高项-考纲跟学-我的复盘.md',myNotes(),'text/markdown;charset=utf-8');
  for(const btn of $$('[data-br-jump]'))btn.onclick=()=>{
   const a=$('#br-'+btn.dataset.brJump);
   a.focus({preventScroll:true});a.scrollIntoView({block:'start'})
  };
  bindWatch();
  const current=$('.brNav .active');if(current){const n=current.closest('nav');n.scrollLeft=Math.max(0,current.offsetLeft-n.offsetLeft-20)}
 }
 return {base,book,films,film,nOf,totalTime,voiceTime,story:'一箱鲜桃进校园',all,main,writing,lookup,byScope,byCode,byPage,byKey,topic,titleOf,drills,mathSets,recalcMark,recalcPath,parseSteps,calculations,
  procPath,viewPath,path,listPath,paperPath,play,syllabusPath,day,choose,filters,first,mark,grade,last,stats,unpack,progress,pg,groups:opts,
  view,bind,search,banner,include,recover,chapter,forUnit,syllabus,page,daily,dailyMD,modes,
  ceiling,frameOf,pointOf,trackSrt,watchModes,motion,atPause,skipToAnswer,art,markdown,myNotes,paperHTML}
})();
