'use strict';
/* 以教材的图号、表号为稳定标识。所有课时使用同一条 12 fps 时间线。 */
const pmAtlas=(()=>{
 const art=atlasArt,base='major/atlas',book='major-atlas',pdf=pmPrintData[book];
 const {films:source,standards:std,given}=pmAtlasSource;
 const lookup=new Map(),byKey=new Map(),byPage=new Map(),byCode=new Map(),byScope=new Map();
 const add=(map,k,v)=>{if(k!=null){if(!map.has(k))map.set(k,[]);map.get(k).push(v)}};
 const fmt=t=>pmClock(Math.floor(t)),time=t=>pmClock(Math.round(t)),span=(p,q)=>p+(p===q?'':'–'+q);
 const mark=k=>(k[0]==='f'?'图 ':'表 ')+k.slice(1),clean=s=>s.replace(/[【】]/g,'');
 const stages=['看图','读法','作答','核对','易错点'];
 const sk=['intro','how','ask','answer','trap'];
 const desc=k=>k>=0&&k<=4?stages[k]:'看图';
 const footers=['图表动画','按图重述关键关系','先判断，再写依据或算式','核对你的结论与推理','解释容易出错的地方'];
 const coreKeys=Object.keys(art.flowInfo);
 const cleanKey=s=>String(s??'').normalize('NFKC').toLowerCase().replaceAll('制订','制定').replace(/[\s《》【】、，。,“”'‘’]/g,'').replace(/[–—−﹣]/g,'-');
 const shade=s=>esc(s||'').replace(/【(.+?)】/g,'<mark>$1</mark>');
 const keys=o=>o.nodes.map(s=>{const i=s.indexOf('=');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]});
 const titles=['术语与生存周期','软件质量','物联网','云计算','信息技术服务'];
 const phases=(row,t)=>Math.max(0,Math.min(4,row.t.reduce((k,v)=>k+Number(t+1e-8>=v),-1)));
 let count=0;
 const films=source.map(([n,ff,voice,items])=>{
  const rows=items.map(([k,code,name,mode,nodes,note,prompt,answer,trap,p,end,ticks,v,length,subs],i)=>{
   const u=pmFind(code),id='pma-'+k,tag=mark(k),title=tag+'　'+name,ans=clean(answer),key=answer.match(/【(.+?)】/)[1];
   const t=ticks.map(x=>x/12),hint=given[k]||'',pg=span(p,end),text=subs.map(s=>s[2]).join('');
   const o={id,k,tag,n,code,u,i,index:count++,name,title,mode,nodes,note,prompt,answer,ans,trap,key,p,end,pg,hint,subs,text,v,length,t,ticks,seconds:t[5]-t[0],type:k[0],table:k[0]==='t',scope:u.scope||({'10.9':'10.7','21.3':'21.2.5'})[code],section:u.section,atlas:true,print:pdf.items[k]};
   o.qry=cleanKey([tag,k,title,code,PM.titles[n],u.caption,art.graphTypes[mode],nodes.join(' '),note,hint,prompt,ans,trap,text].join(' '));
   lookup.set(id,o);byKey.set(k,o);add(byCode,code,o);add(byScope,o.scope,o);
   for(let j=p;j<=end;j++)add(byPage,j,o);
   return o
  });
  return {n,title:PM.titles[n],caption:pmCaption(n),ff,voice,seconds:ff/12,rows,file:'atlas/a'+n}
 });
 const film=n=>films[n-1],all=films.flatMap(f=>f.rows),get=k=>byKey.get(k);
 const totalTime=sum(films.map(f=>f.ff))/12,voiceTime=sum(films.map(f=>f.voice)),voiceCount=all.filter(o=>o.length).length;
 const standards=std.map(([group,p,ref,name,why],i)=>({group,p,ref,name,why,i,source:group?get('t24-'+group):null,id:'r'+(i+1),qry:cleanKey([ref,ref.replace(/\D/g,''),name,why,titles[group],p].join(' '))}));
 const process=coreKeys.map((k,i)=>{
  const o=get(k),num=i+1,c=pmEvidence.get('P'+pad(num)),g=art.matrix[o.n-8].findIndex(a=>a.includes(num));
  return {o,c,g,num,name:c.focus,group:art.groups[g],area:art.areas[o.n-8],table:get('t'+c.table)}
 });
 const goals=pmEvidence.films.slice(10).map((f,i)=>({f,i,o:get('t'+f.rows[0].table)}));
 const prByKey=new Map(process.map(p=>[p.o.k,p])),domainByKey=new Map(goals.map(g=>[g.o.k,g]));
 const onPage=p=>byPage.get(+p)||[];
 function list(u){
  const own=byCode.get(u.code)||[],p=u.items&&process.find(x=>x.c.section===u.section),g=u.chapter===18&&goals.find(g=>g.o.section===u.section);
  return p?uniq([p.o,p.table,...own]):g?uniq([...own,g.o]):own
 }
 const path=(o,ctx='')=>base+'/'+o.k+(ctx&&ctx!=='all'?'/'+ctx:''),play=(o,phase=0)=>base+'/watch/'+o.k+(phase?'/'+sk[phase]:'');
 const resume=f=>base+'/watch/'+f.n,chap=n=>base+'/chapter/'+n,groupUrl=k=>base+'/set/'+k;
 const paperPath=(k='all',a=false)=>base+'/paper/'+k+(a?'/answers':'');
 const day=(n,d)=>all.filter(o=>d.list.includes(o.u));
 const groupName=(h,d)=>h+' 天计划 · 第 '+d+' 天';
 const latest=o=>db.results[o.id],missing=o=>!latest(o),miss=o=>!!latest(o)?.miss,done=o=>!!latest(o)&&!miss(o),due=o=>!!db.reviews[o.id]&&db.reviews[o.id].next<=dateKey();
 const counts=a=>({yes:a.filter(done).length,no:a.filter(miss).length,left:a.filter(missing).length,due:a.filter(due).length});
 const first=a=>a.find(miss)||a.find(due)||a.find(missing)||a[0];
 const status=o=>miss(o)?'待巩固':missing(o)?db.drafts[o.id]?.trim()?'有草稿':'未自评':due(o)?'已到期':latest(o).wrong?'已订正':'已通过';
 const labs=new Set(['t10-2','t10-3','f10-25','f12-8','f15-8','f15-10','f18-6','f18-8','f18-14','f20-8','t20-2']);
 const isMath=o=>o.n===21||labs.has(o.k)||o.n===11&&o.p>340||o.n===10&&o.p>=302||o.n===16&&o.table&&+o.k.split('-')[1]>=3;
 const modes=[['all','全部状态'],['left','未自评'],['miss','待巩固'],['due','到期复习'],['done','已通过'],['star','已收藏'],['note','有笔记'],['draft','有草稿']];
 const topics=[['fig','只看图'],['table','只看表'],['multi','跨页图表'],['process','49 张过程图'],['domain','八个绩效域目标表'],['math','计算与推演'],['short','静音图解']];
 const rules={all:()=>true,miss,left:missing,due,done,star:o=>!!db.stars[o.id],note:o=>!!db.notes[o.id]?.trim(),draft:o=>!!db.drafts[o.id]?.trim(),fig:o=>!o.table,table:o=>o.table,multi:o=>o.end>o.p,process:o=>prByKey.has(o.k),domain:o=>domainByKey.has(o.k),math:isMath,short:o=>!o.length};
 const modesAll=[...modes,...topics];
 const caption=f=>f.caption+' · '+f.rows.length+' 张';
 const reportLink=()=>href(base+'/report','复习记录','btn small');
 const pageLink=(o,cls='minor')=>href(pmPageIndex(o.p),'教材 '+o.pg+' 页',cls);
 const detail=o=>o.tag+'　'+esc(o.name);
 const closeLabel=o=>'<span>'+I('table-2',16)+' '+detail(o)+'</span>';
 const partLabel=(o,n)=>n===o.p?o.tag:o.tag+'（续）';
 const choice=(el,opts,cur,label)=>select(el,opts,String(cur),label).replace('data-select=','id=');
 const chLabels=films.map(f=>[String(f.n),f.caption]);
 const offlineFile=(n,ext)=>['file:','blob:'].includes(typeof location==='undefined'?'':location.protocol)?encodeURI('../信息系统项目管理师/高项专题/图表精讲/视频/a'+n+'.'+ext):'';
 function matches(o,s){
  const z=cleanKey(s);if(!z)return true;
  let m=z.match(/^(图|表|f|t)(\d{1,2})[-.](\d{1,2})$/);
  if(m)return o.k===(['图','f'].includes(m[1])?'f':'t')+(+m[2])+'-'+(+m[3]);
  m=z.match(/^(pdf)?第?(\d{1,3})页?(?:[-~至]第?(\d{1,3})页?)?$/);
  if(m){const extra=m[1]?15:0;return o.end+extra>=+m[2]&&o.p+extra<=+(m[3]||m[2])}
  return s.trim().split(/\s+/).map(cleanKey).every(w=>o.qry.includes(w)||cleanKey(db.notes[o.id]).includes(w))||o.qry.includes(z)
 }
 function filtered(a){
  const type=state.atType||'all',k=state.atState||'all',n=+state.atChapter;
  return a.filter(o=>(!n||n===o.n)&&(!Object.hasOwn(rules,k)||rules[k](o))&&(!Object.hasOwn(rules,type)||rules[type](o))&&matches(o,state.atSearch))
 }
 function collection(k='all'){
  if(Object.hasOwn(rules,k))return {k,name:k==='all'?'全书图表':modesAll.find(a=>a[0]===k)[1],a:all.filter(rules[k]),url:k==='all'?base:groupUrl(k)};
  if(k==='filter')return {k,name:'当前筛选',a:filtered(all),url:base};
  let m=/^c([1-9]|1\d|2[0-4])$/.exec(k);
  if(m){const f=film(+m[1]);return {k,name:f.caption,a:f.rows,url:chap(f.n)}}
  m=/^d(30|60)_(\d{1,2})$/.exec(k);
  if(m){const d=pmBuildDays(+m[1])[+m[2]-1];if(d)return {k,name:groupName(m[1],d.day),a:day(+m[1],d),url:pmDayPath(+m[1],d.day)}}
  m=/^s([0-9-]+)$/.exec(k);
  if(m){const key=pmCode(m[1]),x=pmCut(key),a=byScope.get(key);if(x&&a)return {k,name:'大纲 '+x.scope+'　'+x.title,a,url:'major/syllabus/'+x.chapter+'/'+pmDash(x.scope)}}
  return null
 }
 const valid=k=>!!collection(k);
 const panels=[['','图表目录','library-big'],['matrix','过程与绩效域','workflow'],['haul','运输问题','truck'],['decision','进货决策','table-2'],['standards','标准速查','file-search'],['report','复习记录','calendar-check'],['paper','选题打印','printer']];
 const nav=k=>`<nav class="pmNav atTabs" aria-label="图表学习">${panels.map(([p,b,i])=>href(base+(p?'/'+p:''),I(i,16)+b,k===p?'active':'',p===k?'aria-current="page"':'')).join('')}</nav>`;
 function head(k,title,desc='',action=''){
  return `<div class="row between pmBack">${crumb(k?base:'major',k?'图表精讲':'信息系统项目管理师专题')}${href('major/print','全部讲义','minor')}</div>`+heading(title,desc,action)+nav(k)
 }
 const dayArt=(o,z=1)=>art.svg(o.k,o.mode,o.nodes,z,'day',o.title+'。'+o.nodes.join('，')).replace(/#[0-9a-f]{6}/gi,s=>{
  const k=Object.keys(art.theme.day).find(key=>art.theme.day[key]===s);
  return k?'var(--at-'+k+', '+s+')':s
 });
 const zoomBtn=(o,t='放大图解')=>`<button type="button" class="minor" data-act="atZoom" data-id="${o.k}">${I('maximize-2',15)} ${t}</button>`;
 const graphic=(o,cls='')=>`<div class="atFigure ${cls}" tabindex="0" aria-label="${esc(o.title)}，窄屏可横向滚动">${dayArt(o)}</div>`;
 actions.atZoom=k=>{
  const o=get(k);if(!o)return;
  modal(o.title,`<div class="atMagnify">${graphic(o,'atXL')}<div class="atKey">${keys(o).map(([k,v])=>`<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div>`,'atDialog')
 };
 const show=(o,k='')=>`<div class="atRow">${href(path(o,k),`<span class="atNo">${o.tag}</span><span class="atMain"><b>${esc(o.name)}</b><small>${o.code}　·　第 ${o.pg} 页${o.length?'':'　·　静音图解'}</small></span><span class="atResult ${miss(o)?'atAgain':''}">${status(o)}</span>`,'atItem')}${href(play(o),I('circle-play',17)+fmt(o.t[0]),'minor atTime','aria-label="从'+o.tag+'开始观看"')}${heart(o.id)}</div>`;
 function lines(ls,k=''){
  return ls.map(o=>show(o,k)).join('')
 }
 function pdfLink(a,tx,ans=false,cls='btn small'){
  return a.length?pmPDF(book,a.map(o=>[o.print[+ans]]),tx,cls):''
 }
 const resumeBtn=f=>href(resume(f),I('circle-play',16)+(db.pmAAt[f.n]?' 续播 '+fmt(db.pmAAt[f.n]):' 看图表课'),'btn small');
 function summary(a,k){
  const c=counts(a);
  return `<div class="row between atSummary"><div><b>已通过 ${c.yes} / ${a.length}</b><small>待巩固 ${c.no}　到期 ${c.due}　未自评 ${c.left}</small></div><div class="buttons">${a.length?href(path(first(a),k),'开始作答','btn primary small'):''}${href(paperPath(k),'选印题纸','btn small')}</div></div>
  <div>${meter(c.yes,a.length)}</div>`
 }
 function catalog(){
  const a=filtered(all),filteredNow=!!state.atSearch?.trim()||+state.atChapter||[state.atState,state.atType].some(k=>k&&k!=='all');
  if(!a.length)return empty('没有符合这些条件的图表。',`<button class="btn" data-act="atAll">清空筛选</button>`);
  return summary(a,filteredNow?'filter':'all')+films.map(f=>{
   const w=a.filter(o=>o.n===f.n);if(!w.length)return '';
   const ok=w.filter(done).length;
   return `<div class="atChapter"><div class="atGroupRow"><div>${href(chap(f.n),esc(f.caption),'atChapName')}<small>${ok} / ${w.length} 通过　·　全章 ${time(f.seconds)}</small></div>${resumeBtn(f)}</div>
   <details ${filteredNow||f.n===(film(db.pmAWatch)?.n||1)?'open':''}><summary>${w.length} 张 · ${w.filter(x=>!x.table).length} 图 / ${w.filter(x=>x.table).length} 表</summary>
    ${lines(w,filteredNow?'filter':'c'+f.n)}</details></div>`
  }).join('')
 }
 actions.atAll=()=>{for(const k of ['atSearch','atState','atType','atChapter'])delete state[k];render(false)};
 function home(){
  const last=lookup.get(db.pmALast),f=film(db.pmAWatch)||film(last?.n)||film(1),o=first(all),c=counts(all);
  return pmHead('atlas','图表精讲','第 4 版教材的 217 幅图与 122 张表，按图号、表号和印刷页码查找。')+
  `<section class="panel atStart"><div class="atStartCopy"><h2>${f.caption}</h2>
   <p>${f.rows.length} 张图表　·　${time(f.seconds)}　·　${db.pmAAt[f.n]?'上次看到 '+fmt(db.pmAAt[f.n]):'看图、读法、作答、核对与易错点'}</p>
   <div class="buttons">${href(resume(f),I('circle-play',17)+(db.pmAAt[f.n]?' 继续观看':' 播放本章'),'btn primary')}${href(path(last||o),last?'上次练习 · '+last.tag:'先做一道题','btn')}${c.due?href(groupUrl('due'),'到期 '+c.due+' 题','minor'):''}${c.no?href(groupUrl('miss'),'待巩固 '+c.no+' 题','minor'):''}</div></div>
   <div class="atStartRight"><b>24 章图表课 · ${pmLong(totalTime)}</b><p>合成普通话提示约 ${Math.round(voiceTime/60)} 分钟，配中文字幕。10 张静音图解，其他时间用于动画、阅读和练习。</p>${pmPDF(book,null,'下载 445 页图表讲义','minor')}</div></section>
  ${nav('')}
  <section class="panel atFind">
   <div class="atFilters">${queryBox('atSearch','图10-25、表21-13、页码或关键词')}${select('atChapter',[['','全部章节'],...chLabels],state.atChapter||'','章节')}${select('atType',[['all','图与表'],...topics],state.atType||'all','图表主题')}${select('atState',modes,state.atState||'all','复习状态')}<button type="button" data-act="atAll" class="minor">重置</button></div>
   <div id="atCatalog">${catalog()}</div>
  </section>
  <p class="pmHint">印刷页码从 1 起。输入 PDF347 可定位教材第 332 页。跨页续表按一个表号合并，图形与例题经过教学改写。每题自评后进入复习记录。</p>`
 }
function groupView(c){
  const {k,name,a}=c,cs=k.startsWith('c')?film(+k.slice(1)):null;
  return head('',esc(name),'图表精讲 · '+a.length+' 道应用题。先作答再查看重绘图解，或直接进入分段视频。',cs?resumeBtn(cs):reportLink())+
   `<section class="panel atFind">${cs?`<div class="row between atSiblings"><div class="buttons">${choice('atSwap',chLabels,cs.n,'更换章节')}${href(pmChapter(cs.n),'教材章节','minor')}${href('major/syllabus/'+cs.n,'大纲对照','minor')}</div>
   <small>动画 ${time(cs.seconds)}　·　语音提示 ${time(cs.voice)}</small></div>`:''}
   ${a.length?summary(a,k)+lines(a,k):empty('本组暂无练习。',href(base,'全部图表','btn'))}</section>`
 }
 function related(o){
  const p=prByKey.get(o.k),g=domainByKey.get(o.k);
  const rail=k=>href(path(get(k)),detail(get(k)),'pmPair');
  let links='';
  if(o.k==='t6-7'||p||process.some(p=>p.table===o))links+=href(base+'/matrix','过程矩阵 · 49 个过程','pmPair');
  if(p)links+=pmWeave.evidence(p.c)+rail(p.table.k)+href(pmEvidence.path(p.c),'案例联训 · '+esc(p.c.title),'pmPair')+href('itto/pr'+p.c.u.process,'输入、工具与技术、输出','pmPair');
  const flows=process.filter(p=>p.table===o);
  if(flows.length)links+=pmWeave.chapter(o.n)+flows.map(p=>rail(p.o.k)).join('');
  if(o.n===18)links+=href(base+'/matrix/goals','八大绩效域 · 39 项验证','pmPair');
  if(g)links+=pmBoard.relatedTable(o.k)+g.f.rows.map(v=>href(pmEvidence.path(v),v.code+'　'+esc(v.focus),'pmPair')).join('');
  if(o.n===24)links+=href(base+'/standards/g'+o.k.split('-')[1],'查本表的标准与用途','pmPair');
  if(o.n===21){
   const i=+o.k.split('-')[1];
   if(o.table&&i>=10&&i<=15)links+=href(base+'/haul','逐格计算运费与检验数','pmPair');
   if(o.table&&i>=19&&i<=25)links+=href(base+'/decision/'+(i-19),'试算七种决策准则','pmPair');
  }
  if(o.n===10&&o.code==='10.9')links+=href('major/lab/crash','改动赶工天数 · 比较费用','pmPair');
  return links
 }
 function grade(o,pass,typed){
  const prev=db.reviews[o.id],last=prev?.level||0;
  const level=pass?(prev?.day===dateKey()&&last?last:Math.min(5,last+1)):0;
  const next=dateKey([1,3,7,14,30,60][level]);
  db.reviews[o.id]={day:dateKey(),level,typed,next};
  db.pmALast=o.id;
  if(db.drafts[o.id]===typed)delete db.drafts[o.id];
  rememberResult(o.id,pass,pass?'图表自评通过':'图表待巩固');tick('atlas',o.id);
  return next
 }
 const wordKey=o=>o.key;
 const flat=s=>cleanKey(s).replace(/[*×]/g,'*').replace(/[÷]/g,'/');
 function promptBox(o,withTitle=false){
  return `<div class="atPrompt">${withTitle?'<small>'+o.tag+'　·　'+o.code+'</small>':''}${o.hint?`<p class="atHint">${esc(o.hint)}</p>`:''}<p>${esc(o.prompt)}</p></div>`
 }
 function prevText(o){
  const r=db.reviews[o.id];
  return r?`<details class="atBefore"><summary>上次自评 · ${r.day}　${status(o)}　下次复习 ${r.next}</summary><p>${esc(r.typed||'上次为口头作答')}</p></details>`:''
 }
 const other=(o,a,back=false)=>back?a.findLast(v=>v.index<o.index):a.find(v=>v.index>o.index);
 function upNext(o,c){
  const a=c.a,next=other(o,a)||a.find(x=>x!==o&&missing(x)),back=other(o,a,true);
  const follow=first(a.filter(x=>x!==o&&(!done(x)||due(x))));
  return `<div class="atFoot row between"><div class="buttons">${back?href(path(back,c.k),'上一张 · '+back.tag,'minor'):''}${href(c.url,'回到'+(c.k==='all'?'目录':'列表'),'minor')}</div>
  <div class="buttons">${follow&&follow!==next?href(path(follow,c.k),'优先复习 '+follow.tag,'btn small'):''}${next?href(path(next,c.k),'下一张 · '+next.tag,'btn primary small'):reportLink()}</div></div>`
 }
 function hintFill(o){
  const s=o.answer.split(/【[^】]*】/);
  return `<section class="atBlank"><h3>默写关键一步</h3><p>${esc(s[0])}<input id="atFill" type="text" autocomplete="off" aria-label="填入答案要点" placeholder="填写" maxlength="160" style="--chars:${Math.min(26,Math.max(5,o.key.length+2))}">${esc(s[1])}</p>
  <div class="buttons"><button type="button" class="btn small" id="atFillCheck">核对填空</button><span id="atFillResult" role="status"></span></div></section>`
 }
 function solution(o,mini=false){
  return `<div class="atSolution"><div class="row between"><h3>${mini?'图解':'读图要领'}</h3>${zoomBtn(o)}</div>${graphic(o)}
  <p>${esc(o.note)}</p>${mini?'':`<details class="atLegend"><summary>查看各项含义</summary><div class="atKey">${keys(o).map(([k,v])=>`<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></details>`}
  <h3>参考解法</h3><p>${shade(o.answer)}</p><div class="atTrap"><b>易错点</b>${esc(o.trap)}</div>
  </div>`
 }
 const grading=()=>`<div id="atGrade" class="row between"><p>根据自己的作答记录结果</p><div class="buttons"><button class="btn" data-at-score="0">${I('rotate-ccw',16)} 待巩固</button><button class="btn primary" data-at-score="1">${I('check',16)} 已通过</button></div></div><div id="atMessage" role="status"></div>`;
 function exercise(o,ctx){
  const c=collection(ctx||'all')||collection(),now=c.a.indexOf(o),u=o.u,x=pmCut(o.scope);
  const pair=related(o),labs=pmLabList(u),home=c.k==='all'?chap(o.n):c.url,title=c.k==='all'?pmCaption(o.n):c.name;
  return `<div class="row between pmBack">${crumb(home,esc(title))}${href(base,'图表目录','minor')}</div>
   <div class="pmGrid atTest" id="atExercise" data-key="${o.k}" data-ctx="${esc(c.k)}">
   <div class="stack"><section class="panel atBody">
    <div class="row between"><div class="row">${tag(o.tag,'blue')}<small>${o.code}　·　教材 ${o.pg} 页${now>=0?'　·　'+(now+1)+' / '+c.a.length:''}</small></div>
     <div class="row"><small id="atState">${status(o)}</small>${heart(o.id)}</div></div>
    <h1>${esc(o.name)}</h1>
    ${promptBox(o)}
    <label class="atDraft">我的作答<textarea rows="4" data-store="drafts" data-id="${o.id}" maxlength="5000" placeholder="写下结论、依据和算式，也可以先用自己的话口述。">${esc(db.drafts[o.id]||'')}</textarea></label>
    ${prevText(o)}
    <div class="buttons" id="atReveal"><button type="button" id="atShow" class="btn primary" aria-controls="atReview" aria-expanded="false">${I('scan-eye',16)} 对照图解与答案</button><button type="button" id="atBlankToggle" class="btn" aria-expanded="false" aria-controls="atCloze">试试填空</button>
    ${href(play(o),I('circle-play',16)+' 看对应片段','minor')}</div>
    <div id="atCloze" hidden>${hintFill(o)}</div>
    <div id="atReview" hidden tabindex="-1">${solution(o)}${grading()}</div>
    <div id="atNext">${upNext(o,c)}</div>
   </section>${noteEditor(o.id,'记录容易混淆的读图方法、单位和判断条件…')}</div>
   <aside class="stack pmAside"><section class="panel pmData"><h2>配套课程</h2>
     ${href(play(o),`<span>${I('circle-play',16)} 本图表课 · ${fmt(o.t[0])}</span><small>${o.length?'语音提示':'静音图解'}</small>`,'pmPair')}
     ${pmUnit(u,esc(u.code+'　'+u.caption),'pmPair')}${pmUnit(u,'教材微课','pmPair',true)}
     ${pageLink(o,'pmPair')}${o.end>o.p?Array.from({length:o.end-o.p},(_,i)=>href(pmPageIndex(o.p+1+i),'续表第 '+(o.p+1+i)+' 页','pmPair')).join(''):''}
     ${x?href('major/syllabus/'+x.chapter+'/'+pmDash(x.scope),(u.scope?'大纲 ':'章末应用 · 大纲 ')+x.scope+'　'+esc(x.title),'pmPair'):''}
     ${pdfLink([o],'题纸',false,'pmPair')}${pdfLink([o],'图文解析',true,'pmPair')}
    </section>${pair||labs.length?`<section class="panel pmData"><h2>相关练习</h2>${pair}${labs.map(([l,path])=>href(path,esc(l),'pmPair')).join('')}</section>`:''}
    <section class="panel pmData"><h2>本章图表</h2>${film(o.n).rows.map(t=>t===o?`<div class="pmPair atHere" aria-current="page">${closeLabel(t)}</div>`:href(path(t,'c'+t.n),closeLabel(t),'pmPair')).join('')}</section>
   </aside></div>`
 }
 function note(o){
  return [o.tag+'　'+o.name,'第 '+o.pg+' 页　·　'+o.code,'',o.hint,o.prompt,'','图解要点',...keys(o).map(([k,v])=>'- '+k+'　'+v),'',o.note,'','参考解法',o.ans,'','易错点',o.trap].join('\n')
 }
 function bindTest(root){
  const o=get(root.dataset.key),ctx=root.dataset.ctx,btn=$('#atShow',root),box=$('#atReview',root),input=$('textarea[data-store="drafts"]',root);
  if(db.pmALast!==o.id){db.pmALast=o.id;save()}
  const peek=(el,target)=>{target.hidden=!target.hidden;el.setAttribute('aria-expanded',String(!target.hidden))};
  btn.onclick=()=>{
   peek(btn,box);
   btn.innerHTML=I(box.hidden?'scan-eye':'eye-off',16)+(box.hidden?' 对照图解与答案':' 暂时收起解析');
   if(!box.hidden){box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})}
  };
  const toggle=$('#atBlankToggle',root);
  toggle.onclick=()=>{peek(toggle,$('#atCloze',root));if(!$('#atCloze').hidden)$('#atFill').focus()};
  const word=$('#atFill',root),check=$('#atFillCheck',root);
  check.onclick=()=>{
   const val=flat(word.value);$('#atFillResult').textContent=!val?'先写下你的答案。':flat(wordKey(o))===val?'与参考词一致。':'参考词为「'+wordKey(o)+'」。近义表述请按完整解法自评。'
  };
  word.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}};
  for(const b of $$('[data-at-score]',root))b.onclick=()=>{
   const pass=b.dataset.atScore==='1',message=$('#atMessage',root),next=grade(o,pass,input.value);
   message.innerHTML=`<div class="row between"><span>${pass?'已通过':'已加入错题本'}　·　${next} 复习</span>${reportLink()}</div>`;
   input.readOnly=true;
   $('#atGrade',root).hidden=true;$('#atState',root).textContent=status(o);
   $('#atNext',root).innerHTML=upNext(o,collection(ctx)||collection());message.scrollIntoView({block:'nearest'})
  }
 }
 function report(){
  const c=counts(all),future=new Map();
  for(const o of all){const r=db.reviews[o.id];if(r)add(future,r.next<=dateKey()?'今天及以前':r.next,o)}
  const sorted=[...future.keys()].sort((a,b)=>a===b?0:a==='今天及以前'?-1:b==='今天及以前'?1:a.localeCompare(b));
  return head('report','图表复习记录','按自评结果安排下次复习。待巩固次日重做，通过后按 3、7、14、30、60 天间隔复习。同一天重复通过不提前升级。',href(paperPath('miss'),'打印错题','btn'))+
  `<div class="pmGrid"><section class="panel atFind">${summary(all,'all')}
  <div class="buttons atPicks">${modes.slice(1).map(([k,t])=>{const n=all.filter(rules[k]).length;return n?href(groupUrl(k),t+' '+n,'btn small'):''}).join('')}</div>
  ${films.map(f=>{
   const c=counts(f.rows);
   return `<div class="atGroupRow">${href(chap(f.n),esc(f.caption),'atChapName')}<div class="atProgress">${meter(c.yes,f.rows.length)}<small>${c.yes} / ${f.rows.length}</small></div><div class="buttons">${c.no?href(path(f.rows.find(miss),'miss'),'待巩固 '+c.no,'minor'):''}${href(path(first(f.rows),'c'+f.n),'练习','minor')}</div></div>`
  }).join('')}</section>
   <aside class="stack"><section class="panel pmData"><h2>复习日历</h2>
   ${sorted.length?sorted.map((d,i)=>`<details class="atReviewGroup" ${!i?'open':''}><summary>${esc(d)}　${future.get(d).length} 张</summary>${future.get(d).map(o=>href(path(o,due(o)?'due':'c'+o.n),detail(o),'pmPair')).join('')}</details>`).join(''):'<p>自评一题后即可看到复习日期。</p>'}</section>
    <section class="panel pmData"><h2>专项复盘</h2>${topics.map(([k,t])=>{const a=all.filter(rules[k]);return href(groupUrl(k),`<span>${t}</span><small>${a.filter(done).length} / ${a.length}</small>`,'pmPair')}).join('')}${href('stats','学习记录和备份','pmPair')}</section>
   </aside></div>`
 }
