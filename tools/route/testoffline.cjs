'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
const repo=path.resolve(__dirname,'../..');
function generated(arg){
 return execFileSync('python3',['-B','-c','from package import *;import sys;sys.stdout.buffer.write(page('+arg+'))'],{cwd:__dirname,maxBuffer:5e6,encoding:'utf8'});
}
function openPage(html,hash='',existing=null,local=false){
 const vc=new VirtualConsole(),errors=[];
 vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
 const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/index.html':'https://offline.example.org/index.html')+hash});
 const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
 const media=w.HTMLMediaElement.prototype,v=$('video');
 Object.defineProperties(media,{
  readyState:{get(){return this.r??1}},
  currentTime:{get(){return this.t||0},set(t){assert(Number.isFinite(t)&&t>=0);this.t=t}},
  paused:{get(){return !this.p}},
  ended:{get(){return !!this.e}}
 });
 const event=s=>new w.Event(s);
 media.play=function(){this.p=true;this.e=false;this.dispatchEvent(event('play'));return Promise.resolve()};
 media.pause=function(){this.p=false;this.dispatchEvent(event('pause'))};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 postcss.parse($('style').textContent);
 const {films,stages}=JSON.parse($('#data').textContent);
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
 w.Path2D=Path2D;
 w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
 const key='小约.offline.1.'+films[0].id+'.'+films.at(-1).id;
 if(existing)w.localStorage.setItem(key,existing);
 w.eval(all('script').at(-1).textContent);
 return {w,d,$,all,v,errors,films,stages,close:()=>{assert.deepEqual(errors,[]);w.close()},key,event}
}
function corrections(page,complete=false){
 const {w,d,$,all,v,key,films}=page;
 assert.equal(Object.keys(w.RouteMistakes).length,films.length*2);
 assert.equal(all('#remedy').length,1);
 const count=complete?films.length:1;
 for(let i=0;i<count;i++){
   if(i)$('#next').click();
   const f=films[i];
   for(const [base,q,options]of [['e/',f.exam,'#choices button'],['v/',f.variant,'.varyOption']]){
     const k=base+f.id;
     for(const j of [0,1,2]){
       if(j===q.answer)continue;
       const picked=w.RouteMistakes[k].hints[j];
       assert(picked);all(options)[j].click();
       assert($('.fixNote').textContent.includes(picked.text));v.play();
       const t=v.currentTime;
       const b=$('[data-fix="'+k+'"]');
       assert.equal(+b.dataset.pick,j);
       b.click();assert(v.paused);
       assert($('#remedy').open);assert.equal($('#fixTitle').textContent,picked.film.title);
       assert.equal($('#remedy .fixQuestion').textContent,q.question);
       const more=$('#remedy .fixFurther');
       if(more){
         const [type,id]=more.hash.slice(1).split('/');
         const table=JSON.parse($('#data').textContent)[type==='concept'?'concepts':'cases'];
         assert(table.some(r=>r.key===id&&r.film.id===f.id))
       }
       $('#remedy [data-case-figure]').click();
       assert.equal($('#remedy .lensStart').textContent,'继续');
       const previous=w.localStorage.getItem(key);
       $('#remedy .fixRetry').click();
       assert(!$('#remedy').open);assert.equal(v.currentTime,t);
       assert(!$('.fixNote'));assert.equal(w.localStorage.getItem(key),previous);
       assert.equal(d.activeElement,all(options)[0])
     }
     all(options)[q.answer].click();assert(!$('.fixNote'))
   }
 }
}
function sequenceTest(html){
 const t=openPage(html,'#film/01/19'),{w,d,$,all,v,key,films}=t;
 const links=['#concept/001','#concept/002','#case/001','#case/002'];
 let frame,clock=0;
 Object.defineProperty(d,'hidden',{get:()=>false});
 w.performance.now=()=>clock;
 w.requestAnimationFrame=fn=>{frame=fn;return 1};w.cancelAnimationFrame=()=>{frame=null};
 const end=()=>{assert(frame);const fn=frame;frame=null;clock+=150000;fn(clock)};
 const chosen=(films[0].exam.answer+1)%3;
 all('#choices button')[chosen].click();assert($('#quiz .wrong'));
 v.play();$('#clipEntry a').click();assert(v.paused);
 assert(!$('[name=clipChain]').checked);$('[name=clipChain]').click();$('.lensStart').click();
 for(const [i,url]of links.entries()){
   assert.equal(w.location.hash,url);
   assert.equal($('.clipNext').hash,links[i+1]||'#recall/01');
   assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
   end();
   const stored=JSON.parse(w.localStorage.getItem(key));
   assert.equal(stored.positions['01'],19);assert(!stored.hits['01']);
   assert.equal(stored.clips[url],true);assert.equal(Object.keys(stored.clips).length,i+1)
 }
 assert(!frame);assert.equal($('.lensStart').textContent,'重播');assert(!$('.clipMissed a'));
 $('.clipNext').click();assert($('#screening').hidden);assert.equal(v.currentTime,19);
 assert.equal(d.activeElement,$('#quiz'));assert($('#quiz .wrong'));assert.equal(v.paused,true);
 assert($('#clipEntry').textContent.includes('重看'));assert.equal(all('.clipSeen').length,4);
 $('#paired .clipSeen').click();$('.clipToggle').click();$('#returnFilm').click();
 assert.equal(all('.clipSeen').length,3);assert.equal($('#clipEntry a').hash,links[0]);
 const record=w.localStorage.getItem(key);t.close();
 const again=openPage(html,'',record);
 assert.equal(again.$('#clipEntry a').hash,links[0]);assert.equal(again.all('.clipSeen').length,3);
 again.close();
 const direct=openPage(html,'#concept/188',null,true);
 assert.equal(direct.$('.clipNext').hash,'#recall/75');assert(!direct.$('input[name=clipChain]'));
 direct.$('.clipNext').click();assert.equal(direct.v.getAttribute('src'),'视频/75.mp4');
 direct.close()
}
function lenses(html){
 const test=openPage(html,'#film/55/1.42'),{w,$,all,films,v,event,key}=test;
 const {concepts}=JSON.parse($('#data').textContent),f=films[54],g=f.terms.find(g=>g.id===220);
 assert.equal(concepts.length,189);assert(g);
 const jump=()=>$('#definition-220 .conceptTerm');
 assert.equal(jump().hash,'#concept/144/220');
 v.currentTime=9.3;v.play();jump().click();assert(v.paused);
 assert.equal(JSON.parse(w.localStorage.getItem(key)).positions['55'],9.3);
 assert(!$('#screening').hidden);assert($('main').hidden);
 assert.equal($('.lensStops [aria-pressed=true]').textContent,'PV');
 const pos=+$('.lensControls input').value;
 $('.lensScreen .clipStill').click();assert($('.lensScreen .stillDialog[open] .stillPane svg'));
 $('.lensScreen [data-still="next"]').click();assert.equal(+$('.lensControls input').value,pos);
 $('.lensScreen [data-still="back"]').click();assert.equal(v.currentTime,9.3);
 $('.lensStart').click();assert.equal($('.lensStart').getAttribute('aria-pressed'),'true');
 $('#returnFilm').click();assert($('#screening').hidden);assert(!$('.lensStart'));assert.equal(v.currentTime,9.3);
 jump().click();assert.equal(w.location.hash,'#concept/144/220');$('.lensMove .primary').click();assert.equal(w.location.hash,'');assert.equal(v.currentTime,9.3);assert(!$('#screening canvas'));
 jump().click();$('.conceptExplanation.current .link').click();assert($('#termBox').open);assert.equal(v.currentTime,9.3);
 jump().click();all('.conceptExplanation.current .link')[1].click();
 assert.equal(v.currentTime,g.t);assert(!$('.lensStart'));
 $('header a[href="#concepts"]').click();
 assert.equal(all('#lensPage .conceptRow').length,189);
 assert.equal(all('#conceptStage option').length,12);
 $('#conceptQuery').value='36 / 33';$('#conceptQuery').dispatchEvent(event('input'));
 assert($('#lensPage .conceptRow'));$('#lensPage .conceptRow').click();assert($('.lensCanvas'));
 $('#find').click();$('#query').value='ＰＶ';$('#query').dispatchEvent(event('input'));
 $('#results a[href="#concept/144/220"]').click();assert.equal($('.lensStops [aria-pressed=true]').textContent,'PV');
 $('.crumbs a').click();assert($('#screening').hidden);
 assert.equal(v.currentTime,g.t);
 $('header a[href="#cases"]').click();
 assert.equal(all('#lensPage .caseRow').length,191);
 assert.equal(all('#conceptStage option').length,11);
 $('#conceptQuery').value='第639页';$('#conceptQuery').dispatchEvent(event('input'));
 assert.equal(all('#lensPage .caseRow').length,3);
 $('#lensPage .caseRow').click();assert($('.caseQuestion'));assert.equal($('.caseOrigin a').hash,'#unit/21.3');
 $('.caseFigure').click();assert($('.conceptExplanation.current'));
 $('.caseQuestion summary').click();assert($('.caseQuestion details').open);
 $('.caseOrigin a').click();assert($('#screening').hidden);
 assert.equal(v.currentTime,films[73].parts.find(s=>s.c==='21.3').t);
 $('#find').click();$('#query').value='提高折现率试算';$('#query').dispatchEvent(event('input'));
 $('#results a[href="#case/188/3"]').click();assert.equal($('.lensStops [aria-pressed=true]').textContent,'提高折现率试算');
 test.close();
 for(const [hash,title]of [['#concept/144/220','PV'],['#concept/001',null],['#concept/999',null],['#concept/144/777',null],['#case/188/3','提高折现率试算'],['#case/001/777',null],['#case/999',null]]){
   const local=openPage(html,hash,null,true),{v,$}=local;
   if(hash.endsWith('999')||hash.endsWith('777')){
     assert($('#screening').hidden);assert.equal(v.getAttribute('src'),'视频/01.mp4')
   }else{
     assert($('.lensCanvas'));assert(!v.getAttribute('src'));assert($('main').hidden);
     if(title)assert.equal($('.lensStops [aria-pressed=true]').textContent,title);
     $('.lensMove .primary').click();assert(!$('.lensCanvas'));assert(!$('#name').hidden);assert(v.getAttribute('src').endsWith('.mp4'))
   }
   local.close()
 }
}
function overviewTest(){
 const html=execFileSync('python3',['-B','-c','from package import overview_page; import sys; sys.stdout.buffer.write(overview_page())'],{cwd:__dirname,maxBuffer:2e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 assert(!/src="|href="https?:/.test(html));
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'阶段导览.html#tour/5'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');w.Path2D=Path2D;
  let fn=null,time=0;w.requestAnimationFrame=f=>{fn=f;return 4};w.cancelAnimationFrame=()=>{fn=null};w.performance.now=()=>time;
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal($('.tourStages [aria-current]').hash,'#tour/5');assert($('a[href="从这里开始.html"]'));
  const ids=[];
  function go(hash){
   if(local)w.location.hash=hash;
   else w.history.replaceState(null,'',hash);
   w.dispatchEvent(new w.Event('hashchange'));assert(!fn)
  }
  for(const r of w.RouteTours){
   go('#tour/'+r.stage);
   assert.equal($('h1 .num').textContent,r.id);assert($('.lensCanvas'));assert.equal(all('.tourStages li').length,10);
   assert.equal($('.tourHandoff a').getAttribute('href'),'workbook.pdf#page='+(2*r.stage+2));
   assert.equal($('.tourHandoff a:last-child').getAttribute('href'),r.stage===10?'书车结业推演.html':'#tour/'+(r.stage+1));
   for(const q of r.lessons){
    const el=$('[data-tour-id="'+q.id+'"]');assert(el.textContent.includes(q.prompt)&&el.textContent.includes(q.answer));
    assert.equal(el.querySelector('.tourQHead a').getAttribute('href'),'index.html#film/'+q.id);
    assert.equal(el.querySelector('.tourFocus').getAttribute('href'),'index.html#film/'+q.id+'/'+q.at);
    ids.push(+q.id)
   }
   $('.lensStart').click();assert(fn);time+=60000;fn();assert(!fn);assert.equal($('.lensStart').textContent,'重播');
   $('.lensStart').click();assert(fn)
  }
  go('#tour/6/44');assert($('.tourPick'));$('[data-tour-focus]').click();assert($('.tourQ[aria-current] details').open);
  assert.deepEqual(ids,Array.from({length:75},(_,i)=>i+1));
  w.Path2D=null;go('#tour/7');assert($('.tourScript').open&&!$('.lensCanvas'));
  assert.equal(errors.length,0);w.close()
 }
 console.log('离线阶段导览通过 10 段播放、75 个正课时间定位、75 条参考思路、手册、文件模式和文字回退。')
}
function fieldworkTest(){
 const html=execFileSync('python3',['-B','-c','from package import fieldwork_page; import sys; sys.stdout.buffer.write(fieldwork_page())'],{cwd:__dirname,maxBuffer:2e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 const units=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../web/route/index-data.js'),'utf8').split(/=(.*)/s)[1].trim().replace(/;$/,'')).units;
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'书车结业推演.html#fieldwork'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
  w.Path2D=Path2D;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all('.fwRow').length,24);assert($('a[href="从这里开始.html"]'));
  assert.equal($('#noSave').hidden,!local);
  function go(url){
   if(local)w.location.hash=url;
   else w.history.replaceState(null,'',url);
   w.dispatchEvent(new w.Event('hashchange'))
  }
  const refs=new Set();
  for(const r of w.RouteFieldCourse.rows){
   go('#fieldwork/'+r.id);
   assert.equal($('h1 .num').textContent,r.id);assert(!$('.lensCanvas'));
   const pick=off=>{
    r.quizzes.forEach((q,i)=>$('.fwTest input[name=choice'+i+'][value="'+((q.answer+off)%3)+'"]').click());
    $('.fwTest button[type=submit]').click();
    assert($('.lensCanvas')&&$('.fwVerdict')&&$('.fwAsk'))
   };
   pick(1);assert.equal(all('.fwWrong').length,2);
   $('#fwRetry').click();pick(0);assert.equal(all('.fwWrong').length,0);
   $('#fwSeen').click();
   const u=units[r.code],url='index.html#film/'+u.film+'/'+u.at;
   assert.equal($('.fwReview a').getAttribute('href'),url);
   refs.add(url);
   for(const a of all('main a')){
     const p=a.getAttribute('href');assert(p===url||p==='index.html'||/^#fieldwork(?:\/\d\d)?$/.test(p),p)
   }
  }
  go('#fieldwork');assert.equal(refs.size,24);
  assert.deepEqual(all('.fwStats b').map(el=>Number(el.textContent)),[48,0,48,24]);
  if(!local)assert.equal(Object.keys(JSON.parse(w.localStorage.getItem('zhixu.pm.offline.fieldwork.1'))).length,24);
  assert.equal(errors.length,0);w.close()
 }
 console.log('离线书车结业推演核对 24 站、48 题和 24 处正课跳转，文件模式禁用存储时仍可完成练习。')
}
function relayTest(){
 const html=execFileSync('python3',['-B','-c','from package import relay_page; import sys; sys.stdout.buffer.write(relay_page())'],{cwd:__dirname,maxBuffer:1e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'relay.html#relay'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
  w.Path2D=Path2D;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all('.relayGroups section a').length,49);
  assert.equal(all('.relayRow').length,11);
  assert($('main a[href="视频/49个过程贯通练习.mp4"]'));
  assert.equal($('#noSave').hidden,!local);
  function go(url){
   if(local)w.location.hash=url;
   else w.history.replaceState(null,'',url);
   w.dispatchEvent(new w.Event('hashchange'))
  }
  const refs=new Set();
  for(const r of w.RouteHandoff){
    go('#relay/'+r.key);
    assert.equal($('h1 .num').textContent,r.film.id);
    assert.equal(all('.relayRefs').length,r.film.nodes[0].steps.length);
    for(const a of all('main a')){
      const p=a.getAttribute('href');assert(/^(?:#relay(?:\/\d{1,2}(?:\/[\d.]+)?)?|index\.html(?:#film\/\d\d(?:\/[\d.]+)?)?)$/.test(p),p)
    }
    for(const a of all('.relayRefs a'))refs.add(a.hash);
    $('.lensStops button').click();assert.equal($('.conceptExplanation.current button b').textContent,r.film.nodes[0].steps[0].title);
    $('#relaySeen').click();$('[data-relay-pick="'+r.answer+'"]').click();
    assert($('#relayReason').textContent.includes(r.why))
  }
  go('#relay');assert.equal(refs.size,147);
  assert($('.relayIntro').textContent.includes('答对 11 / 11 题'));
  assert.deepEqual(errors,[]);w.close()
 }
 console.log('单文件贯通练习已验证 11 次作答、49 个过程、147 个正课回看，含本地存储受限场景。')
}
function labTest(){
 const html=execFileSync('python3',['-B','-c','from package import lab_page; import sys; sys.stdout.buffer.write(lab_page())'],{cwd:__dirname,maxBuffer:2e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 assert(!html.includes('__LIST__'));assert(!html.includes('<script src='));
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'lab.html#lab'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
  w.Path2D=Path2D;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all('.labRow').length,75);assert.equal($('#noSave').hidden,!local);
  function go(url){
    if(local)w.location.hash=url;
    else w.history.replaceState(null,'',url);
    w.dispatchEvent(new w.Event('hashchange'))
  }
  let count=0;
  for(const r of w.RouteLab.rows){
    if(local&&!['01','12','32','56','74','75'].includes(r.id))continue;
    go('#lab/'+r.id);
    assert.equal($('h1').textContent,r.title);assert(!$('.lensCanvas'));
    assert.equal($('.labBack a').getAttribute('href'),'index.html#unit/'+r.code);
    assert($('.labBack a[href="index.html#film/'+r.id+'"]'));
    if(r.id==='74')assert($('.labBack a[href="按页推演.html#study/639/21.3"]'));
    assert(!$('#main a[href^="#"]:not([href^="#lab"])'));
    $('.labPick').click();assert($('.lensCanvas'));assert.equal(all('.conceptExplanation').length,3);
    all('[data-case-figure]')[1].click();assert.equal($('.lensStart').textContent,'继续');
    $('[data-lab-trial]').click();assert(!$('.lensCanvas'));$('.labPick').click();assert($('.labCompare'));
    count++
  }
  go('#lab');assert.equal(all('.labBadge').length,count);
  go('#lab/23/9,4');assert($('#main [role=status]').textContent.includes('条件'));assert(!$('.lensCanvas'));
  go('#lab/23/6,2');assert.equal(+$('#labInput1').value,2);assert.equal(errors.length,0);w.close()
 }
 console.log('单文件动手推演已检查 75 集初次作答与改题、正课链接、分步定位、记录、异常参数与受限存储。')
}
function detailTest(){
 const html=execFileSync('python3',['-B','-c','from package import detail_page; import sys; sys.stdout.buffer.write(detail_page())'],{cwd:__dirname,maxBuffer:4e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'details.html#details'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
  w.Path2D=Path2D;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all('.studyRow').length,24);
  assert.equal($('#noSave').hidden,!local);
  function go(url){
    if(local)w.location.hash=url;
    else w.history.replaceState(null,'',url);
    w.dispatchEvent(new w.Event('hashchange'))
  }
  const items=Array.from(w.RouteExplanations);
  assert.equal(items.length,487);
  for(const r of items.filter((r,i)=>i%67===0||['21.2.3','21.2.2/2','24.2.1/3'].includes(r.key))){
    const dest='#explain/'+r.key,n=r.film.nodes[0];
    go(dest);
    assert.equal($('h1').textContent,r.film.title);
    assert.equal($('.caseOrigin a').getAttribute('href'),'index.html#film/'+r.film.id+'/'+r.origin);
    assert.equal(all('.conceptExplanation').length,n.steps.length);
    assert($('.lensCanvas'));assert(!$('.studyScript').open);
    for(const a of all('main a')){
      const p=a.getAttribute('href');
      assert(/^(?:index\.html(?:#film\/\d\d\/[\d.]+)?|#details(?:\/(?:(?:chapter\/)?\d+))?|#explain\/[\d.]+(?:\/\d+)?)$/.test(p),p)
    }
    $('.clipToggle').click();
    go(dest+'/at/2');assert($('.studyScript').open);
    assert.equal($('.conceptExplanation.current button b').textContent,n.steps[1].title);
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
    go('#details/'+r.film.id);
    assert.equal($('#detailKind').value,'e'+r.film.id);
    const selector='.studyRow[href="'+dest+'"]';
    if(!$(selector)&&$('.pageMore button'))$('.pageMore button').click();
    assert($(selector).classList.contains('clipSeen'))
  }
  go('#details/chapter/21');assert.equal($('#detailKind').value,'c21');
  assert.deepEqual(errors,[]);w.close()
 }
 console.log('单文件分步精讲通过。验证精讲、段内定位、看完进度、正课回跳和本地存储受限。')
}
function pageTest(){
 const html=execFileSync('python3',['-B','-c','from package import study_page; import sys; sys.stdout.buffer.write(study_page())'],{cwd:__dirname,maxBuffer:8e6,encoding:'utf8'});
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),surface=createCanvas(480,270);
 for(const local of [false,true]){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>{errors.push(e);console.error(e.message)});
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole:vc,url:(local?'file:///course/':'https://offline.example.org/')+'pages.html#pages'});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');
  w.Path2D=Path2D;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all('.studyRow').length,24);
  assert.equal($('#noSave').hidden,!local);
  function go(url){
    if(local)w.location.hash=url;
    else w.history.replaceState(null,'',url);
    w.dispatchEvent(new w.Event('hashchange'))
  }
  const items=Array.from(w.RoutePages);
  assert.equal(items.length,788);
  for(const r of items.filter(r=>[1,80,154,230,576,771,774,787,788].includes(r.key))){
    const id=r.page+'/'+r.code;
    go('#study/'+id);
    assert.equal($('h1').textContent,r.film.title);
    assert.equal($('.caseOrigin a').getAttribute('href'),'index.html#film/'+r.film.id+'/'+r.origin);
    assert.equal(all('.conceptExplanation').length,3);
    assert($('.lensCanvas'));
    assert(!$('.studyScript').open);
    const links=all('main a');
    for(const a of links){
      const p=a.getAttribute('href');
      assert(/^(?:index\.html(?:#film\/\d\d\/[\d.]+)?|#pages(?:\/(?:cards|retry|(?:chapter\/)?\d+))?|#study\/\d+\/[\d.]+|#zoom\/\d+(?:-\d+(?:\.\d+){1,2})?)$/.test(p),p)
    }
    $('.lensStops button').click();
    assert.equal($('.conceptExplanation.current button b').textContent,r.film.nodes[0].steps[0].title);
    $('.clipToggle').click();
    go('#explain/'+id);assert($('.studyScript').open);
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
    go('#pages/'+r.film.id);
    assert.equal($('#pageKind').value,'e'+r.film.id);
    assert($('.studyRow[href="#study/'+id+'"]').classList.contains('clipSeen'));
  }
  go('#pages/cards');
  assert.equal(w.RouteRecall.length,788);
  $('#pageWord').value='ＩＴ审计风险';$('#pageWord').dispatchEvent(new w.Event('input'));
  assert(!$('.recallReply').open);$('.recallReply summary').click();assert($('.recallReply').open);
  const first=$('.recallPin').dataset.retry;
  assert(/^8[23]\/3\.2\.1$/.test(first));
  $('.recallPin').click();assert.equal($('.recallPin').getAttribute('aria-pressed'),'true');
  if(!local)assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.offline.pages.1.retry')),{[first]:true});
  $('#nextRecall').click();assert(!$('.recallReply').open);assert.notEqual($('.recallPin').dataset.retry,first);
  go('#pages/retry');assert.equal($('.recallPin').dataset.retry,first);
  assert.equal($('.recallFlip a').hash,'#study/'+first);
  go('#study/'+first);assert.equal($('.recallPin').getAttribute('aria-pressed'),'true');
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
  assert.equal($('.recallLinks>a').hash,'#pages/retry');
  go('#pages/retry');$('.recallPin').click();$('#nextRecall').click();
  assert(!$('.recallPin'));assert($('.pageList').textContent.includes('再练清单还是空的'));
  if(!local)assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.offline.pages.1.retry')),{});
  go('#pages/p/639');
  assert.equal($('.studyRow').hash,'#study/639/21.3');
  $('#pageUnseen').click();assert(!$('.studyRow'));
  go('#pages/chapter/21');assert.equal($('#pageKind').value,'c21');
  go('#zoom');assert.equal(all('.zoomRow').length,788);
  go('#study/114/4.2.1');assert.equal($('.zoomPoint').hash,'#zoom/114');
  go('#zoom/114');assert($('.lensCanvas'));assert($('.zoomCheck details p').textContent.includes('复'));
  assert.equal($('.caseOrigin a').hash,'#study/114/4.2.1');
  assert($('.caseOrigin a:nth-child(2)').getAttribute('href').startsWith('index.html#film/'));
  $('.clipToggle').click();
  go('#zoom/chapter/4');assert($('.zoomRow[href="#zoom/114"]').classList.contains('clipSeen'));
  if(!local)assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.offline.pages.1.closeups')),{'114':true});
  go('#study/239/8.1.3');assert.equal($('.zoomPoint').hash,'#zoom/239-8.1.3');
  go('#zoom/239-8.1.3');assert.equal($('.caseOrigin a').hash,'#study/239/8.1.3');
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');$('.clipToggle').click();
  go('#zoom/239');assert.equal($('.caseOrigin a').hash,'#study/239/8.1.4');
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
  go('#zoom/239-8.1.3');assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
  if(!local)assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.offline.pages.1.closeups')),{'114':true,'239-8.1.3':true});
  go('#zoom/q/GB%2FT%2037740');assert.equal($('.zoomRow').hash,'#zoom/727');
  go('#zoom/727');$('.caseFigure').click();assert($('.conceptExplanation.current'));
  assert.deepEqual(errors,[]);w.close()
 }
 console.log('单文件按页推演通过。合书回想、再练清单、按页、章、集找题，正课锚点、三步动画、解释、观看记录与受限存储正常。')
}
function run(){
 if(process.argv.includes('--repairs')){
   for(const id of ['FILMS','stage_films(1)','stage_films(10)']){
     const page=openPage(generated(id));corrections(page,id==='FILMS');page.close()
   }
   console.log('离线合集中两道课后题的 304 个补讲分支及首尾阶段包已通过。');return
 }
 const html=generated('FILMS'),{w,$,all,v,films,stages,close,key,event}=openPage(html);
 assert($('a[href="按顺序看全套.html"]'));
 assert($('a[href="贯通练习.html"]'));
 assert($('a[href="按页推演.html"]'));assert($('a[href="分步精讲.html"]'));assert($('a[href="动手推演.html"]'));assert($('a[href="章末解题.html"]'));
 if(process.argv.includes('--sequence')){sequenceTest(html);close();console.log('离线连播测试通过');return}
 assert.equal(films.length,76);assert.equal(stages.length,11);
 assert.equal($('#name').textContent,'第 01 集　从二十分钟到五分钟');
 assert.equal($('#prev').disabled,true);
 let pieces=0,cc=0,terms=0,movies=0;
 const cases=JSON.parse($('#data').textContent).cases;
 for(const [i,f] of films.entries()){
  if(i)$('#next').click();
  assert.equal($('#name').textContent,'第 '+f.id+' 集　'+f.title);
  assert.equal($('#open').getAttribute('href'),'视频/'+f.id+'.mp4');
  assert.equal($('#srt').getAttribute('href'),'字幕/'+f.id+'.srt');
  assert.equal(v.getAttribute('src'),'视频/'+f.id+'.mp4');
  assert.equal($('#labEpisode').hidden,+f.id>75);
  assert.equal($('#labEpisode').getAttribute('href'),+f.id>75?null:'动手推演.html#lab/'+f.id);
  assert.equal($('#explainEpisode').hidden,+f.id>74);
  assert.equal($('#explainEpisode').getAttribute('href'),+f.id>74?null:'分步精讲.html#details/'+f.id);
  assert.equal($('#studyEpisode').hidden,+f.id>74);
  assert.equal($('#studyEpisode').getAttribute('href'),+f.id>74?null:'按页推演.html#pages/'+f.id);
  assert.equal($('#select').value,String(f.stage));
  assert.equal(all('#courses a').length,films.filter(a=>a.stage===f.stage).length);
  assert.equal($('#courses .selected b').textContent,f.title);
  assert.equal(all('.segment').length,f.parts.length);
  assert.equal(all('#subtitleList .cue').length,f.subs.length);
  for(const [j,node] of all('.segment').entries()){
   node.click();assert.equal(v.currentTime,f.parts[j].t);assert(node.classList.contains('current'));pieces++
  }
  const cues=all('#subtitleList .cue');for(const j of [0,Math.floor(cues.length/2),cues.length-1]){
    cues[j].click();assert.equal(v.currentTime,f.subs[j][0]);assert(cues[j].classList.contains('active'))
  }
  cc+=f.subs.length;
  all('#choices button')[(f.exam.answer+1)%3].click();assert($('.wrong'));assert($('.right'));assert(!$('#why').hidden);
  $('#retry').click();all('#choices button')[f.exam.answer].click();
  assert(!$('.wrong')&&$('#why').textContent.includes(f.exam.why));assert($('#why a'));
  assert.equal(all('#termItems section').length,f.terms.length);
  const termLinks=all('#termItems .conceptTerm');
  assert.equal(termLinks.length,f.terms.length);
  assert.deepEqual(all('#moreCases .caseMini a').map(a=>a.hash),cases.filter(row=>row.film.id===f.id).map(row=>'#case/'+row.key));
  const shortLinks=all('#paired .conceptRow').map(a=>a.hash);movies+=shortLinks.length;
  assert.equal($('#clipEntry a').hash,shortLinks[0]);
  for(const [j,a]of all('#termItems a:not(.conceptTerm)').entries()){
    const g=f.terms[j];assert.equal(a.hash,'#film/'+f.id+'/'+g.t);assert(a.parentElement.textContent.includes(g.body));
    const parts=termLinks[j].hash.split('/');
    assert.equal(+parts[2],g.id);assert(shortLinks.includes(parts.slice(0,2).join('/')));
    terms++
  }
  const z=f.variant;
  assert.equal($('.variant h3').textContent,z.question);assert.equal(all('.varyOption').length,3);
  assert(!$('.variant .clipStill'));all('.varyOption')[z.answer].click();assert($('.variant .isAnswer'));assert($('.varyCanvas'));
  if(f.id==='01'){
    $('.variant .clipStill').click();assert($('.stillDialog[open] .stillPane svg'));assert(v.paused);
    $('.variant [data-still="next"]').click();assert.equal($('.stillRead h2').textContent,z.film.nodes[0].steps[1].title);
    $('[data-still="play"]').click();assert.equal($('.varyPlay').getAttribute('aria-pressed'),'true')
  }
  all('.varySteps button')[3].click();assert.equal(all('.varySteps button')[3].getAttribute('aria-pressed'),'true');
  assert.equal(JSON.parse(w.localStorage.getItem(key)).transfers[f.id],z.answer);
  $('.varyLinks button').click();assert.equal(v.currentTime,f.parts.find(p=>p.c===z.key).t);
 }
 assert.equal(movies,189);assert.equal(terms,537);assert.equal(pieces,509);assert.equal(cc,9039);
 assert($('#next').disabled);
 v.e=true;v.dispatchEvent(event('ended'));assert.equal($('#progress').value,1);
 v.e=false;$('#auto').checked=true;$('#prev').click();
 v.e=true;v.dispatchEvent(event('ended'));assert($('#name').textContent.startsWith('第 75 集'));
 v.e=false;$('#prev').click();v.e=true;v.dispatchEvent(event('ended'));assert($('#name').textContent.startsWith('第 75 集'));v.e=false;
 $('#find').click();$('#query').value='10.7.2';$('#query').dispatchEvent(event('input'));
 const found=$('#results a');assert(found.textContent.includes('10.7.2'));found.click();
 assert($('#name').textContent.includes('23 集'));assert(!$('#dialog').open);
 assert.equal(v.currentTime,films[22].parts.find(p=>p.c==='10.7.2').t);
 $('#find').click();$('#query').value='ＲＢＳ';$('#query').dispatchEvent(event('input'));
 const termsFound=all('#results a').slice(0,2);
 assert(termsFound[0].textContent.includes('资源分解结构'));assert(termsFound[1].textContent.includes('风险分解结构'));
 termsFound[1].click();assert.equal(v.currentTime,films[29].terms.find(t=>t.name==='RBS').t);
 $('#find').click();$('#query').value='查不到的词 99999';$('#query').dispatchEvent(event('input'));assert(!$('#results a'));$('#close').click();
 $('#select').value='1';$('#select').dispatchEvent(event('change'));
 $('#courses a').click();assert(v.src.includes('01.mp4'));v.currentTime=33.91;v.dispatchEvent(event('pause'));
 const saved=w.localStorage.getItem(key);close();
 const savedDom=openPage(html,'',saved);
 assert.equal(savedDom.v.currentTime,33.91);savedDom.close();
 const local=openPage(html,'#unit/10.7.2',null,true);
 assert(local.v.src.includes('23.mp4'));assert(local.$('#playNote').textContent.includes('进度'));
 local.v.dispatchEvent(local.event('error'));assert(!local.$('#warning').hidden);
 local.close();
 const retry=openPage(html,'#change/09');assert(retry.v.src.includes('09.mp4'));assert(!retry.$('.varyCanvas'));retry.close();
 const timed=openPage(html,'#film/13/17.6');assert.equal(timed.v.currentTime,17.6);
 timed.v.r=0;
 timed.$('#next').click();timed.$('#next').click();
 assert.equal(timed.v.getAttribute('src'),'视频/15.mp4');
 timed.v.r=1;timed.v.dispatchEvent(timed.event('loadedmetadata'));assert.equal(timed.v.currentTime,0);
 timed.close();
 lenses(html);sequenceTest(html);
 if(process.argv.includes('--lens')){console.log('MP4 合集中的概念辨析入口、页内跳转与回看检查通过');return}
 const merged=[],segments=[],extra=[];
 for(let i=1;i<=10;i++){
  const subset=openPage(generated('stage_films('+i+')'),'#film/98/0');
  assert(!subset.$('a[href="贯通练习.html"]'));
  assert(!subset.$('a[href^="章末解题.html"]'));assert(!subset.$('a[href^="动手推演.html"]'));assert(!subset.$('#labEpisode'));
  assert(!subset.$('a[href^="分步精讲.html"]'));
  assert(!subset.$('a[href^="按页推演.html"]'));assert(subset.$('#studyEpisode').hidden);
  const {films,stages,$}=subset;
  assert.equal(stages.length,i<10?1:2);
  assert.equal($('#name').textContent,'第 '+films[0].id+' 集　'+films[0].title);
  assert($('#prev').disabled);
  corrections(subset);
  $('header a[href="#concepts"]').click();
  assert.equal(subset.all('#conceptStage option').length,stages.length+1);
  const micro=subset.all('#lensPage .conceptRow');
  assert(micro.length);segments.push(...micro.map(a=>a.hash));
  micro.at(-1).click();assert($('.lensCanvas'));
  assert.equal($('.lensMove .primary').hash,'#film/'+films.at(-1).id);
  $('.lensMove .primary').click();assert($('#screening').hidden);assert($('#name').textContent.includes(films.at(-1).title));
  $('header a[href="#cases"]').click();
  assert.equal(subset.all('#conceptStage option').length,2);
  const current=subset.all('#lensPage .caseRow');
  assert(current.length);extra.push(...current.map(a=>a.hash));
  current.at(-1).click();assert($('.caseQuestion details'));
  assert.equal($('.lensMove .primary').hash,'#film/'+(i===10?'74':films.at(-1).id));
  $('.caseOrigin a').click();assert($('#screening').hidden);
  merged.push(...films.map(f=>f.id));subset.close()
 }
 assert.deepEqual(extra,cases.map(r=>'#case/'+r.key));
 assert.deepEqual(merged,films.map(f=>f.id));assert.deepEqual(segments,Array.from({length:189},(_,i)=>"#concept/"+String(i+1).padStart(3,"0")));
 console.log('本地影片目录通过 76 集、509 个章节、9,039 条字幕、189 段辨析、191 段追问、537 个术语与十个阶段包的路由、选集、答题、续看和检索检查。')
}
if(!process.argv.slice(2).length||process.argv.includes('--overview'))overviewTest();
if(!process.argv.slice(2).length||process.argv.includes('--fieldwork'))fieldworkTest();
if(!process.argv.slice(2).length||process.argv.includes('--lab'))labTest();
if(!process.argv.slice(2).length||process.argv.includes('--explain'))detailTest();
if(!process.argv.includes('--lab')&&!process.argv.includes('--explain')&&!process.argv.includes('--fieldwork')&&!process.argv.includes('--overview')){
 if(!process.argv.includes('--pages')&&!process.argv.includes('--repairs'))relayTest();
 if(!process.argv.includes('--relay')&&!process.argv.includes('--repairs'))pageTest();
 if(!process.argv.includes('--relay')&&!process.argv.includes('--pages'))run()
}
