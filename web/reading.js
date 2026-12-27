'use strict';
/* 高项专业英语。两路进入同一份练习，短文选择与自评词卡分开计分。 */
const pmEnglishLab=(()=>{
 const base='major/deep/terms',art=readingArt,films=pmReadingData.map(art.toMovie),lookup=new Map(),atPage=new Map(),scope=new Map(),byTerm=new Map();
 const allQ=[],allW=[],no=n=>films[n-1],film=id=>films.find(f=>f.p.id===id),num=f=>f.p.num;
 const procPath=f=>base+'/'+num(f),viewPath=(f,k='')=>procPath(f)+'/v'+k,study=(f,page)=>procPath(f)+'/'+page;
 const keyOf=o=>(o.w?'w':'q')+(o.j+1),pass=o=>study(o.f,keyOf(o)),path=(o,from='')=>o.w?pass(o):study(o.f,(from==='mistakes'||db.results[o.id]?.miss?'q':'a')+(o.j+1));
 const titleOf=f=>f.p.section+'　'+f.p.name,anchor=(f,i=f.p.ref)=>pmJourney.book(num(f)).byKey.get('p'+i);
 const letter=art.letter,l=(...r)=>r.filter(Boolean).join(''),norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{Number}]+/gu,'');
 const add=(map,k,item)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(item)};
 for(const f of films){
  const {p}=f;
  f.qs=p.qs.map((q,j)=>{
   const o={englishLab:true,id:'pmg-'+p.num+'-q'+(j+1),kind:'英语精读',title:p.title+' · 第 '+(j+1)+' 题',f,j,q,prompt:q[0],options:q[1],correct:q[2],answer:q[5]};
   allQ.push(o);lookup.set(o.id,o);return o
  });
  f.ws=p.words.map((w,j)=>{
   const u=anchor(f,w[0]),o={englishLab:true,id:'pmg-'+p.num+'-w'+(j+1),kind:'双语词卡',title:w[2]+' · '+w[3],f,j,w,u,prompt:w[5]};
   lookup.set(o.id,o);allW.push(o);add(atPage,u,o);add(scope,u.u.scope,o);add(byTerm,w[2].toLowerCase(),o);return o
  });
  f.track=new Map(f.scenes.map(o=>[o.key,o]))
 }
 const history=o=>db.pmGA?.[o.id],last=o=>history(o)?.at(-1),attempt=o=>!!db.results[o.id]?.attempts,miss=o=>!!db.results[o.id]?.miss;
 const full=f=>f.qs.every(attempt),right=o=>attempt(o)&&!miss(o),known=o=>db.pmGCards[o.id]?.ok===true,rating=o=>db.pmGCards[o.id],when=o=>rating(o)?.next||'';
 const due=o=>!!rating(o)&&when(o)<=dateKey(),queue=(rows=allW)=>[...rows.filter(due).sort((a,b)=>when(a).localeCompare(when(b))||Number(known(a))-Number(known(b))),...rows.filter(w=>!rating(w))];
 const batch=f=>queue(f?.ws?.length?f.ws:allW).slice(0,10),reviewKey=f=>f?study(f,'deck'):base+'/deck';
 const cousins=o=>byTerm.get(o.w[2].toLowerCase()).filter(t=>t!==o);
 const courseOf=o=>o.u||anchor(o.f),courses=o=>Array.from(new Set([courseOf(o).u,pmFind(o.w?'26.1':'26.2')])).filter(u=>u?.code&&u.caption);
 function assess(o,k){
  if(!Number.isInteger(k)||k<0||k>3)return;
  const ok=k===o.correct;
  const log=db.pmGA[o.id]??=[];log.push(k);if(log.length>8)log.shift();
  rememberResult(o.id,ok,o.title+' · 选 '+letter(k)+'，答案 '+letter(o.correct));
  tick('quiz',o.id)
 }
 function grade(o,ok){
  const prev=rating(o),today=dateKey(),step=ok?Math.min(5,prev?.ok&&prev.date===today?prev.level:1+(prev?.level||0)):0;
  db.pmGCards[o.id]={date:today,next:dateKey([0,1,3,7,14,30][step]),level:step,ok};
  tick('recall',o.id)
 }
 function recover(d,data,set){
  d.pmGA={};d.pmGCards={};d.pmGAt={};d.pmGRun={};
  const isDay=k=>typeof k==='string'&&/^20\d\d-\d\d-\d\d$/.test(k)&&Number.isFinite(Date.parse(k))&&new Date(k).toISOString().slice(0,10)===k;
  const pick=x=>Number.isInteger(x)&&x>=0&&x<4;
  for(const o of lookup.values()){
   set.add(o.id);
   if(o.q){
    const a=data.pmGA?.[o.id];
    if(Array.isArray(a)&&a.length&&a.every(pick))d.pmGA[o.id]=a.slice(-8)
   }else{
    const v=data.pmGCards?.[o.id];
    if(v&&isDay(v.date)&&isDay(v.next)&&v.next>=v.date&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5&&v.ok===(v.level>0))d.pmGCards[o.id]={date:v.date,next:v.next,level:v.level,ok:v.ok}
   }
  }
  for(const f of films){
   const id=f.p.id,t=data.pmGAt?.[id],r=data.pmGRun?.[id];
   if(Number.isFinite(t)&&t>=0&&t<f.seconds)d.pmGAt[id]=t;
   if(Array.isArray(r)&&r.length===3&&r.every(x=>x===-1||pick(x)))d.pmGRun[id]=r.slice()
  }
  d.pmGMode=['full','practice','explain'].includes(data.pmGMode)?data.pmGMode:'practice';
  d.pmGWatch=film(data.pmGWatch)?.p.id||'';
  d.pmGPace=pmSpeeds.includes(data.pmGPace)?data.pmGPace:1;
  for(const k of ['pmGNoSub','pmGMute','pmGAuto'])d[k]=data[k]===true
 }
 function validRoute(x,y){
  if(isPlan(x))return !y;
  if(!x||['deck','miss','pairs','vocab'].includes(x))return !y;
  if(!/^[1-9]\d?$/.test(x))return false;
  const f=no(+x);if(!f)return false;
  if(!y||['test','key','deck','sheet','mark','v'].includes(y))return true;
  if(y[0]==='v')return f.track.has(y.slice(1));
  return /^(?:[qa][1-3]|w[1-9]\d?)$/.test(y)&&f.track.has(y)
 }
 const link=(url,txt,cls='minor')=>href(url,txt,cls),btn=(what,txt,cls='btn small',attrs='')=>`<button type="button" class="${cls}" data-gx="${what}" ${attrs}>${txt}</button>`;
 const small=(s,c='')=>`<small class="${c}">${s}</small>`;
 const selector=(id,opts,val,label)=>`<label class="select"><select aria-label="${esc(label)}" id="${id}">${opts.map(([k,s])=>`<option value="${esc(k)}"${String(k)===String(val)?' selected':''}>${esc(s)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const selectProc=(id,color,label,cur)=>selector(id,films.map(f=>[f.p.id,titleOf(f)]),cur.p.id,label);
 const mdBtn=(id,t)=>btn('md',t,'minor','data-g-id="'+id+'"');
 const via=(o,text='')=>link(pmJourney.point(o),text||(o.row?.p?'第 '+o.row.p+' 页图解':'大纲 '+o.u.code+' 图解'));
 const filmBtn=(f,k='',cls='btn small',txt='')=>link(viewPath(f,k),I('play',15)+' '+(txt||(k?'看图解':db.pmGAt[f.p.id]?'续播 '+pmClock(db.pmGAt[f.p.id]):'视频 '+pmClock(f.seconds))),cls);
 const chapterLink=(n,cls='btn small')=>no(n)?link(procPath(no(n)),'英语精读 · '+no(n).ws.length+' 词卡',cls):'';
 const scopeLink=(x,cls='pmPair')=>{
  const rows=scope.get(x.scope)||[];
  if(x.chapter===26)return link(x.scope==='26.1'?base+'/vocab':base,x.scope==='26.1'?'按章查 372 张双语词卡':'26 篇英语阅读与视频',cls);
  return rows.length?link(pass(rows[0]),'双语词卡 · '+rows.slice(0,3).map(o=>esc(o.w[2])).join(' / ')+(rows.length>3?' 等 '+rows.length+' 张':''),cls):''
 };
 const tags=o=>(atPage.get(o)||[]).map(x=>x.w.slice(2,5).join(' ')).join(' ');
 const related=o=>{
  const a=atPage.get(o)||[];return a.length?link(pass(a[0]),'双语词卡 · '+a.slice(0,3).map(z=>esc(z.w[2])).join(' / ')+(a.length>3?' 等 '+a.length+' 张':'')):''
 };
 const tocLink=()=>link(base,'精读目录','btn small');
 function banner(){
  const x=allQ.filter(miss).length;
  return `<section class="panel jnCompact gxMini"><div>${I('languages',17)}<b>专业英语精读</b><span>26 篇项目短文 · 78 道原创题 · 372 张词卡</span></div><div class="buttons">${x?link(base+'/miss','复习 '+x+' 道错题'):link(base+'/pairs','同缩写辨义')}${link(base,'选课与查词 '+I('chevron-right',15))}</div></section>`
 }
 function include(push){
  push('pm',base,'高项英语','专业英语精读','26.1 26.2 26 篇阅读 372 双语词卡 英文阅读 术语 句子');
  push('pm',base+'/pairs','高项英语','同缩写辨义','PDM PPM FF ES PV RBS 术语辨义');
  for(const f of films){
   const {p}=f;
   push('pm',study(f,'test'),'英语阅读 · '+p.name,p.en+'　'+p.title,p.body+' '+p.zh);
   for(const o of f.ws)push('pm',pass(o),'双语词卡 · '+p.name,o.title,o.w.slice(3).join(' ')+' '+o.u.u.code)
  }
 }
 const wordCount=p=>p.body.split(/\s+/).length;
 const infoText=f=>f.voice?'本节有 '+Math.round(f.voice)+' 秒普通话合成小结和同步字幕。英文原文、解析、中文意译与词卡留作静音阅读。':'本节为静音板书，含中文小结与字幕。另可打开本章有声串讲，或听第 10 课辨析 PDM。';
 const flag=o=>!attempt(o)?'未答':miss(o)?'待订正':'已答对';
 const chapterName=f=>`<b>${esc(f.p.name)}</b>${small(esc(f.p.title))}`;
 const action=(f)=>`<div class="buttons">${link(study(f,'test'),db.pmGRun[f.p.id]?'继续作答':full(f)?'重练三题':'读文做题','btn primary small')}${filmBtn(f)}${link(procPath(f),'讲义','btn small')}</div>`;
 const board=f=>`<section class="gxLens"><h3>${esc(f.p.summary)}</h3><div>${[0,3,6].map(i=>`<article><b lang="en">${esc(f.p.lens[i])}</b><span lang="en">${esc(f.p.lens[i+1])}</span><span>${esc(f.p.lens[i+2])}</span></article>`).join('')}</div><p>${esc(f.p.lens[9])}</p></section>`;
 function caption(f){
  const p=f.p,n=p.num;
  return `<div class="gxRecap"><h3>${p.voice?'讲师小结':'本课文字小结'}</h3><p>${esc(p.subs.map(q=>q[2]).join(''))}</p><div class="buttons">${filmBtn(f,'talk','btn small',p.voice?'听小结':'看小结')}${n===23?filmBtn(no(10),'talk','minor','听第 10 课讲 PDM'):''}${link(pmJourney.chapter(n),'本章有声串讲')}${via(anchor(f))}</div></div>`
 }
 const back=(f,t='回到本课讲义')=>crumb(procPath(f),t);
 const bar=(f,k,controls='')=>`<div class="gxBar row between"><div class="buttons">${f?crumb(base,'专业英语精读'):crumb('major/deep','全章串讲')}${f&&k?back(f):''}${f?selectProc('gxPick','','切换章节',f):link('major/english','基础英语词库')}</div><div class="buttons">${controls}</div></div>`;
 const forward=f=>no(num(f)+1)?link(study(no(num(f)+1),'test'),'下一篇 · '+no(num(f)+1).p.name+' '+I('chevron-right',15),'btn small'):tocLink();
 const meter=(label,rows,done)=>`<div><div class="row between"><span>${label}</span><b>${done} <small>/ ${rows.length}</small></b></div><progress max="${rows.length}" value="${done}"></progress></div>`;
 const nav=(k='')=>`<nav class="gxNav buttons" aria-label="专业英语">${[['','精读课表'],['vocab','双语词库'],['pairs','同缩写辨义'],['miss','阅读错题 '+allQ.filter(miss).length],['deck','词卡复习']].map(([a,b])=>href(base+(a?'/'+a:''),b,a===k?'btn small':'minor',a===k?'aria-current="page"':'')).join('')}</nav>`;


 const linksTo=new Map(),dailyMap=new Map();
 function unitLink(u){
  if(!linksTo.size)for(const o of allW)add(linksTo,o.u.u.code,o);
  const a=linksTo.get(u.code)||[],f=no(u.chapter);
  return l(a.length?link(pass(a[0]),'英语例句 · '+a.slice(0,3).map(v=>esc(v.w[2])).join(' / ')+(a.length>3?' 等 '+a.length+' 词':''),'pmPair'):'',f&&anchor(f).u.code===u.code?link(study(f,'test'),'阅读训练 · '+f.p.title,'pmPair'):'')
 }
 const pdfKey='major-reading',pdfData=pmPrintData[pdfKey];
 const field=(k,label,cls='minor')=>pmPDF(pdfKey,k?[[pdfData.toc[k]]]:null,label,cls);
 const paper=(f,ans=false,cls='minor')=>field((ans?'a':'q')+f.p.num,ans?'纸质解析':'纸质题本',cls);
 const cardPdf=o=>field('w'+(1+Math.floor(allW.indexOf(o)/6)),'查纸质词卡');
 const schedule=(n,d,even=false)=>base+'/'+(even?'b':'d')+n+'_'+d;
 const forDay=(n,d,even=false)=>{
  if(!dailyMap.has(n)){
   const days=pmBuildDays(n),slots=new Map(),plan=days.map(d=>({n,day:d.day,items:[],ws:[]}));
   for(const d of days)for(const u of d.list)slots.set(u.code,d.day-1);
   for(const f of pmStudyOrder.map(no))plan[slots.get(anchor(f).u.code)].items.push(f);
   for(const o of pmStudyOrder.flatMap(n=>no(n).ws))plan[slots.get(o.u.u.code)].ws.push(o);
   const order=pmStudyOrder.map(no),cards=order.flatMap(f=>f.ws);
   const spread=days.map(({day},i)=>({n,day,even:true,items:[],ws:cards.slice(Math.floor(i*cards.length/n),Math.floor(day*cards.length/n))}));
   // 给每篇短文独立的一天，尽量靠近原课。余下的天数用于回顾错题。
   let last=-1;
   order.forEach((f,k)=>{
    const target=slots.get(anchor(f).u.code);
    const i=Math.max(last+1,Math.min(n-order.length+k,target));
    spread[i].items.push(f);last=i
   });
   dailyMap.set(n,{plan,spread})
  }
  return dailyMap.get(n)[even?'spread':'plan'][d-1]
 };
 const isPlan=x=>/^[bd](30|60)_[1-9]\d?$/.test(x||'')&&+x.slice(4)<=+x.slice(1,3),planOf=x=>isPlan(x)?forDay(+x.slice(1,3),+x.slice(4),x[0]==='b'):undefined;
 const planTitle=a=>[a.items.length&&a.items.length+' 篇短文',a.ws.length&&a.ws.length+' 张词卡'].filter(Boolean).join(' · ')||'复习到期词卡';
 const daily=(n,d)=>{
  const a=forDay(n,d.day);
  return link(schedule(n,d.day),`<span>${I('languages',16)} 英语精读　${planTitle(a)}</span>${small(a.items.length?'完成 '+a.items.filter(full).length+' 篇':a.ws.length?'已练 '+a.ws.filter(rating).length+' 张':'错题与复习')}`,'pmPair')
 };
 const dailyMD=(n,d)=>{
  const a=forDay(n,d.day);
  return '\n- 英语精读　'+url(schedule(n,d.day),planTitle(a))+a.items.map(f=>'　'+url(study(f,'test'),f.p.title)).join('')+'　'+url(schedule(n,d.day,true),'按量版 · '+forDay(n,d.day,true).ws.length+' 张')
 };
 function dailyView(a){
  const {n,day,items,ws,even}=a;
  return bar(null,null,link(pmDayPath(n,day),'回第 '+day+' 天计划','btn small'))+heading(n+' 天计划 · 第 '+day+' 天',even?'按量复习 · 每日 '+Math.floor(372/n)+'–'+Math.ceil(372/n)+' 张。每篇短文单独安排一天。':'跟随今日教材知识点选读，可分组练习。',link(schedule(n,day,!even),even?'切到跟章版':'切到按量版 · '+forDay(n,day,true).ws.length+' 张','btn'))+
   `<div class="gxBody stack" id="gxPage">${items.length?`<section class="panel gxTable">${items.map(catalog).join('')}</section>`:''}
    <section class="panel gxPanel"><div class="row between"><h2>${ws.length?'本日词卡 · '+ws.length:'今天回顾到期词卡'}</h2><div class="buttons">${link(reviewKey(),'全部到期词卡')}${link(base+'/miss','阅读错题')}${link(base+'/pairs','同缩写辨义')}</div></div>
    <p class="gxNote">${ws.length?'每组最多 10 张。先回想今日安排中已到期的词卡，再学新词。跟章和按量两种安排共用进度。':'今天没有新增词卡，可复习此前已学内容。'}</p>
    <div id="gxDeck" aria-live="polite"></div></section>
    ${ws.length?`<details class="panel gxTable"><summary class="gxDailyList">展开今日词表 · ${ws.length} 张</summary>${ws.map(o=>termCard(o)).join('')}</details>`:''}
    <div class="row between">${day>1?link(schedule(n,day-1,even),'前一天','btn small'):tocLink()}${day<n?link(schedule(n,day+1,even),'后一天','btn small'):link(base+'/miss','订正阅读题','btn small')}</div></div>`
 }

 const groups=[
  ['PDM','方框和箭头指向进度图。图号、物料或版本指向产品数据。'],
  ['PV','本应完成工作的预算和未来现金流折回今天的金额，分别看计划和折现。'],
  ['FF','约束两个结束事件，或衡量活动可以晚几天。前者描述逻辑关系，后者有时间单位。'],
  ['ES','排网络图时找最早开始，按挣值读时间偏差时找挣得进度。'],
  ['RBS','按人员与设备分类，还是按技术与外部等风险来源分类？看分解的对象。'],
  ['CR','审计控制未能有效发现或防止错报，还是需要提交审批的变更？'],
  ['EDM','治理框架中看三类活动，数据工作中看管理对象。'],
  ['PPM','筛选投资看战略，预测过程结果看模型。']
 ];
 const contrast=k=>groups.find(a=>a[0]===k)?.[1];
 const other=[...byTerm.values()].filter(a=>a.length>1&&!contrast(a[0].w[2]));
 function index(){
  const r=allQ.filter(miss),d=allW.filter(due),m=films.find(x=>db.pmGRun[x.p.id])||films.find(f=>!full(f))||r[0]?.f||film(db.pmGWatch)||films[0];
  const recent=film(db.pmGWatch),count=allQ.filter(attempt).length;
  return heading('专业英语精读','2023 版大纲 26.1 词汇与 26.2 阅读　·　24 章教材与 2 节补充课',`<div class="buttons">${link('major/deep','全章串讲','btn')}${field(null,'精读练习册 · 121 页','btn')}${link('major/english','基础词库','btn')}</div>`)+pmNav('english')+
  `<div class="gxBody stack" id="gxPage">${nav()}
    <section class="panel gxHero"><div class="gxPath"><div class="gxLabel">${db.pmGRun[m.p.id]?'继续作答':count?'接着读':'从这里开始'}　/　${m.p.section}</div>
     <h2 lang="en">${esc(m.p.en)}</h2><p>${esc(m.p.title)}　·　${wordCount(m.p)} 词　·　3 道单选</p>${action(m)}
     ${recent&&recent!==m&&db.pmGAt[recent.p.id]?filmBtn(recent,'','minor','续播 '+recent.p.section+' · '+pmClock(db.pmGAt[recent.p.id])):''}
    </div>
    <div class="gxMeters">${meter('完成阅读',films,films.filter(full).length)}${meter('最近一次答对',allQ,allQ.filter(right).length)}${meter('能回想的词卡',allW,allW.filter(known).length)}
      <div class="buttons">${link(reviewKey(),'复习词卡 · '+(d.length?'到期 '+d.length:'今日一组'),'btn small')}${r.length?link(base+'/miss','订正 '+r.length+' 题'):''}</div>
    </div></section>
    <div class="gxBar row between"><span class="gxNote">词卡可跟随教材进度，也可按量分配。两种安排共用记录。</span><div class="buttons">${link(schedule(30,pmChooseDay(30),true),'30 天 · 每天 12–13 张','btn small')}${link(schedule(60,pmChooseDay(60),true),'60 天 · 每天 6–7 张','btn small')}</div></div>
    <section class="panel gxTools"><div class="row between"><h2>按章选课</h2><small>26 篇原创短文　·　78 道题　·　372 张词卡</small></div>
    <p class="gxNote">先读英文、独立作答，再核对原文与推理。整册第 5–30 页是题本，第 31–56 页是解析，第 57 页起为词卡。视频含静音阅读和答题时间，25 节配普通话小结，第 23 节为文字小结。</p>
    ${finder(false)}</section><div id="gxHits">${hits(false)}</div></div>`
 }
 const finder=wide=>`<div class="gxFind"><label class="jnQuery">${I('search',16)}<input id="gxQuery" type="search" maxlength="100" aria-label="搜索专业英语" placeholder="输入 PDM、挣值、only if 或页码" value="${esc((wide?state.gxDict:state.gxList)?.q||'')}"></label>
 ${selector('gxGroup',wide?[['','全部词卡'],['new','未复习'],['due','已到期'],['again','待巩固'],['known','已记住']]:[['','全部章节'],['new','未完成'],['miss','有错题'],['ok','三题全对']],(wide?state.gxDict:state.gxList)?.type||'','选择学习状态')}
 ${btn('clear','清除','minor')}</div><div class="buttons gxFast">${['PDM','RBS','PV','FS','RPO','only if','必要条件','成本'].map(s=>btn('term',s,'minor')).join('')}</div>`;
 function catalog(f){
  const {p}=f,yes=f.qs.filter(right).length,count=f.qs.filter(attempt).length;
  return `<article class="gxRow"><div class="gxNo">${p.section}</div>
   ${link(study(f,'test'),`<b lang="en">${esc(p.en)}</b>${small(esc(p.name)+'　·　'+esc(p.title))}`,'gxTitle')}
   <div class="gxCount">${count?'答对 '+yes+' / '+count+' 道已答题':db.pmGRun[p.id]?'作答中':'未开始'}${small(p.words.length+' 张词卡　·　'+(p.voice?'有声小结':'文字小结'))}</div>
   ${action(f)}</article>`
 }
 const badge=o=>!rating(o)?'未复习':due(o)?known(o)?'已到期':'再回想':known(o)?'已记住':'待巩固';
 const termCard=(o,two=false)=>{
  const {w,f}=o;
  return `<article class="gxRow gxTerm" data-g-card="${o.id}">${link(pass(o),`<b>${esc(w[2])}　${esc(w[3])}</b><span lang="en">${esc(w[4])}</span>`,'gxTitle')}
   <div class="gxPhrase" lang="en">${esc(w[5])}${two?`<small lang="zh">${esc(w[6])}</small>`:''}</div><div class="gxCount">${f.p.section} · ${w[1]}${small(badge(o))}</div><div class="buttons">${link(pass(o),'读例句','btn small')}${link(viewPath(f,keyOf(o)),'看片段')}</div></article>`
 };
 const note=s=>`<p class="gxEmpty">${esc(s)}</p>`;
 function hits(wide){
  const {q='',type=''}=(wide?state.gxDict:state.gxList)||{},test=q.trim().split(/\s+/).map(norm).filter(Boolean);
  const match=(s)=>test.every(k=>s.includes(k));
  const wordHay=o=>o.hay??=norm([...o.w.slice(1),o.f.p.name,o.u.u.code].join(' '));
  let ws=allW.filter(o=>!test.length||match(wordHay(o))).filter(o=>!wide||!type||({known:known(o),due:due(o),new:!rating(o),again:rating(o)&&!known(o)})[type]);
  const selected=new Set(ws.map(w=>w.f)),isWord=o=>[o.w[2],o.w[3],o.w[4]].some(x=>norm(x)===norm(q));
  if(test.length)ws.sort((a,b)=>Number(isWord(b))-Number(isWord(a)));
  const fs=films.filter(f=>{
   const hay=f.hay??=norm([f.p.name,f.p.section,f.p.title,f.p.summary,f.p.en,f.p.body,f.p.zh,...f.p.qs.flat(2)].join(' '));
   return (!test.length||match(hay)||selected.has(f))&&(!type||({new:!full(f),miss:f.qs.some(miss),ok:f.qs.every(right)})[type])
  });
  if(!wide&&type)ws=ws.filter(o=>fs.includes(o.f));
  const show=wide||test.length,arr=wide?ws:ws.slice(0,8);
  return `<div class="stack"><div class="row between"><small role="status">${wide?'':'匹配 '+fs.length+' 课'}${show?(wide?'':'　·　')+'匹配 '+ws.length+' 张词卡':''}</small>${wide?btn('export','导出当前词表 · MD','btn small',ws.length?'':'disabled'):''}</div>
  ${show&&arr.length?`<section class="panel gxTable">${arr.map(o=>termCard(o)).join('')}${arr.length<ws.length?`<div class="gxFoot">${btn('more','在词库中查看 '+ws.length+' 张词卡','btn small')}</div>`:''}</section>`:''}
  ${!wide&&fs.length?`<section class="panel gxTable">${fs.map(catalog).join('')}</section>`:''}
  ${wide?!ws.length?note('没有符合当前条件的词卡。可换用英文全称、中文词义或清除筛选。'):'' :!fs.length?note('没有符合当前条件的课。试试清除筛选或缩短关键词。'):''}</div>`
 }
 function lookupView(){
  return bar(null)+heading('双语词库','例句与词义按项目语境编写。页码指向可配合复习的教材主题，补充表达会标出对应大纲项。')+`<div class="gxBody stack" id="gxPage">${nav('vocab')}<section class="panel gxTools">${finder(true)}</section><div id="gxHits">${hits(true)}</div></div>`
 }
 function pairView(){
  const pair=o=>`<div class="gxTwin">${o.map(t=>`<article><span class="gxLabel">${t.f.p.section}　·　${t.w[1]}</span><p lang="en">${esc(t.w[5])}</p><details><summary>说出词义后核对</summary><b>${esc(t.w[3])}</b><div lang="en">${esc(t.w[4])}</div><p>${esc(t.w[6])}</p><p>${esc(t.w[7])}</p></details><div class="buttons">${link(pass(t),'词卡')}${via(t.u)}</div></article>`).join('')}</div>`;
  return bar(null)+heading('同缩写辨义','8 组易混缩写　·　先看例句，在每组里分别找出决定词义的线索。')+`<div class="gxBody stack" id="gxPage">${nav('pairs')}
   ${groups.map(([k,s])=>`<section class="panel gxPanel"><div class="row between"><h2>${esc(k)}</h2>${k==='PDM'?`<div class="buttons">${link(study(no(10),'test'),'做第 10 章短文')}${link(study(no(23),'test'),'做第 23 章短文')}</div>`:''}</div>${pair(byTerm.get(k.toLowerCase()))}<details class="gxClue"><summary>判断线索</summary><p>${esc(s)}</p></details></section>`).join('')}
   <section class="panel gxPanel"><h2>跨章复现的词和短语</h2><p>比较各章如何使用同一表达，检查它修饰的对象。</p>${other.map(a=>`<details class="gxClue"><summary>${esc(a[0].w[2])}　·　${a.map(q=>q.f.p.section).join(' / ')}</summary>${pair(a)}</details>`).join('')}</section></div>`
 }
 function missedView(){
  const rows=allQ.filter(miss).sort((a,b)=>db.results[b.id].last-db.results[a.id].last);
  return bar(null)+heading('英语阅读错题','已与全站错题本同步。重新独立作答，答对后移入已订正。',link('mistakes','全部错题','btn'))+`<div class="gxBody stack" id="gxPage">${nav('miss')}
   ${rows.length?`<section class="panel gxTable">${rows.map(o=>`<article class="gxRow gxMiss"><span>${o.f.p.section}</span>${link(pass(o),`<b lang="en">${esc(o.prompt)}</b><small>${esc(o.title)}　·　错过 ${db.results[o.id].wrong} 次</small>`,'gxTitle')}<div class="buttons">${link(pass(o),'重答','btn small primary')}${link(path(o).replace(/q(\d)$/,'a$1'),'回看解析')}</div></article>`).join('')}</section>`:`<section class="panel gxPanel"><h2>没有待订正的阅读题</h2><p>${allQ.filter(o=>db.results[o.id]?.wrong).length} 道曾错题已订正。</p>${link(study(films.find(f=>!full(f))||no(26),'test'),'继续阅读','btn small')}</section>`}</div>`
 }

 const gradeLabel=(o,k=last(o))=>k===undefined?'未提交':(k===o.correct?'答对':'待订正')+' · 选了 '+letter(k);
 const press=(o,k,r=-1)=>`<button type="button" class="gxOpt" data-g-opt="${o.j}-${k}" aria-pressed="${r===k}"><b>${letter(k)}</b><span lang="en">${esc(o.options[k])}</span></button>`;
 const question=(o,v=-1)=>`<fieldset class="gxAsk" data-g-ask="${o.j}"><legend>${o.j+1}. <span lang="en">${esc(o.prompt)}</span></legend><div class="gxAnswers">${o.options.map((s,k)=>press(o,k,v)).join('')}</div></fieldset>`;
 const highlight=(body,quote)=>{const a=body.indexOf(quote);return a<0?esc(body):esc(body.slice(0,a))+'<mark>'+esc(quote)+'</mark>'+esc(body.slice(a+quote.length))};
 const passage=(f,quote='',mark=false)=>`<article class="panel gxPanel gxPassage"><div class="row between"><span class="gxLabel">${f.p.section}　/　${f.p.name}</span><small>${wordCount(f.p)} 词</small></div>
  <h2 lang="en">${esc(f.p.en)}</h2><p class="gxProse" id="gxProse" lang="en">${highlight(f.p.body,quote)}</p>
  ${mark?`<div class="buttons">${f.qs.map(o=>btn('highlight','定位第 '+(o.j+1)+' 题','minor','data-g-i="'+o.j+'" aria-pressed="'+(quote===o.q[3])+'"')).join('')}</div><details class="gxClue"><summary>展开中文意译</summary><p>${esc(f.p.zh)}</p></details>`:`<p class="gxNote">独立作答后可查看译文、原句和中文解析。</p>`}
  </article>`;
 function solved(o,mini=false){
  const [q,c,k,quote,tip,why]=o.q,sel=last(o);
  return `<article class="${mini?'gxCompact':'panel gxPanel'} gxSolution" id="gxAnswer${o.j}">
    <div class="row between"><span class="gxLabel">第 ${o.j+1} 题　·　${esc(tip)}</span>${small(gradeLabel(o))}</div>
    <h3 lang="en">${esc(q)}</h3>
    <p><b>${letter(k)}　<span lang="en">${esc(c[k])}</span></b></p>
    ${sel!=null&&sel!==k?`<p class="gxNote">你的选择　${letter(sel)}　<span lang="en">${esc(c[sel])}</span></p>`:''}
    <blockquote lang="en">${esc(quote)}</blockquote><p>${esc(why)}</p>
    <div class="buttons">${mini?'':btn('highlight','在原文中定位','btn small','data-g-i="'+o.j+'"')}${link(pass(o),'再答此题')}${mini?link(study(o.f,'a'+(o.j+1)),'对照原文'):filmBtn(o.f,'a'+(o.j+1),'minor','看本题讲解')}${via(anchor(o.f))}</div>
   </article>`
 }
 function exam(f,key){
  const single=/^[aq]/.test(key),i=single?Number(key[1])-1:0,rows=single?[f.qs[i]]:f.qs,locked=key==='key'||key[0]==='a';
  const picks=!single&&db.pmGRun[f.p.id]||[-1,-1,-1],count=rows.filter(o=>picks[o.j]>=0).length,attempted=rows.filter(attempt).length;
  const label=single?'第 '+(i+1)+' 题':'全篇 3 题';
  const lead=locked?'回看解析 · '+f.p.title:'独立阅读 · '+f.p.section;
  const a=locked?`<div class="gxSummary" role="status"><b>${label}　·　${attempted?'最近答对 '+rows.filter(right).length+' / '+attempted+' 道已答题':'尚未提交'}</b><div class="buttons">${link(study(f,'test'),'重练整篇','btn small')}${link(base+'/miss','阅读错题')}</div></div>`:'';
  return bar(f,key,locked?forward(f):link(study(f,'sheet'),'空白练习','btn small')+paper(f))+`<section class="gxBody stack" id="gxPage">
   <div class="gxBar row between"><h1>${esc(lead)}</h1>${locked?link(procPath(f),'复习 '+f.ws.length+' 张词卡'):small(label+'　·　原创练习')}</div>
   ${a}<div class="gxCompare">${passage(f,locked?rows[0].q[3]:'',locked)}
   <div class="stack" id="gxForm">${locked?rows.map(o=>solved(o)).join(''):rows.map(o=>`<section class="panel gxPanel">${question(o,picks[o.j])}</section>`).join('')}
   <section class="panel gxPanel">${locked?`<div class="buttons">${single?link(study(f,'key'),'整篇解析','btn small'):''}${single&&i<2?link(pass(f.qs[i+1]),'下一题','btn small'):forward(f)}${link(study(f,'mark'),'打印解析')+paper(f,true)}</div>`:
   `<div class="row between"><small id="gxReady" aria-live="polite">已选 ${count} / ${rows.length}</small><div class="buttons">${btn('reset','清空选择','minor')}${btn('submit','提交并核对','btn primary small',count===rows.length?'':'disabled')}</div></div>${single?'':'<p class="gxNote">选择会保存在当前浏览器。全部选好再提交，未提交的选择不计分。</p>'}`}</section></div></div>
   ${locked?`<section class="panel gxPanel">${board(f)}${caption(f)}</section>`:''}
  </section>`
 }
 function bindExam(f,y,root){
  const single=/^q/.test(y),rows=single?[f.qs[+y[1]-1]]:f.qs;
  let picks=(single?null:db.pmGRun[f.p.id])?.slice()||[-1,-1,-1];
  let sent=false;
  const update=()=>{
   for(const b of $$('[data-g-opt]',root)){
    const [i,k]=b.dataset.gOpt.split('-').map(Number);b.setAttribute('aria-pressed',picks[i]===k?'true':'false')
   }
   const count=rows.filter(o=>picks[o.j]>=0).length;
   $('#gxReady',root).textContent='已选 '+count+' / '+rows.length;
   $('[data-gx=submit]',root).disabled=count!==rows.length;
   if(!single){if(count)db.pmGRun[f.p.id]=picks;else delete db.pmGRun[f.p.id];save()}
  };
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||sent)return;
   if(b.dataset.gOpt){
    const [i,k]=b.dataset.gOpt.split('-').map(Number);picks[i]=k;update()
   }else if(b.dataset.gx==='reset'){picks=[-1,-1,-1];update()}
   else if(b.dataset.gx==='submit'&&rows.every(o=>picks[o.j]>=0)){
    sent=true;b.disabled=true;
    if(!single)delete db.pmGRun[f.p.id];
    for(const o of rows)assess(o,picks[o.j]);save();
    go(study(f,single?'a'+y[1]:'key'))
   }
  })
 }
 const explainWord=o=>{
  const {w,f}=o,other=cousins(o),sisters=(atPage.get(o.u)||[]).filter(t=>t!==o);
  return `<div class="gxReveal"><h3>${esc(w[3])}</h3><div lang="en">${esc(w[4])}</div><p>${esc(w[6])}</p><p>${esc(w[7])}</p>
  <div class="buttons">${via(o.u)}${cardPdf(o)}${link(pmPath(o.u.u),'教材讲义')}${filmBtn(f,keyOf(o),'minor','看词卡视频')}</div>
  ${other.length?`<div class="gxClue"><b>${contrast(w[2])?'对比另一个含义':'换章对照'}</b><div class="buttons">${other.map(t=>link(pass(t),t.f.p.section+'　'+esc(t.w[3])+' · '+t.w[1])).join('')}</div></div>`:''}
  ${sisters.length?`<details class="gxClue"><summary>同一知识点的其他词卡 · ${sisters.length}</summary><div class="buttons">${sisters.map(t=>link(pass(t),esc(t.w[2])+' · '+esc(t.w[3]))).join('')}</div></details>`:''}</div>`
 };
 const cardFront=o=>`<div class="row between"><span class="gxLabel">${o.f.p.section}　/　${o.w[1]}</span>${small(badge(o))}</div>
  <h2 class="gxTermHead" lang="en">${esc(o.w[2])}</h2><p class="gxProse" lang="en">${esc(o.w[5])}</p>`;
 const grading=o=>`<div class="row between gxRate"><span class="gxNote" role="status">${known(o)?'下次复习 '+when(o):rating(o)?'今天再练':'合上释义后能否说出含义？'}</span><div class="buttons">${btn('again','再练一次')}${btn('ok','已记住','btn small primary')}</div></div>`;
 function term(o){
  const {f,w,j}=o,prev=f.ws[j-1],next=f.ws[j+1],jump=selector('gxWord',f.ws.map(t=>[t.id,t.j+1+' · '+t.w[2]]),o.id,'跳到本章词卡');
  return bar(f,'word',link(reviewKey(f),'练本章词卡','btn small'))+
   `<div class="gxBody stack" id="gxPage"><section class="panel gxPanel gxWide"><div class="row between"><h1>双语词卡　${pad(j+1)} / ${f.ws.length}</h1>${jump}</div>
    <div class="gxClue">${cardFront(o)}${explainWord(o)}</div><div id="gxGrade">${grading(o)}</div>
    <div class="buttons gxFoot">${prev?link(pass(prev),'上一张','btn small'):''}${next?link(pass(next),'下一张','btn small'):link(procPath(f),'回本课讲义','btn small')}${link(study(f,'test'),'读文做题')}${link(base+'/vocab','查其他词')}</div>
   </section></div>`
 }
 function deck(f){
  const total=f?.ws||allW;
  return bar(f,'deck',f?tocLink():'')+heading(f?f.p.name+' · 词卡复习':'词卡复习','先复习已到期的词卡，再学新词。每组最多 10 张。')+
   `<div class="gxBody stack" id="gxPage">${f?'':nav('deck')}<section class="panel gxPanel gxWide"><div id="gxDeck" aria-live="polite"></div>
   <details class="gxClue"><summary>复习顺序与间隔</summary><p>共 ${total.length} 张词卡。选“再练一次”会把本卡列入下一组。选“已记住”后，分别间隔 1、3、7、14、30 天再练。同一天反复点记住不会连续升级。进度保存在当前浏览器，可通过学习数据备份。</p></details></section></div>`
 }
 function bindDeck(f,el){
  let rows=batch(f),i=0,revealed=false,count=0;
  const paint=()=>{
   const o=rows[i],todo=batch(f);
   el.innerHTML=o?`<div class="gxBar row between"><span>本组 ${i+1} / ${rows.length}</span><small>已记住 ${count}</small></div>${cardFront(o)}${revealed?explainWord(o)+grading(o):`<p>试着翻译例句，说出这个词在本句中的意思。</p>${btn('show','翻看释义','btn primary small')}`}`:
    `<h2>${rows.length?'本组完成':'今天的到期词卡已复习完'}</h2><p>${rows.length?'记住 '+count+' 张，仍需巩固 '+(rows.length-count)+' 张。':''}${todo.length?'还可再练 '+todo.length+' 张。':'可在词库查看全部已学内容。'}</p><div class="buttons">${todo.length?btn('batch','继续下一组','btn small primary'):''}${f?.p?link(study(f,'test'),'读本章短文','btn small'):tocLink()}${link(base+'/vocab','查看词库')}</div>`;
  };
  el.onclick=e=>{
   const b=e.target.closest('[data-gx]');if(!b||!el.contains(b))return;
   const op=b.dataset.gx;
   if(op==='batch'){i=0;count=0;rows=batch(f);revealed=false}
   else if(op==='show')revealed=true;
   else if(rows[i]&&revealed&&['ok','again'].includes(op)){
    grade(rows[i],op==='ok');if(op==='ok')count++;i++;revealed=false
   }else return;
   paint();el.querySelector('button[data-gx]')?.focus({preventScroll:true});el.scrollIntoView?.({block:'nearest'})
  };paint()
 }

 function lesson(f){
  const {p}=f,n=num(f);
  return bar(f,'',mdBtn(p.id,'下载本节讲义')+paper(f)+paper(f,true))+
   heading(p.section+'　'+p.name,p.en+'　·　'+p.title+'　·　'+f.ws.length+' 张词卡',action(f))+
   `<div class="gxBody stack" id="gxPage">
   <section class="panel gxPanel"><div class="row between"><h2>本节讲义</h2><div class="buttons">${link(study(f,'sheet'),'空白练习','btn small')}${link(study(f,'mark'),'带解析打印','btn small')}</div></div>
    <p class="gxProse" lang="en">${esc(p.body)}</p><details class="gxClue"><summary>中文意译与三步讲解</summary><p>${esc(p.zh)}</p>${board(f)}${caption(f)}</details>
    <div class="gxFoot buttons">${link(study(f,'test'),'读文做题','btn small primary')}${link(study(f,'key'),'对照原句看解析')}${via(anchor(f))}${link(pmJourney.hand(n),'本章串讲讲义')}${link('major/syllabus/26','英语大纲')}</div>
   </section>
   <section class="panel gxPanel"><div class="row between"><h2>视频目录　·　${pmClock(f.seconds)}</h2>${filmBtn(f)}</div>
    <p class="gxNote">${infoText(f)}</p>
    <div class="gxSegments">${f.scenes.slice(0,9).map(o=>link(viewPath(f,o.key),`<small>${pmClock(o.start/12)}</small>${esc(o.name)}${o.kind==='ask'?small(flag(f.qs[o.j])):''}`,'gxSegment')).join('')}</div>
    ${n===23?`<div class="buttons gxFoot">${filmBtn(no(10),'talk','btn small','听 PDM 辨析')}${link('major/deep/23','第 23 章有声串讲','btn small')}</div>`:''}
   </section>
   <section class="panel gxPanel">
    <div class="row between"><h2>本章词卡　·　${f.ws.length}</h2><div class="buttons">${btn('expand','展开全部释义','minor')}${link(reviewKey(f),'复习本章','btn small')}</div></div>
    <p class="gxNote">先读例句，再展开译文与辨析。编号链接到本节视频。页码对应相关主题，英文例句为原创。</p>
    <div class="gxList">${f.ws.map(o=>`<article class="gxListItem"><div>${link(viewPath(f,keyOf(o)),I('play',14)+' '+pmClock(f.track.get(keyOf(o)).start/12),'gxTime')}${small(o.w[1])}</div>
     <div><details class="gxDef"><summary><b>${esc(o.w[2])}</b><span lang="en">${esc(o.w[5])}</span></summary>${explainWord(o)}</details></div>${link(pass(o),badge(o)+' '+I('chevron-right',14),'minor')}</article>`).join('')}</div>
   </section>
   <div class="row between">${tocLink()}${forward(f)}</div></div>`
 }
 
 function sheet(f,ans){
  const {p}=f;
  return bar(f,'',btn('print',I('printer',16)+' 打印或保存 PDF','btn primary small')+
   link(study(f,ans?'sheet':'mark'),ans?'改为空白练习':'改为带解析','btn small')+btn('only','隐藏词卡','minor','aria-pressed="false"')+mdBtn(p.id,'导出本页 MD')+paper(f,ans))+
  `<div class="gxBody stack" id="gxPage"><article class="panel gxPaper">
    <small>知序　/　高项专业英语　/　${titleOf(f)}　/　${ans?'参考解析':'空白练习'}</small><h1 lang="en">${esc(p.en)}</h1>
    <p class="gxProse" lang="en">${esc(p.body)}</p>
    ${f.qs.map(o=>`<section class="gxPaperQ"><h3 lang="en">${o.j+1}. ${esc(o.prompt)}</h3><ol type="A" lang="en">${o.options.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
      ${ans?`<b>${letter(o.correct)}　${esc(o.q[4])}</b><blockquote lang="en">${esc(o.q[3])}</blockquote><p>${esc(o.q[5])}</p>`:'<p>选择 ______　　　　原文依据 __________________________________________</p>'}</section>`).join('')}
    ${ans?`<div class="gxPaperQ"><h2>意译与小结</h2><p>${esc(p.zh)}</p>${board(f)}<p>${esc(p.subs.map(s=>s[2]).join(''))}</p></div>`:''}
    <div id="gxPaperWords"><h2>本章词卡　·　${f.ws.length}</h2>${f.ws.map(o=>`<section class="gxPaperQ"><h3>${o.j+1}　${esc(o.w[2])}　<small>${o.w[1]}</small></h3>
     <p lang="en">${esc(o.w[5])}</p>${ans?`<b>${esc(o.w[3])}　·　${esc(o.w[4])}</b><p>${esc(o.w[6])}</p><p>${esc(o.w[7])}</p>`:'<p>释义和译文 _______________________________________________________</p>'}</section>`).join('')}</div>
    <p class="gxNote">2023 版大纲第 26 项　·　原创练习。页码按第 4 版教程印刷页标注，指向相关主题。</p>
   </article></div>`
 }
 const url=(path,text)=>'['+text+']('+pmPublic+path+')';
 const h=(f,key)=>'['+pmClock(f.track.get(key).start/12)+']('+pmPublic+viewPath(f,key)+')';
 const mdAnchor=o=>url(pmJourney.point(o),o.row?.p?'教材第 '+o.row.p+' 页':'大纲 '+o.u.code);
 function wordMD(o,ans=true){
  const {f,w,j}=o,peers=cousins(o);
  let z='### '+(j+1)+'　'+w[2]+'　·　'+(ans?mdAnchor(o.u)+'　·　'+h(f,keyOf(o)):w[1])+'\n\n'+w[5]+'\n\n';
  if(!ans)return z+'释义和译文　________________________________________\n\n';
  z+='**'+w[3]+'**　'+w[4]+'\n\n'+w[6]+'\n\n'+w[7]+'\n\n';
  if(peers.length)z+='对照　'+peers.map(t=>url(pass(t),t.f.p.section+' · '+t.w[3])).join('　·　')+'\n\n';
  return z
 }
 function markdown(f,ans=true,withWords=true,offline=false){
  const {p}=f,n=num(f);
  let z='# 专业英语精读 · '+titleOf(f)+'\n\n'+(ans?'**'+p.title+'**　·　':'')+'2023 版大纲第 26 项　·　原创练习'+(ans?'与解析':'')+'\n\n';
  if(ans)z+=url(viewPath(f,'read'),'在线精读视频')+'　·　'+url(study(f,'test'),'独立作答')+'　·　'+mdAnchor(anchor(f))+'　·　'+url('major/deep/'+n,'本章有声串讲')+'\n\n';
  if(offline)z+='[离线视频](视频/g'+n+'.mp4)　·　[中文字幕](视频/g'+n+'.srt)　·　[精读总目](README.md)\n\n';
  z+='## '+p.en+'\n\n'+p.body+'\n\n';
  for(const o of f.qs)z+='### '+(o.j+1)+'. '+o.prompt+'\n\n'+o.options.map((s,i)=>'- '+letter(i)+'. '+s).join('\n')+'\n\n选择　______　　原文依据　_________________________________\n\n';
  if(ans){
   z+='## 依据与解析\n\n';
   for(const o of f.qs){
    z+='### '+(o.j+1)+'　'+o.q[4]+'　·　'+h(f,'a'+(o.j+1))+'\n\n> '+o.q[3]+'\n\n**'+letter(o.correct)+'**　'+o.options[o.correct]+'\n\n'+o.q[5]+'\n\n'
   }
   z+='## 中文意译与小结\n\n'+p.zh+'\n\n### '+p.summary+'　·　'+h(f,'talk')+'\n\n';
   z+=[0,3,6].map(i=>'- **'+p.lens[i]+'**　'+p.lens[i+1]+'　·　'+p.lens[i+2]).join('\n')+'\n\n'+p.lens[9]+'\n\n';
   z+=p.subs.map(s=>s[2]).join('')+'\n\n'+infoText(f)+'\n\n';
   if(n===23)z+=url(viewPath(no(10),'talk'),'听第 10 课的 PDM 对比讲解')+'\n\n'
  }
  if(withWords)z+='## 词汇与例句　·　'+f.ws.length+' 张\n\n'+f.ws.map(o=>wordMD(o,ans)).join('');
  return z+'页面标注按《信息系统项目管理师教程》第 4 版的相关主题定位。短文、例句、题目、意译和解析均为学习材料。\n'
 }
 const support=(f,o,shown)=>{
  const {kind,j}=o,p=f.p;
  if(kind==='ask')return question(f.qs[j])+`<div class="buttons">${btn('submitFilm','提交并看依据','btn small primary','disabled')}<small>也可播放到答案处，不计分。</small></div><details class="gxClue"><summary>重读英文材料</summary><p lang="en" class="gxProse">${esc(p.body)}</p></details>`;
  if(kind==='answer')return solved(f.qs[j],true);
  if(kind==='word'){
   const card=f.ws[j];
   return `<div class="gxCompact">${!shown?cardFront(card)+btn('flipFilm','核对释义','btn small primary'):`<b>${esc(card.w[2])}</b>${explainWord(card)}${grading(card)}`}</div>`
  }
  if(kind==='talk')return board(f)+`<div class="buttons">${via(anchor(f))}${link(pmJourney.chapter(p.num),'本章有声串讲')}${p.voice?'':filmBtn(no(10),'talk','minor','听 PDM 辨析')}</div>`;
  return `<div class="gxCompact"><h3 lang="en">${esc(p.en)}</h3><p class="gxProse" lang="en">${esc(p.body)}</p>${kind==='zh'?`<p>${esc(p.zh)}</p>`:`<p>每篇有 3 道单选，可在视频下方作答并提交。只看讲解不会留下答题记录。</p>`}<div class="buttons">${link(study(f,'test'),'独立练习本篇','btn small')}${tocLink()}</div></div>`
 };
 const atPause=o=>o.kind==='ask'?o.stop/12:o.kind==='word'?o.t[1]/12:Infinity;
 const skipToAnswer=o=>Number.isFinite(atPause(o))?atPause(o):o.start/12;
 function installCard(root,api){
  const f=film(root.dataset.proc),host=$('#wvCard',root);
  host.onclick=e=>{
   const b=e.target.closest('button');if(!b||!host.contains(b))return;
   const op=b.dataset.gx,o=api.point();
   if(o.kind==='ask'){
    if(b.dataset.gOpt){
     api.pause();
     for(const k of $$('[data-g-opt]',host))k.setAttribute('aria-pressed',k===b?'true':'false');
     $('[data-gx=submitFilm]',host).disabled=false
    }else if(op==='submitFilm'){
     const selected=$('[data-g-opt][aria-pressed=true]',host);if(!selected)return;
     b.disabled=true;api.pause();assess(f.qs[o.j],+selected.dataset.gOpt.split('-')[1]);api.jump(o.stop/12,false)
    }
   }else if(o.kind==='word'){
    if(op==='flipFilm'){api.pause();api.jump(o.t[1]/12,false)}
    if(['ok','again'].includes(op)){
     api.pause();grade(f.ws[o.j],op==='ok');const rating=$('.gxRate',host);if(rating)rating.outerHTML=grading(f.ws[o.j])
    }
   }
  }
 }
 const player=pmLessonPlayer({
  course:'英语精读',rootId:'gxPlayer',stem:'g',prefix:'pmG',firstKey:'read',art,fmt:pmClock,
  infoText,back,selectProc,selector,procPath,titleOf,mdBtn,nOf:no,base,film,viewPath,support,
  paperPath:id=>study(film(id),'sheet'),resources:f=>link(study(f,'test'),'整篇练习')+paper(f),
  viewName:o=>o.name,segmentNote:o=>o.kind==='ask'?'单选 · 可提交':o.kind==='word'?'先回想再翻面':'静音板书',
  motion:art.motion,atPause,skipToAnswer,keepCard:o=>o.kind==='ask',installCard,silent:f=>!f.voice,repeat:true
 });

 function view(x,y){
  if(!validRoute(x,y)||!x)return index();
  if(isPlan(x))return dailyView(planOf(x));
  if(x==='vocab')return lookupView();
  if(x==='pairs')return pairView();
  if(x==='miss')return missedView();
  if(x==='deck')return deck(null);
  const f=no(+x);
  if(!y)return lesson(f);
  if(y==='deck')return deck(f);
  if(['sheet','mark'].includes(y))return sheet(f,y==='mark');
  if(y[0]==='w')return term(f.ws[+y.slice(1)-1]);
  if(y[0]==='v')return player.player(f,y.slice(1));
  return exam(f,y)
 }
 function bind(x,y){
  const f=no(+x),host=$('#gxPage'),wide=x==='vocab',pick=$('#gxPick'),word=$('#gxWord');
  const md=e=>{
   const a=film(e.currentTarget.dataset.gId),ans=y!=='sheet';
   download('高项-英语精读-'+a.p.id+'-'+a.p.name+(ans?'':'-空白')+'.md',markdown(a,ans,!$('#gxPaperWords')?.hidden))
  };
  for(const b of $$('[data-gx=md]'))b.onclick=md;
  for(const b of $$('[data-gx=print]'))b.onclick=()=>window.print();
  for(const b of $$('[data-gx=only]'))b.onclick=()=>{
   const t=$('#gxPaperWords');t.hidden=!t.hidden;b.textContent=t.hidden?'显示词卡':'隐藏词卡';b.setAttribute('aria-pressed',String(t.hidden))
  };
  if(pick)pick.onchange=()=>{
   const v=film(pick.value);
   go(y&&['sheet','mark','test','key','deck'].includes(y)?study(v,y):procPath(v))
  };
  if(word)word.onchange=()=>go(pass(lookup.get(word.value)));
  if($('#gxPlayer')){player.bind();return}
  if(!host)return;
  if($('#gxDeck')){bindDeck(f||planOf(x),$('#gxDeck'));return}
  if(y==='test'||/^q[123]$/.test(y))bindExam(f,y,host);
  const id=wide?'gxDict':'gxList',q=$('#gxQuery'),g=$('#gxGroup');
  const refresh=()=>{state[id]={q:q.value,type:g.value};$('#gxHits').innerHTML=hits(wide)};
  if(q){q.oninput=refresh;g.onchange=refresh}
  host.addEventListener('click',e=>{
   const b=e.target.closest('[data-gx]');if(!b||!host.contains(b))return;
   const act=b.dataset.gx;
   if(act==='term'||act==='clear'){
    q.value=act==='term'?b.textContent.trim():'';g.value='';refresh();if(act==='clear')q.focus()
   }else if(act==='more'){
    state.gxDict={q:q.value,type:''};go(base+'/vocab')
   }else if(act==='export'){
    const ids=new Set($$('[data-g-card]',host).map(r=>r.dataset.gCard));
    const rows=allW.filter(o=>ids.has(o.id));
    if(rows.length)download('高项-双语词卡-'+rows.length+'.md','# 高项专业英语 · '+rows.length+' 张词卡\n\n'+films.map(a=>{
     const chapter=rows.filter(o=>o.f===a);
     return chapter.length?'## '+titleOf(a)+'\n\n'+chapter.map(o=>wordMD(o)).join(''):''
    }).join(''))
   }else if(act==='expand'){
    const ds=$$('.gxDef',host),open=ds.some(t=>!t.open);
    ds.forEach(t=>t.open=open);b.textContent=open?'收起全部释义':'展开全部释义'
   }else if(act==='highlight'){
    const i=+b.dataset.gI,t=$('#gxProse',host);
    for(const k of $$('.gxPassage [data-g-i]',host))k.setAttribute('aria-pressed',String(+k.dataset.gI===i));
    t.innerHTML=highlight(f.p.body,f.qs[i].q[3]);$('mark',t)?.scrollIntoView?.({block:'nearest'})
   }else if(['ok','again'].includes(act)&&word){
    const o=lookup.get(word.value);grade(o,act==='ok');$('#gxGrade').innerHTML=grading(o);
    const z=$('.gxWide .gxClue .gxLabel',host);if(z?.nextElementSibling)z.nextElementSibling.textContent=badge(o)
   }
  })
 }
 return {base,daily,dailyMD,forDay,schedule,unitLink,films,film,no,allW,allQ,lookup,anchor,procPath,viewPath,pass,path,reviewKey,study,courses,
   validRoute,include,view,bind,recover,chapterLink,scopeLink,tags,related,banner,markdown,wordMD,
   player,atPage,groups,other,byTerm,queue,grade,assess,known,miss,when,due,hits,exam,infoText}
})();
