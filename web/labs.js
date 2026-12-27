'use strict';
// 第四版教材计算。例题和变式共用求解器，页面与离线讲义取同一组计算结果。
const pmLabKit=(()=>{
 const L=[];
 const add=(key,title,blurb,code,icon,sets,solve,group=1)=>{
  const module={key,title,blurb,code,icon,sets,solve,group};
  L.push(module);
  for(const item of sets){
   item.module=key;item.code||=code;
   if(!item.id)item.id='e'+item.ex;
   if(!item.source)item.source=item.ex?'例 21-'+item.ex:'原创变式';
  }
 };
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const tidy=(n,d=4)=>Number.isFinite(n)?String(Number(n.toFixed(d))).replace('-','−'):'—';
 const human=(n,d=4)=>typeof n==='number'?tidy(n,d):n==null?'—':String(n);
 const eps=1e-8,eq=(a,b)=>a===b||Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<eps;
 const by=(a,b)=>a-b;
 const indexes=(a,v)=>seq(a.length).filter(i=>eq(a[i],v));
 const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
 const lows=a=>Math.min(...a),highs=a=>Math.max(...a);
 const transpose=m=>m[0].map((_,j)=>m.map(row=>row[j]));
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const join=(a,sep='、',d=4)=>a.map(x=>human(x,d)).join(sep);
 const pair=(a,b)=>tidy(a)+' ÷ '+tidy(b);
 const pct=x=>tidy(x*100,3)+'%';
 const group=(n,ss='')=>ss+tidy(n);
 const err=(ok,note)=>{if(!ok)throw new RangeError(note)};
 const field=(name,value,min=0,max=100000,unit='',step='any')=>({name,value,min,max,unit,step});
 const int=(name,value,min=0,max=10000,unit='')=>field(name,value,min,max,unit,1);
 const params=(names,values,unit='万元')=>names.map((t,i)=>field(t,values[i],0,100000,unit));
 const dim=(m,rows,cols,heading='参数',min=0,max=10000,step=1)=>({heading,m,rows,cols,min,max,step});
 const dims=(k,names)=>names||seq(k).map(x=>'第 '+(x+1)+' 项');
 const numeric=(r,c)=>'r'+r+'c'+c;
 const metric=(t,v,u='',digits=2,note='')=>({t,v,u,digits,note});
 const point=(title,body,...parts)=>({title,body,parts});
 const msg=(title,explain,answers,steps,trap='',raw={})=>({title,explain,answers,steps,trap,raw});
 const table=(head,rows,title='',mark=[])=>({head,rows,title,mark});
 const readout=(m,rows,cols,title,pick=[],label='')=>table([label||'位置',...cols],m.map((r,i)=>[rows[i],...r]),title,pick.map(([i,j])=>[i,j+1]));
 const str=(a,b)=>eq(a,b)?'相等':a<b?'小于':'大于';
 const dotline=(a,b,d=4)=>a.map((v,i)=>'('+tidy(v)+') × '+tidy(b[i],d)).join(' ＋ ');
 const graph=(title,svg,view='0 0 640 320')=>({fig:title,svg,view});
 const bar=(title,data,unit='')=>({title,data,unit});
 const fstd=(p,m='')=>({title:p,help:m});
 const price='万元';
 const cp='第 21 章练习 ';
 const ex=(n,title,page,ask,misc={})=>({ex:n,title,page,ask,...misc});
 const variant=(id,title,page,ask,extra={})=>({id,title,page,ask,...extra});
 const at=(s,h)=>({source:s,casePair:h});
 const def=(d,v)=>d===undefined?v:d;
 const answer=(x,u='',d=2)=>tidy(x,d)+u;
 function pmEvm(s,a){
  const [cost,res,mr,pv,ev,ac,remaining,old,month,move]=a;
  const bac=cost+res,budget=bac+mr,rest=bac-ev;
  err(bac>0,'成本基准应为正数。请补上工作预算或应急储备。');
  err(bac>=pv&&bac>=ev,'本题用同一基准衡量工作量。PV、EV 均应不大于 BAC。');
  err(old<=pv,'上月底累计 PV 应不大于本月底。');
  err(move<=mr,'转入的管理储备不能超过可用余额。');
  const cv=ev-ac,sv=ev-pv,cpi=ac>0?ev/ac:null,spi=pv>0?ev/pv:null;
  const atEnd=rest<=1e-10;
  const earns=old<=ev&&ev<=pv&&pv>old;
  const es=earns?month-1+(ev-old)/(pv-old):null;
  const time=earns?es-month:null;
  const diag=(x,low,hi,same)=>eq(x,0)?same:x<0?low:hi;
  const desc=diag(cv,'成本超支','成本节约','成本持平')+'，'+diag(sv,'进度落后','进度提前','进度与计划一致');
  const eac=[ac+rest,cpi>0?bac/cpi:null,cpi>0&&spi>0?ac+rest/(cpi*spi):null,ac+remaining];
  const tcpi=t=>rest>1e-10&&t-ac>1e-10?rest/(t-ac):null;
  const ans=[metric('BAC',bac,price),metric('CV',cv,price),metric('SV',sv,price),metric('CPI',cpi,'',3),metric('SPI',spi,'',3),metric('EAC · 成本效率延续',eac[1],price),metric('ES',es,'月'),metric('TCPI · 原目标',tcpi(bac),'',3)];
  const line=(x,d)=>(x==null?'暂不适用':tidy(x,d));
  return msg(desc,'比较同一状态日累计数。用 EV 同时对照成本和进度，预测时另选效率假设。',ans,[
   point('分开成本基准和总预算','工作预算 '+tidy(cost)+' 加应急储备 '+tidy(res)+'，得到 BAC '+tidy(bac)+' 万元。再加管理储备 '+tidy(mr)+'，项目总预算为 '+tidy(budget)+' 万元。授权转入 '+tidy(move)+' 万元后，基准为 '+tidy(bac+move)+' 万元，管理储备余 '+tidy(mr-move)+' 万元，总预算保持不变。下面按转入前的数据计算。',bar('储备口径',[['工作预算',cost],['成本基准',bac],['总预算',budget]],price)),
   point('列两个差值、两个比值','实际支出'+(eq(ac,pv)?'与计划价值相同':'比计划价值更'+(ac>pv?'高':'低')+' '+tidy(Math.abs(ac-pv))+' 万元')+'。衡量成本时只比较做完的工作值多少、实际花了多少。'+(ac===0||pv===0?'下表的横线表示分母为零，不能由此判断效率。':''),bar('状态日的三个累计量',[['计划 PV',pv],['挣值 EV',ev],['实际 AC',ac]],price),table(['指标','公式','代入','结果'],[['CV','EV − AC',tidy(ev)+' − '+tidy(ac),tidy(cv)+' 万元'],['SV','EV − PV',tidy(ev)+' − '+tidy(pv),tidy(sv)+' 万元'],['CPI','EV / AC',pair(ev,ac),line(cpi,4)],['SPI','EV / PV',pair(ev,pv),line(spi,4)]])),
   point('同一组数据，四种预测','剩余工作的预算价值 BAC − EV 为 '+tidy(rest)+' 万元。完工尚需估算 ETC＝EAC−AC，完工偏差 VAC＝BAC−EAC。每行都用未舍入的指数计算。'+(atEnd?'工作量已全部挣得，仍要单独核对未付费用。':''),table(['假设','EAC 算式','EAC','ETC','VAC','TCPI（新目标）'],eac.map((v,i)=>[['按预算单价','CPI 延续','CPI 与 SPI 同时影响','自下而上重估'][i],['AC＋BAC−EV','BAC÷CPI','AC＋(BAC−EV)÷(CPI×SPI)','AC＋重估 ETC'][i],line(v,3),v==null?'—':tidy(v-ac,3),v==null?'—':tidy(bac-v,3),v==null?'—':line(tcpi(v),4)]),'金额单位为万元。最后一列假定该行预测已获认可。')),
   point('坚持原目标，剩下每元钱要挣多少','TCPI＝(BAC−EV)÷(目标总成本−AC)。'+(atEnd?'已无剩余工作，TCPI 不再适用。':bac-ac<=eps?'原预算余额不为正，仍有工作待完成。应核查资金和目标，不能解释成负效率。':'若坚持 BAC，需 '+pair(rest,bac-ac)+'＝'+line(tcpi(bac),4)+'。'+(cpi>0?'所需效率'+str(tcpi(bac),cpi)+'当前 CPI。':'当前缺少可比的正成本效率。'))),
   point('把进度换算成时间',earns?'以本月计划价值均匀增加为前提，ES＝'+(month-1)+'＋('+tidy(ev)+'−'+tidy(old)+')÷('+tidy(pv)+'−'+tidy(old)+')＝'+line(es,4)+' 月。时间偏差 ES−AT＝'+line(time,4)+' 月，SPI(t)＝'+line(es/month,4)+'。':'已知的两个 PV 端点没有形成包含 EV 的递增区间。需要更早或更晚的计划曲线，不能用这两点外推。')
  ],'SV 的单位是钱。把它换算成天数或月份，还需要计划价值随时间变化的数据。',{bac,budget,cv,sv,cpi,spi,es,time,eac,tcpi:tcpi(bac)})
 }
 function evmItem(id,title,vals,src,go){
  return variant(id,title,350,'先算原基准和状态日绩效，再比较四种完工预测。最后将管理储备转入单独分析。',{
   ...at(src,go),end:355,fields:[...params(['工作预算','应急储备','管理储备','本月末 PV','本月末 EV','本月末 AC','重估 ETC','上月末 PV'],vals.slice(0,8)),int('状态月',vals[8],2,120,'月'),field('随后获批转入',vals[9],0,100000,'万元')],
   hint:'用 EV 开头，成本看 AC，进度看 PV。ES 只在给定的两个月末之间做线性插值。',note:'金额均为累计口径或总额。重估 ETC 为便于比较另设。月内计划价值假定均匀增加。'
  })
 }
 add('evm','挣值、挣得进度与完工预测','从储备到 CV、SV、CPI、SPI，再选 EAC 和 TCPI。','11.6.2','chart-no-axes-combined',[
  evmItem('case','设备巡检平台',[90,10,8,60,48,54,58,40,4,2],'第 11 章原创案例',[11,2]),
  evmItem('forecast','一次性偏差还是持续超支',[185,15,16,100,80,100,136,65,5,0],'11.6.2 讲义拓展'),
  evmItem('ahead','进度提前却超支',[144,6,10,70,84,96,68,48,4,4],'原创变式'),
  evmItem('exhaust','原预算已用尽',[190,10,12,176,168,200,46,153,8,5],'原创变式')
 ],pmEvm,0);
const annual=(n,value)=>field(n,value,0,1000,'%');
 const rate=annual('折现率',10);
 function investLab(s,fields,m){
  const p=s.id;
  if(p==='e2'){
   const [a,b,c,sales,total,interest,threshold]=fields;
   const capital=a+b+c,profit=sales-total,ebit=profit+interest;
   err(capital>0,'至少需要一笔正投资。');err(interest<=total,'题设利息包含在总成本中，利息不应超过总成本。');
   const roi=100*ebit/capital;
   return msg('总投资收益率 '+tidy(roi)+'%，'+(roi>=threshold?'达到':'低于')+'基准','先确认总成本有没有扣过利息，再用息税前利润除以总投资。',[metric('投资总额',capital,price),metric('EBIT',ebit,price),metric('ROI',roi,'%')],[
    point('累计全部建设投资',join([a,b,c],' ＋ ')+' ＝ '+tidy(capital)+' 万元。不折现，也不用达产年的在账资产代替投入总额。'),
    point('还原利息之前的利润','营业收入减总成本得 '+tidy(profit)+' 万元。成本已含利息，故 EBIT＝'+tidy(profit)+'＋'+tidy(interest)+'＝'+tidy(ebit)+' 万元。'),
    point('与基准收益率比较',pair(ebit,capital)+' × 100%＝'+tidy(roi,4)+'%，'+str(roi,threshold)+'基准 '+tidy(threshold)+'%。')],'题中采用达产年 EBIT。年利润波动明显时，应先明确能否用正常年或生产期年均口径。',{capital,ebit,roi})
  }
  if(p==='e5'){
   const [ir,years]=fields,r=ir/100;
   const f=seq(years).map(t=>1/(1+r)**(t+1)),factor=sum(f),pc=m.map(([invest,op])=>invest+op*factor);
   const pick=indexes(pc,lows(pc)).map(i=>s.matrix.rows[i]).join('、');
   return msg('费用现值最小的方案为 '+pick,'前提是服务能力、产出、风险和寿命等可比。这里只比较支出的现值。',pc.map((v,i)=>metric('PC · '+s.matrix.rows[i],v,price)),[
    point('先分清年初与年末','期初投入不折现，运营费每年末支付。年金现值系数＝'+(r===0?'折现率为零时的期数':'[1−(1＋i)⁻ⁿ] ÷ i')+'＝'+tidy(factor,7)+'。'),
    point('合计费用现值','PC＝期初投资＋每年运营费 × 年金现值系数。',table(['方案','期初投入','年运营费','运营费现值','总费用现值'],m.map(([a,b],i)=>[s.matrix.rows[i],a,b,b*factor,pc[i]]),'单位为万元',indexes(pc,lows(pc)).map(i=>[i,4])),bar('费用现值对比',pc.map((v,i)=>[s.matrix.rows[i],v]),price)),
    point('逐年复核','从第 1 年开始折现。保留中间精度，最后再舍入。',table(['年末','折现系数',...s.matrix.rows],f.map((v,i)=>[i+1,tidy(v,7),...m.map(row=>v*row[1])]),'当年运营费用的现值'))
   ],'费用现值低只能说明在这些可比方案中花得少，不能单独证明项目值得投资。',{pc,factor})
  }
  if(p==='e4'){
   const i=fields[0]/100,rows=s.matrix.rows;
   err(m.every(x=>x[0]<0),'NPVR 算例要求期初值为负，代表投资支出。');
   err(m.every(x=>x.slice(1).every(v=>v>=0)),'本算例只在期初投资，其余各期按非负净流入填写。');
   const npv=m.map(c=>pmNpv(c,i)),npvr=npv.map((v,j)=>v/-m[j][0]),best=a=>indexes(a,highs(a)).map(j=>rows[j]).join('、');
   return msg('总增值以 '+best(npv)+' 领先，单位投入增值以 '+best(npvr)+' 领先','金额和比率服务于不同的决策问题。'+(highs(npv)<0?'两方案的净现值均为负，允许放弃时不宜据排名硬选。':''),npv.map((v,j)=>metric(rows[j]+' · NPV',v,price)).concat(npvr.map((v,j)=>metric(rows[j]+' · NPVR',v*100,'%',3))),[
    point('将两组现金流折到今天','各年净额除以 (1＋i) 的相应次方，期初按 1 计。',table(['年末','折现系数',...rows],s.matrix.cols.map((_,j)=>[j,tidy((1+i)**(-j),7),...m.map(a=>a[j]/(1+i)**j)]),'每年折现净额，万元')),
    point('对照 NPV 与 NPVR','净现值率＝净现值÷各期投资折现之和。本题全部投资发生在第 0 期。',table(['方案','投资现值','NPV','NPVR'],rows.map((r,j)=>[r,-m[j][0],npv[j],pct(npvr[j])]))),
    point('说清选择依据','风险与寿命可比、互斥且资金允许时，以增加的总价值为目标，优先比较 NPV。NPVR 为资金效率的辅助指标。寿命不同，应另作共同年限或等额年金比较。')
   ],'若有分期投资，不能简单把第一笔投入当成全部投资现值。',{npv,npvr})
  }
  if(p==='q1'){
   const best=highs(fields),names=indexes(fields,best).map(i=>'甲乙丙'[i]).join('、');
   return msg('优先安排'+names,'假设初始投资相等、回收期相同且需排出优先顺序。',[metric('最高净现值',best,price)],[
    point('先对齐口径','各项目现金流都按相同标准折到同一时点，才可以直接比较净现值。',bar('净现值',fields.map((v,i)=>['甲乙丙'[i],v]),price)),
    point('排序不等于排除其他项目','最高值为 '+tidy(best)+' 万元。'+(best<0?'所有项目净现值都为负，若可放弃需考虑不投资。':'题设为独立项目。若资金和资源都充足，还可以分别决定是否接受。'))
   ],'题目问优先次序，区别于必须且只能投一个。',{best})
  }
  if(p==='q3'){
   const [price,freight,install,units,income]=fields;
   const purchase=price+freight+install,annual=units*income;
   err(annual>0&&purchase>0,'初始投入、年净收入均应为正。');
   const years=purchase/annual;
   return msg('静态回收期约 '+tidy(years)+' 年','从设备购买方的角度计算净投入。',[metric('初始投资',purchase,'元'),metric('年净收入',annual,'元'),metric('回收期',years,'年')],[
    point('加总使设备投入使用的成本',join([price,freight,install],' ＋ ')+' ＝ '+tidy(purchase)+' 元。'),
    point('从件数算每年收入',tidy(units)+' × '+tidy(income)+'＝'+tidy(annual)+' 元。'),
    point('年净收入相同，直接相除',pair(purchase,annual)+'≈'+tidy(years)+' 年。')
   ],'制造成本属于卖方，不能和采购价重复相加。',{years})
  }
  const dynamic=p!=='e1',ir=dynamic?fields[0]/100:0,threshold=dynamic?fields[1]:fields[0];
  let cash=m?.[0];
  if(p==='e3'){
   const [,initial,income,spend,extra]=fields;
   cash=[-initial,...seq(5).map(j=>income-spend-(j===2?extra:0))]
  }
  if(p==='case'){
   const [,initial,y1,y2]=fields;cash=[-initial,y1,y2]
  }
  err(cash[0]<0,'第 0 期应为负值，表示项目需要初始投资。');
  const pv=cash.map((v,j)=>v/(1+ir)**j);
  let total=0,plain=0;
  const cumulative=pv.map(v=>total+=v),raw=cash.map(v=>plain+=v);
  const k=cumulative.findIndex(v=>v>=-1e-9),end=cumulative.at(-1);
  const pay=k>0?k-1-cumulative[k-1]/pv[k]:null;
  const name=(dynamic?'动态':'静态')+'回收期',unit=price;
  const recovery=pay==null?'计算期内未收回投资':name+'约 '+tidy(pay,3)+' 年';
  const rule=pay==null?'未在观察期内完成回收。':(k-1)+' ＋ '+pair(-cumulative[k-1],pv[k])+' ≈ '+tidy(pay,4)+' 年。若现金只能在年末取得，则第 '+k+' 年末才回收。';
  const flows=table(['期末','净现金流','静态累计',...(dynamic?['折现系数','折现值','现值累计']:[])],cash.map((c,j)=>[j,c,raw[j],...(dynamic?[tidy((1+ir)**(-j),7),pv[j],cumulative[j]]:[])]),'金额为万元。高亮首个累计不再为负的时点。',k>0?[[k,dynamic?5:2]]:[]);
  const npvTask=p==='e3'||p==='case';
  const notes=dynamic?'按 '+pct(ir)+' 折到期初。':'不考虑利息。';
  return msg(npvTask?'净现值 '+tidy(end)+' 万元':recovery,npvTask?(end>=-eps?'达到基准收益率。':'未达到基准收益率。'):(pay==null?'未在给定期限内收回。':(pay<=threshold+eps?'满足':'未满足')+'基准回收期 '+tidy(threshold)+' 年。'),[...(dynamic?[metric('NPV',end,unit)]:[]),metric(name,pay,'年'),metric('首个回收年末',k>0?k:null,'年',0)],[
   point('列净流量',p==='e3'?'经营净额＝'+tidy(fields[2])+'−'+tidy(fields[3])+'。第 3 年还要扣除 '+tidy(fields[4])+' 万元，故该年净额为 '+tidy(cash[3])+' 万元。':'第 0 期是投入时点。第 1 年末以后的现金流按年份排列，空转期间也要保留零。'),
   point(dynamic?'逐笔折现与累计':'逐年累计',notes+(dynamic?'第 t 年金额除以 (1＋i)ᵗ，折现值累计到期末得 NPV＝'+tidy(end)+' 万元。':'每期加入上一期累计净额，观察符号变化。'),flows,bar('累计'+(dynamic?'折现值':'净流量'),cumulative.map((v,t)=>['第 '+t+' 期',v]),unit)),
   point('找第一次转正或归零的区间',rule+(k>0&&cumulative.slice(k+1).some(x=>x<-eps)?' 其后累计值又转为负，回收期不能单独用于取舍。':''))
  ],(p==='e3'&&fields.every((x,i)=>x===s.fields[i].value)?'教材第 613 页因逐年近似写作 44.4 万元。用完整折现系数计算约为 44.47 万元。':'')+'回收期只取首次回收的时点，忽略以后的现金流。逐年取整与使用全精度计算可能略有差异。',{cash,pv,cumulative,npv:end,pay})
 }
 const Mflow=(cash)=>dim([cash],['净额'],seq(cash.length).map(j=>j+' 年'),'净现金流量 · 万元',-100000,100000,'any');
 add('finance','投资评价与现金流','用回收期、利润、净现值和费用现值回答不同的问题。','21.1.2','calculator',[
  ex(1,'静态回收期',610,'以年内均匀回收估算，项目能否在基准期内收回投资？',{end:611,fields:[field('基准回收期',5,0,100,'年')],matrix:Mflow([-900,200,300,400,400,400,400]),hint:'从第 0 期开始累加，第一次到 0 就算回收。'}),
  ex(2,'总投资收益率',611,'用第 5 年达产时的数据，计算总投资收益率并与基准比较。',{end:612,fields:[...params(['期初投资','第 1 年投资','第 2 年投资','营业收入','含利息总成本','其中利息'],[180,240,80,500,350,50]),annual('基准收益率',15)],hint:'息税前利润要把已扣过的利息加回。'}),
  ex(3,'第 3 年有追加投资',612,'计算 5 年期项目的净现值。残值为零，追加投入发生在第 3 年末。',{end:613,fields:[rate,...params(['期初投入','年收入','年经营成本','第 3 年追加投资'],[2995,1500,500,1000])],hint:'第 3 年的收入与支出要合并。保留中间精度。',note:'教材逐年取近似值。这里保留完整折现系数，末尾统一取舍。'}),
  ex(4,'总增值和资金效率',613,'项目期限、风险相当且资金充足。按 NPV 和 NPVR 排名，选择互斥方案。',{end:614,fields:[rate],matrix:dim([[-2000,600,1000,1000,1000,1000],[-3000,500,1500,1500,1500,1500]],['A','B'],seq(6).map(t=>t+' 年'),'净现金流量 · 万元',-100000,100000,'any'),hint:'净现值率的分母是投资现值。这里仅在期初投资。'}),
  ex(5,'费用现值',614,'三个方案提供的效益一样，均在第 1 年初投入。各年末另付相同运营费，如何优选？',{end:615,fields:[rate,int('服务年限',10,1,50,'年')],matrix:dim([[200,80],[300,50],[500,20]],['A','B','C'],['期初投入','年运营费'],'费用 · 万元',0,100000,'any'),hint:'比较各方案总支出的现值，越小越好。'}),
  ex(6,'动态回收期',615,'建设初期没有现金流入。按折现后的金额，计算回收期并判断是否满足基准。',{end:616,fields:[rate,field('基准回收期',9,0,100,'年')],matrix:Mflow([-6000,0,0,800,1200,1600,2000,2000,2000,2000]),hint:'前两年金额为零，仍计入经过的年数。'}),
  variant('q1','独立项目优先次序',639,'初始投入与回收期相同，按净现值判断哪个独立项目应优先安排。',{source:cp+1,code:'21.3',fields:params(['甲 NPV','乙 NPV','丙 NPV'],[12,15,18]).map(t=>({...t,min:-100000})),hint:'先看是否要求做优先排序。'}),
  variant('q3','设备静态回收期',639,'设备制造成本为 6000 元，买方另有运费和安装费。每件净收入固定，多久可回收？',{source:cp+3,code:'21.3',fields:[...params(['采购价','运费','安装费'],[8000,200,200],'元'),int('年产量',20000,1,1000000,'件'),field('每件净收入',.2,0,100000,'元')],hint:'看清从买方还是制造商的立场计算。'}),
  variant('case','两笔回款的现值',610,'当期购买设备，未来两年末收款。求 NPV 和动态回收期。',{...at('第 21 章原创案例',[21,1]),fields:[rate,...params(['初始投资','首年净回款','次年净回款'],[90,55,55])],hint:'将第二笔回款折现两期，第二年内用剩余缺口插值。'})
 ],investLab);
function combos(n,k,at=0){
  if(!k)return [[]];
  const out=[];
  for(let i=at;i<=n-k;i++)for(const tail of combos(n,k-1,i+1))out.push([i,...tail]);
  return out
 }
 function independent(m,d){
  const n=d.length,a=m.map((r,i)=>r.concat(d[i]));
  for(let j=0;j<n;j++){
   let p=j;for(let i=j+1;i<n;i++)if(Math.abs(a[i][j])>Math.abs(a[p][j]))p=i;
   if(Math.abs(a[p][j])<1e-11)return;
   [a[j],a[p]]=[a[p],a[j]];
   const pivot=a[j][j];for(let k=j;k<=n;k++)a[j][k]/=pivot;
   for(let i=0;i<n;i++)if(i!==j){
    const f=a[i][j];for(let k=j;k<=n;k++)a[i][k]-=f*a[j][k]
   }
  }
  return a.map(r=>Math.abs(r[n])<1e-9?0:r[n])
 }
 function vertices(A,b,c){
  const n=c.length;
  const signs=seq(n).map(i=>seq(n).map(j=>i===j?-1:0));
  const constraints=A.concat(signs),rhs=b.concat(seq(n).map(()=>0));
  const found=[];
  for(const list of combos(constraints.length,n)){
   const x=independent(list.map(i=>constraints[i]),list.map(i=>rhs[i]));
   if(x&&x.every(Number.isFinite)&&constraints.every((r,k)=>dot(x,r)<=rhs[k]+1e-7)&&!found.some(p=>p.x.every((v,j)=>eq(v,x[j])))){
    found.push({x,z:dot(x,c),tight:seq(A.length).filter(i=>eq(dot(x,A[i]),b[i]))})
   }
  }
  return found.sort((a,b)=>b.z-a.z)
 }
 function polyFig(points,w,v){
  const xmax=Math.max(1,...points.map(a=>a.x[0])),ymax=Math.max(1,...points.map(a=>a.x[1]));
  const center=[avg(points.map(p=>p.x[0])),avg(points.map(p=>p.x[1]))];
  const angle=p=>Math.atan2(p.x[1]-center[1],p.x[0]-center[0]);
  const pts=points.slice().sort((a,b)=>angle(a)-angle(b));
  const xy=(x,y)=>[82+480*x/xmax,265-222*y/ymax];
  const coords=pts.map(p=>xy(...p.x).join(',')).join(' ');
  const grid=seq(5).map(i=>{
   const x=82+i*120,y=265-i*55.5;
   return `<path class="grid" d="M${x} 43V265 M82 ${y}H562"/><text x="${x}" y="291" text-anchor="middle">${tidy(i*xmax/4,2)}</text>${i?`<text x="68" y="${y+5}" text-anchor="end">${tidy(i*ymax/4,2)}</text>`:''}`
  }).join('');
  let path='';
  if(w[0]>0||w[1]>0){
   const line=[];
   function add(x,y){if(x>=-eps&&y>=-eps&&x<=1.12*xmax&&y<=1.1*ymax&&!line.some(p=>eq(x,p[0])&&eq(y,p[1])))line.push([x,y])}
   if(w[1])for(const x of [0,1.12*xmax])add(x,(v-x*w[0])/w[1]);
   if(w[0])for(const y of [0,1.1*ymax])add((v-y*w[1])/w[0],y);
   if(line.length>=2)path=`<polyline points="${line.map(a=>xy(...a).join(',')).join(' ')}" class="line dashed"/>`
  }
  return graph('可行域与目标函数等值线。实心点代表最优顶点。',grid+
   `<path class="axis" d="M82 17V265H618"/><text x="66" y="18">y</text><text x="620" y="283">x</text><polygon class="polygon" points="${coords}"/>${path}`+
   pts.map(p=>{const [x,y]=xy(...p.x);return `<circle class="${eq(p.z,v)?'take':'pt'}" cx="${x}" cy="${y}" r="6"><title>${join(p.x)}，Z＝${tidy(p.z)}</title></circle>`}).join(''))
 }
 function lp(s,f,mat){
  const A=mat.slice(0,-1).map(r=>r.slice(0,-1)),b=mat.slice(0,-1).map(r=>r.at(-1)),co=mat.at(-1).slice(0,-1);
  const keys=s.matrix.cols.slice(0,-1),units=s.matrix.rows;
  const price=s.price??'元';
  const loose=transpose(A).findIndex(col=>col.every(x=>!x));
  err(loose<0,'存在完全没有资源限制的变量。请至少为每个变量保留一条有效的上界约束。');
  const pts=vertices(A,b,co),{x,z}=pts[0];
  const tie=pts.filter(p=>eq(p.z,z));
  const dual=vertices(transpose(A).map(r=>r.map(x=>-x)),co.map(v=>-v),b.map(v=>-v))[0];
  err(dual&&Math.abs(dual.z+z)<1e-6*Math.max(1,z),'数据量级差异过大，无法稳定核对上界。请缩小输入范围。');
  const dualLeft=transpose(A).map(r=>dot(dual.x,r));
  const line=u=>u.map((v,j)=>v?(v===1?'':tidy(v))+keys[j]:'').filter(Boolean).join(' ＋ ')||'0';
  const answer=[metric('Z 最大值',z,price),...keys.map((v,i)=>{
   const values=tie.map(p=>p.x[i]);
   return metric(v+(eq(lows(values),highs(values))?'':' 的最小最优取值'),lows(values),s.unit||'')
  })];
  const process=[
   point('先列约束，再写收益','所有变量取非负实数。目标是让 Z＝'+line(co)+' 最大。各约束同时生效。',table(['资源','消耗表达式','上限'],A.map((r,i)=>[units[i],line(r),b[i]]))),
   point('检验各可行顶点','把资源边界与变量为零的边界组合，先求联立方程，再剔除越界点。按收益排序，满足约束的顶点有 '+pts.length+' 个。',...(x.length===2?[polyFig(pts,co,z)]:[]),table([...keys,'收益 Z','用尽资源'],pts.map(p=>[...p.x,p.z,p.tight.map(j=>units[j]).join('、')||'无']),'实数可行域',seq(tie.length).map(i=>[i,x.length]))),
   point('将最优解代回原题',keys.map((k,i)=>k+'＝'+tidy(x[i])).join('，')+'。'+(tie.length>1?'有多个最优顶点，连接它们的线段上也都最优。自测要求分别求每个变量在所有最优方案中的最小值，这些下界不必在同一方案取得。':'这是唯一达到该收益的顶点。'),table(['资源','已使用','剩余'],A.map((r,i)=>[units[i],dot(r,x),b[i]-dot(r,x)]))),
   point('给出能拿分的最优性证明','把每条资源限制分别乘以 '+join(dual.x,'、',7)+' 后相加。每个变量的新系数都不小于其利润系数，故 Z ≤ '+dotline(b,dual.x,7)+' ≈ '+tidy(z)+'。可行方案取到该上界，即证最优。表中显示近似值，核算保留中间精度。',table(['变量','目标系数','相加后的系数'],keys.map((k,i)=>[k,co[i],dualLeft[i]])))
  ];
  let integer=null;
  if(s.id==='e7'&&mat.every((r,i)=>r.every((v,j)=>v===s.matrix.m[i][j]))){
   integer={x:[0,970,0,2765],z:60875};
   process.push(point('拓展 · 如果四种产品必须按件生产','先试 A＝0，B＝970，C＝0，D＝2765，用甲 17995 千克、乙 13000 千克，利润 60875 元。把甲、乙限制分别乘 25 和 45 再相加，可得 17Z＋24A＋71C ≤ 1035000。若要再多赚至少 1 元，就有 24A＋71C ≤ 108。因此只需试 A＝0 至 4、C＝0 至 1，并排除越界组合。对每组遍历 B＝0 至 1800，D 取两种剩余原料可支持的较小整件数。没有组合能超过 60875 元，故它是整数最优值。连续最优值仍按上面的方法填写。'))
  }
  if(x.length===2){
   const maxX=Math.floor(lows(A.flatMap((r,j)=>r[0]?[b[j]/r[0]]:[])));
   if(maxX<120000){
    for(let first=0;first<=maxX;first++){
     const second=Math.floor(lows(A.flatMap((r,j)=>r[1]?[(b[j]-first*r[0])/r[1]]:[]))+1e-9);
     if(second>=0){
      const next=[first,second],value=dot(next,co);
      if(!integer||integer.z<value)integer={x:next,z:value}
     }
    }
    process.push(point('如果题目要求整批','逐个枚举非负整数 x，算出同时满足各条约束的最大整数 y。由于收益系数非负，这样不会错过更优解。可取 ('+join(integer.x,'，')+')，整数最优值为 '+tidy(integer.z)+'。'))
   }
  }
  return msg('最大收益 '+tidy(z)+' '+price,(tie.length>1?'有并列解，其中一组为 ':'连续线性规划的最优配置为 ')+keys.map((t,i)=>t+'＝'+tidy(x[i])).join('，')+'。',answer,process,'生产单位若必须取整，分数顶点只给出上界。直接四舍五入有可能违反约束。',{x,z,tie,dual,integer})
 }
 const lpMat=(a,r,c)=>dim(a,r.concat('单位收益'),c.concat('上限'),'各行资源消耗与目标系数',0,50000,1);
 add('linear','线性规划','从约束到可行域、顶点收益与最优性证明。','21.2.1','chart-no-axes-combined',[
  ex(7,'两种原料与四类产品',617,'用尽可能高的利润安排生产。原料甲 18 吨、乙 13 吨。表中已将限额换算为千克，利润按元计，先按连续模型求解。',{end:618,matrix:lpMat([[1,10,2,3,18000],[3,2,5,4,13000],[8,20,12,15,null]],['甲 kg','乙 kg'],['A','B','C','D']),hint:'资源限制是各类产量乘单耗再相加。教材以建立模型为主，这里继续求连续最优值。'}),
  ex(8,'两变量图解',618,'求可行多边形上使目标函数最大的点。改动收益系数，看最优点是否变化。',{end:619,price:'',matrix:lpMat([[1,0,3],[0,1,4],[1,1,5],[1,3,null]],['x 上限','y 上限','总量'],['x','y']),hint:'先画第一象限，再依次用直线切去不可行的部分。'}),
  variant('q4','煤、电、油三项约束',639,'甲、乙两种产品各生产多少千克时总利润最高？请给出可行性与上界的双重检验。',{source:cp+4,code:'21.3',unit:'kg',matrix:lpMat([[9,4,360],[4,5,200],[3,10,300],[7000,12000,null]],['煤 kg','电 kW·h','油 kg'],['x','y']),hint:'任取两条边界联立后还要代回第三条。'}),
  variant('tie','收益沿整条边相同',617,'先按连续模型找出所有最优解，再比较任务必须整批安排时的最优值。',{price:'千元',source:'讲义挑战',matrix:lpMat([[1,2,10],[3,1,15],[1,2,null]],['复核','机时'],['x','y']),hint:'对照目标系数和资源系数，留意平行的两条线。'})
 ],lp);
function forest(n){
  const a=seq(n);
  const rep=x=>a[x]===x?x:(a[x]=rep(a[x]));
  const join=(u,v)=>{u=rep(u);v=rep(v);if(u===v)return false;a[u]=v;return true};
  return {rep,join}
 }
 function route(s,vol,m){
  const {rows:src,cols:dest}=s.matrix,R=src.length,C=dest.length;
  const supply=vol.slice(0,R),need=vol.slice(R);
  const diff=sum(supply)-sum(need);
  err(!diff,'总供给为 '+sum(supply)+'，总需求为 '+sum(need)+'，两者相差 '+Math.abs(diff)+'。先配平总量，或按题意增加虚拟'+(diff>0?'销地并注明存放费用。':'产地并注明缺货代价。'));
  err(sum(vol)>0,'至少需要一笔非零运输量。');
  const row=k=>Math.floor(k/C),col=k=>k%C;
  const name=k=>src[row(k)]+'·'+dest[col(k)];
  const grid=a=>repeat(R,i=>a.slice(i*C,i*C+C));
  const cells=seq(R*C),cost=m.flat(),flow=cells.map(()=>0);
  const basis=new Set(),tree=forest(R+C),log=[],work=supply.slice(),unmet=need.slice();
  const claim=k=>{if(tree.join(row(k),R+col(k)))basis.add(k)};
  const order=cells.slice().sort((a,b)=>cost[a]-cost[b]||a-b);
  for(const k of order){
   const i=row(k),j=col(k),v=Math.min(work[i],unmet[j]);
   if(!v)continue;
   flow[k]=v;work[i]-=v;unmet[j]-=v;claim(k);
   log.push([name(k),cost[k],v,work[i],unmet[j],cost[k]*v])
  }
  const extra=[];
  for(const k of order)if(!basis.has(k)&&basis.size<R+C-1){
   claim(k);if(basis.has(k))extra.push(name(k))
  }
  const first=dot(cost,flow),rounds=[];
  const asTable=(f,title)=>readout(grid(f),src,dest,title,cells.filter(k=>f[k]).map(k=>[row(k),col(k)]),'运量');
  const steps=[point('检查总量，按最低单价分配','供需总量均为 '+sum(supply)+'。按运价升序，每次在还有余量的行列中尽量分配。同价时按从上到下、从左到右取格。',table(['位置','单价','分配','本行余量','本列缺口','该格费用'],log)),
   point('初始费用 '+tidy(first),'行列同时结清时，需用不成圈的零运量基格补足 '+(R+C-1)+' 个基格。'+(extra.length?'本次补入 '+extra.join('、')+'。':'这次无需另补。'),asTable(flow,'最低单价起步，尚需检验最优性'))];
  const visited=new Set();let bland=false,done=false,u=[],v=[];
  for(let n=0;n<150;n++){
   const key=[...basis].sort(by).join(',');
   if(visited.has(key))bland=true;visited.add(key);
   u=repeat(R,()=>null);v=repeat(C,()=>null);u[0]=0;
   for(let t=0;t<R+C;t++)for(const k of basis){
    const i=row(k),j=col(k);
    if(u[i]!=null)v[j]=cost[k]-u[i];
    else if(v[j]!=null)u[i]=cost[k]-v[j]
   }
   err(basis.size===R+C-1&&![...u,...v].includes(null),'未得到连通的基础方案，请复核供需信息。');
   const gain=cells.map(k=>basis.has(k)?null:u[row(k)]+v[col(k)]-cost[k]);
   const eligible=cells.filter(k=>gain[k]>0);
   const set=eligible.slice().sort((a,b)=>bland?a-b:gain[b]-gain[a]||a-b),inKey=set[0];
   const highlight=eligible.map(k=>[row(k),col(k)]);
   const mark=readout(grid(gain.map((g,k)=>g===null?(flow[k]?'基':'基 0'):g)),src,dest,'空格检验数 u＋v−c。正数表示单位降费潜力。',highlight,'检验数');
   const potential='先取第一个行位势为 0。基格满足 u＋v＝单价，得到行位势 ('+join(u)+')，列位势 ('+join(v)+')。';
   if(!eligible.length){
    const value=dot(cost,flow);
    err(value===dot(u,supply)+dot(v,need),'调运方案和位势结果不一致。');
    steps.push(point('检验所有空格',potential+'空格检验数全部非正。供给乘行位势、需求乘列位势后加总也为 '+tidy(value)+'，与运费相等。',mark,asTable(flow,'满足全部供需的最优方案')));
    done=true;break
   }
   const g=repeat(R+C,()=>[]);
   for(const k of basis){
    const i=row(k),j=col(k)+R;
    g[i].push([j,k]);g[j].push([i,k])
   }
   const back=(from,to,no)=>{
    if(from===to)return [];
    for(const [nei,edge]of g[from]){
     if(nei===no)continue;
     const p=back(nei,to,from);if(p)return [edge,...p]
    }
   };
   const loop=[inKey,...back(row(inKey),col(inKey)+R,-1)];
   const lose=loop.filter((_,i)=>i%2),theta=lows(lose.map(k=>flow[k])),out=lows(lose.filter(k=>flow[k]===theta));
   const move=loop.map((k,i)=>(i%2?'− ':'＋ ')+name(k)).join('　');
   const before=dot(cost,flow);
   loop.forEach((k,i)=>flow[k]+=i%2?-theta:theta);
   basis.delete(out);basis.add(inKey);
   const now=dot(cost,flow);
   err(before-now===theta*gain[inKey]&&flow.every(t=>t>=0),'回路调整没有保持非负运量。');
   rounds.push({before,now,theta,loop,u,v,enter:inKey,exit:out,gain});
   steps.push(point('第 '+(n+1)+' 轮，'+name(inKey)+' 入基',potential+(bland?'遇到重复基，按编号选择正检验数。':'取最大正检验数 '+gain[inKey]+'。')+'沿闭回路交替增减，'+move+'。在减号格取最小量 '+theta+'，让 '+name(out)+' 离基。费用 '+before+' − '+theta+' × '+gain[inKey]+' ＝ '+now+'。'+(!theta?'这轮只换基，运量不变。':''),mark,asTable(flow,'第 '+(n+1)+' 轮调整后的运量')))
  }
  err(done,'当前输入的退化基较多，请复核输入。');
  const total=dot(cost,flow);
  const check=grid(flow);
  err(check.every((a,i)=>sum(a)===supply[i])&&transpose(check).every((a,i)=>sum(a)===need[i]),'调运方案未满足全部供需。');
  return msg('最低总运费 '+tidy(total),'初始费用 '+first+'，共调整 '+rounds.length+' 轮，节约 '+(first-total)+'。',[metric('最小元素法初值',first,'',0),metric('最低总运费',total,'',0),metric('节约',first-total,'',0)],steps,'检验数有两种常用符号，本站按教材用 u＋v−c。若使用 c−u−v，进基和停止条件也要同步反向。',{total,first,rounds,flow:check,u,v})
 }
 const tm=(m,a,b,r,c)=>({matrix:dim(m,r,c,'单位运价'),fields:[...r.map((x,i)=>int(x+' 供给',a[i])),...c.map((x,j)=>int(x+' 需求',b[j]))],note:'初始分配若遇相同运价，优先取行号较小者，再取列号较小者。',hint:'每轮调运后，重新计算位势与空格检验数。只对减号格取最小运量。'});
 add('transport','运输与位势法','核对每轮检验数、闭回路和运费差额。','21.2.2','truck',[
  ex(9,'三个产地、四个销地',619,'满足每个销地的需求。按最小元素法初始化，再用表上作业法求最低总运费。',{end:621,...tm([[2,3,2,1],[10,8,5,4],[7,6,6,8]],[3,7,5],[4,3,4,4],['A1','A2','A3'],['B1','B2','B3','B4'])}),
  variant('library','两仓向两馆配送',619,'从最低单价开始填表，最后的运费还可以降多少？',{source:'21.2.2 讲义',...tm([[1,3],[2,8]],[15,35],[30,20],['A 仓','B 仓'],['甲馆','乙馆'])}),
  variant('zero','行列同时结清',620,'两地的供需各自刚好相等。补零基格后检查对角配送是否已最优。',tm([[3,4],[4,10]],[8,8],[8,8],['A1','A2'],['B1','B2']))
 ],route);
function hungarian(s,a,orig){
  const {rows,cols}=s.matrix,n=rows.length;
  const row=orig.map(lows),half=orig.map((r,i)=>r.map(t=>t-row[i])),col=transpose(half).map(lows);
  let m=half.map(r=>sub(r,col)),match=[];
  const steps=[point('行、列分别减去最小值','各行最小值为 '+join(row)+'。行缩减后，各列再减 '+join(col)+'。每个完整分配都恰好用一次每行与每列，已扣去的 '+(sum(row)+sum(col))+' 是下界。',readout(half,rows,cols,'行缩减结果'),readout(m,rows,cols,'行列缩减结果'))];
  const rounds=[];
  let base=sum(row)+sum(col);
  for(let r=0;r<=40;r++){
   const owner=seq(n).map(()=>-1);
   function find(i,used){
    for(const j of seq(n)){
     if(m[i][j]||used.has(j))continue;
     used.add(j);
     if(owner[j]<0||find(owner[j],used)){owner[j]=i;return true}
    }
    return false
   }
   for(const i of seq(n))find(i,new Set());
   match=seq(n).map(i=>owner.indexOf(i));
   const pick=match.flatMap((j,i)=>j<0?[]:[[i,j]]);
   if(pick.length===n){
    steps.push(point('找到 '+n+' 个独立零','这些位置的行号和列号都没有重复。此时每个任务恰有一位执行者，调整后总成本为 0。',readout(m,rows,cols,'高亮本次选中的独立零',pick)));
    break
   }
   const markedR=new Set(seq(n).filter(i=>match[i]===-1)),markedC=new Set();
   for(const i of markedR)for(const j of seq(n))if(!m[i][j]){
    markedC.add(j);if(owner[j]>=0)markedR.add(owner[j])
   }
   const hr=seq(n).filter(i=>!markedR.has(i)),vc=Array.from(markedC);
   const U=seq(n).flatMap(i=>seq(n).flatMap(j=>markedR.has(i)&&!markedC.has(j)?[m[i][j]]:[]));
   const delta=lows(U);
   err(Number.isFinite(delta)&&delta>0&&hr.length+vc.length===pick.length,'独立零覆盖异常，请校对代价表。');
   const plus=(n-pick.length)*delta;
   const note='最多匹配 '+pick.length+' 个独立零。从未匹配行标记有零的列，再标记这些列的匹配行，直到不再变化。划过未标记行和已标记列。'+
    '横线为 '+(hr.map(i=>rows[i]).join('、')||'无')+'，竖线为 '+(vc.map(j=>cols[j]).join('、')||'无')+'。未覆盖格最小值为 '+delta+'。未覆盖格减去它，双线交叉格加上它，单线格不变。';
   rounds.push({m,delta,hr,vc,match});
   const before=m.map((t,i)=>t.map((v,j)=>((hr.includes(i)?'横':'')+(vc.includes(j)?'竖':''))+' '+v));
   m=m.map((t,i)=>t.map((v,j)=>v+(markedC.has(j)?delta:0)-(markedR.has(i)?delta:0)));
   base+=plus;
   steps.push(point('第 '+(r+1)+' 轮覆盖与调整',note+'下界增加 ('+n+'−'+pick.length+') × '+delta+'＝'+plus+'。',readout(before,rows,cols,'横、竖表示覆盖方向。高亮本轮独立零。',pick),readout(m,rows,cols,'重新匹配前的矩阵')))
  }
  err(!match.includes(-1),'未找到完整匹配。');
  const selected=match.map((j,i)=>orig[i][j]),total=sum(selected);
  err(base===total,'最优下界与分配结果不符。');
  const complete=(i,picked)=>i===n?[picked]:seq(n).flatMap(j=>m[i][j]||picked.includes(j)?[]:complete(i+1,picked.concat(j)));
  const opts=complete(0,[]);
  const labels=match.map((j,i)=>rows[i]+' 分配 '+cols[j]).join('，');
  const unit=s.unit??'小时';
  steps.push(point('回输入表复算',join(selected,' ＋ ')+' ＝ '+total+'，恰好达到累计下界。'+(s.id==='e11'?'例 21-11 的起点已是缩减矩阵，所得数值只反映这张表上的最小值。':''),readout(orig,rows,cols,'高亮选中的任务',match.map((j,i)=>[i,j]))));
  if(opts.length>1)steps.push(point('其他最优指派','每个完整的独立零组合都能达到同一下界。按表头的行序填入一组即可。',table(['方案',...rows],opts.map((a,i)=>[i+1,...a.map(j=>cols[j])]))));
  return msg('最小合计 '+total+' '+unit,labels+'。',[metric('行列初次缩减量',sum(row)+sum(col),unit,0),metric('最小合计',total,unit,0),...match.map((j,i)=>metric(rows[i]+' 的任务列',j+1,'',0))],steps,'有 n 个零还不够，必须找到 n 个互不同行也互不同列的零。有多种最优指派时，核对总成本和一一对应关系。',{match,total,rounds,base,opts,solutions:opts.map(row=>row.map(j=>j+1))})
 }
 const assMat=(m,r=['A1','A2','A3','A4'],c=['B1','B2','B3','B4'],title='工时表')=>({matrix:dim(m,r,c,title),hint:'行缩减后才做列缩减。用最少的线覆盖现有零，必要时继续调整。'});
 add('assign','指派与匈牙利算法','从行列缩减到独立零，回到输入表核对总工时。','21.2.3','list-checks',[
  ex(10,'四人四项任务',622,'一人一事，将总耗时降到最低。最后写出每个人的任务编号。',{...assMat([[2,15,13,4],[10,4,14,15],[9,14,16,13],[7,8,11,9]]),end:623}),
  ex(11,'独立零不够怎么办',623,'输入表已经过缩减。找最少覆盖线并继续调整，求最优指派和输入表上的最低合计。',{...assMat([[0,8,2,5],[11,0,5,4],[2,3,0,0],[0,11,4,5]],undefined,undefined,'给定缩减矩阵'),end:624,unit:''}),
  variant('case','安装、校准和培训',621,'找出总工时最低的安排，用下界证明方案不能再改进。',{...at('第 21 章原创案例',[21,2]),...assMat([[3,2,7],[4,6,3],[6,4,5]],['甲','乙','丙'],['安装','校准','培训'])}),
  variant('conflict','两人争同一零',623,'先看各自的最快任务，再检查这些选法是否冲突。',{source:'21.2.3 讲义',...assMat([[4,1,3],[2,0,5],[3,2,2]],['甲','乙','丙'],['任务 1','任务 2','任务 3'])})
 ],hungarian);
function layers(s,f,m){
  const {layers,unit}=s;
  const groups=layers.slice(0,-1).map((nodes,i)=>nodes.map(()=>repeat(layers[i+1].length,()=>null)));
  const arcs=groups.flatMap((rs,k)=>rs.flatMap((row,i)=>row.map((v,j)=>[k,i,j])));
  arcs.forEach(([k,i,j],z)=>groups[k][i][j]=f[z]);
  let cost=[0];const stages=[],steps=[];
  for(let k=groups.length-1;k>=0;k--){
   const calc=groups[k].map(arr=>arr.map((t,j)=>t+cost[j]));
   const dist=calc.map(lows),best=calc.map((q,i)=>indexes(q,dist[i]));
   stages[k]={calc,dist,best};
   const values=groups[k].map((arr,i)=>[layers[k][i],...arr.map((x,j)=>x+'＋'+cost[j]+'＝'+calc[i][j]),dist[i],best[i].map(j=>layers[k+1][j]).join(' 或 ')]);
   steps.push(point('倒推 '+layers[k].join('、'),'每个备选值都是这一段的长度加下一站到终点的最短距离，逐行取小。',table(['当前点',...layers[k+1].map(t=>'经 '+t),'最短','下一站'],values,'高亮各行最小值',best.flatMap((a,i)=>a.map(j=>[i,j+1])))));
   cost=dist
  }
  const route=(k,i)=>k===groups.length?[[i]]:stages[k].best[i].flatMap(j=>route(k+1,j).map(path=>[i,...path]));
  const routes=route(0,0),path=routes[0],display=routes.map(list=>list.map((j,k)=>layers[k][j]).join(' → '));
  const legs=groups.map((mat,k)=>mat[path[k]][path[k+1]]);
  steps.unshift(point('标出阶段与终点','将终点到自身的最短距离置为 0，依次求各点到终点的最小余程。',layerGraph(layers,groups,path)));
  steps.push(point('按记录从起点往前走',display.join('。另一路线为 ')+'。第一条路线的分段长度 '+join(legs,' ＋ ')+' ＝ '+cost[0]+'。'));
  return msg('最短距离 '+cost[0],display[0]+(routes.length>1?' 等 '+routes.length+' 条最短路线。':'。'),[metric('全程最短',cost[0],unit,0),metric('最短路线条数',routes.length,'条',0)],steps,'一段最短并不保证总路程最短。每个阶段都要把下一阶段的最小余程加进去。',{routes,cost:cost[0],stages})
 }
 function layerGraph(layers,A,path){
  const g=layers.map((nodes,k)=>nodes.map((_,j)=>[48+540*k/(layers.length-1),33+252*(j+.5)/nodes.length]));
  let lines='',values='',texts='';
  for(const [k,group]of g.entries()){
   for(const [i,[x,y]]of group.entries()){
    const isIn=path?.[k]===i;
    texts+=`<circle class="${isIn?'take':'pt'}" cx="${x}" cy="${y}" r="22"/><text text-anchor="middle" x="${x}" y="${y+6}" class="${isIn?'chosen':''}">${esc(layers[k][i])}</text>`;
    if(!A[k])continue;
    for(const [j,[b,c]]of g[k+1].entries()){
     const used=isIn&&path[k+1]===j;
     const edge=`<path class="${used?'line':'edge'}" d="M${x} ${y} L${b} ${c}"/>`;
     if(used)lines+=edge;else lines=edge+lines;
     const prop=Math.min(group.length,g[k+1].length)===1?.5:group.length<g[k+1].length?.74:.26;
     if(A[k][i][j]<100)values+=`<text x="${x+(b-x)*prop}" y="${y+(c-y)*prop+5}" text-anchor="middle" class="edgeNo">${A[k][i][j]}</text>`
    }
   }
  }
  return graph('自左向右分层'+(path?'，加粗为一条最短路线。':'。')+'边长以输入数据为准。',lines+values+texts)
 }
 function levels(layers,mat,info){
  return {layers,unit:'',fields:mat.flatMap((group,k)=>group.flatMap((arr,i)=>arr.map((v,j)=>int(layers[k][i]+' → '+layers[k+1][j],v,0,99)))),hint:'从终点的 0 开始。比较本段长度与后段最短长度之和。',...info}
 }
 function budget(s,fields,m){
  const max=fields[0],names=s.matrix.rows,U=s.scale,den=s.unit;
  let best=seq(max+1).map(x=>x===0?0:null),stages=[],steps=[];
  for(let k=names.length-1;k>=0;k--){
   let round=[];
   for(let remain=0;remain<=max;remain++){
    const cand=m[k].map((gain,x)=>x>remain||gain==null||best[remain-x]==null?null:gain+best[remain-x]);
    const found=cand.filter(c=>c!=null),val=found.length?highs(found):null;
    round.push({cand,val,options:val==null?[]:indexes(cand,val)})
   }
   stages[k]=round;
   const body=round.map(({cand,val,options},i)=>[i*U,...cand.map((v,x)=>v==null?null:m[k][x]+'＋'+best[i-x]+'＝'+v),val,options.map(x=>x*U).join(' 或 ')||'—']);
   const mark=round.flatMap((row,i)=>row.options.map(x=>[i,x+1]));
   steps.push(point('倒推到项目'+names[k],'手里的量一部分给'+names[k]+'，余额全部分给后续项目。横线代表不可行，收益为零仍是可选的。',table(['剩余',...s.matrix.cols.map(c=>'投 '+c),'最优收益','给'+names[k]],body,'行内各方案按“本项收益＋后续最优收益”比较。',mark)));
   best=round.map(r=>r.val)
  }
  const val=best[max];
  err(val!=null,'在当前可选投资组合下，无法恰好用完可用预算。');
  const compose=(i,b)=>i===m.length?[[]]:stages[i][b].options.flatMap(x=>compose(i+1,b-x).map(a=>[x,...a]));
  const opts=compose(0,max),pick=opts[0];
  const label=o=>o.map((x,i)=>names[i]+' '+(x*U)+den).join('、');
  steps.unshift(point('先看可投的档位','预算必须恰好分完。用 F(k,s) 表示第 k 项开始、共剩 s 份时的最大收益。依次比较当前投入 x 份的收益与 F(k＋1,s−x) 之和。对超过末项的状态，只有余额为零时可行。'));
  steps.push(point('按记录还原分配',opts.map(label).join('。另可取 ')+'。第一种方案下各项收益 '+join(pick.map((x,i)=>m[i][x]),' ＋ ')+' ＝ '+val+'。'));
  return msg('最大收益 '+val+den,label(pick)+(opts.length>1?'。还有 '+(opts.length-1)+' 组达到同样收益。':'。'),[metric('最大收益',val,den,0),...names.map((n,i)=>metric('投入'+n,pick[i]*U,den,0))],steps,'禁止投入的格子与收益为零的格子不同。所有金额档位必须来自题给的离散集合。',{pick,opts,val,stages,solutions:opts.map(row=>row.map(x=>x*U))})
 }
 add('dynamic','动态规划','分阶段求最短路线，或把有限预算分给不同项目。','21.2.4','workflow',[
  ex(12,'分层线路最短路',624,'从 A 出发，依次经过 B、C、D 各层的一个点到达 E。找出最短线路与总长度。',levels([['A'],['B1','B2'],['C1','C2','C3'],['D1','D2'],['E']],[[[3,4]],[[6,6,7],[5,3,4]],[[5,6],[4,4],[7,3]],[[3],[4]]],{end:626})),
  ex(13,'投资预算分配',626,'每份为 100 万元，恰好用完预算。甲、乙不能投满 400 万元，丙至少要投 100 万元。如何使总收益最大？',{end:628,fields:[int('可用份数',4,1,4,'份')],matrix:dim([[0,300,600,1000,null],[0,500,1000,1200,null],[null,400,800,1100,1500]],['甲','乙','丙'],['0','100','200','300','400'],'各投资额对应的收益 · 万元'),scale:100,unit:price,hint:'从丙开始。丙不投的选项被禁止，不能把它填成 0。'}),
  variant('road','第一段更快就够了吗',624,'从 A 出发，B、C 二选一，经过 D 到终点 T。比较两条路线。',levels([['A'],['B','C'],['D'],['T']],[[[2,4]],[[6],[1]],[[2]]],{source:'21.2.4 讲义'})),
  variant('lots','两份预算投给谁',626,'两份预算各为 1 万元，恰好分完。选出使总收益最大的分配。',{source:'21.2.4 讲义',fields:[int('可用份数',2,1,2,'份')],matrix:dim([[0,4,6],[0,3,8],[0,5,7]],['甲','乙','丙'],['0','1','2'],'各投资额对应的收益 · 万元'),scale:1,unit:price,hint:'先计算丙单独拿 0、1、2 份的最优收益。'})
 ],(s,f,m)=>s.layers?layers(s,f,m):budget(s,f,m));
function netCfg(pos,edge,labels='',mode='tree',source=1,target=8,unit=''){
  const names=pos.map((_,i)=>labels[i]||'V'+(i+1)),oriented=mode==='path'&&!labels,dir=oriented?' → ':' – ';
  return {pos,edge,names,mode,oriented,sourceIndex:source-1,destIndex:target-1,unit,
   fields:edge.map(([x,y,w])=>int(names[x-1]+dir+names[y-1],w,0,99)),hint:mode==='tree'?'每次删除圈中的最长边，最后核对边数和连通性。':'从距离最小的临时标号开始更新，保留更短的标号及对应前驱。'}
 }
 function netSvg(s,weights,pick=[]){
  const {pos,edge,oriented,names}=s;
  let roads='',labels='',nodes='';
  edge.forEach(([x,y],i)=>{
   const [a,b]=pos[x-1],[u,v]=pos[y-1];
   const ux=u-a,uy=v-b,dist=Math.hypot(ux,uy),dx=ux/dist,dy=uy/dist;
   const chosen=pick.includes(i);
   const c=chosen?'line':'axis';
   let p=`<path class="${c}" d="M${a} ${b} L${u} ${v}"/>`;
   if(oriented){
    const g=a+ux*.63,h=b+uy*.63;
    p+=`<path class="${c}" d="M${g-10*dx+5*dy} ${h-10*dy-5*dx} L${g} ${h} L${g-10*dx-5*dy} ${h-10*dy+5*dx}"/>`
   }
   if(chosen)roads+=p;else roads=p+roads;
   let t=s.id==='q5'&&Math.abs(ux)>30&&Math.abs(uy)>90?.28:.45;
   const off=(i===7&&s.id==='e14')?16:13;
   let lx=a+ux*t+dy*off,ly=b+uy*t-dx*off+5;
   if(s.id==='q5'&&Math.abs(uy)>90&&Math.abs(ux)>30){lx=a+ux*.29;ly=b+uy*.29+5}
   labels+=`<text class="edgeNo" x="${lx}" y="${ly}" text-anchor="middle">${weights[i]}</text>`
  });
  pos.forEach(([a,b],i)=>{
   const on=pick.some(t=>edge[t].slice(0,2).includes(i+1));
   nodes+=`<circle cx="${a}" cy="${b}" r="21" class="${on?'take':'pt'}"/><text x="${a}" y="${b+6}" class="${on?'chosen':''}" text-anchor="middle">${names[i]}</text>`
  });
  return graph((oriented?'有向图，注意箭头。':'无向图，交叉处没有圆点时不相连。')+(pick.length?'加粗表示选中的边。':''),roads+labels+nodes)
 }
 function network(s,w){
  const {pos,names,edge,mode,sourceIndex:st,destIndex:target}=s;
  const n=pos.length,ids=seq(n),edges=edge.map(([x,y],i)=>[x-1,y-1,w[i]]);
  const describe=e=>names[edges[e][0]]+'–'+names[edges[e][1]];
  if(mode==='path'){
   const dist=ids.map(i=>i===st?0:Infinity),fixed=[],prev=ids.map(()=>null),log=[],via=ids.map(()=>null);
   while(fixed.length<n){
    const next=ids.filter(i=>!fixed.includes(i)).sort((a,b)=>dist[a]-dist[b]||a-b)[0];
    if(!Number.isFinite(dist[next]))break;
    fixed.push(next);const changes=[];
    for(let e=0;e<edges.length;e++){
     let [from,to,c]=edges[e];
     if(!s.oriented&&to===next)[from,to]=[to,from];
     if(next!==from||fixed.includes(to))continue;
     const trial=dist[from]+c,better=dist[to]>trial;
     changes.push(names[to]+' ← '+dist[from]+'＋'+c+'＝'+trial+(better?'':'（保留 '+dist[to]+'）'));
     if(better){dist[to]=trial;prev[to]=next;via[to]=e}
    }
    log.push([fixed.length,names[next],dist[next],prev[next]==null?'起点':names[prev[next]],changes.join('　')||'无'])
   }
   const walk=i=>i===st?[st]:prev[i]===null?[]:walk(prev[i]).concat(i);
   const path=walk(target),weight=dist[target];
   err(path.length>0,'终点不可达。');
   const pick=path.slice(1).map(i=>via[i]);
   return msg(names[st]+' 到 '+names[target]+' 最短为 '+weight,path.map(k=>names[k]).join(' → ')+'。',[metric('到 '+names[target],weight,s.unit,0),...ids.filter(i=>i!==st&&i!==target&&Number.isFinite(dist[i])).map(i=>metric('到 '+names[i],dist[i],s.unit,0))],[
    point('从起点开始永久标号','初始只有 '+names[st]+' 的距离为 0。每轮确定未定点中距离最小的一个。检查从它出发的边，若走这条边更短就更新距离和前驱。并列时保留先找到的路径。',table(['轮次','确定点','距离','前驱','试算与比较'],log)),
    point('由前驱还原路线','沿前驱从终点回到起点，再倒序书写。目的地这一条路线长度为 '+join(pick.map(i=>w[i]),' ＋ ')+' ＝ '+weight+'。',netSvg(s,w,pick),table(['终点','最短距离','一条最短路线'],ids.map(i=>[names[i],Number.isFinite(dist[i])?dist[i]:'不可达',walk(i).map(j=>names[j]).join(' → ')])))
   ],'这里使用 Dijkstra 标号法，要求每条边的权重都非负。永久标号确认的是起点到该点的全程距离。',{prev,dist,path,weight})
  }
  const sorted=seq(edges.length).sort((a,b)=>w[a]-w[b]||a-b);
  const tree=forest(n),chosen=[],log=[],rev=[];
  let weight=0;
  for(const e of sorted){
   const [a,b,c]=edges[e];
   const saved=tree.join(a,b);
   if(saved){chosen.push(e);weight+=c}
   log.push([describe(e),c,saved?'保留':'跳过，会成圈',chosen.length,weight]);
   if(chosen.length===n-1)break
  }
  err(chosen.length===n-1,'输入网络无法连通全部顶点。');
  const left=new Set(sorted);
  for(const e of sorted.slice().reverse()){
   const [a,b]=edges[e];left.delete(e);
   const t=forest(n);
   for(const i of left)t.join(edges[i][0],edges[i][1]);
   const drop=t.rep(a)===t.rep(b);
   if(!drop)left.add(e);
   rev.push([describe(e),w[e],drop?'有其他路线，删除':'会断开，保留',left.size])
  }
  err(sum(Array.from(left).map(i=>w[i]))===weight,'两种算法结果不一致。');
  return msg('最短总长 '+weight+' '+s.unit,'用 '+chosen.length+' 条边连通 '+n+' 个点。',[metric('最短总长',weight,s.unit,0),metric('需要的边数',chosen.length,'条',0)],[
   point('按教材思路破圈','从最长边开始，试着移除。若两个端点还有其他路线，说明这条边位于一个圈上，可以删去。若断开就放回。这样每次移除的都是圈内最长边之一。',table(['连接','长度','破圈判断','剩余边数'],rev)),
   point('反过来避圈复核','从空图开始按长度从小到大连接分量，遇到会形成圈的边就跳过。这是 Kruskal 算法。',table(['连接','长度','动作','已用边数','累计长度'],log)),
   point('检查连通性、边数和总长',chosen.map(describe).join('、')+'。'+join(chosen.map(i=>w[i]),' ＋ ')+'＝'+weight+'。若有相同长度的边，选法可能不同。',netSvg(s,w,chosen))
  ],'最小生成树关注所有顶点连通后的总长度，不保证任意两点之间的路线最短。',{chosen,weight})
 }
 const quad=(mode)=>netCfg([[56,160],[294,54],[294,266],[580,160]],[[1,2,4],[1,3,5],[2,3,2],[2,4,6],[3,4,3]],'ABCD',mode,1,4);
 add('network','最短路径与最小生成树','重建线路图，逐轮标号或破圈，再用第二种算法核实。','21.2.5','git-branch',[
  ex(14,'有向图永久标号',629,'分别求 V1 到其他各点的最短距离。请特别写出到 V8 的行进路线。',{end:630,...netCfg([[42,160],[198,43],[198,277],[198,160],[433,43],[433,160],[433,277],[595,43],[595,160]],[[1,2,2],[1,4,8],[3,1,1],[2,4,6],[4,3,7],[2,5,1],[5,4,5],[6,4,1],[7,4,2],[3,7,9],[6,5,3],[6,7,4],[8,5,2],[5,9,1],[9,6,6],[9,7,3],[9,8,7]],'','path')}),
  ex(15,'七处办公室联网',630,'连接七处办公室。求所需线路的最小总长度，并给出一组连接方案。',{end:631,...netCfg([[48,160],[174,48],[418,48],[580,160],[418,272],[174,272],[300,160]],[[1,7,3],[1,6,10],[2,3,1],[2,7,3],[3,7,4],[7,6,3],[7,5,5],[6,5,4],[3,5,2],[3,4,7],[4,5,8]])}),
  variant('q5','八个小区的布线',639,'只考虑画有圆点的交接处。使八个小区互通，求最少架设多少千米。',{source:cp+5,code:'21.3',end:640,...netCfg([[40,160],[175,60],[175,260],[320,60],[320,260],[465,60],[465,260],[600,160]],[[1,2,1],[1,3,2],[2,3,3],[2,4,2],[2,5,7],[3,4,1],[3,5,5],[4,6,8],[4,7,6],[5,6,5],[5,7,6],[6,7,4],[6,8,4],[7,8,2]],'','tree',1,8,'千米')}),
  variant('route','同图比较 · 最短路',628,'四个站点的道路可以双向行驶。求从 A 到 D 的最短路。',{source:'21.2.5 讲义',...quad('path')}),
  variant('wire','同图比较 · 最小生成树',630,'连接同样四个站点，如何让线路总长最短？',{source:'21.2.5 讲义',...quad('tree')})
 ],network);
function saddle(s,a,m){
  const {rows,cols}=s.matrix,lo=m.map(lows),hi=transpose(m).map(highs),v=highs(lo),u=lows(hi);
  const match=[];
  if(eq(u,v))for(const i of indexes(lo,v))for(const j of indexes(hi,v))match.push([i,j]);
  const display=match.map(([i,j])=>rows[i]+' × '+cols[j]).join('、');
  const qs=[metric('甲的纯策略下界',v,'',0),metric('乙可控制的上界',u,'',0),metric('鞍点数量',match.length,'个',0)];
  const isCoal=s.id==='e17';
  return msg(match.length?'鞍点值为 '+v:'没有纯策略鞍点',match.length?'可取 '+display+'。'+(isCoal?'记录的是支出的相反数，实际最坏支出为 '+tidy(-v)+' 元。':''):'甲的最大下界小于乙的最小上界，不能把两个不同的界写成同一个值。',qs,[
   point('行方最大化，列方最小化',isCoal?'每一格填负的支出。采购员要的是最小费用，换成负数就变成最大收益。':'数值统一记作甲的收益。甲选行，乙选列，先看对手如何应对。',readout(m,rows,cols,'高亮为同时满足行最小和列最大的格子。',match,'对策')),
   point('分两个方向比较','每行先取最小值，最大下界为 '+v+'。每列先取最大值，最小上界为 '+u+'。',table(['甲选行','最差收益','能否达到下界'],lo.map((x,i)=>[rows[i],x,x===v?'能':'否'])),table(['乙选列','甲最高收益','能否压到上界'],hi.map((x,i)=>[cols[i],x,x===u?'能':'否']))),
   point('检验两界',match.length?'两界相等，交点就是最优纯策略组合。任何一方单独换策略都不能让自己的收益更好。':'两界不相等，纯策略不能给出鞍点。若问题允许随机选择，需要另行求混合策略。')
  ],'在收益矩阵中，鞍点是行内最小、列内最大。同一行或同一列可能有多个相同的极值。',{lo,hi,v,u,match})
 }
 const payoff=(m,r,c,kind='收益')=>dim(m,r,c,kind,-10000,10000,1);
 const tactics=(m,h=3)=>({matrix:payoff(m,seq(h).map(i=>'甲'+(i+1)),seq(h).map(i=>'乙'+(i+1)),'甲的收益'),hint:'按甲的收益填表。先取行最小值的最大数，再取列最大值的最小数。'});
 add('game','博弈与鞍点','比较双方保底收益，判断有没有最优纯策略。','21.2.6','scale',[
  ex(16,'团体赛排阵',632,'甲乙分别选择阵容。给出甲与乙的最优纯策略和比赛的博弈值。',{end:633,...tactics([[1,1,1],[1,-1,-3],[3,-1,3]])}),
  ex(17,'储煤与天气',633,'将实际支出记为负值，按最坏情形确定储煤量。分清博弈值和付款金额。',{end:634,matrix:dim([[-100,-175,-300],[-150,-150,-250],[-200,-200,-200]],['储 10 吨','储 15 吨','储 20 吨'],['暖冬','正常','冷冬'],'支出的相反数 · 元',-10000,0,1),hint:'−100 大于 −200。行方希望得到尽可能大的负收益值，即尽量少花钱。'}),
  variant('tie','没有鞍点的反例',632,'甲乙各有两种选择，证明纯策略是否能得到确定的博弈值。',tactics([[1,-1],[-1,1]],2)),
  variant('team','三套阵容',632,'选择一套能确保底线的阵容。对方可使收益压低到多少？',{source:'21.2.6 讲义',...tactics([[3,2,4],[1,0,5],[4,-1,2]])})
 ],saddle);
 const methods=['乐观','悲观','等可能','最小最大悔值','期望收益','期望减风险','最小期望悔值'];
 const theory=['逐行找最大可能收益，再从这些数里取最大。','逐行找最差收益，再找保底值最大的方案。','将每种状态视为等可能，取行平均值最大者。','先逐列计算与该列最优收益的差。每行先取最大悔值，再在各行间取最小。','将每行收益按状态概率加权，取期望收益最大值。','以 E−Kσ 最大为优。K 由题设给定，数值越大，同样的波动扣分越多。','同一行悔值按概率加权，再选择期望悔值最小的方案。'];
 function decide(s,a,m){
  const {rows,cols}=s.matrix,j=s.rule,total=cols.length,prob=a.slice(0,total),k=s.penalty?a.at(-1):0,known=prob.length>0;
  if(known)err(eq(sum(prob),100),'概率合计为 '+tidy(sum(prob))+'%。请调整到 100% 后再比较。');
  const p=prob.map(v=>v/100),best=transpose(m).map(highs),regret=m.map(row=>sub(best,row));
  const mean=known?m.map(t=>dot(t,p)):[];
  const sigma=known?m.map((r,i)=>Math.sqrt(dot(r.map(x=>(x-mean[i])**2),p))):[];
  const score=known?mean.map((x,i)=>x-k*sigma[i]):[];
  const eLoss=known?regret.map(t=>dot(t,p)):[];
  const values=[m.map(highs),m.map(lows),m.map(avg),regret.map(highs),mean,score,eLoss];
  const calc=i=>{
   const v=values[i],wantLow=i===3||i===6;
   const optimal=wantLow?lows(v):highs(v);
   const pick=indexes(v,optimal);
   return {optimal,pick,method:methods[i],label:pick.map(y=>rows[y]).join('、'),value:v}
  };
  const shown=[0,1,2,3,...(known?[4,...(s.penalty?[5]:[]),6]:[])].map(calc);
  const winner=calc(j),u=s.unit??'元';
  const ms=[metric(methods[j]+' · 最优值',winner.optimal,u),...rows.map((r,i)=>metric(r,winner.value[i],u))];
  const h=[
   point('先认准选择准则',theory[j],table(['方案','本行收益','本问比较值'],rows.map((r,i)=>[r,join(m[i]),winner.value[i]]),'本问采用'+methods[j]+'法',winner.pick.map(i=>[i,2]))),
   point('固定状态，再算机会损失','各列最优收益依次为 '+join(best)+'。同一列用最优值减实际收益，每列至少有一项为 0。',readout(regret,rows,cols,'悔值矩阵 · '+u,regret.flatMap((r,i)=>indexes(r,0).map(t=>[i,t])),'方案'))
  ];
  const first=winner.pick[0];
  if(known){
   const foresight=dot(best,p);
   const line='以'+rows[first]+'为例，E＝'+dotline(m[first],p)+'＝'+tidy(mean[first])+'。';
   const fields=['方案','期望 E',...(s.penalty?['标准差 σ','E−Kσ']:[]),'期望悔值'];
   h.push(point('按概率加权',line+(s.penalty?'标准差 σ＝√Σ[p × (收益−E)²]。本题 K＝'+tidy(k)+'，该方案 σ≈'+tidy(sigma[first])+'，得分约 '+tidy(score[first])+'。':''),table(fields,rows.map((r,i)=>[r,mean[i],...(s.penalty?[sigma[i],score[i]]:[]),eLoss[i]]),'概率依次为 '+p.map(pct).join('、'))));
   h.push(point('期望悔值与期望收益应互相印证','如果预先知道状态，每次取该列最好收益，其期望为 '+tidy(foresight)+' '+u+'。减去每个方案的期望收益，就得到对应的期望悔值。因此，最小期望悔值与最大期望收益给出相同的最优方案集。'))
  }
  h.push(point('换一个要求，决定会变吗','代入相同收益表，逐行比较各准则的选择。'+(!known?'当前没有给出状态概率，不报告概率加权的结果。':''),table(['准则','各方案指标','最优值','选取'],shown.map(x=>[x.method,join(x.value,'、',3),x.optimal,x.label]),'按输入表行序排列',[[shown.findIndex(a=>a.method===winner.method),3]])));
  return msg(methods[j]+'法，选'+winner.label,theory[j],ms,h,'利润表按收益越大越好处理。若用费用表，应先统一方向。缺少概率资料时，等可能仅是一种决策假设。',{winner,values,regret,sigma,shown})
 }
 const probF=(names,p)=>names.map((x,i)=>field(x+'概率',p[i],0,100,'%'));
 const sale=['销 10 件','销 20 件','销 30 件','销 40 件'];
 const demand=payoff([[50,50,50,50],[0,100,100,100],[-50,50,150,150],[-100,0,100,200]],['进 10 件','进 20 件','进 30 件','进 40 件'],sale,'周收益 · 元');
 const lambda=field('风险系数 K',1,0,10);
 add('decision','决策准则与悔值','用同一张收益表比较七种选择依据，逐列核对机会损失。','21.2.7','target',[
  ...methods.map((t,j)=>ex(j+18,t+'法',[634,635,635,636,637,638,638][j],'每周可进货 10、20、30 或 40 件。按'+t+'法确定进货量，并写出各方案比较值。',{rule:j,matrix:demand,hint:theory[j],penalty:j===5,fields:j<4?[]:[...probF(sale,[10,30,50,10]),...(j===5?[lambda]:[])],note:'题设采购单价 20 元、零售价 25 元、未售出每件损失 5 元。可调整表内净收益做变式。'})),
  variant('q6','新产品如何定价',640,'没有销路概率。要求最大后悔值尽可能小，应怎样定价？',{code:'21.3',source:cp+6,unit:price,rule:3,matrix:payoff([[20,11,8],[16,16,10],[12,12,12]],['高价','中价','低价'],['销路好','一般','销路差'],'收益 · 万元'),hint:theory[3]}),
  variant('case','运维低、高负载',634,'先比较期望收益，再检验悲观法和最小期望悔值法。',{...at('第 21 章原创案例',[21,3]),unit:price,rule:4,matrix:payoff([[10,10],[2,18]],['方案一','方案二'],['低','高'],'净收益 · 万元'),fields:probF(['低负载','高负载'],[25,75]),hint:theory[4]}),
  variant('risk','扩容的风险代价',638,'按给定的 K 比较期望减标准差加权的结果。把 K 设成零再观察。',{source:'21.2.7 讲义',unit:price,rule:5,penalty:true,matrix:payoff([[40,40],[20,80],[-20,100]],['甲','乙','丙'],['低','高'],'净收益 · 万元'),fields:[...probF(['低需求','高需求'],[25,75]),{...lambda,value:.5}],hint:theory[5]})
 ],decide);
function critical(s,d){
  const jobs='ABCDE'.split(''),idx=seq(5),pre=[[],[0],[0],[1,2],[2]],next=idx.map(i=>idx.filter(t=>pre[t].includes(i)));
  const es=[],ef=[],ls=[],lf=[],tf=[],ff=[];
  for(let i of idx){es[i]=Math.max(0,...pre[i].map(p=>ef[p]));ef[i]=es[i]+d[i]}
  const deadline=highs(ef);
  for(let i of idx.slice().reverse()){
   lf[i]=next[i].length?lows(next[i].map(j=>ls[j])):deadline;
   ls[i]=lf[i]-d[i];tf[i]=ls[i]-es[i];ff[i]=(next[i].length?lows(next[i].map(j=>es[j])):deadline)-ef[i]
  }
  const paths=['ABD','ACD','ACE'],len=paths.map(path=>sum([...path].map(c=>d[jobs.indexOf(c)])));
  const active=paths.filter((_,i)=>len[i]===deadline);
  const scale=t=>85+475*t/deadline;
  const svg=idx.map(i=>{
   const x=scale(es[i]),r=scale(ef[i]),wait=scale(lf[i]),y=53+i*51;
   return `<text x="34" y="${y+6}">${jobs[i]}</text><path class="edge" d="M85 ${y}H560"/><rect x="${x}" y="${y-12}" width="${r-x}" height="24" rx="4" class="${tf[i]?'basic':'take'}"/>${tf[i]?`<path d="M${r} ${y}H${wait}" class="line dashed"/>`:''}<text x="581" y="${y+6}">${tf[i]}</text>`
  }).join('')+`<text x="85" y="23">0</text><text x="560" y="23" text-anchor="end">${deadline} 天</text><text x="579" y="23">TF</text>`;
  const packet=table(['活动','紧前','持续','ES','EF','LS','LF','总时差','自由时差'],idx.map(i=>[jobs[i],pre[i].map(x=>jobs[x]).join('、')||'无',d[i],es[i],ef[i],ls[i],lf[i],tf[i],ff[i]]),'单位为天，着色表示零总时差。',idx.filter(i=>!tf[i]).map(i=>[i,7]));
  return msg('项目工期 '+deadline+' 天',active.length+' 条关键路径，'+active.map(s=>s.split('').join(' → ')).join(' 和 ')+'。',[metric('工期',deadline,'天',0),metric('关键路径数',active.length,'条',0),metric('C 总时差',tf[2],'天',0),metric('C 自由时差',ff[2],'天',0)],[
   point('顺推取最大值','A 从时刻 0 开始，B 和 C 在 A 结束后并行。D 必须等两者，故 ES(D)＝max('+ef[1]+'，'+ef[2]+')＝'+es[3]+'。E 只等 C。项目工期取 D、E 的最大完成时刻。',bar('核对完整路径',paths.map((x,i)=>[x,len[i]]),'天')),
   point('逆推取最小值','结束活动 LF 都从工期回推。C 的两项紧后活动最迟分别在 '+ls[3]+' 和 '+ls[4]+' 时开始，因此 LF(C)＝'+lf[2]+'。再减持续时间得到 LS。',packet),
   point('时差回答两个不同问题','TF＝LS−ES，表示不影响总工期的机动时间。FF＝最小紧后 ES−本项 EF，表示不影响紧后活动最早开始的机动时间。末项视为连接共同的零时长终点。',graph('实心蓝条为关键活动，虚线代表总时差。',svg)),
   point('试着再压一天','只考虑逻辑关系，逐个活动试减一天，其他持续时间保持不变。若出现多条关键路径，要覆盖所有仍然超期的路线。',table(['单独压缩','新工期','缩短'],idx.map(i=>{const shift=highs(len.map((t,k)=>t-Number(paths[k].includes(jobs[i]))));return [jobs[i],shift,deadline-shift]}),'仅做灵敏度分析，未考虑最短工期与额外费用。'))
  ],'以上均为结束到开始关系、零时滞、从时点 0 起算。赶工还需结合资源、成本和变更授权。',{deadline,es,ef,ls,lf,tf,ff,active})
 }
 const cpm=(id,title,d,q)=>variant(id,title,317,'A 完成后可同时开始 B、C。D 等 B 与 C，E 只等 C。D、E 都完成才交付。求工期、关键路径和 C 的两个时差。',{...at('第 10 章原创案例',[10,q]),end:323,fields:d.map((t,i)=>int('活动 '+'ABCDE'[i],t,1,99,'天')),hint:'汇合点取最晚完成值。逆推到分叉点时，取紧后最迟开始的最小值。'});
 add('schedule','关键路径与时差','用五个活动算六个时间参数，再观察关键路径怎样变化。','10.7.2','git-branch',[cpm('base','正常工期',[2,6,4,3,2],1),cpm('late','数据整理延误',[2,6,7,3,2],2),cpm('short','压缩联调活动',[2,6,7,2,2],3),cpm('float','总时差与自由时差不等',[2,8,3,3,1],1)],critical,0);
 function pert(s,f,m){
  err(m.every(r=>r[0]<=r[1]&&r[1]<=r[2]),'保持乐观 O ≤ 最可能 M ≤ 悲观 P。');
  const tri=m.map(r=>avg(r)),mean=m.map(([a,b,c])=>(a+4*b+c)/6),sd=m.map(([a,b,c])=>(c-a)/6);
  const variance=sd.map(x=>x*x),total=sum(mean),sigma=Math.sqrt(sum(variance));
  const deadline=f[0],z=sigma?(deadline-total)/sigma:null;
  const norm=x=>{
   if(x>=8)return 1;if(x<=-8)return 0;if(x===0)return .5;
   const k=1/(1+.2316419*Math.abs(x));
   const complement=.3989422804014327*Math.exp(-x*x/2)*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))));
   return x>=0?1-complement:complement
  };
  const prob=z==null?Number(deadline>=total):norm(z);
  return msg('预计 '+tidy(total,3)+' 天，标准差约 '+tidy(sigma,3)+' 天','在给定的独立串行活动与正态近似下，期限内完成概率约为 '+pct(prob)+'。',[metric('三角估算合计',sum(tri),'天'),metric('PERT 期望',total,'天'),metric('总方差',sum(variance),'天²'),metric('标准差',sigma,'天',3),metric('期限内完成概率',prob*100,'%',2)],[
   point('区分两种三点估算','三角分布按三数算术平均。经典 PERT 用 (O＋4M＋P)÷6，标准差近似为 (P−O)÷6。',table(['活动','三角平均','PERT','标准差','方差'],m.map((_,i)=>[s.matrix.rows[i],tri[i],mean[i],sd[i],variance[i]]))),
   point('合计串行活动','期望工期 '+join(mean,' ＋ ')+'≈'+tidy(total)+' 天。独立活动的方差相加，再开平方。σ＝√('+join(variance,' ＋ ')+')≈'+tidy(sigma)+' 天。'),
   point('用正态分布做近似',sigma?'Z＝(期限−期望)÷标准差＝('+deadline+'−'+tidy(total)+')÷'+tidy(sigma)+'≈'+tidy(z)+'。取标准正态分布左侧累计概率 Φ(Z)≈'+pct(prob)+'。':'所有时间确定，不需要做正态近似。直接比较期望工期与期限。')
  ],'并行活动不能把所有工期直接相加。活动相关、关键路径可能切换或样本太少时，正态近似可能不准确。',{total,sigma,prob,z})
 }
 add('pert','三点估算与完工概率','先算单项，再合并串行活动的期望和方差。','10.6.2','chart-no-axes-combined',[
  variant('simple','三点估算的权重',312,'算出三角平均、PERT 期望与标准差，再按题设的正态近似估计期限内完成概率。',{end:314,source:'10.6.2 讲义拓展',fields:[field('目标期限',8,0,1000,'天')],matrix:dim([[2,5,14]],['活动 A'],['乐观 O','最可能 M','悲观 P'],'持续时间 · 天',0,365,'any'),hint:'期望的权重为 1、4、1。标准差近似取两端之差的六分之一。'}),
  variant('chain','三个活动串行',312,'三项活动彼此独立，必须依次完成。按正态近似估算期限内完成概率。',{end:314,fields:[field('目标期限',20,0,1000,'天')],matrix:dim([[2,5,14],[1,4,7],[5,8,11]],['接口','配置','联调'],['乐观 O','最可能 M','悲观 P'],'持续时间 · 天',0,365,'any'),hint:'总期望直接相加，标准差要先平方再合并。'})
 ],pert,0);
 function pricing(s,f){
  const [goal,fee,actual,buyer,limit]=f,delta=goal-actual,share=1-buyer/100,bonus=share*delta;
  const adjusted=fee+bonus,raw=actual+adjusted,paid=Math.min(limit,raw),profit=paid-actual;
  const threshold=buyer?goal+(limit-goal-fee)*100/buyer:null;
  err(limit>=goal+fee,'这个示例的最高限价应不小于目标价格（目标成本加目标费用）。');
  return msg('封顶后买方支付 '+tidy(paid)+' 万元','卖方'+(profit<0?'亏损 ':'利润 ')+tidy(Math.abs(profit))+' 万元。'+(raw>limit?'触发限价。':'未超过限价。'),[metric('调整后的费用',adjusted,price),metric('无上限付款',raw,price),metric('实际付款',paid,price),metric('实际利润',profit,price)],[
   point('先看节余或超支','目标成本减实际成本＝'+tidy(goal)+'−'+tidy(actual)+'＝'+tidy(delta)+' 万元。'+(delta>=0?'节省的成本按比例分享。':'超出的成本按比例承担。')+'买方份额 '+tidy(buyer)+'%，卖方份额 '+pct(share)+'。'),
   point('按卖方份额调整激励','卖方费用＝目标费用＋成本差额×卖方份额＝'+tidy(fee)+'＋('+tidy(delta)+')×'+pct(share)+'＝'+tidy(adjusted)+' 万元。无上限时加实际成本得到付款 '+tidy(raw)+' 万元。',bar('封顶前后',[['未封顶',raw],['最高限价',limit],['实际付款',paid],['实际成本',actual]],price)),
   point('分别结算三种合同','假定激励分摊比例在节约与超支时相同。不另设最低费用。成本加固定费用的固定金额取目标费用。',table(['合同','付款规则','付款','卖方利润'],[['总价加激励','比较上限',paid,profit],['成本加激励','按分摊计算',raw,adjusted],['成本加固定','实际成本＋固定费用',actual+fee,fee]],'对照第 494–495 页表 16-3 至表 16-5，金额为万元。')),
   point('从买方份额复核','未封顶付款＝目标价格＋(实际成本−目标成本)×买方份额＝'+tidy(goal+fee)+'＋('+tidy(-delta)+')×'+tidy(buyer)+'%＝'+tidy(raw)+' 万元。'+(threshold==null?'买方份额为零，付款不随本模型中的实际成本改变。':'按此公式，实际成本升到 '+tidy(threshold)+' 万元时达到上限。此后新增成本由卖方承担。'))
  ],'比例的先后次序必须按题意确认。买方付款、卖方费用和卖方最终利润是三个口径。',{paid,profit,raw,adjusted,threshold})
 }
 const fp=(id,title,values,source,pair)=>variant(id,title,494,'核算买方付款与卖方利润。再比较取消最高限价，或改为成本加固定费用后的结果。',{...at(source,pair),end:495,fields:[...params(['目标成本','目标费用','实际成本'],values),field('买方分担',values[3],0,100,'%'),field('最高限价',values[4],0,100000,'万元')],hint:'先求不受上限约束的付款，比较限价后才算最终利润。'});
 add('contract','激励合同与限价','同一笔超支，比较三类合同下的付款和利润。','16.6.1','clipboard-list',[
  fp('case','档案馆采购服务',[120,12,135,60,138],'第 16 章原创案例',[16,2]),
  fp('a','节约成本的项目 A',[10,1,8,60,12],'表 16-3 至 16-5'),
  fp('b','超出限价的项目 B',[10,1,13,60,12],'表 16-3 至 16-5'),
  fp('seller','给出卖方比例',[80,8,90,70,92],'16.6.1 讲义')
 ],pricing,0);
