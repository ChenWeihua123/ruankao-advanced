'use strict';
// 以 24 fps 的实际帧号为准。MP4 章节、独立字幕和索引按钮在同一帧进入新题。
const fs=require('node:fs'),assert=require('node:assert/strict');
const {lesson,fps,paths,done}=require('./drills.cjs');
const {films}=require('./film.cjs');
const read=process.argv.includes('--published');
const rows=[];
for(let k=1;k<=10;k++){
  const p=lesson(k),f=paths(p);
  const items=p.items.map(e=>({id:e.id,at:e.start/fps,end:e.end/fps,read:e.read,
    question:e.question,answer:e.answer,options:e.options,name:films[+e.id-1].title,
    steps:e.film.nodes[0].steps.map((s,i)=>s.title+'。'+s.cause+'。'+e.film.subs[i][2]),
    why:e.film.nodes[0].takeaway+'。'}));
  const record=read?JSON.parse(fs.readFileSync(f.log,'utf8')):null;
  if(read){
    assert(done(p,f),p.id+' 练习动画与发布脚本不同');
    assert.equal(record.frames,p.frames);
    assert.deepEqual(record.items,items.map(e=>e.id));
    assert(record.compared>=items.length*10&&record.maxSame<fps*3);
  }
  rows.push({id:p.id,items,frames:p.frames,title:p.name,file:p.name+'.mp4',duration:p.frames/fps,record})
}
assert.deepEqual(rows.flatMap(e=>e.items.map(q=>q.id)),films.map(f=>f.id));
process.stdout.write(JSON.stringify(rows));
