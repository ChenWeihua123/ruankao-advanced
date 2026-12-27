'use strict';
const readSteps={
 pm:[
 ['指出不妥或遗漏','已列项有错，就引用那一项解释原因。问遗漏，就补上应有而未出现的文件、动作或人员。','把已有内容重新抄一遍。'],
 ['结合案例简述','一条题干事实对应一条理论，再写谁、何时、做什么、怎样复核。','不引用材料，只罗列通用管理定义。'],
 ['计算后说明','写条件、单位、公式、代入、结果。接着说明是否超支、是否关键、还要采取什么措施。','只算结果，省略假设、判断和措施。']
 ],
 arch:[
 ['指出所属质量属性','先看对象和刺激。查询尾延迟通常看性能，故障后恢复看可用性，修改工作量看可修改性。','只看“快”字，把恢复、处理和修改速度都算成性能。'],
 ['比较并说明原因','在相同吞吐、一致性、成本或故障约束下比较候选。落到明确选择、代价与验证。','各写一段定义，没有说明本题为什么选它。'],
 ['给出措施或完善架构','先写构件职责与连接方向，再核对数据所有权、降级、恢复和监测。','只写一个中间件名称，忽略副作用和前提。']
 ],
 sa:[
 ['根据叙述补全模型','给每个空编号，摘出对应的角色、数据、事件或关系。补完后顺着一条成功和一条失败路径复查。','节点之间只连线，不看图例、箭头方向和动词。'],
 ['指出需求的问题','引用问题表达，说明缺少的主体、边界、条件或判据，再给可测试的新表达。','只说不清晰，擅自添加未经确认的业务限制。'],
 ['在限定篇幅内说明','列出题面要求的对象与功能，每点按动词加对象表达。若要求举例，就回到题面业务。','用一整段介绍背景，超出篇幅仍未答到功能。']
 ]
};
function studySourcePage(){
 const y=state.paperYear||'全部年份';
 let hand=originalPapers.filter(p=>p.track===track&&(y==='全部年份'||p.year===+y)).sort((a,b)=>b.year-a.year||Number(b.season.includes('下'))-Number(a.season.includes('下'))||a.season.localeCompare(b.season,'zh')||a.subject.localeCompare(b.subject,'zh'));
 let selected=trackArchive.filter(q=>y==='全部年份'||q.year===+y);
 const subjectOrder=['综合知识','案例分析','论文'];
 return heading('读卷与审题',`${hand.length} 份分科资料 · ${uniq(selected.map(q=>q.url)).length} 个网页来源`,`<button class="btn" data-act="readPapers">${I('files')} 考点练习</button>`)+
 `<div class="notice">${I('info')}<span>链接指向第三方整理卷和考生回忆，题目可能不全，个别答案可能有误。资料中的推广与评分说法不属于官方要求。网页题源按收录条目归类，可直接核对年份、题意与出处。</span></div>
 <div class="filterBar">${tabs(years.map(v=>[v,v]),y,'paperYear')}</div>
 ${readIntro(y)}
 <details class="panel sources"><summary>${I('file-search',18)} 题干动词怎么拆 ${I('chevron-down',16)}</summary>${tableView([['常见设问','落笔顺序','容易失分的写法'],...readSteps[track]])}</details>
 ${hand.length?`<section class="paperSources"><h2>整理卷与回忆资料</h2><div class="panel archiveLinks">${hand.map(p=>`<div><div class="row between"><div class="row">${tag(p.subject,'blue')}<b>${p.year} 年${p.season} · ${p.name}</b></div>${ext(p.url,p.format?'查看 '+p.format:'查看 PDF')}</div>
 <p>${p.hint}</p><div class="row between"><small>${p.kind}${p.pages?' · '+p.pages+' 页':''}${p.start>1?' · 建议从第 2 页读起':''}</small>${href('notes/'+p.ref,'对应讲义 · '+findLesson(p.ref).name,'link')}</div></div>`).join('')}</div></section>`:`<p class="desc">本年以网页题源为主，按考次和科目展开查看。</p>`}
 <section class="paperSources"><h2>按考次查网页题源</h2>
 ${years.slice(1).flatMap(year=>{
  const yearRows=selected.filter(q=>q.year===Number(year));return uniq(yearRows.map(q=>q.season)).sort((a,b)=>Number(b.includes('下'))-Number(a.includes('下'))).map(season=>{
   const a=yearRows.filter(q=>q.season===season),urls=uniq(a.map(q=>q.url));
   return `<details class="panel paperBatch" ${(y!=='全部年份'||year==='2026')?'open':''}><summary>${year} 年${season}<small>${urls.length} 个来源 · ${a.length} 条考点</small>${I('chevron-down',15)}</summary>
   <div class="archiveLinks">${urls.map(url=>{
    const qs=a.filter(q=>q.url===url),q=qs[0];
    const sub=subjectOrder.filter(s=>qs.some(z=>z.subject===s)).join(' / ');
    return `<div><div class="row between"><div class="row">${tag(q.kind)}<b>${sub}</b></div>${ext(url,q.source+' · 读原文')}</div>
    <div class="row linkedExercises">${qs.map(x=>href('question/'+x.id+'/papers/read',esc(x.topic),'mapLink')).join('')}</div></div>`
   }).join('')}</div></details>`
  })
 }).join('')}</section>`
}
actions.readPapers=()=>{
 if(section==='papers'||state.examMode==='read'){state.examMode='drill';if(state.paperYear)state.year=state.paperYear}
 else {state.paperYear=state.year||'全部年份';state.examMode='read'}
 state.sub='全部科目';state.examSearch='';state.kind='全部来源';state.progress='全部进度';
 go(state.examMode==='read'?'papers':'exams')
};
views.papers=studySourcePage;
