'use strict';
// 每集一个自测。给出有变化的条件，再用三步独立的字幕动画验证结论。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {actions,links,out,local,glyphs}=require('./story.cjs');
const {itinerary}=require('./plan.cjs');
const {films}=itinerary();
const {quizzes}=require('./compile.cjs');
const input=path.join(__dirname,'changes.txt'),target=path.join(out,'transfer.js');
const baseQuestions=quizzes();
function read(){
  const bundle=Object.create(null);
  const blocks=fs.readFileSync(input,'utf8').replace(/^\s*#.*$/gm,'').trim().split(/^@/m).filter(Boolean);
  assert.equal(blocks.length,films.length);
  const spread=[0,0,0];
  for(const [i,b] of blocks.entries()){
    const [header,...beats]=b.trim().split(/\r?\n/),row=header.split('|');
    const [id,question,good,x,y,title,takeaway,relation]=row;
    const f=films[i],exam=baseQuestions[i],key=exam.key;
    assert.equal(id,f.id);assert(row.length===8&&row.every(Boolean)&&links.has(relation),id);
    assert.equal(beats.length,3);assert.notEqual(question,exam.question);
    const answer=(i*7+Math.floor(i/5)*2+Math.floor(i/11)+2)%3;
    const options=i%2?[x,y]:[y,x];options.splice(answer,0,good);spread[answer]++;
    assert.equal(new Set(options).size,3);
    let at=0;
    const subs=[];
    const steps=beats.map(line=>{
      const fields=line.split('|'),[action,name,cause,label,say]=fields;
      assert(fields.length===5&&fields.every(Boolean)&&actions.has(action),line);
      assert(glyphs(cause)<=27&&glyphs(label)<=7&&glyphs(say)<=29,line);
      const t=at,span=Math.round(Math.max(5.6,1.25+glyphs(say)/3.85)*10)/10;
      at=+(at+span).toFixed(2);
      subs.push([+(t+.25).toFixed(2),+(at-.25).toFixed(2),say]);
      return {at:t,action,title:name,cause,label}
    });
    const duration=+(at+5.7).toFixed(2);
    const node={code:key+'.v'+id,at:0,station:1+i%3,title,takeaway,relation,recap:at,outro:duration,steps,panels:[]};
    const film={id,title,stage:f.stage,palette:(f.stage-1)%4,nodes:[node],summary:{at:duration},duration,subs};
    bundle[id]={key,question,options,answer,why:takeaway+'。',film};
  }
  assert(Math.min(...spread)>=20,'答案分布异常 '+spread);
  return bundle
}
function compile(check=false) {
  const data=read(),raw='window.RouteTransfer='+JSON.stringify(data)+';\n';
  if(check)assert.equal(fs.readFileSync(target,'utf8'),raw,'请重新执行 transfer.cjs');
  else fs.writeFileSync(target,raw);
  return data
}
function validate(data){
  const {painter}=require('../../web/route/movie.js');
  const pen=painter(null);
  let min=50,least=[],tested=0,secs=0;
  for(const {film} of Object.values(data)){
    const n=film.nodes[0];
    const times=film.subs.flatMap(([a,b])=>[a-.25,a,(a+b)/2,b,b+.15]).concat([n.recap+.4,n.recap+1,n.recap+3.1,film.duration-.02]);
    for(const t of times){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!svg.includes('M-150 0 H1580'),'变式末尾不翻页 '+film.id);
      assert(!/undefined|Infinity|NaN|object Object|null/.test(svg),film.id+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      for(const [,size,str]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        if(+size<min){min=+size;least=[film.id,t,str]}
      }
      tested++
    }
    secs+=film.duration
  }
  assert(min>=19.9,'变式动画字号过小 '+min+' '+least);
  console.log(Object.keys(data).length,'道变式题，'+Math.round(secs)+' 秒，'+tested+' 帧，最小字号 '+min);
  return secs
}
module.exports={compile,target,validate,read};
if(require.main===module)validate(compile(process.argv.includes('--check')));
