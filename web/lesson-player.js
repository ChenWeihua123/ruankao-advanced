'use strict';
/* 普通话分段音轨与板书共用时间轴。课内跳转、字幕和离线影片统一到 12 Hz。 */
function pmLessonPlayer(config){
 const {course,rootId,stem,prefix,firstKey,introOnly=false,infoText,art,fmt,atPause,viewName,segmentNote,back,selectProc,selector,titleOf,
  procPath,mdBtn,paperPath,resources,nOf,viewPath,base,film,support,motion}=config;
const offlineFile=(n,ext)=>['file:','blob:'].includes(typeof location==='undefined'?'':location.protocol)?encodeURI('../信息系统项目管理师/高项专题/'+course+'/视频/'+stem+n+'.'+ext):'';
 const trackSrt=f=>pmAtlas.trackSrt({rows:f.scenes.map(o=>({t:[o.start/12],subs:o.subs}))});
 const {skipToAnswer,installCard,keepCard}=config;
 const watchModes=[['practice','逐项练习'],...(skipToAnswer?[['explain','只看讲解']]:[]),...(introOnly?[['talk','只看讲解']]:[]),['full','连续播放']];

 const ceiling=(f,mode)=>mode==='talk'?f.scenes[3].stop/12:f.seconds;
 const frameOf=(f,t,mode)=>Math.min(ceiling(f,mode)*12-1,Math.max(0,Math.floor((t||0)*12+1e-7)));
 const pointOf=(f,t,mode)=>art.at(f,frameOf(f,t,mode));

 const voicePoint=(o,t)=>o.length?t-o.start/12-.5:-1;

 const segment=(f,key)=>f.scenes.find(o=>o.key===key);
 const shortText=mode=>mode==='explain'?'保留开场、解析和小结。自动略过读题与思考时间，时间轴仍按完整课程标记。':mode==='talk'?'只播放情境、判断、推演和过程路线。':mode==='full'?'自动播放本节全部讲解和静音练习。':'每处答案前暂停。先作答，再继续播放。';
 let follow='';
 function player(f,key){
  const {p,scenes,file}=f,silent=config.silent?.(f)===true,chosen=segment(f,key),mp4=offlineFile(p.num,'mp4');
  const old=params?.[0]==='reel'?'full':watchModes.some(a=>a[0]===db[prefix+'Mode'])?db[prefix+'Mode']:'practice';
  const resume=Number(db[prefix+'At'][p.id])||0;
  const baseTime=chosen?chosen.start/12:resume>=f.seconds?0:resume;
  const mode=old==='talk'&&(chosen?chosen.idx>=4:resume>=ceiling(f,'talk'))||old==='explain'&&chosen&&skipToAnswer(chosen)>baseTime?'practice':old,sec=ceiling(f,mode);
  const start=mode==='explain'?Math.max(baseTime,skipToAnswer(pointOf(f,baseTime,mode))):chosen?chosen.start/12:resume>=sec?0:resume;
  const o=pointOf(f,start,mode);
  return `<div class="row between pmBack">${back(f,p.name+' · 讲义')}${params?.[0]==='reel'?'':pmReel.original(f.file,start)}${selectProc('wvVideoChoice','','切换课次',f)}</div>
   <div class="atWatchLayout wvWatch" id="${rootId}" data-proc="${p.id}" data-t="${start}" data-mode="${mode}">
    <div class="stack">
     <section class="panel atCinema" id="wvStage">
      <audio preload="metadata" id="wvTrack" hidden ${silent?'':'src="'+file+'.m4a"'} aria-label="普通话合成讲解"></audio>
      <div class="atScreen wvScreen" tabindex="0" role="group" aria-label="${course}动画。空格键播放或暂停，左右方向键前后五秒">
       <div id="wvScreen">${art.svg(f,frameOf(f,start,mode),{hideSub:!!db[prefix+'NoSub']})}</div>
      </div>
      <div class="atTransport">
       <div class="atTimeline"><output id="wvNow">${fmt(start)}</output><input id="wvSeek" type="range" min="0" max="${sec}" step=".001" aria-label="课程播放位置" value="${start}"><span id="wvDuration">${duration(sec)}</span></div>
       <div class="atBar row between">
        <div class="buttons"><button type="button" class="minor" id="wvPrev">上段</button><button type="button" class="btn primary" id="wvPlay">${I('play',16)} 播放</button><button type="button" class="minor" id="wvNextPart">下段</button><button type="button" class="minor" id="wvAgain">${I('rotate-ccw',15)} ${silent||config.repeat?'重播本段':'重听本段'}</button></div>
        <div class="buttons">${selector('wvSpeed',pmSpeeds.map(v=>[v,v+'×']),db[prefix+'Pace']||1,'播放速度')}<button id="wvExpand" class="iconBtn" title="全屏" aria-label="全屏">${I('maximize',17)}</button></div>
       </div>
       <div class="atPref">
        ${selector('wvMode',watchModes,mode,'播放模式')}
        <label ${silent?'hidden':''}><input type="checkbox" id="wvMute" ${silent?'disabled':''} ${db[prefix+'Mute']?'checked':''}>静音</label>
        <label><input type="checkbox" id="wvCC" ${db[prefix+'NoSub']?'':'checked'}>中文字幕</label>
        <label><input type="checkbox" id="wvAuto" ${db[prefix+'Auto']?'checked':''}>自动下一课</label>
       </div>
       <div class="wvNotice" id="wvNotice" role="status"></div>
      </div>
     </section>
     <section class="panel wvSupport">
      <div class="row between"><h1>${esc(titleOf(f))}</h1><small id="wvPosition">${o.idx+1} / ${scenes.length}</small></div>
      <div id="wvCard"></div>
      <div id="wvFollow" class="buttons"></div>
      <details><summary>${silent?'中文提示与字幕':'普通话讲解与对应字幕'}</summary>
       <div id="wvSubList">${scenes.flatMap(s=>s.subs.map(([a,b,text])=>`<button type="button" class="atJump" data-wv-second="${s.start/12+.5+a}"><small>${fmt(s.start/12+.5+a)}</small>${esc(text)}</button>`)).join('')}</div>
      </details>
     </section>
     <section class="panel pmData wvMedia"><h2>本节资源</h2>
      <p id="wvModeHelp">${shortText(mode)}</p>
      <p>${typeof infoText==='function'?infoText(f):infoText}</p>
      <div class="buttons">${href(procPath(f),'本节讲义','btn small')}${mdBtn(p.id,'本节 Markdown')}${href(paperPath(p.id),'选印','minor')}${resources(f)}
       <button type="button" class="minor" id="wvScript">视频字幕 SRT</button>${mp4?`<a href="${mp4}" target="_blank" rel="noopener" class="minor">本节 MP4</a>`:''}
      </div>
      ${silent?'':`<details><summary>单独听配音</summary>
       <p>音轨仅含 ${duration(f.voice)} 讲解及短暂停顿，跳过所有静音环节。请配合音轨专用字幕使用。</p>
       <div class="buttons"><a href="${file}.m4a" download="${course}-${p.id}.m4a" class="minor">讲解音频</a><a href="${file}.srt" download="${course}-${p.id}-音轨.srt" class="minor">音轨字幕 SRT</a></div>
      </details>`}
     </section>
    </div>
    <aside class="panel pmData atPlaylist"><div class="row between"><h2>分段目录</h2><button id="wvLocate" class="minor" type="button">定位当前</button></div>
     <div class="atPlaylistBody">${scenes.map(s=>`<button type="button" data-wv-track="${s.idx}" aria-current="${s===o}"><small>${fmt(s.start/12)}</small><span>${esc(viewName(s,mode==='practice'))}<small>${s.length?'普通话讲解':segmentNote(s)}</small></span></button>`).join('')}</div>
     ${nOf(p.num+1)?href(viewPath(nOf(p.num+1),firstKey),'下一课 · '+esc(nOf(p.num+1).p.name),'pmPair'):href(base,'全部课程','pmPair')}
    </aside>
   </div>`
 }
 function bindPlayer(root){
  const integrated=!!root.closest('.rvNative');
  const f=film(root.dataset.proc),{scenes}=f,target=db;
  const find=s=>$(s,root),audio=find('#wvTrack'),playButton=find('#wvPlay'),now=find('#wvNow'),seek=find('#wvSeek');
  const board=find('#wvScreen'),notice=find('#wvNotice'),modePicker=find('#wvMode'),cc=find('#wvCC'),auto=find('#wvAuto');
  const mute=find('#wvMute'),gate=find('#wvSpeed'),display=find('#wvStage'),screen=find('.wvScreen'),expand=find('#wvExpand'),prev=find('#wvPrev'),next=find('#wvNextPart'),pos=find('#wvPosition');
  const rows=$$('[data-wv-track]',root),menu=find('.atPlaylistBody'),choice=()=>modePicker.value;
  let mode=choice(),limit=ceiling(f,mode),t=+root.dataset.t,interval=+gate.value||1,lastSave=t,lastClock=0,raf=0,stopped=false,playing=false;
  let section=-1,lastArt=-1,lastShow='',held=false,live=null,token=0,stall=0,stamp=-1;
  let forceMute=false,note='',reason='',resumed=false,fresh=true,activated=false;
  const here=()=>!stopped&&root.isConnected,point=()=>pointOf(f,t,mode),velocity=()=>interval;
  const text=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  const queueMsg=()=>{text(notice,[reason,note].filter(Boolean).join('　'));notice.hidden=!notice.textContent};
  const syncNotice=()=>{
   if(t>=limit)reason=mode==='talk'?'情境讲解结束，可切到逐项练习。':'本节已播完。可以重播或打开另一节。';
   else if(held)reason=skipToAnswer&&point().q?'已停在答案前。可在下方作答计分，或直接点「看答案」。':'已停在答案前。想好后点击「看答案」。';
   else if(!playing&&fresh)reason='点击播放。'+shortText(mode);
   else reason=point().length?'':'此段为静音板书。'+(mode==='practice'?'可暂停思考，再看讲解。':'');
   queueMsg()
  };
  function persist(force=false){
   if(integrated)return;
   if(stopped||target!==db||(!resumed&&!playing))return;
   if(!force&&Math.abs(t-lastSave)<3)return;
   if(t>=limit-.001)delete target[prefix+'At'][f.p.id];else target[prefix+'At'][f.p.id]=t;
   target[prefix+'Watch']=f.p.id;lastSave=t;root.dataset.t=String(t);save()
  }
function closeVoice(){
   token++;live=null;stall=0;
   if(audio){audio.muted=true;try{audio.pause()}catch{}}
  }
  function decline(which){
   if(!here()||which!==token)return;
   closeVoice();forceMute=true;mute.checked=true;
   note='语音暂不可用，字幕和动画可继续。取消静音可重试。';queueMsg();lastClock=performance.now()
  }
  function activate(){
   if(activated||mute.checked||!audio||config.silent?.(f))return;
   activated=true;
   // 首次点击时激活当前音轨，随后按字幕时间点定位。
   try{audio.muted=true;const p=audio.play();audio.pause();p?.catch?.(()=>{})}catch{}
  }
  function openVoice(o,from){
   if(forceMute||mute.checked||!o.length||from>=o.length-.0001||live?.id===o.key||!playing||!here())return;
   activated=true;
   closeVoice();
   const which=token;
   // 本节只加载一条音轨，遇到练习和下一段时显式截断，不让相邻语句串读。
   const start=Math.max(0,Math.min(o.length,from)),x=o.v+start;
   live={id:o.key,row:o,start:x,at:start,from:t,seeking:true};
   stamp=performance.now();stall=stamp;
   const setPos=()=>{
    if(!here()||which!==token)return;
    try{audio.currentTime=x;audio.playbackRate=interval;live.seeking=false;audio.muted=audio.seeking}
    catch{decline(which)}
   };
   audio.onloadedmetadata=null;audio.onseeked=null;
   audio.onseeked=()=>{
    if(!here()||which!==token||!live||live.ended)return;
    if(audio.currentTime>=o.v-.035&&audio.currentTime<o.v+o.length+.01)audio.muted=false
   };
   audio.onerror=()=>decline(which);
   try{
    audio.muted=true;
    if(audio.readyState>=1)setPos();else audio.onloadedmetadata=setPos;
    if(!live)return;
    const promise=audio.play();if(promise?.catch)promise.catch(()=>decline(which))
   }catch{decline(which)}
  }
  function checkSound(){
   if(!here()||!playing||!live||live.seeking||audio.seeking)return;
   const o=live.row;
   if(!live.ended&&audio.currentTime>=o.v+o.length+.008){live.ended=true;audio.muted=true;audio.pause()}
  }
  audio.ontimeupdate=checkSound;
  function updateControls(){
   playButton.innerHTML=I(playing?'pause':'play',16)+' '+(playing?'暂停':held?'看答案':t>=limit?'重新播放':'播放');
   playButton.setAttribute('aria-label',playButton.textContent.trim());
   syncNotice()
  }
  function closePlayer(){
   if(stopped)return;
   persist(true);playing=false;stopped=true;cancelAnimationFrame(raf);closeVoice();
   audio.onerror=audio.ontimeupdate=audio.onloadedmetadata=audio.onseeked=null;
   document.removeEventListener('visibilitychange',visibility);
   document.removeEventListener('fullscreenchange',fullscreen);
   display.classList.remove('atMax');document.body.classList.remove('atMaxOpen')
  }
function locate(o){
   const b=rows[o.idx];if(!b||!menu.clientHeight)return;
   const rect=b.getBoundingClientRect(),r=menu.getBoundingClientRect();
   if(rect.top<r.top||rect.bottom>r.bottom)menu.scrollTop+=rect.top-r.top-(menu.clientHeight-rect.height)/2
  }
  const followOpts=()=>{
   const n=nOf(f.p.num+1);
   return (mode==='talk'?'<button id="wvContinue" type="button" class="btn primary small">从输入开始练习</button>':'')+
    (n?href(viewPath(n,firstKey),'下一课 · '+esc(n.p.name),'btn small'):href(base,'回到目录','btn small'))
  };
  function paint(force=false){
   const o=point(),frame=frameOf(f,t,mode),changed=o.idx!==section;
   const shown=frame>=(o.t[1]??Infinity),stable=keepCard?.(o),sig=[o.idx,stable?'card':shown,t>=limit,mode].join('-');
   if(changed||force){
    if(section>=0)rows[section].setAttribute('aria-current','false');
    rows[o.idx].setAttribute('aria-current','true');
    text(pos,(o.idx+1)+' / '+(mode==='talk'?4:scenes.length));
    prev.disabled=o.idx===0;next.disabled=o.idx===scenes.length-1||mode==='talk'&&o.idx===3;
    section=o.idx;locate(o);syncNotice()
   }
   if(force&&!stable||sig!==lastShow){
    find('#wvCard').innerHTML=support(f,o,shown,shown);lastShow=sig;
    find('#wvFollow').innerHTML=t>=limit?followOpts():'';
    const cont=find('#wvContinue');
    if(cont)cont.onclick=()=>{setMode('practice');jump(scenes[4].start/12,true)}
   }
   // Animate at the same diagram rate as the standalone film. Avoid replacing an unchanged SVG during quiet reading.
   const still=reduce?.matches;
   const vis=motion(o,frame,shown,still);
   const caption=cc.checked&&o.subs.length?art.caption(o,frame):'';
   const signature=[vis,caption,o.length&&frame>=o.start+9+o.length*12].join('|');
   if(force||lastArt!==signature){
    board.innerHTML=art.svg(f,vis,{hideSub:!cc.checked,clock:frame,reduced:still});
    lastArt=signature
   }
   root.dataset.t=String(t);root.dataset.key=o.key;root.dataset.mode=mode;root.dataset.hold=String(held);
   root.dataset.playing=String(playing);root.dataset.frame=frame;if(integrated)root.rvNotify?.(t,playing);
   text(now,fmt(t));seek.value=String(t);
   seek.setAttribute('aria-valuetext',fmt(t)+' / '+duration(limit)+'　'+viewName(o,!shown))
  }
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function pause(){
   playing=false;cancelAnimationFrame(raf);closeVoice();paint();persist(true);updateControls()
  }
  function frame(ts){
   if(!here()||!playing)return;
   const o=point(),delta=Math.max(0,Math.min(.22,(ts-lastClock)/1000))*velocity();
   lastClock=ts;
   let x=t+delta,from=voicePoint(o,t);
   if(!mute.checked&&o.length&&from<o.length-.0001&&voicePoint(o,x)>=0){
    if(!live)openVoice(o,from);
    if(live){
     const current=audio.currentTime-o.v;
     if(!live.ended&&(live.seeking||audio.seeking||current<live.at-.12)){
      x=t
     }else if(live.ended||current>=o.length-.004||audio.ended){
      x=o.start/12+.5+o.length;closeVoice()
     }else{
      if(current>live.at+.001){live.at=current;stall=ts}
      if(audio.muted&&current>=-.014)audio.muted=false;
      x=Math.max(t,o.start/12+.5+Math.max(0,current))
     }
     if(live&&ts-stall>4500)decline(token)
    }
   }else if(live)closeVoice();
   if(integrated&&root.rvIntercept?.(x,t))return;
   const at=atPause(o);
   if(mode==='practice'&&t<at&&x>=at){
    t=at-1/12;held=true;pause();return
   }
   t=Math.max(0,Math.min(limit,x));
   if(mode==='explain'&&t<limit)t=Math.max(t,skipToAnswer(point()));
   if(t>=limit){
    pause();
    const nf=nOf(f.p.num+1);
    if(!integrated&&auto.checked&&nf){
     follow=nf.p.id;go(viewPath(nf,firstKey))
    }
    return
   }
   paint();persist();raf=requestAnimationFrame(frame)
  }
  function startPlayer(){
   if(playing||!here())return;
   if(held){t=atPause(point());held=false}
   if(t>=limit)t=0;
   fresh=false;playing=true;resumed=true;
   lastClock=performance.now();paint();updateControls();persist(true);
   const o=point(),v=voicePoint(o,t);
   if(v>=0&&v<o.length)openVoice(o,v);
   if(!mute.checked&&!live){audio.preload='auto';activate()}
   cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
  }
  function setMode(v){
   mode=v;modePicker.value=v;limit=ceiling(f,v);seek.max=String(limit);
   text(find('#wvDuration'),duration(limit));text(find('#wvModeHelp'),shortText(v));
   rows.forEach((b,i)=>{
    const s=scenes[i],title=b.querySelector('span');
    if(s.l)title.firstChild.textContent=viewName(s,mode==='practice')
   });
   target[prefix+'Mode']=v;save()
  }
  function jump(x,keep=playing){
   if(!here())return;
   cancelAnimationFrame(raf);playing=false;closeVoice();
   t=Math.min(limit,Math.max(0,x||0));
   if(mode==='explain'&&t<limit)t=Math.max(t,skipToAnswer(point()));
   held=false;resumed=true;fresh=false;lastClock=performance.now();
   paint(true);updateControls();persist(true);
   if(keep&&t<limit)startPlayer()
  }
  function gotoSection(o,move=0){
   if(!o)return;
   if(mode==='talk'&&o.idx>=4)setMode('practice');
   if(mode==='explain'&&skipToAnswer(o)>o.start/12){
    if(!move)setMode('practice');
    else if(move<0)o=scenes[o.idx-1]||o
   }
   jump(o.start/12)
  }
function toggle(){if(playing)pause();else startPlayer()}
  function visibility(){if(document.hidden&&playing)pause()}
  function fullscreen(){
   const max=document.fullscreenElement===display||display.classList.contains('atMax');
   expand.title=max?'退出全屏':'全屏';expand.setAttribute('aria-label',expand.title)
  }
  expand.onclick=async()=>{
   if(document.fullscreenElement===display){await document.exitFullscreen?.();return}
   if(display.requestFullscreen&&!display.classList.contains('atMax')){
    try{await display.requestFullscreen();return}catch{}
   }
   const max=display.classList.toggle('atMax');document.body.classList.toggle('atMaxOpen',max);fullscreen()
  };
  display.onkeydown=e=>{
   if(e.key==='Escape'&&display.classList.contains('atMax')){expand.click();return}
   if(e.target!==screen||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.code==='Space'||e.key===' '){e.preventDefault();toggle()}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();const d=e.key==='ArrowLeft'?-5:5;
    if(mode!=='explain'){jump(t+d);return}
    // 只在讲解保留的片段中前后移动五秒。
    let at=t,rest=Math.abs(d),i=section;
    while(rest>0&&i>=0&&i<scenes.length){
     const o=scenes[i],a=skipToAnswer(o),b=o.stop/12,len=Math.max(0,d<0?at-a:b-at);
     if(rest<=len){at+=d<0?-rest:rest;rest=0;break}
     rest-=len;i+=d<0?-1:1;
     at=d<0?(scenes[i]?.stop/12||0):i<scenes.length?skipToAnswer(scenes[i]):limit
    }
    jump(at)
   }
  };
  screen.onclick=e=>{if(!e.target.closest('button,a,input')&&!window.getSelection?.()?.toString())toggle()};
playButton.onclick=toggle;
  next.onclick=()=>gotoSection(scenes[section+1],1);
  prev.onclick=()=>gotoSection(scenes[section-1],-1);
  find('#wvAgain').onclick=()=>jump(point().start/12,true);
  find('#wvLocate').onclick=()=>locate(point());
  $('#wvVideoChoice').onchange=e=>go(viewPath(film(e.target.value)));
  for(const b of rows)b.onclick=()=>gotoSection(scenes[+b.dataset.wvTrack]);
  find('#wvSubList').onclick=e=>{const x=e.target.closest('[data-wv-second]');if(x)jump(+x.dataset.wvSecond)};
  let keep=false;
  seek.oninput=()=>{keep=keep||playing;jump(+seek.value,false)};
  seek.onchange=()=>{jump(+seek.value,keep);keep=false};
  gate.onchange=()=>{interval=+gate.value;target[prefix+'Pace']=interval;save();try{audio.playbackRate=interval}catch{}};
  mute.onchange=()=>{
   target[prefix+'Mute']=mute.checked;note='';forceMute=false;closeVoice();save();syncNotice();
   if(playing&&!mute.checked){const o=point(),v=voicePoint(o,t);if(v>=0&&v<o.length)openVoice(o,v);else activate()}
  };
  cc.onchange=()=>{target[prefix+'NoSub']=!cc.checked;save();paint(true)};
  auto.onchange=()=>{target[prefix+'Auto']=auto.checked;save()};
  modePicker.onchange=()=>{
   const old=mode,end=t>=limit,after=held?atPause(point()):t;
   setMode(choice());
   jump(mode==='talk'&&after>=limit?0:end&&old!=='talk'?0:after)
  };
  find('#wvScript').onclick=()=>download('高项-'+course+'-'+f.p.id+'.srt',trackSrt(f),'application/x-subrip;charset=UTF-8');
  document.addEventListener('visibilitychange',visibility);document.addEventListener('fullscreenchange',fullscreen);
  cleanups.push(closePlayer);
  if(integrated)root.rvTransport={time:()=>t,running:()=>playing,seek:jump,play:startPlayer,pause};
  if(t>=limit)t=0;
  held=mode==='practice'&&Math.abs(atPause(point())-t-1/12)<.00002;
  if(!integrated&&chosenForResume()&&target[prefix+'Mode']!==mode){target[prefix+'Mode']=mode;save()}
  function chosenForResume(){return mode==='practice'&&(target[prefix+'Mode']==='talk'&&t>=ceiling(f,'talk')||target[prefix+'Mode']==='explain'&&skipToAnswer)}
  paint(true);updateControls();
  installCard?.(root,{point,jump,pause:()=>{if(playing)pause()},start:startPlayer,choice});
  const autoNext=follow===f.p.id;follow='';
  if(!integrated&&autoNext)startPlayer()
 }
 function bind(){
  const el=$('#'+rootId);
  if(el)bindPlayer(el);else follow=''
 }
 return {bind,player,frameOf,pointOf,trackSrt,ceiling,atPause,watchModes}
}
