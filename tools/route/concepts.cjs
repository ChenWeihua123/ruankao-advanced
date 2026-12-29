'use strict';
// 术语辨析由独立场景串成。第一帧提出问题，最后一镜回到真实的流程或对照关系。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {actions,links,out,local}=require('./story.cjs');
const {films}=require('./plan.cjs').itinerary();
const fps=24,seconds=n=>n/fps;
const source=path.join(__dirname,'concepts.txt'),target=path.join(out,'concepts.js');
const readGlossary=()=>{
  const src=fs.readFileSync(path.join(out,'terms.js'),'utf8').trim();
  assert(src.startsWith('window.RouteGlossary=')&&src.endsWith(';'));
  return JSON.parse(src.slice(src.indexOf('=')+1,-1))
};
const width=s=>[...s].reduce((a,c)=>a+(c===' '?.26:/[a-z0-9A-Z:/.*%-]/.test(c)?.59:1),0);
const ftime=(min,fixed,text,rate)=>Math.ceil(fps*Math.max(min,fixed+width(text)/rate));
function read(){
  const terms=readGlossary(),seen=new Set(),titles=new Set(),chapters=new Set(),rows=[];
  const sourceText=fs.readFileSync(source,'utf8').replace(/^\s*#.*$/gm,'').trim();
  const parts=sourceText.split(/^@/m).filter(Boolean);
  let last=1;
  for(const [rank,part] of parts.entries()){
    const [h,...beats]=part.trim().split(/\r?\n/);
    const fields=h.split('|'),[id,relation,title,takeaway]=fields;
    const f=films[+id-1];
    assert(fields.length===4&&fields.every(Boolean)&&links.has(relation)&&f?.id===id,h);
    assert(+id===last||+id===last+1,h);last=+id;chapters.add(id);
    assert(!titles.has(title)&&width(title)<=20&&width(takeaway)<=27,h);titles.add(title);
    assert(beats.length>=2&&beats.length<=5&&(!['fork','join'].includes(relation)||beats.length>=3),h);
    const key=String(rank+1).padStart(3,'0'),subs=[],refs=[];
    const intro=ftime(3.1,1,title,4.6);
    let frame=intro;
    const steps=beats.map(line=>{
      const row=line.split('|'),[number,action,label,text,reason]=row;
      const term=number.startsWith('+')?null:terms[Number(number)-1];
      assert([4,5].includes(row.length)&&row.every(Boolean)&&actions.has(action)&&width(label)<=7,line);
      if(term){
        assert.equal(String(term.id),number);assert(!seen.has(number)&&f.codes.includes(term.c),line);
        seen.add(number);refs.push(term.id)
      }else assert(number.startsWith('+')&&number.length>1&&reason,line);
      const title=term?.name||number.slice(1),cause=reason||term.title;
      assert(width(cause)<=27&&width(title)<=18&&cause!==title,line);
      const begin=frame,at=seconds(begin);
      const say=text.split('~');
      for(const [i,s]of say.entries()){
        assert(s&&width(s)>=4&&width(s)<=29&&!/[<>;]/.test(s),line);
        // 术语和例子同时出现，首句多留半秒。算式和缩写另给读数时间。
        const slow=/\d.*[=÷×−+/]|[=÷×−+/].*\d|[A-Za-z]{6}/.test(s);
        const n=ftime(i?4.5:5.8,i?.85:1.58,s,slow?3.6:4.12);
        subs.push([seconds(frame+(i?1:5)),seconds(frame+n-(i===say.length-1?5:1)),s]);
        frame+=n
      }
      return {at,action,label,title,cause,term:term?.id||null}
    });
    assert(refs.length>0);
    const recap=seconds(frame);frame+=ftime(6,1.6,takeaway,4.2);
    const duration=seconds(frame);
    const node={code:terms[refs[0]-1].c+'.b'+key,at:seconds(intro),station:1+rank%5,title,takeaway,
      relation,recap,outro:duration,steps,panels:[]};
    const question='概念辨析 · '+f.title;
    assert(width(question)<30,question);
    const film={id,title,question,stage:f.stage,palette:(f.stage-1)%4,nodes:[node],summary:{at:duration},duration,subs};
    rows.push({key,refs,frames:frame,film})
  }
  assert.equal(seen.size,terms.length);assert.equal(chapters.size,films.length);
  return rows
}
function compile(check=false){
  const rows=read(),raw='window.RouteConcepts='+JSON.stringify(rows)+';'+String.fromCharCode(10);
  if(check)assert(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')===raw,'请重新执行 concepts.cjs');
  else fs.writeFileSync(target,raw);
  return rows
}
function validate(rows){
  const {painter}=require('../../web/route/movie.js');
  const art=require('../../web/route/lens-art.js');
  const pen=painter(null,null,false,art);
  let smallest={size:99},sampled=0,frames=0,steps=0,custom=0;
  const points=new Set(),pairs=new Map();
  for(const {key,film,frames:total}of rows){
    const n=film.nodes[0],times=new Set([0,.65,n.at-.2,n.recap-.25,n.recap+.1,n.recap+1,n.recap+4,film.duration-.04]);
    for(const step of n.steps)for(const d of [-.67,-.23,0,.26,.68,1.38,3.29])times.add(step.at+d);
    for(const [a,b]of film.subs)for(const t of [a-.02,a+.05,(a+b)/2,b-.01,b+.02])times.add(t);
    frames+=total;steps+=n.steps.length;
    for(const t of [...times].sort((a,b)=>a-b)){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/NaN|undefined|Infinity|object Object|data-layer="turn"/.test(svg),key+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),key);
      if(t>n.recap+3)assert(svg.includes('data-layer="paths"'),key);
      if(svg.includes('data-layer="concept-object"'))custom++;
      for(const [,size,str]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of str)if(c>' ')points.add(c);
        if(+size<smallest.size)smallest={key,t,size:+size,str};
        if(!pairs.has(str)||+size<pairs.get(str)[0])pairs.set(str,[+size,key,t])
      }
      sampled++
    }
  }
  fs.mkdirSync(local,{recursive:true});
  const small=[...pairs].map(([s,[size,key,t]])=>({key,t,size,s})).sort((a,b)=>a.size-b.size).slice(0,80);
  const report={groups:rows.length,terms:rows.flatMap(r=>r.refs).length,steps,sampled,frames,custom,smallest,seconds:frames/fps};
  fs.writeFileSync(path.join(local,'qa-concepts.json'),JSON.stringify({...report,characters:[...points].sort().join(''),small}));
  console.log(JSON.stringify(report));
  assert(smallest.size>=19.9,JSON.stringify(smallest));
  return report
}
module.exports={read,compile,validate,fps,source,target,readGlossary};
if(require.main===module){
  const rows=compile(process.argv.includes('--check'));
  if(!process.argv.includes('--data'))validate(rows)
}
