const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas');
const {makeStage}=require('../work/atelier.cjs');
const [tag='intro',phase='.76',size='360',cols='3',prefix='work/stills/chapters']=process.argv.slice(2);
fs.mkdirSync(require('node:path').dirname(prefix),{recursive:true});
const w=Number(size),h=Math.round(w*9/16),c=Number(cols);
const data=require('../work/plans/catalog.json');
const img=createCanvas(w*c,h*Math.ceil(data.length/c)),ctx=img.getContext('2d'),tmp=createCanvas(1280,720);
for(let [j,{id}] of data.entries()){
 const book=require('../work/plans/'+id+'.json'),stage=makeStage(book);
 const i=book.cuts.findIndex(b=>b.k===tag);if(i<0)continue;
 const v=book.cuts[i];stage.draw(tmp,i,Math.floor(v.fromFrame+(v.end-v.fromFrame)*Number(phase)));
 ctx.drawImage(tmp,j%c*w,Math.floor(j/c)*h,w,h)
}
fs.writeFileSync(prefix+'.jpg',img.toBuffer('image/jpeg',95));
