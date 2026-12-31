
// Each badge is one post. Two leave and one arrives before the gap is counted.
function peopleForecast(){
 const t=secs,show=stepEase(t,3.17,4.73),team=stepEase(t,4.76,6.58),outward=stepEase(t,10.71,12.35);
 const inward=stepEase(t,12.46,13.67),done=stepEase(t,14.9,16.04),choices=stepEase(t,17.68,18.26);
 landscape(1,chapterAge*9+110*inward);
 setHeader(choices>.5?'补齐两人的缺口，先看哪些渠道？':'有十一个人，补一个就够吗？',choices>.5?'先盘点内部培养与调配的可行性，再安排外部招聘':'要把调出和调入都算进下季度能用的人手','人力规划');
 if(choices<1)local(-120*choices,0,()=>{
    box(58,173,857,395,27,W);
    const eq='7 200 件'+(t>3.17?' ÷ 600 件/人 ＝ '+(show>.71?'12 人':'？'):'');
    capsule(eq,486,226,30,W,DEEP,780,19,61);
    for(let i=0;i<12;i++){
      const x=169+127*(i%6),y=338+114*Math.floor(i/6);
      box(x-51,y-52,102,105,20,'#e1edf6');
      const arrive=clamp(team*11-i);
      if(i<11){
         const leave=i===9||i===10?outward:0;
         if(arrive>.02&&leave<1)local(x+194*leave,y+44-15*sin(PI*leave),()=>face(0,0,.407,i%6,1,leave>0?'walk':'idle'),.83+.17*pop(arrive),0,arrive*(1-leave))
      }
      if(i===9&&inward>.01)local(x+188*(1-inward),y+44,()=>face(0,0,.412,4,-1,inward<1?'walk':'wave'),1,0,inward);
      if(i>=10&&done>.11)local(x,y,()=>{disk(0,0,31,GOLD);ftext('？',0,0,34,DARK)},.78+.22*pop(done),0,done)
    }
    const flow=t<4.61?'先算一共需要多少人':t<10.83?'现有 11 人':t<12.49?'调走 2 人':t<14.11?'调入 1 人':'预计可用  11 − 2 ＋ 1 ＝ 10 人';
    ftext(flow,483,533,27,DEEP);
 },1,0,1-choices);
 if(choices>.01)local(89*(1-choices),0,()=>{
    for(let i=0;i<3;i++){
      const x=199+302*i,u=stepEase(t,[17.98,20.34,22.51][i],[18.76,21.48,23.53][i]);
      local(x,362,()=>{
        box(-136,-143,272,286,24,W);
        if(!i){bookicon(-52,-45,.77,SEA,-.13);face(39,26,.61,5,-1,'wave')}
        else if(i===1){face(-55,28,.61,1,1,'walk');trail(-2,-39,86,-39,1,SEA,11)}
        else {face(-51,25,.57,2,1,'wave');face(47,25,.57,3,-1)}
        capsule(['内部培养','部门调配','外部招聘'][i],0,83,27,W,i===2?BLUE:SEA,231,16,54);
      },.93+.07*pop(u),0,.18+.82*u)
    }
 },1,0,choices);
 hero(1084,324+7*hover(.68),1.09,done>.66?'bright':outward>.51?'surprise':'think',-1,-.08,'wave');
 capsule(choices>.55?'先内部，后外部':done>.5?'12 − 10 ＝ 2 人':'还差几人？',1083,500,28,DARK,GOLD,298,16,58);
 return true
}

