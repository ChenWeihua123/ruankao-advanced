// Read only the source's example data and pure calculation functions.
// Recomputing the exercise is safer than hard-coding conclusions from a screenshot.
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('../web/major.js','utf8');
const sample=src.slice(src.indexOf('const pmCrashBase='),src.indexOf('function pmCrashSvg'));
let ctx=vm.createContext({sum:a=>a.reduce((u,v)=>u+v,0)});
vm.runInContext(sample+';this.calculate=pmCrashStatus;this.best=pmCrashChoices;this.table=pmCrashBase;this.routes=pmPathNames;',ctx);
const moves=[{}, {M:1},{M:2},{M:1,J:1},{J:2},{J:2,N:3,G:1},{J:2,N:3,M:1}];
const result={path:'web/major.js · #pm/major/lab/crash',routes:ctx.routes,table:ctx.table,pages:moves.map(cuts=>({cuts,...ctx.calculate(cuts)})),best:{42:ctx.best()[42],38:ctx.best()[38]}};
console.log(result.pages.map(o=>[o.cuts,o.times,o.duration,o.more]));console.log(result.best);
fs.writeFileSync('content/website.json',JSON.stringify(result,null,1));
