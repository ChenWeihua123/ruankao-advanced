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
 const total=sum(all.map(f=>f.seconds));
 for(const o of items){
  o.words=o.cues.map(c=>c.text).join('');
  o.trace=o.cues.map(c=>c.s).join('');
 }
 const ordered=all.slice().sort((a,b)=>a.n-b.n||courses.indexOf(a.cat)-courses.indexOf(b.cat)||a.num-b.num);
 const point=(f,v)=>base+'/play/'+f.id+(v?'/'+v:'');
 const part=o=>point(o.f,'p'+(o.ix+1)),locate=c=>point(c.f,'s'+(c.i+1));
 const page=i=>base+'/page/'+i,scope=s=>base+'/scope/'+pmDash(s),unit=u=>base+'/unit/'+pmDash(u.code),chapter=n=>base+'/chapter/'+n,byKind=k=>base+'/course/'+k;
 const clipTimes=o=>o.cues.map(c=>[c.a,c.b,c.s]);
 function decide(f,k){
  if(!f)return null;
  if(!k)return {t:0,o:f.list[0],hint:'从头开始'};
  if(k==='resume')return {t:resumeTime(f),o:at(f,resumeTime(f)),hint:'接着看'};
  const m=/^([ps])([1-9]\d{0,4})$/.exec(k);if(!m)return null;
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
 const isWrong=o=>o.units.some(u=>db.results[u.id]?.miss||db.results[pmClinic.byCode.get(u.code)?.id]?.miss||db.results[pmTrail.byCode.get(u.code)?.id]?.miss);
 const sectionMarks=f=>own(f).marks||{},markCount=f=>Object.keys(sectionMarks(f)).length;
 const clipKey=(type,i)=>type+(i+1);
 const signed=(f,p)=>!!sectionMarks(f)[p],step=p=>+(p?.slice(1)||0)-1;
 const isMine=o=>Object.keys(sectionMarks(o.f)).some(k=>decide(o.f,k)?.o===o);
 const doneStat=f=>done(f)?'已学完':started(f)?'接着看 '+pmClock(resumeTime(f)):'未开始';
 const applyMark=(f,k,v)=>{
  if(!/^[ps]\d+$/.test(k)||!decide(f,k))return;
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
    if(!/^[ps][1-9]\d{0,4}$/.test(tag)||!decide(f,tag)||!freshNote(rec))continue;
    record.marks??={};record.marks[tag]={time:rec.time,text:rec.text}
   }
   if(Object.keys(record).length)d.pmReels[f.id]=record
  }
 }
 const markRoute=(f,h)=>point(f,h);
 function mdLog(savedOnly=false){
  const header='# 信息系统项目管理师 · 视频复习记录\n\n';
  const clipMD=toList().map(v=>'## '+v.f.label+'　'+v.o.title+' · '+exact(v.t)+'\n\n'+(v.c?'**字幕**　'+v.c.s+'\n\n':'')+(v.text?'**我的笔记**　'+v.text+'\n\n':'')+'[从这里播放]('+pmPublic+point(v.f,v.tag)+')　·　[原课]('+pmPublic+v.o.long+')　·　[对应讲义或练习]('+pmPublic+v.o.lesson+')\n').join('\n');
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
  const field=(s.replace(/^第?\s*([0-9]+)\s*(?:页)$/,'教材$1'));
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
  const search=raw.trim()!=='',target=!!group.pool||search;
  const set=group.pool&&new Set(group.pool),hits=[],byFilm=new Map();
  const list=group.k==='days'?uniq(group.pool.map(o=>o.f)):ordered;
  for(const f of list){
   if(n&&n!==f.n||kind&&f.kind!==kind||query.ch!=null&&query.ch!==f.n||!accepted(mode,f))continue;
   if(!target){
    hits.push({f,o:null,c:null,w:[],t:resumeTime(f),link:resumePath(f)});continue
   }
   for(const o of f.list){
    if(set&&!set.has(o)||query.pg!=null&&!o.pg.includes(query.pg))continue;
    if(query.code&&!((query.exam?o.scopes:o.codes.concat(o.scopes)).some(s=>s===query.code||s.startsWith(query.code+'.'))))continue;
    if(mode==='review'&&!isWrong(o)||mode==='saved'&&!isMine(o))continue;
    const bodyWords=w.filter(s=>o.words.includes(s));
    if(only&&!o.cues.length)continue;
    if(w.some(s=>!o.words.includes(s)&&(only||!o.meta.includes(s)&&!o.help.includes(s)&&!f.text.includes(s))))continue;
    const first=o.cues.find(c=>bodyWords.length&&bodyWords.every(s=>c.text.includes(s)));
    let start=first,z=null;
    if(bodyWords.length&&!first){
     const sw=bodyWords[0],i=o.words.indexOf(sw);let pos=0;
     start=o.cues.find(c=>{pos+=c.text.length;return pos>i});z=o.trace
    }
    const candidates=start?o.cues.filter(c=>bodyWords.every(s=>c.text.includes(s))):[];
    const take=only&&w.length&&candidates.length?candidates:[start];
    for(const c of take){
     const match=!!c||w.length&&w.some(s=>o.meta.includes(s))?1:0;
     const hit={f,o,c,w,t:c?.a??o.at,link:c?locate(c):part(o),z,match};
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
  return `<div class="row between pmBack">${crumb('major','高项专题')}${href('major/syllabus','对照大纲','minor')}</div>`+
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
  const {o,c,z,w}=hit;
  if(!o||!w.length)return '';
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
  const {o,c,link,f,t}=hit;
  const lab=o?o.title:title(f),line=o?(c?'第 '+(c.i+1)+' 句':'第 '+(o.ix+1)+' 段'):f.list.length+' 段 · '+f.cues.length+' 句';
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
  const note=query.desc||(!target?'含读题、独立练习与静音板书':'时间是播放起点，点选后可逐句复听');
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
   <label class="rvBar">${I0('search',18)}<input id="rvSearch" type="search" aria-label="搜索字幕、知识点或编号" maxlength="100" placeholder="搜字幕原句、教材页码或大纲编号" value="${esc(st.raw)}"></label>
   ${g.pool?'':choose('rvChapter','筛选章节',chapterItems,st.n)}
   ${choose('rvCourse','筛选课型',filterItems.filter(x=>!x[0]||!list||list.includes(x[0])),st.kind)}
   ${choose('rvStatus','筛选进度',modeItems,st.mode)}
   </div>`;
  return `<section class="panel rvFilters">${topic}${pickers}
    <div class="rvMore"><div class="rvTerms"><span>试试</span>${(g.pool?['关键路径','成本','风险']:['关键路径','10.7.2','教材 332 页','PDF 347']).map(q=>menuBtn('raw',q,q,st.raw===q)).join('')}</div>
     <div class="buttons"><label class="rvCheck"><input type="checkbox" id="rvOnly" ${st.only?'checked':''}>只搜字幕</label>
     ${btn('rvReset','清空筛选','minor')}${btn('rvExport',I('download',16)+' 导出结果','minor')}</div></div>
    ${g.pool?'':`<details class="rvDetails"><summary>查编号与页码</summary><p>输入“第 10 章”找全章，“考纲 10.7”查范围，“10.7.2”查小节。输入“第 25 页”查教材，“PDF 40”也能找到这一页。只输入 1–26 会按章查。</p><p>关联错题来自教材默写、考点辨析和考纲主问题。“已学完”可手动勾选。教材微课和案例讲评也参考原课记录，其他原课可以接着上次的位置看。</p></details>`}</section>`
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
   '\n\n[回到课表]('+pmPublic+g.url+')\n\n'+rows.map(({o,c,t,f,link},i)=>{
    const src=o||at(f,t);
    return '## '+(i+1)+'　'+f.label+' · '+(o?o.title:title(f))+'\n\n'+
     (o?title(f)+'　·　':'')+caption(f.n)+'　·　'+(o?pageHint(o)||'专题补充':asTime(f.seconds))+'\n\n'+(c?'> '+c.s+'\n\n':'')+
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
  const ls=rows.filter(a=>w.every(v=>a.o.meta.includes(v)||a.f.text.includes(v)||a.c?.text.includes(v)||tidy(a.text).includes(v)));
  idx=Math.min(idx,Math.max(0,Math.ceil(ls.length/pageSize)-1));
  const ix=idx*pageSize,display=ls.slice(ix,ix+pageSize);
  const html=display.map(({f,t,o,c,tag,text,time})=>`<article class="rvMemo" data-rv-film="${f.id}" data-rv-key="${tag}">
   <div class="rvMeta row between"><span>${esc(meta(f))}　·　${esc(title(f))}</span><small>${new Date(time).toLocaleDateString('zh-CN')}</small></div>
   <h3>${href(point(f,tag),I('circle-play',16)+' '+exact(t)+'　'+highlight(o.title,raw),'link')}</h3>
    ${c?`<p class="rvQuote">${highlight(c.s,raw)}</p>`:''}
    <div class="rvPersonal">${text?highlight(text,raw):'<small>已保存时间点，还没有笔记。</small>'}</div>
    <div class="row between"><div class="buttons">${href(o.lesson,'讲义与练习','minor')}${sourceLink(o)}</div>
    <div class="buttons"><button class="minor" data-rv-edit>${I('square-pen',15)} 编辑</button><button class="minor" data-rv-drop>移除</button></div></div>
    <div class="rvChange" hidden></div>
   </article>`).join('');
  const empty=raw?'没找到这段文字。试着输入课题、字幕片段或笔记关键词。':'打开视频，在字幕或段落右侧点书签，再把容易混淆的地方记下来。';
  return `<div class="rvCount"><h2 id="rvCount" tabindex="-1" aria-live="polite">${ls.length} 处标记${w.length?'　/　共 '+rows.length+' 处':''}</h2></div>`+
   (html||`<div class="rvEmpty"><p>${empty}</p>${href(base,'查看课表','link')}</div>`)+navPages(idx,ls.length)
 }
 function marksPage(){
  return header('marks','标记与笔记',btn('rvSaveLog',I('download',16)+' 导出复习记录','btn'))+
   `<div class="rvWrap rvLayout"><section class="panel rvResults">
    <div class="rvMemoBar"><label class="rvBar">${I0('search',18)}<input id="rvMarkSearch" type="search" aria-label="搜索已存标记" maxlength="100" placeholder="搜课题、已标记字幕与笔记" value="${esc(state.rvNoteQuery)}"></label></div>
    <div id="rvMarks">${markList(state.rvNoteQuery,state.rvNotePage)}</div></section>
    <aside class="stack rvSide"><section class="panel rvPanel"><h2>带着笔记复习</h2><p>点时间回到原句，先关掉字幕试着复述，再打开讲义核对。</p>
     ${href(base+'/list/saved','只看有标记的视频','pmPair')}${href('major/practice/0/due','到期复习','pmPair')}${btn('rvSaveNotes',I('download',15)+' 只导出笔记','btn small')}
    </section><section class="panel rvPanel"><h2>保存位置</h2><p>笔记和观看位置保存在当前浏览器。导出复习记录可以在本地阅读。换设备前请到“学习数据”导出完整备份。</p></section>
    </aside></div>`
 }
 const editorHtml=(f,tag,focus=false)=>{
  const rec=sectionMarks(f)[tag],p=decide(f,tag);
  return `<div class="rvEditor"><div class="row between"><b>${p.hint}　·　${exact(p.t)}</b><small>最多 700 字</small></div>
  <p>${esc(p.c?.s||p.o.title)}</p>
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
   <label class="rvBar">${I0('search',16)}<input id="rvQuery" type="search" maxlength="80" placeholder="在本课中查找" aria-label="查找本课字幕或段落"></label>
   <div class="row between"><small id="rvIndicator"></small><label class="rvCheck"><input type="checkbox" id="rvFollow" ${db.pmReelFollow?'checked':''}>跟随播放</label></div>
   </div>
   <div class="rvScroller" id="rvLines" aria-label="本课时间点" tabindex="0">${transcriptRows(f,mode)}</div>
   <div class="rvTranscriptFoot"><div class="buttons">${href(base+'/marks','我的标记','link')}<small id="rvN">${markCount(f)} 处</small></div>
    <button type="button" class="minor" id="rvSrt">${I('download',14)} 字幕</button></div>
  </section>`
 }
 function stage(f,e){
  const mp4=!dynamic(f);
  if(mp4)return `<div class="rvMovie"><video id="rvVideo" controls playsinline preload="metadata" src="${f.file}.mp4" ${f.kind==='series'?'poster="'+f.file+'.svg"':''} aria-label="${esc(title(f))}，含中文字幕">请下载视频后观看。</video></div>`;
  const kit=f.kit,v=f.kind==='atlas'?kit.view('watch',e.o.source.k):kit.view('watch',f.src.p.id,e.o.source.key);
  return `<div class="rvNative">${v}</div>`
 }
 function resources(f,o){
  const have=!!o.u;
  return `<div class="rvMeta">${esc(meta(f))}　·　第 ${o.ix+1} / ${f.list.length} 段</div><h2>${esc(o.title)}</h2><div class="buttons">
   ${href(o.long,'原课与练习','btn small')}${href(o.lesson,'对应讲义或习题','link')}
   ${have?pmUnit(o.u,'教材小节','minor'):''}${sourceLink(o)}${scopeLink(o)}</div>`
 }
 const neighbor=(f,z)=>{
  const a=f.cat.films,x=a[a.indexOf(f)+z];
  return x?href(resumePath(x),(z<0?'上一课':'下一课')+'　'+esc(x.no)+' '+esc(x.title),'rvNeighbor'):''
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
      <section class="panel rvPanel rvResources" id="rvLinks">${resources(f,e.o)}</section>
     </div>${transcript(f,e)}
    </div>
    <div class="rvLayout"><section class="panel rvPanel"><div class="row between"><h2>复听与练习</h2><div class="buttons">${btn('rvNotes',I('download',15)+' 本课笔记')}${dynamic(f)?'':`<a class="minor" href="${f.file}.mp4" download="${esc(fileName(f))}.mp4">${I('download',14)} 视频</a>`}</div></div>
    <p>点击字幕从原句播放，点书签留笔记。单句循环适合复述，整段循环会保留读题与静音板书。连听讲解会略过较长的无字幕时间，部分思考题与参考答案也会跳过。</p>
    <details class="rvDetails"><summary>声音与进度</summary><p>课程使用普通话合成配音和中文字幕，专有名词及公式请对照板书。部分段落只有文字或图示。${f.cues.some(c=>!c.spoken)?'本课含无配音的文字讲评。':''}${dynamic(f)?'在线板书会按音轨播放，离线版另附整课 MP4。':'字幕已嵌入视频。'}</p>
     <p>这里会记住播放位置。初次打开时会参考原课进度，你也可以手动标记学完。标记不影响原课答题与掌握记录。循环和连听只在本课内生效。</p></details>
    </section><section class="panel rvPanel"><h2>同系列</h2>${neighbor(f,-1)}${neighbor(f,1)}${href(byKind(f.kind),'全部'+f.label,'link')}</section>
    </div></div>`
 }
 function lessonMD(f){
  let t='# '+f.label+'　'+title(f)+'\n\n'+summary(f)+'\n\n[本课播放页]('+pmPublic+point(f)+')　·　[原课]('+pmPublic+f.raw+')\n\n';
  const text=tag=>sectionMarks(f)[tag]?.text?'　·　我的笔记　'+sectionMarks(f)[tag].text:signed(f,tag)?'　★':'';
  for(const o of f.list){
   t+='## '+o.title+'\n\n[从 '+exact(o.at)+' 开始]('+pmPublic+part(o)+')　·　[讲义与练习]('+pmPublic+o.lesson+')'+(o.pg.length?'　·　'+pageHint(o):'')+text('p'+(o.ix+1))+'\n\n';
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

params=['reel'];for(const m of courses){const f=m.films[0],s=playerView(f,decide(f,'s1'));console.log(m.id,s.length,s.includes('undefined'),s.includes('[object Object]'))} console.log((marksPage()).length,pmIntro(25));return {}
})();
