
// Plot equal total costs on one affine scale. Do not compare two unit prices alone.
function makeBuy(){
 const t=secs,lens=part.k==='lens';
 const fixed=lens?10000:20000,ours=lens?1:80,theirs=lens?3:120;
 const amount=fixed/(theirs-ours),total=amount*theirs;
 const level=stepEase(t,lens?3.64:2.73,lens?4.97:4.26),ask=stepEase(t,lens?5.23:5.03,lens?6.12:6.29);
 const delta=stepEase(t,lens?5.43:8.33,lens?6.75:9.47);
 const find=stepEase(t,lens?7.1:10.47,lens?9.16:13.56);
 const more=stepEase(t,lens?10.31:14.32,lens?11.68:16.93);
 const repeat=lens?0:stepEase(t,17.42,18.06);
 const measure=lens?'张':'件';
 const a=lens?'10 000':'20 000',qty=lens?'5 000':'500';
 landscape(0,chapterAge*9+136*find);
 const why=t<(lens?5.33:8.25)?'自制有启动成本，外购的单价较高':more>.6&&repeat<.6?(lens?'超过平衡数量，还要考虑人员能力和保密要求':'相同成本处，再看时限和质量条件'):'单件节省的成本 × 数量，正好抵消启动成本';
 setHeader('做到第几'+measure+'，两边成本一样？',why,'自制或外购');
 const x0=139,y0=506,w=383,h=212;
 const X=f=>x0+w*f,Y=v=>y0-h*v/total;
 const line1=f=>Y(fixed+f*amount*ours),line2=f=>Y(f*amount*theirs);
 box(53,177,727,397,32,'#fffffff4');
 trail(x0,y0,x0,203,1,DARK,6);
 trail(x0,y0,737,y0,1,DARK,6);
 ftext('总成本 / 元',247,213,24,DARK);
 ftext('数量',703,542,23,DARK);
 ftext('0',109,518,23,STEEL);
 const live=stepEase(t,.13,2.54);
 const p1=1.451,p2=1.343;
 if(live>.01){
    trail(X(0),line1(0),X(p1),line1(p1),live,BLUE,8,false);
    disk(x0,line1(0),9,BLUE);
    capsule(lens?'1 万':'2 万',99,line1(0),23,W,BLUE,79,12,41);
    if(live>.7)capsule('自制',693,line1(p1)+25,24,W,BLUE,122,13,46)
 }
 if(level>.02){
    trail(X(0),line2(0),X(p2),line2(p2),level,SEA,8,false);
    if(level>.71)capsule(lens?'外包':'外购',642,line2(p2)-11,25,W,SEA,122,13,47)
 }
 if(ask>.03){
    const p=repeat>.5?stepEase(t,22.02,24.51):find;
    disk(X(1),Y(total),14,'#e38422');disk(X(1),Y(total),7,GOLD);
    dash(X(1),Y(total),X(1),Y(total)+(y0-Y(total))*ask,'#a85525',5,[13,8],-chapterAge*19);
    capsule(p>.86?qty+' '+measure:'？',X(1),534,28,DARK,GOLD,231,16,50);
    if(p>.73){
      dash(x0,Y(total),X(1),Y(total),DEEP,3,[8,8],-t*7);
      capsule(lens?'1.5 万元':'6 万元',306,Y(total),23,DEEP,'#e3edf6',168,14,44)
    }
 }
 let row1=a+' ＋ '+ours+' × 数量';
 let row2=theirs+' × 数量';
 if(delta>.53&&repeat<.4){
    row1=theirs+' − '+ours+' ＝ '+(theirs-ours)+' 元';
    row2=a+' ÷ '+(theirs-ours)+' ＝ '+(find>.81?qty:'？')
 }
 if(more>.57&&repeat<.5){
    row1='超过 '+qty+' '+measure+' 后';
    row2=lens?'再查人力、保密条件':'自制的总成本较低'
 }
 capsule(row1,1010,224,27,W,BLUE,394,18,55);
 if(level>.25)capsule(row2,1010,302,27,W,SEA,394,18,55);
 hero(1014,443+11*hover(.6),.92,find>.87&&repeat<.4?'happy':'think',-1,-.09,'point');
 if(more>.53&&repeat<.3&&!lens)capsule('还要看时限和质量',1010,547,25,DARK,GOLD,355,18,46);
 return true
}
function priceCeiling(){
 const t=secs,seller=stepEase(t,2.08,3.72),add=stepEase(t,6.35,7.74),ask=stepEase(t,7.8,8.69);
 const result=stepEase(t,9.11,9.99),limit=stepEase(t,12.95,13.96),over=stepEase(t,14.77,15.61);
 const quiet=stepEase(t,16.8,17.53);
 landscape(3,chapterAge*9+121*limit);
 const why=t<6.45?'卖方承担的超支，先从目标利润里扣除':t<12.93?'实际成本加调整后利润，得到计算价格':'付款金额还要受合同最高限价约束';
 setHeader(t<8.85?'成本多了十五万，卖方承担多少？':'算出 141 万元，能直接付吗？',why,'总价加激励费用');
 const x=242;
 box(61,177,812,402,31,'#fffffff5');
 const eq=[
   ['超支','135 − 120 ＝ 15'],
   ['卖方承担','15 × 40% ＝ 6'],
   ['调整后利润','12 − 6 ＝ 6'],
   ['计算价格','135 ＋ 6 ＝ '+(result>.48?'141':'？')]
 ];
 for(let j=0;j<4;j++){
   const y=235+j*79,u=[stepEase(t,.04,.87),seller,stepEase(t,3.74,4.97),add][j];
   if(u<.02)continue;
   const hue=j===3?DEEP:STEEL;
   alpha(u,()=>{
     ftext(eq[j][0],x,y,28,hue,true,'center',234);
     ftext(eq[j][1],588,y,32,hue,true,'center',406)
   })
 }
 if(quiet>.16)alpha(quiet,()=>capsule('141 > 138',446,542,28,DARK,GOLD,317,20,52));
 else ftext('金额均为万元',464,542,24,STEEL);
 if(result<.22){
   hero(1061,320+11*hover(.56),1.19,ask>.65?'surprise':'think',-1,-.12,'point');
   capsule(ask>.56?'先等等':'目标利润 12 万元',1063,503,29,DARK,GOLD,342,19,55)
 }else{
   const x0=933,y=528,w=65;
   hero(1153,251+7*hover(.39),.71,limit>.61?'surprise':'think',-1,-.07,'point');
   const Y=v=>y-(v-130)*20;
   const h=220*result-60*limit;
   box(x0,y-h,w,h,12,SEA);
   if(limit>.02){
      const top=Y(141)-52*limit;
      box(x0+78*limit,top,w,60*limit,10,'#c74832');
      trail(x0-29,Y(138),1216,Y(138),limit,RED,6,false)
   }
   ftext('141',x0+32,267,29,DARK);
   if(limit>.91)ftext('3',x0+111,287,24,W);
   if(limit>.55)ftext('限价 138',1127,412,26,'#9b3627');
   if(over>.24)capsule('实付 138 万元',1090,536,27,W,DEEP,298,16,54);
   else ftext('计算值',1130,514,27,DEEP)
 }
 return true
}
function supplierNotice(){
 const t=secs,photo=part.k==='lens';
 const team=stepEase(t,photo?6.23:8.17,photo?7.56:9.36);
 const wave=stepEase(t,photo?7.71:10.72,photo?10.16:13.11);
 landscape(0,chapterAge*9+139*team);
 setHeader('只回答提问的那一家吗？',team>.47?'影响报价和响应的澄清，按规定让各潜在卖方平等获知':'有一条原先没有写清的要求，会影响卖方方案','投标人会议');
 box(78,193,761,379,30,'#ffffffec');
 const p=stepEase(t,.12,1.38);
 const questionText=photo?'底片划痕要修复吗？':'接哪一种线？';
 capsule(t<(photo?6.31:10.79)?questionText:'统一澄清',451,248,29,W,wave>.31?SEA:DEEP,571,19,57);
 for(let i=0;i<3;i++){
   const x=234+i*226;
   face(x,489,.66,i+1,0,i===0&&t<6?'wave':wave>.83?'hold':'idle');
   capsule('卖方'+['甲','乙','丙'][i],x,526,25,DARK,i===0?GOLD:SKY,189,17,45);
   if(i===0&&wave<.05)trail(x,334,370,282,p,DEEP,7);
   if(wave>.06){
      trail(455,284,x,324,wave,SEA,7);
      mail(455+(x-455)*wave,279+48*wave,.38,BLUE,wave>.8)
   }
 }
 hero(1026,336+13*hover(.47),1.23,wave>.67?'happy':'think',-1,.02,'point');
 const tip=wave>.83?'同一信息，同等机会':team>.52?'还影响谁？':'谁需要答复？';
 capsule(tip,1036,513,28,W,wave>.52?SEA:DEEP,353,21,55);
 return true
}
