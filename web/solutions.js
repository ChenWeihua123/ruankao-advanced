'use strict';
const pmSolved=n=>Number.isInteger(n)&&n>=1&&n<=pmSolutions.length?pmSolutions[n-1]:null;
const pmSolvePath=(n,j)=>'major/solutions'+(n?'/'+n+(j?'/'+j:''):'');
const pmExample=n=>n===25?pmEthics:pmCh(n)?.work;
const pmSolveItem=n=>n===25?'大纲补充':('第 '+n+' 章');
const pmPlayLink=(n,txt,style='link',j=0)=>pmSolved(n)?href(pmSolvePath(n,j),txt,style):'';
const pmFilmDuration=()=>pmLong(sum(pmSolutions.map(v=>v.seconds)));
function pmSolveIndex(){
 const group=(label,l,h)=>`<section class="panel pmSheet"><div class="row between pmTop"><h2>${label}</h2><small>${h-l+1} 组 · ${(h-l+1)*3} 问</small></div>${pmSolutions.slice(l-1,h).map(v=>{
  const u=pmExample(v.n),q=v.questions,r=db.results[u.id],at=db.pmFilms?.[v.n]?.at||0;
  const drafts=q.filter((i,j)=>db.questions[pmDraft(u,j)]?.trim()).length;
  return pmPlayLink(v.n,`<span class="pmNo">${v.n<25?pad(v.n):'补'}</span><div><b>${esc(v.title)}</b><small>${esc(PM.titles[v.n])}　·　${r?(r.miss?'待巩固':'已通过'):drafts?'已作答 '+drafts+' / 3':'待作答'}${at>1?'　·　看到 '+pmClock(at):''}</small></div><span>${I('circle-play',17)} ${duration(v.seconds)}</span>`,'pmSolveRow')
 }).join('')}</section>`;
 const count=pmSolutions.filter(v=>db.results[pmExample(v.n).id]?.attempts).length;
 const mark=pmSolved(db.pmFilmLast),v=mark||pmSolved(8),pt=db.pmFilms?.[v.n]?.at;
 return pmHead('solutions','逐章案例讲评','24 章与职业道德 · 25 组原创案例 · 75 个分问 · 视频约 '+pmFilmDuration())+
 `<div class="pmGrid"><div class="stack">${group('十大管理与八大绩效域',8,18)}${group('基础、工程与立项',1,7)}${group('变更、计算与组织管理',19,23)}${group('法规、标准与职业道德',24,25)}</div>
 <aside class="pmAside stack"><section class="panel pmNow"><div class="row between"><h2>${mark?'上次学习':'从整合管理开始'}</h2><small>已自评 ${count} / 25</small></div>${meter(count,25)}<p>${pmSolveItem(v.n)}　·　${esc(v.title)}</p><div class="buttons">${pmPlayLink(v.n,I('play',15)+(pt?' 接着看 '+pmClock(pt):' 打开讲评'),'btn primary')}${href('major/practice/0/case','只做题','btn')}</div></section>
 <section class="panel pmData"><h2>怎么用</h2><p>先读案例，试着写下问题对应的原句。视频播放到每问的讲解前会暂停，写完再听。对照得分点自评，遗漏项进入错题本。</p><p>按大纲训练的 20 组案例也在这里。另有第 1、2、21、22、23 章的拓展案例。同一道题的作答和自评会在不同入口间同步。</p>
 ${href('major/cases','按大纲方向选题','pmPair')}${href('major/print/films','打印案例题纸与讲评','pmPair')}${href('mistakes','错题本','pmPair')}</section></aside></div>`
}
function pmSolveGlobal(add){
 add('pm',pmSolvePath(),'高项专题','逐章案例讲评','原创案例分析 75 问 讲评视频');
 for(const v of pmSolutions){
  const u=pmExample(v.n);
  for(const [j,q] of v.questions.entries()){
   add('pm',pmSolvePath(v.n,j+1),'案例讲评',v.title+' · 第 '+(j+1)+' 问',[PM.titles[v.n],u.tasks[j][0],...q.topics.flatMap(a=>a.slice(1))].join(' '));
  }
 }
}
function pmSolveView(n=0,which=0){
 const v=pmSolved(n);if(!v)return pmSolveIndex();
 const u=pmExample(n),path='solutions/film'+n;
 const start=Number.isInteger(which)&&which>=1&&which<=3?which:0;
 const shots=v.questions;
 const linkAt=(at,name,cn='')=>`<button type="button" data-cue="${at}" class="${cn}">${name}</button>`;
 const bar=`<div class="pmCues">${linkAt(0,'材料')}${shots.map((q,i)=>linkAt(q.at,'第 '+(i+1)+' 问')).join('')}</div>`;
 const near=pmSolved(n+1)||pmSolved(1);
 return `<div class="row between pmBack">${crumb('major/solutions','逐章案例讲评')}${href(pmChapter(n),PM.titles[n],'minor')}</div>`+
 heading(esc(v.title),pmSolveItem(n)+' · 原创案例 · '+duration(v.seconds)+' · 普通话配音与中文字幕',`<div class="buttons">${heart(u.id)}${pmCaseNums.includes(n)?href('major/cases/'+n,'大纲方向','btn'):''}${u!==pmEthics?pmUnit(u,'章末导读','btn'):''}</div>`)+
 `<div class="pmSolveGrid" id="pmSolve" data-n="${n}" data-start="${start}">
 <div class="stack pmCaseLeft">
 <section class="panel pmCinema">
 <video id="pmSolveMovie" aria-label="${esc(v.title)}案例讲评" controls playsinline preload="metadata" width="1280" height="720" src="${path}.mp4">浏览器不支持视频，可以使用下方文字稿。</video>
 <div class="pmTransport">
 <div class="row between">${bar}<label class="select"><select id="pmFilmSpeed" aria-label="播放速度">${pmSpeeds.map(m=>`<option value="${m}" ${m===(db.pmPace||1)?'selected':''}>${m}×</option>`).join('')}</select>${I('chevron-down',14)}</label></div>
 <div class="row between"><label><input id="pmPauseBefore" type="checkbox" ${db.pmPauseBefore===false?'':'checked'}> 每问讲解前暂停</label>
 <div class="buttons">${pmReel.original(path,start?shots[start-1].at:0)}<a download="案例讲评-${esc(v.title)}.mp4" href="${path}.mp4" class="minor">${I('download',15)} 视频</a>${pmReel.original(path,start?shots[start-1].at:0)}<a download="案例讲评-${esc(v.title)}.srt" href="${path}.srt" class="minor">中文字幕</a></div></div>
 <div class="pmFilmMessage" aria-live="polite"><span id="pmFilmMessage">浅色画面留给读题与对照，深色画面有语音讲解。</span><button type="button" class="minor" id="pmWriteNow" hidden>前往作答</button></div></div></section>
 <section class="panel pmLecture"><h2>情境材料</h2><p>${esc(u.story)}</p></section>
 </div>
 <div class="stack pmAnswerCol">
 <section class="panel pmTask pmSegmented" id="pmScore-${u.id}" data-unit="${u.id}">
 <div class="row between"><h2>逐问作答</h2><small id="pmSolveCount"></small></div>
 <div class="pmTabs" role="group" aria-label="选择作答题号">${shots.map((q,i)=>`<button type="button" data-show-q="${i}" aria-pressed="${!i}">第 ${i+1} 问</button>`).join('')}</div>
 ${u.tasks.map(([ask,answer,key],j)=>{
  const id=pmDraft(u,j),q=shots[j];
  return `<div class="pmAsk" data-ask="${j}" ${j?'hidden':''}>
  <label for="ask-${id}">${esc(ask)}</label>
  <textarea rows="6" maxlength="4000" id="ask-${id}" data-store="questions" data-id="${id}" placeholder="摘出证据，分点写下判断与处理建议…">${esc(db.questions[id])}</textarea>
  <div class="buttons">${linkAt(q.explain,I('play',15)+' 听第 '+(j+1)+' 问讲解','btn primary')}${linkAt(q.at,'再读题','btn')}</div>
  <details class="pmSolution"><summary>对照参考要点 ${I('chevron-down',15)}</summary><b>核对　${esc(key)}</b><p>${esc(answer)}</p>
  ${pmLabKit.sceneLinks(n).filter(s=>s.casePair[1]===j+1).map(s=>href(pmLabKit.path(s),I("calculator",15)+" 改数复算 · "+esc(s.title),"pmSolveHint")).join("")}<div class="pmExplain">${q.topics.map(([at,h,a,b])=>linkAt(at,`<b>${pmClock(at)}　${esc(h)}</b><span>${esc(a)}</span><span>${esc(b)}</span>`)).join('')}</div></details>
  </div>`
 }).join('')}
 <p class="desc">作答保存在当前浏览器。对照三问后，给整组案例自评。</p>
 <div class="pmSelf" data-drill="0"><div class="buttons"><button class="btn" id="pmOpenFilm" type="button">展开三问</button><button class="btn" data-act="pmAgain" data-id="${u.id}">还要练</button><button class="btn" data-act="pmPassed" data-id="${u.id}">已答全</button></div></div>
 <div class="pmFeedback" aria-live="polite"></div></section></div>
 <div class="stack pmFilmBelow"><details class="panel pmSub pmFullScript"><summary>逐句字幕与板书 ${I('chevron-down',15)}</summary>
 ${shots.map((q,i)=>`<h3>第 ${i+1} 问　${esc(u.tasks[i][0])}</h3>${q.topics.map(([at,head,a,b],j,all)=>`<p><b>${esc(head)}</b><br>${esc(a)}<br>${esc(b)}</p>${v.subs.filter(([s])=>s>=at&&s<(all[j+1]?.[0]??q.review)).map(([s,e,line])=>linkAt(s,`<time>${pmClock(s)}</time><span>${esc(line)}</span>`,'pmScriptLine')).join('')}`).join('')}`).join('')}</details>
 <section class="panel pmNote">${noteEditor(u.id)}</section></div>
 <section class="panel pmData pmMoreFilm"><h2>接着练</h2>${pmLabPaper(pmSolvePath(n))}${href(pmChapter(n),'回到本章','pmPair')}${pmLabKit.sceneLinks(n).map(s=>href(pmLabKit.path(s),'第 '+s.casePair[1]+' 问 · '+esc(s.title),'pmPair')).join('')}${pmLabList(u).filter(([name,path])=>!pmLabKit.sceneLinks(n).some(s=>path===pmLabKit.path(s.module)||path===pmLabKit.path(s))).map(([name,url])=>href(url,'动手算 · '+name,'pmPair')).join('')}${pmSums(u).map(c=>href('number/m_'+c.id+'_147','变式 · '+esc(c.name),'pmPair')).join('')}${pmPlayLink(near.n,'下一组 · '+esc(near.title),'pmPair')}</section>
 </div>`
}
function pmSolveBind(){
 const el=$('#pmSolve');if(!el)return;
 const n=+el.dataset.n,entry=+el.dataset.start,clip=pmSolved(n);
 const d=db,movie=$('#pmSolveMovie'),speed=$('#pmFilmSpeed'),pin=$('#pmPauseBefore'),caption=$('#pmFilmMessage'),write=$('#pmWriteNow'),toggle=$('#pmOpenFilm');
 const qs=clip.questions,panel=$('.pmSegmented'),tabs=$$('[data-show-q]',panel),areas=$$('[data-ask]',panel),drafts=$$('textarea',panel),marks=$$('.pmCues button',el);
 d.pmFilms??={};
 const here=d.pmFilms[n]??={at:0,ended:false};
 const initTime=entry?qs[entry-1].explain:Math.max(0,Math.min(here.at||0,clip.seconds-.2));
 let ready=false,dead=false,full=false,lock=false,choice=entry?entry-1:Math.max(0,qs.findLastIndex(q=>initTime>=q.at-.04)),active=-2,last=initTime,prev=initTime,barrier=0,released=0,instantly=null;
 const count=()=>{$('#pmSolveCount').textContent='已作答 '+drafts.filter(a=>a.value.trim()).length+' / 3'};
 const note=s=>{caption.textContent=s;write.hidden=true};
 function setTab(j,all=false){
  choice=j;full=all;
  tabs.forEach((t,i)=>{
   t.setAttribute('aria-pressed',String(i===j&&!full));
   areas[i].hidden=!full&&i!==j
  });
  toggle.textContent=full?'只看当前题':'展开三问'
 }
 function showAt(t,force=false){
  const j=qs.findLastIndex(q=>t>=q.at-.02);
  if(j!==active||force){
   active=j;
   marks.forEach((b,i)=>b.setAttribute('aria-current',String(i===j+1)));
   if(!full&&(force||!drafts.includes(document.activeElement)))setTab(Math.max(j,0));
  }
 }
 function saveAt(at,force=false){
  if(!ready||dead||!Number.isFinite(at))return;
  here.at=Math.min(clip.seconds,Math.max(0,at));
  if(force||Math.abs(at-last)>2){last=at;save()}
 }
 function play(){
  if(!dead)movie.play().catch(()=>{if(!dead&&movie.paused)note('请点击视频的播放键继续。')})
 }
 function jump(t){
  if(!ready){instantly=t;note('正在载入视频…');play();return}
  if(dead)return;
  barrier=0;released=0;lock=true;
  prev=t;movie.currentTime=t;showAt(t,true);
  note('浅色画面供读题与对照，深色画面有语音讲解。');saveAt(t,true);
  if(movie.getBoundingClientRect().bottom<110)movie.scrollIntoView({block:'center'});
  lock=false;play()
 }
 function update(){
  if(!ready||dead||lock||movie.seeking)return;
  const t=movie.currentTime;
  if(!Number.isFinite(t))return;
  let crossed=qs.findIndex((q,i)=>i+1!==released&&prev>=q.at-.9&&prev<q.explain-.32&&t>=q.explain-.32&&t-prev<2.8);
  if(crossed!==-1&&pin.checked&&!barrier&&!movie.paused){
   const q=qs[crossed];lock=true;barrier=crossed+1;
   movie.pause();
   const safe=q.explain-.48;
   prev=safe;
   if(t>q.explain-.09)movie.currentTime=safe;
   saveAt(movie.currentTime,true);showAt(safe,true);
   note('第 '+barrier+' 问已暂停。可以先作答，再点播放听讲评。');
   write.hidden=false;lock=false;
   return
  }
  if(released&&t>qs[released-1].explain+.12)released=0;
  showAt(t);prev=t;saveAt(t)
 }
 function begin(){
  if(ready||dead)return;
  ready=true;d.pmFilmLast=n;
  movie.playbackRate=pmSpeeds.includes(d.pmPace)?d.pmPace:1;
  if(instantly!=null||entry)jump(instantly??initTime);
  else{
   if(initTime>.1){movie.currentTime=initTime;note('已定位到上次进度 '+pmClock(initTime)+'，点击播放继续。')}
   showAt(initTime,true);save()
  }
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-cue]');
  if(b)jump(+b.dataset.cue)
 });
 drafts.forEach((d,j)=>{
  d.oninput=count;
  d.onfocus=()=>{choice=j;if(!movie.paused)movie.pause()}
 });
 tabs.forEach((t,i)=>t.onclick=()=>{if(!movie.paused)movie.pause();setTab(i)});
 toggle.onclick=()=>setTab(choice,!full);
 panel.addEventListener('click',e=>{
  if(e.target.closest('[data-act="pmAgain"],[data-act="pmPassed"]')){
   if(!movie.paused)movie.pause();
   setTab(choice,true)
  }
 });
 pin.onchange=()=>{d.pmPauseBefore=pin.checked;save()};
 speed.onchange=()=>{d.pmPace=movie.playbackRate=+speed.value;save()};
 write.onclick=()=>{setTab(Math.max(0,barrier-1));drafts[choice].focus()};
 setTab(choice);count();
 movie.onplay=()=>{
  if(barrier){released=barrier;barrier=0;note('继续听讲评，留意题干中的限制条件。')}
  if(ready)prev=movie.currentTime
 };
 movie.onloadedmetadata=begin;
 movie.ontimeupdate=update;
 movie.onpause=()=>{if(!lock)saveAt(movie.currentTime,true)};
 movie.onseeked=()=>{
  if(!ready||dead)return;
  const t=movie.currentTime;
  if(barrier&&Math.abs(qs[barrier-1].explain-t)>.8){barrier=0;note('按播放进度切换题号。')}
  if(!barrier&&Math.abs(t-prev)>.8)released=0;
  prev=t;showAt(t);saveAt(t,true)
 };
 movie.onended=()=>{here.ended=true;saveAt(0,true);note('三问讲评结束。对照答案后，可给整组自评。')};
 movie.onerror=()=>note('视频未能加载，可下载视频，或展开逐句字幕与板书。');
 if(movie.readyState>0)begin();
 cleanups.push(()=>{
  if(!here.ended||movie.currentTime<clip.seconds-.5)saveAt(movie.currentTime,true);
  dead=true;
  movie.onplay=movie.onpause=movie.onseeked=movie.ontimeupdate=movie.onended=movie.onerror=movie.onloadedmetadata=null;movie.pause()
 })
}
