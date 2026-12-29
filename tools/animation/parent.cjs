'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('vm');
const {JSDOM,VirtualConsole}=require('jsdom'),css=require('postcss'),errors=[];
process.chdir(require('node:path').resolve(__dirname, '../..'));
const source=fs.readFileSync('web/index.html','utf8');
for(const f of ['style','study','mock','plus'])css.parse(fs.readFileSync('web/'+f+'.css','utf8'));
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{errors.push(e);console.error(e.message,e.detail?.stack||'')});
const dom=new JSDOM(source,{url:'https://example.org/',runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,d=w.document;
w.matchMedia=q=>({matches:false});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.Element.prototype.scrollTo=()=>{};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};
const run=code=>vm.runInContext(code,dom.getInternalVMContext());
const files=Array.from(d.scripts).filter(s=>s.src).map(s=>s.getAttribute('src'));
for(let f of files)vm.runInContext(fs.readFileSync('web/'+f,'utf8'),dom.getInternalVMContext(),{filename:f});
run("var downloaded=[];download=(name,body)=>{downloaded.push([name,body])}");
const $=s=>d.querySelector(s),$$=s=>Array.from(d.querySelectorAll(s));
function click(s){let el=$(s);assert(el,'missing '+s+' on '+w.location.hash);assert(!el.disabled,'disabled '+s);el.click();ok()}
function ok(){assert.equal(errors.length,0);assert(!/(undefined|NaN|\\n\\n|object Object)/.test($('#content').textContent),'rendering error '+w.location.hash)}
function input(s,value,ev='input'){const el=$(s);assert(el,s);el.value=value;el.dispatchEvent(new w.Event(ev,{bubbles:true}));ok()}
function visit(path){w.history.replaceState({},'',path);run('render()');ok();assert(!$('#content .empty')?.textContent?.includes('没有找到这一页'),path)}
function follow(sel){const a=$(sel);assert(a,sel+' missing on '+w.location.hash);visit(a.hash)}
css.parse(fs.readFileSync('web/major.css','utf8'));
const base='#pm/major',go=(x='')=>visit(base+(x?'/'+x:''));
const text=s=>$(s).textContent;
const motion='https://zhixu-pm-motion.lattercroft2.chatgpt.site/';
const routeHome=process.env.PM_ROUTE_TEST_URL || 'route/index.html';
const codes=run('PM.units.map(u=>u.code)');
const loaded={};vm.runInNewContext(fs.readFileSync('classroom/library.js','utf8'),{window:loaded});
const dest=loaded.COURSE.chapters.flatMap(c=>c.units.map(x=>x.c));
assert.equal(codes.length,429);assert.equal(dest.length,429);
const codeSet=new Set(dest);
assert(codes.every(key=>codeSet.has(key)));
for(let k of codes){
 const a=run('pmMotion("'+k+'")');assert(a.includes(motion+'#learn/'+k+'"'));
 const b=run('pmProjectRoute("'+k+'")');assert(b.includes(routeHome+'#unit/'+k+'"'))
}
function testEntry(url,expect){
 visit(url);
 const links=$$('#content a[href^="'+motion+'"]');
 assert(links.length,'No animation link on '+url);
 assert(links.some(a=>a.href===motion+expect),url+' '+expect+' got '+links.map(a=>a.href).join());
 for(let a of links)assert(a.rel.includes('noopener'));
}
testEntry('#pm/home','');
testEntry('#pm/major','');
assert.equal($('.pmProjectEntry a').getAttribute('href'),routeHome);
assert($$('.navitem').some(a=>a.getAttribute('href')===routeHome));
assert($('.pmProjectEntry img').alt.includes('小约'));
testEntry('#pm/major/deep','');
for(let k of ['1.1.1','10.7.2','18.3.2','26.2']){
 let url=run('pmPath(pmFind("'+k+'"))');
 testEntry('#pm/'+url,'#learn/'+k);
 assert($$('#content a').some(a=>a.getAttribute('href')===routeHome+'#unit/'+k),k)
}
for(let n of [1,16,24,25,26]){
 let k=run('pmCh('+n+').a[0].code'),url=run('pmChapter('+n+')');
 testEntry('#pm/'+url,'#learn/'+k);
 assert($$('#content a').some(a=>a.getAttribute('href')===routeHome+'#chapter/'+n),n)
}
visit('#arch/home');assert.equal($$('#content a[href^="'+motion+'"]').length,0);
assert(!$$('a').some(a=>a.getAttribute('href')===routeHome));
console.log('main, major, project route, deep, sections, chapters, alternate track, 429/429 course codes verified');
w.close()
