setTrack('pm');
const kit=pmLabKit,folder='/workspace/scratch/pmpro/tmp/pdfs/';
const sets=kit.topics.filter(t=>t.sets?.length).flatMap((t,index)=>t.sets.map((s,i)=>{
 const v=kit.compute(s);
 const input=kit.parse(s,kit.normal(s));
 const param=(s.fields||[]).map(({name,unit},i)=>[name,input.f[i],unit]);
 const matrix=s.matrix?{title:s.matrix.heading,head:['项目',...s.matrix.cols],rows:s.matrix.rows.map((label,i)=>[label,...s.matrix.m[i]])}:null;
 return {id:kit.hash(s),ind:i,topic:index+1,cat:t.title,blurb:t.blurb,title:s.title,source:s.source,ask:s.ask,note:s.note,hint:s.hint,pages:kit.pageLabel(s),code:s.code,path:kit.path(s),casePair:s.casePair,param,matrix,
 answers:v.answers.map((a,j)=>({...a,printed:kit.answerRow(a).trim().split('　').at(-1)})),steps:v.steps.map(p=>({...p,parts:p.parts.map(({svg,...x})=>x)})),end:v.title,comment:v.explain,trap:v.trap};
}));
const films=pmSolutions.map(v=>{const u=pmExample(v.n);return {n:v.n,title:v.title,unit:u.code,chapter:pmCaption(v.n),story:u.story,path:pmSolvePath(v.n),duration:pmClock(Math.round(v.seconds)),data:v.questions.map((q,j)=>({...q,task:u.tasks[j]})),focus:u.lead||PM.tips[v.n-1]}});
const base=pmCrashStatus();
const crash={base,rows:pmCrashBase,paths:pmPathNames,routes:pmCrashChoices(),details:pmCrashChoices()[38].plans.map(pmCrashStatus)};
const flow={rows:pmCash.map((x,t)=>[t,x,1/1.1**t,x/1.1**t,pmNpv(pmCash.slice(0,t+1),.1)]),low:pmNpv(pmCash,.25),high:pmNpv(pmCash,.26),compare:pmNpv(pmCash,.2587),root:pmIrr(pmCash).r};
fs.writeFileSync(folder+'math.json',JSON.stringify({sets,films,crash,flow}));
console.log(sets.length,films.length,sets.map(s=>s.steps.map(t=>t.parts.length)).flat(1).reduce((a,b)=>a+b));
