setTrack('pm');
const J=journeyArt,dir='/workspace/scratch/pmpro/deep/plans/',stats={frames:0,scenes:0,cues:0,len:0,ops:0};
fs.mkdirSync(dir,{recursive:true});
const fileUse=new Map(),cardIds=new Set(),spans=[],sources={};
const encodeName=o=>o.kind==='intro'?'公交案例 · '+o.title:o.kind==='series'?'讲解 · '+o.title:o.kind==='clinic'?'辨析 · '+o.title:o.kind==='end'?'解答 · '+o.title:o.title;
for (let m of J.all){
 const plan={n:m.n,title:J.name(m.n)+' '+m.title,theme:m.theme,ticks:m.ticks,cues:m.cues.map(c=>c.slice(0,3)),items:[],units:m.units.length};
 let prev=0;
 for(let [a,b,s] of m.cues){
  test(a>=prev&&b>a&&b<=Math.round(m.ticks*1000/12)&&s,[a,b,s,prev,m.n].join(' '));prev=b
 }
 const fd=fs.openSync(dir+m.n+'.jsonl','w');
 let last=0;
 for(let o of m.scenes){
  const {idx,key,start,stop,len,file,a,b,kind,reveal,solve}=o;
  test.equal(start,last);last=stop;test.equal(stop-start,len);test.equal(o,m.byKey.get(key));test.equal(o,J.at(m,start));test.equal(o,J.at(m,stop-1));
  if(reveal)test(reveal>start&&reveal<stop);
  if(solve)test(reveal<solve&&solve<stop);
  plan.items.push({idx,key,start,stop,len,file,a,b,kind,reveal,solve,label:encodeName(o),p:o.row?.p});
  if(o.f){
   test.equal(fileUse.get(file)||0,a);fileUse.set(file,b);test.equal(len,b-a);
   if(!sources[file])sources[file]=0;
   sources[file]+=o.cc.length;
   test.equal(o.cc.length===0,key==='q11-3-1',key);
   continue
  }
  if(kind==='card'){
   const {u,row,data}=o;
   test(!cardIds.has(key));cardIds.add(key);
   test(data.length===4);if(row.p)test.equal(row.u,u);
   test(row.clean&&row.prompt&&row.reason&&row.name&&data.every(s=>typeof s==='string'&&!!s));
   test(start<reveal&&solve>reveal&&solve<stop)
  }
  let mn=99;
  for(let i of J.frames(o)){
   const ops=J.scene(m,o,i);
   test(ops[0][0]==='r');
   test(ops.every(a=>!a.includes(undefined)&&!a.includes(NaN)));
   const ts=ops.filter(a=>a[0]==='t');const min=Math.min(...ts.map(a=>a[4]));test(min>=20,o.key+min);
   if(o.row&&i<o.reveal){
    test(ts.some(a=>a[3].includes('秒后看图解')));
    test(ts.filter(a=>a[2]>306&&a[2]<575).map(a=>a[3]).join('').replace(/\s/g,'')===o.row.prompt.replace(/\s/g,''),key)
   }
   if(o.row&&i>=o.solve)test(ts.filter(a=>a[2]>205&&a[2]<393).map(a=>a[3]).join('').replace(/\s/g,'')===o.row.clean.replace(/\s/g,''),key);
   mn=Math.min(mn,min);
   const isKey=i===start||i===reveal||i===solve;
   fs.writeSync(fd,JSON.stringify([i,isKey,ops])+'\n');stats.ops++
  }
  spans.push([mn,m.n,key])
 }
 fs.closeSync(fd);
 test.equal(last,m.ticks);stats.frames+=m.ticks;stats.scenes+=m.scenes.length;stats.cues+=m.cues.length;stats.len+=m.seconds;
 fs.writeFileSync(dir+m.n+'.json',JSON.stringify(plan));
 fs.writeFileSync(dir+m.n+'.srt',J.srt(m));
 console.log(m.n,m.ticks,m.units.length,m.scenes.length,m.cues.length)
}
for(let [file,n] of Object.entries(sources))test.equal(n,pmReel.byID.get(file.slice(0,-4).replace('/','_')).cues.length,file);
test.equal(cardIds.size,791);test.equal(stats.cues,4153);
console.log(stats,fileUse.size,spans.sort((a,b)=>a[0]-b[0]).slice(0,5),new Set(pmMargin.all.map(o=>o.p)).size);
