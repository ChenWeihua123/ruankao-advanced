'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require('jsdom'),css=require('postcss'),errs=[];
const fmt=process.argv[2]||'index.html',isFile=process.argv.includes('file');
const data=fs.readFileSync(fmt,'utf8');
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{errs.push(e.message);console.log(e.message,e.detail?.stack?.slice(0,240))});
const dom=new JSDOM(data,{url:isFile?'file:///docs/'+fmt:'https://unit.test/'+fmt,runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,D=w.document,ctx=dom.getInternalVMContext();
let downloaded=[],printed=0,scrolls=0;w.matchMedia=q=>({matches:false});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){scrolls++};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.URL.createObjectURL=b=>{
 if(b.type.includes('markdown')){const bytes=b[Object.getOwnPropertySymbols(b).find(k=>k.toString()==='Symbol(impl)')]._buffer;
 const txt=bytes.toString('utf-8'),links=txt.match(/\[定位随身题目\]\(([^)]+)\)/g);
 assert(links.length>0);for(const target of links)assert(target.includes(']('+w.location.pathname.split('/').pop()+'#'));console.log('Notes roundtrip',links.length,'OK')}
 downloaded.push(b);return 'blob:test'
};w.URL.revokeObjectURL=()=>{};w.print=()=>{printed++};
w.HTMLAnchorElement.prototype.click=function(){this.dataset.clicked='yes'};
const evaluate=s=>vm.runInContext(s,ctx,{filename:'qa.js'});
ctx.test=assert;ctx.fs=fs;ctx.printLog=console.log;
css.parse(D.querySelector('style').textContent);
for(const f of D.querySelectorAll('script:not([type])'))evaluate(f.textContent);
let q0=D.querySelector('h1');console.log('Loaded',fmt,q0?.textContent,evaluate('reg.size'),errs);
evaluate(`{
const refs=JSON.parse(fs.readFileSync('md-ids.json','utf8'));
for (const key of refs) {
 test(validRoute(key),key);active=key;let h=renderRoute(key);test(h.includes('<h1>')&&!h.includes('没有对应的学习页'),key)
}
printLog('OK',refs.length,'light guide routes');
let [key,z]=[...reg][0];let state='';
memory.drafts[key]={txt:'这是笔记',ts:Date.now()};
printLog('Relative attachment link base',location.pathname.split('/').pop());
memory=fresh();qMap.clear();active='home';
}`);
if(process.argv.includes('routes'))evaluate(fs.readFileSync('route.js','utf8'));
if(process.argv.includes('ui'))require('./ui.cjs')({D,w,dom,assert,downloaded,evaluate,errs,printed:()=>printed,scrolls:()=>scrolls,isFile,fmt});
else{assert(!errs.length);dom.window.close()}
