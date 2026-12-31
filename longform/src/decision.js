// Time values share a fixed horizontal axis. The moving amber token always holds
// the amount at its current date, never an undiscounted sum of future receipts.
function compareDates(){
 const t=secs,short=part.k==='lens',pivot=short?0:stepEase(t,18.13,18.88);
 const rate=short?'10%':'5%';
 const move=stepEase(t,short?7.47:8.88,short?10.18:14.42);
 const back=stepEase(t,short?11.28:6.34,short?14.83:8.79);
 const found=stepEase(t,short?14.53:14.97,short?15.52:16.06);
 const one=short||pivot>.49;
 const a=one?short?move:stepEase(t,22.21,24.68):move;
 const sub=one?'向后乘以（1 ＋ 年利率），往前除以同一因子':'付款日期不同，先把两个金额折到同一时点';
 landscape(1,chapterAge*9+105*(a-back+pivot));
 setHeader(one?'今天的百元，一年后值多少？':'现在付 8 100，还是两年后付 8 820？',sub,'等值计算');
 box(61,182,867,377,31,'#fffef8f6');
 const x0=196,x1=784,y=364;
 trail(x0-74,y,x1+77,y,1,'#6294b5',8);
 for(let i=0;i<(one?2:3);i++){
    let x=x0+i*(one?588:294);
    disk(x,y,13,DEEP);
    ftext(i?i===2?'两年后':'一年后':'今天',x,321,28,DARK);
 }
 if(one){
   const ready=short?t>4.27:t>22.27;
   const retreat=short?back:stepEase(t,25.24,26.83);
   const k=a*(1-retreat),x=x0+588*k;
   capsule('100 元',x0,242,31,W,DEEP,226,20,63);
   if(a>.86)capsule(short?'110 元':'105 元',x1,242,31,W,SEA,226,20,63);
   if(ready)ftext('年利率 '+rate,491,244,32,BLUE);
   if(ready)trail(retreat>.04?750:228,424,retreat>.04?228:750,424,retreat>.04?retreat:a,retreat>.05?BLUE:SEA,9);
   const year=short?'1.10':'1.05',future=short?'110':'105';
   const eq=!ready?'现在与一年后，各有 100 元':retreat>.05?future+' ÷ '+year+' ＝ 100 元':'100 × '+year+' ＝ '+(a>.86?future+' 元':'？');
   capsule(eq,491,502,31,W,DEEP,702,22,65);
   coins(x,417-22*sin(k*PI),.76+.24*k,3)
 }else{
   const da=stepEase(t,.08,1.08),db=stepEase(t,1.38,3.13);
   local(x0,240,()=>capsule('8 100 元',0,0,31,W,DEEP,232,19,62),.9+.1*pop(da),0,da);
   local(x1,240,()=>capsule('8 820 元',0,0,31,W,SEA,232,19,62),.9+.1*pop(db),0,db);
   if(t>8.71)ftext('年复利 5%',490,240,31,BLUE);
   const k=1-back+move,x=x0+(x1-x0)*k;
   if(t>6.21){
     if(t<9.05)trail(x1-35,420,x0+35,420,back,BLUE,10);
     else trail(x0+35,420,x1-35,420,move,SEA,10);
     coins(x,417-22*sin(k*PI),.81+.17*k,3)
   }
   const eq=t<6.25?'先看时间，再比金额':t<9.02?'8 820 ÷ 1.05² ＝ '+(back>.8?'8 000 元':'？'):t<15.12?'8 000 × 1.05² ＝ '+(move>.8?'8 820 元':'？'):'今天的差额 ＝ 8 100 − 8 000 ＝ 100 元';
   capsule(eq,495,507,29,W,found>.55?SEA:DEEP,817,21,61)
 }
 hero(1082,310+8*hover(.62),1.1,found>.41&&pivot<.5?'happy':'think',-1,-.09,'wave');
 capsule(one?short||t>22.31?'复利换算':'可以直接比吗？':found>.54?'晚付更省':'谁更省？',1083,493,28,DARK,GOLD,288,18,60);
 return true
}

