'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), app=$('#content'), d=JSON.parse($('#materials').textContent), units=d.notes,byCode=new Map(units.map(t=>[t.c,t])),targets=[...new Map(units.filter(t=>t.targets).flatMap(u=>u.targets.map(a=>[a[0],a]))).values()], groups=[...new Map(units.filter(t=>t.s).map(t=>[t.s,t])).values()],vols=d.books,files=!!window.__pack;
const name=n=>d.chapters[n-1]?.[1]||'',chapterLabel=n=>(n<25?'第 '+n+' 章':'大纲 '+n)+'　'+name(n), two=n=>String(n).padStart(2,'0'),three=n=>String(n).padStart(3,'0'),between=(n,x,y)=>Number.isInteger(Number(n))&&Number(n)>=x&&Number(n)<=y,esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),clean=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/[‐‑–—－]/g,'-').replace(/\s+/g,''),range=(a,b)=>a+(b>a?'–'+b:''),flat=t=>Array.isArray(t)?t.map(flat).join(' '):String(t??''),tag=t=>'<span class="chip">'+esc(t)+'</span>',pill=t=>'<span class="chip hot">'+esc(t)+'</span>',join=(a,sep='')=>a.filter(Boolean).join(sep),p=(t,cls='')=>t?'<p class="'+cls+'">'+esc(t)+'</p>':'',html=(t,c='copy')=>'<div class="'+c+'">'+t+'</div>',line=t=>'<div class="line">'+t+'</div>',stack=t=>'<div class="stack">'+t+'</div>',card=(t,cl='')=>'<section class="card '+cl+'">'+t+'</section>',deck=t=>'<div class="deck">'+t+'</div>',grid=(t,c='')=>'<div class="grid '+c+'">'+t+'</div>',summary=(s,t,open=false)=>'<details'+(open?' open':'')+'><summary>'+esc(s)+'</summary>'+t+'</details>',sub=(a,b='')=>'<div class="between sec"><h2>'+esc(a)+'</h2>'+b+'</div>',article=s=>'<div class="article">'+s+'</div>',meta=s=>'<div class="meta">'+esc(s)+'</div>',chip=(s,n)=>pill(s+(n?' '+n:'')),plain=s=>esc(s).replace(/【([^】]{1,80})】/g,'<b>$1</b>'),para=t=>'<p>'+plain(t)+'</p>';
const URLP=d.public,href=(k,s,c='btn')=>'<a class="'+c+'" href="#'+esc(k)+'">'+esc(s)+'</a>',web=(k,s,c='btn mini')=>'<a href="'+esc(/^https?:\/\//.test(k)?k:URLP+k)+'" rel="noreferrer noopener" target="_blank" class="'+c+'">'+esc(s)+' ↗</a>',btn=(op,s,v='',c='')=>'<button type="button" class="'+c+'" data-op="'+op+'" data-v="'+esc(v)+'">'+esc(s)+'</button>',bookFile=k=>'讲义/'+two(k)+'-'+vols[k-1][0]+'.pdf',pdf=(k,a=1,b=a,t='',c='btn mini')=>{
 if(!between(k,1,14)||!between(a,1,vols[k-1][1])||!between(b,a,vols[k-1][1]))throw new Error('页码超出范围 '+[k,a,b]);
 const s=t||vols[k-1][0],label=s+' · '+range(a,b)+' 页';
 return files?'<a class="'+c+'" href="'+bookFile(k)+'#page='+a+'" target="_blank" rel="noopener" aria-label="'+esc(vols[k-1][0]+' '+label)+'">'+esc(label)+'</a>':'<span class="chip" title="在轻量包中查阅">'+two(k)+' '+esc(label)+'</span>'
},qa=(k,q,a,t='',b=0,c=0)=>'<div class="paperLinks">'+pdf(k,q,b||q,(t||vols[k-1][0])+'题纸')+pdf(k,a,c||a,'解析')+'</div>',jumps=t=>'<div class="paperLinks">'+t+'</div>';
const label=(k,t,m)=>'<div class="between"><span class="tag">'+esc(k)+'</span><span class="meta">'+esc(m||'')+'</span></div><h3>'+esc(t)+'</h3>',tile=(k,e,t,y,m='')=>'<a class="cardLink" href="#'+esc(k)+'">'+label(e,t,m)+p(y,'dim small')+'</a>';
const topics=[['home','开始'],['book','全书'],['syllabus','考纲'],['days','按天学'],['drills','专题练习'],['papers','整卷'],['english','英语'],['shelf','讲义架'],['saved','复习']];
let active='',memory={},safe=true,focusName='',pending=null,revealMap=new Set(),replayMap=new Set(),timer=0,rememberKey='zhixu-pm-pocket-1',qMap=new Map(),storeBroken=false;
const localToday=()=>new Date().toLocaleDateString('sv-SE'),dateNow=()=>Date.now(),tone=()=>memory.mode||((window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'night':'day');
const fresh=()=>({file:'zhixu-pocket-v1',mode:'',saved:{},records:{},drafts:{},last:'',plan:60,day:1}),gradeDef={};
function validRoute(k){if(typeof k!=='string'||k.length>92||!/^[\w./-]+$/.test(k))return false;let [a,b,c,s,...extra]=k.split('/');if(a==='sheet')return !extra.length&&[30,60].includes(+b)&&between(c,1,+b)&&(!s||s==='answers');if(s!=null||extra.length)return false;
 const count={recite:143,evidence:88,recalc:45,hint:13,print:26,chapter:26,subject:26,work:238,art:339,page:788,mock:474,case:25,math:66,passage:26,word:372,past:112,paper:6};
 if(!b)return topics.some(o=>o[0]===a)||['outline','info','sources','samples','map','classes'].includes(a);
 if(a==='days')return [30,60].includes(+b)&&between(c,1,+b);
 if(a==='shelf')return !c&&between(b,1,14);
 if(a==='drills')return Object.hasOwn(categories,b)&&(!c||between(c,1,250));
 if(a==='saved')return !c&&['wrong','stars','drafts','done','retry'].includes(b);
 if(a==='scope')return !c&&groups.some(o=>o.s===b);
 if(a==='unit')return !c&&byCode.has(b);
 if(a==='studio')return !!d.abc[b]&&/^[0-9]+$/.test(b)&&(!c||c==='essay'&&d.abc[b].length===6);
 if(a==='paper')return between(b,1,6)&&(!c||['subject','case','write'].includes(c));
 if(a==='chapter')return between(b,1,26)&&(!c||['units','physical','figures','work','past'].includes(c));
 if(!c&&Object.hasOwn(count,a))return between(b,1,count[a]);return false}
function restore(o){
 if(!o||o.file!=='zhixu-pocket-v1'||typeof o!=='object')throw Error('请选择由高项随身讲义导出的记录文件');
 const x=fresh();
 for(const key of ['saved','records','drafts']){
  if(!o[key]||Array.isArray(o[key])||typeof o[key]!=='object')throw Error('记录不完整');
  for(const [k,v] of Object.entries(o[key])){
   if(!v||typeof v!=='object'||!Number.isFinite(v.ts)||v.ts<0||v.ts>Date.now()+86400000)throw Error('日期无效');
   if(key==='saved'){
    if(!validRoute(k)||typeof v.title!=='string'||v.title.length>500||typeof v.on!=='boolean')throw Error('收藏格式无效');
    x.saved[k]={ts:v.ts,on:v.on,title:v.title}
   }else{
    const it=reg.get(k);if(!it)throw Error('题号无效');
    if(key==='records'){
     if(v.pick!==null&&!(it.opts&&Number.isInteger(v.pick)&&v.pick>=0&&v.pick<it.opts.length))throw Error('选项无效');
     if(!Number.isInteger(v.times)||!between(v.times,1,1e6)||typeof v.ok!=='boolean'||typeof v.had!=='boolean')throw Error('成绩格式无效');
     const good=it.opts?v.pick===it.ans:v.ok;if(it.opts&&v.pick===null)throw Error('缺少选项');
     x.records[k]={ok:good,ts:v.ts,pick:v.pick,had:v.had||!good,times:v.times}
    }else{
     if(typeof v.txt!=='string'||v.txt.length>6000||it.opts)throw Error('草稿无效');
     x.drafts[k]={ts:v.ts,txt:v.txt}
    }
   }
  }
 }
 if(['night','day'].includes(o.mode))x.mode=o.mode;
 if([60,30].includes(o.plan)&&Number.isInteger(o.day)&&between(o.day,1,o.plan)){x.plan=o.plan;x.day=o.day}
 if(validRoute(o.last))x.last=o.last;
 return x
}
function save(){try{localStorage.setItem(rememberKey,JSON.stringify(memory));if(storeBroken)$('#warning').hidden=true;storeBroken=false}catch(e){failSafe()}}
function failSafe(){storeBroken=true;$('#warning').hidden=false;$('#warning').textContent='浏览器暂时无法保存本地进度，关闭前请到“记录”导出备份。'}
function msg(t){clearTimeout(timer);$('#say').textContent=t;timer=setTimeout(()=>$('#say').textContent='',3000)}
function count(){const n=Object.values(memory.records).filter(t=>!t.ok).length;$('#count').textContent=n?' '+n:''}
function setTone(){document.documentElement.dataset.theme=tone();$('#theme').textContent=tone()==='night'?'浅色':'深色'}
function download(n,text,type='application/json'){const blob=new Blob([text],{type}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)}
const opener=(e,t,s='',c='')=>{focusName=t;return '<div class="lead"><div><div class="eyebrow">'+esc(e)+'</div><h1>'+esc(t)+'</h1>'+p(s,'sub')+'</div>'+(c?line(c):'')+'</div>'};
const star=()=>btn('star',memory.saved[active]?.on?'已收藏':'收藏此页','','mini'+(memory.saved[active]?.on?' on':'')),printBtn=()=>btn('print','打印','','mini'),tools=()=>star()+printBtn();
const strip=(a,b)=>'<div class="pathName">'+a+' <span>›</span> '+b+'</div>',crumb=(r,t,f='')=>strip(href(r,t,''),esc(f));
const detailsLink=(r,i,t,m='',c='')=>'<a class="panelrow" href="#'+esc(r)+'"><span class="id">'+esc(i)+'</span><span><b>'+esc(t)+'</b>'+(c?'<span class="dim" style="display:block">'+esc(c)+'</span>':'')+'</span><span>'+esc(m)+'</span></a>';
const row=(k,s,m='',i='')=>'<a class="jump" href="#'+esc(k)+'"><span>'+(i?'<span class="id">'+esc(i)+'</span>':'')+esc(s)+'</span><span>'+esc(m)+'</span></a>';
const empty=(t,b='')=>'<div class="empty">'+esc(t)+(b?line(b):'')+'</div>';
const promo=(r,s,c='')=>href(r,s,'btn '+c);
const step=(pr,ne,mid='')=>'<div class="between sec noprint">'+(pr?href(pr,'← 上一项'):'<span></span>')+mid+(ne?href(ne,'下一项 →'):'<span></span>')+'</div>';
const siblings=(a,i,n)=>step(i>1?a+'/'+(i-1):'',i<n?a+'/'+(i+1):'');
const chLinks=list=>line([...new Set(list)].filter(k=>byCode.has(k)).map(k=>href('unit/'+k,k+' '+byCode.get(k).title,'btn mini')).join(''));
const statuses=r=>memory.records[r]?.ok?'已答对':memory.records[r]?'待订正':'未作答';
const unitRow=t=>detailsLink('unit/'+t.c,t.c,t.title,t.p?'教材 '+range(t.p,t.e)+' 页':'补充课',t.type!=='exercise'?t.theme:'章末练习');
const goPage=v=>location.hash=v;
const navTab=(key)=>{const k=key.split('/')[0];return ({unit:'book',chapter:'book',page:'book',art:'book',work:'book',scope:'syllabus',outline:'syllabus',subject:'syllabus',samples:'syllabus',paper:'papers',mock:'papers',case:'drills',past:'drills',recite:'drills',evidence:'drills',recalc:'drills',hint:'drills',studio:'drills',math:'drills',sources:'drills',word:'english',passage:'english',search:'',info:'shelf',print:'shelf',sheet:'days'})[k]||k};
const reg=new Map(),categories={evidence:'案例联训',recalc:'看图再算',recite:'每日默写',hint:'高频清单',math:'计算推演',case:'案例讲评',studio:'材料研判',essay:'论文批注',past:'近五年考点',work:'章末追问',art:'图表应用',page:'逐页默写',process:'管理过程',board:'绩效目标',word:'双语词卡',mock:'整卷题库'};
const graded=(id,route,title,opts,ans)=>{if(reg.has(id)||!title||opts&&(!Number.isInteger(ans)||!opts[ans]))throw Error('题号重复或题目无效 '+id);reg.set(id,{route,title,opts,ans})};
for(const u of units){
 graded('u'+u.c,'unit/'+u.c,u.c+' '+u.title,u.check[1],u.check[2]);
 if(u.tasks)u.tasks.forEach(([q],j)=>graded('task'+u.c+'_'+j,'unit/'+u.c,u.c+' '+q));
 else graded('recall'+u.c,'unit/'+u.c,u.c+' '+u.ask)
}
for(const u of groups){
 const z=u.test;graded('s'+u.s,'scope/'+u.s,z[0]+' '+z[2],['成立','不成立'],z[5]?0:1);
 graded('v'+u.s,'scope/'+u.s,z[0]+' '+z[8])
}
for(const [k,rows,title] of [['art',d.figures,1],['work',d.works,4],['page',d.physical,2],['math',d.calc,1],['word',d.words,2]])rows.forEach((t,i)=>graded(k+(i+1),k+'/'+(i+1),categories[k]+' · '+(k==='math'?t[0]+' ':k==='page'?t[0]+' 页 ':k==='work'?t[3]+' ':k==='word'?t[0]+' ':'')+t[title]));
d.cases.forEach((t,i)=>t[8].forEach(([q],j)=>graded('case'+(i+1)+'_'+j,'case/'+(i+1),t[0]+' '+q)));
for(const [k,t] of Object.entries(d.abc)){
 graded('studio'+k,'studio/'+k,k+' '+t[0]);
 if(t[3])graded('essay'+k,'studio/'+k+'/essay',k+' '+t[3])
}
d.english.forEach(t=>t[5].forEach((q,j)=>graded('passage'+t[0]+'_'+j,'passage/'+t[0],t[1]+' · '+q[0],q[1],q[2])));
d.six.forEach((t,i)=>graded('mock'+(i+1),'mock/'+(i+1),'卷 '+t[0]+' · '+(t[1]<76?'第 '+t[1]+' 题 ':t[1]===79?'论文 ':'案例 '+(t[1]-75)+' ')+t[3].slice(0,45),t[6],t[7]));
d.past.forEach((t,i)=>graded('past'+(i+1),'past/'+(i+1),t[0]+' '+t[2],t[9],t[10]));
function init(){
 memory=fresh();try{const old=localStorage.getItem(rememberKey);if(old)memory=restore(JSON.parse(old))}catch(e){failSafe()}
 setTone();count()
}


function quiz(id,title,body,why,opts={}){
 const z=reg.get(id);if(!z)throw Error('未知题号 '+id);
 const saved=memory.records[id],old=replayMap.has(id)?null:saved,revealed=revealMap.has(id)||!!old,txt=memory.drafts[id]?.txt||'';
 qMap.set(id,[id,title,body,why,opts]);
 const top='<div class="between"><h3>'+esc(title)+'</h3><span class="meta">'+(!old?'':old.ok?'已答对':'待订正')+'</span></div>';
 let actions='';
 if(z.opts){
  actions=z.opts.map((s,i)=>'<button type="button" class="choice'+(revealed&&i===z.ans?' on':old&&old.pick===i?' bad':'')+'" data-op="choose" data-v="'+id+'" data-i="'+i+'" '+(revealed?'disabled':'')+'><span>'+String.fromCharCode(i+65)+'</span><span>'+esc(s)+'</span></button>').join('');
  if(!revealed)actions+='<div class="line rowGap">'+btn('peek','只看解析',id,'mini')+meta('选择后立即核对')+'</div>';
 }else{
  const l=opts.long?6000:2000;
  actions=(!opts.silent?'<textarea class="'+(opts.long?'long':'')+'" data-draft="'+id+'" rows="'+(opts.long?10:3)+'" aria-label="'+esc(title)+'作答区" placeholder="'+esc(opts.hint||'先写出你的依据和结论。草稿仅保存在本机。')+'" maxlength="'+l+'">'+esc(txt)+'</textarea><div class="printwrite">'+esc(txt)+'</div>':'')+
  '<div class="line rowGap">'+(!revealed?btn('peek',opts.peek||'展开参考答案',id,'primary'):'' )+(!opts.silent?'<span class="meta" data-length="'+id+'">'+txt.length+' / '+l+' 字符</span>':meta(opts.calculated?'只看推导不计分':'想好后再翻面'))+'</div>'
 }
 if(revealed){
  const headline=z.opts?(old?(old.ok?'回答正确':'需要订正，你选了 '+String.fromCharCode(65+old.pick))+' · ':'仅查看，不计分 · ')+'答案 '+String.fromCharCode(65+z.ans):old?(old.ok?'自评已掌握':'自评需要复习'):'请逐点对照后自评';
  actions+='<div class="feedback"><h3 class="'+(old&&!old.ok?'badgeBad':'answer')+'">'+esc(headline)+'</h3>'+why+
  '<div class="line rowGap">'+(!z.opts&&!opts.calculated?btn('grade','已掌握',id,'mini'+(old?.ok?' on':''))+btn('again','还要练',id,'mini'+(old&&!old.ok?' on':'')):'')+btn('retry',old?'重新作答':'收起解析',id,'mini')+(saved?href('saved/wrong','复习记录','mini'):'')+'</div></div>';
 }
 return '<section class="question" id="q_'+id.replaceAll('.','-')+'" data-question="'+id+'">'+top+body+actions+'</section>'
}
function updateQuiz(id){
 const y=$('[data-question="'+id+'"]');if(!y||!qMap.has(id))return;
 const rect=y.getBoundingClientRect();y.outerHTML=quiz(...qMap.get(id));count();
 const now=$('[data-question="'+id+'"]'),feed=now.querySelector('.feedback');
 if(feed&&feed.getBoundingClientRect().bottom>innerHeight&&feed.scrollIntoView)feed.scrollIntoView({block:'nearest'});
 else if(rect.top<0&&!feed)now.scrollIntoView?.({block:'start'});
 now.querySelector('button:not(:disabled),textarea')?.focus({preventScroll:true})
}
function setGrade(id,pick,passed=false){
 const z=reg.get(id),prev=memory.records[id];if(!z)return;
 if(z.opts&&(revealMap.has(id)||prev&&!replayMap.has(id)))return;
 const ok=z.opts?z.ans===pick:!!passed;
 memory.records[id]={ok,pick,ts:dateNow(),times:(prev?.times||0)+1,had:!ok||!!prev?.had};
 revealMap.delete(id);replayMap.delete(id);save();updateQuiz(id);msg(ok?'已记录，回答正确':'已加入待订正');
}
function markList(list,emptyMessage='当前没有内容'){return list.length?deck(list.join('')):empty(emptyMessage)}
function showRange(k,title,qr,ar,t=''){return jumps(pdf(k,qr[0],qr[1],title+'题纸')+pdf(k,ar[0],ar[1],t||'查看解析'))}
function printBar(b,n,m,t){return jumps(pdf(b,n,m,t))}
function pager(rows,base,pi=1,limit=24){
 const maximum=Math.max(1,Math.ceil(rows.length/limit)),page=Math.min(maximum,Math.max(1,parseInt(pi)||1));
 return markList(rows.slice((page-1)*limit,page*limit))+(maximum===1?'':step(page>1?base+'/'+(page-1):'',page<maximum?base+'/'+(page+1):'',meta(page+' / '+maximum+' 页 · '+rows.length+' 项')))
}
function graph(){return '<div class="graph" role="img" aria-label="活动 A 两天后并行做 B 四天与 C 两天，都完成才能做 D 三天。"><svg viewBox="0 0 465 138"><g class="arrow"><path d="M100 64H119L149 29H181 M149 29l-5 -1 M174 24L181 29 174 34 M119 64L149 102H181 M174 97L181 102 174 107 M284 29H315L345 64H365 M284 102H315L345 64 M358 59L365 64 358 69"/></g>'+[[6,44,94,'A　2 天'],[181,9,103,'B　4 天'],[181,82,103,'C　2 天'],[365,44,94,'D　3 天']].map(([x,y,w,s],i)=>'<rect x="'+x+'" y="'+y+'" rx="6" width="'+w+'" height="40" class="'+(i===1?'focus':'')+'"/><text class="ink" x="'+(x+w/2)+'" y="'+(y+25)+'" text-anchor="middle">'+s+'</text>').join('')+'</svg></div>'}
function home(){
 const prev=memory.last&&memory.last!=='home'?memory.last:'unit/6.1',done=units.filter(t=>memory.records['u'+t.c]?.ok).length,w=Object.values(memory.records).filter(x=>!x.ok).length;
 return opener('信息系统项目管理师　 /　随身版','从一个项目学完整本书','2023 版大纲　·　第 4 版教程　·　24 章与 2 项大纲补充',href('syllabus','查看大纲')+web('major/deep','在线视频','btn'))+
 grid('<section class="hero"><div>'+label('随堂一问　/　10.7.2','压缩一项活动 3 天，项目就能提前 3 天吗？','进度管理')+p('A 完成后，B、C 同时开始。D 要等 B、C 都完成。假设没有资源限制，只把 B 的工期从 4 天缩至 1 天。','sub')+'</div>'+graph()+line(href('unit/10.7.2','看推导与自测','primary')+href('scope/10.7','换一组条件')+href('math/65','赶工费实战'))+'</section>'+
 '<section class="hero"><div>'+label('个人进度','第 '+memory.day+' 天　'+d.days[memory.plan][memory.day-1][0],memory.plan+' 天计划')+p('今天跟读 '+d.days[memory.plan][memory.day-1][1].length+' 项讲义，按量复习 '+d.days[memory.plan][memory.day-1][2].length+' 张词卡。','sub')+'</div><div class="col"><div class="between"><span>全书辨析</span><b>'+done+' / 429</b></div><div class="progress"><i style="width:'+(100*done/429)+'%"></i></div>'+meta('已答对的辨析题数 · 单独保存随身版进度')+'</div>'+line(href(prev,memory.last?'继续上次学习':'从第 6 章开始','primary')+href('days/'+memory.plan+'/'+memory.day,'看今天的任务')+href('saved/wrong','待订正 '+w))+'</section>','twoOne')+
 sub('按任务开始',href('map','全部练习 →',''))+
 grid([['book','01　/　教材','章节与逐页精读','429 项讲义和 788 道逐页练习。可直接搜印刷页或 PDF 页码。','正文 730 页'],['syllabus','02　/　范围','大纲与样题','查看考试说明、三科范围和 8 道样题，按编号找讲解和模拟题。','271 个考点'],['drills/process','03　/　核心','十大管理与八大绩效域','看 49 个过程的资料怎样交接，用 39 项预期目标检查结果。','667 项过程条目'],['drills/math','04　/　计算','从题设推到结论','练关键路径、挣值、合同和投资评价。支持先写草稿，再看推导。','66 组'],['drills/studio','05　/　案例与论文','把证据写成得分点','从项目记录判断依据，核对参考解法，再看逐段批注。','20 组材料'],['papers','06　/　模考','分科训练与复盘','选一套练习，按题检查答题依据。整卷计时可进入在线考场。','6 套原创卷'],['english','07　/　英语','同一个缩写，两种业务','从图纸和进度网络里辨认 PDM，用 26 篇短文练阅读。','372 张词卡'],['drills/past','08　/　复盘','读懂历年问法','2022–2026 年公开考点与独立改编题。来源和题目分开标注。','112 条'],['shelf','09　/　打印','分册选印与核对','题纸、解析分开定位。可按需打印，不必通读全部资料。','14 册']].map(a=>tile(...a)).join(''),'three')+
 sub('每日巩固')+line(href('drills/hint','13 组高频清单')+href('drills/recite','每日默写')+href('drills/evidence','案例联训')+href('drills/recalc','看图再算'))+sub('常用查询')+line(['教材 332 页','PDF 347','10.7.2','图 10-14','PDM','挣值','利益冲突','论文'].map(t=>href('search/'+encodeURIComponent(t),t)).join(''))+
 p(files?'轻量包已包含 14 册 PDF。部分手机阅读器会忽略页码定位，请按显示的页码查找。带 ↗ 的链接需要联网。':'这是独立讲义，所有学习页可离线打开。纸质页码对应轻量包内 14 册 PDF，带 ↗ 的链接需要联网。','sub rowGap')
}
function book(){
 let chapters=d.chapters.map(([n,t])=>{const a=units.filter(u=>u.n===n),ready=a.filter(u=>memory.records['u'+u.c]?.ok).length;
 return tile('chapter/'+n,n<25?'第 '+two(n)+' 章':'大纲 '+n,t,n<25?'教程 '+range(n===1?1:a[0].p,a.at(-1).e)+' 页　·　'+a.length+' 项学习内容':'考试大纲独立列项',ready?'已答对 '+ready+'/'+a.length:'')});
 return opener('教程第 4 版','全书目录','先学项目管理概论，再学十大管理和八大绩效域。',href('days','跟计划学习')+web(d.source,'教材来源'))+line(href('chapter/6','第 6 章　项目管理概论','primary')+href('chapter/8','第 8 章　整合管理')+href('chapter/18','第 18 章　项目绩效域')+href('drills/recite','每日默写')+href('drills/page','逐页默写')+href('drills/art','图表'))+sub('教程 · 24 章',meta('402 项知识讲解与 24 组章末练习'))+grid(chapters.slice(0,24).join(''),'three')+sub('大纲补充')+grid(chapters.slice(24).join(''))
}
const pageRow=(t,i=d.physical.indexOf(t))=>detailsLink('page/'+(i+1),t[0]+' 页',t[2],t[1]+'　·　'+statuses('page'+(i+1)));
const artRow=(t,i=d.figures.indexOf(t))=>detailsLink('art/'+(i+1),t[6],t[1].split('　').slice(1).join('　'),range(t[2],t[3])+' 页');
const workRow=(t,i=d.works.indexOf(t))=>detailsLink('work/'+(i+1),t[3],t[4],t[1]+' · '+statuses('work'+(i+1)));
const pastRow=(t,i=d.past.indexOf(t))=>detailsLink('past/'+(i+1),String(t[0]),t[2],t[3]+' · '+statuses('past'+(i+1)),t[1]+' · '+t[4]);
const wordRow=(t,i=d.words.indexOf(t))=>detailsLink('word/'+(i+1),three(i+1),t[2],t[1]+' · '+statuses('word'+(i+1)));
const calcRow=(t,i=d.calc.indexOf(t))=>detailsLink('math/'+(i+1),t[0],t[1],t[3]+' · '+statuses('math'+(i+1)),t[2]);
const caseRow=(t,i=d.cases.indexOf(t))=>detailsLink('case/'+(i+1),t[0],t[1],name(i+1));
const tPaper=(n)=>n<76?'第 '+n+' 题':n<79?'案例 '+(n-75):'论文';
const mockRow=(t,i=d.six.indexOf(t))=>detailsLink('mock/'+(i+1),'卷 '+t[0]+' / '+(t[1]<76?t[1]:t[1]<79?'案'+(t[1]-75):'论文'),t[3],statuses('mock'+(i+1)));
const langRow=t=>detailsLink('passage/'+t[0],'G'+two(t[0]),t[1],name(t[0]),t[2]);
const scopeRow=o=>detailsLink('scope/'+o.s,o.s,o.test[1],o.test[0]+' · '+statuses('s'+o.s),o.test[2]);
const zRow=(k,s,essay=false)=>detailsLink('studio/'+k+(essay?'/essay':''),two(k),s[essay?3:0],name(k));
const cond=(v,k,s)=>href(k,s,'btn mini'+(v?' on':''));
function chapter(n,tab='units'){
 const list=units.filter(t=>t.n===n),p=d.physical.filter(t=>t[8].includes('/deep/'+n+'/')),fig=d.figures.filter(t=>byCode.get(t[0]).n===n),works=d.works.filter(t=>t[0]===n),past=d.past.filter(t=>t[15].some(k=>byCode.get(k)?.n===n)),g=groups.filter(u=>u.n===n);
 const parts={units:['讲义',list.map(unitRow)],physical:['逐页',p.map(o=>pageRow(o))],figures:['图表',fig.map(o=>artRow(o))],work:['章末',works.map(o=>workRow(o))],past:['历年',past.map(o=>pastRow(o))]};
 let key=parts[tab]?.[1].length?tab:'units';
 return crumb('book','全书目录',name(n))+opener('教材与大纲对照',chapterLabel(n),n<=24?'正文 '+range(n===1?1:list[0].p,list.at(-1).e)+' 页　·　'+g.length+' 个大纲考点':'大纲单列补充课',tools())+
 line(web('major/deep/'+n,'整章串讲','btn')+href('subject/'+n,'查大纲')+href('print/'+n,'分册选印')+href('passage/'+n,'英语精读')+(d.abc[n]?href('studio/'+n,'案例研判'):'')+(d.abc[n]?.[3]?href('studio/'+n+'/essay','论文批注'):'')+(d.cases[n-1]?href('case/'+n,'场景问答'):'')+pdf(1,list[0].ws[0],list.at(-1).ws[1]))+sub('按章学习')+line(Object.keys(parts).filter(k=>parts[k][1].length).map(k=>cond(k===key,'chapter/'+n+'/'+k,parts[k][0]+' '+parts[k][1].length)).join(''))+'<div class="rowGap">'+markList(parts[key][1])+'</div>'+siblings('chapter',n,26)
}
function contextQuiz(t){
 const [q,a,key,why,clue,qp,ap]=t.check;
 return quiz('u'+t.c,'随堂辨析',p(q)+qa(3,qp,ap,'辨析'),p(clue,'answer')+p(why))
}
function notesView(t){
 const i=units.indexOf(t),loc='chapter/'+t.n,sp=t.type==='extra',end=t.type==='exercise',pr=t.proc;
 const match=(rows,id)=>rows.filter(v=>v[id]===t.c),ms=match(d.physical,1),fs=match(d.figures,0),ws=match(d.words,0),bs=d.works.filter(x=>end?x[0]===t.n:x[1]===t.c),ps=d.past.filter(x=>x[15].includes(t.c)),xs=d.six.filter(z=>z[2].includes(t.c)),calc=match(d.calc,3);
 let s=crumb(loc,chapterLabel(t.n),t.c)+opener(end?'章末练习 · 原创案例':sp?'大纲补充':'第 4 版 · 第 '+range(t.p,t.e)+' 页',t.c+'　'+t.title,end?'先读项目背景，独立回答三个问题。':t.theme,tools())+
 line(web(t.clip,'看这一节')+(t.s?href('scope/'+t.s,'考纲 '+t.s,'btn mini'):'')+pdf(1,...t.ws))+
 sub(end?'项目材料':'先抓住这条主线')+card(end?p(t.story):p(t.explain)+html('<ol>'+t.detail.map(r=>'<li>'+plain(r)+'</li>').join('')+'</ol>')+(pr?summary(pr[0]+'　'+pr[1]+' · '+pr[4].length+' 项线索',html('<ol>'+pr[4].map(([a,b,h,z])=>'<li><b>'+esc(a)+'</b>　'+esc(h)+para(z)+pdf(7,b,b,'查详解')+'</li>').join('')+'</ol>')+qa(7,pr[5],pr[6],'过程')+qa(9,pr[2],pr[3],'案例联训')):'')+(t.targets?summary('本域的 '+t.targets.length+' 项预期目标',stack(t.targets.map(([id,v,q,a,q1,a1])=>card('<b>'+id+'　'+esc(v)+'</b>'+qa(8,q,a,'推演')+qa(9,q1,a1,'案例'))).join(''))):''));
 if(end){s+=showRange(5,'章末',t.w.slice(0,2),t.w.slice(2))+sub('逐问作答')+stack(t.tasks.map(([q,a],j)=>quiz('task'+t.c+'_'+j,'第 '+(j+1)+' 问',p(q),para(a))).join(''))}
 else{
 s+=sub('用项目情境检验')+stack(card((t.c==='10.7.2'?graph():'')+p(t.story)+p(t.attention,'tip'))+quiz('recall'+t.c,'闭卷说一遍',p(t.ask),para(t.answer)));
 if(t.extra?.length)s+=sub('再看一个角度')+card(t.extra.map(([k,a])=>summary(k,p(a))).join(''))
 }
 s+=sub('检查理解')+contextQuiz(t);
 if(t.test)s+='<div class="rowGap">'+tile('scope/'+t.s,t.test[0]+' · 大纲 '+t.s,t.test[2],'做判断，再尝试改变题设。')+'</div>';
 let ev=d.evidence.filter(o=>o[1]===t.c||o[0]===t.proc?.[0]||t.targets?.some(a=>a[0]===o[0])),links=[[ev,evRow,'三点案例联训'],[ms,pageRow,'逐页练习'],[fs,artRow,'本节图表'],[calc,calcRow,'计算推演'],[bs,workRow,'章末追问'],[ws,wordRow,'双语词卡'],[ps,pastRow,'历年变式'],[xs,mockRow,'模拟题']].filter(([x])=>x.length);
 s+=sub('按需加练')+stack(links.map(([x,f,l])=>card(summary(l+' · '+x.length,deck(x.map(z=>f(z)).join('')),l==='逐页练习'&&x.length<6))).join(''))+step(i?'unit/'+units[i-1].c:'',i+1<units.length?'unit/'+units[i+1].c:'',href(loc,'本章目录','btn mini'));
 return article(s)
}


function syllabus(){
 const tiles=d.chapters.map(([n,s])=>tile('subject/'+n,'大纲 '+two(n),s,(d.abc[n]?'综合知识 · 案例分析':'综合知识')+(d.abc[n]?.[3]?' · 论文':''),groups.filter(u=>u.n===n).length+' 项')).join('');
 return opener('2023 版 · 三科范围','考试大纲','公开版含考试说明、考查范围与题型举例。单独列出的职业道德规范没有进一步细目。',href('outline','读大纲原文整理','primary')+href('samples','8 道样题解析'))+
 grid(tile('drills/studio','20 个方向','案例分析','按大纲第 3–20、24、25 项组织材料。每个方向有独立情境与核对说明。')+tile('drills/essay','16 个方向','论文','按第 5–20 项准备论证。选择具体项目，写出现场约束、选择依据和效果。'))+sub('综合知识 · 271 项',href('book','按教材查 →',''))+grid(tiles,'three')
}
function subject(n){
 const ts=groups.filter(t=>t.n===n);
 return crumb('syllabus','考试大纲',name(n))+opener('考试范围　/　综合知识',n+'　'+name(n),ts.length+' 个考点。按大纲末级编号打开讲义、判断题和模拟题。',href('chapter/'+n,'对应讲义')+tools())+
 line(pdf(2,n+2,n+2,'本章导读')+web('major/deep/'+n,'听整章')+(d.abc[n]?href('studio/'+n,'案例练习','btn mini'):'')+(d.abc[n]?.[3]?href('studio/'+n+'/essay','练论文','btn mini'):''))+
 sub('考点与情境')+deck(ts.map(scopeRow).join(''))+siblings('subject',n,26)
}
function scope(s){
 const ts=units.filter(t=>t.s===s),u=ts[0],x=u.test,[id,topic,setup,txt,claim,y,proof,why,plus,ans,q,a]=x,ix=groups.findIndex(g=>g.s===s),mocks=d.six.filter(t=>t[1]<76&&t[2].some(c=>byCode.get(c)?.s===s));
 return article(crumb('subject/'+u.n,'考试大纲 · '+name(u.n),s)+opener('大纲 '+s+'　/　'+id,topic,'先做情境判断，再回查教材。不同条件下的判断可能改变。',tools())+
 line(web('major/deep/scope/'+u.n+'/'+s.replaceAll('.','-'),'看讲解与题目')+pdf(2,q,q,'考纲题纸')+pdf(2,a,a,'考纲解析'))+
 sub(setup)+stack(quiz('s'+s,'判断以下说法',p(txt)+p(claim,'tip'),p('依据　'+proof)+para(why))+quiz('v'+s,'换个条件',p(plus),para(ans)))+
 (d.recalc.some(r=>r[1]===s)?sub('换数据再算')+deck(d.recalc.filter(r=>r[1]===s).map(t=>altRow(t)).join('')):'')+sub('对应讲义')+deck(ts.map(unitRow).join(''))+sub('整卷同考点')+markList(mocks.map(m=>mockRow(m)))+step(ix?'scope/'+groups[ix-1].s:'',ix<groups.length-1?'scope/'+groups[ix+1].s:'',href('subject/'+u.n,'本章大纲','btn mini')))
}
function syllabusFull(ans=false){
 const body=ans?d.outA:d.outline;
 const parts=body.split(/(?=<h2>)/).filter(t=>t.trim());
 return article(crumb('syllabus','考试大纲',ans?'样题解析':'公开版整理')+opener(ans?'知序 · 参考解法':'2023 版公开资料','信息系统项目管理师'+(ans?' · 样题解析':'考试大纲'),ans?'解析为教学参考。选择、案例与论文题均可先在大纲页查看题目。':'按信管网公开版本整理，末尾列校对说明。大纲中的考试形式描述请与当次官方安排一并阅读。',href(ans?'outline':'samples',ans?'返回样题':'样题解析')+printBtn())+
 line(parts.map((s,i)=>btn('jump',s.match(/<h2>(.*?)<\/h2>/)?.[1]||'来源与范围','p'+i,'mini')).join(''))+'<div class="rowGap">'+stack(parts.map((s,i)=>'<section class="card copy" id="p'+i+'">'+s+'</section>').join(''))+'</div>'+sub('继续学习')+line(href(ans?'outline':'samples',ans?'读大纲':'打开样题解析','primary')+href('syllabus','按考点练习')+href('book','按章节查讲义')))
}
function physical(i){
 const [pg,c,name0,prompt,a,why,q,ap,path]=d.physical[i-1],u=byCode.get(c),fig=d.figures.filter(t=>t[2]<=pg&&pg<=t[3]),more=d.physical.filter(t=>t[0]===pg&&t!==d.physical[i-1]);
 return article(crumb('chapter/'+u.n+'/physical',chapterLabel(u.n),'逐页默写')+opener('正文 '+pg+' 页 · 配套 PDF '+(pg+15)+' 页',name0,'对应 '+c+'　'+u.title,tools())+
 line(href('unit/'+c,'看本节讲义','btn')+web(path,'定位串讲')+pdf(4,q,q,'默写题纸')+pdf(4,ap,ap,'默写解析'))+
 sub('不翻书，先试一次')+quiz('page'+i,'第 '+pg+' 页',p(prompt),p(a,'answer')+p(why))+
 (more.length?sub('同页其他考点')+deck(more.map(t=>pageRow(t)).join('')):'')+
 (fig.length?sub('同页图表')+deck(fig.map(t=>artRow(t)).join('')):'')+siblings('page',i,788))
}
function art(i){
 const [c,title,a,b,q,r,k,id,mode,nodes,how,ask,ans,trap,v]=d.figures[i-1],u=byCode.get(c);
 return article(crumb('chapter/'+u.n+'/figures',chapterLabel(u.n),k)+opener('教材 '+range(a,b)+' 页 · 重新绘制的教学图',title,'针对教材编号整理的读图练习。可左右滑动宽图查看细节。',tools())+
 line(href('unit/'+c,'讲义 '+c)+web(v,'图表应用')+pdf(6,q,q,'练习')+pdf(6,r,r,'图解'))+
 '<div class="graphic" tabindex="0" role="region" aria-label="可横向滚动的示意图">'+atlasArt.svg(id,mode,nodes,1,tone()==='night'?'night':'day',title+'。'+nodes.join('，'))+'</div>'+
 card(summary('读图提示',p(how)))+sub('结合图示作答')+quiz('art'+i,'读图练习',p(ask),para(ans)+p(trap,'tip'))+siblings('art',i,339))
}
function work(i){
 const [n,c,pg,id,book,ask,one,two,ans,q,a,url,read]=d.works[i-1];
 return article(crumb('chapter/'+n+'/work',chapterLabel(n),'章末追问')+opener('原书第 '+pg+' 页 · '+id,book,'本页为原创追问。下方“原书对照”的字母仅对应教材原题。',tools())+
 line(href('unit/'+c,'回顾 '+c)+web(url,'看讲评')+pdf(5,q,q,'章末题纸')+pdf(5,a,a,'章末解析'))+
 sub('先写依据')+quiz('work'+i,'换一种问法',p(ask),p('第一步　'+one)+p('第二步　'+two)+p(read)+p('原书对照　'+ans,'tip'))+siblings('work',i,238))
}
function drills(kind,page){
 if(!kind)return opener('题库与项目练习','专题练习','按题型反复练，也可以按章节找回原题。',href('saved/wrong','查看待订正'))+
 grid([['drills/hint','高频清单 · 13 组','先读设问','用找茬、理论默写、计算与判断的答题方法，回查五年的案例资料。'],['drills/recite','每日默写 · 143 题','合上书，写出要点','按概念、输入工具输出、过程清单和专题辨析分组。'],['drills/evidence','案例联训 · 88 题','每个过程与目标各练一题','围绕三院转诊平台，从证据写到处理和核验。'],['drills/recalc','看图再算 · 45 组','改变条件，重新验算','每道题有原图和新的计算任务，80 个数值可以直接核对。'],['drills/case','案例 · 25 个场景','抓证据，答问题','先看材料和三个小问，试写处理办法与核验标准。'],['drills/math','计算 · 66 组','把数字算到结论','从成本绩效、关键路径到运筹学，按原理分组，逐步核对。'],['drills/studio','大纲 · 20 个方向','材料推理','用证据区分支持、反驳和依据不足。'],['drills/essay','论文 · 16 个方向','用事实支撑论点','结合真实业务背景练习审题，逐段看批注。'],['drills/process','十大管理 · 49 个过程','问清文件从哪来、交给谁','按输入、工具与技术、输出找到讲解。'],['drills/board','八大绩效域 · 39 项目标','从活动追到结果','比较目标与现状，回看相关讲义和案例。'],['drills/art','217 图 · 122 表','看图作答','查图号、表号、教材原页与对应问题。'],['drills/page','教材 730 页 · 788 道','逐页默写','从页码进入课堂，先答再核。'],['drills/work','教材 24 章 · 238 道','章末追问','按原书顺序阅读独立追问和两步解法。'],['drills/past','2022–2026 · 112 条','历年考点','标明考次与来源，练改编情境，检查易错词。'],['papers','六套模拟卷','分科训练','450 道单选、18 道案例、6 道论文。'],['english','26 篇 · 78 题','阅读与词卡','先读短文，核对证据，再换语境理解缩写。']].map(a=>tile(...a)).join(''),'three');
 const map={hint:[d.hints,highRow],recite:[d.routine,recRow],evidence:[d.evidence,evRow],recalc:[d.recalc,altRow],math:[d.calc,calcRow],case:[d.cases,caseRow],work:[d.works,workRow],art:[d.figures,artRow],page:[d.physical,pageRow],past:[d.past,pastRow],word:[d.words,wordRow],mock:[d.six,mockRow]};
 let rows=[],desc='',tools0='',intro='',cap=24;
 if(map[kind]){const [list,fn]=map[kind];rows=list.map((t,i)=>fn(t,i))}
 if(kind==='recite'){desc='34 道讲义自测，49 道输入、工具与技术、输出，10 道过程清单，50 道专题辨析。每日计划按量分配。';intro=line([1,35,84,94].map(k=>href('recite/'+k,d.routine[k-1][4])).join(''))}
 if(kind==='evidence'){desc='49 个管理过程与 39 项绩效目标各有一道独立情境题。先写三条依据，再逐项对照。';intro=line(href('evidence/1','P01 管理过程')+href('evidence/50','G01 绩效域'));cap=25}
 if(kind==='recalc'){desc='原图显示原情境的推演。根据新题设重新核算，共 80 个数值。';intro=line(href('recalc/12','T113　两条路径同时赶工')+href('drills/math','更多计算'))}
 if(kind==='hint'){desc='从 58 条公开案例考点归纳。每条材料可以进入多个专题，样本仅用来决定练习先后。';intro=card(summary('审题方法与作答示范',html(d.speed)))}
 if(kind==='case'){cap=25;desc='每组 3 问。把材料中的事实、对应原则、纠偏和验证分开写。';tools0=web('major/solutions','案例视频')}
 if(kind==='math'){
 desc='题设固定，答案按题中精度核对。在线推演支持调整数值。';tools0=web('major/lab','在线改数');
 const topics=[...new Set(d.calc.map(t=>t[2]))];
 intro=card(summary('按计算主题找题 · '+topics.length,deck(topics.map(t=>{const ids=d.calc.filter(x=>x[2]===t);return row('math/'+(1+d.calc.indexOf(ids[0])),t,ids[0][0]+(ids.length>1?' – '+ids.at(-1)[0]:''))}).join('')),true))
 }
 if(kind==='process'){
 const a=[...new Set(units.filter(z=>z.proc).map(t=>t.proc[0]))];
 cap=52;desc='每个过程对应输入、工具与技术、输出三节。展开可查条目和关联案例。';tools0=web('major/process','在线拆解');
 rows=a.map(k=>{let ts=units.filter(t=>t.proc?.[0]===k),r=ts[0].proc;return '<details class="entry"><summary>'+k+'　'+esc(r[1])+' · '+name(ts[0].n)+'</summary>'+html(ts.map(t=>'<h4>'+href('unit/'+t.c,t.c+'　'+t.title,'')+'</h4>'+p(t.proc[4].map(z=>z[0]).join('、'))).join(''))+qa(7,r[5],r[6],'过程') +qa(9,r[2],r[3],'案例联训')+jumps(evButton(k))+'</details>'})
 }
 if(kind==='board'){
 desc='8 个绩效域按 39 项预期目标拆开。选择目标，阅读绩效要点并在讲义中查题。';tools0=web('major/board','在线推演');cap=46;
 rows=targets.map(a=>{let t=units.filter(o=>o.targets?.some(x=>x[0]===a[0]));return '<details class="entry"><summary>'+a[0]+'　'+esc(a[1])+'</summary>'+deck(t.map(unitRow).join(''))+qa(8,a[2],a[3],'绩效')+qa(9,a[4],a[5],'案例联训')+jumps(evButton(a[0]))+'</details>'})
 }
 if(kind==='studio'||kind==='essay'){
 const es=kind==='essay';rows=Object.entries(d.abc).filter(([k,t])=>!es||t[3]).map(([k,t])=>zRow(k,t,es));
 desc=es?'按大纲第 5–20 项练写作。借鉴叙述方法，项目背景和量化结果要来自自己的真实经历。':'按大纲第 3–20 项和第 24、25 项组织。材料、判断、计算和简答分别核对。';
 tools0=href('sources','七项公开背景')+href(es?'drills/studio':'drills/essay',es?'练材料题':'练论文')
 }
 if(kind==='past'){
 desc='按公开资料整理题意，配独立改编题与解法。以下练习无法代表完整官方原卷。';
 intro=line([2026,2025,2024,2023,2022].map(y=>href('search/'+y,y+' 年')).join(''));tools0=web('exams','历年考点')
 }
 if(kind==='work'||kind==='page'||kind==='art'){
 desc=kind==='work'?'按原书顺序练习。字母对应教材原选项，问法和讲解为重新编写。':kind==='page'?'直接输入页数可查教材正文，例如 332。配套文件页码输入 PDF 347。':'按书中图表编号查找重绘图解。例如，输入“表 10-2”。';
 intro=card(summary('按章节跳转',grid(d.chapters.slice(0,24).map(([n,t])=>href('chapter/'+n+'/'+({work:'work',art:'figures',page:'physical'})[kind],n+'　'+t,'btn mini')).join(''),'three')))
 }
 if(kind==='word')desc='先看英文和例句，尝试说出中文释义，再核对语境。';
 if(kind==='mock')desc='每套 75 道选择题、3 道案例题与 1 道写作题。';
 return crumb('drills','专题练习',categories[kind])+opener('高项 · '+rows.length+' 项',categories[kind],desc,tools0)+intro+'<div class="rowGap">'+pager(rows,'drills/'+kind,page,cap)+'</div>'
}
function math(i){
 const [id,t,y,c,q,qb,a,ab,url,ask,why]=d.calc[i-1],u=byCode.get(c);
 return article(crumb('drills/math','计算推演',y)+opener(id+'　/　'+y,t,'列公式、代入数值、写单位，再说明结论。',tools())+line(href('unit/'+c,c+'　'+u.title,'btn mini')+web(url,'在线推演')+pdf(10,q,qb,'计算题纸')+pdf(10,a,ab,'分步推导'))+sub('题设与任务')+quiz('math'+i,'独立作答',html(ask),html(why),{hint:'写下中间步骤、结果和单位。',peek:'展开推导'})+siblings('math',i,66))
}
function caseView(i){
 const [id,title,q,qb,a,ab,url,body,qs]=d.cases[i-1];
 return article(crumb('drills/case','案例讲评',id)+opener(id+'　/　'+name(i),title,'先写事实，再说明影响与行动。每问独立核对。',tools())+
 line(href('chapter/'+i,'本章讲义')+web(url,'看逐问讲解')+pdf(10,q,qb,'案例题纸')+pdf(10,a,ab,'案例讲评'))+
 sub('项目材料')+card(html(body))+sub('材料能支持哪些判断')+stack(qs.map(([t,ans],j)=>quiz('case'+i+'_'+j,'第 '+(j+1)+' 问',p(t.split('　').slice(1).join('　')||t),html(ans))).join(''))+siblings('case',i,25))
}
function studio(n,essay=false){
 const x=d.abc[n],b=d.studio[n],key=essay?'essay':'studio',extra=essay?href('studio/'+n,'练同题案例'):x[3]?href('studio/'+n+'/essay','看同题论文'):'',curr=Object.keys(d.abc).filter(k=>!essay||d.abc[k].length===6).map(Number),idx=curr.indexOf(n),link=k=>'studio/'+k+(essay?'/essay':'');
 return article(crumb('drills/'+key,categories[key],name(n))+opener('大纲 '+n+' · '+name(n),x[essay?3:0],essay?'示范采用虚构项目。请结合自己的经历作答，去掉敏感信息。':'根据材料先做判断、计算，再写简答。',tools())+
 line(extra+href('sources','背景与出处','btn mini')+href('chapter/'+n,'本章讲义','btn mini')+(essay?pdf(11,b[2],b.at(-1),'批注范文'):pdf(11,b[0],b[0],'材料题纸')+pdf(11,b[1],b[1],'案例解析')))+sub(essay?'审题与构思':'阅读材料')+
 quiz(key+n,essay?'先写提纲或正文':'材料练习',html(x[essay?4:1]),html(x[essay?5:2]),{long:essay,peek:essay?'查看逐段示范与批注':'核对材料与解法',hint:essay?'用脱敏经历写出项目约束、选项、决定、效果和反思。':'按 A–D 逐项作答，标出依据，再写计算与简答。'})+step(idx?link(curr[idx-1]):'',idx+1<curr.length?link(curr[idx+1]):''))
}
function past(i){
 const [year,season,headline,subject,kind,source,url,summary0,question,options,key,ans,trap,q,a,codes]=d.past[i-1];
 return article(crumb('drills/past','历年考点',year+' 年')+opener(year+' 年'+season+'　/　'+subject,headline,'第 '+three(i)+' 条　·　'+kind+'　·　独立改编练习',tools())+
 line(web(url,'来源 · '+source)+pdf(12,q,q,'题纸')+pdf(12,a,a,'解析'))+sub('公开资料中的问法')+card(p(summary0))+
 sub('新情境独立作答')+quiz('past'+i,'改编练习',p(question),para(ans)+p(trap,'tip'),{long:subject==='论文'})+sub('回到相关章节')+chLinks(codes)+siblings('past',i,112))
}


function papers(){
 return opener('三科原创模拟卷','整卷训练','每套含 75 道单选、3 道案例、1 道论文。随身版可分题练习，限时交卷使用在线考场。',web('major/full','在线考场','primary')+href('drills/mock','题号索引'))+
 grid(d.sets.map(([a,b,c,e],i)=>{
  const ids=d.six.map((t,j)=>t[0]===i+1?'mock'+(j+1):null).filter(Boolean),done=ids.filter(id=>memory.records[id]).length;
  return card(label('第 '+(i+1)+' 套',d.papers[i],done+' / 79 已核对')+line(href('paper/'+(i+1),'按科练习','primary')+href('mock/'+(79*i+1),'第 1 题'))+qa(13,a,c,'整卷',b,e))
 }).join(''))+sub('怎么用')+card(p('整卷作答前只打印题本。每套的选择题、案例和论文都独立编号，网上的限时答卷与本页进度分开保存。')+p('案例和论文按给出的参考点自评。练习分值、难度、模拟背景和示范答案均为教学设计。','sub'))
}
function paper(n,mode='subject'){
 const ids=d.six.filter(t=>t[0]===n&&((mode==='subject'&&t[1]<=75)||(mode==='case'&&t[1]>=76&&t[1]<=78)||(mode==='write'&&t[1]===79)));
 const allq=ids.map(t=>d.six.indexOf(t)+1),got=allq.filter(i=>memory.records['mock'+i]),good=got.filter(i=>memory.records['mock'+i].ok),b=d.sets[n-1],idx=allq.find(i=>!memory.records['mock'+i])||allq.find(i=>!memory.records['mock'+i].ok)||allq[0];
 return crumb('papers','六套模拟卷','卷 '+n)+opener('整卷训练　/　第 '+n+' 套',d.papers[n-1],'本组已答 '+got.length+' / '+ids.length+'，'+(mode==='subject'?'答对 ':'自评掌握 ')+good.length+' 项。',web('major/full/paper/'+n,'在线整卷')+tools())+
 line([['subject','综合知识'],['case','案例分析'],['write','论文']].map(([key,t])=>cond(mode===key,'paper/'+n+'/'+key,t)).join('')+href('mock/'+idx,'开始这组练习','primary'))+
 qa(13,b[0],b[2],'整卷',b[1],b[3])+sub('题号定位')+
 (mode==='subject'?'<div class="dayGrid">'+ids.map((t,i)=>href('mock/'+allq[i],String(t[1])+(memory.records['mock'+allq[i]]?.ok?' ✓':memory.records['mock'+allq[i]]?' · 错':''),'btn'+(memory.records['mock'+allq[i]]?.ok?' on':''))).join('')+'</div>':'')+
 sub(mode==='subject'?'综合知识':mode==='case'?'案例分析':'写作题')+markList(ids.map(z=>mockRow(z)))+siblings('paper',n,6)
}
function mock(i){
 const [n,num,codes,q,qp,ap,options,ans,why,url,qhtml,ahtml]=d.six[i-1],mode=num<=75?'subject':num===79?'write':'case',p0='paper/'+n+'/'+mode,title='卷 '+n+' · '+tPaper(num);
 return article(crumb(p0,'第 '+n+' 套 · '+d.papers[n-1],tPaper(num))+opener('模拟练习　/　'+title,options?'综合知识 · 单选':q,'原创试题，核对后可回看对应章节。',tools())+
 line(web(url,'在线练习')+pdf(13,qp,qp,'题纸')+pdf(13,ap,ap,'解析'))+sub(options?'选出最符合题意的一项':mode==='case'?'根据材料作答':'写作题')+
 quiz('mock'+i,title,options?p(q):html(qhtml),options?para(why):html(ahtml),{long:!options,peek:mode==='write'?'核对提纲与评分点':'查看参考解法'})+
 card(summary('回到对应教材小节',chLinks(codes)),'rowGap')+step(num>1?'mock/'+(i-1):'',num<79?'mock/'+(i+1):'',href(p0,'本卷题号','btn mini')))
}
function english(){
 const heads=d.words.map(t=>t[2]),dup=['PDM','FF','PV','ES','RBS','EDM','CR','PPM'];
 return opener('考试大纲 26.1、26.2','专业英语精读','26 篇项目短文配 78 道选择题与 372 张词卡，覆盖教材各章和两项大纲补充。',href('drills/word','查全部词卡')+web('major/deep/terms','在线精读'))+
 grid(card('<div class="eyebrow">PDM · 一词两义</div><h2>先看动作，再认缩写</h2>'+p('框里写活动、箭头表示依赖，PDM 指什么？工作对象换成图纸、零件清单和版本号呢？','sub')+line(href('passage/10','读进度网络','primary')+href('passage/23','读图纸管理')+href('search/PDM','对照词卡')))+card('<div class="eyebrow">8 组缩写</div><h2>换到另一个语境</h2>'+line(dup.map(s=>href('search/'+encodeURIComponent(s),s,'btn mini')).join(''))+jumps(pdf(14,119,120,'缩写辨析')+pdf(14,121,121,'速查答案'))))+
 sub('26 篇阅读',href('days','按量学词 →',''))+deck(d.english.map(langRow).join(''))
}
function passage(i){
 const [n,en,t,body,zh,questions,q,a,url]=d.english[i-1],xs=d.words.filter(o=>byCode.get(o[0]).n===i);
 return article(crumb('english','专业英语',name(n))+opener('G'+two(n)+'　/　'+name(n),en,'先读英文，按文中证据作答，再展开中文意译。',tools())+
 line(web(url,'在线精读')+href('chapter/'+n,'对应章节','btn mini')+pdf(14,q,q,'短文题纸')+pdf(14,a,a,'短文解析'))+
 sub('阅读材料')+card('<p lang="en" style="font-size:1.1rem">'+esc(body)+'</p><div class="rowGap">'+summary('中文意译',p(zh))+'</div>')+
 sub('请选择')+stack(questions.map(([q,o,ans,quote,h,why],j)=>quiz('passage'+i+'_'+j,'Question '+(j+1),p(q),p(h,'answer')+p(quote,'tip')+p(why))).join(''))+
 sub('本章词卡 · '+xs.length)+markList(xs.map(x=>wordRow(x)))+siblings('passage',i,26))
}
function word(i){
 const [c,ref,s,zh,full,ex,eg,h,pn]=d.words[i-1],u=byCode.get(c),other=d.words.filter((a,j)=>a[2].toLowerCase()===s.toLowerCase()&&j!==i-1);
 return article(crumb('english','双语词卡',name(u.n))+opener('词卡 '+three(i)+'　/　'+ref,s,'根据例句回想词义，再翻面核对。',tools())+
 line(href('passage/'+u.n,'读本章短文','btn mini')+pdf(14,pn,pn,'双语词卡'))+
 sub('语境')+quiz('word'+i,'它在这句话中是什么意思？','<p lang="en" style="font-size:1.13rem">'+esc(ex)+'</p>','<h3>'+esc(zh)+'</h3>'+p(full,'answer')+p(eg)+p(h,'tip')+href('unit/'+c,'回顾 '+c+'　'+u.title,'btn mini'),{silent:true,peek:'翻面看词义'})+
 (other.length?sub('同一缩写，换个环境')+deck(other.map(a=>wordRow(a)).join('')):'')+siblings('word',i,372))
}
function plan(n,day){
 const items=d.days[n],row=items[day-1],units0=row[1].map(c=>byCode.get(c)),pages=d.physical.filter(t=>row[1].includes(t[1])),abc=units0.filter(t=>t.s).map(t=>t.s),before=new Set(items.slice(0,day-1).flatMap(t=>t[1]).map(c=>byCode.get(c).s)),sc=groups.filter(g=>abc.includes(g.s)&&!before.has(g.s)),en=row[2],txts=row[3],ws=[...new Set(units0.flatMap(t=>Array.from({length:t.ws[1]-t.ws[0]+1},(_,i)=>t.ws[0]+i)))].sort((a,b)=>a-b),ids=row[1].map(c=>'u'+c),done=ids.filter(k=>memory.records[k]?.ok).length,pending=units0.find(t=>!memory.records['u'+t.c]?.ok)||units0[0];
 const ranges=[];for(const p of ws){let curr=ranges.at(-1);if(curr&&p===curr[1]+1)curr[1]=p;else ranges.push([p,p])}
 const old=items.filter((t,j)=>[1,3,7,14,30].includes(day-j-1)).reverse();
 return opener(n+' 天计划　/　第 '+day+' 天',row[0],units0.length+' 项新课，已答对 '+done+' 道随堂辨析。新词 '+en.length+' 张，理论默写 '+cardIndex(n)[day-1].length+' 道。',cond(n===30,'days/30/'+(n===30?day:1),'30 天强化')+cond(n===60,'days/60/'+(n===60?day:1),'60 天稳步')+printBtn())+
 card(summary('切换日期 · '+day+' / '+n,'<div class="dayGrid">'+items.map(([t,cs],j)=>cond(day===j+1,'days/'+n+'/'+(j+1),String(j+1)+(cs.every(c=>memory.records['u'+c]?.ok)?' ✓':''))).join('')+'</div>')+
 line(href('unit/'+pending.c,'学 '+pending.c,'primary')+href('sheet/'+n+'/'+day,'今日闭卷卷面','btn mini')+web(row[4],'对照在线计划')+ranges.map(a=>pdf(1,...a)).join(''))+'<div class="rowGap">'+summary('按今日小节选印',sheetTable(mapSheets(units0,true)))+'</div>')+
 sub('先读讲义，再做辨析')+deck(units0.map(t=>detailsLink('unit/'+t.c,t.c,t.title,statuses('u'+t.c),t.theme)).join(''))+
 (sc.length?sub('本日新考点 · '+sc.length)+card(summary('做判断与换条件追问',deck(sc.map(scopeRow).join('')))):'')+
 (pages.length?sub('按页加练 · '+pages.length)+card(summary('查看逐页题',deck(pages.map(t=>pageRow(t)).join('')))):'')+
 sub('每日理论默写')+deck(cardIndex(n)[day-1].map(j=>recRow(d.routine[j],j)).join(''))+sub('按量学英语')+stack((txts.length?deck(txts.map(k=>langRow(d.english[k-1])).join('')):'')+deck(en.map(j=>wordRow(d.words[j],j)).join('')))+
 (old.length?sub('间隔复习')+stack(old.map(day0=>card(summary('复习第 '+(items.indexOf(day0)+1)+' 天的 '+day0[2].length+' 张词卡',deck(day0[2].map(j=>wordRow(d.words[j],j)).join(''))))).join('')):'')+
 siblings('days/'+n,day,n)
}
const bookTips=[
 ['第 4 版教程全章讲义和练习导读','大纲与索引',3,13,'项目管理概论',123,151,'十大管理',163,419,'绩效域',420,458,'大纲补充',586,591],
 ['271 组判断、换条件追问和 45 道看图再算','章前导读',3,28,'判断题纸',29,171,'分题解析',172,314,'口头检查',315,318,'看图再算',319,333,'看图解析',334,341],
 ['429 道辨析单选，逐题核查易错点','答题记录',3,3,'题纸',4,100,'速查答案',101,101,'解析',102,198],
 ['按教材第 1–730 页组织的 788 道默写题','默写题纸',4,207,'核对页',209,412],
 ['238 项按原教材题序整理的练习与讲解','题纸',4,92,'解析',94,182],
 ['按原书编号重绘的 217 张图和 122 张表','练习纸',4,97,'图解',98,436,'附表',437,445],
 ['49 个过程的 667 项输入、工具与技术、输出','线索题纸',5,53,'详解',54,234,'交接与索引',235,260],
 ['8 个绩效域与 39 项预期目标','导读',4,11,'题纸',12,50,'图解',51,89,'复述与论文',90,98],
 ['每个管理过程与绩效目标各练一题','题纸',4,52,'解析',54,141],
 ['25 个案例与 66 组计算题，按题号核对','案例题纸',6,30,'计算题纸',31,96,'案例解法',97,121,'计算推导',122,220],
 ['20 个材料方向、16 篇批注与 96 道练笔','公开背景',3,4,'题纸',5,24,'解析',25,44,'范文',45,108,'分段练笔',109,113,'分解与进度',114,115,'个人记录',116,118],
 ['历年考点改编、基础英语和练笔','过程和绩效域',3,26,'案例与计算',27,30,'近五年改编',31,87,'英语与职业道德',88,112,'写作',113,138,'核对',139,233],
 ['每套综合、案例和论文三科齐全','整卷题本',5,124,'分卷解析',125,196,'考纲与订正',197,208],
 ['26 篇阅读、78 道选择和 372 张词卡','答题卡',3,3,'短文题本',5,30,'解析',31,56,'词卡',57,118,'缩写对照',119,120,'答案',121,121]
];
const relatedBooks=['book','syllabus','book','drills/page','drills/work','drills/art','drills/process','drills/board','drills/case','drills/math','drills/studio','drills/past','papers','english'];
function shelf(k){
 const show=([title,n],j)=>{const b=j+1,a=bookTips[j],segs=[];for(let i=1;i<a.length;i+=3)segs.push(pdf(b,a[i+1],a[i+2],a[i]));
 return card(label('第 '+two(b)+' 册',title,n+' 页')+p(a[0],'sub')+line((files?'<a href="'+bookFile(b)+'" target="_blank" rel="noopener" class="btn">打开全册</a>':'')+href(relatedBooks[j],'随身练习','btn')+(files?'<a href="'+bookFile(b)+'" download class="btn mini">保存</a>':''))+jumps(segs.join('')),'book')};
 return opener('高项 A4 资料','讲义架','14 册共 3,573 页，先选题纸再看解析。页码以 PDF 阅读器显示为准。',href('print/6','按章选印','primary')+href('info','使用方法')+printBtn())+
 p(files?'先解压整个轻量包。点页码会打开相应分册，部分阅读器需要手动输入页码。':'当前是独立 HTML。灰色标签给出轻量包中的册号和页码，网页内容可直接阅读。请解压轻量包后使用其中的目录跳转 PDF。','note')+
 (k?sub('第 '+two(k)+' 册',href('shelf','返回全部'))+show(vols[k-1],k-1):'<div class="rowGap">'+grid(vols.map(show).join(''))+'</div>')
}
function usage(){return article(opener('高项随身讲义','使用方法','资料可在本地浏览。带 ↗ 的链接需要网络。',href('home','回到开始'))+
 stack(card('<h2>怎样开始</h2>'+html(p('第一次学可从第 6 章的项目与运营开始，再看第 8–17 章的十大管理和第 18 章的八大绩效域。选择 60 天稳步或 30 天强化，一天的任务可以分几次完成。')+p('学完讲义先做辨析，再写判断依据。选择题点选后核对，主观题自行对照参考答案。只展开解析不计作答。“重新作答”保留旧成绩，下一次提交或自评后更新。')+p('历年资料依据考生回忆和公开整理，练习均经过改编。模拟卷、课程情境和七组训练项目为原创教学材料，论文请使用自己的脱敏经历。')))+
 card('<h2>查页码、题号和缩写</h2>'+html(p('输入 332 或“教材 332 页”查正文。阅读器中的第 347 页请搜“PDF 347”。本书正文印刷第 1 页与下载版 PDF 第 16 页对应。')+p('可试 10.7.2、考纲 10.7、PDM、T113、J65、图 10-14、表 10-2 或“第 3 卷 第 5 题”。编号和词卡在前，其他匹配内容在后。图表在小屏幕上可以横向滑动。'))+line(href('search/J65','赶工费 J65')+href('search/PDM','PDM')+href('shelf','讲义架')))+
 card('<h2>离线文件与学习记录</h2>'+html(p('一个 HTML 文件即可查看随身课程。PDF 专册在轻量压缩包内，需先完整解压再打开其中的目录。这里的页码仅用于选印，题纸可能包含相邻练习。视频及限时整卷练习可在私人站点或完整离线版使用。')+p('当前随身版的草稿、收藏与作答仅存本机浏览器。文件路径、隐私模式和手机文件预览都可能影响保存。请及时导出随身备份，可在另一个随身版中合并。与完整版应用的备份格式不同。'))+
 line(href('saved','管理进度')+web('major','私人课堂')+web(d.source,'教材链接')))+
 card('<h2>依据和边界</h2>'+html(p('教材为清华大学出版社《信息系统项目管理师教程》第 4 版。大纲按信管网公开版整理，保留考试说明、三科范围与 8 道样题，另附参考讲解。详细表述、原书习题和最新要求请以原书及官方通知为准。'))+
 line(href('outline','查大纲')+href('sources','项目背景')+href('drills/past','查考点来源')))))}


function spans(pages){
 const set=[...new Set(pages)].filter(t=>Number.isInteger(t)&&t>0).sort((a,b)=>a-b);
 let out=[];for(const a of set){let last=out.at(-1);if(last&&a===last[1]+1)last[1]=a;else out.push([a,a])}return out
}
const interval=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function mapSheets(rows,exact=false){
 const keys=new Set(rows.map(t=>t.c)),c=new Set(rows.map(t=>t.n)),sel=ls=>ls.filter(t=>keys.has(t[1])),w=sel(d.physical),fig=d.figures.filter(t=>keys.has(t[0])),chapters=d.works.filter(t=>exact?keys.has(t[1]):c.has(t[0])),ts=rows.filter(t=>t.test).map(t=>t.test),proc=rows.filter(t=>t.proc).map(t=>t.proc),target=rows.flatMap(t=>t.targets||[]),groups=d.calc.filter(t=>keys.has(t[3])),eng=exact?[]:d.english.filter(t=>c.has(t[0])),cases=exact?[]:d.cases.filter((t,i)=>c.has(i+1)),caseStudy=exact?[]:Object.entries(d.studio).filter(([k])=>c.has(+k)).map(t=>t[1]);
 const all=[
  [1,'精讲',rows.flatMap(t=>interval(...t.ws)),[]],
  [2,'考纲判断',ts.map(t=>t[10]),ts.map(t=>t[11])],
  [3,'辨析',rows.map(t=>t.check[5]),rows.map(t=>t.check[6])],
  [4,'逐页默写',w.map(t=>t[6]),w.map(t=>t[7])],
  [5,'章末追问',chapters.map(t=>t[9]),chapters.map(t=>t[10])],
  [6,'图表',fig.map(t=>t[4]),fig.map(t=>t[5])],
  [7,'过程',proc.map(t=>t[5]),proc.flatMap(t=>[t[6],...t[4].map(f=>f[1])])],
  [8,'绩效域',target.map(t=>t[2]),target.map(t=>t[3])],
  [9,'案例联训',[...proc.map(t=>t[2]),...target.map(t=>t[4])],[...proc.map(t=>t[3]),...target.map(t=>t[5])]],
  [10,'项目问答',cases.flatMap(t=>interval(t[2],t[3])),cases.flatMap(t=>interval(t[4],t[5]))],
  [10,'计算',groups.flatMap(t=>interval(t[4],t[5])),groups.flatMap(t=>interval(t[6],t[7]))],
  [11,'案例材料',caseStudy.map(t=>t[0]),caseStudy.map(t=>t[1])],
  [11,'论文章节',caseStudy.filter(t=>t.length>2).flatMap(t=>interval(t[2],t.at(-1))),[]],
  [12,'历年改编',d.past.filter(q=>q[15].some(k=>keys.has(k))).map(q=>q[13]),d.past.filter(q=>q[15].some(k=>keys.has(k))).map(q=>q[14])],
  [13,'整卷单选',d.six.filter(t=>t[1]<76&&keys.has(t[2][0])).map(t=>t[4]),d.six.filter(t=>t[1]<76&&keys.has(t[2][0])).map(t=>t[5])],
  [14,'英文阅读',eng.map(t=>t[6]),eng.map(t=>t[7])],
  [14,'双语词卡',d.words.filter(t=>keys.has(t[0])).map(t=>t[8]),[]]
 ];
 return all.filter(([n,t,a])=>a.length).map(([n,t,a,b])=>[n,t,spans(a),spans(b)])
}
const sheettext=arr=>arr.map(([a,b])=>a===b?String(a):a+'-'+b).join(', ');
const readyPrint=(n,r)=>r.length?(files?r.map(([a,b])=>'<a href="'+bookFile(n)+'#page='+a+'" target="_blank" rel="noopener" aria-label="'+esc(vols[n-1][0]+'第'+range(a,b)+'页')+'">'+(a===b?a:a+'-'+b)+'</a>').join(', '):esc(sheettext(r))):'—';
function sheetTable(sheets,tit=''){
 const cnt=sheets.reduce((sum,[n,t,a,b])=>sum+a.concat(b).reduce((s,[x,y])=>s+y-x+1,0),0);
 return '<div class="copy sheetmap">'+(tit?'<h3>'+esc(tit)+'</h3>':'')+p('各列为分册 PDF 页码。按需选页，逗号分隔不连续区间。一页可能包含邻题。','sub')+
 '<div class="table"><table><thead><tr><th>分册 · 内容</th><th>讲义或题纸</th><th>解析</th></tr></thead><tbody>'+sheets.map(([n,t,a,b])=>'<tr><th>'+two(n)+'　'+esc(t)+'</th><td>'+readyPrint(n,a)+'</td><td>'+readyPrint(n,b)+'</td></tr>').join('')+'</tbody></table></div></div>'
}
function matrix(n){
 const us=units.filter(t=>t.n===n),sheets=mapSheets(us),page=us[0].p?range(n===1?1:us[0].p,us.at(-1).e):'';
 return article(crumb('shelf','讲义架','按章选印')+opener('按章选印　/　'+(n<25?'原书第 '+page+' 页':'大纲补充'),chapterLabel(n),'下方给出本章涉及的分册及印刷范围。课堂用书、题纸和解析可分开选印。',printBtn()+href('chapter/'+n,'本章讲义','btn mini'))+
 card(summary('切换章节',grid(d.chapters.map(([k,t])=>cond(n===k,'print/'+k,two(k)+'　'+t)).join(''),'three')),'noprint')+
 sub('分册页码')+card(sheetTable(sheets)+summary('核对册号',html('<ol>'+vols.map(([v])=>'<li>'+esc(v)+'</li>').join('')+'</ol>')))+
 siblings('print',n,26))
}
function quickForm(n,k,a=false){
 const day=d.days[n][k-1],qs=day[1].map(c=>byCode.get(c)),cap='sheet/'+n+'/'+k;
 let conds=day[1].map(c=>byCode.get(c).s).filter(Boolean),seen=new Set(d.days[n].slice(0,k-1).flatMap(s=>s[1]).map(c=>byCode.get(c).s)),trails=groups.filter(t=>conds.includes(t.s)&&!seen.has(t.s));
 const cards=day[2].map(i=>d.words[i]);
 return article(crumb('days/'+n+'/'+k,'返回第 '+k+' 天学习',a?'核对':'闭卷练习')+opener('高项 · '+n+' 天计划　/　第 '+k+' 天',day[0]+' · '+(a?'参考答案':'闭卷小测'),qs.length+' 道辨析，'+trails.length+' 道判断，'+cards.length+' 张英文词卡。'+(a?'按编号找回讲义和解析。':'建议先打印本页作答，再打开参考答案。'),href(cap+(a?'':'/answers'),a?'返回空白卷':'核对答案','btn mini')+printBtn())+
 (!a?p('日期　____________　　　辨析　____ / '+qs.length+'　　　判断　____ / '+trails.length+'　　　词卡　____ / '+cards.length,'tip'):'')+
 sub('一　单项选择')+stack(qs.map((t,i)=>{const [q,opts,ans,why]=t.check;return '<section class="paperQ">'+
 '<div class="between"><b>'+(i+1)+'．'+(a?esc(t.title):esc(q))+'</b>'+href('unit/'+t.c,t.c,'small noprint')+'</div>'+
 (a?p(String.fromCharCode(65+ans)+'　'+opts[ans],'answer')+p(why):opts.map((s,j)=>p(String.fromCharCode(65+j)+'　'+s)).join(''))+'</section>'}).join(''))+
 (trails.length?sub('二　判断并写出依据')+stack(trails.map((t,j)=>{const [id,topic,setup,txt,claim,y,proof,why]=t.test;return '<section class="paperQ">'+
 '<div class="between"><b>'+(j+1)+'．'+esc(setup)+'</b>'+href('scope/'+t.s,id,'small')+'</div>'+(a?p((y?'成立。':'不成立。')+proof,'answer')+para(why):p(txt)+p('说法　'+claim)+p('判断及依据　________________________________'))+'</section>'}).join('')):'')+
 sub((trails.length?'三':'二')+'　根据用法填写词义')+stack(cards.map(([c,r,k,zh,full,ex,eg,why],j)=>'<section class="paperQ"><b>'+(j+1)+'．'+esc(k)+'</b>'+(a?p(zh+' · '+full,'answer')+p(eg)+p(why):p(ex)+p('中文义　__________________'))+'</section>').join(''))+
 '<div class="noprint">'+sub('继续')+line(href(cap+(a?'':'/answers'),a?'重新作答':'看答案','primary')+href('days/'+n+'/'+k,'回到学习计划')+(k<n?href('sheet/'+n+'/'+(k+1),'下一天题纸'):''))+'</div>')
}


const evBy=new Map(d.evidence.map((e,i)=>[e[0],i])),cardIndex=n=>{if(!cardPlans.has(n)){
 const L=Array.from({length:n},()=>[]),ids=[...d.routine.keys()];
 const chapters=[...new Set(d.days[n].flatMap(t=>t[1].map(c=>byCode.get(c).n)))];ids.sort((x,y)=>chapters.indexOf(d.routine[x][1])-chapters.indexOf(d.routine[y][1]));
 for(let k=0;k<n;k++)L[k]=ids.slice(Math.floor(k*ids.length/n),Math.floor((k+1)*ids.length/n));
 cardPlans.set(n,L)
}return cardPlans.get(n)},cardPlans=new Map();
d.evidence.forEach((o,j)=>graded('evidence'+(j+1),'evidence/'+(j+1),o[0]+'　'+o[6]));
d.routine.forEach((o,j)=>graded('recite'+(j+1),'recite/'+(j+1),'默写 '+three(j+1)+'　'+o[2]));
d.hints.forEach((o,j)=>graded('hint'+(j+1),'hint/'+(j+1),'高频练习 '+o[0]));
d.recalc.forEach((o,j)=>graded('recalc'+(j+1),'recalc/'+(j+1),o[0]+'　换条件 · '+o[2]));
const evRow=(v,i=d.evidence.indexOf(v))=>detailsLink('evidence/'+(i+1),v[0],v[6],statuses('evidence'+(i+1)),v[4]+(v[4]!==v[5]?' · '+v[5]:''));
const altRow=(v,i=d.recalc.indexOf(v))=>detailsLink('recalc/'+(i+1),v[0],v[2],v[5].length+' 个数 · '+statuses('recalc'+(i+1)),'大纲 '+v[1]+' · '+groups.find(t=>t.s===v[1]).test[1]);
const recRow=(v,i=d.routine.indexOf(v))=>detailsLink('recite/'+(i+1),three(i+1),v[2],statuses('recite'+(i+1)),v[4]+' · '+v[0]);
const highRow=(v,i=d.hints.indexOf(v))=>detailsLink('hint/'+(i+1),two(i+1),v[0].slice(3),statuses('hint'+(i+1)),v[1]);
const evButton=(id)=>href('evidence/'+(evBy.get(id)+1),id+'　'+d.evidence[evBy.get(id)][6],'btn mini');
function strong(i){
 const [key,c,n,s,lab,focus,title,prompt,points,error,more,pair,q,a,url]=d.evidence[i-1];
 return article(crumb('drills/evidence','案例联训',lab)+opener('案例联训　/　'+key,title,'三院转诊平台 · 模拟案例，条件以本题为准。',tools())+
 line(href('unit/'+c,'找讲义','btn mini')+href('scope/'+s,'考纲 '+s,'btn mini')+web(url,'逐点核对')+pdf(9,q,q,'题纸')+pdf(9,a,a,'解法'))+
 sub('先写三条有依据的判断')+
 quiz('evidence'+i,'分析项目记录',p(prompt),p(focus,'answer')+html('<ol>'+points.map((t,j)=>'<li>'+plain(t)+summary('展开理由',para(more[j]))+'</li>').join('')+'</ol>')+p(error,'tip'),{hint:'写出题干中的证据，再写判断、处理和验证方法。'})+
 sub('换一个观察角度')+deck(pair.map(k=>evRow(d.evidence[evBy.get(k)])).join(''))+siblings('evidence',i,88))
}
function recall(i){
 const [label,n,prompt,answer,category]=d.routine[i-1],pu=units.find(t=>t.proc?.[1]===label);
 return article(crumb('drills/recite','每日默写',category)+opener('第 '+three(i)+' 题　/　'+name(n),label,'先合上参考要点，尽量按考试用语写出完整条目。',tools())+
 line(href('chapter/'+n,'本章讲义')+(pu?href('unit/'+pu.c,'看具体过程'):'')+href('subject/'+n,'大纲与判断题'))+
 sub('闭卷练习')+quiz('recite'+i,category,p(prompt),para(answer),{hint:'按条分行写下关键词。',peek:'核对要点'})+
 siblings('recite',i,143))
}
function priority(i){
 const [label,stamp,what,why,refs,n]=d.hints[i-1];
 return article(crumb('drills/hint','高频清单',two(i))+opener('案例复习 · '+stamp,label.slice(3),'按公开资料和考生回忆归纳。样本中同一条考点可能用于多组。',tools())+
 line(href('chapter/'+n,'回看 '+name(n))+href('case/'+n,'本章案例'))+
 sub('先列一个得分框架')+quiz('hint'+i,'闭卷检查',p('遇到“'+label.slice(3)+'”的题目，你会先写哪些理论条目？再写出一种易错做法。'),p(what)+p('常见失分　'+why,'tip'))+
 sub('五年考点与改编题')+deck(refs.map(seq=>pastRow(d.past[seq-1],seq-1)).join(''))+siblings('hint',i,13))
}
function numericForm(i){
 const [id,s,t,setup,q,steps,answer,qpage,apage,v,svg]=d.recalc[i-1],r='recalc'+i,record=memory.records[r],value=memory.drafts[r]?.txt||'';
 const old=value.split('\n'),flds=steps.map(([l,u,num,help],j)=>'<label class="numField"><span>'+esc(l)+'</span><span class="inputPair"><input type="text" maxlength="30" inputmode="decimal" autocomplete="off" data-calc="'+j+'" value="'+esc(old[j]||'')+'" aria-label="'+esc(l+'，单位'+u)+'"><b>'+esc(u)+'</b></span><span class="numMark small" aria-live="polite"></span></label>').join('');
 return article(crumb('drills/recalc','看图再算',id)+opener(id+'　/　大纲 '+s,t,'先看原情境，再按变化后的条件重新求解。',tools())+
 line(href('scope/'+s,'先看原问题','btn mini')+web(v,'在线推演')+pdf(2,qpage,qpage,'图题')+pdf(2,apage,apage,'核对页'))+
 sub('原题图解')+card(p(setup)+'<div class="altFigure">'+svg+'</div>')+
 sub('改变条件')+card(p(q)+p('按右侧单位填数，百分数按 100 为满值。可用小数，时刻也可写成 11:30。','sub')+
 '<div data-calc-set="'+i+'" class="numSet">'+flds+'</div><div class="line noprint">'+btn('checkNumber','核对数值',i,'primary')+btn('clearNumber','清空重算',i)+'<span role="status" id="calcStatus" class="small">'+(record?'上次记录 · '+statuses(r):'')+'</span></div>')+
 '<div class="rowGap">'+quiz(r,'推导与订正','<p>把分母、单位和计算过程也说出来。可以直接核对上方数值，或只看参考推导。</p>',para(answer)+html('<ol>'+steps.map(([l,u,num,h])=>'<li>'+esc(l)+'　<b>'+num+' '+esc(u)+'</b>。'+esc(h)+'</li>').join('')+'</ol>'),{silent:true,peek:'展开完整推导',calculated:true})+'</div>'+
 siblings('recalc',i,45))
}
function numParse(s,u){
 const v=String(s).normalize('NFKC').trim().replace(/[−﹣]/g,'-').replace(/。/g,'.'),tm=u==='时刻'&&v.match(/^(\d{1,3}):([0-5]\d)$/);
 if(tm)return +tm[1]+(+tm[2])/60;
 const str=u==='%'?v.replace(/%$/,''):v;
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(str))return null;
 const n=Number(str);return Number.isFinite(n)?n:null
}
function numHandler(i,reset){
 const inputs=$$('[data-calc]'),vals=inputs.map(x=>x.value),steps=d.recalc[i-1][5],key='recalc'+i;
 if(reset){
  for(const x of inputs){x.value='';x.setAttribute('aria-invalid','false')}
  $$('.numMark').forEach(x=>x.textContent='');memory.drafts[key]={txt:'',ts:dateNow()};revealMap.delete(key);replayMap.add(key);updateQuiz(key);save();$('#calcStatus').textContent='已清空输入，保留上次记录';inputs[0].focus();return
 }
 const hits=steps.map(([l,u,a],j)=>{
  const n=numParse(vals[j],u);return n===null?null:Math.abs(n-a)<.00500001
 });
 hits.forEach((ok,j)=>{const x=inputs[j];x.setAttribute('aria-invalid',String(!ok));x.closest('label').querySelector('.numMark').textContent=ok===null?'请填写有效数字':ok?'正确':'请检查'});
 if(hits.includes(null)){$('#calcStatus').textContent='填完所有数值再核对，本次不计分';inputs[hits.indexOf(null)].focus();return}
 const n=hits.filter(Boolean).length;$('#calcStatus').textContent='正确 '+n+' / '+hits.length;
 memory.drafts[key]={txt:vals.join('\n'),ts:dateNow()};setGrade(key,null,n===hits.length)
}


