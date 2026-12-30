// One counter carries the 100:80 example through the two forecast assumptions.
// All money amounts in this scene are in 万元, except for the one-yuan cutaway.
function efficiencyStory(){
 const t=secs;
 const paid=stepEase(t,.08,1.33),built=stepEase(t,1.54,4.01);
 const zoom=stepEase(t,4.65,5.65),answer=stepEase(t,8.53,9.1);
 const route=stepEase(t,10.36,11.17),question=stepEase(t,14.9,15.61);
 const once=stepEase(t,18.1,18.83),again=stepEase(t,20.7,21.4);
 landscape(4,chapterAge*7+128*zoom+128*route);
 const title=question>.47?'同一笔超支，往后怎么算？':route>.5?'照这样做完，两百万够吗？':zoom>.54?'花掉一元，做成多少？':'一百万，换回多少工作？';
 const note=t<4.68?'按预算单价给已经做完的工作计价':t<10.35?'成本绩效指数 CPI ＝ 挣值 EV ÷ 实际成本 AC':t<15.1?'先假设以后的成本效率仍然相同':'多花的这笔钱，以后还会再花吗？';
 setHeader(title,note,'成本预测');
 if(route<1)local(0,-48*route,()=>{
  const x0=139,x1=139,y1=255,y2=451;
  const labels=['实际花费 AC','完成价值 EV'];
  for(let j=0;j<2;j++){
    const x=j?x1:x0,y=j?y2:y1,l=j?built:paid,n=j?8:10;
    const clr=j?SEA:'#ce7324';
    box(81,y-78,756,155,29,'#fffdf5ec');
    ftext(labels[j],x-27,y-40,27,DARK,true,'left',234);
    const price=zoom>.68?(j?'0.80 元':'1.00 元'):(j?'80 万元':'100 万元');
    if(l>.85&&(j===0||zoom<.46||answer>.23)){
     ftext(price,796,y-40,33,clr,true,'right',211)
    }else if(j&&zoom>.6) ftext('？',766,y-40,37,DARK);
    for(let i=0;i<10;i++){
     const f=clamp(l*n-i),a=x+73*i,yc=y+21,hole=i>=n;
     disk(a,yc,27,'#e4e8e8');
     if(hole)continue;
     const turn=zoom>.23&&j?1-.82*stepEase(t,4.93,5.77)*(1-answer):1;
     local(a,yc-28*(1-out(f))-9*sin(PI*stepEase(t,5.21+i*.068,5.84+i*.068)),()=>{
       if(!j){
         disk(0,3,29,'#e59a32');disk(0,-1,29,GOLD);disk(0,-1,22,'#ffe492');
         ftext('¥',0,-3,30,DARK)
       }else{
         box(-26,-27,52,56,15,'#116c6b');box(-26,-29,52,54,15,SEA);
         tick(0,-2,27,W)
       }
     },.78+.22*pop(f),0,turn*f)
    }
  }
  let j=t<4.72?'每格 10 万元':t<8.59?'80 ÷ 100 ＝ ？':'CPI ＝ 0.80';
  capsule(j,1047,507,31,W,t<8.59?DARK:SEA,344,24,64);
 },1,0,1-route);
 if(route>.01)local(0,62*(1-route),()=>{
  const shown=stepEase(t,13.11,13.84),fair=once*(1-again);
  const value=question<.53?(shown>.32?'250 万元':'？'):once<.47?'还会重复吗？':again<.46?'220 万元':'250 万元';
  const col=question>.58&&fair>.28?SEA:BLUE;
  box(80,188,318,323,33,W);
  ftext('完工预算 BAC',239,235,30,DARK);
  ftext('200 万元',239,297,43,BLUE);
  box(103,353,272,6,3,'#e3eaf1');
  ftext('已花 100 万元',239,399,29,DARK);
  ftext('挣值 80 万元',239,457,29,SEA);
  const split=question>.43;
  if(split){
    const y1=287,y2=437;
    trail(401,347,454,347,question,DARK,9,false);
    for(let j=0;j<2;j++){
      const y=j?y2:y1;
      const focus=j?again:fair,hue=j?BLUE:SEA;
      trail(454,347,454,y,question,focus>.4?hue:'#8ea1b3',8,false);
      trail(454,y,511,y,question,focus>.4?hue:'#8ea1b3',8);
      box(523,y-62,362,124,24,focus>.38?hue:'#ffffffef');
      ftext(j?'效率持续偏低':'只多花这一次',704,y-24,29,focus>.38?W:DARK);
      ftext((j?again:once)>.24?(j?'200 ÷ 0.8 ＝ 250':'100 ＋ 120 ＝ 220'):(j?'按现有效率预测':'剩下的按预算做'),704,y+23,28,focus>.38?W:DARK,true,'center',327)
    }
  }else{
    trail(405,346,510,346,1,BLUE,10);
    box(521,243,370,210,30,W);
    ftext('CPI 维持 0.80',706,309,32,SEA);
    ftext('200 ÷ 0.80',706,387,43,DARK);
  }
  ftext(split&&once<.47?'先看原因':'完工估算 EAC',1061,415,27,DARK);
  capsule(value,1061,490,36,W,col,320,22,68);
  if(shown>0&&shown<1)starburst(1058,490,136,shown)
 },1,0,route);
 hero(1040+38*route,317-18*zoom-17*route+12*hover(.47),1.12,t<1.5?'bright':t<8.63?'think':t<10.38?'happy':t<14.86?'surprise':t<21?'think':'bright',-1,-.055,'point');
 return true
}
function costBars(){
 const t=secs,compare1=stepEase(t,6.17,6.83),compare2=stepEase(t,9.63,10.23),both=stepEase(t,13.52,14.15);
 landscape(4,chapterAge*7+ph*78);
 const title=t<6.15?'同一天，量三个数':t<9.64?'做了八万，花了九万':t<13.53?'做了八万，计划十万':'两次减法从哪里出发？';
 const note=t<6.15?'把计划、完成的工作和实际花费放在一起':t<9.64?'挣值减实际成本，负值说明超支':t<13.53?'挣值减计划价值，负值说明进度落后':'成本看 AC，进度看 PV，两次都让 EV 站在前面';
 setHeader(title,note,'挣值分析');
 const bars=[['PV',10,'计划价值',BLUE,.09],['EV',8,'挣值',SEA,2.93],['AC',9,'实际成本','#c75a35',4.59]];
 const left=283,w=45,yy=[241,371,501];
 box(56,174,727,399,35,'#ffffffed');
 for(let j=0;j<3;j++){
   let [tag,value,name,col,at]=bars[j],y=yy[j];
   let u=stepEase(t,at,at+.72);
   ftext(tag+'  '+name,88,y,28,DARK,true,'left',171);
   box(left,y-32,w*10,64,16,'#e4ebee');
   if(u>.03)box(left,y-32,w*value*u,64,16,col);
   if(u>.62)ftext(value+' 万',left+value*w*u-14,y,29,W,true,'right',130)
 }
 for(let j=0;j<2;j++){
   const wt=j?compare2:compare1*(1-compare2+both);
   if(wt<.003)continue;
   const start=left+w*8,end=start+w*(j?2:1),my=j?307:437,sgn=j?-1:1;
   alpha(wt,()=>{
     trail(start,yy[1]+sgn*34,start,my,1,SEA,6,false);
     trail(end,yy[j?0:2]-sgn*34,end,my,1,RED,6,false);
     trail(end,my,start,my,1,RED,6);
     capsule(j?'差 2 万':'差 1 万',493,my,22,W,'#b04633',196,17,41)
   })
 }
 const show=(a,b,cy,col,u)=>{
   local(1003,cy,()=>{
     box(-189,-62,378,124,22,W);
     ftext(a,0,-24,29,col);
     ftext(b,0,23,31,DARK,true,'center',340)
   },.94+.06*u,0,u)
 };
 if(t<6.14){
  const term=t<2.93?'按计划要完成':t<4.57?'按预算价已完成':'实际花出去';
  capsule(term,1003,256,31,W,DARK,379,21,62)
 }
 if(compare1>.002)show('CV ＝ EV − AC','8 − 9 ＝ −1 万',262,RED,compare1*(1-stepEase(compare2,0,.44)+both));
 if(compare2>.41)show('SV ＝ EV − PV','8 − 10 ＝ −2 万',262+154*both,BLUE,stepEase(compare2,.44,1));
 const x=1000-37*both,y=455+89*both;
 hero(x,y,.99-.44*both,t<6.14?'think':both>.51?'happy':'surprise',-1,.02,'point');
 return true
}

