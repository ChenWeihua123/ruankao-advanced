'use strict';
/* 高项原创三科套卷。答卷固定题序，重练和首次作答的记录相互独立。 */
const pmSession=(()=>{
 const base='major/full',minute=60000,lookup=new Map(),byCode=new Map(),all=[],missIndex=new Map(),L=i=>'ABCD'[i];
 const qTag=['综合知识','案例分析','论文'],names=['一','二','三','四','五','六'],paperTitle=n=>'第'+names[n-1]+'套';
 const sheet=n=>pmFullSheets[n-1],ref=k=>pmIndexByCode.get(k),ps=x=>String(x).replace(/[ \r\t\n]/g,'').length;
 const refs=[
  ['南京市工信局 · 2026 上半年','https://gxj.nanjing.gov.cn/njsjjhxxhwyh/202604/t20260427_5830610.html'],
  ['福建省工信厅 · 2026 下半年','https://gxt.fujian.gov.cn/zwgk/ztjj/fjrkzl/xxfb/ksxx/202610/t20261021_7238739.htm'],
  ['深圳市考试院 · 合格标准','https://hrss.sz.gov.cn/szksy/zwgk/bmxx/content/post_12693780.html']
 ];
 const url=(k,n,x)=>base+(k?'/'+k:'')+(n?'/'+n:'')+(x?'/'+x:'');
 const path=o=>url('item',o.n,o.i+1),pickItem=(n,i)=>sheet(n).items[i],keyOf=(n,i)=>'pmtx'+n+'_'+pad(i+1);
 const kind=i=>i<75?0:i===78?2:1,which=i=>i<75?'第 '+(i+1)+' 题':i===78?'论文':'案例 '+(i-74);
 const caseId=(a,b,k='')=>'b'+a+b+k,essayId='essay',us=s=>sum((s.b||s.v).map(x=>x[0]));
 const paperCode=k=>/^([1-6])$/.test(k),num=(x,max)=>String(+x)===x&&Number.isInteger(+x)&&+x>=1&&+x<=max;
 function route(k,n,y){
  if(!k)return !n&&!y;
  if(k==='progress'||k==='redo')return !n&&!y;
  if(k==='lane'){const g=queue(n);return !!(g&&(!y||g.list.includes(lookup.get(y))))}
  if(k==='chapter')return num(n,26)&&!y;
  if(!paperCode(n))return false;
  if(k==='item')return num(y,79);
  if(k==='run')return !y||num(y,79);
  if(k==='print')return !y||y==='keys'||y==='mine';
  if(k==='report')return !y||['all','wrong','marks','cases','essay'].includes(y);
  return k==='paper'&&!y
 }
 function build(){
  for(const [x,p]of pmFullSheets.entries()){
   const n=x+1;
   p.items=[];
   for(let i=0;i<79;i++){
    const a=kind(i),c=a===1?p.c[i-75]:null,t=p.q[i];
    const codes=a===0?[t[0]]:a===1?uniq(c.s.map(s=>s.code)):[p.e.code];
    const id=keyOf(n,i),head=a===0?t[1]:c?c.t:p.e.t;
    const o={full:true,id,i,n,a,c,codes,head,kind:'整卷'+['单选','案例','论文'][a],title:paperTitle(n)+' · '+which(i)+'　'+head};
    if(!a){o.prompt=head;o.options=t[2];o.answer=t[3];o.why=t[4]}
    p.items.push(o);lookup.set(id,o);all.push(o);
    for(const k of codes){if(!byCode.has(k))byCode.set(k,[]);byCode.get(k).push(o)}
   }
   p.rubric=p.e.p.flatMap(x=>x.slice(1)).concat([
    '标题回应题意，正文直接回答了三项要求，没有偏离题面。',
    '全文以本人真实参与的工作为线索，项目背景经过脱敏处理。',
    '角色、时间、交付物、成本和指标在上下文中相互一致。',
    '段落之间有清晰的因果关系，能够区分问题、行动与结果。',
    '引用的数字有计算口径或证据，说明所用方法的适用条件。',
    '结尾有具体反思，语言清楚，篇幅符合本次训练要求。'
   ]);
  }
  for(const [i,x]of archive.filter(o=>o.track==='pm').entries()){
   for(const k of PM.mapping[i]||[]){if(!missIndex.has(k))missIndex.set(k,[]);missIndex.get(k).push(x.id)}
  }
 }
 build();
 const lessonVideo=code=>{
  const o=(pmReel.byCode.get(code)||[]).find(o=>o.f.kind==='series');
  return o?pmReel.part(o):pmReel.unit(ref(code))
 };
 const labCode=new Map(Object.entries(pmReviewByCalc).flatMap(([t,c])=>c.split(' ').map(k=>[k,[]])));
 for(const [t,cs]of Object.entries(pmReviewByCalc))for(const k of cs.split(' '))labCode.get(k).push(t);
 const hasMiss=u=>{
  if((byCode.get(u.code)||[]).some(o=>db.results[o.id]?.miss)||(missIndex.get(u.code)||[]).some(k=>db.results[k]?.miss))return true;
  if(pmQuickList(u).some(q=>db.results[q.id]?.miss))return true;
  const ts=labCode.get(u.code);return !!ts&&Object.entries(db.exercises).some(([id,v])=>db.results[id]?.miss&&ts.includes(v?.type||id.split('_')[1]))
 };
 const paper=n=>db.pmTests?.[n],solo=o=>db.pmChecks?.[o.id],mode=m=>!m?'未开始':m.strict?'限时模拟':m.convert?'已转自练':'不限时';
 const stage=m=>!m||!m.qEnd?0:!m.cEnd?1:!m.eStart?2:!m.eEnd?3:4;
 const stateOf=m=>!m?'未开始':['综合作答','案例作答','待开论文','论文作答',m.cLock&&m.eLock?'完成自评':'待自评'][stage(m)];
 const qDone=m=>m?.qEnd>0,ended=(m,i)=>!!m&&!!m[['qEnd','cEnd','eEnd'][kind(i)]],locked=(m,i)=>!!m&&!!m[['qEnd','cLock','eLock'][kind(i)]];
 const typed=(m,id)=>m?.text?.[id]||'',valid=(m,id)=>!!typed(m,id).trim();
 const filled=(m,id)=>Number.isInteger(m?.ans?.[id])&&m.ans[id]>=0&&m.ans[id]<4;
 const correct=(o,m)=>filled(m,o.i)&&m.ans[o.i]===o.answer;
 const flag=(m,i)=>!!m?.flag?.[i],count=(n,m)=>sheet(n).items.slice(0,75).filter(o=>filled(m,o.i)).length;
 const qScore=(n,m)=>sheet(n).items.slice(0,75).filter(o=>correct(o,m)).length;
 const range=k=>Array.from({length:k},(_,i)=>i);
 function numberValue(v,u){
  let t=String(v??'').normalize('NFKC').trim().replace(/[−﹣]/g,'-');
  if(!t)return null;
  if(u&&t.endsWith(u))t=t.slice(0,-u.length).trim();
  if(!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(t))return null;
  const a=Number(t.replaceAll(',',''));return Number.isFinite(a)?a:null
 }
 const hit=(v,x)=>{
  const a=numberValue(v,x[2]);
  return a!==null&&Math.abs(a-x[4])<=1e-8
 };
 function parts(o){
  if(!o.c)return [];
  return o.c.s.flatMap((s,j)=>s.v?s.v.map((x,k)=>[caseId(o.i-75,j,k),x,j,k]):[[caseId(o.i-75,j),null,j]])
 }
 const started=(o,m)=>!o.a?+filled(m,o.i):o.a===2?+valid(m,essayId):parts(o).filter(([k])=>valid(m,k)).length;
 const total=o=>o.a===1?parts(o).length:1;
 const cTotals=(n,m)=>sheet(n).items.slice(75,78).reduce((a,o)=>[a[0]+started(o,m),a[1]+total(o)],[0,0]);
 const invalids=(o,m)=>parts(o).filter(([k,x])=>x&&valid(m,k)&&numberValue(typed(m,k),x[2])===null);
 const chosen=(m,k,j)=>valid(m,k)&&m.marks?.[k+'-'+j]===true;
 function caseScore(o,m){
  let tally=0,auto=0,possible=0;
  for(const [k,x,j]of parts(o)){
   if(x){possible+=x[0];if(hit(typed(m,k),x))auto+=x[0]}
   else for(const [i,[s]]of o.c.s[j].b.entries())if(chosen(m,k,i))tally+=s
  }
  return {auto,tally,possible,points:tally+auto}
 }
 const casesScore=(n,m)=>sum(sheet(n).items.slice(75,78).map(o=>caseScore(o,m).points));
 const essayScore=(n,m)=>sheet(n).rubric.filter((x,i)=>chosen(m,essayId,i)).length*5;
 const scores=(n,m)=>[qDone(m)?qScore(n,m):null,m?.cLock?casesScore(n,m):null,m?.eLock?essayScore(n,m):null];
 const make=(n,strict=false,t=Date.now())=>({n,start:t,strict,ans:{},flag:{},text:{},marks:{},pos:0});
 function recover(d,data,set){
  for(const id of lookup.keys())set.add(id);
  d.pmChecks={};d.pmTests={};d.pmTxLast=0;d.pmTrials=[];
  const time=k=>Number.isSafeInteger(k)&&k>0&&k<9e14;
  if(sheet(data.pmTxLast)&&Number.isInteger(data.pmTxLast))d.pmTxLast=data.pmTxLast;
  const parse=(n,src,one)=>{
   if(!src||typeof src!=='object'||!time(src.start))return null;
   const m=make(n,!one&&src.strict===true,src.start);
   if(src.convert===true&&!m.strict)m.convert=true;
   if(Number.isInteger(src.pos)&&src.pos>=0&&src.pos<79)m.pos=src.pos;
   let prev=m.start;
   for(const k of one?[['qEnd','cEnd','eEnd'][one.a]]:['qEnd','cEnd','eStart','eEnd']){
    const t=src[k];
    if(!time(t)||t<prev)break;
    if(m.strict&&((k==='qEnd'&&(t-m.start<120*minute||t-m.start>150*minute))||(k==='cEnd'&&(t-m.start<180*minute||t-m.start>240*minute))||(k==='eEnd'&&t-m.eStart!==120*minute)))break;
    m[k]=prev=t
   }
   if(m.cEnd&&src.cLock===true)m.cLock=true;
   if(m.eEnd&&src.eLock===true)m.eLock=true;
   for(const o of one?[one]:sheet(n).items){
    const i=o.i;
    if(!one&&src.flag?.[i]===true)m.flag[i]=true;
    if(!o.a){if(filled(src,i))m.ans[i]=src.ans[i];continue}
    if(!one&&(!m.qEnd||o.a===2&&!m.eStart))continue;
    const copy=(id,max,qty=0)=>{
     if(typeof src.text?.[id]!=='string')return;
     m.text[id]=src.text[id].slice(0,max);
     if(ended(m,i)&&valid(m,id))for(const v of range(qty))if(src.marks?.[id+'-'+v]===true)m.marks[id+'-'+v]=true
    };
    if(o.a===2){copy(essayId,6000,15);copy('outline',1600)}
    else{for(const [id,x,j]of parts(o))copy(id,x?36:2000,x?0:o.c.s[j].b.length);for(const [j,s]of o.c.s.entries())if(s.v)copy('calc'+i+j,1300)}
   }
   return m
  };
  for(const [a,p]of pmFullSheets.entries()){
   const n=a+1,v=parse(n,data.pmTests?.[n]);
   if(v)d.pmTests[n]=v;
   for(const o of p.items){const m=parse(n,data.pmChecks?.[o.id],o);if(m)d.pmChecks[o.id]=m}
  }
  if(Array.isArray(data.pmTrials))for(const r of data.pmTrials.slice(0,24)){
   if(!r||!Number.isInteger(r.n)||!sheet(r.n)||!time(r.t)||!Array.isArray(r.s)||r.s.length!==3||r.s.some(a=>!(a===null||Number.isInteger(a)&&a>=0&&a<=75)))continue;
   d.pmTrials.push({n:r.n,t:r.t,s:r.s,strict:r.strict===true})
  }
 }


 function commit(o,m){
  let msg='',ok=0;
  if(!started(o,m))return;
  const i=o.i;
  if(!o.a){ok=correct(o,m);msg=which(i)+' · '+L(m.ans[i])}
  else if(o.a===1){const pts=caseScore(o,m).points;ok=pts===25;msg='案例自评 '+pts+' / 25'}
  else{const pts=essayScore(o.n,m);ok=pts===75;msg='论文自评 '+pts+' / 75'}
  rememberResult(o.id,!!ok,paperTitle(o.n)+' · '+msg);
  const k=learnData();const seen=k[['quiz','case','essay'][o.a]]??=[];if(!seen.includes(o.id))seen.push(o.id)
 }
 function grade(m,a,one=null){
  if(a===1){if(m.cLock||!m.cEnd)return false;m.cLock=true}
  else if(a===2){if(m.eLock||!m.eEnd)return false;m.eLock=true}
  else if(!m.qEnd)return false;
  for(const o of one?[one]:sheet(m.n).items)if(o.a===a)commit(o,m);
  return true
 }
 const now=()=>Date.now(),minTime=(m,st=stage(m))=>!m?.strict?0:st===0?m.start+120*minute:st===1?m.start+180*minute:st===3?m.eStart+120*minute:0;
 const deadline=(m,st=stage(m))=>!m?.strict?0:st===0?m.start+150*minute:st===1?m.start+240*minute:st===3?m.eStart+120*minute:0;
 function closePart(m,s,t=now()){
  if(!m||s!==stage(m)||t<minTime(m)||![0,1,3].includes(s))return false;
  t=Math.max(m.eStart||m.qEnd||m.start,Math.min(t,deadline(m)||t));
  if(s===0){m.qEnd=t;m.pos=75;grade(m,0)}
  else if(s===1)m.cEnd=t;
  else m.eEnd=t;
  return true
 }
 function sync(m,t=now()){
  if(!m?.strict)return false;
  let changed=false;
  for(let i=0;i<2;i++){
   if(!deadline(m)||t<deadline(m))break;
   if(closePart(m,stage(m),t))changed=true;else break
  }
  if(changed)save();return changed
 }
 function start(n,s,t=now()){
  const m=paper(n);
  if(m){
   if(stage(m)!==4)return false;
   db.pmTrials=[{n,t:m.start,s:scores(n,m),strict:m.strict},...(db.pmTrials||[])].slice(0,24)
  }
  (db.pmTests??={})[n]=make(n,s,t);db.pmTxLast=n;save();return true
 }
 function fiction(n,t=now()){
  const m=paper(n);if(stage(m)!==2)return false;
  m.eStart=Math.max(m.cEnd,t);m.pos=78;db.pmTxLast=n;save();return true
 }
 const openItem=(m,i)=>stage(m)===0&&i<75||stage(m)===1&&i>=75&&i<78||stage(m)===3&&i===78;
 const stay=(m,i=m?.pos??0)=>openItem(m,i)?i:stage(m)===0?0:stage(m)===1?75:78;
 const routeTo=(n,m=paper(n))=>!m||stage(m)===2?url('paper',n):stage(m)===4?url('report',n):url('run',n,stay(m)+1);
 const protectedItem=o=>{const m=paper(o.n);return !!m&&stage(m)!==4&&((m.strict&&(!m.cEnd||o.a===2))||!ended(m,o.i))};
 const writingLen=m=>ps(typed(m,essayId)),dt=t=>new Date(t).toLocaleDateString('zh-CN');
 const clock=t=>{const s=Math.max(0,Math.ceil(t/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':')};
 const wrongList=()=>all.filter(o=>db.results[o.id]?.miss).sort((a,b)=>db.results[b.id].last-db.results[a.id].last);
 const pending=o=>wrongList().find(x=>x.id!==o.id&&!protectedItem(x));
 const stats=(list=all)=>{
  let attempts=0,wrong=0,right=0,first=0;
  for(const o of list){const v=db.results[o.id];if(v){attempts++;if(v.wrong)first++;if(v.miss)wrong++;else right++}}
  return {attempts,wrong,right,first}
 };
 const qList=all.filter(o=>!o.a);
 const group=n=>qList.filter(o=>parseInt(o.codes[0])===n);
 const subs=n=>all.filter(o=>o.a&&o.codes.some(k=>parseInt(k)===n));
 const format=s=>s.map(x=>x===null?'—':x).join(' / ');
 function include(add){
  add('pm',base,'高项专题','整卷训练 · 六套原创模拟卷','三科 模考 连考 综合知识 案例分析 论文 240 分钟 英语 450 题');
  add('pm',url('progress'),'整卷训练','按章回练与进度','查漏补缺 教材 26 分区');
  for(const [x,p] of pmFullSheets.entries()){
   const n=x+1;add('pm',url('paper',n),'整卷训练',paperTitle(n)+' · '+p.name,p.c.map(t=>t.t).join(' ')+' '+p.e.t);
   for(const o of p.items)add('pm',path(o),o.kind,o.title,o.codes.map(k=>k+' '+ref(k).caption).join(' ')+' '+(o.c?o.c.m.join(' '):o.a===2?p.e.p.map(row=>row[0]).join(' '):''))
  }
 }
 const btn=(a,t,cls='',attrs='')=>`<button type="button" class="btn ${cls}" data-tx="${a}" ${attrs}>${t}</button>`;
 const jump=(k,n,t,cls='btn',y)=>href(url(k,n,y),t,cls);
 const mut=s=>`<p class="txNote">${s}</p>`,del=(a,s)=>`<div class="txSpread"><span>${a}</span><b>${s}</b></div>`;
 const showCount=m=>m?`<b class="txSaved" role="status">${saveProblem?'未保存，请导出':'保存在本机'}</b>`:'';
 const promo=()=>href(base,`<div><b>三科整卷训练</b><p>6 套原创卷 · 450 道单选 · 18 道案例 · 6 道论文</p></div><span>查看试卷</span>`,'panel txPromo');
 function forUnit(u){
  const os=byCode.get(u.code||'');if(!os)return '';
  if(os.length>6)return href(url('chapter',parseInt(u.code)),`<span>整卷专项 · ${os.length} 题</span><small>按章节练习</small>`,'pmPair');
  return os.map(o=>href(path(o),`<span>整卷训练　${paperTitle(o.n)} · ${which(o.i)}</span><small>${db.results[o.id]?db.results[o.id].miss?'待巩固':'已练':'单练'}</small>`,'pmPair')).join('')
 }
 function learn(code){
  const u=ref(code);
  return `<div class="txLearn"><div>${pmUnit(u,esc(code+'　'+u.caption),'link')}</div><div class="buttons">${href(lessonVideo(code),I('circle-play',16)+' 视频定位','minor')}${href(pmReel.unit(u),'关联课程','minor')}${u.page?href(pmPageIndex(u.page),'教材 '+u.page+' 页','minor'):''}${u.scope?href(pmReel.scope(u.scope),'考纲对照','minor'):''}</div></div>`
 }
 function nav(k='',n=0){
  const todo=wrongList().length;
  return `<nav class="txNav" aria-label="整卷训练">${[['','全部试卷'],['progress','按章回练'],['redo','待巩固 '+todo]].map(([j,t])=>href(url(j),t,k===j?'on':'',k===j?'aria-current="page"':'')).join('')}${n?jump('paper',n,paperTitle(n),['paper','run','report','item'].includes(k)?'on':''):''}${href('mistakes','错题本')}${href('exams','五年考点')}</nav>`
 }
 const sources=()=>refs.map(([t,u])=>ext(u,t,'minor')).join(' ');
 function rules(open=false){return `<details class="panel txRules" ${open?'open':''}><summary>时长、评分与资料来源</summary><div class="txBody">
  <p>限时模拟参照 2026 年高级资格通知。综合知识与案例分析合计 240 分钟。综合知识满 120 分钟可交，最迟 150 分钟自动交卷，剩余 90 至 120 分钟用于案例。连考满 180 分钟可交案例。论文单独开考 120 分钟，到时收卷。</p>
  <p>计时从点击开始起按本机时钟连续计算。离开、关页也计时，返回时补办到时交卷。本练习默认继续案例，不模拟缺考离场。需提前结束时可改为不限时，保留答题内容。仅在一个页面作答，勿改设备时间。</p>
  <p>训练按科各 75 分。单选与指定数字题自动核对，其余按本站要点自评。可用 45 分作每科练习参考，不合并抵扣。自评和统计不代表考试评分。考试题量、字数、安排与适用标准以当次通知和题面为准。</p>
  <p>题目依 2023 版大纲和第 4 版教程原创。项目材料为虚构情境。每套题序固定，单练与整卷使用同一题目，单练不会改动已提交的整卷答案。提前阅读解析会影响模拟效果。</p>
  <div class="buttons">${sources()}</div>
 </div></details>`}



 const paperback='major-full',bookInfo=pmPrintData[paperback];
 function pdfHub(){
  return `<section class="panel txOverview txGuide"><div class="txSpread"><div><h2>纸笔模考</h2><p class="txCaption">A4 共 208 页。题本第 5–124 页，解析第 125–196 页。目录可按卷选印。</p></div>
   <div class="buttons">${pmPDF(paperback,null,'六套模拟卷 PDF','btn')}${pmPDF(paperback,[[2]],'目录','minor')}${pmPDF(paperback,[[197,207]],'考纲索引','minor')}</div>
   </div></section>`
 }
 function pageGuide(n){
  const [low,high,k,end]=bookInfo.refs[n-1];
  return `<div class="buttons txPaperLink">${pmPDF(paperback,[[low,high]],'题本 PDF','minor')}${pmPDF(paperback,[[k,end]],'解析 PDF','minor')}${pmPDF(paperback,[[low+16,low+18]],'作文纸','minor')}</div>`
 }
 function refPdf(o){
  const [q,a]=bookInfo.items[o.n-1][o.i];
  return `<div class="buttons txPaperLink">${pmPDF(paperback,[[q]],'纸质题面','minor')}${pmPDF(paperback,[[a]],'解析页','minor')}</div>`
 }
 const head=(t,k,n=0)=>pmHead('full',t,'信息系统项目管理师 · 6 套原创卷 · 三科联练')+nav(k,n);
 const levels=['综合知识','案例分析','论文'];
 function intro(m,n){
  if(!m)return '75 道单选 · 3 道案例 · 1 道论文';
  const s=stage(m);
  if(s===0)return '综合已答 '+count(n,m)+' / 75';
  if(s===1)return '案例已填 '+cTotals(n,m).join(' / ')+' 个作答位';
  if(s===2)return '连考已交，论文另计时';
  if(s===3)return '论文已写 '+writingLen(m)+' 字符';
  return '三科得分　'+format(scores(n,m))
 }
 function actionSet(n,m){
  const a=stage(m);
  return `<div class="buttons">${m?href(routeTo(n,m),a===4?'复盘答卷':a===2?'论文待开考':'继续作答','btn primary'):''}${!m||a!==2?jump('paper',n,m?'试卷详情':'查看试卷',m?'btn':'btn primary'):''}</div>`
 }
 function card(n){
  const p=sheet(n),m=paper(n),stageN=stage(m);
  return `<article class="panel txPaper"><div class="txSpread"><span class="txID">${paperTitle(n)}</span>${tag(stateOf(m),m?'blue':'')}</div>
  <h2>${esc(p.name)}</h2><p class="txCaption">${esc(p.c[1].t)} · ${p.c[1].s.reduce((a,s)=>a+(s.v?.length||0),0)} 个计算填空</p>
  <div class="txFoot"><div class="txSpread"><span>${intro(m,n)}</span><small>${m&&stageN<4?mode(m):''}</small></div>${meter(!m?0:stageN===0?count(n,m):stageN===1?75+Math.floor(75*cTotals(n,m)[0]/cTotals(n,m)[1]):stageN===4?225:150,225)}</div>${actionSet(n,m)}</article>`
 }
 function home(){
  const answered=stats(qList),sheets=pmFullSheets.map((p,i)=>paper(i+1)),done=sheets.filter(m=>stage(m)===4).length;
  const next=sheets.find(m=>m&&stage(m)<4&&m.n===db.pmTxLast)||sheets.find(m=>m&&stage(m)<4);
  const n=next?.n||sheets.findIndex(m=>!m)+1;
  const past=db.pmTrials||[];
  const complete=all.filter(o=>o.a&&db.results[o.id]).length;
  return head('整卷训练','')+`<div class="txBlock"><section class="panel txWelcome">
   <div class="txHero"><div><h2>${n?(next?'继续':'准备')+paperTitle(n)+'　'+esc(sheet(n).name):'六套已交卷，按章检查薄弱处'}</h2>
   <p>${n&&next?intro(next,n)+' · '+mode(next):'按三科顺序完整演练，也可分章单练。每题都能回到对应的讲义与视频。'}</p></div>
   <div class="buttons">${n?href(routeTo(n),next?'回到试卷':'查看试卷','btn primary'):jump('progress',0,'查看分章表现','btn primary')}${jump('redo',0,'回练错题')}</div></div>
   <div class="txStats">${[['整卷已交',done,6],['单选已练',answered.attempts,450],['案例与论文已评',complete,24],['待巩固',wrongList().length,474]].map(([t,i,u])=>`<div><span>${t}</span><b>${i}<small> / ${u}</small></b></div>`).join('')}</div>
  </section>
  <section class="txTray">${pmFullSheets.map((p,i)=>card(i+1)).join('')}</section>
  ${pdfHub()}${rules()}
  ${past.length?`<details class="panel txRules"><summary>重做前的成绩 · 最近 ${past.length} 份</summary><div class="txBody">${past.map(a=>del(paperTitle(a.n)+'　'+dt(a.t)+'　'+mode(a),format(a.s))).join('')}${mut('数字顺序为综合、案例、论文。横线表示该科未完成评分。')}</div></details>`:''}
  <div class="txSpread txToolStrip"><span>答卷、笔记和错题只存于本机当前浏览器。换设备前请导出学习备份。</span><button class="btn" data-act="backup">${I('download',16)} 导出学习备份</button></div>
 </div>`
 }
 const titleFor=(n,k)=>esc(paperTitle(n)+' · '+sheet(n).name);
 function paperHome(n){
  const p=sheet(n),m=paper(n),s=stage(m),k=m?mode(m)+' · '+stateOf(m):'本卷尚未开始',after=s===4;
  const scoresNow=scores(n,m),closed=!!m&&s!==4&&m.strict;
  const canRead=!m||after,details=closed?'限时模拟进行中，交卷后开放对应试题与解析。':'可单独练题，整卷提交后可按科复盘。';
  const enrolled=stats(p.items).attempts;
  return head(titleFor(n),'paper',n)+`<div class="txBlock"><div class="txDesk"><section class="panel txOverview">
   <div class="txSpread"><h2>${esc(k)}</h2>${m?showCount(m):''}</div>
   <div class="txBrief">${nextParagraph(n,m)}</div>
   <div class="buttons">${canRead?btn('practice',after?'不限时重做':'不限时自练',after?'':'primary')+btn('strict',after?'限时重做':'限时模拟'):s===2?btn('beginEssay','开始论文','primary'):href(routeTo(n),'继续作答','btn primary')}
   ${after?jump('report',n,'复盘与自评','btn primary'):m?.cEnd||m?.qEnd&&!m.strict?jump('report',n,'复盘已交科目'):''}${closed?btn('release','转为不限时'):''}</div>
   <div class="txSequence">${['75 道单选 · 每题 1 分','3 道案例 · 每题 25 分','1 道论文 · 75 分'].map((t,i)=>`<div class="txStage ${m&&[0,1,2,2][s]===i?'on':''}"><span class="txID">0${i+1}</span><div><h3>${levels[i]}</h3><p>${t}</p></div><span>${scoresNow[i]!=null?scoresNow[i]+' / 75':!m||!ended(m,[0,75,78][i])?['120–150 分钟','余下 90–120 分钟','另计 120 分钟'][i]:i===0?'已交':'待自评'}</span></div>`).join('')}</div>
   ${mut('单选与数字填空自动核分，文字答案对照要点自评。'+(enrolled?'这套卷中已有 '+enrolled+' 题做过练习或评分。':'建议先做整卷，交卷后再看解析。'))}
   </section>
   <aside class="panel txTools"><h2>试卷工具</h2>${mut('纸面练习可打印空白题本。带解析版单列答案，个人答卷可导出 Markdown。')}
    <div class="buttons">${!closed?jump('print',n,I('printer',15)+' 空白题本'):''}${canRead?jump('print',n,'题本与解析','btn','keys'):''}
    ${m?btn('saveWork',I('download',15)+' 我的答卷'):''}${m&&after?jump('print',n,'打印我的答卷','btn','mine'):''}${canRead?btn('saveBlank','空白题本 Markdown')+btn('saveKey','解析 Markdown'):''}</div>
    ${canRead?pageGuide(n):''}${closed?mut('模拟中只开放个人作答记录导出。'):''}<button class="minor" data-act="backup">备份全部学习数据</button>
   </aside></div>
   ${rules(!m)}
   <section class="panel txOverview"><div class="txSpread"><h2>按题单练</h2>${tag('独立记录')}</div>${mut(details)}${closed&&!m.cEnd?'':`<div class="txParts">${p.items.slice(75).map(o=>protectedItem(o)?'':itemLink(o)).join('')}</div>
   <details class="txQuestions"><summary>综合知识 · 75 题</summary>${!m||m.qEnd?grid(n,null,'list')+`<div class="txParts">${p.items.slice(0,75).map(o=>itemLink(o)).join('')}</div>`:mut('完成本卷综合知识后可单独重练。')}</details>`}</section>
  </div>`
 }
 const nextParagraph=(n,m)=>{
  if(!m)return '三科按顺序作答。不限时可分次完成。限时模式以本机时钟连续计时，离开后也计时，综合交卷即进入案例。';
  if(stage(m)===2)return '综合与案例均已提交。可先核对这两科，再自行决定何时开始论文。'+(m.strict?'开考后连续计时 120 分钟。':'论文不限时。');
  if(stage(m)===4)return '本卷三科已提交。请分别复盘各科，未完成的自评会保留。重做前建议先导出个人答卷。';
  return intro(m,n)+'。'+(m.strict?'本段剩余 '+clock(deadline(m)-now())+'，离开页面后持续计时。':'可随时离开，下次返回继续。')
 };
 const itemLink=(o,g)=>{
  const t=db.results[o.id];
  return href(g?.slug?located(g,o):path(o),`<span class="txID">卷 ${o.n} · ${!o.a?pad(o.i+1):which(o.i)}</span><b>${esc(o.head)}</b><span>${protectedItem(o)?'卷内作答':t?t.miss?'待巩固':'已练':'单练'}</span>`,'txLine')
 };
 function progress(n){
  if(n){
   const qs=group(n),ass=subs(n),st=stats(qs);
   return head('第 '+n+' 部分　'+esc(PM.titles[n]),'progress')+`<div class="txBlock"><div class="txSpread"><div>${st.attempts} / ${qs.length} 道单选已练　${st.wrong} 道待巩固</div><div class="buttons">${href(url('lane','c'+n),'本章连练','btn primary')+href(pmReel.mapPath(n),'视频与考纲','btn')}${jump('progress',0,'全部章节')}</div></div>
   <div class="panel txOverview">${meter(st.attempts,qs.length)}<div class="txParts">${qs.map(o=>itemLink(o,queue('c'+n))).join('')}</div></div>
   ${ass.length?`<div class="panel txOverview"><h2>关联案例与论文</h2><div class="txParts">${ass.map(o=>itemLink(o)).join('')}</div></div>`:''}</div>`
  }
  const totals=stats(qList),done=new Set(qList.filter(o=>db.results[o.id]).map(o=>o.codes[0]));
  return head('按章回练','progress')+`<div class="txBlock"><section class="panel txOverview"><div class="txSpread"><h2>已练 ${done.size} / 405 个学习项</h2>${tag(totals.attempts+' / 450 道单选')}</div>
  ${meter(done.size,405)}${mut('覆盖教材 24 章中 402 个非章末学习项，另含职业道德 1 项、专业英语 2 项。重复练习按最新一次有效作答统计，章末题另见章末讲评。')}</section>
  <section class="panel txAll"><div class="txColumns"><b>教材与大纲</b><span>已练 / 题量</span><span>待巩固</span></div>
  ${pmChapters.map(i=>{const g=group(i),s=stats(g);return href(url('chapter',i),`<b>${pad(i)}　${esc(PM.titles[i])}${meter(s.attempts,g.length)}</b><span>${s.attempts} / ${g.length}</span><strong>${s.wrong||'—'}</strong>`,'txColumns')}).join('')}</section>
  <div class="buttons">${href('major/workshop','练章末习题','btn')}${href('major/syllabus','核对大纲范围','btn')}${href('major/clinic/report','查看大纲成绩','btn')}</div></div>`
 }
 function redo(){
  const a=wrongList(),f=a.find(o=>!protectedItem(o)),s=stats();
  return head('整卷待巩固','redo')+`<div class="txBlock"><section class="panel txOverview">
  <div class="txSpread"><h2>${a.length} 道待巩固　·　${s.first-s.wrong} 道已订正</h2>${f?href(path(f),'逐题重练','btn primary'):jump('progress',0,'按章练习')}</div>
  ${mut('单选答错、案例或论文自评未得满分会收在这里。独立重练通过后移到已订正，整卷原成绩不变。整题空白请从答卷复盘。')}
  ${a.length?`<div class="txParts">${a.map(o=>itemLink(o)).join('')}</div>`:mut('目前没有待巩固的套卷题目。')}</section></div>`
 }


 const goRun=(n,i,txt,cls='btn')=>jump('run',n,txt,cls,i+1);
 function grid(n,m,use,current=-1){
  const bank=sheet(n).items.slice(0,75);
  return `<div class="txGrid ${use==='list'?'txMini':''}" aria-label="综合题号">${bank.map(o=>{
   const i=o.i,d=use==='list'?db.results[o.id]:null,marked=flag(m,i);
   const st=use==='list'?d?d.miss?'miss':'done':'':filled(m,i)?'done':'';
   const cls='txDot '+st+(i===current?' chosen':'')+(marked?' marked':'');
   const txt=which(i)+(st==='miss'?' 待巩固':st?' 已答':' 未答')+(marked?' 已标记':'');
   const link=use==='list'?path(o):url('run',n,i+1);
   return href(link,+(i+1),cls,`aria-label="${txt}" title="${txt}"${i===current?' aria-current="step"':''}`)
  }).join('')}</div>`
 }
 function sheetNav(n,m,i){
  const p=sheet(n),st=stage(m);
  if(!st){
   const blank=p.items.find(o=>!o.a&&!filled(m,o.i)),marked=p.items.filter(o=>!o.a&&flag(m,o.i)),next=marked.find(o=>o.i>i)||marked[0];
   return `<aside class="panel txRail"><div class="txSpread"><h2>答题卡</h2><span id="txCount">已答 ${count(n,m)} / 75</span></div>${grid(n,m,'run',i)}
   <div class="txSpread"><span>蓝底已答 · 圆点标记</span><span>标记 ${marked.length}</span></div><div class="buttons">${blank?goRun(n,blank.i,'首道未答','minor'):''}${next?goRun(n,next.i,'回看标记','minor'):''}</div></aside>`
  }
  if(st===1)return `<aside class="panel txRail"><div class="txSpread"><h2>案例答题卡</h2><span>每题 25 分</span></div>${p.items.slice(75,78).map(o=>goRun(n,o.i,`<span>${which(o.i)}　${esc(o.head)}</span><small id="txCase${o.i}">已填 ${started(o,m)} / ${total(o)}</small>`,'txStep'+(i===o.i?' on':'')+(flag(m,o.i)?' marked':''))).join('')}
   ${mut('数字栏按题面所给单位和小数位填写，负值需写负号。分问说明栏可记计算步骤。')}</aside>`;
  return `<aside class="panel txRail"><h2>写作安排</h2>${mut('建议先列三问的要点和可核验数据，再写正文。项目名称与业务信息请脱敏。')}
   ${[['审题与提纲','15 分钟'],['完成正文','90 分钟'],['检查与修订','15 分钟']].map(a=>del(...a)).join('')}
   ${mut('提纲不计入正文字数与评分。字数提示不含空白，包含标点。')}</aside>`
 }
 const validSize=(t,max=2000)=>String(t||'').slice(0,max);
 function field(m,k,label,rows=5,limit=2000,tip='按题意分点书写'){
  return `<label class="txField"><span>${label}<small data-length="${k}">${ps(typed(m,k))} / ${limit}</small></span><textarea data-tf="${k}" rows="${rows}" maxlength="${limit}" placeholder="${tip}">${esc(validSize(typed(m,k),limit))}</textarea></label>`
 }
 const valueText=x=>x[4].toFixed(x[3]),stringNum=(v,x)=>v==null||v===''?'未填':esc(v);
 const options=(o,m,read=false)=>`<div class="txChoices" ${read?'':'role="group" aria-label="选择一个答案"'}>${o.options.map((x,i)=>{
  const yes=m?.ans?.[o.i]===i,t=read?'div':'button';
  return `<${t} class="txChoice ${read?(i===o.answer?'key':yes?'bad':''):yes?'active':''}" ${read?'':`type="button" data-choice="${i}" aria-pressed="${yes}"`}><span>${L(i)}</span><span>${esc(x)}</span>${read&&(i===o.answer||yes)?`<small>${i===o.answer?(yes?'答对':'答案'):'所选'}</small>`:''}</${t}>`
 }).join('')}</div>`;
 const stamp=m=>m?.strict?'限时模拟':'不限时';
 function question(o,m,one){
  return `<section class="panel txActive"><div class="txSpread"><span class="txID">综合知识　${which(o.i)} / 75　·　1 分</span>${one?heart(o.id):flagButton(o,m)}</div>
   <h2 class="txStem" ${o.i>=70?'lang="en"':''}>${esc(o.head)}</h2>
   ${options(o,m)}
   <div class="txSpread"><span class="txNote" id="txPicked" role="status">${filled(m,o.i)?'已选 '+L(m.ans[o.i]):'单选题，选中后自动保存'}</span>
    ${btn('clear','清除选择','flat','id="txClear"'+(filled(m,o.i)?'':' disabled'))}</div>
   ${one?'':previousNext(o,m)}
  </section>`
 }
 function flagButton(o,m){return btn('flag',I('bookmark',15)+(flag(m,o.i)?'取消标记':'标记本题'),flag(m,o.i)?'txFlag':'flat','aria-pressed="'+flag(m,o.i)+'"')}
 function previousNext(o,m){
  const i=o.i,to=i>=75?77:74,from=i>=75?75:0;
  return `<div class="txActions"><div class="buttons">${i>from?goRun(o.n,i-1,'上一题'):''}${i<to?goRun(o.n,i+1,'下一题','btn primary'):btn('check','检查与交卷','primary')}</div>${!o.a?mut('快捷键 A–D 选答，左右方向键换题。'):''}</div>`
 }
 const table=t=>t.length?`<div class="txTable" role="region" aria-label="题目数据" tabindex="0"><table><thead><tr>${t[0].map(a=>`<th scope="col">${esc(a)}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(r=>`<tr>${r.map((a,i)=>i?`<td>${esc(a)}</td>`:`<th scope="row">${esc(a)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
 const scene=c=>`<div class="txText">${c.m.map(t=>`<p>${esc(t)}</p>`).join('')}${table(c.g)}</div>`;
 const ask=(s,j)=>`<h3>问题 ${j+1}　<small>${us(s)} 分</small></h3><p class="txTask">${esc(s.q)}</p>`;
 const numberChecks=(o,m,s,j)=>s.v.map((x,i)=>{
  const k=caseId(o.i-75,j,i),v=typed(m,k),bad=valid(m,k)&&numberValue(v,x[2])===null;
  return `<label class="txNum"><span>${esc(x[1])} <small>${x[0]} 分</small></span><span class="txAmount"><input data-tf="${k}" data-unit="${x[2]}" type="text" spellcheck="false" autocomplete="off" aria-invalid="${bad}" placeholder="${x[3]?'0.'+'0'.repeat(x[3]):'整数'}" maxlength="36" value="${esc(v)}"><span>${x[2]}</span></span><small class="txInvalid" ${bad?'':'hidden'}>请用十进制数字，负数加负号。</small></label>`
 }).join('');
 function material(o,m,one){
  const {c,i}=o;
  return `<div class="txBlock"><section class="panel txActive"><div class="txSpread"><span class="txID">${which(i)}　·　25 分</span>${one?heart(o.id):flagButton(o,m)}</div>
   <h2 class="txStem">${esc(c.t)}</h2>${scene(c)}</section>
   ${c.s.map((s,j)=>`<section class="panel txActive">${ask(s,j)}${s.v?`<div class="txNums">${numberChecks(o,m,s,j)}</div>`+field(m,'calc'+i+j,'计算过程（选填，不单独计分）',3,1300,'记录公式和代入过程，以便核对'):field(m,caseId(i-75,j),'我的作答')}</section>`).join('')}
   ${one?'':previousNext(o,m)}
   </div>`
 }
 const essayHead=e=>`<h2 class="txStem">${esc(e.t)}</h2><div class="txText"><p>结合本人实际参与的项目，围绕以下三项要求展开。涉及敏感信息请脱敏。本站建议练习正文 2,000–2,500 字符，考试以当次题面为准。</p><ol>${e.p.map(p=>`<li>${esc(p[0])}</li>`).join('')}</ol></div>`;
 function essay(o,m,one){
  const e=sheet(o.n).e;
  return `<div class="txBlock"><section class="panel txActive"><div class="txSpread"><span class="txID">论文　·　75 分</span>${one?heart(o.id):''}</div>${essayHead(e)}</section>
   <section class="panel txActive"><details class="txOutline" ${!valid(m,'essay')?'open':''}><summary>草拟提纲（选填，不计分）</summary>${field(m,'outline','提纲',5,1600,'项目背景、三项要求、数字核对和反思')}</details>
   ${field(m,essayId,'我的正文',23,6000,'请在这里写正文，按自然段换行。')}
   ${mut('建议 2,000–2,500 字符。输入上限 6,000 字符，计数不含空白但含标点。')}
   ${one?'':`<div class="buttons">${btn('check','检查与交卷','primary')}${btn('saveWork','导出当前答卷')}</div>`}</section>
  </div>`
 }
 const renderOne=(o,m,one)=>[question,material,essay][o.a](o,m,one);
 const statusLine=(m,t=now())=>{
  const s=stage(m);if(s===2||s===4)return '';
  if(!m.strict)return '不限时 · '+(s===3?'单独写作':'可分次完成');
  const left=Math.max(0,minTime(m)-t),end=deadline(m);
  const msg=s===3?'到时自动收卷':left>0?'距可交卷 '+clock(left):s===0?'现在交卷，案例可用 '+clock(m.start+240*minute-t):'可交卷';
  return `<strong>剩余 ${clock(end-t)}</strong><span>${msg}</span>`
 };
 function run(n,x){
  const m=paper(n),s=stage(m);
  if(!m||s===2)return paperHome(n);
  if(s===4)return report(n);
  const i=stay(m,x?Number(x)-1:m.pos),o=pickItem(n,i);
  return `<div id="txRun" class="txBlock" data-pos="${i}">
  <div class="txSpread txIntro"><h1>${paperTitle(n)} · ${levels[o.a]}</h1><div class="buttons">${jump('paper',n,'试卷详情','minor')}${href(base,'全部试卷','minor')}${btn('saveWork','导出作答','flat')}</div></div>
  <header class="txLive"><div class="txClock" id="txClock" role="timer" aria-label="考试计时">${statusLine(m)}</div>
  <div class="buttons">${showCount(m)}${m.strict?btn('release','改为不限时','flat'):''}${btn('check','检查与交卷','primary')}</div></header>
  <div class="txDesk"><div class="txBodyCol">${renderOne(o,m,false)}</div>${sheetNav(n,m,i)}</div></div>`
 }


 function answer(m,k,t='我的作答'){
  return `<div class="txResponse"><b>${t}</b><p>${valid(m,k)?esc(typed(m,k)):'未作答'}</p></div>`
 }
 function mark(m,k,j,w,t,disabled=false,plain=false){
  const ok=chosen(m,k,j);
  return `<label class="txPoint ${ok?'marked':''}">${plain?'':`<input type="checkbox" data-check="${k}-${j}" ${ok?'checked':''} ${disabled||!valid(m,k)?'disabled':''}>`}<b>${w} 分</b><span>${esc(t)}</span></label>`
 }
 const ell=o=>`<p class="txReason"><b>解析</b>${esc(o.why)}</p>`;
 function explanation(o,m,small=false){
  const v=filled(m,o.i)?L(m.ans[o.i]):'未答';
  return `<div class="txRef"><div class="txSpread"><h3>${which(o.i)}　${tag(correct(o,m)?'正确':v==='未答'?'未答':'需复习',correct(o,m)?'':'blue')}</h3><span>所选 ${v}　答案 <b>${L(o.answer)}</b></span></div>
   <p class="txTask">${esc(o.prompt)}</p>${options(o,m,true)}${ell(o)}${learn(o.codes[0])}${refPdf(o)}
   ${small?`<div class="txSpread">${href(path(o),'单独练习与笔记','minor')}${heart(o.id)}</div>`:''}</div>`
 }
 function calculation(m,o,s,j){
  return `<div class="txBlock txCalculations">${s.v.map((x,k)=>{
   const id=caseId(o.i-75,j,k),v=typed(m,id),right=hit(v,x);
   return `<div class="txCalc"><div class="txSpread"><b>${esc(x[1])}（${x[2]}）</b>${tag((right?x[0]:0)+' / '+x[0]+' 分',right?'':'blue')}</div>
   <div class="txMarkResult">填写　${stringNum(v,x)}　　 答案　<b>${valueText(x)}</b></div>
   <p>${esc(x[5])}</p></div>`
  }).join('')}${valid(m,'calc'+o.i+j)?answer(m,'calc'+o.i+j,'我的计算过程'):''}</div>`
 }
 function pointSection(o,m,s,j){
  const k=caseId(o.i-75,j);
  return `<section class="txSect">${ask(s,j)}
  ${s.v?calculation(m,o,s,j):answer(m,k)+`<div class="txRubric">${s.b.map(([w,t],i)=>mark(m,k,i,w,t,m.cLock)).join('')}</div>`}
  ${learn(s.code)}</section>`
 }
 function ratio(o,m){const r=caseScore(o,m);return (r.possible?'数值 '+r.auto+' / '+r.possible+'　':'')+'自评 '+r.tally+' / '+(25-r.possible)}
 function caseReview(o,m,one=false){
  return `<section class="panel txActive"><div class="txSpread"><span class="txID">${which(o.i)}</span><strong id="txRatio${o.i}">${ratio(o,m)}</strong></div>
   <h2 class="txStem">${esc(o.head)}</h2><details class="txScene" ${one?'open':''}><summary>重新阅读材料</summary>${scene(o.c)}</details>
   ${o.c.s.map((s,j)=>pointSection(o,m,s,j)).join('')}${refPdf(o)}
   ${one?'':`<div class="buttons">${href(path(o),'单独练习与笔记','minor')}${heart(o.id)}</div>`}</section>`
 }
 function essayTips(e){
  return `<div class="txAdvice"><h3>构思示例</h3>${e.a.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`
 }
 function essayReview(o,m,one=false){
  const n=o.n,p=sheet(n),e=p.e;
  return `<section class="panel txActive">${essayHead(e)}
   ${valid(m,'outline')?`<details class="txScene"><summary>我的提纲</summary>${answer(m,'outline','不计入正文')}</details>`:''}
   ${answer(m,'essay','我的正文　'+writingLen(m)+' 字符')}
   ${e.p.map(([q,...points],i)=>`<div class="txSect"><h3>要求 ${i+1}　<small>15 分</small></h3><p class="txTask">${esc(q)}</p><div class="txRubric">${points.map((t,j)=>mark(m,essayId,3*i+j,5,t,m.eLock)).join('')}</div></div>`).join('')}
   <div class="txSect"><h3>全文检查　<small>30 分</small></h3><div class="txRubric">${p.rubric.slice(9).map((t,i)=>mark(m,essayId,9+i,5,t,m.eLock)).join('')}</div></div>
   ${essayTips(e)}${learn(e.code)}${refPdf(o)}
   <div class="buttons">${href(pmDesk.forRead(e.n),'相关范文与批注','btn')}${href('write','论文工坊','btn')}${one?'':href(path(o),'单独练习与笔记','minor')+heart(o.id)}</div></section>`
 }
 const pointsNow=(n,m,a,o)=>a===2?essayScore(n,m):o?caseScore(o,m).points:casesScore(n,m);
 function selfBar(n,m,a,one){
  const done=a===1?m.cLock:m.eLock;
  return `<div class="txLive txScorebar"><h2>${done?'已确认':a===2?'论文自评':'案例合计'}　<strong id="txScored">${pointsNow(n,m,a,one)} / ${one&&a===1?25:75}</strong></h2>${done?tag('评分已锁定'):btn('grade','确认自评','primary')}</div>`
 }
 const gradeNotes=a=>mut('对照要点，勾选自己作答中有明确证据的项目。一项达到即计该项分数，空白回答不能勾选。'+(a===1?'数字填空按给定单位和精度自动核对，计算草稿不计分。':'每条 5 分。')+' 这是练习参考量表，不代表正式考试评分。');
 function summary(n,m){
  const s=scores(n,m);
  const titles=[qScore(n,m)+' 道正确 · '+(75-count(n,m))+' 未答',m.cEnd?'数值题自动评分 · 文字自评':'尚未提交',m.eEnd?'正文 '+writingLen(m)+' 字符':'尚未提交'];
  return `<div class="txStats txScores">${s.map((v,i)=>`<div><span>${levels[i]}</span><b>${v==null?ended(m,[0,75,78][i])?'待自评':'—':v}<small> / 75</small></b><span>${titles[i]}</span>${v!=null?`<small>${v>=45?'已达练习参考线':'距参考线 '+(45-v)+' 分'}</small>`:''}</div>`).join('')}</div>`
 }
 function tally(n,m){
  const a=sheet(n).items.slice(0,75),r=pmChapters.map(k=>{
   const g=a.filter(o=>parseInt(o.codes[0])===k),b=g.filter(o=>!correct(o,m));
   if(!g.length)return '';
   return `<div class="txBreak"><div class="txSpread"><b>${k}　${esc(PM.titles[k])}</b><span>${g.length-b.length} / ${g.length}</span></div>${meter(g.length-b.length,g.length)}
   ${b.length?`<div class="buttons">${b.map(o=>href(path(o),which(o.i)+(filled(m,o.i)?'':'（未答）'),'minor')).join('')}</div>`:''}</div>`
  }).join('');
  return `<details class="panel txRules"><summary>单选分章正确数与失分题号</summary><div class="txStrips">${r}</div></details>`
 }
 function report(n,k){
  const m=paper(n),p=sheet(n);
  if(!m?.qEnd||m.strict&&!m.cEnd)return paperHome(n);
  const sub=k==='essay'&&m.eEnd?'essay':k==='cases'&&m.cEnd?'cases':['wrong','marks','all'].includes(k)?k:'wrong';
  const a=sub==='cases'?1:sub==='essay'?2:0,bank=p.items.slice(0,75),miss=bank.filter(o=>!correct(o,m)),mark=bank.filter(o=>flag(m,o.i));
  const score=stage(m)===4&&m.cLock&&m.eLock;
  const steps=[['wrong','失分 '+miss.length],['marks','标记 '+mark.length],['all','单选 75'],...(m.cEnd?[['cases',m.cLock?'案例 3':'案例自评']]:[]),...(m.eEnd?[['essay',m.eLock?'查看论文':'论文自评']]:[])];
  const list=sub==='all'?bank:sub==='marks'?mark:miss;
  return head(paperTitle(n)+' · 答卷复盘','report',n)+`<div class="txBlock" id="txReport" data-sub="${a}">
   <section class="panel txOverview"><div class="txSpread"><h2>${esc(p.name)}</h2><span>${dt(m.start)}　${mode(m)}</span></div>
   ${summary(n,m)}
   ${mut('单科分别核对，45 分为练习参考线。未答计 0 分。案例和论文自评仅供复盘。')}
   <div class="buttons">${stage(m)<4?href(routeTo(n),m.cEnd?'准备论文':'继续案例','btn primary'):''}${btn('saveWork','导出我的答卷')}${score?jump('print',n,'打印答卷','btn','mine'):''}${jump('paper',n,'试卷工具')}${jump('redo',0,'重练错题')}</div></section>
   ${tally(n,m)}
   <nav class="txNav" aria-label="复盘范围">${steps.map(([id,t])=>href(url('report',n,id),t,id===sub?'on':'',id===sub?'aria-current="page"':'')).join('')}</nav>
   ${a?selfBar(n,m,a)+gradeNotes(a)+(a===2?essayReview(p.items[78],m):p.items.slice(75,78).map(o=>caseReview(o,m)).join(''))+(!locked(m,a===2?78:75)?`<div class="buttons">${btn('grade','完成本次自评','primary')}</div>`:''):list.length?list.map(o=>`<details class="panel txExplain" ${list.length<4?'open':''}><summary><span>${pad(o.i+1)}</span><b>${esc(o.head)}</b>${tag(correct(o,m)?'正确':!filled(m,o.i)?'未答':'答错',correct(o,m)?'':'blue')}</summary>${explanation(o,m,true)}</details>`).join(''):`<div class="panel">${sub==='marks'?'本卷没有标记的单选题。':'本卷单选全部正确。'}</div>`}
  </div>`
 }
 function item(o,lane){
  const n=o.n,m=solo(o)||make(n),a=o.a,i=o.i,q=paper(n),stop=protectedItem(o),done=ended(m,i),final=locked(m,i),prev=sheet(n).items[i-1],next=sheet(n).items[i+1],bad=pending(o);
  const links=lane?queueHeader(lane,o):`<div class="buttons">${prev?href(path(prev),'上一题','btn'):''}${next?href(path(next),'下一题','btn'):''}${bad?href(path(bad),'另一道待巩固题','btn'):''}${q&&ended(q,i)&&!stop?jump('report',n,'查看原卷','btn',a===0?'all':a===1?'cases':'essay'):''}</div>`;
  const history=db.results[o.id];
  const redo=!!(history?.miss&&final);
  return head(paperTitle(n)+' · '+which(i)+'单练','item',n)+`<div id="txSingle" data-pos="${i}" class="txBlock txSingle">
   ${stop?`<div class="panel txOverview"><h2>这道题正在整卷作答中</h2>${mut('交卷后可在这里单独练习，已交的整卷答案不会被改动。')}<div class="buttons">${href(routeTo(n,q),'回到整卷','btn primary')}${href(base,'查看其他试卷','btn')}</div></div>`:
   `<div class="txSpread"><span class="txNote">${history?'练习 '+history.attempts+' 次 · '+(history.miss?'待巩固':'上次已通过'):'单题独立练习'}　·　不改变整卷得分</span>${done?btn('repeat',redo?'再次订正':'重新作答'):showCount(m)}</div>
   ${done?(a===0?`<section class="panel txActive">${explanation(o,m)}<div class="buttons">${heart(o.id)}${btn('repeat','再练一次')}</div></section>`:selfBar(n,m,a,o)+gradeNotes(a)+(a===1?caseReview(o,m,true):essayReview(o,m,true))):renderOne(o,m,true)}
   ${!done?`<div class="buttons">${btn('submitOne',a?'提交并自评':'提交核对','primary')}${a?btn('saveOne','导出作答'):''}</div>`:a&&!final?`<div class="buttons">${btn('grade','确认自评得分','primary')}${btn('saveOne','导出作答')}</div>`:a?btn('saveOne','导出作答'):''}
   ${links}${noteEditor(o.id,'记录本题的判断依据或失分原因…')}`}
  </div>`
 }


 const printIntro='高项原创训练 · 综合知识 75 分，案例分析 75 分，论文 75 分。三科分别核对。';
 const printTime='综合 120 至 150 分钟，案例使用连考 240 分钟的剩余时间，论文另用 120 分钟。';
 const essayRule='结合本人实际参与的项目逐项作答。项目信息应脱敏。练习建议正文 2,000–2,500 字符，正式要求以当次题面为准。';
 const countChars=m=>writingLen(m);
 const printTask=(t,i)=>`<h3>${i+1}．${esc(t)}</h3>`;
 function printed(n,type){
  const p=sheet(n),m=paper(n),isKey=type==='keys',mine=type==='mine',title=mine?'我的答卷':isKey?'题本与解析':'空白题本';
  if(m?.strict&&stage(m)<4||(isKey||mine)&&m&&stage(m)<4||mine&&!m)return paperHome(n);
  const cases=p.items.slice(75,78);
  return `<div class="txBlock" id="txPrint"><div class="txSpread txNoPrint">${jump('paper',n,'返回试卷')}<div class="buttons">${btn(mine?'saveWork':isKey?'saveKey':'saveBlank','下载 Markdown')}${btn('print','打印或存为 PDF','primary')}</div></div>
  <article class="panel txPrint"><h1>信息系统项目管理师　${paperTitle(n)} · ${title}</h1>
   <h2>${esc(p.name)}</h2><p>${printIntro}</p><p>${printTime}</p>
   ${mine?mut(dt(m.start)+' · '+mode(m)+' · 三科已确认得分 '+format(scores(n,m))):mut('姓名 __________________　　日期 __________________')}
   ${mine?'':printGrid(n,false)}
   <h2 class="txNextPage">一、综合知识</h2>${mut('每题只有一个最符合题意的选项。英语题为第 71 至 75 题。')}
   ${p.items.slice(0,75).map(o=>`<div class="txPrintedQ">${printTask(o.head,o.i)}${o.options.map((t,i)=>`<p>${L(i)}. ${esc(t)}</p>`).join('')}${mine?mut('所选　'+(filled(m,o.i)?L(m.ans[o.i]):'未答')+(flag(m,o.i)?'　已标记':'')):''}</div>`).join('')}
   ${cases.map((o,a)=>`<h2 class="txNextPage">二、案例分析　${a+1}．${esc(o.head)}</h2>${scene(o.c)}
    ${o.c.s.map((s,j)=>`<section class="txSect">${ask(s,j)}${s.v?s.v.map((x,k)=>del(esc(x[1])+'（'+x[0]+' 分）',(mine?esc(typed(m,caseId(a,j,k))||'未答'):'________')+' '+x[2])).join('')+(mine&&valid(m,'calc'+o.i+j)?answer(m,'calc'+o.i+j,'计算过程'):''):mine?answer(m,caseId(a,j)):'<div class="txBlank"></div>'}</section>`).join('')}`).join('')}
   <h2 class="txNextPage">三、论文</h2>
   ${essayHead(p.e)}${mine?(valid(m,'outline')?answer(m,'outline','提纲'):'')+answer(m,essayId,'正文　'+writingLen(m)+' 字符'):mut('请另附答题纸。')}
   ${isKey?`<h2 class="txNextPage">综合知识 · 参考答案</h2>${printGrid(n,true)}${p.items.slice(0,75).map(o=>`<div class="txPrintedQ"><h3>${o.i+1}．${L(o.answer)}　${esc(o.options[o.answer])}</h3><p>${esc(o.why)}</p>${pmUnit(ref(o.codes[0]),esc(pmItemName(ref(o.codes[0]))))}</div>`).join('')}
    ${cases.map((o,a)=>`<h2 class="txNextPage">案例 ${a+1}　${esc(o.head)} · 核分要点</h2>
    ${o.c.s.map((s,j)=>`<div class="txSect">${ask(s,j)}${s.v?s.v.map(x=>`<div class="txPrintedQ"><b>${esc(x[1])}　${valueText(x)} ${x[2]}　（${x[0]} 分）</b><p>${esc(x[5])}</p></div>`).join(''):s.b.map(([w,t],i)=>mark(null,'',i,w,t,true,true)).join('')}${pmUnit(ref(s.code),esc(pmItemName(ref(s.code))))}</div>`).join('')}`).join('')}
    <h2 class="txNextPage">论文 · 核分要点</h2>${essayTips(p.e)}<ol>${p.rubric.map(r=>`<li>${esc(r)}（5 分）</li>`).join('')}</ol><p>主观核分要点为本站练习建议，不能作为正式评分标准。</p>`:''}
   <footer>知序 · 第 4 版教程与 2023 版大纲 · 原创模拟　${sources()}</footer>
  </article></div>`
 }
 function printGrid(n,key){
  return `<div class="txCard75"><h3>${key?'答案速查':'答题卡'}</h3>${range(5).map(j=>`<div class="txBand">${range(15).map(i=>{const o=pickItem(n,j*15+i);return `<div><span>${o.i+1}</span><b>${key?L(o.answer):'　'}</b></div>`}).join('')}</div>`).join('')}</div>`
 }
 const safeMD=t=>String(t??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\\x60*_[\]#|])/g,'\\$1');
 const cite=(code,link)=>link('讲义 '+code,pmPath(ref(code)))+'　·　'+link('视频定位',lessonVideo(code))+'　·　'+link('关联课程',pmReel.unit(ref(code)));
 const printRef=(t,p)=>'['+t+']('+pmPublic+p+')';
 function markdown(n,type='blank',link=printRef,one=null){
  const m=one?solo(one):paper(n),p=sheet(n),e=p.e,mine=type==='mine',key=type==='keys';
  if(mine&&!m)return '';
  const a=['# 信息系统项目管理师 · '+paperTitle(n)+'　'+(one?which(one.i)+' · ':'')+(mine?'个人作答记录':key?'参考解析':'空白题本'),'',p.name+'　·　'+link('整卷训练',url('paper',n))+'　·　'+link('题库',base),'',printIntro+' '+printTime,'','依第 4 版教材及 2023 版大纲原创。情境为模拟，评分要点供自评使用。',''];
  if(mine)a.push(dt(m.start)+(one?'　单独练习':'　'+mode(m)+'　综合 / 案例 / 论文　'+format(scores(n,m))+'（— 表示尚未完成评分）'),'');
  const out=(...lines)=>a.push(...lines,'');
  const write=(k,t)=>{if(!mine)return;out('**'+t+'**','',...(typed(m,k)||'未作答').split(/\r?\n/).map(l=>'> '+safeMD(l)))};
  const bullet=(k,j)=>mine?(chosen(m,k,j)?'[x] ':'[ ] '):'';
  if(!one||!one.a){
   out('## 一、综合知识');
   if(!one&&!mine){
    out(key?'### 答案速查':'### 答题卡');
    for(const j of range(5)){
     const band=p.items.slice(j*15,j*15+15);
     out('| '+band.map(o=>o.i+1).join(' | ')+' |','|'+band.map(()=>':---:').join('|')+'|','| '+band.map(o=>key?L(o.answer):'　').join(' | ')+' |')
    }
   }
   for(const o of one?[one]:p.items.slice(0,75)){
    out('### '+(o.i+1)+'．'+safeMD(o.prompt));
    out(...o.options.map((v,i)=>'- '+L(i)+'. '+safeMD(v)));
    if(mine)out('所选　'+(filled(m,o.i)?L(m.ans[o.i]):'未答')+(flag(m,o.i)?'　·　已标记':''));
    if(key||mine&&m.qEnd&&(one||m.cEnd||!m.strict))out('**答案 '+L(o.answer)+'**　'+safeMD(o.why),'',cite(o.codes[0],link)+'　·　'+link('重练',path(o)))
   }
  }
  if(!one||one.a===1){
   out('## 二、案例分析');
   for(const o of one?[one]:p.items.slice(75,78)){
    const c=o.c,b=o.i-75;
    out('### 案例 '+(b+1)+'　'+safeMD(o.head)+'（25 分）');
    for(const t of c.m)out(safeMD(t));
    if(c.g.length){for(const [i,row]of c.g.entries()){a.push('| '+row.map(safeMD).join(' | ')+' |');if(!i)a.push('| '+row.map(()=>'---').join(' | ')+' |')}a.push('')}
    for(const [j,s]of c.s.entries()){
     out('#### 问题 '+(j+1)+'（'+us(s)+' 分）','',safeMD(s.q));
     const show=key||mine&&m.cEnd;
     if(s.v){
      for(const [z,x]of s.v.entries()){
       const id=caseId(b,j,z);
       out('- '+safeMD(x[1])+'（'+x[0]+' 分）　'+(mine?'填写 '+safeMD(typed(m,id)||'未答'):key?'':'________')+' '+x[2]+(show?'　**参考 '+valueText(x)+' '+x[2]+'**　'+safeMD(x[5]):''))
      }
      if(mine&&valid(m,'calc'+o.i+j))write('calc'+o.i+j,'计算过程')
     }else{
      const id=caseId(b,j);write(id,'我的作答');
      if(show)out(...s.b.map(([w,t],i)=>'- '+bullet(id,i)+w+' 分　'+safeMD(t)));
      if(!show&&!mine)out('作答　______________________________________________')
     }
     if(show)out(cite(s.code,link))
    }
    if(mine&&m.cEnd)out((m.cLock?'已确认　':'自评中　')+ratio(o,m))
   }
  }
  if(!one||one.a===2){
   out('## 三、论文','',e.t,'',essayRule);
   for(const [j,r]of e.p.entries())out((j+1)+'. '+safeMD(r[0]));
   if(mine){if(valid(m,'outline'))write('outline','提纲');write(essayId,'我的正文　'+countChars(m)+' 字符')}
   if(key||mine&&m.eEnd){
    out('### 构思示例','',e.a.map(v=>'- '+safeMD(v)).join('\n'));
    out('### 自评清单（15 项，每项 5 分）');
    for(const [j,t]of ['第一问','第二问','第三问','全文检查'].entries())out('#### '+t,'',...p.rubric.slice(3*j,j===3?15:3*j+3).map((s,i)=>'- '+bullet(essayId,3*j+i)+safeMD(s)));
    out(cite(e.code,link)+'　·　'+link('相关范文与批注',pmDesk.forRead(e.n)));
    if(mine)out((m.eLock?'已确认　':'自评中　')+essayScore(n,m)+' / 75')
   }
  }
  out('## 规则来源','',...refs.map(([t,u])=>'- ['+t+']('+u+')'));return a.join('\n')
 }
 function writeMD(n,type,one){
  const id='信息系统项目管理师-'+paperTitle(n)+(one?'-'+which(one.i):'')+'-'+({blank:'空白题本',keys:'参考解析',mine:'个人作答'})[type];
  const str=markdown(n,type,printRef,one);if(str)download(id+'.md',str,'text/markdown;charset=utf-8')
 }


 const daySlug=(n,d)=>'d'+n+'_'+d,scopeSlug=s=>'s'+pmDash(s),lanes=new Map();
 function dayQuestions(n,d){
  const ids=new Set(d.list.map(u=>u.code));
  const a=qList.filter(o=>o.i<70&&ids.has(o.codes[0]));
  const en=qList.filter(o=>o.i>=70);
  const l=Math.floor(30*(d.day-1)/n),r=Math.floor(30*d.day/n);
  return a.concat(en.slice(l,r))
 }
 function queue(k){
  if(lanes.has(k))return lanes.get(k);
  let r=null;
  const day=/^d(30|60)_(\d+)$/.exec(k||''),ch=/^c(\d+)$/.exec(k||''),s=/^s(\d+(?:-\d+)*)$/.exec(k||'');
  if(day&&num(day[2],+day[1])){
   const n=+day[1],i=+day[2],d=pmBuildDays(n)[i-1];
   r={title:n+' 天计划 · 第 '+i+' 天',list:dayQuestions(n,d),back:pmDayPath(n,i),label:'回到学习日',video:pmReel.daysPath(n,i),help:'本日学习项对应的原创单选。专业英语分散在整个计划中，练习时间另计。'}
  }
  if(ch&&num(ch[1],26)){
   const n=+ch[1];
   r={title:n+'　'+PM.titles[n],list:group(n),back:url('progress'),label:'按章回练',video:pmReel.mapPath(n),help:'本章题目来自六套模拟卷，单练结果与整卷原成绩分别保留。'}
  }
  if(s){
   const code=pmCode(s[1]),x=pmCut(code);
   if(x)r={title:'大纲 '+code+'　'+x.title,list:x.units.flatMap(c=>(byCode.get(c)||[]).filter(o=>!o.a)),back:'major/syllabus/'+x.chapter+'/'+pmDash(code),label:'回到考纲',video:pmReel.scope(code),help:'对照本条考纲的学习项练习，从解析回看对应视频。'}
  }
  if(r&&r.list.length){r.slug=k;lanes.set(k,r);return r}
 }
 const located=(lane,o)=>url('lane',lane.slug,o?.id);
 const cardLink=(g,title)=>{
  const {attempts,wrong}=stats(g.list);
  return href(located(g),`<span>${I('files',15)} ${title}　${g.list.length} 题</span><small>已练 ${attempts}${wrong?' · 待巩固 '+wrong:''}</small>`,'pmPair')
 };
 const daily=(n,d)=>cardLink(queue(daySlug(n,d.day)),'当日单选');
 const dailyMD=(n,d)=>'\n- 选做　[当日单选 '+dayQuestions(n,d).length+' 题]('+pmPublic+url('lane',daySlug(n,d.day))+')（六套模拟卷同题，准备限时模考时可留到交卷后）';
 const syllabus=x=>cardLink(queue(scopeSlug(x.scope)),'整卷对应题');
 function queueHeader(g,o){
  const s=stats(g.list),i=o?g.list.indexOf(o):-1;
  const next=g.list.find(v=>!db.results[v.id]&&!protectedItem(v)&&v!==o)||g.list.find(v=>db.results[v.id]?.miss&&!protectedItem(v)&&v!==o);
  const to=(v,title,css='btn')=>v?href(located(g,v),title,css):'';
  return `<section class="panel txOverview"><div class="txSpread"><h2>${esc(g.title)}</h2><span>${o?'第 '+(i+1)+' / '+g.list.length+' 题　·　':''}已练 ${s.attempts} / ${g.list.length}　待巩固 ${s.wrong}</span></div>${meter(s.attempts,g.list.length)}
   ${o?'':mut(g.help+' 练习使用原卷题目，计划限时模拟时可留到交卷后。')}
   <div class="buttons">${o?href(located(g),'全部题号','btn')+to(g.list[i-1],'组内上一题')+to(g.list[i+1],'组内下一题','btn primary'):to(next,db.results[next?.id]?'订正错题':'首道未练','btn primary')}
   ${href(g.back,g.label,'minor')}${href(g.video,'视频与讲义','minor')}</div></section>`
 }
 function laneView(k,id){
  const g=queue(k);
  if(!g)return progress();
  if(id)return item(lookup.get(id),g);
  return head('按组练习','progress')+`<div class="txBlock">${queueHeader(g)}<div class="panel txOverview"><div class="txParts">${g.list.map(o=>itemLink(o,g)).join('')}</div></div></div>`
 }


 function view(k,n,x){
  for(const m of Object.values(db.pmTests||{}))sync(m);
  if(!route(k,n,x))return home();
  switch(k){
   case 'lane':return laneView(n,x);
   case 'progress':return progress();
   case 'chapter':return progress(+n);
   case 'redo':return redo();
   case 'paper':return paperHome(+n);
   case 'run':return run(+n,x);
   case 'report':return report(+n,x);
   case 'item':return item(pickItem(+n,+x-1));
   case 'print':return printed(+n,x);
   default:return home()
  }
 }
 const fmtMode=m=>m.strict?'限时':'不限时';
 function checkDialog(n,m){
  let s=stage(m),answering=s===0?'综合知识':s===1?'案例分析':'论文';
  const tt=now(),timeLimit=minTime(m)-tt;
  const missing=[],invalid=[],flags=[];
  const candidates=sheet(n).items.filter(o=>openItem(m,o.i));
  const [filledSlots,totalSlots]=cTotals(n,m);
  for(const o of candidates){
   if(started(o,m)<total(o))missing.push(o);
   if(invalids(o,m).length)invalid.push(o);
   if(flag(m,o.i))flags.push(o)
  }
  const quick=(t,arr)=>arr.length?`<div class="txPick"><b>${t} ${arr.length}</b><div class="buttons">${arr.map(o=>goRun(n,o.i,o.a?which(o.i):pad(o.i+1),'minor')).join('')}</div></div>`:'';
  const label=s===0?'已答 '+count(n,m)+' / 75 题':s===1?'已填 '+filledSlots+' / '+totalSlots+' 个作答位':'正文已写 '+writingLen(m)+' 字符';
  const desc=s===0?'交卷后综合答案锁定，立即进入案例。'+(m.strict?'联考总时长 240 分钟，剩余时间用于案例。':''):s===1?'交卷后案例答案锁定。论文另行开始，成绩页可先自评案例。':'确认提交后正文锁定，可进行自评和复盘。';
  const early=s===3?'限时论文到时自动收卷。':'未到允许交卷时间。';
  return `<div class="txConfirm"><p><b>${answering}　${label}</b></p>${mut(desc)}${quick('未答全',missing)}${quick('数字格式需检查',invalid)}${quick('已标记',flags)}
   ${timeLimit>0?`<p>${early}距最早收卷还有 ${clock(timeLimit)}。可继续作答，或改为不限时自练。</p>`:mut('空白或无法识别的数字按 0 分处理，不会冒充已练习。')}
   <div class="buttons"><button class="btn" data-act="close">返回检查</button>${timeLimit<=0?btn('finish','确认交卷','primary','data-step="'+s+'"'):btn('release','改为不限时')}</div></div>`
 }
 function bind(){
  const root=$('#content'),[,k,v,x]=params,n=k==='lane'&&x?lookup.get(x)?.n||0:Number(v)||0;
  const p=sheet(n),active=$('#txRun'),one=$('#txSingle'),reportEl=$('#txReport');
  let m=paper(n),o=active?pickItem(n,+active.dataset.pos):one?pickItem(n,+one.dataset.pos):null;
  const sealed=one&&protectedItem(o);
  let w=one?solo(o)||make(n):m;
  const a=one?o.a:reportEl?+reportEl.dataset.sub:-1;
  const singleItem=one?o:null;
  const saveAll=()=>{
   if(one)(db.pmChecks??={})[o.id]=w;
   save();for(const el of $$('.txSaved',root))el.textContent=saveProblem?'保存失败，先导出':'保存在本机'
  };
  if(active&&o){m.pos=o.i;db.pmTxLast=n;saveAll()}
  const goto=(path,keep=false)=>{
   closeModal();history.replaceState(null,'',address(path));render(!keep)
  };
  const leave=()=>{
   const before=stage(m);if(!sync(m))return false;
   const after=stage(m);
   if(active||n&&k){goto(after===2?url('report',n,'cases'):after===4?url('report',n,'essay'):routeTo(n,m));toast(before===0&&after===1?'综合到时已收卷，进入案例':'到时已收卷，可查看作答和自评')}
   else render(false);return true
  };
  const popup=(t,text,ok,act='')=>{
   modal(t,`<div class="txConfirm">${text}${act?`<div class="buttons"><button class="btn" data-act="close">返回</button>${btn(act,ok,'primary')}</div>`:''}</div>`)
  };
  const refresh=()=>{
   if(!m?.strict)return;
   if(leave())return;
   const tm=$('#txClock');if(tm){
    const value=statusLine(m);
    if(value!==tm.innerHTML)tm.innerHTML=value;
    tm.classList.toggle('urgent',deadline(m)-now()<5*minute);
    const check=$('#dialog [data-check-step]');
    if(check&&minTime(m)<=now()&&!$('#dialog [data-tx="finish"]'))check.innerHTML=checkDialog(n,m)
   }
  };
  if(m?.strict&&deadline(m)&&!sealed&&!one){
   const timer=setInterval(refresh,600);document.addEventListener('visibilitychange',refresh);
   cleanups.push(()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)});
   refresh()
  }
  const redraw=wantsTop=>render(!!wantsTop);
  function selectChoice(j){
   if(!o||o.a||!w||w.qEnd||(!one&&stage(w)!==0)||sealed||leave())return;
   if(j<0)delete w.ans[o.i];else w.ans[o.i]=j;
   saveAll();
   for(const el of $$('[data-choice]',root)){const on=+el.dataset.choice===j;el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))}
   $('#txClear').disabled=j<0;$('#txPicked').textContent=j<0?'已清除选择':('已选 '+L(j));
   if(active){const old=$('.txRail',root);if(old)old.outerHTML=sheetNav(n,w,o.i)}
  }
  function key(e){
   if(!o||sealed||o.a||!w||w.qEnd||e.isComposing||e.shiftKey||e.metaKey||e.ctrlKey||e.altKey||$('#dialog').open||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
   const j='ABCD'.indexOf(e.key.toUpperCase());
   if(j>=0){e.preventDefault();selectChoice(j);return}
   if(active&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    const z=o.i+(e.key==='ArrowLeft'?-1:1);
    if(z>=0&&z<75&&!leave()){e.preventDefault();goto(url('run',n,z+1))}
   }
  }
  for(const input of $$('[data-tf]',root))input.oninput=()=>{
   if(!w||!o||sealed||ended(w,o.i)||leave())return;
   const id=input.dataset.tf;w.text[id]=input.value.slice(0,input.maxLength);
   const counter=$('[data-length="'+id+'"]',root);
   if(counter)counter.textContent=ps(typed(w,id))+' / '+input.maxLength;
   if(input.dataset.unit){
    const invalid=valid(w,id)&&numberValue(typed(w,id),input.dataset.unit)===null;
    input.setAttribute('aria-invalid',String(invalid));input.closest('.txNum').querySelector('.txInvalid').hidden=!invalid
   }
   if(active&&o.c)$('#txCase'+o.i).textContent='已填 '+started(o,w)+' / '+total(o);
   saveAll()
  };
  for(const input of $$('[data-check]',root))input.onchange=()=>{
   if(!w||!a||input.disabled||!ended(w,a===1?75:78)||locked(w,a===1?75:78))return;
   const id=input.dataset.check;
   if(input.checked)w.marks[id]=true;else delete w.marks[id];
   input.closest('.txPoint').classList.toggle('marked',input.checked);
   const sum=$('#txScored');
   if(sum)sum.textContent=pointsNow(n,w,a,singleItem)+' / '+(one&&a===1?25:75);
   if(a===1)for(const c of p.items.slice(75,78)){const el=$('#txRatio'+c.i);if(el)el.textContent=ratio(c,w)}
   saveAll()
  };
  function handle(ev){
   const c=ev.target.closest?.('[data-choice]');if(c){selectChoice(+c.dataset.choice);return}
   const b=ev.target.closest?.('[data-tx]');if(!b||!p||sealed)return;
   const action=b.dataset.tx;
   if(!one&&m?.strict&&leave())return;
   if(action==='practice'||action==='strict'){
    const strict=action==='strict';
    if(m&&stage(m)!==4)return;
    const tip=m?`<p>重做会替换本卷上一份完整答案，只保留成绩摘要。可先导出旧答卷，单练和笔记会保留。</p>${btn('saveWork','导出旧答卷')}`:'';
    const msg=strict?'综合知识 120 至 150 分钟，案例使用合计 240 分钟的剩余时间。切换页面或关闭浏览器不暂停。论文另计 120 分钟。':'自练可随时中断。每科提交后本次答案将锁定，论文须单独开始。';
    popup((strict?'限时模拟':'不限时自练')+' · '+paperTitle(n),mut(msg)+tip,strict?'开始计时':'开始作答',strict?'yesStrict':'yesPractice')
   }
   if(action==='yesPractice'||action==='yesStrict'){
    if(start(n,action==='yesStrict'))goto(url('run',n,1))
   }
   if(action==='beginEssay'&&stage(m)===2)popup('准备开始论文',mut(m.strict?'开始后连续计时 120 分钟，不能提前提交。到时自动收卷，离开页面也计时。':'请准备脱敏项目材料，提交前可以分次编辑。'),'开始作答','yesEssay');
   if(action==='yesEssay'&&fiction(n))goto(url('run',n,79));
   if(action==='release'&&m?.strict&&stage(m)<4)popup('改为不限时自练',mut('保留本次答案并取消这套试卷余下的时间限制。已交科目仍然锁定，本次不能恢复限时。'),'确认转换','yesRelease');
   if(action==='yesRelease'&&m?.strict&&stage(m)<4){m.strict=false;m.convert=true;saveAll();redraw(false)}
   if(action==='flag'&&active&&o){if(flag(m,o.i))delete m.flag[o.i];else m.flag[o.i]=true;saveAll();redraw(false)}
   if(action==='clear')selectChoice(-1);
   if(action==='check'&&active)modal('检查本阶段答卷','<div data-check-step="'+stage(m)+'">'+checkDialog(n,m)+'</div>');
   if(action==='finish'&&active){
    const s=+b.dataset.step;
    if(!closePart(m,s))return;
    saveAll();goto(s===0?url('run',n,76):url('report',n,s===1?'cases':'essay'))
   }
   if(action==='submitOne'&&one&&!ended(w,o.i)){
    if(!started(o,w)){toast('请先写下作答再核对。');return}
    if(invalids(o,w).length){toast('请检查数字格式，或清空不会的填空。');$('input[aria-invalid="true"]')?.focus();return}
    if(o.a&&started(o,w)<total(o))popup('还有未答项',mut('本题已有 '+started(o,w)+' / '+total(o)+' 个作答位填写。确认后不能修改，未填项不计分。'),'提交核对','yesOne');
    else finishSingle()
   }
   if(action==='yesOne'&&one&&started(o,w)&&!ended(w,o.i))finishSingle();
   if(action==='repeat'&&one&&ended(w,o.i)){
    if(o.a)popup('重新单练',mut('重练会替换这道题的单练答案。已记入的历史统计与整卷答案保留。')+btn('saveOne','导出本次练习'),'重新作答','yesRepeat');
    else resetOne()
   }
   if(action==='yesRepeat'&&one&&ended(w,o.i))resetOne();
   if(action==='grade'&&a>0&&!locked(w,a===1?75:78))popup('确认'+levels[a]+'自评',mut('本次 '+pointsNow(n,w,a,singleItem)+' / '+(one&&a===1?25:75)+' 分。未勾选和空白按 0 分。确认后本次评分锁定，作答过且未满分的题会加入错题本。'),'确认得分','yesGrade');
   if(action==='yesGrade'&&a>0&&grade(w,a,singleItem)){saveAll();redraw(true);toast('本次自评已保存')}
   if(action==='saveWork'&&m)writeMD(n,'mine');
   if(action==='saveOne'&&one&&w){saveAll();writeMD(n,'mine',o)}
   if(action==='saveBlank')writeMD(n,'blank');
   if(action==='saveKey'&&(!m||stage(m)===4))writeMD(n,'keys');
   if(action==='print'&&$('#txPrint'))window.print()
  }
  function finishSingle(){
   w[['qEnd','cEnd','eEnd'][o.a]]=Math.max(w.start,now());if(!o.a)grade(w,0,o);
   saveAll();redraw(true)
  }
  function resetOne(){
   (db.pmChecks??={})[o.id]=make(n);save();redraw(true)
  }
  document.addEventListener('keydown',key);
  document.addEventListener('click',handle);
  cleanups.push(()=>{document.removeEventListener('keydown',key);document.removeEventListener('click',handle)})
 }
 return {base,path,url,route,queue,syllabus,daily,dailyMD,dayQuestions,lookup,byCode,all,group,stats,hasMiss,include,forUnit,lessonVideo,promo,view,bind,make,start,fiction,closePart,sync,grade,stage,protectedItem,stay,minTime,deadline,numberValue,hit,parts,started,correct,scores,count,caseScore,essayScore,casesScore,clock,markdown,refs,recover}
})();
