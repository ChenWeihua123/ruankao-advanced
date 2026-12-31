
// Quality and acceptance are evaluated separately. The horizontal reference lines
// in this demonstration are supplied by the example; no control limit is estimated.
function controlLimit(){
 const t=secs,recap=part.c==='12.6';
 const observed=stepEase(t,recap?.87:4.31,recap?2.72:5.46);
 const accept=stepEase(t,recap?3:7.44,recap?3.92:8.26);
 const investigate=stepEase(t,recap?5.14:10.46,recap?6.28:11.42);
 const compare=recap?0:stepEase(t,16.33,17.18);
 const usl=stepEase(t,.02,.83);
 const ucl=recap?1:stepEase(t,2.17,3.06);
 const show=(recap&&t>12.97||!recap&&investigate>.36);
 landscape(0,chapterAge*9+98*compare);
 const name=compare>.56?'看时间，还是看频数？':t<4&&!recap?'响应时间要画几条线？':'合格的读数，为什么会报警？';
 const note=compare>.56?'控制图看过程变化，排列图按问题发生次数排序':show?'越过控制上限，要调查特殊原因':'规格上限来自合同，控制上限来自稳定过程';
 setHeader(name,note,'控制图');
 const plot=()=>{
  const at=(s)=>502-(s-1.8)*228;
  box(56,175,841,400,30,'#fffffff7');
  const x0=123,y0=501,px=j=>162+j*73;
  const points=[2.13,2.35,2.22,2.1,2.32,2.18,2.15,2.24,2.7];
  trail(x0,y0,x0,200,1,DEEP,5);
  trail(x0,y0,832,y0,1,DEEP,5);
  if(!recap&&observed<.7)ftext('单位为秒',747,538,23,STEEL);
  else ftext('观测顺序',742,537,24,STEEL);
  for(let j=0;j<2;j++){
     const active=j?ucl:usl,clr=j?'#bd4e36':SEA;
     const y=at(j?2.5:3);
     dash(x0,y,x0+710*active,y,clr,5,[15,9],-t*7);
     if(active>.44){
        capsule(j?'控制上限 2.5 秒':'规格上限 3.0 秒',j?273:279,y,26,W,clr,283,18,47);
     }
  }
  for(let i=0;i<points.length;i++){
     const final=i===8;
     const u=final?observed:stepEase(t,(recap?.07:.2)*i,(recap?.07:.2)*i+.48);
     if(u<=0)continue;
     const y=at(points[i]),x=px(i);
     const colour=final&&investigate>.48?RED:BLUE;
     if(i>0)trail(px(i-1),at(points[i-1]),x,y,u,colour,6,false);
     const k=final?1.36:1;
     if(u>.72)disk(x,y,9*k*pop(u),colour);
     if(final&&u>.75){
       const label=show?'#b54835':DEEP;
       if(investigate>.1){disk(x,y,20+5*sin(t*5),'#db59452b');disk(x,y,10,RED)}
       capsule('2.7 秒',809,y,25,W,label,112,12,41)
     }
  }
 };
 if(compare<1)local(-67*compare,0,plot,1,0,1-compare);
 if(compare>.03)local(42*(1-compare),0,()=>{
   box(53,174,417,393,27,W);box(485,174,416,393,27,W);
   ftext('按时间记录',261,222,30,BLUE);
   ftext('按频数排序',693,222,30,SEA);
   ftext('控制图',261,519,32,DARK);
   ftext('排列图',693,519,32,DARK);
   const fraction=stepEase(t,17.24,19.77);
   const seq=[395,370,411,383,350,376,367,294],base=90;
   dash(base,339,429,339,'#c15a43',5,[14,7],-t*5);
   for(let i=0;i<8;i++){
      const h=clamp(8*fraction-i);
      if(i>0)trail(base+47*(i-1),seq[i-1],base+47*i,seq[i],h,i===7?RED:BLUE,6,false);
      if(h>.64)disk(base+47*i,seq[i],10,i===7?RED:BLUE)
   }
   const n=[8,5,3,2,1],r=stepEase(t,20.3,21.88);
   let prevX,prevY,sum=0;
   for(let j=0;j<n.length;j++){
      const x=551+70*j;
      const h=n[j]*20*clamp(5*r-j);
      if(h>1)box(x-24,462-h,48,h,8,j===0?SEA:'#73cabe');
      sum+=n[j];
      const y=460-185*sum/19;
      if(r>.2){
        if(j)trail(prevX,prevY,x,y,clamp(5*r-j),DEEP,5,false);
        if(5*r>j+.5)disk(x,y,8,DEEP)
      }
      prevX=x;prevY=y
   }
   trail(518,464,872,464,1,DEEP,4,false)
 },1,0,compare);
 const heroY=compare>.48?351:253;
 hero(1078,heroY+9*hover(.58),compare>.42?1.11:.86,show?'surprise':'think',-1,-.07,'point');
 if(compare<.66){
   const x=1074;
   const s=recap&&t>9.71;
   for(let j=0;j<2;j++){
     const y=388+129*j;
     const ready=(j?investigate:accept)>.43;
     const fg=j?'#b34730':SEA;
     const h=!s||j===(t>12.92?1:0);
     local(x,y,()=>{
       box(-155,-53,310,106,21,h?W:'#f6fbfc');
       ftext(j?'过程有异常吗？':'符合合同吗？',0,-22,25,DARK);
       const val=j?'2.7 > 2.5  查原因':'2.7 ≤ 3.0  合格';
       ftext(ready?val:'？',0,20,29,ready?fg:STEEL,true,'center',284)
     },h?1:.95)
   }
 }else capsule(t<20.42?'按发生顺序画':'找最常见问题',1061,509,27,DARK,GOLD,325,19,51);
 return true
}
function lateBus(){
 const t=secs,ref=stepEase(t,2.62,3.32),limit=stepEase(t,8.53,9.4),outcome=stepEase(t,12.76,13.65);
 landscape(1,chapterAge*9+93*ref);
 setHeader('每天都晚五分钟，算准点吗？',t<5.2?'把到达时刻与承诺时刻分别标出来':t<8.6?'看过程是否稳定，要看多次观测的波动':'稳定的过程，也可能持续偏离约定的目标','规格与控制');
 const x=141,y=230;
 box(60,171,792,404,31,'#ffffffee');
 ftext('到站记录',198,217,30,DARK);
 ftext('约定 08:00 前到站',625,216,28,DEEP);
 for(let j=0;j<5;j++){
   const xx=x+j*152,progress=stepEase(t,.02+j*.36,.66+j*.36);
   if(progress<.01)continue;
   local(xx,335,()=>{
     disk(0,0,60,'#dfeff5');disk(0,-2,52,W);
     const ang=-.5*PI+progress*PI/6;
     line(0,0,30*cos(5*PI/6),30*sin(5*PI/6),DARK,9);
     line(0,0,43*cos(ang),43*sin(ang),BLUE,7);disk(0,0,7,DARK);
     ftext('08:05',0,98,28,DARK);
     if(ref>.4)ftext('＋5 分',0,149,27,'#be432a')
   },.82+.18*progress,0,progress)
 }
 if(t>5.15)capsule('每天结果都一样',457,533,26,SEA,'#d8f3eb',438,17,46);
 const shift=stepEase(t,0,2.51);
 local(1039+230*(1-shift),316,()=>{
   box(-149,-79,298,121,30,'#209cca');
   for(let i=0;i<4;i++)box(-126+65*i,-61,56,61,11,'#dff6fa');
   for(let i of [-1,1]){disk(90*i,43,26,DARK);disk(90*i,43,12,W)}
   box(-100,12,200,10,6,GOLD);
   hero(-35,-30,.32,t>2.54?'surprise':'bright',-1,-.04,'wave')
 });
 if(limit>.26)capsule(outcome>.35?'稳定，但不准点':'超过到站时间',1047,483,30,W,'#b44732',340,18,62);
 else if(ref>.37)capsule('按时吗？',1047,483,30,DARK,GOLD,307,18,58);
 return true
}

