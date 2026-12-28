/* Topic boards. Highlight keys are actual recorded sentence onsets in the chapter mix. */
const pointHues=[OCEAN,SEA,'#8558bd','#b86525','#285c8c','#386edd'];
function pointView(){
 let id=part.ref,notes=part.m;
 let [kind,icons,lines,keys]=part.storyboard||pointmap[id]||['field',recipe().icons.join?recipe().icons.join(''):recipe().icons,notes,notes];
 let t=part.marks.map(k=>(k-part.a)/1000),size=notes.length;
 let pieces=notes.map((b,i)=>{
   let j=keys.indexOf(b),a=t[i],fin=t[i+1]??span;
   let q=ramp(secs,a,fin),early=secs+.065>=a,live=early&&secs+.065<fin;
   const g=icons[mx(0,j)]||semantic(b,'图'),k=pointHues[(j<0?i:j)%pointHues.length];
   return {b,a,end:fin,g,info:lines[j]||'',i,j,early,q,live,k,show:plus(a-.14,.46),val:clamp((secs-a)*2.5)}
 });
 let hot=pieces.filter(x=>x.early).at(-1)||pieces[0];
 if(!hot)return;
 const n0=hot.i;
 resultHeader(part.h,part.storyboard?'难点加讲':'要点精讲');
 if(part.storyboard){for(let a of pieces)if(!glyphMap[a.g])a.g=semantic(a.b+a.info,['查','表','签','图','钟'][a.i]||'图');return advancedPoint(kind,hot,pieces)}
 if(typeof movePoint==='function'&&movePoint(hot,pieces))return;
 if(typeof worked==='function'&&worked(kind,hot,pieces))return;
 if(typeof corePoints==='function'&&corePoints(kind,hot,pieces))return;
 if(kind==='path'||kind==='rise')return ptPath(hot,pieces,kind==='rise');
 if(kind==='orbit'||kind==='field')return ptOffice(hot,pieces,kind);
 if(kind==='formula')return ptEquation(hot,pieces);
 return ptOffice(hot,pieces,'field');
}
function ptPath({i,q},cells,lift=false){
 let n=cells.length,gap=mn(1127/n,397),base=529;
 for(let a of cells){
  let x=640+gap*(a.i-(n-1)*.5),u=a.i===i,hue=a.k;
  let y=lift?(base-54-(a.i+1)*(163/n)):302;
  if(lift){
   let lineY=base-23-(base-y-23)*(.11+.89*a.show);
   box(x-gap/2+7,lineY,gap-14,base-lineY,11,a.early?a.k:pl[1]);
   if(a.early){ftext(a.b,x,lineY+31,28,W,true,'center',gap-38)}
   else ftext('0'+(a.i+1),x,base-17,23,MUTE);
   y=lineY-130;
  }else if(a.i<n-1){
   let r=mn(65,gap*.214);
   let k2=clamp((q-.57)/.34);
   let fr=x+r+13,to=x+gap-r-13;
   dash(fr,y,to,y,pl[3],4,[7,9],-28*secs);
   if(a.early)arrow(fr,y,to,y,hue,5,12,u?k2:1);
   if(u&&k2>0)disk(mix(fr,to,k2),y,7,GOLD)
  }
  if(!a.early){
   if(!lift){
    disk(x,y,51,W);ftext('0'+(a.i+1),x,y,28,'#7e8fae');
    line(x-29,y+125,x+29,y+125,pl[3],6)
   }
   continue
  }
  let anim=pop(ramp(secs,a.a-.09,a.a+.59)),k=mn(74,gap*.243);
  let fy=y+(1-anim)*16+hover(.67,a.i)*2;
  local(x,fy,()=>{
    if(!lift){disk(0,0,k+6,u?hue:pl[3]);disk(0,0,k,W)}
    glyph(a.g,0,0,lift?.78:mn(.94,k/75),a.k);
    if(u)glint(k-30,-k*.79,a.show*1.12,13);
  },(.78+.22*anim)*(u?1.05:.95),0,a.show);
  if(lift)para(a.info,x,y+83,gap-17,24,2,INK);
  else{
   let yy=y+127;
   label(a.b,x,yy,u?hue:W,u?W:hue,26,gap-10,13,17);
   para(a.info,x,yy+68,gap-15,26,2,INK)
  }
 }
}
function ptOffice(hot,cells,kind){
 let {i,j,k,g,b,info,q,a,show}=hot,n=cells.length;
 let flip=kind==='orbit',x=flip?859:404,rail=flip?249:1021;
 let dy=mn(107,364/n);
 for(let c of cells){
   let y=364+dy*(c.i-(n-1)*.5),active=c.i===i;
   if(c.i<n-1)dash(rail-165,y+18,rail-165,y+dy-17,c.i<i?c.k:pl[3],3,[5,8],secs*-28)
   let u=active?out(ramp(secs,c.a-.124,c.a+.245)):1;
   box(rail-132,y-dy*.4,331,dy*.8,14,active?NIGHT:c.early?W:'#ffffff76');
   if(c.i<i){disk(rail-165,y,20,c.k);tick(rail-165,y,19,W)}
   else chipNum(c.i+1,rail-165,y,active?24:19,active?GOLD:pl[1],active?INK:MUTE);
   if(c.early){
    ftext(c.b,rail+32,y+7*(1-u),active?28:25,active?W:STEEL,true,'center',298);
    if(active)box(rail-108,y+dy*.383,278*q,4,2,TEAL)
   }else{
    for(let f=-1;f<=1;f++)disk(rail+28+f*17,y,3.5,pl[3])
   }
 }
 if(flip){
  const rr=n===2?163:171,ang=TAU/n,a0=-PI*.52;
  disk(x,339,124,W);arc(x,339,131,-.5,1.5,pl[1],4);
  for(let cell of cells){
   let aa=(cell.i-i)*ang+a0+ang*(1-smooth(show));
   if(n===2)aa=PI/2+aa;
   let px=x+cos(aa)*rr*1.68,py=339+sin(aa)*126;
   let ry=cell.i===i?37:32;
   disk(px,py,ry,cell.early?cell.k:W);
   if(cell.i===i)tick(px,py,29);else ftext('0'+(cell.i+1),px,py,23,cell.early?W:MUTE);
  }
  local(x,336,()=>glyph(g,0,hover(.75)*5,1.33,k),.78+.22*pop(show),-.16*(1-show),.32+.68*show);
 }else{
  const view=pointScenes[part.ref]?.[j]||places[g]||g;
  vScene(x,329,.84,view,.19+.77*q);
  local(x+247,254+hover(.87)*4,()=>{
   disk(0,0,52,W);glyph(g,0,0,.62,k);glint(26,-30,show*1.12)
  },.82+.18*show,-.103)
 }
 local(x,516+9*(1-show),()=>{
   box(-328,-37,656,74,15,W);
   para(info,0,0,605,32,2,k,true,'center',1.06)
 },1,0,.4+.6*show)
}
function ptEquation(hot,cells){
 let {i,j,b,g,q,k,info,show}=hot;
 let view=pointScenes[part.ref]?.[j]||places[g]||g;
 if(/＝|×|÷|−|%/.test(info)&&i>0)view=(j%2?'budget':'balance');
 vScene(298,321,.86,view,.13+.83*q);
 label(b,298,506,k,W,29,453,12);
 let dy=mn(114,382/cells.length);
 for(let a of cells){
   let y=362+dy*(a.i-(cells.length-1)/2),active=i===a.i;
   let white=active&&i===cells.length-1;
   box(556,y-dy*.449,655,dy*.898,16,white?NIGHT:a.early?W:'#ffffff80');
   chipNum(a.i+1,602,y,22,active?GOLD:pl[1],INK);
   if(a.early){
    ftext(a.b,646,y-20,22,white?GOLD:STEEL,true,'left',524);
    ftext(a.info,646,y+17+12*(1-a.show),33,white?W:active?k:INK,true,'left',527)
   }else line(646,y,743,y,pl[3],5)
 }
}
const pointScenes={
 'b1.1.3':['store','delivery','shop','town'],'b1.2.2':['plant','delivery','inspect'],'b1.4.2':['desk','agency','meeting'],'b1.4.3':['data','bridge','mirror','plant','lights'],
 'b2.1.3c':['database','desk','plan','network'],'b2.2.2':['food','shop','bread'],'b2.2.2a':['town','food','security'],'b2.2.5':['fruit','orchard','fruit','plant'],
 'b3.1.2':['meeting','plan','network','desk','budget'],'b3.1.4':['meeting','team','plant','speaker','audit'],'b4.2.3':['desk','agency','security','balance'],
 'b6.1':['plan','meeting','audit'],'b7.2.3a':['plan','balance','budget','bank']
};

