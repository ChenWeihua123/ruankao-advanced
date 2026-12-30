// A teaching shot is a continuous camera pass, a fork, a machine or a measured comparison.
// The trail does not imply a dependency when the unit specifies sibling concepts.
const byTheme={
 library:0,borrow:0,shop:2,bookshop:3,bread:4,coffee:2,cake:2,food:4,parcel:0,store:2,hospital:1,dispenser:1,
 orchard:1,fruit:4,bus:0,car:5,delivery:0,lights:3,forest:1,agency:0,town:5,bridge:5,plant:0,power:4,campus:3,
 packet:5,hub:3,cloud:5,mirror:3,database:0,network:5,vr:3,team:1,meeting:0,speaker:4,sign:1,debate:2,
 desk:0,plan:3,audit:4,security:1,print:5,data:0,inspect:1,bank:4,balance:5,budget:4,timetable:0,clock:3,choice:1,warning:2
};
function setHeader(name,note,tag='',n=idx+1){
 const text=String(name).replace(/[　 ]*·[ 　]*/g,' · ');
 const note0=String(note||'').replace(/^【|】$/g,'');
 const width=clamp(mx(126+textSize(text)*41,68+textSize(note0,false)*28),492,866);
 let aa=1-enter,xc=640,top=26+aa*8;
 const hh=note0?120:84;
 box(xc-width/2,top+6,width,hh,34,'#21487214');
 box(xc-width/2,top,width,hh,34,W);
 const number=String(n);let r=24;
 let x=xc-mn(textSize(text)*40,width-125)/2-6;
 disk(x,top+39,r,BLUE);
 ftext(number,x,top+38,28,W,true,'center',38);
 ftext(text,xc+34,top+38,40,INK,true,'center',width-124);
 if(note0)ftext(note0,xc,top+88,28,'#39566e',false,'center',width-48);
 if(tag&&textSize(tag)*22<159){
  capsule(tag,1171,57,22,'#2c5069','#ffffffed',192,15,43)
 }
}
function homeLabel(){
 const title=(unit?.stage==='bonus'?'大纲补充':unit?.type==='exercise'?'章末案例':part.c);
 let x=44,y=42; mark(x+16,y+9,.83);
 ftext(title,x+46,y+10,24,DEEP,true,'left',120);
 if(unit?.stage!=='bonus'&&unit?.p?.[0]){
   const p=unit.p;
   let text=p[0]===p[1]?p[0]+' 页':p[0]+'–'+p[1]+' 页';
   ftext(text,46,96,20,'#395a70',false,'left',143)
 }
 const flag=reviewFlags[bookNow.id]?.[cutIndex];
 if(flag&&age<5.25){
   const active=stepEase(age,.25,.62)*(1-stepEase(age,mn(4.68,runTime-.55),mn(5.25,runTime-.1)));
   if(active>.003)local(45-13*(1-active),135,()=>{
     const high=!!flag.topic;
     const both=flag.key&&high;
     const tag=both?'重点·高频':high?'案例高频':'重点 '+flag.key;
     const width=both?160:high?152:129;
     const bg=high?'#244674':'#126e64';
     box(0,-19,width,38,14,bg);
     poly([14,-12,31,-12,31,11,22.5,5,14,11],high?'#ffd067':'#a6f2da');
     ftext(tag,42,0,23,W,true,'left',width-53);
   },1,0,active);
 }
}
const tagTitles={story:'项目现场',story2:'拆开来看',lens:'换个情境',point:'重点推演',atlas:'读图',term:'过程辨析',check:'随堂一题',test:'判断题',desk:'考点追问',example:'案例拆解',process:'流动图书馆',goal:'绩效检验'};
function stepTag(){return part.stage==='deep'?'难点加讲':part.stage==='bonus'?'大纲补充':tagTitles[part.k]||''}
function locale(k=0){
 const q=recipe(),who=(part.k==='lens'?q.lens:q.view)||'library';
 return [who,byTheme[who]??(chapterId+2)%6];
}
function smallerTitle(text){
 return text.replace(/项目管理师教程（第4版）/g,'').replace(/（[^）]*?）/g,m=>m.length>19?'':m).replace('项目管理的','项目管理').trim();
}
function drawTownItem(id,x,y,size,pg=ph,back=true){
 // Art from the library of subject-specific objects in the source project.
 local(x,y,()=>{
  if(back){
   oval(0,108,201,21,'#28587419');
   disk(0,-3,157,'#ffffff73');disk(65,-52,118,'#ffffff53');
  }
  vScene(0,-12,.82,id,pg)
 },size)
}
function ruleTitle(){
 let h=part.h;
 if(part.k==='story'&&h===unit.t)return unit.h;
 if(part.k==='lens'&&h===unit.key)return unit.h;
 return h;
}
function spot(x,y,icon,scale,on=false,t=0,accent=BLUE){
 const p=1+.04*sin(PI*clamp(t*3));
 local(x,y,()=>{
   oval(1,69,67,10,'#18314e14');
   disk(0,4,67,on?accent:'#c1dce9');
   disk(0,-1,66,W);
   glyph(icon,0,-2,.76,accent,.046*sin(chapterAge*2.4));
   if(on&&t<.48)starburst(0,0,71,t/.48);
 },scale*p)
}
function thought(){
 const [view,bg]=locale();
 let a=recipe(), lens=part.k==='lens';
 let bits=lens&&a.msgs.length>0?a.msgs:unit.nodes.map(n=>n[0]);
 let count=bits.length;const times=lens?lensTiming(bits,a):null;
 let [j,am,within]=lens?(()=>{const i=mx(0,times.filter(t=>t<=secs+.05).length-1),start=times[i],end=times[i+1]??span;return[i,out(ramp(secs,start-.03,start+.53)),ramp(secs,start,end)]})():storySplit();
 const isBranch=!lens&&['compare','fork','network','stack'].includes(unit.d);
 const names=lens?bits:unit.nodes.map(n=>n[0]);
 const icons=names.map((msg,i)=>lens?semantic(msg,a.icons?.[i]||'查'):a.icons?.[i]||semantic(msg,'图'));
 const accent=accents[bg],color=skies[bg],n=names.length;
 let layout=lens?(D%2?'path':'bridge'):unit.d==='math'?'math':isBranch?'fan':D%3===0?'bridge':'path';
 if(lens&&(n>4||part.c==='12.1.3'))layout='bridge';
 let w=(j+am-1),l=clamp((secs-.03)/mx(.1,span-.07)),scaleIn=1-.08*stepEase(l,.79,.99);
 let progress=clamp((w+1)/n);
 const imgx=layout==='bridge'?225:234;
 const zoom=1-.19*stepEase(ph,.72,.99);
 const walkX=450*(w+1)/n;
 landscape(bg,chapterAge*9+walkX*.44);
 let X=ct(ph,.65,1,0,-42);
 let pg=progress,drift=sin(chapterAge*.79)*4;
 if(layout==='bridge'){
  const spacious=n<4;
  const high=spacious?257:217,low=spacious?493:521,dy=n===1?0:(low-high)/(n-1);
  const y=k=>n===1?355:high+dy*k;
  const trackX=576;
  let yH=mix(y(mx(0,j-1)),y(j),am);
  let xx=240+drift-16*progress,initial=1-clamp(age/.68);
  drawTownItem(view,xx-160*(initial**3),386,mn(1.04,scaleIn*1.06),pg);
  for(let i=0;i<n-1;i++){
   let u=clamp(w-i);let x1=trackX+(i%2?19:0),x2=trackX+(i%2?0:19);
   trail(x1,y(i),x2,y(i+1),1,'#ffffffdc',12,false);trail(x1,y(i),x2,y(i+1),u,accent,11,false)
  }
  for(let i=0;i<n;i++){
    let s=i===j,revealed=i<=j,px=trackX+(i%2?19:0),yy=y(i);
    disk(px,yy,19,revealed?accent:W);
    if(i<j)tick(px,yy,17,W);else if(i>j)ftext(i+1,px,yy,21,DEEP);
    let width=555,xx=666,t=i<j?1:s?am:0;
    const fy=spacious?94:mn(84,dy-9);
    local(xx+15*(1-t),yy,()=>{
     if(s)box(-5,-fy/2+5,width+5,fy,26,'#203b4c23');
     box(0,-fy/2,width,fy,24,s?DARK:revealed?W:'#ffffff8a');
     if(!revealed) {
       disk(40,0,19,color[1]);ftext(String(i+1),40,0,22,accent);
       box(79,-5,93+((D+i*19)%131),10,5,'#83a3b84a');box(322,-5,44,10,5,'#83a3b836');
     } else {
       disk(43,0,27,s?'#fff9e9':color[0]);glyph(icons[i],43,1,.34,accent);
       if(lens){
        fitLines(names[i],88,0,448,fy-6,n>4?26:31,s?W:INK,true,'left',1.14,2)
       }else {
        ftext(names[i],89,-17,24,s?GOLD:accent,true,'left',432);
        ftext(unit.nodes[i][1],89,18,29,s?W:DARK,true,'left',441);
       }
     }
    },1,0,i<=j?1:.86)
  }
  let leap=sin(PI*am);
  hero(trackX+19*clamp(j%2?am:1-am)-34*leap-15,yH-11-14*leap,.72,j===n-1?'happy':'bright',1,leap*.15,'point',clamp(1-abs(am-.9)*10))
 }else if(layout==='fan'){
   const hub=600;let fanWidth=472;
   let p=am,yy=[263,410,263],xx=[209,640,1071];
   for(let i=0;i<3;i++){
     let u=i<j?1:i===j?am:0;
     let tx=xx[i],ty=yy[i];
     if(i===1)continue;
     trail(640,425,tx,ty+22,1,'#fffef8',16,false);
     trail(640,425,tx,ty+22,u,accent,9,false)
   }
   for(let i=0;i<3;i++){
    let u=i<j?1:i===j?p:0,s=i===j;
    let x=xx[i],y=yy[i];
    const tint=i===1?DARK:accent;
    spot(x,y,icons[i],s?1.03:.83,s,within*3,tint);
    let ly=i===1?518:y+121;
    capsule(names[i],x,ly-16,29,s?W:tint,s?tint:W,374,24,52);
    if(u>.01){alpha(clamp(2*u),()=>fitLines(unit.nodes[i][1],x,ly+44+9*(1-u),370,85,30,DARK,true,'center',1.18,2))}
   }
   drawTownItem(view,part.c==='15.1.4'?591:640,249,.56,pg,false);
   const xxH=ct(am,0,1,xx[mx(0,j-1)],xx[j]),l0=mx(0,j-1);
   let hx=mix(xxH,640,.34),hy=mix(yy[l0],yy[j],am)-17-72*sin(PI*am);
   if(j===1)hx-=am*141;
   if(j===2)hx-=141*(1-am);
   hero(hx,hy,.77,j===2?'happy':'bright',j===0?-1:1,.09*sin(PI*am),'wave')
 }else if(layout==='math'){
   const [i,show]=[j,am];
   let p=mix(0,1,ph);
   drawTownItem(view,274,352,1.02,p);
   const dy=119;
   for(let l=0;l<3;l++){
    const y=253+dy*l,s=l===i,on=i>=l,t=i>l?1:s?show:0;
    if(l===2){box(621,y-67,568,5,3,'#7098b670')}
    local(905,y,()=>{
      if(on){box(-306,-46,613,94,24,s?DARK:W);disk(-262,0,28,s?GOLD:color[1]);glyph(icons[l],-262,0,.36,DEEP)}
      else{box(-306,-46,613,94,24,'#ffffff8a');disk(-262,0,19,W);ftext(l+1,-262,0,21,DEEP)}
      ftext(names[l],-213,-2,27,s?'#d7f4ff':DEEP,true,'left',190);
      if(on)alpha(t,()=>fitLines(unit.nodes[l][1],277,0,293,88,31,s?GOLD:INK,true,'right',1.14,2));
      else box(128,-6,134,12,6,'#6898b743')
    },1,0,1)
   }
   const yy=253+dy*(i-(1-show)*(i?1:0));
   hero(535-23*sin(PI*show),yy,.75,i===2?'happy':'think',1,.02,'point')
 }else{
  // The camera moves between real objects and pulls back to the complete cause/effect view.
  let spread=n<4?368:288;
  let focus=(j-(n-1)/2-(1-am)*(j>0?1:0))*spread;
  let away=stepEase(ph,.70,.98);
  const scale=1+(n>3?.022:.078)*(1-away),pan=focus*(scale-1)*1.08;
  const yLine=391;
  const xx=k=>640+(k-(n-1)*.5)*spread*scale-pan;
  const yy=k=>yLine+(unit.d==='stack'?-12*(k-1):9*sin(1.56*k+D));
  const trackOn=lens?false:unit.d==='flow';
  let hx=xx(mx(0,j-1))+(j?am*spread*scale:0),hy=mix(yy(mx(0,j-1)),yy(j),am);
  for(let i=0;i<n-1;i++){
   let fr=xx(i)+57,to=xx(i+1)-62;
   trail(fr,yy(i),to,yy(i+1),1,'#ffffffcf',15,trackOn);
   trail(fr,yy(i),to,yy(i+1),clamp(w-i),accent,10,trackOn)
  }
  for(let i=0;i<n;i++){
   let x=xx(i),y=yy(i),appeared=i<j?1:i===j?am:0,focus=i===j;
   if(i<=j){
    const g=icons[i];
    spot(x,y-4,g,focus?1:.8,focus,within*4,accent);
    if(lens){
     let h=mn(spread-18,380);
     box(x-h/2,y+85,h,96,27,focus?DARK:'#fffffff5');
     fitLines(names[i],x,y+133,h-30,86,29,focus?W:DARK,true,'center',1.19,3);
    }else{
     capsule(names[i],x,y+105,29,focus?W:DEEP,focus?DARK:W,320,23,54);
     fitLines(unit.nodes[i][1],x,y+168,334,68,27,INK,true,'center',1.16,2)
    }
   }else{
     disk(x,y,42,'#ffffffd0');ftext(String(i+1).padStart(2,'0'),x,y,29,accent);
     box(x-62,y+103,124,11,6,'#5b859141')
   }
  }
  let travel=sin(PI*am);
  let act=j===n-1?'happy':'bright';
  const park=j===0?1:-1;
  let ey=hy-130-travel*24;
  hero(hx+10,ey,.84,act,park,.19*travel,travel>.2?'jump':'wave',clamp(1-abs(am-.9)*12));
  if(n===3||!lens){
    let side=j<1?1:-1;
    const dx=640+(hx-640)*.37+side*207;
    let fade=stepEase(abs(hx-dx),73,209);if(dx>90&&dx<1190&&fade>.01)alpha(fade,()=>drawTownItem(view,dx,245,.51+.05*away,pg,false));
  }
 }
 const head=smallerTitle(lens?part.h:unit.h),note=smallerTitle(lens?unit.h:part.h);
 setHeader(head,note===head?unit.key:note,stepTag());
}
function intro(){
 const e=bookNow.edition, color=byTheme[e.place]??0,t=age;
 const b=skies[color],u=pathEase(t,.02,1.26),beat=pathEase(t,3.4,5.1);
 landscape(color,t*22+125*u);
 const hub=mix(978,971,beat),h=386;
 actOne(e,hub+150*(1-u),h,beat);
 const startX=mix(-137,665,u),y=435-122*sin(PI*u);
 oval(startX,560,77*(1-.55*sin(PI*u)),12,'#28435a25');
 hero(startX,y,1.4,ph<.24?'bright':ph<.71?'think':'happy',1,-.14*sin(u*PI),'wave',clamp(1-abs(t-1.21)*4));
 if(t<2)starburst(692,y,122,clamp((t-1.12)/.74));
 if(t>2&&ph<.8) {
  local(723,246+6*sin(t*2),()=>{disk(0,0,33,W);ftext('?',0,-2,46,DEEP)},bounce(t,2,2.58),.13)
 }
 const dx=-43*(1-out(clamp(t/.48)));
 local(dx,0,()=>{
  mark(111,111,1);ftext('知序   ·   信息系统项目管理师',149,110,26,DEEP,true,'left',450);
  capsule('第 '+chapterId+' 章',158,204,29,W,BLUE,195,26,55);
  let drop=1-bounce(t,.07,.71);
  ftext(bookNow.title,86,298+24*drop,66,INK,true,'left',517);
  box(90,356,58+mx(0,394*stepEase(t,.32,1.05)),8,5,'#ffffffd4');
  box(90,356,127*stepEase(t,.34,1.2),8,5,GOLD);
  local(88,450+10*(1-u),()=>{
   box(-8,-65,482,135,31,'#fffffffa');
   fitLines(e.hook,19,0,435,121,36,INK,true,'left',1.21,2);
  },1,0,clamp(.45+.6*u))
 })
}
function summary(){
 const e=bookNow.edition,id=byTheme[e.place]??0,c=accents[id];
 const u=stepEase(ph,.03,.85);
 const converges=e.logic==='branch',fork=e.logic==='fork',fan=e.logic==='fan',loop=e.logic==='loop';
 const ret=clamp((age-runTime+3.36)/1.81);
 landscape(id,chapterAge*7+361*u);
 const reveal=({7:[0,.278,.437],10:[0,.18,.37],11:[0,.12,.225],12:[0,.35,.62],14:[0,.195,.54],21:[0,.19,.41],24:[0,.32,.54]})[chapterId]||[0,.255,.519];
 const focus=mx(0,reveal.filter(a=>a<=ph).length-1);
 const p=stepEase(ph,reveal[focus]-.012,reveal[focus]+.044);
 const zoom=1+(converges||fork?.08:.135)*(1-u);
 const h0=fan?404:loop?353:372;
 const centres=converges?[[332,253],[332,455],[978,370]]:fork?[[285,369],[948,253],[948,455]]:[[229,h0],[640,h0],[1050,h0]];
 const tag=(e.logic==='fork'?'辨别目标':fan?'并列辨析':converges?'合并判断':loop?'检验反馈':'推演过程');
 const hubName=({3:'职责边界',11:'同一检查日',20:'管理视角'})[chapterId];
 local(640,358,()=>local(-640,-358,()=>{
   const recenter=(i,where)=>{
     const [x,y]=centres[i];
     if((converges&&i<2)||(fork&&i>0))return [x+211,y-72];
     return [x+130,y-118];
   };
   const move=loop?stepEase(ph,.75,.976):0;
   const transfer=(x0,y0,x1,y1,xm,t)=>{
     trail(x0,y0,xm,y0,clamp(t/.33),c,12,false);
     trail(xm,y0,xm,y1,clamp((t-.317)/.336),c,12,false);
     trail(xm,y1,x1,y1,clamp((t-.634)/.366),c,12);
   };
   if(converges||fork){
     for(let j=0;j<2;j++){
       const t=stepEase(ph,reveal[fork?j+1:2]-.092,reveal[fork?j+1:2]+.009);
       if(converges)transfer(565,centres[j][1]+14,813,338,686,t);
       else transfer(417,340,693,centres[j+1][1]+14,570,t);
     }
   }else if(fan){
     const pr=stepEase(ph,.01,.28),acol=skies[id][4];
     for(let i=0;i<3;i++){
       const to=centres[i][0];
       let k=stepEase(ph,reveal[i]-.065,reveal[i]+.04);
       trail(640,208,to,277,k,acol,8,false);
       if(k>.98)disk(to,278,8,acol)
     }
     capsule(hubName,640,208,27,c,W,249,23,50);
   }else{
     for(let i=1;i<3;i++){
       const [x,y]=centres[i],a=stepEase(ph,reveal[i]-.1,reveal[i]+.009);
       trail(centres[i-1][0]+91,y-39,x-102,y-39,a,c,13);
     }
     if(loop){
       trail(1050,489,1050,553,clamp(move*5),c,9,false);
       trail(1050,553,229,553,clamp((move-.175)*1.54),c,9,false);
       trail(229,553,229,493,clamp((move-.81)*5.35),c,9)
     }
   }
   for(let i=0;i<3;i++){
    const [x,y]=centres[i],ap=bounce(ph,reveal[i]-.017,reveal[i]+.046),active=i===focus;
    const horizontal=(converges&&i<2)||(fork&&i>0);
    const [name,detail,pic]=e.stops[i];
    local(x,y,()=>{
     if(horizontal){
       spot(-155,0,pic,.85,active,1,c);
       capsule(name,51,-21,29,W,DARK,330,24,53);
       fitLines(detail,51,43,301,67,27,DARK,true,'center',1.15,2);
     }else{
       spot(0,-45,pic,.9,active,1,c);
       capsule(name,0,55,30,W,DARK,363,24,55);
       fitLines(detail,0,115,371,74,28,DARK,true,'center',1.15,2);
     }
    },.87+.13*ap,0,mn(1,ap))
   }
   const [x0,y0]=recenter(mx(0,focus-1)),[x1,y1]=recenter(focus);
   let hx=mix(x0,x1,p),hy=mix(y0,y1,p);
   if(loop&&move>.001){
     hx=mix(x1,centres[0][0]+130,move);
     hy-=mn(38,46*sin(PI*move));
   }
   let v=sin(PI*p);
   if(fork&&focus===1)hx-=128*(1-p)*p;
   const arcY=fan?hy+21+9*v:mx(207,hy-43*v);
   hero(hx,arcY,fan?.60:.67,focus===2?'happy':'bright',focus===2?-1:1,-.09*v,'wave')
 }),zoom);
 setHeader('全景回顾  ·  '+bookNow.title,e.hook,tag,chapterId);
 if(ret>.025)alpha(ret,()=>capsule(e.answer,640,650,34,W,DARK,1140,34,70))
}
