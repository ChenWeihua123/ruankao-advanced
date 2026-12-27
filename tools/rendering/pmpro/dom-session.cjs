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
 const z=run('pmSession');
 go('schedule/30/1');follow('a[href$="full/lane/d30_1"]');assert($('a.txLine'));
 follow('a.txLine');assert($('#txSingle'));const item=run('pmSession.lookup.get(params[3])');
 click('[data-choice="'+item.answer+'"]');click('[data-tx=submitOne]');
 assert($('.txReason'));assert(run("db.results[params[3]].miss===false"));
 follow('a[href*="/full/lane/d30_1/"]');assert.equal(w.location.hash,'#pm/major/full/lane/d30_1/'+z.queue('d30_1').list[1].id);
 follow('a[href$="/schedule/30/1"]');assert($('.pmDayMain'));
 go('syllabus/11/11-6');follow('a[href$="/full/lane/s11-6"]');assert.equal($$('a.txLine').length,5);
 follow('a.txLine');assert($('#txSingle'));follow('a[href$="syllabus/11/11-6"]');
 go('full/chapter/15');follow('a[href$="full/lane/c15"]');follow('a.txLine');assert($('#txSingle'));
 run('db.pmChecks={};db.results={};db.calendar={};db.recent=[];save()');
 console.log('PASS question links from syllabus, 30-day course and chapters');
}
{
 css.parse(fs.readFileSync('dist/session.css','utf8'));
 const z=run('pmSession'),p=run('pmFullSheets[0]'),n=run('Date.now()'),tx=()=>run('db.pmTests[1]'),me=()=>run('db'),button=(t,sel='')=>click(sel+'[data-tx="'+t+'"]');
 const node=(s)=>{assert($(s),s);return $(s)};
 const step=(s)=>{assert.equal(z.stage(tx()),s);ok()};
 const prep='full/paper/1',snap='full/report/1',single='full/item/1/',first='full/run/1/';
 const fire=(k,t=d)=>{t.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));ok()};
 go();assert(node('.pmDirectory a[href="#pm/major/full"]'));follow('a[href="#pm/major/full"]');assert.equal($$('.txPaper').length,6);
 follow('.txPaper a[href$="/paper/1"]');assert.equal($$('.txParts .txLine').length,79);
 button('saveBlank');assert(run("downloaded.at(-1)[1].includes('答题卡')"));button('saveKey');assert(run("downloaded.at(-1)[1].includes('答案速查')"));
 follow('a[href$="/print/1/keys"]');assert($('#txPrint'));assert.equal($$('.txPrintedQ').length,157);
 let didPrint=0;w.print=()=>didPrint++;button('print');assert.equal(didPrint,1);
 go(prep);button('practice');assert($('#dialog').open);button('yesPractice','#dialog ');step(0);
 assert.equal($$('.txDot').length,75);assert.equal($$('[data-choice]').length,4);
 fire('a');assert.equal(tx().ans[0],0);fire('D');assert.equal(tx().ans[0],3);button('clear');assert.equal(tx().ans[0],undefined);
 click('[data-choice="'+(p.q[0][3]+1)%4+'"]');button('flag');assert(tx().flag[0]);assert($('.txDot.chosen.marked.done'));
 fire('ArrowRight');assert.equal(tx().pos,1);click('[data-choice="'+p.q[1][3]+'"]');assert(text('#txCount').includes('2 / 75'));
 fire('ArrowLeft');assert.equal(tx().pos,0);go(first+'2');assert.equal($$('[aria-pressed=true][data-choice]').length,1);
 button('saveWork');assert(!run("downloaded.at(-1)[1].includes(pmFullSheets[0].q[0][4])"));
 go(single+'1');assert(!$('.txChoice'));follow('.txSingle a[href*="full/run"]');assert.equal(tx().pos,1);
 button('check');assert.equal($$('#dialog .txPick').length,2);click('#dialog [data-act=close]');step(0);
 button('check');button('finish','#dialog ');step(1);assert($('#txCase75'));
 assert.equal(z.scores(1,tx())[0],1);assert(me().results[p.items[0].id].miss);assert(!me().results[p.items[1].id].miss);assert(!me().results[p.items[2].id]);
 input('[data-tf="b00"]','<input value="bad">我的答案');assert(text('#txCase75').includes('1 / 3'));
 go(first+'77');assert.equal($$('.txNum').length,7);
 input('[data-tf="b100"]','17xx');assert.equal(node('[data-tf="b100"]').getAttribute('aria-invalid'),'true');
 input('[data-tf="b100"]','１７天');assert.equal(node('[data-tf="b100"]').getAttribute('aria-invalid'),'false');
 input('[data-tf="calc760"]','说明文本&验证');input('[data-tf="b110"]','7');
 input('[data-tf="b12"]','F 需要等到 E 完成。');assert(text('#txCase76').includes('3 / 8'));
 go(first+'76');assert(node('[data-tf="b00"]').value.includes('<input'));go(first+'77');assert.equal(node('[data-tf="calc760"]').value,'说明文本&验证');
 button('check');button('finish','#dialog ');step(2);assert.equal($$('.txCalc').length,7);assert($('#txReport'));
 assert(!$('.txResponse input'));assert($('.txResponse').textContent.includes('<input'));assert.equal($$('[data-check]:not([disabled])').length,7);assert.equal(text('#txScored'),'3 / 75');
 click('[data-check="b00-1"]');assert.equal(text('#txScored'),'5 / 75');assert(text('#txRatio75').includes('2 / 25'));
 go(snap+'/cases');assert(node('[data-check="b00-1"]').checked);button('grade');button('yesGrade','#dialog ');step(2);
 assert(tx().cLock);assert.equal(z.scores(1,tx())[1],5);assert.equal($$('[data-check]:not([disabled])').length,0);
 assert(!me().results[p.items[77].id]);follow('.txNav a[href$="/paper/1"]');button('beginEssay');button('yesEssay','#dialog ');step(3);
 input('[data-tf="essay"]','论文正文\n地铁计费');input('[data-tf="outline"]','\n# 试验提纲\n');
 fire('D',node('[data-tf="essay"]'));assert(text('[data-length=essay]').startsWith('8 / '));
 go(first+'1');assert.equal(tx().pos,78);assert.equal($('#content [data-tf="essay"]').value,'论文正文\n地铁计费');
 button('check');button('finish','#dialog ');step(4);assert.equal($$('[data-check]').length,15);
 click('[data-check="essay-2"]');click('[data-check="essay-4"]');assert.equal(text('#txScored'),'10 / 75');button('grade');button('yesGrade','#dialog ');assert.equal(z.scores(1,tx()).join(','),'1,5,10');
 button('saveWork');assert(run("downloaded.at(-1)[1].includes('论文正文')"));follow('a[href$="/print/1/mine"]');assert(text('.txPrint').includes('论文正文'));
 assert.equal($$('.txResponse input').length,0);
 go(snap+'/marks');assert.equal($$('.txExplain').length,1);
 go(snap+'/wrong');assert.equal($$('.txExplain').length,74);assert($('.txLearn a[href*="/reel/play/series"]'));
 go(snap+'/all');assert.equal($$('.txExplain').length,75);assert($('a[href*="full/item/1/1"]'));
 visit('#pm/mistakes');assert($('a[href$="full/item/1/1"]'));follow('a[href$="full/item/1/1"]');
 assert(!$('.txReason'));button('submitOne');assert(!$('.txReason'));click('[data-choice="'+p.q[0][3]+'"]');button('submitOne');assert($('.txReason'));assert(!me().results[p.items[0].id].miss);assert.equal(z.scores(1,tx())[0],1);
 click('.txSingle .star');input('.txSingle .noteEdit textarea','错题复习');assert.equal(me().notes[p.items[0].id],'错题复习');
 const author=p.items[0],code=author.codes[0];
 assert.equal($('a[href*="/reel/play/series"]').hash,'#pm/'+z.lessonVideo(code));
 follow('.txLearn a[href*="/read/"]');assert($('a[href*="full/item/1/"]'));
 go(single+'77');input('[data-tf="b100"]','0x11');button('submitOne');assert(!$('.txCalc'));input('[data-tf="b100"]','17');button('submitOne');button('yesOne','#dialog ');
 assert.equal(text('#txScored'),'3 / 25');button('grade');button('yesGrade','#dialog ');assert(z.lookup.get('pmtx1_77').c);button('saveOne');assert(run("downloaded.at(-1)[1].includes('E 的最早')"));
 go(single+'79');input('[data-tf="essay"]','仅单题自评');button('submitOne');click('[data-check="essay-1"]');button('grade');button('yesGrade','#dialog ');assert.equal(text('#txScored'),'5 / 75');
 const restored=run('validatedBackup(JSON.parse(packState(local))).data.pm');
 assert.equal(restored.pmChecks[p.items[78].id].text.essay,'仅单题自评');assert(restored.pmChecks[p.items[78].id].eLock);
 assert(restored.pmChecks[p.items[76].id].cLock);assert(restored.pmChecks[p.items[0].id].qEnd);
 assert.equal(restored.pmTests[1].text.essay,'论文正文\n地铁计费');assert.equal(restored.pmTests[1].text.outline,'\n# 试验提纲\n');
 assert.equal(restored.notes[p.items[0].id],'错题复习');assert(restored.stars[p.items[0].id]);
 go('full/redo');assert($('.txLine'));go('full/progress');assert.equal($$('a.txColumns').length,26);
 go(prep);button('strict');button('yesStrict','#dialog ');step(0);assert.equal(me().pmTrials.length,1);
 button('check');assert(!$('#dialog [data-tx=finish]'));click('#dialog [data-act=close]');assert($('#txClock'));
 go('full/print/1/keys');assert(!$('#txPrint'));go(single+'1');assert(!$('.txReason'));go(first+'11');
 tx().start=n-121*60000;button('check');button('finish','#dialog ');step(1);
 go(snap+'/all');assert(!$('#txReport'));go(first+'76');button('check');assert(!$('#dialog [data-tx=finish]'));click('#dialog [data-act=close]');
 tx().start=n-241*60000;tx().qEnd=tx().start+121*60000;
 d.dispatchEvent(new w.Event('visibilitychange'));ok();step(2);assert($('#txReport'));
 go(prep);button('beginEssay');button('yesEssay','#dialog ');step(3);button('check');assert(!$('#dialog [data-tx=finish]'));click('#dialog [data-act=close]');
 input('[data-tf="essay"]','最后存稿');tx().eStart=n-121*60000;d.dispatchEvent(new w.Event('visibilitychange'));step(4);assert.equal(tx().text.essay,'最后存稿');
 go('full/paper/2');button('strict');button('yesStrict','#dialog ');fire('A');button('release');button('yesRelease','#dialog ');
 assert(!me().pmTests[2].strict);assert(me().pmTests[2].convert);assert.equal(me().pmTests[2].ans[0],0);
 go('full/paper/3');button('strict');button('yesStrict','#dialog ');fire('b');
 me().pmTests[3].start=n-151*60000;go('full/run/3/1');assert.equal(z.stage(me().pmTests[3]),1);assert.equal(me().pmTests[3].pos,75);
 visit('#pm/test');assert($('.txPromo'));visit('#pm/timed');assert($('.txPromo'));visit('#pm/write');assert($('.txPromo'));
 for(const f of ['#arch/test','#sa/timed','#arch/write']){visit(f);assert(!$('.txPromo'));fire('A')}
 go('full');assert.equal($$('.txPaper').length,6);
 console.log('PASS six-paper nav, clock, lock, keyboard, reports, scores, retakes, standalone, wrong entries, backup, print, export')
}
}finally{run('cleanupView()');w.close()}
