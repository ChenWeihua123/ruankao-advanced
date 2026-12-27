'use strict';
const tactics={
 pm:[
 ['找茬改错','先圈原文中的人、动作和缺少的文件，再写不妥、影响及正确做法。','“经理口头答应直接开发” → 未登记和综合评估，也未经授权审批，可能造成范围蔓延。应记录请求，评估工期、成本与风险，按权限审批后更新基准并验证。'],
 ['理论默写','先审题目要过程、工具、输出还是策略。按教材术语写短句，题目要求结合材料时再逐一对应。','风险题先区分机会与威胁。对延期威胁，把“转移”写成合同内由第三方承担约定损失，把“减轻”写成降低概率或影响。'],
 ['计算与判断','已知条件和单位 → 公式 → 代入 → 结果 → 管理含义。题目问纠偏时继续写措施和复核。','CPI 小于 1 表示成本效率低于计划。结合关键活动和返工原因，提出可执行纠偏，后续用同口径的 CPI、进度和质量指标复核。'],
 ['绩效域','写预期目标、材料中的差距、具体动作、核查证据，最后说明影响的相邻绩效域。','判断交付是否有效，不能只看上线。结合读者完成率、等待时间、意见关闭情况来决定下一轮规划。']
 ],
 arch:[
 ['质量属性','把场景还原为刺激源、刺激、环境、制品、响应与响应度量。再写可验证的架构策略及其代价。','高峰查询用缓存降低时延，要同时说明允许的可见延迟；扣减回到权威库存，压测尾延迟并核对库存约束。'],
 ['架构选型','从业务约束挑两种候选，依同一组指标比较，明确选择、代价、缓解办法和验证。','规则常变且业务人员维护时可选规则引擎，付出执行和治理开销。通过预编译、版本审查和回归样例限制风险。'],
 ['关系模式','列函数依赖、求闭包、找候选键、判范式、给无损分解、核对保持依赖，写明主外键。','当 X→Y，Y→Z 且 Y 非超键、Z 非主属性时，先指出违反 3NF 的 Y→Z，再写分解和交集判据。'],
 ['安全与可靠性','资产或故障域 → 假设 → 影响 → 保护或恢复机制 → 验证指标与残余风险。','并联公式需满足独立与可接管假设。指出单一共享依赖，补充切换、恢复与业务对账演练。']
 ],
 sa:[
 ['找茬改错','指出原需求里的歧义、遗漏、冲突或不可验证之处，补充可核验的规则与例外。','把“及时退款”改成明确的触发状态、最长受理时间、反馈编号、失败重试和时间统计口径，再向用户核实。'],
 ['补数据流','先找边界和父图输入输出，再看每个加工需要什么，最后检查非法直连和数据字典。','子图遗漏外部付款确认时，写“支付平台 → 付款确认信息 → 核验支付”，不能只补一条没有名称的箭头。'],
 ['UML 建模','用例找角色与目标；类图找实体、关联和多重性；状态图认准单个对象；顺序图追消息与条件。','逐条检查谁发送、谁接收、前置状态和返回。用 alt 区分成功与异常，状态机对照守卫条件。'],
 ['理论与验证','先列方法，再说明为何适合材料中的角色和情境，最后写分析产物和验证方式。','现场观察发现线下例外，联合工作坊解决分歧，原型走查与边界用例验证，需求矩阵跟踪至验收。']
 ]
};
function howTo(){return `<div class="methodGrid">${tactics[track].map(([k,s,eg])=>`<article class="panel"><h3>${k}</h3><p>${s}</p><div class="answerBox">${eg}</div></article>`).join('')}</div>`}
function questionRows(list,source='exams'){
 if(!list.length)return empty('当前筛选没有匹配题目',`<button data-act="resetFilter" class="btn small">清空筛选</button>`)
 return `<div class="row between listCount"><small>共 ${list.length} 条</small>${href('question/'+(list.find(x=>!db.results[x.id])||list[0]).id+'/'+source,I('circle-play',16)+' 开始练习','link')}</div>
 <div class="panel entries">${list.map(q=>{
 const status=db.results[q.id];
 return `<div class="entry">${href('question/'+q.id+'/'+source,`<div class="rowmain"><div class="row">${tag(q.year?q.subject:q.type,q.subject==='案例分析'?'blue':'')}<b>${esc(q.isDrill?q.topic:q.title||q.topic)}</b></div><div class="details">${q.year?`<span>${q.year} 年${esc(q.season)}</span><span>${esc(q.kind)}</span><span>${esc(q.source)}</span>`:`<span>${esc(q.topic)}</span><span>${q.parts.length} 问</span><span>建议 15 分钟</span>`}</div></div><span class="rowend ${status?.miss?'retry':''}">${status?(status.miss?'待巩固':'已完成'):'未练习'}</span>`,'itemRow')}${heart(q.id)}</div>`}).join('')}</div>`
}
function filteredExams(cases=false){
 const text=cases?'caseSearch':'examSearch',yr=cases?state.caseYear:state.year,kind=cases?null:state.kind,sub=cases?'案例分析':state.sub,progress=cases?state.caseProgress:state.progress;
 let a=cases&&state.caseTab!=='past'?trackCases:trackArchive;
 const tp=cases&&state.caseTab!=='past'?state.type:null;
 return a.filter(q=>(!q.year||!yr||yr==='全部年份'||q.year===Number(yr))&&(!sub||sub==='全部科目'||q.subject===sub)&&(!tp||tp==='全部题型'||q.type===tp)&&(!kind||kind==='全部来源'||q.kind===kind)&&(!progress||progress==='全部进度'||(progress==='未练习'?!db.results[q.id]:progress==='待巩固'?db.results[q.id]?.miss:!!db.results[q.id]&&!db.results[q.id].miss))&&match([q.year,q.season,q.source,q.topic,q.title,q.prompt,q.summary,q.trap,q.answer].join(' '),state[text]||'')).sort((a,b)=>((b.year||0)-(a.year||0))||((b.season?.includes('下')?1:0)-(a.season?.includes('下')?1:0)))
}
function filterPage(k){const f=$('#filtered');if(!f)return; f.innerHTML=({ittoQuery:ittoResult,sectionSearch:checkGrid,courseSearch:courseRows,caseSearch:()=>questionRows(filteredExams(true),'cases'),examSearch:()=>questionRows(filteredExams()),recallSearch:cardList,savedSearch:savedList}[k]||(()=>''))()}
actions.resetFilter=()=>{
 for(const k of ['type','year','caseYear','kind','sub','caseProgress','progress','caseSearch','examSearch','recallSearch','savedSearch','recallGroup','recallChapter','recallType'])delete state[k];
 if(section==='exams'&&params[0])state.routeYear=params[0];render(false)
};
const years=['全部年份','2026','2025','2024','2023','2022'],statuses=['全部进度','未练习','待巩固','已完成'];
views.exams=()=>{
 if(!params[0])delete state.routeYear;
 if(params[0]&&years.includes(params[0])&&state.routeYear!==params[0]){state.examMode='drill';state.routeYear=params[0];state.year=params[0];state.sub='全部科目';state.kind='全部来源';state.examSearch='';state.progress='全部进度'}
 state.examMode='drill';
 const n=trackArchive.length,m=uniq(trackArchive.map(x=>x.url)).length;
 return heading('历年真题',`2022–2026 年 · ${n} 条考点复盘 · ${m} 个公开来源`,`<div class="buttons"><button class="minor" data-act="sources">${I('library-big',16)} 来源索引</button><button class="btn" data-act="readPapers">${I('file-search',17)} 读卷与审题</button></div>`)+
 `<div class="notice">${I('info',18)}<span>原考点按真题整理、考生回忆和考情汇总分类。练习为原创变式，附推导和原始出处。机考回忆可能不完整，未取得官方整卷。</span></div>
 ${readIntro(state.year)}<div class="filterBar">${tabs(['全部科目','综合知识','案例分析','论文'].map(k=>[k,k]),state.sub||'全部科目','sub')}${queryBox('examSearch','查考点、题意或来源')}</div>
 <div class="row filters">${select('year',years,state.year,'年份')}${select('kind',['全部来源',...uniq(trackArchive.map(q=>q.kind))],state.kind,'来源类型')}${select('progress',statuses,state.progress,'练习状态')}<button class="minor" data-act="resetFilter">重置</button></div>
 <div id="filtered">${questionRows(filteredExams())}</div>`
};
actions.sources=()=>{
 const a=trackArchive.slice().sort((a,b)=>b.year-a.year);
 modal('历年资料来源',`<p class="muted">逐条复盘均附链接，部分来源可能要求登录或订阅。下方按链接去重。</p><div class="sourceList">${uniq(a.map(q=>q.url)).map(url=>{const list=a.filter(q=>q.url===url),q=list[0];return `<div><small>${q.year} ${q.season} · ${q.kind} · ${list.length} 条</small>${ext(url,q.source+' · '+q.topic+(list.length>1?' 等':''))}</div>`}).join('')}</div>`,'wide')
};
views.cases=()=>{
 const tab=state.caseTab||'sets';
 return heading('案例分析',`${trackCases.length} 组多问案例 · ${trackArchive.filter(q=>q.subject==='案例分析').length} 道历年考点变式`,`<div class="buttons">${href('maps',I('network',17)+' 读图填空','btn')}${href('timed',I('timer',17)+(db.timed?' 继续限时卷':' 案例限时卷'),'btn primary')}</div>`)+
 `<div class="filterBar">${tabs([['sets','专项案例'],['past','历年案例'],['focus','高频清单'],['how','答题方法']],tab,'caseTab')}${tab==='focus'?`<button class="btn" data-act="exportFocus">${I('download',16)} 导出清单</button>`:tab==='how'?'':queryBox('caseSearch','搜索题干或知识点')}</div>
 ${tab==='focus'?showFocus():tab==='how'?howTo():`<div class="row filters">${tab==='past'?select('caseYear',years,state.caseYear,'年份'):select('type',['全部题型',...uniq(trackCases.map(q=>q.type))],state.type,'题型')}${select('caseProgress',statuses,state.caseProgress,'练习状态')}<button class="minor" data-act="resetFilter">重置</button></div><div id="filtered">${questionRows(filteredExams(true),'cases')}</div>`}`
};
function selfText(id,placeholder='先写判断，再引用题干证据并给出具体措施。',rows=4){return `<textarea data-store="questions" data-id="${id}" rows="${rows}" maxlength="8000" placeholder="${placeholder}">${esc(db.questions[id])}</textarea>`}
function keywords(q,val){const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s，,、。；;：:()（）]/g,'');return q.keys?.length?`<div class="row keyTags">${q.keys.map(k=>tag(k,norm(val||'').includes(norm(k))?'green':'')).join('')}</div><small>高亮表示字面命中，近义表达与推理过程请自行核对。</small>`:''}
function previousRules(q){return ((track==='sa'&&q.year<2025)||(track==='pm'&&q.year<2023)||(track==='arch'&&q.year<2023))?tag('旧版大纲时期'):''}
function provenance(q){
 if(q.timed)return '<div class="origin">'+href('timed','案例限时卷','link')+'</div>';
 if(q.isDrill)return '<div class="origin">'+href('notes/'+q.refId,'回顾讲义 · '+esc(q.topic),'link')+'</div>';
 return `<div class="origin"><div class="row between"><h3>原考点回顾</h3>${tag(q.kind)}</div><p>${esc(q.summary)}</p><h3>审题提醒</h3><p>${esc(q.trap)}</p>${ext(q.url,q.source+' · 查看出处')}</div>`
}
function qItem(){return questions.find(q=>q.id===params[0])}
function submitOptions(q){return `<div class="options">${q.options.map((o,i)=>`<button type="button" class="opt" data-id="${i}" data-act="opt" aria-pressed="false"><span>${'ABCDEFG'[i]}</span>${esc(o)}</button>`).join('')}</div>`}
function qStep(q,next){
 const nav=next&&next.id!==q.id?href('question/'+next.id+'/'+(params[1]||'exams')+(params[2]?'/'+params[2]:''),'下一题','btn primary'):href(params[1]==='reading'?'reading/'+q.id:params[1]||'exams',params[1]==='reading'?'回到审题':'返回列表','btn primary');
 return `<div class="buttons footerRow"><button class="btn" data-act="repeatQuestion">${I('rotate-ccw',16)} 重新作答</button>${nav}</div>`
}
function contextQueue(q){
 if(q.timed&&params[1]==='cases')return [q];
 if(params[1]==='reading')return [q];
 if(q.isDrill&&params[1]==='test')return questions.filter(x=>x.isDrill);
 if(['papers','exams'].includes(params[1])&&params[2]==='read'){state.examMode='read';return trackArchive.filter(x=>x.year===q.year&&x.season===q.season)}
 if(params[1]==='cases'&&/^f\d+$/.test(params[2])){
  let group=focusList().find(x=>x.index===Number(params[2].slice(1)));
  if(group?.items.includes(q)){state.caseTab='focus';return group.items}
 }
 const a=params[1]==='saved'?questions.filter(x=>db.stars[x.id]):params[1]==='mistakes'?questions.filter(x=>db.results[x.id]?.wrong&&db.results[x.id]?.miss===(state.mistakeTab!=='fixed')&&(!state.mistakeType||state.mistakeType==='全部类型'||itemKind(x)===state.mistakeType)):filteredExams(params[1]==='cases');
 return a.some(x=>x.id===q.id)?a:q.isDrill?[q]:q.year?trackArchive.filter(x=>x.subject===q.subject):trackCases
}
views.question=()=>{
 const q=qItem();if(!q)return;
 const from=params[2]==='read'?'papers':params[1]||'exams';const list=contextQueue(q);state.nextQ=nextOne(list,q.id);state.option=null;state.quizGraded=false;
 recent(q.id);
 return `${crumb(from==='reading'?'reading/'+q.id:from,from==='papers'?'读卷与审题':from==='reading'?'五年案例审题':navName(from))}<div class="reader">
 <section class="panel article practice"><div class="row between"><div class="row">${tag(q.subject,'blue')} ${q.year?tag(q.year+' 年'+q.season)+tag('原创变式')+previousRules(q):q.isDrill?tag('原创单选'):tag(q.type)+tag('原创案例')}</div>${heart(q.id)}</div>
 <h1>${esc(q.isDrill?q.topic:q.title||q.topic)}</h1>
 ${q.parts?`${q.timed?timedBody(q):`<p class="story">${esc(q.story)}</p>`}${q.parts.map((p,i)=>`<section class="part"><h3>问题 ${i+1}　${esc(p.q)}</h3>${selfText(q.id+'_'+i,'分条写下你的答案…',4)}</section>`).join('')}`:`<p class="story">${esc(q.prompt)}</p>${q.options?submitOptions(q):selfText(q.id,q.subject==='论文'?'按题目逐项列提纲，写出项目、方法、取舍和证据…':'请分点作答，涉及计算请写出公式、代入过程和结论…',7)}`}
 <div id="solution"><div class="buttons footerRow"><button data-act="showSolution" class="btn primary" ${q.options?'disabled':''}>${q.options?'提交答案':'对照参考答案'}</button><small>${q.options?'单选题 · 自动判分':'长答案 · 逐项自评'}</small></div></div>
 </section>
 <div class="sticky stack"><div class="panel sideBox"><div class="row between"><h3>${I('timer')} 作答计时</h3><button data-act="timer" id="timerBtn" class="minor">暂停</button></div><div class="time" id="timer">00:00</div><small>第 ${list.indexOf(q)+1} / ${list.length} 题 · ${q.timed?'建议 30 分钟':q.parts?'建议 15 分钟':q.options?'建议 1 分钟':'先完成独立作答'}</small></div>
 <section class="panel sideBox"><h3>作答提示</h3><p class="desc">${q.options?'圈出题干的限定词，注意反选、例外与单位。':q.subject==='论文'?'分解每一问，把个人项目经历和验证证据放到相应位置。':'圈出动词和限定条件，一条一分点。保留中间步骤，最后检查是否漏问。'}</p>
 ${q.refId?href('notes/'+q.refId,'关联讲义 · '+findLesson(q.refId).name,'link'):`<details><summary class="minor">提前查看出处 ${I('chevron-down',14)}</summary>${ext(q.url,q.source)}</details>`}
 ${db.results[q.id]?`<hr><small>上次${db.results[q.id].miss?'待巩固':'已通过'} · 共练 ${db.results[q.id].attempts} 次</small>`:''}</section><section class="panel sideBox">${noteEditor(q.id)}</section></div></div>`
};
let clockTimer;
function startClock(){
 if(!$('#timer'))return;
 let s=0,begin=Date.now();state.timerOn=true;
 function update(){if(state.timerOn)s+=Date.now()-begin;begin=Date.now();$('#timer').textContent=duration(Math.floor(s/1000))}
 clockTimer=setInterval(update,500);cleanups.push(()=>clearInterval(clockTimer))
}
actions.timer=(id,b)=>{state.timerOn=!state.timerOn;b.textContent=state.timerOn?'暂停':'继续'};
actions.opt=(id,b)=>{
 state.option=+id;$$('.practice .opt').forEach(o=>{o.classList.toggle('selected',o===b);o.setAttribute('aria-pressed',o===b)});$('[data-act=showSolution]').disabled=false
};
actions.showSolution=()=>{
 const q=qItem();if(!q||state.quizGraded)return;state.quizGraded=true;clearInterval(clockTimer);$('#timerBtn').hidden=true;
 const target=$('#solution');
 if(q.options){
  const hit=q.correct===state.option;
  $$('.practice .opt').forEach((o,i)=>{o.disabled=true;o.classList.remove('selected');if(q.correct===i)o.classList.add('good');else if(i===state.option)o.classList.add('bad')});
  results(q.id,hit,q.options[state.option]);tick('quiz',q.id);
  target.innerHTML=`<div class="answerBox"><b>${hit?'回答正确':'已收录到错题本'} · 答案 ${'ABCD'[q.correct]}</b><p>${esc(q.answer)}</p></div>${provenance(q)}${pmReview(q)}${qStep(q,state.nextQ)}`;shell()
 }else{
  const parts=q.parts||[{q:'参考作答',points:[q.answer]}];
  target.innerHTML=`<hr><h2>对照参考要点</h2><p class="desc">勾选自己独立答出的内容。标记掌握或待巩固后，本次练习才计入记录。</p>${parts.map((p,i)=>`<div class="compare">${q.parts?'<h3>问题 '+(i+1)+'</h3>':''}${p.points.map(t=>`<label><input type="checkbox" data-score><span>${esc(t)}</span></label>`).join('')}</div>`).join('')}${q.keys?keywords(q,db.questions[q.id])+provenance(q):q.timed?provenance(q):''}${pmReview(q)}<div id="selfActions" class="selfActions"><small id="scoreNow">已核对 0 / ${parts.reduce((n,p)=>n+p.points.length,0)} 条</small><div class="buttons"><button class="btn" data-act="score" data-id="0">待巩固</button><button class="btn primary" data-act="score" data-id="1">已掌握</button></div></div>`;
  target.onchange=()=>{if($('#scoreNow'))$('#scoreNow').textContent=`已核对 ${$$('[data-score]:checked').length} / ${$$('[data-score]').length} 条`}
 }
 target.scrollIntoView({block:'start'})
};
actions.score=id=>{
 const q=qItem();if(!q)return;
 const n=$$('[data-score]:checked').length,t=$$('[data-score]').length;
 results(q.id,id==='1',`自评核对 ${n} / ${t} 条`);tick(q.subject==='论文'?'essay':q.subject==='案例分析'?'case':'quiz',q.id);shell();
 $('#selfActions').outerHTML=`<div class="notice">${id==='1'?'已记为掌握':'已加入错题本'} · 自评核对 ${n} / ${t} 条</div>${qStep(q,state.nextQ)}`;toast('练习已保存')
};
actions.repeatQuestion=()=>{
 const q=qItem();
 if(!q)return;
 for(const id of [q.id,...(q.parts||[]).map((p,i)=>q.id+'_'+i)])delete db.questions[id];
 save();render()
};

