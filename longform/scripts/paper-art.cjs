// Paint directly from the same vector set and frame clock as the films.
const fs=require('node:fs'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
process.chdir(path.join(__dirname,'..'));
const out='work/pdf/art';
fs.mkdirSync(out,{recursive:true});
const template=fs.readFileSync('work/atelier.cjs','utf8');
const paper=($=>{
 function paper(canvas,plan,frame,edition=0){
   const ctx=canvas.getContext('2d',{alpha:true});
   sceneClock(plan,0,frame,ctx,{seen:new Map(),cache:new Map()});
   const k=canvas.width/1280;
   ctx.save();ctx.setTransform(k,0,0,k,0,0);ctx.lineCap=ctx.lineJoin='round';
   if(edition===1){
     // Landscape illustration at a 1280 by 730 design size.
     landscape(0,510,true);
     box(0,719,1280,14,0,skies[0][5]);
     const green='#2c7864',yellow='#ffe28a';
     const sprout=(x,y,s)=>local(x,y,()=>{
       for(let j=-1;j<=1;j++)
          local(j*10,3,()=>oval(0,-40,17,52,j===0?green:'#368f73'),1,j*.77);
     },s);
     sprout(97,545,1.57);sprout(1196,563,1.35);
     // A dotted path through the book, finally arriving at a check mark.
     oval(647,599,525,45,'#46976f32');
     let route=[[111,577],[261,610],[541,597],[685,558],[864,572],[1084,592],[1197,552]];
     for(let i=0;i<route.length-1;i++)dash(...route[i],...route[i+1],W,13,[23,22],-i*5);
     const book=(x,y,w,tint)=>{
       box(x,y,w,75,16,tint);
       box(x+48,y+10,w-40,56,13,'#fff7da');
       box(x+68,y+26,w-65,5,3,'#f7dca8');box(x+82,y+43,w-78,5,3,'#f7dca8');
       box(x+12,y+6,20,62,5,'#ffffff25');
     };
     book(744,475,358,'#25609a');
     book(780,403,353,'#e88657');
     book(757,332,327,'#268c80');
     poly([992,362,1034,362,1034,439,1013,419,992,439],GOLD);
     fpCoin(931,192,1.74,'happy',-1,.18,0,'wave');
     oval(381,555,159,21,'#20657d38');
     hero(377,336,2.38,'bright',1,-.07,'point');
     local(645,279,()=>{
       box(-76,-65,152,139,39,'#15396116');
       box(-76,-72,152,139,39,W);
       tick(0,-3,92,SEA);
     },1,.105);
     for(const [x,y,s] of [[228,152,20],[536,149,14],[688,133,23],[1100,271,25],[571,434,18]])sparkle(x,y,s,'#f39922');
   }else if(edition===2) {
     hero(640,611,6.2,'happy',1,-.11,'wave');
   }else if(edition===3){
     fpCoin(640,615,6.2,'bright',1,.14,0,'wave')
   }else{
     // Standalone opening vignette. Its tint follows the chapter's own landscape.
     const id=byTheme[plan.edition.place]??0;
     const tint=chapterId<=5?'#eef6fc':chapterId<=9?'#ecf8f3':chapterId<=13?'#fdebe1':chapterId<=18?'#f0f0fc':chapterId<=21?'#ecf8f3':'#eef6fc';
     box(0,0,1280,720,0,tint);
     local(640,419,()=>actOne(plan.edition,0,0,1),1.43);
     hero(224,462,1.87,'bright',1,-.08,'point');
   }
   ctx.restore()
 }
 return paper;
}).toString().replace(/^[^{]+[{]\s*/,'').replace(/return paper;?\s*\}\s*$/,'');
if(!template.includes('return {makeStage};'))throw Error('Incompatible art library');
fs.writeFileSync('work/pdf/draw.cjs',template.replace('return {makeStage};',paper+'\nreturn {makeStage,paper};'));
const library=require('../work/pdf/draw.cjs'),films=require('../work/atlas.json').films;
for(let n=1;n<=24;n++){
 const num=String(n).padStart(2,'0'),id='Ch'+num;
 const plan=require('../work/plans/'+id+'.json');
 const t=({14:9.16,19:4.22,22:10.74,10:10.8})[n]||10.65;
 const pic=createCanvas(896,504);
 library.paper(pic,plan,Math.round(plan.fps*t));
 fs.writeFileSync(out+'/'+num+'.jpg',pic.toBuffer('image/jpeg',96));
 if(n===1){
  for (const [name,scene,w,h] of [['journey',1,2304,1314],['bookmark',2,360,360],['coin',3,360,360]]) {
    const card=createCanvas(w,h);
    library.paper(card,plan,Math.round(plan.fps*6.3),scene);
    fs.writeFileSync(out+'/'+name+'.png',card.toBuffer('image/png'));
  }
 }
}
console.log('Paper edition. Exported 24 miniatures, 2 characters and the cover.');
