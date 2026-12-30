/* 细看是教材页下的可选片。同页可有多段，首段保留页码地址，观看标记与合书回想和精学路线相互独立。 */
(function(){
'use strict';
const rows=window.RouteCloseups;
const url=r=>'#zoom/'+r.slug;
const study=r=>'#study/'+r.page+'/'+r.code;
const byLink=new Map(rows.map(r=>[r.slug,r]));
const byPoint=new Map(rows.map(r=>[r.page+'/'+r.code,r]));
const groupOf=r=>r.code.split('.').slice(0,2).join('.');
function read(raw){
  const out={};
  if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
    for(const k of byLink.keys())if(Object.prototype.hasOwnProperty.call(raw,k)&&raw[k]===true)out[k]=true
  }
  return out
}
function init({main,icon,btn,esc,join,clock,href,pad,films,toc,book,save,query,standalone,movies,open}){
  const byFilm=new Map(films.map(f=>[f.id,f]));
  const chapter=n=>toc.find(c=>+c.n===n)?.name||'';
  const viewer=RouteLens.player({main,icon,esc,join,clock});
  const $=s=>main.querySelector(s);
  const seen=r=>book().closeups?.[r.slug]===true;
  const count=g=>g.filter(seen).length+' / '+g.length;
  const fmt=r=>clock(Math.ceil(r.film.duration));
  const list=id=>rows.filter(r=>r.film.id===id);
  const chapterURL=n=>'#zoom/chapter/'+n;
  const corpus=new Map();
  for(const r of rows){
    const f=r.film,n=f.nodes[0],terms=r.terms.map(query);
    const text=[f.question,n.takeaway,...f.subs.map(s=>s[2]),r.ask,r.answer,...n.steps.flatMap(s=>[s.title,s.cause,...(s.drawing||[]).slice(1)])];
    corpus.set(r,{title:query(f.title),terms,text,body:text.map(query)})
  }
  function match(r,q,onlyTerm=false){
    if(!q)return {rank:9,why:r.film.question};
    const c=corpus.get(r),idx=c.terms.indexOf(q);
    if(idx>=0)return {rank:0,why:r.terms[idx],term:true};
    const page=/^(?:第)?(\d+)页?$/.exec(q);
    if(!onlyTerm){
      if(page&&Number(page[1])===r.page)return {rank:1,why:r.film.question};
      if(onlyPage(q)||page&&q.length<=3)return null;
      if(r.code===q||groupOf(r)===q||c.title.includes(q))return {rank:2,why:r.film.question}
    }
    const j=c.terms.findIndex(t=>t.includes(q));
    if(j>=0)return {rank:3,why:r.terms[j],term:true};
    if(onlyTerm||page)return null;
    const k=c.body.findIndex(t=>t.includes(q));
    return k>=0?{rank:5,why:c.text[k]}:null
  }
  const onlyPage=q=>/^第\d+页?$|^\d+页$/.test(q);
  function matches(q,filter=()=>true,onlyTerm=false){
    const found=[];
    for(const r of rows)if(filter(r)){
      const m=match(r,q,onlyTerm);if(m)found.push({r,...m})
    }
    return found.sort((a,b)=>a.rank-b.rank||a.r.page-b.r.page)
  }
  function search(q,picks){
    if(!q)return;
    for(const {r,rank,why,term}of matches(q)){
      const name='细看 · 第 '+r.page+' 页 · '+r.film.title;
      picks.push([[0,2,4,6,8,11][rank],r.film.id,name,term?why+' · '+r.film.question:why,url(r),r.origin])
    }
  }
  function glossary(q){
    const group=q?matches(q,()=>true,true):[];
    if(!group.length)return {count:0,html:''};
    const html='<details class="card termPages zoomTerms" open><summary><b>细看</b><span class="micro">'+group.length+' 段</span>'+icon('chevron-down')+'</summary>'+
      '<div class="termPagesList">'+join(group,({r,why})=>'<a href="'+url(r)+'"><span>第 '+r.page+' 页</span><b>'+esc(why)+'</b><span>'+esc(r.film.title)+'</span>'+icon('chevron-right',15)+'</a>')+'</div></details>';
    return {count:group.length,html}
  }
  function point(page,code,detail=false){
    const r=byPoint.get(page+'/'+code);
    if(!r)return '';
    const focus=!standalone&&location.hash==='#focus/'+study(r).slice(1);
    return '<a class="zoomPoint'+(detail?' zoomDetail':'')+'" href="'+url(r)+(focus?'/focus':'')+'">'+
      icon(seen(r)?'circle-check':'search',17)+'<span><b>细看 · '+esc(r.film.title)+'</b>'+
      (detail?'<small>'+esc(r.film.question)+'</small>':'')+'</span><time>'+fmt(r)+'</time>'+icon('chevron-right',16)+'</a>'
  }
  function lesson(id){
    const group=list(id);
    return group.length?href('#zoom/film/'+id,'细看本集的 '+group.length+' 个问题'):''
  }
  function record(){
    const left=rows.find(r=>!seen(r));
    return '<div class="workLink">'+icon('search',20)+href('#zoom','细看 · 已看 '+count(rows)+' 段')+
      (left&&rows.some(seen)?href(url(left),'继续看第 '+left.page+' 页 · '+left.code):'')+'</div>'
  }
  function item(r,active=false,mini=false,why=''){
    return '<a class="conceptRow zoomRow'+(seen(r)?' clipSeen':'')+'" href="'+url(r)+'"'+(active?' aria-current="page"':'')+'>'+
      '<span class="conceptNum" aria-label="第 '+r.page+' 页">'+r.page+'</span><span><b>'+esc(r.film.title)+'</b>'+
      (!mini?'<small class="zoomQuestion">'+esc(why||r.film.question)+'</small>':'')+
      '<small>第 '+r.film.id+' 集 · '+esc(r.code)+'<span class="pageTick">'+(seen(r)?' · 已看':'')+'</span></small></span><time>'+fmt(r)+'</time></a>'
  }
  const filters=[['','全部章节和集数'],...toc.filter(c=>c.n<=24).map(c=>['chapter/'+c.n,'第 '+pad(c.n)+' 章 · '+c.name]),
    ...films.filter(f=>list(f.id).length).map(f=>['film/'+f.id,'第 '+f.id+' 集 · '+f.title])];
  const scope=(r,kind)=>!kind||kind==='chapter/'+r.chapter||kind==='film/'+r.film.id;
  const crumb=(r=null)=>'<nav class="line crumbs" aria-label="位置">'+href('#pages','按页推演')+icon('chevron-right',15)+
    (r?href('#zoom','细看')+icon('chevron-right',15)+href(chapterURL(r.chapter),'第 '+r.chapter+' 章')+icon('chevron-right',15)+'<span>第 '+r.page+' 页 · '+esc(r.code)+'</span>':'<span>细看</span>')+'</nav>';
  function related(q,type,id,unfinished){
    if(!q)return '';
    const group=matches(q,r=>(!unfinished||!seen(r))&&(type==='c'?id===r.chapter:type==='e'?+r.film.id===id:type==='s'?byFilm.get(r.film.id)?.stage===id:true));
    if(!group.length)return '';
    return '<div class="zoomMatches"><strong>细看 · '+group.length+' 段</strong>'+
      join(group.slice(0,4),({r})=>href(url(r),'第 '+r.page+' 页 · '+r.film.title))+
      (group.length>4?href('#zoom/q/'+encodeURIComponent(q),'查找更多细看'):'')+'</div>'
  }
  let state={},chain=0;
  function directory(kind,part){
    chain=0;
    const hash=location.hash;
    if(hash!==state.hash){
      const initial=filters.some(([v])=>v===kind+'/'+part)?kind+'/'+part:'';
      let word='';
      if(kind==='q'&&part)try{word=decodeURIComponent(part).slice(0,120)}catch{}
      state={hash,kind:initial,word,left:false}
    }
    main.innerHTML=crumb()+'<div class="topicTitle"><h1>细看</h1><p class="lead">教材 24 章 144 节各有实例，共 '+rows.length+' 段。先想一想，再看小约拆成三步。最后换个条件，试着说出答案。可随时选看，进度单独记录。</p></div>'+
      '<section class="card pad pageSearch"><div class="lensFilters line"><input type="search" id="zoomWord" autocomplete="off" maxlength="120" placeholder="页码、教材用语、缩写或小节号" aria-label="查找细看" value="'+esc(state.word)+'">'+
      '<select id="zoomKind" aria-label="按章或集筛选细看">'+join(filters,([v,label])=>'<option value="'+v+'"'+(v===state.kind?' selected':'')+'>'+esc(label)+'</option>')+'</select>'+
      '<label><input id="zoomLeft" type="checkbox"'+(state.left?' checked':'')+'>只看未学</label><button class="link" id="zoomClear">清除筛选</button></div>'+
      '<div class="line pageExamples"><span>试着搜</span>'+join(['9.6','114','后悔值','人员能力','ATAM','GB/T 37740'],s=>'<button class="pageExample" data-zoom-word="'+s+'">'+(s==='114'?'第 114 页':s)+'</button>')+
      '<span>已看 '+count(rows)+' 段</span></div></section><div class="pageReport line"><p role="status" aria-live="polite"></p><span id="zoomNext"></span></div><div class="zoomGroups"></div>';
    const input=$('#zoomWord'),select=$('#zoomKind'),left=$('#zoomLeft');
    function fill(){
      Object.assign(state,{kind:select.value,word:input.value,left:left.checked});
      const q=query(state.word),hits=matches(q,r=>scope(r,state.kind)&&(!state.left||!seen(r)));
      const first=hits.find(x=>!seen(x.r))||hits[0];
      const groups=new Map();
      for(const hit of hits){
        const id=q?0:hit.r.chapter;
        if(!groups.has(id))groups.set(id,[]);
        groups.get(id).push(hit)
      }
      $('.pageReport p').textContent=(q?'按相关度':'按正文页码')+' · '+hits.length+' 段'+(hits.length?' · 约 '+Math.ceil(hits.reduce((a,{r})=>a+r.frames,0)/1440)+' 分钟':'');
      $('#zoomNext').innerHTML=first?btn(url(first.r),seen(first.r)?'从头重看':'看第 '+first.r.page+' 页 · '+first.r.code,'circle-play','sm soft'):'';
      $('.zoomGroups').innerHTML=join(Array.from(groups),([id,items])=>'<section class="zoomGroup">'+
        (id?'<h2>'+href(chapterURL(id),'第 '+id+' 章 · '+chapter(id))+'<small>已看 '+count(items.map(x=>x.r))+'</small></h2>':'')+
        '<div class="lensList">'+join(items,({r,why,term})=>item(r,false,false,term?why+' · '+r.film.question:why))+'</div></section>')||
        '<p class="muted">当前筛选下没有短片。可清除筛选，或'+href('#pages','到按页推演查看全部书页')+'。</p>'
    }
    input.oninput=select.onchange=left.onchange=fill;
    $('#zoomClear').onclick=()=>{input.value=select.value='';left.checked=false;fill();input.focus()};
    for(const b of main.querySelectorAll('[data-zoom-word]'))b.onclick=()=>{input.value=b.dataset.zoomWord;select.value='';left.checked=false;fill();input.focus()};
    fill();return '细看'
  }
  function watch(r,focus,auto){
    const f=r.film,n=f.nodes[0],group=rows.filter(a=>a.chapter===r.chapter),i=group.indexOf(r),next=group[i+1];
    if(chain!==r.chapter||!auto)chain=0;
    const lastURL=focus?'#focus/'+study(r).slice(1):study(r);
    const origin=(movies?.base||(standalone?'index.html':''))+'#film/'+f.id+'/'+r.origin;
    const steps=join(n.steps,(s,j)=>'<li class="conceptExplanation">'+
      '<button type="button" data-lens-step="'+j+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
      '<p>'+esc(s.cause)+'</p><p>'+esc(f.subs.slice(2*j,2*j+2).map(v=>v[2]).join(''))+'</p>'+
      (s.drawing?'<button type="button" class="caseFigure" data-case-figure="'+j+'">'+icon('search',16)+'停在完整图解</button>':'')+'</li>');
    main.innerHTML=crumb(r)+'<div class="filmTitle"><h1>'+esc(f.title)+'</h1><p class="muted">细看 · '+esc(r.code)+' · 第 '+f.id+' 集 '+esc(byFilm.get(f.id)?.title||'')+'</p></div>'+
      '<div class="studio lensView pageView zoomView"><div class="view"><p class="studyPrompt">'+esc(f.question)+'</p>'+viewer.view(f,'细看')+
      '<section class="card clipPath"><div class="clipLine"><span>本章第 '+(i+1)+' / '+group.length+' 段 · 无声字幕</span>'+
      '<button class="clipToggle" type="button" aria-pressed="false"></button>'+
      (next&&!focus?'<label><input type="checkbox" id="zoomChain"'+(chain?' checked':'')+'>连播本章细看</label>':'')+'</div>'+
      '<a class="clipNext" href="'+(focus||!next?lastURL:url(next))+'"><b>'+(focus?'回到全书精学':!next?'回到按页推演':'下一段 · 第 '+next.page+' 页'+(next.page===r.page?' · '+next.code:''))+'</b><span>'+
      esc(focus||!next?'第 '+r.page+' 页 · '+r.code:next.film.title)+'</span>'+icon('arrow-right',17)+'</a></section>'+
      '<section class="card pad zoomCheck"><h2>换个条件</h2><p>'+esc(r.ask)+'</p><details><summary>先自己回答，再核对思路</summary><p>'+esc(r.answer)+'</p></details></section>'+
      '<div class="line caseOrigin">'+href(lastURL,focus?'回到精学中的这一步':'本页三步推演与合书回想')+
      (!standalone?href('#page/'+r.page+'/'+r.code,'打开随课讲义'):'')+href(origin,(movies?'联网回看':'回看')+'第 '+f.id+' 集 '+clock(r.origin))+'</div>'+
      '<details class="card pad lensText zoomScript"><summary>展开三步讲解与结论</summary><ol>'+steps+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details>'+
      '<div class="zoomTags line"><b>对照教材</b>'+join(r.terms,s=>href('#zoom/q/'+encodeURIComponent(s),s))+'</div></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+r.chapter+' 章 · '+esc(chapter(r.chapter))+'</h2>'+join(group,v=>item(v,v===r,true))+'</section>'+
      '<div class="line lensMove">'+(i?href(url(group[i-1]),'上一段'):'')+href(chapterURL(r.chapter),'本章细看')+href('#zoom','全部细看')+
      (state.hash&&(state.word||state.left||state.kind)&&state.hash!==chapterURL(r.chapter)?href(state.hash,'返回筛选'):'')+'</div>'+
      '<p class="micro zoomSeen" aria-live="polite"></p><p class="micro">看完后自动记录，也可手动标记。正课、按页推演和全书精学的完成记录保持不变。</p></aside></div>';
    const toggle=$('.clipToggle'),box=$('#zoomChain'),active=$('.lensQueue [aria-current]');
    function mark(value){
      if(!toggle.isConnected)return;
      if(value!==seen(r)){
        const data=book();if(!data.closeups)data.closeups={};
        if(value)data.closeups[r.slug]=true;else delete data.closeups[r.slug];
        save()
      }
      toggle.setAttribute('aria-pressed',String(value));
      toggle.innerHTML=icon(value?'circle-check':'check',16)+(value?'已看完 · 撤销':'标记看完');
      active.classList.toggle('clipSeen',value);$('.lensQueue [aria-current] .pageTick').textContent=value?' · 已看':'';
      $('.zoomSeen').textContent='本章细看已看 '+count(group)+' 段'
    }
    function complete(){
      if(!toggle.isConnected)return;
      mark(true);
      if(next&&box?.checked&&chain===r.chapter&&!document.hidden&&!document.querySelector('dialog[open]'))open(url(next))
    }
    toggle.onclick=()=>mark(!seen(r));
    if(box)box.onchange=()=>{chain=box.checked?r.chapter:0};
    mark(seen(r));
    const title=viewer.mount({r,art:window.CloseupArt,auto,complete});
    if(!$('.lensCanvas'))$('.zoomScript').open=true;
    return '细看 · 第 '+r.page+' 页 · '+title
  }
  function view(v,a,auto=false){
    const r=byLink.get(v);
    return r?watch(r,!standalone&&a==='focus',auto):directory(v,a)
  }
  return {view,point,lesson,search,glossary,record,related,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteCloseup={init,read};
})();
