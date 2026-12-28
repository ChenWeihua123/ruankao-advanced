/* Scene actions share one clock with their captions and the learning page. */
function movePoint(hot,all){
 let {i,j,q,g,a,info,k,b}=hot;
 const prefix=part.ref;
 const nowPart=s=>mn(1,mx(0,(secs-(all[s]?.a??span))/((all[s]?.end??span)-(all[s]?.a??span)||1)));
 function tab(y=527,s=28){
  let n=all.length,w=mn(1170/n,363);
  for(let r of all){
   let x=640+(r.i-(n-1)*.5)*w,h=r.i===i,o=r.i<i;
   box(x-w*.47,y-29,w*.94,58,14,h?NIGHT:o?W:pl[1]);
   chipNum(r.i+1,x-w*.47+36,y,18,h?GOLD:o?AQUA:W,h?NIGHT:o?SEA:STEEL);
   ftext((prefix==='z21.2.3e1'?['端 · 采集','管 · 传输','云 · 综合分析'][r.i]:r.b),x+19,y,s,h?W:o?INK:STEEL,true,'center',w*.94-82);
   if(h)box(x-w*.4,y+25,w*.8*q,4,2,TEAL)
  }
 }
 function panel(A,B,X,Y,Wd,hue){
  box(X-Wd*.5,Y-54,Wd,108,19,W);
  ftext(A,X,Y-22,26,hue||SEA,true,'center',Wd-20);
  ftext(B,X,Y+21,30,INK,true,'center',Wd-20)
 }
 if(prefix==='z21.1.1e1'){
  tab();
  const x=365,Y=388;
  box(66,190,1148,287,22,W);
  if(!j){
   disk(320,330,125,'#eff6ff');
   for(let d of [-1,1]){
    let xx=320+d*81,amt=(d>0?79:36)+4*hover(1,d);
    box(xx-17,232,34,151,16,W,NIGHT,6);
    disk(xx,381,30,W,NIGHT,6);
    let c=d>0?RED:OCEAN;
    box(xx-8,381-amt,16,amt,8,c);
    disk(xx,381,20,c);
    for(let i=0;i<6;i++)line(xx+21,368-i*21,xx+(i%2?28:38),368-i*21,NIGHT,3);
    ftext(d<0?'参照':'待测',xx,440,24,c);
    label(d<0?'0 ℃':'+2 ℃',xx,217,W,c,26,130,14)
   }
   ftext('同一杯冰水',862,249,28,STEEL);
   let u=plus(.99,1.26);
   local(862,332,()=>{ftext('相差 2 ℃',0,0,56,RED)},.9+.1*u,0,u);
   if(u>.9)label('精确性  ·  离真值有多远？',862,419,ICE,INK,28,643,15)
  }else if(j===1){
   ftext('每小时应留一次记录',640,240,29,INK);
   const count=7,to=52+1122*ease(q);
   for(let j0=0;j0<count;j0++){
    let xx=169+j0*155,bad=[2,3].includes(j0),r=mx(0,out(clamp((q-j0*.076)*4)));
    box(xx-61,294,122,97,14,bad?'#fff0e6':'#e7f7f3');
    if(r>.001){if(bad)cross(xx,343,41*r,RED);else tick(xx,343,39*r,SEA)}
    ftext((j0+8)+' 时',xx,431,25,bad?RED:STEEL)
   }
   line(to,272,to,403,OCEAN,4);disk(to,276,6,OCEAN)
  }else {
   ftext('原始读数',330,245,27,STEEL);
   ftext('独立重算',907,245,27,STEEL);
   [2,3,4].forEach((n,index)=>{
     let X=184+148*index,p=pop(clamp((q-index*.11)*4.7));
     box(X-59,288,118,98,14,ICE);
     local(X,337,()=>ftext(n+' ℃',0,0,36,OCEAN),.73+p*.27,0,p)
   });
   arrow(590,337,676,337,INK,5,15,mn(1,q*5));
   ftext('（2＋3＋4）÷ 3',910,313,34,INK);
   let w=out(clamp((q-.28)*4));local(910,401,()=>{
      label('平均值   3 ℃',0,0,AQUA,SEA,33,380,15);tick(167,0,30,SEA)
   },.78+.22*w,0,w)
  }
  return true
 }
 if(prefix==='z21.2.3e1'){
  tab();
  box(55,187,1170,298,22,'#e5ebff');
  const x=286+97*ease(nowPart(0)),y=434;
  let p=plus(all[1].a,.68),h=plus(all[2].a,1.1);
  clip(55,187,1170,298,22,()=>{
   city(54,402,1190,210,'#d4def9',0);
   box(55,429,1170,61,5,NIGHT);
   for(let k=0;k<19;k++)box(56+k*70-(secs*44)%70,454,36,6,2,W)
  });
  let z=clamp((secs-all[0].a)*.53);
  truck(x,y,.68,OCEAN,.4,true);
  traffic(582,351,.7,0);box(579,400,6,34,1,INK);
  local(x-48,255,()=>bubble('车速  8 km/h',0,0,W,OCEAN,25,282),z);
  if(p>.05){
   let xx=812;cloud(xx,270,2.45,W);ftext('路况平台',xx,264,27,SEA);
   const t=clamp(((secs-all[1].a)*.65)%1);
   for(let hh=0;hh<2;hh++){
    let k=(t+.45*hh)%1;
    let pos=bezpoint(x+60,337,x+143,201,641,214,728,278,k);
    if(hh===0)bez(x+60,337,x+143,201,641,214,728,278,OCEAN,4);
    disk(...pos,11,hh?W:GOLD,OCEAN,3)
   }
   if(!h)label('发送位置与车速',858,380,W,INK,27,352,11)
  }
  if(h){
   const cols=[SEA,RED,OCEAN,'#755cbe'];
   for(let jj=0;jj<4;jj++){
    let xx=(jj?529+jj*147:191)-(1-h)*31;
    local(xx,411,()=>courier(0,0,.81,cols[jj]),1,0,h);
    if(jj&&h>.42){let v=(secs*.45+.28*jj)%1;line(xx,372,826,318,TEAL,3);disk(mix(xx,826,v),mix(372,318,v),8,GOLD)}
   }
   local(1083,250,()=>label('多车变慢',0,0,NIGHT,W,26,205,15),.8+.2*h,0,h)
  }
  return true
 }
 if(prefix==='z21.3.3e1'){
  tab();
  const when=nowPart(1),l=plus(a,.66);
  box(65,188,1150,285,24,W);
  let pts=[213,645,1058];
  let pos1=clamp(when*1.3);
  dash(pts[0],351,pts[2],351,pl[3],6,[12,12],-14*secs);
  line(pts[0],351,mix(pts[0],pts[2],pos1),351,TEAL,6);
  for(let t=0;t<3;t++){
   let cap=['寄件','转运','签收'][t],xx=pts[t],on=t===0||pos1>t*.46;
   ftext(cap,xx,413,31,on?INK:MUTE);
   disk(xx,351,14,on?SEA:W,on?W:pl[3],4);
   if(on)tick(xx,351,15,W)
  }
  if(!j){
   packet(213,267,.97);
   shop(1058,274,.93,OCEAN);
   bubble('我没收到货',704,254,'#fff0d5',DARKGOLD,27,319);
   question(438,267,.7)
  }else if(j===1){
   let xx=mix(213,1058,pos1);
   if(q<.55)label('运单  0729',212,223,NIGHT,W,25,234,14);
   courier(xx,290+2*hover(2.4),1.08,OCEAN);
   for(let t=0;t<3;t++)if(pos1>t*.42+.05&&xx-pts[t]>120)ftext(['09:30','14:20','16:00'][t],pts[t],285,28,SEA)
   if(q>.72)label('签收时间 16:00',884,220,NIGHT,W,25,245,14);
  }else{
   shield(200,265,.88,SEA);
   label('运单  0729',444,266,ICE,INK,26,266,12);
   ftext('姓名与电话',791,265,26,STEEL);
   box(900,247,235*l,38,8,NIGHT);
   if(l>.8)ftext('李 *   13******06',1017,265,23,W)
  }
  return true
 }
 if(prefix==='z21.5.2e1'){
  tab();
  const start=all[1].a;
  const g=out(ramp(secs,start+.27,start+2.85)),v=plus(all[2].a,.74);
  box(78,191,1124,288,21,NIGHT);
  clip(78,191,1124,288,21,()=>{
   for(let m=0;m<12;m++){
     let xx=116+m*94;let y=260+64*sin(m*4.6);
     if(xx<470||xx>720)spark(xx,y,5+3*hover(.5,m),m%2?'#5e89bf':GOLD)
   }
   for(let m=-5;m<=5;m++)line(640+m*86,386,640+m*151,489,'#2b4974',3);
   for(let y=386;y<480;y+=28)line(80,y,1200,y,'#2b4974',3);
   oval(634,446,202,30,'#234c6d');
   let s=clamp(.46+ph*2.8),h=74*s+66*g,y=412-h;
   box(600,383,68,59,11,ORANGE);
   line(634,391,634,y,TEAL,8);
   for(let dir of [-1,1]){
    let X=634+dir*28;
    local(X,y+30+dir*16,()=>oval(0,0,37,13,TEAL),s,-dir*.44)
   }
   for(let j0=0;j0<8;j0++){
    const u=j0*PI*.25+hover()*.076,cc=j0%2?'#fff0c7':'#ffbc75';
    disk(634+g*cos(u)*32,y+g*sin(u)*32,20*g,cc)
   }
   disk(634,y,8+11*g,GOLD);
   box(592,382,84,13,7,'#f6b454');
   if(j<2){
    phone(270,318,1.03,OCEAN,j?'×':'✓');
    label(j?'用户离线':'用户在线',268,420,j?'#2c4865':SEA,W,25,236,11);
    clock(950,313,65,ease(clamp(secs/6.5))*.64,W,INK);
    ftext(j?'后台继续计时':'现实时间',950,427,26,W)
   }else{
    ftext('朋友上线',312,273,28,W);
    phone(314,375,1,SEA);
    bez(361,381,422,398,424,297,548,295,TEAL,5);
    let q1=(secs*1.37)%1;
    for(let r=0;r<4;r++){let p=(q1+r*.25)%1,x=822-r*13-p*111,y=276+p*113;
      water(x,y,.17+p*.085,SKY)}
    local(944,252,()=>{box(-70,-35,112,77,19,SKY);arc(45,-4,33,-.5,.5,SKY,12);poly([-60,18,-119,-37,-119,-17,-63,32],SKY)},v,-.45)
   }
  });return true
 }
 if(prefix==='z22.1.3e1'){
  tab();
  const hue=[OCEAN,SEA,'#6956b8'][i],file=i===1,block=i===2;
  let left=233,right=1035;
  box(58,188,1164,295,23,W);
  let t=clamp(q*1.44);
  alpha(t,()=>{
   let size=clamp(q*4),ix=mix(left+163,right-123,.02+.94*((secs*.49)%1));
   dash(left+144,314,right-162,314,pl[3],6,[17,10],secs*-23);
   arrow(left+144,314,right-166,314,hue,5,13,size);
   if(file)folder(ix,314,.52,GOLD);
   else for(let x=0;x<3;x++)box(ix-33+24*x,303,19,23,4,x===1?GOLD:hue)
  });
  monitor(left,303,1.21,NIGHT);
  if(file)ftext('共享',left,286,27,SEA);else folder(left,285,.62,GOLD);
  if(block)servers(right,300,1.06,hue);
  else database(right,302,1,hue,.44+.35*hover(.8));
  label(['直连','文件共享','专用存储网络'][i],640,228,pl[1],INK,26,460,10);
  ftext(file?'客户端':'主机管文件',left,424,28,INK);
  ftext(['外接硬盘','设备管文件','提供逻辑磁盘'][i],right,424,28,hue);
  ftext(i===1?'网络传文件':'按块读写',640,385,30,hue);
  return true
 }
 if(prefix==='z22.1.3e2'){
  tab();
  let x=347;
  if(j<2)ftext('一个门店  /  当天 10,000 杯',343,222,31,INK);
  let arr=['08:14    绿茶   ¥12','08:21    奶茶   ¥16','08:23    红茶     ¥0','08:30    绿茶   ¥12'];
  for(let m=0;m<4;m++){
   let p=pop(ramp(secs,.28+m*.7,.8+m*.7)),y=281+54*m;
   local(x,y,()=>{
    box(-263,-22,526,44,10,j&&m===2?NIGHT:W);
    ftext('000'+(m+1),-235,0,23,j&&m===2?GOLD:MUTE,true,'left');
    ftext(arr[m],66,0,24,j&&m===2?W:INK)
   },.9+.1*p,0,p)
  }
  if(!j){coffee(925,335,1.43,TEAL,false);for(let k=0;k<5;k++){let t=(secs*.6+k*.2)%1;disk(892+12*k,249-33*t,5+4*t,OCEAN)}}
  else{
   let p=clamp((secs-all[1].a)*1.8);
   for(let j=0;j<4;j++){arrow(613,285+54*j,785,351,TEAL,4,10,p)}
   local(995,344,()=>{
    box(-194,-111,392,221,26,W);
    label(j===2?'多维库 · 汇总':'日汇总',0,-64,ICE,OCEAN,25,316,11);
    ftext('10,000',0,4,56,SEA);
    ftext(j===1?'哪一杯免单？':'快速生成月报',0,69,27,INK)
   },.94+.06*pop(p),0,p);
   if(j===2)label('关系库 · 明细',340,227,INK,W,27,510,12)
  }
  return true
 }
 if(prefix==='z22.1.5e1'){
  tab();
  const bp=nowPart(0),high=out(clamp((bp-.28)*2.35)),lift=out(clamp((nowPart(1)-.18)*2)),fall=out(clamp((nowPart(2)-.07)*1.95));
  const ff=1+round(9*(high-fall));
  box(67,201,408,260,22,W);
  label('示例  /  每分钟查询',270,240,ICE,OCEAN,26,380,14);
  ticket(155,347,.83,OCEAN);
  ftext(ff+' 万次',322,319,42,INK);
  box(240,372,181,15,6,SKY);box(240,372,181*(ff/10),15,6,ff>3?ORANGE:OCEAN);
  arrow(482,332,544,332,pl[2]);
  const scale=lift-fall;
  box(557,187,648,296,24,W);
  ftext('计算资源',694,273,28,INK);
  for(let n=0;n<5;n++){
   let xx=840+n*72;
   let p=n===0?1:clamp(scale*5-n+1);
   disk(xx,273,32,pl[1]);
   if(p>.01)local(xx,273,()=>gear(0,0,31,SEA,secs*.56+n),p,0,p)
  }
  dash(602,326,1162,326,pl[1],4);
  ftext('存储资源',694,390,28,INK);
  database(878,390,.63,OCEAN);
  ftext('保持不变',1049,390,29,STEEL);
  return true
 }
 if(prefix==='z22.2.6e1'){
  tab();
  box(138,196,1004,277,22,NIGHT);
  clip(153,211,974,247,15,()=>{
   box(153,211,976,244,12,SKY);
   city(156,350,979,123,'#accdf0',0);
   let dt=clamp(nowPart(0)*1.41-.34),shift=dt*126,h=clamp((q-.16)*1.7),X=593+shift;
   box(136,329,1010,137,0,'#a1dfca');
   poly([X-128,329,X+128,329,1088,471,218,471],'#556e87');
   for(let k=0;k<3;k++){
    let p=j===2?.33*k:(secs*.8+k*.33)%1;
    let cx=mix(X,664,p);
    line(cx,mix(342,467,p),cx+1,mix(346,471,p)+p*19,W,2+p*9)
   }
   local(501,448,()=>{
    disk(0,0,72,'#607a9e',NIGHT,17);
    for(let k=0;k<3;k++){let t=(k/3+.09)*TAU;line(0,0,74*cos(t),74*sin(t),NIGHT,11)}
    disk(0,0,23,NIGHT);disk(0,0,9,GOLD)
   },1,dt*1.26+(j===1?.074*hover(5):0));
   traffic(979,288,.81,j===2?2:0);
   box(972,347,12,67,3,INK);
   if(j===2){
    let xx=mix(885,488,h);
    for(let r=0;r<11;r++)box(502+r*36,352,24,13,1,'#fff8');
    local(xx,359+2*sin(20*q),()=>{
     line(-2,-18,-9-6*hover(3),2,NIGHT,6);
     line(2,-18,8+6*hover(3),2,NIGHT,6);
     box(-11,-51,21,35,6,SEA);
     line(1,-47,-14+7*hover(4),-21,SEA,7);
     disk(-2,-61,11,'#ffa968');
     arc(1,-61,10,1,1.91,NIGHT,5)
    })
   }
   if(j===1){for(let n=0;n<3;n++){let p=(n/3+secs*.96)%1;arc(541,406,56+47*p,-.32,.06,ORANGE,6)}}
   label(['转动方向盘','声音 ＋ 震动','行人看灯过街'][j],341,251,W,INK,27,320,12);
   if(j===0)arrow(617,273,737,273,OCEAN,8,17,dt)
  });
  return true
 }

 if(prefix==='z23.2.2e1'){
  tab(); 
  const rows=[['报销单',0,0],['付款记录',1,0]];
  for(let r=0;r<2;r++){
   let x=299+r*606;
   box(x-225,193,451,274,24,W);
   ftext(rows[r][0],x,232,30,INK);
   for(let l=0;l<3;l++){
    let duplicate=l===2&&r,highlight=duplicate||l===1;
    let y=290+57*l;
    let v=plus(l*.22+r*.45,.45);
    local(x,y,()=>{
     box(-203,-25,406,50,8,j&&highlight?NIGHT:ICE);
     let fg=j&&highlight?W:INK;
     ftext('票号  '+(duplicate?'B02':['A01','B02','C03'][l]),-100,0,25,fg);
     ftext('¥ '+(duplicate?'60':[48,60,32][l]),117,0,25,j&&highlight?GOLD:STEEL)
    },1,0,v)
   }
  }
  if(i!==2)for(let r=0;r<3;r++){
    let from=538,to=658,y=290+r*57,fy=r===2?347:y;
    let k=out(clamp((secs-(r===2?all[1].a+.14:1.5+r*1))*2.15));
    if(k)arrow(from,fy,to,y,r===2?RED:TEAL,6,13,k)
  }
  if(i===1){label('重复？',1178,377,RED,W,24,111,10)}
  if(i===2) {
   let s=spring(a),x=986+sin(q*TAU)*33;
   local(x,359,()=>magnify(0,0,.67,OCEAN),s);
   label('再查原始凭证',1128,225,NIGHT,W,22,183,11);
   box(68,188,464,285,19,W);
   ftext('每月异常记录数',300,230,25,STEEL);
   for(let m=0;m<5;m++){let xx=127+m*86,b=[2,3,8,2,1][m],h=b*16*clamp((q-m*.075)*3);box(xx-25,416-h,51,h,7,m===2?RED:SKY);ftext((3+m)+'月',xx,442,22,INK);if(q>.5)ftext(b,xx,393-h,22,INK)}
  }
  return true
 }
 if(prefix==='z23.2.3e1'){
   tab();
   box(73,183,1134,300,26,W);
   let T=plus(a,.6),cx=335;
   box(138,210,407,248,15,ICE);
   ftext('付款单  0086',cx,250,29,INK);
   ftext('12 件 × 50 元',cx,306,34,INK);
   line(182,338,492,338,SKY,3);
   for(let m=0;m<2;m++){
    let xx=246+176*m,b=m===0||j===2,t=b?SEA:MUTE;
    box(xx-75,362,148,68,14,b?AQUA:pl[1]);
    ftext(b?(m?'李  敏':'林  青'):'未签字',xx-17,395,24,t);
    if(b)tick(xx+45,396,21,t);
    else if(j===0)cross(xx+47,396,19,RED)
   }
   arrow(582,340,675,340,pl[3],6,16);
   let x=911;
   if(!j){ftext('要求  /  双人复核',x,243,25,STEEL);ftext('仅 1 人签字',x,328,48,RED);
    label('控制没有按要求执行',x,413,APRICOT,DARKGOLD,25,386,12)}
   else{
    ftext(j===1?'银行流水  /  600 元':'整改后再抽样',x,253,28,STEEL);
    ftext(j===1?'12 × 50 = 600 元':'两次签字都要查',x,335,39,INK);
    label(j===1?'金额相符':'核验整改效果',x,416,AQUA,SEA,27,364,11);
    if(j===2)spark(1105,258,16+5*hover(),GOLD)
   }
   return true
 }
 if(prefix==='z24.1.1e1'){
  tab();
  box(67,185,1146,286,20,W);
  face(163,440,.84,0,1,'point',true);
  let t=cue('编码/统一',.46,.6);
  if(i<2){
   for(let r=0;r<2;r++){
    let x=r?961:509;
    box(x-184,210,368,195,16,ICE);
    ftext(r?'药房系统':'处方系统',x,246,27,STEEL);
    line(x-160,276,x+160,276,SKY,2);
    glyph('箱',x-110,338,.68,OCEAN);
    ftext(t>.61?'A-12':r?'药片甲':'甲片',x+54,333,39,t>.6?SEA:INK);
    ftext('每盒 20 片',x+56,376,24,STEEL);
   }
   let same=t>.65;
   disk(734,312,29,same?AQUA:APRICOT);
   if(!same)cross(734,312,25,RED);else tick(734,312,26,SEA);
   if(same){
    let k=clamp((t-.65)/.35);arrow(560,439,900,439,TEAL,6,15,k);disk(561+340*k,439,8,TEAL)
   }else label('同一种药，名字对不上',736,439,ICE,STEEL,24,497,14);
  }else{
    let st=cue('上线',.82,.73);
    ftext('取药平均等候时间  /  示意',746,239,29,INK);
    for(let r=0;r<2;r++){
     let y=317+85*r,len=r?208*st:521;
     ftext(r?'上线后':'上线前',370,y,27,STEEL);
     box(467,y-21,570,42,10,ICE);box(467,y-21,len,42,10,r?TEAL:OCEAN);
     if(!r||st>.92)ftext(r?'查实绩':'定目标',1086,y,26,r?SEA:INK)
    }
    if(st>.5)tick(1170,403,28,SEA)
  }
  return true
 }
 if(prefix==='z24.1.2e1'){
  tab();
  box(66,183,1148,295,20,NIGHT);
  disk(146,246,35,GOLD);disk(162,235,29,NIGHT);
  for(let n=0;n<7;n++)spark(225+n*135,215+sin(n*2)*8,5+hover(n+1)*2,W);
  let v=out(clamp(secs*.47));
  box(112,409,455,6,3,STEEL);
  local(202*v+48,370,()=>{box(-105,-97,154,99,12,TEAL);box(48,-66,71,67,13,OCEAN);box(61,-57,52,28,4,ICE);glyph('箱',-26,-47,.61,W);for(let x of [-63,82]){disk(x,5,22,CHAR);disk(x,5,11,W);disk(x,5,5,STEEL)}},1,0,v);
  face(478,408,.74,4,-1,j===1?'wave':'idle',i===1);
  ftext('23:00  ·  夜间到货',294,442,26,W);
  const coords=[[900,244],[683,341],[1117,341],[900,432]];
  let names=['任务','人员','结构','信息与控制'];
  for(let [r,t]of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]){
   let [a,b]=coords[r],[u,v]=coords[t];
   line(a,b,u,v,STEEL,4);let d=(secs*.4+t*.4)%1;
   disk(mix(a,u,d),mix(b,v,d),6,TEAL)
  }
  for(let r=0;r<4;r++){
   let [x,y]=coords[r],p=[0,1,1,2][r],on=p===j;
   box(x-87,y-32,174,66,13,on?GOLD:p<j?AQUA:ICE);
   ftext(names[r],x,y,27,INK)
  }
  return true
 }
 if(prefix==='z25.2.5e1'){
  tab();
  box(61,182,1159,298,25,W);
  let u=cue('确认',.18);
  face(183,439,.93,0,1,j===0?'point':'idle',true);
  label('工号 025',187,450,ICE,STEEL,25,205,10);
  if(!j){
    glyph('卡',436,321,.96,OCEAN);
    arrow(535,324,756,324,OCEAN,5,14,plus(.48,1.52));
    if(u>.23){disk(876,319,78,AQUA);tick(876,319,86*u,SEA)}
    else glyph('锁',876,319,.92,STEEL);
    ftext('你是谁？',654,247,30,INK);
    label(u>.25?'身份已核对':'核对账号与凭据',653,426,u>.23?AQUA:ICE,u>.23?SEA:INK,26)
  }else if(j===1){
    let blocked=cue('看不到',.48);
    for(let r of [0,1]){
     let y=262+r*129,ready=r?blocked:hot.val;
     box(343,y-53,818,108,17,ICE);glyph(r?'隐':'地',423,y,.56,r?RED:OCEAN);
     ftext(r?'查看同事工资':'修改本人地址',685,y,30,INK);
     if(ready>.05)local(1008,y,()=>{label(r?'拒绝':'允许',0,0,r?APRICOT:AQUA,r?DARKGOLD:SEA,28);},.8+.2*ready,0,ready)
    }
  }else{
   ftext('操作记录  /  示例',732,232,31,INK);
   for(let m=0;m<3;m++){
    let x=462+268*m;
    box(x-127,278,254,129,14,ICE);
    ftext(['谁','什么时候','做了什么'][m],x,311,22,STEEL);
    ftext(['025','09:15:07','修改本人地址'][m],x,361,29,INK)
   }
   let t=ease(q),x=406+t*661;
   magnify(x,406+4*hover(),.68,OCEAN)
  }
  return true
 }
 if(prefix==='z25.3.2e1'){
  tab();box(71,182,1138,298,25,W);
  box(96,204,693,254,19,ICE);
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){
    let x=312+c*186,y=274+r*122;
    let hold=j===0&&!r&&c===2;
    if(hold)disk(x,y,57,APRICOT);
    if(j===1||hold)dash(155,324,x,y,pl[3],4,[7,12],-38*secs);
    box(x-57,y-31,114,62,12,W);box(x-35,y-30,70,44,7,INK);box(x-29,y-25,58,32,4,j===1?TEAL:SKY);
    if(j===1)disk(x,y-10,7+2*hover(1,c),W);
  }
  box(127,310,72,30,8,NIGHT);
  for(let d of [-1,1])line(163+d*24,308,159+d*36,265,INK,4);
  for(let r=0;r<3;r++)arc(163,288,18+r*16,1.2,1.8,j===2?SEA:OCEAN,4+1.7*hover(1,r));
  let x=990;
  ftext(['最远工位','并发开会','访客网络'][j],x,245,32,INK);
  if(j===0){
   let t=cue('最远',.2);
   for(let r=0;r<4;r++){
    let h=(r+1)*28;box(x-93+r*49,404-h,34,h,6,r>1&&t>.51?SKY:OCEAN)
   }
   ftext(t>.5?'走远再测':'门口信号满格',x,442,25,STEEL);
  }else if(j===1){
    for(let r=0;r<9;r++){
     let k=53+29*hover(.7,r);box(x-128+29*r,412-k,19,k,6,r===7?RED:TEAL)
    }
    ftext('高峰时延也要看',x,443,24,STEEL)
  }else{
   glyph('盾',x,341,.89,SEA);label('验证隔离',x,442,AQUA,SEA,25)
  }
  return true
 }
 if(prefix==='z25.3.4e1'){
  tab();
  for(let r=0;r<2;r++){
   let x=306+670*r;
   box(x-233,190,466,280,21,W);label(r?'远端机器':'本机',x,237,r?AQUA:SKY,r?SEA:INK,26,301,12);
   for(let m=0;m<2;m++){
    let xc=x-110+m*220;
    glyph(r?(m?'拼':'链'):m?'链':'机',xc,337,.72,r?SEA:OCEAN);
    ftext((r?['存根','组件']:['应用程序','代理'])[m],xc,424,26,INK)
   }
   arrow(x-39,337,x+40,337,r?TEAL:OCEAN,5,12,r?(j===2?plus(a-.1,.71):0):plus(1,.64))
  }
  if(j){
   let ret=cue('返回',.82),f=ret>.17;
   ftext('RPC',640,274,29,INK);
   let s=f?796:488,e=f?488:796,d=f?ret:j===1?clamp(q*1.46):1;
   arrow(s,333,e,333,f?TEAL:OCEAN,6,16,d);
   let p=mix(s,e,d);
   local(p,333,()=>{box(-32,-23,64,46,8,GOLD);line(-29,-18,0,5,NIGHT,3);line(29,-18,0,5,NIGHT,3)},.78);
   ftext(f?'返回结果':'传递参数',640,395,26,f?SEA:INK)
  }
  return true
 }
 if(prefix==='z26.2.1e1'){
  tab();
  let day=cue('十几年/几十年',.41);
  for(let t=0;t<2;t++){
    let xx=t?938:343;
    box(xx-275,185,550,295,23,W);
    let water=t?SKY:AQUA;
    clip(xx-260,260,520,159,16,()=>{
     box(xx-260,260,520,160,0,ICE);
     box(xx-260,357,520,93,0,water);
     for(let f=0;f<13;f++){
      let sx=xx-264+((f*69+secs*23)%551),sy=373+((f+1)*27)%42;
      line(sx,sy,sx+24,sy,t?'#a2c9f6':'#92dfd1',4)
     }
     for(let r of [-1,1]){
      let x=xx+r*143;
      box(x-9,308,18,t?90:70,4,STEEL)
      box(x-18,t?391:370,36,11,4,INK)
      oval(xx+r*264,357,t?64:124,61,'#99d6ab')
     }
     let b=plus(.17+t*.91,1.13);
     box(xx-247,302,494*b,19,5,OCEAN);
     if(b>.78){
      for(let n=0;n<23;n++)box(xx-240+n*21,290,4,13,0,INK);
      line(xx-241,291,xx+230,291,INK,4)
     }
     if(i===1){
      let X=xx-180+385*((secs*.27+t*.43)%1);
      box(X-26,275,55,14,4,ORANGE);
      box(X-19,261,32,16,4,GOLD);
      disk(X-16,292,7,INK);disk(X+15,292,7,INK)
     }
    });
    ftext(['甲河','乙河'][t]+['  ·  浅滩','  ·  深槽'][t],xx,221,28,INK);
    let v=[['地质条件不同','周边居民不同'],['施工有起点和终点','桥可以长期使用'],['达到目标可以结束','无法继续也可提前结束']][j];
    label(v[t],xx,448,j===2&&t?APRICOT:ICE,INK,26,473,11)
  }
  return true
 }
 if(prefix==='z26.2.4e1'){
  tab(523,26);
  box(68,179,1144,294,22,W);
  let stops=['公交读卡器','换乘优惠','交通或医疗？','结算与退款'];
  let desc=['一次改造，有明确结果','公交和地铁协调实现效益','投资对齐战略','持续、重复的日常服务'];
  let X=685,Y=334;
  if(j===0){
    glyph('巴',296,315,1.41,OCEAN);
    let t=plus(.54,.85);
    glyph('卡',506-t*109,355-18*t,.74,SEA,.19);
    if(t>.8)rays(387,336,58,t,GOLD)
  }else if(j===1){
    glyph('巴',202,315,1.01,OCEAN);glyph('站',520,315,1.02,SEA);
    arrow(285,315,437,315,TEAL,5,13,hot.val);
    glyph('卡',282+138*q,265-23*sin(PI*q),.61,SEA,.09)
    label('联动',360,402,AQUA,SEA,24,175)
  }else if(j===2){
    glyph('巴',217,331,1.06,OCEAN);glyph('院',493,332,1.03,SEA);
    let t=sin(q*TAU);glyph('钱',352+111*t,238,.64,ORANGE);
    ftext('？',355,344,40,STEEL)
  }else{
    let x=340;
    arc(x,332,102,-.4,1.46,SKY,11);
    for(let r=0;r<2;r++){
     let c=q*TAU+r*PI;
     disk(x+102*cos(c),332+102*sin(c),15,r?TEAL:OCEAN)
    }
    glyph('钱',x,332,1.05,ORANGE)
  }
  ftext(['项目','项目集','项目组合','运营'][j],889,246,28,STEEL);
  ftext(stops[j],889,Y-11,41,INK);
  label(desc[j],889,414,ICE,OCEAN,26,529,13);
  return true
 }
 if(prefix==='z26.4.6e1'){
  tab(526,27);box(74,185,1132,292,23,W);
  if(j===0){
   ftext('图书馆新设备',640,235,28,STEEL);
   for(let n=0;n<10;n++){
    let v=pop(ramp(q,.034*n,.034*n+.36));
    local(175+n*103,329,()=>{box(-34,-51,68,97,8,OCEAN);box(-25,-41,50,42,5,SKY);line(-21,21,21,21,INK,6);box(-41,45,82,12,5,INK)},v)
   }
   label('10 台自助机',640,433,ICE,INK,26,450,11)
  }else if(j===1){
   let x=731-99*ease(q);
   glyph('机',437,327,1.34,OCEAN);
   face(x,419,.93,2,-1,'hold',false);
   glyph('书',x-65-q*61,327,.54,SEA,.25);
   ftext('读者自己借书',948,327,30,INK)
  }else{
   ftext('平均等候时间',353,225,26,STEEL);
   let p=out(clamp((secs-all[2].a)*.77));
   for(let r of [0,1]){
    let y=309+r*91;
    ftext(['原来','现在'][r],187,y,26,INK);
    box(258,y-20,394,40,10,ICE);box(258,y-20,394*(r?1-p*2/3:1),40,10,r?TEAL:OCEAN);
    ftext((r?round(15-10*p):15)+' 分钟',738,y,28,INK)
   }
   if(j===2){ftext('少等',1001,260,27,STEEL);ftext(round(10*p)+' 分钟',1001,338,48,SEA)}
   else{
    glyph('量',994,304,1.02,SEA);
    label('效益与投入一起看',992,410,AQUA,SEA,24,346,12)
   }
  }
  return true
 }
 if(prefix==='b7.2.3a'){
  tab();
  box(70,186,1140,290,23,W);
  for(let m=0;m<3;m++){
    let x=208+228*m,t=plus(all[m]?.a??span,1.02),v=[100,110,135][m],h=1.26*t*v;
    let co=[STEEL,OCEAN,TEAL][m];
    box(x-65,402-h,130,h,12,co);
    ftext(['去年','今年不建','今年新建'][m],x,440,26,INK);
    if(t)ftext(round(t*v)+' 万',x,377-h,26,co);
  }
  if(j>=1)dash(475,263,784,263,SKY,4,[6,8],-22*secs);
  let x=976;
  if(j<3){
   glyph(j===0?'历':j===1?'钱':'巴',x,287,1.08,pointHues[j]);
   label(['去年净收益','自然增长 10 万','含项目效益'][j],x,412,ICE,INK,29,431,14)
  }else{
   ftext('用同一年的两种情形',x,247,25,STEEL);
   ftext('135 − 110',x,311,37,INK);
   let t=cue('二十五',.81);
   local(x,383,()=>ftext('25 万元',0,0,46,SEA),.82+.18*t,0,t);
   label('扣除自然增长',x,442,AQUA,SEA,24,320,11)
  }
  return true
 }
 if(prefix==='z27.2.2e1'){
  tab();
  box(63,185,1154,293,21,W);
  box(105,239,454,195,18,SKY);
  clip(110,246,444,182,15,()=>{
   for(let m=0;m<4;m++){
    let y=263+47*m;box(110,y-18,450,43,3,'#94d6f9');
    for(let n=0;n<17;n++)disk(125+28*n,y+23,5,n%2?W:OCEAN);
    let k=secs*.48+m*2;
    let xx=100+(485*(.5+.5*sin(k))),u=cos(k)>0?1:-1;
    local(xx,y,()=>{
     box(-40,-10,54,20,9,m%2?OCEAN:SEA);disk(16,0,11,GOLD);
     line(-12,-4,12+15*sin(6*k),-13,ORANGE,6);line(-10,5,13-11*sin(6*k),14,ORANGE,6)
    },1,u>0?0:PI)
   }
  });
  for(let r of [0,1]){
   let x=187+r*278;arc(x,235,15,1,2,STEEL,6);line(x+15,234,x+15,274,STEEL,6)
  }
  let x=867;
  ftext(['水量够不够？','哪些数据最关键？','哪种方案更合适？'][j],x,253,33,INK);
  let t=plus(a,.62);
  let data=[['水源','水质','供应能力'],['客流','建设期','运行成本'],['方案 A','方案 B','风险评估']][j];
  for(let m=0;m<3;m++){
   let v=plus(a+.3+.5*m,.54),xx=x+165*(m-1);
   local(xx,338,()=>{box(-73,-33,146,67,15,m?ICE:AQUA);ftext(data[m],0,0,26,INK)},.8+.2*v,0,v)
  }
  label(info,x,425,pl[1],INK,27,541,12)
  return true
 }
 if(prefix==='z28.1.3e1'){
  tab();
  box(63,183,1154,293,20,W);
  if(j<2){
    for(let r=0;r<10;r++){
      let y=226+51*(r%5),x=r<5?226:1054;
      let s=plus(.08*r,.51);
      let ex=r<5?539:741;
      if(j)arrow(x+(r<5?102:-102),y,ex,332+(r%5-2)*31,pl[3],5,12,plus(a+.165*r,.76));
      local(x,y,()=>{box(-98,-21,196,42,10,ICE);ftext('工作 '+String(r+1).padStart(2,'0'),-14,0,23,INK);disk(63,0,7,RED)},.75+.25*s,0,s)
    }
    let t=cue('接口',.24,.65);
    if(t<.12){glyph('机',640,315,1,OCEAN);ftext('哪里卡住了？',640,436,27,INK)}
    else{
     local(640,330,()=>{box(-87,-98,174,196,18,NIGHT);glyph('链',0,-24,.8,TEAL);ftext('同一接口',0,55,27,W)},t);
     if(j&&q>.55)label('共同瓶颈',640,211,APRICOT,RED,24)
    }
  }else{
    let v=cue('独立',.77);
    face(254,425,.96,2,1,v>.8?'idle':'point',v<.7);
    face(1026,425,.96,3,-1,v>.7?'hold':'idle',v>.7);
    glyph('机',474+333*v,323,.89,OCEAN);
    if(v<.2)arrow(600,324,855,324,TEAL,6,14,hot.val);
    if(v>.8)tick(654,325,65,SEA);
    label('演示',254,445,ICE,INK,23,258,11);
    label('独立操作',1026,445,v>.7?AQUA:ICE,INK,23,258,11);
    ftext('知识能传下去吗？',640,225,30,INK)
  }
  return true
 }
 if(prefix==='z28.1.4e1'){
  tab();
  let rows=[['进度管理计划','每周五更新','规则与阈值'],['进度基准','批准日期','比较依据'],['项目进度计划','最新日期','当前安排']];
  for(let m=0;m<3;m++){
    let x=259+382*m,h=m===i,u=all[m].show;
    box(x-176,191,352,281,21,m===2?SKY:AQUA);
    label(m<2?'项目管理计划':'项目文件',x,430,m<2?SEA:OCEAN,W,24,325,10);
    let k=plus(all[m].a,.68);
    if(k)local(x,304,()=>{
      box(-149,-91,298,182,15,W);
      ftext(rows[m][0],0,-53,26,INK);
      line(-127,-24,127,-24,ICE,4);
      ftext(rows[m][1],0,12,28,h?OCEAN:STEEL);
      ftext(rows[m][2],0,58,22,MUTE)
    },.9+k*.1,-.052+.052*k,k)
    else glyph('档',x,303,.9,m<2?SEA:OCEAN)
  }
  return true
 }
 if(prefix==='z28.2.1e1'){
  tab(526,26);
  let xx=189;
  for(let m=0;m<5;m++){
    let x=xx+225*m,c=i===m?OCEAN:STEEL,r=all[m],p=r.show;
    let cap=['项目章程','管理计划','指导工作','监控工作','结束阶段'][m];
    if(m<4)arrow(x+75,266,x+149,266,r.early?TEAL:pl[3],5,12,plus(r.a,.85));
    disk(x,266,69,r.early?W:pl[1]);
    if(r.early)glyph(r.g,x,264,.74*p,c);
    else ftext('?',x,265,36,STEEL);
    if(!r.early)continue;
    box(x-105,356,210,105,12,i===m?NIGHT:W);
    ftext(cap,x,386,25,i===m?W:INK);
    let sub=m===2?'管理知识':m===3?'变更控制':'';
    if(sub)ftext(sub,x,431,24,i===m?GOLD:SEA);
    else tick(x,431,24,i===m?GOLD:SEA);
    if(j===4&&q>.43)chipNum([1,1,2,2,1][m],x+47,219,23,GOLD,INK)
  }
  return true
 }
 if(prefix==='z28.2.2e1'){
  tab();box(69,186,1142,290,24,W);
  if(j===0){
   for(let m of [0,1]){
    let x=m?967:330;
    glyph(m?'温':'历',x,305,.99,m?ORANGE:OCEAN);
    label(m?'次年夏天 · 核实节电':'12 月 · 项目交付',x,425,m?APRICOT:ICE,INK,26,390,14)
   }
   let t=cue('明年',.23,1.21);
   arrow(446,310,846,310,OCEAN,6,16,plus(.1,1.31));
   ftext('效益要等到何时？',640,238,27,INK);
   disk(462+363*t,310,13,GOLD)
  }else if(j===1){
   face(238,412,.85,4,1,'point',true);face(1032,412,.85,1,-1,'hold',false);
   glyph('报',536+190*q,318,1.12,OCEAN);
   label('物业 · 记录用电量',238,440,ICE,INK,25,379,11);label('约定复核责任人',1032,440,ICE,INK,25,379,11)
  }else{
   ftext('在可比条件下复核',637,226,29,INK);
   glyph('温',218,341,.87,ORANGE);
   let t=cue('温度',.74,.62);
   for(let r=0;r<2;r++){
    let y=304+90*r;
    ftext(r?'改造后':'改造前',395,y,25,INK);
    box(481,y-26,379,50,12,ICE);box(481,y-26,(r?254:379)*t,50,12,r?TEAL:OCEAN)
   }
   ftext('每平方米',995,322,27,STEEL);ftext('用电量示意',995,383,28,INK)
  }
  return true
 }
 if(prefix==='z29.1.1e1'){
  tab();
  box(74,188,1132,286,21,W);
  let x=344;
  if(j!==2){
    box(x-101,211,190,220,18,NIGHT);box(x-82,234,153,82,13,ICE);
    ftext('车票',x-7,274,29,OCEAN);
    box(x-58,352,100,14,5,SKY);
    box(x-116,427,223,20,5,STEEL);
    let q=cue('出票',.14,1.41),p=cue('旧卡',.21,.8);
    local(x-6,361+43*q,()=>{box(-39,-23,78,46,5,GOLD);line(-29,-10,8,-10,INK,5);line(-29,8,-15,8,INK,5)},q);
    if(j===0){
     if(p>0)glyph('卡',142+48*p,343-p*19,.57,TEAL,.22);
     ftext('售票机能做什么？',858,248,32,INK);
     label('2 秒内出票',858,333,ICE,OCEAN,31,387,13);
     if(p>.1)label('兼容旧卡',858,413,AQUA,SEA,27,338,13)
    }else{
     ftext('为了交付，要做什么？',833,232,31,INK);
     for(let m=0;m<3;m++){
       let v=plus(a+.74*m,.5);
       if(v)local(624+208*m,338,()=>{glyph('工数组'[m],0,0,.74,OCEAN);ftext(['安装','迁移','培训'][m],0,79,26,INK)},.8+.2*v,0,v)
     }
    }
  }else{
    glyph('签',285,305,1.18,OCEAN);glyph('表',984,305,1.13,SEA);
    ftext('协议与合同',285,430,28,INK);ftext('获批的范围文件',984,430,28,INK);
    let x=322+604*ease(q);
    magnify(x,344,.79,ORANGE);
    label('培训是否在内？',639,248,ICE,INK,29,325,13)
  }
  return true
 }
 if(prefix==='z29.2.1e1'){
  tab(525,26);
  box(66,182,1148,294,25,W);
  if(j<2){
    let v=cue('十二条',.47,.75);
    for(let n=0;n<20;n++){
     let x=155+n%5*93,y=232+64*Math.floor(n/5),tt=plus(n*.05,.6),keep=n<12;
     local(x+(n>=12?28*v:0),y,()=>{
      box(-36,-24,72,48,9,j===1?keep?TEAL:ICE:SKY);
      ftext(String(n+1).padStart(2,'0'),0,0,22,j===1?keep?W:MUTE:INK)
     },.7+.3*tt,0,tt)
    }
    ftext(j?'本期承诺':'访谈收集',884,242,29,STEEL);
    ftext(j?'12 条':'20 条',884,319,53,j?SEA:OCEAN);
    label(j?'写清本期边界与验收条件':'先记来源和用途',884,423,ICE,INK,24,499,12)
  }else if(j===2){
   label('承诺交付的成果',640,237,NIGHT,W,29,458,12);
   for(let m=0;m<3;m++){
    let x=268+372*m,t=plus(a+.35*m,.61);
    if(t>0){
     line(640,268,640,315,SKY,5);line(640,315,x,315,SKY,5);arrow(x,315,x,377,TEAL,6,14,t);
     label('工作包 0'+(m+1),x,412,AQUA,SEA,27,294,14)
    }
   }
  }else{
   for(let m of [0,1]){
    let x=326+623*m;
    glyph(m?'度':'签',x,296,1.04,m?SEA:OCEAN);
    ftext(m?'控制范围':'确认范围',x,391,30,INK);
    ftext(m?'监测偏差，管理变动':'按约定正式接受',x,439,24,STEEL)
   }
   line(640,224,640,440,SKY,3)
  }
  return true
 }
 if(prefix==='z29.7.3e1'){
  tab();
  for(let m=0;m<3;m++){
    let x=249+391*m,y=311,t=all[m].show,h=j===m;
    box(x-158,182,316,292,23,h?W:ICE);
    ftext(['内部检查','核实的成果','客户验收'][m],x,226,28,h?OCEAN:STEEL);
    if(t){
     local(x,y,()=>{
       glyph(['检','机','签'][m],0,0,.8,m===2?SEA:OCEAN);
       if(m<j||q>.71&&m===j){disk(61,39,23,TEAL);tick(61,39,24,W)}
     },t)
     para(['技术标准是否达到','提交给客户验收','按约定试用并签字'][m],x,421,291,24,2,INK)
    }else ftext('？',x,323,38,MUTE);
    if(m<2)arrow(x+158,y,x+226,y,TEAL,5,13,plus(all[m+1].a-.55,.67))
  }
  return true
 }
 if(prefix==='z210.1.1e1'){
  tab();box(69,187,1140,289,20,W);
  if(j===0){
    line(157,331,1120,331,SKY,9);
    for(let m of [0,1]){
     let x=326+596*m,y=332,v=m?cue('正式演出',.22):cue('彩排',.12),h=m?SEA:OCEAN;
     let s=clamp((q-(m*.26))/.5);
     local(x,y,()=>{
      disk(0,0,19,h);disk(0,0,8,W);line(0,-9,0,-97,INK,5);poly([3,-98,104,-71,3,-48],h)
     },.89+.11*s,0,s);
     if(s>.1){ftext(m?'正式演出':'彩排',x,400,29,INK);ftext(m?'演出日':'前一天',x,450,24,STEEL)}
    }
    label('只标关键日期',636,240,ICE,OCEAN,26,362,14)
  }else if(j===1){
    for(let n=0;n<4;n++){
     let x=411+n*193;ftext('第 '+(n+1)+' 天',x+73,227,23,STEEL);
     dash(x-10,255,x-10,452,SKY,3,[7,9])
    }
    for(let m=0;m<3;m++){
     let y=291+m*66,k=plus(a+.38*m,.92),x=410+[0,193,578][m];
     ftext(['搭舞台','装灯光','彩排'][m],236,y,26,INK);
     box(x,y-21,[181,355,159][m]*k,42,8,[OCEAN,TEAL,LILAC][m])
    }
  }else{
   for(let m=0;m<3;m++){
    let x=246+m*390;
    
    box(x-130,245,260,148,19,m===1?SKY:ICE);
    glyph('工灯旗'[m],x,290,.5,m===0?OCEAN:SEA);
    ftext(['搭好舞台','安装灯光','联合调试'][m],x,356,26,INK);
    if(m!==2)arrow(x+143,322,x+250,322,m?STEEL:OCEAN,5,12,plus(a+.22*m,.68))
   }
   if(q>.55){label('前置条件未满足',245,435,APRICOT,DARKGOLD,24,330,12);cross(347,260,29,RED)}
  }
  return true
 }
 if(prefix==='z210.1.2e1'){
  tab();box(67,182,1146,296,24,W);
  let t=cue('通过/释放',.7,1.07),r=cue('空位',.83,1.28);
  let cols=['待办','进行中','已完成'];
  for(let m=0;m<3;m++){
   let x=271+371*m;
   box(x-174,193,346,273,15,ICE);
   label(cols[m],x,236,m===1?NIGHT:SKY,m===1?W:INK,26);
   if(m===1){chipNum(t>.8&&r<.7?1:2,x+116,232,21,GOLD,INK);ftext('上限 2',x-109,235,23,INK)}
  }
  function task(x,y,name,tone,c){
   box(x-147,y-37,294,74,13,W,tone,3);glyph(c,x-99,y,.37,tone);ftext(name,x+20,y,26,INK)
  }
  task(642,328,'等回复',LILAC,'邮');
  task(642+371*t,417-89*t,t>.79?'测试通过':'等测试',TEAL,'检');
  task(271+371*r,328+89*r,'下一件',OCEAN,'表');
  if(j===1)label('暂不拉取',271,418,APRICOT,DARKGOLD,26,275,12);
  return true
 }
 if(prefix==='z210.2.1e1'){
  tab(526,26);
  box(65,182,1150,296,23,W);
  for(let n=0;n<6;n++){
   let x=165+n*190;
   ftext((9+n)+':00',x,231,24,STEEL);dash(x,264,x,389,SKY,3,[7,9])
  }
  let late=cue('晚半小时',.9,1.07),start=165;
  for(let r=0;r<3;r++){
   let t=plus(r+1,.71),width=(r===0?2+.5*late:1)*190;
   let len=width*t;
   box(start,284,len-8,78,10,[OCEAN,SEA,LILAC][r]);
   if(t>.86)ftext(['通水','装机','试运行'][r],start+len*.5-5,323,28,W);
   if(j>=1&&t>.86)ftext(r===0&&late>.5?'2.5 小时':(r?'1':'2')+' 小时',start+len*.5-5,405,24,INK);
   start+=width
  }
  if(j>1){
   line(start-2,260,start-2,380,late>.56?RED:SEA,4);
   label(late>.66?'预计 13:30':'预计 13:00',start,431,late>.61?APRICOT:AQUA,INK,24,290,12)
  }
  return true
 }
 if(prefix==='z210.5.2e1'){
  tab();box(66,185,1148,288,24,W);

  for(let m=0;m<2;m++){
   let x=313+m*651;
   let q=m?cue('法规',.44,.53):1;
   local(x,315,()=>{
    glyph(m?'法':'厂',0,-15,.98,m?SEA:OCEAN);
    ftext(m?'法规要求':'供电单位',0,79,28,INK);
    label(m?'强制性依赖':'外部依赖',0,129,m?AQUA:ICE,m?SEA:OCEAN,23,310)
   },.9+.1*q,0,q)
  }
  if(j===2){
   disk(640,320,69,SKY);line(610,320,670,320,OCEAN,10);line(640,290,640,350,OCEAN,10);
   ftext('不同维度，可同时成立',640,218,27,INK)
  }
  return true
 }
 if(prefix==='z211.1.1e1'){
  tab();
  box(70,185,1142,295,22,W);line(211,343,1060,343,SKY,9);
  for(let m=0;m<3;m++){
   let x=264+376*m,active=j===m,k=clamp((q-.4)*2.5),past=m<=j;
   let v=cue(['四月','五月','六月'][m],.095*m,.56);
   local(x,329,()=>{
    if(v){glyph('笔货钱'[m],0,-64,.75,m===j?OCEAN:STEEL);
     label(['4 月 · 下单','5 月 · 收货','6 月 · 付款'][m],0,88,active?NIGHT:ICE,active?W:INK,28,335,12)}
    disk(0,14,17,past?TEAL:SKY);disk(0,14,7,W)
   },.94+.06*v)
  }
  if(i<2)disk(264+376*(i+clamp((q-.42)*1.76)),343,10,GOLD);
  return true
 }
 if(prefix==='z211.1.3e1'){
  tab();
  box(66,184,1148,294,22,W);
  let x=111,y=422;
  arrow(x,y,x+610,y,STEEL,4,12);arrow(x,y,x,211,STEEL,4,12);
  const xw=r=>135+r*171,yy=w=>y-30*w;
  for(let m=2;m<4;m++){
   let xx=xw(m);
   ftext('第'+m+'周',xx,451,22,STEEL);
   let c=m<3?2:4;
   if(m>1)dash(xx,yy(c+2),xx,y,SKY,3,[6,7])
  }
  let x2=xw(2),x3=xw(3);
  ftext('累计计划价值 / 万元',279,217,23,STEEL);
  let v=cue('六万',.23,.8);
  line(x2,yy(4),mix(x2,x3,v),yy(4+v*2),OCEAN,6);
  for(let [x,k,r]of [[x2,4,1],[x3,6,v]]){
   if(r>.37){
     disk(x,yy(k),9,OCEAN);ftext(k+'万',x-42,yy(k)-12,22,INK)
   }
  }
  let mx0=xw(2.5),my=yy(5);
  let t=cue('值五万',.5,.74),u=cue('两周半',.77,.8);
  if(t){
    arrow(124,my,mix(124,mx0-6,t),my,TEAL,4,12);
    label('5 万',188,my-25,AQUA,SEA,22,156,12);
    disk(mx0,my,12*t,TEAL)
  }
  if(u){arrow(mx0,my+12,mx0,y-4,TEAL,4,12,u);label('2.5 周',mx0,392,AQUA,SEA,22,158,10)}
  if(!j){ftext('在两周之间插值',959,275,30,INK);ftext('4 万 → 6 万',959,365,39,INK)}
  else if(j===1){
   ftext('挣值 EV＝5 万',956,251,30,INK);
   ftext('（5−4）÷（6−4）',956,326,30,OCEAN);
   ftext('＝ 0.5 周',956,402,35,SEA)
  }else{
   ftext('ES＝2＋0.5＝2.5 周',963,253,28,INK);
   ftext('SV(t)＝2.5−3',963,320,31,INK);
   label('落后 0.5 周',963,407,APRICOT,DARKGOLD,32,357,14)
  }
  return true
 }
 if(prefix==='z211.2.3e1'){
  tab();
  box(70,185,1140,290,21,W);
  ftext('本轮容量',337,236,27,STEEL);
  let change=cue('移到以后',.63,.84);
  for(let r of [0,1]){
    let x=205+260*r;
    box(x-112,282,225,145,16,ICE);
    if(r||j<2||change<.08) {
     glyph(r?'邮':'人',x,332,.64,r?SEA:OCEAN);
     ftext(r?'通知':'头像',x,400,28,INK)
    }
  }
  line(639,217,639,447,SKY,4);
  ftext(j===0?'仍有新需求':'待办清单',920,236,27,STEEL);
  let p=plus(all[1].a,.58);
  if(p>0){
    local(920-715*change,334-16*sin(PI*change),()=>{box(-111,-49,223,140,17,AQUA);glyph('票',0,-3,.64,SEA);ftext('退票',0,61,27,INK)},p);
    if(j===2){local(920,347,()=>{glyph('人',0,-26,.65,OCEAN);ftext('头像延后',0,49,27,INK)},clamp(2*change-1))}
  }else label('还够 1 轮，最多 2 项',922,342,SKY,INK,26,498,12)
  return true
 }
 if(prefix==='z212.1.4e1'){
  tab(525,26);box(61,184,1159,292,21,W);
  let p=cue('加粗',.34,.82),s=cue('图形',.42,.69);
  if(j<2){
   
   for(let n=0;n<6;n++){
    let x=196+234*(n%3),y=264+127*(~~(n/3)),active=[1,2].includes(n);
    let hue=s>.3&&n<3?pointHues[n%5]:active?OCEAN:STEEL;
    box(x-108,y-54,216,108,12,ICE,hue,4);
    ftext(['301','302','303','401','402','403'][n],x-25*s,y,29+(n<3?13*p:0),INK,n<3&&p>.45,'center',130);
    if(s>0&&n<3)local(x+58,y,()=>{
      if(n%3===0)disk(0,0,19,hue);
      if(n%3===1)box(-18,-18,36,36,5,hue);
      if(n%3===2)poly([-19,15,0,-19,19,15],hue)
    },s)
   }
   ftext(j?'加大区分度':'一周错取',964,254,29,STEEL);
   if(!j)ftext('10 次',969,346,53,RED);
   else{glyph('箱',952,343,.97,OCEAN);label('先试一排',952,435,AQUA,SEA,24,250)}
  }else{
   ftext('比较相同取件量  /  示意',417,227,28,STEEL);
   for(let n=0;n<2;n++){
    let v=n===0?1:plus(all[2].a,.97);
    let x=232+354*n,h=(n===0?138:41)*v;
    box(x-65,399-h,130,h,13,n===0?OCEAN:TEAL);
    ftext(n?'改造后':'改造前',x,436,25,INK)
   }
   if(j===2){magnify(859+147*q,336,.93,OCEAN);label('错取次数下降了吗？',953,421,ICE,INK,25)}
   else{glyph('环',965,298,.95,SEA);label('有效就推广',965,414,AQUA,SEA,26)}
  }
  return true
 }
 if(prefix==='z212.2.1e1'){
  tab();box(67,182,1147,292,22,W);
  let x=341;
  box(x-189,201,378,248,19,NIGHT);
  box(x-172,220,344,154,10,ICE);
  ftext('市立医院 · 预约挂号',x,250,25,INK);
  let t=(secs%2.54)/2.54;
  box(x-138,291,276,16,8,SKY);box(x-138,291,276*clamp(t*1.36),16,8,TEAL);
  if(t>.756)tick(x,345,31,SEA);
  ftext(j<2?'目标  ≤  2 秒':'实测用时  /  示例',x,409,24,W);
  if(!j){
   ftext('规定性能目标',856,241,30,INK);
   ftext('2 秒内打开',856,324,43,OCEAN);
   label('同时规定怎么测',856,411,ICE,INK,26);
  }else if(j===1){
    ftext('检查点提前',864,240,29,INK);
    line(654,338,1076,338,SKY,7);let next=cue('移到',.55,.8);
    for(let m=0;m<3;m++){
     disk(654+m*211,338,14,OCEAN);
     ftext(['开发','试用','上线'][m],654+m*211,400,25,INK)
    }
    glyph('检',1067-next*410,309-18*sin(next*PI),.53,TEAL)
  }else{
    ftext('示例 · 计时检验',849,238,27,STEEL);
    let k=clamp(q*2.15);
    ftext((1.8*k).toFixed(1)+' 秒',849,318,46,INK);
    if(k>.99)label('1.8 ≤ 2，符合标准',849,416,AQUA,SEA,26,438,16)
  }
  return true
 }
 if(prefix==='z212.2.3e1'){
  tab();
  box(69,184,1141,286,24,W);
  let words=['扫码','登记','更新馆藏'];
  const t=cue('借不走',.24);
  if(j===0){
    glyph('书',314,302,1.12,OCEAN);
    box(123,393,383,57,15,t>.1?MUTE:OCEAN);
    ftext('借  书',314,422,28,W);
    glyph('数',978,310,1.1,SEA);
    dash(438,304,858,304,RED,4,[8,8],-22*secs);disk(646,304,42,W);
    if(t)cross(646,304,49*t,RED);
    ftext('记录没有变化',978,417,28,INK)
  }else{
    for(let m=0;m<3;m++){
     let x=267+372*m,p=plus(all[1].a+.8*m,.61);
     if(p>.05){glyph('扫档数'[m],x,302,p*.83,pointHues[m]);ftext(words[m],x,416,29,INK)}
     if(m<2)arrow(x+109,299,x+265,299,TEAL,6,12,p);
     if(j===2){disk(x+62,245,23,TEAL);tick(x+62,245,22,W)}
    }
    if(j===2)label('请读者试用',639,212,NIGHT,W,23,267)
  }
  return true
 }
 if(prefix==='z213.2.1e1'){
  tab(528,25);
  box(71,185,1138,290,20,W);
  label('人员',224,237,ICE,OCEAN,24,165,11);label('实物资源',224,418,AQUA,SEA,24,202,11);
  let v=plus(all[1].a,.8);
  for(let r of [0,1]){
   let x=432+r*136;let t=clamp((q-r*.21)*3);
   if(v)face(x,321,.56,r,1,j===2?'wave':'idle',j===2);
   else{disk(x,263,44,ICE);ftext('?',x,263,33,MUTE)}
  }
  for(let r=0;r<3;r++){
   let x=399+r*106;
   if(v){
    box(x-37,381,74,58,9,INK);box(x-26,375,32,19,4,INK);
    disk(x,410,23,TEAL);disk(x,410,13,NIGHT);disk(x-5,407,5,W)
    if(j===3&&q>r*.21)tick(x+36,382,27,SEA)
   }else {box(x-37,381,74,58,9,ICE);ftext('?',x,410,27,INK)}
  }
  line(726,210,726,451,SKY,3);
  glyph(g,963,280,.85,OCEAN);
  label(b,963,368,NIGHT,W,25,395,12);
  para(info,963,435,413,24,2,INK);
  return true
 }
 if(prefix==='z213.2.3e1'){
  tab();box(65,182,1150,292,22,W);
  let v=cue('交换',.53,.73);
  if(j===0){box(182,230,347,184,18,ICE);glyph('历',354,291,.72,STEEL);ftext('休假中',354,380,27,INK)}
  else face(352-80*v,416,.83,1,1,v<.3?'point':'idle',i===1);
  face(918-80*v,416,.83,0,-1,'think',j===2);
  glyph('机',596+90*v,330,1.09,j===0?STEEL:OCEAN);
  if(j===1){glyph('手',457+272*v,334,.58,ORANGE,.7);label('两人轮流操作',634,218,AQUA,SEA,25,355,11)}
  else if(j===2){tick(737,263,48,SEA);glyph('检',1082,325,.8,OCEAN)}
  else label('谁会部署？',733,228,APRICOT,DARKGOLD,26,340,13);
  ftext(j===2?'独立操作并留下记录':j?'结对学习':'只有一人掌握关键技能',648,442,25,INK)
  return true
 }
 if(prefix==='z214.1.3e1'){
  tab();
  box(72,184,1136,291,22,W);
  face(199,424,.92,3,1,'hold',true);
  face(1062,424,.92,1,-1,'hold');
  label('项目经理',199,441,ICE,OCEAN,24,203,10);
  label('供应商',1062,441,AQUA,SEA,24,203,10);
  line(335,293,919,293,SKY,6);
  let v=(secs*.34)%1;
  if(j===0)dash(641,190,641,380,STEEL,4,[7,10],-secs*14);
  glyph('邮',339+580*v,293-36*sin(v*PI),.73,OCEAN,-.1);
  const pieces=['对外','正式','书面'];
  for(let m=0;m<3;m++){
   let p=all[m];
   let x=416+m*205;
   let t=p.show;
   if(t)label(pieces[m],x,412,j===m?NIGHT:SKY,j===m?W:INK,27,189,13,34);
   else box(x-50,407,100,9,5,SKY)
  }
  return true
 }
 if(prefix==='z214.2.1e1'){
  tab();box(71,184,1138,293,21,NIGHT);
  for(let r=0;r<39;r++){
    let xx=100+r*27,yy=205+(secs*148+r*37)%117;
    line(xx,yy,xx-6,yy+19,SKY,3)
  }
  for(let r=0;r<4;r++){
    let xx=332+r*215;
    let t=all[1].show,ok=t&&r<3;
    box(xx-96,331,192,106,15,W);
    glyph(r===3&&j===2?'险':ok?'对':'邮',xx-45,381,.51,r===3&&j===2?RED:ok?SEA:OCEAN);
    ftext(['一组','二组','三组','夜班'][r],xx+36,382,24,INK)
  }
  let name=['规划预警与回执规则','发送并收回执','夜班漏收，检查原因'][j];
  label(name,635,250,j===2?GOLD:W,INK,28,587,14);
  return true
 }
 if(prefix==='z214.2.3e1'){
  tab();box(67,185,1146,288,21,W);
  for(let m=0;m<3;m++){
    let xx=269+372*m;
    box(xx-165,204,330,248,16,ICE);
    ftext(['阻塞中','协调处理','取得答复'][m],xx,244,27,STEEL);
    line(xx-146,278,xx+146,278,SKY,3)
  }
  let x=269+372*(plus(all[1].a,.87)+plus(all[2].a,.85));
  let active=pointHues[i];
  box(x-137,303,274,126,16,active);
  ftext('改价功能',x,343,30,W);ftext(['等了 3 天','谁去问，几点前？','等待时间缩短了吗？'][i],x,393,24,W);
  return true
 }
 if(prefix==='z215.1.3e1'){
  tab();
  box(68,183,1144,293,22,W);
  box(91,207,443,244,11,SKY);
  clip(96,214,428,232,11,()=>{
   for(let n=0;n<63;n++){
    let x=113+n*31%427,y=210+(secs*252+34*n)%235;
    line(x,y,x-4,y+18,OCEAN,3)
   }
   box(311,212,228,240,0,NIGHT);
   box(346,248,154,110,6,SKY);
   for(let n=0;n<15;n++){
    let x=378-(secs*112+28*n)%123;
    line(461-x*.031+32*sin(x),268+n*7,415-x*.031+33*sin(x),292+n*7,OCEAN,3)
   }
   glyph('箱',418,396,.84,GOLD);
   oval(425,443,81,9,TEAL)
  });
  let x=874;
  ftext(['从哪里来？','有哪些后果？','还可能有什么原因？'][j],x,235,31,STEEL);
  label(['降雨','损失或无损失','值班员忘了关窗'][j],x,318,ICE,INK,28,491,13);
  let t=cue(['自然风险','纯粹风险','人为'][j],j*.33+.14);
  if(t)ftext(['自然风险','纯粹风险','人为因素'][j],x,404,37,SEA);
  return true
 }
 if(prefix==='z215.10e1'){
  tab();box(69,187,1141,286,23,W);
  for(let m=0;m<2;m++){
   let x=m?559:243;
   ftext(m?'本周':'上周',x,229,25,STEEL);
   for(let l=0;l<3;l++){
    let hit=m===0?!l:l===2,y=287+l*64;
    let item=hit?'漏水':m?'新增风险 '+(l+1):'其他风险';
    box(x-136,y-26,272,54,11,hit?OCEAN:ICE);
    ftext((l+1)+'   '+item,x,y,hit?27:23,hit?W:STEEL)
   }
  }
  let t=cue('第三名',.16,.83);
  if(t)arrow(382,287,417,415,ORANGE,5,11,t);
  let x=955;
  if(j===0){glyph('雨',x,279,.93,OCEAN);label('可以撤防水布了？',x,409,ICE,INK,28,420,12)}
  else if(j===1){ftext('概率没变',x,253,31,INK);ftext('损失没变',x,328,31,INK);label('仅相对名次改变',x,418,APRICOT,DARKGOLD,24,417)}
  else{glyph('检',x,275,.92,SEA);label('查修补记录和现场积水',x,407,AQUA,SEA,24,423,12)}
  return true
 }
 if(prefix==='z215.2.1e1'){
  tab();
  
  for(let m=0;m<7;m++){
   let x=139+168*m,r=[0,0,1,1,2,3,4][m],s=all[r];
   let t=plus(s.a+(m===1||m===3 ? .9 : 0),.68);
   let h=r===i;
   if(m!==6)arrow(x+55,313,x+107,313,TEAL,5,12,t);
   disk(x,313,52,h?OCEAN:W);if(t)glyph('表险度算盾工检'[m],x,313,.51,h?W:SEA);
   if(!t)chipNum(m+1,x,313,22,pl[1],INK);
   if(t)ftext(['规划管理','识别','定性','定量','规划应对','实施应对','监督'][m],x,409,26,INK)
  }
  label(info,637,209,ICE,OCEAN,25,765,12);return true
 }
 if(prefix==='z216.1.1e1'){
  tab();let x0=226+406*q;
  for(let r=0;r<3;r++){
   let x=227+413*r,up=r===1;
   box(x-132,193,264,239,20,W);
   glyph('院图机'[r],x,268,.92,[OCEAN,SEA,OCEAN][r]);
   ftext(['博物馆','图像服务商','设备商'][r],x,365,29,NIGHT);
   if(r<2){
    let t=plus(all[r]?.a||0,.7);
    if(t){arrow(x+138,315,x+270,315,OCEAN,5,13,t);
      ftext(['买服务','租相机'][r],x+207,270,25,STEEL)}
   }
  }
  let t=plus(.3,.6);
  if(t)label('买方',227,426,AQUA,SEA,25,179);
  label(j===0?'卖方':j===1?'买方':'卖方 ＋ 买方',640,426,j===1?AQUA:APRICOT,j===1?SEA:DARKGOLD,24,263);
  if(j>=1)label('卖方',1053,426,APRICOT,DARKGOLD,25,179);
  if(j<2){
    let x=228+j*413;
    local(x+185+q*48,211,()=>glyph('签',0,0,.43,SEA),1,.15*sin(q*Math.PI))
  }else{
    let s=cue('图像交晚',.82,.52);
    glyph(s?'图':'坏',849-s*413,212,.45,ORANGE)
  }
  return true
 }
 if(prefix==='z216.1.2e1'){
  tab();
  box(66,181,1148,300,22,W);
  if(j===0){
   glyph('档',639,273,1.07,OCEAN);
   let t=cue('样品',.23,.5);
   for(let r of [-1,1]){
    let x=640+r*390;
    glyph('扫',x,298,.91,SEA);
    label((r<0?'甲':'乙')+' · 试做',x,413,ICE,INK,26,269);
    arrow(640+r*105,287,x-r*90,287,TEAL,5,12,t);
    if(t)glyph('档',640+r*(116+t*126),243,.38,OCEAN)
   }
   ftext('同一组样品',640,404,29,STEEL)
  }else{
   let tx=cue('两百页',.43,.8),ty=cue('一百八十',.5,.8);
   for(let m=0;m<2;m++){
    let y=275+109*m,t=m?ty:tx;
    ftext(m?'乙':'甲',154,y,32,INK);
    box(202,y-23,407,46,9,ICE);box(202,y-23,(m?366:407)*t,46,9,m?SEA:OCEAN);
    if(t>.58)ftext((m?'180':'200')+' 页',702,y,30,INK);
   }
   ftext('一天扫描的页数',421,211,25,STEEL);
   if(j===1){glyph('问',998,294,1.05,OCEAN);ftext('速度决定胜负？',998,409,31,NIGHT)}
   else{ftext('还要比较',1001,229,25,STEEL);
    label('合格页数',1001,310,AQUA,SEA,31,331);
    label('返工成本',1001,395,APRICOT,DARKGOLD,31,331)}
  }
  return true
 }
 if(prefix==='z216.4.1e1'){
  tab();box(67,182,1145,298,23,W);
  let t=cue('回应',.76,.7);
  for(let m=0;m<3;m++){
   let x=277+365*m,h=m===j,w=m<=j;
   box(x-172,198,344,70,10,h?NIGHT:w?AQUA:ICE);
   ftext(['买方要求','评审依据','卖方回应'][m],x,232,28,h?W:w?SEA:STEEL);
   if(w){
    glyph('书档报'[m],x,330,.56,h?OCEAN:STEEL);
    ftext(['示例 · 焦距范围','符合要求才得分','参数与证明'][m],x,413,26,NIGHT);
   }else ftext('…',x,361,32,STEEL)
  }
  if(t){line(147,451,mix(147,1127,t),451,TEAL,6);disk(147+980*t,450,10,SEA)}
  return true
 }
 if(prefix==='z217.1.1e1'){
  tab();box(62,187,1156,281,21,W);
  box(439,209,405,226,15,ICE);
  for(let m=0;m<3;m++){
   let x=521+m*120;box(x-51,242,102,166,8,m===1?NIGHT:SKY);
   if(m!==1){for(let y of [276,330])box(x-24,y-18,48,36,6,W)}
   else{let t=10+26*(sin(secs*2)*.5+.5);for(let r of [-1,1])box(x-19+r*(t*.5+7),265,38,124,4,'#8bb3ed')}
  }
  let t=all[1]?.show??0;
  for(let m=0;m<4;m++){
   let x=m>1?1030:234,y=257+(m%2)*132;
   let v=m<2?1:t;
   if(v){
    local(x,y,()=>{
     glyph('人管车店'[m],-63,0,.55,m>1?SEA:OCEAN);
     ftext(['住户','物业','送餐员','附近商铺'][m],49,0,25,INK);
    },v)
   }
  }
  if(j===2) label('更新名单，通知绕行',642,409,AQUA,SEA,26,410);
  return true
 }
 if(prefix==='z217.2.1e1'){
  tab();
  box(62,187,1156,288,21,W);
  for(let m=0;m<4;m++){
   let x=218+280*m,t=all[m]?.show||0;
   let hit=m===j;
   if(m<3)arrow(x+76,315,x+200,315,SKY,6,12,1);
   if(t){
    label(['启动','规划','执行','监控'][m],x,228,hit?NIGHT:AQUA,hit?W:SEA,25,223);
    disk(x,318,58,hit?ICE:W);glyph('查历组度'[m],x,318,.61,hit?OCEAN:STEEL);
    ftext(['识别干系人','规划参与','管理参与','监督参与'][m],x,418,28,hit?NIGHT:SEA)
   }else chipNum(m+1,x,318,27,ICE,STEEL)
  }
  if(j===3)arrow(1056,372,492,372,TEAL,4,10,nowPart(3));
  return true
 }
 if(prefix==='z217.2.3e1'){
  tab();
  box(80,183,1120,298,18,W);
  box(226,191,268,277,17,NIGHT);box(240,206,240,244,14,ICE);
  ftext(j===0?'选座 · 2 楼':j===1?'操作疑问':'试用 · 3 楼',360,234,26,INK);
  for(let m=0;m<12;m++){
    let x=287+m%4*48,y=277+Math.floor(m/4)*46;
    let hot=m===5&&j===0&&q>.54||m===6&&j===2;
    box(x-17,y-16,34,33,7,hot?TEAL:SKY);
    if(hot)tick(x,y,22,W,1)
  }
  if(j===2)label('切换楼层',360,420,OCEAN,W,22,196);
  else if(j===1)label('选错楼层怎么办？',360,420,APRICOT,DARKGOLD,21,221);
  glyph(['手','问','检'][j],823,272,.75,j===1?ORANGE:OCEAN);
  ftext(['先让读者自己选','追问在哪一步发现','同一批人再测试'][j],823,365,34,NIGHT);
  ftext(['观察实际行为','把问题定位到界面','更新待办并验证改进'][j],823,420,26,STEEL);
  return true
 }
 if(prefix==='b18.7.1a'){
  tab();box(62,187,1156,286,21,W);
  const p=cue('周一',.02,.4),s=cue('周三',.11,.46),e=cue('周五',.19,.45);
  const x=[206,641,1076],v=[p,s,e],t=cue('四天',.34,.8);
  if(t){
   arrow(206,213,1076,213,TEAL,4,11,t);
   label('提前期 4 天',642,213,AQUA,SEA,24,255);
  }
  for(let m=0;m<3;m++){
   let o=x[m];
   line(o,322,x[m+1]||o,322,SKY,6);
   if(m<2)line(o,322,mix(o,x[m+1],v[m+1]),322,m?OCEAN:ORANGE,9);
   disk(o,322,14,v[m]?NIGHT:SKY);disk(o,322,6,W);
   if(v[m]){
    ftext(['周一 · 申请','周三 · 开工','周五 · 完成'][m],o,272,28,NIGHT);
    if(m===1&&j>=1)label('周期时间 2 天',855,388,ICE,OCEAN,29,348);
    if(!m&&j===2)label('排队等待 2 天',427,388,APRICOT,DARKGOLD,29,348);
   }
  }
  return true
 }
 if(prefix==='b18.7.1b'){
  tab();box(65,184,1152,295,22,W);let tm=[cue('六十人',.12,1),cue('二十五人',.22,1),cue('十五人',.28,1)];
  for(let n=0;n<100;n++){
   let g=n<60?0:n<85?1:2,x=125+n%20*27,y=264+Math.floor(n/20)*33;
   let delay=(n-[0,60,85][g])/[60,25,15][g];
   let hot=tm[g]>delay;
   disk(x,y,10,hot?[SEA,'#8f9ebb',ORANGE][g]:ICE);
  }
  ftext('每格一人 · 共 100 人',384,217,25,STEEL);
  const r=cue('四十五',.87,.46);
  for(let m=0;m<3;m++){
   let x=906,y=245+66*m;
   if(tm[m]>.1){
    disk(x-163,y,10,[SEA,'#8f9ebb',ORANGE][m]);
    ftext(['9~10 分 · 推荐者','7~8 分 · 被动者','0~6 分 · 贬损者'][m],x-135,y,24,m===1?STEEL:INK,true,'left',229);
    ftext([60,25,15][m]+'人',x+191,y,26,INK);
   }
  }
  if(j===1)label('中间组也计入分母',640,438,ICE,OCEAN,25,628);
  if(j===2)label(r?'（60 − 15）÷ 100 × 100 = 45':'推荐者占比 − 贬损者占比',640,438,AQUA,SEA,26,788);
  return true
 }
 if(prefix==='b18.5.1a'){
  tab();box(64,187,1152,285,21,W);
  ftext('从进门到出门',250,234,27,STEEL);let start=131;
  for(let m=0;m<3;m++){
   let x=start+[0,169,842][m],d=[166,670,166][m],t=cue(['检修','签字','交接'][m],.07+m*.079,.77);
   box(x,281,d,67,9,ICE);
   if(t>.01){
    box(x,281,d*t,67,9,[SEA,ORANGE,'#b27c37'][m]);
    if(t>.6)ftext(['检修','等待签字','等交接'][m],x+d/2,314,26,W);
    ftext([10,40,10][m]+'分钟',x+d/2,378,25,INK)
   }
  }
  if(cue('一小时',.23,.7))label('总耗时 60 分钟',971,230,ICE,OCEAN,26,347);
  if(j)ftext(j===1?'签字等待占总耗时的 2/3':'分时到场，保留检查，再计时',642,432,28,SEA);
  return true
 }
 if(prefix==='b18.4.1'){
  tab();box(67,186,1146,293,21,W);
  const xd=n=>149+100*(n-4);
  line(xd(4),351,xd(14),351,SKY,7);
  for(let n=4;n<=14;n++){
   let x=xd(n);line(x,343,x,363,STEEL,3);ftext(n+'',x,392,26,STEEL)
  }
  let t=cue('七点',.07,.68),u=cue('十二天',.34,.66),r=cue('八到',.79,.71);
  if(r){
   box(xd(8),327,400*r,48,9,'#21a49141');
   ftext('估计区间 8 到 12 天 · 依据 10 条类似线路',640,438,26,SEA);
  }
  if(t){disk(xd(7.35),351,11,OCEAN);line(xd(7.35),333,xd(7.35),278,OCEAN,4);label('估计 7.35 天',xd(7.35),245,ICE,OCEAN,28,348)}
  if(u){disk(xd(12),351,11,ORANGE);line(xd(12),333,xd(12),278,ORANGE,4);label('实际 12 天',xd(12),245,APRICOT,DARKGOLD,28,350)}
  if(u&&!r)ftext('小数位多，仍可能偏离实际',640,439,26,STEEL);
  return true
 }
 if(prefix==='z219.2.5e1'){
  tab();box(63,186,1154,291,21,W);
  const x=189,y=346,step=134;
  let t=cue('晚到',.18,.63),u=cue('三天',.41,.67);
  label('报价降低 2 万元',280,231,ICE,OCEAN,26,390);
  if(t&&j<2)ftext('到货晚 7 天',945,233,27,DARKGOLD);
  for(let m=0;m<7;m++){
   let w=clamp(7*t-m),left=m<3;
   let xx=x+step*m;
   box(xx-55,294,110,87,13,ICE);
   if(w)box(xx-55,381-w*87,110,87*w,13,left&&u?TEAL:ORANGE);
   ftext('第 '+(m+1)+' 天',xx,337,25,w>.7?W:STEEL)
  }
  if(u){
   ftext('3 天时差可用',x+step,420,28,SEA);
   if(cue('四天',.55))ftext('仍有 4 天可能影响交付',x+step*4.5,420,27,DARKGOLD)
  }
  if(j===2)label('还要算赶工费和延期风险',882,231,APRICOT,DARKGOLD,28,569);
  return true
 }
 if(prefix==='z219.2.2e1'){
  tab();box(60,182,1160,297,23,W);
  for(let m=0;m<2;m++){
   let x=354+m*572;
   ftext(m?'交付的界面':'已批准的需求',x,222,28,NIGHT);
   box(x-232,256,464,143,13,ICE);
   for(let n=0;n<3;n++){
    let o=x+(n-1)*143;
    if(m&&n===0){dash(o-55,372,o+55,372,STEEL,4,[6,7]);if(j>=1)cross(o,312,41,ORANGE);continue}
    glyph('餐',o,307,.36+n*.08,n?OCEAN:SEA);
    ftext(['小份','标准份','大份'][n],o,371,23,STEEL)
   }
  }
  line(640,216,640,406,SKY,3);
  if(j===0)ftext('小份选项在哪里？',640,440,28,STEEL);
  if(j===1)label('漏做已批准的功能 · 纠正缺陷',640,437,APRICOT,DARKGOLD,26,734);
  if(j===2)label('额外增加试吃装 · 评估新要求',640,437,AQUA,SEA,26,748);
  return true
 }
 if(prefix==='z219.3.1e1'){
  tab();
  for(let m=0;m<4;m++){
   let x=219+m*281,t=all[m]?.show||0;
   let y=427-49*m;
   box(x-127,y,254,472-y,11,m===j?OCEAN:t?SEA:SKY);
   if(t) {
    ftext(['一级 · 最低限度','二级 · 内部','三级 · 工作','四级 · 正式'][m],x,y+23,24,W);
    glyph('笔档组钱'[m],x,y-53,.45,m===j?OCEAN:STEEL);
    ftext(['小型自用工具','独立专用程序','多人联合开发','工资计算程序'][m],x,y-108,25,NIGHT);
   }else chipNum(m+1,x,y+23,18,W,STEEL)
  }
  return true
 }
 if(prefix==='z220.4.1e1'){
  tab();box(65,184,1150,290,22,W);
  const x=456,y=407,w=95,fn=v=>y-Math.exp(-.5*v*v)*190;
  let l=j+clamp(q*2.2),top=cue('平均',.067,.83);
  const points=t=>Array.from({length:145},(_,m)=>{let v=(m-72)/72*t;return [x+v*w,fn(v)]});
  let edges=points(l);
  if(q||j)poly([[x-l*w,y],...edges,[x+l*w,y]].flat(),AQUA);
  line(x-338,y,x+338,y,SKY,5);
  chain(points(3.38).flat(),OCEAN,6);
  for(let m=-3;m<=3;m++){
   let xx=x+w*m;dash(xx,y,xx,fn(m),abs(m)<=l?SEA:SKY,2,[7,5]);
   ftext(10+m+'',xx,y+33,25,abs(m)<=l?INK:MUTE);
   if(abs(m)===j+1)disk(xx,fn(m),8,TEAL)
  }
  ftext('时间 / 分钟',204,222,22,STEEL);
  ftext('均值 10 分钟',988,240,27,STEEL);
  ftext((9-j)+' 至 '+(11+j)+' 分钟',988,326,31,INK);
  if(q>.45)label(['约 68%','约 95%','约 99.73%'][j],988,415,AQUA,SEA,31,365,13);
  return true
 }
 if(prefix==='z220.2.1e1'){
  tab();box(62,183,1156,293,21,W);
  let amounts=[60,50,40],pig=['票','箱','书'],names0=['票务','仓库','培训'];
  if(j===0){
   label('预算 100 万元',640,231,ICE,OCEAN,28,439);
   for(let m=0;m<3;m++){
    let x=265+375*m;
    if(cue(names0[m],.069+m*.091,.45)){
      glyph(pig[m],x,324,.65,OCEAN);
      ftext(names0[m]+' '+amounts[m]+' 万',x,424,27,NIGHT)
    }
   }
  }else{
   let w=5.58,x=442;line(x+w*100,216,x+w*100,441,NIGHT,3);
   ftext('上限 100 万元',x+w*100,208,22,STEEL);
   for(let m=0;m<3;m++){
    let y=269+m*75,a=m===2?1:0,b0=m?2:1,r=[110,100,90][m];
    ftext(names0[a]+' ＋ '+names0[b0],252,y,28,NIGHT);
    box(x,y-22,w*amounts[a]-4,44,7,OCEAN);
    box(x+w*amounts[a],y-22,w*amounts[b0],44,7,m?TEAL:ORANGE);
    ftext(r+' 万',1122,y,26,m?INK:DARKGOLD)
   }
  }
  return true
 }
 if(prefix==='z220.3.2e1'){
  tab();box(64,186,1152,290,22,W);
  let x=220,y=422;
  for(let m=0;m<3;m++){
   let xx=x+310*m;
   if(m>0&&j<m)continue;
   let v=1;
   if(m===j)v=clamp(q*2.8);
   let h=120-60*m;
   ftext(['投入时','第 1 年末','第 2 年末'][m],xx,234,26,STEEL);
   line(xx-89,271,xx+89,271,SKY,4);
   if(m<2)box(xx-63,271,126,h,8,m?OCEAN:ORANGE);
   else{disk(xx,271,15,TEAL);label('收回投入',xx,366,AQUA,SEA,24,232)}
   ftext(['−12 万','−6 万','0 万'][m],xx,y+10,28,INK);
   if(m>0)arrow(xx-208,326,xx-91,326,TEAL,5,13,v)
  }
  if(j>=1){ftext('每年净省',1071,269,24,STEEL);ftext('8−2＝6 万',1071,329,26,SEA)}
  if(j===2)label('12÷6＝2 年',1067,414,NIGHT,W,24,236);
  return true
 }
 if(prefix==='z222.2.1e1'){
  tab();box(65,184,1150,291,21,W);
  if(j===0){
   ftext('准时送达率',284,330,33,NIGHT);
   ftext('＝',442,325,36,NIGHT);
   ftext('按时送达订单数',736,272,31,OCEAN);
   line(524,322,948,322,INK,4);
   ftext('应送订单总数',736,372,31,STEEL);
   ftext('× 100%',1057,322,31,NIGHT)
  }else{
   let x=v=>170+(v-80)*46;
   let t=cue('九十二',.8,.58);
   if(t)box(x(80),311,46*12*t,34,8,TEAL);
   for(let m of [80,85,90,95,100]){
    let xx=x(m);
    line(xx,352,xx,363,SKY,4);ftext(m+'%',xx,389,24,STEEL)
   }
   line(x(80),351,x(100),351,SKY,4);line(x(90),272,x(90),350,OCEAN,5);
   label('合格 90%',x(90)-37,240,ICE,OCEAN,25,211);
   if(j===2){
    line(x(95),272,x(95),350,ORANGE,5);label('目标 95%',x(95)+36,240,APRICOT,DARKGOLD,25,233);
    if(t>.65){
     ftext('实际 92%，已合格，距目标还差 3 个百分点',640,441,27,SEA);
     disk(x(92),327,8,NIGHT)
    }
   }
  }
  return true
 }
 if(prefix==='z222.1.3e1'){
  tab();
  let names0=['办入学书展','联合配送','推定制书单','缩小配送范围'];
  for(let m=0;m<4;m++){
   let x=505+437*(m%2),y=m<2?310:420;
   let hot=m===j;
   let t=all[m]?.show||0;box(x-212,y-49,424,96,11,hot?NIGHT:t?W:ICE);
   if(t)ftext(names0[m],x,y,28,hot?W:INK);
   else ftext('？',x,y,28,STEEL)
  }
  ftext('优势 · 选书专业',505,219,27,OCEAN);ftext('劣势 · 缺配送车',942,219,27,OCEAN);
  ftext('机会',175,295,26,INK);ftext('新学校',175,337,24,STEEL);
  ftext('威胁',175,401,26,INK);ftext('网店降价',175,443,24,STEEL);
  return true
 }
 if(prefix==='z222.2.5e1'){
  tab();box(58,184,1164,295,23,W);
  let x=99;
  for(let m=0;m<5;m++){
   const l=m===0||m===3;
   let o=x+115*m;
   ftext('周'+'一二三四五'[m],o+51,254,25,INK);
   box(o,289,103,108,9,l?APRICOT:AQUA);
   if(cue('两天',.14,.49))ftext(l?'+15分':'按时',o+51,343,24,l?DARKGOLD:SEA)
  }
  ftext('示例 · 约定下午五点送达',380,435,23,STEEL);
  let s=['先陈述事实','追问真实原因','约好支持与复查'];
  ftext(s[j],963,253,30,NIGHT);glyph('表问历'[j],963,330,.6,OCEAN);
  ftext(['两天各晚 15 分钟','学校临时换了地点','提前确认，周五再看'][j],963,425,27,SEA);
  return true
 }
 if(prefix==='z223.2.1e1'){
  tab();box(61,186,1158,288,22,W);
  for(let m=0;m<6;m++){
   let x=181+m*184,t=m<5?all[m]?.show||0:cue('价值是',.92,.4),h=m===j||m===5&&j===4;
   if(m<5)arrow(x+64,308,x+118,308,m<j?TEAL:SKY,5,12,1);
   disk(x,308,53,h?NIGHT:t?AQUA:ICE);
   if(t){glyph('箱工链签人旗'[m],x,308,.48,h?W:SEA);
    ftext(['输入','活动','相互作用','输出','客户','价值'][m],x,221,25,INK);
    ftext(['工单零件','检查换件','结果联动','修好冰箱','报修人','恢复冷藏'][m],x,409,24,h?OCEAN:STEEL)}
   else ftext(m+1+'',x,308,26,STEEL)
  }
  return true
 }
 if(prefix==='z223.3.4e1'){
  tab();box(65,184,1152,297,22,W);
  const names0=['目标，1 分钟内找到办法','设备与故障两级分类','去重，专家复核','把口语和专业词关联起来','开放授权访问，定期更新'];
  if(j<3){
   for(let m=0;m<20;m++){
    let y=247+Math.floor(m/5)*48,x=132+m%5*85,active=m%3===0;
    if(j===2&&active&&q>.27)continue;
    let t=cue('设备',.34,.75);
    glyph('档',x+(1-t)*sin(m*3)*39,y+(1-t)*cos(m*1.21)*28,.28,active?ORANGE:OCEAN)
   }
   glyph('钟书查'[j],862,279,.83,SEA)
  }else{
    box(145,220,391,71,12,ICE,SKY);
    glyph('查',198,255,.39,OCEAN);ftext('冰箱不凉',370,255,29,INK);
    arrow(335,302,335,364,TEAL,6,12,nowPart(j)*3>1?1:nowPart(j)*3);
    label('制冷异常',336,411,AQUA,SEA,27,335);
    glyph(j===3?'链':'开',861,273,.83,OCEAN)
  }
  ftext(names0[j],860,389,27,INK,true,'center',541);
  return true
 }
 if(prefix==='z223.4.1e1'){
  tab();box(58,185,1164,291,23,W);
  for(let m=0;m<3;m++){
   let x=262+379*m;let t=all[m]?.show||0;if(m<2)arrow(x+113,317,x+263,317,SKY,6,12,1);
   if(t){
    ftext(['需要','欲望','需求'][m],x,234,29,INK);
    glyph('水茶钱'[m],x,322,.8+.08*sin(q*Math.PI)*(m===j),m===j?SEA:OCEAN);
    label(['口渴，想喝东西','想喝一杯冰拿铁','愿意买，也买得起'][m],x,417,m===j?NIGHT:ICE,m===j?W:STEEL,25,341)
   }else chipNum(m+1,x,324,30,ICE,STEEL)
  }
  return true
 }
 if(prefix==='z224.2.3e1'){
  tab();box(64,184,1152,294,23,W);
  if(j===0){
   glyph('险',285,325,1.1,ORANGE);
   ftext('尽快响应',811,278,37,NIGHT);
   ftext('5 分钟？  还是 1 小时？',811,369,31,STEEL)
  }else{
   let st=239,goal=903,tc=cue('十分钟',.53,1);
   line(st,326,1081,326,SKY,7);
   box(goal,299,173,54,9,APRICOT);
   if(tc)line(st,326,st+(goal-st)*tc,326,TEAL,7);
   disk(st,326,16,SEA);disk(goal,326,16,ORANGE);
   if(j===1)disk(st+(goal-st)*tc,326,10,GOLD);
   ftext('生成工单',st,259,28,INK);ftext('值班员确认',goal,259,28,INK);
   if(tc){
    label('最长 10 分钟',575,285,AQUA,SEA,28,360);
    ftext('0 分钟',st,393,23,STEEL);ftext('10 分钟',goal,393,23,STEEL)
   }
   if(j===2)ftext('按约定周期统计达标次数',640,441,27,NIGHT)
  }
  return true
 }
 return false
}

