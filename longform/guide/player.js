'use strict';
const $=id=>document.getElementById(id);
const db=JSON.parse($('catalog').textContent);
const {films,steps,caps,covers,ref,tasks,proc,outline,high,exams,pages}=db;
const txt=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const pad=n=>String(n).padStart(2,'0');
function clock(t,round=false){
 const s=(round?Math.round:Math.floor)(Math.max(0,t)/1000);
 return (s>=3600?pad(Math.floor(s/3600))+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)
}
const hms=(t)=>clock(t,true);
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const sum=items=>items.reduce((h,c)=>h+c,0);
const filmNum=n=>n?'第 '+n+' 章':'宣传片';
const label=n=>n?filmNum(n)+'　'+films[n].title:'找回那一分';
const played=(n,t)=>'data-film="'+n+'" data-start="'+Math.round(t)+'"';
const at=(code)=>{const [n,i]=ref[code];return [n,films[n].cues[i][0]]};
const codeTitle=code=>{const [n,i]=ref[code];return films[n].units[i-1][1]};
const getState=()=>{
 try{const token=localStorage.getItem('zx.longform.v1');if(token)return JSON.parse(token)}catch(e){}
 return {};
};
const state=Object.assign({positions:{},chosen:1,stars:[],rate:1,marks:{},question:{},pauseAt:false},getState());
function save(){
 try{localStorage.setItem('zx.longform.v1',JSON.stringify(state));return true}catch(e){return false}
}
// Early volumes went straight from the lecture to the three-question review.
// Keep locations in the review and the pullback attached to the same material.
if(!state.edition){
 const shift=(n,t)=>{
  const f=films[n];
  if(!f||!f.n||!Number.isFinite(t))return t;
  const start=f.cues.at(-3)[0],review=f.cues.at(-2)[0];
  return t<start?t:Math.min(f.duration,t+review-start)
 };
 for(const n of Object.keys(state.positions))state.positions[n]=shift(n,state.positions[n]);
 state.stars=state.stars.map(([n,t,caption])=>[n,shift(n,t),caption]);
 state.edition=2;
 save();
}
const v=$('v');
const valid=films.map(f=>f.n).filter(n=>!db.include||db.include.includes(n));
const hasFilm=n=>valid.includes(n);
const volume=db.include?'第 '+valid[0]+' 至 '+valid.at(-1)+' 章':'';
const available=c=>hasFilm(ref[c][0]);
const savedSpots=()=>state.stars.map((row,id)=>[...row,id]).filter(([n])=>hasFilm(n));
if(volume){
 $('find').placeholder='查本辑的考点、字幕或教材页码';
 document.querySelector('.about h3').textContent='本辑收录'+volume;
}
let active=valid.includes(state.chosen)?state.chosen:valid[0];
let cue=-1,line=-1,chapter=-1,follow=true,mode='all',pending=null,startAt=0,oldPos=-1;
let focusTopic='',topicPart=0,filterScope='all',filterExam='全部',examYear='全部',ittoGroup='全部',ittoChap=0,examLimit=24;
let practice={type:'review',n:0,index:0,show:false,choice:-1,feedback:'',done:false};
const stops=db.stops;
const beforeAnswer=new Map(Object.values(stops).flat().map(([,end,id])=>[tasks[id][0]+'-'+tasks[id][1],[end,id]]));
let stopTimer=0,stopped=-1,duringQuestion=false;
function nearest(array,t){
 let l=0,h=array.length;
 while(l+1<h){
  const mid=(l+h)>>1;
  if(array[mid][0]<=t)l=mid;else h=mid
 }
 return l
}
function keepVisible(parent,item,center=false){
 if(!item)return;
 const a=parent.getBoundingClientRect(),b=item.getBoundingClientRect();
 if(center||b.top<a.top||b.bottom>a.bottom)parent.scrollTop+=b.top-a.top-(a.height-b.height)/2;
}
const cleanTime=t=>Math.max(0,Math.min(films[active].duration-250,Math.round(t)||0));
function jumpToPlayer(){
 const y=$('watch').getBoundingClientRect();
 if(y.top<0||y.bottom>window.innerHeight+80)document.querySelector('.title').scrollIntoView({block:'start'})
}
function drawHeader(){
 const f=films[active];
 $('series').textContent=active?'信息系统项目管理师 · 教程第 4 版'+(volume?' · '+volume:''):'知序 · 软考高级研习室';
 $('episode').textContent=label(active);
 $('filmAbout').innerHTML='<b>'+txt(active?f.story:'网站宣传片')+'</b>　'+hms(f.duration)+'　·　'+f.cues.length+' 个书签';
 $('raw').href=f.file;$('alt').href=f.file;$('sub').href=f.sub;
 const sheet=active?active+2:39;
 $('paper').href='学习手册.pdf#page='+sheet;
 $('paper').title='打开学习手册第 '+sheet+' 页';
 $('paper').textContent=active?'学习手册':'赶工练习';
 $('spot').textContent=active?'网站宣传片':'回到课程';
 $('review').hidden=!active;
 $('chapterHead').textContent=active?'本章目录':'宣传片目录';
 const points=f.cues.map(()=>({marker:'',clips:[]}));
 for(const [index,flag] of Object.entries(f.flags||{})){
   const [t,name,,,i]=steps[active][index];
   if(flag.key){
     const [topic,note]=f.highlights[flag.key-1];
     points[i].marker='<b class="flag" title="'+txt(topic+'　'+note)+'">重点 '+flag.key+'</b>';
   }
   if(flag.topic){
     points[i].clips.push('<button class="caseJump" data-step="'+index+'" '+played(active,t)+' title="'+txt(high[flag.topic-1][0])+'"><time>'+clock(t)+'</time><span><b>案例高频</b>'+txt(name)+'</span></button>');
   }
 }
 $('cues').innerHTML=f.cues.map(([ms,title],i)=>{
   const u=f.units?.[i-1];
   const sub=u?(u[4]?'第 '+u[4]+(u[4]===u[5]?'':'–'+u[5])+' 页　':'')+(u[6]===u[1]?u[7]:u[6]):i===0?f.hook:i===f.cues.length-1?f.answer:'';
   return '<div class="cueGroup"><button '+played(active,ms)+' data-cue="'+i+'"><time>'+clock(ms)+'</time><span>'+points[i].marker+txt(title)+(sub?'<small>'+txt(sub)+'</small>':'')+'</span></button>'+points[i].clips.join('')+'</div>'
 }).join('');
 $('cues').scrollTop=0;
 $('lines').innerHTML='';
 if(!$('transcript').hidden)drawTranscript();
 document.title=label(active)+' · 小签的项目课';
}
function drawTranscript(){
 $('lines').innerHTML=caps[active].map(([ts,str],i)=>'<button '+played(active,Math.max(0,ts-145))+' data-caption="'+i+'"><time>'+clock(ts)+'</time><span>'+txt(str)+'</span></button>').join('');
 line=-1;
}
function sync(t,force=false){
 if(!Number.isFinite(t))return;
 const time=Math.max(0,t),f=films[active];
 const b=nearest(f.cues,time+2);
 if(force||cue!==b){
  const nav=$('cues'),item=nav.children[b].firstElementChild;
  nav.children[cue]?.firstElementChild.removeAttribute('aria-current');
  cue=b;
  item.setAttribute('aria-current','true');
  if(force||!nav.matches(':hover, :focus-within'))keepVisible(nav,item,force);
 }
 const k=nearest(steps[active],time+2);
 const row=steps[active][k];
 const gate=beforeAnswer.get(active+'-'+row[0]);
 const reading=!!gate&&time<gate[0];
 if(force||k!==chapter||reading!==duringQuestion){
   const nav=$('cues');
   nav.querySelector('.caseJump[aria-current]')?.removeAttribute('aria-current');
   const target=nav.querySelector('[data-step="'+k+'"]');
   if(target){
     target.setAttribute('aria-current','step');
     if(force||!nav.matches(':hover, :focus-within'))keepVisible(nav,target,force)
   }
   chapter=k;
   duringQuestion=reading;
   const flag=f.flags?.[k];
   const prefix=(flag?.key?'重点 '+flag.key+'　':'')+(flag?.topic?'案例高频　':'');
   $('line').textContent=prefix+(active&&row[4]&&row[2]!=='review'?row[3]+'　':'')+
     (reading?kind[row[2]]+' · 先想一想':row[1]);
   $('line').title=$('line').textContent;
 }
 if(!$('transcript').hidden){
  const id=nearest(caps[active],time+4);
  if(force||line!==id){
   const lines=$('lines'),item=lines.children[id];
   lines.children[line]?.removeAttribute('aria-current');line=id;
   item.setAttribute('aria-current','true');
   if(follow&&(force||!lines.matches(':hover, :focus-within')))keepVisible(lines,item,force);
  }
 }
 const exists=state.stars.some(s=>s[0]===active&&Math.abs(s[1]-time)<1400);
 $('mark').textContent=exists?'已记下 ✓':'＋ 记下这里';
 $('mark').setAttribute('aria-pressed',exists);
 const pos=state.positions[active];
 $('resume').hidden=!(pos>=8000&&pos<f.duration-3000&&time<2000&&v.paused);
 if(!$('resume').hidden)$('resume').textContent='续播 '+clock(pos);
}
function restoreRate(){
 const rate=Number(state.rate);
 try{v.playbackRate=rate;v.defaultPlaybackRate=rate;$('rate').value=rate}catch(e){}
}
function playSafe(){
 const now=v.play();
 if(now?.catch)now.catch(e=>{if(!['AbortError','NotAllowedError','NotSupportedError'].includes(e.name))console.warn(e)})
}
function load(n,ms,autoplay=true,scroll=true){
 if(!hasFilm(n))return;
 clearStop();
 $('complete').hidden=true;
 const f=films[n],changed=!v.hasAttribute('src')||active!==n;
 if(changed){
  v.pause();
  active=n;state.chosen=n;save();
  line=-1;cue=-1;chapter=-1;oldPos=-1;
  $('warning').hidden=true;
  v.poster='封面/'+f.file.split('/').pop().replace('.mp4','.jpg');
  v.setAttribute('aria-label',label(n));
  v.src=f.file;
  drawHeader();
 reflectStops();
 }
 startAt=cleanTime(ms);
 sync(startAt,true);
 if(v.readyState>=1){v.currentTime=startAt/1000;pending=null}
 else if(autoplay)pending=startAt;
 else pending=null;
 restoreRate();
 if(autoplay)playSafe();
 if(scroll)jumpToPlayer();
 if(mode==='all')updateTile();
}
function skip(n){
 const t=cleanTime(1000*v.currentTime+n*1000);
 if(v.readyState>=1){v.currentTime=t/1000;sync(t,true)}
 else load(active,t,true,false)
}
function saveProgress(force){
 if(pending!==null||v.readyState<1||v.error)return;
 const t=Math.round(v.currentTime*1000);
 if(!force&&Math.abs(t-oldPos)<4500)return;
 if(t<1900&&state.positions[active]>8000&&!v.ended)return;
 oldPos=t;
 state.positions[active]=v.ended?films[active].duration:t;
 if(v.ended)state.marks[active]=true;
 state.chosen=active;
 save();
 if(mode==='all')updateTile();
}
v.addEventListener('loadedmetadata',()=>{
 restoreRate();
 if(pending!==null){const t=pending;pending=null;v.currentTime=t/1000;sync(t,true)}
});
v.addEventListener('timeupdate',()=>{
 if(pending!==null)return;
 sync(v.currentTime*1000);
 checkStop();
 if(!v.paused)saveProgress(false);
});
v.addEventListener('error',()=>{
 const f=films[active];
 $('warning').hidden=false;
 $('why').textContent='请确认已经解压全部文件，且本页旁有「'+f.file+'」。也可以用本地播放器按右侧时间定位。';
});
v.addEventListener('pause',()=>saveProgress(true));
v.addEventListener('play',()=>{$('complete').hidden=true;$('think').hidden=true});
v.addEventListener('seeking',clearStop);
for(const event of ['playing','seeked','ratechange'])v.addEventListener(event,checkStop);
v.addEventListener('pause',()=>clearTimeout(stopTimer));
v.addEventListener('seeked',()=>{if(!v.ended)$('complete').hidden=true});
v.addEventListener('ended',()=>{
 if(!v.ended)return;
 saveProgress(true);
 const next=valid.find(n=>n>active);
 $('completed').textContent=active?'已到第 '+active+' 章片尾':'已到宣传片片尾';
 $('again').textContent=active?'再看回顾':'重看开场';
 $('forward').textContent=next?'接着看第 '+next+' 章':'复习本章三问';
 $('complete').hidden=false;
});
$('again').onclick=()=>load(active,active?films[active].cues.at(-1)[0]:0,true,false);
$('forward').onclick=()=>{
 const next=valid.find(n=>n>active);
 if(next)load(next,0,true,false);
 else $('review').click()
};
$('review').onclick=()=>{
 const first=tasks.findIndex(row=>row[0]===active&&row[3]==='review');
 if(first>=0)focusedQuiz(first)
};
v.addEventListener('canplay',()=>{$('warning').hidden=true});
window.addEventListener('pagehide',()=>saveProgress(true));
$('rate').onchange=()=>{state.rate=Number($('rate').value);restoreRate();save()};
$('back').onclick=()=>skip(-10);
$('next').onclick=()=>skip(10);
$('resume').onclick=()=>load(active,state.positions[active]||0,true,false);
$('locate').onclick=()=>keepVisible($('cues'),$('cues').querySelector('.caseJump[aria-current]')||$('cues').children[cue].firstElementChild,true);
$('captionBtn').onclick=()=>{
 const show=$('transcript').hidden;
 $('transcript').hidden=!show;
 $('captionBtn').setAttribute('aria-expanded',show);
 $('captionBtn').textContent=show?'收起字幕':'读字幕';
 if(show){drawTranscript();sync(v.currentTime*1000,true)}
};
$('follow').onclick=()=>{
 follow=!follow;
 $('follow').textContent='跟随播放'+(follow?' ✓':'');
 $('follow').setAttribute('aria-pressed',follow);if(follow)sync(v.currentTime*1000,true)
};
$('spot').onclick=()=>{
 const dest=active===0?(valid.includes(state.lastChapter)?state.lastChapter:(valid.find(n=>n>0)||0)):0;
 if(active>0)state.lastChapter=active;
 load(dest,0,true)
};
$('mark').onclick=()=>{
 const t=cleanTime(v.currentTime*1000);
 const at=state.stars.findIndex(a=>a[0]===active&&Math.abs(a[1]-t)<1400);
 if(at>=0)state.stars.splice(at,1);else state.stars.unshift([active,t,steps[active][nearest(steps[active],t)][1]]);
 save();sync(t);drawNav();if(mode==='stars')renderBrowse()
};
$('how').onclick=$('how2').onclick=()=>$('info').showModal();
$('hideHelp').onclick=()=>$('info').close();
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-film]');
 if(btn){hideResults();load(+btn.dataset.film,+btn.dataset.start,true,!btn.hasAttribute('data-cue')&&!btn.hasAttribute('data-caption'))}
 if(!e.target.closest('.search'))hideResults()
});
function jump(code,name){
 const [n,t]=at(code);
 if(!hasFilm(n))return '';
 return '<button class="smallaction" '+played(n,t)+' title="'+txt(label(n)+'　'+codeTitle(code))+'">'+txt(name||code+' '+codeTitle(code))+'　'+clock(t)+'</button>';
}
function clip(n,ts,title,extra=''){
 if(!hasFilm(n))return '';
 return '<button class="clip" '+played(n,ts)+'><span>'+txt(title)+'</span><time>'+txt(extra||('第 '+n+' 章'))+'　'+clock(ts)+' ▶</time></button>';
}
function entry(n,i){const row=steps[n][i];return clip(n,row[0],row[1])}
function header(title,note,filter=''){
 return '<div class="bhead"><div><h2 id="browseTitle">'+txt(title)+'</h2><p>'+txt(note)+'</p></div>'+(filter?'<div class="filters">'+filter+'</div>':'')+'</div>'
}
function btn(label,action,id,pressed=null,cls='pill'){
 return '<button class="'+cls+'" data-action="'+action+'" data-id="'+txt(id)+'"'+(pressed===null?'':' aria-pressed="'+pressed+'"')+'>'+txt(label)+'</button>'
}
function select(label,key,opts,match){
 return '<select aria-label="'+txt(label)+'" data-filter="'+key+'">'+opts.map(x=>'<option value="'+txt(x[0])+'"'+(String(match)===String(x[0])?' selected':'')+'>'+txt(x[1])+'</option>').join('')+'</select>'
}
function updateTile(){
 if(mode!=='all')return;
 for(const el of document.querySelectorAll('.tile')){
   const n=+el.dataset.film,t=state.positions[n]||0;
   el.classList.toggle('playing',active===n);
   const now=active===n?'当前选集　':'';
   el.querySelector('.duration').textContent=now+(t>=films[n].duration-3000?'已到片尾':t>7000?'上次 '+clock(t):'');
   el.querySelector('.progress i').style.width=Math.min(100,t*100/films[n].duration)+'%';
 }
}
const areas=[['all','全部'],['1-5','信息系统'],['6-7','基础与立项'],['8-17','十大知识领域'],['18-21','绩效与方法'],['22-24','组织与法规']];
function allChapters(){
 const selected=films.filter(f=>f.n>0&&hasFilm(f.n)&&(filterScope==='all'||(f.n>=+filterScope.split('-')[0]&&f.n<=+filterScope.split('-')[1])));
 const total=sum(selected.map(f=>f.duration));
 const areaOptions=areas.filter(([id])=>id==='all'||valid.some(n=>n>0&&n>=+id.split('-')[0]&&n<=+id.split('-')[1]));
 const head=header(selected.length+' 章 · '+hms(total), volume?'本辑包含'+volume+'。手册保留全书索引，播放和自测只列出本辑内容。':'每章一部动画，按教材顺序学习，或从一个问题开始。',areaOptions.length>2?select('按主题选课','scope',areaOptions,filterScope):'');
 return head+'<div class="tiles">'+selected.map(f=>{
  const n=f.n;
  return '<button class="tile" '+played(n,0)+'>'+
   '<span class="poster"><img src="'+covers[n]+'" alt="" width="544" height="306" loading="lazy"><time>'+hms(f.duration)+'</time></span>'+
   '<span class="progress"><i></i></span><span class="info"><strong>'+pad(n)+'　'+txt(f.title)+'</strong><small>'+txt(f.hook)+'</small><span class="duration"></span></span></button>'
 }).join('')+'</div>'+(hasFilm(0)?'<div class="wall" style="margin-top:20px"><button class="row" '+played(0,0)+'><img loading="lazy" alt="" src="'+covers[0]+'"><span><b>找回那一分</b><span class="muted">网站宣传片 · 10 分钟</span></span></button><div class="row"><a class="pill" href="开场15秒.mp4">只看开场 15 秒</a><button class="go" '+played(0,0)+'>播放全片</button></div></div>':'');
}
function examBlock(idx){
 const [year,batch,subject,title,codes,source]=exams[idx];
 return '<article class="item"><div class="row"><span class="tag">'+year+' '+txt(batch)+'</span><span class="badge">'+txt(subject)+'</span>'+(year===2022?'<span class="tiny">旧大纲时期</span>':'')+'</div><h3 style="margin:12px 0">'+txt(title)+'</h3><div class="row">'+codes.map(c=>jump(c)).join('')+'</div><p class="tiny">'+txt(source)+'</p></article>'
}
function pastExams(){
 const validRows=exams.map((v,i)=>i).filter(i=>exams[i][4].some(available)&&(examYear==='全部'||+examYear===exams[i][0])&&(filterExam==='全部'||exams[i][2]===filterExam));
 const selectors=select('年份','year',['全部',2026,2025,2024,2023,2022].map(y=>[y,y==='全部'?'所有年份':y+' 年']),examYear)+
   select('科目','exam',['全部','综合知识','案例分析','论文'].map(k=>[k,k==='全部'?'所有科目':k]),filterExam);
 return header('历年考点 · '+validRows.length+' 条','2022–2026 年的公开整理与回忆样本，点击相关小节复习。2022 年适用旧大纲。',selectors)+
 (validRows.length?'<div class="blocks">'+validRows.slice(0,examLimit).map(examBlock).join('')+'</div>'+
 (validRows.length>examLimit?btn('再看 '+Math.min(24,validRows.length-examLimit)+' 条','expand','',null,'pill more'):''):'<div class="empty panel">此组合暂无样本，请换一个年份或科目。</div>')
}
function focuses(){
 return header('13 个高频主题','根据 58 条案例分析记录整理。一个样本可归入多组，仅作复习参考。'+(volume?'保留全书要点，仅本辑可跳转。':''))+'<div class="blocks">'+high.map(([h,note,pit,ids,picks],i)=>
  '<article class="item"><div class="row"><span class="tag">'+pad(i+1)+'</span><h3>'+txt(h)+'</h3><span class="tiny">'+ids.length+' 条案例</span></div>'+
  '<p>'+txt(note)+'</p><div class="warning"><b>易错处　</b>'+txt(pit)+'</div>'+picks.map(([n,index])=>entry(n,index)).join('')+
  '<details><summary>对应的历年记录</summary>'+ids.map(j=>{
   const [y,b,sub,t,c]=exams[j];
   return '<p>'+y+' '+txt(t)+(y===2022?'（旧大纲）':'')+'</p><div class="row">'+c.map(k=>jump(k,k)).join('')+'</div>'
  }).join('')+'</details></article>').join('')+'</div>'
}
function processes(){
 const g=['全部',...new Set(proc.map(row=>row[2]))].map(n=>[n,n==='全部'?'全部过程组':n]);
 const pick=select('过程组','group',g,ittoGroup)+select('知识领域','domain',[[0,'十大知识领域'],...films.slice(8,18).map(f=>[f.n,f.title])],ittoChap);
 const hits=proc.map((r,i)=>i).filter(i=>(ittoGroup==='全部'||proc[i][2]===ittoGroup)&&(!ittoChap||proc[i][0].startsWith(ittoChap+'.')));
 const cards=hits.map(i=>{
  const [code,h,group,tools,tip,ex]=proc[i];
  return '<article class="item"><div class="row"><span class="tag">'+pad(i+1)+'</span><h3>'+txt(h)+'</h3><span class="badge">'+txt(group)+'</span><span class="tiny">'+code+'　'+txt(films[+code.split('.')[0]].title)+'</span></div><p>'+txt(ex)+'</p>'+
   '<section class="details">'+tools.map((items,j)=>{
     const name=['输入','工具与技术','输出'][j];
     return '<div class="sheet"><details><summary>'+name+'</summary><p>'+txt(items)+'</p></details><div style="margin-top:10px">'+jump(code+'.'+(j+1),'回看 '+code+'.'+(j+1))+'</div></div>'
   }).join('')+'</section>'+(tip?'<p class="notesummary">'+txt(tip)+'</p>':'')+'</article>'
 }).join('');
 return header('管理过程 · '+hits.length+' 项','先看情境，试着默写三列。展开标题核对一级条目。'+(volume?'保留全书清单，本辑有讲解的条目附时间。':'点击时间回看片中讲解。'),pick)+(cards||'<div class="empty panel">这个过程组在该知识领域没有对应项。</div>')
}
function byOutline(){
 const groups=new Map();
 for(const [name,refs] of outline){
   if(!refs.some(available))continue;
   const n=+name.split(/[. ]/)[0];
   if(!groups.has(n))groups.set(n,[]);
   groups.get(n).push([name,refs]);
 }
 return header('考试大纲 · '+sum([...groups.values()].map(a=>a.length))+' 条','按 2023 版考纲编号排列。一个考纲条目可对应多个教材小节。')+
 [...groups.entries()].map(([n,items])=>{
   const title=n<=24?label(n):n===25?'补充 · 职业道德规范':'补充 · 专业英语';
   return '<details class="item"'+(n===active?' open':'')+'><summary>'+txt(title)+'　<span class="tiny" style="display:inline">'+items.length+' 条</span></summary>'+items.map(([name,refs])=>'<section class="sheet" style="margin-top:12px"><b>'+txt(name)+'</b><div class="row" style="margin-top:6px">'+refs.map(c=>jump(c)).join('')+'</div></section>').join('')+'</details>'
 }).join('');
}

