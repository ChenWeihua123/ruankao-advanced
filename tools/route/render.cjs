'use strict';
const path=require('node:path'),fs=require('node:fs');
const {once}=require('node:events');
const {spawn,execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const digest=b=>createHash('sha256').update(b).digest('hex');
const sources=['../../web/route/movie.js','../animation/fonts/SC-Regular.otf','../animation/fonts/SC-Bold.otf'].map(x=>digest(fs.readFileSync(path.join(__dirname,x))));
const {local,out,draft,packageRoot,media,file,selected,stamp,exists,root,released}=require('./film.cjs');
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');
const Movie=require('../../web/route/movie.js');
const assert=require('node:assert/strict');
for(const weight of ['Regular','Bold'])assert(GlobalFonts.registerFromPath(path.join(__dirname,'../animation/fonts/SC-'+weight+'.otf'),'MG'+weight),'请先提取中文字体');
const proofs=path.join(local,'proofs');fs.mkdirSync(proofs,{recursive:true});
function setup(width=1280,extraObjects=null) {
  const canvas=createCanvas(width,width/16*9),ctx=canvas.getContext('2d');
  const pen=Movie.painter(ctx,Path2D,true,extraObjects);
  return {canvas,ctx,pen}
}
function movieList(ids){
  // 00 为独立先导片。它可以随成片导出，但不占用主线集号。
  if(!ids.length)return [{id:'00'},...selected([])];
  return ids.map(k=>k==='00'?{id:'00'}:selected([k])[0])
}
function setupFilm(id,width=1280){
  return setup(width,id==='00'?require('../../web/route/welcome-art.js'):null)
}
function sample(id,secs){
  const film=stamp(id);
  const {pen,canvas}=setupFilm(id);
  for(const sec of secs){
    pen.draw(film,+sec);fs.writeFileSync(path.join(proofs,id+'-'+sec+'.png'),canvas.toBuffer('image/png'));
  }
}
function sheet(id,items,w=480,cols=3){
  const film=stamp(id);
  const {pen,canvas}=setupFilm(id,w*2);
  const h=w/16*9,thumb=createCanvas(w*cols,h*Math.ceil(items.length/cols)),ctx=thumb.getContext('2d');
  for(let i=0;i<items.length;i++){
    let t=items[i];
    if(typeof t==='string')pen.catalogue(t);
    else pen.draw(film,t);
    ctx.drawImage(canvas,i%cols*w,Math.floor(i/cols)*h,w,h);
  }
  fs.writeFileSync(path.join(proofs,id+'-sheet.jpg'),thumb.toBuffer('image/jpeg',94));
}
function frameSet(id){
  const film=stamp(id),t=[];
  for(const n of film.nodes) {
    n.steps.forEach(({at},i)=>t.push(at+((n.steps[i+1]?.at??n.recap)-at)*.64));t.push(n.outro-.67)
  }
  t.push(film.duration-1);
  sheet(id,t,416,4)
}
function meta(film) {
  let escape=s=>s.replace(/([\\=#;])/g,'\\$1').replace(/[\n\r]/g,' ');
  return ';FFMETADATA1\ntitle='+escape(film.id+'  '+film.title)+'\nartist=知序 · 小约的项目课\nalbum=信息系统项目管理师\ncomment='+escape(film.question)+'\n'+[...film.nodes,film.summary].map((n,i,all)=>
  '[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round((i?n.at:0)*1000)+'\nEND='+Math.round((all[i+1]?.at||film.duration)*1000)+'\ntitle='+escape(n===film.summary?'回看整条路线':n.title)+'\n').join('')
}
async function render(id,options={}) {
  fs.mkdirSync(draft,{recursive:true});
  const film=stamp(id),{width=1920,fps=24,crf=20,preset='veryfast',clip=0,threads=2,shot=null}=options;
  const dir=path.join(packageRoot,'视频');fs.mkdirSync(dir,{recursive:true});
  const target=shot||file(id,'mp4',dir),temp=file(id,'progress.mp4');
  const track=file(id,'m4a',media),metadata=file(id,'meta.txt');
  const log=path.join(local,'renders'),record=file(id,'json',log);
  let fingerprint=null;
  if(!clip){
    fs.mkdirSync(log,{recursive:true});
    assert(exists(track),'请先恢复 web/route/voice/'+id+'.m4a');
    assert.deepEqual(film,released(id),'本地时间线与网页不符 '+id);
    const table=path.join(root,'docs/route-voice.tsv');
    if(!process.env.ROUTE_RELEASE&&exists(file(id,'json'))){
      assert.equal(JSON.parse(fs.readFileSync(file(id,'json'))).rough,false,'不可用临时时间线制作成品');
      const audit=JSON.parse(fs.readFileSync(file(id,'audit.json')));
      assert(Math.abs(audit.seconds-film.duration)<.002&&audit.size===fs.statSync(track).size,'音轨和时间线不一致 '+id);
    }else{
      const record=[digest(fs.readFileSync(track)),fs.statSync(track).size,'voice/'+id+'.m4a'].join('\t');
      assert(fs.readFileSync(table,'utf8').split(/\r?\n/).includes(record),'请按 docs/route-voice.tsv 恢复本版音轨 '+id);
    }
    const art=id==='00'?digest(fs.readFileSync(path.join(out,'welcome-art.js'))):undefined;
    fingerprint=digest(JSON.stringify({film,meta:meta(film),sources,art,version:1,audio:digest(fs.readFileSync(track)),width,fps,crf,preset}));
    if(exists(record)&&exists(target)){
      const {sha256,signature}=JSON.parse(fs.readFileSync(record));
      if(signature===fingerprint&&sha256===digest(fs.readFileSync(target))){
        console.log(id,'校验一致，沿用成片');return;
      }
    }
  }
  fs.writeFileSync(metadata,meta(film));
  const duration=clip||film.duration,frames=Math.ceil(duration*fps);
  let args=['-loglevel','error','-filter_threads','1','-nostdin','-y','-f','rawvideo','-r',String(fps),'-pix_fmt','rgba','-s',width+'x'+(width/16*9),'-i','pipe:0'];
  if(!clip) {assert(exists(track),'音轨尚未就绪 '+id);args.push('-i',track,'-f','ffmetadata','-i',metadata,'-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2','-c:a','copy','-metadata:s:a:0','language=zho')}
  args.push('-c:v','libx264','-threads',String(threads),'-preset',preset,'-crf',String(crf),'-profile:v','high','-g',String(fps*3),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-movflags','+faststart',temp);
  console.log(new Date().toISOString(),id,film.title,frames+' 帧');
  const ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']}),exit=once(ff,'exit');
  const {pen,canvas}=setupFilm(id,width),start=Date.now();
  for(let i=0;i<frames;i++){
    pen.draw(film,i/fps);
    if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain');
    if(i>0&&(i%1440===0||i===240)) {console.log(id,Math.floor(i*100/frames)+'%',(1000*i/(Date.now()-start)).toFixed(1)+' fps');global.gc?.()}
  }
  ff.stdin.end();
  const [code]=await exit;if(code!==0)throw new Error('视频编码失败 '+id+' '+code);
  if(!clip) {
    const info=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_format','-show_streams','-show_chapters',temp]));
    const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
    assert(v?.codec_name==='h264'&&a?.codec_name==='aac'&&v.pix_fmt==='yuv420p');
    assert.equal(v.width,width);assert.equal(v.height,width*9/16);
    assert.equal(v.avg_frame_rate,fps+'/1');assert.equal(Number(v.nb_frames),frames);
    assert(Math.abs(Number(v.duration)-duration)<1/fps+.001&&Math.abs(Number(a.duration)-duration)<.035);
    assert.deepEqual(info.chapters.map(c=>c.tags.title),[...film.nodes.map(n=>n.title),'回看整条路线']);
    const report={signature:fingerprint,sha256:digest(fs.readFileSync(temp)),frames,duration,width,fps,crf,preset,seconds:(Date.now()-start)/1000,info};
    fs.writeFileSync(record,JSON.stringify(report,null,2)+'\n');
  }
  fs.renameSync(temp,target);
  console.log(id,'完成',frames+' 帧',Math.round(1000*frames/(Date.now()-start))+' fps',fs.statSync(target).size+' 字节')
}
module.exports={setup,setupFilm,movieList,proofs,sample,sheet,render,frameSet};
if(require.main===module){
  const [task,...params]=process.argv.slice(2);
  if(task==='frames')sample(params[0],params.slice(1));
  else if(task==='sheet')for(const f of movieList(params))frameSet(f.id);
  else if(task==='props')sheet('01',[...require('./story.cjs').actions],288,7);
  else if(task==='test')render('01',{clip:parseFloat(params[0]||15),shot:file('proof','mp4',proofs)}).catch(e=>{console.error(e);process.exitCode=1});
  else if(task==='export')(async()=>{for(const f of movieList(params)){await render(f.id)}})().catch(e=>{console.error(e);process.exitCode=1});
  else throw Error('选项需要用 frames、sheet、props、test 或 export')
}