const lookupRows=[];
function buildIndex(){
 const add=(k,group,title,detail,kw=[],direct=[])=>{const words=clean(flat(kw)),raw=clean(title),label=clean(detail),keys=direct.map(clean);lookupRows.push({k,group,title,detail,words,raw,label,keys})};
 d.chapters.forEach(([n,t])=>add('chapter/'+n,'教程',chapterLabel(n),n<25?'全章课程与练习':'大纲独立列项',[t],['第'+n+'章',t]));
 d.words.forEach(([c,ref,k,zh,long,ex,eg],i)=>add('word/'+(i+1),'词卡',k+'　'+zh,'词卡 '+three(i+1)+' · '+ref+' · '+c,[long,ex,eg],[k,zh,long,'词卡'+(i+1)]));
 units.forEach(t=>add('unit/'+t.c,'讲义',t.c+'　'+t.title,t.theme,[t.explain,t.detail,t.theme,t.story,t.attention,t.ask,t.extra,t.proc?.[1],t.proc?.[4].map(a=>a[0]),t.targets?.map(a=>a[1])],[t.c,t.title,t.proc?.[0]||'',...(t.targets?.map(a=>a[0])||[])]));
 groups.forEach(t=>add('scope/'+t.s,'大纲',t.s+'　'+t.test[1],t.test[0]+' · '+t.test[2],[t.test[3],t.test[4],t.test[7]],[t.s,'考纲'+t.s,'大纲'+t.s,t.test[0],t.test[1]]));
 d.routine.forEach((t,i)=>add('recite/'+(i+1),'默写',t[2],t[0]+' · '+t[4],[t[1],t[0]],['默写'+(i+1),'默写'+three(i+1)]));
 d.hints.forEach((t,i)=>add('hint/'+(i+1),'高频',t[0],t[1],[t[2],t[3]],['高频'+(i+1)]));
 d.evidence.forEach((t,i)=>add('evidence/'+(i+1),'联训',t[0]+'　'+t[6],t[5],[t[4],t[7]],[t[0],t[5]]));
 d.recalc.forEach((t,i)=>add('recalc/'+(i+1),'再算',t[0]+'　'+t[2],t[4],t[3],[t[0]]));
 d.calc.forEach(([id,t,m,c],i)=>add('math/'+(i+1),'计算',id+'　'+t,m+' · '+c,[d.calc[i][9].replace(/<[^>]*>/g,' ')],[id,t]));
 d.cases.forEach(([id,t],i)=>add('case/'+(i+1),'案例',id+'　'+t,name(i+1),[d.cases[i][7],d.cases[i][8].map(x=>x[0])],[id,t]));
 d.figures.forEach(([code,t,a,b,q,r,k,id,mode,nodes,how],i)=>add('art/'+(i+1),'图表',t,'第 '+range(a,b)+' 页 · '+code,[nodes,how],[k,id]));
 d.works.forEach(([n,c,pg,id,t,v],i)=>add('work/'+(i+1),'章末',id+'　'+t,name(n)+' · 教材 '+pg+' 页',[v],[id,'章末'+id]));
 d.english.forEach(([n,en,title,body,zh])=>add('passage/'+n,'阅读','G'+two(n)+'　'+en,title+' · '+name(n),[body,zh],['阅读'+n,'英语'+n]));
 for(const [n,x] of Object.entries(d.abc)){
  add('studio/'+n,'案例',x[0],name(n)+' · 材料推理',x[1].replace(/<[^>]+>/g,' '),['案例'+n]);
  if(x[3])add('studio/'+n+'/essay','论文',x[3],name(n)+' · 写作示范',x[4].replace(/<[^>]+>/g,' '),['论文'+n])
 }
 d.physical.forEach(([pg,c,t,v],i)=>add('page/'+(i+1),'逐页',pg+' 页　'+t,c+' · PDF '+(pg+15)+' 页',[v],['第'+pg+'页']));
 d.past.forEach(([year,season,t,subject,kind,source,url,recall,v],i)=>add('past/'+(i+1),'历年',t,year+' 年'+season+' · '+subject,[v,recall],[year,year+'年',year+subject,'历年'+year]));
 d.six.forEach(([n,num,cs,t],i)=>add('mock/'+(i+1),'模拟',t,'卷 '+n+' · '+tPaper(num)+' · '+cs.slice(0,4).join(' / '),['卷'+n+'第'+num+'题',d.six[i][6]],['第'+n+'卷第'+num+'题','卷'+n+'第'+num+'题','卷'+n+'题'+num,'第'+n+'套第'+num+'题','卷'+n+tPaper(num)]));
 vols.forEach(([t,p],i)=>add('shelf/'+(i+1),'分册',t,p+' 页 · 分册 '+two(i+1),bookTips[i][0],[t]));
 for (const [t,k] of Object.entries(categories))add('drills/'+t,'专题',k,'按专题学习',[],[k]);
}
function search(raw,pi=1,group='全部'){
 if(!lookupRows.length)buildIndex();
 const query=String(raw).trim().slice(0,90),q0=clean(query),q=q0.replace(/^[第]?([0-9]+)章$/,'第$1章');
 if(!q)return opener('站内检索','输入关键词或页码','可输入编号、页码、题目中的连续文字或英文词组。')+line(['教材 332 页','PDF 347','10.7.2','PDM','T113','第 3 卷 第 5 题'].map(t=>href('search/'+encodeURIComponent(t),t)).join(''));
 const match=q.match(/^(pdf|文件|教材|课本|正文|书|页)?第?(\d{1,4})页?$/),yr=/^202[2-6]年?$/.test(q),url='search/'+encodeURIComponent(query);
 $('#search').value=query;
 if(match&&!yr){const screen=match[1]==='pdf'||match[1]==='文件',pg=+match[2]-(screen?15:0);
 if(!between(pg,1,730))return opener('页码检索','找不到正文页','教材正文为第 1–730 页，配套 PDF 对应第 16–745 页。')+empty('要看某一章，请输入“第 10 章”。',href('book','全书目录'));
 const a=d.physical.filter(t=>t[0]===pg),links=[...new Set(a.map(t=>t[1]))],us=units.filter(u=>links.includes(u.c)||u.p<=pg&&u.e>=pg),fs=d.figures.filter(t=>t[2]<=pg&&t[3]>=pg),w=d.works.filter(t=>Number(t[2])===pg),words=d.words.filter(t=>clean(t[1])==='第'+pg+'页');
 return opener('按教材页码查找','教材第 '+pg+' 页','配套 PDF 第 '+(pg+15)+' 页　·　'+name(us[0].n),web('major/page/'+pg,'在线页码对照'))+sub('逐页默写')+deck(a.map(t=>pageRow(t)).join(''))+sub('相关小节')+deck(us.map(unitRow).join(''))+(fs.length?sub('本页图表')+deck(fs.map(o=>artRow(o)).join('')):'')+(w.length?sub('章末问题')+deck(w.map(o=>workRow(o)).join('')):'')+(words.length?sub('本页双语词卡')+deck(words.map(o=>wordRow(o)).join('')):'')+step(pg>1?'search/'+(pg-1):'',pg<730?'search/'+(pg+1):'')
 }
 const results=[],digits=/^(?:[1-9]\d?)(?:\.\d+){1,2}$/.test(q),token=/^[a-z]{2,10}$/.test(q),tokens=token?new RegExp('(^|[^a-z])'+q+'(?=[^a-z]|$)'):null;
 const calcScore=(o)=>{
  if(o.keys.includes(q))return o.group==='词卡'&&token?0:1;
  if(yr)return 99;
  if(digits)return o.raw.startsWith(q+'.')?2:99;
  if(q==='论文'&&o.group==='论文')return 1;
  if(o.raw.startsWith(q))return 2;
  if(o.raw.includes(q))return 3;
  if(o.label.includes(q))return 4;
  if(token&&tokens.test(o.words))return 5;
  if(o.words.includes(q)&&(!token||q.length>3))return 6;
  return 99
 };
 for(const z of lookupRows){let s=calcScore(z);if(s<99)results.push([s,z])}
 results.sort((a,b)=>a[0]-b[0]);
 const tabs=new Map([['全部',results.length]]);for(const [,o] of results)tabs.set(o.group,(tabs.get(o.group)||0)+1);
 const g=tabs.has(group)?group:'全部',filtered=results.filter(([,z])=>g==='全部'||z.group===g),list=filtered.map(([,o])=>detailsLink(o.k,o.group,o.title,o.detail));
 return opener('本地搜索','“'+query+'”',results.length+' 项匹配。精确编号与缩写优先。')+(results.length?line([...tabs].map(([k,n])=>cond(k===g,url+'/'+encodeURIComponent(k)+'/1',k+' '+n)).join(''))+'<div class="rowGap">'+pager(list,url+'/'+encodeURIComponent(g),pi,22)+'</div>':empty('未找到匹配项。试试页码、章节编号或更短的关键词。',href('book','查章节')+href('syllabus','查大纲')))
}
function saved(tab='wrong'){
 const sort=a=>a.sort((x,y)=>y[1].ts-x[1].ts),entries=sort(Object.entries(memory.records)),wrongs=entries.filter(([,t])=>!t.ok),retry=entries.filter(([,t])=>t.ok&&t.had),drafts=sort(Object.entries(memory.drafts).filter(([,t])=>t.txt.trim())),stars=sort(Object.entries(memory.saved).filter(([,v])=>v.on)),list={wrong:wrongs,retry,stars,drafts,done:entries},labels={wrong:'待订正',retry:'已订正',stars:'收藏',drafts:'草稿',done:'全部作答'},z=list[tab],view=(k,v)=>{const t=reg.get(k);return tab==='stars'?detailsLink(k,'收藏',v.title,new Date(v.ts).toLocaleDateString('zh-CN')):detailsLink(t.route,tab==='drafts'?'草稿':v.ok?'答对':'订正',t.title,tab==='drafts'?v.txt.length+' 字符':'作答 '+v.times+' 次',tab==='drafts'?v.txt.slice(0,78):'')};
 return opener('本机学习记录','我的复习','最新作答在前。查看解析不会自动计分。进入原题后点“重新作答”可以订正。',btn('export','导出备份','','primary')+btn('import','导入备份'))+
 grid([['当前答对',entries.length-wrongs.length],['待订正',wrongs.length],['已收藏',stars.length]].map(([k,n])=>card('<div class="number">'+n+'</div>'+meta(k))).join(''),'three')+
 sub('按状态回看',btn('log','导出答题笔记','','mini'))+
 line(Object.keys(labels).map(k=>cond(k===tab,'saved/'+k,labels[k]+' '+list[k].length)).join(''))+'<div class="rowGap">'+(z.length?deck(z.map(([k,v])=>view(k,v)).join('')):empty('这里暂时没有'+labels[tab]+'记录。',href('days','查看今天的学习任务')+href('drills','选一组练习')))+'</div>'+
 p('记录保存在当前浏览器，仅在随身版中使用。浏览器清理或更换文件路径前，请导出备份。备份包含个人草稿，请自行保管。','sub')
}
function logbook(){
 const basename=(location.pathname.split("/").pop()||"index.html").replace(/[()<>\s]/g,v=>"%"+v.charCodeAt(0).toString(16));
 const a=['# 信息系统项目管理师 · 我的答题笔记','','导出日期 '+localToday()+'　·　来自高项随身讲义',''];
 const keys=[...new Set([...Object.keys(memory.records),...Object.keys(memory.drafts)])].filter(k=>memory.records[k]||memory.drafts[k]?.txt.trim()).sort((a,b)=>Number(!!memory.records[a]?.ok)-Number(!!memory.records[b]?.ok));
 for(const k of keys){
  const z=reg.get(k),r=memory.records[k],t=memory.drafts[k];
  a.push('## '+z.title,'','[定位随身题目]('+basename+'#'+z.route+')　·　'+statuses(k)+(r?'　·　'+r.times+' 次':''),'');
  if(z.opts&&r)a.push('选择　'+String.fromCharCode(65+r.pick)+'　'+z.opts[r.pick],'','参考　'+String.fromCharCode(65+z.ans)+'　'+z.opts[z.ans],'');
  if(t?.txt.trim())a.push('我的作答','','    '+t.txt.split(/\r?\n/).join('\n    '),'')
 }
 if(keys.length)download('高项-答题笔记-'+localToday()+'.md',a.join('\n'),'text/markdown;charset=utf-8');else msg('还没有可导出的作答或草稿')
}
function renderRoute(s){
 const [a,b,c,k]=s.split('/'),n=+b;
 if(a==='search')return search(decodeURIComponent(b||''),+k||1,decodeURIComponent(c||'全部'));
 if(!validRoute(s))return opener('页面提示','没有对应的学习页','可以按教材页码、题号或关键词重新查找。')+line(href('home','回到开始')+href('book','打开目录'));
 switch(a){
  case 'home':return home();
  case 'info':return usage();
  case 'book':return book();
  case 'chapter':return chapter(n,c);
  case 'subject':return subject(n);
  case 'unit':return notesView(byCode.get(b));
  case 'syllabus':return syllabus();
  case 'scope':return scope(b);
  case 'outline':return syllabusFull();
  case 'samples':return syllabusFull(true);
  case 'drills':case 'map':return drills(b,+c||1);
  case 'art':return art(n);
  case 'page':return physical(n);
  case 'work':return work(n);
  case 'case':return caseView(n);
  case 'math':return math(n);
  case 'past':return past(n);
  case 'sources':return article(opener('七项公开背景','从公共业务到训练项目','公开资料只作背景。项目角色、过程、成本与结果均为教学虚构。',href('drills/essay','查看范文')+printBtn())+card(html(d.sources)));
  case 'evidence':return strong(n);
  case 'recite':return recall(n);
  case 'recalc':return numericForm(n);
  case 'hint':return priority(n);
  case 'studio':return studio(n,c==='essay');
  case 'shelf':return shelf(n);
  case 'print':return matrix(n);
  case 'sheet':return quickForm(n,+c,k==='answers');
  case 'saved':return saved(b);
  case 'papers':return papers();
  case 'paper':return paper(n,c);
  case 'mock':return mock(n);
  case 'english':return english();
  case 'passage':return passage(n);
  case 'word':return word(n);
  case 'days':return n?plan(n,+c):plan(memory.plan,memory.day);
 }
 throw Error('未识别的入口 '+s)
}
function render({keep=false,focus=false}={}){
 const current=location.hash.slice(1)||'home',scroll=window.scrollY,tab=navTab(current);focusName='';
 if(current==='content'){app.focus();return}
 if(current!==active){revealMap.clear();replayMap.clear()}
 active=current;qMap.clear();
 $('#nav').innerHTML=topics.map(([k,title])=>'<a href="#'+k+'"'+(tab===k?' aria-current="page"':'')+'>'+title+'</a>').join('');
 const chosen=$('#nav a[aria-current]');if(chosen)$('#nav').scrollLeft=Math.max(0,chosen.offsetLeft-$('#nav').clientWidth*.45);
 if(!current.startsWith('search/'))$('#search').value='';
 if(validRoute(current)&&/^days\/(30|60)\/\d+$/.test(current)){const [a,b,c]=current.split('/');memory.plan=+b;memory.day=+c}
 let body;
 try{body=renderRoute(current)}catch(e){
  if(!(e instanceof URIError))throw e;
  body=empty('链接编码不正确，请重新搜索。',href('home','回到开始'))
 }
 app.innerHTML=body;
 document.title=(focusName?focusName+' · ':'')+'高项随身讲义';
 if(validRoute(current)&&/^(unit|scope|chapter|subject|work|case|passage|word|mock|paper|studio|days|art|page|math|past|evidence|recite|recalc|hint)\//.test(current)){memory.last=current;save()}
 if(focus)app.focus({preventScroll:true});window.scrollTo(0,keep?scroll:0);count()
}
init();
window.addEventListener('hashchange',()=>render({focus:true}));
$('#searchForm').addEventListener('submit',e=>{e.preventDefault();let q=$('#search').value.trim().slice(0,90);let h='search/'+encodeURIComponent(q);if('#'+h===location.hash)render({focus:true});else goPage(h)});
$('#theme').onclick=()=>{memory.mode=tone()==='day'?'night':'day';setTone();save();if(active.startsWith('art/'))render({keep:true})};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-op]');if(!el||el.disabled)return;
 const op=el.dataset.op,v=el.dataset.v;
 if(op==='up'){window.scrollTo(0,0);app.focus({preventScroll:true})}
 if(op==='jump')document.getElementById(v)?.scrollIntoView({block:'start'});
 if(op==='star'){
  const on=!memory.saved[active]?.on;
  memory.saved[active]={on,title:focusName,ts:dateNow()};el.classList.toggle('on',on);el.textContent=on?'已收藏':'收藏此页';save();msg(on?'已加入收藏':'已取消收藏')
 }
 if(op==='checkNumber'||op==='clearNumber'){numHandler(+v,op==='clearNumber');return}
 if(op==='print')window.print();
 if(op==='log')logbook();
 if(op==='export')download('知序-高项随身记录-'+localToday()+'.json',JSON.stringify(memory,null,2));
 if(op==='import')$('#backupFile').click();
 if(op==='cancel'){$('#restore').close();pending=null}
 if(op==='confirm'&&pending){
  for(const name of ['drafts','records','saved'])for(const [k,item]of Object.entries(pending[name])){if(!(k in memory[name])||item.ts>memory[name][k].ts)memory[name][k]=item}
  if(!memory.last&&pending.last){memory.last=pending.last;memory.plan=pending.plan;memory.day=pending.day}
  pending=null;$('#restore').close();save();render();msg('已合并学习记录')
 }
 if(!reg.has(v))return;
 if(op==='peek'){revealMap.add(v);updateQuiz(v)}
 if(op==='retry'){revealMap.delete(v);replayMap.add(v);updateQuiz(v)}
 if(op==='choose')setGrade(v,Number(el.dataset.i));
 if(op==='grade'||op==='again')setGrade(v,null,op==='grade')
});
$('#backupFile').addEventListener('change',async e=>{
 const f=e.target.files?.[0];if(!f)return;e.target.value='';
 try{
  if(f.size>50000000)throw Error('文件过大，请选择随身版备份');
  pending=restore(JSON.parse(await f.text()));
  $('#restoreTip').textContent='将合并 '+Object.keys(pending.records).length+' 项作答、'+Object.values(pending.drafts).filter(v=>v.txt.trim()).length+' 份草稿和 '+Object.values(pending.saved).filter(v=>v.on).length+' 个收藏。';
  $('#restore').showModal()
 }catch(err){pending=null;msg(err instanceof SyntaxError?'文件内容无法识别，请选择随身版备份':err.message)}
});
app.addEventListener('input',e=>{
 const el=e.target,id=el.dataset.draft;if(el.hasAttribute('data-calc')){const t=el.closest('[data-calc-set]');memory.drafts['recalc'+t.dataset.calcSet]={ts:dateNow(),txt:$$('[data-calc]').map(x=>x.value).join('\n')};$('#calcStatus').textContent='尚未核对';for(const x of $$('[data-calc]'))x.removeAttribute('aria-invalid');$$('.numMark').forEach(x=>x.textContent='');save();return}if(!id||!reg.has(id))return;
 memory.drafts[id]={ts:dateNow(),txt:el.value.slice(0,el.maxLength)};
 const count=$('[data-length="'+id+'"]');if(count)count.textContent=el.value.length+' / '+el.maxLength+' 字符';
 if(el.nextElementSibling)el.nextElementSibling.textContent=el.value;save()
});
window.addEventListener('keydown',e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('textarea,input,select,[contenteditable]')){e.preventDefault();$('#search').focus();$('#search').select()}});
render();