function quality(s,f){
  const [low,high,mean,sigma,sample]=f,unit=s.unit;
  err(high>low,'规格上限应大于下限。');
  err(sigma>0,'需要正的标准差来估计过程能力。');
  const lcl=mean-3*sigma,ucl=mean+3*sigma;
  const cpu=(high-mean)/(3*sigma),cpl=(mean-low)/(3*sigma),cp=(high-low)/(6*sigma),cpk=Math.min(cpu,cpl);
  const conform=sample>=low-eps&&sample<=high+eps,inside=sample>=lcl-eps&&sample<=ucl+eps;
  const a=lows([low,lcl,sample]),b=highs([high,ucl,sample]),x=t=>124+442*(t-a)/(b-a);
  const measure=t=>tidy(t).length*9.1;
  const labels=[['规格限',low,high],['控制限',lcl,ucl]];
  const sketch=labels.map(([title,l,h],i)=>{const y=i?205:92;
   return `<text x="16" y="${y+6}">${title}</text><path class="${i?'line':'axis'}" d="M${x(l)} ${y}H${x(h)}"/><circle class="pt" cx="${x(l)}" cy="${y}" r="5"/><circle class="pt" cx="${x(h)}" cy="${y}" r="5"/><text x="${x(l)-4}" y="${y+31}" text-anchor="end" class="edgeNo">${tidy(l)}</text><text x="${Math.min(x(h)+4,632-measure(h))}" y="${y+31}" class="edgeNo">${tidy(h)}</text>`
  }).join('')+`<path class="line dashed" d="M${x(sample)} 55V255"/><text x="${Math.min(x(sample),612-measure(sample)/2)}" text-anchor="middle" y="37">样本 ${tidy(sample)}</text><path d="M${x(mean)} 135V267" class="axis"/><text x="${Math.min(x(mean),612-measure(mean)/2)}" y="291" text-anchor="middle">均值 ${tidy(mean)}</text>`;
  return msg('样本'+(conform?'符合':'不符合')+'规格，'+(inside?'未越控制限':'越过控制限'),'双侧过程能力指数 Cpk≈'+tidy(cpk,3)+'。'+(cpk<1-eps?'按本模型，至少一侧的规格余量小于 3σ。':'均值两侧各有至少 3σ 的规格余量，仍需核对合同和实际分布。'),[metric('控制下限',lcl,unit),metric('控制上限',ucl,unit),metric('Cp',cp,'',3),metric('Cpk',cpk,'',3)],[
   point('先画两副界限','合同规定 '+tidy(low)+' 至 '+tidy(high)+' '+unit+'。近似控制限为 μ±3σ＝'+tidy(mean)+'±'+tidy(3*sigma)+'，即 '+tidy(lcl)+' 至 '+tidy(ucl)+' '+unit+'。',graph('示意按单值过程的三倍标准差绘制，虚线为样本。',sketch)),
   point('一个样本回答两个问题','样本值为 '+tidy(sample)+' '+unit+'。'+(conform?'就本项看符合规格。':'已不满足本项规格，须依约处置。')+(inside?'本点未越过控制限，仍须结合连串点、趋势与分组核对稳定性。':'越过控制限提示存在应调查的特殊原因，先查测量、设备、材料和批次。')),
   point('再看整个过程能力','假设过程稳定且近似正态。Cp＝规格宽度÷(6σ)＝'+tidy(cp)+'。Cpk 取两侧能力中较小值，用来考虑均值偏移。',table(['方向','分子','分母','指数'],[['靠近上限','USL−μ＝'+tidy(high-mean),3*sigma,cpu],['靠近下限','μ−LSL＝'+tidy(mean-low),3*sigma,cpl]],'CPU 与 CPL',indexes([cpu,cpl],cpk).map(i=>[i,3])))
  ],'合同给规格，过程数据给控制限。不同控制图的公式不同。这里用单值正态示例，若已发现异常，应先调查过程稳定性再解释能力指数。',{lcl,ucl,cp,cpk,conform,inside})
 }
 const qualityItem=(id,title,code,page,u,values,src,pair,note)=>variant(id,title,page,'求简化模型的控制限、Cp 与 Cpk。分别判断样本是否符合规格以及是否越过控制限。',{...at(src,pair),code,unit:u,fields:params(['规格下限','规格上限','均值 μ','标准差 σ','新样本'],values,u),hint:'质量验收看规格，过程信号看控制图。能力指数要考虑最近的规格界限。',note});
 add('quality','控制限与过程能力','分开产品是否达标、过程是否异常和长期能力。','12.5.2','target',[
  qualityItem('ticket','打印耗时越界了吗','12.5.2',375,'秒',[.8,1.6,1.25,.05,1.5],'第 12 章原创案例拓展',[12,1],'用均值 1.25 秒、标准差 0.05 秒重建案例给出的控制界限。'),
  qualityItem('library','跨馆结算承诺','20.4.2',590,'分钟',[40,54,50,2,55],'第 20 章原创案例拓展',[20,2],'为检验边界判断，补充了 55 分钟的观测值。'),
  qualityItem('center','均值偏移','20.4.2',590,'分钟',[6,14,10,1,12],'20.4.2 讲义拓展',null,'把均值从 10 改成 11，观察 Cp 与 Cpk 各怎样变化。')
 ],quality,0);
 function emv(s,f){
  const [p,a,c,q,b]=f,e=p*a/100,r=q*b/100,v=c+r,saving=e-v;
  return msg(eq(saving,0)?'两方案的期望成本相等':saving>0?'按期望成本，采取措施':'按期望成本，不采取措施','只考虑给出的货币因素。采取措施的期望节省为 '+tidy(saving)+' 万元。',[metric('不采取措施',e,price),metric('采取措施',v,price),metric('期望节省',saving,price),metric('费用平衡点',e-r,price)],[
   point('用同一个方向列期望值','本例将支出记为正数，取较小值。无事故时，不计额外损失。采取措施后，措施费用一定发生，不能再乘以故障概率。',table(['方案','确定费用','概率 × 损失','总期望成本'],[['原方案',0,p+'% × '+a,e],['有措施',c,q+'% × '+b,v]])),
   point('衡量措施值得花多少钱','风险期望损失由 '+tidy(e)+' 降至 '+tidy(r)+' 万元。两者相差 '+tidy(e-r)+' 万元。'+(e<r?'措施会提高期望损失，即使免费也无货币优势。':'若措施费正好等于该差额，则两方案期望成本相同。'),bar('期望成本对照',[['原方案',e],['有措施',v]],price)),
   point('补上决策条件','风险中性的期望准则只比较长期平均成本。实际建议还要看可承受的最大损失、业务中断、合同要求和措施可能引入的次生风险。')
  ],'比较前核对金额里是否已经包含方案费，避免漏加或重加。',{e,r,v,saving})
 }
 const exposure=(id,title,x,source,pair)=>variant(id,title,454,'只按期望货币损失判断是否采取措施。什么费用水平会使两种方案等价？',{...at(source,pair),end:457,fields:[field('原概率',x[0],0,100,'%'),field('原损失',x[1],0,100000,price),field('措施费',x[2],0,100000,price),field('措施后概率',x[3],0,100,'%'),field('剩余损失',x[4],0,100000,price)],hint:'固定措施费加发生概率乘残余损失，和不采用措施比较。'});
 add('emv','风险应对与期望成本','区分概率降低、损失降低和固定措施费。','15.6.2','scale',[
  exposure('case','降低设备故障损失',[30,20,2,30,4],'第 15 章原创案例',[15,1]),
  exposure('prob','降低发生概率',[30,20,2,10,20],'15.6.2 讲义'),
  exposure('balance','多花一万元会怎样',[20,40,5,10,30],'原创变式')
 ],emv,0);
 function team(s,[a,b]){
  const choose=n=>n*(n-1)/2,start=choose(a),next=choose(a+b);
  let image=[];
  if(a+b<=18){
   const pts=seq(a+b).map(i=>[320+131*Math.sin(2*Math.PI*i/(a+b)),160-131*Math.cos(2*Math.PI*i/(a+b))]);
   const wire=pts.flatMap(([x,y],i)=>pts.slice(0,i).map(([m,n])=>`<path class="${i>=a?'line':'edge'}" d="M${x} ${y}L${m} ${n}"/>`)).join('');
   image.push(graph('每两人一条。实心节点为新增成员。',wire+pts.map(([x,y],i)=>`<circle class="${i>=a?'take':'pt'}" cx="${x}" cy="${y}" r="10"/>`).join('')))
  }
  return msg('新增 '+(next-start)+' 条双向沟通渠道','加入后共有 '+(a+b)+' 人，理论上最多有 '+next+' 条双向渠道。',[metric('原渠道',start,'条',0),metric('新总量',next,'条',0),metric('新增',next-start,'条',0)],[
   point('先选计算口径','任意两人都能直接沟通，收发双方算同一条，故 n(n−1) ÷ 2。原 '+a+' 人有 '+start+' 条，现 '+(a+b)+' 人有 '+next+' 条。',...image),
   point('用分类相加复核','新旧成员之间有 '+a+' × '+b+'＝'+a*b+' 条。新人与新人之间还有 '+choose(b)+' 条，合计 '+(next-start)+' 条。')
  ],'题目若明确限定只能经项目经理传递，或要求有向渠道数，就不能直接照用全互连的双向公式。',{start,next})
 }
 add('channel','沟通渠道','同时用组合与分类计数防止漏算。','14.3.2','workflow',[
  variant('case','异地代表加入协调组',420,'任意两人之间均有一条双向渠道。求加入前、加入后和新增渠道数。',{...at('第 14 章原创案例',[14,1]),fields:[int('原有人数',6,1,1000,'人'),int('新增人数',2,0,1000,'人')],hint:'新增成员之间也要沟通。'})
 ],team,0);
