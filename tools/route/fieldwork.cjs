'use strict';
// 与正课同用小约和校园街景。每一幕保留决定、证据、三步动画和条件改变后的追问。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out,actions,glyphs}=require('./story.cjs');
const source=path.join(__dirname,'fieldwork.txt'),target=path.join(out,'fieldwork-data.js');
const load=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.js'),'utf8').replace(/^[^=]+=/,'').trim().replace(/;$/,''));
const seconds=frame=>frame/24;
const length=(s,base)=>Math.ceil(Math.max(base,1.18+glyphs(s)/(/\d/.test(s)?3.8:4.05))*24);
function columns(s,n){
  const a=s.split('|');
  assert(a.length===n&&a.every(v=>v&&v.trim()===v&&!/[<>;]/.test(v)),s);
  return a
}
function quiz(line){
  assert(line.startsWith('?'));
  const [question,a,b,c,letter]=columns(line.slice(1),5);
  const pairs=[a,b,c].map(o=>o.split('~'));
  assert(pairs.every(r=>r.length===2&&r.every(Boolean)));
  const options=pairs.map(r=>r[0]),feedback=pairs.map(r=>r[1]),answer='ABC'.indexOf(letter);
  assert(letter.length===1&&answer!==-1&&new Set(options).size===3&&new Set(feedback).size===3);
  return {question,options,answer,feedback}
}
function build(){
  const index=load('index-data');
  const groups=[],rows=[];
  const text=fs.readFileSync(source,'utf8').replace(/^#.*$/gm,'').trim();
  for(const block of text.split(/^@/m).filter(Boolean)){
    const [header,...lines]=block.trim().split(/\r?\n/);
    const [name,task]=columns(header,2);
    const group=groups.push({name,task});
    assert.equal(lines.length,28,name);
    for(let i=0;i<4;i++){
      const [scene,q1,q2,a,b,c,extra]=lines.slice(i*7,i*7+7);
      const [code,title,takeaway,question,brief]=columns(scene,5);
      const u=index.units[code];
      assert(u?.kind==='book'&&glyphs(title)<=17&&glyphs(question)<=26&&glyphs(takeaway)<=29,scene);
      const quizzes=[quiz(q1),quiz(q2)];
      assert(extra.startsWith('+'));
      const [ask,answer]=columns(extra.slice(1),2);
      const id=String(rows.length+1).padStart(2,'0'),subs=[],intro=length(question,4.3);
      let frame=intro;
      const steps=[a,b,c].map((line,i)=>{
        const [action,label,head,cause,body]=columns(line,5);
        assert(actions.has(action)&&glyphs(label)<=8&&glyphs(head)<=17&&glyphs(cause)<=28,line);
        const at=seconds(frame),words=body.split('~');
        assert.equal(words.length,2);
        for(const [j,p] of words.entries()){
          assert(4<=glyphs(p)&&glyphs(p)<=28,line);
          const duration=length(p,4.1);
          subs.push([seconds(frame+(j?1:5)),seconds(frame+duration-(j?6:1)),p]);
          frame+=duration
        }
        return {at,title:head,action,label,cause}
      });
      const recap=seconds(frame);
      frame+=length(takeaway,6);
      const duration=seconds(frame);
      const relation=({5:'compare',6:'join',7:'fork',16:'compare',23:'cycle'})[+id]||'flow';
      const node={code:'bus.'+id,at:seconds(intro),station:1+(+id%5),steps,relation,title,takeaway,recap,outro:duration,panels:[]};
      const film={id,title,question,stage:group,palette:(group-1)%4,subs,nodes:[node],duration,summary:{at:duration}};
      rows.push({id,group,code,chapter:u.chapter,brief,quizzes,ask,answer,film,frames:frame})
    }
  }
  assert.equal(groups.length,6);assert.equal(rows.length,24);
  assert.deepEqual(rows.map(r=>r.chapter).sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1));
  const questions=rows.flatMap(r=>r.quizzes);
  assert.equal(new Set(questions.map(q=>q.question)).size,48);
  assert.deepEqual([0,1,2].map(k=>questions.filter(q=>q.answer===k).length),[16,16,16]);
  return {groups,rows}
}
function compile(check=false){
  const data=build(),script='window.RouteFieldCourse='+JSON.stringify(data)+';\n';
  if(check)assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),script,'请更新 fieldwork-data.js');
  else fs.writeFileSync(target,script);
  return data
}
module.exports={build,compile};
if(require.main===module){
  const {rows}=compile(process.argv.includes('--check'));
  const f=rows.reduce((n,r)=>n+r.frames,0);
  console.log('周末书车 · 24 章、48 个判断、24 个追问、72 个动作。'+f+' 帧，'+(f/24).toFixed(3)+' 秒。')
}
