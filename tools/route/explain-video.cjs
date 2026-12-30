'use strict';
// 按教材顺序合并 487 段正文精讲。每一段以关键帧开始，位置保留到 1/24 秒。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync,spawn}=require('node:child_process'),{once}=require('node:events');
const {root,local,srt}=require('./film.cjs');
const {setup}=require('./render.cjs'),{inspectFrames}=require('./verify.cjs');
const {hash,seconds,sourceIDs}=require('./silent.cjs');
const {compile}=require('./explain.cjs'),fps=24;
const index=JSON.parse(fs.readFileSync(path.join(root,'web/route/index-data.js'),'utf8').split(/=(.*)/s)[1].trim().replace(/;$/,''));
const art=require('../../web/route/explain-art.js');
const rows=compile(true),width=1280,height=720;
const dir=path.join(root,'exports','小约的项目课-分步精讲'),tmp=path.join(local,'explain-video');
const source=sourceIDs('explain-video.cjs',...['case','page','explain'].map(k=>'../../web/route/'+k+'-art.js'));
const esc=s=>s.replace(/([\\=#;])/g,'\\$1').replace(/[\n\r]+/g,' ');
const read=p=>fs.readFileSync(p);
function lesson(k){
  assert(Number.isInteger(+k)&&+k>=1&&+k<=24);
  const title=index.toc[+k-1].name,id=String(k).padStart(2,'0'),stage=+k;
  const name=id+' '+title.replace(/[<>:"/\\|?*]/g,' '),items=[],subs=[],cues=new Set();
  let frames=0;
  const codes=index.toc[+k-1].units.filter(c=>index.units[c].kind==='book');
  const chapterRows=codes.flatMap(code=>rows.filter(r=>r.code===code));
  assert.deepEqual([...new Set(chapterRows.map(r=>r.code))],codes);
  assert.equal(chapterRows.length,rows.filter(r=>r.chapter===+k).length);
  for(const row of chapterRows){
    const {key,page,code,chapter,part,count,offset,topic,origin,film}=row,n=film.nodes[0];
    const start=frames,end=start+row.frames,at=t=>start+Math.round(t*fps);
    const label=code+(count>1?'（'+part+'/'+count+'）':'')+' '+film.title+' · 第 '+page+' 页';
    const steps=[...n.steps,{at:n.recap,title:'看全景',cause:n.takeaway}];
    const timeline=[];
    for(const [a,b,line]of film.subs){
      const pos=steps.findLastIndex(s=>s.at<=a),step=steps[pos];
      const tag=!a?label:step&&a-step.at<.25?step.title+'　'+step.cause:'';
      subs.push([seconds(at(a)),seconds(at(b)),(tag?tag+'\n':'')+line]);
      timeline.push([pos,at(a),at(b),line])
    }
    assert(new Set(timeline.map(([j])=>j)).size===n.steps.length);
    cues.add(start);cues.add(start+12);cues.add(end-1);
    for(const s of steps)for(const delta of [-9,0,12,36])if(at(s.at)+delta>=start)cues.add(at(s.at)+delta);
    for(const step of n.steps){
      if(step.drawing?.[0]==='itto')for(const t of step.drawing[2])cues.add(at(t))
    }
    const moments=steps.map(s=>[at(s.at),s.title,s.cause]);
    items.push({key,page,code,chapter,part,count,offset,topic,origin,episode:film.id,title:film.title,film,start,end,label,moments,timeline});
    frames=end
  }
  assert(items.length);
  for(const [i,[a,b,line]]of subs.entries()){
    assert(line&&a>=0&&b>a&&b<=seconds(frames)&&(!i||a>=subs[i-1][1]));
    cues.add(Math.round((a+b)*fps/2))
  }
  assert([...cues].every(v=>v>=0&&v<frames));
  const caption=srt({subs});
  const meta=';FFMETADATA1\ntitle=分步精讲 · '+esc(name)+'\nartist=知序 · 小约的项目课\nalbum=信息系统项目管理师 · 分步精讲\ncomment=画内字幕，无声。用播放器的章节列表定位到正文小节。对照算例和图示，再用片尾全景复述。\n'+
    items.map(o=>'[CHAPTER]\nTIMEBASE=1/'+fps+'\nSTART='+o.start+'\nEND='+o.end+'\ntitle='+esc(o.label)+'\n').join('');
  const signature=hash(JSON.stringify({source,items,caption,meta}));
  return {id,stage,title,name,frames,items,subs,caption,meta,cues,signature}
}
function paths(p){
  const get=ext=>path.join(tmp,p.id+'.'+ext);
  return {video:path.join(dir,p.name+'.mp4'),srt:path.join(dir,p.name+'.srt'),draft:get('progress.mp4'),meta:get('meta'),log:get('json')}
}
function cached(p,files){
  if(![files.video,files.srt,files.log].every(v=>fs.existsSync(v)))return null;
  const log=JSON.parse(read(files.log));
  return log.id===p.id&&log.signature===p.signature&&log.sha256===hash(read(files.video))&&
    log.srt===hash(read(files.srt))&&log.srt===hash(p.caption)&&log.frames===p.frames&&
    log.chapters===p.items.length&&log.anchors===p.items.length&&log.subtitles===p.subs.length&&log.compared===p.cues.size?log:null
}
function painter(){
  const {pen,canvas}=setup(width,art);
  return {canvas,draw(e,i){
    assert(i>=e.start&&i<e.end);
    const t=(i-e.start)/fps;
    pen.draw(e.film,t,{paused:t>=e.film.nodes[0].recap});
    return canvas
  }}
}
async function render(p,f){
  fs.writeFileSync(f.meta,p.meta);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-nostdin','-filter_threads','1',
    '-f','rawvideo','-r',String(fps),'-pix_fmt','rgba','-s',width+'x'+height,'-i','pipe:0',
    '-f','ffmetadata','-i',f.meta,'-map','0:v','-map_metadata','1','-map_chapters','1','-an',
    '-c:v','libx264','-threads','1','-preset','veryfast','-tune','animation','-crf','27','-profile:v','high',
    // 部分 FFmpeg 版本按毫秒转换章节会晚一帧，直接对照整数帧序号。
    '-force_key_frames','expr:'+p.items.map(e=>'eq(n,'+e.start+')').join('+'),'-g',String(6*fps),'-pix_fmt','yuv420p','-colorspace','bt709',
    '-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709',
    '-movflags','+faststart',f.draft],{stdio:['pipe','ignore','inherit']});
  const end=once(ff,'exit'),pen=painter(),time=Date.now();
  try{
    for(const e of p.items){
      for(let i=e.start;i<e.end;i++){
        if(!ff.stdin.write(pen.draw(e,i).data()))await once(ff.stdin,'drain')
      }
      console.log(p.id,e.key,e.end,'/',p.frames,'帧',Math.round(e.end*10000/(Date.now()-time))/10,'fps');
      global.gc?.()
    }
    ff.stdin.end();assert.equal((await end)[0],0,'编码失败 '+p.id)
  }catch(err){ff.kill();throw err}
}
async function validate(p,src){
  const probe=args=>JSON.parse(execFileSync('ffprobe',['-v','error','-of','json',...args,src],{maxBuffer:24*1024**2}));
  const info=probe(['-show_format','-show_streams','-show_chapters']);
  const streams=info.streams.filter(s=>s.codec_type==='video');
  assert.equal(streams.length,1);assert(!info.streams.some(s=>s.codec_type==='audio'));
  const [s]=streams;
  assert(s.codec_name==='h264'&&s.pix_fmt==='yuv420p'&&s.color_space==='bt709');
  assert.equal(+s.nb_frames,p.frames);assert.equal(s.avg_frame_rate,fps+'/1');assert.equal(s.r_frame_rate,s.avg_frame_rate);
  assert(s.width===width&&s.height===height&&Math.abs(+s.duration-p.frames/fps)<.001);
  assert.equal(info.format.tags.title,'分步精讲 · '+p.name);
  assert.deepEqual(info.chapters.map(c=>c.tags.title),p.items.map(e=>e.label));
  const packets=probe(['-select_streams','v:0','-show_packets','-show_entries','packet=pts_time,flags']).packets;
  assert.equal(packets.length,p.frames);
  const anchors=new Set(),pts=new Set();
  for(const {pts_time,flags}of packets){
    const i=Math.round(+pts_time*fps);
    assert(i>=0&&i<p.frames&&Math.abs(i/fps-Number(pts_time))<.0001);
    pts.add(i);if(flags.includes('K'))anchors.add(i)
  }
  assert.equal(pts.size,p.frames);
  for(const [j,e]of p.items.entries()){
    const c=info.chapters[j];
    assert(Math.abs(+c.start_time-e.start/fps)<.002&&Math.abs(+c.end_time-e.end/fps)<.002);
    assert(anchors.has(e.start),'正文定位缺少关键帧 '+e.label)
  }
  const ref=painter();
  const checks=await inspectFrames({id:p.id,src,width,fps,count:p.frames,ref,cues:p.cues,
    paint:i=>ref.draw(p.items.find(e=>i>=e.start&&i<e.end),i)});
  return {id:p.id,frames:p.frames,seconds:seconds(p.frames),items:p.items.map(e=>e.key),chapters:p.items.length,
    anchors:p.items.length,subtitles:p.subs.length,signature:p.signature,srt:hash(p.caption),sha256:hash(read(src)),
    bytes:fs.statSync(src).size,...checks}
}
function describe(p,published){
  const files=paths(p),record=published?cached(p,files):null;
  if(published)assert(record,'请核对第 '+p.id+' 章分步精讲');
  return {id:p.id,stage:p.stage,title:p.title,file:path.basename(files.video),frames:p.frames,subtitles:p.subs.length,
    items:p.items.map(({film,label,...row})=>row),record}
}
async function run(task,args){
  const ids=args.filter(v=>!v.startsWith('--')),list=ids.length?ids:index.toc.slice(0,24).map(o=>o.n);
  if(task==='smoke'){
    const plans=list.map(v=>lesson(v));
    const all=plans.flatMap(p=>p.items);
    assert.equal(plans.length,24);assert.equal(new Set(all.map(e=>e.key)).size,487);
    assert.equal(all.length,487);assert.equal(new Set(all.map(e=>e.code)).size,402);
    assert.equal(plans.reduce((a,p)=>a+p.frames,0),789102);
    assert.equal(plans.reduce((a,p)=>a+p.subs.length,0),5374);
    assert.equal(all.reduce((a,e)=>a+e.moments.length-1,0),1700);
    for(const e of all)assert.equal(e.end-e.start,Math.round(fps*e.film.duration));
    console.log('正文精讲 24 部，487 节、1,700 步、789,102 帧、5,374 条字幕和',plans.reduce((a,p)=>a+p.cues.size,0),'个校对点。');
    console.log(plans.map(p=>p.id+' '+p.frames).join(' / '));return
  }
  if(task==='plan'){
    process.stdout.write(JSON.stringify(list.map(v=>describe(lesson(v),args.includes('--published')))));return
  }
  assert(['export','check','recheck'].includes(task),'请指定 export、check、recheck 或 plan');
  fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(tmp,{recursive:true});
  for(const k of list){
    const p=lesson(k),f=paths(p);
    if(task!=='recheck'&&cached(p,f)){console.log(p.id,'通过摘要、字幕和定位检查');continue}
    if(task==='export'){
      await render(p,f);global.gc?.()
    }else assert.equal(read(f.srt).toString('utf8'),p.caption);
    const record=await validate(p,task==='export'?f.draft:f.video);
    if(task==='export'){
      fs.renameSync(f.draft,f.video);fs.writeFileSync(f.srt,p.caption)
    }
    fs.writeFileSync(f.log,JSON.stringify(record,null,2)+'\n');
    console.log(p.name,record.frames,'帧',record.anchors,'个可定位章节',record.compared,'处通过，最大色差',record.largest.toFixed(3));
    global.gc?.()
  }
}
module.exports={lesson,paths,describe,validate,run,dir,tmp};
if(require.main===module)run(process.argv[2],process.argv.slice(3)).catch(e=>{console.error(e.stack?.slice(0,690));process.exitCode=1});
