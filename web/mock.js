'use strict';
const mockPick=k=>drills.filter(x=>x.track===k);
const mockRows=m=>m.order.map((id,i)=>{const q=byId(id),choice=m.answers[i];return {q,i,choice,hit:choice===q.correct,flag:m.flags.includes(i)}});
const mockCount=m=>m.answers.filter(x=>x!=null).length;
const mockHits=m=>mockRows(m).filter(x=>x.hit).length;
const mockTime=m=>duration(Math.floor(m.elapsed/1000));
const roundLabel=s=>s.printed?'纸质答题卡':(savedPaperOrder(s)?'纸面题序 · ':'')+'用时 '+mockTime(s);
const mockAction=(id,cls,t,disabled=false)=>`<button class="btn ${cls}" data-act="mockStart" data-id="${id}" ${disabled?'disabled':''}>${t}</button>`;
function importRound(s,k,submitted,assert){
 const ids=mockPick(k).map(q=>q.id),int=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 assert(s&&Object.getPrototypeOf(s)===Object.prototype&&Array.isArray(s.order)&&s.order.length>0&&s.order.length<=ids.length);
 const n=s.order.length;
 assert(uniq(s.order).length===n&&s.order.every(v=>ids.includes(v)));
 assert(Array.isArray(s.answers)&&s.answers.length===n&&s.answers.every(v=>v===null||int(v,3)));
 assert(Array.isArray(s.flags)&&s.flags.length<=n&&s.flags.every(v=>int(v,n-1))&&int(s.pos,n-1)&&int(s.elapsed,31536e6)&&int(s.start,864e13));
 if(submitted)assert(int(s.end,864e13)&&s.end>0);
 return {printed:!!(submitted&&s.printed&&savedPaperOrder(s,k)),order:s.order,answers:s.answers,flags:uniq(s.flags),pos:s.pos,elapsed:s.elapsed,start:s.start,end:submitted?s.end:0}
}
function mockHome(){
 const all=mockPick(track),m=db.mock,wrong=all.filter(q=>db.results[q.id]?.miss);
 const topics=lessonList.filter(l=>all.some(q=>q.refId===l.id)),id=state.mockRef||topics[0].id;
 const subs=all.filter(q=>q.refId===id);
 const modes=[['15','快速摸底','抽取 15 题','先做没练过的题，检查一组知识点。'],['30','阶段测验','抽取 30 题','混合各章，先标记有疑问的题再回看。'],['75','全卷自测','全部 75 题','覆盖本方向全部原创单选题，随机排序。']];
 return heading('综合自测',info.name+' · 75 道原创单选题。每题 1 分，交卷后查看逐题解析与错题分布。',href('exams','查看历年考点','minor'))+
 `<div class="stack mockHome">${track==='pm'?pmSession.promo():''}
 ${m?`<section class="panel mockResume"><div><div class="row">${tag('进行中','blue')}<h2>已答 ${mockCount(m)} / ${m.order.length} 题</h2></div>${meter(mockCount(m),m.order.length)}<small>已用时 ${mockTime(m)}　标记 ${m.flags.length} 题　离开时自动暂停</small></div><div class="buttons"><button data-act="mockDiscard" class="btn flat">放弃本次</button>${href('test/run','继续作答','btn primary')}</div></section>`:
 `<div class="testModes">${modes.map(([id,t,n,d],i)=>`<section class="panel"><div class="row between"><span class="tileIcon">${I(['timer','layers','files'][i],22)}</span>${tag(n)}</div><h2>${t}</h2><p class="desc">${d}</p>${mockAction(id,i===0?'primary':'','开始答题')}</section>`).join('')}</div>
 <section class="panel testTopic"><h3>按章练习</h3><div class="buttons">${select('mockRef',topics.map(l=>[l.id,l.name+' · '+all.filter(q=>q.refId===l.id).length+' 题']),id,'选择讲义')}${mockAction('chapter','','练习 '+subs.length+' 题')}${mockAction('wrong','flat',I('rotate-ccw',16)+' 重练待巩固 '+wrong.length+' 题',!wrong.length)}</div></section>`}
 <section class="panel testTopic"><h3>小节辨析</h3><div class="buttons"><small>每个教材小节一道判断题 · 已练 ${sectionList().filter(sectionResult).length} / ${sectionList().length} 节</small>${href('check','按小节自测 '+I('chevron-right',14),'btn small flat')}</div></section>
 <section class="panel testTopic"><h3>纸质卷批改</h3><div class="buttons">${printLink(track,'下载练习册','btn small')}${m?'':mockAction('print','small','按纸面题序作答')}<button class="btn small flat" data-act="workEntry">录入纸面答案</button></div></section>
 <section class="panel testHistory"><div class="row between"><h2>自测记录</h2><small>保留最近 30 份答卷</small></div>
 ${db.history.length?db.history.map(s=>href('test/report/'+s.end,`<div class="rowmain"><b>${s.order.length} 题自测</b><div class="details"><span>${new Date(s.end).toLocaleString('zh-CN',{hour12:false})}</span><span>${roundLabel(s)}</span><span>${s.order.length-mockCount(s)} 题未答</span></div></div><strong>${mockHits(s)} / ${s.order.length}</strong>${I('chevron-right',16)}`,'lessonLine')).join(''):'<p class="desc">完成第一次自测后，可以在这里查看成绩、原选项与关联讲义。</p>'}</section>
 <small>计时仅供训练参考。可随时离开再继续，未作答的题不计分。题型和题量按练习需要安排，正式考试以当期通知为准。</small></div>`
}
function mockSheet(m){
 const n=m.order.length,done=mockCount(m);
 return `<div class="row between"><h3>答题卡</h3><small>${done} / ${n} 已答</small></div>${meter(done,n)}
 <div class="sheetLegend"><span><i class="answered"></i>已答</span><span><i></i>未答</span><span><i class="flagged"></i>标记 ${m.flags.length}</span></div>
 <div class="testSheet">${m.order.map((id,i)=>`<button class="${m.answers[i]!=null?'answered':''} ${m.flags.includes(i)?'flagged':''}" data-act="mockJump" data-id="${i}" aria-current="${i===m.pos?'step':'false'}" aria-label="第 ${i+1} 题，${m.answers[i]!=null?'已答':'未答'}${m.flags.includes(i)?'，已标记':''}">${i+1}</button>`).join('')}</div>
 <div class="buttons"><button data-act="mockSkip" class="minor" ${done===n?'disabled':''}>跳至未答</button><button data-act="mockMarked" class="minor" ${!m.flags.length?'disabled':''}>查看标记</button></div>`
}
function mockRun(m){
 const i=m.pos,q=byId(m.order[i]),n=m.order.length,flag=m.flags.includes(i);
 return `<div class="row between mockLine">${href('test',I('chevron-left',16)+' 暂停并返回','minor')}<div class="row"><span class="runTime">${I('timer',17)} <time id="mockTime">${mockTime(m)}</time></span><button class="btn" data-act="mockConfirm">交卷</button></div></div>
 <div class="reader mockDesk"><section class="panel article practice">
 <div class="row between"><div class="row">${tag(savedPaperOrder(m)?'纸面题序':'单选题','blue')}<small>第 ${i+1} / ${n} 题</small></div><div class="row"><button class="minor" data-act="mockFlag" aria-pressed="${flag}">${I('bookmark',16)}${flag?'取消标记':'标记本题'}</button>${heart(q.id)}</div></div>
 <h1 class="testPrompt">${esc(q.prompt)}</h1>
 <div class="options">${q.options.map((o,j)=>`<button class="opt ${j===m.answers[i]?'selected':''}" data-id="${j}" data-act="mockAnswer" aria-pressed="${j===m.answers[i]}"><span>${'ABCD'[j]}</span>${esc(o)}</button>`).join('')}</div>
 <div class="buttons between footerRow"><button data-act="mockJump" data-id="${i-1}" class="btn" ${i?'':'disabled'}>${I('chevron-left',16)} 上一题</button><button data-act="mockClear" class="minor" ${m.answers[i]==null?'disabled':''}>清除选择</button>${i===n-1?'<button data-act="mockConfirm" class="btn primary">检查并交卷</button>':`<button class="btn primary" data-act="mockJump" data-id="${i+1}">下一题 ${I('chevron-right',16)}</button>`}</div>
 <small class="keyHint">按 A 至 D 选择答案，按左右方向键切题。切换页面后保留作答。</small>
 </section><aside class="panel sideBox mockAside">${mockSheet(m)}</aside></div>`
}
function mockReport(s){
 const rows=mockRows(s),n=rows.length,hits=rows.filter(x=>x.hit).length,skip=n-mockCount(s),miss=n-hits-skip,bad=rows.filter(x=>!x.hit);
 const group=uniq(bad.map(x=>x.q.refId)).map(id=>[findLesson(id),bad.filter(x=>x.q.refId===id).length]).sort((a,b)=>b[1]-a[1]);
 const filt=state.resultTab||'all',show=rows.filter(x=>filt==='wrong'?!x.hit&&x.choice!=null:filt==='empty'?x.choice==null:filt==='flag'?x.flag:true);
 return crumb('test','综合自测')+heading('自测报告',info.name+' · '+new Date(s.end).toLocaleString('zh-CN',{hour12:false})+' · '+roundLabel(s),db.mock?href('test/run','继续当前自测','btn'):bad.length?mockAction('redo','primary','重练错题和未答题 '+bad.length):mockAction('again','primary','再做一遍'))+
 `<div class="stack">
 <section class="panel resultHead"><div><strong>${hits} <small>/ ${n} 分</small></strong>${meter(hits,n)}<small>得分率 ${pct(hits,n)}%</small></div><div class="scoreCells">${[['答对',hits],['答错',miss],['未答',skip],['标记',s.flags.length]].map(([t,num])=>`<div><b>${num}</b><small>${t}</small></div>`).join('')}</div></section>
 ${bad.length?`<section class="panel reportReview"><h3>优先复习</h3><p class="desc">依错题与未答题数排序。答错的题已存入错题本，未答题只在这份报告里标出。</p><div class="buttons">${group.map(([l,count])=>href('notes/'+l.id,esc(l.name)+' · '+count+' '+I('chevron-right',14),'btn')).join('')}</div></section>`:'<div class="notice">全答对了。可以把有标记的题再看一次，确认判断依据。</div>'}
 <div class="row between"><h2>逐题复盘</h2>${tabs([['all','全部 '+n],['wrong','答错 '+miss],['empty','未答 '+skip],['flag','标记 '+s.flags.length]],filt,'resultTab')}</div>
 ${show.length?`<div class="panel testReview">${show.map(({q,i,choice,hit,flag},j)=>`<details ${j===0?'open':''}><summary><span class="testNum ${hit?'correct':choice!=null?'incorrect':''}">${pad(i+1)}</span><b>${esc(q.prompt)}</b>${flag?I('bookmark',15):''}<small>${hit?'答对':choice!=null?'答错':'未答'}</small>${I('chevron-down',15)}</summary>
 <div class="testExplain"><div class="options">${q.options.map((o,z)=>`<div class="opt ${z===q.correct?'good':z===choice?'bad':''}"><span>${'ABCD'[z]}</span>${esc(o)}${z===q.correct?'　✓':''}${z===choice?'　（已选）':''}</div>`).join('')}</div>
 <div class="answerBox"><b>正确答案 ${'ABCD'[q.correct]}　${choice==null?'本题未答':'你的选择 '+ 'ABCD'[choice]}</b><p>${esc(q.answer)}</p></div>${pmReview(q)}<div class="row between">${href('notes/'+q.refId,esc(q.topic),'link')}<div class="row">${href(recordLink(q),'单独重练','minor')}${heart(q.id)}</div></div></div></details>`).join('')}</div>`:empty('没有符合条件的题目。')}
 </div>`
}
function mockOld(){return db.history.find(s=>String(s.end)===params[1])}
views.test=()=>params[0]==='run'&&db.mock?mockRun(db.mock):params[0]==='report'&&mockOld()?mockReport(mockOld()):mockHome();
let syncRound;
function initMock(){
 if(params[0]!=='run'||!db.mock){if(params[0]!=='report')state.resultTab='all';return}
 const m=db.mock;
 let last=Date.now(),active=!document.hidden;
 syncRound=()=>{
  const now=Date.now();
  if(active)m.elapsed+=Math.max(0,now-last);
  active=!document.hidden;last=now;
  const t=$('#mockTime');if(t)t.textContent=mockTime(m)
 };
 const iv=setInterval(()=>{syncRound();if(Math.floor(m.elapsed/1000)%10===0)save()},1000);
 const hide=()=>{syncRound();save()};
 const key=e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||$('#dialog').open||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if(/^[a-d1-4]$/.test(k)){e.preventDefault();actions.mockAnswer(/[a-d]/.test(k)?'abcd'.indexOf(k):Number(k)-1)}
  if(k==='arrowleft'||k==='arrowright'){e.preventDefault();actions.mockJump(m.pos+(k==='arrowleft'?-1:1))}
 };
 document.addEventListener('visibilitychange',hide);document.addEventListener('keydown',key);
 cleanups.push(()=>{clearInterval(iv);document.removeEventListener('visibilitychange',hide);document.removeEventListener('keydown',key);hide();syncRound=null})
}
actions.mockStart=id=>{
 if(db.mock){go('test/run');return}
 const all=mockPick(track),seed=Date.now()%4294967296;
 let order;
 if(id==='print')order=booklets[track].paper.map(byId);
 else if(id==='wrong')order=all.filter(q=>db.results[q.id]?.miss);
 else if(id==='chapter'){const ref=state.mockRef||lessonList.find(l=>all.some(q=>q.refId===l.id)).id;order=all.filter(q=>q.refId===ref)}
 else if(['again','redo'].includes(id)){const last=mockOld();if(!last)return;order=mockRows(last).filter(x=>id==='again'||!x.hit).map(x=>x.q)}
 else if(['15','30','75'].includes(id)){order=shuffle(all,seed);if(id==='15')order.sort((a,b)=>Number(!!db.results[a.id])-Number(!!db.results[b.id]));order=order.slice(0,+id)}
 if(!order?.length)return;
 const n=order.length;
 db.mock={order:(id==='print'?order:shuffle(order,seed+808)).map(q=>q.id),answers:Array(n).fill(null),flags:[],pos:0,elapsed:0,start:Date.now(),end:0};
 save();go('test/run')
};
actions.mockJump=id=>{
 const m=db.mock,i=+id;
 if(!m||!Number.isInteger(i)||i<0||i>=m.order.length)return;
 m.pos=i;save();render()
};
function changeChoice(v){
 const m=db.mock;if(!m)return;
 m.answers[m.pos]=v;
 $$('[data-act=mockAnswer]').forEach((el,i)=>{el.classList.toggle('selected',i===v);el.setAttribute('aria-pressed',String(i===v))});
 $('[data-act=mockClear]').disabled=v==null;
 $('.mockAside').innerHTML=mockSheet(m);save()
}
actions.mockClear=()=>changeChoice(null);
actions.mockAnswer=id=>changeChoice(+id);
actions.mockFlag=(id,b)=>{
 const m=db.mock;
 if(!m)return;
 const j=m.flags.indexOf(m.pos);if(j<0)m.flags.push(m.pos);else m.flags.splice(j,1);
 b.setAttribute('aria-pressed',String(j<0));b.innerHTML=I('bookmark',16)+(j<0?'取消标记':'标记本题');
 $('.mockAside').innerHTML=mockSheet(m);save()
};
function mockNext(match){
 const m=db.mock;
 for(let z=1;z<=m.order.length;z++){const i=(z+m.pos)%m.order.length;if(match(i)){closeModal();actions.mockJump(i);break}}
}
actions.mockSkip=()=>mockNext(i=>db.mock.answers[i]==null);
actions.mockMarked=()=>mockNext(i=>db.mock.flags.includes(i));
actions.mockDiscard=()=>modal('放弃这次自测？','<p class="desc">将清除这份未交答卷。以前的成绩、错题与笔记都会保留。</p><div class="buttons"><button class="btn" data-act="close">取消</button><button class="btn primary" data-act="mockDrop">确认放弃</button></div>');
actions.mockDrop=()=>{db.mock=null;save();closeModal();go('test')};
actions.mockConfirm=()=>{
 const m=db.mock,skip=m.order.length-mockCount(m);
 modal('确认交卷？',`<p class="desc">已答 ${mockCount(m)} 题，标记 ${m.flags.length} 题。${skip?'还有 '+skip+' 题未答，按 0 分处理，可在报告中补练。':'已完成全部题目。'}交卷后可以查看逐题解析。</p><div class="buttons"><button class="btn" data-act="close">继续检查</button>${skip?'<button class="btn" data-act="mockSkip">查看未答题</button>':''}<button class="btn primary" data-act="mockSubmit">确认交卷</button></div>`)
};
actions.mockSubmit=()=>finishMock(db.mock,false);
function finishMock(m,printed){
 if(!m||m.end)return;
 cleanupView();m.end=Date.now();m.printed=!!printed;
 const d=learnData();d.quiz??=[];
 for(const {q,choice,hit} of mockRows(m)){
  if(choice==null)continue;
  const r=db.results[q.id]||{attempts:0,wrong:0};
  db.results[q.id]={attempts:r.attempts+1,wrong:r.wrong+Number(!hit),miss:!hit,last:m.end,note:q.options[choice]};
  if(!d.quiz.includes(q.id))d.quiz.push(q.id);
  db.recent=uniq([q.id,...db.recent]).slice(0,40)
 }
 db.history=[m,...db.history].slice(0,30);if(!printed)db.mock=null;state.resultTab='all';save();closeModal();go('test/report/'+m.end)
};
