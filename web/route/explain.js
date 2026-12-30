/* 分步精讲。每个正文段落都能定位到一个动作，同一小节可以分成多段动画。 */
(function(){
'use strict';
const rows=window.RouteExplanations;
const map=new Map(),episodes=new Map(),topics=new Map(),order=new Map(),scripts=new Map();
for(const [i,r]of rows.entries()){
  map.set(r.key,r);order.set(r,i+1);
  for(const [set,id]of [[episodes,r.film.id],[topics,r.code]]){
    if(!set.has(id))set.set(id,[]);
    set.get(id).push(r)
  }
}
function read(raw){
  const saved={};
  for(const key of map.keys())if(raw?.[key]===true)saved[key]=true;
  return saved
}
function lines(r){
  if(scripts.has(r))return scripts.get(r);
  const f=r.film,n=f.nodes[0];
  const paragraphs=n.steps.map((s,i)=>{
    const stop=n.steps[i+1]?.at??n.recap;
    return f.subs.filter(q=>q[0]>=s.at&&q[0]<stop).map(q=>q[2]).join('')
  });
  scripts.set(r,paragraphs);return paragraphs
}
const url=(r,step)=>'#explain/'+r.key+(step==null?'':'/at/'+(step+1));
function init({main,icon,btn,esc,join,clock,href,pad,stages,films,toc,book,save,searchText,open,onClipEnd,standalone=false,movies=null}){
  const $=(q,b=main)=>b.querySelector(q),viewer=(movies?.player||RouteLens.player)({main,icon,esc,join,clock});
  const byId=new Map(films.map(f=>[f.id,f])),base=movies?.base||(standalone?'index.html':'');
  const shown=r=>book().details?.[r.key]===true;
  const done=a=>a.filter(shown).length;
  const first=a=>a.find(r=>!shown(r))||a[0];
  const total=a=>done(a)+' / '+a.length;
  const fmt=r=>clock(Math.ceil(r.film.duration));
  const origin=r=>base+'#film/'+r.film.id+'/'+r.origin;
  const note=r=>r.count>1?' · '+r.part+'/'+r.count:'';
  const query=searchText||(s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,''));
  const keywords=new Map();
  function words(r){
    if(keywords.has(r))return keywords.get(r);
    const n=r.film.nodes[0];
    const value={head:query([r.code,r.topic,n.title].join(' ')),parts:n.steps.map((s,i)=>
      query([s.label,s.cause,lines(r)[i]].join(' '))),end:query(n.takeaway)};
    keywords.set(r,value);return value
  }
  function mark(r,value){
    if(shown(r)===value)return;
    const data=book();if(!data.details)data.details={};
    if(value)data.details[r.key]=true;else delete data.details[r.key];
    save()
  }
  function record(){
    const pending=first(rows);
    return '<div class="workLink">'+icon('circle-play',20)+href('#details','分步精讲 · 已看 '+total(rows)+' 段')+
      (done(rows)&&!shown(pending)?href(url(pending),'接着看 · '+pending.film.title):'')+'</div>'
  }
  function lesson(f){
    const group=episodes.get(f.id);
    if(!group)return '';
    const r=first(group);
    return '<section class="card learnConcepts pageLesson"><div class="boxhead"><h3>分步精讲</h3>'+
      '<span class="micro">已看 '+total(group)+'</span></div>'+
      '<a class="clipStart" href="'+url(r)+'"><span>'+icon('circle-play',17)+esc(r.film.title)+'</span>'+icon('chevron-right',16)+'</a>'+
      href('#details/'+f.id,'本集 '+group.length+' 段精讲')+'</section>'
  }
  function paragraph(code,i){
    const r=topics.get(code)?.find(r=>i>=r.offset&&i<r.offset+r.film.nodes[0].steps.length);
    if(!r)return '';
    const j=i-r.offset,s=r.film.nodes[0].steps[j];
    return '<a class="studyPoint deepPoint" href="'+url(r,j)+'" aria-label="'+esc('看这一段 · '+s.label+'，第 '+(j+1)+' 步')+'">'+
      icon('circle-play',17)+esc(s.label)+' <time>'+clock(s.at)+'</time></a>'
  }
  function search(q,picks){
    if(!q)return;
    for(const r of rows){
      if(topics.has(q)&&r.code!==q)continue;
      const w=words(r),head=w.head.includes(q),i=w.parts.findIndex(t=>t.includes(q));
      if(!head&&i===-1&&!w.end.includes(q))continue;
      const f=r.film,s=f.nodes[0].steps[i];
      const line=head?f.nodes[0].takeaway:s?s.label+' · '+s.cause+'　'+lines(r)[i]:f.nodes[0].takeaway;
      picks.push([head?3:8,f.id,'分步精讲 · '+f.title+(head||!s?'':' · '+s.label),line,url(r,head||!s?null:i),r.origin])
    }
  }
  const crumbs=r=>'<nav class="line crumbs" aria-label="位置">'+
    (movies?href('#details','分步精讲目录'):standalone?href('index.html','离线影片目录'):href('#book','教材索引'))+icon('chevron-right',14)+
    (r?href('#details','分步精讲')+icon('chevron-right',14)+href('#details/'+r.film.id,'第 '+r.film.id+' 集')+
      icon('chevron-right',14)+'<span>'+esc(r.code)+note(r)+'</span>':'<span>分步精讲</span>')+'</nav>';
  function item(r,active=false,part){
    const f=r.film;
    return '<a class="conceptRow studyRow'+(shown(r)?' clipSeen':'')+'" href="'+url(r,part)+'"'+(active?' aria-current="page"':'')+'>'+
      '<span class="conceptNum" aria-label="精讲第 '+order.get(r)+' 段">'+order.get(r)+'</span>'+
      '<span><b>'+esc(f.title)+'</b><small>第 '+f.id+' 集 · '+esc(r.code)+note(r)+
      '<span class="pageTick">'+(shown(r)?' · 已看':'')+'</span></small>'+
      (part!=null?'<small>定位到 · '+esc(f.nodes[0].steps[part].label)+'</small>':'')+'</span><time>'+fmt(r)+'</time></a>'
  }
  const choices=[['','全书 · 按项目路线'],...stages.filter(s=>s.id<=10).map(s=>['s'+s.id,'阶段 '+pad(s.id)+' · '+s.name]),
    ...toc.filter(c=>c.n<=24).map(c=>['c'+c.n,'第 '+pad(c.n)+' 章 · '+c.name]),
    ...films.filter(f=>episodes.has(f.id)).map(f=>['e'+f.id,'第 '+f.id+' 集 · '+f.title])];
  let filter={},chain='';
  function directory(where,section){
    const group=where==='chapter'?'c'+Number(section):where==='stage'?'s'+Number(section):/^\d+$/.test(where)?'e'+pad(+where):'';
    if(filter.hash!==location.hash)filter={hash:location.hash,text:'',group:choices.some(([v])=>v===group)?group:'',unseen:false,take:24};
    chain='';
    main.innerHTML=crumbs()+'<div class="topicTitle"><h1>分步精讲</h1><p class="lead">把第四版教材的 402 个正文学习项拆成 487 段无声动画。跟着小约做判断、看图和验算，遇到难点可以停在其中一步。</p></div>'+
      '<section class="card pad pageSearch"><div class="lensFilters line"><input type="search" id="detailWord" autocomplete="off" placeholder="搜索术语、算式或小节号" aria-label="搜索分步精讲" value="'+esc(filter.text)+'">'+
      '<select id="detailKind" aria-label="按阶段、章或集筛选">'+join(choices,([v,name])=>'<option value="'+v+'"'+(filter.group===v?' selected':'')+'>'+esc(name)+'</option>')+'</select>'+
      '<label><input id="detailUnseen" type="checkbox"'+(filter.unseen?' checked':'')+'>只看未学</label><button id="detailReset" class="link">清除筛选</button></div>'+
      '<div class="line pageExamples"><span>试着搜</span>'+join(['项目章程','自由时差','21.2.2','净现值','GB/T 8566'],s=>'<button class="pageExample" type="button">'+s+'</button>')+
      '<span>已看 '+total(rows)+' 段</span></div></section>'+
      '<div class="pageReport line"><p aria-live="polite" role="status"></p><div class="line"></div></div>'+
      '<div class="lensList pageList"></div><div class="pageMore"></div>';
    const input=$('#detailWord'),kind=$('#detailKind'),pending=$('#detailUnseen'),grid=$('.pageList'),more=$('.pageMore');
    function fill(reset=true){
      Object.assign(filter,{text:input.value,group:kind.value,unseen:pending.checked,take:reset?24:filter.take});
      const q=query(filter.text),[type]=filter.group,id=Number(filter.group.slice(1)),points=new Map();
      const list=rows.filter(r=>{
        if(filter.unseen&&shown(r))return false;
        if(type==='s'&&byId.get(r.film.id).stage!==id||type==='c'&&r.chapter!==id||type==='e'&&+r.film.id!==id)return false;
        if(!q)return true;
        if(topics.has(q))return r.code===q;
        const w=words(r);
        if(w.head.includes(q))return true;
        const j=w.parts.findIndex(t=>t.includes(q));
        if(j>=0)points.set(r,j);
        return j>=0||w.end.includes(q)
      });
      if(type==='c')list.sort((a,b)=>a.page-b.page||a.code.localeCompare(b.code,'zh-CN',{numeric:true})||a.part-b.part);
      const next=first(list),count=list.length-filter.take;
      $('.pageReport p').textContent=(type==='c'?'按教材页码':'按正课顺序')+' · '+list.length+' 段'+(next?' · 约 '+Math.ceil(list.reduce((sum,r)=>sum+r.frames,0)/1440)+' 分钟':'');
      $('.pageReport .line').innerHTML=next?btn(url(next),shown(next)?'从头重看':done(list)?'从未看处继续':'从这里开始','circle-play','sm soft'):'';
      grid.innerHTML=next?join(list.slice(0,filter.take),r=>item(r,false,points.get(r))):'<p class="muted">没有匹配的精讲。可以清除筛选或换个关键词。</p>';
      more.innerHTML=count>0?'<button class="btn sm">再显示 '+Math.min(count,24)+' 段</button>':'';
      if(count>0)$('button',more).onclick=()=>{
        const i=filter.take;filter.take+=24;fill(false);grid.children[i]?.focus({preventScroll:true})
      }
    }
    input.oninput=()=>fill();kind.onchange=pending.onchange=()=>fill();
    function reset(value){input.value=value;kind.value='';pending.checked=false;fill();input.focus()}
    $('#detailReset').onclick=()=>reset('');
    for(const e of main.querySelectorAll('.pageExample'))e.onclick=()=>reset(e.textContent);
    fill(false);return '分步精讲'
  }
  function watch(path,auto=false){
    const [key,point]=path.split('/at/'),r=map.get(key);
    if(!r)return directory();
    const f=r.film,n=f.nodes[0],group=episodes.get(f.id),lesson=byId.get(f.id),i=group.indexOf(r);
    const next=group[i+1],before=group[i-1],later=rows[order.get(r)];
    if(chain!==f.id||main.dataset.guided)chain='';
    const j=/^[1-5]$/.test(point)?Number(point)-1:-1,target=n.steps[j];
    const article=join(n.steps,(s,k)=>'<li class="conceptExplanation">'+
      '<button type="button" data-lens-step="'+k+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.label)+'</b>'+icon('circle-play',16)+'</button>'+
      '<p>'+esc(s.cause)+'</p><p>'+esc(lines(r)[k])+'</p>'+
      (s.drawing?'<button type="button" class="caseFigure" data-case-figure="'+k+'">'+icon('search',16)+'查看这一步的结果</button>':'')+'</li>');
    const dest=next?url(next):later?'#details/'+later.film.id:'#details';
    const destText=next?'下一段':later?'第 '+later.film.id+' 集精讲':'回到精讲目录';
    main.innerHTML=crumbs(r)+
      '<div class="filmTitle"><h1>'+esc(f.title)+'</h1><p class="muted">第 '+r.chapter+' 章 · '+esc(r.code)+' '+esc(r.topic)+' · 教材第 '+r.page+' 页</p></div>'+
      '<div class="studio lensView pageView detailView"><div class="view">'+viewer.view(f,'分步精讲')+
      '<section class="card clipPath"><div class="clipLine"><span>本集第 '+(i+1)+' / '+group.length+' 段 · 无声字幕</span>'+
      '<button class="clipToggle" type="button" aria-pressed="false"></button>'+
      (next?'<label><input type="checkbox" id="detailChain"'+(chain?' checked':'')+'>连播本集精讲</label>':'')+'</div>'+
      '<a class="clipNext" href="'+dest+'"><b>'+destText+'</b><span>'+esc(next?next.film.title:later?byId.get(later.film.id).title:'查看已学内容')+'</span>'+icon('arrow-right',17)+'</a><div class="clipMissed"></div></section>'+
      '<div class="line caseOrigin">'+href(origin(r),(movies?'联网回看正课第 ':'回看第 ')+f.id+' 集 '+clock(r.origin))+
      (standalone?'':href('#unit/'+r.code+'/paragraph/'+(r.offset+(target?j:0)),'回到这段讲义'))+href('#details/chapter/'+r.chapter,'按第 '+r.chapter+' 章复习')+'</div>'+
      '<details class="card pad lensText studyScript"'+(target?' open':'')+'><summary>逐步讲解与结论 · '+n.steps.length+' 步</summary><ol>'+article+'</ol>'+
      '<p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+f.id+' 集 · '+esc(lesson.title)+'</h2>'+join(group,x=>item(x,x===r))+'</section>'+
      '<div class="line lensMove">'+(before?href(url(before),'上一段'):'')+href('#details/'+f.id,'本集目录')+href('#details','全部精讲')+'</div>'+
      '<p class="micro pageSeen"></p><p class="micro">一个动作对应一段讲义。可以点步骤定位，点“看全景”回顾关系。看完或手动标记后记录精讲进度，不改变正课位置。</p></aside></div>';
    const toggle=$('.clipToggle'),check=$('#detailChain'),active=$('.lensQueue [aria-current]');
    function refresh(){
      const yes=shown(r);
      toggle.setAttribute('aria-pressed',String(yes));
      toggle.innerHTML=icon(yes?'circle-check':'check',16)+(yes?'已看完 · 撤销':'标记看完');
      active.classList.toggle('clipSeen',yes);$('.pageTick',active).textContent=yes?' · 已看':'';
      $('.pageSeen').textContent='本集精讲已看 '+total(group)+' 段';
      const previous=!next&&group.slice(0,i).find(x=>!shown(x));
      $('.clipMissed').innerHTML=previous?href(url(previous),'补看 · '+previous.film.title):''
    }
    const complete=()=>{
      if(!toggle.isConnected)return;
      mark(r,true);refresh();
      onClipEnd?.(url(r));
      if(next&&chain===f.id&&!document.hidden&&!document.querySelector('dialog[open]'))open(url(next))
    };
    toggle.onclick=()=>{mark(r,!shown(r));refresh()};
    if(check)check.onchange=()=>{chain=check.checked?f.id:''};
    refresh();const title=viewer.mount({r,art:window.ExplainArt,target,auto,complete});
    if(!$('.lensCanvas'))$('.studyScript').open=true;
    return '分步精讲 · '+title
  }
  return {directory,watch,record,lesson,paragraph,search,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteExplain={init,read};
})();
