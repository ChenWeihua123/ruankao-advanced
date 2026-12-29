
'use strict';
(()=>{
const D=window.COURSE, $=(s,e=document)=>e?.querySelector(s), $$=(s,e=document)=>Array.from(e?.querySelectorAll(s)||[]), main=$('#main'), mast=$('#mast'), foot=$('#foot'), modal=$('#modal');
const str=s=>String(s??''), esc=s=>str(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'})[c]),
  pad=n=>str(n).padStart(2,'0'), clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), fmt=ms=>{let n=Math.floor(Math.max(0,ms||0)/1000);return (n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60)},
  human=t=>{let mins=Math.max(1,Math.round(t/60000));return (mins>=60?Math.floor(mins/60)+' 小时 ':'')+(mins%60?mins%60+' 分钟':'')},
  pct=(a,b)=>Math.round(100*a/Math.max(1,b)), compact=s=>str(s).normalize('NFKC').toLowerCase().replace(/\s+/gu,''), qtype=c=>c.type==='book'?c.c:c.type==='exercise'?'练习':c.n===25?'规范':'英语';
const gnames=['全书','基础与立项','十大管理','八大绩效域','配置、进阶与计算','组织与法规','大纲补充'];
const section=n=>n<=7?1:n<18?2:n===18?3:n<=21?4:n<=24?5:6;
const chapters=D.chapters, all=chapters.flatMap(ch=>ch.units), byCode=new Map(all.map(u=>[u.c,u])), byChap=n=>chapters[n-1], chapterTag=n=>n<=24?'第 '+n+' 章':'补充课 '+(n-24), cd=n=>'ch'+pad(n), total=chapters.reduce((a,c)=>a+c.total,0);
all.forEach((u,index)=>u.index=index);
function timeOf(u){return u.b-u.start}
function longName(u){return u.type==='exercise'?'章末练习 · '+u.h:u.type==='extra'?u.h:(/^(过程|管理|相关|输入|输出|工具与技术|角色|重要性|执行效果|基本概念|工作程序|管理原则|裁剪|目标|绩效要点)/.test(u.h)&&u.group&&!u.h.includes(u.group)?u.group+' · ':'')+u.h}
function place(u){return u.n>24?'大纲补充':('教材 '+u.p[0]+(u.p[1]>u.p[0]?'–'+u.p[1]:'')+' 页')}
const inBook=(u,marks=true)=>'<span class="numeric">'+esc(qtype(u))+'</span>'+(marks?' ':'')+esc(longName(u));
const key='zx-mg-class-v1',storeSafe={read(k){try{return localStorage.getItem(k)}catch(e){return null}},save(k,x){try{localStorage.setItem(k,x);return true}catch(e){return false}}};
let transient=false;
function clean(raw){
 let a={progress:{},note:{},stars:{},self:{},past:{},rate:1,vol:1,cc:true,chain:true,last:''};
 if(!raw||typeof raw!=='object')return a;
 for(const u of all){
  let k=u.c,g=raw.progress?.[k],v=raw.note?.[k];
  if(g&&typeof g==='object')a.progress[k]={dt:clamp(+g.dt||0,0,timeOf(u)),done:g.done===true,when:clamp(Number(g.when)||0,0,Date.now())};
  if(raw.stars?.[k]===true)a.stars[k]=true;
  if(typeof v==='string'&&v.trim())a.note[k]=v.slice(0,20000);
  if(Number.isInteger(raw.self?.[k])&&raw.self[k]>=0&&raw.self[k]<12)a.self[k]=raw.self[k];
  if(Array.isArray(raw.past?.[k]))a.past[k]=raw.past[k].map(x=>x===true).slice(0,250)
 }
 a.rate=[0.75,1,1.15,1.25,1.5,1.75,2].includes(raw.rate)?raw.rate:1;a.vol=Number.isFinite(raw.vol)?clamp(raw.vol,0,1):1;
 a.cc=raw.cc!==false;a.chain=raw.chain!==false;
 a.last=byCode.has(raw.last)?raw.last:'';
 return a
}
let state;try{state=clean(JSON.parse(storeSafe.read(key)))}catch(e){state=clean()}
function save(){if(!storeSafe.save(key,JSON.stringify(state))&&!transient){transient=true;toast('浏览器未允许保存，请在离开前导出学习记录。')}}
let ttoast=null;
function toast(s){let t=$('#toast');t.textContent=s;t.classList.add('visible');clearTimeout(ttoast);ttoast=setTimeout(()=>t.classList.remove('visible'),3200)}
function saveTo(fname,body,type='text/plain;charset=utf-8'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}));a.download=fname;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3500)
}
function finished(u){return !!state.progress[u.c]?.done}
function completeCount(uu=all){return uu.reduce((n,u)=>n+Number(finished(u)),0)}
function nextFor(ch){let list=ch?.units||all;
 let last=byCode.get(state.last);if(!last||!list.includes(last))return list.find(u=>!finished(u))||list[0];
 if(!finished(last))return last;let j=list.indexOf(last);
 return list.slice(j+1).find(u=>!finished(u))||list.find(u=>!finished(u))||list[0]
}
function learnLink(c,go=false,at=''){return '#learn/'+c+((go||at!=='')?'/'+(at!==''?at:'resume')+(go?'/go':''):'')}
const boot=()=>$('#mast'),icoBtn=(what,icon,title,other='')=>'<button class="iconbtn" type="button" data-a="'+what+'" aria-label="'+esc(title)+'" title="'+esc(title)+'" '+other+'>'+ic(icon)+'</button>', btn=(a,title,icon='',cls='',attrs='')=>'<button type="button" class="btn '+cls+'" data-a="'+a+'" '+attrs+'>'+(icon?ic(icon):'')+esc(title)+'</button>';
function progressbar(c,v,label='完成进度'){return '<div class="rail" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuenow="'+c+'" aria-valuemax="'+v+'"><i style="width:'+pct(c,v)+'%"></i></div>'}
function modeIcon(){let mode=document.documentElement.dataset.theme||'auto';let map={auto:['screen','跟随系统','浅色'],light:['day','浅色','深色'],dark:['moon','深色','跟随系统']};return map[mode]||map.auto}
const root='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/',parentURL=root+'#pm/major';
const projectLesson=(code='',text='小约的项目课',style='btn')=>'<a class="'+style+'" target="_blank" rel="noopener" href="../web/route/index.html'+(code?'#unit/'+encodeURIComponent(code):'')+'">'+text+'</a>';
let page='home',current=null,book=null,run=null,flow=0,under='guide',side='menu',filter=0,libraryTab='later',view='cards',chosenScope=0,searchValue='';
function topbar(){
 let [ico,mode,to]=modeIcon();
 mast.innerHTML='<div class="shell top"><a href="#home" class="brand"><img alt="" src="mark.svg" width="32" height="32"><b>知序</b><span>趣味讲义</span></a><nav aria-label="主导航">'+
  [['home','课程目录'],['lab','动手算'],['outline','考纲对照'],['my','学习记录']].map(([id,l])=>'<a '+((id===page||id==='home'&&page==='learn')?'aria-current="page"':'')+' href="#'+id+'">'+l+'</a>').join('')+
 '</nav><div class="top-right"><button type="button" class="querybox" data-a="search" aria-label="搜索课程、术语和字幕">'+ic('search')+'<span>搜索考点与字幕</span><kbd>/</kbd></button>'+icoBtn('tone',ico,mode+'，切换至'+to)+'<a href="'+parentURL+'" class="parent">'+ic('panels',16)+'高项专题</a></div></div>';
 foot.innerHTML='<div class="shell"><span>知序 · 信息系统项目管理师</span>'+projectLesson('','小约的项目课','link')+'<a href="'+parentURL+'">回到高项专题</a><a href="#outline">2023 版大纲</a><button class="link" type="button" data-a="about">课程说明</button></div>';
}
function star(u){let active=state.stars[u.c];return icoBtn('star',active?'saved':'flag',active?'取消收藏':'收藏本节','aria-pressed="'+!!active+'" data-code="'+u.c+'"')}
function dialog(title,html,cls=''){if(modal.open)modal.close();modal.className=cls;modal.innerHTML='<div class="dlghead"><h2 id="modal-title">'+esc(title)+'</h2>'+icoBtn('cancel','close','关闭')+'</div><div class="dlgbody">'+html+'</div>';modal.showModal()}
function jumpTo(el,scrollParent,pad=6){if(!el||!scrollParent)return;const b=el.getBoundingClientRect(),a=scrollParent.getBoundingClientRect();if(b.top<a.top+pad||b.bottom>a.bottom-pad)scrollParent.scrollTop+=b.top-a.top-a.height*.35}
function unitList(u,mode='main'){
 const p=state.progress[u.c],is=current?.c===u.c&&page==='learn';
 let title=mode==='side'?u.h:longName(u);
 return '<div class="unitrow'+(is?' active':'')+'"><a href="'+learnLink(u.c,false)+'" '+(is?'aria-current="true"':'')+'>'+
  '<span class="indicator">'+(p?.done?ic('done',17):is?ic('go',17):p?.dt?ic('clock',16):ic('circle',16))+'</span><span class="ucode">'+qtype(u)+'</span><span class="unittext">'+esc(title)+(mode==='side'?'':'<small>'+esc((mode==='note'?state.note[u.c]?.slice(0,130):mode==='query'?u.key:byChap(u.n).title)||u.t)+'</small>')+'</span><time>'+fmt(timeOf(u))+'</time></a>'+(mode==='side'?'':star(u))+'</div>'
}
function empty(s){return '<div class="empty">'+ic('book',27)+'<p>'+esc(s)+'</p><a class="btn" href="#home">浏览课程</a></div>'}

