
'use strict';
/* 信息系统项目管理师 · 海岛联票。以教材目标为索引，用虚构数据核实判断。
   原题与变式单独记分。开放推演不改变成绩，写作只收自评。 */
const pmBoard=(()=>{
 const base='major/board',book='major-board',pdf=pmPrintData[book],art=boardArt;
 const {calculate,preset,num,rnd}=boardMath,films=pmBoardSource.map(art.toMovie),fmt=pmClock;
 const totalTime=sum(films.map(f=>f.ff))/12,voiceTime=sum(films.map(f=>f.voice)),nOf=n=>films[n-1];
 const otherNames=['课内题','变式一','变式二','写作','复述'];
 const film=k=>films.find(f=>f.p.id===k),all=[],questions=[],writing=[],main=[],lookup=new Map(),groups=new Map();
 const byCode=new Map(),byPage=new Map(),byScope=new Map(),byTable=new Map(),byProc=new Map();
 function put(map,k,v){if(!map.has(k))map.set(k,[]);map.get(k).push(v)}
 function register(f,g,kind,u,calc){
  const k=g?.id||f.p.id,id='pmb-'+k+'-'+kind;
  const title=(g?g.id+' '+g.title:f.p.name)+' · '+otherNames[kind];
  const o={id,k,kind,f,g,u,title,calc,n:18,board:true,prompt:g?kind===3?g.prompt:calc.desc+'　'+g.ask:f.p.prompt};
  lookup.set(id,o);all.push(o);(kind>2?writing:questions).push(o);
  return o
 }
 for(const f of films){
  const {p}=f;
  f.units=[1,2,3].map(n=>pmFind(p.section+'.'+n));
  f.items=[];f.tasks=[];f.recall=register(f,null,4,f.units[2]);byTable.set('t'+p.table,f);
  for(let i=0;i<p.goals.length;i++){
   const g=p.goals[i],u=f.units[2],row=[0,1,2,3].map(k=>register(f,g,k,u,k===3?null:k===0?g.calc:calculate(g,preset(g,k))));
   const o=row[0];
   groups.set(g.id,row);main.push(o);f.items.push(o);f.tasks.push(...row.slice(0,3));
   put(byScope,p.section,o);put(byPage,g.page,o);put(byProc,g.p,o);
   const scene=f.scenes.find(s=>s.key===g.id);
   for(const x of row){x.scene=scene;x.row=row}
  }
  for(const u of f.units)byCode.set(u.code,f)
 }
 const topic=(k,i=0)=>groups.get(k)?.[i],goal=g=>topic(g.id),titleOf=f=>f.p.section+'　'+f.p.name;
 const word=k=>film(k)?.recall||topic(k,3);
 const procPath=f=>base+'/'+f.p.id,viewPath=(f,key='')=>base+'/watch/'+f.p.id+(key?'/'+key:'');
 const play=o=>viewPath(o.f,o.g?.id||'end');
 const path=o=>o.kind>2?base+'/write/'+o.k:base+'/'+o.k+(o.kind?'/'+o.kind:'');
 const simPath=(o,ab)=>base+'/sim/'+o.k+(ab?'/'+ab.join('_'):'');
 const paperPath=(k='all',mode='')=>base+'/paper/'+k+(mode?'/'+mode:'');
 const table=f=>pmAtlas.get('t'+f.p.table);
 const more=f=>href(pmAtlas.path(table(f)),'表 '+f.p.table+' · 目标与检查方法','pmPair');
 const tableNo=o=>'表 '+o.f.p.table+'　·　第 '+o.g.page+' 页';
 const status=o=>db.results[o.id],done=o=>!!status(o)&&!status(o).miss,miss=o=>!!status(o)?.miss;
 const due=o=>db.reviews[o.id]?.next<=dateKey(),emptyGrade=o=>!status(o),draft=o=>!!db.drafts[o.id]?.trim(),pin=o=>!!db.stars[o.id];
 const progress=o=>miss(o)?'待订正':due(o)?'到期':done(o)?status(o).wrong?'已订正':'已通过':draft(o)?'有草稿':'未练习';
 const count=a=>({yes:a.filter(done).length,no:a.filter(miss).length,due:a.filter(due).length,left:a.filter(emptyGrade).length});
 const first=a=>a.find(miss)||a.find(due)||a.find(draft)||a.find(emptyGrade)||a[0];
 const summary=a=>a.filter(done).length+' / '+a.length;
 const study=a=>a.filter(o=>o.kind<3),self=a=>a.filter(o=>o.kind>2),unique=a=>uniq(a.map(o=>o.row?.[0]).filter(Boolean));
 const filters={all:['全部练习',()=>true],basic:['课内题',o=>o.kind===0],extra:['数字变式',o=>o.kind>0&&o.kind<3],
  miss:['待订正',miss],due:['到期复习',due],todo:['未练习',emptyGrade],saved:['已收藏',pin],draft:['有草稿',draft],
  math:['计算待订正',o=>o.kind<3&&miss(o)&&last(o).bits.slice(0,2).includes(false)],
  choice:['判断待订正',o=>o.kind===0&&miss(o)&&last(o).bits[2]===false],ok:['已通过',done]};
 const opts=Object.entries(filters).map(([k,v])=>[k,v[0]]);
 function choose(k='all'){
  if(Object.hasOwn(filters,k))return questions.filter(filters[k][1]);
  if(film(k))return film(k).tasks;
  if(groups.has(k))return topic(k).row.slice(0,3);
  return []
 }
 const day=(n,d)=>main.filter(o=>d.list.includes(o.u));
 const refTitle=k=>film(k)?.p.name||topic(k)?.g.title||(Object.hasOwn(filters,k)?filters[k][0]:'全部练习');
 const nextTask=()=>{
  const lastItem=lookup.get(db.pmBLast);
  if(lastItem&&lastItem.kind<3&&!done(lastItem))return lastItem;
  return first(questions)
 };
 function grade(o,pass,typed){
  const prev=db.reviews[o.id],old=prev?.level||0;
  const level=pass?(prev?.day===dateKey()&&old?old:Math.min(5,old+1)):0,next=dateKey([1,3,7,14,30,60][level]);
  db.reviews[o.id]={day:dateKey(),typed,level,next};db.pmBLast=o.id;
  if(o.kind<3)delete db.drafts[o.id];
  rememberResult(o.id,pass,otherNames[o.kind]+(pass?'通过':'待巩固'));tick('board',o.id);
  return next
 }
 function parseNum(raw,unit){
  let s=String(raw??'').normalize('NFKC').trim().replace(/[−﹣–—]/g,'-');
  if(s.endsWith(unit))s=s.slice(0,-unit.length).trim();
  if(!/^[-+]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(s))return null;
  const v=Number(s.replaceAll(',',''));
  return Number.isFinite(v)&&Math.abs(v)<=1e12?v:null
 }
 const unpack=v=>{
  try{const a=JSON.parse(v);if(Array.isArray(a)&&a.length===3)return [String(a[0]??'').slice(0,42),String(a[1]??'').slice(0,42),[0,1,2].includes(a[2])?a[2]:-1]}catch{}
  return ['','',-1]
 };
 function mark(o,a){
  const c=o.calc,nums=c.tags.map((unit,i)=>parseNum(a[i],unit));
  const bits=c.values.map((v,i)=>nums[i]!=null&&rnd(nums[i])===v);
  if(o.kind===0)bits.push(a[2]===o.g.index);
  return {raw:a,nums,bits,right:bits.filter(Boolean).length,pass:bits.every(Boolean)}
 }
 const last=o=>mark(o,unpack(db.reviews[o.id]?.typed)),size=o=>o.kind===0?3:2;
 function points(a){
  const tried=a.filter(o=>status(o)),scores=tried.map(last),possible=sum(a.map(size)),attempts=sum(tried.map(size));
  const right=sum(scores.map(s=>s.right)),decisions=scores.filter(s=>s.bits.length===3);
  return {right,attempts,possible,choices:decisions.length,good:decisions.filter(s=>s.bits[2]).length}
 }
 function why(o,res,i){
  const c=o.calc,v=c.values[i],n=res.nums[i],unit=c.tags[i],close=x=>rnd(x)===v;
  if(res.bits[i])return '数值和符号正确。';
  if(n==null)return '尚未写出有效数值。';
  if(v&&close(-n))return '大小接近，方向相反。检查正负号和相减顺序。';
  if(unit==='%'&&v&&close(n*100))return '此处填百分数。比值要乘以 100，再写在百分号前。';
  if(unit==='个百分点'&&v&&close(n*100))return '百分点表示两个百分数的差。请把两项换成百分数再相减。';
  if(unit==='万元'&&v&&close(n/1e4))return '答案用万元。先把元换算成万元。';
  if(unit==='元'&&v&&close(n*1e4))return '答案用元。检查金额是否按万元填写。';
  if(c.tags[0]===c.tags[1]&&rnd(n)===c.values[1-i])return '这个数与另一空吻合，请核对两项的次序。';
  const other=o.row.slice(0,3).find(x=>x!==o&&x.calc.values[i]===rnd(n));
  if(other)return '这个数恰好是'+otherNames[other.kind]+'的结果。请代入本题参数重算。';
  return '按下方步骤重算，中间过程保留原值，最后再取两位小数。'
 }
const selector=(id,opts,val,label)=>`<label class="select"><select aria-label="${esc(label)}" id="${id}">${opts.map(([k,s])=>`<option value="${esc(k)}"${String(k)===String(val)?' selected':''}>${esc(s)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const selectProc=(id,color,label,cur)=>selector(id,films.map(f=>[f.p.id,titleOf(f)]),cur.p.id,label);
 const back=(f,txt='本节讲义')=>crumb(procPath(f),txt);
 const refs=[['','课程目录','library-big'],['list','练习册','clipboard-list'],['sim','改数推演','gauge'],['write','复述与写作','file-pen-line'],['report','复习记录','calendar-check'],['paper','选印讲义','printer']];
 const nav=key=>`<nav class="pmNav wvNav bdNav" aria-label="绩效推演">${refs.map(([id,caption,icon])=>href(base+(id?'/'+id:''),I(icon,16)+caption,id===key?'active':'',id===key?'aria-current="page"':'')).join('')}`+'</nav>';
 const hub=(key,title,summary,actions='',f)=>`<div class="row between pmBack">${f?back(f,f.p.name):crumb(base,'绩效推演')}${f?selectProc('bdCourse','','切换绩效域',f):href(pmAtlas.matrixURL('goals'),'39 项绩效目标','minor')}</div>`+heading(esc(title),esc(summary),actions)+nav(key);
 const bookBtn=(label='练习册 PDF',cls='btn')=>pmPDF(book,null,label,cls);
 const pdfPage=(o,ex=false)=>pdf.items[o.k]?.[+ex]||pdf.toc['w'+o.f.p.id];
 const pdfLink=(o,ex=false,name=ex?'图解':'题纸',cls='minor')=>pmPDF(book,[[pdfPage(o,ex)]],name,cls);
 const tocLink=(k,t,cls='minor')=>pmPDF(book,[[pdf.toc[k]]],t,cls);
 const mdBtn=(k,txt='讲义 Markdown')=>`<button class="btn small" type="button" data-act="bdExport" data-id="${k}">${I('download',15)}${txt}</button>`;
 const playerBtn=f=>href(viewPath(f),I('circle-play',16)+' '+(db.pmBAt[f.p.id]?'续播 '+fmt(db.pmBAt[f.p.id]):'播放 '+duration(f.seconds)),'btn primary');
 const variant=(o,cls='minor')=>href(path(o),otherNames[o.kind]+' · '+progress(o),cls);
 const actionRow=f=>`<div class="buttons">${playerBtn(f)}${href(procPath(f),'看讲义','btn')}${href(path(first(f.tasks)),'做练习','minor')}</div>`;
 const perDomain=f=>`<div class="bdQuick"><div class="row between"><strong>${esc(f.p.name)}</strong><small>${summary(f.tasks)} 组通过</small></div>${meter(f.tasks.filter(done).length,f.tasks.length)}</div>`;
 const sorted=(o)=>o.g.letters.map((idx,i)=>({letter:'ABC'[i],text:o.g.options[idx][0],why:o.g.options[idx][1],ok:idx===0}));
 const legend=o=>o.g.inputs.map(([n,u],i)=>n+' '+o.calc.ab[i]+u).join('　·　');
 const query=o=>[o.k,o.g.p,o.g.processName,o.g.page,o.g.concept,o.g.name,o.g.target,o.f.p.name,o.f.p.section,o.f.p.title,o.f.p.table,o.g.title,o.g.ask,o.calc.desc,o.calc.labels.join(' '),o.g.test,o.g.fallacy,o.g.action,o.g.prompt].join(' ');
 const rowHit=(o,q)=>String(q||'').trim().split(/\s+/).every(s=>match(query(o),s));
 function catalog(){
  const s=state.bdQuery||'';
  const keep=Object.hasOwn(filters,state.bdFilter)?filters[state.bdFilter][1]:filters.all[1];
  const rows=films.flatMap(f=>{
   if(state.bdDomain&&f.p.id!==state.bdDomain)return [];
   const a=f.items.filter(o=>o.row.slice(0,3).some(t=>rowHit(t,s)&&keep(t)));
   return a.length?[[f,a]]:[]
  });
  if(!rows.length)return empty('没有匹配的题目。','<button type="button" class="btn" data-act="bdClear">重置筛选</button>');
  return `<div class="row between bdHead"><small>${rows.length} 节　·　${sum(rows.map(x=>x[1].length))} 项目标</small><button class="minor" type="button" data-act="bdClear">重置筛选</button></div>`+
   rows.map(([f,a])=>{
    const {p}=f;
    return `<section class="bdDomain"><div class="bdCourseLine"><div>${href(procPath(f),`<b>${esc(titleOf(f))}</b>`,'link')}<small>${p.title}　·　表 ${p.table}</small></div>
      <div class="buttons">${href(viewPath(f),I('circle-play',16)+' '+duration(f.seconds),'minor')}${href(procPath(f),'讲义','minor')}</div></div>
      <div class="bdCaseGrid">${a.map(o=>{
       const v=o.row.slice(0,3).filter(t=>keep(t)&&rowHit(t,s)),x=first(v);
       return href(path(x),`<span>${o.k}　${esc(o.g.concept)}</span><strong>${esc(o.g.title)}</strong><small>${o.g.page} 页　·　${summary(o.row.slice(0,3))} 组通过${v.some(miss)?'　待订正':''}</small>`,'bdTile')
      }).join('')}</div></section>`
   }).join('')
 }
 actions.bdClear=()=>{delete state.bdQuery;delete state.bdFilter;delete state.bdDomain;render(false)};
 function stats(a){
  const s=points(a),c=count(a);
  return `<div class="bdStats">${[['已通过',c.yes+' / '+a.length],['答对的项目',s.right+' / '+s.possible],['待订正',c.no+' 组'],['到期复习',c.due+' 组']].map(([l,n])=>`<div><small>${l}</small><b>${n}</b></div>`).join('')}</div>`
 }
 function home(){
  const next=nextTask(),f=film(db.pmBWatch)||next.f,{p}=f;
  const img=art.svg(f,Math.floor(f.scenes[0].stop*.55),{hideSub:true,reduced:true});
  return heading('绩效推演','第 18 章　·　八大绩效域与 39 项预期目标',bookBtn('练习册 · 101 页'))+pmNav('board')+
   `<section class="panel wvLead bdLead">
     <div class="wvLeadCopy"><div class="wvMeta">${I('book-marked',16)} 海岛联票　/　${db.pmBWatch?'上次观看':'第一课'}　/　${p.section}　${esc(p.name)}</div>
     <h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p>${actionRow(f)}
     <small>8 节配音动画　·　${fmt(totalTime)}，含读题、板书与作答</small></div>
     <div class="wvScenePreview">${href(viewPath(f),img,'wvSceneCard','aria-label="播放'+esc(p.name)+'动画"')}</div>
    </section>${nav('')}
    <div class="pmGrid wvWrap bdWrap">
     <section class="panel bdPad"><div class="bdFilters">${queryBox('bdQuery','搜目标、数据、管理过程或页码')}${select('bdDomain',[['','八个绩效域'],...films.map(x=>[x.p.id,x.p.name])],state.bdDomain||'','绩效域')}${select('bdFilter',opts,state.bdFilter||'all','进度与题型')}</div>
      <div id="bdCatalog">${catalog()}</div></section>
     <aside class="stack"><section class="panel pmData"><div class="row between"><h2>练习进度</h2>${href(base+'/report','复盘','minor')}</div>
      ${stats(questions)}<p>${esc(next.g.title)}　·　${otherNames[next.kind]}</p>
      <div class="buttons">${href(path(next),I('play',14)+(db.pmBLast?' 继续练习':' 开始练习'),'btn primary small')}${href(base+'/list/miss','看错题','minor')}</div></section>
      <section class="panel pmData"><h2>试一组会变的数</h2>
       <p>十个人等船，平均等候时间变短了，调度就能放心吗？把两个人的等待从五分钟调到六分钟，看看哪个指标先变。</p>
       ${href(simPath(topic('G30'),[2,5]),'改数据看分布 '+I('chevron-right',15),'pmPair')}
       ${href(path(topic('G36')),'算停航与补贴的净期望值','pmPair')}
       ${href(path(topic('G32')),'估算接驳车辆','pmPair')}</section>
      <section class="panel pmData"><h2>怎样用这门课</h2>
       <p>先在视频题里算两项数据、选一次处置，再练两个数字变式。对照答案时写出证据能支持什么、还缺什么。</p>
       <p>虚构项目贯穿全课。核对目标请看教材页码，具体阈值按题设理解。273 个给分点仅供练习。</p>
       ${href(pmChapter(18),'第 18 章全节精讲','pmPair')}${href(pmAtlas.matrixURL('goals'),'39 项绩效目标速查','pmPair')}
       ${href('major/process','49 个管理过程','pmPair')}${href('major/evidence','换一个项目做案例','pmPair')}
       <div class="buttons">${mdBtn('all')}${tocLink('index','按目标查题')}</div>
      </section>
     </aside>
    </div>`
 }
 function course(f){
  const {p}=f;
  return hub('',titleOf(f),p.title+'　·　表 '+p.table+'　·　'+f.items.length+' 项预期目标',playerBtn(f))+
   `<div class="pmGrid wvWrap bdWrap"><div class="stack">
    <section class="panel pmData bdIntro"><div class="row between"><h2>${esc(p.title)}</h2>${selectProc('bdCourse','','切换绩效域',f)}</div><p>${esc(p.lead)}</p>
     ${[['核心方法',p.entry],['现场观察',p.remember],['与其他域的联系',p.connect]].map(([a,b])=>`<div class="bdFact"><b>${a}</b><span>${esc(b)}</span></div>`).join('')}</section>
    <section class="panel bdPad">
     <div class="row between"><h2>用证据检查目标</h2>${href(base+'/list/'+p.id,'集中作答','minor')}</div>
     ${f.items.map(o=>{
      const {g}=o;
      return `<article class="bdTarget"><div class="row between"><small>${g.id}　·　${g.concept}　·　第 ${g.page} 页</small>${heart(o.id)}</div>
       <h3>${esc(g.name)}</h3><p>${esc(g.target)}</p>
       <details><summary>识别依据与常见误判</summary>${fact('取证',g.test)}${fact('误区',g.fallacy)}${fact('再查一次',g.check)}</details>
       <div class="buttons">${href(path(o),'练习 · '+esc(g.title),'btn small')}${href(play(o),I('circle-play',15)+' '+fmt(o.scene.start/12),'minor')}${href(simPath(o),'改数据','minor')}</div>
       <div class="buttons bdVariants">${o.row.slice(1).map(u=>variant(u)).join('')}</div>
      </article>`
     }).join('')}
    </section>
    <section class="panel pmData"><h2>跨域复述</h2><p>${esc(p.prompt)}</p>
      <div class="buttons">${href(path(f.recall),'先写再核对','btn primary small')}${href(play(f.recall),'播放回顾','minor')}</div>
      ${f.p.num<8?href(procPath(nOf(p.num+1)),'下一课 · '+esc(nOf(p.num+1).p.name),'pmPair'):href(base+'/report','复习记录','pmPair')}
    </section></div>
    <aside class="stack"><section class="panel pmData">${perDomain(f)}<div class="buttons">${href(path(first(f.tasks)),'继续练习','btn primary small')}${href(paperPath(p.id),'选印','minor')}</div>
      ${more(f)}${f.units.map(u=>pmUnit(u,esc(u.code+'　'+u.caption),'pmPair')).join('')}
      <div class="buttons">${mdBtn(p.id)}${tocLink(p.id,'本域导读')}</div></section>
     <section class="panel pmData"><h2>写作启发</h2><p>${esc(p.frame)}</p>${href(base+'/write/'+p.id,'本域复述与写作','pmPair')}${tocLink('w'+p.id,'核对提纲')}</section>
     <section class="panel pmData"><h2>八大绩效域</h2>${films.map(x=>href(procPath(x),esc(titleOf(x)),'pmPair'+(x===f?' blue':''))).join('')}</section>
    </aside></div>`
 }
 const fact=(name,value)=>`<div class="bdFact"><b>${name}</b><span>${esc(value)}</span></div>`;
const allGoalOpts=main.map(o=>[o.k,o.k+'　'+o.g.title]);
 const context=o=>`<p class="bdSituation">${esc(o.calc.desc)}</p><p class="bdRule"><b>题中约定</b>${esc(o.g.limit)}</p><p class="bdAsk">${esc(o.g.ask)}</p>`;
 const optionList=(o,answer=false,chosen=-1)=>`<div class="bdExplain">${sorted(o).map(({letter,text,why,ok},i)=>`<div class="bdWhy ${answer&&ok?'bdYes':answer&&chosen===i?'bdNo':''}"><b>${letter}</b><div>${answer?`<small>${ok?'参考选择':'不选'}${chosen===i?' · 你选了这项':''}</small>`:''}<p>${esc(text)}</p>${answer?`<p class="bdReason">${esc(why)}</p>`:''}</div></div>`).join('')}</div>`;
 function worked(g,c){
  return `<div class="bdSolution"><figure>${art.diagram(g,c)}<figcaption>${esc(g.concept)}　·　${g.id}</figcaption></figure>
   <div class="bdCalc"><ol>${c.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
    <div class="bdNumbers">${c.labels.map((l,i)=>`<div><small>${esc(l)}</small><b>${esc(c.answers[i])}</b></div>`).join('')}</div>
    <div class="bdTake"><b>${esc(c.status)}</b><p>${esc(c.take)}</p></div>
   </div></div>`
 }
 function review(o){
  const {g}=o;
  return `<section class="bdReview"><h3>核实判断</h3>${fact('目标',g.name)}${fact('取证',g.test)}${fact('行动',g.action)}${fact('复查',g.check)}${fact('易错点',g.fallacy)}</section>
   <section class="bdReview"><h3>再换两个角度</h3>
    <p>${href(pmWeave.procPath(pmWeave.film(g.p)),g.p+'　'+esc(g.processName),'link')}　${esc(g.proc)}</p>
    <p>${href(path(topic(g.aux)),g.aux+'　'+esc(g.relatedName),'link')}　${esc(g.other)}</p>
    <div class="buttons">${href(path(word(o.k)),I('file-pen-line',15)+' 写到论文里','btn small')}${href(pmEvidence.path(pmEvidence.get(g.id)),'换到转诊项目练同一目标','minor')}</div></section>`
 }
 function aside(o){
  const {f,g}=o;
  return `<aside class="stack"><section class="panel pmData"><h2>${esc(f.p.name)}</h2>
    ${f.items.map(y=>href(path(y),`<span>${y.k}　${esc(y.g.concept)}</span><small>${summary(y.row.slice(0,3))}</small>`,'pmPair'+(g===y.g?' blue':''))).join('')}
    ${href(procPath(f),'本域讲义与目标','pmPair')}${href(base+'/list/'+f.p.id,'本域练习册','pmPair')}</section>
   <section class="panel pmData"><h2>教材与讲解</h2>
     ${href(play(o),I('circle-play',16)+' 视频定位　'+fmt(o.scene.start/12),'pmPair')}
     ${href(pmPageIndex(g.page),'教材第 '+g.page+' 页','pmPair')}
     ${pmUnit(o.u,o.u.code+'　'+esc(o.u.caption),'pmPair')}
     ${more(f)}${href(pmAtlas.matrixURL(g.id),'目标速查 · '+g.id,'pmPair')}
     <div class="buttons">${pdfLink(o)}${pdfLink(o,true)}${mdBtn(o.k)}</div>
   </section></aside>`
 }
 function nextLinks(o,graded=false){
  const next=main[main.indexOf(o.row[0])+1],other=o.kind<2?o.row[o.kind+1]:null;
  const missed=questions.find(x=>x!==o&&miss(x));
  return `<div class="buttons bdAfter">
    ${other?href(path(other),'做'+otherNames[other.kind],'btn primary small'):href(path(word(o.k)),'写作迁移','btn small')}
    ${next?href(path(next.row[o.kind]),'下一题 · '+next.k+' '+otherNames[o.kind],'btn small'):href(base+'/report','查看复习记录','btn small')}
    ${graded&&missed?href(path(missed),'下一组错题','minor'):''}${href(base+'/list','练习册','minor')}
   </div>`
 }
 function showMark(o,a,graded){
  const {g,calc:c}=o,res=mark(o,a);
  return `<div class="row between"><h2>${graded?(res.pass?'全部正确':'核对这组题'):'参考解法'}</h2>
    <strong>${graded?res.right+' / '+size(o):'本次不计分'}</strong></div>
    ${graded?`<p class="bdCaption">下一次复习　${db.reviews[o.id].next}　·　记录已保存到当前浏览器</p>
      <div class="bdMarks">${c.labels.map((l,i)=>`<div class="bdMark ${res.bits[i]?'bdYes':'bdNo'}"><div>${I(res.bits[i]?'circle-check':'circle-x',16)} <b>${l}</b></div>
      <p>你的答案　${res.nums[i]==null?'空白':esc(String(res.nums[i])+c.tags[i])}　·　参考　${c.answers[i]}</p>
      <small>${esc(why(o,res,i))}</small></div>`).join('')}</div>`:''}
    ${worked(g,c)}
    ${o.kind===0?`<section class="bdReview"><h3>处置判断　·　${graded?(res.bits[2]?'选择正确':'重新比较')+'　':''}参考选 ${'ABC'[g.index]}</h3>${optionList(o,true,a[2])}</section>`:
     `<p class="bdCaption">变式只改两个参数。与课内题相比，${c.status===g.calc.status?'当前结论相同。':'结论由“'+esc(g.calc.status)+'”变为“'+esc(c.status)+'”。'}</p>`}
    <div class="buttons bdAfter">${href(simPath(o,c.ab),'改数看变化','btn small')}${href(viewPath(o.f,g.id+'a'),I('circle-play',16)+' 看课内题演算','minor')}${pdfLink(o,true)}</div>
    ${o.kind===0?review(o):`<details class="bdReview"><summary>回到课内题，复核证据与处置</summary>${context(o.row[0])}${optionList(o.row[0],true)}${review(o)}</details>`}
    <div class="buttons bdAfter"><button type="button" class="minor" id="bdRetry">${I('rotate-ccw',15)} 重新作答</button></div>
    ${nextLinks(o,true)}`
 }
 const mkVariant=(o,here)=>href(path(o),otherNames[o.kind]+`<small>${progress(o)}</small>`,here===o?'on':'',here===o?'aria-current="page"':'');
 function exercise(o){
  const {f,g,calc:c}=o,lastAns=unpack(db.drafts[o.id]);
  const info=status(o);
  return hub('list',g.title,g.id+'　·　'+g.concept+'　·　'+tableNo(o),heart(o.id),f)+
   `<div class="pmGrid wvWrap bdWrap"><div class="stack">
    <section class="panel bdPad" id="bdExercise" data-id="${o.id}">
     <nav class="bdTabs" aria-label="练习题型">${o.row.slice(0,3).map(x=>mkVariant(x,o)).join('')}</nav>
     <div class="row between bdMeta"><small>${o.kind===0?'海岛联票　/　课内题':'调整参数　/　'+otherNames[o.kind]}</small><small>${esc(legend(o))}</small></div>
     ${context(o)}
     <form id="bdForm" novalidate autocomplete="off">
      <fieldset><legend>写下两项数值</legend>
       <div class="bdInputs">${c.labels.map((l,i)=>`<label for="bdValue${i}"><strong>${esc(l)}</strong><span><input type="text" id="bdValue${i}" maxlength="42" aria-describedby="bdUnits" inputmode="decimal" value="${esc(lastAns[i])}"><b>${esc(c.tags[i])}</b></span></label>`).join('')}</div>
       <div class="bdInline"><small id="bdUnits">保留正负号。最后一步四舍五入到两位小数，末尾零可省。百分数 8% 填 8。</small><button class="minor" id="bdMinus" type="button" title="给上次编辑的数字加上或去掉负号">± 切换符号</button></div>
      </fieldset>
      ${!o.kind?`<fieldset id="bdDecision"><legend>怎样处置更有依据？</legend>${sorted(o).map(({letter,text},i)=>`<label class="bdOption"><input type="radio" name="decision" value="${i}" ${lastAns[2]===i?'checked':''}><b>${letter}</b><span>${esc(text)}</span></label>`).join('')}</fieldset>`:''}
      <div id="bdAlert" class="bdError" role="alert"></div>
      <div class="buttons"><button type="submit" class="btn primary" id="bdSend">提交核对</button><button type="button" class="minor" id="bdAnswer">只看解法</button>
       ${info?`<button type="button" class="minor" id="bdLast">上次作答</button>`:''}${href(simPath(o,c.ab),'自由推演','minor')}</div>
      <p class="bdCaption">${info?'已作答 '+info.attempts+' 次　·　'+progress(o)+'　·　':''}草稿自动保存在此浏览器。查看解法不改成绩。</p>
     </form>
     <section id="bdFeedback" tabindex="-1" hidden></section>
     <div id="bdJump">${nextLinks(o)}</div>
    </section>
    <section class="panel">${noteEditor(o.id,'写下分母、阈值或本次错因…')}</section></div>
    ${aside(o)}</div>`
 }
 function bindExercise(root){
  const o=lookup.get(root.dataset.id),c=o.calc,form=$('#bdForm'),fb=$('#bdFeedback'),btn=$('#bdSend'),alert=$('#bdAlert');
  const values=[$('#bdValue0'),$('#bdValue1')],radios=$$('input[type=radio]',form);
  if(o.id!==db.pmBLast){db.pmBLast=o.id;save()}
  const answers=()=>[...values.map(x=>x.value.trim().slice(0,42)),radios.findIndex(x=>x.checked)];
  const err=(msg,el)=>{alert.textContent=msg;el.setAttribute('aria-invalid','true');el.focus()};
  const reset=()=>{alert.textContent='';for(const el of [...values,...radios])el.removeAttribute('aria-invalid')};
  const update=()=>{reset();const a=answers();if(!a[0]&&!a[1]&&a[2]===-1)delete db.drafts[o.id];else db.drafts[o.id]=JSON.stringify(a);save()};
  let field=values[0];
  for(const x of values)x.onfocus=()=>{field=x};
  $('#bdMinus').onclick=()=>{
   const s=field.value.trim().normalize('NFKC');
   field.value=/^[-−–—]/.test(s)?s.slice(1):'-'+s.replace(/^\+/,'').slice(0,41);
   update();field.focus()
  };
  form.oninput=update;form.onchange=update;
  function evaluate(mode){
   if(form.hidden)return;
   reset();
   const a=mode==='last'?unpack(db.reviews[o.id]?.typed):answers(),res=mark(o,a);
   if(mode==='submit'){
    const j=res.nums.findIndex(x=>x==null);
    if(j>=0)return err('请填写“'+c.labels[j]+'”的有效数字，单位为'+c.tags[j]+'。',values[j]);
    if(!o.kind&&a[2]===-1)return err('请选择一项处置。',radios[0]);
    grade(o,res.pass,JSON.stringify(a))
   }
   if(mode==='show')update();
   form.hidden=true;$('#bdJump').hidden=true;
   fb.innerHTML=showMark(o,a,mode!=='show');fb.hidden=false;fb.focus({preventScroll:true});fb.scrollIntoView({block:'start'});
   $('#bdRetry').onclick=()=>{
    render(false);
    $('#bdValue0').focus({preventScroll:true});$('#bdExercise').scrollIntoView({block:'start'})
   }
  }
  form.onsubmit=e=>{e.preventDefault();evaluate('submit')};
  $('#bdAnswer').onclick=()=>evaluate('show');
  if($('#bdLast'))$('#bdLast').onclick=()=>evaluate('last')
 }
function fromPair(o,s){
  if(!/^\d{1,6}_\d{1,6}$/.test(s))return o.calc;
  try{return calculate(o.g,s.split('_').map(Number))}catch{return o.calc}
 }
 function changes(g,c){
  // 分别只动一个量。判定条件可能不单调，按整数距离寻找最近一次变化。
  const rows=[];
  for(let i=0;i<2;i++)for(const step of [-1,1]){
   const [,,lo,hi]=g.inputs[i],v=c.ab.slice(),lim=step<0?lo:hi;
   for(let n=v[i];n!==lim;){
    n+=step;v[i]=n;
    const m=calculate(g,v.slice());
    if(m.status!==c.status){
     v[i]-=step;
     rows.push({i,step,prev:calculate(g,v.slice()),next:m});
     break
    }
   }
  }
  return rows
 }
 function nearest(o,c){
  const rows=changes(o.g,c);
  if(!rows.length)return '<p>固定另一个参数时，任一参数在允许范围内单独变化都不会改变当前结论。试试同时调整，或比较具体数值。</p>';
  return rows.map(({i,step,prev,next})=>{
   const [name,unit]=o.g.inputs[i],point=m=>`<button type="button" class="bdPoint" data-bd-pair="${m.ab.join('_')}"><b>${m.ab[i]}${unit}</b>${esc(m.status)}<small>${m.answers.join('　/　')}</small></button>`;
   return `<div class="bdThreshold"><b>${name}${step>0?'增加':'减少'}</b><small>${o.g.inputs[1-i][0]}固定为 ${c.ab[1-i]}${o.g.inputs[1-i][1]}</small>
    <div>${point(prev)}${I('chevron-right',15)}${point(next)}</div></div>`
  }).join('')
 }
 function simulate(o,c){
  const {g,f}=o;
  return hub('sim',g.title,'自由推演　·　'+g.id+'　·　'+g.concept,href(path(o),'回到课内题','btn'),f)+
   `<div class="pmGrid wvWrap bdWrap"><div class="stack" id="bdSimulation" data-id="${o.k}">
     <section class="panel bdPad">
      <div class="bdSimHeader"><h2>改数据看结果</h2>${selector('bdSelect',allGoalOpts,o.k,'选择推演情境')}</div>
      <p id="bdGiven" class="bdSituation">${esc(c.desc)}</p><p class="bdRule"><b>题中约定</b>${esc(g.limit)}</p>
      <p class="bdAsk">${esc(g.ask)}</p>
      <div class="bdAdjust">${g.inputs.map(([label,unit,lo,hi],i)=>`<div class="bdControl">
       <label for="bdNumber${i}"><b>${esc(label)}</b><small>${lo} 至 ${hi} ${esc(unit)}</small></label>
       <span><input type="number" min="${lo}" max="${hi}" value="${c.ab[i]}" step="1" id="bdNumber${i}" inputmode="numeric"><b>${esc(unit)}</b></span>
       <input type="range" min="${lo}" max="${hi}" value="${c.ab[i]}" step="1" aria-label="调整${esc(label)}" id="bdScale${i}">
      </div>`).join('')}</div>
      <div id="bdInvalid" class="bdError" role="alert"></div>
      <div class="buttons bdAdjustButtons">${o.row.slice(0,3).map(x=>`<button type="button" class="btn small" data-bd-pair="${x.calc.ab.join('_')}" aria-pressed="${x.calc.ab.join()===c.ab.join()}">${otherNames[x.kind]}</button>`).join('')}
       <button type="button" class="minor" id="bdUndo">撤销上次调整</button></div>
      <div class="bdInline"><small>拖动或输入整数，只影响本页。选择下方链接可重开当前参数。</small>${href(simPath(o,c.ab),'当前参数链接','minor','id="bdPairLink"')}</div>
      <div id="bdCurrent">${simResult(o,c)}</div>
     </section>
     <section class="panel pmData" id="bdNear">
      <div class="row between"><h2>跨过临界值</h2><button class="btn small" type="button" id="bdLook">寻找相邻两例</button></div>
      <p>保持另一项不变，沿每个方向查找判断刚刚改变的两个相邻整数。想好哪边会变，点数值对照。判断用未舍入的数。</p>
      <div id="bdBoundaries" aria-live="polite"></div></section>
     <section class="panel bdPad"><h2>原课内题怎样处理</h2><details class="bdReview"><summary>对照本题数据、行动与局限</summary>${context(o)}${optionList(o,true)}${review(o)}</details></section>
    </div>${aside(o)}</div>`
 }
 function simResult(o,c){
  const orig=o.calc;
  return worked(o.g,c)+`<section class="bdReview"><div class="row between"><h3>与课内题比较</h3><small>${esc(legend(o))}</small></div>
   <div class="bdCompare">${c.labels.map((l,i)=>{
    const u=c.tags[i],d=rnd(c.values[i]-orig.values[i]);
    return `<div><b>${esc(l)}</b><span>${orig.answers[i]}　→　${c.answers[i]}</span><small>${d===0?'无变化':(d>0?'增加 ':'减少 ')+num(Math.abs(d))+(u==='%'?'个百分点':u)}</small></div>`
   }).join('')}</div>
   <p role="status">${c.status===orig.status?'结论相同　·　'+esc(c.status):'结论改变　·　'+esc(orig.status)+' → '+esc(c.status)}</p>
   <small>变动量按上方显示值相减。当前结果只对这一组假设成立。</small></section>`
 }
 function bindSim(el){
  const o=topic(el.dataset.id),g=o.g;
  const nums=[0,1].map(i=>$('#bdNumber'+i)),sliders=[0,1].map(i=>$('#bdScale'+i));
  const alert=$('#bdInvalid'),edge=$('#bdBoundaries'),btn=$('#bdLook'),undo=$('#bdUndo');
  let c=calculate(g,nums.map(n=>+n.value)),old=null,anchor=c.ab.slice();
  const start=()=>{anchor=c.ab.slice()};
  const valid=(n,i)=>Number.isInteger(n)&&n>=g.inputs[i][2]&&n<=g.inputs[i][3];
  const set=(a,source=null)=>{
   let invalid=false;alert.textContent='';
   nums.forEach((x,i)=>{
    if(valid(a[i],i))x.removeAttribute('aria-invalid');
    else{invalid=true;x.setAttribute('aria-invalid','true');const [s,,lo,hi]=g.inputs[i];alert.textContent+=s+'请填 '+lo+' 至 '+hi+' 的整数。'}
   });
   btn.disabled=invalid;
   if(invalid){alert.textContent+='结果暂时保留上一次有效值。';return}
   if(c.ab.join()!==a.join())old=anchor.slice();
   undo.disabled=!old;
   c=calculate(g,a.slice());
   nums.forEach((x,i)=>{if(source!==x)x.value=a[i];sliders[i].value=a[i];sliders[i].setAttribute('aria-valuetext',a[i]+g.inputs[i][1])});
   $('#bdGiven').textContent=c.desc;$('#bdPairLink').setAttribute('href',address(simPath(o,a)));
   for(const b of $$('.bdAdjustButtons [data-bd-pair]'))b.setAttribute('aria-pressed',String(b.dataset.bdPair===a.join('_')));
   $('#bdCurrent').innerHTML=simResult(o,c);edge.innerHTML=''
  };
  for(const x of nums){
   x.onfocus=start;x.oninput=()=>set(nums.map(n=>n.value===''?NaN:Number(n.value)),x);x.onchange=start
  }
  sliders.forEach((s,i)=>{
   s.onpointerdown=s.onfocus=s.onkeydown=start;
   s.oninput=()=>{const a=c.ab.slice();a[i]=Number(s.value);set(a)};s.onchange=start
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-bd-pair]');
   if(!b)return;
   const a=fromPair(o,b.dataset.bdPair).ab;start();set(a);start();
   if(b.classList.contains('bdPoint'))$('#bdCurrent').scrollIntoView({block:'start'})
  });
  undo.onclick=()=>{if(!old)return;const a=old.slice();start();set(a);start()};
  btn.onclick=()=>{edge.innerHTML=nearest(o,c)};
  $('#bdSelect').onchange=e=>go(simPath(topic(e.target.value)));
  set(c.ab)
 }
 const exerciseRow=o=>`<div class="bdTask">${href(path(o),`<div><small>${o.k}　·　${o.g.concept}　·　${otherNames[o.kind]}</small><b>${esc(o.g.title)}</b><small>${esc(legend(o))}</small></div><span>${status(o)?last(o).right+'/'+size(o)+'　':''}${progress(o)} ${I('chevron-right',15)}</span>`,'bdTry')}${heart(o.id)}</div>`;
 const scopeOpts=[...opts,...films.map(f=>[f.p.id,titleOf(f)]),...allGoalOpts];
 const scope=(k,id,more='')=>selector(id,scopeOpts,k,'选择题目范围'+more);
 const validKey=k=>Object.hasOwn(filters,k)||groups.has(k)||film(k)?k:'all';
 function list(k){
  k=validKey(k);const a=choose(k),target=first(a);
  return hub('list',refTitle(k),'数字题按组记录。两项数值和课内题的处置需全部正确，才计为一组通过。',target?href(path(target),'开始练习','btn primary'):'')+
   `<section class="panel bdPad bdWrap">
    <div class="bdCollection row between"><div class="buttons">${scope(k,'bdScope')}<small>${a.length} 组</small></div>
     <div class="buttons">${href(paperPath(k),'选印本组','btn small')}${href(base+'/report','看记录','minor')}</div></div>
    ${a.length?stats(a)+films.map(f=>{
     const b=a.filter(x=>x.f===f);
     return !b.length?'':`<details class="bdUnit" ${!film(k)&&a.length>25&&f!==target.f?'':'open'}><summary>${esc(titleOf(f))}<small>${summary(b)} 组通过</small></summary>${b.map(exerciseRow).join('')}</details>`
    }).join(''):empty('这个范围内暂无练习。',href(base+'/list','查看全部','btn'))}
    </section>`
 }
const brief=(o,graded=false)=>{
  const p=o.f.p,g=o.g;
  return `<div class="bdWriteKey"><h3>${g?'核对提纲':'参考思路'}</h3><p>${esc(g?g.review:p.answer)}</p>
   ${g?fact('取证线索',g.test)+fact('复查动作',g.check):fact('串起来',p.connect)+fact('带入本人项目',p.frame)}
   <div class="buttons">${g?href(path(o.row[0]),'回课内题核对数据','btn small'):href(procPath(o.f),'看本节讲义','btn small')}
     ${href(play(o),'定位讲解','minor')}${tocLink('w'+p.id,'写作页')}</div></div>`
 };
 const draftsOf=a=>a.filter(draft).length,writeBtn=()=>`<button type="button" class="btn small" id="bdDraftMD">${I('download',15)} 导出我的复盘</button>`;
 const workRows=f=>[f.recall,...f.items.map(x=>x.row[3])],sortedWork=films.flatMap(workRows);
 const nameFor=o=>o.g?o.g.id+'　'+o.g.concept:o.f.p.id+'　全域复述';
 function writeHome(){
  return hub('write','复述与写作','8 道跨域追问和 39 个论文切入点。请用本人项目的事实作答，例题供练习。',writeBtn())+
   `<div class="pmGrid bdWrap wvWrap"><section class="panel bdPad">
    <div class="row between"><h2>按域练习</h2><small>有稿 ${draftsOf(writing)}　·　通过 ${summary(writing)}</small></div>
    ${films.map(f=>`<details class="bdUnit" open><summary>${esc(titleOf(f))}<small>${summary(workRows(f))}</small></summary>
     ${workRows(f).map(o=>href(path(o),`<span>${o.k}　${esc(o.prompt)}</span><small>${progress(o)}</small>`,'pmPair')).join('')}</details>`).join('')}</section>
    <aside class="stack"><section class="panel pmData"><h2>从真实项目里找证据</h2>
      <p>写明一次选择、你当时掌握的信息和审查人怎样改变了决定。用真实记录说明后来发生的结果。说明样本和限制，删去姓名、合同编号等可识别信息。</p>
      ${href('major/papers/18','第 18 章论文训练','pmPair')}${href('write','写作练习','pmPair')}
      ${tocLink('write','纸上复盘')}</section>
     <section class="panel pmData"><h2>写作复习</h2>
      <p>自评独立记录。点击“需要重写”会加入错题本。编辑中的文字自动保存在当前浏览器。</p>
      <div class="buttons">${href(path(sortedWork.find(miss)||sortedWork.find(due)||sortedWork.find(emptyGrade)||sortedWork[0]),'开始复述','btn primary small')}</div>
     </section></aside></div>`
 }
 function writePage(o){
  const {f,g}=o,p=f.p,idx=sortedWork.indexOf(o),next=sortedWork[idx+1];
  const prev=db.reviews[o.id];
  return hub('write',nameFor(o),p.name+'　·　写作练习　'+(idx+1)+' / '+writing.length,heart(o.id),f)+
   `<div class="pmGrid wvWrap bdWrap"><div class="stack">
    <section class="panel bdPad bdWrite" id="bdWriting" data-id="${o.id}">
     <div class="row between"><h2>${esc(o.prompt)}</h2><small>${progress(o)}</small></div>
     <p class="bdSituation">${g?esc(g.name)+'。围绕你自己的职责，写出一个有前因、决策和复查结果的段落。':esc(p.lead)}</p>
     ${g?`<details><summary>参考海岛联票中的情境</summary>${context(o.row[0])}</details>`:''}
     <label for="bdEssay">${g?'我的项目片段':'我会怎样回答'}</label>
     <textarea id="bdEssay" maxlength="6000" rows="9" placeholder="${g?'什么时候发现了什么？我怎样核实、做了哪些取舍？怎样证明处理有效？':'写出能支持判断的事实、仍要核实的条件与下一步行动。'}" data-id="${o.id}" data-store="drafts">${esc(db.drafts[o.id])}</textarea>
     <div class="bdInline"><small>仅保存在当前浏览器　·　<span id="bdLen">${(db.drafts[o.id]||'').trim().length}</span> 字</small>
       <button type="button" id="bdCheck" class="btn primary small">对照提纲</button></div>
     ${prev?`<details><summary>上次自评　·　${prev.day}　·　${miss(o)?'需要重写':'已通过'}</summary><p class="bdDraft">${esc(prev.typed)}</p></details>`:''}
     <div id="bdKey" hidden>${brief(o)}
       <fieldset><legend>逐项自查</legend>${(g?['有具体背景和我的职责','决策能追溯到证据与约束','复查结果有时间范围，承认局限']:['能给出判断和依据','指出还需核实的条件','明确下一步行动和复查方法']).map(s=>`<label><input type="checkbox">${s}</label>`).join('')}</fieldset>
       <div id="bdWriteAlert" role="alert" class="bdError"></div>
       <div class="buttons"><button class="btn primary small" type="button" id="bdPass">自评通过</button><button class="btn small" type="button" id="bdFail">需要重写</button></div>
       <div id="bdWriteResult" role="status"></div>
     </div>
     <div class="buttons bdAfter">${next?href(path(next),'下一个 · '+esc(nameFor(next)),'btn small'):href(base+'/report','复盘全部','btn small')}${href(base+'/write','全部写作','minor')}</div>
    </section><section class="panel">${noteEditor(o.id,'记下可以核查的项目证据，不要填写敏感信息…')}</section></div>
    <aside class="stack"><section class="panel pmData"><h2>${esc(p.name)}</h2>
      ${workRows(f).map(x=>href(path(x),esc(nameFor(x)),'pmPair'+(o===x?' blue':''))).join('')}
      <div class="buttons">${writeBtn()}${href('major/papers/18','论文训练','minor')}</div>
    </section></aside></div>`
 }
 function bindWriting(el){
  const o=lookup.get(el.dataset.id),input=$('#bdEssay'),err=$('#bdWriteAlert'),checks=$$('#bdKey input[type=checkbox]'),msg=$('#bdWriteResult');
  const buttons=[$('#bdPass'),$('#bdFail')];
  const changed=()=>{buttons.forEach(b=>b.disabled=false);err.textContent='';msg.textContent=''};
  input.oninput=()=>{changed();$('#bdLen').textContent=String(input.value.trim().length)};
  checks.forEach(x=>x.onchange=changed);
  $('#bdCheck').onclick=()=>{const pane=$('#bdKey');pane.hidden=!pane.hidden;$('#bdCheck').textContent=pane.hidden?'对照提纲':'收起提纲';if(!pane.hidden)pane.scrollIntoView({block:'nearest'})};
  const commit=pass=>{
   const text=input.value.trim();
   if(!text){err.textContent='请先写下你的回答。';input.focus();return}
   if(pass&&checks.some(c=>!c.checked)){err.textContent='还有未核对的条目。对照提纲后逐项勾选，或标记需要重写。';return}
   db.drafts[o.id]=input.value;const next=grade(o,pass,text);
   buttons.forEach(b=>b.disabled=true);err.textContent='';msg.textContent=(pass?'已通过':'已加入错题')+'，下次复习 '+next+'。';
   $('h2',el).parentElement.querySelector('small').textContent=progress(o)
  };
  buttons[0].onclick=()=>commit(true);buttons[1].onclick=()=>commit(false)
 }
 const mdSafe=v=>String(v||'').replace(/\r\n?/g,'\n').replace(/^/gm,'    ');
 function myNotes(){
  let t='# 绩效推演 · 我的复盘\n\n导出日期　'+dateKey()+'　·　文字仅供个人复习。\n\n';
  for(const f of films){
   t+='## '+titleOf(f)+'\n\n';
   for(const o of workRows(f)){
    if(!draft(o)&&!status(o)&&!db.notes[o.id])continue;
    t+='### ['+nameFor(o)+']('+pmPublic+path(o)+')　'+progress(o)+'\n\n'+o.prompt+'\n\n';
    if(draft(o))t+=mdSafe(db.drafts[o.id])+'\n\n';
    if(db.notes[o.id])t+='笔记\n\n'+mdSafe(db.notes[o.id])+'\n\n';
    if(status(o)&&db.reviews[o.id]?.typed!==db.drafts[o.id]?.trim())t+='上一次自评的稿件\n\n'+mdSafe(db.reviews[o.id]?.typed)+'\n\n';
    t+='参考要点　'+(o.g?.review||f.p.answer)+'\n\n'
   }
   for(const o of f.tasks){
    if(!status(o)&&!db.notes[o.id])continue;
    t+='- ['+o.k+' '+o.g.title+' · '+otherNames[o.kind]+']('+pmPublic+path(o)+')　'+progress(o);
    if(status(o)){
     const d=last(o),c=o.calc;
     t+='　'+d.right+'/'+size(o)+'　下次 '+db.reviews[o.id]?.next+'\n\n';
     const vals=d.nums.map((n,i)=>(n??'空白')+c.tags[i]);
     t+='  我的作答　'+vals.join('　')+(!o.kind?'　'+('ABC'[d.raw[2]]||'未选'):'')+'\n\n  参考　'+c.answers.join('　')+(!o.kind?'　'+('ABC'[o.g.index]):'')+'\n\n'
    }else t+='\n\n';
    if(db.notes[o.id])t+=mdSafe(db.notes[o.id])+'\n\n'
   }
  }
  return t
 }
 function report(){
  const s=points(questions),c=count(questions),w=count(writing),jobs=questions.filter(o=>miss(o)||due(o)),other=sortedWork.filter(o=>miss(o)||due(o));
  const errors=choose('math'),misread=choose('choice'),t=jobs[0]||other[0]||nextTask();
  return hub('report','复习记录','仅统计最近一次已提交的答案。写作是自评，单独记录。',writeBtn())+
   `<div class="pmGrid wvWrap bdWrap"><div class="stack">
    <section class="panel bdPad"><h2>117 组计算与处置</h2>${stats(questions)}
     <div class="bdProgress">
     ${[['已答数字空',s.right-s.good,s.attempts-s.choices],['已答处置题',s.good,s.choices],['题组通过',c.yes,questions.length],['复述与写作通过',w.yes,writing.length]].map(([name,n,total])=>`<div><div class="row between"><b>${name}</b><small>${total?n+' / '+total:'尚无作答'}</small></div>${meter(n,total||1)}</div>`).join('')}</div>
     <p class="bdCaption">数字空与处置题按已作答项统计答对数，一组全对才通过。错误次日再练，答对后间隔 3、7、14、30、60 天复习，同日重复不会连续升级。</p>
     <div class="buttons">${href(path(t),'开始复习','btn primary small')}${href(base+'/list/miss','错题 '+c.no,'btn small')}${href(base+'/list/due','到期 '+c.due,'btn small')}${href(paperPath('miss'),'选印错题','minor')}</div></section>
    <section class="panel bdPad"><h2>分域复盘</h2>
     ${films.map(f=>{
      const p=points(f.tasks),missed=f.tasks.filter(miss);
      return `<div class="bdReportRow">${perDomain(f)}<div class="bdInline">
       <small>计分 ${p.right} / ${p.possible}　·　待订正 ${missed.length}　·　自评通过 ${summary(workRows(f))}</small>
       <div class="buttons">${href(base+'/list/'+f.p.id,'看本域','minor')}${href(viewPath(f,missed[0]?.k||'intro'),missed.length?'回看第一处错题':'看视频','minor')}</div></div></div>`
     }).join('')}</section>
     <section class="panel bdPad"><h2>最近作答</h2>
      ${questions.filter(o=>status(o)).sort((a,b)=>status(b).last-status(a).last).slice(0,12).map(exerciseRow).join('')||'<p class="bdCaption">交卷后会在这里显示记录。</p>'}
     </section></div>
    <aside class="stack"><section class="panel pmData"><h2>按错因练习</h2>
      ${[['math','计算',errors],['choice','处置判断',misread]].map(([k,name,a])=>href(base+'/list/'+k,`<span>${name}</span><small>${a.length} 组</small>`,'pmPair')).join('')}
      <p>一组有多种错误时会出现在两类中。打开原题后，点“上次作答”看每一空的诊断。</p>
      ${href(base+'/list/saved','已收藏','pmPair')}${href(base+'/list/draft','未交卷的草稿','pmPair')}${href(base+'/list/todo','未练习','pmPair')}</section>
     <section class="panel pmData"><h2>复述与写作</h2><p>${w.no} 题需要重写，${w.due} 题到期。</p>
      ${other.map(o=>href(path(o),esc(nameFor(o))+'　'+progress(o),'pmPair')).join('')}
      ${href(base+'/write','全部 47 题','pmPair')}</section>
     <section class="panel pmData"><h2>保留学习记录</h2><p>导出复盘用于阅读。换浏览器前，请在“学习数据”里另存包含进度的完整备份。</p></section>
    </aside></div>`
 }
const modes=[['questions','闭卷题纸'],['answers','演算与解析'],['writing','复述与写作']];
 const modeKey=v=>modes.find(x=>x[0]===v)?.[0]||'questions';
 function markdown(src,mode='answers',title='海岛联票',links=true){
  const ans=mode==='answers',write=mode==='writing',out=[],line=(s='')=>out.push(s);
  const jump=(txt,url)=>links?'['+txt+']('+pmPublic+url+')':txt;
  line('# 信息系统项目管理师 · 绩效推演 · '+title);line();
  line('教材第 4 版第 18 章　·　2023 版考试大纲　·　'+modes.find(x=>x[0]===modeKey(mode))[1]);
  line();line('海岛联票是虚构项目。阈值和数据由题目约定，练习用参考解法不代表考试评分标准。'+(write?'请换成本人项目的可核实记录。':'中间过程保留原值，最终数值四舍五入到两位小数。'));line();
  if(links){line(jump('在线课程',base)+'　·　'+jump('按目标查题',base+'/list'));line()}
  for(const f of films){
   const {p}=f,b=src.filter(o=>o.f===f);if(!b.length)continue;
   line('## '+titleOf(f)+'　·　'+p.title);line();line(p.lead);line();
   if(ans){
    line('**核心方法**　'+p.entry);line();line('**观察**　'+p.remember);line();line('**跨域联系**　'+p.connect);line()
   }
   if(links){line(jump('本节讲义',procPath(f))+'　·　'+jump('看完整动画',viewPath(f,'intro'))+'　·　'+jump('表 '+p.table,pmAtlas.path(table(f))));line()}
   if(write){line('**复述**　'+p.prompt);line();line('**想一想**　'+p.frame);line();line('我的回答　__________________________________________________');line()}
   for(const o of unique(b)){
    const {g}=o,r=b.filter(x=>x.g===g),basic=r.includes(o);
    line('### '+g.id+'　'+g.title);line();
    line('表 '+p.table+'　第 '+g.page+' 页　·　'+g.concept);line();
    if(!write){
     for(const x of r){
      const c=x.calc;
      line('**'+otherNames[x.kind]+'**　'+legend(x));line();
      line(c.desc);line();line('题中约定　'+g.limit+'。'+g.ask);line();
      if(ans){
       for(const s of c.steps)line('- '+s);
       line();line('**'+c.labels.map((s,i)=>s+' '+c.answers[i]).join('　·　')+'**');line();line(c.status+'。'+c.take);line()
      }else{line(c.labels.map((s,i)=>s+' ______ '+c.tags[i]).join('　·　'));line()}
      if(!x.kind){
       line('**怎样处置更有依据？**');line();
       for(const v of sorted(o))line('- '+v.letter+'　'+v.text+(ans?'　'+(v.ok?'选。':'不选。')+v.why:''));
       line();if(ans){line('参考选择　'+'ABC'[g.index]);line()}
      }
      if(links){line(jump('作答',path(x))+'　·　'+jump('代入本组参数',simPath(o,c.ab)));line()}
     }
     if(ans){
      for(const [l,v] of [['预期目标',g.name],['理解',g.target],['怎样核实',g.test],['课内题行动',g.action],['再查一次',g.check],['判断边界',g.fallacy],['联系 '+g.p+' '+g.processName,g.proc],['对照 '+g.aux+' '+g.relatedName,g.other]]){line('**'+l+'**　'+v);line()}
      if(links){line(jump('讲解 '+fmt(o.scene.start/12),play(o))+'　·　'+jump('管理过程',pmWeave.procPath(pmWeave.film(g.p)))+'　·　'+jump('跨域对照',path(topic(g.aux)))+'　·　'+jump('案例联训',pmEvidence.path(pmEvidence.get(g.id)))+'　·　'+jump('教材定位',pmPageIndex(g.page)));line()}
     }else if(basic){line('事实、判断和下一次复查　____________________________________');line()}
    }
    if(write||ans){
     line('**论文切入点**　'+g.prompt);line();
     if(ans)line('参考思路　'+g.review);
     else for(const v of ['真实记录','决策依据','复查结果与局限'])line('- '+v+'　________________________________________________');
     line();if(links){line(jump('写下我的经历',path(word(g.id))));line()}
    }
   }
   if(ans){line('**跨域复述**　'+p.prompt);line();line('参考　'+p.answer);line();line('**联系自己的项目**　'+p.frame);line()}
  }
  return out.join('\n')+'\n'
 }
 function paperHTML(a,mode,title){
  const ans=mode==='answers',writing=mode==='writing';
  return `<h1>绩效推演　·　${esc(title)}　·　${esc(modes.find(s=>s[0]===mode)?.[1])}</h1><p>海岛联票为虚构项目。判断按原始值，最后一步保留两位小数。</p>`+
   (writing?uniq(a.map(o=>o.f)).map(f=>`<article><strong>${esc(titleOf(f))}</strong><p>${esc(f.p.prompt)}</p><p>${esc(f.p.frame)}</p><div class="atPencil"></div></article>`).join(''):'')+
   (writing?unique(a):a).map(o=>{
    const {g,calc:c}=o;
    const abc=sorted(o).map(v=>`<p>${v.letter}　${esc(v.text)} ${ans?(v.ok?'选。':'不选。')+esc(v.why):''}</p>`).join('');
    const line=`<strong>${esc(o.k+'　'+g.title+'　·　'+(writing?'写作':otherNames[o.kind]))}</strong>　<small>${tableNo(o)}</small>`;
    if(writing)return `<article>${line}<p>${esc(g.prompt)}</p><p>写明你的职责、证据、权衡和复查结果。</p><div class="atPencil"></div></article>`;
    return `<article>${line}<p>${esc(c.desc)}</p><p>约定　${esc(g.limit)}。${esc(g.ask)}</p>
     ${ans?c.steps.map(s=>'<p>'+esc(s)+'</p>').join(''):''}
     <p><strong>${c.labels.map((l,i)=>l+' '+(ans?c.answers[i]:'________ '+c.tags[i])).join('　　　　')}</strong></p>
     ${ans?`<p>${esc(c.status+'。'+c.take)}</p>`:''}
     ${o.kind?'':`<p>怎样处置更有依据？${ans?'　选 '+'ABC'[g.index]:''}</p>${abc}`}
     ${!o.kind?(ans?`<p>${esc(g.test+g.action)}</p><p>${esc(g.fallacy)}</p>`:'<p>写出证据和下一次复查动作。</p><div class="atPencil"></div>'):''}</article>`
   }).join('')
 }
 actions.bdExport=k=>{
  const a=choose(k);if(!a.length)return;
  download('高项-绩效推演-'+k+'.md',markdown(a,'answers',refTitle(k)),'text/markdown;charset=utf-8')
 };
 function paper(k,mode){
  k=validKey(k);const m=modeKey(mode),ans=m==='answers',wr=m==='writing',a=wr?unique(choose(k)):choose(k);
  return hub('paper','绩效推演 · 选印','按域、错因或单项挑题。网页只印勾选的题组，成册 PDF 按目标把三组合在同一页。',bookBtn('整本 PDF'))+
   `<section class="panel pmData wvPaper" id="bdPaper" data-range="${k}" data-mode="${m}">
    <div class="buttons">${scope(k,'bdPaperScope')}${modes.map(([id,n])=>href(paperPath(k,id),n,'btn small'+(m===id?' primary':''),m===id?'aria-current="page"':'')).join('')}</div>
    ${!a.length?empty('当前范围没有可打印的题目。',href(paperPath(),'全部题目','btn')):
     `<div id="bdPrintSummary" class="wvPrintSummary" aria-live="polite"></div>
     <p>${wr?'每个选中的绩效域另附一道复述题。PDF 页含参考要点，闭卷时请打印勾选题目。':'PDF 页包含同一目标的三组，网页打印和 Markdown 可单独选取变式。'}</p>
     <div class="buttons"><button class="btn primary small" id="bdPrint">${I('printer',15)}打印勾选题目</button>
      <button class="btn small" id="bdPaperMD">${I('download',15)}导出 Markdown</button>
      <button type="button" class="minor" id="bdCopy">复制 PDF 页码</button><button type="button" class="minor" id="bdAll">全选</button><button type="button" class="minor" id="bdNone">全不选</button></div>
     <div class="wvPrintList">${a.map(o=>`<label><input type="checkbox" data-bd-paper="${o.id}" checked>
      <span><small>${o.k}　·　${wr?o.g.concept:otherNames[o.kind]+'　'+esc(legend(o))}</small>${esc(wr?o.g.prompt:o.g.title)}</span>
      <small>${wr?pdf.toc['w'+o.f.p.id]:pdfPage(o,ans)} 页</small></label>`).join('')}</div>`}
   </section>
   <div id="atPrintContent" class="atPrintContent wvPrinted"></div>`
 }
 function bindPaper(host){
  const {range,mode}=host.dataset,ans=mode==='answers',wr=mode==='writing',opts=$$('[data-bd-paper]',host);
  $('#bdPaperScope').onchange=e=>go(paperPath(e.target.value,mode));
  if(!opts.length)return;
  const action=$('#bdPrint'),copy=$('#bdCopy'),md=$('#bdPaperMD'),title=refTitle(range);
  const selected=()=>opts.filter(b=>b.checked).map(b=>lookup.get(b.dataset.bdPaper));
  const update=()=>{
   const ls=selected(),ranges=ls.map(o=>[wr?pdf.toc['w'+o.f.p.id]:pdfPage(o,ans)]),pr=pmRanges(ranges);
   $('#bdPrintSummary').innerHTML=ls.length?`<div class="row between"><b>已选 ${ls.length} ${wr?'项':'组'}</b>${pmPDF(book,ranges,'打开 PDF · '+pr.pages+' 页','minor')}</div>
    <label>PDF 页码<input id="bdRange" readonly value="${pr.range}"></label>`:'<p>请勾选要打印的题目。</p>';
   for(const b of [action,copy,md])b.disabled=!ls.length
  };
  for(const b of opts)b.onchange=update;
  $('#bdAll').onclick=()=>{for(const b of opts)b.checked=true;update()};
  $('#bdNone').onclick=()=>{for(const b of opts)b.checked=false;update()};
  update();
  md.onclick=()=>download('高项-绩效推演-'+range+'-'+mode+'.md',markdown(selected(),mode,title),'text/markdown;charset=utf-8');
  copy.onclick=async()=>{
   const input=$('#bdRange');if(!input)return;
   try{await navigator.clipboard.writeText(input.value);toast('已复制所选页码。')}
   catch{input.focus();input.select();toast('已选中页码，请复制。')}
  };
  const print=$('#atPrintContent');
  const clear=()=>{print.innerHTML='';document.body.classList.remove('atPrint')};
  window.addEventListener('afterprint',clear);cleanups.push(()=>{window.removeEventListener('afterprint',clear);clear()});
  action.onclick=()=>{
   print.innerHTML=paperHTML(selected(),mode,title);document.body.classList.add('atPrint');
   try{window.print()}catch{clear();toast('此浏览器暂不支持打印，可使用 PDF 或 Markdown。')}
  }
 }
function support(f,o,shown){
  const {p}=f,{g,pane}=o;
  if(!g){
   if(pane===6)return `<h2>${shown?'复述要点':'想一想'}</h2><p>${esc(p.prompt)}</p>${shown?`<p>${esc(p.answer)}</p>`:''}<div class="buttons">${href(path(f.recall),'动笔写答案','btn small')}</div>`;
   return `<h2>${pane?'怎样观察':esc(p.title)}</h2><p>${esc(pane?p.entry:p.lead)}</p><p>${esc(pane?p.remember:'每道题先算两项数据，再判断应如何处置。数字和阈值只适用于这个练习项目。')}</p>
    <div class="buttons">${href(procPath(f),'讲义与本课目标','btn small')}${href(base+'/list/'+p.id,'本课练习册','minor')}</div>`
  }
  const x=goal(g);
  return `<div class="wvMini"><h2>${g.id}　${esc(g.title)}</h2>${heart(x.id)}</div>
    ${pane===2||pane===3?context(x)+(pane===3?optionList(x):''):
     pane===4?`<p>${esc(g.calc.steps.join('。'))}</p><p>${esc(g.calc.take)}</p>`:`<p>${esc(g.action)}</p>${optionList(x,true)}${fact('下一次复查',g.check)}`}
    <div class="buttons">${href(path(x),'作答并计分','btn small')}${pane>3?href(simPath(x),'调整参数','btn small')+href(path(word(x.k)),'练习写作','minor'):''}${pdfLink(x,pane>3)}</div>`
 }
 function motion(o,frame,shown,still){
  if(o.pane===6)return shown?o.t[1]:o.start;
  if(o.pane===3&&frame>=o.t[1])return Math.max(o.t[1],o.stop-Math.ceil((o.stop-frame)/12)*12);
  if(still)return o.pane===3?o.start:o.stop-1;
  const stride=o.pane===0?2:o.pane===4?3:9;
  return o.start+Math.floor((frame-o.start)/stride)*stride
 }
 const atPause=o=>o.pane===3?o.stop/12:o.pane===6?o.t[1]/12:Infinity;
 const {bind:bindWatch,player,frameOf,pointOf,trackSrt,ceiling,watchModes}=pmLessonPlayer({
  course:'绩效推演',rootId:'bdPlayer',stem:'d',prefix:'pmB',firstKey:'intro',
  infoText:'开场、每题情境与演算配有普通话讲解。观察、选择、行动与回顾留给你读图和作答。分段目录能跳到任意步骤。',
  art,fmt,atPause,viewName:o=>o.title,segmentNote:s=>s.g?'静音 · 第 '+s.g.page+' 页':'静音板书',
  back,selectProc,selector,titleOf,procPath,mdBtn,paperPath,resources:f=>tocLink(f.p.id,'本节导读'),nOf,viewPath,base,film,support,motion
 });
 const chapter=(n,cls='pmPair')=>Number(n)===18?href(base,'绩效推演 · 8 节 · 39 项目标',cls):'';
 const forUnit=u=>{
  const f=byCode.get(u.code);
  return f?href(procPath(f),'绩效推演 · '+f.items.length+' 项目标','pmPair')+href(viewPath(f),I('circle-play',15)+' '+esc(f.p.title),'pmPair'):u.code==='18.9'?chapter(18):''
 };
 const evidence=(o,cls='pmPair')=>{
  const x=topic(o.code);
  return x?href(path(x),'绩效推演 · '+esc(x.g.title),cls):relatedProcess(o.code,cls)
 };
 const relatedProcess=(code,cls='pmPair')=>(byProc.get(code)||[]).map(x=>href(path(x),'绩效推演 · '+x.k+' '+esc(x.g.concept),cls)).join('');
 const relatedTable=k=>{
  const f=byTable.get(k);
  return f?href(procPath(f),'绩效推演 · '+esc(f.p.title),'pmPair'):''
 };
 function syllabus(x){
  const a=byScope.get(x.scope);if(!a)return '';
  const f=a[0].f;
  return href(procPath(f),`<span>${I('gauge',16)} 绩效推演 · ${a.length} 项目标</span><small>通过 ${summary(f.tasks)} 组</small>`,'pmPair mgScope')
 }
 function page(n){
  const a=byPage.get(+n);if(!a)return '';
  return `<section class="panel pmData"><div class="row between"><h2>本页绩效目标</h2>${href(procPath(a[0].f),'本域讲义','minor')}</div>
    ${a.map(o=>`<div class="atPageRow">${href(path(o),esc(o.k+'　'+o.g.name),'link')}<div class="buttons">${href(play(o),I('circle-play',15)+fmt(o.scene.start/12),'minor')}${href(simPath(o),'改数推演','minor')}${pdfLink(o,true)}</div></div>`).join('')}</section>`
 }
 function daily(n,d){
  const fs=uniq(day(n,d).map(o=>o.f));
  return fs.map(f=>href(procPath(f),`<span>${I('gauge',16)} 加练　绩效推演 · ${esc(f.p.name)}</span><small>通过 ${summary(f.tasks)} 组</small>`,'pmPair')).join('')
 }
 function dailyMD(n,d){
  return uniq(day(n,d).map(o=>o.f)).map(f=>'\n- 绩效推演　['+titleOf(f)+']('+pmPublic+procPath(f)+')　[讲解]('+pmPublic+viewPath(f,'intro')+')　[选印]('+pmPublic+paperPath(f.p.id)+')').join('')
 }
 function include(add){
  for(const [id,label]of refs)add('pm',base+(id?'/'+id:''),'高项专题','绩效推演 · '+label,'绩效目标 八大绩效域 第18章 海岛联票');
  for(const f of films)add('pm',procPath(f),'绩效推演',titleOf(f),[f.p.title,f.p.entry,f.p.remember,f.p.connect,f.p.prompt,f.p.frame].join(' '));
  for(const o of main){
   add('pm',path(o),'绩效目标',o.k+'　'+o.g.title,[query(o),...o.row.map(x=>local.data.pm?.notes?.[x.id])].join(' '));
   add('pm',path(word(o.k)),'绩效域写作',o.g.prompt,[o.g.name,o.g.review,o.f.p.name,o.k].join(' '))
  }
 }
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  if(lookup.has(data.pmBLast))d.pmBLast=data.pmBLast;
  if(film(data.pmBWatch))d.pmBWatch=data.pmBWatch;
  if(pmSpeeds.includes(data.pmBPace))d.pmBPace=data.pmBPace;
  if(watchModes.some(([k])=>k===data.pmBMode))d.pmBMode=data.pmBMode;
  d.pmBMute=data.pmBMute===true;d.pmBNoSub=data.pmBNoSub===true;d.pmBAuto=data.pmBAuto===true;
  for(const f of films){
   const v=data.pmBAt?.[f.p.id];if(Number.isFinite(v)&&v>=0&&v<f.seconds)d.pmBAt[f.p.id]=v
  }
 }
 function search(k){
  if(k==='bdQuery'&&$('#bdCatalog')){$('#bdCatalog').innerHTML=catalog();return true}
  return false
 }
 function view(p,x,y){
  if(film(p))return course(film(p));
  if(topic(p))return exercise(topic(p,['1','2'].includes(x)?+x:0));
  if(p==='list')return list(x);
  if(p==='watch'&&film(x))return player(film(x),y);
  if(p==='write')return word(x)?writePage(word(x)):writeHome();
  if(p==='sim'){
   const o=topic(x)||topic('G30');return simulate(o,fromPair(o,y))
  }
  if(p==='report')return report();
  if(p==='paper')return paper(x,y);
  return home()
 }
 function bind(){
  if($('#bdCourse'))$('#bdCourse').onchange=e=>go(procPath(film(e.target.value)));
  if($('#bdScope'))$('#bdScope').onchange=e=>go(base+'/list/'+e.target.value);
  if($('#bdExercise'))bindExercise($('#bdExercise'));
  if($('#bdWriting'))bindWriting($('#bdWriting'));
  if($('#bdSimulation'))bindSim($('#bdSimulation'));
  if($('#bdPaper'))bindPaper($('#bdPaper'));
  if($('#bdDraftMD'))$('#bdDraftMD').onclick=()=>download('高项-绩效推演-我的复盘.md',myNotes(),'text/markdown;charset=utf-8');
  bindWatch();
  const active=$('.bdNav .active');
  if(active){const menu=active.closest('nav');menu.scrollLeft=Math.max(0,active.offsetLeft-menu.offsetLeft-20)}
 }
 return {base,book,films,film,nOf,all,questions,writing,main,lookup,groups,topic,word,byCode,byPage,byScope,byProc,byTable,totalTime,voiceTime,
  path,procPath,viewPath,simPath,paperPath,play,day,choose,first,mark,parseNum,grade,last,points,progress,pdfPage,fromPair,changes,modes,scopeOpts,sortedWork,
  view,bind,search,include,recover,chapter,forUnit,evidence,relatedProcess,relatedTable,syllabus,page,daily,dailyMD,
  frameOf,pointOf,trackSrt,ceiling,atPause,watchModes,art,markdown,myNotes,paperHTML}
})();