// Routes also serve as stable backup keys. All solver inputs are numbers.
 const byKey=k=>L.find(m=>m.key===k);
 const entry=(k,x)=>byKey(k)?.sets.find(s=>s.id===x);
 const hash=s=>s.module+'-'+s.id;
 const path=(s,x='')=>typeof s==='string'?'major/lab/'+s+(x?'/'+x:''):'major/lab/'+s.module+'/'+s.id;
 const old=[{key:'crash',title:'关键路径与赶工',blurb:'调整压缩天数，在全部路径上找最低费用方案。',icon:'git-branch',group:0,page:332},
  {key:'irr',title:'内部收益率试算',blurb:'改变折现率，对照第 21 章练习第 2 题的选项。',icon:'chart-no-axes-combined',group:1,page:639}];
 const order=['evm','schedule','crash','pert','quality','channel','emv','contract','finance','irr','linear','transport','assign','dynamic','network','game','decision'];
 const topics=order.map(k=>byKey(k)||old.find(o=>o.key===k));
 const all=topics.flatMap(m=>m.sets||[]);
 const numbered=all.filter(s=>s.ex).sort((a,b)=>a.ex-b.ex);
 const keys=all.map(hash);
 const pageLabel=s=>s.page+(s.end?'–'+s.end:'');
 const pageLinks=n=>all.filter(s=>s.page<=n&&(s.end||s.page)>=n);
 const classLinks=code=>all.filter(s=>s.code===code);
 const sceneLinks=n=>all.filter(s=>s.casePair?.[0]===n);
 const ptitle=s=>s.source+'　'+s.title;
 const defaults=s=>({f:(s.fields||[]).map(x=>x.value),m:s.matrix?.m.map(r=>r.slice())});
 const specs=s=>[...(s.fields||[]).map((el,i)=>({...el,k:'p'+i})),...(s.matrix?s.matrix.m.flatMap((r,i)=>r.flatMap((v,j)=>v===null?[]:[{name:s.matrix.rows[i]+' · '+s.matrix.cols[j],value:v,k:numeric(i,j),min:s.matrix.min,max:s.matrix.max,step:s.matrix.step}])):[])];
 const normal=s=>Object.fromEntries(specs(s).map(t=>[t.k,String(t.value)]));
 function parse(s,provided){
  const {f,m}=defaults(s);
  for(const t of specs(s)){
   const value=String(provided[t.k]??'').trim().replace('−','-');
   if(!value||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)||!Number.isFinite(Number(value)))throw new RangeError('请为“'+t.name+'”填入有效数字。');
   const n=Number(value);
   err(n>=t.min&&n<=t.max&&(!Number.isInteger(t.step)||n%t.step===0),'“'+t.name+'”应为 '+t.min+' 至 '+t.max+' 之间的'+(t.step===1?'整数。':'数值。'));
   if(t.k.startsWith('p'))f[+t.k.slice(1)]=n;
   else{const [r,c]=t.k.slice(1).split('c');m[+r][+c]=n}
  }
  return {f,m}
 }
 function compute(s,input=normal(s)){
  const {f,m}=parse(s,input);
  const result=byKey(s.module).solve(s,f,m);
  result.answers=result.answers.map((x,i)=>({...x,id:'a'+i})).filter(x=>Number.isFinite(x.v));
  return result
 }
 const book=(s,d=db)=>d.pmLabs?.[hash(s)];
 function recover(d,records){
  d.pmLabs={};
  for(const s of all){
   const prev=records?.[hash(s)];
   if(!prev||typeof prev!=='object')continue;
   const keep=x=>typeof x==='string'&&x.length<48?x:'';
   const q={values:{},answers:{},status:['ok','review','draft'].includes(prev.status)?prev.status:'draft',tries:Number.isInteger(prev.tries)&&prev.tries>=0&&prev.tries<=1e7?prev.tries:0};
   for(const t of specs(s))q.values[t.k]=keep(prev.values?.[t.k]);
   for(const [key,v]of Object.entries(prev.answers||{}))if(/^a\d{1,2}$/.test(key))q.answers[key]=keep(v);
   if(!Number.isFinite(prev.at)||prev.at<0||prev.at>1e15)q.at=0;else q.at=prev.at;
   d.pmLabs[hash(s)]=q
  }
 }
 function include(add){
  add('pm','major/lab','高项专题','教材计算推演','运筹学 工程经济学 例题 计算 现金流量 可行域 最优解 错题 '+topics.map(m=>m.title).join(' '));
  for(const s of all)add('pm',path(s),'计算推演',ptitle(s),[byKey(s.module).title,s.code,'教材第 '+s.page+' 页',s.ask,s.hint,s.note,...(s.fields||[]).map(q=>q.name)].join(' '))
 }
 function linkList(u){
  const keys=[];
  const offer=(k,t,id)=>keys.push([t||byKey(k)?.title||'全部计算推演',k?path(k,id):'major/lab']);
  if(['10.5','10.7','10.8','10.9'].includes(u.section))offer('crash','关键路径与赶工');
  if(['7.2','21.1','21.3'].includes(u.section))offer('irr','净现值与内部收益率');
  if(['10.5','10.7','10.8','10.9'].includes(u.section))offer('schedule');
  if(['10.6','10.9','11.4'].includes(u.section))offer('pert');
  if(['10.8','11.3','11.5','11.6','11.7','18.7'].includes(u.section))offer('evm');
  if(['12.3','12.5','12.6','20.4','20.6'].includes(u.section))offer('quality',null,u.chapter===20?'library':undefined);
  if(['14.3','14.6'].includes(u.section))offer('channel');
  if(['15.6','15.7','15.11','18.8'].includes(u.section))offer('emv');
  if(['16.3','16.6','16.7'].includes(u.section))offer('contract');
  if(['7.2','7.4','21.1'].includes(u.section))offer('finance');
  if(u.section==='21.2'){
   const m=L.find(m=>m.code===u.code);if(m)offer(m.key)
  }
  if(u.code==='21.3')for(const s of sceneLinks(21))offer(s.module,'案例第 '+s.casePair[1]+' 问 · '+s.title,s.id);
  if(u.code==='21.3'||u.section==='21.1'||u.section==='21.2')offer('','第 21 章全部例题');
  return keys
 }
 function mini(s){
  const item=book(s),tag=item?.status==='ok'?'已通过':item?.status==='review'?'待复算':item?'有草稿':'';
  return href(path(s),`<span class="miniSource">${esc(s.source)}</span><b>${esc(s.title)}</b><span class="labState">${tag||'第 '+s.page+' 页'}</span>`,'miniEntry')
 }
 function pageBox(n){
  const a=pageLinks(n);if(!a.length)return '';
  return `<section class="panel pmSheet labPages"><div class="row pmTop between"><h2>本页计算推演</h2>${href('major/lab','全部题型','minor')}</div>${a.map(mini).join('')}</section>`
 }
 function chapterBox(n){
  if(n===21)return `<div class="panel pmData"><h2>工程经济与运筹学</h2>${href('major/lab','24 道编号例题与章末练习','pmPair')}${topics.filter(m=>m.group===1).map(m=>href(path(m.key),esc(m.title),'pmPair')).join('')}</div>`;
  const list=topics.filter(m=>m.key==='crash'?n===10:m.sets?.some(s=>+s.code.split('.')[0]===n));
  if(!list.length)return '';
  return `<div class="panel pmData"><h2>本章计算推演</h2>${list.map(m=>href(path(m.key,m.sets?.find(s=>+s.code.split('.')[0]===n)?.id),esc(m.title),'pmPair')).join('')}</div>`
 }
 function index(){
  const finished=all.filter(s=>book(s)?.status==='ok'),review=all.filter(s=>book(s)?.status==='review');
  const last=all.filter(s=>book(s)).sort((a,b)=>book(b).at-book(a).at)[0];
  const next=review[0]||last||all[0];
  const grid=g=>`<div class="labMenu">${topics.filter(m=>m.group===g).map(t=>{
   const count=t.sets?.filter(s=>book(s)?.status==='ok').length;
   return href(path(t.key),`<span>${I(t.icon,20)}<b>${esc(t.title)}</b></span><p>${esc(t.blurb)}</p><small>${t.sets?count+' / '+t.sets.length+' 已通过':'交互推演 · 第 '+t.page+' 页'}</small>`,'labTile')
  }).join('')}</div>`;
  return pmHead('lab','教材计算推演',topics.length+' 类推演 · 第 21 章全部 24 道编号例题与 6 道章末练习 · 参数可调整')+
   `<div class="pmGrid"><div class="stack"><section class="panel labBlock"><div class="row between"><h2>案例计算</h2>${href('math','随机计算专练','minor')}</div>${grid(0)}</section><section class="panel labBlock"><h2>工程经济与运筹学</h2>${grid(1)}</section>
   <section class="panel pmSheet labPages"><div class="row between pmTop"><h2>按教材题序查找</h2><small>第 21 章</small></div>
   ${numbered.map(mini).join('')}
   ${[1,2,3,4,5,6].map(i=>i===2?href(path('irr'),'<span class="miniSource">第 21 章练习 2</span><b>净现值与内部收益率</b><span class="labState">第 639 页</span>','miniEntry'):mini(all.find(t=>t.id==='q'+i))).join('')}</section></div>
   <aside class="pmAside stack"><section class="panel pmNow"><div class="row between"><h2>数值自测</h2><small>${finished.length} / ${all.length}</small></div>${meter(finished.length,all.length)}<p>${review.length?'还有 '+review.length+' 题待复算。':last?'上次练习':'建议从第 11 章开始。'}　${esc(next.title)}</p>
   <div class="buttons">${href(path(next),review.length?'复算第一题':last?'继续练习':'试算挣值','btn primary')}</div></section>
   ${review.length?`<section class="panel pmData"><h2>待复算</h2>${review.map(s=>href(path(s),esc(s.title),'pmPair')).join('')}</section>`:''}
   <section class="panel pmData"><h2>先独立算，再看步骤</h2><p>保留题设或改数值。输入你算出的结果，逐项核对，也可按步骤展开推导。只看答案不会计为通过。</p><p>数值自测按当前题设记录。改动后需重新核对，草稿、参数和结果会留在本浏览器。赶工和内部收益率提供即时推演，单独练习。</p>
   ${href(pmChapter(21),'第 21 章课程','pmPair')}${href('major/solutions','案例讲评','pmPair')}${href('major/print/lab','打印计算题纸与推导','pmPair')}</section></aside></div>`
 }