const symbols={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 moon:'<path d="M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z"/>',
 day:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4 0v-4"/>',
 close:'<path d="M6 6l12 12M6 18L18 6"/>',
 go:'<path d="m6.5 4 13 8-13 8Z" fill="currentColor" stroke-linejoin="round"/>',
 pause:'<path d="M7.5 5v14m9-14v14" stroke-width="4"/>',
 next:'<path d="M5 5l11 7-11 7ZM19 5v14" fill="currentColor"/>',
 prev:'<path d="M19 5L8 12l11 7ZM5 5v14" fill="currentColor"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m2.8-11a10 10 0 0 1 0 14"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m-6 0 6-6"/>',
 full:'<path d="M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6"/>',
 small:'<path d="M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6"/>',
 flag:'<path d="M5.5 5A2 2 0 0 1 7.5 3h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z"/>',
 saved:'<path d="M5.5 5A2 2 0 0 1 7.5 3h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z" fill="currentColor"/>',
 note:'<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M9 15l1-4 9-9 3 3-9 9Z"/>',
 cc:'<rect x="2" y="4.5" width="20" height="15" rx="2.7"/><path d="M10 9.6a3 3 0 1 0 0 4.8m8-4.8a3 3 0 1 0 0 4.8"/>',
 check:'<path d="m4 13 5 5L20 6"/>',
 circle:'<circle cx="12" cy="12" r="8.5"/>',
 done:'<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="m8 12 2.7 2.7 5.7-6" stroke="var(--page)"/>',
 book:'<path d="M3 5c3.5-1.4 6-1 9 1 3-2 5.5-2.4 9-1v14c-3.5-1.4-6-1-9 1-3-2-5.5-2.4-9-1Zm9 1v14"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
 panels:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 group:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M7 9h5m-5 4h5m8-6v11"/>',
 dot:'<path d="M6 12h.1m5.9 0h.1m5.9 0h.1" stroke-width="3.5"/>',
 lab:'<path d="m5 12 7-9 7 9-7 9-7-9ZM3 6l5 6-5 6m18-12-5 6 5 6"/>',
 replay:'<path d="M3 4v6h6M3 10a9 9 0 1 1 .6 6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6-4M9 13.5l6 4"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8"/>',
 focus:'<path d="M4 3h16v18H4Zm4 5h8m-8 4h8m-8 4h5"/>'
};
function ic(name,n=18){return '<svg aria-hidden="true" class="icon icon-'+name+'" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+symbols[name]+'</svg>'}

const art=(u,n=0,mode='')=>'<img decoding="async" '+(mode==='wide'?'fetchpriority="high"':'loading="lazy"')+' class="art '+mode+'" src="images/'+cd(u.n)+(n||'')+'.webp" alt="">';
const cardsubs=D.summaries;
function home(){
 current=null;let u=nextFor(),seen=!!state.last,count=completeCount(),ch=byChap(u.n),resume=seen&&state.progress[u.c]?.dt>500&&!finished(u);
 let headline=seen?longName(u):'从入门到精通';
 let status=count===all.length?'全书已学完':seen?resume?'继续学习':'接下来学':'信息系统项目管理师';
 main.className='shell landing';
 main.innerHTML='<section class="cover"><div class="cover-copy">'+
 '<p class="eyebrow">'+ic(seen?'clock':'book',17)+esc(status)+(seen?' <span>·</span> '+esc(ch.title):'')+'</p>'+
 '<h1 class="'+(seen&&headline.length>11?'smalltitle':'')+'">'+(seen?'':'趣味讲义<span class="divider">·</span>')+esc(headline)+'</h1>'+
 '<p class="lead">'+(seen?'<span class="numeric">'+qtype(u)+'</span>　'+esc(u.key):'从一条消息值多少比特，学到怎样管好一个项目。跟着第 4 版教材看动画、做推演、练案例。')+'</p>'+
 '<div class="hstats">'+(seen?'<span>'+esc(place(u))+'</span><i></i><span>'+fmt(timeOf(u))+'</span>':'<span>24 章教材</span><i></i><span>2 门补充课</span><i></i><span>'+all.length+' 个单元</span><i></i><span>'+human(total)+'</span>')+'</div>'+
 '<div class="heroactions"><a href="'+learnLink(u.c,true)+'" class="btn solid large">'+ic('go',17)+(seen?resume?'继续播放':'开始本节':'从第 1 节开始')+'</a>'+
 projectLesson('','小约的项目课','btn large')+
 (seen?'<a href="#my" class="btn large">学习记录</a>':'<a class="btn large" href="#learn/10.7.2">'+ic('lab')+'试看关键路径</a>')+'</div></div>'+
 '<a href="'+learnLink(u.c,true)+'" class="coverplay" aria-label="播放 '+esc(u.h)+'">'+art(u,seen?'':'intro','wide')+'<div class="screenline"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="cv-play">'+ic('go',23)+'</div><div class="cv-caption"><strong>'+qtype(u)+'　'+esc(u.h)+'</strong><time>'+fmt(timeOf(u))+'</time></div></a>'+
 '</section><section id="catalog"><div class="sectionhead"><h2>逐章精讲</h2><div class="mini-progress"><span>已学 '+count+' / '+all.length+'</span>'+progressbar(count,all.length)+'</div><div class="seg" role="group" aria-label="显示方式">'+icoBtn('cards','panels','卡片')+icoBtn('compact','list','列表')+'</div></div>'+
 '<div class="family">'+gnames.map((g,i)=>'<button type="button" data-a="filter" data-val="'+i+'">'+esc(g)+'</button>').join('')+'</div>'+
 '<div id="shelf"></div></section><section class="prompts"><h2>按问题找课</h2><div class="suggest">'+
 [['9.6.3','项目范围基准里有什么？'],['11.7','怎样看懂进度和成本偏差？'],['18.9','排队时间变短就算达标吗？'],['21.2.2','怎样让运输费用更低？']].filter(([c])=>byCode.has(c)).map(([c,t])=>'<a href="#learn/'+c+'"><span>'+esc(t)+'</span><small>'+esc(byChap(byCode.get(c).n).title)+' · '+qtype(byCode.get(c))+'</small></a>').join('')+'</div></section>';
 shelf()
}
function shelf(){
 if(!$('#shelf'))return;
 $$('.family [data-a=filter]').forEach(e=>e.setAttribute('aria-pressed',Number(e.dataset.val)===filter));
 $$('button',$('.sectionhead .seg')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===view));
 let list=chapters.filter(c=>!filter||section(c.n)===filter);
 $('#shelf').className=view==='cards'?'cards':'linear';
 $('#shelf').innerHTML=list.map(ch=>{
  let u=nextFor(ch),n=ch.n,done=completeCount(ch.units),key='c'+n,selected=state.last&&byCode.get(state.last)?.n===n;
  let status=done===ch.units.length?'已学完':selected?'正在学':done?'已学 '+done+' 节':'';
  return '<article class="chapcard" id="'+key+'">'+
   '<a href="'+learnLink(u.c)+'" aria-label="'+esc(chapterTag(n)+' '+ch.title)+'" class="entry">'+
   '<div class="thumb">'+art(u)+'<span class="art-tag">'+chapterTag(n)+'</span><span class="art-play">'+ic('go',19)+'</span></div>'+
   '<div class="ctitle"><span class="chapter-id">'+chapterTag(n)+'</span><h3>'+esc(ch.title)+'</h3><p>'+esc(cardsubs[n-1])+'</p></div></a>'+
   '<div class="cmeta">'+ic('clock',15)+'<time>'+fmt(ch.total)+'</time>'+(status?'<span class="cstat">'+esc(status)+'</span>':'')+'<button type="button" data-a="chlist" data-n="'+n+'" aria-label="'+esc(ch.title)+' 目录">'+ic('list',15)+ch.units.length+' 节</button></div>'+
   (done?progressbar(done,ch.units.length,ch.title+' 学习进度'):'')+'</article>'
 }).join('')
}
function chlist(n){
 const ch=byChap(n);
 dialog(chapterTag(n)+' · '+ch.title,'<div class="sheetinfo"><p>'+esc(cardsubs[n-1])+'</p><span>'+ch.units.length+' 个单元　'+human(ch.total)+'</span></div>'+makeMenu(ch,'dialog'),'chap-modal');
}
function makeMenu(ch,mode='side'){
 const rows=[];
 let prev=null;
 for(const u of ch.units){
  let group=u.type==='exercise'?'章末练习':u.type==='extra'?'补充课':u.group;
  if(group&&group!==u.h&&prev!==group&&group!=='本章练习'&&ch.n<25)rows.push('<h4 class="uth">'+(/^\d+\.\d+$/.test(u.s)?'<span class="numeric">'+u.s+'</span> ':'')+esc(group)+'</h4>');
  rows.push(unitList(u,mode));
  prev=group
 }
 return rows.join('')
}
function searchUi(query='',where='word'){
 let title='搜索课程、术语和字幕';
 searchValue=query;
 dialog(title,
  '<label class="searchline">'+ic('search',20)+'<input id="seek" type="search" value="'+esc(query)+'" autocomplete="off" spellcheck="false" placeholder="试试 10.7.2、自由时差或风险敞口"></label>'+
  '<div class="seg" id="searchnav"><button data-a="find" data-key="word" aria-pressed="'+(where==='word')+'">课程与讲义</button><button data-a="find" data-key="cc" aria-pressed="'+(where==='cc')+'">逐句字幕</button></div>'+
  '<p class="searchhint" id="count" role="status"></p><div id="results"></div>','search-dlg');
 $('#seek').focus();$('#seek').select();searchPaint()
}
function findResult(s,where){
 let words=compact(s);if(!words)return [];
 let numeric=/^\d+(?:\.\d+){0,2}$/.test(words);
 let data=[];
 if(where==='word'){
  for(let u of all){
   let a=compact(longName(u)),ch=byChap(u.n),x=compact(u.key+' '+u.t+' '+u.group),b=compact(ch.title),score=u.c===words?9:u.c.startsWith(words+'.')?8:numeric?0:a===words?7:a.includes(words)?6:x.includes(words)?5:b.includes(words)?4:compact(D.find[u.c]).includes(words)?3:0;
   if(score)data.push({u,score})
  }
  data.sort((a,b)=>b.score-a.score);return data
 }
 for(let u of all){
  let q=D.cc[u.c]||[],t=compact(q.map(x=>x[1]).join(''));
  if(!t.includes(words))continue;
  let from=0;
  q.forEach(([a,h],i)=>{
   let row=compact(h),l=row.length;
   let here=t.indexOf(words,from);
   if(here>=from&&here<from+l){data.push({u,at:a,quote:h+((l+from<here+words.length&&q[i+1])?q[i+1][1]:'')})}
   from+=l
  })
 }
 return data
}
let maxFound=55;
function searchPaint(keep=false){
 if(!$('#seek'))return;
 let s=$('#seek').value.trim(),where=$('#searchnav [aria-pressed="true"]').dataset.key;searchValue=s;
 let v=$('#results');
 if(!keep){maxFound=55;v.scrollTop=0}
 if(!s){
  $('#count').textContent='常用检索';
  v.innerHTML='<div class="suggestions">'+['项目章程','关键路径','挣值','风险登记册','干系人绩效域','变更请求','控制质量','信息熵','21.2.5'].map(k=>btn('findkey',k,'','', 'data-val="'+k+'"')).join('')+'</div>';return
 }
 let out=findResult(s,where);
 $('#count').textContent=out.length?'找到 '+out.length+(where==='word'?' 个单元':' 处字幕'):'没有匹配内容，试试更短的关键词。';
 v.innerHTML=out.slice(0,maxFound).map(({u,at,quote})=>!quote?unitList(u,'query'):
  '<a class="ccmatch" href="'+learnLink(u.c,true,at)+'"><time>'+fmt(at)+'</time><div><b>'+esc(quote)+'</b><small>'+esc(byChap(u.n).title)+' · '+inBook(u)+'</small></div></a>').join('')+
  (out.length>maxFound?btn('morefound','查看更多','','center'):'')
}
function outline(){
 current=null;
 main.className='shell subpage';
 main.innerHTML='<h1>考纲对照</h1><p class="lead">按 2023 版考试大纲定位课程。一个考点可能对应多节课，点开编号可以对照讲义与自测。</p>'+
 '<div class="out-tools"><label>'+ic('search')+'<input type="search" id="sq" placeholder="筛选大纲编号或考点" aria-label="筛选大纲编号或考点"></label>'+
 '<label class="pick"><select id="sg" aria-label="按章节筛选"><option value="0">全部章节</option>'+chapters.map(ch=>'<option value="'+ch.n+'">'+esc(chapterTag(ch.n)+'　'+ch.title)+'</option>').join('')+'</select>'+ic('down',16)+'</label></div>'+
 '<div id="scount" class="searchhint" role="status"></div><div id="omap" class="sheet"></div><div class="low-actions"><a class="btn" href="'+D.outlink+'">完整考试大纲</a></div>';
 $('#sg').value=chosenScope;fillOut()
}
function fillOut(){
 let q=compact($('#sq').value),n=+$('#sg').value;chosenScope=n;
 let entries=D.outline.filter(r=>(!q||compact([r.id,r.h,r.tag,...r.codes.map(c=>longName(byCode.get(c)))].join(' ')).includes(q))&&(!n||r.codes.some(c=>byCode.get(c).n===n)));
 let learned=entries.filter(r=>r.codes.every(c=>finished(byCode.get(c)))).length;
 $('#scount').textContent=entries.length+' / '+D.outline.length+' 个映射条目 · 其中 '+learned+' 项关联课程已全部学完';
 $('#omap').innerHTML=entries.map(r=>{
  let uu=r.codes.map(c=>byCode.get(c)),a=completeCount(uu);
  return '<details id="scope-'+r.id+'"><summary>'+ic(a===uu.length?'done':'circle',17)+'<span class="osid">'+esc(r.id)+'</span><b>'+esc(r.h)+'</b><small>'+uu.length+' 节</small>'+ic('down',16)+'</summary>'+
  '<div class="out-detail">'+(r.tag?'<p>'+esc(r.tag)+'</p>':'')+uu.map(u=>unitList(u,'query')).join('')+'</div></details>'
 }).join('')||empty('没有找到符合条件的条目。')
}
function my(){
 current=null;main.className='shell subpage';
 let recent=all.filter(u=>state.progress[u.c]).sort((a,b)=>state.progress[b.c].when-state.progress[a.c].when),sets={later:recent,star:all.filter(u=>state.stars[u.c]),notes:all.filter(u=>state.note[u.c]),done:all.filter(finished),wrong:all.filter(u=>D.correct[u.c]!=null&&state.self[u.c]!=null&&state.self[u.c]!==D.correct[u.c])};
 main.innerHTML='<div class="sectionhead"><h1>学习记录</h1><div class="rowactions">'+btn('sync','备份与恢复','group')+'</div></div>'+
 '<p class="lead">本浏览器已学完 '+sets.done.length+' 个单元。切换设备前可以导出记录，带走进度、收藏与笔记。</p>'+
 '<div class="mytabs">'+['最近学习','我的收藏','随课笔记','已学完','错题回看'].map((t,i)=>{let a=Object.keys(sets)[i];return btn('mytab',t+' '+sets[a].length,'','', 'aria-pressed="'+(libraryTab===a)+'" data-key="'+a+'"')}).join('')+'</div>'+
 '<section class="sheet mylist">'+(sets[libraryTab].map(u=>unitList(u,libraryTab==='notes'?'note':'query')).join('')||empty({later:'还没有播放记录。',star:'点课程旁的书签，将这一节放进收藏。',notes:'播放时可以在“笔记”栏写下自己的理解。',wrong:'已做的单选题里，暂时没有答错的题目。',done:'学完一节课后，进度会显示在这里。'}[libraryTab]))+'</section>'
}


