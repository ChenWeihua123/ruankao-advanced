/* 逐镜停读。只读取动画的时间轴和配套字幕，明确点播时才修改播放进度。 */
(function(){
'use strict';
const names={title:'开场',step:'动作',recap:'小节全景',summary:'全片回看',figure:'读图表',itto:'过程清单',point:'再举一例',example:'换个情境',goal:'试算'};
const relations={flow:'先后顺序',join:'多项汇合',fork:'从同一点分开',compare:'并列对照',cycle:'循环反馈'};
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const list=(xs,fn)=>xs.map(fn).join('');
function plan(film){
  // 部分推演从第一个动作直接开始，最后的全景就是结尾，不能额外造出零时长的镜头。
  const rows=film.nodes[0].at>0?[{at:0,kind:'title',title:film.title,why:film.question}]:[];
  for(const node of film.nodes){
    node.steps.forEach((s,i)=>rows.push({at:i?s.at:node.at,node,kind:'step',title:s.title,why:s.cause,step:s,number:i+1}));
    rows.push({at:node.recap,node,kind:'recap',title:node.title,why:node.takeaway});
    for(const panel of node.panels)rows.push({at:panel.at,node,kind:panel.kind,title:panel.title,why:panel.why,panel});
  }
  const node=film.summary;
  if(node.at<film.duration)rows.push({at:node.at,kind:'summary',node,title:node.title,why:node.takeaway});
  // 全部字幕都在各镜的半开区间内。进入小节时，第一次动作之前还有一段镜头平移。
  let cue=0;
  for(const [i,row]of rows.entries()){
    const {at,kind,panel}=row,end=rows[i+1]?.at??film.duration;
    row.end=end;row.cues=[];
    while(cue<film.subs.length&&film.subs[cue][0]<end)row.cues.push(film.subs[cue++]);
    const fraction=kind==='recap'||kind==='summary' ? .91
      : row.step?.drawing ? .88 : kind==='step' ? .62 : .8;
    row.frame=kind==='goal'?(at+panel.solve)/2:at+(end-at)*fraction;
  }
  return rows
}
function chain(node){
  const {relation,steps}=node,labels=steps.map(s=>s.label);
  switch(relation){
    case 'join':return labels.slice(0,-1).join(' ＋ ')+' → '+labels.at(-1);
    case 'fork':return labels[0]+' → '+labels.slice(1).join(' / ');
    case 'compare':return labels.join(' · ');
    case 'cycle':return labels.concat(labels[0]).join(' → ');
    default:return labels.join(' → ')
  }
}
function notes(row){
  const {node,step,panel:p}=row;
  if(step)return '<p class="stillFocus">'+esc(step.label)+'</p>';
  if(!p)return node?'<div class="stillChain"><strong>'+relations[node.relation]+'</strong><p>'+esc(chain(node))+'</p></div>':'';
  const item=(value,i)=>{
    const pair=['figure','goal'].includes(p.kind)?value.indexOf('='):-1;
    const extra=p.reading?.[i]||p.explain?.[i]?.slice(1)||[];
    const label=pair>0?'<b>'+esc(value.slice(0,pair))+'</b>　'+esc(value.slice(pair+1)):esc(value);
    return '<li>'+label+list(extra,t=>'<span>'+esc(t)+'</span>')+'</li>'
  };
  if(p.kind==='goal'){
    return '<p class="stillRule">'+esc(p.rule)+'</p><ul>'+list(p.items.slice(0,2),item)+'</ul><p>'+esc(p.prompt)+'</p>'
  }
  const tag=p.kind==='figure'&&['支','比'].includes(p.form)?'ul':'ol';
  return '<'+tag+'>'+list(p.items,item)+'</'+tag+'>'
}
function verdict(p){
  return '<ol>'+list(p.working,t=>'<li>'+esc(t)+'</li>')+'</ol><p>'+list(p.items.slice(2),t=>'<span>'+esc(t)+'</span>')+'</p><b>'+esc(p.answer)+'</b>'
}
let serial=0;
function build({film,screen,icon,clock,pause,seek,position,bind,art,readOnly=false,focusAfter=()=>screen}){
  const titleId=screen.matches('.screen')?'stillTitle':'clipTitle'+(++serial);
  const rows=plan(film),id=film.id;
  const dialog=document.createElement('dialog');
  dialog.className='stillDialog';
  dialog.setAttribute('aria-labelledby',titleId);
  const button=(cmd,body,extra='')=>'<button type="button" data-still="'+cmd+'" '+extra+'>'+body+'</button>';
  const label=r=>r.kind==='step'?'第 '+r.number+' 步':names[r.kind];
  const choice=(r,i)=>'<option value="'+i+'">'+clock(r.at)+'　'+label(r)+' · '+esc(r.title)+'</option>';
  dialog.innerHTML='<div class="stillHead"><label><span>逐步看图</span><select aria-label="选择要看的镜头">'+list(rows,choice)+'</select></label>'+
    button('back','<span></span>'+icon('x',18))+'</div>'+
    '<div class="stillBody"><div class="stillVisual">'+
    '<div class="stillPane" tabindex="0" role="group" aria-label="暂停画面，放大后可以滑动或用方向键移动"></div>'+
    '<div class="stillTools"><time></time><span class="stillTip">放大后可拖动</span>'+
      list([1,2,3,4],k=>button(k,k===1?'全图':k+'×','aria-label="'+(k===1?'查看全图':'放大到 '+k+' 倍')+'" aria-pressed="'+(k===1)+'"'))+'</div>'+
    '</div><div class="stillRead" tabindex="0"><p class="stillMeta"></p><h2 tabindex="-1" id="'+titleId+'" aria-live="polite"></h2>'+
    '<p class="stillWhy"></p><div class="stillNotes"></div><div class="stillMarks"></div><div class="stillLines"></div></div></div>'+
    '<div class="stillFoot">'+button('prev',icon('chevron-left',17)+'上一步')+button('play',icon('play',16)+'<span></span>','class="btn primary"')+button('next','下一步'+icon('chevron-right',17))+'</div>';
  screen.append(dialog);
  const heading=dialog.querySelector('h2');
  const find=s=>dialog.querySelector(s),key=k=>find('[data-still="'+k+'"]');
  const pane=find('.stillPane'),read=find('.stillRead'),select=find('select'),back=key('back');
  if(readOnly)key('play').remove();
  const isOpen=()=>dialog.hasAttribute('open');
  const focus=el=>el?.focus({preventScroll:true});
  let index=0,origin=0,frame=0,scale=1,pen,drag=null,playFrom=0;
  function zoom(k){
    const x=pane.scrollWidth?(pane.scrollLeft+pane.clientWidth/2)/pane.scrollWidth:.5;
    const y=pane.scrollHeight?(pane.scrollTop+pane.clientHeight/2)/pane.scrollHeight:.5;
    scale=k;pane.style.setProperty('--still-width',100*k+'%');
    pane.classList.toggle('enlarged',k>1);
    for(const v of [1,2,3,4])key(v).setAttribute('aria-pressed',String(k===v));
    pane.scrollLeft=k===1?0:Math.max(0,pane.scrollWidth*x-pane.clientWidth/2);
    pane.scrollTop=k===1?0:Math.max(0,pane.scrollHeight*y-pane.clientHeight/2);
  }
  function paint(t,cue=-1){
    const row=rows[index];
    frame=t;playFrom=cue<0?row.at:row.cues[cue][0];
    const penTime=Math.min(row.end-.001,Math.max(row.at,t));
    pane.innerHTML=pen.draw(film,penTime,{paused:true,captions:false});
    find('.stillTools time').textContent=clock(penTime);
    if(!readOnly)key('play').querySelector('span').textContent=cue<0?'从这步播放':'从这句播放';
    dialog.querySelectorAll('[data-cue]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.cue===cue)));
    // 算式、英文邮件等画在物件上的标注也可在窄屏上放大阅读。
    const words=[...pane.querySelectorAll('text')].map(el=>el.textContent.trim());
    const marks=find('.stillMarks');
    const extra=row.step?words.slice(0,-3).filter(t=>t&&t!==row.step.label):[];
    const open=!!marks.querySelector('details[open]');
    marks.innerHTML=extra.length?'<details'+(open?' open':'')+'><summary>图中文字</summary><p>'+list(extra,t=>'<span>'+esc(t)+'</span>')+'</p></details>':'';
  }
  function lines(row){
    const p=row.panel,goal=row.kind==='goal';
    const line=([a,b,text],i)=>button('cue','<time>'+clock(a)+'</time><span>'+esc(text)+'</span>','data-cue="'+i+'" aria-pressed="false"');
    const cues=list(row.cues,(s,i)=>!goal||s[0]<p.solve?line(s,i):'');
    const answer=goal?'<details class="stillAnswer"><summary>核对演算和判断</summary>'+verdict(p)+
      list(row.cues,(s,i)=>s[0]>=p.solve?line(s,i):'')+'</details>':'';
    return (cues?'<p>点字幕看对应画面</p>'+cues:'')+answer
  }
  function show(i,t){
    if(i<0||i>=rows.length)return;
    const row=rows[index=i],node=row.node;
    select.value=String(i);
    const code=id!=='00'&&/^\d+(?:\.\d+)*$/.test(node?.code)?node.code+' · ':'';
    const part=node&&row.kind!=='summary'&&row.kind!=='recap'?node.title+' · ':'';
    find('.stillMeta').textContent=(i+1)+' / '+rows.length+'　'+code+part+label(row);
    heading.textContent=row.title;
    find('.stillWhy').textContent=row.why;
    find('.stillNotes').innerHTML=notes(row);
    find('.stillMarks').replaceChildren();
    find('.stillLines').innerHTML=lines(row);
    const answer=find('.stillAnswer');
    if(answer){
      answer.open=t!=null&&t>=row.panel.solve;
      answer.ontoggle=()=>{
        if(!isOpen()||!dialog.contains(answer))return;
        const p=row.panel;
        if(answer.open&&frame<p.solve)paint((p.review+p.end)/2);
        if(!answer.open&&frame>=p.solve)paint(row.frame)
      }
    }
    key('prev').disabled=i===0;key('next').disabled=i===rows.length-1;
    paint(t??row.frame);
    zoom(1);
    read.scrollTop=find('.stillBody').scrollTop=0;
    if(document.activeElement?.disabled)focus(heading);
  }
  function open(){
    // 错题补讲本身就在对话框中。允许在它里面读图，保留原先的答题状态。
    if([...document.querySelectorAll('dialog[open]')].some(el=>!el.contains(screen)))return;
    pause();origin=position();drag=null;
    pen??=TicketMovie.painter(null,null,false,art??(id==='00'?window.RouteWelcomeArt:null));
    back.querySelector('span').textContent=readOnly?'返回讲解':'返回 '+clock(origin);
    back.title=readOnly?'返回文字讲解':'回到暂停处，保留原进度';
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    show(rows.findLastIndex(r=>r.at<=origin),origin);focus(heading)
  }
  function close(restore=true){
    if(!isOpen())return;
    drag=null;
    if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');
    pane.replaceChildren();
    if(restore)focus(focusAfter())
  }
  bind(select,'change',()=>show(+select.value));
  bind(dialog,'cancel',e=>{e.preventDefault();close()});
  bind(dialog,'click',e=>{
    const el=e.target.closest('button[data-still]');if(!el||!isOpen())return;
    e.stopPropagation();
    const k=el.dataset.still;
    if(k==='back')close();
    if(k==='prev'||k==='next')show(index+(k==='prev'?-1:1));
    if(k==='play'&&!readOnly){close();seek(playFrom,true)}
    if(k==='cue'){
      const j=+el.dataset.cue,[a,b]=rows[index].cues[j];
      paint((a+b)/2,j);
      // 在竖屏上字幕常在画面下方。定位后把画面带回视口。
      find('.stillBody').scrollTop=0;
    }
    if(/^[1-4]$/.test(k))zoom(+k)
  });
  bind(dialog,'keydown',e=>{
    e.stopPropagation();
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      if(e.target===select&&typeof dialog.showModal==='function')return;
      e.stopPropagation();e.preventDefault();close();return
    }
    if(e.target!==select&&(e.target!==pane||scale===1)&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));
      if(!dialog.contains(document.activeElement))focus(heading)
    }
    if(e.key==='Tab'&&typeof dialog.showModal!=='function'){
      const els=[...dialog.querySelectorAll('select,button:not(:disabled),summary,[tabindex="0"]')].filter(el=>el.matches('summary')||!el.closest('details:not([open])'));
      if(!els.includes(e.target)||e.target===(e.shiftKey?els[0]:els.at(-1))){
        e.preventDefault();focus(e.shiftKey?els.at(-1):els[0])
      }
    }
  });
  bind(pane,'pointerdown',e=>{
    if(scale===1||e.button!==0||e.pointerType!=='mouse')return;
    drag={x:e.clientX+pane.scrollLeft,y:e.clientY+pane.scrollTop,id:e.pointerId};
    pane.setPointerCapture?.(e.pointerId);focus(pane);e.preventDefault()
  });
  bind(pane,'pointermove',e=>{
    if(drag&&drag.id===e.pointerId){pane.scrollLeft=drag.x-e.clientX;pane.scrollTop=drag.y-e.clientY}
  });
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])bind(pane,evt,()=>{drag=null});
  return {open,close,isOpen}
}
function shortPlayer({film,screen,art,icon,clock,pause,seek,position,readOnly=false}){
  // 短片可能位于正课的答题框里，也可能由同一播放器从 Canvas 切换到 MP4。
  // 读图只取当前片段自己的局部时间。首次点开时再建立镜头列表、矢量图和键盘焦点。
  const openButton=document.createElement('button');
  openButton.className='stillOpen clipStill';
  openButton.type='button';
  openButton.setAttribute('aria-haspopup','dialog');
  openButton.setAttribute('aria-label',readOnly?'逐步看图':'看清这一步，暂停并逐步看图');
  openButton.title=readOnly?'逐步看图':'看清这一步 (V)';
  openButton.innerHTML=icon('search',16)+'<span class="stillLong">逐步看图</span><span class="stillShort">看图</span>';
  const expand=screen.querySelector('.lensExpand');
  if(expand)expand.before(openButton);
  else (screen.querySelector('.varyControls')||screen).append(openButton);
  const bindings=new AbortController();
  let reader;
  function open(){
    reader??=build({film,screen,art,icon,clock,pause,seek,position,readOnly,
      focusAfter:()=>screen.querySelector('.lensCanvas')||openButton,
      bind:(el,event,fn)=>el.addEventListener(event,fn,{signal:bindings.signal})});
    reader.open()
  }
  openButton.onclick=open;
  return {open,isOpen:()=>!!reader?.isOpen(),destroy(){
    reader?.close(false);bindings.abort();openButton.remove();screen.querySelector('.stillDialog')?.remove();reader=null;
  }}
}
window.RouteStill={plan,chain,notes,verdict,build,shortPlayer};
})();
