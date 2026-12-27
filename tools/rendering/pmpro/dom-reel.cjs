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
  css.parse(fs.readFileSync('dist/reel.css','utf8'));
  run("setTrack('pm');delete state.rvSearch;db.pmReels={};db.pmReelLast='';db.pmReelVoices=false;db.pmReelMode='captions';db.pmReelPace=1;");
  const calls=new Map();let serial=0;
  w.requestAnimationFrame=cb=>{calls.set(++serial,cb);return serial};w.cancelAnimationFrame=i=>calls.delete(i);m.load=function(){};w.confirm=()=>false;
  go();follow('.pmAbout a[href$="syllabus"]');
  go('reel');assert.equal($$('.rvResult').length,18);
  assert(text('#rvCount').includes('347 节视频'));
  click('[data-rv-page="1"]');assert.equal($('#rvNum').value,'2');input('#rvNum','1','change');
  input('#rvSearch','PDF 347');const page=$$('.rvMainLink').map(n=>n.hash);assert(page.length>3);
  input('#rvSearch','教材 332 页');assert.deepEqual($$('.rvMainLink').map(n=>n.hash),page);
  input('#rvSearch','(*]\\<img src=x onerror=fail>');assert(!$('#rvResults img'));assert.equal($$('.rvResult').length,0);
  click('#rvReset');input('#rvSearch','工期');click('#rvOnly');assert($$('.rvResult').length>0);assert($('.rvQuote mark'));click('#rvExport');assert(run('downloaded.at(-1)[1].includes("工期")'));
  const hint=$('.rvResult .rvMainLink').hash;follow('.rvResult .rvMainLink');assert.equal(w.location.hash,hint);assert($('#rvLines'));go('reel');assert.equal($('#rvSearch').value,'工期');assert($('#rvOnly').checked);
  click('#rvReset');input('#rvChapter','10','change');input('#rvCourse','series','change');assert($$('.rvResult').length>4);assert($$('.rvMainLink').every(x=>x.hash.includes('series_10-')));
  click('#rvReset');input('#rvStatus','saved','change');assert(!$('.rvResult'));click('#rvReset');
  go('reel/map/10');assert.equal($('#rvMap').value,'10');click('#rvAll');assert($$('.rvAccord details').every(d=>d.open));click('#rvAll');assert($$('.rvAccord details').every(d=>!d.open));
  input('#rvMap','26','change');go('reel/map/26');assert.equal($$('.rvAccord details').length,2);follow('.rvUnit .link');assert($('#rvVideo'));
  go('reel/scope/2-2-3');assert($('a[href*="/workshop_e1/"]'));go('page/332');follow('a[href$="reel/page/332"]');assert($('#rvResults'));
  go('read/10-7-2');follow('a[href$="reel/unit/10-7-2"]');assert($('#rvResults'));
  go('schedule/30/1');follow('a[href$="reel/days/30/1"]');assert.equal($$('.rvResult').length,Math.min(18,run('pmBuildDays(30)[0].list.length')));
  go('reel/play/series_11-6/h15');assert(text('#rvDeck').includes('CPI'));assert.equal($('#rvSheet').value,'h15');
  click('[data-rv-sheet="1"]');assert.equal($('#rvSheet').value,'h16');click('#rvSavePage');input('#rvNote textarea','预测要确认前提');click('#rvNote [data-rv-close]');
  go('reel/marks');assert.equal($$('.rvMemo').length,1);assert(text('.rvMemo .rvQuote').includes('EAC'));follow('.rvMemo h3 a');assert.equal($('#rvSheet').value,'h16');assert.equal($('#rvNote textarea').value,'预测要确认前提');w.confirm=()=>true;click('#rvNote [data-rv-remove]');w.confirm=()=>false;
  assert.equal(run("pmReel.toList().length"),0);go('reel');input('#rvSearch','CPI');follow('.rvMainLink');assert(text('#rvDeck').includes('CPI'));
  go('reel/play/series_1-1/s2');const v=$('#rvVideo');v.onloadedmetadata();assert(Math.abs(v.currentTime-4.609)<.001);
  assert.equal($('.rvTextLine[aria-current]').dataset.rvLine,'s2');click('#rvAgain');assert(!v.paused);
  click('#rvNext');assert(Math.abs(v.currentTime-7.729)<.001);click('#rvPrev');assert(Math.abs(v.currentTime-4.609)<.001);
  input('#rvLoop','line','change');assert(text('#rvInfo').includes('第 2 句'));v.currentTime=7.73;v.ontimeupdate();assert(Math.abs(v.currentTime-4.609)<.001);
  input('#rvLoop','section','change');assert.equal(v.currentTime,0);v.currentTime=run('pmReel.all[0].list[1].at')+.001;v.ontimeupdate();assert.equal(v.currentTime,0);
  input('#rvLoop','off','change');click('#rvVoices');assert.equal(v.currentTime,.5);
  click('#rvVoices');click('#rvFollow');input('#rvPace','1.5','change');assert.equal(v.playbackRate,1.5);
  input('#rvQuery','图书馆');assert($('.rvTextLine'));click('#rvLocate');assert.equal($('#rvQuery').value,'');
  click('[data-rv-jump="s2"]');click('#rvSaveHere');assert(v.paused);
  const note='时间点批注 <img src="x"> &文字';input('#rvNote textarea',note);assert.equal(run('db.pmReels["series_1-1"].marks.s2.text'),note);
  click('#rvNote [data-rv-close]');assert.equal($('[data-rv-pin="s2"]').getAttribute('aria-pressed'),'true');
  click('[data-rv-field="mode"][data-rv-val="parts"]');assert.equal($('.rvTranscript').dataset.mode,'parts');
  click('[data-rv-pin="p2"]');assert.equal($('#rvNote textarea').value,'');input('#rvNote textarea','段落');click('[data-rv-close]');
  click('#rvNotes');assert(run('downloaded.at(-1)[1].includes("时间点批注")'));click('#rvSrt');assert(run('downloaded.at(-1)[1].includes("00:00:04,609 --> 00:00:07,729")'));
  if($('#rvFinish').getAttribute('aria-pressed')==='false')click('#rvFinish');assert(run('pmReel.done(pmReel.all[0])'));
  v.currentTime=24.338;v.play();v.pause();
  go('reel/marks');assert.equal($$('.rvMemo').length,2);assert.equal(calls.size,0);assert(!$('img[src="x"]'));
  input('#rvMarkSearch','时间点批注');assert.equal($$('.rvMemo').length,1);click('[data-rv-edit]');input('.rvChange textarea','修订笔记');click('[data-rv-close]');input('#rvMarkSearch','修订');assert.equal($$('.rvMemo').length,1);
  click('[data-rv-drop]');assert.equal($$('.rvMemo').length,1);
  click('#rvSaveLog');assert(run('downloaded.at(-1)[1].includes("修订笔记")'));
  follow('.rvMemo h3 a');assert.equal($('#rvNote textarea').value,'修订笔记');assert.equal($('.rvTextLine[aria-current]').dataset.rvLine,'s2');
  go('reel/play/series_1-1/resume');$('#rvVideo').onloadedmetadata();assert.equal($('#rvVideo').currentTime,24.338);
  let record=run('validatedBackup(JSON.parse(packState(local))).data.pm');
  assert.equal(record.pmReels['series_1-1'].marks.s2.text,'修订笔记');assert.equal(record.pmReelPace,1.5);assert(record.pmReelFollow);
  assert(!run('validatedBackup({...local,data:{...local.data,pm:{...db,pmReels:{"series_1-1":{marks:{s400:{text:"wrong",time:1}},pos:NaN}}}}}).data.pm.pmReels["series_1-1"]'));
  go('reel/marks');input('#rvMarkSearch','');
  for(const key of ['series','solutions','workshop','evidence','clinic']){
   const id=run('pmReel.courses.find(c=>c.id==="'+key+'").films[0].id');
   go('reel/play/'+id+'/s1');$('#rvVideo').onloadedmetadata();click('#rvNext');assert($('#rvVideo').currentTime>0);
   click('#rvSaveHere');click('#rvNote [data-rv-close]');assert.equal($('[data-rv-pin="s2"]').getAttribute('aria-pressed'),'true')
  }
  for(const key of ['atlas','weave','bridge','board']){
   const id=run('pmReel.courses.find(c=>c.id==="'+key+'").films[0].id');
   const c=run('pmReel.byID.get("'+id+'").cues'),origin=run('JSON.stringify([db.pmVMode,db.pmBMode,db.pmHMode,db.pmAPause,db.pmARepeat])');
   go('reel/play/'+id+'/s2');
   const r=$('.rvNative .atWatchLayout');assert(r);assert.equal(r.rvTransport.time(),c[1].a);
   if(key!=='atlas')assert.equal($('#wvMode').value,'full');
   click('#rvNext');assert.equal(r.rvTransport.time(),c[2].a);assert(r.rvTransport.running());
   input('#rvLoop','line','change');assert(r.rvIntercept(c[2].b,c[2].b-.04));assert.equal(r.rvTransport.time(),c[2].a);
   input('#rvLoop','off','change');click('#rvSaveHere');assert(!r.rvTransport.running());input('#rvNote textarea','复查 '+key);click('#rvNote [data-rv-close]');
   assert.equal(origin,run('JSON.stringify([db.pmVMode,db.pmBMode,db.pmHMode,db.pmAPause,db.pmARepeat])'));
   click('[data-rv-field="mode"][data-rv-val="parts"]');click('[data-rv-jump="p2"]');
   go('reel/marks');assert(!r.rvTransport);assert.equal(calls.size,0);assert(text('.rvMemo .rvPersonal').includes(key));
   input('#rvMarkSearch','');
  }
  go('reel/marks');w.confirm=()=>true;const count=$$('.rvMemo').length;click('[data-rv-drop]');assert.equal($$('.rvMemo').length,count-1);
  go('reel');assert($('#rvResults'));visit('#arch/write');assert(!$('.rvWrap'));go('reel');assert($('.rvShelf'));
  console.log('PASS video shelf, search, mapping, exact cue navigation, 9 players, repeat, transcripts, notes, backup, cleanup');
 }

}finally{run('cleanupView()');w.close()}
