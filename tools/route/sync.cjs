'use strict';
// 每个例子按真实的分句入场。清单在语义相关的瞬间高亮，概念可以重复或乱序提及。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const timing=Object.fromEntries(fs.readFileSync(path.join(__dirname,'beats.txt'),'utf8')
  .trim().split(/\r?\n/).filter(s=>s&&!s.startsWith('#')).map(s=>s.split(/\s+/)));
assert.equal(Object.keys(timing).length,350+144+147);
const r=n=>Math.round(1000*n)/1000;
const english={
 'p26.1.1':[
  ['We delivered a queue system.','交付排队系统'],
  ['Customers now book online.','顾客开始线上预约'],
  ['Wait times fell by half.','等待时间缩短一半']
 ],
 'p26.1.2':[
  ['We submitted a change request.','提交了变更请求'],
  ['The board approved it.','委员会已经批准'],
  ['We implemented the change.','执行了获批的变更']
 ],
 'p26.2.1':[
  ['Applications increased by 10%.','100 × 1.10 = 110'],
  ['Applications increased to 120.','最终数量为 120'],
  ['The rate rose from 80% to 90%.','上升 10 个百分点']
 ],
 'p26.2.2':[
  ['We must check. We should check.','必须复核　建议复核'],
  ['It may cause a delay.','有可能导致延期'],
  ['Lower cost does not necessarily','mean greater efficiency.']
 ]
};
const alternateLabels={
 'p6.4.1.0':[
    ['系统思维','查清下游影响'],
    ['展现领导力','组织各方权衡'],
    ['按情境裁剪','保留必要验证'],
    ['内建质量','及早防止缺陷']
 ]
};
function figureMarks(card,lines,at){
  const hits=[];
  // Only highlight matching labels. A short commentary often discusses one part of a longer figure.
  for(const [lo,hi,line] of lines){
    const matches=card.items.flatMap((s,i)=>{
      const parts=s.split('='),start=parts[0].replace(/\s+/g,'');
      const variants=[start,...parts.slice(1)].filter(q=>q.length>=2&&!/^\d+$/.test(q));
      let pos=Infinity;
      for(const q of variants){const index=line.indexOf(q);if(index>=0)pos=Math.min(pos,index)}
      return Number.isFinite(pos)?[[pos,i,start.length]]:[]
    }).sort((x,y)=>x[0]-y[0]||y[2]-x[2]);
    let last=-1;
    for(const [pos,i,n]of matches){
      if(pos<last)continue;
      const t=at+lo+Math.max(0,pos/line.length*(hi-lo)-.47);
      if(!hits.length||t-hits.at(-1)[0]>.82)hits.push([r(t),i]);
      last=pos+n;
    }
  }
  if(hits.length)hits[0][0]=at;
  return hits
}
function synchronize(card,piece,at,end){
  const lines=piece.lines;
  const spec=timing[card.key];
  const count=card.items.length;
  if(card.kind==='point'||card.kind==='example'){
    const selected=spec==='-'?[0]:Array.from(spec,Number);
    card.beats=selected.map(i=>r(at+lines[i][0]));
    if(spec==='-')card.beats.push(r(at+(lines[0][1]-lines[0][0])*.5));
    assert(card.beats.length===count&&card.beats.every((t,i)=>!i||t>card.beats[i-1]),card.key);
    if(english[card.key])card.reading=english[card.key];
    if(alternateLabels[card.key])card.explain=alternateLabels[card.key];
    if(card.key==='p6.4.1.0'){
      // The speaker gives a holistic example. Four actions stay visible together, without pointing to a mismatched principle.
      card.together=true;
    }
  }else if(card.kind==='itto'){
    const parts=spec.match(/\[[0-9]+\]|[0-9_]/g);
    assert.equal(parts.length,lines.length,card.key);
    const beats=[];
    for(let i=0;i<lines.length;i++){
      const [a,b,txt]=lines[i],grp=parts[i].replace(/[\[\]]/g,'');
      const pauses=[];
      for(let j=1;j<txt.length-1;j++)if('，、。'.includes(txt[j]))pauses.push((j+1)/txt.length);
      Array.from(grp).forEach((ch,k)=>{
        let f=k/grp.length;
        if(k&&pauses.length) {
          const near=pauses.reduce((x,y)=>Math.abs(x-f)<Math.abs(y-f)?x:y);
          if(Math.abs(f-near)<.34/grp.length)f=near;
        }
        const id=ch==='_'?-1:+ch;
        assert(id>=-1&&id<count,card.key);
        if(beats.at(-1)?.[1]!==id)beats.push([r(at+a+f*(b-a)),id])
      })
    }
    card.focus=beats.concat([[r(Math.min(end-.18,at+piece.b-piece.a+.16)),-1]]);
  }else if(card.kind==='figure'){
    const highlights=figureMarks(card,lines,at);
    if(highlights.length)card.focus=highlights.concat([[r(at+piece.b-piece.a+.08),-1]]);
  }
}
module.exports={synchronize,english};
