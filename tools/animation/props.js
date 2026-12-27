function gear(x,y,r,fill=OCEAN,rot=0){
 local(x,y,()=>{for(let i=0;i<8;i++)local(0,0,()=>box(-11,33,22,18,4,fill),1,i*PI/4);
 disk(0,0,40,fill);disk(0,0,23,W);disk(0,0,14,INK)},r/50,rot)
}
function wifi(x,y,sz,c=OCEAN,t=secs){
 local(x,y,()=>{for(let i=0;i<3;i++){let p=(t*1.34-i*.204+30)%1;arc(0,0,15+i*13,1.24,1.76,p<.75?c:pl[3],6)}
 disk(0,1,5,c)},sz)
}
function cycleIcon(x,y,r,c=OCEAN){
 for(let i=0;i<3;i++){
  local(x,y,()=>{arc(0,0,r,.02,.48,c,7);poly([9,r-11,8,r+11,-10,r],c)},1,(secs*.39+i*TAU/3))
 }
}
function compass(x,y,s=1,a=.53){
 local(x,y,()=>{
  disk(0,0,58,W,INK,6);disk(0,0,46,pl[1]);
  for(let i=0;i<8;i++)local(0,0,()=>line(0,-38,0,-48,STEEL,3),1,i*PI/4);
  local(0,0,()=>{poly([0,-42,11,0,-11,0],RED);poly([-11,0,11,0,0,42],INK)},1,a);
  disk(0,0,5,W)
 },s)
}
function target(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  [53,43,32,21,12].forEach((r,i)=>disk(-4,4,r,i%2?W:c));let a=1-plus(.18,.58);
  local(a*37,-a*37,()=>{line(-3,3,52,-52,INK,5);
   poly([32,-33,32,-49,54,-71,54,-54,69,-54,48,-33],GOLD);disk(-4,4,5,INK)})
 },s)
}
function people(x,y,s=1){
 local(x,y,()=>{
  for(let i of [-1,1,0]){
   let xx=i*41,yy=abs(i)*9;
   let a=i===-1?TEAL:i===0?INK:OCEAN;
   disk(xx,yy-24,18,a,W,3);
   box(xx-28,yy-2,56,41,20,a,W,3);box(xx-27,yy+16,54,18,5,a)
  }
 },s)
}
function shield(x,y,s=1,c=TEAL,ok=true){
 local(x,y,()=>{
  z.beginPath();z.moveTo(0,-59);z.quadraticCurveTo(28,-40,52,-43);z.bezierCurveTo(56,9,44,39,0,61);z.bezierCurveTo(-44,39,-56,9,-52,-43);z.quadraticCurveTo(-28,-40,0,-59);fill(c);
  poly([0,-53,38,-37,0,-10],'#ffffff25');
  if(ok)tick(0,-1,41);else cross(0,0,37,W);
 },s)
}
function signboard(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-4,-61,8,121,4,INK);
  poly([-52,-45,38,-45,58,-29,38,-13,-52,-13],c);
  poly([-36,-4,52,-4,52,27,-36,27,-56,11],GOLD);
  arrow(-20,-29,25,-29,W,4,8);arrow(15,11,-23,11,INK,4,8);
  line(-24,59,23,59,INK,6)},s)
}
function pencil(x,y,s=1,rot=.43,c=GOLD){
 local(x,y,()=>{
  box(-12,-60,24,94,3,c);poly([-12,33,11,33,0,60],'#f6c997');poly([-5,48,5,48,0,60],INK);
  box(-12,-59,24,12,2,RED);box(-12,-48,24,8,0,INK);line(0,-36,0,29,'#ffffff69',4)
 },s,rot)
}
function coins(x,y,s=1,n=4,extra=true){
 local(x,y,()=>{
  for(let i=0;i<n;i++){let c=i%2?GOLD:'#ec9936';let off=extra?(1-plus(.12*i,.25))*21:0;
   box(-54,24-i*16-off,62,15,5,c);box(-12,26-i*16-off,5,11,2,'#fcd893')
  }
  if(extra){disk(26,1,35,ORANGE);disk(24,-2,35,GOLD);disk(24,-2,27,null,'#f5a02a',3);ftext('¥',24,-2,38,INK)}
 },s)
}
function question(x,y,s=1,c=GOLD,text='?'){
 local(x,y,()=>{
  disk(0,0,48,c);poly([-30,31,-39,56,-2,42],c);
  if(text==='✓')tick(0,-2,43,INK);else if(text==='×')cross(0,0,40,W);else ftext(text,1,-3,59,INK,true,'center',68)
 },s)
}
function flag(x,y,s=1,c=RED){
 local(x,y,()=>{line(-31,50,-31,-60,INK,6);disk(-31,-60,6,INK);
  let t=5*sin(secs*3);z.beginPath();z.moveTo(-28,-54);z.bezierCurveTo(8,-81+t,22,-25+t,56,-51);z.lineTo(55,-4);z.bezierCurveTo(16,18+t,10,-22+t,-28,-6);fill(c);
  poly([-56,58,-44,41,-20,41,-6,58],INK)
 },s)
}
function chartIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<4;i++){
   const h=[33,54,46,76][i]*(.6+.4*plus(.13*i));box(-57+i*30,50-h,21,h,4,i===3?TEAL:c)
  }
  chain([-57,-3,-23,-29,6,-20,48,-49],INK,6);arrow(8,-21,48,-49,INK,5,12);
  line(-66,50,62,50,INK,5)
 },s)
}
function abacus(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-47,-60,94,120,11,INK);box(-38,-51,76,29,5,AQUA);
  for(let i=0;i<4;i++)box(i*10-4,-43,6,14,2,SEA);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(-38+20*j,-12+i*16,15,12,3,j===3?GOLD:((i+j+Math.floor(secs*4))%5===0?c:W))
 },s)
}
function traffic(x,y,s=1,phase=0){
 local(x,y,()=>{box(-28,-73,56,148,13,INK);for(let i=0;i<3;i++)disk(0,-45+i*45,17,i===phase?[RED,GOLD,TEAL][i]:'#385371')},s)
}
function magnify(x,y,s=1,c=OCEAN){
 local(x,y,()=>{line(18,20,53,56,INK,16);disk(-8,-8,43,'#d9f6ffde',c,9);arc(-8,-8,27,1.02,1.41,W,6)},s)
}
function mail(x,y,s=1,c=OCEAN,open=false){
 local(x,y,()=>{
  if(open){poly([-60,-29,0,-72,60,-29],c);sheet(0,-19,.76,TEAL)}
  box(-62,-30,124,81,10,c);poly([-56,46,0,1,55,46],'#ffffff48');
  chain([-55,-21,0,16,56,-21],W,5)
 },s)
}
function database(x,y,s=1,c=OCEAN,v=0){
 local(x,y,()=>{for(let i=2;i>=0;i--){
  let yy=(i-1)*34-6+v*(i-1)*10;
  box(-49,yy,98,24,0,c);oval(0,yy+23,49,14,c);
  oval(0,yy,49,14,i===0?SKY:'#ffffff6b',W,2.6);disk(30,yy+22,4,(Math.floor(secs*3)+i)%4===0?GOLD:W)
 }},s)
}
function servers(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<3;i++){box(-58,-52+i*37,116,32,7,i===1?c:INK);
   for(let j=0;j<4;j++)box(-45+j*10,-43+i*37,5,14,2,'#dbe9ff');
   disk(40,-36+i*37,6,(Math.floor(secs*2.6)+i)%4===0?GOLD:TEAL)
  }
 },s)
}
function phone(x,y,s=1,c=OCEAN,symbol=''){
 local(x,y,()=>{
  box(-34,-64,68,128,12,INK);box(-28,-56,56,103,5,W);box(-12,-57,24,5,3,INK);
  if(symbol)ftext(symbol,0,-8,30,c,true,'center',46);
  else{disk(0,-18,17,c);tick(0,-18,20);box(-17,10,34,5,2,SKY);box(-19,21,38,5,2,SKY)}
  disk(0,55,4,LIGHT)
 },s)
}
function cog(x,y,s=1,c=OCEAN){
 local(x,y,()=>{gear(-15,5,45,c,secs*.63);gear(35,-34,22,TEAL,-secs*1.26)},s)
}
function satellite(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  poly([-19,57,0,-22,19,57],null,INK,6);chain([-9,23,14,40,-17,53],INK,4);
  disk(0,-22,13,c);
  for(let i=0;i<3;i++){let r=22+i*14;for(let j=0;j<=1;j++){
   arc(0,-23,r,j-.24,j+.24,((secs*1.15+i*.24)%1<.76?c:SKY),5)
  }}
 },s)
}
function locationPin(x,y,s=1,c=RED){
 local(x,y,()=>{
  oval(0,53,30,7,'#19295b24');let t=5*hover();
  local(0,t,()=>{disk(0,-15,41,c);poly([-34,6,0,49,34,6],c);disk(0,-17,16,W)})
 },s)
}
function busstop(x,y,s=1){
 local(x,y,()=>{box(-7,-48,14,113,4,INK);box(-47,-59,94,80,9,TEAL);box(-33,-42,66,40,6,W);
  for(let k=0;k<3;k++)box(-27+18*k,-36,15,19,2,INK);
  for(let b of [-1,1])disk(20*b,0,7,INK)
 },s)
}
function hospital(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-73,-23,146,87,4,c);box(-44,-62,88,126,6,W);box(-11,25,22,39,4,INK);
  box(-25,-39,50,16,5,RED);box(-8,-55,16,48,5,RED);
  for(let j=0;j<3;j++)for(let b of [-1,1])box(58*b-6,-11+j*22,11,12,2,SKY);
  for(let b of [-1,1])box(27*b-7,20,14,21,3,SKY);line(-80,66,80,66,INK,5)
 },s)
}
function roadbridge(x,y,s=1,c=OCEAN,signal=true){
 local(x,y,()=>{
  for(let i of [-1,1]){
   box(i*53-6,-64,12,104,3,INK);line(i*53,-57,0,19,c,4);line(i*53,-57,i*98,19,c,4);
   line(i*53,-57,i*26,19,c,3);line(i*53,-57,i*75,19,c,3)
  }
  box(-103,13,206,14,6,c);for(let i=-2;i<=2;i++)arc(i*40,42,20,0,1,TEAL,5);
  let xx=-84+(secs*35)%170;box(xx-13,-1,26,13,3,GOLD);disk(xx-8,11,4,INK);disk(xx+8,11,4,INK);
  if(signal)wifi(0,-32,.83,SEA)
 },s)
}
function factory(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-50,-72,20,82,5,INK);box(-53,-69,26,10,2,RED);
  poly([-70,54,-70,-26,-42,-7,-42,-32,-10,-8,-10,-36,22,-10,22,-37,65,-9,65,54],c);
  for(let j=0;j<5;j++)box(-57+23*j,1,16,18,2,SKY);
  box(-12,28,35,27,2,INK);line(-75,56,74,56,NIGHT,5)
 },s)
}
function fruit(x,y,s=1,c=RED,bad=false){
 local(x,y,()=>{
  local(-14,4,()=>oval(0,0,31,42,c),1,-.32);
  local(14,4,()=>oval(0,0,31,42,c),1,.32);
  arc(-14,-24,17,1.57,2.04,INK,5);
  local(11,-39,()=>oval(4,0,19,8,SEA),1,-.51);
  arc(-19,-6,17,1.11,1.49,'#ffffffbf',5);if(bad){disk(24,10,13,'#984b35');disk(14,23,5,'#743e2f')}
 },s)
}
function coffee(x,y,s=1,c=TEAL,lid=true){
 local(x,y,()=>{
  poly([-41,-35,41,-35,31,53,-31,53],W,INK,3);poly([-39,-21,39,-21,33,29,-33,29],c);
  disk(0,4,17,W);local(0,4,()=>{oval(0,0,8,12,'#985641');line(0,-10,0,10,W,2)},1,.51)
  if(lid){box(-48,-43,96,13,6,INK);box(-41,-52,82,13,4,INK)}
  for(let i=-1;i<=1;i++){let d=sin(secs*2.9+i)*4;bez(i*17,-59,i*17+d*2,-66,i*17-d*2,-72,i*17,-79,'#57769296',3)}
 },s)
}
function bread(x,y,s=1){
 local(x,y,()=>{
  box(-48,-26,98,79,17,ORANGE);oval(1,-22,61,34,ORANGE);box(-40,-22,80,67,12,'#ffe0a1');oval(0,-23,50,24,'#ffe0a1');
  for(let i of [-1,1]){disk(i*16,-3,4,INK);disk(i*26,7,5,'#eaa26f')}arc(0,1,11,.17,.83,INK,3)
 },s)
}
function neural(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  let pts=Array.from({length:6},(_,i)=>[cos(PI*i/3+secs*.12)*54,sin(PI*i/3+secs*.12)*54]);
  for(let i=0;i<6;i++){let a=pts[i],b=pts[(i+2)%6];line(...a,...b,c,4);line(...a,0,0,c,3)}
  pts.forEach(([xx,yy],j)=>disk(xx,yy,10,j===Math.floor(secs*2)%6?GOLD:TEAL,W,2));
  disk(0,0,18,c);spark(0,0,12,W)
 },s)
}
function vr(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  arc(0,4,48,1,2,INK,9);box(-64,-27,128,71,22,INK);box(-53,-17,106,49,14,c);
  for(let i of [-1,1])disk(i*29,6,13,'#ffffff50');
  box(-13,28,26,24,12,pl[0]);spark(-19,-4,9,W)
 },s)
}
function ticket(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-65,-36,130,72,8,c);disk(-64,0,11,pl[0]);disk(65,0,11,pl[0]);
  dash(26,-35,26,35,W,3,[4,7]);spark(-18,-2,20,GOLD);line(37,-19,37,18,W,4);line(45,-18,45,18,W,4)
 },s,-.095)
}
function bulb(x,y,s=1,c=GOLD){
 local(x,y,()=>{disk(0,-9,37,c);box(-20,4,40,33,6,c);box(-18,34,36,12,4,INK);line(-10,53,10,53,INK,5);
  chain([-13,-11,0,2,13,-11],INK,4);line(0,2,0,32,INK,4);
  for(let j=0;j<5;j++){let k=-PI+j*PI/4;let r=57+3*hover(.83,j);line(cos(k)*47,-11+sin(k)*47,cos(k)*r,-11+sin(k)*r,c,5)}
 },s)
}
function cake(x,y,s=1,c=ORANGE){
 local(x,y,()=>{box(-60,-3,120,58,10,'#ffbd89');box(-61,-9,122,23,9,c);
  box(-42,-33,84,30,4,'#ffd990');box(-43,-38,86,14,7,c);
  for(let j=-1;j<=1;j++){box(j*25-3,-56,7,18,2,TEAL);oval(j*25,-64,5,7+hover(1.4,j),GOLD)}
  for(let i=-2;i<=2;i++)disk(i*23,31,6,W);line(-72,55,72,55,INK,7)
 },s)
}
function pizza(x,y,s=1,p=.36){
 local(x,y,()=>{
  let parts=8;
  for(let i=0;i<parts;i++){
   let a=i*TAU/parts,t=i===7?15*p:3;
   local(cos(a+.39)*t,sin(a+.39)*t,()=>{z.beginPath();z.moveTo(0,0);z.arc(0,0,52,a,a+TAU/parts);z.closePath();fill(GOLD);arc(0,0,52,a/PI,a/PI+.25,ORANGE,7);
   disk(35*cos(a+.31),35*sin(a+.31),7,RED);disk(21*cos(a+.54),21*sin(a+.54),4,SEA)})
  }
 },s)
}
