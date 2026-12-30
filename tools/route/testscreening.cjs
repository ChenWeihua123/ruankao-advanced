'use strict';
// 成片文件由 release.py 全验。这里逐一模拟真实的起止帧、跨片切换、缺片与受限存储。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function source(){
 if(process.argv.includes('--final'))return fs.readFileSync(path.resolve(__dirname,'../../exports/小约的项目课/按顺序看全套.html'),'utf8');
 if(process.argv.includes('--scratch'))return fs.readFileSync(path.resolve(__dirname,'../local/route/按顺序看全套.html'),'utf8');
 return execFileSync('python3',['-B','-c',"import sys;from package import screening_files;sys.stdout.buffer.write(screening_files()['按顺序看全套.html'])"],{cwd:__dirname,maxBuffer:12e6,encoding:'utf8'})
}
const html=source();
function open(opts={}){
 const errors=[],vc=new VirtualConsole();
 vc.on('jsdomError',e=>errors.push(e));vc.on('error',e=>errors.push(e));
 const original=opts.local?'file:///course/':'https://local.invalid/';
 const dom=new JSDOM(html,{url:original+'按顺序看全套.html'+(opts.hash||''),runScripts:'outside-only',virtualConsole:vc});
 const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s)),v=$('video');
 const trigger=(el,n)=>el.dispatchEvent(new w.Event(n,{bubbles:true}));
 const {clips,files,frames}=JSON.parse($('#library').textContent);
 const fileList=new Map(files.map(q=>[q.file,q.frames]));
 const script=all('script:not([type])');
 const key='zhixu.pm.screening.1',read=()=>JSON.parse(w.localStorage.getItem(key));
 if(opts.start)w.localStorage.setItem(key,JSON.stringify(opts.start));
 const shared=createCanvas(480,270);
 let framesPainted=0;
 const painter=shared.getContext('2d');
 if(opts.noGraphics)w.HTMLCanvasElement.prototype.getContext=()=>null;
 else{
   w.Path2D=Path2D;
   w.HTMLCanvasElement.prototype.getContext=()=>painter;
   const draw=painter.fillRect.bind(painter);painter.fillRect=(...a)=>{framesPainted++;draw(...a)}
 }
 w.HTMLElement.prototype.scrollIntoView=function(){};
 w.confirm=()=>true;
 let clock=0,raf=null,seq=0,loaded=0,playCount=0;
 Object.defineProperty(w.performance,'now',{value:()=>clock});
 w.requestAnimationFrame=f=>{assert(!raf,'duplicate callback');raf=f;return ++seq};
 w.cancelAnimationFrame=n=>{if(n===seq)raf=null};
 const tick=(s,manual=false)=>{
   const cb=raf;assert(cb,'没有下一帧 '+w.location.hash);raf=null;
   clock+=s*1000;
   if(v.air&&!manual)v.currentTime=Math.min(v.duration,v.currentTime+s*v.playbackRate);
   cb(clock)
 };
 const media=w.HTMLMediaElement.prototype;
 Object.defineProperties(media,{
   readyState:{get(){return this.r||0}},paused:{get(){return !this.air}},
   currentTime:{get(){return this.sec||0},set(t){assert(Number.isFinite(t)&&t>=0);this.sec=t}},
   duration:{get(){return fileList.get(this.getAttribute('src'))/24}}
 });
 media.play=function(){this.air=true;playCount++;trigger(this,'play');return Promise.resolve()};
 media.pause=function(){this.air=false;trigger(this,'pause')};
 media.load=function(){
   this.sec=0;this.r=0;loaded++;
   const src=this.getAttribute('src');assert(fileList.has(src),src);
   if(opts.missing?.(src)){trigger(this,'error');return}
   this.r=1;trigger(this,'loadedmetadata')
 };
 const act=(q,n,val)=>{const el=typeof q==='string'?$(q):q;assert(el,String(q));
   if(val!==undefined)el.value=String(val);
   if(n)trigger(el,n);else el.click()
 };
 const seek=n=>act('#seek','input',n);
 const go=q=>{const hash='#'+q;
   if(opts.local)w.location.hash=hash;else w.history.replaceState(null,'',hash);trigger(w,'hashchange');
   assert.equal(w.location.hash,hash);const clip=clips.find(r=>r.key===q);
   assert.equal($('#title').textContent,clip.title);assert.equal(clip.until-clip.from,+$('#seek').max);
 };
 assert.equal(script.length,2);
 for(const s of script)w.eval(s.textContent);
 if(!opts.noGraphics)assert(w.ConceptArt&&w.PageArt&&w.CaseArt&&w.CheckpointArt&&w.TicketMovie);
 const close=()=>{w.close();assert(!errors.length,errors[0]?.stack)};
 return {w,d,$,all,v,trigger,tick,act,seek,read,clips,files,frames,go,close,errors,stats:()=>({loaded,playCount,framesPainted})}
}
function control(){
 const {w,$,all,v,files,clips,frames,act,go,read,tick,seek,close,stats}=open();
 assert.equal(clips.length,2057);assert.equal(frames,3021873);
 assert.equal(clips.filter(c=>c.origin&&c.id!==c.origin).length,181);
 assert.equal(clips.filter(c=>c.recall).length,2056);
 assert.equal(files.length,230);
 assert.equal(clips.filter(c=>c.key.startsWith('explain/')).length,487);
 assert.equal(clips.filter(c=>c.film).length,1969);
 assert(clips.every(c=>Number.isInteger(c.index)&&files[c.index]?.frames>=c.until));assert.equal(clips.reduce((s,x)=>s+x.cues.length,0),24377);
 assert.equal(all('#stage option').length,12);
 assert.equal($('#title').textContent,clips[0].title);assert.equal(v.getAttribute('src'),'视频/00.mp4');
 assert.equal(+$('#seek').max,3817);assert.equal($('#prev').disabled,true);
 assert(!$('#auto').checked&&$('#think').checked&&!$('#useFiles').checked);
 const styles=postcss.parse($('style').textContent);assert(styles.nodes.length>=60);
 assert(!html.includes('__SCREEN_'));
 act('#auto');act('#cc');act('#play');tick(4.5);
 assert($('#echo').textContent.includes('项目经理'));
 assert.equal(+$('#seek').value,108);
 act('#rate','change','1.5×');tick(2);assert.equal(+$('#seek').value,180);
 act('#play');assert.equal(read().pos,180);
 act('#rate','change','1×');act('#play');tick(500);
 assert.equal($('#play').textContent,'重播');assert.deepEqual(read().seen,['film/00']);
 assert.equal(w.location.hash,'#film/00');assert(!$('#after').hidden);act('#next');
 assert.equal(w.location.hash,'#film/01');assert.equal($('#play').textContent,'播放');
 assert(!$('#sound').hidden);act('#sound');assert(v.muted);act('#sound');assert(!v.muted);
 act('#play');tick(301);assert.equal(w.location.hash,'#concept/001');assert.equal($('#play').textContent,'暂停');
 assert.equal(v.hidden,true);assert.equal($('canvas').hidden,false);
 tick(2);assert.equal(+$('#seek').value,48);act('#play');act('#auto');
 assert(stats().framesPainted>1);
 act('#script summary');$('#script').ontoggle();
 assert.equal(all('#transcript button').length,clips[2].cues.length);
 act(all('#transcript button')[2]);assert.equal(read().pos,Math.ceil(clips[2].cues[2][0]*24));
 act('#jump button');assert.equal(read().pos,0);
 go('study/185/6.2.1');seek(131);
 assert.equal(read().pos,131);assert(!$('#useFiles').checked);
 act('#useFiles');assert.equal(v.hidden,false);assert.equal(+$('#seek').value,131);
 const a=clips.find(r=>r.key==='study/185/6.2.1');assert.equal(v.currentTime,(a.from+131)/24);
 act('#play');tick(3);assert.equal(+$('#seek').value,203);act('#useFiles');
 assert.equal($('#play').textContent,'暂停');assert($('video').hidden);
 tick(2);assert.equal(+$('#seek').value,251);
 act('#play');act('#mark');assert(read().seen.includes(a.key));act('#mark');assert(!read().seen.includes(a.key));
 for(const q of ['change/01','relay/11','solve/21/3']){
   go(q);act('#play');tick(200);
   assert.equal($('#play').textContent,'看解法',q);
   const before=read();assert(!before.seen.includes(q));assert(before.pos>0);
   if(q==='change/01'){assert(!$('#readout').hidden);assert($('#readout pre').textContent.includes('B　'))}
   if(q==='relay/11')assert(v.currentTime<clips.find(r=>r.key===q).until/24);
   act('#play');tick(200);assert.equal($('#play').textContent,'重播',q);assert(read().seen.includes(q));
   act('#play');tick(200);assert.equal($('#play').textContent,'看解法',q);
   act('#think');act('#play');tick(200);assert.equal($('#play').textContent,'重播');act('#think')
 }
 act('#find','input','第333页');
 assert(all('#list button').length);assert($('#list [data-key="solve/10/15"]'));
 act('#find','input','10.7.2');assert($('#list [data-key="study/322/10.7.2"]'));
 act('#find','input','七百一十元');const find=$('#list [data-key="solve/10/15"]');assert(find);
 act(find);assert.equal(w.location.hash,'#solve/10/15');assert(+$('#seek').value>=0);
 assert.equal($('#series').value,'55');
 assert.equal($('#origin').getAttribute('href'),'index.html#film/23/356.916');
 assert($('#origin').textContent.includes('05:56'));
 assert($('#question').textContent.includes('333 页'));assert($('#answer').textContent.includes('710'));
 assert(!$('#recall').open&&!$('#key').open);
 act('#recall > summary');act('#key summary');assert($('#key').open);
 go('case/001');assert(!$('#recall').open&&!$('#key').open);
 assert($('#question').textContent.includes('每一家馆'));assert($('#answer').textContent.includes('甲馆'));
 go('solve/10/15');
 act('#find','input','<img src=x onerror=1>');assert(!$('#list button'));assert(!$('#list img'));
 act('#here');assert($('#list [data-key="solve/10/15"]'));act('#stage','change',10);
 assert.equal($('#series').value,'66');act('#series','change','75');
 const target=$('#list [data-key="change/75"]');assert(target);act(target);
 act('#think');act('#auto');act('#play');tick(90);assert.equal(w.location.hash,'#change/75');
 assert.equal($('#next').textContent,'进入选修');assert(!$('#after').hidden);
 assert.equal($('#after a').getAttribute('href'),'workbook.pdf#page=22');
 act('#next');assert.equal(w.location.hash,'#film/76');assert.equal($('#play').textContent,'播放');
 act('#play');tick(400);assert.equal(w.location.hash,'#concept/189');
 tick(100);assert.equal(w.location.hash,'#change/76');tick(80);assert($('#next').disabled);
 act('#todo');assert.equal(w.location.hash,'#concept/001');
 seek(212);const backup=read();close();return backup
}
async function delayedMedia(){
 const {w,$,v,trigger,act,seek,go,tick,read,close}=open();
 let cancel;
 const regular=v.play;
 v.play=function(){
   regular.call(this);
   return new Promise((resolve,reject)=>{cancel=reject})
 };
 act('#play');v.play=regular;
 // 连续拖动会使浏览器取消上一轮的 play()，旧 Promise 会在新一轮开始后才报错。
 seek(180);cancel(new w.DOMException('canceled','AbortError'));await Promise.resolve();
 assert.equal($('#play').textContent,'暂停');tick(.5);assert.equal(+$('#seek').value,192);
 v.pause();assert.equal($('#play').textContent,'继续');assert.equal(read().pos,192);
 act('#play');tick(.5);assert.equal(+$('#seek').value,204);act('#play');
 go('film/01');act('#auto');act('#useFiles');
 v.load=function(){this.sec=0;this.r=0};
 act('#play');tick(1200);assert.equal(w.location.hash,'#concept/001');
 assert.equal($('#play').textContent,'载入中');
 Object.defineProperty(w.document,'hidden',{value:true,configurable:true});
 trigger(w.document,'visibilitychange');
 v.r=1;trigger(v,'loadedmetadata');
 assert(v.paused);assert.equal($('#play').textContent,'播放');
 Object.defineProperty(w.document,'hidden',{value:false,configurable:true});
 trigger(w.document,'visibilitychange');assert(v.paused);
 act('#play');tick(2);assert.equal(+$('#seek').value,48);act('#play');
 go('film/04');seek(576);assert.equal($('#play').textContent,'载入中');
 v.r=1;trigger(v,'loadedmetadata');assert.equal(v.currentTime,24);assert(v.paused);
 act('#play');tick(1200);assert.equal($('#play').textContent,'载入中');
 seek(123);trigger(v,'error');assert.equal($('#play').textContent,'继续');assert.equal(read().pos,123);
 assert(!$('#mode').textContent.includes('MP4'));
 act('#play');tick(.5);assert.equal(+$('#seek').value,135);
 close()
}
async function records(start){
 const {w,$,v,go,read,tick,act,close}=open({start,missing:s=>s.startsWith('../')});
 assert.equal(w.location.hash,'#'+start.key);assert.equal(+$('#seek').value,start.pos);
 act('#useFiles');assert.equal(v.hidden,true);assert(!$('#readout').hidden||!$('canvas').hidden);
 assert($('#msg').textContent.includes('合辑'));
 act('#play');tick(1);assert.equal(+$('#seek').value,start.pos+24);
 go('explain/21.2.2/2');
 assert(v.hidden&&!$('canvas').hidden&&$('#msg').textContent.includes('合辑'));
 act('#play');tick(2);assert.equal(+$('#seek').value,48);act('#play');
 act('#useFiles');assert.equal(+$('#seek').value,48);assert(!$('#msg').textContent.includes('合辑'));
 act('#useFiles');assert.equal(+$('#seek').value,48);
 go('film/10');act('#play');tick(50);act('#play');
 const load=async obj=>{
   const input=$('#load'),file={size:123,text:async()=>JSON.stringify(obj)};
   Object.defineProperty(input,'files',{value:[file],configurable:true});
   await input.onchange({target:input})
 };
 const safe=read();
 for(const bad of [{}, {...start,key:'__proto__'}, {...start,seen:['unknown']},{...start,pos:-1},{...start,pos:1111111}]){
   await load(bad);assert.deepEqual(read(),safe)
 }
 w.confirm=()=>false;await load(start);assert.deepEqual(read(),safe);
 w.confirm=()=>true;await load(start);assert.deepEqual(read(),start);
 close()
}
function restricted(){
 const {w,$,go,act,tick,close}=open({local:true,noGraphics:true,missing:()=>true,hash:'#case/001'});
 assert($('#warning').textContent.length);
 for(const q of ['case/001','film/03','relay/11','study/322/10.7.2','solve/10/15']){
   go(q);assert.equal($('#mode').textContent,'文字推演');assert(!$('#readout').hidden);
   act('#play');tick(6);assert($('#readout strong').textContent);act('#play');
   assert.equal(w.location.hash,'#'+q)
 }
 close()
}
function sequence(full){
 const {w,$,all,v,clips,files,go,read,act,tick,stats,close}=open();
 act('#useFiles');act('#think');act('#auto');act('#cc');
 const selected=full?clips:clips.filter((c,i)=>i<40||clips[i+1]?.stage!==c.stage||clips[i-1]?.stage!==c.stage||
   i>clips.length-7||['study/322/10.7.2','explain/21.2.2/2','solve/10/15','relay/11','relay/1','case/188','change/74','change/23'].includes(c.key));
 let last='',count=0,steps=0;
 for(const c of selected){
   if(w.location.hash!=='#'+c.key){assert(!full||!count,c.key);go(c.key)}
   assert.equal($('#title').textContent,c.title);
   assert(!$('#recall').open&&!$('#key').open);
   if(c.recall){
     assert(!$('#recall').hidden);assert.equal($('#question').textContent,c.recall.prompt);
     assert.equal($('#answer').textContent,c.recall.answer);
     assert.equal(all('#options p').length,c.recall.choices?.length||0)
   }else assert($('#recall').hidden&&c.id==='00');
   if(c.origin)assert.equal($('#origin').getAttribute('href'),'index.html#film/'+c.origin+'/'+c.at);
   else assert(!$('#origin'));
   if(c.key.startsWith('explain/')){
     assert($('#links a[href="分步精讲.html#'+c.key+'"]'));
     assert(files[c.index].file.startsWith('../小约的项目课-分步精讲/'));
     assert.equal($('#srt').getAttribute('href'),files[c.index].file.replace(/\.mp4$/,'.srt'))
   }
   assert.equal(v.getAttribute('src'),files[c.index].file,c.key);assert(!v.hidden);
   assert(!$('#original').hidden&&!$('#srt').hidden);
   assert.equal($('#original').getAttribute('href'),files[c.index].file+'#t='+c.from/24+','+c.until/24);
   assert.equal(+$('#seek').max,c.until-c.from);
   assert(Math.abs(v.currentTime-c.from/24)<.015,c.key);
   assert(!$('#title').textContent.includes('undefined'));
   assert.equal($('#list button[aria-current]').dataset.key,c.key);
   assert.equal($('#series').value,c.id);
   if($('#play').textContent==='播放')act('#play');
   assert.equal($('#play').textContent,'暂停');tick(.5);
   assert.equal(+$('#seek').value,12);assert($('#echo').textContent);
   tick(3000);count++;
   if(last!==c.id)steps++;last=c.id;
   const next=clips[clips.indexOf(c)+1];
   if(next&&next.stage===c.stage){
     assert.equal(w.location.hash,'#'+next.key);
     if(!full&&selected[count]!==next&&$('#play').textContent==='暂停')act('#play')
   }else{
     assert.equal(w.location.hash,'#'+c.key);assert.equal($('#play').textContent,'重播');assert(!$('#after').hidden);
     if(c.stage>0&&c.stage<=10)assert.equal($('#after a').getAttribute('href'),'workbook.pdf#page='+(c.stage*2+2));
     if(next)act('#next')
   }
   if(full&&count%200===0)console.log('已检查片首、片尾与下一段',count,'/',clips.length,c.key)
 }
 if(full){
   assert.equal(steps,77);assert.equal($('progress').value,2053);assert($('#todo').disabled);
   assert.deepEqual(read().seen,clips.map(r=>r.key));assert.equal(read().key,'change/76');assert($('#next').disabled)
 }
 console.log('离线放映',count,'段，切换与媒体事件',stats());close()
}
function drawing(full){
 const {w,$,act,clips,tick,go,stats,seek,close}=open();
 const source=clips.filter(c=>c.film);
 let n=0;
 for(const [i,c]of source.entries()){
   if(!full&&i%57&&i>6&&i!==source.length-1)continue;
   go(c.key);assert.equal($('#mode').textContent,'内置动画 · 字幕',c.key);
   for(const step of c.film.nodes[0].steps){
     const at=Math.round(step.at*24)+(c.playFrom||0)+4;
     seek(at);assert(!$('canvas').hidden,c.key);
     assert.equal($('#mode').textContent,'内置动画 · 字幕',c.key)
   }
   if(c.reveal){
     seek(0);assert(!$('#readout').hidden);
     seek(c.reveal+3);assert($('#readout strong').textContent.includes('选'))
   }
   seek(c.until-c.from-2);act('#play');tick(1);
   assert.equal($('#play').textContent,'重播');assert(!$('canvas').hidden,c.key);
   assert.equal($('#mode').textContent,'内置动画 · 字幕',c.key);
   n++;if(full&&n%200===0)console.log('内置动画',n,'/',source.length,c.key)
 }
 if(full)assert.equal(n,1969);
 console.log('已检查按需绘制、题面与字幕',n,'段，画布',stats());close()
}
(async()=>{
 if(process.argv.includes('--all-video')){sequence(true);return}
 if(process.argv.includes('--all-drawing')){drawing(true);return}
 if(process.argv.includes('--restricted')){restricted();console.log('本地存储受限通过。');return}
 await delayedMedia();console.log('异步加载、切到后台、系统暂停和连续拖动通过。');
 if(process.argv.includes('--delayed'))return;
 const sample=control();console.log('放映控制、判断暂停和连播通过。');
 await records(sample);console.log('放映记录通过。');
 restricted();console.log('本地存储受限通过。');sequence(false);drawing(false);
 console.log('放映顺序、选修分隔、断点恢复、同文件跳段、合辑缺失、思考暂停、手册页码和记录导入通过。')
})().catch(err=>{console.error(err.stack||err.message||err);process.exitCode=1});
