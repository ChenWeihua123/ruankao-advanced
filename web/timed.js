'use strict';
const timedTitles={pm:{a:'风险、采购与实际收益',b:'工期、预算与变更'},arch:{a:'质量属性与系统边界',b:'云边协同与演进'},sa:{a:'问题分析与需求建模',b:'状态、规则与系统选型'}};
const formatPages={
 pm:'https://www.educity.cn/rk/5435478.html',arch:'https://www.educity.cn/rk/5508352.html',sa:'https://www.educity.cn/rk/5435435.html',
 time:'https://www.educity.cn/rk/5458169.html',exam:'https://hrss.sz.gov.cn/szksy/zwgk/bmxx/content/post_12693780.html'
};
const timedRule=k=>k==='pm'?'三道题均须作答':'第一题必答，后四题选两道';
const timedLabels=key=>key.toUpperCase()+' 卷';
const timedItems=(k,code='')=>Object.keys(timedSets[k]).filter(x=>!code||x===code).flatMap(t=>timedSets[k][t].map((q,i)=>({
 ...q,id:k+'t'+t+i,track:k,refId:q.refs[0],topic:timedTitles[k][t],timed:true,code:t,index:i,type:timedLabels(t)+' · 第 '+(i+1)+' 题',subject:'案例分析',
 story:q.context.filter(t=>typeof t==='string').join('\n'),parts:q.parts.map(p=>({...p,points:p.rubric.map(z=>z[1])}))
})));
function timedBody(q){return q.context.map(s=>typeof s==='string'?'<p class="story">'+esc(s)+'</p>':tableView(s)).join('')}
const timedFull=p=>sum(p.rubric.map(row=>row[0]));
const timedEssay=(m,i,j)=>m.text[i][j].trim();
const timedDone=(m,i)=>m.text[i].filter(t=>t.trim()).length;
const timedCount=m=>sum(m.selected.map(i=>timedDone(m,i)));
const timedScore=(m,i)=>sum(timedSets[track][m.key][i].parts.map((p,j)=>sum(p.rubric.map(([v],u)=>m.marks[i][j][u]?v:0))));
const timedTotal=m=>sum(m.selected.map(i=>timedScore(m,i)));
const runningTime=m=>Math.ceil((m.minutes*60000-m.elapsed)/1000);
const timedLeft=m=>(runningTime(m)<0?'超时 ':'剩余 ')+duration(Math.abs(runningTime(m)));
const timedResult=()=>db.scripts.find(m=>String(m.end)===params[1]);
function newTimed(k,key,minutes){
 const qs=timedSets[k][key];
 return {key,minutes,selected:k==='pm'?[0,1,2]:[0],pos:0,elapsed:0,start:Date.now(),end:0,scored:0,
 text:qs.map(q=>q.parts.map(()=>'')),marks:qs.map(q=>q.parts.map(p=>p.rubric.map(()=>false)))}
}
function validateTimed(s,k,final,assert){
 const int=(n,max=864e13)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 assert(s&&['a','b'].includes(s.key)&&[90,105,120].includes(s.minutes));
 const m=newTimed(k,s.key,s.minutes),n=m.text.length;
 assert(int(s.pos,n-1)&&int(s.elapsed,31536e6)&&int(s.start)&&Number.isInteger(s.end)&&Array.isArray(s.selected));
 assert(s.selected.length<=3&&s.selected.includes(0)&&s.selected.every(v=>int(v,n-1))&&uniq(s.selected).length===s.selected.length);
 if(k==='pm'||final)assert(s.selected.length===3);
 if(final)assert(int(s.end)&&s.end>0&&int(s.scored||0));else assert(!s.end&&!s.scored);
 assert(Array.isArray(s.text)&&s.text.length===n&&Array.isArray(s.marks)&&s.marks.length===n);
 for(let i=0;i<n;i++){
  assert(Array.isArray(s.text[i])&&s.text[i].length===3&&Array.isArray(s.marks[i])&&s.marks[i].length===3);
  for(let j=0;j<3;j++){
   const part=s.marks[i][j],val=s.text[i][j];
   assert(typeof val==='string'&&val.length<=4000&&Array.isArray(part)&&part.length===m.marks[i][j].length&&part.every(x=>typeof x==='boolean'));
   m.text[i][j]=val;m.marks[i][j]=part.map(v=>Boolean(final&&val.trim()&&v))
  }
 }
 return {...m,selected:s.selected.slice().sort((a,b)=>a-b),pos:s.pos,elapsed:s.elapsed,start:s.start,end:s.end,scored:s.scored||0}
}
function timedHub(){
 const m=db.timed;
 const choose=select('timedDuration',[[90,'90 分钟'],[105,'105 分钟'],[120,'120 分钟']],state.timedDuration||'105','本次案例训练时长');
 return crumb('cases','案例分析')+heading('案例限时卷',info.name+' · 两套原创训练 · '+timedRule(track)+' · 每套作答 3 题',m?'':choose)+
 `<div class="stack timedHome">${track==='pm'?pmSession.promo():''}
 ${m?`<section class="panel mockResume"><div><div class="row">${tag('进行中','blue')}<h2>${timedLabels(m.key)}　${timedTitles[track][m.key]}</h2></div>${meter(timedCount(m),9)}<small>已答 ${timedCount(m)} / 9 小问　${timedLeft(m)}　离开时自动暂停</small></div><div class="buttons"><button class="btn" data-act="abandonTimed">放弃本次</button>${href('timed/run','继续作答','btn primary')}</div></section>`:''}
 <div class="timedGrid">${['a','b'].map(t=>`<section class="panel"><div class="row between">${tag(timedLabels(t),'blue')}<small>${timedItems(track,t).length} 题供读题　·　自评 75 分</small></div><h2>${timedTitles[track][t]}</h2>
 <ol>${timedItems(track,t).map((q,i)=>`<li>${q.title} <small>${track==='pm'||!i?'必答':'选答'}</small></li>`).join('')}</ol>
 <div class="buttons">${m?(m.key===t?href('timed/run','继续本卷','btn'):'<small>完成或放弃当前卷后可开始</small>'):`<button class="btn primary" data-act="startTimed" data-id="${t}">开始 ${timedLabels(t)}</button>`}<button class="minor" data-act="downloadTimed" data-id="${t}">${I('download',15)} 仅下载题目</button></div></section>`).join('')}</div>
 <section class="panel"><h2>如何分配时间</h2>
 <p class="desc">参考 2026 年连考时长，综合知识和案例分析共 240 分钟。若综合知识用 150、135 或 120 分钟，案例就分别剩下 90、105 或 120 分钟。可以留 10 分钟读题、5 分钟检查，把其余时间分给三题。</p>
 <p class="desc">计时只统计本页可见的作答时间，到时继续记录超时。交卷后按参考点自评，分值仅用于练习。题中场景、数据和给分均为原创。关联的历年考点按主题匹配，题号与原卷无对应关系。</p>
 <div class="row">${ext(formatPages[track],'题型参考 · 希赛网')} ${ext(formatPages.time,'时长参考 · 希赛网')} ${ext(formatPages.exam,'2026 年考务通知 · 深圳市考试院')}</div>
 <small>考场规则、资格安排和作答要求请以当次通知与实际题面为准。</small></section>
 <section class="panel testHistory"><div class="row between"><h2>已交答卷</h2><small>本资格保留最近 10 份</small></div>
 ${db.scripts.length?db.scripts.map(s=>href('timed/report/'+s.end,`<div class="rowmain"><b>${timedLabels(s.key)}　${timedTitles[track][s.key]}</b><div class="details"><span>${new Date(s.end).toLocaleString('zh-CN',{hour12:false})}</span><span>用时 ${mockTime(s)}</span><span>作答 ${timedCount(s)} 问</span></div></div><strong>${s.scored?timedTotal(s)+' / 75':'待自评'}</strong>${I('chevron-right',15)}`,'lessonLine')).join(''):'<p class="desc">交卷后可核对每个小问、复习关联讲义，或导出答卷与批注。</p>'}</section></div>`
}
function timedMenu(m){
 return `<div class="timedSwitch">${timedItems(track,m.key).map((q,i)=>`<button data-act="jumpTimed" data-id="${i}" aria-current="${i===m.pos?'step':'false'}" aria-label="第 ${i+1} 题　${q.title}，${m.selected.includes(i)?'计分':'未选'}，已答 ${timedDone(m,i)} 问"><b>${pad(i+1)}</b><span>${q.title}</span><small>${track==='pm'||!i?'必答':m.selected.includes(i)?'已选':'未选'}　${timedDone(m,i)}/3</small></button>`).join('')}</div>`
}
function timedDesk(m){
 const q=timedItems(track,m.key)[m.pos],optional=track!=='pm'&&m.pos>0,active=m.selected.includes(m.pos);
 const opt=optional?`<button class="btn small ${active?'flat':'primary'}" data-act="toggleTimed">${active?'取消选答':'选答本题'}</button>`:'';
 const action=`<div class="row between"><div class="row">${tag(timedLabels(m.key)+' · 第 '+(q.index+1)+' 题','blue')}${tag(optional?active?'选答 · 计分':'未选 · 不计分':'必答')}<small>25 分</small></div>${opt}</div>`;
 return `<div class="row between timedBar">
 ${href('timed',I('pause',16)+' 暂停','minor')}<div class="row"><time class="runTime" id="timedClock">${timedLeft(m)}</time><button class="btn" data-act="handTimed">交卷</button></div></div>
 <div class="reader timedReader">
 <aside class="panel sideBox sticky"><div class="row between"><h3>${timedLabels(m.key)}答题卡</h3><small id="timedNum">作答 ${timedCount(m)} / 9 问</small></div>
 <p class="desc">${timedRule(track)}。${track==='pm'?'':'可先浏览五题。取消选答会保留已写的内容。'}</p>
 <div id="timedPicker">${timedMenu(m)}</div><div id="timedSaved" role="status" class="desc">已选 ${m.selected.length} / 3 题　·　自动保存</div></aside>
 <article class="panel article practice"><div>${action}</div><h1>${q.title}</h1>${timedBody(q)}
 ${q.parts.map((p,j)=>`<section class="part"><h3>问题 ${j+1}（${timedFull(p)} 分）　${p.q}</h3>
 <textarea rows="5" data-timed="${j}" maxlength="4000" aria-label="问题 ${j+1} 作答" placeholder="${active?'分条作答，公式写清单位，文字图示请标清方向…':'可先试写，计分请点击「选答本题」。'}">${esc(m.text[m.pos][j])}</textarea></section>`).join('')}
 <div class="row between footerRow"><button class="btn" data-act="jumpTimed" data-id="${q.index-1}" ${q.index?'':'disabled'}>上一题</button>${opt}
 ${q.index+1<m.text.length?`<button class="btn primary" data-act="jumpTimed" data-id="${q.index+1}">下一题</button>`:'<button class="btn primary" data-act="handTimed">检查并交卷</button>'}</div>
 </article></div>`
}
function bindTimed(){
 const m=db.timed;
 if(!m||!$('#timedClock'))return;
 let last=Date.now(),active=!document.hidden,notified=runningTime(m)<=0;
 const update=()=>{
  const now=Date.now();
  if(active)m.elapsed+=Math.max(0,now-last);
  active=!document.hidden;last=now;
  const el=$('#timedClock');
  if(el){el.textContent=timedLeft(m);el.classList.toggle('late',runningTime(m)<=0)}
  if(!notified&&runningTime(m)<=0){notified=true;toast('练习时间已到，继续写会记录超时。')}
 };
 const iv=setInterval(()=>{update();if(Math.floor(m.elapsed/1000)%10===0)save()},1000);
 const sync=()=>{update();save()};
 document.addEventListener('visibilitychange',sync);
 $$('[data-timed]').forEach(el=>el.addEventListener('input',()=>{
   const a=timedDone(m,m.pos);
   m.text[m.pos][+el.dataset.timed]=el.value;
   save();
   if(a!==timedDone(m,m.pos)){
    $('#timedNum').textContent='作答 '+timedCount(m)+' / 9 问';
    $('#timedPicker').innerHTML=timedMenu(m)
   }
   $('#timedSaved').textContent=saveProblem?'存储不足，请导出答卷或备份。':'已选 '+m.selected.length+' / 3 题　·　已保存'
 }));
 cleanups.push(()=>{clearInterval(iv);document.removeEventListener('visibilitychange',sync);sync()})
}
actions.startTimed=key=>{
 if(db.timed){go('timed/run');return}
 if(!['a','b'].includes(key))return;
 db.timed=newTimed(track,key,Number(state.timedDuration||105));save();go('timed/run')
};
actions.jumpTimed=id=>{
 const m=db.timed;if(!m||!m.text[+id])return;
 m.pos=+id;save();render()
};
actions.toggleTimed=()=>{
 const m=db.timed;if(!m||!m.pos||track==='pm')return;
 if(m.selected.includes(m.pos))m.selected=m.selected.filter(i=>i!==m.pos);
 else if(m.selected.length>=3){toast('已选两道选答题，请先取消其中一道。');return}
 else m.selected=[...m.selected,m.pos].sort((a,b)=>a-b);
 save();render(false)
};
actions.abandonTimed=()=>{
 const m=db.timed;if(!m)return;
 modal('放弃这次限时练习？','<p class="desc">当前未交卷的文字将被删除，以前的成绩和其他自测不受影响。</p><div class="buttons"><button class="btn" data-act="close">取消</button><button class="minor" data-act="timedDraft">导出草稿</button><button class="btn danger" data-act="discardTimed">确认放弃</button></div>')
};
actions.discardTimed=()=>{cleanupView();db.timed=null;save();closeModal();go('timed')};
actions.handTimed=()=>{
 const m=db.timed;if(!m)return;
 const uncount=m.text.flatMap((_,i)=>!m.selected.includes(i)&&timedDone(m,i)?[i+1]:[]);
 if(m.selected.length!==3){
  modal('还需选择 '+(3-m.selected.length)+' 道题',`<p class="desc">第一题必答，请在其余四题中选择两道作答。进入相应试题后点击「选答本题」。</p><div class="buttons"><button class="btn primary" data-act="close">继续选题</button></div>`);return
 }
 const unanswered=m.selected.flatMap(i=>m.text[i].flatMap((txt,j)=>txt.trim()?[]:[(i+1)+'-'+(j+1)]));
 modal('提交案例答卷？',`<p class="desc">${timedLabels(m.key)} · 计分题号 ${m.selected.map(i=>i+1).join('、')}，已作答 ${timedCount(m)} / 9 问。${unanswered.length?'第 '+unanswered.join('、')+' 小问未答，按 0 分计。':''}${uncount.length?'第 '+uncount.join('、')+' 题虽有草稿，但未选中，不计入总分。':''}提交后锁定本次答卷，按参考要点自行核分。</p><div class="buttons"><button class="btn" data-act="close">继续检查</button><button class="btn primary" data-act="sendTimed">确认交卷</button></div>`)
};
actions.sendTimed=()=>{
 const m=db.timed;if(!m||m.selected.length!==3||m.end)return;
 cleanupView();m.end=Date.now();db.scripts=[m,...db.scripts].slice(0,10);db.timed=null;save();closeModal();go('timed/report/'+m.end)
};
const timedMarker=(m,i,j,u)=>m.marks[i][j][u];
function timedAfter(m){
 const items=timedItems(track,m.key);
 return crumb('timed','案例限时卷')+heading(timedLabels(m.key)+' · 答卷复盘',info.name+'　·　用时 '+mockTime(m)+' / '+m.minutes+' 分钟　·　已答 '+timedCount(m)+' 问',`<button class="btn" data-act="downloadReport">${I('download',16)} 导出答卷</button>`)+
 `<div class="reader timedReader">
 <aside class="panel sideBox sticky timedSummary"><small>${m.scored?'本次自评得分':'勾选自己答到的要点'}</small><h2 id="timedTotal">${timedTotal(m)} <small>/ 75 分</small></h2>${meter(timedTotal(m),75)}
 <div class="timedOverview">${m.selected.map(i=>`<button class="lineLink full" data-act="jumpRubric" data-id="${i}"><span>第 ${i+1} 题</span><b id="sum-${i}">${timedScore(m,i)} / 25</b></button>`).join('')}</div>
 <p class="desc">教学自评，不代表官方分数。空白小问不计分。${m.scored?'此份已完成自评，重练会单独记录。':'勾选后自动保存，确认后锁定分数并将未得满分的题加入错题本。'}</p>
 ${m.scored?href('mistakes','回到错题本','btn full'):`<button class="btn primary full" data-act="finishRubric">完成自评</button>`}
 </aside>
 <div class="stack">
 ${m.selected.map(i=>{
  const q=items[i];
  return `<section class="panel article practice scoredSection" id="rubric-${i}"><div class="row between">${tag('第 '+(i+1)+' 题 · 25 分','blue')}${m.scored?href('question/'+q.id+'/cases','单题重练','link'):''}</div>
  <h2>${q.title}</h2><details class="outlineBox"><summary>回看材料 ${I('chevron-down',16)}</summary><div class="timedContext">${timedBody(q)}</div></details>
  ${q.parts.map((p,j)=>`<section class="compare"><h3>问题 ${j+1}（${timedFull(p)} 分）　${p.q}</h3>
  <div class="answerBox"><b>${timedEssay(m,i,j)?'我的作答':'未作答'}</b><p class="myScript">${esc(m.text[i][j])}</p></div>
  ${p.rubric.map(([pts,answer],u)=>`<label><input type="checkbox" data-rubric="${i}-${j}-${u}" ${timedMarker(m,i,j,u)?'checked':''} ${m.scored||!timedEssay(m,i,j)?'disabled':''}><span><b>${pts} 分</b>　${esc(answer)}</span></label>`).join('')}</section>`).join('')}
  ${pmReview(q)}<div class="row footerRow">${q.refs.map(id=>href('notes/'+id,findLesson(id).name,'btn flat small')).join('')}</div>
  <details class="folds"><summary>同类历年考点与出处 ${I('chevron-down',16)}</summary>${q.related.map(id=>{const x=byId(id);return `<div class="buttons">${href('question/'+id+'/exams',x.year+' · '+x.topic,'link')}${ext(x.url,'出处','minor')}</div>`}).join('')}</details>
  </section>`
 }).join('')}
 ${items.filter(q=>!m.selected.includes(q.index)).map(q=>`<details class="panel"><summary>未选第 ${q.index+1} 题　${q.title} ${I('chevron-down',16)}</summary>
 <p class="desc">未计入成绩，可单独练习。</p>${q.parts.map((p,j)=>timedEssay(m,q.index,j)?`<h3>${p.q}</h3><p class="myScript">${esc(m.text[q.index][j])}</p>`:'').join('')}${href('question/'+q.id+'/cases','练习本题','btn small')}</details>`).join('')}
 <div class="buttons">${m.scored?href('timed','返回限时卷','btn primary'):'<button class="btn primary" data-act="finishRubric">完成自评</button>'}<button class="btn" data-act="downloadReport">保存为 Markdown</button></div>
 </div></div>`
}
function bindRubric(m){
 $$('[data-rubric]').forEach(el=>el.addEventListener('change',()=>{
  const [i,j,u]=el.dataset.rubric.split('-').map(Number);
  if(!m.selected.includes(i)||m.scored||!timedEssay(m,i,j))return;
  m.marks[i][j][u]=el.checked;save();
  $('#sum-'+i).textContent=timedScore(m,i)+' / 25';
  $('#timedTotal').innerHTML=timedTotal(m)+' <small>/ 75 分</small>';
  $('.timedSummary .meter i').style.width=pct(timedTotal(m),75)+'%'
 }))
}
actions.jumpRubric=id=>$('#rubric-'+id)?.scrollIntoView({block:'start'});
actions.finishRubric=()=>{
 const m=timedResult();if(!m||m.scored)return;
 modal('确认自评得分 '+timedTotal(m)+' / 75？',`<p class="desc">未勾选的要点按 0 分处理。确认后本次评分锁定，未得满分的题加入错题本。已提交的其他答卷不受影响。</p><div class="buttons"><button class="btn" data-act="close">继续核对</button><button class="btn primary" data-act="commitRubric">确认得分</button></div>`)
};
actions.commitRubric=()=>{
 const m=timedResult();if(!m||m.scored)return;
 m.scored=Date.now();
 for(const i of m.selected){
  const id=timedItems(track,m.key)[i].id,points=timedScore(m,i);
  results(id,points===25,'限时案例自评 '+points+' / 25');if(timedDone(m,i)>0)tick('case',id)
 }
 save();closeModal();render();toast('自评完成，已保留答卷')
};
views.timed=()=>params[0]==='run'&&db.timed?timedDesk(db.timed):params[0]==='report'&&timedResult()?timedAfter(timedResult()):timedHub();
function setupTimed(){
 if(params[0]==='run'&&db.timed)bindTimed();
 if(params[0]==='report'&&timedResult())bindRubric(timedResult())
}
function timedMD(key,mode='blank',m=null){
 const rows=timedItems(track,key),l=timedLabels(key);
 let s='# '+info.name+' · 案例限时训练 '+l+'\n\n';
 s+='**'+timedTitles[track][key]+'**　'+timedRule(track)+'。每道大题自评 25 分，三题共 75 分。练习情境、问题和自评要点为原创，关联历年题目只表示主题接近。分值不代表实际阅卷标准。\n\n';
 s+='[在线练习](https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'+track+'/timed) · [时长参考]('+formatPages.time+') · [题型参考]('+formatPages[track]+')\n\n';
 if(m)s+='本次作答 '+timedCount(m)+' / 9 问。规定 '+m.minutes+' 分钟，用时 '+mockTime(m)+'，计分题号 '+m.selected.map(i=>i+1).join('、')+'。'+(m.end?(m.scored?'自评得分 ':'自评中，当前已勾选 ')+timedTotal(m)+' / 75。':'未交卷草稿。')+'\n\n';
 const own=val=>val?val.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).split('\n').map(line=>'> '+line).join('\n'):'＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿';
 s+='## 题目\n\n';
 for(const [i,q] of rows.entries()){
  s+='### 第 '+(i+1)+' 题　'+q.title+'（'+(track==='pm'||!i?'必答':'选答')+'）\n\n';
  s+=q.context.map(a=>typeof a==='string'?a+'\n\n':paperTable(a)).join('');
  for(const [j,p] of q.parts.entries())s+='**问题 '+(j+1)+'（'+timedFull(p)+' 分）**　'+p.q+'\n\n'+own(m?.text[i][j])+'\n\n';
 }
 if(mode==='blank')return s;
 s+='## 核对与复盘\n\n先核对题号和选答范围，再逐点检查。给出合理的等价表述也可计入。未作答的小问按 0 分处理。\n\n';
 for(const [i,q] of rows.entries()){
  s+='### 第 '+(i+1)+' 题解析　'+q.title+(m?(m.selected.includes(i)?' · '+timedScore(m,i)+' / 25':' · 未选'):'')+'\n\n';
  for(let [j,p] of q.parts.entries()){
   s+='**问题 '+(j+1)+'（'+timedFull(p)+' 分）**　'+p.q+'\n\n'+p.rubric.map(([val,line],u)=>'- ['+(m&&timedMarker(m,i,j,u)?'x':' ')+'] '+val+' 分　'+line).join('\n')+'\n\n'
  }
  s+='关联讲义　'+q.refs.map(id=>'['+findLesson(id).name+'](https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'+track+'/notes/'+id+')').join(' · ')+'\n\n';
  s+='历年资料　'+q.related.map(id=>{const a=byId(id);return '['+a.year+' 年 · '+a.topic+']('+a.url+')'}).join(' · ')+'\n\n'
 }
 return s
}
actions.downloadTimed=key=>download(info.short+'-案例限时'+timedLabels(key)+'-题目.md',timedMD(key));
actions.timedDraft=()=>download(info.short+'-限时卷草稿.md',timedMD(db.timed.key,'blank',db.timed));
actions.downloadReport=()=>{const m=timedResult();if(m)download(info.short+'-案例限时'+timedLabels(m.key)+'-答卷复盘.md',timedMD(m.key,'report',m))};
