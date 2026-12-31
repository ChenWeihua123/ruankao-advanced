// Return the lost point to a *different* network. The two paths merge before the finish.
function fpPaperMark(){
 const t=secs,v=stepEase(t,2.38,4.33),shift=pathEase(t,6.04,7.14),answer=stepEase(t,8.43,10.03),seen=stepEase(t,10.53,11.78),save=stepEase(t,12.84,14.18);
 fpWorld(4,1.6);
 fpTitle('纸上练习，按页核对',t<6.3?'先做空白题纸，再打开答案':'仅核对可预览，批改并记录会更新错题本','录入与批改');
 clip(194,154,922,433,24,()=>{
 if(shift<1)local(-1245*shift,0,()=>{
  for(let i of [1,0]){
   let x=629+224*v*(i?1:-1);
   fpPaper(x,366,369,384,i?.069:-.059,()=>{
    fpLabel(i?'答案':'辨析题纸',18,-139,26,i?fi.green:fi.blue,W,240,28);
    for(let j=0;j<4;j++){
      let y=-63+62*j;
      fpWords(String(j+1).padStart(2,'0'),-119,y,24,fi.quiet);
      for(let k=0;k<4;k++){
        let a=(j%4===k);
        disk(-54+k*60,y,23,a&&i?fi.green:fi.light);
        fpWords('ABCD'[k],-54+k*60,y,23,i&&a?W:fi.blue2)
      }
    }
   });
  }
  let p=stepEase(t,3.06,5.14);
  fpMarker(389+72*p,307+120*p,.97,.78,fi.blue)
 });
 if(shift>0)local(1238*(1-shift),0,()=>{
   fpCard(656,378,911,399,35);
   fpWords('录入与批改',274,230,37,DARK,376,'left');fpLabel('按页填答',920,232,27,fi.light,fi.blue2,221);
   for(let j=0;j<3;j++){
    let y=310+j*77;
    fpWords(String(j+1).padStart(2,'0'),286,y,29,fi.quiet);
    for(let i=0;i<4;i++){
     let x=372+i*74,on=i===[0,2,2][j]&&answer>(j+.3)/3;
     disk(x,y,27,on?fi.blue:fi.light);fpWords('ABCD'[i],x,y,28,on?W:fi.blue2);
    }
    if(seen>.65)(j===1?cross(652,y,24,fi.red):tick(652,y,29,fi.green))
   }
   fpLabel('仅核对',904,321,30,seen>.32?fi.blue:fi.light,seen>.32?W:fi.blue2,354,86);
   fpLabel('批改并记录',904,406,30,save>.42?fi.green:fi.mint,save>.42?W:fi.green,354,57);
   if(seen>.84)fpWords(save>.42?'回到错题本':'还没有更新记录',911,499,29,fi.deep,318);
   fpPointer(388+136*stepEase(t,8.29,8.79)+404*stepEase(t,9.88,10.89),328+152*answer-135*seen+70*save,
     save>0?ramp(t,13.37,14.06):ramp(t,10.71,11.25),1.07)
 });
 });
 fpCoin(1136+55*stepEase(t,5.91,6.32),408+46*shift-122*save,1.01-.1*shift,shift<.5||save>.63?'happy':'think',-1,.059,0,t<5.95?'leap':'float');
 hero(118,472,.94,'bright',1,.04,'wave')
}
function fpPlan(){
 const t=secs,days=stepEase(t,.36,3.42),choose=stepEase(t,4.51,5.65),step=stepEase(t,8.46,10.55),resume=stepEase(t,10.56,12.11);
 fpWorld(1,1.5);
 fpTitle('30 天学习计划','按学习日安排，可跳天，完成后自己确认','学习计划');
 fpCard(433,354,564,361,28);
 let chosen=resume>.63?10:8;
 for(let i=0;i<30;i++){
   let x=232+i%6*80,y=225+Math.floor(i/6)*64,on=i===chosen&&choose>.29;
   let used=i<8||i===8&&step>.59;
   let k=.25+.75*clamp(30*days-i);
   local(x,y,()=>{
     box(-30,-27,60,54,15,used?fi.mint:on?fi.blue:fi.light);
     if(used)tick(0,0,28,fi.green);else fpWords(i+1,0,0,27,on?W:fi.blue2,47)
   },.88+.12*k,0,k)
 }
 if(choose>0)local(948,372,()=>{
  fpCard(0,0,404,386,28,W,7);
  fpWords('第 '+(chosen+1)+' 个学习日',0,-135,36,fi.deep,338);
  const topics=['看视频、读讲义','做配套辨析题','练计算和英语','复习到期错题'];
  for(let i=0;i<4;i++){
    const y=-57+i*59;
    disk(-126,y,18,step>.62&&resume<.47?fi.green:fi.light);
    if(step>.62&&resume<.47)tick(-126,y,19,W);else fpWords(String(i+1),-126,y,21,fi.blue2);
    fpWords(topics[i],-73,y,30,fi.deep,244,'left')
  }
 },.9+.1*choose,0,choose);
 let xx=220+172*choose+160*resume;
 if(t>3.25&&t<7.51)fpPointer(xx,315,ramp(t,5.25,5.94),1.15);
 fpCoin(81,243+48*choose+137*step-48*resume,.77,step>.85?'happy':'bright',1,.03,0,'run');
 if(step>.2)fpLabel(resume>.5?'跳过一天，接着练':'完成后自己确认',430,564,27,fi.deep,W,344);
 hero(1183,458,.89,resume>.7?'happy':'bright',-1,-.13,'stay')
}
function fpBackup(){
 const t=secs,incoming=stepEase(t,2.64,5.84),lock=stepEase(t,5.95,6.6),go=stepEase(t,9.81,11.26),close=stepEase(t,13.04,14.89);
 fpWorld(0,1.1);
 fpTitle('换设备以前，导出备份',t<12.32?'进度、笔记和草稿只保存在当前浏览器':'导入前备份原记录，妥善保管个人文件','学习设置');
 let mx0=410,my=363;
 fpMonitor(mx0,my,557,303,()=>{
  fpBrand(-224,-104,.73);
  box(-267,-61,536,5,3,fi.grey);
  for(let i=0;i<3;i++){
   let a=stepEase(t,1.61+i*.91,2.8+i*.94);
   local(-156+i*157,31,()=>{
    if(i===0)chartIcon(0,-4,.59,fi.blue);else if(i===1)bookicon(0,-4,.75,fi.teal);else sheet(0,-4,.56,fi.orange,false);
    fpWords(['进度','笔记','草稿'][i],0,74,28,fi.ink,124)
   },.9+.1*a,0,a)
  }
 });
 if(lock>0)local(412,545,()=>fpLabel('当前浏览器',0,0,26,fi.light,fi.blue2,264),lock);
 if(t>6.76)local(975,345,()=>{
   fpCard(0,0,384,307,28,W,8);
   gear(-117,-97,23,fi.teal,t*.77);fpWords('学习设置',23,-96,34,fi.deep,243);
   fpLabel('导出备份',0,-1,30,fi.blue,W,330,77);
   fpLabel('导入备份',0,84,30,fi.light,fi.blue2,330,77)
 },bounce(t,6.79,7.61));
 if(t>8.28&&t<11.03)fpPointer(1037,406-54*stepEase(t,8.38,9.67),ramp(t,9.81,10.48));
 if(go>0){
  let x=590+348*go,y=392-89*sin(PI*go)+144*go;
  trail(653,443,872,524,go,fi.blue,13);
  local(x,y,()=>{fpLabel('备份文件',0,0,27,fi.green,W,213,34);keyhole(115,-6,.57,fi.gold)},go);
 }
 if(close>.02)fpLabel('先留一份',1141,464,25,fi.deep,W,205,19);
 hero(125,472,.91,'bright',1,.04,'point');
 fpCoin(872-121*incoming,381-149*incoming+43*go,.89,go>.91?'happy':'think',-1,-.1,0,'float')
}
function fpReturn(){
 const t=secs,p=pathEase(t,1.41,2.87),question=stepEase(t,5.33,7.94),pen=stepEase(t,8.28,9.54);
 const leap=stepEase(t,9.94,11.52),wide=pathEase(t,11.95,13.34);
 fpWorld(0,2.23);
 if(p<1)local(-1280*p,0,()=>{
   fpTear(629,337,1.83,0);fpTimer(335,397,116,stepEase(t,.14,1.74),true);
   fpLabel('再来一次',647,549,32,fi.blue2,W,330,40);
 });
 if(p>.001&&wide<1)local(1220*(1-p)-1373*wide,0,()=>{
   fpPaper(650,355,904,447,-.024,()=>{
    fpWords('换一张进度图',-362,-156,43,fi.deep,525,'left');
    fpLabel('同一终点',264,-155,27,fi.light,fi.blue2,236,28);
    for(let i of [0,1]){
     const y=i?113:-49,c=i?fi.teal:fi.blue;
     const a=stepEase(t,i?4.09:2.17,i?5.36:3.72);
     trail(-299,31,-188,y,clamp(a*4),c,13,false);
     trail(-188,y,154,y,clamp((a-.24)*2.05),c,13,false);
     trail(154,y,272,31,clamp((a-.72)*3.62),c,13);
     if(a>.41)fpLabel(i?'11 天':'9 天',-32,y,32,i?fi.green:fi.blue2,W,187,36)
    }
    disk(-300,32,20,fi.deep);disk(282,31,22,fi.deep);
    if(question>.1)fpWords('还要等谁？',-281,137,28,fi.red,239);
    const [x,y]=fpInkCircle(-32,113,93,46,pen,fi.red,8);
    if(t<10.74&&t>2.77){
     const dx=250*stepEase(t,9.67,10.74);
     fpMarker(-42+(x+42)*question+dx,-110+(y+110)*question-49*stepEase(t,9.67,10.74),.96,.97,fi.red)
    }
    if(leap>.75)local(267,126,()=>fpLabel('+1 分',0,0,39,fi.green,W,217,35),bounce(t,11.03,11.66));
   });
   hero(1165,462,1.02,leap>.79?'happy':'think',-1,-.04,'wave');
 });
 if(wide>0)local(1306*(1-wide),0,()=>{
   local(470,171,()=>{
    mark(-244,0,2.84);fpWords('知序',-165,0,98,fi.blue2,260,'left');
    fpWords('软考高级',174,-27,45,fi.deep,267);fpWords('研 习 室',174,32,45,fi.deep,240);
    fpLabel('动手算  ·  关键路径与赶工',0,123,34,W,fi.blue2,662,34);
   },1.07,.0,wide);
   // Four quiet modules on each edge. With the 1080p render every module covers 6 × 6 full pixels.
   const qr=bookNow.link.mask;
   const size=qr.length*4;
   fpCard(1036,185,310,312,32,W,8);
   z.fillStyle='#162e4e';
   for(let r=0;r<qr.length;r++)for(let c=0;c<qr.length;c++)if(qr[r][c]==='1'){
     z.fillRect(1036-size/2+c*4,42+r*4,4,4)
   }
   fpWords('扫码试一遍',1036,258,33,fi.blue2,260);
   fpWords('需有站点访问权限',1036,304,25,fi.quiet,275);
   const steps=['带着问题','试一遍','找出错因','换题验证'];
   for(let i=0;i<4;i++){
    let x=225+i*277;
    let a=stepEase(t,12.88+i*.6,13.53+i*.6);
    if(i)trail(x-174,403,x-110,403,a,fi.blue,13);
    local(x,402,()=>fpLabel(steps[i],0,0,32,i===3?fi.green:fi.deep,W,228,35),.93+.07*a,0,a)
   }
   if(t>14.57)local(640,520,()=>fpLabel('下一题，先看哪条路？',0,0,40,W,fi.blue2,712,49),bounce(t,14.58,15.3));
   hero(1079,521,.95,'happy',-1,-.11,'wave');
   fpBurst(1071,520,110,ramp(t,15.6,16.42),12)
 });
 // Take the point over the title, through the open space between the
 // two headings, and back down onto the place that earned the point.
 let x=939-782*p+554*stepEase(t,10.3,10.96)+214*stepEase(t,11.2,11.58)-711*wide;
 let y=416+20*p-351*stepEase(t,9.94,10.56)+256*stepEase(t,10.87,11.55)+178*wide;
 fpCoin(x,y,1.25-.48*p-.16*leap+.43*wide,leap>.7?'happy':p===1?'think':'bright',1,.09-.15*leap,sin(PI*stepEase(t,11.25,11.65)),leap>0&&leap<1?'leap':wide>.8?'wave':'float');
 if(t>10.8&&wide<.21)fpBurst(922,355,142,ramp(t,11.12,11.99),17)
}
