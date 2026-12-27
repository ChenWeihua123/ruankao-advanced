'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('vm');
const {JSDOM,VirtualConsole}=require('jsdom'),css=require('postcss'),errors=[];
const source=fs.readFileSync('dist/index.html','utf8');
for(const f of ['style','study','mock','plus'])css.parse(fs.readFileSync('dist/'+f+'.css','utf8'));
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{errors.push(e);console.error(e.message,e.detail?.stack||'')});
const dom=new JSDOM(source,{url:'https://example.org/',runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,d=w.document;
w.matchMedia=q=>({matches:false});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.Element.prototype.scrollTo=()=>{};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};
const run=code=>vm.runInContext(code,dom.getInternalVMContext());
const files=Array.from(d.scripts).filter(s=>s.src).map(s=>s.getAttribute('src'));
for(let f of files)vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),dom.getInternalVMContext(),{filename:f});
run("var downloaded=[];download=(name,body)=>{downloaded.push([name,body])}");
const $=s=>d.querySelector(s),$$=s=>Array.from(d.querySelectorAll(s));
function click(s){let el=$(s);assert(el,'missing '+s+' on '+w.location.hash);assert(!el.disabled,'disabled '+s);el.click();ok()}
function ok(){assert.equal(errors.length,0);assert(!/(undefined|NaN|\\n\\n|object Object)/.test($('#content').textContent),'rendering error '+w.location.hash)}
function input(s,value,ev='input'){const el=$(s);assert(el,s);el.value=value;el.dispatchEvent(new w.Event(ev,{bubbles:true}));ok()}
function visit(path){w.history.replaceState({},'',path);run('render()');ok();assert(!$('#content .empty')?.textContent?.includes('没有找到这一页'),path)}
function follow(sel){const a=$(sel);assert(a,sel+' missing on '+w.location.hash);visit(a.hash)}
function filledQuiz(){click('[data-act="opt"][data-id="'+run('qItem().correct')+'"]');click('[data-act="showSolution"]');assert($('.practice .opt.good'));assert($('#solution .origin .link'))}
function solvedCase(){
 let id=run('qItem().id');input('textarea[data-store=questions]','范围基准 <img onerror=alert(1)>');
 click('[data-act=showSolution]');click('[data-score]');assert($('#scoreNow').textContent.includes('1 /'));click('[data-act="score"][data-id="0"]');assert(run('db.results["'+id+'"].miss'));assert($('a.navitem[href$=mistakes] small'));visit('#'+run('track')+'/mistakes');assert($('#content .entry'));follow('#content .entry a');assert(!$('.practice img'));click('[data-act=showSolution]');click('[data-act="score"][data-id="1"]');assert(!run('db.results["'+id+'"].miss'))
}
try{
 for(const k of ['pm','arch','sa']){
  const base='#'+k+'/';visit('#'+k);assert($('.hero h2'));assert.equal($$('.taskitem').length,4);assert($('.topics .lessonLine'));
  click('[data-act=theme]');assert.equal(d.documentElement.dataset.theme,'dark');click('[data-act=theme]');
  click('[data-act=track]');assert.equal($$('#tracks a').length,3);click('[data-act=track]');
  click('[data-act=task]');assert($('.taskitem.done'));click('[data-act=task]');
  click('[data-act=plan]');input('#planForm input[name="recall"]','7');click('#planForm button');assert.equal(run('db.goals.recall'),7);
  const q=run('todayQuestion()');click('[data-act=daily][data-id="'+q.correct+'"]');click('[data-act=gradeDaily]');assert($('.daily .answerBox').textContent.includes('回答正确'));click('[data-act=newDaily]');assert(!$('.daily .answerBox'));
  click('[data-set=topic][data-val="1"]');follow('.lessonLine');assert($('.article h1'));click('[data-star]');input('[data-store=notes]','<svg onload="bad()">测试');click('[data-act=master]');assert(!$('.noteEdit svg[onload]'));assert(run('db.done[params[0]]'));click('[data-act=exportLesson]');assert(run('downloaded.at(-1)[1].includes("我的笔记")'));
  visit(base+'courses');input('[data-query=courseSearch]','does_not_exist');assert($('#filtered .empty'));click('[data-act=allCourses]');click('[data-set=courseMode][data-val=video]');assert.equal($$('.videoCard').length,run('lessonList.filter(l=>l.video).length'));follow('.videoCard');assert($('video'));assert($('a[href$=".srt"]'));const playback=$('video');
  click('[data-set=scriptTone][data-val=spoken]');assert.equal($('#scenePanel p').textContent,run('film(params[0]).scenes[0].spoken'));assert.equal($('video'),playback);
  click('[data-set=scriptTone][data-val=notes]');assert.equal($('#scenePanel p').textContent,run('film(params[0]).scenes[0].caption'));
  click('[data-set=videoTab][data-val=note]');input('#scenePanel textarea','新笔记');click('[data-set=videoTab][data-val=script]');click('[data-act=jumpScene][data-id="2"]');assert($('video').currentTime>0);click('[data-set=videoTab][data-val=list]');assert($('#scenePanel .lineLink'));
  if(k==='pm'){visit(base+'courses');click('[data-set=courseMode][data-val=process]');assert.equal($$('.matrix button').length,49);click('.matrix button');assert($('dialog').open);assert($('dialog .ittoCompact').textContent.includes('第 240 页'));click('[data-act=close]');
   visit('#pm/itto');assert.equal($$('.ittoHit').length,49);
   click('[data-act=ittoExample][data-id="核实的可交付成果"]');assert.equal($$('.ittoHit').length,2);
   input('[data-select=ittoField]','2','change');assert.equal($$('.ittoHit').length,1);assert($('.ittoHit b').textContent.includes('控制质量'));
   follow('.ittoHit');assert.equal($$('.ittoCols textarea').length,3);
   input('#col-0','测试');click('[data-act=ittoReveal]');assert.equal($$('.ittoCols details[open]').length,3);assert.equal($('#col-0').value,'测试');
   follow('.ittoBridge a[href="#pm/itto/pr11"]');assert.equal($('h1').textContent,'确认范围');
   visit('#pm/itto');click('[data-act=ittoReset]');input('[data-query=ittoQuery]','立项管理文件');assert.equal($$('.ittoHit').length,5);
   click('[data-act=exportItto]');assert(run("downloaded.at(-1)[1].includes('项目章程')"));
   click('[data-act=ittoReset]');
  }
  if(k==='pm'){
   visit('#pm/courses');follow('[href="#pm/outline"]');assert.equal($$('.guideSample').length,8);assert.equal($$('#outlinePicker option').length,27);
   click('[data-act=outlineJump][data-id=questions]');assert.equal(d.activeElement.id,'ol-questions');
   input('#outlinePicker','c16','change');assert.equal(d.activeElement.id,'ol-c16');
   click('[data-act=exportOutline]');assert(run('downloaded.at(-1)[1].includes("阅读下列说明")'));
   click('[data-act=exportSolutions]');assert(run('downloaded.at(-1)[1].includes("5,500")'));
   assert.equal($$('.syllabusBody table').length,8);follow('#ol-c10 a');assert.equal(w.location.hash,'#pm/notes/pm10')
  }
  visit(base+'courses');click('[data-set=courseMode][data-val=cross]');assert.equal($$('.streamRow').length,run('info.clusters.flat().length'));follow('.streamRow');assert($('.pathReader .learnFig td'));input('.pathReader textarea','讲解追问测试 <script>');click('[data-act=exportCross]');assert(run('downloaded.at(-1)[1].includes("讲解追问测试")'));click('[data-act=openCross]');visit(w.location.hash);assert($('.streamRow'));
  visit(base+'plan');assert.equal($$('.planPicker a').length,30);follow('.planPicker a:nth-child(3)');assert.equal(run('choosePlanDay()'),3);click('[data-act=planToggle]');assert(run('db.planDays[3]===dateKey()'));click('[data-act=downloadRoute]');assert(run('downloaded.at(-1)[1].includes("- [x]")'));click('[data-act=planToggle]');assert(!run('db.planDays[3]'));click('[data-act=planToggle]');click('[data-act=planRecall]');visit(w.location.hash);assert($('.returnRoute a'));assert.equal(run('state.deckRun.length'),5);
  for(let i=0;i<5;i++){input('#recallInput','计划答题'+i);click('[data-act=flip]');click('[data-act=rate][data-id="1"]');visit(w.location.hash)}
  assert.equal(w.location.hash,base+'plan/3');assert(!$('.returnRoute'));assert.equal(run('state.deckDone.length'),5);
  const chapterId=run('mockPick(track)[0].refId');visit(base+'notes/'+chapterId);
  click('[data-act=chapterStart]');assert(run('db.mock.order.length>0'));assert.equal(run('byId(db.mock.order[0]).refId'),chapterId);visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');
  visit(base+'cases');click('[data-set=caseTab][data-val=focus]');assert.equal($$('.hotList summary').length,run('focusTopics[track].length'));click('[data-act=exportFocus]');follow('.focusQuestions a');assert.equal(run('contextQueue(qItem()).length'),run('focusList()[0].items.length'));
  visit(base+'cases');click('[data-set=caseTab][data-val=sets]');follow('#filtered .entry a');assert.equal($$('.part').length,3);solvedCase();
  visit(base+'exams/2022');assert.equal($('[data-select=year]').value,'2022');assert($('#filtered .entry'));click('[data-act=resetFilter]');click('[data-set=sub][data-val="综合知识"]');input('[data-query=examSearch]','');follow('#filtered .entry a');filledQuiz();click('[data-act=repeatQuestion]');assert(!$('.practice .opt.good'));click('[data-act=timer]');assert.equal($('#timerBtn').textContent,'继续');
  visit(base+'exams');click('[data-act=sources]');assert($('dialog .sourceList a').href.startsWith('http'));click('[data-act=close]');
  visit(base+'recall');follow('.recallStart a');input('#recallInput','试着复述');click('[data-act=flip]');assert($('.answerBox'));let card=run('state.currentCard.id');click('[data-act=rate][data-id="2"]');assert.equal(run('db.reviews["'+card+'"].level'),1);
  visit(base+'recall/'+card);click('[data-act=flip]');assert($('.lastRecall p').textContent.includes('试着复述'));
  visit(base+'recall');input('[data-select=recallType]','专题辨析','change');assert.equal($$('#filtered .entry').length,50);
  click('[data-act=saveDeck]');assert(run('downloaded.at(-1)[1].includes("参考要点")'));
  const ref=run('filteredCards()[0].ref');input('[data-select=recallChapter]',ref,'change');assert(run('filteredCards().every(c=>c.ref==="'+ref+'")'));assert($('#filtered .entry'));
  click('[data-act=startDeck]');visit(w.location.hash);assert.equal(run('state.currentCard.ref'),ref);
  input('#recallInput','专项卡片');click('[data-act=flip]');click('[data-act=rate][data-id="1"]');visit(w.location.hash);assert(run('state.deckDone.length===1'));
  visit(base+'exams');click('[data-act=readPapers]');visit(w.location.hash);assert.equal(w.location.hash,base+'papers');assert($('.paperSources a'));assert($('.readIntro a'));click('[data-set=paperYear][data-val="2023"]');assert($('.archiveLinks'));follow('.linkedExercises a');assert.equal(run('qItem().year'),2023);follow('.back');assert.equal(w.location.hash,base+'papers');follow('.readIntro a');assert.equal(run('readCurrent().q.year'),2023);
  click('[data-act=closeAnswer][data-id="'+run('(readCurrent().correct+1)%3')+'"]');assert($('.closeReader .opt.bad'));assert($('.readModel p'));click('[data-act=readAgain]');assert(!$('.readModel'));click('[data-act=closeAnswer][data-id="'+run('readCurrent().correct')+'"]');assert($('.opt.good'));assert(!$('.opt.bad'));click('[data-act=exportRead]');assert(run('downloaded.at(-1)[1].includes("核对与复盘")'));follow('.closeReader .footerRow a');assert($('.practice .story'));follow('.back');assert($('.closeReader'));
  visit(base+'math');assert($('.formula'));for(let type of run('trackCalc.map(c=>c.id)')){
   visit(base+'number/m_'+type+'_2121');let vals=run('numTask().fields.map(x=>x.answer)');assert.equal($$('.numfield input').length,vals.length);
   vals.forEach((v,j)=>input('[name="n'+j+'"]',String(v)));assert($('#numForm').checkValidity(),type);click('#numForm [type=submit]');assert.equal($$('.numfield input.good').length,vals.length,type);click('[data-act=repeatNumber]');click('[data-act=solutionOnly]');assert($('#numAnswer').textContent.includes('未计入成绩'))
  }
  visit(base+'test');assert.equal($$('.testModes section').length,3);
  const beginMock=n=>{click('[data-act=mockStart][data-id="'+n+'"]');visit(base+'test/run');assert($('#mockTime'));assert.equal($$('.testSheet button').length,run('db.mock.order.length'))};
  beginMock('15');assert.equal(run('db.mock.order.length'),15);
  click('[data-act=mockFlag]');assert($('.flagged'));click('[data-act=mockAnswer][data-id="3"]');assert.equal(run('db.mock.answers[0]'),3);
  click('[data-act=mockClear]');assert.equal(run('db.mock.answers[0]'),null);
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'A',bubbles:true}));assert.equal(run('db.mock.answers[0]'),0);
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert.equal(run('db.mock.pos'),1);
  click('[data-act=mockMarked]');assert.equal(run('db.mock.pos'),0);click('[data-act=mockSkip]');assert.equal(run('db.mock.pos'),1);
  visit(base+'test');assert($('.mockResume'));run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');follow('.mockResume a');assert.equal(run('db.mock.answers[0]'),0);assert.equal(run('db.mock.pos'),1);
  visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');assert.equal(run('db.mock'),null);
  beginMock('75');assert.equal(run('db.mock.order.length'),75);
  let fail=run('db.mock.order[1]'),skip=run('db.mock.order[2]');
  for(let i=0;i<75;i++){
   if(i===2)continue;
   if(i>0)click('.testSheet [data-id="'+i+'"]');
   const answer=run('byId(db.mock.order[db.mock.pos]).correct');
   click('[data-act=mockAnswer][data-id="'+((answer+(i===1?1:0))%4)+'"]');
  }
  assert.equal($$('.testSheet .answered').length,74);
  click('[data-act=mockConfirm]');assert($('dialog').open);click('dialog [data-act=mockSkip]');assert.equal(run('db.mock.pos'),2);
  click('[data-act=mockConfirm]');click('[data-act=mockSubmit]');assert.equal(run('db.mock'),null);visit(base+'test/report/'+run('db.history[0].end'));
  assert.equal(run('mockHits(db.history[0])'),73);assert.equal($$('.testReview details').length,75);
  assert.equal(run('db.results["'+fail+'"].miss'),true);assert.equal(run('db.results["'+skip+'"]'),undefined);
  click('[data-set=resultTab][data-val=wrong]');assert.equal($$('.testReview details').length,1);
  click('[data-set=resultTab][data-val=empty]');assert.equal($$('.testReview details').length,1);
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('mockHits(db.history[0])'),73);
  beginMock('redo');assert.equal($$('.testSheet button').length,2);
  for(let i=0;i<2;i++){click('.testSheet [data-id="'+i+'"]');click('[data-act=mockAnswer][data-id="'+run('byId(db.mock.order[db.mock.pos]).correct')+'"]')}
  click('[data-act=mockConfirm]');click('[data-act=mockSubmit]');visit(base+'test');assert.equal(run('db.results["'+fail+'"].miss'),false);assert.equal($$('.testHistory a').length,2);
  visit(base+'question/'+fail+'/test');filledQuiz();
  visit(base+'test');const lastChapter=$('[data-select=mockRef] option:last-child').value;input('[data-select=mockRef]',lastChapter,'change');beginMock('chapter');assert.equal(run('byId(db.mock.order[0]).refId'),lastChapter);visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');
  assert.throws(()=>run('importRound({...db.history[0],flags:[-1]},track,true,v=>{if(!v)throw Error()})'));
  assert.throws(()=>run('importRound({...db.history[0],order:["__proto__"]},track,true,v=>{if(!v)throw Error()})'));
  visit(base+'write');click('[data-set=writeTab][data-val=sample]');assert($('.sampleReader'));click('[data-act=toggleNotes]');assert($('.withoutNotes'));click('[data-act=toggleNotes]');assert(!$('.withoutNotes'));click('[data-act=jumpText][data-id="1"]');assert.equal(d.activeElement.id,'sample-1');click('[data-act=exportModelPaper]');assert(run('downloaded.at(-1)[1].includes("本节批注")'));visit(base+'sample');follow('.sampleReader .footerRow a');assert($('#paper'));
  visit(base+'write');click('[data-act=projectFact]');input('[name="p0"]','测试项目');click('#personalProject button');assert.equal(run('db.fact[0]'),'测试项目');
  click('[data-set=writeTab][data-val=examples]');assert.equal($$('.formula').length,7);click('[data-act=projectView]');assert($('dialog .link'));click('[data-act=close]');
  click('[data-set=writeTab][data-val=topics]');follow('.formula a');click('[data-act=scaffold]');assert($('#paper').value.includes('测试项目'));click('[data-act=showChecks]');click('[data-check="2"]');click('[data-act=paperFinish]');assert(run('db.essays[params[0]].done.includes(2)'));click('[data-act=savePaper]');assert(run('downloaded.at(-1)[1].includes("- [x]")'));
  visit(base+'write');click('[data-set=writeTab][data-val=drafts]');assert($('.itemRow'));
  visit(base+'saved');assert($('.entry'));click('[data-set=savedTab][data-val=note]');input('[data-query=savedSearch]','测试');assert($('.entry'));assert(!$('.previewNote svg'));click('[data-act=exportNotes]');
  visit(base+'stats');assert.equal($$('.barChart button').length,28);click('.barChart button:last-child');assert($('dialog a'));click('[data-act=close]');
  click('[data-act=search]');input('#globalQuery','架构');assert($('dialog .searchRow'));click('[data-act=close]');click('[data-act=settings]');click('[data-act=exportBook]');assert(run('downloaded.at(-1)[1].length>5000'));
  click('[data-act=backup]');assert(run('JSON.parse(downloaded.at(-1)[1]).version===1'));run('local=validatedBackup(JSON.parse(downloaded.at(-1)[1]));db=null;render()');assert(run('Object.keys(db.exercises).length===trackCalc.length'));assert(run('db.fact[0]')==='测试项目');assert(run('db.goals.recall')===7);assert.equal(run('Object.keys(db.qa).length'),1);assert(run('Object.values(db.questions).some(v=>v.includes("讲解追问测试"))'));assert(run('db.planDays[3]===dateKey()'));
  visit(base+'test');beginMock('print');assert(run('savedPaperOrder(db.mock)'));assert($('.practice').textContent.includes('纸面题序'));visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');
  visit(base+'test');click('[data-act=mockStart][data-id="15"]');visit(base+'test/run');assert.equal(run('db.mock.order.length'),15);
  visit(base+'test');click('[data-act=workEntry]');visit(w.location.hash);assert.equal(w.location.hash,base+'workbook/entry');assert.equal($$('.bookFields input').length,15);
  input('[data-book="0"]','Ａb-Ｄc');assert.equal($('[data-book="0"]').value,'AB-DC');assert.equal(run('db.bookInput[0]'),'AB-DC');assert.equal($('#bookTotal').textContent,'已答 4 / 75');
  input('[data-book="1"]','ZZZ');assert.equal(run('db.bookInput[1]'),'');input('[data-book="1"]','ab');click('[data-act=checkPaperInput]');assert($('#bookInputHint').textContent.includes('未填足'));
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('db.bookInput[1]'),'AB');
  const full=run('booklets[track].paper.map(id=>"ABCD"[byId(id).correct]).join("")');
  input('[data-book="0"]',full);click('#replaceInput');assert.equal($('#bookTotal').textContent,'已答 75 / 75');
  click('[data-act=clearPaperInput]');click('#resetInputs');assert(!run('db.bookInput'));input('[data-book="0"]',full.slice(0,70)+'-'+full.slice(71,74)+('ABCD'[('ABCD'.indexOf(full[74])+1)%4]));
  click('[data-act=checkPaperInput]');click('#printSubmit');visit(w.location.hash);assert($('.pageTitle p').textContent.includes('纸质答题卡'));assert.equal(run('mockHits(mockOld())'),73);assert.equal(run('db.mock.order.length'),15);assert(run('db.results[booklets[track].paper[74]].miss'));
  visit(base+'workbook');click('[data-set=workTab][data-val=book]');assert($('.printHero [download]')===null);assert($('.pageTitle a[download]'));assert($$('.printContents a').length>=15);click('[data-set=workTab][data-val=math]');assert.equal($$('.printContents a').length,run('trackCalc.length'));follow('.printContents a');assert(run('numTask().id===booklets[track].math[0]'));
  visit(base+'cases');follow('.pageTitle a[href$="/timed"]');assert.equal($$('.timedGrid section').length,2);
  click('[data-act="downloadTimed"][data-id="a"]');assert(!run('downloaded.at(-1)[1].includes("核对与复盘")'));
  input('[data-select=timedDuration]','90','change');click('[data-act=startTimed][data-id="a"]');visit(w.location.hash);assert.equal(run('db.timed.minutes'),90);assert($('#timedClock'));assert.equal($$('[data-timed]').length,3);
  function jumpTimedTo(pos){click('.timedSwitch [data-id="'+pos+'"]');assert.equal(run('db.timed.pos'),pos)}
  function completeTimedQuestion(){for(let ix=0;ix<3;ix++)input('[data-timed="'+ix+'"]','完整的回答 <img src=x> '+ix)}
  completeTimedQuestion();jumpTimedTo(1);completeTimedQuestion();
  if(k!=='pm'){
   click('[data-act=handTimed]');assert($('dialog').textContent.includes('还需选择'));click('dialog [data-act=close]');
   click('[data-act=toggleTimed]');assert.equal(run('timedCount(db.timed)'),6);jumpTimedTo(4);click('[data-act=toggleTimed]');input('[data-timed="0"]','另存的草稿');
   jumpTimedTo(2);click('[data-act=toggleTimed]');assert(!run('db.timed.selected.includes(2)'));
   jumpTimedTo(4);click('[data-act=toggleTimed]');assert.equal(run('timedCount(db.timed)'),6);jumpTimedTo(2);click('[data-act=toggleTimed]');
  }else jumpTimedTo(2);
  input('[data-timed="0"]','最后一题第一问');
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('timedCount(db.timed)'),7);assert.equal($('[data-timed="0"]').value,'最后一题第一问');
  jumpTimedTo(0);assert($('[data-timed="0"]').value.includes('<img'));assert(!$('.timedReader img'));
  visit(base+'timed');assert($('.timedHome .mockResume'));follow('.timedHome .mockResume a');
  run('db.timed.elapsed=90*60000+12000;render()');assert($('#timedClock').textContent.includes('超时'));
  click('[data-act=handTimed]');assert($('dialog').textContent.includes('2-')===false||$('dialog').textContent.includes('3-2'));if(k!=='pm')assert($('dialog').textContent.includes('未选中'));click('[data-act=sendTimed]');visit(w.location.hash);
  assert.equal($$('.scoredSection').length,3);assert.equal($('#timedTotal').textContent.trim(),'0 / 75 分');assert(!$('.myScript img'));assert($('.myScript').textContent.includes('<img'));
  const sel=$$('[data-rubric]:not(:disabled)');assert(sel.length>12);for(const el of sel)el.click();ok();assert.equal(run('timedScore(timedResult(),0)'),25);
  const pts=run('timedTotal(timedResult())');assert(pts>50&&pts<75);assert.equal(parseInt($('#timedTotal').textContent),pts);
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('timedTotal(timedResult())'),pts);assert.equal($$('[data-rubric]:checked').length,sel.length);
  click('[data-act=finishRubric]');click('[data-act=commitRubric]');assert(!$('#content [data-rubric]:enabled'));assert(run('db.results[track+"ta2"].miss'));assert(!run('db.results[track+"ta1"].miss'));
  click('[data-act=downloadReport]');assert(run('downloaded.at(-1)[1].includes("核对与复盘")&&downloaded.at(-1)[1].includes("&lt;img")'));follow('#rubric-2 a');assert.equal($$('.part').length,3);assert.equal(run('qItem().timed'),true);click('[data-act=showSolution]');assert($('[data-score]'));
  visit(base+'timed');click('[data-act=startTimed][data-id="b"]');visit(w.location.hash);assert.equal(run('db.timed.key'),'b');visit(base+'timed');click('[data-act=abandonTimed]');click('[data-act=timedDraft]');click('[data-act=discardTimed]');assert(!run('db.timed'));assert(run('db.scripts[0].scored>0'));
  assert.throws(()=>run('validateTimed({...db.scripts[0],selected:[0,0,1]},track,true,v=>{if(!v)throw Error()})'));
  visit(base+'stats');assert($('.pageTitle a[href$="/timed"]'));
  visit(base+'cases');follow('.pageTitle a[href$="/maps"]');assert.equal($$('.group .lessonLine').length,k==='sa'?8:7);follow('.group .lessonLine');assert.equal($$('.exerciseMap [data-map-slot]').length,5);
  const answer=j=>run('currentMap().steps['+j+'].correct');
  const fillSlot=(j,c)=>{click('[data-act=mapStep][data-id="'+j+'"]');click('[data-act=mapOption][data-id="'+c+'"]')};
  $('[data-map-slot="2"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));assert.equal(run('state.mapActive.slot'),2);
  click('[data-act=mapOption][data-id="1"]');assert.equal(run('mapMarks(currentMap()).values[2]'),1);click('[data-act=mapClear]');assert.equal(run('mapMarks(currentMap()).values[2]'),null);
  $('[data-map-slot="3"]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));assert.equal(run('state.mapActive.slot'),3);
  fillSlot(0,(answer(0)+1)%3);input('textarea[data-store=notes]','我的图题笔记');click('[data-star]');assert($('[data-act=mapSubmit]').disabled);assert(!$('[data-act=mapDownload]'));
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('mapMarks(currentMap()).values[0]'),(answer(0)+1)%3);
  for(let i=1;i<5;i++)fillSlot(i,answer(i));click('[data-act=mapSubmit]');assert.equal($$('.exerciseMap .incorrect').length,1);assert.equal($$('.mapReport details').length,5);
  assert(run('db.results[currentMap().id].miss'));click('[data-act=mapDownload]');assert(run('downloaded.at(-1)[1].includes("4 / 5")'));
  visit(base+'mistakes');click('[data-set=mistakeTab][data-val=miss]');follow('a[href$="/maps/'+k+'map0"]');click('[data-act=mapRetry][data-id="wrong"]');assert.equal($$('.exerciseMap .chosen').length,4);
  fillSlot(0,answer(0));click('[data-act=mapSubmit]');assert(!run('db.results[currentMap().id].miss'));assert.equal($$('.exerciseMap .solved').length,5);
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal($$('.exerciseMap .solved').length,5);assert.equal($('textarea[data-store=notes]').value,'我的图题笔记');
  visit(base+'saved');click('[data-set=savedTab][data-val=star]');follow('a[href$="/maps/'+k+'map0"]');click('[data-act=mapRetry]');assert.equal($$('.exerciseMap .chosen').length,0);
  visit(base+'test');follow('.mockHome a[href$="/check"]');assert.equal($$('.unitJump').length,run('sectionList().length'));
  input('[data-query=sectionSearch]','不存在的词1234');assert(!$('.unitJump'));click('[data-act=checkClear]');
  click('[data-act=downloadChecks]');assert(run('downloaded.at(-1)[1].includes("核对与订正")'));
  follow('.unitJump');const judge=correct=>click('[data-act=judgeUnit][data-id="'+Number(correct===run('currentCheck().isTrue'))+'"]');
  assert(!$('.unitAnswer'));judge(false);assert($('.unitAnswer'));assert(run('sectionResult(currentCheck()).miss'));assert.equal(run('activity("unit")'),1);
  input('textarea[data-store=notes]','我的小节笔记');click('[data-star]');visit(base+'mistakes');follow('a[href$="/check/'+k+'sec1_1"]');assert(!$('.unitAnswer'));
  click('[data-act=seeUnit]');assert($('.unitAnswer'));click('[data-act=redoUnit]');judge(true);assert(!run('sectionResult(currentCheck()).miss'));assert.equal(run('sectionResult(currentCheck()).wrong'),1);
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('activity("unit")'),1);assert.equal($('textarea[data-store=notes]').value,'我的小节笔记');assert.equal(run('sectionResult(currentCheck()).attempts'),2);
  visit(base+'check');click('[data-set=checkFilter][data-val=hit]');assert.equal($$('.unitGrid .unitJump').length,1);visit(base+'courses');follow('a[href$="/check"]');
  visit(base+'notes/'+k+'1');follow('.outlineBox .unitInside');assert.equal(run('currentCheck().code'),'1.1');
  console.log('Passed interaction suite',k,'download actions',run('downloaded.length'),'storage (bytes)',run('packState(local).length'));
 }
 assert.throws(()=>run('validatedBackup({version:1,data:{}})'));
 console.log('PASS: no unexpected runtime errors');
}finally{w.close()}