function hireRates(){
 const t=secs,lens=part.k==='lens',toggle=stepEase(t,lens?8.63:13.04,lens?9.43:13.87);
 const calc=stepEase(t,lens?3.87:8.42,lens?4.39:9.07);
 const other=lens?0:stepEase(t,18.65,19.45),switch2=stepEase(t,23.42,24.29);
 const first=other>.5?switch2<.5:toggle<.5;
 const goal=lens?first?'录用占应聘的比例':'到岗占录用的比例':first?'招聘成功率':'招聘达成率';
 const values=lens?[100,10,8]:other>.46?['面试人数','计划人数',8]:[30,12,9];
 const labels=lens?['应聘','录用','实际到岗']:['参加面试','招聘计划','实际到岗'];
 const x=[208,502,795],beg=lens?[.07,1.41,2.76]:[.97,.04,2.19];
 const numerator=lens&&first?1:2,denom=first?0:1;
 const progress=stepEase(t,lens?first?5.65:10.84:other>.41?first?20.32:24.08:first?10.23:14.56,lens?first?7.56:12.3:other>.41?first?21.8:25.67:first?11.95:16.21);
 landscape(0,chapterAge*8+110*(toggle+other));
 setHeader(other>.51?'再试一次，换成八人到岗':lens?'三个人数，两种比例':'招到九个人，算三成还是四分之三？',calc>.53?'题目问“占谁的比例”，就把谁放在分母的位置':'先看清应聘、面试、录用、到岗和计划各指什么','招聘指标');
 for(let j=0;j<3;j++){
   const u=stepEase(t,beg[j],beg[j]+.84),active=(j===numerator||j===denom)&&calc>.47;
   const c=j===numerator?SEA:DEEP,muted=!active&&calc>.57;
   local(x[j],296,()=>{
       box(-136,-113,272,226,26,W);
       ftext(labels[j],0,-74,26,muted?STEEL:DARK);
       for(let i=0;i<3;i++){
          let r=i===1?1:.85;
          face((i-1)*62,30,.316*r,j*2+i,i===2?-1:1,'idle')
       }
       const qty=typeof values[j]==='number'?values[j]+' 人':'？';
       capsule(qty,0,71,29,W,muted?'#839bb0':j===numerator?SEA:BLUE,221,19,58)
   },.88+.12*pop(u),0,(.14+.86*u)*(muted?.68:1));
   if(active)trail(x[j],411,x[j],456,1,c,10)
 }
 const q=v=>typeof v==='number'?String(v):v;
 const fraction=q(values[numerator])+' ÷ '+q(values[denom]);
 if(calc>.36){
    const ans=other>.5?'':progress<.48?' ＝ ？':' ＝ '+(lens?first?'10%':'80%':first?'30%':'75%');
    capsule(goal+'   '+fraction+ans,497,511,31,W,DEEP,838,21,70)
 }else if(!lens&&t>3.04)capsule(t>5.56?'30%  还是  75% ？':'只有 30% ？',499,507,33,W,DEEP,706,20,64);
 hero(1087,309+8*hover(.57),1.05,progress>.57&&other<.4?'happy':'think',-1,-.085,'wave');
 capsule(calc>.5?'分母用'+(lens?first?'应聘数':'录用数':first?'面试数':'计划数'):'先看题目问什么',1084,483,27,DARK,GOLD,288,14,57);
 return true
}

// A book leaves the shelf at once, but the reader has to wait for the car.
function handoffDelay(){
 const t=secs,pick=stepEase(t,.31,2.76),stop=stepEase(t,3.12,4.52),hv=stepEase(t,7.36,8.27);
 const ride=stepEase(t,9.39,11.89),read=stepEase(t,11.95,13.42),demo=stepEase(t,14.63,15.23);
 landscape(4,chapterAge*9+132*ride);
 setHeader(demo>.47?'三个人各忙十分钟，多久能交付？':'找书只花两分钟，为何第二天才拿到？','算端到端用时，要把办理、等待、运输和交接都算进去','业务流程');
 if(demo<1)local(-192*demo,0,()=>{
    const x=544+281*ride;
    box(0,514,1280,53,3,'#95b1c2');dash(0,550,1280,550,W,6,[66,44],-232*ride);
    box(67,283,246,229,17,'#986746');box(80,296,220,201,7,'#f2d5ab');
    for(let i=0;i<2;i++){
       for(let j=0;j<4;j++)if(!(i===0&&j===3))bookicon(111+53*j,348+93*i,.546,j%2?SEA:BLUE);
       box(77,381+92*i,226,13,3,'#b6814f')
    }
    truck(x,516,1.02,BLUE,ride>.01&&ride<1?1:0);
    face(1042,515,.84,2,-1,read>.24?'wave':'idle');
    const xbook=270+pick*(x-62-270)+(1000-x+62)*read;
    const ybook=350+52*pick-137*sin(PI*pick)-58*read-68*sin(PI*read);
    bookicon(xbook,ybook,.61+.21*read,'#ba4934',-.2*sin(PI*(pick+read)));
    capsule(pick>.74?'拣书 2 分钟':'找到书',189,223,27,W,BLUE,254,15,53);
    if(stop>.21){
       capsule(ride>.82?'次日交付':hv>.44?'等晚班车':'时间去哪了？',903,237,29,W,ride>.81?SEA:DEEP,278,19,58);
       clock(504,238,62,t*.28,W,DEEP);
       ftext(ride>.6?'运输':'等待',637,238,28,DARK)
    }
 },1,0,1-demo);
 if(demo>.01)local(126*(1-demo),0,()=>{
    const delay=stepEase(t,17.15,18.73),xs=[162,387+316*delay,604+316*delay];
    for(let j=0;j<3;j++){
       const x=xs[j];
       face(x,416,.77,j+1,1,'idle');
       capsule('10 分钟',x,473,25,W,BLUE,169,14,51);
       if(j>0)trail(xs[j-1]+71,337,x-69,337,1,delay>.5&&j===1?GOLD:SEA,11)
    }
    if(delay>.49){
       clock(427,310,66,t*.32,W,DARK);
       capsule('交接等待 2 天',432,431,28,W,'#a24230',317,15,54)
    }
    const total=t<17.53?'办理时间合计 30 分钟':'仅计这些环节，合计 2 天 30 分钟';
    capsule(total,547,212,29,W,DEEP,804,19,57)
 },1,0,demo);
 hero(1161,277+146*demo+6*hover(.72),.91,read>.51&&demo<.47?'happy':'think',-1,-.07,'wave');
 return true
}

