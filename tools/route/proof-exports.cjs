'use strict';
// 直接从验过的 MP4 按时间戳抽帧，给人工核对文字、安全区和全景。无需载入录音工程。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const {proofs}=require('./render.cjs');
const {local,out,packageRoot}=require('./film.cjs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const pad=n=>String(n).padStart(2,'0'),fps=24,width=384,height=216,gap=4,rows=7;
const groups={
  main:[null,0,76],drills:['drills',1,10],shorts:['shorts',1,10],cases:['cases-video',1,10],
  pages:['pages-video',1,74],exercises:['checkpoints-video',1,24],details:['explain-video',1,24],relay:['handoff-video',1,1]
};
function episode(i){
  const id=pad(i),src=path.join(packageRoot,'视频',id+'.mp4');
  const text=fs.readFileSync(path.join(out,'films',id+'.js'),'utf8');
  const f=JSON.parse(text.slice(text.indexOf('={')+1).replace(/;\s*$/,''));
  assert.equal(f.id,id);
  const n=f.nodes.find(x=>['13.4.1','23.1.2'].includes(x.code))||f.nodes[Math.floor(f.nodes.length/3)];
  const step=n.steps[Math.floor(n.steps.length/2)];
  const panel=f.nodes.flatMap(v=>v.panels).sort((a,b)=>b.items.length-a.items.length)[0];
  const focus=panel?panel.at+(panel.end-panel.at)*.64:f.nodes.at(-1).recap+2.55;
  return {src,log:path.join(local,'verified',id+'.json'),id,title:f.title,frames:Math.ceil(f.duration*fps),
    at:[step.at+2.1,focus,f.duration-.55].map(t=>Math.round(t*fps))}
}
function supplement(api,i){
  const p=api.lesson(i),files=api.paths(p);
  const all=p.items.flatMap(e=>{
    const n=e.film.nodes[0];
    return n.steps.map((s,j)=>{
      const a=(e.base??e.start)+Math.round(fps*s.at),b=(e.base??e.start)+Math.round(fps*(n.steps[j+1]?.at??n.recap));
      return {focus:a+Math.round((b-a)*.67),graphic:!!s.drawing}
    })
  });
  const middle=all.filter(v=>v.graphic),first=p.items[0],last=p.items.at(-1);
  const other=middle.length?middle:all;
  const middleFrame=other[Math.floor(other.length*.66)].focus;
  // 个别影片唯一的图解恰好落在第一个抽帧点。保留图解，再从其他动作中选首帧。
  const actions=all.filter(v=>v.focus!==middleFrame);
  const preferred=all[Math.floor(all.length/5)].focus;
  const start=first.pre?first.start+2*fps:preferred!==middleFrame?preferred:
    (actions.find(v=>!v.graphic)||actions[0]).focus;
  const end=(last.prompt??p.frames)-12;
  return {src:files.video||files.out,log:files.log,id:pad(i),title:p.name.replace(/^\d+ /,''),frames:p.frames,
    at:[start,middleFrame,end]}
}
function frame(src,i){
  // 给整数帧号预留半帧的舍入余量，再用 showinfo 核实送到缩放器的时间戳。
  const ts=Math.max(0,(i-.5)/fps).toFixed(6);
  const data=spawnSync('ffmpeg',['-hide_banner','-nostdin','-loglevel','info','-threads','1','-filter_threads','1',
    '-ss',ts,'-copyts','-i',src,'-map','0:v:0','-an','-frames:v','1','-vf',
    'scale='+width+':'+height+':flags=area:in_color_matrix=bt709,format=rgba,showinfo',
    '-fps_mode','passthrough','-c:v','rawvideo','-threads','1','-pix_fmt','rgba','-f','rawvideo','pipe:1']);
  const log=data.stderr?.toString()||'';
  assert(!data.error&&data.status===0&&data.stdout.length===4*width*height,src+' '+log.slice(-500));
  const actual=Number(log.match(/n:\s*0\s+pts:\s*\d+\s+pts_time:([\d.]+)/)?.[1]);
  assert(Math.abs(fps*actual-i)<.05,src+' 目标帧 '+i+' 实际秒数 '+actual);
  return new ImageData(new Uint8ClampedArray(data.stdout),width,height)
}
function checkPlan(r){
  const {id,frames,at,src,log}=r;
  assert(src&&log&&Number.isSafeInteger(frames)&&frames>0,id);
  assert.equal(new Set(at).size,3,'抽帧点重复 '+src);
  for(const t of at)assert(Number.isSafeInteger(t)&&t>=0&&t<frames,src+' '+t)
}
function sheet(key,batch){
  if(!batch.length)return;
  const h=height+26,w=width+gap;
  const canvas=createCanvas(3*w+gap,batch.length*h+gap);
  const c=canvas.getContext('2d');
  c.fillStyle='#f0f6fc';c.fillRect(0,0,canvas.width,canvas.height);
  c.font='14px MGBold';c.fillStyle='#203850';
  for(const [j,{src,log,id,title,frames,at}]of batch.entries()){
    const record=read(log);
    assert.equal(frames,record.frames);
    assert.equal(createHash('sha256').update(fs.readFileSync(src)).digest('hex'),record.sha256,src);
    for(const [k,t]of at.entries()){
      c.putImageData(frame(src,t),gap+k*w,gap+j*h);
      const label=(k===0?id+'  '+title+'    ':'')+'#'+t;
      c.fillText(label,10+k*w,gap+j*h+height+17,width-12)
    }
  }
  const name='mp4-'+key+'-'+batch[0].id+'-'+batch.at(-1).id+'.jpg';
  fs.writeFileSync(path.join(proofs,name),canvas.toBuffer('image/jpeg',93));
  console.log(name,batch.map(q=>q.id).join(','),batch.length,'部',batch.length*3,'帧的源文件、PTS 及画面已取样')
}
function run(group,ids,ready,planOnly){
  const [file,start,stop]=groups[group],api=file&&require('./'+file+'.cjs');
  let selected=0;
  const queue=ids.length?ids.map(Number):Array.from({length:stop-start+1},(_,i)=>i+start);
  assert(queue.every(i=>Number.isSafeInteger(i)&&i>=start&&i<=stop)&&new Set(queue).size===queue.length);
  for(let i=0;i<queue.length;i+=rows){
    const batch=queue.slice(i,i+rows).map(j=>api?supplement(api,j):episode(j));
    batch.forEach(checkPlan);
    if(planOnly){selected+=batch.length;continue}
    const available=ready?batch.filter(r=>fs.existsSync(r.src)&&fs.existsSync(r.log)):batch;
    sheet(group,available);selected+=available.length
  }
  return selected
}
if(require.main===module){
  const args=process.argv.slice(2),planOnly=args.includes('--plan');
  const [group='main',...ids]=args.filter(t=>t!=='--ready'&&t!=='--plan');
  const keys=group==='all'?Object.keys(groups):[group];
  assert(keys.every(k=>Object.hasOwn(groups,k))&&(group!=='all'||!ids.length));
  assert(ids.every(v=>/^\d{1,2}$/.test(v)));
  const n=keys.reduce((a,k)=>a+run(k,ids,args.includes('--ready'),planOnly),0);
  if(group==='all'&&!args.includes('--ready'))assert.equal(n,230);
  console.log(planOnly?'已核对抽帧计划':'共抽查',n,'部影片')
}
