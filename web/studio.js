'use strict';
/* 从案例到论文。模拟事实、公开项目和用户自己的练笔分开保存。 */
const pmDesk=(()=>{
 const base='major/studio',book='major-studio',pdf=pmPrintData[book];
 const {cases,essays,projects:worlds,tree,asks}=pmDeskData;
 const nums=Object.keys(cases).map(Number),ns=Object.keys(essays).map(Number);
 const lookup=new Map(),byN=new Map(),byCode=new Map(),projs=worlds.map((v,i)=>({i,info:v,ref:projects[i],rows:[]}));
 const grades=['正','误','缺'],words=['支持','反驳','不足'],labels=i=>words[grades.indexOf(i)]||'未选';
 const caption=n=>'大纲 '+n+' · '+PM.titles[n],sig=n=>'pmz-'+pad(n),letter=j=>'ABCD'[j];
 const forCase=n=>base+'/case/'+n,forRead=(n,i=0)=>base+'/read/'+n+(i?'/'+i:''),forProj=i=>base+'/projects/'+i;
 const path=o=>o.kind==='paragraph'?forRead(o.n,o.i+1):o.kind==='paper'?forRead(o.n):forCase(o.n);
 const label=o=>({paragraph:'分段练笔',case:'材料简答',claim:'材料判断',math:'材料计算',paper:'批注范文'})[o.kind];
 for(const n of nums){
  const a=cases[n],p=essays[n],b=pmEssay(n),g=projs[a.project],unit=pmFind(a.k);
  const pack={n,a,p,b,g,unit};byN.set(n,pack);g.rows.push(pack);
  function item(kind,key,title,i){
   const o={id:sig(n)+key,desk:true,kind,n,title,i,objective:kind==='claim'||kind==='math'};
   lookup.set(o.id,o);return o
  }
  const near=(code,o)=>{if(!byCode.has(code))byCode.set(code,[]);byCode.get(code).push(o)};
  pack.short=item('case','',a.title+' · 简答');near(a.k,pack.short);
  pack.quiz=[...a.q.map((r,j)=>item('claim','-'+j,a.title+' · 判断 '+letter(j),j)),item('math','-4',a.title+' · 计算',4)];
  if(p){
   pack.paper=item('paper','-r',b.title);
   pack.parts=p.sections.map(([code,h],i)=>{const x=item('paragraph','-p'+i,p.title+' · '+h,i);near(code,x);return x});
   pack.size=paperCount(p.sections.flatMap(x=>x[3]).join(''))
  }
 }
 const all=[...byN.values()],written=all.filter(c=>c.p),wordCount=s=>paperCount(s||'');
 const sectionName=(o)=>o.kind==='paragraph'?pad(o.i+1)+'　'+essays[o.n].sections[o.i][1]:o.title;
 const txt=(id,d=db)=>String(d?.drafts?.[id]||''),writtenN=c=>c.parts?.filter(o=>wordCount(txt(o.id))).length||0;
 const person=c=>c.b?db.essays[c.b.id]?.text||'':'',dayStamp=(n)=>db.pmDesk?.[n]||{};
 const validPick=v=>grades.includes(v)?v:'';
 const parse=s=>{
  let t=String(s??'').normalize('NFKC').trim().replace(/[−–—]/g,'-').replace(/。/g,'.');
  if(!t||!/^[+-]?(?:\d{1,9}(?:\.\d{0,8})?|\.\d{1,8})$/.test(t))return null;
  const v=Number(t);return Number.isFinite(v)?v:null
 };
 const validV=s=>typeof s==='string'&&s.length<=25?s:'';
 const success=(x,c)=>Array.isArray(x)&&x.length===5&&x.slice(0,4).every(validPick)&&parse(x[4])!==null;
 const resp=x=>[0,1,2,3].map(i=>validPick(x?.[i])).concat(validV(x?.[4]));
 const same=(a,b)=>a?.length===5&&b?.length===5&&a.every((s,j)=>s===b[j]);
 function assess(c,a){
  const out=c.a.q.map(([s],i)=>s===a?.[i]),num=parse(a?.[4]);
  out.push(num!==null&&Math.abs(num-Number(c.a.calc[1]))<1e-8);
  return out
 }
 function stats(c){
  const m=dayStamp(c.n),last=success(m.last,c)?m.last:null,at=last?assess(c,last).filter(Boolean).length:0;
  const ready=!!last&&!m.retry&&same(m.now,last),saved=wordCount(txt(c.short.id))>0,has=!!m.now?.some(Boolean)||saved,marks=Array.isArray(m.marks)&&saved?m.marks.length:0;
  const tries=last?db.results[c.quiz[0].id]?.attempts||1:0;
  return {last,ready,at,has,saved,marks,tries,done:at===5&&marks===3,parts:writtenN(c),essay:wordCount(person(c))}
 }
 function summary(){
  let cnt={seen:0,full:0,weak:0,hit:0,saved:0,done:0,review:0,parts:0,papers:0,fail:[0,0,0,0],total:[0,0,0,0]};
  for(const c of all){
   const s=stats(c);
   if(s.last){
    cnt.seen++;cnt.hit+=s.at;if(s.at===5)cnt.full++;else cnt.weak++;
    assess(c,s.last).forEach((v,j)=>{const k=j===4?3:grades.indexOf(c.a.q[j][0]);cnt.total[k]++;if(!v)cnt.fail[k]++})
   }
   if(s.saved)cnt.saved++;if(s.done)cnt.done++;if(s.marks===3)cnt.review++;
   cnt.parts+=s.parts;if(s.essay)cnt.papers++
  }
  return cnt
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  if(lookup.has(data.pmDeskLast))d.pmDeskLast=data.pmDeskLast;
  d.pmDeskHide=data.pmDeskHide===true;
  for(const c of all){
   const v=data.pmDesk?.[c.n];if(!v||typeof v!=='object')continue;
   const marks=Array.isArray(v.marks)&&typeof data.drafts?.[c.short.id]==='string'&&data.drafts[c.short.id].trim()?uniq(v.marks.filter(m=>[0,1,2].includes(m))):[];
   const next={now:resp(v.now),marks:marks,notes:v.notes===true,retry:v.retry===true};
   if(success(v.last,c)&&same(resp(v.last),v.last))next.last=resp(v.last);
   d.pmDesk[c.n]=next
  }
 }
 const update=c=>(db.pmDesk[c.n]??={now:resp([]),marks:[],notes:false});
 function grade(c,x){
  const now=resp(x);if(!success(now,c))return false;
  const m=update(c);if(same(m.last,now)&&same(m.now,m.last)&&!m.retry)return false;
  m.now=now;m.last=now.slice();m.retry=false;
  const scores=assess(c,now);
  c.quiz.forEach((o,j)=>rememberResult(o.id,scores[j],j===4?'填入 '+now[j]+' '+c.a.calc[2]:'判断'+letter(j)+' · '+labels(now[j])));
  db.pmDeskLast=c.short.id;tick('studio',c.short.id);return true
 }
 const statuses=[['','全部方向'],['papers','论文方向'],['pending','未判分'],['wrong','客观错题'],['short','简答待核'],['writing','有练笔'],['stars','已收藏']];
 function filter(key,c){
  const r=stats(c);
  if(key==='papers')return !!c.p;
  if(key==='pending')return !r.last;
  if(key==='wrong')return !!r.last&&r.at<5;
  if(key==='short')return (r.saved||r.last)&&r.marks<3;
  if(key==='writing')return !!(r.parts||r.essay);
  if(key==='stars')return !![c.short,c.paper,...c.quiz,...c.parts||[]].some(x=>x&&db.stars[x.id]);
  return true
 }
 function next(){
  const row=lookup.get(db.pmDeskLast),prev=byN.get(row?.n);
  if(prev&&row.kind==='paragraph')return row;
  if(prev&&!stats(prev).done)return prev.short;
  return (all.find(c=>!stats(c).last)||all.find(c=>!stats(c).done)||all.find(c=>c.p&&stats(c).parts<6)||byN.get(10)).short
 }
 const refs=[['','材料练习','clipboard-list'],['papers','批注范文','book-open'],['projects','项目素材','briefcase-business'],['report','练习记录','chart-no-axes-column'],['print','选印与导出','printer']];
 const ico=(name,n=16)=>I(icons[name]?name:'chart-bar',n);
 const nav=k=>`<nav class="pdNav" aria-label="案例与论文">${refs.map(([s,t,i])=>href(base+(s?'/'+s:''),ico(i)+t,k===s?'pdSel':'',k===s?'aria-current="page"':'')).join('')}</nav>`;
 const pdfAt=(groups,s,cls='minor')=>pmPDF(book,groups,s,cls);
 const where=(c,i)=>pdf.items[c.n][i];
 const printLink=(c,k,cls='minor')=>pdfAt(k===2?[[where(c,2),where(c,8)]]:[[where(c,k)]],['题纸','讲评','范文'][k],cls);
 const btn=(a,id,text,i='',cls='btn')=>`<button type="button" class="${cls}" data-act="${a}" data-id="${esc(id)}">${i?ico(i,16):''}${esc(text)}</button>`;
 const pickBook=(id,v,arr,lab)=>`<label class="select"><select id="${id}" aria-label="${esc(lab)}">${arr.map(([k,t])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const header=(k,name,sub,c,acts='')=>{
  const l=k==='papers',pg=c?(l?written:all):[];
  const choices=c?pickBook('pdGo',c.n,pg.map(o=>[o.n,pad(o.n)+'　'+PM.titles[o.n]]),'切换大纲方向'):href('outline/'+(l?'writing':'analysis'),'大纲样题','minor');
  const bar=acts||pdfAt(null,'整册 PDF · '+pdf.pages+' 页','btn');
  return `<div class="row between pmBack">${c?crumb(base+(l?'/papers':''),l?'批注范文':'材料练习'):crumb('major','高项专题')}${choices}</div>`+heading(esc(name),esc(sub),`<div class="buttons">${bar}</div>`)+nav(k)
 };
 const nextBtn=(c,t='下一组',p=false,cls='btn')=>{
  let a=p?written:all,b=a[a.indexOf(c)+1];
  return b?href(p?forRead(b.n):forCase(b.n),esc(t),cls):href(base+'/report','看练习记录',cls)
 };
 const markTitle=(c,s=stats(c))=>s.last?'客观 '+s.at+'/5'+(!s.ready?' · 重练中':''):s.has?'已暂存':'未作答';
 function goPaper(c,cls='btn',t=''){
  return c.p?href(forRead(c.n),t||('读范文 '),cls):''
 }
 function goDraft(c,cls='btn primary'){
  return href('compose/'+c.b.id,ico('file-pen-line')+(wordCount(person(c))?'继续写作':'整篇写作'),cls)
 }
 function tip(c,isPaper=false){
  return `<div class="pdBoundary">${ico('badge-info')}<span>${isPaper?'教学虚构。金额、人物、决策和结果均为模拟。请用本人可核实、已脱敏的项目经历，按实际题面组织文章。':'原创练习。只依据本题的四条记录判断，范文可能写到事后的处理。简答按要点自查。'} ${href(forProj(c.g.i),'查公开背景','link')}</span></div>`
 }
 const tabsWith=([k,name,val])=>`<div><b>${esc(name)}</b><small>${esc(k)}</small>${val||''}</div>`;
 function home(k,scope){
  const s=summary(),l=k==='papers',z=lookup.get(db.pmDeskLast);
  const focus=l?byN.get(z?.n)?.p&&byN.get(z.n)||byN.get(10):byN.get(next().n);
  const resume=z?.kind==='paragraph'&&z.n===focus.n?href(path(z),ico('pencil-line')+' 续写第 '+(z.i+1)+' 节','btn'):'';
  const sel=statuses.find(a=>a[0]===scope)?.[0]||(l?'papers':'');
  const features=l?
   [ ['逐段练笔',s.parts+' / 96'],['本人草稿',s.papers+' / 16'],['示范正文','约 3.64 万字'] ]:
   [ ['已练材料',s.seen+' / 20'],['客观全对',s.full+' / 20'],['简答已核三点',s.review+' / 20'] ];
  const title=l?'16 篇批注范文':'从案例到论文',lead=l?'覆盖大纲第 5 至 20 项。先按题目找本人证据，再读每篇的六节示范。':'覆盖大纲规定的 20 个案例方向及 16 个论文方向。每组先判四句话，再算一个数、写一段建议。';
  return header(k,title,lead)+`<div class="pdWrap stack"><section class="pdFocus panel"><div class="pdCur"><span class="pdK">${caption(focus.n)}　/　${l?'项目叙述':'材料练习'}</span>
   <h2>${esc(l?focus.p.title:focus.a.title)}</h2><p>${esc(l?focus.p.hook:focus.a.lead)}</p>
   <div class="buttons">${l?goPaper(focus,'btn primary','读示范正文')+goDraft(focus,'btn'):href(forCase(focus.n),(s.seen?'继续练习':'开始练习'),'btn primary')+goPaper(focus,'btn','看同题范文')}${resume}${href(forProj(focus.g.i),focus.g.info[0],'minor')}</div></div>
   <div class="pdStats">${features.map(tabsWith).join('')}</div></section>
   <section class="panel pdList"><div class="pdTool"><h2>${l?'按题目查范文':'按大纲选题'}</h2><div class="buttons">${l?'':pickBook('pdScope',sel,statuses,'筛选练习')}<label class="pdSearch">${ico('search')}<input type="search" id="pdSearch" aria-label="查项目、考点或正文" placeholder="查项目、考点或正文" value="${esc(state.pdFind||'')}"></label></div></div>
    <div id="pdRows" data-scope="${sel}">${rows(sel)}</div></section>
   <div class="row between pdEnd"><span>案例、图表及示范正文均为教学虚构。题面要求优先，站内核对结果仅供练习。</span>${href(base+'/projects','查看 7 个公开背景','link')}</div></div>`
 }
 const compact=s=>String(s||'').toLowerCase().replace(/\s+/g,'');
 function rows(sel){
  const q=compact(state.pdFind),ls=all.filter(c=>filter(sel,c)&&(!q||compact([pad(c.n),caption(c.n),c.b?.title,...c.g.info,JSON.stringify(c.a),JSON.stringify(c.p),...asks[c.n]||[]].join(' ')).includes(q)));
  return ls.map(c=>row(c,sel==='papers')).join('')||empty('没有符合条件的方向。',btn('pdShowAll','','查看全部'),'search')
 }
 function row(c,l=false){
  const s=stats(c),n=c.n;
  return `<div class="pdRow">${href(l?forRead(n):forCase(n),`<span class="pdNum">${pad(n)}</span><div><small>${esc(PM.titles[n])}　/　${esc(c.g.info[0])}</small><b>${esc(l?c.b.title:c.a.title)}</b><span>${esc(l?c.p.title+' · '+c.size+' 字符':c.a.lead)}</span></div>`,'pdRowMain')}
   <div class="pdRowAct"><small>${l?'练笔 '+s.parts+'/6'+(s.essay?' · 正文 '+s.essay+' 字符':''):markTitle(c,s)+(s.saved?' · 自查 '+s.marks+'/3':'')}</small><div class="buttons">
   ${l?href(forRead(n),'批注精读','link')+href('compose/'+c.b.id,s.essay?'继续写':'写作','minor')+href(forCase(n),'案例','minor'):href(forCase(n),s.last?'复看':'作答','link')+goPaper(c,'minor','同题范文')}${heart((l?c.paper:c.short).id)}</div></div></div>`
 }
 function sources(i){
  const chosen=i!==undefined&&i!==''&&String(+i)===i?projs[+i]:null;
  const one=g=>{
   const [title,industry,when,cost,scope,who]=g.info,[project,cat,src,url,ref,issue]=g.ref;
   return `<section class="panel pdPanel"><div class="pdSub">${tag('模拟项目 '+pad(g.i+1),'blue')}<span>${industry}</span></div><h2>${title}</h2>
    <p class="pdPrompt">${when}　·　${cost}　·　${scope}</p><p>${who}</p>
    <div class="pdFact"><b>公开背景　${project}</b><p>${ref}</p>${ext(url,src)}<p class="pdSub">练习切入点　${issue}</p></div>
    <div class="pdProjRows">${g.rows.map(c=>`<div class="row between"><div>${href(forCase(c.n),pad(c.n)+'　'+esc(c.a.title),'link')}<small>${PM.titles[c.n]}</small></div>${goPaper(c,'minor',c.p?.title)}</div>`).join('')}</div></section>`
  };
  return header('projects','一个项目，换个角度写','公开资料只用来了解业务场景。以下七组模拟项目从中取材，角色、预算、执行问题和结果均为虚构。',null,btn('projectFact','','我的项目卡','briefcase-business'))+
   `<div class="pdWrap stack"><div class="buttons pdSources">${[['','全部项目'],...projs.map(g=>[g.i,g.info[1]])].map(([j,s])=>href(j===''?base+'/projects':forProj(j),s,'btn small'+((chosen?.i??'')===j?' primary':''))).join('')}</div>${(chosen?[chosen]:projs).map(one).join('')}<p class="pdEnd">题目只考所给时点的证据。范文可延伸至后续处置与结项，不能用后续结果反推案例中的人当时已知什么。</p></div>`
 }
function linked(u,cls='minor'){
  return href(pmPath(u),ico('book-open',15)+' 讲义 '+u.code,cls)+href(pmPath(u,true),ico('circle-play',16)+' 配套微课',cls)
 }
 const saveNote=()=>saveProblem?'未保存，请导出本页。':'已保存在此浏览器';
 function judge(c,j,m,r){
  const [grade0,claim,why]=c.a.q[j],id=c.quiz[j].id,chosen=m.now?.[j],reveal=r.ready,pass=chosen===grade0;
  return `<fieldset class="pdJudge"><legend><span class="pdABC">${letter(j)}</span>${esc(claim)}</legend><div class="pdPicks">${grades.map((v,t)=>`<label><input type="radio" name="${id}" value="${v}" ${chosen===v?'checked':''} ${reveal?'disabled':''} required><span>${words[t]}</span></label>`).join('')}${reveal?heart(id):''}</div>
  ${reveal?`<div class="pdReason ${pass?'':'pdBad'}">${ico(pass?'circle-check':'rotate-ccw')}<p><b>${pass?'正确':'再核对'} · ${labels(grade0)}</b>　${esc(why)}</p></div>`:''}</fieldset>`
 }
 function casePage(c){
  const {a,n}=c,[calc,v,unit,why]=a.calc,m=dayStamp(n),r=stats(c),reveal=r.ready,pass=assess(c,m.now);
  const pending=all.find(o=>o.n!==n&&filter('wrong',o));
  const trail=pmTrail.byCode.get(a.k),short=txt(c.short.id);
  return header('',a.title,caption(n)+'　/　'+c.g.info[0],c,printLink(c,0)+heart(c.short.id))+
   `<div class="pdWrap stack">${tip(c)}<div class="pdColumns">
   <div class="stack pdCaseLeft"><article class="panel pdPanel pdDocs"><div class="row between"><h2>现场记录</h2>${tag('教学模拟')}</div>
   <p class="pdPrompt">${esc(a.lead)}</p>
   <ol>${a.records.map((p,i)=>`<li><b>${pad(i+1)}</b><p>${esc(p)}</p></li>`).join('')}</ol>
   <div class="buttons pdTail">${linked(c.unit)}${href('major/cases/'+n,'教材案例训练','minor')}${trail?href(pmTrail.path(trail),'考纲跟学','minor'):''}</div></article>
   <section class="panel pdPanel pdFold">${noteEditor(c.short.id,'摘下你据以判断的一条记录。')}</section></div>
   <div class="stack"><form id="pdTest" data-n="${n}" class="panel pdPanel" novalidate>
   <div class="row between"><h2 id="pdTestTitle" tabindex="-1">这四句话能成立吗</h2><small>${r.last?'已交 '+r.tries+' 次':'每项独立判断'}</small></div>
   <div class="pdLegend"><p><b>支持</b>　可以由现有材料推出。</p><p><b>反驳</b>　材料里有明确的冲突或反例。</p><p><b>不足</b>　还缺关键证据，暂时不能定论。</p></div>
   ${a.q.map((_,j)=>judge(c,j,m,r)).join('')}
   <div class="pdCalc"><label for="pdValue"><b>算一算</b>　${esc(calc)}</label><div class="buttons">
   <input id="pdValue" inputmode="${n===7?'text':'decimal'}" type="text" maxlength="25" autocapitalize="none" autocomplete="off" required placeholder="只填数值" value="${esc(m.now?.[4]||'')}" ${reveal?'readonly':''}><span>${unit}</span>${reveal?heart(c.quiz[4].id):''}</div>
   ${reveal?`<div class="pdReason ${pass[4]?'':'pdBad'}">${ico(pass[4]?'circle-check':'rotate-ccw')}<p><b>${pass[4]?'正确':'再算一次'} · ${v} ${unit}</b>　${why}</p></div>`:''}</div>
   <div class="pdGrade" id="pdGraded" tabindex="-1">
   ${reveal?`<div><span class="pdK">本次客观题</span><h3>${r.at} / 5 项正确</h3><p>${r.at===5?'现在试着写出建议。':'未通过的小题已加入错题本，重新判分后更新。'}</p></div>
   <div class="buttons">${btn('pdReview',n,r.at===5?'逐项看讲评':'回看错因','book-open')}${btn('pdAgain',n,'重新作答','rotate-ccw')}${printLink(c,1)}${pending?href(forCase(pending.n),'下一组错题','minor'):''}</div>`:
   `<div><button type="submit" class="btn primary">核对五项</button><div class="pdErr" id="pdError" role="alert"></div></div><small id="pdFill" role="status">${filled(m.now)} / 5 已填</small>`}
   </div></form>
   <section class="panel pdPanel" id="pdShort"><div class="row between"><h2>把判断写成建议</h2>${tag('独立自查')}</div>
    <label class="pdQuestion" for="pdNote">${esc(a.task)}</label>
    <textarea rows="6" id="pdNote" maxlength="1800" placeholder="先指出记录里的事实，再说明谁应采取什么行动，最后写如何验证。">${esc(short)}</textarea>
    <div class="pdMeta row between"><span id="pdSaved">${short?'已暂存':'自动保存到本机'}</span><span id="pdWordN">${wordCount(short)} 字符</span></div>
    <details class="pdReveal" id="pdSelf" ${m.notes?'open':''}><summary>对照三项要点与参考写法 ${ico('chevron-down')}</summary><p>只勾选答案中实际写到的要点。修改简答后，请重新核对。</p>
    <div class="pdMarks">${a.keys.map((k,j)=>`<label><input type="checkbox" data-mark="${j}" ${r.saved&&m.marks?.includes(j)?'checked':''} ${!r.saved?'disabled':''}><span>${esc(k)}</span></label>`).join('')}</div><small role="status" id="pdChecked">${r.saved?'已核 '+r.marks+' / 3 项':'先写下自己的答案，再勾选。'}</small>
    <div class="pdNote"><b>参考写法</b><p>${esc(a.sample)}</p></div></details>
   </section>
   <div class="buttons pdMove">${btn('pdGet','mine-'+n,'导出本组','file-down')}${goPaper(c,'btn','转入同题范文')}${nextBtn(c,'下一组',false,'btn primary')}</div></div></div></div>`
 }
 const filled=x=>resp(x).slice(0,4).filter(Boolean).length+Number(parse(x?.[4])!==null);
 function goFocus(id){
  const el=$('#'+id);if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
 }
 function bindCase(form,c){
  const m=update(c);if(!stats(c).ready){
   const field=$('#pdValue'),rb=() => c.quiz.slice(0,4).map(o=>$('[name="'+o.id+'"]:checked')?.value||'').concat(field.value);
   form.oninput=()=>{
    m.now=rb();m.retry=true;db.pmDeskLast=c.short.id;save();$('#pdFill').textContent=filled(m.now)+' / 5 已填'+(saveProblem?' · 未保存':'');$('#pdError').textContent=''
   };
   form.onsubmit=e=>{
    e.preventDefault();const x=rb(),idx=x.slice(0,4).findIndex(v=>!validPick(v));
    if(idx!==-1||parse(x[4])===null){
     const z=idx<0?field:$('[name="'+c.quiz[idx].id+'"]');
     $('#pdError').textContent=idx<0?'请填写数值，省略单位。':'请先判断 '+letter(idx)+' 项。';
     z.focus();return
    }
    if(grade(c,x)){render(false);goFocus('pdGraded')}
   }
  }else form.onsubmit=e=>e.preventDefault();
  const t=$('#pdNote'),marks=$$('.pdMarks input'),show=$('#pdSelf');
  show.ontoggle=()=>{if(!show.isConnected||m.notes===show.open)return;m.notes=show.open;save()};
  function status(){
   const len=wordCount(t.value);$('#pdWordN').textContent=len+' 字符';
   $('#pdChecked').textContent=len?'已核 '+m.marks.length+' / 3 项':'先写下自己的答案，再勾选。';
   $('#pdSaved').textContent=saveNote()
  }
  t.oninput=()=>{
   db.drafts[c.short.id]=t.value;m.marks=[];db.pmDeskLast=c.short.id;
   marks.forEach(b=>{b.disabled=!t.value.trim();b.checked=false});save();status()
  };
  for(const b of marks)b.onchange=()=>{
   m.marks=t.value.trim()?marks.filter(k=>k.checked).map(k=>+k.dataset.mark):[];
   if(m.marks.length)tick('studio',c.short.id);else save();status()
  }
 }
 actions.pdReview=()=>{const mark=$('.pdBad')||$('.pdReason'),block=mark?.closest('.pdJudge,.pdCalc');if(!block)return;block.setAttribute('tabindex','-1');block.focus({preventScroll:true});block.scrollIntoView({block:'start'})};
 actions.pdAgain=id=>{
  const c=byN.get(+id);if(!c)return;
  const m=update(c);m.retry=true;m.now=resp([]);m.notes=false;
  db.pmDeskLast=c.short.id;save();render(false);goFocus('pdTestTitle')
 };
 actions.pdShowAll=()=>{state.pdFind='';go(base+(params[1]==='papers'?'/papers':''))};
 function networkHTML(){
  const line='stroke="currentColor" stroke-width="1.6" fill="none"';
  function point(x,y,s){
   return `<g transform="translate(${x} ${y})"><rect x="-45" y="-23" width="90" height="46" rx="7" fill="var(--mist)" stroke="var(--strong)"/><text x="0" y="6" font-size="17" text-anchor="middle" fill="var(--ink)" font-weight="600">${s}</text></g>`
  }
  const parts=[['A',0,2],['B',2,6],['C',6,9],['D',6,9],['E',9,11],['F',11,13]];
  return `<figure class="pdNet"><svg viewBox="0 0 530 165" role="img" aria-label="A 后两路并行，B 到 D，C 到 E，汇合于 F。仅 B、C 独占校准仪。数字为天数。">
  <path ${line} d="M97 82H119V36H145 M119 82V128H145 M235 36H295 M235 128H295 M385 36H410V128H385 M410 82H433 M138 31L145 36L138 41 M138 123L145 128L138 133 M288 31L295 36L288 41 M288 123L295 128L288 133 M426 77L433 82L426 87"/>
  ${[[52,82,'A · 2'],[190,36,'B · 4'],[190,128,'C · 3'],[340,36,'D · 3'],[340,128,'E · 2'],[478,82,'F · 2']].map(g=>point(...g)).join('')}</svg>
  <figcaption>原始逻辑网络。上路 11 天，下路 9 天，B 与 C 还需考虑同一台仪器。</figcaption>
  <div class="pdGantt"><span>天</span>${Array.from({length:13},(_,i)=>`<span>${i+1}</span>`).join('')}${parts.map(([s,a,b],j)=>`<b style="grid-row:${j+2};grid-column:1">${s}</b><span class="pdBar ${j===1||j===2?'pdHot':''}" style="grid-row:${j+2};grid-column:${a+2} / ${b+2}">${b-a} 天</span>`).join('')}</div>
  <figcaption>先 B 后 C，共 13 天。深色时段占用仪器，反过来排需要 14 天。</figcaption></figure>`
 }
 function treeHTML(c){
  return `<figure class="pdTree"><figcaption>合同范围中的核心分支展开至第五层</figcaption><ol>${tree.map(s=>{
    const [id,t]=s.split(' '),d=id.split('.').length-1,row=c.p.grid.slice(1).find(r=>r[1].endsWith(' '+id));
    return `<li style="--level:${d}"><b>${id}</b><span>${t}</span>${row?`<small>${[row[0],row[2],row[3]].map(t=>t.split(' ')[0]).join(' · ')}</small>`:''}</li>`
  }).join('')}</ol></figure>`
 }
 function grid(c){
  return `<div class="pdTable">${tableView(c.p.grid)}${c.n===9?treeHTML(c):c.n===10?networkHTML():''}</div>`
 }
 function why(c){
  return `<div class="pdExample"><div><b>容易写空</b><p>${esc(c.p.weak)}</p></div><div><b>怎样改</b><p>${esc(c.p.fix)}</p></div></div>`
 }
 function context(c,expanded=false){
  const b=c.b,p=c.p,qr=c.n===9||c.n===15;
  return `<section class="panel pdPanel pdRubric"><div class="row between"><span class="pdK">模拟项目　/　${c.g.info[0]}</span>${heart(c.paper.id)}</div>
   <h2>${esc(b.title)}</h2><p>${esc(b.focus)}</p>
   <details ${expanded?'open':''}><summary>三项要求 ${ico('list-tree')}</summary><ol class="pdSeq">${b.seq.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><div class="pdTail"><b>查找本人材料</b><p>${esc(b.artifacts)}</p></div></details>
   ${expanded?'':`<details><summary>项目记录与图表 ${ico('table-2')}</summary>${grid(c)}</details>
   <details><summary>改写示例 ${ico('pencil-line')}</summary>${why(c)}</details>`}
   <div class="buttons pdTail">${href(forCase(c.n),'同题案例','minor')}${href('major/papers/'+c.n,'查看审题','minor')}${qr?href('outline/writing','查大纲样题','minor'):''}${c.n===9?href('sample','另一篇范围范文','minor'):''}${printLink(c,2)}</div></section>`
 }
const joinText=c=>c.parts.map(o=>txt(o.id).trim()).filter(Boolean).join('\n\n');
 function segments(c){
  const s=stats(c);
  return `<section class="panel pdPanel pdAssemble"><h2>我的六段练笔</h2><p>${s.parts} / 6 节动笔，合计 ${wordCount(joinText(c))} 字符。${s.essay?'已有整篇草稿 '+s.essay+' 字符。':'整篇草稿仍为空。'}</p>
   <div class="buttons">${btn('pdCompile',c.n,'预览我的练笔','book-open','btn')}${goDraft(c,'btn')}${btn('pdGet','mytext-'+c.n,'导出练笔','file-down','minor')}</div></section>`
 }
 function outline(c,i=0){
  return `<nav class="panel pdPanel pdOutline" aria-label="示范正文目录"><div class="row between"><h2>阅读与练笔</h2>${href(forRead(c.n),'通读全文',i?'minor':'link')}</div>
   <ol>${c.parts.map((o,j)=>`<li>${href(forRead(c.n,j+1),`<span>${pad(j+1)}</span><span>${esc(c.p.sections[j][1])}</span>${ico(wordCount(txt(o.id))?'circle-check':'chevron-right',15)}`,i===j+1?'pdCurrent':'',i===j+1?'aria-current="page"':'')}</li>`).join('')}</ol>
   <p>从目录选一节，可先独立练笔再展开示范。</p></nav>`
 }
 function jump(c,idx=0){
  return `<div class="pdJump">${pickBook('pdPart',idx,[[0,'通读示范全文'],...c.parts.map((o,j)=>[j+1,pad(j+1)+'　'+c.p.sections[j][1]])],'切换全文或分段练笔')}${btn('pdAsk','','审题要求','list-tree','minor')}</div>`
 }
 actions.pdAsk=()=>{const el=$('.pdRubric details');if(!el)return;el.open=true;const t=el.querySelector('summary');t.focus({preventScroll:true});el.scrollIntoView({block:'start'})};
 const lenOf=ps=>wordCount(ps.join(''));
 function sectionText(c,i,single=false){
  const [code,h,note,ps]=c.p.sections[i],o=c.parts[i],u=pmFind(code);
  return `<section class="pdPassage"><div class="pdSub"><span class="pdNum">${pad(i+1)}</span><h3>${esc(h)}</h3>${heart(o.id)}</div>
   <div class="pdStory">${ps.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
   <aside class="pdAnnotation"><b>旁批</b><p>${esc(note)}</p></aside>
   <div class="pdUnit buttons">${linked(u)}${u.page?href('major/page/'+u.page,'教材 '+u.page+' 页','minor'):href('major/syllabus/'+c.n,'查考纲','minor')}<small>本节 ${lenOf(ps)} 字符</small></div>
   ${single?'':`<div class="pdPromptBar"><p>${esc(asks[c.n][i])}</p>${href(path(o),ico('pencil-line')+(wordCount(txt(o.id))?'继续练笔':'写这一节'),'btn small')}</div>`}</section>`
 }
 const hideControl=()=>`<label class="pdToggle"><input type="checkbox" id="pdHide" ${db.pmDeskHide?'':'checked'}>显示批注</label>`;
 function paper(c,num){
  const n=c.n,p=c.p,b=c.b,id=c.paper.id,ss=stats(c);
  if(num)return practice(c,num-1);
  const cols=`<aside class="stack pdSide">${outline(c)}${context(c,true)}${segments(c)}</aside>`;
  return header('papers',p.title,caption(n)+'　/　教学示范 · 正文 '+c.size+' 字符',c,btn('pdGet','article-'+n,'导出带批注示范','download')+goDraft(c))+
   `<div class="pdWrap stack">${tip(c,true)}${jump(c)}<div class="pdRead">${cols}
    <div class="stack"><article class="panel pdPanel pdArticle ${db.pmDeskHide?'pdNoNotes':''}"><div class="pdSectionHead row between">${tag('教学虚构','blue')}${hideControl()}</div>
     <h2>${esc(b.title)}</h2><p class="pdLead">${esc(p.hook)}</p>
     <details class="pdOpenGrid"><summary>对照项目记录${n===9?'与五层 WBS':n===10?'与进度网络':''} ${ico('table-2')}</summary>${grid(c)}</details>
     ${p.sections.map((v,j)=>sectionText(c,j)).join('')}
     <footer class="pdFoot"><b>再读一遍题面</b><p>${esc(b.trap)}</p>${why(c)}</footer>
     <div class="buttons">${href(forRead(n,(c.parts.find(o=>!txt(o.id).trim())?.i??0)+1),ico('pencil-line')+(ss.parts?'继续练笔':'分段练笔'),'btn primary')}${goDraft(c,'btn')}${nextBtn(c,'下一篇',true,'minor')}</div></article>
     <section class="panel pdPanel">${noteEditor(id,'记录你要核实的事实、计划补充的证据或下一次改稿的地方。')}</section></div>
   </div></div>`
 }
 function practice(c,i){
  const n=c.n,p=c.p,o=c.parts[i],s=txt(o.id),part=p.sections[i];
  return header('papers',part[1],caption(n)+'　/　逐段练笔 '+(i+1)+' / 6',c,href(forRead(n),'读完整示范','btn')+goDraft(c))+
  `<div class="pdWrap stack">${tip(c,true)}${jump(c,i+1)}<div class="pdRead"><aside class="stack pdSide">${outline(c,i+1)}${segments(c)}${context(c)}</aside>
    <div class="stack"><article class="panel pdPanel pdPractice"><div class="row between"><div class="pdK">${esc(c.b.title)}　/　${pad(i+1)}</div>${btn('projectFact','','本人项目卡','briefcase-business','minor')}</div>
     <label class="pdQuestion" for="pdPara">${esc(asks[n][i])}</label>
     <p class="pdNoteHelp">写本人亲历的取舍和证据。隐去敏感信息。练笔保存在当前浏览器，与整篇正文分开。</p>
     <textarea id="pdPara" data-n="${n}" data-i="${i}" maxlength="2600" rows="9" placeholder="先独立写一段。下方的示范和旁批可以随时展开核对。">${esc(s)}</textarea>
     <div class="row between pdMeta"><span id="pdTextState" role="status">${s?'已保存练笔':'动笔后自动保存'}</span><span id="pdLen">${wordCount(s)} 字符</span></div>
     <div class="buttons pdMove">${i?href(forRead(n,i),'上一节','minor'):href(forCase(n),'回到材料题','minor')}
     ${btn('pdCompile',n,'合看六段','book-open','btn')}${i<5?href(forRead(n,i+2),'下一节','btn primary'):goDraft(c)}</div>
    </article><details class="panel pdPanel pdModel" id="pdExample"><summary>展开这一节的示范与批注 ${ico('chevron-down')}</summary>
     <div class="pdSub">${tag('虚构项目')}${esc(c.g.info[0])}　·　${esc(p.title)}</div>${sectionText(c,i,true)}</details>
    <section class="panel pdPanel">${noteEditor(o.id,'对照批注，给自己写一条可执行的改稿建议。')}</section></div></div></div>`
 }
 function bindWriting(f){
  const c=byN.get(+f.dataset.n),o=c.parts[+f.dataset.i];
  f.oninput=()=>{
   const s=f.value;db.drafts[o.id]=s;db.pmDeskLast=o.id;
   s.trim()?tick('studio',o.id):save();
   $('#pdTextState').textContent=saveNote();$('#pdLen').textContent=wordCount(s)+' 字符';
   const card=$('.pdAssemble p');if(card)card.textContent='已动笔 '+writtenN(c)+' / 6 节，合计 '+wordCount(joinText(c))+' 字符。'+(wordCount(person(c))?'整篇草稿另存。':'整篇草稿仍为空。');
   const current=$('.pdOutline .pdCurrent .icon');if(current)current.outerHTML=ico(s.trim()?'circle-check':'chevron-right',15)
  }
 }
 const choicesFor=c=>`<section class="pdReviewParts">${c.parts.map((o,j)=>`<div><b>${esc(sectionName(o))}</b>${txt(o.id).trim()?`<p>${esc(txt(o.id).trim())}</p>`:href(path(o),'未动笔 · 去写一段','minor')}</div>`).join('')}</section>`;
 function resultOf(c){
  const old=person(c),d=joinText(c);
  return {old,d,val:old+(old&&d?'\n\n':'')+d,duplicate:d&&old.includes(d)}
 }
 actions.pdCompile=id=>{
  const c=byN.get(+id);if(!c?.p)return;
  const {old,d,val,duplicate}=resultOf(c);
  const disabled=!d||duplicate||val.length>30000;
  const msg=!d?'请先写一节自己的练笔。':duplicate?'整篇草稿已含相同段落。':val.length>30000?'追加后将超过 30,000 字符。可先导出练笔再自行节选。':old?'加入时保留整篇草稿，在末尾追加下方已写的段落。请先检查有无重复。':'加入时将已写的段落组成整篇初稿。空白节、示范和批注都不会加入。';
  modal('我的练笔 · '+writtenN(c)+' / 6 节',`<div class="pdDialog pdWrap"><p>${esc(c.b.title)}　·　练笔 ${wordCount(d)} 字符</p><div class="pdNote">${msg}</div>
   <div class="buttons">${disabled?'':btn('pdAppend',c.n,old?'追加到正文末尾':'用练笔建立初稿','file-pen-line','btn primary')}${goDraft(c,'btn')}${d?btn('pdGet','mytext-'+id,'导出练笔','file-down','minor'):''}</div>${choicesFor(c)}</div>`,'wide')
 };
 actions.pdAppend=id=>{
  const c=byN.get(+id);if(!c?.p)return;
  const {d,val,duplicate}=resultOf(c);if(!d||duplicate||val.length>30000)return;
  const prior=db.essays[c.b.id];db.essays[c.b.id]={text:val,at:Date.now(),done:prior?.done||[]};
  save();closeModal();go('compose/'+c.b.id);
  if(!saveProblem)toast('已加入本人练笔，原来的段落仍保留在练笔页。')
 };
 function compose(t){
  const c=byN.get(t.chapter);if(track!=='pm'||!c?.p||c.b.id!==t.id)return '';
  return `<div class="pdCompose"><div class="buttons">${href(forRead(c.n),'批注示范','link')}${href(forCase(c.n),'同题材料','minor')}${btn('pdCompile',c.n,'我的练笔 '+writtenN(c)+'/6','','minor')}</div>
  <details><summary>逐节提示与证据 ${ico('chevron-down')}</summary><ol>${asks[c.n].map((s,i)=>`<li>${href(forRead(c.n,i+1),esc(s),'link')}</li>`).join('')}</ol>
  <p>${esc(c.b.trap)}</p></details></div>`
 }
const titleMD=(n)=>'大纲 '+pad(n)+'　'+PM.titles[n];
 const choiceMD=s=>labels(s);
 const evidenceMD=c=>c.a.records.map((s,i)=>(i+1)+'. '+s).join('\n');
 function markdown(c,mode='question',home=pmPublic){
  let {a,b,p,n}=c,root='# '+titleMD(n)+' · ',url=(t,h)=>'['+t+']('+home+h+')';
  if(mode==='article'){
   if(!p)return '';
   const r=c.g.ref;
   return '# '+b.title+'\n\n> 原创教学示范 · 虚构项目　'+c.g.info[0]+'。实际写作请按题面使用本人可核实、已脱敏的经历。\n\n'+url('分段练笔',forRead(n))+'　·　'+url('独立写作','compose/'+b.id)+'　·　'+url('同题案例',forCase(n))+'\n\n## '+p.title+'\n\n'+b.focus+'\n\n'+b.seq.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n**先试写**　'+p.hook+'\n\n**容易写空**　'+p.weak+'\n\n**怎样改**　'+p.fix+'\n\n**回查材料**　'+b.artifacts+'\n\n### 模拟项目记录\n\n'+paperTable(p.grid)+(n===9?'~~~text\n'+tree.map(paperTree).join('\n')+'\n~~~\n\n':n===10?'原始路径　A → B → D → F（11 天），A → C → E → F（9 天）。两路校准独占仪器，先 B 后 C 需 13 天，先 C 后 B 需 14 天。\n\n':'')+
   '## 示范正文\n\n'+p.sections.map(([k,h,note,ps],i)=>'### '+pad(i+1)+'　'+h+'\n\n'+ps.join('\n\n')+'\n\n> **旁批**　'+note+'\n>\n> **练笔**　'+asks[n][i]+'\n\n'+url('讲义 '+k,pmPath(pmFind(k)))+'　·　'+url('配套微课',pmPath(pmFind(k),true))+'　·　'+url('写这一节',forRead(n,i+1))+'\n').join('\n')+'\n## 交卷自查\n\n'+b.trap+'\n\n公开背景参考　['+r[0]+' · '+r[2]+']('+r[3]+')\n\n'+r[4]+'\n\n上述公开资料只作业务参考，示范中的角色、项目经过、金额和成效均为虚构。\n'
  }
  if(mode==='mytext'){
   if(!p)return '';
   return '# '+b.title+' · 我的练笔\n\n'+c.parts.map((o,i)=>'## '+sectionName(o)+'\n\n'+asks[n][i]+'\n\n'+(txt(o.id)||'（未填写）')+'\n\n'+(db.notes[o.id]?'改稿笔记　'+db.notes[o.id]+'\n\n':'')).join('')+'---\n\n## 已保存的整篇正文\n\n'+(person(c)||'（未填写）')+'\n'
  }
  if(mode==='solution'){
   return root+a.title+' · 讲评\n\n> 原创训练参考。以下根据给定条件作答，各题独立。\n\n'+a.q.map(([g,s,t],i)=>'### '+letter(i)+'　'+choiceMD(g)+'\n\n'+s+'\n\n'+t+'\n\n').join('')+'### 计算\n\n'+a.calc[0]+'\n\n**'+a.calc[1]+' '+a.calc[2]+'**　'+a.calc[3]+'\n\n### 简答自查\n\n'+a.task+'\n\n'+a.keys.map(s=>'- [ ] '+s).join('\n')+'\n\n**参考写法**　'+a.sample+'\n\n'+url('回到教材讲义',pmPath(c.unit))+'　·　'+url('配套微课',pmPath(c.unit,true))+(p?'　·　'+url('读同题范文',forRead(n)):'')+'\n'
  }
  const personal=mode==='mine',m=personal?dayStamp(n):{},r=personal?stats(c):null;
  return root+a.title+'\n\n> 原创练习 · 模拟项目　'+c.g.info[0]+'。只依据下面四条记录判断。\n\n'+a.lead+'\n\n'+evidenceMD(c)+'\n\n## 逐项判断\n\n支持表示可推出，反驳表示有冲突或反例，不足表示还缺证据。\n\n'+a.q.map(([,s],i)=>letter(i)+'. '+s+'　'+(personal?'我的判断　'+labels(m.now?.[i]):'（支持 / 反驳 / 不足）')).join('\n\n')+
   '\n\n## 计算\n\n'+a.calc[0]+'\n\n'+(personal?(m.now?.[4]||'（未填）'):'________')+' '+a.calc[2]+'\n\n## 写一段建议\n\n'+a.task+'\n\n'+(personal?((txt(c.short.id)||'（未答）')+'\n\n已核对 '+r.marks+'/3 项。'+(r.last?'最近判分 '+r.at+'/5。'+(r.ready?'':'当前作答尚未提交。'):'尚未判分。')+'\n\n'+(db.notes[c.short.id]?'笔记　'+db.notes[c.short.id]+'\n\n':'')+(r.ready?markdown(c,'solution',home).replace(/^# /,'## ')+'\n':'')):'')+url('在线作答',forCase(n))+'\n'
 }
 function record(){
  const s=summary();
  return '# 从案例到论文 · 练习记录\n\n'+s.seen+' 组已作答，共答对 '+s.hit+' / '+s.seen*5+' 个客观小题，动笔 '+s.parts+' / 96 节。最近一次判分为准，简答由自己核对。\n\n'+all.map(c=>{
   const st=stats(c),n=c.n;
   return '## '+titleMD(n)+'\n\n'+markTitle(c,st)+'，简答 '+st.marks+'/3 项。'+(st.last?'最近提交　'+st.last.slice(0,4).map(labels).join('、')+'，'+st.last[4]+' '+c.a.calc[2]+'。':'')+'\n\n'+(st.has||st.last||db.notes[c.short.id]?markdown(c,'mine').split('\n').slice(1).join('\n'):'')+(c.p&&(st.parts||st.essay)?'\n'+markdown(c,'mytext').replace(/^# /,'### ').replace(/\n## /g,'\n#### '):'')
  }).join('\n')
 }
 function report(){
  const s=summary(),bad=all.filter(o=>filter('wrong',o));
  return header('report','练习记录','客观题按最近一次判分统计，简答按本人勾选记录。练笔只记录有没有动笔。',null,btn('pdGet','record','导出我的记录','download'))+
   `<div class="pdWrap stack"><section class="panel pdPanel pdSummary"><div class="pdStats">${[['已练组数',s.seen+' / 20'],['客观答对',s.hit+' / '+s.seen*5],['简答三点已核',s.review+' / 20'],['个人练笔',s.parts+' / 96']].map(tabsWith).join('')}</div>
   <div class="pdSignals">${['材料支持','材料反驳','证据不足','计算结果'].map((t,i)=>`<div><div class="row between"><b>${t}</b><span>${s.total[i]?s.total[i]-s.fail[i]+' / '+s.total[i]:'未练'}</span></div>${meter(s.total[i]-s.fail[i],s.total[i])}</div>`).join('')}</div>
   <div class="buttons">${href(bad.length?forCase(bad[0].n):path(next()),bad.length?'重练错题 · '+bad.length+' 组':'继续练习','btn primary')}${href(base+'/list/short','简答待核','btn')}${href('mistakes','错题本','minor')}${href(base+'/print/wrong','选印错题','minor')}</div></section>
   <section class="panel pdList"><div class="pdTool"><h2>逐方向复查</h2>${href(base+'/papers','读范文','minor')}</div>
   <div class="pdReportTable"><table><thead><tr><th>方向</th><th>判断 A—D</th><th>计算</th><th>简答</th><th>练笔</th><th>整篇</th></tr></thead><tbody>${all.map(c=>{
    const r=stats(c),arr=r.last?assess(c,r.last):null,show=t=>t?`<span class="pdYes">对</span>`:`<span class="pdNo">错</span>`;
    return `<tr><td>${href(forCase(c.n),pad(c.n)+'　'+PM.titles[c.n],'link')}${r.last&&!r.ready?' · 重练中':''}</td><td>${arr?arr.slice(0,4).map(show).join(' '):r.has?'未交':'—'}</td><td>${arr?show(arr[4]):'—'}</td><td>${r.saved?r.marks+' / 3':'未写'}</td><td>${c.p?href(forRead(c.n),r.parts+' / 6','link'):'—'}</td><td>${c.b?href('compose/'+c.b.id,r.essay?r.essay+' 字符':'去写','link'):'—'}</td></tr>`
   }).join('')}</tbody></table></div>
   </section><p class="pdEnd">重练时保留上次成绩，提交后更新。练习记录只保存在此浏览器，个人内容可用学习数据备份迁移。</p></div>`
 }
 const printTypes=[['q','题纸'],['a','讲评'],['paper','拆题与范文'],['task','逐段练笔'],['extra','项目卡与改稿'],['memory','复习记录']];
 function spans(ls,kinds){
  const all=[];
  for(const c of ls){
   if(kinds.includes('q'))all.push([where(c,0)]);
   if(kinds.includes('a'))all.push([where(c,1)]);
   if(!c.p)continue;
   if(kinds.includes('paper')){
    all.push([where(c,2),where(c,8)]);if(c.n===9||c.n===10)all.push([pdf.toc[c.n===9?'wbs':'network']])
   }
   if(kinds.includes('task'))all.push([pdf.toc['tasks'+Math.floor(c.n/4)]])
  }
  if(kinds.includes('extra'))all.push([pdf.toc.mine,pdf.toc.fix]);
  if(kinds.includes('memory'))all.push([pdf.toc.log]);
  return all
 }
 function customPrint(scope){
  const choice=statuses.some(x=>x[0]===scope)?scope:'';
  const sel=all.filter(c=>filter(choice,c));
  return header('print','选印与导出','题纸、讲评和示范分开选印。逐段练笔按相邻方向合排，勾选后会包含同页题目。')+
   `<div class="pdWrap pdColumns pdPrint"><section class="panel pdPanel pdPrintLeft">
   <h2>选择内容</h2><div class="pdPrintModes">${printTypes.map(([k,s])=>`<label><input type="checkbox" value="${k}" ${k===(choice==='papers'?'paper':'q')?'checked':''}>${s}</label>`).join('')}</div>
    <div id="pdPages" aria-live="polite"></div><p>打开 PDF 后，在打印对话框的自定义页码里粘贴所选范围。纸质作答不影响站内记录。</p>
    <div class="pdTail"><h3>另存 Markdown</h3><div class="buttons">${btn('pdGet','questions','所选题纸','file-down','minor')}${btn('pdGet','answers','所选讲评','file-down','minor')}${btn('pdGet','articles','所选范文','file-down','minor')}</div></div>
    <div class="pdTail buttons">${pdfAt([[3,4]],'项目来源')}${pdfAt([[114,115]],'五层分解与网络图')}</div></section>
   <section class="panel pdList"><div class="pdTool"><h2>选择方向</h2><div class="buttons">${pickBook('pdSubset',choice,statuses,'预选方向')}${btn('pdClear','','全不选','','minor')}</div></div>
   <div class="pdPrintList">${all.map(c=>`<div class="pdPrintRow"><label><input type="checkbox" value="${c.n}" ${sel.includes(c)?'checked':''}><b>${pad(c.n)}　${PM.titles[c.n]}</b></label><div class="buttons">${printLink(c,0)}${printLink(c,1)}${c.p?printLink(c,2):''}</div></div>`).join('')}</div></section></div>`
 }
 function selected(){return $$('.pdPrintList input:checked').map(x=>byN.get(+x.value)).filter(Boolean)}
 function bindPrint(panel){
  const changed=()=>{
   const lst=selected(),kinds=$$('.pdPrintModes input:checked').map(x=>x.value),ss=spans(lst,kinds),r=pmRanges(ss);
   panel.innerHTML=r.pages?`<div class="pdPageRange"><b>已选 ${lst.length} 个方向 · 共 ${r.pages} 页</b>
    <label for="pdRange">自定义页码</label><textarea id="pdRange" readonly rows="2">${r.range}</textarea>
    <div class="buttons">${btn('pdClip','','复制页码','clipboard','btn primary')}${pdfAt(ss,'打开 PDF','btn pdOpenPdf')}</div></div>`:'<p class="pdBlank">暂无选中页面。第 3、4、24、25 项只设案例练习。</p>';
  };
  const subset=$('#pdSubset'),manual=document.createElement('option');manual.value='manual';manual.disabled=true;manual.textContent='自选方向';subset.appendChild(manual);
  for(const x of $$('.pdPrintModes input'))x.onchange=changed;
  for(const x of $$('.pdPrintList input'))x.onchange=()=>{subset.value='manual';changed()};
  $('#pdSubset').onchange=e=>{for(const x of $$('.pdPrintList input'))x.checked=filter(e.target.value,byN.get(+x.value));changed()};
  changed()
 }
 actions.pdClear=()=>{for(const x of $$('.pdPrintList input'))x.checked=false;const a=$('.pdPrintList input');if(a?.onchange)a.onchange()};
 actions.pdClip=async()=>{
  const t=$('#pdRange');if(!t?.value)return;
  try{await navigator.clipboard.writeText(t.value);toast('已复制页码')}
  catch{t.focus();t.select();toast('已选中页码，请复制。')}
 };
 actions.pdGet=id=>{
  const [kind,n]=id.split('-'),o=byN.get(+n);
  if(kind==='record'){download('从案例到论文-个人记录.md',record());return}
  if(o){download(pad(n)+'-'+({article:'批注示范',mytext:'个人练笔',mine:'材料作答'}[kind]||'练习')+'.md',markdown(o,kind));return}
  const mode=kind==='articles'?'article':kind==='questions'?'question':'solution';
  const t=selected().map(c=>markdown(c,mode)).filter(Boolean).join('\n\n---\n\n');
  if(!t){toast('请勾选包含相应内容的方向。');return}
  download('从案例到论文-'+({question:'题纸',solution:'讲评',article:'范文'}[mode])+'.md',t)
 };
function include(add){
  for(const [k,t]of refs)add('pm',base+(k?'/'+k:''),'从案例到论文',t,'20 组 16 篇 批注 答题 范文');
  for(const g of projs)add('pm',forProj(g.i),'项目素材',g.info[0],g.info.concat(g.ref[0],g.ref[4]).join(' '));
  for(const {a,p,n,short,parts}of all){
   add('pm',forCase(n),'材料练习',a.title,[caption(n),a.lead,...a.records,...a.q.map(q=>q[1]),a.task,a.calc[0],local.data.pm?.notes?.[short.id]].join(' '));
   if(!p)continue;
   add('pm',forRead(n),'批注示范',pmEssay(n).title,[p.title,p.hook,p.fix,p.grid.flat().join(' '),PM.titles[n]].join(' '));
   p.sections.forEach(([code,title,note,ps],j)=>add('pm',forRead(n,j+1),'逐段练笔',p.title+' · '+title,[code,...ps,note,asks[n][j],local.data.pm?.notes?.[parts[j].id]].join(' ')))
  }
 }
 function dailyMD(d){
  const ns=uniq([d.essay?.chapter,...d.work.map(u=>u.chapter),...d.list.map(u=>u.chapter)]).filter(n=>byN.has(n));
  return ns.map(n=>'\n- [材料练习 · '+byN.get(n).a.title+']('+pmPublic+forCase(n)+')'+(byN.get(n).b?'　[批注范文]('+pmPublic+forRead(n)+')':'')).join('')
 }
 function daily(d){
  const ns=uniq([d.essay?.chapter,...d.work.map(u=>u.chapter),...d.list.map(u=>u.chapter)]).filter(n=>byN.has(n));
  return ns.map(n=>{const c=byN.get(n);return `<div class="pdRelatedRow">${href(forCase(n),`<span>${ico('clipboard-pen')} 材料　${esc(c.a.title)}</span><small>${markTitle(c)}</small>`,'pmPair')}${goPaper(c,'minor','批注范文')}</div>`}).join('')
 }
 function forUnit(u,mode='pmPair'){
  return (byCode.get(u.code)||[]).map(o=>href(path(o),(o.kind==='paragraph'?'分段练笔 · ':'材料练习 · ')+esc(o.title),mode)).join('')
 }
 function promo(n=0,l=false){
  const c=byN.get(n);
  if(c)return `<section class="panel pdPromo"><div><span class="pdK">${l?'同题批注范文':'同方向材料练习'}</span><h3>${esc(l?c.p.title:c.a.title)}</h3><p>${esc(l?c.p.hook:c.a.lead)}</p></div>${href(l?forRead(n):forCase(n),l?'展开范文':'开始作答','btn')}</section>`;
  return `<section class="panel pdPromo"><div><h3>从案例到论文</h3><p>${l?'16 篇批注示范，每节可以独立练笔。':'20 组材料，每组判断四句话、算一个数、写一段建议。'}</p></div><div class="buttons">${href(base+(l?'/papers':''),l?'看 16 篇范文':'打开材料题','btn')}${href(base+'/report','练习记录','minor')}</div></section>`
 }
 function view(p,x,y){
  if(p==='read'&&ns.includes(+x))return paper(byN.get(+x),/^[1-6]$/.test(y)?+y:0);
  if(p==='case'&&byN.has(+x))return casePage(byN.get(+x));
  if(p==='projects')return sources(x);
  if(p==='report')return report();
  if(p==='print')return customPrint(x);
  return p==='papers'?home('papers'):home('',p==='list'?x:'')
 }
 function bind(){
  const part=$('#pdPart');if(part)part.onchange=()=>go(forRead(+params[2],+part.value));
 const a=$('#pdGo');
  if(a)a.onchange=()=>go(params[1]==='read'?forRead(a.value):forCase(a.value));
  const b=$('#pdScope');
  if(b)b.onchange=()=>go(base+(b.value==='papers'?'/papers':b.value?'/list/'+b.value:''));
  const field=$('#pdSearch');if(field)field.oninput=()=>{
   const dest=$('#pdRows');state.pdFind=field.value;dest.innerHTML=rows(dest.dataset.scope)
  };
  const form=$('#pdTest');if(form)bindCase(form,byN.get(+form.dataset.n));
  const writing=$('#pdPara');if(writing)bindWriting(writing);
  const hid=$('#pdHide');if(hid)hid.onchange=()=>{db.pmDeskHide=!hid.checked;$('.pdArticle').classList.toggle('pdNoNotes',!hid.checked);save()};
  const panel=$('#pdPages');if(panel)bindPrint(panel);
  const current=$('.pdNav .pdSel');if(current){const e=current.closest('nav');e.scrollLeft=Math.max(0,current.offsetLeft-e.offsetLeft-15)}
 }
 return {base,book,pdf,nums,ns,lookup,byN,byCode,all,written,projs,forCase,forRead,forProj,path,scopeKeys:statuses,parse,assess,success,grade,filled,summary,stats,words,label,caption,filter,markdown,record,spans,view,bind,include,recover,forUnit,compose,promo,daily,dailyMD,refs,printTypes}
})();
