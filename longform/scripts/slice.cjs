'use strict';
process.env.NODE_ENV='production';
const fs=require('node:fs');
const {createCanvas}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {createElement:h}=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {Player}=require('@remotion/player');
const {Timeline,newSurface}=require(process.env.PINNED?process.env.PINNED+'/timeline.cjs':'../work/timeline.cjs');
const k=require('koffi'),lib=k.load('libyuv.so.0');
const to420=lib.func('int ABGRToI420(const void*, int, void*, int, void*, int, void*, int, int, int)');
const [id='Ch07',dest='work/render/try.mp4',first='0',last='480',width='1920',preset='veryfast',q='19',threads='3']=process.argv.slice(2);
const book=require(process.env.PINNED?process.env.PINNED+'/snapshot.json':'../work/plans/'+id+'.json');
const w=Number(width),height=w*9/16;
const canvas=createCanvas(w,height);
const paintTarget=newSurface(book,canvas);
const pixels=w*height,dst=Buffer.allocUnsafe(pixels*1.5),y=dst.subarray(0,pixels),u=dst.subarray(pixels,pixels*1.25),v=dst.subarray(pixels*1.25);
const {fps,frames}=book,start=Number(first),end=Math.min(frames,Number(last));
if(end<=start||start<0)throw Error("Invalid slice "+[start,end]);
// A correction reel can contain multiple disjoint runs. Each starts at a
// fresh IDR and is spliced only at a closed keyframe in the original master.
const runs=process.env.MG_CORRECTIONS?JSON.parse(fs.readFileSync(process.env.MG_CORRECTIONS,'utf8')):[[start,end]];
const force=[];
let length=0;
for(const [lo,hi] of runs){
 if(lo<0||lo>=hi||hi>frames)throw Error('Bad correction range '+[lo,hi]);
 force.push((length/fps).toFixed(8));length+=hi-lo
}
const boundary=runs.length>1?['-force_key_frames',force.join(',')]:[];
const player={component:Timeline,compositionWidth:book.width,compositionHeight:book.height,fps,durationInFrames:frames,initialFrame:start,numberOfSharedAudioTags:0,inputProps:{book,paintTarget,studioAudio:false}};
const toNumber=n=>Number(n.toFixed(2));
async function main(){
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-f','rawvideo','-pixel_format','yuv420p','-video_size',w+'x'+height,'-framerate',String(fps),'-i','pipe:0',
 '-an','-c:v','libx264',...boundary,'-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-colorspace','smpte170m','-color_primaries','bt709','-color_trc','bt709','-crf',q,'-preset',preset,'-threads',threads,'-g',String(4*fps),'-maxrate','2850k','-bufsize','6000k','-video_track_timescale',String(fps*1000),dest],{stdio:['pipe','ignore','inherit']});
 const done=once(ff,'exit');
 let t0=performance.now(),cost=[0,0,0];
 let paintCount=0;
 for(const [lo,hi] of runs)for(let frame=lo;frame<hi;frame++){
  let t1=performance.now();
  player.initialFrame=frame;
  renderToStaticMarkup(h(Player,player));
  if(paintTarget.frame!==frame)throw Error('Frame was not painted '+frame+' '+paintTarget.frame);
  let t2=performance.now();
  if(to420(canvas.data(),w*4,y,w,u,w/2,v,w/2,w,height)!==0)throw Error('YUV conversion failed');
  let t3=performance.now();
  if(!ff.stdin.write(dst))await once(ff.stdin,'drain');
  let t4=performance.now();
  cost[0]+=t2-t1;cost[1]+=t3-t2;cost[2]+=t4-t3;
  let count=++paintCount;
  if(count%960===0||count===length){
    console.log(id,'f',frame+1,'/',end,'fps',toNumber(count*1000/(t4-t0)),'ms',cost.map(t=>toNumber(t/count)),'rssMB',Math.round(process.memoryUsage().rss/1e6));
    global.gc?.()
  }
 }
 ff.stdin.end();const [code]=await done;
 if(code)throw Error('ffmpeg exit '+code);
 console.log('OK',id,start,end,toNumber(length*1000/(performance.now()-t0))+' fps',fs.statSync(dest).size+' bytes');
}
main().catch(e=>{console.error(e.stack);process.exit(1)});
