'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
function check(cases=false){
const html=execFileSync('python3',['-B','-c','from package import *;import sys;sys.stdout.buffer.write(short_page(short_plan(False,'+(cases?'True':'False')+')))'],{cwd:__dirname,maxBuffer:5e6,encoding:'utf-8'});
function load(hash,delay=false){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>errors.push(e));
  const dom=new JSDOM(html,{url:'file:///open/index.html#'+hash,runScripts:'outside-only',virtualConsole:vc});
  const w=dom.window,d=w.document,$=q=>d.querySelector(q),all=q=>Array.from(d.querySelectorAll(q));
  const data=JSON.parse($('#catalogue').textContent),v=$('video');
  const event=s=>new w.Event(s);
  postcss.parse($('style').textContent);
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  v.isPaused=true;v.ready=delay?0:1;
  Object.defineProperties(v,{
    paused:{get(){return this.isPaused}},
    readyState:{get(){return this.ready}},
    currentTime:{get(){return this.at||0},set(t){assert(t>=0&&Number.isFinite(t));this.at=t}}
  });
  v.play=()=>{v.isPaused=false;v.dispatchEvent(event('play'));return Promise.resolve()};
  v.pause=()=>{v.isPaused=true;v.dispatchEvent(event('pause'))};
  v.load=()=>{v.at=0;v.currentFile=v.getAttribute('src')};
  w.eval(all('script').at(-1).textContent);
  return {data,$,all,v,event,fire:s=>v.dispatchEvent(event(s)),close(){w.close();assert.deepEqual(errors,[])},w};
}
const slug=cases?'case':'concept';
const {data,$,all,v,event,fire,close,w}=load(slug+'s/1');
assert.equal(data.length,10);
const rows=data.flatMap(s=>s.items),url=(q,id)=>'#'+slug+'/'+q.key+(id?'/'+id:'');
assert.equal(rows.length,cases?191:189);
assert.equal($('#stage').options.length,cases?11:12);
assert.equal(all('#hits a').length,cases?9:8);
assert($('#prev').disabled);assert($('#title').textContent.includes(cases?'等候':'刷卡'));
assert(!(html.includes('__SHORTS__')||html.includes('http:')||html.includes('https:')));
assert(!$('#advance').checked);
assert.equal($('#direct').getAttribute('href'),data[0].file+'#t=0');
function select(id){$('#stage').value=id;$('#stage').dispatchEvent(event('change'))}
function type(q){$('#query').value=q;$('#query').dispatchEvent(event('input'))}
const loc=()=>w.location.hash;
let evs;
if(cases){
 type('第 639 页');assert.equal(all('#hits a').length,3);
 type('提高折现率试算');assert.equal(all('#hits a').length,1);
 assert.equal($('#hits a').hash,'#case/188/3');$('#hits a').click();
 evs=rows[187].steps[2];
 assert.equal(v.currentTime,evs.at+.34);assert.equal($('#steps [aria-current] b').textContent,evs.name);
 assert(!$('#challenge').hidden);
}else{
assert($('#challenge').hidden);
type('ＰＶ');
assert.equal($('#stage').value,'0');
const ev=rows.find(r=>r.terms.includes(220));
assert.equal(ev.key,'144');
assert(all('#hits a').some(a=>a.hash===url(ev,220)));
all('#hits a').find(a=>a.hash===url(ev,220)).click();
assert.equal(loc(),url(ev,220));
assert.equal($('#steps [aria-current] b').textContent,'PV');
assert($('#steps [aria-current]').textContent.includes('50%'));
assert(!$('#steps [aria-current]').textContent.includes('undefined'));
evs=ev.steps.find(s=>s.term===220);
assert.equal(v.currentTime,evs.at+.34);
assert.equal($('#direct').getAttribute('href'),v.currentFile+'#t='+(evs.at+.34));
type('11.6.2');assert(all('#hits a').some(a=>a.hash.startsWith('#concept/144')));
type('36 ÷ 33');assert($('#hits a'));
}
type('剪辑留白 <img src=x>');assert(!$('#hits a'));assert.equal(all('#hits img').length,0);
$('#clear').click();
assert.equal(all('#hits a').length,rows.length);
let count=0,terms=0;
for(const s of data){
  select(s.id);assert.equal(v.currentFile,s.file);
  assert.equal(all('#hits a').length,s.items.length);
  for(const [i,q] of s.items.entries()){
    all('#hits a')[i].click();
    assert.equal(loc(),url(q));assert.equal(v.currentTime,q.at);
    assert.equal($('#hits [aria-current]').hash,loc());
    assert.equal($('#direct').getAttribute('href'),s.file+'#t='+q.at);
    assert($('#meta').textContent.includes(q.lesson));
    assert.equal($('#wide .detail span').textContent,q.why);
    if(cases){
      assert($('#meta').textContent.includes('第 '+q.page+' 页'));assert.equal($('#question').textContent,q.ask);
      assert(!$('#challenge details').open);$('#challenge summary').click();
      assert($('#challenge details').open);assert.equal($('#answer').textContent,q.answer)
    }
    assert.equal(all('#steps button').length,q.steps.length);
    for(const [idx,b]of q.steps.entries()){
      all('#steps button')[idx].click();assert(v.paused);
      assert.equal(loc(),url(q,b.term));
      assert.equal(v.currentTime,b.at+.34);
      assert.equal($('#steps [aria-current] b').textContent,b.name);
      assert($('#steps [aria-current] small').textContent.includes(b.cause));
      assert.equal($('#steps [aria-current] .detail span').textContent,b.text);
      fire('seeked');assert.equal(loc(),url(q,b.term));
      if(b.term)terms++;count++
    }
    $('#wide').click();assert.equal(v.currentTime,q.recap+.34);
    assert($('#wide').hasAttribute('aria-current'));
    $('#again').click();assert(!v.paused);assert.equal(v.currentTime,q.at);assert.equal(loc(),url(q));
    v.currentTime=q.end-.1;fire('timeupdate');assert(v.paused);
    assert.equal(v.currentTime,q.end-.37);
    assert.equal($('#next').disabled,q===rows.at(-1));
  }
}
assert.equal(count,cases?652:557);assert.equal(terms,cases?652:537);
if(!cases){
select('11');assert.equal($('#stage').value,'11');
assert.equal(all('#hits a').length,rows.filter(q=>q.episode==='76').length);
const required=rows.findLast(q=>q.episode==='75');
$('#prev').click();assert.equal(loc(),url(required));
$('#advance').checked=true;
v.play();v.currentTime=required.end-.1;fire('timeupdate');assert(v.paused);assert.equal(loc(),url(required));
$('#next').click();assert($('#meta').textContent.includes('选修'));
}else $('#advance').checked=true;
select('01');v.play();
v.currentTime=rows[0].end+.1;fire('timeupdate');
assert(!v.paused);assert.equal(loc(),url(rows[1]));
v.currentTime=rows[cases?8:7].at+5;fire('seeked');assert.equal(loc(),url(rows[cases?8:7]));
v.currentTime=rows[cases?8:7].end-.1;fire('timeupdate');assert(v.paused);
$('#next').click();assert.equal(v.currentFile,data[1].file);assert.equal(v.currentTime,0);
fire('error');assert(!$('#trouble').hidden);
$('#prev').click();assert.equal(v.currentFile,data[0].file);assert($('#trouble').hidden);
close();
const a=load(cases?'case/188/3':'concept/144/220',true);
assert.equal(a.v.currentTime,0);a.v.ready=1;a.fire('loadedmetadata');assert.equal(a.v.currentTime,evs.at+.34);
assert.equal(a.$('#steps [aria-current] b').textContent,evs.name);a.close();
const b=load(slug+'/951/7');assert.equal(b.v.currentFile,data[0].file);assert.equal(b.v.currentTime,0);b.close();
if(!cases){
const c=load('concepts/11');assert.equal(c.v.currentFile,data[9].file);assert(c.$('#meta').textContent.includes('选修'));c.close();
console.log('离线辨析页通过 189 段、537 个术语及 557 个步骤的定位和文字核对。筛选、重播、跨阶段跳转、选修前停播、延迟加载和缺片提示正常。');
}else console.log('离线追问页通过 191 段、652 个步骤、讲解与练习、页码检索、跳转和异常回退检查。')
}
check();
check(true);
