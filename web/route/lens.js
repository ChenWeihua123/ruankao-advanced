/* 短片可以独立查找、逐步看和跳回讲解。这里不写入正课的播放进度。 */
(function(){
'use strict';
function init({rows,terms,main,icon,btn,esc,join,href,clock,pad,stages,films,searchText}){
  const buckets=Array.from({length:films.length},()=>[]),lookup=new Map(),units=new Map();
  const $=(s,b=main)=>b.querySelector(s);
  const fmt=s=>clock(Math.max(0,Math.floor(s+.001)));
  const all=(s,b=main)=>Array.from(b.querySelectorAll(s));
  const byFilm=id=>buckets[Number(id)-1]||[];
  const url=r=>'#concept/'+r.key;
  const stageUrl=n=>'#concepts/'+n;
  const toTerm=(r,id)=>url(r)+'/'+id;
  const names=r=>r.film.nodes[0].steps.map(s=>s.title);
  const duration=rows.reduce((sum,r)=>sum+r.film.duration,0);
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let stop=null,dispose=null,rate=1;
  for(const r of rows){
    byFilm(r.film.id).push(r);units.set(r.key,r);
    for(const id of r.refs)lookup.set(id,r)
  }
  function term(id,brief=false){
    const r=lookup.get(id);
    if(!r)return '';
    const name=brief?'看短片':'看辨析短片';
    return '<a class="link conceptTerm" href="'+toTerm(r,id)+'" aria-label="'+esc(name+'，'+r.film.title+'，定位到'+terms[id-1].name)+'">'+icon('circle-play',16)+name+'</a>'
  }
  const rowLine=(r,i,active=false)=>'<a class="conceptRow" href="'+url(r)+'"'+(active?' aria-current="page"':'')+'>'+
    '<span class="conceptNum">'+(active?icon('play',16):pad(i+1))+'</span><span><b>'+esc(r.film.title)+'</b><small>'+esc(names(r).join(' · '))+'</small></span><time>'+fmt(r.film.duration)+'</time></a>';
  function lesson(f){
    const group=byFilm(f.id);
    return '<section class="card learnConcepts"><div class="boxhead"><h3>本集概念辨析</h3><span class="micro">'+group.length+' 段 · 无声字幕</span></div>'+
      '<div class="conceptMini">'+join(group,(r,i)=>rowLine(r,i))+'</div>'+href(stageUrl(f.stage),'本阶段全部短片')+'</section>'
  }
  function stageLink(n){
    const count=rows.filter(r=>r.film.stage===n).length;
    return '<a class="link" href="'+stageUrl(n)+'">'+icon('circle-play',16)+'概念辨析 '+count+' 段</a>'
  }
  function search(q,picks){
    for(const r of rows){
      const f=r.film,n=f.nodes[0];
      const exact=n.steps.find(s=>searchText(s.title)===q||searchText(s.cause)===q);
      if(exact&&exact.term){
        picks.push([-1,f.id,'辨析短片 · '+exact.title,n.title,toTerm(r,exact.term),exact.at]);
        continue
      }
      if(searchText(n.title).includes(q)||searchText(n.takeaway).includes(q)){
        picks.push([5,f.id,'辨析短片 · '+n.title,n.takeaway,url(r),0]);continue
      }
      const sub=f.subs.find(s=>searchText(s[2]).includes(q));
      if(sub){
        const step=n.steps.findLast(s=>s.at<=sub[0]);
        picks.push([9,f.id,'辨析短片 · '+n.title,sub[2],step.term?toTerm(r,step.term):url(r),step.term?step.at:0])
      }
    }
  }
  const backStage=n=>'<nav class="line crumbs" aria-label="位置"><a href="#route">学习路线</a>'+icon('chevron-right',15)+
      '<a href="#stage/'+n+'">'+esc(stages[n-1].name)+'</a>'+icon('chevron-right',15)+'<a href="'+stageUrl(n)+'">概念辨析</a></nav>';
  function index(n){
    if(!Number.isInteger(n)||!stages[n-1])n=0;
    main.innerHTML='<div class="topicTitle"><p class="eyebrow">'+icon('circle-play',18)+'配套短片 · 无声字幕</p><h1>概念辨析</h1>'+
      '<p class="lead">'+rows.length+' 段 · '+terms.length+' 个术语 · '+Math.round(duration/60)+' 分钟。先想一想，再看小约怎样验证。可以按需选看，进度按正课记录。</p></div>'+
      '<div class="line lensFilters"><label for="conceptStage">阶段</label><select id="conceptStage"><option value="0">全部阶段</option>'+
      join(stages,s=>'<option value="'+s.id+'"'+(s.id===n?' selected':'')+'>'+(s.id===11?'选修':pad(s.id))+'　'+esc(s.name)+'</option>')+'</select>'+
      '<input type="search" id="conceptQuery" autocomplete="off" maxlength="100" aria-label="查找问题或术语" placeholder="查问题、术语或算式，如 PV">'+
      '<span class="micro" id="conceptCount" role="status"></span>'+href('#glossary','按教材查术语')+'</div><div class="lensList" id="conceptList"></div>';
    const source=rows.map(r=>{
      const f=r.film,node=f.nodes[0],words=[node.title,node.takeaway,films[+f.id-1].title,'第'+f.id+'集',
        ...node.steps.flatMap(s=>[s.title,s.cause,s.label]),...r.refs.map(i=>terms[i-1].also),...f.subs.map(v=>v[2])];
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
      const dest=selected?stageUrl(selected):'#concepts';
      if(dest!==location.hash)try{history.replaceState(null,'',dest)}catch{/* file: 可限制历史记录，保留本页筛选 */}
      refresh()
    }
    $('#conceptStage').onchange=change;$('#conceptQuery').oninput=refresh;
    refresh()
  }
  function watch(key,focus){
    const r=units.get(key);
    if(!r||focus!=null&&(!/^[1-9]\d*$/.test(focus)||!r.refs.includes(+focus)))throw Error('没有找到这段辨析短片。');
    const f=r.film,n=f.nodes[0],mainFilm=films[+f.id-1],group=byFilm(f.id),adjacent=group.indexOf(r);
    const text=join(n.steps,(s,i)=>{
      const next=n.steps[i+1]?.at??n.recap,quote=f.subs.filter(q=>q[0]>=s.at&&q[0]<next).map(q=>q[2]).join('');
      const w=terms[s.term-1];
      return '<li class="conceptExplanation"><button data-lens-step="'+i+'"><span class="num">'+fmt(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
        '<p>'+esc(s.cause)+'</p><p>'+esc(quote)+'</p>'+(w?'<div class="line">'+href('#term/'+w.id,'展开术语说明')+href('#film/'+f.id+'/'+w.t,'回看第 '+f.id+' 集 '+fmt(w.t))+'</div>':'')+'</li>'
    });
    main.innerHTML=backStage(f.stage)+'<div class="filmTitle"><h1><span class="num">'+f.id+'</span>'+esc(f.title)+'</h1><p class="muted">无声字幕 · 配套短片</p></div>'+
      '<div class="studio lensView"><div class="view"><section class="lensScreen" aria-label="概念辨析动画播放器">'+
      '<canvas class="lensCanvas" width="1280" height="720" role="img" tabindex="0" aria-label="'+esc(n.title)+'。按空格播放或暂停，左右键快退快进五秒。步骤文字见下方。"></canvas>'+
      '<div class="lensCap" hidden><b></b><span></span></div>'+
      '<div class="lensControls"><button class="lensStart btn sm primary">播放</button><input type="range" min="0" max="'+f.duration+'" value="0" step="0.01" aria-label="短片播放进度">'+
      '<time></time><select aria-label="短片播放速度">'+join([.75,1,1.25,1.5,2],k=>'<option value="'+k+'"'+(k===rate?' selected':'')+'>'+k+'×</option>')+'</select>'+
      '<button class="lensExpand" aria-label="全屏播放">'+icon('maximize',19)+'</button></div></section>'+
      '<nav class="line lensStops" aria-label="片段定位">'+join(n.steps,(s,i)=>'<button class="btn sm" data-lens-step="'+i+'">'+esc(s.title)+'</button>')+
      '<button class="btn sm" data-lens-step="'+n.steps.length+'">看全景</button></nav>'+
      '<section class="card pad lensText"><h2>跟着小约一步步看</h2><ol>'+text+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></section></div>'+
      '<aside><section class="card lensQueue"><h2>第 '+f.id+' 集 · '+esc(mainFilm.title)+'</h2>'+
      join(group,(item,i)=>rowLine(item,i,item.key===r.key))+'</section>'+
      '<div class="line lensMove">'+(adjacent?btn(url(group[adjacent-1]),'上一段','chevron-left','sm'):'')+
      (adjacent+1<group.length?btn(url(group[adjacent+1]),'下一段','chevron-right','sm soft'):'')+btn('#film/'+f.id,'回到正课','play','sm primary')+
      href(stageUrl(f.stage),'本阶段短片')+href('#concepts','全部短片')+'</div></aside></div>';
    const rail=$('.lensQueue'),item=$('[aria-current]',rail);
    if(rail.scrollHeight>rail.clientHeight)rail.scrollTop+=item.getBoundingClientRect().top-rail.getBoundingClientRect().top-.4*rail.clientHeight;
    const box=$('.lensScreen'),canvas=$('canvas',box),ctx=canvas.getContext('2d',{alpha:false});
    const painter=ctx&&typeof window.Path2D==='function'?TicketMovie.painter(ctx,window.Path2D,false,ConceptArt):null;
    const controls=$('.lensControls'),start=$('.lensStart'),range=$('input',controls),label=$('time',controls),speed=$('select',controls);
    const cap=$('.lensCap'),capHead=$('b',cap),capLine=$('span',cap),expand=$('.lensExpand');
    const nav=all('.lensStops button'),paragraphs=all('.conceptExplanation');
    const end=f.duration;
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
        const line=recap?n.takeaway:s&&cue?cue[2]:f.question;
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
      if(now>=end){pause();return}
      raf=requestAnimationFrame(tick)
    }
    function play(){
      if(!painter||playing)return;
      if(now>=end-.001)now=0;
      playing=true;stamp=performance.now();state();paint(true);tick()
    }
    function seek(t,go=false){
      pause();now=Math.min(end,Math.max(0,t));paint(true);state();
      if(go)play()
    }
    function navigate(i){
      if(!painter)return;
      const s=n.steps[i];
      seek(s?s.at+.34:end-.12);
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
      if(e.key==='Escape'&&box.classList.contains('inWindow')&&!document.querySelector('dialog[open]')){local(false);e.preventDefault();return}
      if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented||e.target.closest?.('button,input,select,textarea,summary,a,[contenteditable]')||document.querySelector('dialog[open]'))return;
      switch(e.key.toLowerCase()){
        case ' ':case 'k':toggle();break;
        case 'arrowleft':seek(now-5,playing);break;
        case 'arrowright':seek(now+5,playing);break;
        case 'f':fullscreen();break;
        default:return
      }
      e.preventDefault()
    }
    if(!painter){
      box.replaceChildren();box.className='card pad';box.textContent='当前设备无法绘制动画。下方可以阅读全部步骤和讲解。';
      $('.lensStops').hidden=true;
      all('.conceptExplanation button').forEach(el=>el.disabled=true);
      return n.title
    }
    for(const el of all('[data-lens-step]'))el.onclick=()=>navigate(+el.dataset.lensStep);
    canvas.onclick=toggle;start.onclick=toggle;
    range.oninput=()=>seek(+range.value);
    expand.onclick=fullscreen;speed.onchange=()=>{rate=+speed.value||1};
    window.addEventListener('resize',resize);document.addEventListener('visibilitychange',hide);
    document.addEventListener('keydown',keydown);document.addEventListener('fullscreenchange',wideView);
    const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(canvas);
    stop=pause;
    dispose=()=>{
      pause();ro?.disconnect();window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',hide);document.removeEventListener('keydown',keydown);
      document.removeEventListener('fullscreenchange',wideView);document.body.classList.remove('lensCinema');
      if(document.fullscreenElement===box)document.exitFullscreen()?.catch(()=>{})
    };
    const target=focus?n.steps.find(s=>s.term===Number(focus)):null;
    seek(target?target.at+.34:0);
    return n.title
  }
  return {index,watch,term,stageLink,lesson,search,pause:()=>stop?.(),destroy(){dispose?.();dispose=null;stop=null}}
}
window.RouteLens={init};
})();
