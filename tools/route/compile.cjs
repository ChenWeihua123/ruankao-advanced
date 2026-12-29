'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {out,stages,films,byCode,scripts,stamp,file}=require('./film.cjs');
const {pm,atlas,asKey,goalPairs,tests,margin}=require('./depth.cjs');
const {source}=require('./source.cjs');
const books=source('books','books').pm;
const strip=s=>s.replace(/[【】]/g,'');
function quizzes(){
  const lines=fs.readFileSync(path.join(__dirname,'questions.txt'),'utf8').trim().split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
  assert.equal(lines.length,films.length);
  return lines.map((line,i)=>{
    const [id,key,question,good,x,y,why]=line.split('|');
    const v=films[i];assert.equal(v.id,id);assert(v.codes.includes(key),id+' '+key);
    assert(new Set([good,x,y]).size===3&&why);
    const options=i%2?[x,y]:[y,x];
    let seed=(i+835)*2654435761|0;
    seed^=seed>>>17;seed=Math.imul(seed,0x7feb352d);seed^=seed>>>15;
    const answer=(seed>>>0)%3;
    options.splice(answer,0,good);
    return {key,question,options,answer,why}
  })
}
const unique=arr=>[...new Set(arr)];
const moreIndex=()=>{
  const syllabus=new Map();
  for(const q of pm.exam)for(const c of q.units)(syllabus.has(c)?syllabus:syllabus.set(c,[])).get(c).push([q.scope,q.title]);
  return syllabus
};
function build(){
  const maps=moreIndex(),quizzesByFilm=quizzes(),units={},paths={},search=[],list=[];
  const lookups=new Map(),byPanel=new Map();
  for(const f of films){
    const movie=stamp(f.id),exam=quizzesByFilm[+f.id-1];
    const timeline=[];
    movie.nodes.forEach(n=>{
      const u=byCode.get(n.code),terms=maps.get(n.code)||[],cards=n.panels.map(p=>[p.key,p.title,p.at,p.kind]);
      const readings=margin.filter(r=>r[1]===n.code);
      const pages=unique(readings.map(a=>a[0]).concat(u?.leadPage||[],u?.page||[],u?.end||[])).sort((a,b)=>a-b);
      const note={name:n.title,summary:n.takeaway,at:n.at,film:f.id,terms,panels:cards,from:pages[0],to:pages.at(-1)};
      if(u)Object.assign(note,{caption:u.caption,chapter:u.chapter,section:u.section,page:u.page,end:u.end,kind:u.kind});
      units[n.code]=note;paths[n.code]=f.id;
      const target={...note,code:n.code};
      if(u){
        for(const key of ['id','title','parent','key','teach','detail','example','trap','ask','answer','more','story','tasks','bookTasks','process','sourceTable','tablePage','items','targets','lead','leadPage'])if(u[key]!==undefined)target[key]=u[key];
        target.refs=readings.map(([pg,c,topic,ask,answer,why])=>[pg,topic,ask,strip(answer),strip(why)]);
        target.figures=atlas.filter(v=>v[1]===n.code).map(([k,c,h,form,items,analysis,q,a,trap,first,last])=>({key:k,name:asKey(k),title:h,form,items,analysis,ask:q,answer:strip(a),trap,first,last}));
        target.goals=goalPairs.filter(s=>s.c===n.code).map(s=>({title:s.h,id:s.m[0],topic:s.m[3],q:s.m[12],example:s.m[4],given:s.m[5],result:s.m[6],limit:s.m[7],explain:s.m[8],check:s.m[9],verdict:s.m[10],steps:s.m[11],next:s.m[13]}));
        const test=tests.find(v=>v[0]===n.code);
        assert(test&&test[2]&&test[3][test[4]],n.code+' 无辨析题');
        target.test={key:n.code,question:test[2],options:test[3],answer:test[4],why:strip(test[6])};
        // 读入旧学习记录时按当前的选项重新核分，无须下载 76 份讲义。
        note.quiz=[target.test.answer,target.test.options.length];
        if(n.code==='26.1')target.lexicon=pm.lexicon;
        if(n.code==='26.1'||n.code==='26.2')target.reading=n.panels.filter(p=>p.reading).flatMap(p=>p.items.map((word,i)=>[word,...p.reading[i]]));
        if(n.code==='26.2')target.mail=[
          ['The vendor shall fix the defect before retesting.','供货商必须在复测前修复缺陷。'],
          ['Do not accept the delivery yet.','暂时不要接受交付物。'],
          ['We may review the evidence after the test.','测试后我们可以审核证据。'],
          ['The defect remains open. Please fix it and send the retest results.','缺陷仍未关闭，请修复后提交复测结果。']
        ];
        if(n.code==='25')target.ethics=pm.ethics;
      }
      for(const p of n.panels)byPanel.set(p.key,n.code);
      const common=[n.code,u?.caption,u?.parent,n.title,n.takeaway,u?.key,...terms.map(t=>t.join(' ')),...(u?.items||[]),...(u?.targets||[]).map(t=>t[0]),...(target.refs||[]).map(t=>t[1])].filter(Boolean).join(' ');
      search.push([n.code,n.at,common,'']);
      for(const v of n.steps){
        const a=[v.title,v.label,v.cause].join(' ');
        search.push([n.code,v.at,a,'step'])
      }
      for(const v of n.panels)search.push([n.code,v.at,[v.title,v.why,...v.items,...(v.reading||[]).flat(),...(v.working||[])].join(' '),v.key]);
      timeline.push(target);
      lookups.set(n.code,{film:f.id,at:n.at});
      return n.code
    });
    for(const [t,,w] of movie.subs){
      const c=movie.nodes.findLast(n=>n.at<=t).code;
      search.push([c,t,w,'sub'])
    }
    const dir=path.join(out,'notes');fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(file(f.id,'js',dir),'window.RouteNotes=window.RouteNotes||{};window.RouteNotes["'+f.id+'"]='+JSON.stringify(timeline)+';\n');
    const shots=movie.nodes.flatMap(n=>n.panels);
    list.push({...f,duration:movie.duration,exam,parts:shots.length});
  }
  const byPage={};for(const [number,c,name]of margin)(byPage[number]||=[]).push([c,name]);
  const toc=Array.from({length:26},(_,i)=>({n:i+1,name:pm.titles[i+1],units:pm.units.filter(u=>u.chapter===i+1).map(u=>u.code)}));
  assert.equal(Object.keys(byPage).length,730);assert.equal(lookups.size,433);
  assert.equal(byPanel.size,1019);assert.equal(toc.flatMap(e=>e.units).length,429);
  const program={title:'小约的项目课',version:1,films:list,stages,toc,units,byPage,syllabus:pm.exam.map(e=>[e.scope,e.title,e.units]),hours:Math.round(list.reduce((s,f)=>s+f.duration,0))};
  fs.writeFileSync(path.join(out,'index-data.js'),'window.RouteIndex='+JSON.stringify(program)+';\n');
  fs.writeFileSync(path.join(out,'search.js'),'window.RouteSearch='+JSON.stringify(search)+';\n');
  console.log(list.length+' 集，'+Object.keys(units).length+' 段，'+program.hours+' 秒，'+search.length+' 条可检索片段');
  return program
}
module.exports={build,quizzes};
if(require.main===module)build();
