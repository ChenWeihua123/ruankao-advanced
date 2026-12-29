'use strict';
const navGroups=[
 ['学习空间',['home','layout-dashboard','学习总览'],['major','book-headphones','高项专题'],['plan','calendar-days','学习计划'],['courses','book-open','课程讲义'],['exams','files','历年真题']],
 ['专项训练',['test','clipboard-check','综合自测'],['cases','clipboard-list','案例分析'],['math','calculator','计算专练'],['recall','brain','每日默写'],['write','square-pen','论文工坊']],
 ['个人空间',['mistakes','book-x','错题本'],['saved','bookmark','收藏与笔记'],['stats','chart-no-axes-combined','学习记录'],['workbook','book-copy','打印与批改']]
];
const navItems=navGroups.flatMap(a=>a.slice(1));
const navName=s=>navItems.find(n=>n[0]===s)?.[2]||'学习总览';
function shell(){
 const path=getPage(),dark=document.documentElement.dataset.theme==='dark';
 $('#side').innerHTML=`<a class="brand" href="${address()}"><img src="media/brand.svg" alt=""><b>知序</b><span>软考高级</span></a>
 <nav aria-label="学习导航">${navGroups.map(([cat,...items])=>`<div class="navgroup"><div class="navlabel">${cat}</div>${items.filter(([key])=>key!=='major'||track==='pm').map(([key,icon,title])=>href(key==='home'?'':key,`${I(icon,19)}<span>${title}</span>${key==='mistakes'&&missed().length?`<small>${missed().length}</small>`:''}`,'navitem '+(path===key?'active':''),`title="${title}" ${path===key?'aria-current="page"':''}`)+(key==='major'?pmProjectRoute('',I('route',19)+'<span>小约的项目课</span>','navitem'):'')).join('')}</div>`).join('')}</nav>
 <div class="navbottom"><div class="miniGoal"><div class="row between"><b>${track==='pm'?'专题掌握':'讲义进度'}</b><span>${track==='pm'?pmLearned(PM.units)+" / "+PM.units.length:Object.keys(db.done).length+" / "+lessonList.length}</span></div>${track==='pm'?meter(pmLearned(PM.units),PM.units.length):meter(Object.keys(db.done).length,lessonList.length)}</div>
 <button data-act="settings" class="navitem" title="学习设置">${I('settings',19)}<span>学习设置</span></button></div>`;
 $('#topbar').innerHTML=`<div class="headleft row"><button data-act="collapse" aria-label="切换侧栏" class="iconBtn" title="切换侧栏">${I('panel-left',19)}</button><span class="slash"></span><div class="track"><button data-act="track" class="trackToggle" aria-expanded="false">${info.name} ${I('chevrons-up-down',16)}</button>
 <div id="tracks" hidden><small>切换考试资格</small>${Object.entries(trackInfo).map(([k,v])=>`<a href="#${k}" class="${k===track?'on':''}"><span>${I('graduation-cap')} ${v.name}</span>${k===track?I('check'):''}</a>`).join('')}</div></div></div>
 <div class="headright row"><button data-act="search" class="search" aria-label="全局搜索">${I('search',17)}<span>搜索课程、考点、真题</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button><button data-act="theme" class="iconBtn" title="切换${dark?'浅':'深'}色模式" aria-label="切换${dark?'浅':'深'}色模式">${I(dark?'sun':'moon',19)}</button><span class="slash"></span><button class="avatar" data-act="settings" aria-label="学习设置" title="学习设置">${esc((local.nickname||'考生').slice(0,1))}</button></div>`;
}
function tasks(){
 const l=findVideo(),first=trackCases.find(q=>!db.results[q.id])||trackCases[0];
 const goals=db.goals;
 return [
 track==='pm'?['lesson',pmActive().caption,pmResume(pmActive()),'视频微课',1]:['lesson',l.video?.title||'课程学习','video/'+l.id,'视频微课',1],
 ['case',first?.title||'案例找茬练习','cases','案例分析',goals.practice],
 ['calc',trackCalc.find(c=>c.id===info.calc)?.name||'计算专题','math','计算专练',goals.calc],
 ['recall',({pm:'核心管理理论',arch:'架构设计要点',sa:'需求分析要点'})[track],'recall','每日默写',goals.recall]
 ].map(([k,desc,path,t,goal])=>({k,desc,path,t,goal,count:activity(k),done:activity(k)>=goal||!!assigned()['check'+k]}))
}
function taskPanel(){
 let a=tasks(),n=a.filter(t=>t.done).length;
 return `<section class="panel tasks"><div class="row between"><h2>今日任务</h2><div class="row">${href('plan','30 天计划','minor')}<button data-act="plan" class="iconBtn" aria-label="设置今日任务" title="调整计划">${I('sliders-horizontal',17)}</button></div></div>
 <div class="goalLine">${meter(n,a.length)}<span>${n} / ${a.length}</span></div>
 <div class="tasklist">${a.map(o=>`<div class="taskitem ${o.done?'done':''}"><button class="checkbox" aria-label="${o.t}${o.done?'已完成':'标为完成'}" role="checkbox" aria-checked="${o.done}" data-act="task" data-id="${o.k}">${o.done?I('check',14):''}</button>${href(o.path,`<span>${o.t}</span><small>${o.done?'已完成':(o.count?o.count+' / ':'')+o.goal+({lesson:' 节',recall:' 张'}[o.k]||' 题')}</small>${I('chevron-right',15)}`,'tasklink')} </div>`).join('')}</div></section>`
}
function missed(){return Object.entries(db.results).filter(([id,v])=>v.miss&&byId(id))}
function hero(){
 if(track==='pm')return pmLead();
 const l=findVideo(),v=l.video,watch=db.watch[l.id],active=watch?.position>0&&!watch?.ended;
 return `<section class="hero panel"><img src="media/${track}.svg" class="heroArt" alt=""><div class="heroText"><div class="eyebrow">${I('circle-play',17)} ${active?'继续学习':'推荐微课'}</div>
 <h2>${esc(v.title)}</h2><div class="herometa">${l.label}　<span>${esc(l.name)}</span></div><div class="row herobuttons">${href('video/'+l.id,`${I('play',15)} ${active?'继续播放':'播放微课'}<span class="timesep"></span>${duration(v.seconds)}`,'btn primary')}${href('notes/'+l.id,'查看讲义','btn outline')}</div>
 </div></section>`
}
function dailyCard(){
 const q=todayQuestion(),s=assigned(),chosen=s.choice,answered=s.graded,hit=chosen===q.correct;
 return `<section class="panel daily" id="dayQ"><div class="row between"><h2>每日一题</h2><button class="minor" data-act="newDaily">${I('refresh-cw',14)} 换一题</button></div>
 <div class="qmeta">${tag('单选题','blue')}<span>${q.year} 年 · 考点变式</span></div>
 <p class="prompt">${esc(q.prompt)}</p><div class="options">${q.options.map((o,i)=>`<button class="opt ${answered?(i===q.correct?'good':i===chosen?'bad':''):chosen===i?'selected':''}" data-act="daily" data-id="${i}" aria-pressed="${i===chosen}" ${answered?'disabled':''}><span>${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>
 ${answered?`<div class="answerBox"><b>${hit?'回答正确':'再想一想'} · 答案 ${'ABCD'[q.correct]}</b><p>${esc(q.answer)}</p>${href('question/'+q.id+'/exams','查看考点与出处','link')}</div>`:`<button data-act="gradeDaily" class="btn full ${chosen!=null?'primary':''}" ${chosen==null?'disabled':''}>提交答案</button>`}</section>`
}
function sectionIcons(l){
 const ico={pm:['landmark','cpu','network','blocks','boxes','layers','clipboard-check','layers','scan','chart-gantt','circle-dollar-sign','badge-check','users','messages-square','shield-alert','shopping-cart','user-round-check','target','git-branch','folder-kanban','chart-line','building','briefcase-business','scale','handshake','languages'],arch:['compass','cpu','server','lock','blocks','database','boxes','target','shield-check','git-branch','network','landmark','layers','cloud','workflow','cpu','messages-square','shield','database','file-pen-line'],sa:['compass','sigma','server','network','database','building','blocks','folder-kanban','shield','workflow','clipboard-list','boxes','pen-tool','clipboard-check','monitor','panels-top-left','cpu','app-window','database','network','waypoints','square-pen']};
 const special={'18a':'users','18b':'contact-round','18c':'git-branch','18d':'calendar','18e':'briefcase-business','18f':'package','18g':'gauge','18h':'shield-alert','6b':'server','10a':'git-fork','10b':'circle-dollar-sign','11a':'message-circle','11b':'users','11c':'boxes','11d':'workflow','11e':'clipboard-check'};
 return special[l.n]||ico[l.track][l.num-1]||'book-open'
}
function lessonLine(l){
 let count=l.track==='pm'?processText.filter(x=>x[0]===l.n).length:0;
 const v=l.video,progress=db.done[l.id]?'已掌握':db.watch[l.id]?.position?'学习中':'未学习';
 return href('notes/'+l.id,`<span class="tileIcon">${I(sectionIcons(l),23)}</span><div class="rowmain"><b>${l.name}</b><div class="details"><span>${l.label}</span>${count?`<span>${count} 个过程</span>`:''}${v?`<span>${I('circle-play',13)} ${duration(v.seconds)}</span>`:''}</div></div>
 <span class="rowend ${db.done[l.id]?'mastered':''}">${db.done[l.id]?I('circle-check',16):''}${progress}</span>${I('chevron-right',17)}`,'lessonLine')
}
function topics(){
 const m=+state.topic||0,ls=info.clusters[m].map(n=>findLesson(track+n));
 return `<section class="panel topics"><div class="row between"><h2>核心专题</h2><div class="row"><button class="minor" data-act="openRoad">全书框架</button><span class="slash"></span><button class="minor" data-act="allLessons">全部课程 ${I('chevron-right',15)}</button></div></div>
 ${tabs(info.topic.map((t,i)=>[i,t]),m,'topic')}<div class="topicList">${ls.map(lessonLine).join('')}</div></section>`
}
function home(){
 const d=new Date(),week='日一二三四五六'[d.getDay()];
 return `<div class="pageTitle"><h1>学习总览</h1><div class="date">${I('calendar-days',16)} ${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日<span>星期${week}</span></div></div>
 <div class="homegrid">${hero()}${taskPanel()}${topics()}<div class="rightcol">${dailyCard()}
 <section class="panel compact"><div class="row between"><h2>近五年考点</h2>${href('exams','查看全部 '+I('chevron-right',14),'minor')}</div>
 ${[2026,2025,2024,2023,2022].map(y=>href('exams/'+y,`<span>${y} 年</span><small>${trackArchive.filter(t=>t.year===y).length} 条</small>${I('chevron-right',15)}`,'yearRow')).join('')}</section></div>
 </div>`
}
views.home=home;
function swapDaily(){$('#dayQ').outerHTML=dailyCard()}
Object.assign(actions,{
 collapse(){document.body.classList.toggle(matchMedia('(max-width: 920px)').matches?'openMenu':'smallside')},
 theme(){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('zx-theme',d.dataset.theme)}catch{}shell()},
 track(){const el=$('#tracks');el.hidden=!el.hidden;$('.trackToggle').setAttribute('aria-expanded',String(!el.hidden))},
 task(id){const a=assigned(),k='check'+id;const x=tasks().find(o=>o.k===id);if(x.count>=x.goal){toast('练习已实际完成，记录已保留。');return}a[k]=!a[k];save();$('.tasks').outerHTML=taskPanel()},
 daily(id){if(assigned().graded)return;assigned().choice=Number(id);save();swapDaily()},
 gradeDaily(){const s=assigned(),q=todayQuestion();if(s.graded||s.choice==null)return;s.graded=true;results(q.id,q.correct===s.choice,q.options[s.choice]);tick('quiz',q.id);shell();swapDaily()},
 newDaily(){const s=assigned();s.offset=(s.offset||0)+1;delete s.choice;delete s.graded;save();swapDaily()},
 plan(){modal('调整每日任务',`<form id="planForm"><p class="muted">每天学习一节课。其余任务可调整数量，已完成的练习会自动计入。</p>${[['practice','案例分析',8],['calc','计算专练',12],['recall','每日默写',20]].map(([k,t,max])=>`<label class="editLine">${t}<input type="number" min="1" max="${max}" required name="${k}" value="${db.goals[k]}"></label>`).join('')}<div class="buttons"><button class="btn primary">保存计划</button></div></form>`);$('#planForm').onsubmit=e=>{e.preventDefault();for(let [k,v] of new FormData(e.target)){db.goals[k]=Number(v)}save();closeModal();render(false)}}
});
function render(top=true){
 if(typeof cleanupView==='function') cleanupView();
 const seg=location.hash.slice(1).split('/');
 let k=Object.hasOwn(trackInfo,seg[0])?seg[0]:local.lastTrack;
 if(!Object.hasOwn(trackInfo,k))k='pm';
 if(track!==k||!db){for(const name of Object.keys(state))delete state[name];setTrack(k)}
 if(top)state.revealedUnit='';
 section=seg[1]||'home';params=seg.slice(2).map(x=>x.replace(/[^A-Za-z0-9_-]/g,''));
 if(!Object.hasOwn(views,section)||section==='major'&&track!=='pm')section='home';
 if(section==='home'||section==='plan'||(section==='major'&&!params.length))state.pmDayBack=null;
 if(['home','stats','write','exams','math','courses','cases','saved','mistakes'].includes(section))state.planContext=null;
 closeModal();document.body.classList.remove('openMenu');shell();
 let view=views[section]();
 $('#content').innerHTML=routeReturn()+(view??empty('没有找到这一页',href('','回到学习总览','btn')));
 document.title=navName(getPage())+' · '+info.name+' · 知序';
 if(top){window.scrollTo(0,0);$('#content').focus({preventScroll:true})}
 if(typeof bindView==='function')bindView();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,.iconBtn');
 if(!e.target.closest('.track')&&$('#tracks')&&!$('#tracks').hidden)actions.track();
 if(e.target===$('#veil'))document.body.classList.remove('openMenu');
 if(!b)return;
 if(b.matches('a[href^="#"]')){if(track==='pm'&&section==='major'&&params[0]==='schedule'&&b.closest('.pmGrid')&&!b.hash.startsWith('#pm/major/schedule')){
  state.pmDayBack=[pmCountDays(+params[1]),Number($('.pmDayActive')?.textContent)||1];state.planContext=null
 }if(section==='plan'&&b.closest('.planMain')&&b.hash.split('/')[1]!=='plan')state.planContext=choosePlanDay();if(b.hash==='#content'){e.preventDefault();$('#content').focus();return}closeModal();document.body.classList.remove('openMenu');if(location.hash===b.hash){e.preventDefault();render(true)}return}
 const d=b.dataset;
 if(d.star){db.stars[d.star]?delete db.stars[d.star]:db.stars[d.star]=Date.now();save();toast(db.stars[d.star]?'已加入收藏':'已取消收藏');b.outerHTML=heart(d.star);if(section==='saved')render(false);return}
 if(d.set){
  if(d.set==='workTab'){history.replaceState(null,'',address('workbook'+(d.val==='book'?'':'/'+d.val)));render(false);return}
  state[d.set]=d.val;
  if(d.set==='topic'){$('.topics').outerHTML=topics();return}
  if(d.set==='scriptTone'||d.set==='videoTab'){swapVideoTab();return}
  if(d.set==='studyTab'){switchStudy();return}
  if(d.set==='paperTab'){syncPaperTab();return}
  render(false);return
 }
 if(d.act&&actions[d.act]){e.preventDefault();actions[d.act](d.id,b,e)}
});
document.addEventListener('input',e=>{
 const d=e.target.dataset;
 if(['notes','drafts','questions'].includes(d.store)){db[d.store][d.id]=e.target.value;save()}
 if(d.query){state[d.query]=e.target.value;if(!pmFilter(d.query))filterPage(d.query)}
})
document.addEventListener('change',e=>{const k=e.target.dataset.select;if(k){state[k]=e.target.value;render(false)}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){document.body.classList.remove('openMenu');if(!$('#tracks').hidden)actions.track()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();actions.search()}
})
$('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}})
window.addEventListener('hashchange',()=>render());
window.addEventListener('pagehide',()=>{if(typeof cleanupView==='function')cleanupView();save()})
window.addEventListener('pageshow',e=>{if(e.persisted&&typeof bindView==='function')bindView()})
render();
