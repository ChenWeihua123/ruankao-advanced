'use strict';
// 与原逐章课堂采用相同的 DOM 回归方式。时钟、全屏、文件与媒体由本地替身控制。
// 真实视频的章节、字幕、音频解码及帧数另由 verify.cjs 检查。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const repo=path.resolve(__dirname,'../../'),folder=path.join(repo,'web/route');
const read=file=>fs.readFileSync(path.join(folder,file),'utf8');
const {Path2D,createCanvas}=require('@napi-rs/canvas');
const events=[],errors=[],vc=new VirtualConsole();
vc.on('jsdomError',e=>{errors.push(e);console.error(e)});
vc.on('error',e=>{errors.push(e);console.error(e)});
const dom=new JSDOM(read('index.html'),{url:'https://class.example.org/route/index.html',runScripts:'outside-only',virtualConsole:vc,pretendToBeVisual:true});
const win=dom.window,doc=win.document,$=q=>doc.querySelector(q),all=q=>Array.from(doc.querySelectorAll(q));
assert($('#main.wrap'),'课程内容必须和页眉使用相同的横向留白');
const trigger=(el,n)=>el.dispatchEvent(new win.Event(n,{bubbles:true}));
const click=q=>{const el=typeof q==='string'?$(q):q;assert(el,'找不到 '+q);el.click()};
const checkPDF=()=>assert.equal($('a[href="workbook.pdf"][download]')?.download,'小约的项目课-学习手册.pdf');
const saveKey='zhixu.pm.route.1',data=()=>JSON.parse(win.localStorage.getItem(saveKey)||'{}');
const wait=()=>new Promise(ok=>setImmediate(ok));
const jump=async hash=>{
 win.history.replaceState(null,'',hash);trigger(win,'hashchange');await wait();await wait();
 assert(!$('.loading'),hash+' 未完成载入');
 const str=$('main').textContent.replace(/[\s\n]+/g,' ');
 const bad=str.match(/.{0,25}(\[object [^\]]+\]|undefined|NaN|Infinity|课程暂时无法打开).{0,45}/);
 assert(!bad,hash+' 出现异常内容 '+bad?.[0]);
};
const key=k=>doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const fakeCanvas=createCanvas(480,270);
win.scrollTo=()=>{};win.HTMLElement.prototype.scrollIntoView=function(){};
win.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};
win.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};
win.HTMLCanvasElement.prototype.getContext=function(){return fakeCanvas.getContext('2d')};win.Path2D=Path2D;
const media=win.HTMLMediaElement.prototype;
Object.defineProperties(media,{
 paused:{get(){return !this.onAir}},readyState:{get(){return this.loaded?4:0}},
 currentTime:{get(){return this.clock||0},set(s){assert(Number.isFinite(s)&&s>=0);this.clock=s}}
});
media.play=function(){this.onAir=true;events.push('play');trigger(this,'playing');return Promise.resolve()};
media.pause=function(){if(this.onAir){this.onAir=false;trigger(this,'pause')}};
media.load=function(){if(this.getAttribute('src')){this.loaded=true;trigger(this,'loadedmetadata')}};
const run=src=>win.eval(read(src)+'\n//# sourceURL='+src);
doc.head.append=function(s){const src=new URL(s.src);assert.equal(src.origin,win.location.origin);assert(/^\/route\/((films|notes)\/\d\d|search|read-index)\.js$/.test(src.pathname));run(src.pathname.slice(7));s.onload()};
const set=(q,val,kind='input')=>{const el=$(q);assert(el);el.value=String(val);trigger(el,kind)};
const ctrl=name=>'[data-v="'+name+'"]';
async function logbookTest(full=false){
 const rows=win.RouteLogbookData;
 const D=win.RouteIndex;
 const route=id=>'#logbook/'+id;
 const watch=id=>{
   const r=rows[Number(id)-1];
   return '#film/'+id+'/'+D.units[r.code].at
 };
 const copy=()=>win.localStorage.getItem(saveKey);
 const before=copy();
 await jump('#learn');
 assert.equal($('.logIntroLine a').hash,route('01'));
 await jump('#about');assert($('a[href="#logbook/01"]'));
 await jump('#logbook/xx');assert.equal($('.logCard h2').textContent,rows[0].title);
 const marked=()=>$('.logStage a[aria-current=step]');
 for(const r of rows){
   const f=D.films[+r.id-1];
   await jump(route(r.id));
   assert.equal(marked().hash,route(r.id));assert.equal($('.logCard h2').textContent,r.title);
   assert.equal($('.logQuestion').textContent,f.question);assert.equal($('.logActions + .logFacts dd').textContent.includes(r.situation),true);
   assert.equal($('.logCard .logActions a').hash,watch(r.id));
   assert.equal($('.logField:first-child a').hash,r.from==='00'?'#welcome':watch(r.from));
   assert.equal($('.logField:last-child a').hash,r.to!=='00'?watch(r.to):r.id==='75'?'#practice/10':watch('59'));
   assert.equal(all('.logStages a').length,11);
   assert.equal(all('.logStage a').length,D.films.filter(x=>x.stage===f.stage).length);
   assert.equal(all('.logAside a').length,r.spots.length);
   for(const [i,p] of r.spots.entries())assert.equal(all('.logAside a')[i].hash,'#film/'+r.id+'/'+p.at);
   const nav=all('.logFoot a').map(x=>x.hash);
   if(r.id==='75')assert.deepEqual(nav,['#logbook/74','#fieldwork']);
   else if(r.id==='76')assert.deepEqual(nav,['#logbook/75']);
   else assert.equal(nav.at(-1),route(rows[+r.id].id));
   assert.equal(!!$('.logOpen a[href="#tour/'+f.stage+'/'+f.id+'"]'),r.id!=='76');
   assert.equal(documentContainsBadLink(),false);
 }
 function documentContainsBadLink(){return all('main a').some(el=>el.href.includes('undefined')||!el.textContent.trim())}
 assert.equal(before,copy(),'浏览档案不应创建或修改答题记录');
 await jump('#route');click('[data-do=find]');await wait();
 set('#lookup input','三馆项目档案');assert(all('.result').some(a=>a.hash==='#logbook/01'));
 set('#lookup input','项目章程与假设日志');assert(all('.result').some(a=>a.hash==='#logbook/13'));$('#lookup').close();
 const selected=full?rows:rows.filter(r=>['01','03','13','22','25','55','56','59','63','66','75','76'].includes(r.id));
 let count=0;
 for(const r of selected){
   await jump(watch(r.id));const card=$('.logLesson'),toggle=$('.logToggle');
   const active=()=>$('.logFocus').textContent;
   assert.equal(card.dataset.log,r.id);
   assert.equal($('audio').currentTime,D.units[r.code].at);assert($('#logFields').hidden);
   click(toggle);assert.equal(toggle.getAttribute('aria-expanded'),'true');assert(!$('#logFields').hidden);
   assert.equal($('.logBody .logFoot a').hash,route(r.id));assert.equal(!!$('.logBody .logAside'),!!r.aside);
   assert.equal(+$('.logBody [data-seek]').dataset.seek,D.units[r.code].at);
   assert.equal($('.logBody .logField:nth-child(2) dd').textContent,r.decision);
   for(const [j,p] of r.spots.entries()){
     const button=all('.logAside button')[j];
     assert.equal(+button.dataset.seek,p.at);
     set('[name=position]',p.at-.08);
     assert(!active().includes(p.note));
     click(button);await wait();assert.equal($('audio').currentTime,p.at);
     assert(card.classList.contains('logExample'));assert(active().includes(p.note));
     assert(!$('#logFields').hidden);click(toggle);assert($('#logFields').hidden);
     assert(active().includes(p.note));
     click(ctrl('toggle'));assert(!$('.screen.running'));
     set('[name=position]',p.until-.04);assert(active().includes(p.note));
     set('[name=position]',p.until+.01);assert(!active().includes(p.note));
     set('[name=position]',0);assert.equal(active(),r.title);
     assert(!card.classList.contains('logExample'));
     click(toggle);count++;
   }
 }
 await jump('#focus/film/01');assert($('.logLesson'));assert.equal($('#main').dataset.guided,'film');
 await jump('#welcome');assert(!$('.logLesson'));
 await jump('#logbook/75');assert(!$('.logLesson'));assert(!$('.logFoot a[href="#logbook/76"]'));
 console.log('三馆项目档案逐项核对 76 集关联、检索、主线和选修分隔。播放',selected.length,'集，字幕切换与跳转',count,'处。')
}
async function clipStillTest(){
 const previous={path:win.Path2D,raf:win.requestAnimationFrame,caf:win.cancelAnimationFrame,now:win.performance.now};
 const active=()=>$('.lensScreen .stillDialog[open]');
 const tap=k=>click('.lensScreen [data-still="'+k+'"]');
 const keyOn=(el,key)=>el.dispatchEvent(new win.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
 const current=()=>+$('.lensControls input').value;
 const movie=()=>$('.lensStart').getAttribute('aria-pressed')==='true';
 let frame,time=0,checked=0;
 win.performance.now=()=>time;win.requestAnimationFrame=fn=>{frame=fn;return 5};win.cancelAnimationFrame=()=>{frame=null};
 const checks=[
   ['#zoom/623',win.RouteCloseups.find(r=>r.slug==='623')],
   ['#zoom/239-8.1.3',win.RouteCloseups.find(r=>r.slug==='239-8.1.3')],
   ['#study/322/10.7.2',win.RoutePages.find(r=>r.page===322&&r.code==='10.7.2')],
   ['#case/188/3',win.RouteCases.find(r=>r.key==='188')],
   ['#concept/144/220',win.RouteConcepts.find(r=>r.key==='144')],
   ['#solve/21/3',win.RouteChecks.find(r=>r.chapter===21&&r.part===3)],
   ['#explain/21.2.2/2',win.RouteExplanations.find(r=>r.key==='21.2.2/2')],
   ['#tour/2',win.RouteTours[1]],
   ['#relay/11/8.5',win.RouteHandoff.at(-1)],
   ['#fieldwork/01',win.RouteFieldCourse.rows[0],()=>{
     click('.fwTest input[name=choice0][value="0"]');click('.fwTest input[name=choice1][value="1"]');click('.fwTest button[type=submit]')
   }],
   ['#lab/23',win.RouteLab.build(win.RouteLab.rows[22],win.RouteLab.rows[22].initial,win.RouteIndex),()=>click('.labPick')]
 ];
 try{
  for(const [hash,r,prepare]of checks){
    assert(r?.film,hash);await jump(hash);prepare?.();
    assert.equal(all('.clipStill').length,1,hash);
    const plan=win.RouteStill.plan(r.film),pick=plan.find(q=>q.step?.drawing)||plan.find(q=>q.step);
    const i=plan.indexOf(pick),frameAt=pick.at+.54;
    set('.lensControls input',frameAt);assert(!movie());
    click('.lensStart');assert(movie());assert(frame);
    const saved=win.localStorage.getItem(saveKey);
    if(++checked%2)click('.clipStill');else key('v');
    const dialog=active();assert(dialog,hash);assert(!frame&&!movie());
    assert.equal(doc.activeElement,dialog.querySelector('h2'));
    assert.equal(dialog.getAttribute('aria-labelledby'),doc.activeElement.id);
    assert.equal(doc.activeElement.textContent,pick.title);
    assert.equal(all('.stillHead option').length,plan.length);
    assert.equal(+$('.stillHead select').value,i);
    tap(4);assert.equal($('.stillPane').style.getPropertyValue('--still-width'),'400%');
    set('.stillHead select',plan.length-1,'change');assert($('[data-still=next]').disabled);
    assert($('.stillChain').textContent.includes(win.RouteStill.chain(r.film.nodes[0])));
    key(' ');key('k');key('f');key('/');assert(!movie()&&!$('#lookup').open&&active());
    tap('back');assert(!active());assert.equal(doc.activeElement,$('.lensCanvas'));
    assert(Math.abs(current()-frameAt)<.01);assert(!movie());
    assert.equal(win.localStorage.getItem(saveKey),saved);
    key('f');key('v');assert($('.lensScreen.inWindow .stillDialog[open]'));
    keyOn(doc.activeElement,'Escape');assert(!active()&&$('.lensScreen.inWindow'));key('Escape');assert(!$('.lensScreen.inWindow'));
    key('V');assert(active());assert.equal(all('.stillDialog').length,1);
    set('.stillHead select',i,'change');
    if(hash==='#zoom/623')assert($('.stillPane [data-layer^="closeup-623-"]'));
    const last=pick.cues.at(-1);
    assert(last);assert.equal(all('.stillLines [data-cue]').length,pick.cues.length);
    click(all('.stillLines [data-cue]').at(-1));assert(current()===frameAt);
    assert($('.stillLines [aria-pressed=true]').textContent.includes(last[2]));
    tap('play');assert(movie()&&frame&&!active());assert(Math.abs(current()-last[0])<.01,hash);
    assert.equal(win.localStorage.getItem(saveKey),saved);
    click('.clipStill');assert(active());assert(!movie());assert(!frame);
  }
  await jump('#pages');assert(!$('.stillDialog')&&!$('.clipStill'));
  key('v');assert(!$('.stillDialog'));
  win.Path2D=undefined;await jump('#zoom/623');assert(!$('.lensCanvas'));
  click('.clipStill');assert($('.stillDialog[open] .stillPane svg'));
  assert(!$('.stillDialog [data-still="play"]'));click('[data-still=next]');
  assert($('.stillPane [data-layer^="closeup-623-"]'));click('[data-still=back]');
  assert.equal(doc.activeElement,$('.clipStill'));await jump('#mine');key('v');assert(!$('.stillDialog'));
  console.log('短片看图核对 '+checked+' 个入口，保持原进度、图文定位、分句播放、全屏返回、路由切换和无 Canvas 停读通过。')
 }finally{
   win.Path2D=previous.path;win.requestAnimationFrame=previous.raf;win.cancelAnimationFrame=previous.caf;win.performance.now=previous.now
 }
}
async function stillTest(full=false){
 const orig={raf:win.requestAnimationFrame,caf:win.cancelAnimationFrame,dialog:win.HTMLDialogElement.prototype.showModal,path:win.Path2D};
 const audio=()=>$('audio'),open=()=>$('.stillDialog[open]'),tap=cmd=>click('[data-still="'+cmd+'"]');
 const dispatch=(el,k)=>el.dispatchEvent(new win.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
 const choose=i=>set('.stillHead select',i,'change');
 const close=()=>{tap('back');assert(!open());assert.equal(doc.activeElement,$('.screen'))};
 const check=(row,i)=>{
   assert(open()&&audio().paused&&!frame&&$('.screen:not(.running)'));
   assert.equal(all('dialog[open]').length,1);
   assert.equal($('.stillHead select').value,''+i);
   assert.equal($('#stillTitle').textContent,row.title);
   assert.equal($('.stillWhy').textContent,row.why);
   assert.equal($('.stillPane svg').getAttribute('viewBox'),'0 0 1280 720');
   assert(!$('.stillPane [data-layer="subtitles"]'));
   assert.equal(all('.stillLines [data-cue]').length,row.cues.length);
   for(const [j,s]of all('.stillLines [data-cue] span').entries())assert.equal(s.textContent,row.cues[j][2]);
   assert(!/NaN|undefined|Infinity|\[object /.test(open().innerHTML),row.title)
 };
 let frame,count=0,goals=0,shots=0;
 win.requestAnimationFrame=f=>{frame=f;return 1};win.cancelAnimationFrame=()=>{frame=null};
 try{
   const ids=full?Array.from({length:77},(_,i)=>('0'+i).slice(-2)):['00','01','23','60','76'];
   for(const id of ids){
     await jump(id==='00'?'#welcome':'#film/'+id+'/0');
     const film=win.RouteLessons[id],rows=win.RouteStill.plan(film);
     set('[name=position]',rows[1].at+1);
     const snap=data(),origin=audio().currentTime;
     click(ctrl('still'));check(rows[1],1);count++;
     assert.equal(doc.activeElement,$('#stillTitle'));assert.equal(all('.stillHead option').length,rows.length);
     assert.equal($('.stillFocus').textContent,rows[1].step.label);
     assert(!$('.stillPane.enlarged'));
     for(const n of [2,4,3,1]){
       tap(n);assert.equal($('.stillPane').style.getPropertyValue('--still-width'),n*100+'%');
       assert.equal($('.stillPane').classList.contains('enlarged'),n>1);
       assert.equal($('.stillTools [aria-pressed=true]').dataset.still,''+n)
     }
     tap('prev');check(rows[0],0);assert($('[data-still=prev]').disabled);
     tap('next');check(rows[1],1);
     choose(rows.length-1);check(rows.at(-1),rows.length-1);assert($('[data-still=next]').disabled);
     assert($('.stillChain').textContent.includes(win.RouteStill.chain(film.summary)));
     if(full||id==='60'||id==='76'){
       for(const [i,r] of rows.entries()){
         if(!r.panel||!full&&!r.panel.reading&&r.kind!=='goal')continue;
         choose(i);check(r,i);shots++;
         if(r.kind==='goal'){
           goals++;
           const ans=$('.stillAnswer'),p=r.panel;
           assert(ans&&!ans.open);assert(!$('.stillPane').textContent.includes(p.answer));
           assert($('.stillNotes').textContent.includes(p.prompt));
           assert(!$('.stillNotes').textContent.includes(p.working[0]));
           assert.equal(all('.stillLines>[data-cue]').length,r.cues.filter(s=>s[0]<p.solve).length);
           ans.open=true;trigger(ans,'toggle');assert($('.stillPane').textContent.includes(p.answer));
           assert.equal(all('.stillAnswer li').length,p.working.length);
           click('.stillAnswer [data-cue]');assert($('.stillAnswer [aria-pressed=true]'));
           ans.open=false;trigger(ans,'toggle');assert(!$('.stillPane').textContent.includes(p.answer));
         }
         if(r.panel.reading)for(const line of r.panel.reading.flat())assert($('.stillNotes').textContent.includes(line))
       }
     }
     key('/');key(' ');click('[data-do=find]');assert(!$('#lookup').open&&open()&&audio().paused);
     trigger(audio(),'ended');assert(open()&&$('.endPanel').hidden);
     assert.equal(audio().currentTime,origin);close();
     assert.deepEqual(data(),snap);
     assert.equal(audio().currentTime,origin);
     if(['00','01','23','60','76'].includes(id)){
       click('.tap');await wait();assert(frame&&$('.screen.running'));
       key('v');check(rows[1],1);assert.equal(audio().currentTime,origin);
       dispatch($('#stillTitle'),'ArrowRight');check(rows[2],2);
       tap('play');await wait();assert(!open()&&$('.screen.running'));
       assert.equal(audio().currentTime,rows[2].at);
       key('V');check(rows[2],2);
       const r=rows[1],j=r.cues.length-1;
       choose(1);click('.stillLines [data-cue="'+j+'"]');assert(open()&&audio().paused);
       assert.equal($('[data-still=play] span').textContent,'从这句播放');
       const expected=win.TicketMovie.painter(null,null,false,id==='00'?win.RouteWelcomeArt:null)
         .draw(film,(r.cues[j][0]+r.cues[j][1])/2,{paused:true,captions:false});
       const probe=doc.createElement('div');probe.innerHTML=expected;
       assert.equal($('.stillPane').textContent,probe.textContent);
       tap('play');await wait();assert.equal(audio().currentTime,r.cues[j][0]);assert(frame&&$('.screen.running'));
       click('.tap');assert(!frame);
     }
   }
   if(full){assert.equal(count,77);assert.equal(shots,1019);assert.equal(goals,39)}
   await jump('#film/01/0');
   const snap=win.RouteLessons['01'],p=win.RouteInFilm.plan(snap,win.RouteNotes['01'])[0];
   click('[name=pauseQuiz]');set('[name=position]',p.at-.12);click('.tap');await wait();
   audio().currentTime=p.at+.04;frame(50);assert($('.duringQuiz[open]')&&!frame);
   click(ctrl('still'));key('v');assert(!open()&&$('.duringQuiz[open]'));
   click('[data-during=close]');
   key('f');assert($('.screen.expanded'));key('v');assert($('.screen.expanded .stillDialog[open]'));
   dispatch($('#stillTitle'),'Escape');assert(!open()&&$('.screen.expanded'));key('Escape');assert(!$('.screen.expanded'));
   const backup=win.HTMLDialogElement.prototype;backup.showModal=undefined;
   win.Path2D=undefined;
   await jump('#film/23/0');assert($('.vectorSurface svg'));
   const rows=win.RouteStill.plan(win.RouteLessons['23']),index=rows.findIndex(r=>r.node?.code==='10.7.2');
   trigger(audio(),'error');assert(!$('.fallback').hidden);
   click(ctrl('still'));choose(index);check(rows[index],index);
   assert($('.stillMarks').textContent.includes('清洗')&&$('.stillMarks').textContent.includes('接口'));
   dispatch($('[data-still=next]'),'Tab');assert.equal(doc.activeElement,$('.stillHead select'));
   trigger(open(),'cancel');assert(!open());click(ctrl('still'));choose(index);tap('play');await wait();
   assert(frame&&$('.screen.running'));click(ctrl('still'));assert(!frame&&open());
   await jump('#route');assert(!open()&&!frame&&!doc.body.classList.contains('cinema'));
   win.HTMLDialogElement.prototype.showModal=orig.dialog;win.Path2D=orig.path;
   await jump('#film/60/0');
   const layer=win.RouteStill.plan(win.RouteLessons['60']).find(r=>r.kind==='goal');
   set('[name=position]',layer.panel.review+1);click(ctrl('still'));assert($('.stillAnswer').open);
   close();
   let reject;$('.screen').requestFullscreen=()=>new Promise((_,r)=>{reject=r});
   click(ctrl('full'));await jump('#about');reject();await wait();assert(!doc.body.classList.contains('cinema'));
   assert($('main').textContent.includes('看清这一步'));
   console.log('看图已核对 '+count+' 部、'+shots+' 个图表与案例、'+goals+' 道试算，逐步播放、按句跳转、位置保护、全屏、答题、键盘及无画布回退均通过。')
 }finally{
   win.HTMLDialogElement.prototype.showModal=orig.dialog;win.Path2D=orig.path;
   win.requestAnimationFrame=orig.raf;win.cancelAnimationFrame=orig.caf
 }
}
async function inFilmTest(full=false){
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 const points=id=>Array.from(win.RouteInFilm.plan(win.RouteLessons[id],win.RouteNotes[id]));
 const toggle='[name=pauseQuiz]',audio=()=>$('audio'),state=()=>$('.duringQuiz[open]');
 const at=q=>'.duringQuiz [data-during="'+q+'"]',option=i=>'.duringQuiz [data-during-pick="'+i+'"]';
 const reading=p=>'#reading [data-quiz="'+p.key+'"]';
 const assertPaused=p=>{
   assert(state()&&audio().paused&&$('.screen:not(.running)'));
   assert($('.endPanel').hidden);
   assert.equal($('#duringQuestion').textContent,p.q.question);
   assert.equal(all('.duringQuiz .choice').length,p.q.options.length);
   assert.equal(all(reading(p)).length,1);
   assert(Math.abs(+$('.scrubber input').value-p.at)<.012,p.key);
   assert.equal(all('dialog[open]').length,1)
 };
 const restore=async prefs=>{
   await jump('#mine');win.confirm=()=>true;
   const txt=JSON.stringify({version:1,prefs,answers:{},progress:{},marks:[]}),file={size:txt.length,text:async()=>txt};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 let t=0,frame,hidden=false;
 win.requestAnimationFrame=fn=>{frame=fn;return 7};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 Object.defineProperty(doc,'hidden',{get:()=>hidden,configurable:true});
 const tick=to=>{audio().currentTime=to;assert(frame,'应有下一帧');frame(t+=40)};
 const go=async()=>{click('.tap');await wait();assert($('.screen.running'))};
 const next=async()=>{click(at('next'));await wait();assert(!state()&&$('.screen.running'))};
 try{
   await jump('#film/01/0');
   const [p,b,c]=points('01'),k=p.key,wrong=(p.q.answer+1)%3;
   assert($(toggle)&&!$(toggle).checked);assert.equal($('.duringCount').textContent,'本集答对 0 / 3 题');
   await go();tick(p.at+.1);assert(!state());click('.tap');
   click(toggle);assert.equal(data().prefs.pauseQuiz,true);
   set('[name=position]',p.at-.1);await go();tick(p.at);assertPaused(p);
   assert(!data().progress['01'].done);assert.equal(data().progress['01'].pos,p.at);
   key('/');key(' ');assert(!$('#lookup').open&&audio().paused);
   trigger(audio(),'ended');assertPaused(p);
   click(option(wrong));assert.equal(data().answers[k].correct,false);assert($(reading(p)+' .miss'));
   assert($('.duringQuiz .miss'));click(option(p.q.answer));assert(!data().answers[k].correct);
   click(at('watch'));assert($('.duringWatching .lensScreen'));assert(audio().paused);
   assert.equal($('.duringQuiz .lensStart').getAttribute('aria-pressed'),'true');
   click('.duringQuiz .clipStill');assert.equal(all('dialog[open]').length,2);
   assert($('.duringWatching .stillPane svg')&&audio().paused&&!frame);
   const title=$('.duringWatching .stillRead h2');
   title.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
   assert($('.duringWatching[open]')&&!$('.stillDialog[open]'));assert.equal(data().answers[k].pick,wrong);
   click('.duringQuiz .clipStill');click('.duringWatching [data-still=play]');assert(audio().paused&&frame);
   frame(t+=120000);assert.equal($('.duringQuiz .lensStart').textContent,'重播');
   click(at('back'));assert($('.duringQuiz .miss'));click(at('watch'));click(at('redo'));assertPaused(p);
   assert(!$('.duringQuiz .miss'));assert.equal(data().answers[k].pick,wrong);
   click(option(p.q.answer));assert(data().answers[k].correct);assert($(reading(p)+' .right'));
   assert.equal($('.duringCount').textContent,'本集答对 1 / 3 题');
   click(at('rewind'));await wait();assert.equal(audio().currentTime,p.node.at);tick(p.at+.5);assert(!state());
   hidden=true;audio().currentTime=b.at+2;trigger(audio(),'timeupdate');hidden=false;assertPaused(b);
   click(at('rewind'));await wait();assert.equal(audio().currentTime,b.node.at);
   tick(b.at+.02);assertPaused(b);await next();assert(!data().answers[b.key]);
   tick(c.at+.3);assertPaused(c);trigger(state(),'cancel');assert(!state()&&audio().paused);assert.equal(doc.activeElement,$('.screen'));
   await go();trigger(audio(),'ended');assert(!$('.endPanel').hidden&&data().progress['01'].done);
   await jump('#film/01/0');assert($(toggle).checked);
   await go();tick(p.at+.08);assert(!state());set('[name=position]',b.at+1);tick(b.at+2);assert(!state());
   trigger($('[name=position]'),'pointerdown');set('[name=position]',c.at+.1);trigger(doc,'pointerup');await wait();
   tick(c.at+.2);assert(!state());assert(!data().answers[c.key]);
   await jump('#film/01/0');await go();trigger(audio(),'ended');assertPaused(b);
   await jump('#film/75');assert(!$(toggle)&&!$('.duringQuiz'));await jump('#welcome');assert(!$(toggle));
   await restore({pauseQuiz:'false'});await jump('#film/02/0');assert(!$(toggle).checked);
   await restore({pauseQuiz:true,speed:2});await jump('#focus/film/02');
   const [second]=points('02');
   assert($(toggle).checked&&$('.deepBar'));
   trigger(audio(),'error');assert(!$('.fallback').hidden);await go();
   frame(t+=Math.ceil((second.at+.05)*500));assertPaused(second);
   click(option(second.q.answer));assert(data().answers[second.key].correct&&!data().progress['02'].done);
   click(at('close'));assert(!state()&&!$('.screen.running'));
   const canvas=win.Path2D;win.Path2D=undefined;
   await jump('#film/76/0');assert($('.vectorSurface'));
   const [other]=points('76');await go();tick(other.at+.15);assertPaused(other);
   click(option((other.q.answer+2)%3));click(at('watch'));assert($('.duringSteps').open&&!$('.duringQuiz canvas'));
   click(at('redo'));click(option(other.q.answer));assert(data().answers[other.key].correct);await next();
   win.Path2D=canvas;
   await restore({pauseQuiz:true});
   let count=0;
   for(const {id} of win.RouteIndex.films){
     if(!full&&!['01','12','75','76'].includes(id))continue;
     await jump('#film/'+id+'/0');
     const rows=points(id);
     await go();
     if(id==='75')assert(!$(toggle));else assert($(toggle).checked);
     for(const p of rows){
       tick(p.at-.02);assert(!state());tick(p.at+.13);assertPaused(p);
       const bad=(p.q.answer+1)%3;
       click(option(bad));assert(!data().answers[p.key].correct&&$(reading(p)+' .miss'));
       assert($('.duringFix').textContent.includes(win.RouteMistakes[p.key].hints[bad].text));
       click(at('redo'));click(option(p.q.answer));assert(data().answers[p.key].correct&&$(reading(p)+' .right'));
       assert(!data().progress[id].done);assert(!data().answers['e/'+id]);
       assert.equal($('.duringCount').textContent,'本集答对 '+p.number+' / '+rows.length+' 题');
       await next();count++
     }
     trigger(audio(),'ended');assert(data().progress[id].done);assert(!state());
     if(+id%10===0){console.log('边看边练，完成第 '+id+' 集，累计 '+count+' 题');global.gc?.()}
   }
   if(full){assert.equal(count,429);assert.equal(Object.keys(data().answers).length,count)}
   click(toggle);assert.equal(data().prefs.pauseQuiz,false);
   console.log('边看边练通过 '+count+' 处停播、讲义同步和订正。另查关闭、快进、拖动、回看、补讲、断点、精学、后台、备份、无音轨与无画布。')
 }finally{
   win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock;delete doc.hidden
 }
}
async function flowTest(full=false){
 const {RouteMastery:api}=win;
 const {rows}=api.plan(win),list=Array.from(rows),row=key=>list.find(r=>r.key===key),plain=r=>r.key;
 const kinds=['concept','case','page','detail'],isClip=r=>kinds.includes(r.type);
 const selected='[name=flow]',playing=()=>$('.lensStart')?.getAttribute('aria-pressed')==='true';
 const focus=k=>'#focus/'+k;
 const applied=()=>!!$('.deepFlow.waiting')&&!$('.flowWait').hidden;
 const blank=()=>({version:1,progress:{},marks:[],prefs:{auto:true,flow:true},answers:{}});
 const restore=async record=>{
   await jump('#mine');win.confirm=()=>true;
   const txt=JSON.stringify(record),file={size:txt.length,text:async()=>txt};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');
   await wait();await wait()
 };
 const fresh=blank(),pairs=[];
 const seen=(r,target)=>{
    const [type,...suffix]=r.key.split('/');
    if(type==='study')(target.pages??={})[suffix.join('/')]=true;
    else if(type==='explain')(target.details??={})[suffix.join('/')]=true;
    else (target.clips??={})['#'+r.key]=true
 };
 let boundaries=0;
 for(const [i,r]of list.entries()){
   const expected=[];
   if(isClip(r))for(let j=i+1;j<list.length&&list[j].group===r.group&&isClip(list[j]);j++)expected.push(list[j]);
   const planned=[r,...expected.slice(0,2)];
   assert.deepEqual(Array.from(api.following(r,fresh),plain),expected.map(plain),r.key);
   assert.deepEqual(Array.from(api.following(r,fresh,planned),plain),expected.slice(0,2).map(plain),r.key);
   assert.equal(api.following(r,fresh,[list[0]]).length,0);
   if(!isClip(r))continue;
   if(!expected.length){boundaries++;continue}
   const earlier=blank();seen(expected[0],earlier);
   assert.deepEqual(Array.from(api.following(r,earlier),plain),expected.slice(1).map(plain));
   if(expected.length>1)assert.equal(api.following(r,fresh,[r,expected[1]]).length,0);
   pairs.push([r,expected[0]])
 }
 assert.equal(pairs.length,1227);assert.equal(boundaries,427);
 assert.equal(new Set(pairs.map(([a,b])=>a.type+'-'+b.type)).size,8);
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,now=win.performance.now;
 const timeout=win.setTimeout,clear=win.clearTimeout;
 let frame=null,t=0,timer=null,hidden=false;
 const token=9966632;
 win.requestAnimationFrame=fn=>{frame=fn;return 8};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 win.setTimeout=(fn,ms,...args)=>{if(ms!==3000)return timeout.call(win,fn,ms,...args);assert(!timer,'不能重复预约下段');timer=fn;return token};
 win.clearTimeout=id=>{if(id===token)timer=null;else clear.call(win,id)};
 Object.defineProperty(doc,'hidden',{get:()=>hidden,configurable:true});
 const finish=()=>{
   if(!playing())click('.lensStart');
   assert(playing());assert(frame,'应有下一帧');const fn=frame;frame=null;
   t+=720000;fn(t);assert(!playing(),'片尾应停播');assert(!frame);
   assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true')
 };
 const run=async next=>{
   assert(applied()&&timer,'应显示下一段名称和暂停键');assert($('.flowWait span').textContent.includes(row(next).title));
   const moved=new Promise(ok=>win.addEventListener('hashchange',ok,{once:true}));
   t+=3000;timer();assert.equal(win.location.hash,focus(next));assert(!timer);
   await Promise.race([moved,new Promise((_,bad)=>{const timeout=setTimeout(()=>bad(Error('未跳转 '+next)),20000);timeout.unref()})]);await wait();
   assert.equal(win.location.hash,focus(next));assert(playing(),'接续时未自动播放 '+next);
   assert.equal($('.deepNow b').textContent,row(next).label);assert($('#main').dataset.guided);
   assert(!applied());assert(!timer)
 };
 try{
   await jump('#mastery');assert(!$(selected).checked);
   await jump(focus('concept/001'));assert(!playing());assert(!$(selected).checked);finish();assert(!timer);
   await jump('#mastery');click(selected);assert.equal(data().prefs.flow,true);
   await jump(focus('concept/001'));assert($(selected).checked);
   click('.clipToggle');assert(!timer);click('.clipToggle');assert(!timer);
   set('.lensControls input',10000);assert(!timer);click('.lensStops button');assert(!timer);
   for(const stop of ['button','hidden','escape','wheel','range','dialog','blur','full','touch','unseen','seek','timeout','history']){
     finish();assert(timer&&applied(),stop);
     if(stop==='button')click('.flowWait button');
     if(stop==='hidden'){hidden=true;trigger(doc,'visibilitychange');hidden=false;trigger(doc,'visibilitychange')}
     if(stop==='escape')key('Escape');
     if(stop==='wheel')trigger(doc,'wheel');
     if(stop==='range')set('.lensControls input',1.25);
     if(stop==='dialog'){click('[data-do="find"]');assert($('#lookup').open);click('[data-do="close"]')}
     if(stop==='blur')trigger(win,'blur');
     if(stop==='full')trigger(doc,'fullscreenchange');
     if(stop==='touch')trigger(doc,'touchmove');
     if(stop==='unseen'){click('.clipToggle');assert(!data().clips['#concept/001'])}
     if(stop==='seek')click('.lensStops button');
     if(stop==='timeout'){t+=5100;timer()}
     if(stop==='history')await jump(focus('concept/001'));
     assert(!timer&&!applied(),stop);assert.equal(win.location.hash,focus('concept/001'));assert(!playing());
   }
   assert(data().prefs.flow);assert(!data().prefs.auto);
   const canvas=$('.lensCanvas'),rect=canvas.getBoundingClientRect;
   canvas.getBoundingClientRect=()=>({top:-600,bottom:-270,height:330});finish();assert(!timer);
   canvas.getBoundingClientRect=rect;finish();assert(timer);
   canvas.getBoundingClientRect=()=>({top:1024,bottom:1354,height:330});timer();assert(!timer&&!applied());
   canvas.getBoundingClientRect=rect;
   click(selected);finish();assert.equal(data().prefs.flow,false);assert(!timer);
   click(selected);assert(data().prefs.flow);
   click('.lensExpand');assert($('.lensScreen').classList.contains('inWindow'));finish();assert(timer);
   click('.flowWait button');assert(!timer);click('.lensExpand');assert(!doc.body.classList.contains('lensCinema'));
   set('.lensControls select',1.5,'change');
   finish();await run('concept/002');finish();await run('study/185/6.2.1');
   assert.equal($('.lensControls select').value,'1.5');
   t+=1000;frame(t);assert(Math.abs(+$('.lensControls input').value-1.5)<.001);
   set('.lensControls select',.75,'change');
   finish();await run('study/186/6.2.1');
   finish();await run('explain/6.2.1');assert(!$(selected));
   assert.equal($('.lensControls select').value,'0.75');
   t+=1000;frame(t);assert(Math.abs(+$('.lensControls input').value-.75)<.001);finish();
   assert(!timer&&!applied());assert.equal($('[data-deep-next]').hash,focus('check/6.2.1'));
   assert.equal(Object.keys(data().answers).length,0);
   await jump(focus('case/001'));$('.caseQuestion details').open=true;finish();assert(!timer);
   $('.caseQuestion details').open=false;finish();await run('study/187/6.2.3');$('.studyRecall details').open=true;finish();assert(!timer);
   await jump(focus('solve/10/15'));assert(!$(selected));finish();assert(!timer&&$('.solveAnswer').open);
   const first=fresh;first.session={minutes:15,keys:['concept/001','concept/002']};
   await restore(first);await jump(focus('concept/001'));assert($(selected).checked);
   finish();await run('concept/002');assert(!$(selected));finish();assert(!timer);
   assert.equal($('[data-deep-next]').hash,'#mastery');assert.equal(data().session.keys.length,2);
   await jump(focus('study/185/6.2.1'));assert(!$(selected));finish();assert(!timer);
   const skip=blank();skip.answers={'u/6.2.1':{pick:win.RouteIndex.units['6.2.1'].quiz[0]}};
   seen(row('study/185/6.2.1'),skip);seen(row('concept/002'),skip);
   await restore(skip);assert(data().answers['u/6.2.1'].correct);
   await jump(focus('concept/001'));assert($('.flowHelp').textContent.includes('2 段'));
   finish();await run('study/186/6.2.1');finish();await run('explain/6.2.1');finish();
   assert(!timer);assert.equal($('[data-deep-next]').hash,focus('case/001'));
   await jump('#concept/001');assert(!$(selected));assert(!$('[name=clipChain]').checked);finish();assert(!timer);
   await jump('#study/185/6.2.1');assert(!$(selected));assert(!$('#pageChain').checked);finish();assert(!timer);
   await jump('#film/01');assert(!$(selected)&&$('[name=auto]').checked);
   const malformed=blank();malformed.prefs.flow='true';await restore(malformed);
   await jump('#mastery');assert(!$(selected).checked);
   const old=blank();delete old.prefs.flow;await restore(old);await jump('#mastery');assert(!$(selected).checked);
   const back=win.Path2D;win.Path2D=undefined;await jump(focus('concept/001'));assert(!$(selected));win.Path2D=back;
   const types=new Set();let sample=0;
   // 完整模式逐组试播，普通模式覆盖所有跨类型交接。
   const freshStart=blank();await restore(freshStart);
   for(const [a,b] of pairs){
     const key=a.type+'-'+b.type;
     if(!full&&types.has(key))continue;
     if(!playing()||win.location.hash!==focus(a.key))await jump(focus(a.key));
     assert($(selected)?.checked,'缺少连播选项 '+a.key);
     finish();await run(b.key);
     assert(a.done(data())&&!b.done(data()),a.key+' 不应提前标记下一段');
     if(!api.following(b,freshStart).length){finish();assert(!timer&&!$(selected),b.key+' 未停在练习前')}
     types.add(key);sample++;
     if(full&&sample%200===0)console.log('精学连播',sample,'/',pairs.length,b.key)
   }
   assert.equal(types.size,8);assert.equal(sample,full?1227:8);
   if(full){
     for(const [i,r] of list.entries())if(isClip(r)&&!isClip(list[i-1])&&!isClip(list[i+1])){
       await jump(focus(r.key));finish();assert(!timer&&!$(selected))
     }
     const completed=data();
     assert(list.filter(isClip).every(r=>r.done(completed)),'所有短片都应停在实际放完之后')
   }
   await jump('#mastery');assert($(selected).checked);click(selected);assert.equal(data().prefs.flow,false);
   console.log('精学顺序逐项检查 2,639 步，1,227 个连续衔接，427 个停止点。已试播 '+sample+' 处，核对限时计划、已学跳过、练习保留、手动标记、隐藏、搜索、倍速、暂停和进度兼容。')
 }finally{
   await jump('#mastery');delete doc.hidden;
   win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=now;win.setTimeout=timeout;win.clearTimeout=clear
 }
}

async function masteryTest(full=false){
 const {RouteIndex:D,RouteLab:L,RoutePractice:P,RouteTransfer:V,RouteHandoff:H}=win;
 const {rows,parts,byURL,groups,chapters}=win.RouteMastery.plan(win);
 const list=Array.from(rows),row=k=>byURL.get(k),url=r=>'#focus/'+r.key;
 const blank=()=>({version:1,progress:{},marks:[],prefs:{auto:true},answers:{},work:{},pages:{},details:{},clips:{},relay:{},labs:{},exercises:{}});
 const restore=async sample=>{
   await jump('#mine');win.confirm=()=>true;
   const txt=JSON.stringify(sample),file={size:txt.length,text:async()=>txt};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');
   await wait();await wait()
 };
 const counts=list.reduce((obj,r)=>{obj[r.type]=(obj[r.type]||0)+1;return obj},{});
 assert.deepEqual(counts,{film:75,quiz:576,lab:75,relay:11,practice:10,case:191,concept:188,page:788,detail:487,solve:238});
 assert.equal(rows.length,2639);assert.equal(parts.length,10);assert.equal(byURL.size,2639);assert.equal(groups.length,110);
 assert.equal(list.filter(r=>r.key.includes('/76')&&!r.chapter).length,0);
 const whole=blank();
 for(const f of D.films.slice(0,75)){
   const id=f.id;
   whole.progress[id]={done:true,pos:f.duration,when:321};
   const reply=(k,p)=>{whole.answers[k]={pick:p,correct:true}};
   reply('e/'+id,f.exam.answer);reply('v/'+id,V[id].answer);
   for(const c of f.codes)if(D.units[c].quiz)reply('u/'+c,D.units[c].quiz[0]);
   const l=L.rows[+id-1];whole.labs[id]={values:l.initial.slice(),pick:l.solve(l.initial).answer}
 }
 for(const r of win.RouteConcepts)if(r.film.id!=='76')whole.clips['#concept/'+r.key]=true;
 for(const r of win.RouteCases)whole.clips['#case/'+r.key]=true;
 for(const r of win.RoutePages)whole.pages[r.page+'/'+r.code]=true;
 for(const r of win.RouteExplanations)whole.details[r.key]=true;
 for(const r of win.RouteChecks)whole.exercises[r.uid]=true;
 for(const r of H)whole.relay[r.key]={done:true,pick:r.answer};
 for(const [i,t]of P.entries())whole.work[i+1]={review:true,text:'我用等候时间核对收益。',values:t.checks.map(q=>String(q[1])),checked:[true,true,true]};
 const fresh=blank();
 for(const [i,r]of list.entries()){
   assert.equal(r.no,i);assert(!r.done(fresh),r.key);assert(r.done(whole),r.key);
   assert.equal(row(r.key),r);assert(!/[ <>"]|undefined|NaN/.test(r.key));
   assert.equal(typeof r.title,'string');assert.equal(typeof r.label,'string');
   assert(r.seconds>=0);
   if(i)assert(r.group.f.stage>=list[i-1].group.f.stage)
 }
 for(let chapter=1;chapter<=24;chapter++){
   const g=groups.filter(r=>r.chapter===chapter);
   assert.equal(g.length,1);
   const keys=Object.entries(D.units).filter(([,u])=>u.chapter===chapter);
   const end=Math.max(...keys.map(([,u])=>+u.film));
   assert.equal(+g[0].f.id,end);
   for(const [c,u]of keys){
     assert(row('film/'+u.film).no<g[0].rows[0].no,c);
     if(u.kind==='exercise')assert.equal(row('check/'+c).group,g[0]);
     else assert.equal(row('check/'+c).group.f.id,u.film)
   }
   for(const r of win.RouteChecks.filter(r=>r.chapter===chapter))assert.equal(row('solve/'+r.chapter+'/'+r.part).group,g[0]);
 }
 assert(row('relay/1').no>row('lab/59').no);assert(row('relay/11').no<row('practice/8').no);
 assert.equal(row('solve/10/15').group.f.id,'55');assert.equal(row('solve/22/1').group.f.id,'65');
 const {session,resolveSession,estimate,forecast}=win.RouteMastery;
 const same=steps=>Array.from(steps,r=>r.key);
 for(const minutes of [15,30,45,60]){
   let count=0,rest=list.slice(),rounds=0;
   const slots=forecast(rows,fresh,minutes);
   assert.equal(slots.length,({15:285,30:133,45:87,60:65})[minutes]);
   assert.equal(forecast(rows,whole,minutes).length,0);
   assert.deepEqual(same(slots.flatMap(s=>s.steps)),same(list));
   while(rest.length){
     const items=session(rest,fresh,minutes);
     assert.deepEqual(same(slots[rounds].steps),same(items));
     assert.equal(slots[rounds].seconds,estimate(items));
     assert.equal(slots[rounds].part,items[0].group.part);
     assert(items.length>0);assert.deepEqual(same(items),same(rest.slice(0,items.length)));
     assert(estimate(items)<=minutes*60||items.length===1);
     assert(items.every(r=>r.group.part===items[0].group.part));
     const again=resolveSession({byURL},{minutes,keys:same(items)});
     assert.deepEqual(same(again),same(items));
     count+=items.length;rest=rest.slice(items.length);rounds++
   }
   assert.equal(count,2639);
   assert(rounds>45,rounds);
   assert.equal(session(rows,whole,minutes).length,0)
 }
 for(const keys of [['film/01','film/01'],['__proto__'],['film/06','film/01'],['film/01','film/06'],[2],['film/76'],[],Array(189).fill('film/01')]){
   assert.equal(resolveSession({byURL},{keys,minutes:60}).length,0)
 }
 assert.equal(session(rows,blank(),-100).length,0);
 const quarter=session(rows,fresh,15);
 assert.equal(quarter.at(-1).key,'check/6.2.1');
 const lead=()=>$('.deepResume .btn').hash;
 await restore({version:1,marks:[],progress:{},answers:{},prefs:{auto:true}});
 await jump('#learn');assert.equal($('.deepCall').hash,'#mastery');
 await jump('#route');assert($('.learnStrip a[href="#mastery"]'));
 await jump('#mastery');assert.equal(lead(),'#focus/film/01');
 // 先选时段再学习。跨页和再次导入后仍指向原定断点，结束与回看都不计新进度。
 assert.equal($('#paceBudget').value,'30');
 assert.equal($('.flowSetting a[href="timetable.pdf"]')?.download,'小约的项目课-半小时课表.pdf');
 assert(read('timetable.pdf').startsWith('%PDF-'));
 const preview=$('#pacePreview').textContent;
 const summary=()=>$('.paceRoad summary').textContent;
 const road=()=>all('.paceRoad li');
 assert(summary().includes('133 次')&&summary().includes('59 小时 45 分钟'),summary());
 assert.equal(road().length,10);
 assert.deepEqual(road().map(li=>li.querySelector('a').hash),Array.from(parts,p=>url(p.rows[0])));
 assert(road().every((li,i)=>li.textContent.includes(P[i].sheet)));
 assert(road()[0].textContent.includes('第 6 章'));
 assert(road()[3].textContent.includes('约 10 次'));
 assert(!$('.paceRoad').textContent.includes('76 集'));
 $('.paceRoad').open=true;
 set('#paceBudget',45,'change');assert(summary().includes('87 次'));
 assert($('.paceRoad').open);
 set('#paceBudget',60,'change');assert.notEqual($('#pacePreview').textContent,preview);assert(summary().includes('65 次'));
 set('#paceBudget',15,'change');assert($('#pacePreview').textContent.includes('随堂题 · 6.2.1'));
 assert(summary().includes('285 次')&&$('.paceRoad').textContent.includes('最长约 17 分钟'));
 assert(!data().session);assert(!data().prefs.studyMinutes);
 const start='[data-start-session]',stop='[data-end-session]';
 const begin=async()=>{
   const event=new Promise(resolve=>win.addEventListener('hashchange',resolve,{once:true}));
   click(start);await event;await wait();await wait()
 };
 await begin();
 assert.equal(win.location.hash,'#focus/film/01');
 assert($('.deepNow span').textContent.startsWith('本次 1 / '+quarter.length+' '));
 assert.deepEqual(data().session.keys,same(quarter));assert.equal(data().prefs.studyMinutes,15);
 const unfinished=data();unfinished.progress['01']=whole.progress['01'];
 await restore(unfinished);await jump('#mastery');
 assert.equal(lead(),'#focus/test/01');assert.equal($('.paceButtons a').hash,lead());assert(!$('.paceRoad'));
 assert.deepEqual(all('.pace li a').map(q=>q.hash),Array.from(quarter,url));
 await jump('#focus/check/6.2.1');assert.equal($('[data-deep-skip]').hash,'#focus/test/01');
 await jump('#focus/film/02');assert(!$('.deepNow').textContent.includes('本次'));
 await jump('#mastery/8');click(stop);assert($('.pace').open);assert.equal($('#paceBudget').value,'15');
 assert.equal($('#deepStage').value,'8');assert.equal(lead(),'#focus/test/01');
 assert(!data().session);assert(data().progress['01'].done);
 assert.equal($('.paceRoad a').hash,'#focus/test/01');
 const short=JSON.parse(JSON.stringify(whole));delete short.answers['u/6.2.1'];delete short.progress['06'];
 await restore(short);await jump('#mastery');
 assert.equal(road().length,2);assert(summary().includes('2 次'));
 assert.deepEqual(all('.paceRoad a').map(a=>a.hash),['#focus/check/6.2.1','#focus/film/06']);
 assert(road().every(li=>li.textContent.includes('已完成 · ')));
 await begin();assert.equal(win.location.hash,'#focus/check/6.2.1');
 assert.deepEqual(data().session.keys,['check/6.2.1']);assert(!$('.deepBar [data-deep-next]'));
 click('[data-quiz="u/6.2.1"] [data-answer="'+D.units['6.2.1'].quiz[0]+'"]');
 assert.equal($('.deepBar [data-deep-next]').hash,'#mastery');
 assert.equal($('#afterAnswers [data-next-action]').hash,'#mastery');
 await jump('#mastery');assert($('.pace.finished'));assert(!$('.paceRecall'));assert.equal(lead(),'#focus/film/06');
 click(stop);assert.equal($('#paceBudget').value,'30');assert.equal(lead(),'#focus/film/06');
 await jump('#focus/check/6.2.1');assert.equal($('.deepBar [data-deep-next]').hash,'#focus/film/06');
 // 回看本次已完成的计划时，出一题刚学过的例子。标记、翻看和取消均不计为新进度。
 const complete={...whole,session:{minutes:15,keys:same(quarter)}};
 const studies=quarter.filter(r=>r.type==='page');assert(studies.length>=2);
 const ask=step=>win.RouteRecall.find(([key])=>key===step.key.slice(6))[2];
 await restore(complete);await jump('#mastery');
 assert.equal($('.paceRecall .recallPrompt').textContent,ask(studies.at(-1)));
 assert.equal($('.paceRecall .line:last-child a').hash,'#'+studies.at(-1).key);
 assert(!$('.paceRecall details').open);click('.paceRecall summary');assert($('.paceRecall details').open);
 const recalled=data();
 click('.paceRecall .recallPin');
 assert.deepEqual(data(),{...recalled,retry:{[studies.at(-1).key.slice(6)]:true}});
 click('.paceRecall .recallPin');assert.deepEqual(data(),recalled);
 const reviewKey=studies[0].key.slice(6);
 await restore({...complete,retry:{[reviewKey]:true}});await jump('#mastery');
 assert.equal($('.paceRecall .recallPrompt').textContent,ask(studies[0]));
 assert.equal($('.paceRecall .recallPin').getAttribute('aria-pressed'),'true');
 click(stop);assert(!$('.paceRecall'));assert.deepEqual(data().retry,{[reviewKey]:true});
 const stale={...whole,prefs:{studyMinutes:42},session:{minutes:15,keys:['<script>','film/01']}};
 await restore(stale);await jump('#mastery');assert(!$('.pace'));assert(!data().prefs.studyMinutes);
 await restore(fresh);await jump('#mastery');
 console.log('15、30、45、60 分钟计划覆盖所有步骤，断点续学、跳过、回想和取消通过。');
 const chapterBar=n=>'.deepChapter[data-chapter="'+n+'"]';
 assert.equal(all('.deepChapter').length,24);
 assert($('.deepMap summary').textContent.includes('0 / 24'));
 assert.deepEqual([0,1,2,3,4,5].map(i=>chapters.reduce((n,c)=>n+c.columns[i].rows.length,0)),[91,378,788,487,426,238]);
 for(const {ch,last,columns,items} of chapters){
   const li=chapterBar(ch.n),c=ch.n;
   assert.equal($(li+' .link').hash,'#chapter/'+c);
   assert.equal($(li+' .btn').hash,url(items[0]));
   assert.equal($(li+' small').textContent,'第 '+last+' 集后回顾');
   assert.deepEqual(all(li+' .deepCounts .pending').map(a=>a.hash),Array.from(columns,q=>url(q.rows[0])));
   assert.deepEqual(all(li+' .deepCounts b').map(b=>b.textContent),Array.from(columns,q=>'0 / '+q.rows.length));
   assert.equal(columns[4].rows.length,ch.units.length);
   assert(items.every(r=>r.type==='film'?r.group.f.codes.some(k=>D.units[k].chapter===c):r.chapter===c))
 }
 for(const p of parts){
   await jump('#mastery/'+p.stage.id);
   assert.equal($('#deepStage').value,String(p.stage.id));assert.equal(all('.deepStep[aria-current=step]').length,1);
   assert.equal(all('.deepGroup').length,p.groups.length);assert.equal(all('.deepGroup details[open]').length,1);
   assert.deepEqual(all('.deepStep').map(a=>a.hash),Array.from(p.rows,url))
 }
 await jump('#focus/__proto__');assert($('.deepResume'));assert(!$('.deepBar'));
 await jump('#focus/film/76');assert($('.deepResume'));assert(!$('.deepBar'));
 const next=()=>$('.deepBar [data-deep-next]')?.hash,action='[data-deep-act]';
 const check=k=>assert.equal(next(),k?'#focus/'+k:'#mastery');
 const open=async k=>{
   await jump('#focus/'+k);const r=row(k);
   assert.equal($('.deepHome').hash,'#mastery/'+r.group.f.stage);
   assert.equal($('#main').dataset.guided,r.type);assert.equal(all('.deepBar').length,1);
   assert.equal($('.deepNow b').textContent,r.label)
 };
 await open('film/01');assert($('[name=auto]').checked);assert(!next());
 click(action);await wait();assert($('.screen.running'));
 trigger($('audio'),'ended');await wait();
 assert.equal(win.location.hash,'#focus/film/01');
 assert.equal($('.endPanel [data-v=test]').dataset.go,'#focus/test/01');check('test/01');
 assert.equal(data().prefs.auto,true);
 await open('test/01');const key='e/01',ans=D.films[0].exam.answer;
 const answer=(k,p)=>click('[data-quiz="'+k+'"] [data-answer="'+p+'"]');
 answer(key,(ans+1)%3);assert(!next());assert($('[data-fix="e/01"]'));
 click(action);assert.equal(data().answers[key].correct,false);
 assert.equal(doc.activeElement,$('[data-quiz="e/01"] [data-answer]'));
 answer(key,ans);check('concept/001');assert.equal($('[data-next-action]').hash,next());
 await jump('#learn');assert.equal($('.learnFocus .btn').hash,'#change/01');
 await jump('#mastery');assert.equal(lead(),'#focus/concept/001');
 await open('concept/001');assert.equal($('[data-deep-skip]').hash,'#focus/concept/002');
 click('.clipToggle');check('concept/002');click('.clipToggle');assert(!next());
 await open('concept/002');click('.clipToggle');check('study/185/6.2.1');
 await jump('#mastery');assert.equal(lead(),'#focus/concept/001');
 await open('concept/001');click('.clipToggle');check('study/185/6.2.1');
 await open('study/185/6.2.1');click('.clipToggle');check('study/186/6.2.1');
 await open('study/186/6.2.1');click('.clipToggle');check('explain/6.2.1');
 await open('explain/6.2.1');click('.clipToggle');assert(data().details['6.2.1']);check('check/6.2.1');
 await open('check/6.2.1');click(action);
 const uk='u/6.2.1',q=D.units['6.2.1'].quiz;answer(uk,(q[0]+1)%3);assert(!next());click(action);
 assert.equal(doc.activeElement,$('[data-quiz="u/6.2.1"] [data-answer]'));answer(uk,q[0]);check('case/001');
 await open('case/001');click('.clipToggle');check('study/187/6.2.3');
 await open('change/01');click(all('.varyOption')[(V['01'].answer+1)%3]);assert(!next());
 click(action);assert.equal(doc.activeElement,$('.varyOption'));click(all('.varyOption')[V['01'].answer]);check('lab/01');
 await open('lab/01');click('[data-lab-trial]');const l=L.rows[0],v=l.trial[1],good=l.solve(v).answer;
 click(all('.labPick')[(good+1)%all('.labPick').length]);assert(!next());
 const prior=data().labs['01'];assert.deepEqual(prior.values,Array.from(v));
 await jump('#mastery');await open('lab/01');assert.equal($('#labPrompt').textContent,l.solve(v).prompt);
 click(all('.labPick')[(good+1)%all('.labPick').length]);click(action);assert(!$('.labPick').disabled);
 click(all('.labPick')[good]);check('film/02');
 await open('solve/10/15');click('.clipToggle');assert(data().exercises['10-15']);assert(next());
 await open('relay/1');click('[data-relay-pick="'+H[0].answer+'"]');assert(!next());click('#relaySeen');check('relay/2');
 await open('relay/2');click('#relaySeen');click(action);assert(!next());click('[data-relay-pick="'+H[1].answer+'"]');check('relay/3');
 const kept=data();await restore(kept);await jump('#mastery');
 assert.equal(lead(),'#focus/study/187/6.2.3');assert.equal($('.deepStep[aria-current=step]').hash,lead());
 await jump('#film/01');assert(!$('.deepBar'));assert.equal($('#main').dataset.guided,undefined);
 assert($('[name=auto]').checked);assert.equal($('[data-next-action]').hash,'#film/02');
 const stage1=JSON.parse(JSON.stringify(whole));
 delete stage1.work[1];delete stage1.progress['06'];
 await restore(stage1);await jump('#mastery');assert.equal(lead(),'#focus/practice/1');
 await open('practice/1');click(action);assert.equal(doc.activeElement,$('.workForm fieldset input'));click('.workForm button[type=submit]');
 click(action);assert.equal(doc.activeElement,$('.workForm fieldset input'));
 for(const [i,[,right,opt]]of P[0].checks.entries()){
   if(Array.isArray(opt))click('[name=answer'+i+'][value="'+right+'"]');
   else set('[name=answer'+i+']',right)
 }
 set('#memo','把改善晚高峰等候列作收益指标。');for(let j=0;j<3;j++)click('[name=rubric'+j+']');
 check('film/06');assert.equal($('#deskContinue a').hash,next());click('[name=rubric0]');assert(!next());
 click('[name=rubric0]');check('film/06');
 await restore(whole);await jump('#mastery');assert.equal(lead(),'#practice');
 assert(!$('.deepStep[aria-current]'));assert($('.deepResume').textContent.includes('2639 / 2639'));
 assert($('.deepMap summary').textContent.includes('24 / 24'));assert.equal(all('.deepCounts .complete').length,144);
 assert(!data().progress['76']);
 await open('practice/10');check();await open('film/01');check();
 await jump('#learn');assert.equal($('.learnFocus .btn').hash,'#practice');
 const missing=JSON.parse(JSON.stringify(whole));delete missing.pages['185/6.2.1'];delete missing.exercises['10-15'];
 await restore(missing);await jump('#mastery/8');assert.equal(lead(),'#focus/study/185/6.2.1');
 assert.equal($('.deepStep[aria-current=step]').hash,'#focus/solve/10/15');
 assert($('.deepMap summary').textContent.includes('22 / 24'));
 assert.deepEqual(all('.deepCounts .pending').map(a=>a.hash),['#focus/study/185/6.2.1','#focus/solve/10/15']);
 assert.equal($(chapterBar(6)+' .btn').hash,lead());assert.equal($(chapterBar(10)+' .btn').hash,'#focus/solve/10/15');
 await open('solve/10/15');click('.clipToggle');check('study/185/6.2.1');
 await jump('#mastery/1');assert.equal(lead(),'#focus/study/185/6.2.1');
 await open('study/185/6.2.1');click('.clipToggle');check();
 console.log('精学 2639 步、24 章延后核对、跳过与补学、分享进度、错题订正、连播隔离、10 份实作和选修隔离通过。');
 if(full){
   await restore(fresh);
   const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
   let t=0,frame;win.requestAnimationFrame=fn=>{frame=fn;return 5};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
   try{
     for(const [i,r] of list.entries()){
       await open(r.key);assert(!next(),r.key);assert($(action),r.key);assert(!r.done(data()),r.key);
       const [type,id,part]=r.key.split('/');
       if(type==='film')trigger($('audio'),'ended');
       else if(type==='check')answer('u/'+id,D.units[id].quiz[0]);
       else if(type==='test')answer('e/'+id,D.films[+id-1].exam.answer);
       else if(type==='change')click(all('.varyOption')[V[id].answer]);
       else if(type==='lab')click(all('.labPick')[whole.labs[id].pick]);
       else if(type==='practice'){
         for(const [j,[,right,opt]]of P[+id-1].checks.entries()){
           if(Array.isArray(opt))click('[name=answer'+j+'][value="'+right+'"]');else set('[name=answer'+j+']',right)
         }
         set('#memo','核对第 '+id+' 阶段。');click('.workForm button[type=submit]');for(let j=0;j<3;j++)click('[name=rubric'+j+']')
       }else{
         if(type==='relay')click('[data-relay-pick="'+H[+id-1].answer+'"]');
         click(action);assert(frame,r.key);t+=1000*(r.seconds+2);frame();
         if(type==='solve')assert($('.solveAnswer').open);
         if(type==='study')assert(data().pages[id+'/'+part]);
         if(type==='explain')assert(data().details[r.key.slice(8)])
       }
       assert(r.done(data()),r.key);check(list[i+1]?.key);
       if((i+1)%100===0||i+1===list.length)console.log('依次学习',i+1,'/',list.length,'已核对至',r.key);
       if((i+1)%50===0)global.gc?.();
     }
   }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
   await jump('#mastery');assert.equal(lead(),'#practice');assert.equal(Object.keys(data().answers).length,576);
   assert(!data().clips['#concept/189']);assert.equal(data().prefs.auto,true)
 }
}
async function exerciseTest(full=false){
 const rows=Array.from(win.RouteChecks),path=r=>'#solve/'+r.chapter+'/'+r.part;
 const restore=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 const old={version:1,progress:{},marks:[],prefs:{},answers:{}};
 await restore(old);assert.deepEqual(data().exercises,{});
 await restore({...old,exercises:{'10-15':true,'07-05':true,'21-03':'yes','24-08':1,constructor:true}});
 assert.deepEqual(data().exercises,{'10-15':true});
 await jump('#learn');const focus=$('.learnFocus .btn').hash;assert($('.learnLinks a[href="#exercises"]'));
 await jump('#book');assert.equal(all('.chapterBody .exChapterLink').length,24);assert($('.clipDirectory a[href="#exercises"]'));
 await jump('#exercises');assert.equal(all('.exTile').length,24);assert.equal(all('#exType option').length,7);
 click('[data-ex-word="639"]');assert.equal(all('.solveRow').length,7);
 set('#exWord','第 333 页');assert.deepEqual(all('.solveRow').map(a=>a.hash),['#solve/10/14','#solve/10/15']);
 click('#exLeft');assert.equal(all('.solveRow').length,1);click('#exLeft');
 set('#exWord','<img src=x>');assert(!$('#exRows img'));assert(!$('.solveRow'));click('#exReset');
 for(const [kind,n]of Object.entries({选择:150,判断:39,案例:17,简答:1,问答:5,思考:26})){
   set('#exType',kind,'change');assert.equal(all('.solveRow').length,n,kind)
 }
 click('#exReset');
 await jump('#solve/99/20');assert(!$('.lensCanvas'));assert.equal(all('.exTile').length,24);
 await jump('#solve/7/5');assert(!$('.lensCanvas'));assert.equal(all('.solveRow').length,4);
 const fallback=win.Path2D;win.Path2D=undefined;await jump('#solve/21/3');assert(!$('.lensCanvas'));assert($('.solveScript').open);win.Path2D=fallback;
 const picked=full?rows:rows.filter(r=>r.part===1||['01-07','02-07','10-06','10-14','10-15','18-09','21-03','21-07','24-11'].includes(r.uid));
 const base=data(),raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let t=0,frame;win.requestAnimationFrame=fn=>{frame=fn;return 4};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 const tick=async to=>{
   assert(frame);const fn=frame;frame=null;t+=100000;
   const moved=to?new Promise(ok=>win.addEventListener('hashchange',()=>ok(),{once:true})):null;fn(t);
   if(to){
     assert.equal(win.location.hash,to);
     await Promise.race([moved,new Promise((_,bad)=>{const timer=setTimeout(()=>bad(Error('解题未连播')),15000);timer.unref()})]);
     await wait()
   }
 };
 try{
   await jump('#solve/21/3');click('.lensStart');click('[data-do="find"]');assert(!frame);
   set('#lookup input','25.7854%');await wait();await wait();assert($('.result[href="#solve/21/3"]'));click('[data-do="close"]');
   await jump('#solve/7/1');assert(!$('#solveChain').checked);
   click('#solveChain');click('.lensStart');
   for(let i=1;i<=4;i++){
     assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
     await tick(i===4?'':'#solve/7/'+(i+1));
     assert(data().exercises['07-0'+i])
   }
   assert(!frame);assert(!$('#solveChain'));assert($('.solveAnswer').open);assert.equal($('.clipNext').hash,'#exercises/8');
   click('.clipToggle');assert.equal(data().exercises['07-04'],undefined);click('.clipToggle');
   let drawings=0;
   for(const r of picked){
     const {film:f}=r,n=f.nodes[0];
     await jump(path(r));assert(!$('.solveAnswer').open);assert(!frame);
     assert.equal($('.exAnswerText').textContent,r.answer);
     assert.equal($('.studyPrompt').textContent,f.subs[0][2]);assert.equal($('.lensQueue [aria-current]').hash,path(r));
     assert.equal($('.caseOrigin a').hash,'#film/'+f.id+'/'+r.origin);
     assert.equal($('.caseOrigin a:nth-child(2)').hash,'#read/'+r.code+'/'+r.article);
     assert.equal(all('.lensStops button').length,4);assert.equal(all('.conceptExplanation').length,3);
     Object.defineProperty($('.lensCanvas'),'clientWidth',{value:370,configurable:true});
     for(const [i,s]of n.steps.entries()){
       click('.lensStops [data-lens-step="'+i+'"]');
       assert($('.lensCap b').textContent.includes(s.cause));assert.equal($('.lensCap span').textContent,f.subs[i+1][2]);
       if(s.drawing){click('[data-case-figure="'+i+'"]');drawings++;
         assert(Math.abs(+$('.lensControls input').value-((n.steps[i+1]?.at??n.recap)-.75))<.03)}
     }
     click('.lensStops [data-lens-step="3"]');assert.equal($('.lensCap span').textContent,n.takeaway);
     click('.lensStart');await tick();assert(data().exercises[r.uid]);assert($('.solveAnswer').open);
     if(r.part===1||['10-15','21-03','24-11'].includes(r.uid)){
       await jump('#exercises/'+r.chapter);assert.deepEqual(all('.solveRow').map(a=>a.hash),rows.filter(q=>q.chapter===r.chapter).map(path));
       await jump('#book/'+r.page);assert($('.exInBook a[href="'+path(r)+'"]'))
     }
   }
   for(const k of ['progress','answers','work','marks','pages','relay','clips','labs','last'])assert.deepEqual(data()[k],base[k]);
   console.log('章末解题已验证',picked.length,'项，定位图解',drawings,'处');
   if(full)assert.equal(drawings,284)
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
 const keep=data();await jump('#mine');assert($('.workLink a[href="#exercises"]').textContent.includes(Object.keys(keep.exercises).length+' / 238'));
 await restore(old);assert.deepEqual(data().exercises,{});await restore(keep);assert.deepEqual(data().exercises,keep.exercises);
 await jump('#learn');assert.equal($('.learnFocus .btn').hash,focus);
 let refs=0;
 for(const r of rows.filter(r=>r.part===1&&(full||[1,10,21,24].includes(r.chapter)))){
   await jump('#read/'+r.code+'/'+r.article);
   const notes=new Map(win.RouteReadIndex).get(r.code);
   const group=rows.filter(q=>q.code===r.code);
   for(const x of group){
     assert.equal(notes[x.article],x.ref,x.uid);assert($('.exercisePoint[href="'+path(x)+'"]'));
     refs++
   }
   assert($('.exLessonLinks a[href="#exercises/'+r.chapter+'"]'));
   assert.equal(errors.length,0)
 }
 if(full)assert.equal(refs,238);
 console.log('讲义与题号双向检查',refs,'项。正常停播，恢复旧档后正课、动手推演和学习顺序不变。')
}
async function labTest(full=false){
 const {rows,build}=win.RouteLab,idx=win.RouteIndex;
 const prior=data(),old=prior.version?JSON.parse(JSON.stringify(prior)):{version:1,progress:{},answers:{},marks:[],prefs:{}};
 const save=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 delete old.labs;await save(old);assert.deepEqual(data().labs,{});
 await save({...old,labs:{'01':{values:[8,0],pick:0},'23':{values:[7,3],pick:1},'72':{values:[4,6],pick:60},
   '74':{values:[25.87],pick:0},'75':{values:[7,0],pick:'0'},'76':{values:[7,0],pick:0},constructor:{}}});
 assert.deepEqual(data().labs,{'01':{values:[8,0],pick:0}});
 await save(old);
 const before=data();await jump('#learn');const initial=$('.learnFocus .btn').hash;assert($('.learnLinks a[href="#lab"]'));
 await jump('#route');assert($('.stageCheck a[href="#lab/stage/1"]'));
 await jump('#book');assert($('.clipDirectory a[href="#lab"]'));
 await jump('#lab');assert.equal(all('.labRow').length,75);assert.equal(all('.labChapter').length,10);
 for(const n of [1,7,10]){
   await jump('#lab/stage/'+n);
   assert.deepEqual(all('.labRow').map(a=>a.hash),Array.from(idx.films.filter(f=>f.stage===n),f=>'#lab/'+f.id))
 }
 for(const id of ['01','24','75','76']){
   await jump('#film/'+id);
   if(id==='76')assert(!$('.labEntry'));else assert.equal($('.labEntry .btn').hash,'#lab/'+id)
 }
 const fallback=win.Path2D;
 win.Path2D=undefined;await jump('#lab/01');click('.labPick');
 assert(!$('.lensCanvas'));assert($('.lensStops').hidden);assert.equal(all('.conceptExplanation').length,3);win.Path2D=fallback;
 await jump('#lab/74');
 const input='[data-lab-number="0"]',slide='[data-lab-field="0"]';
 assert.equal(+$(input).value,25.87);assert.equal(+$(slide).value,2587);
 for(const invalid of ['','-2','100','20.128']){
   set(input,invalid);assert($('.labPick').disabled);assert(!$('.lensCanvas'))
 }
 set(input,'25.78');assert(!$('.labPick').disabled);assert.equal(+$(slide).value,2578);assert($('#labPrompt').textContent.includes('25.78%'));
 set(slide,2587);assert.equal(+$(input).value,25.87);
 assert($('.labBack a[href="#study/639/21.3"]'));
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,now=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 8};win.cancelAnimationFrame=()=>{frame=null};
 win.performance.now=()=>t;
 const reduce=win.matchMedia;
 win.matchMedia=q=>({matches:/reduced-motion/.test(q)});
 const seen=Array.from(rows).filter(r=>full||['01','06','14','23','25','44','52','56','72','73','74','75'].includes(r.id));
 try{
   let moves=0,answers=0;
   for(const r of seen){
     const url='#lab/'+r.id;
     await jump(url);assert(!frame);assert(!$('.lensScreen'));
     assert.equal($('main h1').textContent,r.title);
     assert.equal(all('[data-lab-field]').length,r.fields.length);
     const first=build(r,r.initial,idx),second=build(r,r.trial[1],idx);
     assert.equal($('#labPrompt').textContent,first.prompt);
     const wrong=(first.answer+1)%first.choices.length;
     click(all('.labPick')[wrong]);answers++;
     assert.equal(all('.labPick.right').length,1);assert.equal(all('.labPick.missed').length,1);
     assert(all('.labPick').every(el=>el.disabled));assert.equal(+$('.labPick.right').dataset.labPick,first.answer);
     assert($('.labReveal').textContent.includes(first.verdict));assert($('.labTake').textContent.includes(first.tip));
     assert.equal(data().labs[r.id].pick,wrong);assert.deepEqual(data().labs[r.id].values,Array.from(r.initial));
     assert.equal(all('.conceptExplanation').length,3);assert.equal(all('.lensStops button').length,4);
     assert.equal($('.labBack a').hash,'#unit/'+r.code);
     assert($('.lensCanvas'));
     Object.defineProperty($('.lensCanvas'),'clientWidth',{value:354,configurable:true});trigger(win,'resize');
     for(const [i,b]of all('[data-case-figure]').entries()){
       click(b);assert(!frame);
       const at=+$('.lensControls input').value,step=first.film.nodes[0].steps[i];
       assert(at>step.at&&at<(first.film.nodes[0].steps[i+1]?.at??first.film.nodes[0].recap));
       assert($('.lensCap b').textContent.includes(step.title));
       assert.equal($('.lensCap span').textContent,first.steps[i].caption);
       assert.equal($('.lensStops [aria-pressed=true]').textContent,step.title);moves++
     }
     click(all('.lensStops button').at(-1));assert.equal($('.lensCap span').textContent,first.verdict);
     click('.lensStart');assert(frame);click('[data-lab-trial]');assert(!frame);assert(!$('.lensCanvas'));
     assert.equal($('#labPrompt').textContent,second.prompt);
     assert.deepEqual(all('[data-lab-field]').map(el=>+el.value),Array.from(r.trial[1]));
     click(all('.labPick')[second.answer]);answers++;assert(!$('.labPick.missed'));
     assert.equal($('.labCompare>div:first-of-type p:last-child').textContent,first.verdict);
     assert.equal($('.labCompare>div:last-of-type p:last-child').textContent,second.verdict);
     const retry=$('.labDetails .pair a').hash;assert.equal(retry,url+'/'+r.trial[1].join(','));
     click('[data-lab-again]');assert(!$('.lensCanvas'));assert(!$('.labPick').disabled);
     await jump(retry);assert(!$('.lensCanvas'));assert.equal($('#labPrompt').textContent,second.prompt);
     click('[data-lab-reset]');assert.equal($('#labPrompt').textContent,first.prompt);
     assert.deepEqual(all('[data-lab-field]').map(el=>+el.value),Array.from(r.initial));
     const sel=fieldNodes=>fieldNodes.map(el=>+el.value);
     for(const [i,f]of r.fields.entries()){
       const q='[data-lab-field="'+i+'"]',dst=r.initial[i]===f[3]?f[2]:f[3];
       set(q,dst,f[6]?'change':'input');
       const values=sel(all('[data-lab-field]'));assert.equal(values[i],dst);
       assert.equal($('#labPrompt').textContent,r.solve(values).prompt)
     }
     assert(!$('.labPick').disabled);assert(!$('.lensScreen'));assert(!errors.length)
   }
   await jump('#lab/74');click('.labPick');assert(frame);key('/');assert(!frame);
   set('#lookup input','把答案代回现金流');await wait();await wait();assert($('.result[href="#lab/74"]'));
   await jump('#lab/23');click('.labPick');assert(frame);const fn=frame;frame=null;t+=120000;fn(t);assert(!frame);assert.equal($('.lensStart').textContent,'重播');
   await jump('#lab');assert.equal(all('.labBadge').length,seen.length);
   for(const key of ['answers','clips','relay','pages','work','progress','last'])assert.deepEqual(data()[key],before[key],key);
   const snapshot=data();await jump('#mine');assert($('.clipRecord a[href="#lab"]'));
   await save(old);assert.deepEqual(data().labs,{});await save(snapshot);assert.deepEqual(data().labs,snapshot.labs);
   await jump('#learn');assert.equal($('.learnFocus .btn').hash,initial);
   console.log('动手推演通过 '+seen.length+' 集、'+answers+' 次判断、'+moves+' 次图解定位。可改值、并排复核、窄屏读字幕、备份恢复，主线进度保持独立。')
 }finally{
   win.matchMedia=reduce;win.performance.now=now;win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf
 }
}
async function repairTest(full=false){
 const rows=win.RouteMistakes,keys=Object.keys(rows),d='#remedy',opened=d+'[open]';
 assert.equal(keys.length,581);
 const answer=(key,i)=>key.startsWith('v/')?all('#changeQuestion .varyOption')[i]:$('[data-quiz="'+key+'"] [data-answer="'+i+'"]');
 const fix=key=>$('[data-fix="'+key+'"]');
 const redo=key=>key.startsWith('v/')?$('#changeQuestion [data-retry-variant]'):$('[data-redo="'+key+'"]');
 const route=k=>({e:'#test/',v:'#change/',u:'#check/'})[k[0]]+k.slice(2);
 const chosen=full?keys:['e/01','v/01','u/6.2.1','v/23','u/14.6','u/21.2.7','e/76','u/25','u/26.2'];
 const old=win.localStorage.getItem(saveKey);
 let episodes=0,clips=0,nowId='';
 for(const k of chosen){
   const row=rows[k],at='#film/'+row.id;
   if(row.id!==nowId){await jump(at);episodes++;nowId=row.id}
   if(k.startsWith('u/'))click('[data-tab=notes]');
   else click('[data-tab=test]');
   if(redo(k))click(redo(k));
   for(let i=0;i<row.options.length;i++){
     if(row.answer===i)continue;
     assert(answer(k,i)&&!answer(k,i).disabled,k);
     click(answer(k,i));
     assert.deepEqual(data().answers[k],{pick:i,correct:false});
     const hint=row.hints[i],opener=fix(k);
     assert(opener&&opener.closest('.fixNote').textContent.includes(hint.text),k+'/'+i);
     assert.equal(+opener.dataset.pick,i);
     const previous=JSON.stringify(data());
     click(opener);
     assert($(opened),'补讲没打开 '+k);
     assert.equal(win.location.hash,at);
     assert.equal($('#fixTitle').textContent,hint.film.title);
     assert.equal($(d+' .fixQuestion').textContent,row.question);
     assert.equal(all(d+' .conceptExplanation').length,4);
     assert($(d+' .conceptExplanation').textContent.includes(row.options[i]),k);
     assert(all(d+' .conceptExplanation')[2].textContent.includes(row.options[row.answer]));
     assert.equal(all(d+' .lensStops button').length,4);
     assert.equal($(d+' .lensStart').textContent,'暂停');
     assert($('audio').paused);
     const link=$(d+' .fixFurther');
     if(row.related==='-')assert(!link);
     else{
       const clip=({p:win.RoutePages,c:win.RouteCases,m:win.RouteConcepts})[row.related[0]][+row.related.slice(1)-1];
       assert.equal(clip.film.id,row.id);assert(link.textContent.includes(clip.film.title));
       assert.equal(link.hash,row.related[0]==='p'?'#study/'+clip.page+'/'+clip.code:'#'+(row.related[0]==='m'?'concept':'case')+'/'+clip.key)
     }
     click(d+' [data-case-figure]');assert.equal($(d+' .lensStart').textContent,'继续');
     const slider=$(d+' input[type=range]');
     assert(Math.abs(+slider.value-hint.film.nodes[0].steps[2].at+.75)<.05);
     click(d+' [data-lens-step="3"]');assert(+slider.value>hint.film.duration-.2);
     key('/');assert(!$('#lookup[open]'));
     if(!clips){
       key('f');assert($(d+' .inWindow'));key('Escape');assert(!$(d+' .inWindow')&&$(opened));
       key('ArrowLeft');assert(+slider.value<hint.film.duration-5);
       click(d+' .fixExit');assert.equal(doc.activeElement,opener);
       assert(!$(opened));click(opener);
       key('Escape');assert(!$(opened));click(opener);
       trigger($(d),'cancel');assert(!$(opened));click(opener)
     }
     click(d+' .fixRetry');assert(!$(opened));assert.equal($(d).textContent,'');
     assert(!doc.body.classList.contains('fixReading')&&!doc.body.classList.contains('lensCinema'));
     assert(!fix(k)&&!answer(k,i).disabled);assert.equal(doc.activeElement,answer(k,0));
     assert.equal(JSON.stringify(data()),previous,'未再次提交不得改动上次答案 '+k);
     assert.equal(errors.length,0);clips++
   }
   click(answer(k,row.answer));assert(!fix(k));assert(data().answers[k].correct)
 }
 assert.equal(clips,chosen.length*2);
 // 订正未完成时从错题本再次打开，返回原来那道题，保留答题历史。
 const examples=['e/01','v/01','u/6.2.1','u/25'];
 for(const k of examples){
   await jump(route(k));const row=rows[k],pick=(row.answer+1)%3;
   click(answer(k,pick));assert(fix(k))
 }
 await jump('#mine/wrong');
 for(const k of examples){
   const previous=JSON.stringify(data());
   click(fix(k));assert($(opened));
   click(d+' .fixRetry');
   assert.equal(win.location.hash,route(k));await jump(route(k));
   assert(!answer(k,0).disabled);assert.equal(JSON.stringify(data()),previous);
   click(answer(k,rows[k].answer));await jump('#mine/wrong');assert(!fix(k))
 }
 await jump('#test/01');const row=rows['e/01'],i=(row.answer+1)%3;
 click(ctrl('toggle'));await wait();assert(!$('audio').paused);
 click(answer('e/01',i));click(fix('e/01'));assert($('audio').paused&&$(opened));
 click(d+' .clipStill');assert($(d+' .stillDialog[open] .stillPane svg'));assert.equal(all('dialog[open]').length,2);
 click(d+' [data-still=next]');assert.equal($(d+' .stillRead h2').textContent,row.hints[i].film.nodes[0].steps[1].title);
 $(d+' .stillRead h2').dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
 assert($(opened)&&!$(d+' .stillDialog[open]')&&$('audio').paused);assert.equal(data().answers['e/01'].pick,i);
 // 没有画布时仍能阅读全部解释并重答，不能误触正课快捷键。
 click(d+' .fixExit');
 const getContext=win.HTMLCanvasElement.prototype.getContext;
 win.HTMLCanvasElement.prototype.getContext=()=>{throw Error('画布不可用')};
 try{
   click(fix('e/01'));assert($(opened)&&!$(d+' canvas')&&$(d+' details').open);
   assert.equal(all(d+' .conceptExplanation').length,4);
   assert($(d).textContent.includes(row.hints[i].text.slice(0,7)));
   click(d+' .fixExit')
 }finally{win.HTMLCanvasElement.prototype.getContext=getContext}
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 5};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 try{
   const before=JSON.stringify(data());click(fix('e/01'));assert(frame);t=90000;frame();
   assert.equal($(d+' .lensStart').textContent,'重播');assert.equal(JSON.stringify(data()),before);
   assert($(d+' .fixFoot').textContent.includes('看完了'));
   click(d+' .lensStart');assert(frame);
   trigger(win,'pagehide');assert(!$(opened));assert(!frame)
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
 click(fix('e/01'));await jump('#route');assert(!$(opened));assert.equal($(d).childNodes.length,0);
 assert.equal(errors.length,0);
 if(old)win.localStorage.setItem(saveKey,old);else win.localStorage.removeItem(saveKey);
 console.log(episodes+' 集，'+clips+' 个错项已检查播放、推演图、全景、回原题重答，另查错题本、退出、无画布和播放完毕')
}
async function opening(){
 const index=win.RouteIndex,record=JSON.stringify(data());
 await jump('#route');assert($('.banner a[href="#welcome"]'));
 await jump('#welcome');assert($('#movie canvas'));
 const f=win.RouteLessons['00'];
 assert.equal(f.id,'00');assert.equal(f.duration,159.025);assert.equal(f.summary.steps.length,4);
 assert.equal($('audio').getAttribute('src'),'voice/00.m4a');
 assert.equal($('.fallback a').hash,'#welcome');
 assert(!$(ctrl('mark')));assert.equal(all('.welcomeRow .clip').length,12);
 assert.equal(all('.welcomeRow a').length,10);
 const parts=f.nodes.flatMap(n=>n.steps.filter(x=>x.stage));
 for(const step of parts){
   const box=all('.welcomeRow')[step.stage-1];
   const group=index.films.filter(g=>g.stage===step.stage);
   const a=box.querySelector('a'),b=box.querySelector('button');
   assert.equal(a.hash,'#film/'+group[0].id);assert.equal(b.dataset.seek,String(step.at));
   assert.equal(a.textContent.trim(),group[0].id+'–'+group.at(-1).id);
   click(b);await wait();assert.equal($('audio').currentTime,step.at);
   assert(b.classList.contains('selected'));
   assert.equal($('#now').textContent,step.title);
 }
 assert.equal(all('#transcript .cue').length,38);
 for(const [i,b]of all('#transcript .cue').entries()){
   click(b);assert.equal(Number(b.dataset.seek),f.subs[i][0]);
   assert(b.classList.contains('selected'));
 }
 click(ctrl('toggle'));key('b');
 assert.equal(JSON.stringify(data()),record);
 for(const step of parts){
   await jump('#welcome/'+step.stage);
   assert.equal($('audio').currentTime,step.at);
   assert.equal($('.welcomeRow .selected').dataset.seek,String(step.at))
 }
 await jump('#welcome/1e3');assert.equal($('audio').currentTime,0);
 assert($('.welcomeAnswer summary')&&$('.welcomeAnswer a').hash==='#film/23');
 trigger($('audio'),'error');assert(!$('.fallback').hidden);
 click(ctrl('retry'));assert($('.fallback').hidden);
 click('.tap');await wait();
 trigger($('audio'),'ended');
 assert(!$('.endPanel').hidden);assert($(ctrl('test')).textContent.includes('进入第 01 集'));
 assert.equal(JSON.stringify(data()),record);
 click(ctrl('test'));assert.equal(win.location.hash,'#film/01');
 await jump('#film/01');assert($(ctrl('mark'))&&$('.variant'));assert(!$('.welcomeRow'));
 await jump('#route');
 assert.equal(JSON.stringify(data()),record);
 console.log('导学 6 段、20 步、10 个阶段入口，38 条可跳转字幕。先导片和正课位置独立。')
}
async function pathTest(full){
 const {RouteIndex:index,RoutePractice:tasks,RouteTransfer:v}=win;
 const blank=()=>({version:1,progress:{},answers:{},marks:[],prefs:{},work:{}});
 const restore=async sample=>{
   await jump('#mine');
   const txt=JSON.stringify(sample),file={size:txt.length,text:async()=>txt};
   win.confirm=()=>true;
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');
   await wait();await wait()
 };
 const route=async value=>{
   await jump('#learn');
   assert.equal(all('.learnRow').length,10);
   assert.equal($('.learnFocus .reviewNext a').hash,value);
   if(value!=='#practice')assert.equal(all('.learnRow[aria-current]').length,1);
   assert($('a[href="#mine/wrong"]'))
 };
 const task=n=>({review:true,checked:[true,true,true],values:tasks[n-1].checks.map(q=>String(q[1])),text:'我的作答 '+n});
 const next='[data-next-action]';
 const play=f=>({done:true,pos:f.duration,when:1234});
 const old=data().version?data():blank();
 await restore(blank());await jump('#route');
 assert.equal($('.banner .primary').hash,'#film/01');assert($('.learnStrip a[href="#learn"]'));
 await route('#film/01');
 await jump('#film/01');
 const q=index.films[0].exam;
 trigger($('audio'),'ended');assert.equal($(next).hash,'#test/01');
 const go=$('.endPanel [data-v=test]');assert.equal(go.dataset.go,'#test/01');
 click(go);
 assert.equal(doc.activeElement.closest('[data-quiz]').dataset.quiz,'e/01');
 const choose=i=>'[data-quiz="e/01"] [data-answer="'+i+'"]';
 click(choose((q.answer+1)%3));assert.equal($(next).hash,'#test/01');
 assert($(next).textContent.includes('订正'));
 await jump('#route');assert.equal($('.learnStrip .primary').hash,'#test/01');
 assert.equal($('.banner .primary').hash,'#film/02'); // 影片续播和顺序学习分开
 await jump('#film/01');click(next);assert(!$(choose(0)).disabled);
 assert.equal(data().answers['e/01'].correct,false);
 click(choose(q.answer));assert.equal($(next).hash,'#change/01');
 click(next);assert(doc.activeElement.classList.contains('varyOption'));
 click(all('.varyOption')[(v['01'].answer+1)%3]);assert.equal($(next).hash,'#change/01');
 click(next);assert(!$('.varyOption').disabled);
 click(all('.varyOption')[v['01'].answer]);assert.equal($(next).hash,'#film/02');
 await route('#film/02');
 await jump('#film/72');set('[name=position]',37.1);click('.tap');await wait();assert($('.screen.running'));click('.tap');
 await jump('#route');assert.equal($('.learnStrip .primary').hash,'#film/02');
 assert.equal($('.banner .primary').hash,'#film/72');
 const row=data();row.progress['02']={pos:42.33,done:false};row.last='72';
 await restore(row);await route('#film/02');
 await jump('#film/02');assert(Math.abs($('audio').currentTime-42.33)<.1);
 trigger($('audio'),'ended');assert.equal($(next).hash,'#test/02');
 click('[data-do="done"]');assert.equal($(next).hash,'#film/02');
 // 无 Canvas 或 Path2D 的浏览器仍应看到与正片同步的 SVG 与字幕。
 const c=win.HTMLCanvasElement.prototype.getContext,Path=win.Path2D;
 try{
   win.HTMLCanvasElement.prototype.getContext=()=>null;
   await jump('#film/01');const base=$('.vectorSurface');
   assert(base&&$('svg [data-layer="ticket"]'));
   const before=base.innerHTML;set('[name=position]',20.3);assert.notEqual(base.innerHTML,before);
   assert(!/NaN|undefined|Infinity/.test(base.innerHTML));
   trigger($('audio'),'ended');assert(!$('.endPanel').hidden);
   win.HTMLCanvasElement.prototype.getContext=()=>{throw Error('禁用')};
   await jump('#film/22');assert($('.vectorSurface svg'));
   win.Path2D=undefined;await jump('#welcome');assert($('.vectorSurface svg'));
   await jump('#film/75');assert($('.vectorSurface svg'))
 }finally{win.Path2D=Path;win.HTMLCanvasElement.prototype.getContext=c}
 // 从空记录独立推进，最早待学项始终来自第一处缺口。选修、随堂题和错题本互不干扰。
 const sample=blank();sample.answers['u/6.2.1']={pick:(index.units['6.2.1'].quiz[0]+1)%3};
 sample.progress['76']=play(index.films.at(-1));
 let checks=0;
 for(let n=1;n<=10;n++){
   const group=index.films.filter(f=>f.stage===n);
   const verify=async dest=>{await restore(sample);await route(dest);checks++};
   for(const f of group){
     if(full||f===group[0])await verify('#film/'+f.id);
     sample.progress[f.id]=play(f);
     if(full||f===group.at(-1))await verify('#test/'+f.id);
     sample.answers['e/'+f.id]={pick:f.exam.answer};
     if(full||f===group.at(-1))await verify('#change/'+f.id);
     sample.answers['v/'+f.id]={pick:v[f.id].answer}
   }
   await verify('#practice/'+n);
   await jump('#film/'+group.at(-1).id);assert.equal($(next).hash,'#practice/'+n);
   sample.work[n]=task(n)
 }
 await restore(sample);await route('#practice');
 assert.equal(all('.learnRow.complete').length,10);assert(!$('.learnRow.ongoing'));
 assert($('.learnFocus a[href="#film/76"]'));assert.equal($('.learnStrip'),null);
 await jump('#route');assert($('.learnStrip').textContent.includes('主线完成'));
 await jump('#film/75');assert.equal($(next).hash,'#learn');
 await jump('#practice/10');assert.equal($('#deskContinue a').hash,'#learn');
 delete sample.answers['v/16'];await restore(sample);await route('#change/16');
 await jump('#practice/10');assert.equal($('#deskContinue a').hash,'#change/16');
 sample.work[1].checked[1]=false;await restore(sample);await route('#practice/1');
 await jump('#practice/1');assert.equal($('#deskContinue a').hash,'#film/06');
 click('[name=rubric1]');assert.equal($('#deskContinue a').hash,'#change/16');
 click('[name=rubric1]');assert.equal($('#deskContinue a').hash,'#film/06');
 await restore(old);await jump('#route');assert.equal(errors.length,0);
 console.log('按顺序学通过 '+checks+' 个进度断点、跳集与中断续学、订正、两题、阶段实作、主线完结和 SVG 播放回退。')
}
async function reviewChecklist(){
 const index=win.RouteIndex;
 let rows=0,questions=0,practice=0;
 await jump('#review/1');
 assert.equal(all('.reviewRow').length,5);
 assert.equal($('.reviewNext a').hash,'#film/01');
 assert.equal($('.reviewName').hash,'#film/01');
 assert.equal($('.navlink.active').hash,'#mine');
 for(const stage of index.stages){
   const n=stage.id;
   await jump('#stage/'+n);assert($('.stageCheck a').hash==='#review/'+n);
   await jump('#review/'+n);
   assert.equal($('#reviewStage').value,String(n));
   const films=index.films.filter(f=>f.stage===n);
   assert.equal(all('.reviewRow').length,films.length);rows+=films.length;
   for(const f of films){
     const row=$('[data-review="'+f.id+'"]');
     assert(row&&row.textContent.includes(f.title));
     const links=Array.from(row.querySelectorAll('.reviewGo'));
     assert.deepEqual(links.slice(0,3).map(a=>a.hash),['#film/'+f.id,'#test/'+f.id,'#change/'+f.id]);
     const published=JSON.parse(read('notes/'+f.id+'.js').split('"]=').at(-1).trim().slice(0,-1)).filter(x=>x.test);
     assert.deepEqual(links.slice(3).map(a=>a.hash),published.map(v=>'#check/'+v.code));
     for(const {code,test:t}of published)assert.deepEqual(Array.from(index.units[code].quiz),[t.answer,t.options.length]);
     questions+=links.length-1
   }
   if(n===11){assert(!$('.deskEntry'));assert.equal(all('.meters>div').length,3)}
   else{practice++;assert.equal($('.deskEntry').hash,'#practice/'+n);assert.equal(all('.meters>div').length,4)}
 }
 assert.equal(questions,581);assert.equal(rows,76);assert.equal(practice,10);
 await jump('#review/12');assert.equal($('#reviewStage').value,'1');
 const sample={version:1,progress:{},answers:{},marks:[],prefs:{},work:{}};
 const restore=async (payload,allow=true)=>{
   await jump('#mine');assert($('a[href="#review"]'));
   win.confirm=()=>allow;
   const txt=JSON.stringify(payload),file={size:txt.length,text:async()=>txt};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');
   await wait();await wait()
 };
 const old=data().version?data():JSON.parse(JSON.stringify(sample));
 for(const f of index.films.filter(f=>f.stage===1)){
   sample.progress[f.id]={done:true,pos:f.duration};
   sample.answers['e/'+f.id]={pick:f.exam.answer,correct:false};
   sample.answers['v/'+f.id]={pick:win.RouteTransfer[f.id].answer,correct:false}
 }
 const code='6.2.1',key='u/'+code,answer=index.units[code].quiz[0];
 sample.answers[key]={correct:true,pick:(answer+1)%3};
 sample.answers['e/1']={pick:1,correct:true};
 sample.answers['u/start']={pick:0,correct:true};
 sample.answers['u/6.2.3']={pick:5,correct:true};
 await restore(sample);
 assert.equal(Object.keys(data().answers).length,11);
 assert.equal(data().answers[key].correct,false);assert.equal(data().answers['e/01'].correct,true);
 await jump('#review/1');assert.equal($('.reviewNext a').hash,'#practice/1');
 await jump('#review');assert.equal($('.reviewNext a').hash,'#practice/1');
 assert.equal(all('.reviewButtons .reviewGo.good').length,15);
 assert.equal($('.supplement .retry').hash,'#check/'+code);
 assert($('.supplement .retry').textContent.includes('待订正'));
 await jump('#mine/wrong');assert($('a[href="#check/'+code+'"]'));
 delete sample.answers['v/01'];await restore(sample);await jump('#review');
 assert.equal($('.reviewNext a').hash,'#change/01');assert.equal($('#reviewStage').value,'1');
 const preserved=JSON.stringify(data());await restore(old,false);assert.equal(JSON.stringify(data()),preserved);
 await restore(old);await jump('#route');
 console.log('复习清单覆盖 76 集、581 题、10 份实作，确认给分、导入、取消、纠错和跨阶段定位。')
}
async function playTest(){
 const D=win.RouteIndex;assert.equal($('.banner h1').textContent,'小约的项目课');
 assert.equal(all('.station').length,11);assert.equal(all('.episode').length,5);
 for(const s of D.stages){await jump('#stage/'+s.id);assert.equal(all('.episode').length,D.films.filter(f=>f.stage===s.id).length)}
 await jump('#book');assert.equal(all('.chapter').length,26);assert.equal(all('.unitLink').length,429);
 await jump('#chapter/6');assert($('#chapter-6').open);
 await jump('#glossary');assert.equal(all('.termRow').length,537);
 for(const word of ['RBS','PV','ROI','FF']){
    set('#termQuery',word);
    const matches=all('.termRow').filter(row=>row.querySelector('b').textContent===word);assert.equal(matches.length,2);
    assert.notEqual(matches[0].hash,matches[1].hash)
 }
 set('#termQuery','ＣＰＭ');assert($('.termRow').textContent.includes('关键路径法'));
 await jump($('.termRow').hash);assert($('.term.spot')&&$('.term.spot').closest('.lesson').open);
 assert.equal($('.term.spot').closest('details.sub').open,true);
 click($('.term.spot button'));assert.equal($('audio').currentTime,+$('.term.spot button').dataset.seek);
 await jump('#read/6.2.1/0');assert($('.copy .spot'));assert($('.spot').closest('.lesson').open);
 await jump('#syllabus');assert.equal(all('details').length,271);
 for(const [route,total,groups]of [['processes',147,10],['domains',39,8],['atlas',339,24]]){
   await jump('#'+route);assert.equal(all('.toShot').length,total);
   assert.equal(all('.shotGroup').length,groups);assert.equal($('.indexNav [aria-current]').hash,'#'+route);
   for(const a of all('.toShot')){
     const [_,id,t]=a.hash.split('/');assert.equal(_,'#film');assert(Number(t)>0&&+t<D.films[+id-1].duration)
   }
   const a=all('.toShot').at(-1);await jump(a.hash);
   assert.equal($('audio').currentTime,+a.hash.split('/').at(-1));assert($('.extraParts .selected'))
 }
 await jump('#page/243/8.3.2');assert.equal($('.ref.spot').closest('.lesson').dataset.note,'8.3.2');
 await jump('#book/187');assert($('.pageQuery a').href.endsWith('#page/187/6.2.3'));
 await jump('#page/187/6.2.3');assert($('.ref.spot'));assert($('.lesson[data-note="6.2.3"]').open);
 assert(Math.abs($('audio').currentTime-D.units['6.2.3'].at)<.01);
 await jump('#unit/6.2.3');assert.equal($('audio').currentTime,D.units['6.2.3'].at);
 await jump('#film/01/13.2');assert.equal($('audio').currentTime,13.2);
 click('.tap');await wait();assert($('.screen.running'));click(ctrl('back'));assert(Math.abs($('audio').currentTime-8.2)<.01);
 click(ctrl('ahead'));click(ctrl('toggle'));assert(!$('.screen.running'));assert.equal(data().last,'01');
 set('[name=position]',17.81);assert(Math.abs($('audio').currentTime-17.81)<.01);
 click(ctrl('cc'));assert.equal(data().prefs.captions,false);
 click(ctrl('sound'));assert.equal(data().prefs.muted,true);
 set('select',1.5,'change');assert.equal(data().prefs.speed,1.5);
 key('f');assert($('.screen.expanded'));key('Escape');assert(!$('.screen.expanded'));
 click('[data-tab=transcript]');assert.equal(all('#transcript .cue').length,win.RouteLessons['01'].subs.length);
 const cue=all('#transcript .cue')[7];click(cue);await wait();
 assert.equal($('audio').currentTime,Number(cue.dataset.seek));assert.equal(cue.classList.contains('selected'),true);
 click(ctrl('mark'));assert.equal(data().marks.length,1);click(ctrl('mark'));assert.equal(data().marks.length,1);
 click('[data-tab=marks]');set('[data-memo]','<img src=x>　交付 vs. 效益');assert.equal(data().marks[0].note,'<img src=x>　交付 vs. 效益');
 click(ctrl('toggle'));const t=$('audio').currentTime;await jump('#mine/marks');assert(!$('main img[src=x]'));assert.equal($('textarea').value,'<img src=x>　交付 vs. 效益');
 await jump('#film/01');assert(Math.abs($('audio').currentTime-t)<.01);assert.equal($('audio').playbackRate,1.5);
 assert($('audio').muted);assert.equal($(ctrl('cc')).getAttribute('aria-pressed'),'false');
 const q=D.films[0].exam;click('[data-quiz="e/01"] [data-answer="'+(q.answer+1)%3+'"]');
 assert.equal(data().answers['e/01'].correct,false);assert($('.miss'));
 await jump('#mine/wrong');assert($('main').textContent.includes(q.question));
 await jump('#test/01');assert(!$('[data-quiz="e/01"] .miss'));
 await jump('#mine/wrong');assert($('main').textContent.includes(q.question));assert.strictEqual(data().answers['e/01'].correct,false);
 await jump('#test/01');click('[data-quiz="e/01"] [data-answer="'+q.answer+'"]');assert(data().answers['e/01'].correct);assert($('.right'));
 click('[data-redo="e/01"]');assert(!$('[data-quiz="e/01"] .right'));assert(data().answers['e/01'].correct);
 click('[data-quiz="e/01"] [data-answer="'+q.answer+'"]');assert($('.right'));
 const z=win.RouteTransfer['01'];
 assert(!$('.variant .clipStill')&&!$('.variant .stillDialog'));
 click(all('.varyOption')[(z.answer+1)%3]);
 assert.equal(data().answers['v/01'].correct,false);
 assert($('.isMistake')&&$('.varyCanvas')&&$('.varyPlay'));
 click('.variant .clipStill');assert($('.varyPlayer .stillDialog[open]')&&$('audio').paused);
 assert.equal($('.varyPlay').getAttribute('aria-pressed'),'false');assert.equal(all('.variant .stillHead option').length,4);
 click('.variant [data-still=next]');assert.equal($('.variant .stillRead h2').textContent,z.film.nodes[0].steps[1].title);
 click('.variant [data-cue]');click('.variant [data-still=play]');assert.equal($('.varyPlay').getAttribute('aria-pressed'),'true');
 assert(Math.abs(+$('.varyControls input').value-z.film.subs[1][0])<.05);assert(!$('.stillDialog[open]')&&$('audio').paused);
 assert.equal($('.isAnswer b').textContent,String.fromCharCode(z.answer+65)+' ✓');
 let mobileWidth=329;
 Object.defineProperty($('.varyCanvas'),'clientWidth',{get:()=>mobileWidth});
 click(all('.varySteps button')[1]);assert.equal(all('.varySteps button')[1].getAttribute('aria-pressed'),'true');
 assert(!$('.varyCaption').hidden);assert.equal($('.varyCaption').textContent,z.film.subs[1][2]);
 click(all('.varySteps button')[3]);assert.equal(all('.varySteps button')[3].getAttribute('aria-pressed'),'true');
 assert.equal($('.varyPlay').getAttribute('aria-pressed'),'false');
 assert.equal($('.varyCaption').textContent,z.film.nodes[0].takeaway);
 mobileWidth=813;trigger(win,'resize');assert($('.varyCaption').hidden);
 await jump('#mine/wrong');assert($('main').textContent.includes(z.question));assert($('a[href="#change/01"]'));
 await jump('#change/01');assert(!$('.varyCanvas'));
 click(all('.varyOption')[z.answer]);assert(data().answers['v/01'].correct);
 click($('.varyLinks button'));assert.equal($('audio').currentTime,D.units[z.key].at);
 await jump('#mine/wrong');assert(!$('main').textContent.includes(z.question));
 await jump('#film/01');assert($('.variant .isAnswer')&&$('.varyCanvas'));assert.equal($('.varyPlay').getAttribute('aria-pressed'),'false');
 click('[data-tab=notes]');const u=win.RouteNotes['01'].find(s=>s.test),k='u/'+u.code;
 click('[data-quiz="'+k+'"] [data-answer="'+(u.test.answer+1)%3+'"]');assert.equal(data().answers[k].correct,false);
 await jump('#mine/wrong');assert($('main').textContent.includes(u.test.question));assert(!$('main').textContent.includes(q.question));
 await jump('#check/'+u.code);assert($('.quiz.spot'));await jump('#mine/wrong');assert($('main').textContent.includes(u.test.question));
 await jump('#check/'+u.code);assert($('.quiz.spot'));click('.quiz.spot [data-answer="'+u.test.answer+'"]');assert(data().answers[k].correct);
 click('[data-do=done]');assert(data().progress['01'].done);click('[data-do=done]');assert(!data().progress['01'].done);
 key('/');await wait();assert($('#lookup').open);
 const routedSearch=new Set();
 for(const word of ['10.7.2','关键路径','返工','三馆','赶工','项目章程','187','挣值','周末书车','GB/T 37740']){
   set('#lookup input',word);assert(all('.result').length,word+' 未找到');
   for(const a of all('.result')){
     if(a.hash.startsWith('#relay/')){
       const [,id,code]=a.hash.split('/');
       const n=win.RouteHandoff.find(r=>r.key===id);
       assert(n&&n.film.nodes[0].steps.some(s=>s.code===code),a.hash)
     }else if(a.hash.startsWith('#zoom/')){
       assert(win.RouteCloseups.some(r=>a.hash==='#zoom/'+r.slug),a.hash);
       routedSearch.add('细看')
     }else if(a.hash.startsWith('#tour/')){
       const [,n,id]=a.hash.split('/'),tour=win.RouteTours.find(r=>String(r.stage)===n);
       assert(tour&&(!id||tour.lessons.some(q=>q.id===id)),a.hash);
     }else if(a.hash.startsWith('#fieldwork/')){
       assert(win.RouteFieldCourse.rows.some(r=>a.hash==='#fieldwork/'+r.id),a.hash);
       routedSearch.add('结业')
     }else if(a.hash.startsWith('#lab/')){
       assert(win.RouteLab.rows.some(r=>a.hash==='#lab/'+r.id),a.hash)
     }else if(a.hash.startsWith('#explain/')){
       const [name,step,...other]=a.hash.slice(9).split('/at/');
       const r=win.RouteExplanations.find(v=>v.key===name);
       assert(r&&other.length===0,a.hash);
       if(step!==undefined)assert(r.film.nodes[0].steps.some((_,i)=>String(i+1)===step),a.hash)
     }else if(a.hash.startsWith('#solve/')){
       assert(win.RouteChecks.some(r=>a.hash==='#solve/'+r.chapter+'/'+r.part),a.hash)
     }else assert(/^#(film|page|read|term|concept|case|study)\/[a-zA-Z0-9./]+$/.test(a.hash),a.hash)
   }
 }
 assert.deepEqual(routedSearch,new Set(['细看','结业']));
 for(const word of ['DBMS','PDM','COQ','SWEBOK','PMO','PaaS','RPO','RTO','EV-AC','DAMA-DMBOK2']){
    set('#lookup input',word);assert($('.result').hash.startsWith('#term/'),word+' 的术语没有优先显示')
 }
 for(const [word,slugs] of [['ISO/IEC 38500',[80]],['PRINCE2',[602,603,604]],['PaaS',[51]],['PMO',[194]]]){
    set('#lookup input',word);const hits=all('.result').map(x=>x.hash);
    for(const n of slugs)assert(hits.includes('#zoom/'+n),word+' 未定位至第 '+n+' 页的细看动画 '+hits.join(','))
 }
 set('#lookup input','RBS');assert.equal(all('.result').slice(0,2).filter(x=>x.hash.startsWith('#term/')).length,2);
 set('#lookup input','图6-16');
 const target=D.units['6.4.6'].panels.find(p=>p[0]==='f6-16');assert(target);assert.equal($('.result').hash,'#film/01/'+target[2]);
 set('#lookup input','<svg onload=alert(1)>');assert.equal(all('.result').length,0);
 click('[data-do=close]');assert(!$('#lookup').open);
 const a=$('audio');trigger(a,'ended');assert(!$('.endPanel').hidden);assert(data().progress['01'].done);
 click(ctrl('again'));await wait();assert.equal(a.currentTime,0);
 trigger(a,'error');assert(!$('.fallback').hidden);assert($(ctrl('sound')).disabled);
 click(ctrl('retry'));await wait();assert($('.fallback').hidden);
 await jump('#film/02');click('input[name=auto]');assert(data().prefs.auto);
 trigger($('audio'),'ended');await new Promise(ok=>setTimeout(ok,80));await wait();
 assert.equal(win.location.hash,'#film/03/0');assert($('.screen.running'));
 await jump('#film/75');trigger($('audio'),'ended');await wait();assert.equal(win.location.hash,'#film/75');assert($('.endPanel:not([hidden])'));
 assert.equal(data().progress['75'].pos,D.films[74].duration);
 await jump('#about');assert($('.guide h2'));checkPDF();assert(read('workbook.pdf').startsWith('%PDF-'));
 console.log('通过路线、章页、大纲、检索、标记、笔记、错题、定位、倍速、静音、续看、止播和缺音回退检查');
}
async function workbook(){
 const {RouteIndex:D,RoutePractice:tasks,RouteNotebook:N}=win;
 assert.equal(tasks.length,10);assert.equal(tasks.flatMap(t=>t.checks).length,29);
 const original=N.read({1:{text:'text',checked:[true],values:['a'.repeat(44)]}});
 assert.equal(original[1].values[0].length,24);assert.equal(N.count(original),0);
 const manual=N.documentText({},'./index.html');
 assert(manual.includes('文末')&&manual.includes('参考解法与回看入口'));
 await jump('#practice');assert.equal(all('.workGrid .deskEntry').length,10);checkPDF();
 let tested=0;
 for(const [i,t] of tasks.entries()){
   const stage=i+1;
   const g=D.films.filter(f=>f.stage===stage);
   await jump('#stage/'+stage);assert.equal($('.deskEntry').hash,'#practice/'+stage);
   await jump('#film/'+g.at(-1).id);assert.equal($('.deskEntry.compact').hash,'#practice/'+stage);
   await jump('#practice/'+stage);
   assert.equal(all('fieldset').length,t.checks.length);
   const b=$('.workForm button[type=submit]');
   click(b);assert(!$('#deskReview').hidden);assert.equal(all('.deskWhy.right').length,0);assert($('[name=rubric0]').disabled);
   set('#memo','<img src=x> 我的阶段 '+stage+'\n下一步另写一行。');
   for(const [j,[,key,options,,u]] of t.checks.entries()){
      assert.equal(D.units[u].film,g.find(f=>f.codes.includes(u))?.id,'请指回本阶段已学单元 '+u);
      assert.equal($('#help'+j+' .link').hash,'#unit/'+u);
      if(Array.isArray(options)){
        click('input[name=answer'+j+'][value="'+(key+1)%3+'"]');assert(!$('#help'+j).classList.contains('right'));
        click('input[name=answer'+j+'][value="'+key+'"]');
      }else{
        set('[name=answer'+j+']',key+100);assert(!$('#help'+j).classList.contains('right'));
        set('[name=answer'+j+']',String(key).replace('-','−')+options);
      }
      assert($('#help'+j).classList.contains('right'),t.title+' / '+j);tested++;
   }
   click(b);
   for(let j=0;j<3;j++)click('[name=rubric'+j+']');
   assert.equal(N.count(data().work),stage);assert($('.deskProgress.complete'));
   assert(N.completed(stage,data().work));assert($('a[href="#review/'+stage+'"]'));
   await jump('#practice');assert.equal(all('.deskEntry.complete').length,stage);
   await jump('#practice/'+stage);assert(!$('.workForm img'));assert($('#memo').value.includes('我的阶段 '+stage));
   assert.equal(all('.deskWhy.right').length,t.checks.length);
   assert.equal(all('.rubric input:checked').length,3);
   assert.equal(N.count(N.read(data().work)),stage);
 }
 await jump('#practice/2');set('#memo','');assert(!N.completed(2,data().work));assert(!$('.deskProgress.complete'));
 assert.equal(N.count(data().work),9);assert.equal(all('.rubric input:checked').length,0);
 await jump('#mine');assert($('.workLink').textContent.includes('9 / 10'));
 assert(!N.documentText(data().work,'').includes('<img src=x>'));
 await jump('#practice/99');assert.equal(all('.workGrid>section').length,10);
 await jump('#stage/11');assert(!$('.deskEntry'));
 console.log('通过 10 份阶段实作、'+tested+' 个判断与计算、订正、自评、回看、持久化和导出检查');
}
const clipOrder=id=>[...Array.from(win.RouteConcepts.filter(r=>r.film.id===id),r=>'#concept/'+r.key),
                     ...Array.from(win.RouteCases.filter(r=>r.film.id===id),r=>'#case/'+r.key)];
function checkNext(id,url){
 const group=clipOrder(id),pos=group.indexOf(url);
 assert(pos>=0);assert.equal($('.clipNext').hash,group[pos+1]||'#recall/'+id);
 assert($('.clipLine').textContent.includes((pos+1)+' / '+group.length));
 assert.equal(!!$('[name=clipChain]'),pos+1<group.length)
}
async function overviewTest(full=false){
 const orig={raf:win.requestAnimationFrame,caf:win.cancelAnimationFrame,clock:win.performance.now,path:win.Path2D};
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 7};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 try{
  await jump('#learn');assert.equal(all('.learnStory .tourLink').length,10);
  const rows=win.RouteTours;
  await jump('#stage/11');assert(!$('.tourLink'));
  await jump('#tour/constructor');assert.equal($('.tourStages [aria-current]').hash,'#tour/1');
  await jump('#tour/1/76');assert(!$('.tourPick'));
  const before=data();let count=0;
  const sample=full?rows:[rows[0],rows[5],rows[9]];
  for(const r of sample){
   const url='#tour/'+r.stage,n=r.film.nodes[0];
   await jump('#stage/'+r.stage);assert.equal($('.stageHeader .tourLink').hash,url);
   await jump('#mastery/'+r.stage);assert.equal($('.tourLink').hash,url);
   await jump(url);assert(!frame);assert($('.lensCanvas'));assert.equal($('.tourStages [aria-current]').hash,url);
   assert.equal(all('.tourStages li').length,10);assert.equal(all('.tourQ').length,r.lessons.length);
   assert.equal($('.tourHandoff a').hash,'#practice/'+r.stage);
   assert.equal($('.tourHandoff a:last-child').hash,r.stage===10?'#fieldwork':'#tour/'+(r.stage+1));
   assert.equal(all('.tourQ details[open]').length,0);
   Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>320});
   for(const [i,v]of n.steps.entries()){
    click(all('.lensStops button')[i]);assert(!frame);assert(!$('.lensCap').hidden);
    assert.equal($('.lensCap span').textContent,r.film.subs[i*2][2]);
    assert($('.conceptExplanation.current').textContent.includes(v.cause))
   }
   click('.lensStart');assert(frame);
   if(r.stage===1){
    click('[data-do=find]');await wait();await wait();assert(!frame);
    set('#lookup input','阶段导览');assert.equal(all('.result[href^="#tour/"]').length,10);
    set('#lookup input',r.lessons[0].prompt.slice(0,13));assert($('.result[href="#tour/1/01"]'));click('[data-do=close]');
    click('.lensStart');assert(frame)
   }
   t+=70000;frame();assert(!frame);assert.equal($('.lensCap span').textContent,n.takeaway);
   assert.equal($('.lensStart').textContent,'重播');
   for(const q of r.lessons){
    const block=$('[data-tour-id="'+q.id+'"]'),target=url+'/'+q.id;
    assert(block.textContent.includes(q.prompt));assert(block.textContent.includes(q.answer));
    assert.equal(block.querySelector('.tourFocus').hash,'#film/'+q.id+'/'+q.at);
    assert.equal(block.querySelector('.tourQHead a').hash,'#film/'+q.id);
    if(!full&&q.id!==r.lessons[0].id)continue;
    await jump(target);
    assert($('.tourPick').textContent.includes(q.prompt));assert(!$('.tourQ[aria-current] details').open);
    assert.equal($('.tourActions a').hash,'#film/'+q.id);
    assert.equal($('.lensStops [aria-pressed=true]').textContent,n.steps[q.part].title);
    click('.lensStart');assert(frame);click('[data-tour-focus]');assert(!frame);
    assert.equal(doc.activeElement.dataset.tourId,q.id);
    assert($('.tourQ[aria-current] details').open);
    await jump($('.tourQ[aria-current] .tourFocus').hash);
    assert.equal($('audio').currentTime,q.at);assert.equal($('.tourPrompt a').hash,target);
    assert($('.tourPrompt').textContent.includes(q.prompt));count++;
    await jump(url)
   }
   click('.lensStart');assert(frame);await jump('#learn');assert(!frame)
  }
  assert.equal(count,full?75:3);assert.deepEqual(data(),before);
  await jump('#film/76');assert(!$('.tourPrompt'));
  win.Path2D=null;await jump('#tour/6/44');assert(!$('.lensCanvas')&&$('.tourScript').open);
  assert($('.tourScript').textContent.includes(rows[5].film.subs[4][2]));click('[data-tour-focus]');assert($('.tourQ[aria-current] details').open);
  console.log('阶段导览通过 '+sample.length+' 段播放、'+count+' 处正课往返，以及窄屏字幕、搜索、收束、异常地址、无画布、进度隔离测试。')
 }finally{win.requestAnimationFrame=orig.raf;win.cancelAnimationFrame=orig.caf;win.performance.now=orig.clock;win.Path2D=orig.path}
}
async function fieldworkTest(full=false){
 const start=data(),base=start.version?start:{version:1,last:'01',progress:{'01':{pos:113,done:false,when:1}},prefs:{},marks:[],answers:{}};
 const setRecord=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 2};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 const {rows}=win.RouteFieldCourse,answer=(i,k)=>click('.fwTest input[name=choice'+i+'][value="'+k+'"]');
 const submit='.fwTest button[type=submit]',done=id=>data().fieldwork[id];
 const pair=(r,n)=>Array.from(r.quizzes,q=>(q.answer+n)%3);
 const submitBoth=answers=>{
   assert($(submit).disabled);
   answer(0,answers[0]);assert($(submit).disabled);answer(1,answers[1]);
   assert(!$(submit).disabled);click(submit);
   assert($('.fwVerdict')&&$('.fwAsk'))
 };
 try{
  await setRecord({...base,fieldwork:{'0':{done:true},'01':{first:[0,1],picks:[2]},'02':{picks:[0,1],first:[-1,3]},'03':{first:['1','2'],picks:[0,2]},'04':{done:true},'05':null,constructor:true}});
  assert.deepEqual(data().fieldwork,{});
  const before=data();
  for(const path of ['#learn','#about','#mastery','#mine','#film/75']){await jump(path);assert($('main a[href="#fieldwork"]'),path)}
  await setRecord(before);
  await jump('#fieldwork/constructor');assert.equal(all('.fwRow').length,24);
  const sample=full?rows:[rows[0],rows[14],rows.at(-1)];
  for(const r of sample){
   const hash='#fieldwork/'+r.id,first=pair(r,1),correct=pair(r,0);
   await jump(hash+'/answer');
   assert.equal(all('.fwTest input').length,6);assert(!$('.fwVerdict')&&!$('.lensCanvas')&&!$('.fwAsk'));
   assert(!$('#main').textContent.includes(r.answer));assert(!done(r.id));
   assert.equal($('.fwRow[aria-current]').hash,hash);
   submitBoth(first);assert.deepEqual(done(r.id),{first,picks:first,done:false});
   assert.equal(all('.fwWrong').length,2);assert.equal(all('.fwRight').length,2);
   assert.equal(all('.conceptExplanation').length,3);
   assert($('.fwAsk details').textContent.includes(r.answer));assert(frame);
   for(const q of r.quizzes)for(const s of q.feedback)assert($('.fwVerdict').textContent.includes(s),r.id);
   assert($('.fwReview a[href="#unit/'+r.code+'"]'));assert($('.fwReview a[href^="#explain/'+r.code+'"]'));
   if(r===rows[0]){
     click('[data-do="find"]');assert(!frame);await wait();await wait();
     set('#lookup input','周末书车');assert.equal(all('.result[href^="#fieldwork/"]').length,24);click('[data-do=close]')
   }
   Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>340});
   for(const [j,s]of r.film.nodes[0].steps.entries()){
     click(all('.lensStops button')[j]);assert(!frame);
     assert.equal($('.lensCap').hidden,false);assert.equal($('.lensCap span').textContent,r.film.subs[2*j][2]);
     assert($('.conceptExplanation.current').textContent.includes(s.cause))
   }
   click('.lensStart');assert(frame);t+=160000;frame();assert(!frame);
   assert(done(r.id).done);assert.equal($('.fwRow[aria-current] small').textContent,'待订正');
   click('#fwSeen');assert(!done(r.id).done);click('#fwSeen');
   await jump('#fieldwork');assert.equal($('.fwIntro .primary').hash,'#fieldwork/'+(full?r.id:r===rows[0]?'01':'02'));
   assert($('.fwIntro a[href="'+hash+'"]'));
   await jump(hash);assert(!frame);click('#fwRetry');assert(!$('.lensScreen'));answer(0,0);click('#fwCancel');assert.deepEqual(done(r.id).picks,first);assert(!frame);
   click('#fwRetry');submitBoth(pair(r,2));assert.equal(all('.fwWrong').length,2);
   click('#fwRetry');assert(!frame);submitBoth(correct);
   assert.deepEqual(done(r.id),{first,picks:correct,done:true});assert.equal(all('.fwWrong').length,0);
   assert.equal($('.fwRow[aria-current] small').textContent,'已订正');
   const dest=+r.id<24?'#fieldwork/'+rows[+r.id].id:'#fieldwork';
   assert.equal($('.fwStation .stageNext a:last-child').hash,dest);
   await jump('#fieldwork');assert(!frame);
  }
  const saved=data();assert.equal(Object.keys(saved.fieldwork).length,sample.length);
  assert.deepEqual(all('.fwStats b').map(x=>+x.textContent),[sample.length*2,0,sample.length*2,sample.length]);
  if(full)assert($('#fwSummary').textContent.includes('答对全部 48 题'));
  for(const key of ['progress','last','prefs','clips','marks','work','answers','labs','pages','details','exercises','relay'])assert.deepEqual(saved[key],before[key],key);
  await setRecord(saved);assert.deepEqual(data().fieldwork,saved.fieldwork);
  const path=win.Path2D;win.Path2D=null;
  await jump('#fieldwork/24');assert(!$('.lensCanvas'));assert($('.fwScript').open);
  assert($('.fwScript').textContent.includes(rows.at(-1).film.subs[0][2]));
  click('#fwSeen');assert(!done('24').done);click('#fwSeen');assert(done('24').done);
  win.Path2D=path;
  await setRecord({...base,fieldwork:undefined});assert.deepEqual(data().fieldwork,{});
  await jump('#fieldwork/01');assert($('.fwTest'));
  await setRecord(base);
  console.log('书车结业推演完成 '+sample.length+' 站，三组作答、逐项反馈、动画、窄屏字幕、初答与订正、无画布回退、搜索、备份和进度隔离通过。')
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
}
async function relayTest(){
 const start=data(),base=start.version?start:{version:1,last:'01',progress:{'01':{pos:113,done:false,when:1}},prefs:{},marks:[],answers:{}};
 const setRecord=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 2};win.cancelAnimationFrame=()=>{frame=null};win.performance.now=()=>t;
 try{
  await setRecord({...base,relay:{'0':{done:true},'1':{pick:77},'2':{done:1,pick:'2'},'3':null,constructor:true}});
  assert.deepEqual(data().relay,{});
  const before=data();
  await jump('#processes');assert.equal($('.relayCall a.primary').hash,'#relay/1');
  await jump('#relay');
  assert.equal(all('.relayMap .relayRow').length,11);
  const processLinks=all('.relayGroups section a');
  assert.equal(processLinks.length,49);
  assert.deepEqual(all('.relayGroups section').map(el=>el.querySelectorAll('a').length),[2,24,10,12,1]);
  const unique=new Set(),panels=new Set();
  for(const a of processLinks){
   const [route,k,c]=a.hash.split('/');
   assert.equal(route,'#relay');assert(!unique.has(c));unique.add(c);
   const r=win.RouteHandoff[+k-1],s=r.film.nodes[0].steps.find(s=>s.code===c);
   assert.equal(a.textContent,s.title);
   await jump(a.hash);
   assert.equal($('.lensStops [aria-pressed=true]').textContent,s.title);
   assert.equal($('.conceptExplanation.current button b').textContent,s.title);
   const targets=all('.conceptExplanation.current .relayRefs a');
   assert.equal(targets.length,3);
   for(const [i,x]of targets.entries()){
     const unit=win.RouteIndex.units[c+'.'+(i+1)];
     assert.equal(x.querySelector('b').textContent,s.trio[i]);
     assert.equal(x.hash,'#film/'+unit.film+'/'+unit.panels.find(p=>p[3]==='itto')[2]);
     panels.add(x.hash)
   }
  }
  assert.equal(panels.size,147);assert.deepEqual(data().relay,{});
  for(const r of win.RouteHandoff){
   const hash='#relay/'+r.key;
   await jump(hash);
   const n=r.film.nodes[0],v=$('.lensControls input');
   assert.equal($('.lensQueue .relayRow[aria-current]').hash,hash);
   assert.equal(all('.conceptExplanation').length,n.steps.length);
   assert.equal($('#relayReason').textContent,'');assert(!$('#relayRetry'));
   let width=369;
   Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>width});
   for(const [j,s]of n.steps.entries()){
     click(all('.lensStops button')[j]);
     assert.equal($('.lensCap').hidden,false);
     assert.equal($('.lensCap span').textContent,r.film.subs.find(([a])=>a>=s.at)[2])
   }
   click(all('.lensStops button').at(-1));assert.equal($('.lensCap span').textContent,n.takeaway);
   width=860;set('.lensControls input',v.max);assert.equal($('.lensCap').hidden,true);
   assert(!data().relay[r.key]);
   click('.lensStart');assert(frame);t+=180000;frame();assert(!frame);assert.equal(win.location.hash,hash);
   assert.deepEqual(data().relay[r.key],{done:true});
   click('#relaySeen');assert(!data().relay[r.key]);click('#relaySeen');
   const bad=(r.answer+1)%3;click('[data-relay-pick="'+bad+'"]');
   assert.equal(data().relay[r.key].pick,bad);assert($('#relayReason').textContent.includes(r.why));
   await jump('#relay');assert($('.relayIntro a[href="'+hash+'"]'));
   await jump(hash);assert($('.relayOption.incorrect'));click('#relayRetry');
   assert.equal(data().relay[r.key].pick,bad);assert(!$('.relayOption[disabled]'));
   click('[data-relay-pick="'+r.answer+'"]');assert.equal($('.relayVerdict').textContent,'判断正确');
   assert.deepEqual(data().relay[r.key],{pick:r.answer,done:true});
   const next=+r.key<11?'#relay/'+(+r.key+1):'#relay';
   assert.equal($('#relayReason .primary').hash,next)
  }
  assert.equal(Object.keys(data().relay).length,11);
  await jump('#relay');assert($('.relayIntro').textContent.includes('答对 11 / 11 题'));
  const saved=data();for(const field of ['progress','answers','last','clips','work','marks'])assert.deepEqual(saved[field],before[field]);
  await setRecord(saved);assert.deepEqual(data().relay,saved.relay);
  await jump('#relay/11/8.5');assert($('.conceptExplanation.current a[href="#relay/8/8.5"]'));
  const path=win.Path2D;win.Path2D=null;
  await jump('#relay/7');assert(!$('.lensCanvas'));assert($('#relayReason').textContent.includes('判断正确'));
  win.Path2D=path;
  await jump('#about');assert($('a[href="#relay"]'));
  await jump('#review/8');assert($('.relayCall'));
  await jump('#film/59');assert($('.relayCall'));assert($('.caseRelated a[href^="#relay/11/"]'));
  await jump('#mine');assert($('a[href="#relay"]').textContent.includes('11 / 11'));
  await jump('#relay/1');click('.lensStart');assert(frame);key('/');await wait();assert(!frame);
  set('#lookup input','提醒不重置');assert(!$('.lensStart[aria-pressed="true"]'));
  set('#lookup input','第一次有效送达时间');assert(all('.result').some(a=>a.hash==='#relay/7/13.6'));
  click('[data-do=close]');await jump('#route');assert(!frame);
  await setRecord(base);
  console.log('贯通练习覆盖 49 个过程与 147 个正课定位，11 次完整播放、重答、窄屏字幕、备份恢复及正课进度隔离通过。')
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
}
async function explainTest(full=false){
 const rows=Array.from(win.RouteExplanations);
 const width=w=>Object.defineProperty($('.lensCanvas'),'clientWidth',{value:w,configurable:true});
 const load=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const token=JSON.stringify(raw),file={size:token.length,text:async()=>token};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 const old={version:1,progress:{},marks:[],prefs:{},answers:{}};
 await load(old);assert.deepEqual(data().details,{});
 await load({...old,details:{'6.2.1':true,'6.2.3':1,'6.4.6':false,'constructor':true,'21.2.3/1':true,'6.2.4/2':true}});
 assert.deepEqual(data().details,{'6.2.1':true,'6.2.4/2':true});
 assert.equal(rows.length,487);assert.equal(new Set(rows.map(r=>r.code)).size,402);
 const hash=r=>'#explain/'+r.key;
 await jump('#book');assert($('.clipDirectory a[href="#details"]'));
 await jump('#details');assert.equal(all('.pageList a').length,24);click('.pageMore button');assert.equal(all('.pageList a').length,48);
 set('#detailWord','21.2.2');assert.equal(all('.studyRow').length,2);
 set('#detailWord','6.2.1');assert($('.studyRow.clipSeen'));click('#detailUnseen');assert(!$('.studyRow'));
 set('#detailWord','<img src=x>');assert(!$('.pageList img'));click('#detailReset');
 set('#detailWord','GB/T 8566');assert($('.studyRow').hash.startsWith('#explain/24.2.1'));
 click('#detailReset');
 for(let c=1;c<=24;c++){
   set('#detailKind','c'+c,'change');
   assert.equal(+$('.pageReport p').textContent.split(' · ')[1].split(' ')[0],rows.filter(r=>r.chapter===c).length)
 }
 await jump('#details/01');assert.equal($('#detailKind').value,'e01');
 await jump('#details/chapter/10');assert.equal($('#detailKind').value,'c10');
 await jump('#details/stage/7');assert.equal($('#detailKind').value,'s7');
 await jump('#explain/not-found');assert($('.pageList'));
 await jump('#unit/21.2.2');
 const links='.lesson[data-note="21.2.2"] .deepPoint';
 assert.equal(all(links).length,6);
 assert.equal(all(links)[4].hash,'#explain/21.2.2/2/at/2');
 await jump(all(links)[4].hash);
 assert.equal($('.conceptExplanation.current b').textContent,'交替增减');assert($('.studyScript').open);
 await jump($('.caseOrigin a:nth-child(2)').hash);
 assert($('.lesson[data-note="21.2.2"]').open);assert($('.copy p.spot').textContent.includes('闭合'));
 const canvas=win.Path2D;win.Path2D=undefined;
 await jump('#explain/21.2.3');assert(!$('.lensCanvas'));assert($('.studyScript').open);win.Path2D=canvas;
 await load(old);const before=data(),order=rows.filter(r=>r.film.id==='01');
 await jump(hash(order[0]));assert(!$('#detailChain').checked);
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 9};win.cancelAnimationFrame=()=>{frame=null};
 win.performance.now=()=>t;
 try{
   click('#detailChain');click('.lensStart');
   for(const [k,r]of order.entries()){
     const next=order[k+1];
     const moved=next?new Promise(ok=>win.addEventListener('hashchange',ok,{once:true})):null;
     const fn=frame;frame=null;assert(fn);t+=1000*(r.film.duration+1);fn();
     if(next){
       assert.equal(win.location.hash,hash(next));
       await moved;await wait()
     }
     assert(data().details[r.key])
   }
   assert(!frame);assert(!$('#detailChain'));assert(!$('.clipMissed a'));
   for(const prop of Object.keys(before))if(prop!=='details')assert.deepEqual(data()[prop],before[prop])
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
 await jump('#mine');assert($('a[href="#details"]').textContent.includes(order.length+' / 487'));
 await jump('#explain/21.2.2/2');click('.lensStart');click('[data-do="find"]');
 assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 set('#lookup input','独立零');assert(all('.result').some(a=>a.hash.startsWith('#explain/21.2.3')));
 click('[data-do="close"]');
 const state=data(),slider='.lensControls input',selection=full?rows:rows.filter((r,i)=>i%23===0||/^21\.2\.[1-5]/.test(r.code));
 let actions=0,count=0;
 for(const r of selection){
   const f=r.film,n=f.nodes[0],id=f.id;
   await jump(hash(r));
   assert.equal($('.lensQueue .studyRow[aria-current]').hash,hash(r));
   for(const [i,el]of all('.studyScript .conceptExplanation').entries()){
     const step=n.steps[i],stop=n.steps[i+1]?.at??n.recap;
     const words=f.subs.filter(([a])=>a>=step.at&&a<stop).map(x=>x[2]).join('');
     assert.equal(el.querySelector('p').textContent,step.cause);
     assert.equal(el.querySelector('p:nth-of-type(2)').textContent,words)
   }
   assert.equal($('.caseOrigin a').hash,'#film/'+id+'/'+r.origin);
   assert.equal($('.caseOrigin a:nth-child(2)').hash,'#unit/'+r.code+'/paragraph/'+r.offset);
   assert.equal(all('.conceptExplanation').length,n.steps.length);
   assert.equal(all('.lensStops button').length,n.steps.length+1);
   width(328);
   for(const [j,s]of n.steps.entries()){
     click('.lensStops button[data-lens-step="'+j+'"]');actions++;
     assert(!$('.lensCap').hidden);assert.equal($('.conceptExplanation.current b').textContent,s.label);
     if(s.drawing){
       click('[data-case-figure="'+j+'"]');const pos=Number($(slider).value);
       assert(pos>=s.at&&pos<(n.steps[j+1]?.at??n.recap))
     }
   }
   for(const [a,b,v]of f.subs){
     set(slider,(a+b)/2);count++;assert.equal($('.lensCap span').textContent,v)
   }
   click('.lensStops button:last-child');assert.equal($('.lensCap span').textContent,n.takeaway);
   width(955);trigger(win,'resize');assert($('.lensCap').hidden);
   set(slider,$(slider).max);assert(!errors.length)
 }
 assert.deepEqual(data(),state);
 await load(old);assert.deepEqual(data().details,{});await load(state);assert.deepEqual(data().details,state.details);
 if(full){
   assert.equal(count,5374);assert.equal(actions,1700);
   for(const {id}of win.RouteIndex.films.slice(0,74)){
     await jump('#film/'+id);
     const targets=rows.filter(r=>r.film.id===id).flatMap(r=>Array.from(r.film.nodes[0].steps,(_,i)=>hash(r)+'/at/'+(i+1)));
     assert.deepEqual(all('.deepPoint').map(a=>a.hash).sort(),targets.sort())
   }
 }
 console.log('核对分步精讲 '+selection.length+' 段、'+actions+' 个动作、'+count+' 条窄屏字幕、题内定位、搜索、进度和连播。')
}
async function zoomTest(full=false){
 const rows=Array.from(win.RouteCloseups),hash=r=>'#zoom/'+r.slug;
 const ok=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 const record=data(),old=record.version?{...record}:{version:1,progress:{},answers:{},marks:[],prefs:{}};
 delete old.closeups;
 await ok(old);const original=data();assert.deepEqual(original.closeups,{});
 const injected={'0':true,'2':true,'143':1,'731':true,'239-8.1.8':true,'114':'yes','-5':true,'114/4.2.1':true,constructor:true};
 await ok({...original,closeups:injected});assert.deepEqual(data().closeups,{'2':true});
 await jump('#mine');assert($('a[href="#zoom"]').textContent.includes('1 / 788'));
 await jump('#book');assert($('.clipDirectory a[href="#zoom"]'));
 await jump('#book/114');assert.equal($('.pageQuery .zoomPoint').hash,'#zoom/114');
 await jump('#page/114/4.2.1');assert.equal($('.ref.spot .zoomPoint').hash,'#zoom/114');
 await jump('#pages');assert($('a[href="#zoom"]'));
 set('#pageWord','数据质量校正');assert.equal($('.zoomMatches a').hash,'#zoom/114');
 await jump('#glossary');set('#termQuery','GB/T 37740');assert.equal($('.zoomTerms a').hash,'#zoom/727');
 await jump('#zoom');assert.equal(all('.zoomRow').length,788);assert.equal(all('.zoomGroup').length,24);
 click('#zoomLeft');assert.equal(all('.zoomRow').length,787);
 click('[data-zoom-word="114"]');assert.equal($('.zoomRow').hash,'#zoom/114');
 click('#zoomClear');assert.equal(all('.zoomRow').length,788);
 for(const [q,p]of [['第 359 页',359],['ＡＴＡＭ',130],['直接评价法',155],['GB/T 37740',727],['37740',727],['两笔收入够不够回本',612],['４.２.１',107]]){
   set('#zoomWord',q);assert.equal($('.zoomRow')?.hash,'#zoom/'+p,q)
 }
 set('#zoomWord','9.6');assert.deepEqual(Array.from(all('.zoomRow'),e=>e.hash),rows.filter(r=>r.code.startsWith('9.6.')).map(hash));
 set('#zoomWord','239');assert.deepEqual(Array.from(all('.zoomRow'),e=>e.hash),['#zoom/239','#zoom/239-8.1.3']);
 set('#zoomWord','找不到的课');assert(!$('.zoomRow'));click('#zoomClear');
 await jump('#zoom/chapter/21');assert.equal($('#zoomKind').value,'chapter/21');
 assert.equal(all('.zoomRow').length,rows.filter(r=>r.chapter===21).length);
 await jump('#zoom/q/GB%2FT%2037740');assert.equal($('.zoomRow').hash,'#zoom/727');
 await jump('#zoom/727');assert($('a[href="#zoom/q/GB%2FT%2037740"]'));
 await jump('#zoom/0');assert($('#zoomWord'));
 await jump('#zoom/q/%');assert($('#zoomWord'));
 const samePage={'2':true,'239-8.1.3':true};
 await ok({...original,closeups:samePage});assert.deepEqual(data().closeups,samePage);
 await jump('#zoom/239');assert.equal($('h1').textContent,'登记册也属于管理计划吗');
 assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
 assert.equal($('.clipNext').hash,'#zoom/239-8.1.3');
 click('.clipToggle');assert.deepEqual(data().closeups,{...samePage,'239':true});
 await jump('#focus/study/239/8.1.3');assert.equal($('.zoomPoint').hash,'#zoom/239-8.1.3/focus');
 await jump('#zoom/239-8.1.3/focus');assert.equal($('.clipNext').hash,'#focus/study/239/8.1.3');
 assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
 click('.clipToggle');assert.deepEqual(data().closeups,{'2':true,'239':true});
 await jump('#zoom/239');click('.clipToggle');assert.deepEqual(data().closeups,{'2':true});
 const r=rows.find(r=>r.page===114);
 await jump('#zoom/film/'+r.film.id);assert.equal(all('.zoomRow').length,rows.filter(s=>s.film.id===r.film.id).length);
 await jump('#focus/study/114/4.2.1');assert.equal($('.zoomPoint').hash,'#zoom/114/focus');
 await jump('#zoom/114/focus');assert.equal($('.clipNext').hash,'#focus/study/114/4.2.1');assert(!$('#zoomChain'));
 const fallback=win.Path2D;win.Path2D=undefined;
 await jump('#zoom/114');assert(!$('.lensCanvas'));assert($('.zoomScript').open);
 assert($('.zoomCheck details p').textContent===r.answer);win.Path2D=fallback;
 await jump('#zoom/130');click('.lensStart');click('[data-do="find"]');
 assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 for(const [q,p]of [['ATAM',130],['数据质量校正',114],['GB/T 37740',727],['第 630 页',630]]){
   set('#lookup input',q);assert($('.result[href="#zoom/'+p+'"]'),q)
 }
 click('[data-do="close"]');
 const state=data(),series=rows.filter(r=>r.chapter===1);
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,now=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 8};win.cancelAnimationFrame=()=>{frame=null};
 win.performance.now=()=>t;
 try{
   await jump('#zoom/2');click('.clipToggle');assert.deepEqual(data().closeups,{});
   await jump(hash(series[0]));assert(!$('#zoomChain').checked);
   click('#zoomChain');click('.lensStart');
   for(const [i,a]of series.entries()){
     assert.equal(win.location.hash,hash(a));assert(frame);
     const fn=frame;frame=null;
     const next=series[i+1],moved=next?new Promise(ok=>win.addEventListener('hashchange',()=>ok(),{once:true})):null;
     t+=150000;fn(t);assert(data().closeups[a.slug]);
     if(next){
       assert.equal(win.location.hash,hash(next));await Promise.race([moved,new Promise((_,bad)=>{const timer=setTimeout(()=>bad(Error('细看未连播')),20000);timer.unref()})]);await wait()
     }
   }
   assert(!frame);assert(!$('#zoomChain'));assert($('.clipNext').hash.startsWith('#study/'));
   const after=data();assert.equal(Object.keys(after.closeups).length,series.length);
   for(const key of Object.keys(state))if(key!=='closeups')assert.deepEqual(state[key],after[key],key)
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=now}
 const saved=data();await ok(saved);assert.deepEqual(saved.closeups,data().closeups);
 const sample=full?rows:rows.filter((r,i)=>i%13===0||[114,132,239,274,301,337,359,415,426,512,522,539,552,565,569,577,644,717,718,719,728].includes(r.page));
 let poses=0;
 for(const r of sample){
   const f=r.film,n=f.nodes[0],home='#study/'+r.page+'/'+r.code;
   await jump(home);assert.equal($('.zoomPoint').hash,hash(r));
   await jump(hash(r));assert.equal($('.lensQueue .zoomRow[aria-current]').hash,hash(r));
   assert.equal($('h1').textContent,f.title);assert.equal($('.studyPrompt').textContent,f.question);
   assert.equal($('.caseOrigin a').hash,home);assert.equal($('.caseOrigin a:nth-child(2)').hash,'#page/'+r.page+'/'+r.code);
   assert.equal($('.caseOrigin a:nth-child(3)').hash,'#film/'+f.id+'/'+r.origin);
   assert(!$('.zoomCheck details').open);assert.equal($('.zoomCheck>p').textContent,r.ask);
   assert.equal($('.zoomCheck details p').textContent,r.answer);
   assert.equal(all('.zoomTags a').length,r.terms.length);
   assert.equal(all('.lensStops button').length,4);assert.equal(all('.conceptExplanation').length,3);
   Object.defineProperty($('.lensCanvas'),'clientWidth',{value:320,configurable:true});
   const slider='.lensControls input';
   for(const [a,b,c]of [[0,n.at,f.question],...f.subs]){
     set(slider,(a+b)/2);
     assert(!$('.lensCap').hidden);assert.equal($('.lensCap span').textContent,c)
   }
   for(const el of all('.caseFigure')){
     click(el);poses++;
     const j=+el.dataset.caseFigure,pos=Number($(slider).value),until=n.steps[j+1]?.at??n.recap;
     assert(n.steps[j].drawing&&pos>n.steps[j].at&&pos<until&&until-pos<1)
   }
   click('.lensStops button[data-lens-step="3"]');assert.equal($('.lensCap span').textContent,n.takeaway);
   assert(!errors.length)
 }
 assert.deepEqual(data(),saved);
 if(full)assert.equal(poses,1781);
 await ok(old);assert.deepEqual(data().closeups,{});
 await ok(record.version?record:original);
 console.log('细看已验证 '+sample.length+' 段播放页、'+poses+' 处特写、术语与页码搜索、回到原课和精学、答题、字幕、连播、状态隔离和旧备份兼容。')
}
async function pageTest(exhaustive=false){
 const study=win.RoutePages,idx=win.RouteIndex;
 const hash=r=>'#study/'+r.page+'/'+r.code;
 const key=r=>r.page+'/'+r.code;
 const width=(sel,w)=>Object.defineProperty($(sel),'clientWidth',{value:w,configurable:true});
 const load=async raw=>{
   await jump('#mine');win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');await wait();await wait()
 };
 assert.equal(study.length,788);
 assert.equal(new Set(study.map(key)).size,788);
 const prior=data(),old=prior.version?JSON.parse(JSON.stringify(prior)):{version:1,progress:{},answers:{},marks:[],prefs:{}};
 delete old.pages;delete old.retry;
 await load(old);assert.deepEqual(data().pages,{});
 const base=data();
 const records={'639/21.3':true,'731/6.2.3':true,'1/1.1.1':'yes','2/1.1.1':1,constructor:true};
 const cards=new Map(Array.from(win.RouteRecall,([id,label,ask,answer])=>[id,{label,ask,answer}]));
 assert.equal(cards.size,788);
 assert.deepEqual(data().retry,{});
 await load({...base,retry:records});assert.deepEqual(data().retry,{'639/21.3':true});
 await load(base);
 await jump('#glossary');set('#termQuery','ＢＶＣ');
 assert.equal($('.termPagesList a').hash,'#study/546/18.7.1');
 set('#termQuery','IT 审计风险');
 assert.deepEqual(all('.termPagesList a').map(a=>a.hash),['#study/82/3.2.1','#study/83/3.2.1']);
 set('#termQuery','RBS');assert($('#termResults>.termChapter:first-child'));
 await jump('#pages');
 for(const [word,where]of [['ＥＡＣ','352/11.6.2'],['gb/t 36 073','107/4.2.1'],['bvc','546/18.7.1']]){
   set('#pageWord',word);assert.equal($('.studyRow').hash,'#study/'+where);assert($('.studyRow .recallHint'))
 }
 click('#flipStudy');assert.equal(win.location.hash,'#pages/cards');
 assert.equal($('.recallPin').dataset.retry,'546/18.7.1');
 set('#pageWord','IT 审计风险');
 const audit=$('.recallPin').dataset.retry;assert(/^8[23]\/3\.2\.1$/.test(audit));
 assert.equal($('.recallPrompt').textContent,cards.get(audit).ask);
 assert(!$('.recallReply').open);click('.recallReply summary');assert($('.recallReply').open);
 assert.equal($('.recallReply p').textContent,cards.get(audit).answer);
 assert.equal($('.recallTerms').textContent.trim().slice(4),cards.get(audit).label);
 click('.recallPin');assert.equal($('.recallPin').getAttribute('aria-pressed'),'true');
 assert.deepEqual(data(),{...base,retry:{[audit]:true}});
 click('#nextRecall');
 assert(!$('.recallReply').open);assert.notEqual($('.recallPin').dataset.retry,audit);
 assert.equal(doc.activeElement,$('.recallPrompt'));
 const second=$('.recallPin').dataset.retry;click('.recallPin');
 click('#prevRecall');assert.equal($('.recallPin').dataset.retry,audit);
 click('#pageRetry');assert.equal(win.location.hash,'#pages/retry');
 assert.equal($('.recallFlip a').hash,'#study/'+audit);
 await jump($('.recallFlip a').hash);
 assert.equal($('.recallPin').getAttribute('aria-pressed'),'true');
 assert.equal($('.recallLinks>a').hash,'#pages/retry');
 assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
 await jump($('.recallLinks>a').hash);
 click('.recallPin');click('#nextRecall');
 assert.equal($('.recallPin').dataset.retry,second);
 click('.recallPin');click('#nextRecall');assert(!$('.recallPin'));
 assert($('.pageList').textContent.includes('再练清单还是空的'));
 click('#pageReset');assert.equal(win.location.hash,'#pages/cards');
 assert($('.recallPin'));assert(!$('#pageRetry').checked);
 click('#flipStudy');assert.equal(win.location.hash,'#pages');assert.equal(all('.studyRow').length,24);
 await jump('#page/546/18.7.1');click('.ref.spot .recallPin');
 assert.deepEqual(data().retry,{'546/18.7.1':true});
 await jump('#mine');assert($('a[href="#pages/retry"]').textContent.includes('1 题'));
 await jump('#pages/retry');assert.equal($('.recallPin').dataset.retry,'546/18.7.1');
 await jump('#study/546/18.7.1');click('.recallPin');
 assert.deepEqual(data(),base);
 await load({...base,pages:records});assert.deepEqual(data().pages,{'639/21.3':true});
 await jump('#book/187');assert.equal($('.pageQuery .studyPoint').hash,'#study/187/6.2.3');
 await jump('#page/187/6.2.3');assert.equal($('.ref.spot .studyPoint').hash,'#study/187/6.2.3');
 await jump('#book');assert($('.clipDirectory a[href="#pages"]'));
 await jump('#pages');assert.equal(all('.pageList a').length,24);assert.equal(all('#pageKind option').length,109);
 click('.pageMore button');assert.equal(all('.pageList a').length,48);
 for(const q of ['639','第 639 页','插值答案与精算值','25.7854%']){
   set('#pageWord',q);assert.equal($('.studyRow').hash,'#study/639/21.3');assert($('.studyRow.clipSeen'))
 }
 click('#pageUnseen');assert(!$('.studyRow'));click('#pageUnseen');assert($('.studyRow'));
 set('#pageWord','<img src=x>');assert(!$('.pageList img'));click('#pageReset');
 for(const c of [1,6,24]){
   set('#pageKind','c'+c,'change');
   const hits=Array.from(study.filter(r=>r.chapter===c)).sort((a,b)=>a.page-b.page||a.key-b.key);
   assert.deepEqual(all('.studyRow').map(a=>a.hash),hits.slice(0,24).map(hash))
 }
 for(const v of ['01','14','46','74']){
   await jump('#pages/'+v);
   assert.deepEqual(all('.studyRow').map(a=>a.hash),Array.from(study.filter(r=>r.film.id===v),hash))
 }
 await jump('#pages/stage/7');assert.equal($('#pageKind').value,'s7');
 await jump('#pages/p/187');assert.equal($('.studyRow').hash,'#study/187/6.2.3');
 await jump('#study/731/6.2.3');assert(!$('.studyRow'));assert($('.pageList'));
 const before=data();
 const fallback=win.Path2D;win.Path2D=undefined;
 await jump('#study/639/21.3');assert(!$('.lensCanvas'));assert($('.studyScript').open);win.Path2D=fallback;
 const order=Array.from(study.filter(r=>r.film.id==='01'));
 await jump(hash(order[0]));assert(!$('#pageChain').checked);
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,now=win.performance.now;
 let frame,t=0;win.requestAnimationFrame=fn=>{frame=fn;return 8};win.cancelAnimationFrame=()=>{frame=null};
 win.performance.now=()=>t;
 const advance=async(to=null)=>{
   assert(frame);const fn=frame;frame=null;
   const moved=to?new Promise(ok=>win.addEventListener('hashchange',()=>ok(),{once:true})):null;
   t+=150000;fn(t);
   if(moved){
     assert.equal(win.location.hash,to);
     await Promise.race([moved,new Promise((_,bad)=>{const timer=setTimeout(()=>bad(Error('按页推演未连播')),15000);timer.unref()})]);
     await wait()
   }
 };
 try{
   click('.lensStart');await advance();assert(!frame);assert(data().pages[key(order[0])]);
   click('.clipToggle');assert.equal(data().pages[key(order[0])],undefined);
   click('#pageChain');click('.lensStart');
   for(const [i,r]of order.entries()){
     assert.equal(win.location.hash,hash(r));
     assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
     const dst=order[i+1];
     await advance(dst?hash(dst):null);assert(data().pages[key(r)])
   }
   assert(!frame);assert(!$('#pageChain'));assert(!$('.clipMissed a'));
   assert.equal(win.location.hash,hash(order.at(-1)));
   assert($('.clipNext').hash.startsWith('#film/01/'));
   for(const prop of ['progress','answers','clips','relay','marks','last'])assert.deepEqual(data()[prop],before[prop])
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=now}
 await jump('#mine');assert($('a[href="#pages"]').textContent.includes(String(1+order.length)));
 await jump('#study/639/21.3');
 click('.lensStart');click('[data-do="find"]');
 assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 set('#lookup input','IT 审计风险');assert($('.result[href="#study/82/3.2.1"]'));assert($('.result[href="#study/83/3.2.1"]'));
 set('#lookup input','639');assert(all('.result').some(a=>a.hash==='#study/639/21.3'));
 set('#lookup input','插值答案与精算值');assert(all('.result').some(a=>a.hash==='#study/639/21.3'));
 click('[data-do="close"]');
 const state=data(),slider='.lensControls input';
 const selected=exhaustive?study:study.filter(r=>r.key%16===0||[1,3,51,113,230,234,453,576,770,774,787,788].includes(r.key));
 let nums=0;
 for(const r of selected){
   const f=r.film,n=f.nodes[0],id=f.id;
   await jump(hash(r));
   assert.equal($('.lensQueue .studyRow[aria-current]').hash,hash(r));
   assert.equal($('.recallPin').dataset.retry,key(r));assert(!$('.recallReply').open);
   assert.equal($('.recallPrompt').textContent,cards.get(key(r)).ask);
   assert.equal($('.recallReply p').textContent,cards.get(key(r)).answer);
   assert.equal($('.caseOrigin a').hash,'#film/'+id+'/'+r.origin);
   assert.equal($('.caseOrigin a:nth-child(2)').hash,'#page/'+key(r));
   assert(idx.byPage[r.page].some(([code,title])=>code===r.code&&title===f.title));
   assert.equal(all('.conceptExplanation').length,3);
   assert.equal(all('.lensStops button').length,4);
   const intro=f.subs.filter(([a])=>a<n.at),s=show=>show.replace(/\s/g,'');
   assert.equal(s($('.studyPrompt').textContent),s(intro.map(q=>q[2]).join('')).replace(/([BCD])(\d)/g,(a,b,i)=>r.text?b+'₀₁₂₃₄'[+i]:a));
   width('.lensCanvas',328);
   for(const [a,b,q]of intro){
     set(slider,(a+b)/2);
     assert(!$('.lensCap').hidden);
     assert.equal($('.lensCap span').textContent,q)
   }
   for(const el of all('.caseFigure')){
     click(el);nums++;
     const j=+el.dataset.caseFigure;
     const pos=Number($(slider).value);
     assert(pos>=n.steps[j].at&&pos<(n.steps[j+1]?.at??n.recap))
   }
   click('.lensStops button[data-lens-step="3"]');assert.equal($('.lensCap span').textContent,n.takeaway);
   width('.lensCanvas',955);trigger(win,'resize');assert($('.lensCap').hidden);
   set(slider,$(slider).max);
   assert(!errors.length)
 }
 assert.deepEqual(data(),state);
 await load(old);assert.deepEqual(data().pages,{});await load(state);assert.deepEqual(data().pages,state.pages);
 await load(base);
 console.log('按页推演已验证 '+selected.length+' 段播放页、'+nums+' 处图解定位、页码和术语检索、合书回想、再练清单、章节和集数筛选、窄屏题干、回到正课、连播、进度隔离及旧记录兼容。')
}
async function sequenceTest(){
 const start=data(),initial=JSON.stringify(start);
 const load=async raw=>{
   await jump('#mine');
   win.confirm=()=>true;
   const value=JSON.stringify(raw),file={size:value.length,text:async()=>value};
   Object.defineProperty($('#backup'),'files',{value:[file]});trigger($('#backup'),'change');
   await wait();await wait()
 };
 const base=start.version?start:{version:1,progress:{},answers:{},marks:[],prefs:{},work:{},clips:{}};
 const prior={...base,clips:{'#concept/999':true,'#case/001':false,'#case/002':'true',constructor:true}};
 await load(prior);assert.deepEqual(data().clips,{});
 const raf=win.requestAnimationFrame,caf=win.cancelAnimationFrame,clock=win.performance.now;
 let frame,t=0,called=0;win.requestAnimationFrame=fn=>{frame=fn;return ++called};win.cancelAnimationFrame=()=>{frame=null};
 win.performance.now=()=>t;
 const end=async()=>{
   assert(frame);const fn=frame;frame=null;
   const expect=$('input[name=clipChain]')?.checked?$('.clipNext').hash:null;
   const moved=expect?new Promise(ok=>win.addEventListener('hashchange',()=>ok(),{once:true})):null;
   t+=180000;fn(t);
   if(moved){
     assert.equal(win.location.hash,expect);
     await Promise.race([moved,new Promise((_,bad)=>{const t=setTimeout(()=>bad(Error('无下一段')),16000);t.unref()})]);
     await wait()
   }
 };
 const lessonBefore=JSON.stringify(data().progress),answersBefore=JSON.stringify(data().answers);
 try{
   const links=clipOrder('01');assert.equal(links.length,4);
   await jump(links[0]);assert(!$('[name=clipChain]').checked);
   const slider='.lensControls input';set(slider,$(slider).max);assert.deepEqual(data().clips,{});
   click('.lensStart');await end();assert.equal(win.location.hash,links[0]);assert(!frame);
   assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
   click('.clipToggle');assert.deepEqual(data().clips,{});
   click('[name=clipChain]');click('.lensStart');
   for(const [i,url]of links.entries()){
     assert.equal(win.location.hash,url);checkNext('01',url);
     assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
     await end();assert.equal(data().clips[url],true);assert.equal(Object.keys(data().clips).length,i+1)
   }
   assert.equal(win.location.hash,links.at(-1));
   assert(!frame);assert(!$('.clipMissed a'));assert($('.caseQuestion'));
   assert.equal(JSON.stringify(data().progress),lessonBefore);assert.equal(JSON.stringify(data().answers),answersBefore);
   assert.equal(data().last??null,base.last??null);
   click('.clipToggle');await jump(links[1]);click('.clipToggle');await jump(links.at(-1));
   assert.equal($('.clipMissed a').hash,links[1]);await jump('#review/1');
   assert.equal($('[data-review="01"] .clipStart').hash,links[1]);
   await jump('#case/003');assert(!$('[name=clipChain]')?.checked);
   for(const id of ['75','76']){
     const [url]=clipOrder(id);await jump(url);checkNext(id,url);click('.lensStart');await end();
     assert.equal(win.location.hash,url);assert(!frame)
   }
 }finally{win.requestAnimationFrame=raf;win.cancelAnimationFrame=caf;win.performance.now=clock}
 const state=data();
 await jump('#mine');assert($('.clipRecord').textContent.includes('4 / 380'));
 await load({...base,clips:{}});assert.deepEqual(data().clips,{});
 await load(state);assert.deepEqual(data().clips,state.clips);
 await jump('#film/01');assert.equal($('.clipEnd').hash,$('.clipStart').hash);assert.equal($('.clipEnd').hash,clipOrder('01')[1]);
 await jump('#recall/01');
 assert.equal($('[data-tab=test]').getAttribute('aria-pressed'),'true');
 assert.equal(JSON.stringify(data().answers),answersBefore);
 assert.equal(all('.choice[disabled]').length>0,!!state.answers['e/01']);
 await load(base);
 if(!start.version)win.localStorage.removeItem(saveKey);
 assert.deepEqual(data(),JSON.parse(initial));
 console.log('本集短片顺序、连播和停播、选修隔离、进度、补看提示、返回两题及旧备份兼容通过。')
}
async function conceptTest(){
 await jump('#route');
 const before=JSON.stringify(data()),D=win.RouteIndex,source=win.RouteConcepts;
 assert.equal(source.length,189);
 require('postcss').parse(read('lens.css'));
 await jump('#concepts');assert.equal(all('.conceptUnit').length,D.films.length);
 assert.equal(all('.conceptUnit .conceptRow').length,source.length);
 const indexed=all('.conceptRow').map(e=>e.hash);
 assert.deepEqual(indexed,Array.from(source,entry=>'#concept/'+entry.key));
 set('#conceptStage','6','change');
 assert.equal(win.location.hash,'#concepts/6');
 assert.equal(all('.conceptUnit').length,11);assert.equal(all('.conceptRow').length,53);
 const replace=win.history.replaceState;
 win.history.replaceState=()=>{throw new Error('本地页限制历史记录')};
 set('#conceptStage','1','change');assert.equal(all('.conceptRow').length,8);
 win.history.replaceState=replace;
 set('#conceptStage','6','change');assert.equal(all('.conceptRow').length,53);
 set('#conceptQuery','ＯＦＤＭＡ');assert.equal(all('.conceptRow').length,1);
 assert($('.conceptRow').textContent.includes('MIMO'));
 set('#conceptQuery','<img src=x>');assert($('#conceptReset'));assert(!$('#conceptList img'));
 click('#conceptReset');assert.equal(all('.conceptRow').length,189);
 await jump('#glossary');
 assert.equal(all('.termChoice a.conceptTerm').length,537);
 const pointers=all('.termChoice a.conceptTerm').map(el=>el.hash);
 assert.equal(new Set(pointers).size,537);
 const labels=new Map();
 for(const link of pointers){
   const [,key,word]=link.split('/');
   const p=source[Number(key)-1];assert(p.key===key&&p.refs.includes(Number(word)));
   const term=win.RouteGlossary[Number(word)-1];
   assert(D.films[+p.film.id-1].codes.includes(term.c));
   labels.set(+word,link)
 }
 await jump(labels.get(220));
 assert.equal($('.conceptExplanation.current b').textContent,'PV');
 assert.equal($('.lensStops [aria-pressed=true]').textContent,'PV');
 assert.equal($('.conceptExplanation.current .link').hash,'#term/220');
 let width=320;
 Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>width});
 trigger(win,'resize');
 assert(!$('.lensCap').hidden);
 assert($('.lensCap span').textContent.includes('50%'));
 click(all('.lensStops button')[3]);
 assert($('.lensCap b').textContent.includes('AC'));
 assert($('.lensCap span').textContent.includes('27 万'));
 click(all('.lensStops button').at(-1));
 assert.equal($('.lensCap span').textContent,source.find(r=>r.refs.includes(220)).film.nodes[0].takeaway);
 width=871;trigger(win,'resize');assert($('.lensCap').hidden);
 let height=212;
 Object.defineProperty($('.lensCanvas'),'clientHeight',{get:()=>height});
 trigger(win,'resize');assert(!$('.lensCap').hidden);
 height=486;trigger(win,'resize');assert($('.lensCap').hidden);
 const slider='.lensControls input',at=()=>Number($(slider).value);
 set(slider,2);key('ArrowRight');assert(Math.abs(at()-7)<.03);
 key('ArrowLeft');assert(Math.abs(at()-2)<.03);
 key('k');assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
 click('.lensCanvas');assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 set('.lensControls select','1.5','change');set(slider,+$(slider).max);
 assert.equal($('.lensStart').textContent,'重播');
 click('.lensStart');assert(at()<1);
 click('.lensExpand');assert($('.lensScreen').classList.contains('inWindow'));
 $('.lensExpand').dispatchEvent(new win.KeyboardEvent('keydown',{bubbles:true,key:'Escape'}));
 assert(!doc.body.classList.contains('lensCinema'));
 click('[data-do=find]');await wait();
 assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 set('#lookup input','PV');assert(all('.result').some(e=>e.hash===labels.get(220)));
 set('#lookup input','告警、指标');assert(all('.result').length);
 set('#lookup input','36 ÷ 33');assert(all('.result').some(e=>e.hash===labels.get(232)));
 click('[data-do=close]');click('.lensExpand');await jump('#concepts/1');
 assert(!doc.body.classList.contains('lensCinema'));assert.equal(all('.conceptRow').length,8);
 await jump('#concept/001');assert.equal($('.lensControls select').value,'1.5');
 const orig=win.Path2D;win.Path2D=undefined;
 await jump('#concept/002');assert(!$('.lensCanvas'));assert($('.lensText').textContent.includes('净收益'));win.Path2D=orig;
 let seen=0;
 for(const row of source){
   const {film:f,key}=row,n=f.nodes[0];
   await jump('#concept/'+key);
   checkNext(f.id,'#concept/'+key);
   assert.equal($('.lensQueue .conceptRow[aria-current]').hash,'#concept/'+key);
   assert.equal($('.lensMove .primary').hash,'#film/'+f.id);
   assert.equal($('.lensResult').textContent,'全景回看'+n.takeaway);
   const b=all('.conceptExplanation button');
   assert.equal(b.length,n.steps.length);
   let narrow=Number(key)%2===0?340:800;
   Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>narrow});
   for(const [j,s]of n.steps.entries()){
     click(b[j]);assert.equal($('.conceptExplanation.current b').textContent,s.title);
     assert(Math.abs(at()-s.at-.34)<.03);
     assert.equal($('.lensCap').hidden,narrow>=670);
     if(narrow<670){
       assert($('.lensCap b').textContent.includes(s.title));
       const line=f.subs.find(([a])=>a>=s.at)[2];
       assert.equal($('.lensCap span').textContent,line)
     }
     if(s.term)seen++
   }
   assert(!$('.lensScreen audio'));assert.equal(errors.length,0);
 }
 assert.equal(seen,537);
 await jump('#route');assert.equal(JSON.stringify(data()),before);
 console.log('189 段概念辨析、537 条术语直达和全部 557 个步骤的定位通过。已核对窄屏显示和正课进度隔离。')
}
async function caseTest(){
 await jump('#route');
 const before=JSON.stringify(data()),cases=win.RouteCases,D=win.RouteIndex;
 assert.equal(cases.length,191);
 const keys=Array.from(cases,r=>'#case/'+r.key);
 assert.equal(new Set(cases.map(r=>r.code.split('.').slice(0,2).join('.'))).size,144);
 const expected=[9,18,11,18,25,27,19,15,13,36];
 await jump('#book');assert($('.clipDirectory a[href="#cases"]'));
 await jump('#cases');assert.equal(all('.caseRow').length,191);
 assert.deepEqual(all('.caseRow').map(el=>el.hash),keys);
 assert.equal(all('#conceptStage option').length,11);
 for(const [i,count]of expected.entries()){
   set('#conceptStage',i+1,'change');assert.equal(all('.caseRow').length,count);
   assert.equal(win.location.hash,'#cases/'+(i+1))
 }
 set('#conceptQuery','第639页');assert.equal(all('.caseRow').length,3);
 set('#conceptQuery','25.7854%');assert.equal($('.caseRow').hash,'#case/188');
 set('#conceptQuery','<img src=x>');assert(!$('#conceptList img'));
 click('#conceptReset');assert.equal(all('.caseRow').length,191);
 await jump('#cases/6');assert.equal(all('.caseRow').length,27);
 await jump('#case/188/3');
 assert.equal($('.conceptExplanation.current b').textContent,'提高折现率试算');
 click('.lensStart');click('[data-do="find"]');
 assert.equal($('.lensStart').getAttribute('aria-pressed'),'false');
 set('#lookup input','25.7854%');assert(all('.result').some(e=>e.hash==='#case/188'));
 set('#lookup input','提高折现率试算');assert(all('.result').some(e=>e.hash==='#case/188/3'));
 click('[data-do="close"]');
 const fallback=win.Path2D;win.Path2D=undefined;
 await jump('#case/184');assert(!$('.lensCanvas'));assert($('.caseQuestion details'));win.Path2D=fallback;
 let steps=0,figures=0;
 for(const r of cases){
   const {key,film:f,code,origin}=r,n=f.nodes[0];
   await jump('#case/'+key);
   checkNext(f.id,'#case/'+key);
   assert.equal($('.lensQueue .caseRow[aria-current]').hash,'#case/'+key);
   assert.equal($('.lensMove .primary').hash,'#film/'+f.id);
   assert.equal($('.caseOrigin a').hash,'#unit/'+code);
   assert.equal(all('.caseOrigin a')[1].hash,'#film/'+f.id+'/'+origin);
   assert.equal(D.units[code].at,origin);
   assert(!$('.caseQuestion details').open);click('.caseQuestion summary');
   assert($('.caseQuestion details').open);
   assert.equal($('.caseQuestion details p').textContent,r.answer);
   const figuresHere=all('.caseFigure'),b=all('.lensStops button'),slider=$('.lensControls input');
   assert.equal(b.length,n.steps.length+1);
   assert.equal(figuresHere.length,n.steps.filter(s=>s.drawing).length);
   const width=+key%2?320:842;
   Object.defineProperty($('.lensCanvas'),'clientWidth',{get:()=>width});
   for(const [i,s]of n.steps.entries()){
     click(b[i]);assert.equal($('.conceptExplanation.current b').textContent,s.title);
     assert(Math.abs(+slider.value-s.at-.34)<.05);
     assert.equal($('.lensCap').hidden,width>=670);
     if(width<670)assert.equal($('.lensCap span').textContent,f.subs.find(([t])=>t>=s.at)[2]);
     if(s.drawing){
       click('.conceptExplanation.current .caseFigure');
       const end=n.steps[i+1]?.at??n.recap;
       assert(Math.abs(+slider.value-end+.75)<.05);figures++
     }
     steps++
   }
   click(b.at(-1));assert.equal(b.at(-1).getAttribute('aria-pressed'),'true');
   assert.equal(errors.length,0)
 }
 assert.equal(steps,652);assert.equal(figures,252);
 await jump('#route');assert.equal(JSON.stringify(data()),before);
 console.log('191 段追问、652 个步骤和 252 处图解定位通过，教材回看、答后核对、搜索和窄屏字幕均已检查。')
}
async function visitAll(){
 const zoomByPage=new Map(Array.from(win.RouteCloseups,r=>['#study/'+r.page+'/'+r.code,'#zoom/'+r.slug]));
 let refs=0,tests=0,chapters=0,subtitles=0;
 for(const f of win.RouteIndex.films){
   await jump('#film/'+f.id+'/0');
   const film=win.RouteLessons[f.id],notes=win.RouteNotes[f.id];
   assert.equal($('.clipStart').hash,clipOrder(f.id)[0]);
   assert.equal($('.clipEnd').hash,$('.clipStart').hash);
   assert.equal(all('.part').length,f.codes.length);
   assert.equal(all('.lesson').length,f.codes.length);
   assert.equal(all('.extraParts .cue').length,f.parts);
   assert.equal(all('#transcript .cue').length,film.subs.length);
   assert.equal($('audio').getAttribute('src'),'voice/'+f.id+'.m4a');
   assert.equal($('audio').currentTime,0);
   for(const [i,n]of film.nodes.entries()){
     assert.equal(notes[i].code,n.code);set('[name=position]',n.at+.01);
     assert.equal($('#now').textContent,n.title);
     assert.equal($('.part.selected').dataset.part,''+i);
     chapters++;
   }
   const v=win.RouteTransfer[f.id];assert.equal(v.key,f.exam.key);
   assert.equal($('.variant h3').textContent,v.question);
   const ts=win.RouteGlossary.filter(t=>f.codes.includes(t.c));
   assert.equal(all('section.term').length,ts.length);
   const more=Array.from(win.RouteCases.filter(r=>r.film.id===f.id),r=>'#case/'+r.key);
   assert.deepEqual(all('.caseMini a').map(a=>a.hash),more);
   const relay=Array.from(win.RouteHandoff).flatMap(row=>Array.from(row.film.nodes[0].steps).filter(s=>!s.seen)
     .flatMap(s=>[1,2,3].filter(i=>f.codes.includes(s.code+'.'+i)).map(()=>'#relay/'+row.key+'/'+s.code)));
   assert.deepEqual(all('.caseRelated a').map(a=>a.hash).sort(),more.concat(relay).sort());
   assert.equal(all('.conceptMini a').length,win.RouteConcepts.filter(e=>e.film.id===f.id).length);
   assert.equal(all('section.term .conceptTerm').length,ts.length);
   for(const t of ts){
     const el=$('section.term[data-term="'+t.id+'"]');
     assert.equal(el.closest('.lesson').dataset.note,t.c);
     assert.equal(+el.querySelector('button').dataset.seek,t.t);
     assert(el.textContent.includes(t.body))
   }
   if($('.varyLinks'))click(all('.varyLinks button').at(-1));
   click(all('.varyOption')[v.answer]);
   assert(data().answers['v/'+f.id].correct);assert.equal(all('.varyText li').length,3);assert.equal(all('.varySteps button').length,4);
   click(all('.varySteps button')[3]);assert($('.varyOutcome').textContent.includes(v.why));
   const byPage=Array.from(win.RoutePages.filter(v=>v.film.id===f.id),v=>'#study/'+v.page+'/'+v.code);
   assert.deepEqual(all('.ref .studyPoint').map(a=>a.hash),byPage);
   assert.deepEqual(all('.ref .zoomPoint').map(a=>a.hash),byPage.map(p=>zoomByPage.get(p)));
   if(byPage.length)assert.equal($('.pageLesson .link').hash,'#pages/'+f.id);
   refs+=all('[data-pg]').length;tests+=all('.quiz').length+all('.variant').length;subtitles+=all('#transcript .cue').length;
   set('[name=position]',film.duration-1.5);assert($('.endclip.selected'));
   for(const a of all('main a[href^="#"]'))assert(!/undefined|NaN|[ <>"]/.test(a.getAttribute('href')));
   assert.equal(errors.length,0);
 }
 assert.equal(tests,581);assert.equal(refs,788);assert.equal(chapters,433);
 console.log('已逐集检查 76 个页面、'+chapters+' 段、'+refs+' 个页码问题、'+tests+' 道选择题、'+subtitles+' 条可跳转字幕')
}
(async()=>{
 for(const tag of all('script[src]'))run(tag.getAttribute('src'));
 if(process.argv.includes('--logbook')){await logbookTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--explain')){await explainTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--flow')){await flowTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--mastery')){await masteryTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--exercises')){await exerciseTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--lab')){await labTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--learn')){await pathTest(process.argv.includes('--full'));return}
 if(process.argv.includes('--repair')){await repairTest(process.argv.includes('--full'));return}
 if(process.argv.includes('--all-films')){await visitAll();assert.equal(errors.length,0);return}
 if(process.argv.includes('--welcome')){await opening();assert.equal(errors.length,0);return}
 if(process.argv.includes('--clip-still')){await clipStillTest();assert.equal(errors.length,0);return}
 if(process.argv.includes('--still')){await stillTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--in-film')){await inFilmTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--zoom')){await zoomTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--pages')){await pageTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--overview')){await overviewTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--fieldwork')){await fieldworkTest(process.argv.includes('--full'));assert.equal(errors.length,0);return}
 if(process.argv.includes('--relay')){await relayTest();assert.equal(errors.length,0);return}
 if(process.argv.includes('--sequence')){await sequenceTest();assert.equal(errors.length,0);return}
 if(process.argv.includes('--cases')){await caseTest();return}
 if(process.argv.includes('--concepts')){await conceptTest();return}
 if(process.argv.includes('--play')){await playTest();assert.equal(errors.length,0);return}
 if(!process.argv.includes('--practice'))await reviewChecklist();
 if(process.argv.includes('--review')){assert.equal(errors.length,0);return}
 if(!process.argv.includes('--practice')){await opening();await playTest();}
 await workbook();
 if(!process.argv.includes('--practice')){await conceptTest();await caseTest();await sequenceTest();await relayTest();await fieldworkTest();await overviewTest();await pageTest();await zoomTest();await visitAll()}
 assert.equal(errors.length,0);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>win.close());
