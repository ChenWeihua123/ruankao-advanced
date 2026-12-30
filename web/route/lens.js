/* 短片可以独立查找、逐步看和跳回讲解。这里不写入正课的播放进度。 */
(function(){
'use strict';
// 两类短片按正课顺序合并，每集独立。看完短片只写入短片记录。
// 定位术语、拖到末尾、展开答案都不改变记录。旧版备份没有 clips 字段。
function sequence({concepts,cases,book,save,open,esc,icon,clock}){
  const groups=new Map(),map=new Map();
  for(const [base,label,rows]of [['concept','概念辨析',concepts],['case','再问一步',cases]]){
    for(const {key,film}of rows){
      const id=film.id;
      if(!groups.has(id))groups.set(id,[]);
      const list=groups.get(id),url='#'+base+'/'+key;
      const item={url,label,id,title:film.title,duration:film.duration,n:list.length};
      list.push(item);map.set(url,item)
    }
  }
  function read(record){
    const out={};
    for(const url of map.keys())if(record?.[url]===true)out[url]=true;
    return out
  }
  const seen=url=>book().clips?.[url]===true;
  const count=list=>list.filter(r=>seen(r.url)).length;
  const report=id=>{
    const list=groups.get(id)||[];
    const done=count(list),first=list.find(r=>!seen(r.url));
    const remaining=list.filter(r=>!seen(r.url)).reduce((n,r)=>n+r.duration,0);
    return {done,size:list.length,remaining,url:first?.url||list[0]?.url}
  };
  function entry(id,compact=false){
    const {done,size,url,remaining}=report(id);
    if(!size)return '';
    const label=done===size?'重看本集短片':done?'继续看短片':'看配套短片';
    return '<a class="clipStart'+(compact?' clipBrief':'')+'" href="'+url+'"><span>'+icon('circle-play',17)+label+
      '</span><small>'+(done||compact?'已看 '+done+' / '+size+' 段':size+' 段 · 无声字幕')+
      (compact||done===size?'':'　'+(done?'剩余 ':'')+clock(Math.ceil(remaining)))+'</small>'+icon('chevron-right',16)+'</a>'
  }
  function record(){
    const done=count([...map.values()]);
    return '<div class="clipRecord">'+icon('circle-play',18)+'<span>配套短片已看 '+done+' / '+map.size+' 段</span></div>'
  }
  function mark(url,value){
    if(!map.has(url)||value===seen(url))return;
    const data=book();if(!data.clips)data.clips={};
    if(value)data.clips[url]=true;else delete data.clips[url];
    save()
  }
  let chain='';
  function mount(el,url){
    const item=map.get(url),list=groups.get(item.id),to=list[item.n+1];
    const tail=!to,hasEarlier=()=>list.slice(0,item.n).find(r=>!seen(r.url));
    const dest=to?.url||'#recall/'+item.id;
    el.innerHTML='<div class="clipLine"><span>第 '+item.id+' 集 · 配套短片 '+(item.n+1)+' / '+list.length+'</span>'+
      '<button type="button" class="clipToggle" aria-pressed="false"></button>'+
      (tail?'':'<label title="只连播本集剩余短片，结束后停下"><input type="checkbox" name="clipChain"'+(chain===item.id?' checked':'')+'>连播本集短片</label>')+'</div>'+
      '<a class="clipNext" href="'+dest+'"><b>'+(tail?'做本集两道题':'下一段 · '+to.label)+'</b>'+
      (to?'<span>'+esc(to.title)+'</span>':'')+icon('arrow-right',17)+'</a><div class="clipMissed"></div>';
    const toggle=el.querySelector('.clipToggle'),auto=el.querySelector('input'),missed=el.querySelector('.clipMissed');
    const sync=()=>{
      const done=seen(url);
      toggle.setAttribute('aria-pressed',String(done));
      toggle.innerHTML=icon(done?'circle-check':'check',16)+(done?'已看完':'标记看完');
      toggle.title=done?'撤销这段的看完标记':'标记这段短片已看完';
      const active=el.closest('.lensView')?.querySelector('.lensQueue [aria-current]');
      if(active)active.classList.toggle('clipSeen',done);
      const left=tail&&hasEarlier();
      missed.innerHTML=left?'<a href="'+left.url+'">补看第 '+(left.n+1)+' 段 · '+esc(left.title)+'</a>':''
    };
    toggle.onclick=()=>{mark(url,!seen(url));sync()};
    if(auto)auto.onchange=()=>{chain=auto.checked?item.id:''};
    sync();
    return ()=>{
      if(!el.isConnected)return;
      mark(url,true);sync();
      if(to&&chain===item.id&&!document.hidden&&!document.querySelector('dialog[open]'))open(to.url)
    }
  }
  return {read,seen,report,record,entry,mount}
}
// 各类补充动画共用播放、字幕、按步骤定位和全屏逻辑。各自维护学习记录。
function player({main,icon,esc,join,clock}){
  const $=(s,b=main)=>b.querySelector(s),all=(s,b=main)=>Array.from(b.querySelectorAll(s));
  const fmt=s=>clock(Math.max(0,Math.floor(s+.001)));
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let stop=null,dispose=null,rate=1;
  function view(f,title){
    const n=f.nodes[0];
    return '<section class="lensScreen" aria-label="'+title+'动画播放器">'+
      '<canvas class="lensCanvas" width="1280" height="720" role="img" tabindex="0" aria-label="'+esc(n.title)+'。按空格播放或暂停，左右键快退快进五秒。步骤文字见下方。"></canvas>'+
      '<div class="lensCap" hidden><b></b><span></span></div>'+
      '<div class="lensControls"><button class="lensStart btn sm primary">播放</button><input type="range" min="0" max="'+f.duration+'" value="0" step="0.01" aria-label="短片播放进度">'+
      '<time></time><select aria-label="短片播放速度">'+join([.75,1,1.25,1.5,2],k=>'<option value="'+k+'"'+(k===rate?' selected':'')+'>'+k+'×</option>')+'</select>'+
      '<button class="lensExpand" aria-label="全屏播放">'+icon('maximize',19)+'</button></div></section>'+
      '<nav class="line lensStops" aria-label="片段定位">'+join(n.steps,(s,i)=>'<button class="btn sm" data-lens-step="'+i+'">'+esc(s.title)+'</button>')+
      '<button class="btn sm" data-lens-step="'+n.steps.length+'">看全景</button></nav>'
  }
  function mount({r,art,complete,target,auto=false}){
    const f=r.film,n=f.nodes[0];
    const rail=$('.lensQueue'),item=rail?.querySelector('[aria-current]');
    if(rail&&item&&rail.scrollHeight>rail.clientHeight)rail.scrollTop+=item.getBoundingClientRect().top-rail.getBoundingClientRect().top-.4*rail.clientHeight;
    const box=$('.lensScreen'),canvas=$('canvas',box);
    let ctx;try{ctx=canvas.getContext('2d',{alpha:false})}catch{}
    const painter=ctx&&typeof window.Path2D==='function'&&window.TicketMovie?.painter?TicketMovie.painter(ctx,window.Path2D,false,art):null;
    const controls=$('.lensControls'),start=$('.lensStart'),range=$('input',controls),label=$('time',controls),speed=$('select',controls);
    const cap=$('.lensCap'),capHead=$('b',cap),capLine=$('span',cap),expand=$('.lensExpand');
    const nav=all('.lensStops button'),paragraphs=all('.conceptExplanation');
    const end=f.duration;
    let still;
    let frame=-1,now=0,playing=false,stamp=0,raf=0,active=-2,wide=false;
    function state(){
      start.textContent=playing?'暂停':now>=end-.001?'重播':now>0?'继续':'播放';
      start.setAttribute('aria-pressed',String(playing))
    }
    function paint(force=false){
      if(!painter)return;
      const at=Math.min(r.frames-1,Math.floor(now*24));
      if(frame===at&&!force)return;
      frame=at;
      const visible=Math.min(canvas.clientWidth,canvas.clientHeight*16/9||Infinity);
      const compact=visible>0&&visible<670;
      const time=at/24;
      painter.draw(f,time,{paused:!playing||time>=n.recap,reduced:reduce,captions:!compact});
      const i=time>=n.recap?n.steps.length:n.steps.findLastIndex(s=>s.at<=time);
      if(cap.hidden===compact)cap.hidden=!compact;
      if(compact){
        const s=n.steps[i],recap=i>=n.steps.length;
        const h=recap?'全景回看':s?s.title+' · '+s.cause:f.title;
        const next=n.steps[i+1]?.at??n.recap;
        const cue=f.subs.findLast(q=>q[0]<next&&q[0]<=time+5/24+.0001);
        const line=recap?n.takeaway:cue?cue[2]:f.question;
        if(capHead.textContent!==h)capHead.textContent=h;
        if(capLine.textContent!==line)capLine.textContent=line
      }
      range.value=String(now);
      const str=fmt(now)+' / '+fmt(end);
      if(label.textContent!==str){label.textContent=str;range.setAttribute('aria-valuetext',str)}
      if(active!==i){
        active=i;nav.forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)));
        paragraphs.forEach((e,j)=>e.classList.toggle('current',i===j))
      }
    }
    function pause(){
      if(!playing&&!raf)return;
      playing=false;cancelAnimationFrame(raf);raf=0;state()
    }
    function tick(){
      if(!playing||!box.isConnected){pause();return}
      const time=performance.now();
      now=Math.min(end,now+Math.max(0,time-stamp)*rate/1000);
      stamp=time;paint();
      if(now>=end){pause();complete();return}
      raf=requestAnimationFrame(tick)
    }
    function play(){
      if(!painter||playing||still?.isOpen())return;
      if(now>=end-.001)now=0;
      playing=true;stamp=performance.now();state();paint(true);tick()
    }
    function seek(t,go=false){
      if(still?.isOpen())return;
      pause();now=Math.min(end,Math.max(0,t));paint(true);state();
      if(go)play()
    }
    function navigate(i,figure=false){
      if(!painter)return;
      const s=n.steps[i];
      seek(figure?(n.steps[i+1]?.at??n.recap)-.75:s?s.at+.34:end-.12);
      const place=box.getBoundingClientRect();
      if(!wide&&(place.top<0||place.bottom>window.innerHeight))box.scrollIntoView({block:'start'})
    }
    const toggle=()=>playing?pause():play();
    const resize=()=>paint(true);
    const hide=()=>{if(document.hidden)pause()};
    const wideView=()=>{wide=document.fullscreenElement===box||box.classList.contains('inWindow');
      expand.innerHTML=icon(wide?'minimize':'maximize',19);expand.setAttribute('aria-label',wide?'退出全屏':'全屏播放');resize()};
    function local(on){
      box.classList.toggle('inWindow',on);document.body.classList.toggle('lensCinema',on);wideView()
    }
    function fullscreen(){
      if(document.fullscreenElement===box)document.exitFullscreen?.()?.catch(()=>{});
      else if(box.classList.contains('inWindow'))local(false);
      else if(box.requestFullscreen)box.requestFullscreen()?.catch(()=>{if(box.isConnected)local(true)});
      else local(true)
    }
    function keydown(e){
      const dialog=document.querySelector('dialog[open]');
      if(still?.isOpen()||dialog&&!dialog.contains(box))return;
      if(e.key==='Escape'&&box.classList.contains('inWindow')){local(false);e.preventDefault();return}
      if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented||e.target.closest?.('button,input,select,textarea,summary,a,[contenteditable]'))return;
      if(!painter&&e.key.toLowerCase()!=='v')return;
      switch(e.key.toLowerCase()){
        case ' ':case 'k':toggle();break;
        case 'arrowleft':seek(now-5,playing);break;
        case 'arrowright':seek(now+5,playing);break;
        case 'f':fullscreen();break;
        case 'v':if(!still)return;still.open();break;
        default:return
      }
      e.preventDefault()
    }
    const readFrame=()=>window.TicketMovie?.painter&&window.RouteStill?.shortPlayer({
      film:f,art,screen:box,icon,clock,pause,seek,position:()=>now,readOnly:!painter
    });
    if(!painter){
      box.replaceChildren();box.className='card pad';box.textContent='当前设备无法绘制动画。下方可以阅读全部步骤和讲解。';
      $('.lensStops').hidden=true;
      all('.conceptExplanation button').forEach(el=>el.disabled=true);
      still=readFrame();
      if(still){
        document.addEventListener('keydown',keydown);
        dispose=()=>{still.destroy();document.removeEventListener('keydown',keydown)}
      }
      return n.title
    }
    for(const el of all('[data-lens-step]'))el.onclick=()=>navigate(+el.dataset.lensStep);
    for(const el of all('[data-case-figure]'))el.onclick=()=>navigate(+el.dataset.caseFigure,true);
    still=readFrame();
    canvas.onclick=toggle;start.onclick=toggle;
    range.oninput=()=>seek(+range.value);
    expand.onclick=fullscreen;speed.onchange=()=>{rate=+speed.value||1};
    window.addEventListener('resize',resize);document.addEventListener('visibilitychange',hide);
    document.addEventListener('keydown',keydown);document.addEventListener('fullscreenchange',wideView);
    const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(canvas);
    stop=pause;
    dispose=()=>{
      still?.destroy();pause();ro?.disconnect();window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',hide);document.removeEventListener('keydown',keydown);
      document.removeEventListener('fullscreenchange',wideView);document.body.classList.remove('lensCinema');
      if(document.fullscreenElement===box)document.exitFullscreen()?.catch(()=>{})
    };
    seek(target?target.at+.34:0,auto);
    return n.title
  }
  return {view,mount,pause:()=>stop?.(),destroy(){dispose?.();dispose=null;stop=null}}
}
function init({rows,terms=[],cases=false,sequence:series,main,icon,btn,esc,join,href,clock,pad,stages,films,searchText}){
  const buckets=Array.from({length:films.length},()=>[]),lookup=new Map(),units=new Map();
  const $=(s,b=main)=>b.querySelector(s);
  const fmt=s=>clock(Math.max(0,Math.floor(s+.001)));
  const byFilm=id=>buckets[Number(id)-1]||[];
  const base=cases?'#case':'#concept',listing=base+'s',title=cases?'再问一步':'概念辨析';
  const url=r=>base+'/'+r.key;
  const stageUrl=n=>listing+'/'+n;
  const pool=stages.filter(s=>s&&(!cases||s.id<=10));
  const caption=r=>r.code+' · 第 '+r.page+' 页';
  const section=c=>c.split('.').slice(0,2).join('.');
  const tags=r=>cases?[r.code,r.topic,'第'+r.page+'页',r.ask,r.answer,...r.film.nodes[0].steps.flatMap(s=>s.drawing?.slice(1)||[])]:r.refs.map(i=>terms[i-1].also);
  const site=(r,s)=>cases?r.film.nodes[0].steps.indexOf(s)+1:s.term;
  const valid=(key,focus)=>{
    const row=units.get(key);
    return !!row&&(focus==null||/^[1-9]\d*$/.test(focus)&&(cases?+focus<=row.film.nodes[0].steps.length:row.refs.includes(+focus)))
  };
  const toTerm=(r,id)=>url(r)+'/'+id;
  const names=r=>r.film.nodes[0].steps.map(s=>s.title);
  const duration=rows.reduce((sum,r)=>sum+r.film.duration,0);
  const viewer=player({main,icon,esc,join,clock});
  for(const r of rows){
    byFilm(r.film.id).push(r);units.set(r.key,r);
    for(const id of r.refs||[])lookup.set(id,r)
  }
  function term(id,brief=false){
    const r=lookup.get(id);
    if(!r)return '';
    const name=brief?'看短片':'看辨析短片';
    return '<a class="link conceptTerm" href="'+toTerm(r,id)+'" aria-label="'+esc(name+'，'+r.film.title+'，定位到'+terms[id-1].name)+'">'+icon('circle-play',16)+name+'</a>'
  }
  const rowLine=(r,i,active=false)=>'<a class="conceptRow'+(cases?' caseRow':'')+(series.seen(url(r))?' clipSeen':'')+'" href="'+url(r)+'"'+(active?' aria-current="page"':'')+'>'+
    '<span class="conceptNum">'+(active?icon('play',16):series.seen(url(r))?'<span aria-label="已看完" role="img">'+icon('check',16)+'</span>':pad(i+1))+'</span><span><b>'+esc(r.film.title)+'</b><small>'+esc(cases?caption(r)+' · '+r.topic:names(r).join(' · '))+'</small></span><time>'+fmt(r.film.duration)+'</time></a>';
  function unit(code){
    if(!cases)return '';
    const near=rows.filter(r=>r.code===code);
    return near.length?'<div class="caseRelated"><h4>再问一步 · 无声字幕</h4>'+join(near,r=>href(url(r),r.film.title))+'</div>':''
  }
  function lesson(f){
    const group=byFilm(f.id);
    if(!group.length)return '';
    if(cases)return '<section class="card learnConcepts caseCard"><div class="boxhead"><h3>'+title+'</h3><span class="micro">'+group.length+' 段 · 无声字幕</span></div>'+
      '<div class="caseMini">'+join(group,(r,i)=>rowLine(r,i))+'</div>'+href(stageUrl(f.stage),'本阶段全部追问')+'</section>';
    return '<section class="card learnConcepts"><div class="boxhead"><h3>本集概念辨析</h3><span class="micro">'+group.length+' 段 · 无声字幕</span></div>'+
      '<div class="conceptMini">'+join(group,(r,i)=>rowLine(r,i))+'</div>'+href(stageUrl(f.stage),'本阶段全部短片')+'</section>'
  }
  function stageLink(n){
    const count=rows.filter(r=>r.film.stage===n).length;
    if(!count)return '';
    return '<a class="link" href="'+stageUrl(n)+'">'+icon('circle-play',16)+title+' '+count+' 段</a>'
  }
  function search(q,picks){
    for(const r of rows){
      const f=r.film,n=f.nodes[0],prefix=cases?'再问一步 · ':'辨析短片 · ';
      const exact=n.steps.find(s=>searchText(s.title)===q||searchText(s.cause)===q);
      if(exact&&site(r,exact)){
        picks.push([-1,f.id,prefix+exact.title,n.title,toTerm(r,site(r,exact)),exact.at]);
        continue
      }
      if(searchText(n.title).includes(q)||searchText(n.takeaway).includes(q)){
        picks.push([5,f.id,prefix+n.title,n.takeaway,url(r),0]);continue
      }
      const sub=f.subs.find(s=>searchText(s[2]).includes(q));
      if(sub){
        const step=n.steps.findLast(s=>s.at<=sub[0]);
        const point=site(r,step);
        picks.push([9,f.id,prefix+n.title,sub[2],point?toTerm(r,point):url(r),point?step.at:0])
      }else if(cases){
        const step=n.steps.find(s=>[s.title,s.cause,...(s.drawing?.slice(1)||[])].some(t=>searchText(t).includes(q)));
        const match=tags(r).find(t=>searchText(t).includes(q));
        if(step)picks.push([6,f.id,prefix+n.title,step.cause,toTerm(r,site(r,step)),step.at]);
        else if(match)picks.push([7,f.id,prefix+n.title,match,url(r),0])
      }
    }
  }
  const backStage=n=>'<nav class="line crumbs" aria-label="位置"><a href="#route">学习路线</a>'+icon('chevron-right',15)+
      '<a href="#stage/'+n+'">'+esc(stages[n-1].name)+'</a>'+icon('chevron-right',15)+'<a href="'+stageUrl(n)+'">'+title+'</a></nav>';
  function index(n){
    if(!pool.some(s=>s.id===n))n=0;
    const detail=cases?new Set(rows.map(r=>section(r.code))).size+' 节教材':terms.length+' 个术语';
    const intro=cases?'每段解决一个具体问题。看完后试答追问，展开参考答案核对。':'先想一想，再看小约怎样验证。';
    main.innerHTML='<div class="topicTitle"><p class="eyebrow">'+icon('circle-play',18)+'配套短片 · 无声字幕</p><h1>'+title+'</h1>'+
      '<p class="lead">'+rows.length+' 段 · '+detail+' · '+Math.round(duration/60)+' 分钟。'+intro+'选看不改变正课进度。</p></div>'+
      '<div class="line lensFilters"><label for="conceptStage">阶段</label><select id="conceptStage"><option value="0">全部阶段</option>'+
      join(pool,s=>'<option value="'+s.id+'"'+(s.id===n?' selected':'')+'>'+(s.id===11?'选修':pad(s.id))+'　'+esc(s.name)+'</option>')+'</select>'+
      '<input type="search" id="conceptQuery" autocomplete="off" maxlength="100" aria-label="查找短片" placeholder="'+(cases?'查问题、节号或页码，如第639页':'查问题、术语或算式，如 PV')+'">'+
      '<span class="micro" id="conceptCount" role="status"></span>'+ (cases?href('#concepts','查概念辨析'):href('#glossary','按教材查术语')+href('#cases','再问一步'))+'</div><div class="lensList" id="conceptList"></div>';
    const source=rows.map(r=>{
      const f=r.film,node=f.nodes[0],words=[node.title,node.takeaway,films[+f.id-1].title,'第'+f.id+'集',
        ...node.steps.flatMap(s=>[s.title,s.cause,s.label]),...tags(r),...f.subs.map(v=>v[2])];
      return [r,words.map(searchText)]
    });
    const refresh=()=>{
      const query=searchText($('#conceptQuery').value),m=Number($('#conceptStage').value),prior=new Map();
      let count=0;
      for(const [r,words]of source){
        if(m&&r.film.stage!==m||query&&!words.some(w=>w.includes(query)))continue;
        const key=r.film.id;
        if(!prior.has(key))prior.set(key,[]);
        prior.get(key).push(r);count++
      }
      $('#conceptCount').textContent=count+' 段';
      $('#conceptList').innerHTML=join([...prior],([id,group])=>{
        const f=films[Number(id)-1];
        return '<section class="card conceptUnit"><div class="boxhead"><h2><span class="num">'+id+'</span>'+esc(f.title)+'</h2>'+
          href('#film/'+id,'回到正课')+'</div>'+join(group,r=>rowLine(r,byFilm(id).indexOf(r)))+'</section>'
      })||'<div class="card pad"><p>没有匹配的短片。可换个关键词或切换到全部阶段。</p><button class="btn sm soft" id="conceptReset">显示全部</button></div>';
      const reset=$('#conceptReset');
      if(reset)reset.onclick=()=>{$('#conceptStage').value='0';$('#conceptQuery').value='';change();$('#conceptQuery').focus()}
    };
    function change(){
      const selected=Number($('#conceptStage').value);
      const dest=selected?stageUrl(selected):listing;
      if(dest!==location.hash)try{history.replaceState(null,'',dest)}catch{/* file: 可限制历史记录，保留本页筛选 */}
      refresh()
    }
    $('#conceptStage').onchange=change;$('#conceptQuery').oninput=refresh;
    refresh()
  }
  function watch(key,focus,auto=false){
    const r=units.get(key);
    if(!valid(key,focus))throw Error('没有找到这段'+title+'短片。');
    const f=r.film,n=f.nodes[0],mainFilm=films[+f.id-1],group=byFilm(f.id),adjacent=group.indexOf(r);
    const text=join(n.steps,(s,i)=>{
      const next=n.steps[i+1]?.at??n.recap,quote=f.subs.filter(q=>q[0]>=s.at&&q[0]<next).map(q=>q[2]).join('');
      const w=terms[s.term-1];
      const figure=cases&&s.drawing?'<button class="caseFigure" data-case-figure="'+i+'">'+icon('circle-play',15)+'查看完整图解</button>':'';
      return '<li class="conceptExplanation"><button data-lens-step="'+i+'"><span class="num">'+fmt(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
        '<p>'+esc(s.cause)+'</p><p>'+esc(quote)+'</p>'+figure+(w?'<div class="line">'+href('#term/'+w.id,'展开术语说明')+href('#film/'+f.id+'/'+w.t,'回看第 '+f.id+' 集 '+fmt(w.t))+'</div>':'')+'</li>'
    });
    const challenge=cases?'<section class="card pad caseQuestion"><h2>自己试一试</h2><p>'+esc(r.ask)+'</p><details><summary>核对参考答案</summary><p>'+esc(r.answer)+'</p></details></section>':'';
    const origin=cases?'<div class="line caseOrigin">'+href('#unit/'+r.code,caption(r)+' · '+r.topic)+href('#film/'+f.id+'/'+r.origin,'回看正课 '+fmt(r.origin))+'</div>':'';
    main.innerHTML=backStage(f.stage)+'<div class="filmTitle"><h1><span class="num">'+f.id+'</span>'+esc(f.title)+'</h1><p class="muted">无声字幕 · '+title+'</p></div>'+
      '<div class="studio lensView"><div class="view">'+viewer.view(f,title)+
      origin+challenge+'<section class="card clipPath" aria-label="本集学习顺序"></section><section class="card pad lensText"><h2>跟着小约一步步看</h2><ol>'+text+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></section></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+f.id+' 集 · '+esc(mainFilm.title)+'</h2>'+
      join(group,(item,i)=>rowLine(item,i,item.key===r.key))+'</section>'+
      '<div class="line lensMove">'+(adjacent?btn(url(group[adjacent-1]),'上一段','chevron-left','sm'):'')+
      (adjacent+1<group.length?btn(url(group[adjacent+1]),'下一段','chevron-right','sm soft'):'')+btn('#film/'+f.id,'回到正课','play','sm primary')+
      href(stageUrl(f.stage),'本阶段'+title)+href(listing,'全部'+title)+'</div></aside></div>';
    const complete=series.mount($('.clipPath'),url(r));
    const target=focus?n.steps.find(s=>site(r,s)===Number(focus)):null;
    return viewer.mount({r,art:cases?CaseArt:ConceptArt,complete,target,auto})
  }
  return {index,watch,term,stageLink,lesson,unit,search,valid,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteLens={init,sequence,player};
})();
