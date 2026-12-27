'use strict';
function itemKind(o){
 if(o?.englishLab)return o.kind;
 if(o?.full)return o.kind;
 if(o?.desk)return pmDesk.label(o);
 if(o?.trail)return ['考纲跟学','跟学追问','看图再算'][o.kind];
 if(o?.board)return o.kind===0?'绩效推演':o.kind===3?'绩效域写作':o.kind===4?'绩效域复述':'绩效域变式';
 if(o?.weave)return ['过程判断','识别条目','条目默写'][o.kind];
 if(o?.atlas)return '图表精讲';
 if(o?.evidence)return '案例联训';
 if(o?.margin)return '逐页精读';
 if(o?.clinic)return '考点辨析';
 if(o?.workshop)return '章末追问';
 if(o&&pmItem(o.id))return pmKind(o);
 return o.check?'小节辨析':o.map?'读图填空':o.lead?'章节讲义':o.numbers?'计算题':o.ref?'默写卡':o.parts?'专项案例':o.subject
}
function itemTitle(o){if(o&&pmItem(o.id))return pmItemName(o);return o.title||o.topic||o.name||o.prompt}
function myLink(o,from){
 if(o?.englishLab)return pmEnglishLab.path(o,from);
 if(o?.full)return pmSession.path(o);
 if(o?.desk)return pmDesk.path(o);
 if(o?.trail)return pmTrail.path(o,from==='mistakes'&&db.results[o.id]?.miss?['miss','change','mathBad'][o.kind]:'');
 if(o?.board)return pmBoard.path(o);
 if(o?.weave)return pmWeave.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(o?.atlas)return pmAtlas.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(o?.evidence)return pmEvidence.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(o?.margin)return pmMargin.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(o?.workshop)return pmWorkshop.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(o?.clinic)return pmClinic.path(o,from==='mistakes'&&db.results[o.id]?.miss?'miss':'');
 if(from==='mistakes'&&o&&pmItem(o.id)&&!pmIsQuiz(o))return pmDrillPath(o,0,db.results[o.id]?.miss?'review':'all');
 return (o.subject&&['mistakes','saved'].includes(from))?'question/'+o.id+'/'+from:recordLink(o)
}
function personalRow(o,from){
 const r=db.results[o.id],note=db.notes[o.id],fromMistakes=from==='mistakes';
 const meta=[o.year?o.year+' 年'+o.season:'',o.lead?o.label:'',r?'练习 '+r.attempts+' 次':'',r?.wrong?'失误 '+r.wrong+' 次':'',r?.last?new Date(r.last).toLocaleDateString('zh-CN'):''].filter(Boolean);
 return `<div class="entry">${href(myLink(o,from),`<div class="rowmain"><div class="row">${tag(itemKind(o),'blue')}<b>${esc(itemTitle(o))}</b></div>${meta.length?`<div class="details">${meta.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}${note?.trim()?`<p class="previewNote">${esc(note)}</p>`:''}</div>${fromMistakes?tag(r.miss?'去重练':'已订正',r.miss?'blue':''):I('chevron-right',16)}`,'itemRow')}${heart(o.id)}</div>`
}
function savedList(){
 const tab=state.savedTab||'star';
 const ids=tab==='star'?Object.keys(db.stars).sort((a,b)=>db.stars[b]-db.stars[a]):Object.keys(db.notes).filter(k=>db.notes[k]?.trim()).reverse();
 const a=ids.map(byId).filter(x=>x&&match([itemKind(x),itemTitle(x),x.prompt,db.notes[x.id]].join(' '),state.savedSearch||''));
 if(!a.length)return empty(state.savedSearch?'没有匹配的记录。':tab==='star'?'点讲义、题目或默写卡右上角的书签，在这里集中复习。':'学习时写下疑问、公式或解题提醒，笔记会自动收在这里。',href('courses','浏览课程','btn'),'bookmark');
 return `<div class="panel entries">${a.map(x=>personalRow(x,'saved')).join('')}</div>`
}
views.saved=()=>{
 const n=Object.keys(db.stars).length,m=Object.values(db.notes).filter(v=>v.trim()).length;
 return heading('收藏与笔记','按当前考试资格整理，内容仅保存在此浏览器。',`<button class="btn" data-act="exportNotes">${I('file-down')} 导出笔记</button>`)+
 `<div class="filterBar">${tabs([['star','收藏 '+n],['note','笔记 '+m]],state.savedTab||'star','savedTab')}${queryBox('savedSearch','查找标题、内容或笔记')}</div><div id="filtered">${savedList()}</div>`
};
views.mistakes=()=>{
 const all=Object.entries(db.results).filter(([id,r])=>r.wrong>0&&byId(id)).sort((a,b)=>b[1].last-a[1].last);
 const mode=state.mistakeTab||'miss',pending=missed().length;
 const items=all.filter(([,r])=>mode==='miss'?r.miss:!r.miss).map(([id])=>byId(id));
 const types=['全部类型',...uniq(all.map(([id])=>itemKind(byId(id))))];
 const a=items.filter(x=>!state.mistakeType||state.mistakeType==='全部类型'||itemKind(x)===state.mistakeType);
 return heading('错题本','客观题判错、主观题标为待巩固或默写有遗漏时自动收录。重练通过后移入已订正。',a.length?href(myLink(a[0],'mistakes'),I('rotate-ccw',16)+' 逐题回顾','btn primary'):'')+
 `<div class="filterBar">${tabs([['miss','待巩固 '+pending],['fixed','已订正 '+(all.length-pending)]],mode,'mistakeTab')}${select('mistakeType',types,state.mistakeType,'题目类型')}</div>
 ${a.length?`<div class="panel entries">${a.map(o=>personalRow(o,'mistakes')).join('')}</div>`:empty(items.length?'此分类下没有记录。':mode==='miss'?'当前没有待巩固的题目。试着独立分析一组案例。':'订正后可以在这里复查。',href('cases','开始案例分析','btn primary'),'book-x')}`
};
const activityNames={lesson:'课程',quiz:'单选',unit:'辨析',case:'案例',calc:'计算',recall:'默写',essay:'论文',workshop:'章末',page:'精读',evidence:'联训',atlas:'图表',weave:'过程',board:'绩效',trail:'跟学',studio:'案例与论文'};
function statBoard(){
 const keys=Object.keys(activityNames).filter(k=>!['workshop','page','evidence','atlas','weave','board','trail','studio'].includes(k)||track==='pm'),days=Array.from({length:28},(_,i)=>dateKey(i-27));
 const counts=days.map(d=>keys.map(k=>db.calendar[d]?.[k]?.length||0));
 const totals=counts.map(sum),mx=Math.max(1,...totals);
 return `<div class="panel historyBoard"><div class="row between"><h2>近四周学习量</h2><small>活跃 ${totals.filter(Boolean).length} 天</small></div>
 <div class="barChart" role="group" aria-label="每天完成的学习条目数量">${days.map((day,i)=>`<button data-act="dayDetail" data-id="${day}" title="${day} · ${totals[i]} 项" aria-label="${day} 完成 ${totals[i]} 项"><span style="height:${Math.max(2,100*totals[i]/mx)}%" class="${totals[i]?'filled':''}"></span></button>`).join('')}</div>
 <div class="row between">${[0,7,14,21,27].map(i=>`<small>${i===27?'今天':days[i].slice(5).replace('-','/')}</small>`).join('')}</div>
 <div class="historyLegend">${keys.map((k,i)=>`<div>${activityNames[k]} <b>${sum(counts.map(row=>row[i]))}</b></div>`).join('')}</div></div>`
}
actions.dayDetail=day=>{
 const d=db.calendar[day]||{};
 const html=Object.keys(activityNames).filter(k=>d[k]?.length).map(k=>`<h3>${activityNames[k]} · ${d[k].length}</h3>${d[k].map(id=>{
  const o=byId(id);
  return href(o?recordLink(o):'compose/'+id,esc(o?itemTitle(o):getTopic(id).title)+I('chevron-right',16),'lineLink')
 }).join('')}`).join('');
 modal(day+' 学习记录',html||'<p class="muted">这一天还没有学习记录。</p>')
};
views.stats=()=>{
 const objective=Object.entries(db.results).filter(([id,r])=>{const o=byId(id);return o&&(o.numbers||o.options||o.check||o.desk&&o.objective)});
 const attempts=sum(objective.map(a=>a[1].attempts)),wrong=sum(objective.map(a=>a[1].wrong));
 const active=Object.keys(db.calendar).filter(day=>Object.values(db.calendar[day]).some(x=>x.length));
 const recentList=db.recent.map(byId).filter(Boolean).slice(0,12);
 const columns=[['累计学习',active.length+' 天'],['掌握讲义',Object.keys(db.done).length+' / '+lessonList.length],['客观题正确率',attempts?pct(attempts-wrong,attempts)+'%':'—'],['待巩固',missed().length+' 项']];
 return heading('学习记录','按当前资格统计。正确率计入已提交的单选、小节辨析和计算题，多问计算需全部答对。',`<div class="buttons">${db.scripts.length?href('timed','限时卷 · '+db.scripts.length,'btn flat'):''}<button class="btn" data-act="settings">${I('settings',16)} 管理数据</button></div>`)+
 `<div class="statGrid">${columns.map(([name,val])=>`<div class="panel"><small>${name}</small><b>${val}</b></div>`).join('')}</div>
 <div class="stack">${track==='pm'?pmStatusBar():''}${statBoard()}<div class="panel"><h2>知识框架进度</h2>${uniq(lessonList.map(l=>l.group)).map(g=>{const a=lessonList.filter(l=>l.group===g),n=a.filter(l=>db.done[l.id]).length;return href('notes/'+(a.find(l=>!db.done[l.id])||a[0]).id,`<span>${g}</span>${meter(n,a.length)}<small>${n} / ${a.length}</small>`,'statLine')}).join('')}</div>
 <div><div class="row between listCount"><h2>近期浏览与练习</h2>${href('mistakes','回顾错题 '+I('chevron-right',14),'minor')}</div>${recentList.length?`<div class="panel entries">${recentList.map(o=>personalRow(o,'stats')).join('')}</div>`:empty('看完一节课或完成练习，学习轨迹会保存在这里。',href('courses','开始学习','btn'))}</div></div>`
};
function globalIndex(){
 let index=[];
 const add=(k,path,kind,name,body)=>index.push({k,path,kind,name,text:[trackInfo[k].name,trackInfo[k].short,kind,name,body].join(' ')});
 for(const k of [track,...Object.keys(trackInfo).filter(x=>x!==track)]){
  add(k,'check','综合自测','小节辨析','教材 小节 判断 对错 正误 辨析题 原创训练');
  for(const x of sectionList(k))add(k,'check/'+x.id,'小节辨析',x.title,[x.bookPart,x.prompt,x.answer,local.data[k]?.notes?.[x.id]].join(' '));
  add(k,'maps','案例分析','读图填空','补图 题图 建模 '+mapList(k).map(o=>o.kind).join(' '));
  for(const o of mapList(k))add(k,'maps/'+o.id,'读图填空',o.title,[o.kind,o.story,o.description,o.summary,local.data[k]?.notes?.[o.id]].join(' '));
  add(k,'timed','案例分析','案例限时卷',timedItems(k).map(q=>q.title).join(' ')+' 选答 倒计时 模拟考试 A 卷 B 卷');
  add(k,'workbook','学习资料','打印与批改','PDF 练习册 打印 纸质卷 批改 下载 书面 纸质答题卡');
  add(k,'plan','学习计划','30 天学习计划','日程 日历 备考计划 计划表 复习安排');
  for(const t of crossList(k))add(k,'cross/'+t.ref,'项目串讲',t.title,[t.story,...t.points,t.label,t.rows.flat().join(' '),t.question,t.answer].join(' '));
  for(const t of closeGroup(k))add(k,'reading/'+t.id,'五年审题',t.name,[t.q.year,t.ask,...t.steps,t.sample].join(' '));
  add(k,'sample','范文精读',modelPapers[k].title,modelPapers[k].name+' '+modelPapers[k].abstract);
  if(k==='pm')add(k,'outline','大纲','信息系统项目管理师考试大纲与样题','2023 说明 范围 题型举例 样题解析');
  if(k==='pm'){
   pmGlobal(add);
   add(k,'itto','过程总表','49 个过程 · 反查输入、工具与技术、输出','ITTO 十大管理 过程组');
   for(const {i,columns} of processTables)add(k,'itto/pr'+i,'过程总表',processText[i][2],[processText[i][1],...columns.flat(),ittoNotes[i]].join(' '));
  }
  for(const l of allLessons.filter(x=>x.track===k)){
   add(k,'notes/'+l.id,'讲义',l.name,[l.label,l.lead,l.intro,...l.core,...l.sections,l.eg,l.tip,l.answer,...domainGoals(l.id).flat(),local.data[k]?.notes?.[l.id]].join(' '));
   if(l.video)add(k,'video/'+l.id,'微课',l.video.title,[l.name,l.video.sub,...l.video.scenes.flatMap(s=>[s.caption,s.spoken])].join(' '));
  }
  for(const q of [...caseBank,...archive,...drills].filter(x=>x.track===k))add(k,'question/'+q.id+'/'+(q.year?'exams':q.isDrill?'test':'cases'),(q.year?q.year+' 年 ':q.isDrill?'原创自测 · ':'')+q.subject,q.title||q.topic,[q.season,q.summary,q.story,q.trap,q.prompt,q.topic,q.source,local.data[k]?.notes?.[q.id]].join(' '));
  for(const c of calcTypes.filter(x=>x.tracks.includes(k)))add(k,'number/m_'+c.id+'_147','计算题',c.name,c.formula+' '+c.tip);
  for(const c of reviewCards.filter(x=>x.track===k))add(k,'recall/'+c.id,'默写',c.prompt,c.answer);
  for(const t of paperTopics.filter(x=>x.track===k))add(k,'compose/'+t.id,'论文',t.title,t.story+' '+t.focus);
 }
 return index
}
actions.search=()=>{
 const index=globalIndex();
 modal('全局搜索',`<label class="qinput globalSearch">${I('search',18)}<input type="search" id="globalQuery" autocomplete="off" aria-label="全局搜索" placeholder="查课程、考点、题目和笔记"></label><div id="searchList"></div>`,'wide');
 const el=$('#globalQuery');
 function show(){
  const term=el.value.trim();
  const words=term.split(/\s+/);
  const ls=term?index.filter(x=>words.every(w=>match(x.text,w))).sort((a,b)=>Number(match(b.name,term))-Number(match(a.name,term))):index.filter(x=>x.k===track&&x.kind==='讲义'&&info.clusters.flat().some(n=>'notes/'+track+n===x.path));
  $('#searchList').innerHTML=`<small>${term?'找到 '+ls.length+' 项'+(ls.length>80?'，显示前 80 项':''):'核心专题'}</small>${ls.slice(0,80).map(x=>`<a class="searchRow" href="${address(x.path,x.k)}">${tag(trackInfo[x.k].short)}<span>${esc(x.name)}</span><small>${x.kind}</small>${I('chevron-right',15)}</a>`).join('')}${ls.length?'':empty('没有找到匹配项，试试更短的关键词。')}`;
  $('#searchList').scrollTop=0;
 }
 el.oninput=show;el.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter')$('.searchRow')?.click();if(e.key==='ArrowDown'){$('.searchRow')?.focus();e.preventDefault()}};
 show();el.focus()
};

actions.settings=()=>{
 modal('学习设置',`<form id="nicknameForm" class="editLine"><label for="nickname">显示名称</label><input id="nickname" type="text" maxlength="16" placeholder="考生" value="${esc(local.nickname)}"><button class="btn small">保存</button></form>
 <button data-act="plan" class="lineLink full">${I('calendar-days',17)} 调整${info.short}每日任务 ${I('chevron-right',16)}</button><hr>
 <h3>学习资料</h3><p class="desc">下载当前资格的讲义或个人笔记，可用 Markdown 阅读器打开。</p>
 <div class="buttons settingsBtns">${printLink(track,'练习册 PDF','btn')}<button class="btn" data-act="exportBook">${I('book-open',16)} ${track==='pm'?'速览讲义':'整套讲义'}</button>${track==='pm'?'<button data-act="pmDownload" data-id="all" class="btn">专题讲义</button>':''}<button class="btn" data-act="exportNotes">${I('notebook-pen',16)} 我的笔记</button></div><hr>
 ${db.scripts.length||db.timed?href('timed','查看案例限时卷与自评','lineLink'):''}<h3>本地数据</h3><p class="desc">三个资格的进度、答题记录、笔记与草稿仅保存在当前浏览器。换设备、使用无痕浏览或清理缓存前，请先导出备份。文件含个人内容，妥善保管。</p>
 <div class="buttons settingsBtns"><button class="btn primary" data-act="backup">${I('download',16)} 导出备份</button><button class="btn" data-act="restore">${I('upload',16)} 导入备份</button></div>
 <input type="file" id="backupFile" accept=".json,application/json" hidden><p class="desc" role="status" id="backupStatus">${saveProblem?'本机存储不足，请导出备份。':''}</p>`);
 $('#nicknameForm').onsubmit=e=>{e.preventDefault();local.nickname=$('#nickname').value.trim();save();closeModal();shell();toast('显示名称已更新')};
 $('#backupFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
   if(f.size>15*1024*1024)throw Error();
   const data=validatedBackup(JSON.parse(await f.text()));
   modal('确认导入备份',`<p>将用文件 <b>${esc(f.name)}</b> 的内容替换此浏览器内知序的学习数据。建议先导出现在的记录。</p>
   <div class="buttons"><button class="btn" data-act="backup">先导出当前数据</button><button class="btn" data-act="close">取消</button><button class="btn primary" id="restoreNow">确认替换</button></div><p class="desc" id="backupStatus"></p>`);
   $('#restoreNow').onclick=()=>{
    try{localStorage.setItem(storageKey,packState(data))}catch{$('#backupStatus').textContent='浏览器存储空间不足，未替换当前数据。';return}
    cleanupView();local=data;db=null;render();toast('备份已导入')
   }
  }catch{$('#backupStatus').textContent='文件不是有效的知序学习备份，未更改当前数据。';e.target.value=''}
 }
};
actions.exportBook=()=>{
 const str=`# ${info.name} · 精炼讲义\n\n按《${info.book}》（第 ${info.edition} 版）章节编排。${track==='pm'?'基于教材提炼。':'按教材和大纲编写，重点章节已核对。'}\n\n${info.sources.map(([s,url])=>'['+s+']('+url+')').join(' · ')}\n\n`+lessonList.map(lessonMarkdown).join('---\n\n');
 download(info.name+'-精炼讲义.md',str);
};
actions.exportNotes=()=>{
 const a=Object.entries(db.notes).filter(([id,v])=>byId(id)&&v.trim());
 if(!a.length){if($('#dialog').open)$('#backupStatus').textContent='当前资格还未创建笔记。';else toast('当前资格还未创建笔记。');return}
 download(info.name+'-我的笔记.md','# '+info.name+' · 我的笔记\n\n'+a.map(([id,v])=>`## ${itemTitle(byId(id))}\n\n${v.trim()}\n\n`).join('---\n\n'))
};
function packState(obj){
 return JSON.stringify(obj,(key,val)=>key==='exercises'?Object.fromEntries(Object.keys(val).map(id=>[id,1])):val)
}
actions.backup=()=>download('知序-学习备份-'+dateKey()+'.json',packState(local),'application/json');
actions.restore=()=>$('#backupFile').click();
function validExercise(id,k){
 const m=/^m_([a-z]+)_(\d{1,10})$/.exec(id);
 return m&&+m[2]<=4294967295&&String(+m[2])===m[2]&&calcTypes.some(c=>c.id===m[1]&&c.tracks.includes(k))?m:null
}
function hydrateExercises(k){
 for(const id of Object.keys(db.exercises)){
  const m=validExercise(id,k);
  if(m)db.exercises[id]=makeNum(m[1],Number(m[2]));else delete db.exercises[id]
 }
}
function validatedBackup(source){
 const obj=initial(),assert=x=>{if(!x)throw Error('invalid backup')},isObj=v=>v&&Object.getPrototypeOf(v)===Object.prototype;
 const number=(v,max=Number.MAX_SAFE_INTEGER)=>{assert(Number.isFinite(v)&&v>=0&&v<=max);return v};
 const str=(v,len=32000)=>{assert(typeof v==='string'&&v.length<=len);return v};
 const date=s=>{assert(/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s)));return s};
 assert(isObj(source)&&source.version===1&&isObj(source.data)&&Object.hasOwn(trackInfo,source.lastTrack)&&Object.keys(source.data).length);
 obj.lastTrack=source.lastTrack;obj.nickname=str(source.nickname||'',32);
 for(const [k,data] of Object.entries(source.data)){
  assert(Object.hasOwn(trackInfo,k)&&isObj(data)&&isObj(data.results)&&isObj(data.calendar));
  const d=obj.data[k]=personal();
  const own=ls=>ls.filter(o=>o.track===k).map(o=>o.id),lessons=own(allLessons),set=new Set([...lessons,...own(caseBank),...own(timedItems(k)),...own(caseMaps),...own(allSections),...own(archive),...own(drills),...own(reviewCards),...own(paperTopics)]);
  if(k==='pm'){
   for(const id of pmIndex.keys())set.add(id);
   if(pmById(data.pmLast))d.pmLast=data.pmLast;
   d.pmPeriod=data.pmPeriod===60?60:30;
   d.pmDeep=data.pmDeep!==false;
   d.pmPauseBefore=data.pmPauseBefore!==false;
   pmLabKit.recover(d,data.pmLabs);
   pmClinic.recover(d,data,set);
   pmWorkshop.recover(d,data,set);
   pmMargin.recover(d,data,set);
   pmEvidence.recover(d,data,set);
   pmAtlas.recover(d,data,set);
   pmWeave.recover(d,data,set);
   pmBoard.recover(d,data,set);pmTrail.recover(d,data,set);pmDesk.recover(d,data,set);pmReel.recover(d,data);pmSession.recover(d,data,set);pmJourney.recover(d,data);pmEnglishLab.recover(d,data,set);
   if(pmSolved(data.pmFilmLast))d.pmFilmLast=data.pmFilmLast;
   for(const v of pmSolutions){
    const x=data.pmFilms?.[v.n];
    if(Number.isFinite(x?.at)&&x.at>=0&&x.at<=v.seconds)d.pmFilms[v.n]={at:x.at,ended:x.ended===true}
   }
   if(pmSpeeds.includes(data.pmPace))d.pmPace=data.pmPace;
   for(const [id,v]of Object.entries(data.pmBookmarks||{})){
    const u=pmById(id);
    if(u&&Number.isInteger(v?.page)&&v.page>=0&&v.page<pmSlides(u).length)d.pmBookmarks[id]={page:v.page,between:v.between===true}
   }
   for(const [key,v]of Object.entries(data.pmDays||{}))if(/^(30|60)_[1-9]\d?$/.test(key)&&Number(key.split('_')[1])<=Number(key.slice(0,2)))d.pmDays[key]=date(v);
   for(const [id,v] of Object.entries(data.mastery||{}))if(pmQA.some(t=>t.id===id))d.mastery[id]=date(v);
   for(const [id,v] of Object.entries(data.pmVocab||{}))if(/^\d{1,3}$/.test(id)&&PM.lexicon[id])d.pmVocab[id]=date(v)
  }
  const valid=id=>typeof id==='string'&&(set.has(id)||!!validExercise(id,k));
  for(const id of Object.keys(data.exercises||{}))if(validExercise(id,k))d.exercises[id]=1;
  assert(Object.keys(d.exercises).length<=20000);
  for(let i=1;i<=30;i++)if(data.planDays?.[i])d.planDays[i]=date(data.planDays[i]);
  for(const x of closeGroup(k))if(Number.isInteger(data.qa?.[x.id])&&data.qa[x.id]>=0&&data.qa[x.id]<x.options.length)d.qa[x.id]=data.qa[x.id];
  if(data.bookInput){assert(Array.isArray(data.bookInput)&&data.bookInput.length===15&&data.bookInput.every(v=>typeof v==='string'&&/^[A-D-]{0,5}$/.test(v)));d.bookInput=data.bookInput.slice()}
  if(data.maps)d.maps=validateMaps(data.maps,k,assert);
  if(data.timed)d.timed=validateTimed(data.timed,k,false,assert);
  if(data.scripts){assert(Array.isArray(data.scripts));d.scripts=data.scripts.slice(0,10).map(s=>validateTimed(s,k,true,assert))}
  if(data.mock)d.mock=importRound(data.mock,k,false,assert);
  if(data.history){assert(Array.isArray(data.history));d.history=data.history.slice(0,30).map(v=>importRound(v,k,true,assert))}
  if(lessons.includes(data.last))d.last=data.last;
  if(data.recent)d.recent=data.recent.filter(valid).slice(0,40);
  if(data.fact)d.fact=data.fact.slice(0,6).map(v=>str(v,1500));
  for(const [key,limit] of [['recall',20],['practice',8],['calc',12]])if(data.goals?.[key])d.goals[key]=Math.max(1,Math.floor(number(data.goals[key],limit)));
  for(const key of ['done','watch','stars','notes','drafts','questions','results','reviews','essays','calendar','daily']){
   for(const [id,v] of Object.entries(data[key]||{})){
    if(!['calendar','daily'].includes(key)&&!(valid(id)||key==='questions'&&valid(id.replace(/_\d+$/,''))))continue;
    if(key==='done'&&lessons.includes(id))d.done[id]=date(v);
    if(key==='stars')d.stars[id]=number(v);
    if(['notes','drafts','questions'].includes(key))d[key][id]=str(v);
    if(key==='watch')d.watch[id]={seen:number(v.seen),position:number(v.position),ended:!!v.ended};
    if(key==='results')d.results[id]={attempts:number(v.attempts),wrong:number(v.wrong,v.attempts),miss:!!v.miss,last:number(v.last),note:str(v.note||'')};
    if(key==='reviews')d.reviews[id]={next:date(v.next),level:number(v.level,5),typed:str(v.typed||''),day:date(v.day)};
    if(key==='essays')d.essays[id]={text:str(v.text),at:number(v.at),done:v.done.filter(n=>Number.isInteger(n)&&n>=0&&n<checks.length)};
    if(key==='calendar')d.calendar[date(id)]=Object.fromEntries(Object.keys(activityNames).filter(name=>Array.isArray(v[name])).map(name=>[name,v[name].filter(valid)]));
    if(key==='daily'){
     const a=d.daily[date(id)]={offset:number(v.offset||0),graded:!!v.graded};
     if(v.choice!=null)a.choice=number(v.choice,3);
     for(const name of ['lesson','case','recall','calc'])a['check'+name]=!!v['check'+name]
    }
   }
  }
 }
 return obj
}
