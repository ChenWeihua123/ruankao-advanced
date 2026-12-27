'use strict';
function closeGroup(k=track){return closeReads.filter(item=>item.track===k).slice().sort((a,b)=>b.q.year-a.q.year)}
const readPrompts=['读出限定条件','拆成得分点','用反例或结果复查'];
function readingMD(k=track){
 let list=closeGroup(k);
 return '# '+trackInfo[k].name+' · 五年案例审题\n\n题意根据所列公开资料转述。判断题、设定、数字与示范落笔均为原创训练内容。每题先圈条件，再判断，最后核对文末答案。\n\n'+list.map(({q,name,ask,options},i)=>`## ${i+1}. ${q.year} 年 · ${name}\n\n[${q.source} · ${q.kind}](${q.url})\n\n${q.summary}\n\n**原创判断题**　${ask}\n\n${options.map((s,j)=>'- '+'ABC'[j]+'. '+s).join('\n')}\n\n我的分点　_________________________\n`).join('\n')+'\n---\n\n# 核对与复盘\n\n'+list.map(({q,name,steps,correct,sample,ref},i)=>`## ${i+1}. ${name} · ${'ABC'[correct]}\n\n${steps.map((s,j)=>'**'+readPrompts[j]+'**　'+s).join('\n\n')}\n\n> ${sample}\n\n**审题提醒**　${q.trap}\n\n回顾《${findLesson(ref).name}》，再做「${q.topic}」考点变式。\n`).join('\n')
}
function readCurrent(){
 const list=closeGroup(),x=list.find(v=>v.id===params[0])||(!params[0]&&list.find(v=>v.id===state.openRead))||list.find(v=>db.qa[v.id]!==v.correct)||list[0];return x
}
views.reading=()=>{
 const list=closeGroup(),x=readCurrent(),a=x.q;
 if(state.openRead!==x.id){state.openRead=x.id;state.readChoice=null}
 const tried=state.readChoice!=null,hit=state.readChoice===x.correct;
 const total=list.filter(r=>db.qa[r.id]===r.correct).length;
 return `${crumb('papers','读卷与审题')}<div class="reader closeReader"><article class="panel article">
 <div class="row between"><div class="row">${tag(a.year+' 年'+a.season,'blue')}${tag(a.kind)}</div>${ext(a.url,a.source+' · 核对出处')}</div>
 <h1>${x.name}</h1><p class="lede">${esc(a.summary)}</p>
 <h2>先做一道审题判断</h2><small>以下问题和示范均为原创。补充条件与数值只用于本练习。</small><p>${x.ask}</p>
 <div class="options">${x.options.map((s,i)=>`<button type="button" data-act="closeAnswer" data-id="${i}" class="opt ${tried?i===x.correct?'good':i===state.readChoice?'bad':'':''}" aria-pressed="${state.readChoice===i}" ${tried?'disabled':''}><span>${'ABC'[i]}</span>${s}</button>`).join('')}</div>
 <div id="readWhy" aria-live="polite">${tried?`<div class="row between"><strong>${hit?'判断正确':'再看限定条件'} · 参考选项 ${'ABC'[x.correct]}</strong><button class="minor" data-act="readAgain">${I('rotate-ccw',15)} 再做一次</button></div>
 ${x.steps.map((s,i)=>`<section><h3>${i+1}. ${readPrompts[i]}</h3><p>${s}</p></section>`).join('')}
 <section class="readModel"><h3>示范落笔</h3><p>${x.sample}</p></section>
 <p class="desc">${esc(a.trap)}</p>
 <div class="buttons footerRow">${href('question/'+a.id+'/reading','练一道同考点变式','btn primary')}${href('reading/'+nextOne(list,x.id).id,'下一年','btn')}</div>`:'<small>选定后展开推理过程与示范落笔。</small>'}</div></article>
 <div class="sticky stack"><section class="panel sideBox"><div class="row between"><h3>五年案例审题</h3><small>通过 ${total} / ${list.length}</small></div>${meter(total,list.length)}
 ${list.map(r=>href('reading/'+r.id,`<span>${r.q.year}　${r.q.topic}</span> ${db.qa[r.id]===r.correct?I('circle-check',16):I('chevron-right',15)}`,'lineLink'+(x===r?' blue':''))).join('')}
 <button class="btn full" data-act="exportRead">${I('download',16)} 下载审题练习</button></section>
 <section class="panel sideBox"><h3>关联讲义</h3>${href('notes/'+x.ref,findLesson(x.ref).name+I('chevron-right',16),'lineLink')}${href('recall/r'+x.ref,'默写核心概念'+I('chevron-right',16),'lineLink')}</section></div></div>`
};
actions.closeAnswer=id=>{
 const x=readCurrent();if(!x.options[+id]||state.readChoice!=null)return;
 state.readChoice=Number(id);db.qa[x.id]=Number(id);save();render(false);$('#readWhy')?.scrollIntoView?.({block:'nearest',behavior:'smooth'})
};
actions.readAgain=()=>{state.readChoice=null;render(false)};
actions.exportRead=()=>download(info.name+'-五年案例审题.md',readingMD());
function readIntro(y='全部年份'){
 const x=closeGroup().find(v=>y==='全部年份'?db.qa[v.id]!==v.correct:v.q.year===+y)||closeGroup()[0];
 return `<div class="panel readIntro"><div><small>五年案例审题　/　${x.q.year} 年</small><b>${x.name}</b></div>${href('reading/'+x.id,'开始拆题 '+I('arrow-right',15),'btn')}</div>`
}
