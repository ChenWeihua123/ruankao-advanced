
// All losses here are positive costs. When the outcome is a signed net benefit,
// the loss would have a negative sign. Do not count the fixed outlay twice.
function riskCosts(){
 const t=secs,u=stepEase(t,1.62,2.71),fee=stepEase(t,3.33,4.49),net=stepEase(t,5.54,6.61),result=stepEase(t,6.59,7.36);
 const turn=stepEase(t,8.13,8.78),vary=stepEase(t,12.08,12.85);
 landscape(1,chapterAge*8+109*turn);
 if(turn<.57){
  setHeader('花两万预防，平均能省多少？','把损失当作正的成本，先计算期望损失，再加预防费','期望货币价值');
  const hue=[BLUE,SEA];
  box(64,181,876,391,30,'#fffffff0');
  ftext('方案',175,230,28,DARK);
  ftext('期望损失',429,230,28,DARK);
  ftext('预防费',659,230,28,DARK);
  ftext('合计',832,230,28,DARK);
  for(let i=0;i<2;i++){
     const y=318+129*i,clr=hue[i];
     const a=i?u:stepEase(t,.1,.79);
     const cost=i?2:6;
     if(a<.02)continue;
     local(0,0,()=>{
        capsule(i?'做预防':'不预防',175,y,27,W,clr,188,18,57);
        ftext(i?'10% × 20 ＝ 2':'30% × 20 ＝ 6',429,y,28,clr,true,'center',259);
        if(!i||fee>.49)ftext(i?'2 万元':'0',658,y,29,clr);
        if(!i||net>.39)ftext(i?'4 万元':'6 万元',835,y,32,DARK);
        else ftext('？',835,y,35,DARK)
     },1,0,a);
     const bar=cost*83;
     box(124,y+43,500,17,7,'#e5e9ee');
     box(124,y+43,bar*a,17,7,clr);
     if(i&&fee>.02)box(124+bar,y+43,166*fee,17,7,GOLD)
  }
  ftext('金额均为万元',453,536,23,STEEL);
  hero(1086,313+10*hover(.53),1.08,result>.44?'happy':'think',-1,-.09,'point');
  capsule(result>.44?'6 − 4 ＝ 2 万元':'划算吗？',1088,501,27,W,result>.44?SEA:DEEP,305,20,53);
 }else{
   setHeader(t<12.28?'能按时完成吗？':'哪个条件最影响结论？',t<12.24?'多次抽样，观察各种可能的完工时间':'其余条件不动，只改变一个输入，比较影响幅度','定量分析');
   const show=stepEase(t,8.58,10.64),high=[1,3,4,7,9,11,11,9,7,5,4,3,2,1];
   box(62,175,806,399,32,W);
   if(vary<.53){
     for(let i=0;i<14;i++){
       const p=clamp(show*14-i);
       if(p>.01)box(129+48*i,465-high[i]*20*p,40,high[i]*20*p,7,i<10?SEA:'#e18a3f');
     }
     trail(118,470,819,470,1,DEEP,5);
     dash(604,219,604,479,'#a94c33',4,[9,6],chapterAge*5);
     capsule('目标日期',602,528,26,DARK,GOLD,201,18,52);
     ftext('模拟次数',211,215,26,STEEL);
     ftext('完工日期',753,517,22,STEEL)
   }else{
     const source=['供货周期','安装工时','运输时间'];
     for(let i=0;i<3;i++){
       const y=253+121*i,at=stepEase(t,12.54+i*.46,13.43+i*.46);
       ftext(source[i],195,y,28,DARK);
       box(312,y-28,491,56,14,'#e3edf4');
       if(at>.01)box(312,y-28,(462-145*i)*at,56,14,i===0?SEA:BLUE)
     }
   }
   hero(1065,320+12*hover(.5),1.11,'bright',-1,-.06,'wave');
   capsule(vary>.53?'敏感性分析':'模拟',1062,497,31,W,DEEP,351,24,60)
 }
 return true
}
function expectedBus(){
 const t=secs,p=stepEase(t,.1,2.51),cash=stepEase(t,2.65,3.46);
 const expected=stepEase(t,5.07,7.38),actual=stepEase(t,10.84,11.64);
 landscape(2,chapterAge*14+173*actual);
 setHeader(t<8.35?'晚到一次赔多少？':'期望损失是一次的赔款吗？',t<5.14?'假设晚到的概率为 20%，其余情况无赔款':'长期平均用于比较，实际赔款要看是否晚到','期望值');
 box(63,176,886,403,31,W);
 ftext('按概率分成五份',296,221,28,DARK);
 for(let i=0;i<5;i++){
    const x=158+171*i,q=clamp(5*p-i),hit=i===0;
    if(q<.01)continue;
    local(x,329,()=>{
       truck(0,-5,.43,hit?'#de6647':BLUE,.5,true);
       const hue=hit?'#b6412d':SEA;
       ftext(hit?'晚到':'准时',0,35,26,hue);
       if(cash>.46)ftext(hit?'5 000 元':'0 元',0,81,26,DARK)
    },(.86+.14*pop(q))*(hit?1+.075*actual:1),0,q*(hit?1:1-.74*actual))
 }
 if(expected>.03)alpha(expected,()=>{
   const value=expected>.74?'1 000 元':'？';
   capsule('20% × 5 000 ＝ '+value,504,511,32,W,DEEP,737,26,64)
 });
 hero(1095,318+9*hover(.61),1.06,actual>.41?'surprise':'think',-1,-.06,'wave');
 if(actual>.35){
    ftext('真晚到一次',1093,452,27,DARK);
    capsule('赔 5 000 元',1091,517,30,W,'#b74731',285,20,58);
 }else capsule(expected>.76?'长期平均':'1 份 / 5 份',1095,487,29,DARK,GOLD,278,20,58);
 return true
}
function percentiles(){
 const t=secs,ready=stepEase(t,3.38,4.41),answer=stepEase(t,6.17,7.61);
 const compare=stepEase(t,8.18,9.66),median=stepEase(t,13.69,14.71);
 const run=stepEase(t,.25,3.82);
 landscape(3,chapterAge*6+86*compare);
 const why=t<8.34?'找出累计完成概率达到 80% 对应的天数':'差几天，要看拿哪一个数当比较起点';
 setHeader(t<8.34?'八成把握，要留几天？':t<16.88?'为什么有人说十四天，有人说九天？':'给出目标值，也说明实现把握',why,'蒙特卡洛模拟');
 box(47,176,827,397,30,'#fffffff4');
 const x0=146,y0=477,s=14.5;
 const x=d=>x0+(d-86)*s,cy=p=>y0-p*267;
 trail(x0,y0,x0,208,1,DEEP,6);trail(x0,y0,821,y0,1,DEEP,6);
 const p50=105,p80=114;
 const f=d=>1/(1+Math.exp(-Math.log(4)*(d-p50)/9));
 for(let i=0;i<88;i++){
    const d=86+i*.5;
    const u=clamp(run*88-i);
    trail(x(d),cy(f(d)),x(d+.5),cy(f(d+.5)),u,BLUE,7,false)
 }
 const xs=[100,105,114],clr=[DARK,SEA,'#b9442f'];
 for(let j=0;j<3;j++){
   const d=xs[j],xx=x(d),a=[stepEase(t,.32,1.14),median,answer][j];
   if(j&& (j===1?median:ready)>.02){
      const p=j===1?.5:.8;
      const y=cy(p),v=j===1?median:ready;
      ftext(j===1?'50%':'80%',96,y,23,clr[j]);
      dash(x0,y,x0+(xx-x0)*v,y,clr[j],5,[10,7],-chapterAge*5);
      if(a>.06){
        trail(xx,y,xx,y+(y0-y)*a,1,clr[j],5,false);disk(xx,y,11,clr[j])
      }
   }
   if(a>.39){
     ftext(d,xx,507,24,clr[j]);trail(xx,y0-7,xx,y0+7,1,clr[j],5,false)
   }
 }
 ftext('工期 / 天',767,515,23,STEEL);
 if(compare>.04)alpha(compare,()=>{
    const l=median>.53?105:100;
    trail(x(l),543,x(114),543,1,median>.53?SEA:RED,6);
    ftext((114-l)+' 天',x(114)+66,543,23,DARK)
 });
 if(median<.33)capsule('累计完成概率',314,208,22,DEEP,SKY,286,19,43);
 hero(1061,275+8*hover(.61),.96,answer>.62?'happy':'think',-1,-.09,'point');
 if(ready>.13)capsule('P80 ＝ '+(answer>.74?'114 天':'？'),1058,405,29,W,DEEP,339,18,56);
 else capsule('原估算 100 天',1058,405,29,W,DEEP,339,18,56);
 if(compare>.2){
   ftext('114 − 100 ＝ 14 天',1060,484,28,DARK,true,'center',352);
   if(median>.31)capsule('114 − 105 ＝ 9 天',1058,542,28,W,SEA,364,19,51)
 }
 return true
}
function confidence(){
 const t=secs,groups=stepEase(t,.19,3.21),ok=stepEase(t,3.34,7.79),display=stepEase(t,8.01,9.36),late=stepEase(t,12.08,13.12);
 landscape(0,chapterAge*8+49*ok);
 setHeader('一千次模拟，有几次按时开园？',t<8.07?'按日期从早到晚排，标出六月一日这条线':'结果来自当前模型，仍有可能晚于目标日期','模拟结果');
 box(66,177,781,396,29,'#ffffffee');
 ftext('每格代表 10 次模拟',451,217,27,DARK);
 for(let j=0;j<100;j++){
    const i=j%5,k=Math.floor(j/5);
    let u=clamp(100*groups-j);
    if(!u)continue;
    const x=112+k*34,y=271+i*44;
    box(x,y-17,27,36*u,6,j<Math.round(ok*80)?SEA:j>=80&&late>.3?'#d65335':'#d7e4ed')
 }
 const xp=652;
 if(ok>.24){
   trail(xp,244,xp,482,1,DARK,4,false);
   capsule('6 月 1 日',xp,523,24,W,DARK,236,18,50)
 }
 if(ok>.84)ftext('不晚于目标 800 次',319,520,27,SEA);
 hero(1044,308+9*hover(.48),1.16,late>.4?'surprise':'bright',-1,-.04,'wave');
 if(display>.12)capsule(display>.71?'800 ÷ 1 000 ＝ 80%':'800 ÷ 1 000 ＝ ？',1049,463,27,W,SEA,363,21,54);
 if(late>.41)capsule('仍有 20% 更晚',1049,538,27,W,'#b84b34',346,19,56);
 return true
}

