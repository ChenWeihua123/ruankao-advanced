// Estimating, change control and benefits all grow from the same library situation.
function fpEarnedValues(){
 const t=secs,stage1=part.scene==='clinic';
 fpWorld(0,1.46);
 let cost=stage1?stepEase(t,3.4,4.59):1,planned=stage1?stepEase(t,4.86,6.79):1,earned=stage1?stepEase(t,10.88,13.92):1;
 const focus=stage1?-1:t<4.66?1:t<9.62?0:2;
 if(stage1)fpTitle('花了 9 万，算省钱吗？',t<10.42?'先想想，还少了哪个数？':'计划、实付、完成量，分别找依据','随堂辨析');
 else fpTitle('先找到挣值，再做减法',focus===1?'挣值减实际成本，得到成本偏差':'挣值减计划价值，得到进度偏差','错因解析');
 let vs=[planned,cost,earned],num=[10,9,8],labels=['计划价值','实际成本','挣值'],abbr=['PV','AC','EV'],colors=[fi.blue,'#ce6647',fi.green];
 const x=245,y0=493;
 fpCard(437,376,705,410,38);
 for(let i=0;i<3;i++){
   let xx=x+201*i,amt=vs[i],h=amt*num[i]*21,c=colors[i],active=focus===i||focus!==-1&&i===2;
   if(amt>0){
    for(let k=0;k<num[i];k++){
      let a=clamp(num[i]*amt-k);
      box(xx-59,y0-21*(k+a),118,18*a,6,c);
      if(active&&a>.7&&k===num[i]-1)box(xx-59,y0-21*(k+a),118,6,2,fi.gold)
    }
    fpLabel(round(amt*num[i])+' 万',xx,y0-h-39,34,c,W,168,22);
    fpWords(labels[i]+' '+abbr[i],xx,537,28,c,179);
   }else{
     box(xx-59,302,118,185,23,fi.light);
     fpWords('？',xx,394,66,fi.quiet);
     fpWords(['计划','实付','完成量'][i],xx,537,27,fi.quiet,160)
   }
 }
 let up=stepEase(t,1.7,3.3),b=stepEase(t,4.89,7.86);
 if(stage1){
   let g=stepEase(t,9.94,10.84);
   fpPaper(1011,359,342,293,.044,()=>{
    const h=t<6.38?'先猜一猜':'省下 1 万？';
    fpWords(g<.6?h:'做完的工作',8,-86,37,fi.deep,274);
    box(-118,-44,241,4,2,fi.grey);
    if(g<.6){fpLabel('是',10,6,30,fi.light,fi.blue2,214,79);fpLabel('否',10,83,30,fi.light,fi.blue2,214,79)}
    else{fpWords('按预算计价',13,7,31,fi.quiet,245);fpWords(earned>.8?'值 8 万':'值多少？',11,83,46,fi.green,252)}
   });
   if(t>8.1&&t<10.23)fpPointer(1071,376+36*sin(t*3.08),0,1.11);
   fpCoin(818+81*g,513-31*sin(PI*g),.83,t<8?'think':'gasp',t>10?-1:1,-.14,0,'float');
   hero(1152,515,.88,'bright',-1,-.06,'stay');
 }else{
   let i=focus===1?1:0,from=646,to=x+i*201;
   const a=focus===1?up:b;
   if(focus!==2){
    const y=310;
    dash(from-70,y,to-64,y,fi.gold,6,[12,10],t*-14);
    trail(to-73,y,to-73,y-(i?36:53)*a,a,fi.red,9,true)
   }
   for(const j of [0,1]){
     let p=j?b:up,yy=257+j*156,c=j?fi.blue2:fi.red;
     if(p>0)local(1004,yy,()=>{
      fpCard(0,0,389,133,27);
      fpWords(j?'进度偏差  SV':'成本偏差  CV',0,-31,27,fi.quiet,332);
      fpWords(j?'8 − 10 = −2 万':'8 − 9 = −1 万',0,25,39,c,350)
     },.93+.07*p,0,p)
   }
   let f=stepEase(t,9.69,10.55);
   let arrival=1-stepEase(t,0,1.19);
   fpCoin(817+54*f+82*arrival,507+19*f+6*arrival,.76+.07*arrival,f>.5?'gasp':'bright',-1,.07,0,'point');
   if(f>.1)local(1067,538,()=>fpLabel(t<12.5?'这是价值之差':'−2 万 ≠ 两天',0,0,29,fi.deep,W,295,24),bounce(t,9.85,10.5));
   if(t<2.43)hero(1152+228*stepEase(t,1.33,2.43),515,.88,'bright',-1,-.06,'stay')
 }
}
function fpMistake(){
 const t=secs,p=stepEase(t,3.37,5.56),step=stepEase(t,5.98,7.19),wipe=pathEase(t,7.47,8.53);
 const result=stepEase(t,13.41,14.36);
 fpWorld(4,1.49);
 fpTitle('给错题留一句解释','下一遍遮住答案，换一组数再算','错题本');
 clip(192,151,905,443,28,()=>{
 if(wipe<1)local(-1227*wipe,0,()=>{
   fpPaper(633,366,827,389,-.027,()=>{
     fpLabel('我的错因',-233,-138,30,fi.blue,W,242,31);
     fpWords('把计划完成的',-294,-35,43,fi.deep,406,'left');
     if(p>.1)local(196,-35,()=>fpLabel('计划价值 PV',0,0,34,fi.light,fi.blue2,316),bounce(t,3.67,4.65));
     fpWords('当成实际完成的',-294,99,43,fi.deep,407,'left');
     if(step>.05)local(196,96,()=>fpLabel('挣值 EV',0,0,34,fi.mint,fi.green,316,52),bounce(t,5.78,6.76));
     if(t>1.77)trail(-298,10,60,10,p,fi.gold,10,false);
     if(t>5.6)trail(-298,145,60,145,step,fi.gold,10,false)
   });
 });
 if(wipe>0)local(1280*(1-wipe),0,()=>{
   fpCard(640,373,891,403,33);
   fpLabel('变式练习  ·  单位为万元',639,224,28,fi.deep,W,581,26);
   for(let i=0;i<3;i++){
    const c=[fi.blue,fi.red,fi.green][i],x=379+264*i;
    fpWords(['计划价值','实际成本','挣值'][i],x,312,28,fi.quiet,212);
    fpWords(['12','10','11'][i],x,378,52,c)
   }
   fpWords(result>.65?'CV = 11 − 10 = +1 万':'成本节约还是超支？',638,489,42,fi.green,793);
   if(result>.65)fpBurst(933,500,84,ramp(t,14.07,15));
 });
 });
 if(t<4.32)question(1106,303,1.09,fi.gold);
 const clear=sin(PI*stepEase(t,7.51,8.51));
 hero(117-21*clear,486-43*clear,.95-.09*clear,result>.5?'happy':'think',1,.13-.14*clear,'wave');
 fpCoin(1167+26*clear,438-129*result-65*sin(PI*result)-36*clear,1.03-.19*clear,result>.5?'happy':'think',-1,-.09,0,result>.3?'leap':'float')
}
function fpLibraryChange(){
 const t=secs,ask=stepEase(t,3.71,5.65),agree=stepEase(t,8.86,9.76),bad=stepEase(t,11.63,12.46);
 fpWorld(0,1.8);
 fpTitle('开馆前三周，又来一个需求','馆长说“加一条语音提醒吧”','案例分析');
 if(t<3.8){
  for(let i=0;i<4;i++){
    let a=stepEase(t,1.47+i*.25,2.82+i*.25);
    local(335+205*i+47*a,284+443*a*a,()=>fpLabel('ABCD'[i],0,0,40,W,fi.blue2,164,49),1,a*.45,1-a);
  }
 }
 fpLibraryIcon(632,421-66*bad,1.44,fi.blue);
 fpLabel('离开馆还有 3 周',644,534,30,fi.deep,W,361,34);
 face(245,527,.99,1,1,ask>.1?'point':'idle',ask>.12&&agree<.9);
 face(1040,527,1.02,0,-1,agree>.1?'wave':'idle',agree>.3);
 fpLabel('馆长',234,568,26,fi.blue2,W,186);
 fpLabel('工程师',1035,568,26,fi.green,W,201);
 if(ask>.01)local(302,232,()=>{
  poly([-96,17,-56,24,-89,82],W);fpLabel('加个语音提醒？',0,0,34,W,fi.blue2,366,36)
 },bounce(t,3.76,4.41));
 if(agree>.01)local(1014,232,()=>{
   poly([-18,11,24,4,15,74],W);fpLabel('今晚就改！',0,0,34,W,fi.red,314,35)
 },bounce(t,8.8,9.27));
 const px=368+482*stepEase(t,6.19,9.82);
 const py=423-200*sin(PI*stepEase(t,6.19,9.82));
 if(ask>0)local(px,py,()=>mail(0,0,.92,fi.orange,false),ask);
 fpCoin(px+37*(1-ask),py-63+72*(1-ask)-41*sin(PI*ask),.88-.25*ask,agree>.3?'gasp':ask>.45?'bright':'think',1,.04,0,ask>0&&ask<1?'leap':'float');
 if(bad>0)local(626,399,()=>{
   fpCard(0,0,369,152,26,fi.deep,7);
   fpWords('漏了哪一步？',0,0,44,W,312)
 },bounce(t,11.67,12.48))
}
function fpEvidence(){
 const t=secs,first=stepEase(t,4.57,6.48),second=stepEase(t,7.49,9.48),third=stepEase(t,11.83,13.82);
 fpWorld(4,1.24);
 fpTitle('让每一步判断都有证据','从材料中找事实，再写判断和补救','案例联训');
 fpPaper(631,375,908,408,-.015,()=>{
   const lines=[['事实','工程师当晚就改了程序。'],['问题','没有先做影响分析和授权审批。'],['改进','项目经理登记，组织评估并按权限报批。']];
   for(let i=0;i<3;i++){
    const y=-129+i*125,amt=[first,second,third][i],c=[fi.blue,fi.red,fi.green][i],words=lines[i][1];
    fpLabel(lines[i][0],-317,y,29,c,W,161,27);
    box(-212,y+51,606,4,2,fi.grey);
    if(i===0||amt>.03)clip(-222,y-42,i===0?630:634*amt,84,1,()=>fpWords(words,-208,y,34,fi.deep,614,'left'));
    else for(let j=0;j<4;j++)disk(-189+j*35,y,7,fi.grey);
   }
   if(first>0){
    const [x,y]=fpInkCircle(26,-131,210,48,first,fi.gold,8);
    if(t<7.08)fpMarker(x,y,.93,.97,fi.red);
   }
 });
 const a=stepEase(t,4.33,6.6)+stepEase(t,8.01,9.74)+stepEase(t,11.99,13.88);
 fpCoin(1142,205+96*a,.91,t>12.9?'happy':'think',-1,-.08,0,'float');
 hero(132,498,.93,'bright',1,.06,'point');
 if(t>14.04)local(649,549,()=>fpLabel('批准后更新并实施，测试通过再核验',0,0,27,fi.green,W,729,28),bounce(t,14.06,14.67))
}
function fpProcess(){
 const t=secs,opening=stepEase(t,2.66,4.42),go=stepEase(t,5.68,8.43),check=stepEase(t,8.46,9.79),answer=stepEase(t,9.97,11.72),pullback=stepEase(t,12.36,13.77);
 fpWorld(1,1+2*pullback);
 fpTitle('实施整体变更控制','评估影响，按授权作出决定并记录','过程拆解');
 const pos=(a,b)=>[a,b-32*pullback];
 local(640,363-62*pullback,()=>{
   const plate=(label,x,y,c,sz=29,w=337)=>fpLabel(label,x,y,sz,c,W,w,27);
   trail(-369,0,-147,0,1,W,17,false);trail(142,0,239,0,1,W,17,false);
   for(const v of [-1,1]){trail(239,0,363,v*108,1,W,17,false);trail(239,0,363,v*108,check,v<0?fi.green:fi.red,12)}
   trail(-376,0,-148,0,go,fi.blue,11);trail(142,0,239,0,check,fi.teal,11,false);
   local(0,0,()=>{
    fpCard(0,0,321,221,35,W,10);
    gear(-43,-25,49,fi.blue,secs*.74);gear(38,-12,33,fi.teal,-secs*1.03);
    fpWords('评估与审批',0,70,34,DARK,265)
   },.72+.28*opening);
   plate('变更请求',-452,76,fi.blue2,31,243);
   plate('批准',303,-132,fi.green,24,153);
   plate('未批准',300,126,'#ab523b',24,156);
   if(answer>.06)local(482,-106,()=>{sheet(0,0,.73,fi.green,true);tick(37,23,34,fi.green)},answer);
   else sheet(480,-115,.66,fi.blue);
   fpWords('记录决定',469,124,32,fi.ink,225);
   let px=-450+454*go+476*answer,py=-91-42*go-41*answer-50*sin(PI*go)-33*sin(PI*answer);
   if(go<1)local(px,-15-36*sin(PI*go),()=>mail(0,0,.91,fi.orange,true),1-.66*go,0,1-stepEase(go,.59,.94));
   fpCoin(px,py,.8-.22*go+.025*answer,answer>.8?'happy':'think',1,.04,0,go>0&&go<1||answer>0&&answer<1?'leap':'float');
   if(t>7.77&&t<10.29)fpBurst(-3,-24,116,ramp(t,7.98,9.6),11);
   if(t>11.17)fpWords('批准的变更请求',470,-11,28,fi.green,255)
 },1-.18*pullback);
 if(pullback>0)local(638,541,()=>{
   fpLabel('49 个管理过程',-351,0,29,fi.deep,W,260,26);
   for(let j=0;j<49;j++){
    const p=stepEase(t,12.61+j*.046,12.97+j*.046),x=-180+(j%25)*26,y=j<25?-14:15;
    disk(x,y,9,'#f5faff');disk(x,y,9*p,[fi.blue,fi.teal,fi.lav,fi.orange,fi.green][Math.floor(j/10)])
   }
 },pullback);
 hero(96,527,.74,'bright',1,.063,'point')
}
function fpQueue(){
 const t=secs,stress=stepEase(t,1.74,3.52),results=stepEase(t,5.68,7.51),measure=stepEase(t,10.6,14.48);
 fpWorld(0,2.16);
 fpTitle('项目交付以后','八个绩效域中的度量与交付，回到实际结果','绩效域');
 fpLibraryIcon(979,404,1.47,fi.blue);
 fpLabel('图书馆',976,546,29,fi.deep,W,216);
 for(let j=0;j<7;j++){
   const appear=j>1?stress:1;
   const prog=stepEase(measure,(6-j)*.12,(6-j)*.12+.28);
   let xx=191+96*j+248*measure+163*prog;
   if(xx<902&&appear>0)local(xx,511,()=>face(0,0,.67,(j+2)%6,1,measure>.03?'walk':'idle'),1,0,appear*(1-stepEase(xx,824,901)))
 }
 const h=results>.3?'同一开馆高峰 · 平均等候':'上线日期';
 fpCard(502,243,658,127,32,W,8);
 fpWords(h,219,243,29,fi.deep,350,'left');
 if(results<.3)fpLabel('按时',686,243,31,fi.green,W,185,33);
 else fpLabel(measure<.53?'10 分钟':'6 分钟',684,243,33,measure<.53?fi.red:fi.green,W,240,30);
 if(results>.62)fpLabel('示例数据',506,337,23,fi.deep,W,194);
 if(measure>.62)local(351,475,()=>fpLabel('少等 4 分钟',0,0,36,fi.green,W,359,34),bounce(t,13.19,14.13));
 fpCoin(1140,433-131*measure-93*sin(PI*measure),.93,measure>.72?'happy':'think',-1,.092,0,'float');
 hero(111,468,.84,measure>.72?'happy':'think',1,.051,'stay')
}
