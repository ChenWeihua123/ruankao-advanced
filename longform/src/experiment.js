// Six real paths and fourteen activities, with both zero-length dependencies.
// Calculation source: the site's own pmCrashStatus and pmCrashChoices via scripts/site-sample.cjs.
const fpNodes=[[],[25,79],[156,79],[287,79],[418,79],[551,202],[551,79],[551,326],[697,79],[697,326],[854,79],[779,202],[854,326],[1008,202]];
function fpTitle(h,detail,badge=''){
 const n=part.act;
 setHeader(h,detail,'',n);
 local(99,59,()=>{
  fpCard(0,0,154,58,27,'#fffffff7',4);
  mark(-42,0,.96);fpWords('知序',19,-1,26,fi.blue2)
 });
 if(badge)fpLabel(badge,1141,59,25,fi.deep,W,219);
}
function fpNet(page,lit,draw,chosen='',amt=1){
 const data=bookNow.site,ps=fpNodes;
 const all=[...data.table,{a:5,b:8,id:''},{a:11,b:12,id:''}];
 const active=new Set(),pos={};
 all.forEach(({a,b,id},i)=>{
  const [x,y]=ps[a],[X,Y]=ps[b],length=Math.hypot(X-x,Y-y),dx=(X-x)/length,dy=(Y-y)/length;
  const hot=lit.some(p=>p.includes(id||(a===5?'DI':'LN')));
  const color=chosen&&id===chosen?fi.green:hot?fi.blue:'#9eb6cc';
  const t=stepEase(draw,.042*i,.042*i+.34);
  if(hot){active.add(a);active.add(b)}
  if(id)arrow(x+19*dx,y+19*dy,X-21*dx,Y-21*dy,color,hot?8:5,13,t);
  else{
    let off=wrapN(-chapterAge*24,19);
    z.setLineDash([8,11]);z.lineDashOffset=off;
    arrow(x+19*dx,y+19*dy,X-21*dx,Y-21*dy,color,hot?6:4,12,t);
    z.setLineDash([]);z.lineDashOffset=0;
  }
  let [ox,oy]=({D:[-24,20],E:[-37,5],G:[36,0],L:[-19,-16],K:[28,-10],N:[25,18]})[id]||[0,-32];
  let xx=(x+X)/2+ox,yy=(y+Y)/2+oy;
  if(id)pos[id]=[xx,yy,color,t,hot]
 });
 for(let [i,[x,y]]of ps.entries()){
  if(!i)continue;
  const appear=pop(ramp(draw,(i-1)*.046,(i-1)*.046+.205));
  local(x,y,()=>{
    disk(0,0,20,active.has(i)?fi.blue:'#d7e5f3');
    fpWords(String(i),0,0,22,active.has(i)?W:fi.deep,36);
  },appear)
 }
 for(const [id,[xx,yy,color,t,hot]]of Object.entries(pos)){
   const picked=id===chosen;
   local(xx,yy,()=>{
    if(picked)box(-34,-18,68,36,13,fi.teal);
    fpWords(id+' '+page.days[id],0,0,24,picked?W:hot?fi.blue2:'#426179',72)
   },.91+.09*t,0,t*amt);
 }
}
function fpMetric(x,y,title,value,unit,c=fi.blue,flash=0,w=318){
 local(x,y,()=>{
   fpCard(0,0,w,85,23,W,5);fpWords(title,-w/2+26,0,27,fi.quiet,w*.43,'left');
   fpWords(value+' '+unit,w/2-27,-1,41,c,w*.42,'right')
 },1+sin(flash*PI)*.08)
}
function fpLab(){
 const t=secs,k=stepEase(t,1.4,3.15),page=bookNow.site.pages[0],togg=stepEase(t,11.43,12.51);
 fpWorld(0,.74);
 fpTitle('关键路径与赶工','沿着箭头走一遍，看看谁在等谁','动手算');
 if(k<1)local(-k*1230,0,()=>{
  fpCard(622,369,802,337,35);
  fpWords('教材计算推演',313,271,33,DARK,390,'left');
  fpRow(285,364,662,88,'关键路径与赶工',true,'1',36);
  fpRow(285,469,662,88,'净现值与内部收益率',false,'2',33);
  fpPointer(731,404-37*stepEase(t,.25,1.05),ramp(t,1.13,1.68),1.31);
  hero(1017,450,1.21,'bright',-1,-.13,'wave');fpCoin(187,338,1.05,'bright',1,-.09,0,'point')
 });
 if(k>0)local(1284*(1-k),0,()=>{
   fpCard(640,372,1148,412,30);
   fpWords('进度网络',108,216,33,DARK,220,'left');
   if(t>5.6)local(462,217,()=>fpLabel('教材 332 页',0,0,25,fi.light,fi.blue2),bounce(t,5.6,6.1));
   if(t>7.88)local(698,218,()=>fpLabel('14 项活动  ·  6 条路径',0,0,25,fi.mint,fi.green),bounce(t,7.88,8.31));
   box(929,185,246,62,18,fi.light);
   fpWords('目标 '+(togg>.52?'42':'38')+' 天',1032,216,29,fi.blue2,172);
   chain([1126,210,1137,222,1148,210],fi.blue,5);
   local(119,254,()=>fpNet(page,page.critical,stepEase(t,1.99,5.28)),1.012,0,1,.91);
   let go=stepEase(t,3.39,8.97);
   let x=138+824*go,y=323+224*stepEase(t,5.28,6.91);
   // The little point visits the actual critical path as it is introduced.
   const nodes=[1,2,3,4,5,7,9,12,13],q=go*(nodes.length-1),i=mn(nodes.length-2,Math.floor(q)),j=q-i;
   const [a,b]=fpNodes[nodes[i]],[c,d]=fpNodes[nodes[i+1]];
   x=119+1.012*mix(a,c,j);y=254+.91*mix(b,d,j);
   let settle=stepEase(t,9.06,10.35);
   fpCoin(mix(x,1204,settle),mix(y,342,settle)-13*sin(PI*j),.49+.19*settle,'happy',1,0,0,'run');
   if(t>10.16&&t<13.43)fpPointer(1089+75*(1-stepEase(t,10.39,11.42)),235,ramp(t,11.72,12.46),1.08);
   let metrics=stepEase(t,13,14.03);
   if(metrics>0)local(298,479+49*(1-metrics),()=>{
     fpMetric(0,-47,'当前工期',44,'天',fi.blue,ramp(t,14.05,14.82),340);
     fpMetric(0,57,'增加费用',0,'元',fi.green,ramp(t,15.56,16.61),340)
   },.94,0,metrics);
   if(t>4.1&&t<12)fpLabel('虚线表示 0 天的依赖关系',315,496,25,fi.deep,W,438)
 })
}
function fpRace(showPage,pageOld,p,mode=0){
 const t=secs,site=bookNow.site;
 const arr=showPage.times,was=pageOld.times;
 const dur=showPage.duration;
 let timer=mode===1?ct(t,.35,7.83,0,29)+ct(t,11.79,14.55,0,15):50;
 if(mode===1&&t<11.79&&t>7.8)timer=29;
 let y0=215,dx=221,w=606,k=clamp(p);
 fpCard(618,373,1054,433,31,W,9);
 for(let j=0;j<6;j++){
   const yy=y0+62.5*j,d=mix(was[j],arr[j],k),dmax=mix(pageOld.duration,dur,k);
   let f=clamp(timer/d),r=stepEase(t,2.08+j*1.45,2.44+j*1.45);
   const hot=abs(d-dmax)<.015,done=timer>=d,focus=mode===1&&(t>2.01&&t<4.03&&j===0||t>4.03&&t<6.09&&j===1||t>6.09&&t<11.21&&j===5);
   let clr=hot?fi.blue:j===1?fi.teal:j===5?fi.lav:'#72aac5';
   if(focus||hot&&mode!==1)box(112,yy-28,998,56,18,focus?fi.lemon:fi.light);
   ftext(site.routes[j],141,yy,27,hot?fi.blue2:fi.deep,true,'left',207);
   let x=364,s=w*d/44;
   box(x,yy-11,w,22,11,'#ecf1f5');box(x,yy-11,s,22,11,hot?'#b7cff2':'#cce2ed');
   box(x,yy-11,s*f,22,11,clr);
   if(done){
    disk(x+s,yy,16,clr);tick(x+s,yy,18,W);
   }else if(j!==5){
    disk(x+s*f,yy,15,clr);disk(x+s*f-3,yy-3,5,W)
   }
   fpWords(round(d)+' 天',1052,yy,31,hot?fi.blue2:fi.deep,108);
   if(j===5&&mode===1){
    fpCoin(x+s*f,yy-9,.412,done?'think':'happy',1,.06,0,done?'stay':'run');
    if(done&&timer<44){
     fpLabel('我先到了！',923,yy,22,fi.lav,W,156,14);
    }
   }
 }
 if(mode===1){
  fpTimer(1171,244,66,timer/44);
  fpLabel(round(timer)+' 天',1172,354,29,fi.deep,W,160);
  hero(1184,493,.91,timer===44?'happy':timer>=29?'think':'bright',-1,-.11,timer<29?'wave':'stay');
  if(t>14.49)fpBurst(1166,364,114,ramp(t,14.49,15.21))
 }
}
function fpRunRace(){
 const t=secs;fpWorld(1,2.21);
 const page=bookNow.site.pages[0];
 fpTitle('哪条路决定总工期？',t<8.1?'六条路径从同一天出发':t<13.4?'最短的一条到了，项目就能结束吗？':'终点要等所有前置工作都完成','进度网络');
 fpRace(page,page,1,1);
}
function fpExperimentControls(which,num,amount=1,guess=false){
 const d=bookNow.site.table.find(r=>r.id===which),active=num>0;
 const t=secs;
 fpCard(462,496,709,166,29);
 fpWords('活动',184,457,25,fi.quiet,95);
 fpWords('缩短天数',387,457,25,fi.quiet,157);
 fpWords('现工期',581,457,25,fi.quiet,135);
 fpWords('元 / 天',733,457,25,fi.quiet,151);
 disk(184,529,30,fi.blue);fpWords(which,184,528,33,W,43);
 for(let i of [-1,1]){
   local(387+81*i,529,()=>{
     box(-29,-29,58,58,17,i<0||num===2?fi.light:fi.blue);
     fpWords(i>0?'＋':'−',0,0,39,i<0||num===2?fi.blue:W,47);
   },1-(i>0?.216*sin(PI*amount):0))
 }
 fpWords(num,387,528,37,DARK,60);
 fpWords(d.normal-num+' 天',581,529,33,active?fi.green:DARK,140);
 fpWords(d.rate,733,529,33,DARK,116)
}
function fpTwoTracks(page,old,p,focus=-1,reveal=-1,num=2){
 let t=secs;
 fpCard(630,277,1048,212,30);
 for(let j=0;j<num;j++){
   let l=bookNow.site.routes[j],len=mix(old.times[j],page.times[j],p),y=234+84*j;
   const longest=len>=mix(old.duration,page.duration,p)-.02;
   if(focus===j)box(126,y-37,1008,74,19,fi.light);
   let x=172;let left=x;
   for(const [i,a]of l.split('').entries()){
    const dur=mix(old.days[a],page.days[a],p);
    const zoom=['J','L','M'].includes(a);
    let sz=dur*18.6;
    const c=a==='M'?'#9166b4':a==='J'?'#137f78':a==='L'?'#d26942':longest?fi.blue:'#80adc7';
    let lit=reveal>=0&&(l.length-1-i)<=reveal&&j===focus;
    box(x,y-25,sz-3,50,10,lit?GOLD:c);
    fpWords(a,x+(sz-3)*.5,y,26,lit?fi.deep:W,mx(25,sz-8));
    x+=sz
   }
   fpWords(round(len)+' 天',1060,y,36,longest?fi.blue2:fi.deep,115);
   if(longest){disk(140,y,9,fi.blue)}
 }
}
function fpFirstMove(){
 const n=part.scene==='cutTwo'?2:1,pages=bookNow.site.pages,t=secs,first=n===1;
 const hit=first?5.9:4.42,go=stepEase(t,hit,hit+.78),press=ramp(t,hit-.16,hit+.39);
 const res=t>hit+.13?n:n-1,nowPage=pages[res];
 fpWorld(4,1.21);
 const note=first?(t<7.2?'选活动 M，先缩短一天':'两条最长路径现在并列'):t<4.41?'猜一猜，42 天还是 43 天？':'M 又短了一天，第二条路径没变';
 fpTitle(first?'按下第一个加号':'第二个加号会怎样？',note,'目标 42 天');
 fpTwoTracks(pages[n],pages[n-1],go,first?0:(go>.7?1:0));
 fpExperimentControls('M',res,press);
 // Follow M from its aligned bar to the button before shortening it.
 if(t<hit+.62){
  const locate=stepEase(t,first?.46:2.96,hit-.27);
  fpPointer(466+(first?357:21)*(1-locate),534-(first?297:32)*(1-locate),press,1.14);
 }
 if(t>hit-.1)fpBurst(467,530,76,ramp(t,hit-.1,hit+.79),9);
 const change=stepEase(t,hit-.2,hit+.39);
 if(!first&&change<1){
   local(988,494,()=>{
    fpCard(0,0,292,164,29);
    for(let i=0;i<2;i++)fpLabel([42,43][i]+' 天？',0,-37+74*i,31,i?fi.light:fi.lemon,fi.deep,224);
   },1,0,1-change)
 }else{
   fpMetric(995,451,'当前工期',nowPage.duration,'天',first?fi.blue:fi.red,ramp(t,hit+1.4,hit+2.2),320);
   fpMetric(995,550,'增加费用',nowPage.more,'元',fi.green,ramp(t,hit+.38,hit+1.17),320)
 }
 let jump=stepEase(t,hit-.13,hit+1.02),fly=!first?stepEase(t,12.52,13.9):0;
 const rest=first?0:1-stepEase(t,0,1.33);
 fpCoin(1187+21*jump-74*fly+21*rest,338+93*jump-115*sin(PI*jump)-287*fly-68*sin(PI*fly)+93*rest,.73+.19*fly,!first&&go>.4?'gasp':t>hit?'happy':'think',-1,.08-.24*sin(PI*jump),sin(PI*ramp(t,hit+.91,hit+1.3)),fly>0?'leap':'float');
 hero(70,471,.81,!first&&go>.5?'surprise':'bright',1,.079,'wave');
 if(!first&&fly>.5)fpBurst(1115,154,96,ramp(t,13.52,14.25))
}
function fpTie(){
 const t=secs,ps=bookNow.site.pages,u=stepEase(t,.28,1.56),v=stepEase(t,8.58,9.55);
 const rewind=t<4.9;
 fpWorld(4,.94);
 fpTitle('把刚才那一秒倒回来',v<.5?'第一次赶工，M 从 5 天变成 4 天':'只压缩 M，另一条路仍要 43 天','追踪路径');
 fpTwoTracks(rewind?ps[1]:ps[2],rewind?ps[2]:ps[1],rewind?u:v,v>.7?1:-1,t>12.38?Math.floor((t-12.38)*1.05):-1);
 fpPaper(633,501,813,156,-.01,()=>{
   const txt=t<3?'回到第一次赶工':t<8.6?'43 = 43':t<11.76?'42 < 43':'第二条经过 L，绕开了 M';
   fpWords(txt,7,-13,48,t<8.6?fi.blue2:fi.red,680);
   fpWords(t<8.6?'两条路都会卡住终点':'重新比较全部路径',4,43,26,fi.quiet,623)
 });
 const g=stepEase(t,12.48,15.23);
 if(t>11.91&&t<13.32)fpPointer(964,326,ramp(t,12.1,12.66),1.1);
 const rest=1-stepEase(t,0,1.41);
 fpCoin(1154-307*g-20*rest+79*sin(PI*rest),450-57*g-38*sin(PI*g)-306*rest,.87-.22*g+.05*rest,'think',-1,-.14,0,g>0?'run':'float');
 hero(161,486,1,t<8.6?'gasp':'think',1,.06,'point');
}
function fpCommon(){
 const t=secs,pages=bookNow.site.pages,back=stepEase(t,4.74,5.46),sel=stepEase(t,6.64,7.25);
 fpWorld(0,1.53);
 fpTitle('两条线上的同一段','J 在分叉之前，两条路径都要走','清空调整');
 fpTwoTracks(pages[0],pages[2],back);
 const targetX=172+29*18.6;
 if(t<5.84)fpPointer(1137,67,ramp(t,4.56,5.18),1.11);
 if(sel<1)local(626,490,()=>{
   fpCard(0,0,688,154,27);
   fpLabel('J',-196,0,35,fi.green,W,147,36);
   for(let j of [-1,1]){trail(-116,0,44,j*37,1,j<0?fi.lav:fi.orange,11);
     fpLabel(j<0?'M':'L',118,j*36,28,j<0?fi.lav:fi.orange,W,135,28)}
 },1,0,1-sel);
 if(sel>.01)local(0,39*(1-sel),()=>{
   fpExperimentControls('J',0);
   fpCard(996,495,301,165,29);
   fpWords('正常 → 最短',997,455,26,fi.quiet);
   fpWords('8 天 → 6 天',997,527,40,fi.green,247)
 },1,0,sel);
 if(sel>.2){
  const q=stepEase(t,6.87,7.7);
  for(let i=0;i<2;i++)fpInkCircle(targetX,233+85*i,73,35,q,fi.gold,7)
 }
 let q=stepEase(t,.47,2.89),j=stepEase(t,6.32,7.72);
 fpCoin(1148-120*q+163*j,485-81*q-49*sin(PI*q)+3*j,.81,'bright',-1,.1,0,'float');
 if(t>6.39)local(72,479,()=>hero(0,0,.86,'bright',1,.075,'wave'),bounce(t,6.39,7.13))
}
function fpCheaper(){
 const t=secs,pages=bookNow.site.pages,q=stepEase(t,.44,1.57),swap=pathEase(t,6.72,8.32),show=stepEase(t,10.29,11.56);
 fpWorld(1,1.79);
 fpTitle('两次加号，换个地方按',t<7.2?'J 从 8 天压到 6 天，六条路一起重算':'比较费用之前，先检查工期是否达标','目标 42 天');
 if(swap<1)local(-1246*swap,0,()=>{
   fpRace(pages[4],pages[0],q);
   fpLabel('J 减 '+round(2*q)+' 天',1182,243,24,fi.blue,W,166,12);
   fpCoin(1187,354,.79,'happy',-1,.04,0,'leap');
   fpLabel('+'+round(2*q)*100+' 元',1187,464,25,fi.green,W,166,13);
   for(const at of [.55,1.19])fpBurst(1182,254,85,ramp(t,at,at+.61),7)
 });
 if(swap>0)local(1280*(1-swap),0,()=>{
   for(let j=0;j<2;j++){
    const x=354+578*j,pg=pages[j?4:2],c=j?fi.green:fi.red,base=j?fi.mint:'#ffe5d4';
    local(x,373,()=>{
     fpCard(0,0,455,343,33,W,9);
     fpLabel((j?'J':'M')+' 减 2 天',0,-160,32,c,W,330,33);
     fpWords('工期',-165,-78,29,fi.quiet,100,'left');
     fpWords(pg.duration+' 天',168,-81,53,c,214,'right');
     box(-167,-32,334,5,1,fi.light);
     fpWords('增加费用',-165,21,29,fi.quiet,133,'left');
     fpWords(pg.more+' 元',168,13,50,fi.deep,176,'right');
     box(-178,73,356,71,25,base);
     fpWords(j?'刚好达标':'还差一天',-22,107,36,c,230);
     if(j)tick(125,107,36,c);
     else cross(125,107,29,c)
    },.9+.1*stepEase(t,7.13+j*.55,8.24+j*.59));
   }
   fpCoin(642,298-63*sin(show*PI),.94,show>.91?'happy':'think',show>.29?1:-1,-.08+.19*show,0,'point');
   if(show>.2)local(640,568,()=>fpLabel('快 1 天，也少花 100 元',0,0,31,fi.deep,W,596,34),bounce(t,10.48,11.17));
   if(t>11)fpBurst(932,214,104,ramp(t,11.08,11.81),12);
 })
}
function fpBudget(){
 const t=secs,pages=bookNow.site.pages,v=stepEase(t,.88,1.67),reset=stepEase(t,5.06,6.31),open=stepEase(t,8.42,9.31);
 const resolve=stepEase(t,12.42,13.18),hint=stepEase(t,14.73,15.76);
 fpWorld(0,1.18);
 fpTitle('方案核对','目标变了，最低费用也要重算',t>5.76?'目标 38 天':'目标 42 天');
 fpCard(634,373,892,416,30);
 let old=t<5.75;
 box(223,186,828,74,19,fi.light);
 fpWords('查看最低费用与方案',260,222,33,fi.blue2,550,'left');
 local(1001,222,()=>chain([-10,-6,1,5,12,-6],fi.blue,6),1,PI*v);
 if(t<2.4)fpPointer(944+40*v,259-43*v,ramp(t,1,1.66),1.13);
 if(t>4.1&&t<7.51)fpPointer(1068+85*reset,252-181*reset,ramp(t,5.18,5.84),1.21);
 if(v>.08){
  let d=old?42:38;
  local(637,335,()=>{
    fpWords('目标工期',-361,-18,25,fi.quiet,171,'left');
    fpWords(d+' 天',-174,-20,41,fi.ink,154);
    fpWords('最低增加费用',-40,-18,25,fi.quiet,180,'left');
    fpWords(old||resolve>.53?'+'+bookNow.site.best[d].fee+' 元':'？',375,-21,41,fi.green,194,'right');
   },.99+.05*sin(PI*reset),0,v);
   if(old){
    fpLabel('J 减 2 天',642,428,40,fi.mint,fi.green,460,52);
    fpWords('8 天 → 6 天，每天 100 元',640,512,28,fi.quiet,693)
   }else{
    for(let j=0;j<2;j++){
     const py=409+j*90;
     let amt=stepEase(t,6.41+j*2.35,7.4+j*2.36),active=hint>.61&&!j;
     if(amt>0)local(633,py,()=>{
       box(-385,-34,770,68,21,active?fi.mint:fi.light);
       fpLabel('方案'+(j?'二':'一'),-289,0,26,active?fi.green:fi.blue2,W,156);
       let prof=pages[5+j];
       fpWords('J 减 2 天  +  N 减 3 天  +  '+(j?'M':'G')+' 减 1 天',71,0,30,fi.ink,521);
       if(active)tick(349,0,35,fi.green);
     },.98,0,amt)
    }
   }
 }
 if(t>14.26)fpPointer(936-51*hint,450-34*hint,ramp(t,15.1,15.7),1.09);
 fpCoin(1136,377-104*resolve-61*sin(PI*resolve),.94,resolve===1?'happy':'think',-1,-.09,0,resolve===1?'leap':'float');
 hero(122,474,1.04,t>13?'happy':'bright',1,-.055,'point');
 if(resolve>0)fpBurst(1134,280,116,ramp(t,12.7,13.74))
}
function fpMemo(){
 const t=secs,a=stepEase(t,2.86,5.67),b=stepEase(t,5.96,6.48),c=stepEase(t,6.68,9.58),d=stepEase(t,9.72,11.96);
 fpWorld(4,.75);
 fpTitle('把这次失误写给明天','只留一行能帮你应付新图的提醒','自我复盘');
 fpPaper(640,378,900,398,-.018,()=>{
  let words=['关键路径只找一次','每改一次工期，','重新比较所有路径。'];
  let x=-220,j=t<6.4?0:t<9.67?1:2;
  for(let i=0;i<3;i++){
   let y=-103+i*106,amt=[a,c,d][i],w=[377,362,450][i];
   box(-371,y+43,740,4,2,'#e7eff6');
   if(i!==2)fpLabel(i?'现在':'原先',-302,y,29,i?fi.green:fi.quiet,W,135,26);
   if(amt>0)clip(x-6,y-34,mx(1,(w+14)*amt),74,1,()=>fpWords(words[i],x,y,48,i===0?fi.quiet:fi.deep,w,'left'));
   if(i===0)trail(x-12,y+8,x+w+4,y-5,b,fi.red,8,false);
   if(t>2.51&&i===j&&t<12.48){
     let step=amt*(w+8);
     fpMarker(x+step,y+17+8*sin(step*.105),.77,.83+.16*sin(amt*TAU),i===0?fi.blue:fi.green)
   }
  }
  if(t>12.42)local(311,94,()=>{
    disk(0,0,53,fi.teal);tick(0,0,61,W)
  },bounce(t,12.41,12.97));
 });
 let jump=stepEase(t,11.92,13.16);
 fpCoin(1106+27*jump,498-267*jump-96*sin(PI*jump),1.03,jump===1?'happy':'bright',-1,-.1,0,'leap');
 hero(135,478,1.07,t>11.82?'happy':'think',1,.08,'stay');
 fpBurst(962,462,102,ramp(t,12.7,13.41))
}