function discountedMachine(){
 const t=secs,invest=stepEase(t,.02,1.44),f1=stepEase(t,2.69,3.45),f2=stepEase(t,3.52,4.43);
 const d1=stepEase(t,8.89,10.65),d2=stepEase(t,10.92,12.68);
 const result=stepEase(t,15.01,16.2),deduct=stepEase(t,16.91,18.66);
 const re=stepEase(t,18.78,19.39);
 landscape(4,chapterAge*8+110*(d1+d2));
 setHeader('两笔五十五万，今天各值多少？','假定折现率为 10%，期初购机款按原金额扣除','净现值');
 const xs=[218,540,862];
 box(62,181,951,388,32,W);
 trail(112,319,967,319,1,'#b1c5d8',10);
 for(let j=0;j<3;j++){
   const x=xs[j],y=319,vis=[invest,f1,f2][j],c=[DEEP,BLUE,SEA][j];
   disk(x,y,11,c);ftext(['今天','第一年末','第二年末'][j],x,285,27,DARK);
   local(x,222,()=>capsule(['−90 万元','＋55 万元','＋55 万元'][j],0,0,27,W,c,245,21,55),.8+.2*pop(vis),0,vis);
   if(j&&t>8.68){
      let prog=j===1?d1:d2;
      const y=j===1?369:440;
      trail(x,y,316,y,prog,c,8);
      if(prog>.87){
         ftext(j===1?'÷ 1.1':'÷ 1.1²',(x+316)/2,y-22,25,DARK);
         capsule(j===1?'50 万元':result>.55?'约 45.45 万元':'？',210,y,26,W,c,257,14,49)
      }else if(prog>.01)coins(x-(x-304)*prog,y,.57,3)
   }
 }
 const answer=t<8.8?'收款时间相差一年':t<16.94?'第二年末的收入要折现两次':'净现值 ≈ −90 ＋ 50 ＋ 45.45 ＝ '+(deduct>.78?'5.45 万元':'？');
 capsule(answer,540,516,29,W,deduct>.8?SEA:DEEP,907,18,61);
 const highlight=[stepEase(t,19.05,19.71)*(1-stepEase(t,20.48,20.93)),stepEase(t,20.6,21.13)*(1-stepEase(t,22.68,23.14)),stepEase(t,22.72,23.23)*(1-stepEase(t,24.71,25.22))];
 if(re>.05)for(let j=0;j<3;j++)if(highlight[j]>.16)disk(xs[j],319,11*highlight[j],GOLD);
 hero(1132,322+7*hover(.7),.97,result>.5?'happy':'think',-1,-.08,'wave');
 capsule(t<9.09?'能相加吗？':deduct>.28?'扣除投资':'逐年折现',1132,472,26,DARK,GOLD,222,14,55);
 return true
}

