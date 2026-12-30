/* 第四版教材按章复习。题号是教材的题号，片内用新情境独立设问。 */
(function(){
'use strict';
const rows=window.RouteChecks,byId=new Map(rows.map(r=>[r.uid,r]));
const address=r=>'#solve/'+r.chapter+'/'+r.part;
const number=r=>r.ref.split(' · ')[0],type=r=>number(r).split(' ')[0];
const chapters=new Map(),pages=new Map();
for(const r of rows)for(const [m,key]of [[chapters,r.chapter],[pages,r.page]]){
  if(!m.has(key))m.set(key,[]);
  m.get(key).push(r)
}
function read(raw){
  const out={};
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
  for(const key of byId.keys())if(Object.hasOwn(raw,key)&&raw[key]===true)out[key]=true;
  return out
}
function init({main,icon,btn,esc,join,clock,pad,href,toc,book,save,open,searchText,standalone=false,movies=null}){
  const viewer=(movies?.player||RouteLens.player)({main,icon,esc,join,clock});
  const $=(q,b=main)=>b.querySelector(q),topic='章末解题',all=toc.filter(c=>chapters.has(c.n));
  const names=new Map(all.map(c=>[c.n,c.name]));
  const query=searchText||(s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,''));
  const text=new Map(rows.map(r=>[r.uid,query([r.ref,r.code,r.topic,r.answer,...r.film.subs.map(a=>a[2]),
    ...r.film.nodes[0].steps.flatMap(s=>[s.cause,s.title]),r.film.nodes[0].takeaway].join(' '))]));
  const list=c=>chapters.get(+c)||[],part=(c,p)=>list(c)[+p-1];
  const fmt=r=>clock(Math.ceil(r.film.duration)),seen=r=>book().exercises?.[r.uid]===true;
  const done=a=>a.filter(seen).length,count=a=>done(a)+' / '+a.length;
  const first=a=>a.find(r=>!seen(r))||a[0];
  const path=c=>'#exercises/'+c,summary=r=>'第 '+r.chapter+' 章 · '+number(r)+' · 第 '+r.page+' 页';
  const crumbs=(c=0,last='')=>'<nav class="line crumbs" aria-label="位置">'+
    (movies?href('#exercises','小约的项目课 · 离线短片'):standalone?href('index.html','离线影片目录'):href('#book','教材索引'))+icon('chevron-right',15)+
    (c?href('#exercises',topic)+icon('chevron-right',15)+(last?href(path(c),'第 '+c+' 章')+icon('chevron-right',15)+esc(last):'<span>第 '+c+' 章</span>'):'<span>'+topic+'</span>')+'</nav>';
  function mark(r,value){
    if(value===seen(r))return;
    const data=book();if(!data.exercises)data.exercises={};
    if(value)data.exercises[r.uid]=true;else delete data.exercises[r.uid];
    save()
  }
  function point(c,p){
    const r=part(c,p);if(!r)return '';
    return '<a class="studyPoint exercisePoint" href="'+address(r)+'">'+icon(seen(r)?'circle-check':'circle-play',16)+
      '第 '+r.page+' 页 · '+(seen(r)?'重看':'看')+'解题动画 <time>'+fmt(r)+'</time></a>'
  }
  function chapter(c){
    const group=list(c);if(!group.length)return '';
    return '<div class="exChapterLink">'+icon('circle-play',17)+href(path(c),topic+' · 已看 '+count(group)+' 项')+'</div>'
  }
  function page(p){
    const group=pages.get(+p);if(!group)return '';
    return '<div class="exInBook"><h3>这页的章末解题</h3><div class="line">'+join(group,r=>href(address(r),r.ref))+'</div></div>'
  }
  function lesson(f){
    const group=rows.filter(r=>f.id===r.film.id);if(!group.length)return '';
    const lead=first(group);
    return '<section class="card learnConcepts pageLesson"><div class="boxhead"><h3>'+topic+'</h3>'+
      '<span class="micro">选看 · 已看 '+count(group)+'</span></div>'+
      '<a class="clipStart" href="'+address(lead)+'"><span>'+icon('circle-play',17)+'第 '+lead.chapter+' 章 · '+esc(lead.film.title)+'</span>'+icon('chevron-right',16)+'</a>'+
      '<div class="line exLessonLinks">'+join([...new Set(group.map(r=>r.chapter))],c=>href(path(c),'第 '+c+' 章 · '+list(c).length+' 项'))+'</div></section>'
  }
  function record(){
    const left=rows.find(r=>!seen(r));
    return '<div class="workLink">'+icon('book-open',20)+href('#exercises',topic+' · 已看 '+count(rows)+' 项')+
      (left&&done(rows)?href(address(left),'补看第 '+left.chapter+' 章 · '+left.film.title):'')+'</div>'
  }
  function search(needle,picks){
    const exact=/^(?:第)?(\d+)页?$/.exec(needle);
    for(const r of rows){
      const hit=Number(exact?.[1])===r.page,match=query(topic+summary(r)+r.film.title).includes(needle);
      if(!hit&&(exact||!match&&!text.get(r.uid).includes(needle)))continue;
      picks.push([hit?3:match?4:10,r.film.id,topic+' · 第 '+r.chapter+' 章 · '+r.ref,r.film.subs[0][2],address(r),r.origin])
    }
  }
  function row(r,active=false){
    return '<a class="conceptRow studyRow solveRow'+(seen(r)?' clipSeen':'')+'" href="'+address(r)+'"'+(active?' aria-current="page"':'')+'>'+
      '<span class="conceptNum" aria-label="第 '+r.page+' 页">'+r.page+'</span><span><b>'+esc(r.ref)+'</b><small>'+
      '第 '+r.film.id+' 集 · '+esc(r.code)+'<span class="pageTick">'+(seen(r)?' · 已看':'')+'</span></small></span><time>'+fmt(r)+'</time></a>'
  }
  function back(r){
    const dest=movies?.base||(standalone?'index.html':''),f=r.film;
    return href(dest+'#film/'+f.id+'/'+r.origin,(movies?'联网回看正课第 ':'回看正课第 ')+f.id+' 集 '+clock(r.origin))+
      (standalone?'':href('#read/'+r.code+'/'+r.article,'讲义里的这道题')+href('#book/'+r.page,'教材第 '+r.page+' 页')+
      href('#pages/chapter/'+r.chapter,'本章按页推演'))
  }
  const filters=new Map();
  let chain=0;
  function directory(value){
    const c=chapters.has(+value)?+value:0,filter=filters.get(c)||{word:'',type:'',left:false};
    filters.set(c,filter);
    const title=c?'第 '+c+' 章 · '+names.get(c):topic,group=c?list(c):rows;
    const types=[...new Set(group.map(type))];
    main.innerHTML=crumbs(c)+'<div class="topicTitle"><h1>'+esc(title)+'</h1>'+
      '<p class="lead">第 4 版教材的 '+(c?group.length+' 项章末练习':'24 章练习，共 238 项讲解')+'。选择题分空、案例分步讲。同一题号下可有多段。用新情境先想一遍，再看小约解题，最后对照教材题号核对。</p></div>'+
      '<section class="card pad pageSearch exSearch"><div class="lensFilters line">'+
      '<input id="exWord" type="search" autocomplete="off" placeholder="印刷页码、公式或知识点" aria-label="查找解题短片" value="'+esc(filter.word)+'">'+
      '<select id="exChapter" aria-label="按教材章筛选"><option value="">全部章节</option>'+join(all,t=>'<option value="'+t.n+'"'+(t.n===c?' selected':'')+'>第 '+pad(t.n)+' 章 · '+esc(t.name)+'</option>')+'</select>'+
      '<select id="exType" aria-label="按题型筛选"><option value="">全部题型</option>'+join(types,k=>'<option value="'+k+'"'+(k===filter.type?' selected':'')+'>'+k+'题</option>')+'</select>'+
      '<label><input type="checkbox" id="exLeft"'+(filter.left?' checked':'')+'>只看未学</label><button class="link" id="exReset">清除筛选</button></div>'+
      '<div class="line pageExamples">'+(c?href('#exercises','全部章节')+(standalone?'':href('#chapter/'+c,'教材目录')+href('#pages/chapter/'+c,'按页推演')):
        '<span>试着搜</span>'+join(['关键路径','内部收益率','保证金','639'],s=>'<button class="pageExample" data-ex-word="'+s+'">'+(s==='639'?'第 639 页':s)+'</button>'))+
      '<span>已看 '+count(group)+' 项</span></div></section>'+
      '<div class="line pageReport"><p aria-live="polite"></p><div class="line"></div></div><div id="exRows"></div>';
    const word=$('#exWord'),kind=$('#exType'),left=$('#exLeft'),container=$('#exRows');
    function fill(){
      Object.assign(filter,{word:word.value,type:kind.value,left:left.checked});
      const needle=query(filter.word),pg=/^(?:第)?(\d+)页?$/.exec(needle);
      const match=group.filter(r=>(!filter.left||!seen(r))&&(!filter.type||type(r)===filter.type)&&
        (!needle||(pg?r.page===Number(pg[1]):text.get(r.uid).includes(needle))));
      const next=first(match);
      $('.pageReport p').textContent='按教材顺序 · '+match.length+' 项'+(match.length?' · 共约 '+Math.ceil(match.reduce((s,r)=>s+r.frames,0)/1440)+' 分钟':'');
      $('.pageReport .line').innerHTML=next?btn(address(next),seen(next)?'从头重看':done(match)?'从未看处继续':'从这里开始','circle-play','sm soft'):'';
      if(!next){
        container.innerHTML='<p class="muted">当前条件下没有解题短片。可以清除筛选，或返回全部章节。</p>';return
      }
      const expanded=!!(c||needle||filter.type||filter.left);
      container.className=expanded?'stack exResults':'exTiles';
      container.innerHTML=join(all,t=>{
        const a=match.filter(r=>r.chapter===t.n);if(!a.length)return '';
        const title='第 '+pad(t.n)+' 章 · '+esc(t.name);
        if(expanded)return '<section><div class="line exHeading"><h2>'+title+'</h2><span class="micro">'+count(a)+' 项</span></div>'+
          '<div class="lensList pageList">'+join(a,r=>row(r))+'</div></section>';
        const from=a[0].from,to=a[0].to;
        return '<a class="card exTile" href="'+path(t.n)+'"><span class="eyebrow">第 '+pad(t.n)+' 章</span><h2>'+esc(t.name)+'</h2>'+
          '<span class="micro">第 '+from+(from===to?'':'–'+to)+' 页 · 正课第 '+a[0].film.id+' 集</span>'+
          '<span class="exMeter"><i style="width:'+(100*done(a)/a.length)+'%"></i></span><span class="line"><b>已看 '+count(a)+' 项</b>'+icon('chevron-right',17)+'</span></a>'
      })
    }
    word.oninput=fill;kind.onchange=left.onchange=fill;
    $('#exChapter').onchange=e=>{const v=e.target.value;location.hash=v?path(v):'#exercises'};
    $('#exReset').onclick=()=>{word.value='';kind.value='';left.checked=false;fill();word.focus()};
    for(const el of main.querySelectorAll('[data-ex-word]'))el.onclick=()=>{word.value=el.dataset.exWord;kind.value='';left.checked=false;fill()};
    fill();return title
  }
  function watch(c,p,auto=false){
    const r=part(c,p);
    if(!r||String(r.part)!==p||String(r.chapter)!==c)return directory(c);
    const f=r.film,n=f.nodes[0],a=list(c),idx=r.part-1,next=a[idx+1],prev=a[idx-1];
    if(chain!==r.chapter)chain=0;
    const article=join(n.steps,(s,j)=>'<li class="conceptExplanation">'+
      '<button type="button" data-lens-step="'+j+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
      '<p>'+esc(s.cause)+'</p><p>'+esc(f.subs[j+1][2])+'</p>'+
      (s.drawing?'<button type="button" class="caseFigure" data-case-figure="'+j+'">'+icon('search',16)+'查看完整图解</button>':'')+'</li>');
    const another=chapters.has(r.chapter+1),dest=next?address(next):another?path(r.chapter+1):'#exercises';
    const label=next?'下一段 · '+next.ref:another?'下一章 · '+names.get(r.chapter+1):'返回全部章节';
    const tip=['判断','选择'].includes(type(r))?'题号和选项对应教材原题。片中提问经过改写，请按推理核对。':'片中讲解提供一种分析思路。先试着用自己的话回答，再对照教材练习。';
    main.innerHTML=crumbs(r.chapter,number(r))+'<div class="filmTitle"><h1>'+esc(f.title)+'</h1>'+
      '<p class="muted">'+summary(r)+' · '+esc(names.get(r.chapter))+'</p></div>'+
      '<div class="studio lensView pageView solveView"><div class="view"><p class="studyPrompt">'+esc(f.subs[0][2])+'</p>'+viewer.view(f,topic)+
      '<section class="card clipPath"><div class="clipLine"><span>本章第 '+r.part+' / '+a.length+' 段 · 无声字幕</span>'+
      '<button class="clipToggle" type="button" aria-pressed="false"></button>'+
      (next?'<label><input type="checkbox" id="solveChain"'+(chain===r.chapter?' checked':'')+'>连播本章解题</label>':'')+'</div>'+
      '<a class="clipNext" href="'+dest+'"><b>'+esc(label)+'</b>'+icon('arrow-right',17)+'</a><div class="clipMissed"></div></section>'+
      '<details class="card pad lensText studyScript solveAnswer"><summary>核对教材 · '+esc(r.ref)+'</summary>'+
      '<p class="micro">'+esc(tip)+'</p><p class="exAnswerText">'+esc(r.answer)+'</p></details>'+
      '<details class="card pad lensText studyScript solveScript"><summary>展开动画的三步讲解与全景</summary><ol>'+article+'</ol>'+
      '<p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details>'+
      '<div class="line caseOrigin">'+back(r)+'</div></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+c+' 章 · '+esc(names.get(r.chapter))+'</h2>'+join(a,t=>row(t,t===r))+'</section>'+
      '<div class="line lensMove">'+(prev?href(address(prev),'上一段'):'')+href(path(c),'本章目录')+href('#exercises','全部章节')+'</div>'+
      '<p class="micro pageSeen" aria-live="polite"></p><p class="micro">同一题号可能有几段讲解。播放结束或手动标记后单独保存记录，不改变正课进度。</p></aside></div>';
    const toggle=$('.clipToggle'),box=$('#solveChain'),current=$('.lensQueue [aria-current]');
    function refresh(){
      const value=seen(r);
      toggle.setAttribute('aria-pressed',String(value));toggle.innerHTML=icon(value?'circle-check':'check',16)+(value?'已看完 · 撤销':'标记看完');
      current.classList.toggle('clipSeen',value);$('.pageTick',current).textContent=value?' · 已看':'';
      $('.pageSeen').textContent='本章解题已看 '+count(a)+' 项';
      const left=!next&&a.slice(0,idx).find(t=>!seen(t));
      $('.clipMissed').innerHTML=left?href(address(left),'补看 · '+left.ref):''
    }
    function complete(){
      if(!toggle.isConnected)return;
      mark(r,true);refresh();
      if(next&&chain===r.chapter&&!document.hidden&&!document.querySelector('dialog[open]'))open(address(next));
      else $('.solveAnswer').open=true
    }
    toggle.onclick=()=>{mark(r,!seen(r));refresh()};
    if(box)box.onchange=()=>{chain=box.checked?r.chapter:0};
    refresh();
    viewer.mount({r,art:window.CheckpointArt,auto,complete});
    if(!$('.lensCanvas'))$('.solveScript').open=true;
    return topic+' · '+r.ref+' · 第 '+r.chapter+' 章'
  }
  return {point,page,chapter,lesson,record,directory,search,watch,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteChapterChecks={init,read};
})();
