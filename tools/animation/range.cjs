'use strict';
const {setup}=require('./runG.cjs'),{spawn}=require('node:child_process'),fs=require('fs');
const {once}=require('events');
async function exportPart(){
 const [base,part,x,y,q='21',speed='fast']=process.argv.slice(2);
 const first=Number(x),finish=Number(y),fr=24;
 const {book,c,api}=setup(base+'.json',1280);
 const frames=Math.ceil(book.total*fr/1000);
 if(!(first>=0&&finish>first&&finish<=frames))throw Error('Invalid frame range');
 const vf=['-f','rawvideo','-r','24','-pix_fmt','rgba','-s','1280x720','-i','pipe:0','-map','0:v:0','-an','-sn',
 '-c:v','libx264','-threads','3','-preset',speed,'-profile:v','high','-crf',q,'-g','72','-pix_fmt','yuv420p',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-video_track_timescale','24000'];
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...vf,part],{stdio:['pipe','ignore','inherit']});
 const done=once(ff,'close'),start=Date.now();
 for(let i=first;i<finish;i++) {
  api.draw(i*1000/fr);
  const data=c.data();
  if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  if((i-first+1)%1200===0)global.gc?.()
 }
 ff.stdin.end();
 const [code]=await done;
 if(code)throw Error('ffmpeg '+code);
 console.log(first,finish,Math.ceil((finish-first)*1000/(Date.now()-start))+'fps')
}
exportPart().catch(e=>{console.error(e.stack);process.exit(1)})