function riskTransfer(){
 const t=secs,swap=stepEase(t,.92,2.51),shock=stepEase(t,5.09,6.21);
 const pair=stepEase(t,7.92,8.63),named=stepEase(t,10.9,11.46),new0=stepEase(t,12.46,13.23);
 const refine=stepEase(t,16.37,17.3);
 landscape(2,chapterAge*8+163*swap+113*pair);
 const name=t<5.07?'换一辆车，迟到的风险消失了吗？':t<16.49?'换车以后，多了哪一种风险？':'谁来做、何时启动、还要再查什么？';
 setHeader(name,t<7.96?'启用备用车可以降低迟到概率，不能保证准时':'原有风险仍然存在，措施本身还可能带来新风险','风险应对');
 if(pair<1)alpha(1-pair,()=>{
   box(10,465,1260,61,8,'#7d95ab');dash(10,497,1271,497,W,6,[54,34],-t*112);
   truck(279-58*swap,464,.93,BLUE,0);
   truck(886+122*(1-swap)+42*shock,464,1.02,SEA,1);
   const xx=233+swap*391+232*shock;
   local(xx,302-65*sin(swap*PI)+44*shock-31*sin(shock*PI),()=>{
      box(-52,-51,104,98,13,'#d28e42');box(-51,-57,101,90,10,'#ffcf81');
      box(-12,-57,24,90,4,'#eba348');box(13,-32,26,21,4,W)
   },.99,shock*.14*sin(t*7));
   if(shock>.75&&t<7.92)starburst(856,363,92,ramp(t,6.01,6.82));
   capsule('原车',224,551,27,W,DEEP,213,17,50);
   capsule('备用车',945,551,27,W,SEA,218,17,50);
   if(swap>.93)capsule(shock>.62?'搬运可能磕碰':'仍可能迟到',936,224,28,W,shock>.62?'#b04732':DEEP,331,18,52)
 });
 if(pair>.02)alpha(pair,()=>{
   capsule('换用备用车',631,226,34,W,DEEP,402,26,65);
   for(let j=0;j<2;j++){
      const x=j?931:334;
      const active=j?new0:named,col=j?'#b44931':SEA;
      trail(633,262,633,303,1,col,8,false);
      trail(633,303,x,303,1,col,8,false);trail(x,303,x,355,1,col,8);
      box(x-191,363,382,141,25,W);
      ftext(j?'装卸中可能磕碰':'车辆仍可能迟到',x,400,29,DARK);
      capsule(active>.41?(j?'次生风险':'残余风险'):(j?'采取措施后新增':'原来就担心'),x,460,26,W,col,337,18,50)
   }
   if(refine>.2){
     const label=t<19.46?'明确应对责任人':t<21.39?'写清触发条件':'跟踪残余风险，登记次生风险';
     capsule(label,628,554,28,W,DEEP,753,20,51)
   }
 });
 hero(592+42*pair,pair>.28?415:391+12*hover(.5),.93,t>5&&t<10.95?'surprise':t>19?'bright':'think',1,.04,'wave');
 return true
}
function riskBuffer(){
 const t=secs,a=stepEase(t,1.52,2.73),b=stepEase(t,10.31,11.57),gap=stepEase(t,12.41,13.46);
 landscape(1,chapterAge*9+104*b);
 setHeader(t<7.78?'八万元还够不够？':t<16.36?'同一个把握，还差多少钱？':'风险变了，储备也要复核',t<7.86?'剩余储备要和剩余风险一起看':'保持目标置信水平不变，重新估计剩余资金需求','储备分析');
 box(54,175,833,398,32,W);
 const x0=104,cellDx=60;
 for(let i=0;i<2;i++){
    const y=294+i*173,n=i?12:8,progress=i?b:a;
    ftext(i?(t<7.9?'需要多少？':'按原目标重估'):'剩余可用资金',x0,y-67,30,DARK,true,'left',316);
    if(progress>.78)ftext(n+' 万元',809,y-67,32,i?BLUE:SEA,true,'right',176);
    for(let j=0;j<12;j++){
       const x=x0+j*cellDx;
       box(x,y-27,55,72,12,i||j<8?'#e8eef2':gap>.45?'#ffddd6':'#e8eef2');
       const u=clamp(progress*n-j);
       if(u>.02){
          const clr=i&&j>=8&&gap>.4?'#bc4b30':i?BLUE:SEA;
          box(x,y+45-72*u,55,72*u,12,clr);
          if(u>.79)ftext('1',x+27,y+5,25,W)
       }
    }
 }
 if(gap>.02){
   const x=x0+8*cellDx;
   trail(x,363,x+236,363,gap,'#b8462b',7);
   capsule('缺口 4 万元',x+114,360,24,W,'#b8462b',196,14,44)
 }
 ftext('每格 1 万元',237,544,24,STEEL);
 hero(1061,316+8*hover(.63),1.09,t>12.51?'surprise':t<4?'happy':'think',-1,-.08,'point');
 const formula=t<10.47?'够用吗？':gap>.54?'12 − 8 ＝ 4 万元':'12 − 8 ＝ ？';
 capsule(formula,1060,471,28,W,gap>.54?'#ac432c':DEEP,327,18,54);
 if(t>16.28)capsule(t>21.24?'新风险出现了吗？':'检查风险变化',1060,546,25,DARK,GOLD,336,15,49);
 return true
}
