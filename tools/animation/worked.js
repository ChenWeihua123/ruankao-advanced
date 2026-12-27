/* Motion diagrams. Every number is tied to the case spoken in this chapter. */
function lessonStrip(x,y,w,t,tone=NIGHT,size=31){
 box(x-w/2,y-36,w,72,15,tone);ftext(t,x,y,size,W,true,'center',w-47)
}
function worked(kind,hot,s){
 const {i,j,q,show,a,info,g,b,k}=hot;
 const r=hot.j,l=hot.i;
 let ok=pl[2],top=174,rise=pop(ramp(secs,a,a+.45));
 if(kind==='bits'){
   let probs=['P = 1','I = −log₂ 1 = 0','I = −log₂(1/4) = 2 bit','H = Σ pᵢ × Iᵢ'];
   box(53,190,668,340,16,W);
   if(j<=1){
    let t=ease(ramp(secs,0,4)),alpha=clamp(secs/5),x=182+132*t;
    let y=435-136*t;
    clip(72,200,631,310,12,()=>{
     box(82,213,610,275,17,'#e8f3fd');
     for(let i=0;i<12;i++){
      let ax=i*PI/6+secs*.23;
      line(x+52*cos(ax),y+52*sin(ax),x+65*cos(ax),y+65*sin(ax),GOLD,6)
     }
     disk(x,y,41,GOLD);
     cloud(505+24*hover(.18),256,.96,W);cloud(150+23*hover(.275),290,.77,W);
     poly([80,433,210,345,340,412,479,341,690,407,690,500,80,500],'#bfdfdb');
     poly([80,442,228,417,430,453,586,395,695,443,695,509,80,509],'#8bcabd');
     line(85,486,690,486,SEA,5);
     label('东',176,450,SEA,W,23,110)
    });
    if(j===1)bubble('确定发生',526,294,W,INK);
   }else{
    let hit=cue('抽中',.56,.57);
    for(let d=0;d<4;d++){
     let x=171+d*143,y=353;let sel=d===2,z0=j>2||hit>.18;
     let hue=sel&&z0?SEA:OCEAN;
     ticket(x,y-(sel&&z0?24:0)+4*hover(.74,d),.93,hue);
     ftext('1/4',x,426,26,hue);
     if(sel&&z0){disk(x,248,25,AQUA);tick(x,248,27,SEA)}
    }
    label(j>2?'把每种可能都考虑进去':'四张票，等概率抽一张',390,483,BG,INK,24,521,12);
   }
   ftext(b,970,257,32,STEEL,true,'center',443);
   let z0=plus(a+.43,.4);local(970,356,()=>{
     box(-229,-54,458,108,20,NIGHT);ftext(probs[j],0,0,40,GOLD,true,'center',418)
   },.91+.09*z0,0,.5+.5*z0);
   ftext(['这件事有多意外？','没有减少不确定性','从四种可能缩到一种','各结果的信息量按概率加权'][j],970,459,26,INK,true,'center',458);
   return true
 }
 if(kind==='transfer'){
  const credit=cue('一起成功',.26,.79),rolled=cue('一起撤销',.36,.56);
  let failed=j===0&&credit>.95&&rolled>.4;
  const inFlight=j===0&&credit<.71&&cue('扣掉',.19)>.1;
  let pct=j>0?1:failed?0:credit;
  let data=[500-100*pct,200+100*pct];
  for(let n=0;n<2;n++){
   let x=n?996:284;
   box(x-198,215,396,220,22,W);
   label(n?'小夏的账户':'小林的账户',x,258,n?SEA:OCEAN,W,26,290,12);
   const hue=n?SEA:OCEAN;
   let v=round(data[n]);
   coins(x-101,371,.84,mn(6,round(v/100))+1,false);
   ftext('¥ '+v,x+55,348,47,hue,true,'center',212);
   let bar=v/500*209;
   box(x-51,393,209,9,5,pl[1]);box(x-51,393,bar,9,5,hue);
  }
  let midd=j===0?(failed?'失败则撤销':inFlight?'等待另一笔':'一笔事务'):j===1?'两边相加':j===2?'隔离并发操作':'断电后重启';
  arrow(500,328,784,328,pl[3],6,14); 
  if(j<2){
    let x=mix(533,746,j===0&&inFlight?.42:pct);
    if(failed)x=mix(745,533,rolled);
    local(x,325,()=>{disk(0,0,43,GOLD);ftext('100',0,1,29,NIGHT)})
  }else{
    disk(640,326,62,W);
    if(j===2)keyhole(641,320,.77,OCEAN);else {database(640,321,.87,SEA);if(q>.44)chipNum('✓',685,293,21,GOLD,NIGHT)}
  }
  label(midd,640,233,pl[1],INK,24,287,14);
  let note=['原子性  ·  两步一起提交，或者一起撤销','一致性  ·  不计手续费，400 + 300 = 700 元','隔离性  ·  按隔离级别控制并发影响','持久性  ·  提交后的结果能从存储中恢复'][j];
  lessonStrip(640,509,1096,note);
  return true
 }
 if(kind==='layers'){
   const list=['应用层','表示层','会话层','传输层','网络层','数据链路层','物理层'],tags=['应用服务','数据格式','会话组织','端到端传输','选路寻址','组成帧','发送比特'];
   const pos=[0,3,5,7],len=[3,2,2,2],cur=(j===3?6-Math.floor(q*6):pos[j]+mn(len[j]-1,Math.floor(q*len[j])));
   for(let i=0;i<7;i++){
    let yy=203+i*54,focus=cur===i,hue=focus?pl[2]:i<3?'#e4edff':i<5?'#cfeee8':'#feebc1';
    box(86,yy-22,589,45,8,hue);
    chipNum(7-i,118,yy,18,focus?W:INK,focus?INK:W);
    ftext(list[i],159,yy,25,focus?W:INK,true,'left',173);
    ftext(tags[i],370,yy,23,focus?W:STEEL,true,'left',250);
    if(focus)arrow(745,yy,693,yy,pl[2],5,12);
   }
   let xx=974;
   disk(xx,328,133,W);phone(xx,330,1.52,INK,' ');
   for(let i=-3;i<=3;i++){let h=10+abs(sin(secs*3+i*.82))*42;box(xx+i*12-3,330-h/2,6,h,3,i%2?SEA:pl[2])}
   label(b,xx,522,NIGHT,W,26,420,13);
   return true
 }
 if(kind==='funnel'){
  let vals=[30,20,10,5];
  const z0=759;
  for(let c of s){
   const yy=225+c.j*87,sz=383*vals[c.j]/30*c.show;
   ftext(c.b,91,yy,29,c.live?c.k:MUTE,true,'left',242);
   line(372,yy,1155,yy,pl[1],2);
   box(z0-sz,yy-26,2*sz,52,13,c.k);
   if(c.early)ftext(c.info,z0,yy,29,W)
  }
  dash(z0,181,z0,536,pl[3],2,[2,10],secs*12);return true
 }
 if(kind==='count'){
  let values=[2,24,10,12,1],names=['启动','规划','执行','监控','收尾'];
  let visible=[true,j>=2,j>=2,j>=2,j>=1];
  for(let h=0;h<5;h++){
   let xx=197+h*222,hi=mn(199,values[h]*7+37),u=visible[h]?plus(s[h===0?0:h===4?1:2]?.a||0,.72):0,bot=426;
   let shade=pointHues[h];
   box(xx-89,bot-202,178,202,12,pl[1]);
   box(xx-89,bot-hi*u,178,hi*u,12,shade);
   if(u>0)ftext(values[h],xx,bot-mx(23,hi*u/2),mn(45,hi*.65),W);else ftext('?',xx,bot-67,33,STEEL);
   ftext(names[h],xx,192,27,INK)
  }
  lessonStrip(640,504,1062,j>=2?'2 + 24 + 10 + 12 + 1 = 49 个过程':s[i].info);
  return true
 }
 if(kind==='curves'){
   let x=150,y=472,w=932,h=242;
   let maxT=mx(.02,clamp(ph*1.8));
   arrow(x,y,x+w+103,y,INK,4);arrow(x,y,x,y-h-52,INK,4);
   for(let q=0;q<2;q++){
    let pts=[];const co=q?ORANGE:SEA;
    for(let k=0;k<=ceil(maxT*88);k++){
     let t=k/88;pts.push(x+w*t,y-16-h*(q?.83*t**2+.08:.16+.81*(1-t)**1.74));
    }
    chain(pts,co,6);
    disk(pts.at(-2),pts.at(-1),9,co)
   }
   label('影响决策的能力',391,219,W,SEA,26,290,13);
   label('变更代价',994,209,W,'#a44122',26,238,13);
   ftext('项目前期',189,522,26,INK);ftext('项目后期',1077,522,26,INK);
   return true
 }
 if(kind==='backup'||kind==='restore'||kind==='boundary'||kind==='truth'||kind==='relation')return coreTech(kind,hot,s);
 return false
}

