/* From the field to an exam question. When several answers look plausible, make the decisive constraint visible. */
function corePoints(kind,hot,s){
 const {j,q,a,info,k,b,g,show}=hot,t=clamp(q*1.42),u=out(t),v=ramp(q,.26,.78);
 const say=(msg,z=NIGHT,w=1116)=>lessonStrip(640,510,w,msg,z,30);
 if(kind==='flow3'){
  for(let h=-1;h<=1;h++){
   let x=179,y=319+108*h,z=h===0||j>=1,c=z?OCEAN:pl[3];
   alpha(z?1:.28,()=>{terminal(x,y,.665,c,1);ftext('0'+(h+2),x+78,y,26,INK)});
   line(309,y,411,y,c,5);line(411,y,534,319,c,5);
   if(z){
    let m0=secs*.59+.47*h+6;
    let r=m0%1;
    let f=mx(0,r-.34)/.66;
    let xx=r<.34?mix(309,411,r/.34):mix(411,534,f);
    packet(xx,mix(y,319,f),.39,h===0?GOLD:TEAL)
   }
  }
  let congestion=j>0;
  box(534,294,372,50,22,W,INK,4);
  for(let h=0;h<(congestion?5:1);h++)packet(congestion?566+49*h+3*hover(1.28,h):560+(secs*.54%1)*315,319,.38,congestion&&h%2===1?RED:GOLD);
  if(congestion){
   label('三台机器挤在同一条通道',717,222,W,INK,25,447,12);
   for(let n=0;n<3;n++)line(861+n*9,293,861+n*9,344,RED,4);
   warningIcon(734,411,.55+.048*hover(.79),GOLD);
  }else label('单机测试',696,222,W,OCEAN,26,290,12);
  arrow(918,319,992,319,INK,4,13);servers(1076,321,1.21,SEA);
  say(['一台借书机，1 秒内响应','三台机器同时使用，共用通道成了瓶颈','联动压测，才能发现单机测试看不到的问题'][j]);
  return true
 }
 if(kind==='loan'){
  let change=j===0?clamp((q-.39)*4):1;
  let cap=j===0?5+round(3*change):8;
  for(let side=0;side<2;side++){
   let x=350+side*576,ok=side===0||j===2&&q>.55,col0=ok?SEA:OCEAN;
   box(x-267,181,534,275,20,W);
   ftext(!side?'获批规则':ok?'升级后再试':'现场版本',x,226,30,col0);
   for(let i=0;i<8;i++){
    let xx=x+57*(i-3.5),yes=i<(side?ok?8:5:cap),focus=side&&i===5&&j===2;
    box(xx-23,291,46,79,6,yes?i%2?col0:NIGHT:pl[1]);
    if(yes||focus)ftext(i+1,xx,332,24,yes?W:MUTE);
    if(focus){if(ok)tick(xx,273,19,SEA);else cross(xx,273,19)}
   }
   if(j===2&&side)label(ok?'第 6 本，借出成功':'第 6 本，借出失败',x,414,ok?SEA:RED,W,24,448,11);
   else ftext('上限  '+(side?5:cap)+'  本',x,416,29,INK)
  }
  disk(638,319,33,GOLD);
  if(j===2&&q>.55)tick(638,319,29,INK);else ftext(j===0?'→':'≠',638,319,35,INK);
  say(['批准把上限从 5 本调整到 8 本','配置记录写明，哪个版本才包含这次变更？','核对现场版本，再用第 6 本书验证修复结果'][j]);
  return true
 }
 if(kind==='voting'||kind==='profit'){
  const votes=kind==='voting',values=votes?[4,3,2]:[9,6,2],w=802,base=233;
  const max=9,cap=votes?[4,5,9][j]:6;
  for(let h=0;h<3;h++){
   let y=base+h*90,score=values[h],tag=votes?'方案 '+['甲','乙','丙'][h]:['甲','乙','丙'][h]+'项目';
   let focused=votes?!h:j>0?h===1:!h;
   let tone=focused?SEA:OCEAN;
   box(56,y-39,1163,78,14,focused?W:'#ffffff97');
   ftext(tag,147,y,29,INK);
   for(let d=0;d<9;d++){
    let x=257+d*(w/9),z0=plus(.165*d+.11*h,.4),active=d<score&&z0>.1;
    if(votes){
     disk(x+27,y,29,active?tone:pl[1]);
     if(active)tick(x+27,y,27)
    }else{
     box(x,y-25,82,50,8,active?tone:pl[1]);
     if(active)ftext('¥',x+41,y,27,W)
    }
   }
   ftext(score+(votes?' 票':' 万'),1124,y,30,tone);
  }
  if(votes&&j>0){
   let x=243+w/9*cap;
   dash(x,171,x,461,RED,4,[11,7],-11*secs);disk(x,174,6,RED)
  }
  say(votes?['相对多数  ·  4 票领先，甲胜出','过半数  ·  至少 5 票，本次无人当选','一致同意  ·  需要 9 票'][j]:['只有一支队伍，三个项目只能选一个','选择甲，机会成本是另外两项中最高的 6 万元','乙和丙不能同时接，放弃的收益不能相加'][j]);
  return true
 }
 if(kind==='pass20'){
  if(j===0){
   vScene(326,317,.74,'food',q);
   bubble('怎样才算“轻松”呢？',866,295,W,INK,34,627,.018*hover(.91));
   say('“新生也能轻松点餐”  ·  怎么验收？');
  }else{
   let count=j===2?round(18*out(clamp(q*1.9))):0;
   box(45,184,837,266,17,W);
   for(let i=0;i<20;i++){
    let x=118+(i%10)*77,y=i<10?268:378;
    let on=i<count,c=on?SEA:OCEAN;
    alpha(plus((s[1]?.a||0)+.048*i,.4),()=>{
     disk(x,y-23,14,c);box(x-24,y-5,48,34,13,c);
     if(on){disk(x+19,y-19,13,GOLD);tick(x+19,y-19,14,NIGHT)}
    });
   }
   ftext(j===2?'1 分钟内下单成功':'首次使用',1045,248,29,INK);
   ftext(j===2?count+' / 20':'20 人',1045,331,58,SEA);
   if(j===2)label('通过门槛 90%',1045,407,W,INK,24,294,10);
   say(j===2?'至少 18 人在 1 分钟内独立下单，才算通过':'新生第一次使用，全程不给提示');
  }
  return true
 }
 if(['overlap','dummy','floats','burn','parallel'].includes(kind))return routeShow(kind,hot,s);
 if(['printer','credit','reserve','ev1','ev2','ev3','ev4'].includes(kind))return costShow(kind,hot,s);
 if(['darts','chart4','pdca'].includes(kind))return qualityShow(kind,hot,s);
 return typeof advancedShow==='function'&&advancedShow(kind,hot,s)
}

