// Objects move between states in time with the existing Mandarin script.
function scopePizza(){
 const t=secs,snap=stepEase(t,2.72,3.94),expand=stepEase(t,.18,1.52),lift=stepEase(t,5.94,6.85);
 const gap=32*expand*(1-snap),turn=.07*sin(t)*gap/32;
 landscape(2,chapterAge*10+84*snap);
 setHeader('分完以后，还能拼回去吗？','下层工作合起来，刚好覆盖上层范围','100% 规则');
 const left=359,cy=376;
 oval(left,cy+22,231,191,'#7c492c26');
 disk(left,cy,204,'#f7e8cd');disk(left,cy-6,204,W);disk(left,cy-6,190,'#ffefdc');
 const slice=(r,clr)=>{
   z.beginPath();z.moveTo(0,0);z.arc(0,0,r,-PI/8+.012,PI/8-.012);z.closePath();fill(clr)
 };
 for(let j=0;j<8;j++){
   let a=(j-.5)*PI/4+turn,off=gap+(j===0?lift*25:0);
   local(left+off*cos(a),cy-6+off*sin(a),()=>{
     slice(169,'#d38b45');slice(158,'#ffc758');slice(143,'#ffe48d');
     if(j===0&&lift>.1)alpha(lift,()=>{slice(169,SEA);slice(157,'#50bc98')});
     disk(107,-14,21,'#d9583d');disk(107,-16,18,'#ee644a');disk(117,-17,4,'#ffb074');
     disk(64,9,10,'#f2af33');disk(129,19,9,j===0?W:'#549e56');
     box(121,9,34,11,5,j===0?W:'#68b866')
   },1,a)
 }
 const x=971,r=stepEase(t,3.72,4.45);
 hero(669,432-74*r,.97,lift>.4?'happy':'bright',-1,.06,'point');
 box(772,200,419,318,33,'#ffffffec');
 ftext(t<4.22?'八块披萨':'一个项目',x+9,271,38,DARK);
 ftext(t<4.22?'8 × 1/8 ＝ 1':'下层合计 ＝ 100%',x+9,352,37,SEA,true,'center',376);
 if(t>=4.22){
   local(x+9,444,()=>capsule(t>=6?'也要计入项目管理':'不遗漏，不重复',0,0,28,W,DEEP,385,24,58),.88+.12*bounce(t,4.25,4.87),0,stepEase(t,4.2,4.76))
 }else{
   for(let j=0;j<8;j++){
     let p=stepEase(t,1+j*.21,1.25+j*.21);
     box(808+j*44,412,33,52,9,'#f7eee0');
     box(808+j*44,464-52*p,33,52*p,9,j===0?SEA:'#eb9c41')
   }
 }
 if(lift>0)trail(712,270,552,302,lift,SEA,9);
 return true
}
function trainingTree(){
 const t=secs,add=stepEase(t,3.48,4.37),collision=stepEase(t,6.93,7.95);
 const clear=stepEase(t,9.37,10.51),amount=add*(1-clear),merge=stepEase(t,19.6,22.03);
 landscape(1,chapterAge*9+105*clear);
 const notes=t<3.45?'一个培训包，可以拆成授课和考核':t<9.4?'同一堂课，能在两组里各算一次吗？':t<12.6?'对照父层范围查重、查漏':t<16.5?'能交办、能估算、能验收，再停下来':'子项合计应当正好覆盖父项的全部工作';
 setHeader('这棵树怎样才算分完？',notes,'工作分解结构');
 const xx=537-98*amount,yy=255,dy=213;
 const nodes=[['授课','讲师交付课程'],['考核','检查学习结果']];
 box(xx-184,196,368,115,27,DARK);
 ftext('培训交付',xx,yy,41,W);
 if(amount>.02)local(983,yy,()=>{
   box(-160,-59,320,118,29,'#fff1d7');ftext('另一组',0,0,36,DARK);
   trail(0,60,0,143,amount,'#dc9452',9);
   box(-130,149,260,110,24,collision>.6?'#c44935':W);
   ftext('授课',0,202,37,collision>.6?W:DARK);
   if(collision>.25)cross(126,155,49,RED)
 },.86+.14*amount,0,amount);
 for(let j=0;j<2;j++){
   const x=xx+(j?1:-1)*(193-45*merge);
   const u=stepEase(t,.5+.48*j,1.53+.48*j);
   const yc=yy+dy;
   const c=j?BLUE:SEA;
   trail(xx,313,xx,347,u,c,8,false);
   trail(xx,347,x,347,u,c,8,false);trail(x,347,x,392,u,c,8);
   local(x,yc,()=>{
      box(-136,-67,272,134,23,W);
      ftext(nodes[j][0],0,-18,36,c);
      ftext(nodes[j][1],0,31,24,DARK);
      if(merge>.2)local(108,-54,()=>{disk(0,0,22,c);tick(0,0,25,W)},merge)
   },.86+.14*u,0,.13+.87*u)
 }
 if(collision>.04&&amount>.03)alpha(amount,()=>{
  let xL=xx-193;const rise=collision;
  trail(xL,534,xL,556,collision,RED,6,false);
  trail(983,514,983,556,collision,RED,6,false);
  disk(xL,556,10,RED);disk(983,556,10,RED);
  trail(xL,556,983,556,collision,RED,6,false);
  if(rise>.4)capsule('同一笔费用，重复计入',655,556,25,W,RED,354,19,48)
 });
 const xHero=1018+143*amount,take=stepEase(t,12.57,13.4);
 hero(xHero,389+38*amount+12*hover(.65),.92+take*.16,amount>.32?'surprise':clear>.8?'happy':'bright',-1,-.06,'wave');
 if(t>=12.57&&t<16.6)capsule(['能交办','能估算','能检查'][t<14?0:t<15.21?1:2],1020,521,30,W,DEEP,294,24,57);
 if(t>=16.6)capsule(merge>.76?'合计 100%':'从成果向下分',1020,520,31,W,SEA,335,24,58);
 return true
}
function scopeModules(){
 const t=secs,check=stepEase(t,4.2,6.6),fail=stepEase(t,8.91,9.63),fix=stepEase(t,10.62,12.26),test=stepEase(t,12.65,13.6);
 landscape(0,chapterAge*7+93*check);
 setHeader('三个模块，为什么只签了两个？',t<6.8?'逐项对照承诺，决定是否正式接收':t<10.69?'被退回的那一项，要把原因记下来':'修正后重新检查，请授权方再次验收','确认范围');
 const names=['预约','报到','统计表'];
 for(let i=0;i<3;i++){
   const x=240+i*386,y=348,p=bounce(t,.14+.6*i,.71+.6*i);
   const good=i<2,color=good?SEA:fail>.3&&!test?'#b74332':BLUE;
   local(x,y,()=>{
    box(-148,-140,296,265,26,'#17619721');box(-148,-147,296,265,26,W);
    ftext(names[i],0,-97,33,DARK);
    if(i===0){
     box(-89,-54,178,119,15,'#dcf2fc');box(-89,-54,178,32,9,BLUE);
     for(let j=0;j<10;j++)disk(-64+j%5*32,-1+Math.floor(j/5)*38,11,j===7?SEA:W);
     tick(0,37,13,W)
    }else if(i===1){
     box(-88,-51,176,122,15,'#e6f4f1');disk(-30,-7,19,'#ecaa76');
     box(-60,15,60,38,15,BLUE);tick(37,6,40,SEA);
    }else{
     for(let j=0;j<4;j++){
       box(-86+j*44,-50,38,31,7,j===3&&!fix?'#f5d4c5':BLUE);
       for(let l=0;l<3;l++)box(-86+j*44,-12+l*29,38,21,6,j===3?fix>.5?'#9fdfcc':'#fae3d9':'#daeaf7');
     }
     if(fix<.48)cross(64,26,46,RED);else tick(64,26,35,SEA)
    }
    if(good&&check>.25+i*.33){
     const u=bounce(t,4.77+i*.79,5.2+i*.79);
     local(101,72,()=>{disk(0,0,33,SEA);tick(0,0,35,W)},u)
    }
   },.89+.11*p,0,.5+.5*p);
   const tag=good?(check>.25+i*.33?'已签收':'功能可用'):test>.56?'待重新验收':fix>.52?'已补齐，待复检':fail>.32?'拒收原因 · 少一列':'缺少一列';
   capsule(tag,x,522,28,good&&check<.12?DEEP:W,good&&check<.12?W:color,346,24,52);
 }
 let a=stepEase(t,5,6.3),b=stepEase(t,8.45,9.18);
 hero(434+384*a,377-66*sin(PI*a)+14*b,.73,b>.65&&!fix?'worried':test>.52?'happy':'bright',a?1:-1,.035,'point');
 return true;
}
function scopeDoor(){
 const t=secs,p=stepEase(t,.35,3.35),vote=stepEase(t,3.65,6.74);
 const reveal=stepEase(t,8.45,9.75),rule=stepEase(t,12,13.33);
 landscape(3,chapterAge*13+77*reveal);
 setHeader('十个人里九个点头，能通过吗？',t<8.59?'合同写明两秒内开门，实测需要三秒':'检查按约定条件，接受要看授权和验收标准','验收标准');
 box(119,211,321,330,30,'#202e49');box(138,230,283,291,18,'#fff3c9');
 clip(138,230,283,291,17,()=>{
  for(const i of [-1,1]){
   box(i<0?135-146*p:283+146*p,227,142,305,0,'#6b92c7')
  }
  hero(279,402-20*p,.93,p>=.97?'surprise':'think',1,-.08,'wave')
 });
 capsule('门禁',279,224,30,W,DEEP,149,22,55);
 box(499,213,300,323,28,W);
 ftext('开门用时',649,260,29,DEEP);
 disk(649,386,83,'#edf5fc');
 arc(649,386,86,-.5,-.5+4/3,SEA,11);
 if(t>2.35)arc(649,386,86,-.5+4/3,-.5+mx(4/3,p*2),RED,11);
 ftext((p*3).toFixed(1)+' 秒',649,383,33,p>.67?RED:DEEP);
 let a=p*TAU-PI*.5;disk(649+86*cos(a),386+86*sin(a),11,DARK);
 ftext('要求 ≤ 2 秒',649,503,26,DEEP);
 if(vote>.02)local(1029,370,()=>{
   box(-174,-156,348,322,31,W);
   ftext('现场意见',0,-112,30,DEEP);
   for(let i=0;i<10;i++){
    let x=-117+i%5*59,y=-45+66*Math.floor(i/5);
    let ok=i<9&&vote>(i+1)*.097;
    disk(x,y,23,ok?SEA:'#e5edf8');if(ok)tick(x,y,23,W)
   }
   capsule(reveal>.36?'仍未达标':'9 人同意',0,101,30,W,reveal>.36?RED:DEEP,300,25,58);
   if(rule>.8)cross(153,-116,38,RED)
 },.94+.06*vote,0,stepEase(t,3.63,4.18));
 return true;
}
