'use strict';
// 按具体讲解镜头给术语建立索引。只抽取学员能在讲义里找到的文字，保留对应小节和页内提示。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out}=require('./story.cjs');
function read(name){
  const result=fs.readFileSync(path.join(out,name+'.js'),'utf8').trim();
  const split=name.startsWith('notes/')?result.indexOf('"]=')+3:result.indexOf('=')+1;
  assert(split>0&&result.endsWith(';'));
  return JSON.parse(result.slice(split,-1))
}
function glossary(D){
  const U=D.units,clips=new Map();
  for(const [code,u] of Object.entries(U)){
    clips.set(code,[code,u.at]);
    for(const [key,,t] of u.panels){
      assert(!clips.has(key));clips.set(key,[code,t])
    }
  }
  const source=fs.readFileSync(path.join(__dirname,'terms.txt'),'utf8').split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
  const seen=new Set();
  const data=source.map((line,i)=>{
    const row=line.split('|').map(v=>v.trim()),[clip,name,title,body,also='']=row;
    assert([4,5].includes(row.length)&&row.every(Boolean)&&clips.has(clip),line);
    const [c,t]=clips.get(clip);
    const u=U[c];
    assert(D.films[+u.film-1].codes.includes(c)&&t>=u.at&&t<D.films[+u.film-1].duration);
    const key=c+' '+name;
    assert(!seen.has(key),key);seen.add(key);
    return {id:i+1,c,t,name,title,body,also}
  });
  assert.equal(data.length,537);
  const all=new Set(data.map(row=>row.c));
  for(const [code,u]of Object.entries(U)){
    if(u.kind==='book')assert(all.has(code)||u.panels.some(p=>p[3]==='itto'),code+' 缺概念辨析或过程清单')
  }
  for(const f of D.films)assert(f.codes.some(c=>all.has(c)));
  for(const [name,refs]of Object.entries({RBS:['13.4.3','15.3.3'],FF:['10.5.2','10.7.2'],PV:['11.6.2','21.1.1'],ROI:['6.2.3','21.1.2']})){
    assert.deepEqual(data.filter(row=>row.name===name).map(row=>row.c),refs,name)
  }
  return data;
}
function strings(item){
  if(!item)return [];
  if(typeof item==='string')return [item.trim()];
  if(Array.isArray(item))return item.flatMap(strings);
  if(typeof item==='object')return Object.values(item).flatMap(strings);
  return []
}
function reading(D){
  const all=[];
  for(const f of D.films)for(const u of read('notes/'+f.id)){
    const bits=new Set(strings([u.teach,u.lead,u.items,u.targets,u.detail,u.example,u.trap,u.ask,u.answer,u.more,u.story,u.tasks,u.bookTasks,
      u.ethics,u.mail,u.reading,u.lexicon,u.figures?.map(g=>[g.title,g.items,g.analysis,g.ask,g.answer,g.trap]),
      u.goals?.map(g=>[g.title,g.topic,g.example,g.limit,g.given,g.result,g.q,g.steps,g.explain,g.verdict,g.check,g.next]),
      u.refs?.map(r=>r.slice(1)),u.test?.question,u.test?.options,u.test?.why]));
    if(bits.size)all.push([u.code,[...bits].filter(Boolean)]);
  }
  assert.equal(all.length,429);
  return all;
}
function generate(check=false){
  const D=read('index-data'),terms=glossary(D),notes=reading(D);
  for(const [name,global,data]of [['terms','RouteGlossary',terms],['read-index','RouteReadIndex',notes]]){
    const file=path.join(out,name+'.js'),raw='window.'+global+'='+JSON.stringify(data)+';\n';
    if(check){
      const actual=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
      assert(actual===raw,'请重新生成 '+name+'.js')
    }else fs.writeFileSync(file,raw)
  }
  return {terms,notes}
}
module.exports={glossary,reading,generate};
if(require.main===module){
  const {terms,notes}=generate(process.argv.includes('--check'));
  console.log(terms.length,'条概念辨析，'+notes.length+' 项讲义，'+notes.reduce((n,x)=>n+x[1].length,0)+' 段可检索文字')
}
