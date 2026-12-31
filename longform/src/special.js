// Scene-specific demonstrations stay keyed to actual spoken cues.
function special(){
 const code=unit.c;
 if(!['story','story2','lens'].includes(part.k))return false;
 if(code==='1.1.1')return eight();
 if(code==='9.6.2')return part.k==='lens'?scopePizza():trainingTree();
 if(code==='9.7.2'&&part.k==='lens')return scopeDoor();
 if(code==='9.7.3'&&part.k==='story')return scopeModules();
 if(code==='10.5.2')return part.k==='lens'?guardSwap():linkTiming();
 if(code==='10.6.1')return calendarHours();
 if(code==='10.6.2'&&part.k==='story')return threePoint();
 if(code==='10.7.2')return pathExample();
 if(code==='7.2.3')return investment();
 if(code==='11.1.2'&&part.k==='story')return costReserve();
 if(code==='11.1.3'&&part.k==='story')return earnedTime();
 if(code==='11.5.3')return part.k==='story'?quarters():costReserve();
 if(code==='11.6.2'&&part.k==='lens')return costBars();
 if(code==='11.6.2'&&part.k==='story')return efficiencyStory();
 if(code==='12.1.2'&&part.k==='story')return leakingTap();
 if(code==='12.3.2')return qualityCosts();
 if(code==='12.4.2'&&part.k==='lens')return fishCause();
 if(code==='12.5.2')return part.k==='story'?controlLimit():lateBus();
 if(code==='12.5.3')return checkedWork();
 if(code==='26.2')return part.k==='lens'?approvalOnly():bookRate();
 if(code==='12.6'&&part.k==='story')return controlLimit();
 if(code==='13.3.2')return responsibility();
 if(code==='13.4.2')return staffPeak();
 if(code==='13.5.2'&&part.k==='story')return chooseExpert();
 if(code==='14.3.2')return part.k==='lens'?meetings():newChannels();
 if(code==='14.5.2'&&part.k==='story')return received();
 if(code==='14.6'&&part.k==='story')return newChannels();
 if(code==='15.6.2')return part.k==='story'?riskCosts():expectedBus();
 if(code==='15.6.3')return part.k==='story'?percentiles():confidence();
 if(code==='15.7.3'&&part.k==='story')return riskTransfer();
 if(code==='15.9.2'&&part.k==='story')return riskBuffer();
 if(code==='16.3.2')return makeBuy();
 if(code==='16.4.2')return supplierNotice();
 if(code==='16.7'&&part.k==='story')return priceCeiling();
 if(code==='17.3.2')return peopleGrid();
 if(code==='17.4.2')return engageGrid();
 if(code==='17.6.2'&&part.k==='story')return shiftMeeting();
 if(code==='18.3.1'&&part.k==='story')return deliveryCadence();
 if(code==='18.4.1'&&part.k==='story')return throughputForecast();
 if(code==='18.7.1'&&part.k==='story')return throughTime();
 if(code==='19.2.2'&&part.k==='story')return changeClock();
 if(code==='19.2.6')return rollback();
 if(code==='26.1')return pilotWords();
 if(code==='20.3.2')return returnExample();
 if(code==='20.4.2'&&part.k==='story')return capability();
 if(code==='20.4.3')return probabilityCompare();
 if(code==='21.1.1')return compareDates();
 if(code==='21.2.3'&&part.k==='story')return assignHours();
 if(code==='21.2.5'&&part.k==='lens')return fiber();
 if(code==='21.2.6')return saddleScores();
 if(code==='21.2.7'&&part.k==='story')return regretDecision();
 if(code==='21.3'&&part.k==='story')return discountedMachine();
 if(code==='22.1.3')return mobileStrategy();
 if(code==='22.2.1'&&part.k==='story')return agreedTarget();
 if(code==='22.2.4'&&part.k==='story')return balancedBook();
 if(code==='22.4'&&part.k==='story')return rateBase();
 if(code==='23.1.3'&&part.k==='story')return peopleForecast();
 if(code==='23.1.4')return hireRates();
 if(code==='23.2.1'&&part.k==='story')return handoffDelay();
 if(code==='23.3.3')return workshopKnowledge();
 if((code==='24.1.1'||code==='24.2.3')&&part.k==='story')return serviceLevels();
 if(code==='24.1.8'&&part.k==='story')return eventData();
 if(code==='25'&&part.k==='story')return integrityCheck();
 if(code==='24.2.2')return dataGateway();
 return false;
}
function eight(){
 const lens=part.k==='lens',n=part.k==='story'?2:4;
 let t=secs;
 landscape(0,chapterAge*17+160*stepEase(t,.1,2.82));
 if(lens){
  let q=t<4.69?'一个“8”，够下判断吗？':t<6.25?'补上计量单位':t<10.7?'再查测量时间':t<16.82?'数据有了含义，才帮得上忙':'精确性与及时性要分开';
  const number=stepEase(t,4.45,5.06),timing=stepEase(t,6.14,6.77),show=stepEase(t,.1,.9);
  setHeader(q,timing>.3?'卸货之前，司机需要此刻的车厢温度':'信息能减少不确定性，先看数据缺了什么','冷链现场');
  box(0,522,1280,66,4,'#859eaf');dash(0,558,1280,558,W,6,[62,46],-chapterAge*110);
  let xx=320-316*(1-show)+47*timing;
  local(xx,515+sin(t*6)*1.5,()=>{
    truck(0,0,1.53,BLUE,1);
    box(-208,-219,230,104,17,'#fff7e0');
    for(let i=0;i<3;i++)strawberry(-164+70*i,-160,.57,hover(.65,i)*.073);
    capsule('生鲜冷链',-90,-87,25,INK,'#daeff7',207,21,43);
  });
  let screenY=351+7*sin(.73*t);
  local(945,screenY,()=>{
    box(-223,-139,446,308,42,'#22518c');box(-223,-149,446,306,42,DARK);
    disk(-176,-103,9,timing>.4?MELON:'#52d6b1');ftext('车厢 06',-150,-103,26,W,true,'left',239);
    for(let i=0;i<3;i++)box(136+i*15,-101-6*i,10,10+6*i,4,W);
    box(-191,-68,382,136,22,W);
    ftext('8',-39*number,-3,103,DEEP);
    if(number>.01)alpha(number,()=>ftext('℃',57,6,56,BLUE));
    if(number<.97)alpha(1-number,()=>ftext('?',67,-14,51,'#db6244'));
    if(timing>.2)local(0,109,()=>{
      capsule('采集于昨天 08:00',0,0,29,INK,GOLD,363,31,58)
    },timing,0,timing);
    else ftext('时间未核对',0,108,26,'#cce6ff')
  },.91+.09*show);
  let hop=stepEase(t,4.22,5.21),ret=stepEase(t,6.25,7.2);
  let hx=274+374*hop-46*ret;
  let hy=236+124*hop-83*sin(hop*PI)+43*ret;
  hero(hx,hy,.93,ret>.5?(t<13?'surprise':'think'):hop>.4?'happy':'think',1,.13*sin(PI*hop),hop>.25?'point':'wave');
  if(ret>.5&&t<8.2)starburst(770,467,63,stepEase(t,6.54,7.87));
 }else if(n===2){
   let u=stepEase(t,9.35,10.33),e=stepEase(t,15.33,16.41);
   setHeader('哪边开门？',u>.55?'从两个等可能的窗口，缩小到一个':'只有一个窗口办理借还，两边机会相同','信息量');
   for(let i=0;i<2;i++){
     let x=281+718*i;
     local(x,393,()=>{
       box(-162,-112,324,242,27,'#f6f9ff');box(-133,-94,266,165,16,SKY);
       clip(-134,-95,268,166,14,()=>{
         face(0,158,1.02,2+i,1,'wave',true);
         local(0,i?0:-177*u,()=>{
          box(-134,-97,268,174,10,'#b0cce1');
          for(let j=0;j<6;j++)box(-123,-74+j*25,244,9,5,'#dbeaf4');
          capsule(i&&u>.5?'休息中':'?',0,-8,33,DEEP,W,161,23,59)
         });
       });
       box(-172,70,344,16,8,'#224169');
       capsule((i?'右':'左')+'侧窗口',0,123,26,W,!i&&u>.4?SEA:BLUE,277,25,49)
     });
   }
   hero(640-159*u+87*e,435-85*sin(PI*u),1.14,e>.3?'worried':u>.36?'happy':'think',u>.27?-1:1,-.17*sin(PI*u),'wave');
   capsule(e>.45?'过期消息？':u>.54?'获得 1 比特':'两种可能',640,246,32,W,e>.4?'#aa4e3d':DARK,330,31,61)
 }else{
   let p=stepEase(t,2.81,3.43),q=stepEase(t,4.19,4.87);
   setHeader('四选一，得几比特？','每排除一半等可能的选项，获得 1 比特','推一推');
   for(let i=0;i<4;i++){
    let shade=i>1?p:i===1?q:0,x=214+i*284;
    local(x,432+19*shade,()=>{
     box(-97,-77,194,181,24,shade>.7?'#a7c9da':i===0&&q>.5?GOLD:W);
     ftext(i+1,0,-5,65,DARK);
     if(shade>.2)cross(0,4,77,RED);else disk(67,63,8,BLUE)
    },1-.12*shade,0,1-.48*shade)
   }
   hero(640-p*222-q*204,242,.92,q>.5?'happy':'bright',-1,-.11,'wave');
   capsule(q>.6?'4 → 2 → 1     得到 2 比特':p>.6?'4 → 2     得到 1 比特':'4 个等可能选项',640,569,29,W,DARK,623,31,55)
 }
 return true
}
function strawberry(x,y,s=1,rot=0){
 local(x,y,()=>{
  z.beginPath();z.moveTo(0,-32);z.bezierCurveTo(38,-53,65,-22,24,29);
  z.bezierCurveTo(5,55,-6,57,-29,24);z.bezierCurveTo(-63,-27,-34,-54,0,-32);fill('#e85a52');
  for(let j=-1;j<=1;j++)local(j*15,-35,()=>oval(0,0,9,22,'#32a36d'),1,j*.92);
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)oval((i-(2-j)*.5)*20,-12+j*17,3,4.5,'#ffe18e')
 },s,rot)
}
function investment(){
 const lens=part.k==='lens';
 const r=recipe(),times=lens?lensTiming(r.msgs,r):[];
 let [j]=storySplit(),at=lens?mx(0,times.filter(v=>secs>=v).length-1):j;
 const stages=lens?[[100,'去年收入'],[110,'无项目'],[130,'有项目']]:[[110,'无项目'],[130,'有项目']];
 const reveal=lens?secs>=7.3:secs>=5.2,answer=lens?secs>=11.78:secs>=9.29;
 const finish=stepEase(ph,.62,.75);
 landscape(4,chapterAge*7+104*ph);
 setHeader('项目多带来多少收入？',lens?'去年和明年不是同一时期，先排除自然增长':'两个方案放到同一时期比较','有无对比');
 let x0=lens?198:257,dist=lens?260:327;
 for(let i=0;i<stages.length;i++){
   const [v,label0]=stages[i],x=x0+i*dist;
   let begin=lens?(i===0?0:i===1?3.22:7.09):i===0?1.67:4.98;
   let amt=stepEase(secs,begin,begin+.59),h=v*1.84*amt;
   const tint=lens&&i===0?'#b2ac9d':i===stages.length-1?BLUE:SEA;
   box(x-91,483-h,182,h+12,18,tint);
   capsule(label0,x,525,28,DARK,W,228,24,48);
   if(amt>.78)ftext(v+' 万',x,446-h,36,DARK);
   if(lens&&i===0&&reveal)cross(x,396,69,MELON)
 }
 const area=stages.length-1;
 if(reveal&&secs>(lens?7.8:5.7)){
  let xx=x0+dist*area-130;
  dash(xx-dist,281,xx+238,281,DARK,3,[13,10]);
  let xx1=x0+dist*area+109;trail(xx1,280,xx1,243,1,DARK,6);
 }
 let hx=995-52*sin(finish*PI);
 hero(hx,423,.99,answer?'happy':'think',-1,-.09,'wave');
 let txt=answer?'增量 20 万':reveal?'130 − 110 ＝ ?':'同一年比较';
 capsule(txt,1029,263,31,W,answer?SEA:DARK,342,26,59);
 if(answer)starburst(hx,411,108,finish);
 return true;
}
function pathExample(){
 landscape(0,chapterAge*7,false);
 setHeader('哪条路决定完工日？',part.k==='lens'?'压缩非关键活动，项目工期未必缩短':'活动并行时，汇合要等最晚完成的一条线路','关键路径');
 clip(25,166,1230,405,18,()=>cpm());
 // Run above the network so the traveller never obscures the two path sums.
 const r=stepEase(ph,.015,.86);
 const x=part.k==='story2'?137+634*sin(r*PI):137+1014*r;
 // The gap between the heading and B is 65 design pixels at its narrowest.
 const over=stepEase(x,260,381)*(1-stepEase(x,612,782));
 const y=199-20*over;
 hero(x,y,.47-.138*over,r>.94?'happy':'bright',part.k==='story2'&&r>.5?-1:1,-.04,'jump');
 return true;
}
function meetings(){
 // The detailed channel-count animation is synchronised to the narration.
 landscape(1,chapterAge*7,false);setHeader(part.h,unit.h,'渠道计算');
 clip(25,163,1230,416,23,()=>connectClass());hero(1134,137,.54,'bright',-1,0,'wave');return true
}
function fiber(){
 const r=recipe(),times=lensTiming(r.msgs,r),j=mx(0,times.filter(t=>t<=secs).length-1);
 landscape(5,chapterAge*11);
 setHeader('连通三个点，还是只去另一头？','最小生成树与最短路径的目标不同','图与网络');
 let ps=[[151,484],[433,245],[707,484]];
 for(let i=0;i<3;i++){
  const a=ps[i],b=ps[(i+1)%3],on=j===1?i<2:j>=2?i===2:true;
  trail(...a,...b,1,on?SEA:'#8eb2c9',on?16:9,false);
  capsule((i+2)+' 千米',(a[0]+b[0])/2,(a[1]+b[1])/2,27,on?W:DARK,on?DEEP:W,160,18,48)
 }
 ps.forEach(([x,y],i)=>{disk(x,y,49,W);tower(x,y+25,.48,BLUE);});
 hero(983,393,1.12,j>1?'happy':'think',-1,0,'wave');
 capsule(j===1?'全部连通  ·  5 千米':j>=2?'直接到达  ·  4 千米':'先读目标',985,536,28,W,DARK,378,22,56);
 return true
}
