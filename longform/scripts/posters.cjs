// Same artwork as the films. A subtitle-free shot makes a useful cover before pressing play.
const fs=require('node:fs'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
process.chdir(path.resolve(__dirname,'..'));
const {makeStage}=require('../work/atelier.cjs');
const dir='delivery/封面';
fs.mkdirSync(dir,{recursive:true});
fs.mkdirSync('work/posters',{recursive:true});
const labels=require('../work/atlas.json').films;
const surface=createCanvas(1920,1080);
const thumbnails={};
for(const {n,file} of labels){
 const id=n?'Ch'+String(n).padStart(2,'0'):'Promo',book=require('../work/plans/'+id+'.json');
 const posterSec=n===19?4.22:n===22?10.74:n===14?9.16:n===10?10.8:n?10.65:.68;
 const stage=makeStage(book);
 stage.draw(surface,0,Math.round(book.fps*posterSec),{captions:false});
 fs.writeFileSync(dir+'/'+path.basename(file,'.mp4')+'.jpg',surface.toBuffer('image/jpeg',95));
 const card=createCanvas(544,306),ctx=card.getContext('2d');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(surface,0,0,544,306);
 const stats=card.toBuffer('image/webp',88);
 thumbnails[n]='data:image/webp;base64,'+stats.toString('base64');
}
fs.writeFileSync('work/posters/covers.json',JSON.stringify(thumbnails)+'\n');
console.log('Posters',Object.keys(thumbnails).length,'preview bytes',JSON.stringify(thumbnails).length);
