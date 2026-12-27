'use strict';
function queryBox(key,title){return `<label class="qinput">${I('search',16)}<input type="search" data-query="${key}" value="${esc(state[key])}" placeholder="${title}" aria-label="${title}" autocomplete="off"></label>`}
function bookIntro(){
 return `<details class="panel sources"><summary>${I('book-marked',18)} 《${info.book}》（第 ${info.edition} 版）<span class="grow"></span><small>教材与大纲</small>${I('chevron-down',15)}</summary><div class="description"><p>${info.year} 年，清华大学出版社，ISBN ${readingMap[track].isbn}。${info.note}</p><p>${track==='pm'?'讲义依据第 4 版教材提炼。页码为印刷页码，已有 PDF 的阅读器页码为印刷页码加 15。':'按教材章节和考试大纲编写，已核对目录与重点章节。页码为书内印刷页码。'}补充内容和例题用于自测，题型和要求以考试主管部门当次通知为准。</p><div class="row">${info.sources.map(([txt,url])=>ext(url,txt)).join('')}</div></div></details>`
}
function lessonFilter(list,key){return list.filter(l=>match([l.name,l.lead,l.label,l.intro,...l.core,...l.sections,l.eg,l.tip,l.prompt,l.answer,l.video?.title,...(l.video?.scenes||[]).flatMap(s=>[s.heading,s.caption,s.spoken])].join(' '),state[key]||''))}
function courseRows(){
 const mode=state.courseMode||'all';if(mode==='road')return roadView();if(mode==='cross')return crossHub();
 if(mode==='process')return processMatrix();
 const list=lessonFilter(lessonList,'courseSearch').filter(l=>mode==='all'||(mode==='video'?l.video:mode==='focus'?info.clusters.flat().map(String).includes(l.n):!db.done[l.id]));
 if(!list.length)return empty('没有符合条件的讲义',`<button class="btn" data-act="allCourses">显示全部讲义</button>`,'book-open');
 if(mode==='video')return `<div class="videoGrid">${videos.filter(v=>list.some(l=>l.id===v.id)).map(v=>{
  const l=findLesson(v.id),played=db.watch[l.id]?.position||0;
  return href('video/'+v.id,`<div class="filmStill"><img loading="lazy" src="media/posters/${v.id}.webp" width="832" height="312" alt="">${played?meter(played,v.seconds):''}</div><div class="vText"><div class="row between"><small>${l.label}</small><small class="playBadge">${I('circle-play',15)} ${duration(v.seconds)}</small></div><h3>${v.title}</h3><p>${v.sub}${v.voice?' · 普通话':''}</p></div>`,'videoCard panel')
 }).join('')}</div>`;
 return uniq(list.map(x=>x.group)).map(g=>{
  const rows=list.filter(l=>l.group===g);return `<section class="panel group"><div class="row between"><h2>${g}</h2><small>${rows.filter(l=>db.done[l.id]).length} / ${rows.length} 已掌握</small></div>${rows.map(lessonLine).join('')}</section>`
 }).join('')
}
function processMatrix(full=false){
 const groups=['启动','规划','执行','监控','收尾'];
 return `<section class="panel"><h2>五大过程组 × 十大知识领域</h2><p class="desc">点击过程名称，先看关键项和应用，再展开教材总表。分类参照第 4 版第 220–221 页。</p>${full?'':href('itto',I('search',16)+' 反查输入、工具与输出 · 分列默写','btn flat')}
 <div class="scrollTable"><table class="matrix"><thead><tr><th>知识领域</th>${groups.map(g=>`<th>${g} · ${processText.filter(p=>p[1]===g).length}</th>`).join('')}</tr></thead><tbody>${info.clusters[0].map(n=>`<tr><th>${href('notes/pm'+n,findLesson('pm'+n).name.replace('项目',''),'link')}</th>${groups.map(g=>`<td>${processText.map(([k,step,name],idx)=>step===g&&+k===n?`<button data-act="oneProcess" data-id="${idx}">${name}</button>`:'').join('')||'<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`
}
views.courses=()=>{
 const opts=[['all','全部讲义'],['road','全书框架'],['video','视频微课'],['focus','核心专题'],['cross','项目串讲'],...(track==='pm'?[['process','49 个过程']]:[]),['todo','未掌握']];
 return heading('课程讲义',`${books[track].length} 章教材框架，含专题与补充共 ${lessonList.length} 篇讲义 · ${lessonList.filter(l=>l.video).length} 节动画微课`,`<div class="buttons">${href('check',I('clipboard-check',16)+' 小节辨析','btn')}${printLink(track,'练习册 PDF','btn')}${track==='pm'?href('outline',I('list-tree',17)+' 考试大纲与样题','btn'):''}</div>`)+ (track==='pm'?pmBridge():'')+bookIntro()+`<div class="filterBar">${tabs(opts,state.courseMode||'all','courseMode')}${['process','road','cross'].includes(state.courseMode)?'':queryBox('courseSearch','查找章节或关键词')}</div><div id="filtered" class="stack">${courseRows()}</div>`
};
actions.allCourses=()=>{state.courseSearch='';state.courseMode='all';render(false)};
function procCard(p){
 const [n,g,label,ins,tools,outs,example]=p;
 return `<dl class="kv">${[['过程组',g],['输入举例',ins],['工具举例',tools],['输出举例',outs],['应用',example]].map(([t,val])=>`<div><dt>${t}</dt><dd>${val}</dd></div>`).join('')}</dl>${ittoCompact(processText.indexOf(p))}<div class="buttons">${href('recall/pr'+processText.indexOf(p),I('brain')+' 默写这个过程','btn flat')}</div>`
}
actions.oneProcess=id=>{const p=processText[+id];modal(p[2],procCard(p))};
function videoLinks(l){return `<div class="row between"><div><small>${l.label}${l.page?'　·　教材第 '+l.page+' 页':''}</small></div>${heart(l.id)}</div>`}
function recallInside(l){
 return `<section class="reviewInline"><h3>合上讲义，试着复述</h3><p>${l.prompt}</p><details><summary>查看参考要点 ${I('chevron-down',15)}</summary><p>${l.answer}</p></details><div class="buttons">${href('recall/r'+l.id,'进入默写','link')}${cards.filter(c=>c.ref===l.id).length>1?`<button class="minor" data-act="startDeck" data-id="${l.id}">练习本节全部 ${cards.filter(c=>c.ref===l.id).length} 张卡片</button>`:''}</div></section>`
}
function lectureBody(l){
 const processes=track==='pm'?processText.filter(x=>x[0]===l.n):[];
 const coreSubs=lessonList.filter(x=>x.num===l.num&&x.id!==l.id);
 return `${track==='pm'?pmBridge(l.num,l.num===18&&l.n.length>2?'18.'+(letterPages.indexOf(l.n)+1):null):''}<p class="lede">${l.intro}</p><h2>${l.lead}</h2>
 ${l.core.map((s,i)=>`<div class="teachStep"><span>${i+1}</span><p>${s}</p></div>`).join('')}
 ${processes.length?`<h2>${processes.length} 个管理过程</h2><p class="desc">先看例子，展开教材总表核对各列。 ${href('itto','按条目反查 49 个过程','link')}</p>
 <div class="folds">${processes.map(p=>`<details><summary>${tag(p[1])} ${p[2]} ${I('chevron-down',16)}</summary>${procCard(p)}</details>`).join('')}</div>`:''}
 ${typeof lessonFigure==='function'?lessonFigure(l):''}
 <h2>用一个例子理解</h2><p>${l.eg}</p><aside class="tip"><strong>${I('lightbulb',18)} 易错提醒</strong><p>${l.tip}</p></aside>
 ${goalBlock(l)}
 ${crossBrief(l)}
 ${recallInside(l)}
 ${lessonPractice(l,true)}
 ${coreSubs.length?`<h2>关联讲义</h2><div class="row">${coreSubs.map(x=>href('notes/'+x.id,x.name,'btn small')).join('')}</div>`:''}
 ${l.sections.length?`<details class="outlineBox"><summary>${I('list-tree',17)} 教材对应章节 ${I('chevron-down',16)}</summary><ol class="chapterPages">${l.sections.map((s,i)=>`<li>${href('check/'+l.track+'sec'+l.num+'_'+(i+1),l.num+'.'+(i+1)+'　'+s,'unitInside')}<small>第 ${l.pages[i]} 页</small></li>`).join('')}</ol></details>`:''}`
}
views.notes=()=>{
 const l=lessonList.find(x=>x.id===params[0]);if(!l)return;
 db.last=l.id;recent(l.id);
 const prev=pick(lessonList,lessonList.indexOf(l)-1),next=nextOne(lessonList,l.id);
 return `${crumb('courses','课程讲义')}<div class="reader"><article class="panel article">${videoLinks(l)}<div class="row between articleTitle"><h1>${l.name}</h1>
 <div class="buttons">${l.video?href('video/'+l.id,I('circle-play',17)+' 播放微课','btn flat'):''}<button data-act="exportLesson" data-id="${l.id}" title="导出 Markdown 讲义" class="iconBtn" aria-label="导出讲义">${I('download')}</button></div></div>
 ${lectureBody(l)}
 <div class="buttons footerRow"><button data-act="master" data-id="${l.id}" class="btn ${db.done[l.id]?'flat':'primary'}">${I('circle-check')} ${db.done[l.id]?'已掌握 · 撤销':'标记已掌握'}</button>${href('notes/'+next.id,'下一篇讲义','btn')}</div>
 </article>
 <div class="stack sticky"><section class="panel sideBox">${noteEditor(l.id)}</section>
 <section class="panel sideBox"><h3>本章延伸</h3>${href('recall/r'+l.id,I('brain')+' 理论默写','lineLink')}${href('cases',I('clipboard-list')+' 案例训练','lineLink')}${href('exams',I('files')+' 真题复盘','lineLink')}<hr>${href('notes/'+prev.id,'上篇 · '+prev.name,'lineLink')}${href('notes/'+next.id,'下篇 · '+next.name,'lineLink')}</section></div></div>`
};
actions.master=id=>{markLesson(id,!db.done[id]);if(section==='video'){$('[data-act=master]').innerHTML=I('circle-check')+(db.done[id]?'已掌握 · 撤销':'标记已掌握');shell()}else render(false);toast(db.done[id]?'讲义已标记为掌握':'已撤销掌握标记')};
function lessonMarkdown(l){
 const processes=l.track==='pm'?processText.filter(x=>x[0]===l.n):[];
 return `## ${l.label}　${l.name}\n\n${l.page?'教材第 '+l.page+' 页。\\n\\n':''}${l.intro}\n\n${l.sections.length?'**教材定位**　'+l.sections.map((s,i)=>l.num+'.'+(i+1)+' '+s+'（第 '+l.pages[i]+' 页）').join('、')+'\n\n':''}### ${l.lead}\n\n${l.core.map((s,i)=>i+1+'. '+s).join('\n')}\n\n${processes.map(p=>`#### ${p[2]}（${p[1]}）\n\n- 输入举例　${p[3]}\n- 工具与技术举例　${p[4]}\n- 输出举例　${p[5]}\n- 应用　${p[6]}\n\n${ittoMarkdown(processText.indexOf(p))}`).join('')}${figureText(l)}${goalMarkdown(l.id)}${crossData(l.id)?crossSection(crossData(l.id)):''}**示例**　${l.eg}\n\n**易错提醒**　${l.tip}\n\n**自测**　${l.prompt}\n\n**参考要点**　${l.answer}\n\n`.replaceAll('\\n','\n')
}
actions.exportLesson=id=>{let l=findLesson(id);download(l.name+'.md',lessonMarkdown(l)+(db.notes[id]?'### 我的笔记\n\n'+db.notes[id]:'') )};
function sceneList(v){
 return `${v.voice?`<div class="sceneSwitch">${tabs([['notes','考点讲解'],['spoken','配音原文']],state.scriptTone||'notes','scriptTone','miniTabs')}</div>`:'' }<div class="sceneList">${v.scenes.map((s,i)=>`<button data-act="jumpScene" data-id="${i}"><span>${duration(s.fromSec)}</span><div><b>${s.heading}</b><p>${state.scriptTone==='spoken'&&s.spoken?s.spoken:s.caption}</p></div></button>`).join('')}</div>`
}
let cleanups=[];
function cleanupView(){for(const f of cleanups)f();cleanups=[]}
function bindView(){pmBind();if(section==='timed')setupTimed();if(section==='workbook')bindBook();if(section==='test')initMock();if(section==='video')initVideo();if(section==='question'&&typeof startClock==='function')startClock();if(section==='compose')initEssay();if(section==='number')initNumber()}
views.video=()=>{
 const l=lessonList.find(x=>x.id===params[0]);if(!l?.video)return;
 db.last=l.id;recent(l.id);
 const v=l.video,next=nextOne(videos.filter(x=>x.id.startsWith(track)),v.id);
 state.videoTab='script';
 return `${crumb('courses','课程讲义')}<div class="videoPage">
 <div><div class="player"><video controls playsinline preload="metadata" poster="media/posters/${l.id}.webp" src="media/${l.id}.mp4" aria-label="${v.title} · ${v.voice?'普通话配音，':''}中文字幕动画"></video></div>
 <div class="vActions row between"><div><h1>${v.title}</h1><p class="desc">${v.sub} · ${duration(v.seconds)} · ${v.voice?'普通话合成配音 · ':''}中文字幕${l.id==='sa11c'?' · 第 2 幕为静音读图练习':''}</p></div>${heart(l.id)}</div>
 <div class="buttons">${href('notes/'+l.id,I('book-open',17)+' 查看讲义','btn')}<button data-act="master" data-id="${l.id}" class="btn flat">${I('circle-check')} ${db.done[l.id]?'已掌握 · 撤销':'标记已掌握'}</button>${href('video/'+next.id,'下一节微课','btn')}<button data-act="saveFilm" data-id="${l.id}" class="iconBtn" title="下载 MP4" aria-label="下载视频">${I('download')}</button>${v.voice?`<a href="media/subtitles/${l.id}.srt" download="${v.title}.srt" class="minor">下载字幕</a>`:''}</div>
 <div class="panel underPlayer">${recallInside(l)}</div>${lessonPractice(l)}</div>
 <div class="panel transcript">${tabs([['script','分段讲解'],['note','记笔记'],['list','选课']],'script','videoTab')}<div id="scenePanel">${sceneList(v)}</div></div></div>`
}
function swapVideoTab(){
 const v=film(params[0]);let tab=state.videoTab;
 $$('.transcript .tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.val===tab);b.setAttribute('aria-pressed',b.dataset.val===tab)});
 $('#scenePanel').innerHTML=tab==='script'?sceneList(v):tab==='note'?noteEditor(v.id):videos.filter(x=>x.id.startsWith(track)).map(x=>href('video/'+x.id,I('circle-play')+x.title,'lineLink '+(v.id===x.id?'blue':''))).join('');
 $('#scenePanel').scrollTop=0;highlightScene();
}
function highlightScene(){
 const el=$('video');if(!el)return;
 let i=film(params[0]).scenes.findLastIndex(x=>el.currentTime>=x.fromSec);
 $$('.sceneList button').forEach((b,j)=>{if(i===j&&!b.classList.contains('isNow')&&el.currentTime>1){const c=$('#scenePanel');if(b.offsetTop+b.offsetHeight>c.scrollTop+c.clientHeight||b.offsetTop<c.scrollTop)c.scrollTo({top:Math.max(b.offsetTop-50,0),behavior:'smooth'})}b.classList.toggle('isNow',j===i)})
}
actions.jumpScene=i=>{const el=$('video');el.currentTime=film(params[0]).scenes[i].fromSec;el.play().catch(()=>{});highlightScene()};
actions.saveFilm=id=>{const a=document.createElement('a');a.href='media/'+id+'.mp4';a.download=film(id).title+'.mp4';a.click()};
function initVideo(){
 const el=$('video');if(!el)return;const id=params[0],target=db,old=target.watch[id]||{};
 let prev=0,lastsave=0,seen=old.seen||0;
 function checkpoint(finish=false){
  target.watch[id]={position:el.currentTime,seen,ended:finish||old.ended||false};save()
 }
 function start(){if(!old.ended&&old.position&&old.position<el.duration-2)el.currentTime=old.position;el.play().catch(()=>{})}
 if(el.readyState>0)start();else el.onloadedmetadata=start;
 el.ontimeupdate=()=>{
  const now=el.currentTime;if(now>prev&&now-prev<2)seen+=now-prev;prev=now;
  if(Math.abs(now-lastsave)>2){checkpoint();lastsave=now}
  highlightScene()
 };
 el.onended=()=>{old.ended=true;checkpoint(true);if(seen>el.duration*.65)tick('lesson',id);toast('本节播放完毕，可以复述下方的问题了。')};
 el.onpause=()=>checkpoint();
 cleanups.push(()=>{el.onpause=null;el.onloadedmetadata=null;el.ontimeupdate=null;el.onended=null;if(el.currentTime>0)checkpoint();el.pause()})
}
function lessonPractice(l,flat=false){
 const tests=questions.filter(q=>q.isDrill&&q.refId===l.id);
 const cases=trackCases.filter(q=>q.refId===l.id);
 const related=cases.length?cases:trackCases.filter(q=>findLesson(q.refId).num===l.num);
 const diagrams=mapList().filter(o=>o.lesson===l.id);
 const unitLinkCard=checkFromLesson(l);
 if(!tests.length&&!related.length&&!diagrams.length&&!unitLinkCard)return '';
 return `<section class="${flat?'sameLesson':'panel underPlayer sameLesson'}"><div class="row between"><h3>学完就练</h3>${tests.length?(db.mock?href('test/run','继续进行中的自测','link'):`<button data-act="chapterStart" data-id="${l.id}" class="link">本节自测 · ${tests.length} 题</button>`):''}</div>
 ${unitLinkCard}
 ${diagrams.map(o=>mapExerciseLink(o)).join('')}
 ${related.map(q=>href('question/'+q.id+'/cases',`<div class="rowmain"><b>${q.title}</b><div class="details"><span>${q.type}</span><span>${q.parts.length} 问</span></div></div>${tag(db.results[q.id]?.miss?'待巩固':db.results[q.id]?'已练习':'案例分析')}`,'lessonLine')).join('')}
 ${tests.length?`<div class="row chapterOptions">${tests.map((q,j)=>href('question/'+q.id+'/test',I(db.results[q.id]?.miss?'rotate-ccw':db.results[q.id]?'circle-check':'circle',15)+' 练习 '+(j+1),'btn small')).join('')}</div>`:''}
 </section>`
}
actions.chapterStart=id=>{state.mockRef=id;actions.mockStart('chapter')};
