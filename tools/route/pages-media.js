/* 按页推演、分步精讲和章末解题的离线 MP4 适配器。页面、目录、分步讲解、章节与观看进度仍用课堂脚本。
   一集有多道题，播放条只控制当前题。跳转和拖动不写入看完记录。 */
(function(){
'use strict';
const input=__MOVIE_INDEX__,files=new Map();
for(const [file,items]of input.files)for(const [key,start,end]of items)files.set(key,{file,start,end});
function player(api){
  const {main,icon,esc,clock}=api,base=RouteLens.player(api);
  const $=s=>main.querySelector(s),all=s=>Array.from(main.querySelectorAll(s));
  const fps=24;
  let rate=1,fallback=false,dispose=null,halt=null;
  function mount(config){
    const {r,complete,auto,target}=config;
    const f=r.film,n=f.nodes[0],loc=files.get(r.key);
    if(!loc)return base.mount(config);
    const start=loc.start/fps,end=loc.end/fps,length=end-start;
    const frame=$('.lensScreen'),video=document.createElement('video'),controls=$('.lensControls');
    video.muted=true;video.playsInline=true;video.preload='auto';video.className='lensCanvas';
    video.setAttribute('aria-label',f.title+'。空格播放或暂停，左右键快退快进五秒。');
    video.setAttribute('tabindex','0');$('canvas').replaceWith(video);
    const startBtn=$('.lensStart'),range=controls.querySelector('input'),speed=controls.querySelector('select');
    const time=controls.querySelector('time'),expand=$('.lensExpand'),cap=$('.lensCap'),title=$('.lensCap b'),text=$('.lensCap span');
    const row=document.createElement('p');row.className='line pageMovieInfo';
    const file=document.createElement('a');file.className='link';
    file.href=loc.file+'#t='+start.toFixed(5)+','+end.toFixed(5);
    file.textContent=input.exercises||input.explain?'打开第 '+r.chapter+' 章 MP4':'打开第 '+f.id+' 集 MP4';
    row.append(file,document.createTextNode((input.explain?'本段在 ':'本题在 ')+clock(start)+' – '+clock(end)+'　·　画内字幕'));
    $('.lensStops').after(row);
    const stops=all('.lensStops button'),paragraphs=all('.conceptExplanation');
    const rail=$('.lensQueue'),active=rail?.querySelector('[aria-current]');
    if(active&&rail.scrollHeight>rail.clientHeight)rail.scrollTop+=active.getBoundingClientRect().top-rail.getBoundingClientRect().top-.4*rail.clientHeight;
    let still,raf=0,requested=false,finished=false,now=0,current=-2,pending=0,disposed=false;
    const draw=(t,force=false)=>{
      now=Math.max(0,Math.min(t,length));
      const i=now>=n.recap?n.steps.length:n.steps.findLastIndex(s=>s.at<=now+.0001);
      const compact=video.clientWidth>0&&video.clientWidth<670;
      if(cap.hidden===compact)cap.hidden=!compact;
      if(compact){
        const s=n.steps[i],recap=i===n.steps.length;
        const cue=f.subs.findLast(q=>q[0]<(n.steps[i+1]?.at??n.recap)&&q[0]<=now+5/fps+.0001);
        const heading=recap?'全景回看':s?s.title+' · '+s.cause:f.title;
        const content=recap?n.takeaway:cue?.[2]||f.question;
        if(title.textContent!==heading)title.textContent=heading;
        if(text.textContent!==content)text.textContent=content
      }
      if(i!==current||force){
        stops.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
        paragraphs.forEach((el,j)=>el.classList.toggle('current',i===j));current=i
      }
      range.value=String(now);
      const tLabel=clock(now+.001)+' / '+clock(length+.001);
      if(time.textContent!==tLabel){time.textContent=tLabel;range.setAttribute('aria-valuetext',tLabel)}
      const word=requested?'暂停':finished||now>=length-.001?'重播':now>.05?'继续':'播放';
      if(startBtn.textContent!==word)startBtn.textContent=word;
      startBtn.setAttribute('aria-pressed',String(requested))
    };
    const stop=()=>{
      requested=false;
      cancelAnimationFrame(raf);raf=0;video.pause();draw(now)
    };
    const update=()=>{
      if(disposed||pending!==null||video.seeking||!video.readyState||finished)return;
      if(!frame.isConnected){stop();return}
      const position=video.currentTime-start;
      if(requested&&(position>=length-1/fps||video.ended)){
        finished=true;stop();
        if(video.currentTime>=end)video.currentTime=Math.max(start,end-.12);
        draw(length);complete();return
      }
      draw(position)
    };
    function tick(){
      if(!requested||disposed)return;
      update();
      if(requested)raf=requestAnimationFrame(tick)
    }
    function align(){
      if(disposed||pending===null||video.readyState===0)return;
      const at=pending;
      try{
        video.currentTime=Math.max(start,Math.min(start+at,end-1/fps));
        video.playbackRate=rate;pending=null
      }catch{return}
      draw(at,true)
    }
    const play=()=>{
      if(disposed||requested||still?.isOpen())return;
      if(finished||now>=length-.06){finished=false;pending=0;draw(0)}
      requested=true;align();draw(now);
      video.play()?.catch(()=>{if(!disposed&&video.paused)stop()});
      cancelAnimationFrame(raf);tick()
    };
    const seek=(t,go=false)=>{
      if(still?.isOpen())return;
      stop();finished=false;pending=Math.min(length,Math.max(0,t));draw(pending,true);align();
      if(go)play()
    };
    const navigate=(i,figure=false)=>{
      const s=n.steps[i];
      seek(figure?(n.steps[i+1]?.at??n.recap)-.75:s?s.at+.34:length-.12);
      const pos=frame.getBoundingClientRect();
      if(!wide()&&(pos.top<0||pos.bottom>innerHeight))frame.scrollIntoView({block:'start'})
    };
    const toggle=()=>requested?stop():play();
    const wide=()=>document.fullscreenElement===frame||frame.classList.contains('inWindow');
    const resize=()=>draw(now,true);
    const screen=()=>{
      expand.innerHTML=icon(wide()?'minimize':'maximize',19);
      expand.setAttribute('aria-label',wide()?'退出全屏':'全屏播放');resize()
    };
    const local=on=>{frame.classList.toggle('inWindow',on);document.body.classList.toggle('lensCinema',on);screen()};
    const fullscreen=()=>{
      if(document.fullscreenElement===frame)document.exitFullscreen?.()?.catch(()=>{});
      else if(wide())local(false);
      else if(frame.requestFullscreen)frame.requestFullscreen()?.catch(()=>{if(frame.isConnected)local(true)});
      else local(true)
    };
    function key(e){
      if(still?.isOpen())return;
      if(e.key==='Escape'&&frame.classList.contains('inWindow')){local(false);e.preventDefault();return}
      if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||e.target.closest?.('input,select,button,a,textarea,summary,[contenteditable]'))return;
      switch(e.key.toLowerCase()){
        case ' ':case 'k':toggle();break;
        case 'arrowright':seek(now+5,requested&&now+5<length);break;
        case 'arrowleft':seek(now-5,requested);break;
        case 'f':fullscreen();break;
        case 'v':if(!still)return;still.open();break;
        default:return
      }
      e.preventDefault()
    }
    function hide(){if(document.hidden)stop()}
    function failed(){
      if(disposed||!frame.isConnected)return;
      dispose();dispose=null;halt=null;fallback=true;
      $('.lensStops').remove();
      frame.outerHTML=base.view(f,input.explain?'分步精讲':input.exercises?'章末解题':'按页推演');
      const msg=document.createElement('p');msg.className='micro';
      msg.textContent='没有读到当前 MP4，已切换到随包动画。可以检查解压后的文件，或展开文字讲解。';
      row.before(msg);
      base.mount({...config,auto:false});
      if(!$('.lensCanvas'))$(input.exercises?'.solveScript':'.studyScript').open=true
    }
    for(const b of all('[data-lens-step]'))b.onclick=()=>navigate(+b.dataset.lensStep);
    for(const b of all('[data-case-figure]'))b.onclick=()=>navigate(+b.dataset.caseFigure,true);
    startBtn.onclick=video.onclick=toggle;expand.onclick=fullscreen;
    range.oninput=()=>seek(+range.value);speed.value=String(rate);
    speed.onchange=()=>{rate=+speed.value||1;video.playbackRate=rate};
    // 读图用当前小题的局部时刻。只有 seek 才把它换算成整集的 MP4 时刻。
    still=window.RouteStill?.shortPlayer({film:f,screen:frame,art:config.art,icon,clock,
      pause:stop,seek,position:()=>now});
    const listeners=[];
    function on(el,name,fn){el.addEventListener(name,fn);listeners.push(()=>el.removeEventListener(name,fn))}
    on(video,'loadedmetadata',align);on(video,'canplay',align);
    on(video,'timeupdate',update);on(video,'seeked',update);on(video,'ended',update);
    on(video,'pause',()=>{if(requested&&video.paused&&!video.ended)stop()});
    on(video,'error',failed);on(document,'visibilitychange',hide);on(window,'resize',resize);
    on(document,'keydown',key);on(document,'fullscreenchange',screen);
    const observer=window.ResizeObserver?new ResizeObserver(resize):null;observer?.observe(video);
    dispose=()=>{
      disposed=true;still?.destroy();observer?.disconnect();listeners.forEach(unbind=>unbind());stop();
      video.removeAttribute('src');video.load();document.body.classList.remove('lensCinema');
      if(document.fullscreenElement===frame)document.exitFullscreen()?.catch(()=>{})
    };
    halt=stop;pending=target?target.at+.34:0;draw(pending,true);video.src=loc.file;video.load();align();
    if(auto&&!document.hidden)play();
    return n.title
  }
  return {view:base.view,mount,pause(){if(fallback)base.pause();else halt?.()},
    destroy(){dispose?.();dispose=null;halt=null;fallback=false;base.destroy()}}
}
window.RoutePageMovies={base:input.base,player};
})();
