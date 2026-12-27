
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
 const z=pmSession,src=JSON.parse(packState(local)),id='pm/major/full/',each=z.all,mains=each.filter(o=>!o.a),blank=(k,t)=>{assert(z.route(k,'1',t))};
 assert.equal(z.lookup.size,474);assert.equal(z.byCode.size,405);
 equal(z.byCode.keys?Array.from(z.byCode.keys()):[],PM.units.filter(u=>!u.exercise).map(o=>o.code));
 assert.equal(mains.length,450);unique(mains.map(o=>o.head));
 assert.equal(z.all.filter(o=>o.a===1).length,18);assert.equal(z.all.filter(o=>o.a===2).length,6);
 const keysByChapter=pmChapters.flatMap(z.group);
 equal(mains.map(x=>x.id),keysByChapter.map(o=>o.id));
 unique([...pool,...lessonList,...pmQA,...PM.quiz,...ownTopics(),...each].map(o=>o.id));
 assert.equal(z.all.reduce((a,o)=>a+z.parts(o).filter(x=>x[1]).length,0),44);
 assert.equal(z.all.flatMap(o=>o.c?o.c.s.flatMap(s=>s.b||[]):[]).length,175);
 for(const [v,u,r]of [['3.50','万元',3.5],['０．４５','比值',.45],['-19.0 %','%',-19],['−2周','周',-2],['＋６','项',6],['2,358.4万元','万元',2358.4],['4e0','年',null],['1,2','月',null],['1 0','次',null],['.-2','周',null],['a','年',null],['','%',null],['9+1','人',null]])assert.equal(z.numberValue(v,u),r);
 for(const x of ['/x','item/0/1','run/07','item/2/0','item/2/079','item/2/80','chapter/27','paper/0','paper/1/1','print/2/report','report/4/undefined','progress/9','redo/no'])assert(!routeMajor(id+x),x);
 for(const x of ['full','full/redo','full/progress',...pmChapters.map(n=>'full/chapter/'+n)])go(x);
 const N=60000,ts=Date.now()-4*24*3600*1000;
 const checkShot=(x,k)=>{go(x);const html=views.major();assert(html.includes(k),x+' '+k);return html};
 let sets=0,fields=0,ns=0;
 for(let n=1;n<=6;n++){
  const p=pmFullSheets[n-1];
  assert.equal(p.q.length,75);assert.equal(p.rubric.length,15);assert.equal(p.items.length,79);
  assert(p.items.slice(70,75).every(o=>o.codes[0].startsWith('26.')));
  assert(!p.items.slice(0,70).some(o=>o.codes[0].startsWith('26.')));
  assert.equal(new Set(p.q.slice(0,70).map(r=>r[0])).size,70);
  for(let i=8;i<=18;i++)assert(p.q.some(r=>parseInt(r[0])===i),i);
  for(let i=0;i<4;i++)assert([18,19].includes(p.q.filter(r=>r[3]===i).length));
  assert(!/(.)\1{3}/.test(p.q.map(r=>r[3]).join('')));
  let tbl=p.items.slice(75,78);
  for(const o of tbl)assert.equal(sum(o.c.s.flatMap(s=>(s.b||s.v).map(x=>x[0]))),25);
  for(const k of ['paper','print','report','run'])go('full/'+k+'/'+n);
  checkShot('full/print/'+n+'/keys','参考答案');
  assert(z.markdown(n,'keys').includes('构思示例')&&!z.markdown(n,'blank').includes('构思示例'));
  for(const o of p.items){
   assert.equal(z.lookup.get(o.id),o);
   assert.equal(byId(o.id),o);assert.equal(itemKind(o),o.kind);assert.equal(recordLink(o),z.path(o));
   assert.equal(myLink(o,'mistakes'),z.path(o));
   equal(pmReviewCourses(o).map(u=>u.code),o.codes);
   for(const k of o.codes){
    const r=z.lessonVideo(k);assert(routeMajor('pm/'+r),r);
    const [ff,tr]=r.split('/').slice(-2);const f=pmReel.byID.get(ff);
    assert.equal(f.kind,'series');assert(f.list[Number(tr.slice(1))-1].units.some(o=>o.code===k));
    assert(z.forUnit(pmFind(k)).length)
   }
   go(z.path(o).slice(6));assert(!views.major().includes('txReason'));sets++;
   if(!o.a){assert.equal(o.options.length,4);unique(o.options);assert(o.why.length>19)}
  }
  const clockStart=Date.now(),sq=z.make(n,true,clockStart);db.pmTests[n]=sq;
  const before=clockStart+119*N+59999;assert(!z.closePart(sq,0,before));assert.equal(z.stage(sq),0);
  assert(z.closePart(sq,0,clockStart+120*N));assert(!z.closePart(sq,0,clockStart+120*N));assert(!z.closePart(sq,1,clockStart+180*N-1));
  assert(z.closePart(sq,1,clockStart+180*N));
  assert.equal(z.stage(sq),2);assert.equal(z.deadline(sq),0);
  assert(z.fiction(n,clockStart+10*60*N));assert(!z.fiction(n));
  assert(!z.sync(sq,sq.eStart+120*N-1));assert(!z.closePart(sq,3,sq.eStart+90*N));assert(z.sync(sq,sq.eStart+120*N));
  assert.equal(z.stage(sq),4);
  assert(z.start(n,true,ts));
  const testClock=db.pmTests[n];
  assert(!z.sync(testClock,ts+150*N-1));assert(z.sync(testClock,ts+240*N+59));assert.equal(testClock.qEnd,ts+150*N);assert.equal(testClock.cEnd,ts+240*N);assert.equal(z.stage(testClock),2);
  assert(!z.sync(testClock,ts+35*3600*N));
  delete db.pmTests[n];
  assert(z.start(n,false,ts));assert(!z.start(n,false));const m=db.pmTests[n];
  for(const o of p.items.slice(0,75)){
   m.pos=o.i;
   if(o.i%11===0)m.flag[o.i]=true;
   if(o.i%8!==7)m.ans[o.i]=(o.answer+(o.i%4===1?1:0))%4;
   const body=checkShot('full/run/'+n+'/'+(o.i+1),'data-choice="3"');
   assert(!body.includes('txReason')&&!body.includes('txRubric'));
  }
  assert.equal(z.count(n,m),66);
  assert(z.markdown(n,'mine').includes('个人作答记录'));assert(!z.markdown(n,'mine').includes(p.q[0][4]));
  assert(z.closePart(m,0,ts+121*N));assert(!z.closePart(m,0,ts+122*N));
  assert(z.scores(n,m)[0]===47,z.scores(n,m)[0]);
  assert(z.markdown(n,'mine').includes(p.q[0][4]));
  for(const o of tbl){
   checkShot('full/run/'+n+'/'+(o.i+1),'data-tf="b');
   for(const [k,x,j]of z.parts(o)){
    if(x){m.text[k]=x[4].toFixed(x[3]);fields++;assert(z.hit(m.text[k],x))}
    else{
     m.text[k]='工单 12 次。<evidence>有证据</evidence>';
     for(const i of o.c.s[j].b.keys()){m.marks[k+'-'+i]=true;ns++}
    }
   }
   assert.equal(z.caseScore(o,m).points,25)
  }
  m.text.calc760='计算过程';assert(z.closePart(m,1,ts+196*N));
  assert.equal(z.casesScore(n,m),75);
  checkShot('full/report/'+n+'/cases','&lt;evidence&gt;');assert(z.grade(m,1));assert(!z.grade(m,1));assert.equal(z.scores(n,m)[1],75);
  assert(z.fiction(n,ts+13*60*N));checkShot('full/run/'+n+'/79','data-tf="essay"');
  m.text.essay='<svg onload=fail>模拟</svg>';m.text.outline='提纲';
  assert(z.closePart(m,3,ts+15*60*N));for(const i of p.rubric.keys())m.marks['essay-'+i]=true;
  assert.equal(z.essayScore(n,m),75);assert(z.grade(m,2));
  for(const k of ['wrong','marks','cases','essay','all']){go('full/report/'+n+'/'+k);assert(!views.major().includes('<svg onload=fail>'))}
  for(const k of ['keys','mine'])go('full/print/'+n+'/'+k);
  assert(!z.markdown(n,'mine').includes('<svg onload=fail>'));assert(z.markdown(n,'mine').includes('&lt;svg'));
  assert.equal(z.scores(n,m).join(','),'47,75,75');
  const recovered=validatedBackup(JSON.parse(packState(local))).data.pm;
  assert.equal(z.scores(n,recovered.pmTests[n]).join(','),'47,75,75');
  assert.equal(recovered.pmTests[n].text.calc760,'计算过程');
  assert.equal(recovered.pmTests[n].text.outline,'提纲');
  assert.equal(recovered.results[p.items[1].id].miss,true);
  assert(z.hasMiss(pmFind(p.items[1].codes[0])));
 }
 assert.equal(fields,44);assert.equal(ns,175);
 const bad=JSON.parse(packState(local));
 bad.data.pm.pmChecks={junk:1};bad.data.pm.pmTests[1].ans[0]=15;
 bad.data.pm.pmTests[1].pos=199;bad.data.pm.pmTests[1].flag[81]=true;bad.data.pm.pmTests[1].text.outline='x'.repeat(9000);
 bad.data.pm.pmTests[1].marks.fake=true;bad.data.pm.pmTrials=[{t:NaN,n:1,s:[0,1,2]}];
 const safe=validatedBackup(bad).data.pm;assert(!safe.pmChecks.junk);assert.equal(safe.pmTests[1].ans[0],undefined);
 assert.equal(safe.pmTests[1].pos,0);assert.equal(safe.pmTests[1].text.outline.length,1600);assert(!safe.pmTests[1].flag[81]);assert(!safe.pmTests[1].marks.fake);assert.equal(safe.pmTrials.length,0);
 go('full');go('full/progress');go('full/redo');
 for(const item of pmSession.all)if(!item.a&&item.i<2){const m=z.make(item.n);m.qEnd=Date.now();m.ans[item.i]=item.answer;db.pmChecks[item.id]=m;go(z.path(item).slice(6))}
 check(views.mistakes());
 for(const g of pmSections){
  const sg=pmDash(g);assert.equal(pmCovers.svg(sg),fs.readFileSync('/workspace/scratch/pmpro/fulltests/original/'+sg+'.svg','utf8').trim())
 }
 local=src;setTrack('pm');console.log('Six papers',sets,fields,ns,'OK')
}

{
 const z=pmSession,qs=z.all.filter(o=>!o.a);
 const all=qs.map(o=>o.id);
 function lane(k){
  const g=z.queue(k);assert(g,k);go('full/lane/'+k);
  for(const o of g.list)go('full/lane/'+k+'/'+o.id);
  return g.list.map(o=>o.id)
 }
 for(const bad of ['s1-1-0','s01-1-1','d30_0','d31_1','c27','d60_61','d60_01','d30_1/pmtx9_11'])assert(!routeMajor('pm/major/full/lane/'+bad),bad);
 for(const n of [30,60])equal(pmBuildDays(n).flatMap(d=>lane('d'+n+'_'+d.day)),all);
 equal(PM.exam.flatMap(x=>lane('s'+pmDash(x.scope))),all);
 equal(pmChapters.flatMap(n=>lane('c'+n)),all);
 assert.equal(PM.exam.filter(x=>!z.syllabus(x)).length,0);
 for(const code of z.byCode.keys())assert(z.byCode.get(code).some(o=>!o.a));
 assert.equal(new Set(qs.map(o=>pmFind(o.codes[0]).scope)).size,271);
 console.log('PASS 271 scope groups, 26 chapter groups, both day plans with all questions')
}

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
