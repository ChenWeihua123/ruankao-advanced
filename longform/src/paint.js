function subtitles(){
 const row=part.q[slot];if(!row)return;
 const ccStart=row[0],ccEnd=row[1],text0=row[2].replace(/^\[.*?\]/,'');
 if(now<ccStart-16||now>ccEnd+19)return;
 const size=textSize(text0);
 const n=mn(36,1100/mx(1,size));
 let single=n>=30.5,h=single?78:103;
 let wid=single?mn(1180,size*n+71):mn(1180,mx(895,szOfTitle(text0)));
 box(640-wid/2,648-h*.5,wid,h,28,'#1b304bf6');
 if(single)ftext(text0,640,647,n,W,true,'center',wid-48);
 else fitLines(text0,640,649,wid-45,h-12,32,W,true,'center',1.2,2);
}
function szOfTitle(t){return textSize(t)*19.5+72}
function filmFrame(){
 if(part.k==='promo')return promoDraw();
 if(part.k==='intro')return intro();
 if(part.k==='field')return fieldActivity();
 if(part.k==='review')return quickReview();
 if(part.k==='outro')return summary();
 let g=part.k;
 if(part.echo||g==='term')codedTerms();
 else if(g==='point'||g==='atlas')diagrams();
 else if(g==='test'||g==='check'||g==='desk')answering();
 else if(g==='example')fieldCase();
 else if(g==='process')showProcess();
 else if(g==='goal')areaGoal();
 else if(!special())thought();
 homeLabel();
}
function sceneClock(plan,index,globalFrame,ctx,settings={}){
 bookNow=plan;chapterId=plan.n;cutIndex=index;part=plan.cuts[index];
 frameNo=globalFrame;clockFps=plan.fps;chapterAge=globalFrame/clockFps;
 runTime=(part.end-part.fromFrame)/clockFps;
 clockFrame=globalFrame-part.fromFrame;
 age=clockFrame/clockFps;remain=runTime-age;
 pre=(part.lead-clockFrame)/clockFps;
 const raw=part.offset??0;
 now=raw+round(1000*(clockFrame-part.lead)/clockFps);
 unit=plan.units[part.unit]||{};
 idx=part.index||0;stepCount=part.steps||1;
 span=mx(.01,(part.b-part.a)/1000);secs=clamp((now-part.a)/1000,0,span);ph=secs/span;
 slot=locate(part.q,now,0);let row=part.q[slot];txt=row?.[2]??'';
 slip=row?ramp(now,row[0],row[1]):0;
 topic=part.h;display=protect(unit.h);enter=settings.intro??out(clamp(age/.32));zero=chapterAge-(unit.fromFrame??0)/clockFps;
 D=hkey(part.c+part.ref);pl=palettes[themes[part.k]??0];
 z=ctx;stage=ctx.canvas;ratio=settings.scale??stage.width/1280;
 opts=settings;debug=settings.report||{small:0};trace=settings.trace||[];testing=!!settings.trace;
 cache=settings.cache;seen=settings.seen;
}
function makeStage(plan){
 const memory=new Map(), remembered=new Map();
 let prevSurface,prevIndex=-1;
 function draw(canvas,index,frame,settings={}){
   const ctx=canvas.getContext('2d',{alpha:false});
   const item=plan.cuts[index];
   // Match the cut in the continuous two-press and earned value shots. Elsewhere,
   // slide once over the *real* prior frame, including at the end of the 15s teaser.
   const promo=item.k==='promo';
   const transition=index>0&&!settings.clean&&(promo?!['cutTwo','tie','ev'].includes(item.scene):(item.lead>.5*plan.fps||item.k==='outro'));
   const blend=settings.blend??ease(clamp((frame-item.fromFrame)/(plan.fps*.38)));
   if(transition&&blend<1&&prevIndex!==index-1){
    if(!prevSurface)prevSurface=browser?document.createElement('canvas'):new canvas.constructor(canvas.width,canvas.height);
    if(prevSurface.width!==canvas.width)prevSurface.width=canvas.width;
    if(prevSurface.height!==canvas.height)prevSurface.height=canvas.height;
    draw(prevSurface,index-1,item.fromFrame-1,{clean:true,captions:false});
    prevIndex=index-1;
   }
   sceneClock(plan,index,frame,ctx,{cache:memory,seen:remembered,...settings});
   z.save();z.setTransform(ratio,0,0,ratio,0,0);z.lineCap=z.lineJoin='round';z.globalAlpha=1;
   try{
    filmFrame();
    if(settings.captions!==false)subtitles();
    if(part.k!=='promo'){
     // Teaching progress is unchanged until practice. Split the remaining path
     // between the read-along challenge, quick review and closing panorama.
     const edge=bookNow.practice,span0=bookNow.progressFrames||bookNow.frames;
     const l=edge==null||frame<edge?1280*(frame+1)/span0:
       mix(1280*edge/span0,1280,(frame+1-edge)/(bookNow.frames-edge));
     box(0,713,1280,7,0,'#1c42643d');box(0,713,l,7,0,BLUE);box(mx(0,l-13),713,13,7,3,GOLD)
    }
    if(transition&&blend<1){
      // The previous world recedes behind a soft travelling wave. The new clock never pauses.
      const group=promo&&plan.cuts[index-1].act!==item.act;
      const a=1-blend,x=promo?(1629*a-123):1490*a-113;
      z.save();z.beginPath();z.moveTo(-5,-2);z.lineTo(x+114,-2);
      z.bezierCurveTo(x+68,167,x-103,504,x-101,723);z.lineTo(-5,723);z.closePath();z.clip();
      z.drawImage(prevSurface,-104*blend,0,1280+104*blend,720);
      const wave=(p,c)=>{z.beginPath();z.moveTo(x+114-p,-3);z.bezierCurveTo(x+68-p,167,x-103-p,504,x-101-p,724);z.lineTo(x+162,724);z.lineTo(x+162,-2);z.closePath();fill(c)};
      if(promo){
       if(group){wave(102,fi.gold);wave(81,W);wave(66,item.act%2?fi.blue:fi.teal);wave(7,fi.sky)}
       else{wave(18,fi.light);wave(9,W)}
      }else{wave(51,GOLD);wave(40,POOL);wave(15,'#e4fcff')}
      z.restore();
    }
   }finally{z.restore()}
 }
 return {draw,stats:()=>[memory.size,remembered.size]}
}
return {makeStage};
