// Exercise both the local Git tree and the exact files staged for the Studio Site.
// The DOM harness mirrors tools/validation/check-web.cjs. It does not initiate any requests.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const tools = createRequire(path.resolve(__dirname, '../../tools/package.json'));
const {JSDOM,VirtualConsole}=tools('jsdom');
const postcss=tools('postcss');
const source=path.resolve(__dirname,'../../web');
const root=process.argv[2]?path.resolve(process.argv[2]):source;
const stage=process.argv[3]?path.resolve(process.argv[3]):null;
const local=root===source;
const browse='https://zhixu-pm-longform.lattercroft2.chatgpt.site/';
const yue=local?'https://local.invalid/route/index.html':'https://zhixu-pm-route.lattercroft2.chatgpt.site/';
const studio='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/';
const ref=new Map();
const errors=[];
const noop=()=>{};
function make(where,url) {
 const read=f=>fs.readFileSync(path.join(where,f),'utf8');
 const vc=new VirtualConsole();
 vc.on('jsdomError',err=>errors.push(err.message));
 const dom=new JSDOM(read('index.html'),{url,runScripts:'outside-only',virtualConsole:vc});
 const w=dom.window,d=w.document;
 const ctx=dom.getInternalVMContext();
 const run=(s,name='check.js')=>vm.runInContext(s,ctx,{filename:name});
 w.scrollTo=w.Element.prototype.scrollIntoView=w.Element.prototype.scrollTo=noop;
 w.matchMedia=()=>({matches:false});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.HTMLMediaElement.prototype.load=noop;
 w.HTMLMediaElement.prototype.pause=noop;
 w.HTMLMediaElement.prototype.play=()=>Promise.resolve();
 for(const link of d.querySelectorAll('link[href]')){
  const name=link.getAttribute('href');
  if(name.startsWith('data:'))continue;
  assert.ok(fs.statSync(path.join(where,name)).isFile(),name);
  if(name.endsWith('.css'))postcss.parse(read(name),{from:name});
 }
 for(const script of d.scripts) {
  if(script.type==='application/json')continue;
  const name=script.getAttribute('src');
  run(name?read(name):script.textContent,name||'inline.js');
 }
 return {w,d,run};
}
function page(where,hash){
 const {w,d,run}=where;
 w.history.replaceState({},'','#'+hash);run('render()');
 assert.deepEqual(errors,[],hash);
 return d.getElementById('content');
}
function linked(box,url,description){
 const anchor=[...box.querySelectorAll('a')].find(a=>a.href===url);
 assert.ok(anchor,description+' '+url);
 assert.equal(anchor.target,'_blank');
 assert.ok(anchor.rel.split(' ').includes('noopener'));
 return anchor;
}
const hosts=make(root,local?'https://local.invalid/':studio);
const {d,w,run}=hosts;
try {
 const ya=JSON.parse(fs.readFileSync(path.join(source,'route/index-data.js'),'utf8').replace(/^[^=]*=/,'').trim().replace(/;$/,''));
 const home=page(hosts,'pm/home');
 linked(home,yue,'小约首页'); linked(home,browse,'小签首页');
 linked(d.querySelector('#side'),yue,'保留导航');
 const hub=page(hosts,'pm/major');
 linked(hub,yue+'#chapter/1','小约按教材查找');
 linked(hub,yue,'小约主线');
 linked(hub,browse,'小签选课');
 linked(hub,browse+'#chapter=0','小签宣传片');
 linked(hub,'https://zhixu-pm-motion.lattercroft2.chatgpt.site/','课堂');
 assert.ok(fs.statSync(path.join(root,d.querySelector('.pmLongIntro img').getAttribute('src'))).isFile());
 assert.ok(fs.statSync(path.join(root,d.querySelector('.pmProjectEntry img').getAttribute('src'))).isFile());
 const frag=d.createElement('div');
 for(const record of run('PM.units')){
   const code=record.code;
   assert.ok(Object.hasOwn(ya.units,code),code);
   frag.innerHTML=run('pmActiveHeading(pmFind('+JSON.stringify(code)+'),false)');
   linked(frag,yue+'#unit/'+encodeURIComponent(code),'小约定位');
   linked(frag,browse+'#section='+encodeURIComponent(code),'小签定位');
   linked(frag,'https://zhixu-pm-motion.lattercroft2.chatgpt.site/#learn/'+encodeURIComponent(code),'趣味讲义定位');
   ref.set(code,record.chapter);
 }
 assert.equal(ref.size,429);
 for(const n of run('pmChapters')){
   const body=page(hosts,'pm/major/chapter/'+n);
   linked(body,yue+'#chapter/'+n,'原章入口');
   linked(body,browse+(n<=24?'#chapter='+n:'#section='+run('pmCh('+n+').a[0].code')),'整章与补充考点');
 }
 const text=page(hosts,'pm/major/read/10-7-2');
 linked(text,browse+'#section=10.7.2','关键路径');linked(text,yue+'#unit/10.7.2','原项目课');
 for(const name of ['arch','sa']){
   page(hosts,name+'/home');
   assert.equal(d.querySelectorAll('a[href^="'+browse+'"]').length,0);
 }
 assert.deepEqual(errors,[]);
 console.log('Studio OK. Original project course, new class and illustrated lectures. 429 section links each.');
}finally{w.close();}
if(!stage)process.exit(0);
const viewer=make(stage,browse+'#section=10.7.2');
const doc=viewer.d;
const view=viewer.run;
const check=(n,ms)=>{
 assert.equal(view('active'),n);
 const film=view('films[active]');
 assert.equal(doc.querySelector('#v').getAttribute('src'),film.file);
 assert.equal(doc.querySelector('#v').poster,new URL('封面/'+path.basename(film.file,'.mp4')+'.jpg',browse).href);
 assert.equal(doc.querySelector('#raw').getAttribute('href'),film.file+'?download=1');
 assert.equal(doc.querySelector('#sub').getAttribute('href'),film.sub+'?download=1');
 assert.equal(doc.querySelector('#paper').hash,'#page='+(n?n+2:39));
 assert.equal(view('startAt'),ms);
 if(ms>0)assert.equal(view('pending'),ms);
 assert.deepEqual(errors,[]);
};
const move=hash=>{
 viewer.w.history.replaceState({},'','#'+hash);
 viewer.w.dispatchEvent(new viewer.w.HashChangeEvent('hashchange'));
};
try{
 const data=JSON.parse(doc.getElementById('catalog').textContent);
 assert.equal(doc.querySelectorAll('.tile').length,24);
 assert.equal(data.tasks.length,1165);
 assert.equal(Object.keys(data.ref).length,429);
 assert.equal(doc.querySelector('.brand').href,studio+'#pm/major');
 check(10,1758333);
 for(let n=0;n<=24;n++){
   move('chapter='+n);check(n,0);
 }
 move('chapter=0&t=297.103');check(0,297103);
 move('chapter=255');check(0,297103);
 move('section=__proto__');check(0,297103);
 for(const [code,chapter] of ref){
   const [n,index]=data.ref[code];
   assert.equal(n,chapter<=24?chapter:({'26.1':19,'26.2':12,'25':24})[code]);
   const actual=data.films[n].cues[index];
   assert.ok(actual[0]>0&&actual[0]<data.films[n].duration);
   move('section='+encodeURIComponent(code));check(n,actual[0]);
 }
 for(const keyword of ['10.7.2','PDF 347','全书24章','关键路径','挣值']){
   assert.ok(view('buildHits('+JSON.stringify(keyword)+').length')>0,keyword);
 }
 console.log('Viewer OK. Verified 24 chapters, promotional film, all 429 timecodes, search and resource paths.');
}finally{viewer.w.close();}
