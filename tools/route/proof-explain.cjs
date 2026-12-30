'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {local}=require('./story.cjs'),fps=24;
const art=require('../../web/route/explain-art.js');
function source(){
  return JSON.parse(fs.readFileSync(require('./explain.cjs').target,'utf8').trim().slice('window.RouteExplanations='.length,-1))
}
function validate(rows){
  const pen=require('../../web/route/movie.js').painter(null,null,false,art);
  const checked=new Map(),pairs=new Map(),chars=new Set();
  let frames=0,steps=0,subtitles=0,diagrams=0,sampled=0,focus=0;
  for(const {key,frames:count,film}of rows){
    const n=film.nodes[0],times=new Set([0,.68,n.at-.08,n.recap-.23,n.recap+.04,n.recap+.54,n.recap+1.24,n.recap+3.6,film.duration-.1]);
    for(const [j,step]of n.steps.entries()){
      const until=n.steps[j+1]?.at??n.recap;
      for(const k of [.2,.61,.89])times.add(step.at+k*(until-step.at));
      for(const d of [-.7,-.26,0,.26,.7,1.5,3.26])times.add(step.at+d);
      if(step.drawing){
        const name=step.drawing[0];diagrams++;
        checked.set(name,(checked.get(name)||0)+1)
      }
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.05,(a+b)/2,b-.01,b+.03])times.add(t);
    frames+=count;steps+=n.steps.length;subtitles+=film.subs.length;
    for(const t of [...times].sort((a,b)=>a-b)){
      if(t<0||t>=film.duration)continue;
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),key+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),key);
      if(t>n.recap+3)assert(svg.includes('data-layer="paths"'),key);
      const art=svg.includes('data-layer="case-')||svg.includes('data-layer="page-')||svg.includes('data-layer="explain-');
      if(art)focus++;
      if(t<n.at||t>=n.recap)assert(!art,key+' '+t);
      for(const [,w,s] of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of s)if(c>' ')chars.add(c);
        if(!pairs.has(s)||+w<pairs.get(s).size)pairs.set(s,{size:+w,key,t,s})
      }
      sampled++
    }
  }
  const small=[...pairs.values()].sort((a,b)=>a.size-b.size).slice(0,60);
  const summary={count:rows.length,units:new Set(rows.map(r=>r.code)).size,steps,diagrams,frames,seconds:frames/fps,subtitles,sampled,focus,smallest:small[0]};
  const body={...summary,formats:Object.fromEntries(checked),characters:[...chars].sort().join(''),small};
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,'qa-explain.json'),JSON.stringify(body));
  console.log(JSON.stringify(summary));
  assert(small[0].size>=19.8,JSON.stringify(small[0]));
  return summary
}

function proof(targets=['21.2.2/2','21.2.3','21.2.5'],title='proof-details',cols=5,width=352,k=.83){
  const {createCanvas}=require('@napi-rs/canvas');
  const {setup,proofs}=require('./render.cjs');
  const rows=source(),shots=targets.flatMap(key=>{
    const [id,which,at]=String(key).split(':'),step=Number(which),r=rows.find(r=>r.key===id),u=r.film.nodes[0];
    const times=[...u.steps.map((s,i)=>s.at+((u.steps[i+1]?.at??u.recap)-s.at)*(at?+at:k)),u.outro-.62];
    return (Number.isInteger(step)?[times[step-1]]:times).map(t=>[r,t])
  });
  const height=width*9/16;
  const {canvas,pen}=setup(Math.max(width*2,960),art);
  const group=createCanvas(cols*width,Math.ceil(shots.length/cols)*height);
  const ctx=group.getContext('2d');
  for(const [i,[r,t]]of shots.entries()){
    const n=r.film.nodes[0];
    assert(t>=0&&t<r.film.duration);
    pen.draw(r.film,t,{paused:t>=n.recap});
    ctx.drawImage(canvas,i%cols*width,Math.floor(i/cols)*height,width,height);
  }
  fs.mkdirSync(proofs,{recursive:true});
  const dest=path.join(proofs,title+'.jpg');
  fs.writeFileSync(dest,group.toBuffer('image/jpeg',93));
  console.log(title,shots.length)
}
module.exports={validate,proof};
if(require.main===module){
  if(process.argv[2]==='--check')validate(source());
  else proof(process.argv[2]?process.argv.slice(2):undefined)
}
