'use strict';
const {setup}=require('./runG.cjs'),{spawn}=require('node:child_process'),fs=require('fs');
const {once}=require('events');
async function encode(){
 const [file,out,w='1280',fps='18',q='24',speed='veryfast',alt,sourceAudio]=process.argv.slice(2);
 const width=+w,H=width/16*9,fr=+fps;
 const {book,c,api}=setup(file+'.json',width);
 const frames=Math.ceil(book.total/1000*fr);
 let escape=s=>s.replace(/([\\=#;])/g,'\\$1').replace(/[\n\r]/g,' ');
 let meta=file+'.meta.txt';
 fs.writeFileSync(meta,";FFMETADATA1\ntitle="+escape(book.units.length>1?book.title:book.units[0].h)+"\nartist=知序 · 趣味讲义\n"+book.units.map((u,i)=>'[CHAPTER]\nTIMEBASE=1/1000\nSTART='+(i?u.start:0)+'\nEND='+(book.units[i+1]?.start||book.total)+'\ntitle='+escape(u.c+'  '+u.h)+'\n').join(''));
 let raw=sourceAudio||file+'.wav',args=['-hide_banner','-loglevel','error','-nostdin','-y','-f','rawvideo','-r',fps,'-pix_fmt','rgba','-s',width+'x'+H,'-i','pipe:0','-i',raw,'-f','ffmetadata','-i',meta,'-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2','-c:v','libx264','-threads','3','-preset',speed,'-profile:v','high','-crf',q,'-g',String(Math.round(fr*3)),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-c:a','aac','-ar','32000','-b:a','64k','-metadata:s:a:0','language=zho','-movflags','faststart',out];
 if(alt==='fast')args.splice(args.indexOf('-c:a'),6,'-c:a','copy');
 let ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']});
 let close=once(ff,'close');
 let start=Date.now(),at=0;
 for(let i=0;i<frames;i++){
   api.draw(i*1000/fr);
   let data=c.data();if(!ff.stdin.write(data))await once(ff.stdin,'drain');
   if(i%1800===0&&i>0){let t=(Date.now()-start)/1000;console.log(file,Math.round(i/frames*100)+'%',(i/t).toFixed(2)+'fps',Math.round(t)+'s');global.gc?.()}
 }
 ff.stdin.end();const [code]=await close;
 if(code)throw new Error('Failed rendering, '+code);
 const end=Date.now();
 console.log(file,'done',frames,fr+'fps','encoded in',Math.round((end-start)/1000)+'s',Math.ceil(frames*1000/(end-start))+'fps',fs.statSync(out).size,api.stat());
}
encode().catch(e=>{console.error(e.stack);process.exit(1)})

