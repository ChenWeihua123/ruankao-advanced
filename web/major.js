'use strict';
const PM=pmSeries;
const pmDash=c=>String(c).replaceAll('.','-');
const pmCode=s=>String(s||'').replaceAll('-','.');
const pmFind=c=>PM.units.find(u=>u.code===c);
const pmById=id=>PM.units.find(u=>u.id===id);
const pmChapters=Object.keys(PM.titles).map(Number);
const pmClasses=pmChapters.map(n=>{
 const a=PM.units.filter(u=>u.chapter===n);
 return {n,name:PM.titles[n],a,groups:uniq(a.map(u=>u.section)),work:a.find(u=>u.exercise)}
});
const pmSections=Object.keys(PM.sections).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const pmUnits=g=>PM.units.filter(u=>u.section===g);
const pmCalc={
 '7.2':['npv','roi'],'9.6':['estimate'],'10.4':['workvalue'],'10.5':['float','aoa'],'10.6':['pert','probability','estimate'],'10.7':['cpm','crash','aoa'],'10.8':['evm','workvalue'],'10.9':['cpm','crash'],
 '11.1':['baseline','roi'],'11.3':['evm'],'11.4':['estimate','cpq'],'11.5':['baseline','monthly'],'11.6':['evm','forecast','workvalue'],'11.7':['baseline','evm','forecast'],'12.3':['cpq'],'12.6':['cpq'],'13.4':['staff','assign'],'13.5':['staff'],'13.9':['staff'],'14.3':['com'],'14.6':['com'],'15.6':['emv','backward'],'15.7':['emv'],'15.11':['emv'],'16.3':['makebuy','contract'],'16.6':['contract'],'16.7':['contract'],'18.7':['evm','forecast'],'18.8':['emv'],'20.2':['portfolio'],'20.6':['portfolio'],'21.1':['npv','roi'],'21.2':['transport','assign','routing','regret','portfolio','backward'],'21.3':['npv','routing']
};
const pmAreas=[['intro',1,5,'信息化与工程'],['base',6,7,'项目概论与立项'],['process',8,17,'十大管理'],['domain',18,18,'八大绩效域'],['deep',19,21,'变更、高级管理与计算'],['org',22,24,'组织、法律与标准'],['extra',25,26,'大纲补充']];
const pmCaseNums=[...Array.from({length:18},(_,i)=>i+3),24,25];
const pmCh=n=>pmClasses[n-1];
const pmMastered=u=>!!db.mastery?.[u.id];
const pmLearned=a=>a.filter(pmMastered).length;
const pmCut=c=>PM.exam.find(x=>x.scope===c);
const pmPart=u=>PM.sections[u.section];
const pmClock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const pmPath=(u,play=false)=>'major/'+(play?'watch/':'read/')+pmDash(u.code);
const pmUnit=(u,name,cls='link',play=false)=>href(pmPath(u,play),name,cls);
const pmChapter=n=>'major/chapter/'+n;
const pmBookName=u=>PM.headings.find(x=>x.code===u.section)?.title||pmPart(u)[0];
const pmSpeeds=[.75,1,1.25,1.5,1.75,2];
const pmAtSlide=u=>db.pmBookmarks?.[u.id];
const pmBookmarkText=u=>pmAtSlide(u)?'续读第 '+(pmAtSlide(u).page+1)+' 页':'';
const pmResume=u=>pmPath(u,true)+(pmAtSlide(u)||db.watch[u.id]?.position>u.start+1&&db.watch[u.id].position<u.stop-1.5?'/resume':'');
const pmWatch=(u,t,cls='btn')=>href(pmResume(u),t,cls);
const pmDura=gs=>sum(gs.map(g=>PM.sections[g]?.[2]||0));
function pmLong(t){const n=Math.round(t/60);return n>=60?Math.floor(n/60)+' 小时 '+n%60+' 分钟':(n||1)+' 分钟'}
function pmActive(){
 const c=pmById(db.pmLast),first=PM.units.find(u=>!pmMastered(u));
 if(c&&!pmMastered(c))return c;
 if(c&&first)return PM.units.slice(PM.units.indexOf(c)+1).find(u=>!pmMastered(u))||first;
 return first||c||PM.units[0]
}
function pmRow(u,showChapter=false){
 const done=pmMastered(u),time=Number.isFinite(u.start),left=!!db.results[u.id]?.miss;
 const sub=showChapter?PM.titles[u.chapter]+' · ':'';
 return `<div class="pmUnitRow ${left?'pmMarked':''}">
 ${pmUnit(u,`<span class="pmNo">${esc(u.code)}</span><span class="pmUnitInfo"><b>${esc(u.exercise?'本章练习 · '+u.caption:u.caption)}</b>
 <span>${esc(sub+(u.exercise?'情境分析 · 3 问':u.key))}</span></span>
 <span class="pmStatus" title="${left?'待巩固':done?'已掌握':db.notes[u.id]?'已有笔记':'未掌握'}">${I(left?'rotate-ccw':done?'circle-check':db.notes[u.id]?'notebook-pen':'circle',17)}</span>`,'pmUnitMain'+(done?' pmKnown':''))}
 ${time?pmUnit(u,I('circle-play',17)+' '+pmClock(u.start),'pmTimestamp',true):''}</div>`
}
function pmProjectRoute(code='',text='小约的项目课',cls='btn small'){
 const target=typeof code==='number'?'#chapter/'+code:code?'#unit/'+encodeURIComponent(code):'';
 return '<a class="'+cls+'" href="route/index.html'+target+'" rel="noopener" target="_blank">'+text+'</a>';
}
function pmProjectEntry(){
 return '<section class="panel pmProjectEntry"><img src="route/art/mark.webp" alt="蓝色预约单小约"><div><small>独立动画课 · 10 个阶段</small><h2>小约的项目课</h2><p>三家图书馆，十二周，怎样把平均等候从 20 分钟缩短到 5 分钟？从项目目标学到交付、验收和效益复测。</p></div><div class="buttons">'+pmProjectRoute('','进入学习路线','btn primary')+pmProjectRoute(1,'按教材查找','btn')+'</div></section>';
}
// 按教材读小签的一章，或从讲义跳进这一章的相应小节。小约沿用项目路线的编号。
function pmLongFilm(id='',text='小签的项目课',cls='btn small'){
 const hash=typeof id==='number'?'#chapter='+id:id?'#section='+encodeURIComponent(id):'';
 return '<a class="'+cls+'" href="https://zhixu-pm-longform.lattercroft2.chatgpt.site/'+hash+'" rel="noopener" target="_blank">'+text+'</a>';
}
function pmLongIntro(){
 return `<section class="panel pmLongIntro" aria-label="小签的项目课">
  <img src="media/pm-longform.svg" width="54" height="54" alt="">
  <div><h2>小签的项目课</h2><p>按教材逐章讲解，24 章共约 13 小时 50 分钟。可按页码找课，边看边答题。</p></div>
  <div class="buttons">${pmLongFilm(0,I('clapperboard',16)+' 网站宣传片','btn small')}${pmLongFilm('',I('circle-play',16)+' 选章观看','btn small primary')}</div>
 </section>`
}
function pmMotion(code='',text='趣味讲义',cls='btn small'){
 const path=code?'#learn/'+encodeURIComponent(code):'';
 return '<a class="'+cls+'" href="https://zhixu-pm-motion.lattercroft2.chatgpt.site/'+path+'" rel="noopener" target="_blank">'+text+'</a>';
}
function pmMotionIntro(){
 return `<section class="panel jnCompact"><div>${I('circle-play',17)}<b>趣味讲义 · 从入门到精通</b><span>429 个单元 · 普通话动画与同步中文字幕</span></div><div class="buttons">${pmMotion('10.7.2','试看关键路径','minor')}${pmMotion('','进入动画课堂','btn small primary')}</div></section>`
}
function pmLead(){
 const active=pmActive(),done=pmLearned(PM.units),n=active.chapter;
 return `<section class="panel hero pmPrimary"><img src="media/pm.svg" class="heroArt" alt=""><div class="heroText"><div class="eyebrow">${I('book-marked',17)} 高项专题 · 第 4 版</div><h2>信息系统项目管理师</h2>
 <div class="herometa">24 章教材 · 271 个大纲考点 · ${pmSections.length} 节教材微课</div>
 <div class="buttons herobuttons">${pmProjectRoute('','小约的项目课','btn primary')}${pmLongFilm('','小签的项目课','btn outline')}${pmMotion('','趣味讲义','btn outline')}${href('major/deep','全章串讲','btn outline')}${href('major/bridge','按考纲跟学','btn outline')}${href('major','专题课程','btn outline')}${pmAtSlide(active)?pmWatch(active,pmBookmarkText(active),'btn outline'):pmUnit(active,db.pmLast?'继续学习':'从第一章学起','btn outline')}</div>
 <p class="pmContinue">${done?'已掌握 '+done+' 项　':''}${esc(active.code+' '+active.caption)}</p></div></section>`
}
function pmNav(k){
 const entries=[['','教材课程','library-big'],['deep','全章串讲','route'],['reel','视频课表','list-video'],['full','整卷训练','files'],['bridge','考纲跟学','list-tree'],['studio','案例与论文','file-pen-line'],['process','过程拆解','workflow'],['board','绩效推演','gauge'],['pages','逐页精读','book-open'],['atlas','图表精讲','table-2'],['evidence','案例联训','clipboard-list'],['clinic','考点辨析课','circle-play'],['workshop','章末讲评','book-open'],['syllabus','大纲对照','list-tree'],['schedule','学习计划','calendar-days'],['cases','案例分析','clipboard-list'],['solutions','案例讲评','circle-play'],['lab','计算推演','calculator'],['papers','论文训练','file-pen-line'],['practice','复习与默写','brain'],['english','专业英语','languages'],['print','打印资料','printer']],groups=[
  ['教材与考纲',['','deep','reel','bridge','pages','atlas','syllabus']],
  ['管理与专项课',['process','board','clinic','workshop','english']],
  ['案例与计算',['studio','cases','evidence','solutions','lab']],
  ['论文与复习',['full','papers','practice','schedule','print']]
 ];
 const label=([id,name,icon],pinned=false)=>href('major'+(id?'/'+id:''),I(icon,17)+name,id===k?'active':'',id===k&&pinned?'aria-current="page"':'');
 const row=a=>entries.find(v=>v[0]===a),pins=['','deep','bridge'];
 if(k&&!pins.includes(k))pins[2]=k;
 const extras=['full','studio','process','board'].filter(s=>!pins.includes(s)).slice(0,2);
 const side=[['exams','五年考点','files'],['write','论文工坊','square-pen'],['recall','每日默写','brain'],['mistakes','错题本','book-x']];
 return `<nav class="pmNav pmDirectory" aria-label="专题导航">
  <div class="pmPinned">${[...pins,...extras].map(a=>label(row(a),true)).join('')}<button type="button" id="pmOpenList" aria-controls="pmMorePages" aria-expanded="false"><span>全部<span>专题</span></span>${I('chevron-down',16)}</button></div>
  <div class="pmIndexPanel" id="pmMorePages" hidden>
   ${groups.map(([s,ids])=>`<div class="pmCol"><b>${s}</b>${ids.map(a=>label(row(a))).join('')}</div>`).join('')}
   <div class="pmOthers">${side.map(([a,s,i])=>href(a,I(i,16)+s)).join('')}</div>
  </div>
 </nav>`
}
function pmDirectoryBind(){
 const open=$('#pmOpenList'),panel=$('#pmMorePages');
 if(!open||!panel)return;
 const set=v=>{panel.hidden=!v;open.setAttribute('aria-expanded',String(v))};
 open.onclick=()=>set(panel.hidden);
 open.closest('nav').onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();set(false);open.focus()}}
}
function pmHead(k='',title='信息系统项目管理师专题',intro='《信息系统项目管理师教程》第 4 版 · 2023 版考试大纲'){
 return heading(title,intro,`<div class="buttons">${k?'':href('major/reel',I('list-video',16)+' 视频课表','btn')}${href('outline','大纲与样题','btn')}<button class="btn" data-act="pmDownload" data-id="all">${I('download',16)} 讲义 Markdown</button></div>`)+pmNav(k)
}
function pmAside(){
 const u=pmActive();
 const done=pmLearned(PM.units),current=pmCh(u.chapter);
 const miss=pmQA.filter(t=>db.results[t.id]?.miss).length,ss=pmSections.length;
 return `<aside class="pmAside stack"><section class="panel pmNow">
 <div class="row between"><h2>${db.pmLast?'继续学习':'第一节课'}</h2><small>${done} / ${PM.units.length} 项</small></div>${meter(done,PM.units.length)}
 <span class="pmMeta">${esc(u.code+'　'+PM.titles[u.chapter])}</span><h3>${esc(u.caption)}</h3><p>${esc(u.hook||u.key)}</p>
 <div class="buttons">${pmWatch(u,I('play',15)+(pmAtSlide(u)?' '+pmBookmarkText(u):pmResume(u).endsWith('/resume')?' 继续播放':' 播放本项'),'btn primary')}${pmUnit(u,'读讲义','btn')}</div>
 </section><section class="panel pmData"><h2>专项入口</h2>
 ${[['major/deep','全章串讲','26 节 · 791 组图解','route'],['major/full','整卷训练','6 套 · 三科联练','files'],['major/reel','视频课表','347 节 · 7,211 句字幕','list-video'],[pmDayPath(state.pmDaysLast),'全书学习计划','30 或 60 天','calendar-days'],['major/studio','案例与论文','20 题 · 16 篇','file-pen-line'],['major/process','过程拆解','49 节 · 667 项','workflow'],['major/board','绩效推演','8 节 · 117 组','gauge'],['major/pages','逐页精读','730 页 · 788 题','book-open'],['major/atlas','图表精讲','217 幅图 · 122 张表','table-2'],['major/atlas/matrix','过程与绩效域','49 个过程 · 39 项目标','workflow'],['major/evidence','案例联训','88 道题 · 264 个要点','clipboard-list'],['major/clinic','考点辨析课','429 题 · 先答后听','circle-play'],['major/workshop','章末讲评','238 题 · 原书对照','book-open'],['major/clinic/report','大纲成绩','271 个考点','list-tree'],['major/solutions','案例讲评视频','25 组 · 75 问','circle-play'],['major/print','打印资料','讲义与训练册','printer'],['major/practice','复习队列',miss+' 项待巩固','rotate-ccw'],['itto','管理过程','49 个过程','workflow'],[pmChapter(18),'绩效域','39 项预期目标','target'],['major/lab','教材计算推演',pmLabKit.topics.length+' 类 · '+pmLabKit.all.length+' 组自测','calculator'],['math','计算专练',trackCalc.length+' 类','calculator'],['exams','五年考点',trackArchive.length+' 条','files'],['courses','原有章节速览',lessonList.length+' 篇','book-open']].map(([url,name,count,icon])=>href(url,`<span>${I(icon,16)} ${name}</span><small>${count}</small>`,'pmPair')).join('')}
 </section><section class="panel pmAbout"><h2>收录说明</h2><p>${ss} 节动画微课约 ${pmLong(pmDura(pmSections))}，另有 25 节案例讲评约 ${pmFilmDuration()}，26 组考点辨析约 ${pmLong(pmClinic.totalTime)}，24 组章末讲评约 ${pmLong(pmWorkshop.totalTime)}，18 组案例联训约 ${pmLong(pmEvidence.totalTime)}，24 组图表精讲约 ${pmLong(pmAtlas.totalTime)}，49 节过程拆解约 ${pmLong(pmWeave.totalTime)}，8 节绩效推演约 ${pmLong(pmBoard.totalTime)}，26 节考纲跟学约 ${pmLong(pmTrail.totalTime)}。普通话合成讲解，配中文字幕。时长包括读图、作答与核对时间，部分环节为静音板书。</p><p>按教材各节编写原创讲解。每项播完默认进入精读，自测时暂停。只听微课可关闭“每项后精读”。印刷页码加 15 即配套 PDF 页码。章末导读对应教材题序，情境案例与自测另行编写。</p>${href('major/syllabus','核对大纲范围','link')}</section></aside>`
}
function pmCatalog(){
 const area=pmAreas.find(([k])=>k===state.pmArea);
 const nums=pmClasses.filter(t=>!area||t.n>=area[1]&&t.n<=area[2]);
 const mode=state.pmMode||'all',term=(state.pmSearch||'').trim().toLowerCase(),q=term.replaceAll('制订','制定').split(/\s+/);
 const filtered=term||mode!=='all';
 const items=nums.map(t=>[t,t.a.filter(u=>(!term||q.every(w=>pmContent(u).toLowerCase().replaceAll('制订','制定').includes(w)))&&
  (mode==='all'||mode==='left'&&!pmMastered(u)||mode==='done'&&pmMastered(u)||mode==='saved'&&db.stars[u.id]||mode==='review'&&db.results[u.id]?.miss||mode==='case'&&u.exercise))]).filter(([,a])=>a.length);
 if(!items.length)return empty('没有符合条件的课程。','<button class="btn" data-act="pmReset">重置筛选</button>');
 if(filtered)return `<p class="pmResult" aria-live="polite">符合条件的内容共 ${sum(items.map(([,a])=>a.length))} 项</p>${items.map(([t,a])=>`<section class="panel pmSheet"><div class="pmTop row between">${href(pmChapter(t.n),pmCaption(t.n),'link')}<small>${a.length} 项</small></div>${a.map(u=>pmRow(u)).join('')}</section>`).join('')}`;
 return pmAreas.map(([k,m,n,name])=>{
  const sub=items.filter(([t])=>t.n>=m&&t.n<=n);
  return sub.length?`<section class="panel pmSheet"><div class="pmTop row between"><h2>${name}</h2><small>${m===n?'第 '+m+' 章':m===25?'第 25、26 项':'第 '+m+'–'+n+' 章'}</small></div>
  ${sub.map(([t,a])=>pmBlock(t,a)).join('')}</section>`:''
 }).join('')
}
const pmCaption=n=>(n<=24?'第 '+n+' 章':'大纲第 '+n+' 项')+'　'+PM.titles[n];
function pmBlock(t,a){
 const c=pmLearned(a),links=t.groups.length;
 return href(pmChapter(t.n),`<span class="pmNo">${pad(t.n)}</span><div class="pmBlockName"><b>${t.name}</b><span>${links} 节视频　${a.length} 项学习内容　${pmLong(pmDura(t.groups))}</span></div>
 <div class="pmProgress">${meter(c,a.length)}<small>${c} / ${a.length}</small></div>`,'pmBlock')
}
function pmContent(u){
 return [PM.titles[u.chapter],u.code,pmPart(u)[0],pmBookName(u),u.lead,u.theory,u.opening,...(u.more||[]).flat(),...(u.bookTasks||[]).flat(),u.title,u.parent,u.caption,u.hook,u.key,u.teach,...(u.detail||[]),u.example,u.trap,u.ask,u.answer,...(u.targets||[]).flat(),u.story,...(u.tasks||[]).flat(),...(u.subs||[]).map(a=>a[1]),local.data.pm?.notes?.[u.id]].filter(Boolean).join(' ')
}
function pmHome(){
 return pmHead()+pmProjectEntry()+pmLongIntro()+pmMotionIntro()+pmJourney.banner()+pmTrail.banner()+`<div class="pmGrid pmHub"><div class="pmBook">
 <div class="brBookBar row between"><div><h2>全书课程</h2><small>402 项教材知识 · 24 组章末练习 · 3 项大纲补充</small></div>${href('major/page',I('book-open',16)+' 按页查课','btn small')}</div>
 <div class="pmSearch">${queryBox('pmSearch','搜编号、关键词或讲义原句')}${select('pmArea',[['','全部模块'],...pmAreas.map(([k,a,b,name])=>[k,name])],state.pmArea||'','知识模块')}${select('pmMode',[['all','全部状态'],['left','未掌握'],['done','已掌握'],['saved','已收藏'],['review','待巩固'],['case','章末练习']],state.pmMode||'all','学习状态')}</div>
 <div id="pmList" class="stack">${pmCatalog()}</div></div>${pmAside()}</div>`
}
actions.pmReset=()=>{state.pmSearch='';state.pmMode='all';state.pmArea='';render(false)};
function pmJump(chosen,book=false){
 return `<label class="select"><select id="pmChapterSelect" aria-label="跳至其他章节">${(book?pmChapters.slice(0,24):pmChapters).map(n=>`<option value="${n}" ${n===chosen?'selected':''}>${pmCaption(n)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`
}
function pmChapterView(n){
 const t=pmCh(n);if(!t)return pmHome();
 const total=pmLearned(t.a),next=t.a.find(u=>!pmMastered(u))||t.a[0];
 const scope=PM.exam.filter(x=>x.chapter===n),hasPaper=pmEssay(n);
 return `<div class="row between pmBack">${crumb('major','高项专题')}${pmJump(n)}</div>`+heading(pmCaption(n),t.groups.length+' 节动画课 · '+pmLong(pmDura(t.groups))+' · '+scope.length+' 个大纲考点',`<div class="buttons"><button class="btn" data-act="pmDownload" data-id="${n}">${I('download',16)} 本章 Markdown</button>${pmBookLink(t.a,'本章 PDF','btn')}${pmProjectRoute(n,'本章项目课','btn')}${pmLongFilm(n<=24?n:t.a[0].code,n<=24?'小签讲本章':'小签讲补充考点','btn')}${pmMotion(t.a[0].code,'本章趣味讲义','btn')}${href(pmJourney.chapter(n),'全章串讲','btn')}${href(pmReel.chapter(n),'本章视频课表','btn')}${pmUnit(next,total?'接着学':'按顺序学习','btn primary')}</div>`)+
 `<div class="pmGrid"><div class="stack">${t.groups.map(g=>{
  const [name,page,time]=PM.sections[g],a=pmUnits(g),first=a[0];
  return `<section class="panel pmSheet"><div class="pmTop row between"><div class="pmGroupTitle"><h2>${g}　${name}</h2><small>${page?'教材第 '+page+' 页起　':'大纲补充　'}${duration(time)}　${pmLearned(a)} / ${a.length} 已掌握</small></div>${pmUnit(first,I('play',15)+' 整节播放','btn small',true)}</div><p class="pmLeadText">${esc(first.lead)}</p>${a.map(u=>pmRow(u)).join('')}</section>`
 }).join('')}</div>
 <aside class="pmAside stack"><section class="panel pmData"><h2>本章进度</h2><p class="desc">${total} / ${t.a.length} 项已掌握</p>${meter(total,t.a.length)}
 ${href('major/clinic/'+n,'考点辨析课 · '+t.a.length+' 题','pmPair')}${pmTrail.chapter(n)}${href('major/full/chapter/'+n,'本章整卷单选','pmPair')}${pmWorkshop.chapterLink(n)}${pmMargin.chapter(n)}${pmAtlas.chapter(n)}${pmWeave.chapter(n)}${pmBoard.chapter(n)}${pmEvidence.chapter(n)}
 ${href('major/syllabus/'+n,'对应大纲考点','pmPair')}
 ${n<=24?href("major/page/"+t.a[0].leadPage,"教材页码对照","pmPair"):''}
 ${href('notes/pm'+n,'一页速览','pmPair')}
 ${n===26?href('major/english','词汇与阅读','pmPair'):''}
 ${pmCaseNums.includes(n)?href('major/cases/'+n,'案例答题训练','pmPair')+href(pmDesk.forCase(n),'材料判断、计算与简答','pmPair'):''}
 ${pmPlayLink(n,'逐问视频讲评','pmPair')}
 ${hasPaper?href('major/papers/'+n,'论文审题训练','pmPair')+href(pmDesk.forRead(n),'批注范文与逐段练笔','pmPair'):''}
 ${href('major/practice/'+n,'本章默写','pmPair')}${pmPrintFor(n)}${pmClinic.print(pmClinic.films[n-1].rows,'本章辨析题纸',0,'pmPair')}${pmLabPaper(pmSolvePath(n),'pmPair','q')}</section>
 ${pmLabKit.chapterBox(n)}
 ${pmRecentSection(n)}
 <div class="buttons">${n>1?href(pmChapter(n-1),'上一章','btn'):''}${n<26?href(pmChapter(n+1),'下一章','btn'):''}</div></aside></div>`
}
function pmRecentSection(n){
 const ids=PM.sources.map((g,i)=>[g,'pmy'+i]).filter(([g])=>+g.split('.')[0]===n);
 if(!ids.length)return '';
 return `<section class="panel pmData"><h2>近五年关联考点</h2><p class="desc">依据公开回忆或解析重拟。点开查看练习与来源。</p>${ids.map(([g,id])=>{
 const q=trackArchive.find(q=>q.id===id);return href('question/'+id+'/exams',`<small>${q.year} · ${q.subject}</small><span>${esc(q.topic)}</span><small>${db.results[q.id]?db.results[q.id].miss?'待巩固':'已练':'未练'}</small>`,'pmPair pmPast')
 }).join('')}</section>`
}

const pmEssay=n=>PM.essays.find(x=>x.chapter===n);
paperTopics.push(...PM.essays);
const pmEthics={...PM.ethics,chapter:25,id:'pmdcase25',caption:PM.ethics.title,exercise:true};
const pmCases=pmCaseNums.map(n=>n===25?pmEthics:pmCh(n).work);
const pmQA=[...PM.units,pmEthics];
const pmIndex=new Map([...pmQA,...PM.quiz].map(u=>[u.id,u]));
const pmItem=id=>pmIndex.get(id);
const pmIsQuiz=u=>!!u?.id?.startsWith('pmextra');
const pmRecord=u=>pmIsQuiz(u)?'major/test/'+u.id:u===pmEthics?'major/cases/25':pmPath(u);
const pmKind=u=>pmIsQuiz(u)?(u.code==='25'?'职业道德':'英语阅读'):u.exercise?'专题案例':'专题默写';
const pmItemName=u=>pmIsQuiz(u)?u.title:(u===pmEthics?'25　':u.code+'　')+u.caption;
const pmTitle=(u,teacher=false)=>esc(pmItemName(u))+(teacher&&u.page?' · 第 '+u.page+' 页':'');
const pmPaperWriting=n=>pmEssay(n)?href('major/papers/'+n,'专项审题 · '+pmEssay(n).hook,'pmPair'):'';
const pmSums=u=>(pmCalc[u.section]||[]).map(k=>trackCalc.find(t=>t.id===k)).filter(Boolean);
const pmPage=u=>u.page?'教材第 '+u.page+(u.end>u.page?'–'+u.end:'')+' 页 · PDF 第 '+(u.page+15)+' 页起':'按考试大纲补充';
const pmMark=u=>`<button class="btn ${pmMastered(u)?'':'primary'}" data-act="pmMark" data-id="${u.id}" aria-pressed="${pmMastered(u)}">${I(pmMastered(u)?'circle-check':'check',16)}${pmMastered(u)?'已掌握':'标记掌握'}</button>`;
const pmIntro=n=>PM.req.find(([,ns])=>ns.includes(n))?.[0];
const pmQuizFor=n=>PM.quiz.filter(x=>parseInt(x.code)===n);
function pmLeadText(u){
 if(!u.lead)return '';
 const start=u.leadPage&&u.leadPage<u.page?' · 第 '+u.leadPage+' 页起':'';
 return `<details class="pmLeadText pmLeadIntro"><summary>${I('book-open',16)} ${u.section}　${esc(pmPart(u)[0])} · 导读${start} ${I('chevron-down',15)}</summary><p>${esc(u.lead)}</p></details>`
}
function pmFurther(u){
 const pairs=u.more||u.bookTasks;
 if(!pairs?.length)return '';
 if(u.exercise)return `<details class="pmCompanion">
 <summary>${I('list-tree',16)} 教材原练习导读 · ${pairs.length} 条 ${I('chevron-down',16)}</summary>
 <p class="desc">按教材第 ${u.page}${u.page!==u.end?'–'+u.end:''} 页的题序提示解法，选项与原图请对照教材。下方作答区用于另编的情境案例。</p>
 ${pmLabList(u).map(([name,path])=>href(path,I('calculator',16)+' 动手算 · '+name,'pmLabGo')).join('')}
 <div class="row between">${href('major/page/'+u.page,'对照教材','link')}<button type="button" class="minor" data-act="pmExpand">展开全部解法</button></div>
 ${pmWorkshop.chapterLink(u.chapter)}
 ${pairs.map(([t,v],i)=>`<details class="pmAnswerGuide"><summary>${esc(t)} ${I('chevron-down',15)}</summary><p>${esc(v)}</p>${pmWorkshop.link(u.chapter,i,'练一道相关追问 · 看讲评','pmPair')}</details>`).join('')}</details>`;
 return `<section class="pmMore"><h3>${u.chapter>=8&&u.chapter<=18?'三院互认试点 · 应用与辨析':'精读与应用'}</h3><dl class="pmTargets">${pairs.map(([t,v])=>`<div><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`
}
actions.pmExpand=(id,b)=>{
 const items=[...b.closest('.pmCompanion').querySelectorAll('.pmAnswerGuide')];
 const open=items.some(el=>!el.open);
 for(const el of items)el.open=open;
 b.textContent=open?'收起全部解法':'展开全部解法';
};
function pmReading(u){
 const lead=pmLeadText(u);
 if(u.exercise)return `<article class="pmLecture panel">${lead}<h2>${esc(u.caption)}</h2><p>${esc(u.story)}</p>${u.page?`<p class="desc">根据本章学习目标设计的原创练习。教材原题见第 ${u.page} 页起。</p>`:''}${pmFurther(u)}</article>`;
 const detail=u.detail.slice(u.items?1:0);
 return `<article class="panel pmLecture">
 ${lead}<header><span class="pmMeta">${esc(u.caption)}　·　${pmPage(u)}</span><h2>${esc(u.key)}</h2><p class="pmIntro">${esc(u.teach)}</p></header>
 ${u.items?`<section class="pmPills"><div class="row between"><h3>${u.title} · ${u.items.length} 项</h3>${href('itto/pr'+u.process,'表 '+u.sourceTable+'　·　第 '+u.tablePage+' 页','minor')}</div>
 <ol>${u.items.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></section>`:''}
 <ol class="pmSteps">${detail.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
 ${u.targets?`<h3>执行效果怎么查</h3><dl class="pmTargets">${u.targets.map(([t,v])=>`<div><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''}
 ${pmFurther(u)}<section class="pmExample"><h3>${I('pencil-line',16)} 情境举例</h3><p>${esc(u.example)}</p></section>
 <section class="pmTrap"><h3>${I('lightbulb',16)} 易错辨析</h3><p>${esc(u.trap)}</p></section>
 </article>`
}
function pmQuestionList(u){return u.tasks||[[u.ask,u.answer,'']]}
const pmDraft=(u,j)=>u.id+'_'+j;
function pmScore(u,drill=false){
 const r=db.results[u.id],prev=db.reviews[u.id]?.typed;
 const hidden=drill&&prev&&pmQuestionList(u).map((q,j)=>db.questions[pmDraft(u,j)]||'').join('\n').trim()===prev;
 return `<section id="pmScore-${u.id}" class="panel pmTask" data-unit="${u.id}">
 <div class="row between"><h2>${u.exercise?'案例作答 · 3 问':drill?'独立默写':'合上讲义再回答'}</h2>${r?tag(r.miss?'待巩固':'上次通过','blue'):tag(u.exercise?'原创案例':'主动回忆')}</div>
 <p class="desc">${u.exercise?'按小问拆分得分点，写清依据、动作和验证方法。':'先独立回忆，再与参考要点比对。'}输入会自动保存在此浏览器。</p>
 ${pmQuestionList(u).map(([q,a,p],j)=>{
  const key=pmDraft(u,j);
  return `<div class="pmAsk"><label for="ask-${key}">${u.exercise?'第 '+(j+1)+' 问　':''}${esc(q)}</label>
  <textarea rows="${u.exercise?4:3}" id="ask-${key}" data-store="questions" data-id="${key}" maxlength="4000" placeholder="${u.exercise?'分点写下你的分析…':'把你记住的要点写下来…'}">${hidden?'':esc(db.questions[key])}</textarea>
  ${u.exercise?pmPlayLink(u.chapter,I("circle-play",16)+" 听第 "+(j+1)+" 问讲评","pmSolveHint",j+1):""}
  <details class="pmSolution"><summary>对照参考要点 ${I('chevron-down',15)}</summary>${p?`<b>核对　${esc(p)}</b>`:''}<p>${esc(a)}</p></details></div>`
 }).join('')}
 <div class="pmSelf" data-drill="${drill?1:0}"><p class="desc">完成对照后自评，遗漏项会进入错题本。</p>
 <div class="buttons"><button class="btn" data-id="${u.id}" data-act="pmCheck">${I('list-checks',16)} 展开全部答案</button>
 <button class="btn" data-id="${u.id}" data-act="pmAgain">还要练</button>
 <button class="btn primary" data-id="${u.id}" data-act="pmPassed">已答全</button></div></div>
 <div class="pmFeedback" aria-live="polite"></div></section>`
}
function pmOpen(u,b,notify=false){
 const el=b.closest('.pmTask'),closed=$$('details:not([open])',el);
 for(const d of closed)d.open=true;
 if(closed.length){closed[0].scrollIntoView({block:'nearest'});if(notify)toast('已展开参考答案。核对后请再选择自评结果。')}
 return !closed.length
}
actions.pmCheck=(id,b)=>pmOpen(pmItem(id),b);
function pmSet(u,known){
 if(known)db.mastery[u.id]=dateKey();
 else delete db.mastery[u.id];
 if(known&&u!==pmEthics)tick('lesson',u.id);
 save();
 for(const b of $$('[data-act="pmMark"][data-id="'+u.id+'"]'))b.outerHTML=pmMark(u);
 for(const c of $$('[data-pm-known="'+u.id+'"]'))c.innerHTML=I(known?'circle-check':'circle',15);
 shell()
}
actions.pmMark=id=>{const u=pmById(id);if(!u)return;const known=!pmMastered(u);
 if(known&&db.results[id]?.miss){toast('这项还有错题，核对后选择“已答全”即可标记掌握。');$('#pmScore-'+id)?.scrollIntoView({block:'center'});return}
 pmSet(u,known);toast(known?'已记录掌握进度':'已取消掌握标记')};
function pmGrade(id,b,right){
 const u=pmItem(id);if(!u||!pmOpen(u,b,true))return;
 const box=b.closest('.pmTask'),drill=b.closest('.pmSelf').dataset.drill==='1';
 const typed=$$('textarea',box).map(el=>el.value).join('\n').trim();
 for(const el of $$('textarea',box))db.questions[el.dataset.id]=el.value;
 const days=right?nextInterval(u):1;
 db.reviews[id]={next:dateKey(days),level:right?Math.min(5,(db.reviews[id]?.level||0)+1):0,typed,day:dateKey()};
 results(id,right,typed);
 tick(u.exercise?'case':'recall',id);pmSet(u,right);
 $('.pmSelf',box).remove();
 const when=db.reviews[id].next;
 $('.pmFeedback',box).innerHTML=`<p>${right?'已记录本次通过。':'已加入错题本。'}下次复习　${when}</p><div class="buttons">${drill?pmNextDrill(u):''}${u===pmEthics?'':href('major/practice/'+u.chapter,'本章复习','link')}${href('major/practice','复习队列','link')}</div>`;
 toast(right?'已完成核对':'已加入待巩固')
}
actions.pmAgain=(id,b)=>pmGrade(id,b,false);
actions.pmPassed=(id,b)=>pmGrade(id,b,true);
function pmRelated(u){
 const n=u.chapter,x=pmCut(u.scope),q=sectionList('pm').find(x=>x.code===u.section);
 const matches=trackArchive.filter((t,i)=>PM.mapping[i].includes(u.code));
 const domain=n===18&&!u.exercise?'pm'+letterPages[Number(u.section.split('.')[1])-1]:'pm'+n;
 const drill=pmQuizFor(n);
 return `<div class="panel pmData"><h2>关联学习</h2>${href(pmJourney.unit(u===pmEthics?pmFind('25'):u),I('route',15)+' 从这里开始串讲','pmPair')}${href(pmReel.unit(u===pmEthics?pmFind('25'):u),I('list-video',15)+' 同一知识点的讲解视频','pmPair')}
 ${pmEnglishLab.unitLink(u===pmEthics?pmFind('25'):u)}${pmClinic.link(u===pmEthics?pmFind('25'):u,'考点辨析 · 先答后听')}${pmWorkshop.forUnit(u)}${pmEvidence.forUnit(u)}${pmAtlas.forUnit(u)}${pmWeave.forUnit(u)}${pmBoard.forUnit(u)}${pmTrail.forUnit(u)}${pmDesk.forUnit(u)}
 ${pmBookLink([u],'精讲 PDF','pmPair')}
 ${u.page?href("major/page/"+(u.leadPage||u.page),"教材对照 · 第 "+(u.leadPage||u.page)+" 页","pmPair"):""}
 ${x?href('major/syllabus/'+n+'/'+pmDash(x.scope),'大纲 '+x.scope+'　'+esc(x.title),'pmPair'):href('major/syllabus/'+n,'大纲对照','pmPair')}
 ${u.items?href('itto/pr'+u.process,'输入、工具与技术、输出','pmPair')+href('recall/pr'+u.process,'默写整个过程','pmPair'):''}
 ${href('notes/'+domain,'速览 · '+esc(findLesson(domain)?.name),'pmPair')}
 ${q?href('check/'+q.id,'小节辨析 · '+q.code,'pmPair'):''}
 ${pmLabList(u).map(([name,path])=>href(path,'动手算 · '+name,'pmPair')).join('')}
 ${pmSums(u).map(c=>href('number/m_'+c.id+'_147','计算 · '+esc(c.name),'pmPair')).join('')}
 ${n===26?href('major/english','235 个词条与阅读训练','pmPair'):''}
 ${drill.length?href('major/test/'+drill[0].id,'单选训练 · '+drill.length+' 题','pmPair'):''}
 ${pmPlayLink(n,'案例讲评 · '+esc(pmSolved(n)?.title),'pmPair')}
 ${pmCaseNums.includes(n)&&!u.exercise?href('major/cases/'+n,'案例 · '+esc(pmCases[pmCaseNums.indexOf(n)].caption),'pmPair'):''}
 ${pmPaperWriting(n)}</div>
 ${pmCourseTasks(u)}
 ${matches.length?`<div class="panel pmData"><h2>近五年考点</h2>${matches.map(t=>href('question/'+t.id+'/exams',`<small>${t.year}</small><span>${esc(t.topic)}</span>`,'pmPair pmPast')).join('')}<p class="desc">点开练习可核对回忆版或公开解析来源。</p></div>`:''}`
}
function pmSequence(u,play){
 const k=PM.units.indexOf(u),prev=PM.units[k-1],next=PM.units[k+1];
 return `<div class="pmSequence">${prev?pmUnit(prev,'<small>上一项</small><span>'+pmTitle(prev)+'</span>','panel',play):'<span></span>'}${next?pmUnit(next,'<small>下一项</small><span>'+pmTitle(next)+'</span>','panel',play):href('major/practice','回到专题复习','panel')}</div>`
}
const pmAudioTimes=t=>(t.subs||[]).map(([at,line])=>[at,line,0]);
function pmScript(u){
 const lines=pmUnits(u.section);
 return `<details class="panel pmSub"><summary>${I('list-video',17)} 逐句字幕与板书　·　点击时间跳转 ${I('chevron-down',16)}</summary>${lines.map(t=>{
  const rows=pmAudioTimes(t);
  if(t.opening)rows.push([t.start,'情境题　'+t.opening,1]);
  if(t.theoryAt!=null)rows.push([t.theoryAt,(t.theoryVoice?'原理　':'静读板书　')+t.theory,1]);
  for(const [ts,tag,body] of t.boards||[])rows.push([ts,tag+(body?'　'+body:''),2]);
  rows.sort((a,b)=>a[0]-b[0]||b[2]-a[2]);
  return `<section><h3>${t.code}　${esc(t.hook)}</h3>
  <div class="pmCues">${(t.cue||[]).map(([a,b])=>`<div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div>
  ${rows.map(([ts,s,m])=>`<button data-act="pmSeek" data-id="${ts}" class="pmCaption${m?' pmBoardTime':''}"><span>${pmClock(ts)}</span><span>${esc(s)}</span></button>`).join('')}</section>`
 }).join('')}</details>`
}
function pmSlides(u,extra=true){
 const slides=[];
 const add=(label,title,body,ask=false)=>{
  if(!body)return;
  const arr=Array.isArray(body)?body:[body];
  const chars=arr.join('').length+title.length;
  slides.push({label,title,body:arr,ask,seconds:Math.max(6,Math.ceil(1.8+chars/4.9))})
 };
 if(u.lead)add('本节导读',pmPart(u)[0],u.lead);
 if(u.exercise){
  add('情境分析',u.caption,u.story);
  for(const [i,[q,a,p]]of u.tasks.entries()){
   add('独立作答','第 '+(i+1)+' 问',q,true);
   add('参考要点','第 '+(i+1)+' 问 · '+p,a)
  }
 }else{
  add('核心判断',u.key,u.teach);
  for(const [i,v]of u.detail.entries())add(u.items&&i===0?'过程清单':'要点 '+(i+1)+' / '+u.detail.length,u.caption,v);
  for(const [t,v]of u.targets||[])add('执行效果检查',t,v);
  add('情境举例',u.key,u.example);
  add('易错辨析',u.caption,u.trap)
 }
 for(const [t,v]of u.more||u.bookTasks||[])add(u.exercise?'教材原练习导读':'精读与应用',t,v);
 if(!u.exercise){
  add('主动回忆','合上讲义再想一想',u.ask,true);
  add('参考要点',u.caption,u.answer)
 }
 if(extra)slides.push(...pmMargin.slides(u));
 return slides
}
const pmReadSecs=(u,extra=true)=>sum(pmSlides(u,extra).map(a=>a.seconds));
function pmStatusLine(u){
 return `<span>${esc(u.code)}　${esc(u.caption)}</span><small>讲义 ${pmSlides(u).length} 页 · 约 ${pmLong(pmReadSecs(u))}</small>`
}
function pmStage(u,name){
 return `<div id="pmStage"><div id="pmScreen">
 <video id="pmVideo" preload="metadata" aria-label="${name} · 普通话讲解与中文字幕" controls playsinline poster="${esc(pmCovers.url(pmDash(u.section)))}" src="series/${pmDash(u.section)}.mp4">此浏览器无法嵌入视频，可用下方链接下载。</video>
 <div hidden id="pmSlide" aria-label="讲义精读">
 <div class="pmSlideTop"><span id="pmSlidePart"></span><span id="pmSlidePage"></span></div>
 <div id="pmSlideContent" aria-live="polite"></div>
 <div class="pmSlideBottom"><small id="pmSlideHint"></small><span class="meter"><i id="pmSlideDone"></i></span></div>
 </div></div>
 <div class="row between pmDock" hidden id="pmPager"><div class="buttons"><button class="minor" id="pmPrevCard" type="button">上一页</button>
 <button type="button" class="btn small" id="pmAutoCard">自动翻页</button><button type="button" class="minor" id="pmNextCard">下一页</button></div>
 <label class="select pmCardChoose"><select id="pmCardIndex" aria-label="跳到精读页"></select>${I('chevron-down',14)}</label>
 <button type="button" class="minor" id="pmFinishCard">回到视频</button></div>
 <div class="row between pmDock" id="pmMovieTools"><div class="buttons">
 <button type="button" class="minor" id="pmReadNow">${I('book-open',16)} 讲义精读</button>
 <label class="pmChoice"><input type="checkbox" id="pmStudy" ${db.pmDeep!==false?'checked':''}> 每项后精读</label>
 <label class="pmChoice"><input type="checkbox" id="pmAuto" ${state.pmAuto?'checked':''}> 连播下一节</label>
 </div><button type="button" class="minor" id="pmFocus" aria-pressed="false">${I('maximize',15)} 专注</button></div></div>`
}
function pmTimeline(u,playing){
 return `<section class="panel pmData pmTimeline"><span class="pmMeta">${u.section}　${esc(pmPart(u)[0])}</span>
 <div class="row between"><h2>本节内容</h2><small>${duration(pmPart(u)[2])}</small></div>
 ${pmUnits(u.section).map(t=>{
 const part=`<span data-pm-known="${t.id}">${I(pmMastered(t)?'circle-check':'circle',15)}</span><b>${esc(t.title)}</b><small>${pmClock(t.start)}</small>`;
 const attrs=`class="pmSegment" data-pm-seg="${t.id}" aria-current="${u===t?'true':'false'}"`;
 return playing?`<button ${attrs} data-act="pmSeek" data-id="${t.start}">${part}</button>`:`<a href="${address(pmPath(t))}" ${attrs}>${part}</a>`
 }).join('')}
 ${href(pmChapter(u.chapter),'查看本章目录 '+I('chevron-right',14),'pmPair pmReturn')}</section>`
}
function pmPlayer(u){
 const [name,,t]=pmPart(u),file='series/'+pmDash(u.section);
 const next=pmUnits(pmSections[pmSections.indexOf(u.section)+1])[0];
 const label=esc(u.section+' '+name);
 return `<section class="panel pmPlayer">
 ${pmStage(u,label)}
 <div class="row between pmUnder"><div class="buttons"><button class="minor" data-act="pmSeek" data-id="0">${I('rotate-ccw',15)} 从头播放</button>
 <label class="select"><select id="pmSpeed" aria-label="播放速度">${pmSpeeds.map(m=>`<option value="${m}" ${m===(db.pmPace||1)?'selected':''}>${m}×</option>`).join('')}</select>${I('chevron-down',14)}</label>
 <a class="minor" href="${file}.mp4" download="${label}.mp4">${I('download',15)} 视频</a><a class="minor" href="${file}.srt" download="${label}.srt">字幕</a></div>
 ${next?pmUnit(next,'下一节','minor',true):''}</div>
 <div class="row between" id="pmReadStatus">${pmStatusLine(u)}</div>
 <p class="pmVideoNote" id="pmPlayNote">普通话合成讲解与中文字幕。每项后可精读讲义，自测时暂停。放大看请用“专注”。精读页码与作答仅保存在当前浏览器。</p></section>${pmScript(u)}`
}
function pmActiveHeading(u,playing){
 return `<div class="row between"><div class="pmChapterHint">${pmUnit(u,playing?'专注阅读':'播放本项 · '+pmClock(u.start),'link',!playing)} <span>${pmPage(u)}</span></div>
 <div class="buttons">${pmProjectRoute(u.code,'本节项目课')}${pmLongFilm(u.code,'小签讲本节')}${pmMotion(u.code,'本节趣味讲义')}${pmReel.original('series/'+pmDash(u.section),u.start)}${heart(u.id)}${pmMark(u)}</div></div><h1>${pmTitle(u)}</h1>`
}
function pmReader(u,playing=false){
 if(!u)return pmHome();
 db.pmLast=u.id;recent(u.id);
 return `<div class="row between pmBack">${crumb(pmChapter(u.chapter),pmCaption(u.chapter))}${href('major','高项专题','minor')}</div>
 <div class="pmGrid pmReadGrid"><div class="stack"><header class="pmCurrent" id="pmCurrent">${pmActiveHeading(u,playing)}</header>
 ${playing?pmPlayer(u):`<div class="pmFilmLink panel">${pmWatch(u,I('circle-play',28)+'<div><b>'+esc(u.hook||u.key)+'</b><small>'+(pmBookmarkText(u)||('从 '+pmClock(pmResume(u).endsWith('/resume')?db.watch[u.id].position:u.start)+' 进入'))+' · 本节 '+duration(pmPart(u)[2])+'</small></div>','pmWatchLink')}${pmUnit(pmUnits(u.section)[0],'整节播放','btn small',true)}</div>`}
 <div id="pmLecturePage" class="stack">${pmBody(u,playing)}</div></div>
 <aside class="pmAside stack">${pmTimeline(u,playing)}<div id="pmLinked" class="stack">${pmRelated(u)}</div></aside></div>`
}
function pmBody(u,playing){
 return pmReading(u)+pmScore(u)+pmMargin.lecture(u)+`<section class="panel pmNote">${noteEditor(u.id)}</section>`+pmSequence(u,playing)
}
actions.pmSeek=id=>{
 const vid=$('#pmVideo');if(!vid||!Number.isFinite(+id))return;
 vid.pmJump?.(+id);
 if(vid.getBoundingClientRect().bottom<140||vid.getBoundingClientRect().top>innerHeight-150)vid.scrollIntoView({block:'start',behavior:'smooth'})
};
function pmBindVideo(u){
 const vid=$('#pmVideo');if(!vid||!u)return;
 const target=db,group=pmUnits(u.section),old=target.watch[u.id],resume=params[2]==='resume',remember=pmAtSlide(u);
 const rememberKey=()=>pmAtSlide(u);
 const picker=$('#pmCardIndex'),mgGraded=new Map();
 $('#pmSlideContent').mgGraded=(id,raw)=>{mgGraded.set(id,raw);pace(false)};
 const speedLabel=()=>{if(!showing)readNow.innerHTML=I('book-open',16)+' '+(pmBookmarkText(u)||'讲义精读')};
 const nextSection=pmUnits(pmSections[pmSections.indexOf(u.section)+1])[0];
 const speed=$('#pmSpeed'),screen=$('#pmScreen'),pager=$('#pmPager'),slide=$('#pmSlide'),panel=$('#pmLecturePage'),stage=$('#pmStage'),focus=$('#pmFocus'),auto=$('#pmAutoCard'),study=$('#pmStudy'),readNow=$('#pmReadNow');
 const after=()=>{if(state.pmAuto&&nextSection)go(pmPath(nextSection,true));else toast('本节结束，可以在下方作答。')};
 const position=t=>group.findLast(x=>x.start<=t+.005)||group[0];
 let prev=u.start||0,ready=false,checkpoint=-3,closed=false,started=false,skip=0;
 let autoPage=true,cards=[],frame=-1,progress=0,ran=false,waitFor=null,mode='choice',lastFrame=0,continuePlayback=false,showing=false,guard=false;
 speedLabel();
 speed.onchange=()=>{vid.playbackRate=target.pmPace=Number(speed.value);save()};
 study.onchange=()=>{target.pmDeep=study.checked;save();if(!showing&&study.checked)toast('当前知识点结束后进入精读。遇到自测会暂停。')};
 $('#pmAuto').onchange=e=>{state.pmAuto=e.target.checked};
 function onFocus(on){
  stage.classList.toggle('pmExpanded',on);
  document.body.classList.toggle('pmStageOpen',on);
  focus.setAttribute('aria-pressed',String(on));
  focus.innerHTML=I(on?'x':'maximize',15)+(on?' 退出专注':' 专注');
  if(on)stage.focus({preventScroll:true})
 }
 stage.tabIndex=-1;
 focus.onclick=()=>onFocus(!stage.classList.contains('pmExpanded'));
 function sync(next){
  if(!next||next===u||closed)return;
  u=next;target.pmLast=u.id;speedLabel();
  $('#pmCurrent').innerHTML=pmActiveHeading(u,true);
  panel.innerHTML=pmBody(u,true);
  $('#pmReadStatus').innerHTML=pmStatusLine(u);
  $('#pmLinked').innerHTML=pmRelated(u);
  for(const b of $$('[data-pm-seg]'))b.setAttribute('aria-current',String(b.dataset.pmSeg===u.id));
  if(section==='major'&&params[0]==='watch'&&location.hash.startsWith('#pm/major/watch/')){
   params[1]=pmDash(u.code);params.length=2;
   try{history.replaceState(null,'',address(pmPath(u,true)))}catch{}
  }
 }
 function write(force=false,noSwitch=false){
  if(!ready||!Number.isFinite(vid.currentTime)||closed||showing)return;
  const now=vid.currentTime,delta=now-prev;
  const t=target.watch[u.id]??={position:u.start||0,seen:0,ended:false};
  const walking=delta>0&&delta<2&&!vid.seeking&&!skip;
  if(walking){
   t.seen=Math.min(t.seen+Math.max(0,Math.min(now,u.stop)-Math.max(prev,u.start)),u.stop-u.start);
   if(t.seen>=.65*(u.stop-u.start)&&!t.ended){t.ended=true;tick('lesson',u.id)}
  }
  if(now>=u.start-.15&&now<=u.stop+.15)t.position=Math.max(u.start,Math.min(now,u.stop));
  prev=now;
  if(!noSwitch&&study.checked&&walking&&now>=u.stop-.13&&now<=u.stop+1.25&&(!vid.paused||vid.ended)&&!guard&&document.fullscreenElement!==vid&&!vid.webkitDisplayingFullscreen){
   t.position=u.stop;save();openCards(true);return;
  }
  if(!noSwitch&&!guard)sync(position(now));
  if(force||Math.abs(now-checkpoint)>2){save();checkpoint=now}
 }
 function tryPlay(){
  if(closed||showing)return;
  vid.play().catch(()=>{if(!closed&&!showing&&$('#pmPlayNote')&&vid.paused)$('#pmPlayNote').textContent='点击播放开始学习。视频内含中文字幕，浅色画面供自主读图。'})
 }
 function jump(at,play=true){
  if(closed)return;
  if(showing)hideCards();
  guard=true;
  skip=1;
  const where=Math.min(Math.max(0,at),pmPart(u)[2]-.05);sync(position(where));
  prev=where;vid.currentTime=where;
  guard=false;
  if(play)tryPlay()
 }
 vid.pmJump=jump;
 function begin(){
  if(started||closed)return;
  started=true;const pos=old?.position;
  const point=resume&&pos>=u.start&&pos<u.stop-1.5?pos:u.start;
  vid.playbackRate=pmSpeeds.includes(target.pmPace)?target.pmPace:1;
  ready=true;prev=point||0;
  if(Number.isFinite(point)&&Math.abs(vid.currentTime-point)>.05)vid.currentTime=point;
  if(resume&&params[2]==='resume'){
   params.length=2;
   try{history.replaceState(null,'',address(pmPath(u,true)))}catch{}
  }
  if(!showing)tryPlay()
 }
 function pace(on){
  ran=on;
  clearInterval(waitFor);waitFor=null;
  auto.innerHTML=I(on?'pause':'play',15)+(on?' 暂停翻页':' 自动翻页');
  auto.setAttribute('aria-pressed',String(on));
  if(on){
   lastFrame=performance.now();
   waitFor=setInterval(()=>{
    const now=performance.now();
    if(!closed&&showing&&!document.hidden){
     progress+=Math.min(now-lastFrame,500)/1000;
     const p=Math.min(1,progress/cards[frame].seconds);
     $('#pmSlideDone').style.width=p*100+'%';
     const box=$('#pmSlideContent');
     if(autoPage&&box.scrollHeight>box.clientHeight+2)box.scrollTop=Math.min(1,Math.max(0,(p-.14)/.7))*(box.scrollHeight-box.clientHeight);
     if(p>=1)showPage(frame+1,true)
    }
    lastFrame=now
   },125)
  }
 }
 function showPage(n,autoflip){
  if(closed||!showing)return;
  if(n>=cards.length)return finishPage();
  frame=Math.max(0,n);progress=0;autoPage=true;
  const c=cards[frame],last=frame===cards.length-1;
  const qIndex=cards.slice(0,frame+1).filter(s=>s.ask).length-1;
  const answerKey=pmDraft(u,qIndex);
  const interactive=c.ask||c.label==='参考要点';
  const graded=c.pg&&mgGraded.has(c.pg.id);
  const previously=c.pg?(target.drafts[c.pg.id]??mgGraded.get(c.pg.id)??''):interactive?target.questions[answerKey]||'':'';
  picker.value=String(frame);
  target.pmBookmarks[u.id]={page:frame,between:mode==='between'};target.pmLast=u.id;save();
  $('#pmSlidePart').textContent=u.code+'　'+c.label;
  $('#pmSlidePage').textContent=(frame+1)+' / '+cards.length;
  $('#pmSlideDone').style.width='0%';
  $('#pmSlideContent').innerHTML=c.pg?pmMargin.classroom(c.pg,c.ask,previously,graded):`<article class="pmRevealed"><h2>${esc(c.title)}</h2>${c.body.map(v=>`<p>${esc(v)}</p>`).join('')}
   ${c.ask?`<label class="pmCardWrite">写下你的思路<textarea rows="3" data-store="questions" data-id="${answerKey}" id="pmCardDraft" placeholder="可先口述，下一页核对。输入后自动保存。" maxlength="4000">${esc(previously)}</textarea></label>`:previously?`<div class="pmCardOwn"><b>我的作答</b><p>${esc(previously)}</p></div>`:''}</article>`;
  if(c.ask){
   const input=$('#pmCardDraft');
   input.oninput=()=>{if(c.pg){mgGraded.delete(c.pg.id);return}const match=$('#ask-'+answerKey);if(match)match.value=input.value};
   input.onfocus=()=>{if(ran)pace(false)}
  }
  $('#pmSlideHint').textContent=c.ask?'已暂停，先自己回答再看下一页':c.pg?'对照原书第 '+c.pg.p+' 页，自评后继续':(u.page?'教材第 '+(u.lead&&frame===0?u.leadPage:u.page)+' 页起':'大纲补充')+'　·　'+c.seconds+' 秒';
  $('#pmPrevCard').disabled=frame===0;
  $('#pmNextCard').textContent=last?(mode==='between'?'继续课程':'读完返回'):c.ask?'核对答案':'下一页';
  slide.scrollTop=0;
  $('#pmSlideContent').scrollTop=0;
  pace(!c.ask&&!c.pg&&!previously&&autoflip)
 }
 function openCards(between=false,from=0,advance=true){
  if(closed||showing)return;
  cards=pmSlides(u);if(!cards.length)return;
  showing=true;mode=between?'between':'choice';continuePlayback=between||!vid.paused;
  vid.pause();vid.hidden=true;slide.hidden=false;pager.hidden=false;
  screen.classList.add('pmReadingMode');readNow.hidden=true;
  $('#pmFinishCard').textContent=between?'跳过精读':'回到视频';
  picker.innerHTML=cards.map((c,i)=>`<option value="${i}">${i+1}　${esc(c.label+(c.pg||c.label==='教材原练习导读'||c.label==='精读与应用'?' · '+c.title:''))}</option>`).join('');
  showPage(Math.min(from,cards.length-1),advance)
 }
 function hideCards(){
  if(!showing)return;
  pace(false);showing=false;vid.hidden=false;slide.hidden=true;pager.hidden=true;
  screen.classList.remove('pmReadingMode');readNow.hidden=false;speedLabel()
 }
 function finishPage(){
  delete target.pmBookmarks[u.id];save();hideCards();
  if(mode==='between'){
   if(u===group.at(-1)){skip=1;vid.currentTime=Math.max(0,u.stop-.05);after()}
   else jump(group[group.indexOf(u)+1].start,true)
  }else if(continuePlayback)tryPlay()
 }
 function keys(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,select,textarea,[contenteditable]'))return;
  if(e.key==='Escape'&&stage.classList.contains('pmExpanded')){onFocus(false);return}
  if(!showing||(!stage.contains(e.target)&&e.target!==document.body&&e.target!==$('#content')))return;
  if(e.key==='ArrowRight'){showPage(frame+1,false);e.preventDefault()}
  if(e.key==='ArrowLeft'){showPage(frame-1,false);e.preventDefault()}
  if(e.key===' '&&!e.target.closest('button,a')){pace(!ran);e.preventDefault()}
 }
 picker.onchange=()=>showPage(+picker.value,false);
 const hold=e=>{if(e.target.matches('textarea')){if(showing&&ran)pace(false);if(!vid.paused)vid.pause()}};
 const pair=e=>{
  const el=e.target,copy=$('#pmCardDraft');
  if(showing&&copy&&el.dataset?.store==='questions'&&el.dataset.id===copy.dataset.id)copy.value=el.value
 };
 panel.addEventListener('input',pair);
 $('#pmPrevCard').onclick=()=>showPage(frame-1,false);
 $('#pmNextCard').onclick=()=>showPage(frame+1,false);
 $('#pmFinishCard').onclick=finishPage;
 auto.onclick=()=>{pace(!ran);if(cards[frame]?.ask)$('#pmSlideHint').textContent=ran?'倒计时结束后显示参考答案':'已暂停，先自己回答再看下一页'};
 for(const event of ['wheel','touchmove','pointerdown','focusin'])$('#pmSlideContent').addEventListener(event,()=>{if(showing){autoPage=false;if(ran)pace(false)}},{passive:true});
 readNow.onclick=()=>{const p=rememberKey();openCards(false,p?.page||0,!p)};
 vid.onplay=()=>{if(showing)vid.pause()};
 vid.onseeking=()=>{skip=1};
 vid.ontimeupdate=()=>write();
 vid.onpause=()=>write(true);
 vid.onseeked=()=>{write(true);prev=vid.currentTime;skip=0};
 vid.onended=()=>{
  if(showing||closed)return;
  write(true);
  if(showing)return;
  if(study.checked&&document.fullscreenElement!==vid&&!vid.webkitDisplayingFullscreen)openCards(true);else after()
 };
 vid.onerror=()=>{if(!closed&&$('#pmPlayNote'))$('#pmPlayNote').textContent='当前环境无法播放。可以下载视频、进入精读，或展开字幕与图解。'};
 panel.addEventListener('focusin',hold);document.addEventListener('keydown',keys);
 const wm=/^g(\d{1,3})_([1-4])$/.exec(params[2]);
 const idx=wm?pmSlides(u).findIndex(c=>c.ask&&c.pg&&c.pg===pmMargin.find(+wm[1],+wm[2])):-1;
 if(idx>=0)openCards(false,idx,false);
 else if(resume&&remember)openCards(remember.between,remember.page,false);
 if(vid.readyState>0)begin();else vid.onloadedmetadata=begin;
 cleanups.push(()=>{
  if(ready&&!showing)write(true,true);
  closed=true;clearInterval(waitFor);
  panel.removeEventListener('input',pair);panel.removeEventListener('focusin',hold);document.removeEventListener('keydown',keys);
  document.body.classList.remove('pmStageOpen');stage.classList.remove('pmExpanded');
  vid.ontimeupdate=vid.onpause=vid.onseeked=vid.onseeking=vid.onplay=vid.onloadedmetadata=vid.onended=vid.onerror=speed.onchange=null;
  vid.pmJump=null;vid.pause();
  if(showing){vid.hidden=false;slide.hidden=true;pager.hidden=true;screen.classList.remove('pmReadingMode');readNow.hidden=false;speedLabel()}
 })
}
function pmStatusBar(){
 const total=pmLearned(PM.units);
 const know=PM.exam.filter(x=>x.units.every(c=>pmMastered(pmFind(c)))).length;
 const watch=pmSections.filter(g=>pmUnits(g).every(u=>db.watch[u.id]?.ended)).length;
 const cases=pmCases.filter(q=>db.results[q.id]?.attempts).length;
 const draft=PM.essays.filter(q=>db.essays[q.id]?.text?.trim()).length;
 return `<div class="panel pmNumbers">${[['学习项已掌握',total,PM.units.length,'major'],['综合考点已掌握',know,PM.exam.length,'major/syllabus'],['教材微课已看',watch,pmSections.length,'major'],['案例已练',cases,pmCases.length,'major/cases'],['论文已起草',draft,PM.essays.length,'major/papers']].map(([s,n,max,url])=>href(url,`<small>${s}</small><span><b>${n}</b> / ${max}</span>${meter(n,max)}`)).join('')}</div>`
}
const pmNaming={8:'8.4 制订项目管理计划 · 见教材第 245 页',9:'9.6 创建 WBS · 工作分解结构',10:'10.7 制订进度计划 · 见教材第 314 页',23:'23.1 人员管理 · 教材标题为“人力资源管理”'};
function pmScopeList(n,chosen){
 const rows=PM.exam.filter(x=>x.chapter===n);
 const ready=rows.filter(x=>x.units.every(c=>pmMastered(pmFind(c)))).length;
 const isCase=pmCaseNums.includes(n),isEssay=pmEssay(n);
 const label=PM.scopeNames[n]||PM.titles[n];
 let head='';
 return `<section class="panel pmSheet" id="pmScope-${n}"><header class="pmHeadScope">
 <h2>${pad(n)}　${esc(label)}</h2><p>${pmIntro(n)}</p>
 ${pmNaming[n]?`<p class="pmMeta">${pmNaming[n]}</p>`:''}
 <div class="buttons">${href(pmChapter(n),I('book-open',15)+' 教材课程','btn small')}${href('outline/c'+n,'核对大纲','btn small')}${pmTrail.chapter(n,'btn small')}${href('major/clinic/report/'+n,'辨析成绩','btn small')}${isCase?href('major/cases/'+n,'案例训练','btn small'):''}${isEssay?href('major/papers/'+n,'论述训练','btn small')+href(pmDesk.forRead(n),'范文与批注','btn small'):''}${isCase?href(pmDesk.forCase(n),'材料练习','btn small'):''}${n===26?href('major/english','英语训练','btn small'):''}${pmEnglishLab.chapterLink(n)}
 <small>已掌握 ${ready} / ${rows.length} 个考点</small></div></header>
 ${rows.map(x=>{
  const sub=x.units.map(pmFind),dk=pmLearned(sub);
  const parent=x.scope.split('.').slice(0,-1).join('.'),hh=parent!==head?PM.headings.find(y=>y.code===parent):null;head=parent;
  return `${hh?`<h3 class="pmScopeHead">${parent}　${esc(hh.title)}</h3>`:''}<details class="pmScope" id="pmScope-${pmDash(x.scope)}-leaf" ${x.scope===chosen?'open':''}>
  <summary><span class="pmNo">${x.scope}</span><b>${esc(x.title)}</b>
  <small>${dk} / ${sub.length} 项</small>${I('chevron-down',14)}</summary>
  ${sub.map(t=>pmRow(t)).join('')}${pmTrail.syllabus(x)}${pmSession.syllabus(x)}${pmJourney.mapLink(x)}${pmEnglishLab.scopeLink(x)}${href(pmReel.scope(x.scope),'按本考点回看视频','pmPair')}${pmClinic.evidence(x)}${pmMargin.syllabus(x)}${pmEvidence.syllabus(x)}${pmAtlas.syllabus(x)}${pmWeave.syllabus(x)}${pmBoard.syllabus(x)}</details>`
 }).join('')}</section>`
}
function pmScopeMenu(n){
 return `<aside class="panel pmData pmOutlineList"><h2>综合知识</h2>${pmChapters.map(i=>{
 const count=PM.exam.filter(x=>x.chapter===i);
 return href('major/syllabus/'+i,`<span>${pad(i)}　${PM.scopeNames[i]||PM.titles[i]}</span><small>${count.length}</small>`,'pmPair'+(n===i?' pmOn':''))
 }).join('')}</aside>`
}
function pmSyllabus(n,leaf){
 return pmHead('syllabus','考试大纲对照','2023 版 · 10 项能力要求 · 3 门科目 · 8 道样题')+pmStatusBar()+
 `<div class="pmGrid pmScopeGrid"><div class="stack">
 ${pmCh(n)?`<div class="row between">${crumb('major/syllabus','全部考试要求')}${pmJump(n)}</div>${pmScopeList(n,leaf)}
 <div class="row between">${n>1?href('major/syllabus/'+(n-1),'上一项','btn'):''}${n<26?href('major/syllabus/'+(n+1),'下一项','btn'):''}</div>`:
 `<section class="panel pmLecture"><h2>考试说明与范围</h2>
 <p>大纲说明考生要达到的能力、三科分别考查的范围，并给出题型示例。下方按大纲要求连接教材课程、练习和参考要点。</p>
 <div class="buttons">${href('major/bridge','按考纲跟学 · 271 题','btn primary')}${href('outline/info','考试目标与科目设置','btn')}${href('outline/questions','题型示例与解析','btn')}${href('major/clinic/report','大纲成绩与复习清单','btn')}<button data-act="exportOutline" class="btn">${I('download',15)} 大纲整理版</button></div>
 <dl class="pmSubjects">${[['综合知识','第 1 至 26 项，共 271 个末级考点。对应的学习项全部标记掌握，才计作该考点已掌握。','knowledge','major','choice','单选 4 题'],['案例分析','第 3 至 20 项，以及第 24、25 项。依据情境得出结论或提出建议。','case','major/cases','analysis','案例 2 题'],['论文','第 5 至 20 项。按题目和子问题组织项目实践、决策过程与成效。','paper','major/papers','writing','论文 2 题']].map(([s,d,url,path,url2,tag])=>`<div><dt>${s}</dt><dd>${d}<div class="buttons">${href('outline/'+url,'大纲范围','link')}${href('outline/'+url2,tag,'link')}${href(path,'进入学习','link')}</div></dd></div>`).join('')}</dl>
 <h3>进度如何统计</h3><p class="desc">一节视频的每个学习项累计播放达到该项时长的 65% 时，计入已看视频。掌握进度需另行标记，或在练习中自评通过。</p><h3>版本与使用</h3><p class="desc">依据 2023 版大纲公开文本整理，考试时长、作答格式和机考安排以考试主管部门当次通知为准。自编课程、参考答案和题源重拟训练各自标注。</p>
 <div class="buttons">${ext('https://www.cnitpm.com/dagang.html','公开大纲文本')}${ext('https://gxt.fujian.gov.cn/zwgk/ztjj/fjrkzl/xxfb/ksxx/202303/t20230310_6128921.htm','新版出版通知')}</div></section>
 <section class="panel pmSheet"><div class="pmTop"><h2>逐项核对能力要求</h2></div>
 ${PM.req.map(([s,nums],j)=>`<div class="pmRequirement"><span class="pmNo">${pad(j+1)}</span><div><p>${esc(s)}</p>
 <div class="buttons">${nums.map(i=>href('major/syllabus/'+i,pad(i)+' '+(PM.scopeNames[i]||PM.titles[i]),'btn small')).join('')}</div></div></div>`).join('')}</section>`}
 </div>${pmScopeMenu(n)}</div>`
}
function pmRouteList(mode,n){
 const isEssay=mode==='papers',a=isEssay?PM.essays:pmCases;
 return `<aside class="panel pmData pmOutlineList"><h2>${isEssay?'16 个论文方向':'20 个案例方向'}</h2>${a.map(x=>{
 const i=x.chapter,done=isEssay?db.essays[x.id]?.text?.trim():db.results[x.id]?.attempts;
 return href('major/'+mode+'/'+i,`<span>${pad(i)}　${PM.scopeNames[i]||PM.titles[i]}</span>${I(done?'circle-check':'circle',15)}`,'pmPair'+(n===i?' pmOn':''))
 }).join('')}</aside>`
}
function pmTopicTable(isEssay){
 const a=isEssay?PM.essays:pmCases;
 return `<div class="panel pmSheet">${a.map((x,i)=>{
 const n=x.chapter,res=db.results[x.id];
 return href('major/'+(isEssay?'papers/':'cases/')+n,`<span class="pmNo">${pad(n)}</span><div class="pmBlockName"><small>${PM.scopeNames[n]||PM.titles[n]}</small><b>${esc(isEssay?x.title:x.caption)}</b><span>${esc(isEssay?x.hook:PM.tips[i])}</span></div><small>${isEssay?(db.essays[x.id]?.text?.trim()?'有草稿':'审题'):(res?(res.miss?'待巩固':'已练习'):'3 问')}</small>${I('chevron-right',15)}`,'pmBlock pmTopicRow')
 }).join('')}</div>`
}
function pmCaseView(n){
 const i=pmCaseNums.indexOf(n),u=pmCases[i];
 const header=pmHead('cases','案例分析专项','按大纲覆盖 20 个方向 · 20 组原创案例 · 60 个分问');
 if(!u)return header+`<div class="stack"><section class="panel pmLecture"><h2>同一段材料，可以有三种问法</h2>
 <ol class="pmSteps"><li><strong>找问题。</strong>摘出当事人的具体动作，说明违反的约定和造成的后果，最后写谁在何时纠正。例如“工程师口头同意加功能”要追到缺少影响分析、超出授权、基准失真，再补变更流程。</li>
 <li><strong>写理论。</strong>先看限定词。问“输出”就按过程逐项列成果，问“如何做”就写动作。题目要求“结合材料”时，概念后面要接上证据。</li>
 <li><strong>做计算。</strong>先统一状态日、金额和时间单位，列公式再代数。算出负偏差还要解释管理含义。预测题写明原偏差是否会延续。</li></ol>
 <div class="buttons">${href('major/solutions',I('circle-play',16)+' 逐问视频讲评','btn primary')}${href('major/evidence','88 道案例联训','btn')}${href('outline/analysis','大纲两道样题','btn')}${href('timed','限时卷','btn')}${href('maps','读图填空','btn')}${href('math','计算专练','btn')}${href('cases','其他案例与专题','btn')}</div></section>${pmDesk.promo()}${pmTopicTable(false)}</div>`;
 return header+`<div class="pmGrid"><div class="stack"><div class="row between">${crumb('major/cases','案例清单')}${heart(u.id)}</div>
 ${pmReading(u)}${pmScore(u)}${pmDesk.promo(n)}
 <details class="pmSub panel"><summary>检查思路 ${I('chevron-down',15)}</summary><p>${PM.tips[i]}</p></details>
 <section class="panel pmNote">${noteEditor(u.id)}</section>
 <div class="buttons">${href(pmChapter(n),'回看本章','btn')}${pmPlayLink(n,'案例讲评','btn')}${pmEvidence.chapter(n,'btn')}${pmLabPaper(pmSolvePath(n),'btn','q')}${u!==pmEthics?pmUnit(u,'章末导读','btn',true):href('major/test/'+PM.quiz[0].id,'职业道德单选','btn')}${pmLabList(u).map(([name,path])=>href(path,'动手算 · '+name,'pmPair')).join('')}
 ${pmSums(u).map(c=>href('number/m_'+c.id+'_147','练习 '+c.name,'btn')).join('')}${pmCases[i+1]?href('major/cases/'+pmCases[i+1].chapter,'下一组','btn primary'):''}</div></div>${pmRouteList('cases',n)}</div>`
}
function pmPaperView(n){
 const x=pmEssay(n);
 const header=pmHead('papers','论文训练专项','按大纲第 5 至 20 项设计 · 16 个方向 · 逐题拆解');
 if(!x)return header+`<div class="stack"><section class="panel pmLecture">
 <h2>先搭项目事实，再练审题</h2><p>用一张脱敏项目卡记录角色、范围、时间与真实证据。实际写作时，按子问题组织材料。每项管理动作都要能回答当时为什么这样选、怎样实施、依据什么判断结果。</p>
 <div class="buttons"><button class="btn primary" data-act="projectFact">${I('briefcase-business',16)} 我的项目卡</button>${href('outline/writing','大纲样题','btn')}${href('sample','范文精读','btn')}${href('write','论文工坊','btn')}</div>
 <details class="pmPattern"><summary>展开通用写作框架 ${I('chevron-down',16)}</summary>${platformGuide()}</details>
 </section>${pmDesk.promo(0,true)}${pmTopicTable(true)}</div>`;
 return header+`<div class="pmGrid"><div class="stack"><div class="row between">${crumb('major/papers','方向清单')}${href(pmChapter(n),'回到教材','link')}</div>
 <article class="panel pmLecture"><span class="pmMeta">${pad(n)}　${esc(x.hook)} · 原创拟题</span><h2>${esc(x.title)}</h2><p class="pmIntro">${esc(x.focus)}</p>
 <h3>正文展开顺序</h3><ol class="pmSteps">${x.seq.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
 <div class="pmExample"><h3>查找本人项目证据</h3><p>${esc(x.artifacts)}</p></div><div class="pmTrap"><h3>交卷前检查</h3><p>${esc(x.trap)}</p></div>
 <div class="buttons">${href('compose/'+x.id,db.essays[x.id]?.text?.trim()?'继续撰写':'进入写作','btn primary')}<button class="btn" data-act="projectFact">填写项目卡</button></div></article>${pmDesk.promo(n,true)}
 <section class="panel pmLecture"><h2>公开项目参考</h2><p class="desc">下方单列公开事实与来源。切入点、写作思路均为练习假设，个人经历与数据须据实填写。</p>${projectPanel(x.project,true)}</section>
 </div>${pmRouteList('papers',n)}</div>`
}

function pmDrillQueue(n=0,mode='queue'){
 const base=pmQA.filter(u=>!n||u.chapter===n);
 const needs=u=>!!db.results[u.id]?.miss;
 const priority=u=>needs(u)?0:due(u)?1:pmMastered(u)?3:2;
 const q=base.filter(u=>mode==='case'?u.exercise:mode==='review'?needs(u):mode==='due'?due(u):mode==='new'?!db.reviews[u.id]&&!pmMastered(u):mode==='star'?db.stars[u.id]:mode==='done'?pmMastered(u):mode==='queue'?priority(u)<=2:true);
 if(mode==='queue'||mode==='due'||mode==='review')q.sort((a,b)=>priority(a)-priority(b)||(db.reviews[a.id]?.next||'').localeCompare(db.reviews[b.id]?.next||''));
 return q
}
function pmPracticeUrl(n,mode){return 'major/practice/'+(n||0)+'/'+(mode||'queue')}
function pmDrillPath(u,n=0,mode='queue'){return 'major/drill/'+u.id+'/'+n+'/'+mode}
function pmNextDrill(u){
 const [,id,raw,mode]=params,n=+raw||0;
 const a=pmDrillQueue(n,mode).filter(t=>t!==u),next=a.find(t=>!state.pmRound?.includes(t.id));
 return next?href(pmDrillPath(next,n,mode),'下一题','btn primary'):href(pmPracticeUrl(n,mode),'本组已完成','btn primary')
}
function pmPractice(n,mode='queue'){
 if(!pmCh(n))n=0;
 state.pmRound=[];
 const m=[['queue','待学与复习'],['due','到期复习'],['review','待巩固'],['new','尚未学习'],['case','案例'],['star','已收藏'],['done','已掌握'],['all','全部']];
 if(!m.some(x=>x[0]===mode))mode='queue';
 const a=pmDrillQueue(n,mode),d=pmDrillQueue(n,'due'),rev=pmDrillQueue(n,'review');
 const nlabel=n?pmCaption(n):'全书';
 return pmHead('practice','复习与默写','405 道知识问答 · 24 组章末案例 · 1 组大纲补充案例')+
 `<div class="stack"><section class="panel pmShelf"><div><h2>${nlabel}</h2>
 <p>到期 ${d.length} 项　待巩固 ${rev.length} 项　今日已练 ${pmQA.filter(t=>db.reviews[t.id]?.day===dateKey()).length} 项</p></div>
 <div class="buttons">${href('recall','快速背诵卡','btn')}${a.length?href(pmDrillPath(a[0],n,mode),'开始练习','btn primary'):''}</div></section>
 <div class="row between"><div class="buttons"><label class="select"><select id="pmDrillSelect" aria-label="练习章节"><option value="0">全部章节</option>${pmChapters.map(i=>`<option value="${i}" ${i===n?'selected':''}>${pmCaption(i)}</option>`).join('')}</select>${I('chevron-down',15)}</label>
 <label class="select"><select id="pmDrillFilter" aria-label="练习状态">${m.map(([k,v])=>`<option value="${k}" ${mode===k?'selected':''}>${v}</option>`).join('')}</select>${I('chevron-down',15)}</label></div>
 <small>筛选出 ${a.length} 项</small></div>
 <p class="pmHint">先练错题和到期项目，再练未掌握项。选“还要练”后次日复习，连续通过会依次间隔 3、7、14、30、60 天。</p>
 ${a.length?`<section class="panel pmSheet">${a.map(t=>href(pmDrillPath(t,n,mode),`<span class="pmNo">${t===pmEthics?'25':t.code}</span><div class="pmBlockName"><b>${esc(t.exercise?t.caption:t.ask)}</b><span>${PM.titles[t.chapter]}　·　${t.exercise?'案例 3 问':t.caption}</span></div><small>${db.results[t.id]?.miss?'待巩固':due(t)?'已到期':db.reviews[t.id]?'下次 '+db.reviews[t.id].next:pmMastered(t)?'已掌握':'新题'}</small>${I('chevron-right',15)}`,'pmBlock pmTopicRow')).join('')}</section>`:empty('这组没有学习项。',href(pmPracticeUrl(n,'all'),'浏览全部','btn'))}</div>`
}
function pmDrill(u,n=0,mode='queue'){
 if(!u||pmIsQuiz(u))return pmPractice(n);
 state.pmRound=uniq([...(state.pmRound||[]),u.id]);
 const old=db.reviews[u.id]?.typed,score=pmScore(u,true);
 return `<div class="row between pmBack">${crumb(pmPracticeUrl(n,mode),'复习队列')}<div class="buttons">${heart(u.id)}${pmNextDrill(u)}</div></div>
 <div class="pmGrid"><div class="stack"><header class="pmCurrent"><small>${PM.titles[u.chapter]} · ${u.exercise?'案例训练':'独立默写'}</small><h1>${pmTitle(u)}</h1></header>
 ${u.exercise?pmReading(u):''}${score}
 ${old?`<details class="panel pmSub"><summary>上次作答 · ${db.reviews[u.id].day} ${I('chevron-down',14)}</summary><p class="pmPreserve">${esc(old)}</p></details>`:''}
 <div class="buttons">${href(pmRecord(u),'回看讲义','btn')}${u!==pmEthics?pmUnit(u,'观看视频','btn',true):''}<button class="btn" data-act="pmClean" data-id="${u.id}">重新默写</button></div></div>
 <aside class="pmAside stack"><section class="panel pmData"><h2>本轮进度</h2><p>已打开 ${state.pmRound.length} 项</p><p class="desc">按考点自评。先写下核心概念，再对应材料中的事实。点击“重新默写”仅清空当前输入，上次提交记录仍可查看。</p></section>${pmRelated(u)}</aside></div>`
}
actions.pmClean=id=>{
 const t=pmItem(id);if(!t)return;
 for(const el of $$('#pmScore-'+id+' textarea')){db.questions[el.dataset.id]='';el.value=''}
 save();render(false)
};

function pmQuizList(n){
 const vals=pmQuizFor(n);
 return `<section class="panel pmData"><h2>${n===25?'职业道德判断':'专业阅读'} · ${vals.length} 题</h2>
 ${vals.map((q,j)=>href('major/test/'+q.id,`<span>${pad(j+1)}　${esc(q.title)}</span>${I(db.results[q.id]?.miss?'rotate-ccw':db.results[q.id]?'circle-check':'circle',15)}`,'pmPair'+(params[1]===q.id?' pmOn':''))).join('')}</section>`
}
function pmTest(q){
 if(!pmIsQuiz(q))return pmHome();
 const n=parseInt(q.code),english=n===26,back=english?'major/english':pmChapter(n);
 const vals=pmQuizFor(n),i=vals.indexOf(q),r=db.results[q.id];
 recent(q.id);
 return `<div class="row between pmBack">${crumb(back,english?'专业英语':'职业道德规范')}${heart(q.id)}</div>`+
 `<div class="pmGrid"><div class="stack"><section class="panel pmLecture pmQuiz"><span class="pmMeta">原创单选　${i+1} / ${vals.length}　${r?'已练 '+r.attempts+' 次':''}</span>
 <h1>${esc(q.title)}</h1><div lang="${english?'en':'zh-CN'}"><p class="pmTestText">${esc(q.story)}</p><h3>${esc(q.prompt)}</h3>
 <div class="pmChoices">${q.options.map((v,i)=>`<button data-act="pmPick" data-id="${i}" aria-pressed="false"><b>${String.fromCharCode(65+i)}</b><span>${esc(v)}</span></button>`).join('')}</div></div>
 <div id="pmTestInfo" aria-live="polite"><button id="pmSubmit" data-act="pmSubmit" data-id="${q.id}" class="btn primary" disabled>核对答案</button></div></section>
 <div class="row between">${pmUnit(pmFind(q.code),'回到讲义','link')}${vals[i+1]?href('major/test/'+vals[i+1].id,'下一题 '+I('chevron-right',14),'btn'):href(back,'练习清单','btn')}</div>
 <section class="panel pmNote">${noteEditor(q.id)}</section></div><aside class="pmAside stack">${pmQuizList(n)}${!english?href('major/cases/25','进入职业道德案例','btn'):''}</aside></div>`
}
actions.pmPick=(id,b)=>{
 if(!$('#pmSubmit'))return;
 for(const o of $$('.pmChoices button'))o.setAttribute('aria-pressed',String(o===b));
 $('#pmSubmit').disabled=false
};
actions.pmSubmit=(id,b)=>{
 const q=pmItem(id),pick=$('.pmChoices [aria-pressed=true]');
 if(!pick||!b.isConnected||!pmIsQuiz(q))return;
 const num=Number(pick.dataset.id),yes=num===q.correct;
 results(q.id,yes,q.options[num]);tick('quiz',id);
 for(const o of $$('.pmChoices button')){o.disabled=true;if(+o.dataset.id===q.correct)o.classList.add('pmRight');else if(o===pick)o.classList.add('pmWrong')}
 $('#pmTestInfo').innerHTML=`<div class="pmExample"><h3>${yes?'回答正确':'已加入错题本'}　·　参考答案 ${String.fromCharCode(q.correct+65)}</h3><p>${esc(q.answer)}</p></div><button class="btn" data-act="pmRetry">重新作答</button>`;
 $('.pmAside .pmData').outerHTML=pmQuizList(parseInt(q.code));shell()
};
actions.pmRetry=()=>render(false);
const pmVocabTags=uniq(PM.lexicon.map(row=>row[0]));
function pmEnglishList(){
 const qs=(state.pmVSearch||'').toLowerCase().trim().split(/\s+/);
 const tab=state.pmVType||'all',kind=state.pmVGroup;
 const rows=PM.lexicon.map((v,i)=>[v,i]).filter(([v,i])=>qs.every(w=>v.join(' ').toLowerCase().includes(w))&&(!kind||v[0]===kind)&&(tab==='all'||(tab==='done')===!!db.pmVocab[i]));
 if(!rows.length)return empty('没有符合条件的词条。','<button data-act="pmVReset" class="btn">重置筛选</button>');
 return `<div class="row between pmResult"><small>${rows.length} 个词条 · 点击英文查看释义</small><button class="minor" data-act="pmVReveal">${state.pmVShow?'收起释义':'展开释义'}</button></div>
 <div class="panel pmSheet">${rows.map(([[tag,en,cn,use],i])=>`<div class="pmWord"><details ${state.pmVShow?'open':''}><summary><span lang="en">${esc(en)}</span>${I('chevron-down',15)}</summary><p>${esc(cn)}</p><p lang="en">${esc(use)}</p></details>
 <span class="pmMeta">${tag}</span>${pmWordBtn(i)}</div>`).join('')}</div>`
}
function pmWordBtn(i){
 const hit=!!db.pmVocab[i];
 return `<button class="iconBtn ${hit?'blue':''}" data-act="pmVCheck" data-id="${i}" aria-label="${hit?'取消掌握':'标记掌握'} ${esc(PM.lexicon[i][1])}" title="${hit?'已掌握':'标记掌握'}" aria-pressed="${hit}">${I(hit?'circle-check':'circle',18)}</button>`
}
actions.pmVCheck=(id,b)=>{
 if(db.pmVocab[id])delete db.pmVocab[id];else db.pmVocab[id]=dateKey();
 save();$('#pmTotalKnown').textContent=Object.keys(db.pmVocab).length;
 if(state.pmVType&&state.pmVType!=='all')$('#pmWords').innerHTML=pmEnglishList();else b.outerHTML=pmWordBtn(id)
};
actions.pmVReveal=()=>{state.pmVShow=!state.pmVShow;$('#pmWords').innerHTML=pmEnglishList()};
actions.pmVReset=()=>{state.pmVGroup=state.pmVSearch=state.pmVType='';render(false)};
function pmEnglish(){
 if(params[1]&&/^\d+$/.test(params[1])&&PM.lexicon[params[1]]&&state.pmVLink!==params[1]){
  state.pmVSearch=PM.lexicon[params[1]][1];state.pmVType=state.pmVGroup='';state.pmVShow=true
 }
 state.pmVLink=params[1]
 return pmHead('english','专业英语','大纲第 26 项 · 基础词库与阅读练习')+pmEnglishLab.banner()+
 `<div class="pmGrid"><div><section class="panel pmNow"><h2>先看句中条件，再查词义</h2><p>基础练习 · 235 个双语词条与搭配 · 12 篇原创阅读</p><p>圈出动作主体、否定和范围词，接着检查先后顺序、授权状态与分母。先读原文作答，提交后可核对中文分析。</p>
 <div class="buttons">${href('major/test/'+pmQuizFor(26)[0].id,'开始阅读','btn primary')}${pmUnit(pmFind('26.2'),'阅读方法','btn')}<button class="btn" data-act="pmWordDownload">导出词表</button></div>
 <p>词汇已掌握　<b id="pmTotalKnown">${Object.keys(db.pmVocab).length}</b> / ${PM.lexicon.length}</p></section>
 <div class="pmSearch pmWordsSearch">${queryBox('pmVSearch','中英文搜索')}${select('pmVGroup',[['','全部主题'],...pmVocabTags],state.pmVGroup||'','词汇主题')}${select('pmVType',[['all','全部'],['todo','未掌握'],['done','已掌握']],state.pmVType||'all','词汇状态')}</div>
 <div id="pmWords">${pmEnglishList()}</div></div><aside class="pmAside stack">${pmQuizList(26)}</aside></div>`
}
actions.pmWordDownload=()=>download('专业英语词表.md','# 信息系统项目管理师 · 专业英语\n\n'+pmVocabTags.map(tag=>'## '+tag+'\n\n'+PM.lexicon.filter(x=>x[0]===tag).map(([,a,b,c])=>'- **'+a+'**　'+b+'　'+c).join('\n')).join('\n\n'));

const pmPublic='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/';
function pmMarkdown(u,deep=true){
 const url=pmPublic+pmPath(u),s=pmCut(u.scope);
 let h='### '+pmItemName(u)+'\n\n'+pmPage(u)+(s?'　·　大纲 '+s.scope+' '+s.title:'')+'　·　[讲义]('+url+')　·　[视频 '+pmClock(u.start)+']('+pmPublic+pmPath(u,true)+')\n\n';
 if(u.lead)h+='**'+u.section+'　'+pmPart(u)[0]+' · 导读'+(u.leadPage&&u.leadPage<u.page?'（第 '+u.leadPage+' 页起）':'')+'**　'+u.lead+'\n\n';
 if(!u.exercise){
  h+='**'+u.key+'**\n\n'+u.teach+'\n\n'+u.detail.map((t,i)=>(i+1)+'. '+t).join('\n')+'\n\n';
  if(u.targets)h+='**执行效果检查**\n\n'+u.targets.map(([a,b])=>'- **'+a+'**　'+b).join('\n')+'\n\n';
  h+='**举例**　'+u.example+'\n\n**易错辨析**　'+u.trap+'\n\n'
 }else h+='**原创案例**　'+u.story+'\n\n';
 if(u.more||u.bookTasks)h+='**'+(u.exercise?'教材原练习导读':'精读与应用')+'**\n\n'+(u.more||u.bookTasks).map(([a,b])=>'- **'+a+'**　'+b).join('\n')+'\n\n';
 if(deep&&u.theory)h+='**原理板书**　'+u.theory+'\n\n';
 if(deep&&u.cue)h+='**视频图解**　'+u.hook+'\n\n'+u.cue.map(([a,b])=>'- '+a+'　'+b).join('\n')+'\n\n';
 h+=pmQuestionList(u).map(([q,a,p],i)=>'**'+(u.exercise?'第 '+(i+1)+' 问':'试着复述')+'**　'+q+'\n\n'+(p?'**核对**　'+p+'\n\n':'')+'**参考作答**　'+a+'\n\n').join('');
 const go=pmLabList(u);
 const cx=pmClinic.byCode.get(u.code);
 if(cx)go.push(['随堂辨析',pmClinic.path(cx)]);
 for(const q of pmMargin.list(u))go.push(['精读第 '+q.p+' 页',pmMargin.path(q,'u'+pmDash(u.code))]);
 if(u.exercise&&pmWorkshop.film(u.chapter))go.push(['章末讲评',pmWorkshop.chapter(u.chapter)]);
 for(const q of pmAtlas.list(u))go.push([q.tag+' '+q.name,pmAtlas.path(q)]);
 for(const q of pmEvidence.list(u))go.push(['案例联训 '+q.code,pmEvidence.path(q)]);
 for(const q of pmWorkshop.byCode.get(u.code)||[])go.push(['章末追问 '+q.code,pmWorkshop.path(q)]);
 const br=pmTrail.byCode.get(u.code);if(br)go.push(['考纲跟学 '+br.k,pmTrail.path(br)],['跟学动画',pmTrail.play(br)]);
 const bf=pmBoard.byCode.get(u.code);if(bf)go.push(['绩效推演',pmBoard.procPath(bf)],['本域动画',pmBoard.viewPath(bf,'intro')]);
 if(u.items){go.push(['过程总表','itto/pr'+u.process]);const row=pmWeave.byCode.get(u.code)?.[0];if(row)go.push(['过程拆解',pmWeave.procPath(row.f)+'/'+(row.col+1)],['过程动画',pmWeave.play(row)])}
 const v=sectionList('pm').find(t=>t.code===u.section);
 if(v)go.push(['判断练习','check/'+v.id]);
 for(const c of pmSums(u))go.push([c.name,'number/m_'+c.id+'_147']);
 if(go.length)h+=go.map(([t,p])=>'['+t+']('+pmPublic+p+')').join('　·　')+'\n\n';
 return h
}
function pmBookMarkdown(n=0){
 const ch=n?[pmCh(n)]:pmClasses;
 return '# 信息系统项目管理师 · '+(n?pmCaption(n):'全书精讲与练习')+'\n\n[高项专题]('+pmPublic+'major)　·　[大纲与样题]('+pmPublic+'outline)\n\n依据《信息系统项目管理师教程》第 4 版和 2023 版考试大纲整理。各节含原创讲解、例题和参考要点。章末导读按教材题序提示解法，另编案例用于自测。页码按本书印刷页计算，配套 PDF 阅读器页码加 15。视频时间为所在小节内的时间。第 25、26 项按大纲补充。站内链接限站点所有者登录使用。\n\n'+ch.map(t=>'## '+pmCaption(t.n)+'\n\n'+pmIntro(t.n)+'\n\n'+t.a.map(u=>pmMarkdown(u)).join('')).join('\n---\n\n')
}
actions.pmDownload=id=>download('高项-'+(id==='all'?'全套讲义':pmCaption(+id))+'.md',pmBookMarkdown(id==='all'?0:Number(id)));
/* 高项专题学习日 */
const pmCountDays=n=>n===60||(!n&&db?.pmPeriod===60)?60:30;
const pmScheduleKey=(n,d)=>pmCountDays(n)+'_'+d;
const pmDayDone=(n,d)=>!!db.pmDays?.[pmScheduleKey(n,d)];
const pmDayPath=(n,i=0)=>'major/schedule/'+pmCountDays(n)+(i?'/'+i:'');
const pmStudyOrder=[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,1,2,3,4,5,22,23,24,25,26];
const pmStudyCache=new Map();
const pmPracticeTypes={"30":["roi","npv","estimate","pert","float","aoa","cpm","evm","baseline","cpq","staff","com","emv","backward","contract","workvalue","crash","forecast","monthly","portfolio","transport","routing","probability","regret","makebuy","assign","evm","forecast","cpm","crash"],"60":["roi","estimate","npv","baseline","float","pert","com","staff","estimate","baseline","float","cpm","crash","workvalue","monthly","evm","cpq","forecast","staff","assign","aoa","com","cpm","regret","probability","emv","backward","makebuy","contract","crash","forecast","com","staff","pert","evm","cpq","baseline","portfolio","roi","npv","transport","routing","assign","workvalue","monthly","forecast","aoa","probability","routing","backward","makebuy","portfolio","regret","evm","cpm","crash","pert","com","emv","npv"]};
const pmSecsFor=u=>Math.round(u.stop-u.start+pmReadSecs(u,false)+(u.exercise?600:50));
function pmBuildDays(size=30){
 const days=pmCountDays(size);if(pmStudyCache.has(days))return pmStudyCache.get(days);
 const groups=pmStudyOrder.flatMap(n=>pmCh(n).groups.map(g=>pmUnits(g)));
 const units=groups.flat(),count=units.length;
 const planned=[0];for(const u of units)planned.push(planned.at(-1)+pmSecsFor(u));
 const aim=planned.at(-1)/days;
 const penalty=i=>!i||i===count?0:units[i].chapter!==units[i-1].chapter?0:units[i].section!==units[i-1].section?aim*aim*.023:aim*aim*.24;
 const table=Array.from({length:days+1},()=>Array(count+1).fill(Infinity)),last=table.map(()=>[]);
 table[0][0]=0;
 for(let d=1;d<=days;d++){
  for(let stop=d;stop<=count-days+d;stop++){
   const p=penalty(stop);
   for(let a=stop-1;a>=d-1;a--){
    const cost=planned[stop]-planned[a];
    if(cost>aim*2&&stop-a>1)break;
    const score=table[d-1][a]+(cost-aim)**2+p;
    if(score<table[d][stop]){table[d][stop]=score;last[d][stop]=a}
   }
  }
 }
 const blocks=[];let j=count;
 for(let d=days;d>=1;d--){const a=last[d][j];if(a==null)throw Error('学习日分配失败');blocks.unshift(units.slice(a,j));j=a}
 const menu=calcTypes.filter(c=>c.tracks.includes('pm'));
 const rows=blocks.map((list,k)=>{
  const day=k+1,first=list[0],final=list.at(-1);
  const areas=uniq(list.map(u=>u.chapter)),sections=uniq(list.map(u=>u.section));
  const tag=list.length===1?first.caption:areas.length===1?PM.titles[first.chapter]:areas.map(n=>PM.titles[n]).join('、');
  const work=list.filter(u=>u.exercise);if(areas.includes(25))work.push(pmEthics);
  const calc=menu.find(v=>v.id===pmPracticeTypes[days][k]);
  const earlier=[1,3,7,14,30].filter(n=>day>n).map(n=>pick(blocks[k-n],k*n));
  const refs=PM.mapping.flatMap(([c],i)=>list.includes(pmFind(c))?['pmy'+i]:[]);
  const quiz=PM.quiz.filter((q,i)=>Math.floor((i+1)*days/PM.quiz.length)===day);
  const essay=pmEssay(final.chapter)||pmEssay(first.chapter);
  const wordIds=PM.lexicon.flatMap((r,i)=>i%days===k?[i]:[]);
  const min=sum(list.map(pmSecsFor));
  return {day,first,final,tag,areas,sections,list,work,refs,quiz,essay,calc,wordIds,earlier,study:min,movie:sum(list.map(u=>u.stop-u.start))}
 });
 // Assign excess questions only to later study days. The answer links keep the original lesson and chapter.
 const cap=days===30?5:3;
 for(let i=0;i<rows.length-1;i++){
  const tail=rows[i].refs.splice(cap);
  for(const id of tail){
   const open=rows.slice(i+1).find(d=>d.refs.length<cap);
   (open||rows[i]).refs.push(id)
  }
 }
 pmStudyCache.set(days,rows);return rows
}
function pmChooseDay(n){
 const schedule=pmBuildDays(n);
 return schedule.find(d=>!pmDayDone(n,d.day))?.day||n
}
function pmDayTasks(n,d){
 const name=d.calc.name;
 const cs='number/m_'+d.calc.id+'_'+(1510+n*100+d.day);
 const vals=d.refs.map(key=>archive.find(q=>q.id===key)).filter(Boolean);
 const essay=d.essay;
 const work=d.work;
 return `<section class="panel pmData pmDayTasks">
 <h2>今日应用</h2>
 <p class="desc">先闭卷列要点，再展开核对。按时间选择练习，建议另留 20 至 35 分钟。</p>
 ${pmSession.daily(n,d)}${pmEnglishLab.daily(n,d)}${pmTrail.daily(n,d)}${pmDesk.daily(d)}${pmClinic.daily(n,d)}${pmWorkshop.daily(d)}${pmMargin.daily(n,d)}${pmEvidence.daily(n,d)}${pmAtlas.daily(n,d)}${pmWeave.daily(n,d)}${pmBoard.daily(n,d)}
 ${href(cs,`<span>${I('calculator',16)} 计算　${esc(name)}</span><small>代数与解释</small>`,'pmPair')}
 ${work.length?work.map(w=>href(pmDrillPath(w,w.chapter,'case'),`<span>${I('clipboard-pen',16)} ${w===pmEthics?'道德案例':'章末案例'}　${esc(w.caption)}</span><small>${db.results[w.id]?db.results[w.id].miss?'待巩固':'已作答':'3 问'}</small>`,'pmPair')).join(''):href(pmDrillPath(d.first,d.first.chapter,'all'),`<span>${I('brain',16)} 默写　${esc(d.first.caption)}</span><small>从本日第 1 项开始</small>`,'pmPair')}
 ${essay?href('major/papers/'+essay.chapter,`<span>${I('file-pen-line',16)} 论文　${esc(essay.hook)}</span><small>列小标题</small>`,'pmPair'):href('major/cases',`<span>${I('clipboard-list',16)} 案例　找出两条关键证据</span><small>自由选题</small>`,'pmPair')}
 ${vals.length?`<h3>近五年考点变式</h3><p class="desc">含前面章节的复习题。对照答案后，可以回看对应讲义和视频。</p>${vals.map(q=>href('question/'+q.id+'/exams',`<small>${q.year} · ${q.subject}</small><span>${esc(q.topic)}</span><small>${db.results[q.id]?db.results[q.id].miss?'待巩固':'已练':'未练'}</small>`,'pmPair pmPast')).join('')}`:href('exams','选一道近五年考点变式','pmPair')}
 ${d.quiz.map(q=>href('major/test/'+q.id,`<span>${I('circle-check',16)} ${q.code==='25'?'职业道德':'英语阅读'}　${esc(q.title)}</span><small>${db.results[q.id]?db.results[q.id].miss?'待巩固':'已练':'选答'}</small>`,'pmPair')).join('')}
 <h3>今天的专业英语</h3><p class="desc">先说出中文含义，再看搭配。整个周期轮完 235 个词条。</p><div class="buttons">${d.wordIds.map(i=>href('major/english/'+i,esc(PM.lexicon[i][1]),'btn small')).join('')}</div></section>`
}
function pmSchedule(n,pickDay=0){
 n=pmCountDays(n);const days=pmBuildDays(n),num=Number.isInteger(pickDay)&&pickDay>=1&&pickDay<=n?pickDay:pmChooseDay(n),day=days[num-1];
 const done=days.filter(d=>pmDayDone(n,d.day)).length,complete=pmDayDone(n,num);
 const normal=pmDayPath(n),goFirst=day.list.find(x=>!pmMastered(x))||day.first;
 const size=pmLearned(day.list);state.pmDaysLast=n;state.pmDayBack=null;if(db.pmPeriod!==n){db.pmPeriod=n;save()}
 return pmHead('schedule','高项全书学习计划','先学概论与立项，再攻十大管理、八大绩效域和计算，最后补齐技术、组织、法律与大纲补充项。')+
 `<section class="panel pmShelf"><div><h2>${n} 天 · 已完成 ${done} 天</h2><p>两套计划均含 429 项课程和配套辨析题、26 类计算、112 道近年变式和 235 个基础英语词条。另有 26 篇英语精读和 372 张按章词卡，可按量分配。另可选做 450 道整卷单选，专业英语分散到各学习日。时长按视频、基础板书和自测估算。逐页精读 788 题的用时另列。打卡分开，掌握记录共用。</p></div><div class="buttons">
 ${[30,60].map(k=>href(pmDayPath(k),k===30?'30 天强化':'60 天稳步',k===n?'btn primary':'btn',k===n?'aria-current="page"':'')).join('')}
 <button class="btn" data-act="pmAgenda" data-id="${n}">${I('download',15)} 导出日程</button></div></section>
 <div class="pmGrid"><div class="stack pmDayMain">
 <section class="panel pmSheet"><header class="pmHeadScope">
 <div class="row between"><h2>第 ${num} 天　${esc(day.tag)}</h2>${complete?tag('已完成','blue'):tag('已掌握 '+size+' / '+day.list.length)}</div><p>视频合计 ${pmLong(day.movie)}，含精读、自测约 ${Math.ceil(day.study/60)} 分钟。学完 ${day.final.code} 即可转入今日应用。</p>
 <div class="buttons">${pmWatch(goFirst,I('play',14)+' 开始听课','btn primary small')}${pmUnit(goFirst,'阅读讲义','btn small')}${href(pmReel.daysPath(n,num),'今日视频课表','btn small')}${href(pmJourney.unit(day.list[0]),'从今日首项串讲','btn small')}${pmBookLink(day.list,'今日讲义','btn small')}${href('major/practice/0/due','到期复习','btn small')}</div></header>
 ${day.list.map(u=>pmRow(u)).join('')}</section>
 ${pmDayTasks(n,day)}
 <div class="row between"><button class="btn ${complete?'':'primary'}" data-act="pmAgendaDone" data-id="${pmScheduleKey(n,num)}">${I(complete?'circle-check':'circle',16)} ${complete?'本日已完成 · 撤销':'完成第 '+num+' 天'}</button>
 <div class="buttons">${num>1?href(pmDayPath(n,num-1),'前一天','btn'):''}${num<n?href(pmDayPath(n,num+1),'后一天','btn'):href('major/syllabus','查漏补缺','btn')}</div></div></div>
 <aside class="pmAside stack"><section class="panel pmData"><h2>学习日</h2>${meter(done,n)}
 <div class="pmDayPick">${days.map(x=>href(pmDayPath(n,x.day),pad(x.day),'pmDayBtn'+(pmDayDone(n,x.day)?' pmDayKnown':'')+(num===x.day?' pmDayActive':''),'title="第 '+x.day+' 天　'+esc(x.tag)+'" aria-label="第 '+x.day+' 天　'+esc(x.tag)+(pmDayDone(n,x.day)?' 已完成':'')+'" '+(x.day===num?'aria-current="step"':''))).join('')}</div>
 ${href('major/print/'+n+'/'+num,'今日讲义打印页码','pmPair')}${href(normal,'首个未完成日','pmPair')}${href('plan','三科通用的 30 天计划','pmPair')}</section>
 <section class="panel pmData"><h2>间隔回忆</h2>
 <p class="desc">${day.earlier.length?'从前 1、3、7、14、30 个学习日抽取已排过的内容。':'从第 2 天起，每日回顾前面学过的知识点。'}</p>
 ${day.earlier.map(u=>href(pmDrillPath(u,u.chapter,'all'),esc(pmItemName(u)),'pmPair')).join('')}
 ${href('major/practice/0/review','重练错题','pmPair')}</section></aside></div>`
}
actions.pmAgendaDone=id=>{
 if(!/^(30|60)_\d+$/.test(id))return;
 if(db.pmDays[id])delete db.pmDays[id];else db.pmDays[id]=dateKey();save();render(false)
};
function pmAgendaMarkdown(n){
 return '# 信息系统项目管理师 · '+n+' 天学习计划\n\n按第 4 版全书与大纲补充编排。429 项课程、429 道辨析题、26 类计算、112 道考点变式、235 个基础英语词条。另有 26 篇英语精读和 372 张按章词卡，可按量分配。时长按视频、基础板书与自测估算。逐页精读 788 题的用时另列，应用训练每天另留 20 至 35 分钟。\n\n'+pmBuildDays(n).map(d=>{
 const lines=d.list.map(u=>'- [ ] ['+pmItemName(u)+']('+pmPublic+pmPath(u)+') · [视频 '+pmClock(u.start)+']('+pmPublic+pmPath(u,true)+')');
 return '## [第 '+d.day+' 天　'+d.tag+']('+pmPublic+pmDayPath(n,d.day)+')\n\n[今日视频课表]('+pmPublic+pmReel.daysPath(n,d.day)+')　·　合计约 '+Math.ceil(d.study/60)+' 分钟，含视频 '+pmLong(d.movie)+'。\n\n'+lines.join('\n')+'\n\n- 辨析课　['+d.list.length+' 道随堂题]('+pmPublic+pmClinic.path(pmClinic.byCode.get(d.first.code),'d'+n+'_'+d.day)+')　[题纸]('+pmPublic+'major/clinic/paper/d'+n+'_'+d.day+')　[录入与批改]('+pmPublic+'major/clinic/mark/d'+n+'_'+d.day+')'+pmMargin.dailyMD(n,d)+pmEvidence.dailyMD(n,d)+pmAtlas.dailyMD(n,d)+pmWeave.dailyMD(n,d)+pmBoard.dailyMD(n,d)+pmTrail.dailyMD(n,d)+pmDesk.dailyMD(d)+pmSession.dailyMD(n,d)+pmEnglishLab.dailyMD(n,d)+'\n- 计算训练　['+d.calc.name+']('+pmPublic+'number/m_'+d.calc.id+'_'+(1510+n*100+d.day)+')'+d.work.map(u=>'\n- 案例　['+u.caption+']('+pmPublic+pmDrillPath(u,u.chapter,'case')+')').join('')+d.quiz.map(q=>'\n- 选答　['+q.title+']('+pmPublic+pmRecord(q)+')').join('')+'\n- 英语　'+d.wordIds.map(i=>'['+PM.lexicon[i][1]+']('+pmPublic+'major/english/'+i+')').join('、')+(d.earlier.length?'\n- 回忆　'+d.earlier.map(u=>'['+u.code+']('+pmPublic+pmDrillPath(u,u.chapter,'all')+')').join('、'):'')+(d.essay?'\n- 论文　['+d.essay.title+']('+pmPublic+'major/papers/'+d.essay.chapter+')':'')+(d.refs.length?'\n- 近年变式　'+d.refs.map(id=>'['+archive.find(q=>q.id===id).topic+']('+pmPublic+'question/'+id+'/exams)').join('、'):'')+'\n\n'
 }).join('')
}
actions.pmAgenda=id=>download('高项-'+pmCountDays(+id)+'天计划.md',pmAgendaMarkdown(pmCountDays(+id)));

function pmGlobal(add){
 pmSolveGlobal(add);pmLabKit.include(add);pmClinic.include(add);pmWorkshop.include(add);pmMargin.include(add);pmEvidence.include(add);pmAtlas.include(add);pmWeave.include(add);pmBoard.include(add);pmTrail.include(add);pmDesk.include(add);pmReel.include(add);pmSession.include(add);pmJourney.include(add);
 add('pm','major/print/films','高项专题','案例题纸与视频讲评','手写 讲评 C01 C25 逐问 题纸');
 add('pm','major/print/lab','高项专题','计算题纸与分步推导','计算 纸质 J01 J66 题纸 推演');
 add('pm','major/print','高项专题','打印资料','精讲 PDF 下载 A4 练习纸 专题训练 参考答案 按需打印');
 add('pm','major/lab/crash','教材计算推演','关键路径与赶工','图 10-25 表 10-2 332 天 进度 工期压缩 费用');
 add('pm','major/lab/irr','教材计算推演','净现值与内部收益率','21.3 NPV IRR 折现 639 现金流');
 add('pm','major/page','高项专题','按页查课','教材页码 PDF 第四版 定位 目录 章末练习');
 add('pm','major/schedule','高项专题','全书学习计划','30 天强化 60 天稳步 429 项 日历 计划');
 add('pm','major','高项专题','信息系统项目管理师专题','第 4 版 四 24 章 课程 全套 精讲');
 for(const t of pmClasses)add('pm',pmChapter(t.n),'专题目录',pmCaption(t.n),pmIntro(t.n));
 for(const x of PM.exam)add('pm','major/syllabus/'+x.chapter+'/'+pmDash(x.scope),'大纲考点',x.scope+' '+x.title,x.units.join(' '));
 for(const u of PM.units)add('pm',pmPath(u),u.exercise?'专题案例':'专题讲义',pmItemName(u),pmContent(u));
 for(const u of pmCases)add('pm','major/cases/'+u.chapter,'案例训练',u.caption,[u.story,...u.tasks.flat(),PM.titles[u.chapter],local.data.pm?.notes?.[u.id]].join(' '));
 for(const t of PM.essays)add('pm','major/papers/'+t.chapter,'论文拆题',t.title,[t.focus,t.hook,t.artifacts,t.trap].join(' '));
 for(const t of PM.quiz)add('pm',pmRecord(t),pmKind(t),t.title,[t.story,t.prompt,t.answer,...t.options,local.data.pm?.notes?.[t.id]].join(' '));
 PM.lexicon.forEach(([tag,en,zh,use],i)=>add('pm','major/english/'+i,'专业英语',en+'　'+zh,tag+' '+use));
 add('pm','major/practice','专题训练','复习与默写','430 组自评 专项问题 背诵')
}
function pmBridge(n=0,code){
 const t=pmCh(n),a=code?pmUnits(code):t?.a;
 if(!t)return `<div class="panel pmShelf pmBridge"><div><h2>高项专题</h2><p>教材 24 章与大纲补充，含 ${pmSections.length} 节分段视频和 ${PM.units.length} 项学习内容。</p></div>${href('major','打开专题','btn primary')}</div>`;
 const start=a?.find(x=>!pmMastered(x))||a?.[0]||t.a[0];
 return `<div class="pmBridge row between"><div><b>${code?esc(code+' '+pmPart(start)[0]):'高项专题 · '+esc(t.name)}</b><p>${pmLearned(a||t.a)} / ${a?.length||t.a.length} 已掌握</p></div>
 <div class="buttons">${href(pmChapter(n),'分节讲义','btn small')}${pmUnit(start,I('circle-play',14)+' 配套视频','btn small',true)}</div></div>`
}
function pmBind(){
 if(track!=='pm')return;
 if(section!=='major'||params[0]!=='english')state.pmVLink='';
 if(section==='outline'&&params[0])actions.outlineJump(params[0]);
 if(section!=='major')return;
 pmDirectoryBind();
 const [page,code,leaf]=params,select=$('#pmChapterSelect'),mode=$('#pmDrillFilter'),group=$('#pmDrillSelect');
 if(select)select.onchange=()=>go(page==='page'?pmPageIndex(pmCh(+select.value)?.a[0]?.leadPage||1):page==='syllabus'?'major/syllabus/'+select.value:pmChapter(select.value));
 if(page==='syllabus'&&leaf&&/^(\d+-)*\d+$/.test(leaf))$('#pmScope-'+leaf+'-leaf')?.scrollIntoView({block:'start'});
 if(group&&mode)group.onchange=mode.onchange=()=>go(pmPracticeUrl(group.value,mode.value));
 if(page==='print')pmPrintBind();
 if(page==='solutions')pmSolveBind();
 if(page==='clinic')pmClinic.bind();
 if(page==='workshop')pmWorkshop.bind();
 if(page==='evidence')pmEvidence.bind();
 if(page==='atlas')pmAtlas.bind();
 if(page==='process')pmWeave.bind();
 if(page==='board')pmBoard.bind();
 if(page==='bridge')pmTrail.bind();
 if(page==='studio')pmDesk.bind();
 if(page==='reel')pmReel.bind();
 if(page==='full')pmSession.bind();
 if(page==='deep')pmJourney.bind();
 if(page==='page'||page==='pages')pmMargin.bind();
 if(page==='page')pmPageBind();
 if(page==='lab'){pmCrashBind();pmFinanceBind();pmLabKit.bind()}
 if(page==='watch')pmBindVideo(pmFind(pmCode(code)))
}
function pmFilter(k){
 if(pmClinic.search(k)||pmWorkshop.search(k)||pmMargin.search(k)||pmEvidence.search(k)||pmAtlas.search(k)||pmWeave.search(k)||pmBoard.search(k)||pmTrail.search(k))return true;
 if(k==='pmSearch'&&$('#pmList')){$('#pmList').innerHTML=pmCatalog();return true}
 if(k==='pmVSearch'&&$('#pmWords')){$('#pmWords').innerHTML=pmEnglishList();return true}
 return false
}
views.major=()=>{
 if(track!=='pm')return views.courses();
 const [page,p,x,y]=params;
 switch(page){
  case 'chapter':return pmChapterView(+p);
  case 'pages':return p==='paper'?pmMargin.paper(x,y):pmMargin.home(p);
  case 'page':return pmPageView(+p,+x,y);
  case 'print':return pmPrintCenter(p,+x);
  case 'lab':return pmLab(p,x);
  case 'schedule':return pmSchedule(+p,+x);
  case 'watch':case 'read':return pmReader(pmFind(pmCode(p)),page==='watch');
  case 'syllabus':return pmSyllabus(+p,pmCode(x));
  case 'cases':return pmCaseView(+p);
  case 'solutions':return pmSolveView(+p,+x);
  case 'clinic':return pmClinic.view(p,x,y);
  case 'workshop':return pmWorkshop.view(p,x,y);
  case 'evidence':return pmEvidence.view(p,x,y);
  case 'atlas':return pmAtlas.view(p,x,y);
  case 'process':return pmWeave.view(p,x,y);
  case 'board':return pmBoard.view(p,x,y);
  case 'bridge':return pmTrail.view(p,x,y);
  case 'studio':return pmDesk.view(p,x,y);
  case 'reel':return pmReel.view(p,x,y);
  case 'full':return pmSession.view(p,x,y);
  case 'deep':return pmJourney.view(p,x,y);
  case 'papers':return pmPaperView(+p);
  case 'practice':return pmPractice(+p||0,x);
  case 'drill':return pmDrill(pmItem(p),+x||0,y);
  case 'test':return pmTest(pmItem(p));
  case 'english':return pmEnglish();
  default:return pmHome()
 }
};
/* 印刷页与阅读器页码 */
const pmSource='https://github.com/ScienceNoBorders/ExperienceSharing/blob/master/books/'+encodeURIComponent('技术类')+'/'+encodeURIComponent('信息系统项目管理师第四版')+'.pdf';
const pmBookChapters=pmClasses.slice(0,24);
const pmByPage=n=>PM.units.filter(u=>u.page&&n>=(u.leadPage||u.page)&&n<=u.end).sort((a,b)=>Number(b.page===n||b.leadPage===n)-Number(a.page===n||a.leadPage===n));
let pmLocalLink=null;
const pmPageIndex=n=>'major/page/'+n;
function pmPageResource(n){
 const p=n+15;
 return `<section class="panel pmData" id="pmResource"><h2>与教材对读</h2>
 <p class="desc">《信息系统项目管理师教程》第 4 版，清华大学出版社</p>
 ${pmLocalLink?`<p class="pmBookFile">${esc(pmLocalLink.name)}</p>
 <div class="buttons"><a class="btn primary small" href="${pmLocalLink.url}#page=${p}" target="_blank" rel="noopener noreferrer">打开 PDF 第 ${p} 页</a><button class="minor" type="button" data-act="pmPDFClose">断开</button></div>`:`<button class="btn small" data-act="pmPDFPick" type="button">${I('book-open',15)} 选择本机 PDF</button>`}
 <input hidden type="file" accept=".pdf,application/pdf" id="pmLocalBook">
 <p class="desc">仅在本页签临时关联本机文件，不上传。刷新后需重新选择。若阅读器不支持跳页，请手动输入 ${p}。</p>
 ${ext(pmSource,'查看配套 PDF 来源','link')}</section>`
}
function pmPageView(n,slot,ctx){
 const t=pmActive(),fallback=t.leadPage||t.page||1;
 const valid=Number.isInteger(n)&&n>=1&&n<=730;
 if(!valid)n=fallback;
 const rows=pmByPage(n),o=pmMargin.find(n,slot)||pmMargin.find(n),a=o.u,fc=pmCh(a.chapter);
 const start=fc.a[0].leadPage,last=fc.work.end;
 return `<div class="row between pmBack">${crumb('major','高项专题')}${pmJump(a.chapter,true)}</div>`+
 heading('逐页精读','按教材页码查课 · 第 4 版第 1–730 页，对应配套 PDF 第 16–745 页',`<div class="buttons">${href('major/pages','全书题目','btn')}${href('major/pages/'+a.chapter,'本章精读','btn')}</div>`)+
 `<div class="pmGrid"><div class="stack">
 <section class="panel pmPagePicker"><form id="pmFindPage">
 <label class="select"><select id="pmPageType" aria-label="页码类型"><option value="paper">教材印刷页</option><option value="screen">PDF 页码</option></select>${I('chevron-down',15)}</label>
 <input class="pmPageInput" id="pmGoPage" value="${n}" required min="1" max="730" step="1" inputmode="numeric" type="number" aria-label="要查找的页码">
 <button type="submit" class="btn primary">${I('search',16)} 定位</button>
 </form>
 <div class="row between pmAround"><span>${n>1?href(pmPageIndex(n-1),'上一页','minor'):''}</span><b>教材第 ${n} 页　·　PDF 第 ${n+15} 页</b><span>${n<730?href(pmPageIndex(n+1),'下一页','minor'):''}</span></div></section>
 ${pmMargin.panel(n,o,ctx)}
 <section class="panel pmSheet"><div class="pmTop row between"><h2>${pmCaption(a.chapter)}</h2>${href(pmChapter(a.chapter),'本章课程','minor')}</div>
 <div class="pmPageIntro"><span class="pmMeta">${a.section}　${pmPart(a)[0]}　·　本节导读</span>
 <p>${esc(pmUnits(a.section)[0].lead)}</p>
 <div class="buttons">${pmUnit(a,I('play',15)+' 看对应视频','btn primary',true)}${pmUnit(a,'打开讲义','btn')}${href(pmJourney.page(n,o.slot),'本页串讲图解','btn')}${href(pmReel.page(n),'本页视频课表','btn')}${pmUnit(fc.work,'章末导读','btn')}${pmLabList(a).map(([name,path])=>href(path,'动手算 · '+name,'btn')).join('')}</div></div>
 ${rows.map(u=>pmRow(u)).join('')}</section>
 <p class="desc">页码根据目录中的起始页对应。同页跨越多个小节时，一并列出相关内容。编号旁的时间可直接跳到视频里的对应位置。</p>
 ${pmWorkshop.page(n)}${pmEvidence.page(n)}${pmAtlas.page(n)}${pmWeave.page(n)}${pmBoard.page(n)}${pmTrail.page(n)}${pmLabKit.pageBox(n)}<section class="panel pmSheet"><div class="pmTop row between"><h2>本章小节</h2><small>第 ${start}–${last} 页</small></div>
 ${fc.groups.map(g=>{const [name,page]=PM.sections[g];return href(pmPageIndex(page),`<b>${g}　${esc(name)}</b><small>第 ${page} 页</small>`,'pmPageGroup'+(g===a.section?' on':''))}).join('')}</section></div>
 <aside class="pmAside stack">${pmPageResource(n)}<div class="panel pmData"><h2>按章定位</h2>${pmBookChapters.map(v=>href(pmPageIndex(v.a[0].leadPage),`<span>${pad(v.n)}　${v.name}</span><small>${v.a[0].leadPage}–${v.work.end}</small>`,'pmPair'+(v===fc?' on':''))).join('')}</div></aside></div>`
}
function pmPageBind(){
 const form=$('#pmFindPage'),input=$('#pmGoPage'),kind=$('#pmPageType');if(!form)return;
 const page=+input.value;
 if(state.pmPageType==='screen'){kind.value='screen';input.min=16;input.max=745;input.value=page+15}
 kind.onchange=()=>{
  const next=kind.value==='screen',delta=next?15:-15;
  if(input.value&&Number.isInteger(+input.value))input.value=+input.value+delta;
  input.min=next?16:1;input.max=next?745:730;state.pmPageType=kind.value;input.focus();input.select()
 };
 form.onsubmit=e=>{e.preventDefault();if(form.checkValidity())go(pmPageIndex(+input.value-(kind.value==='screen'?15:0)))}
}
actions.pmPDFPick=()=>{
 const input=$('#pmLocalBook');if(!input)return;
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return;
  try{
   const head=await f.slice(0,5).text();
   if(head!=='%PDF-')throw Error();
   if(!input.isConnected)return;
   const next=URL.createObjectURL(f);
   if(pmLocalLink)URL.revokeObjectURL(pmLocalLink.url);
   pmLocalLink={name:f.name,url:next};render(false);
   $('#pmResource a')?.focus({preventScroll:true});toast('已在当前标签页关联教材。')
  }catch{toast('请检查是否为可读取的 PDF 文件。');input.value=''}
 };
 input.click()
};
actions.pmPDFClose=()=>{if(pmLocalLink)URL.revokeObjectURL(pmLocalLink.url);pmLocalLink=null;render(false);toast('已断开本机文件。')};
function pmLabList(u){return pmLabKit.linkList(u)}
const pmCrashBase=[
 ['A',1,2,2,1200,1,1500],['B',2,3,4,2500,3,2700],['C',3,4,10,5500,7,6400],
 ['D',4,5,4,3400,2,4100],['E',4,7,7,1400,5,1600],['F',4,6,6,1900,4,2200],
 ['G',5,7,5,1100,3,1400],['H',6,8,6,9300,4,9900],['I',8,10,7,1300,5,1700],
 ['J',7,9,8,4600,6,4800],['K',10,13,2,300,1,400],['L',9,11,4,900,3,1000],
 ['M',9,12,5,1800,3,2100],['N',12,13,6,2600,3,2960]
].map(([id,a,b,normal,cost,fast,total])=>({id,a,b,normal,cost,fast,total,limit:normal-fast,rate:(total-cost)/(normal-fast)}));
const pmPathNames=['ABCDGJMN','ABCDGJLN','ABCEJMN','ABCEJLN','ABCFHIK','ABCDIK'];
function pmCrashStatus(cuts={}){
 const days={},extra={};let more=0,base=0;
 for(const {id,normal,rate,cost} of pmCrashBase){
  days[id]=normal-(cuts[id]||0);extra[id]=(cuts[id]||0)*rate;
  more+=extra[id];base+=cost
 }
 const times=pmPathNames.map(path=>sum([...path].map(id=>days[id]))),duration=Math.max(...times);
 const critical=pmPathNames.filter((path,i)=>times[i]===duration);
 return {days,extra,more,base,times,duration,critical}
}
// 第 332 页。将 14 项按汇合节点分组，逐个列举各组方案。相同工期只保留最低费用，再比较不晚于目标的所有工期。
let pmBestCost;
function pmCrashChoices(){
 if(pmBestCost)return pmBestCost;
 function block(ids,fn){
  const group=pmCrashBase.filter(x=>ids.includes(x.id)),rows=[];
  function step(i,d,cuts,fee){
   if(i===group.length){rows.push({t:fn(d),fee,cuts});return}
   const {id,normal,limit,rate}=group[i];
   for(let k=0;k<=limit;k++)step(i+1,{...d,[id]:normal-k},k?{...cuts,[id]:k}:cuts,fee+rate*k)
  }
  step(0,{},{},0);return rows
 }
 const start=block('ABC',d=>d.A+d.B+d.C),inter=block('DEG',d=>Math.max(d.D+d.G,d.E)),
 end=block('JLMN',d=>d.J+Math.max(d.L,d.M)+d.N),side=block('FHIK',d=>d.F+d.H+d.I+d.K);
 const opt={};
 for(const a of start)for(const b of inter)for(const c of end)for(const v of side){
  // 虚边 5→8 接到 I，但 D 最长 4 天，F+H 最短 8 天。
  const t=a.t+Math.max(b.t+c.t,v.t),fee=a.fee+b.fee+c.fee+v.fee;
  let rec=opt[t];
  if(!rec||rec.fee>fee)rec=opt[t]={fee,plans:[]};
  if(rec.fee===fee)rec.plans.push({...a.cuts,...b.cuts,...c.cuts,...v.cuts})
 }
 for(let i=29;i<=44;i++)if(opt[i-1].fee<opt[i].fee)opt[i]=opt[i-1];
 pmBestCost=opt;return opt
}
function pmCrashSvg(s,select){
 const pts=[[],[27,52],[135,52],[243,52],[353,52],[460,155],[460,52],[460,257],[571,52],[571,257],[694,52],[637,155],[694,257],[804,155]];
 const lit=select==null?s.critical:[pmPathNames[select]];
 const lines=pmCrashBase.concat([{a:5,b:8,id:''},{a:11,b:12,id:''}]).map(({id,a,b})=>{
  const active=lit.some(t=>t.includes(id||(a===5?'DI':'LN')));
  const [x,y]=pts[a],[X,Y]=pts[b],r=Math.hypot(X-x,Y-y),dx=(X-x)/r,dy=(Y-y)/r;
  const disp={E:[-20,25],D:[-15,13],G:[21,7],L:[-15,-5],K:[10,-9],N:[18,19]};
  const [sx,sy]=disp[id]||[0,-13];
  return `<g class="${active?'pmHot':''}"><line x1="${x+17*dx}" y1="${y+17*dy}" x2="${X-20*dx}" y2="${Y-20*dy}" marker-end="url(#pmArrow${active?1:0})" ${id?'':'stroke-dasharray="5 5"'} />${id?`<text text-anchor="middle" x="${(x+X)/2+sx}" y="${(y+Y)/2+sy}">${id} ${s.days[id]}</text>`:''}</g>`
 }).join('');
 return `<svg class="pmNet" viewBox="0 0 832 302" role="img" aria-label="双代号网络，关键路径 ${s.critical.join('、')}。各路径天数见下表。">
 <defs>${[0,1].map(i=>`<marker id="pmArrow${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--${i?'accent':'faint'})"/></marker>`).join('')}</defs>
 ${lines}${pts.slice(1).map(([x,y],i)=>`<g class="pmEvent"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y+6}" text-anchor="middle">${i+1}</text></g>`).join('')}</svg>`
}
function pmLab(kind,example){
 if(!['crash','irr'].includes(kind))return pmLabKit.view(kind,example);
 const first=kind!=='irr';
 const link=first?'10.9':'21.3',u=pmFind(link),no=first?332:639;
 return `<div class="row between pmBack">${crumb('major/lab','教材计算推演')}${href('math','全部计算题型','link')}</div>`+
 heading('教材计算推演','对照图表，先自己做一遍，再核对每一步的依据。')+
 `<nav class="pmNav" aria-label="教材推演">${href('major/lab','全部题型')}${[['crash','关键路径与赶工'],['irr','净现值与内部收益率']].map(([id,name])=>href('major/lab/'+id,name,id===(first?'crash':'irr')?'active':'')).join('')}</nav>
 <section class="panel pmBridge"><div><b>${first?'把 44 天缩到 38 天，最少要多花多少钱？':'教材中的 25.87% 代回去，净现值为零吗？'}</b>
 <p>${first?'第 10 章 · 图 10-25 和表 10-2。按整数天赶工，费用按天线性增加。':'第 21 章 · 练习第 2 题。各年末等间隔现金流，金额单位为万元。'}</p></div>
 <div class="buttons">${pmLabPaper('major/lab/'+kind,'btn')}${href(pmPageIndex(no),'教材第 '+no+' 页','btn')}${pmUnit(u,'章末导读','btn')}</div></section>
 ${first?pmCrashView():pmFinanceView()}`
}
function pmCrashView(){
 return `<div class="pmGrid pmLab"><div class="stack">
 <section class="panel pmLabBlock">
 <div class="row between"><h2>进度网络</h2><div class="buttons"><label class="select"><select id="pmDeadline" aria-label="目标工期">${Array.from({length:17},(_,i)=>`<option value="${44-i}" ${i===6?'selected':''}>目标 ${44-i} 天</option>`).join('')}</select>${I('chevron-down',15)}</label><button class="btn" id="pmBase">${I('rotate-ccw',15)} 还原</button></div></div>
 <div class="pmLabResult" aria-live="polite" id="pmCrashStat"></div>
 <div class="pmPan" tabindex="0" id="pmNetwork"></div>
 <p class="desc" id="pmNetText"></p>
 <div id="pmCrashLines">${pmPathNames.map((p,i)=>`<button type="button" class="pmTrace" data-pick="${i}" aria-pressed="false"><b>${p}</b><span><i></i></span><small></small></button>`).join('')}</div>
 <p class="desc">点一条路径可追踪它经过的活动，再点一次返回关键路径。虚边 5→8 和 11→12 耗时为零。上图可以左右滑动。</p></section>
 <section class="panel pmLabBlock"><div class="row between"><h2>调整赶工天数</h2><button class="minor" id="pmClearCuts">清空调整</button></div>
 <p class="desc">蓝色标出当前关键活动。每次调整后检查全部路径，尤其留意新出现的并列最长路径。金额单位为元。</p>
 <div class="pmPan" tabindex="0"><table class="pmLabTable pmCrashTable">
 <thead><tr><th>活动</th><th>缩短天数</th><th>现工期</th><th>元 / 天</th><th>已增费</th><th>正常 → 最短</th><th>正常费 → 赶工费</th></tr></thead>
 <tbody>${pmCrashBase.map(({id,rate,normal,fast,cost,total})=>`<tr id="pmTask${id}"><th scope="row">${id}</th><td><div class="pmStep"><button data-delta="-1" aria-label="${id} 少赶工一天">−</button><b>0</b><button data-delta="1" aria-label="${id} 多赶工一天">＋</button></div></td><td>${normal}</td><td>${rate}</td><td>0</td><td>${normal} → ${fast}</td><td>${cost} → ${total}</td></tr>`).join('')}</tbody>
 </table></div><div id="pmMiniStat" role="status"></div></section>
 </div><aside class="stack pmAside"><section class="panel pmLabBlock"><h2>方案核对</h2><div id="pmCrashStatus"></div>
 <details class="pmLabHint" id="pmMethod"><summary>查看最低费用与方案</summary><div id="pmPlans"></div></details></section>
 <section class="panel"><h2>三步检查</h2>
 <p><b>1　定路径</b>　相遇处必须等到所有紧前活动结束。把六条路径中最长的工期写在卷面上。</p>
 <p><b>2　算斜率</b>　每天增费＝（赶工费－正常费）÷（正常天数－赶工天数）。例如 G 每缩短一天增加 150 元。</p>
 <p><b>3　看汇合</b>　当两条路径同时决定工期，只缩其中一条可能白花钱。比较共同活动与两边分别赶工的总价。</p>
 ${pmUnit(pmFind('10.7.2'),'复习制订进度计划','link')}</section></aside></div>`
}
function pmCrashBind(){
 const el=$('#pmDeadline');if(!el)return;
 let cuts={},select=null;
 const opt=pmCrashChoices();
 function repaint(){
  const target=+el.value,s=pmCrashStatus(cuts),best=opt[target];
  $('#pmNetwork').innerHTML=pmCrashSvg(s,select);
  $('#pmNetText').textContent=select==null?'蓝色为关键路径，共 '+s.critical.length+' 条。字母旁为当前活动天数。':'单独追踪 '+pmPathNames[select]+'，共 '+s.times[select]+' 天。';
  $('#pmCrashStat').innerHTML=[['当前工期',s.duration+' 天'],['增加费用',s.more+' 元'],['总直接费',s.more+s.base+' 元']].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
  const over=s.duration-target;
  const msg=over>0?'还需缩短 '+over+' 天。超过目标的路径有 '+s.times.filter(t=>t>target).length+' 条。':s.more===best.fee?'达到目标，已是最低增费。':'达到目标，还可以省 '+(s.more-best.fee)+' 元。';
  $('#pmMiniStat').textContent=s.duration+' 天　＋'+s.more+' 元　'+msg;
  $('#pmCrashStatus').innerHTML=`<b>${msg}</b><p>${pmCrashBase.filter(a=>cuts[a.id]).map(a=>a.id+' 减 '+cuts[a.id]+' 天').join('，')||'尚未缩短任何活动'}。</p>`;
  for(const {id,limit} of pmCrashBase){
   const tr=$('#pmTask'+id),v=cuts[id]||0;
   tr.classList.toggle('pmCritical',s.critical.some(t=>t.includes(id)));
   tr.querySelector('b').textContent=v;tr.cells[2].textContent=s.days[id];tr.cells[4].textContent=s.extra[id];
   tr.querySelector('[data-delta="-1"]').disabled=!v;tr.querySelector('[data-delta="1"]').disabled=v===limit
  }
  for(const [i,b] of [...document.querySelectorAll('.pmTrace')].entries()){
   const hot=s.times[i]===s.duration;b.classList.toggle('pmCritical',hot);b.setAttribute('aria-pressed',String(i===select));
   b.querySelector('i').style.width=100*s.times[i]/44+'%';
   b.querySelector('small').textContent=(hot?'关键 · ':'')+s.times[i]+' 天'
  }
 }
 function solutions(){
  const target=+el.value,{fee,plans}=opt[target];
  $('#pmPlans').innerHTML=`<p><b>${target} 天以内，最少增加 ${fee} 元。</b></p>
  ${target===38?'<p>原最长路径至少要减 6 天。沿这条路径买下最便宜的 6 天，J 两天 200 元，N 三天 360 元，最后一天选 G 或 M，需 150 元。两案都满足其余路径的上限，因此这个下界可以达到。</p>':'<p>将活动按 ABC、DEG、JLMN、FHIK 分组，逐组列举可缩天数。对每一种组合先取最长路径，再在达标的方案中找最低增费。</p>'}
  ${plans.slice(0,4).map((c,i)=>`<div class="pmTry"><p>${Object.entries(c).map(([k,v])=>k+' 减 '+v+' 天').join('，')||'无需赶工'}。</p><button class="btn" data-choice="${i}">代入方案 ${i+1}</button></div>`).join('')}`
 }
 $('#pmPlans').onclick=e=>{const btn=e.target.closest('button');if(btn){cuts={...opt[+el.value].plans[+btn.dataset.choice]};select=null;repaint()}};
 $('.pmCrashTable').onclick=e=>{
  const btn=e.target.closest('button[data-delta]');if(!btn)return;
  const id=btn.closest('tr').id.slice(-1);cuts[id]=(cuts[id]||0)+Number(btn.dataset.delta);repaint()
 };
 $('#pmCrashLines').onclick=e=>{const b=e.target.closest('button');if(b){select=select===+b.dataset.pick?null:+b.dataset.pick;repaint()}};
 $('#pmClearCuts').onclick=()=>{cuts={};select=null;repaint()};
 $('#pmBase').onclick=()=>{cuts={};el.value=38;el.onchange()};
 el.onchange=()=>{$('#pmMethod').open=false;select=null;solutions();repaint()};
 el.onchange()
}
const pmCash=[-50,-80,40,60,60,60,60];
const pmMoney=(n,p=4)=>Math.abs(n)<.5*10**(-p)?(0).toFixed(p):n.toFixed(p);
function pmNpv(cash,i){return sum(cash.map((c,t)=>c/(1+i)**t))}
function pmIrr(cash){
 // 仅对负投入后转为正回报的常规现金流报告单一内部收益率。
 const signs=cash.filter(c=>c!==0).map(c=>Math.sign(c));
 if(!signs.length)return {message:'各期现金流均为零，任意折现率的净现值都为零，没有唯一的内部收益率。'};
 if(signs.every(s=>s===signs[0]))return {message:'各期非零现金流同号，折现率大于 −100% 时净现值不会过零。'};
 if(signs[0]!==-1||signs.lastIndexOf(-1)>signs.indexOf(1))return {message:'现金流没有按先投入、后回收的顺序只变号一次。非常规项目需核对是否有多解，当前仅显示净现值。'};
 let a=-.999999,b=1;
 while(pmNpv(cash,b)>0&&b<1e13)b*=2;
 if(pmNpv(cash,a)<0||pmNpv(cash,b)>0)return {message:'根在可稳定求解的区间以外，请调整现金流量级。'};
 for(let k=0;k<100;k++){
  const mid=(a+b)/2;
  if(pmNpv(cash,mid)>0)a=mid;else b=mid
 }
 const r=(a+b)/2;
 const low=Math.max(-.99,(Math.ceil(r*100)-1)/100),high=low+.01;
 return {r,low:r<low?r:low,high}
}
function pmRateSvg(cash,i,irr){
 const w=630,h=242,l=86,r=w-24,a=22,b=h-41;
 const rr=irr.r,shown=Number.isFinite(rr)&&rr<=2&&rr>=-.4;
 const from=Math.min(i,shown?rr:0,0)<0?Math.min(-.1,Math.floor(Math.min(i,shown?rr:0)*10)/10):0;
 const to=Math.max(.5,Math.ceil(Math.max(i,shown?rr:0)*10)/10);
 const at=t=>pmNpv(cash,t),pts=Array.from({length:161},(_,k)=>from+(to-from)*k/160);
 const ny=pts.map(at),upper=Math.max(0,...ny),lower=Math.min(0,...ny),dy=(upper-lower)||1;
 const x=t=>l+(t-from)*(r-l)/(to-from),y=v=>a+12+(upper-v)*(b-a-24)/dy;
 const label=v=>Math.abs(v)>99999?v.toExponential(1):pmMoney(v,Math.abs(v)<10?2:1);
 const desc='当前折现率 '+pmMoney(i*100,2)+'%，净现值 '+pmMoney(at(i))+' 万元。';
 const pt=(id,t,val)=>`<circle cx="${x(t)}" cy="${y(val)}" r="6" class="${id}"/>`;
 return `<svg role="img" class="pmRateCurve" aria-label="折现率与净现值曲线。${desc}" viewBox="0 0 ${w} ${h}">
 ${[0,1,2,3,4].map(k=>{const t=from+(to-from)*k/4;return `<line x1="${x(t)}" y1="${a}" x2="${x(t)}" y2="${b}"/><text x="${x(t)}" y="${h-15}" text-anchor="middle">${+(t*100).toFixed(1)}%</text>`}).join('')}
 ${[...new Set([upper,lower,0])].filter(v=>!v||Math.abs(y(v)-y(0))>17).map(v=>`<line class="${v===0?'pmZero':''}" x1="${l}" y1="${y(v)}" x2="${r}" y2="${y(v)}"/><text x="${l-10}" y="${y(v)+5}" text-anchor="end">${label(v)}</text>`).join('')}
 <polyline points="${pts.map((t,k)=>x(t)+','+y(ny[k])).join(' ')}"/>
 <line class="pmGuide" x1="${x(i)}" x2="${x(i)}" y1="${a}" y2="${b}"/>
 ${shown?pt('pmRoot',rr,0):''}${pt('pmRateNow',i,at(i))}</svg>`
}
function pmFinanceView(){
 return `<div class="pmGrid pmLab"><div class="stack">
 <section class="panel pmLabBlock"><div class="row between"><h2>收益率试算</h2><button type="button" class="btn" id="pmCashBase">${I('rotate-ccw',15)} 还原题设</button></div>
 <div class="pmLabResult" id="pmRevenue" aria-live="polite"></div>
 <div class="pmPan" id="pmNpvChart" tabindex="0"></div>
 <p class="desc" id="pmNpvLegend"></p>
 <label class="pmRateLabel" for="pmRate">年折现率<input type="range" id="pmRate" min="-40" max="200" step=".01" value="10"><span><input id="pmRateInput" type="number" min="-40" max="200" step=".01" value="10" aria-label="折现率百分比" required> %</span></label>
 <div class="buttons">${[0,10,25,25.87,26].map(t=>`<button class="btn" data-rate="${t}">${t}%</button>`).join('')}<button class="btn" id="pmToRoot">代入精确根</button></div>
 <p class="desc" id="pmNpvText"></p></section>
 <section class="panel pmLabBlock"><h2>逐年现金流量</h2>
 <p class="desc">收入填正数，支出填负数。点选金额即可改写，试试把最后一笔 60 改成 0。每行四舍五入仅供展示，合计按完整精度计算。</p>
 <div class="pmPan" tabindex="0"><table class="pmLabTable"><thead><tr><th>年末</th><th>净流量 / 万元</th><th>折现系数</th><th>现值 / 万元</th><th>现值累计</th></tr></thead>
 <tbody>${pmCash.map((c,k)=>`<tr id="pmYear${k}"><th scope="row">${k}</th><td><input type="number" step=".01" required min="-99999" max="99999" value="${c}" aria-label="第 ${k} 年净流量"></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table></div>
 <p class="desc">折现系数＝1 ÷ (1＋i)ᵗ，第 0 年的系数始终为 1。净现值 NPV 等于各期现金流折到第 0 年后的总和。</p></section>
 </div><aside class="pmAside stack">
 <section class="panel"><h2>定位过零点</h2><div id="pmRateSteps"></div>
 <details class="pmLabHint"><summary>对照教材第 2 题</summary><p>10% 时净现值约为 67.514 万元，选 B。内部收益率在 25% 与 26% 之间，二分约得 25.7854%。教材的 A 项 25.87% 最接近，但回代后净现值约为 −0.2412 万元。</p><p>考试要按题干选择最合适的选项。练习时保留中间精度，最后再舍入。</p></details></section>
 <section class="panel"><h2>对比两种算法</h2><p>净现值给定折现率求金额。内部收益率 IRR 给定净现值为零，反求折现率。</p>
 <p>先找净现值异号的两端，再试中点。如果中点为正，保留右半段。如果为负，保留左半段。这里的方向适用于先投入、后回收的常规投资项目。</p>
 ${pmUnit(pmFind('21.1.2'),'复习项目经济评价','link')}</section></aside></div>`
}
function pmFinanceBind(){
 const rate=$('#pmRate');if(!rate)return;
 const field=$('#pmRateInput'),go=$('#pmToRoot'),rows=pmCash.map((_,k)=>$('#pmYear'+k)),inputs=rows.map(row=>row.querySelector('input'));
 function refresh(exact=false){
  const valid=inputs.every(e=>e.validity.valid)&&field.validity.valid;
  if(!valid){
   $('#pmRevenue').textContent='请补全数字。折现率范围为 −40% 至 200%，年净流量限 ±99999 万元，最多两位小数。';
   for(const id of ['pmRateSteps','pmNpvChart','pmNpvLegend','pmNpvText'])$('#'+id).textContent='';
   for(const row of rows)for(let i=2;i<=4;i++)row.cells[i].textContent='—';
   go.disabled=true;return
  }
  const cash=inputs.map(e=>+e.value),irr=pmIrr(cash),root=Number.isFinite(irr.r);
  go.disabled=!root||irr.r<-.4||irr.r>2;
  const use=exact===true&&!go.disabled;
  if(use)field.value=pmMoney(irr.r*100,2);
  rate.value=field.value;
  const i=use?irr.r:+field.value/100,npv=pmNpv(cash,i),z=Math.abs(npv)<1e-7;
  let pv=0;
  for(const [k,row] of rows.entries()){
   const f=(1+i)**-k,v=f*cash[k];pv+=v;row.cells[2].textContent=pmMoney(f,6);row.cells[3].textContent=pmMoney(v);row.cells[4].textContent=pmMoney(pv)
  }
  $('#pmRevenue').innerHTML=[['折现率',pmMoney(i*100,use?4:2)+'%'],['净现值 · 万元',pmMoney(npv)],['内部收益率',root?pmMoney(irr.r*100,4)+'%':'见说明']].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
  $('#pmNpvChart').innerHTML=pmRateSvg(cash,i,irr);
  $('#pmNpvLegend').textContent='横轴为折现率，纵轴为净现值（万元）。实心点为当前试算。'+(go.disabled?'':'空心圈为内部收益率。');
  $('#pmNpvText').textContent=(use?'已用未舍入的根计算，输入框显示至两位小数。':'')+(z?'净现值约为零，投资收益刚好达到所设的折现率。':npv>0?'净现值为正。独立项目若仅按净现值标准判断，可以接受。':'净现值为负。仅按净现值标准判断，未达到所设的收益要求。');
  const at=t=>pmNpv(cash,t);
  let a=irr.low,b=irr.high;
  $('#pmRateSteps').innerHTML=!root?`<p>${irr.message}</p>`:`<p>把两端的折现率代回公式。下面每一行都用当前的现金流计算，单位为万元。</p>
   <div class="pmTrial">${[a,b].map(t=>`<div><span>${pmMoney(100*t,2)}%</span><b>${pmMoney(at(t))}</b></div>`).join('')}</div>
   <p>继续二分试算，区间会逐步缩小。</p>
   <div class="pmTrial">${Array.from({length:5},()=>{const t=(a+b)/2,v=at(t);if(v>0)a=t;else b=t;return `<div><span>${pmMoney(100*t,4)}%</span><b>${pmMoney(v)}</b></div>`}).join('')}</div><p>继续求得约 ${pmMoney(irr.r*100,4)}%。${go.disabled?'这个根在滑块范围外。':''}</p>`
 }
 rate.oninput=()=>{field.value=rate.value;refresh()};
 field.oninput=()=>refresh();for(const e of inputs)e.oninput=()=>refresh();
 go.onclick=()=>refresh(true);
 for(const b of document.querySelectorAll('[data-rate]'))b.onclick=()=>{field.value=b.dataset.rate;refresh()};
 $('#pmCashBase').onclick=()=>{pmCash.forEach((v,k)=>inputs[k].value=v);field.value=10;refresh()};refresh()
}
/* A4 纸质讲义与专项练习 */
const pmGuide=pmPrintData.major,pmWorkbook=pmPrintData['major-practice'],pmSheets=pmWorkbook.toc;
const pmBookRange=u=>u?.code?pmGuide.units[pmDash(u.code)]:null;
function pmRanges(groups,sep='-'){
 const spans=[];
 for(let [low,high=low] of groups.filter(Boolean).sort((a,b)=>a[0]-b[0])){
  const tail=spans.at(-1);
  if(tail&&low<=tail[1]+1)tail[1]=Math.max(high,tail[1]);else spans.push([low,high])
 }
 return {first:spans[0]?.[0],pages:sum(spans.map(([a,b])=>b-a+1)),range:spans.map(([a,b])=>a===b?a:a+sep+b).join(', ')}
}
function pmPDF(key,value,label='',cls='btn'){
 const item=pmPrintData[key],name='信息系统项目管理师-'+item.title+'.pdf';
 const range=Array.isArray(value)?pmRanges(value):null,page=range?.first;
 if(range&&!page)return '';
 return `<a class="${cls}" href="print/${key}.pdf${page?'#page='+page:''}" ${page?'target="_blank" rel="noopener"':'download="'+name+'"'}><span>${I(page?'file-text':'download',15)} ${esc(label||'下载 PDF')}</span>${page?' <small>'+range.range+' 页</small>':''}</a>`
}
const pmBookLink=(us,name='精讲 PDF',cls='minor')=>pmPDF('major',us.map(pmBookRange),name,cls);
const pmPracticeLink=(id,text,cls='pmPair')=>pmSheets[id]?pmPDF('major-practice',[[pmSheets[id]]],text,cls):'';
const pmNText=n=>n<=24?'第 '+n+' 章':'补充 '+n;
const pmPartSpan=(k,last)=>[pmSheets[k],last?pmSheets[last]-1:pmSheets[k]];
const pmRegimen=()=>[
 ['过程组与知识领域',['recall'],['gridA']],
 ...Array.from({length:10},(_,i)=>[PM.titles[i+8]+'默写',['recall'+(i+8),i===9?'dom1':'recall'+(i+9)],['recallA'+(i+8),i===9?'domA1':'recallA'+(i+9)]]),
 ['八大绩效域',['dom1','lab'],['domA1','labA']],
 ['案例改错',['lab'],['labA']],['关键路径与赶工',['lab1'],['labA1']],['挣值与完工估算',['lab2'],['labA2']],['净现值与内部收益率',['lab3'],['labA3']],
 ...[2026,2025,2024,2023,2022].map(y=>[y+' 年考点改编',['arc'+y,y===2022?'vocab':'arc'+(y-1)],['ans'+y,y===2022?'extraA':'ans'+(y-1)]]),
 ['专业英语词表',['vocab','extra']],['职业道德与英语阅读',['extra','ethics'],['extraA','ethicsA']],['职业道德综合案例',['ethics'],['ethicsA']],
 ['论文框架与项目卡',['paper','project0']],['7 个项目素材',['project0','essay5']],['16 个论文方向',['essay5','log']],['复盘表',['log']]
].map(([name,q,a])=>({name,id:q[0],q:pmPartSpan(...q),a:a&&pmPartSpan(...a)}));
function pmPrintFor(n){
 const row=pmRegimen().find(r=>r.id===('recall'+n))||pmRegimen().find(r=>r.id===({18:'dom1',21:'lab3',25:'ethics',26:'vocab'})[n]);
 if(!row)return '';
 return pmPDF('major-practice',[row.q],row.name,'pmPair')+(row.a?pmPDF('major-practice',[row.a],'训练册核对页','pmPair'):'')
}
function pmPrintBridge(){
 return `<div class="panel pmShelf"><div><h2>高项专题 · 按需打印</h2><p>全书精讲 ${pmGuide.pages} 页，专题训练 ${pmWorkbook.pages} 页，案例讲评与计算推演 ${pmLabBook.pages} 页。另有辨析、章末讲评、逐页精读、案例联训、图表、过程、绩效、考纲跟学及案例与论文九册。可以按章、学习日或题型选择范围。</p></div>${href('major/print',I('printer',16)+' 挑选打印页','btn')}</div>`
}
function pmPrintRows(key,list,answers){
 return `<div class="pmPaperRows">${list.map(({name,sub,q,a},i)=>`<div class="pmPrintRow">
 <label><input type="checkbox" class="pmPick" value="${i}" checked><span>${esc(name)}${sub?'<small>'+esc(sub)+'</small>':''}</span></label>
 <div class="buttons">${pmPDF(key,[q],answers?'训练':'讲义','minor')}${a?pmPDF(key,[a],'核对','minor'):''}</div></div>`).join('')}</div>`
}
const pmLabBook=pmPrintData['major-lab'];
const pmLabPaper=(path,cls='pmPair',mode='all')=>{
 const r=pmLabBook.sets[path];if(!r)return '';
 const piece=mode==='answer'?'':pmPDF('major-lab',[r.q],r.id+' · 练习纸',cls);
 return piece+(mode==='q'?'':pmPDF('major-lab',[r.a],r.id+(r.id.startsWith('C')?' · 逐问讲评':' · 分步推导'),cls))
};
function pmCalcList(tab){
 const rows=tab==='films'?pmSolutions.map(v=>({path:pmSolvePath(v.n),name:v.title,sub:pmCaption(v.n),type:v.n>=8&&v.n<=18?'core':v.n>=3&&v.n<=20||v.n>=24?'exam':'extra'})):
 [...pmLabKit.all.map(s=>({name:s.title,sub:s.source+' · '+pmLabKit.byKey(s.module).title,path:pmLabKit.path(s),type:s.module})),
 {path:'major/lab/crash',name:'限期交付与最小赶工费',sub:'第 10 章案例题 · 综合加练',type:'crash'},
 {path:'major/lab/irr',name:'折现试算与内部收益率',sub:'第 21 章练习 2 · 综合加练',type:'irr'}];
 return rows.map(t=>{const entry=pmLabBook.sets[t.path];return {...entry,...t,name:entry.id+'　'+t.name}})
}
function pmPickTopic(tab){
 const data=tab==='films'?[['core','十大管理与绩效域（11 组）'],['exam','案例分析大纲范围（20 组）'],['extra','其他拓展案例（5 组）']]:
 [['book','第 21 章例 1 到例 24'],['end','第 21 章章末题'],...pmLabKit.topics.map(x=>[x.key,x.title])];
 return select('pmPickTopic',[['all','全部题目'],...data],'all','按专题选择打印题目').replace('data-select=', 'id=')
}
function pmPrintCenter(tab,order){
 const active=['30','60','practice','all','films','lab'].includes(tab)?tab:'all',practice=active==='practice',week=['30','60'].includes(active);
 const paper=active==='lab'||active==='films',hasKeys=practice||paper;
 const key=paper?'major-lab':practice?'major-practice':'major',book=pmPrintData[key],days=week&&pmBuildDays(+active);
 const chosen=week?days.find(t=>t.day===order)||days[pmChooseDay(+active)-1]:null;
 const list=paper?pmCalcList(active):practice?pmRegimen():pmClasses.map(t=>({name:pmNText(t.n)+'　'+t.name,sub:t.groups.length+' 节课 · '+t.a.length+' 项',q:[pmBookRange(t.a[0])[0],pmBookRange(t.a.at(-1))[1]]}));
 const lecture=chosen?.list||[];
 const current=pmRanges(lecture.map(pmBookRange));
 const subject=paper?(active==='films'?'案例题纸与讲评':'计算题纸与推导'):practice?'训练纸与核对页':week?'第 '+chosen.day+' 天 · '+chosen.tag:'逐章打印';
 return pmHead('print','高项打印资料','A4 大小，封面为第 1 页。打开 PDF 后，在打印对话框中输入所选页码。')+
 `<div class="pmPrintBooks">${[['major','24 章与大纲补充。每项含讲解和自测，扫一扫可打开配套微课。'],['major-full','6 套三科原创模考。题本与解析分开，附答题卡、作文格纸和 271 个考点索引。'],['major-reading','26 篇英文项目短文、78 道单选、372 张词卡和 8 组同缩写辨义。每篇短文一页，另附答题卡与逐题解析。'],['major-studio','20 份材料题及讲评、16 篇批注范文与 96 道练笔。含五层分解、进度网络和个人改稿单。'],['major-bridge','26 节考纲跟学。每个考点先做判断、选证据，再用变化后的条件检验理解。'],['major-practice','默写、案例、计算、五年考点与写作练习。参考要点集中在书末。'],['major-lab','25 组案例、64 组计算及两项加练。按题号选题，扫码可看视频或改动参数。'],['major-clinic','429 道单选题，另附错因记录页和答案速查表。扫题纸可录入批改，扫解析页可回看讲评。'],['major-workshop','238 道原创追问，按教材章末题序编排。先写判断依据和结论，再对照原书解法。'],['major-evidence','49 个管理过程和 39 项绩效目标。每题三项自评，另附易错点与教材拓展。'],['major-board','八大绩效域与 39 项目标。117 组推演练习，按图表核实结论，附复述与写作提纲。'],['major-process','49 道情境判断与 667 条过程线索。含分栏详解、文件交接和索引。'],['major-atlas','217 幅图、122 张表。含读图练习、重绘图解、过程矩阵、计算推导与标准索引。'],['major-margin','逐页对照 730 页教材，共 788 道原创题与 2,028 处关键词。选印默写题纸或解析，按教材页码复习。']].map(([k,desc])=>`<section class="panel pmData"><small>${pmPrintData[k].pages} 页　·　${(pmPrintData[k].size/1048576).toFixed(1)} MB</small><h2>${pmPrintData[k].title}</h2><p>${desc}</p><div class="buttons">${pmPDF(k,null,'下载整本','btn small')}${pmPDF(k,[[2]],'目录','minor')}${k==='major-clinic'?href('major/clinic/paper','按章或错题选印','minor')+href('major/clinic/mark','录入与批改','minor'):k==='major-workshop'?href('major/workshop/paper','按章或错题选印','minor'):k==='major-evidence'?href('major/evidence/paper','按遗漏项选印','minor')+href('major/evidence','在线作答','minor'):k==='major-reading'?href('major/deep/terms','精读课堂','minor')+pmPDF(k,[[3]],'答题卡','minor')+pmPDF(k,[[121]],'答案速查','minor'):k==='major-full'?href('major/full','按卷练习','minor')+pmPDF(k,[[197,207]],'考纲索引','minor'):k==='major-studio'?href('major/studio/print','按方向选印','minor')+href('major/studio','在线练习','minor'):k==='major-bridge'?href('major/bridge/paper','按考点选印','minor')+href('major/bridge','按考纲跟学','minor'):k==='major-board'?href('major/board/paper','按域选印','minor')+href('major/board','开始推演','minor'):k==='major-process'?href('major/process/paper','按过程选印','minor')+href('major/process','练习与讲解','minor'):k==='major-atlas'?href('major/atlas/paper','按范围选印','minor')+href('major/atlas','看图表课','minor'):k==='major-margin'?href('major/pages/paper','按章或错题选印','minor')+href('major/pages','在线默写','minor'):''}</div></section>`).join('')}</div>
 <div class="pmNav" role="navigation" aria-label="选择打印范围">${[['all','按章'],['30','30 天'],['60','60 天'],['practice','专题训练'],['films','案例讲评'],['lab','计算推演']].map(([n,title])=>href('major/print/'+n,title,n===active?'active':'',n===active?'aria-current="page"':'')).join('')}${href('major/clinic/paper','辨析选印')}${href('major/pages/paper','精读选印')}${href('major/evidence/paper','联训选印')}${href('major/atlas/paper','图表选印')}${href('major/process/paper','过程选印')}${href('major/board/paper','绩效选印')}${href('major/bridge/paper','跟学选印')}${href('major/studio/print','案例与论文选印')}</div>
 <div class="pmGrid pmPrinting" data-pdf="${key}">
 <section class="panel pmData pmPrintSelect"><div class="row between"><h2>${esc(subject)}</h2>
 ${week?select('pmPrintDay',days.map(d=>[String(d.day),'第 '+d.day+' 天']),String(chosen.day),'学习日').replace('data-select=', 'id='):`<div class="buttons"><button id="pmMarkAll" class="minor">全选</button><button id="pmUnmarkAll" class="minor">清空</button></div>`}</div>
 ${paper?`<div class="pmPageTopic">${pmPickTopic(active)}<span id="pmShowCount" aria-live="polite"></span></div>`:''}
 ${week?`<p>${esc(lecture[0].code+' 至 '+lecture.at(-1).code)}　·　共 ${current.pages} 页讲义</p>${pmPrintRows(key,lecture.map(u=>({name:pmItemName(u),q:pmBookRange(u)})))}`:pmPrintRows(key,list,hasKeys)}
 </section>
 <aside class="pmAside stack pmPrintAside"><section class="panel pmData"><h2>${book.title} · 选页</h2>
 ${hasKeys?'<div class="pmPrintMode"><label class="pmChoice"><input type="checkbox" id="pmWithAnswers"> 附核对页</label><label class="pmChoice"><input type="checkbox" id="pmAnswerOnly"> 只打核对页</label></div>':''}
 <p id="pmPrintCount" aria-live="polite"></p>
 <textarea dir="ltr" id="pmPrintNumbers" readonly aria-label="打印页码"></textarea>
 <div class="buttons"><button id="pmCopySelection" class="btn primary small">复制页码</button><span id="pmPrintGo"></span></div>
 <p id="pmCopyMessage" role="status"></p>
 <p class="desc">复制页码，打开本册 PDF，将页码粘贴到打印窗口的自定义范围。浏览器若未跳页，可按页码定位。</p>
 ${paper?href(active==='lab'?'major/lab':'major/solutions',active==='lab'?'打开计算推演':'看逐问讲评','pmPair'):''}
 ${week?href('major/clinic/paper/d'+active+'_'+chosen.day,'打印今日辨析题','pmPair')+href(pmDayPath(+active,chosen.day),'返回当日计划','pmPair'):''}
 ${href('workbook','核心练习册与纸质卷批改','pmPair')}</section></aside></div>`
}
function pmPrintBind(){
 const root=$('.pmPrinting');if(!root)return;
 const key=root.dataset.pdf,inputs=$$('.pmPick'),answer=$('#pmWithAnswers'),day=$('#pmPrintDay'),val=$('#pmPrintNumbers'),msg=$('#pmCopyMessage'),btn=$('#pmCopySelection');
 const topic=$('#pmPickTopic'),only=$('#pmAnswerOnly');
 const data=topic?pmCalcList(params[1]):day?pmBuildDays(+params[1])[+day.value-1].list.map(u=>({q:pmBookRange(u)})):answer?pmRegimen():pmClasses.map(t=>({q:[pmBookRange(t.a[0])[0],pmBookRange(t.a.at(-1))[1]]}));
 function adjust(){
  const chosen=data.filter((x,i)=>inputs[i].checked);
  const pages=pmRanges(chosen.flatMap(r=>[!only?.checked&&r.q,(answer?.checked||only?.checked)&&r.a]));
  const empty=only?.checked?chosen.filter(x=>!x.a).length:0;
  $('#pmPrintCount').textContent=chosen.length?'已选 '+chosen.length+' 项，合计 '+pages.pages+' 页'+(empty?'（其中 '+empty+' 项没有单独的核对页）':''):'选中需要打印的内容';
  $('#pmPrintGo').innerHTML=pages.first?pmPDF(key,[[pages.first]],'打开','minor'):'';
  val.value=pages.range;btn.disabled=!pages.first;msg.textContent=''
 }
 inputs.forEach(el=>el.onchange=adjust);
 if(answer)answer.onchange=()=>{if(answer.checked)only.checked=false;adjust()};
 if(only)only.onchange=()=>{if(only.checked)answer.checked=false;adjust()};
 if(topic){
  topic.onchange=()=>{
   const v=topic.value;
   const hit=data.map(row=>{
    if(v==='all')return true;
    if(v==='exam')return row.type==='core'||row.type==='exam';
    if(v==='book')return /^例 21-/.test(row.sub);
    if(v==='end')return /^第 21 章练习/.test(row.sub);
    return row.type===v
   });
   inputs.forEach((el,i)=>{el.checked=hit[i];el.closest('.pmPrintRow').hidden=!hit[i]});
   $('#pmShowCount').textContent=hit.filter(Boolean).length+' 项';
   adjust()
  };
  topic.onchange()
 }
 if(day)day.onchange=()=>go('major/print/'+params[1]+'/'+day.value);
 for(const [id,v] of [['#pmMarkAll',true],['#pmUnmarkAll',false]]){
  const t=$(id);if(t)t.onclick=()=>{inputs.forEach(e=>e.checked=v&&!e.closest('.pmPrintRow').hidden);adjust()}
 }
 btn.onclick=async()=>{
  if(!val.value)return;
  val.focus();val.select();
  try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(val.value);
   else if(!document.execCommand?.('copy'))throw Error('copy');
   msg.textContent='页码已复制。'
  }catch{msg.textContent='已选中页码，请用设备的复制功能。'}
 };
 adjust()
}
/* 从错题回看相应的具体段落 */
const pmReviewById={"pmc0":"8.8.2 9.8.2 19.2.4","pmc1":"11.5.3 11.6.2","pmc2":"10.7.2 10.9","pmc3":"15.8.3 15.9.2","pmc4":"12.5.3 9.7.3","pmc5":"14.3.2 13.7.2","pmc6":"18.6.3 18.1.3 18.7.1","pmc7":"19.2.6 19.1.4 16.5.2","pmc20":"9.4.3 9.6.3 9.7.3","pmc21":"16.6.1 16.6.3 16.5.2","pmc22":"18.7.1 17.4.2 14.3.3","pmc23":"18.3.1 18.4.1","pmta0":"15.6.2 15.4.3 15.7.2","pmta1":"16.4.1 16.2.1 14.3.3","pmta2":"17.4.2 18.7.1 18.6.3","pmtb0":"10.7.2 10.9","pmtb1":"11.6.2 11.5.3 15.8.3","pmtb2":"19.2.4 8.8.2 13.7.2","pmd1":"1.1.1","pmd2":"1.4.2","pmd3":"2.2.1","pmd4":"2.2.2","pmd5":"3.1.1","pmd6":"3.2.2","pmd7":"4.1.4","pmd8":"24.2.3","pmd9":"5.1.4 5.3.4","pmd10":"5.4.1 2.1.4","pmd11":"6.2.4","pmd12":"6.4.3","pmd13":"6.2.6","pmd14":"7.2.1","pmd15":"21.1.2","pmd16":"8.3.3","pmd17":"8.4.2","pmd18":"8.6.2","pmd19":"8.9.3","pmd20":"9.6.3","pmd21":"9.6.2","pmd22":"9.4.3","pmd23":"9.7.2","pmd24":"10.5.2","pmd25":"10.7.2","pmd26":"10.7.2 10.9","pmd27":"10.7.2","pmd28":"11.5.3","pmd29":"11.6.2","pmd30":"11.6.2","pmd31":"11.6.2","pmd32":"12.4.2","pmd33":"12.3.2","pmd34":"12.5.2","pmd35":"13.3.2","pmd36":"13.7.2","pmd37":"10.7.2 13.4.2","pmd38":"13.8.2","pmd39":"14.3.2","pmd40":"14.4.2","pmd41":"14.1.2","pmd42":"15.7.2","pmd43":"15.7.2","pmd44":"15.6.2","pmd45":"15.7.3","pmd46":"15.8.3","pmd47":"16.6.1","pmd48":"16.3.3","pmd49":"16.6.1","pmd50":"17.3.2","pmd51":"17.4.2","pmd52":"17.3.3","pmd53":"18.1.3","pmd54":"18.2.1","pmd55":"18.3.1","pmd56":"18.4.1","pmd57":"18.5.1","pmd58":"18.6.3","pmd59":"18.7.1","pmd60":"18.8.1","pmd61":"19.1.4","pmd62":"19.2.4","pmd63":"20.2.1","pmd64":"6.2.6","pmd65":"21.2.3","pmd66":"21.2.7","pmd67":"10.6.2","pmd68":"22.3.2","pmd69":"23.3.3","pmd70":"24.1.8","pmd71":"24.1.5","pmd72":"25","pmd73":"26.1","pmd74":"26.2","pmd75":"6.4.5","pmmap0":"10.7.2","pmmap1":"10.5.3 10.7.2","pmmap2":"11.6.2","pmmap3":"8.8.2 9.7.2","pmmap4":"15.5.2","pmmap5":"17.3.2","pmmap6":"18.6.3 18.7.1","rpm1":"1.2.1","rpm2":"2.2.2","rpm3":"3.1.1","rpm4":"4.1.4","rpm5":"5.3.1","rpm6":"6.4.3","rpm7":"7.1 7.3","rpm8":"19.2.4","rpm9":"9.6.3","rpm10":"10.7.2","rpm11":"11.6.2","rpm12":"12.3.2","rpm13":"13.1.1","rpm14":"14.4.2","rpm15":"15.7.2","rpm16":"16.2.1","rpm17":"17.4.2","rpm18":"6.4.5","rpm19":"19.1.4","rpm20":"6.2.4","rpm21":"21.2.7","rpm22":"22.2.4","rpm23":"23.3.3","rpm24":"16.6.2","rpm25":"25","rpm26":"26.1","rpm18a":"18.1.1","rpm18b":"18.2.3","rpm18c":"18.3.1","rpm18d":"18.4.1","rpm18e":"18.5.1","rpm18f":"18.6.1","rpm18g":"18.7.1","rpm18h":"18.8.1","core0":"6.4.1","core1":"6.4.1","core2":"6.4.1","core3":"6.2.5","core4":"6.2.6","core5":"7.2.1 7.3","core6":"8.3.3","core7":"8.5.3 8.7.3","core8":"8.4.3","core9":"8.7.3","core10":"8.9.3","core11":"9.1.1","core12":"9.5.3","core13":"9.6.2","core14":"12.5.3 9.7.3","core15":"9.4.3","core16":"10.5.2","core17":"10.7.2","core18":"10.7.2","core19":"10.6.2","core20":"11.5.3","core21":"11.6.2","core22":"11.6.2","core23":"12.2.1","core24":"12.5.2 12.4.2","core25":"12.5.2","core26":"13.1.1","core27":"13.7.2","core28":"13.1.1","core29":"13.3.2","core30":"14.3.3","core31":"14.3.2","core32":"15.1.1 15.7.3","core33":"15.4.3","core34":"15.5.2 15.6.2","core35":"15.7.2 15.8.2","core36":"16.6.1","core37":"16.3.3","core38":"17.3.3 17.4.3","core39":"17.3.2","core40":"18.1.3","core41":"18.2.3","core42":"18.3.1 5.1.5","core43":"18.4.1","core44":"18.5.1","core45":"18.6.1","core46":"18.7.1","core47":"18.8.1","core48":"19.1.1","core49":"20.2.1","pmsec1_1":"1.1.1","pmsec1_2":"1.2.1","pmsec1_3":"1.3.2","pmsec1_4":"1.4.2","pmsec1_5":"1.5.1","pmsec2_1":"2.2.1","pmsec2_2":"2.2.2","pmsec3_1":"3.1.3","pmsec3_2":"3.2.2","pmsec4_1":"4.1.4","pmsec4_2":"4.2.2","pmsec5_1":"5.1.4","pmsec5_2":"5.2.2","pmsec5_3":"5.3.5","pmsec5_4":"5.4.4","pmsec6_1":"6.1","pmsec6_2":"6.2.1","pmsec6_3":"6.3.3","pmsec6_4":"6.4.6","pmsec7_1":"7.1","pmsec7_2":"7.2.1","pmsec7_3":"7.3","pmsec8_1":"8.1.1","pmsec8_2":"8.2.1","pmsec8_3":"8.3.3","pmsec8_4":"8.4.2","pmsec8_5":"8.5.1","pmsec8_6":"8.6.3","pmsec8_7":"8.7.3","pmsec8_8":"8.8.2","pmsec8_9":"8.9.3","pmsec9_1":"9.1.1","pmsec9_2":"9.2.1","pmsec9_3":"9.3.3","pmsec9_4":"9.4.3","pmsec9_5":"9.5.3","pmsec9_6":"9.6.2","pmsec9_7":"9.7.1","pmsec9_8":"9.8.2","pmsec10_1":"10.1.1","pmsec10_2":"10.2.1","pmsec10_3":"10.3.3","pmsec10_4":"10.4.3","pmsec10_5":"10.5.2","pmsec10_6":"10.6.2","pmsec10_7":"10.7.2","pmsec10_8":"10.8.3","pmsec11_1":"11.1.2","pmsec11_2":"11.2.1","pmsec11_3":"11.3.3","pmsec11_4":"11.4.2","pmsec11_5":"11.5.3","pmsec11_6":"11.6.2","pmsec12_1":"12.1.1","pmsec12_2":"12.2.1","pmsec12_3":"12.3.3","pmsec12_4":"12.4.2","pmsec12_5":"12.5.3","pmsec13_1":"13.1.1","pmsec13_2":"13.2.1","pmsec13_3":"13.3.2","pmsec13_4":"13.4.2","pmsec13_5":"13.5.3","pmsec13_6":"13.6.2","pmsec13_7":"13.7.2","pmsec13_8":"13.8.2","pmsec14_1":"14.3.2","pmsec14_2":"14.2.1","pmsec14_3":"14.3.3","pmsec14_4":"14.4.2","pmsec14_5":"14.5.2","pmsec15_1":"15.1.1","pmsec15_2":"15.2.1","pmsec15_3":"15.3.3","pmsec15_4":"15.4.3","pmsec15_5":"15.5.2","pmsec15_6":"15.6.2","pmsec15_7":"15.7.2","pmsec15_8":"15.8.2","pmsec15_9":"15.9.2","pmsec15_10":"15.10","pmsec16_1":"16.6.1","pmsec16_2":"16.2.1","pmsec16_3":"16.3.2","pmsec16_4":"16.4.1","pmsec16_5":"16.5.2","pmsec16_6":"16.6.3","pmsec17_1":"17.1.1","pmsec17_2":"17.2.1","pmsec17_3":"17.3.2","pmsec17_4":"17.4.2","pmsec17_5":"17.5.2","pmsec17_6":"17.6.3","pmsec18_1":"18.1.3","pmsec18_2":"18.2.3","pmsec18_3":"18.3.1","pmsec18_4":"18.4.1","pmsec18_5":"18.5.1","pmsec18_6":"18.6.3","pmsec18_7":"18.7.1","pmsec18_8":"18.8.1","pmsec19_1":"19.1.4","pmsec19_2":"19.2.4","pmsec19_3":"19.3.2","pmsec20_1":"20.1.1","pmsec20_2":"20.2.1","pmsec20_3":"20.3.3","pmsec20_4":"20.4.1","pmsec20_5":"20.5.1","pmsec21_1":"21.1.1","pmsec21_2":"21.2.1","pmsec22_1":"22.1.1","pmsec22_2":"22.2.1","pmsec22_3":"22.3.2","pmsec23_1":"23.1.2","pmsec23_2":"23.2.2","pmsec23_3":"23.3.3","pmsec23_4":"23.4.4","pmsec24_1":"24.1.7 24.1.8","pmsec24_2":"24.2.1","proc8":"8.2.1","proc9":"9.2.1","proc10":"10.2.1","proc11":"11.2.1","proc12":"12.2.1","proc13":"13.2.1","proc14":"14.2.1","proc15":"15.2.1","proc16":"16.2.1","proc17":"17.2.1"};
const pmReviewByCalc={"evm":"11.6.2 11.7","forecast":"11.6.2 11.6.3","cpm":"10.7.2 10.9","crash":"10.9 10.7.2","pert":"10.6.2","com":"14.3.2","emv":"15.6.2 21.2.7","npv":"21.1.2 21.3","regret":"21.2.7","contract":"16.6.1","makebuy":"16.3.2","baseline":"11.5.3","roi":"21.1.1 7.2.1","estimate":"10.6.2 11.4.2","assign":"21.2.3","float":"10.5.2","cpq":"12.3.2","workvalue":"11.6.2 11.6.1","monthly":"11.5.3 11.6.1","aoa":"10.5.3 10.7.2","probability":"10.6.2 10.7.2","staff":"13.4.2 10.7.2","routing":"21.2.5","backward":"21.2.7 15.6.2","transport":"21.2.2","portfolio":"20.2.1 21.2.1"};
const pmIndexByCode=new Map(PM.units.map(u=>[u.code,u]));
function pmReviewCourses(o){
 if(track!=='pm'||!o)return [];
 if(o.englishLab)return pmEnglishLab.courses(o);
 if(o.full)return o.codes.map(c=>pmIndexByCode.get(c));
 if(o.year)return (PM.mapping[trackArchive.findIndex(t=>t.id===o.id)]||[]).map(c=>pmIndexByCode.get(c));
 if(/^pr\d+$/.test(o.id))return PM.units.filter(t=>t.process===+o.id.slice(2));
 const r=o.numbers?pmReviewByCalc[o.type]:pmReviewById[o.id];
 return r?r.split(' ').map(c=>pmIndexByCode.get(c)):[]
}
function pmReview(o){
 const us=pmReviewCourses(o);if(!us.length)return '';
 return `<div class="pmReviewLinks"><h3>回看相关考点</h3>${us.map(u=>`<div class="pmReviewEntry">
 ${pmUnit(u,`<b>${pmItemName(u)}</b><span>${esc(u.key)}</span>`,'pmReviewTitle')}
 <div class="buttons">${pmUnit(u,I('circle-play',16)+' '+pmClock(u.start),'minor pmReviewPlay',true)}
 ${u.page?href(pmPageIndex(u.page),'教材第 '+u.page+' 页','minor'):''}
 ${href(pmJourney.unit(u),'串讲','minor')}${href(pmReel.unit(u),'关联视频','minor')}${pmBookLink([u],'讲义','minor')}</div></div>`).join('')}
 </div>`
}
function pmCourseTasks(u){
 const items=pmQuickList(u),papers=pmSession.forUnit(u);
 if(!items.length&&!papers)return '';
 return `<div class="panel pmData"><h2>同一知识点换个问法</h2>${papers}
 ${items.map(q=>href(recordLink(q),`<span>${esc(q.kind)}　${esc(q.name)}</span><small>${db.results[q.id]?db.results[q.id].miss?'再练':'已练':'练习'}</small>`,'pmPair pmTaskBack')).join('')}</div>`
}
let pmReverseIndex;
function pmQuickList(u){
 if(!pmReverseIndex){
  pmReverseIndex=new Map();
  for(const [id,items]of Object.entries(pmReviewById)){
   const t=byId(id);
   if(!t)continue;
   const kind=t.isDrill?'单选':t.check?'辨析':t.map?'读图':t.ref?'默写':t.timed?'限时卷':'专项案例';
   const text=t.isDrill||t.check||t.ref?t.prompt:t.title;
   for(const code of items.split(' ')){
    if(!pmReverseIndex.has(code))pmReverseIndex.set(code,[]);
    pmReverseIndex.get(code).push({...t,kind,name:text.length>39?text.slice(0,38)+'…':text});
   }
  }
 }
 return (pmReverseIndex.get(u.code)||[]).filter(t=>!t.check||t.code!==u.section)
}
