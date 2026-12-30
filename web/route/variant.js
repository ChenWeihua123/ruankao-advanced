/* 一集一个条件变化。课堂与本地影片目录共用这一段控件和同一条动画时间线。 */
(function(){
'use strict';
const node=(name,cls='',text='')=>{
  const e=document.createElement(name);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  return e
};
const button=(text,cls='')=>{const e=node('button',cls,text);e.type='button';return e};
function attach(root,{q,pick,onPick,onBack,onPlay,icon,correction,retry=false}){
  const {film}=q,n=film.nodes[0],steps=n.steps,end=film.duration;
  const stops=steps.map(s=>s.at).concat(n.recap);
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fmt=v=>'00:'+String(Math.floor(Math.max(0,v))).padStart(2,'0');
  const section=node('section','variant'),title=node('h3','',q.question);
  const lead=node('p','varyLead','换个条件'),answers=node('div','varyOptions'),detail=node('div','varyDetail');
  const options=q.options.map((label,i)=>{
    const b=button('','varyOption');
    b.append(node('b','',String.fromCharCode(i+65)),node('span','',label));
    b.onclick=()=>{if(pick===null){onPick(i);pick=i;display(true)}};
    return b
  });
  answers.append(...options);section.append(lead,title,answers,detail);root.replaceChildren(section);
  let running=false,position=0,ref=0,painter=null,clock=0,active=-1,frame=-1;
  let play,range,timer,buttons,canvas,caption,still;
  const showButton=()=>{
    if(!play)return;
    play.textContent=running?'暂停':position>=end-.001?'重播动画':position>0?'继续播放':'播放动画';
    play.setAttribute('aria-pressed',String(running));
  };
  function stop(){
    if(!running&&!ref)return;
    running=false;
    if(ref)cancelAnimationFrame(ref);
    ref=0;showButton()
  }
  function paint(force=false){
    if(!painter)return;
    const at=Math.floor(position*24);
    if(!force&&at===frame)return;
    frame=at;
    // 变式以本段全景收束，无下一节。最后几秒保持全景，省去换页遮罩。
    const compact=canvas.clientWidth>0&&canvas.clientWidth<590;
    painter.draw(film,position,{paused:!running||position>=n.recap,reduced:reduce,captions:!compact});
    if(caption.hidden===compact)caption.hidden=!compact;
    if(compact){
      const stepIndex=steps.findLastIndex(step=>step.at<=position);
      const content=position>=n.recap?n.takeaway:film.subs[Math.max(stepIndex,0)][2];
      if(caption.textContent!==content)caption.textContent=content
    }
    range.value=String(position);
    const formatted=fmt(position)+' / '+fmt(end);
    if(timer.textContent!==formatted){
      timer.textContent=formatted;range.setAttribute('aria-valuetext',formatted)
    }
    const focus=stops.findLastIndex(t=>t<=position);
    if(focus!==active){
      active=focus;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===focus)));
    }
  }
  function animate(){
    if(!running||!root.isConnected){stop();return}
    position=Math.min(end,Math.max(0,(performance.now()-clock)/1000));
    paint();
    if(position>=end){stop();return}
    ref=requestAnimationFrame(animate)
  }
  function start(alreadyPaused=false){
    if(!painter||running||still?.isOpen())return;
    if(!alreadyPaused)onPlay();
    if(position>=end-.001)position=0;
    running=true;showButton();clock=performance.now()-position*1000;animate()
  }
  function seek(t){
    if(still?.isOpen())return;
    stop();position=t;paint(true);showButton()
  }
  function display(newAnswer=false){
    still?.destroy();still=null;stop();painter=null;position=0;frame=-1;active=-1;detail.replaceChildren();
    const done=Number.isInteger(pick),correct=pick===q.answer;
    for(const [i,b]of options.entries()){
      b.disabled=done;
      b.classList.toggle('isAnswer',done&&i===q.answer);
      b.classList.toggle('isMistake',done&&i===pick&&!correct);
      b.setAttribute('aria-pressed',String(done&&i===pick));
      b.querySelector('b').textContent=String.fromCharCode(i+65)+(done&&i===q.answer?' ✓':done&&i===pick?' ×':'')
    }
    detail.hidden=!done;
    if(!done)return;
    const msg=node('p','varyOutcome'+(correct?' isOK':''),(correct?'答对了。':'再看看变化的条件。正确选项是 '+String.fromCharCode(65+q.answer)+'。')+q.why);
    msg.tabIndex=-1;msg.setAttribute('role','status');detail.append(msg);
    if(!correct&&correction)msg.insertAdjacentHTML('afterend',correction(pick));
    const screen=node('div','varyPlayer');
    detail.append(screen);
    if(typeof window.TicketMovie?.painter==='function'&&typeof window.Path2D==='function'){
      canvas=node('canvas','varyCanvas');
      canvas.width=1280;canvas.height=720;canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',n.title+'。字幕动画，逐步解释见下方文字。');
      let ctx;try{ctx=canvas.getContext('2d',{alpha:false})}catch{}
      if(ctx)painter=TicketMovie.painter(ctx,window.Path2D)
    }
    if(painter){
      play=button('播放动画','varyPlay');
      range=node('input');range.type='range';range.min='0';range.max=String(end);range.step='0.05';
      range.setAttribute('aria-label','变式动画播放进度');
      range.oninput=()=>seek(Number(range.value));
      timer=node('time');
      play.onclick=()=>running?stop():start();
      const controls=node('div','varyControls');
      controls.append(play,range,timer);
      const nav=node('div','varySteps');
      buttons=steps.map((step,i)=>{
        const b=button((i+1)+'　'+step.title);
        b.onclick=()=>seek((step.at+stops[i+1])*.5);return b
      });
      const summary=button('看全景');summary.onclick=()=>seek(end-.08);
      buttons.push(summary);nav.append(...buttons);
      caption=node('div','varyCaption');caption.hidden=true;
      screen.append(node('p','varyRead','字幕动画 · 可暂停或点选步骤'),canvas,caption,controls,nav);
      paint(true);showButton();
    }
    // 交卷前不生成步骤、字幕或停读图，以免提前泄露解法。
    if(window.TicketMovie?.painter&&icon){
      still=window.RouteStill?.shortPlayer({film,screen,clock:fmt,icon,
        pause:()=>{stop();onPlay()},seek:t=>{seek(t);start(true)},position:()=>position,readOnly:!painter});
      screen.onkeydown=e=>{
        if(still&&!e.defaultPrevented&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='v'){
          e.preventDefault();still.open()
        }
      }
    }
    const note=node('details','varyText'),list=node('ol');
    note.append(node('summary','','逐步看解释'),list);
    steps.forEach((s,i)=>{
      const row=node('li');
      row.append(node('b','',s.title),node('p','',s.cause+'。'+film.subs[i][2]));list.append(row)
    });
    note.open=!painter||reduce;
    const actions=node('div','varyLinks'),back=button('回看原讲解'),again=button('再试一次');
    back.onclick=()=>{stop();onBack()};
    again.dataset.retryVariant='';
    again.onclick=()=>{pick=null;display();options[0].focus()};
    actions.append(back,again);
    detail.append(note,actions);
    if(newAnswer){
      onPlay();
      msg.focus({preventScroll:true});
      if(!reduce&&painter){
        if(screen.getBoundingClientRect().top>window.innerHeight*.6)msg.scrollIntoView({block:'start'});
        start(true)
      }
    }
  }
  const onResize=()=>{if(painter&&!running)paint(true)};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(onResize):null;
  observer?.observe(root);
  window.addEventListener('resize',onResize);
  // 重答时暂时隐去答案，提交新答案才替换原有记录。
  const onHidden=()=>{if(document.hidden)stop()};
  document.addEventListener('visibilitychange',onHidden);
  if(retry||!Number.isInteger(pick)||!q.options[pick])pick=null;
  display();
  return {pause:stop,destroy(){still?.destroy();stop();observer?.disconnect();window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onHidden);painter=null;root.replaceChildren()}}
}
window.RouteVariant={attach};
})();
