// Stream uncompressed reference pictures for selected frame numbers. No encoding.
'use strict';
process.env.NODE_ENV='production';
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const {createCanvas}=require('@napi-rs/canvas');
const {createElement:h}=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {Player}=require('@remotion/player');
const {newSurface,Timeline}=require('../work/timeline.cjs');
const koffi=require('koffi');
const to420=koffi.load('libyuv.so.0').func('int ABGRToI420(const void*, int, void*, int, void*, int, void*, int, int, int)');
const [, ,id]=process.argv;
const frames=JSON.parse(fs.readFileSync(0,'utf8'));
const book=require('../work/plans/'+id+'.json');
const {width:w,height:height,fps}=book;
const size=w*height;
const canvas=createCanvas(w,height);
const target=newSurface(book,canvas);
const player={component:Timeline,compositionWidth:w,compositionHeight:height,fps,durationInFrames:book.frames,
 numberOfSharedAudioTags:0,inputProps:{book,paintTarget:target,studioAudio:false}};
const dst=Buffer.allocUnsafe(4+size*1.5);
const y=dst.subarray(4,4+size),u=dst.subarray(4+size,4+size*1.25),v=dst.subarray(4+size*1.25);
console.log=console.warn=console.info=console.error;
for(const frame of frames){
 if(!Number.isInteger(frame)||frame<0||frame>=book.frames)throw Error('bad frame '+frame);
 player.initialFrame=frame;
 renderToStaticMarkup(h(Player,player));
 if(target.frame!==frame||to420(canvas.data(),w*4,y,w,u,w/2,v,w/2,w,height)!==0)throw Error(id+': '+frame);
 dst.writeUInt32LE(frame,0);
 for(let i=0;i<dst.length;){
   const k=fs.writeSync(1,dst,i,dst.length-i);
   if(k<=0)throw Error('pipe closed');i+=k
 }
}
