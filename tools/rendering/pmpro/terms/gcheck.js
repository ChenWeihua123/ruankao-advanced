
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
 const z=pmEnglishLab,G=readingArt;const path='deep/terms';
 assert.equal(z.films.length,26);assert.equal(z.allW.length,372);assert.equal(z.allQ.length,78);assert.equal(z.lookup.size,450);
 assert.equal(z.groups.length,8);assert(z.groups.every(([k])=>z.byTerm.get(k.toLowerCase()).length===2));
 assert.equal(z.other.length,8);assert.equal(z.atPage.size,219);
 assert.equal(z.films.reduce((s,f)=>s+f.seconds,0),11542);
 assert.equal(z.films.reduce((s,f)=>s+f.scenes.length,0),606);
 assert.equal(z.films.reduce((s,f)=>s+f.p.subs.length,0),111);
 assert.equal(Math.round(z.films.reduce((s,f)=>s+f.voice,0)*1000),357526);
 for(const r of ['', 'deck','vocab','pairs','miss'])go(path+(r?'/'+r:''));
 for(const r of ['0','27','2/v-1','3/w0','2/q0','2/a4','13/VC','15/w001','24/vw999','vocab/11','pairs/11','2/vq3/9'])assert(!routeMajor('pm/major/'+path+'/'+r),r);
 let correct=[0,0,0,0],links=0,frames=0;
 for(const f of z.films){
  const {p}=f,idx=p.num,local='pm/major/'+path+'/'+idx,n=path+'/'+idx;
  assert.equal(p.num,z.films.indexOf(f)+1);assert.equal(z.no(idx),f);assert.equal(z.film(p.id),f);
  assert.equal(z.anchor(f).n,idx);assert.equal(z.anchor(f).key,'p'+p.ref);
  assert.equal(p.qs.length,3);assert.equal(p.tips.length,3);assert.equal(f.ws.length,p.words.length);
  const info=JSON.parse(fs.readFileSync('/workspace/scratch/pmpro/terms/plan/g'+idx+'.json','utf8'));
  assert.equal(JSON.stringify(info.lesson),JSON.stringify(p));
  assert.equal(JSON.stringify(info.items),JSON.stringify(f.scenes));
  const sub=z.player.trackSrt(f);assert.equal(sub,fs.readFileSync('/workspace/scratch/pmpro/terms/hq/g'+idx+'.srt','utf8'));
  if(idx===23){assert.equal(f.voice,0);assert(!fs.existsSync('dist/'+f.file+'.m4a'))}
  else{
   assert(f.voice>10);assert.equal(f.voice,p.subs.at(-1)[1]);
   assert(fs.statSync('dist/'+f.file+'.m4a').size>30000);const a=fs.readFileSync('dist/'+f.file+'.srt','utf8');
   assert.equal(a,pmAtlas.trackSrt({rows:[{t:[-.5],subs:p.subs}]}))
  }
  for(const r of ['', 'test','key','deck','sheet','mark','v','vtalk','vread','vzh'])go(n+(r?'/'+r:''));
  const markdown=z.markdown(f),blank=z.markdown(f,false);assert(markdown.includes(p.en)&&markdown.includes(p.body)&&markdown.includes(p.zh));assert(!blank.includes(p.zh));
  for(const o of f.qs){
   assert.equal(byId(o.id),o);assert.equal(z.lookup.get(o.id),o);
   assert.equal(o.options.length,4);unique(o.options);assert(p.body.includes(o.q[3]));
   correct[o.correct]++;assert.equal(o.answer,o.q[5]);assert(markdown.includes(o.answer)&&!blank.includes(o.answer));
   for(const name of ['q','a','vq','va'])go(n+'/'+name+(o.j+1));
   assert.equal(z.courses(o).at(-1).code,'26.2');assert.equal(z.path(o),'major/'+n+'/a'+(o.j+1))
  }
  for(const o of f.ws){
   assert.equal(byId(o.id),o);assert.equal(o.u.n,idx);assert.equal(o.u.key,'p'+o.w[0]);
   assert.equal(o.u.u.chapter,idx);assert.equal(o.u.row.p||0,idx>24?0:+o.w[1].split(' ')[1]);
   assert(z.tags(o.u).includes(o.w[2]));assert(z.related(o.u));assert(markdown.includes(o.w[7]));assert(!blank.includes(o.w[7]));
   assert(z.courses(o).some(u=>u.code==='26.1'));
   go(n+'/w'+(o.j+1));go(n+'/vw'+(o.j+1))
  }
  let ff=0;
  for(const o of f.scenes){
   assert.equal(ff,o.start);ff=o.stop;assert.equal(G.at(f,o.stop-1),o);
   assert.equal(f.track.get(o.key),o);assert(routeMajor(local+'/v'+o.key));
   for(const k of G.frames(f,o)){
    frames++;assert(k>=o.start&&k<o.stop);assert.equal(G.at(f,k),o)
   }
  }
  assert.equal(ff,f.ff);assert.equal(p.voice,f.voice);
  for(const a of markdown.matchAll(/\]\((https:[^)]+)\)/g)){
   assert(a[1].startsWith(pmPublic));assert(routeMajor(a[1].split('#')[1]));links++
  }
 }
 assert.equal(frames,13619);assert.equal(correct.join(','),'20,20,19,19');
 for(let n of [30,60])for(const even of [false,true]){
  let a=pmBuildDays(n).map(d=>z.forDay(n,d.day,even));
  assert.equal(new Set(a.flatMap(d=>d.ws)).size,372);assert.equal(a.flatMap(d=>d.ws).length,372);
  assert.equal(new Set(a.flatMap(d=>d.items)).size,26);assert.equal(a.flatMap(d=>d.items).length,26);
  for(const row of a){
   if(even){assert(row.ws.length===Math.ceil(372/n)||row.ws.length===Math.floor(372/n));assert(row.items.length<=1)}
   else{
    const list=pmBuildDays(n)[row.day-1].list;
    for(const o of row.ws)assert(list.some(u=>u.code===o.u.u.code));
    for(const f of row.items)assert(list.some(u=>u.code===z.anchor(f).u.code))
   }
   go(z.schedule(n,row.day,even).slice(6))
  }
 }
 for(const r of ['b30_0','d30_31','b60_61','b10_1','d60_001','b30_1/v'])assert(!routeMajor('pm/major/'+path+'/'+r),r);
 const raw=personal(),safe=personal();
 for(const o of z.allW)raw.pmGCards[o.id]={date:'2026-01-01',next:'2026-02-01',level:5,ok:true};
 for(const o of z.allQ)raw.pmGA[o.id]=[1,2,3,0];
 const set=new Set();z.recover(safe,raw,set);assert.equal(set.size,450);assert.equal(JSON.stringify(safe.pmGCards),JSON.stringify(raw.pmGCards));assert.equal(JSON.stringify(safe.pmGA),JSON.stringify(raw.pmGA));
 console.log('PASS English lab, 26 courses, 1693 words, 372 cards, 78 questions, 606 chapters, 13619 frames, 111 cues, 25 narrations, worksheets, data, linked topics, '+links+' Markdown references');
}
