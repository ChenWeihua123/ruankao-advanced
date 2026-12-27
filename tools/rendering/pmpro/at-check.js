
const assert=test;
setTrack("pm");
const codes=new Set(PM.units.map(u=>u.code));
const keys=new Set(),tagged=new Set();let screens=0,alllinks=0;
const unique=items=>assert.equal(uniq(items).length,items.length);
const equal=(a,b)=>assert.deepEqual(Array.from(a).sort(),Array.from(b).sort());
eval(fs.readFileSync('/workspace/scratch/pmpro/route-check.js','utf8')+';this.routeMajor=routeMajor;');
const pool=[...questions,...cards,...sectionList(),...mapList(),...trackCalc.map(c=>makeNum(c.id,123))];
assert.equal(pool.length,501);
unique([...pool,...lessonList,...pmQA,...PM.quiz,...ownTopics()].map(q=>q.id));
assert.equal(pmSeries.units.length,429);assert.equal(pmSeries.req.length,10);assert.equal(pmSeries.exam.length,271);assert.equal(pmSeries.lexicon.length,235);
assert.equal(pmSeries.essays.length,16);assert.equal(pmCases.length,20);assert.equal(pmSeries.quiz.length,20);
assert.equal(pmSections.length,147);assert.equal(pmClasses.length,26);
assert.equal(sum(PM.units.map(x=>x.items?.length||0)),667);assert.equal(sum(PM.units.map(x=>x.targets?.length||0)),39);
assert.equal(sum(PM.units.map(x=>x.bookTasks?.length||0)),238);
assert.equal(PM.units.filter(u=>u.page).length,426);assert.equal(PM.units.filter(u=>!u.page&&!u.exercise).length,3);
equal(PM.exam.flatMap(x=>x.units),PM.units.filter(u=>!u.exercise).map(u=>u.code));
assert.equal(pmById('pmd25-ethics').code,'25');
assert.equal(byId('pmd25').refId,'pm10');assert.equal(recordLink(byId('pmd25')),'question/pmd25/test');
function check(body,id=''){
 assert(body&&typeof body==='string',id);
 let m=body.match(/.{0,55}(?:undefined|NaN|�|\[object Object\]).{0,55}/);assert(!m,id+' '+m?.[0]);
 for(const [,url] of body.matchAll(/(?:href|src)="([^"]+)"/g)){
  alllinks++;if(url.startsWith('http'))continue;
  if(url.startsWith('#')){keys.add(url.slice(1));continue}
  if(tagged.has(url))continue;tagged.add(url);
  const [f,frag]=url.split('#');
  assert(!f.includes('..')&&!f.startsWith('/')&&fs.existsSync('dist/'+f),f);
  if(frag){const name=f.split('/').pop().split('.')[0],pg=+frag.split('=')[1];assert(pg>=1&&pg<=(pmPrintData[name]||booklets[name]).pages,url)}
 }
}
function go(x=''){const full='pm/major'+(x?'/'+x:'');assert(routeMajor(full),x);section='major';params=x?x.split('/'):[];screens++;check(views.major(),full)}
{
 const z=pmAtlas,b=pmPrintData[z.book],ar=z.art;
 const items=z.all,open=(p)=>go(p.slice(6)),list=(k)=>z.collection(k).a;
 assert.equal(b.pages,445);assert.equal(z.films.length,24);assert.equal(items.length,339);
 assert.equal(z.lookup.size,339);assert.equal(z.byKey.size,339);assert.equal(z.byCode.size,180);assert.equal(z.byScope.size,151);assert.equal(z.byPage.size,313);
 for(const q of ['id','k','prompt','ans','note'])unique(items.map(o=>o[q]));
 assert.equal(items.filter(o=>o.table).length,122);assert.equal(items.filter(o=>o.hint).length,111);
 assert.equal(items.filter(o=>o.end>o.p).length,36);assert.equal(sum(items.map(o=>o.end-o.p)),40);
 assert.equal(items.filter(t=>!!t.length).length,329);assert.equal(sum(items.map(o=>o.subs.length)),575);
 assert.equal(Math.round(z.totalTime),17700);assert.equal(Math.round(z.voiceTime*100),201746);
 const srttxt=s=>s.trim().replace(/[\r\uFEFF]/g,'');
 for(const f of z.films){
  assert.equal(f.ff/12,f.seconds);assert.equal(f.rows.at(-1).t[5],f.seconds);
  const srt=fs.readFileSync('/workspace/scratch/pmpro/charts/hq/a'+f.n+'.srt','utf8');
  const strip=v=>srttxt(v).split('\n').map(s=>s.trimEnd()).join('\n');
  assert.equal(strip(srt),strip(z.trackSrt(f)),f.title);
  const vl=fs.readFileSync('dist/'+f.file+'.srt','utf8');
  assert.equal((vl.match(/-->/g)||[]).length,sum(f.rows.map(o=>o.subs.length)));
  open(z.chap(f.n));open(z.resume(f));open(z.paperPath('c'+f.n,true));open(z.paperPath('c'+f.n));
  let start=0,l=0;
  for(const o of f.rows){
   assert.equal(o.i,f.rows.indexOf(o));assert.equal(o.n,f.n);
   assert.equal(z.lookup.get(o.id),o);assert.equal(byId(o.id),o);assert.equal(recordLink(o),z.path(o));
   assert(o.u&&o.u.chapter===o.n&&o.p>=(o.u.leadPage||o.u.page)&&o.end<=o.u.end,o.k);
   assert(pmCut(o.scope),o.k);assert(z.list(o.u).includes(o));assert(z.byScope.get(o.scope).includes(o));assert(z.byCode.get(o.code).includes(o));
   for(let p=o.p;p<=o.end;p++)assert(z.byPage.get(p).includes(o),o.k+' '+p);
   assert(o.nodes.length>=2&&o.nodes.length<=8);assert(o.nodes.every(s=>s.split('=').length===2));
   assert(o.print[0]>=4&&o.print[0]<=97&&o.print[1]===98+o.index);
   assert(o.key&&o.ans.includes(o.key));assert(o.ticks.every((v,i)=>Number.isInteger(v)&&(!i||v>o.ticks[i-1])));
   assert.equal(start,o.t[0]);start=o.t[5];assert.equal(z.atTime(f,o.t[0]),o);assert.equal(z.atTime(f,o.t[5]-.001),o);
   if(o.length){
    assert(o.v>l+.2,o.k);l=o.v+o.length;
    assert(o.length+.5<o.t[1]-o.t[0]&&o.subs.length>0);
    let p=0;for(const [u,v,s] of o.subs){
     assert(v>u&&u>=p-.001&&v<=o.length+.001&&s.length>0,o.k);
     const mid=(u+v)/2;assert.equal(z.captionAt(o,mid),s);assert(Math.abs(z.voicePoint(o,o.t[0]+.5+mid)-mid)<1e-6);
     p=v
    }
   }else assert.equal(o.subs.length,0);
   for(let j=0;j<5;j++){assert.equal(z.phases(o,o.t[j]),j);assert.equal(z.phases(o,o.t[j+1]-.0001),j);open(z.play(o,j))}
   open(z.path(o));open(z.path(o,'c'+f.n));
  }
 }
 open(z.base);
 for(let g of 'all miss left done due draft note star fig table multi short math process domain'.split(' ')){
  const c=z.collection(g);open(z.groupUrl(g));open(z.paperPath(g));open(z.paperPath(g,true));
 }
 for(let row of z.byScope.keys()){
  let k='s'+pmDash(row);
  equal(list(k),z.byScope.get(row));open(z.groupUrl(k));open(z.paperPath(k))
 }
 for(let n of [30,60]){
  let days=pmBuildDays(n);let v=[];
  for(let d of days){
   let k='d'+n+'_'+d.day;let a=list(k);v.push(...a);
   open(z.groupUrl(k));open(z.paperPath(k));open(z.paperPath(k,true));
   if(a.length){assert(z.daily(n,d).includes(k));assert(z.dailyMD(n,d).includes(k));check(z.daily(n,d))}
  }
  equal(v.map(o=>o.k),items.map(o=>o.k));
 }
 assert.equal(z.process.length,49);assert.equal(z.goals.length,8);
 equal(z.process.map(t=>t.c.u.process),Array.from({length:49},(_,i)=>i));
 equal(ar.matrix.flat(2),Array.from({length:49},(_,i)=>i+1));
 assert.equal(ar.pCols.join(','),'2,24,10,12,1');
 for(let [i,p] of z.process.entries()){
  assert.equal(p.c.u.process,i);assert.equal(p.c.u.code,p.o.code);assert(ar.matrix[p.o.n-8][p.g].includes(i+1));assert.equal(p.table.k,'t'+p.c.table)
 }
 for(let c of pmEvidence.all){open(z.matrixURL(c.code));check(z.evidence(c));assert(z.evidence(c).includes(z.matrixURL(c.code)))}
 open(z.matrixURL('goals'));open(z.matrixURL());
 for(let g of z.goals)assert(g.f.rows.every(c=>g.o.k==='t'+c.table&&c.section===g.o.section));
 assert.equal(z.standards.length,71);open(z.refPath());
 for(let r of z.standards){open(z.refPath(r));assert(r.p>=719&&r.p<=729&&r.ref&&r.why)}
 for(let i=0;i<5;i++)go('atlas/standards/g'+i);
 go('atlas/report');go('atlas/paper');go('atlas/decision');go('atlas/haul');
 for(let m=0;m<=6;m++){go('atlas/decision/'+m);assert.equal(ar.score(m,ar.prob,1).win.join(','),['40','10','20,30','20,30','30','20','30'][m])}
 assert.equal(ar.score(5,ar.prob,1).evpi,30);
 for(let i=0;i<3;i++){
  go('atlas/haul/'+i);const t=ar.tables[i];
  assert.equal(t.total,[79,69,68][i]);
  assert.equal(t.counts.join(','),'3,7,5');assert.equal(t.cols.join(','),'4,3,4,4');
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
   const d=t.u[j]+t.v[k]-ar.costs[j][k];assert.equal(t.delta[j][k],d);if(t.g[j][k])assert.equal(d,0);if(i===2)assert(d<=0)
  }
  if(i<2){
   const loop=ar.loops[i];assert.deepEqual(ar.transfer(t.g,loop,t.theta),ar.tables[i+1].g);
   for(let q=0;q<=t.theta;q++){const html=z.afterMove(i,q);assert(!html.includes('atError'));check(html)}
   for(let q of ['',-1,NaN,.5,100,t.theta+1])assert(z.afterMove(i,q).includes('atError'));
  }
 }
 const q=z.markdown(items,'questions');assert.equal((q.match(/^### /gm)||[]).length,339);assert(!q.includes('参考解法'));
 const md=z.markdown(items);assert.equal((md.match(/\*\*读法\*\*/g)||[]).length,339);
 console.log('PASS atlas 217 figures + 122 tables on 313 pages, 339 lessons, 24 videos, 575 exact cues, 111 hints, 151 syllabus groups, 49 processes, 39 objectives, 7 decisions, 3 shipping plans, 71 standards, filters, printing and daily sets')
}
assert(ownTopics().length===34);assert.equal(PM.essays.filter(q=>getTopic(q.id)===q).length,16);
for(const key of Object.keys(pmPrintData))assert.equal(fs.statSync('dist/print/'+key+'.pdf').size,pmPrintData[key].size);
for(const x of globalIndex().filter(x=>x.k==='pm'))keys.add('pm/'+x.path);
for(const r of keys){
 const [k,p,i]=r.split('/');assert.equal(k,'pm',r);if(!p)continue;
 assert(Object.hasOwn(views,p),r);
 if(!i)continue;
 if(['major','itto','outline'].includes(p)){assert(routeMajor(r),r);continue}
 if(p==='number'){assert(validExercise(i,'pm'),r);continue}
 if(p==='compose'){assert.equal(getTopic(i).id,i);continue}
 if(p==='plan'){assert(+i>=1&&+i<=30);continue}
 if(p==='workbook'){assert(['entry','math'].includes(i));continue}
 if(p==='exams'){assert(+i>=2022&&+i<=2026);continue}
 if(p==='cross'){assert(crossList().some(t=>t.ref===i),r);continue}
 assert(byId(i),r)
}
console.log('PASS '+screens+' screens, '+alllinks+' internal and external anchors/media, '+keys.size+' routes, '+tagged.size+' files/print references');