// The assignment uses the very same original times as the worked example.
// Cover column 2 and row 3, then subtract the uncovered minimum (1).
function assignHours(){
 const t=secs,choice=stepEase(t,3.07,4.66),crossing=stepEase(t,7.52,9.22);
 const adjust=stepEase(t,9.44,10.82),ind=stepEase(t,10.97,12.93),back=stepEase(t,13.12,14.35);
 const total=stepEase(t,14.68,16.26);
 const review=stepEase(t,16.83,17.83)*(1-stepEase(t,21.23,21.94));
 const start=[[2,0,2],[1,0,5],[0,0,0]],next=[[1,0,1],[0,0,4],[0,1,0]];
 const raw=[[4,1,3],[2,0,5],[3,2,2]],pick=[1,0,2];
 landscape(0,chapterAge*11+120*back);
 const note=t<7.21?'每行、每列只能选一个零':t<10.9?'两条线盖住所有零，未盖住的减 1，交叉处加 1':t<13.21?'每人一个岗位，一个岗位只给一个人':'保留选中的位置，换回原始工时';
 setHeader(back>.55?'三个岗位一共花几小时？':'甲和乙都想要第二个岗位',note,'指派问题');
 box(59,173,784,395,30,W);
 ftext(back>.54?'工时':adjust>.56?'调整后':'约减后',157,223,27,STEEL);
 for(let i=0;i<3;i++){
   let y=300+84*i,x=325+182*i;
   ftext('岗位 '+(i+1),x,224,28,DARK);
   ftext(['甲','乙','丙'][i],158,y,31,DARK);
   for(let j=0;j<3;j++){
      let xx=325+182*j;
      const glow=clamp(ind*3-i),done=glow>.32&&j===pick[i];
      const flip=stepEase(adjust,.06*(i+j),.68+.06*(i+j));
      const flipBack=stepEase(back,.07*(i+j),.65+.07*(i+j));
      const v=flipBack>.49?raw[i][j]:flip>.5?next[i][j]:start[i][j];
      const match=choice>.43&&j===1&&i<2&&adjust<.37;
      const warn=match?'#b94936':null;
      const chosen=done?SEA:warn||'#dfedf7';
      const wave=review*clamp(1-Math.abs((t-17.64-i*1.13)*1.31));
      const size=done?1+.08*wave:1;
      local(xx,y,()=>{
        box(-77,-35,154,70,16,chosen);
        if(v===0&&!done&&!match&&back<.1)disk(0,0,27,BLUE);
        ftext(v,0,-1,33,match||done||v===0&&back<.1?W:DARK);
        if(done)tick(50,0,18,GOLD)
      },size,0,1,size*(1-.76*sin(PI*(flip+flipBack)%PI)))
   }
 }
 const c=crossing*(1-adjust);
 if(c>.03){
   trail(507,249,507,515,c,'#f9bb39a8',17,false);trail(228,468,786,468,c,'#f9bb39a8',17,false)
 }
 const k=ind>.6?'互不抢占':adjust>.39?'重新匹配':choice>.43?'同列冲突':'能全选吗？';
 capsule(back>.4?'回原表求和':k,1042,227,29,W,back>.4||ind>.6?SEA:DEEP,324,20,57);
 hero(1035,367+6*hover(.74),1.00,ind>.64?'happy':choice>.57?'surprise':'think',-1,-.09,'wave');
 if(back>.34)ftext(total>.51?'1 ＋ 2 ＋ 2 ＝ 5 小时':'1 ＋ 2 ＋ 2 ＝ ？',1041,521,29,DARK,true,'center',348);
 else ftext(t<9.38?'一个岗位给一人':'甲 → 2，乙 → 1，丙 → 3',1048,520,26,DARK,true,'center',373);
 return true
}

function saddleScores(){
 const t=secs,lens=part.k==='lens';
 const game=lens?[[4,3],[5,1]]:[[4,2,3],[3,0,5],[2,-1,4]],dim=game.length;
 const minima=game.map(row=>Math.min(...row)),maxima=game.map((row,j)=>Math.max(...game.map(r=>r[j])));
 const floor=Math.max(...minima),ceiling=Math.min(...maxima);
 const window1=stepEase(t,lens?.08:8.64,lens?4.5:11.45);
 const window2=stepEase(t,lens?9.5:11.47,lens?12.44:14.09);
 const solved=stepEase(t,lens?13.02:14.23,lens?14.12:15.88);
 const emphasize=stepEase(t,1.66,3.22)*(1-stepEase(t,6.47,6.99));
 const fail=stepEase(t,6.54,7.79)*(1-stepEase(t,8.76,9.21));
 const sub=solved>.41?'交点既是所在行的最小值，也是所在列的最大值':'甲选行争取得分，乙选列压低甲的得分';
 landscape(3,chapterAge*8+113*solved);
 setHeader(lens?'换一组得分，再找鞍点':'最高能拿五分，最少能拿几分？',sub,'零和博弈');
 box(64,175,853,397,28,W);
 const x0=lens?375:305,dx=lens?218:148,y0=lens?298:279,dy=lens?94:74;
 ftext('甲的得分',159,215,24,STEEL);
 for(let i=0;i<dim;i++){
   const x=x0+i*dx,y=y0+i*dy;
   ftext('选列 '+(i+1),x,215,25,STEEL);
   ftext('选行 '+(i+1),159,y,26,STEEL);
   for(let j=0;j<dim;j++){
     const xx=x0+j*dx;
     const hot=!lens&&i===1&&(j===2&&emphasize>.3||j===1&&fail>.28);
     const key=solved>.47&&i===minima.indexOf(floor)&&j===maxima.indexOf(ceiling);
     const val=game[i][j],found=window1>.08&&window1*dim>i+.25&&val===minima[i];
     const cap=window2>.08&&window2*dim>j+.25&&val===maxima[j];
     const bg=key?GOLD:hot?j===2?GOLD:'#b74733':cap&&t>20.1?SEA:found?BLUE:cap?SEA:'#e5eef7';
     box(xx-.437*dx,y-.413*dy,.874*dx,.826*dy,16,bg);
     ftext(val,xx,y-1,32,bg==='#e5eef7'||bg===GOLD?DARK:W)
   }
   if(window1*dim>i+.24)capsule(String(minima[i]),800,y,30,W,i?STEEL:BLUE,113,20,51);
   if(window2*dim>i+.24)capsule(String(maxima[i]),x,516,30,W,i===1?SEA:STEEL,113,20,51);
 }
 if(window1>.01)ftext('行最小',800,215,25,BLUE);
 if(window2>.01)ftext('列最大',159,516,25,SEA);
 if(window1>.91)capsule('保底  '+floor+' 分',1081,223,28,W,BLUE,258,20,56);
 hero(1081,354+6*hover(.57),1.01,solved>.51?'happy':!lens&&fail>.4?'surprise':'think',-1,-.099,'wave');
 if(window2>.9)capsule('封顶  '+ceiling+' 分',1081,493,28,W,SEA,258,20,56);
 else if(!lens) capsule(t<6.62?'五分有把握吗？':t<9.19?'也可能得零分':'哪一行更稳？',1081,493,28,DARK,GOLD,275,17,54);
 return true
}