function markdown(a,kind='all',url=pmPublic){
  const q=kind==='questions',ans=kind==='answers';
  let text='# 信息系统项目管理师 · 图表'+(q?'练习纸':ans?'解析':'精讲')+'\n\n第 4 版教材编号 · '+a.length+' 张。情境与解答为原创教学内容。蓝色站点链接需登录站点所有者账号。\n';
  let prev=0;
  for(const o of a){
   if(prev!==o.n){text+='\n## '+pmCaption(o.n)+'\n';prev=o.n}
   const label=o.tag+'　'+(q?o.code:o.name);
   text+='\n### '+label+'\n\n教材第 '+o.pg+' 页　·　'+o.code+'　·　[在线作答]('+url+path(o)+')　[图表课 '+fmt(o.t[0])+']('+url+play(o)+')　[小节讲义]('+url+pmPath(o.u)+')\n\n';
   if(o.hint)text+='条件　'+o.hint+'\n\n';
   text+='**练习**　'+o.prompt+'\n\n';
   if(q){text+='作答　___________________________________________\n\n_______________________________________________\n';continue}
   if(o.text&&!ans)text+='**导入**　'+o.text+'\n\n';
   text+=keys(o).map(([k,v])=>'- **'+k+'**　'+v).join('\n')+'\n\n**读法**　'+o.note+'\n\n**参考解法**　'+o.ans+'\n\n**易错点**　'+o.trap+'\n\n自测词　'+o.key+'\n';
  }
  return text
 }
 function paper(k,mode){
  const c=collection(k)||collection(),answer=mode==='answers',a=c.a;
  const opts=[['all','全书 339 张'],['filter','目录当前筛选'],...modesAll.slice(1),...films.map(f=>['c'+f.n,f.caption])];
  if(!opts.some(r=>r[0]===c.k))opts.push([c.k,c.name]);
  return head('paper','图表选印','题纸位于第 4 至 97 页，图解与答案位于第 98 至 436 页，附录从第 437 页开始。',pmPDF(book,null,'下载整本'))+
    `<section class="panel pmData atPrintPicker" id="atPaper" data-k="${esc(c.k)}" data-mode="${answer?'answers':'questions'}"><div class="row between">
      <div class="buttons">${choice('atSubset',opts,c.k,'选印范围')}${href(paperPath(c.k), '练习纸','btn small'+(!answer?' primary':''))}${href(paperPath(c.k,true),'图文解析','btn small'+(answer?' primary':''))}</div>
      ${a.length?'<div class="buttons"><button class="minor" id="atAllP">全选</button><button class="minor" id="atNoneP">全不选</button></div>':''}
    </div><div id="atPrintSummary" class="atPrintSum" aria-live="polite"></div>
    ${a.length?`<div class="buttons"><button type="button" class="btn primary small" id="atPaperPrint">${I('printer',15)} 只打印所选题</button><button class="btn small" id="atPaperMd">${I('download',15)} 导出所选 Markdown</button><button class="minor" id="atPaperCopy">复制 PDF 页码</button></div><p>PDF 题纸每页有一至四题，选单题也会印出同页其他题。只需单题时使用页面打印。</p>
     <div class="atPaperList">${a.map(o=>`<label><input type="checkbox" data-at-paper="${o.k}" checked><span>${detail(o)}</span><small>第 ${o.print[+answer]} 页</small></label>`).join('')}</div>`:empty('这个范围没有可选的题目。',href(paperPath(),'回到全部图表','btn'))}</section>
     <div id="atPrintContent" class="atPrintContent"></div>`
 }
 function bindPaper(root){
  const answer=root.dataset.mode==='answers',c=collection(root.dataset.k)||collection();
  $('#atSubset').onchange=e=>go(paperPath(e.target.value,answer));
  const opts=$$('[data-at-paper]',root);
  if(!opts.length)return;
  const selected=()=>opts.filter(t=>t.checked).map(t=>get(t.dataset.atPaper));
  const pages=a=>pmRanges(a.map(o=>[o.print[+answer]]));
  const action=$('#atPaperPrint'),copy=$('#atPaperCopy'),md=$('#atPaperMd');
  function update(){
   const ls=selected(),pr=pages(ls);
   $('#atPrintSummary').innerHTML=ls.length?`<div class="row between"><b>已选 ${ls.length} 题 · ${pr.pages} 页</b>${pdfLink(ls,'打开 PDF',answer,'minor')}</div><label>PDF 页码<input id="atRange" readonly value="${pr.range}"></label>`:'<p>请勾选要打印的题目。</p>';
   for(const b of [action,copy,md])b.disabled=!ls.length
  }
  for(const x of opts)x.onchange=update;
  $('#atAllP').onclick=()=>{for(const x of opts)x.checked=true;update()};
  $('#atNoneP').onclick=()=>{for(const x of opts)x.checked=false;update()};
  update();
  md.onclick=()=>download('高项-图表-'+c.k+'-'+(answer?'解析':'练习')+'.md',markdown(selected(),root.dataset.mode),'text/markdown;charset=utf-8');
  copy.onclick=async()=>{
   const val=$('#atRange');
   if(!val)return;
   try{await navigator.clipboard.writeText(val.value);toast('页码已复制。')}
   catch{val.focus();val.select();toast('页码已选中，请复制。')}
  };
  const after=()=>{document.body.classList.remove('atPrint');const box=$('#atPrintContent');if(box)box.innerHTML=''};
  window.addEventListener('afterprint',after);
  cleanups.push(()=>{window.removeEventListener('afterprint',after);after()});
  action.onclick=()=>{
   const html=selected().map(o=>`<article><div class="row between"><strong>${o.tag}　${answer?esc(o.name):o.code}</strong><small>第 ${o.pg} 页</small></div>
    ${promptBox(o)}${answer?solution(o,true):'<div class="atPencil"></div>'}</article>`).join('');
   $('#atPrintContent').innerHTML=`<h1>知序 · 图表${answer?'解析':'练习'}　${esc(c.name)}</h1>`+html;
   document.body.classList.add('atPrint');
   try{window.print()}catch{after();toast('当前环境不支持网页打印，可打开 PDF 后选印。')}
  }
 }
 const matrixURL=id=>base+'/matrix'+(id?'/'+id:'');
 function matrix(id=''){
  const g=goals.find(g=>g.f.rows.some(x=>x.code===id)),isGoal=id==='goals'||!!g;
  const selected=isGoal?(g?.f.rows.find(x=>x.code===id)||goals[0].f.rows[0]):(process.find(p=>p.c.code===id)||process[0]).c;
  const labels=isGoal?[]:process;
  const cell=i=>{const p=labels[i-1];return href(matrixURL(p.c.code),esc(p.name),'atCell'+(selected===p.c?' selected':''),selected===p.c?'aria-current="true"':'')};
  const arrangement=isGoal?`<div class="atGoalList">${goals.map(g=>`<details ${g.f.rows.includes(selected)?'open':''}><summary>${esc(g.f.title)} <small>${g.f.rows.length} 项</small></summary>
    ${g.f.rows.map(m=>href(matrixURL(m.code),m.code+'　'+esc(m.focus),'atCell'+(selected===m?' selected':''),selected===m?'aria-current="true"':'')).join('')}</details>`).join('')}</div>`:
   `<div class="atTableWrap" role="region" tabindex="0" aria-label="过程矩阵，可水平滚动"><table class="atTable atMatrix"><thead><tr><th>管理</th>${art.groups.map(g=>'<th scope="col">'+g+'</th>').join('')}<th>合计</th></tr></thead><tbody>
   ${art.matrix.map((arr,i)=>`<tr><th scope="row">${art.areas[i]}</th>${arr.map(a=>`<td>${a.map(cell).join('')||'<span aria-hidden="true">·</span>'}</td>`).join('')}<td>${art.pRows[i]}</td></tr>`).join('')}
   <tr><th scope="row">合计</th>${art.pCols.map(c=>'<td>'+c+'</td>').join('')}<td>49</td></tr></tbody></table></div>`;
  const p=process.find(p=>p.c===selected),o=p?.o||goals.find(g=>g.f.rows.includes(selected)).o;
  const target=pmEvidence.path(selected),cover=isGoal?goals.map(g=>g.o):process.map(t=>t.o);
  return head('matrix',isGoal?'八大绩效域的 39 项验证':'十大管理与五大过程组','选中一项，看配套图表，再判断项目情境中的证据是否充分。',pmPDF(book,[[isGoal?pdf.toc.goals:pdf.toc.proc]],'速查表'))+
   `<div class="atTwoTabs buttons">${href(matrixURL('P01'),'49 个过程','btn'+(!isGoal?' primary':''))}${href(matrixURL('goals'),'39 项绩效目标','btn'+(isGoal?' primary':''))}${href(groupUrl(isGoal?'domain':'process'),'逐张练习','minor')}${href('major/evidence','案例联训','minor')}</div>
    <div class="atMatrixPair"><div class="panel atMatrixLeft">${arrangement}<p class="pmHint">${isGoal?'先说判断标准，再想抽查哪份记录。':'竖向看过程组，横向看知识领域。每个格子可选，窄屏可左右滑动。'}</p></div>
    <section class="panel atMatFocus" id="atFocus"><small>${selected.code}　·　${p?p.area+'管理 / '+p.group+'过程组':esc(selected.label)}</small>
    <h2>${esc(selected.focus)}</h2>
    ${graphic(o,'atMini')}<div class="row between">${zoomBtn(o)}${href(play(o),I('circle-play',15)+' '+o.tag,'minor')}</div>
    <p>${esc(o.note)}</p>
    <details class="atLegend"><summary>项目情境 · ${esc(selected.name)}</summary><p>${esc(selected.prompt)}</p>
    ${href(target,'作答并查看分步分析','btn small')}</details>
    <div class="buttons">${href(path(o),o.tag+' 练习','btn small')}${href(target,'练这道案例','btn primary small')}</div>
    ${p?pmWeave.evidence(p.c)+href(path(p.table),'输入、工具与技术、输出 · '+p.table.tag,'pmPair'):''}
    ${pmBoard.evidence(selected)}${selected.course.map(u=>pmUnit(u,esc(u.code+'　'+u.title),'pmPair')).join('')}
    ${isGoal?'':href(path(get('t6-7')),'表 6-7 · 矩阵读法','pmPair')}
    <small>本组图表已通过 ${cover.filter(done).length} / ${cover.length}</small></section></div>`
 }
 const refPath=(s=null)=>base+'/standards'+(s?'/'+s.id:'');
 const studyNames=[['read','对照查找'],['id','遮住编号'],['use','遮住主题与用途']];
 function stdList(key){
  const s=cleanKey(state.atRefQuery),num=String(state.atRefGroup||'all'),mode=state.atRefMode||'read';
  const ls=standards.filter(r=>(num==='all'||r.group===+num)&&(!s||r.qry.includes(s)));
  if(!ls.length)return empty('没有匹配的标准。',`<button type="button" class="btn" data-act="atRefReset">重置</button>`);
  const item=r=>`<article id="atRef-${r.id}" class="atRefItem ${r.id===key?'atActive':''}">
    ${mode==='id'?`<details><summary>查看编号</summary><strong>${esc(r.ref)}</strong></details>`:'<strong>'+esc(r.ref)+'</strong>'}
    ${mode==='use'?'<details><summary>查看主题与用途</summary>':'<div>'}
    <b>${esc(r.name)}</b><p>${esc(r.why)}</p>${mode==='use'?'</details>':'</div>'}
    <div class="buttons">${href(pmPageIndex(r.p),'第 '+r.p+' 页','minor')}${r.source?href(path(r.source),r.source.tag,'minor'):''}</div></article>`;
  return `<p class="pmHint" role="status">匹配 ${ls.length} / 71 条</p>`+titles.map((t,i)=>{
   const rs=ls.filter(r=>r.group===i);if(!rs.length)return '';
   return `<div class="atRefGroup"><div class="row between"><h2>${t} · ${rs.length} 条</h2>${pmPDF(book,[[pdf.toc['std'+(i||1)]]],'纸质索引','minor')}</div>
    ${rs.map(item).join('')}</div>`
  }).join('')
 }
 actions.atRefReset=()=>{state.atRefGroup='all';state.atRefQuery='';state.atRefMode='read';state.atRefKey='';if(!params[2])render(false);else go(refPath())};
 function standardView(key=''){
  if(key!==state.atRefKey){
   const item=standards.find(s=>s.id===key);
   state.atRefKey=key;state.atRefQuery='';state.atRefGroup=/^g[0-4]$/.test(key)?key.slice(1):'all';if(item)state.atRefMode='read'
  }
  return head('standards','标准编号速查','第 719 至 729 页。按教材所列编号与分部归纳用途，主题采用短名。实际引用前请核对标准版本与有效性。',href(chap(24),'第 24 章图表','btn'))+
   `<section class="panel atFind"><div class="atFilters">${queryBox('atRefQuery','搜标准号、主题、用途或页码')}
    ${select('atRefGroup',[['all','全部标准'],...titles.map((t,i)=>[String(i),t])],state.atRefGroup||'all','标准分组')}
    ${select('atRefMode',studyNames,state.atRefMode||'read','查阅与默写模式')}<button class="minor" data-act="atRefReset">重置</button></div>
   <div id="atRefs">${stdList(key)}</div></section>`
 }
