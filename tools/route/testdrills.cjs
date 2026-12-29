'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
const html=execFileSync('python3',['-B','-c','from package import *;import sys;sys.stdout.buffer.write(drill_page(drill_plan()))'],{cwd:__dirname,maxBuffer:5e6,encoding:'utf-8'});
function load(hash,delay=false){
  const vc=new VirtualConsole(),errors=[];
  vc.on('jsdomError',e=>errors.push(e));
  const dom=new JSDOM(html,{url:'file:///open/index.html#'+hash,runScripts:'outside-only',virtualConsole:vc});
  const w=dom.window,d=w.document,$=q=>d.querySelector(q),all=q=>Array.from(d.querySelectorAll(q));
  const data=JSON.parse($('#problems').textContent),v=$('video');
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
const {data,$,all,v,event,fire,close,w}=load('01');
assert.equal(data.length,10);assert.equal(all('#stage option').length,10);
const items=data.flatMap(s=>s.items);
assert.equal(items.length,76);
assert($('#prev').disabled&&!$('#next').disabled);
for(const s of data){
  $('#stage').value=s.id;$('#stage').dispatchEvent(event('change'));
  assert.equal(all('.list a').length,s.items.length);
  assert.equal(v.currentFile,s.file);
  for(const [idx,q]of s.items.entries()){
    all('.list a')[idx].click();
    assert.equal($('.list a[aria-current]').hash,'#'+q.id);
    assert.equal($('#field').textContent,q.question);
    assert.deepEqual(all('#choices li').map(l=>l.textContent),q.options);
    assert($('#key').textContent.includes(q.options[q.answer]));
    assert.deepEqual(all('#reasons li').map(l=>l.textContent),q.steps);
    assert.equal($('#takeaway').textContent,q.why);
    assert.equal(v.currentTime,q.at);
    assert.equal($('#direct').getAttribute('href'),s.file+'#t='+q.at);
    assert(!$('details').open);$('details').open=true;
    $('#again').click();assert(!v.paused);assert(!$('details').open);
    v.currentTime=q.end-.2;fire('timeupdate');assert(v.paused);
    assert.equal(v.currentTime,q.end-.38);
    assert.equal($('#next').disabled,q.id==='76');
  }
}
$('#prev').click();assert($('#title').textContent.includes('75'));
$('#advance').checked=true;
v.play();v.currentTime=items[74].end-.1;fire('timeupdate');assert(v.paused);assert($('#title').textContent.includes('75'));
$('#next').click();assert($('#title').textContent.includes('选修'));
$('#stage').value='01';$('#stage').dispatchEvent(event('change'));
v.play();v.currentTime=items[0].end+.1;fire('timeupdate');
assert(!v.paused);assert($('#title').textContent.includes('02'));
v.currentTime=items[4].at+4;fire('seeked');assert($('#title').textContent.includes('05'));
$('#next').click();assert.equal(v.currentFile,data[1].file);assert.equal(v.currentTime,0);
fire('error');assert(!$('#trouble').hidden);
$('#prev').click();assert.equal(v.currentFile,data[0].file);assert($('#trouble').hidden);
close();
const a=load('23',true);assert.equal(a.v.currentFile,data[3].file);
assert.equal(a.v.currentTime,0);a.v.ready=1;a.fire('loadedmetadata');assert.equal(a.v.currentTime,items[22].at);a.close();
const b=load('98');assert.equal(b.v.currentFile,data[0].file);assert.equal(b.v.currentTime,0);b.close();
console.log('独立练习页通过 76 题定位、选项、文字解释、重播、自动停播、跨阶段换片以及延迟加载检查。');