function coreTech(kind,hot,s){
 const {i,j,q,show,a,info,g,b,k}=hot;
 if(kind==='backup'){
  let week=['周日','周一','周二','周三','周四','周五'];
  function row(num){
   let on=num===j||!j&&num===1, yy=num===1?289:407, hue=num===1?OCEAN:SEA;
   box(52,yy-52,1168,104,17,on?W:'#ffffff7f');
   ftext(num===1?'增量':'差异',137,yy,28,on?hue:STEEL);
   let appear=s.find(v=>v.j===num),t=appear&&appear.early?ramp(secs,appear.a+.12,appear.a+(appear.end-appear.a)*.74):0;
   for(let h=0;h<5;h++){
    let xx=278+166*h;
    let count=num===1?1:h;
    let ok=h===0||on&&(num===1?t>=(h-1)/5:t>.48&&h===4);
    let active=ok&&on;
    let tone=h===0?NIGHT:ok?hue:pl[3];
    if(j&&num===1&&t>0&&h>0)arrow(xx-99,yy,xx-63,yy,hue,4,10,clamp(t*5-h+1));
    if(h===0){database(xx-7,yy,.59,tone);ftext('全',xx+36,yy,22,NIGHT)}
    else if(j===0||j===1&&num===2){
     if(plus(.46*h)>.1){disk(xx,yy,22,pl[1]);ftext('?',xx,yy,22,STEEL)}
    }else {
     for(let step=0;step<count;step++){
      let x=xx+(step-(count-1)/2)*24;
      box(x-11,yy-24,22,48,6,tone);ftext(num===1?h:step+1,x,yy,21,W)
     }
     if(active){disk(xx+43,yy-28,14,GOLD);tick(xx+43,yy-27,14,NIGHT)}
    }
   }
   if(num===2&&j===2){
    let p=clamp((t-.08)*2.1);line(289,yy+39,289+633*p,yy+39,hue,3);
    if(p>.94)arrow(922,yy+39,948,yy+39,hue,4,9)
   }
   if(j>=num)label(num===1?'共 5 份':'共 2 份',1106,yy,hue,W,26,160,14);
   else {disk(1106,yy,22,APRICOT);ftext('!',1106,yy,30,RED)}
  }
  for(let h=0;h<6;h++)ftext(week[h],278+h*166,199,26,h===5?RED:INK);
  row(1);row(2);
  lessonStrip(640,517,1071,['周五早上出故障，上一次备份在周四晚上','按时间顺序恢复  ·  周日全量 + 周一至周四的四份增量','跳过中间三天  ·  周日全量 + 周四的差异备份'][j],NIGHT,29);
  return true
 }
 if(kind==='restore'){
  let x=443,len=232,y=346,left=x-len,right=x+len*3;
  arrow(88,y,1201,y,pl[3],6,14);
  let d1=j>1?1:j===1?clamp(q*2.68):0,d2=j>2?1:j===2?clamp(q*2.68):0;
  if(d1>0){arrow(x-9,y,x-len+12,y,OCEAN,7,17,d1);label('丢失窗口 10 分钟',x-len/2-6,420,OCEAN,W,24,281,13)}
  if(d2>0){arrow(x+8,y,right-10,y,SEA,7,17,d2);label('中断持续 30 分钟',x+len*1.5,420,SEA,W,24,423,13)}
  [left,x,right].forEach((xx,h)=>{
   if(h===2&&j<2)return;
   let color=[OCEAN,RED,SEA][h];
   disk(xx,y,11,color);dash(xx,300,xx,331,color,3,[5,6]);
   ftext(['09:50','10:00','10:30'][h],xx,269,37,color);
   ftext(['恢复点','中断','重新提供服务'][h],xx,211,26,INK)
  });
  lessonStrip(640,516,1104,['出故障的时刻和能恢复到的时刻，相差多久？','恢复点目标 RPO  ·  允许损失多长时间的数据？','恢复时间目标 RTO  ·  业务允许中断多久？','用实际结果对照目标，才能判断是否达标'][j],NIGHT,29);
  return true
 }
 if(kind==='relation'){
   let aa=['结算','用优惠券','会员'][j],bb=['计算总价','结算','顾客'][j];
   let yy=336,prog=clamp((q-.21)*2.32),len=360;
   for(let h=0;h<2;h++){
     let x=h?1001:279;
     if(j===2){glyph('人',x,yy-30,.99,h?SEA:OCEAN);label(h?bb:aa,x,yy+71,h?SEA:OCEAN,W,30,199,15)}
     else{oval(x,yy,170,80,W,h?SEA:OCEAN,5);ftext(h?bb:aa,x,yy,34,h?SEA:OCEAN)}
   }
   let x=460+len*prog;
   if(prog>0){
    if(j===2){
     line(460,yy,x-23,yy,INK,4);
     poly([x-25,yy-16,x,yy,x-25,yy+16],W,INK,4);
    }else{
     dash(460,yy,x,yy,INK,4,[12,10],-18*secs);
     chain([x-15,yy-11,x,yy,x-15,yy+11],INK,4);
    }
   }
   label(['«include»','«extend»','泛化'][j],640,266,pl[1],pl[2],31,328,16);
   lessonStrip(640,512,1086,['每次必做  ·  从基础用例指向被包含的用例','满足条件才增加  ·  从扩展用例指回基础用例','“是一种”  ·  空心三角形指向一般的参与者'][j]);
   return true
 }
 if(kind==='truth'){
   const t=clamp(q*1.7);
   let v=(j===0?0:j===1?t<.69?1:2:j===2?2:q<.25?2:3);
   let middle=369;
   box(69,184,688,354,19,W);
   const cols=[181,411,642];
   ['有票 A','有效 B','A 且 B'].forEach((l,idx)=>{ftext(l,cols[idx],227,28,INK);if(idx!==2)line(cols[idx]+115,209,cols[idx]+115,516,pl[1],2)});
   line(94,263,734,263,pl[1],3);
   for(let h=0;h<3;h++){
    let yy=311+82*h;
    if(v<=h){for(let x of cols)disk(x,yy,5,pl[3]);continue}
    if(h===2)box(85,yy-33,656,66,13,AQUA);
    for(let u=0;u<3;u++){
     let x=cols[u],yes=h===2||h===u;
     let c=yes?SEA:RED;
     disk(x-19,yy,18,c);
     if(yes)tick(x-19,yy,19);else cross(x-19,yy,14,W);
     ftext(yes?'真':'假',x+23,yy,27,INK)
    }
   }
   let xx=987,open=v===3,mt=open?ease(clamp((q-.25)*3.2)):0;
   clip(xx-140,188,280,226,12,()=>{
    box(xx-116,186,232,230,10,NIGHT);
    box(xx-105,197,210,207,7,SEA);
    if(mt>.4)tick(xx,293,71,W);
    for(let r of [-1,1]){
     let xo=xx+r*(55+mt*85);
     box(xo-53,196,106,214,6,SKY);
     disk(xo-r*30,305,7,OCEAN)
    }
   });
   label(open?'开门':'门还关着',xx,468,open?SEA:NIGHT,W,29,320,16);
   if(j===2)ftext('条件都取遍，判定仍为假',xx,530,23,INK);
   return true
 }
 if(kind==='boundary'){
  const x=round(lerpEdge(j,q)),ok=x>=18&&x<=60,yy=356;
  function lerpEdge(k,q0){
   if(!k)return [17,38,61][mn(2,Math.floor(q0*3))];
   if(k<3)return (k===1?17:59)+mn(2,Math.floor(q0*3));
   return 60
  }
  function pt(x){return x===38?640:x<38?263+(x-18)*113:1017+(x-60)*113}
  let xp=pt(x);
  line(86,yy,1196,yy,RED,9);line(pt(18),yy,pt(60),yy,TEAL,10);
  for(let age of [17,18,19,59,60,61]){
   let xx=pt(age),hue=age<18||age>60?RED:SEA;
   disk(xx,yy,13,hue);disk(xx,yy,6,W);
   ftext(age,xx,406,30,age===x?hue:STEEL)
  }
  label('有效范围   18 ≤ 年龄 ≤ 60',640,223,NIGHT,W,31,633,15);
  local(xp,yy-65+hover(.8)*5,()=>{
    let hue=ok?SEA:RED;
    poly([-13,19,0,40,13,19],hue);box(-46,-28,92,56,13,hue);
    ftext(x+' 岁',0,0,25,W)
  });
  let data=['有效和无效的输入，都要取样','17 不通过  ·  18 和 19 通过','59 和 60 通过  ·  61 不通过','程序误写成 < 60 时，60 岁会错误地被挡在门外'][j];
  lessonStrip(640,507,1092,data,j===3?'#973524':NIGHT);
  return true
 }
 return false
}

