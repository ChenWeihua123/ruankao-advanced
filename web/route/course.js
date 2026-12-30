/* 小约的项目课。学员端只读静态资料，进度保存在当前浏览器，可自行备份。 */
(function(){
'use strict';
const D=window.RouteIndex,F=D.films,U=D.units,S=D.stages;
const $=(q,b=document)=>b.querySelector(q), all=(q,b=document)=>Array.from(b.querySelectorAll(q));
const main=$('#main'),dialog=$('#lookup');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const icon=(k,s=18)=>'<svg class="icon" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(window.CourseIcons[k]||window.CourseIcons['circle-help'])+'</svg>';
const pad=n=>String(n).padStart(2,'0'),clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(pad).join(':');
const time=s=>s>=3570?Math.floor(Math.round(s/60)/60)+' 小时 '+(Math.round(s/60)%60)+' 分钟':Math.max(1,Math.round(s/60))+' 分钟';
const filmOf=id=>F.find(f=>f.id===pad(id)), unit=c=>Object.hasOwn(U,c)?U[c]:null;
const story=F.filter(f=>f.stage<=10),inStage=n=>F.filter(f=>f.stage===+n);
const next=id=>F[+id],prev=id=>F[+id-2];
const address=f=>'#film/'+f.id;
const section=n=>n<=24?'第 '+n+' 章':'大纲补充';
const label=c=>{const a=unit(c);return a?.chapter?(a.chapter>24?'补充':/^\d+(\.\d+)*$/.test(c)?c:section(a.chapter))+' '+(a.caption||a.name):a?.name||''};
const btn=(a,t,g='',cls='')=>'<a class="btn '+cls+'" href="'+esc(a)+'">'+(g?icon(g):'')+esc(t)+'</a>';
const openLink=(u,w)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(w)+icon('external-link',15)+'</a>';
const join=(arr,fn)=>Array.isArray(arr)?arr.map(fn).join(''):'';
const href=(where,t)=>'<a class="link" href="'+esc(where)+'">'+esc(t)+'</a>';
const bar=(n,max)=>'<div class="slim" aria-hidden="true"><i style="width:'+Math.min(100,100*n/Math.max(.1,max))+'%"></i></div>';
const empty=(heading,hint,act='')=>'<section class="card empty"><h2>'+esc(heading)+'</h2><p>'+esc(hint)+'</p>'+act+'</section>';
const external={home:'https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/',chapters:'https://zhixu-pm-motion.lattercroft2.chatgpt.site/'};
const storageKey='zhixu.pm.route.1';
let current=null,player=null,variant=null,token=0,notice=0,autoTarget=null;
const retrying=new Set();
let quizList=new Map(),lastSearch='';
const sources=new Map();
function fetchScript(path){
  if(!sources.has(path))sources.set(path,new Promise((ok,bad)=>{
    const s=document.createElement('script');s.src=path+'.js';s.onload=ok;
    s.onerror=()=>{sources.delete(path);s.remove();bad(new Error('无法打开课程文件 '+path+'.js'))};
    document.head.append(s)
  }));
  return sources.get(path)
}
function warn(){
  const w=$('#warning');w.hidden=false;w.textContent='当前环境无法持久保存学习记录。离开前可在“学习记录”中导出备份。'
}
function fresh(){return {version:1,last:null,progress:{},prefs:{},marks:[],answers:{},work:{},clips:{},relay:{},pages:{},retry:{},closeups:{},details:{},labs:{},exercises:{},fieldwork:{}}}
function check(raw){
  if(raw?.version!==1||!raw.progress||!raw.prefs||!Array.isArray(raw.marks)||!raw.answers)throw new Error('无法识别学习记录');
  const x=fresh();
  x.work=RouteNotebook.read(raw.work);
  x.clips=sequence.read(raw.clips);
  x.relay=RouteRelay.read(raw.relay);
  x.fieldwork=RouteFieldwork.read(raw.fieldwork);
  x.pages=RoutePageStudy.read(raw.pages);
  x.retry=RoutePageStudy.read(raw.retry);
  x.closeups=RouteCloseup.read(raw.closeups);
  x.details=RouteExplain.read(raw.details);
  x.labs=RouteLabPlayer.read(raw.labs);
  x.exercises=RouteChapterChecks.read(raw.exercises);
  x.last=filmOf(raw.last)?.id||null;
  for(const p of ['captions','muted','auto','pauseQuiz','flow'])if(typeof raw.prefs[p]==='boolean')x.prefs[p]=raw.prefs[p];
  if([15,30,45,60].includes(raw.prefs.studyMinutes))x.prefs.studyMinutes=raw.prefs.studyMinutes;
  const saved=RouteMastery.readSession(raw.session);
  if(saved)x.session=saved;
  if(Number.isFinite(raw.prefs.speed))x.prefs.speed=raw.prefs.speed;
  for(const f of F){
    const q=raw.progress[f.id];
    if(q&&Number.isFinite(q.pos))x.progress[f.id]={done:!!q.done,pos:Math.min(f.duration,Math.max(0,q.pos)),when:Number.isFinite(q.when)?q.when:0}
  }
  for(const m of raw.marks){
    const f=filmOf(m?.id);if(!f||!Number.isFinite(m.at))continue;
    x.marks.push({id:f.id,at:Math.min(f.duration,Math.max(0,m.at)),note:String(m.note??'').slice(0,600),cue:String(m.cue??'').slice(0,360)})
  }
  for(const [key,a] of Object.entries(raw.answers)){
    if(!/^[euv]\//.test(key))continue;
    const code=key.slice(2),f=filmOf(code);
    if(key[0]!=='u'&&f?.id!==code)continue;
    const q=key[0]==='v'?window.RouteTransfer[code]:key[0]==='e'?f.exam:null;
    const pair=q?[q.answer,q.options.length]:unit(code)?.quiz;
    if(pair&&Number.isInteger(a?.pick)&&a.pick>=0&&a.pick<pair[1])x.answers[key]={pick:a.pick,correct:pair[0]===a.pick}
  }
  return x
}
function read(){
  try{const raw=localStorage.getItem(storageKey);if(raw)return check(JSON.parse(raw))}catch(e){warn()}
  return fresh()
}
let clipTarget=null;
function playClip(target,speed){clipTarget={target,speed};location.hash=target}
function openClip(url){mastery.stopChain(url,playClip)}
const sequence=RouteLens.sequence({concepts:window.RouteConcepts,cases:window.RouteCases,book:()=>user,save,esc,icon,clock,
  open:openClip});
let user=read();
const desk=RouteNotebook.init({main,book:()=>user.work,save,icon,btn,esc,join,href,bar,heading,stages:S,films:F,unit,clock,pad,afterWork:pathLink});
function save(){try{localStorage.setItem(storageKey,JSON.stringify(user))}catch(e){warn()}mastery.update()}
function toast(t){const b=$('#toast');b.hidden=false;b.textContent=t;clearTimeout(notice);notice=setTimeout(()=>b.hidden=true,2700)}
const progress=f=>user.progress[f.id]||{pos:0,done:false,when:0};
const finished=f=>progress(f).done,count=arr=>arr.filter(finished).length;
const touched=f=>progress(f).pos>1||finished(f);
const focusFilm=()=>{const last=filmOf(user.last);return last&&!finished(last)?last:story.find(f=>!finished(f))||last||F[0]};
function setPref(k,v){user.prefs[k]=v;save()}
function header(name){
  const nav=[['route','学习路线','route'],['book','教材索引','book-open'],['mine','学习记录','notebook-pen']];
  $('#top').innerHTML='<div class="wrap topline"><a class="brand" href="#route" aria-label="知序，小约的项目课"><img src="brand.svg" alt=""><strong>知序</strong><span>项目管理师</span></a>'+
    '<nav aria-label="课程导航" class="nav">'+join(nav,([key,t,g])=>'<a class="navlink'+(key===name?' active" aria-current="page':'')+'" href="#'+key+'">'+icon(g,17)+esc(t)+'</a>')+'</nav>'+
    '<div class="tools"><button class="searchbar" data-do="find" aria-label="搜索知识点和字幕">'+icon('search')+'<span>搜知识点</span><kbd>/</kbd></button><a href="#about" class="visit" aria-label="学习指南">'+icon('circle-help')+'<span>学习指南</span></a></div></div>';
  $('#bottom').innerHTML='<div class="wrap"><span>知序 · 信息系统项目管理师 · 第 4 版学习路线</span><div class="line"><a href="#about">学习指南</a>'+openLink(external.chapters,'逐章讲义视频')+openLink(external.home,'回到知序')+'</div></div>'
}
function episode(f){
  const p=progress(f);
  return '<a class="episode" href="'+address(f)+'"><div class="cover"><img width="320" height="180" alt="" src="art/'+f.id+'.webp"><time>'+clock(f.duration)+'</time>'+(touched(f)?bar(p.done?f.duration:p.pos,f.duration):'')+'</div><div class="episodeBody"><div class="line"><b>第 '+f.id+' 集</b>'+
    (p.done?'<span class="badge">'+icon('check',14)+'已学完</span>':touched(f)?'<span>学到 '+clock(p.pos)+'</span>':'<span>·</span><span>'+f.codes.length+' 个片段</span>')+
    '</div><h3>'+esc(f.title)+'</h3><p class="muted">'+esc(f.question)+'</p></div><span class="playIcon'+(p.done?' done':'')+'">'+icon(p.done?'check':'play',19)+'</span></a>'
}
function stats(){
  const n=count(story),add=count(F)-n;
  return '<div class="trailStat"><span>主线已学 <b class="num">'+n+' / '+story.length+'</b> 集</span>'+bar(n,story.length)+
    '<span class="divider"></span><span class="micro">补充课'+(add?'已学完':' 1 集')+'</span><div class="totals">'+
    '<span class="hint">'+icon('route',17)+'10 个阶段</span><span class="hint">'+icon('book-open',17)+'教材 24 章</span><span class="hint">'+icon('clock-3',17)+'共 '+time(D.hours)+'</span></div></div>'
}
function heading(t,s){return '<div class="topicTitle"><h1>'+esc(t)+'</h1><p class="lead">'+esc(s)+'</p></div>'}
function home(selected){
  const f=focusFilm(),stage=S.find(s=>s.id===+selected)||S[f.stage-1],n=stage.id;
  const full=count(story)===story.length,seen=!!user.last;
  const copy=full&&finished(f)?'复习第 '+f.id+' 集':seen?'继续第 '+f.id+' 集':'从第 01 集开始';
  const hero='<section class="banner"><img class="illustration" src="art/banner.webp" alt="蓝色预约单小约在三座图书馆之间送书">'+
    '<div class="bannerCopy"><p class="eyebrow">'+icon('graduation-cap',20)+'信息系统项目管理师 · 第 4 版</p><h1>小约的项目课</h1>'+
    '<p class="story">书已约好，取书还要等 20 分钟。<br>跟着一张预约单，用 12 周把三馆平均等候时间缩短到 5 分钟。</p>'+
    '<div class="line">'+btn(address(f),copy,'play','primary lg')+'<a class="link" href="#welcome">'+icon('circle-play',18)+'先看导学 · 02:39</a></div></div></section>';
  const rail='<aside class="rail card"><div class="railTitle"><h2>学习路线</h2>'+href('#practice','阶段实作')+'</div><nav aria-label="学习阶段">'+join(S,s=>{
    const g=inStage(s.id),done=count(g)===g.length;
    return '<a class="station'+(s.id===11?' extra':'')+(done?' done':'')+(s.id===n?' active" aria-current="step':'')+'" href="#stage/'+s.id+'"><span class="num">'+(done?icon('check',16):s.id===11?'+':pad(s.id))+'</span><b>'+esc(s.name)+'</b><small>'+g.length+' 集</small></a>'
  })+'</nav></aside>';
  const group=inStage(n),revisit=sheet(n);
  main.innerHTML=hero+stats()+pathStrip()+'<div class="journey">'+rail+'<section id="stage"><div class="stageHeader">'+
    '<div class="pair"><div class="eyebrow">'+(n>10?'选修 · 大纲补充':'阶段 '+pad(n)+' · '+esc(stage.name))+'</div><span class="hint">'+group.length+' 集 · '+time(group.reduce((r,v)=>r+v.duration,0))+'</span></div>'+
    '<h2>'+esc(stage.prompt)+'</h2><p class="muted">'+esc(stage.goal)+overview.link(n)+'</p>'+
      '<div class="stageCheck"><span class="muted">已看 '+revisit.watched+' / '+group.length+' 集　·　情境题答对 '+revisit.known+' / '+group.length*2+'</span>'+'<div class="line">'+href('#review/'+n,'复习清单 '+(revisit.ready?'✓':'›'))+lens.stageLink(n)+cases.stageLink(n)+lab.stageLink(n)+'</div></div></div><div class="list card">'+join(group,episode)+'</div>'+desk.pill(n)+
    '<nav class="stageNext" aria-label="切换阶段">'+(n>1?btn('#stage/'+(n-1),'上一阶段','chevron-left'):'<span></span>')+
    (n<11?btn('#stage/'+(n+1),(n===10?'选学':'下一阶段')+' · '+S[n].name,'list-video','soft'):btn('#mine','查看学习记录','notebook-pen','soft'))+'</nav></section></div>';
  const t=$('.station.active'),nav=t.parentNode;
  if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=t.offsetLeft-nav.offsetLeft-30;
  else if(nav.scrollHeight>nav.clientHeight)nav.scrollTop=Math.max(0,t.offsetTop-nav.clientHeight*.55)
}

function unitAnchor(c,compact=false){
  const u=unit(c);if(!u)return '';
  const f=filmOf(u.film);
  return '<a class="unitLink" href="#unit/'+esc(c)+'"><span class="unitName"><b>'+esc(label(c))+'</b>'+(compact?'':'<span class="muted">'+esc(u.name)+' · '+esc(f.title)+'</span>')+'</span>'+
    '<span class="stamp">第 '+u.film+' 集 <time>'+clock(u.at)+'</time>'+icon('circle-play',18)+'</span></a>'
}
function pageQuery(n){
  if(!D.byPage[n])return '<p class="muted">请输入 1 到 730 之间的教材正文页码。</p>';
  return '<h2>第 '+n+' 页</h2>'+join(D.byPage[n],([c,name])=>{
    const u=unit(c);
    return '<div class="queryStudy"><a class="unitLink" href="#page/'+n+'/'+c+'"><span class="unitName"><b>'+esc(name)+'</b><span class="muted">'+esc(label(c))+'</span></span><span class="stamp">第 '+u.film+' 集 '+icon('book-open',17)+'</span></a>'+pageStudy.point(n,c)+'</div>'
  })
}
const libraryModes=[
  ['book','教材目录'],['syllabus','考试大纲'],['processes','49 个过程'],['domains','绩效域'],['atlas','图表'],['glossary','术语辨析']
];
const panelLabel=k=>(k[0]==='f'?'图 ':'表 ')+k.slice(1);
function shotAnchor(c,p){
  const u=unit(c),[key,title,t,kind]=p;
  const lead=kind==='figure'?panelLabel(key)+'　':kind==='itto'?c+'　':'';
  const sub=kind==='itto'?u.summary:label(c);
  return '<a class="unitLink toShot" href="#film/'+u.film+'/'+t+'"><span class="unitName"><b>'+esc(lead+title)+'</b><span class="muted">'+esc(sub)+'</span></span><span class="stamp">第 '+u.film+' 集 <time>'+clock(t)+'</time>'+icon('circle-play',18)+'</span></a>'
}
function gallery(mode){
  const kind=({processes:'itto',domains:'goal',atlas:'figure'})[mode];
  const groups=new Map();
  for(const g of D.toc)for(const c of g.units){
    const u=unit(c);
    for(const p of u.panels){
      if(p[3]!==kind)continue;
      const key=mode==='domains'?u.section:g.n;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push([c,p])
    }
  }
  const listing=Array.from(groups,([key,items],i)=>{
    const isDomain=mode==='domains';
    const name=isDomain?unit(items[0][0]).caption.split(' · ')[0]:D.toc[key-1].name;
    const count=mode==='processes'?items.length/3+' 个过程':items.length+(isDomain?' 项目标':' 张图表');
    if(isDomain)items.sort((a,b)=>a[1][0].localeCompare(b[1][0]));
    if(kind==='figure')items.sort((a,b)=>a[1][0].localeCompare(b[1][0],'en',{numeric:true}));
    return '<details class="card chapter shotGroup"'+(!i?' open':'')+'><summary><span class="eyebrow">'+(isDomain?esc(key):section(key))+'</span><b>'+esc(name)+'</b><span class="micro">'+count+'</span>'+icon('chevron-down')+'</summary><div class="chapterBody">'+
      join(items,([c,p])=>shotAnchor(c,p))+'</div></details>'
  });
  return '<div class="stack chapters">'+listing.join('')+'</div>'
}
function book(at,pg,mode='book'){
  const outline=mode==='syllabus';
  const helper={
    book:'按章、节或正文页码找到讲解。点击小节从对应时间开始看。',
    syllabus:'按 2023 版考试大纲查找 271 个知识点。展开条目，选择相应的小节。',
    processes:'把 49 个过程拆成输入、工具与技术、输出三列。点击清单直接看解说，再到随课讲义逐项核对。',
    domains:'按八个绩效域查看 39 项预期目标。先暂停估算，再看小约如何核对指标、证据和改进措施。',
    glossary:'按章查 537 条术语。输入中文名或缩写，还能找到相关页的三步动画和回想题。',
    atlas:'按章节查找 339 组图表解读。点击标题看对应动画，在随课讲义里核对图意和常见误读。'
  };
  const sectionBox=g=>'<details class="card chapter" id="chapter-'+g.n+'"'+(at===g.n?' open':'')+'><summary>'+
    '<span class="eyebrow">'+section(g.n)+'</span><b>'+esc(g.name)+'</b><span class="micro">'+g.units.length+' 节</span>'+icon('chevron-down')+'</summary><div class="chapterBody">'+join(g.units,c=>unitAnchor(c))+chapterChecks.chapter(g.n)+'</div></details>';
  const syllabus=outline&&'<div class="stack syllabus">'+join(D.syllabus,([scope,name,codes])=>'<details class="card"><summary><span class="micro">'+esc(scope)+'</span><b>'+esc(name)+'</b>'+icon('chevron-down')+'</summary>'+join(codes,c=>unitAnchor(c,true))+'</details>')+'</div>';
  main.innerHTML=heading('教材索引',helper[mode])+
    '<div class="line bookBar"><nav class="seg indexNav" aria-label="索引类型">'+join(libraryModes,([key,title])=>'<a '+(mode===key?'aria-current="page"':'')+' href="#'+key+'">'+title+'</a>')+'</nav>'+
    '<form class="line" id="pages"><label for="pageN">教材页码</label><input id="pageN" type="number" inputmode="numeric" min="1" max="730" required placeholder="1—730" value="'+(pg||'')+'"><button class="btn primary sm">查找</button></form>'+
    '<button class="btn" data-do="find">'+icon('search')+'搜全文</button></div>'+
    (mode==='book'?'<div class="line clipDirectory">'+href('#concepts','189 段概念辨析')+href('#cases','191 段再问一步')+href('#pages','788 段按页推演')+href('#pages/cards','合书回想')+href('#zoom',window.RouteCloseups.length+' 段细看')+href('#details','487 段分步精讲')+href('#relay','49 个过程贯通练习')+href('#lab','75 题动手推演')+href('#exercises','238 项章末解题')+'</div>':'')+
    (mode==='processes'?relay.entry():'')+
    (pg?'<section class="card pageQuery pad">'+pageQuery(pg)+chapterChecks.page(pg)+'</section>':'')+
    (mode==='glossary'?lexicon():outline?syllabus:mode==='book'?'<div class="stack chapters">'+join(D.toc,sectionBox)+'</div>':gallery(mode));
  $('#pages').onsubmit=e=>{e.preventDefault();location.hash='book/'+Number($('#pageN').value)};
  if(mode==='glossary'){$('#termQuery').oninput=fillTerms;fillTerms()}
  if(at)$('#chapter-'+at)?.scrollIntoView({block:'start'});
}
const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const terms=window.RouteGlossary||[],termMap=new Map(),foldCache=new Map();
for(const row of terms){
  if(!termMap.has(row.c))termMap.set(row.c,[]);
  termMap.get(row.c).push(row)
}
const searchText=s=>{
  if(foldCache.has(s))return foldCache.get(s);
  const value=norm(s).replace(/[—−–﹣]/g,'-').replace(/[÷]/g,'/').replace(/[×]/g,'*');
  foldCache.set(s,value);return value
};
// 精学只接收播放器结束事件。旧的配套短片目录仍管理独立的观看记录和连播设置。
const guidedSeries={...sequence,mount(el,url){
  const finish=sequence.mount(el,url);
  return ()=>{finish();if(el.isConnected)mastery.ended(url)}
}};
const clipOpts={sequence:guidedSeries,onClipEnd:url=>mastery.ended(url),main,icon,btn,esc,join,href,clock,pad,stages:S,films:F,searchText};
const pageStudy=RoutePageStudy.init({...clipOpts,book:()=>user,save,toc:D.toc,open:openClip});
const mastery=RouteMastery.init({main,book:()=>user,save,icon,btn,esc,join,href,heading,bar,clock,pad,time,note:pageStudy.note,playClip});
const detailStudy=RouteExplain.init({...clipOpts,book:()=>user,save,toc:D.toc,open:openClip});
const lab=RouteLabPlayer.init({...clipOpts,book:()=>user,save,index:D,label,heading});
const chapterChecks=RouteChapterChecks.init({...clipOpts,book:()=>user,save,toc:D.toc,open:openClip});
const relay=RouteRelay.init({...clipOpts,book:()=>user,save});
const logbook=RouteLogbook.init({...clipOpts,units:U});
const overview=RouteOverview.init({...clipOpts,progress:id=>progress(filmOf(id))});
const fieldwork=RouteFieldwork.init({...clipOpts,book:()=>user,save,index:D});
const lens=RouteLens.init({...clipOpts,rows:window.RouteConcepts,terms});
const cases=RouteLens.init({...clipOpts,rows:window.RouteCases,cases:true});
function termsFor(c){
  const rows=termMap.get(c)||[];
  if(!rows.length)return '';
  return chunk('术语辨析 · '+rows.length+' 条',join(rows,g=>'<section class="term" data-term="'+g.id+'">'+
    '<h4>'+esc(g.name)+'　'+esc(g.title)+'</h4>'+para(g.body)+
    (g.also?'<p class="micro">相关词　'+esc(g.also)+'</p>':'')+
    '<div class="line"><button class="link" data-seek="'+g.t+'">'+icon('circle-play',16)+'回看正课 '+clock(g.t)+'</button>'+lens.term(g.id)+'</div></section>'))
}
function lexicon(){
  return '<section id="lexicon"><label for="termQuery">筛选术语</label><input type="search" id="termQuery" placeholder="如 RBS、完工估算、关键路径" maxlength="80" autocomplete="off">'+
    '<span role="status" class="micro" id="termHits"></span>'+href('#concepts','全部概念短片')+'</section><div id="termResults" class="stack chapters"></div>';
}
function fillTerms(){
  const box=$('#termResults'),needle=searchText($('#termQuery').value),rows=new Map();
  let count=0;
  for(const v of terms){
    const u=unit(v.c),n=u.chapter||0;
    let priority=0;
    if(needle){
      const score=termScore(v,needle);
      if(score==null)continue;
      priority=score;
    }
    if(!rows.has(n))rows.set(n,[]);
    rows.get(n).push({v,priority});count++
  }
  const ordered=Array.from(rows.entries()).sort(([a],[b])=>(a||24.5)-(b||24.5));
  const related=pageStudy.glossary(needle);
  $('#termHits').textContent=count+' 条术语'+(related.count?' · '+related.count+' 段推演':'');
  const hasExact=needle&&ordered.some(([,g])=>g.some(row=>row.priority<0));
  const termGroups=join(ordered,([n,g],i)=>{
    const course=n?D.toc[n-1].name:'毕业推演';
    g.sort((a,b)=>a.priority-b.priority||a.v.c.localeCompare(b.v.c,'en',{numeric:true})||a.v.t-b.v.t);
    return '<details class="card chapter termChapter"'+(i===0||needle?' open':'')+'><summary><span class="eyebrow">'+(n?section(n):'综合')+'</span><b>'+esc(course)+'</b><span class="micro">'+g.length+' 条</span>'+icon('chevron-down')+'</summary>'+
    '<div class="chapterBody">'+join(g,({v})=>{
      const u=unit(v.c);
      return '<div class="termChoice"><a class="termRow" href="#term/'+v.id+'"><b>'+esc(v.name)+'</b><span>'+esc(v.title)+'</span><span class="stamp">第 '+u.film+' 集 '+clock(v.t)+icon('chevron-right',15)+'</span></a>'+lens.term(v.id,true)+'</div>'
    })+'</div></details>'
  });
  box.innerHTML=(hasExact?termGroups+related.html:related.html+termGroups)||empty('没有匹配的术语','可缩短关键词，或搜索整套课的字幕和讲义。','<button class="btn soft" data-do="find">搜全文</button>')
}
function termScore(g,needle){
  if(searchText(g.name)===needle||searchText(g.title)===needle||g.name.split(/\s+\/\s+/).some(t=>searchText(t)===needle))return -4;
  if(g.also.split(/\s+/).some(s=>searchText(s)===needle))return -2;
  if(searchText(g.name).includes(needle)||searchText(g.title).includes(needle))return 2;
  if(searchText(g.also).includes(needle))return 6;
  return searchText(g.body).includes(needle)?12:null
}
function readingTarget(focus){
  const lesson=all('details.lesson').find(el=>el.dataset.note===focus.c);
  if(!lesson)return null;
  if(focus.id)return $('[data-term="'+focus.id+'"]',lesson);
  if(focus.step!==undefined){
    const link=all('.deepPoint',lesson)[focus.step];
    return link?.previousElementSibling||link||$('summary',lesson)
  }
  const candidates=all('.copy :is(p,h4,li,b,dt,dd,summary,span)',lesson).filter(el=>!el.closest('.term'));
  const check=searchText(focus.text);
  const el=candidates.find(t=>searchText(t.textContent)===check)||candidates.find(t=>searchText(t.textContent).includes(check));
  if(el)return el;
  // 部分表格把源数据拆成数值与单位，完整检索上下文在同节内提示。
  const note=document.createElement('p');note.textContent=focus.text;
  $('.copy',lesson).prepend(note);return note
}

const fit=(s,src)=>{
  const p=searchText(s).indexOf(src);
  if(s.length<90)return s;
  const start=Math.max(0,p-30);
  return (start?'…':'')+s.slice(start,Math.max(start+88,p+src.length+12))+(start+88<s.length?'…':'')
};
function marked(s,q){
  const t=fit(String(s||''),norm(q)),i=t.toLowerCase().indexOf(q.toLowerCase());
  return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))
}
function searchRows(){
  const q=$('input',dialog).value.trim(),needle=searchText(q),box=$('.results',dialog);
  lastSearch=q;
  if(!q){
    box.innerHTML='<div class="pad"><h3>从常用知识点开始</h3><div class="line suggest">'+join(['关键路径','挣值','项目章程','变更控制','RBS','事业环境因素','CPM','信息安全'],k=>'<button class="btn sm" data-search="'+k+'">'+k+'</button>')+'</div><p class="muted">试试页码、小节编号、公式或缩写。也可查阅<a class="link" href="#glossary">术语辨析</a>。</p></div>';return
  }
  const picks=[],sets=new Set();
  for(const f of F)if(norm(f.title+' '+f.question+' '+f.labels.join(' ')+' 第'+f.id+'集').includes(needle)){
    picks.push([5,f.id,'第 '+f.id+' 集',f.title+' · '+f.question,'#film/'+f.id+'/0',0])
  }
  if(/^\d+$/.test(needle)&&D.byPage[+needle])for(const [c,t] of D.byPage[+needle]){
    const u=unit(c);picks.push([2,u.film,'教材第 '+Number(needle)+' 页',t,'#page/'+Number(needle)+'/'+c,u.at])
  }
  for(const g of terms){
    const score=termScore(g,needle);
    if(score==null)continue;
    const u=unit(g.c);
    picks.push([score,u.film,'术语辨析 · '+g.name+'　'+g.title,g.body,'#term/'+g.id,g.t])
  }
  if(window.RouteReadIndex)for(const [c,lines]of window.RouteReadIndex){
    const i=lines.findIndex(s=>searchText(s).includes(needle));
    if(i<0)continue;
    const u=unit(c);
    picks.push([11,u.film,label(c)+' · 讲义',lines[i],'#read/'+c+'/'+i,u.at])
  }
  if(window.RouteSearch)for(const [c,t,line,role] of window.RouteSearch){
    const byKey=/^[ft]\d+-\d+$/.test(role)&&norm(panelLabel(role))===needle;
    if(!byKey&&!searchText(line).includes(needle))continue;
    const u=unit(c),z=u.film+'@'+Math.floor(t/.8);
    if(sets.has(z))continue;
    sets.add(z);
    let score=byKey?-1:role==='sub'?10:role==='step'?8:role?7:3;
    if(!role&&norm(c)===needle)score=0;
    else if(!role&&norm(label(c)).includes(needle))score=1;
    picks.push([score,u.film,label(c)+(role==='sub'?' · 字幕':''),line,'#film/'+u.film+'/'+t,t])
  }
  lens.search(needle,picks);cases.search(needle,picks);relay.search(needle,picks);fieldwork.search(needle,picks);overview.search(needle,picks);logbook.search(needle,picks);pageStudy.search(needle,picks);detailStudy.search(needle,picks);lab.search(needle,picks);chapterChecks.search(needle,picks);
  picks.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[5]-b[5]);
  const rows=join(picks.slice(0,80),([_,id,title,line,where,t])=>'<a class="result" href="'+esc(where)+'"><span class="micro">第 '+id+' 集 · <time>'+clock(t)+'</time>　'+marked(title,q)+'</span><span>'+marked(line,q)+'</span></a>');
  box.innerHTML='<div class="searchStat micro" role="status">'+(window.RouteSearch?(picks.length?'找到 '+picks.length+' 处'+(picks.length>80?'，先显示相关度最高的 80 处':''):'没有匹配片段，试试更短的关键词。'):'正在载入全文索引…')+'</div>'+rows;
  box.scrollTop=0
}
function search(){
  if(dialog.open||remedy.isOpen()||current?.inFilm?.isOpen()||$('.stillDialog[open]'))return;
  lens.pause();cases.pause();relay.pause();fieldwork.pause();overview.pause();pageStudy.pause();detailStudy.pause();lab.pause();chapterChecks.pause();variant?.pause();if(player?.isPlaying())player.pause();
  dialog.innerHTML='<div class="searchField">'+icon('search',23)+'<input type="search" name="q" maxlength="100" autocomplete="off" placeholder="搜术语、讲义、小节或字幕" aria-label="搜索" value="'+esc(lastSearch)+'"><button data-do="close" aria-label="关闭搜索">'+icon('x',23)+'</button></div><div class="results"></div>';
  dialog.showModal();const input=$('input',dialog);input.focus();input.select();
  input.oninput=searchRows;
  input.onkeydown=e=>{if(e.key==='ArrowDown'){$('.result',dialog)?.focus();e.preventDefault()}if(e.key==='Enter'&&!e.isComposing)$('.result',dialog)?.click()};
  searchRows();
  if(!window.RouteSearch||!window.RouteReadIndex)Promise.allSettled([fetchScript('search'),fetchScript('read-index')]).then(results=>{
    if(!dialog.open)return;
    searchRows();
    if(results.some(r=>r.status==='rejected'))$('.searchStat',dialog)?.append(' 部分索引暂时无法读取。')
  })
}
function thumbNote(m,i){
  return '<section class="markRow" data-m="'+i+'"><div class="pair"><a class="link" href="#film/'+m.id+'/'+m.at+'">'+icon('bookmark-check',17)+'第 '+m.id+' 集 · '+clock(m.at)+'　'+esc(filmOf(m.id).title)+'</a>'+
    '<button class="del" data-remove="'+i+'" aria-label="移除这条标记" title="移除这条标记">'+icon('trash-2',17)+'</button></div><p class="muted">'+esc(m.cue)+'</p>'+
    '<textarea rows="2" maxlength="600" aria-label="标记笔记" placeholder="写下你的理解，自动保存在本机" data-memo="'+i+'">'+esc(m.note)+'</textarea></section>'
}
function markers(id){
  const m=user.marks.map((a,i)=>[a,i]).filter(([a])=>!id||a.id===id);
  return m.length?'<div class="markList">'+join(m,([a,i])=>thumbNote(a,i))+'</div>':empty('还没有时间标记','播放时按书签按钮或 B 键，记下想回看的位置。',id?'':btn(address(focusFilm()),'去看片','circle-play','soft'))
}
function addMark(t,cue){
  const id=current.f.id;
  if(user.marks.some(m=>m.id===id&&Math.abs(m.at-t)<.5)){toast('这里已经有标记了');return}
  const u=current.film.nodes.findLast(n=>n.at<=t)||current.film.nodes[0];
  user.marks.unshift({id,at:+t.toFixed(2),cue:current.film.subs[cue]?.[2]||u.title,note:''});save();updateMarks();
  toast('已添加时间标记，可在“笔记”中补充内容')
}
function updateMarks(){
  if($('#markerList'))$('#markerList').innerHTML=markers(current?.f.id);
  if($('#markCount'))$('#markCount').textContent=user.marks.filter(m=>!current||m.id===current.f.id).length||'';
}
function explain(q,a,score){
  return '<details class="sub"><summary><b>'+esc(q)+'</b>'+icon('chevron-down',17)+'</summary><div class="inner"><p>'+esc(a)+'</p>'+(score?'<p class="tip">'+esc(score)+'</p>':'')+'</div></details>'
}
function chunk(title,body,open=false){
  return '<details class="sub"'+(open?' open':'')+'><summary><b>'+esc(title)+'</b>'+icon('chevron-down',17)+'</summary><div class="inner">'+body+'</div></details>'
}
function para(s,cls=''){return s?'<p class="'+cls+'">'+esc(s)+'</p>':''}
function table(rows){return '<dl class="matrix">'+join(rows,([k,...rest])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(rest.join(' · '))+'</dd></div>')+'</dl>'}
function figure(g){
  return chunk(g.name+'　'+g.title,table(g.items.map(t=>t.split('=')))+para(g.analysis)+explain(g.ask,g.answer)+para(g.trap,'tip'))
}
function example(g){
  return chunk(g.topic+' · '+g.example,para(g.title,'eyebrow')+para(g.limit)+table(g.given.map(([k,unit,n])=>[k,n+' '+unit]))+para(g.q)+chunk('展开推导',join(g.steps,t=>para(t))+table(g.result)+para(g.explain)+para(g.verdict,'keyline')+para(g.check)+para(g.next,'tip')))
}

