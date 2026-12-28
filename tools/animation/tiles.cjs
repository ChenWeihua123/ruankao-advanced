'use strict';
const {source,canvas}=require('./runG.cjs');
const fs=require('node:fs'),vm=require('node:vm');
const dest=require('node:path').resolve(__dirname,'../../classroom/images')+'/';
fs.mkdirSync(dest,{recursive:true});
const paint = function thumbnail(cv,n){
 stage=cv;z=stage.getContext('2d');ratio=cv.width/960;
 cache=new Map();seen=new Map();trace=[];stepCount=3;idx=0;testing=false;
 secs=2.374;span=4;ph=secs/span;slot=n%2;slip=.47;D=n+1;now=secs*1000;
 z.setTransform(ratio,0,0,ratio,0,0);z.lineCap=z.lineJoin='round';
 let chapter=[
 ['intro',0,'',''],['orchard',0,'信','温'],['delivery',1,'云','感'],['audit',2,'组','检'],['library',4,'数','书'],['vr',0,'机','检'],['choice',2,'拼','路'],['bank',1,'表','钱'],
 ['sign',0,'档','改'],['tree',4,'标','书'],['path',0,'期','钟'],['cost',1,'钱','表'],['print',2,'查','对'],['team',0,'管','人'],['talk',2,'邮','信'],['risk',4,'险','雨'],['store',0,'签','钱'],['agency',1,'队','问'],
 ['bus',0,'圈','标'],['config',2,'检','档'],['bridge',4,'组','钱'],['math',0,'算','路'],['govern',1,'组','表'],['plant',0,'人','报'],['balance',2,'法','签'],['security',1,'盾','锁'],['english',4,'书','卡']
 ][n], [scene,c,a,b]=chapter;
 pl=palettes[c];let accent=pl[2];
 const wash=z.createLinearGradient(0,0,960,494);
 wash.addColorStop(0,pl[0]);wash.addColorStop(1,pl[3]);box(0,0,960,520,0,wash);
 oval(472,532,662,184,'#ffffff54');disk(513,245,217,'#ffffff6d');
 dots(38,170,21,4,4,accent+'46',2.45);dots(850,355,21,5,4,accent+'50',2.55);
 const orb=(x,y,t,s=1,angle=.13)=>{
   local(x,y,()=>{
     box(-65,-55,130,126,34,INK+'14');box(-65,-64,130,126,34,W);
     glyph(t,0,0,.807,accent)
   },s,angle)
 };
 const ui=(x,y,w,h,head=INK)=>{
   box(x+6,y+14,w,h,22,head+'14');box(x,y,w,h,21,W);
   box(x,y,w,49,21,head);box(x,y+29,w,20,0,head);
   for(let i=0;i<3;i++)disk(x+26+i*21,y+25,6.2,[GOLD,TEAL,W][i])
 };
 function ok(x,y,s=1){disk(x,y,37*s,TEAL,W,5*s);tick(x,y,36*s,W)}
 function plantGround(x,y,s=1){plant(x,y,s);line(x-50*s,y+1,x+55*s,y+1,accent+'52',4)}
 const floor=(x,y,w)=>{oval(x,y,w,14,INK+'13');line(x-w,y,x+w,y,pl[3],6)};
 if(scene==='intro'){
  city(0,414,960,182,'#c4dbf6');line(0,416,960,416,'#aac8ee',6);
  disk(461,246,232,'#ffffff6c');cloud(65,126,1.4);cloud(863,69,1.46);
  local(481,211,()=>{
   ui(-160,-125,362,249);
   box(-139,-55,142,156,11,pl[1]);therm(-69,17,.836,.67);
   for(let i=0;i<3;i++){let y=-28+i*44;box(29,y,131-i*20,13,6,i?SKY:OCEAN)}
   ok(173,95,1.2)
  },1.08,-.06);
  local(237,421,()=>face(0,0,1.55,0,1,'point',true));
  plantGround(124,425,1.1);bookstack(479,431,1.43,2);bookicon(597,390,.93,TEAL,.18);
  mail(739,379,1.3,OCEAN,true);clock(784,195,71,.18,W,INK);question(301,80,.8,GOLD,'?');
  spark(865,269,15,GOLD);spark(325,356,10);spark(705,66,9,TEAL);spark(149,221,12,OCEAN);
  return
 }
 spark(179,164,13,GOLD);spark(817,281,11,W);spark(871,88,12,accent);spark(253,403,11,GOLD);
 if(scene==='govern'){
   floor(473,430,283);face(291,431,1.39,2,1,'point');
   ui(354,104,360,270); for(let k=0;k<3;k++){let pos=205+58*k;disk(410,pos,16,[TEAL,OCEAN,GOLD][k]);tick(410,pos,18,W);line(451,pos,[649,591,620][k],pos,k?STEEL:INK,13)}
   local(640,364,()=>{chartIcon(0,0,.85,TEAL)},1,-.03);plant(743,432,1);
 }else if(['path','tree','config','cost','math','talk','english','risk'].includes(scene)){
  floor(471,426,326);
  if(scene==='talk'){
   const pts=[[332,245],[492,144],[639,239],[593,380],[401,380]];
   for(let q=0;q<pts.length;q++)for(let r=q+1;r<pts.length;r++)line(...pts[q],...pts[r],q===1?OCEAN:pl[3],6);
   for(let i=0;i<pts.length;i++)local(...pts[i],()=>{
    disk(0,0,57,W);z.save();z.beginPath();z.arc(0,0,50,0,TAU);z.clip();
    disk(0,0,49,[SKY,LAV,AQUA,APRICOT,SKY][i]);face(0,146,.89,i,i<2?1:-1);
    z.restore()
   });
   mail(482,270,.72,TEAL)
  }else if(scene==='english'){
    local(405,249,()=>{
      box(-105,-136,210,268,21,accent);box(-105,89,210,43,16,W,accent,8);
      line(-70,-124,-70,73,SKY,6);ftext('Aa',14,-26,86,W,true);poly([31,61,68,61,68,140,50,127,31,140],GOLD)
    },1.18,-.163);face(622,422,1.52,5,-1,'think');question(696,102,.8,GOLD)
  }else if(scene==='risk'){
    face(302,423,1.45,4,1,'hold');cloud(564,188,2.63,INK);cloud(649,178,1.46,STEEL);
    for(let i=0;i<4;i++)water(484+i*63,245+23*(i%2),.46,OCEAN);
    shield(474,348,1.34,TEAL);warningIcon(617,346,1.45)
  }else{
   let f0=scene==='path'||scene==='tree';
   ui(356,76,380,294);
   face(292,427,1.45,scene==='tree'?3:scene==='math'?2:0,1,scene==='config'?'hold':'point');
   plantGround(774,428,.89)
   if(f0){
    let pts=scene==='path'?[[414,243],[542,178],[535,304],[671,236]]:[[547,184],[428,302],[547,302],[665,302]];
    if(scene==='path'){
     for(let i of [1,2]){line(...pts[0],...pts[i],i===1?OCEAN:SKY,10);line(...pts[i],...pts[3],i===1?OCEAN:SKY,10)}
    }else{
     line(547,186,547,300,TEAL,8);chain([428,303,428,241,665,241,665,303],TEAL,8)
    }
    for(let i=0;i<4;i++){let [x,y]=pts[i];if(scene==='path'){disk(x,y,25,[TEAL,OCEAN,STEEL,GOLD][i]);disk(x,y,9,W)}
      else {box(x-36,y-20,72,42,10,i===0?OCEAN:INK);line(x-17,y,x+17,y,W,5)}
    }
    if(scene==='path')clock(688,367,56,.159);else ok(703,365,1.18)
   }else if(scene==='config'){
    sheet(458,239,1.17,STEEL);arrow(531,238,561,238,TEAL,5);
    sheet(635,239,1.17,OCEAN,true);database(561,360,1.12,OCEAN)
   }else if(scene==='cost'){
    chartIcon(528,242,1.85,accent);coins(674,372,1.38,4);coins(561,409,.97,2,false)
   }else{
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
     let x=438+71*j,y=178+60*i,t=(j===i||j===3&&i===2);
     box(x-31,y-23,62,47,8,t?TEAL:pl[1]);
     ftext(String([3,7,8,5,9,2,6,3,7,4,5,1][i*4+j]),x,y,29,t?W:INK)
    }
    abacus(692,345,1.28)
   }
  }
 }else{
  let sc=({store:1.06,library:1.23,delivery:1.23,bus:1.28,bookshop:1.07,bridge:1.26,orchard:1.28})[scene]||1.26;
  vScene(487,248+(scene==='bookshop'||scene==='store'?10:0),sc,scene,scene==='store'?.22:.69)
 }
 orb(162,290,a,.92,-.129);orb(801,143,b,.845,.127);
};
const out=source.replace('return {init,headAt,locate,current,themes,names,palettes};',()=>paint.toString()+';return {thumbnail};');
const fn=vm.runInNewContext(out+'\n;MG.thumbnail',{console,Path2D:canvas.Path2D});
const sc=canvas.createCanvas(4*310,7*169),z=sc.getContext('2d');
for(let n=0;n<27;n++){
 const w=n?768:1200,cv=canvas.createCanvas(w,Math.round(w*.525));
 fn(cv,n);
 const name=n?'ch'+('0'+n).slice(-2):'ch01intro';
 fs.writeFileSync(dest+name+'.webp',cv.toBuffer('image/webp',n?90:94));
 z.drawImage(cv,n%4*310,Math.floor(n/4)*169,306,161)
}
fs.writeFileSync('sheets/tiles.jpg',sc.toBuffer('image/jpeg',91));

