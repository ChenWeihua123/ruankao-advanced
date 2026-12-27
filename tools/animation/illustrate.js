
function face(x,y,s=1,kind=0,look=0,act='idle',speak=false){
 const f=kind%6,skin=['#ffbb86','#ad6547','#ee9b68','#ffbf88','#df9064','#bd7752'][f],hair=['#173854','#172e45','#663d39','#162f4c','#583d37','#242c4b'][f],coat=[OCEAN,TEAL,ORANGE,'#7765ce','#1f8199','#3767bd'][f];
 const girl=[0,2,5].includes(f),glasses=[1,2,5].includes(f),hat=f===4;
 let tm=secs+f*.58,breathe=sin(tm*3)*1.9,blink=((tm+.25)%3.03<.095),tilt=look*.06+sin(tm*2.2)*.016;
 const gesture=act==='wave'||act==='point', stride=act==='walk'?sin(tm*10.5):0;
 const bob=abs(stride)*5;
 local(x,y,()=>{
 oval(0,0,53,8,'#20395818');
 for(const b of [-1,1]){
   let x0=b*14,x1=x0+23*stride*b;
   line(x0,-68,x1,-12,hair,23);
   box(x1-13,-14,32,14,6,INK);box(x1-12,-4,32,4,2,W);
 }
 local(0,breathe-bob,()=>{
  if(girl){box(-42,-194,81,91,31,hair);if(f===0)disk(-18,-195,21,hair)}
  box(-37,-126,74,76,23,coat);box(-33,-81,66,28,3,coat);
  poly([-14,-125,0,-103,16,-125],W);box(-9,-140,19,27,8,skin)
  const hx=32,hy=-109;
  for(let b of [-1,1]){
   const high=gesture&&b===1;
   let ex=high?61:46+4*stride*b,ey=high?(act==='wave'?-128:-90):-80+b*4,
       tx=high?(act==='wave'?64+8*sin(tm*6.9):95+3*sin(tm*4.7)):43+stride*b*16,ty=high?(act==='wave'?-167:-112):-59+b*3;
   if(act==='think'&&b===1){ex=52;ey=-89;tx=20;ty=-139}
   if(act==='hold'){ex=52;ey=-86;tx=41;ty=-93}
   line(b*hx,hy,b*ex,ey,coat,22);line(b*ex,ey,b*tx,ty,coat,20);disk(b*tx,ty,10,skin);
   if(high&&act==='point')line(b*tx,ty,tx+13,ty-5,skin,8)
  }
  if(act==='hold'){
   box(-43,-112,86,52,8,CHAR);box(-38,-108,76,44,4,SKY);disk(0,-86,9,W);
   for(let b of [-1,1])disk(39*b,-89,8,skin)
  }else{
   line(-13,-118,0,-89,W,2.8);line(14,-118,0,-89,W,2.8);
   box(-9,-92,18,22,3,W);box(-5,-87,10,6,1,GOLD);line(-5,-77,5,-77,STEEL,2)
  }
  local(0,-158,()=>{
   disk(0,-7,39,hair);disk(-33,3,7,skin);disk(33,3,7,skin);
   box(-32,-33,64,68,30,skin);
   if(girl){
    local(-15,-27,()=>oval(0,0,27,13,hair),1,-.55);
    local(24,-26,()=>oval(0,0,17,12,hair),1,.68)
   }else{
    box(-34,-40,68,20,9,hair);disk(-33,-23,9,hair);disk(33,-25,8,hair);
    if(f===1)for(let i=-2;i<=2;i++)disk(i*14,-35+abs(i)*3,13,hair);
    else poly([-19,-39,-6,-31,18,-10,33,-16,29,-38],hair)
   }
   if(hat){box(-35,-45,70,30,22,GOLD);box(-38,-26,82,9,4,ORANGE);box(-5,-46,10,20,4,'#ffe1a1')}
   local(look*4,1,()=>{
    for(let b of [-1,1]){
     let xx=b*13;
     line(xx-4.5,-11-b,xx+4,-11+b,hair,2.4);
     if(blink)line(xx-3,-2,xx+3,-2,INK,2.5);else oval(xx+look,-1,3.3,4.4,INK);
     if(glasses)disk(xx,-1,10,null,INK,2.4)
    }
    if(glasses)line(-2,-2,2,-2,INK,2);
    if(speak&&sin(secs*18)>.2)oval(1,15,6,3+3*abs(sin(secs*12)),INK);else arc(1,9,8,.18,.82,INK,2.6)
   })
  },1,tilt)
 })
 },s)
}
function city(x,y,w,h,c=SKY,off=0){
 for(let i=-2;i<ceil(w/82)+2;i++){
  let a=x+i*82-((off%82)+82)%82;let m=h*(.2+.78*((i*33+421)%13)/12);
  box(a,y-m,76,m,5,c);
  for(let j=1;j<=4;j++)if(j*21+12<=m){for(let k=0;k<3;k++)box(a+12+20*k,y-m+19*j-5,10,9,1,'#ffffff80')}
 }
}
function cloud(x,y,s=1,c=W){
 local(x,y,()=>{box(-50,-15,100,31,15,c);disk(-11,-16,24,c);disk(17,-12,19,c);disk(-31,-7,14,c)},s)
}
function plant(x,y,s=1){
 local(x,y,()=>{
  line(0,-12,0,-92,SEA,5);local(-18,-62,()=>oval(0,0,24,10,SEA),1,.52);
  local(21,-83,()=>oval(0,0,28,13,TEAL),1,-.65);local(-10,-95,()=>oval(0,0,22,11,'#4abc9a'),1,.92);
  local(16,-47,()=>oval(0,0,22,10,TEAL),1,-.51);poly([-26,-43,26,-43,20,0,-19,0],ORANGE);box(-30,-46,60,9,2,'#ffa45f')
 },s)
}
function truck(x,y,s=1,c=OCEAN,move=1,bus=false){
 local(x,y,()=>{
  oval(0,2,160,10,'#2249701a');
  box(-148,-53,294,30,8,INK);
  if(!bus){
   poly([36,-128,94,-128,134,-83,139,-44,36,-44],c);
   poly([54,-115,88,-115,117,-82,54,-82],W);
   line(89,-113,112,-87,SKY,6);
   box(-143,-154,168,111,9,W);box(-138,-66,164,22,4,pl[3]);
   local(-57,-108,()=>{for(let i=0;i<3;i++){
    let a=i*TAU/3;line(-cos(a)*23,-sin(a)*23,cos(a)*23,sin(a)*23,c,4.5)
   }});box(54,-73,23,5,2,W)
  }else{
   box(-147,-141,285,103,17,c);
   for(let j=0;j<6;j++){box(-136+j*45,-125,36,42,5,SKY);poly([-134+j*45,-121,-124+j*45,-121,-106+j*45,-88,-116+j*45,-88],'#f4fbff9b')}
   box(-145,-71,283,9,3,W);box(16,-127,41,91,7,INK);box(21,-121,31,49,3,SKY);
  }
  box(130,-66,13,16,4,GOLD);box(136,-41,14,11,3,W);
  for(let b of [-1,1]){disk(b*93,-26,27,CHAR);disk(b*93,-26,15,W);local(b*93,-26,()=>{
   disk(0,0,6,STEEL);line(-10,0,10,0,STEEL,3);line(0,-10,0,10,STEEL,3)
  },1,secs*4*move)}
 },s)
}
function clock(x,y,r,t,bg=W,c=INK){
 disk(x,y,r,bg,c,r*.074);
 for(let j=0;j<12;j++){let u=cos(TAU*j/12),v=sin(TAU*j/12);line(x+u*r*.78,y+v*r*.78,x+u*r*.88,y+v*r*.88,c,r*.048)}
 let a=TAU*t;
 line(x,y,x+sin(a)*r*.67,y-cos(a)*r*.67,ORANGE,r*.078);
 line(x,y,x+sin(a/12+1.9)*r*.42,y-cos(a/12+1.9)*r*.42,c,r*.095);disk(x,y,r*.079,c)
}
function bookicon(x,y,s=1,c=OCEAN,slant=0){
 local(x,y,()=>{
  box(-39,-49,79,104,7,c);
  box(-33,40,73,11,4,W);line(-23,-42,-23,34,'#ffffff70',3);box(-12,-24,40,18,4,W);box(-7,-18,30,5,2,SKY);
  poly([17,16,29,16,29,43,23,37,17,43],GOLD)
 },s,slant)
}
function sheet(x,y,s=1,c=OCEAN,sign=false){
 local(x,y,()=>{
  box(-45,-54,90,108,8,W,INK,3);
  box(-30,-40,42,12,3,c);
  bars(-29,-16,58,SKY);
  if(sign){disk(28,27,24,SEA);tick(28,27,21)}
  else{box(-29,36,33,6,2,c)}
 },s)
}
function water(x,y,s=1,c=OCEAN){
 local(x,y,()=>{z.beginPath();z.moveTo(0,-47);z.bezierCurveTo(-8,-28,-34,-11,-34,11);z.bezierCurveTo(-34,54,34,54,34,11);z.bezierCurveTo(34,-10,8,-26,0,-47);fill(c);arc(2,12,21,.55,.93,W,4)},s)
}
function packet(x,y,s=1,c=GOLD){
 local(x,y,()=>{
  box(-49,-40,98,87,7,c);poly([-49,-39,-30,-58,30,-58,49,-39],'#ffd88c');
  box(-9,-40,18,27,2,'#fff1c8');box(-36,8,36,26,2,W);line(-30,15,-9,15,INK,2);line(-30,25,-13,25,INK,2);
  line(-47,1,47,1,'#9a582722',2)
 },s)
}
function tower(x,y,s=1,c=OCEAN,mark=null){
 local(x,y,()=>{
  box(-65,-78,130,94,4,W);line(-67,16,67,16,INK,5);
  for(let k=-2;k<=2;k++)box(k*25-7,-56,14,68,2,c)
  box(-74,-76,148,13,3,INK);poly([-77,-80,0,-127,77,-80],c);disk(0,-97,9,W)
  if(mark)label(mark,0,-6,INK,W,25,144,6);
 },s)
}
function dots(x,y,step,rows,cols,c='#14356520',r=2){
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)disk(x+i*step,y+j*step,r,c)
}
function monitor(x,y,s,c=INK){
 local(x,y,()=>{box(-11,42,22,26,3,c);box(-50,63,100,8,4,c);box(-83,-63,166,113,9,c);box(-74,-54,148,91,4,W);disk(0,44,3,GOLD)},s)
}
function cardstrip(x,y,s,c=TEAL){
 local(x,y,()=>{box(-61,-38,122,77,9,c);box(-60,-19,120,12,2,INK);box(-44,12,25,12,2,W);line(-7,18,35,18,W,4)},s,-.15)
}
function keyhole(x,y,s=1,c=OCEAN,open=false){
 local(x,y,()=>{arc(open?-43:0,-13,22,1,2,INK,10);line(open?-65:-22,-13,open?-65:-22,1,INK,10);line(open?-21:22,-13,open?-21:22,2,INK,10);box(-38,-7,76,64,11,c);disk(0,18,9,W);box(-4,20,8,19,2,W)},s)
}
function bag(x,y,s,c=GOLD){
 local(x,y,()=>{arc(0,-23,29,1,2,INK,7);box(-55,-24,110,76,9,c);box(-54,2,108,7,3,INK);box(-10,-3,20,17,4,W)},s)
}
function bookstack(x,y,s=1,count=3,anim=0){
 local(x,y,()=>{for(let i=0;i<count;i++){let y1=-(i+1)*28;let p=anim?plus(i*.15,.3):1;
  local((i%2?8:-4)+(p-1)*35,y1,()=>{let c=[OCEAN,GOLD,TEAL,ORANGE,LILAC][i%5];box(-62,0,124,25,5,c);box(-49,4,109,17,4,W);line(-40,12,51,12,LIGHT,2)},1,0,p)
 }},s)
}

