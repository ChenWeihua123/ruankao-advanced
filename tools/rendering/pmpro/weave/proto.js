
'use strict';
/* 信息系统项目管理师 · 流动图书馆
   过程编号与第 4 版十张过程总表逐项对应。进度按题型分开。 */
const pmWeave=(()=>{
 const art=weaveArt,base='major/process',book='major-process',pdf=pmPrintData[book],labels=art.colNames;
 const films=pmWeaveSource.map(art.toMovie),totalTime=sum(films.map(f=>f.ff))/12,voiceTime=sum(films.map(f=>f.voice));
 const all=[],units=[],cases=[],choices=[],words=[],lookup=new Map(),topics=new Map(),index=new Map(),terms=[],byPage=new Map(),byScope=new Map(),byCode=new Map(),byProc=new Map();
 const byId=new Map(films.map(f=>[f.p.id,f])),film=id=>byId.get(id);
 const topic=k=>topics.get(k),fmt=pmClock,expr=s=>esc(s).replace(/【(.+?)】/g,'<mark>$1</mark>'),tagline=s=>esc(s).replace(/【(.+?)】/g,'<span class="wvGap">　　　　</span>');
 const status=o=>db.results[o.id],done=o=>!!status(o)&&!status(o).miss,miss=o=>!!status(o)?.miss,due=o=>db.reviews[o.id]?.next<=dateKey();
 const emptyGrade=o=>!status(o),pin=o=>!!db.stars[o.id],draft=o=>db.drafts[o.id]?.trim(),noted=o=>!!db.notes[o.id]?.trim();
 const progress=o=>miss(o)?'待订正':due(o)?'到期':done(o)?status(o).wrong?'已订正':'已通过':draft(o)?'有草稿':'未练习';
 const count=a=>({yes:a.filter(done).length,no:a.filter(miss).length,due:a.filter(due).length,left:a.filter(emptyGrade).length});
 const first=a=>a.find(miss)||a.find(due)||a.find(emptyGrade)||a[0];
 const hash=s=>{let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0};
 const keyOf=s=>'t'+hash(s).toString(36),termOf=s=>index.get(keyOf(s)),termPath=s=>base+'/term/'+keyOf(s);
 const keyClean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/制订/g,'制定').replace(/[\s“”‘’'。、，,《》【】·]/g,'').replace(/[–—﹣−]/g,'-');
 const flat=s=>keyClean(s).replace(/[()（）!！。?？:：;；]/g,'').replace(/[×*]/g,'*').replace(/[÷]/g,'/');
 const add=(map,k,v)=>{if(k==null)return;if(!map.has(k))map.set(k,[]);map.get(k).push(v)};
 const root=s=>s.replace(/（更新）$/,'');
 const types=['情境判断','识别条目','关键词默写'],pg=art.pg;
 const groupLabels=['总表输出','总表输入','总表工具与技术','总表更新','计划或文件中的输入','更新内容','其他相关要点'];
 const refGroup=(o,tag,name)=>{
  const update=o.l.title!==root(o.l.title);
  if(!tag)return update?3:[1,2,0][o.col];
  if(o.col===0&&['项目管理计划','项目文件','采购文档','立项管理文件'].includes(o.l.title))return 4;
  if(o.col===2&&update)return 5;
  return 6
 };
 function connect(o,name,isTag=false){
  const k=keyOf(name),g=refGroup(o,isTag,name);
  if(!index.has(k)){
   const t={k,name,qry:keyClean(name),entries:[],groups:groupLabels.map(()=>[]),main:false};
   index.set(k,t);terms.push(t)
  }
  const t=index.get(k);
  if(!isTag)t.main=true;
  if(t.entries.includes(o))return;
  t.entries.push(o);t.groups[g].push(o)
 }
 function task(f,k,kind,title,more={}){
  const {p}=f,id='pmv-'+kind+'-'+k;
  const o={weave:true,id,f,k,kind,proc:p.id,n:p.chapter,section:p.section,title:p.name+' · '+title,...more};
  lookup.set(id,o);all.push(o);add(byProc,p.id,o);
  if(kind===2)words.push(o);
  else {
   topics.set(k,o);units.push(o);
   if(kind===1)choices.push(o);else cases.push(o)
  }
  return o
 }
 for(const f of films){
  const {p,group,area,options}=f;
  f.one=task(f,p.id,0,p.title,{options,answer:p.yes,hint:p.decision,slot:0,scene:f.scenes[0],u:pmFind(p.section+'.1'),pg:String(p.tablePage)});
  f.rows=p.lines.map((l,i)=>{
   const k=pmDash(l.id),col=+l.id[4]-1,ix=+l.id.split('.')[2],code=p.section+'.'+(col+1),u=pmFind(code);
   const t=labels[col]+' '+ix+' · '+l.title,key=l.answer.match(/【(.+?)】/)[1];
   const data={code,l,col,ix,u,slot:i+1,hint:l.hint,scene:f.scenes[4+i],key,pg:pg(l.p,l.q),label:labels[col]+' '+ix};
   const a=task(f,k,1,t,{...data,answer:l.title}),b=task(f,k,2,'默写 · '+t,{...data,answer:key});
   connect(a,l.title);
   if(l.title!==root(l.title))connect(a,root(l.title));
   for(const w of l.tags)connect(a,w,true);
   for(let j=l.p;j<=l.q;j++)add(byPage,j,a);
   add(byScope,u.scope,a);add(byCode,code,a);
   a.qry=keyClean([l.title,...l.tags,l.hint,art.clean(l.answer),l.p,l.q,l.id,code].join(' '));
   return a
  });
  f.qry=keyClean([p.id,p.name,p.title,p.decision,p.yes,p.no,p.why,p.table,p.section,group+'过程组',area+'管理',...f.rows.map(o=>o.qry)].join(' '));
  f.name=keyClean([p.name,p.id,p.title,p.section,area+'管理',group+'过程组'].join(' '));
  f.buckets=labels.map((_,j)=>f.rows.filter(o=>o.col===j));
  f.grid=pmAtlas.process[p.num-1];
  f.scopes=uniq(f.rows.map(o=>o.u.scope)).filter(Boolean)
 }
 const termList=terms.filter(t=>t.main);
 const ask=o=>topic(o.k),word=o=>o.kind?lookup.get('pmv-2-'+o.k):o,rowFor=(l)=>topic(pmDash(l.id));
 const keyword=(s,cls='wvTerm')=>href(termPath(s),esc(s),cls);
 const chapters=Array.from({length:10},(_,i)=>i+8);
 const ofChapter=n=>films.filter(f=>f.p.chapter===+n);
 const nOf=n=>films[n-1],setPath=k=>base+'/set/'+k,readPath=o=>o.kind?base+'/read/'+o.k:base+'/'+o.proc;
 const procPath=f=>base+'/'+f.p.id,viewPath=(f,key='')=>base+'/watch/'+f.p.id+(key?'/'+key:'');
 const play=o=>viewPath(o.f,o.scene.key),pairPath=(a,b)=>base+'/compare/'+a+'/'+b;
 const path=(o,k='')=>base+'/'+(o.kind===2?'word':'ask')+'/'+o.k+(k&&k!==o.proc?'/'+k:'');
 const paperPath=(k='all',a=false)=>base+'/paper/'+k+(a?'/'+a:'');
 const pageLinks=(o,cls='minor')=>{
  let a='';for(let n=o.l.p;n<=o.l.q;n++)a+=href(pmPageIndex(n),'第 '+n+' 页',cls);
  if(pmLocalLink)a+=`<a class="${cls}" href="${pmLocalLink.url}#page=${o.l.p+15}" target="_blank" rel="noopener">教材 PDF · ${o.l.p+15}</a>`;
  return a
 };
 const hot=['核实的可交付成果','验收的可交付成果','工作绩效数据','工作绩效信息','工作绩效报告','需求跟踪矩阵','变更请求','批准的变更请求','成本基准','假设日志','风险登记册','质量控制测量结果','经验教训登记册','问题日志','资源日历','项目资金需求'];
 const hints=[['核实','核实的可交付成果'],['签收','验收的可交付成果'],['风险','风险登记册'],['追踪','需求跟踪矩阵'],['WBS','范围基准']];
 function match(a,s){
  const query=keyClean(s),ws=String(s||'').trim().split(/[\s|]+/).map(keyClean).filter(Boolean);return !query||a.includes(query)||ws.length>1&&ws.every(w=>a.includes(w))
 }
 const bank=labels.map((_,i)=>uniq(choices.filter(o=>o.col===i).map(o=>o.l.title)));
 // Prefer real neighbours in this process. If a column is short, use a comparable title from a different process.
 function options(o,round=0){
  if(!o.kind)return o.options;
  const here=o.f.buckets[o.col].map(a=>a.l.title),k=hash(o.k+'-'+round);
  const candidates=uniq([...shuffle(here,k),...shuffle(bank[o.col],k+519)]);
  const alternatives=candidates.filter(t=>t!==o.answer&&!here.includes(root(t))&&!o.l.tags.includes(t));
  const nearby=shuffle(here.filter(t=>t!==o.answer),k);
  let rest=uniq([...nearby,...alternatives]).filter(t=>root(t)!==root(o.answer));
  const used=new Set();
  rest=rest.filter(t=>!used.has(root(t))&&used.add(root(t)));
  return shuffle([o.answer,...rest.slice(0,3)],k^15485863)
 }
 function grade(o,pass,typed=''){
  const prev=db.reviews[o.id],old=prev?.level||0;
  const level=pass?(prev?.day===dateKey()&&old?old:Math.min(5,old+1)):0,next=dateKey([1,3,7,14,30,60][level]);
  db.reviews[o.id]={day:dateKey(),typed,level,next};db.pmVLast=o.id;
  if(db.drafts[o.id]!==undefined)delete db.drafts[o.id];
  rememberResult(o.id,pass,types[o.kind]+(pass?'通过':'待巩固'));tick('weave',o.id);
  return next
 }
const spelling={
  'SF':['开始到完成','开始-完成','开始完成','从开始到完成','开始至完成'],
  'WBS模板':['工作分解结构模板'],'100%原则':['百分之百原则','百分百原则','百分之百规则','100%规则'],'WBS词典':['工作分解结构词典','WBS字典','工作分解结构字典'],
  'SWOT分析':['SWOT','态势分析','优势劣势机会威胁分析'],'PDCA':['PDCA循环','戴明环','戴明循环'],'RACI':['RACI矩阵','RACI责任分配矩阵'],
  'CCB':['变更控制委员会'],'变更控制委员会':['CCB'],'实施整体变更控制':['整体变更控制'],'需求跟踪矩阵':['需求追踪矩阵','RTM'],
  '紧前关系绘图法':['前导图法','PDM'],'工作绩效数据':['WPD'],'工作绩效信息':['WPI'],'工作绩效报告':['WPR'],'工作分解结构':['WBS'],
  '项目管理信息系统':['PMIS'],'经验教训登记册':['经验教训登记表'],'关键路径法':['CPM'],'应急储备':['应急储备金'],'管理储备':['管理储备金'],
  '三点估算':['三点估算法'],'挣值':['EV'],'成本偏差':['CV'],'进度偏差':['SV'],'期望货币价值':['EMV'],'成本绩效指数':['CPI'],'进度绩效指数':['SPI'],
  '成本效益分析':['成本收益分析'],'成本收益分析':['成本效益分析'],'概率和影响矩阵':['概率影响矩阵','概率与影响矩阵'],
  '项目进度网络图':['进度网络图'],'资源平衡':['资源均衡'],'滚动式规划':['滚动式计划','滚动规划'],'分解':['分解技术']
 };
 const numerals={'一':1,'二':2,'两':2,'四':4,'五':5,'八':8,'九':9,'十':10,'十五':15,'四十':40,'一千':1000,'两千':2000,'二千':2000};
 function accept(o,s){
  const a=flat(o.answer),v=flat(s);
  if(v===a||!o.kind||o.kind===1)return v===a;
  if(o.answer==='PV、EV、AC')return v.replace(/[\/+和与及]/g,'').match(/.{1,2}/g)?.sort().join('')==='acevpv';
  if((spelling[o.answer]||[]).some(t=>flat(t)===v))return true;
  if(!/^-?\d+(\.\d+)?%?$/.test(a))return false;
  const match=/^([-+]?(?:\d+(?:\.\d+)?|\.\d+)|[一二两四五八九十千]+)(%|万元|万|元|人|分钟|天|块|倍|条)?$/.exec(v);
  if(!match)return false;
  const unit=(o.l.answer.split('】')[1].match(/^(万元|元|人|分钟|天|块|倍|条)/)||[])[1]||'';
  let n=Number(numerals[match[1]]??match[1]),u=match[2]||'';
  if(a.endsWith('%'))return (u==='%'?n:!u?n*100:NaN)===Number(a.slice(0,-1));
  if(u==='万')u='万元';
  if(u==='元'&&unit==='万元')n/=10000;
  else if(u==='万元'&&unit==='元')n*=10000;
  else if(u&&u!==unit)return false;
  const m=Number(a),rounding=['P23-2-3','P23-3-1'].includes(o.k);
  return Number.isFinite(n)&&Math.abs(m-n)<(rounding?.005:1e-8)
 }
 const names={all:'全部条目',miss:'待订正',due:'到期复习',fresh:'未练习',saved:'我的收藏',notes:'有笔记',draft:'有草稿',weak:'只会选，还需默写',case:'情境判断',input:'输入',methods:'工具与技术',output:'输出',updates:'更新项',cloze:'全部默写',links:'路线练习'};
 const filters={all:o=>true,miss,due,fresh:emptyGrade,saved:pin,notes:noted,draft,weak:o=>o.kind===2&&done(ask(o))&&!done(o),case:o=>!o.kind,input:o=>o.col===0,methods:o=>o.col===1,output:o=>o.col===2,updates:o=>o.l?.title.endsWith('（更新）'),cloze:o=>o.kind===2,links:o=>o.kind===1&&isAnchor(o)};
 const isAnchor=o=>o.f.anchors.some(x=>x.line===o.l);
 const matches=(f,q)=>match(f.qry,q),findProc=g=>films.find(f=>f.p.section===g);
 const day=(n,d)=>choices.filter(o=>d.list.includes(o.u));
 const listFor=k=>{
  if(Object.hasOwn(names,k)){
   const multi=['miss','due','saved','notes','draft','weak','fresh','cloze'].includes(k);
   const a=(multi?all:k==='case'?cases:choices).filter(filters[k]);
   return {k,name:names[k],a,multi}
  }
  if(/^r\d+$/.test(k)){const r=traces.find(t=>t.id===k);if(r)return {k,name:r.name,a:r.rows,url:base+'/route/'+r.id}}
  const cur=film(k);
  if(cur)return {k,name:cur.p.name,a:cur.rows,url:procPath(cur)};
  let m=/^c(8|9|1[0-7])$/.exec(k);if(m)return {k,name:PM.titles[+m[1]],a:choices.filter(o=>o.n===+m[1])};
  m=/^g([0-4])$/.exec(k);if(m)return {k,name:atlasArt.groups[+m[1]]+'过程组',a:choices.filter(o=>o.f.op===+m[1])};
  m=/^u([\d-]+)$/.exec(k);
  if(m&&byCode.has(pmCode(m[1]))){
   const a=byCode.get(pmCode(m[1])),o=a[0];return {k,name:o.f.p.name+' · '+labels[o.col],a,url:pmPath(o.u)}
  }
  m=/^s([\d-]+)$/.exec(k);
  if(m&&byScope.has(pmCode(m[1]))){
   const x=pmCut(pmCode(m[1]));if(x)return {k,name:'大纲 '+x.scope+'　'+x.title,a:byScope.get(x.scope),url:'major/syllabus/'+x.chapter+'/'+pmDash(x.scope)}
  }
  m=/^p(\d{1,3})$/.exec(k);
  if(m&&byPage.has(+m[1]))return {k,name:'教材第 '+ Number(m[1])+' 页',a:byPage.get(+m[1]),url:pmPageIndex(+m[1])};
  m=/^d(30|60)_(\d{1,2})$/.exec(k);
  if(m){
   const d=pmBuildDays(+m[1])[+m[2]-1];if(d)return {k,name:m[1]+' 天计划 · 第 '+d.day+' 天',a:day(+m[1],d),url:pmDayPath(+m[1],d.day)}
  }
  m=/^a(P\d\d)(P\d\d)$/.exec(k);
  if(m&&film(m[1])&&film(m[2])&&m[1]!==m[2]){
   const a=film(m[1]),b=film(m[2]);return {k,name:a.p.name+' 与 '+b.p.name,a:[...a.rows,...b.rows],url:pairPath(m[1],m[2])}
  }
  if(index.has(k)){const t=index.get(k);return {k,name:t.name,a:t.entries,url:termPath(t.name)}}
  return null
 };
 function collection(k='all'){
  const c=listFor(k);if(!c)return null;
  c.url||=setPath(k);c.rows=uniq(c.a.map(ask));
  c.films=uniq(c.rows.map(o=>o.f));return c
 }
 const variants=(c,kind)=>c.multi?c.a:c.a.map(o=>kind===2?word(o):o);
 const refs=[['','课程目录','library-big'],['term','查条目','file-search'],['compare','过程对照','columns-2'],['route','顺着文件学','workflow'],['report','复习记录','calendar-check'],['paper','选印讲义','printer']];
 const hub=(key,title,summary='',actions='')=>`<div class="row between pmBack">${crumb(key?base:'major',key?'过程拆解':'信息系统项目管理师专题')}${href('major/atlas/matrix','过程矩阵','minor')}</div>`+
  heading(title,summary,actions)+`<nav class="pmNav wvNav" aria-label="过程拆解">${refs.map(([id,caption,icon])=>href(base+(id?'/'+id:''),I(icon,16)+caption,id===key?'active':'',id===key?'aria-current="page"':'')).join('')}</nav>`;
 const back=(f,txt='返回本过程')=>crumb(procPath(f),txt);
 const titleOf=f=>f.p.section+'　'+f.p.name;
 const full=f=>f.area+'管理 · '+f.group+'过程组';
 const lengths=f=>f.cols.map(g=>g.length);
 const linked=(a,cls='btn small')=>a.map(([p,t,k])=>href(p,t,k||cls)).join('');
 const selectProc=(id,color,label,cur)=>`<label class="select wvSelect">${color?`<span>${color}</span>`:''}<select id="${id}" aria-label="${esc(label)}">${chapters.map(n=>`<optgroup label="${esc(PM.titles[n])}">${ofChapter(n).map(f=>`<option value="${f.p.id}"${f===cur?' selected':''}>${esc(titleOf(f))}</option>`).join('')}</optgroup>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const unitPath=o=>'u'+pmDash(o.code);
 const bookBtn=(label='下载讲义 PDF',cls='btn')=>pdf?pmPDF(book,null,label,cls):'';
 const pdfPage=(o,ex=false)=>{
  const map=pdf?.items;if(!map)return 0;
  return map[o.kind&&ex?o.k:o.proc]?.[+ex]||0
 };
 const pdfLink=(o,ex=false,name=ex?'解析':'题纸',cls='minor')=>pdfPage(o,ex)?pmPDF(book,[[pdfPage(o,ex)]],name,cls):'';
 const linkSet=(k,kind,label,style='btn small')=>{
  const group=collection(k),a=variants(group,kind),item=first(a);
  return item?href(path(item,k),esc(label||(group.multi?'逐项练习':types[kind])),style):''
 };
 const mdBtn=(k,txt='导出 Markdown')=>`<button class="btn small" type="button" data-act="wvExport" data-id="${k}">${I('download',15)}${txt}</button>`;
 function strip(o,ctx='',withFilm=true){
  const t=o.kind?o.l.title:o.f.p.title;
  return `<div class="wvStrip">${href(path(o,ctx),`<span class="wvNo">${o.f.p.section}　${o.kind?o.label:'情境题'}</span><span class="wvStripInfo"><b>${esc(o.hint)}</b><small>${o.f.p.name}　·　${types[o.kind]}${o.kind===2?'　·　'+esc(t):''}</small></span><span class="wvState ${miss(o)?'wvError':''}">${progress(o)}</span>`,'wvPrompt')}${withFilm?href(play(o),I('circle-play',17)+fmt(o.scene.start/12),'minor wvTime','aria-label="看片段 '+esc(o.f.p.name+' '+(o.label||o.f.p.title))+'"'):''}${heart(o.id)}</div>`
 }
 function recordRow(c){
  const {k,a,multi}=c,pr=count(a),wr=a.map(word).filter(done).length;
  return `<div class="wvSummary"><div class="row between"><h2>${esc(c.name)}</h2><small>${a.length} 项</small></div>
   <p>${multi?'通过':'识别通过'} ${pr.yes}${!multi&&k!=='case'?'　默写通过 '+wr:''}　待订正 ${pr.no}</p>
   <div class="buttons">${a.length?linkSet(k,k==='case'?0:1,null,'btn primary small'):''}${!multi&&k!=='case'?linkSet(k,2):''}${href(paperPath(k),'选印','btn small')}</div></div>`
 }
 function groupView(c){
  return hub('set',esc(c.name),'流动图书馆 · 按情境复盘教材条目。')+
  `<div class="stack">${c.url!==setPath(c.k)?crumb(c.url,'回到所选范围'):''}
   <section class="panel pmData">${recordRow(c)}</section>
   ${c.a.length?`<section class="panel wvLists">${c.a.map(o=>strip(o,c.k)).join('')}</section>`:empty('这一组没有练习。',href(base,'选择其他过程','btn'))}</div>`
 }
// Each link is tied to two real rows. A tag on a row preserves the distinction between a component and a top-level entry.
 const traces=[
 ['验收前要走哪几步','读者断网借书成功十次，现场工程师说可以结束项目。','现场功能跑通可以当作交接完成的证据吗？','检查符合约定、客户正式签收和向运营方移交，是三道不同的手续。对提前终止的项目则按终止程序收尾。',[
  ['0331','2613','可交付成果','开发团队交出可试用的借阅模块，测试团队按约定的断网场景核查。'],
  ['2633','1214','核实的可交付成果','内部确认技术上正确后，交由客户或发起人对照范围和验收标准。'],
  ['1231','0714','验收的可交付成果','客户同意接收，保存正式验收凭证，核对收尾条件并移交。']]],
 ['需求怎样走到范围基准','馆员想要断网借书和送书上门，两条都写进清单。','收集到一条需求就该安排开发吗？','定义范围时决定纳入哪些需求。批准后的范围基准由范围说明书、工作分解结构及其词典组成。',[
  ['0832','0913','需求管理计划','确定需求怎样收集、分析、排序和跟踪。'],
  ['0931','1013','需求文件','把两条需求都记录清楚，再判断本期到底要实现哪些。'],
  ['1031','1112','项目范围说明书','写明交付、验收标准与除外责任，按获准的范围组织分解。'],
  ['1131','1311','范围基准','把实际开发内容同批准版本比较，发现未经批准的上门功能要调查偏差。'],
  ['0932','1312','需求跟踪矩阵','另一条依据直接从需求过程带来，核对新增功能是否能追溯到获准的需求。']]],
 ['从原始数字到决策','今天跑了四站。司机写下站数，调度说慢了一站，负责人收到周报。','这三条证据为什么不能互换？','把事实、分析后的含义与供决策使用的汇总材料分开。接收周报的人还需要给出反馈。',[
  ['0332','1913','工作绩效数据','先把实际到站数和时间记清楚。'],
  ['1931','0513','工作绩效信息','同原计划比较后说明少跑一站，检查它对整体进度的影响。'],
  ['0531','3413','工作绩效报告','汇总进度、资源与风险，按各人需要发送适当版本。'],
  ['3431','3512','项目沟通记录','核实报告是否及时送达、对方是否理解并能据此行动。']]],
 ['变更从提出到验证','站长希望加一个夜间站点，在群里说了一声就让司机改路线。','在什么位置才能授权执行？','先核对判断权限和变更管理计划，评估连带影响。有权机构批准后才能按决定执行，再核对实施结果。',[
  ['1332','0614','变更请求','增加服务超出已批准的范围，提出改动并说明收益和代价。'],
  ['0631','0313','批准的变更请求','通知责任人按获准版本调整，记录执行结果。'],
  ['0631','2615','批准的变更请求','同一批准件还要交给质量人员核对实际改动是否完整、正确。'],
  ['0331','2613','可交付成果','连同修改后的交付物检查，不能只核对审批签名。']]],
 ['从立项到开工','论证报告显示书车值得投入，项目经理准备直接借调两位司机。','哪一步给了经理正式的项目授权？','比较立项论证、项目章程和管理计划的用途。计划要协调分项承诺，再持续迭代。',[
  ['0131','0211','项目章程','发起人确认目标并作出正式授权，筹划工作据此展开。'],
  ['0231','0311','项目管理计划','把进度、资源、交付和风险应对要求整合起来，指导执行。'],
  ['0331','0413','可交付成果','借试车向老师傅请教判断失效的诀窍，保留可复用的经验。'],
  ['0431','0713','经验教训登记册','全过程记录经验，收尾核实并将可复用内容归入组织资料。']]],
 ['怎样排出一张能用的日历','两辆车都排在周一装机，现场只有一位技师。','网络图画完是否就能把开工日期发给供应商？','先识别活动和依赖关系，再结合历时、日历、可用资源和限制推算日期。执行中用获准版本衡量偏差。',[
  ['1431','1511','进度管理计划','先说清活动定义的粒度、计量单位和更新规则。'],
  ['1531','1612','活动清单','逐一找出装机、调试、试车之间的逻辑关系。'],
  ['1531','1712','活动清单','同一清单也用于逐项估算活动耗时。'],
  ['1631','1812','项目进度网络图','带着逻辑关系计算活动早晚日期，关注汇合点。'],
  ['1731','1812','持续时间估算','把各项历时连同估算依据与资源限制带入。'],
  ['2933','1812','资源日历','查同一位技师周一是否被同时分给两辆车。'],
  ['1831','1911','进度基准','用获批的进度模型比对实际进展。当前进度计划还会随执行情况更新。']]],
 ['钱从估算走到预测','屏幕报价确定了，安装费要另付。项目可以按屏幕价格请款吗？','一条成本估算如何影响项目预算与资金需求？','成本基准含应急储备，项目预算另含管理储备。拨款安排和实际花费都不能直接替代挣值。',[
  ['2031','2111','成本管理计划','统一计量单位、估算口径、精度和阈值。'],
  ['2131','2213','成本估算','补上运输和安装支出，核对是否重复，再按层汇总。'],
  ['2231','2311','成本基准','按批准的分时预算衡量执行情况。'],
  ['2232','2312','项目资金需求','检查总资金和分期供给的约束。'],
  ['2332','0512','成本预测','把新估的完工总成本送去研判整体资金和目标。']]],
 ['如何让同一缺陷少出现','断网重连总会重复登记，改过两次代码仍然复发。','测试、找流程原因和客户验收分别用什么证据？','控制质量取得检查数据。管理质量分析流程缺口，推动改进。再次测试后仍需按约定正式验收。',[
  ['2432','2612','质量测量指标','先把重连后不得重复登记写成可检查的要求。'],
  ['2632','2512','质量控制测量结果','检查结果显示重连时重复登记，倒查测试流程为何遗漏。'],
  ['2532','2612','测试与评估文件','补上断网与重连步骤，再依据新清单回归测试。'],
  ['2531','1212','质量报告','把未解决事项、影响与建议带给验收人，协助判断能否接收。']]],
 ['需要资源与实际到位','计划里写着两名技师、两套工具。到现场只有一套工具。','人与实物都交给控制资源过程处理吗？','人和实物在获取后分开管理。团队需要培养、反馈和冲突管理，实物侧重分配、使用和释放。',[
  ['2731','2811','资源管理计划','确定计量、估算和分类规则。'],
  ['2831','2912','资源需求','把所需能力、数量和时段交给资源协调方落实。'],
  ['2932','3012','项目团队派工单','带着具体名单安排协作训练。'],
  ['3031','3114','团队绩效评价','根据评价和观察处理协作问题，辅导具体成员。'],
  ['2931','3212','物质资源分配单','回到实物分支，对照登记的工具数和现场领用数，查清缺口。']]],
 ['一场雨牵动几个过程','暴雨可能导致晚点，要不要预订备用车？','先排优先级和估计整体目标受影响的概率有何区别？','定性分析用于排优先级，定量分析按需选用。应对有计划、执行、复核三个环节。查看登记册的版本能串起这些判断。',[
  ['3631','3711','风险管理计划','确定分类口径、角色、尺度与报告要求。'],
  ['3731','3812','风险登记册','登记可能事件及原因、后果，评估优先级和紧迫性。'],
  ['3831','3912','风险登记册','必要时用更新后的资料建立模型，估计整体工期或费用分布。'],
  ['3732','4012','风险报告','并行查看整体暴露及主要风险，结合最新分析结果选择措施。'],
  ['4033','4112','风险登记册','把触发条件、责任人和应对行动交给执行人员。'],
  ['4132','4212','风险登记册','核对已执行的动作和实际效果，识别新风险。']]],
 ['采购如何走到收尾','设备已送达，供应商发票还在等待核对。','收货单能证明合同已经关闭吗？','先明确采购要求和选择依据，再按协议验收、付款、解决索赔并归档。合同关闭只是项目收尾要核实的一部分。',[
  ['4333','4413','采购工作说明书','让卖方看清货物、服务、测试和交付要求。'],
  ['4337','4413','供方选择标准','依据事前公开的标准评审候选卖方。'],
  ['4432','4514','协议','按合同约定衡量履约，核实变更、验收、付款和索赔。'],
  ['4532','0717','采购文档','更新后的合同、支付、检验等记录在收尾时复核，并按要求归档。']]],
 ['从识别到真正参与','新站点占用商店卸货区，店主每次都来开会，仍然反对。','会议签到能证明参与程度达标吗？','确认受影响的人，识别当前与期望的差距，落实参与行动，最后看态度和行为有没有改变。',[
  ['0131','4612','项目章程','从项目目的和主要责任人起步，再找实际受影响的居民和商户。'],
  ['4631','4713','干系人登记册','分析诉求和影响，决定如何邀请试走、收集反馈。'],
  ['4731','4811','干系人参与计划','请相关各方共同核对站点和卸货时段。'],
  ['4731','3312','干系人参与计划','同步设计沟通安排，按对象选合适的内容与渠道。'],
  ['3331','4911','沟通管理计划','复查沟通是否支持参与目标，并用商户实际反馈评估态度变化。']]]
 ].map(([name,lead,question,conclusion,steps],i)=>{
   const parse=s=>topic('P'+s.slice(0,2)+'-'+s[2]+'-'+s.slice(3));
   const items=steps.map(([a,b,title,reason])=>({a:parse(a),b:parse(b),title,reason}));
   return {id:'r'+(i+1),name,lead,question,conclusion,items,rows:uniq(items.flatMap(v=>[v.a,v.b]))}
 });
const tabbar=key=>`<nav class="pmNav wvNav" aria-label="过程拆解">${refs.map(([k,t,ic])=>href(base+(k?'/'+k:''),I(ic,16)+t,k===key?'active':'',k===key?'aria-current="page"':'')).join('')}</nav>`;
 const actionRow=(f,use='')=>`<div class="buttons">${href(viewPath(f),I('circle-play',16)+' '+(db.pmVAt[f.p.id]?'续播 '+fmt(db.pmVAt[f.p.id]):'看动画'),'btn '+(use==='watch'?'primary':''))}${href(procPath(f),'读讲义','btn '+(use==='read'?'primary':''))}${href(path(f.one),'做情境题','btn')}</div>`;
 const totals=a=>a.filter(done).length;
 const nextTask=()=>{
  const last=lookup.get(db.pmVLast);
  if(!last||!done(last)||due(last))return last||cases[0];
  const i=all.indexOf(last);
  return first([...all.slice(i+1),...all.slice(0,i+1)].filter(o=>!done(o)||due(o)))||last
 };
 function classRow(f){
  const {p,group,rows}=f;const c=rows.map(word),ind=totals(rows),fill=totals(c),watch=db.pmVAt[p.id];
  return `<div class="wvClass">
   ${href(procPath(f),`<span class="wvCode">${p.section}</span><span><b>${esc(p.name)}</b><small>${group}　·　${esc(p.title)}</small></span>`,'wvClassTitle')}
   <div class="wvCount" title="输入 ${f.cols[0].length}，工具与技术 ${f.cols[1].length}，输出 ${f.cols[2].length}">${f.cols.map((a,i)=>href(setPath(unitPath(f.buckets[i][0])),a.length,'wvSize','aria-label="'+labels[i]+' '+a.length+' 项"')).join('')}</div>
   ${href(setPath(p.id),`<span>识别 ${ind}　默写 ${fill}</span>${meter(ind+fill,2*rows.length)}`,'wvDone')}
   ${href(viewPath(f),I('circle-play',17)+' '+(watch?'续播':duration(f.seconds)),'minor wvTime','aria-label="观看'+esc(p.name)+'时长'+duration(f.seconds)+'"')}
  </div>`
 }
 const chapterOptions=[['','全部领域'],...chapters.map(n=>[''+n,n+' '+PM.titles[n]])];
 const groupOptions=[['','全部过程组'],...atlasArt.groups.map((g,i)=>['g'+i,g+'过程组'])];
 const preset=['all','miss','due','fresh','weak','saved','notes','draft'];
 const filtered=()=>films.filter(f=>(!state.wvChapter||f.p.chapter===+state.wvChapter)&&(!state.wvGroup||'g'+f.op===state.wvGroup)&&
  (!preset.includes(state.wvStatus)||byProc.get(f.p.id).some(filters[state.wvStatus]))&&matches(f,state.wvQuery));
 function catalog(){
  const fs=filtered(),q=keyClean(state.wvQuery),row=state.wvQuery?terms.filter(t=>match(t.qry,state.wvQuery)).sort((a,b)=>(a.qry!==q)-(b.qry!==q)||b.entries.length-a.entries.length):[];
  const shown=fs.reduce((k,f)=>k+f.rows.length,0);
  const h=`<div class="row between wvCatalogHead"><b>${fs.length} 个过程</b><small>${shown} 项　·　列数依次为输入、工具与技术、输出</small></div>`;
  const hit=row.length?`<div class="wvTags"><span>按词查看</span>${row.slice(0,6).map(t=>keyword(t.name)).join('')}</div>`:'';
  return hit+h+(fs.length?chapters.map(n=>{
   const a=fs.filter(f=>f.p.chapter===n);if(!a.length)return '';
   return `<section class="wvClassBlock"><div class="row between"><h3>第 ${n} 章　${PM.titles[n]}</h3>
     <div class="buttons">${href(setPath('c'+n),'全章练习','minor')}${href(paperPath('c'+n),'选印','minor')}</div></div>${a.map(classRow).join('')}</section>`
  }).join(''):empty('没有匹配的过程。可换一个关键词，或取消部分筛选。',`<button class="btn" data-act="wvReset">清空筛选</button>`))
 }
 actions.wvReset=()=>{for(const k of ['wvQuery','wvChapter','wvGroup','wvStatus'])delete state[k];render(false)};
 const suggestRoutes=()=>traces.slice(0,4).map(r=>href(base+'/route/'+r.id,r.name+`<small>${r.items.length} 处交接</small>`,'pmPair')).join('');
 function home(){
  const next=nextTask(),f=film(db.pmVWatch)||next.f||films[0],{p}=f,c=count(all);
  const start=db.pmVAt[p.id]||0;
  return pmHead('process','过程拆解','第 8–17 章 · 十大管理的 49 个过程。按总表归类，回到教材正文理解每个条目的用法。')+
   `<section class="panel wvLead"><div class="wvLeadCopy"><div class="wvMeta">${I('book-marked',16)} 流动图书馆　/　${db.pmVWatch?'上次观看':'从这里开始'}　/　${p.section}　${esc(p.name)}</div>
     <h2>${esc(p.title)}</h2><p>${esc(p.decision)}</p>${actionRow(f,'watch')}
     <small>本节 ${duration(f.seconds)}　·　${p.lines.length} 条线索　·　${start?'上次看到 '+fmt(start):'情境判断、推演、逐项练习与复述'}</small></div>
     <div class="wvScenePreview">${href(viewPath(f,'view'),art.svg(f,f.scenes[2].stop-1,{hideSub:true}),'wvSceneCard','aria-label="查看'+esc(p.name)+'图解"')}</div>
   </section>${tabbar('')}
   <div class="pmGrid wvWrap"><section class="panel wvCatalog">
    <div class="wvCatalogTools">${queryBox('wvQuery','搜过程、条目、关键词或教材页码')}
     ${select('wvChapter',chapterOptions,state.wvChapter||'','知识领域')}${select('wvGroup',groupOptions,state.wvGroup||'','过程组')}
     ${select('wvStatus',preset.map(s=>[s,s==='all'?'全部状态':names[s]]),state.wvStatus||'all','复习状态')}<button type="button" data-act="wvReset" class="minor">重置</button></div>
    <div id="wvCatalog" aria-live="polite">${catalog()}</div>
   </section><aside class="stack pmAside">
    <section class="panel pmData wvGoal"><div class="row between"><h2>我的练习</h2>${href(base+'/report','查看记录','minor')}</div>
    ${[cases,choices,words].map((a,i)=>`<div class="wvMeter"><span>${types[i]}</span>${meter(totals(a),a.length)}<small>${totals(a)} / ${a.length}</small></div>`).join('')}
    ${href(path(next),I('brain',15)+' '+(db.pmVLast?'继续练习':'开始判断')+' · '+esc(next.f.p.name),'btn primary small')}
    <div class="buttons">${c.no?href(setPath('miss'),'待订正 '+c.no,'minor'):''}${c.due?href(setPath('due'),'到期 '+c.due,'minor'):''}</div></section>
    <section class="panel pmData"><h2>顺着文件学</h2><p>追踪一道案例中，谁产出、谁使用、谁更新。</p>${suggestRoutes()}${href(base+'/route','查看 12 条路线','minor')}</section>
    <section class="panel pmData"><h2>易混过程</h2>${pairLinks(4)}<div class="wvTags">${hot.slice(0,7).map(t=>keyword(t)).join('')}</div></section>
    <section class="panel pmData"><h2>关于本组课</h2><p>49 节共约 ${pmLong(totalTime)}，每节开头有 3 段普通话合成讲解，共约 ${Math.round(voiceTime/60)} 分钟，配中文字幕。其余为动画演示、留时练习和静音板书。可选连续播放或只看讲解。</p>
    <p>流动图书馆为虚构的练习项目。每题给出的金额、日期与条件独立。教材用印刷页码，所给 PDF 页码加 15。</p>
    <div class="buttons">${bookBtn('下载讲义','btn small')}${mdBtn('all')}</div></section></aside></div>`
 }
 const pairs=[
  [25,26,'流程会不会反复漏检，还是这次产品合格了吗？','管理质量关注流程和预防，能改进测试文件。控制质量按标准检查具体结果，留下测量记录和核实的成果。'],
  [26,12,'测试主管签字，能当作客户签收吗？','先分清签字人的权限和动作。检查技术正确性得到核实的成果，客户或发起人正式接受后才有验收的成果。'],
  [5,6,'周报已写明超支，就能调整成本基准吗？','监控项目工作汇总分析并形成报告或提出请求。实施整体变更控制综合评估，按授权决定是否批准并跟踪落实。'],
  [18,19,'挪动一次任务，批准的日期也得跟着改吗？','制订计划时形成可行进度和获批基准。控制时比较实际并预测，排程的日常更新与基准变更适用的权限不同。'],
  [9,10,'被访者提过的功能都要开发吗？','收集需求要识别、记录和跟踪。定义范围要明确本期包含和排除什么，各有何验收条件。'],
  [11,15,'设备安装和“接通电源”处在同一层吗？','创建 WBS 逐层分解交付成果和工作，落到工作包。定义活动再找出完成工作包所需的具体行动。'],
  [12,13,'客户拒收与擅自加功能各该查哪条线？','确认范围取得正式验收并记录拒收原因。控制范围分析与基准的差异，管理范围变更，防止蔓延。'],
  [21,22,'单项报价何时才能用于考核？','估算成本先量化所需费用并说明依据。制定预算再汇总、按时间分配并获得批准，管理储备单列。'],
  [22,23,'拨款分期与实际用款怎么核对？','制定预算形成成本基准和项目资金需求。控制成本以完成的工作价值对照实际支出，结合预测判断是否需要行动。'],
  [28,29,'两名技师的需求等于两位员工已到岗吗？','估算确定种类和数量。获取落实人员和实物，明确分配单、派工单和资源日历。'],
  [30,31,'设计团体训练和处理两人争执如何区分？','建设团队发展能力和协作环境。管理团队跟踪表现、提供反馈、解决问题并管理团队变化。'],
  [31,32,'人缺岗和设备少了一台算同一类问题吗？','管理团队处理人员和团队问题。控制资源聚焦分配给项目的实物是否到位、如何使用、何时释放。'],
  [34,35,'文件已发出，还需要查什么？','管理沟通处理信息的生成、分发、存储等活动。监督沟通检查信息需求是否得到满足，必要时调整办法。'],
  [38,39,'把某风险排第一，能说明预算够用的概率吗？','定性分析按概率、影响与其他特性排序。定量分析按需建模，估计多项不确定性对整体目标的联合作用。'],
  [40,41,'把备用车写进登记册，就算措施已实施吗？','规划选择措施、触发条件和责任。实施关注责任人是否按约定调车，是否落实了行动。'],
  [41,42,'备用车开出了，就能断定风险受控吗？','实施要落实应对。监督要检查实际效果、剩余风险、新风险和过程有效性。'],
  [43,44,'采购工作说明书与签订协议的用途一样吗？','规划阶段明确买什么、怎样采购和选择供方。实施阶段获取卖方应答、选定卖方并签约。'],
  [45,7,'采购完成与项目结束是不是同一件事？','控制采购处理合同关系、绩效、索赔和合同关闭。项目收尾还要核实总体验收、移交、评估与归档。'],
  [46,47,'把商户姓名记下后，还缺哪一步？','识别时登记受影响的人，分析其利益和影响力。规划参与还需比较当前与期望状态，确定参与办法。'],
  [48,49,'参加了十次会议，为什么还不能说他支持？','管理参与着重沟通、协作和处理问题。监督参与检查关系变化和策略效果，应以反馈及行为等证据判断。']
 ];
 const pairFor=f=>{const i=f.p.num,a=pairs.find(r=>r[0]===i||r[1]===i);return nOf(a?a[0]===i?a[1]:a[0]:i===49?48:i+1)};
 const pairLinks=(n=pairs.length)=>pairs.slice(0,n).map(([a,b])=>href(pairPath(nOf(a).p.id,nOf(b).p.id),esc(nOf(a).p.name+' 与 '+nOf(b).p.name),'pmPair')).join('');
function evidenceLinks(f,cls='pmPair'){
  const {p,grid}=f;
  return linked([
   ['itto/pr'+(p.num-1),'遮住三栏默写'],
   [pmAtlas.path(grid.o),grid.o.tag+'　数据流图'],
   [pmAtlas.path(grid.table),'表 '+p.table+'　过程总表'],
   [pmAtlas.matrixURL(p.id),'过程组与知识领域定位'],
   [pmEvidence.path(grid.c),'案例联训 · 换个项目试一试'],
   [pmPageIndex(p.tablePage),'总表原页 · 第 '+p.tablePage+' 页'],
   ['major/syllabus/'+p.chapter+'/'+pmDash(p.section),'考试大纲 · '+p.section]
  ],cls)
 }
 function routeLinks(f){
  return traces.filter(t=>t.rows.some(o=>o.f===f)).map(t=>href(base+'/route/'+t.id,esc(t.name),'pmPair')).join('')
 }
 function procAside(f){
  const {p}=f,g=pairFor(f);
  return `<aside class="stack pmAside"><section class="panel pmData">
    <h2>切换过程</h2>${selectProc('wvJump','','选择过程',f)}
    <div class="buttons wvPager">${nOf(p.num-1)?href(procPath(nOf(p.num-1)),'上个过程','minor'):''}${nOf(p.num+1)?href(procPath(nOf(p.num+1)),'下个过程','minor'):''}</div>
    ${href(pairPath(p.id,g.p.id),'和「'+esc(g.p.name)+'」对照','pmPair')}</section>
    <section class="panel pmData"><h2>回到教材</h2>
    ${f.buckets.map(([a])=>pmUnit(a.u,a.code+'　'+labels[a.col],'pmPair')).join('')}
    ${evidenceLinks(f)}</section>
    <section class="panel pmData"><h2>文件交接</h2>${routeLinks(f)}</section>
    <section class="panel pmData"><h2>课后练习</h2><p>线索题各自独立，以当题的条件为准。</p><div class="buttons">
    ${linkSet(p.id,1)}${linkSet(p.id,2)}${href(paperPath(p.id),'本节选印','btn small')}${mdBtn(p.id,'本节 Markdown')}</div></section>
   </aside>`
 }
 const decision=(f,why=true)=>`<div class="wvDecision"><b>${esc(f.p.decision)}</b>
  ${f.options.map((t,j)=>`<p>${j?'B':'A'}　${esc(t)}</p>`).join('')}
  ${why?`<details><summary>核对判断与理由</summary><p><strong>选 ${f.p.idx?'B':'A'}</strong>　${esc(f.p.why)}</p></details>`:''}</div>`;
 function figure(f){
  const [kind,headline,items]=f.p.figure;
  return `<div class="wvFigure"><h3>${esc(headline)}</h3>
   <div class="wvFigureGrid ${items.length===4?'wvFour':''}">${items.map(([a,b,z])=>`<div><small>${esc(a)}</small><strong>${esc(b)}</strong>${kind==='scale'?`<span class="wvBar"><i style="width:${100*z/Math.max(...items.map(x=>x[2]))}%"></i></span>`:''}</div>`).join('')}</div></div>`
 }
 function anchorBoxes(f){
  return `<div class="wvChain">${f.anchors.map(({line:l,label},i)=>href(readPath(rowFor(l)),`<small>${labels[i]}</small><b>${esc(l.title)}</b><span>${esc(label)}</span>`,'wvBlock')).join('')}</div>`
 }
 const facts=(o,bold=true)=>`<p class="wvReason">${bold?expr(o.l.answer):esc(art.clean(o.l.answer))}</p>
   ${o.l.tags.length?`<div class="wvTags"><span>正文要点</span>${o.l.tags.map(t=>keyword(t)).join('')}</div>`:''}`;
 const contextual=(o,ctx='')=>`<div class="buttons wvFoot">${href(path(ask(o),ctx),'认条目','btn small')}${href(path(word(o),ctx),'默写','btn small')}
    ${href(play(o),I('circle-play',15)+' '+fmt(o.scene.start/12),'minor')}${pageLinks(o)}${pdfLink(o,true)}</div>`;
 function cell(o,fixed=false){
  return `<article class="wvEntry"><div class="row between"><h3><span>${pad(o.ix)}</span>　${esc(o.l.title)}</h3>
    <div class="buttons">${href(termPath(o.l.title),'查出处','minor')}${!fixed?href(readPath(o),'单项详解','minor'):''}${heart(o.id)}</div></div>
    <p class="wvHint">${esc(o.hint)}</p>${facts(o)}${contextual(o)}</article>`
 }
 function proc(f,j){
  const {p,rows}=f;
  let mode=['1','2','3'].includes(j)?+j-1:-1;
  return hub('course',esc(titleOf(f)),full(f)+'　·　'+p.id+'　·　共 '+rows.length+' 项',href(viewPath(f,mode<0?'':f.buckets[mode][0].scene.key),I('circle-play',17)+(mode<0?' 观看本课':' 看本栏动画'),'btn primary'))+
   `<div class="pmGrid wvWrap"><div class="stack">
    <section class="panel wvOpening"><div class="row between"><h2>${esc(p.title)}</h2>${href(path(f.one),'作答并计分','minor')}</div>
     ${decision(f)}${figure(f)}
     <div class="wvMini"><b>从三栏各选一条，说说怎样处理</b>${href(viewPath(f,'chain'),'播放推演','minor')}</div>${anchorBoxes(f)}
    </section>
    <section class="panel wvCourse" id="wvCourse">
     <div class="wvModes buttons">${[[-1,'完整讲义'],...labels.map((s,i)=>[i,s+' '+f.buckets[i].length])].map(([k,s])=>href(procPath(f)+(k>=0?'/'+(k+1):''),s,'btn small'+(k===mode?' primary':''),k===mode?'aria-current="page"':'')).join('')}</div>
     <p class="wvText">一级条目对应表 ${p.table}。正文要点列出用法、常见文件或例子，点击词条可查其他过程。各条的数字条件独立。</p>
     ${f.buckets.map((a,i)=>mode>=0&&mode!==i?'':`<div class="wvColumn">
       <div class="row between"><h2>${a[0].code}　${labels[i]}</h2>
       <div class="buttons">${pmUnit(a[0].u,'教材讲义','minor')}${href(setPath(unitPath(a[0])),a.length+' 条练习','minor')}</div></div>
       ${a.map(o=>cell(o)).join('')}</div>`).join('')}
    </section>
    <section class="panel wvSummary">${recordRow(collection(p.id))}</section>
   </div>${procAside(f)}</div>`
 }
 function read(o){
  const {f,l,u,scene}=o,i=o.slot-1,t=termOf(l.title),a=f.rows;
  const prev=a[i-1],next=a[i+1];
  return hub('read',esc(l.title),titleOf(f)+'　·　'+o.code+' '+o.label+'　·　教材第 '+o.pg+' 页',href(play(o),I('circle-play',16)+' 观看这一条','btn primary'))+
   `<div class="pmGrid wvWrap"><div class="stack">
    <section class="panel wvRead"><div class="row between">${back(f)}${href(procPath(f)+'/'+(o.col+1),labels[o.col]+'全栏','minor')}</div>${cell(o,true)}
    <div class="wvRule"><b>在其他过程里怎么用</b>${href(termPath(l.title),'逐处比对 · '+t.entries.length+' 条','minor')}</div>
    ${t.groups.map((ls,j)=>{
     const a=ls.filter(x=>x!==o);return a.length?`<div class="wvTags"><span>${groupLabels[j]}</span>${a.slice(0,6).map(x=>href(readPath(x),esc(x.f.p.name),'wvTerm')).join('')}${a.length>6?href(termPath(l.title),'另 '+(a.length-6)+' 条','minor'):''}</div>`:''
    }).join('')||'<p class="wvText">在本专题收录的 49 份过程清单和正文要点中，此词只在这一条单列。</p>'}
    <div class="wvPager buttons">${prev?href(readPath(prev),'上一条 · '+esc(prev.l.title),'minor'):''}${next?href(readPath(next),'下一条 · '+esc(next.l.title),'minor'):''}</div></section>
    <section class="panel wvOpening"><h2>换到项目里</h2>${decision(f)}${anchorBoxes(f)}</section>
    <section class="panel">${noteEditor(o.id,'记下本条与其他过程的区别…')}</section></div>${procAside(f)}</div>`
 }
 const verifyLabel=o=>o.kind===2?'核对默写':o.kind===1?'提交条目':'提交判断';
 const revealWord=o=>o.kind===2?`<b>参考词　${esc(o.key)}</b>`:`<b>参考选择　${esc(o.answer)}</b>`;
 function afterAnswer(o){
  const f=o.f;
  if(o.kind===0)return `<p>${esc(f.p.why)}</p>${figure(f)}${anchorBoxes(f)}
   <div class="buttons">${href(viewPath(f,'answer'),'看讲解','btn small')}${href(path(f.rows[0]),'接着认条目','btn small')}${pdfLink(o,true)}</div>`;
  const a=ask(o),term=termOf(a.l.title);
  return facts(a)+`<div class="buttons wvFoot">${href(path(o.kind===1?word(a):a),o.kind===1?'换成默写':'换成识别','btn small')}
    ${href(readPath(o),'本条讲义','minor')}${href(play(o),I('circle-play',15)+fmt(o.scene.start/12),'minor')}${pageLinks(a)}${pdfLink(o,true)}</div>
   <details><summary>查同一条目出现的位置</summary><p>含本题共 ${term.entries.length} 条。${href(termPath(a.l.title),'查看输入、输出和更新','minor')}</p></details>`
 }
 function navQuestion(o,c,after=false){
  const a=variants(c,o.kind),idx=a.indexOf(o),r=lookup.get(o.id),left=a.filter(t=>t!==o);
  const next=idx>=0&&idx<a.length-1?a[idx+1]:after&&c.multi?first(left):null;
  const dest=next||(!after&&idx===-1?first(a):null);
  const end=after&&!dest;
  return `<div class="buttons wvPager">${idx>0?href(path(a[idx-1],c.k),'上一题','minor'):''}
   ${end?href(base+'/report','看练习记录','btn primary small'):dest?href(path(dest,c.k),after?'下一题':'跳过这题','btn small'+(after?' primary':'')):href(setPath(c.k),'本组题目','minor')}</div>`
 }
 function exercise(o,ctx){
  const {f,kind}=o,p=f.p,g=collection(ctx),c=g&&(g.a.includes(o)||!g.multi&&g.a.includes(ask(o)))?g:collection(kind===0?'case':o.proc);
  const a=variants(c,kind),idx=a.indexOf(o),v=options(o,status(o)?.attempts||0),last=db.reviews[o.id];
  const prompt=kind===2?`<p class="wvFocus">${esc(o.l.title)}</p>`:'';
  const fill=kind===2?`<p class="wvBlank">${tagline(o.l.answer)}</p>
   <label for="wvAnswer">补出关键词或数值</label><div class="wvType"><input data-store="drafts" data-id="${o.id}" id="wvAnswer" value="${esc(db.drafts[o.id]||'')}" placeholder="填写空白处" autocomplete="off" maxlength="120"></div>`:
    `<fieldset class="wvOpts"><legend>${kind?'从本过程的「'+labels[o.col]+'」中，选择最贴合线索的一级条目。':'选出更合适的处理办法。'}</legend>
    ${v.map((s,i)=>`<label><input type="radio" name="wvOpt" value="${esc(s)}"${s===db.drafts[o.id]?' checked':''}><span>${String.fromCharCode(65+i)}</span>${esc(s)}</label>`).join('')}</fieldset>`;
  return hub('quiz',esc(types[kind]+' · '+p.name),full(f)+'　·　'+esc(c.name),href(setPath(c.k),'本组题目','btn'))+
   `<div class="pmGrid wvWrap" id="wvExercise" data-key="${o.id}" data-set-name="${c.k}"><div class="stack">
    <section class="panel wvAsk"><div class="row between"><span class="wvMeta">${idx+1} / ${a.length}　·　${kind?o.code+' '+labels[o.col]:'流动图书馆　'+p.title}</span>
     <div class="buttons"><small id="wvState">${progress(o)}</small>${heart(o.id)}</div></div>
     ${meter(idx+1,a.length)}${prompt}<h2>${esc(o.hint)}</h2>
     <form id="wvTask">${fill}
      <div class="buttons wvSubmit"><button class="btn primary" type="submit">${verifyLabel(o)}</button><button class="minor" type="button" id="wvSkip">不会，查看解析</button></div>
      <p role="status" class="wvText" id="wvValidation"></p></form>
     <section id="wvFeedback" tabindex="-1" hidden>
      <div class="wvNote" id="wvScore" role="status"></div>
      <div id="wvSelf" hidden><p>词义相同也可能有不同写法。对照解析后再记录本题。</p><div class="buttons"><button class="btn primary small" data-wv-mark="0">需要订正</button><button class="btn small" data-wv-mark="1">同义，已掌握</button></div></div>
      ${revealWord(o)}${afterAnswer(o)}
     </section><div id="wvNext">${navQuestion(o,c)}</div>
    </section>
    <section class="panel">${noteEditor(o.id,'写下你选择的理由与易混点…')}</section>
   </div><aside class="stack pmAside"><section class="panel pmData"><h2>复习提醒</h2>
    <p>${kind===2?'先读案例线索，补出横线中的词。匹配到参考词或常见等价写法时会自动计分，其他写法请对照自评。':'选好再提交，或先跳过。选择「不会」会把题目放进错题本。'}</p>
    <p>${last?'上次'+(done(o)?'已通过':'需巩固')+'　计划复习 '+esc(last.next):'答对后从 3 天开始间隔复习，需订正的题明天再练。'}</p>
    ${last?`<details><summary>上次作答</summary><p>${esc(last.typed||'未作答')}</p></details>`:''}
    <p>${kind?'本题数值以题内条件为准。':'所列情境均为教学示例。'}</p>${href(base+'/report','三类练习进度','pmPair')}${back(f,'返回过程讲义')}</section>
   <section class="panel pmData"><h2>练习模式</h2>
    ${kind?href(path(kind===1?word(o):ask(o),c.multi?o.proc:c.k),kind===1?'改练本条默写':'改练本条识别','pmPair'):''}
    ${href(setPath(o.proc),p.name+' · '+f.rows.length+' 条','pmPair')}${href(setPath('case'),'49 道情境判断','pmPair')}
   </section></aside></div>`
 }
 function bindExercise(box){
  const o=lookup.get(box.dataset.key),ctx=box.dataset.setName,form=$('#wvTask'),area=$('#wvFeedback'),info=$('#wvScore'),msg=$('#wvValidation'),pin=$('#wvState');
  const input=$('#wvAnswer'),opts=$$('input[type="radio"]',form),self=$('#wvSelf');
  let seen=false,graded=false,typed='';
  if(db.pmVLast!==o.id){db.pmVLast=o.id;save()}
  for(const b of opts)b.onchange=()=>{if(b.checked){db.drafts[o.id]=b.value;save();msg.textContent=''}};
  const record=(pass,mode='')=>{
   if(graded)return;
   graded=true;
   const next=grade(o,pass,typed);
   pin.textContent=progress(o);
   self.hidden=true;info.classList.toggle('wvIncorrect',!pass);
   info.innerHTML=`<strong>${pass?mode||'回答正确':'已记入错题本'}</strong><span>${next} 再练</span>`;
   $('#wvNext').innerHTML=navQuestion(o,collection(ctx),true)+`<div class="buttons">${href(path(o,ctx),'再练一次','minor')}${href(base+'/report','复习记录','minor')}</div>`
  };
  const evaluate=skip=>{
   if(seen)return;
   typed=(input?.value||opts.find(b=>b.checked)?.value||'').trim();
   if(!typed&&!skip){msg.textContent=input?'请先填写答案。':'请先选择一项。';(input||opts[0])?.focus();return}
   if(skip)typed='';
   msg.textContent='';seen=true;
   for(const e of form.elements)e.disabled=true;
   $('.wvSubmit',form).hidden=true;area.hidden=false;
   for(const e of opts){
    e.closest('label').classList.toggle('wvRight',accept(o,e.value));
    e.closest('label').classList.toggle('wvWrong',!skip&&e.checked&&!accept(o,e.value))
   }
   const good=!skip&&accept(o,typed);
   if(!skip&&!good&&o.kind===2){
    info.textContent='和参考词不同，请核对意思后记录。';self.hidden=false;
    for(const b of $$('[data-wv-mark]',self))b.onclick=()=>record(+b.dataset.wvMark===1,'自评通过')
   }else record(good);
   area.focus({preventScroll:true});area.scrollIntoView({block:'nearest'})
  };
  form.onsubmit=e=>{e.preventDefault();evaluate(false)};
  $('#wvSkip').onclick=()=>evaluate(true)
 }


Object.assign(db,{pmVAt:{}});console.log(proc(films[0]).length,read(choices[0]).length,exercise(choices[0]).length,exercise(words[140]).length,exercise(cases[22]).length);
console.log(hot.filter(s=>!termOf(s)),traces.map(t=>collection(t.id).rows.length));
console.log(terms.filter(t=>t.name.includes('更新')).length);
for(const o of choices){let c=options(o);if(!c.includes(o.answer)||new Set(c).size!==4)console.log(o.k,'bad options')};
console.log(art.pg(123,123),pmAtlas.path(films[0].grid.o));
})();