// Keeping both unit systems apart prevents confusion between ES − AT and EV − PV.
function earnedTime(){
 const t=secs;
 const a=stepEase(t,.06,2.33),projection=stepEase(t,2.68,5.71),b=stepEase(t,5.77,7.75);
 const diff=stepEase(t,14.64,15.52);
 const repeat=stepEase(t,18.09,19.62),again=stepEase(t,21.68,23.92);
 landscape(3,chapterAge*9+49*projection);
 setHeader(t<14.9?'花了六周，走到了哪一周？':'用时间表示进度偏差',t<8.77?'把实际完成量放回原计划，看原来应该何时完成':t<18.06?'挣得进度减实际时间，结果的单位是周':'回到计划曲线，先横着找，再向下读时间','挣得进度');
 box(52,176,838,397,32,'#fffffff0');
 const x0=141,y0=500,w=92;
 const F=x=>238*(x/8-.042*sin(.25*PI*x));
 const xx=j=>x0+w*j,yy=j=>y0-F(j);
 for(let i=1;i<=8;i++){
    trail(xx(i),y0,xx(i),251,1,'#dfeaf1',3,false);
    ftext(i,xx(i),531,24,i===6?BLUE:i===5?SEA:DARK)
 }
 trail(x0,y0,xx(8)+13,y0,1,DEEP,6);
 trail(x0,y0,x0,223,1,DEEP,6);
 ftext('累计计划价值',xx(1.05),208,24,DEEP);
 ftext('周',81,527,23,DARK);
 for(let j=0;j<32;j++)trail(xx(j/4),yy(j/4),xx(j/4+.25),yy(j/4+.25),1,'#859bbc',7,false);
 const x=xx(6),z0=xx(5),level=yy(5);
 trail(x,y0,x,level,a,BLUE,9,false);
 disk(x,y0+a*(level-y0),12,BLUE);
 if(a>.87)capsule('实际完成量',x+114,level,24,W,BLUE,180,16,46);
 if(projection>.01){
    trail(x,level,z0,level,projection,SEA,7);
    const travel=repeat>0?repeat:projection;
    disk(x+(z0-x)*travel,level,12,SEA);
    if(projection>.72)capsule('原计划',z0-24,level-68,24,W,SEA,187,16,46);
    if(b>.01){
      dash(z0,level,z0,level+(y0-level)*b,SEA,6,[13,8],-chapterAge*19);
      const k=repeat>0?again:b;
      if(k>0)disk(z0,level+(y0-level)*k,12,SEA)
    }
 }
 if(diff>.02)alpha(diff,()=>{
   trail(x,y0-31,z0,y0-31,1,'#c54a39',7);
   capsule('相差 1 周',x-48,y0-72,22,'#a14225','#ffebcb',189,16,39)
 });
 capsule('实际时间 AT ＝ 6 周',1066,226,26,W,DEEP,323,18,53);
 if(b>.41)capsule('挣得进度 ES ＝ 5 周',1066,298,26,W,SEA,323,18,53);
 hero(1066,405+9*hover(.67),.77,t>14.6?'surprise':'think',-1,-.06,'point');
 if(diff>.06)alpha(diff,()=>capsule('5 − 6 ＝ −1 周',1066,527,30,DARK,GOLD,326,19,58));
 return true
}
function costReserve(){
 const t=secs,act=part.c==='11.5.3';
 const r=stepEase(t,act?2.1:1.69,act?3.93:2.98),m=stepEase(t,act?6.12:3.4,act?7.91:5.12);
 const combine=stepEase(t,act?4.1:8.97,act?5.47:10.09);
 const first=act?t<6.15:t<3.31||t>=7.85&&t<15.05;
 const total=stepEase(t,act?9.36:18.31,act?10.51:19.78);
 landscape(4,chapterAge*8+99*combine);
 setHeader(act?'哪笔钱在成本基准外？':'两笔预留的钱，分别放在哪？',first?'已识别的风险可安排应急储备，计入成本基准':'管理储备属于项目预算，放在成本基准之外','储备分析');
 const x=492;
 box(58,175,892,395,31,'#fffffff2');
 capsule(act&&total>.37?'项目预算 105 万元':'项目预算',x,220,31,W,DARK,500,25,55);
 const keep=act?1:first?.95:.78;
 box(83,265,583,278,25,'#cfefdf');
 const n=act&&combine>.36?'成本基准 100 万元':'成本基准';
 ftext(n,373,307,31,SEA);
 const slots=[[232,'工作估算','90 万元','已经确定的工作',1,BLUE],[514,'应急储备','10 万元','已识别风险',r,SEA],[797,'管理储备','5 万元','未知的工作',m,'#a55b29']];
 for(let i=0;i<3;i++){
    const [cx,title,v,q,u,col]=slots[i],cy=i===2?402:430;
    const focus=(i===1&&first)||(i===2&&!first)||total>.54;
    local(cx,cy-55*(1-out(u)),()=>{
       box(-124,i===2?-134:-85,248,i===2?268:172,20,i===2?'#ffedd3':W);
       if(i===2)ftext('基准外',0,-97,27,col);
       ftext(title,0,-48,29,col);
       if(act)ftext(v,0,6,35,DARK);
       else{
        const scale=i===0?.61:.77;
        coins(4,6,scale,i===2?2:3);
       }
       ftext(q,0,54,24,DARK,true,'center',220);
       if(focus)disk(99,-57,10,col)
    },.91+.09*pop(u),0,keep*u+.05*(1-u))
 }
 if(combine>.1)alpha(combine,()=>{
   disk(373,426,23,SEA);
   ftext('＋',373,424,26,W)
 });
 if(total>.08)alpha(total,()=>{disk(671,426,21,DARK);ftext('＋',671,424,25,W)});
 let story=first?'维修老机器':'未预见的工作';
 if(t>18.31)story='都计入项目预算';
 let formula=total>.41?'100 ＋ 5 ＝ 105':!first?'再加 5 万元':combine>.41?'90 ＋ 10 ＝ 100':'90 ＋ 10 ＝ ？';
 hero(1089,316+9*hover(.63),1.07,total>.4?'happy':first?'bright':'think',-1,-.04,'point');
 capsule(act?formula:story,1088,472,26,DARK,GOLD,278,18,56);
 return true
}
function quarters(){
 const t=secs;
 const colors=[BLUE,SEA,'#b85e33'],cash=[20,50,30];
 const grows=[0,1.26,2.65].map(l=>stepEase(t,l,l+.97));
 const add=stepEase(t,8.47,9.49),end=stepEase(t,10.49,11.61),more=stepEase(t,14.53,15.88);
 const sum0=stepEase(t,18.25,19.8);
 landscape(2,chapterAge*7+87*add+50*more);
 setHeader(t<4.04?'每个季度分别花多少？':t<12.45?'到第二季末，一共花多少？':'把管理储备放回预算里',t<12.51?'看清题目问的是本期支出，还是累计支出':'管理储备在成本基准外，在项目预算内','制定预算');
 box(64,174,768,395,28,'#ffffffee');
 const x=200,s=5.46;
 let cumulative=0;
 for(let i=0;i<3;i++){
   let y=239+i*99,w=cash[i]*s*grows[i],u=i===0?1:i===1?add:end;
   const col=colors[i],q='第'+['一','二','三'][i]+'季';
   ftext(q,133,y,26,DARK);
   box(x,y-31,100*s,62,16,'#e9edf1');
   if(u>.01&&i>0){
      let jump=0;
      for(let j=0;j<i;j++){
        const width=s*cash[j];
        box(x+jump,y-31,width*u,62,15,colors[j]);
        if(u>.74)ftext(cash[j],x+jump+width*u*.5,y,27,W);
        jump+=width*u
      }
   }
   if(w>2)box(x+cumulative*s*u,y-31,w,62,16,col);
   if(grows[i]>.5)ftext(cash[i],x+cumulative*s*u+w/2,y,27,W);
   cumulative+=cash[i];
   if(u>.9&&i>0&&!(i===2&&more>.01))ftext(cumulative,781,y,25,DARK)
 }
 if(more>.01)alpha(more,()=>{
   box(747,406,27,62,9,GOLD);
   trail(760,472,760,500,1,'#a96120',6,false);
   capsule('管理储备 5 万元',649,524,25,DARK,'#ffdf9f',286,18,45)
 });
 ftext(t<8.63?'单位为万元':'本期与累计均为万元',245,520,23,STEEL);
 hero(1020,299+12*hover(.53),1.01,t>4.05&&t<8.63?'think':'bright',-1,.02,'wave');
 const price=t<4.02?'20、50、30':t<8.63?'50 万元？':t<10.57?'20 ＋ 50 ＝ 70':t<14.6?'70 ＋ 30 ＝ 100':sum0>.24?'100 ＋ 5 ＝ 105':'5 万元';
 ftext(t<4.02?'各季支出':t<10.5?'第二季末累计':t<14.6?'三季合计':sum0>.24?'项目预算':'另留管理储备',1026,436,32,DARK);
 capsule(price,1027,515,31,W,sum0>.4?SEA:DEEP,373,19,61);
 return true
}
