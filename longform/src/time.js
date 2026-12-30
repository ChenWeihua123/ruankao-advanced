// Draw start and finish edges as distinct events. The bands show relative time only.
function linkTiming(){
 const t=secs,d=128,left=536;
 const wait=stepEase(t,.44,2.17),early=stepEase(t,3.1,6.01),ref=stepEase(t,8.54,9.26);
 const numeric=stepEase(t,12.02,12.42);
 landscape(3,chapterAge*8+109*early+55*ref);
 setHeader('两天以后，还是前一天？',t<8.49?'同一个布线任务，后面接两项工作':t<15.29?'从布线的完成点量到后续工作的开始点':'提前开始要满足施工条件，不能只改数字','提前量与滞后量');
 box(55,170,1170,404,34,'#fffffff2');
 const palette=['#1a84d2','#c7652a',SEA];
 const markTime=(x,text)=>{
   dash(x,243,x,542,'#cfdeed',4,[7,7],0);
   ftext(text,x,211,24,DARK)
 };
 for(let i=-1;i<=2;i++)markTime(left+d*i,['前 1 天','布线完成','后 1 天','后 2 天'][i+1]);
 const bar=(a,b,y,name,col,u=1)=>{
  if(u<.01)return;
  const w=(b-a)*u;
  box(a,y-30,w,60,15,col);
  if(w>128)ftext(name,a+w/2,y,29,W,true,'center',w-22)
 };
 bar(131,left,275,'布线',palette[0],stepEase(t,-.22,.61));
 if(ref>.022)alpha(ref,()=>trail(left,237,left,532,1,DEEP,5,false));
 for(let j=0;j<2;j++){
    const y=394+110*j,r=j?early:wait;
    if(r<.008)continue;
    const x=left+d*(j?-1:2),col=palette[j+1];
    const label=j?'准备资料':'检查';
    const m=clamp(1.87*r);
    const u=clamp(2.28*r-1.28);
    trail(left,306,left,y-45,m,DEEP,6,false);
    trail(left,y-45,x,y-45,m,col,7);
    if(u>.02){
     trail(x,y-45,x,y-27,1,col,5,false);
     bar(x,x+(j?335:194),y,label,col,u)
    }
    const txt=j?(numeric>.48?'FS − 1 天':'可提前一天'):(numeric>.48?'FS ＋ 2 天':'要等两天');
    if(u>.47)local(236,y,()=>capsule(txt,0,0,27,col,j?'#e1f6ef':'#fff0dd',250,20,53),.83+.17*u,0,u)
    if(ref>.04&&r>.9){disk(x,y-45,11,col);disk(x,y-45,5,W)}
 }
 if(ref>.34)capsule('完成 → 开始',760,279,27,DEEP,SKY,298,22,51);
 const hx=1098-35*early,hy=300+151*early;
 hero(hx,hy+6*hover(.67),.87,ref>.41?'bright':'think',-1,.08,'point');
 return true
}
function guardSwap(){
 const t=secs,sf=stepEase(t,8.89,9.48);
 landscape(sf>.5?3:0,chapterAge*8+116*sf);
 setHeader('哪一个动作在前？',sf>.5?'前置活动开始后，后续活动才能结束':'前置活动完成后，后续活动才能开始','紧前关系');
 const second=sf>.5,pass=second?stepEase(t,10.29,11.17):stepEase(t,5.27,6.68);
 let concept=second?'开始到完成  SF':'完成到开始  FS';
 const c1=second?'新保安到岗':'铺地面',c2=second?'老保安离岗':'摆书架';
 const x1=second?666:595;
 const a=second?x1:x1-348,b=second?x1-348:x1;
 box(90,180,1078,393,31,'#fffffff3');
 dash(x1,208,x1,536,'#c0dbe2',5,[11,10],chapterAge*7);
 const begin=second?'开始':'完成',end=second?'完成':'开始';
 const band=(x,y,col,name,enter,tag,start)=>{
    if(enter<.015)return;
    local(x,y,()=>{
       box(0,-40,348,80,18,col);
       ftext(name,174,-2,32,W);
       disk(start?0:348,0,13,W);
       disk(start?0:348,0,8,col);
       ftext(tag,start?67:287,y===267?-68:68,27,col)
    },1,0,enter)
 };
 band(a,267,BLUE,c1,stepEase(t,-.07,.76),begin,second);
 const show=stepEase(t,2.33,3.01);
 band(b,464,SEA,c2,show*(.49+.51*pass),end,!second);
 if(show>.01)trail(x1,315,x1,418,show,pass>.56?SEA:'#a5b4c5',12);
 if(pass>.32)disk(x1,340+63*pass,11,GOLD);
 capsule(pass>.65?concept:'先看哪一端？',second?336:907,277,30,W,pass>.65?DEEP:DARK,373,22,65);
 hero(second?930:307,451-58*(1-pass)+10*hover(.6),1.08,pass>.68?'happy':'think',second?-1:1,-.09,'wave');
 return true
}
// Each slab is one hour. Weekends count as elapsed days but produce no work.
function calendarHours(){
 const t=secs,short=part.k==='lens';
 const hours=short?8:24,daily=short?2:4,total=hours/daily;
 const limit=stepEase(t,short?2.84:2.72,short?3.87:4.52);
 const done=stepEase(t,short?7.02:8.19,short?7.89:10.71);
 const weekend=short?0:stepEase(t,11.58,12.79),extra=short?0:stepEase(t,14.12,15.12);
 landscape(short?1:0,chapterAge*8+113*weekend);
 let title=short?'八个工时，要排几天？':'二十四个工时要留几天？';
 let why=limit<.5?'先确定总工作量，再看每天能做多少':'只除以每天可投入的工时，先数工作日';
 if(weekend>.56){title='六个工作日，哪天做完？';why='假设周一开工，周末休息，最后一天排到下个周一'}
 if(extra>.6){title='两个人来，时间能减半吗？';why='还要看个人效率和工作能否并行'}
 if(short&&t>9.58)why='工作量、资源能力和日历，共同影响持续时间';
 setHeader(title,why,'持续时间');
 const w=short?160:105;
 const begin=short?241:120;
 const count=short?4:6;
 const dayHeight=short?166:209;
 const top=short?288:253;
 box(68,174,1148,399,30,'#ffffffef');
 const sx=short?327:265;
 capsule('总工作量  '+hours+' 小时',sx,218,29,DEEP,'#dff0f9',382,22,55);
 if(limit>.06)local(short?692:648,218,()=>capsule('每天  '+daily+' 小时',0,0,29,SEA,'#d7f4e7',303,22,55),.89+.11*limit,0,limit);
 let cellW=short?141:85;
 if(weekend>.18){
    for(let j=5;j<7;j++){
       const x=begin+j*w,appears=stepEase(weekend,j===5?.418:.91,j===5?.6:1);
       if(appears>.01)alpha(appears,()=>{
         box(x,top+10,cellW,dayHeight,20,'#e4e9ee');
         ftext(j===5?'周六':'周日',x+cellW/2,top+42,24,'#596d85');
         ftext('休',x+cellW/2,top+126,33,'#6b7d90')
       })
    }
 }
 for(let j=0;j<count;j++){
    const progress=clamp(total*done-j);
    const x=begin+j*w+(j===5?2*w*weekend:0),y=top+10;
    box(x,y,cellW,dayHeight,17,j===5&&weekend>.4?'#e1f6ea':'#e3f1fa');
    const label=short||weekend<=.36?'第 '+(j+1)+' 天':['周一','周二','周三','周四','周五','下周一'][j];
    ftext(label,x+cellW/2,y+34,23,DEEP,true,'center',cellW-8);
    for(let k=0;k<daily;k++){
       const prog=clamp(progress*daily-k),h=short?50:36;
       const color=j===5?SEA:BLUE;
       let y0=y+dayHeight-12-(k+1)*h;
       box(x+10,y0,cellW-20,h-6,9,W);
       if(prog>.001)local(x+cellW/2,y0+h/2-3-36*(1-out(prog)),()=>{
          box(-(cellW-20)/2,-(h-6)/2,cellW-20,h-6,9,color);
          ftext('1 h',0,-1,short?23:20,W)
       },.72+.28*pop(prog),0,prog)
    }
 }
 const equation=limit>.57?hours+' ÷ '+daily+' ＝ '+(done>.9?total+' 个工作日':'？'):'每天能用几个小时？';
 const main=extra<.51?equation:t<17?'先别把天数除以二':t<19.68?'每个人的效率一样吗？':'工作能同时做吗？';
 capsule(main,short?558:514,522,31,W,done>.9?SEA:DARK,689,26,58);
 const hx=994+93*weekend,hy=370+10*hover(.53);
 hero(hx-24*extra,hy,extra>.1?.74:1.07,done>.9&&extra<.5?'happy':'think',-1,-.08,'wave');
 if(extra>.06)alpha(extra,()=>local(1134,hy-3,()=>{
    disk(0,-25,28,'#d38c5e');box(-27,5,54,68,19,'#8c75cb');box(-28,-53,57,20,10,DARK);
    disk(-11,-19,3,DARK);disk(7,-19,3,DARK);box(-24,61,15,25,6,DARK);box(8,61,15,25,6,DARK)
 },.88*extra));
 if(short&&t>=12.81)capsule('8 小时 ≠ 8 天',1012,516,28,'#99351c','#ffe6ce',319,19,54);
 if(!short&&weekend>.75&&extra<.6)capsule('跨 8 个日历日',1060,516,25,DARK,GOLD,270,18,50);
 return true
}

