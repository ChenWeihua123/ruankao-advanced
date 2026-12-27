'use strict';
/* 同一项目背景，题目条件相互独立。案例、题纸、图解与教材跳转共用题号。 */
const pmEvidence=(()=>{
 const base='major/evidence',book='major-evidence',pdf=pmPrintData[book],lookup=new Map(),byCode=new Map(),byUnit=new Map();
 const pointNames=[['对照依据','分析与行动','结果与记录'],['查证据','下判断','验证与改进']];
 const moreNames=[['输入','工具与技术','输出'],['调取材料','对照与推演','验证与假设']];
 const topic=['管理过程','绩效目标'];
 const films=pmEvidenceFilms.map(({n,seconds,voice,items})=>{
  const goal=Number(n>10),ch=goal?18:n+7,file='evidence/d'+n;
  const rows=items.map(([code,name,prompt,a,b,c,error,r,s,t,pair,unit,index,diagram,start,reveal,steps,critique,stop,subs],i)=>{
   const u=pmFind(unit),section=u.section,chapter=u.chapter,course=pmUnits(section),scope=u.scope;
   const label=u.caption.split(' · ')[0],focus=goal?u.targets[index][0]:label;
   const pg=goal?(n===16||n===18&&index>=3?u.end:u.page):u.tablePage;
   const table=goal?'18-'+[1,2,4,5,6,7,8,9][n-11]:u.sourceTable;
   const points=[a,b,c],keys=points.map(s=>s.match(/【(.+?)】/)[1]),clean=points.map(s=>s.replace(/[【】]/g,''));
   const id='pmd-'+code,title=code+'　'+name;
   const o={code,id,title,i,n,goal,name,prompt,focus,label,chapter,scope,section,pg,table,u,course,index,points,keys,clean,error,more:[r,s,t],pair:pair.split(' '),diagram,start:start/12,reveal:reveal/12,steps:steps.map(s=>s/12),review:critique/12,stop:stop/12,subs,script:subs.map(row=>row[2]).join(''),evidence:true};
   lookup.set(id,o);byCode.set(code,o);
   for(const k of course){
    if(!byUnit.has(k.code))byUnit.set(k.code,[]);
    byUnit.get(k.code).push(o)
   }
   return o
  });
  return {n,seconds,voice,rows,goal,file,ch,title:goal?rows[0].label:PM.titles[ch],no:goal?rows[0].section:String(ch)}
 });
 const film=n=>films[n-1],get=c=>byCode.get(c),list=u=>byUnit.get(u.code)||[];
 const all=films.flatMap(f=>f.rows),totalTime=sum(films.map(f=>f.seconds)),voiceTime=sum(films.map(f=>f.voice));
 const setPath=f=>base+'/set/'+f.n,path=(o,k='')=>base+'/'+o.code+(k&&k!=='all'?'/'+k:''),play=(o,at='')=>base+'/film/'+o.code+(at?'/'+at:'');
 const resume=f=>base+'/film/'+f.n,paperPath=(k='all',m='')=>base+'/paper/'+k+(m?'/'+m:'');
 const paired=o=>o.pair.map(get),day=(n,d)=>all.filter(o=>d.list.includes(o.goal?o.u:o.course[2]));
 const time=t=>pmClock(Math.round(t)),slotNames=o=>pointNames[o.goal];
 const result=o=>db.results[o.id],mark=o=>db.pmDMarks[o.id],unseen=o=>!result(o),miss=o=>!!result(o)?.miss,pass=o=>!unseen(o)&&!miss(o);
 const starred=o=>!!db.stars[o.id],due=o=>!!db.reviews[o.id]&&db.reviews[o.id].next<=dateKey();
 const hit=(m,j)=>!!((m||0)&(1<<j)),score=m=>+hit(m,0)+ +hit(m,1)+ +hit(m,2);
 const label=o=>unseen(o)?db.drafts[o.id]?.trim()?'有草稿':'未自评':(score(mark(o))+' / 3　'+(due(o)?'已到期':miss(o)?'待订正':result(o).wrong?'已订正':'已通过'));
 const pick=a=>a.find(miss)||a.find(due)||a.find(unseen)||a[0];
 const summarize=a=>({passed:a.filter(pass).length,missed:a.filter(miss).length,wait:a.filter(unseen).length,due:a.filter(due).length,got:sum(a.map(o=>score(mark(o))))});
 const modes=[['all','全部状态'],['left','未自评'],['miss','待订正'],['due','到期复习'],['star','已收藏'],['pass','已通过'],['note','有笔记']];
 const areas=[['all','全部专题'],['process','十大管理'],['goal','八大绩效域']];
 const hasNote=o=>!!db.notes[o.id]?.trim();
 const matchers={all:()=>true,pass,miss,due,left:unseen,star:starred,note:hasNote,process:o=>!o.goal,goal:o=>!!o.goal};
 const options=[...areas,...modes.slice(1)];
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const id='weak'+k+j;
  matchers[id]=o=>o.goal===k&&miss(o)&&!hit(mark(o),j);
  options.push([id,topic[k]+' · 漏写'+pointNames[k][j]])
 }
 for(const f of films){
  const k='s'+f.n;
  options.push([k,f.no+'　'+f.title]);matchers[k]=o=>o.n===f.n
 }
 const valid=k=>Object.hasOwn(matchers,k)||/^d(30|60)_[1-9]\d?$/.test(k)&&+k.split('_')[1]<=+k.slice(1,3);
 function collection(k){
  if(!valid(k))k='all';
  if(k[0]==='d'&&k!=='due'){
   const [n,d]=k.slice(1).split('_').map(Number);
   return {rows:day(n,pmBuildDays(n)[d-1]),k,title:n+' 天计划 · 第 '+d+' 天'}
  }
  return {rows:all.filter(matchers[k]),k,title:options.find(([s])=>s===k)[1]}
 }
 const sheet=(o,ans=false,cls='pmPair')=>pmPDF(book,[[pdf.items[o.code][+ans]]],ans?'本题解析 PDF':'本题题纸 PDF',cls);
 const grade=(o,mask,typed='')=>{
  if(!Number.isInteger(mask)||mask<0||mask>7)return;
  const old=db.reviews[o.id],level=old?.level||0,ok=mask===7;
  const step=ok?(old?.day===dateKey()&&level?level:Math.min(5,level+1)):0;
  db.pmDMarks[o.id]=mask;
  db.reviews[o.id]={day:dateKey(),next:dateKey([1,3,7,14,30,60][step]),level:step,typed};
  db.pmDLast=o.id;
  if(db.drafts[o.id]===typed)delete db.drafts[o.id];
  const note=ok?'三项齐全':'补写'+slotNames(o).filter((_,j)=>!hit(mask,j)).join('、');
  rememberResult(o.id,ok,score(mask)+' / 3　'+note);
  tick('evidence',o.id)
 };
 const overview=ls=>{
  const w=summarize(ls);
  return `<div class="cxNumbers"><div><strong>${w.passed}<span> / ${ls.length}</span></strong>三项齐全</div>${meter(w.passed,ls.length)}<span>${w.missed} 待订正　·　${w.wait} 未自评　·　${w.due} 到期</span></div>`
 };
 const line=(o,k='')=>href(path(o,k),`${I(pass(o)?'circle-check':miss(o)?'rotate-ccw':'circle',16)}<span><small>${o.code}　${o.section}　·　${esc(o.focus)}</small>${esc(o.name)}</span><small>${label(o)}</small>`,'wkRow evRow');
 const groupPicker=(f,filmMode=false)=>`<label class="select"><select aria-label="切换专题" id="evTopic" data-movie="${+filmMode}">${films.map(t=>`<option value="${t.n}" ${t===f?'selected':''}>${t.no}　${esc(t.title)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const top=(f,movie=false)=>`<div class="row between pmBack">${crumb(base,'案例联训')}${groupPicker(f,movie)}</div>`;
 const cue=(o,pt='')=>o?href(play(o,pt),I('play',15)+' '+(pt?'看图解':'本题视频')+'　'+pmClock(pt?o.reveal:o.start),'btn small'):'';
 const caption=f=>f.no+'　'+f.title;
 const targetLink=(o,cls='minor')=>href('major/syllabus/'+o.chapter+'/'+pmDash(o.scope),'大纲 '+esc(o.scope),cls);
 function catalog(){
  const q=(state.evQuery||'').trim(),mode=state.evMode||'all',area=state.evArea||'all',active=!!q||mode!=='all';
  let num=0;
  const html=films.map(f=>{
   const rows=f.rows.filter(o=>matchers[area](o)&&matchers[mode](o)&&(!q||match([o.title,o.focus,f.title,o.prompt,o.clean,o.more,o.keys,o.section,o.pg,'表 '+o.table,o.error,o.script,o.course.map(v=>v.code),db.notes[o.id]].flat().join(' '),q)));
   if(!rows.length)return '';
   const w=summarize(f.rows),first=pick(rows);
   num+=rows.length;
   return `<section class="cxLibRow">
   <div class="cxChapter"><span class="cxNo">${f.no}</span>
   ${href(setPath(f),`<b>${esc(f.title)}</b><small>${f.rows[0].code}–${f.rows.at(-1).code}　·　${w.passed} / ${f.rows.length} 通过　·　${time(f.seconds)}${w.missed?'　·　'+w.missed+' 待订正':''}</small>`,'cxChapTitle')}
   <div class="buttons">${href(resume(f),I('play',15)+(db.pmDAt[f.n]?' 续看':' 连播'),'btn small')}${href(path(first),w.wait||w.missed?'练习':'重练','btn small')}</div></div>
   <details class="cxListing" ${active?'open':''}><summary>${active?'匹配 ':'展开 '}${rows.length} 道案例</summary><div>${rows.map(o=>line(o)).join('')}</div></details></section>`
  }).join('');
  return (active||area!=='all'?`<div class="row between cxListHead"><span class="pmMeta" role="status">找到 ${num} 道案例</span><button class="minor" data-act="evReset">清空筛选</button></div>`:'')+(html?`<div class="panel cxLibrary">${html}</div>`:empty('该范围内没有匹配的案例。'))
 }
 actions.evReset=()=>{state.evMode=state.evArea='all';state.evQuery='';render(false)};
 function home(){
  const last=lookup.get(db.pmDLast),o=last&&!pass(last)?last:pick(all),f=film(db.pmDWatch)||film(o.n),w=summarize(all);
  return pmHead('evidence','案例联训','三院转诊平台 · 49 个管理过程与 39 项绩效目标 · 18 节图解课')+
   `<section class="panel cxResume"><div><span class="pmMeta">${unseen(o)?'下一题':miss(o)?'待订正':'巩固练习'}　·　${esc(film(o.n).title)}　·　${o.code}</span>
   <h2>${esc(o.name)}</h2>
   <div class="buttons">${href(path(o),'开始作答','btn primary')}${href(resume(f),I('play',15)+' '+(db.pmDAt[f.n]?'续看 '+pmClock(db.pmDAt[f.n]):'看图解课'),'btn')}
   ${href(base+'/report','查漏项','btn')}${w.due?href(path(all.find(due),'due'),'到期复习 '+w.due,'btn'):''}${w.missed?href(path(all.find(miss),'miss'),'订正 '+w.missed+' 题','btn'):''}</div></div>
   ${overview(all)}</section>
   <div class="row between cxListHead"><h2>按知识点练案例</h2><div class="buttons">${href(paperPath(),'题纸与解析','minor')}${pmPDF(book,null,'下载全册 · 141 页','minor')}</div></div>
   <p class="wkIntro">先写项目经理怎么做，再用另一道题检查效果。88 道原创题共用虚构项目背景，各题条件独立。每题核对三项，记录漏写的依据、行动或证据。</p>
   <div class="pmSearch cxFilter">${queryBox('evQuery','搜题号、过程名、页码或关键词')}${select('evArea',areas,state.evArea||'all','管理过程或绩效域')}${select('evMode',modes,state.evMode||'all','联训状态')}</div>
   <div id="evCatalog">${catalog()}</div>
   <p class="pmHint">影片总长 ${pmLong(totalTime)}。其中约 ${Math.round(voiceTime/60)} 分钟为普通话合成导入，配中文字幕。其余时间用于读题、动画图解、分步作答和易错提醒。看视频不影响自评。</p>`
 }
 function group(f){
  const o=pick(f.rows),k='s'+f.n,at=db.pmDAt[f.n];
  return top(f)+`<section class="panel cxResume"><div><span class="pmMeta">${f.rows[0].code}–${f.rows.at(-1).code}　·　${topic[f.goal]}　·　视频 ${time(f.seconds)}，含口播 ${time(f.voice)}</span>
   <h1 class="wkTitle">${esc(caption(f))}</h1><div class="buttons">${href(path(o,k),'开始练习','btn primary')}${href(resume(f),I('play',15)+' '+(at?'续看 '+pmClock(at):'连播图解'),'btn')}${href(paperPath(k),'本组题纸','btn')}</div></div>${overview(f.rows)}</section>
   <div class="pmGrid"><section class="panel pmData"><div class="row between"><h2>${topic[f.goal]}练习</h2><small>共 ${f.rows.length} 题</small></div>${f.rows.map(o=>line(o,k)).join('')}</section>
   <aside class="pmAside stack"><section class="panel pmData"><h2>怎样写满三点</h2>
   <p class="desc">${f.goal?'先交代要查哪份记录，按题目口径比较实际和目标。最后写怎样验证判断、跟踪改进。':'指出题中的条件及所需依据，写清谁用什么方法采取行动，再说明形成的结果及后续记录。'}</p>
   ${href(pmChapter(f.ch),'回到第 '+f.ch+' 章','pmPair')}${href('major/cases/'+f.ch,'本章案例分析','pmPair')}${href(base+'/report','查看遗漏项','pmPair')}
   ${pmPDF(book,[[pdf.items[f.rows[0].code][0],pdf.items[f.rows.at(-1).code][0]]],'题纸 PDF','pmPair')}
   ${pmPDF(book,[[pdf.items[f.rows[0].code][1],pdf.items[f.rows.at(-1).code][1]]],'分步解析 PDF','pmPair')}
   </section><div class="buttons">${f.n>1?href(setPath(film(f.n-1)),'上一组','btn'):''}${f.n<films.length?href(setPath(film(f.n+1)),'下一组','btn'):href(base,'返回目录','btn')}</div></aside></div>`
 }
const highlight=s=>esc(s).replace(/【(.*?)】/g,'<strong>$1</strong>');
 function references(o){
  const u=o.u,g=o.goal;
  return `<div class="evRef">
   <div class="row between"><h3>${g?'效果检查':'过程精讲'}　${esc(o.focus)}</h3>${targetLink(o)}</div>
   ${o.more.map((txt,j)=>{
    const v=o.course[j];
    return `<div class="evRead">
     <h4>${moreNames[g][j]}</h4><p>${highlight(txt)}</p>
     ${g?'':`<details><summary>展开${moreNames[0][j]}清单 · ${v.items.length} 项</summary><ol>${v.items.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>`}
     <div class="buttons">${pmUnit(v,'讲义 '+v.code,'minor')}${pmUnit(v,'教材微课','minor',true)}${href(pmPageIndex(v.page),'第 '+v.page+' 页','minor')}</div>
    </div>`
   }).join('')}
   <div class="buttons">${g?pmUnit(u,'对照完整目标表','btn small'):href('itto/pr'+u.process,'过程表练习','btn small')+href('recall/pr'+u.process,'默写整个过程','btn small')}
   ${href(pmPageIndex(o.pg),'查表 '+o.table+' · '+o.pg+' 页','btn small')}${pmBookLink(o.course,'精讲 PDF','btn small')}
   ${pmLabList(u).map(([n,url])=>href(url,'动手算 · '+esc(n),'btn small')).join('')}</div></div>`
 }
 const trap=o=>`<div class="evTrap"><b>易错点</b>${esc(o.error)}</div>`;
 const related=o=>`<div class="evSwap"><small>换个角度 · ${o.goal?'项目经理怎样做':'怎样验证效果'}</small>${paired(o).map(t=>href(path(t),`<span>${t.code}　${esc(t.name)}</span><small>${label(t)}</small>`,'pmPair')).join('')}</div>`;
 const prev=o=>{
  const r=db.reviews[o.id];
  return r?`<details class="evPrev"><summary>上次作答　${esc(r.day)}　·　${label(o)}</summary>
   <p>${esc(r.typed||'上次口述或在纸上作答。')}</p><small>${esc(result(o)?.note||'')}　·　复习日 ${esc(r.next)}</small></details>`:''
 };
 const navigation=(o,k)=>{
  const current=all.indexOf(o),normal=!k||k==='all',ls=normal?all:collection(k).rows;
  const a=normal?all[current-1]:null,b=normal?all[current+1]:ls.find(t=>all.indexOf(t)>current)||ls.find(t=>t!==o);
  return `<div class="buttons">${a?href(path(a),'上一题 '+a.code,'btn'):''}${b?href(path(b,k),'下一题 '+b.code,'btn'):href(base,normal?'返回目录':'完成本组','btn')}</div>`
 };
 function switcher(o,k){
  const active=k&&k!=='all',f=film(o.n);
  const {rows,title}=active?collection(k):{rows:f.rows,title:f.title};
  const links=rows.length>30?rows.filter(s=>s.n===o.n):rows;
  return `<div class="row between wkRun"><h2>${esc(title)}</h2><small>${rows.length} 题</small></div>
   ${rows.length>30?'<small>只列出当前组题号</small>':''}
   ${links.length?`<div class="wkDots">${links.map(t=>href(path(t,k),t.code,'wkDot '+(pass(t)?'ok':miss(t)?'bad':''),'aria-current="'+String(t===o)+'" title="'+esc(t.name+' · '+label(t))+'"')).join('')}</div>`:''}
   ${!rows.length?'<p class="pmHint">这组练习已完成。</p>':''}
   ${href(setPath(f),'本组案例','pmPair')}${href(paperPath(active?k:'s'+o.n),'打印本组题纸','pmPair')}
   ${href(base+'/report','查缺补漏','pmPair')}${href(base,'全部专题','pmPair')}`
 }
 function gradePanel(o){
  return `<div class="row between"><h2>${o.section}　${esc(o.focus)}</h2>${sheet(o,true,'minor')}</div>
   <p class="wkIntro">勾选自己已写对的内容。用词可以不同，重点看判断与依据。本练习采用自评，分值仅供复习。</p>
   <div class="evChecks">
    ${o.points.map((s,j)=>`<label class="evPoint"><input type="checkbox" data-ev-point="${j}"><span><small>0${j+1}　${slotNames(o)[j]}</small>${highlight(s)}</span></label>`).join('')}
   </div>
   ${trap(o)}
   <div id="evRecord"><div class="row between"><span role="status" id="evCount">已写对 0 / 3 项</span>
     <div class="buttons"><button class="btn small" id="evAll">勾选全部</button><button class="btn primary" id="evSave">记录 0 项</button></div>
   </div><p class="pmHint">漏写任一项会加入错题本，明天重练。三项齐全后逐步延长复习间隔。</p></div>
   <div id="evSaved" role="status" hidden></div>
   <div class="buttons">${cue(o,'diagram')}${href(play(o,'step1'),'对照三步作答','btn small')}${href(play(o,'trap'),'重看易错点','btn small')}</div>
   ${related(o)}${references(o)}`
 }
 function exercise(o,k){
  const f=film(o.n),r=db.reviews[o.id];
  return `<div class="row between pmBack">${crumb(setPath(f),f.title)}${href(base,'全部案例联训','minor')}</div>
  <div class="pmGrid" id="evExercise" data-id="${o.id}" data-queue="${k}"><div class="stack">
   <section class="panel pmData">
    <div class="row between"><span class="pmMeta">${o.code}　·　三院转诊平台　·　模拟情境</span>${heart(o.id)}</div>
    <h1 class="wkTitle">${esc(o.name)}</h1>
    <p class="evPrompt">${esc(o.prompt)}</p>
    <label class="wkWrite"><span class="row between">我的作答<small>草稿自动保存在此浏览器</small></span>
    <textarea data-store="drafts" data-id="${o.id}" id="evDraft" rows="5" maxlength="5000" placeholder="${o.goal?'写明要查的证据、对比判断和验证方法。':'写清依据、具体动作和形成的成果。若需计算，请写明公式与单位。'}">${esc(db.drafts[o.id])}</textarea></label>
    <div class="row between wkReveal"><div class="buttons"><button class="btn primary" id="evCheck" aria-controls="evAnswer" aria-expanded="false">核对三项</button>
    <button class="btn" id="evTip" aria-expanded="false" aria-controls="evHint">填空提示</button></div><span class="pmHint" id="evStatus">${label(o)}</span></div>
    <div id="evHint" hidden></div>
    <div id="evAnswer" class="wkCheck" hidden></div>
    ${r?prev(o):''}
    <div class="wkBottom" id="evNav">${navigation(o,k)}</div>
   </section>
   <section class="panel pmData">${noteEditor(o.id,'哪个条件影响了结论？下次怎样写得更具体？')}</section>
  </div><aside class="pmAside stack"><section class="panel pmData" id="evQueue">${switcher(o,k)}</section>
   <section class="panel pmData"><h2>先练，再听</h2><p class="desc">可用纸笔或口述，展开答案后逐项自评。每题有独立条件和两道关联练习。</p>
   ${href(play(o),I('play',15)+' 本题视频　'+pmClock(o.start),'pmPair')}${sheet(o)}
   ${href(pmPageIndex(o.pg),'对照教材 · 第 '+o.pg+' 页','pmPair')}${targetLink(o,'pmPair')}${pmAtlas.evidence(o)}${pmWeave.evidence(o)}${pmBoard.evidence(o)}</section></aside></div>`
 }
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[，。！？·“”‘’\s,,、.]/g,'');
 const hints=o=>o.points.map((s,j)=>`<label class="evBlank"><small>0${j+1}　${slotNames(o)[j]}</small>
    ${esc(s).replace(/【.*?】/g,'<input autocomplete="off" maxlength="80" aria-label="填空 '+(j+1)+'" data-ev-blank="'+j+'">')}</label>`).join('')+
   '<div class="buttons"><button class="btn small" id="evWord">核对关键词</button><p class="pmHint" id="evDiag" role="status">提示练习不计入成绩。</p></div>';
 function bindExercise(root){
  const o=lookup.get(root.dataset.id),k=root.dataset.queue,draft=$('#evDraft'),hint=$('#evHint'),tip=$('#evTip'),check=$('#evCheck'),ans=$('#evAnswer');
  if(db.pmDLast!==o.id){db.pmDLast=o.id;save()}
  const hideHint=()=>{tip.setAttribute('aria-expanded','false');hint.hidden=true;tip.textContent='填空提示'};
  const close=()=>{check.setAttribute('aria-expanded','false');ans.hidden=true;check.textContent='核对三项'};
  tip.onclick=()=>{
   if(!hint.hidden){hideHint();return}
   close();
   if(!hint.innerHTML)hint.innerHTML=hints(o);
   tip.setAttribute('aria-expanded','true');hint.hidden=false;tip.textContent='收起提示';
   $('#evWord').onclick=()=>{
    const inputs=$$('[data-ev-blank]',hint),wrong=[];
    for(const [j,el] of inputs.entries()){
     const hit=norm(el.value)===norm(o.keys[j]);
     el.setAttribute('aria-invalid',String(!hit));if(!hit)wrong.push(j+1)
    }
    $('#evDiag').textContent=wrong.length?'第 '+wrong.join('、')+' 空与参考用词不同。可展开核对同义表达。':'三个关键词都匹配。试着脱离提示作答。'
   }
  };
  check.onclick=()=>{
   if(!ans.hidden){close();return}
   hideHint();
   if(!ans.innerHTML){ans.innerHTML=gradePanel(o);prepare()}
   check.setAttribute('aria-expanded','true');ans.hidden=false;check.textContent='遮住答案';
   if(ans.getBoundingClientRect().top>innerHeight-150)check.scrollIntoView?.({block:'start'})
  };
  function prepare(){
   const boxes=$$('[data-ev-point]',ans),allBtn=$('#evAll'),saveBtn=$('#evSave');
   const value=()=>boxes.reduce((a,x,j)=>x.checked?a|(1<<j):a,0);
   let recorded=false;
   const sync=()=>{
    const n=score(value());
    $('#evCount').textContent='已写对 '+n+' / 3 项';
    allBtn.textContent=n===3?'取消全选':'勾选全部';saveBtn.textContent='记录 '+n+' 项'
   };
   for(const el of boxes)el.onchange=sync;
   allBtn.onclick=()=>{const t=value()!==7;for(const b of boxes)b.checked=t;sync()};
   saveBtn.onclick=()=>{
    if(recorded||ans.hidden)return;
    const m=value(),typed=draft.value;
    recorded=true;
    grade(o,m,typed);
    for(const b of boxes)b.disabled=true;
    draft.readOnly=true;
    $('#evRecord').hidden=true;
    const saved=$('#evSaved');saved.hidden=false;
    saved.innerHTML=`<p>${esc(result(o).note)}　·　${m===7?'已通过':'已加入错题本'}</p>
     <small>下次复习　${db.reviews[o.id].next}</small>
     <div class="row between">${navigation(o,k)}<button class="minor" id="evAgain">重新作答</button></div>`;
    $('#evAgain').onclick=()=>render();
    $('#evQueue').innerHTML=switcher(o,k);
    $('#evNav').innerHTML=navigation(o,k);
    $('#evStatus').textContent=label(o)
   }
  }
 }
const cueList=[['start','读题'],['diagram','看讲评'],['step1','要点一'],['step2','要点二'],['step3','要点三'],['trap','易错点']];
 const moments=o=>[o.start,o.reveal,...o.steps,o.review];
 const explain=(o,count=3)=>`<div class="evpoints">${o.points.slice(0,count).map((p,j)=>`<p><small>${slotNames(o)[j]}</small>${highlight(p)}</p>`).join('')}</div>`;
 const transcript=o=>`<div class="wkTranscript">${o.subs.map(([s,t,l])=>`<button data-cx-at="${s}"><small>${pmClock(s)}</small>${esc(l)}</button>`).join('')}</div>`;
 function timeline(o,shown,review,phase){
  return `<div class="cxFilmCaption">
   <div class="row between"><b>${esc(o.title)}</b>${href(path(o),'单题作答','btn small')}</div>
   <p>${esc(o.prompt)}</p>${shown?`<h3>${o.section}　${esc(o.focus)}</h3>${explain(o,phase)}`:'<small>先写三点，再看图解。连播不计分。</small>'}
   ${review?trap(o)+related(o):''}
   ${shown?`<div class="buttons">${pmUnit(o.u,'教材讲义','btn small')}${pmAtlas.evidence(o,'btn small')}${pmWeave.evidence(o,'btn small')}${pmBoard.evidence(o,'btn small')}${sheet(o,true,'btn small')}${href(pmPageIndex(o.pg),'教材第 '+o.pg+' 页','minor')}</div>`:''}
   </div>`
 }
 function videoPage(f,o,where){
  const j=Math.max(0,cueList.findIndex(([a])=>a===where)),t=o?moments(o)[j]:db.pmDAt[f.n]||0;
  const v=o||f.rows.findLast(q=>q.start<=t)||f.rows[0];
  return top(f,true)+`<div class="cxTop row between">
   <div><span class="pmMeta">案例联训　·　${f.rows.length} 题　·　全长 ${time(f.seconds)}　·　含口播 ${time(f.voice)}</span>
   <h1>${esc(caption(f))}</h1></div>
   <div class="buttons">${href(setPath(f),'本组练习','btn')}${href(paperPath('s'+f.n),'打印题纸','btn')}</div></div>
   <div class="pmGrid" id="evFilm" data-n="${f.n}" data-from="${t}" data-manual="${o?1:0}">
    <div class="stack"><div class="panel cxFilm">
    ${pmClinic.filmel(f,false,'案例联训').replace('整章','整组')}
    <div class="cxStepper">
     <div class="buttons"><button class="btn small" data-cx-step="prev" ${v.i?'':'disabled'}>上一题</button>
      ${cueList.map(([k,l],i)=>`<button class="btn small" data-cx-step="${['repeat','reveal','step1','step2','step3','review'][i]}"${i===1?' title="跳到图解与配音"':''}>${l}</button>`).join('')}
      <button class="btn small" data-cx-step="next" ${v.i===f.rows.length-1?'disabled':''}>下一题</button></div>
     <label><input type="checkbox" data-cx-pause ${db.pmDPause?'checked':''}> 揭晓前暂停</label>
    </div>
    ${pmClinic.tools(f,v,'案例联训').replace('整章','本组')}
    <p id="cxMotion" class="pmHint" role="status">${o?'从 '+pmClock(t)+' 开始':t?'上次看到 '+pmClock(t):'先读题，再听普通话导入。分步答案和易错提醒以板书呈现。'}</p>
    <div id="cxNow">${timeline(v,t>=v.reveal,t>=v.review,v.steps.filter(p=>p<=t).length)}</div>
   </div>
   <details class="panel pmData cxScript"><summary>逐题文字稿、字幕与时间点</summary>
    ${f.rows.map(a=>`<div class="cxRead">
     <button class="minor" data-cx-at="${a.start}">${I('play',15)} ${pmClock(a.start)}　${esc(a.title)}</button>
     <h3>${esc(a.prompt)}</h3>
     <div class="buttons">${moments(a).slice(1).map((p,k)=>`<button class="minor" data-cx-at="${p}">${k?cueList[k+1][1]:'图解'}　${pmClock(p)}</button>`).join('')}</div>
     <p class="pmHint">点击字幕定位普通话导入</p>${transcript(a)}
     <h3>${esc(a.focus)}</h3>${explain(a)}${trap(a)}${href(path(a),'本题作答与拓展讲义','minor')}
     </div>`).join('')}
   </details>
   <div class="buttons">${f.n>1?href(resume(film(f.n-1)),'上一组','btn'):''}${f.n<18?href(resume(film(f.n+1)),'下一组','btn'):href(base,'回到目录','btn')}</div>
   </div><aside class="panel pmData"><h2>按题定位</h2><div class="cxCues">${f.rows.map(a=>`<button data-cx-at="${a.start}" aria-current="${a===v}"><span>${esc(a.title)}</span><small>${pmClock(a.start)}</small></button>`).join('')}</div></aside>
  </div>`
 }
 const lineMD=(o,mode,pub=pmPublic)=>{
  const url=p=>pub+p;
  const header='#### ['+o.title+']('+url(path(o))+')\n\n';
  if(mode==='q')return header+o.prompt+'\n\n'+slotNames(o).map((s,j)=>(j+1)+'. '+s+'　________________________').join('\n')+'\n\n';
  const dirs=slotNames(o);
  const filmLine=['读题','图解','作答一','作答二','作答三','易错点'].map((s,i)=>'['+s+' '+pmClock(moments(o)[i])+']('+url(play(o,cueList[i][0]))+')').join(' · ');
  return header+'**'+o.focus+'**　[大纲 '+o.scope+']('+url('major/syllabus/'+o.chapter+'/'+pmDash(o.scope))+')　[表 '+o.table+'，第 '+o.pg+' 页]('+url(pmPageIndex(o.pg))+')\n\n'+
   o.prompt+'\n\n'+o.points.map((v,j)=>'- [ ] '+dirs[j]+'　'+v.replace(/【(.*?)】/g,'**$1**')).join('\n')+'\n\n**易错点**　'+o.error+'\n\n'+
   o.more.map((v,j)=>'- ['+o.course[j].code+'　'+moreNames[o.goal][j]+']('+url(pmPath(o.course[j]))+')　'+v+'　[微课]('+url(pmPath(o.course[j],true))+')'+(o.goal?'':'\n  - '+o.course[j].items.join('、'))).join('\n')+'\n\n'+
   filmLine+'\n\n> '+o.script+'\n\n'+
   '换个角度　'+paired(o).map(v=>'['+v.title+']('+url(path(v))+')').join('　')+'\n\n'
 };
 const methods=[['questions','空白题纸'],['answers','分步解析'],['mix','题纸与解析']];
 const blocks=m=>m==='mix'?['q','a']:m==='answers'?['a']:['q'];
 function markdown(rows,m='mix',pub=pmPublic){
  return '# 信息系统项目管理师 · 案例联训\n\n三院转诊平台为虚构练习，'+rows.length+' 道情境题分别设定条件。每题三项，按自己写出的实质内容逐项核对。教材页码按第 4 版印刷页标注。\n\n'+blocks(m).map(b=>'## '+(b==='q'?'空白题纸':'分步解析')+'\n\n'+rows.map((o,j)=>(!j||rows[j-1].n!==o.n?'### '+caption(film(o.n))+'\n\n':'')+lineMD(o,b,pub)).join('')).join('---\n\n')
 }
 function paper(scope,mode){
  const {k,title,rows}=collection(scope),m=methods.find(([s])=>s===mode)?.[0]||'questions',opts=options.some(([s])=>s===k)?options:[[k,title],...options];
  return `<div class="cxNP"><div class="row between pmBack">${crumb(base,'案例联训')}${href('major/print','打印资料','minor')}</div>`+
   heading('案例联训题纸','按专题、遗漏项或复习日组题。题纸和解析分开排版。',`<div class="buttons"><button class="btn" id="evMD">${I('download',15)} Markdown</button><button class="btn primary" id="evPrint">${I('printer',15)} 打印</button></div>`)+
   `<div class="filterBar"><label class="select"><select id="evScope" aria-label="选择题纸范围">${opts.map(([p,n])=>`<option value="${p}" ${p===k?'selected':''}>${esc(n)}</option>`).join('')}</select>${I('chevron-down',15)}</label>
     <div class="buttons">${methods.map(([p,t])=>href(paperPath(k,p),t,'btn small'+(p===m?' primary':''))).join('')}</div></div>
   <div class="buttons cxRange">${pmPDF(book,null,'整本 PDF · '+pdf.pages+' 页','btn small')}
    ${rows.length&&/^s\d+$|^(all|process|goal)$/.test(k)?blocks(m).map(b=>pmPDF(book,rows.map(o=>[pdf.items[o.code][+(b==='a')]]),b==='q'?'对应题纸 PDF':'对应解析 PDF','btn small')).join(''):''}</div></div>
   <section class="panel cxPaper" id="evPaper" data-scope="${k}" data-kind="${m}">${!rows.length?empty('当前范围还没有可打印的案例。',href(base,'去做练习','btn')):blocks(m).map(b=>`<article>
    <header><small>信息系统项目管理师 · 案例联训　/　${esc(title)}</small><h2>${b==='q'?'模拟题纸':'分步解析'}　${rows.length} 题</h2>
    <p class="pmHint">三院转诊平台为模拟项目，各题条件相互独立。${b==='q'?'每题写三点，涉及计算请写单位与假设。':'自评时可接受同义表达。教材定位按第四版印刷页。'}</p></header>
    ${rows.map((o,j)=>`<div class="cxPaperBox">${!j||rows[j-1].n!==o.n?`<h3>${esc(caption(film(o.n)))}</h3>`:''}
    <div class="row between"><b>${esc(o.title)}</b>${href(b==='q'?path(o):play(o),'教材 '+o.section+'　·　视频 '+pmClock(o.start),'minor')}</div>
    <p>${esc(o.prompt)}</p>
    ${b==='q'?slotNames(o).map((s,j)=>`<div class="wkLines">${j+1}　${s}</div>`).join(''):`<p><b>${esc(o.focus)}</b>　·　表 ${o.table}　·　第 ${o.pg} 页</p>
     ${o.points.map((v,j)=>`<p>□　${slotNames(o)[j]}　${highlight(v)}</p>`).join('')}
     <p><b>易错点</b>　${esc(o.error)}</p>${o.more.map((s,j)=>`<p>${o.course[j].code}　${esc(s)}</p>`).join('')}<small>关联练习　${o.pair.join('　')}</small>`}
    </div>`).join('')}</article>`).join('')}</section>`
 }
 function bindPaper(node){
  const {scope,kind}=node.dataset,md=$('#evMD'),p=$('#evPrint'),ls=collection(scope).rows;
  md.disabled=p.disabled=!ls.length;
  $('#evScope').onchange=e=>go(paperPath(e.target.value,kind));
  md.onclick=()=>download('高项-案例联训-'+scope+'-'+kind+'.md',markdown(ls,kind),'text/markdown;charset=utf-8');
  p.onclick=()=>window.print()
 }
function report(){
  const w=summarize(all),next=pick(all);
  const groups=pointNames.map((slots,idx)=>{
   const rows=all.filter(o=>o.goal===idx),done=rows.filter(o=>!unseen(o));
   return `<section class="panel pmData"><div class="row between"><h2>${topic[idx]}</h2><small>自评 ${done.length} / ${rows.length} 题</small></div>
   ${slots.map((s,j)=>{
    const k='weak'+idx+j,a=done.filter(matchers[k]),n=done.length-a.length;
    return `<div class="evWeak"><div class="row between"><b>${s}</b><small>${done.length?n+' / '+done.length+' 已写到':'未自评'}</small></div>
     ${meter(n,done.length||1)}
     ${a.length?`<div class="buttons">${href(path(a[0],k),'补练 '+a.length+' 题','btn small')}${href(paperPath(k),'打印漏项','minor')}</div>`:`<small>${done.length?'本项暂无遗漏。':'完成自评后可按遗漏项重练。'}</small>`}</div>`
   }).join('')}</section>`
  });
  return `<div class="row between pmBack">${crumb(base,'案例联训')}${href('mistakes','错题本','minor')}</div>`+
   heading('作答复盘','每题按最后一次自评统计。漏项只在已自评的题目中计算。',href(path(next),'继续练习','btn primary'))+
   `<section class="panel cxResume"><div><span class="pmMeta">${88-w.wait} 题已自评　·　共 264 项</span>
    <h2>已写到 ${w.got} 项，遗漏 ${(88-w.wait)*3-w.got} 项</h2>
    <div class="buttons">${w.missed?href(path(all.find(miss),'miss'),'待订正 '+w.missed,'btn'):''}${w.due?href(path(all.find(due),'due'),'到期复习 '+w.due,'btn'):''}
    ${w.missed?href(paperPath('miss'),'错题纸','btn'):''}${href(paperPath('all','answers'),'全部解析','btn')}</div>
   </div>${overview(all)}</section>
   <div class="evColumns">${groups.join('')}</div>
   <section class="panel pmData evComparison"><h2>对照练习</h2>
   <p class="wkIntro">把“行动是什么”和“怎样知道有效”连起来。每行两题，条件各自独立。</p>
   ${[['P06','G22','变更获批后怎样证明已生效'],['P23','G32','估算怎样帮助当下的决策'],['P42','G39','怎样判断风险应对和储备是否足够'],['P45','G21','货到现场能否证明合同已履行'],['P49','G01','干系人到场后是否有效参与']].map(([p,g,t])=>`<div class="evDuo"><b>${t}</b>${[get(p),get(g)].map(o=>href(path(o),`${esc(o.title)}<small>${label(o)}</small>`,'minor')).join('')}</div>`).join('')}
   </section>
   <section class="panel pmData"><h2>复习日历</h2>
    <p class="wkIntro">漏项隔天回顾。完整答出后按 3、7、14、30、60 天复习。同一天反复通过只升级一次。</p>
    ${all.some(o=>db.reviews[o.id])?uniq(all.map(o=>db.reviews[o.id]?.next).filter(Boolean)).sort().map(d=>{
     const rows=all.filter(o=>db.reviews[o.id]?.next===d);
     return `<details class="wkConnect"><summary>${esc(d)}　·　${rows.length} 题${d<=dateKey()?'　·　已到期':''}</summary>${rows.map(o=>line(o)).join('')}</details>`
    }).join(''):'<small>记录一次自评后，这里会列出下次复习的日期和题目。</small>'}
   </section>`
 }
 function forUnit(u){
  const a=list(u);
  if(!a.length)return '';
  return a.length===1?href(path(a[0]),'案例联训 · '+esc(a[0].title),'pmPair'):`<details class="wkConnect"><summary>目标联训 · ${a.length} 题</summary>${a.map(o=>href(path(o),esc(o.code+'　'+o.focus),'pmPair')).join('')}</details>`
 }
 function chapter(n,cls='pmPair'){
  if(n===18)return href(base+'/goals','绩效目标联训 · 39 题',cls);
  const f=film(n-7);
  return f&&f.ch===n?href(setPath(f),'过程联训 · '+f.rows.length+' 题',cls):''
 }
 function syllabus(x){
  const rows=all.filter(o=>o.scope===x.scope);if(!rows.length)return '';
  const o=pick(rows);
  return href(rows.length===1?path(o):setPath(film(o.n)),`<span>${I('clipboard-list',16)} 案例联训 · ${rows.length} 题</span><small>已通过 ${rows.filter(pass).length} / ${rows.length}</small>`,'pmPair mgScope')
 }
 function page(n){
  const a=all.filter(o=>o.pg===n);
  if(!a.length)return '';
  return `<section class="panel pmData"><div class="row between"><h2>表 ${a[0].table} · 案例联训</h2>${href(play(a[0]),'从此处连播','minor')}</div>${a.map(o=>line(o)).join('')}</section>`
 }
 function daily(n,d){
  const ls=day(n,d),k='d'+n+'_'+d.day;
  if(!ls.length)return '';
  return href(path(pick(ls),k),`<span>${I('clipboard-list',16)} 加练　案例联训 · ${ls.length} 题</span><small>通过 ${ls.filter(pass).length} / ${ls.length}</small>`,'pmPair')
 }
 function dailyMD(n,d){
  const ls=day(n,d),k='d'+n+'_'+d.day;
  return ls.length?'\n- 案例联训　['+ls.length+' 道情境题]('+pmPublic+path(ls[0],k)+')　[题纸]('+pmPublic+paperPath(k)+')　[分步解析]('+pmPublic+paperPath(k,'answers')+')':''
 }
 function include(add){
  add('pm',base,'高项专题','案例联训','三院转诊平台 49 个过程 十大管理 八大绩效域 39 项目标 88 题 图解课');
  add('pm',base+'/report','高项专题','作答复盘','补练漏项 复习日历 自评 错题');
  add('pm',paperPath(),'高项专题','案例联训题纸','打印 解析 模拟情境');
  for(const o of all)add('pm',path(o),'案例联训',o.title+'　'+o.focus,[o.prompt,o.clean.join(' '),o.error,o.more.join(' '),o.script,o.pg,o.section,film(o.n).title,local.data.pm?.notes?.[o.id]].join(' '))
 }
 function search(k){if(k!=='evQuery'||!$('#evCatalog'))return false;$('#evCatalog').innerHTML=catalog();return true}
 function recover(d,data,set){
  for(const id of lookup.keys()){
   set.add(id);
   const mask=data.pmDMarks?.[id];
   if(Number.isInteger(mask)&&mask>=0&&mask<=7)d.pmDMarks[id]=mask
  }
  d.pmDPause=data.pmDPause!==false;
  if(lookup.has(data.pmDLast))d.pmDLast=data.pmDLast;
  for(const f of films){
   const t=data.pmDAt?.[f.n];
   if(Number.isFinite(t)&&t>=0&&t<f.seconds)d.pmDAt[f.n]=t;
   if(data.pmDWatch===f.n)d.pmDWatch=f.n
  }
 }
 function bind(){
  const root=$('#evExercise'),p=$('#evPaper'),full=$('#evFilm'),selector=$('#evTopic');
  if(selector)selector.onchange=e=>go((+selector.dataset.movie?resume:setPath)(film(+selector.value)));
  if(root)bindExercise(root);
  if(p)bindPaper(p);
  if(full)pmClinic.bindFilm(full,{series:film,caption:timeline,storage:'pmD'})
 }
 function view(p,x,y){
  if(p==='report')return report();
  if(p==='paper')return paper(x,y);
  if(p==='set'&&film(+x))return group(film(+x));
  if(p==='film'){
   const o=get(x),f=film(o?.n||+x);
   if(f)return videoPage(f,o,y)
  }
  if(p==='goals')return goalIndex();
  const q=get(p);
  return q?exercise(q,valid(x)?x:''):home()
 }
 function goalIndex(){
  return `<div class="row between pmBack">${crumb(base,'案例联训')}${href(pmChapter(18),'第 18 章课程','minor')}</div>`+
   heading('八大绩效域 · 39 项目标','逐项练习如何用项目证据验证绩效目标。',href(paperPath('goal'),'打印 39 题','btn'))+
   `<div class="evColumns">${films.slice(10).map(f=>`<section class="panel pmData"><div class="row between"><h2>${esc(caption(f))}</h2>${href(resume(f),'看图解','minor')}</div>${f.rows.map(o=>line(o,'s'+f.n)).join('')}</section>`).join('')}</div>`
 }
 return {base,book,films,film,all,totalTime,voiceTime,get,list,byCode,byUnit,lookup,path,play,paired,resume,setPath,paperPath,collection,summarize,mark,grade,day,daily,dailyMD,include,recover,search,view,bind,forUnit,chapter,syllabus,page,markdown,lineMD,slotNames,moreNames,topic,moments}
})();