function routeShow(kind,hot,s){
 const {j,q,k,a}=hot;
 const speak=(t)=>lessonStrip(640,514,1124,t,NIGHT,29);
 const task=(x,y,w,c,t,fs=25)=>{
   box(x,y-34,w,68,13,c);ftext(t,x+w/2,y,fs,W,true,'center',w-20)
 }
 if(kind==='overlap'){
  const fe=j===0?0:j===1?clamp(q*1.85):1;
  const move=j<2?0:clamp((q-.13)*2.1);
  const sx=293,xe=869,sy=249,ey=390,dx=128*smooth(move);
  let first=419+dx,second=827+dx+86*fe;
  const watch=j===0?0:j===1?1:2;
  ftext('上架',133,sy,31,INK);ftext('登记',133,ey,31,INK);
  [sy,ey].forEach(y=>arrow(205,y,1182,y,pl[3],5,10));
  task(sx,sy,xe-sx,OCEAN,'图书上架');
  task(first,ey,second-first,SEA,'清点登记');
  if(j!==1){
    line(sx,sy+39,sx,ey,INK,4);arrow(sx,ey,first-8,ey,INK,4,12);
    disk(sx,sy+36,7,GOLD);label('SS',sx,sy-54,W,OCEAN,22,121,13)
  }
  if(j!==0){
    const end=mx(xe,second);
    line(xe,sy+35,xe,sy+59,INK,4);line(xe,sy+59,end+17,sy+59,INK,4);
    arrow(end+16,sy+59,end+16,ey-4,INK,4,12);
    disk(xe,sy+36,7,GOLD);label('FF',xe,sy-54,W,OCEAN,22,121,13);
  }
  speak(['开始到开始  ·  前项开始，后项才允许开始','完成到完成  ·  前项完成，后项才允许完成','这里给的是时间下限。满足依赖后，仍可选择晚一点'][watch]);return true
 }
 if(kind==='dummy'){
  let seen=j>0?1:clamp(q*2.74),v0=j===0?0:j===1?clamp(q*2.9):1;
  const nodes=[[136,326],[524,210],[524,430],[1104,317]];
  const edges=[[0,1,'读卡器到货'],[0,2,'服务器到货'],[1,3,'培训'],[2,3,'联机调试']];
  for(let h=0;h<edges.length;h++){
   let [a,b,t]=edges[h],[x,y]=nodes[a],[xx,yy]=nodes[b];
   let length=Math.hypot(xx-x,yy-y),dx=(xx-x)/length,dy=(yy-y)/length;
   let hue=h%2===0?OCEAN:SEA;
   let u=j>0?1:h%2===0?clamp(q*3.68):clamp((q-.28)*2.68);
   arrow(x+dx*36,y+dy*36,xx-dx*37,yy-dy*37,hue,5,13,u);
   if(u>.46)label(t,(x+xx)/2,(y+yy)/2-9,W,hue,25,292,11);
  }
  if(v0>0){
   let end=mix(246,391,v0);
   dash(524,246,524,end,INK,4,[10,9],-38*secs);
   if(v0>.24)chain([515,end-14,524,end,533,end-14],INK,4);
   label('虚活动  ·  0 天',654,322,GOLD,INK,23,210,11)
  }
  nodes.forEach(([x,y],h)=>chipNum(h+1,x,y,34,h===1?OCEAN:h===2?SEA:NIGHT,W))
  speak(['培训等读卡器，调试还要等服务器','从事件 2 连到事件 3，调试等两项都到齐','虚箭线只表达依赖关系，不花时间，也不占资源'][j]);return true
 }
 if(kind==='floats'){
  let free=j>1?1:j===1?smooth(clamp(q*2.16)):0,total=j===2?smooth(clamp((q-.19)*1.92)):0;
  const x=i=>287+115*i;
  for(let i=0;i<=7;i++){
   ftext(i===7?'第 7 天末':i,x(i),194,22,MUTE);
   dash(x(i),215,x(i),458,pl[3],3,[4,9])
  }
  for(let h=0;h<3;h++){
   let y=253+h*87;
   ftext(['小林','小周','小白'][h],164,y,29,INK);
   let start=[free*2+total,0,5+total][h],len=[3,5,1][h];
   if(h===0&&j>0)box(x(0),y-34,3*115,68,11,pl[3]);
   task(x(start),y,115*len,[OCEAN,SEA,NIGHT][h],['3 天','5 天','1 天'][h]);
   if(!h&&free>.03)label('晚 '+round(start)+' 天',x(start+3)+67,y,APRICOT,DARKGOLD,20,128,9)
  }
  if(j===2){arrow(x(6),375,x(7),375,ORANGE,4,12,clamp(total*1.25));ftext('期限',x(7)+47,428,21,DARKGOLD)}
  speak(['汇合时取较晚者  ·  max(3, 5)＝5 天','自由时差  ·  5−3＝2 天，未推迟小白最早开工','总时差  ·  还可借用后续的 1 天余量，共 3 天'][j]);return true
 }
 if(kind==='parallel'){
   let left=j===0?clamp((q-.39)*3.1):j===1?1:0,right=j===1?clamp(q*1.7):0,shared=j===2?clamp(q*2):0;
   let len0=round(9-left-shared),len1=round(9-right-shared);
   for(let i=0;i<2;i++){
    let y=i?395:245,solo=7-(i?right:left);
    ftext(i?'右路':'左路',121,y,28,INK);
    let length=84*(2-shared),start=208+length;
    box(209,y-36,9*84+3,72,11,pl[3]);
    task(208,y,length,pl[2],shared>.6?'1 天':'共用 2 天',24);
    task(start+3,y,84*solo,i?SEA:OCEAN,'分支  '+round(solo)+' 天');
    label((i?len1:len0)+' 天',1086,y,W,INK,29,220,16);
   }
   let total=mx(len0,len1);
   label('项目工期取较长者    '+total+' 天',640,320,NIGHT,W,26,543,12);
   speak(['只缩左路花 300 元  ·  右路仍要 9 天','分支各缩 1 天  ·  300 + 400＝700 元','改压共用活动  ·  500 元省 1 天，比各压一边少花 200 元'][j]);return true
 }
 if(kind==='burn'){
  const x=176,y=450,step=9.5,coords=[[241,20],[632,15],[1031,23]];
  for(let v of [5,10,15,20,25]){dash(x,y-v*step,1171,y-v*step,pl[3],2,[4,9]);ftext(v,x-35,y-v*step,21,STEEL)}
  arrow(x,y,1190,y,INK,4);arrow(x,y,x,174,INK,4);
  ftext('剩余点数',111,171,22,INK);
  for(let h=0;h<3;h++){
   let [xx,score]=coords[h],yy=y-score*step;
   ftext(['早晨','完成五点后','收工时'][h],xx,464,22,STEEL);
   if(h>j&&h!==0)continue;
   let p=h<j||h===0?1:smooth(clamp((q-.2)*1.78)),t=score,c=h===2?'#b45c1c':OCEAN;
   if(h>0){
    let [from,amount]=coords[h-1];
    t=mix(amount,score,p);line(from,y-step*amount,mix(from,xx,p),y-step*t,c,6);
    xx=mix(from,xx,p);yy=y-step*t
   }
   if(h===0||p>.15){
    disk(xx,yy,12,c,W,4);
    label(round(t)+' 点',xx,yy+(h===2?46:-45),W,c,26,136,12)
   }
  }
  lessonStrip(640,538,1085,['横轴是时间，纵轴是剩余工作量','完成 5 点  ·  20−5＝15 点','新增 8 点  ·  15＋8＝23 点，剩余工作量反而上升'][j],NIGHT,28);
  return true
 }
 return false
}

function costShow(kind,hot,s){
 const {j,q,k,a,b,info}=hot;
 const say=(t)=>lessonStrip(640,512,1129,t,NIGHT,29);
 if(kind==='printer'){
  const qty=round((j===0?30:0)+400*clamp(q*1.4));
  box(49,181,487,278,19,W);
  ftext('这个月印了',289,226,27,STEEL);
  local(291,325,()=>{
   box(-105,-51,210,87,17,INK);box(-108,-26,216,62,14,OCEAN);
   box(-74,-67,148,37,6,SKY);disk(79,1,7,GOLD);
   let h=20+31*((secs*1.34)%1);
   box(-65,7,130,h,5,LIGHT);line(-53,22,35,22,STEEL,3)
  });
  label(qty+' 张',294,417,NIGHT,W,25,223,16);
  for(let i=0;i<2;i++){
   let xx=894,y=253+i*133;
   box(xx-314,y-60,628,120,15,i>j?pl[1]:W);
   ftext(i?'按张计费':'固定租金',xx-283,y-19,27,STEEL,true,'left');
   ftext(i?'0.10 元 / 张':'按月收取',xx-283,y+24,24,MUTE,true,'left');
   if(i<=j)ftext((i?(qty*.1).toFixed(1):'500')+' 元',xx+261,y,42,i?SEA:OCEAN,true,'right');
   else ftext('？',xx+231,y,40,MUTE);
  }
  say(['专为本项目租用  ·  固定成本，也能直接归属','按印量收的费用随用量变化，属于可变成本','判断是否随产量变化，再判断能否直接归到项目'][j]);return true
 }
 if(kind==='credit'){
  let x=290,w=803,base=425;
  ftext('挣值确认方法',166,214,25,MUTE);
  for(let h=0;h<2;h++){
   let yy=289+h*123;
   label(h?'50/50':'0/100',166,yy,h?SEA:OCEAN,W,29,170,14);
   if(h>j){dash(x,yy,1115,yy,pl[3],3,[6,10]);continue}
   for(let d=0;d<3;d++){
    let xx=x+d*w/3;
    if(!h)ftext(['刚开工','进行中','完工'][d],xx+118,214,26,INK);
    let val=d===2?10:h?5:0,t=plus((s[h]?.a||0)+.64*d,.48);
    box(xx,yy-47,239,94,18,W);box(xx,yy+33-(val*6.6*t),239,14+val*6.6*t,11,h?AQUA:SKY);
    ftext(val+' 万',xx+119,yy,34,INK);
   }
  }
  say(['0/100 法  ·  完成前不确认挣值','50/50 法  ·  开始确认一半，完成再确认一半','预算同为 10 万元，依约定的规则确认挣值'][j]);return true
 }
 if(kind==='reserve'){
  const xs=[92,92+864,92+972],hues=[OCEAN,SEA,'#aa631f'];
  for(let i=0;i<3;i++){
    const x=253+i*390,active=i===j;
    box(x-167,182,334,120,16,active?NIGHT:W);
    ftext(['工作估算','应急储备','管理储备'][i],x,219,26,active?W:STEEL);
    let val=i<=j?[80,10,5][i]+' 万元':'?';
    ftext(val,x,263,32,active?GOLD:hues[i])
  }
  box(92,339,1026,52,14,pl[1]);
  for(let i=0;i<=j;i++){
   let f=plus(s[i]?.a||0,1.2);const v=[80,10,5][i];
   box(xs[i],339,v*10.8*f,52,8,hues[i]);
   if(f>.5)ftext(v,xs[i]+v*5.4,365,25,W)
  }
  if(j>=1){
   line(92,414,1064,414,SEA,4);line(92,398,92,414,SEA,4);line(1064,398,1064,414,SEA,4);
   label('成本基准  90 万元',545,424,pl[0],SEA,26,520,12)
  }
  if(j===2){ftext('另列',1163,413,24,DARKGOLD);arrow(1159,392,1125,366,DARKGOLD,3,8)}
  say(['成本估算还没加任何储备','成本基准 ＝ 80 ＋ 10 ＝ 90 万元','项目预算 ＝ 成本基准 90 ＋ 管理储备 5 ＝ 95 万元'][j]);return true
 }
 if(kind.slice(0,2)==='ev'){
  const eq={
   ev1:[['BAC = 100    AC = 50    EV = 40','CPI = EV ÷ AC = 0.8','单位为万元，实际花掉的比挣回的多'],['一次性偏差，剩余工作按原计划','EAC = AC + (BAC − EV)','50 + (100 − 40) = 110 万元'],['当前成本效率将会持续','EAC = BAC ÷ CPI','100 ÷ 0.8 = 125 万元']],
   ev2:[['剩余工作按预算计价','BAC − EV = 100 − 40','待完成的工作价值为 60 万元'],['两种效率同时影响剩余工作','CPI × SPI = 0.8 × 0.75','综合效率为 0.6'],['已花的 50 万元按实际值保留','AC + (BAC − EV) ÷ (CPI × SPI)','50 + 60 ÷ 0.6 = 150 万元']],
   ev3:[['原预算 100，已经挣了 40','BAC − EV = 100 − 40','剩下的工作价值 60 万元'],['原预算 100，实际花了 50','BAC − AC = 100 − 50','剩余资金只有 50 万元'],['为守住原预算，以 BAC 为目标','TCPI = (BAC − EV) ÷ (BAC − AC)','60 ÷ 50 = 1.2，每花 1 元要挣 1.2 元']],
   ev4:[['已发生的支出与剩余工作估算','AC = 50    ETC = 70','一个是实际值，一个是估计值'],['完工估算','EAC = AC + ETC','50 + 70 = 120 万元'],['完工偏差，原预算减去预计总数','VAC = BAC − EAC','100 − 120 = −20 万元，预计超支']]
  }[kind][j];
  const charts={
   ev1:[['挣值',40],['实际成本',50],['预计总额',[0,110,125][j]]],
   ev2:[['原预算',100],['已支出',50],['预计总额',[0,0,150][j]]],
   ev3:[['原预算',100],['剩余工作',60],['剩余资金',j>0?50:0]],
   ev4:[['已支出',50],['尚需',70],['预计总额',j>0?120:0]]
  }[kind];
  let width=491,xx=283;
  box(xx-width/2,181,width,375,17,W);
  ftext('金额（万元）',xx,222,24,STEEL);
  for(let i=0;i<3;i++){
    let x=xx+(i-1)*147,ratio=charts[i][1]/150;
    let h=plus(.18*i,.6);
    if(i===2)h=plus(a+.09,.52);
    let v=195*ratio*h,hue=i===0?OCEAN:i===1?SEA:'#925d28';
    box(x-44,283,88,193,9,BG);
    if(ratio>0){box(x-44,476-v,88,v,8,hue);ftext(charts[i][1],x,449-v,31,hue)}
    else ftext('?',x,389,31,MUTE);
    ftext(charts[i][0],x,512,25,INK)
  }
  box(566,181,665,375,17,W);
  label(b,896,231,pl[1],pl[2],27,580,15);
  ftext(eq[0],896,307,30,STEEL,true,'center',605);
  ftext(eq[1],896,388+7*(1-hot.show),34,INK,true,'center',610);
  let reveal=out(clamp((q-.21)*3.9));
  local(897,491+11*(1-reveal),()=>{
    box(-311,-44,622,88,14,NIGHT);
    ftext(reveal<=.04?'代入数值':eq[2],0,0,32,GOLD,true,'center',578)
  },1,0,.77+.23*reveal);
  return true
 }
 return false
}