function due(c){return !!db.reviews[c.id]&&db.reviews[c.id].next<=dateKey()}
function cardQueue(){
 const hash=Number(dateKey().replaceAll('-',''));
 const a=shuffle(cards,hash);
 function priority(x){
  const r=db.reviews[x.id];if(r?.next<=dateKey())return 0;
  if(!r&&info.clusters.flat().map(n=>track+n).includes(x.ref))return 1;
  return r?3:2
 }
 return a.sort((x,y)=>priority(x)-priority(y)||(db.reviews[x.id]?.next||'').localeCompare(db.reviews[y.id]?.next||''))
}
actions.flip=()=>{
 const c=state.currentCard,input=$('#recallInput');input.readOnly=true;
 $('#cardAnswer').innerHTML=`<div class="answerBox"><b>参考要点</b><p>${esc(c.answer)}</p>${keywords(c,input.value)}${/^pr\d+$/.test(c.id)?ittoCompact(+c.id.slice(2)):''}${db.reviews[c.id]?.typed?`<details class="lastRecall"><summary>对比上次回答 · ${db.reviews[c.id].day}</summary><p>${esc(db.reviews[c.id].typed)}</p></details>`:''}</div>
 ${pmReview(c)}<div class="row between footerRow">${href('notes/'+c.ref,'回看讲义','link')}<div class="buttons">
 <button class="btn" data-act="rate" data-id="0">没记住 · 明天</button>
 <button class="btn flat" data-act="rate" data-id="1">有遗漏 · 2 天</button>
 <button class="btn primary" data-act="rate" data-id="2">记住了 · ${nextInterval(c)} 天</button></div></div>`
};
function nextInterval(c){return [3,7,14,30,60][Math.min(4,db.reviews[c.id]?.level||0)]}
actions.rate=id=>{
 const c=state.currentCard,days=id==='2'?nextInterval(c):id==='1'?2:1;
 db.reviews[c.id]={next:dateKey(days),level:id==='2'?Math.min(5,(db.reviews[c.id]?.level||0)+1):0,typed:$('#recallInput').value,day:dateKey()};
 results(c.id,id==='2',['没记住','有遗漏','记住了'][+id]);
 const before=activity('recall');tick('recall',c.id);
 if(!activeDeck(c)&&before<db.goals.recall&&activity('recall')>=db.goals.recall){go('recall');toast('今日默写目标已完成');return}
 const next=nextInDeck(c,true);
 if(!next){go(state.planContext?'plan/'+state.planContext:'recall');toast('这一组已全部练习。');return}
 go(next)
};

