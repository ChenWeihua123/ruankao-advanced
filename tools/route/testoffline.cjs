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
function run(){
 const html=generated('FILMS'),{w,$,all,v,films,stages,close,key,event}=openPage(html);
 assert.equal(films.length,76);assert.equal(stages.length,11);
 assert.equal($('#name').textContent,'第 01 集　从二十分钟到五分钟');
 assert.equal($('#prev').disabled,true);
 let pieces=0,cc=0,terms=0;
 for(const [i,f] of films.entries()){
  if(i)$('#next').click();
  assert.equal($('#name').textContent,'第 '+f.id+' 集　'+f.title);
  assert.equal($('#open').getAttribute('href'),'视频/'+f.id+'.mp4');
  assert.equal($('#srt').getAttribute('href'),'字幕/'+f.id+'.srt');
  assert.equal(v.getAttribute('src'),'视频/'+f.id+'.mp4');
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
  for(const [j,a]of all('#termItems a').entries()){
    const g=f.terms[j];assert.equal(a.hash,'#film/'+f.id+'/'+g.t);assert(a.parentElement.textContent.includes(g.body));
    terms++
  }
  const z=f.variant;
  assert.equal($('.variant h3').textContent,z.question);assert.equal(all('.varyOption').length,3);
  all('.varyOption')[z.answer].click();assert($('.variant .isAnswer'));assert($('.varyCanvas'));
  all('.varySteps button')[3].click();assert.equal(all('.varySteps button')[3].getAttribute('aria-pressed'),'true');
  assert.equal(JSON.parse(w.localStorage.getItem(key)).transfers[f.id],z.answer);
  $('.varyLinks button').click();assert.equal(v.currentTime,f.parts.find(p=>p.c===z.key).t);
 }
 assert.equal(terms,537);assert.equal(pieces,509);assert.equal(cc,9039);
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
 const merged=[];
 for(let i=1;i<=10;i++){
  const subset=openPage(generated('stage_films('+i+')'),'#film/98/0');
  const {films,stages,$}=subset;
  assert.equal(stages.length,i<10?1:2);
  assert.equal($('#name').textContent,'第 '+films[0].id+' 集　'+films[0].title);
  assert($('#prev').disabled);
  merged.push(...films.map(f=>f.id));subset.close()
 }
 assert.deepEqual(merged,films.map(f=>f.id));
 console.log('本地影片目录通过 76 集、509 个章节、9,039 条字幕与十个阶段包的路由、选集、答题、续看和检索检查。')
}
run();
