'use strict';
// 无声字幕版的编码、缓存与逐帧验收。变式题先保留作答时间，概念辨析直接进入讲解。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const fps=24;
const seconds=n=>Math.round(n*1000/fps)/1000;
const bytes=p=>fs.readFileSync(p);
const hash=s=>createHash('sha256').update(s).digest('hex');
function sourceIDs(...sources){
  return [...sources,'silent.cjs','../../web/route/movie.js','../animation/fonts/SC-Regular.otf','../animation/fonts/SC-Bold.otf'].map(p=>hash(bytes(path.join(__dirname,p))))
}
function subtitleMovie({dir,tmp,lesson,makePainter,proof}){
  function paths(p){
    const file=name=>path.join(dir,p.name+'.'+name);
    return {out:file('mp4'),captions:file('srt'),draft:path.join(tmp,p.id+'.progress.mp4'),
      meta:path.join(tmp,p.id+'.meta'),log:path.join(tmp,p.id+'.json')}
  }
  function write(f,data){fs.writeFileSync(f,data)}
  function done(p,files){
    if(!(fs.existsSync(files.log)&&fs.existsSync(files.out)&&fs.existsSync(files.captions)))return false;
    const report=JSON.parse(bytes(files.log));
    return p.signature===report.signature&&hash(bytes(files.out))===report.sha256&&p.caption===bytes(files.captions).toString('utf8')
  }
  async function encode(p,files){
    const {frame}=makePainter(1920);
    write(files.meta,p.meta);
    const args=['-y','-v','error','-nostdin','-filter_threads','1','-f','rawvideo','-r',String(fps),'-pix_fmt','rgba','-s','1920x1080',
      '-i','pipe:0','-f','ffmetadata','-i',files.meta,'-map','0:v','-map_metadata','1','-map_chapters','1','-an',
      '-c:v','libx264','-threads','2','-preset','veryfast','-crf','20','-profile:v','high','-g',String(fps*3),'-pix_fmt','yuv420p',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709',
      '-movflags','+faststart',files.draft];
    const ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']});
    const end=once(ff,'exit');
    const time=Date.now();
    try{
      for(const e of p.items){
        for(let i=e.start;i<e.end;i++){
          if(!ff.stdin.write(frame(e,i).data()))await once(ff.stdin,'drain')
        }
        console.log(p.id,e.id,e.end,'/',p.frames,'帧',Math.round(1000*e.end/(Date.now()-time)),'fps');
        global.gc?.()
      }
      ff.stdin.end();
      assert.equal((await end)[0],0,'编码没有完成')
    }catch(e){ff.kill();throw e}
  }
  async function validate(p,file){
    const info=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_format','-show_streams','-show_chapters',file]));
    const video=info.streams.find(s=>s.codec_type==='video');
    assert(video?.width===1920&&video?.height===1080&&video?.codec_name==='h264'&&video?.color_space==='bt709');
    assert.equal(video.pix_fmt,'yuv420p');assert.equal(video.r_frame_rate,'24/1');
    assert.equal(+video.nb_frames,p.frames);assert.equal(video.avg_frame_rate,'24/1');
    assert.equal(info.streams.filter(s=>s.codec_type==='audio').length,0);
    assert(Math.abs(+video.duration-p.frames/fps)<.002);
    assert.equal(info.format.tags.title,p.title);
    assert.deepEqual(info.chapters.map(c=>c.tags.title),p.chapters.map(c=>c.label));
    for(const [i,row] of info.chapters.entries()){
      assert(Math.abs(+row.start_time-p.chapters[i].start/fps)<.002);
      assert(Math.abs(+row.end_time-p.chapters[i].end/fps)<.002);
    }
    const {inspectFrames}=require('./verify.cjs');
    const cues=new Set([0,p.frames-1]);
    for(const e of p.items){
      const n=e.film.nodes[0];
      for(const k of [e.start,e.start+12,e.base,e.base+11,e.end-8,e.end-1])cues.add(k);
      if(e.reveal)for(const k of [e.base-e.reveal*fps-2,e.base-e.reveal*fps,e.base-8])cues.add(k);
      for(const s of n.steps){
        const i=e.base+Math.round(s.at*fps);
        if(i>e.base+12)cues.add(i-10);
        cues.add(i);cues.add(i+12)
      }
      cues.add(e.base+Math.round(n.recap*fps)+24)
    }
    for(const [a,b] of p.subs)cues.add(Math.round((a+b)/2*fps));
    const ref=makePainter(1920);
    const checks=await inspectFrames({id:p.id,src:file,width:1920,fps,count:p.frames,ref,cues,
      paint:i=>ref.frame(p.items.find(e=>i>=e.start&&i<e.end),i)});
    return {id:p.id,title:p.title,items:p.items.map(e=>e.id),frames:p.frames,seconds:seconds(p.frames),answers:p.answers,
      chapters:p.chapters.length,subtitles:p.subs.length,
      srt:hash(p.caption),sha256:hash(bytes(file)),signature:p.signature,bytes:fs.statSync(file).size,...checks}
  }
  async function run(task,stages){
    if(task==='proof')return proof(stages);
    assert(['export','check','recheck'].includes(task),'指定 export、check、recheck 或 proof');
    fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(tmp,{recursive:true});
    const data=stages.length?stages.map(Number):Array.from({length:10},(_,k)=>k+1);
    for(const k of data){
      const p=lesson(k),files=paths(p);
      if(task!=='recheck'&&done(p,files)){console.log(p.id,'已核对成片、字幕和制作参数');continue}
      if(task==='export'){
        await encode(p,files);global.gc?.()
      }else assert.equal(bytes(files.captions).toString('utf8').replace(/\r\n/g,'\n'),p.caption);
      const report=await validate(p,task==='export'?files.draft:files.out);
      if(task==='export'){
        fs.renameSync(files.draft,files.out);write(files.captions,p.caption)
      }
      write(files.log,JSON.stringify(report,null,2)+'\n');
      console.log(p.title,report.frames,'帧，逐帧解码和',report.compared,'处画面对比通过，最大色差',report.largest.toFixed(3));
      global.gc?.()
    }
  }
  return {paths,done,run}
}
module.exports={subtitleMovie,fps,seconds,hash,sourceIDs};
