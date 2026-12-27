/* Classroom choreography. Cues are anchored to words where available, with a duration fallback. */
function cueAt(words,fraction=.4){
 if(!words)return fraction*span;
 const key=part.ref+'|'+part.a+'!'+words;
 if(seen.has(key))return seen.get(key);
 const a=String(words).split('/');
 let when=fraction*span;
 let found=false;
 if(part.tm){
  const full=allWords();
  for(let k of a){
   let m=full.indexOf(k);
   if(m>=0&&part.tm[m]!=null){when=part.tm[m]/1000;found=true;break}
  }
 }
 if(!found) outer:for(const k of a)for(const [s,u,line]of part.q){
   let i=line.indexOf(k);
   if(i>=0){
    when=(s-part.a+(u-s)*i/line.length)/1000;
    break outer
   }
 }
 seen.set(key,when);return when
}
const cue=(w,p=.5,speed=.47,delta=-.065)=>plus(cueAt(w,p)+delta,speed);
function glint(x,y,active=1,rad=10,c=GOLD){
 if(active>0&&active<1.1){
  for(let i=0;i<3;i++){
   let a=(i-1)*.6-.8;let r=(active*31+25);
   spark(x+r*cos(a),y+r*sin(a),sin(PI*active)*rad,c)
  }
 }
}
function depart(x,y,nx,ny,t,func,s=1,arc=45){
 let u=smooth(t);local(mix(x,nx,u),mix(y,ny,u)-arc*sin(u*PI),func,s,.15*sin(u*PI))
}
function road(x,y,w,d=0){
 box(x,y,w,32,5,'#9eb9d1');
 clip(x+2,y+4,w-4,25,4,()=>dash(x-54,y+16,x+w+100,y+16,W,4,[34,19],d%53));
}
function field(x,y,w,day='office',a=0){
 const green=pl[3],bcol=pl[1];
 if(day==='city'||day==='road'||day==='travel'){
  skyline(x,y-46,w,secs*.16,green);
  road(x,y-45,w,day==='road'?secs*52:0)
 }else if(day==='library'||day==='office'){
  box(x+12,y-286,w-24,285,16,bcol);
  if(day==='library'){
   for(let i of [-1,1])local(x+w/2+i*w*.37,y-162,()=>{
    box(-68,-96,136,204,5,green);
    for(let j=0;j<3;j++){let yy=-24+j*58;
      line(-59,yy,59,yy,pl[0],6);
      for(let a=0;a<5;a++){
       let ww=10+(a%3)*3,hh=24+((a*2+j*3)%5)*6;
       box(a*20-51,yy-hh-3,ww,hh,1,[W,pl[0],'#ffffff8f',pl[0],pl[2]+'55'][(a*3+j)%5]);
      }
    }
   },.77)
  }else{
   box(x+40,y-260,w-80,173,13,pl[0]);
   clip(x+40,y-260,w-80,173,13,()=>{
    cloud(x+w*.26+12*hover(.3),y-200,.89);city(x+58,y-87,w-77,130,green);
    line(x+w*.5,y-270,x+w*.5,y-87,bcol,12)
   });
  }
  box(x,y-8,w,11,4,pl[3]);
 }else if(day==='orchard'){
  disk(x+w*.72,y-215,49,GOLD);cloud(x+98+hover(.4)*12,y-222,.8);
  clip(x,y-205,w,205,20,()=>{
   oval(x+w*.22,y,w*.53,143,'#b0e5d6');oval(x+w*.74,y+30,w*.53,138,'#79cfb5');
   for(let j=0;j<7;j++)line(x+80*j,y+5,x+w*.38+21*j,y-51,'#deefaa',5)
  })
 }else{
  disk(x+w/2,y-146,mn(w*.39,174),pl[1]);
  disk(x+w*.74,y-191,mn(122,w*.22),pl[5]);
  line(x+20,y,x+w-20,y,pl[3],5);
 }
}
function serviceDesk(x,y,s=1,kind=0,g=0){
 local(x,y,()=>{
  face(60,-34,.90,kind,-1,g>.55?'point':'hold',true);
  box(-137,-113,281,114,9,OCEAN);box(-145,-124,298,19,6,INK);box(-119,-89,241,68,5,'#1e549e');
  monitor(-52,-161,.52,INK);
  local(-52,-166,()=>{for(let j=0;j<2;j++)box(-24,-9+j*10,54-j*10,5,2,j?SKY:OCEAN)});
  for(let i=0;i<4;i++)box(-43+i*24,-63,13,18,4,LIGHT)
 },s)
}
function chalkLine(x,y,w,h,c=pl[2],off=0){
 let p=(secs*.55+off)%1;
 chain([x,y,x+w*.57,y,x+w*.57,y+h,x+w,y+h],c,3.7);
 arrow(x+w*.65,y+h,x+w,y+h,c,3.8,10);
 let ll=w+abs(h),d=ll*p;
 disk(d<=w*.57?x+d:d<w*.57+abs(h)?x+w*.57:x+d-abs(h),d<=w*.57?y:d<w*.57+abs(h)?y+Math.sign(h)*(d-w*.57):y+h,6,GOLD)
}
function vScene(x,y,sc,view,emphasis=0){
 const id=view||'desk';
 const d=secs,t=emphasis;
 local(x,y,()=>{
  switch(id){
  case 'borrow':case 'library':{
   field(-239,146,478,'library');
   serviceDesk(73,135,.93,0,t);
   let w=plus(0,.87);
   face(-134-57*(1-w)+25*t,148,1.03,3,1,w<.91?'walk':t>.8?'wave':'think');
   let pp=t?clamp(t):(.05+.58*smooth(ramp(d,.81,2.61)));
   if(id==='borrow')depart(-107,50,37,4,pp,()=>cardstrip(0,0,.64,TEAL));
   else{bookstack(70,17,.50,2,true);depart(-109,49,65,-17,pp,()=>bookicon(0,0,.44,ORANGE))}
   break
  }
  case 'shop':case 'bookshop':case 'bread':case 'coffee':case 'cake':case 'food':case 'parcel':case 'store':{
   let pick={coffee:'茶',bread:'包',cake:'糕',shop:'卡',bookshop:'书',food:'餐',parcel:'货',store:'票'}[id];
   box(-190,-157,371,303,18,W);box(-170,-132,336,210,5,pl[1]);
   for(let k=0;k<7;k++){let c=k%2===0?GOLD:ORANGE;
    box(-200+56*k,-164,56,50,9,c);box(-200+56*k,-175,56,26,2,c)}
   let v=plus(0,.54);
   face(88,120,.95,2,-1,'wave',true);
   box(-177,44,356,104,12,pl[2]);box(-185,35,372,19,6,INK);
   for(let i of [0,1,2])box(-115+i*85,72,55,45,6,'#ffffff2a');
   face(-175-60*(1-v),165,1.02,1,1,v<.86?'walk':t>.4?'point':'idle');
   depart(-31,5,-123,57,t,()=>glyph(pick,0,0,.87,OCEAN));
   break
  }
  case 'hospital':case 'dispenser':{
   field(-230,152,460,'city');
   hospital(83,3,1.49,OCEAN);
   let t1=plus(.02,.8);
   face(-124-(1-t1)*50,127,.98,0,1,t1<.81?'walk':emphasis>.35?'hold':'think');
   if(id==='hospital'){
    let p=(secs*.14)%1;
    local(-169+345*smooth(p),101,()=>{courier(0,0,.79,W);box(-24,-15,20,6,2,RED);box(-17,-22,6,20,2,RED)},1)
   }else{glyph('手',6,16,1.08,OCEAN,-.11)}
   break
  }
  case 'orchard':case 'fruit':{
   field(-241,137,482,'orchard');
   if(id==='orchard'){
    plant(-127,127,1.76);fruit(-88,-14,.63);
    face(123,137,.98,4,-1,'hold');
    let v=(d*1.2)%1;
    water(-43,-45+137*v,.49,OCEAN);
    line(24,117,24,-38,INK,8);box(-12,-44,72,55,9,W,INK,4);therm(23,-14,.31,.61+.17*hover(.7));
    wifi(24,-63,.82,OCEAN)
   }else{
    terminal(26,-35,1.46,INK);
    box(-199,85,397,41,21,INK);for(let i=0;i<10;i++)disk(i*38-172,105,9,'#d9e9ff');
    let travel=(secs*56)%108;
    clip(-192,1,382,85,8,()=>{for(let i=-1;i<4;i++)fruit(-128+i*108+travel,54,.64,i%2===0?ORANGE:RED,i===1)});
    let v=(secs*.55)%1;
    magnify(-60+140*v,-40+.5*hover(),.88,SEA)
   }
   break
  }
  case 'bus':case 'car':case 'delivery':case 'lights':{
   field(-250,135,499,'road');let fast=(id==='lights'||id==='car')&&t>.7;
   truck(-28+12*sin(d*.62),91+hover(2.8)*1.3,1.13,id==='bus'?TEAL:OCEAN,1,id==='bus'||id==='car');
   if(id==='bus')busstop(179,22,1.02);
   else if(id==='delivery')scanTag(-95,-31,.72);
   else traffic(179,-1,1.31,fast?0:2);
   if(id!=='bus'){wifi(-13,-129,1.2,pl[2]);spark(-171,-74,12+hover()*3)}
   break
  }
  case 'forest':case 'agency':case 'town':case 'bridge':case 'plant':case 'power':case 'campus':{
   field(-228,149,456,'city');
   if(id==='bridge'){roadbridge(-24,-11,1.42,OCEAN);face(171,133,.82,4,-1,'hold')}
   else{
    if(id==='plant'||id==='power'){
     factory(-26,11,1.43);cog(21,-34,.74,INK);if(id==='power')water(131,27,.71)
    }else tower(-46,80,1.45,OCEAN);
    face(120,130,.99,id==='plant'?4:2,-1,t>.55?'hold':'think',true);
    glyph(id==='town'?'卡':id==='agency'?'签':id==='campus'?'书':'网',-185,71,.65,TEAL);
   }break
  }
  case 'packet':case 'hub':case 'cloud':case 'mirror':case 'database':case 'network':{
   let pair=id==='packet'?['机','机']:id==='hub'?['网','服']:id==='database'?['服','数']:id==='cloud'?['机','云']:id==='mirror'?['手','境']:['服','机'];
   for(let j=0;j<2;j++){
    let x=-145+290*j;
    disk(x,-23,82,pl[1]);glyph(pair[j],x,-23,1.05,j?SEA:OCEAN)
   }
   for(let j of [0,1]){
    let v=(.45*d+j*.5)%1,p=j===0?v:1-v,offset=j?43:-43;
    let path=[-135,offset+(j?32:-82),-40,offset+(j?115:-160),28,offset+(j?115:-160),134,offset+(j?32:-82)];
    bez(...path,pl[3],5);let [x,y]=bezpoint(...path,p);
    if(id==='packet')mail(x,y,.43,j?TEAL:OCEAN);else{disk(x,y,11,j?TEAL:OCEAN);disk(x,y,4,W)}
   }
   if(id==='cloud')cloud(142,-27,1.01,pl[2]);
   if(id==='network')satellite(-2,-22,.79,INK);else if(id==='mirror')vr(-1,-25,.98);else glyph(id==='hub'?'扫':'链',0,-25,.72,pl[2]);
   break
  }
  case 'vr':{
   box(-214,-117,428,252,23,pl[1]);box(-189,-96,375,185,10,W);
   for(let i=0;i<5;i++){let x=-155+78*i;line(x,-63,x,80,LIGHT,2);line(x,80,(x*1.28),122,LIGHT,2)}
   let adv=plus(.63,.62);
   box(-44+37*t,12,84,15,4,INK);for(let i of [0,1])box(-39+i*64+37*t,27,9,50,1,OCEAN);
   for(let i of [-1,1]){face(132*i,138,.93,i===-1?3:0,-i,adv>.55?'point':'hold');vr(i*132,-13,.63,INK)}
   spark(38*t,1,18+5*hover(.7));break
  }
  case 'team':case 'meeting':case 'speaker':case 'sign':case 'debate':{
   field(-220,139,441,'office');
   for(let i=0;i<3;i++){
    let x=(i-1)*136;face(x,133+(i%2?0:13),i%2?1.15:1.01,[1,0,3][i],1-i,t>.44&&i===1?'wave':i===2?'think':'hold',i===slot%3)
   }
   box(-187,71,374,20,7,INK);box(-161,89,324,67,4,OCEAN);
   if(id==='sign'){sheet(0,43,.78,pl[2],emphasis>.52);pencil(40+6*hover(),11,.73,.73)}
   else {monitor(-28,41,.47);coffee(61,45,.44)}
   if(id==='debate'){
     question(131,-110,.55);question(-149,-111,.55,GOLD,'!')
   }
   break
  }
  case 'desk':case 'plan':case 'audit':case 'security':case 'print':case 'data':case 'inspect':{
   field(-225,136,450,'office');
   face(86,124,1.19,id==='inspect'?4:id==='plan'?1:id==='print'?3:0,-1,emphasis>.56?'hold':'think');
   box(-179,81,347,70,7,pl[2]);box(-190,74,369,17,6,INK);
   if(id==='audit'||id==='plan'||id==='inspect'){
    sheet(-88,-16,1.3,OCEAN,emphasis>.69);
    if(id==='plan')pencil(-33+21*hover(.63),-22+8*hover(),1.11,.65);
    else magnify(-88+34*hover(.69),-18+24*sin(d*1.67),.81,SEA)
   }else if(id==='print'){
    box(-152,-11,123,76,11,INK);box(-135,-36,87,51,6,SKY);box(-141,8,101,9,2,W);sheet(-88,39+16*hover(.48),.66,OCEAN)
   }else{
    monitor(-81,-7,.98);glyph(id==='security'?'锁':id==='data'?'数':'卡',-81,-16,.59,pl[2])
   }
   break
  }
  case 'bank':case 'balance':case 'budget':{
   disk(-28,-3,153,pl[1]);face(-147,144,1.06,2,1,emphasis>.5?'point':'hold');line(-218,145,210,145,pl[3],6);
   if(id==='bank')tower(45,9,1.28,OCEAN);
   else if(id==='balance')balanceIcon(54,-30,1.68,pl[2]);
   else abacus(6,-22,1.28);
   coins(118,90,1.19,3+round(4*t));break
  }
  case 'timetable':case 'clock':case 'choice':case 'warning':{
   disk(55,-6,142,pl[1]);face(-137,140,1.15,4,1,t>.46?'point':'think');
   if(id==='timetable')gantt(72,-7,1.88);
   if(id==='clock')clock(71,-4,107,secs*.143,W,pl[2]);
   if(id==='choice')signboard(71,-13,1.9);
   if(id==='warning')warningIcon(70,-14,1.87);
   line(-211,139,211,139,pl[3],5);break
  }
  default:{
   disk(62,4,143,pl[1]);disk(89,17,92,pl[5]);face(-130,136,1.19,D%6,1,t>.31?'point':'think',true);
   glyph(glyphMap[id]?id:semantic(id,'光'),79,4+7*hover(.86),1.75);
   line(-221,139,211,139,pl[3],5)
  }
  }
 },sc)
}
const places={
 '书':'library','票':'store','果':'fruit','茶':'coffee','包':'bread','餐':'food','糕':'cake','校':'campus','院':'hospital','巴':'bus',
 '桥':'bridge','店':'shop','温':'delivery','网':'network','卡':'borrow','灯':'lights','厂':'plant','机':'desk','货':'parcel','手':'dispenser',
 '车':'delivery','数':'database','服':'network','云':'cloud','境':'vr','照':'照','邮':'packet','签':'sign','档':'audit','检':'inspect',
 '查':'audit','钟':'clock','表':'plan','量':'balance','险':'warning','组':'team','人':'meeting','期':'timetable','钱':'budget','锁':'security','信':'packet','盾':'security'
};
function chooseView(txt,backup='光'){
 if(/农民|田间|村里|农业|农场|浇水|菜地|果园/.test(txt))return 'orchard'
 let k=semantic(txt,backup);return places[k]||k
}
function captionBox(t,x,y,w=540,h=86,bg=W,c=INK,s=32){
 box(x-w*.5,y-h*.5,w,h,17,bg);para(t,x,y,w-38,s,2,c)
}

