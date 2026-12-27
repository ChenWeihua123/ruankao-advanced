'use strict';
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>Array.from(e.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const I=(k,z=18)=>`<svg class="icon i-${k}" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]||icons['circle']}</svg>`;
const uniq=a=>[...new Set(a)], pad=n=>String(n).padStart(2,'0'), duration=n=>pad(Math.floor(Math.round(n)/60))+':'+pad(Math.round(n)%60);
const dateKey=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
const pick=(list,num=0)=>list.length?list[((num%list.length)+list.length)%list.length]:null;
const shuffle=(array,seed)=>{let a=array.slice();for(let i=a.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sum=a=>a.reduce((x,y)=>x+y,0);
const avg=a=>a.length?sum(a)/a.length:0;
const pct=(a,b)=>b?Math.min(100,Math.round(a/b*100)):0;
function address(path='',tr=track){return '#'+tr+(path?'/'+path:'')}
function go(path='',tr=track){const hash=address(path,tr);if(location.hash===hash) render();else location.hash=hash}
function href(path,body,cls='',attr=''){return `<a href="${address(path)}" class="${cls}" ${attr}>${body}</a>`}
function ext(url,txt,cls='link'){return `<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(txt)} ${I('external-link',14)}</a>`}
const storageKey='zhixu-study-v1';
let saveProblem=false;
function initial(){return {version:1,lastTrack:'pm',data:{}}}
function personal(){return {done:{},stars:{},notes:{},watch:{},drafts:{},results:{},calendar:{},reviews:{},questions:{},daily:{},essays:{},exercises:{},goals:{recall:5,practice:1,calc:1},mock:null,history:[],timed:null,scripts:[],recent:[],stage:'',last:'',qa:{},planDays:{},maps:{},mastery:{},pmVocab:{},pmDays:{},pmLast:"",pmBookmarks:{},pmPeriod:30,pmDeep:true,pmPace:1,pmFilms:{},pmFilmLast:0,pmPauseBefore:true,pmLabs:{},pmClinicLast:"",pmClinicAt:{},pmClinicWatch:0,pmClinicPause:false,pmCxPaper:{},pmClinicSheet:null,pmWLast:"",pmWAt:{},pmWWatch:0,pmWPause:false,pmGLast:"",pmDLast:"",pmDMarks:{},pmDAt:{},pmDWatch:0,pmDPause:true,pmAAt:{},pmAWatch:0,pmAPause:true,pmAPace:1,pmAMute:false,pmARepeat:false,pmALast:"",pmVLast:"",pmVAt:{},pmVWatch:"",pmVMode:"practice",pmVPace:1,pmVMute:false,pmVNoSub:false,pmVAuto:false,pmBLast:"",pmBAt:{},pmBWatch:"",pmBMode:"practice",pmBPace:1,pmBMute:false,pmBNoSub:false,pmBAuto:false,pmHLast:"",pmHAt:{},pmHWatch:"",pmHMode:"practice",pmHPace:1,pmHMute:false,pmHNoSub:false,pmHAuto:false,pmDesk:{},pmDeskLast:"",pmDeskHide:false,pmReels:{},pmReelLast:"",pmReelPace:1,pmReelVoices:false,pmReelMode:"captions",pmReelFollow:false,pmTests:{},pmChecks:{},pmTrials:[],pmTxLast:0,pmJourney:{},pmJLast:0,pmJMode:'full',pmJPace:1,pmJMute:false,pmGA:{},pmGCards:{},pmGRun:{},pmGAt:{},pmGWatch:"",pmGMode:"practice",pmGPace:1,pmGMute:false,pmGNoSub:false,pmGAuto:false}}
function readState(){try{return JSON.parse(localStorage.getItem(storageKey))||initial()}catch{return initial()}}
let local=readState(),track='pm',info,db,section,params,lessonList,questions,cards,trackArchive,trackCases,trackCalc;
function save(){
 try{localStorage.setItem(storageKey,packState(local));saveProblem=false}
 catch{saveProblem=true;toast('此浏览器暂时无法保存，请到学习数据导出备份。')}
}
function learnData(){
 const day=dateKey();
 db.calendar[day]??={};
 return db.calendar[day]
}
function tick(category,id){
 const d=learnData();d[category]??=[];
 if(!d[category].includes(id))d[category].push(id);
 save()
}
function activity(key){return (db.calendar[dateKey()]?.[key]||[]).length}
function recent(id){db.recent=uniq([id,...db.recent]).slice(0,40);save()}
function rememberResult(id,status,note=''){
 const old=db.results[id]||{attempts:0,wrong:0};
 db.results[id]={attempts:old.attempts+1,wrong:old.wrong+Number(!status),miss:!status,last:Date.now(),note};
 db.recent=uniq([id,...db.recent]).slice(0,40)
}
function results(id,status,note=''){rememberResult(id,status,note);save()}
function film(id){return videos.find(v=>v.id===id)}
const letterPages=['18a','18b','18c','18d','18e','18f','18g','18h'];
const allLessons=Object.entries({pm:pmText,arch:archText,sa:saText}).flatMap(([k,src])=>{
 const rows=src.trim().split('\n').concat(Object.entries(supplements[k]).map(([n,key])=>n+'|'+extraText[key]));
 return rows.map(line=>{
  const [n,lead,intro,core,eg,tip,prompt,answer]=line.split('|'),num=parseInt(n),bk=books[k].find(b=>b.n===num),extra=extras[k][n],id=k+n;
  const name=extra?.[0]||bk?.name,group=trackInfo[k].groups.find(g=>num>=g[0]&&num<=g[1])?.[2]||'大纲补充';
  const label=!bk?'大纲补充':!extra?'第 '+num+' 章':k==='pm'?'18.'+(letterPages.indexOf(n)+1):'第 '+num+' 章 · 专题';
  const page=extra?extra[1]:bk?.page;
  return {id,track:k,n,num,lead,intro,core:core.split('^'),eg,tip,prompt,answer,name,group,label,page,special:!!extra,sections:bk?.sections||[],pages:bk?.pages||[],video:film(id)}
 }).sort((a,b)=>a.num-b.num||a.n.localeCompare(b.n))
});
const findLesson=id=>allLessons.find(x=>x.id===id);
for(const q of drills){q.topic=findLesson(q.refId).name;q.title=q.topic+' · '+q.prompt.slice(0,22)+(q.prompt.length>22?'…':'')}
const reviewCards=allLessons.flatMap(l=>[{id:'r'+l.id,track:l.track,label:l.name,ref:l.id,prompt:l.prompt,answer:l.answer,keys:splitKeys(l.answer)}]);
function splitKeys(s){return s.split(/[、，。；：：^]/).map(x=>x.trim()).filter(x=>x.length>=2&&x.length<24).slice(0,8)}
processText.forEach(([n,g,label,input,tools,out,action],i)=>{
 reviewCards.push({id:'pr'+i,track:'pm',label,ref:'pm'+n,prompt:'「'+label+'」属于哪个过程组？列出代表性输入、工具与技术、输出。',answer:`${g}过程组。输入包括${input}。可用${tools}。输出包括${out}。`,keys:[g,...[input,tools,out].map(a=>a.split(/[、，]/)[0])]})
});
for(const n of uniq(processText.map(p=>p[0]))){
 const lesson=findLesson('pm'+n),names=processText.filter(p=>p[0]===n).map(p=>p[2]);
 reviewCards.push({id:'proc'+n,track:'pm',label:lesson.name,ref:lesson.id,prompt:lesson.name+'包含哪 '+names.length+' 个过程？',answer:names.join('、')+'。',keys:names})
}
for(const c of reviewCards)c.deck=c.id.startsWith('proc')?'管理过程清单':c.id.startsWith('pr')?'输入工具输出':'讲义自测';
coreReview.forEach(([ref,prompt,answer,keys],i)=>{
 const l=findLesson(ref);
 reviewCards.push({id:'core'+i,track:l.track,label:l.name,ref:l.id,deck:'专题辨析',prompt,answer,keys})
});
function setTrack(k){
 track=k;info=trackInfo[k];local.lastTrack=k;
 db=local.data[k]=Object.assign(personal(),local.data[k]||{});
 lessonList=allLessons.filter(l=>l.track===track);
 trackArchive=archive.filter(e=>e.track===track);
 trackCases=caseBank.filter(c=>c.track===track);
 questions=[...trackCases,...trackArchive,...drills.filter(q=>q.track===k),...timedItems(k)];
 cards=reviewCards.filter(c=>c.track===track);
 trackCalc=calcTypes.filter(c=>c.tracks.includes(track));hydrateExercises(k);
 save()
}
function currentLesson(){return findLesson(db.last)||findLesson(track+info.intro)}
function getPage(){if(section==='check')return 'test';if(['timed','maps'].includes(section))return 'cases';return ['papers','reading'].includes(section)?'exams':['notes','video','outline','cross','itto'].includes(section)?'courses':section==='question'?(['cases','mistakes','saved','test'].includes(params[1])?params[1]:'exams'):section==='number'?'math':['compose','sample'].includes(section)?'write':section}
function assigned(){return db.daily[dateKey()]??(db.daily[dateKey()]={})}
function todayQuestion(){const a=trackArchive.filter(x=>x.options);return pick(a,Math.floor(Date.parse(dateKey())/864e5)+(assigned().offset||0))}
function isArchived(q){return !!q.year}
function byId(id){return questions.find(x=>x.id===id)||cards.find(x=>x.id===id)||findLesson(id)||mapList().find(x=>x.id===id)||db.exercises[id]||sectionList().find(x=>x.id===id)||(track==='pm'?pmItem(id)||pmClinic.lookup.get(id)||pmWorkshop.lookup.get(id)||pmMargin.lookup.get(id)||pmEvidence.lookup.get(id)||pmAtlas.lookup.get(id)||pmWeave.lookup.get(id)||pmBoard.lookup.get(id)||pmTrail.lookup.get(id)||pmDesk.lookup.get(id)||pmSession.lookup.get(id)||pmEnglishLab.lookup.get(id):undefined)}
function recordLink(item){if(item?.englishLab)return pmEnglishLab.path(item);if(item?.full)return pmSession.path(item);if(item?.desk)return pmDesk.path(item);if(item?.trail)return pmTrail.path(item);if(item?.board)return pmBoard.path(item);if(item?.weave)return pmWeave.path(item);if(item?.atlas)return pmAtlas.path(item);if(item?.evidence)return pmEvidence.path(item);if(item?.margin)return pmMargin.path(item);if(item?.clinic)return pmClinic.path(item);if(item?.workshop)return pmWorkshop.path(item);if(track==='pm'&&pmItem(item.id))return pmRecord(item);return item.check?'check/'+item.id:item.map?'maps/'+item.id:item.lead?'notes/'+item.id:item.numbers?'number/'+item.id:item.ref?'recall/'+item.id:'question/'+item.id+'/'+(item.year?'exams':item.isDrill?'test':'cases')}
function heart(id){return `<button data-star="${esc(id)}" class="iconBtn star ${db.stars[id]?'on':''}" aria-pressed="${!!db.stars[id]}" title="${db.stars[id]?'取消收藏':'收藏'}" aria-label="${db.stars[id]?'取消收藏':'收藏'}">${I('bookmark',18)}</button>`}
function markLesson(id,value){
 if(value){db.done[id]=dateKey();tick('lesson',id)}else delete db.done[id];
 save()
}
function findVideo(){
 const l=currentLesson();
 if(l.video&&!db.watch[l.id]?.ended)return l;
 return lessonList.find(x=>x.id===track+info.intro&&!db.watch[x.id]?.ended)||lessonList.find(x=>x.video&&!db.watch[x.id]?.ended)||l.video&&l||findLesson(track+info.intro)
}
function nextOne(list,id){let i=list.findIndex(x=>x.id===id);return list[(i+1)%list.length]}
function meter(a,b){return `<span class="meter"><i style="width:${pct(a,b)}%"></i></span>`}
function tag(t,cls=''){return `<span class="tag ${cls}">${esc(t)}</span>`}
function noteEditor(id,placeholder='写下你的理解、疑问或答题提醒…'){return `<div class="noteEdit"><div class="row between"><strong>${I('notebook-pen')} 我的笔记</strong><small>仅保存在此浏览器</small></div><textarea data-store="notes" data-id="${id}" rows="4" maxlength="5000" placeholder="${placeholder}">${esc(db.notes[id])}</textarea></div>`}
function crumb(path,name){return href(path,I('chevron-left',16)+name,'back')}
function empty(text,btn='',i='inbox'){return `<div class="empty">${I(i,31)}<p>${esc(text)}</p>${btn}</div>`}
function tabs(list,current,key,cls='tabs'){return `<div class="${cls}">${list.map(([v,t])=>`<button type="button" data-set="${key}" data-val="${esc(v)}" aria-pressed="${String(current)===String(v)}" class="${String(current)===String(v)?'active':''}">${esc(t)}</button>`).join('')}</div>`}
function select(key,values,current,label){return `<label class="select"><select aria-label="${label}" data-select="${key}">${values.map(v=>{const [id,t]=Array.isArray(v)?v:[v,v];return `<option value="${esc(id)}" ${id===current?'selected':''}>${esc(t)}</option>`}).join('')}</select>${I('chevron-down',15)}</label>`}
function heading(title,kicker='',action=''){return `<div class="pageTitle"><div><h1>${title}</h1>${kicker?`<p>${kicker}</p>`:''}</div>${action}</div>`}
function download(name,text,type='text/plain;charset=utf-8'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
let toastTimer;
function toast(msg){const t=$('#toast'); t.textContent=msg;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3000)}
function modal(title,body,cls=''){const d=$('#dialog');d.className=cls;d.innerHTML=`<div class="dialogHead"><h2>${esc(title)}</h2><button class="iconBtn" aria-label="关闭" data-act="close">${I('x',20)}</button></div>${body}`;if(!d.open)d.showModal()}
function closeModal(){if($('#dialog').open)$('#dialog').close()}
function match(text,s){return String(text).toLowerCase().replaceAll('制订','制定').includes(s.trim().toLowerCase().replaceAll('制订','制定'))}
const state={};
const actions={close:closeModal};
const views={};
