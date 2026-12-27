'use strict';
const planStages=['建立框架','攻克核心','专题应用','跨章练习','整卷复盘'];
function routeList(k=track){
 const ls=routeText[k].trim().split('\n').map((line,i)=>{
  const [nums,focus,calc,name,goal]=line.split('|');
  let target=focus==='test'?null:focus[0]==='p'?paperTopics.find(t=>t.id===focus):[...caseBank,...archive].find(v=>v.id===k+focus);
  const practice=focus==='test'?'全卷自测 · 75 题':focus[0]==='p'?'论文 · '+target.title:focus[0]==='y'?target.year+' 年考点变式 · '+target.topic:'专项案例 · '+target.title;
  const taskPath=focus==='test'?'test':focus[0]==='p'?'compose/'+target.id:'question/'+target.id+'/'+(focus[0]==='y'?'exams':'cases');
  const refs=nums.split(',').map(t=>k+t);
  return {day:i+1,name,goal,refs,study:refs.map(id=>findLesson(id)),focus,practice,target,taskPath,calc:calcTypes.find(x=>x.id===calc),num:'m_'+calc+'_'+(10100*(i+1)+({pm:8,arch:9,sa:10})[k]),deck:[]}
 });
 const pool=reviewCards.filter(c=>c.track===k);
 const used=new Set();
 // 每章初次出现时先安排本章卡，再补上未学过的其他卡；余下位置间隔复习。
 for(const day of ls){
  const items=pool.filter(c=>day.refs.includes(c.ref)&&!used.has(c.id));
  for(const item of items.slice(0,5)){day.deck.push(item);used.add(item.id)}
 }
 for(const day of ls){
  const draft=pool.filter(c=>!used.has(c.id)).sort((a,b)=>distance(day,a)-distance(day,b));
  function distance(d,c){
   const i=ls.findIndex(o=>o.refs.includes(c.ref))+1;
   return i>d.day?30+i-d.day:d.day-i
  }
  for(const c of draft.slice(0,5-day.deck.length)){day.deck.push(c);used.add(c.id)}
 }
 const firstDay=c=>ls.find(r=>r.deck.includes(c))?.day;
 for(const day of ls){
  const again=shuffle(pool.filter(c=>!day.deck.includes(c)),day.day*35159).sort((a,b)=>Math.abs(firstDay(a)-day.day+7)-Math.abs(firstDay(b)-day.day+7));
  day.deck.push(...again.slice(0,5-day.deck.length))
 }
 return ls
}
function routeMD(k=track,progress=false){
 const ls=routeList(k);
 return '# '+trackInfo[k].name+' · 30 天学习计划\n\n每个学习日先读讲义，再闭卷复述 5 个条目，做一组案例或写作任务，最后核对计算。时间紧时先保留案例与订正。顺序可调整，无需连续签到。\n\n'+ls.map((d,i)=>`${i%7===0?'## '+(1+Math.floor(i/7))+'　'+planStages[Math.floor(i/7)]+'\n\n':''}### 第 ${pad(d.day)} 天　${d.name}\n\n- [${progress&&db.planDays[d.day]?'x':' '}] ${d.goal}\n- 讲义　${d.study.map(l=>l.name).join('、')}\n- 闭卷训练　${d.practice}\n- 计算　${d.calc.name}\n- 默写　${d.deck.map(c=>c.prompt).map((t,j)=>'\n  '+(j+1)+'. '+t).join('')}\n\n`).join('')
}
const nextPlanDay=()=>Array.from({length:30},(_,i)=>i+1).find(i=>!db.planDays[i])||30;
function choosePlanDay(){return /^[1-9]\d?$/.test(params[0])&&+params[0]<=30?Number(params[0]):state.routeDay||nextPlanDay()}
function routeContent(day){
 const {study,deck,practice,taskPath,num,calc,target,day:d}=day;
 const reading=study.filter(l=>db.done[l.id]).length,recited=deck.filter(c=>db.reviews[c.id]).length;
 const status=day.focus==='test'?db.history.some(m=>m.order.length===75)?'已交卷':'待自测':day.focus[0]==='p'?db.essays[target.id]?.text?'已起草':'待练笔':db.results[target.id]?db.results[target.id].miss?'待订正':'已通过':'待作答';
 const block=(icon,title,state,content)=>`<div class="planPart"><div class="row between"><h3>${I(icon,17)} ${title}</h3><small>${state}</small></div>${content}</div>`;
 return `<article class="panel planMain">
 <div class="row between">${tag('第 '+pad(d)+' 天','blue')}<small>${planStages[Math.floor((d-1)/7)]}　/　${db.planDays[d]?'完成于 '+db.planDays[d]:'自主安排'}</small></div>
 <h1>${day.name}</h1><p>${day.goal}</p>
 ${block('book-open','读讲义',reading+' / '+study.length+' 篇已掌握',study.map(l=>`<div class="row between planItem">${href('notes/'+l.id,l.name+I('chevron-right',14),'lineLink')}<div class="row">${l.video?href('video/'+l.id,I('circle-play',16)+' '+duration(l.video.seconds),'minor'):''}${crossData(l.id)?href('cross/'+l.id,'项目串讲','link'):''}</div></div>`).join(''))}
 ${block('brain','闭卷默写',recited+' / 5 张练过',`<details><summary>查看本组问题 ${I('chevron-down',14)}</summary><ol>${deck.map(c=>`<li>${href('recall/'+c.id,esc(c.prompt))}</li>`).join('')}</ol></details><button class="btn small" data-act="planRecall" data-id="${d}">开始 5 张默写</button>`)}
 ${block('clipboard-check','独立作答',status,href(taskPath,practice+I('chevron-right',15),'lineLink'))}
 ${d>=29?href('timed','加练 · 案例限时卷','lineLink blue'):''}
 ${block('calculator','做一道计算',db.results[num]?db.results[num].miss?'待订正':'已通过':'待作答',href('number/'+num,calc.name+I('chevron-right',15),'lineLink'))}
 <div class="row between planEnd">
 <button class="btn ${db.planDays[d]?'flat':'primary'}" data-act="planToggle" data-id="${d}">${I('circle-check',17)} ${db.planDays[d]?'本日已完成 · 撤销':'标记本日完成'}</button>
 ${d===30?href('mistakes','回到错题本 '+I('arrow-right',15),'link'):href('plan/'+(d+1),'下一天 '+I('arrow-right',15),'link')}
 </div></article>`
}
views.plan=()=>{
 const ls=routeList(),n=Object.keys(db.planDays).length,day=choosePlanDay();
 state.routeDay=day;state.planContext=null;
 return heading('30 天学习计划','按学习日安排，可跳天。单项状态取自过往记录，整天完成由你确认。',`<div class="buttons">${track==='pm'?href('major/schedule','高项全书 30 / 60 天','btn primary'):''}<button class="btn" data-act="downloadRoute">${I('download',16)} 导出计划</button></div>`)+
 `<div class="planGrid"><aside class="panel sideBox">
 <div class="row between"><h3>学习日</h3><small>完成 ${n} / 30 天</small></div>${meter(n,30)}
 <div class="planPicker">${ls.map(o=>href('plan/'+o.day,`${pad(o.day)}${db.planDays[o.day]?I('check',11):''}`,(day===o.day?'active ':'')+(db.planDays[o.day]?'done':''),`title="第 ${o.day} 天 · ${o.name}" aria-label="第 ${o.day} 天，${o.name}${db.planDays[o.day]?'，已完成':''}" ${day===o.day?'aria-current="step"':''}`)).join('')}</div>
 <p class="desc">本阶段 · ${planStages[Math.floor((day-1)/7)]}</p>
 <div class="stageLessons">${ls.filter(t=>Math.floor((t.day-1)/7)===Math.floor((day-1)/7)).map(d=>href('plan/'+d.day,pad(d.day)+'　'+d.name,'lineLink'+(d.day===day?' blue':''))).join('')}</div>
 ${n===30?href('stats','查看学习记录','link'):href('plan/'+nextPlanDay(),'回到首个未完成日','link')}
 </aside>${routeContent(ls[day-1])}</div>`
};
actions.planToggle=id=>{const d=+id;if(db.planDays[d])delete db.planDays[d];else db.planDays[d]=dateKey();save();render(false)};
actions.downloadRoute=()=>download(info.short+'-30天学习计划.md',routeMD(track,true));
actions.planRecall=id=>{
 const ls=routeList(),day=ls[+id-1];if(!day)return;
 state.deckRun=day.deck.map(c=>c.id);state.deckDone=[];state.planContext=+id;
 go('recall/'+day.deck[0].id+'/set')
};
function routeReturn(){
 if(track==='pm'&&state.pmDayBack&&!(section==='major'&&params[0]==='schedule')&&!['home','plan'].includes(section))return `<div class="returnRoute">${href(pmDayPath(...state.pmDayBack),I('calendar-days',15)+' 返回高项全书计划 · 第 '+state.pmDayBack[1]+' 天','minor')}<button data-act="closeRoute" class="iconBtn" aria-label="关闭返回提示">${I('x',14)}</button></div>`;
 const m=state.planContext;
 if(!m||['home','plan'].includes(section))return '';
 return `<div class="returnRoute">${href('plan/'+m,I('calendar-days',15)+' 返回学习计划 · 第 '+pad(m)+' 天','minor')}<button data-act="closeRoute" class="iconBtn" aria-label="收起返回学习计划的提示">${I('x',14)}</button></div>`
}
actions.closeRoute=()=>{state.pmDayBack=null;state.planContext=null;$('.returnRoute')?.remove()};
