'use strict';
/* 全章串讲。教材、逐页精读与考点辨析共享题目和复习记录。串讲另存位置、书签和笔记。 */
const pmJourney=(()=>{
 const J=journeyArt,{all,at,phase,captions}=J,base='major/deep',flat=all.flatMap(m=>m.scenes),book=n=>all[n-1],no=n=>J.name(n);
 const chapter=n=>base+'/'+n,unit=(u,k='u')=>chapter(u.chapter)+'/'+k+pmDash(u.code);
 const page=(p,slot)=>{const row=pmMargin.find(p,slot);return row?chapter(row.n)+'/p'+(row.i+1):base};
 const hand=n=>base+'/read/'+n,point=o=>chapter(o.n)+'/'+o.key,marks=base+'/marks',clip=(m,x)=>Math.max(0,Math.min(m.ticks-1,Number.isFinite(x)?Math.floor(x):0));
 const addressAt=(m,x)=>chapter(m.n)+'/t'+clip(m,x),s2t=x=>J.stamp(J.ms(x),'.').replace(/^00:/,'').replace(/\.\d+$/,'');
 const tm=x=>pmReel.asTime(x/12),num=n=>String(n).padStart(2,'0'),valid=n=>/^(?:[1-9]|1\d|2[0-6])$/.test(n),fullTitle=m=>no(m.n)+'　'+m.title;
 const totalSec=sum(all.map(m=>m.seconds)),voiceSec=sum(all.map(m=>sum(m.cues.map(([a,b])=>b-a))))/1000;
 const totalSubs=sum(all.map(m=>m.cues.length)),span=m=>m.n>24?'大纲补充':(()=>{const p=m.scenes.filter(o=>o.row?.p).map(o=>o.row.p);return '第 '+p[0]+'–'+p.at(-1)+' 页'})();
 const nowMode=()=>db.pmJMode==='practice'?'practice':db.pmJMode==='listen'?'listen':'full';
 const record=m=>db.pmJourney?.[m.n]||{},bookmarks=m=>record(m).notes||{},marked=o=>bookmarks(book(o.n))[o.key],pos=m=>clip(m,record(m).pos),latest=()=>book(db.pmJLast)||book(pmActive().chapter)||all[0];
 const active=m=>record(m).done?0:pos(m),goBack=m=>chapter(m.n)+(active(m)>0?'/resume':'');
 const options=[['full','连续播放'],['practice','答前暂停'],['listen','只听讲解']];
 const modeText={full:'依次播放教材、图解和辨析。可随时点“下一步”跳过读题时间。',practice:'图解和辨析的答案出现前会暂停，点击播放或提交选择即可继续。',listen:'只播有配音的字幕段，略过长停顿、静音图解与练习。时间仍按全章显示。'};
 const mdName=m=>num(m.n)+'-'+m.title,sourcePath=m=>encodeURI('../信息系统项目管理师/高项专题/全章串讲/视频/j'+m.n+'.mp4');
 const mediaName=(m,ext)=>'高项-全章串讲-'+mdName(m)+'.'+ext;
 const fromCard=o=>o.row?.p?pmMargin.path(o.row):pmPath(o.u),tag=o=>o.row?.p?'第 '+o.row.p+' 页':o.kind==='card'?'补充练习':captions[o.kind];
 const first=m=>m.scenes[0],cuePos=(m,i)=>clip(m,Math.round(m.cues[i][0]*12/1000));
 const partName=o=>o.kind==='card'?o.row.name:o.title;
 const indexText=o=>[no(o.n),book(o.n).title,captions[o.kind],o.title,o.u?.code,o.u?.scope,o.u?.caption,o.u?.parent,...(o.data||[]),o.row?.prompt,o.row?.clean,o.row?.reason,o.row&&pmEnglishLab.tags(o),o.test?.prompt,o.test?.ex,...(o.test?.options||[]),...(o.cc||[]).map(c=>c[2]),o.f&&!o.test?o.u.key:''].filter(Boolean).join(' ');
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/制订/g,'制定').replace(/[–—－−]/g,'-').replace(/[\s，。、;；·」『』「‘’“”《》【】:：!！?？]/gu,'');
 const terms=s=>s.trim().split(/\s+/).map(norm).filter(Boolean);
 function match(o,q){if(!q.length)return true;o.idxText??=norm(indexText(o));return q.every(w=>o.idxText.includes(w))}
 const sub=(m,x)=>{const t=J.ms(x);return m.cues.find(c=>c[0]<=t&&c[1]>t)};
 function resume(m,key){
  if(!key)return 0;
  if(key==='resume')return pos(m);
  if(/^t\d{1,7}$/.test(key))return clip(m,+key.slice(1));
  return m.byKey.get(key)?.start||0
 }
 function validRoute(k,x,y){
  if(k==='terms')return pmEnglishLab.validRoute(x,y);
  if(!k)return !x&&!y;
  if(k==='marks')return !x&&!y;
  if(k==='scope')return !x&&!y||valid(x)&&(!y||PM.exam.some(t=>t.chapter===+x&&pmDash(t.scope)===y));
  if(k==='read')return valid(x)&&(!y||book(+x).byKey.has(y));
  if(k==='page')return /^[1-9]\d{0,2}$/.test(x)&&+x<=730&&(!y||(/^[1-9]\d?$/.test(y)&&pmMargin.find(+x,+y)?.slot===+y));
  return !y&&valid(k)&&(!x||x==='resume'||book(+k).byKey.has(x)||(/^t\d{1,7}$/.test(x)&&+x.slice(1)<book(+k).ticks))
 }
 function recover(d,data){
  d.pmJourney={};d.pmJLast=valid(data.pmJLast)?+data.pmJLast:0;
  d.pmJMode=options.some(([k])=>k===data.pmJMode)?data.pmJMode:'full';
  d.pmJPace=pmSpeeds.includes(data.pmJPace)?data.pmJPace:1;d.pmJMute=data.pmJMute===true;
  for(const m of all){
   const old=data.pmJourney?.[m.n];if(!old||typeof old!=='object'||Array.isArray(old))continue;
   const v={};
   if(typeof old.done==='boolean')v.done=old.done;
   if(Number.isSafeInteger(old.pos))v.pos=clip(m,old.pos);
   if(Number.isSafeInteger(old.updated)&&old.updated>0)v.updated=old.updated;
   for(const o of m.scenes){
    const h=old.notes?.[o.key];
    if(!h||!Number.isSafeInteger(h.at)||h.at<o.start||h.at>=o.stop||typeof h.text!=='string'||h.text.length>4000)continue;
    v.notes??={};v.notes[o.key]={at:h.at,text:h.text,edited:Number.isSafeInteger(h.edited)?h.edited:0}
   }
   if(Object.keys(v).length)d.pmJourney[m.n]=v
  }
 }
 const selectEl=(id,label,arr,v)=>`<label class="select"><select id="${id}" aria-label="${label}">${arr.map(([val,s])=>`<option value="${esc(val)}" ${val===v?'selected':''}>${esc(s)}</option>`).join('')}</select>${I('chevron-down',14)}</label>`;
 const button=(id,t,c='btn small',etc='')=>`<button type="button" id="${id}" class="${c}" ${etc}>${t}</button>`;
 const act=(k,t,c='minor',etc='')=>`<button type="button" class="${c}" data-j-act="${k}" ${etc}>${t}</button>`;
 const crumbs=(s='')=>`<div class="row between pmBack">${crumb(base,'全章串讲')}<div class="buttons">${href('major','高项专题','minor')}${href('major/reel','视频课表','minor')}${href(marks,I('bookmark',15)+' 课堂笔记','minor')}${s}</div></div>`;
 const withLink=(o,label)=>href(point(o),label,'minor');
 const progress=m=>record(m).done?100:Math.min(99,Math.floor(pos(m)*100/m.ticks));
 const context=(o,x)=>o.kind==='card'?(o.row.p?'印刷页 '+o.row.p+'　·　PDF '+(o.row.p+15):'考纲补充')+'　·　'+J.heading(o,x):J.heading(o,x);
 const counter=m=>span(m)+'　·　'+m.units.length+' 项讲解　·　'+m.cards+' 组图解　·　'+tm(m.ticks);
 const playBtn=(m,cls='btn primary')=>href(goBack(m),I('play',16)+(active(m)>0?' 继续 '+s2t(active(m)):record(m).done?' 重新播放':' 从头开始'),cls);
 const access=(m,show=true)=>`<div class="buttons">${show?href(hand(m.n),I('book-open',15)+' 本章讲义','btn small'):''}${pmEnglishLab.chapterLink(m.n,'minor')}${act('md',I('download',15)+' 讲义 MD','minor')}${act('srt','字幕 SRT','minor')}${location.protocol==='file:'?`<a href="${sourcePath(m)}" download="${mediaName(m,'mp4')}" class="minor">视频 MP4</a>`:''}</div>`;
 const explain=o=>o.kind==='series'?(o.u.key||o.u.hook||o.u.caption):o.test?o.test.prompt:o.row?o.row.prompt:o.words?o.words.map(r=>r[1]).join(''):o.data[3];


 function badges(o){return [o.kind==='card'?o.row.p?'图解 · '+o.row.p+' 页':'补充图解':captions[o.kind],o.u?.code].filter(Boolean).join('　')}
 function banner(){
  const m=latest(),p=active(m),scene=at(m,p);
  return `<section class="panel jnCompact"><div>${I('route',17)} <b>全章串讲</b><span>${p?fullTitle(m)+'　·　'+partName(scene):'24 章教材与 2 节补充课，按页看讲解、做辨析'}</span></div><div class="buttons">${p?playBtn(m,'btn small primary'):''}${href(base+'/terms','专业英语精读','minor')}${href(base,'查课与讲义 '+I('chevron-right',15),'minor')}</div></section>`
 }
 function hero(m){
  const t=active(m),o=at(m,t),pre=first(m);
  return `<section class="panel jnFeature"><div class="jnStory">
   <span class="jnLabel">${I('route',16)} ${t?'上次学到':'本章情境'}　/　${fullTitle(m)}</span>
   <h2>${esc(m.theme)}</h2><p>${t?esc(tag(o)+' · '+partName(o)):esc(explain(pre))}</p>
   <div class="buttons">${playBtn(m)}${href(hand(m.n),'读本章讲义','btn')}${t?href(chapter(m.n),'从头看','minor'):''}</div>
   <small>${counter(m)}</small></div>
   ${href(goBack(m),J.svg(m,pre,Math.floor(pre.stop*.52),true),'jnPreview','aria-label="打开'+esc(m.title)+'串讲"')}</section>`
 }
 function classify(m){
  const t=active(m),v=progress(m);
  return `<div class="jnChapter">
   ${href(goBack(m),`<span class="jnOrder">${num(m.n)}</span><span class="jnTitle"><strong>${esc(m.title)}</strong><small>${esc(m.theme)}　·　${span(m)}</small></span><span class="jnCount">${m.units.length} 项讲解　${m.cards} 组图解</span><span class="jnDuration">${I(t?'circle-play':v===100?'circle-check':'play',15)} ${t?s2t(t)+' / ':''}${tm(m.ticks)}</span>`,'jnChapterGo')}
   ${href(hand(m.n),'讲义','minor')}
   <span class="jnDone" title="播放位置 ${v}%"><i style="width:${v}%"></i></span>
  </div>`
 }
 function deck(group=''){
  return pmAreas.filter(a=>!group||a[0]===group).map(([k,a,b,s])=>{
   const ms=all.slice(a-1,b);
   return `<section class="panel jnSet"><header class="row between"><h2>${s}</h2><small>${ms.length} 节　·　${pmReel.asTime(sum(ms.map(m=>m.seconds)))}</small></header>${ms.map(classify).join('')}</section>`
  }).join('')
 }
 const noteCards=()=>flat.filter(marked).sort((a,b)=>marked(b).edited-marked(a).edited);
 const learnMore=()=>`<details class="panel jnExplain"><summary>时长、配音与学习记录</summary>
  <p>这套串讲按第 4 版教材和 2023 版大纲编写。每章围绕一个公交案例，穿插视频课表中的教材微课、逐页图解和考点辨析，最后回到案例。与视频课表共用的片段不重复计入原有的 347 节。</p>
  <p>全程 ${pmReel.asTime(totalSec)}，其中配音字幕覆盖约 ${pmReel.asTime(voiceSec)}。开场、微课和多数辨析有普通话合成配音和中文字幕。图解、结课案例及少量讲解是静音板书，读音和公式请对照屏幕。选择“只听讲解”会跳过无声部分。</p>
  <p>进度、书签和笔记保存在当前浏览器，可到学习数据导出备份。点击提交辨析或自评精读练习才会更新原课记录。标记学完只影响串讲进度。网页按原课片段播放，离线版另附每章 MP4 和同名 SRT 字幕。</p></details>`;
 const groups=[['','全部模块'],...pmAreas.map(([k,a,b,s])=>[k,s])];
 function catalog(){
  const memory=state.jCatalog||{},q=memory.q||'',g=memory.g||'',m=latest();
  return heading('全章串讲','信息系统项目管理师　·　24 章教材与 2 节大纲补充　·　约 17 小时 56 分钟，含静音练习',
    `<div class="buttons">${href(marks,I('bookmark',15)+' 课堂笔记 '+noteCards().length,'btn')}${href(base+'/scope','考纲与串讲','btn')}${href('major/reel','视频课表','btn')}</div>`)+pmNav('deep')+pmMotionIntro()+
   `<div class="rvWrap jnWrap stack" id="jnCatalog">${hero(m)}${pmEnglishLab.banner()}
    <section class="panel jnFind">
     <div class="row between"><h2>查找一段课</h2><small>429 项讲解　·　791 组图解　·　429 道辨析　·　4,153 句字幕</small></div>
     <div class="jnBar"><label class="jnQuery">${I('search',17)}<input id="jnQ" type="search" maxlength="130" value="${esc(q)}" aria-label="按页码、小节、案例或关键词查课" placeholder="输入 332、PDF 347、10.7.2 或赶工"></label>
     ${selectEl('jnArea','教材模块',groups,g)}${selectEl('jnKind','内容类型',[['','所有内容'],...Object.entries(captions)],memory.kind||'')}</div>
     <div class="buttons jnFast">${['十大管理','八大绩效域','关键路径','挣值','内部收益率','only if'].map((s,i)=>act('example',s,'minor','data-term="'+s+'"')).join('')}${act('clear','清除条件','minor')}</div>
    </section>
    <div id="jnRows" class="stack">${resultsFor(q,g,memory.kind||'')}</div>${learnMore()}</div>`
 }
 function filtered(raw,g,kind){
  const [,lo,hi]=pmAreas.find(a=>a[0]===g)||['',1,26],q=terms(raw),term=raw.normalize('NFKC').trim();
  const matchPage=/^(pdf|第|p)?\s*(\d{1,3})\s*页?$/i.exec(term);
  const exactPage=matchPage?Number(matchPage[2])-(matchPage[1]?.toLowerCase()==='pdf'?15:0):0;
  const exactCode=/^\d+(?:[.-]\d+){1,2}$/.test(term)?pmCode(term):null;
  if(matchPage&&!(exactPage>=1&&exactPage<=730))return [];
  return flat.filter(o=>{
   if(o.n<lo||o.n>hi||kind&&o.kind!==kind)return false;
   if(matchPage){
    if(o.row)return o.row.p===exactPage;
    if(!o.u||!kind)return false;
    return pmMargin.list(o.u).some(r=>r.p===exactPage)
   }
   if(exactCode)return [o.u?.section,o.u?.code].includes(exactCode);
   return match(o,q)
  })
 }
 function mostRelevant(o,words){
  if(!words.length)return null;
  if(words.every(w=>norm(explain(o)).includes(w)))return null;
  const hit=o.cc?.find(c=>words.every(w=>norm(c[2]).includes(w)));
  if(hit)return [hit[2],addressAt(book(o.n),Math.max(o.start,Math.round(hit[0]*.012)))];
  return null
 }
 function searchItem(o,words){
  const m=book(o.n),best=mostRelevant(o,words);
  return href(best?.[1]||point(o),`<span class="jnTime">${s2t(o.start)}</span><span class="jnTitle"><small>${esc(m.title)}　/　${tag(o)}</small><b>${esc(partName(o))}</b><span>${esc(best?.[0]||explain(o))}</span></span>${I('chevron-right',16)}`,'jnHit')
 }
 function resultsFor(q,g,kind,N=60){
  if(!q.trim()&&!kind)return deck(g);
  const rows=filtered(q,g,kind),words=terms(q);
  return `<section class="panel jnSet"><header class="row between" role="status"><h2>${rows.length} 个片段</h2><small>按教材顺序排列</small></header>
   ${rows.slice(0,N).map(o=>searchItem(o,words)).join('')||'<p class="jnNo">没有匹配的课。教材页为 1–730，PDF 页为 16–745。也可以切换到“所有内容”或减少关键词。</p>'}
   ${rows.length>N?act('more','再显示 '+Math.min(60,rows.length-N)+' 个片段','btn jnMore'):''}</section>`
 }
 function bindCatalog(){
  const root=$('#jnCatalog'),q=$('#jnQ'),g=$('#jnArea'),kind=$('#jnKind'),box=$('#jnRows');
  let count=60;
  function show(more=false){
   if(!more)count=60;else count+=60;
   state.jCatalog={q:q.value,g:g.value,kind:kind.value};
   box.innerHTML=resultsFor(q.value,g.value,kind.value,count)
  }
  let composing=false;
  q.oncompositionstart=()=>{composing=true};q.oncompositionend=()=>{composing=false;show()};
  q.oninput=()=>{if(!composing)show()};
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){const a=$('.jnHit',box);if(a)a.click()}};
  g.onchange=kind.onchange=()=>show();
  root.onclick=e=>{
   const b=e.target.closest('[data-j-act]');if(!b)return;
   if(b.dataset.jAct==='more'){show(true);return}
   kind.value='';g.value='';q.value='';
   const s=b.dataset.term;
   if(s==='十大管理')g.value='process';
   else if(s==='八大绩效域')g.value='domain';
   else if(s)q.value=s;
   show();q.focus({preventScroll:true})
  }
 }


 function teaching(u){
  if(u.exercise)return [u.key,u.story,...pmQuestionList(u).map(([q,a],i)=>'第 '+(i+1)+' 问　'+q+'　'+a)];
  return [u.key,u.teach,...(u.detail||[]),u.example?'案例　'+u.example:'',u.trap?'易错点　'+u.trap:''].filter(Boolean)
 }
 const learnLinks=u=>{
  const h=pmCut(u.scope),a=[['教材详解',pmPath(u)],['微课原片',pmPath(u,true)]];
  if(h)a.push(['大纲 '+h.scope,'major/syllabus/'+u.chapter+'/'+pmDash(h.scope)]);
  if(h)a.push(['对应练习',outcomePath(u)]);
  for(const [title,path]of pmLabList(u))a.push(['推演 · '+title,path]);
  return a
 };
 const summaryChart=o=>{
  const n=o.row?.i+1,b=J.triples[n],pairs=J.barCases[n];
  if(b)return [0,2,4].map(i=>[b[i],b[i+1]]);
  if(pairs)return pairs.map(([s,v])=>[s,v+' 万元']);
  if(n===668)return [['10%','净现值 6 万元'],['约 13%','插值零点'],['14%','净现值 −2 万元']];
  if(n===691)return [['25%','净现值约 2.2854 万元'],['约 25.7854%','数值零点'],['26%','净现值约 −0.6101 万元']];
  return null
 };
 const choices=q=>q.options.map((s,i)=>'ABCD'[i]+'. '+s);
 function markdown(m,local=false){
  const link=(t,p)=>'['+t+']('+(local?'../../../web/index.html#pm/':pmPublic)+p+')';
  const jump=(o,t)=>link(t||s2t(o.start),point(o));
  let s='# '+fullTitle(m)+' · 全章串讲\n\n《信息系统项目管理师教程》第 4 版　·　2023 版考试大纲　·　原创讲义与情境练习\n\n';
  s+=counter(m)+'　·　'+m.units.length+' 道辨析　·　含静音板书、思考与作答\n\n';
  s+=link('播放本章',chapter(m.n))+'　·　'+link('在线串讲',base)+'　·　'+link('本章大纲','major/syllabus/'+m.n)+'\n\n';
  if(local)s+='[全章目录](README.md)　·　[本章视频](视频/j'+m.n+'.mp4)　·　[中文字幕](视频/j'+m.n+'.srt)\n\n';
  s+='## '+m.theme+'\n\n'+jump(first(m))+'　'+explain(first(m))+'\n\n';
  for(const o of m.scenes.slice(1)){
   if(o.kind==='series'){
    const u=o.u,t=teaching(u);
    s+='## '+o.title+'\n\n'+jump(o)+'　·　'+learnLinks(u).map(([s,p])=>link(s,p)).join('　·　')+'\n\n';
    if(u.lead)s+='**本节导读**　'+u.lead+'\n\n';
    s+='**'+t[0]+'**\n\n'+t.slice(1).join('\n\n')+'\n\n';
    if(u.theory)s+='**原理**　'+u.theory+'\n\n';
    if(u.targets)s+='**检查结果**\n\n'+u.targets.map(([a,b])=>'- '+a+'　'+b).join('\n')+'\n\n'
   }else if(o.kind==='clinic'){
    const q=o.test;
    s+='### 随堂辨析　'+jump(o)+'\n\n'+q.prompt+'\n\n'+choices(q).map(a=>'- '+a).join('\n')+'\n\n**答案 '+('ABCD'[q.key])+'**　'+q.ex+'\n\n'+link('独立作答与订正',pmClinic.path(q))+'\n\n'
   }else{
    const r=o.row,a=o.data,v=summaryChart(o);
    s+=(r?'### '+o.title:'## 案例解答　'+m.theme)+'\n\n'+jump(o)+(r?'　'+r.prompt:'')+'\n\n';
    s+='**三个提示**　'+a.slice(0,3).join('　·　')+'\n\n';
    if(v)s+=v.map(([k,v])=>'- '+k+'　'+v).join('\n')+'\n\n';
    s+=a[3]+'\n\n';
    if(r)s+='**参考作答**　'+r.clean+'\n\n**判断依据**　'+r.reason+'\n\n'+link(r.p?'回到教材第 '+r.p+' 页精读':'打开补充讲义',fromCard(o))+'\n\n'
   }
  }
  s+='## 复习建议\n\n合上讲义，用自己的话解释开头的情境。先说结论，再列出材料中的依据，最后说明实际行动、责任人和检查方式。\n\n';
  s+=link('本章讲义',hand(m.n))+'　·　'+link('本章视频课表',pmReel.chapter(m.n))+'　·　'+link('按大纲跟学','major/bridge')+'\n';
  return s
 }
 const inlineChart=o=>{
  const v=summaryChart(o);
  return `<div class="jnTrio">${o.data.slice(0,3).map((a,i)=>`<div><small>${num(i+1)}</small><b>${esc(a)}</b></div>`).join('')}</div>${v?`<div class="jnFormula">${v.map(([a,b])=>`<div><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join('')}</div>`:''}<p>${esc(o.data[3])}</p>`
 };
 const linksFor=u=>learnLinks(u).map(([title,path])=>href(path,esc(title),'minor')).join('');
 const beginLink=o=>href(point(o),I('play',14)+' '+s2t(o.start),'jnLink minor');
 function readItem(o){
  const head=`<div class="row between"><h3>${esc(o.kind==='clinic'?'辨析　'+o.u.code:o.kind==='end'?'回到案例 · '+o.title:o.title)}</h3>${beginLink(o)}</div>`;
  const row=o.row,q=o.test;
  let detail;
  if(o.kind==='intro')detail=`<p>${esc(explain(o))}</p>`;
  else if(row)detail=`<p>${esc(row.prompt)}</p><details class="jnAnswer"><summary>思路与参考答案</summary>${inlineChart(o)}<p><b>${esc(row.clean)}</b></p><p>${esc(row.reason)}</p>${href(fromCard(o),row.p?'逐页默写':'补充讲义','minor')}${pmEnglishLab.related(o)}</details>`;
  else if(q)detail=`<p>${esc(q.prompt)}</p>${choices(q).map(s=>`<div class="jnOption">${esc(s)}</div>`).join('')}<details class="jnAnswer"><summary>核对与解析</summary><p><b>${'ABCD'[q.key]}　${esc(q.options[q.key])}</b></p><p>${esc(q.ex)}</p>${href(pmClinic.path(q),'独立作答与订正','minor')}</details>`;
  else if(o.u){
   const a=teaching(o.u);
   detail=(o.u.lead?`<p>${esc(o.u.lead)}</p>`:'')+`<p><b>${esc(a[0])}</b></p>${a.slice(1).map(s=>`<p>${esc(s)}</p>`).join('')}${o.u.theory?`<p class="jnRule">${esc(o.u.theory)}</p>`:''}${(o.u.targets||[]).map(([k,v])=>`<p><strong>${esc(k)}</strong>　${esc(v)}</p>`).join('')}<div class="buttons">${linksFor(o.u)}</div>`
  }else detail=inlineChart(o);
  return `<article id="jnRead-${o.key}" class="jnChapterText jn${o.kind}">${head}${detail}</article>`
 }
 function handout(m,key){
  return crumbs()+heading(fullTitle(m)+' · 串讲讲义',counter(m),playBtn(m))+
   `<div class="rvWrap jnWrap stack" data-jn-read="${m.n}">
    <section class="panel jnOptions">
     <div class="buttons">${selectEl('jnReadJump','跳到本章片段',m.scenes.map(o=>[o.key,s2t(o.start)+'　'+(o.test?'辨析 '+o.u.code:o.title)]),key||'intro')}
     ${button('jnReadAll','展开解答')}${button('jnPrint',I('printer',15)+' 打印')}</div>${access(m,false)}</section>
    <section class="panel jnPaper">${m.scenes.map(readItem).join('')}</section>
    <div class="row between">${m.n>1?href(hand(m.n-1),'上一章','minor'):''}${href(chapter(m.n),'从头播放','minor')}${m.n<26?href(hand(m.n+1),'下一章','minor'):''}</div></div>`
 }
 function exportFile(m,kind){
  if(kind==='srt')download(mediaName(m,'srt'),J.srt(m),'application/x-subrip;charset=utf-8');
  if(kind==='md')download(mediaName(m,'md'),markdown(m));
 }
 function bindHand(m,key){
  const root=$('[data-jn-read]'),jump=$('#jnReadJump'),show=$('#jnReadAll'),answers=$$('.jnAnswer',root);
  const reveal=v=>{for(const h of answers)h.open=v;show.textContent=v?'收起解答':'展开解答'};
  const visit=v=>$('#jnRead-'+v)?.scrollIntoView({block:'start'});
  jump.onchange=()=>visit(jump.value);show.onclick=()=>reveal(!answers.every(el=>el.open));
  root.onclick=e=>{const b=e.target.closest('[data-j-act]');if(b)exportFile(m,b.dataset.jAct)};
  let before;
  const expand=()=>{if(!before)before=answers.map(el=>el.open);reveal(true)};
  const restore=()=>{if(!before)return;answers.forEach((el,i)=>el.open=before[i]);before=null;show.textContent=answers.every(el=>el.open)?'收起解答':'展开解答'};
  window.addEventListener('beforeprint',expand);window.addEventListener('afterprint',restore);
  $('#jnPrint').onclick=()=>{expand();window.print()};
  cleanups.push(()=>{window.removeEventListener('beforeprint',expand);window.removeEventListener('afterprint',restore)});
  if(key&&key!=='intro')visit(key)
 }
 function notesMD(){
  const a=noteCards();
  return '# 全章串讲 · 课堂笔记\n\n'+a.map(o=>{
   const h=marked(o),m=book(o.n);
   const txt=h.text.trim().replace(/[\\<>[\]*_#|]/g,'\\$&').replaceAll('\n','\n> ');
   return '## '+fullTitle(m)+'　'+partName(o)+'\n\n[回到 '+s2t(h.at)+']('+pmPublic+addressAt(m,h.at)+')　·　[讲义]('+pmPublic+hand(m.n)+'/'+o.key+')\n\n'+(txt?'> '+txt:'仅作标记')
  }).join('\n\n')+'\n'
 }
 function notesView(){
  const rows=noteCards();
  return `<div class="row between pmBack">${crumb(base,'全章串讲')}${href('major/reel/marks','视频课表笔记','minor')}</div>`+
   heading('串讲课堂笔记',rows.length+' 条标记　·　每个片段可记一条，点击时间回到当时的画面',rows.length?button('jnExportNotes',I('download',15)+' 导出笔记','btn'):'')+
   `<div class="rvWrap jnWrap stack" id="jnMarks">${rows.map(o=>{
    const m=book(o.n),v=marked(o);
    return `<section class="panel jnEntry"><div class="row between"><small>${fullTitle(m)}　·　${tag(o)}</small>${href(addressAt(m,v.at),I('play',15)+' '+s2t(v.at),'btn small')}</div><h2>${esc(partName(o))}</h2><p>${esc(v.text||'仅作标记')}</p><div class="buttons">${href(hand(m.n)+'/'+o.key,'查看讲义','minor')}${href(addressAt(m,v.at),'回到课堂编辑','minor')}</div></section>`
   }).join('')||`<section class="panel"><h2>还没有课堂笔记</h2><p>打开一段课，点“记笔记”即可保留画面位置和自己的思路。</p>${playBtn(latest())}</section>`}</div>`
 }


 const pastLink=(o,label)=>href(hand(o.n)+'/'+o.key,label,'minor');
 const paceOptions=pmSpeeds.map(k=>[k,k+'×']);
 function chapters(m){
  const ns=[m.n-1,m.n+1].map(book).filter(Boolean);
  return `<section class="panel jnFurther"><div class="row between"><h3>相邻课程</h3>${href(base,'返回课表','minor')}</div>
   ${ns.map(q=>href(goBack(q),`<span>${num(q.n)}　${q.title}</span>${I('chevron-right',15)}`,'pmPair')).join('')}</section>`
 }
 function directory(m,o,raw='',k=''){
  const q=terms(raw),rows=m.scenes.filter(s=>(!k||s.kind===k)&&match(s,q));
  return rows.map(s=>`<button type="button" data-idx="${s.idx}" class="jnStep jnStep-${s.kind}" ${s===o?'aria-current="step"':''}><span class="jnTime">${s2t(s.start)}</span><span><small>${esc(tag(s))}${marked(s)?'　已标记':''}</small><b>${esc(partName(s))}</b></span></button>`).join('')||'<p class="jnNo">没有匹配片段，请清除筛选条件。</p>'
 }
 function side(m,o){
  return `<aside class="stack jnSide"><section class="panel jnList">
    <div class="row between"><h2>本章目录</h2>${act('locate',I('crosshair',15)+' 当前')}</div>
    <label class="jnQuery">${I('search',15)}<input id="jnWithin" type="search" aria-label="在本章中查找" maxlength="110" placeholder="页码、编号或关键词"></label>
    <div class="jnSwitch" id="jnKinds">${[['','全部'],['series','讲解'],['card','图解'],['clinic','辨析']].map(([v,s])=>`<button type="button" data-kind="${v}" aria-pressed="${v===''?'true':'false'}">${s}</button>`).join('')}</div>
    <div class="jnScroll" id="jnDir">${directory(m,o)}</div>
   </section>${chapters(m)}</aside>`
 }
 function board(o,x,picks={},grades={}){
  const m=book(o.n),p=phase(o,x),info=`<div class="row between"><span class="jnLabel">${esc(context(o,x))}</span>${pastLink(o,'打开讲义 '+I('chevron-right',14))}</div>`;
  if(o.kind==='intro')return info+`<h2>${esc(o.title)}</h2><p>${esc(explain(o))}</p><div class="buttons">${act('next','进入第一项讲解 '+I('chevron-right',14))}${href(hand(m.n),'按页阅读','minor')}</div>`;
  if(o.kind==='series'){
   const u=o.u;
   return info+`<h2>${esc(u.code+'　'+u.caption)}</h2><p>${esc(u.key)}</p><div class="buttons">${linksFor(u)}${act('next','做逐页练习 '+I('chevron-right',14))}</div>`
  }
  if(o.kind==='end')return info+`<h2>${esc(m.theme)}</h2>${inlineChart(o)}<div class="buttons">${act('start','回到开头')}${href('major/syllabus/'+m.n,'核对大纲','minor')}${m.n<26?href(chapter(m.n+1),'下一章 '+I('chevron-right',15),'btn small'):href(base,'返回全部课程','btn small')}</div>`;
  if(o.row){
   const r=o.row,score=grades[o.key],raw=r.p?db.drafts[r.id]??score?.raw??'':'';
   const assess=r.p?score?`<p role="status">${score.pass?'已自评通过':'已加入错题本'}　·　下次复习 ${esc(db.reviews[r.id]?.next)}　${act('retry','再练一次')}</p>`:`<div class="buttons jnJudge">${act('fail','还需练习','btn small')}${act('pass','自评通过','btn small primary')}<small>同步到逐页精读和错题本</small></div>`:'';
   return info+`<h2>${esc(r.name)}</h2><p>${esc(r.prompt)}</p>${r.p?`<label class="jnDraft">我的作答<textarea id="jnWriting" aria-label="我的作答" rows="2" maxlength="4000" data-store="drafts" data-id="${r.id}" placeholder="可口述或写下步骤。输入时暂停，草稿与精读页共享。" ${score?'readonly':''}>${esc(raw)}</textarea></label>`:''}
   ${p>=1?inlineChart(o):''}${p===2?`<div class="jnReply"><b>${esc(r.clean)}</b><p>${esc(r.reason)}</p>${assess}</div>`:''}
   <div class="buttons">${!p?act('hint','看图解','btn small'):''}${p!==2?act('solve','核对答案','btn small'):act('next','下一个片段 '+I('chevron-right',15),'btn small')}${href(fromCard(o),r.p?'打开精读练习':'补充讲义','minor')}${pmUnit(o.u,'教材详解','minor')}${pmEnglishLab.related(o)}</div>`
  }
  const q=o.test,result=picks[o.key],answered=Number.isInteger(result);
  return info+`<h2>${esc(q.prompt)}</h2><div class="jnChoices">${q.options.map((s,i)=>`<button type="button" data-j-choice="${i}" ${p||answered?'disabled':''} class="${p&&q.key===i?'jnRight':p&&result===i?'jnWrong':''}"><span>${'ABC'[i]}</span>${esc(s)}${p&&i===q.key?I('check',16):p&&i===result?I('x',16):''}</button>`).join('')}</div>
  ${p?`<div class="jnReply" role="status"><b>${answered?(result===q.key?'答对了':'已加入错题本')+'　·　':''}答案 ${'ABC'[q.key]}</b><p>${esc(q.ex)}</p></div>`:'<p class="jnHelp">点选即提交，结果同步到考点辨析和错题本。直接看答案不计成绩。</p>'}
  <div class="buttons">${p||answered?act('retry','重新作答','btn small'):act('solve','只看解析','btn small')}${href(pmClinic.path(q),'原题与复习','minor')}${pmUnit(o.u,'教材详解','minor')}</div>`
 }
 function titleCard(m,o){
  return `<div><span class="jnLabel">${no(m.n)}　/　${esc(tag(o))}　·　${o.idx+1} / ${m.scenes.length}</span><h2>${esc(partName(o))}</h2></div>`
 }
 const reminder=o=>o.kind==='card'?'静音图解　·　先尝试作答，再看讲解':o.kind==='end'?'静音板书　·　回顾公交案例':!o.cc.length?'静音辨析　·　请看板书':o.kind==='clinic'?'先选答案，再听讲评':'普通话讲解　·　中文字幕';
 function srtBlock(o,x){
  if(o.test&&o.cc?.length&&x<o.reveal)return '<p>请先作答。进入解析后可逐句复听讲评。</p>';
  const lines=o.cc||[],t=J.ms(x);
  return lines.length?lines.map(([a,b,s])=>`<button type="button" data-j-line="${Math.max(o.start,Math.round(a*.012))}" ${a<=t&&t<b?'aria-current="true"':''}><time>${s2t(a*.012)}</time>${esc(s)}</button>`).join(''):'<p>此段为静音板书。下方有文字讲义与练习。</p>'
 }
 function watch(m,x){
  const o=at(m,x),done=record(m).done,mode=nowMode(),left=marked(o),pos=s2t(x);
  return crumbs()+heading(fullTitle(m),counter(m),button('jnFinish',done?I('check',15)+' 已学完':'标记学完','btn','aria-pressed="'+!!done+'"'))+
   `<div class="rvWrap jnWrap stack" id="jnWatch" data-n="${m.n}">
    <div class="jnRoom"><div class="stack jnFront"><section class="jnPlayer panel" id="jnPlayer">
     <div class="jnLead"><div id="jnHeadline">${titleCard(m,o)}</div>${act('bookmark',I(left?'bookmark-check':'bookmark',16)+(left?' 已标记':' 记笔记'),'minor','aria-pressed="'+!!left+'"')}</div>
     <div id="jnMediaBox">
     <div id="jnScreen" class="jnScreen" tabindex="0" role="group" aria-label="课件画面，按空格切换播放，按左右键前后跳转 5 秒">
      <div id="jnArt">${o.f?'':J.svg(m,o,x)}</div><video id="jnVideo" preload="metadata" playsinline webkit-playsinline disablepictureinpicture aria-label="课程视频，内嵌中文字幕" hidden></video>
      <div id="jnLoading" ${!o.f?'hidden':''}>正在载入课件…</div>
      <button type="button" id="jnCurtain" aria-label="播放"><span>${I('play',24)}</span></button>
     </div>
     <div class="jnBarPlay">
      <input id="jnScrub" type="range" aria-label="全章播放位置" aria-valuetext="${pos}" min="0" max="${m.ticks-1}" value="${Math.floor(x)}" step="1">
      <div class="jnMediaTools">
       <div>${act('prev',I('chevron-left',18),'iconBtn','title="上个片段" aria-label="上个片段"')}${button('jnPlay',I('play',18),'iconBtn','title="播放" aria-label="播放"')}${act('next',I('chevron-right',18),'iconBtn','title="下个片段" aria-label="下个片段"')}<span class="jnTime"><span id="jnClock">${pos}</span> / ${tm(m.ticks)}</span></div>
       <div>${button('jnMute',db.pmJMute?'开声音':'静音','minor','aria-pressed="'+!!db.pmJMute+'"')}${selectEl('jnSpeed','播放速度',paceOptions,db.pmJPace||1)}${act('full',I('maximize',17),'iconBtn','aria-label="切换全屏" title="切换全屏"')}</div>
      </div>
      <div class="jnBarStep"><span id="jnHint">${reminder(o)}</span>${act('step','下一步 '+I('chevron-right',15),'minor')}</div>
     </div></div>
     <div class="jnViewTools"><div class="buttons">${selectEl('jnMode','播放模式',options,mode)}${act('replay',I('rotate-ccw',15)+' 重播本段')}${act('minus','−5 秒')}${act('plus','＋5 秒')}</div><small id="jnLocal" role="status"></small></div>
     <p class="jnHelp" id="jnGuide">${modeText[mode]}</p><div id="jnNotice" role="status" hidden></div>
     <details class="jnTranscript" id="jnTranscript"><summary>本段字幕 · 点击时间复听</summary><div id="jnLines">${srtBlock(o,x)}</div></details>
     <div id="jnMemo" hidden></div>
    </section>
    <section id="jnBoard" class="panel jnBoard">${board(o,x)}</section>
    <section class="panel jnGet"><h2>课后资料</h2>${access(m)}<p>每章均可单独复习。Markdown 收录讲义、逐页图解、题目与答案。SRT 对应全章时钟。离线包另附可按章节跳转的完整 MP4。</p>
    <div class="buttons">${href(pmChapter(m.n),'教材课程','minor')}${href(pmReel.chapter(m.n),'本章视频课表','minor')}${href('major/syllabus/'+m.n,'对应大纲','minor')}</div></section></div>
    ${side(m,o)}
    </div>${learnMore()}</div>`
 }


 function bindRoom(m,begin){
  const root=$('#jnWatch'),vid=$('#jnVideo'),art=$('#jnArt'),screen=$('#jnScreen'),wait=$('#jnLoading'),bar=$('#jnScrub'),screenBtn=$('#jnCurtain'),playBtn=$('#jnPlay'),notice=$('#jnNotice');
  const mode=$('#jnMode'),pace=$('#jnSpeed'),kindBox=$('#jnKinds'),within=$('#jnWithin'),list=$('#jnDir'),panel=$('#jnBoard'),memo=$('#jnMemo');
  const chapterData=()=>db.pmJourney[m.n]??={},answers={},grades={};
  const follows=m.cues.map(([a,b])=>[Math.round(a*.012),Math.ceil(b*.012)]);
  let x=clip(m,begin),o=at(m,x),activeFile='',running=false,ready=false,disposed=false,invalid=false,t0=0,initial=x;
  let saved=x,dirty=false,kind='',phaseWas=phase(o,x),lastDraw=-1,waitingAt=null,raf=0,pending=x,generation=0,seeking=false,autofocus=true,lastCaption=-1,slideWas=null;
  const alive=()=>!disposed&&root.isConnected,active=()=>alive()&&running;
  const say=s=>{notice.hidden=!s;notice.textContent=s||''};
  const speed=()=>db.pmJPace||1;
  const sourceTime=t=>Math.max(0,(o.a+t-o.start)/12);
  function log(force=false){
   if(!dirty||!force&&Math.abs(saved-x)<48)return;
   const d=chapterData();
   d.pos=x;d.updated=Date.now();db.pmJLast=m.n;saved=x;dirty=false;save()
  }
  const bound=(p,v)=>Math.min(p.stop-1,Math.max(p.start,v));
  function chooseDone(v){
   chapterData().done=v;db.pmJLast=m.n;save();
   $('#jnFinish').innerHTML=v?I('check',15)+' 已学完':'标记学完';
   $('#jnFinish').setAttribute('aria-pressed',String(v))
  }
  function showActive(center){
   const old=$('[aria-current]',list),now=$('[data-idx="'+o.idx+'"]',list);
   if(old!==now){old?.removeAttribute('aria-current');now?.setAttribute('aria-current','step')}
   if(!now||!center)return;
   const top=now.offsetTop,hi=top+now.offsetHeight;
   if(top<list.scrollTop||hi>list.scrollTop+list.clientHeight)list.scrollTop=Math.max(0,top-list.clientHeight*.32)
  }
  function refreshList(center=false){
   list.innerHTML=directory(m,o,within.value,kind);
   for(const el of $$('[data-kind]',kindBox))el.setAttribute('aria-pressed',String(el.dataset.kind===kind));
   showActive(center)
  }
  const setIcons=()=>{
   const txt=running?'暂停':'播放',ic=running?'pause':'play';
   screenBtn.setAttribute('aria-label',txt);screenBtn.innerHTML='<span>'+I(ic,24)+'</span>';
   playBtn.setAttribute('aria-label',txt);playBtn.title=txt;playBtn.innerHTML=I(ic,18);
   screen.classList.toggle('jnPlaying',running);
  };
  function refreshGrade(){panel.innerHTML=board(o,x,answers,grades)}
  function clock(){
   bar.value=String(x);bar.setAttribute('aria-valuetext',s2t(x));
   $('#jnClock').textContent=s2t(x);bar.style.setProperty('--fill',x/(m.ticks-1)*100+'%');
   $('#jnLocal').textContent=waitingAt!==null?'已在答案前暂停':s2t(x-o.start)+' / '+tm(o.len)+'　本段';
   const next=phase(o,x);
   if(phaseWas!==next){
    phaseWas=next;
    if(o.test){$('#jnLines').innerHTML=srtBlock(o,x);lastCaption=-1}
    refreshGrade()
   }
   const line=o.cc?.findIndex(([a,b])=>a<=J.ms(x)&&J.ms(x)<b)??-1;
   if(lastCaption!==line){
    lastCaption=line;
    const old=$('#jnLines [aria-current]');old?.removeAttribute('aria-current');
    $$('#jnLines button')[line]?.setAttribute('aria-current','true')
   }
   if(slideWas!==next){
    slideWas=next;
    $('#jnHint').textContent=o.row?'静音图解　·　'+J.heading(o,x):o.test&&next?(o.cc.length?'讲师解析':'静音板书'):reminder(o);
    $('[data-j-act="step"]',root).innerHTML=(o.reveal&&x<o.reveal?(o.solve?'看图解':'看答案'):o.solve&&x<o.solve?'看答案':o.kind==='end'?'回到开头':'下一步')+I('chevron-right',15)
   }
  }
  function draw(){
   if(!o.f){
    const v=J.tick(o,x);
    if(v!==lastDraw){
     const still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
     art.innerHTML=J.svg(m,o,x,still);lastDraw=v
    }
   }
   clock();log()
  }
  function marker(){
   const b=$('[data-j-act="bookmark"]',root),has=!!marked(o);
   b.innerHTML=I(has?'bookmark-check':'bookmark',16)+(has?' 已标记':' 记笔记');
   b.setAttribute('aria-pressed',String(has))
  }
  function newScene(){
   lastDraw=-1;phaseWas=phase(o,x);slideWas=null;lastCaption=-1;
   memo.hidden=true;memo.innerHTML='';
   $('#jnHeadline').innerHTML=titleCard(m,o);
   $('#jnLines').innerHTML=srtBlock(o,x);
   $('#jnTranscript').open=false;
   refreshGrade();marker();showActive(autofocus);
   art.hidden=!!o.f;wait.hidden=!o.f;vid.hidden=true;
   if(o.f)art.innerHTML='';
   say('')
  }
  const stopClock=()=>{if(raf)cancelAnimationFrame(raf);raf=0};
  function pause(){
   running=false;stopClock();
   if(!vid.paused)vid.pause();
   if(alive()){setIcons();log(true)}
  }
  function sample(next){
   if(!alive()||!running)return;
   let t=Math.max(o.start,Math.floor(next+1e-7));
   if(mode.value==='practice'&&o.reveal&&x<o.reveal&&t>=o.reveal-(o.f?2:0)&&!Number.isInteger(answers[o.key])){
    waitingAt=o.reveal;
    pause();x=o.reveal-1;dirty=true;
    if(o.f)moveMedia(false);
    draw();log(true);say(o.test?'先选一个答案，或继续播放看解析。':'请先口述或写下答案，再播放图解。');
    return
   }
   if(mode.value==='listen'){
    const cut=follows.find(([,b])=>b>t-1);
    if(!cut){finish();return}
    if(cut[0]>t+5||t>=o.stop&&cut[0]>=o.stop){goTo(Math.max(t,cut[0]),true);return}
   }
   if(t>=o.stop){advance(true);return}
   if(t!==x){x=t;dirty=true;draw()}
  }
  function frame(){
   if(!active())return;
   if(o.file){
    if(ready&&!seeking&&!vid.seeking&&!vid.paused&&!vid.ended)sample(o.start+vid.currentTime*12-o.a)
   }else sample(initial+(performance.now()-t0)*.012*speed())
  }
  function tickClock(){
   stopClock();if(!active())return;frame();
   if(active()&&!raf)raf=requestAnimationFrame(tickClock)
  }
  function finish(){
   pause();
   if(mode.value!=='listen'){
    x=m.ticks-1;
    if(o!==m.scenes.at(-1)){o=at(m,x);newScene()}
    draw();chooseDone(true)
   }
   dirty=true;log(true);
   say(mode.value==='listen'?'本章配音已听完。切回连续播放可看案例解答。':'已到本章结尾，可以再试一遍开场案例，或进入下一章。')
  }
  function advance(on){
   const next=m.scenes[o.idx+1];
   if(!next){if(on)finish();else goTo(m.ticks-1,false);return}
   goTo(next.start,on)
  }
  function loadFailed(){
   if(!alive()||!o.file)return;
   pause();ready=false;invalid=true;wait.hidden=!o.f;
   wait.textContent='未能加载媒体';
   say('媒体未能载入，点播放可重试。讲义、图解和下一段仍可使用。')
  }
  function retryPlayback(err,token){
   if(!alive()||token!==generation||!running||err?.name==='AbortError')return;
   pause();
   say('浏览器暂停了自动播放。请点播放继续，或使用下方的本章讲义。')
  }
  function startMedia(){
   if(!active())return;
   const token=generation;
   try{const p=vid.play();p?.catch?.(e=>retryPlayback(e,token))}catch(e){retryPlayback(e,token)}
  }
  function displayReady(){
   if(!alive()||!o.file||!ready)return;
   if(vid.seeking)return;
   seeking=false;vid.hidden=!o.f;wait.hidden=true
  }
  function seekMedia(){
   if(!o.file||!ready||!alive())return;
   const t=sourceTime(pending);
   if(o.f&&o.test&&pending<o.reveal&&Math.abs(vid.currentTime-t)>.1){vid.hidden=true;wait.hidden=false;wait.textContent='正在定位题目…'}
   vid.muted=!!db.pmJMute;vid.playbackRate=speed();
   try{if(Math.abs(vid.currentTime-t)>.0001)vid.currentTime=t}
   catch{loadFailed();return}
   seeking=vid.seeking;
   if(!seeking)displayReady()
  }
  function moveMedia(on){
   const file=o.file;
   pending=x;generation++;invalid=false;
   if(file){
    if(file!==activeFile){
     ready=false;activeFile=file;seeking=true;
     wait.textContent='正在载入课件…';wait.hidden=!o.f;vid.hidden=true;
     vid.src=file;vid.muted=!!db.pmJMute;vid.playbackRate=speed();
     try{vid.load()}catch{}
    }
    if(ready)seekMedia();
    if(on)startMedia()
   }else{
    if(!vid.paused)vid.pause();
    initial=x;t0=performance.now()
   }
  }
  function goTo(v,on=false,keep=true){
   if(!alive())return;
   stopClock();
   let goal=clip(m,v);
   if(on&&mode.value==='listen'){
    const next=follows.find(([,b])=>b>goal);
    if(!next){finish();return}
    if(next[0]>goal)goal=next[0]
   }
   const old=o,candidate=at(m,goal);waitingAt=null;say('');
   running=on;x=goal;o=candidate;
   if(!on||!o.file||old.file!==o.file)vid.pause();
   if(invalid)activeFile='';
   if(old!==o)newScene();
   if(keep)dirty=true;
   moveMedia(on);draw();setIcons();
   if(on)tickClock();else if(keep)log(true)
  }
  function play(){
   const go=waitingAt!==null?waitingAt:x>=m.ticks-1||mode.value==='listen'&&x>=follows.at(-1)[1]-1?0:x;
   goTo(go,true)
  }
  const toggle=()=>running?pause():play();
  const previous=()=>goTo(m.scenes[Math.max(0,o.idx-1)].start,running);
  function showNote(){
   if(!memo.hidden){memo.hidden=true;return}
   pause();const d=chapterData();d.notes??={};
   const v=d.notes[o.key]??={at:x,text:'',edited:Date.now()};save();
   marker();refreshList();
   memo.innerHTML=`<div class="row between"><b>${esc(partName(o))}　·　${s2t(v.at)}</b>${act('noteClose','关闭')}</div><textarea maxlength="4000" id="jnText" rows="3" aria-label="本段笔记" placeholder="哪些条件会改变结论？再写一个反例。">${esc(v.text)}</textarea><div class="buttons"><small>笔记和位置自动保存</small>${act('noteAt','记在当前时间')}${act('noteDel','移除标记')}</div>`;
   memo.hidden=false;$('#jnText').focus()
  }
  function setMode(v){
   if(!options.some(([k])=>k===v))return;
   const was=running;
   db.pmJMode=v;mode.value=v;$('#jnGuide').textContent=modeText[v];save();
   if(waitingAt!==null&&v!=='practice'){waitingAt=null;say('');clock()}
   if(was)goTo(x,true)
  }
  function handle(e){
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const d=b.dataset,a=d.jAct;
   if(d.idx!=null){goTo(m.scenes[+d.idx].start,running);return}
   if(d.kind!=null){kind=d.kind;refreshList();list.scrollTop=0;return}
   if(d.jLine!=null){goTo(+d.jLine,true);return}
   if(d.jChoice!=null&&o.test&&!phase(o,x)&&answers[o.key]==null){
    const i=+d.jChoice,q=o.test;
    answers[o.key]=i;results(q.id,i===q.key,'ABC'[i]);tick('unit',q.id);
    goTo(o.reveal,running||waitingAt!==null);return
   }
   if(!a)return;
   if(a==='md'||a==='srt'){exportFile(m,a);return}
   switch(a){
    case 'full':return fullscreen();
    case 'prev':return previous();
    case 'next':return advance(running);
    case 'start':return goTo(0,running);
    case 'hint':case 'solve':return goTo(a==='hint'?o.reveal:o.solve||o.reveal,false);
    case 'step':return goTo(o.reveal&&x<o.reveal?o.reveal:o.solve&&x<o.solve?o.solve:o.stop>=m.ticks?0:o.stop,running);
    case 'minus':case 'plus':return goTo(x+(a==='plus'?60:-60),running);
    case 'replay':return goTo(o.start,true);
    case 'locate':autofocus=true;within.value='';kind='';refreshList(true);return;
    case 'bookmark':return showNote();
    case 'noteClose':memo.hidden=true;return;
    case 'noteAt':if(marked(o)){marked(o).at=x;marked(o).edited=Date.now();save();memo.hidden=true;showNote()}return;
    case 'noteDel':if(marked(o)&&(!marked(o).text||confirm('移除这个标记和笔记？'))){delete chapterData().notes[o.key];memo.hidden=true;save();marker();refreshList()}return;
    case 'pass':case 'fail':{
     if(!o.row?.p||phase(o,x)!==2||grades[o.key])return;
     const raw=$('#jnWriting').value,pass=a==='pass';
     pmMargin.grade(o.row,pass,raw);grades[o.key]={pass,raw};refreshGrade();return
    }
    case 'retry':delete grades[o.key];delete answers[o.key];goTo(o.start,false);refreshGrade();return
   }
  }
  function fullscreen(){
   const box=$('#jnMediaBox');
   if(document.fullscreenElement)return document.exitFullscreen?.();
   const fake=()=>box.classList.toggle('jnLarge');
   if(box.classList.contains('jnLarge'))return fake();
   if(!box.requestFullscreen)return fake();
   try{box.requestFullscreen()?.catch?.(fake)}catch{fake()}
  }
  vid.onloadedmetadata=()=>{
   if(!alive()||!activeFile)return;
   ready=true;
   if(o.file&&o.file===activeFile)seekMedia()
  };
  vid.onseeked=()=>{displayReady();frame()};
  vid.onloadeddata=displayReady;
  vid.oncanplay=displayReady;
  vid.onplaying=()=>{if(!active()||!o.file)vid.pause();else displayReady()};
  vid.onwaiting=()=>{if(alive()&&o.f&&running){wait.hidden=false;wait.textContent='正在缓冲…'}};
  vid.ontimeupdate=frame;
  vid.onerror=loadFailed;
  vid.onended=()=>{if(active()&&o.file&&ready&&!seeking)advance(true)};
  playBtn.onclick=screenBtn.onclick=toggle;
  $('#jnFinish').onclick=()=>chooseDone(!record(m).done);
  $('#jnMute').onclick=e=>{vid.muted=db.pmJMute=!db.pmJMute;e.currentTarget.textContent=db.pmJMute?'开声音':'静音';e.currentTarget.setAttribute('aria-pressed',String(db.pmJMute));save()};
  mode.onchange=()=>setMode(mode.value);
  pace.onchange=()=>{db.pmJPace=+pace.value;vid.playbackRate=speed();initial=x;t0=performance.now();save()};
  let scrubbing=null;
  bar.oninput=()=>{if(scrubbing===null)scrubbing=running;goTo(+bar.value,false,false)};
  bar.onchange=()=>{goTo(+bar.value,!!scrubbing);scrubbing=null};
  root.onclick=handle;
  root.oninput=e=>{
   const el=e.target;
   if(el.id==='jnText'&&marked(o)){marked(o).text=el.value;marked(o).edited=Date.now();save()}
   if(el===within){autofocus=false;refreshList();list.scrollTop=0}
  };
  root.onfocusin=e=>{if(['jnWriting','jnText'].includes(e.target.id))pause()};
  root.onkeydown=e=>{
   if(e.key==='Escape')$('#jnMediaBox').classList.remove('jnLarge');
   if(e.target.closest('button,a,summary,input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key===' '||e.key==='k'){e.preventDefault();toggle()}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();goTo(x+(e.key==='ArrowLeft'?-60:60),running)}
  };
  const hidden=()=>{if(document.hidden&&active())pause()};
  document.addEventListener('visibilitychange',hidden);
  cleanups.push(()=>{
   disposed=true;log(true);running=false;stopClock();
   document.removeEventListener('visibilitychange',hidden);
   for(const k of ['loadedmetadata','seeked','loadeddata','canplay','playing','waiting','timeupdate','error','ended'])vid['on'+k]=null;
   vid.pause();vid.removeAttribute('src');try{vid.load()}catch{}
  });
  showActive(true);goTo(x,false,false);
 }


 function scopeRow(x){
  const m=book(x.chapter),t=pmTrail.byCode.get(x.units[0]),units=x.units.map(pmFind);
  const exams=x.units.flatMap(c=>pmSession.byCode.get(c)||[]).filter(q=>q.i<75);
  const caption=x.scope+'　'+x.title;
  return `<details class="jnScopeRow" id="jnScope-${pmDash(x.scope)}"><summary><span>${esc(caption)}</span><small>${units.length} 项　·　${exams.length} 题</small></summary>
   ${units.map(u=>{
    const r=m.scenes.filter(o=>o.row&&o.u===u),when=m.byKey.get('u'+pmDash(u.code));
    const h=pmMastered(u)?I('circle-check',16):I('play',15);
    return `<div class="jnScopeUnit"><div class="row between"><b>${esc(u.code+'　'+u.caption)}</b><div class="buttons">${href(point(when),h+' '+s2t(when.start),'minor')}${pastLink(when,'读讲义')}${href(unit(u,'q'),'随堂辨析','minor')}</div></div><p>${esc(u.key)}</p><div class="buttons">${r.map(o=>href(point(o),esc(o.row.p?o.row.p+' 页 · '+o.row.name:o.row.name),'minor')).join('')}</div></div>`
   }).join('')}
   <div class="buttons jnScopeTrain">${href('major/syllabus/'+x.chapter+'/'+pmDash(x.scope),'原考点','minor')}${href(pmTrail.path(t),'情境题 '+t.k,'minor')}${href(pmTrail.play(t),'考纲视频','minor')}${pmEnglishLab.scopeLink(x,'minor')}${exams.map(q=>href(pmSession.path(q),'卷 '+q.n+' 第 '+(q.i+1)+' 题','minor')).join('')}</div>
  </details>`
 }
 function map(n,x){
  const m=book(n),rows=PM.exam.filter(z=>z.chapter===n);
  return crumbs()+heading('考纲与串讲','按 2023 版综合知识考纲的 271 项逐条查讲解、图解、辨析和模拟题',href('outline','完整考试大纲','btn'))+
   `<div class="rvWrap jnWrap stack" id="jnScope" data-n="${n}">
    <section class="panel"><div class="jnMapTop">${selectEl('jnScopeChapter','选择大纲章节',all.map(a=>[a.n,fullTitle(a)]),n)}${href(chapter(n),I('play',15)+' 本章串讲','btn small')}${href(hand(n),'本章讲义','minor')}${href('major/full/chapter/'+n,'分章练习','minor')}</div>
     <p>${m.title}有 ${rows.length} 个考纲条目，对应 ${rows.flatMap(x=>x.units).length} 项学习内容。点击条目可查看小节。下方题号对应本站原创模拟卷。</p>
     <div class="row between"><h2>${esc(m.title)}</h2>${button('jnScopeAll','全部展开','minor')}</div>
     ${rows.map(scopeRow).join('')}</section>
    <div class="row between">${n>1?href(base+'/scope/'+(n-1),'上一项','minor'):'<span></span>'}${href('major/bridge','考纲跟学','minor')}${n<26?href(base+'/scope/'+(n+1),'下一项','minor'):'<span></span>'}</div></div>`
 }
 function bindMap(k){
  $('#jnScopeChapter').onchange=e=>go(base+'/scope/'+e.target.value);
  const list=$$('.jnScopeRow');
  $('#jnScopeAll').onclick=e=>{const on=list.some(d=>!d.open);list.forEach(d=>d.open=on);e.currentTarget.textContent=on?'全部收起':'全部展开'};
  if(k){
   const row=$('#jnScope-'+k);
   if(row){row.open=true;row.scrollIntoView({block:'start'})}
  }
 }
 const outcomePath=u=>base+'/scope/'+u.chapter+(u.scope?'/'+pmDash(u.scope):'');
 function mapLink(x){
  return href(base+'/scope/'+x.chapter+'/'+pmDash(x.scope),I('route',15)+' 本考点的逐页图解与串讲','pmPair')
 }


 function decide(k,x,y){
  if(!validRoute(k,x,y))return {};
  if(k==='page'){
   const r=pmMargin.find(+x,+y||1);
   if(!r)return {};
   const m=book(r.n);
   return {m,begin:m.byKey.get('p'+(r.i+1)).start}
  }
  if(!valid(k))return {};
  const m=book(+k);return {m,begin:resume(m,x)}
 }
 function view(k,x,y){
  if(!validRoute(k,x,y))return catalog();
  if(k==='terms')return pmEnglishLab.view(x,y);
  if(k==='marks')return notesView();
  if(k==='scope')return map(+x||latest().n,y);
  if(k==='read')return handout(book(+x),y);
  const {m,begin}=decide(k,x,y);
  return m?watch(m,begin):catalog()
 }
 function bind(){
  const [,k,x,y]=params;
  if(k==='terms')return pmEnglishLab.bind(x,y);
  if($('#jnScope'))return bindMap(y);
  if($('#jnCatalog'))return bindCatalog();
  if($('#jnMarks')){
   if($('#jnExportNotes'))$('#jnExportNotes').onclick=()=>download('全章串讲-课堂笔记.md',notesMD());
   return
  }
  if($('[data-jn-read]'))return bindHand(book(+x),y);
  const {m,begin}=decide(k,x,y);if(m&&$('#jnWatch'))bindRoom(m,begin)
 }
 function include(add){
  pmEnglishLab.include(add);
  add('pm',base,'高项专题','全章串讲','公交 课本 教材 讲义 视频 逐页 图解');
  add('pm',base+'/scope','全章串讲','按考纲查讲解与模拟题','2023 版 271 条 教材 图解 辨析 原创 试卷');
  add('pm',marks,'高项专题','串讲课堂笔记','视频 书签 按章 位置');
  for(const m of all){
   add('pm',chapter(m.n),'全章串讲',fullTitle(m)+'　'+m.theme,explain(first(m)));
   add('pm',hand(m.n),'串讲讲义',m.title+'　'+m.cards+' 组图解',m.units.map(u=>u.caption).join(' '))
  }
  for(const o of flat)if(o.row)add('pm',point(o),'串讲图解 · '+book(o.n).title,o.title,[o.u.code,o.row.prompt,...o.data].join(' '))
 }
 return {base,book,all,flat,marks,mapLink,outcomePath,chapter,unit,page,hand,point,addressAt,goBack,at,include,validRoute,decide,view,bind,banner,markdown,notesMD,recover,filtered,record,marked,progress,voiceSec,totalSec,totalSubs,tm,s2t,mdName,fullTitle,summaryChart}
})();
