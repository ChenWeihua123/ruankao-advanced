'use strict';
// 教材中数字密集或容易混淆的部分可在按页推演中单看。进度与原 788 项分开。
// 对、轴、算、链、核、叉、层、并、网、标、序、点、矩、比的参数见 drawing() 与 closeup-art.js。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out,actions,links}=require('./story.cjs');
const {tag,visible,records,fps}=require('./pages.cjs');
const source=path.join(__dirname,'closeups.txt'),target=path.join(out,'closeups-data.js');
const rel={'>':'flow','=':'compare','+':'join','?':'fork','@':'cycle'};
const sizes={对:4,轴:4,算:3,链:4,核:4,叉:5,层:4,并:5,网:5,标:4,序:4,点:4,矩:5,比:4};
const seconds=frame=>frame/fps;
const length=(s,base)=>Math.ceil(Math.max(base,1.25+visible(s)/(/[0-9]/.test(s)?3.75:4.08))*fps);
function cells(line,n,sep='|'){
  const a=line.split(sep);
  assert((!n||a.length===n)&&a.every(v=>v&&v.trim()===v&&!/[<>;；：]/.test(v)),line);
  return a
}
function drawing(s){
  const [type,data]=cells(s,2,':'),n=sizes[type];
  assert(n,s);
  const items=cells(data,n,',');
  const result=items.pop();
  const fits=(t,max)=>assert(visible(t)<=max,t+' · '+s);
  const positive=v=>assert(/^\d+(?:\.\d+)?$/.test(v)&&Number(v)>0,s);
  if(type==='网'){
    const edges=result.split('/');
    assert(edges.every(r=>/^[A-D]{2}$/.test(r)&&r[0]!==r[1])&&new Set(edges).size===edges.length,s);
    items.forEach(t=>fits(t,4))
  }else{
    fits(result,18);
    if(type==='点'){
      const [total,first,second]=items.map(Number);
      assert(items.every(v=>/^\d+$/.test(v))&&total>0&&total<=150&&first>0&&first+second<=total,s)
    }else if('比标对轴'.includes(type)){
      const max=type==='标'?items.pop():null;
      if(max)positive(max);
      for(const cell of items){
        const [a,b]=cells(cell,2,'/');
        fits(a,type==='对'?6:4);
        if(type==='对')fits(b,7);
        else if(type==='轴')fits(b,4);
        else{positive(b);if(max)assert(+b<=+max,s)}
      }
      if(max)items.push(max)
    }else if(type==='叉'){
      fits(items[0],9);items.slice(1).forEach(t=>fits(t,4))
    }else{
      const limit={算:17,层:14,核:12,序:14,矩:7,链:4,并:4}[type];
      items.forEach(t=>fits(t,limit))
    }
  }
  return [type,...items,result]
}
function build(){
  const pages=records(),rows=[],used=new Set();
  const file=fs.readFileSync(source,'utf8').replace(/^#.*$/gm,'').trim();
  const blocks=file.split(/\r?\n\s*\r?\n/);
  for(const block of blocks){
    const lines=block.trim().split(/\r?\n/);
    const [header,...rest]=lines;
    assert.equal(lines.length,5,header);
    const [where,title,question,takeaway,keywords]=header.split('|');
    const relation=rel[where.at(-1)];
    const [pg,unit]=where.slice(0,-1).split('/'),page=Number(pg);
    const terms=cells(keywords,0,'、');
    assert(terms.length>=2&&new Set(terms).size===terms.length,header);
    assert(links.has(relation)&&visible(title)<=16&&visible(question)<=27&&visible(takeaway)<=28,header);
    cells(header.slice(where.length+1),4);
    const matches=pages.filter(r=>r.page===page&&(!unit||unit===r.code));
    assert.equal(matches.length,1,header+' 没有唯一对应的按页推演');
    const {key,id,chapter,origin,code}=matches[0];
    // 每页的首段保留旧网址和旧进度。其余段用同页的小节号区分。
    const prev=rows.at(-1)?.page||0;
    assert(page>=prev&&!used.has(key),header);
    used.add(key);
    const slug=page===prev?page+'-'+code:String(page);
    const follow=rest.pop();
    assert(follow.startsWith('!'),follow);
    const [ask,answer]=cells(follow.slice(1),2);
    const intro=length(question,4.25),subs=[];
    let frames=intro;
    const steps=rest.map(line=>{
      const [heading,lines,picture]=cells(line);
      assert(line.split('|').length===(picture?3:2),line);
      const split=heading.indexOf(' ');
      const action=tag[heading[0]],label=heading.slice(1,split),cause=heading.slice(split+1);
      assert(actions.has(action)&&split>1&&visible(label)<=7&&visible(cause)<=26,line);
      const at=seconds(frames);
      const words=cells(lines,2,'~');
      for(const [i,w]of words.entries()){
        assert(visible(w)>=4&&visible(w)<=28,line);
        const d=length(w,4.2);
        subs.push([seconds(frames+(i?1:5)),seconds(frames+d-(i?6:1)),w]);
        frames+=d
      }
      return {title:label,label,cause,action,at,...(picture?{drawing:drawing(picture)}:{})}
    });
    const recap=seconds(frames);
    frames+=length(takeaway,6.25);
    const duration=seconds(frames);
    const node={code:'close.'+page,station:1+page%5,steps,relation,title,takeaway,at:seconds(intro),recap,outro:duration,panels:[]};
    const film={id,title,question,stage:chapter,palette:(chapter-1)%4,nodes:[node],subs,duration,summary:{at:duration}};
    rows.push({key,slug,page,code,chapter,origin,terms,ask,answer,film,frames})
  }
  assert.equal(used.size,pages.length,'每处按页推演各有一段细看');
  assert.equal(new Set(rows.map(r=>r.chapter)).size,24);
  for(const field of [r=>r.slug,r=>r.film.title,r=>r.film.question,r=>r.ask,r=>r.answer])assert.equal(new Set(rows.map(field)).size,rows.length);
  return rows
}
function compile(check=false){
  const data=build(),script='window.RouteCloseups='+JSON.stringify(data)+';\n';
  if(check)assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),script,'请更新 closeups-data.js');
  else fs.writeFileSync(target,script);
  return data
}
module.exports={build,compile,sizes};
if(require.main===module){
  const rows=compile(process.argv.includes('--check'));
  const frames=rows.reduce((n,r)=>n+r.frames,0),keys=new Set(rows.flatMap(r=>r.terms));
  console.log('细看',rows.length,'段、',rows.length*3,'步、',rows.filter(r=>r.film.nodes[0].steps.some(s=>s.drawing)).length,'段配图、',rows.flatMap(r=>r.film.nodes[0].steps).filter(s=>s.drawing).length,'处特写、',keys.size,'个不同检索词，',frames,'帧，约',Math.round(frames/fps),'秒')
}
