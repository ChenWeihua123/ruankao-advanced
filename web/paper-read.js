'use strict';
function paperTable(a){
 if(!a)return '';
 return [a[0],a[0].map(()=>'---'),...a.slice(1)].map(row=>'| '+row.join(' | ')+' |').join('\n')+'\n\n'
}
const paperTree=s=>'  '.repeat(s.split(' ')[0].split('.').length-1)+s;
function paperReadingMD(k=track,annotations=true){
 const p=modelPapers[k];
 return '# '+p.title+'\n\n> **教学范文 · 虚构项目**　'+p.task+'\n\n## 摘要练习\n\n'+p.abstract+'\n\n## 正文\n\n'+p.parts.map((part,i)=>'### '+part.label+'\n\n'+part.paragraphs.map(a=>{
  if(typeof a==='string')return a+'\n\n';
  return '**'+a.name+'**\n\n'+(a.tree||a.code?'~~~text\n'+(a.code||a.tree.map(paperTree).join('\n'))+'\n~~~\n\n':'')+paperTable(a.rows)+(a.note?a.note+'\n\n':'')
 }).join('')+(annotations?'> **本节批注**　'+part.note+'\n\n':'')).join('')+'---\n\n请按实际题面确定格式与字数。使用本人可核实、已脱敏的项目经历。\n'
}
function exampleBlock(a){
 if(typeof a==='string')return `<p>${esc(a)}</p>`;
 const tree=a.tree?.map(s=>{
  const [n,...t]=s.split(' ');
  return `<li style="--level:${n.split('.').length-1}"><b>${n}</b>${esc(t.join(' '))}</li>`
 }).join('');
 return `<figure class="learnFig"><strong>${esc(a.name)}</strong>${tree?`<div class="scrollTable"><ul class="readingTree">${tree}</ul></div>`:''}${a.code?studyDiagram('tradeEssay'):''}${a.rows?tableView(a.rows):''}${a.note?`<figcaption>${esc(a.note)}</figcaption>`:''}</figure>`
}
function samplePage(){
 const p=modelPapers[track],show=state.notesMode!=='hide';
 return `<div class="reader sampleReader ${show?'':'withoutNotes'}">
 <article class="article panel">
 <div class="row between">${tag('虚构项目 · 教学范文','blue')}<button class="minor" data-act="exportModelPaper">${I('download',16)} 导出带批注范文</button></div>
 <h1>${p.title}</h1><div class="desc">${p.task}</div>
 <div class="row between"><small>正文约 ${p.size} 字符 · 不含图表及批注</small><button class="btn small" aria-pressed="${show}" data-act="toggleNotes">${show?'隐藏批注':'显示批注'}</button></div>
 <section><h2>摘要练习</h2><p>${p.abstract}</p>
 <aside class="tip annot"><strong>${I('notebook-pen',16)} 写作提示</strong>摘要可独立读懂，覆盖背景、职责、核心做法和结果。此处单列用于训练概括能力。是否写摘要、具体篇幅与图表格式以当次题面为准。</aside></section>
 ${p.parts.map((x,i)=>`<section><h2 id="sample-${i}">${x.label}</h2>${x.paragraphs.map(exampleBlock).join('')}<aside class="tip annot"><strong>${I('notebook-pen',16)} 本节批注</strong>${x.note}</aside></section>`).join('')}
 <div class="footerRow buttons">${href('compose/'+p.topic,'用自己的项目练写','btn primary')}<button class="btn" data-act="projectFact">我的项目卡</button></div>
 </article>
 <aside class="stack sticky"><section class="panel sideBox"><h3>读这篇范文</h3>
 ${p.parts.map((x,i)=>`<button class="lineLink full" data-act="jumpText" data-id="${i}">${x.label}</button>`).join('')}
 <hr><h3>对照讲义</h3>${p.refs.map(id=>href('notes/'+id,findLesson(id).name,'lineLink')).join('')}
 </section></aside></div>`
}
views.sample=()=>crumb('write','论文工坊')+samplePage();
actions.jumpText=id=>{const e=$('#sample-'+id);if(e){e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:'start'})}};
actions.exportModelPaper=()=>download(info.short+'-范文精读.md',paperReadingMD());
actions.toggleNotes=(id,b)=>{
 const open=$('.sampleReader').classList.toggle('withoutNotes');
 state.notesMode=open?'hide':'show';b.textContent=open?'显示批注':'隐藏批注';b.setAttribute('aria-pressed',!open)
};
