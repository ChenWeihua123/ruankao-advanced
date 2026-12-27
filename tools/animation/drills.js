function classCheck(){
 let [ask,answers,correct]=part.m;
 const labelW=961;
 const reveal=out(ramp(ph,.36,.48)),see=ph>.364;
 const h1=protect(ask);
 let scene=chooseView(ask,recipe().icons[1]||'查');
 let focus=see?'纠正易错点':'随堂辨析';
 let lead=label(focus,58,136,pl[2],W,23,231,11,17,true);
 ftext(see?protect(part.h):'带着问题听',90+lead,136,34,INK,true,'left',1086-lead);
 let progress=plus(.02,.37);
 if(answers.length<2)throw Error('missing options '+part.ref);
 let boxW=mn(598,1170*(ask.length/(ask.length+Math.max(42,answers.join('').length))));
 let width=clamp(boxW,493,590),h=mn(209,ceil(ask.length/16)*40+34),x=53+width/2;
 let big=ask.length>78,fs=big?27:31;
 let th=para(h1,x,175+h/2,width-23,fs,5,INK,true,'center',1.31);
 let hh=mn(213,553-183-mx(th,h)),cy=540-hh/2;
 vScene(x,cy,hh/365,scene,.27+ph*.69);
 let w=1156-width,cx=1231-w,dy=mn(126,363/answers.length);
 for(let i=0;i<answers.length;i++){
  const yes=i===correct&&see,rank=65+i;
  let y=360+(i-(answers.length-1)/2)*dy;
  local(cx+19*(1-progress),y,()=>{
   box(0,-dy*.439,w,dy*.878,16,yes?NIGHT:W);
   if(yes){
    disk(49,0,24,GOLD);tick(49,0,23,INK);
    box(w-15,-dy*.259,6,dy*.518,3,TEAL)
   }else chipNum(String.fromCharCode(rank),49,0,23,pl[1],pl[2]);
   para(answers[i],92,0,w-125,28,answers[i].length>26?3:2,yes?W:INK,true,'left',1.24);
  },1,0,(yes||!see?1:.72));
 }
}
function verdict(){
 const [case0,claim,good,proof,chapter]=part.m;
 let a=out(ramp(ph,.3,.43)),b=out(ramp(ph,.6,.77));
 const done=a>.2;
 resultHeader(part.h,'判断');
 let x=365;
 vScene(270,330,.81,chooseView(case0,'量'),.22+.71*ph);
 const y=512,colr=good?SEA:'#bd422e';
 if(done){
  local(270,y,()=>{
   label(good?'判断成立':'判断有误',0,0,colr,W,27,254,13,24)
  },.84+.16*a,0,a)
 }else{label('能成立吗？',270,y,pl[1],INK,26,259,13)}
 box(525,178,699,369,20,W);
 ftext('题设',561,213,25,pl[2],true,'left',136);para(case0,561,283,625,29,4,INK,true,'left',1.27);
 let liney=347;
 line(557,liney,1187,liney,pl[1],3);
 if(b<.25){
  ftext('待判断的说法',561,382,23,STEEL,true,'left',341);
  para(claim,561,461,624,30,3,done?colr:INK,true,'left',1.28)
  if(done){local(1150,385,()=>{disk(0,0,22,colr);if(good)tick(0,0,23);else cross(0,0,21,W)},a)}
 }else{
  ftext('判断依据',561,386,23,SEA,true,'left',319);
  para(proof,561,452+12*(1-b),620,32,3,INK,true,'left')
 }
}
function deskQuestion(){
 let [ask,how,why,p]=part.m;
 let lead=unit.type==='exercise'?'加练':'课后思考';
 if(p)lead+='  p.'+p;
 resultHeader(seeShort(part.h,33,'换个角度想一想'),lead);
 let view=chooseView(ask,recipe().icons[0]||'查'),t=ph;
 let key='d'+part.ref;
 vScene(308,349,1.012,view,.16+t*.81);
 const a=out(ramp(t,.42,.54));
 let main=a>.18?how:ask;
 box(602,188,607,328,22,W);
 label(a>.18?'答题切入点':'问题',647,245,a>.18?SEA:pl[2],W,22,250,9,18,true);
 para(String(main||ask),648,376+7*(1-a),518,34,5,INK,true,'left',1.33);
 if(a>.32){local(1150,240,()=>{disk(0,0,21,SEA);tick(0,0,20)},a)}
}
function seeShort(str,n,fallback){return str&&str.length<=n?str:fallback}
function example(){
 let [fact,how,ask]=part.m;
 let heading=part.h;
 resultHeader(heading,'案例拆解');
 let a=out(ramp(ph,.29,.42)),b=out(ramp(ph,.67,.78));
 let inc=0;let lines=[['题目要你做什么',ask],['定位事实',fact],['落到得分点',how]];
 vScene(281,344,.94,chooseView(allWords()+' '+fact,'查'),.36+.64*ph);
 let current=b>.5?2:(a>.4?1:0);
 for(let i=0;i<3;i++){
  let focus=i===current,y=230+128*i;
  let high=i===2&&focus,vis=i===0?1:i===1?a:b;
  local(882,y,()=>{
   box(-343,-57,696,116,16,high?NIGHT:W);
   if(focus)box(-342,-33,8,66,3,high?GOLD:pl[2]);
   let title=lines[i][0];
   ftext(title,-313,-33,20,high?GOLD:pl[2],true,'left',636);
   let value=lines[i][1];
   if(typeof value!=='string')value=JSON.stringify(value);
   para(value,-313,12,639,28,2,high?W:INK,true,'left',1.22)
  },1,0,.46+.54*vis)
 }
}
// Each of the 49 processes follows the project team in its mobile library.
const processGlyphs=['','签人组','历车钟','表签检','人脑标','站车度','站法改','签档旗','表信','网开档','对否','机车组','检签档','地车工','钟钟钟','服网检','历盾历','工查','期度','期险钟','算标量','机货工钱','算险钱钱','历旗钱','开钟标','查改检','扫标图','工签信报','工历组','档签钟','人组','量拼','箱工查','车书报','信手表','信对站','地组','挡险光','钟险历','雨光钱','灯车改','人钟档','险历钟','问钱笔','问报对','检钱档','店人组','人路标','信人组','组查旗'];
function briefLane(pos,tag,head,words,isAnswer){
 const light=isAnswer?SEA:pl[2];
 let y=336,amp=plus(0,.45);
 local(916,y+12*(1-amp),()=>{
  box(-299,-143,609,320,23,W);
  label(tag,-260,-95,light,W,23,285,11,17,true);
  if(isAnswer){
   local(242,-96,()=>{disk(0,0,22,AQUA);tick(0,0,25,SEA)},pop(plus(.08,.39)));
  }else question(249,-94,.47,GOLD);
  para(head,-260,-26,526,31,2,INK,true,'left',1.24);
  line(-258,24,269,24,pl[1],3);
  para(words,-260,97,526,29,3,isAnswer?SEA:INK,true,'left',1.34)
 },1,0,.56+.44*amp)
}
function processView(){
 let [role,items,id,head,problem,yes,fig,anchors,why]=part.m;
 let idx0=+id.slice(1),fn=protect(part.h).replace(/^流动图书馆\s*/,'');
 let glyphs=processGlyphs[idx0]||'组改签';
 resultHeader(fn,role==='view'?id+'  方法演练':role==='case'?id+'  现场':id+'  决定');
 if(role!=='view'){
  let ok=role==='answer',w=ph,small=span<4.75;
  if(ok){vScene(302,336,.86,chooseView(yes,glyphs[2]||'签'),ph);label('决策要点',302,518,SEA,W,23,255);}
  else{
   disk(299,354,182,pl[1]);
   clip(35,178,528,286,28,()=>city(57,418,472,164,pl[3],secs*.35));
   road(57,476,511,secs*.74);
   truck(238-62*(1-out(clamp(secs/1.07)))+9*hover(.41),469+hover(2.4),1.085,TEAL,1,true);
   face(475,475,1.13,idx0%6,-1,ph>.53?'think':'wave',true);
   label('流动图书馆',231,401,INK,W,21,217,6);
   local(327,258+hover(.67)*3,()=>{
    disk(0,0,65,W);glyph(glyphs[0],0,0,.74,pl[2]);glint(24,-33,plus(.13,.9)*1.09)
   },.95+.05*pop(plus(.03,.52)))
  }
  briefLane(idx0,ok?'如何处理':'团队遇到了什么',ok?yes:head,ok?(small?anchors[2]:why):problem,ok);return
 }
 let [shape,title,nodes]=fig,n=nodes.length,sep=[pl[2],SEA,LILAC,ORANGE],minTime=mn(.83,span/7);
 label(title,640,215,NIGHT,W,27,1050,14,23)
 let j=clamp(Math.floor((ph+.036)*n),0,n-1),gap=1118/n;
 if(shape==='scale'||shape==='sum'){
  let high=mx(...nodes.map(t=>t[2]),.001),dy=mn(79,284/n);
  let sum=shape==='sum',v=Array(n).fill(0);
  for(let i=0;i<n;i++){
   let [a,b,num]=nodes[i],t=out(ramp(ph,i*.62/n,i*.62/n+.22));
   let y=397+(i-(n-1)/2)*dy;
   let active= j===i,hue=active?NIGHT:sep[i];
   box(116,y-dy*.445,1053,dy*.89,14,active?W:'#ffffffa1');
   glyph(glyphs[i]||'量',158,y,.315,hue);
   ftext(a,198,y,26,hue,true,'left',238);
   let bx=450;box(bx,y-13,409,26,8,pl[1]);
   if(sum&&i===n-1&&Math.abs(nodes.slice(0,-1).reduce((x,o)=>x+o[2],0)-num)<.01){
    for(let k=0;k<n-1;k++){let gk=nodes[k][2]/high*409*t;box(bx,y-13,gk,26,2,sep[k]);bx+=gk}
   }else box(bx,y-13,t*num/high*409,26,8,sep[i]);
   if(t>0.01)local(1123,y,()=>ftext(b,0,0,29,hue,true,'right',240),.94+.06*t,0,t);
  }
  return
 }
 if(shape==='matrix'||shape==='set'){
  let yy=392,g=1132/n;
  for(let i=0;i<n;i++){
   let on=i<=j,sel=i===j,t=plus(i*span/(n+1)-.12,.56),x=640+g*(i-(n-1)/2);
   local(x,yy+(1-t)*14,()=>{
    box(-g/2+8,-118,g-16,246,17,sel?NIGHT:W);
    glyph(glyphs[i]||'组',0,-56+hover(.97,i)*3,.62,sel?GOLD:sep[i]);
    ftext(nodes[i][0],0,14,26,sel?GOLD:sep[i],true,'center',g-55);
    para(nodes[i][1],0,76,g-50,29,2,sel?W:INK);
   },1,0,mx(.36,t))
  }
  return
 }
 if(shape==='fork'){
  disk(640,358,54,pl[1]);glyph('路',640,358,.58,pl[2]);
  for(let i=0;i<2;i++){
   let sign=i?1:-1;let x=640+sign*357,anim=plus(i*span*.39+.103,.62);
   arrow(640+sign*54,358,640+sign*112,358,sep[i],5,13,.3+.7*anim);
   local(x,390,()=>{
    box(-230,-120,460,234,20,W);
    glyph(glyphs[i]||'表',0,-64,.52,sep[i]);
    ftext(nodes[i][0],0,0,29,sep[i],true,'center',386);
    para(nodes[i][1],0,63,409,32,2,INK)
   },.963+.037*anim,0,.44+.56*anim);
  }
  return
 }
 for(let i=0;i<n;i++){
  let s=plus(i*span*.72/n-.09,.5),accent=shape==='split'&&i===1?ORANGE:sep[i];
  let x=640+gap*(i-(n-1)/2);
  let y=365+(shape==='rank'?(1-i)*24:0),shift=j===i;
  if(i<n-1){
    let right=x+gap,yn=y-(shape==='rank'?24:0);
    let v=clamp((ph-(i+.42)/n)*n*1.86);
    dash(x+86,y,right-86,yn,pl[3],5,[8,11],secs*-20);
    arrow(x+86,y,right-86,yn,accent,5,11,v)
  }
  local(x,y,()=>{
   disk(0,0,76,shift?accent:W);disk(0,0,68,W);
   glyph(glyphs[i]||'表',0,hover(.88,i)*5,.78,accent);
   ftext(nodes[i][0],0,93,27,accent,true,'center',gap-18);
   para(nodes[i][1],0,144,gap-14,29,2,INK)
  },.96+.04*s,0,.42+.58*s)
 }
}
function goalView(){
 let [id,group,answer,concept,title,inputs,answers,limit,target,check,stat,steps,ask,take]=part.m;
 const icon=['','组','人','路','历','工','票','度','险'][group],col1=answer?SEA:pl[2];
 resultHeader(answer?concept+'  /  '+stat:title,id+(answer?'  验证':'  观察'));
 const h=answer?'看结果':'找证据';
 let y=182;
 box(57,186,638,342,20,W);
 let step=ph>.65&&span>8;
 ftext(answer?'计算结果':concept,94,232,27,col1,true,'left',568);
 for(let i=0;i<2;i++){
  let [a,b,v]=answer?answers[i]:inputs[i],value=answer?b:v+b;
  let left=90+i*293,delay=i?mn(span*.33,1.4):.064;
  let t=plus(delay,.49);
  local(left+140,328,()=>{
   box(-140,-59,280,120,15,answer&&i===1?NIGHT:pl[0]);
   ftext(a,0,-27,23,answer&&i===1?AQUA:STEEL,true,'center',250);
   ftext(value,0,20,39,answer&&i===1?GOLD:INK,true,'center',247)
  },.965+.035*pop(t),0,.56+.44*t)
 }
 let what=answer?take:limit;
 para(what,96,458,565,29,3,INK,true,'left');
 vScene(963,285,.67,chooseView(title+concept,icon),ph);
 box(735,408,482,120,16,answer?NIGHT:W);
 para(answer?check:ask,976,468,444,25,3,answer?W:INK,true,'center',1.24)
}

const line0=(...a)=>line(...a);
function decide(){
 if(part.k==="term"||part.echo)return termView();
 if(part.k==="point")return pointView();
 if(uniqueScene()||specific())return;
 switch(part.k){
  case 'story':case 'story2':return story();
  case 'check':return classCheck();
  case 'atlas':return figurePanel();
  case 'lens':return lens();
  case 'desk':return deskQuestion();
  case 'test':return verdict();
  case 'goal':return goalView();
  case 'process':return processView();
  case 'example':return example();
  default:throw Error('Invalid scene '+part.k)
 }
}
