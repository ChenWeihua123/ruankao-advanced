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
  css.parse(fs.readFileSync('dist/board.css','utf8'));
  go();const z=run('pmBoard'),db=run('db'),f=z.film('D7'),o=z.topic('G30'),n=z.topic('G36'),g=o.g;
  const show=(p='')=>go('board'+(p?'/'+p:'')),open=p=>go(p.slice(6)),result=()=>text('#bdFeedback'),today=run('dateKey()');
  const len=(s,n)=>assert.equal($$(s).length,n,s),downloaded=()=>run('downloaded.at(-1)[1]'),submit=()=>click('#bdSend');
  const abc=(v,i=v.g.index)=>click('input[name=decision][value="'+i+'"]'),num=(x,y)=>{input('#bdValue0',x);input('#bdValue1',y)};
  follow('a[href="#pm/major/board"]');len('.bdDomain',8);len('.bdTile',39);assert($('.bdLead svg'));
  input('[data-query=bdQuery]','超过 5 分钟');assert($('.bdTile[href$="/G30"]'));input('[data-query=bdQuery]','分布与决策 550');len('.bdDomain',1);
  input('[data-select=bdDomain]','D6','change');len('.bdTile',0);click('[data-act=bdClear]');len('.bdTile',39);
  input('[data-select=bdFilter]','extra','change');len('.bdTile',39);follow('.bdTile[href$="G30/1"]');
  len('.bdOption',0);assert.equal($('#bdExercise').dataset.id,z.topic('G30',1).id);
  show();click('[data-act=bdClear]');follow('a[href$="/board/D7"]');len('.bdTarget',4);
  follow('.bdTarget a[href$="/board/G30"]');len('.bdOption',3);
  assert(!text('#bdExercise').includes(g.calc.steps[0])&&!text('#bdExercise').includes(g.options[0][1])&&$('#bdFeedback').hidden);
  submit();assert.equal($('#bdValue0').getAttribute('aria-invalid'),'true');assert(!db.results[o.id]);
  num('2.8','0.2');submit();assert(text('#bdAlert').includes('处置'));assert(!db.results[o.id]);
  abc(o,0);click('.pageTitle .star');assert(db.stars[o.id]);const memo='核对>和≥ <b>不可执行</b>';input('textarea[data-store=notes]',memo);
  show();input('[data-select=bdFilter]','draft','change');len('.bdTile',1);
  follow('.bdTile');assert.equal($('#bdValue0').value,'2.8');assert($('input[name=decision][value="0"]').checked);
  submit();assert(!$('#bdFeedback').hidden&&$('#bdForm').hidden);len('.bdMark',2);len('.bdMark.bdNo',1);
  assert(result().includes('乘以 100'));assert(result().includes(g.calc.take));assert(result().includes(g.options[0][1]));assert($('.bdSolution svg'));
  assert(db.results[o.id].miss&&!db.drafts[o.id]);assert.equal(db.reviews[o.id].level,0);
  assert.equal(z.points(z.questions).right,1);assert.equal(z.choose('math').length,1);assert.equal(z.choose('choice').length,1);
  show('report');follow('a[href$="/board/list/choice"]');len('.bdTask',1);follow('.bdTry');click('#bdLast');assert(result().includes('乘以 100'));
  click('#bdRetry');assert(!$('#bdForm').hidden);num('２．８ 分钟','20％');abc(o);submit();assert(result().includes('全部正确'));assert(!db.results[o.id].miss);
  assert.equal(db.reviews[o.id].level,1);assert.equal(z.points(z.questions).right,3);assert.equal(db.results[o.id].wrong,1);
  click('#bdRetry');num('2.799','20');abc(o);submit();assert.equal(db.reviews[o.id].level,1);
  follow('#bdFeedback a[href$="/board/G30/1"]');num('1.4','0');submit();assert(result().includes('全部正确'));assert.equal(z.points(z.questions).right,5);assert.equal(z.points(z.questions).attempts,5);
  show('G36');num('20000','1');abc(n);submit();assert(result().includes('单位')||result().includes('元换算成万元'));assert(result().includes('正负号'));click('#bdRetry');
  num('2','1');$('#bdValue1').focus();click('#bdMinus');assert.equal($('#bdValue1').value,'-1');abc(n);submit();assert(!db.results[n.id].miss);
  show('G36/2');num('0','0');click('#bdAnswer');assert(result().includes('不计分'));assert(!db.results[z.topic('G36',2).id]);click('#bdRetry');assert.equal($('#bdValue0').value,'0');
  show('G01');num('60','2');abc(z.topic('G01'));submit();assert.equal(z.points(z.questions).right,11);show('G01/1');num('60','2');submit();assert(result().includes('课内题'));assert(db.results[z.topic('G01',1).id].miss);
  show('list/miss');len('.bdTask',1);show('list/saved');len('.bdTask',1);show('list/D2');len('.bdTask',9);
  visit('#pm/saved');assert($('a[href$="/board/G30"]'));visit('#pm/mistakes');assert($('a[href$="/board/G01/1"]'));
  console.log('PASS 39 targets, scoped filters, 3 variants, autosaved numbers and choice, signs, percentage, feedback, alternate units, grading, links to errors, mastery and notes');
  show('sim/G30/2_5');assert(text('#bdCurrent').includes('两项均达线'));const pic=$('#bdCurrent svg').outerHTML;
  click('#bdLook');assert(text('#bdBoundaries').includes('超时占比超线'));click('.bdPoint[data-bd-pair="2_6"]');
  assert.equal($('#bdNumber1').value,'6');assert.equal($('#bdScale1').value,'6');assert(text('#bdCurrent').includes('超时占比超线'));assert.notEqual($('#bdCurrent svg').outerHTML,pic);
  assert($('#bdPairLink').hash.endsWith('/G30/2_6'));click('#bdUndo');assert.equal($('#bdNumber1').value,'5');
  input('#bdScale1','11');assert.equal($('#bdNumber1').value,'11');assert(text('#bdGiven').includes('11 分钟'));
  input('#bdNumber0','15');assert(text('#bdInvalid').includes('整数')&&$('#bdLook').disabled);assert.equal($('#bdScale0').value,'2');
  input('#bdNumber0','2.9');assert($('#bdLook').disabled);input('#bdNumber0','');assert($('#bdLook').disabled);input('#bdNumber0','4');assert(!$('#bdLook').disabled);assert.equal($('#bdScale0').value,'4');
  click('[data-bd-pair="2_10"]');assert.equal($('#bdNumber1').value,'10');assert.equal($('#bdNumber0').value,'2');
  const before=JSON.stringify(db.results);
  for(const x of z.main){
   open(z.simPath(x));assert($('.bdSolution svg'));const c=x.g.inputs;
   for(let i of [0,1]){input('#bdNumber'+i,c[i][2]);assert.equal($('#bdScale'+i).value,String(c[i][2]));input('#bdScale'+i,c[i][3]);assert.equal($('#bdNumber'+i).value,String(c[i][3]))}
   click('#bdLook');assert(text('#bdBoundaries').length>3);
   for(let k=0;k<3;k++){const v=x.row[k].calc;click('.bdAdjustButtons [data-bd-pair="'+v.ab.join('_')+'"]');assert(text('#bdCurrent').includes(v.status)&&text('#bdCurrent').includes(v.answers[1]),x.id)}
  }
  assert.equal(JSON.stringify(db.results),before);show('sim/G30/9999_50000');assert.equal($('#bdNumber0').value,'2');
  console.log('PASS 39 custom scenarios with default, lower and upper limits, 117 presets, responsive plots, live thresholds, undo, fresh link, out-of-range rejection and independent scoring');
  show('write');len('.bdUnit',8);follow('a[href$="/board/write/G30"]');
  const w0=z.word('G30'),wt='我用运转日志核实交接。<a href="bad">事实</a>';
  click('#bdCheck');assert(!$('#bdKey').hidden&&text('#bdKey').includes(g.review));
  click('#bdPass');assert(text('#bdWriteAlert').includes('先写'));input('#bdEssay',wt);click('#bdPass');assert(text('#bdWriteAlert').includes('条目'));
  click('#bdFail');assert(db.results[w0.id].miss);show('write/G30');assert.equal($('#bdEssay').value,wt);assert(!$('.bdDraft a'));click('#bdCheck');
  for(const x of $$('#bdKey input[type=checkbox]'))x.click();click('#bdPass');assert(!db.results[w0.id].miss&&$('#bdPass').disabled);
  follow('a[href$="board/write/D7"]');input('#bdEssay','从样本看，不能轻易下结论。');click('#bdCheck');click('#bdFail');assert(db.results[z.word('D7').id].miss);
  show('report');click('#bdDraftMD');assert(downloaded().includes(wt)&&downloaded().includes(memo));assert(downloaded().includes('    '+wt));assert(downloaded().includes('从样本看'));
  show('D2');click('[data-act=bdExport]');assert(downloaded().includes(z.film('D2').p.answer)&&!downloaded().includes(z.film('D3').p.answer));
  go('print');follow('a[href$="/board/paper"]');len('[data-bd-paper]',117);assert.equal($('#bdRange').value,'12-50');
  click('#bdNone');assert($('#bdPrint').disabled&&$('#bdPaperMD').disabled);click('[data-bd-paper="'+o.id+'"]');assert.equal($('#bdRange').value,'41');click('#bdPaperMD');assert(!downloaded().includes(g.calc.steps[0]));assert(downloaded().includes(g.calc.desc)&&!downloaded().includes(o.row[1].calc.desc));
  let printed=0;w.print=()=>printed++;click('#bdPrint');assert.equal(printed,1);len('#atPrintContent article',1);assert(!text('#atPrintContent').includes(g.calc.steps[0]));w.dispatchEvent(new w.Event('afterprint'));assert(!d.body.classList.contains('atPrint')&&!text('#atPrintContent'));
  follow('#bdPaper a[href$="/answers"]');assert.equal($('#bdRange').value,'51-89');click('#bdNone');click('[data-bd-paper="'+o.id+'"]');click('#bdPaperMD');assert(downloaded().includes(g.calc.steps[0]));click('#bdPrint');assert(text('#atPrintContent').includes(g.options[0][1]));
  show('paper/D7/writing');assert(!d.body.classList.contains('atPrint'));len('[data-bd-paper]',4);assert.equal($('#bdRange').value,'97');click('#bdPrint');len('#atPrintContent article',5);
  show('paper/miss');len('[data-bd-paper]',1);assert.equal($('#bdRange').value,'12');show('paper/G30/answers');len('[data-bd-paper]',3);
  go('chapter/18');follow('a[href$="/board"]');go('page/550');follow('a[href$="/board/G30"]');
  go('evidence/G30');follow('a[href$="/board/G30"]');go('atlas/matrix/G30');follow('a[href$="/board/G30"]');
  go('atlas/t18-8');follow('a[href$="/board/D7"]');go('process/P35');follow('a[href$="/board/G30"]');
  go('syllabus/18/18-7');follow('a[href$="/board/D7"]');go('read/18-7-2');follow('a[href$="/board/D7"]');
  for(const n of [30,60]){const pos=run("pmBuildDays("+n+").find(d=>d.list.includes(pmFind('18.7.3'))).day");go('schedule/'+n+'/'+pos);follow('a[href$="/board/D7"]')}
  console.log('PASS 47 writing prompts, separate self rating, XSS-escaped draft and Markdown, 3 print modes, by-domain and by-mistake selection, both calendars, atlas, process, syllabus, book and case joins');
  let serial=0,t=100,calls=new Map(),hidden=false,bads=0;
  const frame=(n=1,delta=100)=>{for(let j=0;j<n;j++){let a=[...calls.values()];calls.clear();assert(a.length<2,'two frames for one video');t+=delta;a.forEach(fn=>fn(t))}ok()};
  w.requestAnimationFrame=cb=>{calls.set(++serial,cb);return serial};w.cancelAnimationFrame=i=>calls.delete(i);
  Object.defineProperty(w.performance,'now',{value:()=>t,configurable:true});
  Object.defineProperty(d,'hidden',{get:()=>hidden,configurable:true});
  Object.defineProperty(m,'readyState',{get(){return this._ready??4},configurable:true});
  Object.defineProperty(m,'seeking',{get(){return this._seeking??false},configurable:true});
  const starts=[];
  m.play=function(){this._paused=false;starts.push(this.currentTime);if(bads>0){bads--;throw Error('playback blocked')}return Promise.resolve()};
  const track=()=>$('#wvTrack'),bst=()=>$('#bdPlayer').dataset;
  const pos=()=>Number(bst().t),isHeld=()=>bst().hold==='true',running=()=>bst().playing==='true';
  const near=(x,y)=>assert(Math.abs(x-y)<.001,'Got '+x+' expected '+y),seek=x=>{input('#wvSeek',x);input('#wvSeek',x,'change')},mode=s=>input('#wvMode',s,'change');
  const prevMode=db.pmVMode,oldResult=JSON.stringify(db.results);
  show('watch/D7/intro');const [p0,p1,p2,p3,p4]=f.scenes;
  assert.equal($('#wvMode').value,'practice');assert($('#wvCC').checked&&!$('#wvMute').checked);assert.equal(bst().key,'intro');len('[data-wv-track]',f.scenes.length);near(pos(),0);
  click('#wvPlay');frame(7);assert(!track().paused&&calls.size===1&&running());near(track().currentTime,p0.v);assert(!track().muted);
  track().currentTime=p0.v+.2;frame();near(pos(),.7);assert(text('#wvScreen').includes(p0.subs[0][2]));
  click('#wvPlay');assert(track().paused&&calls.size===0&&!running());const tmp=pos();frame(3);near(pos(),tmp);click('#wvPlay');near(track().currentTime,p0.v+.2);
  input('#wvSpeed','1.5','change');assert.equal(track().playbackRate,1.5);assert.equal(db.pmBPace,1.5);
  click('#wvCC');assert(!text('#wvScreen').includes(p0.subs[0][2]));assert(db.pmBNoSub);click('#wvCC');
  const late=track().onerror;track().currentTime=p0.v+p0.length+.02;track().ontimeupdate();assert(track().paused);frame();late();assert(!$('#wvMute').checked);
  near(pos(),.5+p0.length);seek(p0.stop/12-.12);frame(2);assert(!isHeld()&&running()&&track().paused);assert.equal(bst().key,'map');
  seek(p2.start/12+.9);near(track().currentTime,p2.v+.4);assert(!track().paused);click('#wvMute');assert(track().paused&&db.pmBMute);
  seek(p3.stop/12-.1);frame(2);assert(isHeld()&&!running()&&track().paused);near(pos(),p3.stop/12-1/12);assert.equal(bst().key,p3.key);len('#wvCard .bdWhy',3);
  assert(text('#wvPlay').includes('看答案')&&!text('#wvCard').includes(p3.g.calc.steps[0])&&!text('#wvCard').includes(p3.g.options[0][1]));
  show('watch/D7');assert(isHeld());click('#wvPlay');assert.equal(bst().key,p4.key);assert(text('#wvCard').includes(p4.g.calc.steps[0]));
  click('#wvNextPart');assert.equal(bst().key,p4.g.id+'v');assert(text('#wvCard').includes(p4.g.options[0][1]));
  const end=f.scenes.at(-1);seek(end.t[1]/12-.1);frame(2);assert(isHeld());assert(!text('#wvCard').includes(f.p.answer));click('#wvPlay');assert(text('#wvCard').includes(f.p.answer));
  mode('full');seek(end.t[1]/12-.1);frame(2);assert(!isHeld()&&running()&&text('#wvCard').includes(f.p.answer));assert.equal(db.pmVMode,prevMode);
  click('#wvPlay');click('#wvScript');assert.equal(downloaded(),z.trackSrt(f));click('[data-wv-second]');near(pos(),.5);assert.equal(bst().key,'intro');
  show('watch/D7/G30');assert.equal(bst().key,'G30');assert(text('#wvCard').includes(o.calc.desc));assert(!text('#wvCard').includes(o.calc.steps[1]));
  click('#wvMute');seek(o.scene.start/12+.7);bads=1;click('#wvPlay');assert(track().paused&&$('#wvMute').checked&&!db.pmBMute);assert(text('#wvNotice').includes('语音暂不可用'));
  click('#wvMute');assert(!track().paused);click('#wvPlay');click('#wvMute');click('#wvAuto');seek(f.seconds-.08);click('#wvPlay');frame(2);assert.equal(w.location.hash,'#pm/major/board/watch/D8/intro');
  show('watch/D8/intro');assert(running());seek(z.film('D8').seconds-.04);frame();assert(!running()&&w.location.hash.endsWith('watch/D8/intro'));
  show('watch/D7/G30');seek(o.scene.start/12+2);click('#wvCC');click('#wvPlay');frame();let s=pos();show();assert.equal(calls.size,0);near(db.pmBAt.D7,s);
  const keep=run('validatedBackup(JSON.parse(packState(local))).data.pm');
  assert(keep.pmBAuto&&keep.pmBMute&&keep.pmBNoSub);assert.equal(keep.pmBMode,'full');assert.equal(keep.pmBPace,1.5);near(keep.pmBAt.D7,s);assert.equal(keep.pmBWatch,'D7');
  assert.equal(keep.notes[o.id],memo);assert(keep.stars[o.id]);assert(keep.drafts[z.topic('G36',2).id]);assert.equal(keep.results[o.id].wrong,1);assert.equal(keep.reviews[o.id].level,1);assert(keep.calendar[today].board.includes(o.id));assert.equal(keep.drafts[w0.id],wt);assert.equal(keep.results[w0.id].wrong,1);
  const safe=run('validatedBackup({...local,data:{...local.data,pm:{...db,pmBLast:"bad",pmBWatch:"D9",pmBAt:{D1:4,D2:-10,D3:50000,D9:55},pmBMode:"talk",pmBPace:3.5}}}).data.pm');assert(!safe.pmBLast&&!safe.pmBWatch);assert.deepEqual(Object.keys(safe.pmBAt),['D1']);assert.equal(safe.pmBPace,1);assert.equal(safe.pmBMode,'practice');
  assert.equal(JSON.stringify(db.results),oldResult);
  console.log('PASS domain course Mandarin cues, seeks, playback rate, interactive pause & resume, status, mute, fallback, auto-next, backups and isolation from process player');
 }

}finally{run('cleanupView()');w.close()}