function qualityShow(kind,hot,s){
 const {j,q,k,a,b,info}=hot;
 if(kind==='darts'){
   let x=341,y=350;
   for(let h=5;h>=0;h--)disk(x,y,33*h+21,h===0?RED:h%2?OCEAN:W);
   let points=[[-98,-32],[-115,-45],[-93,-65],[-85,-40],[-96,-48]];
   points.forEach(([xx,yy],i)=>{
    let at=.35+.65*i,amt=spring(at,.45);
    if(amt<=.1)return;
    local(x+xx+82*(1-amt),y+yy-54*(1-amt),()=>{
     line(0,0,52,-47,NIGHT,5);
     poly([25,-29,28,-46,59,-65,56,-49,71,-47,41,-29],GOLD,INK,1.5);
     disk(0,0,6,RED,W,2)
    },.9,i*.095-.25)
   });
   if(j>0){
    dash(x-98,y-51,x,y,NIGHT,3,[4,7],secs*9);
    label('偏离靶心',333,434,W,INK,23,253,11)
   }
   let u=j===2;
   if(u){
     box(628,180,582,227,16,W);
     for(let i=0;i<2;i++){
      const v=793+i*244;
      let hue=i?SEA:OCEAN;
      disk(v,266,64,pl[1],hue,5);
      for(let n=0;n<12;n++)line(v+cos(n*PI/6)*49,266+sin(n*PI/6)*49,v+cos(n*PI/6)*56,266+sin(n*PI/6)*56,hue,3);
      line(v,266,v-33,266,hue,6);
      let r=i*PI/6;line(v,266,v+sin(r)*43,266-cos(r)*43,ORANGE,5);disk(v,266,5,hue)
      ftext(i?'读数 09:05':'实际 09:00',v,366,27,INK)
     }
   }else{
    ftext(j?'离靶心有多远？':'五次落点靠近吗？',895,285,38,INK,true,'center',604)
   }
   lessonStrip(893,463,603,['精密度高  ·  落点集中','准确度低  ·  偏离目标','总是快 5 分钟，仍需校准'][j],NIGHT,29);return true
 }
 if(kind==='chart4'){
  let x=60,bx=712,y=466,w=570,h=214;
  box(x,187,699,359,19,W);
  const c=[OCEAN,SEA,'#7556b8','#9c5816'][j],start=154;
  if(j<3){
   arrow(start,y,bx+5,y,INK,3,12);arrow(start,y,start,y-h-20,INK,3,12);
   ftext(['人数','等车时长','等车时长'][j],x+78,217,21,STEEL);
   ftext(['等车时长（分钟）','雨量','采样时间'][j],x+520,508,24,INK)
  }
  if(!j){
   [1,4,7,4,2,1].forEach((d,i)=>{
    let u=plus(a+.23*i,1.1),val=d*h/7*u;
    const xx=start+9+88*i;
    box(xx,y-val-2,83,val,6,i===1?SEA:c);
    if(u>.6)ftext(d,xx+42,y-val-19,23,INK);
    if(i<4)ftext(i+'–'+(i+1),xx+41,y+35,21,MUTE)
   })
  }else if(j===1){
   const coords=[.1,.31,.22,.16,.34,.49,.31,.62,.44,.61,.5,.72,.83,.57,.94,.77,.65,.9,.98];
   for(let i=0;i<coords.length;i++){
    disk(start+34+i*26,y-23-coords[i]*h*.9,9*plus(a+i*.111,.34),i%3===0?TEAL:c)
   }
  }else if(j===2){
   const rows=[291,358,427];
   rows.forEach((yy,h)=>{dash(161,yy,676,yy,h===1?SEA:RED,3,[7,8],0);ftext(['上限','均值','下限'][h],706,yy,21,h===1?SEA:RED)});
   const marks=[345,397,319,385,356,374,389,342,303,347,312,378];
   let u=mn(marks.length,ceil(ramp(q,0,.71)*marks.length));
   for(let i=0;i<u;i++){
    let x1=176+i*43;
    if(i)line(x1-43,marks[i-1],x1,marks[i],c,4);
    disk(x1,marks[i],7,c)
   }
  }else{
    arrow(106,359,649,359,OCEAN,5,15);
    for(let h=0;h<4;h++){
     let yy=h%2?455:260,x1=120+(h>1?219:0),t=plus(a+.49*h,.58);
     arrow(x1,yy,x1+101,359,c,5,13,t);
     if(t>.48)label(['车辆','调度','人员','天气'][h],x1+19,yy+(h%2?24:-24),pl[1],INK,25,152,11)
    }
    label('延误',687,359,NIGHT,W,24,115,11)
  }
  label(b,996,248,c,W,31,345,16);
  para(['等一至两分钟的人有多少？','雨越大，等车时间越长吗？','过程随时间是否稳定？','可能是哪些原因造成的？'][j],989,360,385,32,3,INK);
  lessonStrip(994,483,409,info,NIGHT,27);
  return true
 }
 if(kind==='pdca'){
   let x=357,y=356;
   let selected=j===0?0:j===1?q<.52?1:2:3;
   for(let h=0;h<4;h++){
    let angle=-PI/2+h*PI/2,active=h===selected;
    let px=x+cos(angle)*171,py=y+sin(angle)*127;
    const el=r=>[x+cos(r)*171,y+sin(r)*127];
    let nodes=Array.from({length:23},(_,i)=>el(angle+.41+(1.57-.83)*i/22)).flat();
    chain(nodes,h<=selected?pl[2]:pl[3],5);
    arrow(...nodes.slice(-8,-6),...nodes.slice(-2),h<=selected?pl[2]:pl[3],5,13)
    disk(px,py,46,active?NIGHT:W);
    ftext(['P','D','C','A'][h],px,py-14,28,active?GOLD:pl[2]);
    ftext(['计划','实施','检查','处理'][h],px,py+17,20,active?W:STEEL)
   }
   local(x,y,()=>bookicon(0,0,1.06,OCEAN,.2*(1-hot.q)),1,0);
   let f=selected===1||selected===0;
   vScene(913,311,.75,f?'print':selected===2?'inspect':'plan',.07+q*.84);
   const t2=selected===2?'按同一口径抽样检查':selected===1?'试装定位夹':info;
   lessonStrip(912,493,555,t2,NIGHT,27);
   return true
 }
 return false
}