const cache=new Map(),loading=new Map();
function getChapter(n){
 if(cache.has(n))return Promise.resolve(cache.get(n));
 if(loading.has(n))return loading.get(n);
 let p=new Promise((resolve,reject)=>{
   let s=document.createElement('script');
   s.src='data/'+cd(n)+'.js';
   s.onload=()=>{s.remove();loading.delete(n);let x=window.SESSIONS?.[n];if(!x||!x.book||!x.lesson)return reject(new Error('课程数据没有加载完整'));cache.set(n,x);resolve(x)};
   s.onerror=()=>{s.remove();loading.delete(n);reject(new Error('这一章暂时没有加载成功'))};document.head.append(s)
 });loading.set(n,p);return p
}
function paintPage(u,destination=main){
 let x=u.index,prev=all[x-1],next=all[x+1],n=u.n;
 main.className='wide-view';
 destination.innerHTML='<nav class="crumb" aria-label="当前课程"><a href="#home">课程目录</a><i>/</i><button class="link" data-a="chlist" data-n="'+n+'">'+esc(chapterTag(n)+'　'+byChap(n).title)+'</button><i>/</i><span>'+esc(qtype(u))+'</span></nav>'+
 '<div class="studygrid"><section class="stage" aria-label="动画视频"><div class="screen" id="display"><div class="film">'+
 '<canvas id="movie" role="img" aria-label="同步动画课，'+esc(u.h)+'" width="1280" height="720">动画课</canvas><span id="spokenCC" class="sr-only" aria-live="off"></span>'+
 '<button class="playhit" type="button" data-a="play" aria-label="播放或暂停" tabindex="-1"><span>'+ic('go',32)+'</span></button><audio id="sound" preload="metadata" playsinline></audio>'+
 '<div id="waiting" class="load" hidden>正在准备音频…</div><div id="playerr" class="err" role="alert" hidden></div></div>'+
 '<div class="ctl"><div class="scrub"><input id="timeline" type="range" min="0" max="'+timeOf(u)+'" value="0" step="10" aria-label="本节播放进度"><span id="sceneMarks"></span><output id="hoverTime" hidden></output></div>'+
 '<div class="ctrlrow">'+icoBtn('play','go','播放（空格）','id="playpause"')+icoBtn('back10','replay','回退 10 秒（J）')+
 '<time class="watch-time"><span id="now">00:00</span><span> / '+fmt(timeOf(u))+'</span></time><span class="flex"></span>'+
 '<div class="aud">'+icoBtn('mute',state.vol?'volume':'muted','静音（M）','id="mute"')+'<input id="vol" class="vol" type="range" aria-label="音量" min="0" max="1" step=".025" value="'+state.vol+'"></div>'+
 '<label class="speed"><select aria-label="播放速度" id="rate">'+[.75,1,1.15,1.25,1.5,1.75,2].map(v=>'<option value="'+v+'" '+(v===state.rate?'selected':'')+'>'+v+'×</option>').join('')+'</select>'+ic('down',13)+'</label>'+
 icoBtn('cc','cc','中文字幕（C）','id="cc" aria-pressed="'+state.cc+'"')+icoBtn('full','full','全屏（F）','id="full"')+'</div></div></div>'+
 '<div class="video-title"><div class="lesson-title"><span>'+esc(qtype(u))+'</span><h1>'+esc(longName(u))+'</h1></div><div class="mini-tools">'+star(u)+icoBtn('share','share','复制本节链接')+icoBtn('shortcuts','keyboard','键盘操作')+'</div></div>'+
 '<div class="below"><div class="hstats"><span>'+esc(place(u))+'</span><i></i><span id="sceneCount"></span></div>'+
 '<button type="button" data-a="done" id="finish" class="btn bare">'+ic(finished(u)?'done':'circle')+(finished(u)?'已学完':'标为学完')+'</button></div>'+
 '<div class="outlinebar"><strong>本节段落</strong><span id="clipName"></span></div><div id="segments" class="segments"></div>'+
 '<div class="nextline">'+(prev?'<a href="'+learnLink(prev.c)+'">'+ic('prev',15)+'上一节</a>':'<span></span>')+
 '<label class="toggle"><input id="chain" type="checkbox" '+(state.chain?'checked':'')+'><span></span>连续播放</label>'+
 (next?'<a href="'+learnLink(next.c)+'" class="next-label"><span>下一节</span><b>'+esc(next.h)+'</b>'+ic('next',15)+'</a>':'<a href="#my">学习记录</a>')+'</div></section>'+
 '<aside class="b-side"><div class="switcher"><label class="pick"><select id="chapters" aria-label="切换章节">'+chapters.map(ch=>'<option value="'+ch.n+'" '+(ch.n===n?'selected':'')+'>'+chapterTag(ch.n)+'　'+esc(ch.title)+'</option>').join('')+'</select>'+ic('down')+'</label></div>'+
 '<div class="tabs" id="stabs"></div><div id="sidebody" tabindex="0" aria-label="章节、字幕与笔记"></div></aside>'+
 '<section class="read-area"><div class="tabs" id="ntabs"></div><div id="notesBody"></div></section></div>';
}
function updateTabs(el,list,selected,act){
 el.innerHTML=list.map(([k,s])=>'<button type="button" data-a="'+act+'" data-key="'+k+'" aria-pressed="'+(selected===k)+'">'+esc(s)+'</button>').join('')
}
function sideUI(scroll=true){
 if(!run)return;
 let u=current;
 updateTabs($('#stabs'),[['menu','本章目录'],['cc','字幕'],['note','笔记']],side,'side');
 let p=$('#sidebody'),a=byChap(u.n);
 if(side==='menu'){
  p.innerHTML='<div class="menuline"><span>'+completeCount(a.units)+' / '+a.units.length+' 已学完</span><span>'+human(a.total)+'</span></div>'+makeMenu(a);
  if(scroll)jumpTo($('.unitrow.active',p),p)
 }else if(side==='cc'){
  p.innerHTML='<div class="menuline"><span>点任一句跳到对应画面</span><button class="link" data-a="vtt">导出字幕</button></div><div class="spoken">'+run.parts.map((part,j)=>
   '<h4>'+esc(MG.names[part.k])+' · '+esc(part.h)+'</h4>'+
   part.q.map(([a,b,s])=>'<button type="button" data-a="seek" data-at="'+a+'" class="ccrow" id="cc'+a+'"><time>'+fmt(a-u.start)+'</time><span>'+esc(s)+'</span></button>').join('')).join('')+'</div>';
  revealActive(true)
 }else{
  p.innerHTML='<div class="scratch"><div class="menuline"><span>随课笔记</span><button class="link" data-a="stamp">插入时间</button></div>'+
    '<textarea id="note" placeholder="用自己的话写下判断依据，或者记下一个想重看的问题。" maxlength="20000" aria-label="本节学习笔记">'+esc(state.note[u.c]||'')+'</textarea>'+
    '<p class="caption" id="savedmsg">保存在本浏览器，可从学习记录中导出。</p><div id="cuechips"></div></div>';
  showStamps()
 }
}
function showStamps(){
 let t=$('#note');if(!t)return;
 let list=Array.from(t.value.matchAll(/\[(\d{1,2}):(\d{2})\]/g),v=>[v[0],(+v[1]*60+Number(v[2]))*1000]).filter(([,x])=>x<timeOf(current));
 $('#cuechips').innerHTML=Array.from(new Map(list)).map(([title,value])=>btn('seek',title.slice(1,-1),'go','stamp','data-at="'+(value+current.start)+'"')).join('')
}
function revealActive(scroll=false){
 if(!run||!run.ctx)return;
 let a=run.ctx.row[0],step=run.ctx.part;let e=$('#cc'+a);
 if(e&&!e.classList.contains('active')){
  $('.ccrow.active')?.classList.remove('active');e.classList.add('active');
  if(scroll||performance.now()>(run.userScroll||0))jumpTo(e,$('#sidebody'),18)
 }
 let g=$('#segment'+step.a);
 if(g&&!g.classList.contains('active')){
  $('.segpart.active')?.classList.remove('active');g.classList.add('active');
  $('#clipName').textContent=step.h
 }
}
function failAudio(){
 $('#waiting').hidden=true;let el=$('#playerr');
 el.hidden=false;el.innerHTML='<p>音频暂时无法播放。点此重载，或先看下面的讲义。</p>'+btn('reload','重载音频','replay');
}
function pauseDraw(){
 if(run){cancelAnimationFrame(run.raf);run.raf=0}
}
function draw(ms,force=false){
 let t=run;if(!t||!current)return;
 let at=clamp(Math.round(ms),current.start,current.b-1),stamp=Math.max(current.a,at);
 if(!force&&t.ms===at)return;
 t.ms=at;
 t.ctx=t.api.draw(stamp,{cc:state.cc});
 let ccEl=$('#spokenCC'),spoken=state.cc?t.ctx.row[2]:'';if(ccEl&&ccEl.textContent!==spoken)ccEl.textContent=spoken;
 let anim=clamp(at-current.start,0,timeOf(current));
 let sc=$('#timeline');
 sc.value=anim;sc.style.setProperty('--played',anim/timeOf(current)*100+'%');
 let tc=fmt(anim);if($('#now').textContent!==tc){$('#now').textContent=tc;sc.setAttribute('aria-valuetext',tc+' / '+fmt(timeOf(current)))}
 revealActive(force)
}
function savePlay(done=false){
 if(!run||!current||!run.touched&&!done)return;
 let id=current.c;
 state.progress[id]={dt:clamp(run.ms-current.start,0,timeOf(current)),done:done||!!state.progress[id]?.done,when:Date.now()};state.last=id;
 save();run.saved=performance.now()
}
function playing(stateOn){
 let e=$('#playpause');if(!e||!run)return;
 e.innerHTML=ic(stateOn?'pause':'go',20);
 e.setAttribute('aria-label',stateOn?'暂停（空格）':'播放（空格）');e.title=e.getAttribute('aria-label');
 $('#display').classList.toggle('playing',stateOn)
}
function frame(now){
 if(!run)return;
 const t=run,s=t.audio;if(t.closing||s.paused)return;
 let at=s.currentTime*1000;
 if(!s.seeking&&t.target==null&&at>=current.b-3){
   advance();return
 }
 if(t.target==null&&!s.seeking&&at>=current.start-110&&now-(t.paint||-500)>31){
   draw(at);t.paint=now
 }
 if(now-t.saved>3500)savePlay();
 t.raf=requestAnimationFrame(frame)
}
function advance(){
 const t=run;if(!t||t.closing||t.ended)return;
 t.ended=true;t.audio.pause();pauseDraw();draw(current.b-1,true);savePlay(true);playing(false);
 if(state.chain&&all[current.index+1]){
  let u=all[current.index+1];
  if(u.n===current.n&&!t.fullBlocked){
    let path=learnLink(u.c);
    try{history.replaceState(null,'',path)}catch(e){location.replace(learnLink(u.c,true,0));return}
    setNewUnit(u,true);return
  }
  location.replace(learnLink(u.c,true,0));return
 }
 refreshDone();
 
 $('.playhit span').innerHTML=ic('replay',29);
}
function refreshDone(){
 if(!current)return;
 let el=$('#finish');el.innerHTML=ic(finished(current)?'done':'circle')+(finished(current)?'已学完':'标为学完');
 if(side==='menu')sideUI()
}
function seekAt(ms,play=false){
 if(!run)return;
 const t=run,s=t.audio;let val=clamp(ms,current.start,current.b-1);
 t.target=val;t.ended=false;$('.playhit span').innerHTML=ic('go',32);t.touched=true;
 draw(val,true);
 if(s.readyState>0){s.currentTime=val/1000;t.target=null}
 if(play)start()
}
function start(){
 const t=run;if(!t||t.closing)return;const s=t.audio;
 if(t.ended||t.ms>=current.b-65)seekAt(current.start);
 if(t.target!=null&&s.readyState>0){s.currentTime=t.target/1000;t.target=null}
 t.touched=true;savePlay();
 let p=s.play();
 if(p?.catch)p.catch(e=>{
  if(t!==run||t.closing||e?.name==='AbortError')return;
  $('#waiting').hidden=true;playing(false);
  if(e?.name==='NotAllowedError')toast('点播放键开始听课。');else failAudio()
 })
}
function togglePlay(){if(run){if(run.audio.paused)start();else run.audio.pause()}}
function chooseVolume(value){
 if(!run)return;let v=clamp(value,0,1);state.vol=v;let s=run.audio;
 if(v>0)run.prev=v;s.muted=!v;try{s.volume=v}catch(e){}
 $('#vol').value=v;$('#mute').innerHTML=ic(v?'volume':'muted');$('#mute').title=v?'静音（M）':'取消静音（M）';save()
}
function toggleFull(){
 let el=$('#display');if(!el)return;
 let fake=el.classList.contains('pseudo');
 const flip=()=>{el.classList.toggle('pseudo');document.documentElement.classList.toggle('noscroll',!fake);$('#full').innerHTML=ic(fake?'full':'small')};
 if(fake){flip();return}
 if(document.fullscreenElement){document.exitFullscreen?.();return}
 if(el.requestFullscreen)el.requestFullscreen().catch(flip);else flip()
}
function stopPlayer(){
 let old=run;if(!old)return;
 old.closing=true;savePlay();pauseDraw();
 old.audio.pause();old.audio.removeAttribute('src');old.audio.load();run=null;book=null;
 document.documentElement.classList.remove('noscroll')
}
function setNewUnit(u,go=false,requested='0'){
 if(!run)return;
 let t=run;current=u;
 
 if(t.wasReady){
   const tmp=document.createElement('div');paintPage(u,tmp);
   for(let id of ['.crumb','.video-title','.below','.outlinebar','#segments','.nextline','.b-side','.read-area']){
     $(id,main).replaceWith($(id,tmp))
   }
 }
 t.wasReady=true;t.ctx=null;t.ms=u.start;t.touched=false;t.paint=0;t.saved=performance.now();t.ended=false;t.userScroll=0;
 t.parts=book.steps.filter(v=>v.c===u.c);
 let counts=new Map(),labels=t.parts.map(s=>{let prev=counts.get(s.k)||0;counts.set(s.k,prev+1);return prev+1});
 let buttons=$('#segments');buttons.innerHTML=t.parts.map((s,i)=>'<button data-a="seek" type="button" data-at="'+s.a+'" id="segment'+s.a+'" class="segpart" title="'+esc(s.h)+'"><time>'+fmt(s.a-u.start)+'</time>'+esc(MG.names[s.k])+(counts.get(s.k)>1?' '+labels[i]:'')+'</button>').join('');
 $('#sceneMarks').innerHTML=t.parts.slice(1).map(s=>'<i style="left:'+100*(s.a-u.start)/timeOf(u)+'%"></i>').join('');
 $('#sceneCount').textContent=t.parts.length+' 段讲解';
 $('#timeline').max=timeOf(u);$('.watch-time').lastElementChild.textContent=' / '+fmt(timeOf(u));
 $('#movie').setAttribute('aria-label','同步动画课，'+u.h);
 let old=state.progress[u.c],dt=requested==='resume'?(old?.done?0:old?.dt||0):Number(requested)||0;
 if(dt>timeOf(u)-170)dt=0;
 $('#waiting').hidden=true;$('#playerr').hidden=true;
 t.target=u.start+clamp(dt,0,timeOf(u)-1);
 t.ctx=null;
 if(t.audio.readyState>0){t.audio.currentTime=t.target/1000;t.target=null}
 draw(u.start+dt,true);sideUI();paintNotes();updatePageTitle();playing(false);
 $('.playhit span').innerHTML=ic('go',32);
 if(go)start()
}
function loadLesson(data,u,auto,rpos){
 book=data.book;
 paintPage(u);
 let canvas=$('#movie'),a=$('#sound');
 let t=run={audio:a,data,api:MG.init(canvas,book,{cc:state.cc}),closing:false,ended:false,raf:0,ms:u.start,saved:0,target:null,prev:state.vol||1};
 a.playbackRate=state.rate;a.defaultPlaybackRate=state.rate;a.preload='metadata';a.muted=!state.vol;try{a.volume=state.vol}catch(e){}
 function on(typ,fn){a.addEventListener(typ,(e)=>{if(t===run&&!t.closing)fn(e)})}
 on('loadedmetadata',()=>{if(t.target!=null){a.currentTime=t.target/1000;t.target=null}a.playbackRate=state.rate});
 on('seeked',()=>{let ms=a.currentTime*1000;if(ms>=current.start-155&&ms<current.b)draw(ms,true);$('#waiting').hidden=true});
 on('error',failAudio);
 on('waiting',()=>{if(!a.paused)$('#waiting').hidden=false});
 on('canplay',()=>{$('#waiting').hidden=true});
 on('playing',()=>{pauseDraw();$('#waiting').hidden=true;playing(true);t.raf=requestAnimationFrame(frame)});
 on('pause',()=>{if(!a.paused)return;pauseDraw();playing(false);if(!t.ended&&a.paused)savePlay();$('#waiting').hidden=true});
 on('ended',advance);
 on('timeupdate',()=>{if(!a.paused&&t.target==null&&!a.seeking&&a.currentTime*1000>=current.b)advance();else if(document.hidden&&!a.paused&&a.currentTime*1000>=current.start)draw(a.currentTime*1000)});
 setNewUnit(u,false,rpos);a.src='voice/'+cd(u.n)+'.m4a';if(auto)start()
}
async function learn(u,auto,at){
 current=u;main.className='wide-view';main.innerHTML='<div class="load">正在打开 '+esc(u.h)+'…</div>';let now=flow;
 try{
  let r=await getChapter(u.n);
  if(now!==flow||page!=='learn')return;
  loadLesson(r,u,auto,at||'resume');
 }catch(e){
  if(now!==flow)return;console.error(e);stopPlayer();main.innerHTML='<div class="load"><p>这节课暂时没有加载成功。请检查网络或离线资料包是否完整。</p>'+btn('retry','重新加载','replay')+'</div>'
 }
}