const seq=n=>Array.from({length:n},(_,i)=>i);
 const dec=art.dec,probDefault=art.prob.map(p=>Math.round(p*100));
 const methodSteps=[
  '每种进货量先挑最高利润，再在这些最高值里选大的。适合只比较上行空间的假设。',
  '先看各行最小利润，再选能把最低利润推得最高的方案。利润为负时也要比较符号。',
  '四种销量各按 25% 计。把一行利润相加后除以四，选择平均利润最高的方案。',
  '同列最高利润减去各格利润，得到悔值。每一行先选最大的悔值，再从中选小。',
  '逐行把收益乘以对应概率，求和后取最高期望。状态互斥且概率之和应为 100%。',
  '用期望利润减去 K 倍标准差。标准差是偏离期望的平方按概率加权后再开方。K 越大，对波动越在意。',
  '每一行的悔值乘以对应概率后求和，选择最小的一行。它等于完全信息价值。'
 ];
 function calcTable(title,cols,rows,classes=''){
  return `<div class="atTableWrap" tabindex="0" role="region" aria-label="${esc(title)}"><table class="atTable ${classes}"><caption>${esc(title)}</caption><thead><tr>${cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
 }
 const line=(name,items,active=false)=>`<tr class="${active?'atBest':''}"><th scope="row">${esc(name)}</th>${items.map(x=>'<td>'+esc(x)+'</td>').join('')}</tr>`;
 const mathLinks=(ids,current)=>`<div class="buttons">${ids.map(id=>href(path(get(id)),mark(id),'btn small'+(current===id?' primary':''))).join('')}</div>`;
 function decisionView(id){
  const m=/^[0-6]$/.test(id)?+id:4,vals=state.atValues||probDefault,mult=state.atRisk??1;
  return head('decision','七种准则怎样选进货量','第 635 至 638 页。每售出一件赚 5 元，每件滞销损失 5 元，进货不足时只卖现货。',pmPDF(book,[[pdf.toc.profit]],'打印推演'))+
   `<section class="panel atCalc" id="atDecision">
     <div class="row between"><h2>选择决策准则</h2><button class="minor" id="atDecReset">恢复教材参数</button></div>
     <div class="atMethods">${art.methods.map((t,j)=>href(base+'/decision/'+j,t,'btn small'+(m===j?' primary':''),m===j?'aria-current="true"':'')).join('')}</div>
     <p>${methodSteps[m]}</p><div class="atNumbers" ${m<4?'hidden':''}>${art.sell.map((v,i)=>`<label>需求 ${v} 件概率（%）<input type="number" min="0" max="100" step="any" id="atProb${i}" value="${esc(vals[i])}"></label>`).join('')}
     <label ${m!==5?'hidden':''}>风险系数 K<input id="atRisk" type="number" min="0" max="50" step="any" value="${esc(mult)}"></label></div>
     <div id="atDecResult" data-method="${m}">${decisionBody(m,vals,mult)}</div>
     <p class="pmHint">${m===5?'计算时保留中间精度，表内数值最多显示两位小数。教材对标准差先取整，会有尾差。':'题库采用教材参数。试算只影响此处的结果。'}</p>
     <div class="buttons">${href(path(get('t21-'+(19+m))),'做表 21-'+(19+m)+' 应用题','btn primary')}${href(play(get('t21-'+(19+m))),I('circle-play',15)+' 看本题图解','btn')}${href('major/lab','全部计算推演','minor')}</div>
   </section>`
 }
 function decisionBody(m,vals,mult){
  const error=t=>'<p role="alert" class="atError">'+esc(t)+'</p>';
  if(m>=4&&vals.some(s=>String(s).trim()===''||!Number.isFinite(+s)||+s<0||+s>100))return error('请填写四项 0 至 100 的概率。');
  const total=sum(vals.map(Number));
  if(m>=4&&Math.abs(total-100)>1e-7)return error('当前概率合计 '+dec(total,5)+'%，请调整到 100%。');
  if(m===5&&(String(mult).trim()===''||!Number.isFinite(+mult)||+mult<0||+mult>50))return error('试算范围为 0 至 50，请填写风险系数 K。');
  const p=m<4?art.prob:vals.map(v=>Number(v)/100),k=m===5?+mult:1;
  const r=art.score(m,p,k),label=['行最大','行最小','均值','最大悔值','期望','风险调整分','期望悔值'][m];
  const cols=['进货量',...art.sell.map(q=>'需求 '+q),...(m===5?['期望','标准差']:[]),label];
  const table=calcTable('单位为元 · '+(r.loss?'后悔矩阵':'利润矩阵'),cols,r.grid.map((a,i)=>line(art.sell[i]+' 件',[...a,...(m===5?[dec(r.worth[i]),dec(r.sd[i])]:[]),dec(r.stats[i])],r.win.includes(art.sell[i]))));
  const which=art.sell.indexOf(r.win[0]),row=r.grid[which],ex=m===2?'('+row.map(x=>x<0?'('+x+')':x).join('＋')+') ÷ 4':m>=4?row.map((v,i)=>(v<0?'('+v+')':v)+' × '+dec(p[i],6)).join(' ＋ '):row.join('、');
  const eq=m===5?'期望 '+dec(r.worth[which])+' 减 '+dec(k,5)+' 倍标准差 '+dec(r.sd[which])+'，约为 '+dec(r.best)+'。':m>=2&&m!==3?ex+' ≈ '+dec(r.best)+'。':ex+'，取本行'+(m===1?'最小':'最大')+'值。';
  const optimum=r.loss?'最小':'最大';
  return table+`<div class="atCallout" role="status"><h3>${r.win.length>1?'并列选择':'选择'}进货 ${r.win.join(' 或 ')} 件 · ${label}${optimum}为 ${dec(r.best)}</h3><p>以 ${r.win[0]} 件为例，${eq}</p>
    ${m>=4?`<p>完全知晓销量时，期望利润 ${dec(r.inside)} 元。只按期望利润选择时最多 ${dec(Math.max(...r.worth))} 元，两者相差 ${dec(r.evpi)} 元。</p>`:''}
   </div>`+(r.loss?calcTable('用于求悔值的原始利润',cols.slice(0,5),art.profit.map((a,i)=>line(art.sell[i]+' 件',a)).concat(line('列最大',art.bestCol))):'')
 }
 function bindDec(el){
  const dst=$('#atDecResult',el),nums=seq(4).map(i=>$('#atProb'+i,el)),risk=$('#atRisk',el);
  const update=()=>{
   state.atValues=nums.map(e=>e.value);state.atRisk=risk.value;
   dst.innerHTML=decisionBody(+dst.dataset.method,state.atValues,state.atRisk)
  };
  for(const n of [...nums,risk])n.oninput=update;
  $('#atDecReset').onclick=()=>{nums.forEach((n,j)=>n.value=probDefault[j]);risk.value=1;update()}
 }
 const moveName=([i,j])=>'A'+(i+1)+'B'+(j+1);
 function haulView(id){
  const n=/^[012]$/.test(id)?+id:0;
  return head('haul','调运方案逐格推演','第 619 至 621 页。三地合计供应 15 个单位，四地合计需要 15 个单位。先验算供需，再求更低费用。',pmPDF(book,[[pdf.toc.haul]],'打印推演'))+
  `<section class="panel atCalc" id="atHaul" data-step="${n}">
    <div class="atMethods">${['初始方案','第一次调整后','第二次调整后'].map((s,i)=>href(base+'/haul/'+i,s,'btn small'+(n===i?' primary':''),i===n?'aria-current="true"':'')).join('')}</div>
    <p>每格左侧是单位运价，右侧是本轮运量。点击格子可查费用、行列位势和检验数。行列位势从有运量的格子推出，先令 u1 为 0。</p>
    <div id="atHaulResult">${haulBody(n,art.loops[n]?.[0]||[0,1])}</div>
    <h3>按教材表号练习</h3>${mathLinks(seq(6).map(i=>'t21-'+(10+i)))}
  </section>`
 }
 function haulBody(n,pos){
  const t=art.tables[n],loop=art.loops[n],steps=loop?.map(moveName)||[],[a,b]=pos,cost=art.costs[a][b],qty=t.g[a][b],d=t.delta[a][b],l=moveName(pos);
  const grid=calcTable('单位运价 / 运量', ['产地','B1','B2','B3','B4','供应','费用','行位势'],t.g.map((row,i)=>`<tr><th scope="row">A${i+1}</th>${row.map((q,j)=>{
   const name=moveName([i,j]),index=steps.indexOf(name);
   return `<td><button type="button" data-haul="${i}${j}" aria-pressed="${i===a&&j===b}" aria-label="${name}，运价 ${art.costs[i][j]}，运量 ${q}">${index===-1?'':index%2?'－ ':'＋ '}${art.costs[i][j]} / ${q}</button></td>`
  }).join('')}<td>${t.counts[i]}</td><td>${t.fee[i]}</td><td>${t.u[i]}</td></tr>`).concat(line('需求',[...t.cols,15,t.total,''],true),line('列位势',[...t.v,'','',''])));
  const fee=t.g[a].map((q,j)=>q+'×'+art.costs[a][j]).join('＋');
  const detail=`<div class="atCallout" role="status"><h3>${l} · 费用 ${cost} × ${qty} ＝ ${cost*qty}</h3>
   <p>A${a+1} 行合计 ${fee} ＝ ${t.fee[a]}。当前总费用 ${t.fee.join('＋')} ＝ ${t.total}。</p>
   <p>教材检验数 u${a+1}＋v${b+1}－运价 ＝ ${t.u[a]}＋${t.v[b]}－${cost} ＝ ${d}。${qty?'该格已有运量，是用来确定位势的基格。':d>0?'正值表示可沿可行闭回路每单位节省 '+d+'。'+(d===Math.max(...t.delta.flat())?'本轮优先考虑此格。':'本轮还有更大的正值。'):d===0?'空格为零，需沿可行闭回路判断是否存在等价调整。':'本轮不宜从此格换入。'}</p></div>`;
  const deltas=calcTable('按 u＋v－c 求检验数',['产地','B1','B2','B3','B4'],t.delta.map((row,i)=>line('A'+(i+1),row.map((v,j)=>t.g[i][j]?'基格':v>0?'+'+v:v))));
  if(!loop)return grid+detail+deltas+`<div class="atCallout"><h3>所有空格均无正检验数</h3><p>每行与每列收发相等。供应量乘行位势合计 53，需求量乘列位势合计 15，给出下界 68。当前方案费用也是 68，已经达到下界，比初始方案少 11。</p></div>`;
  return grid+detail+deltas+`<h3>试调一个闭回路</h3><p>${steps.map((s,i)=>(i%2?'－':'＋')+s).join('　')}。减号格现有运量分别为 ${loop.filter((_,j)=>j%2).map(([a,b])=>t.g[a][b]).join('、')}。</p>
   <div class="row between"><label>调整量 <input id="atTheta" type="number" min="0" max="99" step="1" value="${t.theta}"></label>${href(base+'/haul/'+(n+1),'查看按上限调整的结果','btn small')}</div>
   <div id="atAfter" aria-live="polite">${afterMove(n,t.theta)}</div>`
 }
 function afterMove(n,num){
  const q=+num,t=art.tables[n],loop=art.loops[n];
  if(String(num).trim()===''||!Number.isInteger(q)||q<0||q>99)return '<p class="atError">请输入 0 至 99 之间的整数。</p>';
  if(q>t.theta){
   const cell=loop.find(([a,b],i)=>i%2&&t.g[a][b]===t.theta);
   return `<p class="atError">${moveName(cell)} 变为 ${t.theta-q}。运量不可为负，本轮最多调整 ${t.theta}。</p>`
  }
  const plan=art.transfer(t.g,loop,q),fees=plan.map((r,i)=>sum(r.map((qty,j)=>qty*art.costs[i][j]))),save=t.total-sum(fees);
  return `<p>调整后总费用为 ${fees.join('＋')}＝${sum(fees)}，节省 ${save}。${q===t.theta?'调整到上限，重新确定位势。':'仍有调整余量。'}</p>`+
  calcTable('试算运量',['产地','B1','B2','B3','B4','发出','费用'],plan.map((r,i)=>line('A'+(i+1),[...r,sum(r),fees[i]])).concat(line('实收',[...seq(4).map(j=>sum(plan.map(r=>r[j]))),15,sum(fees)],true)))
 }
 function bindHaul(el){
  const dst=$('#atHaulResult',el),n=+el.dataset.step;
  dst.onclick=e=>{
   const b=e.target.closest('[data-haul]');if(!b)return;
   const k=b.dataset.haul,old=$('#atTheta')?.value,scroll=$('.atTableWrap',dst).scrollLeft;
   dst.innerHTML=haulBody(n,k.split('').map(Number));
   $('.atTableWrap',dst).scrollLeft=scroll;
   if(old!=null){$('#atTheta').value=old;$('#atAfter').innerHTML=afterMove(n,old)}
   $('[data-haul="'+k+'"]',dst)?.focus({preventScroll:true})
  };
  dst.oninput=e=>{if(e.target.id==='atTheta')$('#atAfter',dst).innerHTML=afterMove(n,e.target.value)}
 }
const atTime=(f,t)=>f.rows.find(o=>o.t[5]>t+1e-8)||f.rows.at(-1);
 const clamp=(f,t)=>Math.max(0,Math.min(f.seconds,Number(t)||0));
 const voicePoint=(o,t)=>o.length?t-o.t[0]-.5:-1;
 const captionAt=(o,t)=>o.subs.find(([x,y])=>x<=t+1e-8&&y>t+1e-8)?.[2]||'';
 const chartFrame=(o,t,still=false)=>{
  const ratio=Math.max(0,t*12-o.ticks[0])/Math.max(1,o.ticks[1]-o.ticks[0]-1);
  return still?1:Math.min(40,Math.round(40*(.051+ratio/.82)))/40
 };
 function trackSrt(f){
  const format=sec=>{
   const ms=Math.round(sec*1000);
   return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+','+String(ms%1000).padStart(3,'0')
  };
  let i=0;
  return '\uFEFF'+f.rows.flatMap(o=>o.subs.map(([a,b,s])=>[String(++i),format(o.t[0]+.5+a)+' --> '+format(o.t[0]+.5+b),s,''].join('\n'))).join('\n')+'\n'
 }
 const playerSub=(o,j,t)=>{
  if(j===0){
   const s=captionAt(o,voicePoint(o,t));
   return s||(!o.length?'静音图解　·　观察各标记的含义':'')
  }
  return j===3?'答案要点　'+o.key:footers[j]
 };
 function playerText(o,j){
  if(j===2)return promptBox(o);
  return `<p class="atBoardText">${j===3?shade(o.answer):esc(j===1?o.note:o.trap)}</p>`
 }
 const rowTools=o=>`<div class="buttons">${href(path(o,'c'+o.n),'单独练习','btn small')}${pageLink(o)}${pmUnit(o.u,'小节讲义','minor')}${pdfLink([o],'解析',true,'minor')}</div>`;
 function watchView(f,start,where){
  const j=sk.includes(where)?sk.indexOf(where):0,s=start?start.t[j]:clamp(f,db.pmAAt[f.n]),o=atTime(f,s);
  const mp4=offlineFile(f.n,'mp4'),reading=phases(o,s),story=esc(o.title);
  return `<div class="row between pmBack">${crumb(chap(f.n),f.caption+' · 图表精讲')}${params?.[0]==='reel'?'':pmReel.original(f.file,s)}${choice('atFilmChoice',chLabels,f.n,'切换图表课章节')}</div>
  <div id="atPlayer" class="atWatchLayout" data-film="${f.n}" data-t="${s}">
   <div class="stack"><section class="panel atCinema" id="atStage">
    <audio preload="metadata" src="${f.file}.m4a" id="atTrack" aria-label="普通话合成提示" hidden></audio>
    <div class="atScreen" tabindex="0" role="group" aria-label="图表课，空格键播放或暂停，左右方向键前后 5 秒">
     <div class="atShowTitle"><h1 id="atPlaying">${story}</h1><span id="atPos">${o.i+1} / ${f.rows.length}</span></div>
     <div id="atBoard" class="atBoard">${reading?playerText(o,reading):art.svg(o.k,o.mode,o.nodes,1,'night',o.title)}</div>
     <div class="atCaptions"><span id="atSubtitle">${esc(playerSub(o,reading,s))}</span><small id="atCountDown"></small></div>
     <div class="atFrameBar"><i id="atLocal"></i></div>
     <div class="atMarkers">${stages.map((t,i)=>`<button type="button" data-phase="${i}" aria-pressed="${reading===i}">${t}</button>`).join('')}</div>
    </div>
    <div class="atTransport">
     <div class="atTimeline"><output id="atNow">${fmt(s)}</output><input type="range" id="atSeek" min="0" max="${f.seconds}" step="0.001" value="${s}" aria-label="章节播放位置"><span>${time(f.seconds)}</span></div>
     <div class="atBar row between">
      <div class="buttons"><button type="button" id="atPrev" class="minor" aria-label="上一张图表">上张</button>
       <button type="button" class="btn primary" id="atPlay">${I('play',17)} 播放</button>
       <button type="button" id="atNextFig" class="minor" aria-label="下一张图表">下张</button>
       <button type="button" id="atAgain" class="minor">${I('rotate-ccw',15)} 重看</button>
      </div>
      <div class="buttons">${choice('atSpeed',pmSpeeds.map(v=>[String(v),v+'×']),db.pmAPace||1,'播放速度')}
       <button id="atExpand" class="iconBtn" title="全屏" aria-label="全屏">${I('maximize',17)}</button></div>
     </div>
     <div class="atPref"><label><input id="atWait" type="checkbox" ${db.pmAPause!==false?'checked':''}>答案前暂停</label>
      <label><input id="atMute" type="checkbox" ${db.pmAMute?'checked':''}>静音</label>
      <label><input id="atRepeat" type="checkbox" ${db.pmARepeat?'checked':''}>单张循环</label>
      <label><input id="atStill" type="checkbox">直接显示全图</label></div>
     <div id="atAlert" role="status"></div>
    </div></section>
    <section class="panel pmData atCompanion">
     <div class="row between"><h2>随堂作答</h2><div id="atRows"></div></div>
     <div id="atNowPrompt"></div>
     <label class="atDraft">我的草稿<textarea rows="3" maxlength="5000" id="atFast" placeholder="写下自己的判断。草稿与单题练习共用。"></textarea></label>
     <div id="atFilmFeedback"></div>
     <div id="atResources">${rowTools(o)}</div>
     <details id="atTranscript"><summary>普通话字幕与分段文字</summary><div id="atWords"></div></details>
    </section>
    <section class="panel pmData"><h2>配套资料</h2>
     <p>${f.rows.length} 张 · 全长 ${time(f.seconds)}，其中普通话合成提示 ${time(f.voice)}。其余为读图、讲解板书和自测时间。${f.rows.some(o=>!o.length)?'本章有 '+f.rows.filter(o=>!o.length).length+' 张静音图解。':''}</p>
     <div class="buttons"><button class="minor" id="atScript">${I('download',16)} 视频字幕 SRT</button><button class="minor" id="atFilmMd">本章 Markdown</button>${pdfLink(f.rows,'讲义',true,'minor')}
     ${mp4?`<a href="${mp4}" class="minor" target="_blank" rel="noopener">本章 MP4</a>`:''}</div>
    </section>
   </div>
   <aside class="panel pmData atPlaylist"><div class="row between"><h2>分段目录</h2><button type="button" id="atLocate" class="minor">定位当前</button></div>
    <div class="atPlaylistBody">${f.rows.map((r,i)=>`<button type="button" data-at-track="${i}" aria-current="${r===o?'true':'false'}"><small>${fmt(r.t[0])}</small><span>${detail(r)}<small>第 ${r.pg} 页　·　${r.length?'普通话提示':'静音图解'}</small></span></button>`).join('')}</div></aside>
  </div>`
 }
 function bindPlayer(root){
  const integrated=!!root.closest('.rvNative');
  const f=film(+root.dataset.film),target=db;
  const find=s=>$(s,root),audio=find('#atTrack'),playButton=find('#atPlay'),now=find('#atNow'),seek=find('#atSeek');
  const board=find('#atBoard'),cap=find('#atSubtitle'),clock=find('#atCountDown'),bar=find('#atLocal'),notice=find('#atAlert'),draft=find('#atFast'),review=find('#atFilmFeedback');
  const always=find('#atStill'),test=find('#atWait'),loop=find('#atRepeat'),mute=find('#atMute'),gate=find('#atSpeed');
  const display=find('#atStage'),screen=find('.atScreen'),expand=find('#atExpand'),focus=find('#atPlaying'),prev=find('#atPrev'),next=find('#atNextFig'),pos=find('#atPos');
  const markers=$$('[data-phase]',root),rows=$$('[data-at-track]',root),menu=find('.atPlaylistBody');
  let t=clamp(f,+root.dataset.t),interval=+gate.value||1,lastSave=t,lastClock=0,raf=0,stopped=false,playing=false;
  let section=-1,slide=-1,lastArt=-1,lastSub='',held=false,live=null,token=0,stall=0,stamp=-1;
  let forceMute=false,note='',reason='',resumed=false,fresh=true,activated=false;
  const here=()=>!stopped&&root.isConnected,point=()=>atTime(f,t),velocity=()=>interval;
  const text=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  const queueMsg=()=>{text(notice,[reason,note].filter(Boolean).join('　'));notice.hidden=!notice.textContent};
  const syncNotice=()=>{
   if(t>=f.seconds)reason='本章已播完。可重播或切换章节。';
   else if(held)reason='已停在答案前，写完后点「看答案」。';
   else if(!playing&&fresh)reason='点击播放。看图有语音提示，读法和作答请看板书。';
   else reason='';
   queueMsg()
  };
  function persist(force=false){
   if(integrated)return;
   if(stopped||target!==db||(!resumed&&!playing))return;
   if(!force&&Math.abs(t-lastSave)<3)return;
   if(t>=f.seconds-.001)delete target.pmAAt[f.n];else target.pmAAt[f.n]=t;
   target.pmAWatch=f.n;lastSave=t;root.dataset.t=String(t);save()
  }
  function closeVoice(){
   token++;live=null;stall=0;
   if(audio){audio.muted=true;try{audio.pause()}catch{}}
  }
  function decline(which){
   if(!here()||which!==token)return;
   closeVoice();forceMute=true;mute.checked=true;
   note='语音暂不可用，字幕和动画可继续。取消静音可重试。';queueMsg();lastClock=performance.now()
  }
  function activate(){
   if(activated||mute.checked||!audio)return;
   activated=true;
   // 首次点击时激活当前音轨，随后按字幕时间点定位。
   try{audio.muted=true;const p=audio.play();audio.pause();p?.catch?.(()=>{})}catch{}
  }
  function openVoice(o,from){
   if(forceMute||mute.checked||!o.length||from>=o.length-.0001||live?.id===o.k||!playing||!here())return;
   activated=true;
   closeVoice();
   const which=token;
   // 当前章只加载一条声音，遇到练习和下一张时显式截断，不让相邻语句串读。
   const start=Math.max(0,Math.min(o.length,from)),x=o.v+start;
   live={id:o.k,row:o,start:x,at:start,from:t,seeking:true};
   stamp=performance.now();stall=stamp;
   const setPos=()=>{
    if(!here()||which!==token)return;
    try{audio.currentTime=x;audio.playbackRate=interval;live.seeking=false;audio.muted=audio.seeking}
    catch{decline(which)}
   };
   audio.onloadedmetadata=null;audio.onseeked=null;
   audio.onseeked=()=>{
    if(!here()||which!==token||!live||live.ended)return;
    if(audio.currentTime>=o.v-.035&&audio.currentTime<o.v+o.length+.01)audio.muted=false
   };
   audio.onerror=()=>decline(which);
   try{
    audio.muted=true;
    if(audio.readyState>=1)setPos();else audio.onloadedmetadata=setPos;
    if(!live)return;
    const promise=audio.play();if(promise?.catch)promise.catch(()=>decline(which))
   }catch{decline(which)}
  }
  function checkSound(){
   if(!here()||!playing||!live||live.seeking||audio.seeking)return;
   const o=live.row;
   if(!live.ended&&audio.currentTime>=o.v+o.length+.008){live.ended=true;audio.muted=true;audio.pause()}
  }
  audio.ontimeupdate=checkSound;
  function updateControls(){
   playButton.innerHTML=I(playing?'pause':'play',16)+' '+(playing?'暂停':held?'看答案':t>=f.seconds?'重新播放':'播放');
   playButton.setAttribute('aria-label',playButton.textContent.trim());
   syncNotice()
  }
  function closePlayer(){
   if(stopped)return;
   persist(true);playing=false;stopped=true;cancelAnimationFrame(raf);closeVoice();
   audio.onerror=audio.ontimeupdate=audio.onloadedmetadata=audio.onseeked=null;
   document.removeEventListener('visibilitychange',visibility);
   document.removeEventListener('fullscreenchange',fullscreen);
   display.classList.remove('atMax');document.body.classList.remove('atMaxOpen')
  }
  function locate(o){
   const b=rows[o.i];
   if(!b||!menu.clientHeight)return;
   let rect=b.getBoundingClientRect(),r=menu.getBoundingClientRect();
   if(rect.top<r.top||rect.bottom>r.bottom)menu.scrollTop+=rect.top-r.top-(menu.clientHeight-rect.height)/2
  }
  function companion(o){
   find('#atRows').innerHTML=zoomBtn(o)+heart(o.id);
   find('#atNowPrompt').innerHTML=promptBox(o,true);
   find('#atResources').innerHTML=rowTools(o);
   find('#atWords').innerHTML=(o.text?o.subs.map(([a,b,s])=>`<button type="button" class="atJump" data-at-second="${o.t[0]+.5+a}"><small>${fmt(o.t[0]+.5+a)}</small>${esc(s)}</button>`).join(''):'<p>本张采用静音图解。</p>')+
    [o.note,(o.hint?o.hint+' ':'')+o.prompt,o.ans,o.trap].map((s,i)=>`<button type="button" class="atJump" data-at-second="${o.t[i+1]}"><small>${stages[i+1]} · ${fmt(o.t[i+1])}</small>${esc(s)}</button>`).join('');
   find('#atTranscript').open=false;draft.dataset.id=o.id;draft.dataset.store='drafts';
   draft.value=target.drafts[o.id]||'';draft.readOnly=false;review.innerHTML=''
  }
  function feedback(o,j){
   if(j<3){review.innerHTML='';return}
   if(draft.readOnly&&target.reviews[o.id]){review.innerHTML='<p role="status">'+status(o)+'　·　'+target.reviews[o.id].next+' 复习</p>';return}
   if(!review.hasChildNodes())review.innerHTML=`<div class="atFilmSolution"><p>${shade(o.answer)}</p><div class="atTrap"><b>易错点</b>${esc(o.trap)}</div>${grading()}</div>`;
   for(const b of $$('[data-at-score]',review))b.onclick=()=>{
    if(o!==point())return;
    const next=grade(o,b.dataset.atScore==='1',draft.value);
    draft.readOnly=true;review.innerHTML='<p role="status">'+status(o)+'　·　'+next+' 复习</p>'
   }
  }
  function paint(force=false){
   const o=point(),j=phases(o,t),changed=section!==o.i,newBoard=force||changed||slide!==j;
   if(changed){
    if(section>=0)rows[section].setAttribute('aria-current','false');
    rows[o.i].setAttribute('aria-current','true');
    text(focus,o.title);text(pos,(o.i+1)+' / '+f.rows.length);
    prev.disabled=!o.i;next.disabled=o.i===f.rows.length-1;
    companion(o);locate(o);section=o.i
   }
   if(newBoard){
    slide=j;lastArt=-1;board.classList.toggle('atGraph',j===0);
    if(j)board.innerHTML=playerText(o,j);
    board.scrollLeft=0;board.scrollTop=0;
    markers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
    feedback(o,j)
   }
   if(!j){
    const p=chartFrame(o,t,always.checked);
    if(p!==lastArt){board.innerHTML=art.svg(o.k,o.mode,o.nodes,p,'night',o.title);lastArt=p}
   }
   const s=playerSub(o,j,t);
   if(s!==lastSub||newBoard){text(cap,s);lastSub=s}
   text(clock,j===2?(held?'待核对':Math.max(1,Math.ceil(o.t[3]-t))+' 秒'):'');
   bar.style.width=Math.min(100,100*(t-o.t[j])/(o.t[j+1]-o.t[j]))+'%';
   text(now,fmt(t));seek.value=String(t);seek.setAttribute('aria-valuetext',fmt(t)+' / '+time(f.seconds)+'　'+o.tag+' '+desc(j));
   root.dataset.t=String(t);root.dataset.key=o.k;root.dataset.phase=String(j);if(integrated)root.rvNotify?.(t,playing)
  }
  function pause(){
   playing=false;cancelAnimationFrame(raf);closeVoice();paint();persist(true);updateControls()
  }
  function frame(ts){
   if(!here()||!playing)return;
   const o=point(),delta=Math.max(0,Math.min(.22,(ts-lastClock)/1000))*velocity();
   lastClock=ts;
   let x=t+delta,from=voicePoint(o,t);
   if(!mute.checked&&o.length&&from<o.length-.0001&&voicePoint(o,x)>=0){
    if(!live)openVoice(o,from);
    if(live){
     const current=audio.currentTime-o.v;
     if(!live.ended&&(live.seeking||audio.seeking||current<live.at-.12)){
      x=t
     }else if(live.ended||current>=o.length-.004||audio.ended){
      x=o.t[0]+.5+o.length;closeVoice()
     }else{
      if(current>live.at+.001){live.at=current;stall=ts}
      if(audio.muted&&current>=-.014)audio.muted=false;
      x=Math.max(t,o.t[0]+.5+Math.max(0,current))
     }
     if(live&&ts-stall>4500)decline(token)
    }
   }else if(live)closeVoice();
   if(integrated&&root.rvIntercept?.(x,t))return;
   if(test.checked&&t<o.t[3]&&x>=o.t[3]){
    t=o.t[3]-.035;held=true;pause();return
   }
   if(x>=o.t[5]&&loop.checked){t=o.t[0];closeVoice()}
   else t=clamp(f,x);
   if(t>=f.seconds){pause();return}
   paint();persist();raf=requestAnimationFrame(frame)
  }
  function startPlayer(){
   if(playing||!here())return;
   if(held){t=point().t[3];held=false}
   if(t>=f.seconds)t=0;
   fresh=false;playing=true;resumed=true;
   lastClock=performance.now();paint();updateControls();persist(true);
   const o=point(),v=voicePoint(o,t);
   if(v>=0&&v<o.length)openVoice(o,v);
   if(!mute.checked&&!live){audio.preload='auto';activate()}
   cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
  }
  function jump(x,keep=playing){
   if(!here())return;
   cancelAnimationFrame(raf);playing=false;closeVoice();
   t=clamp(f,x);held=false;resumed=true;fresh=false;lastClock=performance.now();
   paint(true);updateControls();persist(true);
   if(keep&&t<f.seconds)startPlayer()
  }
  function toggle(){if(playing)pause();else startPlayer()}
  function visibility(){if(document.hidden&&playing)pause()}
  function fullscreen(){
   const max=document.fullscreenElement===display||display.classList.contains('atMax');
   expand.title=max?'退出全屏':'全屏';expand.setAttribute('aria-label',expand.title)
  }
  expand.onclick=async()=>{
   if(document.fullscreenElement===display){await document.exitFullscreen?.();return}
   if(display.requestFullscreen&&!display.classList.contains('atMax')){
    try{await display.requestFullscreen();return}catch{}
   }
   const max=display.classList.toggle('atMax');document.body.classList.toggle('atMaxOpen',max);fullscreen()
  };
  display.onkeydown=e=>{
   if(e.key==='Escape'&&display.classList.contains('atMax')){expand.click();return}
   if(e.target!==screen||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.code==='Space'||e.key===' '){e.preventDefault();toggle()}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(t+(e.key==='ArrowLeft'?-5:5))}
  };
  screen.onclick=e=>{if(!e.target.closest('button,a,input')&&!window.getSelection?.()?.toString())toggle()};
  always.checked=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
  always.onchange=()=>paint(true);
  playButton.onclick=toggle;
  next.onclick=()=>{const r=f.rows[section+1];if(r)jump(r.t[0])};
  prev.onclick=()=>{const r=f.rows[section-1];if(r)jump(r.t[0])};
  find('#atAgain').onclick=()=>jump(point().t[0],true);
  find('#atLocate').onclick=()=>locate(point());
  $('#atFilmChoice').onchange=e=>go(resume(film(+e.target.value)));
  for(const b of rows)b.onclick=()=>jump(f.rows[+b.dataset.atTrack].t[0]);
  for(const b of markers)b.onclick=()=>jump(point().t[+b.dataset.phase]);
  find('#atWords').onclick=e=>{const x=e.target.closest('[data-at-second]');if(x)jump(+x.dataset.atSecond)};
  let keep=false;
  seek.oninput=()=>{keep=keep||playing;jump(+seek.value,false)};
  seek.onchange=()=>{jump(+seek.value,keep);keep=false};
  gate.onchange=()=>{interval=+gate.value;target.pmAPace=interval;save();try{audio.playbackRate=interval}catch{}};
  mute.onchange=()=>{target.pmAMute=mute.checked;note='';forceMute=false;closeVoice();save();syncNotice();if(playing&&!mute.checked){const o=point(),v=voicePoint(o,t);if(v>=0&&v<o.length)openVoice(o,v);else activate()}};
  test.onchange=()=>{target.pmAPause=test.checked;if(!test.checked&&held){held=false;updateControls()}save()};
  loop.onchange=()=>{target.pmARepeat=loop.checked;save()};
  find('#atScript').onclick=()=>download('图表精讲-'+f.n+'.srt',trackSrt(f),'application/x-subrip;charset=UTF-8');
  find('#atFilmMd').onclick=()=>download('图表精讲-'+f.n+'.md',markdown(f.rows),'text/markdown;charset=utf-8');
  draft.onfocus=()=>{if(playing)pause()};
  document.addEventListener('visibilitychange',visibility);document.addEventListener('fullscreenchange',fullscreen);
  cleanups.push(closePlayer);
  if(integrated)root.rvTransport={time:()=>t,running:()=>playing,seek:jump,play:startPlayer,pause};
  if(t>=f.seconds)t=0;
  held=!!(test.checked&&Math.abs(point().t[3]-t-.035)<.00001);
  paint(true);updateControls()
 }
function forUnit(u){
  const a=list(u);
  if(!a.length)return '';
  const block=o=>href(path(o),closeLabel(o),'pmPair');
  return a.length===1?block(a[0]):`<details class="wkConnect"><summary>图表精讲 · ${a.length} 张</summary>${a.map(block).join('')}</details>`
 }
 function chapter(n,cls='pmPair'){const f=film(n);return f?href(chap(n),'图表精讲 · '+f.rows.length+' 张',cls):''}
 function syllabus(x){
  const a=byScope.get(x.scope);if(!a?.length)return '';
  return href(a.length===1?path(a[0]):groupUrl('s'+pmDash(x.scope)),`<span>${I('table-2',16)} 图表精讲 · ${a.length} 张</span><small>已通过 ${a.filter(done).length} / ${a.length}</small>`,'pmPair mgScope')
 }
 function page(n){
  const a=onPage(n);
  return !a.length?'':`<section class="panel pmData"><div class="row between"><h2>本页图表</h2>${href(chap(a[0].n),'本章全部图表','minor')}</div>
   ${a.map(o=>`<div class="atPageRow">${href(path(o),partLabel(o,n)+'　'+esc(o.name),'link')}<div class="buttons">${href(play(o),I('circle-play',15)+' '+fmt(o.t[0]),'minor')}${pdfLink([o],'解析',true,'minor')}</div></div>`).join('')}</section>`
 }
 function evidence(c,cls='pmPair'){
  const p=c.goal?goals.find(g=>g.f.rows.includes(c)):process.find(p=>p.c===c);
  if(!p)return '';
  return href(path(p.o),'图表精讲 · '+p.o.tag,cls)+href(matrixURL(c.code),c.goal?'绩效目标速查':'过程矩阵定位',cls)
 }
 function daily(n,d){
  const a=day(n,d);if(!a.length)return '';
  return href(groupUrl('d'+n+'_'+d.day),`<span>${I('table-2',16)} 加练　图表精讲 · ${a.length} 张</span><small>通过 ${a.filter(done).length} / ${a.length}</small>`,'pmPair')
 }
 function dailyMD(n,d){
  const a=day(n,d),k='d'+n+'_'+d.day;
  return a.length?'\n- 图表精讲　['+a.length+' 道读图题]('+pmPublic+groupUrl(k)+')　[题纸]('+pmPublic+paperPath(k)+')　[逐图解析]('+pmPublic+paperPath(k,true)+')':''
 }
 function include(add){
  for(const [part,label] of panels)add('pm',base+(part?'/'+part:''),'高项专题','图表精讲 · '+label,'教材图表 图号 表号 217 幅图 122 张表');
  for(const o of all)add('pm',path(o),'图表精讲',o.title,[o.tag.replace(' ',''),o.code,PM.titles[o.n],o.u.caption,o.pg,o.nodes,o.note,o.hint,o.prompt,o.ans,o.trap,o.text,local.data.pm?.notes?.[o.id]].join(' '));
  for(const r of standards)add('pm',refPath(r),'标准速查',r.ref+'　'+r.name,[r.p,r.ref.replace(' ',''),titles[r.group],r.why].join(' '))
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  if(lookup.has(data.pmALast))d.pmALast=data.pmALast;
  if(pmSpeeds.includes(data.pmAPace))d.pmAPace=data.pmAPace;
  d.pmAMute=data.pmAMute===true;d.pmAPause=data.pmAPause!==false;d.pmARepeat=data.pmARepeat===true;
  for(const f of films){
   const v=data.pmAAt?.[f.n];
   if(Number.isFinite(v)&&v>=0&&v<f.seconds)d.pmAAt[f.n]=v;
   if(data.pmAWatch===f.n)d.pmAWatch=f.n
  }
 }
 function search(k){
  if(k==='atSearch'&&$('#atCatalog')){$('#atCatalog').innerHTML=catalog();return true}
  if(k==='atRefQuery'&&$('#atRefs')){$('#atRefs').innerHTML=stdList(state.atRefKey);return true}
  return false
 }
 function view(p,x,y){
  if(p==='set'&&collection(x))return groupView(collection(x));
  if(p==='chapter'&&film(+x))return groupView(collection('c'+(+x)));
  if(p==='paper')return paper(x,y);
  if(p==='matrix')return matrix(x);
  if(p==='standards')return standardView(x);
  if(p==='decision')return decisionView(x);
  if(p==='haul')return haulView(x);
  if(p==='report')return report();
  if(p==='watch'){
   const o=get(x),f=film(o?.n||+x);
   if(f)return watchView(f,o,y)
  }
  return get(p)?exercise(get(p),x):home()
 }
 function bind(){
  if($('#atSwap'))$('#atSwap').onchange=e=>go(chap(+e.target.value));
  if($('#atExercise'))bindTest($('#atExercise'));
  if($('#atPaper'))bindPaper($('#atPaper'));
  if($('#atPlayer'))bindPlayer($('#atPlayer'));
  if($('#atDecision'))bindDec($('#atDecision'));
  if($('#atHaul'))bindHaul($('#atHaul'));
  if($('#atRefs'))$('.atActive')?.scrollIntoView({block:'center'});
  if($('#atFocus')&&params[2]&&window.matchMedia?.('(max-width: 850px)').matches)$('#atFocus').scrollIntoView({block:'start'});
  const active=$('.atTabs a.active');if(active){const menu=active.closest('nav');menu.scrollLeft=Math.max(0,active.offsetLeft-menu.offsetLeft-20)}
 }
 return {base,book,all,films,get,film,byKey,lookup,byPage,byCode,byScope,totalTime,voiceTime,voiceCount,process,goals,standards,
  phases,chartFrame,trackSrt,captionAt,voicePoint,atTime,play,path,resume,chap,collection,groupUrl,paperPath,matrixURL,refPath,stageKeys:sk,
  day,daily,dailyMD,grade,counts,filtered,markdown,related,include,recover,search,view,bind,chapter,syllabus,page,forUnit,evidence,list,
  decisionBody,afterMove,dayArt,summary,art}
})();
