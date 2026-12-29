'use strict';
/* 正课旁的独立推演。每段对应一个教材里的判断、算法或具体环节，题目和例子另写。
   每个正文小节都至少对应一道情境题，分散在多集的章节按实际讲授顺序组织。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {actions,links,out,local}=require('./story.cjs');
const fps=24,sec=v=>v/fps,fmt=i=>String(i).padStart(3,'0');
const width=s=>Array.from(s).reduce((a,c)=>a+(c===' '?.26:/[a-z0-9A-Z:/.*%-]/.test(c)?.59:1),0);
const rate=(t,min,start,speed)=>Math.ceil(fps*Math.max(min,start+width(t)/speed));
const src=path.join(__dirname,'cases.txt');
const output=path.join(out,'cases.js');
const index=JSON.parse(fs.readFileSync(path.join(out,'index-data.js'),'utf8').trim().split(/=(.*)/s)[1].slice(0,-1));
const films=index.films.filter(f=>Number(f.id)<=74);
const section=code=>code.split('.').slice(0,2).join('.');
const group=(id,code)=>id+'_'+section(code);
const targets=[...new Set(films.flatMap(f=>f.codes.filter(code=>index.units[code].chapter<=24).map(c=>group(f.id,c))))];
// 课本内被拆开的同一节允许多次进入。人工序号只给短片使用，教材与正课编号不改。
function read({draft=false}={}){
  const lines=fs.readFileSync(src,'utf8').replace(/^[ \t]*#.*$/gm,'').trim();
  const rows=[],seen=new Set(),names=new Set(),prompts=new Set();
  let last='01';
  for(const [i,entry]of lines.split(/^@/m).filter(Boolean).entries()){
    const [meta,...beats]=entry.trim().split(/\r?\n/).map(l=>l.trim());
    const [code,pg,relation,title,takeaway,...rest]=meta.split('|'),page=+pg,key=fmt(i+1);
    assert(!rest.length&&links.has(relation)&&/^\d+\.\d+(\.\d+)?$/.test(code),meta);
    const u=index.units[code],f=films[+u?.film-1];
    assert(f&&f.codes.includes(code)&&u.from<=page&&u.to>=page&&String(page)===pg,'教材页码或学习项错误 '+meta);
    const id=f.id;assert(id>=last,'请按正课顺序排列 '+meta);last=id;
    assert(title&&title.endsWith('？')&&width(title)<=21&&width(takeaway)<=27&&takeaway&&!names.has(title),meta);
    names.add(title);seen.add(group(id,code));
    const self=beats.pop();
    assert(self&&self.startsWith('!')&&beats.length>=2&&beats.length<=5&&(!['fork','join'].includes(relation)||beats.length>=3),meta);
    const [ask,answer,...more]=self.slice(1).split('|');
    assert(!more.length&&ask.endsWith('？')&&ask!==title&&answer?.length>=20&&answer.length<=230&&!prompts.has(ask),self);
    prompts.add(ask);
    const intro=rate(title,3.7,1.15,4.6),subs=[];
    let frames=intro;
    const steps=beats.map(line=>{
      const [action,heading,cause,label,script,drawing,...extra]=line.split('|');
      assert(actions.has(action)&&!extra.length&&[heading,cause,label,script].every(Boolean),line);
      assert(width(heading)<=18&&width(cause)<=27&&width(label)<=7,code+' 字数 '+line);
      const at=sec(frames),result={at,action,title:heading,cause,label};
      if(drawing){
        const at=drawing.indexOf(':'),kind=drawing.slice(0,at),props=drawing.slice(at+1).split(',');
        assert(at>0&&/^[a-z]+$/.test(kind)&&props.every(s=>!!s&&s===s.trim()),line);
        result.drawing=[kind,...props]
      }
      const sentences=script.split('~');
      assert(sentences.length<=4,code+' '+line);
      for(const [idx,t] of sentences.entries()){
        assert(t&&width(t)>=4&&width(t)<=29&&!/[<>;|]/.test(t),code+' 字幕 '+t+' '+width(t));
        const number=/\d.*[=÷×−+/]|[=÷×−+/].*\d|[A-Za-z]{6}/.test(t);
        const duration=rate(t,idx?4.55:5.95,idx?.92:1.57,number?3.58:4.12);
        subs.push([sec(frames+(idx?1:5)),sec(frames+duration-(idx===sentences.length-1?5:1)),t]);
        frames+=duration
      }
      return result
    });
    assert.equal(new Set(steps.map(s=>s.title)).size,steps.length,meta);
    assert.equal(new Set(steps.map(s=>s.label)).size,steps.length,meta);
    const recap=sec(frames);
    frames+=rate(takeaway,6.7,1.7,4.15);
    const duration=sec(frames);
    const node={code:code+'.q'+key,at:sec(intro),station:i%7+1,panels:[],relation,title,takeaway,steps,recap,outro:duration};
    const question='再问一步 · '+code+'　教材第 '+pg+' 页';
    const film={id,title,question,stage:f.stage,palette:(f.stage-1)%4,nodes:[node],summary:{at:duration},subs,duration};
    rows.push({key,code,page,chapter:u.chapter,topic:u.caption,origin:u.at,ask,answer,frames,film})
  }
  assert.equal(new Set(targets.map(k=>k.split('_')[1])).size,144);
  assert.equal(targets.length,158);
  if(!draft)assert.deepEqual([...seen].sort(),[...targets].sort(),'对应课节未填齐 '+targets.filter(k=>!seen.has(k)).join(' '));
  return rows
}
function compile(check=false,draft=false){
  const rows=read({draft}),data='window.RouteCases='+JSON.stringify(rows)+';\n';
  assert(!data.includes('</script'));
  if(draft)return rows;
  if(check)assert(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')===data,'请重新生成 cases.js');
  else fs.writeFileSync(output,data);
  return rows
}
function validate(rows){
  const pen=require('../../web/route/movie.js').painter(null,null,false,require('../../web/route/case-art.js'));
  const checked=new Map(),pairs=new Map(),chars=new Set();
  let frames=0,steps=0,subtitles=0,diagrams=0,sampled=0,focus=0;
  for(const {key,frames:count,film}of rows){
    const n=film.nodes[0],times=new Set([0,.68,n.at-.08,n.recap-.23,n.recap+.04,n.recap+.54,n.recap+1.24,n.recap+3.6,film.duration-.1]);
    for(const step of n.steps){
      for(const d of [-.7,-.26,0,.26,.7,1.5,3.26])times.add(step.at+d);
      if(step.drawing){
        const name=step.drawing[0];diagrams++;
        checked.set(name,(checked.get(name)||0)+1)
      }
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.05,(a+b)/2,b-.01,b+.03])times.add(t);
    frames+=count;steps+=n.steps.length;subtitles+=film.subs.length+2;
    for(const t of [...times].sort((a,b)=>a-b)){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),key+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),key);
      if(t>n.recap+3)assert(svg.includes('data-layer="paths"'),key);
      if(svg.includes('data-layer="case-'))focus++;
      for(const [,w,s] of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of s)if(c>' ')chars.add(c);
        if(!pairs.has(s)||+w<pairs.get(s).size)pairs.set(s,{size:+w,key,t,s})
      }
      sampled++
    }
  }
  const small=[...pairs.values()].sort((a,b)=>a.size-b.size).slice(0,60);
  const summary={count:rows.length,units:new Set(rows.map(r=>section(r.code))).size,steps,diagrams,frames,seconds:frames/fps,subtitles,sampled,focus,smallest:small[0]};
  const body={...summary,formats:Object.fromEntries(checked),characters:[...chars].sort().join(''),small};
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,'qa-cases.json'),JSON.stringify(body));
  console.log(JSON.stringify(summary));
  assert(small[0].size>=19.9,JSON.stringify(small[0]));
  return summary
}
module.exports={fps,read,compile,validate,targets,section};
if(require.main===module){
  try{
    const rows=compile(process.argv.includes('--check'),process.argv.includes('--draft'));
    if(!process.argv.includes('--data'))validate(rows);
    else console.log(rows.length,'段，'+rows.reduce((k,r)=>k+r.frames,0)+' 帧')
  }catch(e){console.error(String(e).slice(0,500),e.stack.split('\n').slice(1,3).join('\n'));process.exitCode=1}
}
