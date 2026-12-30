// Reconcile pinned picture edits with the final art used for fresh renders.
// This runs only on a production tree. It does not touch any media.
'use strict';
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const {createCanvas}=require('@napi-rs/canvas');
const current=require('../work/timeline.cjs');
const target='work/edits';
fs.mkdirSync(target,{recursive:true});
const args=process.argv.slice(2);
const ids=args.length?args:fs.readdirSync('work/reels').filter(id=>/^(Promo|Ch\d\d)$/.test(id));
let total=0,changes=0,outside=0;
const extra=require('../content/video-fixes.json');
const chosen=JSON.parse(fs.readFileSync('work/flags.json','utf8'));
for (const id of ids){
 const src='work/reels/'+id;
 const dest=target+'/'+id+'.json';
 if(!fs.existsSync(src+'/timeline.cjs'))continue;
 if(!fs.readFileSync(src+'/snapshot.json').equals(fs.readFileSync('work/plans/'+id+'.json')))throw Error('Timeline mismatch '+id);
 if(fs.readFileSync(src+'/timeline.cjs').equals(fs.readFileSync('work/timeline.cjs'))){
  fs.writeFileSync(dest,'[]\n');console.log(id,'same renderer');continue
 }
 const before=require(path.resolve(src,'timeline.cjs'));
 const plan=require(path.resolve(src,'snapshot.json'));
 const pair=[before,current].map(f=>f.newSurface(plan,createCanvas(448,252)));
 const book=plan.cuts,fix=extra[id]||[];
 const established='work/corrections/'+id+'/ranges.json';
 const known=fs.existsSync(established);
 const revised=known?JSON.parse(fs.readFileSync(established,'utf8')):book.flatMap((c,i)=>(
  plan.n>0&&plan.n<=9&&(c.k==='check'||c.k==='test'||fix.includes(i))?
  [[c.fromFrame+(c.k==='check'?c.lead-1:0),c.end+10]]:[]
 ));
 const library='work/corrections/'+id+'/library/ranges.json';
 const flags='work/corrections/'+id+'/flags/ranges.json';
 if(fs.existsSync(flags))revised.push(...JSON.parse(fs.readFileSync(flags,'utf8')));
 if(fs.existsSync(library)){
   revised.push(...JSON.parse(fs.readFileSync(library,'utf8')))
 }else if(process.env.ALLOW_PLANNED&&[8,9,10,11,13].includes(plan.n)){
   for(const c of book)if(c.k==='process'&&c.m[0]!=='view')revised.push([c.fromFrame,c.end+10]);
 }
 const compare=[],uncovered=new Set();
 let count=0;
 const frames=new Set();
 for(const [i,c] of book.entries()){
   const anchor=t=>frames.add(Math.max(c.fromFrame,Math.min(c.end-1,Math.round(t))));
   frames.clear();
   const length=c.end-c.fromFrame;
   if(chosen[id]?.[i])for(const t of [.1,.7,1.56,4.9,5.31])anchor(c.fromFrame+plan.fps*t);
   [c.fromFrame+4,c.fromFrame+length*.35,c.fromFrame+length*.78,c.end-3,c.fromFrame+c.lead+12].forEach(anchor);
   if(c.k==='promo')for(let n=0;n<length;n+=37)anchor(c.fromFrame+n);
   for(const fr of frames){
      for(const surface of pair)surface.stage.draw(surface.canvas,i,fr);
      count++;
      let a=pair[0].canvas.data(),b=pair[1].canvas.data();
      if(a.equals(b))continue;
      let pixels=0,max=0,sum=0;
      for(let k=0;k<a.length;k+=4){
        let err=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]));
        if(err>4)pixels++;
        if(err>max)max=err;
        sum+=err;
      }
      const covered=revised.some(([lo,hi])=>lo<=fr&&fr<hi);
      if(!covered)uncovered.add(i);
      compare.push({n:i,k:c.k,h:c.h,fr,pixels,max,sum,covered})
   }
 }
 fs.writeFileSync(dest,JSON.stringify(compare)+'\n');
 const missed=compare.filter(r=>!r.covered);
 total+=count;changes+=compare.length;outside+=missed.length;
 console.log(id,count,'samples',compare.length,'differences',known?'closed GOPs':'planned',missed.length,'outside',JSON.stringify([...uncovered]));
}
console.log(total,'compared',changes,'differences',outside,'outside correction regions');
if(outside!==0)process.exitCode=1;