const remedy=RouteRemedy.init({dialog:$('#remedy'),icon,join,clock,esc,
  before:()=>{variant?.pause();if(player?.isPlaying())player.pause()},
  related:code=>{
    const [base,rows]=({m:['concept',window.RouteConcepts],c:['case',window.RouteCases],p:['study',window.RoutePages]})[code[0]]||[];
    const item=rows?.[+code.slice(1)-1];
    return item&&{title:item.film.title,href:'#'+base+'/'+(code[0]==='p'?item.page+'/'+item.code:item.key)}
  },
  retry:key=>{
    if(!current){location.hash=jumpQuiz(key);return}
    if(key.startsWith('v/')){
      const redo=$('#changeQuestion [data-retry-variant]');
      if(redo){redo.click();$('#changeQuestion').scrollIntoView({block:'center'});return}
    }else{
      const redo=all('[data-redo]').find(b=>b.dataset.redo===key);
      if(redo){
        redo.click();
        const section=all('[data-quiz]').find(el=>el.dataset.quiz===key);
        section?.scrollIntoView({block:'center'});section?.querySelector('[data-answer]')?.focus({preventScroll:true});
        return
      }
    }
    location.hash=jumpQuiz(key)
  }
});
function choices(q,a,attr){
  const options=join(q.options,(o,i)=>{
    const status=a?(i===q.answer?' good':i===a.pick?' wrong':''):'';
    const glyph=status?icon(i===q.answer?'check':'x'):'';
    return '<button type="button" '+attr+'="'+i+'" class="choice'+status+'"'+(a?' disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span><b>'+esc(o)+'</b>'+glyph+'</button>'
  });
  return '<div class="choices">'+options+'</div>'
}
function singleQuiz(key,q){
  quizList.set(key,q);
  const a=retrying.has(key)?null:user.answers[key],u=unit(q.key),f=filmOf(u.film);
  const conclusion=a?'<div class="explain '+(a.correct?'right':'miss')+'" role="status"><b>'+(a.correct?'答对了':'再想一下，答案是 '+String.fromCharCode(65+q.answer))+'</b>'+para(q.why)+'</div>'+remedy.entry(key,q,a.pick)+'<div class="line">'+
    '<button class="link" data-redo="'+esc(key)+'">'+icon('rotate-ccw',15)+'再答一次</button>'+
    (key[0]==='u'?href('#review/'+f.stage,'本阶段复习清单'):'')+
    (current?.f.id===u.film?'<button data-seek="'+u.at+'" class="link">'+icon('circle-play')+'回看 '+clock(u.at)+'</button>':href('#unit/'+q.key,'回到第 '+f.id+' 集'))+'</div>':'';
  return '<section class="quiz" data-quiz="'+esc(key)+'"><h3>'+esc(q.question)+'</h3>'+choices(q,a,'data-answer')+conclusion+'</section>'
}
function blockQuiz(key,node,i){
  const q=quizList.get(key);if(!q)return;
  if(i===-1)retrying.add(key);
  else if((!user.answers[key]||retrying.has(key))&&i>=0&&i<q.options.length){
    user.answers[key]={pick:i,correct:i===q.answer};retrying.delete(key);save()
  }
  node.outerHTML=singleQuiz(key,q);
  if(key.startsWith('u/'))current?.inFilm?.refresh();
  if(current&&(key==='e/'+current.f.id||mastery.active()))showDone();
}
function reader(u,pg){
  const refs=u.refs||[],page=u.from===u.to?u.from:u.from+'—'+u.to;
  const refsList=join(refs,([p,name,q,a,w])=>'<section class="ref" data-pg="'+p+'"><h4>第 '+p+' 页 · '+esc(name)+'</h4>'+para(q)+pageStudy.point(p,u.code)+chunk('想一想，再核对',para(a)+para(w,'tip'),+pg===p)+pageStudy.note(p,u.code)+'</section>');
  const practice=join(u.tasks,([q,a,x])=>explain(q,a,x));
  let body=para(u.summary,'keyline')+para(u.teach)+termsFor(u.code)+cases.unit(u.code)+relay.unit(u.code);
  if(u.lead)body+=para(u.lead,'tip');
  if(u.items?.length)body+='<h4>逐项核对'+(u.sourceTable?' · 表 '+esc(u.sourceTable):'')+'</h4><ol class="numbered">'+join(u.items,t=>'<li>'+esc(t)+'</li>')+'</ol>';
  if(u.targets?.length)body+=table(u.targets);
  body+=join(u.detail,(p,i)=>para(p)+detailStudy.paragraph(u.code,i))+para(u.example,'example')+para(u.trap,'tip');
  if(u.ask)body+=explain(u.ask,u.answer);
  if(u.more?.length)body+=join(u.more,([q,a])=>explain(q,a));
  if(u.story||practice)body+=para(u.story,'example')+practice;
  if(u.bookTasks?.length)body+=chapterChecks.chapter(u.chapter)+chunk('教材练习核对 · '+u.bookTasks.length+' 项',join(u.bookTasks,([q,a],j)=>
    '<div class="exerciseUnit">'+explain(q,a)+chapterChecks.point(u.chapter,j+1)+'</div>'));
  if(u.ethics)body+=chunk(u.ethics.title,para(u.ethics.story)+join(u.ethics.tasks,([q,a,x])=>explain(q,a,x)));
  if(u.mail)body+='<h4>验收邮件与回信示例</h4>'+table(u.mail);
  if(u.reading)body+='<h4>对照英文原句</h4>'+table(u.reading);
  if(u.lexicon)body+=chunk('术语与用法 · '+u.lexicon.length+' 条',table(u.lexicon.map(([g,en,cn,t])=>[en,cn,t])));
  if(u.figures?.length)body+='<h4>读图与读表</h4>'+join(u.figures,figure);
  if(u.goals?.length)body+='<h4>用数据验证绩效</h4>'+join(u.goals,example);
  if(refs.length)body+=chunk('按页复习 · '+refs.length+' 题',refsList,!!pg&&refs.some(w=>w[0]===+pg));
  if(u.terms?.length)body+=chunk('关联考试大纲',table(u.terms));
  if(u.test)body+=chunk('随堂题',singleQuiz('u/'+u.code,u.test));
  const links='<div class="line"><button class="btn sm soft" data-seek="'+u.at+'">'+icon('circle-play',16)+'回看 '+clock(u.at)+'</button>'+
    (u.chapter?btn('#chapter/'+u.chapter,'查同章内容','book-open','sm')+openLink(external.chapters+'#learn/'+encodeURIComponent(u.code),'逐章讲义'):'')+'</div>';
  return '<details class="card lesson" data-note="'+esc(u.code)+'"><summary><b>'+esc(label(u.code))+'</b><span class="micro">'+(u.chapter<=24&&u.from?'第 '+esc(page)+' 页':'')+'</span>'+icon('chevron-down')+'</summary><div class="copy">'+links+body+'</div></details>'
}
function goBtn(v,kind='cue',label=null){
  return '<button class="'+kind+'" data-seek="'+v[0]+'"><time>'+clock(v[0])+'</time><span>'+esc(label||v[2])+'</span></button>'
}
function clipList(film){
  return join(film.nodes,(n,i)=>{
    const u=unit(n.code),ch=u.chapter>24?'补充':u.chapter?section(u.chapter):'实战';
    return '<div class="part" data-part="'+i+'"><button class="clip" data-seek="'+n.at+'"><span class="dot">'+pad(i+1)+'</span><span><b>'+esc(n.title)+'</b><span class="micro">'+(u.chapter>24?'大纲补充':u.chapter?esc(n.code)+' · '+esc(u.caption):ch+' · 项目现场')+'</span></span><time>'+clock(n.at)+'</time></button>'+
      (n.panels.length?'<div class="extraParts">'+join(n.panels,p=>goBtn([p.at,p.end,p.title],'cue',p.title))+'</div>':'')+'</div>'
  })+'<button class="clip endclip" data-seek="'+film.summary.at+'"><span class="dot">'+icon('flag',15)+'</span><span><b>本集回看</b><span class="micro">'+esc(film.summary.takeaway)+'</span></span><time>'+clock(film.summary.at)+'</time></button>'
}
function showDone(){
  const f=current.f,d=finished(f),b=$('[data-do="done"]');
  b.innerHTML=icon(d?'circle-check':'check',17)+(d?'已学完':'标记学完');b.setAttribute('aria-pressed',String(d));b.classList.toggle('passed',d);
  const a=user.answers['e/'+f.id],changed=user.answers['v/'+f.id];
  const score=(a?.correct?1:0)+(changed?.correct?1:0);
  $('.quizState').innerHTML=a||changed?'<span class="micro">'+score+'/2</span>':'';
  const nav=$('#afterAnswers'),step=episodeAction(f);
  const [url,action,glyph]=step;
  const link='<a class="btn sm primary" data-next-action href="'+esc(url)+'">'+icon(glyph,17)+esc(action)+'</a>';
  nav.innerHTML='<div class="pair">'+href('#review/'+f.stage,'本阶段清单')+href('#learn','按顺序学')+link+'</div>';
  const end=$('#movie [data-v="test"]');
  if(end){end.innerHTML=icon(glyph,17)+esc(action);end.dataset.go=url}
}
function togglePanel(k,seek=false){
  if(k!=='test')variant?.pause();
  const nav=$('#reading');
  for(const t of all('[data-tab]',nav))t.setAttribute('aria-pressed',String(t.dataset.tab===k));
  for(const t of all('[data-pane]',nav))t.hidden=t.dataset.pane!==k;
  current.tab=k;
  if(k==='transcript'&&current.activeCue>=0)follow(current.cues[current.activeCue],$('#transcript'),true);
  if(k==='notes'){
    const code=current.film.nodes[Math.max(0,current.activeNode)]?.code;
    const r=all('details.lesson',nav).find(n=>n.dataset.note===code);
    if(r)r.open=true
  }
  if(seek)nav.scrollIntoView({behavior:'instant',block:'start'})
}
function follow(el,parent,force=false){
  if(!el||!parent||parent.offsetHeight===0)return;
  const pt=parent.getBoundingClientRect(),et=el.getBoundingClientRect();
  if(force||et.top<pt.top||et.bottom>pt.bottom-22)parent.scrollTop+=et.top-pt.top-parent.clientHeight*.32;
}
function rememberPosition(pos,force=false,go=false){
  const c=current;if(!c||!Number.isFinite(pos))return;
  const now=Date.now();
  if(!go&&!c.touched)return;
  if(!force&&now-c.lastSave<3000)return;
  const f=c.f,p=progress(f);p.pos=Math.min(f.duration,Math.max(0,+pos.toFixed(3)));p.when=now;user.last=f.id;user.progress[f.id]=p;save();c.lastSave=now
}
function tick(t,cc,playing,force){
  const c=current;if(!c)return;
  if(playing){c.touched=true;variant?.pause()}
  if(playing||force)rememberPosition(t,force,playing);
  c.logbook?.(t);
  const scene=c.film.nodes.findLastIndex(n=>n.at<=t),last=t>=c.film.summary.at;
  const active=last?c.film.nodes.length:Math.max(0,scene);
  if(active!==c.activeNode){
    c.parts[c.activeNode]?.classList.remove('selected');c.parts[active]?.classList.add('selected');c.activeNode=active;
    if(active!==0||c.tracked)follow(c.parts[active],$('#clipList'),true);
    $('#now').textContent=last?'本集回看':c.film.nodes[active].title;c.tracked=true
  }
  if(cc!==c.activeCue){
    c.cues[c.activeCue]?.classList.remove('selected');c.cues[cc]?.classList.add('selected');c.activeCue=cc;
    if(c.tab==='transcript'&&(force||c.follow))follow(c.cues[cc],$('#transcript'),force)
  }
  const part=c.film.nodes[active],panel=part?.panels.find(p=>p.at<=t&&p.end>t);
  if(panel!==c.panel){
    c.panel=panel;c.highlight?.classList.remove('selected');
    c.highlight=panel?$('.extraParts [data-seek="'+panel.at+'"]'):null;c.highlight?.classList.add('selected');
    if(c.highlight)follow(c.highlight,$('#clipList'))
  }
}
function finish(){
  const f=current.f;current.touched=true;
  rememberPosition(f.duration,true,true);progress(f).done=true;save();showDone();
  if(!mastery.active()&&user.prefs.auto&&+f.id<story.length){
    autoTarget=next(f.id).id;location.hash=address(next(f.id))+'/0'
  }else if(current.tab==='test'||current.tab==='transcript')togglePanel('test')
}
function movements(f){
  const a=prev(f.id),b=next(f.id);
  return '<div class="line switch">'+
    (a?btn(address(a),'上一集','skip-back','sm'):'')+
    '<button class="btn sm" data-do="done" aria-pressed="false"></button>'+
    (b?btn(address(b),f.id==='75'?'大纲补充':'下一集','skip-forward','sm primary'):btn('#mine','学习记录','notebook-pen','sm primary'))+'</div>'
}
function lessonView(f,film,notes,at,go,pg,quizFocus,variantFocus=false,readingFocus=null){
  const stage=S[f.stage-1],n=next(f.id),p=progress(f);
  const start=Number.isFinite(at)?at:p.done||p.pos>film.duration-1.2?0:p.pos;
  const c=current={f,film,notes,lastSave:0,touched:false,activeCue:-1,activeNode:-1,tab:'test',follow:true};
  const tabs=[['test','本集一问','circle-help','<span class="quizState"></span>'],['notes','随课讲义','book-open'],['transcript','字幕','captions'],['marks','笔记','bookmark','<span id="markCount"></span>']];
  const trail='<nav class="line crumbs" aria-label="位置"><a href="#route">学习路线</a>'+icon('chevron-right',15)+'<a href="#stage/'+f.stage+'">'+esc(stage.name)+'</a>'+icon('chevron-right',15)+'<span>第 '+f.id+' 集</span></nav>';
  const workspace='<div class="studio"><div class="view"><div id="movie"></div><div class="pair controlFoot">'+
    '<div class="line"><span class="signal"></span><span id="now"></span></div>'+movements(f)+'</div>'+logbook.lesson(f.id)+'</div>'+
    '<aside class="card contents"><div class="boxhead"><h2>'+icon('list-video',20)+'本集路线</h2><span class="micro">'+clock(f.duration)+'</span></div>'+
    '<div class="clipList" id="clipList">'+clipList(film)+'</div>'+sequence.entry(f.id)+
    '<div class="autobar"><label><input type="checkbox" name="auto" '+(user.prefs.auto?'checked':'')+'>连续播放主线</label><a href="#stage/'+f.stage+'" class="link">返回本阶段'+'</a></div></aside></div>';
  const reading='<section id="reading"><nav class="tabbar" aria-label="学习资料">'+join(tabs,([k,l,g,extra])=>'<button data-tab="'+k+'" aria-pressed="'+(k==='test')+'">'+icon(g,17)+l+(extra||'')+'</button>')+'</nav>'+
    '<div data-pane="test" class="card pad test"><p class="eyebrow">'+icon('lightbulb',18)+'用一个决定检验本集所学</p>'+singleQuiz('e/'+f.id,f.exam)+'<div id="changeQuestion"></div><div class="reviewTo" id="afterAnswers"></div></div>'+
    '<div data-pane="notes" hidden class="stack">'+join(notes,u=>reader(u,pg))+'</div>'+
    '<section data-pane="transcript" class="card transcript" hidden><div class="boxhead"><p class="muted">点击任意一句，从这里播放。</p><label><input type="checkbox" name="follow" checked>自动跟随</label></div>'+
    '<div id="transcript">'+join(film.subs,v=>goBtn(v))+'</div></section>'+
    '<div data-pane="marks" hidden><div class="boxhead"><p class="muted">标记和笔记保存在此浏览器。</p><button class="btn sm" data-do="here">'+icon('bookmark',16)+'标记当前位置</button></div><div id="markerList">'+markers(f.id)+'</div></div></section>';
  const after='<aside class="after"><div class="card pad"><h3>带走一句话</h3><p>'+esc(f.takeaway)+'</p>'+overview.lesson(f)+'</div>'+(f.id==='75'?fieldwork.entry():'')+lab.lesson(f)+relay.lesson(f)+lens.lesson(f)+cases.lesson(f)+pageStudy.lesson(f)+detailStudy.lesson(f)+chapterChecks.lesson(f)+
    (n?.stage!==f.stage?desk.pill(f.stage,true):'')+
    (n?'<p class="eyebrow">'+(f.id==='75'?'大纲补充':'接下来')+'</p><div class="list card">'+episode(n)+'</div>':btn('#mine','回顾学习记录','trophy','primary'))+'</aside>';
  main.innerHTML=trail+'<div class="filmTitle"><h1><span class="num">'+f.id+'</span>'+esc(f.title)+'</h1><p class="muted">'+esc(f.question)+'</p></div>'+
    workspace+'<div class="under">'+reading+after+'</div>';
  c.cues=all('#transcript .cue');c.parts=all('#clipList>.part,#clipList>.endclip');updateMarks();
  c.logbook=logbook.mount(f.id);
  c.inFilm=RouteInFilm.build({film,notes,esc,icon,join,clock,choices,
    enabled:()=>user.prefs.pauseQuiz===true,setEnabled:on=>setPref('pauseQuiz',on),
    answer:key=>user.answers[key],
    pick:(key,i)=>{
      const box=$('#reading [data-quiz="'+key+'"]'),q=quizList.get(key);
      if(current!==c||!box||!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;
      retrying.add(key);blockQuiz(key,box,i);
      return user.answers[key]
    }
  });
  player=RoutePlayer.build({film,box:$('#movie'),prefs:user.prefs,icon,inFilm:c.inFilm,onTick:tick,onFinish:finish,onPref:setPref,onMarker:addMark,initial:start,auto:go});
  showDone();
  const extra=document.createElement('a'),clips=sequence.report(f.id);
  extra.className='clipEnd';extra.setAttribute('href',clips.url);
  extra.textContent=(clips.done===clips.size?'重看':'看')+'配套短片 · '+clips.size+' 段';
  $('#movie .endPanel').append(extra);
  const q=window.RouteTransfer[f.id],vk='v/'+f.id;
  variant=RouteVariant.attach($('#changeQuestion'),{q,icon,pick:user.answers[vk]?.pick,retry:variantFocus,correction:pick=>remedy.entry(vk,q,pick),
    onPick:pick=>{user.answers[vk]={pick,correct:pick===q.answer};save();showDone()},
    onBack:()=>{player.seek(unit(q.key).at,true);$('#movie').scrollIntoView({block:'start'})},
    onPlay:()=>{if(player?.isPlaying())player.pause()}
  });
  if(variantFocus)$('#changeQuestion').scrollIntoView({block:'start'});
  if(pg||quizFocus||readingFocus){
    togglePanel('notes');
    const lesson=film.nodes.find(n=>n.at===start);
    const ref=pg&&lesson?all('details.lesson').find(r=>r.dataset.note===lesson.code)?.querySelector('[data-pg="'+pg+'"]'):null;
    const q=all('[data-quiz]').find(r=>r.dataset.quiz===quizFocus);
    const target=readingFocus?readingTarget(readingFocus):ref||q;
    if(target){for(let el=target.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
      target.classList.add('spot');target.scrollIntoView({block:'center'})}
  }
  if(!pg&&!quizFocus&&!variantFocus&&!readingFocus&&window.innerHeight<690&&window.innerWidth>880)$('#movie').scrollIntoView({block:'start'});
}

// 观看、两道情境判断与写作分开记。随堂题供加练，选修单独列出。
const quizState=k=>user.answers[k]?.correct?'已答对':user.answers[k]?'待订正':'未作答';
const jumpQuiz=k=>({e:'#test/',v:'#change/',u:'#check/'})[k[0]]+k.slice(2);
function learning(f){
  const core=['e/'+f.id,'v/'+f.id],extra=f.codes.filter(c=>unit(c).quiz).map(c=>'u/'+c);
  const countRight=keys=>keys.filter(k=>user.answers[k]?.correct).length;
  const known=countRight(core),passed=countRight(extra),watched=finished(f);
  const nextQuestion=core.find(k=>!user.answers[k]?.correct);
  return {f,core,extra,known,passed,watched,nextQuestion,ready:watched&&known===2}
}
function sheet(n){
  const group=inStage(n).map(learning);
  const watched=group.filter(r=>r.watched).length;
  const written=n<=10?RouteNotebook.completed(n,user.work):null;
  const sum=key=>group.reduce((a,row)=>a+row[key],0);
  const goal=group.find(r=>!r.ready);
  let step;
  if(goal){
    const {f,watched,nextQuestion}=goal;
    if(!watched)step=[address(f),(touched(f)?'续看':'观看')+'第 '+f.id+' 集','play'];
    else step=[jumpQuiz(nextQuestion),(user.answers[nextQuestion]?'订正':'练习')+'第 '+f.id+' 集 · '+(nextQuestion[0]==='e'?'本集一问':'换个条件'),'circle-help'];
  }else if(written===false)step=['#practice/'+n,'完成阶段实作','clipboard-check'];
  else if(n<10)step=['#stage/'+(n+1),'进入阶段 '+pad(n+1),'arrow-right'];
  else step=['#practice','查看实作手册','notebook-pen'];
  return {group,watched,written,ready:!goal&&written!==false,step,known:sum('known'),passed:sum('passed'),
    available:group.reduce((a,r)=>a+r.extra.length,0)}
}
function suggested(){
  return S.find(s=>s.id<=10&&!sheet(s.id).ready)?.id||10
}
// 顺序学习只看主线。选修、随堂题和短片仍可独立复习，均不改动建议顺序。
function pathState(){
  const steps=S.filter(s=>s.id<=10).map(stage=>({stage,...sheet(stage.id)}));
  const first=steps.find(row=>!row.ready),done=!first;
  const n=first?.stage.id||10,next=first?.step||['#learn','回顾全程','trophy'];
  const [where,copy,glyph]=next;
  const pending=first?.group.find(r=>!r.ready);
  const name=done?'主线已完成':pending?pending.f.title:RoutePractice[n-1].title;
  const sum=fn=>steps.reduce((a,row)=>a+fn(row),0);
  const watched=sum(r=>r.watched),correct=sum(r=>r.known),written=sum(r=>Number(r.written));
  return {steps,done,n,where,copy:where.startsWith('#practice/')?'完成阶段 '+pad(n)+' 实作':copy,
    name,glyph,watched,correct,written}
}
function pathStrip(){
  const p=pathState(),picked=p.watched||p.correct||p.written||user.last||Object.keys(user.answers).length;
  const title=p.done?'主线完成 · 75 集、150 道情境题、10 份实作':picked?
    '阶段 '+pad(p.n)+' · '+p.name:'每集看完做两道题，每阶段完成一份实作';
  const link=p.done?btn('#practice','查看实作手册','notebook-pen','sm soft'):
    picked?btn(p.where,p.copy,p.glyph,'sm primary'):'';
  return '<nav class="learnStrip" aria-label="按顺序学"><div><a href="#learn">'+icon('list-checks',19)+'按顺序学'+icon('chevron-right',15)+'</a>'+
    '<span>'+esc(title)+'</span></div><div>'+href('#mastery','全书精学')+link+'</div></nav>'
}
function pathPage(){
  const {steps,done,n,where,copy,glyph,name,watched,correct,written}=pathState();
  const meter=(t,have,total)=>'<div><span>'+t+'</span><b class="num">'+have+' / '+total+'</b>'+bar(have,total)+'</div>';
  const doneAction=btn('#practice','查看实作手册','notebook-pen','sm primary')+btn('#film/76','选学第 76 集','play','sm');
  main.innerHTML='<nav class="line crumbs" aria-label="位置">'+href('#route','学习路线')+icon('chevron-right',16)+'<span>按顺序学</span></nav>'+
    heading('按顺序学','从第 01 集学到第 75 集。看完一集，答对“本集一问”和“换个条件”，每阶段再完成一份实作。你可以随时跳到其他章节。')+
    '<section class="card reviewOverview learnFocus"><p class="eyebrow">'+(done?'三馆项目 · 主线已完成':'下一步 · 阶段 '+pad(n))+'</p>'+
    '<h2>'+esc(done?'再回到三馆，你会用什么证据判断项目成功？':name)+'</h2>'+
    '<div class="meters">'+meter('主线视频',watched,story.length)+meter('答对情境题',correct,story.length*2)+meter('完成实作',written,steps.length)+'</div>'+
    '<div class="reviewNext"><p>'+(done?'可回顾十份实作，试着独立复盘一次。':'按顺序从最早缺的一步继续。随堂题、短片和第 76 集供选学。')+'</p><div class="line">'+
    (done?doneAction:btn(where,copy,glyph,'primary sm'))+'</div></div></section>'+
    '<a class="deepCall" href="#mastery">'+icon('book-marked',20)+'<span><b>全书精学</b>　想把短片、逐页讲解和章末题一起学完？从已完成处接着走。</span>'+icon('chevron-right',17)+'</a>'+
    '<p class="logIntroLine">'+href('#logbook/'+(steps[n-1].group.find(r=>!r.ready)?.f.id||steps[n-1].group.at(-1).f.id),'三馆项目档案')+'　从本集追到前面的依据和后面的用法，也能核对例题数据。</p>'+
    '<ol class="learnRows">'+join(steps,r=>{
      const s=r.stage,g=r.group,a=g[0].f,b=g.at(-1).f;
      return '<li class="card learnRow'+(r.ready?' complete':!done&&n===s.id?' ongoing':'')+'"'+(!done&&n===s.id?' aria-current="step"':'')+'>'+
        '<span class="num">'+(r.ready?icon('check',18):pad(s.id))+'</span><div class="learnStory"><h2><a href="#stage/'+s.id+'">'+esc(s.name)+'</a></h2>'+
        '<p>第 '+a.id+'–'+b.id+' 集 · '+esc(s.prompt)+overview.link(s.id)+'</p></div><div class="learnNumbers">'+
        '<span>已看 '+r.watched+'/'+g.length+'</span><span>答对 '+r.known+'/'+g.length*2+'</span><span>'+(r.written?'实作已完成':'待做实作')+'</span></div>'+
        '<div class="line">'+(r.ready?btn('#review/'+s.id,'复习本阶段','list-checks','sm'):
          btn(...r.step,'sm soft')+href('#review/'+s.id,'清单'))+'</div></li>'
    })+'</ol><div class="line learnLinks">'+href('#mine/wrong','错题复习')+href('#relay','贯通 49 个过程')+href('#pages','按页推演')+href('#details','分步精讲')+href('#lab','动手推演')+href('#exercises','章末解题')+href('#fieldwork','书车结业推演')+href('#about','学习指南')+'</div>'
}
// 在本集内处理两道题，跨集浏览保留上一集、下一集和回看，不强制重走已学内容。
function episodeAction(f){
  const deep=mastery.forward();
  if(deep)return deep;
  const s=learning(f),key=s.nextQuestion;
  if(!s.watched)return [address(f),(touched(f)?'继续看':'观看')+'第 '+f.id+' 集','play'];
  if(key)return [jumpQuiz(key),(user.answers[key]?'订正':'做')+(key[0]==='e'?'本集一问':'换个条件'),'circle-help'];
  if(f.stage===11)return ['#mine','回到学习记录','notebook-pen'];
  const b=next(f.id),up=b?.stage===f.stage?learning(b):null;
  if(up&&!up.ready){
    return up.watched?[jumpQuiz(up.nextQuestion),'第 '+b.id+' 集 · '+(up.nextQuestion[0]==='e'?'本集一问':'换个条件'),'circle-help']:
      [address(b),'下一集 · '+b.id,'skip-forward']
  }
  const here=sheet(f.stage);
  if(!here.ready)return here.step;
  const p=pathState();
  return p.done?['#learn','回顾全程','trophy']:[p.where,p.copy,p.glyph]
}
function goEpisodeAction(url){
  if(!current)return;
  const f=current.f;
  if(url===address(f)){
    $('#movie').scrollIntoView({block:'start'});
    player?.play();return
  }
  if(url!=='#test/'+f.id&&url!=='#change/'+f.id){location.hash=url;return}
  if(player?.isPlaying())player.pause();
  variant?.pause();togglePanel('test');
  const first=url.startsWith('#test/');
  const retry=first?$('[data-redo="e/'+f.id+'"]'):$('#changeQuestion [data-retry-variant]');
  if(retry)retry.click();
  const block=first?$('[data-quiz="e/'+f.id+'"]'):$('#changeQuestion');
  block.scrollIntoView({block:'center'});
  $('button:not(:disabled)',block)?.focus({preventScroll:true})
}
function pathLink(){
  const deep=mastery.forward();
  if(deep)return btn(...deep,'primary');
  const p=pathState();
  return btn(p.where,p.copy,p.glyph,'primary')
}
function review(n){
  if(!Number.isInteger(n)||n<1||n>S.length)n=suggested();
  const stage=S[n-1],{group,watched,written,ready,step,known,passed,available}=sheet(n);
  const picks=S.map(s=>{
    const plan=sheet(s.id);
    return '<option value="'+s.id+'"'+(s.id===n?' selected':'')+'>'+(s.id===11?'选修':pad(s.id))+'　'+esc(s.name)+(plan.ready?'　✓':'')+'</option>'
  }).join('');
  const jump=(where,label,state,ok,bad=false)=>'<a href="'+esc(where)+'" class="reviewGo'+(ok?' good':bad?' retry':'')+'"><span>'+esc(label)+'</span><span>'+esc(state)+icon(ok?'circle-check':bad?'rotate-ccw':'arrow-right',16)+'</span></a>';
  const quiz=(key,label)=>jump(jumpQuiz(key),label,quizState(key),user.answers[key]?.correct,!!user.answers[key]);
  const metric=(label,have,total)=>'<div><span>'+label+'</span><b class="num">'+have+' / '+total+'</b>'+bar(have,total)+'</div>';
  const row=r=>{
    const f=r.f,last=progress(f),where=r.watched?'已学完':touched(f)?'续看 '+clock(last.pos):'未观看';
    return '<article class="card reviewRow" data-review="'+f.id+'"><div class="reviewLesson"><a class="reviewName" href="'+address(f)+'"><span class="num">'+f.id+'</span><h2>'+esc(f.title)+'</h2></a>'+
       '<p class="muted">'+esc(f.question)+'</p>'+sequence.entry(f.id,true)+'</div><div class="reviewButtons">'+jump(address(f),'正课',where,r.watched)+quiz(r.core[0],'本集一问')+quiz(r.core[1],'换个条件')+'</div>'+
       (r.extra.length?'<details class="supplement"><summary>随堂加练　'+r.passed+' / '+r.extra.length+' 题已答对</summary><div>'+join(r.extra,k=>quiz(k,label(k.slice(2))))+'</div></details>':'')+'</article>'
  };
  main.innerHTML='<nav class="line crumbs" aria-label="位置">'+href('#mine','学习记录')+icon('chevron-right',16)+'<span>复习清单</span></nav>'+
    '<div class="reviewHead"><h1>复习清单</h1><label>选择阶段<select id="reviewStage">'+picks+'</select></label></div>'+
    '<section class="card reviewOverview"><p class="eyebrow">'+(n===11?'选修 · 单独记录':'阶段 '+pad(n))+'　'+esc(stage.name)+'</p><h2>'+esc(stage.prompt)+'</h2>'+
    '<p class="muted">'+esc(stage.goal)+'</p>'+
    '<div class="meters">'+metric('看完视频',watched,group.length)+metric('答对情境题',known,group.length*2)+
    (written===null?'':metric('完成实作',Number(written),1))+(available?metric('随堂加练',passed,available):'')+'</div>'+
    '<div class="reviewNext"><p>'+(ready?(n===11?'选修已完成。':n===10?'这一阶段已完成，可以回顾三馆实作手册。':'本阶段已完成。换个项目试着再做一次决定。'):
      (n===11?'看完视频，答对两道情境题即可。':'看完每集，答对两道情境题，再完成阶段实作。')+'随堂加练按需选做。')+'</p>'+btn(...step,'primary sm')+'</div></section>'+
    '<p class="reviewTip">点下方的“正课”可回到原片，点题目可直接作答。重新提交后，才会更新上一份答案。</p>'+
    (n===8?relay.entry():'')+'<div class="reviewList">'+join(group,row)+'</div>'+(n<=10?desk.pill(n):'')+
    '<nav class="stageNext" aria-label="切换复习阶段">'+(n>1?btn('#review/'+(n-1),'上一阶段','chevron-left','sm'):href('#route','学习路线'))+
    (n<11?btn('#review/'+(n+1),n===10?'选修清单':'下一阶段','arrow-right','sm'):href('#mine','学习记录'))+'</nav>';
  $('#reviewStage').onchange=e=>{location.hash='#review/'+e.target.value};
}

function wrongCards(){
  const wrong=Object.entries(user.answers).filter(([k,v])=>!v.correct);
  const blocks=wrong.map(([key])=>{
    const isFilm=key.startsWith('e/'),isVariant=key.startsWith('v/'),code=key.slice(2),f=filmOf(isFilm||isVariant?code:unit(code).film);
    const q=isVariant?window.RouteTransfer[code]:isFilm?f.exam:window.RouteNotes?.[f.id]?.find(n=>n.code===code)?.test;
    if(!q)return '';
    const a=jumpQuiz(key);quizList.set(key,q);
    return '<div class="card pad"><div class="boxhead"><b class="eyebrow">第 '+f.id+' 集 · '+esc(isVariant?'换个条件 · '+f.title:isFilm?f.title:label(code))+'</b>'+href(a,'再练一次')+'</div>'+para(q.question)+para(q.why,'tip')+remedy.entry(key,q,user.answers[key].pick)+'</div>'
  });
  return '<section class="stack">'+(blocks.join('')||empty('暂时没有错题','答错的题会出现在这里，再答正确后自动移出。',btn(address(focusFilm()),'继续学习','play','soft')))+'</section>'
}
function mine(tab){
  const rows=F.filter(touched).sort((a,b)=>progress(b).when-progress(a).when);
  const mistakes=Object.entries(user.answers).filter(([k,v])=>!v.correct),allAnswered=Object.keys(user.answers).length;
  const choices=[['history','最近学习',rows.length],['marks','时间标记',user.marks.length],['wrong','错题复习',mistakes.length]];
  const active=choices.find(x=>x[0]===tab)?.[0]||'history';
  main.innerHTML=heading('学习记录','数据保存在当前浏览器。更换设备前可导出记录，备份中包含正课与短片进度、回想题再练清单、时间标记、笔记、实作与答题结果。')+
    '<div class="card pad summary"><div class="boxhead"><div><h2>主线已学 '+count(story)+' / '+story.length+' 集</h2><p class="muted">共答 '+allAnswered+' 题，已答对 '+(allAnswered-mistakes.length)+' 题</p></div><div class="line">'+
    btn('#learn','按顺序学','route','sm soft')+btn('#mastery','全书精学','book-marked','sm soft')+btn('#review','复习清单','list-checks','sm soft')+'<button class="btn sm" data-do="export">'+icon('file-down',17)+'导出</button><button class="btn sm" data-do="import">'+icon('file-up',17)+'导入</button><input type="file" id="backup" accept=".json,application/json" hidden>'+
    btn(address(focusFilm()),rows.length?'继续学习':'开始学习','play','primary sm')+'</div></div>'+bar(count(story),story.length)+'</div>'+
    '<div class="workLink">'+icon('clipboard-check',20)+href('#practice','我的阶段实作 · 已完成 '+RouteNotebook.count(user.work)+' / 10 份')+'</div>'+sequence.record()+relay.record()+fieldwork.record()+pageStudy.record()+detailStudy.record()+lab.record()+chapterChecks.record()+
    '<nav class="seg mineNav" aria-label="记录分类">'+join(choices,([k,t,n])=>'<a href="#mine/'+k+'" '+(k===active?'aria-current="page"':'')+'>'+t+' <span class="num">'+n+'</span></a>')+'</nav><section id="record"></section>';
  const record=$('#record');
  if(active==='marks'){record.innerHTML='<div id="markerList">'+markers()+'</div>';return}
  if(active==='wrong'){
    record.innerHTML=para('正在核对题目…','muted');
    const ids = [...new Set(mistakes.filter(([k])=>k.startsWith('u/')).map(([k])=>unit(k.slice(2)).film))];
    Promise.all(ids.map(id=>fetchScript('notes/'+id))).then(()=>{record.innerHTML=wrongCards()}).catch(()=>{record.innerHTML=empty('错题暂时无法读取','请确认课程资料完整后重新打开。')});return
  }
  record.innerHTML=rows.length?'<div class="card list">'+join(rows,episode)+'</div>':empty('从第一集开始','看过的视频会自动出现在这里。',btn('#film/01','遇见小约','play','primary'))
}
function downloadRecord(){
  save();
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(user,null,2)],{type:'application/json'}));
  a.href=url;a.download='小约的项目课-学习记录-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
async function restore(file){
  if(!file)return;
  try{
    if(file.size>4*1024*1024)throw new Error();
    const data=check(JSON.parse(await file.text()));
    if(!confirm('备份中含 '+countWith(data)+' 集已完成课程、'+Object.keys(data.clips).length+' 段看完的短片、'+Object.keys(data.pages).length+' 段按页推演、'+Object.keys(data.closeups).length+' 段细看、'+Object.keys(data.retry).length+' 道标记再练、'+Object.keys(data.details).length+' 段分步精讲、'+Object.keys(data.relay).length+' 段贯通练习记录、'+Object.keys(data.fieldwork).length+' 站书车结业推演、'+Object.keys(data.labs).length+' 道动手推演、'+Object.keys(data.exercises).length+' 项章末解题和 '+data.marks.length+' 条笔记、'+Object.keys(data.work).length+' 份实作记录。用这些内容替换本机的小约课程记录？'))return;
    user=data;save();route();toast('已导入学习记录')
  }catch(e){toast('请选用本课程导出的 JSON 备份')}
  function countWith(x){return F.filter(f=>x.progress[f.id]?.done).length}
}
function welcome(film,part){
  const stages=film.nodes.flatMap(n=>n.steps.filter(s=>s.stage));
  const shots=[...stages,{title:'怎样使用这门课',at:film.nodes.at(-1).steps[0].at},
    {title:'交接前的四个问题',at:film.summary.at}];
  const first=part&&/^([1-9]|10)$/.test(part)?stages[+part-1].at:0;
  const start=btn('#film/01','进入第 01 集','play','primary');
  const list=join(shots,(s,i)=>{
    const stage=S[i],group=i<10?inStage(stage.id):null;
    return '<div class="welcomeRow"><button class="clip" data-seek="'+s.at+'"><span class="dot">'+
      (group?pad(stage.id):icon(i===10?'book-open':'flag',15))+'</span><span><b>'+esc(group?stage.name:s.title)+
      '</b><span class="micro">'+(group?esc(s.title):i===10?'看片、答题和阶段实作':'回看全景')+
      '</span></span><time>'+clock(s.at)+'</time></button>'+
      (group?'<a href="'+address(group[0])+'" aria-label="'+esc(stage.name)+'，从第 '+group[0].id+' 集学起">'+
        group[0].id+'–'+group.at(-1).id+icon('chevron-right',15)+'</a>':'')+'</div>'
  });
  main.innerHTML='<nav class="line crumbs" aria-label="位置"><a href="#route">学习路线</a>'+icon('chevron-right',15)+'<span>先导片</span></nav>'+
    '<div class="filmTitle"><h1><span class="num">导学</span>'+esc(film.title)+'</h1><p class="muted">'+esc(film.question)+'</p></div>'+
    '<div class="studio"><div class="view"><div id="movie"></div><div class="pair controlFoot"><div class="line">'+
    '<span class="signal"></span><span id="now"></span></div><div class="line">'+href('#about','学习指南')+start+'</div></div></div>'+
    '<aside class="card contents"><div class="boxhead"><h2>'+icon('route',20)+'十个学习阶段</h2><span class="micro">'+clock(film.duration)+'</span></div>'+
    '<div class="clipList" id="clipList">'+list+'</div><p class="welcomeHint">点阶段名回看导学片段，点集号进入正课。</p></aside></div>'+
    '<div class="under"><section class="card transcript"><div class="boxhead"><h2>逐句回看</h2><label><input type="checkbox" name="follow" checked>自动跟随</label></div>'+
    '<div id="transcript">'+join(film.subs,v=>goBtn(v))+'</div></section>'+
    '<aside class="after"><div class="card pad"><h3>试着独立复算</h3><p>如果清洗数据改成 5 天，其余条件不变，联调最早哪天结束？</p>'+
    '<details class="welcomeAnswer"><summary>核对推导</summary><p>第 5 天结束时，两边才都完成。再用 2 天联调，最早在第 7 天结束。多出的 2 天清洗工作把总工期推迟了 1 天。</p>'+
    '<div class="line">'+btn('#film/23','去第 23 集算关键路径','circle-play','soft sm')+'</div></details></div>'+
    '<div class="card pad"><h3>回到最初的问题</h3><p>三家馆按时换了系统。要说项目成功，还缺哪份证据？</p><div class="line">'+
    href('#film/01','跟小约去晚高峰看看')+'</div></div></aside></div>';
  const parts=all('.welcomeRow .clip'),cues=all('#transcript .cue');
  let active=-1,caption=-1;
  function show(t,cc,playing,force){
    const i=Math.max(0,shots.findLastIndex(s=>t>=s.at));
    if(i!==active){
      parts[active]?.classList.remove('selected');parts[i].classList.add('selected');
      if(i||active>=0)follow(parts[i],$('#clipList'),true);
      active=i;$('#now').textContent=shots[i].title
    }
    if(cc!==caption){
      cues[caption]?.classList.remove('selected');cues[cc]?.classList.add('selected');
      if(cc>=0&&$('input[name=follow]').checked)follow(cues[cc],$('#transcript'),force);
      caption=cc
    }
  }
  player=RoutePlayer.build({film,box:$('#movie'),prefs:user.prefs,icon,onTick:show,onPref:setPref,onFinish:()=>{},initial:first});
  $('#movie').addEventListener('episode-test',()=>{location.hash='#film/01'});
  $('input[name=follow]').addEventListener('change',e=>{if(e.target.checked)follow(cues[caption],$('#transcript'),true)})
}
function about(){
  main.innerHTML=heading('怎样学这门课','一张预约单从读者手机出发，穿过三家图书馆，直到取书和复盘。')+
  '<div class="card pad copy guide"><h2>先看结果，再追到每个决定</h2>'+
  para('三馆给了团队 12 周，要把平均等候时间从 20 分钟降到 5 分钟以内。第 01 集先看项目成败，接着倒推谁来负责、系统怎样建、钱和时间怎样用。最后回到同一条队伍，核查承诺是否兑现。')+
  '<div class="line">'+btn('#film/01','从第 01 集开始','play','primary')+btn('#welcome','看先导片 · 02:39','circle-play','soft')+btn('#stage/10','看毕业推演所在阶段','flag')+'</div>'+
  '<h2>多组数字怎么区分？</h2><p>打开播放器下的“'+href('#logbook/01','三馆项目档案')+'”，可以定位到本集对应的讲解和独立例题。比如第 01 集的自助机从 15 分钟降至 5 分钟，三馆试点从 20 分钟起算。想知道同一份记录用在哪里，可以按档案里的集号回看。</p>'+
  '<h2>想把全书细节一项项学完？</h2><p>'+href('#mastery','全书精学')+'把正课、随堂题、短片、动手推演、章末解题和阶段实作按先后次序排好。看完一段，用精学栏继续。可选 15、30、45 或 60 分钟，按计划开始后，最后一步会提示你回想。途中离开可从“全书精学”继续本次计划。答错后可先看补讲再试一次。点“稍后学”只会跳过本次，清单仍会保留未完成项。</p>'+
  para('在“全书精学”里打开“连播到练习前”，同组的概念辨析、再问一步、按页推演和分步精讲会依次播放。本组连播会沿用当前倍速。每段结束留 3 秒，可以点“先停在这里”。展开追问的参考答案或回想题的思路，片尾就会等你。遇到随堂题、章末题或本次计划终点就停。手动标记看完不会自动跳转。')+
  '<h2>从断点继续，或按顺序补齐</h2>'+para('“继续第几集”回到上次没看完的视频。“按顺序学”从最早没完成的一步开始，带你看一集、答两题，再做阶段实作。跳到后面查资料不影响前面留下的位置。')+btn('#learn','按顺序学','list-checks','soft')+
  '<h2>看一集，做一个决定</h2><ol class="numbered"><li>先读片头的问题，试着给出自己的判断。</li><li>跟着小约移动，观察每一步的动作。镜头拉远时，尝试用自己的话把箭头连起来。</li><li>图表看不清时，点正课的“看清这一步”或配套短片的“逐步看图”（窄屏显示“看图”），最多放大到 4 倍。点字幕可以查看对应画面。点“返回”保留暂停位置，点“从这步播放”或“从这句播放”才会跳转。</li><li>需要停下来练习时，打开“边看边练”。每个有随堂题的小节讲完后，正课会暂停。可以作答，也可以稍后再练。默认关闭。</li><li>答完“本集一问”，接着做下方的“换个条件”。第二题会改变一个关键条件。提交后用三步字幕动画复盘，点“看全景”可以直接看结论。两道题都会记入学习记录。</li><li>答错时点“看错题补讲”，小约会按你选择的那一项带你重新查证。点“回原题再答”，提交新答案才更改记录。</li><li>有疑问就回看片段，展开随课讲义，继续做对应的情境题和随堂题。</li><li>学到第 75 集，独立复盘项目。第 76 集补充职业道德与专业英语。</li></ol>'+
  '<h2>换一个项目检验自己</h2><p>第 75 集之后，选做'+href('#fieldwork','书车结业推演')+'。从两座远郊站点出发，给三馆提交扩线建议。每站先回答两问，再看三步动画，最后换个条件重想。初答和最近一次提交分开记录，答错可回看对应的正课。</p>'+
  '<h2>一个阶段，一份实作</h2>'+para('看完每阶段后，用另一组数据写下你的决定。先独立计算，再对照参考文稿自评。选错或算错时，点解析下方的时间即可回看对应镜头。十份记录可以合并导出，方便复盘。')+
  '<div class="line">'+btn('#practice','打开三馆实作手册','clipboard-check','soft')+'<a class="btn" href="workbook.pdf" download="小约的项目课-学习手册.pdf">'+icon('file-down')+'下载学习手册 PDF</a>'+'</div>'+
  '<h2>跟着正课看短片</h2>'+para('点“看配套短片”，先辨析本集的易混概念，再看新条件下的推演。打开“连播本集短片”后，播放会停在本集最后一段。点“做本集两道题”检验理解。看完一段会自动打勾，也可以自己标记或撤销。“复习清单”能找到还没看的部分。')+
  '<h2>随课看概念短片</h2>'+para('每集下方都有概念辨析入口。189 段无声字幕动画用新的小例子解释 537 个术语。点击步骤可以停在对应画面，点“看全景”核对结论。每段的讲解下方有链接，可以直接回到术语或正课。选看短片不改变正课进度。')+btn('#concepts','查找概念辨析短片','circle-play','soft')+
  '<h2>再问一步</h2>'+para('正文和章末练习共 144 节，对应 191 段无声字幕推演。每段先看一个问题怎样拆解，再自己回答追问。遇到计算，点“查看完整图解”可以停在图表画完的位置。')+btn('#cases','按阶段查追问','circle-play','soft')+
  '<h2>把一个细节看明白</h2>'+para('402 个正文学习项配有 487 段分步精讲。随课讲义里的播放入口直接定位到这段文字对应的动作。可按术语或小节号搜索，遇到算式可以停在结果上验算。精讲用无声字幕动画，进度单独保存。')+btn('#details','查找分步精讲','circle-play','soft')+
  '<h2>按手边的书页补看</h2>'+para('正文第 1–730 页的 788 道页内问题各有一段三步无声动画。可从随课讲义点“看三步推演”，也可在下面输入页码或按章查找。先自己判断，再播放。遇到计算题可在步骤下查看画好的图表。勾选连播只会播放本集剩下的推演。')+btn('#pages','查找按页推演','book-open','soft')+
  '<h2>合上书，自己说一遍</h2>'+para('每段按页推演另有一道回想题，共 788 道。可以按阶段、章、集、页码或术语筛选。先说出判断和依据，再展开“核对思路”。题中的数值与条件以当题为准。点“还想再练”可以收进再练清单，标记不会改变动画观看或答题记录。')+
  '<div class="line">'+btn('#pages/cards','合书回想','circle-help','soft')+href('#pages/retry','打开再练清单')+'</div>'+
  '<h2>需要再看一个例子时</h2>'+para('每道按页推演都配有独立的“细看”动画和一道追问，共 '+window.RouteCloseups.length+' 段，覆盖 24 章 144 节。从书页、按页推演或术语搜索进入，先跟着小约看判断过程和演算，再换个条件自己回答。看过的片段单独记录，随时可以回到原来的学习路线。')+btn('#zoom','找一段细看','search','soft')+
  '<h2>按教材题号复盘</h2>'+para('章末解题按第 4 版教材的 24 章排列。238 项短片覆盖选择、判断、思考、问答、简答和案例。部分练习拆为几段。每段用新情境先提问，三步后看全景，展开核对栏查看教材选项或作答思路。连播到本章末尾停止，进度与正课分开记录。')+href('#exercises','打开章末解题')+
  '<h2>自己改条件，再看小约推演</h2>'+para('第 01 至 75 集各有一道动手推演。先设定条件、选出预测结果，再看三步字幕动画。调整一个数或一条规则，答完后对照两次结论。每道只记最近一次作答，不计入主线完成条件。')+href('#lab','打开动手推演')+
  '<h2>用一个项目串起 49 个过程</h2>'+para('建议在第 59 集后，跟着一笔超时预约做 11 个决定。看动画，答问题，再找出每一步用了什么资料、怎样处理、留下什么。点讲解里的输入、工具与技术或输出可回到正课。练习的观看和答题记录单独保存。')+btn('#relay','做贯通练习','route','soft')+
  '<h2>按主题复习</h2><div class="line">'+btn('#processes','49 个过程','list-checks','soft')+btn('#domains','八个绩效域','target','soft')+btn('#atlas','图表解读','book-open','soft')+btn('#glossary','术语辨析','book-open','soft')+'</div>'+
  '<h2>复习清单</h2>'+para('复习清单分别记录观看、情境判断、阶段实作。点一道待订正的题，重新提交才会更新记录。还可以展开随堂加练，回到每个小节练习。第 76 集单独记录。')+href('#review','打开复习清单')+
  '<h2>查教材，练计算，回看错题</h2>'+
  para('本路线依据《信息系统项目管理师教程》第 4 版组织，正文共 24 章。按项目决策重新排列 402 个教材小节和 24 组章末练习。第 22 集用 30 秒试算查验人数，第 66 集用约 32 秒判断交接岗位的职责。这两处会暂停口播，按画面倒计时和字幕作答，再接着听讲解。')+
  para('页码采用书内正文页码。查到某一页可展开该页问题，回到同一小节的视频。小约的故事、示意图和试算数据用于辅助理解，条文、标准及适用时间请以相应原文为准。')+
  '<div class="line">'+btn('#book','按章与页码查找','book-open')+btn('#syllabus','核对考试大纲','list-checks')+btn('#mine/wrong','复习错题','rotate-ccw')+'</div>'+
  '<h2>播放器快捷键</h2>'+table([['空格或 K','播放、暂停'],['← / →','后退、前进 5 秒'],['V','暂停看图，左右切换步骤，Esc 返回'],['B','标记当前时间'],['C / M','切换字幕、静音'],['F','切换全屏'],['/','搜索整套课程']])+
  '<h2>记录和离线播放</h2>'+para('学习记录保存在本浏览器，可在学习记录页导出。网页版动画以合成讲解为时钟。连续播放需手动开启，到主线结束会停下。若浏览器限制自动播放，点击画面即可继续。')+
  para('使用离线包时请先整体解压，再用浏览器打开 index.html。独立 MP4 版保留中文字幕和章节标记。')+
  '<p class="muted">图标来自 <a class="link" href="LUCIDE-LICENSE.txt">Lucide</a>。</p></div>'
}
function cleanup(){
  mastery.close();remedy.close(false);lens.destroy();cases.destroy();relay.destroy();fieldwork.destroy();overview.destroy();pageStudy.destroy();detailStudy.destroy();lab.destroy();chapterChecks.destroy();
  variant?.destroy();variant=null;
  if(player){rememberPosition(player.position(),true);player.destroy()}
  current=null;player=null;quizList.clear();retrying.clear();if(dialog.open)dialog.close()
}
async function route(){
  if(location.hash==='#main'){main.focus();return}
  const serial=++token;
  const pending=clipTarget;clipTarget=null;
  const clipGo=pending?.target===location.hash&&!document.hidden&&!document.querySelector('dialog[open]');
  cleanup();
  const [r,v,a,...rest]=mastery.resolve(location.hash).replace(/^#/,'').split('/');
  const go=autoTarget!=null&&r==='film'&&autoTarget===pad(v);autoTarget=null;
  window.scrollTo({top:0,behavior:'instant'});
  const inBook=r==='chapter'||r==='page'||libraryModes.some(([id])=>id===r);
  header(inBook||['concept','concepts','case','cases','relay','pages','study','zoom','details','explain','lab','exercises','solve'].includes(r)?'book':(r==='mine'||r==='review')?'mine':'route');
  let title='小约的项目课';
  try{
    if(['film','unit','page','test','check','change','term','read','recall'].includes(r)){
      let reading=null;
      if(r==='unit'&&a==='paragraph'&&/^\d+$/.test(rest[0]))reading={c:v,step:Number(rest[0])};
      if(r==='term'){
        reading=terms[Number(v)-1];if(!reading||String(reading.id)!==v)throw Error('没有找到这条术语。')
      }
      if(r==='read'){
        await fetchScript('read-index');if(token!==serial)return;
        const words=window.RouteReadIndex.find(([c])=>c===v)?.[1];
        if(!words||!/^[0-9]+$/.test(a)||!words[+a])throw Error('没有找到这段讲义。');
        reading={c:v,text:words[+a]}
      }
      const u=reading?unit(reading.c):r==='unit'||r==='check'?unit(v):r==='page'?unit(a):null;
      const f=filmOf(u?.film||(['film','test','change','recall'].includes(r)?v:null));
      if(!f||r==='page'&&!D.byPage[+v]?.some(row=>row[0]===a))throw Error('没有找到这节课。');
      const t=reading?.t??u?.at??(a!==undefined&&Number.isFinite(+a)?+a:undefined);
      if(r==='test')retrying.add('e/'+f.id);
      if(r==='check')retrying.add('u/'+v);
      main.innerHTML='<div role="status" class="loading">正在打开第 '+f.id+' 集…</div>';
      await Promise.all([fetchScript('films/'+f.id),fetchScript('notes/'+f.id)]);
      if(token!==serial)return;
      lessonView(f,window.RouteLessons[f.id],window.RouteNotes[f.id],t,go,r==='page'?+v:0,r==='check'?'u/'+v:'',r==='change',reading);
      if(r==='test'||r==='recall')togglePanel('test',true);
      title='第 '+f.id+' 集 · '+f.title;
    }else if(r==='welcome'){
      await fetchScript('films/00');if(token!==serial)return;
      welcome(window.RouteLessons['00'],v);title='导学 · 先做一次决定'
    }else if(r==='exercises'){
      title=chapterChecks.directory(v)
    }else if(r==='solve'){
      title=chapterChecks.watch(v,a,clipGo)
    }else if(r==='lab'){
      title=lab.show(v,a)
    }else if(r==='details'){
      title=detailStudy.directory(v,a)
    }else if(r==='explain'){
      title=detailStudy.watch([v,a,...rest].filter(Boolean).join('/'),clipGo)
    }else if(r==='pages'){
      title=pageStudy.directory(v,a)
    }else if(r==='zoom'){
      title=pageStudy.zoom.view(v,a,clipGo)
    }else if(r==='study'){
      title=pageStudy.watch(v,a,clipGo)
    }else if(r==='tour'){
      title=overview.view(v,a)
    }else if(r==='fieldwork'){
      title=fieldwork.view(v)
    }else if(r==='relay'){
      title=v?relay.watch(v,a):relay.overview()
    }else if(r==='cases'){
      cases.index(+v);title='再问一步'
    }else if(r==='case'){
      title=cases.watch(v,a,clipGo)
    }else if(r==='concepts'){
      lens.index(+v);title='概念辨析'
    }else if(r==='concept'){
      title=lens.watch(v,a,clipGo)
    }else if(inBook){
      const mode=r==='chapter'?'book':r;
      book(r==='chapter'?+v:0,r==='book'&&Number.isInteger(+v)&&+v>=1&&+v<=730?+v:0,mode);
      title=libraryModes.find(([k])=>k===mode)[1]
    }else if(r==='mine'){mine(v);title='学习记录'}
    else if(r==='learn'){pathPage();title='按顺序学'}
    else if(r==='logbook'){title=logbook.page(v)}
    else if(r==='mastery'){title=mastery.directory(v)}
    else if(r==='review'){review(+v);title='复习清单'}
    else if(r==='practice'){desk.page(+v);title='阶段实作'}
    else if(r==='about'){about();title='学习指南'}
    else{
      home(r==='stage'?v:0);
      if(r==='stage')$('.journey').scrollIntoView({block:'start'})
    }
    mastery.mount(clipGo, pending?.speed);
  }catch(e){
    console.error(e);cleanup();main.innerHTML=empty('课程暂时无法打开',e.message,btn('#route','回到学习路线','route','primary'))
  }
  document.title=title+' · 信息系统项目管理师 | 知序';
  if(!go&&!dialog.open)main.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]'),b=e.target.closest('button');
  if(a&&a.getAttribute('href').startsWith('#')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
    if(dialog.open)dialog.close();
    if(a.hash==='#main'){e.preventDefault();main.focus();return}
    if(current&&a.hasAttribute('data-next-action')){e.preventDefault();goEpisodeAction(a.hash);return}
    if(a.hash===location.hash){e.preventDefault();route()}return
  }
  if(!b)return;
  const d=b.dataset;
  if(d.fix){
    const q=quizList.get(d.fix)||(d.fix.startsWith('v/')?window.RouteTransfer[d.fix.slice(2)]:null);
    remedy.show(b,q,user.answers[d.fix]?.pick);return
  }
  if(d.do==='find')search();
  if(d.do==='close')dialog.close();
  if(d.search){const input=$('input',dialog);input.value=d.search;searchRows();input.focus()}
  if(d.do==='done'&&current){
    const f=current.f,p=progress(f);
    p.pos=Math.min(f.duration,Math.max(0,player.position()));p.done=!p.done;p.when=Date.now();user.progress[f.id]=p;user.last=f.id;
    save();showDone();toast(p.done?'已记录本集完成':'已取消学完标记')
  }
  if(d.tab&&current)togglePanel(d.tab);
  if(d.seek!=null&&player){
    variant?.pause();player.seek(+d.seek,true);
    const el=$('#movie').getBoundingClientRect();
    if(el.bottom<150||el.top< -el.height*.34||el.top>window.innerHeight*.5)$('#movie').scrollIntoView({block:'start'});
  }
  if(d.answer!==undefined||d.redo){
    const node=b.closest('[data-quiz]');blockQuiz(node.dataset.quiz,node,d.redo?-1:+d.answer)
  }
  if(d.do==='here'&&player){
    const t=player.position();addMark(t,current.film.subs.findIndex(([a,b])=>t>=a&&t<b))
  }
  if(d.remove!==undefined){
    const m=user.marks[+d.remove];if(!m)return;
    if(m.note&&!confirm('移除本条时间标记和笔记？'))return;
    user.marks.splice(+d.remove,1);save();
    if(current)updateMarks();else mine('marks')
  }
  if(d.do==='export')downloadRecord();
  if(d.do==='import')$('#backup').click()
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.memo!==undefined&&user.marks[+el.dataset.memo]){user.marks[+el.dataset.memo].note=el.value;save()}
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.name==='auto')setPref('auto',el.checked);
  if(el.name==='follow'&&current){current.follow=el.checked;if(el.checked)follow(current.cues[current.activeCue],$('#transcript'),true)}
  if(el.id==='backup'){restore(el.files[0]);el.value=''}
});
document.addEventListener('episode-test',()=>{if(current)goEpisodeAction(episodeAction(current.f)[0])});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,select,textarea,[contenteditable]')&&!dialog.open&&!remedy.isOpen()&&!current?.inFilm?.isOpen()&&!$('.stillDialog[open]')){e.preventDefault();search()}
});
dialog.addEventListener('click',e=>{
  if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}
});
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{remedy.close(false);lens.pause();cases.pause();relay.pause();fieldwork.pause();overview.pause();pageStudy.pause();detailStudy.pause();lab.pause();chapterChecks.pause();variant?.pause();if(player)rememberPosition(player.position(),true)});
if('scrollRestoration' in history)history.scrollRestoration='manual';
route();
})();
