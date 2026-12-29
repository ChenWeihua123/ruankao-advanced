'use strict';
const {read}=require('./cases.cjs'),{setup,proofs}=require('./render.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const paint=require('../../web/route/case-art.js');
function captures(r,at=.73,include=true){
  const n=r.film.nodes[0];
  const list=n.steps.map((s,i)=>[r,s.at+((n.steps[i+1]?.at??n.recap)-s.at)*at,s.drawing?.[0]||null]);
  return include?[[r,1.8],...list,[r,r.film.duration-.1]]:list
}
function sheet(items,name,wide=4,w=384){
  const h=w*9/16,{pen,canvas}=setup(Math.max(960,w*2),paint);
  const page=createCanvas(w*wide,h*Math.ceil(items.length/wide)),ctx=page.getContext('2d');
  for(const [i,[r,t]]of items.entries()){
    assert(0<=t&&t<r.film.duration);
    pen.draw(r.film,t,{paused:t>=r.film.nodes[0].recap});
    ctx.drawImage(canvas,i%wide*w,Math.floor(i/wide)*h,w,h)
  }
  fs.writeFileSync(path.join(proofs,'case-'+name+'.jpg'),page.toBuffer('image/jpeg',92));
}
function proof(args){
  const data=read({draft:args.includes('--draft')}),[cmd,...rest]=args.filter(s=>s!=='--draft');
  if(['diagrams','examples'].includes(cmd)){
    const seen=new Set();
    const items=data.flatMap(r=>captures(r,.79,false)).filter(([r,t,k])=>{
      if(!k||cmd==='examples'&&seen.has(k)||rest.length&&!rest.includes(k))return false;
      seen.add(k);return true
    });
    const per=16;
    for(let i=0;i<items.length;i+=per)sheet(items.slice(i,i+per),cmd+'-'+(i/per+1),4,352);
    console.log(items.length,'个画面，'+[...seen].join('、'));
    return
  }
  for(const k of cmd?[cmd,...rest]:['001','011','022']){
    const r=data.find(row=>row.key===k||row.code===k);assert(r,k);
    sheet(captures(r),'item-'+r.key,3,448);
    console.log(r.key,r.code,r.film.title)
  }
}
module.exports={proof,sheet,captures};
if(require.main===module)proof(process.argv.slice(2));
