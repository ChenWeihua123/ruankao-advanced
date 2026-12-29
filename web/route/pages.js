/* 从教材正文页回到项目现场。用印刷页和学习项的组合保持旧链接稳定。 */
(function(){
'use strict';
const rows=window.RoutePages;
const keyOf=r=>r.page+'/'+r.code;
const map=new Map(rows.map(r=>[keyOf(r),r]));
const episodes=new Map();
for(const row of rows){
  const id=row.film.id;
  if(!episodes.has(id))episodes.set(id,[]);
  episodes.get(id).push(row)
}
const url=r=>'#study/'+keyOf(r);
function textOf(r){
  if(r.text)return r.text;
  const f=r.film,n=f.nodes[0];
  const prev=[0,...n.steps.map(s=>s.at)];
  return prev.map((at,i)=>f.subs.filter(q=>q[0]>=at&&q[0]<(prev[i+1]??n.recap)).map(q=>q[2]).join(''))
}
function read(raw){
  const out={};
  for(const key of map.keys())if(raw?.[key]===true)out[key]=true;
  return out
}
function init({main,icon,btn,esc,join,clock,href,pad,stages,films,toc,book,save,searchText,open,standalone=false,movies=null}){
  const $=(q,b=main)=>b.querySelector(q),viewer=(movies?.player||RouteLens.player)({main,icon,esc,join,clock});
  const byId=new Map(films.map(f=>[f.id,f])),index='按页推演',dest=movies?.base||(standalone?'index.html':'');
  const list=id=>episodes.get(id)||[];
  const fmt=r=>clock(Math.ceil(r.film.duration));
  const query=searchText||(s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,''));
  const seen=r=>book().pages?.[keyOf(r)]===true;
  const done=group=>group.filter(seen).length;
  const first=group=>group.find(r=>!seen(r))||group[0];
  const count=group=>done(group)+' / '+group.length;
  const origin=r=>dest+'#film/'+r.film.id+'/'+r.origin;
  const watchLink=r=>href(origin(r),(movies?'联网回看正课第 ':'回看第 ')+r.film.id+' 集 '+clock(r.origin));
  const crumbs=(current='')=>'<nav class="line crumbs" aria-label="位置">'+
    (movies?href('#pages','小约的项目课 · 离线短片'):standalone?href('index.html','离线影片目录'):href('#book','教材索引'))+icon('chevron-right',15)+
    (current?href('#pages',index)+icon('chevron-right',15)+current:'<span>'+index+'</span>')+'</nav>';
  function mark(r,value){
    if(value===seen(r))return;
    const data=book();if(!data.pages)data.pages={};
    if(value)data.pages[keyOf(r)]=true;else delete data.pages[keyOf(r)];
    save()
  }
  function point(page,code){
    const r=map.get(page+'/'+code);if(!r)return '';
    return '<a class="studyPoint" href="'+url(r)+'">'+icon(seen(r)?'circle-check':'circle-play',17)+
      (seen(r)?'重看三步推演':'看三步推演')+' <time>'+fmt(r)+'</time></a>'
  }
  function lesson(f){
    const group=list(f.id);if(!group.length)return '';
    const r=first(group);
    return '<section class="card learnConcepts pageLesson"><div class="boxhead"><h3>按页推演</h3>'+
      '<span class="micro">选看 · 已看 '+count(group)+'</span></div>'+
      '<a class="clipStart" href="'+url(r)+'"><span>'+icon('circle-play',17)+'第 '+r.page+' 页 · '+esc(r.film.title)+'</span>'+icon('chevron-right',16)+'</a>'+
      href('#pages/'+f.id,'查本集 '+group.length+' 段页内问题')+'</section>'
  }
  function record(){
    const left=rows.find(r=>!seen(r));
    return '<div class="workLink">'+icon('book-open',20)+href('#pages','按页推演 · 已看 '+count(rows)+' 段')+
      (left&&done(rows)?href(url(left),'补看第 '+left.page+' 页'):'')+'</div>'
  }
  function search(q,picks){
    const exact=/^(?:第)?(\d+)页?$/.exec(q);
    for(const r of rows){
      const f=r.film,hit=Number(exact?.[1])===r.page;
      if(!hit&&exact)continue;
      const title=hit||query(f.title).includes(q),line=title?textOf(r)[0]:textOf(r).find(t=>query(t).includes(q));
      if(!title&&!line)continue;
      picks.push([hit?2:title?4:9,f.id,'按页推演 · 第 '+r.page+' 页 · '+f.title,line,url(r),r.origin])
    }
  }
  function item(r,active=false,mini=false){
    const f=r.film;
    return '<a class="conceptRow studyRow'+(seen(r)?' clipSeen':'')+'" href="'+url(r)+'"'+(active?' aria-current="page"':'')+'>'+
      '<span class="conceptNum" aria-label="第 '+r.page+' 页">'+r.page+'</span>'+
      '<span><b>'+esc(f.title)+'</b><small>'+(mini?esc(r.code):'第 '+f.id+' 集 · '+esc(r.code)+' '+esc(r.topic))+
      '<span class="pageTick">'+(seen(r)?' · 已看':'')+'</span></small></span><time>'+fmt(r)+'</time></a>'
  }
  let filter={hash:'',text:'',kind:'',left:false,size:24},chain='';
  const allEpisodes=films.filter(f=>list(f.id).length);
  const choices=[['','全部'],...stages.filter(q=>q.id<=10).map(q=>['s'+q.id,'阶段 '+pad(q.id)+' · '+q.name]),
    ...toc.filter(q=>q.n<=24).map(q=>['c'+q.n,'第 '+pad(q.n)+' 章 · '+q.name]),
    ...allEpisodes.map(f=>['e'+f.id,'第 '+f.id+' 集 · '+f.title])];
  const topic=new Map(rows.map(r=>[keyOf(r),query([r.film.title,r.topic,r.code,...textOf(r),r.film.nodes[0].takeaway].join(' '))]));
  function directory(v,part){
    const route=v==='chapter'?'c'+Number(part):v==='stage'?'s'+Number(part):/^\d+$/.test(v)?'e'+pad(+v):'';
    const initial=choices.some(([val])=>val===route)?route:'';
    const hash=location.hash;
    if(filter.hash!==hash)filter={hash,text:v==='p'&&/^\d+$/.test(part)?part:'',kind:initial,left:false,size:24};
    const seenCount=done(rows);
    main.innerHTML=crumbs()+'<div class="topicTitle"><h1>按页推演</h1><p class="lead">第 4 版正文 1–730 页，共 788 段无声字幕动画。每段先读题，再跟小约走三步，最后看全景。</p></div>'+
      '<section class="card pad pageSearch"><div class="lensFilters line"><input type="search" id="pageWord" autocomplete="off" placeholder="输入页码、知识点或小节号" aria-label="正文页码、知识点或小节号" value="'+esc(filter.text)+'">'+
      '<select id="pageKind" aria-label="按阶段、章或集筛选">'+join(choices,([key,name])=>'<option value="'+key+'"'+(filter.kind===key?' selected':'')+'>'+esc(name)+'</option>')+'</select>'+
      '<label><input id="pageUnseen" type="checkbox"'+(filter.left?' checked':'')+'>只看未学</label><button id="pageReset" class="link">清除筛选</button></div>'+
      '<div class="line pageExamples"><span>试着搜</span>'+join(['187','时差','EAC','639'],word=>'<button class="pageExample" data-find-page="'+word+'">'+(isNaN(+word)?word:'第 '+word+' 页')+'</button>')+
      '<span>已看 '+seenCount+' / '+rows.length+' 段</span></div></section>'+
      '<div class="pageReport line"><p aria-live="polite" role="status"></p><div class="line"></div></div>'+
      '<div class="lensList pageList"></div><div class="pageMore"></div>';
    const input=$('#pageWord'),kind=$('#pageKind'),left=$('#pageUnseen'),grid=$('.pageList'),show=$('.pageMore');
    function fill(reset=true){
      Object.assign(filter,{text:input.value,kind:kind.value,left:left.checked,size:reset?24:filter.size});
      const needle=query(input.value),exact=/^(?:第)?(\d+)页?$/.exec(needle);
      const type=kind.value[0],id=Number(kind.value.slice(1));
      const group=rows.filter(r=>(!left.checked||!seen(r))&&
        (type==='s'?byId.get(r.film.id).stage===id:type==='c'?r.chapter===id:type==='e'?Number(r.film.id)===id:true)&&
        (!needle||(exact?r.page===Number(exact[1]):topic.get(keyOf(r)).includes(needle))));
      if(type==='c'||exact)group.sort((a,b)=>a.page-b.page||a.key-b.key);
      const r=first(group),extra=group.length-filter.size;
      $('.pageReport p').textContent=(type==='c'||exact?'按正文页码':'按正课顺序')+' · '+group.length+' 段'+(group.length?' · 共约 '+Math.ceil(group.reduce((s,r)=>s+r.frames,0)/1440)+' 分钟':'');
      $('.pageReport .line').innerHTML=r?btn(url(r),seen(r)?'从头重看':done(group)?'从未看处继续':'从这里开始','circle-play','sm soft'):'';
      grid.innerHTML=group.length?join(group.slice(0,filter.size),r=>item(r)):'<p class="muted">没有符合条件的推演。可清除筛选，或输入正文页码 1–730。</p>';
      show.innerHTML=extra>0?'<button class="btn sm">再显示 '+Math.min(extra,24)+' 段</button>':'';
      if(extra>0)$('button',show).onclick=()=>{
        const old=filter.size;filter.size+=24;fill(false);
        grid.children[old]?.focus({preventScroll:true})
      }
    }
    input.oninput=()=>fill();kind.onchange=left.onchange=()=>fill();
    $('#pageReset').onclick=()=>{
      input.value='';kind.value='';left.checked=false;fill();input.focus()
    };
    for(const e of main.querySelectorAll('[data-find-page]'))e.onclick=()=>{
      kind.value='';input.value=e.dataset.findPage;left.checked=false;fill()
    };
    fill(false);return index
  }
  function watch(page,code,auto=false){
    const r=map.get(page+'/'+code);
    if(!r)return directory('p',String(page));
    const f=r.film,n=f.nodes[0],all=list(f.id),idx=all.indexOf(r),next=all[idx+1],prev=all[idx-1];
    if(chain!==f.id)chain='';
    const [question,...parts]=textOf(r);
    const article=join(n.steps,(s,j)=>'<li class="conceptExplanation">'+
      '<button type="button" data-lens-step="'+j+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
      '<p>'+esc(s.cause)+'</p><p>'+esc(parts[j])+'</p>'+
      (s.drawing?'<button type="button" class="caseFigure" data-case-figure="'+j+'">'+icon('search',16)+'查看完整图解</button>':'')+'</li>');
    const lesson=byId.get(f.id),after=movies&&!next&&byId.get(pad(+f.id+1));
    const sibling=after&&list(after.id).length?after:null;
    const destURL=next?url(next):movies?sibling?'#pages/'+sibling.id:'#pages':origin(r);
    const destText=next?'下一段 · 第 '+next.page+' 页':movies?sibling?'下一集推演 · '+sibling.id:'返回全部推演':'回到第 '+f.id+' 集';
    main.innerHTML=crumbs(href('#pages/'+f.id,'第 '+f.id+' 集')+icon('chevron-right',15)+'<span>教材第 '+r.page+' 页</span>')+
      '<div class="filmTitle"><h1>'+esc(f.title)+'</h1><p class="muted">第 '+r.chapter+' 章 · '+esc(r.code)+' '+esc(r.topic)+'</p></div>'+
      '<div class="studio lensView pageView"><div class="view"><p class="studyPrompt">'+esc(question)+'</p>'+viewer.view(f,index)+
      '<section class="card clipPath"><div class="clipLine"><span>本集第 '+(idx+1)+' / '+all.length+' 段 · 无声字幕</span>'+
      '<button class="clipToggle" type="button" aria-pressed="false"></button>'+
      (next?'<label><input type="checkbox" id="pageChain"'+(chain===f.id?' checked':'')+'>连播本集推演</label>':'')+'</div>'+
      '<a class="clipNext" href="'+destURL+'"><b>'+esc(destText)+'</b><span>'+esc(next?next.film.title:movies?sibling?.title||'查看已学内容':lesson.title)+'</span>'+icon('arrow-right',17)+'</a><div class="clipMissed"></div></section>'+
      '<div class="line caseOrigin">'+watchLink(r)+(!standalone?href('#page/'+keyOf(r),'打开本页的随课讲义'):'')+href('#pages/chapter/'+r.chapter,'按第 '+r.chapter+' 章页码复习')+'</div>'+
      '<details class="card pad lensText studyScript"><summary>展开三步讲解与结论</summary><ol>'+article+'</ol>'+
      '<p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+f.id+' 集 · '+esc(lesson.title)+'</h2>'+join(all,m=>item(m,m===r,true))+'</section>'+
      '<div class="line lensMove">'+(prev?href(url(prev),'上一段'):'')+href('#pages/'+f.id,'本集目录')+href('#pages','全部推演')+'</div>'+
      '<p class="micro pageSeen"></p><p class="micro">按页推演可选看。看完或手动标记后单独记入学习记录，正课的续看位置保持不变。</p></aside></div>';
    const toggle=$('.clipToggle'),chainBox=$('#pageChain'),active=$('.lensQueue [aria-current]');
    const refresh=()=>{
      const watched=seen(r);
      toggle.setAttribute('aria-pressed',String(watched));
      toggle.innerHTML=icon(watched?'circle-check':'check',16)+(watched?'已看完 · 撤销':'标记看完');
      active.classList.toggle('clipSeen',watched);$('.pageTick',active).textContent=watched?' · 已看':'';
      $('.pageSeen').textContent='本集推演已看 '+count(all)+' 段';
      const previous=!next&&all.slice(0,idx).find(q=>!seen(q));
      $('.clipMissed').innerHTML=previous?href(url(previous),'还有没看过的推演 · 第 '+previous.page+' 页'):''
    };
    function complete(){
      if(!toggle.isConnected)return;
      mark(r,true);refresh();
      if(next&&chain===f.id&&!document.hidden&&!document.querySelector('dialog[open]'))open(url(next))
    }
    toggle.onclick=()=>{mark(r,!seen(r));refresh()};
    if(chainBox)chainBox.onchange=()=>{chain=chainBox.checked?f.id:''};
    refresh();
    const title=viewer.mount({r,art:window.PageArt,auto,complete});
    if(!$('.lensCanvas'))$('.studyScript').open=true;
    return '第 '+r.page+' 页 · '+title
  }
  return {point,lesson,record,search,directory,watch,pause:viewer.pause,destroy:viewer.destroy}
}
window.RoutePageStudy={init,read};
})();
