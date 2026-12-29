'use strict';
// 浏览器在每段的最后一镜停住，MP4 以同样的最后一镜收束，再切入下一段的导入。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,local}=require('./story.cjs');
const {films,stages,srt}=require('./film.cjs');
const {setup}=require('./render.cjs');
const {subtitleMovie,fps,seconds,hash,sourceIDs}=require('./silent.cjs');
const {compile}=require('./cases.cjs');
const art=require('../../web/route/case-art.js');
const dir=path.join(root,'exports','小约的项目课-再问一步'),tmp=path.join(local,'cases-video');
const source=sourceIDs('cases-video.cjs','../../web/route/case-art.js');
const rows=compile(true);
const esc=s=>s.replace(/([\\=#;])/g,'\\$1').replace(/[\n\r]+/g,' ');
const belong=(stage,k)=>Math.min(10,stage)===k;
function lesson(k){
  assert(Number.isInteger(k)&&k>=1&&k<=10);
  const id=String(k).padStart(2,'0'),name=id+' '+stages[k-1].name,title='再问一步 · '+name;
  const items=[],chapters=[],subs=[];
  let frames=0;
  for(const {key,film,code,page,ask,answer,frames:count}of rows.filter(r=>belong(r.film.stage,k))){
    const n=film.nodes[0],start=frames,end=start+count;
    const label='第 '+film.id+' 集 · '+code+' · '+film.title;
    chapters.push({start,end,label});
    const sec=t=>seconds(start+Math.round(t*fps));
    subs.push([sec(0),sec(n.at)-.05,label]);
    for(const [a,b,line]of film.subs){
      const step=n.steps.findLast(s=>s.at<=a);
      const first=a-step.at<.32;
      subs.push([sec(a),sec(b),(first?step.title+'　'+step.cause+'\n':'')+line])
    }
    subs.push([sec(n.recap)+.12,seconds(end)-.08,n.takeaway]);
    items.push({id:key,film,label,code,page,ask,answer,start,base:start,end});
    frames=end
  }
  assert(items.length);
  for(const [i,[a,b,s]]of subs.entries())assert(a>=0&&b>a&&s&&b<=seconds(frames)&&(!i||a>=subs[i-1][1]));
  const caption=srt({subs});
  const meta=';FFMETADATA1\ntitle='+esc(title)+'\nartist=知序 · 小约的项目课\nalbum=信息系统项目管理师 · 再问一步\ncomment=无声字幕动画，每段从一个疑问开始，最后回看全景。配套提问与参考答案见随片索引。\n'+
    chapters.map(o=>'[CHAPTER]\nTIMEBASE=1/'+fps+'\nSTART='+o.start+'\nEND='+o.end+'\ntitle='+esc(o.label)+'\n').join('');
  const signature=hash(JSON.stringify({items,source,meta,caption}));
  return {k,id,name,title,frames,subs,chapters,meta,caption,signature,items}
}
function makePainter(width){
  const {pen,canvas}=setup(width,art);
  function frame(e,i){
    assert(i>=e.start&&i<e.end);
    const t=(i-e.start)/fps;
    pen.draw(e.film,t,{paused:t>=e.film.nodes[0].recap});
    return canvas
  }
  return {canvas,frame}
}
function proof(args){require('./proof-cases.cjs').proof(args)}
const {paths,done,run}=subtitleMovie({dir,tmp,lesson,makePainter,proof});
function describe(published=false){
  const data=Array.from({length:10},(_,k)=>{
    const p=lesson(k+1),f=paths(p);
    const record=published?JSON.parse(fs.readFileSync(f.log,'utf8')):null;
    if(published){
      assert(done(p,f),'需要核对追问影片 '+p.id);
      assert.equal(record.frames,p.frames);assert.equal(record.chapters,p.items.length);
      assert.equal(record.subtitles,p.subs.length);
      assert.deepEqual(record.items,p.items.map(e=>e.id));
      assert(record.compared>=p.items.length*8&&record.maxSame<fps*3)
    }
    return {id:p.id,title:p.name,file:p.name+'.mp4',frames:p.frames,duration:p.frames/fps,record,
      items:p.items.map(e=>({key:e.id,episode:e.film.id,at:e.start/fps,end:e.end/fps,title:e.film.title,
        why:e.film.nodes[0].takeaway,code:e.code,page:e.page,ask:e.ask,answer:e.answer,steps:e.film.nodes[0].steps.map((s,j)=>[s.title,s.cause,(e.start+Math.round(s.at*fps))/fps,e.film.subs.filter(([a])=>a>=s.at&&a<(e.film.nodes[0].steps[j+1]?.at??e.film.duration)).map(sub=>sub[2]).join('')])}))}
  });
  assert.deepEqual(Array.from(new Set(data.flatMap(r=>r.items.map(e=>e.episode)))),films.slice(0,74).map(f=>f.id));
  return data
}
module.exports={lesson,makePainter,fps,paths,done,describe,dir,tmp};
if(require.main===module){
  const [task,...args]=process.argv.slice(2);
  if(task==='plan')process.stdout.write(JSON.stringify(describe(args.includes('--published'))));
  else run(task,args).catch(err=>{console.error(err);process.exitCode=1})
}
