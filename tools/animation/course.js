function nav(){
 let left=unit.type==='extra'?'拓展':unit.type==='exercise'?'练习':unit.c;
 let title=unit.h.replace(' · ','  /  ');
 box(0,0,1280,88,0,W);line(0,87,1280,87,'#0b3d7620',2);
 let x=45;
 box(x,20,49,49,14,NIGHT);
 for(let q=0;q<3;q++){let h=[15,27,21][q];box(x+11+10*q,58-h,6,h,3,[W,GOLD,'#9ae6d7'][q])}
 let w=ftext(left,114,44,30,pl[2],true,'left',154);
 line(137+w,30,137+w,59,'#cedceb',3);
 ftext(title,162+w,44,31,INK,true,'left',818-w);
 let number=(idx+1)+'/'+stepCount,ww=textSize(number)*22;
 ftext(number,1229,45,22,MUTE,true,'right',87);
 label(part.storyboard?'难点加讲':names[part.k]||'课堂',1210-ww-80,44,pl[1],pl[2],22,171,12,18);
}
function footer(){
 box(0,578,1280,142,0,NIGHT);
 let a0=unit.a,b0=unit.b;
 for(let ii=0;ii<stepCount;ii++){
  const sec=stem[ii],x=48+(sec.a-a0)/(b0-a0)*1184,l=mx(3,(sec.b-sec.a)/(b0-a0)*1184-7);
  box(x,687,l,6,3,'#38516e');
  if(ii<=idx)box(x,687,l*(ii===idx?ph:1),6,3,ii===idx?GOLD:'#90dbd3')
 }
 let cc=part.q[slot],s=cc[2],end=cc[1],last=slot===part.q.length-1,qafter=last?part.b:part.q[slot+1][0];
 let show=opts.cc!==false&&(now>=cc[0]-12&&now<mn(end+280,qafter));
 if(show){
  if(textSize(s,false)>32)para(s,640,630,1180,35,2,W,true,'center',1.24);
  else ftext(s,640,631,40,W,true,'center',1180);
 }else if(opts.cc===false){
  ftext(protect(unit.key),640,630,37,W,true,'center',1166)
 }
}
function stageSet(){
 box(0,0,1280,720,0,pl[0]);
 clip(0,88,1280,490,0,()=>{
  dots(23,121,20,5,5,'#16305818',2.2);
  dots(1177,457,20,5,5,'#16305814',2.2);
  let done=false;
  if(unit.c==='1.1.1')done=bitToy();
  if(unit.c==='10.7.2')done=cpm()||reschedule();
  if(!done)decide();
 });
 nav();footer()
}
function init(cv,book,quality){
 let context=cv.getContext('2d',{alpha:false}),cacheLocal=new Map(),units=new Map(book.units.map(u=>[u.c,u])),hash=new Map();
 let report={small:0,frame:0},audit=quality==='debug',groups=new Map(book.units.map(u=>[u.c,[]]));
 for(let s of book.steps)groups.get(s.c).push(s);
 let traceLog=[],lastContext={};
 let options=typeof quality==='object'?quality:{};
 function draw(ms,extra){
  stage=cv;z=context;ratio=cv.width/1280;testing=audit;debug=report;opts=extra||options;
  cache=cacheLocal;seen=hash;trace=traceLog;trace.length=0;
  now=clamp(round(ms),0,book.total-1);part=headAt(book.steps,now);unit=units.get(part.c);
  stem=groups.get(part.c);idx=stem.indexOf(part);stepCount=stem.length;
  span=mx(.001,(part.b-part.a)/1000);secs=clamp((now-part.a)/1000,0,span);
  ph=secs/span;slot=locate(part.q,now,0);const row=part.q[slot],t1=part.q[slot+1]?.[0]||part.b;
  slip=ramp(now,row[0],t1);txt=row[2];topic=part.h;
  pl=palettes[themes[part.k]??0];
  D=hkey(unit.c+part.ref);
  display=protect(unit.h);zero=(now-unit.a)/1000;enter=plus(0,.35);
  z.save();
  z.setTransform(ratio,0,0,ratio,0,0);
  z.lineCap=z.lineJoin='round';z.globalAlpha=1;
  stageSet();
  z.restore();
  ++report.frame;
  lastContext={unit,part,slot,idx,stepCount,secs,ph,row};
  return lastContext
 }
 return {draw,stat:()=>({...report,cache:cacheLocal.size}),trace:()=>traceLog,context:()=>lastContext,book}
}
return {init,headAt,locate,current,themes,names,palettes};
})();
if(typeof window!=='undefined')window.MG=MG;


