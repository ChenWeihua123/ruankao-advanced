/* 订正短片只在答错后按实际错项打开。播放、关闭、跳转与再次提交互不代办。 */
(function(){
'use strict';
function init({dialog,esc,join,clock,icon,before,retry,related}){
  const movie=RouteLens.player({main:dialog,esc,join,clock,icon});
  let active=null;
  function lookup(key,q,pick){
    const row=window.RouteMistakes?.[key];
    if(!row||!q||!Number.isInteger(pick)||pick===q.answer||q.question!==row.question||row.answer!==q.answer||
       q.key!==row.code||q.options.length!==row.options.length||q.options.some((s,i)=>s!==row.options[i]))return null;
    return row.hints[pick]||null
  }
  function entry(key,q,pick){
    const r=lookup(key,q,pick);if(!r)return '';
    const issue=r.film.nodes[0].steps[0].title.replace(/^误区 · /,'');
    return '<div class="fixNote"><div><b>为什么 '+('ABC'[pick])+' 不合适</b><p>'+esc(r.text)+'</p></div>'+
      '<button type="button" class="fixWatch" data-fix="'+esc(key)+'" data-pick="'+pick+'" aria-haspopup="dialog" aria-controls="'+esc(dialog.id)+'" aria-label="看错题补讲，'+esc(issue)+'">'+
      icon('circle-play',19)+'<span>看错题补讲</span><time>'+clock(Math.ceil(r.film.duration))+'</time></button></div>'
  }
  function close(restore=true){
    if(!active)return;
    const back=active.button;active=null;
    movie.destroy();
    if(dialog.open&&typeof dialog.close==='function')dialog.close();
    dialog.removeAttribute('open');dialog.replaceChildren();
    document.body.classList.remove('fixReading');
    if(restore&&back.isConnected)back.focus({preventScroll:true})
  }
  function show(button,q,pick){
    const key=button?.dataset.fix,r=lookup(key,q,pick);
    if(!r||active||+button.dataset.pick!==pick||document.querySelector('dialog[open]'))return;
    before?.();
    const row=window.RouteMistakes[key],f=r.film,n=f.nodes[0],link=related?.(row.related);
    const sections=join(n.steps,(s,i)=>{
      const end=n.steps[i+1]?.at??n.recap;
      const text=f.subs.filter(([a])=>a>=s.at&&a<end).map(v=>v[2]).join('');
      const extra=i===0?'上次选择 '+('ABC'[pick])+'　'+q.options[pick]:s.cause;
      return '<div class="conceptExplanation"><button type="button" data-lens-step="'+i+'"><span class="num">'+(i+1)+'</span><b>'+esc(s.title)+'</b></button>'+
        '<p>'+esc(extra)+'</p><p>'+esc(text)+'</p>'+
        (i===1?'<button type="button" class="caseFigure" data-case-figure="1">'+icon('search',16)+'停在推演图</button>':'')+'</div>'
    });
    dialog.innerHTML='<div class="fixHead"><div><small>第 '+f.id+' 集 · 错题补讲 · 无声字幕</small><h2 id="fixTitle">'+esc(f.title)+'</h2></div>'+
      '<button type="button" class="fixExit" aria-label="关闭补讲" title="关闭补讲">'+icon('x',20)+'</button></div>'+
      '<div class="fixStage">'+movie.view(f,'错题补讲')+
      '<details class="fixRead"><summary>回看题目和推演步骤 '+icon('chevron-down',16)+'</summary><p class="fixQuestion">'+esc(q.question)+'</p>'+sections+
      '<div class="conceptExplanation"><button type="button" data-lens-step="3">'+icon('circle-check',17)+'<b>看全景</b></button><p>'+esc(n.takeaway)+'</p></div></details>'+
      (link?'<a class="fixFurther" href="'+esc(link.href)+'">'+icon('circle-play',17)+'<span>同集延伸 · '+esc(link.title)+'</span>'+icon('chevron-right',15)+'</a>':'')+'</div>'+
      '<div class="fixFoot"><small role="status">提交新答案后才更新记录</small><button type="button" class="btn primary fixRetry">'+icon('rotate-ccw',16)+'回原题再答</button></div>';
    active={button,key};
    document.body.classList.add('fixReading');
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    dialog.scrollTop=0;
    dialog.querySelector('.fixExit').onclick=()=>close();
    dialog.querySelector('.fixRetry').onclick=()=>{close(false);retry(key)};
    const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    movie.mount({r,art:window.RepairArt,auto:!reduced&&!document.hidden,complete:()=>{
      if(active?.button===button)dialog.querySelector('.fixFoot small').textContent='看完了，可以回原题再试一次'
    }});
    const canvas=dialog.querySelector('canvas');
    if(!canvas||reduced)dialog.querySelector('details').open=true;
    (canvas||dialog.querySelector('.fixExit')).focus({preventScroll:true})
  }
  dialog.addEventListener('click',ev=>{
    if(ev.target===dialog){
      const {left,right,top,bottom}=dialog.getBoundingClientRect();
      if(ev.clientX<left||ev.clientX>right||ev.clientY<top||ev.clientY>bottom)close()
    }else if(ev.target.closest('a[href]')&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey)close(false)
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('close',()=>{if(!dialog.open)close()});
  document.addEventListener('keydown',e=>{
    if(!active||e.defaultPrevented)return;
    if(e.key==='Escape'&&!dialog.querySelector('.inWindow')&&!document.fullscreenElement){
      e.preventDefault();close()
    }else if(e.key==='Tab'&&typeof dialog.showModal!=='function'){
      const items=[...dialog.querySelectorAll('button:not(:disabled),canvas,input,select,summary,a[href]')].filter(el=>!el.closest('[hidden],details:not([open]) div'));
      const first=items[0],last=items.at(-1);
      if(e.shiftKey&&e.target===first||!e.shiftKey&&e.target===last){e.preventDefault();(e.shiftKey?last:first).focus()}
    }
  });
  return {entry,show,close,isOpen:()=>!!active}
}
window.RouteRemedy={init}
})();
