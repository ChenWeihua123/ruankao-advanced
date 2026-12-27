'use strict';
const {setup,read}=require('./runG.cjs'),fs=require('fs');let pieces=[],tiny=[],fades=[],all=0,info=[];
fs.mkdirSync('qa',{recursive:true});
const [dir='draft',mode='skim',...nums]=process.argv.slice(2);
let low=mode==='deep'?768:320;
for(let ni of (nums.length?nums:Array.from({length:26},(_,j)=>String(j+1)))){
 let f=dir==='draft'?'draft/test'+ni+'.json':dir+'/ch'+String(ni).padStart(2,'0')+'.json';
 let b=read(f),{c,api}=setup(b,low,'debug');
 for(let s of b.steps){
  try{
   for(let p of (mode==='deep'?[.01,.21,.44,.67,.93]:[.46,.92])){
    let v=api.draw(s.a+(s.b-s.a)*p);
    let w=api.trace();
    if(w.length<4)throw Error('too empty '+w.length)
    let name=s.c+'_'+s.k+'_'+s.ref+'_'+p;
    let captions=w.filter(x=>x[2]===631);
    let small=w.filter(x=>x[4]<18&&x[7]>.39&&x[1]!==0&&x[2]!==0);
    if(small.length)tiny.push([name,...small]);
    let smaller=w.filter(x=>x[4]<19.9&&x[7]>.39);
    if(smaller.length)pieces.push([name,...smaller]);
    all++
   }
  }catch(e){fades.push([ni,s.c,s.k,s.h,e.stack]);console.log('error',ni,s.c,s.k,s.ref,e.message);if(fades.length>8){console.log(e.stack);process.exit(1)}}
 }
 info.push([ni,all,api.stat().cache,tiny.length,pieces.length,b.total]);
 console.log(...info.at(-1));
 if(global.gc)global.gc();
}
fs.writeFileSync('qa/scene-'+mode+'.json',JSON.stringify({dir,info,tiny,pieces,all,errors:fades}));console.log('done',all,tiny.length,pieces.length,fades.length);process.exitCode=fades.length?1:0

