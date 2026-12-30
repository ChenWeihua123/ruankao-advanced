// Review the *encoded* streams. Exact input frame numbers, captions kept, no audio.
'use strict';
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const [id='Promo',request='cuts',cell='384',cols='3',out='work/stills/'+id+'-master']=process.argv.slice(2);
fs.mkdirSync(path.dirname(out),{recursive:true});
const p=require('../work/plans/'+id+'.json'),f=require('../work/atlas.json').films[p.n],src='delivery/'+f.file;
const w=Number(cell),h=Math.round(w*9/16),col=Number(cols);
const frameAt=t=>Math.min(p.frames-1,Math.max(0,Math.round(t)));
const choose=()=>{
 if(request==='cuts')return p.cuts.map(c=>c.fromFrame+(c.end-c.fromFrame)*.73);
 if(request==='layout')return [...new Set(JSON.parse(fs.readFileSync('work/layout/'+id+'.json','utf8')).filter(a=>a[0]==='overlap'||a[0]==='near').map(a=>a[5]))];
 if(request==='reels')return Array.from({length:Math.floor((p.frames-1)/(p.fps*180))},(_,i)=>[(i+1)*p.fps*180-1,(i+1)*p.fps*180,(i+1)*p.fps*180+10]).flat();
 if(request==='review')return [0,p.fps*.95,p.fps*8,p.cuts[0].end-1,p.cuts[0].end+5,p.cuts[0].end+22,
 ...[.15,.4,.6,.85].map(v=>v*p.frames),...p.cuts.filter(c=>c.k==='review').flatMap(c=>[c.fromFrame+p.fps,c.end-p.fps*2.5]),p.frames-4*p.fps,p.frames-2];
 return request.split(',').map(a=>a.startsWith('s')?Number(a.slice(1))*p.fps:Number(a))
};
const loc=choose().map(frameAt);
for(let offset=0;offset<loc.length;offset+=18){
 const rows=loc.slice(offset,offset+18),sheet=createCanvas(w*col,(h+23)*Math.ceil(rows.length/col)),ctx=sheet.getContext('2d');
 ctx.fillStyle='#273942';ctx.fillRect(0,0,sheet.width,sheet.height);
 ctx.font='14px "Noto Sans CJK SC"';
 const pic=createCanvas(w,h),place=pic.getContext('2d');
 for(const [i,fr]of rows.entries()){
    const seek=(fr/p.fps).toFixed(7);
    const data=execFileSync('ffmpeg',['-nostdin','-loglevel','error','-threads','1','-filter_threads','1',
     '-ss',seek,'-i',src,'-an','-vf','scale='+w+':'+h+':flags=lanczos','-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],{maxBuffer:w*h*4+12000});
    if(data.length!==w*h*4)throw Error('frame '+fr+' empty');
    const img=new ImageData(new Uint8ClampedArray(data.buffer,data.byteOffset,data.byteLength),w,h);
    place.putImageData(img,0,0);
    const x=i%col*w,y=Math.floor(i/col)*(h+23);
    ctx.drawImage(pic,x,y);
    const k=p.cuts.findIndex(c=>fr<c.end);
    const n=p.cuts[k];
    ctx.fillStyle='white';ctx.fillText(id+'   f'+fr+'   '+Number(seek).toFixed(2)+'s   '+k+'  '+n.h,x+5,y+h+17,w-12);
 }
 const name=out+(offset?'-'+(1+offset/18):'')+'.jpg';
 fs.writeFileSync(name,sheet.toBuffer('image/jpeg',96));console.log(name)
}
