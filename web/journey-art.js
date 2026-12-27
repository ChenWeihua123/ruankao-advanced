'use strict';
/* 同一份逐帧目录服务在线课堂、离线 MP4、章内跳转和 SRT。a/b 是源时间，其余时间为全章位置。 */
const journeyArt=(()=>{
 const {svgFor,width}=weaveArt;
 const tools=(ops,p,o)=>bridgeArt.tools(ops,p,o,true);
 const pn=n=>String(n).padStart(2,'0'),fr=t=>Math.round(t*12),ms=t=>Math.round(t*1000/12);
 const name=n=>n<=24?'第 '+n+' 章':'考纲补充 '+(n-24);
 const [routes,boards]=pmJourneyData;
 const captions={intro:'公交案例',series:'教材微课',card:'逐页图解',clinic:'随堂辨析',end:'案例解答'};
 const stamp=(t,sep=',')=>[pn(Math.floor(t/3600000)),pn(Math.floor(t/60000)%60),pn(Math.floor(t/1000)%60)].join(':')+sep+String(t%1000).padStart(3,'0');
 const srt=(m,sep=',')=>m.cues.map(([a,b,s],i)=>(i+1)+'\n'+stamp(a,sep)+' --> '+stamp(b,sep)+'\n'+s+'\n').join('\n');
 const sec=(x,min)=>12*Math.max(min,Math.ceil(width(x)/5.1+1));
 const extra=['利益冲突与统计口径','申请还在等批准','必要条件和例外'];
 function make(n){
  const [theme,dur,words,conclusion]=routes[n-1],scenes=[],cues=[],title=PM.titles[n],units=PM.units.filter(u=>u.chapter===n);
  let ticks=0;
  function add(o){
   o.idx=scenes.length;
   o.start=ticks;o.stop=ticks+o.len;
   o.n=n;
   if(o.reveal)o.reveal+=ticks;
   if(o.solve)o.solve+=ticks;
   if(o.f){
    const shift=(ticks-o.a)*1000/12;
    o.cc=o.f.cues.filter(c=>c.a>=o.a/12-.001&&c.a<o.b/12-.001).map(c=>[Math.round(c.a*1000+shift),Math.min(ms(o.stop),Math.round(c.b*1000+shift)),c.s,c.spoken]);
    o.file=o.f.file+'.mp4'
   }
   if(o.cc)cues.push(...o.cc);
   scenes.push(o);ticks=o.stop
  }
  add({key:'intro',title:theme,kind:'intro',words,file:'deep/n'+n+'.m4a',len:dur,a:0,b:dur,cc:words.map(([a,s],i)=>[ms(a),ms(words[i+1]?.[0]??(dur-2)),s,true])});
  for(const u of units){
   const d=pmDash(u.code),a=fr(u.start),b=fr(u.stop);
   const f=pmReel.byID.get('series_'+pmDash(u.section)),unit=u.code+'　'+u.caption;
   add({kind:'series',key:'u'+d,title:unit,u,f,a,b,len:b-a});
   const rows=pmMargin.list(u),extraIndex=['25','26.1','26.2'].indexOf(u.code);
   const list=rows.length?rows:[{i:788+extraIndex,name:extra[extraIndex],title:extra[extraIndex],prompt:u.ask,clean:u.answer,reason:['利益冲突即便在打分后才发现，也不能自行销毁评分表。应保全评审过程，让有权且独立的人员决定后续处置。','has yet to do 表示尚未做。此处使用被动语态，变更申请仍在等有权者批准。题干只支持已登记，不能推出已授权或已执行。','把 only if 读成“只有满足条件才可能”。客户接受排除一个障碍，但还可能存在发布窗口、变更审批等其他限制。'][extraIndex]}];
   for(const row of list){
    const data=boards[row.i],reveal=sec(row.prompt,8),solve=reveal+sec(data.join(''),16);
    const len=solve+sec(row.clean+row.reason,16);
    add({kind:'card',key:'p'+(row.i+1),title:row.title,u,row,data,reveal,solve,len})
   }
   const test=pmClinic.byCode.get(u.code),start=fr(test.start),stop=fr(test.stop);
   add({kind:'clinic',key:'q'+d,title:unit,u,test,f:pmReel.byID.get('clinic_c'+n),a:start,b:stop,reveal:fr(test.reveal)-start,len:stop-start})
  }
  add({key:'end',kind:'end',title:theme,data:conclusion,len:sec(conclusion.join(''),20)});
  const count=k=>scenes.filter(o=>o.kind===k).length;
  return {n,title,theme,scenes,cues,ticks,seconds:ticks/12,units,cards:count('card'),byKey:new Map(scenes.map(o=>[o.key,o]))}
 }
 const all=Array.from({length:26},(_,i)=>make(i+1));
 const at=(m,x)=>m.scenes.find(o=>o.stop>x)||m.scenes.at(-1);
 const phase=(o,x)=>o.solve&&x>=o.solve?2:o.reveal&&x>=o.reveal?1:0;
 const heading=(o,x)=>o.kind==='card'?['合书试答','换个角度','核对答案'][phase(o,x)]:o.kind==='clinic'?['试一题','对答案'][phase(o,x)]:captions[o.kind];
 const tick=(o,x)=>o.kind==='intro'?o.start+Math.min(o.len-1,Math.floor(x-o.start)):o.start+Math.floor((x-o.start)/12)*12;

 const stopWords=['读情境','拆概念','看证据','试一题','回到现场'];
 function lineBus(t,x,y,n,scale=1){
  const {r,path,dot,mid}=t,k=scale,box=(a,b,w,h,c,rad=5)=>r(x+k*a,y+k*b,w*k,h*k,c,'',rad*k);
  box(-92,-66,184,63,'b',11);box(-91,-51,181,32,'m',4);
  for(const p of [-54,-17,20,56])box(p,-51,4,35,'b',1);
  box(-92,-13,183,9,'a',2);box(84,-15,8,7,'i',2);box(-92,-14,5,5,'u',1);
  for(const c of [-59,54]){
   dot(x+c*k,y-6*k,13*k,'x','b',2);dot(x+c*k,y-6*k,5*k,'u')
  }
  if(scale>=1.1)mid(x-35*k,y-35*k,pn(n),18*k,'i',29*k)
 }
 function opening(m,o,x,t,still){
  const {tx,r,mid,path,dot,right,text,rule}=t;
  const k=x/(o.len-1),y=373,q=still?.54:k;
  tx(64,61,'高项  /  全章串讲     '+name(m.n),27,'b');
  right(1216,61,m.title,27,'d',750);
  rule(64,103,1216,'l');
  tx(65,185,m.theme,63,'i',972,'start',700);
  right(1214,186,'线路  '+pn(m.n),27,'b',161,700);
  const heights=[39,66,103,74,58,35,89,104,143,68,82,93,48,58,106,136,92,65,39,82,61,108,94,143,89,74,58,107,65,90,45,109,76,120,69,49,107,48];
  for(let j=0;j<37;j++){
   const w=30,b=65+j*31,h=heights[(j+m.n)%heights.length];
   r(b,y-h,w,h,'c','',2);
   for(let a=0;a<Math.floor((h-14)/22);a++)if((a+j+m.n)%3!==2)r(b+7,y-h+8+a*22,13,7,(a+j)%4?'l':'y','',1)
  }
  rule(65,y,1214,'u',3);rule(65,y+14,1214,'l',2);
  for(let j=0;j<5;j++){
   const bx=134+j*252;
   path([[bx,386],[bx,448]],'l',3);
   if(j===0||j===4){
    r(bx-5,288,10,85,'u','',3);r(bx-24,277,48,37,'m','b',6,3);
    mid(bx,296,j?'终':'始',23,'b',35)
   }else{
    path([[bx-15,362],[bx-15,318],[bx+15,318],[bx+15,362]],'u',3);
    rule(bx-24,315,bx+24,'b',4)
   }
  }
  const bus=134+(1008*(q*q*(3-2*q))),bxReached=(j,b)=>b>=134+j*252;
  lineBus(t,bus,y-9,m.n,1.18);
  rule(134,448,1142,'l',4);rule(134,448,bus,'b',4);
  for(let j=0;j<5;j++){
   const a=134+j*252;
   dot(a,448,11,bxReached(j,bus)?'b':'x',bxReached(j,bus)?'b':'u',3);
   if(j===Math.min(4,Math.floor((bus-134)/252+.01)))dot(a,448,5,'m');
   mid(a,500,stopWords[j],29,bxReached(j,bus)?'i':'d',210)
  }
  r(60,564,1160,105,'c','l',12);
  const active=o.words.filter(([a])=>a<=x).at(-1)[1];
  mid(640,617,active,42,'i',1101);
 }
 function track(t,labels,part,y=253,h=142){
  const {r,mid,tx,dot,text,rule}=t;
  const sep=398;
  for(let j=0;j<3;j++){
   const x=62+j*sep,w=359,on=j===part;
   if(j)rule(x-39,y+h/2,x,'a',4);
   r(x,y,w,h,on?'m':'c',on?'b':'l',12,on?3:2);
   dot(x+w/2,y,20,on?'b':'y','x',2);
   mid(x+w/2,y,j+1+'',22,on?'x':'i',30);
   text(x+w/2,y+h/2+6,labels[j],36,325,h-37,on?'i':'b',true,25,'middle',1.3)
  }
 }
 function header(t,m,o,x){
  const {tx,r,mid,rule,right,dot}=t,idx=phase(o,x),card=o.kind==='card';
  tx(62,49,name(m.n)+'   /   '+m.title,26,'b',530);
  if(card)right(1217,49,(o.row.p?'第 '+o.row.p+' 页':'补充练习')+'     '+o.u.code,26,'d',520);
  else right(1217,49,'公交案例     '+pn(m.n)+' 线',26,'d',550);
  rule(62,88,1218,'l');
  tx(61,148,card?o.row.name:'回到现场  ·  '+m.theme,48,'i',920,'start',700);
  r(998,116,220,65,'m','a',31);
  mid(1108,148,heading(o,x),29,'b',194);
  if(card){
   let a=[o.start,o.reveal,o.solve][idx],b=[o.reveal,o.solve,o.stop][idx];
   const n=Math.ceil((b-x)/12);
   if(idx===0)right(1217,658,n+' 秒后看图解',24,'b',308);
   else if(idx===1)right(1217,658,n+' 秒后核对答案',24,'b',308);
   else right(1217,658,'下一步  ·  '+(m.scenes[o.idx+1].kind==='card'?'换一题':'随堂辨析'),24,'b',350);
   for(let j=0;j<3;j++){
    const x0=62+j*218,done=idx>j,active=idx===j;
    dot(x0+9,658,8,done?'b':active?'m':'x',done||active?'b':'u',3);
    tx(x0+33,658,['合书试答','换个角度','核对答案'][j],24,active?'i':'u',141);
   }
   r(62,694,1156,4,'l','',2);
   r(62,694,Math.round(1156*(idx+(x-a)/(b-a))/3),4,'b','',2)
  }else{
   rule(62,613,1217,'l');
   tx(62,660,'复述练习     先说结论，再用案例里的条件解释。',26,'d',958);
   right(1217,660,name(m.n)+'  /  完',25,'b',325)
  }
 }
 function subject(t,o,x){
  const {r,path,text,mid,dot,tx,rule,right}=t,idx=phase(o,x),row=o.row;
  const number=o.row?.i+1;
  if(idx===0){
   r(62,222,1156,354,'c','l',12);
   tx(104,275,'用一句话写下判断和依据',27,'b',770);
   const left=Math.ceil((o.reveal-x)/12);
   const len=(o.reveal-o.start)/12;
   const step=272/len;
   for(let j=0;j<len;j++)r(900+j*step,269,step-5,11,j<left?'b':'l','',3);
   text(103,427,row.prompt,51,1070,212,'i',true,30,'start',1.39)
  }else if(idx===1){
   const sec=Math.floor((x-o.reveal)/12);
   if(!calculation(t,number,sec))track(t,o.data,Math.min(3,Math.floor(sec/3)),241,130);
   text(65,502,o.data[3],37,1148,208,'i',false,26,'start',1.4)
  }else{
   r(62,212,1156,171,'m','a',12);
   text(101,297,row.clean,42,1070,133,'i',true,25,'start',1.34);
   tx(62,431,'判断依据',26,'b',198,'start',700);
   rule(197,431,1218,'l');
   text(63,534,row.reason,34,1152,154,'d',false,24,'start',1.36)
  }
 }
 function ending(t,o,x){
  const {text}=t;
  const j=Math.floor((x-o.start)/36);
  track(t,o.data,Math.min(3,j),232,122);
  text(64,489,o.data[3],38,1150,215,'i',false,27,'start',1.38)
 }
 const triples={"84":["固有×控制风险","0.5 × 0.2","检查风险","× 0.1","审计风险","1%"],"86":["抽查总数","100 笔","未签字","3 笔","样本偏差率","3 ÷ 100 ＝ 3%"],"234":["流动资产","260 万","流动负债","90 万","净占用","260 − 90 ＝ 170 万"],"254":["初始支出","143300 元","年费合计","57600 × 3","三年合计","316100 元"],"265":["计划数量","10 台","已装数量","6 台","完成率","6 ÷ 10 ＝ 60%"],"315":["批准的基准","20 天","± 10% 估算","18 至 22 天","5% 报告门槛","20 × 5% ＝ 1 天"],"320":["零时点","0","持续时间","4 天","最早完成","0 ＋ 4 ＝ 4"],"322":["最早区间","4 至 7","最迟区间","7 至 10","两端核对","7 − 4 ＝ 10 − 7"],"326":["每日产能","3 × 0.75 ＝ 2.25","总工作量","18 人日","净工作时间","18 ÷ 2.25 ＝ 8 天"],"329":["等权","21 ÷ 3 ＝ 7","最可能值权重为四","36 ÷ 6 ＝ 6","标准差近似","12 ÷ 6 ＝ 2"],"334":["紧前 EF 取大","4 与 7 → 7","本项工期 3 天","ES 7　EF 10","紧后 LS 取小","13 与 12 → 12"],"335":["本项最早完成","EF ＝ 6","紧后最早开始","8 与 11 取 8","自由时差","8 − 6 ＝ 2"],"336":["模拟总次数","10000 次","按期","8000 次","估计概率","8000 ÷ 10000"],"338":["均值相加","10 ＋ 14 ＝ 24","方差相加","9 ＋ 16 ＝ 25","标准化","（29 − 24）÷ 5"],"345":["计划价值与挣值","120 万与 96 万","进度偏差","96 − 120 ＝ −24","进度绩效指数","96 ÷ 120 ＝ 0.8"],"347":["三角平均","27 ÷ 3 ＝ 9","加权平均","51 ÷ 6 ＝ 8.5","标准差近似","5 ÷ 6 ≈ 0.83"],"348":["可压天数","6 − 3 ＝ 3","全部增费","2960 − 2600","单位成本斜率","360 ÷ 3 ＝ 120"],"349":["压缩 J 两天","2 × 100 ＝ 200","压缩 N 三天","3 × 120 ＝ 360","再压 G 或 M 一天","1 × 150 ＝ 150"],"353":["挣得进度","6 周","实际时间","8 周","时间绩效指数","6 ÷ 8 ＝ 0.75"],"359":["精确度","千元","准确度","± 10%","控制临界值","超支达 5%"],"360":["粗略量级","75 至 175 万","中心估计","100 万","确定性","95 至 110 万"],"371":["剩余按预算","50 ＋ 60","CPI 持续","50 ＋ 60 ÷ 0.8","两种效率持续","50 ＋ 60 ÷ 0.64"],"372":["剩余工作预算","100 − 40 ＝ 60","以 BAC 为目标","60 ÷ 50 ＝ 1.2","以 EAC 为目标","60 ÷ 75 ＝ 0.8"],"373":["实花 AC","80 万","重估 ETC","63 万","预计 EAC","80 ＋ 63 ＝ 143 万"],"374":["完工估算 EAC","162 万","尚需 ETC","162 − 98 ＝ 64","完工偏差 VAC","150 − 162 ＝ −12"],"375":["当前 CV","40 − 30 ＝ 10","预计 EAC","109 万","最终 VAC","100 − 109 ＝ −9"],"387":["预防收益","8 − 2 ＝ 6 万","净收益","6 − 3 ＝ 3 万","效益成本比","6 ÷ 3 ＝ 2"],"390":["需求总数","200 条","纳入计划","180 ÷ 200","已执行中通过","90 ÷ 100"],"420":["每人可投入","1800 × 0.8","理论需求","3600 ÷ 1440","整个人数取上界","2.5 → 3 人"],"461":["原有 12 人","66 条","加入后 14 人","91 条","增加通道","24 ＋ 1 ＝ 25 条"],"475":["概率刻度","0.7","影响刻度","0.5","风险评分","0.7 × 0.5 ＝ 0.35"],"488":["成本不超限","850 ÷ 1000","超限频率","15%","关键性指标","400 ÷ 1000"],"489":["六成概率分支","7000 × 0.6","四成概率分支","1000 × 0.4","改造净收益期望","4600 万美元"],"504":["受影响比例","11 ÷ 200 ＝ 5.5%","正好 10 项","10 ÷ 200 ＝ 5%","超过与达到","＞ 或 ≥"],"505":["盈利","10 × 0.4 ＝ 4","亏损","−8 × 0.3 ＝ −2.4","持平","0 × 0.3 ＝ 0"],"529":["买方分担","3 × 0.6 ＝ 1.8","比较价格与上限","12.8 与 12 取小","卖方结果","12 − 13 ＝ −1"],"530":["固定费用","13 ＋ 1 ＝ 14","激励费用","1 − 3 × 0.4","无下限时的支付","13 − 0.2 ＝ 12.8"],"554":["应到代表","10 人","实际到会","3 人","缺席人员","7 人是否反馈"],"587":["成本效益比","80 ÷ 100","效益成本比","100 ÷ 80","投资回报率","20 ÷ 80 ＝ 25%"],"592":["计划上限","50 × 1.1 ＝ 55","实际支出","56 万","超出上限","56 − 55 ＝ 1"],"641":["左尾","约 0.135%","正负三倍标准差内","约 99.73%","右尾","约 0.135%"],"643":["规格下限","14","均值及标准差","20 与 2","规格上限","26"],"646":["LCL","20 − 6 ＝ 14","CL","20","UCL","20 ＋ 6 ＝ 26"],"659":["现值","10000 ÷ 1.05","比较基数","10000 元","终值","10000 × 1.05"],"660":["每年利息","2 万 × 5%","三年利息","1000 × 3","本利和","23000 元"],"661":["初始本金","1000 元","年利率与期限","6% 与 5 年","复利终值","1000 × 1.06⁵"],"662":["已满两年","尚差 40 万","第三年回收","50 万","年内均匀流入","2 ＋ 40 ÷ 50"],"664":["第 0 期","−100","第 1 期现值","60 ÷ 1.1","第 2 期现值","60 ÷ 1.1²"],"665":["相同净现值","20 万","甲的 NPVR","20 ÷ 100","乙的 NPVR","20 ÷ 200"],"667":["第六年末缺口","90 万","第七年流入现值","120 万","插值","6 ＋ 90 ÷ 120"],"677":["经 D₁","5 ＋ 3 ＝ 8","经 D₂","6 ＋ 4 ＝ 10","记录最短后继","选 D₁"],"678":["经 B₁","3 ＋ 13 ＝ 16","经 B₂","4 ＋ 10 ＝ 14","还原路线","经 B₂ 再到 C₂"],"680":["投甲 0 万","余 400 万","投乙 200 万","余 200 万","投丙 200 万","余 0 万"],"689":["前两项","−5 ＋ 15","后两项","75 ＋ 15","加权期望","100 元"],"690":["方案甲","90 − 30k","两方案相等","37k ＝ 10","方案乙","100 − 67k"],"713":["已注册","10000 人","已预约","1000 人","已乘车","800 人"],"721":["人力需求","30 人","净供给","20 ＋ 4 − 2","缺口","30 − 22 ＝ 8"],"726":["实际到岗","8 人","成功率","8 ÷ 40 ＝ 20%","达成率","8 ÷ 10 ＝ 80%"],"755":["复用率权重三成","80 × 0.3","成效权重七成","90 × 0.7","加权得分","24 ＋ 63 ＝ 87"]};

 const barCases={
  369:[['PV',12],['EV',10],['AC',13]],370:[['PV',60],['EV',50],['AC',40]]
 };
 function calculation(t,num,sec){
  const {r,tx,mid,right,path,rule,dot}=t,part=Math.min(3,Math.floor(sec/3));
  if(triples[num]){
   for(let i=0;i<3;i++){
    const x=62+i*398,c=i===part;
    if(i)rule(x-39,300,x,'a',3);
    r(x,224,359,151,c?'m':'c',c?'b':'l',11,c?3:2);
    mid(x+179.5,265,triples[num][2*i],27,c?'i':'b',312);
    mid(x+179.5,327,triples[num][2*i+1],40,'i',321)
   }
  }else if(barCases[num]){
   const a=barCases[num],mx=Math.max(...a.map(([k,v])=>v));
   for(let j=0;j<3;j++){
    const [label,value]=a[j],y=243+58*j;
    tx(64,y,label,32,'b',71,'start',700);
    r(164,y-13,825,26,'m','',4);
    r(164,y-13,825*value/mx,26,j===part?'i':j===1?'b':'a','',4);
    right(1217,y,value+' 万元',30,'i',203,700)
   }
  }else if(num===668||num===691){
   const xs=num===668?[10,13,14]:[25,25.7854,26],ys=num===668?['6 万','近似零点','−2 万']:['2.2854 万','数值零点','−0.6101 万'];
   const midX=158+955*(xs[1]-xs[0])/(xs[2]-xs[0]);
   const axisY=315;
   rule(70,axisY,1217,'l',4);
   path([[158,225],[midX,axisY],[1113,345]],'b',4);
   for(let j=0;j<3;j++){
    const x=[158,midX,1113][j],y=[225,axisY,345][j];
    dot(x,y,j===part?12:9,'b','x',3);
    mid(j===0?144:x,j===0?269:j===1?223:266,ys[j],26,'d',240);
    mid(x,j===2?382:j===1?265:367,xs[j]+'%',32,'i',283)
   }
  }else if(num===2){
   const a=Math.min(3,Math.floor(sec/2.5)),n=8/2**a;
   for(let j=0;j<8;j++){
    const on=j<n,x=66+105*j;
    r(x,228,85,139,on?'m':'c',on?'b':'l',6,3);
    mid(x+42,267,String(j+1),28,on?'i':'u',50);
    dot(x+66,314,4,on?'b':'u')
   }
   mid(1061,263,'已判断 '+a+' 次',32,'b',280);mid(1061,333,'剩 '+n+' 扇门',34,'i',230)
  }else return false;
  return true
 }

 function scene(m,o,pos,still=false){
  const ops=[],t=tools(ops,{id:m.n},o);
  t.r(0,0,1280,720,'x','',0);
  const x=tick(o,Math.min(o.stop-1,Math.max(pos,o.start)));
  if(o.kind==='intro')opening(m,o,x,t,still);
  else{
   header(t,m,o,x);
   if(o.kind==='card')subject(t,o,x);
   else ending(t,o,x)
  }
  return ops
 }
 function svg(m,o,x,still=false){
  return svgFor(scene(m,o,x,still),heading(o,x)+' · '+o.title)
 }
 function frames(o){
  const a=[],step=o.kind==='intro'?1:12;
  for(let i=o.start;i<o.stop;i+=step)a.push(i);
  if(a.at(-1)!==o.stop-1)a.push(o.stop-1);
  return a
 }
 return {all,name,at,phase,heading,tick,scene,frames,svg,ms,srt,stamp,pn,captions,triples,barCases}
})();
