'use strict';
// 用正课讲义中的 147 张过程表反查实例，单独为每个过程选择一个输入、一个方法、一个输出。
// 与原课编号相同。重访保留上次出现的位置，计数时只计第一次。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {actions,links,out,local}=require('./story.cjs');
const source=path.join(__dirname,'handoff.txt'),target=path.join(out,'handoff.js');
const fps=24,sec=f=>f/fps;
const width=s=>[...s].reduce((a,c)=>a+(c===' '?.26:/[a-z0-9A-Z:/.*%-]/.test(c)?.59:1),0);
const frames=(fixed,s,min=5,rate=4.2)=>Math.ceil(fps*Math.max(min,fixed+width(s)/rate));
const groups=['启动','规划','执行','监控','收尾'];
const groupsByCode=new Map();
for(const [group,keys]of [
 ['启动','8.3 17.3'],['执行','8.5 8.6 12.4 13.5 13.6 13.7 14.4 15.8 16.4 17.5'],
 ['监控','8.7 8.8 9.7 9.8 10.8 11.6 12.5 13.8 14.5 15.9 16.5 17.6'],['收尾','8.9']
])for(const code of keys.split(' '))groupsByCode.set(code,group);
function panels(){
  const refs=new Map();
  for(const name of fs.readdirSync(path.join(out,'notes')).sort()){
    if(!/^\d\d\.js$/.test(name))continue;
    const id=name.slice(0,-3),text=fs.readFileSync(path.join(out,'notes',name),'utf8').trim();
    const notes=JSON.parse(text.split('window.RouteNotes["'+id+'"]=').at(-1).slice(0,-1));
    for(const note of notes){
      const p=note.panels.find(q=>q[3]==='itto');
      if(!p)continue;
      const code=note.section,n=Number(note.code.split('.').at(-1));
      assert(!refs.has(note.code)&&n>=1&&n<=3&&note.code===code+'.'+n);
      assert.equal(p[0],'it'+note.code);assert(note.items.length>0);
      refs.set(note.code,{title:p[1].split(' · ')[0],items:note.items,at:p[2],id})
    }
  }
  assert.equal(refs.size,147);
  assert.equal([...refs.values()].reduce((n,r)=>n+r.items.length,0),667);
  return refs
}
function read(){
  const refs=panels(),seen=new Map(),count=new Map(),rows=[];
  const parts=fs.readFileSync(source,'utf8').replace(/^\s*#.*$/gm,'').trim().split(/^@/m).filter(Boolean);
  for(const [i,part]of parts.entries()){
    const key=String(i+1),[header,...lines]=part.trim().split(/\r?\n/),cols=header.split('|');
    const [title,relation,question,takeaway]=cols;
    assert(cols.length===4&&cols.every(Boolean)&&width(title)<=21&&links.has(relation)&&width(question)<=27&&width(takeaway)<=28,header);
    const last=lines.pop();assert(last.startsWith('?'));
    const [ask,a,b,c,correct,why,hint]=last.slice(1).split('|');
    assert(last.split('|').length===7&&[ask,a,b,c,correct,why,hint].every(Boolean)&&new Set([a,b,c]).size===3&&/^[ABC]$/.test(correct),last);
    assert(lines.length>=3&&lines.length<=5);
    const intro=frames(1.25,question,4.25),subs=[];
    let frame=intro;
    const steps=lines.map(line=>{
      const fields=line.split('|'),[id,action,label,cause,body,given,tool,result,note]=fields;
      const revisit=id.startsWith('+'),code=id.replace(/^\+/,''),trio=[given,tool,result];
      assert(fields.length===9&&fields.every(Boolean)&&actions.has(action)&&width(label)<=7&&width(cause)<=27,line);
      assert.equal(seen.has(code),revisit,id);
      const group=groupsByCode.get(code)||'规划';
      if(!revisit){
        seen.set(code,key);
        count.set(group,(count.get(group)||0)+1)
      }
      const {title,id:film}=refs.get(code+'.1');
      const targets=trio.map((item,j)=>{
        const v=refs.get(code+'.'+(j+1));
        assert.equal(title,v.title);assert.equal(film,v.id);
        assert(v.items.includes(item),[id,j,item,...v.items].join(' · '));
        return v.at
      });
      const at=sec(frame),phrases=body.split('~');
      for(const [j,s]of phrases.entries()){
        assert(s&&width(s)>=4&&width(s)<=29&&!/[<>;]/.test(s),line);
        const length=frames(j?.95:1.55,s,j?5:6.5,/\d.*\d/.test(s)?3.78:4.13);
        subs.push([sec(frame+(j?1:5)),sec(frame+length-(j===phrases.length-1?5:1)),s]);
        frame+=length
      }
      return {title,code,film,at,action,label,cause,group,trio,targets,note,seen:revisit?seen.get(code):null}
    });
    const recap=sec(frame);
    frame+=frames(1.33,takeaway,6);const duration=sec(frame);
    const node={code:steps[0].code+'.pass'+key,at:sec(intro),station:1+i%5,title,takeaway,relation,recap,outro:duration,steps,panels:[]};
    const film={id:key.padStart(2,'0'),title,question,stage:8,palette:i%4,nodes:[node],summary:{at:duration},duration,subs};
    rows.push({key,frames:frame,film,ask,options:[a,b,c],answer:'ABC'.indexOf(correct),why,hint})
  }
  assert.equal(rows.length,11);assert.equal(seen.size,49);
  assert.deepEqual(groups.map(k=>count.get(k)),[2,24,10,12,1]);
  assert.deepEqual(rows.flatMap(r=>r.film.nodes[0].steps.filter(s=>s.seen).map(s=>s.code)),['8.5']);
  return rows
}
function compile(check=false){
  const rows=read(),code='window.RouteHandoff='+JSON.stringify(rows)+';\n';
  if(check)assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),code,'请重新生成 handoff.js');
  else fs.writeFileSync(target,code);
  return rows
}
function validate(rows){
  const {painter}=require('../../web/route/movie.js');
  const pen=painter(null,null,false,require('../../web/route/handoff-art.js'));
  const report={chapters:rows.length,processes:49,steps:0,custom:[],frames:0,captions:0,samples:0,smallest:Infinity};
  for(const {film:f,key,frames:total}of rows){
    const n=f.nodes[0],times=new Set([0,1,n.at-1,n.recap-.3,n.recap+.5,n.recap+1,n.recap+4,f.duration-.05]);
    report.steps+=n.steps.length;report.frames+=total;report.captions+=f.subs.length;
    for(const [j,s]of n.steps.entries()){
      const end=n.steps[j+1]?.at||n.recap;
      for(const dt of [-.7,-.1,0,.23,.76,1.54,2.83])times.add(s.at+dt);
      for(let k=1;k<9;k++)times.add(s.at+(end-s.at)*k/9)
    }
    for(const [a,b]of f.subs)for(const t of [a-.01,a+.01,(a+b)/2,b-.01,b+.01])times.add(t);
    for(const t of [...times].sort((a,b)=>a-b)){
      const svg=pen.draw(f,t,{paused:t>=n.recap});
      assert(!/NaN|undefined|Infinity|object Object|data-layer="turn"/.test(svg),key+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'));
      if(t>n.recap+3)assert(svg.includes('data-layer="paths"'));
      for(const [,size]of svg.matchAll(/font-size="([^"]+)"/g))report.smallest=Math.min(report.smallest,+size);
      for(const [,code]of svg.matchAll(/data-layer="relay-([\d.]+)"/g))if(!report.custom.includes(code))report.custom.push(code);
      report.samples++
    }
  }
  assert(report.smallest>=20);assert(report.custom.length>=15);assert.equal(report.steps,50);
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,'qa-handoff.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
}
module.exports={read,compile,validate,source,target,groups,panels};
if(require.main===module){
  const rows=compile(process.argv.includes('--check'));
  if(!process.argv.includes('--data'))validate(rows)
}
