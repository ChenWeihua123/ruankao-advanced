
function therm(x,y,r=1,target=.62){
 local(x,y,()=>{
  box(-14,-65,28,112,14,W,INK,5);disk(0,43,23,W,INK,5);
  box(-7,36-90*target,14,90*target+8,7,RED);disk(0,43,14,RED);
  for(let i=0;i<5;i++)line(22,17-19*i,i%2?34:40,17-i*19,INK,4)
 },r)
}
function skyline(x,y,w,t=0,c=pl[3]){
 clip(x,y-266,w,273,0,()=>{cloud(x+56+20*sin(t),y-190,.92);cloud(x+341+16*cos(t),y-141,.6);city(x,y,w,142,c,t*37)})
 line(x,y,x+w,y,INK,4)
}
function bitToy(){
 const q=slot;
 if(part.k==='lens'){
  let d=secs,ln=pl[2],arr=plus(0,.73),on=smooth(ramp(d,4.9,5.36)),old=plus(6.2,.46),fade=plus(8,.5);
  disk(324,331,202,'#ceeee9');disk(364,322,153,'#edfcf9');
  skyline(60,494,528,secs*.25,'#bee2e3');
  box(57,495,535,43,8,'#a4c4d6');
  clip(61,496,524,36,1,()=>dash(45,517,642,517,W,4,[59,37],secs*88));
  truck(284-164*(1-arr),487+hover(1.6)*1.3,1.24,OCEAN,1);
  face(493+80*(1-arr),492,1.03,4,-1,d<4?'think':'hold');
  local(267,229+6*hover(.77),()=>{
   disk(0,0,61,W);therm(-5,0,.77,.45+.25*sin(d*.86));
   disk(-46,53,5,W);disk(-62,69,3,W)
  },spring(.21));
  local(926,342,()=>{
   box(-253,-169,506,348,28,'#91c6c3');
   box(-253,-182,506,348,26,INK);
   disk(-211,-141,6,on>.4?GOLD:TEAL);ftext('冷链运输   /   车厢 06',-196,-141,22,'#d9eaff',true,'left',272);
   for(let i=0;i<3;i++)box(177+i*13,-129-i*6-8,8,8+i*6,2,W);
   box(-228,-105,456,173,16,W);ftext('8',mix(0,-34,on),-22,132,pl[2]);
   alpha(on,()=>{ftext('℃',52,-12,58,INK);});
   alpha(1-on,()=>{ftext('?',84,-37,39,RED)});
   if(old<.001){ftext('需要什么信息？',0,114,28,'#d8efff')}
   else{local(0,114,()=>{clock(-139,0,23,.25,GOLD,INK);box(-176,-28,352,56,11,GOLD);ftext('采集时间    昨天 08:00',0,0,27,INK)},1,0,old)}
  },.94+.06*spring(.12),0,plus(.05,.33));
  if(d<8){let title=d<4.9?'数字 “8” 能说明什么？':d<6.2?'先看测量的对象和单位':'还要追问采集时间';
   label(title,323,128,W,INK,28,494,14)}
  else{
   let s=d<10.7?'数据 + 含义':d<12.8?'信息减少不确定性':d<16.8?'读数准，不代表来得及':'精确性  ≠  及时性';
   local(323,133,()=>label(s,0,0,ln,W,30,503,14),1,0,fade)
  }
  if(old>.4){local(1133,364,()=>{clock(0,0,32,.67+.04*hover(.3),W,RED)},spring(6.37),-.05)}
  return true
 }
 if(part.k==='story'){
  let d=secs,chosen=plus(9.6,.54),expired=plus(15.4,.4);
  box(113,160,1054,351,29,pl[1]);disk(1148,167,28,pl[0]);disk(117,499,22,pl[0]);
  label('市图书馆  ·  借还服务',640,160,INK,W,25,420,9);
  for(let i of [-1,1]){
   let x=640+i*281,open=i<0?chosen:0;
   local(x,336,()=>{
    box(-170,-116,340,202,13,W);box(-151,-99,302,167,5,SKY);
    clip(-151,-99,302,167,4,()=>{
     city(-180,75,345,179,'#b3d4f2');
     face(9,131,.99,0,1,'wave',true);
     local(0,-175*open,()=>{
      box(-151,-100,302,172,3,'#dce8f7');
      for(let i=0;i<8;i++)line(-149,-94+i*20,150,-94+i*20,'#bacfe4',3)
      label(i===1&&chosen>.5?'休息中':'?',0,-20,W,INK,i===1&&chosen>.5?25:39,185,14)
     })
    });
    box(-178,68,356,20,7,INK);box(-166,87,332,59,7,i===-1&&chosen>.5?SEA:OCEAN);
    ftext(i<0?'左侧窗口':'右侧窗口',0,115,28,W);
    if(!chosen)local(0,-104,()=>label('50%',0,0,INK,W,23,115),spring(6.75))
   },.99+(i===-1?.018*chosen:0))
  }
  face(640-135*chosen,539,1.18,3,chosen>0?-1:sin(d*2.2),d<9.64?'think':d<10.31?'walk':d<12.3?'wave':'idle')
  local(640,243,()=>bubble(chosen>.4?'往左走！':'去哪边？',0,0,chosen>.4?GOLD:W,INK,23,182),spring(.38));
  if(chosen>0){
   local(893,511,()=>label(expired>.3?'过期了，还管用吗？':'2 个可能 → 1 个  ·  1 比特',0,0,expired>.3?RED:SEA,W,26,430,14),.93+.07*chosen,0,chosen)
   if(expired)clock(1114,433,37,.72+secs*.04,W,RED)
  }
  return true
 }
 if(part.k==='story2'||part.k==='check'){
  const check=part.k==='check',d=secs,cc=check?8:4;
  let start=check?.7:4.12,end=check?999:5.2,u=plus(start,.48),v=plus(end,.47);
  let left=v>.6?cc/4:u>.6?cc/2:cc;const bits=v>.6?2:u>.6?1:0;
  ftext(check?'钥匙可能在哪个柜子里？':'四扇门，猜中哪一扇？',640,142,42,INK);
  ftext('假设每个位置出现的机会相同',640,198,25,MUTE,false);
  const w=check?119:206,ww=(cc-1)*w;
  for(let i=0;i<cc;i++){
   let alive=1-(i>=cc/2?u:i>=cc/4?v:0),target=left===1&&i===0;
   local(640-ww/2+i*w,335+10*(1-alive),()=>{
    const rw=check?93:151;
    box(-rw/2,-89,rw,168,11,alive>.4?pl[2]:pl[3]);
    box(-rw/2+7,-82,rw-14,153,7,target?GOLD:alive>.45?W:pl[1]);
    ftext(String(i+1).padStart(2,'0'),0,-26,check?26:42,alive>.45?INK:'#889bb4');
    if(!check)disk(rw/2-26,20,6,INK);
    if(alive<.5)cross(0,17,check?19:24,RED);
    if(target){disk(0,25,19,SEA);tick(0,25,19)}
    if(check){for(let k=0;k<3;k++)line(-16,23+8*k,16,23+8*k,SKY,3)}
   },.88+.12*alive,0,.5+.5*alive)
  }
  label((bits?cc+' → '+left+' 个可能':'每次排除一半')+(bits?'    获得 '+bits+' 比特':'    获得 1 比特'),640,494,INK,W,33,820,18,38);
  return true
 }
 if(part.k==='desk'){
  const closed=part.h.startsWith('先找');
  if(closed){
   disk(354,335,178,pl[1]);box(190,177,272,336,12,INK);box(207,194,238,318,6,W);box(225,212,201,171,4,SKY);
   disk(405,410,12,GOLD);face(527,523,1.17,0,-1,'think');
   local(324,319,()=>{chain([-70,-37,0,-100,70,-37],INK,4);box(-84,-39,168,79,9,RED);ftext('闭馆',0,0,41,W)},1,sin(secs*3.1)*.09*Math.exp(-secs*.6));
   para('停电了，纸牌还能传递信息吗？',908,248,490,42,2,INK);
   local(908,399,()=>label(secs<4.6?'纸牌就是载体':secs<7.42?'知道闭馆，就不用推门':'信息具有普遍性',0,0,pl[2],W,28,510,12),.91+.09*spring([.2,2.2,4.53,7.36,9.98][slot]||0));
   if(secs>7.38){local(830,487,()=>{ftext('“信息一定靠电脑传递”',64,0,25,STEEL);cross(-103,1,22,RED)},spring(7.41))}
  }else{
   let t=plus(.8,.52);
   disk(337,321,176,pl[1]);box(163,198,347,218,25,INK);box(181,220,311,162,13,W);
   ftext('38.5',336,302,93,pl[2]);disk(335,400,6,TEAL);
   for(let i=0;i<2;i++){
    let yy=231+i*168;let shot=plus(.51+i*1.9,.41);alpha(shot,()=>{
    arrow(517,311,699,yy,pl[2],5,15,shot);let pp=(secs*.75+i*.44)%1;disk(mix(517,687,pp),mix(311,yy,pp),5.3,GOLD);box(723,yy-65,388,133,24,W);
    if(!i){local(784,yy,()=>{box(-28,-25,35,60,10,OCEAN);box(-28,4,80,31,14,OCEAN);box(-32,28,88,9,5,INK);line(-2,2,19,2,W,4)},.97)}
    else therm(790,yy,.7,.86);
    ftext(i?'38.5 ℃':'38.5 码',972,yy-17,36,INK);
    ftext(i?'需要关注体温':'用来选鞋',972,yy+29,25,STEEL,false)
    })
   }
   if(secs>3.52){let titles=['数据','信息','知识'], keys=['一个数值','加上含义','根据经验做判断'];let at=secs<6.13?0:secs<9.57?1:2;for(let i=0;i<3;i++){let x=260+367*i;let b=plus([3.51,6.1,9.53][i],.36);if(i>0)arrow(x-210,513,x-143,513,pl[2],4,13,b);local(x,513,()=>label(titles[i]+'  ·  '+keys[i],0,0,at===i?INK:W,at===i?W:MUTE,24,294,14),.9+.1*b,0,b)}}
  }
  return true
 }
 return false
}
function cpm(){
 if(part.k==='story'||part.k==='story2'||part.k==='lens'){
  const calc=part.k==='story',change=part.k==='lens',d=secs;
  let progress=calc?ramp(d,.25,7.5):1,side=change?plus(3.25,.55):0,blip=change?plus(7.98,.34):0;
  const m=side>.5?1:2;
  const text=calc?'开头两天，收尾三天，中间同时做':change?'把 C 再缩短一天，什么时候能交？':'正推取晚，逆推取早';
  ftext(text,640,132,41,INK,true,'center',1100);
  const dirs=part.k==='story2'&&slot===2;
  const xs=[157,490,790,1115];
  let nodes=[[157,343,'A',2],[491,257,'B',4],[491,427,'C',m],[910,343,'D',3]];
  let emphasize=(!calc||d>=7.34);const recap=change&&slot>=3;
  for(let i=0;i<4;i++){
   const top=!(i%2),l=i<2,p=emphasize&&top?OCEAN:'#93afc9',ay=top?257:427;
   let pts=l?[240,343,310,343,310,ay,386,ay]:[579,ay,700,ay,700,343,804,343];
   chain(pts,p,top?7:5);
   let adv=dirs?1-(d*.63)%1:(d*.63)%1;
   let j=mn(2,Math.floor(adv*3));let v=adv*3-j;
   disk(mix(pts[j*2],pts[j*2+2],v),mix(pts[j*2+1],pts[j*2+3],v),7,top?GOLD:TEAL);
   if(!dirs)arrow(pts[4],pts[5],pts[6],pts[7],p,5,12);
   else arrow(pts[2],pts[3],pts[0],pts[1],p,5,12)
  }
  for(let i=0;i<nodes.length;i++){
   const [x,y,letter,dur]=nodes[i],high=emphasize&&i!==2,anim=calc?plus([.03,1.91,3.62,6.08][i],.43):1;
   local(x,y,()=>{
    box(-90,-46,180,92,17,high?OCEAN:W,high?null:pl[3],3);
    ftext(letter,-50,-3,33,high?GOLD:pl[2]);ftext(dur+' 天',28,-3,34,high?W:INK);
    if(i===2&&change&&!recap){
      label(side>.45?'压缩 1 天':'非关键活动',0,68,side>.45?GOLD:W,INK,22,250,13)
    }
    if(i!==2&&blip>.3&&!recap)rays(0,-48,23,blip,GOLD);
    if(i===2&&!change&&(!calc||d>11.4))label('浮动 2 天',0,71,AQUA,SEA,24,215,13)
   },.84+.16*anim,0,.2+.8*anim)
  }
  local(1098,344,()=>{
   disk(0,0,82,INK);arc(0,0,71,-.5,-.5+progress*2,GOLD,5);
   ftext((!calc||d>9.7)?'9 天':'?',0,-4,40,W)
  },1);
  if(!recap){
   let bright=calc?plus(8.97,.34):1;
   label('A + B + D  =  '+(bright>.15?'9 天':'?'),205,513,emphasize?OCEAN:W,emphasize?W:INK,26,370,10);
   label('A + C + D  =  '+(bright>.15?(5+m)+' 天':'?'),936,506,W,STEEL,26,368,12);
   if(!change&&!calc)label(dirs?'逆推取早  ←':'→  正推取晚',936,203,pl[2],W,25,372,15);
  }
  if(recap){box(229,494,821,63,15,slot>=4?INK:GOLD);ftext(slot===3?'赶工增加成本，快速跟进增加返工风险':'改动后，再算所有路径',640,525,29,slot===3?INK:W)}
  return true
 }
 return false
}

