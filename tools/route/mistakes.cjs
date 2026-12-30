'use strict';
// 两个错项分别写明理由。按错项文字配对，题目重排不能把别的选项的讲解配过来。
// 第二镜推演原题给出的条件，第三镜返回原题正确选项，不另设一套答案。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out,actions}=require('./story.cjs');
const {screen,visible,cues,split,fps,tag}=require('./pages.cjs');
const target=path.join(out,'mistakes.js');
const load=(file,key)=>{
  const s=fs.readFileSync(path.join(out,file+'.js'),'utf8').trim().split('window.'+key+'=');
  assert.equal(s.length,2,file);
  return JSON.parse(s[1].slice(0,-1))
};
const sources=(key,count)=>{
  const source=fs.readFileSync(path.join(__dirname,key+'.txt'),'utf8').trim().split(/\r?\n/).filter(l=>l&&!l.startsWith('#'));
  const rows=new Map();
  for(const line of source){
    const [k,...cols]=line.split('|');
    assert(!rows.has(k)&&cols.length===count&&cols.every(v=>v&&v.trim()===v),line);
    rows.set(k,cols)
  }
  assert.equal(rows.size,581,key);
  return rows
};
function questions(){
  const {films}=load('index-data','RouteIndex'),changes=load('transfer','RouteTransfer');
  const list=[];
  for(const {id,stage,exam}of films){
    list.push(['e/'+id,id,stage,exam],['v/'+id,id,stage,changes[id]]);
    for(const u of load('notes/'+id,'RouteNotes["'+id+'"]')){
      if(u.test){
        assert.equal(u.test.key,u.code);
        list.push(['u/'+u.code,id,stage,u.test])
      }
    }
  }
  assert.equal(list.length,581);
  assert.equal(new Set(list.map(r=>r[0])).size,581);
  return list
}
const display=s=>screen(s).replace(/log₂(\d+)/g,'log2($1)');
const methods={位:'bits',比:'pairs',列:'tiles',步:'steps',岔:'tree',汇:'join',层:'nest',条:'bars',三:'trio',双:'dates',率:'ratio',算:'math',
  表:'grid',网:'links',星:'hub',连:'connect',悔:'regrets',压:'shorten',限:'bounds',会:'meetings',待:'waiting',装:'cargo'};