function filteredCards(){
 const counts={今日待复习:due,已掌握:c=>db.reviews[c.id]?.level>0,待巩固:c=>db.results[c.id]?.miss,未学:c=>!db.reviews[c.id]};
 const {recallGroup:g,recallType:t,recallChapter:ch,recallSearch:term}=state;
 return cardQueue().filter(c=>(!counts[g]||counts[g](c))&&(!t||t==='全部类型'||c.deck===t)&&(!ch||ch==='all'||c.ref===ch)&&match(c.label+c.prompt+c.answer,term||''))
}
function cardList(){
 const a=filteredCards();
 if(!a.length)return empty('没有符合条件的卡片',`<button class="btn" data-act="resetFilter">重置筛选</button>`);
 return `<div class="row between listCount"><small>共 ${a.length} 张</small><div class="buttons"><button class="minor" data-act="saveDeck">${I('download',15)} 导出默写纸</button><button data-act="startDeck" class="btn small">练习本组</button></div></div><div class="panel entries">${a.map(c=>`<div class="entry">${href('recall/'+c.id,`<div class="rowmain"><b>${esc(c.prompt)}</b><div class="details"><span>${c.label}</span><span>${c.deck}</span><span>${!db.reviews[c.id]?'新卡':due(c)?'到期复习':'下次 '+db.reviews[c.id].next}</span></div></div>${I('chevron-right',16)}`,'itemRow')}${heart(c.id)}</div>`).join('')}</div>`
}
function deckMarkdown(ls){
 return '# '+info.name+' · 闭卷默写\n\n共 '+ls.length+' 题，先独立作答，答案附在末尾。\n\n'+ls.map((c,i)=>'### '+(i+1)+'　'+c.prompt+'\n\n- [ ] 能独立复述　[ ] 有遗漏　[ ] 需要重学\n\n我的回答\n\n______________________________\n\n______________________________\n\n').join('')+'## 参考要点\n\n'+ls.map((c,i)=>'### '+(i+1)+'　'+c.label+'\n\n'+c.answer+'\n\n**核对词**　'+c.keys.join('、')+'\n\n').join('')
}
actions.saveDeck=()=>download(info.name+'-默写纸.md',deckMarkdown(filteredCards()));
actions.startDeck=ref=>{
 const a=ref?cards.filter(c=>c.ref===ref):filteredCards();if(!a.length)return;
 state.deckRun=a.map(c=>c.id);state.deckDone=[];
 go('recall/'+a[0].id+'/set')
};
function activeDeck(c){return params[1]==='set'&&state.deckRun?.includes(c.id)}
function nextInDeck(c,rate=false){
 if(activeDeck(c)){
  const a=state.deckRun;
  if(rate&&!state.deckDone.includes(c.id))state.deckDone.push(c.id);
  const i=a.indexOf(c.id);
  const id=[...a.slice(i+1),...a.slice(0,i)].find(x=>!state.deckDone.includes(x));
  return id?'recall/'+id+'/set':''
 }
 if(!rate)return 'recall/'+nextOne(cardQueue(),c.id).id;
 const queue=cardQueue(),finished=db.calendar[dateKey()]?.recall||[];
 const next=queue.find(k=>k.id!==c.id&&!finished.includes(k.id))||queue.find(k=>k.id!==c.id);
 return next?'recall/'+next.id:''
}
views.recall=()=>{
 if(params[0]){
  const c=cards.find(x=>x.id===params[0]);if(!c)return;
  state.currentCard=c;
  const next=nextInDeck(c),progress=activeDeck(c)?'本组已练 '+state.deckDone.length+' / '+state.deckRun.length+' 张':'今天已练 '+activity('recall')+' / '+db.goals.recall+' 张';
  return `${crumb('recall','每日默写')}<section class="panel article single"><div class="row between"><div class="row">${tag(c.label,'blue')}<small>${c.deck}</small><small>${progress}</small></div>${heart(c.id)}</div><h1>${esc(c.prompt)}</h1><textarea id="recallInput" rows="6" maxlength="3000" placeholder="凭记忆逐条写出，或先口述再翻面…"></textarea>
  <div id="cardAnswer"><div class="buttons footerRow"><button data-act="flip" class="btn primary">${I('eye')} 查看背面</button>${next?href(next,'跳过这张','btn'):href('recall','结束本组','btn')}</div></div></section>`
 }
 const a=cardQueue(),n=activity('recall'),count=db.goals.recall;
 const opts=[['all','全部章节'],...lessonList.map(x=>[x.id,x.name])];
 return heading('每日默写',`${cards.length} 张理论卡 · 先复习到期内容，再学新卡`,`<button data-act="plan" class="btn">${I('sliders-horizontal')} 调整计划</button>`)+
 `<section class="panel recallStart"><div><h2>${n>=count?'今日目标已完成':'今天的记忆任务'}</h2><p>已练 ${n} / ${count} 张 · ${a.filter(due).length} 张到期 · ${a.filter(c=>!db.reviews[c.id]).length} 张未学</p>${meter(n,count)}</div>
 ${href('recall/'+a[0].id,I('brain')+(n?'继续默写':'开始默写'),'btn primary')}</section>
 <div class="filterBar">${tabs(['全部卡片','今日待复习','未学','已掌握','待巩固'].map(s=>[s,s]),state.recallGroup||'全部卡片','recallGroup')}${queryBox('recallSearch','搜索理论条目')}</div>
 <div class="row filters">${select('recallType',['全部类型',...uniq(cards.map(c=>c.deck))],state.recallType||'全部类型','卡片类型')}${select('recallChapter',opts,state.recallChapter||'all','按讲义筛选')}<button class="minor" data-act="resetFilter">重置筛选</button></div>
 <div id="filtered">${cardList()}</div>`
};
