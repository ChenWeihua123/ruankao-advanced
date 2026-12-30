/* 随堂题与讲义共用题目和答案。暂停点取在附加图表也讲完之后。 */
(function(){
'use strict';
function plan(film,notes){
  const tests=new Map(notes.filter(u=>u.test).map(u=>[u.code,u.test]));
  const points=[];
  for(const [i,node] of film.nodes.entries()){
    const q=tests.get(node.code);
    if(!q)continue;
    const end=film.nodes[i+1]?.at??film.summary.at;
    const at=Math.round((end-.7)*1000)/1000;
    points.push({key:'u/'+node.code,node,q,at,number:points.length+1})
  }
  return points
}
function build({film,notes,enabled,setEnabled,answer,pick,choices,esc,icon,join,clock}){
  const points=plan(film,notes);
  if(!points.length)return null;
  const skipped=new Set();
  const button=(k,t,cls='btn sm')=>'<button type="button" data-during="'+k+'" class="'+cls+'">'+t+'</button>';
  const dialog=document.createElement('dialog');
  dialog.className='duringQuiz';
  dialog.setAttribute('aria-labelledby','duringQuestion');
  const strip=document.createElement('div');
  strip.className='duringBar';
  strip.innerHTML='<label><input type="checkbox" role="switch" name="pauseQuiz" aria-describedby="duringHint"><span aria-hidden="true"></span>边看边练</label>'+
    '<small id="duringHint">每节讲完暂停答题，可以跳过</small><small class="duringCount" aria-live="polite"></small>';
  const toggle=strip.querySelector('input'),count=strip.querySelector('.duringCount');
  const clip=RouteLens.player({main:dialog,esc,join,clock,icon});
  let video,controls,active=null,showing=null;
  const find=s=>dialog.querySelector(s);
  const focus=s=>find(s)?.focus({preventScroll:true});
  function refresh(){
    const n=points.filter(p=>answer(p.key)?.correct).length;
    count.textContent='本集答对 '+n+' / '+points.length+' 题';
    toggle.checked=enabled();
    strip.querySelector('#duringHint').textContent=n===points.length?'本集随堂题已全部答对':toggle.checked?'只停在还没答对的题，可跳过':'每节讲完暂停答题，可以跳过'
  }
  toggle.onchange=()=>{setEnabled(toggle.checked);refresh()};
  function mount(screen,player){
    video=screen;controls=player;video.append(dialog);video.parentElement.append(strip);refresh()
  }
  function cross(from,to){
    if(!toggle.checked||active||to<=from)return;
    return points.find(p=>from<p.at&&p.at<=to&&!skipped.has(p.key)&&!answer(p.key)?.correct)
  }
  function close(restore=false){
    if(!active)return;
    active=showing=null;
    clip.destroy();
    if(dialog.open)dialog.close?.();
    dialog.removeAttribute('open');dialog.replaceChildren();
    dialog.classList.remove('duringWatching');
    if(restore)video.focus({preventScroll:true})
  }
  function hintFor(pick){
    const {key,q}=active;
    const row=window.RouteMistakes?.[key];
    if(row&&row.code===q.key&&row.question===q.question&&row.answer===q.answer&&q.options[pick]===row.options[pick])return row.hints[pick]
  }
  function head(title){
    return '<div class="duringHead"><div>'+icon('circle-help',18)+'边看边练 · '+active.number+' / '+points.length+
      '<span>　'+esc(active.node.title)+'</span></div><button type="button" data-during="close" aria-label="收起并保持暂停" title="收起并保持暂停">'+icon('x',21)+'</button></div>'+
      '<h2 id="duringQuestion" tabindex="-1">'+esc(title)+'</h2>'
  }
  function paint(a){
    clip.destroy();
    showing=a||null;
    const q=active.q,fix=a&&!a.correct&&hintFor(a.pick);
    const feedback=a?'<div tabindex="-1" class="explain '+(a.correct?'right':'miss')+'"><b>'+(a.correct?'答对了':'正确答案是 '+String.fromCharCode(65+q.answer))+'</b><p>'+esc(q.why)+'</p>'+
      (fix?'<div class="duringFix"><span>'+esc(fix.text)+'</span>'+button('watch',icon('circle-play',17)+'看错题补讲 · '+clock(Math.ceil(fix.film.duration)))+'</div>':'')+'</div>':'';
    dialog.classList.remove('duringWatching');
    dialog.innerHTML=head(q.question)+'<div class="quiz">'+choices(q,a,'data-during-pick')+'</div>'+feedback+
      '<div class="duringActions">'+button('rewind',icon('rotate-ccw',16)+'回看本节')+
      (a?button('redo','再答一次'):'')+button('next',(a?'继续播放':'稍后再做，继续播放')+icon('play',15),'btn sm primary')+'</div>';
    dialog.scrollTop=0;
    if(dialog.hasAttribute('open')){
      if(a)find('.explain').focus();
      else focus('#duringQuestion')
    }
  }
  function watch(){
    const r=showing&&!showing.correct&&hintFor(showing.pick);
    if(!r)return;
    const n=r.film.nodes[0];
    const steps=join(n.steps,(s,i)=>{
      const next=n.steps[i+1]?.at??n.recap;
      const line=r.film.subs.filter(x=>x[0]>=s.at&&x[0]<next).map(x=>x[2]).join('');
      return '<li><b>'+esc(s.title)+'</b><p>'+esc(line)+'</p></li>'
    });
    const auto=!document.hidden&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    dialog.classList.add('duringWatching');
    dialog.innerHTML=head('错题补讲 · '+r.film.title)+clip.view(r.film,'错题补讲')+
      '<details class="duringSteps"><summary>看图文步骤</summary><ol>'+steps+'<li>'+esc(n.takeaway)+'</li></ol></details>'+
      '<div class="duringActions">'+button('back','返回解析')+button('redo','再答一次','btn sm primary')+'</div>';
    dialog.scrollTop=0;
    clip.mount({r,art:window.RepairArt,auto,complete:()=>{focus('[data-during="redo"]')}});
    if(!find('canvas')||!auto)find('details').open=true;
    focus(find('canvas')?'canvas':'#duringQuestion')
  }
  function show(point){
    active=point;skipped.add(point.key);paint(null);
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    focus('#duringQuestion')
  }
  function action(e){
    const target=e.target.closest('button');
    if(!target||!active||!dialog.contains(target))return;
    const {during:k,duringPick:i}=target.dataset;
    if(k||i!==undefined)e.stopPropagation();
    if(i!==undefined&&!showing){
      const a=pick(active.key,+i);
      if(a)paint(a)
    }
    if(k==='close')close(true);
    if(k==='redo')paint(null);
    if(k==='watch')watch();
    if(k==='back')paint(showing);
    if(k==='next'){close(true);controls.play()}
    if(k==='rewind'){
      const {key,node}=active;
      skipped.delete(key);close(true);controls.seek(node.at,true)
    }
  }
  dialog.addEventListener('click',action);
  dialog.addEventListener('close',()=>{if(!dialog.hasAttribute('open'))close(true)});
  dialog.addEventListener('cancel',e=>{e.preventDefault();close(true)});
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!find('.inWindow')&&!document.fullscreenElement?.matches('.lensScreen')){
      e.preventDefault();e.stopPropagation();close(true)
    }
    if(e.key==='Tab'&&typeof dialog.showModal!=='function'){
      const items=[...dialog.querySelectorAll('button:not(:disabled),input,select,canvas,summary')].filter(el=>!el.closest('[hidden]'));
      const a=items[0],b=items.at(-1);
      if(e.shiftKey&&(e.target===a||!items.includes(e.target))||!e.shiftKey&&e.target===b){
        e.preventDefault();(e.shiftKey?b:a)?.focus()
      }
    }
  });
  return {mount,cross,show,close,refresh,isOpen:()=>!!active}
}
window.RouteInFilm={plan,build}
})();