// The surface of three sample sheets changes visibly as the pupil tries each one.
// The later motor is a new example and uses motion lines in place of diegetic sound.
function workshopKnowledge(){
 const t=secs,lens=part.k==='lens';
 const hand=lens?0:stepEase(t,8.65,9.43),guide=lens?1:stepEase(t,13.27,14.91);
 const turn=stepEase(t,lens?5.94:19.1,lens?6.61:19.86);
 const tryIt=stepEase(t,lens?9.26:22.44,lens?10.47:23.65);
 const showCase=turn>.46;
 landscape(4,chapterAge*9+119*(hand+turn));
 const title=showCase?'听出异常，也能写进说明书吗？':lens?'拧到多紧，可以去哪里查？':'“刚刚好”到底有多湿？';
 const sub=showCase?'难以说清的判断，要在师傅示范下反复练习':lens?'能用文字或图表记录、传递的是显性知识':'先比较实物，再把能说清的判断依据整理出来';
 setHeader(title,sub,'知识管理');
 const pupil=837+71*turn,master=189;
 face(master,525,1.15,1,1,'wave',t<3||showCase&&tryIt<.52);
 face(pupil,525,1.04,2,-1,hand>.52||tryIt>.61?'wave':'idle',t>12.88&&t<16.43);
 capsule('师傅',master,218,27,W,DEEP,146,20,55);
 capsule('学员',pupil,218,27,W,BLUE,146,20,55);
 if(!showCase){
    if(!lens){
       const cue=stepEase(t,2.84,3.67);
       if(hand<1)local(516-128*hand,341,()=>{
          bookicon(13,-11,1.5,BLUE,.09);
          capsule(cue>.54?'多湿算合适？':'“刚刚好”',2,129,29,W,DEEP,343,18,57)
       },1,0,1-hand);
       if(hand>.02)local(0,46*(1-hand),()=>{
          for(let i=0;i<3;i++){
             const x=371+145*i;
             const u=stepEase(t,9.13+i*1.01,9.92+i*1.01),point=u*(1-stepEase(t,10.22+i,10.98+i));
             local(x,378-25*point,()=>{
                 box(-56,-78,112,157,9,'#e3cda4');box(-56,-85,112,155,9,'#fffef8');
                 box(-48,60-39*i,96,9+39*i,5,['#bde4f3','#74cbee','#369ddd'][i]);
                 for(let j=0;j<=i;j++)disk(18*(2*j-i),-51,8,BLUE);
                 if(u>.29)capsule(['偏干','适中','偏湿'][i],0,121,25,W,i===1?SEA:DEEP,131,16,49)
             },.93+.07*pop(u))
          }
          if(guide>.2)capsule('标注样张，整理图例',516,220,27,W,SEA,387,19,54)
       },1,0,hand)
    }else{
       box(315,205,397,333,28,W);
       ftext('安装说明',514,259,31,DEEP);
       box(393,328,164,45,11,'#668ead');box(374,306,47,90,7,DEEP);
       for(let j=0;j<6;j++)line(449+18*j,368,461+18*j,333,'#c7e4eb',7);
       trail(623,398,623,301,1,SEA,10);
       capsule(t>2.89?'显性知识':'查紧固要求',511,475,31,W,BLUE,331,20,56)
    }
 }else{
    const cx=534,cy=357;
    box(304,272,447,183,31,'#356487');box(335,291,251,143,18,'#dceaf1');
    const a=cx-72+6*sin(t*19),b=cy+3*sin(t*21);
    disk(a,b,64,DEEP);
    for(let j=0;j<4;j++)local(a,b,()=>oval(0,-30,18,29,'#8cd1e5'),1,4.7*t+PI*j/2);
    disk(a,b,16,GOLD);
    for(let j=0;j<5;j++)box(608+24*j,357-26-17*cos(t*9+j),11,52+34*cos(t*9+j),6,'#ffce60');
    for(let i=0;i<3;i++){
       const u=wrapN(.64*t+.3*i,1);
       const c=tryIt>.5?1:-1;
       alpha(1-u,()=>arc(526+211*c,346,29+52*u,c===1?-.35:.65,c===1?.35:1.35,BLUE,7))
    }
    capsule(tryIt>.6?'跟着听，试着判断':'听声音，找异常',528,505,28,W,SEA,426,16,56)
 }
 hero(1100,333+9*hover(.61),1.02,tryIt>.53||guide>.66&&!showCase?'happy':'think',-1,-.065,'wave');
 capsule(showCase?'隐性知识':lens?'可以查阅':guide>.61?'经验外化':'跟着示范做',1100,491,28,DARK,GOLD,260,17,56);
 return true
}
