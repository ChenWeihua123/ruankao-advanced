'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const {canvas}=require('./runG.cjs');
const target=path.resolve(__dirname,'../../classroom')+path.sep,read=f=>fs.readFileSync(path.join(target,f),'utf8');
const text=read('index.html');
const vc=new VirtualConsole(), errors=[],extra=[],consoleErrors=[];
vc.on('jsdomError',e=>{console.error(e);errors.push(e)});
vc.on('error',e=>{console.error(e);consoleErrors.push(e)});
const dom=new JSDOM(text,{url:'https://class.example.org/index.html',runScripts:'outside-only',virtualConsole:vc,pretendToBeVisual:true});
const win=dom.window,doc=win.document;
win.scrollTo=()=>{};win.HTMLElement.prototype.scrollIntoView=function(){};
let event=type=>new win.Event(type,{bubbles:true});
win.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};
win.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};
win.Path2D=canvas.Path2D;win.ImageData=canvas.ImageData;
const canvasStore=new WeakMap();
win.HTMLCanvasElement.prototype.getContext=function(k,opts){
 if(!canvasStore.has(this))canvasStore.set(this,canvas.createCanvas(this.width,this.height));
 return canvasStore.get(this).getContext(k)
};
let autoplayCount=0;
const media=win.HTMLMediaElement.prototype;
Object.defineProperties(media,{
 paused:{get(){return !this.fakeOn}},
 readyState:{get(){return this.fready??1}},
 currentTime:{get(){return this.tm||0},set(s){assert(s>=0);this.tm=s;this.dispatchEvent(event('seeked'))}}
});
media.play=function(){this.fakeOn=true;autoplayCount++;this.dispatchEvent(event('playing'));return Promise.resolve()};
media.pause=function(){if(!this.fakeOn)return;this.fakeOn=false;this.dispatchEvent(event('pause'))};
media.load=function(){this.dispatchEvent(event('loadedmetadata'))};
const doJs=(f)=>win.eval(read(f)+'\n//# sourceURL='+f);
doc.head.append=function(s){
 let url=new URL(s.src);
 assert(url.pathname.startsWith('/data/ch'));assert(!url.search);
 doJs(url.pathname.slice(1));s.onload?.()
};
const $=s=>doc.querySelector(s), $$=s=>Array.from(doc.querySelectorAll(s)),
act=(a,k='')=>'[data-a="'+a+'"]'+(k?'[data-key="'+k+'"]':''),
click=s=>{const e=typeof s==='string'?$(s):s;assert(e,'missing '+s);e.click()},
set=(s,x,e='input')=>{let el=$(s);assert(el,s);el.value=x;el.dispatchEvent(event(e))};
const saved=()=>JSON.parse(win.localStorage.getItem('zx-mg-class-v1')||'{}');
const after=()=>new Promise(ok=>setImmediate(ok));
async function route(hash){
 win.history.replaceState(null,'',hash);
 win.dispatchEvent(new win.Event('hashchange'));
 await after();await after();
 assert(!$('.load:not([hidden])'),$('.load:not([hidden])')?.textContent||hash);
 assert(!$('main').textContent.includes('[object Object]'),'escaped object on '+hash)
}
let anomalies=[];
function clean(id,where){
 const chunk=[$('#notesBody'),$('.crumb'),$('#sidebody'),$('.video-title'),$('#segments')].filter(Boolean).map(e=>e.innerHTML).join('');
 const res=chunk.match(/.{0,31}(?:undefined|Infinity|(?:\W)NaN|\[object [^\]]+\]).{0,34}/);
 if(res)anomalies.push([id,where,res[0]])
}
async function main(){
 for(const f of ['library','motion','lecture'])doJs(f+'.js');
 const C=win.COURSE;
 const units=C.chapters.flatMap(ch=>ch.units),byC=new Map(units.map(u=>[u.c,u]));
 const testAll=process.argv.includes('all');
 const strict=process.argv.includes('release');
 const routeHome=process.env.PM_ROUTE_TEST_URL || '../web/route/index.html';
 assert($$('.heroactions a').some(a=>a.getAttribute('href')===routeHome));
 assert.equal(units.length,429);assert.equal(byC.size,429);assert.equal(C.outline.length,271);
 assert.equal($$('.chapcard').length,26);
 assert($('h1').textContent.includes('从入门到精通'));
 assert(!$('#main').innerHTML.includes('undefined'));
 for(const x of $$('img'))assert(fs.existsSync(path.join(target,x.getAttribute('src'))));
 const allLinks=new Set();
 function checkLinks(container){
  for(const el of container.querySelectorAll('a[href^="#learn/"]')){
   let [k,id,at,go]=el.getAttribute('href').split('/');
   assert(byC.has(id),id);
   assert(!at||at==='resume'||Number(at)>=0&&Number(at)<byC.get(id).b-byC.get(id).start);
   allLinks.add(id)
  }
 }
 checkLinks($('#main'));
 click(act('compact'));assert($('#shelf').classList.contains('linear'));
 click(act('filter')+'[data-val="2"]');assert.equal($$('.chapcard').length,10);
 click(act('cards'));click(act('filter')+'[data-val="0"]');
 click('.chapcard .cmeta button');assert($('#modal').open);click(act('cancel'));
 click(act('tone'));assert.equal(doc.documentElement.dataset.theme,'light');
 click(act('tone'));assert.equal(doc.documentElement.dataset.theme,'dark');
 click(act('tone'));assert.equal(doc.documentElement.dataset.theme,'auto');
 click(act('search'));set('#seek','10.7.2');
 assert($('#results a')?.hash.includes('10.7.2'));click(act('find','cc'));set('#seek','关键路径');assert($$('#results .ccmatch').length>0);
 let link=$('#results a').hash;click(act('cancel'));
 await route(link);assert.equal($('#sound').paused,false);click('#playpause');assert($('#sound').paused);
 await route('#outline');assert.equal($$('#omap details').length,271);checkLinks($('#omap'));
 set('#sq','国家');set('#sq','');set('#sg','10','change');assert($$('#omap details').length>0);
 await route('#outline/1.1.1');assert($('#omap details').open);assert($('#omap details').id.endsWith('1.1.1'));
 await route('#learn/1.1.1/0/go');
 const u=units[0],voice=$('#sound');assert(voice&&!voice.paused);
 click('#cc');assert.equal($('#cc').getAttribute('aria-pressed'),'false');click('#cc');
 set('#vol','0.35');assert.equal(voice.volume,.35);click('#mute');assert(voice.muted);click('#mute');assert(!voice.muted);
 set('#rate','1.5','change');assert.equal(voice.playbackRate,1.5);
 set('#timeline','10200');assert(Math.abs(voice.currentTime*1000-u.start-10200)<=10);
 click(act('side','cc'));let line=$$('.ccrow')[3];let when=Number(line.dataset.at);assert(line);
 click(line);assert.equal(voice.currentTime,when/1000);assert(line.classList.contains('active'));assert.equal($('#spokenCC').textContent,line.lastElementChild.textContent);
 click('#playpause');assert(voice.paused);
 click(act('side','note'));set('#note','复习 <script> 的边界。');click(act('stamp'));assert($('#cuechips button'));assert(saved().note[u.c].includes('['));
 click(act('star'));assert.equal(saved().stars[u.c],true);
 click(act('under','quiz'));const correct=C.correct[u.c];let bad=(correct+1)%$$('#choice .choices button').length;
 click($$('#choice .choices button')[bad]);assert($('.miss'));assert.equal(saved().self[u.c],bad);
 click('#playpause');assert(!voice.paused);voice.currentTime=u.b/1000;voice.dispatchEvent(event('timeupdate'));assert.equal(saved().progress[u.c].done,true);assert(voice===$('#sound')&&!voice.paused);
 assert(win.location.hash.endsWith(units[1].c),'continued '+win.location.hash);
 click('#playpause');
 await route('#my');click(act('mytab','wrong'));assert($('.mylist .unitrow a').hash.endsWith(u.c));
 click(act('mytab','notes'));assert(!$('.mylist script'));assert($('.mylist').textContent.includes('<script>'));
 await route('#learn/1.1.1/9000');assert.equal($('#sound').currentTime,(u.start+9000)/1000);
 click(act('under','quiz'));click(act('resetone'));assert(!$('.miss'));click($$('#choice .choices button')[correct]);assert($('.right'));
 click(act('side','menu'));
 let n=0,steps=0,tabs=0,cucs=0;
 for(const ch of C.chapters){
  const num=ch.n;
  const audio='voice/ch'+String(num).padStart(2,'0')+'.m4a';
  if(strict)assert(fs.existsSync(target+audio),audio);
  for(const [j,unit] of ch.units.entries()){
   if(!testAll&&j>0&&j<ch.units.length-1)continue;
   const c=unit.c;
   await route('#learn/'+c+'/0');
   let session=win.SESSIONS[num],book=session.book,p=book.steps.filter(x=>x.c===c),lesson=session.lesson[c];
   assert($('#sound').src.endsWith(audio),audio);
   assert.equal($('#sidebody .active a')?.hash,'#learn/'+c);
   assert.equal($$('#sidebody .unitrow').length,ch.units.length);
   assert.equal($('#timeline').max,String(unit.b-unit.start));
   assert.equal($$('#segments .segpart').length,p.length);
   assert(lesson.explain.length>3,c+' no explanation');
   assert.equal($$('#notesBody .choices button').length>=0,true);
   checkLinks($('#sidebody'));clean(c,'page');
   click(act('under','guide'));clean(c,'guide');assert($('.read-block'),c);
   assert($$('#notesBody a').some(a=>a.getAttribute('href')===routeHome+'#unit/'+c&&a.rel.includes('noopener')),c+' 项目课链接');
   for(const el of Array.from($$('#notesBody .casebox .stamp'))){
    let x=Number(el.dataset.at);assert(x>=unit.start&&x<unit.b,'clip outside '+c)
   }
   if($(act('under','detail'))){click(act('under','detail'));clean(c,'detail');tabs++}
   click(act('under','quiz'));clean(c,'quiz');assert($('#choice'),c);
   assert.equal($$('.choices button').length,lesson.check[1].length);
   if(!j){click($$('.choices button')[C.correct[c]]);assert($('.right'));click(act('resetone'))}
   click(act('side','cc'));
   const captions=p.flatMap(t=>t.q);
   assert.equal($$('.ccrow').length,captions.length);
   assert.equal(C.cc[c].length,captions.length);
   assert(captions.every(([start,end,a],i)=>C.cc[c][i][0]===start-unit.start&&C.cc[c][i][1]===a&&start>=unit.start&&end<=unit.b&&end>start));
   assert.equal($('#spokenCC').textContent,captions[0][2]);
   for(const step of (testAll?p:[p.at(-1)])){
    let range=Math.max(0,Math.min(unit.b-1,Math.floor(step.a+(step.b-step.a)*.66))-unit.start);
    set('#timeline',range);
    assert($('#segment'+step.a)?.classList.contains('active'),c+' '+step.k);
    assert.equal($('.ccrow.active span').textContent,$('#spokenCC').textContent);
    steps++
   }
   click(act('side','menu'));n++;cucs+=captions.length;
  }
  if(global.gc)global.gc();
  if(testAll)console.log(num,n,steps,cucs,anomalies.length,errors.length)
 }
 await route('#lab');
 const labLinks=$$('.lab-index a').map(a=>a.hash);
 assert.equal(labLinks.length,35);assert.equal(new Set(labLinks).size,35);
 let labrefs=0;
 for(const h of labLinks){
  await route(h);
  let name=$('.labtop h2').textContent;
  const a=$('.labtop a'),out=$('.results');
  assert(name.length&&a&&out);
  let [k,id,at,go]=a.hash.split('/');
  assert(byC.has(id)&&go==='go'&&Number(at)>=0&&Number(at)<byC.get(id).b-byC.get(id).start);
  let initial=out.innerHTML;
  for(let input of $$('input[data-var]')){
   let min=+input.min,max=+input.max;
   for(let v of [min,max]){
    input.value=v;input.dispatchEvent(event('input'));
    assert.equal(Number(input.value),v);
    assert(!/NaN|undefined|Infinity|\[object /.test(out.innerHTML),h);
   }
  }
  let test=$('.labthought details');
  click('.labthought summary');assert(test.open);click(act('labreset'));assert(!test.open);
  assert.equal(out.innerHTML,initial);
  await route(a.hash);
  assert(Math.abs($('#sound').currentTime*1000-(byC.get(id).start+(+at)))<1.1);
  click(act('under','math'));
  const i=$$('.labbox').find(t=>t.dataset.id===h.slice(5));assert(i,'missing lab '+h);
  assert.equal(i.querySelector('.results').innerHTML,initial);
  const btn=i.querySelector('[data-a="reviewlab"]');assert.equal(+btn.dataset.at,byC.get(id).start+(+at));
  click(btn);assert(Math.abs($('#sound').currentTime*1000-(+btn.dataset.at))<1.1);
  labrefs++
 }
 console.log('Interactive exercises',labrefs);
 if(testAll)assert.equal(n,429);
 assert.equal(allLinks.size,429);assert.equal(consoleErrors.length+errors.length,0);
 console.log({n,steps,tabs,cucs,autoplayCount,links:allLinks.size,warnings:anomalies.length});if(anomalies.length)console.log(anomalies.slice(0,5));
 assert.equal(anomalies.length,0);
 dom.window.close()
}
main().catch(e=>{console.error(e.stack);if(anomalies.length)console.log(anomalies.slice(0,4));process.exitCode=1;win.close()})
