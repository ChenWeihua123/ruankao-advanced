'use strict';
/* 同一组时间码驱动整章视频、逐题作答、清单与打印。题号始终沿用教材单元。 */
const pmClinic=(()=>{
 const base='major/clinic',abc='ABC',fps=12;
 const byCode=new Map(),lookup=new Map();
 const films=pmClinicFilms.map(({n,seconds,items})=>{
  const file='clinic/c'+n;
  const rows=items.map(([code,page,q,options,key,clue,ex,s,r,t,script],i)=>{
   const u=pmFind(code),id='pmcx'+pmDash(code),title=code+'　'+(u.exercise?'本章练习':u.caption);
   const o={code,page,prompt:q,options,key,clue,ex,script,u,id,i,n,title,clinic:true,start:s/fps,reveal:r/fps,stop:t/fps};
   byCode.set(code,o);lookup.set(id,o);return o
  });
  return {n,file,seconds,rows,title:PM.titles[n]}
 });
 const all=films.flatMap(g=>g.rows),totalTime=sum(films.map(g=>g.seconds));
 const res=v=>db.results[v.id],pending=v=>!res(v),bad=v=>!!res(v)?.miss,
       good=v=>!!res(v)&&!bad(v),star=v=>!!db.stars[v.id];
 const count=a=>({done:a.filter(v=>!pending(v)).length,right:a.filter(good).length,miss:a.filter(bad).length});
 const label=v=>pending(v)?'未答':bad(v)?'待订正':res(v).wrong?'已订正':'已答对';
 const film=n=>films[n-1];
 const blind=v=>v.code+'　'+(v.u.exercise?'章节练习':'考点辨析');
 const print=(rows,tag,i=0,cls='btn small')=>pmPDF('major-clinic',rows.map(r=>[pmPrintData['major-clinic'].items[pmDash(r.code)][i]]),tag,cls);
 const modeList=[['all','全部题目'],['left','尚未作答'],['miss','待订正'],['star','已收藏']];
 const path=(o,mode='')=>base+'/'+o.n+'/'+pmDash(o.code)+(mode&&mode!=='all'?'/'+mode:'');
 const play=(f,o)=>base+'/'+f.n+'/film'+(o?'/'+pmDash(o.code):'');
 const link=(u,name,cls='pmPair')=>href(path(byCode.get(u.code)),name,cls);
 const source=o=>o.page?'教材第 '+o.page+' 页':'大纲第 '+o.n+' 项';
 const cue=o=>pmClock(o.start);
 const iconDone=v=>I(bad(v)?'rotate-ccw':pending(v)?'circle':'circle-check',16);
 const rootrow=(n,where='高项专题')=>`<div class="row between pmBack">${crumb(base,'考点辨析课')}${href(pmChapter(n),where==='高项专题'?pmCaption(n):where,'minor')}</div>`;
 const maps=(o,namesOnly=false)=>{
  const u=o.u;
  return `<div class="buttons cxStudy">
  ${pmUnit(u,I('book-open',15)+' 读讲义','btn small')}
  ${pmUnit(u,I('circle-play',15)+' 教材微课','btn small',true)}
  ${href(pmDrillPath(u,u.chapter,'all'),I('brain',15)+' 默写','btn small')}
  ${o.page?href('major/page/'+o.page,source(o),'btn small'):href('major/syllabus/'+o.n,source(o),'btn small')}
  ${namesOnly?'':pmBookLink([u],'精讲 PDF','btn small')}</div>`
 };
 const topics=(a,mode)=>a.filter(mode==='miss'?bad:mode==='left'?pending:mode==='star'?star:()=>true);
 const nextOpen=a=>a.find(pending)||a.find(bad)||a[0];
 const dayContext=(n,j)=>'d'+n+'_'+j;
 function daily(n,d){
  const a=d.list.map(u=>byCode.get(u.code)),t=count(a);
  return href(path(nextOpen(a),dayContext(n,d.day)),`<span>${I('circle-play',16)} 辨析课　今天的 ${a.length} 题</span><small>已答 ${t.done} / ${a.length}</small>`,'pmPair')+href(base+'/paper/'+dayContext(n,d.day),'今日辨析题纸与答案','pmPair')+href(sheetPath(dayContext(n,d.day)),'录入今日答卷','pmPair')
 }
 function collect(o,mode){
  const day=/^d(30|60)_(\d{1,2})$/.exec(mode);
  if(day&&+day[2]>0&&+day[2]<=+day[1]){
   const d=pmBuildDays(+day[1])[+day[2]-1],rows=d.list.map(u=>byCode.get(u.code));
   if(rows.includes(o))return {rows,mode,name:'第 '+d.day+' 天 · '+day[1]+' 天计划',back:pmDayPath(+day[1],d.day)}
  }
  if(mode&&mode!=='all'&&modeList.some(a=>a[0]===mode)){
   const rows=all.filter(v=>v===o||topics([v],mode).length);
   return {rows,mode,name:'全书 · '+modeList.find(t=>t[0]===mode)[1],back:base}
  }
  return {rows:film(o.n).rows,mode:'',name:pmCaption(o.n),back:pmChapter(o.n)}
 }
 function active(){
  const v=lookup.get(db.pmClinicLast);
  if(!v)return nextOpen(all);
  if(!good(v))return v;
  const j=all.indexOf(v),cycle=all.slice(j+1).concat(all.slice(0,j));
  return cycle.find(pending)||cycle.find(bad)||v
 }
 function tally(a){
  const {done,right,miss}=count(a);
  return `<div class="cxNumbers"><div><strong>${done}<span> / ${a.length}</span></strong> 已作答</div>${meter(done,a.length)}
  <span>${done?'最近一次答对 '+right+' 题 · 待订正 '+miss+' 题':'作答后自动收录错题'}</span></div>`
 }
 function catalog(){
  const m=state.cxMode||'all',k=state.cxQuery||'',part=state.cxPart||'',found=[];
  const a=films.filter(f=>!part||pmAreas.some(([key,x,y])=>key===part&&f.n>=x&&f.n<=y));
  for(const f of a){
   const rows=topics(f.rows,m).filter(o=>match([f.title,o.title,o.code,o.page,o.prompt,...o.options,o.clue,o.ex].join(' '),k));
   if(!rows.length)continue;
   const {done,miss}=count(f.rows),next=nextOpen(rows);
   found.push(`<div class="cxLibRow">
   <div class="cxChapter">
    <span class="cxNo">${pad(f.n)}</span>
    ${href(path(next,m),`<b>${esc(f.title)}</b><small>${f.rows.length} 题　·　${duration(f.seconds)}　·　已答 ${done} 题${miss?'　·　'+miss+' 待订正':''}</small>`,'cxChapTitle')}
    <div class="buttons">
    ${href(play(f),I('play',14)+' 连播','btn small')}
    ${href(path(next,m),m==='miss'?'重做':m!=='all'||k?'练习':done===f.rows.length?'重练':done?'继续答题':'开始答题','btn small')}
    </div>
   </div>
   <details class="cxListing" ${k||m!=='all'?'open':''}><summary>${k||m!=='all'?'匹配 '+rows.length+' 题':'展开题目'}</summary>
   <div>${rows.map(v=>href(path(v,m),`${iconDone(v)}<span>${esc(v.code)}　${esc(v.prompt)}</span><small>${label(v)}</small>`)).join('')}</div></details>
   </div>`)
  }
  return found.length?`<div class="panel cxLibrary">${found.join('')}</div>`:empty(m==='miss'&&!k&&!part?'没有需要订正的辨析题。':'当前条件下没有找到题目。','<button class="btn" data-act="cxClear">查看全部</button>','book-open')
 }
 actions.cxClear=()=>{state.cxMode='all';state.cxPart='';state.cxQuery='';render(false)};
 function home(){
  const a=active(),m=all.filter(bad),v=film(db.pmClinicWatch),done=count(all).done;
  return pmHead('clinic','考点辨析课','对照第 4 版教材和大纲补充项。每个单元 1 道原创单选题，三选一。可先答后听，也可整章连播。')+
   `<section class="panel cxResume"><div>
   <span class="pmMeta">${done?'接着练习':'建议从这里开始'}　·　${esc(PM.titles[a.n])}</span>
   <h2>${esc(a.prompt)}</h2>
   <div class="buttons">${href(path(a),I('circle-play',17)+(done?' 继续答题':' 开始答题'),'btn primary')}
   ${m.length?href(path(m[0],'miss'),'订正 '+m.length+' 题','btn'):''}
   ${v?href(play(v),'续播 · '+v.title,'btn'):''}${href(base+'/paper',I('printer',15)+' 题纸与答案','btn')}${href(sheetPath('p'+firstPage),'录入与批改','btn')}</div></div>
   <div>${tally(all)}${href(reportPath,'查看大纲成绩','link')}</div></section>${sheetHome()}
   <div class="row between cxListHead"><h2>${films.length} 组讲评</h2><span class="minor">${pmLong(totalTime)}，含读题时间 · 普通话合成讲解与中文字幕</span></div>
   <div class="filterBar cxFilter">${queryBox('cxQuery','搜考点、编号、页码或题干')}${select('cxPart',[['','全部模块'],...pmAreas.map(([k,x,y,n])=>[k,n])],state.cxPart||'','知识模块')}${select('cxMode',modeList,state.cxMode||'all','作答状态')}</div>
   <div id="cxCatalog">${catalog()}</div><p class="pmHint">计分以每题最近一次作答为准。看答案或连播不会改动成绩。第 11.3.1 题使用文字讲评。进度保存在此浏览器，可在学习设置中导出备份。</p>`
 }
const tools=(f,v,course="考点辨析课")=>`<div class="cxTools">
  <label>语速 <select data-cx-speed aria-label="播放速度">${pmSpeeds.map(rate=>`<option value="${rate}" ${rate===db.pmPace?'selected':''}>${rate}×</option>`).join('')}</select></label>
  <div class="buttons">
  ${pmReel.original(f.file,v?.start)}<a class="minor" href="${f.file}.mp4" download="高项-${pad(f.n)}-${course}.mp4">${I('download',14)} 整章 MP4</a>
  ${f.rows.some(o=>o.script)?`<a class="minor" href="${f.file}.srt" download="高项-${pad(f.n)}-${course}.srt">中文字幕</a>`:''}
  </div></div>`;
 const filmel=(f,one=false,course="考点辨析")=>`<video id="cxVideo" playsinline disablepictureinpicture ${one?'preload="none"':'controls preload="metadata"'} src="${f.file}.mp4" aria-label="${esc(f.title)}${course}，${one?'单题':'整章'}，内嵌中文字幕">本机无法播放视频，请下载后观看。</video>`;
 function explain(o,choice){
  const take=choice<0?'已查看 · 未计分':choice===o.key?'回答正确':'你选了 '+abc[choice]+' · 已记入错题本';
  return `<div class="cxCopy"><span>${esc(take)}</span>
   <h3>${abc[o.key]}　${esc(o.options[o.key])}</h3><strong>${esc(o.clue)}</strong>
   <p>${esc(o.ex)}</p>
   <div class="buttons">${print([o],'本题纸质解析',1,'minor')}${print([o],'题纸',0,'minor')}</div>
   ${o.script?`<details><summary>查看本题字幕</summary><p>${esc(o.script)}</p></details>`:'<p class="minor">本题为文字讲评，视频展示解题要点。</p>'}</div>`
 }
 function quizMenu(o,set){
  const a=set.rows,j=a.indexOf(o);
  return `<section class="panel pmData">
   <div class="row between"><h2>${esc(set.mode?set.name:'本章题目')}</h2><small>${j+1} / ${a.length}</small></div>
   <div id="cxProgress">${tally(a)}</div>
   <div class="cxDots">${a.map((v,i)=>href(path(v,set.mode),pad(i+1),[v===o?'current':'',bad(v)?'wrong':good(v)?'answered':''].join(' '),`aria-label="${i+1}　${esc(v.code)}，${label(v)}" title="${esc(v.code)}　${label(v)}" ${v===o?'aria-current="step"':''}`)).join('')}</div>
   <div class="cxKey"><span class="answered">答对</span><span class="wrong">待订正</span><span>未答</span></div>
   <div class="buttons">${set.mode.startsWith('d')?href(base+'/paper/'+set.mode,'今日题纸','btn small'):set.mode==='miss'||set.mode==='star'?href(base+'/paper/'+set.mode,'选印这组题','btn small'):href(base+'/paper/'+o.n,'本章题纸','btn small')}${set.mode?href(set.back,'返回'+(set.mode.startsWith('d')?'学习计划':'全部章节'),'btn small'):href(pmChapter(o.n),'章节目录','btn small')}</div>
   </section>`
 }
 function buttons(o,set,after=false){
  const a=set.rows,i=a.indexOf(o),last=i===a.length-1;
  const prev=i?href(path(a[i-1],set.mode),'上一题','btn'):'';
  let dest=last?null:path(a[i+1],set.mode),name='下一题';
  if(last){
   const redo=a.find(v=>o!==v&&bad(v)),left=a.find(v=>o!==v&&pending(v));
   if(left&&set.mode!=='miss'){dest=path(left,set.mode);name='回到未答题'}
   else if(redo&&set.mode!=='left'){dest=path(redo,set.mode);name='再练错题'}
   else if(set.mode?.startsWith('d')){dest=set.back;name='返回计划'}
   else if(!set.mode&&o.n<26){dest=path(nextOpen(film(o.n+1).rows));name='下一章'}
   else {dest=base;name='回到目录'}
  }
  return `<div class="cxNext">${prev}
   ${after?'<button class="btn" data-cx-retry>再答一次</button>':'<button class="btn" data-cx-skip>直接看答案</button>'}
   ${href(dest,name,after?'btn primary':'btn','data-cx-next')}
  </div>`
 }
 function quiz(o,mode){
  const set=collect(o,mode),f=film(o.n),j=set.rows.indexOf(o),i=o.i;
  db.pmClinicLast=o.id;save();
  return rootrow(o.n)+`<div class="cxTop row between">
   <div><span class="pmMeta">${esc(set.name)}　·　第 ${j+1} / ${set.rows.length} 题</span>
   <h1 class="cxQuizTitle">${esc(blind(o))}</h1></div>
   <div class="buttons">${href(play(f,o),I('circle-play',16)+' 整章连播','btn')}${heart(o.id)}</div></div>
   <div class="pmGrid cxWrap" id="cxQuiz" data-code="${o.code}" data-mode="${set.mode}">
   <div class="stack">
   <section class="panel cxMain" aria-label="先答后听">
    <div class="row between"><span class="cxSmall">先答后听　·　单项选择</span><small>${source(o)}</small></div>
    <h2 id="cxPrompt">${esc(o.prompt)}</h2>
    <div role="group" aria-labelledby="cxPrompt" class="cxChoices">${o.options.map((s,k)=>`<button data-cx-pick="${k}"><b>${abc[k]}</b><span>${esc(s)}</span><small></small></button>`).join('')}</div>
    <p class="pmHint" data-cx-info>${res(o)?'上次'+label(o)+' · ':''}选一项后自动揭晓。也可以按 A、B、C 作答。</p>
    <div data-cx-reply hidden>
     <div id="cxAnswer" aria-live="polite"></div>
     <div class="cxMedia">
      ${filmel(f,true)}
      <div class="cxPlayerBar">
       <button class="btn small" data-cx-toggle>播放本题</button>
       <button class="btn small" data-cx-replay>重播</button>
       <span id="cxMotion" role="status">${o.script?'普通话合成讲解':'文字讲评'}</span>
      </div>
      ${tools(f,o)}
     </div>
    </div>
    <div data-cx-walk>${buttons(o,set)}</div>
   </section>
   <section class="panel pmData"><h2>回到这个考点</h2>${maps(o)}</section>
   <section class="panel pmNote">${noteEditor(o.id,'哪个条件排除了另外两项？写下你的判断。')}</section>
   </div><aside class="stack pmAside"><div id="cxSheet">${quizMenu(o,set)}</div>
   <section class="panel pmData"><h2>本章连播</h2><p class="pmHint">普通话合成讲解，含读题停顿与中文字幕。</p>
   ${href(play(f,o),`<span>${I('play',15)} 从本题播放</span><small>${cue(o)}</small>`,'pmPair')}
   ${href(play(f,f.rows[0]),`<span>从头看整章</span><small>${duration(f.seconds)}</small>`,'pmPair')}
   </section></aside>
   </div>`
 }
function filmSummary(o,shown=false){
  return `<div class="cxFilmCaption">
   <div class="row between"><b>${esc(shown?o.title:blind(o))}</b>${href(path(o),'切到单题作答','btn small')}</div>
   ${shown?`<p><strong>${abc[o.key]}　${esc(o.options[o.key])}</strong>　${esc(o.clue)}</p><p>${esc(o.ex)}</p>`:'<p>先想好自己的答案，进度条走完再看讲评。连播不计分。</p>'}
   ${maps(o,true)}</div>`
 }
 function videoPage(f,code){
  const o=byCode.get(pmCode(code)),where=o?.n===f.n?o:null,start=where?where.start:db.pmClinicAt[f.n]||0;
  const a=f.rows.findLast(x=>x.start<=start)||f.rows[0];
  return rootrow(f.n)+`<div class="cxTop row between">
  <div><span class="pmMeta">整章连播　·　${f.rows.length} 题　·　${duration(f.seconds)}</span>
  <h1>${esc(pmCaption(f.n))}</h1></div>
  <div class="buttons">${href(path(nextOpen(f.rows)),'先答后听','btn')}${href(base+'/paper/'+f.n,'本章题纸','btn')}</div></div>
  <div id="cxFull" class="pmGrid" data-n="${f.n}" data-from="${start}" data-manual="${where?1:0}">
   <div class="stack">
    <div class="panel cxFilm">
     ${filmel(f)}
     <div class="cxStepper">
      <div class="buttons"><button class="btn small" data-cx-step="prev" ${a.i===0?'disabled':''}>上一题</button><button class="btn small" data-cx-step="repeat">重读本题</button><button class="btn small" data-cx-step="reveal">看讲评</button><button class="btn small" data-cx-step="next" ${a.i===f.rows.length-1?'disabled':''}>下一题</button></div>
      <label><input type="checkbox" data-cx-pause ${db.pmClinicPause?'checked':''}> 揭晓前暂停</label>
     </div>
     ${tools(f,a)}
     <p id="cxMotion" class="pmHint" role="status">${where?'从 '+cue(a)+' 开始':start?'上次看到 '+pmClock(start):'先读题，再听普通话讲评。画面内有中文字幕。'}</p>
     <div id="cxNow">${filmSummary(a,start>=a.reveal)}</div>
    </div>
    <details class="panel pmData cxScript">
     <summary>全部题目、逐题字幕和解析</summary>
     ${f.rows.map(v=>`<div class="cxRead">
      <button class="minor" data-cx-at="${v.start}">${I('play',14)} ${cue(v)}　${esc(v.title)}</button>
      <h3>${esc(v.prompt)}</h3>
      <p>${v.options.map((s,i)=>abc[i]+' '+esc(s)).join('　')}</p>
      ${v.script?`<p class="pmHint">${esc(v.script)}</p>`:'<p class="pmHint">本题为文字讲评</p>'}
      <p><strong>选 ${abc[v.key]}　${esc(v.clue)}</strong>　${esc(v.ex)}</p>${href(path(v),'单独练这道题','minor')}</div>`).join('')}
    </details>
    <div class="buttons">${f.n>1?href(play(film(f.n-1)),'上一章','btn'):''}${f.n<26?href(play(film(f.n+1)),'下一章','btn'):href(base,'回到辨析课','btn')}</div>
   </div><aside class="panel pmData"><h2>按题定位</h2>
   <div class="cxCues">${f.rows.map(v=>`<button data-cx-at="${v.start}" aria-current="${v===a}"><span>${esc(v.code)}　${esc(v.prompt)}</span><small>${cue(v)}</small></button>`).join('')}</div></aside>
  </div>`
 }
 const forDay=word=>{
  const x=/^d(30|60)_(\d{1,2})$/.exec(word);
  if(!x||!+x[2]||+x[2]>+x[1])return;
  return {word,day:+x[2],size:+x[1],name:x[1]+' 天计划 · 第 '+Number(x[2])+' 天',rows:pmBuildDays(+x[1])[+x[2]-1].list.map(u=>byCode.get(u.code))}
 };
 const groupId=(word,n)=>forDay(word)?.rows||(word==='miss'?all.filter(bad):word==='star'?all.filter(star):film(n)?.rows||all);
 function paper(word,kind){
  const n=Number(word),a=groupId(word,n),dailySet=forDay(word),isChapter=!!film(n),key=dailySet?word:word==='miss'||word==='star'?word:isChapter?String(n):'all',title=dailySet?dailySet.name:key==='miss'?'待订正':key==='star'?'收藏题':isChapter?pmCaption(n):'全书',
  method=['answers','mix'].includes(kind)?kind:'questions',work=method!=='answers',result=method!=='questions';
  const paperPath=next=>base+'/paper/'+key+'/'+next;
  const buttons=key==='all'||isChapter?
   (work?print(a,'题纸'):'' )+(result?print(a,'解析',1):''):
   dailySet?href(pmDayPath(dailySet.size,dailySet.day),'返回学习计划','btn small'):'';
  const doc=pmPrintData['major-clinic'];
  return `<div class="cxNP"><div class="row between pmBack">${crumb(base,'考点辨析课')}${href('major/print','资料中心','minor')}</div>`+
   heading('辨析题纸与答案','题号对应教材单元。先打印空白题纸，作答后再打开答案。',`<div class="buttons"><button class="btn" data-cx-save>${I('download',15)} Markdown</button><button class="btn primary" data-cx-print>${I('printer',15)} 打印</button></div>`)+
   `<div class="buttons cxRange">
     ${pmPDF('major-clinic',null,'整本 PDF · '+doc.pages+' 页','btn small')}
     ${buttons}
     ${a.length?href(sheetPath(['star','miss'].includes(key)?stamp(a):key),'录入这份答卷','btn small'):''}
     ${pmPDF('major-clinic',[[doc.toc.log]],'错因记录表','btn small')}
     ${pmPDF('major-clinic',[[doc.toc.answers]],'答案速查','btn small')}
    </div>
    <div class="filterBar">
    <label class="select"><select id="cxPaperSelect" aria-label="题纸范围">${[['all','全书'],['miss','待订正'],['star','已收藏'],...(dailySet?[[word,dailySet.name]]:[]),...films.map(f=>[String(f.n),pmCaption(f.n)])].map(([id,name])=>`<option value="${id}" ${key===id?'selected':''}>${esc(name)}</option>`).join('')}</select>${I('chevron-down',15)}</label>
    <div class="buttons">${[['questions','空白题纸'],['answers','带解析的答案'],['mix','题纸和答案']].map(([p,name])=>href(paperPath(p),name,'btn small'+(p===method?' primary':''))).join('')}</div></div></div>
    <section class="panel cxPaper" data-kind="${method}" data-key="${key}">${!a.length?empty('此范围内还没有辨析题。',href(base,'回到辨析课','btn')):`
    ${[work?'q':'',result?'r':''].filter(Boolean).map(t=>`<article>
     <header><small>信息系统项目管理师 · 原创训练　/　${esc(title)}</small><h2>考点辨析${t==='q'?' · 题纸':' · 答案与解析'}　${a.length} 题</h2></header>
     ${a.map((o,j)=>`<div class="cxPaperBox">
     ${j===0||a[j-1].n!==o.n?`<h3>${esc(pmCaption(o.n))}</h3>`:''}
     <div class="row between"><b>${o.code}　${t==='q'?'（　　）':abc[o.key]+'　'+esc(o.options[o.key])}</b>
     ${href(path(o),source(o)+'　·　'+cue(o),'minor')}</div>
     ${t==='q'?`<p>${esc(o.prompt)}</p><p>${o.options.map((s,i)=>abc[i]+'　'+esc(s)).join('　　　 ')}</p>`:`<p>${esc(o.clue)}。${esc(o.ex)}</p>`}
     </div>`).join('')}</article>`).join('')}`}</section>`
 }
 function exportSet(a,m){
  return '# 高项考点辨析课\n\n原创练习 · '+a.length+' 题\n\n'+[m!=='answers'?'题纸':'',m!=='questions'?'答案与解析':''].filter(Boolean).map(k=>'## '+k+'\n\n'+a.map((o,j)=>(!j||o.n!==a[j-1].n?'### '+pmCaption(o.n)+'\n\n':'')+'['+o.code+']('+pmPublic+path(o)+')　'+(k==='题纸'?'（　　）'+o.prompt+'\n\n'+o.options.map((v,i)=>'- '+abc[i]+'　'+v).join('\n'):abc[o.key]+'　'+o.options[o.key]+'　·　'+source(o)+'\n\n'+o.clue+'。'+o.ex+'\n\n[从 '+cue(o)+' 播放]('+pmPublic+play(film(o.n),o)+')')).join('\n\n')).join('\n\n---\n\n')+'\n'
 }
function speedSync(root,video){
  const rate=$('[data-cx-speed]',root);
  const write=()=>{const speed=pmSpeeds.includes(db.pmPace)?db.pmPace:1;rate.value=String(speed);video.playbackRate=speed};
  rate.onchange=()=>{if(pmSpeeds.includes(+rate.value)){db.pmPace=+rate.value;write();save()}};
  video.onratechange=()=>{if(pmSpeeds.includes(video.playbackRate)&&video.playbackRate!==db.pmPace&&video.readyState>0){
    db.pmPace=video.playbackRate;rate.value=String(db.pmPace);save()
  }};
  return write
 }
 function bindQuiz(root){
  const o=byCode.get(root.dataset.code),f=film(o.n),set=collect(o,root.dataset.mode);
  const movie=$('#cxVideo',root),qs=$$('[data-cx-pick]',root),hint=$('[data-cx-info]',root),panel=$('[data-cx-reply]',root),answer=$('#cxAnswer',root),walk=$('[data-cx-walk]',root),sheet=$('#cxSheet',root),note=$('#cxMotion',root),btn=$('[data-cx-toggle]',root);
  const start=o.reveal,limit=o.stop-.24;
  let gone=false,answered=false,seq=0,raf=0,restart=false;
  const speed=speedSync(root,movie);
  function status(s){note.textContent=s}
  function here(){return !gone&&answered}
  function halt(){cancelAnimationFrame(raf);raf=0;btn.textContent='播放本题'}
  function watch(){
   if(gone||!answered||movie.paused||movie.seeking)return;
   if(movie.currentTime<start-.08&&movie.readyState>0){movie.currentTime=start;return}
   if(movie.currentTime>=limit){
    movie.pause();halt();restart=true;
    if(movie.currentTime>=o.stop)movie.currentTime=Math.max(start,o.stop-.4);
    status('本题结束，准备好后进入下一题。')
   }
  }
  function loop(){if(!here()||movie.paused)return;watch();if(!movie.paused)raf=requestAnimationFrame(loop)}
  function jump(atStart=true){
   if(!here())return;
   const id=++seq;
   restart=false;
   status(o.script?'本题讲评 · 普通话与中文字幕':'本题为文字讲评');
   if(atStart||movie.currentTime<start||movie.currentTime>=limit){
    try{movie.currentTime=start}catch{restart=true}
   }
   speed();
   try{movie.play()?.catch(()=>{if(here()&&seq===id&&movie.paused){halt();status(movie.error?'视频载入失败，仍可阅读本题解析。':'点击播放本题继续。')}})}
   catch{halt();status('无法播放时可先看文字解析。')}
  }
  function focusIndex(){
   const idx=$('.cxDots [aria-current]',sheet),box=idx?.parentNode;
   if(!box||box.clientHeight<=0||box.scrollHeight<=box.clientHeight)return;
   const y=idx.getBoundingClientRect().top-box.getBoundingClientRect().top;
   if(y<0||y+idx.offsetHeight>box.clientHeight)box.scrollTop+=y-(box.clientHeight-idx.offsetHeight)/2
  }
  focusIndex();
  function refresh(){
   walk.innerHTML=buttons(o,set,answered);
   sheet.innerHTML=quizMenu(o,set);
   focusIndex();
   badge()
  }
  function pickChoice(choice){
   if(gone||answered||!Number.isInteger(choice)||choice< -1||choice>2)return;
   answered=true;
   if(choice!==-1){
    results(o.id,choice===o.key,abc[choice]);tick('unit',o.id)
   }
   for(const [k,b]of qs.entries()){
    b.disabled=true;
    b.classList.toggle('cxCorrect',k===o.key);
    b.classList.toggle('cxWrong',k===choice&&choice!==o.key);
    $('small',b).textContent=k===o.key?'正确答案':k===choice?'你的选择':''
   }
   $('.cxQuizTitle').textContent=o.title;
   hint.hidden=true;answer.innerHTML=explain(o,choice);panel.hidden=false;
   refresh();jump();
   if(panel.getBoundingClientRect().bottom>window.innerHeight-18){
    const space=window.innerHeight-90;
    const fit=movie.getBoundingClientRect().bottom-panel.getBoundingClientRect().top<=space;
    (fit?panel:movie).scrollIntoView?.({block:fit?'start':'center',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
  }
  function retry(){
   ++seq;answered=false;movie.pause();halt();
   $('.cxQuizTitle').textContent=blind(o);
   answer.replaceChildren();panel.hidden=true;hint.hidden=false;
   for(const b of qs){b.disabled=false;b.classList.remove('cxCorrect','cxWrong');$('small',b).textContent=''}
   hint.textContent=(res(o)?'上次'+label(o)+' · ':'')+'选一项后自动揭晓。也可以按 A、B、C 作答。';
   refresh();qs[0].focus({preventScroll:true});
   $('.cxMain',root).scrollIntoView?.({block:'start'})
  }
  function keyboard(e){
   if(gone||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||$('#dialog')?.open||document.body.classList.contains('openMenu')||e.target.closest?.('input,textarea,select,video,[contenteditable="true"]'))return;
   const k=abc.indexOf(e.key.toUpperCase());
   if(!answered&&k>=0&&e.key.length===1){e.preventDefault();pickChoice(k)}
  }
  function click(e){
   const b=e.target.closest('button');
   if(!b)return;
   if(b.hasAttribute('data-cx-pick'))pickChoice(+b.dataset.cxPick);
   if(b.hasAttribute('data-cx-skip'))pickChoice(-1);
   if(b.hasAttribute('data-cx-retry'))retry();
   if(b.hasAttribute('data-cx-replay'))jump();
   if(b.hasAttribute('data-cx-toggle'))movie.paused?jump(restart):movie.pause()
  }
  function stop(){
   if(!gone){gone=true;answered=false;halt();
    document.removeEventListener('keydown',keyboard);
    root.removeEventListener('click',click);
    movie.onloadedmetadata=movie.onpause=movie.onended=movie.onplay=movie.ontimeupdate=movie.onratechange=movie.onseeked=movie.onerror=movie.onclick=null;movie.pause()
   }
  }
  movie.onclick=()=>{if(here())movie.paused?jump(restart):movie.pause()};
  movie.onloadedmetadata=()=>{if(here()){speed();if(restart||movie.currentTime<start-.04||movie.currentTime>=limit){restart=false;movie.currentTime=start}}};
  movie.onpause=halt;
  movie.onended=()=>{restart=true;halt();status('本题讲评结束。')};
  movie.onplay=()=>{if(!here()){movie.pause();return}if(movie.readyState>0&&movie.currentTime<start-.06)movie.currentTime=start;cancelAnimationFrame(raf);btn.textContent='暂停';loop()};
  movie.ontimeupdate=watch;
  movie.onseeked=()=>{if(here()&&movie.currentTime<start-.06)movie.currentTime=start;watch()};
  movie.onerror=()=>{if(here()){halt();status('本机未能播放视频，可阅读解析与字幕。')}};
  document.addEventListener('keydown',keyboard);
  root.addEventListener('click',click);
  cleanups.push(stop)
 }
 function bindFilm(root,{series=film,caption=filmSummary,storage='pmClinic'}={}){
  const f=series(+root.dataset.n),movie=$('#cxVideo',root),now=$('#cxNow',root),note=$('#cxMotion',root),marks=$$('.cxCues button',root);
  let pos=+root.dataset.from,last=pos,loaded=false,gone=false,selected='',manual=!!+root.dataset.manual,ended=false;
  const speed=speedSync(root,movie);
  const pause=$('[data-cx-pause]',root),back=$('[data-cx-step=prev]',root),ahead=$('[data-cx-step=next]',root);
  let frame=0,hold='',skip='';
  const at=t=>f.rows.findLast(v=>v.start<=t+.001)||f.rows[0];
  pause.onchange=()=>{
   db[storage+'Pause']=pause.checked;save();
   note.textContent=hold?'已暂停。点击播放或“看讲评”继续。':pause.checked?'将在揭晓答案前自动暂停。':'将连续播放读题与讲评。'
  };
  function repaint(t){
   const v=at(t),shown=t>=v.reveal;
   const lastPage=t>=v.review,phase=Array.isArray(v.steps)?v.steps.filter(p=>p<=t).length:0,slug=v.code+shown+lastPage+phase;
   if(selected!==slug){selected=slug;now.innerHTML=caption(v,shown,lastPage,phase);
    back.disabled=v.i===0;ahead.disabled=v.i===f.rows.length-1;
    marks.forEach((b,i)=>b.setAttribute('aria-current',String(i===v.i)));
    const mark=marks[v.i],box=mark.parentNode;
    if(box&&box.clientHeight>0&&box.scrollHeight>box.clientHeight){
     const top=mark.getBoundingClientRect().top-box.getBoundingClientRect().top;
     if(top<0||top+mark.offsetHeight>box.clientHeight)box.scrollTop+=top-(box.clientHeight-mark.offsetHeight)/2
    }
   }
  }
  function write(t,force=false){
   if(!loaded||gone||!Number.isFinite(t))return;
   const pt=Math.max(0,Math.min(t,f.seconds));
   db[storage+'At'][f.n]=pt>=f.seconds?0:pt;db[storage+'Watch']=f.n;
   if(force||Math.abs(pt-last)>3){last=pt;save()}
  }
  function launch(){
   if(gone)return;
   movie.play()?.catch(()=>{if(!gone&&movie.paused)note.textContent='已定位，请点播放继续。'})
  }
  function jump(t){
   pos=t;manual=true;ended=false;hold='';skip=t>=at(t).reveal?at(t).code:'';repaint(t);
   if(!loaded){launch();return}
   movie.currentTime=pos;repaint(pos);write(pos,true);
   note.textContent='从 '+pmClock(t)+' 播放。连播不计分。';launch()
  }
  function ready(){
   if(loaded||gone)return;
   loaded=true;speed();
   if(pos>=at(pos).reveal)skip=at(pos).code;
   if(pos>0&&pos<f.seconds)movie.currentTime=pos;
   repaint(pos);
   if(manual){write(pos,true);if(movie.paused)launch()}
  }
  function onCue(e){
   const b=e.target.closest('[data-cx-at],[data-cx-step]');
   if(!b)return;
   const act=b.dataset.cxStep,v=at(loaded?movie.currentTime:pos);
   if(act==='reveal')jump(v.reveal+.008);
   else if(act==='review'&&v.review!==undefined)jump(v.review+.008);
   else if(/^step[123]$/.test(act)&&v.steps)jump(v.steps[+act.slice(-1)-1]+.008);
   else if(act==='prev'||act==='next') {
    const to=f.rows[v.i+(act==='prev'?-1:1)];if(to)jump(to.start)
   }else if(act==='repeat')jump(v.start);
   else jump(+b.dataset.cxAt);
   if(movie.getBoundingClientRect().bottom<110||movie.getBoundingClientRect().top>innerHeight-120)movie.scrollIntoView({block:'center'})
  }
  root.addEventListener('click',onCue);
  movie.onloadedmetadata=ready;
  function step(t){
   if(!loaded||gone||ended||movie.seeking)return;
   const v=at(t),cut=v.reveal-Math.max(.36,.26*(movie.playbackRate||1));
   if(v.code!==skip||t<cut-.18)skip='';
   if(v.code!==hold||t<cut-.18||t>=v.reveal)hold='';
   if(!movie.paused&&pause.checked&&skip!==v.code&&t>=cut&&t<v.reveal+.8){
    hold=v.code;
    movie.pause();
    if(t>=v.reveal-.12)movie.currentTime=cut;
    repaint(movie.currentTime);write(movie.currentTime,true);
    note.textContent=v.code+'　想好答案后，点击播放或“看讲评”。';return
   }
   repaint(t);write(t)
  }
  function draw(){
   if(movie.paused||gone||ended)return;
   step(movie.currentTime);
   if(!movie.paused&&pause.checked)frame=requestAnimationFrame(draw)
  }
  function checkFrame(){cancelAnimationFrame(frame);if(!movie.paused&&pause.checked)frame=requestAnimationFrame(draw)}
  pause.addEventListener('change',checkFrame);
  movie.onplay=()=>{
   ended=false;
   if(hold){skip=hold;hold=''}else if(at(movie.currentTime).reveal<=movie.currentTime)skip=at(movie.currentTime).code;
   note.textContent='连播不计分，可随时切换到单题作答。';checkFrame()
  };
  movie.onpause=()=>{cancelAnimationFrame(frame);if(!ended)write(movie.currentTime,true)};
  movie.ontimeupdate=()=>step(movie.currentTime);
  movie.onseeked=()=>{
   if(!loaded||gone||ended||movie.seeking)return;
   const t=movie.currentTime,v=at(t);
   if(t>=v.reveal)skip=v.code;else if(t<v.reveal-.65)skip='';
   step(t)
  };
  movie.onended=()=>{ended=true;hold=skip='';cancelAnimationFrame(frame);write(0,true);note.textContent='本组结束。可切换为先答后听，检查掌握情况。'};
  movie.onerror=()=>{note.textContent='当前视频无法加载，可展开全部题目与字幕，或下载 MP4。'};
  if(movie.readyState>0)ready();else if(manual)launch();
  cleanups.push(()=>{
   if(!ended&&loaded&&movie.currentTime<f.seconds-.1)write(movie.currentTime,true);
   gone=true;cancelAnimationFrame(frame);pause.removeEventListener('change',checkFrame);pause.onchange=null;root.removeEventListener('click',onCue);
   movie.onloadedmetadata=movie.ontimeupdate=movie.onplay=movie.onpause=movie.onended=movie.onseeked=movie.onratechange=movie.onerror=null;movie.pause()
  })
 }
function bindPaper(p){
  const {kind,key}=p.dataset,rows=groupId(key,+key),saveBtn=$('[data-cx-save]'),printBtn=$('[data-cx-print]');
  saveBtn.disabled=printBtn.disabled=!rows.length;
  $('#cxPaperSelect').onchange=e=>go(base+'/paper/'+e.target.value+'/'+kind);
  saveBtn.onclick=()=>download('高项-辨析课-'+key+'-'+kind+'.md',exportSet(rows,kind),'text/markdown;charset=utf-8');
  printBtn.onclick=()=>window.print();
 }
 function badge(){
   const nav=$('.navitem[href="#pm/mistakes"]');
   if(nav){const amount=missed().length;nav.querySelector('small')?.remove();if(amount)nav.insertAdjacentHTML('beforeend','<small>'+amount+'</small>')}
 }

 const digitalPage=o=>pmPrintData['major-clinic'].items[pmDash(o.code)][0];
 const pageSets=new Map();
 for(const o of all){
  const k=digitalPage(o);
  if(!pageSets.has(k))pageSets.set(k,[]);
  pageSets.get(k).push(o)
 }
 const firstPage=Math.min(...pageSets.keys()),lastPage=Math.max(...pageSets.keys());
 const sheetPath=key=>base+'/mark/'+key;
 const stamp=a=>'s'+a.map(v=>all.indexOf(v).toString(36).padStart(2,'0')).join('');
 function sheetSet(key='p'+firstPage){
  if(typeof key!=='string')return;
  if(key==='all')return {key,name:'全书',rows:all};
  if(/^[1-9]\d?$/.test(key)&&film(+key))return {key,name:pmCaption(+key),rows:film(+key).rows};
  if(/^p[1-9]\d{0,2}$/.test(key)){
   const k=+key.slice(1),rows=pageSets.get(k);
   if(rows)return {key,name:'练习册第 '+k+' 页',page:k,rows}
  }
  if(key.startsWith('d')){
   const d=forDay(key);
   if(d&&key===dayContext(d.size,d.day))return {...d,key}
  }
  if(/^s(?:[0-9a-z]{2})+$/.test(key)&&key.length<=1+all.length*2){
   const rows=key.slice(1).match(/../g).map(s=>all[parseInt(s,36)]);
   if(rows.every(Boolean)&&rows.length===new Set(rows).size)return {key,name:'自选题组',rows}
  }
 }
 function paperDraft(key,ans){
  const rows=sheetSet(key)?.rows;
  return !!rows&&typeof ans==='string'&&/^[ABC-]+$/.test(ans)&&/[ABC]/.test(ans)&&ans.length===rows.length
 }
 function lastPaper(v){
  if(v&&paperDraft(v.key,v.answers)&&Number.isSafeInteger(v.time)&&v.time>0&&v.time<=8640000000000000)
   return {key:v.key,answers:v.answers,time:v.time}
 }
 const titleSet=g=>g.name+'　·　'+g.rows.length+' 题';
 const goGroup=(g,cls='btn small')=>href(sheetPath(g.key),titleSet(g),cls);

 function sheetSelect(g){
  const k=g.key;
  const option=(s,t)=>`<option value="${s}" ${s===k?'selected':''}>${esc(t)}</option>`;
  const group=(t,v)=>`<optgroup label="${t}">${v.join('')}</optgroup>`;
  return `<label class="select"><select aria-label="按题纸或计划选择答卷" id="cxScopeSel">
  ${k.startsWith('s')?option(k,titleSet(g)):''}
  ${option('all','整册 · 429 题')}
  ${group('教材章节与大纲补充',films.map(f=>option(String(f.n),pmCaption(f.n))))}
  ${group('PDF 空白题纸',[...pageSets].map(([i,rows])=>option('p'+i,'练习册第 '+i+' 页　'+rows[0].code+' 起')))}
  ${[30,60].map(n=>group(n+' 天计划',Array.from({length:n},(_,i)=>option(dayContext(n,i+1),n+' 天计划 · 第 '+(i+1)+' 天')))).join('')}
  </select>${I('chevron-down',15)}</label>`
 }
 function neighbors(g){
  const k=g.key,v=g.page||g.day||Number(k),name=g.page?'页':g.day?'天':'组';
  const side=(p,text)=>{const key=g.page?'p'+p:g.day?dayContext(g.size,p):String(p);return sheetSet(key)?href(sheetPath(key),text+name,'btn small'):''};
  return Number.isFinite(v)?side(v-1,'上一')+side(v+1,'下一'):''
 }
 function sheetHome(){
  const a=lastPaper(db.pmClinicSheet),d=Object.keys(db.pmCxPaper).filter(k=>paperDraft(k,db.pmCxPaper[k]));
  if(!d.length&&!a)return '';
  return `<div class="cxPending buttons">
  ${d.length?'<span>续填答卷</span>'+d.reverse().map(k=>goGroup(sheetSet(k))).join(''):''}
  ${a?href(sheetPath('last'),'上次批改 · '+titleSet(sheetSet(a.key)),'btn small'):''}</div>`
 }
 const nothing=(v)=>v==='-'||!v;
 function grade(rows,answers){
  const a=[],errors=[],omitted=[];
  let right=0;
  for(let i=0;i<rows.length;i++){
   const o=rows[i],pick=answers[i];
   if(nothing(pick)){omitted.push(o);continue}
   const pass=pick===abc[o.key];
   if(pass)right++;else errors.push(o);
   a.push({o,i,pick,pass})
  }
  return {a,right,errors,omitted}
 }
 const reportPath=base+'/report';
 function showScores(g,answers,saved=null){
  const {rows}=g,{a,right,errors,omitted}=grade(rows,answers);
  const has=!!saved,rate=pct(right,a.length);
  const actions=(v)=>`<div class="buttons">
    ${href(path(v),'重新作答','link')}${href(play(film(v.n),v),'听讲评 '+cue(v),'link')}${pmUnit(v,'读讲义','link')}
    </div>`;
  const item=(o,i,pick,pass)=>`<details class="cxMarked" ${!pass?'open':''}>
    <summary><b>${pad(i+1)}　${esc(o.code)}</b><strong>${esc(o.prompt)}</strong>
    <span class="${pass?'cxPass':'cxMiss'}">${pass?'答对 · '+pick:'选了 '+pick+'　应选 '+abc[o.key]}</span></summary>
    <div class="cxWhy">${!pass?'你选了 '+pick+'　'+esc(o.options[abc.indexOf(pick)])+'<br>':''}
     <b>${abc[o.key]}　${esc(o.options[o.key])}</b>　${esc(o.clue)}
     <p>${esc(o.ex)}</p>${actions(o)}</div>
    </details>`;
  return `<header><span class="pmMeta">${has?'已批改　·　'+esc(new Date(saved.time).toLocaleString('zh-CN',{hour12:false})):'仅核对　·　未记录成绩'}</span>
    <h2>${esc(g.name)}　答对 ${right} / ${a.length} 题</h2>
    <p>已答正确率 ${rate}%　·　答错 ${errors.length} 题　·　留空 ${omitted.length} 题</p>${meter(right,a.length)}
    <p class="pmHint">${has?'仅已答题计入练习记录。留空题保留原进度。':'未更改错题本和学习记录。可以返回修改或按当前选择记录成绩。'}</p></header>
   <div class="buttons cxGradeNav">
    ${has?(errors.length?href(sheetPath(stamp(errors)),'重练这 '+errors.length+' 道错题','btn primary'):'')+
      (omitted.length?href(sheetPath(stamp(omitted)),'补做 '+omitted.length+' 道留空题','btn'):'')+
      href(reportPath,'看大纲成绩','btn')+
      '<button class="btn" data-cx-new>再做一遍</button>'+neighbors(g):
      '<button class="btn" data-cx-edit>返回修改</button><button class="btn primary" data-cx-grade>批改并记录</button>'}
    <button class="btn" data-cx-copy>导出本次复盘</button>
   </div>
    ${errors.length?' <h3>优先订正</h3>'+a.filter(x=>!x.pass).map(({o,i,pick})=>item(o,i,pick,false)).join(''):''}
    ${right?'<h3>已答对 · 展开核对思路</h3>'+a.filter(x=>x.pass).map(({o,i,pick})=>item(o,i,pick,true)).join(''):''}
    ${omitted.length?`<h3>留空题 · 保留原记录</h3><div class="buttons">${omitted.map(v=>href(path(v),v.code,'btn small')).join('')}</div>`:''}`
 }
 function exportGrade(g,answers){
  const {a,right,errors,omitted}=grade(g.rows,answers);
  const list=a.sort((x,y)=>Number(x.pass)-Number(y.pass)).map(({o,i,pick,pass})=>
    '## '+(pass?'答对':'订正')+' · '+(i+1)+'　'+o.code+'\n\n'+o.prompt+'\n\n'+o.options.map((s,k)=>'- '+abc[k]+'　'+s).join('\n')+
    '\n\n我的选择 '+pick+'　·　正确选项 '+abc[o.key]+'　·　'+source(o)+'\n\n'+o.clue+'。'+o.ex+
    '\n\n[重新作答]('+pmPublic+path(o)+') · [本题讲评]('+pmPublic+play(film(o.n),o)+') · [教材讲义]('+pmPublic+pmPath(o.u)+')'+
    (!pass?'\n\n误判的条件 ____________________　下次如何判断 ____________________':''));
  return '# 高项考点辨析 · '+g.name+'\n\n共 '+g.rows.length+' 题，已答 '+a.length+' 题，正确 '+right+' 题，错误 '+errors.length+' 题。'+(omitted.length?'\n\n留空　'+omitted.map(o=>o.code).join('、'):'')+'\n\n'+list.join('\n\n')+'\n'
 }


 function sheet(word){
  const latest=lastPaper(db.pmClinicSheet),past=word==='last'&&latest;
  const g=sheetSet(past?latest.key:word)||sheetSet(),k=g.key;
  const title=titleSet(g),rows=g.rows,stored=db.pmCxPaper[k],ans=past?past.answers:paperDraft(k,stored)?stored:'';
  const home=sheetHome();
  const list=rows.map((o,i)=>{
   const val=ans[i]||'-';
   return `<section class="cxLine" data-line="${i}">
    <div class="cxLineTop"><span>${pad(i+1)}</span><b>${o.code}</b><small>题纸 ${digitalPage(o)} 页</small></div>
    <details><summary><span>${esc(o.prompt)}</span>${I('chevron-down',14)}</summary>
     <div>${o.options.map((s,j)=>`<p><b>${abc[j]}</b> ${esc(s)}</p>`).join('')}</div></details>
    <div class="cxABC" role="group" aria-label="第 ${i+1} 题 ${o.code}">
     ${[...abc,'-'].map(v=>`<button type="button" data-cx-letter="${v}" aria-label="第 ${i+1} 题 ${v==='-'?'留空':'选 '+v}" aria-pressed="${val===v}">${v==='-'?'空':v}</button>`).join('')}
    </div>
   </section>`
  }).join('');
  const actions=`<div class="cxBatchControls"><button class="btn" data-cx-check>仅核对</button><button class="btn primary" data-cx-grade>批改并记录</button></div>`;
  const carry=past?href(sheetPath(k),'回到当前题纸','btn small'):neighbors(g);
  return `<div class="row between pmBack">${crumb(base,'考点辨析课')}${href(reportPath,'查看大纲成绩','minor')}</div>
   <div class="cxTop row between"><div><span class="pmMeta">信息系统项目管理师　/　考点辨析课</span><h1>${past?'上次批改':'录入与批改'}</h1></div>
    <div class="buttons">${carry}${k.startsWith('s')?'<button class="btn small" data-cx-select-file>导出空白题纸</button>':g.page?print(rows,'打开题纸'):href(base+'/paper/'+k,'打开题纸','btn small')}</div></div>
   <div class="panel cxBatch" id="cxBatch" data-key="${k}" data-previous="${past?'1':'0'}">
    <div class="cxSchool"><form id="cxPageGo">
    <label>练习册 <input type="number" inputmode="numeric" aria-label="考点辨析课题纸页码" required id="cxPageField" value="${g.page||''}" min="${firstPage}" max="${lastPage}" placeholder="${firstPage}–${lastPage}"> 页</label>
    <button class="btn small" type="submit">跳转</button></form>${sheetSelect(g)}</div>
    <div id="cxScore" tabindex="-1" ${past?'':'hidden'}>${past?showScores(g,ans,past):''}</div>
    <div id="cxFill" ${past?'hidden':''}>
     ${home}
     <div class="cxBatchHead"><h2>${esc(title)}</h2>
     <p>可逐题点选，点题干能看选项。也可以按题纸顺序连续输入 A、B、C，每道跳过的题用一个短横线“–”占位。</p>
     <p>只批改已填的题目。选“仅核对”可预览成绩，选“批改并记录”会更新错题本和学习记录。</p></div>
     <label class="cxBatchLabel" for="cxAnsString">连续录入　<span>忽略空格和逗号，末尾空题可省略</span></label>
     <textarea rows="2" id="cxAnsString" aria-describedby="cxError" spellcheck="false" autocomplete="off" autocapitalize="characters" placeholder="${g.rows.length===1?'A':g.rows.length===2?'A B':'A B – C'.slice(0,Math.min(g.rows.length*2-1,7))}">${ans.replace(/-+$/,'')}</textarea>
     <p class="cxError" role="alert" id="cxError"></p>
     <div class="cxGradeBar"><div><span id="cxTally" role="status"></span><button class="minor" data-cx-erase>清空本组</button></div>
     ${actions}</div>
     <div class="cxSheetRows">${list}</div>
     ${rows.length>4?' <div class="cxBottomMark">'+actions+'</div>':''}
    </div>
   </div>`
 }
 const compress=s=>s.normalize('NFKC').toUpperCase().replace(/[\s,、]+/gu,'').replace(/[－‐‑–—−]/gu,'-');
 function markBatch(g,answers){
  const {a}=grade(g.rows,answers),day=learnData(),latest={answers,key:g.key,time:Date.now()};
  const unique=new Set(day.unit);
  for(const {o,pick,pass} of a){rememberResult(o.id,pass,pick);unique.add(o.id)}
  day.unit=[...unique];
  db.pmClinicLast=a.at(-1).o.id;db.pmClinicSheet=latest;
  delete db.pmCxPaper[g.key];save();
  return latest
 }


 function bindBatch(root){
  const {key,previous}=root.dataset,g=sheetSet(key),len=g.rows.length;
  const field=$('#cxAnsString',root),warn=$('#cxError',root),list=$$('.cxLine',root),fill=$('#cxFill',root),
    total=$('#cxTally',root),out=$('#cxScore',root),selector=$('#cxScopeSel',root);
  let read=previous==='1',done=read?lastPaper(db.pmClinicSheet):null,ans=done?done.answers:'',invalid=false;
  function writeDraft(){
   if(read)return;
   const filled=/[ABC]/.test(ans);
   if(ans===db.pmCxPaper[key]||!filled&&!db.pmCxPaper[key])return;
   delete db.pmCxPaper[key];
   if(filled){
    db.pmCxPaper[key]=ans;
    const keys=Object.keys(db.pmCxPaper).filter(k=>k!==key);
    if(keys.length>=300)delete db.pmCxPaper[keys[0]]
   }
   save()
  }
  function markRow(i){
   for(const b of $$('[data-cx-letter]',list[i]))b.setAttribute('aria-pressed',String(b.dataset.cxLetter===ans[i]))
  }
  function update(value,at=-1){
   if(read)return;
   const s=compress(value),extra=s.length-len,problem=/[^ABC-]/.test(s);
   invalid=extra>0||problem;
   const message=problem?'只接受 A、B、C 和表示留空的短横线。':extra>0?'多输入了 '+extra+' 个位置。本组只有 '+len+' 题，请核对顺序。':'';
   field.setAttribute('aria-invalid',String(invalid));warn.textContent=message;
   const last=ans;
   if(!invalid){
    ans=s.padEnd(len,'-');
    if(at>=0)markRow(at);else for(let i=0;i<len;i++)if(last[i]!==ans[i])markRow(i);
    writeDraft()
   }
   const amount=ans.replaceAll('-','').length;
   total.textContent=invalid?'请先更正上方输入':('已填 '+amount+' / '+len+' 题'+(amount?(saveProblem?' · 仅本次有效':' · 草稿已保存'):''));
   for(const el of $$('[data-cx-check],[data-cx-grade]',fill))el.disabled=invalid||!amount;
   for(const el of $$('[data-cx-letter]',fill))if(el.disabled!==invalid)el.disabled=invalid
  }
  function result(mark){
   if(invalid||done||!/[ABC]/.test(ans))return;
   if(mark){done=markBatch(g,ans);badge()}
   read=true;out.innerHTML=showScores(g,ans,done);
   fill.hidden=true;out.hidden=false;out.focus({preventScroll:true});out.scrollIntoView?.({block:'start'})
  }
  function edit(){
   read=false;fill.hidden=false;out.hidden=true;out.replaceChildren();
   update(field.value);field.focus({preventScroll:true});fill.scrollIntoView?.({block:'start'})
  }
  function clearInput(){
   field.value='';update('');field.focus()
  }
  function act(e){
   const b=e.target.closest('button');
   if(!b||b.disabled||!root.contains(b))return;
   const data=b.dataset;
   if('cxGrade' in data)result(true);
   else if('cxCheck'in data&&!read)result(false);
   else if('cxLetter'in data&&!invalid&&!read){
    const i=+b.closest('[data-line]').dataset.line;
    field.value=(ans.slice(0,i)+data.cxLetter+ans.slice(i+1)).replace(/-+$/,'');
    update(field.value,i)
   }else if('cxCopy'in data)download('高项-辨析复盘-'+g.name.replaceAll('/','-')+'.md',exportGrade(g,ans),'text/markdown;charset=utf-8');
   else if('cxEdit'in data&&!done)edit();
   else if('cxNew'in data&&done)go(sheetPath(key));
   else if('cxErase'in data&&!read){
    if(!field.value||confirm('清空这组未提交的答案？已经批改的记录会保留。'))clearInput()
   }
  }
  field.oninput=e=>{if(!e.isComposing)update(field.value)};
  field.oncompositionend=()=>update(field.value);
  selector.onchange=()=>go(sheetPath(selector.value));
  $('#cxPageGo',root).onsubmit=e=>{
   e.preventDefault();const p=$('#cxPageField',root).valueAsNumber;
   if(pageSets.has(p))go(sheetPath('p'+p))
  };
  const getFile=$('[data-cx-select-file]');
  if(getFile)getFile.onclick=()=>download('高项-辨析重练.md',exportSet(g.rows,'questions'),'text/markdown;charset=utf-8');
  root.addEventListener('click',act);
  if(!read)update(field.value);
  cleanups.push(()=>root.removeEventListener('click',act))
 }


 /* 大纲由 405 个单元对应 271 个考点。章末练习独立计分。 */
 const focusRows=x=>x.units.map(c=>byCode.get(c));
 const scoreState=a=>a.some(bad)?'miss':a.every(good)?'ok':a.some(good)?'part':'left';
 const scoreLabels={miss:'待订正',ok:'全答对',part:'未答完',left:'尚未作答'};
 const primary=a=>a.find(bad)||nextOpen(a);
 function evidence(x){
  const a=focusRows(x),s=scoreState(a);
  return `<div class="cxEvidence">
    <span>辨析题　${scoreLabels[s]}　·　${a.filter(good).length} / ${a.length} 答对</span>
    <div class="buttons">${a.length>1?href(sheetPath(stamp(a)),'练这组','btn small'):''}
     ${a.map(o=>href(path(o),o.code+'　'+label(o),'btn small')).join('')}
    </div></div>`
 }
 function reportData(n){
  return PM.exam.filter(x=>!n||x.chapter===n).map(x=>{
   const a=focusRows(x);
   return {x,a,stage:scoreState(a),stats:count(a),learn:a.every(o=>pmMastered(o.u))}
  })
 }
 function tabulate(n){
  const groups=reportData(n),miss=groups.filter(g=>g.stage==='miss'),covered=groups.filter(g=>g.stage==='ok'),answered=groups.filter(g=>g.stats.done>0);
  const drills=groups.flatMap(g=>g.a),caseRows=all.filter(o=>(!n||o.n===n)&&o.u.exercise);
  const weak=drills.filter(bad),done=count(drills),total=groups.length;
  return {groups,miss,covered,answered,drills,caseRows,weak,done,total}
 }
 const reportLetter=n=>reportPath+(n?'/'+n:'');
 function markedGroups(n){
  const s=state.cxStatus||'',k=state.cxSeek||'';
  const list=reportData(n).filter(({x,a,stage,learn})=>{
    if(s==='risk'&&!(stage==='miss'&&learn)||s==='work'&&!(stage==='ok'&&!learn)||s==='left'&&!a.some(pending)||s==='miss'&&stage!=='miss'||s==='ok'&&stage!=='ok')return false;
    return match([x.scope,x.title,PM.titles[x.chapter],...(a.flatMap(o=>[o.title,o.prompt,o.page||'']))].join(' '),k)
  });
  const filtered=n||s||k;
  const desc=`<div class="cxReportCount">${list.length} 个考点　·　${sum(list.map(g=>g.a.length))} 道辨析</div>`;
  if(!list.length)return empty(s==='miss'?'当前范围没有需要订正的考点。':'没有匹配的考点。','<button class="btn" data-act="cxUnfilter">清除筛选</button>');
  return desc+pmChapters.map(i=>{
   const a=list.filter(g=>g.x.chapter===i);
   if(!a.length)return '';
   const m=a.filter(g=>g.stage==='miss').length,ok=a.filter(g=>g.stage==='ok').length;
   return `<details class="panel cxGroup" ${filtered||m?'open':''}><summary>
    <span>${pad(i)}</span><strong>${esc(PM.scopeNames[i]||PM.titles[i])}</strong><small>${ok} / ${a.length} 全答对${m?'　·　'+m+' 待订正':''}</small>${I('chevron-down',15)}</summary>
    ${a.map(({x,a:rows,stage,stats,learn})=>{
     const v=primary(rows);
     return `<section class="cxGroupRow" data-stage="${stage}">
      <div>${href('major/syllabus/'+i+'/'+pmDash(x.scope),x.scope+'　'+esc(x.title),'cxGroupName')}
        <p><span class="${stage==='ok'?'cxPass':stage==='miss'?'cxMiss':''}">${scoreLabels[stage]}</span>　答对 ${stats.right} / ${rows.length}　·　${learn?'已标掌握':'尚未标掌握'}</p></div>
      <div class="buttons">${pmUnit(v.u,'复习','btn small')}${href(path(v),bad(v)?'订正 '+v.code:pending(v)?'练 '+v.code:'重做','btn small')}
       ${rows.length>1?href(sheetPath(stamp(rows)),'组练','btn small'):''}</div>
     </section>`
    }).join('')}</details>`
  }).join('')
 }
 actions.cxUnfilter=()=>{state.cxStatus='';state.cxSeek='';render(false)};
 function reportView(n){
  if(!pmCh(n))n=0;
  const {groups,miss,covered,answered,drills,caseRows,weak,done,total}=tabulate(n);
  const next=primary(drills),risk=groups.filter(g=>g.stage==='miss'&&g.learn);
  const blocks=[['已练考点',answered.length,total],['关联题全答对',covered.length,total],['待订正考点',miss.length,total],['已作答题目',done.done,drills.length]];
  const quiz=caseRows.length?count(caseRows):null;
  const review=weak.length?weak:drills.filter(pending);
  const sel=n=>`<label class="select"><select aria-label="按大纲选择范围" id="cxChapterView">${[0,...pmChapters].map(i=>`<option value="${i}" ${i===n?'selected':''}>${i?pad(i)+'　'+esc(PM.scopeNames[i]||PM.titles[i]):'全部大纲'}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
  return `<div class="row between pmBack">${crumb(base,'考点辨析课')}${href('major/syllabus'+(n?'/'+n:''),'查看考试大纲','minor')}</div>
   ${heading('大纲成绩','按最近一次辨析作答统计。综合知识 271 个末级考点对应 405 题，24 道章末题另计。',`<button class="btn" data-cx-export>${I('download',16)} 导出复习清单</button>`)}
   <div id="cxStats" data-n="${n}">
   <div class="panel cxInsights">
    <div class="row between"><h2>${n?esc(pmCaption(n)):'全部大纲'}</h2>${sel(n)}</div>
    <div class="cxReportBlocks">${blocks.map(([t,y,z])=>`<div><span>${t}</span><b>${y}<small> / ${z}</small></b>${meter(y,z)}</div>`).join('')}</div>
    <p>${done.done?'已答题目中，答对 '+done.right+' 题，答错 '+done.miss+' 题。':'每个考点至少对应一道题。先做一次，看看哪些概念容易混淆。'}${risk.length?'有 '+risk.length+' 个已标掌握的考点仍有错题，建议先核对当时的判断依据。':'答题不会改变讲义的掌握标记。'}</p>
    <div class="buttons">${href(path(next),weak.length?'先订正 '+next.code:done.done<drills.length?'继续练 '+next.code:'再练 '+next.code,'btn primary')}
     ${review.length>1?href(sheetPath(stamp(review)),(weak.length?'重做错题':'集中作答')+' · '+review.length+' 题','btn'):''}
     ${href(sheetPath(n?String(n):'p4'),'录入纸上答案','btn')}
    </div></div>
   <div class="filterBar cxFilter">${queryBox('cxSeek','搜大纲、题干、教材页码')}
    ${select('cxStatus',[['','全部状态'],['miss','有错题'],['left','还有未答题'],['ok','全答对'],['risk','已标掌握但答错'],['work','全答对未标掌握']],state.cxStatus||'','按答题状态筛选')}</div>
   <div id="cxGroups">${markedGroups(n)}</div>
   ${quiz?`<div class="panel cxInsights cxExtras"><h2>单独统计 · 章末练习</h2><p>${caseRows.length} 道辨析题中，已答 ${quiz.done} 题，答对 ${quiz.right} 题，待订正 ${quiz.miss} 题。情境案例和论文单独练习。</p>
    <div class="buttons">${href(sheetPath(stamp(caseRows)),'练章末辨析题','btn small')}${href('major/cases','练情境案例','btn small')}${href('major/papers','写论文','btn small')}</div></div>`:''}
   <p class="pmHint">同一考点只要有一道关联题答错，就列为待订正。多题考点需全部作答且最近一次都答对，才计入全答对。导出的清单包含当前大纲范围内的全部考点。</p>
   </div>`
 }
 function exportReview(n){
  const {groups,miss,covered,answered,drills,caseRows,weak,done,total}=tabulate(n);
  const rows=(a,keep)=>a.map(o=>'- '+o.code+'　'+label(o)+'　·　'+source(o)+(keep?'　·　'+o.prompt:'')+
    '　[重做]('+pmPublic+path(o)+') · [讲义]('+pmPublic+pmPath(o.u)+') · [讲评]('+pmPublic+play(film(o.n),o)+')').join('\n');
  const buckets=['miss','part','left','ok'].map(stage=>{
   const a=groups.filter(x=>x.stage===stage);
   if(!a.length)return '';
   return '## '+scoreLabels[stage]+' · '+a.length+' 个考点\n\n'+a.map(({x,a,learn,stats})=>
    '### ['+x.scope+'　'+x.title+']('+pmPublic+'major/syllabus/'+x.chapter+'/'+pmDash(x.scope)+')\n\n最近答对 '+stats.right+' / '+a.length+'　·　'+(learn?'已标掌握':'未标掌握')+'\n\n'+rows(a,true)).join('\n\n')
  }).filter(Boolean);
  return '# 信息系统项目管理师 · '+(n?pmCaption(n):'大纲成绩')+'　'+dateKey()+'\n\n已练 '+answered.length+' / '+total+' 个考点，关联题全答对 '+covered.length+' 个，待订正 '+miss.length+' 个。已做 '+done.done+' / '+drills.length+' 题，答错 '+weak.length+' 题。\n\n'+buckets.join('\n\n')+(caseRows.length?'\n\n## 章末辨析 · 另计\n\n'+rows(caseRows,true):'')+'\n'
 }
 function bindStats(s){
  $('#cxChapterView',s).onchange=e=>{state.cxSeek='';state.cxStatus='';go(reportLetter(+e.target.value))};
  $('[data-cx-export]').onclick=()=>download('高项-大纲成绩-'+(s.dataset.n==='0'?'全书':s.dataset.n)+'-'+dateKey()+'.md',exportReview(+s.dataset.n),'text/markdown;charset=utf-8')
 }

 function bind(){
  const root=$('#cxQuiz'),full=$('#cxFull'),p=$('.cxPaper'),batch=$('#cxBatch');
  if(batch)return bindBatch(batch);
  if($('#cxStats'))return bindStats($('#cxStats'));
  if(p)bindPaper(p);else if(root)bindQuiz(root);else if(full)bindFilm(full)
 }
 function view(unit,item,mode){
  if(unit==='paper')return paper(item,mode);
  if(unit==='mark')return sheet(item);
  if(unit==='report')return reportView(+item);
  const f=film(+unit);
  if(!f||f.n!==Number(unit))return home();
  if(item==='film')return videoPage(f,mode);
  const o=byCode.get(pmCode(item));return quiz(o?.n===f.n?o:nextOpen(f.rows),mode)
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  d.pmClinicPause=data.pmClinicPause===true;
  for(const [k,s]of Object.entries(data.pmCxPaper||{}).slice(-300))if(paperDraft(k,s))d.pmCxPaper[k]=s;
  d.pmClinicSheet=lastPaper(data.pmClinicSheet)||null;
  if(lookup.has(data.pmClinicLast))d.pmClinicLast=data.pmClinicLast;
  for(const f of films){
   const t=data.pmClinicAt?.[f.n];
   if(Number.isFinite(t)&&t>=0&&t<f.seconds)d.pmClinicAt[f.n]=t;
   if(data.pmClinicWatch===f.n)d.pmClinicWatch=f.n
  }
 }
 function include(add){
  add('pm',base,'高项专题','考点辨析课','429 练习题 单项选择 先答后听 整章连播');
  add('pm',reportPath,'高项专题','大纲成绩与复习清单','综合知识 271 考点 订正 已标掌握 考点辨析');
  add('pm',base+'/mark','高项专题','辨析题录入与批改','录入答题卡 核对答案 记录错题 按页批改');
  add('pm',base+'/paper','高项专题','辨析课题纸与解析','打印 题库 空白试卷');
  for(const o of all)add('pm',path(o),'考点辨析',o.title+'　'+o.prompt,[o.clue,...o.options,PM.titles[o.n],o.page||'',local.data.pm?.notes?.[o.id]].join(' '))
 }
 function search(k){
  if(k==='cxSeek'&&$('#cxStats')){$('#cxGroups').innerHTML=markedGroups(+$('#cxStats').dataset.n);return true}
  if(k!=='cxQuery'||!$('#cxCatalog'))return false;
  $('#cxCatalog').innerHTML=catalog();return true
 }
 return {bindFilm,filmel,tools,films,all,totalTime,lookup,byCode,path,play,link,base,daily,print,forDay,exportSet,include,search,view,recover,bind,collect,count,sheetSet,grade,stamp,exportGrade,evidence,tabulate,exportReview}
})();