function prop(src){
  const format=methods[src[0]],v=src.slice(2).split(','),n=v.length;
  assert(format&&src[1]===' '&&v.every(x=>x&&x.trim()===x),src);
  const widths={pairs:7,steps:n===4?4.2:5.5,tiles:7,tree:7,join:7,math:16};
  if(widths[format])assert(v.every(s=>visible(s)<=widths[format]+.01),src);
  const count={pairs:[4,6],steps:[2,3,4],math:[2,3,4],tiles:[2,3,4,5,6],hub:[1],grid:[10],
    links:[2],cargo:[2],bars:[5],trio:[7],regrets:[6],meetings:[4],waiting:[6]};
  assert((count[format]||[3]).includes(n),src);
  if(['bits','links','hub','connect','regrets','shorten','bounds','meetings','waiting','cargo'].includes(format))assert(v.every(s=>Number.isFinite(+s)),src);
  if(format==='grid')assert(/^[0-3]+$/.test(v.at(-1)),src);
  if(format==='ratio')assert(+v[1]>0&&+v[0]<=+v[1],src);
  if(format==='bars'||format==='trio')assert(v.every((s,i)=>!(i%2)||+s>=0),src);
  return [format,...v.map(screen)]
}
const clean=s=>s.replace(/\s/g,'');
const second=t=>t/fps;
function feedback(text){
  const sent=text.split(/(?<=[。？！])/).filter(Boolean);
  if(sent.length>1)return [sent[0],sent.slice(1).join('')];
  const at=text.lastIndexOf('，')+1;
  assert(at>1,text);
  return [text.slice(0,at),text.slice(at)]
}
// 长句在标点处分镜。无标点的显示文字预先挑选分割位置，保留数学表达式和英文词的完整性。
const breaks=[
  '引导个人或群体有效参与','转成有意义的产品特征','或配置管理数据库','放到这名安装员',
  '分别来自论证方','及其他不确定性','《信息技术 云计算','或较早阶段已指定人员',
  '按 0.8 效率完成','识别关联需求和范围影响','与 9 人的供给','＝86＋24－30'
];
function wrap(s){
  const custom=breaks.find(t=>s.includes(t)&&s.indexOf(t)>0);
  return custom&&visible(s)>27.2?split(s,custom).flatMap(wrap):cues(s)
}
function option(s){
  if(visible(s)<=12.5)return [s];
  return split(s)
}
function verify(conclusion){
  // 为相同题目的两个误选提供同一条最终核验。完整的题解仍保留在课堂题下。
  assert(conclusion&&/[。！？]$/.test(conclusion)&&visible(conclusion)<=55,conclusion);
  return conclusion
}
function clip({key,id,stage,q,pick,text,issue,title,clue,decision,rule,conclusion,takeaway,drawing,ordinal}){
  const letter='ABC'[pick],ok='ABC'[q.answer],choice=display(q.options[pick]);
  const lines=option(choice);
  assert(lines.length<=2&&lines.every(t=>visible(t)<=14.6)&&clean(lines.join(''))===clean(choice),choice);
  const rows=[
    ['警误选 '+letter,'误区 · '+issue,title,['picked',letter,...lines]],
    [clue,'查证 · '+clue.slice(1),rule,drawing],
    [decision,'应选 '+ok+' · '+decision.slice(1),q.options[q.answer]]
  ];
  const spoken=[...feedback(text),verify(conclusion)];
  const subs=[];let frame=0;
  const steps=rows.map(([mark,heading,reason,diagram],i)=>{
    const action=tag[mark[0]],label=mark.slice(1),at=second(frame),cause=display(reason);
    assert(actions.has(action)&&label&&visible(label)<=7.1&&visible(cause)<=27.6&&visible(heading)<17,key+' '+JSON.stringify(rows[i]));
    const s=display(spoken[i]),parts=wrap(s);
    assert.equal(clean(parts.join('')),clean(s));
    for(const [j,line]of parts.entries()){
      const math=/[=÷×−+≥]|[A-Za-z]{4}|\d.*\d/.test(line);
      const span=(j?.75:1.48)+visible(line)/(math?3.73:4.22);
      const hold=Math.ceil(fps*Math.max(j?2.9:i===1?5.9:5.25,span));
      const first=!j?i?5:0:1,last=j===parts.length-1?5:1;
      subs.push([second(frame+first),second(frame+hold-last),line]);frame+=hold
    }
    return {at,action,label,title:heading,cause,...(diagram?{drawing:diagram}:{})}
  });
  const recap=second(frame);
  frame+=Math.ceil(fps*Math.max(5.7,1.55+visible(takeaway)/4.1));
  const duration=second(frame);
  const node={code:q.key+'.'+key[0]+'fix'+(pick+1),at:0,station:1+ordinal%5,title,takeaway,relation:'flow',steps,panels:[],recap,outro:duration};
  const film={id,title,stage,palette:(stage-1)%4,duration,question:q.question,summary:{at:duration},nodes:[node],subs};
  return {text,frames:frame,film}
}
function build(){
  const notes=sources('mistakes',5),plans=sources('repair',6),rules=sources('challenge',2);
  const extras={m:load('concepts','RouteConcepts'),c:load('cases','RouteCases'),p:load('page-stories','RoutePages')};
  const data={};let ordinal=0;
  for(const [key,id,stage,q]of questions()){
    assert(notes.has(key)&&plans.has(key)&&rules.has(key),key);
    const {options,answer,question}=q;
    assert.equal(options.length,3);assert.equal(new Set(options).size,3);
    const [related,w1,t1,w2,t2]=notes.get(key);
    if(related!=='-'){
      const r=extras[related[0]]?.[+related.slice(1)-1];
      assert(r&&r.film.id===id&&+r.key===+related.slice(1),key+' '+related)
    }
    const [title,issues,clue,decision,takeaway,diagram]=plans.get(key),[rule,conclusion]=rules.get(key);
    const [first,second,...rest]=issues.split(' ');
    assert(first&&second&&first!==second&&!rest.length&&w1!==w2&&t1!==t2,key);
    assert(visible(title)<=18&&visible(takeaway)<=27.6,key);
    const drawing=prop(diagram);
    const hints=options.map((value,pick)=>{
      if(pick===answer)return null;
      const [text,issue]=value===w1?[t1,first]:value===w2?[t2,second]:[];
      assert(text&&issue,key+' 的错项已改变，请重新核对 '+value);
      return clip({key,id,stage,q,pick,text,issue,title,clue,decision,rule,conclusion,takeaway,drawing,ordinal})
    });
    data[key]={id,code:q.key,question,options,answer,related,hints};
    ordinal++
  }
  return data
}
function compile(check=false){
  const data=build(),raw='window.RouteMistakes='+JSON.stringify(data)+';\n';
  if(check)assert(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')===raw,'请运行 node tools/route/mistakes.cjs 更新讲解');
  else fs.writeFileSync(target,raw);
  return data
}
function summary(data){
  const all=Object.values(data).flatMap(q=>q.hints.filter(Boolean));
  const sum=fn=>all.reduce((n,r)=>n+fn(r),0);
  return {questions:Object.keys(data).length,choices:all.length,steps:sum(r=>r.film.nodes[0].steps.length),cues:sum(r=>r.film.subs.length),
    frames:sum(r=>r.frames),seconds:sum(r=>r.frames)/fps,shortest:Math.min(...all.map(r=>r.frames))/fps,longest:Math.max(...all.map(r=>r.frames))/fps}
}
module.exports={display,questions,build,clip,compile,summary,methods,target,feedback,verify,prop};
if(require.main===module)console.log(summary(compile(process.argv.includes('--check'))));
