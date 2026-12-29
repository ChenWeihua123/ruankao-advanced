'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {read}=require('./concepts.cjs');
const {createCanvas}=require('@napi-rs/canvas');
const {setup,proofs}=require('./render.cjs');
const art=require('../../web/route/lens-art.js');
const rows=read();
function sheet(shots,title='concepts',columns=4,width=384){
  const height=width*9/16;
  const {canvas,pen}=setup(Math.max(width*2,960),art);
  const group=createCanvas(columns*width,Math.ceil(shots.length/columns)*height);
  const ctx=group.getContext('2d');
  for(const [i,[r,t]]of shots.entries()){
    const n=r.film.nodes[0];
    assert(t>=0&&t<r.film.duration);
    pen.draw(r.film,t,{paused:t>=n.recap});
    ctx.drawImage(canvas,i%columns*width,Math.floor(i/columns)*height,width,height);
  }
  const dest=path.join(proofs,title+'.jpg');
  fs.writeFileSync(dest,group.toBuffer('image/jpeg',91));
  console.log(title,shots.length)
}
function frameOf(word,offset=.68){
  const r=rows.find(row=>row.film.nodes[0].steps.some(s=>(s.term||s.title)===word));
  assert(r,'没有术语 '+word);
  const n=r.film.nodes[0],i=n.steps.findIndex(s=>(s.term||s.title)===word);
  const t=n.steps[i].at;
  return [r,t+offset*((n.steps[i+1]?.at??n.recap)-t)]
}
function shotsOf(key){
  const r=rows[Number(key)-1],n=r.film.nodes[0];
  return [[r,.84],...n.steps.map(s=>frameOf(s.term||s.title)),[r,r.film.duration-.25]]
}
module.exports={sheet,frameOf,shotsOf};
if(require.main===module){
  const [task,...args]=process.argv.slice(2);
  if(task==='terms'){
    sheet(args.map(s=>{const [w,t]=s.split('/');return frameOf(Number(w)||w,t==null?.68:+t)}),'items-'+args[0].split('/')[0])
  }else if(task==='all'){
    const pen=require('../../web/route/movie.js').painter(null,null,false,art);
    const samples=rows.flatMap(row=>row.film.nodes[0].steps.map(s=>frameOf(s.term||s.title,.73)));
    const chosen=samples.filter(([r,t])=>pen.draw(r.film,t).includes('data-layer="concept-object"'));
    const take=24;
    for(let i=0;i<chosen.length;i+=take)sheet(chosen.slice(i,i+take),'lens-art-'+(i/take+1),4,320)
  }else for(const id of args.length?args:['001','020','041','088','144','182'])sheet(shotsOf(id),'concept-'+id,3,448)
}
