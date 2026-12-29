'use strict';
// 对成品逐帧解码，独立核验音轨、带时间戳字幕、章节和画面时序。
// 只需要已发布的脚本、音轨、字幕和 MP4，不依赖私有的原始录音或编辑列表。
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {setupFilm,movieList}=require('./render.cjs');
const {bookRoot,local,out,srt,media,packageRoot,file}=require('./film.cjs');
const args=process.argv.slice(2);
const cache=path.join(local,'verified');
const video=path.join(packageRoot,'视频');
fs.mkdirSync(cache,{recursive:true});
const hash=input=>createHash('sha256').update(input).digest('hex');
const audio=src=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-threads','1','-i',src,'-map','0:a:0','-c:a','pcm_s16le','-f','hash','-hash','sha256','-'],{encoding:'utf8'}).trim();
function shotList(film,fps){
  const samples=new Set();
  const at=t=>samples.add(Math.min(Math.ceil(film.duration*fps)-1,Math.round(t*fps)));
  at(0);at(1.5);at(film.duration-1/60);at(film.summary.at+.77);at(film.summary.at+4.2);
  for(const n of film.nodes){
    at(n.at);at(n.recap-.18);at(n.recap+.68);at(n.outro-.22);
    for(const s of n.steps){at(s.at+.36);at(s.at+1.29)}
    for(const p of n.panels){
      at(p.at+.11);at((p.at+p.end)/2);at(p.end-.16);
      for(const b of p.beats||[])at(b+.47);
      if(p.review)at(p.review+.4)
    }
  }
  for(const [a,b]of film.subs)at((a+b)/2);
  return samples
}
function prepare(id){
  const js=fs.readFileSync(file(id,'js',path.join(out,'films')),'utf8');
  const film=JSON.parse(js.slice(js.indexOf('={')+1).replace(/;\s*$/,''));
  const cc=fs.readFileSync(file(id,'srt',path.join(bookRoot,'字幕')),'utf8').replace(/\r\n/g,'\n');
  assert.equal(film.id,id);assert.equal(srt(film),cc,'字幕文件和视频不匹配 '+id);
  let prior=0;
  for(const [a,b,s] of film.subs){
    assert(s&&a>=prior-.002&&a>=0&&b>a&&b<=film.duration,id+' 字幕时序异常 '+[s,a,b,prior]);prior=b
  }
  const src=file(id,'mp4',video),wav=file(id,'m4a',media);
  const sha256=hash(fs.readFileSync(src));
  const inputs=[6,sha256,hash(fs.readFileSync(wav)),hash(js),hash(cc),hash(fs.readFileSync(path.join(out,'movie.js')))];
  if(id==='00')inputs.push(hash(fs.readFileSync(path.join(out,'welcome-art.js'))));
  const signature=hash(JSON.stringify(inputs));
  return {film,src,wav,sha256,signature}
}
async function verify(id){
  const {film,src,wav,sha256,signature}=prepare(id),report=file(id,'json',cache);
  if(!args.includes('--fresh')&&fs.existsSync(report)&&JSON.parse(fs.readFileSync(report)).signature===signature)return JSON.parse(fs.readFileSync(report));
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_format','-show_streams','-show_chapters',src]));
  const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
  assert(v?.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.color_space==='bt709'&&v.width===1920&&v.height===1080);
  assert(a?.codec_name==='aac'&&+a.sample_rate===32000&&a.channels===1);
  const fps=24;assert.equal(v.avg_frame_rate,fps+'/1');assert.equal(v.r_frame_rate,v.avg_frame_rate);
  const count=Math.ceil(film.duration*fps);
  assert.equal(+v.nb_frames,count);assert(Math.abs(+v.start_time)<.001&&Math.abs(+a.start_time)<.001);
  assert(Math.abs(+v.duration-film.duration)<1/fps+.001&&Math.abs(+a.duration-film.duration)<.035);
  const chapters=[...film.nodes,{title:'回看整条路线',at:film.summary.at}];
  assert.deepEqual(info.chapters.map(c=>c.tags.title),chapters.map(c=>c.title));
  for(const [i,c] of info.chapters.entries()){
    assert(Math.abs(+c.start_time-(i?chapters[i].at:0))<.002);
    assert(Math.abs(+c.end_time-(chapters[i+1]?.at||film.duration))<.002)
  }
  const stream=audio(src);
  assert.equal(stream,audio(wav),'独立音轨与成品不同 '+id);
  const ref=setupFilm(id,v.width);
  const inspection=await inspectFrames({id,src,width:v.width,fps,count,ref,cues:shotList(film,fps),paint:i=>ref.pen.draw(film,i/fps)});
  const result={id,sha256,signature,stream,bytes:fs.statSync(src).size,frames:count,duration:film.duration,
    chapters:chapters.length,subtitles:film.subs.length,...inspection};
  fs.writeFileSync(report,JSON.stringify(result,null,2)+'\n');return result
}
// 课堂和配套练习共用逐帧解码与像素对比。按整像素块平均，避免在参考图里引入插值。
async function inspectFrames({id,src,width,fps,count,ref,cues,paint}){
  assert([1920,1280].includes(width));
  const block=width===1920?10:8,area=1/(block*block),rowBytes=4*block;
  const w=width/block,h=w*9/16,stride=w*h*3;
  const expected=new Float32Array(stride);
  function average(){
    const rgba=ref.canvas.data();
    for(let y=0,offset=0;y<h;y++)for(let x=0;x<w;x++){
      let r=0,g=0,b=0;
      for(let j=0,row=(y*width+x)*rowBytes;j<block;j++,row+=width*4){
        for(let i=row,stop=row+rowBytes;i<stop;i+=4){r+=rgba[i];g+=rgba[i+1];b+=rgba[i+2]}
      }
      expected[offset++]=r*area;expected[offset++]=g*area;expected[offset++]=b*area;
    }
  }
  const ff=spawn('ffmpeg',['-nostdin','-v','error','-xerror','-threads','1','-filter_threads','1','-i',src,
    '-map','0:v:0','-an','-vf','scale='+w+':'+h+':flags=area:in_color_matrix=bt709,format=rgb24',
    '-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{stdio:['ignore','pipe','inherit']});
  const done=once(ff,'exit');
  let i=0,cursor=0,last=Buffer.alloc(stride),cur=Buffer.alloc(stride),same=0,maxSame=0,maxAt=0,compared=0,error=0,largest=0,where=0;
  const stats={min:255,max:0};
  try{
    for await(const bytes of ff.stdout){
      let off=0;
      while(off<bytes.length){
        const n=bytes.copy(cur,cursor,off,Math.min(bytes.length,off+stride-cursor));
        off+=n;cursor+=n;
        if(cursor!==stride)continue;
        cursor=0;
        same=cur.equals(last)?same+1:0;
        if(same>maxSame){maxSame=same;maxAt=i}
        let avg=0;for(let p=1;p<stride;p+=30)avg+=cur[p];
        avg=avg/Math.ceil(stride/30);stats.min=Math.min(stats.min,avg);stats.max=Math.max(stats.max,avg);
        if(avg<36||avg>254)throw Error(id+' 第 '+i+' 帧亮度异常 '+avg);
        if(cues.has(i)){
          paint(i);
          average();
          let e=0;
          for(let q=0;q<stride;q++)e+=Math.abs(expected[q]-cur[q]);
          e/=stride;
          if(e>largest){largest=e;where=i}
          error+=e;compared++;
          if(!Number.isFinite(e)||e>6)throw Error(id+' 网页和成片不一致 '+i+' 帧，色差 '+e.toFixed(2));
        }
        const tmp=cur;cur=last;last=tmp;i++;
      }
    }
    const [code]=await done;
    assert.equal(code,0);assert.equal(cursor,0);assert.equal(i,count);assert.equal(compared,cues.size);
  }catch(err){ff.kill();throw err}
  assert(maxSame<fps*3,id+' 长时间定格 '+maxSame+' 帧，截止 '+maxAt/fps+' 秒');
  assert(Number.isFinite(error)&&error>=0&&compared>0);
  return {compared,meanError:error/compared,largest,where,maxSame,maxAt,stats}
}
module.exports={verify,prepare,shotList,inspectFrames};
if(require.main===module)(async()=>{
  const opts=args.filter(v=>!v.startsWith('--'));
  const list=movieList(opts).filter(f=>!args.includes('--ready')||fs.existsSync(file(f.id,'mp4',video)));
  let total=0,samples=0,cc=0;
  for(const {id}of list){
    const a=await verify(id);total+=a.frames;samples+=a.compared;cc+=a.subtitles;
    console.log(a.id,a.frames,'帧',a.compared,'处对比，平均色差',a.meanError.toFixed(3),'最大',a.largest.toFixed(2),'连续相同',a.maxSame,'帧');
    global.gc?.()
  }
  console.log(list.length+' 集通过验证，逐帧解码 '+total+' 帧，网页对照 '+samples+' 处，字幕 '+cc+' 条')
})().catch(e=>{console.error(String(e).slice(0,600),e.stack?.split('\n').slice(-4).join('\n'));process.exitCode=1});
