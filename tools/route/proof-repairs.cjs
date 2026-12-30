'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {compile}=require('./mistakes.cjs'),{local}=require('./story.cjs');
const art=require('../../web/route/repair-art.js');
function proof(targets=['e/01','e/01:1','u/1.1.1','v/23','u/14.6','u/21.2.7'],title='proof-repairs',cols=4,width=416,k=.79,onlyDiagram=false){
  const {createCanvas}=require('@napi-rs/canvas');
  const {setup,proofs}=require('./render.cjs');
  const rows=compile(true),shots=targets.flatMap(key=>{
    const [id,pos='0']=String(key).split(':'),r=rows[id].hints.filter(Boolean)[+pos],u=r.film.nodes[0];
    const times=[...u.steps.map((s,i)=>s.at+((u.steps[i+1]?.at??u.recap)-s.at)*k),u.outro-1];
    return (onlyDiagram?[times[1]]:times).map(t=>[r,t])
  });
  const height=width*9/16;
  const {canvas,pen}=setup(Math.max(width*2,960),art);
  const group=createCanvas(cols*width,Math.ceil(shots.length/cols)*height);
  const ctx=group.getContext('2d');
  for(const [i,[r,t]]of shots.entries()){
    const n=r.film.nodes[0];
    assert(t>=0&&t<r.film.duration);
    pen.draw(r.film,t,{paused:t>=n.recap});
    ctx.drawImage(canvas,i%cols*width,Math.floor(i/cols)*height,width,height)
  }
  fs.mkdirSync(proofs,{recursive:true});
  const dest=path.join(proofs,title+'.jpg');
  fs.writeFileSync(dest,group.toBuffer('image/jpeg',93));
  console.log(title,shots.length)
}
function validate(data){
  const pen=require('../../web/route/movie.js').painter(null,null,false,art);
  const checked=new Map(),sizes=new Map(),chars=new Set();
  let frames=0,steps=0,subtitles=0,diagrams=0,sampled=0;
  for(const [key,row]of Object.entries(data))for(const {frames:count,film}of row.hints.filter(Boolean)){
    const n=film.nodes[0],times=new Set([0,.68,n.recap-.30,n.recap+.04,n.recap+.54,n.recap+1.24,n.recap+3.6,film.duration-.1]);
    for(const [j,s]of n.steps.entries()){
      const until=n.steps[j+1]?.at??n.recap;
      for(const k of [.2,.61,.89])times.add(s.at+k*(until-s.at));
      for(const d of [-.7,-.26,0,.26,.7,1.5,3.26])if(s.at+d>=0)times.add(s.at+d);
      if(s.drawing){
        const name=s.drawing[0];diagrams++;
        checked.set(name,(checked.get(name)||0)+1)
      }
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.05,(a+b)/2,b-.01,b+.03])if(t>=0)times.add(t);
    frames+=count;steps+=n.steps.length;subtitles+=film.subs.length;
    for(const t of [...times].sort((a,b)=>a-b)){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),key+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),key);
      if(t>n.recap+3)assert(svg.includes('data-layer="paths"'),key);
      if(t>=n.recap)assert(!/data-layer="(?:repair|case|page)-/.test(svg),key+' '+t);
      if(t<n.steps[1].at-.7)assert(svg.includes('data-layer="repair-picked"'),key);
      for(const [,w,s] of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of s)if(c>' ')chars.add(c);
        if(!sizes.has(s)||+w<sizes.get(s).size)sizes.set(s,{size:+w,key,t,s})
      }
      sampled++
    }
  }
  const small=[...sizes.values()].sort((a,b)=>a.size-b.size).slice(0,60);
  const summary={questions:Object.keys(data).length,steps,diagrams,frames,seconds:frames/24,subtitles,sampled,formats:checked.size,smallest:small[0]};
  const body={...summary,counts:Object.fromEntries(checked),characters:[...chars].sort().join(''),small};
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,'qa-repairs.json'),JSON.stringify(body));
  console.log(JSON.stringify(summary));
  assert(small[0].size>=19.8,JSON.stringify(small[0]));
  return summary
}
module.exports={validate,proof};
if(require.main===module){
  if(process.argv[2]==='--check')validate(compile(true));
  else if(process.argv[2]==='--figures')proof(process.argv.slice(3),'figures-repairs',4,432,.86,true);
  else proof(process.argv[2]?process.argv.slice(2):undefined)
}
