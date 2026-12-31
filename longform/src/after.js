// Evidence in a project card, original practice exams, two other qualifications and the payoff.
function fpProjectCard(){
 const t=secs,n=stepEase(t,1.39,3.78),cover=stepEase(t,10.55,11.48),seal=stepEase(t,13.76,14.67);
 fpWorld(1,1.52);
 fpTitle('论文工坊','先找自己做过的决策，再想证据放在哪一段','我的项目卡');
 if(n<1)local(-1210*n,0,()=>{
  fpLibraryIcon(810,411,1.57);face(402,506,1.07,4,1,'think');fpCoin(570,347,1.17,'talk',-1);
  fpLabel('如果是你的项目呢？',545,210,34,fi.deep,W,578,41)
 });
 if(n>0)local(1197*(1-n),0,()=>{
   fpPaper(626,378,891,402,-.015,()=>{
    fpWords('我的项目卡',-361,-141,38,fi.deep,303,'left');fpLabel('示例',-71,-139,25,fi.light,fi.blue2,173);
    let list=[['约束','开馆时间已经确定'],['决定','安排夜班联调演练'],['结果','发现两处排班遗漏'],['证据','演练纪要与值班表']];
    for(let j=0;j<4;j++){
     let y=-64+67*j,k=stepEase(t,6.13+j*.84,6.96+j*.85);
     fpLabel(list[j][0],-301,y,28,j<2?fi.blue:fi.green,W,155,29);
     box(-196,y+29,352,3,1,fi.grey);
     if(k>.01)clip(-202,y-29,k*350,57,1,()=>fpWords(list[j][1],-193,y,31,DARK,367,'left'));
     if(k>.04&&k<.98)fpMarker(-191+280*k,y+16+4*sin(23*k),.64,.76,fi.blue)
    }
    box(206,-106,196,202,25,fi.light);
    fpWords('客户信息',304,-52,28,fi.quiet,167);
    fpWords('同事信息',304,34,28,fi.quiet,167);
    for(let i=0;i<2;i++)box(222,-77+i*86,163*cover,49,18,fi.blue2);
    if(cover>.86)local(308,145,()=>fpLabel('已脱敏',0,0,28,fi.green,W,195),bounce(t,11.28,12));
    if(seal>.12)local(321,-145,()=>{disk(0,0,42,fi.teal);tick(0,0,46)},bounce(t,13.86,14.68))
   });
   hero(133,482,1,'bright',1,.03,'wave');
   fpCoin(1147,456-249*cover-60*sin(PI*cover),.95,seal>.8?'happy':'think',-1,0,0,'float');
   fpBurst(941,216,98,ramp(t,14.1,15.2))
 })
}
function fpDraft(){
 const t=secs,p=stepEase(t,4.6,5.45),pen=stepEase(t,7.23,8.74),reveal=stepEase(t,10.03,11.22);
 let detail=stepEase(t,12.19,14.44);
 fpWorld(4,1.22);
 fpTitle('跟着批注读范文','把“我做了什么”写成读者看得见的动作','批注范文');
 fpPaper(490,371,682,409,-.019,()=>{
   fpLabel('沟通管理  ·  练笔示例',-73,-143,29,fi.light,fi.blue2,461,32);
   for(let i=0;i<3;i++)box(-259,-4+i*80,536,5,2,fi.grey);
   fpWords('我加强了沟通。',-257,-57,39,fi.quiet,480,'left');
   if(p>.2)trail(-259,-43,31,-63,pen,fi.red,8,false);
   if(t>6.48&&t<9.14)fpMarker(-257+292*pen,-41-19*pen,1.04,.64,fi.red);
   if(reveal>0)clip(-268,4,reveal*569,77,2,()=>fpWords('上线前，我安排夜班演练，',-261,37,40,fi.deep,560,'left'));
   if(detail>0)clip(-268,86,detail*569,78,2,()=>fpWords('发现值班表漏了两个人。',-261,117,40,fi.green,560,'left'));
 });
 const open=stepEase(t,2.02,3.73);
 if(open>.03)local(1023,290,()=>{
   fpCard(0,0,323,159,28,'#fff1bd');
   poly([-145,-3,-192,13,-139,37],'#fff1bd');
   fpWords('对照题目',0,-34,28,DARK,254);
   fpWords(detail>.91?'有动作，有证据':'哪个场景？做了什么？',0,30,29,fi.blue2,295)
 },.92+.08*open,.012,open);
 if(reveal>.35){
   for(let i=0;i<2;i++){
    const a=stepEase(t,12.66+i*.92,13.4+i*.93);
    local(967+i*105,552,()=>face(0,0,.59,1+i,-1,'wave'),a);
   }
 }
 fpCoin(898-33*reveal,499+10*sin(2*t),.92,detail>.82?'happy':'think',-1,-.12,0,'float');
 hero(113,492,.92,'bright',1,.08,'point')
}
function fpWhole(){
 const t=secs,reveal=stepEase(t,3.67,6.29),move=pathEase(t,7.35,8.53),answers=stepEase(t,11.79,13.36);
 fpWorld(3,1.32);
 fpTitle('整卷训练','高项专题 · 6 套三科原创模拟卷','模拟考试');
 if(move<1)local(-1261*move,0,()=>{
   const f=round(5*reveal);
   for(let j=0;j<6;j++){
     const x=220+168*j,y=397+26*sin(j*1.13+.7*t*.55);
     const a=stepEase(t,2.91+.48*j,3.67+.48*j);
     local(x,500-mix(0,500-y,a),()=>{
      fpCard(0,0,140,200,19,W,7);
      fpWords('模拟卷',0,-48,27,fi.quiet,124);
      fpWords('0'+(j+1),0,9,53,fi.blue,112);
      for(let k=0;k<2;k++)box(-39,53+17*k,k===0?78:45,8,4,fi.grey)
     },.9+.1*a,-.13+.04*j,.42+.58*a);
   }
   fpCoin(216+836*reveal,227-28*abs(sin(reveal*5*PI)),.62,'happy',1,.09,0,'leap');
   hero(98,474,.87,'bright',1,.023,'wave')
 });
 if(move>0)local(1290*(1-move),0,()=>{
  for(let i=0;i<3;i++){
    let x=268+i*371,y=368+28*sin(t*1.52+i)*.3;
    let c=[fi.blue,fi.teal,fi.lav][i],s=stepEase(t,8.4+i*1.2,9.26+i*1.2);
    if(i)trail(x-227,y,x-155,y,s,fi.blue2,10,true);
    local(x,y,()=>{
     fpCard(0,0,282,253,26,W,8);
     fpLabel(['选择','案例','论文'][i],0,-90,29,c,W,231,43);
     for(let j=0;j<3;j++){
       if(!i){disk(-78,-20+j*33,10,j===1?fi.blue:fi.grey)}
       box(!i?-54:-88,-27+j*33,j===2?102:i?168:140,13,6,fi.grey)
     }
     if(answers>.15)fpWords(['核对答案','对照要点','逐项自查'][i],0,91,29,c,229);
     if(t>14.2+i*.77)tick(92,-79,31,fi.green);
    },.91+.09*s,0,.48+.52*s);
  }
  fpCoin(161+886*stepEase(t,11.78,16.61),539-11*sin(TAU*stepEase(t,11.78,16.61)),.72,'bright',1,.075,0,'run');
  if(t>15.6)fpLabel('漏掉的那一步，单独再练',587,557,29,fi.deep,W,498,26)
 })
}
function fpLastSeat(){
 const t=secs,a=stepEase(t,3.24,5.44),first=stepEase(t,6.36,7.85),second=stepEase(t,7.19,8.71),commit=stepEase(t,10.61,11.8),outcome=stepEase(t,12.34,13.91);
 fpWorld(0,1.34);
 fpTitle('最后一个座位只能占一次','按本题规则，拿到行锁后还要重新检查','架构 · 读图填空');
 fpCard(647,369,933,411,34,W,7);
 const names=['会话 A','座位库','会话 B'],color=[fi.blue,fi.green,fi.lav];
 for(let i=0;i<3;i++){
   let x=300+346*i;
   dash(x,242,x,530,'#abbed2',4,[9,11]);
   fpLabel(names[i],x,220,30,color[i],W,204,28)
 }
 if(a>.03){
   for(let i=0;i<2;i++){
    const p=stepEase(t,3.35+i*.45,4.69+i*.45);
    trail(646,291,300+692*i,291,p,color[1],8);
    fpLabel('可售',469+i*342,286,23,fi.mint,fi.green,116)
   }
 }
 if(first>.02){
  trail(300,365,645,365,first,fi.blue,9);
  if(first>.59)fpLabel('A 占用 1 行',465,358,26,fi.light,fi.blue2,218)
 }
 if(second>.02){
   trail(991,409,656,409,second,fi.lav,9);
   if(second>.44)fpLabel(commit<.81?'B 等待行锁':'B 复查条件',818,403,26,fi.lemon,fi.deep,235)
 }
 if(first>.75)keyhole(646,343,.62,fi.gold,commit>.68);
 if(commit>.18){
  fpLabel('提交 · 已占',474,488,26,fi.blue2,W,224,27);
  if(outcome>.09)local(828,501,()=>{
    fpLabel('0 行 · 请重新选座',0,0,27,fi.red,W,314,26)
  },bounce(t,12.47,13.1))
 }
 face(110,529,.78,0,1,'think');face(1173,525,.8,1,-1,second>.81?'think':'idle');
 fpCoin(661-356*first,498-89*first-25*sin(PI*first),.74,first>.56?'happy':'bright',-1,-.08,0,'leap');
}
function fpBorrowFlow(){
 const t=secs,split=stepEase(t,5.01,6.38),miss=stepEase(t,6.16,7.17),restore=stepEase(t,10.08,11.66);
 const spanX=146*split;
 fpWorld(1,1.59);
 fpTitle('分层后丢了哪条流？','向系统送入的审批意见，子图也要接住','分析 · 读图填空');
 fpCard(632,372,641,349,39,'#f9ffff',9);
 for(let j of [-1,1]){
  let x=632+478*j;
  face(x,449,.81,j>0?1:2,-j,'point');
  fpLabel(j>0?'管理员':'学生',x,512,29,fi.deep,W,212,33)
 }
 const arr=[['借用申请',-1,true],['借用结果',-1,false],['待审清单',1,false],['审批意见',1,true]];
 const left=632-spanX-92,right=632+spanX+92;
 for(let i=0;i<4;i++){
   const [txt,side,inward]=arr[i];
   let py=324+109*(i%2),x1=side<0?219:1041,x2=side<0?left:right;
   let show=stepEase(t,1.14+i*.59,2.6+i*.58),paint=i===3?show*(1-miss+restore):show;
   let c=inward?fi.blue:fi.teal;
   if(i===3&&miss>.4&&restore<.4)dash(x1,py,x2,py,'#df8471',8,[14,15]);
   trail(inward?x1:x2,py,inward?x2:x1,py,paint,c,10);
   if(show>.04)local(side<0?305:960,py-36,()=>{
      fpLabel((i===3&&miss>.5&&restore<.6)?'？':txt,0,0,25,paint<.4?fi.lemon:W,paint<.4?fi.red:fi.deep,174,19);
   },.8+.2*show,0,show)
 }
 if(split<.55)fpLabel('器材借用',632,379,32,fi.blue2,W,253,25);
 else {
   for(let i=0;i<2;i++){
    const x=632+spanX*(2*i-1);
    fpLabel(i?'审批':'登记',x,378,31,fi.blue2,W,170,35)
   }
   database(632,440,.51,fi.teal);
   trail(500,406,594,439,split,fi.teal,7);trail(669,438,762,406,split,fi.teal,7);
   fpWords('申请库',632,503,24,fi.green,145)
 }
 const xx=729+232*miss-229*restore;
 fpCoin(xx,207,.69,miss>.48&&restore<.47?'gasp':'happy',-1,-.04,0,'float');
 if(restore>.01)fpBurst(951,417,94,ramp(t,10.62,11.68));
 if(t>7.37)hero(98,201,.73,'think',1,-.05,'point')
}
