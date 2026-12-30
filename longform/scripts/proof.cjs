const {createCanvas}=require('@napi-rs/canvas');
const kit=require('../work/atelier.cjs');
const fs=require('fs'),path=require('path');
const [id='Ch07',selection='all',ratio='0.6',cell='480',out='work/stills/'+id+'-contact',cols='3']=process.argv.slice(2);
fs.mkdirSync(path.dirname(out),{recursive:true});
const plan=require('../work/plans/'+id+'.json');
const stage=kit.makeStage(plan);
const w=Number(cell),h=Math.round(w/16*9),indexes=selection==='all'?plan.cuts.map((_,i)=>i):selection.split(',').map(Number);
const ts=ratio.split(',').map(Number);
let n=Number(cols),x=0,y=0,c=0,m=0;
function sheet(i){
 let cv=createCanvas(w*n,(h+25)*Math.ceil(Math.min(18,indexes.length*ts.length-i)/n)),ctx=cv.getContext('2d');
 ctx.fillStyle='#273942';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.font='15px "Noto Sans CJK SC"';return [cv,ctx]
}
let [cv,ctx]=sheet(0),tmp=createCanvas(1280,720);
for(let i of indexes)for(let t of ts){
 let s=plan.cuts[i],f=t>1?Math.round(t*plan.fps):Math.min(s.end-1,Math.round(s.fromFrame+(s.end-s.fromFrame)*t));
 if(f>=s.end)f=s.end-1;
 try {stage.draw(tmp,i,f);}catch(e){console.log(i,s.h,e.stack);process.exit(1)}
 ctx.drawImage(tmp,x,y,w,h);
 ctx.fillStyle='white';ctx.fillText(i+'   '+s.c+'    '+s.k+'  '+(f/plan.fps).toFixed(2)+' s   '+s.h,x+6,y+h+18,w-13);
 x+=w;if(x>=n*w){x=0;y+=h+25}c++;
 if(c%18===0||c===indexes.length*ts.length){
  const f=out+(m++?'-'+m:'')+'.jpg';fs.writeFileSync(f,cv.toBuffer('image/jpeg',95));console.log(f);
  if(c===indexes.length*ts.length)break;
  [cv,ctx]=sheet(c);x=y=0;
 }
}