function qualityCosts(){
 const t=secs,book=part.k==='lens';
 const starts=book?[.02,3.73,6.37,10]:[.02,1.85,4.27,6.03];
 const event=['预防成本','评估成本','内部失败成本','外部失败成本'];
 const scene=book?['教会师傅','抽样核对','出厂前重印','交付后退换']:['培训','检查','返工','赔偿'];
 const cash=[2,3,4,6];
 const k=mx(0,starts.filter(v=>v<=t).length-1);
 const sum=stepEase(t,10.88,12.34);
 const after=t>(book?14.05:8.39);
 landscape(2,chapterAge*9+67*k*.1+85*sum);
 const step=book?(t<6.4?'把错字拦在哪儿？':t<10?'出厂前已经发现':'读者拿到书才发现'):'四笔钱，各花在哪里？';
 const note=book?(t<6.39?'预先防错和检查结果都属于一致性成本':'看缺陷在交付前还是交付后被发现'):(t<8.39?'培训防错，检查找错，返工和赔偿为错误买单':'质量成本要把一致性成本和非一致性成本都算上');
 setHeader(step,note,'质量成本');
 const cx=j=>179+247*j;
 for(let i=0;i<=1;i++){
    const x=i?811:303;
    const price=!book&&sum>.29?['  5 万元','  10 万元'][i]:'';
    capsule(['一致性成本','非一致性成本'][i]+price,x,217,27,W,i?'#a7422b':DEEP,450,23,52)
 }
 for(let i=0;i<4;i++){
   const f=stepEase(t,starts[i],starts[i]+.75),x=cx(i);
   let hot=i===k||after&&i>=2;
   box(x-111,267,222,221,23,hot&&f>.4?(i<2?'#d8f1fa':'#ffeada'):'#ffffffd4');
   if(f<.015)continue;
   local(x,375-31*(1-f),()=>{
     ftext(event[i],0,-67,26,i<2?DEEP:'#9e3724',true,'center',197);
     if(book){
       box(-37,-37,65,73,7,i>1?'#e87f4d':BLUE);
       box(-29,-40,62,72,7,W);
       if(i===2||i===3)cross(2,-3,30,RED);
       else if(i===1)tick(1,-1,37,SEA);
       else{
         for(let j=0;j<3;j++)box(-17,-24+15*j,35,6,3,BLUE)
       }
       if(i===3)trail(68,20,35,20,1,RED,7)
     }else{
       for(let j=0;j<cash[i];j++){
         const x=(j%3-1)*42+((3-mn(3,cash[i]))*21);
         const y=-20+Math.floor(j/3)*44;
         disk(x,y,19,'#ed9c32');disk(x,y-2,18,GOLD);
         ftext('¥',x,y-2,21,DARK)
       }
     }
     ftext(scene[i]+(book?'':' '+cash[i]+' 万元'),0,70,25,DARK,true,'center',199);
   },.88+.12*pop(f),0,f)
 }
 if(k>1){
    const x=796;
    dash(x,258,x,490,'#822e22',5,[13,7],-t*9);
    if(book)capsule('交付',x,520,23,W,DARK,118,15,41)
 }
 const formula=book?(t<6.39?'防止出错与发现错误':t<10.02?'内部发现':t<14.03?'外部发现':'划分依据是发现时点'):sum>.64?'质量成本 ＝ 5 ＋ 10 ＝ 15 万元':after?'后两笔合计 10 万元':'每枚硬币代表 1 万元';
 capsule(formula,book?454:551,550,29,W,sum>.6?SEA:DARK,688,22,57);
 const f=mn(1,t/8.43);
 hero(1140,356+65*f+13*hover(.56),1.02,t>12&&!book?'happy':k>1?'surprise':'bright',-1,-.06,'point');
 return true
}
function fishCause(){
 const t=secs;
 landscape(5,chapterAge*11+93*stepEase(t,3.18,7.3));
 setHeader('故障这条鱼，鱼头写什么？',t<3.23?'先把正在调查的现象说清楚':t<10.22?'沿着鱼骨记录候选原因，继续问为什么':'鱼骨图提出假设，记录和现场证据用来验证','因果图');
 const sy=363;
 const grow=stepEase(t,2.55,4.61),base=724-510*grow;
 const end=stepEase(t,11.99,13.65);
 const tone=end>.6?SEA:BLUE;
 local(898,sy,()=>{
  oval(0,0,161,114,tone);
  disk(93,-38,21,W);disk(99,-32,10,DARK);
  arc(118,31,22,.15,.91,W,6);
  ftext('夜间更新',-26,-23,32,W);ftext('频繁出错',-26,28,32,W)
 },.82+.18*bounce(t,.03,.67));
 if(grow>.02){
   trail(754,sy,base,sy,1,DEEP,14,false);
   local(base,sy,()=>{
    poly([0,0,-94,-81,-68,0,-94,81],BLUE);
    poly([-13,0,-76,43,-61,0],DEEP)
   },.76+.24*grow,0,grow)
 }
 const labels=[['人员','夜间谁值班？'],['方法','白天测试够吗？'],['设备','夜间负载多大？']];
 for(let i=0;i<3;i++){
   const up=i!==1,dir=up?-1:1;
   let k=stepEase(t,3.49+i*.51,4.48+i*.51);
   const p=stepEase(t,5.94+i*1.02,6.6+i*1.02);
   const x=361+i*156,x0=x-73,y=sy+dir*107;
   if(k<.01)continue;
   trail(x,sy,x0,y,k,DEEP,10,false);
   if(k>.85)capsule(labels[i][0],x0,y,28,W,DEEP,141,20,49);
   if(p>.03)alpha(p,()=>capsule(labels[i][1],x0,y+dir*62,27,DARK,W,310,16,50))
 }
 const test=t<10.18?'可能原因':t<12.26?'需要验证':'查日志，再取证';
 if(t>9.42) capsule(test,905,538,29,W,SEA,336,21,55);
 hero(1153,304+97*end+12*hover(.69),.89,end>.7?'bright':'think',-1,-.04,'wave');
 return true
}
function bookRate(){
 const t=secs;
 const step=stepEase(t,5.58,6.51),other=stepEase(t,8.06,9.22),percent=stepEase(t,10.97,11.75);
 const blue='#206abe';
 landscape(3,chapterAge*7+175*step);
 const name=t<11.11?'十个变六个，质量更好了吗？':'数量变少，比例却变高了';
 setHeader(name,t<5.59?'先找到样本量，再比较缺陷比例':t<12.8?'假设每件最多有一个问题，分母用各自的检查数量':'看同期订单总量，别把缺陷数直接当成缺陷率','英文阅读');
 const xs=[305,791];
 for(let j=0;j<2;j++){
   const x=xs[j],sample=j?50:100,count=j?6:10,reveal=j?other:step;
   const amount=stepEase(t,j?1.58:.21,j?2.42:1.16),col=j?'#b9442f':blue;
   box(x-232,176,447,392,30,'#fffffff1');
   ftext(j?'第二次':'第一次',x-136,221,28,DEEP);
   ftext('Defects',x+14,220,25,STEEL);
   if(amount>.51)ftext(count+' 个',x+129,221,32,col);
   for(let k=0;k<100;k++){
      const block=Math.floor(k/10),cx=x-146+32*(k%10),cy=274+21*block;
      const active=k<count*amount;
      if(!active&&(k>=sample||reveal<.01))continue;
      const radius=active?8.8:7.8;
      disk(cx,cy,radius,active?col:'#dfe9f4');
   }
   if(reveal>.54){
     const label=count+' ÷ '+sample+(percent>.34?' ＝ '+(j?'12%':'10%'):' ＝ ？');
     capsule(label,x,514,31,W,col,400,20,57)
   }
   if(j&&other>.67)ftext('样本量减半',x,418,25,STEEL);
 }
 hero(1134,311+13*hover(.39),1,percent>.34?'surprise':'think',-1,-.1,'wave');
 if(percent>.45){
   ftext('缺陷率',1133,465,26,DARK);
   capsule('上升',1133,520,29,W,'#b9442f',175,17,52)
 }
 return true
}
function approvalOnly(){
 const t=secs,p=stepEase(t,4.2,5.41);
 landscape(1,chapterAge*9+76*p);
 setHeader('提交，还是批准？','注意英文选项中的范围和条件','英文阅读');
 for(let i=0;i<2;i++){
   const x=318+i*474;
   local(x,357,()=>{
     box(-220,-151,440,311,31,W);
     const col=i?'#b34830':SEA;
     capsule(i?'选项':'题干',0,-91,28,W,col,205,18,50);
     ftext(i?'all submitted changes':'only approved changes',0,-10,31,DARK,true,'center',395);
     box(-145,19,290,7,4,col);
     ftext(i?'所有已提交的变更':'仅限已批准的变更',0,85,30,col)
   },1,0,i?p:1)
 }
 if(t>7.98)capsule('把“已批准”偷换成了“已提交”',586,556,28,W,DARK,743,22,55);
 hero(1131,351+13*hover(.55),.99,t>7.93?'surprise':'think',-1,.03,'point');
 return true
}

