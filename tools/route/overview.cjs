'use strict';
// 同一条取书提醒贯穿 10 个阶段。每个迁移问题都要落在当前阶段、对应集号的实际讲解镜头上。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out,actions,glyphs}=require('./story.cjs');
const tasks=require('../../web/route/practice.js');
const text=name=>fs.readFileSync(path.join(__dirname,name+'.txt'),'utf8').replace(/^#.*$/gm,'').trim();
const data=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.js'),'utf8').replace(/^[^=]+=/,'').trim().replace(/;$/,''));
const seconds=v=>v/24;
const length=(s,min=4)=>Math.ceil(Math.max(min,1.05+glyphs(s)/3.95)*24);
const pad=v=>String(v).padStart(2,'0');
function columns(line,count){
  const a=line.split('|');
  assert(a.length===count&&a.every(s=>s&&s.trim()===s&&!/[<>;]/.test(s)),line);
  return a
}
function build(){
  const {units,films,stages}=data('index-data');
  const rows=[],answers=text('overview-answers').split(/\r?\n/).map(l=>columns(l,2));
  let serial=0;
  for(const block of text('overview').split(/^@/m).filter(Boolean)){
    const [head,...chunks]=block.trim().split(/^>/m);
    const [title,question,takeaway,bridge]=columns(head.trim(),4);
    const stage=rows.length+1,id=pad(stage),subs=[],lessons=[];
    assert(glyphs(title)<=17&&glyphs(question)<=27&&glyphs(takeaway)<=28&&glyphs(bridge)<=72,head);
    assert(chunks.length>=3&&chunks.length<=4);
    const at=length(question,4.4);
    let frame=at;
    const steps=chunks.map((chunk,j)=>{
      const [line,...list]=chunk.trim().split(/\r?\n/);
      const [action,label,title,cause,speech]=columns(line,5),at=seconds(frame);
      assert(actions.has(action)&&glyphs(title)<=16&&glyphs(label)<=7&&glyphs(cause)<=25,line);
      const lines=speech.split('~');assert.equal(lines.length,2);
      for(const [k,s]of lines.entries()){
        assert(glyphs(s)>=7&&glyphs(s)<=26,s);
        const frames=length(s,4.2);
        subs.push([seconds(frame+(k?1:5)),seconds(frame+frames-(k?6:1)),s]);
        frame+=frames
      }
      assert(list.length>0&&list.length<=4,line);
      for(const l of list){
        const [id,code,prompt]=columns(l,3),unit=units[code],f=films[serial],[check,answer]=answers[serial];
        assert.equal(id,pad(++serial));assert.equal(f.id,id);assert.equal(f.stage,stage);
        assert(unit?.film===id&&f.codes.includes(code)&&unit.at>=0&&unit.at<f.duration,l);
        assert.equal(check,id);assert(glyphs(prompt)>=18&&glyphs(prompt)<=61&&glyphs(answer)>=26&&glyphs(answer)<=108,l);
        lessons.push({id,code,prompt,answer,part:j,title:f.title,focus:unit.name,at:unit.at})
      }
      return {action,label,title,cause,at}
    });
    const recap=seconds(frame);
    frame+=length(takeaway,6);
    const duration=seconds(frame);
    const code=['6','7','9','10','15','5','13','8','18','22'][stage-1]+'.tour.'+id;
    const node={code,title,takeaway,at:seconds(at),station:stage,steps,relation:stage===10?'cycle':'flow',recap,outro:duration,panels:[]};
    const film={id,title,question,stage,palette:(stage-1)%4,subs,nodes:[node],duration,summary:{at:duration}};
    const sheet=tasks[stage-1].sheet;
    rows.push({id,stage,name:stages[stage-1].name,sheet,bridge,lessons,frames:frame,film})
  }
  assert.equal(rows.length,10);assert.equal(answers.length,75);assert.equal(serial,75);
  const unique=list=>assert.equal(new Set(list).size,list.length);
  const list=rows.flatMap(r=>r.lessons);unique(list.map(q=>q.prompt));unique(list.map(q=>q.answer));
  unique(rows.flatMap(r=>r.film.subs.map(q=>q[2])));
  return rows
}
function compile(check=false){
  const rows=build(),target=path.join(out,'overview-data.js'),js='window.RouteTours='+JSON.stringify(rows)+';\n';
  if(check)assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),js,'请更新 overview-data.js');
  else fs.writeFileSync(target,js);
  return rows
}
module.exports={build,compile};
if(require.main===module){
  const rows=compile(process.argv.includes('--check'));
  console.log('阶段导览 ·',rows.length,'段动画，',rows.reduce((a,r)=>a+r.film.subs.length/2,0),'个场景，',
    rows.reduce((a,r)=>a+r.frames,0),'帧，时长',rows.map(r=>r.film.duration.toFixed(2)).join('、'),'秒。')
}
