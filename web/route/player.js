/* 浏览器以录音为时钟绘制与 MP4 一致的帧。没有本地录音时仍然保留字幕、演示和进度。 */
(function(){
'use strict';
const clock=t=>[Math.floor(Math.max(t,0)/60),Math.floor(Math.max(t,0)%60)].map(n=>String(n).padStart(2,'0')).join(':');
const $=(s,outer)=>outer.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function build({film,box,prefs,icon,onTick,onFinish,onPref,onMarker,initial=0,auto=false,inFilm=null}){
  const id=film.id,welcome=id==='00';
  const btn=(k,g,t,size=20)=>'<button type="button" data-v="'+k+'" class="control" title="'+t+'" aria-label="'+t+'">'+icon(g,size)+'</button>';
  const d=film.duration;
  const speeds=[.65,.75,1,1.25,1.5,1.75,2];
  const track=film.nodes.map(n=>'<i style="left:'+(100*n.at/d)+'%"></i>').join('');
  box.innerHTML='<div class="screen" tabindex="0" aria-label="动画播放器，空格播放或暂停，左右方向键快退快进五秒，V 键暂停看图">'+
    '<div class="canvasbox"><canvas width="1280" height="720" role="img" aria-label="小约的项目课 · '+safe(film.title)+'"></canvas>'+
    '<button type="button" class="tap" aria-label="播放"><span class="big-play">'+icon('play',36)+'</span></button>'+
    '<div class="endPanel" hidden><b>'+(welcome?'准备好接手项目了吗？':'本集看完了')+'</b><div><button class="btn" data-v="again">'+icon('rotate-ccw',17)+'重播</button><button class="btn primary" data-v="test">'+icon(welcome?'play':'circle-help',17)+(welcome?'进入第 01 集':'做本集练习')+'</button></div></div>'+
    '<div class="speedBubble" hidden></div></div>'+
    '<div class="currentCaption" aria-live="off" hidden></div>'+
    '<div class="controls"><div class="scrubber"><div class="marks">'+track+'</div><input type="range" name="position" min="0" max="'+d+'" step="0.01" value="0" aria-label="播放进度"></div>'+
    '<div class="bar">'+btn('toggle','play','播放',23)+btn('back','rotate-ccw','后退 5 秒')+btn('ahead','rotate-cw','前进 5 秒')+
    '<time class="elapsed">00:00</time><time class="total"> / '+clock(d)+'</time><div class="push"></div>'+
    '<button type="button" class="stillOpen" data-v="still" aria-haspopup="dialog" aria-label="看清这一步，暂停并逐步看图" title="看清这一步 (V)">'+icon('search',16)+'<span class="stillLong">看清这一步</span><span class="stillShort">看图</span></button>'+
    '<label class="rate"><span>1×</span><select title="播放速度" aria-label="播放速度">'+speeds.map(x=>'<option value="'+x+'">'+x+'×</option>').join('')+'</select></label>'+
    (onMarker?btn('mark','bookmark','添加时间标记'):'')+btn('cc','captions','切换字幕',22)+btn('sound','volume-2','静音',21)+btn('full','maximize','全屏播放')+'</div></div>'+
    '<audio preload="metadata"></audio></div>'+
    '<div class="fallback" role="status" hidden><span>本机未加载到讲解音轨，当前按原时序播放字幕动画。</span><button type="button" data-v="retry">重新加载讲解</button><a href="https://zhixu-pm-route.lattercroft2.chatgpt.site/#'+(welcome?'welcome':'film/'+id)+'">在线课堂</a></div>';
  function safe(s){return String(s).replace(/[<>&"]/g,'')}
  const find=s=>$(s,box),v=k=>find('[data-v="'+k+'"]');
  const video=find('.screen'),canvas=find('canvas'),tap=find('.tap'),audio=find('audio'),seek=find('input'),rate=find('select');
  // 没有 Canvas 或 Path2D 时仍用原分镜逐帧画 SVG，并保持同一条音频和字幕时间线。
  let ctx=null;
  if(typeof window.Path2D==='function')try{ctx=canvas.getContext('2d',{alpha:false})}catch{}
  const paint=TicketMovie.painter(ctx,window.Path2D,false,welcome?window.RouteWelcomeArt:null);
  const surface=ctx?canvas:document.createElement('div');
  if(!ctx){
    surface.className='vectorSurface';surface.setAttribute('role','img');
    surface.setAttribute('aria-label',canvas.getAttribute('aria-label'));
    canvas.replaceWith(surface)
  }
  const signal=new AbortController();
  const bind=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:signal.signal});
  let playing=false,wants=auto,lost=false,dragging=false,dragPlay=false,raf=0,ignore=false,ended=false;
  let pos=clamp(initial,0,d-.03),lastPaint=-1,lastCue=-2,lastTick=-1,pending=true,origin=performance.now(),base=pos;
  let timer=0,hideTimer=0,op=0,stale=false,still=null;
  let captions=prefs.captions!==false,speed=speeds.includes(+prefs.speed)?+prefs.speed:1;
  const muted=()=>audio.muted||lost;
  function setRate(r){
    speed=+r;rate.value=speed;find('.rate span').textContent=speed+'×';
    base=pos;origin=performance.now();audio.playbackRate=speed;audio.defaultPlaybackRate=speed;
  }
  function styleKey(b,g,n,size=20){
    b.innerHTML=icon(g,size);b.setAttribute('aria-label',n);b.title=n
  }
  function showTools(){
    clearTimeout(hideTimer);video.classList.remove('idle');
    if(playing)hideTimer=setTimeout(()=>{if(playing&&!dragging&&!document.activeElement?.closest?.('.controls'))video.classList.add('idle')},2100)
  }
  function refresh(){
    video.classList.toggle('running',playing);
    find('.endPanel').hidden=!ended;tap.hidden=ended;
    const name=ended?'重新播放':playing?'暂停':'播放';
    tap.setAttribute('aria-label',name);styleKey(v('toggle'),playing?'pause':'play',name,23);
    styleKey(v('sound'),muted()?'volume-x':'volume-2',lost?'没有可用的本地讲解':muted()?'取消静音':'静音',21);
    v('sound').disabled=lost;v('cc').setAttribute('aria-pressed',String(captions));
    find('.fallback').hidden=!lost;showTools()
  }
  function cue(t){
    let lo=0,hi=film.subs.length-1;
    while(lo<hi){let mid=(lo+hi+1)>>>1;if(film.subs[mid][0]<=t)lo=mid;else hi=mid-1}
    return film.subs[lo]?.[0]<=t&&film.subs[lo]?.[1]>t?lo:-1
  }
  function draw(force=false){
    pos=clamp(pos,0,d);
    const cf=Math.floor(pos*24);
    if(force||lastPaint!==cf){
      const compact=surface.clientWidth>0&&surface.clientWidth<600;
      find('.currentCaption').hidden=!compact||!captions;
      const frame=paint.draw(film,pos,{captions:captions&&!compact,quality:1,paused:!playing||dragging});
      if(!ctx)surface.innerHTML=frame;
      lastPaint=cf;
    }
    const ts=Math.floor(pos*4),cc=cue(pos);
    if(force||lastCue!==cc||lastTick!==ts){
      lastTick=ts;
      if(lastCue!==cc){find('.currentCaption').textContent=cc<0?'':film.subs[cc][2];lastCue=cc}
      if(!dragging)seek.value=pos;
      seek.style.setProperty('--fill',100*pos/d+'%');
      seek.setAttribute('aria-valuetext',clock(pos)+' / '+clock(d));
      find('.elapsed').textContent=clock(pos);
      onTick(pos,cc,playing,force)
    }
  }
  function pauseForQuiz(next){
    const point=inFilm?.cross(pos,next);
    if(!point)return false;
    pause(true);
    seekTo(point.at,false);
    inFilm.show(point);
    return true
  }
  function frame(now){
    if(stale||!playing)return;
    if(!dragging){
      const next=lost?base+(now-origin)*speed/1000:!audio.seeking&&!pending&&audio.readyState>=2?audio.currentTime:pos;
      if(pauseForQuiz(next))return;
      pos=next;
      if(pos>=d-.014){finish();return}
      draw()
    }
    raf=requestAnimationFrame(frame)
  }
  function pause(quiet=false){
    if(stale)return;
    op++;playing=false;wants=false;audio.pause();cancelAnimationFrame(raf);
    if(!quiet){refresh();draw(true)}
  }
  async function start(){
    if(stale||still?.isOpen())return;
    inFilm?.close();
    if(ended||pos>=d-.09){ended=false;seekTo(0,false)}
    const serial=++op;
    wants=true;
    if(!lost){
      try{
        if(audio.readyState>=1&&Math.abs(audio.currentTime-pos)>.14){audio.currentTime=pos;pending=false}
        await audio.play()
      }catch(e){
        if(stale||op!==serial)return;
        if(e.name==='NotAllowedError'){wants=false;refresh();return}
        if(e.name==='AbortError')return;
        fallback();return
      }
    }
    if(stale||op!==serial||!wants)return;
    playing=true;origin=performance.now();base=pos;refresh();draw(true);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
  }
  function fallback(){
    if(stale||lost)return;
    const go=playing||wants;pause(true);lost=true;pending=false;captions=true;refresh();draw(true);
    if(go)start()
  }
  function load(){
    pending=true;lost=false;refresh();
    audio.src='voice/'+id+'.m4a';audio.load();setRate(speed)
  }
  function seekTo(t,go=playing||wants){
    if(stale||still?.isOpen())return;
    inFilm?.close();
    const wasPlaying=playing;
    ended=false;
    pos=clamp(t,0,Math.max(0,d-.03));base=pos;origin=performance.now();
    if(!lost&&audio.readyState>=1){audio.currentTime=pos;pending=false}
    if(!go&&(wasPlaying||wants))pause(true);
    refresh();draw(true);
    if(go&&!playing)start();
  }
  function finish(){
    if(stale||ended)return;
    ended=true;pause(true);pos=d;
    refresh();draw(true);onFinish()
  }
  function toggle(){playing||wants?pause():start()}
  function expand(){
    if(stale||!video.isConnected||document.fullscreenElement)return;
    video.classList.add('expanded');document.body.classList.add('cinema');
  }
  function full(){
    const is=document.fullscreenElement===video||video.classList.contains('expanded');
    if(document.fullscreenElement===video)document.exitFullscreen().catch(()=>{});
    else if(video.classList.contains('expanded')){video.classList.remove('expanded');document.body.classList.remove('cinema')}
    else if(video.requestFullscreen)video.requestFullscreen().catch(expand);
    else expand();
    styleKey(v('full'),is?'maximize':'minimize',is?'全屏播放':'退出全屏');
  }
  function flash(t){const m=find('.speedBubble');m.hidden=false;m.textContent=t;clearTimeout(timer);timer=setTimeout(()=>m.hidden=true,900)}
  function command(k){
    if(stale||still?.isOpen())return;
    if(k==='still'&&!dragging&&!inFilm?.isOpen()){
      still??=RouteStill.build({film,screen:video,icon,clock,bind,pause,seek:seekTo,position:()=>pos});
      still.open()
    }
    if(k==='toggle')toggle();
    if(k==='back'||k==='ahead'){const f=k==='ahead'?5:-5;seekTo(pos+f);flash((f>0?'+':'')+f+' 秒')}
    if(k==='sound'&&!lost){audio.muted=!audio.muted;onPref('muted',audio.muted);refresh()}
    if(k==='cc'){captions=!captions;onPref('captions',captions);flash(captions?'字幕已打开':'字幕已关闭');refresh();draw(true)}
    if(k==='mark'&&onMarker)onMarker(pos,cue(pos));
    if(k==='full')full();
    if(k==='again')seekTo(0,true);
    if(k==='test'){
      if(document.fullscreenElement===video||video.classList.contains('expanded'))full();
      box.dispatchEvent(new CustomEvent('episode-test',{bubbles:true}))
    }
    if(k==='retry'){const go=playing;pause(true);load();if(go)start()}
  }
  bind(audio,'loadedmetadata',()=>{
    if(lost)return;
    audio.currentTime=clamp(pos,0,d-.025);pending=false;setRate(speed)
  });
  bind(audio,'error',fallback);
  bind(audio,'ended',()=>{
    if(stale||still?.isOpen()||inFilm?.isOpen()||playing&&pauseForQuiz(d))return;
    finish()
  });
  bind(audio,'pause',()=>{if(!lost&&playing&&!audio.ended&&audio.paused&&!dragging){playing=false;wants=false;refresh();draw(true)}});
  bind(audio,'timeupdate',()=>{
    if(!lost&&playing&&!pending&&!dragging&&!audio.seeking&&document.hidden){if(pauseForQuiz(audio.currentTime))return;pos=audio.currentTime;onTick(pos,cue(pos),true,false)}
  });
  bind(audio,'waiting',()=>{if(!lost&&wants&&!audio.seeking)flash('正在载入讲解')});
  bind(document,'visibilitychange',()=>{if(document.hidden&&lost)pause()});
  bind(document,'fullscreenchange',()=>{const is=document.fullscreenElement===video;styleKey(v('full'),is?'minimize':'maximize',is?'退出全屏':'全屏播放');showTools()});
  bind(rate,'change',()=>{setRate(rate.value);onPref('speed',speed);flash(speed+'×')});
  bind(tap,'click',()=>{toggle();video.focus({preventScroll:true})});
  bind(box,'click',e=>{let b=e.target.closest('[data-v]');if(b)command(b.dataset.v)});
  bind(video,'pointermove',showTools);bind(video,'touchstart',showTools);
  function dragStart(){
    if(dragging||still?.isOpen())return;
    dragging=true;dragPlay=playing||wants;pause(true)
  }
  function dragStop(){if(dragging){dragging=false;seekTo(+seek.value,dragPlay)}}
  bind(seek,'pointerdown',dragStart);
  bind(seek,'input',()=>{if(!dragging){seekTo(+seek.value);return}pos=+seek.value;draw(true)});
  bind(seek,'change',dragStop);bind(seek,'pointercancel',dragStop);bind(document,'pointerup',dragStop);
  bind(document,'keydown',e=>{
    if(e.defaultPrevented||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('input,select,textarea,button,a,[contenteditable]'))return;
    const name=({' ':'toggle',k:'toggle',ArrowLeft:'back',ArrowRight:'ahead',m:'sound',f:'full',c:'cc',b:'mark',v:'still',V:'still'})[e.key];
    if(name&&(name!=='mark'||onMarker)){e.preventDefault();command(name)}
    if(e.key==='Escape'&&video.classList.contains('expanded'))full()
  });
  const observer=window.ResizeObserver?new ResizeObserver(()=>{if(!stale)draw(true)}):null;
  observer?.observe(surface);
  audio.muted=!!prefs.muted;setRate(speed);refresh();draw(true);load();
  inFilm?.mount(video,{play:start,seek:seekTo});
  if(auto)start();
  return {play:start,pause,seek:seekTo,position:()=>pos,isPlaying:()=>playing,redraw:()=>draw(true),destroy(){
    if(stale)return;
    still?.close(false);inFilm?.close();pause(true);stale=true;observer?.disconnect();signal.abort();clearTimeout(timer);clearTimeout(hideTimer);cancelAnimationFrame(raf);
    document.body.classList.remove('cinema');audio.removeAttribute('src');audio.load()
  }}
}
window.RoutePlayer={build};
})();
