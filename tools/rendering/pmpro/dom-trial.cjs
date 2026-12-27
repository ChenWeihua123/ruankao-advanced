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
css.parse(fs.readFileSync('dist/major.css','utf8'));
const base='#pm/major',go=(x='')=>visit(base+(x?'/'+x:''));
const text=s=>$(s).textContent;
const md=run('pmBookMarkdown()');
const n0=run('PM.units.length');assert.equal(n0,429);
const m=w.HTMLMediaElement.prototype;
Object.defineProperty(m,'paused',{get(){return this._paused??true},configurable:true});
m.play=function(){this._paused=false;this.onplay?.();return Promise.resolve()};
m.pause=function(){if(!this.paused){this._paused=true;this.onpause?.()}};
const loadMovie=(u)=>{const v=$('#pmVideo');v.onloadedmetadata?.();if(u!=null)assert(Math.abs(v.currentTime-u)<.02,v.currentTime+' != '+u);v.onseeked?.();return v};
try{
w.requestAnimationFrame=c=>1;w.cancelAnimationFrame=()=>{}; {
  css.parse(fs.readFileSync('dist/evidence.css','utf8'));
  const ev=run('pmEvidence'),db=run('db'),old=JSON.stringify(db.mastery);
  go();follow('.pmNav a[href$="/evidence"]');
  assert.equal($$('.evRow').length,88);assert.equal($$('#evCatalog .cxLibRow').length,18);
  input('[data-select=evArea]','goal','change');assert.equal($$('.evRow').length,39);
  input('[data-query=evQuery]','G39');assert.equal($$('.evRow').length,1);
  click('[data-act=evReset]');input('[data-query=evQuery]','一个人两条路');assert.equal($$('.evRow').length,1);
  follow('.evRow');
  const a=ev.get('P18'),b=ev.get('G10'),url='#pm/'+ev.path(a),key=a.id;
  assert.equal(w.location.hash,url);assert.equal(text('.evPrompt'),a.prompt);
  assert(!text('#evAnswer'));assert($('#evAnswer').hidden);assert.equal($$('.evBlank').length,0);
  const memo='独占 & <x-test> 、先做哪组？',body='工期 9 天 <test-me>&';
  input('#evDraft',body);input('#evExercise [data-store=notes]',memo);click('#evExercise [data-star]');
  assert.equal(db.drafts[key],body);assert.equal(db.notes[key],memo);assert(db.stars[key]);
  click('#evTip');assert(!$('#evHint').hidden&&$('#evAnswer').hidden);assert.equal($$('.evBlank').length,3);
  input('[data-ev-blank="0"]',a.keys[0]);input('[data-ev-blank="2"]',a.keys[2]);click('#evWord');
  assert.equal($$('.evBlank input[aria-invalid=true]').length,1);
  input('[data-ev-blank="1"]',a.keys[1]);click('#evWord');assert(text('#evDiag').includes('都匹配'));
  assert(!db.results[key]);click('#evCheck');assert($('#evHint').hidden&&!$('#evAnswer').hidden);
  assert(text('#evAnswer').includes(a.error));assert.equal($$('.evChecks strong').length,3);
  assert.equal($$('.evRead').length,3);assert.equal($$('.evRead li').length,a.course.flatMap(u=>u.items).length);
  assert($('a[href$="major-evidence.pdf#page=71"]'));assert($('a[href$="major-evidence.pdf#page=13"]'));
  click('[data-ev-point="0"]');click('[data-ev-point="2"]');assert(text('#evCount').includes('2 / 3'));
  click('#evCheck');click('#evSave');assert(!db.results[key]);
  click('#evCheck');click('#evSave');assert(db.results[key].miss);assert.equal(db.results[key].attempts,1);assert.equal(ev.mark(a),5);
  assert.equal(db.reviews[key].next,run('dateKey(1)'));assert.equal(db.reviews[key].typed,body);assert(!db.drafts[key]);
  assert(text('#evSaved').includes('分析与行动'));assert.equal($('#evDraft').readOnly,true);click('#evSave');assert.equal(db.results[key].attempts,1);
  go('evidence/report');assert(text('.cxResume h2').includes('已写到 2 项，遗漏 1 项'));
  follow('a[href$="paper/weak01"]');assert.equal($$('.cxPaperBox').length,1);assert(!text('#evPaper').includes(a.error));
  click('#evMD');assert(!run('downloaded.at(-1)[1]').includes(a.error));follow('a[href$="/weak01/mix"]');assert.equal($$('.cxPaperBox').length,2);
  click('#evMD');let md=run('downloaded.at(-1)[1]');assert(md.includes(a.error)&&md.includes(a.more[0])&&md.includes(ev.play(a,'step1')));assert(!md.includes(memo));
  input('#evScope','s3','change');run('render()');assert.equal($$('.cxPaperBox').length,12);assert(text('#evPaper').includes(a.more[2]));
  go('evidence/paper/star');assert.equal($$('.cxPaperBox').length,1);
  visit('#pm/saved');assert($('a[href="'+url+'"]'));visit('#pm/mistakes');follow('a[href$="/P18/miss"]');
  assert(!$('#evDraft').value);assert.equal($('#evExercise [data-store=notes]').value,memo);
  assert.equal(text('.evPrev p'),body);assert(!$('#evExercise x-test')&&!$('#evExercise test-me'));
  input('#evDraft','先绘制网络图，资源平衡后确认 9 天的进度计划。');click('#evCheck');click('#evAll');click('#evSave');
  assert(!db.results[key].miss);assert.equal(ev.mark(a),7);assert.equal(db.reviews[key].next,run('dateKey(3)'));
  assert(text('#evQueue').includes('已完成'));click('#evAgain');click('#evCheck');click('#evAll');click('#evSave');
  assert.equal(db.reviews[key].next,run('dateKey(3)'));assert.equal(db.results[key].wrong,1);
  follow('.evSwap a[href$="G10"]');assert.equal(text('.evPrompt'),b.prompt);click('#evCheck');assert.equal($$('.evRead li').length,0);assert(text('#evAnswer').includes(b.focus));
  click('#evSave');assert.equal(ev.mark(b),0);assert(db.results[b.id].miss);
  db.reviews[key].day=run('dateKey(-3)');db.reviews[key].next=run('dateKey()');
  go('evidence');follow('a[href$="/P18/due"]');click('#evCheck');click('#evAll');click('#evSave');
  assert.equal(db.reviews[key].next,run('dateKey(7)'));assert.equal(db.results[key].attempts,4);
  go('evidence/film/P18');let v=$('#cxVideo');v.onloadedmetadata();assert(!v.paused);assert.equal(v.currentTime,a.start);assert(!$('#cxNow h3'));assert($('[data-cx-pause]').checked);
  v.currentTime=a.reveal-.2;v.ontimeupdate();assert(v.paused&&v.currentTime<a.reveal);
  click('[data-cx-step=reveal]');assert(text('#cxNow').includes(a.focus));assert(!v.paused);
  for(let j=1;j<=3;j++){click('[data-cx-step=step'+j+']');assert.equal($$('#cxNow .evpoints p').length,j);assert(Math.abs(v.currentTime-a.steps[j-1])<.02)}
  click('[data-cx-step=review]');assert.equal($('#cxNow .evTrap').textContent,'易错点'+a.error);
  click('[data-cx-step=prev]');assert.equal(v.currentTime,ev.get('P17').start);
  click('[data-cx-step=next]');assert.equal(v.currentTime,a.start);
  click('.cxRead:nth-of-type(5) .wkTranscript button');assert.equal(v.currentTime,a.subs[0][0]);click('[data-cx-pause]');assert(!db.pmDPause);
  click('[data-cx-step=step3]');v.pause();const pos=v.currentTime;assert.equal(db.pmDAt[3],pos);
  go('evidence/film/3');assert(v.paused&&!v.ontimeupdate);v=$('#cxVideo');v.onloadedmetadata();assert.equal(v.currentTime,pos);
  const saved=run('validatedBackup(JSON.parse(packState(local))).data.pm');
  assert.equal(saved.pmDLast,key);assert.equal(saved.pmDWatch,3);assert.equal(saved.pmDAt[3],pos);assert(!saved.pmDPause);assert.equal(saved.pmDMarks[b.id],0);assert.equal(saved.pmDMarks[key],7);
  assert.equal(saved.results[key].wrong,1);assert.equal(saved.notes[key],memo);assert(saved.stars[key]);assert.equal(saved.reviews[key].next,db.reviews[key].next);
  assert.equal(saved.calendar[run('dateKey()')].evidence.length,2);
  const safe=run('validatedBackup({...local,data:{...local.data,pm:{...db,pmDLast:"invalid",pmDWatch:9999,pmDAt:{1:55,4:9900,5:NaN},pmDMarks:{"invalid":1,"pmd-G03":8,"pmd-P18":-1}}}}).data.pm');
  assert(!safe.pmDLast&&!safe.pmDWatch);assert.equal(Object.keys(safe.pmDMarks).length,0);assert.deepEqual(Object.keys(safe.pmDAt),['1']);
  go('evidence/film/G39/step2');v=$('#cxVideo');v.onloadedmetadata();assert($('[data-cx-step=next]').disabled);assert.equal(v.currentTime,ev.get('G39').steps[1]);assert.equal($$('#cxNow .evpoints p').length,2);
  v.currentTime=ev.film(18).seconds;v.onended();assert.equal(db.pmDAt[18],0);assert(!db.results[ev.get('G39').id]);
  go('chapter/18');follow('a[href$="/evidence/goals"]');assert.equal($$('.evRow').length,39);
  go('chapter/10');follow('a[href$="/evidence/set/3"]');assert.equal($$('.evRow').length,6);
  input('#evTopic','8','change');run('render()');assert.equal($$('.evRow').length,7);
  go('syllabus/10/10-7');follow('a[href$="/evidence/P18"]');assert.equal(text('.evPrompt'),a.prompt);
  go('read/10-7-2');follow('a[href$="/evidence/P18"]');click('#evCheck');
  follow('.evRead a[href$="/read/10-7-1"]');go('page/299');assert($('a.evRow[href$="/P18"]'));
  go('print');assert($('a[download][href="print/major-evidence.pdf"]'));follow('.pmPrintBooks a[href$="/evidence/paper"]');assert.equal($$('.cxPaperBox').length,88);
  assert.equal(JSON.stringify(db.mastery),old);
  console.log('PASS narrative, grade and missed-point drills, near and spaced recheck, calendar, wrong answers, saved state, notes, 2-way video jumps and 6 cues per question, no premature reveal or auto-grade, print by omitted point and diagnosis.');
 }
}finally{run('cleanupView()');w.close()}
