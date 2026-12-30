
// Savings, net return and elapsed time are different things. Preserve the units.
function returnExample(){
 const t=secs,lens=part.k==='lens';
 const r=stepEase(t,lens?4.12:8.31,lens?5.35:10.13);
 const ratio=stepEase(t,lens?7.06:11.52,lens?8.01:14.14);
 const pivot=stepEase(t,lens?8.84:17.78,lens?9.62:18.53);
 const label=lens?'每天能省多少工时？':'花了二十万，少返工二十八万';
 const note=lens?'把每单节省的时间乘以实际单量，先统一单位':'在相同时间范围内，先从减少的损失里扣除投入';
 landscape(1,chapterAge*9+90*pivot);
 setHeader(pivot>.44?(lens?'十个工时，能直接换成现金吗？':'除了省钱，还省了什么？'):label,pivot>.44?(lens?'还要检查排班和需求，确认能不能用上腾出的时间':'分别比较办事次数、耗时和实际费用'):note,'效益评估');
 const blue=BLUE,coral='#ae4d32',h=64;
 if(pivot<.61){
   box(54,175,854,394,28,'#fffffff0');
   if(lens){
     const cur=stepEase(t,.06,3.63);
     ftext('每天 300 单',241,230,31,DEEP);
     for(let i=0;i<30;i++){
        const x=124+(i%6)*68,y=294+45*Math.floor(i/6);
        const u=clamp(30*cur-i);
        box(x-25,y-17,49,34,8,'#dfeaf1');
        if(u>.01)local(x,y,()=>{
          box(-25,-17,49,34,9,SEA);ftext('10',0,-2,21,W)
        },.83+.17*pop(u),0,u)
     }
     ftext('每格 10 单',275,525,24,STEEL);
     ftext('每单省 2 分钟',681,245,31,DEEP);
     capsule('300 × 2 ＝ '+(r>.56?'600':'？'),683,345,31,W,BLUE,350,19,64);
     if(r>.66)ftext('600 分钟',684,422,30,DEEP);
     if(ratio>.42)capsule('10 工时',682,502,31,W,SEA,356,17,61)
   }else{
     const early=stepEase(t,.12,1.33),less=stepEase(t,1.67,3.71);
     for(let i=0;i<2;i++){
       const y=263+i*122,m=i?28:20,prog=i?less:early,c=i?SEA:blue;
       ftext(i?'少花的返工费':'评审投入',190,y,28,DARK,true,'center',210);
       box(316,y-h/2,518,h,15,'#e4ecf4');
       if(prog>.01)box(316,y-h/2,m*18.5*prog,h,15,c);
       if(prog>.66&&(!i||r<=.02))ftext(m+' 万元',320+m*18.5*prog-30,y,29,W,true,'right',176)
       if(i&&r>.02)ftext('28 万元',650,y,29,W,true,'right',176)
     }
     if(r>.02){
        const x0=316+20*18.5;
        box(x0,353,148*r,h,13,GOLD);
        if(r>.67)ftext('净省 8 万',x0+74,385,24,DARK,true,'center',133);
        dash(x0,296,x0,463,coral,5,[9,6],chapterAge*9)
     }
     const eq=t<3.91?'先看投入和减少的费用':t<8.49?'净收益 ＝ ？':t<11.73?'28 − 20 ＝ 8 万元':'投资回报率 ＝ 8 ÷ 20 ＝ '+(ratio>.9?'40%':'？');
     capsule(eq,474,504,31,W,DEEP,761,19,60)
   }
 }else{
    const items=lens?['核对排班','是否有需求','验证实际收益']:['过去跑三趟','现在跑一趟','再查实际耗时'];
    for(let j=0;j<3;j++){
       const x=201+300*j,a=stepEase(t,lens?[8.87,12.38,14.48][j]:[17.87,19.7,22.02][j],lens?[9.61,13.22,15.34][j]:[18.61,20.53,22.83][j]);
       local(x,362,()=>{
          box(-133,-122,266,246,25,W);
          if(lens||j===2){
             if(lens&&j===1)face(0,18,.52,1,1,'wave');
             else if(lens&&j===2)coins(2,-56,.93,3);
             else if(j===0){
               box(-61,-87,122,102,19,BLUE);
               for(let k=0;k<6;k++)disk(-33+33*(k%3),-56+34*Math.floor(k/3),9,W)
             }else{
               disk(0,-43,54,'#d1e5f2');line(0,-43,0,-82,BLUE,8);line(0,-43,31,-17,DEEP,8)
             }
          }else{
             for(let i=0;i<(j?1:3);i++)trail(-86,-84+i*42,86,-84+i*42,1,j?SEA:BLUE,11)
          }
          ftext(items[j],0,72,27,DARK)
       },.9+.1*pop(a),0,.12+.88*a)
    }
 }
 hero(1084,344+11*hover(.67),1.12,ratio>.86&&pivot<.53?'happy':'think',-1,-.074,'wave');
 capsule(pivot>.6?'查实际变化':lens?'节省的时间':ratio>.54?'用投入作分母':'净收益多少？',1087,509,27,DARK,GOLD,298,17,56);
 return true
}
function capability(){
 const t=secs,limits=stepEase(t,.04,1.79),center=stepEase(t,2.18,3.07),shift=stepEase(t,4.73,6.77),right=stepEase(t,7.77,8.45);
 const math=stepEase(t,11.14,12.38),later=stepEase(t,16.86,17.52);
 landscape(3,chapterAge*11+85*shift+90*later);
 setHeader(t<16.85?'波动没变，过程能力会变吗？':'过去表现和未来预测',t<16.85?'平均值越靠近规格边界，留给波动的余地越小':'用历史数据建立基线，再把影响因素带入预测模型','过程能力');
 if(later<.53){
   const x0=138,dx=78,y=473,m=x0+dx*(4+shift),max=x0+dx*8,sd=98;
   box(60,171,805,403,31,W);
   const curveY=x=>y-186*Math.exp(-.5*((x-m)/sd)**2);
   if(center>.02)alpha(center,()=>{
      z.beginPath();z.moveTo(x0-37,y);
      for(let x=x0-37;x<=max+33;x+=3)z.lineTo(x,curveY(x));
      z.lineTo(max+33,y);z.closePath();fill('#bde1f7');
      for(let x=x0-35;x<max+30;x+=4)line(x,curveY(x),x+4,curveY(x+4),BLUE,5);
      dash(m,y,m,259,DEEP,4,[9,7],-t*8)
   });
   trail(x0-45,y,max+55,y,1,DARK,5);
   for(let i=0;i<=8;i++){
       const x=x0+i*dx;
       trail(x,y-4,x,y+9,1,DARK,4,false);
       ftext(i+6,x,509,23,DARK)
   }
   ftext('分钟',813,544,23,STEEL);
   for(let j=0;j<2;j++){
      const x=j?max:x0;
      dash(x,y,x,y-243*limits,'#b3412e',6,[12,6],0);
      capsule(j?'上限':'下限',x,211,24,W,'#b94231',129,16,46)
   }
   if(center>.55){
     for(let i=0;i<2;i++){
       const xx=i?max:x0;
       const clr=i&&right>.31?'#b53d2b':DEEP;
       trail(m,266,xx,266,1,clr,7);
       const n=i?4-shift:4+shift;
       if(shift<.03||shift>.94)capsule(Math.round(n)+' 分钟',(m+xx)/2,266,24,W,clr,149,14,44)
     }
     capsule('均值 '+Math.round(10+shift),m,369,26,W,DEEP,172,15,50)
   }
   hero(1057,287+7*hover(.58),1.07,right>.3?'surprise':'think',-1,-.068,'wave');
   const tag=right>.6?'较近的是上限':shift>.26?'离哪边更近？':'两边各 4 分钟';
   if(center>.42)ftext(tag,1055,430,30,DARK);
   if(math>.4)capsule('Cpk ＝ 3 ÷ (3σ)',1054,514,28,W,SEA,346,19,57)
 }else{
   const more=stepEase(t,19.26,20.3);
   for(let j=0;j<2;j++){
     const x=284+513*j,p=j?more:1;
     local(x,375,()=>{
        box(-200,-158,400,319,30,W);
        ftext(j?'过程性能模型':'过程性能基线',0,-89,32,j?SEA:DEEP);
        ftext(j?'改变人员投入':'历史 100 次',0,0,32,DARK);
        capsule(j?'预测明天':'描述过去',0,94,30,W,j?SEA:DEEP,260,20,56)
     },.93+.07*p,0,.23+.77*p)
   }
   trail(514,369,566,369,more,SEA,10);
   hero(1123,359+9*hover(.52),.95,'bright',-1,-.07,'wave')
 }
 return true
}
function probabilityCompare(){
 const t=secs,both=part.k==='lens';
 const a=stepEase(t,both?3.07:1.01,both?4.53:3.71);
 const b=stepEase(t,both?5.22:4.57,both?7.15:6.81);
 const check=stepEase(t,both?8.03:8.99,both?9.29:9.88);
 const update=stepEase(t,both?12.71:13.68,both?13.6:14.67);
 const data=both?[60,90]:[81,94];
 landscape(1,chapterAge*8+94*b);
 const why=both?'同时看测试费用和按期达标的概率':t<9.12?'每格代表 100 次模拟，比较达到目标的比例':'再核对费用、可行性，用执行数据更新估计';
 setHeader(both?'便宜两千元，值得吗？':'哪种方案超过了九成？',why,'过程改进');
 for(let j=0;j<2;j++){
    const x=267+447*j,p=j?b:a,c=j?SEA:BLUE;
    box(x-204,173,408,403,29,W);
    const title=both?['甲 · 少花两千元','乙 · 费用较高'][j]:['原方案','分批准备'][j];
    ftext(title,x,218,28,c);
    for(let i=0;i<100;i++){
       const xx=x-137+29*(i%10),yy=256+23*Math.floor(i/10);
       const yes=i<round(data[j]*p);
       box(xx,yy,24,19,5,yes?c:'#dde8ee')
    }
    if(p>.86){
       const tag=both?'达标概率 '+data[j]+'%':data[j]*100+' ÷ 10 000 ＝ '+data[j]+'%';
       capsule(tag,x,527,26,W,c,383,17,53)
    }
 }
 hero(1082,325+11*hover(.58),1.07,check>.57?'happy':'think',-1,-.07,'wave');
 const tag=both?(update>.56?'用实际数据验证':check>.57?'先定质量目标':'对比成本和把握'):update>.58?'根据进展重算':check>.44?'94% > 90%':'哪一个达标？';
 capsule(tag,1084,484,27,DARK,GOLD,330,19,56);
 return true
}
