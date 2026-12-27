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
 {
  css.parse(fs.readFileSync('dist/margin.css','utf8'));
  const mg=run('pmMargin'),db=run('db'),old=JSON.stringify(db.mastery);
  go();follow('.pmNav a[href$="/pages"]');assert.equal($$('.mgBox').length,24);assert.equal($$('.mgRow').length,788);
  assert.equal(text('.mgMatch span[role=status]'),'共 788 题　·　730 页');
  input('[data-query=mgSearch]','PDF 347');assert.equal($$('.mgRow').length,mg.byPage.get(332).length);assert.equal(text('.mgPage'),'332');
  input('[data-query=mgSearch]','第302页–第309页');assert.equal(new Set($$('.mgPage').map(x=>x.textContent)).size,8);
  input('[data-query=mgSearch]','第７１８页');assert.equal($$('.mgRow').length,4);
  click('[data-act=mgExport]');assert.equal((run('downloaded.at(-1)[1]').match(/### \[/g)||[]).length,4);
  follow('.mgBox .mgRow');assert.equal($('.mgSlots [aria-current=page]').tagName,'A');
  follow('.mgSlots .mgSlot:last-child');const q=mg.find(718,4);
  assert.equal(w.location.hash,'#pm/'+mg.path(q));assert.equal(text('#mgPrompt'),q.prompt);assert($('#mgResult').hidden);
  assert(!$('#mgSolution').textContent.includes(q.clean));assert(!$('#mgCloze mark'));
  click('#mgHelp');assert(!$('#mgCloze').hidden);assert.equal($$('.mgBlank').length,q.keys.length);
  click('.mgBlank');assert.equal(text('.mgBlank'),q.keys[0]);click('.mgBlank');assert.equal($('.mgBlank').getAttribute('aria-expanded'),'false');
  click('.mgBlank');click('#mgCheck');assert($('#mgCloze').hidden);assert.equal($$('#mgSolution mark').length,q.keys.length);assert(text('#mgSolution').includes(q.reason));
  click('#mgHelp');assert($('#mgResult').hidden);assert.equal($('.mgBlank').getAttribute('aria-expanded'),'false');
  click('#mgCheck');input('#mgDraft',q.clean+' <script>bad()</script>');assert.equal($$('.mgCompare .hit').length,q.keys.length);
  assert(!$('#mgStudy script'));assert.equal(db.drafts[q.id],q.clean+' <script>bad()</script>');
  input('.mgNotes [data-store=notes]','难点 "+<x> 书面条件＆范围');click('.mgStudy .star');assert(db.stars[q.id]);
  click('.mgGrade [data-act=mgScore]');assert(db.results[q.id].miss);assert.equal(db.reviews[q.id].next,run('dateKey(1)'));assert($('#mgDraft').readOnly);assert(!db.drafts[q.id]);assert.equal(db.reviews[q.id].level,0);
  assert.equal(db.calendar[run('dateKey()')].page.filter(t=>t===q.id).length,1);
  visit('#pm/mistakes');follow('a[href$="/page/718/4/miss"]');assert.equal($('#mgDraft').value,'');assert(text('.mgPrior').includes(q.clean));assert(!$('.mgPrior script'));assert($('.mgNotes').open);
  assert.equal($('.mgNotes textarea').value,db.notes[q.id]);assert(!$('#mgStudy x'));
  input('#mgDraft',q.keys[0]);click('#mgCheck');click('.mgGrade [data-pass]');assert(!db.results[q.id].miss);assert.equal(db.reviews[q.id].next,run('dateKey(3)'));assert.equal(db.reviews[q.id].level,1);
  click('[data-act=mgRedo]');click('#mgCheck');click('.mgGrade [data-pass]');assert.equal(db.reviews[q.id].level,1);
  go('pages');click('[data-act=mgClear]');input('[data-select=mgMode]','star','change');assert.equal($$('.mgRow').length,1);
  input('[data-select=mgMode]','note','change');assert.equal($$('.mgRow').length,1);input('[data-query=mgSearch]','书面条件');assert.equal($$('.mgRow').length,1);click('[data-act=mgClear]');
  input('[data-select=mgArea]','domain','change');assert.equal($$('.mgRow').length,mg.groups[17].list.length);click('[data-act=mgClear]');
  go('pages/10');click('[data-act=mgMake]');assert.equal((run('downloaded.at(-1)[1]').match(/### \[/g)||[]).length,mg.groups[9].list.length*2);
  const a=mg.groups[9].list[0];follow('.mgContinue .btn.primary');assert.equal(text('.mgPrompt'),a.prompt);follow('.mgJump a[href*="/g"]');
  const vid=loadMovie();assert(vid.paused&&vid.hidden);assert.equal(text('#pmSlideContent .mgBlackboard p'),a.prompt);
  assert.equal($('#pmAutoCard').getAttribute('aria-pressed'),'false');input('#pmCardDraft','课堂新答案 <img> ');click('#pmNextCard');
  assert.equal(text('.mgBlackboard p'),a.clean);assert.equal(text('.pmCardOwn p'),'课堂新答案 <img> ');assert(!$('.pmCardOwn img'));
  click('.mgBlackboard [data-act=mgScore]');assert(db.results[a.id].miss);assert.equal(db.reviews[a.id].typed,'课堂新答案 <img> ');assert(!db.drafts[a.id]);
  click('#pmPrevCard');assert.equal($('#pmCardDraft').value,'课堂新答案 <img> ');click('#pmNextCard');assert($('.mgMarkDone'));
  click('#pmPrevCard');input('#pmCardDraft','修订');click('#pmNextCard');click('.mgBlackboard [data-pass]');assert(!db.results[a.id].miss);assert.equal(db.reviews[a.id].typed,'修订');
  follow('.mgBlackboard a[href*="/page/"]');assert.equal(text('.mgPrompt'),a.prompt);assert.equal($('#mgDraft').value,'');assert(text('.mgPrior').includes('修订'));
  const saved=run('validatedBackup(JSON.parse(packState(local))).data.pm');
  assert(saved.stars[q.id]&&saved.notes[q.id]);assert.equal(saved.pmGLast,a.id);assert.equal(saved.reviews[a.id].typed,'修订');
  assert.equal(saved.calendar[run('dateKey()')].page.length,2);assert.equal(saved.results[q.id].wrong,1);
  assert(!run("validatedBackup({...local,data:{...local.data,pm:{...db,pmGLast:'invalid-id'}}}).data.pm.pmGLast"));
  assert.equal(JSON.stringify(db.mastery),old);
  db.reviews[a.id].day=run('dateKey(-3)');db.reviews[a.id].next=run('dateKey()');
  go('pages/10');follow('.mgContinue a[href$="/t10"]');assert.equal(text('.mgPrompt'),a.prompt);click('#mgCheck');click('.mgGrade [data-pass]');assert.equal(db.reviews[a.id].next,run('dateKey(7)'));assert(!$('#mgNav [data-mg-next]'));
  go('syllabus/10/10-7');follow('details[open] .mgScope');assert(text('#mgNav').includes('大纲 10.7'));follow('.mgResume');assert($('#pmScope-10-7-leaf').open)
  go('schedule/60/5');follow('a[href$="/d60_5"][href*="/page/"]');assert(text('#mgNav').includes('60 天计划'));follow('.mgResume');assert.equal(w.location.hash,'#pm/major/schedule/60/5');
  go('page/730');assert(!$('#mgNav [data-mg-next]'));click('.mgReadPDF');assert.equal(d.activeElement.id,'pmResource');
  go('read/26-2');assert(!$('.mgLesson'));go('watch/25');assert(!$('.mgBlackboard'));
  console.log('PASS 788 page prompts, 2028 cloze keywords, search by chapter, range and PDF, four items on one page, linked syllabus and tasks, board, private notes, correction, self-grading and spaced review')
 }
}finally{run('cleanupView()');w.close()}