const kind={review:'三问快测',field:'考点加练',check:'随堂选择',test:'情境判断',desk:'情境简答',process:'过程案例',goal:'绩效域演算'};
function clearStop(){
 clearTimeout(stopTimer);stopped=-1;$('think').hidden=true
}
function reflectStops(){
 const button=$('pauseAt');
 button.hidden=!active;
 button.setAttribute('aria-pressed',String(state.pauseAt));
 button.textContent=state.pauseAt?'遇题暂停 ✓':'遇题暂停'
}
function checkStop(){
 clearTimeout(stopTimer);
 if(!state.pauseAt||!active||pending!==null||v.paused||v.seeking||v.ended||v.readyState<2)return;
 const time=v.currentTime*1000;
 const row=stops[active].find(([,end,id])=>time<end-45&&id!==stopped);
 if(!row)return;
 const [point,,id]=row;
 const delay=(point-time)/Math.max(.25,v.playbackRate);
 // Use the media clock on each callback so buffering cannot bring a pause forward.
 if(delay>2){
   if(delay<1200)stopTimer=setTimeout(checkStop,Math.ceil(delay));
   return
 }
 stopped=id;v.pause();sync(time,true);presentQuestion(id);
}
function presentQuestion(id){
 const [, ,code,k,,question,options,correct,answer,why]=tasks[id];
 const area=$('thinkActions'),result=$('thinkResult');
 $('thinkLabel').textContent=code+'　'+kind[k];
 $('thinkQuestion').textContent=question;
 result.replaceChildren();area.replaceChildren();
 function choice(label,handler){
   const el=document.createElement('button');
   el.type='button';el.textContent=label;el.onclick=handler;
   area.append(el);return el
 }
 function record(value){
   state.question[id]=value;save();
   if(mode==='quiz')renderBrowse()
 }
 function respond(at){
   const auto=options.length>0,ok=at===correct;
   const heading=document.createElement('strong');
   heading.textContent=auto?((ok?'答对了':'再想一步')+'　'+String.fromCharCode(65+correct)+'　'+options[correct]):'参考答案';
   result.append(heading,auto?(k==='test'?answer:why):answer);
   if(k==='field'){
      const detail=document.createElement('p');
      detail.textContent=why;result.append(detail)
   }
   if(auto){
     [...area.children].forEach((b,j)=>{
       b.disabled=true;
       if(j===correct){b.className='right';b.textContent+='　✓'}
       else if(j===at){b.className='wrong';b.textContent+='　×'}
     });
     record(ok?'good':'redo')
   }else{
     area.replaceChildren();
     for(const [value,label] of [['good','已掌握'],['redo','再练一次']]){
       const b=choice(label,()=>{
         record(value);
         for(const option of area.children)option.setAttribute('aria-pressed',String(b===option))
       });
       b.setAttribute('aria-pressed',String(state.question[id]===value))
     }
   }
 }
 if(options.length)options.forEach((s,j)=>choice(String.fromCharCode(65+j)+'　'+s,()=>respond(j)));
 else choice('核对答案',()=>respond(-1));
 $('think').hidden=false;
}
$('pauseAt').onclick=()=>{
 state.pauseAt=!state.pauseAt;save();reflectStops();
 if(state.pauseAt)checkStop();
 else{
   const resume=!$('think').hidden;
   clearStop();
   if(resume)playSafe()
 }
};
$('explain').onclick=playSafe;
function pool(){
 const ids=tasks.map((q,i)=>i).filter(i=>
  hasFilm(tasks[i][0])&&(!practice.n||tasks[i][0]===practice.n)&&
  (practice.type==='all'||practice.type===tasks[i][3]||(practice.type==='redo'&&state.question[i]==='redo'))
 );
 if(practice.type==='goal')return ids.sort((a,b)=>tasks[a][4].localeCompare(tasks[b][4]));
 return ids.sort((a,b)=>tasks[a][0]-tasks[b][0]||tasks[a][1]-tasks[b][1]);
}
function focusedQuiz(id){
 const p=tasks[id];practice.n=p[0];practice.type=p[3];
 practice.index=pool().indexOf(id);practice.show=false;practice.choice=-1;practice.done=false;practice.feedback='';
 setMode('quiz',true);
}
function questions(){
 const types=Object.entries(kind).filter(([k])=>tasks.some(q=>q[3]===k&&hasFilm(q[0])));
 const opt=select('练习类型','type',[...types,['redo','再练一次'],['all','所有题型']],practice.type)+
 select('练习章节','chapter',[[0,'全部章节'],...films.slice(1).filter(f=>hasFilm(f.n)).map(f=>[f.n,label(f.n)])],practice.n);
 let items=pool();
 if(practice.type==='redo'&&practice.show&&practice.visible!==undefined&&!items.includes(practice.visible)){
   items=items.slice();items.splice(practice.index,0,practice.visible)
 }
 const head=header('片中自测 · '+items.length+' 题','先想好答案，再看讲解。需要再练的题会自动汇总。',opt);
 if(!items.length)return head+'<div class="empty panel">这组暂时没有待练习的题。换个题型或章节试试。</div>';
 const ix=practice.index=Math.min(items.length-1,Math.max(practice.index,0)),id=practice.visible=items[ix];
 const [n,t,code,k,title,question,options,correct,ans,why]=tasks[id];
 const shown=practice.show,saved=state.question[id];
 const result=practice.choice;
 const graded=shown&&options.length>0;
 const response=graded?(result===correct?'答对了':'再想一步'):'参考答案';
 const answer=options.length?'选 '+String.fromCharCode(65+correct)+'　'+txt(options[correct]):txt(ans);
 const correction=shown?'<div class="answer" aria-live="polite"><h3>'+response+'　'+answer+'</h3>'+
  (k==='test'?'<p>'+txt(ans)+'</p>':'')+'<p>'+txt(why)+'</p><div class="row">'+
  '<button class="smallaction" '+played(n,t)+'>看这道题　'+clock(t)+'</button>'+jump(code,'回看 '+code)+'</div></div>':'';
 const controls=shown?'<div class="row">'+btn('再练一次','rank','redo',saved==='redo')+btn('已掌握','rank','good',saved==='good')+'</div>':'';
 const choices=options.length?options.map((option,j)=>{
  const status=shown&&j===correct?' correct':shown&&j===result?' wrong':'';
  return '<button class="option'+status+'" data-action="answer" data-id="'+j+'"'+(shown?' disabled':'')+'><b>'+String.fromCharCode(65+j)+'</b><span>'+txt(option)+(shown&&j===correct?'　✓':shown&&j===result?'　×':'')+'</span></button>'
 }).join(''):shown?'':btn('看答案与依据','show',id,null,'go');
 const size=(k)=>items.reduce((acc,key)=>acc+(state.question[key]===k?1:0),0);
 const count=size('good'),again=size('redo');
 const nav=items.map((idx,i)=>'<button class="'+(idx===id?'current ':'')+(state.question[idx]||'')+'" data-action="quiz" data-id="'+i+'" aria-label="第 '+(i+1)+' 题 '+(state.question[idx]==='good'?'已掌握':state.question[idx]==='redo'?'需再练':'未作答')+'"'+(idx===id?' aria-current="true"':'')+'>'+(i+1)+'</button>').join('');
 const testLabel='第 '+n+' 章　'+txt(title);
 return head+'<div class="mission"><article class="testcard"><div class="testTop"><span class="tag">'+testLabel+'</span><span class="count">'+(ix+1)+' / '+items.length+'</span></div>'+
 '<p class="prompt">'+txt(question)+'</p>'+choices+correction+controls+
 '<div class="footrow">'+btn('上一题','prev',ix,null,'pill')+btn('换一道','random',ix,null,'pill')+btn(ix===items.length-1?'回到第一题':'下一题','more',ix,null,'go')+'</div></article>'+
 '<aside class="item"><h3>本组记录</h3><p class="row"><span class="badge">已掌握 '+count+'</span><span class="warning">需再练 '+again+'</span></p><div class="listnav">'+nav+'</div><p class="tiny">选择题与判断题自动核对，其余请对照讲解自行判断。进度仅保留在本机浏览器。</p></aside></div>';
}
function bookmarks(){
 const spots=savedSpots();
 return header('我的标记 · '+spots.length+' 处','用播放器下方的「记下这里」保存一个时间点。')+
 (spots.length?spots.map(([n,t,h,i])=>'<article class="item"><div class="testTop"><span class="tag">'+txt(label(n))+'</span>'+btn('移除','remove',i,null,'smallaction')+'</div>'+clip(n,t,h,n?'第 '+n+' 章':'宣传片')+'</article>').join(''):'<div class="panel empty">还没有标记。遇到想再算一次的题，就把那一刻记下来。</div>');
}
const tabs=[['all','章节选课',allChapters],['high','高频主题',focuses],['itto','49 个过程',processes],['outline','考纲',byOutline],['exam','历年考点',pastExams],['quiz','自测',questions],['stars','我的标记',bookmarks]];
function drawNav(){
 const saved=savedSpots().length;
 $('nav').innerHTML=tabs.map(([id,l])=>btn(l+(id==='stars'&&saved?' '+saved:''),'mode',id,id===mode,'navitem')).join('')
}
function renderBrowse(){
 $('browse').innerHTML=tabs.find(t=>t[0]===mode)[2]();
 updateTile();
 if(mode==='quiz'){
  const box=document.querySelector('.listnav');
  if(box)keepVisible(box,box.querySelector('.current'),true)
 }
}
function setMode(id,shouldScroll){
 mode=id;
 if(id==='quiz'&&!v.paused)v.pause();
 drawNav();renderBrowse();
 const sel=$('nav').querySelector('[aria-pressed=true]');
 const bar=$('nav'),x=sel.getBoundingClientRect(),y=bar.getBoundingClientRect();
 if(x.left<y.left||x.right>y.right)bar.scrollLeft+=x.left-y.left-(y.width-x.width)/2;
 if(shouldScroll)bar.scrollIntoView({block:'start'})
}
function moveQuiz(to){
 const items=pool();
 practice.show=false;practice.choice=-1;
 practice.index=!items.length?0:(to%items.length+items.length)%items.length;
 renderBrowse();
}
function nextQuiz(amount){
 const current=practice.visible,items=pool();
 const pos=items.indexOf(current);
 moveQuiz(pos<0?practice.index+(amount===1?0:amount):pos+amount)
}
function grade(value){
 const id=practice.visible;
 state.question[id]=value;save()
}
$('nav').onclick=e=>{
 const el=e.target.closest('[data-id]');if(el)setMode(el.dataset.id,true)
};
$('browse').onclick=e=>{
 const a=e.target.closest('[data-action]');if(!a)return;
 const id=a.dataset.id,key=a.dataset.action;
 if(key==='expand'){examLimit+=24;renderBrowse();return}
 if(key==='remove'){state.stars.splice(+id,1);save();drawNav();renderBrowse();sync(v.currentTime*1000);return}
 const oldTop=$('browse').getBoundingClientRect().top;
 if(mode!=='quiz')return;
 if(!v.paused)v.pause();
 if(key==='show'){practice.show=true;renderBrowse()}
 else if(key==='answer'){
  practice.choice=+id;practice.show=true;
  grade(+id===tasks[practice.visible][7]?'good':'redo');renderBrowse()
 }else if(key==='rank'){grade(id);renderBrowse()}
 else if(key==='quiz'){
  const removed=practice.type==='redo'&&practice.show&&!pool().includes(practice.visible);
  if(removed&&practice.index===+id)return;
  moveQuiz(+id-(removed&&practice.index<+id?1:0));
 }else if(key==='prev'||key==='more'){
  nextQuiz(key==='more'?1:-1)
 }else if(key==='random'){
  const len=pool().length;
  nextQuiz(len>1?1+Math.floor(Math.random()*(len-1)):1)
 }
 if(oldTop<0&&['quiz','prev','more','random'].includes(key))$('nav').scrollIntoView({block:'start'})
};
$('browse').onchange=e=>{
 const key=e.target.dataset.filter,s=e.target.value;
 if(key==='scope')filterScope=s;
 if(key==='year'){examYear=s;examLimit=24}
 if(key==='exam'){filterExam=s;examLimit=24}
 if(key==='group')ittoGroup=s;
 if(key==='domain')ittoChap=+s;
 if(key==='chapter'||key==='type'){
  practice[key==='chapter'?'n':'type']=key==='chapter'?+s:s;
  moveQuiz(0);return
 }
 renderBrowse()
};
function hideResults(){$('results').hidden=true}
const phrases={evm:'挣值',ev:'挣值',pv:'计划价值',ac:'实际成本',cpi:'成本绩效指数',spi:'进度绩效指数',wbs:'工作分解结构',eac:'完工估算',tcpi:'完工尚需绩效指数',sv:'进度偏差',cv:'成本偏差',emv:'期望货币价值',cco:'变更',ccb:'变更控制委员会',pert:'三点估算',cpm:'关键路径',ito:'过程',itto:'工具与技术',pmp:'项目管理',npv:'净现值',irr:'内部收益率',oa:'办公',pdf:'页码'};
let found=[],listed=0;
// Normalize painted labels once, not on each keystroke.
const visualIndex=Object.entries(db.visual).flatMap(([n,rows])=>rows.map(([i,delta,words])=>
  [+n,i,delta,words,words.map(norm)]
));
function buildHits(q){
 let hits=[];
 const seen=new Set();
 const put=(n,t,title,cat,score,taskId=null)=>{
  if(!hasFilm(n))return;
  const id=taskId===null?[n,t,cat].join('-'):'q'+taskId;
  if(seen.has(id))return;seen.add(id);
  hits.push({n,t,title,cat,score,taskId})
 };
 const clean=norm(q);
 if(!clean)return [];
 const pn=clean.match(/^(pdf|电子版?|印刷|p|第)?(\d{1,3})(?:页)?$/i);
 if(pn){
   const page=Number(pn[2])-(['pdf','电子','电子版'].includes(pn[1])?15:0);
   for(const [idx,c,str]of pages)if(idx===page){
    const [n,t]=at(c);
    put(n,t,c+' '+codeTitle(c)+' · '+str,'印刷第 '+page+' 页 · 关联小节',0)
   }
   if(page===332||page===333)put(0,steps[0][4][0],'同一道题在网站上的赶工实验','教材第 332–333 页 · 14 项活动',1)
   if(pn[1]||clean.endsWith('页')||hits.length)return hits;
 }
 const chap=clean.match(/^第?(\d{1,2})章$/);
 if(chap){
  const n=+chap[1];if(n>0&&n<films.length){
    films[n].cues.forEach(([t,name])=>put(n,t,name,'片内书签',0))
  }
  return hits
 }
 const keys=[...new Set([clean,phrases[clean]].filter(Boolean))];
 const test=arr=>keys.some(k=>norm(arr).includes(k));
 const code=clean.replace(/^第|节$/g,'');
 for(const f of films){
  const n=f.n;
  if(test(f.title+' '+f.story+' '+f.hook))put(n,0,f.story+' · '+f.hook,'开场',2);
  f.units?.forEach(([c,h,g,type,a,b,key,hook],i)=>{
   if(c===code||c.startsWith(code+'.')||test([c,h,g,key,hook].join(' '))){
    put(n,f.cues[i+1][0],c+' '+h+'　'+key,type+(a?' · 第 '+a+' 页':''),c===code?0:c.startsWith(code+'.')?1:4);
   }
  });
  steps[n].forEach(([t,h,k,c])=>{if(test(h))put(n,t,h,active===n?'本片讲解':'片段标题',2)});
 }
 for(const [h,codes]of outline)if(test(h))for(const c of codes){
  const [n,t]=at(c);
  put(n,t,h+'　'+codeTitle(c),'考纲 · '+c,4)
 }
 for(const [code,h,g,details]of proc)details.forEach((items,i)=>{
  if(test(items)||test(h)){
   const c=code+'.'+(i+1),[n,t]=at(c);
   put(n,t,h+' · '+['输入','工具与技术','输出'][i]+'　'+items,'管理过程 · '+c,5)
  }
 });
 high.forEach(([h,note,pit,ids,picks])=>{
  if(test(h+note+pit)){
   for(const [n,i]of picks)put(n,steps[n][i][0],steps[n][i][1],'高频 · '+h,1)
  }
 });
 exams.forEach(([y,b,k,h,ids])=>{
  if(test(h))for(const c of ids){const [n,t]=at(c);put(n,t,h,y+' 年 · '+k+' · '+c,6)}
 });
 tasks.forEach(([n,t,c,kind,name,quest],i)=>{
  if(test(quest)||test(name))put(n,t,quest,'自测 · '+c,8,i)
 });
 const painted=new Set();
 for(const [n,i,delta,words,index]of visualIndex){
   const match=index.findIndex(s=>keys.some(q=>s.includes(q)));
   if(match===-1)continue;
   const id=n+'/'+i;
   if(painted.has(id))continue;
   painted.add(id);
   const [start,h,,code]=steps[n][i];
   const chosen=words.filter((_,j)=>keys.some(k=>index[j].includes(k))).slice(0,3);
   put(n,Math.max(start,start+delta-430),chosen.join('　')+' · '+h,
       '画面文字'+(n?' · '+code:''),keys.includes(index[match])?3:6)
 }
 for(let n=0;n<caps.length;n++){
  const list=caps[n];
  list.forEach(([t,s],i)=>{
   const pair=s+(list[i+1]?.[1]||'');
   if(test(s))put(n,Math.max(0,t-140),s,'字幕',7);
   else if(test(pair)&&!test(list[i+1]?.[1]||''))put(n,Math.max(0,t-140),pair,'相邻字幕',7);
  })
 }
 return hits.sort((a,b)=>a.score-b.score||a.n-b.n||a.t-b.t)
}
function fillSearch(q,limit=18){
 const top=$('results').scrollTop;listed=limit;
 const items=found.slice(0,limit);
 $('results').innerHTML='<div class="trow"><strong>找到 '+found.length+' 处</strong><button class="smallaction" data-close>收起</button></div>'+
 items.map(({n,t,cat,title,taskId})=>'<button class="result" '+(taskId===null?played(n,t):'data-quiz="'+taskId+'"')+'>'+txt(title)+'<span>'+txt(filmNum(n)+' · '+cat+'　'+clock(t)+(taskId===null?'　▶':'　开始作答'))+'</span></button>').join('')+
 (found.length>limit?'<button class="pill more" data-more>再看 '+Math.min(28,found.length-limit)+' 处</button>':'')+
 (found.length?'':'<p>换一个词试试。印刷页码可查第 1–730 页，电子页码可查 PDF 16–745。</p>');
 $('results').hidden=false;
 $('results').scrollTop=limit>18?top:0;
}
function search(){
 const q=$('find').value.trim();
 if(!q){hideResults();return}
 found=buildHits(q);fillSearch(q)
}
function suggestions(){
 if($('find').value){search();return}
 $('results').innerHTML='<div class="trow"><strong>按教材、考点或字幕定位</strong><button class="smallaction" data-close>收起</button></div>'+
 '<div class="trow">'+['第 332 页','10.7.2','关键路径','挣值','数据安全','第 18 章','沟通渠道'].map(q=>'<button class="pill" data-search="'+txt(q)+'">'+txt(q)+'</button>').join('')+'</div>'+
 '<p>页码默认指印刷页。电子版请输入 PDF 加页码，例如 PDF 347。</p>';
 $('results').hidden=false;
}
let timeout;
$('find').addEventListener('input',e=>{
 clearTimeout(timeout);
 if(e.isComposing)return;
 timeout=setTimeout(search,120)
});
$('find').addEventListener('focus',suggestions);
$('find').addEventListener('click',()=>{if($('results').hidden)suggestions()});
$('findForm').onsubmit=e=>{e.preventDefault();clearTimeout(timeout);if($('find').value.trim())search();else suggestions();$('results').querySelector('button.result')?.focus()};
$('results').onclick=e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if('search'in d){$('find').value=d.search;search()}
 if('more'in d)fillSearch($('find').value,listed+28);
 if('close'in d){hideResults();$('find').blur()}
 if('quiz'in d){hideResults();focusedQuiz(+d.quiz)}
};
document.addEventListener('keydown',e=>{
 if($('info').open)return;
 if(e.key==='Escape'){clearTimeout(timeout);hideResults();$('find').blur()}
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.target.matches('input,select,textarea'))return;
 if(e.key==='/'){e.preventDefault();$('find').focus();$('find').select()}
});
const params=new URLSearchParams(location.hash.replace(/^#/,''));
if(params.has('chapter')&&valid.includes(+params.get('chapter')))active=+params.get('chapter');
$('spot').hidden=!hasFilm(0);
load(active,0,false,false);drawNav();renderBrowse();
if(params.has('section')&&Object.hasOwn(ref,params.get('section'))){
 const [n,ts]=at(params.get('section'));
 if(hasFilm(n))load(n,ts,true,false)
}
