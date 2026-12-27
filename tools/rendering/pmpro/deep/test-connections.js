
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
 const z=pmJourney,J=journeyArt;
 assert.equal(z.flat.length,1701);
 assert.equal(z.totalSubs,4153);assert.equal(Math.round(12*z.totalSec),774674);
 assert.equal(Math.round(z.voiceSec*1000),12916045);
 assert.equal(z.flat.filter(o=>o.test).length,429);
 assert.equal(z.flat.filter(o=>o.row).length,791);
 assert.equal(z.flat.filter(o=>o.row?.p).length,788);
 assert.equal(new Set(z.flat.filter(o=>o.row?.p).map(o=>o.row.p)).size,730);
 assert.equal(z.flat.filter(o=>o.kind==='series').length,429);
 assert.equal(z.flat.filter(o=>o.f&&!o.cc.length).length,1);
 equal(z.flat.filter(o=>o.kind==='series').map(o=>o.u.code),codes);
 equal(z.flat.filter(o=>o.kind==='clinic').map(o=>o.u.code),codes);
 equal(new Set(z.flat.filter(o=>o.row).map(o=>o.u.code)),codes);
 unique(z.flat.map(z.point));unique(z.flat.filter(o=>o.row).map(o=>o.data[3]));
 for(const path of ['deep','deep/marks','deep/page/730','deep/page/49/2'])go(path);
 for(const s of ['page/0','page/731','page/49/7','page/332/0','27','23/p239334','3/u1-1-1','read/3/p1','0','29/t2','6/t999999999','fake','read/27','marks/1','6/p558/other'])assert(!routeMajor('pm/major/deep/'+s),s);
 for(const m of z.all){
   const n=m.n;
   go('deep/scope/'+n);go('deep/'+n);go('deep/read/'+n);
   for(const r of PM.exam.filter(v=>v.chapter===n)){
     assert(routeMajor("pm/major/deep/scope/"+n+"/"+pmDash(r.scope)));
     for(const code of r.units)assert(routeMajor("pm/"+z.outcomePath(pmFind(code))),code)
   }go('deep/'+n+'/resume');
   const md=z.markdown(m,true);assert(!/undefined|NaN|\[object Object\]/.test(md));assert(md.includes(m.theme));assert(md.includes('视频/j'+n+'.mp4'));
   assert.equal(m.cues.length,(J.srt(m).match(/ --> /g)||[]).length);
   assert.equal(J.srt(m),fs.readFileSync('/workspace/scratch/pmpro/deep/plans/'+n+'.srt','utf8'));
   const off=JSON.parse(fs.readFileSync('/workspace/scratch/pmpro/deep/plans/'+n+'.json','utf8'));
   assert.equal(off.items.length,m.scenes.length);
   assert.equal(off.ticks,m.ticks);
   assert.deepEqual(off.cues,m.cues.map(c=>c.slice(0,3)));
   for(let [idx,o]of m.scenes.entries()){
    const path=z.point(o);go(path.slice(6));
    const time=z.decide(String(n),o.key);
    assert.equal(time.m,m);assert.equal(time.begin,o.start);assert.equal(J.at(m,time.begin),o);
    assert.equal(idx,o.idx);assert.equal(o.key,off.items[idx].key);
    assert.equal(o.start,off.items[idx].start);assert.equal(o.stop,off.items[idx].stop);
    if(o.file)assert(fs.existsSync('dist/'+o.file));
    assert(z.validRoute('read',String(n),o.key));assert(z.validRoute(String(n),'t'+o.start));assert.equal(z.decide(String(n),'t'+(o.stop-1)).begin,o.stop-1);
    if(o.row){
     const r=o.row;
     assert(md.includes(r.prompt)&&md.includes(r.clean)&&md.includes(r.reason)&&md.includes(o.data[3]),o.key);
     if(r.p){
      assert.equal(z.page(r.p,r.slot),path);
      assert.equal(z.decide('page',String(r.p),String(r.slot)).begin,o.start);
      for(const q of [String(r.p),'PDF '+(r.p+15),'第'+r.p+'页'])assert(z.filtered(q,'','').includes(o),q);
     }
     for(const [c,s]of [[o.start,r.prompt],[o.reveal,o.data[3]],[o.solve,r.clean],[o.stop-1,r.reason]]){
      const ops=J.scene(m,o,c);
      const content=ops.filter(t=>t[0]==='t').map(t=>t[3]).join('').replace(/\s/g,'');
      assert(content.includes(s.replace(/\s/g,'')),o.key);
      if(c===o.start){assert(!content.includes(r.clean.replace(/\s/g,'')),o.key);assert(!content.includes(o.data[3].replace(/\s/g,'')))}
     }
    }
    if(o.test)assert(md.includes(o.test.ex)&&md.includes(o.test.prompt)&&o.test.options.every(s=>md.includes(s)));
    if(o.kind==='series'){assert.equal(path,z.unit(o.u));assert(md.includes(o.u.key));assert(o.cc.length)}
   }
 }
 assert(z.filtered('only if','','card').length>=1);
 assert(z.filtered('赶工','process','card').some(o=>o.key==='p348'));
 assert.equal(z.decide('page','332').m,z.book(10));
 const dest={};z.recover(dest,{pmJourney:{9:{notes:{p1:{text:'evil',at:1},fake:{at:0,text:'x'}}},11:{pos:-1,notes:{intro:{text:'q'.repeat(4002),at:0}}}},pmJPace:-2,pmJMute:42,pmJMode:'fake',pmJLast:32});
 assert.equal(dest.pmJLast,0);assert(!dest.pmJMute);assert.equal(dest.pmJPace,1);assert.equal(dest.pmJMode,'full');assert(!dest.pmJourney[9]);assert.deepEqual(dest.pmJourney[11],{pos:0});
 console.log('PASS classroom covers 730 pages, 429 lectures, 791 problems, 429 quizzes, 26 openings and 26 conclusions, 4,153 captions, all links, mixed media timelines and backups');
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
