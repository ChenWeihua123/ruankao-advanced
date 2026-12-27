'use strict';
/* 原创追问、章末导读与影片共享一道题的文字和书页。 */
const pmWorkshop=(()=>{
 const base='major/workshop',fps=12,lookup=new Map(),byCode=new Map();
 const films=pmWorkshopFilms.map(({n,seconds,items})=>{
  const file='workshop/e'+n,work=pmCh(n).work;
  const rows=items.map(([pg,unit,prompt,why,how,s,r,a,t,quiet,subs,reading],i)=>{
   const [book,ans]=work.bookTasks[i],u=pmFind(unit),code=pad(n)+'-'+pad(i+1),id='pmwk'+code;
   const kind=book.split(' · ')[0],title=code+'　'+book;
   const script=subs.map(row=>row[1]).join('');
   const o={id,i,n,code,workshop:true,u,work,pg,unit,book,reading,kind,ans,title,prompt,why,how,subs,script,quiet:!!quiet,start:s/fps,reveal:r/fps,review:a/fps,stop:t/fps};
   lookup.set(id,o);
   if(!byCode.has(unit))byCode.set(unit,[]);
   byCode.get(unit).push(o);
   return o
  });
  return {n,seconds,file,rows,work,title:PM.titles[n]}
 });
 const all=films.flatMap(f=>f.rows),totalTime=sum(films.map(v=>v.seconds)),film=n=>films[n-1];
 const modes=[['all','全部状态'],['left','还没自评'],['miss','待订正'],['star','已收藏'],['ok','已通过']];
 const res=o=>db.results[o.id],pending=o=>!res(o),bad=o=>!!res(o)?.miss,ok=o=>!!res(o)&&!bad(o),star=o=>!!db.stars[o.id];
 const filters={all:()=>true,left:pending,miss:bad,star,ok};
 const pick=(ls,m)=>ls.filter(filters[m]||filters.all);
 const count=a=>({pass:a.filter(ok).length,miss:a.filter(bad).length,done:a.filter(x=>!pending(x)).length});
 const label=o=>bad(o)?'待订正':pending(o)?db.drafts[o.id]?.trim()?'有草稿':'未自评':res(o).wrong?'已订正':'已通过';
 const first=a=>a.find(pending)||a.find(bad)||a[0];
 const after=(ls,o)=>ls.find(v=>all.indexOf(v)>all.indexOf(o))||ls.find(v=>v!==o);
 const chapter=n=>base+'/'+n,play=(f,o)=>chapter(f.n)+'/film'+(o?'/'+(o.i+1):'');
 const path=(o,m='')=>chapter(o.n)+'/'+(o.i+1)+(m&&m!=='all'?'/'+m:'');
 const number=o=>'第 '+(o.i+1)+' 题',source=o=>'教材第 '+o.pg+' 页',cue=o=>pmClock(o.start);
 const link=(n,i,txt='练追问',cls='minor')=>film(n)?.rows[i]?href(path(film(n).rows[i]),txt,cls):'';
 const chapterLink=(n,cls='pmPair')=>film(n)?href(chapter(n),'章末讲评 · '+film(n).rows.length+' 题',cls):'';
 const switcher=(n,video=false)=>`<label class="select"><select aria-label="切换章节" id="wkChapter" data-play="${+video}">${films.map(f=>`<option value="${f.n}" ${f.n===n?'selected':''}>${esc(pmCaption(f.n))}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const head=(n,video=false)=>`<div class="row between pmBack">${crumb(base,'章末讲评')}${switcher(n,video)}</div>`;
 const numbers=ls=>{
  const w=count(ls);
  return `<div class="cxNumbers"><div><strong>${w.pass}<span> / ${ls.length}</span></strong>已通过</div>${meter(w.pass,ls.length)}<span>${w.miss} 待订正　·　${ls.length-w.done} 未自评</span></div>`
 };
 function row(o,mode='',compact=false){
  const ico=I(bad(o)?'rotate-ccw':ok(o)?'circle-check':'circle',16);
  return href(path(o,mode),`${ico}<span><small>${o.code}　原书${esc(o.kind)}　·　${o.pg} 页</small>${esc(o.prompt)}</span><small>${label(o)}</small>`,compact?'wkRow wkTight':'wkRow')
 }
 const partList=pmAreas.filter(([,a])=>a<=24);
 function catalog(){
  const m=state.wkMode||'all',area=partList.find(([k])=>k===state.wkPart),q=state.wkQuery?.trim()||'';
  const active=!!q||m!=='all'||!!area;
  let total=0;
  const html=films.map(f=>{
   if(area&&(f.n<area[1]||f.n>area[2]))return '';
   const ls=pick(f.rows,m).filter(o=>!q||match([o.code,o.book,pmCaption(f.n),o.pg,o.pg+15+' PDF',o.unit,o.u.caption,o.prompt,o.why,o.how,o.ans,o.reading,db.notes[o.id]].join(' '),q));
   if(!ls.length)return '';
   const {pass,miss}=count(f.rows);total+=ls.length;
   return `<section class="cxLibRow">
    <div class="cxChapter"><span class="cxNo">${pad(f.n)}</span>
    ${href(chapter(f.n),`<b>${esc(f.title)}</b><small>${pass} / ${f.rows.length} 已通过　·　${duration(f.seconds)}${miss?'　·　'+miss+' 待订正':''}</small>`,'cxChapTitle')}
    <div class="buttons">${href(play(f),I('circle-play',15)+' 连播','btn small')}${href(path(first(ls),m),pending(first(ls))?'去练习':'再练习','btn small')}</div></div>
    <details class="cxListing" ${active?'open':''}><summary>${active?'匹配 ':'展开 '}${ls.length} 道追问</summary><div>${ls.map(o=>row(o,m,true)).join('')}</div></details>
   </section>`
  }).join('');
  return `${active?`<div class="row between cxListHead"><span class="pmMeta" role="status">匹配 ${total} 道追问</span><button class="minor" data-act="wkReset">清除筛选</button></div>`:''}${total?`<div class="panel">${html}</div>`:empty('没有符合条件的追问','换个关键词或筛选条件。')}`
 }
 function home(){
  const recent=lookup.get(db.pmWLast),o=recent&&(!res(recent)||bad(recent))?recent:first(all),f=film(db.pmWWatch)||film(o.n),miss=all.filter(bad),unvoiced=all.filter(v=>v.quiet);
  return pmHead('workshop','章末讲评','第四版教材 24 章 · '+all.length+' 道原创追问 · '+pmLong(totalTime)+'，含读题与板书')+
   `<section class="panel cxResume"><div><span class="pmMeta">${pending(o)?'下一道追问':bad(o)?'再练一次':'全书回顾'}　·　第 ${o.n} 章　·　${source(o)}</span>
    <h2>${esc(o.prompt)}</h2>
    <div class="buttons">${href(path(o),'写下答案','btn primary')}${href(play(f),I('play',15)+' '+(db.pmWAt[f.n]?'续看 '+pmClock(db.pmWAt[f.n]):'连播第 '+f.n+' 章'),'btn')}${miss.length?href(path(miss[0],'miss'),'订正 '+miss.length+' 题','btn'):''}</div></div>${numbers(all)}</section>
    <div class="row between cxListHead"><h2>按教材题序学</h2><div class="buttons">${href(base+'/paper','题纸与解析','minor')}${href('major/page','按页查课','minor')}</div></div>
    <p class="wkIntro">先用新情境检验理解，再核对教材解法。没有教材也能练习。原书选择题的字母仅对应第四版选项，原题和图表请翻到标注页。</p>
    <div class="pmSearch cxFilter">${queryBox('wkQuery','搜页码、题号、讲义编号或关键词')}${select('wkPart',[['','全部模块'],...partList.map(([k,a,b,t])=>[k,t])],state.wkPart||'','知识模块')}${select('wkMode',modes,state.wkMode||'all','自评状态')}</div>
    <div id="wkCatalog">${catalog()}</div>
    <p class="pmHint">自评以最近一次为准。“需再练”会加入错题本。听讲、查答案不会覆盖记录。${unvoiced.length?'其中 '+unvoiced.map(v=>v.code).join('、')+' 使用文字板书讲评。':''}</p>`
 }
 actions.wkReset=()=>{state.wkMode='all';state.wkPart=state.wkQuery='';render(false)};
function chapterPage(f){
  const o=first(f.rows),n=f.n,work=f.work,miss=f.rows.filter(bad),at=db.pmWAt[n];
  return head(n)+`<section class="panel cxResume"><div><span class="pmMeta">章末讲评　·　教材第 ${work.page}${work.end>work.page?'–'+work.end:''} 页　·　${duration(f.seconds)}</span>
   <h1 class="wkTitle">${esc(pmCaption(n))}</h1><div class="buttons">${href(path(o),pending(o)?'写答案':'重练','btn primary')}
   ${href(play(f),I('play',15)+' '+(at?'续看 '+pmClock(at):'连播讲评'),'btn')}
   ${href(base+'/paper/'+n,'本章题纸','btn')}${miss.length?href(path(miss[0],'retry'),'本章订正 '+miss.length+' 题','btn'):''}</div></div>
   ${numbers(f.rows)}</section>
   <div class="pmGrid"><section class="panel pmData">
   <div class="row between"><h2>选一道练习</h2><small>按原书题序</small></div>
   ${f.rows.map(v=>row(v)).join('')}</section><aside class="pmAside stack">
   <section class="panel pmData"><h2>边读边练</h2>
    <p class="desc">每个题号对应一道原创追问。原书案例中的多个小问可能分开讲。先尝试写出依据，再对照书里的提问和选项。</p>
    ${pmUnit(work,'章末原练习导读','pmPair')}${href(pmPageIndex(work.page),'定位教材页码','pmPair')}
    ${href(pmChapter(n),'回到章节课程','pmPair')}${href('major/clinic/'+n,'考点辨析课','pmPair')}
    ${pmLabList(work).map(([name,url])=>href(url,'动手算 · '+name,'pmPair')).join('')}
    ${pmBookLink([work],'章末导读 PDF','pmPair')}
   </section>
   <div class="buttons">${n>1?href(chapter(n-1),'上一章','btn'):''}${n<24?href(chapter(n+1),'下一章','btn'):href(base,'回到目录','btn')}</div>
   </aside></div>`
 }
 const sheet=(o,ans=false,cls='pmPair')=>pmPDF('major-workshop',[[pmPrintData['major-workshop'].items[o.code][+ans]]],ans?'本题讲评 PDF':'本题题纸 PDF',cls);
 const bookText=o=>`<div class="wkSource"><div class="row between"><b>原书对照　${esc(o.book)}</b>${href(pmPageIndex(o.pg),source(o),'minor')}</div>
    <p>${esc(o.ans)}</p><small>原题按第四版题序查阅。${o.book.startsWith('选择')?'字母对应书中选项。':''}配套 PDF 第 ${o.pg+15} 页。</small></div>`;
 const points=o=>`<div class="wkSteps"><div><small>01　判断依据</small><p>${esc(o.why)}</p></div><div><small>02　得出结论</small><p>${esc(o.how)}</p></div></div>`;
 const subs=o=>`<div class="wkTranscript">${o.subs.map(([t,l])=>`<button data-cx-at="${t/fps}"><small>${pmClock(t/fps)}</small>${esc(l)}</button>`).join('')}</div>`;
 const study=o=>`<div class="buttons cxStudy">${pmUnit(o.u,I('book-open',15)+' 讲义 '+o.unit,'btn small')}
    ${pmUnit(o.u,I('circle-play',15)+' 教材微课','btn small',true)}${pmClinic.link(o.u,'随堂辨析','btn small')}
    ${pmBookLink([o.u],'精讲 PDF','btn small')}
    ${pmLabList(o.u).map(([n,url])=>href(url,'动手算 · '+n,'btn small')).join('')}</div>`;
 const queue=(o,m)=>m==='retry'?film(o.n).rows.filter(bad):m&&filters[m]&&m!=='all'?pick(all,m):film(o.n).rows;
 const queueTitle=(o,m)=>m==='retry'?'本章订正':m&&m!=='all'&&filters[m]?'全书 · '+modes.find(([k])=>k===m)[1]:'第 '+o.n+' 章';
 const jumpList=(o,m)=>{
  const ls=queue(o,m),seq=ls.length<=30?ls:ls.filter(x=>x.n===o.n);
  const v=after(ls,o),text=m&&m!=='all'?'下一道'+(m==='retry'?'错题':''):'下一题';
  return `<div class="row between wkRun"><h2>${esc(queueTitle(o,m))}</h2><small>共 ${ls.length} 题</small></div>
   ${seq.length?`<div class="wkDots">${seq.map(t=>href(path(t,m),t.code,'wkDot '+(bad(t)?'bad':ok(t)?'ok':''),'aria-current="'+(t===o)+'" title="'+esc(label(t)+' · '+t.prompt)+'"')).join('')}</div>`:''}
   ${ls.length>30?'<small>只列出本章题号</small>':''}
   ${!ls.length?'<p class="wkIntro">已完成这组练习。</p>':''}
   ${v&&m&&m!=='all'?href(path(v,m),text+'　'+v.code,'pmPair'):''}${href(chapter(o.n),'本章讲评目录','pmPair')}${href(base,'全部章节','pmPair')}`
 };
 function navigation(o,m){
  const a=queue(o,m),direct=!m||m==='all',v=direct?all[all.indexOf(o)+1]:after(a,o),b=direct?all[all.indexOf(o)-1]:null;
  const next=v?href(path(v,m),(v.n!==o.n?'第 '+v.n+' 章　':'')+'下一题 '+I('chevron-right',16),'btn'):href(base,direct?'回到目录':'完成这组','btn');
  return `<div class="buttons">${b?href(path(b),I('chevron-left',16)+' 上一题','btn'):''}${next}</div>`
 }
 function gradeButtons(o){
  return `<p class="pmHint">对照两步要点，只判断自己的理由和结论。原书题干可能不同。</p>
   <div class="buttons">
    <button class="btn primary" data-wk-grade="ok">${I('check',16)} 能独立作答</button>
    <button class="btn" data-wk-grade="miss">${I('rotate-ccw',16)} 需再练</button></div>`
 }
 function exercise(o,m){
  const f=film(o.n),answer=`<article class="wkCheck">
   ${points(o)}
   <p class="wkExplain">${esc(o.reading)}</p>
   <div class="buttons">${href(play(f,o),I('play',16)+' '+(o.quiet?'复看板书':'听本题讲评')+'　'+cue(o),'btn small')}${sheet(o,true,'btn small')}${pmUnit(o.work,'查本章导读','minor')}</div>
   ${bookText(o)}
   <div id="wkGrades">${gradeButtons(o)}</div><p id="wkSaved" class="pmHint" role="status"></p>
   <div class="wkMore"><h3>${esc(o.u.caption)}</h3>${study(o)}</div>
   </article>`;
  return `<div class="row between pmBack">${crumb(chapter(o.n),'第 '+o.n+' 章讲评')}${href(base,'全部章节','minor')}</div>
   <div class="pmGrid" id="wkQuiz" data-id="${o.id}" data-mode="${m}">
    <div class="stack">
    <section class="panel pmData">
     <div class="row between"><span class="pmMeta">原创追问　${o.code}　·　${source(o)}　·　原书${esc(o.kind)}</span>${heart(o.id)}</div>
     <h1 class="wkPrompt">${esc(o.prompt)}</h1>
     <label class="wkWrite"><span class="row between">我的思路<small>自动保存在此浏览器</small></span>
     <textarea data-store="drafts" data-id="${o.id}" rows="4" maxlength="5000" placeholder="写下关键条件、判断依据和结论。也可以先口述，再打开讲解。">${esc(db.drafts[o.id])}</textarea></label>
     <div class="row between wkReveal"><button class="btn primary" data-wk-show aria-controls="wkAnswer" aria-expanded="false">分步核对 ${I('chevron-down',15)}</button>
       <span class="pmHint" id="wkLabel">${label(o)}</span></div>
     <div id="wkAnswer" hidden>${answer}</div>
     <div class="wkBottom" id="wkNext">${navigation(o,m)}</div>
    </section>
    <section class="panel pmData">${noteEditor(o.id,'哪一个条件改变了判断？下次如何识别？')}</section>
    </div>
    <aside class="pmAside stack"><section class="panel pmData" id="wkSequence">${jumpList(o,m)}</section><section class="panel pmData"><h2>对照教材</h2>
     <p class="desc">本题换了情境。展开核对后可见原书解法和对应小节。看视频不会更改自评。</p>
     ${href(pmPageIndex(o.pg),'翻到第 '+o.pg+' 页','pmPair')}${href(play(f,o),(o.quiet?'看文字板书':'播放讲评')+'　'+cue(o),'pmPair')}
     ${sheet(o)}${href(base+'/paper/'+o.n,'打印本章题纸','pmPair')}
    </section></aside>
   </div>`
 }
 function bindExercise(root){
  const o=lookup.get(root.dataset.id),m=root.dataset.mode,b=$('[data-wk-show]',root),q=$('#wkAnswer',root);
  db.pmWLast=o.id;save();
  let recorded=false;
  b.onclick=()=>{
   q.hidden=!q.hidden;b.setAttribute('aria-expanded',String(!q.hidden));
   b.innerHTML=q.hidden?'分步核对 '+I('chevron-down',15):'收起讲解 '+I('chevron-up',15);
   if(!q.hidden&&q.getBoundingClientRect().top>innerHeight-150)b.scrollIntoView({block:'start'})
  };
  for(const v of $$('[data-wk-grade]',root))v.onclick=()=>{
   if(q.hidden||recorded)return;
   recorded=true;
   const pass=v.dataset.wkGrade==='ok';
   rememberResult(o.id,pass,pass?'自评通过':'需再练');
   tick('workshop',o.id);
   $('#wkLabel',root).textContent=label(o);
   $('#wkSaved',root).textContent=pass?'已保存本次自评。':'已记入错题本。写下错因，稍后再练一次。';
   $('#wkNext',root).innerHTML=navigation(o,m);
   $('#wkSequence',root).innerHTML=jumpList(o,m);
   $('#wkGrades',root).innerHTML=`<div class="buttons">${navigation(o,m)}<button class="minor" id="wkAgain">再答本题</button></div>`;
   $('#wkNext',root).hidden=true;
   $('#wkAgain',root).onclick=()=>render();
   b.addEventListener('click',()=>{$('#wkNext',root).hidden=!q.hidden})
  }
 }
function caption(o,shown,review){
  return `<div class="cxFilmCaption">
   <div class="row between"><b>${esc(o.code+'　原书'+(shown?o.book:o.kind))}　${o.quiet?'文字讲评':''}</b>${href(path(o),'单题作答','btn small')}</div>
   <p>${esc(o.prompt)}</p>${shown?points(o):'<p class="pmHint">试着说出依据。看讲评不会改动自评。</p>'}
   ${review?bookText(o):''}${shown?study(o):''}
   </div>`
 }
 function videoPage(f,idx){
  const where=f.rows[+idx-1],start=where?where.start:db.pmWAt[f.n]||0;
  const a=f.rows.findLast(x=>x.start<=start)||f.rows[0];
  return head(f.n,true)+`<div class="cxTop row between">
  <div><span class="pmMeta">章末连播　·　${f.rows.length} 题　·　${duration(f.seconds)}</span>
  <h1>${esc(pmCaption(f.n))}</h1></div>
  <div class="buttons">${href(chapter(f.n),'本章练习','btn')}${href(base+'/paper/'+f.n,'本章题纸','btn')}</div></div>
  <div id="wkFull" class="pmGrid" data-n="${f.n}" data-from="${start}" data-manual="${where?1:0}">
   <div class="stack">
    <div class="panel cxFilm">
     ${pmClinic.filmel(f,false,'章末讲评')}
     <div class="cxStepper">
      <div class="buttons"><button class="btn small" data-cx-step="prev" ${a.i===0?'disabled':''}>上一题</button><button class="btn small" data-cx-step="repeat">重读本题</button><button class="btn small" data-cx-step="reveal">看讲评</button><button class="btn small" data-cx-step="review">原书对照</button><button class="btn small" data-cx-step="next" ${a.i===f.rows.length-1?'disabled':''}>下一题</button></div>
      <label><input type="checkbox" data-cx-pause ${db.pmWPause?'checked':''}> 揭晓前暂停</label>
     </div>
     ${pmClinic.tools(f,a,'章末讲评')}
     <p id="cxMotion" class="pmHint" role="status">${where?'从 '+cue(a)+' 开始':start?'上次看到 '+pmClock(start):'先看原创追问，再对照原书。画面内有中文字幕。'}</p>
     <div id="cxNow">${caption(a,start>=a.reveal,start>=a.review)}</div>
    </div>
    <details class="panel pmData cxScript">
     <summary>全部追问、逐句字幕和教材解法</summary>
     ${f.rows.map(v=>`<div class="cxRead">
      <button class="minor" data-cx-at="${v.start}">${I('play',14)} ${cue(v)}　${esc(v.title)}</button>
      <h3>${esc(v.prompt)}</h3>${points(v)}
      <p class="pmHint">${v.quiet?'文字讲评':'点字幕可跳转'}</p>${subs(v)}
      ${bookText(v)}${href(path(v),'单独练这道题','minor')}</div>`).join('')}
    </details>
    <div class="buttons">${f.n>1?href(play(film(f.n-1)),'上一章','btn'):''}${f.n<24?href(play(film(f.n+1)),'下一章','btn'):href(base,'回到章末讲评','btn')}</div>
   </div><aside class="panel pmData"><h2>按题定位</h2>
   <div class="cxCues">${f.rows.map(v=>`<button data-cx-at="${v.start}" aria-current="${v===a}"><span>${v.code}　${esc(v.prompt)}</span><small>${cue(v)}</small></button>`).join('')}</div></aside>
  </div>`
 }
 function daily(d){
  return d.list.filter(u=>u.exercise&&film(u.chapter)).map(v=>{
   const f=film(v.chapter),a=count(f.rows);
   return href(chapter(f.n),`<span>${I('book-open',16)} 加练　章末追问 · 第 ${f.n} 章</span><small>通过 ${a.pass} / ${f.rows.length}</small>`,'pmPair')
  }).join('')
 }
 function forUnit(u){
  if(u.exercise)return chapterLink(u.chapter);
  const a=byCode.get(u.code);
  if(!a)return '';
  return `<details class="wkConnect"><summary>章末追问 · ${a.length} 题</summary>${a.map(o=>href(path(o),o.code+'　'+esc(o.prompt),'pmPair')).join('')}</details>`
 }
 function page(n){
  const a=all.filter(v=>v.pg===n);
  if(!a.length)return '';
  return `<section class="panel pmData"><div class="row between"><h2>本页章末讲评</h2>${href(play(film(a[0].n),a[0]),I('play',15)+' 从这里连播','minor')}</div><p class="pmHint">按教材题序排列，先用新情境作答。</p>${a.map(v=>row(v)).join('')}</section>`
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  d.pmWPause=data.pmWPause===true;
  if(lookup.has(data.pmWLast))d.pmWLast=data.pmWLast;
  for(const f of films){
   const t=data.pmWAt?.[f.n];
   if(Number.isFinite(t)&&t>=0&&t<f.seconds)d.pmWAt[f.n]=t;
   if(data.pmWWatch===f.n)d.pmWWatch=f.n
  }
 }
 function include(add){
  add('pm',base,'高项专题','章末讲评','24 章 238 题 章末练习 对照原书 追问');
  add('pm',base+'/paper','高项专题','章末追问题纸','练习册 章末解法 参考答案');
  for(const o of all)add('pm',path(o),'章末追问',o.title+'　'+o.prompt,[o.how,o.why,o.ans,o.reading,o.unit,o.u.caption,PM.titles[o.n],o.pg,local.data.pm?.notes?.[o.id]].join(' '))
 }
 function search(k){
  if(k!=='wkQuery'||!$('#wkCatalog'))return false;
  $('#wkCatalog').innerHTML=catalog();return true
 }
 function view(n,i,m){
  if(n==='paper')return paper(i,m);
  const f=film(+n);
  if(!f)return home();
  if(i==='film')return videoPage(f,m);
  const o=f.rows[+i-1];
  return o?exercise(o,[...modes.map(([k])=>k),'retry'].includes(m)?m:''):chapterPage(f)
 }
 function bind(){
  const q=$('#wkQuiz'),full=$('#wkFull'),chapterPicker=$('#wkChapter');
  if(chapterPicker)chapterPicker.onchange=()=>go(+chapterPicker.dataset.play?play(film(+chapterPicker.value)):chapter(+chapterPicker.value));
  if(q)bindExercise(q);
  if(full)pmClinic.bindFilm(full,{series:film,caption,storage:'pmW'});
  const p=$('#wkPaper');if(p)bindPaper(p)
 }
const subset=k=>film(+k)?.rows||(k==='miss'?all.filter(bad):k==='star'?all.filter(star):k==='left'?all.filter(pending):all);
 const printModes=[['questions','空白题纸'],['answers','讲评与对照'],['mix','题纸和讲评']];
 const blocks=m=>m==='answers'?['a']:m==='mix'?['q','a']:['q'];
 const paperTitle=k=>k==='q'?'章末追问':'两步讲评与教材对照';
 function exportSet(a,m){
  const sections=blocks(m).map(k=>'## '+paperTitle(k)+'\n\n'+a.map((o,i)=>{
   const header=(!i||a[i-1].n!==o.n?'### '+pmCaption(o.n)+'\n\n':'')+'#### ['+o.code+']('+pmPublic+path(o)+')　原书'+(k==='q'?o.kind:o.book)+'　·　'+source(o)+'\n\n';
   return header+o.prompt+'\n\n'+(k==='q'?'思路　______________________\n\n结论　______________________\n\n':'1. '+o.why+'\n2. '+o.how+'\n\n'+o.reading+'\n\n**教材对照**　'+o.ans+'\n\n[从 '+cue(o)+' 看讲评]('+pmPublic+play(film(o.n),o)+')　['+o.unit+' 讲义]('+pmPublic+pmPath(o.u)+')　[原书第 '+o.pg+' 页]('+pmPublic+pmPageIndex(o.pg)+')\n\n')
  }).join(''));
  return '# 信息系统项目管理师 · 章末讲评\n\n原创追问 '+a.length+' 题。教材对照按第四版题序编写，原书选项和图表请查教材。\n\n'+sections.join('---\n\n')
 }
 function paper(key,method){
  const ranges=[['all','全部章节'],['miss','待订正'],['star','已收藏'],['left','未自评'],...films.map(t=>[String(t.n),pmCaption(t.n)])];
  const [k,t]=ranges.find(([w])=>w===key)||ranges[0];
  const a=subset(k),m=printModes.find(([w])=>w===method)?.[0]||'questions',pdf=pmPrintData['major-workshop'];
  return `<div class="cxNP"><div class="row between pmBack">${crumb(base,'章末讲评')}${href('major/print','资料中心','minor')}</div>`+
    heading('章末题纸与讲评','按章、错题或收藏选题。空白题纸只显示原创追问，讲评页另附教材对照。',`<div class="buttons"><button class="btn" data-wk-md>${I('download',15)} Markdown</button><button class="btn primary" data-wk-print>${I('printer',15)} 打印</button></div>`)+
    `<div class="filterBar"><label class="select"><select id="wkScope" aria-label="选择题纸范围">${ranges.map(([w,text])=>`<option value="${w}" ${k===w?'selected':''}>${esc(text)}</option>`).join('')}</select>${I('chevron-down',15)}</label>
     <div class="buttons">${printModes.map(([p,txt])=>href(base+'/paper/'+k+'/'+p,txt,'btn small'+(m===p?' primary':''))).join('')}</div></div>
    ${pdf?`<div class="buttons cxRange">${pmPDF('major-workshop',null,'整本 PDF · '+pdf.pages+' 页','btn small')}
    ${film(+k)?blocks(m).map(b=>pmPDF('major-workshop',[pdf.chapters[k][b]],b==='a'?'本章讲评 PDF':'本章题纸 PDF','btn small')).join(''):''}</div>`:''}</div>
    <section class="panel cxPaper" id="wkPaper" data-scope="${k}" data-kind="${m}">${!a.length?empty('选定范围内没有追问。',href(base,'回到章末讲评','btn')):blocks(m).map(b=>`<article>
     <header><small>信息系统项目管理师 · 第四版　/　${esc(t)}</small><h2>${paperTitle(b)}　${a.length} 题</h2><p class="pmHint">${b==='q'?'先写结论，再给出关键条件或计算过程。':'原书选项与图表请查教材。选择题字母只对应原书。'}</p></header>
     ${a.map((o,j)=>`<div class="cxPaperBox">
      ${j===0||a[j-1].n!==o.n?`<h3>${esc(pmCaption(o.n))}</h3>`:''}
      <div class="row between"><b>${o.code}　原书${esc(b==='q'?o.kind:o.book)}</b>${href(b==='q'?path(o):play(film(o.n),o),source(o)+'　·　'+cue(o),'minor')}</div>
      <p>${esc(o.prompt)}</p>${b==='q'?'<div class="wkLines">思路</div><div class="wkLines">结论</div>':`<p><b>判断</b>　${esc(o.why)}　→　${esc(o.how)}</p><p><b>讲评</b>　${esc(o.reading)}</p><p><b>教材对照</b>　${esc(o.ans)}</p>`}
     </div>`).join('')}</article>`).join('')}</section>`
 }
 function bindPaper(p){
  const {scope,kind}=p.dataset,rows=subset(scope),md=$('[data-wk-md]'),printBtn=$('[data-wk-print]');
  md.disabled=printBtn.disabled=!rows.length;
  $('#wkScope').onchange=e=>go(base+'/paper/'+e.target.value+'/'+kind);
  md.onclick=()=>download('高项-章末讲评-'+scope+'-'+kind+'.md',exportSet(rows,kind),'text/markdown;charset=utf-8');
  printBtn.onclick=()=>window.print()
 }
 return {base,films,film,all,totalTime,lookup,byCode,chapter,chapterLink,sheet,path,play,link,view,bind,search,include,recover,page,daily,forUnit,exportSet}
})();
