'use strict';
/* 九门课共用的课表。索引始终使用完整课时，语音文件的时间单独换算。 */
const pmReel=(()=>{
 const base='major/reel',courses=[
  ['series','教材微课','从教材的小节和问题切入','book-open'],['bridge','考纲跟学','校园冷链配送 · 271 个考点','list-tree'],
  ['weave','过程拆解','流动图书馆 · 49 个管理过程','workflow'],['board','绩效推演','海岛联票 · 八个绩效域','gauge'],
  ['solutions','案例讲评','25 组案例 · 每组三问','clipboard-list'],['evidence','案例联训','把过程和目标写成证据','clipboard-pen'],
  ['atlas','图表精讲','217 幅图 · 122 张表','table-2'],['clinic','考点辨析','429 道辨析与讲评','circle-check'],['workshop','章末讲评','按教材习题顺序复盘','book-open']
 ].map(([id,label,about,icon])=>({id,label,about,icon,films:[]}));
 const catalog=new Map(courses.map(m=>[m.id,m])),all=[],items=[],lines=[],byID=new Map(),byFile=new Map(),byPage=new Map(),byCode=new Map(),byScope=new Map(),byChapter=new Map();
 const fill=(a,b)=>a>0&&b>=a?Array.from({length:b-a+1},(_,j)=>+a+j):[];
 const put=(map,id,o)=>{if(id==null||id==='')return;if(!map.has(id))map.set(id,[]);map.get(id).push(o)};
 const tidy=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/制订/g,'制定').replace(/[–—－−]/g,'-').replace(/[\s。！？，、；：《》“”‘’【】…·\(\)「」\[\]，,'"/:!?]/gu,'');
 const pgFor=u=>pmMargin.list(u).map(t=>t.p);
 const rawWord=s=>String(s??'').trim();
 const ms=t=>Math.round(t*1000),sec=v=>Math.round(v*1000)/1000;
 const asTime=t=>{const s=Math.round(t);return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)};
 const exact=t=>pmClock(Math.floor(ms(t)/1000))+'.'+String(ms(t)%1000).padStart(3,'0');
 const fileName=f=>f.no+'-'+f.cat.label+'-'+f.title.replace(/[\\\/:*?"<>|]/g,'-');
 const caption=n=>n>24?'补充 '+n:'第 '+n+' 章';
 const cleanTitle=s=>String(s).replace(/\s{2,}/g,'　');
 function film(file,n,no,title,seconds,raw,src=null,kit=null){
  const cat=catalog.get(file.split('/')[0]),label=cat.label;
  const id=file.replace('/','_'),num=all.length;
  const f={id,file,cat,label,n,no:String(no),title:cleanTitle(title),seconds,num,raw,src,kit,list:[],cues:[],kind:cat.id};
  f.text=tidy([n,PM.titles[n],label,no,f.title,caption(n)].join(' '));
  all.push(f);cat.films.push(f);byID.set(id,f);byFile.set(file,f);put(byChapter,n,f);return f
 }
 function add(f,at,title,units,long,lesson,body='',pages,source=null,quiet=false){
  units=(Array.isArray(units)?units:[units]).filter(Boolean);
  const codes=units.map(u=>u.code),scopes=uniq(units.map(u=>u.scope).filter(Boolean));
  const u=units[0],pg=uniq((pages||units.flatMap(pgFor)).filter(i=>i>=1&&i<=730).map(Number)).sort((a,b)=>a-b);
  const ix=f.list.length;
  const o={f,ix,id:f.id+'_'+ix,title:cleanTitle(title),at,start:at,stop:f.seconds,units,codes,scopes,u,pg,long,lesson,body,cues:[],source,quiet};
  const meta=units.map(u=>[u.code,u.caption,u.title,u.parent,pmCut(u.scope)?.title,u.scope].join(' '));
  o.meta=tidy([o.title,...meta].join(' '));o.help=tidy(body);
  if(ix)f.list.at(-1).stop=at;
  f.list.push(o);items.push(o);
  for(const p of pg)put(byPage,p,o);
  for(const c of codes)put(byCode,c,o);
  for(const c of scopes)put(byScope,c,o);
  return o
 }
 const at=(f,t)=>f.list.findLast(o=>o.at<=t+.000001)||f.list[0];
 function cue(f,start,end,s,o){
  const i=f.cues.length,a=ms(start)/1000,b=ms(end)/1000;
  o=o||at(f,a);
  const c={f,o,i,id:f.id+'_'+i,a,b,s,text:tidy(s),spoken:!o.quiet};
  f.cues.push(c);o.cues.push(c);lines.push(c)
 }
 const cueAt=(f,t)=>f.cues.find(c=>c.a<=t+.000001&&c.b>t+.000001);
 const byTextTime=(f,lines)=>{let k=0;for(const [a,l]of pmReelClock[f.file])cue(f,a/1000,(a+l)/1000,lines[k++])};
 for(const key of pmSections){
  const us=pmUnits(key),[name,,seconds]=PM.sections[key],u=us[0];
  const f=film('series/'+pmDash(key),u.chapter,key,u.exercise?'章末案例 · '+u.caption:name,seconds,pmPath(u,true),us);
  for(const z of us)add(f,z.start,pmItemName(z),z,pmPath(z,true),pmPath(z),[z.key,z.hook,z.opening,z.theory,z.boards?.flat().join(' '),z.cue?.flat().join(' '),z.story].filter(Boolean).join(' '),null,z);
  byTextTime(f,us.flatMap(u=>u.subs.map(v=>v[1])))
 }
 for(const x of pmSolutions){
  const u=pmExample(x.n),n=x.n,z=n===25?pmFind('25'):u;
  const f=film('solutions/film'+n,n,'C'+pad(n),x.title,x.seconds,pmSolvePath(n),x);
  add(f,0,'读材料 · '+x.title,z,pmSolvePath(n),pmRecord(u),u.story);
  x.questions.forEach((q,j)=>add(f,q.at,'第 '+q.num+' 问 · '+q.topics[0][1],z,pmSolvePath(n,q.num),pmRecord(u),u.tasks[j].slice(0,2).join(' ')+q.topics.flat().join(' '),null,q));
  for(const [a,b,s]of x.subs)cue(f,a,b,s)
 }
 for(const kit of [pmClinic,pmWorkshop,pmEvidence])for(const x of kit.films){
  const n=x.ch||x.n,ev=kit===pmEvidence,wk=kit===pmWorkshop;
  const f=film(x.file,n,ev?x.rows[0].code+'–'+x.rows.at(-1).code:pad(n),x.title,x.seconds,ev?kit.resume(x):kit.play(x),x,kit);
  for(const o of x.rows){
   const where=ev?kit.play(o):kit.play(x,o);
   add(f,o.start,o.title,ev?uniq([o.u,...pmUnits(o.section)]):o.u,where,kit.path(o),[o.focus,o.prompt,o.ex,o.clue,o.options?.join(' '),o.book,o.reading,o.error,o.label,o.points?.join(' ')].filter(Boolean).join(' '),ev||wk?[o.pg]:null,o,!!o.quiet)
  }
  if(wk)byTextTime(f,x.rows.flatMap(o=>o.subs.map(v=>v[1])));
  else if(ev)for(const o of x.rows)for(const [a,b,s]of o.subs)cue(f,a,b,s);
  else{
   const text=x.rows.map(o=>o.script||'').join('');let j=0;
   for(const [a,l,len]of pmReelClock[f.file]){cue(f,a/1000,(a+l)/1000,text.slice(j,j+len));j+=len}
  }
 }
 for(const x of pmAtlas.films){
  const f=film(x.file,x.n,pad(x.n),x.title,x.seconds,pmAtlas.resume(x),x,pmAtlas);
  for(const r of x.rows){
   const o=add(f,r.t[0],r.title,r.u,pmAtlas.play(r),pmAtlas.path(r),[r.k,r.note,r.prompt,r.hint,r.ans,r.trap,r.nodes.join(' ')].join(' '),fill(r.p,r.end),r);
   for(const [a,b,s]of r.subs)cue(f,o.at+.5+a,o.at+.5+b,s,o)
  }
 }
 for(const kit of [pmWeave,pmBoard,pmTrail])for(const x of kit.films){
  const p=x.p,we=kit===pmWeave,bd=kit===pmBoard,n=we?p.chapter:bd?18:p.num;
  const f=film(x.file,n,p.id,p.name+' · '+p.title,x.seconds,kit.viewPath(x),x,kit);
  for(const r of x.scenes){
   const h=we?r.l?x.rows.find(o=>o.scene===r):x.one:bd?r.g?kit.topic(r.g.id):null:r.q?kit.topic(r.q.anchor):null;
   const units=we?r.l?h.u:pmUnits(p.section):bd?h?h.u:x.units:h?h.units:[];
   const pages=r.l?fill(r.l.p,r.l.q):r.g?[r.g.page]:r.q?[r.q.page]:we?[p.tablePage]:undefined;
   const lesson=h?kit.path(h):kit.procPath(x);
   const title=we&&r.l?['输入','工具与技术','输出'][r.col]+' · '+r.title:r.title;
   const body=[p.title,r.key,r.q?.setup,r.q?.claim,r.q?.why,r.g?.name,h?.title,h?.prompt,r.l?.hint,r.l?.answer,r.l?.tags?.join(' '),!h&&p.lead].filter(Boolean).join(' ');
   const o=add(f,r.start/12,title,units,kit.viewPath(x,r.key),lesson,body,pages,r);
   for(const [a,b,s]of r.subs)cue(f,o.at+.5+a,o.at+.5+b,s,o)
  }
 }

 function sheets(o){
  const {f,u,source:r}=o,a=[],p=f.src.p;
  const add=(label,title,body,ask=false)=>{const list=Array.isArray(body)?body:[body];a.push({label,title,body:list.filter(s=>typeof s==='string'&&s),ask})};
  if(f.kind==='series')return pmSlides(u);
  if(f.kind==='solutions'){
   const h=pmExample(f.n);
   if(!r){
    add('情境材料',h.caption,h.story);
    add('先试答','写下每一问的思路',h.tasks.map(([s],i)=>'第 '+(i+1)+' 问　'+s),true)
   }else{
    const [q,v,n]=h.tasks[r.num-1];add('独立作答',o.title,q,true);
    for(const [,t,...s]of r.topics)add('拆解',t,s);
    add('参考作答',n,v)
   }
  }else if(f.kind==='evidence'){
   add('用材料作答',r.focus,r.prompt,true);add('对应证据',r.title,r.points);add('容易丢分的地方',r.label,r.error)
  }else if(f.kind==='clinic'){
   add('先选一项',r.title,[r.prompt,...r.options.map((s,i)=>'ABC'[i]+'　'+s)],true);
   add('核对思路','ABC'[r.key]+'　'+r.options[r.key],[r.clue,r.ex])
  }else if(f.kind==='workshop'){
   add('换个情境再想',r.title,[r.reading,r.prompt],true);
   add('原题导读',r.book,[r.ans,r.why,r.how])
  }else if(f.kind==='atlas'){
   add('读图',r.key,r.note);add('试着回答',r.title,r.prompt,true);add('核对与辨析',r.title,[r.answer,r.trap])
  }else if(f.kind==='weave'){
   if(r.l){
    add('提取关键词',o.title,[r.l.hint,...(r.l.tags||[])]);
    add('放进项目',p.name,r.l.answer)
   }else{
    if(r.key==='case')add('情境判断',p.title,[p.decision,...f.src.options],true);
    else if(r.key==='answer')add('选择依据',p.name,[p.yes,p.why]);
    else if(r.key==='view')add('推演',p.figure[1],p.figure[2].map(([a,b])=>a+'　'+b));
    else if(r.key==='chain')add('过程路线',p.name,p.anchors.map(([i,v],j)=>['输入','工具与技术','输出'][j]+'　'+v));
    else add('回顾与复述',p.name,pmUnits(p.section).map(v=>v.caption+'　'+v.items.join('、')))
   }
  }else if(f.kind==='board'){
   if(!r.g){
    if(r.key==='intro')add('项目问题',p.title,[p.lead,p.prompt],true);
    else if(r.key==='map')add('判断依据',p.name,[p.remember,p.answer]);
    else add('跨域应用',p.name,[p.connect,...p.goals.map(g=>g.name)])
   }else{
    const g=r.g;
    if(r.key===g.id){
     add('预期目标',g.name,[g.concept,g.target,g.test]);add('随堂计算',g.title,[g.calc.desc,g.limit,g.ask],true)
    }else if(r.key===g.id+'q')add('判断证据',g.title,g.options.map(([s])=>s),true);
    else if(r.key===g.id+'a'){
     add('演算',g.calc.status,[...g.calc.steps,g.calc.take]);
     add('判断依据',g.title,g.options.map(([s,v])=>s+'　'+v))
    }else{add('行动与检查',g.title,[g.action,g.check,g.fallacy]);add('写进案例或论文',g.prompt,g.review)}
   }
  }else if(f.kind==='bridge'){
   if(!r.q){
    if(r.key==='intro')add('情境导入',p.title,[p.lead,p.prompt],true);
    else add('判断依据',p.name,[p.answer,p.next])
   }else{
    const q=r.q;
    if(r.key===q.anchor)add('先作判断',q.name,[q.setup,q.claim],true);
    else add('结论与理由',q.ok?'判断成立':'判断不成立',[q.why,'依据　'+q.proof,'干扰项　'+q.red])
   }
  }
  return a
 }
 const cards=[];
 function addSheets(o){
  const f=o.f;f.deck??=[];
  const list=sheets(o).map(r=>{
   const tag='h'+(f.deck.length+1),plain=[r.label,r.title,...r.body].join(' '),h={...r,tag,o,f,plain,text:tidy(plain),idx:f.deck.length};
   f.deck.push(h);cards.push(h);return h
  });
  o.deck=list;o.reading=list.map(h=>h.text).join(' ');
  const tagSets=({'10.7.2':'CPM 关键路径法 关键路线 总浮动时间 自由浮动时间 总时差 自由时差','11.6.2':'EVM EV PV AC SV CV SPI CPI BAC ETC EAC VAC 挣值管理 挣值分析 完工估算 完工尚需估算 偏差分析 成本绩效指数 完工尚需绩效指数 TCPI','10.8.2':'SPI SV 挣值分析 进度偏差 进度绩效指数','10.6.2':'PERT 三点估算 计划评审技术 β 分布','9.6.2':'WBS 工作分解结构','8.8.2':'CCB 变更控制委员会','15.6.2':'EMV 预期货币价值','7.2.1':'可行性研究 财务评价','21.1.1':'现值 终值 复利 年金','21.1.2':'NPV 净现值 IRR 内部收益率 投资回收期 财务评价','11.5.3':'成本基准'}[o.u?.code]);
  if(f.kind==='series'&&tagSets){o.terms=tagSets;o.meta+=tidy(tagSets)}
 }

 const total=sum(all.map(f=>f.seconds));
 for(const o of items){
  addSheets(o);
  o.words=o.cues.map(c=>c.text).join('');
  o.trace=o.cues.map(c=>c.s).join('');
 }
 const ordered=all.slice().sort((a,b)=>a.n-b.n||courses.indexOf(a.cat)-courses.indexOf(b.cat)||a.num-b.num);
 const point=(f,v)=>base+'/play/'+f.id+(v?'/'+v:'');
 const learn=h=>point(h.f,h.tag);
 const part=o=>point(o.f,'p'+(o.ix+1)),locate=c=>point(c.f,'s'+(c.i+1));
 const page=i=>base+'/page/'+i,scope=s=>base+'/scope/'+pmDash(s),unit=u=>base+'/unit/'+pmDash(u.code),chapter=n=>base+'/chapter/'+n,byKind=k=>base+'/course/'+k;
 const clipTimes=o=>o.cues.map(c=>[c.a,c.b,c.s]);
 function decide(f,k){
  if(!f)return null;
  if(!k)return {t:0,o:f.list[0],hint:'从头开始'};
  if(k==='resume')return {t:resumeTime(f),o:at(f,resumeTime(f)),hint:'接着看'};
  const m=/^([psh])([1-9]\d{0,4})$/.exec(k);if(!m)return null;
  if(m[1]==='h'){
   const h=f.deck[+m[2]-1];return h?{t:h.o.at,o:h.o,h,hint:'第 '+(h.idx+1)+' 张讲义'}:null
  }
  if(m[1]==='s'){
   const c=f.cues[+m[2]-1];return c?{t:c.a,o:c.o,c,hint:'第 '+(c.i+1)+' 句'}:null
  }
  const o=f.list[+m[2]-1];return o?{t:o.at,o,hint:'第 '+(o.ix+1)+' 段'}:null
 }


 const home=(page=1)=>base+(page>1?'/list/'+page:'');
 const daysPath=(n,t)=>base+'/days/'+n+'/'+t;
 const groups=[['','全部课程'],['open','正在看'],['saved','已标记'],['new','还没看'],['done','已学完'],['review','关联错题']];
 const clone=v=>v?{...v}:{};
 const own=(f,d=db)=>d.pmReels?.[f.id]||{};
 const entry=(f,d=db)=>(d.pmReels??={})[f.id]??={};
 const safeTime=(f,t)=>Number.isFinite(t)&&t>=0&&t<f.seconds?t:0;
 const history=f=>own(f).touched||0;
 const resumeTime=f=>{
  const st=own(f);if(Number.isFinite(st.pos))return safeTime(f,st.pos);
  if(f.kind==='series'){
   const us=f.list.map(o=>o.u),end=us.every(u=>db.watch?.[u.id]?.ended);
   const near=us.find(u=>u.id===db.pmLast&&!db.watch?.[u.id]?.ended)||us.find(u=>!db.watch?.[u.id]?.ended);
   if(end||!near)return 0;
   const time=db.watch?.[near.id]?.position;
   return safeTime(f,time>=near.start&&time<near.stop-.35?time:near.start)
  }
  const key=({clinic:'pmClinicAt',workshop:'pmWAt',evidence:'pmDAt',atlas:'pmAAt',weave:'pmVAt',board:'pmBAt',bridge:'pmHAt'})[f.kind];
  const v=f.kind==='solutions'?db.pmFilms?.[f.n]?.at:db[key]?.[f.src.p?.id??f.src.n];
  return safeTime(f,v)
 };
 const unitDone=(u,d=db)=>!!d.watch?.[u.id]?.ended;
 const done=f=>own(f).done??(f.kind==='series'?f.src.every(u=>unitDone(u)):f.kind==='solutions'?!!db.pmFilms?.[f.n]?.ended:false);
 const started=f=>!!history(f)||resumeTime(f)>.1;
 const resumePath=f=>point(f,resumeTime(f)>.1?'resume':'');
 const isWrong=o=>o.units.some(u=>db.results[u.id]?.miss||db.results[pmClinic.byCode.get(u.code)?.id]?.miss||db.results[pmTrail.byCode.get(u.code)?.id]?.miss||pmSession.hasMiss(u));
 const sectionMarks=f=>own(f).marks||{},markCount=f=>Object.keys(sectionMarks(f)).length;
 const clipKey=(type,i)=>type+(i+1);
 const signed=(f,p)=>!!sectionMarks(f)[p],step=p=>+(p?.slice(1)||0)-1;
 const isMine=o=>Object.keys(sectionMarks(o.f)).some(k=>decide(o.f,k)?.o===o);
 const doneStat=f=>done(f)?'已学完':started(f)?'接着看 '+pmClock(resumeTime(f)):'未开始';
 const applyMark=(f,k,v)=>{
  if(!/^[psh]\d+$/.test(k)||!decide(f,k))return;
  const dest=entry(f);dest.marks??={};
  if(v==null){delete dest.marks[k];if(!Object.keys(dest.marks).length)delete dest.marks}
  else dest.marks[k]={text:String(v||'').slice(0,700),time:Date.now()};
  save()
 };
 function toList(){
  return all.flatMap(f=>Object.entries(sectionMarks(f)).map(([tag,rec])=>({f,tag,...decide(f,tag),...rec}))).sort((x,y)=>y.time-x.time)
 }
 function watchStamp(f,t,finished=false,keep=true,d=db){
  if(track!=='pm'||d!==db||!Number.isFinite(t))return;
  const s=entry(f,d);d.pmReelLast=f.id;s.touched=Date.now();
  s.pos=finished||t>=f.seconds?0:safeTime(f,sec(t));
  if(keep)save()
 }
 function manual(f,v){
  entry(f).done=!!v;save()
 }
 const freshNote=r=>typeof r?.text==='string'&&r.text.length<=700&&Number.isSafeInteger(r.time)&&r.time>=0;
 function recover(d,data){
  d.pmReels={};
  if(byID.has(data.pmReelLast))d.pmReelLast=data.pmReelLast;
  d.pmReelPace=pmSpeeds.includes(data.pmReelPace)?data.pmReelPace:1;
  d.pmReelVoices=data.pmReelVoices===true;d.pmReelFollow=data.pmReelFollow===true;
  d.pmReelMode=data.pmReelMode==='parts'?'parts':'captions';
  for(const f of all){
   const h=data.pmReels?.[f.id];if(!h||typeof h!=='object'||Array.isArray(h))continue;
   const record={};
   if(typeof h.done==='boolean')record.done=h.done;
   if(Number.isFinite(h.pos)&&h.pos>=0&&h.pos<f.seconds)record.pos=h.pos;
   if(Number.isSafeInteger(h.touched)&&h.touched>=0)record.touched=h.touched;
   for(const [tag,rec]of Object.entries(h.marks||{})){
    if(!/^[psh][1-9]\d{0,4}$/.test(tag)||!decide(f,tag)||!freshNote(rec))continue;
    record.marks??={};record.marks[tag]={time:rec.time,text:rec.text}
   }
   if(Object.keys(record).length)d.pmReels[f.id]=record
  }
 }
 const markRoute=(f,h)=>point(f,h);
 function mdLog(savedOnly=false){
  const header='# 信息系统项目管理师 · 视频复习记录\n\n';
  const clipMD=toList().map(v=>'## '+v.f.label+'　'+v.o.title+' · '+exact(v.t)+'\n\n'+(v.h?'**讲义**　'+v.h.plain+'\n\n':v.c?'**字幕**　'+v.c.s+'\n\n':'')+(v.text?'**我的笔记**　'+v.text+'\n\n':'')+'[从这里播放]('+pmPublic+point(v.f,v.tag)+')　·　[原课]('+pmPublic+v.o.long+')　·　[对应讲义或练习]('+pmPublic+v.o.lesson+')\n').join('\n');
  return header+'[个人视频课表]('+pmPublic+base+')　·　[标记与笔记]('+pmPublic+base+'/marks)\n\n'+(savedOnly?'':'学完 '+all.filter(done).length+' / 347 节。课表勾选、原课观看和答题记录分开。勾选不代表考试成绩。\n\n'+ordered.filter(f=>started(f)||done(f)).map(f=>'- ['+(done(f)?'x':' ')+'] ['+f.label+'　'+f.no+'　'+f.title+']('+pmPublic+resumePath(f)+')　'+doneStat(f)).join('\n')+'\n\n')+(clipMD||'还没有时间点标记。\n')
 }
 function accepted(k,f){
  switch(k){
   case 'done':return done(f);
   case 'new':return !done(f)&&!started(f);
   case 'open':return !done(f)&&started(f);
   case 'saved':return !!markCount(f);
   case 'review':return f.list.some(isWrong);
   default:return true
  }
 }
 function plan(n,t){
  if(!['30','60'].includes(String(n))||!Number.isInteger(+t)||String(+t)!==String(t)||+t<1||+t>+n)return null;
  const d=pmBuildDays(+n)[t-1];if(!d)return null;
  const ls=d.list.map(u=>byCode.get(u.code).find(o=>o.f.kind==='series'));
  return {d,ls,title:n+' 天计划 · 第 '+t+' 天',path:pmDayPath(+n,+t),tag:n+'_'+t}
 }
 function route(k,x,y){
  if(k==='play')return !!decide(byID.get(x),y);
  if(k==='days')return !!plan(x,y);
  if(y)return false;
  if(k==='unit')return byCode.has(pmCode(x));
  if(k==='scope')return byScope.has(pmCode(x));
  if(k==='map'&&!x)return true;
  if(k==='chapter'||k==='map')return String(+x)===String(x)&&byChapter.has(+x);
  if(k==='page')return String(+x)===String(x)&&byPage.has(+x);
  if(k==='course')return catalog.has(x);
  if(k==='list')return !x||groups.some(a=>a[0]===x);
  return !x&&(!k||k==='marks')
 }
 const token=(k,x,y)=>[k,x,y].filter(Boolean).join('/');
 function selected(k='',x='',y=''){
  const id=token(k,x,y),url=base+(id?'/'+id:'');
  let intro='',back='',n=0,pool=null,kind='',mode='',pre='',cf='';
  if(k==='course'){kind=x;intro=catalog.get(x).label}
  if(k==='list'){mode=x;intro=groups.find(v=>v[0]===x)?.[1]||''}
  if(k==='chapter'){n=+x;intro=pmCaption(n);back=href(pmChapter(n),'本章讲义','link')}
  if(k==='unit'){
   const u=pmFind(pmCode(x));n=u.chapter;pool=byCode.get(u.code);intro=pmItemName(u);
   back=pmUnit(u,'读本项讲义')
  }
  if(k==='scope'){
   const q=pmCut(pmCode(x));n=q.chapter;pool=byScope.get(q.scope);intro='大纲 '+q.scope+'　'+q.title;
   back=href('major/syllabus/'+n+'/'+pmDash(q.scope),'大纲对照','link')
  }
  if(k==='page'){
   pool=byPage.get(+x);intro='教材第 '+(+x)+' 页 · PDF 第 '+(+x+15)+' 页';
   back=href(pmPageIndex(+x),'逐页精读','link')
  }
  if(k==='days'){
   const h=plan(x,y);pool=h.ls;intro=h.title+'　'+h.d.tag;back=href(h.path,'回到学习计划','link');cf=h.tag
  }
  return {id,k,x,y,url,intro,back,n,kind,mode,pool,pre,cf}
 }
 function term(raw){
  const s=rawWord(raw).normalize('NFKC').toLowerCase();
  if(['itto','49个过程','四十九个过程','49个管理过程','49个项目管理过程','管理过程'].includes(s.replace(/\s+/g,'')))return {type:'weave',desc:'49 个项目管理过程 · 输入、工具与技术、输出'};
  const field=(s.replace(/^第?\s*([0-9]+)\s*(?:页)$/,'教材$1'));
  if(/^(?:10|十)大(?:项目)?管理(?:知识领域|领域)?$/.test(s))return {lo:8,hi:17,desc:'十大管理 · 教材第 8–17 章'};
  if(/^(?:8|八)大(?:项目)?绩效域$/.test(s))return {ch:18,desc:'八大绩效域 · 教材第 18 章'};
  const p=field.match(/^(?:page|pdf|印刷页?|教材)?\s*第?\s*(\d{1,4})\s*(?:页)?$/);
  if(p&&(!/^\d{1,4}$/.test(s)||+s>26)){
   const v=+p[1]-(s.startsWith('pdf')?15:0);
   return {pg:v,desc:v>730||v<1?'页码超出范围。教材为第 1–730 页，配套 PDF 为第 16–745 页。':'按教材第 '+v+' 页查找'}
  }
  if(/^(?:第\s*)?\d{1,2}\s*章$/.test(s)||/^\d{1,2}$/.test(s))return {ch:+s.match(/\d+/)[0]};
  const r=/^(大纲|考纲|教材|课程)?\s*(\d{1,2}(?:[.\-]\d{1,2}){1,2})$/.exec(s);
  if(r&&s.indexOf('-')===-1)return {code:pmCode(r[2]),exam:/纲/.test(r[1]||'')};
  const a=/^(?:考纲|大纲)\s*(\d+)$/.exec(s);if(a)return {code:a[1],exam:true};
  return {words:s.split(/\s+/).map(tidy).filter(Boolean)}
 }
 function hits(group,opts={}){
  const {raw='',n=0,kind='',mode='',only=false}=opts,query=term(raw),w=query.words||[];
  const symbol=!only&&/^[A-Za-z]{2,8}$/.test(raw.trim())?raw.trim().toUpperCase():'';
  const search=raw.trim()!==''&&query.ch==null&&!query.lo&&!query.type,target=!!group.pool||search||only;
  const set=group.pool&&new Set(group.pool),hits=[],byFilm=new Map();
  const list=group.k==='days'?uniq(group.pool.map(o=>o.f)):ordered;
  for(const f of list){
   if(query.type&&query.type!==f.kind||n&&n!==f.n||query.lo&&(f.n<query.lo||f.n>query.hi)||kind&&f.kind!==kind||query.ch!=null&&query.ch!==f.n||!accepted(mode,f))continue;
   if(!target){
    hits.push({f,o:null,c:null,w:[],t:resumeTime(f),link:resumePath(f)});continue
   }
   for(const o of f.list){
    if(set&&!set.has(o)||query.pg!=null&&!o.pg.includes(query.pg))continue;
    if(query.code&&!((query.exam?o.scopes:o.codes.concat(o.scopes)).some(s=>s===query.code||s.startsWith(query.code+'.'))))continue;
    if(mode==='review'&&!isWrong(o)||mode==='saved'&&!isMine(o))continue;
    if(symbol&&!codeHits([o.body,o.terms,o.title,PM.titles[f.n],o.trace,...o.deck.map(h=>h.plain)].filter(Boolean).join(' '),symbol))continue;
    const bodyWords=w.filter(s=>o.words.includes(s)&&(!symbol||codeHits(o.trace,symbol)));
    if(only&&!o.cues.length)continue;
    if(w.some(s=>!o.words.includes(s)&&(only||!o.meta.includes(s)&&!o.help.includes(s)&&!o.reading.includes(s)&&!f.text.includes(s))))continue;
    const first=o.cues.find(c=>bodyWords.length&&bodyWords.every(s=>c.text.includes(s))&&(!symbol||codeHits(c.s,symbol)));
    let start=first,z=null;
    if(bodyWords.length&&!first){
     const sw=bodyWords[0],i=o.words.indexOf(sw);let pos=0;
     start=o.cues.find(c=>{pos+=c.text.length;return pos>i});z=o.trace
    }
    let h=null;const pageQuery=query.pg||(group.k==='page'?+group.x:0);
    if(!start&&!only){
     if(pageQuery)h=o.deck.find(h=>h.pg?.p===pageQuery&&!h.ask);
     if(w.length)h=o.deck.find(h=>w.every(s=>h.text.includes(s))&&(!symbol||codeHits(h.plain,symbol)))||h;
    }
    const candidates=start?o.cues.filter(c=>bodyWords.every(s=>c.text.includes(s))):[];
    const take=only&&w.length&&candidates.length?candidates:[start];
    for(const c of take){
     const match=w.length&&o.terms&&w.every(s=>symbol?codeHits(o.terms,symbol):tidy(o.terms).includes(s))?7:w.length&&w.every(s=>tidy(o.title).includes(s))?5:f.kind==='series'&&h?4:w.length&&w.some(s=>o.meta.includes(s))?3:h?2:0;
     const hit={f,o,c,h,w,t:c?.a??o.at,link:c?locate(c):h?learn(h):part(o),z,match};
     hits.push(hit)
    }
   }
  }
  if(w.length)hits.sort((a,b)=>Number(!!b.c)-Number(!!a.c)||b.match-a.match);
  for(const row of hits)put(byFilm,row.f.id,row);
  return {hits,query,raw,target,byFilm,seconds:sum([...byFilm.values()].map(a=>a[0].f.seconds))}
 }


 const I0=(s,n=16)=>I(icons[s]?s:'book-open',n);
 const choose=(k,name,opts,v)=>`<label class="select"><select id="${k}" aria-label="${esc(name)}">${opts.map(([s,t])=>`<option value="${esc(s)}" ${String(s)===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>${I('chevron-down',15)}</label>`;
 const title=f=>f.no+'　'+f.title;
 const meta=f=>caption(f.n)+'　·　'+f.label;
 const icon=(f,n=17)=>I0(f.cat.icon,n);
 const countFilms=(a)=>uniq(a.map(o=>o.f)).length;
 const pageHint=(o,pg=null)=>pg?'教材 '+pg+' 页':!o.pg.length?'':o.pg.length===1?'教材 '+o.pg[0]+' 页':o.pg.at(-1)-o.pg[0]===o.pg.length-1?'教材 '+o.pg[0]+'–'+o.pg.at(-1)+' 页':'含教材 '+o.pg[0]+' 等 '+o.pg.length+' 页';
 const sourceLink=(o,p='')=>o.pg.length?href(pmPageIndex(p||o.pg[0]),pageHint(o,p),'minor'):'';
 const scopeLink=o=>o.scopes.length===1?href('major/syllabus/'+pmCut(o.scopes[0]).chapter+'/'+pmDash(o.scopes[0]),'大纲 '+o.scopes[0],'link'):'';
 const groupLink=(active,t,l)=>href(t,l,active?'rvOn':'',active?'aria-current="page"':'');
 const tabs=k=>`<nav class="rvTabs" aria-label="视频课表">${groupLink(k==='browse',base,'全部视频')}${groupLink(k==='map',base+'/map','教材与考纲')}${groupLink(k==='marks',base+'/marks','标记与笔记')}${href('major/schedule','学习计划') }${href('major/print','打印资料')}</nav>`;
 function header(kind,title,actions=''){
  return `<div class="row between pmBack">${crumb('major','高项专题')}<div class="buttons">${href(pmJourney.base,'全章串讲','minor')}${href('major/syllabus','对照大纲','minor')}</div></div>`+
   heading(title,'9 类课程　·　347 节　·　25 小时 42 分 40 秒　·　含静读与练习',actions||href(base+'/marks',I0('bookmark')+' 我的标记','btn'))+tabs(kind)
 }
 const continueBtn=f=>href(resumePath(f),I('play',16)+(resumeTime(f)>.1?' 接着看 '+pmClock(resumeTime(f)):' 播放'),'btn primary');
 const summary=f=>[f.label,asTime(f.seconds),f.list.length+' 段',f.cues.length+' 句字幕'].join('　·　');
 function shelf(){
  const previous=byID.get(db.pmReelLast),fm=byID.get('series_'+pmDash(pmActive().section));
  const f=previous&&!done(previous)?previous:fm&&!done(fm)?fm:ordered.find(f=>!done(f))||ordered[0],o=at(f,resumeTime(f));
  return `<section class="panel rvShelf"><div>
   <div class="rvMeta">${previous&&!done(previous)||started(f)?'继续观看':'从这里开始'}　/　${meta(f)}</div>
   <h2>${esc(title(f))}</h2><p>${esc(o.title)}　·　${asTime(f.seconds)}　·　${f.cues.length} 句字幕</p>
   <div class="buttons">${continueBtn(f)}${href(o.lesson,'讲义与练习','btn')}${href(chapter(f.n),'同章视频','minor')}</div>
   </div><div class="rvShelfProgress">
   <div class="row between"><b>全书视频</b><span>${all.filter(done).length} / 347</span></div>${meter(all.filter(done).length,347)}
   <div class="buttons">${href(base+'/list/open','正在看 '+all.filter(o=>accepted('open',o)).length,'link')}${href(base+'/list/review','关联错题','link')}${href(base+'/map','检查覆盖','link')}</div>
   </div></section>`
 }
 const defaultOptions=g=>({raw:'',kind:g.kind,n:g.pool?0:g.n,mode:g.mode,only:false,index:0});
 function readOpt(g){
  if(state.rvSearch?.group===g.id)return state.rvSearch;
  return {group:g.id,...defaultOptions(g)}
 }
 const markers=(id,label,items,n)=>choose(id,label,items,n);
 const escapeRx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 function highlight(s,raw){
  const rs=raw.split(/\s+/).filter(x=>x.length>0&&x.length<=80);
  if(!rs.length)return esc(s);
  const re=new RegExp('('+rs.map(escapeRx).join('|')+')','gi');
  return String(s).split(re).map((v,i)=>i%2?'<mark>'+esc(v)+'</mark>':esc(v)).join('')
 }
 const mainLink=(f,txt,cls='minor')=>href(point(f),txt,cls);
 const btn=(id,label,cls='minor',attrs='')=>`<button type="button" class="${cls}" id="${id}" ${attrs}>${label}</button>`;
 const flag=(f,k)=>signed(f,k)?I0('bookmark-check')+' 已标记':I0('bookmark')+' 标记';
 function searchExcerpt(hit,raw){
  const {o,c,z,w,h}=hit;
  if(!o||!w.length)return '';
  if(h)return `<p>${highlight(h.plain,raw)}</p>`;
  if(o.terms&&w.some(v=>tidy(o.terms).includes(v)))return `<p>${highlight(o.terms,raw)}</p>`;
  if(c&&!z)return `<p class="rvQuote">${highlight(c.s,raw)}</p>`;
  if(c){
   const arr=o.cues.slice(o.cues.indexOf(c));let len=0;const ss=[];
   for(const item of arr){ss.push(item.s);len+=item.s.length;if(len>Math.max(70,raw.length+25))break}
   return `<p class="rvQuote">${highlight(ss.join(''),raw)}</p>`;
  }
  const raw0=raw.split(/\s+/).find(q=>q&&o.body.includes(q));
  if(raw0&&o.body){
   const index=o.body.indexOf(raw0),a=Math.max(0,index-22),b=index+raw0.length+34;
   return `<p>${a?'…':''}${highlight(o.body.slice(a,b),raw)}${b<o.body.length?'…':''}</p>`
  }
  return ''
 }
 function result(hit,raw='',p=0){
  const {o,c,h,link,f,t}=hit;
  const lab=o?o.title:title(f),line=o?(c?'第 '+(c.i+1)+' 句':h?'随课讲义':'第 '+(o.ix+1)+' 段'):f.list.length+' 段 · '+f.cues.length+' 句';
  const body=o?esc(f.no+'　'+f.title):'';
  const small=`<span>${icon(f,15)} ${f.label}</span><span>${caption(f.n)}</span><span>${line}</span>`;
  const pg=o&&pageHint(o,p||null),s=doneStat(f);
  return `<article class="rvResult">
   ${href(link,`<div class="rvMeta rvBadges">${small}${c&&!c.spoken?'<span>文字讲评</span>':''}${o&&!o.cues.length?'<span>静音板书</span>':''}</div>
    <h3>${highlight(lab,raw)}</h3>${searchExcerpt(hit,raw)}
    ${o?`<small>${body}</small>`:`<small>${esc(PM.titles[f.n])}　·　${s}${markCount(f)?'　·　'+markCount(f)+' 处标记':''}</small>`}`,'rvMainLink')}
   <div class="rvActs">${href(link,I('play',15)+' '+(o?pmClock(t):asTime(f.seconds)),'btn small','aria-label="播放 '+esc(lab)+'，从 '+exact(t)+' 开始"')}
    <div class="buttons">${o?pg?sourceLink(o,p||''):scopeLink(o):href(chapter(f.n),'同章','minor')}${href((o||at(f,t)).lesson,'讲义与练习','minor')}</div></div></article>`
 }
 const pageSize=18;
 function navPages(ix,len){
  const pages=Math.ceil(len/pageSize);
  return pages<2?'':`<div class="row between rvPaginate"><button type="button" class="btn" data-rv-page="${ix-1}" ${ix?'':'disabled'}>上一页</button>
   <div class="buttons"><span>第</span>${choose('rvNum','结果页',fill(1,pages).map(i=>[i,i]),ix+1)}<span>页 / 共 ${pages} 页</span></div><button type="button" class="btn" data-rv-page="${ix+1}" ${ix+1>=pages?'disabled':''}>下一页</button></div>`
 }
 function resultList(g,opts){
  const {hits:ls,query,raw,target}=hits(g,opts),idx=Math.min(Math.max(0,Math.ceil(ls.length/pageSize)-1),opts.index||0);
  const start=idx*pageSize,list=ls.slice(start,start+pageSize);
  const range=ls.length>pageSize?'　·　显示 '+(start+1)+'–'+(start+list.length):'';
  const note=query.desc||(!target?'含读题、独立练习与静音板书':'点开可定位视频、字幕或随课讲义');
  return `<div class="rvCount row between"><h2 tabindex="-1" id="rvCount" aria-live="polite">${ls.length} ${target?'处匹配':'节视频'}${range}</h2><small>${esc(note)}</small></div>`+
   (ls.length?list.map(r=>result(r,raw,query.pg||g.k==='page'&&+g.x||0)).join('')+navPages(idx,ls.length):
   `<div class="rvEmpty"><p>${opts.mode==='saved'?'播放时点句末的书签，可以留下时间点和笔记。':opts.mode==='review'?'教材默写、考点辨析和考纲主问题中的当前错题会显示在这里。':'没有符合条件的视频。试试“10.7.2”“教材 332 页”或“消除了一比特”。'}</p>${href(base,'重看全部课程','link','data-rv-reset="1"')}</div>`)
 }
 const chapterItems=[['0','全部章节'],...pmChapters.map(n=>[n,pmCaption(n)])];
 const filterItems=[['','全部课型'],...courses.map(t=>[t.id,t.label])];
 const modeItems=[['','全部状态'],...groups.slice(1)];
 const menuBtn=(k,v,txt,pressed=false)=>`<button type="button" data-rv-field="${k}" data-rv-val="${esc(v)}" aria-pressed="${!!pressed}">${esc(txt)}</button>`;
 function filters(g,st){
  const topic=g.pool?`<div class="rvNotice"><b>${esc(g.intro)}</b><div class="buttons">${g.back}${href(base,'退出限定范围','minor','data-rv-reset="1"')}</div></div>`:'';
  const list=g.pool?.length?uniq(g.pool.map(o=>o.f.kind)):null;
  const pickers=`<div class="rvInputs">
   <label class="rvBar">${I0('search',18)}<input id="rvSearch" type="search" aria-label="搜索字幕、知识点或编号" maxlength="100" placeholder="搜字幕、讲义、页码或大纲编号" value="${esc(st.raw)}"></label>
   ${g.pool?'':choose('rvChapter','筛选章节',chapterItems,st.n)}
   ${choose('rvCourse','筛选课型',filterItems.filter(x=>!x[0]||!list||list.includes(x[0])),st.kind)}
   ${choose('rvStatus','筛选进度',modeItems,st.mode)}
   </div>`;
  return `<section class="panel rvFilters">${topic}${pickers}
    <div class="rvMore"><div class="rvTerms"><span>试试</span>${(g.pool?['关键路径','成本','风险']:['关键路径','十大管理','八大绩效域','教材 332 页','PDF 347']).map(q=>menuBtn('raw',q,q,st.raw===q)).join('')}</div>
     <div class="buttons"><label class="rvCheck"><input type="checkbox" id="rvOnly" ${st.only?'checked':''}>只搜字幕</label>
     ${btn('rvReset','清空筛选','minor')}${btn('rvExport',I('download',16)+' 导出结果','minor')}</div></div>
    ${g.pool?'':`<details class="rvDetails"><summary>查编号与页码</summary><p>输入“第 10 章”找全章，“考纲 10.7”查范围，“10.7.2”查小节。输入“第 25 页”查教材，“PDF 40”也能找到这一页。只输入 1–26 会按章查。</p><p>点讲义匹配项会定位到对应段落和讲义卡。“只搜字幕”只查屏幕字幕的原话，讲义、题干和归纳的关键词会略过。关联错题来自教材默写、考点辨析和考纲主问题。“已学完”可手动勾选。教材微课和案例讲评也参考原课记录，其他原课可以接着上次的位置看。</p></details>`}</section>`
 }
 function catalogPage(g){
  const st=readOpt(g),normal=!g.id;
  const subtitle=g.k==='days'?'当日教材微课':g.pool?'视频定位':'视频课表';
  return header('browse',subtitle,href('major/reel/map',I0('list-tree')+' 按章查课','btn'))+
   `<div class="rvWrap stack">${normal?shelf():''}${filters(g,st)}
   <div class="rvLayout">
    <section class="panel rvResults" id="rvResults">${resultList(g,st)}</section>
    <aside class="stack rvSide">
     <section class="panel rvPanel"><h2>课型</h2>${courses.map(v=>href(byKind(v.id),`<span>${I0(v.icon,16)} ${v.label}</span><small>${v.films.length} 节</small>`,'pmPair')).join('')}</section>
     <section class="panel rvPanel"><h2>按进度复习</h2>${[30,60].map(n=>href(daysPath(n,pmChooseDay(n)),n+' 天计划 · 第 '+pmChooseDay(n)+' 天','pmPair')).join('')}
     ${href('major/reel/list/open','继续上次的课','pmPair')}${href(base+'/list/saved','有标记的视频','pmPair')}</section>
    </aside></div></div>`
 }


 function selectedMD(g,st){
  const {hits:rows,raw,target}=hits(g,st);
  return '# 高项视频课表 · '+(g.pool?g.intro:'课程检索')+'\n\n'+
   [raw?'检索“'+raw+'”':'',st.kind?catalog.get(st.kind).label:'',st.n?pmCaption(st.n):'',st.only?'只搜字幕':'',st.mode?groups.find(a=>a[0]===st.mode)[1]:'',rows.length+(target?' 处匹配':' 节视频')].filter(Boolean).join('　·　')+
   '\n\n[回到课表]('+pmPublic+g.url+')\n\n'+rows.map(({o,c,t,f,link,h},i)=>{
    const src=o||at(f,t);
    return '## '+(i+1)+'　'+f.label+' · '+(o?o.title:title(f))+'\n\n'+
     (o?title(f)+'　·　':'')+caption(f.n)+'　·　'+(o?pageHint(o)||'专题补充':asTime(f.seconds))+'\n\n'+(h?'> '+h.plain+'\n\n':c?'> '+c.s+'\n\n':'')+
     '[播放 '+exact(t)+']('+pmPublic+link+')　·　[原课]('+pmPublic+src.long+')　·　[讲义与练习]('+pmPublic+src.lesson+')\n'
   }).join('\n')
 }
 function bindCatalog(g){
  const st=state.rvSearch=readOpt(g),out=$('#rvResults');
  function refresh(start=false){
   out.innerHTML=resultList(g,st);
   for(const b of $$('[data-rv-field]'))b.setAttribute('aria-pressed',String(st[b.dataset.rvField]===b.dataset.rvVal));
   if(start){const h=$('#rvCount');h.focus({preventScroll:true});h.scrollIntoView({block:'center'})}
  }
  const inputs=[['rvSearch','raw'],['rvCourse','kind'],['rvStatus','mode'],['rvChapter','n'],['rvOnly','only']];
  function initialize(reset){
   if(reset)Object.assign(st,defaultOptions(g));
   for(const [id,k]of inputs){
    const el=$('#'+id);if(!el)continue;
    if(k==='only')el.checked=!!st.only;else el.value=String(st[k]);
   }
   refresh()
  }
  for(const [id,k]of inputs){
   const el=$('#'+id);if(!el)continue;
   const change=()=>{st[k]=k==='only'?el.checked:k==='n'?+el.value:el.value;st.index=0;refresh()};
   if(k==='raw'){
    el.oninput=e=>{if(!e.isComposing)change()};el.oncompositionend=change;
    el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){change();$('#rvCount').focus()}}
   }else el.onchange=change
  }
  for(const b of $$('[data-rv-field]'))b.onclick=()=>{
   st[b.dataset.rvField]=st[b.dataset.rvField]===b.dataset.rvVal?'':b.dataset.rvVal;st.index=0;initialize(false)
  };
  $('#rvReset').onclick=()=>{initialize(true);$('#rvSearch').focus()};
  $('#rvExport').onclick=()=>download('高项-视频课表-检索结果.md',selectedMD(g,st),'text/markdown;charset=utf-8');
  out.onclick=e=>{
   if(e.target.closest('[data-rv-reset]'))delete state.rvSearch;
   const el=e.target.closest('[data-rv-page]');if(el&&!el.disabled){st.index=+el.dataset.rvPage;refresh(true)}
  };
  out.onchange=e=>{if(e.target.id==='rvNum'){st.index=+e.target.value-1;refresh(true)}};
  for(const b of $$('.rvNotice [data-rv-reset],.rvTabs a'))b.onclick=()=>{delete state.rvSearch}
 }
 const mapPath=n=>base+'/map/'+n;
 const mapRow=(n,i)=>{
  const u=pmCh(n).a,ls=byChapter.get(n),k=ls.filter(done).length;
  return href(mapPath(n),`<span><small>${pad(n)}</small>${esc(PM.titles[n])}</span><small>${k} / ${ls.length}</small>`,n===i?'pmPair rvCurrent':'pmPair',n===i?'aria-current="true"':'')
 };
 function unitRow(u){
  const parts=byCode.get(u.code),primary=parts.find(o=>o.f.kind==='series');
  return `<div class="rvUnit"><div><b>${esc(pmItemName(u))}</b><small>${pageHint(primary)||'大纲补充'}　·　${pmMastered(u)?'已掌握':'待复习'}</small></div>
  <div class="buttons">${href(part(primary),I('circle-play',15)+' 微课','link')}${pmUnit(u,'讲义')}${href(unit(u),countFilms(parts)+' 节关联课','minor')}</div></div>`
 }
 function mapView(n){
  const exam=PM.exam.filter(q=>q.chapter===n),ch=pmCh(n),ls=byChapter.get(n),extra=ch.a.filter(u=>!u.scope),pg=uniq(ch.a.flatMap(pgFor)).sort((a,b)=>a-b);
  const roll=ls.reduce((c,f)=>c+f.seconds,0),cues=sum(ls.map(f=>f.cues.length));
  const numbers=[['学习项',ch.a.length,429],['大纲考点',exam.length,271],['关联页码',pg.length,730],['本章视频',ls.length,347]];
  const first=exam.find(q=>q.units.some(c=>!pmMastered(pmFind(c))))||exam[0];
  return header('map','教材与考纲',href('major/syllabus/'+n,'大纲要求','btn'))+
  `<div class="rvWrap stack">
  <section class="panel rvPanel rvMapHead"><div><div class="rvMeta">按章查课　/　${pg.length?'教材第 '+pg[0]+'–'+pg.at(-1)+' 页':'2023 版大纲补充'}</div>
   <h2>${esc(pmCaption(n))}</h2><p>${esc(pmIntro(n))}</p></div>${choose('rvMap','切换章节',chapterItems.slice(1),n)}</section>
  <div class="rvLayout"><section class="panel rvPanel"><div class="rvNumbers">${numbers.map(([s,a,b])=>`<div><small>${s}</small><b>${a} <small>/ ${b}</small></b></div>`).join('')}</div>
   <div class="rvNotice"><span>全长 ${asTime(roll)}　·　${cues} 句字幕</span><div class="buttons">${href(pmChapter(n),'看本章讲义','link')}${href(chapter(n),'看本章视频','btn small primary')}</div></div>
   <div class="rvTerms rvKindLinks">${courses.map(m=>{const a=ls.filter(f=>f.cat===m);return a.length?href(point(a[0]),m.label+(a.length>1?' × '+a.length:''),'minor','title="打开本章第一节'+m.label+'"'):''}).join('')}</div>
   <div class="rvAccord"><div class="row between"><h2>考点与课程</h2>${btn('rvAll','全部展开')}</div>
   ${exam.map(q=>{
    const a=q.units.map(pmFind),pool=byScope.get(q.scope);
    return `<details class="rvDetails" ${q===first?'open':''}><summary><span>${q.scope}　${esc(q.title)}</span><small>${pmLearned(a)} / ${a.length} 已掌握</small></summary>
     <div class="rvUnitLinks">${href(scope(q.scope),'相关视频 '+countFilms(pool)+' 节','link')}${href('major/syllabus/'+n+'/'+pmDash(q.scope),'大纲对照','minor')}</div>
     ${a.map(unitRow).join('')}</details>`
   }).join('')}
   ${extra.length?`<h2>章末练习</h2>${extra.map(unitRow).join('')}`:''}
   </div>
   <div class="rvBottom buttons">${n>1?href(mapPath(n-1),'上一章','btn small'):''}${pmCaseNums.includes(n)?href(pmDesk.forCase(n),'案例材料','link'):''}${pmEssay(n)?href(pmDesk.forRead(n),'论文示范','link'):''}${n===26?href('major/english','阅读练习','link'):''}${n<26?href(mapPath(n+1),'下一章','btn small'):''}</div>
  </section><aside class="panel rvPanel rvDirectory"><div class="row between"><h2>全书进度</h2><small>学完 / 节数</small></div>${pmChapters.map(i=>mapRow(i,n)).join('')}</aside></div></div>`
 }
 function bindMap(){
  $('#rvMap').onchange=e=>go(mapPath(e.target.value));
  const btn=$('#rvAll'),ls=$$('.rvAccord details');
  const update=()=>{btn.textContent=ls.every(el=>el.open)?'全部收起':'全部展开'};
  btn.onclick=()=>{const mode=!ls.every(el=>el.open);for(const el of ls)el.open=mode;update()};
  for(const el of ls)el.ontoggle=update;update()
 }


 function markList(raw='',idx=0){
  const rows=toList(),w=raw.trim().split(/\s+/).map(tidy).filter(Boolean);
  const ls=rows.filter(a=>w.every(v=>a.o.meta.includes(v)||a.f.text.includes(v)||a.c?.text.includes(v)||a.h?.text.includes(v)||tidy(a.text).includes(v)));
  idx=Math.min(idx,Math.max(0,Math.ceil(ls.length/pageSize)-1));
  const ix=idx*pageSize,display=ls.slice(ix,ix+pageSize);
  const html=display.map(({f,t,o,c,h,tag,text,time})=>`<article class="rvMemo" data-rv-film="${f.id}" data-rv-key="${tag}">
   <div class="rvMeta row between"><span>${esc(meta(f))}　·　${esc(title(f))}</span><small>${new Date(time).toLocaleDateString('zh-CN')}</small></div>
   <h3>${href(point(f,tag),I('circle-play',16)+' '+exact(t)+'　'+highlight(o.title,raw),'link')}</h3>
    ${h?`<p class="rvQuote">${highlight(h.plain,raw)}</p>`:c?`<p class="rvQuote">${highlight(c.s,raw)}</p>`:''}
    <div class="rvPersonal">${text?highlight(text,raw):'<small>已保存时间点，还没有笔记。</small>'}</div>
    <div class="row between"><div class="buttons">${href(o.lesson,'讲义与练习','minor')}${sourceLink(o)}</div>
    <div class="buttons"><button class="minor" data-rv-edit>${I('square-pen',15)} 编辑</button><button class="minor" data-rv-drop>移除</button></div></div>
    <div class="rvChange" hidden></div>
   </article>`).join('');
  const empty=raw?'没找到这段文字。试着输入课题、字幕片段或笔记关键词。':'打开视频，在字幕、段落或随课讲义右侧点书签，再把容易混淆的地方记下来。';
  return `<div class="rvCount"><h2 id="rvCount" tabindex="-1" aria-live="polite">${ls.length} 处标记${w.length?'　/　共 '+rows.length+' 处':''}</h2></div>`+
   (html||`<div class="rvEmpty"><p>${empty}</p>${href(base,'查看课表','link')}</div>`)+navPages(idx,ls.length)
 }
 function marksPage(){
  return header('marks','标记与笔记',btn('rvSaveLog',I('download',16)+' 导出复习记录','btn'))+
   `<div class="rvWrap rvLayout"><section class="panel rvResults">
    <div class="rvMemoBar"><label class="rvBar">${I0('search',18)}<input id="rvMarkSearch" type="search" aria-label="搜索已存标记" maxlength="100" placeholder="搜课题、已标记字幕与笔记" value="${esc(state.rvNoteQuery)}"></label></div>
    <div id="rvMarks">${markList(state.rvNoteQuery,state.rvNotePage)}</div></section>
    <aside class="stack rvSide"><section class="panel rvPanel"><h2>带着笔记复习</h2><p>点时间回到原句，先遮住字幕试着复述，再打开讲义核对。</p>
     ${href(base+'/list/saved','只看有标记的视频','pmPair')}${href('major/practice/0/due','到期复习','pmPair')}${btn('rvSaveNotes',I('download',15)+' 只导出笔记','btn small')}
    </section><section class="panel rvPanel"><h2>保存位置</h2><p>笔记和观看位置保存在当前浏览器。导出复习记录可以在本地阅读。换设备前请到“学习设置”导出完整备份。</p></section>
    </aside></div>`
 }
 const editorHtml=(f,tag,focus=false)=>{
  const rec=sectionMarks(f)[tag],p=decide(f,tag);
  return `<div class="rvEditor"><div class="row between"><b>${p.hint}　·　${exact(p.t)}</b><small>最多 700 字</small></div>
  <p>${esc(p.c?.s||p.h?.plain||p.o.title)}</p>
  <textarea aria-label="本处复习笔记" maxlength="700" rows="3" placeholder="自己的理解、疑问或要默写的关键词…">${esc(rec?.text)}</textarea>
  <div class="row between"><small data-rv-saving>${rec?.text?'已存于当前浏览器':'输入后自动保存'}</small><div class="buttons">${focus?'<button type="button" class="minor" data-rv-remove>取消标记</button>':''}<button type="button" class="btn small" data-rv-close>完成</button></div></div></div>`
 };
 function edit(el,f,tag,close,focus=false,changed=()=>{}){
  el.hidden=false;el.innerHTML=editorHtml(f,tag,focus);
  const memo=$('textarea',el),msg=$('[data-rv-saving]',el);
  memo.oninput=()=>{
   applyMark(f,tag,memo.value);msg.textContent=saveProblem?'保存失败，请立刻导出备份':'已存于当前浏览器　·　'+memo.value.length+' / 700';changed()
  };
  $('[data-rv-close]',el).onclick=close;
  const remove=$('[data-rv-remove]',el);
  if(remove)remove.onclick=()=>removeMark(f,tag,()=>{close();changed()});
  if(!focus)memo.focus()
 }
 function removeMark(f,tag,after){
  const rec=sectionMarks(f)[tag];if(!rec)return;
  if(rec.text&&!window.confirm('移除 '+exact(decide(f,tag).t)+' 的标记？这也会删除保存在此处的笔记。'))return;
  applyMark(f,tag,null);after()
 }
 function bindMarks(){
  const box=$('#rvMarks'),query=$('#rvMarkSearch');
  const refresh=(start=false)=>{
   box.innerHTML=markList(state.rvNoteQuery,state.rvNotePage);
   if(start)$('#rvCount').focus()
  };
  query.oninput=()=>{state.rvNoteQuery=query.value;state.rvNotePage=0;refresh()};
  $('#rvSaveNotes').onclick=()=>download('高项-视频标记与笔记.md',mdLog(true),'text/markdown;charset=utf-8');
  $('#rvSaveLog').onclick=()=>download('高项-视频复习记录.md',mdLog(),'text/markdown;charset=utf-8');
  box.onchange=e=>{if(e.target.id==='rvNum'){state.rvNotePage=+e.target.value-1;refresh(true)}};
  box.onclick=e=>{
   const pg=e.target.closest('[data-rv-page]');
   if(pg&&!pg.disabled){state.rvNotePage=+pg.dataset.rvPage;refresh(true);return}
   const el=e.target.closest('.rvMemo');if(!el)return;
   const f=byID.get(el.dataset.rvFilm),tag=el.dataset.rvKey;
   if(e.target.closest('[data-rv-drop]'))removeMark(f,tag,()=>refresh());
   else if(e.target.closest('[data-rv-edit]'))edit($('.rvChange',el),f,tag,()=>refresh())
  }
 }


 const dynamic=f=>['weave','board','bridge','atlas'].includes(f.kind);
 const glyph=(tag)=>tag.startsWith('s')?'句':'段';
 const focused=(f,t)=>cueAt(f,t)||f.cues.find(c=>c.a>=t)||f.cues.at(-1);
 const tagAt=(f,t,level='parts')=>level==='captions'?'s'+(focused(f,t).i+1):'p'+(at(f,t).ix+1);
 const targetAt=(f,t)=>{
  const c=cueAt(f,t);
  return c?'s'+(c.i+1):tagAt(f,t)
 };
 const displayModes=[['captions','逐句字幕'],['parts','按段落']];
 const repeatModes=[['off','顺序播放'],['line','单句循环'],['section','整段循环']];
 const noteIcon=(f,tag)=>I0(signed(f,tag)?'bookmark-check':'bookmark',16);
 function transcriptRows(f,mode,raw=''){
  const sub=mode==='captions',w=raw.trim().split(/\s+/).map(tidy).filter(Boolean);
  const target=(sub?f.cues:f.list).filter(a=>w.every(v=>sub?a.text.includes(v):a.meta.includes(v)||a.help.includes(v)));
  if(!target.length)return '<div class="rvEmpty"><p>没有匹配的'+(sub?'字幕。也可以切到段落查标题。':'段落。也可以切回字幕查原句。')+'</p></div>';
  return target.map(a=>{
   const tag=clipKey(sub?'s':'p',sub?a.i:a.ix),t=sub?a.a:a.at;
   const title=sub?a.s:a.title,txt=sub&&!a.spoken?'文字讲评':!sub&&!a.cues.length?'静音板书':'';
   const marked=signed(f,tag);
   return `<div class="rvTextLine" data-rv-line="${tag}">
    <button type="button" class="rvJump" data-rv-jump="${tag}" aria-label="播放${sub?'第 '+(a.i+1)+' 句':'第 '+(a.ix+1)+' 段'}　${esc(title)}">
     <time title="${exact(t)}">${pmClock(t)}</time><span>${highlight(title,raw)}${txt?`<small>${txt}</small>`:''}</span></button>
    <button type="button" class="rvPin" aria-pressed="${marked}" data-rv-pin="${tag}" title="${marked?'查看标记':'加入标记'}" aria-label="标记 ${exact(t)}">${noteIcon(f,tag)}</button>
   </div>`
  }).join('')
 }
 function transcript(f,entry){
  const mode=entry.c?'captions':!entry.o.cues.length?'parts':db.pmReelMode||'captions';
  return `<section class="panel rvTranscript" data-mode="${mode}"><div class="rvTranscriptHead">
   <div class="row between"><div class="rvTabGroup">${displayModes.map(([k,s])=>menuBtn('mode',k,s,k===mode)).join('')}</div>${btn('rvLocate',I0('crosshair',15)+' 定位')}</div>
   <label class="rvBar">${I0('search',16)}<input id="rvQuery" type="search" maxlength="80" placeholder="查本课字幕或段落" aria-label="查找本课字幕或段落"></label>
   <div class="row between"><small id="rvIndicator"></small><label class="rvCheck"><input type="checkbox" id="rvFollow" ${db.pmReelFollow?'checked':''}>跟随播放</label></div>
   </div>
   <div class="rvScroller" id="rvLines" aria-label="本课时间点" tabindex="0">${transcriptRows(f,mode)}</div>
   <div class="rvTranscriptFoot"><div class="buttons">${href(base+'/marks','我的标记','link')}<small id="rvN">${markCount(f)} 处</small></div>
    <button type="button" class="minor" id="rvSrt">${I('download',14)} 字幕</button></div>
  </section>`
 }
 function stage(f,e){
  const mp4=!dynamic(f);
  if(mp4)return `<div class="rvMovie"><video id="rvVideo" controls playsinline preload="metadata" src="${f.file}.mp4" ${f.kind==='series'?'poster="'+esc(pmCovers.url(f.file.split('/')[1]))+'"':''} aria-label="${esc(title(f))}，含中文字幕">请下载视频后观看。</video></div>`;
  const kit=f.kit,v=f.kind==='atlas'?kit.view('watch',e.o.source.k):kit.view('watch',f.src.p.id,e.o.source.key);
  return `<div class="rvNative">${v}</div>`
 }
 function resources(f,o){
  const have=!!o.u;
  return `<div class="rvMeta">${esc(meta(f))}　·　第 ${o.ix+1} / ${f.list.length} 段</div><h2>${esc(o.title)}</h2><div class="buttons">
   ${href(o.long,'原课与练习','btn small')}${href(o.lesson,'对应讲义或习题','link')}
   ${have&&o.u.code&&pmFind(o.u.code)?href(pmJourney.unit(pmFind(o.u.code),f.kind==='clinic'?'q':'u'),'全章串讲','minor'):''}${have?pmUnit(o.u,'教材小节','minor'):''}${sourceLink(o)}${scopeLink(o)}</div>`
 }
 const neighbor=(f,z)=>{
  const a=f.cat.films,x=a[a.indexOf(f)+z];
  return x?href(resumePath(x),(z<0?'上一课':'下一课')+'　'+esc(x.no)+' '+esc(x.title),'rvNeighbor'):''
 };

 function deckBar(f,o,h=o.deck[0]){
  const btnNav=(dir,name)=>`<button class="minor" data-rv-sheet="${dir}" ${!f.deck[h.idx+dir]?'disabled':''}>${name}</button>`;
  return `<section class="panel rvPanel rvDeck" id="rvDeck" data-rv-tag="${h.tag}">
   <div class="row between"><div class="rvMeta">随课讲义　·　第 ${h.idx+1} / ${f.deck.length} 张</div><div class="buttons">
   ${btnNav(-1,'上一张')}${btnNav(1,'下一张')}</div></div>
   ${choose('rvSheet','本段讲义',o.deck.map(r=>[r.tag,r.label+'　·　'+r.title]),h.tag)}
   <div class="rvPageBody"><h3>${esc(h.title)}</h3>${h.body.map(s=>`<p>${esc(s)}</p>`).join('')}</div>
   <div class="row between"><div class="buttons">
    ${btn('rvSavePage',flag(f,h.tag),'minor','aria-pressed="'+signed(f,h.tag)+'"')}
    ${href(learn(h),'本页链接','minor','title="保留链接并定位到本段开头"')}
    ${h.pg?href(pmMargin.path(h.pg,'u'+pmDash(o.u.code)),'逐页作答','link'):href(o.lesson,'完整讲义与练习','link')}
    </div>
    ${h.ask&&f.deck[h.idx+1]?btn('rvAnswer',f.deck[h.idx+1].ask?'继续练习':'继续核对','btn small'):''}</div>
  </section>`
 }
 const codeHits=(s,v)=>{
  if(!s||!v)return false;
  const text=s.normalize('NFKC').toUpperCase(),needle=v.toUpperCase();
  const re=new RegExp('(^|[^A-Z])'+needle+'(?![A-Z])');
  return re.test(text)
 };

 function playerView(f,e){
  const saved=state.rvSearch?.group||'',back=saved&&route(...saved.split('/'))&&saved.split('/')[0]!=='play'?base+'/'+saved:base;
  return `<div class="row between pmBack">${crumb(back,'返回视频课表')}<div class="buttons">${href(chapter(f.n),'本章视频','minor')}${href(base+'/marks',I0('bookmark',15)+' 我的标记','minor')}</div></div>`+
   heading(esc(title(f)),summary(f),btn('rvFinish',done(f)?I('check',16)+' 已学完':'标记学完','btn','aria-pressed="'+done(f)+'"'))+
   `<div class="rvWrap stack rvPlayer" data-rv-id="${f.id}"><div class="rvCinema">
     <div class="stack rvFilmCol"><div>
      ${stage(f,e)}
      <div class="panel rvAssist">
       <div class="rvFlow"><div class="buttons">${btn('rvPrev',I('chevron-left',15)+' 前一句')}${btn('rvAgain',I('rotate-ccw',15)+' 重听本句')}${btn('rvNext','后一句 '+I('chevron-right',15))}</div>
       ${btn('rvSaveHere',I0('bookmark',15)+' 标记并记笔记','btn small')}</div>
       <div class="rvFlow"><div class="buttons">${choose('rvLoop','循环方式',repeatModes,'off')}${dynamic(f)?'':choose('rvPace','播放速度',pmSpeeds.map(v=>[v,v+'×']),db.pmReelPace||1)}<label class="rvCheck"><input type="checkbox" id="rvVoices" ${db.pmReelVoices?'checked':''}>连听讲解</label></div>
        <small id="rvMoment"></small></div>
       <div id="rvInfo" role="status"></div>
       <div id="rvNote" hidden></div>
      </div></div>
      <div id="rvSheetHost">${deckBar(f,e.o,e.h)}</div>
      <section class="panel rvPanel rvResources" id="rvLinks">${resources(f,e.o)}</section>
     </div>${transcript(f,e)}
    </div>
    <div class="rvLayout"><section class="panel rvPanel"><div class="row between"><h2>复听与练习</h2><div class="buttons">${btn('rvNotes',I('download',15)+' 本课笔记')}${dynamic(f)?'':`<a class="minor" href="${f.file}.mp4" download="${esc(fileName(f))}.mp4">${I('download',14)} 视频</a>`}</div></div>
    <p>点击字幕从原句播放，点书签留笔记。切换讲义会暂停播放，跨段时同步跳到该段开头。单句循环适合复述，整段循环会保留读题与静音板书。连听讲解会略过较长的无字幕时间，部分思考题与参考答案也会跳过。</p>
    <details class="rvDetails"><summary>声音与进度</summary><p>课程使用普通话合成配音和中文字幕，专有名词及公式请对照板书。部分段落只有文字或图示。${f.cues.some(c=>!c.spoken)?'本课含无配音的文字讲评。':''}${dynamic(f)?'在线板书会按音轨播放，离线版另附整课 MP4。':'字幕已嵌入视频。'}</p>
     <p>这里会记住播放位置。初次打开时会参考原课进度，你也可以手动标记学完。标记不影响原课答题与掌握记录。循环在切换课程时关闭，连听偏好会保留。</p></details>
    </section><section class="panel rvPanel"><h2>同系列</h2>${neighbor(f,-1)}${neighbor(f,1)}${href(byKind(f.kind),'全部'+f.label,'link')}</section>
    </div></div>`
 }
 function lessonMD(f){
  let t='# '+f.label+'　'+title(f)+'\n\n'+summary(f)+'\n\n[本课播放页]('+pmPublic+point(f)+')　·　[原课]('+pmPublic+f.raw+')\n\n';
  const text=tag=>sectionMarks(f)[tag]?.text?'　·　我的笔记　'+sectionMarks(f)[tag].text:signed(f,tag)?'　★':'';
  for(const o of f.list){
   t+='## '+o.title+'\n\n[从 '+exact(o.at)+' 开始]('+pmPublic+part(o)+')　·　[讲义与练习]('+pmPublic+o.lesson+')'+(o.pg.length?'　·　'+pageHint(o):'')+text('p'+(o.ix+1))+'\n\n';
   for(const h of o.deck)t+='### '+h.label+'　·　'+h.title+'\n\n[回看本页]('+pmPublic+learn(h)+')'+text(h.tag)+'\n\n'+h.body.join('\n\n')+'\n\n';
   if(!o.cues.length)t+='此段为静音板书，请打开视频查看。\n\n';
   for(const c of o.cues)t+='- ['+exact(c.a)+']('+pmPublic+locate(c)+')　'+(c.spoken?'':'〔文字讲评〕')+c.s+text('s'+(c.i+1))+'\n';
   t+='\n'
  }
  return t
 }
 function cueSrt(f){
  const fmt=t=>'00:'+exact(t).replace('.',',');
  return f.cues.map(c=>(c.i+1)+'\n'+fmt(c.a)+' --> '+fmt(c.b)+'\n'+c.s+'\n').join('\n')
 }


 function videoTransport(video,f,begin,notify,intercept,report){
  let ready=video.readyState>=1,alive=true,pending=begin,raf=0,loading=false,needs=false;
  const visible=()=>alive&&video.isConnected,reading=()=>!video.paused&&!video.ended;
  const time=()=>!ready?pending:Math.min(f.seconds,Math.max(0,video.currentTime||0));
  const pause=()=>{needs=false;video.pause();cancelAnimationFrame(raf);if(visible())notify(time(),false)};
  const play=()=>{
   if(!visible())return;
   needs=true;
   try{
    const task=video.play();
    task?.catch?.(e=>{if(visible()&&e?.name!=='AbortError')report('请使用视频上的播放键开始。若视频加载失败，可在下方下载。')})
   }catch{report('此浏览器未能播放，请尝试下载视频。')}
  };
  function seek(t,on=reading()){
   pending=Math.max(0,Math.min(t,f.seconds));
   if(!on&&reading())pause();
   if(ready){
    try{
     const limit=Number.isFinite(video.duration)&&video.duration>0?video.duration:f.seconds;
     video.currentTime=pending>=f.seconds?limit:Math.min(pending,limit)
    }catch{report('正在缓冲，请稍后重试。')}
   }
   notify(pending,on);
   if(on&&(!reading()||!ready))play()
  }
  function update(){
   if(!visible())return;
   const x=time();
   if(ready&&reading()&&!video.seeking&&!loading&&intercept(x,x))return;
   notify(x,reading())
  }
  function clock(){
   cancelAnimationFrame(raf);
   if(!visible()||!reading())return;
   update();if(reading())raf=requestAnimationFrame(clock)
  }
  function metadata(){
   if(!visible())return;
   ready=true;loading=false;
   video.playbackRate=db.pmReelPace||1;
   if(pending>0)seek(pending,needs||reading());
   else notify(time(),reading())
  }
  function visibility(){if(document.hidden&&reading())pause()}
  video.onloadedmetadata=metadata;
  video.onplay=()=>{if(!visible())return;needs=true;notify(time(),true);clock()};
  video.onplaying=()=>{loading=false;clock()};
  video.onwaiting=()=>{loading=true};
  video.oncanplay=()=>{loading=false};
  video.onseeking=()=>{if(visible()&&ready)notify(time(),reading())};
  video.onseeked=()=>{loading=false;update()};
  video.ontimeupdate=update;
  video.onpause=()=>{cancelAnimationFrame(raf);needs=false;if(visible())notify(time(),false)};
  video.onended=()=>{
   cancelAnimationFrame(raf);if(!visible()||intercept(f.seconds,f.seconds))return;
   needs=false;notify(f.seconds,false)
  };
  video.onerror=()=>{if(visible())report('本课视频加载失败，请刷新重试或下载后播放。字幕与讲义仍可使用。')};
  $('#rvPace').onchange=e=>{db.pmReelPace=+e.target.value;video.playbackRate=db.pmReelPace;save()};
  video.onratechange=()=>{
   if(visible()&&pmSpeeds.includes(video.playbackRate)){
    $('#rvPace').value=String(video.playbackRate);
    if(db.pmReelPace!==video.playbackRate){db.pmReelPace=video.playbackRate;save()}
   }
  };
  document.addEventListener('visibilitychange',visibility);
  cleanups.push(()=>{
   alive=false;cancelAnimationFrame(raf);
   document.removeEventListener('visibilitychange',visibility);
   for(const name of ['loadedmetadata','play','playing','waiting','canplay','seeking','seeked','timeupdate','pause','ended','error','ratechange'])video['on'+name]=null;
   video.pause();video.removeAttribute('src');try{video.load()}catch{}
  });
  if(ready)metadata();else if(video.error)video.onerror();
  return {seek,pause,time,running:reading,play}
 }
 function motionTransport(f,e,notify,intercept){
  const root=$('.rvNative .atWatchLayout');
  for(const id of ['atWait','atRepeat','wvAuto','wvMode']){
   const el=$('#'+id,root);if(!el)continue;
   if(id==='wvMode')el.value='full';else el.checked=false;
   const label=el.closest('label,.select')||el;label.hidden=true;label.style.display='none'
  }
  root.dataset.t=String(e.t);
  f.kit.bind();
  root.rvNotify=notify;root.rvIntercept=intercept;
  cleanups.push(()=>{root.rvNotify=null;root.rvIntercept=null;root.rvTransport=null});
  return root.rvTransport
 }
 const band=(f,t,mode)=>{
  if(mode==='section'){
   const v=at(f,t);return {a:v.at,b:v.stop,key:'p'+(v.ix+1),name:'第 '+(v.ix+1)+' 段'}
  }
  if(mode==='line'){
   const c=focused(f,t);return {a:c.a,b:c.b,key:'s'+(c.i+1),name:'第 '+(c.i+1)+' 句'}
  }
  return null
 };
 function bindPlayer(f,e){
  const stage=$('.rvPlayer'),txt=$('.rvTranscript'),feed=$('#rvLines'),field=$('#rvQuery'),note=$('#rvNote'),resource=$('#rvLinks');
  const voice=$('#rvVoices'),loop=$('#rvLoop'),follow=$('#rvFollow'),alert=$('#rvInfo'),clock=$('#rvMoment'),indicator=$('#rvIndicator'),saved=$('#rvSaveHere');
  const deck=$('#rvSheetHost');let activeSheet=e.h||e.o.deck[0];
  const target=db,ready=()=>stage.isConnected&&target===db;
  let control,last=e.t,view=e.o,activeTag='',running=false,played=false,lastSave=e.t,mode=txt.dataset.mode,repeat=null;
  let busy=false,playingNode=null,seenSec=-1,seenMark='',end=false;
  const show=msg=>{alert.textContent=msg;alert.hidden=!msg};
  const painted=(node,s)=>{if(node.textContent!==s)node.textContent=s};
  function locate(){
   const b=playingNode;if(!b||!feed.clientHeight)return;
   const r=feed.getBoundingClientRect(),q=b.getBoundingClientRect();
   if(q.top<r.top+2||q.bottom>r.bottom-2)feed.scrollTop+=q.top-r.top-(feed.clientHeight-q.height)/2
  }
  function updateMark(){
   const k=targetAt(f,last),have=signed(f,k);
   if(seenMark!==k+have){
    saved.innerHTML=noteIcon(f,k)+(have?' 查看笔记':' 标记并记笔记');
    saved.setAttribute('aria-pressed',String(have));seenMark=k+have
   }
  }
  function showSheet(h){
   if(!h)return;
   activeSheet=h;deck.innerHTML=deckBar(f,h.o,h)
  }
  function toSheet(h){
   if(!h)return;
   if(control.running())control.pause();
   if(h.o!==view){
    loop.value='off';repeat=null;loopInfo();control.seek(h.o.at,false)
   }
   showSheet(h)
  }
  deck.onclick=ev=>{
   const shift=ev.target.closest('[data-rv-sheet]');
   if(shift&&!shift.disabled)toSheet(f.deck[activeSheet.idx+Number(shift.dataset.rvSheet)]);
   if(ev.target.closest('#rvAnswer'))toSheet(f.deck[activeSheet.idx+1]);
   if(ev.target.closest('#rvSavePage'))mark(activeSheet.tag)
  };
  deck.onchange=ev=>{if(ev.target.id==='rvSheet')toSheet(decide(f,ev.target.value)?.h)};
  function refreshMarks(){
   const el=$('#rvSavePage');if(el){el.innerHTML=flag(f,activeSheet.tag);el.setAttribute('aria-pressed',String(signed(f,activeSheet.tag)))}
   $('#rvN').textContent=markCount(f)+' 处';
   for(const b of $$('[data-rv-pin]',feed)){
    const k=b.dataset.rvPin,have=signed(f,k);
    if(String(have)===b.getAttribute('aria-pressed'))continue;
    b.setAttribute('aria-pressed',String(have));b.innerHTML=noteIcon(f,k);
    b.title=have?'查看标记':'加入标记'
   }
   updateMark()
  }
  function stamp(force=false){
   if(!played||!ready())return;
   if(force||Math.abs(last-lastSave)>3||end){
    watchStamp(f,last,end,true,target);lastSave=last
   }
  }
  function notify(t,on){
   if(!ready()||!Number.isFinite(t))return;
   const was=running;running=!!on;last=Math.min(f.seconds,Math.max(0,t));
   if(running)played=true;
   const ended=last>=f.seconds-.001&&!running;
   const stopped=ended!==end;
   end=ended;
   const here=at(f,last),c=cueAt(f,last),tag=tagAt(f,last,mode);
   if(here!==view){resource.innerHTML=resources(f,here);view=here;showSheet(here.deck[0])}
   if(tag!==activeTag){
    if(playingNode)playingNode.removeAttribute('aria-current');
    activeTag=tag;playingNode=$('[data-rv-line="'+tag+'"]',feed);
    if(playingNode)playingNode.setAttribute('aria-current','true');
    if(follow.checked&&running)locate()
   }
   if(seenSec!==Math.floor(last)||stopped){
    painted(clock,pmClock(last)+' / '+asTime(f.seconds));seenSec=Math.floor(last)
   }
   const progress=mode==='parts'?'第 '+(here.ix+1)+' / '+f.list.length+' 段':c?'第 '+(c.i+1)+' / '+f.cues.length+' 句':(end?'已播完':'字幕间隔')+' · '+f.cues.length+' 句';
   painted(indicator,progress);
   stage.dataset.at=tag;updateMark();
   if(!busy&&(running||was||stopped||played&&Math.abs(last-lastSave)>.01))stamp(!running);
   if(stopped&&end&&!repeat)show('本课已播完。可手动标记学完，或在下方选择下一课。');
   if(stopped&&!end&&!repeat)show('')
  }
  function loopInfo(){
   show(repeat?repeat.name+'循环　'+exact(repeat.a)+' – '+exact(repeat.b)+'　·　选择顺序播放即可退出。':voice.checked?'连听中会跳过较长的静音板书。请关闭此项再完整练习。':'')
  }
  function intercept(x,t){
   if(!control||busy||!ready())return false;
   let aim=-1,start=true;
   if(repeat){
    if(t<repeat.a-.12||t>=repeat.b+.60){repeat=band(f,t,loop.value);loopInfo()}
    if(x>=repeat.b-.00001)aim=repeat.a
   }else if(voice.checked&&x<f.seconds){
    const next=f.cues.find(c=>c.b>x+.002);
    if(next&&next.a-x>.12)aim=next.a;
    else if(!next&&f.seconds-x>.15){aim=f.seconds;start=false}
   }
   if(aim<0)return false;
   busy=true;
   try{control.seek(aim,start)}finally{busy=false}
   if(!start){last=f.seconds;end=true;stamp(true)}
   return true
  }
  function jump(tag,play=true){
   const to=decide(f,tag);if(!to)return;
   if(loop.value==='line'&&tag[0]==='p'){loop.value='section'}
   repeat=band(f,to.t,loop.value);loopInfo();
   if(tag[0]==='p'&&!to.o.cues.length&&voice.checked&&!repeat){
    voice.checked=false;db.pmReelVoices=false;save();show('这一段是静音板书，已切换为完整播放。')
   }
   const t=repeat&&loop.value==='line'?repeat.a:to.t;
   control.seek(t,play);if(play&&follow.checked)locate()
  }
  
  function shift(d){
   const x=control.time(),current=cueAt(f,x),i=current?current.i+d:
    d<0?f.cues.findLastIndex(c=>c.b<=x):d>0?f.cues.findIndex(c=>c.a>x):focused(f,x).i;
   if(i<0){if(d<0)jump('s1');else show('已经到最后一句。');return}
   if(i>=f.cues.length){show('已经到最后一句。');return}
   jump('s'+(i+1))
  }
  function mark(tag){
   const to=decide(f,tag);if(!to)return;
   if(control.running())control.pause();
   if(!signed(f,tag))applyMark(f,tag,'');
   refreshMarks();
   edit(note,f,tag,()=>{note.hidden=true;note.innerHTML='';refreshMarks();saved.focus({preventScroll:true})},true,refreshMarks);
   note.scrollIntoView({block:'nearest'});$('textarea',note).focus({preventScroll:true})
  }
  const paintFeed=()=>{
   feed.innerHTML=transcriptRows(f,mode,field.value);activeTag='';playingNode=null;
   txt.dataset.mode=mode;
   for(const el of $$('[data-rv-field="mode"]',txt))el.setAttribute('aria-pressed',String(el.dataset.rvVal===mode));
   notify(last,running);if(!field.value)locate();else feed.scrollTop=0
  };
  const initialNote=e.h?e.h.tag:e.c?'s'+(e.c.i+1):'p'+(e.o.ix+1);
  control=dynamic(f)?motionTransport(f,e,notify,intercept):videoTransport($('#rvVideo'),f,e.t,notify,intercept,show);
  if(!control){show('播放器未能加载，可点下方原课或打开字幕。');return}
  loop.onchange=()=>{
   repeat=band(f,control.time(),loop.value);
   if(repeat){
    voice.checked=false;
    control.seek(repeat.a,true)
   }else voice.checked=!!db.pmReelVoices;
   loopInfo()
  };
  voice.onchange=()=>{
   db.pmReelVoices=voice.checked;save();
   if(voice.checked){
    loop.value='off';repeat=null;
    if(control.running())intercept(last,last)
   }
   loopInfo()
  };
  follow.onchange=()=>{db.pmReelFollow=follow.checked;save();if(follow.checked)locate()};
  $('#rvLocate').onclick=()=>{field.value='';paintFeed();locate()};
  for(const b of $$('[data-rv-field="mode"]',txt))b.onclick=()=>{
   mode=b.dataset.rvVal;db.pmReelMode=mode;save();field.value='';paintFeed()
  };
  field.oninput=()=>paintFeed();
  feed.onclick=ev=>{
   const b=ev.target.closest('[data-rv-jump]'),pin=ev.target.closest('[data-rv-pin]');
   if(b)jump(b.dataset.rvJump);else if(pin)mark(pin.dataset.rvPin)
  };
  $('#rvPrev').onclick=()=>shift(-1);$('#rvNext').onclick=()=>shift(1);$('#rvAgain').onclick=()=>shift(0);
  saved.onclick=()=>mark(targetAt(f,control.time()));
  const pass=$('#rvFinish');
  pass.onclick=()=>{
   manual(f,!done(f));pass.setAttribute('aria-pressed',String(done(f)));
   pass.innerHTML=done(f)?I('check',16)+' 已学完':'标记学完';toast(done(f)?'已标记学完':'已取消学完标记')
  };
  $('#rvNotes').onclick=()=>download(fileName(f)+'.md',lessonMD(f),'text/markdown;charset=utf-8');
  $('#rvSrt').onclick=()=>download(fileName(f)+'.srt',cueSrt(f),'application/x-subrip;charset=utf-8');
  cleanups.push(()=>{stamp(true)});
  notify(e.t,false);locate();
  if(!alert.textContent)loopInfo();
  if(e.h)deck.scrollIntoView({block:'nearest'});
  if(signed(f,initialNote)&&sectionMarks(f)[initialNote].text){
   
   edit(note,f,initialNote,()=>{note.hidden=true;note.innerHTML='';refreshMarks()},true,refreshMarks)
  }
 }


 function view(k,x,y){
  if(!route(k,x,y))return catalogPage(selected());
  if(k==='map')return mapView(+x||pmActive().chapter);
  if(k==='marks')return marksPage();
  if(k==='play'){const f=byID.get(x);return playerView(f,decide(f,y))}
  return catalogPage(selected(k,x,y))
 }
 function bind(){
  const [,k,x,y]=params;
  if($('#rvMap'))bindMap();
  else if($('#rvMarks'))bindMarks();
  else if($('.rvPlayer'))bindPlayer(byID.get(x),decide(byID.get(x),y));
  else if($('#rvResults'))bindCatalog(route(k,x,y)?selected(k,x,y):selected())
 }
 function original(file,v){
  const f=byFile.get(file);if(!f)return '';
  const o=at(f,v||0);
  return href(part(o),I('list-video',15)+' 逐句复听','minor rvOriginal','data-rv-from="'+f.id+'"')
 }
 function include(add){
  add('pm',base,'高项专题','全部视频课表','课程 讲解 复听 字幕 普通话 全书 347 节');
  add('pm',base+'/map','视频课表','教材与考纲查课','对应 大纲 视频对照 271 个考点 429 项');
  add('pm',base+'/marks','视频课表','视频标记与笔记','书签 时间点 复习 记录 导出');
  for(const f of ordered)add('pm',point(f),'视频课表 · '+f.label,title(f),[PM.titles[f.n],f.label,...f.list.map(o=>o.title),...f.cues.map(c=>c.s)].join(' '))
 }
 return {base,original,all,courses,items,lines,cards,learn,total,byID,byChapter,byPage,byCode,byScope,point,part,locate,page,scope,unit,chapter,daysPath,mapPath,byKind,route,view,bind,include,recover,at,cueAt,decide,band,done,started,manual,resumeTime,watchStamp,applyMark,toList,hits,term,selected,selectedMD,lessonMD,cueSrt,mdLog,exact,asTime,title,pageHint,plan,transcriptRows}
})();
