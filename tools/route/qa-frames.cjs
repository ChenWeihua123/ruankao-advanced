'use strict';
// 沿整条时间线抽查每段字幕、道具、推演步骤及切换点，输出字体检查使用的码点表。
const {stamp,local,selected}=require('./film.cjs');
const Movie=require('../../web/route/movie.js');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pen=Movie.painter(null),characters=new Set();
const small=new Map(),sample=new Map();let count=0;
for(const {id} of selected(process.argv.slice(2))){
  const f=stamp(id);
  const times=new Set([0,.9,2.74,f.summary.at+.9,f.duration-.1]);
  for(const [a,b] of f.subs)times.add((a+b)/2);
  for(const node of f.nodes){
    for(const step of node.steps)times.add(step.at+.63);
    times.add(node.recap+.02);times.add(node.recap+4.6);
    for(const p of node.panels){
      times.add(p.at+.05);times.add(p.end-.05);
      for(const t of p.beats||[])times.add(t+.3);
      for(const [t]of p.focus||[])times.add(t+.1)
    }
  }
  for(const t of [...times].sort((a,b)=>a-b)){
    assert(Number.isFinite(t));
    const svg=pen.draw(f,t);count++;
    assert(svg.startsWith('<svg')&&svg.endsWith('</svg>')&&!/NaN|Infinity|undefined|<object|object Object|null/.test(svg),id+' '+t);
    assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,id+' '+t);
    for(const [,size,str] of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
      assert(+size>0);
      for(const c of str)if(c>' ')characters.add(c);
      if(!small.has(str)||+size<small.get(str).size)small.set(str,{id,t,size:+size,str});
    }
  }
  sample.set(id,times.size)
}
const fonts=[...small.values()].sort((a,b)=>a.size-b.size);
const report={count,films:Object.fromEntries(sample),characters:[...characters].sort().join(''),small:fonts.slice(0,400)};
fs.mkdirSync(local,{recursive:true});
assert(fonts.length&&fonts[0].size>=18,'画面标签过小');
fs.writeFileSync(path.join(local,'qa-frames.json'),JSON.stringify(report));
console.log(count,'处切换与字幕取样',characters.size,'不同字符',fonts.length,'个画面标签',fonts.filter(x=>x.size<12).length,'个小于12px');console.table(fonts.slice(0,10));