function regretDecision(){
 const t=secs,drop=stepEase(t,9.31,10.66),expectation=stepEase(t,11.75,12.87);
 const choice=stepEase(t,14.67,15.92),rethink=stepEase(t,16.21,17.08);
 const shift=stepEase(t,19.04,20.95),final=stepEase(t,21.57,23.44);
 const outcomes=[[40,40],[20,80],[-20,100]],weights=[.25,.75],maxima=[40,100];
 const bad=t>=3.09&&t<16.64,regret=rethink>.5;
 landscape(1,chapterAge*8+145*rethink);
 const sub=regret?'另问三选一，按列计算最佳收益与各方案收益之差':'示例假定市场冷清的概率为 25%，火爆的概率为 75%';
 setHeader(regret?'哪种选择的最大遗憾最小？':'赚得最多的一定能选吗？',sub,'决策分析');
 box(58,176,860,391,30,W);
 const starts=['甲','乙','丙'];
 const headers=regret&&shift>.11?['万元','冷清时悔值','火爆时悔值','最大悔值']:['万元','冷清','火爆','期望收益'];
 for(let i=0;i<4;i++)ftext(headers[i],[163,348,558,781][i],222,26,i===0?STEEL:DARK);
 for(let i=0;i<3;i++){
   const values=outcomes[i],loss=values.map((n,j)=>maxima[j]-n);
   const avg=values.reduce((s,n,j)=>s+weights[j]*n,0);
   const y=302+87*i;
   const rejected=drop>.61&&!regret&&i===2;
   const gold=(!regret&&i===2&&t>1.78&&t<6.04);
   const choose=i===1&&(choice>.58&&!regret||final>.59);
   const bg=choose?'#d4f1e2':rejected?'#f2e4dd':'#e5eef6';
   box(89,y-35,793,71,16,bg);
   ftext(starts[i],163,y,29,DARK);
   for(let j=0;j<2;j++){
     const x=348+210*j,v=values[j];
     const p=stepEase(shift,.22*j,.77+.22*j),high=regret&&shift<.1&&v===maxima[j];
     const orange=bad&&v<0,c=orange?'#b74432':high?SEA:DARK;
     local(x,y,()=>{
       if(high||orange)capsule(String(v),0,0,30,W,c,132,21,50);
       else ftext(p>.5?loss[j]:v,0,0,30,DARK)
     },1,0,1,1-.69*sin(PI*p))
   }
   const ans=regret?Math.max(...loss):avg;
   if(!regret||final*3>i+.23){
      const c=rejected?'#b74432':choose?SEA:gold?GOLD:DEEP;
      capsule(rejected?'排除':String(ans),781,y,29,gold?DARK:W,c,164,24,50)
   }
 }
 hero(1081,315+9*hover(.54),1.11,choice>.59&&!regret||final>.51?'happy':bad?'surprise':'think',-1,-.08,'wave');
   const tag=regret?final>.51?'乙最大悔值 20 万':shift>.4?'逐列相减':'各列先找最大值':choice>.5?'选乙，期望 65 万':expectation>.5?'分别乘以概率':drop>.5?'排除可能亏损的丙':bad?'最坏不能亏损':'看长期平均';
 capsule(tag,1082,486,26,DARK,GOLD,303,15,57);
 return true
}
