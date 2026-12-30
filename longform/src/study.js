// Visual demonstrations of the site's search, bookmarks, learning materials and study prompts.
// Page numbers, section titles and examples are taken from the matching classroom in the repository.
function fpFind(x,y,w,term,r=1){
 box(x,y-35,w,70,22,fi.light);
 disk(x+35,y-2,16,fi.blue);disk(x+35,y-2,10.3,fi.light);
 line(x+46,y+9,x+57,y+20,fi.blue,6);
 let text=Array.from(term).slice(0,Math.round(term.length*r)).join('');
 let l=fpWords(text,x+80,y,32,fi.deep,w-133,'left');
 if(sin(chapterAge*6)>-.1)box(x+89+l,y-18,3,38,1,fi.blue)
}
function fpSearch(){
 const t=secs,cue=stepEase(t,3.29,5.51),erase=stepEase(t,7.58,8.91),type=stepEase(t,9.63,11.89),go=stepEase(t,12.43,13.91);
 fpWorld(0,1.23);
 fpTitle('从一句疑问找到一节课',t<7.4?'试试输入刚才用到的关键词':'也可以直接输入教材小节号','视频课表');
 fpMonitor(634,385,941,375,(w,h)=>{
   box(-487,-190,978,389,2,W);fpBrand(-412,-133,.9,fi.deep,false);
   fpFind(-237,-133,658,erase<1?'关键路径':'10.7.2',erase<1?cue*(1-erase):type);
   for(let i=0;i<3;i++)fpRow(-445,-28+72*i,225,60,['全部视频','教材与考纲','标记与笔记'][i],i===0,String(i+1),25);
   box(-202,-57,3,214,1,fi.grey);
   let r=cue*(1-erase)+type;
   if(r>.51)local(108,55,()=>{
    fpLabel('10.7.2',-194,-88,26,fi.blue,W,155);
    fpWords('制订进度计划 · 工具与技术',-108,-87,29,fi.ink,390,'left');
    box(-260,-33,565,76,22,fi.light);
    fpWords('这条最长的路，叫关键路径。',13,5,32,fi.blue2,541);
    fpWords('教材 317–323 页',-252,89,25,fi.quiet,302,'left');
    fpLabel('定位字幕',196,88,26,go>.39?fi.green:fi.blue,W,198,30)
   },1,0,clamp((r-.51)*2.1));
   if(r<.5)alpha(1-2*r,()=>{
    fpLabel('只搜字幕',-42,-17,29,fi.light,fi.blue2,195);
    fpWords('换一个关键词，试试从字幕找。',-146,79,30,fi.quiet,521,'left')
   })
 });
 fpCoin(1147-34*go,287+131*go-92*sin(go*PI),.84,'think',-1,-.12,0,'float');
 if(t<4)question(1137,172,.77,'#ffcc53');
 hero(112,479,.82,go>.8?'happy':'bright',1,.05,'point');
 if(t>12.18)fpPointer(988+29*(1-go),545-143*(1-go),ramp(t,13.84,14.55),1.19);
 if(t>13.83)fpBurst(957,524,94,ramp(t,13.83,14.88),11)
}
function fpMarkShape(x,y,s=1,color=fi.blue,checked=false){
 local(x,y,()=>{
   box(-25,-38,50,57,8,color);poly([-25,13,25,13,25,37,0,22,-25,37],color);
   if(checked)tick(0,-7,27,W)
 },s)
}
function fpBookmark(){
 const t=secs,play=stepEase(t,0,3.39),markIt=stepEase(t,5.85,6.4),write=stepEase(t,7.71,9.33);
 const marks=pathEase(t,9.94,11.16),back=pathEase(t,14.41,15.58),slide=marks-back;
 fpWorld(3,1.38);
 fpTitle(t<10?'给这一秒夹上书签':'下次从标记回到原句',t<10?'把纠错时的判断写在笔记里':'搜“路径”，回到你做标记的位置','标记与笔记');
 fpCard(640,378,1008,407,32);
 clip(142,177,996,396,29,()=>{
  if(slide<1)local(-1007*slide,0,()=>{
    fpWords('10.7.2   制订进度计划',185,223,29,fi.deep,385,'left');
    box(185,262,428,242,17,'#e0f4fa');
    // The 9 vs. 7 day example is the actual first comparison in the micro-lesson.
    for(let i=0;i<2;i++){
     const colr=i?fi.teal:fi.blue;
     const len=i?230:294,did=clamp(play*(i?1.36:1));
     let y=320+i*67;
     box(212,y-16,len,32,14,i?'#b5e0dd':'#bccef0');
     box(212,y-16,len*did,32,14,colr);
     fpWords(i?'7 天':'9 天',553,y,28,colr,94)
    }
    fpWords('每改一次，都得重新找最长的路。',399,461,23,fi.deep,394);
    box(190,530,403,9,4,fi.grey);box(190,530,141*play,9,4,fi.blue);
    disk(190+141*play,534,12,fi.blue);
    fpWords('讲义',676,224,32,fi.deep,127,'left');
    fpMarkShape(1048,227,.82,markIt>.5?fi.gold:fi.blue,markIt>.5);
    fpWords('关键路径',676,295,33,fi.blue,308,'left');
    fpWords('先算逻辑最短工期，',676,347,27,fi.ink,393,'left',false);
    fpWords('再校正资源与风险。',676,388,27,fi.ink,395,'left',false);
    box(660,434,421,96,19,'#fff1ca');
    fpWords('笔记',681,481,26,fi.deep,86,'left');
    fpWords('重算全部路径'.slice(0,round(6*write)),774,481,29,fi.green,260,'left');
    if(t>4.5&&t<7.07)fpPointer(1062+83*(1-stepEase(t,4.6,5.91)),245+124*(1-stepEase(t,4.6,5.91)),ramp(t,5.92,6.54));
    if(t>5.76&&t<6.91)fpBurst(1048,218,92,ramp(t,5.9,6.84));
    if(t>7.3&&t<9.8)fpMarker(769+182*write,500+5*sin(write*40),.7,.7,fi.green);
  });
  if(slide>0)local(1007*(1-slide),0,()=>{
    fpWords('标记与笔记',209,256,35,fi.deep,303,'left');
    fpFind(523,255,536,'路径',stepEase(t,11.5,12.68));
    fpCard(645,432,864,170,25,fi.light,3);
    fpMarkShape(275,430,1.1,fi.gold,true);
    fpWords('10.7.2   制订进度计划',342,399,30,fi.blue2,529,'left');
    fpWords('笔记    重算全部路径',342,466,31,fi.ink,538,'left');
    fpLabel('回到原句',943,433,28,fi.blue,W,214,25);
    fpPointer(997,465+54*(1-stepEase(t,13.33,14.15)),ramp(t,14.2,14.71),1.01)
  })
 });
 hero(95,472,.88,'bright',1,.045,t<6.3?'wave':'stay');
 fpCoin(1205,440-117*markIt+190*marks-41*back,.78,t>6.31?'happy':'bright',-1,-.07,0,'float')
}
function fpLibraryIcon(x,y,s=1,c=fi.blue){
 local(x,y,()=>{
  box(-81,-79,162,138,13,'#fffdf5');
  box(-92,-88,184,23,7,c);
  poly([-106,-88,0,-149,106,-88],c);disk(0,-111,20,'#e6f2f7');bookicon(0,-111,.24,c);
  for(const a of [-1,1]){box(a*56-13,-48,26,89,6,'#b7d6ed');box(a*56-20,-65,40,24,5,'#d5e8f7')}
  box(-29,-44,58,103,27,'#82bde1');box(-29,8,58,51,0,'#82bde1');
  box(-92,49,184,18,8,c);box(-106,65,212,14,7,'#386483')
 },s)
}
function fpTwoTasks(){
 const t=secs,entry=pathEase(t,2.08,4.66),run1=stepEase(t,6.99,11.73),run2=stepEase(t,6.99,13.4),unlock=stepEase(t,13.63,14.57);
 fpWorld(0,1.72);
 fpTitle('图书馆开馆前','两件事都准备好，预约系统才能启用','趣味讲义');
 if(entry<1)local(-1208*entry,0,()=>{
   bookstack(489,505,2.56,4,t);fpLibraryIcon(806,375,1.24);
   hero(596,420,1.21,'bright',1,.03,'point');fpCoin(423,277,1.02,'think',1)
 });
 if(entry>0)local(1277*(1-entry),0,()=>{
   fpLabel('筹备',136,373,32,fi.deep,W,199,31);
   for(let i=0;i<2;i++){
    let y=249+242*i,colr=i?fi.teal:fi.blue,done=i?run2:run1;
    trail(211,373,325,y,1,W,19,false);trail(325,y,779,y,1,W,19,false);trail(779,y,908,373,1,W,19,false);
    trail(211,373,325,y,clamp(done*3.65),colr,13,false);
    trail(325,y,779,y,clamp((done-.235)/.515),colr,13,false);
    trail(779,y,908,373,clamp((done-.75)*4),colr,13,false);
    let x=325+455*clamp((done-.235)/.515);
    if(i){monitor(433,554,.62,fi.teal);face(536,577,.43,2,-1,'point')}
    else{servers(462,325,.68,fi.blue);gear(545,311,24,fi.blue,t*.5)}
    fpLabel(i?'培训老师':'安装设备',679,y+70,27,colr,W,197,25);
    if(i===1)fpCoin(x,y-32,.53,'bright',1,0,0,done<.98?'run':'leap');
    else hero(x,y-23,.52,done===1?'happy':'bright',1,0,'walk');
    if(done>.989){disk(818,y,22,colr);tick(818,y,25,W)}
   }
   disk(915,373,39,unlock>.5?fi.green:fi.deep);if(unlock>.5)tick(915,373,43,W);else keyhole(915,373,.71,fi.gold);
   trail(951,373,1036,373,unlock,fi.green,12);
   fpLibraryIcon(1124,377,.95,unlock>.5?fi.green:fi.blue);
   fpLabel(unlock>.5?'可以开馆':'等两边',1121,517,30,unlock>.5?fi.green:fi.deep,W,219,26);
   if(unlock>0)fpBurst(917,373,137,ramp(t,13.7,14.81),11)
 })
}
function fpBooks(){
 const t=secs,n=stepEase(t,7.19,8.74),focus=stepEase(t,12.16,13.35);
 fpWorld(1,1.6);
 fpTitle('跟着一个项目学整本书','第 4 版 · 信息系统项目管理师教程','教材目录');
 let steps=['立项','范围','进度','成本','风险','合同','验收'],loc=[0,2.85,4.18,5.03,5.66,6.24,6.95];
 let pts=steps.map((r,i)=>[138+166*i,347+57*sin(i*2.54)]);
 // Let the route straighten into the top shelf. Neither actor is attached
 // to the backdrop, so both remain on screen during the camera move.
 const shelf=stepEase(t,7.93,8.91),glide=stepEase(t,7.21,8.69);
 if(shelf>0)local(635,322,()=>{
   fpCard(0,58*shelf,1032,13+394*shelf,31);
 },1,0,shelf);
 if(n<1){
   const points=pts.map(([x,y],i)=>[mix(x,189+i*149,n),mix(y,322,n)]);
   for(let i=0;i<7;i++){
    let [x,y]=points[i],v=stepEase(t,loc[i]-.62,loc[i]+.29);
    if(i){let [u,w]=points[i-1];trail(u,w,x,y,1,W,21,false);trail(u,w,x,y,v,fi.blue,13,n<.69)}
    disk(x,y,21-14*n,v===1?fi.blue:W);disk(x,y,8*(1-n),v===1?W:fi.grey);
    alpha(1-stepEase(t,7.35,8.01),()=>fpLabel(steps[i],x,y+76,30,v>.62?fi.deep:W,v>.62?W:fi.deep,155,26))
   }
 }
 if(shelf>0){
   alpha(shelf,()=>{
     box(181,316,910,13,6,'#c1d6e9');
     box(181,316+139*shelf,910,13,6,'#c1d6e9')
   });
   for(let i=0;i<24;i++){
     let row=Math.floor(i/12),x=223+i%12*75,y=316+row*139;
     let h=86+21*sin(i*1.6),colr=[fi.blue,'#558cbf',fi.teal,fi.lav][Math.floor(i/6)];
     let v=stepEase(t,8.45+i*.112,8.97+i*.112),on=i===9;
     local(x,y-on*19*focus,()=>{
      box(-29,-h,58,h,8,on&&focus>.36?fi.gold:colr);
      fpWords(String(i+1).padStart(2,'0'),0,-47,25,on&&focus>.36?fi.deep:W,50);
      box(-17,-21,34,5,3,'#ffffff88')
     },1,0,v,.19+.81*v);
   }
   alpha(shelf,()=>fpLabel(focus>.5?'10.7.2   回看「关键路径」':'01 — 24    全书 24 章',628,524,32,fi.deep,W,751,39));
   if(focus>0){
     const signal=stepEase(t,12.49,12.99);
     trail(1083,322,898,322,signal,fi.gold,9,false);
     if(signal>.92)poly([887,320,898,304,909,320],fi.orange)
   }
 }
 let x=pts[0][0],y=pts[0][1];
 for(let i=1;i<7;i++){
   let a=stepEase(t,loc[i]-.65,loc[i]+.15);
   x+=a*(pts[i][0]-pts[i-1][0]);y+=a*(pts[i][1]-pts[i-1][1])-23*sin(PI*a)
 }
 const spring=sin(PI*glide),landing=stepEase(t,8.21,8.71);
 fpCoin(mix(x,1168,n)+39*sin(PI*n),mix(y-66,498,n)-62*sin(PI*n)-173*focus,.86-.16*n,
   'happy',n>.1?-1:1,.05-.13*focus,0,n<.02?'run':n<1?'leap':focus>.18?'left':'float');
 hero(mix(x-86,106,glide),mix(y-46,313,glide)-89*spring+189*landing,.46+.41*landing,
   'bright',glide>.01&&glide<.91?-1:1,.05-.23*spring+.05*landing,glide===0?'walk':glide<1?'jump':'wave')
}
function fpOutline(){
 const t=secs,p=stepEase(t,4.97,6.86),flip=stepEase(t,8.54,9.66),answer=stepEase(t,12.72,14.07);
 fpWorld(3,1.29);
 fpTitle('考纲跟学','沿考纲查定位，再合上讲义复述','对照教材');
 fpCard(634,365,942,344,32);
 fpWords('考纲条目',220,259,29,fi.quiet,228,'left');
 fpWords('教材定位',722,259,29,fi.quiet,228,'left');
 box(213,302,845,4,2,fi.grey);
 fpWords('10.7   制订进度计划',220,373,31,fi.ink,365,'left');
 trail(528,375,676,375,p,fi.blue,11);
 if(p>.15)local(879,378,()=>{
  fpLabel('10.7.2   工具与技术',0,0,30,fi.light,fi.blue2,384,29)
 },bounce(t,5.58,6.65),0,p);
 let x=240+393*stepEase(t,.84,4.57)+301*p;
 fpCoin(x,477,.74,'think',1,.06,0,'run');
 hero(1150,485,1.01,flip>.8?'happy':'bright',-1,-.04,'stay');
 if(flip>0)local(629,369+232*(1-flip),()=>{
   fpCard(0,0,846,365,31,fi.deep,13);
   fpLabel('合上讲义 · 说说看',0,-122,26,fi.gold,fi.deep,459);
   fpWords('为什么压缩一天，工期没变？',0,-28,45,W,742);
   if(answer>.16)local(0,78,()=>fpLabel('另一条关键路径仍在等。',0,0,34,W,fi.green,678,41),bounce(t,12.96,13.49));
   else for(let i=0;i<3;i++)disk(-53+i*53,80+5*sin(5*t+i),12,fi.gold);
   fpCoin(-399,92,.89,answer>.42?'happy':'talk',1,.1,0,'wave')
 },1,.18*(1-flip),flip,flip)
}