function para(s,cls=''){return s?'<p class="'+cls+'">'+esc(s)+'</p>':''}
function ul(list,ordered=false,cls=''){
 let tag=ordered?'ol':'ul';
 return list?.length?'<'+tag+' class="'+cls+'">'+list.filter(Boolean).map(v=>'<li>'+esc(v)+'</li>').join('')+'</'+tag+'>':''
}
function sectionBlock(h,body,tag=''){return body?'<section class="read-block"><h3>'+esc(h)+(tag?'<span class="meta">'+esc(tag)+'</span>':'')+'</h3>'+body+'</section>':''}
function ask(q,r,more='',title='展开参考思路'){
 if(!q||!r)return '';
 return '<details class="asked"><summary><span>'+esc(q)+'</span><small>'+title+'</small>'+ic('down')+'</summary><div>'+para(r)+para(more,'aside-text')+'</div></details>'
}
function bookText(u,a){
 let keys=a.scope?D.outline.find(o=>o.id===a.scope):null;
 let intro=para(u.key,'brief')+
  (a.attention&&a.attention!==u.key?'<div class="warn"><b>容易混淆</b>'+para(a.attention)+'</div>':'');
 let notes=sectionBlock('这一节讲什么',intro)+
 sectionBlock('核心讲义',para(a.explain)+ul(a.detail,true,'points'))+
 sectionBlock('跟着案例想一遍',a.plus?.map(o=>{
   let s=run.parts.find(v=>v.ref===o.id);
   return '<div class="casebox"><div class="subhead"><h4>'+esc(o.label)+'</h4>'+(s?btn('seek',fmt(s.a-u.start),'go','stamp','data-at="'+s.a+'"'):'<small>文字补充</small>')+
    '</div>'+o.rows.map((line,i)=>'<p><b>'+esc(o.notes[i])+'</b> '+esc(line)+'</p>').join('')+'</div>'
 }).join(''))+
 (a.process?sectionBlock(a.process.title,para(a.process.body,'mini-summary')+a.process.terms.map(([name,question,reply])=>ask(name,question,reply,'想一想')).join(''),a.process.mode):'')+
 (a.targets?.length?sectionBlock('用什么证明有效',a.targets.map(([name,info,ask0,reply])=>ask(name,info||reply,[ask0,reply!==info?reply:''].filter(Boolean).join(' '),'看证据')).join('')):'')+
 (a.extra?.length?sectionBlock('多问一步',a.extra.map(([q,r])=>ask(q,r)).join('')):'')+
 (a.lens?sectionBlock('再看一个例子',para(a.lens)):'')+
 (keys?sectionBlock('对应考纲','<a class="scope-ref" href="#outline/'+encodeURIComponent(keys.id)+'">'+ic('target')+esc(keys.id+'　'+keys.h)+'</a>'+para(keys.tag,'aside-text')):'')+
 '<div class="low-actions">'+btn('exportnote','导出讲义','book')+projectLesson(u.c,'看本节项目课')+(a.hub?'<a href="'+esc(a.hub)+'" class="btn">原专题资料</a>':'')+'</div>';
 return notes
}
function detailsText(a,u){
 let pages=a.pages||[],figures=a.figures||[];
 return '<div class="read-brief">'+ic('focus')+'<p>页码对应第 4 版教材印刷页。先合上书回忆，再展开核对。</p></div>'+
  sectionBlock('图表读法',figures.map(f=>{
   let step=run.parts.find(p=>p.k==='atlas'&&p.m[4]===f.id);
   return '<div class="casebox"><div class="subhead"><h4>'+esc(f.h)+'</h4>'+(step?btn('seek',fmt(step.a-u.start),'go','stamp','data-at="'+step.a+'"'):'')+'</div>'+para(f.desc)+ask(f.q,f.a,f.mistake)+'</div>'
  }).join(''))+
  sectionBlock('逐页自查',pages.map(a=>ask('第 '+a.p+' 页　'+a.q,a.a,a.extra,'核对')).join(''))+
  (!pages.length&&!figures.length?sectionBlock('阅读提示',para(a.explain||u.key)+ul(a.detail,true)):'')
}
function drillOne(a,u){
 let selected=state.self[u.c],check=a.check;if(!check||!check[1]?.length)return '';
 let [q,opts,correct,explain,more]=check;
 if(selected>=opts.length)selected=null;
 return '<section id="choice" class="read-block"><div class="subhead"><h3>随堂自测</h3><span class="meta">单选 · 原创练习</span></div>'+
 '<p class="qtext">'+esc(q)+'</p><div class="choices">'+opts.map((s,i)=>'<button data-a="choose" data-n="'+i+'" aria-pressed="'+(selected===i)+'" class="'+(selected==null?'':i===correct?'right':i===selected?'miss':'')+'"><span>'+String.fromCharCode(65+i)+'</span>'+esc(s)+(selected==null?'':i===correct?'<em>正确选项</em>':i===selected?'<em>你的选择</em>':'')+'</button>').join('')+'</div>'+
 (selected==null?'':'<div role="status" class="explain"><div class="subhead"><b>'+(selected===correct?'答对了':'再看这一处')+'</b>'+btn('resetone','重新作答','replay','bare')+'</div>'+para(explain)+para(more,'aside-text')+'</div>')+'</section>'
}
function recite(a,u){
 let w=a.works||[],test=a.test;
 let th=test?sectionBlock('情境判断',para(test.case)+ask(test.claim,(test.truth?'成立。':'不成立。')+test.clue,test.proof,'看判断依据')+(test.variant&&test.answer?ask(test.variant,test.answer):'')):'';
 return drillOne(a,u)+sectionBlock('合上讲义，试着说出来',ask(a.ask,a.answer,'','核对要点'))+
  th+sectionBlock('教材练习解析',w.map((s,i)=>'<div class="casebox"><h4>'+esc(s.title||'练习 '+(i+1))+'</h4>'+para(s.q)+ask('怎样下手',s.hint,s.how,'看提示')+ask('核对作答',s.answer,s.more,'看思路')+'</div>').join(''))+
  (a.process?sectionBlock('一项一项默写',para('试着写出每个问题对应的术语，再核对你的答案。')+a.process.terms.map(([term,q,r])=>ask(q,term,r,'核对术语')).join('')):'')
}
function paintNotes(){
 if(!run||!current)return;
 let u=current,a=run.data.lesson[u.c];if(!a)throw Error('Missing notes '+u.c);
 let flags=a.pages?.length||a.figures?.length;
 let tabs=[['guide','精炼讲义'],['quiz',u.type==='exercise'?'本章练习':'随堂练习']];
 if(flags)tabs.push(['detail','教材自查']);
 if(labMap.has(u.c))tabs.push(['math','动手算']);
 if(!tabs.some(t=>t[0]===under))under='guide';
 updateTabs($('#ntabs'),tabs,under,'under');
 $('#notesBody').innerHTML=under==='math'?miniLab(u):under==='guide'?bookText(u,a):under==='detail'?detailsText(a,u):recite(a,u);
 if(!$('#notesBody').textContent.trim())$('#notesBody').innerHTML=bookText(u,a)
}
function mdNote(u,a){
 const list=(v)=>v.map((x,i)=>(i+1)+'. '+x).join('\n');
 const seg=run.parts.map(p=>p.q.map(([at,b,t])=>'- '+fmt(at-u.start)+'　'+t).join('\n'));
 let para=['# '+u.c+'　'+longName(u),place(u)+' · '+byChap(u.n).title,'**'+u.key+'**',a.explain,list(a.detail),a.attention?'**容易混淆**　'+a.attention:''];
 for(let v of a.plus||[])para.push('## '+v.label,list(v.notes.map((b,i)=>'**'+b+'**　'+v.rows[i])));
 if(a.process)para.push('## '+a.process.title,a.process.body,list(a.process.terms.map(([k,q,r])=>k+'　'+q+' '+r)));
 if(a.targets?.length)para.push('## 绩效域核验',list(a.targets.map(t=>t.join('　'))));
 for(const [q,r] of a.extra||[])para.push('### '+q,r);
 if(a.lens)para.push('## 补充例子',a.lens);
 for(const x of a.figures||[])para.push('### '+x.h,x.desc,x.q,x.a,x.mistake);
 if(a.pages?.length)para.push('## 逐页自查',list(a.pages.map(p=>'第 '+p.p+' 页　'+p.q+'　'+p.a+' '+(p.extra||''))));
 if(a.test)para.push('## 情境判断',a.test.case,a.test.claim,(a.test.truth?'成立。':'不成立。')+a.test.clue,a.test.proof,a.test.variant,a.test.answer);
 if(a.ask)para.push('## 默写',a.ask,a.answer);
 if(a.check?.[1]?.length)para.push('## 自测',a.check[0],list(a.check[1]),'正确选项 '+String.fromCharCode(65+a.check[2]),a.check[3],a.check[4]);
 for(let v of a.works||[])para.push('## '+v.title,v.q,v.hint,v.how,v.answer,v.more);
 if(a.scope)para.push('## 考纲对照','['+a.scope+'　'+D.outline.find(r=>r.id===a.scope).h+'](https://zhixu-pm-motion.lattercroft2.chatgpt.site/#outline/'+a.scope+')');
 for(const m of labMap.get(u.c)||[])para.push('## 动手算 · '+m.name,m.statement,list(m.fields.map(t=>t[0]+'　'+t[1]+t[4])),list(m.calc(m.fields.map(t=>t[1]))[1]),m.task,m.why,'[调整参数](https://zhixu-pm-motion.lattercroft2.chatgpt.site/#lab/'+m.k+')');
 if(state.note[u.c])para.push('## 我的笔记',state.note[u.c]);
 para.push('## 逐段回放',...run.parts.map((p,i)=>'### '+p.h+'\n\n'+seg[i]));
 saveTo(u.c+'-'+u.h.replace(/[\\/:*?"<>|]/g,'-')+'.md',para.filter(Boolean).join('\n\n')+'\n')
}
function stamp(ms){let sec=Math.floor(ms/1000);return pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)+','+str(ms%1000).padStart(3,'0')}
function exportCc(){
 const lines=run.parts.flatMap(s=>s.q).map(([a,b,t],i)=>[i+1,stamp(a-current.start)+' --> '+stamp(b-current.start),t].join('\n')).join('\n\n');
 saveTo(current.c+'-中文字幕.srt',lines+'\n')
}


/* Animations and problem sets share section IDs. Problems use original practice data. */
const prett=n=>Number.isFinite(n)?String(+n.toFixed(3)).replace('-','−'):'—';
function chart(a){
 let w=Math.max(.01,...a.map(([,num])=>Math.abs(num)));
 return '<div class="plots">'+a.map(([s,n])=>'<div class="plot'+(n<0?' neg':'')+'"><span>'+esc(s)+'</span><div><i style="width:'+Math.min(1,Math.abs(n)/w)*100+'%"></i></div><b>'+prett(n)+'</b></div>').join('')+'</div>'
}
function viz(body,width=588,h=175){
 return '<div class="viz"><svg viewBox="0 0 '+width+' '+h+'" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" font-size="17" fill="currentColor" style="display:block;font-weight:530">'+body+'</svg></div>'
}
const vline=(x,y,h,k,hot=false,l=3,d=false)=>'<path d="M'+x+' '+y+'L'+h+' '+k+'" stroke="var(--'+(hot?'focus':'bar')+')" stroke-width="'+l+'" fill="none" stroke-linecap="round" '+(d?'stroke-dasharray="7 6"':'')+'/>',
vtx=(x,y,t,hot)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" fill="var(--'+(hot?'onkey':'txt')+')">'+esc(t)+'</text>',
vrect=(x,y,s,h,w=105)=>'<rect x="'+(x-w/2)+'" y="'+(y-24)+'" width="'+w+'" height="48" rx="8" fill="var(--'+(h?'key':'sunken')+')"/>'+vtx(x,y,s,h),
vdot=(x,y,r,hot=true)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+(hot?'focus':'bar')+')"/>';
const labDefs=[],labMap=new Map(),labState=new Map();
function problem(c,ref,name,statement,fields,calc,task,why,small=''){
 let k=c+'-'+(labMap.get(c)||[]).length;
 if(!labMap.has(c))labMap.set(c,[]);
 const item={c,ref,k,name,statement,fields,calc,task,why,small};
 labDefs.push(item);
 labMap.get(c).push(item)
}
const whole=(name,init,lo=1,hi=10,unit='',step=1)=>[name,init,lo,hi,unit,step],pctg=(name,v)=>whole(name,v,0,100,'%',5),money=(name,v,lo=1,hi=200)=>whole(name,v,lo,hi,' 万元'),days=(name,v,w=14)=>whole(name,v,1,w,' 天'),qf=prett;
function mathCases(){
 problem('1.1.1','b1.1.1','猜中的消息值多少比特','每种结果等可能，消息恰好告诉你其中哪一种发生了。改变候选数，观察不确定性怎样改变。',[whole('等可能结果',4,1,16,' 种')],([n])=>{
  let v=Array.from({length:16},(_,i)=>vdot(61+67*(i%8),41+61*Math.floor(i/8),i===0?23:16,i<n)+(i===0?vtx(61,41,'✓',true):'')).join('');
  return ['信息量 '+qf(Math.log2(n))+' 比特',['出现概率 p = 1 ÷ '+n,'I = −log₂ p = log₂ '+n,'在等概率情形下，每个结果的信息量相同，平均信息熵也等于这个数。'],viz(v,588,146)]
 },'把 4 种结果改为 8 种，信息量翻倍了吗？','从 2 比特变为 3 比特。候选数翻倍，信息量增加 1 比特。若事件必然发生，信息量为 0。');
 problem('7.2.3','b7.2.3a','有项目和无项目','去年净效益 100 万元，今年自然增长。评估项目时，先把今年即使不做项目也能挣的钱扣掉。',[money('无项目预测',110,60,160),money('有项目预测',135,60,190)],([a,b])=>['增量净效益 '+qf(b-a)+' 万元',['同一年度、有项目减无项目。',b+' − '+a+' = '+qf(b-a)+' 万元。','和去年直接比较会得到 '+qf(b-100)+' 万元，其中混入了外部因素。'],chart([['去年',100],['今年无项目',a],['今年有项目',b]])],'若今年两种预测都比去年多 20 万，该项目带来的增量是多少？','0 万元。比较的是同一评价期内两个方案的差额。');
 problem('9.5.3','b9.5.3','把“容易上手”改成验收条件','受试者须在一分钟内独立下单，成功率至少达到约定值。把百分比换成最低人数。',[whole('参与人数',20,5,50,' 人'),pctg('目标成功率',90),whole('实际成功',18,0,50,' 人')],([n,t,a])=>{
 if(a>n)return ['实际成功人数不能大于参与人数',['降低成功人数，或增加参与人数。'],''];
 const m=Math.ceil(n*t/100),p=a/n*100;
 return [(a>=m?'达到':'未达到')+'约定标准',['最低成功人数 = 向上取整（'+n+' × '+t+'%）= '+m+' 人。','实测 '+a+' ÷ '+n+' ≈ '+qf(p)+'%。','给出对象、条件、行为和通过阈值，才方便现场复测。'],chart([['参与人数',n],['最低通过',m],['实际成功',a]])]
 },'改成 19 人试用，目标成功率 90%，17 人成功能通过吗？','最低人数为 18。17 ÷ 19 约为 89.47%，未达到目标。');
 problem('10.6.2','b10.6.2','三点估算与波动','给同一项任务估三个工期。这里采用贝塔分布的常用近似。',[days('乐观 O',2,24),days('最可能 M',5,24),days('悲观 P',14,24)],([o,m,p])=>{
 if(!(o<=m&&m<=p))return ['请保持 O ≤ M ≤ P',['乐观时间最短，悲观时间最长。'],''];
 let e=(o+4*m+p)/6,s=(p-o)/6;
 return ['期望工期 '+qf(e)+' 天',['（'+o+' + 4 × '+m+' + '+p+'）÷ 6 ≈ '+qf(e)+' 天。','标准差 σ =（'+p+' − '+o+'）÷ 6 ≈ '+qf(s)+' 天，方差约为 '+qf(s*s)+' 天²。','若题目指定三角分布，等权平均为 '+qf((o+m+p)/3)+' 天。'],chart([['乐观 O',o],['最可能 M',m],['悲观 P',p],['期望值',e]])]
 },'若 O 和 P 都不改变，只增大 M，标准差会增大吗？','不会。这个近似公式里，标准差只取决于 P 与 O 的差。多个独立活动组成固定路径时，先相加方差再开方。');
 problem('10.7.2','story','压缩哪项活动才有用','完成 A 后，B、C 并行。两项都完成，D 才能开始。假定资源充足，活动之间没有额外时滞。',[days('活动 A',2),days('活动 B',4),days('活动 C',2),days('活动 D',3)],([a,b,c,d])=>{
  let i=b>=c,j=c>=b,l=a+b+d,r=a+c+d;
  let fig=vline(78,90,294,40,i,4)+vline(78,90,294,140,j,4)+vline(294,40,510,90,i,4)+vline(294,140,510,90,j,4)+vrect(78,90,'A　'+a+' 天',true)+vrect(294,40,'B　'+b+' 天',i)+vrect(294,140,'C　'+c+' 天',j)+vrect(510,90,'D　'+d+' 天',true);
  return ['总工期 '+Math.max(l,r)+' 天',['上路 A、B、D 共 '+l+' 天。下路 A、C、D 共 '+r+' 天。','关键路径为 '+(b===c?'A–B–D 和 A–C–D。两条路径同长。':(b>c?'A–B–D。':'A–C–D。')),'B 总时差 '+Math.max(0,c-b)+' 天，C 总时差 '+Math.max(0,b-c)+' 天。此图以最早完工时间作为计划期限。'],viz(fig,588,180)]
 },'恢复原题后，把 C 缩到一天。再把 B 缩到三天，哪次真正提前了交付？','第一次仍是 9 天。第二次缩到 8 天。若两路一样长，单独压缩其中一路不改变总工期。');
 problem('10.7.2','b10.7.2c','赶工成本斜率','假定压缩范围内成本随天数线性变化。先算多花的钱，再除以最多能节省的工期。',[days('正常工期',6),days('最短工期',4),whole('正常成本',2000,500,5000,' 元',100),whole('赶工成本',3200,500,6800,' 元',100)],([n,m,c,d])=>n<=m||d<c?['请核对天数与费用',['最短工期应小于正常工期，赶工成本应不低于正常成本。'],'']:['每缩短一天多花 '+qf((d-c)/(n-m))+' 元',['最多缩短 '+(n-m)+' 天，新增成本 '+(d-c)+' 元。','斜率 =（'+d+' − '+c+'）÷（'+n+' − '+m+'）。','选定赶工对象后，需重新计算所有路径。'],chart([['正常成本',c],['赶工成本',d]])],'两条关键路径分别赶工一天需 300 元和 400 元，共同活动赶工一天需 500 元，怎样更省？','在三者均能压缩、没有其他约束时，压共同活动一天需 500 元，各压一天共 700 元。');
 problem('10.8.2','b10.8.2','读懂燃尽图','以故事点为单位，同一天可能既完成任务又新增范围。',[whole('早上剩余',20,1,60,' 点'),whole('今天完成',5,0,50,' 点'),whole('今天新增',8,0,35,' 点')],([a,b,c])=>b>a?['先核对完成量',['此例先交付已有任务，后增加范围。完成量不能大于原有任务量。'],'']:['收工还剩 '+(a-b+c)+' 点',['剩余 = '+a+' − '+b+' + '+c+'。','当天净变化 '+qf(c-b)+' 点。只看曲线斜率无法判断团队实际完成量。'],chart([['原剩余',a],['完成后',a-b],['加范围后',a-b+c]])],'收工时剩余点数上升，一定说明今天没干活吗？','未必。若新增 8 点、完成 5 点，剩余会上升 3 点。');
 problem('11.6.2','b11.6.2a','同一组数据，三种完工估算','单位为万元。BAC 是完工预算，PV 是计划价值，EV 是挣值，AC 是实际成本。按题设选择适用假设。',[money('BAC',100),money('PV',60),money('EV',40),money('AC',50)],([bac,pv,ev,ac])=>{
 if(ev>bac||pv>bac)return ['检查是否采用同一基准',['本题假定 PV 和 EV 均不超过总预算。'],''];
 let c=ev/ac,s=ev/pv,t=bac-ev;
 return ['CPI '+qf(c)+'　·　SPI '+qf(s),['CV = EV − AC = '+qf(ev-ac)+' 万元，SV = EV − PV = '+qf(ev-pv)+' 万元。','非典型偏差，剩余工作按预算效率做。EAC = AC + BAC − EV ≈ '+qf(ac+t)+' 万元。','后续沿用当前成本效率，EAC = BAC ÷ CPI ≈ '+qf(bac/c)+' 万元。','若题设要求同时考虑成本与进度效率，EAC = AC + (BAC − EV) ÷ (CPI × SPI) ≈ '+qf(ac+t/(c*s))+' 万元。',t===0?'本例全部预算工作量已经挣得，不再计算剩余工作的绩效要求。':bac>ac?'若仍以 BAC 为目标，TCPI = (BAC − EV) ÷ (BAC − AC) ≈ '+qf(t/(bac-ac))+'。':'剩余预算已用尽，还有未完工作。应重新评估目标。'],chart([['预算 BAC',bac],['计划 PV',pv],['挣值 EV',ev],['实际 AC',ac]])]
 },'原题数据下，为何会出现 110 万和 125 万两种答案？','差异来自剩余工作效率。偏差仅发生一次时取 110 万，后续仍维持当前 CPI 时取 125 万。SV 是价值差，不能直接当成迟了几天。');

 const persons=(s,n,max=100)=>whole(s,n,0,max,' 人');
 problem('13.5.2','b13.5.2','两位候选人，调一次权重','两人都能准时到场且有资质。下列各项满分为 10 分，成本得分越高表示越有优势。乙的经验、成本得分固定为 7、9。',[whole('甲的经验得分',9,0,10),whole('甲的成本得分',7,0,10),pctg('经验权重',60)],([e,c,w])=>{
  let a=e*w+c*(100-w),b=7*w+9*(100-w);
  return [a===b?'两人同分':(a>b?'甲':'乙')+'领先 '+qf(Math.abs(a-b)/100)+' 分',['经验占 '+w+'%，成本占 '+(100-w)+'%。','甲 = '+e+' × '+w+'% + '+c+' × '+(100-w)+'% = '+qf(a/100)+' 分。','乙 = 7 × '+w+'% + 9 × '+(100-w)+'% = '+qf(b/100)+' 分。'],chart([['甲',a/100],['乙',b/100]])]
 },'如果甲的证书已过期，能靠加高经验权重让他中选吗？','不行。先筛掉不满足硬性条件的人，再按事先约定的标准加权评分。');
 problem('14.3.2','b14.3.2a','群里多一人，会多几条渠道','项目经理也计入总人数。连线按无向关系计算，两个人互传消息只算一条。',[whole('团队总人数',6,2,12,' 人')],([n])=>{
  const radius=78,pts=Array.from({length:n},(_,i)=>[Math.sin(2*Math.PI*i/n)*radius, -Math.cos(2*Math.PI*i/n)*radius]);
  let f='';
  for(let i=0;i<n;i++){const a=pts[i];for(let j=i+1;j<n;j++){
   const b=pts[j];f+=vline(147+a[0],103+a[1],147+b[0],103+b[1],i===0,2.5);
   if(!i)f+=vline(441+a[0],103+a[1],441+b[0],103+b[1],true,2.5)
  }}
  for(const [i,[x,y]]of pts.entries())for(let h of[147,441])f+=vdot(h+x,103+y,12,i===0);
  let links=n*(n-1)/2;
  return ['两两沟通共 '+links+' 条',['全互联要把每对的两个顺序合为一条。'+n+' × '+(n-1)+' ÷ 2 = '+links+'。','若成员只与经理沟通，星形结构有 '+(n-1)+' 条。','这时再新加 1 人，全互联会增加 '+n+' 条，星形只增加 1 条。'],viz(f+vtx(147,225,'两两相连 · '+links)+vtx(441,225,'仅联系经理 · '+(n-1)),588,249)]
 },'题干说“经理带领五名开发人员”，按全互联口径有十条吗？','有六个人，共十五条。先看经理是否已算进总人数，再分清问的是总数还是新增数。');
 problem('15.6.2','b15.6.2a','冒险一试，还是稳拿三万','甲若成功会获利，失败则亏损。乙确定获利 3 万元。决策者风险中性，金额为净收益。',[pctg('成功率',60),money('成功获利',10,1,30),money('失败损失',5,0,25)],([p,w,l])=>{
  let x=(p*w-(100-p)*l)/100,t=(l+3)/(l+w)*100;
  const f=vline(123,90,339,42,true)+vline(123,90,339,138)+vrect(103,90,'甲方案',true,109)+vrect(412,43,'成功 '+p+'%　+'+w+' 万',false,244)+vrect(412,137,'失败 '+(100-p)+'%　−'+l+' 万',false,244);
  return ['甲的期望值为 '+qf(x)+' 万元',['EMV = '+p+'% × '+w+' + '+(100-p)+'% × (−'+l+') = '+qf(x)+' 万元。','乙能获利 3 万元。'+(x===3?'两者期望值相同。':'按期望值选'+(x>3?'甲。':'乙。')),t<=100?'成功率达到约 '+qf(t)+'% 时，两者期望相等。':'即使甲一定成功，也比不上乙。'],viz(f)]
 },'甲方案平均能赚四万元，代表这一次最少赚四万元吗？','单次结果为盈利十万或亏损五万。期望值是概率加权平均。若承担不起损失，还需考虑风险承受能力。');
 problem('16.6.1','b16.6.1b','总价与成本加固定费用','一份合同约定总价 100 万元，另一份报销全部允许成本，另付固定费用 10 万元。无变更与其他调价条款。',[money('允许成本',80,40,140)],([x])=>['两份合同相差 '+qf(Math.abs(90-x))+' 万元',['固定总价下，买方支付 100 万元，卖方利润 '+qf(100-x)+' 万元。','成本加固定费用下，买方支付 '+x+' + 10 = '+(x+10)+' 万元。','两种合同在成本为 90 万元时，支付额相同。'],chart([['总价合同',100],['成本加固定费用',x+10]])],'把允许成本由 80 万改成 90 万，哪一份合同的费用仍为 10 万？','成本加固定费用合同。固定的是费用，买方支付总额随允许成本增加。');
 problem('16.6.1','b16.6.1c','节约的二十万，怎样分给卖方','成本加激励费用合同。目标成本 100 万元，目标费用 10 万元。仅考虑节约情形，未触及费用上下限。',[money('允许成本',80,45,100),pctg('卖方分享比例',30)],([a,p])=>{
 let bonus=(100-a)*p/100;
 return ['买方支付 '+qf(a+10+bonus)+' 万元',['节约额 = 100 − '+a+' = '+(100-a)+' 万元。','卖方奖励 = '+(100-a)+' × '+p+'% = '+qf(bonus)+' 万元。','总支付 = 成本 + 目标费用 + 奖励。买方相较目标价格节约 '+qf(100-a-bonus)+' 万元。'],chart([['允许成本',a],['目标费用',10],['卖方奖励',bonus],['总支付',a+10+bonus]])]
 },'买方保留节约额的 70%，卖方能拿到节约额的几成？','三成。20 万节约额中卖方得 6 万，买方支付 80 + 10 + 6 = 96 万。');
 problem('16.6.1','b16.6.1d','算出公式价，还要看限价','总价加激励费用合同。目标成本 100 万元，目标利润 10 万元，卖方分担 30% 的成本差额。',[money('实际成本',120,70,160),money('最高限价',122,110,145)],([a,m])=>{
 let p=10+(100-a)*.3,r=a+p,y=Math.min(m,r);
 return ['实际支付 '+qf(y)+' 万元',['调整后利润 = 10 + (100 − '+a+') × 30% = '+qf(p)+' 万元。','公式价 = '+a+' + ('+qf(p)+') = '+qf(r)+' 万元，'+(r>m?'受限价约束。':'在限价之内。'),'卖方实际利润 = 支付额 − 实际成本 = '+qf(y-a)+' 万元。','总承担点 = 100 + ('+m+' − 110) ÷ 70% ≈ '+qf(100+(m-110)/.7)+' 万元。超过该成本后买方支付额不再增加。'],chart([['实际成本',a],['公式价',r],['最高限价',m],['实付',y]])]
 },'成本达到 120 万元，计算出利润是 4 万元，卖方一定能拿到 4 万吗？','原题公式价为 124 万，限价 122 万。实际利润为 122 − 120 = 2 万元。');
 problem('16.6.1','b16.6.1e','工料合同，拆开单价和数量','工时费按实际确认工时计，材料据实支付。假设所有费用都符合约定，没有触及总额上限。',[whole('工时单价',200,50,500,' 元',10),whole('确认工时',30,1,50,' 小时'),whole('材料费',1000,0,5000,' 元',100)],([p,t,m])=>['合计 '+(p*t+m)+' 元',['工时费 = '+p+' × '+t+' = '+(p*t)+' 元。','另加材料费 '+m+' 元。核对有效工时单和材料凭证。'],chart([['工时费',p*t],['材料费',m]])],'若合同的最高支付额为 6500 元，原题的 7000 元可直接全付吗？','不可。先核实合同约定的最高金额与变更情况，再按授权程序处理可能的超额。');

 problem('18.5.1','b18.5.1a','总共一小时，扳手只动了十分钟','车场只有三个顺序环节。先查清时间花到哪儿，才能判断该怎样改进。',[whole('实际检修',10,5,30,' 分钟'),whole('等签字',40,0,60,' 分钟'),whole('等交接',10,0,30,' 分钟')],([x,y,z])=>{
 let t=x+y+z;
 return [t+' 分钟中等了 '+(y+z)+' 分钟',['总时间 = '+x+' + '+y+' + '+z+' = '+t+' 分钟。','检修时间所占比例约 '+qf(x/t*100)+'%。','若等签字时间减半，总共能节省 '+qf(y/2)+' 分钟。'],chart([['检修',x],['等签字',y],['等交接',z]])]
 },'既然签字环节花时最长，直接取消安全确认行不行？','先分清必要检查与排队。可以提前备齐材料或协调审批时段，保留必要的安全控制。');
 problem('18.7.1','b18.7.1a','从申请算，还是从开工算','在本例中，提前期从受理开始算，周期时间从实际开始处理算，两者均到交付为止。以受理时刻为零点。',[whole('开工前等待',2,0,12,' 天'),days('开始到交付',2)],([a,b])=>['提前期 '+(a+b)+' 天，周期时间 '+b+' 天',['客户一共等了 '+(a+b)+' 天。','差值 = 提前期 − 周期时间 = '+a+' 天，是本例进入处理队列后的等待时间。'],chart([['提前期',a+b],['周期时间',b],['开工前等待',a]])],'检修流程没有缩短，提前期有没有可能变短？','可以。排队方式改善后，开工前的等待就可能缩短。注意题目规定的计时起点和终点。');
 problem('18.7.1','b18.7.1b','多一位中立者，净推荐值变不变','问卷按 0 到 10 评分。9、10 分归推荐者，7、8 分归中立者，0 至 6 分归贬损者。',[persons('推荐者',60),persons('中立者',25),persons('贬损者',15)],([p,q,r])=>{
 let s=p+q+r;
 if(!s)return ['尚无有效问卷',['至少输入一位有效受访者。'],''];
 return ['净推荐值 '+qf(100*(p-r)/s),['全部有效问卷共 '+s+' 份。','推荐者占 '+qf(100*p/s)+'%，贬损者占 '+qf(100*r/s)+'%。','NPS = ('+p+' − '+r+') ÷ '+s+' × 100。范围为 −100 到 100。'],chart([['推荐者',p],['中立者',q],['贬损者',r]])]
 },'原题再收到 25 份 8 分问卷，应该继续报 45 吗？','新的 NPS 为 36。推荐者和贬损者没有变，分母从 100 增加到 125。');
 problem('20.3.2','story','把节省额换成投资回报率','周期固定，只算流程改进带来的返工成本节省与改进投入。忽略折现及其他收支。',[money('投入',20,1,100),money('避免的返工费',28,0,100)],([x,y])=>['投资回报率 '+qf((y-x)/x*100)+'%',['净收益 = '+y+' − '+x+' = '+qf(y-x)+' 万元。','ROI = 净收益 ÷ 投入 × 100%。','先用同样的时间范围和货币单位，再比较不同方案。'],chart([['投入',x],['节省',y],['净收益',y-x]])],'节省 28 万，投入 20 万，为什么不能直接报 140%？','那是节省额与投入之比。本题净收益要先减去投入，得到 8 万，投资回报率为 40%。');
 problem('20.3.2','z220.3.2e1','省下外包费，多久能回本','只在期初购置一次，随后每年节省和维护支出稳定、均匀发生，忽略折现。',[money('期初购置',12,1,50),money('年节省额',8,1,30),money('年维护支出',2,0,25)],([x,y,z])=>{
 let f=y-z;
 return [f>0?'静态回收期 '+qf(x/f)+' 年':'按现有条件无法回收',['年净节省 = '+y+' − '+z+' = '+qf(f)+' 万元。',f>0?'回收期 = '+x+' ÷ '+f+'。需确认使用寿命足够。':'年净节省非正，无法靠这笔现金流抵消初始投入。'],chart([['期初购置',x],['年节省额',y],['年维护支出',z]])]
 },'年维护支出从 2 万变为 5 万，回收期变成多少年？','净节省由 6 万降为 3 万，静态回收期从两年变为四年。');
 problem('20.4.1','z220.4.1e1','正态曲线下有多少次落在区间里','假设办理时间服从正态分布，改变均值与标准差。阴影表示均值两侧各取相同倍数的标准差。',[whole('均值 μ',10,9,20,' 分钟'),whole('标准差 σ',1,.5,3,' 分钟',.5),whole('向两侧各取',1,1,3,' σ')],([m,s,r])=>{
  let x=i=>294+i*73,y=i=>163-125*Math.exp(-.5*i*i),shape=(a,b)=>Array.from({length:121},(_,j)=>{let i=a+(b-a)*j/120;return x(i).toFixed(2)+' '+y(i).toFixed(2)}).join(' '),pop=[0,68.27,95.45,99.73][r];
  let g='<polygon points="'+x(-r)+' 163 '+shape(-r,r)+' '+x(r)+' 163" fill="var(--select)"/><polyline points="'+shape(-3.8,3.8)+'" fill="none" stroke="var(--focus)" stroke-width="3.4"/>'+vline(13,163,576,163,false,2);
  for(let i of [-r,0,r])g+=vline(x(i),y(i),x(i),163,true,2,true)+vdot(x(i),163,4)+vtx(x(i),188,qf(m+i*s)+' 分');
  return ['约 '+pop+'% 落在区间内',['μ ± '+r+'σ = '+m+' ± '+qf(r*s)+'，区间为 '+qf(m-r*s)+' 至 '+qf(m+r*s)+' 分钟。','曲线左右对称，每侧约 '+qf((100-pop)/2)+'% 在区间外。','横轴按 σ 缩放。这个比例来自正态假设，不能直接套在任意数据上。'],viz(g,588,211)]
 },'假定每次都很稳定地花 10 分钟，服务要求是 8 分钟以内，能说已经达标吗？','不能。统计上的稳定性描述过程波动，是否达标要看规格要求和实际分布。');
 const rate=(s,i)=>whole(s,i,0,30,'%',1);
 problem('21.1.1','b21.1.1','复利多出的二十元从哪来','期初存入一次，按年计息，本金和年利率不变。分别计算期末本利和。',[whole('本金',8000,1000,20000,' 元',500),rate('年利率',5),whole('存期',2,1,12,' 年')],([x,r,t])=>{
 let a=x*(1+t*r/100),b=x*(1+r/100)**t;
 return ['复利多 '+qf(Math.max(0,b-a))+' 元',['单利 = '+x+' × (1 + '+r+'% × '+t+') ≈ '+qf(a)+' 元。','复利 = '+x+' × (1 + '+r+'%)^'+t+' ≈ '+qf(b)+' 元。','第二年起，前期利息也会计息。'],chart([['本金',x],['单利本利和',a],['复利本利和',b]])]
 },'利率大于零，存期只有一年，复利比单利多多少？','零元。第一年的利息还没有机会再次产生利息。');
 problem('21.1.2','b21.1.2a','回收期有两个答案','期初投资，未来两年各有一笔净流入。各年按年末折现，年内回收期用线性插值估计。单位为万元。',[money('期初投资',100),money('第一年净流入',66,0,150),whole('第二年净流入',60.5,0,150,' 万元',.5),rate('折现率',10)],([x,a,b,i])=>{
 let v=1+i/100,m=a/v,n=b/(v*v);
 const pay=(a,b)=>a>=x-1e-9?qf(x/a)+' 年':a+b>=x-1e-9?qf(1+(x-a)/b)+' 年':'两年内未回收';
 return ['动态回收期　'+pay(m,n),['静态回收期　'+pay(a,b)+'。','第一年流入现值 = '+a+' ÷ '+qf(v)+' ≈ '+qf(m)+' 万，第二年 ≈ '+qf(n)+' 万。',m<x-1e-9&&m+n>=x-1e-9?'动态回收期 ≈ 1 + ('+x+' − '+qf(m)+') ÷ '+qf(n)+'。':'每期先求现值，再看累计值何时从负转为非负。','两年净现值 NPV ≈ '+qf(m+n-x)+' 万元。'],chart([['初始投资',x],['首年流入现值',m],['两年流入现值',m+n]])]
 },'若折现率调为零，静态与动态回收期会不同吗？','相同。原题未折现时，第一年后差 34 万，第二年回收 60.5 万，用 1 + 34 ÷ 60.5 得到约 1.56 年。');
 problem('21.1.2','b21.1.2b','净现值率，分母也要折现','期初和一年后各投一笔，给定项目净现值。调整投资计划时，假设其他收益随之调整，使给定净现值保持不变。',[money('期初投资',50,1,120),money('次年投资',55,0,120),money('净现值',10,-40,80),rate('折现率',10)],([x,y,n,r])=>{
 let a=y/(1+r/100);
 return ['净现值率 '+qf(n/(x+a)*100)+'%',['后续投资现值 = '+y+' ÷ (1 + '+r+'%) ≈ '+qf(a)+' 万元。','投资现值合计约 '+qf(x+a)+' 万。','净现值率 = 项目净现值 ÷ 投资现值合计。'],chart([['期初投资',x],['后续投资现值',a],['投资现值合计',x+a]])]
 },'净现值和净现值率哪个带货币单位？','净现值是金额。净现值率衡量单位投资现值对应的净贡献。');
 problem('21.1.2','b21.1.2c','内部收益率的直线近似','已知两个折现率对应的净现值，一正一负。假定项目现金流常规，目标附近只有一个过零点。',[rate('较低折现率',15),rate('较高折现率',20),money('左侧净现值',3,1,20),money('右侧净现值',-3,-20,-1)],([a,b,p,q])=>{
 if(b<=a)return ['需满足左侧折现率小于右侧',['调整折现率区间再观察。'],''];
 let r=p/(p-q),v=a+(b-a)*r,y=30+130*r,x=71+446*r;
 return ['IRR 约为 '+qf(v)+'%',['插值比例 = '+p+' ÷ ('+p+' + '+(-q)+') ≈ '+qf(r)+'。','IRR ≈ '+a+'% + ('+b+'% − '+a+'%) × '+qf(r)+'。','IRR 是让 NPV 为 0 的折现率。插值是近似，必要时缩小区间。'],viz(vline(11,y,577,y)+vline(71,30,517,160,true,3)+vdot(71,30,4)+vdot(517,160,4)+vdot(x,y,6)+vtx(71,12,a+'% · +'+p+' 万')+vtx(517,185,b+'% · '+qf(q)+' 万')+vtx(Math.min(444,Math.max(144,x)),y+(y>90?-19:20),'NPV = 0'),588,202)]
 },'左右净现值绝对值一大一小，仍取折现率正中间吗？','插值点更靠近净现值绝对值较小的那端。只有绝对值相等时，直线过零点才在中间。');
 problem('21.1.2','b21.1.2d','一样好用的两套设备，选哪套','两套设备寿命、服务效果相同，无残值差异。甲分两期付费，乙现在一次付清。单位为万元。',[money('甲现在付',30,0,90),money('甲一年后付',11,0,90),money('乙现在付',41),rate('折现率',10)],([x,y,a,r])=>{
 let p=x+y/(1+r/100);
 return [Math.abs(p-a)<1e-7?'费用现值相同':(p<a?'甲':'乙')+'便宜约 '+qf(Math.abs(p-a))+' 万元',['甲的费用现值 = '+x+' + '+y+' ÷ (1 + '+r+'%) ≈ '+qf(p)+' 万元。','乙的费用现值 = '+a+' 万元。','效果与寿命相同，选择费用现值较小的方案。'],chart([['甲',p],['乙',a]])]
 },'若使用寿命分别为两年和八年，可直接比两个总费用现值吗？','应先统一比较期或用年值法等合适的方法，明确更新假设与残值。');

 const tinyTable=(h,rows,hot=()=>false)=>'<div class="tiny"><table><thead><tr>'+h.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((arr,i)=>'<tr>'+arr.map((s,j)=>j?'<td'+(hot(i,j-1)?' class="chosen"':'')+'>'+esc(s)+'</td>':'<th scope="row">'+esc(s)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const tag=['甲','乙','丙','丁'],winners=(xs,fun=Math.max)=>xs.map((r,i)=>[r,i]).filter(([r,i])=>Math.abs(r-fun(...xs))<1e-7).map(([r,i])=>tag[i]).join('、');
 problem('21.2.1','b21.2.1b','两条资源线，哪个顶点最赚钱','生产 x、y 两种产品，可分批。每批分别需 1、2 小时复核和 3、1 小时机时。x 和 y 非负，以收益最大为目标。',[whole('复核上限',10,4,20,' 小时'),whole('机时上限',15,4,30,' 小时'),whole('每批 x 收益',4,1,8),whole('每批 y 收益',3,1,8)],([a,b,v,w])=>{
 let z=[[0,0],[Math.min(a,b/3),0]],x=(2*b-a)/5,y=(3*a-b)/5;
 if(x>0&&y>0)z.push([x,y]);
 z.push([0,Math.min(a/2,b)]);
 let values=z.map(([x,y])=>v*x+w*y),best=Math.max(...values),opts=z.filter((t,i)=>Math.abs(values[i]-best)<1e-7),xx=x=>74+402*x/Math.max(a,b/3),yy=y=>215-187*y/Math.max(a/2,b);
 let g='<polygon points="'+z.map(([x,y])=>xx(x)+','+yy(y)).join(' ')+'" fill="var(--select)"/>'+vline(74,14,74,215)+vline(74,215,531,215)+vline(xx(0),yy(a/2),xx(a),yy(0),true,2)+vline(xx(0),yy(b),xx(b/3),yy(0),true,2,true)+vtx(47,18,'y')+vtx(549,215,'x')+vtx(74,238,'0')+vtx(xx(a),235,a)+vtx(42,yy(b),b);
 for(let i=1;i<z.length;i++){
  let [x1,y1]=z[i],key=Math.abs(values[i]-best)<1e-7;
  g+=vdot(xx(x1),yy(y1),key?8:5,key);
 }
 const coord=([x,y])=>'('+qf(x)+', '+qf(y)+')';
 return ['最大收益 '+qf(best),['复核 x + 2y ≤ '+a+'，机时 3x + y ≤ '+b+'。实线表示复核上限，虚线表示机时上限。','代入 '+v+'x + '+w+'y，顶点收益分别为 '+z.map((v,i)=>coord(v)+' 得 '+qf(values[i])).join('，')+'。','最优顶点 '+opts.map(coord).join('、')+'。'+(opts.length>1?'两点连线上的可行解也最优。':'若要求整批生产，还需按整数规划重新检验。')],viz(g,588,253)]
 },'把每批收益调为 x 赚 1、y 赚 2，最优解还唯一吗？','保持两项资源上限不变，目标函数和第一条资源约束的左侧一样。从 (0,5) 到 (4,3) 的整条线段上收益都为 10。');
 problem('21.2.2','b21.2.2a','别只抢最便宜的运输格','第一仓有 15 件，第二仓有 25 件。甲、乙两馆各收 20 件。起始方案是第一仓全给甲，第二仓补齐。表内显示件数和单位运费。',[whole('沿回路调运',1,0,15,' 件'),whole('二仓到乙单价',8,1,12,' 元')],([k,z])=>{
 let a=15-k,b=k,c=5+k,d=20-k,r=3+2-1-z,t=a+3*b+2*c+z*d,s=15+2*5+20*z;
 return ['调整后运费 '+t+' 元',['第一仓从甲移 '+k+' 件到乙，第二仓从乙移 '+k+' 件到甲。','每调一件的费用变化 = 3 + 2 − 1 − '+z+' = '+qf(r)+' 元。','原运费 '+s+' 元，本次变化 '+qf(k*r)+' 元。'+(r<0?'每多调一件都省钱，本例最多调 15 件。':r>0?'每多调一件都更贵，保持起始方案最优。':'不同运量下费用相同。')],tinyTable(['仓库','甲馆','乙馆','供给'],[['一仓',a+' × 1',b+' × 3',15],['二仓',c+' × 2',d+' × '+z,25],['需求',20,20,40]],(i,j)=>i+j===1)]
 },'按 8 元的原单价，为什么最多只能调 15 件？','减号格起初有 15 件和 20 件，调运量不能超过较小者。调 15 件，共省 60 元。');
 problem('21.2.3','b21.2.3b','每人选最小值就能下班吗','三名员工各领一项工作，每项只交给一人。求总工时最少的匹配。改变第二项工作的耗时，观察最优分配。',[whole('甲做第二项',1,1,9,' 小时'),whole('乙做第二项',1,1,9,' 小时'),whole('丙做第二项',2,1,9,' 小时')],([a,b,c])=>{
 let m=[[4,a,3],[2,b,5],[3,c,2]],perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],low=m.map(r=>Math.min(...r)),red=m.map((r,i)=>r.map(v=>v-low[i])),cols=m[0].map((_,j)=>Math.min(...red.map(r=>r[j]))),values=perms.map(p=>p.reduce((v,j,i)=>v+m[i][j],0)),v=Math.min(...values),choices=perms.filter((_,i)=>values[i]===v),p=choices[0];
 return ['最少共 '+v+' 小时',['行最小值为 '+low.join('、')+'。行缩减之后，再按列分别减去 '+cols.join('、')+'。','同一行、同一列都只能选一次。若不能选够三个独立零，还需按最少覆盖线调整并重新匹配。','本例有 '+choices.length+' 种最优分配。图中按甲、乙、丙顺序领取第 '+p.map(j=>j+1).join('、')+' 项，回原表相加，'+p.map((j,i)=>m[i][j]).join(' + ')+' = '+v+' 小时。','小规模时可枚举 6 种排列核对，总工时依次是 '+values.join('、')+' 小时。'],tinyTable(['原表','工作一','工作二','工作三'],m.map((r,i)=>[tag[i],...r]),(i,j)=>p[i]===j)]
 },'甲乙各自的最短时间都在第二项，可以同时取吗？','不可以。两个人不能领同一项。行列缩减不改变方案优劣，最后要回到原表算总工时。');
 problem('21.2.4','b21.2.4','两份预算怎么投','甲乙丙共分两份预算，预算不可拆分且全部投出。表格每个格子都是该投资份数下的总收益，各家收益互不影响。',[whole('甲得一份时',4,0,12),whole('乙得两份时',8,0,12),whole('丙得一份时',5,0,12)],([x,y,z])=>{
 let m=[[0,x,6],[0,3,y],[0,z,6]],best=(b)=>Array.from({length:b+1},(_,i)=>[i,b-i,m[1][i]+m[2][b-i]]).sort((p,q)=>q[2]-p[2])[0],opt=[0,1,2].map(a=>best(2-a)),v=opt.map((p,i)=>m[0][i]+p[2]),a=v.indexOf(Math.max(...v)),alloc=[a,...opt[a].slice(0,2)];
 return ['最高收益 '+v[a],['先算乙和丙。它们分到 0、1、2 份时，最佳总收益依次为 0、'+opt[1][2]+'、'+opt[0][2]+'。','甲分别拿 0、1、2 份，把甲的收益加上余下预算能达到的最优收益，依次得 '+v.join('、')+'。','按最优值回查，可行最优分配为甲 '+a+' 份、乙 '+alloc[1]+' 份、丙 '+alloc[2]+' 份。'],tinyTable(['投入','零份','一份','两份'],m.map((r,i)=>[tag[i],...r]),(i,j)=>alloc[i]===j)]
 },'乙两份的收益最高，为什么原题的两份不全给乙？','全给乙能得 8，甲与丙各一份能得 4 + 5 = 9。比较的是同一总预算下的整体收益。');
 problem('21.2.5','b21.2.5a','先到中转站，未必先到终点','甲是起点，丁是终点。四条有向边从左往右，只允许经乙或经丙。时间均为非负数。',[whole('甲到乙',4,1,12,' 分钟'),whole('乙到丁',6,1,12,' 分钟'),whole('甲到丙',5,1,12,' 分钟'),whole('丙到丁',3,1,12,' 分钟')],([a,b,c,d])=>{
 let l=a+b,r=c+d,i=l<=r,j=r<=l;
 let g=vline(65,95,294,36,i)+vline(294,36,523,95,i)+vline(65,95,294,154,j)+vline(294,154,523,95,j)+vrect(65,95,'甲',true,75)+vrect(294,36,'乙',i,78)+vrect(294,154,'丙',j,78)+vrect(523,95,'丁',true,75)+vtx(174,42,a+' 分')+vtx(414,42,b+' 分')+vtx(174,153,c+' 分')+vtx(414,153,d+' 分');
 return ['最短时间 '+Math.min(l,r)+' 分钟',['经乙 '+a+' + '+b+' = '+l+'，经丙 '+c+' + '+d+' = '+r+'。',l===r?'两条路都可以。':'走'+(i?'甲、乙、丁。':'甲、丙、丁。'),'用 Dijkstra 算法时，当前未确定点中暂定距离最小的才可确定。松弛相邻边后，终点的暂定距离可能变小。'],viz(g,588,192)]
 },'把这张图改成并行工序，汇合点要等两边做完，会取哪个数？','在资源充足、无时滞且两边必须都完成的情况下，取较长的路径。原题问赶路，只需选择较短的路径。');
 problem('21.2.5','b21.2.5b','四栋楼全部连通要花多少','楼与楼之间的线路双向可用。按造价从小到大选边，不能形成环。甲丁固定 9，乙丁固定 7。',[whole('甲乙造价',2),whole('乙丙造价',3),whole('丙丁造价',4),whole('甲丙造价',6)],([a,b,c,d])=>{
 let all=[[0,1,a],[1,2,b],[2,3,c],[0,2,d],[0,3,9],[1,3,7]].sort((s,t)=>s[2]-t[2]),group=[0,1,2,3],used=[],cost=0,skipped=[];
 for(const e of all){let [i,j,v]=e,src=group[i],dest=group[j];if(src===dest){skipped.push(tag[i]+tag[j]);continue}used.push(e);cost+=v;group=group.map(x=>x===src?dest:x);if(used.length===3)break}
 let pt=[[89,45],[499,45],[89,211],[499,211]],g='';
 for(const e of all){let [i,j,v]=e,[x,y]=pt[i],[z,w]=pt[j],hot=used.includes(e);g+=vline(x,y,z,w,hot,hot?4:2,!hot)}
 for(const e of all){let [i,j,v]=e,[x,y]=pt[i],[z,w]=pt[j],p=(i+j===3?.29:.5),u=x+p*(z-x),t=y+p*(w-y);g+='<circle cx="'+u+'" cy="'+t+'" r="15" stroke="var(--line)" fill="var(--card)"/>'+vtx(u,t,v)}
 pt.forEach(([x,y],i)=>{g+=vrect(x,y,tag[i],true,65)});
 return ['最低造价 '+cost,['从便宜的边开始，若两端已经连通就跳过。'+(skipped.length?'本次先后跳过 '+skipped.join('、')+'。':''),'依次选择 '+used.map(([i,j,v])=>tag[i]+tag[j]+'（'+v+'）').join('、')+'。','4 个顶点，正好选出 3 条边。'+used.map(e=>e[2]).join(' + ')+' = '+cost+'。相同造价时可能有多棵最小生成树。'],viz(g,588,254)]
 },'把甲丙改成 1，最便宜的三条边都可以选吗？','不能。甲丙、甲乙、乙丙会围成三角形，丁仍孤立。选甲丙、甲乙、丙丁，总造价 7。');

 problem('21.2.6','b21.2.6','一边保底，一边封顶','两人零和博弈，格子是甲的收益。甲选行，想赚得更多。乙选列，想让甲赚得更少。',[whole('第一行第一列',5,-5,10),whole('第一行第二列',2,-5,10),whole('第二行第一列',4,-5,10),whole('第二行第二列',1,-5,10)],([a,b,c,d])=>{
 let m=[[a,b],[c,d]],l=[Math.min(a,b),Math.min(c,d)],r=[Math.max(a,c),Math.max(b,d)],v=Math.max(...l),w=Math.min(...r);
 const saddle=(i,j)=>i<2&&j<2&&m[i][j]===l[i]&&m[i][j]===r[j];
 return [v===w?'鞍点值 '+qf(v):'没有纯策略鞍点',['每一行取最小值，甲的最大保证收益为 '+qf(v)+'。','每一列取最大值，乙能把甲的收益压在 '+qf(w)+' 以内。',v===w?'两个界相等，同时为行最小、列最大的格子是鞍点。':'两个界不同。不能直接选一个格子作为纯策略均衡。'],tinyTable(['甲 / 乙','列一','列二','行最小'],[['行一',a,b,l[0]],['行二',c,d,l[1]],['列最大',r[0],r[1],'—']],saddle)]
 },'把表格改成第一行 1、0，第二行 0、1，还有鞍点吗？','没有。行最小值中的最大值为 0，列最大值中的最小值为 1。');
 const plans=[money('乙淡季收益',20,-30,80),money('乙旺季收益',80,30,120),money('丙淡季收益',-20,-50,40),money('丙旺季收益',100,40,140)];
 problem('21.2.7','b21.2.7a','如果当初没选它，会差多少','三个方案分别预测淡季、旺季收益，甲两季都赚 40 万。每一列先找最好收益，再算各自少赚的钱。单位为万元。',plans,([a,b,c,d])=>{
 let m=[[40,40],[a,b],[c,d]],x=Math.max(40,a,c),y=Math.max(40,b,d),r=m.map(([p,q])=>[x-p,y-q]),w=r.map(t=>Math.max(...t)),v=Math.min(...w);
 return ['最小最大后悔值为 '+v+' 万元',['淡季最好赚 '+x+' 万，旺季最好赚 '+y+' 万。','比如乙的两个后悔值为 '+x+' − ('+qf(a)+') = '+(x-a)+'、'+y+' − '+b+' = '+(y-b)+' 万。','每个方案取最大后悔值，再从中取最小。应选'+winners(w,Math.min)+'。'],tinyTable(['方案','淡季悔值','旺季悔值','最大值'],r.map((t,i)=>[tag[i],...t,w[i]]),(i,j)=>j===2&&w[i]===v)]
 },'表格给的是损失额，得到后悔值时还拿列最大值去减吗？','损失越低越好，应用实际损失减去该列最小损失。得到后悔值之后，仍选最大后悔值最小的方案。');
 problem('21.2.7','b21.2.7b','选稳定、搏上限，还是算平均','甲淡旺两季都赚 40 万，乙分别赚 20、80 万，丙分别赚 −20、100 万。没有概率时比较三种准则，再试试给出概率。',[pctg('旺季概率',50)],([p])=>{
 let m=[[40,40],[20,80],[-20,100]],v=m.map(([a,b])=>((100-p)*a+p*b)/100),full=((100-p)*40+p*100)/100;
 return ['按期望收益选'+winners(v),['乐观准则看最高收益，选丙。悲观准则看最低收益中最大的，选甲。','等可能时分别是 40、50、40 万元，选乙。给定概率后要改用加权平均。','按当前概率，事先知道淡旺季就能取得期望收益 '+qf(full)+' 万元。完全信息价值 = '+qf(full)+' − '+qf(Math.max(...v))+' = '+qf(full-Math.max(...v))+' 万元。'],tinyTable(['方案','淡季','旺季','期望收益'],m.map((t,i)=>[tag[i],...t,qf(v[i])]),(i,j)=>j===2&&v[i]===Math.max(...v))]
 },'若事先就能确定是旺季，预报还值多少钱？','0 元。直接选丙就能获得最高收益，额外的完全信息不会再提升结果。');
}
mathCases();

const labId=k=>labDefs.find(x=>x.k===k),labValues=item=>labState.get(item.k)||item.fields.map(f=>f[1]),labGroups=[['概念、立项与验收',1,9],['进度与挣值',10,11],['资源、沟通、风险与合同',12,17],['绩效、回报与波动',18,20],['利息与现金流',21,21,1],['规划与决策',21,21,2]];
function labAns(item,values){
 let [out,expl,fig]=item.calc(values);
 return '<div class="labresult">'+esc(out)+'</div>'+fig+ul(expl,true,'worksteps')
}
const labAt=item=>item.ref==='story'?0:D.anchors[item.ref];
function labBox(item,inplace=false){
 let {k,c,task,why,name,statement,fields}=item,at=labAt(item),u=byCode.get(c);
 let values=labValues(item);
 let replay=inplace?btn('reviewlab','回看 '+fmt(at),'go','stamp','data-at="'+(u.start+at)+'"'):'<a class="btn" href="'+learnLink(c,true,at)+'">'+ic('go',15)+'回看讲解 '+fmt(at)+'</a>';
 return '<section class="labbox" data-id="'+k+'" aria-label="'+esc(name)+'"><div class="labtop"><h2>'+esc(name)+'</h2>'+replay+'</div><p class="statement">'+esc(statement)+'</p><div class="labrow"><div class="varlist">'+
 fields.map(([nm,first,low,high,unit,step],i)=>{
  let id='f'+k+'-'+i;
  return '<div class="slide"><div><label for="'+id+'">'+esc(nm)+'</label><output for="'+id+'">'+esc(values[i]+unit)+'</output></div><input id="'+id+'" type="range" aria-label="'+esc(nm)+'" min="'+low+'" max="'+high+'" value="'+values[i]+'" step="'+step+'" aria-valuetext="'+esc(values[i]+unit)+'" data-var="'+i+'"></div>'
 }).join('')+btn('labreset','恢复原题','replay','bare')+
 '</div><div class="results" aria-live="polite" aria-atomic="true">'+labAns(item,values)+'</div></div>'+
 '<div class="labthought"><span>再试一次</span>'+ask(task,why,'','核对答案')+'</div></section>'
}
function labChange(el,reset=false){
 let box=el.closest('.labbox'),o=labId(box.dataset.id),values=labValues(o);
 if(reset)values=o.fields.map(f=>f[1]);else values[+el.dataset.var]=Number(el.value);
 labState.set(o.k,values);
 $$('[data-var]',box).forEach((x,i)=>{
  let display=values[i]+o.fields[i][4];x.value=values[i];x.setAttribute('aria-valuetext',display);$('output',x.parentNode).textContent=display;
 });
 $('.results',box).innerHTML=labAns(o,values);
 if(reset)$('details',box).open=false
}
function miniLab(u){
 let arr=labMap.get(u.c);
 return '<div class="trybar">'+ic('lab')+'<span>拖动滑块，看看结果如何变化。</span><a href="#lab" class="link">全部 '+labDefs.length+' 题</a></div>'+arr.map(o=>labBox(o,true)).join('')
}
function labPage(id){
 main.className='shell subpage labpage';
 let item=labId(id);
 if(item){
  let u=byCode.get(item.c),i=labDefs.indexOf(item),next=labDefs[i+1],prev=labDefs[i-1];
  const link=(q,l)=>q?'<a href="#lab/'+q.k+'"><small>'+l+'　'+q.c+'</small>'+esc(q.name)+'</a>':'<span></span>';
  main.innerHTML='<div class="crumb"><a href="#lab">动手算</a><span>/</span><a href="'+learnLink(u.c)+'">'+inBook(u)+'</a></div>'+
   '<h1>'+esc(byChap(u.n).title)+'</h1>'+labBox(item)+
   '<div class="nearlab">'+link(prev,'上一题')+link(next,'下一题')+'</div>';
  return
 }
 main.innerHTML='<h1>动手算</h1><p class="lead">'+labDefs.length+' 道推演题，跟着视频换一组数字。先猜趋势，再拖动滑块检验。结果最多保留三位小数。</p>'+
 '<section class="labstart"><div><div class="eyebrow">'+ic('lab',17)+'关键路径法</div><h2>抢回一天工期，先催谁？</h2><p>两项任务并行，短的那条路提前做完，整个项目就能早交付吗？</p><a href="#lab/10.7.2-0" class="btn solid">试着压缩工期</a></div><div>'+labId('10.7.2-0').calc([2,4,2,3])[2]+'</div></section>'+
 '<div class="lab-index">'+labGroups.map(([group,lo,hi,v])=>{
  let arr=labDefs.filter(o=>{let [a,b]=o.c.split('.').map(Number);return lo<=a&&a<=hi&&(!v||b===v)});
  return '<section><h2>'+esc(group)+'</h2><div>'+arr.map(o=>'<a href="#lab/'+o.k+'"><span>'+o.c+'</span><b>'+esc(o.name)+'</b></a>').join('')+'</div></section>'
 }).join('')+'</div>'
}


function updatePageTitle(){document.title=(page==='learn'&&current?current.c+' '+longName(current):page==='lab'?$('.labtop h2')?.textContent||'动手算':page==='my'?'学习记录':page==='outline'?'考纲对照':'从入门到精通')+' · 趣味讲义 | 信息系统项目管理师'}
function navigate(){
 if(location.hash==='#main'){main.focus();return}
 flow++;
 if(modal.open)modal.close();
 let [route,id,at,action]=location.hash.replace(/^#/,'').split('/');
 page=route||'home';
 if(page==='learn'&&!byCode.has(id))page='home';
 let u=page==='learn'?byCode.get(id):null;
 if(u&&run?.data.book.n===u.n){
  if(!run.audio.paused)run.audio.pause();
  savePlay();setNewUnit(u,action==='go',at||'resume')
 }else{
  stopPlayer();current=null;topbar();
  if(u)learn(u,action==='go',at);
  else if(page==='lab')labPage(id);
  else if(page==='my')my();
  else if(page==='outline'){
   if(id)chosenScope=0;
   outline();
   if(id){
    let hash;try{hash=decodeURIComponent(id)}catch(e){}
    let det=document.getElementById('scope-'+hash);
    if(det){det.open=true;requestAnimationFrame(()=>det.scrollIntoView({block:'center'}))}
   }
  }else{page='home';home()}
 }
 updatePageTitle();window.scrollTo(0,0)
}
function shareCurrent(){
 let url=location.href.split('#')[0]+learnLink(current.c,false,Math.max(0,Math.floor((run.ms-current.start)/1000)*1000));
 let alt=()=>dialog('本节链接','<input type="text" class="copyurl" value="'+esc(url)+'" aria-label="本节链接" readonly><p>链接包含当前播放位置。线上课程沿用个人访问权限。</p>');
 if(location.protocol==='file:'){toast('离线版请分享对应章节的 MP4 和讲义。');return}
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>toast('已复制带播放位置的链接。'),alt);else alt()
}
function intro(){
 dialog('关于趣味讲义',
 '<article class="abtdoc"><p>课程依据《信息系统项目管理师教程》第 4 版和 2023 版考试大纲，按教材顺序讲解。24 个教材章节之后，还可以学习职业道德和专业英语。</p>'+
 '<h3>怎样上这门课</h3><p>先播放一节，再合上讲义回答自测题。点击字幕可以重听一句，点击时间标签可以回到案例。在“动手算”里调参数验证推理，再回看对应解说。课堂示例、推演和随堂题由课程编写，题中的企业和数字用于教学。</p>'+
 '<h3>音画与资料范围</h3><p>动画在本机绘制，跟随预先录制的普通话合成讲解和中文字幕。个别专业词可能留有合成痕迹，术语、公式以屏幕和讲义为准。示例不代替法律意见和正式标准。</p><p>'+esc(D.notice)+'</p>'+
 '<h3>学习记录</h3><p>播放进度、笔记和答题只保存在本浏览器，清除浏览数据会移除这些记录，可从“学习记录”导出备份。</p></article>')
}
let queuedBackup=null;
async function readBackup(file){
 if(!file)return;
 try{
  if(file.size>32*1024*1024)throw Error('size');
  let o=JSON.parse(await file.text());
  if(o.classroom!==key||!o.data?.progress)throw Error('version');
  let v=clean(o.data);
  if(!Object.keys(v.progress).length&&!Object.keys(v.note).length&&!Object.keys(v.stars).length&&!Object.keys(v.self).length)throw Error('empty');
  queuedBackup=v;
  dialog('合并学习记录','<p>文件里有 '+Object.keys(v.progress).length+' 条进度、'+Object.keys(v.note).length+' 则笔记。将保留两边的收藏与学完标记，使用较新的播放进度。不同的笔记会合并，已有答题优先保留。</p><div class="rowactions">'+btn('cancel','取消')+btn('merge','合并记录','','solid')+'</div>')
 }catch(e){toast('未能识别备份，请选择本课程导出的 JSON 记录文件。')}
}
function mergeBackup(){
 let x=queuedBackup;if(!x)return;
 for(let u of all){
  let k=u.c,a=state.progress[k],b=x.progress[k];
  if(b){state.progress[k]={...(a&&a.when>b.when?a:b),done:!!(a?.done||b.done)}}
  if(x.note[k]&&!state.note[k]?.includes(x.note[k]))state.note[k]=[state.note[k],x.note[k]].filter(Boolean).join('\n\n');
  if(x.stars[k])state.stars[k]=true;
  if(state.self[k]==null&&x.self[k]!=null)state.self[k]=x.self[k]
 }
 state.last=Object.entries(state.progress).sort((a,b)=>b[1].when-a[1].when)[0]?.[0]||state.last;
 queuedBackup=null;save();modal.close();toast('记录已合并。');if(page==='my')my();else navigate()
}
function keyboardInfo(){
 dialog('键盘操作','<dl class="keys">'+[['空格 / K','播放、暂停'],['左右方向键','回退、前进 5 秒'],['J / L','回退、前进 10 秒'],['C','显示或隐藏中文字幕'],['M','静音或恢复音量'],['F','进入或退出全屏'],['/','搜索课程或字幕'],['Esc','关闭窗口或退出全屏']].map(([k,t])=>'<div><dt>'+esc(k)+'</dt><dd>'+t+'</dd></div>').join('')+'</dl>')
}
function pressed(b){
 let a=b.dataset.a,id=b.dataset.key,k=b.dataset.code||current?.c,n=Number(b.dataset.n);
 switch(a){
 case 'labreset':labChange(b,true);break;
 case 'reviewlab':if(run){seekAt(+b.dataset.at,true);$('#display')?.scrollIntoView({block:'center'})}break;
 case 'cancel': modal.close();break;
 case 'about':intro();break;
 case 'shortcuts':keyboardInfo();break;
 case 'tone':{
  let next={auto:'light',light:'dark',dark:'auto'}[document.documentElement.dataset.theme||'auto'];
  document.documentElement.dataset.theme=next;storeSafe.save('zx-mg-tone',next);topbar();toast('外观已切换为'+modeIcon()[1]);break
 }
 case 'filter':filter=+b.dataset.val;shelf();break;
 case 'cards':case 'compact':view=a;shelf();break;
 case 'search':searchUi();break;
 case 'find':$$('#searchnav button').forEach(x=>x.setAttribute('aria-pressed',x===b));searchPaint();break;
 case 'findkey':$('#seek').value=b.dataset.val;searchPaint();break;
 case 'morefound':maxFound+=55;searchPaint(true);break;
 case 'chlist':chlist(n);break;
 case 'mytab':libraryTab=id;my();break;
 case 'star':{
  if(state.stars[k])delete state.stars[k];else state.stars[k]=true;
  save();$$('button[data-a="star"]').filter(y=>y.dataset.code===k).forEach(y=>y.outerHTML=star(byCode.get(k)));
  if(page==='my')my();
  toast(state.stars[k]?'已加入收藏。':'已取消收藏。');break
 }
 case 'sync': dialog('备份与恢复','<p>JSON 包含播放进度、收藏、答题与笔记。另可导出便于阅读的 Markdown 笔记。</p><div class="backup">'+btn('export','导出学习记录','group','solid')+btn('import','导入学习记录','focus')+btn('mdall','导出我的笔记','note')+'</div>');break;
 case 'export':saveTo('知序-趣味讲义-学习记录.json',JSON.stringify({classroom:key,data:state},null,1),'application/json');break;
 case 'import':$('#import').click();break;
 case 'merge':mergeBackup();break;
 case 'mdall':{
  let arr=all.filter(u=>state.note[u.c]);if(!arr.length){toast('还没有笔记。');break}
  saveTo('我的高项笔记.md','# 我的高项笔记\n\n'+arr.map(u=>'## '+u.c+'　'+longName(u)+'\n\n'+state.note[u.c]).join('\n\n'));break
 }
 case 'retry':navigate();break;
 default:
  if(!run)return;
  switch(a){
   case 'play':togglePlay();break;
   case 'back10':seekAt(run.ms-10000);break;
   case 'cc':state.cc=!state.cc;b.setAttribute('aria-pressed',state.cc);save();draw(run.ms,true);break;
   case 'mute':chooseVolume(state.vol?0:run.prev||1);break;
   case 'full':toggleFull();break;
   case 'reload':$('#playerr').hidden=true;run.target=run.ms;run.audio.load();start();break;
   case 'seek':seekAt(+b.dataset.at,true);break;
   case 'side':side=id;sideUI();if(side==='note')$('#note').focus();break;
   case 'under':under=id;paintNotes();break;
   case 'done':{
    let flag=!finished(current);run.touched=true;savePlay();state.progress[current.c].done=flag;save();refreshDone();toast(flag?'已标为学完。':'已改为学习中。');break
   }
   case 'share':shareCurrent();break;
   case 'stamp':{let el=$('#note');el.focus();el.setRangeText('['+fmt(run.ms-current.start)+'] ',el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}));break}
   case 'vtt':exportCc();break;
   case 'exportnote':mdNote(current,run.data.lesson[current.c]);break;
   case 'choose':case 'resetone':{
    if(a==='resetone')delete state.self[k];else state.self[k]=n;
    save();$('#choice').outerHTML=drillOne(run.data.lesson[k],current);break
   }
  }
 }
}
document.addEventListener('click',e=>{
 let action=e.target.closest('[data-a]'),link=e.target.closest('a[href^="#"]');
 if(action)pressed(action);
 if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   if(link.classList.contains('skip')){e.preventDefault();main.focus();return}
   if(modal.open)modal.close();
   if(link.hash===location.hash){e.preventDefault();if(page==='learn'&&run){if(link.hash.endsWith('/go'))navigate();else window.scrollTo(0,0)}else navigate()}
 }
 if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY<b.bottom)modal.close()}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.hasAttribute('data-var')){labChange(t);return}
 if(t.id==='seek')searchPaint();
 if(t.id==='sq')fillOut();
 if(!run)return;
 if(t.id==='vol')chooseVolume(+t.value);
 if(t.id==='timeline')seekAt(+t.value+current.start);
 if(t.id==='note'){
  if(t.value.trim())state.note[current.c]=t.value;else delete state.note[current.c];save();showStamps();
  $('#savedmsg').textContent=transient?'此浏览器无法长期保存，请及时导出。':'已自动保存到本浏览器。'
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='sg')fillOut();
 if(t.id==='import'){readBackup(t.files?.[0]);t.value=''}
 if(!run)return;
 if(t.id==='rate'){state.rate=run.audio.playbackRate=+t.value;save()}
 if(t.id==='chain'){state.chain=t.checked;save()}
 if(t.id==='chapters'&&+t.value!==current.n)location.hash=learnLink(nextFor(byChap(+t.value)).c)
});
document.addEventListener('pointermove',e=>{
 if(!run||e.target.id!=='timeline'||e.pointerType!=='mouse')return;
 const b=e.target.getBoundingClientRect(),p=clamp((e.clientX-b.left)/b.width,0,1),h=$('#hoverTime');
 h.hidden=false;h.style.left='clamp(2.5rem, '+100*p+'%, 100% - 2.5rem)';h.textContent=fmt(timeOf(current)*p)
});
document.addEventListener('pointerout',e=>{if(e.target.id==='timeline'&&$('#hoverTime'))$('#hoverTime').hidden=true});
for(const name of ['wheel','touchstart'])document.addEventListener(name,e=>{if(run&&e.target.closest?.('#sidebody'))run.userScroll=performance.now()+4800},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(modal.open){if(e.key==='Enter'&&e.target.id==='seek')$('#results a')?.click();return}
 if(e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'&&!document.fullscreenElement){e.preventDefault();searchUi();return}
 if(!run)return;
 if(e.key===' '&&e.target.closest('button,summary'))return;
 let code=e.key.toLowerCase();
 let ops={' ':togglePlay,k:togglePlay,j:()=>seekAt(run.ms-10000),l:()=>seekAt(run.ms+10000),arrowleft:()=>seekAt(run.ms-5000),arrowright:()=>seekAt(run.ms+5000),c:()=>$('#cc').click(),m:()=>$('#mute').click(),f:toggleFull};
 if(code==='escape'&&$('#display')?.classList.contains('pseudo'))toggleFull();
 if(Object.hasOwn(ops,code)){e.preventDefault();ops[code]()}
});
document.addEventListener('fullscreenchange',()=>{
 let b=$('#full');if(b){let is=!!document.fullscreenElement;b.innerHTML=ic(is?'small':'full');b.title=is?'退出全屏（F）':'全屏（F）'}
});
window.addEventListener('visibilitychange',()=>{if(run&&document.hidden)savePlay()});
window.addEventListener('pagehide',()=>{if(run)savePlay()});
window.addEventListener('hashchange',navigate);
navigate();
})();

