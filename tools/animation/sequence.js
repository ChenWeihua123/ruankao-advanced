/*
 * Story-specific sequences. The audio time tags also drive the reveal of rule names, labels and conclusions.
 */
function belt(x,y,r,n=4){
 const b=(secs*43)%69;
 box(x,y-14,r,27,14,INK);
 clip(x+4,y-11,r-8,22,11,()=>{for(let j=-1;j<=r/69;j++){
  let t=x+b+j*69;
  disk(t,y,9,SKY);line(t-4,y-3,t+4,y+3,INK,2)
 }})
}
function guided(k,A,B,hue=OCEAN){
 let q=clamp(k);
 if(q<=0)return;
 let [x,y]=A,[u,v]=B;
 let l=mix(x,u,q),r=mix(y,v,q);
 line(x,y,l,r,hue,5);
 let pos=(.64*secs)%1;
 disk(mix(x,l,pos),mix(y,r,pos),9,GOLD)
}
function sixFactors(){
 if(part.k!=='lens')return false;
 resultHeader('从一张借书证，看懂国家信息化体系','六个要素');
 let tags=[
 ['书','信息技术应用','跨馆借书','借书服务'],
 ['档','信息资源','共享书目','书目'],
 ['网','信息网络','连接各分馆','把分馆'],
 ['工','信息技术和产业','终端与软件','研发设备'],
 ['组','信息化人才','开发、维护、服务','人才'],
 ['法','信息化政策法规和标准规范','授权规则、统一标准','政策法规']
 ];
 const s=cue('六项',.86);
 for(let i=0;i<6;i++){
  let k=tags[i],p=cue(k[3],[0,.11,.21,.42,.6,.75][i],.41,-.18);
  let x=238+(i%3)*402,y=i<3?267:458;
  local(x,y,()=>{
   box(-185,-84,370,168,20,p>.17?W:pl[1]);
   if(p<.5)chipNum(i+1,-139,0,26,pl[3],INK);
   if(!p){ftext('待点亮',24,0,24,STEEL);return}
   let a=1+.08*hover(1,i);
   local(-133,1,()=>{disk(0,0,36,pl[1]);glyph(k[0],0,0,.48,pl[2])},pop(p)*a);
   para(k[1],-79,-28,212,25,2,INK,true,'left',1.16);
   ftext(k[2],-79,35,25,pl[2],true,'left',244);
   if(s>.05){local(157,-60,()=>{disk(0,0,17,SEA);tick(0,0,16)},s)}
  },.975+.025*p)
 }
 return true
}
function citySpan(){
 if(!['story','lens'].includes(part.k))return false;
 let alt=part.k==='lens';
 if(!alt){
  const t=cue('桥',.24),a=cue('提供通用算力',.68),b=cue('传统设施',.79);
  resultHeader('数据中心和一座大桥，要分到哪一类？','新型基础设施');
  box(51,184,1178,361,21,W);
  const x=313;
  label('数据中心',x,226,BG,OCEAN,25);
  label('传统交通设施',954,226,pl[1],pl[2],25);
  servers(238,350,1.24,TEAL);servers(384,350,1.24,OCEAN);
  for(let i=0;i<4;i++)dash(458,325+i*18,783,325+i*18,i%2?OCEAN:'#b8d3ef',3,[18,14],secs*41*(i%2?-1:1));
  roadbridge(965,365,1.48,pl[2],t>.5);
  if(t>.03){disk(638,346,56,pl[1]);glyph('感',638,346,.71,pl[2])}
  label(a>.2?'信息基础设施':'提供计算能力',312,495,a>.2?INK:pl[1],a>.2?W:INK,28,481,15);
  label(t>.5?'融合基础设施':'监测桥梁健康',959,495,t>.5?SEA:pl[1],t>.5?W:INK,28,516,15);
  if(b>.2)glint(1100,468,b,19);
 }else{
  const which=cue('第二条',.48,.66),show=cue('后者',.76);
  resultHeader('新闻里都有桥，关键看它服务谁','对比');
  for(let i=0;i<2;i++){
   let x=338+606*i,p=i?which:1-which;
   local(x,359,()=>{
    box(-279,-172,558,358,19,i&&show>.2?NIGHT:W);
    label(i?'大学里的试验中心':'公路上的传感器',0,-122,pl[1],INK,26,426);
    if(i){glyph('校',-123,1,1.24,TEAL);magnify(75,1,1.39,OCEAN);roadbridge(70,-4,.39,TEAL,false)}
    else roadbridge(0,6,1.29,OCEAN);
    let title=i?(show>.35?'科研试验  →  创新':'要研究新型桥梁'):(ph>.24?'旧桥升级  →  融合':'要让旧桥更安全');
    ftext(title,0,130,32,i&&show>.2?W:INK,true,'center',490)
   },.965+.035*p,0,!i||which?1:.45);
  }
 }
 return true
}
function sensorLine(){
 if(part.k!=='story')return false;
 let show=cue('放在一起',.31),answer=cue('平台',.71),guard=cue('安全',.82);
 let temp=cue('热',.07,1.27),vibe=cue('抖',.18,.81);
 resultHeader('维修班长，先修哪台机床？','工业互联网');
 box(50,195,1180,351,23,W);
 let select=show>.42;
 for(let i=0;i<2;i++){
  let x=265+744*i,kk=i?vibe:temp;
  label(i?'乙机 · 振动':'甲机 · 温度',x,240,i?'#ffefcf':BG,i?DARKGOLD:OCEAN,27);
  local(x,360,()=>{
   factory(-17,3,1.03,pl[2]);gear(68,4,45,i?ORANGE:STEEL,secs*1.04);
   if(i===0){for(let j=0;j<3;++j){let t=(secs*.85+j/3)%1;alpha((1-t)*temp,()=>disk(-66+cos(j+secs)*9,-59-t*36,4+t*10,ORANGE))}}
   else if(kk>.1)for(let j=0;j<2;j++)arc(63,4,58+14*j,-.51,.51,GOLD,6)
  },1,i?.028*vibe*sin(secs*31):0);
  let amount=(i?.58:.76)*kk+.1;
  box(x-111,468,222,14,7,pl[1]);box(x-111,468,222*amount,14,7,i?GOLD:ORANGE);
  ftext(i?'振动趋势':'温度趋势',x,510,22,STEEL);
  guided(show,[i?852:422,351],[i?738:542,351],pl[2])
 }
 local(640,352,()=>{
  disk(0,0,110,pl[1]);chartIcon(1,-4,1.31,pl[2]);if(guard>.3)shield(77,66,.67,TEAL)
 },.93+.07*show,0,.25+.75*show);
 if(select)label(answer>.3?'平台分析':'汇集记录',640,503,INK,W,25,304);
 return true
}
function junction(){
 if(!['lens','story'].includes(part.k))return false;
 let alt=part.k==='lens',start=alt?cue('信号灯',.13):cue('位置',.06);
 let danger=alt?cue('停车',.59):cue('路口',.73),see=alt?cue('应用',.83):cue('通信类型',.5);
 let x=318+218*smooth(ramp(secs,.15,6.2))-15*danger;
 resultHeader(alt?'路口的消息，谁发的，谁用的？':'路上有点堵，消息从哪儿来？','车联网');
 box(51,181,1176,370,22,W);
 clip(55,209,1166,251,16,()=>{
  city(54,429,1250,160,pl[1]);
  road(54,429,1174,-secs*19);
  box(1081,322,10,111,4,STEEL);traffic(1086,301,.89,danger>.25?0:2);
  let i=x-276;
  if(!alt)courier(i,408,.92,TEAL);
  truck(x,438+hover(2.6),.79,pl[2],1,true);
  if(!alt){
    box(126,237,127,52,12,pl[1]);ftext('位置与速度',190,262,21,INK)
  }
  let st=alt||danger>.3;
  if(start){
   let path=[x,302,x+156,177,865,197,1033,296];
   bez(...path,pl[2],4);let p=(secs*.37)%1;
   let [u,v]=bezpoint(...path,st?1-p:p);
   mail(u,v,.49,st?INK:SEA);wifi(x,307,.69,INK);
  }
  if(alt&&start>.22&&danger<=.2)label('10 秒后变红',1079,219,APRICOT,DARKGOLD,22,217);
  if(danger>.4)bubble('前方停车',x+183,307,GOLD,INK,27)
 });
 label(see>.4?'通信看两端':'谁发给谁？',325,505,pl[1],pl[2],27);
 arrow(544,505,697,505,STEEL,4,12);
 label(see>.4?(alt?'提醒驾驶员 · 应用':'车与路侧设备 · 车路协同'):(alt?'信号灯  →  车辆':'车辆  →  平台'),935,505,INK,W,27,456)
 return true
}
function coffeeOrder(){
 if(part.k!=='story')return false;
 let snap=cue('拍',.1),send=cue('推荐',.22),order=cue('手机',.38),last=cue('生活需要',.85);
 resultHeader('一张照片如何变成一杯咖啡？','消费互联网');
 const points=[[202,354],[640,354],[1078,354]];
 let steps=[['购买','线下消费'],['分享','媒体传播'],['下单','线上交易']];
 for(let i=0;i<2;i++){
  let t=i?order:send;
  guided(t,[points[i][0]+119,345],[points[i+1][0]-118,345],pl[2]);
 }
 for(let [i,[x,y]] of points.entries()){
  let p=[1,send,order][i],k=[1,order,last][i];
  local(x,y,()=>{
   disk(0,-20,121,W);
   if(i===0){coffee(0,-14,1.36,TEAL);if(snap>.25)camera(76,-81,.72,INK)}
   if(i===1){box(-73,-95,143,138,9,BG);coffee(0,-26,.9,TEAL);if(send)tick(59,40,34,OCEAN)}
   if(i===2){phone(0,-16,1.51,INK);coffee(0,-9,.67,TEAL);if(order>.5)bag(72,33,.64,GOLD)}
   label(k>.3?steps[i][1]:steps[i][0],0,140,pl[2],W,28,286)
  },.94+.06*p,0,.35+.65*p);
 }
 return true
}

