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
 m.load=function(){};
 const frames=new Map();let id=0,wtime=100;
 w.requestAnimationFrame=cb=>{frames.set(++id,cb);return id};
 w.cancelAnimationFrame=i=>frames.delete(i);
 Object.defineProperty(w.performance,'now',{configurable:true,value:()=>wtime});
 const tick=ms=>{wtime+=ms;const list=Array.from(frames.values());frames.clear();for(const f of list)f(wtime);ok()};
 const r=run('pmEnglishLab'),path='deep/terms',section=q=>go(path+(q?'/'+q:'')),att=k=>'[data-gx="'+k+'"]',act=k=>click(att(k));
 const data=()=>run('db'),p=r.no(10),q=p.qs[0],opt=(o,k=o.correct)=>click('[data-g-opt="'+o.j+'-'+k+'"]');
 const staged=o=>run('db.pmGRun["'+o.p.id+'"]');
 const time=(f,k)=>f.track.get(k).start/12,seek=t=>{input('#wvSeek',t);input('#wvSeek',t,'change')};
 css.parse(fs.readFileSync('dist/reading.css','utf8'));
 go('deep');follow('a[href$="deep/terms"]');assert($('#gxQuery'));assert.equal($$('.gxRow').length,26);
 input('#gxQuery','pDm');assert($$('.gxTerm').length>=2);assert(text('.gxTerm').includes('紧前关系'));assert($$('.gxTerm')[1].textContent.includes('产品数据'));
 act('clear');input('#gxQuery','only if');assert(text('#gxHits').includes('发布'));
 section('vocab');assert.equal($$('.gxTerm').length,372);input('#gxQuery','FF');assert(text('#gxHits').includes('自由浮动'));assert(text('#gxHits').includes('结束到结束'));
 input('#gxQuery','Precedence Diagramming Method');assert.equal($$('.gxTerm').length,1);act('export');assert(run('downloaded.at(-1)[1]').includes('紧前关系'));assert(!run('downloaded.at(-1)[1]').includes('高级项目管理'));
 act('clear');section('pairs');assert.equal($$('.gxTwin').length,16);assert(text('#gxPage').includes('产品数据管理'));follow('a[href$="terms/23/test"]');assert.equal($$('.gxAsk').length,3);
 section('10/test');assert.equal(text('#gxProse'),p.p.body);assert(!text('#gxPage').includes(q.answer));assert(!text('#gxPage').includes(p.p.zh));assert($(att('submit')).disabled);
 opt(q,(q.correct+1)%4);assert.equal(staged(p)[0],(q.correct+1)%4);section('10/test');assert.equal($$('[data-g-opt][aria-pressed=true]').length,1);
 opt(p.qs[1]);opt(p.qs[2]);assert(!$(att('submit')).disabled);act('submit');
 assert(!staged(p));assert(data().results[q.id].miss);assert(!data().results[p.qs[2].id].miss);assert.equal(w.location.hash,'#pm/major/deep/terms/10/key');
 section('10/key');assert(text('#gxPage').includes(p.p.zh));assert.equal(text('#gxProse mark'),q.q[3]);
 click('#gxAnswer2 [data-gx=highlight]');assert.equal(text('#gxProse mark'),p.qs[2].q[3]);
 section('miss');assert($('a[href$="/10/q1"]'));visit('#pm/mistakes');run("state.mistakeTab='miss';state.mistakeType='';render()");follow('a[href$="terms/10/q1"]');assert.equal($$('.gxAsk').length,1);
 opt(q);act('submit');assert.equal(data().results[q.id].miss,false);assert.equal(data().results[q.id].wrong,1);
 section('10/a1');assert.equal(text('#gxProse mark'),q.q[3]);assert.equal($$('.gxSolution').length,1);
 section('10');assert.equal($$('.gxDef').length,22);act('expand');assert($$('.gxDef').every(n=>n.open));act('expand');assert(!$$('.gxDef').some(n=>n.open));
 act('md');assert(run('downloaded.at(-1)[1]').includes(p.p.zh));section('10/sheet');assert(!text('.gxPaper').includes(q.answer));assert(!text('.gxPaper').includes(p.p.zh));act('only');assert($('#gxPaperWords').hidden);act('md');let sheet=run('downloaded.at(-1)[1]');assert(sheet.includes(q.prompt)&&!sheet.includes(q.answer)&&!sheet.includes(p.p.words[0][7]));
 section('10/mark');assert(text('#gxPaperWords').includes(p.p.words[0][7]));assert(text('.gxPaper').includes(q.answer));
 section('23/w5');assert(text('.gxTermHead').includes('PDM'));assert(text('.gxReveal').includes('紧前关系'));act('ok');act('ok');assert.equal(data().pmGCards['pmg-23-w5'].level,1);assert.equal(data().pmGCards['pmg-23-w5'].next,run('dateKey(1)'));
 section('7/deck');assert(!$('.gxReveal'));act('show');act('again');for(let i=1;i<6;i++){act('show');act('ok')}
 assert(text('#gxDeck').includes('本组完成'));act('batch');act('show');act('ok');assert(!$(att('batch')));assert.equal(data().pmGCards['pmg-7-w1'].level,1);
 section('10/vq1');assert($('#gxPlayer'));assert.equal($('#gxPlayer').dataset.key,'q1');assert($('[data-g-opt]'));
 const prev=data().results[q.id].attempts;
 opt(q);act('submitFilm');assert.equal($('#gxPlayer').dataset.key,'a1');assert.equal(data().results[q.id].attempts,prev+1);assert(text('#wvCard').includes(q.answer));
 section('23/vtalk');assert(!$('#wvTrack').hasAttribute('src'));assert($('#wvMute').disabled);assert(!$('#gxPlayer a[href$=".m4a"]'));assert(text('#wvSubList').includes('产品数据'));
 seek(time(r.no(23),'talk')+1.2);assert(text('#wvScreen').includes(r.no(23).p.subs[0][2]));click('#wvCC');assert(!text('#wvScreen').includes(r.no(23).p.subs[0][2]));click('#wvCC');
 section('10/vtalk');assert($('#wvTrack').src.endsWith('/reading/g10.m4a'));seek(time(p,'talk')+p.p.subs[1][0]+.7);assert(text('#wvScreen').includes(p.p.subs[1][2]));
 click('#wvScript');assert.equal(run('downloaded.at(-1)[1]'),r.player.trackSrt(p));
 section('10/vw1');assert(!text('#wvCard').includes(p.ws[0].w[7]));act('flipFilm');assert.equal($('#gxPlayer').dataset.key,'w1');assert(text('#wvCard').includes(p.ws[0].w[7]));act('ok');assert(data().pmGCards[p.ws[0].id].ok);
 section('10/vq2');seek(time(p,'a2')-.1);click('#wvPlay');tick(200);assert.equal($('#gxPlayer').dataset.hold,'true');assert(text('#wvPlay').includes('看答案'));click('#wvPlay');tick(125);assert.equal($('#gxPlayer').dataset.key,'a2');click('#wvPlay');
 input('#wvMode','explain','change');seek(time(p,'q1'));assert.equal($('#gxPlayer').dataset.key,'a1');input('#wvMode','practice','change');
 section('12/test');opt(r.no(12).qs[0]);assert.equal(frames.size,0);
 const back=run('validatedBackup(JSON.parse(packState(local))).data.pm');for(const k of ['pmGRun','pmGCards','pmGA','pmGAt'])assert.deepEqual(JSON.parse(JSON.stringify(back[k])),JSON.parse(JSON.stringify(data()[k])),k);
 assert.equal(back.results[q.id].attempts,data().results[q.id].attempts);assert(back.calendar[run('dateKey()')].quiz.includes(q.id));
 go('deep/10/p321');assert($('a[href*="/deep/terms/10/w"]'));go('deep/read/23/p734');assert($('a[href*="/deep/terms/23/w"]'));go('syllabus/26');assert($('a[href$="/deep/terms/vocab"]'));go('english');assert($('a[href$="/deep/terms"]'));
 go('print');assert($('a[download][href="print/major-reading.pdf"]'));go('schedule/30/23');follow('a[href$="terms/d30_23"]');assert.equal($$('.gxTerm').length,61);follow('a[href$="terms/b30_23"]');assert([12,13].includes($$('.gxTerm').length));act('show');assert($('.gxReveal'));follow('a[href$="terms/b30_24"]');assert($('#gxDeck'));follow('a[href$="schedule/30/24"]');
 section('d60_13');assert(text('#gxPage').includes('没有新增词卡'));follow('a[href$="terms/b60_13"]');assert([6,7].includes($$('.gxTerm').length));
 console.log('PASS 26 English courses, 372 searchable cards, grouped reading, highlights, wrong list, recall, silence/audio, subtitles, print, download, progress and backup');
}
}finally{run("cleanupView()");w.close()}
