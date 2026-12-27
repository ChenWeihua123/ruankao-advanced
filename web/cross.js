'use strict';
const pathways={
 pm:['三馆预约改造','三座图书馆共用预约与核销服务。把同一组决策从十个知识领域再看一遍，再从八个绩效域检查项目是否产生价值。'],
 arch:['剧院售票平台','热门剧开票、支付与验票依次给系统施加压力。沿一笔交易，解释架构边界、数据约束、可用性和安全责任。'],
 sa:['工作室器材借用','从学生预约到入柜、取消与取件，围绕同一条业务规则，把诉求、数据、交互、状态和验收连起来。']
};
const crossList=(k=track)=>crossTopics.filter(t=>t.track===k);
const crossData=id=>crossTopics.find(t=>t.ref===id);
function crossTable(t){return [['检查项','本例处理'],...t.rows]}
function crossSection(t){
 return `### ${t.title}\n\n${t.story}\n\n${t.points.map((s,i)=>i+1+'. '+s).join('\n')}\n\n**${t.label}**\n\n${paperTable(crossTable(t))}**换个条件**　${t.question}\n\n**核对**　${t.answer}\n\n`
}
function crossMarkdown(k=track){
 return '# '+trackInfo[k].name+' · '+pathways[k][0]+'\n\n'+pathways[k][1]+'\n\n> 以下均为虚构教学情境，按专题独立设定条件与数据。案例解释为原创提炼，页码指向配套教材。\n\n'+crossList(k).map((t,i)=>{
  const l=findLesson(t.ref);
  return '## '+(i+1)+'　'+l.name+'（第 '+l.page+' 页）\n\n'+crossSection(t)
 }).join('')
}
function crossBrief(l){
 const t=crossData(l.id);
 return t?`<aside class="caseNote"><small>项目串讲　/　${pathways[l.track][0]}</small><h3>${esc(t.title)}</h3><p>${esc(t.story)}</p>
 <div class="row">${href('cross/'+l.id,'逐步分析 '+I('arrow-right',15),'link')}${href('question/'+t.practice+'/cases','练相关案例','minor')}</div></aside>`:''
}
function crossHub(){
 const items=crossList(),[project,desc]=pathways[track];
 return `<section class="panel group"><div class="row between"><h2>${project}</h2><button class="minor" data-act="exportCross">${I('download',15)} 导出项目串讲</button></div>
 <p class="desc">${desc} 每节为独立设定的教学情境。</p>
 ${info.clusters.map((ids,i)=>`<div class="trackBucket"><h3>${info.topic[i]}</h3>${ids.map(num=>{
  const t=crossData(track+num),l=findLesson(t.ref);
  return href('cross/'+t.ref,`<small>${pad(items.indexOf(t)+1)}　${l.name}</small><b>${t.title}</b>${I('chevron-right',16)}`,'row streamRow')
 }).join('')}</div>`).join('')}</section>`
}
views.cross=()=>{
 const items=crossList(),id=params[0],t=items.find(v=>v.ref===id)||items[0];
 const idx=items.indexOf(t),l=findLesson(t.ref),prev=pick(items,idx-1),next=pick(items,idx+1),[project,desc]=pathways[track];
 const chapter=info.clusters.find(g=>g.map(n=>track+n).includes(t.ref));
 const body=`<div class="row between">${tag(l.name,'blue')}<small>第 ${pad(idx+1)} / ${items.length} 节　·　教材第 ${l.page} 页起</small></div><h1>${esc(t.title)}</h1>
 <p class="lede">${esc(t.story)}</p><h2>分步分析</h2>${t.points.map((s,i)=>`<div class="teachStep"><span>${i+1}</span><p>${esc(s)}</p></div>`).join('')}
 <h2>${t.label}</h2><div class="learnFig">${tableView(crossTable(t))}</div>
 <section class="reviewInline"><h3>换个条件</h3><p>${esc(t.question)}</p>
 ${selfText(t.ref+'_45','先独立写两三句，再看分析。答案会保存在当前浏览器。',3)}
 <details><summary>核对思路 ${I('chevron-down',15)}</summary><p>${esc(t.answer)}</p></details></section>
 <div class="row between footerRow">${href('cross/'+prev.ref,I('chevron-left',16)+' 上一节','btn')}${href('cross/'+next.ref,(idx===items.length-1?'回到第一节':'下一节')+' '+I('chevron-right',16),'btn primary')}</div>`;
 return `<button class="back" data-act="openCross">${I('chevron-left',16)} 项目串讲 · ${project}</button>
 <div class="reader pathReader"><article class="panel article">${body}</article>
 <aside class="stack sticky"><section class="panel sideBox"><h3>${I('briefcase-business',17)} ${project}</h3>
 <p class="desc">${desc} 场景与数字为教学设定。</p>
 <div class="buttons">${href('notes/'+l.id,'回看讲义','btn small')}${href('question/'+t.practice+'/cases','关联案例','btn small flat')}</div>
 <hr>
 ${chapter.map(n=>href('cross/'+track+n,findLesson(track+n).name+I('chevron-right',15),'lineLink '+(track+n===id?'blue':''))).join('')}
 <button class="minor" data-act="exportCross">${I('download',15)} 导出全部 ${items.length} 节</button></section></aside></div>`
};
actions.openCross=()=>{state.courseMode='cross';state.courseSearch='';go('courses')};
actions.exportCross=()=>{
 const content=crossMarkdown()+crossList().map(t=>db.questions[t.ref+'_45']?'### 我的作答 · '+t.title+'\n\n'+db.questions[t.ref+'_45']+'\n\n':'').join('');
 download(info.name+'-项目串讲.md',content)
};