// The three-point inputs remain in view. Only the number of copies changes.
function threePoint(){
 const t=secs,rr=stepEase(t,8.14,9.69)*(1-stepEase(t,16.97,17.69)+stepEase(t,20,21.14));
 const shown=stepEase(t,4.89,5.88),next=stepEase(t,12.32,13.31);
 const reduced=stepEase(t,14.85,15.89);
 const weighted=rr>.49;
 landscape(1,chapterAge*9+144*rr);
 const q=t<3.18?'三种工期，怎么合成一个？':t<6.16?'给每个估计同样的分量':t<8.21?'第二个人为什么算出六天？':t<14.82?'把中间的五天算四份':t<17.03?'先看题目要求哪一种':weighted?'一、四、一，共六份':'一、一、一，共三份';
 const note=t<3.18?'乐观、最可能、悲观，单位都是天':t<8.21||(!weighted&&reduced>.2)?'三角分布用简单平均':'贝塔分布估算给最可能值四份权重';
 setHeader(q,note,'三点估算');
 box(73,177,880,298,33,'#fffffff1');
 const x=164,y=323;
 const colors=[BLUE,SEA,'#c85a34'];
 const cells=[
 [x,2,0,0],[448-117*rr,5,1,.79],[806,14,2,2.11],
 [448-12*rr,5,1,8.39],[448+93*rr,5,1,8.83],[448+198*rr,5,1,9.18]
 ];
 for(let k=0;k<3;k++){
   ftext(['乐观','最可能','悲观'][k],[164,448+41*rr,806][k],226,30,colors[k]);
 }
 for(let i=5;i>=0;i--){
   const [xx,v,k,s]=cells[i],u=stepEase(t,s-.15,s+.41)*(i>2?rr:1);
   if(u<.01)continue;
   const hop=(i>=3?-72:45)*sin(PI*u);
   local(xx,y+hop,()=>{
     box(-47,-52,94,108,22,colors[k]);ftext(v,0,-1,47,W)
   },.79+.21*pop(u),0,u)
 }
 let answer=weighted?(next>.72?'(2 ＋ 4 × 5 ＋ 14) ÷ 6 ＝ 6 天':'2 ＋ 4 × 5 ＋ 14 ＝ ？'):(shown>.78?'(2 ＋ 5 ＋ 14) ÷ 3 ＝ 7 天':'2 ＋ 5 ＋ 14 ＝ ？');
 if(t>=12.36&&t<14.82)answer='36 ÷ 6 ＝ 6 天';
 if(t<3.19)answer='单位为天';
 ftext('1 份',164,421,27,BLUE);
 ftext(weighted?'4 份':'1 份',448+41*rr,421,27,SEA);
 ftext('1 份',806,421,27,colors[2]);
 capsule(answer,514,534,34,W,weighted?SEA:DEEP,863,27,65);
 hero(1090,316-39*rr+11*hover(.39),1.02,t>6.12&&t<9?'surprise':t>11?'happy':'think',-1,-.08,'wave');
 if(t>3.14){
    const a=weighted?'贝塔分布':'三角分布';
    capsule(a,1091,456,27,DEEP,W,237,20,51);
    if(t>=14.84)capsule('相差 1 天',1091,535,27,DARK,GOLD,252,20,55);
    else if(t>=6.14&&t<8.18)capsule('6 天？',1091,531,27,DARK,GOLD,252,20,55)
 }
 return true
}