function fieldGrid(s,input){
  const write=({k,name,min,max,step,unit})=>`<input type="number" inputmode="${min<0?'text':step===1?'numeric':'decimal'}" autocomplete="off" data-lab-param="${k}" min="${min}" max="${max}" step="${step}" value="${esc(input[k])}" required aria-label="${esc(name+(unit?'，单位'+unit:''))}">`;
  const meta=specs(s),extra=meta.filter(o=>o.k[0]==='p');
  let body=extra.length?`<div class="labInputs">${extra.map(t=>`<label><span>${esc(t.name)}</span><span class="labField">${write(t)}${t.unit?`<small>${esc(t.unit)}</small>`:''}</span></label>`).join('')}</div>`:'';
  if(s.matrix){
   const {m,heading,rows,cols}=s.matrix;
   body+=`<div class="pmPan labMatrix" tabindex="0" role="region" aria-label="${esc(heading)}"><table class="pmLabTable"><caption>${esc(heading)}</caption>
   <thead><tr><th scope="col">项目</th>${cols.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
   <tbody>${m.map((a,i)=>`<tr><th scope="row">${esc(rows[i])}</th>${a.map((z,j)=>`<td>${z==null?'—':write(meta.find(t=>t.k===numeric(i,j)))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  }
  return body
 }
 function barChart({title,data,unit}){
  const amounts=data.map(z=>z[1]),lo=Math.min(...amounts,0),hi=Math.max(...amounts,0),span=hi-lo||1,zero=-lo/span*100;
  return `<figure class="labBars"><figcaption>${esc(title+(unit?' · '+unit:''))}</figcaption>${data.map(([t,v])=>{
   const size=Math.abs(v)/span*100,left=v>=0?zero:zero-size;
   return `<div><span>${esc(t)}</span><div class="labBar"><i style="left:${zero}%;"></i><b class="${v<0?'neg':''}" style="left:${left}%;width:${size}%"></b></div><strong>${tidy(v,3)}</strong></div>`
  }).join('')}</figure>`
 }
 function plot(o){
  if(o.data)return barChart(o);
  if(o.svg)return `<figure class="labChart"><div class="pmPan" tabindex="0"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(o.fig)}" viewBox="${o.view}">${o.svg}</svg></div><figcaption>${esc(o.fig)}</figcaption></figure>`;
  return `<div class="pmPan labTable" tabindex="0" role="region" aria-label="${esc(o.title||o.head.join('、'))}"><table class="pmLabTable">${o.title?`<caption>${esc(o.title)}</caption>`:''}
  <thead><tr>${o.head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${o.rows.map((r,i)=>`<tr>${r.map((v,j)=>{const hi=o.mark.some(([a,b])=>i===a&&j===b);return j===0?`<th scope="row" class="${hi?'lit':''}">${esc(human(v))}</th>`:`<td class="${hi?'lit':''}">${esc(human(v))}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`
 }
 function printStep({title,body,parts},i){
  return `<article class="labStep"><h3><span>${i+1}</span>${esc(title)}</h3><p>${esc(body)}</p>${parts.map(plot).join('')}</article>`
 }
 function result(r,n=r.steps.length){
  const done=n>=r.steps.length;
  return `<section class="panel labBlock labOutput" aria-label="计算过程">
  <div class="row between"><h2>计算过程</h2><small>${n} / ${r.steps.length} 步</small></div>
  ${r.steps.slice(0,n).map(printStep).join('')}
  ${done?`<div class="labConclusion"><h3>${esc(r.title)}</h3><p>${esc(r.explain)}</p></div>
  <p class="labTrap"><b>注意</b>　${esc(r.trap)}</p>`:''}
  <div class="labActions buttons">
  ${done?'':'<button type="button" class="btn primary" data-lab-go="next">下一步</button><button type="button" class="btn" data-lab-go="all">展开全部</button>'}
  <button type="button" class="btn" data-lab-go="hide">收起过程</button>
  ${done?'<button type="button" class="btn" data-lab-go="download">'+I('download',16)+' 本次推导</button>':''}
  </div></section>`
 }
 function inputChart(s,parsed){
  if(s.pos)return plot(netSvg(s,parsed.f));
  if(s.layers){
   let x=0;
   const A=s.layers.slice(0,-1).map((nodes,k)=>nodes.map(()=>s.layers[k+1].map(()=>parsed.f[x++])));
   return plot(layerGraph(s.layers,A))
  }
  return ''
 }
 function answerKey(t){
  return t.t+(t.u?'（'+t.u+'）':'')
 }
 function answers(r,row){
  const choices=r.raw.solutions?.length>1?'<p class="desc">有多组最优解。按同一组方案填写各项，任一完整最优解均可。</p>':'';
  return choices+`<div class="labInputs labAnswers">${r.answers.map((t,i)=>`<label><span>${esc(t.t)}</span><span class="labField"><input type="text" inputmode="text" data-lab-a="${t.id}" required maxlength="28" autocomplete="off" value="${esc(row?.answers?.[t.id]||'')}" aria-label="${esc(answerKey(t))}" aria-describedby="labCheck${i}" placeholder="${t.digits?'如需，留 '+t.digits+' 位':'整数'}">${t.u?`<small>${esc(t.u)}</small>`:''}</span><small id="labCheck${i}" class="labCheck"></small></label>`).join('')}</div>`
 }
 function compare(t,value){
  const str=String(value??'').normalize('NFKC').trim().replaceAll('−','-');
  const raw=t.u==='%'?str.replace(/%$/,''):str;
  if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))return false;
  const rounded=Math.round(Math.abs(t.v)*10**t.digits+1e-8)/10**t.digits*Math.sign(t.v);
  return Math.abs(Number(raw)-t.v)<=1e-7||Math.abs(Number(raw)-rounded)<=1e-7||t.digits>0&&Math.abs(Number(raw)-t.v)<.5*10**(-t.digits)-1e-10
 }
 function grade(r,values){
  const solutions=r.raw.solutions;
  const compareSet=(option=[])=>r.answers.map((t,i)=>{
   const j=i-r.answers.length+option.length;
   return compare(j<0?t:{...t,v:option[j]},values[i])
  });
  if(!solutions||solutions.length<2)return compareSet();
  return solutions.map(compareSet).sort((a,b)=>b.filter(Boolean).length-a.filter(Boolean).length)[0]
 }
 function answerRow(t){
  return t.t+'　'+tidy(Math.round(Math.abs(t.v)*10**t.digits+1e-8)/10**t.digits*Math.sign(t.v),t.digits)+' '+t.u
 }
 function readFrom(s,row){
  const input=row?.values||normal(s);
  try{
   const parsed=parse(s,input),ok=compute(s,input);
   return {ok,input,parsed}
  }catch(e){if(!(e instanceof RangeError))throw e;return {error:e.message,input}}
 }
 function view(k,x){
  const m=byKey(k);
  if(!m)return index();
  const s=entry(k,x)||m.sets[0];
  const row=book(s),{input,ok,error,parsed}=readFrom(s,row),u=pmFind(s.code);
  const mark=hash(s),pos=all.indexOf(s),next=all[pos+1]||all[0];
  const linked=pmSums(u);
  const inGroup=m.sets.map(o=>`<option value="${o.id}" ${o===s?'selected':''}>${esc(ptitle(o))}</option>`).join('');
  return `<div class="row between pmBack">${crumb('major/lab','教材计算推演')}${href('math','随机计算专练','link')}</div>`+
  heading(esc(m.title),m.blurb,`<label class="select labSelect"><select id="labModule" aria-label="切换计算题型">${topics.map(o=>`<option value="${o.key}" ${o===m?'selected':''}>${esc(o.title)}</option>`).join('')}</select>${I('chevron-down',16)}</label>`)+
  `<div class="pmGrid labGrid" id="pmLabKit" data-lab-id="${mark}">
  <div class="stack">
  <section class="panel labBlock">
  <div class="row between"><span class="pmMeta">${esc(s.source)}　·　教材第 ${pageLabel(s)} 页</span>${m.sets.length>1?`<label class="select labSelect"><select aria-label="切换例题" id="labVariant">${inGroup}</select>${I('chevron-down',15)}</label>`:''}</div>
  <h2 class="labTitle">${esc(s.title)}</h2>
  <p class="labAsk">${esc(s.ask)}</p>${s.note?`<p class="desc">${esc(s.note)}</p>`:''}
  <div id="labSketch">${ok?inputChart(s,parsed):''}</div>
  <div class="row between labInputHead"><h3>题设数据</h3><div class="buttons"><span id="labChanged" class="pmMeta"></span><button type="button" class="minor" data-lab-go="reset">${I('rotate-ccw',15)} 还原题设</button></div></div>
  <div id="labSource">${fieldGrid(s,input)}</div>
  <p id="labError" class="labError" role="alert" ${!error?'hidden':''}>${esc(error)}</p>
  </section>
  <section class="panel labBlock" id="labTest" ${!ok?'hidden':''}>
  <div class="row between"><h2>先算一遍</h2><span id="labMarker" class="pmMeta"></span></div>
  <p class="desc">先保留中间精度，最后按框内提示四舍五入。只填数值，百分比按 40 表示 40%。</p>
  <div id="labAnswerInputs">${ok?answers(ok,row):''}</div>
  <div class="labActions buttons"><button type="button" class="btn primary" data-lab-go="check">核对数值</button><button type="button" class="btn" data-lab-go="first">分步推导</button><button type="button" class="btn" data-lab-go="all">查看完整过程</button><button type="button" class="minor" data-lab-go="clear">清空作答</button></div>
  <div id="labMessage" role="status"></div>
  </section><div id="labOutput" hidden></div>
  <div class="row between">${href('major/lab','全部推演','link')}${href(path(next),'下一题 · '+esc(next.title),'btn')}</div>
  </div>
  <aside class="pmAside stack">
  <section class="panel pmData"><h2>想一想</h2><p>${esc(s.hint)}</p>
  <p class="desc">参数、作答与核对结果在本机自动保存。修改题设后，旧答案留作对照，需重新核对。当前题设与进度可随学习数据备份。</p></section>
  <section class="panel pmData"><h2>回到教材</h2>${pmLabPaper(path(s))}
  ${pmUnit(u,'讲义 · '+esc(u.code)+'　'+esc(u.title),'pmPair')}
  ${pmUnit(u,'播放视频 · '+esc(u.code),'pmPair',true)}
  ${href(pmPageIndex(s.page),'印刷第 '+s.page+' 页 · PDF 第 '+(s.page+15)+' 页','pmPair')}
  ${s.casePair?pmPlayLink(s.casePair[0],'原案例讲评 · 第 '+s.casePair[1]+' 问','pmPair',s.casePair[1]):''}
  ${k==='evm'?pmPracticeLink('lab2','挣值练习纸'):''}
  ${linked.map(c=>href('number/m_'+c.id+'_147','随机变式 · '+esc(c.name),'pmPair')).join('')}</section>
  ${m.sets.length>1?`<section class="panel pmData"><h2>同类题</h2>${m.sets.map(t=>href(path(t),`<span>${esc(t.title)}</span><small>${t===s?'当前':book(t)?.status==='ok'?'已通过':book(t)?.status==='review'?'待复算':esc(t.source)}</small>`,'pmPair'+(t===s?' on':''))).join('')}</section>`:''}</aside>
  </div>`
 }
function markdown(s,input=normal(s),depth=1,answers=true){
  const r=compute(s,input),{f,m}=parse(s,input),head='#'.repeat(depth),base='#pm/';
  const row=arr=>'| '+arr.map(x=>human(x).replaceAll('|','｜')).join(' | ')+' |\n';
  const tab=o=>(o.title?o.title+'\n\n':'')+row(o.head)+row(o.head.map(()=>'---'))+o.rows.map(row).join('')+'\n';
  let out=head+' '+ptitle(s)+'\n\n第 4 版第 '+pageLabel(s)+' 页　·　'+s.code+'　·　'+byKey(s.module).title+'\n\n'+s.ask+'\n\n';
  if(s.note)out+=s.note+'\n\n';
  if(f.length)out+=tab(table(['参数','题设'],s.fields.map((x,i)=>[x.name,tidy(f[i],8)+' '+x.unit])));
  if(m)out+=tab(readout(m,s.matrix.rows,s.matrix.cols,s.matrix.heading));
  out+='**提示**　'+s.hint+'\n\n';
  if(!answers)return out+r.answers.map(t=>'- '+answerKey(t)+'　________').join('\n')+'\n\n';
  for(const [i,t]of r.steps.entries()){
   out+=head+'# '+(i+1)+'　'+t.title+'\n\n'+t.body+'\n\n';
   for(const z of t.parts){
    if(z.head)out+=tab(z);
    if(z.data)out+=tab(table(['项目','数值'+(z.unit?'（'+z.unit+'）':'')],z.data,z.title))
   }
  }
  out+='**'+r.title+'**　'+r.explain+'\n\n'+r.answers.map(t=>'- '+answerRow(t)).join('\n')+'\n\n**注意**　'+r.trap+'\n\n';
  return out
 }
 function bind(){
  const root=$('#pmLabKit');
  if(!root)return;
  const s=all.find(q=>hash(q)===root.dataset.labId);
  if(!s)return;
  const d=db,id=hash(s);
  d.pmLabs??={};
  const cache=book(s)||{values:normal(s),answers:{},status:'draft',tries:0,at:0};
  const base=normal(s);
  let current=readFrom(s,cache),shown=0;
  const $x=sel=>$(sel,root),$$x=sel=>$$(sel,root),output=$x('#labOutput'),info=$x('#labMessage');
  const input=$x('#labSource'),tests=$x('#labAnswerInputs'),marker=$x('#labMarker');
  const changed=()=>Object.keys(base).some(k=>cache.values[k]===''||Number(base[k])!==Number(cache.values[k]));
  const mark=()=>{
   $x('#labChanged').textContent=changed()?'已改题':'原题设';
   marker.textContent=(cache.status==='ok'?'已通过':cache.status==='review'?'待复算':'作答中')+(cache.tries?' · 核对 '+cache.tries+' 次':'')
  };
  const store=()=>{
   d.pmLabs[id]=cache;cache.at=Date.now();mark();save()
  };
  const resetTips=()=>{
   info.textContent='';info.className='';
   for(const el of $$x('[data-lab-a]')){
    el.removeAttribute('aria-invalid');el.parentElement.classList.remove('passed','failed')
   }
   for(const x of $$x('.labCheck'))x.textContent=''
  };
  const show=(count,move=false)=>{
   shown=Math.min(current.ok?.steps.length||0,Math.max(0,count));
   output.hidden=!shown;
   output.innerHTML=shown?result(current.ok,shown):'';
   if(move&&shown){
    const u=(move==='last'?$$x('.labStep').at(-1):output);
    u.scrollIntoView({block:'start'});u.setAttribute('tabindex','-1');u.focus({preventScroll:true})
   }
  };
  const repaint=()=>{
   current=readFrom(s,cache);const problem=$x('#labError');
   problem.textContent=current.error||'';problem.hidden=!!current.ok;
   $x('#labTest').hidden=!current.ok;
   $x('#labSketch').innerHTML=current.ok?inputChart(s,current.parsed):'';
   tests.innerHTML=current.ok?answers(current.ok,cache):'';
   show(0);resetTips();mark()
  };
  function edit(){
   cache.values=Object.fromEntries($$x('[data-lab-param]').map(el=>[el.dataset.labParam,el.value]));
   cache.status='draft';cache.tries=0;repaint();store()
  }
  input.addEventListener('input',edit);
  tests.addEventListener('input',e=>{
   const k=e.target.dataset.labA;if(!k)return;
   cache.answers[k]=e.target.value;cache.status='draft';resetTips();store()
  });
  function check(){
   const result=current.ok;if(!result)return;
   const fields=$$x('[data-lab-a]');
   if(fields.every(t=>!t.value.trim())){
    info.textContent='先试着填写至少一项。也可直接选“分步推导”。';fields[0]?.focus();return
   }
   let correct=0,skipped=0;
   const verdict=grade(result,fields.map(el=>el.value));
   fields.forEach((el,i)=>{
    const target=result.answers[i],blank=!el.value.trim();
    const good=verdict[i];
    if(good)correct++;if(blank)skipped++;
    const check=$x('#labCheck'+i);
    check.textContent=good?'计算正确':blank?'待填写':'再算一次'+(target.digits?'，保留 '+target.digits+' 位':'，请填整数');
    el.setAttribute('aria-invalid',String(!good&&!blank));
    el.parentElement.classList.toggle('passed',good);
    el.parentElement.classList.toggle('failed',!good&&!blank);
    cache.answers[el.dataset.labA]=el.value
   });
   const passed=correct===fields.length;
   cache.status=passed?'ok':'review';cache.tries++;
   info.textContent='核对正确 '+correct+' / '+fields.length+'。'+(passed?'数值已通过，请再对照推导写出依据与结论。':(skipped?skipped+' 项未填。':'')+(result.raw.solutions?.length>1?'按最接近你填写内容的同一组最优解核对。':'')+'已加入计算区的待复算清单。可先尝试分步推导。');
   info.className=passed?'allGood':'needsWork';store()
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-lab-go]');if(!b)return;
   switch(b.dataset.labGo){
    case 'reset':{
     cache.values=normal(s);
     input.innerHTML=fieldGrid(s,cache.values);
     edit();break
    }
    case 'clear':cache.answers={};cache.status='draft';repaint();store();break;
    case 'check':check();break;
    case 'first':show(1,true);break;
    case 'next':show(shown+1,'last');break;
    case 'hide':show(0);$x('#labTest').scrollIntoView({block:'center'});$x('[data-lab-go="first"]').focus({preventScroll:true});break;
    case 'all':show(current.ok?.steps.length||0,true);break;
    case 'download':if(current.ok)download(s.source+'-'+s.title+'-计算推导.md',markdown(s,cache.values),'text/markdown;charset=utf-8');break
   }
  });
  tests.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}});
  const pick=$('#labVariant');if(pick)pick.onchange=()=>go(path(s.module,pick.value));
  $('#labModule').onchange=e=>go(path(e.target.value));
  mark()
 }
 return {topics,byKey,entry,path,all,index,view,linkList,include,bind,compute,book,recover,numbered,hash,normal,compare,grade,answerRow,markdown,ptitle,pageLabel,pageBox,chapterBox,sceneLinks,parse,result}
})();
