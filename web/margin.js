'use strict';
/* 印刷页逐页精读。同一页可覆盖多个知识点，记录按页与课程的组合保存。 */
const pmMargin=(()=>{
 const base='major/pages',lookup=new Map(),byCode=new Map(),byPage=new Map();
 const all=pmMarginData.map(([p,code,name,prompt,answer,reason],i)=>{
  const u=pmFind(code),n=u.chapter,id='pmg-'+p+'-'+pmDash(code);
  if(!byCode.has(code))byCode.set(code,[]);
  if(!byPage.has(p))byPage.set(p,[]);
  const slot=byPage.get(p).length+1;
  const keys=Array.from(answer.matchAll(/【([^【】]+)】/g),v=>v[1]);
  const clean=answer.replace(/[【】]/g,''),title='第 '+p+' 页　'+name;
  const o={id,i,p,n,u,code,slot,title,name,prompt,answer,reason,clean,keys,margin:true};
  lookup.set(id,o);byCode.get(code).push(o);byPage.get(p).push(o);return o
 });
 const groups=pmBookChapters.map(ch=>({...ch,list:all.filter(o=>o.n===ch.n)}));
 const find=(p,s=1)=>byPage.get(+p)?.[+s-1];
 const path=(o,ctx='')=>pmPageIndex(o.p)+(o.slot>1||ctx?'/'+o.slot:'')+(ctx?'/'+ctx:'');
 const watch=o=>pmPath(o.u,true)+'/g'+o.p+'_'+o.slot;
 const list=u=>byCode.get(u.code)||[];
 const price=ls=>sum(ls.map(o=>sum(slides(o.u).filter(c=>c.pg===o).map(c=>c.seconds))));
 const day=(n,d)=>d.list.flatMap(list);
 const progress=o=>db.results[o.id],ok=o=>!!progress(o)&&!progress(o).miss;
 const miss=o=>!!progress(o)?.miss,wait=o=>!progress(o);
 const needs=o=>!!db.reviews[o.id]&&db.reviews[o.id].next<=dateKey();
 const modeList=[['all','全部状态'],['left','未自评'],['miss','待巩固'],['due','到期复习'],['ok','已通过'],['star','已收藏'],['note','有笔记']];
 const modes={all:()=>true,miss,left:wait,due:needs,star:o=>!!db.stars[o.id],note:o=>!!db.notes[o.id]?.trim(),ok};
 const status=o=>miss(o)?'待巩固':ok(o)?(needs(o)?'已到期':progress(o).wrong?'已订正':'已通过'):db.drafts[o.id]?.trim()?'有草稿':'未自评';
 const icon=o=>I(miss(o)?'rotate-ccw':ok(o)?'circle-check':db.drafts[o.id]?.trim()?'pencil-line':'circle',16);
 const count=ls=>({passed:ls.filter(ok).length,unseen:ls.filter(wait).length,missed:ls.filter(miss).length,due:ls.filter(needs).length});
 const pick=ls=>ls.find(miss)||ls.find(needs)||ls.find(wait)||ls[0];
 const nextUnseen=(o,ls=all)=>ls.find(t=>wait(t)&&t.i>o.i)||ls.find(t=>wait(t)&&t!==o);
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[《》【】、，“”‘’。\s,]/g,'');
 const keyNorm=s=>norm(s).replace(/[−–﹣]/g,'-').replace(/×/g,'*').replace(/÷/g,'/');
 const sliceRows=(n=0)=>{
  const area=pmAreas.find(a=>a[0]===state.mgArea),mode=state.mgMode,filter=Object.hasOwn(modes,mode)?modes[mode]:modes.all;
  const term=norm(state.mgSearch),num=/^(pdf)?(?:第)?(\d{1,3})(?:页)?(?:[-~至–](?:第)?(\d{1,3})(?:页)?)?$/.exec(term);
  return (groups[n-1]?.list||all).filter(o=>{
   if(!filter(o)||!n&&area&&(o.n<area[1]||o.n>area[2]))return false;
   if(!term)return true;
   if(num){const p=o.p+(num[1]?15:0);return p>=+num[2]&&p<=+(num[3]||num[2])}
   return norm([o.name,o.prompt,o.clean,o.reason,o.code,o.u.caption,PM.titles[o.n],db.notes[o.id]].join(' ')).includes(term)
  })
 };
 function groupFor(k){
  if(!k)return null;
  if(Object.hasOwn(modes,k))return {label:k==='all'?'整本书':modeList.find(x=>x[0]===k)[1],url:base,list:all.filter(modes[k])};
  if(/^[cmt]([1-9]|1\d|2[0-4])$/.test(k)){
   const g=groups[+k.slice(1)-1],s=k[0];
   return {label:'第 '+g.n+' 章'+(s==='m'?' · 待巩固':s==='t'?' · 到期':''),url:base+'/'+g.n,list:g.list.filter(s==='m'?miss:s==='t'?needs:modes.all)}
  }
  if(/^u\d+(-\d+){1,2}$/.test(k)){
   const u=pmFind(pmCode(k.slice(1)));
   if(u?.page)return {label:u.code+'　'+u.caption,url:pmPath(u),list:list(u)}
  }
  if(/^s[0-9-]+$/.test(k)){
   const x=pmCut(pmCode(k.slice(1)));if(!x)return null;
   const ls=x.units.flatMap(code=>byCode.get(code)||[]);
   if(ls.length)return {label:'大纲 '+x.scope,url:'major/syllabus/'+x.chapter+'/'+pmDash(x.scope),list:ls}
  }
  const m=/^d(30|60)_([1-9]\d?)$/.exec(k);
  if(m){
   const d=pmBuildDays(+m[1])[+m[2]-1];
   if(d)return {label:m[1]+' 天计划 · 第 '+d.day+' 天',url:pmDayPath(+m[1],d.day),list:day(+m[1],d)}
  }
  if(/^f(\d{1,2})$/.test(k)&&(+k.slice(1)===0||groups[+k.slice(1)-1])){
   const n=+k.slice(1);return {label:'筛选结果',url:base+(n?'/'+n:''),list:sliceRows(n)}
  }
  return null
 }
 function groupsNav(o,k,done=false){
  const g=groupFor(k);
  const set=g?.list||all,i=set.indexOf(o),up=set[i-1];
  const next=i>=0?set[i+1]:set.find(t=>t.i>o.i);
  const again=i===-1?set.find(t=>t!==o):null;
  const prev=up&&i>0?href(path(up,k),'上一题','minor'):'';
  const obj=next||again;
  const btn=obj?href(path(obj,k),'下一题 '+I('arrow-right',14),done?'btn primary small':'minor','data-mg-next'):href(g?.url||base,k?'返回列表':'精读目录',done?'btn small':'minor');
  const nav=i>=0?i+1+' / '+set.length:'余 '+set.length+' 题';
  return `<div class="mgNav"><div>${prev}${href(g?.url||base,esc(g?.label||'全书')+'　'+nav,'mgResume')}</div>${btn}</div>`
 }
 function entry(o,ctx,excerpt=false){
  return href(path(o,ctx),`<span class="mgPage">${o.p}</span><span class="mgTopic"><b>${esc(o.name)}</b><small>${esc(o.code+'　'+(excerpt?o.prompt:o.u.caption))}</small></span><span class="mgState${ok(o)||miss(o)?' marked':''}">${icon(o)}<small>${status(o)}</small></span>`,'mgRow')
 }
 function pdf(ls,label='精读 PDF',cls='minor',answers=false){
  const doc=pmPrintData['major-margin'];
  if(!doc||!ls.length)return '';
  return pmPDF('major-margin',ls.map(o=>[doc.items[o.i][+answers]]),label,cls)
 }
 function chapter(n,cls='pmPair'){
  const g=groups[n-1];if(!g)return '';
  return href(base+'/'+n,`<span>逐页精读</span><small>${g.list.filter(ok).length} / ${g.list.length} 题</small>`,cls)
 }
 const daysLink=(n,d)=>'d'+n+'_'+d.day;
 function daily(n,d){
  const ls=day(n,d);if(!ls.length)return '';
  return href(path(pick(ls),daysLink(n,d)),`<span>${I('book-open',16)} 逐页精读　${ls.length} 题</span><small>通过 ${ls.filter(ok).length}　·　另约 ${pmLong(price(ls))}</small>`,'pmPair')+href(paperLink(daysLink(n,d)),'打印今日精读题纸','pmPair')
 }
 function dailyMD(n,d){
  const ls=day(n,d);if(!ls.length)return '';
  return '\n- 逐页精读　['+ls.length+' 题]('+pmPublic+path(ls[0],daysLink(n,d))+') · 另约 '+pmLong(price(ls))+'　[选印题纸]('+pmPublic+paperLink(daysLink(n,d))+')'
 }
 function syllabus(x){
  const ls=x.units.flatMap(code=>byCode.get(code)||[]);if(!ls.length)return '';
  return href(path(pick(ls),'s'+pmDash(x.scope)),`<span>${I('book-open',16)} 逐页精读 · ${ls.length} 题</span><small>已通过 ${ls.filter(ok).length} / ${ls.length}</small>`,'pmPair mgScope')
 }
 function lecture(u){
  const ls=list(u);if(!ls.length)return '';
  const context='u'+pmDash(u.code);
  return `<section class="panel pmSheet mgLesson"><div class="pmTop row between"><h2>逐页精读 · ${ls.length} 题</h2><div class="buttons">${pdf(ls,'默写 PDF')}${href(paperLink(context),'选印本课','minor')}${href(path(pick(ls),context),'开始默写','btn small')}</div></div>${ls.map(o=>entry(o,context)).join('')}</section>`
 }
 function summary(o){
  return `<div class="mgDetails"><span>${o.code}　·　${esc(o.u.caption)}</span>${heart(o.id)}</div>`
 }
 function perChapter(g,ls,k,open){
  const c=count(g.list),first=g.list[0],end=g.list.at(-1);
  return `<section class="panel pmSheet mgBox">
    <div class="pmTop row between"><div class="pmGroupTitle">${href(base+'/'+g.n,`<h2>${pad(g.n)}　${esc(g.name)}</h2>`)}<small>教材 ${first.p}–${end.p} 页　·　${c.passed} / ${g.list.length} 题通过${c.missed?'　·　'+c.missed+' 待巩固':''}</small></div>
    <div class="buttons">${href(paperLink('c'+g.n),'选印本章','minor')}${href(path(pick(ls),k),'练习 '+ls.length+' 题','btn small')}</div></div>
    ${open?ls.map(o=>entry(o,k,true)).join(''):`<details><summary>浏览本章题目　${I('chevron-down',15)}</summary>${ls.map(o=>entry(o,k)).join('')}</details>`}
  </section>`
 }
 function catalog(n){
  const ls=sliceRows(n),active=!!state.mgSearch?.trim()||state.mgMode&&state.mgMode!=='all'||!n&&state.mgArea;
  const ctx=active?'f'+n:n?'c'+n:'all',pools=new Map();
  for(const o of ls){if(!pools.has(o.n))pools.set(o.n,[]);pools.get(o.n).push(o)}
  return `<div class="row between mgMatch"><span role="status">共 ${ls.length} 题　·　${new Set(ls.map(o=>o.p)).size} 页</span>
   <div class="buttons">${active?'<button class="minor" data-act="mgClear">清除筛选</button>':''}
   ${ls.length?`<button class="minor" data-act="mgExport" data-id="${n}">${I('download',14)} 导出${active?'筛选结果':' Markdown'}</button>`+href(paperLink(ctx),'选印','minor')+href(path(pick(ls),ctx),active?'练习筛选结果':'开始练习','minor'):''}</div></div>
   ${ls.length?[...pools].map(([a,z])=>perChapter(groups[a-1],z,active?ctx:'c'+a,n||active&&ls.length<=96)).join(''):empty('没有匹配的书页或题目','<button class="btn" data-act="mgClear">显示全部</button>')}`
 }
function home(t){
  const g=groups[+t-1],n=g?.n||0,ls=g?.list||all,c=count(ls),resume=lookup.get(db.pmGLast);
  const current=resume&&ls.includes(resume)?(ok(resume)&&!needs(resume)?nextUnseen(resume,ls)||pick(ls):resume):pick(ls);
  const where=n?'c'+n:'all',ps=new Set(ls.map(o=>o.p)).size;
  return pmHead('pages',n?'第 '+n+' 章　'+esc(g.name):'逐页精读',`第 4 版 · ${ps} 个教材页码 · ${ls.length} 道原创回忆题 · ${sum(ls.map(o=>o.keys.length)).toLocaleString('zh-CN')} 处关键词`)+
   `<div class="pmGrid"><div class="stack"><section class="panel mgContinue">
    <div class="row between"><span class="pmMeta">${n?href(base,'全部 24 章','minor'):href('major/page',I('search',15)+' 按页查课','minor')}</span><span class="pmMeta">已通过 ${c.passed} / ${ls.length}</span></div>
    ${meter(c.passed,ls.length)}
    <h2>${esc(current.title)}</h2>
    <p>${esc(current.prompt)}</p>
    <div class="buttons">${href(path(current,where),db.pmGLast?'继续精读':'从这里开始','btn primary')}
    ${c.missed?href(path(ls.find(miss),n?'m'+n:'miss'),'待巩固 '+c.missed,'btn'):''}
    ${c.due?href(path(ls.find(needs),n?'t'+n:'due'),'到期 '+c.due,'btn'):''}
    ${href(watch(current),I('book-open',15)+' 进入课堂板书','btn')}</div></section>
    <div><div class="pmSearch mgSearch">${queryBox('mgSearch','搜知识点、页码、PDF 347 或 302–309')}
    ${n?'':select('mgArea',[['','全部模块'],...pmAreas.filter(([k,a])=>a<=24).map(([k,a,b,name])=>[k,name])],state.mgArea||'','模块')}
    ${select('mgMode',modeList,state.mgMode||'all','练习状态')}</div>
    <div class="stack" id="mgList">${catalog(n)}</div></div></div>
    <aside class="pmAside stack">
    <section class="panel pmData"><h2>对读与复习</h2><p>先口述或默写，再对照关键词检验思路。可以逐空查看提示，最后自行判定是否通过。</p>
    <p>标为待巩固的题会进入错题本。通过后按 3、7、14、30、60 天安排下一次复习。课程掌握度单独记录。</p>
    ${g?href(pmChapter(n),'本章讲义与微课','pmPair'):''}${href(path(current),'对照教材 PDF','pmPair')}
    ${href(paperLink(where),I('printer',16)+' 选印精读题与解析','pmPair')}
    ${pdf(ls,n?'本章精读题纸':'全书精读题纸','pmPair')}${pdf(ls,n?'本章精读解析':'全书精读解析','pmPair',true)}
    ${!n&&pmPrintData['major-margin']?pmPDF('major-margin',null,'下载全套精读 PDF','pmPair'):''}
    <button type="button" class="pmPair" data-act="mgMake" data-id="${n}">${I('download',15)} ${n?'本章':'全书'}默写纸 · Markdown</button>
    <p>同一教材页可能涉及多个小节，每题绑定一个知识点或章末练习。解析是原创学习笔记。讲义与微课说明对应课程的原理。</p></section>
    <section class="panel pmData"><h2>按章浏览</h2>${groups.map(t=>href(base+'/'+t.n,`<span>${pad(t.n)}　${esc(t.name)}</span><small>${t.list.filter(ok).length} / ${t.list.length}</small>`,'pmPair'+(n===t.n?' pmOn':''))).join('')}</section>
    </aside></div>`
 }
 function choice(p,o){
  const a=byPage.get(p)||[];if(a.length<2)return '';
  return `<nav class="mgSlots" aria-label="同页的不同知识点">${a.map(v=>href(path(v),`<span>${v.code}</span>${esc(v.name)}`,'mgSlot',v===o?'aria-current="page"':'')).join('')}</nav>`
 }
 const colored=s=>esc(s).replace(/【([^】]+)】/g,'<mark>$1</mark>');
 const cloze=o=>{
  let i=0;
  return esc(o.answer).replace(/【([^】]+)】/g,(_,word)=>{
   i++;
   return `<button type="button" class="mgBlank" data-mg-reveal="${i-1}" aria-expanded="false" aria-label="显示第 ${i} 空">${i}　${'＿'.repeat(Math.min(4,word.length))}</button>`
  })
 };
 function answer(o,raw){
  const text=keyNorm(raw);
  const keys=o.keys.map(word=>[word,text.includes(keyNorm(word))]);
  const gap=keys.filter(row=>!row[1]);
  return `<div class="mgAnswer">
  <span class="pmMeta">参考作答</span><p>${colored(o.answer)}</p>
  <p class="mgWhy">${esc(o.reason)}</p>
  ${text?`<div class="mgCompare"><small>词面匹配 ${keys.length-gap.length} / ${keys.length}　·　同义表达请自行判断</small>
   <div>${keys.map(([kw,met])=>`<span class="${met?'hit':''}">${I(met?'check':'circle',13)} ${esc(kw)}</span>`).join('')}</div></div>`:''}
  </div>`
 }
 function controls(o){
  return `<div class="buttons mgGrade" data-mg-grade><button type="button" data-act="mgScore" data-id="${o.id}" class="btn small">${I('rotate-ccw',14)} 待巩固</button><button type="button" data-act="mgScore" data-id="${o.id}" data-pass="1" class="btn primary small">${I('check',15)} 自评通过</button></div>`
 }
 function attempt(o,ctx,raw,prior){
  const rev=db.reviews[o.id];
  return `<section class="panel mgStudy" id="mgStudy" data-qid="${o.id}" data-ctx="${ctx}">
   ${summary(o)}
   <h2>${esc(o.name)}</h2>
   <p class="mgPrompt" id="mgPrompt">${esc(o.prompt)}</p>
   <textarea data-store="drafts" data-id="${o.id}" rows="3" id="mgDraft" aria-labelledby="mgPrompt" placeholder="先写要点，也可以口述。草稿保存在此浏览器。" maxlength="4000">${esc(raw)}</textarea>
   ${prior?`<details class="mgPrior"><summary>上次作答　${esc(rev?.day)}</summary><p>${esc(prior)}</p></details>`:''}
   <div class="buttons" id="mgTry">
    <button type="button" class="btn primary small" id="mgCheck" aria-controls="mgResult" aria-expanded="false">核对与解析</button>
    <button type="button" class="btn small" id="mgHelp" aria-controls="mgCloze" aria-expanded="false">填空提示 · ${o.keys.length} 处</button>
    <small id="mgLabel">${status(o)}${rev?'　·　复习日 '+esc(rev.next):''}</small></div>
   <div id="mgCloze" hidden><p>${cloze(o)}</p><small>点一下看词，再点可遮住。</small></div>
   <div id="mgResult" hidden><div id="mgSolution"></div>${controls(o)}</div>
   <div id="mgNav">${groupsNav(o,ctx)}</div>
   <div class="mgJump">
   <button type="button" class="minor mgReadPDF" aria-controls="pmResource">对读教材 PDF</button>
   ${pmUnit(o.u,I('circle-play',15)+' 课程视频 '+pmClock(o.u.start),'minor',true)}
   ${pmUnit(o.u,'读讲义','minor')}
   ${href(watch(o),'课堂板书','minor')}
   ${o.u.scope?href('major/syllabus/'+(pmCut(o.u.scope)?.chapter||o.n)+'/'+pmDash(o.u.scope),'大纲 '+esc(o.u.scope),'minor'):''}
   ${pdf([o],'精读题纸')}${pdf([o],'精读解析','minor',true)}</div>
   <details class="mgNotes"${db.notes[o.id]?.trim()?' open':''}><summary>${db.notes[o.id]?.trim()?'查看本题笔记':'记下疑问'} ${I('chevron-down',14)}</summary>${noteEditor(o.id,'记下难点、公式或易混条件…')}</details>
  </section>`
 }
 function panel(p,o,mode){
  const ctx=groupFor(mode)?mode:'';
  const raw=db.drafts[o.id]||'',prior=db.reviews[o.id]?.typed||'';
  return choice(p,o)+attempt(o,ctx,raw===prior?'':raw,prior)
 }
 function search(k){
  if(k!=='mgSearch')return false;
  const el=$('#mgList');if(el)el.innerHTML=catalog(groups[+params[1]-1]?.n||0);return true
 }
 const msg=(o,pass)=>pass?'通过 · 下次复习 '+db.reviews[o.id].next:'已加入错题本 · 可随时订正';
 function grade(o,pass,typed){
  const old=db.reviews[o.id],level=old?.level||0;
  const step=pass?(old?.day===dateKey()&&level?level:Math.min(5,level+1)):0;
  const days=[1,3,7,14,30,60][step];
  db.reviews[o.id]={day:dateKey(),typed,next:dateKey(days),level:step};
  db.pmGLast=o.id;
  if(db.drafts[o.id]===typed)delete db.drafts[o.id];
  rememberResult(o.id,pass,pass?'自评通过':'待巩固');
  tick('page',o.id)
 }
 function bind(){
  if($('#mgPaper'))return bindPaper($('#mgPaper'));
  const section=$('#mgStudy'),o=lookup.get(section?.dataset.qid);
  if(!o)return;
  if(db.pmGLast!==o.id){db.pmGLast=o.id;save()}
  const pdfButton=$('.mgReadPDF');
  if(pdfButton)pdfButton.onclick=e=>{e.preventDefault();const el=$('#pmResource');el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView?.({block:'center'})};
  const check=$('#mgCheck'),help=$('#mgHelp'),tip=$('#mgCloze'),draft=$('#mgDraft'),result=$('#mgResult');
  check.onclick=()=>{
   result.hidden=!result.hidden;
   check.setAttribute('aria-expanded',String(!result.hidden));
   check.textContent=result.hidden?'核对与解析':'先遮住答案';
   $('#mgSolution').innerHTML=result.hidden?'':answer(o,draft.value);
   if(!result.hidden){help.setAttribute('aria-expanded','false');tip.hidden=true;tip.querySelector('p').innerHTML=cloze(o)}
  };
  draft.oninput=()=>{if(!result.hidden)$('#mgSolution').innerHTML=answer(o,draft.value)};
  draft.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();check.click()}};
  help.onclick=()=>{
   if(!result.hidden)check.click();
   tip.hidden=!tip.hidden;help.setAttribute('aria-expanded',String(!tip.hidden));
   if(tip.hidden)tip.querySelector('p').innerHTML=cloze(o)
  };
  tip.onclick=e=>{
   const button=e.target.closest('[data-mg-reveal]');if(!button)return;
   const idx=Number(button.dataset.mgReveal),word=o.keys[idx],opened=button.getAttribute('aria-expanded')==='true';
   button.textContent=opened?(idx+1)+'　'+'＿'.repeat(Math.min(4,word.length)):word;
   button.setAttribute('aria-label',opened?'显示第 '+(idx+1)+' 空':word+'，点击遮住');
   button.setAttribute('aria-expanded',String(!opened))
  }
 }
 actions.mgScore=(id,b)=>{
  const o=lookup.get(id),box=b.closest('[data-mg-grade]'),pass=b.dataset.pass==='1';
  const screen=b.closest('.mgStudy'),stage=b.closest('#pmSlideContent');
  if(!o||!box||(!screen&&!stage)||screen&&($('#mgResult').hidden||screen.dataset.qid!==id))return;
  const raw=screen?$('#mgDraft').value:db.drafts[id]||'';
  grade(o,pass,raw);
  box.innerHTML=`<span role="status">${msg(o,pass)}</span>${screen?'<button class="minor" type="button" data-act="mgRedo">重练本题</button>':href(path(o),'精读与笔记','minor')}`;
  if(screen){
   $('#mgLabel').textContent=status(o);
   $('#mgNav').innerHTML=groupsNav(o,screen.dataset.ctx,true);
   $('#mgDraft').readOnly=true;$('#mgHelp').hidden=true;
   $('#mgNav a[data-mg-next]')?.focus({preventScroll:true})
  }else{
   stage.mgGraded?.(id,raw);
   const e=$('#pmLecturePage .mgLesson');if(e)e.outerHTML=lecture(o.u)
  }
  shell()
 };
 actions.mgRedo=()=>{render(false);$('#mgDraft')?.focus()};
 actions.mgClear=()=>{state.mgSearch='';state.mgArea='';state.mgMode='all';render(false)};
