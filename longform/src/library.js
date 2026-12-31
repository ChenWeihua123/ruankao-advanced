// One uninterrupted trip. The bus stops under the question, and starts again
// when the signs along the street turn from observations to decisions.
function showProcess(){
 const [role,,id,title,,,fig]=part.m;
 if(role==='view'){
   landscape(0,chapterAge*9+ph*146);
   setHeader(part.h,fig[1],id+' · 方法');
   local(0,7,()=>processView());hero(1126,127,.49,'bright',-1,0,'wave');
   return
 }
 const ok=role==='answer';
 const [problem,decision,signs]=libraryStops[id],count=signs.length;
 const c=bookNow.cuts[cutIndex-(ok?1:0)];
 const t=(frameNo-c.fromFrame)/clockFps,d=(c.end-c.fromFrame)/clockFps;
 const hold=mn(1.7,d*.49),travel=out(ramp(t,0,hold)),go=ok?pathEase(age,.1,mn(runTime*.49,1.82)):0;
 const slide=ok?stepEase(ph,.74,1):0;
 const x=164+70*travel+48*go+33*slide,y=435+2.2*sin(t*3.4);
 const world=chapterAge*12+130*travel+89*go+40*slide;
 const course=Number(id.slice(1));
 landscape([0,1,3,4,0,2][course%6],world);
 setHeader(part.h,title,id+(ok?' · 判断':' · 现场'));
 // The road and the sky use the same continuous clock across the change of caption.
 box(0,417,1280,49,0,'#87a7bf');box(0,463,1280,10,0,'#d1e0e8');
 dash(-12,442,1292,442,W,4,[48,32],-world*1.17);
 const dist=count===3?246:350;
 const begin=count===3?589:643;
 const focus=clamp(Math.floor(ph*(count+.05)),0,count-1);
 for(let i=0;i<count;i++){
   const [pic,observation,meaning]=signs[i];
   const delay=ok?mn(.76,.18*runTime):0;
   const flip=ok?ramp(age,delay*i/count,delay*i/count+.4):0;
   const active=i===focus;
   const offset=(1-travel)*24-8*go;
   const xx=begin+dist*i+offset;
   const color=flip>.51?SEA:DEEP;
   const scale=1+.064*sin(flip*PI)+.035*(active?sin(PI*clamp(ph*count-i)):0);
   oval(xx,418,48,7,'#31586526');
   box(xx-7,262,14,154,4,'#5f839b');
   box(xx-35,402,70,15,7,'#456880');
   local(xx,248,()=>{
     disk(0,4,65,'#bfd6df');disk(0,0,65,W);
     if(active)disk(0,0,57,ok?'#cdf4e3':'#fff1c3');
     if(pic==='历'){
       // The date is a symbol. A fixed day number would look like input data.
       box(-33,-31,66,61,8,'#deedf3');
       box(-33,-31,66,18,6,color);
       for(const dx of [-17,17])box(dx-3,-38,6,15,3,DARK);
       for(let b=0;b<6;b++)box(-22+b%3*17,-5+15*(b>=3),10,10,3,b===4?'#ee8746':color);
     }else glyph(pic,0,-1,.68,color,.037*sin(t*2+i));
   },scale);
   const turn=observation===meaning?0:sin(PI*flip),newSide=flip>=.5;
   local(xx,355-turn*8,()=>{
     const width=count===3?225:301;
     box(-width/2,-31,width,68,17,newSide?'#12604e':'#174773');
     box(-width/2,-34,width,66,17,newSide?SEA:DEEP);
     ftext(newSide?meaning:observation,0,-2,30,W,true,'center',width-28);
   },1,0,1,1-.105*turn);
   if(ok&&flip>.56&&observation!==meaning){
      const p=bounce(flip,.56,1);
      local(xx+49,211,()=>{disk(0,0,19,SEA);tick(0,0,20,W)},p);
   }
 }
 // Wheels follow the road. The hero stays recognisable above the windscreen.
 truck(x,y,.98,'#168c88',1,true);
 capsule('流动图书馆',x-45,y-75,22,INK,W,147,11,37);
 const pop=ok?sin(PI*ramp(age,0,.63)):0;
 hero(x+51,y-204-pop*32,.69,ok?(ph>.42?'happy':'bright'):'think',1,-.03+.09*pop,ok?'point':'float',ok?sin(PI*ramp(age,.61,.85)):0);
 const accent=ok?SEA:DEEP;
 const w=mn(1154,mx(540,188+textSize(ok?decision:problem)*36));
 const left=640-w/2;
 box(left,499,w,79,31,'#294f631d');
 box(left,493,w,79,31,W);
 disk(left+49,532,25,ok?SEA:GOLD);
 if(ok)tick(left+49,532,26,W);
 else ftext('?',left+49,531,37,DARK,true,'center',39);
 ftext(ok?decision:problem,678,531,36,accent,true,'center',w-134);
}
