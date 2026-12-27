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
  css.parse(fs.readFileSync('dist/studio.css','utf8'));
  css.parse(fs.readFileSync('dist/major.css','utf8'));
  go();assert($('.pmDirectory'));assert($('#pmMorePages').hidden);assert.equal($$('.pmPinned>a').length,5);
  click('#pmOpenList');assert(!$('#pmMorePages').hidden);assert.equal($$('.pmCol>a').length,19);
  assert.equal(new Set($$('.pmCol>a').map(x=>x.hash)).size,19);assert.equal($('.pmDirectory [aria-current=page]').hash,'#pm/major');assert.equal($$('.pmDirectory [aria-current=page]').length,1);
  $('.pmCol a').focus();$('.pmCol a').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert($('#pmMorePages').hidden);assert.equal(d.activeElement.id,'pmOpenList');
  click('#pmOpenList');follow('.pmCol a[href$="/print"]');assert($('#pmMorePages').hidden);assert.equal($('.pmPinned .active').hash,'#pm/major/print');
  click('#pmOpenList');follow('.pmCol a[href$="/studio"]');assert($('#pdRows'));
  const z=run("pmDesk"),c=z.byN.get(10),today=run('dateKey()'),database=run('db');
  assert.equal($$('.pdRow').length,20);input('#pdSearch','订单数据分域');assert.equal($$('.pdRow').length,2);input('#pdSearch','');assert.equal($$('.pdRow').length,20);
  follow('.pdNav a[href$="/papers"]');assert.equal($$('.pdRow').length,16);follow('.pdNav a[href$="/projects"]');assert.equal($$('.pdFact').length,7);
  follow('.pdSources a[href$="projects/3"]');assert.equal($$('.pdFact').length,1);assert.equal($$('.pdProjRows .row').length,4);
  follow('.pdProjRows a[href$="case/10"]');
  const mark=(i,p)=>click('.pdPicks input[name="'+c.quiz[i].id+'"][value="'+p+'"]'),submit=()=>click('#pdTest button[type=submit]');
  assert.equal($$('.pdJudge').length,4);assert(!$('div.pdReason'));submit();assert(text('#pdError').includes('A'));
  mark(0,'正');mark(1,'误');mark(2,'正');mark(3,'缺');
  input('#pdValue','1 + 1');submit();assert(text('#pdError').includes('数值'));assert.equal(z.summary().seen,0);
  input('#pdValue','−２');input('#pdNote','B组和 C 组必须先后领用设备。');input('.pdFold textarea','设备复核 <记录> & 金额');assert(text('#pdFill').includes('5 / 5'));
  go('studio');assert.equal(z.stats(c).has,true);go('studio/case/10');assert.equal($$('.pdPicks input:checked').length,4);assert.equal($('#pdValue').value,'−２');assert.equal($('.pdFold textarea').value,'设备复核 <记录> & 金额');
  submit();assert.equal($$('.pdReason').length,5);assert.equal($$('.pdBad').length,2);click('[data-act=pdReview]');assert(d.activeElement.querySelector('.pdBad'));assert.equal(z.summary().hit,3);assert.equal(z.stats(c).at,3);
  assert.equal($$('#pdTest input[type=radio]:disabled').length,12);click('.pdPicks [data-star="'+c.quiz[2].id+'"]');assert(database.stars[c.quiz[2].id]);
  assert(text('#pdGraded').includes('3 / 5'));click('button[data-act=pdGet]');assert(run('downloaded.at(-1)[1]').includes(c.a.sample));
  click('.pdMarks [data-mark="0"]');assert.equal(z.stats(c).marks,1);
  input('#pdNote','B 第七天交付，C 第九天完成。D 到第十天，E 到第十一天。F 到第十三天，须批准替班并复核签字。');assert.equal(z.stats(c).marks,0);
  for(let i=0;i<3;i++)click('.pdMarks [data-mark="'+i+'"]');assert.equal(z.stats(c).marks,3);assert.equal(z.summary().review,1);
  go('studio/report');assert(text('.pdReportTable').includes('错'));go('studio/list/wrong');assert.equal($$('.pdRow').length,1);
  visit('#pm/mistakes');assert($('a[href$="studio/case/10"]'));visit('#pm/saved');assert($('a[href$="studio/case/10"]'));
  go('studio/print/wrong');assert.equal($('#pdRange').value,'12');click('.pdPrintModes input[value=a]');click('.pdPrintModes input[value=paper]');click('.pdPrintModes input[value=task]');assert.equal($('#pdRange').value,'12, 32, 65-68, 110, 115');
  click('button[data-id=answers]');assert(run('downloaded.at(-1)[1]').includes(c.a.sample));click('button[data-id=questions]');assert(!run('downloaded.at(-1)[1]').includes(c.a.sample));
  click('button[data-id=articles]');assert(run('downloaded.at(-1)[1]').includes(c.p.sections[5][3][1]));
  click('[data-act=pdClear]');assert(!$('#pdRange'));assert.equal($('#pdSubset').value,'manual');input('#pdSubset','','change');assert.equal($('#pdRange').value,'5-115');click('.pdPrintList input');assert.equal($('#pdSubset').value,'manual');assert.equal($$('.pdPrintList input:checked').length,19);input('#pdSubset','','change');assert.equal($$('.pdPrintList input:checked').length,20);
  go('studio/case/10');click('button[data-act=pdAgain]');assert(!$('.pdReason'));assert.equal(z.stats(c).at,3);assert.equal($('#pdNote').value,database.drafts[c.short.id]);
  for(const [i,a]of c.a.q.entries())mark(i,a[0]);input('#pdValue','＋２．０');
  go('studio/case/10');assert(!$('.pdReason'));assert.equal(z.summary().hit,3);
  submit();assert.equal(z.summary().hit,5);assert.equal(z.stats(c).done,true);assert.equal(database.results[c.quiz[2].id].wrong,1);assert.equal(database.results[c.quiz[2].id].attempts,2);
  assert.equal($$('.pdReason.pdBad').length,0);
  go('studio/read/10');assert.equal($$('.pdPassage').length,6);assert.equal($$('.pdNet').length,1);assert($('.pdGantt'));assert.equal($$('#pdPart option').length,7);input('#pdPart','3','change');assert(w.location.hash.endsWith('/10/3'),w.location.hash);go('studio/read/10/3');assert.equal($('#pdPart').value,'3');click('[data-act=pdAsk]');assert($('.pdRubric details').open);input('#pdPart','0','change');assert(w.location.hash.endsWith('read/10'));go('studio/read/10');
  click('#pdHide');assert($('.pdArticle.pdNoNotes'));assert(database.pmDeskHide);
  follow('.pdPromptBar a[href$="read/10/1"]');assert(!$('#pdExample').open);
  const fragment='这里是本人练习内容 <保密>。',fragment2='第二段证据 & 时间 123。',existing='原有论文草稿。';
  input('#pdPara',fragment);input('.pdRead textarea[data-store=notes]','待确认签收。');click('#pdExample [data-star]');
  follow('.pdMove a[href$="/10/2"]');input('#pdPara',fragment2);assert.equal(z.stats(c).parts,2);go('studio');follow('.pdFocus a[href$="read/10/2"]');assert.equal($('#pdPara').value,fragment2);
  click('.pdPractice [data-act=pdCompile]');assert($('#dialog').open);assert(text('#dialog').includes(fragment));assert(!$('#dialog 保密'));click('.dialogHead button');
  visit('#pm/compose/pmessay10');assert($('.pdCompose'));input('#paper',existing);click('.pdCompose button[data-act=pdCompile]');assert(text('#dialog .pdNote').includes('追加'));
  click('#dialog [data-act=pdAppend]');assert.equal($('#paper').value,[existing,fragment,fragment2].join('\n\n'));assert(!$('#paper').value.includes(c.p.title));assert(!$('#dialog').open);
  click('.pdCompose button[data-act=pdCompile]');assert(!$('#dialog [data-act=pdAppend]'));assert(text('#dialog .pdNote').includes('已含'));click('#dialog button[data-act=pdGet]');assert(run('downloaded.at(-1)[1]').includes(fragment));click('.dialogHead button');
  go('studio/read/9');assert.equal($$('.pdTree li').length,22);assert($('.pdTree').textContent.includes('R13'));assert.equal($$('.pdTree li small').length,4);
  go('studio/read/10/1');assert.equal($('#pdPara').value,fragment);
  go('studio/report');click('[data-act=pdGet]');assert(run("downloaded.at(-1)[1]").includes(fragment2));
  const keep=run('validatedBackup(JSON.parse(packState(local))).data.pm');
  assert.equal(keep.pmDesk[10].marks.length,3);assert.equal(keep.pmDesk[10].last[4],'＋２．０');assert.equal(keep.pmDeskHide,true);assert.equal(keep.drafts[c.parts[1].id],fragment2);
  assert.equal(keep.results[c.quiz[2].id].wrong,1);assert(keep.stars[c.quiz[2].id]&&keep.stars[c.parts[0].id]);assert.equal(keep.notes[c.parts[0].id],'待确认签收。');assert.equal(keep.essays[c.b.id].text,[existing,fragment,fragment2].join('\n\n'));assert(keep.calendar[today].studio.includes(c.parts[1].id));
  const safe=run('validatedBackup({...local,data:{...local.data,pm:{...db,pmDeskLast:"outside",pmDesk:{27:{},10:{now:[1,2,3,4,null],last:["缺","正","误","缺","00x"],marks:[2,3,3,80,0,2]}}}}}).data.pm');
  assert.equal(safe.pmDeskLast,'');assert(!safe.pmDesk[27]);assert.equal(safe.pmDesk[10].marks.length,2);assert(!safe.pmDesk[10].last);
  go('studio/read/10');click('#pdHide');assert(!$('.pdArticle.pdNoNotes'));
  go('papers/10');assert($('.pdPromo a[href$="studio/read/10"]'));
  go('cases/10');assert($('.pdPromo a[href$="studio/case/10"]'));
  go('print');follow('.pmPrintBooks a[href$="studio/print"]');assert.equal($('#pdRange').value,'5-24');
  visit('#arch/write');assert(!$('.pdPromo'));visit('#sa/write');assert(!$('.pdPromo'));
  console.log('PASS studio interactions, 20 cases, 16 papers, marking, sync, print, personal writing, links and validated backups');
 }

}finally{run('cleanupView()');w.close()}