function leakingTap(){
 const t=secs,fix=stepEase(t,10.18,11.58);
 landscape(0,chapterAge*9+104*fix);
 setHeader(t<10.3?'再多找一块抹布，地就干了吗？':'修好以后，还要验证什么？',t<3.17?'地面有水，先把水擦掉':t<10.24?'加一道检查，能发现地面积水':t<12.66?'找到没有装好的接头，消除漏水原因':'定目标，约定检查方法和责任人，再看是否有效','质量管理');
 const tickT=t*1.45%1;
 const wipe=stepEase(t,.76,1.43)+stepEase(t,2.5,3.18)+stepEase(t,5.53,6.29);
 const wave=wipe%1;
 const level=fix>.15?1-fix:wave ? .32+.44*cos(wave*PI)**2 : .39+.52*((t*1.45)%2)/2;
 // A navy wall and a floor give the dripping joint a fixed reference.
 box(53,173,163,379,22,'#bad3df');
 box(53,531,627,28,14,'#96afbd');
 box(143,236,265,54,19,'#6688a8');box(161,234,219,22,11,'#90b2c7');
 box(336,231,73,111,16,'#6688a8');
 box(349,245,19,87,10,'#8eaec1');
 box(324,321,96,34,11,'#496983');box(339,325,26,29,8,'#a6c2d5');
 box(257,197,30,56,8,'#6888a4');box(216,187,111,26,13,RED);
 if(fix>.02)alpha(fix,()=>{
    box(328,309,89,19,9,SEA);disk(438,322,24,SEA);tick(438,322,30,W)
 });
 const water=(cx,cy,p)=>local(cx,cy,()=>{
    disk(0,5,15,BLUE);poly([-14,0,0,-26,14,0],BLUE);disk(-6,6,4,'#a6ebff')
 },p);
 if(t<11.42)water(373,364+138*tickT**2,(1-fix)*(.61+.38*tickT));
 const poolEnd=1-stepEase(t,11.22,12.62);
 if(poolEnd>.03){
   oval(370,522,141*level*poolEnd,13*poolEnd,'#46b3e1');
   oval(351,516,51*level*poolEnd,5*poolEnd,'#b2eaff')
 }
 const at=stepEase(t,3.18,4.31),merge=stepEase(t,10.31,11.77);
 const xx=505+60*cos(PI*wipe)+71*merge;
 if(t<10.37)local(xx-72,506,()=>{
   box(-63,-11,125,23,11,'#ffc758');box(-45,-19,88,21,8,'#ffde81');
   line(34,-7,88,-96,DEEP,14)
 });
 hero(xx,407+9*hover(.57),.96,t>11.54?'happy':t>4.84?'surprise':'think',-1,-.07+.06*sin(t*3),'wave');
 const checks=[['发现问题','地面是不是又湿了？',3.63],['查找原因','接头为什么会漏？',10.24],['验证效果','修好以后，谁来复查？',13.38]];
 for(let j=0;j<3;j++){
    const [a,b,start]=checks[j],u=stepEase(t,start,start+.71);
    if(u<=0)continue;
    const live=t>=(checks[j+1]?.[2]??99),col=j===2?SEA:BLUE;
    local(948,229+135*j,()=>{
       box(-249,-55,492,113,23,W);
       disk(-197,1,26,live?SEA:col);
       if(live)tick(-197,0,30,W);
       else ftext(j+1,-197,0,24,W);
       ftext(a,-140,-21,28,col,true,'left',345);
       ftext(b,-140,21,26,DARK,true,'left',360)
    },.9+.1*pop(u),0,u)
 }
 if(at<.55)capsule('先把水擦干',943,357,33,W,DEEP,404,24,67);
 return true
}
function checkedWork(){
 const t=secs,short=part.k==='lens';
 const verify=stepEase(t,short?4.59:10.52,short?5.54:11.33),sign=stepEase(t,short?9.28:16.36,short?10.47:17.53);
 const point=stepEase(t,7.36,8.35),stamp=stepEase(t,9.22,10.19);
 const step=short?(t<4.72?'记录事实':t<9.34?'对照要求':'交给有权代表'):t<12.67?'先看成功率':'控制质量与确认范围';
 landscape(0,chapterAge*8+96*verify+114*sign);
 setHeader(t<(short?4.69:12.68)?(short?'测了 1.8 秒，谁来签收？':'刷卡一千次，六次失败'):'核实的成果，怎样变成验收的成果？',t<(short?4.69:12.68)?(short?'保留测量结果，按标准核实可交付成果':'用成功次数除以测试总次数，再对照目标'):'控制质量负责核实，确认范围负责正式验收',step);
 if((!short&&t<12.68)||(short&&t<4.69)){
    box(73,184,719,382,30,'#fffffff4');
    if(short){
      const p=stepEase(t,.18,2.3);
      disk(243,366,138,'#e6eef4');disk(243,366,120,W);
      arc(243,366,109,-.5,-.5+1.8*p,SEA,12);
      ftext((1.8*p).toFixed(1)+' 秒',243,363,41,DARK);
      box(435,253,312,220,26,'#deeeee');
      ftext('质量控制测量结果',591,317,31,SEA,true,'center',278);
      if(p>.92)ftext('响应时间 1.8 秒',591,396,35,DARK,true,'center',283)
    }else{
      const fills=stepEase(t,0,1.39),skip=stepEase(t,1.61,2.67);
      for(let j=0;j<100;j++){
        const dx=j%10*52,dy=Math.floor(j/10)*28;
        const x=141+dx,y=252+dy;
        box(x-23,y-10,46,20,5,'#e8eef3');
        if(fills*100>j){
          let ok=j===99?10-Math.round(6*skip):10;
          if(ok>0)box(x-23,y-10,46*ok/10,20,4,SEA);
          if(ok!==10)box(x-23+46*ok/10,y-10,46*(10-ok)/10,20,4,RED)
        }
      }
      ftext('每格 10 次',706,253,23,DARK);
      if(skip>.82){ftext('失败',709,432,26,RED);ftext('6 次',709,472,27,RED)}
      ftext('刷卡测试记录',341,211,26,DEEP);
      if(t>2.93)capsule('目标 99%',338,534,25,W,BLUE,236,13,43)
    }
    const yy=short?362:291;
    hero(1012,yy+6*hover(.5),1.15,verify>.3?'happy':'think',-1,-.07,'wave');
    if(!short){
      const a=point<.69?'1 000 − 6 ＝ ？':'1 000 − 6 ＝ 994';
      const b=stamp>.58?'99.4% ≥ 99%':'994 ÷ 1 000 ＝ ？';
      if(t>=4.59)capsule(a,1011,446,29,W,DEEP,407,19,53);
      if(t>=8.63)capsule(b,1011,527,29,W,stamp>.58?SEA:DEEP,407,19,53)
    }
 }else{
   for(let j=0;j<3;j++){
    const x=239+398*j,clr=[BLUE,SEA,'#9b5b22'][j];
    const titles=['测量结果','核实的可交付成果','验收的可交付成果'];
    const who=['记录实测值','控制质量','确认范围'];
    const sub=[short?'实测 1.8 秒':'成功率 99.4%',short?'在 2 秒以内':'达到 99% 标准','经授权方正式签收'];
    const progress=j===0?1:j===1?verify:sign;
    local(x,407,()=>{
      box(-161,-122,322,256,26,W);
      ftext(who[j],0,-76,28,clr);
      ftext(titles[j],0,0,30,DARK,true,'center',292);
      if(j<2||sign>.9)capsule(sub[j],0,75,25,W,clr,289,19,46);
      else ftext('等待正式验收',0,75,25,STEEL);
    },.96+.04*progress,0,.53+.47*progress);
    if(j>0)trail(x-236,413,x-168,413,progress,clr,9)
   }
   const phase=short?stepEase(t,4.63,6.98):stepEase(t,12.68,14.42);
   hero(239+398*(phase+sign),214+4*hover(.61),.62,sign>.5?'happy':'bright',1,-.08,'point')
 }
 return true
}
