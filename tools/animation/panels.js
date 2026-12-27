function resultHeader(title,tag,color=pl[2]){
 const tx=protect(title);
 let wm=tag?mn(313,textSize(tag)*23+32):0;
 if(tag){label(tag,57,137,color,W,23,314,10,17,true)}
 ftext(tx,wm+(tag?87:57),137,37,INK,true,'left',wm?1116-wm:1149);
}
function storyFlow(){
 let r=recipe(),op=unit.nodes,n=op.length;
 let view=r.view;let infos=r.icons;
 const text=protect(part.h);
 let mark=ph<.18?0:ph<.47?1:2;
 let s=storySplit(),index=s[0],amount=clamp(s[1]),prev=index===0?0:index-1;
 const headlines=index<2?text:unit.key||text;
 if(ph<.65)resultHeader(text);
 else resultHeader(headlines,'考点',pl[2]);
 let w=.991+.022*sin(secs*.77);
 local(285,362,()=>{
   vScene(0,6,w,view,smooth(clamp(.085+.91*ph)));
   if(index>0) {
    let k=infos[index]||semantic(op[index].join(''),'对');
    local(238,-119+4*hover(.83),()=>{disk(0,0,54,W,pl[3],4);glyph(k,0,0,.65,pl[2]);glint(24,-16,amount*.93,10)},.8+.2*amount,-.12,amount)
   }
 },1-.04*(1-enter));
 for(let i=0;i<3;i++){
  let x=678,y=230+i*121,activate=clamp(i<index?1:i===index?amount:0),on=i===index||ph>.866;
  if(i<2){
   let h=pl[3];dash(x,y+42,x,y+83,h,5,[6,10],-secs*24);
   if(i<index)line(x,y+40,x,y+85,pl[2],5)
  }
  const glyphName=infos[i]||semantic(op[i].join(''),'标');
  local(x,y,()=>{
   let bg=on?W:activate>.45?'#ffffffb5':pl[1];
   box(63,-51,474,102,17,bg);
   disk(0,0,43,on?pl[2]:activate>.45?pl[3]:pl[1]);
   if(on){disk(0,0,36,W);glyph(glyphName,0,0,.5,pl[2]);}
   else if(activate>.6){tick(0,0,29,pl[2])}
   else ftext(i+1,0,-1,31,MUTE);
   if(on)box(66,-34,7,68,4,pl[2]);
   let pair=op[i];
   ftext(pair[0],95,-19,28,on?pl[2]:STEEL,true,'left',414);
   let w=418;
   if(activate>0){alpha(mn(1,activate*2),()=>ftext(pair[1],95,21+9*(1-activate),31,INK,true,'left',w))}
   else{box(95,14,120,8,4,'#7391b629');box(224,14,31,8,4,'#7391b629')}
  },1,0,.67+.33*activate)
 }
}
function storySplit(){
 let key='split'+part.a;
 let a=seen.get(key);
 if(!a){
  let cells=part.q,labels=unit.nodes;
  let limits=[0,.31,.62,1];
  let words=allWords();
  for(let j=1;j<=2;j++){
   let target=limits[j],cand=0,match=1.6;
   for(let i=1;i<cells.length;i++){
    let p=(cells[i][0]-part.a)/1000/span;
    if(p<limits[j-1]+.15||p>target+.15)continue;
    let sentence=cells[i][2],sim=abs(p-target);
    for(let phrase of labels[j]){
     for(let p=1;p<phrase.length;p++){
      if(sentence.includes(phrase.slice(p-1,p+1)))sim-=.018
     }
    }
    if(sim<match){cand=p;match=sim}
   }
   if(cand&&abs(cand-target)<.163)limits[j]=cand
  }
  if(limits[1]>limits[2]-.16)limits[2]=limits[1]+.21;
  a=limits;seen.set(key,a)
 }
 let i=ph<a[1]?0:ph<a[2]?1:2;return [i,out(clamp((ph-a[i])*span/.46)),clamp((ph-a[i])/(a[i+1]-a[i]))]
}
function progression(key,idx,x,y,s=1,tag=true){
 let p=clamp(ph*1.5),on=idx===0||(p>(idx-.03)/3);
 let v=out(clamp((ph*3-idx)*3)),colr=on?pl[2]:pl[3];
 local(x,y,()=>{disk(0,0,46,on?pl[1]:W);glyph(key,0,0,.58,colr)},s)
}
function mathPanel(){
 const [j,am,t]=storySplit(), r=recipe();
 resultHeader(part.h);
 let active=unit.nodes[j],ys=[234,355,476];
 let pct=ph,cap=unit.key;
 const ico=r.icons[j]||'算';
 vScene(300,358,1.015,r.view,.35+ph*.55);
 for(let i=0;i<3;i++){
  const u=unit.nodes[i],selected=i===j,w=538;
  let color=selected?pl[2]:INK,show=ph>.86||i<=j;
  local(925,ys[i],()=>{
    box(-298,-52,596,104,17,i===j&&i===2?INK:W);
    disk(-245,0,32,selected?GOLD:pl[1]);ftext(i+1,-245,-1,27,INK);
    ftext(u[0],-190,-22,25,i===j&&i===2?GOLD:pl[2],true,'left',451);
    if(!show){ftext('？',-177,18,31,MUTE)}
    else {
     let q=selected?am:1;
     ftext(u[1],-190,17+8*(1-q),33,i===j&&i===2?W:INK,true,'left',460);
     box(-190,40,407*(i<j?1:out(t)),4,3,i===j&&i===2?TEAL:pl[3])
    }
  },selected?.97+am*.03:1,0,show?1:.54)
 }
 if(ph>.74)label(cap,296,537,INK,W,23,538,12)
}
function chainPanel(){
 const a=recipe(),[j,am,k]=storySplit(),steps=unit.nodes;
 resultHeader(part.h);
 const dotcolor=[OCEAN,TEAL,ORANGE];
 const j2=(slot+1)%6;
 const wide=ph>.9;
 for(let i=0;i<3;i++){
  let x=239+399*i,q=i===j,y=351;
  if(i<2){
   let from=x+159,to=x+240;
   if(i<j){
    arrow(from,y,to,y,pl[2],5,14);
    let p=(secs*.66+i*.38)%1;
    disk(mix(from,to,p),y,7,GOLD)
   }else dash(from,y,to,y,pl[3],4,[7,9],-secs*19)
  }
  let p=i<j?1:q?am:0,da=q?.965+.035*am:1;
  local(x,y,()=>{
   box(-161,-145,322,298,23,q||wide?W:pl[1]);
   disk(0,-54,67,q?pl[1]:pl[0]);
   glyph(a.icons[i]||semantic(steps[i].join(''),'工'),0,-54+(q?5*hover():0),.82,q?dotcolor[i]:pl[2]);
   chipNum(i+1,-133,-116,19,q?pl[2]:pl[3],q?W:INK);
   ftext(steps[i][0],0,40,31,q?pl[2]:STEEL,true,'center',295);
   if(q||i<j||wide)para(steps[i][1],0,103,284,26,2,INK);
   else ftext('· · ·',0,92,37,MUTE);
   if(q)box(-117,140,234*out(k),6,3,dotcolor[i])
  },da,0,.67+.33*p)
 }
 if(ph>.7)label(protect(unit.key),640,538,INK,W,25,1028,11)
 else{let x=193+401*ph*3;box(199,536,878,5,2,pl[3]);disk(199+878*ph,538,10,pl[2])}
}
function hubPanel(){
 let a=recipe(),p=storySplit(),[i,on,q]=p;
 resultHeader(part.h);
 let points=[[247,272],[1033,272],[640,489]];
 let cardtype=protect(unit.h.split(' · ')[0]),t=secs,focus=cue('',.62);
 let c=pl[2];
 for(let j=0;j<3;j++){
  let [xx,yy]=points[j],s=(t*.47+j/3)%1;
  let x=640,y=299;
  let rel=j===2;
  line(x,y,xx,yy,j<=i?pl[2]:pl[3],5);disk(mix(x,xx,s),mix(y,yy,s),8,ORANGE)
 }
 disk(640,293,112,pl[1]);disk(640,293,94,W);
 glyph(a.icons[i]||'链',640,269+3*hover(),.89,pl[2]);
 label(cardtype,640,356,INK,W,23,275,9);
 for(let j=0;j<3;j++){
  let [u,v]=points[j],idx=j,pair=unit.nodes[j];
  local(u,v,()=>{
   box(-181,-65,362,132,21,j===i?pl[2]:W);
   ftext(pair[0],0,-27,27,j===i?GOLD:pl[2],true,'center',326);
   para(pair[1],0,22,320,27,2,j===i?W:INK)
  },i===j?.97+.03*on:1,0,j>i?.66:1)
 }
}
function story(){
 const r=recipe();
 if(unit.d==='math')return mathPanel();
 if(unit.d==='network'&&D%3===1)return hubPanel();
 if((D%5===2||D%7===4)&&unit.n>=3)return chainPanel();
 return storyFlow()
}
function lens(){
 let r=recipe(),bits=r.msgs;
 if(!bits.length&&part.k==='lens')bits=unit.nodes.map(p=>p[0]+' · '+p[1]);
 let n=bits.length;
 let times=lensTiming(bits,r);
 let at=mx(0,times.filter(t=>t<=secs+.081).length-1),cur=slot;
 let lin=mn(1,(slip*.76+.47)),w=.973+.018*hover(.51);
 let view=r.lens||r.view||chooseView(allWords());
 if(r.lens===r.view&&r.lens!=='orchard'&&r.lens!=='fruit'&&r.lens!=='vr'&&!bits.length)view=chooseView(txt);
 const small=protect(unit.h).split('/')[0];
 let banner=protect(unit.key||topic);
 resultHeader(banner,'再举个例子');
 const p=at/mx(n-1,1),prev=mx(0,at-1),u=plus(.05,.56);
 const isAB=unit.d==='compare'||unit.d==='fork';
 let colby=semantic(txt,'光');
 if(!r.msgs.length)view=chooseView(allWords(),r.icons[0]);
 local(285,366,()=>{
   vScene(0,0,w,view,.07+.85*smooth(ph));
   let ico=semantic(bits[at]+txt,r.icons[at%3]||'光');
   local(247,-121+hover(.92)*4,()=>{
    disk(0,0,53,W);glyph(ico,0,0,.61,pl[2]);glint(21,-32,slip*1.51)
   },.91+.09*out(clamp(slip*3.5)),-.088,u)
 },1,0,1);
 let final=at===n-1,dy=mn(116,351/n),s=175+((380-dy*n)/2);
 let pen=octave();
 for(let i=0;i<n;i++){
  let ly=s+(i+.5)*dy,active=i===at,revealed=i<at;
  let a=active?out(clamp((secs+.091-times[i])*2.92)):1;
  if(i<n-1)dash(677,ly+16,677,ly+dy-16,i<at?pl[2]:pl[3],4,[6,8],-secs*22);
  local(677,ly,()=>{
   let rank=active&&final;
   if(revealed){disk(0,0,22,pl[2]);tick(0,0,21)}
   else chipNum(i+1,0,0,active?25:21,active?GOLD:pl[1],INK);
   if(active){box(54,-dy*.445,500,dy*.89,14,rank?NIGHT:W);box(56,-dy*.28,6,dy*.56,3,rank?GOLD:pl[2])}
   if(!active&&!revealed){
    ftext(bits[i],82,0,27,'#536f80',false,'left',451)
   }else ftext(bits[i],82+10*(1-a),0,active?32:28,rank?W:active?pl[2]:INK,true,'left',451)
  },1,0,active||revealed?1:.57)
 }
}
function slideFraction(i,n){return clamp(slip*1.5)}
function octave(){return .55+.45*hover(1)}
function figurePanel(){
 const [nodes,ask,why,mode,key]=part.m;
 const st=out(ramp(secs,0,.33));
 let q=mn(1,.15+.85*out(ramp(secs,.01,mn(7,span*.93))));
 if(span>3)q=mn(1,.13+1.21*ph);
 const c={i:INK,b:pl[2],e:'#9ab7d9',f:'#d5eaff',m:OCEAN,c:'#f1f8ff',h:SEA,d:'#4c6882',r:W,x:W};
 const shapes=atlasArt.scene(key,mode,nodes,q);
 let titles=part.h.split(' · ');
 resultHeader(titles.slice(1).join(' · ')||part.h,titles.length>1?titles[0]:'读图');
 box(48,185,1184,368,22,W);
 local(64,189,()=>{
  for(const [op,x,y,u,v,a,b,d,e]of shapes){
   if(op==='t'){ftext(u,x,y,v,c[a],d>=600,b==='start'?'left':b==='end'?'right':'center',e||510)}
   if(op==='c')disk(x,y,u,c[v]||null,c[a],b);
   if(op==='r')box(x,y,u,v,d,c[a]||null,c[b],e);
   if(op==='l'){
    let pts=x.flat();if(a)pts.push(...x[0]);if(v){z.setLineDash([v,v]);z.lineDashOffset=-secs*12}
    chain(pts,c[y],u);
    if(v){z.setLineDash([]);z.lineDashOffset=0}
   }
  }
 },1,0,.65+.35*st);
}