function slides(u){
  return list(u).flatMap(o=>{
   const pg=o.p+' 页',r=o.clean;
   const one=(label,body,ask)=>({label:'教材 '+pg+' · '+label,title:o.name,body,ask,pg:o,
    seconds:Math.max(7,Math.ceil(1.8+(body.join('').length+o.name.length)/4.9))});
   return [one('回忆',[o.prompt],true),one('解读',[r,o.reason],false)]
  })
 }
 function classroom(o,ask,prior,graded){
  const msg=graded?'<span class="mgMarkDone">已记录 · '+status(o)+'</span>':controls(o);
  const write=`<label class="pmCardWrite">写下你的思路<textarea rows="2" data-store="drafts" data-id="${o.id}" id="pmCardDraft" placeholder="口述或默写，下一页核对。" maxlength="4000">${esc(prior)}</textarea></label>`;
  return `<article class="pmRevealed mgBlackboard"><h2>${esc(o.name)}</h2>
   ${ask?`<p>${esc(o.prompt)}</p>${write}`:`<p>${colored(o.answer)}</p><p>${esc(o.reason)}</p>
    ${prior?`<div class="pmCardOwn"><b>我的作答</b><p>${esc(prior)}</p></div>`:''}
    <div class="mgStageFoot">${msg}${href(path(o),'教材 '+o.p+' 页 · 记笔记','minor')}</div>`}</article>`
 }
 const cardURL=o=>pmPublic+path(o);
 function singleMD(o){
  return '#### 教材 '+o.p+' 页　'+o.name+'\n\n'+o.prompt+'\n\n**参考作答**　'+o.answer+'\n\n**辨析**　'+o.reason+'\n\n[在线默写]('+cardURL(o)+')　·　[课堂板书]('+pmPublic+watch(o)+')\n\n'
 }
 function markdown(ls,paper=false,mode='mix'){
  const title='# 信息系统项目管理师 · '+(paper?(mode==='answers'?'逐页解析':'逐页默写'):'逐页精读')+'\n\n《信息系统项目管理师教程》第 4 版 · '+new Set(ls.map(o=>o.p)).size+' 个印刷页码 · '+ls.length+' 题。教材 PDF 页码为印刷页码加 15。题目和解析为原创，供自测。站内链接需登录本人账户。\n\n';
  const body=(ls,how)=>{
   let last=0;
   return ls.map(o=>{
    const h=o.n===last?'':'## '+pmCaption(o.n)+(how==='a'?' · 参考要点':'')+'\n\n';
    last=o.n;
    return h+'### ['+o.p+' 页　'+o.name+']('+cardURL(o)+')\n\n'+o.code+'　'+o.u.caption+'　·　[讲义]('+pmPublic+pmPath(o.u)+')　·　[微课 '+pmClock(o.u.start)+']('+pmPublic+pmPath(o.u,true)+')\n\n'+
    (how!=='a'?o.prompt+'\n\n':'')+(how==='q'?'填写　'+o.answer.replace(/【[^】]+】/g,'（　　　　）')+'\n\n答　＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿\n\n':'**参考作答**　'+o.answer+'\n\n**辨析**　'+o.reason+'\n\n')
   }).join('')
  };
  return title+(paper?steps(mode).map(h=>body(ls,h)).join('---\n\n'):body(ls,'full'))
 }
 function include(add){
  add('pm',base+'/paper','高项专题','逐页默写纸','逐页选印 打印 批注 错题本');
  add('pm',base,'高项专题','逐页精读','730 页 788 题 关键词 教材 默写 填空');
  for(const o of all)add('pm',path(o),'逐页精读',o.title,[o.code,o.u.caption,o.p+'页','PDF '+(o.p+15),o.prompt,o.clean,o.reason,local.data.pm?.notes?.[o.id]].join(' '))
 }
 function recover(d,data,set){
  for(const key of lookup.keys())set.add(key);
  if(lookup.has(data.pmGLast))d.pmGLast=data.pmGLast
 }
 const paperModes=[['questions','只打印题目'],['answers','只打印解析'],['mix','题目与解析']];
 const paperName=k=>k==='q'?'逐页默写':'参考作答与辨析';
 const paperLink=(k='all',m='questions')=>base+'/paper/'+k+'/'+m;
 const paperGroups=()=>[['all','全书 24 章'],['miss','待巩固'],['due','到期复习'],['left','未自评'],['note','有笔记'],['star','已收藏'],['ok','已通过'],...groups.map(g=>['c'+g.n,pmCaption(g.n)])];
 const steps=m=>m==='mix'?['q','a']:[m==='answers'?'a':'q'];
 const blanks=o=>esc(o.answer).replace(/【([^】]+)】/g,(_,w)=>'＿'.repeat(Math.max(3,Math.ceil(w.length*1.24))));
 const rowName=o=>o.p+(byPage.get(o.p).length>1?String.fromCharCode(64+o.slot):'');
 function paper(k='all',mode='questions'){
  const g=groupFor(k)||groupFor('all'),ls=g.list,t=g.label;
  const method=paperModes.find(([w])=>w===mode)?.[0]||'questions',opts=paperGroups();
  const s=opts.some(x=>x[0]===k)?k:opts.push([k,t])&&k;
  const doc=pmPrintData['major-margin'];
  return `<div class="cxNP"><div class="row between pmBack">${crumb(g.url,'返回'+(g.url===base?'逐页精读':esc(t)))}${href('major/print','打印中心','minor')}</div>`+
   heading('逐页默写纸','按章、学习日、考纲、错题或当前筛选范围打印。题号为教材印刷页码，同页多题以字母区分。',`<div class="buttons"><button class="btn" data-mg-md>${I('download',15)} Markdown</button><button class="btn primary" data-mg-print>${I('printer',15)} 打印</button></div>`)+
   `<div class="filterBar"><label class="select"><select id="mgRange" aria-label="选择题纸范围">${opts.map(([w,n])=>`<option value="${w}" ${s===w?'selected':''}>${esc(n)}</option>`).join('')}</select>${I('chevron-down',15)}</label>
    <div class="buttons">${paperModes.map(([a,name])=>href(paperLink(s,a),name,'btn small'+(method===a?' primary':''))).join('')}</div></div>
   <div class="buttons cxRange">${doc?pmPDF('major-margin',null,'整本 PDF · '+doc.pages+' 页','btn small'):''}
   ${doc&&/^(all|c\d+)$/.test(s)?steps(method).map(b=>pdf(ls,b==='a'?'解析 PDF':'默写 PDF','btn small',b==='a')).join(''):''}
   ${ls.length?href(path(pick(ls),s),'在线作答','btn small'):''}</div></div>
   <section class="panel cxPaper" id="mgPaper" data-scope="${s}" data-kind="${method}">${!ls.length?empty('当前范围内没有题目。',href(base,'回到逐页精读','btn')):steps(method).map(b=>`<article>
   <header><small>信息系统项目管理师　/　第 4 版　/　${esc(t)}</small><h2>${paperName(b)}　${ls.length} 题</h2><p class="pmHint">${b==='q'?'先口述，再填空。横线长度不代表字数。':'【】内标出关键词。同义说法请依题意判断。'}</p></header>
   ${ls.map((o,j)=>`<div class="cxPaperBox">${!j||ls[j-1].n!==o.n?`<h3>${esc(pmCaption(o.n))}</h3>`:''}
    <div class="row between"><b>${rowName(o)}　${esc(o.name)}</b>${href(path(o,s),'PDF '+(o.p+15)+'　·　'+o.code,'minor')}</div>
    <p>${esc(o.prompt)}</p>
    ${b==='q'?`<p class="mgWrite">${blanks(o)}</p><div class="wkLines">依据</div>`:`<p><b>作答</b>　${colored(o.answer)}</p><p><b>辨析</b>　${esc(o.reason)}</p><div class="buttons">${pmUnit(o.u,'讲义','minor')}${pmUnit(o.u,'微课 '+pmClock(o.u.start),'minor',true)}${href(watch(o),'课堂板书','minor')}</div>`}
    </div>`).join('')}</article>`).join('')}</section>`
 }
 function bindPaper(paperNode){
  const {scope,kind}=paperNode.dataset,ls=groupFor(scope)?.list||[];
  const md=$('[data-mg-md]'),printBtn=$('[data-mg-print]');
  md.disabled=printBtn.disabled=!ls.length;
  $('#mgRange').onchange=e=>go(paperLink(e.target.value,kind));
  md.onclick=()=>download('高项-逐页精读-'+scope+'-'+kind+'.md',markdown(ls,true,kind),'text/markdown;charset=utf-8');
  printBtn.onclick=()=>window.print()
 }
 const exportFile=(ls,paper=false)=>{
  if(ls?.length)download('高项-'+(paper?'逐页默写纸':'逐页精读')+'-'+ls[0].p+'至'+ls.at(-1).p+'页-'+ls.length+'题.md',markdown(ls,paper))
 };
 actions.mgMake=id=>exportFile(groups[+id-1]?.list||all,true);
 actions.mgExport=id=>exportFile(sliceRows(+id||0));
 return {home,paper,paperLink,rowName,include,all,byCode,byPage,list,groups,lookup,path,find,watch,chapter,search,recover,slides,classroom,lecture,panel,bind,syllabus,daily,dailyMD,base,day,markdown,singleMD,groupFor,pdf,price,grade,cloze}
})();
