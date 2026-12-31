
// Configuration examples use two separate clocks: the approved baseline and a
// proposal. The proposed time never silently becomes the approved time.
function changeClock(){
 const t=secs;
 const start=stepEase(t,.72,2.14),links=stepEase(t,7.74,8.62),more=stepEase(t,10.16,10.98),role=stepEase(t,18.87,19.74);
 landscape(0,chapterAge*10+121*links+76*role);
 setHeader(t<7.86?'开门提前一小时，只用改一个字？':'还会影响哪些安排？',t<7.86?'对照已批准的基准，区分当前规定和修改建议':'先查营业时间、设备准备和值班安排，再决定是否变更','变更控制');
 const draw=(x,j)=>{
    const u=j?start:0;
    const c=j?'#af462d':DEEP;
    box(x-158,180,316,373,29,W);
    capsule(j?'变更建议':'已批准基准',x,222,26,W,c,258,18,52);
    disk(x,376,106,'#d9e8f4');disk(x,376,94,W);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      disk(x+82*cos(a),376+82*sin(a),i%3===0?5.2:3,DARK)
    }
    const h=PI-u*PI/6;
    line(x,376,x,307,BLUE,8);
    line(x,376,x+56*cos(h),376+56*sin(h),c,11);disk(x,376,8,c);
    ftext(j&&u>.5?'08:00':'09:00',x,518,32,c)
 };
 draw(232,0);draw(613,1);
 if(start>.04)trail(397,363,449,363,start,DEEP,10);
 hero(1013,288-36*links+8*hover(.62),.95,t<10.45?'surprise':'think',-1,-.08,'point');
 const arr=role>.41?['谁提出？','谁评估？','谁批准？']:['设备提前开机','值班人员到岗','按程序决定'];
 if(links>.05){
    for(let i=0;i<3;i++){
       const q=role>.51?stepEase(t,19+i*.61,19.51+i*.61):[links,stepEase(t,8.91,9.61),stepEase(t,12.18,13.39)][i];
       if(q>.09)local(1016,361+80*i,()=>capsule(arr[i],0,0,28,i===2?W:DARK,i===2?SEA:W,340,19,56),.86+.14*pop(q),0,q)
    }
 }else capsule('真的只要一分钟？',1009,468,29,W,'#ae452d',380,21,57);
 return true
}
function rollback(){
 const t=secs,lens=part.k==='lens';
 const bad=stepEase(t,.18,3.4),examine=stepEase(t,lens?4.24:3.8,lens?5.1:4.65);
 const start=stepEase(t,lens?7.2:8.82,lens?8.04:9.48);
 const restore=stepEase(t,lens?10.74:11.72,lens?12.11:13.57);
 const checked=stepEase(t,lens?13.97:15.44,lens?15.25:16.93);
 landscape(3,chapterAge*8+96*restore+41*checked);
 const name=examine>.51?'何时回退，谁来决定？':lens?'十笔交易，三笔失败':'上线后，读者刷不开门';
 const note=t<(lens?7.32:8.86)?'先找上线前约定的回退规则，不能只凭当前印象':'由授权负责人判断，按预案恢复已知可用版本，再核对数据';
 setHeader(name,note,'版本回退');
 if(start<.51){
   box(66,188,814,377,29,'#ffffffee');
   if(lens){
     for(let i=0;i<10;i++){
       const x=167+(i%5)*150,y=296+149*Math.floor(i/5);
       const issue=[2,5,9].includes(i),u=clamp(bad*10-i);
       disk(x,y,55,'#dae8f2');
       if(u>.04)local(x,y,()=>{
         disk(0,0,54,issue?RED:SEA);
         if(issue)cross(0,0,50,W);
         else tick(0,0,53,W)
       },.72+.28*pop(u),0,u)
     }
   }else{
     box(389,224,180,300,16,DEEP);box(412,251,134,271,9,'#b0d7e9');
     box(417,257,119,252,6,'#e0f4f9');box(425,365,28,17,8,BLUE);
     for(let i=0;i<3;i++)face(141+83*i+35*bad,493,.71,(4-i)%6,1,i===2?'hold':'idle');
     const code=bad>.55?'未通过':'读取中';
     capsule(code,716,345,29,W,bad>.54?'#b04733':DEEP,281,19,59);
     if(bad>.57)cross(479,359,72,RED)
   }
   hero(1062,329+12*hover(.42),1.13,'surprise',-1,-.07,'point');
   capsule(examine>.52?'按什么标准判断？':'新版本运行中',1054,501,26,DARK,GOLD,366,18,54)
 }else{
   const xA=234,xB=904;
   const note0=lens?'交易不能丢':'先核对版本';
   box(60,183,1156,374,27,'#fffffff5');
   ftext('已验证版本',xA,229,30,SEA);
   ftext('出现异常的版本',xB,229,30,'#b64630');
   for(let i=0;i<2;i++){
     const x=i?xB:xA;
     const c=i?'#b34a32':SEA;
     box(x-112,335,224,92,18,c);
     ftext(i?'v2.0':'v1.0',x,380,34,W)
   }
   trail(xB-127,381,xA+127,381,1,DEEP,11);
   const center=xB-139-(xB-xA-278)*restore;
   hero(center,332-44*sin(restore*PI),.66,restore>.93?'bright':'think',-1,.064,'jump');
   capsule(restore>.81?'已恢复到 v1.0':'授权决定后执行',566,219,25,W,DEEP,365,17,50);
   const message=checked>.31?(lens?'核对新旧交易，请指定人员验收':'复查门禁通行与业务记录'):restore>.68?note0:'确认条件、决策人和目标版本';
   capsule(message,634,496,29,W,checked>.22?SEA:DEEP,865,20,55);
   if(checked>.72){disk(1115,381,37,SEA);tick(1115,381,45,W)}
 }
 return true
}
function pilotWords(){
 const t=secs,lens=part.k==='lens';
 const pilot=stepEase(t,3.85,4.94),conditions=stepEase(t,7.02,8.11);
 const warning=stepEase(t,14.66,15.19),last=stepEase(t,19.04,19.72);
 landscape(1,chapterAge*7+93*conditions+53*last);
 const name=lens?'同一个词，动词还是名词？':last>.57?'变更到了哪一步？':'同意试点，能立刻全面上线吗？';
 setHeader(name,lens?'先看冠词，再看后面有没有动作的对象':'看批准对象和附加条件，不能把试点扩大成全面发布','英文阅读');
 if(!lens&&last<.58){
   box(54,177,900,401,34,'#fffffff3');
   ftext('The board approved the pilot',502,253,42,DARK,true,'center',813);
   ftext('subject to a privacy review.',502,322,42,DARK,true,'center',812);
   if(pilot>.12)capsule('批准对象   the pilot   试点',502,406,27,W,BLUE,763,20,51);
   if(conditions>.2)capsule('附加条件   subject to   须经过隐私审查',502,492,27,W,SEA,797,20,51);
   hero(1101,293+9*hover(.48),1.08,warning>.54?'surprise':'think',-1,-.079,'point');
   if(warning>.41){
     cross(1108,441,42,RED);
     capsule('立即全量发布',1113,521,25,W,'#b8422e',255,17,52)
   }
 }else if(!lens){
   const english=['submit','approve','implement'],meaning=['提交','批准','实施'];
   for(let i=0;i<3;i++){
      const x=226+i*414,u=stepEase(t,19.03+i*.84,19.58+i*.84);
      local(x,367,()=>{
        box(-146,-93,292,195,28,W);
        ftext(english[i],0,-30,34,DEEP);ftext(meaning[i],0,38,34,DARK)
      },.86+.14*pop(u),0,.18+.82*u);
      if(i)trail(x-253,368,x-158,368,u,SEA,10)
   }
   hero(213+826*stepEase(t,19.15,22.05),538,.55,'bright',1,.02,'wave')
 }else{
   const noun=stepEase(t,4.97,5.73);
   for(let i=0;i<2;i++){
      const y=272+183*i;
      if(i&&!noun)continue;
      alpha(i?noun:1,()=>{
        box(68,y-80,836,158,30,W);
        ftext(i?'an estimate':'estimate costs',297,y,38,DEEP,true,'center',385);
        trail(505,y,591,y,1,SEA,9);
        ftext(i?'一份估算结果':'估算成本',739,y,29,DARK,true,'center',274)
      })
   }
   hero(1070,331+15*hover(.76),1.16,'bright',-1,-.092,'point');
   capsule(noun>.61?'名词':'动词',1071,505,29,W,SEA,245,21,53)
 }
 return true
}
