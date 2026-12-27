'use strict';
const sectionTopics={
 'sa10_6':'sa10a','sa10_7':'sa10b','sa10_8':'sa10b','sa11_2':'sa11a','sa11_4':'sa10a','sa11_5':'sa11b','sa11_7':'sa11e','sa11_8':'sa11e',
 'sa5_4':'sa11c','sa7_7':'sa11d','arch6_4':'arch6b'
};
const allSections=Object.entries(sectionTexts).flatMap(([k,rows])=>{
 let numbers={};
 return rows.trim().split('\n').map((line,index)=>{
  const [n,s,answer]=line.split('|'),chapter=+n,j=numbers[n]||0,b=books[k].find(x=>x.n===chapter);
  numbers[n]=j+1;
  const unit=n+'_'+(j+1),code=n+'.'+(j+1),id=k+'sec'+unit,lesson=k+n;
  const topic=k==='pm'&&n==='18'?'pm'+letterPages[j]:sectionTopics[k+unit];
  const part=b.sections[j];
  return {id,track:k,chapter,index,part,page:b.pages[j],lesson,topic,bookPart:b.name,code,title:code+'　'+part,check:true,prompt:s.slice(1),isTrue:s[0]==='+',answer}
 })
});
const sectionList=(k=track)=>allSections.filter(o=>o.track===k);
const sectionLabel=v=>v?'正确':'错误';
const sectionResult=o=>db.results[o.id];
const sectionState=o=>sectionResult(o)?.miss?'miss':sectionResult(o)?'hit':'new';
function checkLabel(o){return {miss:'待巩固',hit:'已答对',new:'未练习'}[sectionState(o)]}
function checkFromLesson(l){
 const a=sectionList(l.track).filter(x=>l.id===x.lesson||l.id===x.topic);
 if(!a.length)return '';
 const q=a.find(x=>!sectionResult(x))||a.find(x=>sectionResult(x).miss)||a[0];
 return href('check/'+q.id,`<div class="rowmain"><b>${l.special?'关联辨析':'小节辨析'} · ${q.title}</b><div class="details"><span>第 ${q.page} 页</span>${a.length>1?`<span>已练 ${a.filter(sectionResult).length} / ${a.length} 节</span>`:'<span>'+q.bookPart+'</span>'}</div></div>${tag(sectionState(q)==='miss'?'重练':'做判断题','blue')}`,'lessonLine')
}
function checkMD(k=track){
 const a=sectionList(k),t=trackInfo[k],url='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'+k+'/';
 const header=`# ${t.name} · 小节辨析\n\n《${t.book}》第 ${t.edition} 版 · ${books[k].length} 章 · ${a.length} 道原创判断题\n\n每个教材二级小节一题。页码为纸书小节起始页。先独立判断正误，并圈出决定结论的词，再查第二部分。题型用于自测，不代表考试题型。\n\n[在线练习](${url}check) · [课程讲义](${url}courses)\n\n`;
 const group=answers=>books[k].map(b=>{
  const head='### 第 '+b.n+' 章　'+b.name+'\n\n';
  const rows=a.filter(x=>x.chapter===b.n).map(o=>answers?`**${o.code}　${sectionLabel(o.isTrue)}**　${o.answer} [复习讲义](${url}notes/${o.topic||o.lesson})`:`**[${o.title}](${url}check/${o.id})**　教材第 ${o.page} 页\n\n${o.prompt}　□ 正确　□ 错误`).join('\n\n');
  return head+rows
 }).join('\n\n');
 return header+'## 一　先作答\n\n'+group(false)+'\n\n## 二　核对与订正\n\n'+group(true)+'\n'
}
actions.downloadChecks=()=>download(info.name+'-小节辨析.md',checkMD(),'text/markdown;charset=utf-8');
actions.checkClear=()=>{state.checkFilter='all';state.sectionSearch='';render(false)};
function checkGrid(){
 const a=sectionList(),q=state.sectionSearch||'',mode=state.checkFilter||'all';
 const visible=a.filter(o=>(mode==='all'||sectionState(o)===mode)&&match([o.title,o.bookPart,o.prompt,o.answer,'第 '+o.page+' 页'].join(' '),q));
 if(!visible.length)return empty('当前条件下没有匹配的小节。','<button class="btn" data-act="checkClear">显示全部小节</button>','book-open');
 return `<div class="unitGrid">${books[track].flatMap(b=>{
  const inBook=a.filter(x=>x.chapter===b.n),rows=visible.filter(x=>x.chapter===b.n);if(!rows.length)return [];
  return `<section class="panel unitChapter"><div class="row between"><small>第 ${pad(b.n)} 章</small><small>已练 ${inBook.filter(sectionResult).length} / ${inBook.length}</small></div><h2>${b.name}</h2>${rows.map(x=>unitLink(x)).join('')}</section>`
 }).join('')}</div>`
}
function unitLink(x,active=false){
 const status=sectionState(x);
 return href('check/'+x.id,`<span class="unitNo">${x.code}</span><span>${x.part}</span><span class="unitIcon" title="${checkLabel(x)}" aria-label="${checkLabel(x)}">${I(status==='miss'?'rotate-ccw':status==='hit'?'circle-check':'circle',16)}</span>`,'unitJump unit-'+status+(active?' selected':''),active?'aria-current="page"':'')
}
function checkIndex(){
 const a=sectionList(),fresh=a.filter(x=>!sectionResult(x)),miss=a.filter(x=>sectionResult(x)?.miss),hit=a.length-fresh.length-miss.length;
 const next=fresh[0]||miss[0]||a[0];
 return crumb('test','综合自测')+heading('小节辨析',`${books[track].length} 章 · ${a.length} 道原创判断题。每节一题，按教材顺序自测。`,`<button class="btn" data-act="downloadChecks">${I('file-down',17)} 导出题目与解析</button>`)+
 `<section class="panel checkProgress"><div><div class="row between"><h2>已练 ${a.length-fresh.length} / ${a.length} 节</h2><small>答对 ${hit} 节</small></div>${meter(a.length-fresh.length,a.length)}<small>按最近一次作答统计，判断题只用于辨析概念。</small></div>
 <div class="buttons">${miss.length?href('check/'+miss[0].id, I('rotate-ccw',15)+' 重练 '+miss.length+' 题','btn'):''}${href('check/'+next.id,(fresh.length===a.length?'从头开始':fresh.length?'继续练习':miss.length?'复习薄弱项':'重温全书')+' '+I('chevron-right',15),'btn primary')}</div></section>
 <div class="filterBar">${tabs([['all','全部'],['new','未练习 '+fresh.length],['miss','待巩固 '+miss.length],['hit','已答对 '+hit]],state.checkFilter||'all','checkFilter')}${queryBox('sectionSearch','搜索小节、题目或解析')}</div>
 <div id="filtered">${checkGrid()}</div>`
}
function currentCheck(){return sectionList().find(x=>x.id===params[0])}
function checkPractice(o){
 const a=sectionList(),same=a.filter(x=>x.chapter===o.chapter),res=sectionResult(o);
 const reviewed=state.revealedUnit===o.id&&res,hit=reviewed&&!res.miss;
 const next=a[o.index+1],prev=a[o.index-1],miss=a.find(x=>x.id!==o.id&&sectionResult(x)?.miss);
 const chosen=res?.miss?!o.isTrue:o.isTrue;
 return crumb('check','小节辨析')+heading(o.title,`第 ${o.chapter} 章 · ${o.bookPart}　/　教材第 ${o.page} 页起`,heart(o.id))+(track==='pm'?pmBridge(o.chapter,o.code):'')+
 `<div class="reader checkRoom"><div class="stack">
 <section class="panel unitQuestion"><div class="row between">${tag('原创判断题','blue')}<small>${pad(o.index+1)} / ${a.length}</small></div>
 <h2>${esc(o.prompt)}</h2>
 <div class="unitChoices">${[true,false].map(b=>`<button class="btn ${reviewed&&b===chosen?'picked':''}" data-act="judgeUnit" data-id="${Number(b)}" ${reviewed?'disabled':''}>${I(b?'check':'x',18)} ${sectionLabel(b)}${reviewed&&b===chosen?'　· 我的选择':''}</button>`).join('')}</div>
 ${reviewed?`<div class="unitAnswer" tabindex="-1" role="status"><div class="row between"><strong>${I(hit?'circle-check':'rotate-ccw',17)} ${hit?'答对了':'再看一遍'}　·　结论为「${sectionLabel(o.isTrue)}」</strong><button data-act="redoUnit" class="minor">重新作答</button></div><p>${esc(o.answer)}</p>${pmReview(o)}<div class="buttons">${href('notes/'+o.lesson,I('book-open',16)+' 复习本章','link')}${o.topic?href('notes/'+o.topic,findLesson(o.topic).name+' '+I('chevron-right',14),'link'):''}</div></div>`:`<div class="row between unitHint"><small>先找出影响判断的关键词，再选正误。</small>${res?'<button class="link" data-act="seeUnit">查看上次解析</button>':''}</div>`}
 <div class="row between unitNav">${prev?href('check/'+prev.id,I('chevron-left',15)+' 上一题','minor'):href('check','全部小节','minor')}
 <div class="buttons">${miss?href('check/'+miss.id,'下一道待巩固','btn flat'):''}${next?href('check/'+next.id,(o.chapter===next.chapter?'下一题':'下一章')+I('chevron-right',15),reviewed?'btn primary':'btn'):href('check','查看全书进度','btn primary')}</div></div></section>
 <section class="panel">${noteEditor(o.id,'哪一个条件改变时，题目的结论也会改变？')}</section></div>
 <section class="panel sideBox unitAside"><div class="row between"><h3>本章小节</h3><small>已练 ${same.filter(sectionResult).length} / ${same.length}</small></div>${meter(same.filter(sectionResult).length,same.length)}${same.map(x=>unitLink(x,x===o)).join('')}<hr>${href('notes/'+o.lesson,I('book-open',16)+' 返回章节讲义','link')}</section></div>`
}
views.check=()=>currentCheck()?checkPractice(currentCheck()):checkIndex();
actions.seeUnit=()=>{const o=currentCheck();if(!o||!sectionResult(o))return;state.revealedUnit=o.id;render(false);$('.unitAnswer')?.focus({preventScroll:true})};
actions.judgeUnit=id=>{
 const o=currentCheck();if(!o||state.revealedUnit===o.id||!['1','0'].includes(id))return;
 const value=id==='1';results(o.id,value===o.isTrue,sectionLabel(value));tick('unit',o.id);actions.seeUnit()
};
actions.redoUnit=()=>{state.revealedUnit='';render(false);$('[data-act=judgeUnit]')?.focus({preventScroll:true})};