function chapterOne(){
 if(unit.n!==1)return false
 const k=unit.c;
 if(k==='1.1.3')return sixFactors();
 if(k==='1.2.1')return citySpan();
 if(k==='1.2.2')return sensorLine();
 if(k==='1.2.3')return junction();
 if(k==='1.3.3')return coffeeOrder();
 return false
}
function specific(){
 if(compareFront())return true;
 if(unit.c==='1.3.1')return planter()
 if(unit.c==='1.3.2')return manufacturing()
 if(unit.c==='1.4.1')return breadFactory()
 if(unit.c==='1.4.2')return townHall()
 if(unit.c==='1.4.3')return smartLevel()
 if(unit.c==='2.1.1')return deskComputer()
 if(unit.n===1)return chapterOne();
 return false;
}
function sequenceDuo(lead,name,A,B,at=.44,word='',end=''){
 const nowB=cue(word,at,.72);
 resultHeader(name,lead);
 for(let i=0;i<2;i++){
  let [scene,stage,result,detail]=i?B:A;
  let x=335+i*612,m=i?nowB:1-nowB,blue=i?SEA:OCEAN;
  local(x,353,()=>{
   box(-275,-167,550,361,22,W);
   label(stage,-240,-129,i?AQUA:'#e3ecfc',blue,24,441,12,16,true);
   if(typeof scene==='string')vScene(0,0,.594,scene,.18+ph*.73);
   else scene(m,i);
   if(i&&!nowB){ftext('？',0,145,34,MUTE);return}
   if(detail){ftext(result,0,122,29,blue,true,'center',502);ftext(detail,0,164,24,INK,true,'center',492)}
   else ftext(result,0,147,32,blue,true,'center',496);
   if(m>.2||ph>.77){box(-163,189,326,5,2.5,blue)}
  },.971+.029*m,0,!i?1:.44+.56*nowB);
 }
 disk(642,350,30,INK);
 if(end==='or')ftext('或',642,351,24,W);
 else arrow(627,350,655,350,GOLD,4,10);
 return true
}
function planter(){
 if(part.k!=='story')return false;
 let needs=cue('缺水',.024),drop=cue('浇水',.19),flow=cue('流通',.32),order=cue('订单',.74);
 resultHeader('一颗番茄，从地里到买家手中','农业信息化');
 field(52,535,509,'orchard');plant(212,524,1.94);fruit(256,350,.67,RED);
 let blink=hover(.56);
 wifi(408,327,.89,OCEAN);box(393,388,14,108,5,INK);box(351,329,94,78,13,W,INK,4);therm(396,369,.44,clamp(.88-.47*drop));
 if(needs>.2)bubble(drop>.5?'湿度恢复':'土壤缺水',249,233,drop>.5?SEA:ORANGE,W,27);
 if(drop>.15)for(let j=0;j<5;j++){
   let q=(secs*.87+j*.21)%1;
   alpha(sin(q*PI),()=>water(280+71*cos(3+j),352+152*q,.38,OCEAN))
 }
 let x=642;
 if(flow>.1)guided(flow,[476,385],[658,385],OCEAN);
 box(677,185,536,357,19,W);
 for(let [j,t,s] of [[0,'生产','按需浇水'],[1,'流通','扫码追溯'],[2,'经营','订单安排种植']]){
  let show=[needs,flow,order][j],cy=249+109*j;
  if(j)line(710,cy-54,1183,cy-54,pl[1],2);
  glyph(['水','扫','表'][j],749,cy,.64,show>.4?pl[2]:MUTE);
  ftext(t,823,cy,26,STEEL,true,'left');
  if(show)ftext(s,951,cy,30,pl[2],true,'left',226);
  else box(956,cy-4,133,8,3,pl[1])
 }
 return true
}
function townHall(){
 if(!['story','lens'].includes(part.k))return false;
 if(part.k==='lens')return sequenceDuo('两个“一网”','看清服务对象，再判断模式',['agency','办事','一网通办','申请人从一个入口办多件事'],['town','管事','一网统管','多部门发现、派单、处置'],.3,'水管');
 let one=cue('只填一次',.32,.89),app=cue('业务数据化',.63),data=cue('数据业务化',.85);
 resultHeader('办一张证，为什么要填三遍？','数字政府');
 let s=one;
 for(let i=0;i<3;i++){
  let x=233+i*405;
  local(x,267,()=>{
   box(-144,-77,289,167,19,W);
   tower(-69,29,.76,i===1?SEA:OCEAN);
   ftext('窗口 '+(i+1),53,-18,25,INK);
   if(s<.72)sheet(49,36,.51,pl[2]);
   else{disk(52,31,22,SEA);tick(52,31,22)}
  },1,0,plus(.09+.61*i,.48));
  const p=mix(x,638,s);
  if(s>.03){guided(one,[x,365],[638,431],pl[2])}
  if(i===1||s<.92)sheet(p,431,.61,pl[2]);
 }
 let t=data?'数据业务化   ·   从记录发现拥堵':app?'业务数据化   ·   记录办事过程':one?'只填一次，部门间按权限核验':'同一张表，重复填写';
 label(t,641,522,data?SEA:INK,W,29,1087,13)
 return true
}
function breadFactory(){
 if(part.k!=='story')return false;
 let a=cue('面包店',.22),b=cue('先找',.4),c=cue('工厂',.89);
 resultHeader('一份软件，为什么能考两个概念？','数字经济');
 box(45,198,1190,326,22,W);
 label('软件公司',241,246,BG,OCEAN,28);
 label('面包店',1048,246,AQUA,SEA,28);
 monitor(243,368,1.13);chartIcon(243,356,.64,SEA);
 shop(1052,358,1.11,TEAL);bread(985,398,.61);
 let travel=(secs*.3)%1;
 let p=smooth(travel);
 if(a){
  arrow(382,327,913,327,'#7b9bb5',5,14);
  local(403+455*p,327,()=>{box(-35,-25,70,50,9,OCEAN);ftext('</>',0,0,23,W)},1);
  arrow(925,401,380,401,pl[3],4,13);coins(mix(891,403,p),414,.48,3);
 }
 label('数字产业化',248,481,OCEAN,W,29);
 if(a)label('产业数字化',1048,481,SEA,W,29);
 label(b>.35?'先圈题目问的是谁':'售出软件',640,241,INK,W,25);
 ftext(c?'使用技术改进生产':'软件与服务',642,489,23,MUTE)
 return true
}
function deskComputer(){
 if(part.k!=='lens')return false;
 let appears=cue('桌面',.205,.69),move=cue('下班后',.48,1.66),store=cue('长期',.81);
 resultHeader('工作台和文件柜，哪一个像内存？','计算机组成');
 box(51,179,1178,373,22,W);
 let y=392;
 field(94,484,530,'office');face(248,466,1.05,0,1,appears>.55?'point':'think');
 box(128,y,451,28,8,INK);box(143,y+25,22,66,6,STEEL);box(535,y+25,22,66,6,STEEL);
 monitor(460,332,.83,INK);bars(416,310,86,SEA);
 box(862,225,227,256,19,INK);
 for(let i=0;i<3;i++){
  let yt=241+i*78;
  box(878,yt,195,68,8,i===1?'#b7e1e2':SKY);box(945,yt+27,58,11,5,i===1?SEA:STEEL);
 }
 let fx=move>.86?out(ramp(move,.86,1)):0;
 if(appears>.04&&fx<1)depart(362,350,970,352,move,()=>{
   folder(0,0,.66,GOLD);sheet(13,-21,.45,OCEAN)
 },.92*appears,101);
 if(fx>.1)tick(976,352,31,SEA);
 if(appears>.22)label('内存  ·  正在使用',361,513,OCEAN,W,25,493,12);
 if(move>.34)label(store>.33?'硬盘  ·  长期保存':'下班，材料归档',978,513,SEA,W,25,451,12);
 if(!appears)label('办事窗口',353,236,INK,W,25,454,10);
 return true
}
function compareFront(){
 let id=unit.c,story=part.k==='story',other=part.k==='lens';
 if(!story&&!other)return false;
 let cases={
 '1.3.1l':['城乡对比','是在改变农业生产，还是农村公共服务？',['orchard','田里的传感器','农业信息化','按湿度安排种植与灌溉'],['hospital','村里的远程会诊','农村信息化','专家共享与公共服务'],.29,'村里'],
 '1.3.2l':['系统互通','两台机床都装了电脑，就够了吗？',['print','技术投入','仍然靠人传纸条'],['plant','业务融合','设计调整，计划同步'],.48,'设计'],
 '1.4.3s':['数字社会','平均时间缩短，所有人都更方便了吗？',['dispenser','移动服务','看总体办理用时'],['agency','线下协助','分人群核验改进'],.25,'老人'],
 '1.4.4l':['数字生态','结清停车费，为什么还接到广告电话？',['car','原有目的','结算停车费用'],['security','新增目的','核实使用依据和授权'],.3,'广告'],
 '1.5.1s':['数字化转型','把表格拍成照片，问题就解决了吗？',['照','记录方式','照片还要手抄'],['data','业务流程','核对信息，减少重复录入'],.56,'系统'],
 '2.1.3l':['存储','一台服务器，看到的是文件还是磁盘？',['档','文件级','访问共享文件和目录'],['database','块级','主机管理文件系统'],.36,'块'],
 '2.2.6l':['虚拟现实','戴上设备，试走一座还没建成的车站',['vr','交互性','转头或低头，视角跟着变'],['campus','构想性','提前体验设计方案'],.5,'车站'],
 '3.1.4l':['治理与管理','商场准备延长营业时间',['meeting','谁定方向','董事会评估、指导、监督'],['timetable','谁来落实','经理排班并保障运营'],.51,'谁决定']
 };
 let args=cases[id+(other?'l':'s')];
 return args?sequenceDuo(...args):false
}
function manufacturing(){
 if(part.k!=='story')return false;
 const send=cue('排产',.13),question=cue('看技术',.43),data=cue('打通',.9);
 resultHeader('看订单能否直接送到车间','两化融合');
 box(53,182,1174,363,18,W);
 let a=plus(.05,.67),b=out(clamp(ph*1.78)),x=236,y=345;
 monitor(x,y,1.12);bars(x-41,y-37,88);
 factory(1040,y,1.58,pl[2]);
 let q=(secs*.35)%1;guided(send,[375,y],[848,y],pl[2]);
 if(send)sheet(424+372*q,y-39,.46,TEAL);
 label('客户订单',236,497,INK,W,27);
 label('排产计划',1040,497,pl[2],W,27);
 if(question)label('技术改变了什么？',641,230,pl[1],INK,27,496,11);
 if(data)label('数据能打通',638,473,GOLD,INK,29,398);
 return true
}
function smartLevel(){
 if(part.k!=='lens')return false;
 let head=['管理级','协同级','优化级','引领级'],cap=['管好单项服务','跨部门协同','用模型优化决策','带动周边城市'];
 let when=[0,cueAt('第三步',.32),cueAt('第四步',.48),cueAt('第五级',.66)],i=0;
 resultHeader('一座城市，如何走向更高的成熟度？','智慧城市');
 for(let j=0;j<4;j++){
  let h=59+j*42,x=87+j*288;
  let a=plus(when[j]-.18,.39),bottom=514;
  let width=267;if(a>.5)i=j;
  box(x,bottom-h,width,h,12,a>.2?j%2===0?OCEAN:SEA:pl[1]);
  if(a>.2){
   ftext((j+2)+'  '+head[j],x+width/2,bottom-h+30,25,W,true,'center',227);
   let u=bottom-h-105;
   glyph(['表','组','脑','旗'][j],x+130,u+11*(1-a),.91,pl[2]);
   ftext(cap[j],x+134,bottom-h-33,25,INK,true,'center',259)
  }else ftext('第 '+(j+2)+' 级',x+129,bottom-28,23,MUTE)
 }
 return true
}

