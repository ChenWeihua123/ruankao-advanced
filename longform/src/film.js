// The 1-point character can leave a solution, turn around in time, follow a path, and return.
// All cues use seconds on Remotion's frame clock, including the sub-second reactions.
const fi={blue:'#3563bf',blue2:'#264c9a',sky:'#e3f4fc',light:'#eaf1fe',deep:'#173857',
 gold:'#ffbf32',ink:'#202e49',red:'#d95147',orange:'#ee8949',mint:'#bcebdd',green:'#167664',
 teal:'#179a91',lav:'#7368ba',lemon:'#ffedb7',grey:'#d9e6f2',quiet:'#587080'};
function fpCard(x,y,w,h,r=26,c=W,depth=7,under='#1a416619'){
 box(x-w/2,y-h/2+depth,w,h,r,under);box(x-w/2,y-h/2,w,h,r,c)
}
function fpBand(a,b,t=age){return stepEase(t,a,b)}
function fpWords(t,x,y,sz=29,c=INK,w=960,align='center',bold=true){
 return ftext(t,x,y,sz,c,bold,align,w);
}
function fpLabel(t,x,y,sz=27,back=fi.deep,fg=W,w=860,p=22){
 return capsule(t,x,y,sz,fg,back,w,p,sz*1.83)
}
function fpCoin(x,y,s=1,mood='bright',turn=1,rot=0,bend=0,stance='float',tone=1){
 let t=chapterAge,p=sin(t*11),float=stance==='float'?5*sin(3.28*t):stance==='run'?-abs(p)*9:0;
 const squish=clamp(bend,-1,1);
 local(x,y+s*float,()=>{
   const active=stance==='run'||stance==='climb',happy=mood==='happy';
   for(let k of [-1,1]){
    local(k*17,49,()=>{
     box(-5,1,10,24,5,'#bc682d');box(-8,16,26,13,7,DARK);box(-8,25,26,4,2,'#2b5b7e')
    },1,k*(active?p*.91:stance==='leap'?.48:.07));
    let point=(k===1&&stance==='point')||(k===-1&&stance==='left'),raise=stance==='leap'||stance==='stop'||(stance==='wave'&&k===-1);
    local(k*48,7,()=>{
     box(-5,0,10,34,5,'#c96d27');disk(0,35,10,fi.deep);
     box(-7,30,14,11,5,W);disk(0,37,7,W);
     if(point)box(-5,37,8,18,4,W);
     else disk(k*7,33,4,W)
    },1,k*(point?-1.37:raise?(-2.25+.12*sin(t*7)):-.54+(active?p*.8:sin(t*3)*.12)))
   }
   disk(2,7,58,'#d88024');disk(0,0,58,'#ffa72e');disk(-1,-2,54,'#ffe58c');
   disk(0,-1,48,'#ffc839');disk(3,2,44,'#ffca32');
   arc(-1,-2,53,1.09,1.41,'#fff4c1',5.3);disk(5,-53,2.7,W);
   const look=turn*3;
   // Raised mark and relief shadow use the same silhouette at all scales.
   for(let i=1;i>=0;i--){
    local(0,-29+i*2,()=>{
     const c=i?'#e68e20':'#fff9d8';
     box(-4,-13,10,23,4,c);box(-12,6,25,7,4,c);line(-9,-5,1,-10,c,6)
    });
   }
   let close=wrapN(t+.29,3.29)<.13||happy||mood==='squint';
   for(let k of [-1,1]){
    let ix=look+k*19;
    oval(k*33+look*.5,18,8,5,'#f68154');
    if(close)arc(ix,7,6.5,1.08,1.94,DARK,4.5);
    else{oval(ix,4,5.9,8.4,DARK);disk(ix-1.6,1.7,2.1,W)}
    if(['think','gasp','stop'].includes(mood))local(ix,-8,()=>box(-7,-2,13,4,2,DARK),1,(mood==='stop'?-.33:.28)*k);
   }
   if(mood==='gasp')oval(look,22,6,8,DARK);
   else if(mood==='think')box(look-6,19,12,4,2,DARK);
   else if(mood==='stop')arc(look,25,8,1.06,1.93,DARK,4);
   else if(mood==='talk'){
    const h=5.6+3.4*sin(t*24);oval(look,21,8,h,DARK);oval(look,21+h*.55,5,2.2,'#f58965');
   }else{
    z.beginPath();z.moveTo(look-11,16);z.lineTo(look+11,16);
    z.bezierCurveTo(look+9,33,look-10,33,look-11,16);fill(DARK);oval(look,24,5.5,2.5,'#ff8067')
   }
 },s*(1+.15*squish),rot+.025*sin(t*3),tone,s*(1-.14*squish))
}
function fpBurst(x,y,d,t,amount=14){
 for(let i=0;i<amount;i++){
   let r=clamp(t-i%4*.025),l=d*(.36+.7*out(r)),a=TAU*i/amount+.2;
   let c=[W,GOLD,'#ef7660','#2698da'][i%4],p=sin(r*PI);
   local(x+cos(a)*l,y+sin(a)*l+50*r*r,()=>i%3?sparkle(0,0,15,c):box(-5,-12,10,24,3,c),p,a+2*r)
 }
}
function fpMarker(x,y,s=1,rot=.7,clr=fi.blue){
 // Pencil rotates around its writing point.
 local(x,y,()=>{
   box(-18,-191,36,152,6,clr);
   box(-18,-208,36,31,10,'#fb867a');box(-18,-184,36,15,4,fi.deep);
   box(-11,-165,7,126,3,'#ffffff71');
   poly([-18,-43,18,-43,0,0],'#f4c08b');
   poly([-8,-18,8,-18,0,1],DARK)
 },s,rot)
}
function fpTimer(x,y,r,p,back=false,night=false){
 local(x,y,()=>{
  disk(4,8,92,'#12395b27');disk(0,0,93,back?fi.blue:fi.deep);disk(0,0,82,W);
  for(let i=0;i<12;i++){
   const a=i*PI/6-PI/2,rr=i%3?68:63;
   line(cos(a)*rr,sin(a)*rr,cos(a)*73,sin(a)*73,i%3?'#afc7d9':fi.blue,i%3?4:6)
  }
  const a=(night?-.375+(p-.5)/4:-.39+p)*TAU,b=(night?.25+(p-.5)*3:p*3)*TAU;
  line(0,0,cos(a)*43,sin(a)*43,DARK,10);line(0,0,cos(b)*55,sin(b)*55,fi.red,7);
  disk(0,0,10,GOLD);
 },r/93)
}
function fpTear(x,y,s=1,period=0){
 local(x,y,()=>{
   fpCard(0,0,222,196,28,W,12,'#27527142');
   const cal=(when)=>{
    box(-111,-99,222,65,25,when?fi.teal:fi.red);box(-111,-72,222,43,0,when?fi.teal:fi.red);
    box(-111,-28,222,95,0,W);box(-111,26,222,71,27,W);
    fpWords(when?'今天':'明天',0,26,61,when?fi.green:fi.red,175);
    for(let a of [-1,1]){
     box(-8+57*a,-118,16,42,8,fi.deep);disk(57*a,-83,11,fi.deep)
    }
   };cal(true);
   if(period<1)local(0,94*period-260*sin(PI*period),()=>cal(false),1-.58*period,-.8*period,1-stepEase(period,.65,1));
 },s)
}
function fpPaper(x,y,w,h,rot,fn,colr=W){
 local(x,y,()=>{
   fpCard(0,0,w,h,21,colr,10,'#23456823');
   box(-w*.5+20,-h*.5+19,8,h-41,4,'#e2eff8');
   for(let j=0;j<=6;j++)disk(-w*.5+24,-h*.5+30+(h-60)*j/6,5,'#b6d5e8');
   fn()
 },1,rot)
}
function fpInkCircle(x,y,rx,ry,p,color=fi.red,lw=7){
 let a=-.55*PI,b=a+2.11*PI*p;
 if(p>0){z.beginPath();z.ellipse(x,y,rx,ry,-.079,a,b);stroke(color,lw)}
 return [x+rx*cos(b)*cos(.079)+ry*sin(b)*sin(.079),y+ry*sin(b)*cos(.079)-rx*cos(b)*sin(.079)]
}
function fpWorld(id=0,d=1){
 landscape(id,chapterAge*19+ph*177*d);
}
function fpHook(){
 const t=chapterAge,u=(a,b)=>stepEase(t,a,b);
 const shiftA=pathEase(t,1.48,2.25),shiftB=pathEase(t,6.15,6.93);
 const shiftC=pathEase(t,9.8,10.66);
 const mid=shiftA-shiftB;
 const phase=shiftA+shiftB+shiftC;
 landscape(0,t*29+phase*1020);
 // A torn ticket at a lost-property counter rings out in the very first frame.
 if(shiftA<1)local(-shiftA*1390,0,()=>{
   const pos=.16+.84*bounce(t,-.24,.51);
   local(525,333,()=>{
    for(let i=0;i<17;i++)local(0,0,()=>poly([139,-4,922,-60,922,65,139,8],'#ffffff50'),1,i*TAU/17+.12*t);
   });
   local(572,317,()=>{
    fpCard(0,0,810,322,47,W,13,'#277cab41');
    box(-406,-160,44,321,19,fi.blue);box(-383,-160,26,321,0,fi.blue);
    for(let j=0;j<8;j++)disk(-360,-129+j*37,7.5,W);
    for(let i=0;i<4;i++){
     let a=bounce(t,-.13+.095*i,.29+.095*i);
     local(-262+153*i,4+(1-a)*49,()=>fpWords('失物招领'[i],0,0,132,i===3?fi.blue:DARK),.85+.15*a,.025*(2-i),.75+.25*clamp(a))
    }
    fpLabel('来  自  明  天  的  考  场',-37,117,26,'#e5f4ff',fi.blue2,510,30);
    fpLabel('紧急广播',-250,-148,33,fi.red,W,273,36);
    local(247,-144,()=>{box(-16,-32,32,67,14,'#ffca49');box(-7,-23,15,45,7,'#ed9a22');box(0,-19,8,47,4,'#ffdf82')},1,.21);
   },.92+.08*pos,-.048+.016*sin(t*3));
   local(128,418,()=>{
    box(-27,-4,34,99,12,fi.blue2);box(-70,-40,105,75,29,fi.red);
    poly([-10,-40,68,-83,68,82,-10,37],'#ff896a');oval(68,0,22,84,'#d95543');oval(68,0,14,65,'#ffe4ae');
    for(let i=-1;i<=1;i++)line(108,43*i,138+9*sin(16*t),58*i,fi.red,10);
   },.82,-.46);
   hero(330,526,.94,'surprise',1,.08,'wave')
 });
 if(shiftA>.001&&shiftB<1)local((1-shiftA-shiftB)*1390,0,()=>{
   fpPaper(326,358,424,427,-.063,()=>{
    fpWords('考场 · 进度题',-134,-154,36,DARK,314,'left');
    for(let i=0;i<3;i++)box(-140,-101+i*38,[262,168,205][i],14,7,'#d9e6ef');
    box(-141,24,241,62,16,fi.light);fpWords('我的答案',-21,55,32,fi.blue2,182);
    if(t>3.07){
     const v=bounce(t,3.08,3.45);
     local(42,139,()=>fpLabel('−1 分',0,0,43,fi.red,W,220,44),v,-.09);
    }
   });
   const cal=stepEase(t,4.18,4.98);
   fpTear(988,360,1.39,cal);
   fpTimer(663,396,79,-u(2.7,5.4)*.73,true);
   local(656,517,()=>{for(let i=0;i<3;i++){let x=76-72*i;poly([x+22,-20,x-18,0,x+22,20],i===Math.floor(t*6)%3?GOLD:W)}});
   if(t>3.52){
      const v=u(3.52,5.07);
      z.setLineDash([6,17]);z.beginPath();z.moveTo(464,321);
      for(let i=1;i<=42;i++){const j=i/42*v;z.lineTo(464+482*j,321-159*sin(j*PI)-5*j)}stroke(W,8);z.setLineDash([]);
   }
 });
 // The copied result physically repeats. The yellow point blocks the next stroke.
 if(shiftB>.001&&shiftC<1)local((1-shiftB-shiftC)*1390,0,()=>{
   fpPaper(677,354,758,464,.022,()=>{
    fpWords('正确答案',-274,-174,37,fi.deep,252,'left');
    box(-275,-130,584,5,3,'#d7ebf5');
    for(let i=0;i<3;i++){
     const h=stepEase(t,6.09+i*.54,6.76+i*.55),y=-74+i*99;
     box(-269,y+35,562,3,1,'#cbe2f2');
     if(h>0)clip(-280,y-39,331*h,75,1,()=>{
      fpWords('43 天',-256,y,52,fi.blue,275,'left');
      tick(-40,y,38,fi.teal);
     });
    }
    if(t>8.45){
     const v=u(8.47,8.85);
     local(129,18,()=>{disk(0,0,98,'#ffede6');disk(0,0,79,fi.red);box(-29,-36,20,72,9,W);box(9,-36,20,72,9,W)},bounce(t,8.46,8.82),-.09*(1-v))
    }
   });
   let p=wrapN((t-6.1)/.54,1),stop=u(7.78,8.28);
   let px=mix(406+p*251,969,stop),py=mix(278+clamp(Math.floor((t-6.07)/.54),0,2)*99,321,stop);
   fpMarker(px,py-15*sin(p*TAU)*(1-stop),1.37,.78-.46*stop,fi.blue);
   if(t>8.26)fpBurst(801,360,156,ramp(t,8.26,9.34),9);
   hero(1114,487,1.12,stop>.8?'think':'surprise',-1,-.09,'stay');
 });
 if(shiftC>.001)local((1-shiftC)*1390,0,()=>{
   const m=u(11.82,13.07);
   fpPaper(651,357,963,450,-.02,()=>{
    fpWords('第一处想错的地方',-395,-157,42,fi.deep,713,'left');
    box(-388,-109,560,5,3,'#e1eef7');
    const j=u(11.61,12.27);
    trail(-310,60,-117,60,1,fi.blue,17,false);
    trail(-117,60,0,-36,1,fi.blue,17,false);trail(0,-36,262,-36,1,fi.blue,17);
    trail(-117,60,0,153,j,fi.teal,17,false);
    trail(0,153,262,153,u(12.2,12.84),fi.teal,17);
    disk(-117,60,24,fi.blue2);disk(-117,60,11,W);
    fpLabel('42 天',341,-36,37,fi.blue2,W,177);
    if(t>12.5)local(341,153,()=>fpLabel('43 天',0,0,37,fi.green,W,177),bounce(t,12.5,13.02));
    const ring=u(13.08,13.72);
    const [xx,yy]=fpInkCircle(340,153,100,56,ring);
    let outp=u(13.7,14.65);
    fpMarker(mix(-117,xx,m)+337*outp,mix(47,yy,m)-52*outp,1.16,.85+.395*m+.16*sin(3*t)+.37*outp,fi.red);
    if(t>12.67)local(-117,-12,()=>fpWords('还要等谁？',0,0,31,fi.red,216),bounce(t,12.67,13.19),-.04);
   });
 });
 let x,y,scale,style,act,turn=1,squash=0,r=0;
 if(t<2.97){
   let j=pathEase(t,1.55,2.52);
   let land=u(.4,.74),who=bounce(t,-.08,.5);
   x=1030-557*j+65*(1-who);y=374-87*j-89*sin(j*PI)-122*(1-land);
   scale=(1.64+.37*who)*(1-.42*j);squash=sin(PI*u(.50,.83));style=t>1.68?'gasp':'happy';act='leap';turn=-1;r=.12-.35*j;
   fpBurst(x,y,164,ramp(t,.31,1.1));
 }else if(t<6.65){
   let j=pathEase(t,3.05,5.42),go=stepEase(t,5.65,6.65);
   x=473+511*j-660*go;y=287-48*j-103*sin(j*PI)+107*go+38*sin(PI*go);
   scale=1.17-.19*j+.37*go;style=t>4.8?'happy':'gasp';act=t>5.52?'run':'leap';turn=t<5.15?1:-1;r=.21*sin(t*6);
   squash=sin(PI*u(5.2,5.52));fpBurst(986,234,114,ramp(t,5.1,5.93));
 }else if(t<10.2){
   const j=u(6.73,7.7);
   x=324-135*j;y=346-53*sin(PI*j)-55*j;
   scale=1.35+.15*j;style=t<7.3?'talk':t<8.84?'stop':'talk';act='stop';squash=sin(PI*u(7.56,7.94));
   r=.12*sin(t*5);if(t>7.62)rays(x,y-14,92,u(7.63,7.92),fi.red)
 }else{
   let j=u(10.2,11.52),m=u(12.28,13.15),jump=u(13.58,14.44);
   x=189+157*j+63*m;y=291-88*sin(PI*j)+221*j+25*m-30*sin(PI*jump);
   scale=1.5-.65*j;style=t<12.26?'think':'gasp';act=t<11.44?'leap':'point';r=-.06;
   if(t>12.63)fpBurst(525,415,70,ramp(t,12.71,13.65),8)
 }
 fpCoin(x,y,scale,style,turn,r,squash,act);
}
function fpDeskAtNight(){
 const t=age,rev=pathEase(t,0,2.01),spread=fpBand(2.46,4.48),ring=fpBand(5.83,6.87),copy=fpBand(8.17,10.71);
 box(0,0,1280,720,0,'#c7ddf7');box(0,390,1280,351,0,'#9ac6dc');
 const sx=192+53*sin(t*.26);
 local(sx,180,()=>{
  fpCard(0,0,325,306,32,W,11);box(-149,-140,298,282,23,'#3862a4');
  disk(8,-55,50,'#ffedb2');disk(-9,-69,46,'#3862a4');
  for(let i=0;i<7;i++)sparkle((i*53)%241-119,-123+i*77%173,6+3*sin(3*t+i),'#fffde7');
  for(let i=0;i<6;i++)box(-143+i*48,46-i*64%68,44,100+i*64%68,3,'#254e84');
  box(-155,110,310,33,0,W);box(32,-143,13,267,2,W);
 },1.03);
 for(let j=0;j<3;j++)box(40+j*450,440+91*j,299,6,3,'#84b3cd');
 local(640+496*rev,322-84*rev,()=>{
   fpTimer(0,0,205-103*rev,1.2*(1-rev)+.5,true,true);
   fpLabel(rev>.87?'昨晚 22:30':'时间倒回',0,254-104*rev,32,fi.deep,W,236,19)
 });
 let pivot=stepEase(t,1.16,2.18);
 local(559,352+(1-pivot)*690,()=>{
   fpPaper(171*spread,0,531,432,.1,()=>{
     fpWords('再抄一次',-22,-151,36,fi.blue2,232,'left');
     for(let i=0;i<4;i++)box(-188,-37+79*i,376,5,3,fi.grey);
     const text='正确答案    43 天';
     if(copy>0)clip(-49,-98,297*copy,67,2,()=>fpWords(text,-46,-67,35,fi.blue,287,'left'));
     if(copy===1)fpLabel('换张图呢？',74,21,35,fi.lemon,fi.deep,290);
   });
   fpPaper(-176*spread,23,460,445,-.115,()=>{
     fpWords('进度题',-164,-157,39,fi.deep,218,'left');
     for(let i=0;i<2;i++){
      let y=-59+71*i;
      trail(-150,y,55,y,1,i?fi.teal:fi.blue,13);
      fpWords(i?'43 天':'42 天',125,y,34,i?fi.green:fi.blue2);
     }
     fpWords('工期   42 天',-17,126,42,fi.red,302);
     const [px,py]=fpInkCircle(48,124,101,49,ring,fi.red);
     if(t>5&&t<7.84)fpMarker(px+159*stepEase(t,7.12,7.84),py-111*stepEase(t,7.12,7.84),1.16,.87,fi.red)
   });
 },1,(-.07+.49*(1-pivot)));
 if(rev>.3)hero(1162,517,.89,ring===1?'think':'bright',-1,-.075,'stay');
 let glide=fpBand(9.99,12.06),z1=fpBand(1.12,2.13),m=fpBand(4.7,6.33),h=fpBand(6.86,7.93);
 let x=397-243*z1+57*m+693*h-216*glide,y=545-30*z1-16*m-3*h-26*glide-196*sin(PI*h)-21*sin(PI*glide);
 if(t<2.06){x+=12*sin(17*t);y-=45*sin(8*t)}
 if(t>7.66){
  // Keep the nib on the moving baseline, then lower that very same pencil onto the desk.
  const p=stepEase(t,10.68,11.58),dx=-42+275*copy,dy=-55+14*sin(51*copy);
  fpMarker(mix(729.58+dx*cos(.03)-dy*sin(.03),821,p)+45*sin(PI*p),mix(340.04+dx*sin(.03)+dy*cos(.03),502,p),
    1.02-.1*p,.43+.931*p,fi.blue)
 }
 fpCoin(x,y,.85+.075*sin(3*t),glide>.5?'talk':ring===1?'think':'gasp',h>.4?-1:1,-.17*glide+.05*sin(t),0,h>0&&h<1?'leap':'float');
 if(t>11.5)fpBurst(689,453,100,ramp(t,11.78,12.67),8);
}
function fpPointer(x,y,d=0,mag=1){
 if(d>0&&d<1)disk(x,y,13+58*d,'#ffba454c');
 const k=sin(d*PI);
 local(x,y,()=>{
  poly([0,2,4,47,16,35,26,54,36,49,25,30,43,29],fi.deep);
  poly([5,11,8,37,17,28,28,47,30,46,20,26,32,25],W)
 },mag*(1-k*.23),-.18)
}
function fpMonitor(x,y,width,height,fn){
 local(x,y,()=>{
  box(-90,height/2-12,180,44,10,'#769cba');
  box(-143,height/2+24,286,16,8,'#3b6687');
  fpCard(0,0,width+30,height+30,35,'#244460',7);
  box(-width/2,-height/2,width,height,23,'#f7fafe');
  clip(-width/2,-height/2,width,height,23,()=>{
   fn(width,height)
  });
 });
}
function fpBrand(x,y,scale=1,color=fi.deep,tag=true){
 local(x,y,()=>{
  mark(0,0,1.32);
  ftext('知序',38,-1,39,color,true,'left',90);
  if(tag){box(139,-15,3,30,1,'#8bafd5');fpWords('软考高级研习室',160,0,31,color,290,'left')}
 },scale);
}
function fpRow(x,y,w,h,text,chosen=false,icon='',font=28){
 const c=chosen?fi.blue:fi.quiet;
 box(x,y-h*.5,w,h,13,chosen?fi.light:W);
 const textX=x+(icon?68:23);
 if(icon){
   disk(x+33,y,17,chosen?fi.blue:'#d6e4f1');
   fpWords(icon,x+33,y,22,chosen?W:fi.blue2,28);
 }
 fpWords(text,textX,y,font,c,w-(textX-x)-18,'left');
}
function fpWelcome(){
 const t=secs,w=fpBand(-.34,1.58),open=stepEase(t,1.7,2.73),stop=stepEase(t,5.3,6.4),drop=stepEase(t,7.72,9.52),go=stepEase(t,11.96,13.49);
 fpWorld(0,1.81);
 fpMonitor(640,334+454*(1-w),922,438,(width,height)=>{
  box(-470,-220,940,80,1,W);box(-464,-142,928,2,1,fi.grey);
  fpBrand(-413,-178,.93);
  const name=['学习计划','趣味讲义','视频课表','高项专题'];
  if(open>0)local(0,345*(1-open),()=>{
   box(-458,-137,221,378,0,W);
   name.forEach((n,i)=>fpRow(-448,-79+i*72,201,58,n,i===3&&go>.39,String(i+1),27));
   fpWords('今天，从哪里开始？',-173,-66,42,fi.ink,544,'left');
   fpRow(-181,22,539,72,'第 1 章   信息化发展',stop<.8,'1',32);
   if(drop>0)local(82,130,()=>{
     fpCard(0,0,540,102,18,'#fff0c6',5);
     fpWords('一道错题',-219,-3,32,fi.deep,180,'left');
     trail(-43,0,49,0,drop,fi.blue,9);fpWords('关键路径',79,-3,32,fi.blue2,172,'left')
   },.89+.11*drop,.017*sin(2*t),drop);
   fpPointer(225-511*go,31+124*stop-25*go,ramp(t,13.29,13.87),1.22)
  },1,0,open);
  if(open<.95)local(0,36,()=>{
    mark(0,-30,3);fpWords('知序',0,71,50,fi.blue2)
  },1,0,1-open)
 });
 if(t>2.1&&t<5.22)local(640,63,()=>fpLabel('知序  ·  软考高级研习室',0,0,35,fi.deep,W,730,47),bounce(t,2.12,2.55),0,1-stepEase(t,4.71,5.22));
 // The bookmark skims the monitor bezel, then points at the topic link.
 const lift=stepEase(t,10.12,10.91),h=stepEase(t,10.78,12.02),land=stepEase(t,11.93,12.6);
 let xx=1146-1033*h,yy=461-406*lift+361*land;
 hero(xx,yy,1.23-.69*lift+.25*land,h<.6?'bright':'happy',h<.78?-1:1,.06-.17*sin(PI*h),lift>0&&land<1?'jump':'wave');
 fpCoin(125-24*drop+235*stepEase(t,11.85,13.43),487-102*sin(PI*drop)+60*drop,1.01-.35*drop,drop>.65?'happy':'think',1,.04,0,'float');
 if(t>13.27)fpBurst(259,474,115,ramp(t,13.27,14.37));
}
function fpRoutes(){
 const t=secs;let guide=stepEase(t,7.97,10.51),go=stepEase(t,11.84,14.83);
 fpWorld(1,1.7);
 setHeader('三条学习路线','带着进度题，走进信息系统项目管理师','',1);
 const xs=281,y0=383;
 fpLabel('知序',184,y0,36,fi.blue,W,192,39);
 for(let i=2;i>=0;i--){
  let y=251+i*132,a=stepEase(t,.08+i*.56,1.39+i*.56);
  let chosen=slot===1?i===0:slot===2?i===(slip<.54?1:2):slot>=3?i===0:false;
  const c=[fi.blue,fi.teal,fi.lav][i],colr=i>0&&guide>.87?'#88adc2':c;
  trail(xs,y0,459,y,a,colr,14,false);
  trail(459,y,624,y,a,colr,14);
  if(a>.2)local(877,y,()=>{
    fpCard(0,0,480,103,38,chosen?colr:W,6);
    disk(-184,0,33,chosen?W:c);
    fpWords(['项','架','析'][i],-184,-1,33,chosen?colr:W,51);
    fpWords(['信息系统项目管理师','系统架构设计师','系统分析师'][i],-128,0,33,chosen?W:DARK,308,'left');
    if(chosen)tick(202,0,26,W)
  },.89+.11*a,0,i&&guide>.68?.71:1);
 }
 disk(xs,y0,19,W);disk(xs,y0,10,fi.blue);
 let xx=303+231*guide+656*go,yy=321-144*guide-9*sin(PI*guide)+45*stepEase(t,14.56,14.89);
 fpCoin(xx,yy,.75-.405*guide+.405*stepEase(t,14.43,14.91),'bright',1,.07*sin(t*2),0,go>0&&go<1?'run':'float');
 hero(240+224*guide+44*go,503-182*guide-48*sin(PI*guide),.99,guide>.9?'happy':'think',1,-.08,'point');
 if(go>.1)fpLabel('动手算',413,486,32,fi.deep,W,218);
 if(go>.86)fpBurst(1168,208,94,ramp(t,14.15,15.19));
}
