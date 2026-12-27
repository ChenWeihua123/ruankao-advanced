const fs=require('fs'),vm=require('vm');const src=fs.readFileSync('dist/index.html','utf8');const files=Array.from(src.matchAll(/<script src="([^"]+)/g),m=>m[1]);const ctx=vm.createContext({console,localStorage:{getItem:()=>null,setItem:()=>{}},location:{hash:''},document:{},process});ctx.test=require('node:assert/strict');ctx.fs=fs;
for(const f of files){
 let code=fs.readFileSync('dist/'+f,'utf8');if(f==='ui.js')code=code.split("document.addEventListener('click'")[0];vm.runInContext(code,ctx,{filename:f})
}
vm.runInContext(fs.readFileSync(0,'utf8'),ctx,{filename:'check.js'})