/* Work the choice with the learner. Each step of an example starts on its own speech cue. */
function advancedShow(kind,hot,s){
 const {i,j,q,k,info,b,show}=hot,slide=out(clamp(q*2.8)),t=ramp(q,.18,.88);
 const say=(txt=info,bg=NIGHT)=>lessonStrip(640,508,1115,txt,bg,30);
 const person=(x,y,k,r=1,name='')=>local(x,y,()=>{
  disk(0,0,35,W,k,3);disk(0,-8,11,k);box(-18,6,36,16,7,k);
  if(name)label(name,0,65,k,W,21,145,8,11);
 },r);
 if(kind==='score'){
  box(60,196,373,252,24,W);
  label('先看必备条件',247,239,OCEAN,W,27,320,11);
  for(let h=0;h<2;h++){
   let y=320+h*75;
   let on=cue(h?'证书':'现场',.06+.05*h);
   disk(122,y,24,on>.1?SEA:SKY);tick(122,y,24,W,on);
   ftext(h?'证书仍然有效':'明早现场到岗',169,y,28,INK,true,'left',246);
  }
  arrow(451,323,513,323,pl[2],5,12,plus(.1,.9));
  if(j===0){
   vScene(847,319,.77,'team',q);
  }else{
   for(let h=0;h<2;h++){
    let y=235+108*h,c=h?SEA:OCEAN;
    ftext((h?'成本得分':'经验得分'),627,y,27,INK);
    for(let d=0;d<10;d++){
     let on=j===2&&ramp(q,.03,.55)*10>d&&d<[9,7][h];
     box(719+d*36,y-25,32,50,6,on?c:W);
     if(on)tick(735+d*36,y,18,W)
    }
    label(h?'占 40%':'占 60%',1156,y,c,W,24,132,7,11)
   }
   if(j===2)ftext('9 × 0.6  ＋  7 × 0.4',850,425,36,INK);
   else ftext('同一量表，权重之和为 100%',868,425,27,STEEL);
  }
  say(['硬性条件缺一项，再多的加分也补不了','过门槛后，再比较候选人的经验和成本',cue('八点二',.93)>.1?'小林的加权得分  ＝  5.4 ＋ 2.8  ＝  8.2':'小林的两项得分分别为 9 分和 7 分'][j]);
  return true
 }
 if(kind==='team'){
  let join=cue('突然调来',.2,1.05),roll=cue('回到了/震荡阶段',.45,1.16);
  for(let a=-2;a<=2;a++){
   let newone=abs(a)===2,h=newone?join:1;
   if(h>.05)person(640+111*a,246-60*(1-h)+hover(.67,a*2)*3,newone?SEA:OCEAN,h);
  }
  if(join>.5)label('两名新同事加入',206,240,SEA,W,23,301,9);
  let bx=167,step=236;
  for(let h=0;h<5;h++){
   let x=bx+h*step,c=(roll<.55?3:1)===h;
   if(h!==4)arrow(x+86,415,x+step-83,415,STEEL,4,9);
   box(x-79,382,158,66,13,c?NIGHT:W);
   ftext(['形成','震荡','规范','发挥','解散'][h],x,416,30,c?W:INK);
  }
  let hx=bx+step*(3-2*roll);
  let hy=358-49*sin(PI*roll);
  if(roll>.1)bez(bx+step*3,358,bx+step*2.5,281,bx+step*1.5,281,bx+step,358,RED,4);
  disk(hx,hy+hover(1)*3,14,RED,W,4);say();
  return true
 }
 if(kind==='channel'){
   let pos=[],cx=420,cy=315,r=111;
   let shift=j===2?smooth(slide):0,formed=cue('经理也参加',.204,.5);
   for(let i=0;i<6;i++){
    let angle=mix((i/6-.25)*TAU,((i-1)/5-.25)*TAU,shift),rr=i?r:r*(1-shift);
    pos.push([cx+2.25*rr*cos(angle),cy+rr*sin(angle)]);
   }
   let n=0;
   for(let from=0;from<5;from++)for(let dest=from+1;dest<6;dest++){
    let h=n++,p0=j===0?0:j===1?clamp(q*1.92*15-h):1;
    const [x,y]=pos[from],[xx,yy]=pos[dest];
    let fade=from>0?1-shift:1;
    if(p0>0&&fade>.01)alpha(fade,()=>{
     line(x,y,mix(x,xx,p0),mix(y,yy,p0),from?pl[3]:OCEAN,from?3:4);
     if(h%3===0||j===2){
      let tick=(secs*.63+h*.31)%1;
      if(tick<p0)disk(mix(x,xx,tick),mix(y,yy,tick),6,from?STEEL:GOLD)
     }
    })
   }
   pos.forEach(([x,y],i)=>{if(i||formed>.02)person(x,y,i?SEA:OCEAN,i?.87:formed*1.07)});
   box(780,188,433,259,19,W);
   label(['参加人数','两两直接沟通','只和经理联系'][j],997,232,NIGHT,W,26,348,10);
   ftext(['1 ＋ 5','6 × 5 ÷ 2','6 − 1'][j],997,311,37,STEEL);
   ftext([formed>.11?'6 人':'5 名开发',ceil(clamp(q*1.92)*15)+' 条','5 条'][j],997,392,49,OCEAN);
   say(['把参加沟通的项目经理也计入人数','n 个人，两两直接沟通的渠道数为 n × ( n − 1 ) ÷ 2','当成员间没有直接联系时，数一数实际连线'][j]);
   return true
 }
 if(kind==='versions'){
  let fix=cue('再查十家/再查',.83,1.32),warn=cue('两个分馆',.36,.6);
  for(let i=0;i<10;i++){
   let x=196+(i%5)*222,y=i<5?252:395,old=(i===3||i===7)&&warn>.1&&fix<(i===3?.24:.73);
   let green=j===2&&fix>.1&&i<fix*10,ok=i<plus(.09,2)*10;
   let c=old?RED:green?SEA:OCEAN;
   box(x-93,y-61,186,122,14,W);
   ftext('分馆 '+String(i+1).padStart(2,'0'),x,y-30,23,STEEL);
   if(ok){
    disk(x-49,y+19,20,c);if(old)cross(x-49,y+19,15,W);else tick(x-49,y+19,21,W);
    ftext(old?'旧表':j===0?'已读':'新版',x+21,y+19,27,c)
   }
  }
  say(['10 份通知都送到，能证明都换好了吗？','打开提交记录，才发现还有 2 家用旧表','解决链接权限问题，再检查实际交回的版本'][j]);
  return true
 }
 if(kind==='swot'||kind==='grid'){
  let risk=kind==='swot',show1=cue('车辆老旧',.22),show2=cue('雨季',.58);
  let rows=risk?['司机熟悉地形','车辆老旧','新公路通车','雨季可能塌方']:['领导 · 令其满意','主任 · 重点管理','外围 · 适时监督','住户 · 随时告知'];
  let copy=risk?['S  优势','W  劣势','O  机会','T  威胁']:['高权力 / 低利益','高权力 / 高利益','低权力 / 低利益','低权力 / 高利益'];
  let xys=[],sel=risk?j<1?(show1>.1?1:0):j===1?(show2>.1?3:2):-1:[1,0,3,2][j];
  for(let i=0;i<4;i++){
   let x=444+i%2*450,y=i<2?243:384,c=[OCEAN,risk?RED:SEA,SEA,risk?RED:OCEAN][i];
   let vis=risk?[true,show1>.1,j>=1,show2>.1][i]:[1,0,3,2][i]<=j;
   let on=(risk&&j===2?i%2===1:i===sel)&&vis;
   box(x-218,y-64,436,128,14,on?c:W);
   ftext(copy[i],x,y-30,23,on?W:STEEL);
   if(vis){
    ftext(rows[i],x,y+19+5*hover(.67,i)*(on?.33:0),31,on?W:INK);
    if(on)disk(x-190,y-36,6,GOLD)
   }else dash(x-80,y+27,x+80,y+27,pl[3],4,[8,8],-secs*19)
  }
  if(risk){
   ftext('内部',145,247,30,INK);ftext('外部',145,394,30,INK);
   if(j===2){disk(893,314,26,GOLD);ftext('＋',893,314,33,INK)}
  }else{
   arrow(190,456,190,190,OCEAN,4,13);
   ftext('权',138,295,24,INK);ftext('力',138,330,24,INK);
   arrow(226,466,1110,466,OCEAN,4,13);
   ftext('利益',1166,444,24,INK)
  }
  say(risk&&j===2?'旧车遇上连续降雨，故障的可能性会怎样变化？':info);
  return true
 }
 if(kind==='clocks'){
  let end=1123,ev=740;
  let points=[147,ev,end],titles=['今天下单','下月断货','库存耗尽'];
  for(let h=0;h<3;h++){
   let x=points[h],on=[1,0,2][j]===h;
   let c=on?OCEAN:STEEL;
   if(h<2){
    let y=313;
    let hit=!h?j===0:j===2;
    line(x,y,points[h+1],y,pl[3],7);
    if(hit)line(x,y,mix(x,points[h+1],out(t)),y,k,10);
   }
   glyph(['签','箱','险'][h],x,231+hover(.63,h)*3,.59,c);
   disk(x,313,on?20:15,c,W,4);ftext(titles[h],x,380,28,c)
  }
  if(j!==1)label(j===0?'离事件还有多久？':'存量可支撑 10 天',j===0?446:928,254,W,INK,24,310,11);
  else{arrow(377,258,191,298,RED,5,12,slide);label('最晚行动时间',451,226,W,RED,25,257,11)}
  say(['邻近性  ·  事情发生的时间离现在有多近','紧迫性  ·  采取行动以前还剩多长时间','潜伏期  ·  事件发生到影响显现的时间'][j]);
  return true
 }
 if(kind==='emv'){
  let r=cue('四成',.13),yes=cue('期望净收益四万/期望净收益',.37);
  box(77,278,104,96,16,NIGHT);ftext('决策',129,326,29,W);
  line(181,326,316,256,SEA,4);
  line(181,326,316,411,j>0?OCEAN:pl[3],4);
  for(let h=0;h<2;h++){
   let y=193+122*h,c=h?RED:SEA,p=h?r:1;
   line(341,256,mix(341,591,p),mix(256,y,p),c,4);
   if(p>.08){
    label(h?'40%':'60%',479,h?305:205,W,c,24,112,10);
    box(591,y-29,220,59,12,c);
    ftext(h?'亏 5 万':'赚 10 万',701,y,29,W)
   }
  }
  chipNum('甲',332,256,38,SEA);chipNum('乙',332,411,38,j>0?OCEAN:pl[3]);
  if(yes>.01){
   box(858,193,333,116,14,W);
   ftext('6 万 − 2 万',1024,225,25,STEEL);
   ftext('4 万',1024,274,39,SEA)
  }
  if(j>0){
   line(372,411,mix(372,847,slide),411,OCEAN,4);
   label('确定收益',617,411,W,OCEAN,26,209,12);
   box(858,371,333,80,14,W);ftext('3 万',1024,411,33,OCEAN);
  }
  if(j===2)tick(1149,258,32,SEA,show);
  say(['甲的期望净收益 ＝ 60% × 10 ＋ 40% × (−5) ＝ 4 万元','乙的净收益确定为 3 万元','只比期望值选甲，再检查能否承受亏损 5 万元'][j]);return true
 }
 if(kind==='tornado'){
   if(j<2){
    let base=743;
    for(let h=0;h<3;h++){
     let y=232+86*h;
     let w=[357,209,65][h]*(j===1?1:h===0?plus(.59,1.62):h===2?cue('运费',.24,1.04):0);
     ftext(['设备单价','采购数量','运费'][h],190,y,27,INK);
     box(316,y-30,846,60,6,W);
     if(w>0){
      box(base-w,y-23,w,46,4,SEA);box(base,y-23,w,46,4,OCEAN);
     }
    }
    line(base,185,base,452,INK,4);
    if(j===1)arrow(1179,213,1179,427,RED,4,13,slide);
   }else{
    let at=808;
    box(69,190,1141,265,16,W);
    for(let h=0;h<21;h++){
     let height=182*Math.exp(-((h-10)**2)/29)*(h%2?.939:1);
     let x=100+h*52;
     box(x,417-height*plus(hot.a+h*.12,.56),41,height*plus(hot.a+h*.12,.56),4,x<at?SEA:ORANGE);
    }
    dash(at,199,at,432,INK,4,[11,8],secs*9);label('六月底',at,207,NIGHT,W,23,151,8);
    ftext('准时',243,260,29,SEA);ftext('逾期',1064,268,29,DARKGOLD);
   }
   say(['敏感性分析  ·  每次改变一个参数，观察成本变化','龙卷风图  ·  影响范围越大，横条越长，位置越靠上','模拟  ·  准时交货的次数 ÷ 模拟总次数  （示意）'][j]);return true
 }
 return typeof buyShow==='function'&&buyShow(kind,hot,s)
}
function buyShow(kind,hot,s){
 const {j,i,q,k,b,show,info}=hot;
 const riseVal=out(ramp(q,.1,.66));
 const say=(t=info,col=NIGHT)=>lessonStrip(640,510,1118,t,col,30);
 if(['fixed','award','ceiling'].includes(kind)){
  let pay=kind==='fixed',fp=kind==='ceiling',arr=pay?[[80,0,20],[80,10,0],[90,10,0]]:fp?[[100,10,0],[120,4,0],[120,2,0]]:[[100,10,0],[80,10,6],[80,10,6]];
  let lbl=pay?['固定总价','成本加固定费用','成本增加后']:fp?['目标价格','计算价格','实际支付']:['目标成本＋费用','节约后价格','买方应付'];
  const other=pay?'总价内的差额':fp?'利润':'节约奖励';
  const colors=[OCEAN,SEA,DARKGOLD];
  [pay?'实际成本':fp?'成本':'成本',pay?'固定费用':fp?other:'目标费用',pay||!fp?other:''].forEach((u,h)=>{
   if(!u)return;
   const x=249+h*332;
   disk(x-24,193,10,h===2?GOLD:colors[h]);ftext(u,x,193,24,STEEL,true,'left',262);
  });
  
  for(let h=0;h<3;h++){
   let y=259+80*h,src=arr[h],tot=src.reduce((a,b)=>a+b);
   box(50,y-33,1178,66,12,h===j?W:'#ffffff86');
   ftext(lbl[h],183,y,26,h===j?INK:STEEL,true,'center',251);
   if(h>j){line(324,y,1040,y,pl[3],4);continue}
   let p=328,spread=fp?5.76:6.32;
   if(!fp&&!pay&&h===1)spread=6.32;
   src.forEach((amt,a)=>{
    if(amt<1)return;
    let w=amt*spread,duration=h<j?1:out(ramp(q,.05+a*.112,.4+a*.112)),hue=a===2?GOLD:colors[a];
    box(p,y-24,mx(1,duration*w),48,5,hue);
    if(duration>.68&&w>34)ftext(amt,p+w*.5,y,w>42?24:21,a===2?DARKGOLD:W,true,'center',w-6);
    p+=w;
   });
   if(j===h&&q<.42)continue;
   let value=(!pay&&!fp&&h===1)?'奖 6 万':tot+' 万';
   ftext(value,1135,y,30,h===j?OCEAN:INK);
  }
  if(fp&&j===2){
    let x=328+122*5.76;
    dash(x,302,x,459,RED,4,[8,7],-secs*9);
    label('限价 122 万',995,194,RED,W,23,214,10);
  }
  say((pay?['范围和合同条件不变，按约定总价支付 100 万','合规实际成本 80 万 ＋ 固定费用 10 万 ＝ 90 万','费用仍为 10 万，合规成本增加到 90 万，合计 100 万']:fp?['目标利润 10 万，实际超支 20 万，卖方承担 30%','利润调整为 10 − 20 × 30% ＝ 4 万，计算价格 124 万','取 124 万与最高限价 122 万中的较小值，支付 122 万']:['目标成本 100 万 − 实际成本 80 万 ＝ 节约 20 万','卖方得 20 × 30% ＝ 6 万奖励，费用共 16 万','买方支付 80 ＋ 10 ＋ 6 ＝ 96 万元'])[j]);
  return true
 }
 if(kind==='claims'){
  let x0=151,w=326;
  let title=['事件发生','发意向通知','交报告和资料','监理作出回应'];
  let acts=[['从事件发生算起','发出书面索赔意向通知'],['从通知发出算起','提交索赔报告和有关资料'],['从监理收件算起','答复或要求补充资料']][j];
  label('教材程序示例',218,199,W,STEEL,23,295,12);
  for(let h=0;h<=3;h++){
   let x=x0+h*w,y=333;
   let col=h<j?SEA:h===j?OCEAN:pl[3];
   let progress=h<j?1:h===j?riseVal:0;
   if(h<3){
    line(x,y,x+w,y,pl[3],6);
    if(progress>.01){
     line(x,y,x+w*progress,y,col,7);
     if(h===j)disk(x+w*progress,y,13,GOLD,W,4);
     if(h===j){
      arc(x+w/2,260,45,-PI*.5,TAU*(mx(.001,progress)-.25),col,6);
      ftext('28 天',x+w/2,260,23,col);
     }else ftext('28 天内',x+w/2,270,24,col);
    }
   }
   disk(x,y,16,h<j+1?OCEAN:W,INK,4);
   if(h===j)disk(x,y,6,GOLD);
   ftext(title[h],x,405,27,h>j+1?MUTE:INK);
  }
  say(acts.join('，28 天内')+(j===2?'（依合同和法律）':''));
  return true
 }
 if(kind==='slack'){
   let x0=259,w=153;
   let late=cue('晚交场地/三天',.14,1.12);
   for(let h=0;h<5;h++){
    let x=x0+w*h;
    ftext('第 '+(h+1)+' 天',x+w/2,211,23,STEEL);
    box(x+4,249,w-8,66,11,j>0?SEA:pl[3]);
    if(j>0)ftext('余量',x+w/2,282,24,W);
    box(x+4,348,w-8,66,11,pl[1]);
   }
   ftext('总时差',152,282,28,INK);ftext('实际延误',152,381,28,INK);
   box(x0+4,348,mx(0,late*3*w-8),66,11,RED);
   if(late>.52)ftext('晚 3 天',x0+w*1.5,381,28,W);
   if(j>0){label('余 2 天',x0+4*w,381,W,SEA,25,256,10);tick(1119,283,42,SEA,slide0())}
   function slide0(){return j===1?riseVal:1}
   say(['要求顺延三天，先查这项工作还有多少余量','若延误可被现有时差完全吸收，总工期不因此延长','工期和费用分别举证，还要考虑责任归属和实际损失'][j]);return true
 }
 if(kind==='engagement'){
   let x0=155,w=241;
   let pos=[1,3],move=cue('调整围挡/安排现场',.72,.92);
   for(let h=0;h<5;h++){
    let x=x0+w*h;
    let current=h===1,should=h===3&&j>0;
    box(x-108,250,216,190,16,current?APRICOT:should?AQUA:W);
    ftext(['不了解','抵制','中立','支持','领导'][h]+'型',x,289,28,INK);
    if(current||should){
     chipNum(current?'C':'D',x,365,39,current?RED:SEA);
     label(current?'当前态度':'期望态度',x,202,current?RED:SEA,W,24,211,10)
    }
   }
   if(j>0){
    const start=x0+w+57,stop=x0+3*w-57;
    arrow(start,366,stop,366,OCEAN,5,12,j>1?1:riseVal);
    if(move>.01){disk(mix(start,stop,move),366,13,GOLD,INK,3);label('待验证',634,410,NIGHT,W,21,175,8)}
   }
   say(['店主反对招牌被挡，在“抵制型”下标记 C','希望他支持分时施工，在“支持型”下标记 D','看样、调整围挡、再次询问，确认是否真的转为支持'][j]);return true
 }
 if(kind==='accuracy'){
  const x=d=>173+116*(d-5),a=x(7.35),v=x(12),fy=345;
  line(x(5),fy,x(13),fy,INK,5);
  for(let h=5;h<=13;h++){
   line(x(h),fy-10,x(h),fy+11,INK,4);ftext(h,x(h),fy+42,25,STEEL)
  }
  ftext('天',1169,fy,28,INK);
  if(j===2){
   box(x(8),fy-14,mx(1,(v-x(8))*riseVal),28,8,TEAL);
   label('参考区间  8 至 12 天',x(10),278,W,SEA,26,360,11)
  }
  dash(a,251,a,344,OCEAN,3,[6,7],-16*secs);disk(a,fy,13,OCEAN,W,3);
  label('预计 7.35 天',a,223,OCEAN,W,24,244,11);
  if(j>0){
   dash(v,251,v,344,RED,3,[6,7],16*secs);disk(v,fy,13,RED,W,3);
   label('实际 12 天',v,223,RED,W,24,226,11);
   if(j===1){
    arrow(a+25,280,v-27,280,NIGHT,5,12,riseVal);
    label('相差 4.65 天',mix(a,v,.5),278,W,NIGHT,24,275,9);
   }
  }
  say(['写到小数点后两位，看起来很精确','小数位更多，不保证更接近真实结果','列出类似线路、估计区间和把握程度，一起说明'][j]);return true
 }
 if(kind==='stream'){
  let xx=145,w=990;
  const vals=[10,40,10],texts=['检修','等签字','等交接'];
  let y=332,cols=[SEA,OCEAN,LILAC];
  for(let h=0;h<3;h++){
    let size=vals[h]*w/60;
    let reveal=cue(['检修','等签字','交接'][h],.12*h,.71),center=xx+size/2;
    label(texts[h],center,y-89,W,cols[h],26,217,11);
    box(xx+2,y-36,size-4,72,8,pl[1]);
    if(reveal>.001)box(xx+2,y-36,(size-4)*reveal,72,8,cols[h]);
    if(reveal>.54)ftext(vals[h]+' 分钟',center,y,27,W);
    if(j>0&&h===1){
     let t=j===1?riseVal:1;
     line(xx+9,392,xx+size*t-9,392,INK,3);
     if(t>.3)ftext(j===2?'授权人员分时到场':'最长的一段在等签字',center,429,26,INK);
    }
    xx+=size;
  }
  say(['总耗时 10 ＋ 40 ＋ 10 ＝ 60 分钟，实际检修只用 10 分钟','把每段等待也画上去，看见改进的机会','保留必要安全检查，再看总耗时是否真的缩短'][j]);return true
 }
 if(kind==='lead'){
  let x0=134,w=253;
  let col=[OCEAN,SEA,RED][j];
  let begin=j===1?2:0,end=j===2?2:4;
  for(let h=0;h<5;h++){
   let x=x0+w*h;
   if(h!==4)line(x,255,x+w,255,pl[3],5);
   ftext('周'+['一','二','三','四','五'][h],x,204,24,INK);
   disk(x,255,h%2?9:15,h%2?MUTE:OCEAN,W,3);
   if(h%2===0)ftext(['提交申请','进车间','交车'][h/2],x,311,29,INK);
  }
  let start=x0+begin*w,length=w*(end-begin);
  box(start,367,length,67,13,W);box(start,367,length*riseVal,67,13,col);
  if(riseVal>.49)ftext(b+'  ·  '+(end-begin)+' 天',start+.5*length,399,30,W);
  say();return true
 }
 if(kind==='nps'){
  let n=[60,25,15],c=[SEA,STEEL,RED];
  for(let h=0;h<100;h++){
   let x=89+(h%20)*31,y=224+43*Math.floor(h/20),g=h<60?0:h<85?1:2;
   let m0=plus(.3+.063*h,.38);
   if(m0>.05)disk(x,y,11.6*m0,c[g]);
  }
  let state=['推荐者  9～10 分','中立者  7～8 分','贬损者  0～6 分'];
  for(let i=0;i<3;i++){
   let y=231+i*85;
   box(738,y-35,449,70,15,W);
   ftext(state[i],769,y,26,c[i],true,'left',286);ftext(n[i]+' 人',1119,y,28,c[i])
  }
  if(j>0){line(77,432,691,432,INK,3);label('分母 100 人',385,434,NIGHT,W,22,197,9)}
  say(j===2?'净推荐值  ＝  60 ÷ 100 × 100 − 15 ÷ 100 × 100  ＝  45':j?'中立者不参与相减，仍计入全部受访者':'100 位乘客，分为推荐者、中立者、贬损者');return true
 }
 return typeof mathShow==='function'&&mathShow(kind,hot,s);
}
function mathShow(kind,hot,s){
 const {j,q,info,b,k,show}=hot,run=out(ramp(q,.1,.7)),tick0=(q-.18)*1.3;
 const say=(t=info,bg=NIGHT)=>lessonStrip(640,510,1114,t,bg,30);
 if(kind==='cpk'||kind==='ucl'||kind==='tolerance'){
  let cap=kind==='tolerance',both=kind==='cpk';
  let ll=cap?9:both?490:7,rr=cap?11:both?510:13,mean=cap?10:both?502:10;
  let left=189,right=1088,fx=a=>mix(left,right,(a-ll)/(rr-ll)),m=both?502:10,point=fx(m);
  if(!cap){
   let unit=both?2:1;
   let xy=[left-50,392];
   let values=[];
   let top=148;
   for(let n=0;n<=180;n++){
    let u=mix(ll-.38*unit,rr+.38*unit,n/180),x=fx(u),y=392-top*Math.exp(-(((u-mean)/unit)**2)/2)*plus(.25,1.53);
    xy.push(x,y);values.push([x,y]);
   }
   xy.push(fx(rr+.38*unit),392);
   poly(xy,both?SKY:AQUA);
   for(let h=1;h<values.length;h++)line(...values[h-1],...values[h],both?OCEAN:SEA,3);
   line(78,392,1199,392,INK,4);
   for(let a of [ll,mean,rr]){
    let x=fx(a);
    dash(x,242,x,396,a===mean?OCEAN:RED,3,[9,7],-10*secs);
    ftext(a+(a===mean?(both?' 毫升':' 分钟'):''),x,429,26,INK);
    let ny=a===mean?193:226,tx=a===mean?'过程均值':(both?'规格':'控制')+(a===ll?'下限':'上限');
    label(tx,x,ny,W,INK,23,198,9)
   }
   if(both){
    [ll,rr].forEach((x,i)=>{
     let end=fx(x),from=point+(i?16:-16),y=301,d=abs(x-mean),col=i>0&&j===2?SEA:INK;
     let p=plus(i?.64:1.38,1.0);arrow(from,y,end+(i?-11:11),y,col,4,12,p);
     if(p>.85)label(d+' 毫升',mix(from,end,.52),y,col,W,24,136,8);
    });
   }else{
    if(j===0){
     label('白班',391,296,NIGHT,W,24,149,8);label('夜班',899,296,W,MUTE,24,154,8)
    }else for(let v of [-3,-2,-1,1,2,3]){
      line(fx(v+10),392,fx(v+10),381,INK,3);
    }
   }
   say((both?['距上限 8 毫升，距下限 12 毫升，均值偏向上限','标准差 σ ＝ 2 毫升，3σ ＝ 6 毫升','Cpk ＝ min(8，12) ÷ 6 ≈ 1.33，较近一侧决定结果']:['先按班次分层，分别看各组的用时','白班单次用时示意  ·  均值 10 分钟，标准差 1 分钟','单值示意  ·  10 ± 3 × 1，控制界限为 7 分钟和 13 分钟'])[j]);
  }else{
    let x0=fx(9),x1=fx(10),limit=fx(10.5),end=j?mix(x1,fx(11),j===1?run:1):x1;
    box(x0,289,fx(11)-x0,42,9,W);box(x0,289,limit-x0,42,9,AQUA);
    box(x0,298,x1-x0,24,6,SEA);if(j)box(x1,298,end-x1,24,6,end>limit?RED:OCEAN);
    dash(limit,212,limit,419,RED,4,[8,7],secs*11);
    disk(end,310,15,end>limit?RED:SEA,W,4);
    label('容忍上限  10.5 万',limit,207,RED,W,24,287,10);
    label('阶段预算 10 万',x1-17,398,NIGHT,W,25,232,11);
    if(j)label('预计 11 万',fx(11),398,W,RED,25,202,10);
    else ftext('9 万',x0,398,24,STEEL);
    if(j&&end>limit)warningIcon(1138,244,.55+.018*hover(1),GOLD);
    say(j===0?'阶段预算 10 万元，允许最多超出 5000 元':j===1?'预测越界就要报告，无须等到支出真正超标':'项目管理委员会重新评估继续投资的理由')
  }
  return true;
 }
 if(kind==='irr'){
  let x=129,y=316,w=612;
  arrow(x,450,x,186,INK,4,13);
  arrow(x-29,y,x+w+35,y,INK,4,13);
  let pts=[[214,214],[656,418]],t1=cue('提高到',.19),through=j===0?cue('负三万',.29,.88):1;
  for(let m=0;m<2;m++){
   let [xx,yy]=pts[m],z0=m?RED:SEA;
   if(m&&!t1)continue;
   dash(xx,yy,xx,y,z0,3,[6,8],-secs*12);
   disk(xx,yy,10,z0);label(m?'−3 万元':'＋3 万元',xx+117,yy,z0,W,23,177,9);
   ftext(m?'20%':'15%',xx,y+(m?-34:37),26,z0);
  }
  if(through>.01)line(...pts[0],mix(214,656,through),mix(214,418,through),OCEAN,5);
  if(j>0){
   disk(435,y,13,GOLD,INK,4);
   line(435,291,435,259,INK,3);
   label('约 17.5%',506,241,NIGHT,W,25,220,9)
  }
  ftext('净现值',905,218,27,STEEL);ftext('折现率',1106,218,27,STEEL);
  ['3 万元','−3 万元','0'].forEach((v,n)=>{
   if(n===2&&!j)return;
   const c=n===0?SEA:n===1?RED:OCEAN;
   box(818,249+n*72,383,61,12,W);
   ftext(v,903,280+n*72,27,c);
   ftext(['15%','20%','约 17.5%'][n],1100,280+n*72,27,c);
  });
  say(j===1?'线性插值  ·  15% ＋ 3 ÷ (3 ＋ 3) × 5% ＝ 17.5%':info);
  return true
 }
 if(kind==='payback'){
  let dyn=j===2,v=[-100,...(dyn?[60,50]:[66,60.5])],bal=[-100,-100+v[1],v[1]+v[2]-100];
  let title=['期初投资','第 1 年','第 2 年'];
  for(let h=0;h<3;h++){
   let x=263+376*h,c=h===0?RED:h===1?SEA:OCEAN,d=bal[h],live=h<=j+1;
   box(x-172,190,344,266,15,W);
   ftext(title[h],x,227,27,STEEL);
   if(live){
    ftext((v[h]>0?'＋':'')+v[h]+' 万',x,287,37,c);
    box(x-137,337,274,70,13,d>0?AQUA:APRICOT);
    ftext(d>0?'累计转正 '+d+' 万':'还差 '+abs(d)+' 万',x,372,25,INK)
   }else for(let d=-1;d<2;d++)disk(x+20*d,298,4,pl[3]);
   if(h<2){let y=308;
    disk(x+188,y,21,NIGHT);arrow(x+179,y,x+197,y,W,3,7,plus(.3+h*.57,.65))
   }
  }
  say(j===2?'按 10% 折现  ·  1 ＋ 40 ÷ 50 ＝ 1.8 年':j===1?'假设年内均匀回收  ·  1 ＋ 34 ÷ 60.5 ≈ 1.56 年':'第一年回收 66 万元，距收回全部投资还差 34 万元');
  return true
 }
 if(kind==='interest'||kind==='npvr'||kind==='pw'){
   let single=kind==='interest',pv=kind==='pw';
   let rows=single?[['单利','8000','＋ 400','＋ 400','8800 元'],['复利','8000','＋ 400','＋ 420','8820 元']]:pv?[['甲','30 万','＋ 11 ÷ 1.1','40 万元'],['乙','41 万','＋ 0','41 万元']]:[['第 1 笔','50 万','今天投入','50 万元'],['第 2 笔','55 万','折现 ÷ 1.1','50 万元']];
   let head=single?['方法','本金','首年利息','次年利息','两年本利和']:pv?['设备','现在付','后付折现','费用现值']:['投资','名义金额','换算','投资现值'];
   const cx=t=>(single?[158,344,569,801,1073]:[171,425,732,1071])[t];
   head.forEach((t,i)=>ftext(t,cx(i),212,25,STEEL));
   rows.forEach((r,d)=>{
    let y=294+108*d,col0=d===0?OCEAN:SEA;
    box(55,y-46,1170,92,14,W);
    r.forEach((v,i)=>{
     let last=i===r.length-1;
     if(single&&d>0&&j===0&&i>1)return;
     if(!single&&j===0&&last&&q<.69)return;
     if(i===0){label(v,cx(i),y,col0,W,27,190,10);return}
     let active=single&&d===1&&j>0&&i===3;
     if(active)box(cx(i)-93,y-31,186,62,12,GOLD);
     ftext(v,cx(i),y,last?34:30,last?col0:INK,true,'center',single?207:278)
    });
   });
   if(pv&&j===2)tick(1180,295,22,SEA,show);
   say(single&&j===2?'多出的 20 元，来自第一年 400 元利息再生利息':info);return true
 }
 return typeof optimizeShow==='function'&&optimizeShow(kind,hot,s);
}
function optimizeShow(kind,hot,s){
 const {j,q,b,show,info}=hot;
 const say=(t=info)=>lessonStrip(640,511,1146,t,NIGHT,30);
 const explain=(title,rows,u=rows.length,start=736,width=465)=>{
   box(start,190,width,265,17,W);label(title,start+width*.5,230,NIGHT,W,25,width-34,10);
   let gap=mn(52,170/rows.length);
   rows.forEach((h,d)=>{
    let y=365+gap*(d-(rows.length-1)/2);
    if(d<u)ftext(h,start+width*.5,y+6*(1-(d===u-1?show:1)),gap>48?29:25,d===u-1?OCEAN:INK,true,'center',width-34);
    else line(start+width*.34,y,start+width*.66,y,pl[3],4);
   });
 };
 const matrix=(columns,rows,cells,colors={},opts={})=>{
   const {x=228,y=284,w=150,h=72,fs=29,offset=132}=opts;
   for(let g=0;g<columns.length;g++)ftext(columns[g],x+w*g,y-h*.91,24,STEEL,true,'center',w-10);
   rows.forEach((v,r)=>{
    ftext(v,x-offset,y+h*r,25,INK,true,'center',offset*1.26);
    columns.forEach((_,c)=>{
     let X=x+w*c,Y=y+h*r,k=colors[''+r+c],str=cells[r][c];
     box(X-w*.5+3,Y-h*.5+3,w-6,h-6,10,k||W);
     if(str!=null)ftext(str,X,Y,fs,!k||[GOLD,SKY,AQUA,APRICOT].includes(k)?INK:W,true,'center',w-18);
    });
   })
 };
 if(['feasible','optimal'].includes(kind)){
  let solve=kind==='optimal';
  let X=v=>112+78*v,Y=v=>430-39*v;
  const a=solve?1:plus(.16,1.32),u=solve?1:plus(1.7,1.3);
  for(let t=1;t<7;t++){
   line(X(t),Y(0),X(t),Y(6),pl[1],2);
   line(X(0),Y(t),X(6.3),Y(t),pl[1],2)
  }
  if(solve||j>0)alpha(solve?1:plus(hot.a,.89),()=>poly([X(0),Y(0),X(5),Y(0),X(4),Y(3),X(0),Y(5)],AQUA));
  arrow(X(0),Y(0),X(0),Y(6.35),INK,4,11);
  arrow(X(0),Y(0),X(7),Y(0),INK,4,11);
  ftext('y',X(0)-39,Y(6.02),26,INK);ftext('x',X(7)+22,Y(0),26,INK);
  [3,5].forEach(v=>ftext(v,X(0)-27,Y(v),22,STEEL));
  [0,4,5].forEach(v=>ftext(v,X(v),Y(0)+26,22,STEEL));
  line(X(0),Y(5),X(a*6.12),Y(5-3.06*a),OCEAN,5);
  if(u>.06)line(X(3),Y(6),X(3+2*u),Y(6-6*u),SEA,5);
  if(j>0||solve){
    for(let [xx,yy]of [[0,5],[4,3],[5,0]])disk(X(xx),Y(yy),9,NIGHT,W,2);
    if(j===2){
     let value=solve?25:mix(5,25,smooth(clamp(q*1.6)));
     let ax=mx((value-3*6)/4,0);
     dash(X(ax),Y((value-4*ax)/3),X(value/4),Y(0),RED,4,[13,7],secs*12);
     if(value>24.6){disk(X(4),Y(3),13,GOLD,INK,3);label('(4，3)',X(4)+103,Y(3)-15,NIGHT,W,24,147,9)}
     if(!solve)arrow(211,372,318,301,RED,4,12,show)
    }
  }
  if(!solve)explain(['资源边界','共同满足的区域','目标函数'][j],['x ＋ 2y ≤ 10','3x ＋ y ≤ 15',j===2?'最大化  4x ＋ 3y':'x ≥ 0，y ≥ 0'],j?3:2);
  else explain(['两条约束取等号','第二式乘 2，再相减','比较各顶点收益'][j],j===2?['(0，5) → 15','(5，0) → 20','(4，3) → 25']:j?['6x ＋ 2y ＝ 30','5x ＝ 20','x ＝ 4，y ＝ 3']:['复核  x ＋ 2y ＝ 10','机时  3x ＋ y ＝ 15'],j?3:2);
  say(solve?['两条边界相交，意味着两种资源都被用完','6x ＋ 2y 减去 x ＋ 2y，得到 5x ＝ 20','4 × 4 ＋ 3 × 3 ＝ 25，收益 2.5 万元'][j]:['把复核时间与机时的上限分别画出来','两种任务的批数都非负，再取两个限制的公共部分','向收益增加的方向平移，最后接触可行域的点给出最优解'][j]);return true
 }
 if(['cycle','potential'].includes(kind)){
  const cost=kind==='potential',c0=cost?{'00':GOLD,'01':SEA,'11':SEA,'10':SEA}:{'00':RED,'01':SEA,'10':j?SEA:null,'11':j?RED:null};
  let values=cost?[[1,3],[2,8]]:[['−1 件','＋1 件'],[j?'＋1 件':'',j?'−1 件':'']];
  matrix(cost?['甲馆 · −3','乙馆 · 3']:['甲馆','乙馆'],cost?['一仓 · 0','二仓 · 5']:['一仓','二仓'],values,c0,{x:322,w:194,offset:190,y:283,h:100,fs:32});
  if(cost){
    explain(j===0?'有运量格的单位运费':'空格检验数',['行位势 ＋ 列位势','减去该格单位运费','0 ＋ (−3) − 1 ＝ −4'],j+2);
    say(['有运量时，行位势与列位势相加等于单位运费','一仓到甲馆处于空格，算出检验数 −4','按本例的符号约定，已无正检验数，不能再降费用'][j])
  }else{
   if(j>0){
    arrow(648,271,648,396,STEEL,4,12,show);
    if(j===2)label('行列合计不变',413,454,W,INK,23,275,10)
   }
   explain(j<2?'运量一增一减':'按单位运费计算',j<2?['一仓  −1 ＋ 1 ＝ 0','二仓  +1 − 1 ＝ 0','两馆收到的总数不变']:['增加  3 ＋ 2 ＝ 5 元','减少  1 ＋ 8 ＝ 9 元','净变化  −4 元'],[1,3,3][j]);
   say();
  }
  return true
 }
 if(kind==='reduce'||kind==='assign'){
  const first=kind==='reduce';
  const orig=[[4,1,3],[2,0,5],[3,2,2]],row=[[3,0,2],[2,0,5],[1,0,0]],colM=[[2,0,2],[1,0,5],[0,0,0]],next=[[1,0,1],[0,0,4],[0,1,0]];
  let chosen=['01','10','22'];
  let view=first?[orig,row,colM][j]:j===0?colM:j===1?(q>.67?next:colM):q>.45?orig:next;
  let c={};
  if(first){
   for(let d=0;d<3;d++)c[j===2?d+'0':'0'+d]=[OCEAN,SEA,SEA][j]
  }else if(j===0)c={'01':RED,'11':RED};
  else if(j===1&&q<=.67)c={'00':SKY,'02':SKY,'10':GOLD,'12':SKY,'21':APRICOT};
  else chosen.forEach(h=>c[h]=SEA);
  matrix(['岗位 1','岗位 2','岗位 3'],['甲','乙','丙'],view,c,{x:243,y:267,w:159,h:75,offset:137,fs:30});
  if(!first&&j===1&&q<=.67){
   line(402,238,402,450,RED,4);line(172,417,627,417,RED,4);
  }
  let phrases=first?[['甲  4、1、3','每行只能取一格','每列也只能取一格'],['行最小值 1、0、2','甲行同时减去 1','每个方案都少 3 小时'],['第一列再减去 1','第二、三列已有零','所有方案再少 1 小时']]:
   [['甲和乙同时选岗位 2','同一列的零相互冲突','需要 3 个独立零'],['两条线盖住全部零','未覆盖格减 1','交叉处加回 1'],['甲 → 2，乙 → 1','丙 → 3','1 ＋ 2 ＋ 2 ＝ 5 小时']];
  explain(first?['工时原表','每行都减最小值','每列再减最小值'][j]:['零不够独立','用最少的线覆盖零','回到原表算总工时'][j],phrases[j],Math.ceil(q*4.5)+1);
  say(info);return true
 }
 if(kind==='dynamic'){
  if(j===0){
   matrix(['乙、丙可用','最佳安排','收益'],['方案一','方案二'],[['1 份','给丙','5'],['2 份','都给乙','8']],{'02':SEA,'12':SEA},{x:260,w:154,y:285,h:97});
   explain('从最后两家算起',['固定可分配的份数','保留最优收益','还要保留分配去向']);
  }else{
   let results=[8,9,6];for(let x=0;x<3;x++){
     let y=234+92*x,h=x===1?SEA:OCEAN;
     ftext('甲 '+x+' 份',159,y,25,INK);box(226,y-29,407,58,11,W);
     box(226,y-29,results[x]*45*(j===1?plus(hot.a+.49*x,.67):1),58,11,h);ftext(results[x],676,y,29,h);
   }
   explain(j===1?'三种分法':'反查决策',['甲 1 份的收益为 4','余 1 份给丙得 5','4 ＋ 5 ＝ 9'],j===1?(q>.6?3:1):3);
  }
  say();return true
 }
 if(kind==='shortest'||kind==='tree'){
  let tree=kind==='tree',X=[130,382,382,635],Y=[327,213,436,327],name=tree?['甲','乙','丙','丁']:['起','乙','丙','终'];
  let drop=tree&&j===2?cue('删掉圈里',.87,.59):0;
  let e=tree?[[0,1,2],[1,3,3],[3,2,4],[2,0,6]]:[[0,1,4],[1,3,6],[0,2,5],[2,3,3]];
  for(let h=0;h<4;h++){
   let [a,d,value]=e[h],selected=tree?h<3&&secs>.5+1.52*h:j===0?h<2:h>1,cc=selected?(tree?SEA:h<2?OCEAN:SEA):pl[3];
   if(tree&&h===3&&j===2)cc=RED;
   let fx=mix(X[a],X[d],.51),fy=mix(Y[a],Y[d],.51);
   if(!(tree&&h===3&&drop===1)){
    alpha(tree&&h===3?1-drop:1,()=>{
     line(X[a],Y[a],X[d],Y[d],cc,6);
     if(selected){let anim=(secs*.4+.5*h)%1;disk(mix(X[a],X[d],anim),mix(Y[a],Y[d],anim),9,GOLD,INK,2)}
     chipNum(value,fx,fy,24,W,INK)
    })
   }
  }
  for(let t=0;t<4;t++)chipNum(name[t],X[t],Y[t],33,NIGHT);
  if(tree)explain(['从小到大选边','4 个顶点，只需 3 条边','从圈里去掉最贵的边'][j],['甲乙 2，乙丁 3','丁丙 4，回避成圈','2 ＋ 3 ＋ 4 ＝ 9'],j?3:1+round(q*2));
  else explain(['先记录暂定距离','丙到终点更快','确定最短路'][j],['经乙  4 ＋ 6 ＝ 10','经丙  5 ＋ 3 ＝ 8','最短用时  8 分钟'],j+1);
  say(info);return true
 }
 if(kind==='saddle'){
  let cols={'01':GOLD};
  if(!j)cols['00']=SEA;if(j===1)cols['11']=OCEAN;
  matrix(['乙选列 1','乙选列 2'],['甲选行 1','甲选行 2'],[[4,2],[5,1]],cols,{x:313,y:278,w:205,h:103,offset:186,fs:42});
  if(j===0){arrow(231,452,599,452,SEA,4,12,show)}
  explain(['先求每行的最小值','再求每列的最大值','两个界相等'][j],j===0?['第一行至少 2 分','第二行至少 1 分','保底选较大的 2']:j===1?['第一列最多 5 分','第二列最多 2 分','封顶选较小的 2']:['行最小 ＝ 2','列最大 ＝ 2','鞍点在第一行第二列'],1+ceil(q*3));
  say(j===2?'甲选第一行，乙选第二列，博弈值为 2':info);return true
 }
 if(['regret','choose'].includes(kind)){
  let careful=kind==='regret',scores=[[40,40],[20,80],[-20,100]],regret=[[0,60],[20,20],[60,0]],i=careful?1:[2,0,1][j],h=careful?'最大悔值':['最好','最差','平均'][j];
  const values=careful?regret.map(r=>mx(...r)):scores.map(r=>j===0?mx(...r):j===1?mn(...r):(r[0]+r[1])/2);
  let p=careful&&j===2?regret:scores,col={};
  if(careful&&j<2){col[j===0?'00':'21']=SEA;col['1'+j]=GOLD}
  else col[i+'2']=SEA;
  matrix(['冷清','火爆',h],['甲','乙','丙'],p.map((r,m)=>r.concat(careful&&j<2?null:values[m])),col,{x:221,y:265,w:159,h:76,offset:131,fs:30});
  let words=careful?[['冷清时最多赚 40','乙收益为 20','乙少赚 20'],['火爆时最多赚 100','乙收益为 80','乙少赚 20'],['甲、丙最大悔值 60','乙最大悔值 20','选乙，最大悔值最小']]:[['各行先找最大数','再从中取最大值','选丙，最高收益 100'],['各行先找最小数','再从中取最大值','选甲，保底收益 40'],['两种状态各占一半','乙  (20＋80) ÷ 2','选乙，平均收益 50']];
  explain(careful?(j===2?'悔值表':'收益表 · 同列相减'):['乐观准则','悲观准则','等可能准则'][j],words[j],1+ceil(q*2.7));
  say(info);return true
 }
 return typeof laterShow==='function'&&laterShow(kind,hot,s);
}
function laterShow(kind,hot,s){
 let {i,j,k,info,q,show,b,g}=hot;
 const say=t=>lessonStrip(640,510,1114,t||info,NIGHT,29);
 if(kind==='consumer'){
  const name=['复杂型','减少失调型','习惯型','寻求多样化'],imgs=['照','钱','店','饼'],example=['昂贵相机','高价相似品','惯用食盐','饼干常换味'];
  ftext('品牌差异大',467,198,25,INK);ftext('品牌差异小',957,198,25,INK);
  ftext('高介入',137,280,25,INK);ftext('低介入',137,397,25,INK);
  for(let h=0;h<4;h++){
   let X=467+490*(h===1||h===2?1:0),Y=h<2?280:397,on=h===j;
   let c=h%2?SEA:OCEAN;
   let ready=j>=h;
   box(X-233,Y-50,466,100,11,on?c:W);
   if(ready){
    let t=on?show:1;
    disk(X-165,Y,39,on?W:pl[0]);
    glyph(imgs[h],X-165,Y,.52*(.81+.19*pop(t)),c);
    ftext(name[h],X+30,Y-16+5*(1-t),29,on?W:INK);
    ftext(example[h],X+30,Y+21,22,on?W:STEEL);
   }else ftext('？',X,Y,34,MUTE);
  }
  say(b+'  ·  '+info);return true;
 }
 if(kind==='salary'){
   let X=q=>144+q*.485,v0=X(500),w0=X(1000),end=X(2000);
   line(X(0),428,X(2000)+39,428,INK,4);
   for(let h=0;h<5;h++){
    line(X(500*h),428,X(500*h),438,INK,4);
    ftext(5000+500*h,X(h*500),458,23,STEEL)
   }
   let p=j?plus(s[1].a,.84):0;
   label('等级一',171,335,W,INK,26,165,11);
   label('等级二',171,229,W,INK,26,165,11);
   if(p>0)box(w0-p*242.5,317,p*485,38,9,TEAL);
   for(let h=0;h<2;h++){
     let xx=h?end:w0,yy=h?229:335,c=h?SEA:OCEAN;
     dash(xx,yy,xx,425,c,3,[9,7],secs*15);
     disk(xx,yy,15,c,W,4);
     label((h?'7000':'6000')+' 元',xx,yy-49,c,W,24,180,10);
   }
   if(j!==1){
    arrow(w0+33,239,end-23,239,NIGHT,5,13,plus(.63,1));
    label('级差 1000 元',mix(w0,end,.51),239,NIGHT,W,24,208,10)
   }
   if(j)ftext('同一等级的上下限',w0,389,24,SEA);
   say();return true
 }
 if(kind==='english'){
   let sentences={
    'b26.1a':[['Deliverable','A new queuing system was delivered.'],['Outcome','Visitors book their slots online.'],['Benefit','Waiting time fell by 50%.']],
    'b26.1b':[['Submit','The team submitted a change request.'],['Approve','The board approved the request.'],['Implement','The team implemented the change.']],
    'b26.2a':[['Increased by','Requests increased by 10%.'],['Increased to','Requests increased to 120.'],['Percentage points','The rate rose by 10 percentage points.']],
    'b26.2b':[['Must / Should','We must review it. / We should review it.'],['May','It may cause a delay.'],['Not necessarily','Lower cost does not necessarily mean higher efficiency.']]
   }[part.ref];
   for(let h=0;h<3;h++){
    let x=58,y=222+96*h;
    const [term,example]=sentences[h],active=h===j;
    box(x,y-42,1160,84,15,active?NIGHT:W);
    ftext(term,x+31,y,27,active?GOLD:STEEL,true,'left',263);
    line(x+302,y-20,x+302,y+20,active?'#a8cef37a':pl[3],2);
    if(h<=j){
     let intensity=active?show:1;
     ftext(example,x+339,y+8*(1-intensity),32,active?W:INK,true,'left',785);
     if(active)box(x+339,y+28,109*show,4,2,TEAL);
    }else disk(x+339,y,5,pl[3]);
   }
   say(info);return true;
 }
 if(kind==='std'){
  const samples={
   'b24.2.1a':['软件获取、开发、运行、维护','含硬件、人员、设施和规程','抓住关键词，分清适用对象'],
   'b24.2.1c':['特定情境下能否完成借书','响应时间、故障恢复能力','借阅记录是否完整'],
   'b24.2.2a':['传感器厂商约定词义','看系统、通信和信息的关系','实体之间怎样交换信息'],
   'b24.2.2b':['先选服务，再做跨云迁移','用量账单按什么单位结算','用什么指标评价服务质量'],
   'b24.2.3':['统计运维属于哪类服务','约定服务质量指标与测量方法','检查工程师的知识与技能']
  }[part.ref];
  vScene(275,309,.739,chooseView(samples[j],g),.18+.8*q);
  label(b,274,494,k,W,25,416,11);
  for(let a of s){
   let y=251+114*a.i,selected=a.i===i,yy=y-52;
   box(520,yy,688,104,14,selected?NIGHT:W);
   if(a.early){
    let str=a.info.replace('·',' ');
    ftext(str,565,y-19,31,selected?GOLD:INK,true,'left',603);
    ftext(samples[a.j],565,y+22,24,selected?W:STEEL,true,'left',608);
    if(selected)box(529,y-31,6,62*show,3,TEAL);
   }else ftext(a.b,565,y,24,MUTE,true,'left',615);
  }
  return true
 }
 return false;
}
