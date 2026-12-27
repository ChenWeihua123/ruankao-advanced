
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
 const z=pmReel,open=p=>go(p.slice(6)),home=z.selected(),results=(s,g=home,a={})=>z.hits(g,{raw:s,...a}).hits;
 for(const [k,n]of [['all',347],['items',3309],['lines',7211],['courses',9]])assert.equal(z[k].length,n,k);
 assert.equal(Math.round(z.total),92560);assert.equal(z.byID.size,347);
 for(const [map,size]of [[z.byPage,730],[z.byChapter,26],[z.byScope,271],[z.byCode,429]])assert.equal(map.size,size);
 assert.equal(z.lines.filter(c=>!c.spoken).length,11);
 assert.equal(z.cards.length,11804);assert.equal(z.cards.filter(h=>h.ask).length,2891);
 unique(z.cards.map(h=>h.plain));assert.equal(z.cards.filter(h=>h.f.kind==='series').length,6369);
 for(const h of z.cards){
  assert(h.title&&h.label&&h.body.length&&h.body.every(s=>typeof s==='string'));
  assert(!/undefined|NaN|\[object Object\]|\{\w+\}/.test(h.plain));
  assert.equal(z.decide(h.f,h.tag)?.h,h);
  keys.add('pm/'+z.learn(h))
 }
 assert.equal(results('八大绩效域').length,z.byChapter.get(18).length);
 assert.equal(results('十大管理').length,z.all.filter(f=>f.n>=8&&f.n<=17).length);
 assert.equal(results('ITTO').length,49);
 for(const q of ['CPI','EVM','ETC','EAC'])assert.equal(results(q)[0].o.u.code,'11.6.2');
 assert.equal(results('关键路径')[0].o.u.code,'10.7.2');
 for(const items of [z.all,z.items,z.lines])unique(items.map(t=>t.id));
 assert.equal(results('').length,347);
 equal(results('PDF 347').map(r=>r.link),results('教材 332 页').map(r=>r.link));
 equal(results('第25页').map(r=>r.link),results('PDF 40').map(r=>r.link));
 assert.equal(results('PDF 15').length,0);assert.equal(results('第 731 页').length,0);
 assert(results('消除了一比特',home,{only:true}).length>0);
 assert(results('工期',home,{only:true}).length>0&&results('工期',home,{only:true}).every(h=>!!h.c));
 assert(results('10.7.2').every(h=>h.o.codes.includes('10.7.2')||h.o.scopes.includes('10.7.2')));
 assert(results('第 10 章').every(h=>h.f.n===10));
 assert(results('大纲 10.7').every(h=>h.o.scopes.includes('10.7')));
 assert(results('2.2.3').some(h=>h.f.kind==='workshop'&&h.f.n===1));
 for(const x of ['play/fake/p1','play/series_1-1/s123456','play/series_1-1/p0','course/other','list/some','scope','page/0','page/731','unit/999','chapter/91','days/31/12','days/30/01','days/60/61','marks/a','map/0','course/series/1','days/60','days/60/abc','map/60'])assert(!routeMajor('pm/major/reel/'+x),x);
 open(z.base);
 for(const v of ['marks','map','list/done','list/saved','list/open','list/new','list/review'])open(z.base+'/'+v);
 for(const n of pmChapters){open(z.mapPath(n));open(z.chapter(n))}
 for(const c of z.courses)open(z.byKind(c.id));
 for(const n of [30,60]){
  let codes=[];
  for(let t=1;t<=n;t++){
   const g=z.selected('days',String(n),String(t)),p=z.plan(n,t),xs=results('',g);
   assert.equal(xs.length,p.d.list.length);
   equal(xs.map(x=>x.o.u.code),p.d.list.map(x=>x.code));codes.push(...xs.map(v=>v.o.u.code));open(g.url)
  }
  equal(codes,PM.units.map(o=>o.code))
 }
 for(const u of PM.units){
  const a=results('',z.selected('unit',pmDash(u.code)));
  assert(a.some(v=>v.f.kind==='series'&&v.o.u===u),u.code);
  assert(a.some(v=>v.f.kind==='clinic'&&v.o.u===u),u.code);
  open(z.unit(u))
 }
 for(const p of PM.exam){
  const a=results('',z.selected('scope',pmDash(p.scope)));
  assert(a.some(v=>v.f.kind==='bridge'&&v.o.scopes.includes(p.scope)),p.scope);
  assert(a.some(v=>v.f.kind==='series'&&v.o.scopes.includes(p.scope)),p.scope);open(z.scope(p.scope))
 }
 for(let n=1;n<=730;n++){
  const arr=z.byPage.get(n);
  assert(arr.some(o=>o.f.kind==='series'),n);open(z.page(n))
 }
 for(const f of z.all){
  assert(f.file&&f.no&&f.seconds>0&&f.title,f.id);
  assert(f.cues.length&&f.list.length);
  assert(f.list[0].at<.1,f.id);
  assert.equal(z.byID.get(f.id),f);
  assert.equal(z.cueSrt(f).split('-->').length-1,f.cues.length);
  const md=z.lessonMD(f);
  assert(!/(undefined|NaN|\[object Object\])/.test(md),f.id);
  assert.equal((md.match(/^## /gm)||[]).length,f.list.length);
  open(z.point(f));open(z.locate(f.cues.at(-1)));open(z.learn(f.deck.at(-1)));
  for(const o of f.list){
   assert(o.at>=0&&o.stop>o.at&&o.stop<=f.seconds);
   assert(o.long&&o.title&&o.lesson);
   assert.equal(z.at(f,o.at),o);assert.equal(z.decide(f,'p'+(o.ix+1)).o,o);
   keys.add('pm/'+z.part(o));keys.add('pm/'+o.long);keys.add('pm/'+o.lesson);
   assert.equal(z.band(f,o.at,'section').b,o.stop);
   for(const c of o.cues){
    assert(c.a>=o.at-.0001&&c.b>c.a&&c.b<=o.stop+.0005&&c.s.length,c.id);
    if(c.i>0)assert(c.a>=f.cues[c.i-1].b,c.id);
    assert.equal(z.cueAt(f,c.a),c);assert.equal(z.band(f,c.a,'line').b,c.b);
    assert.equal(z.decide(f,'s'+(c.i+1)).c,c);keys.add('pm/'+z.locate(c))
   }
  }
 }
 const a=z.all[0],orig=JSON.stringify(db),d=JSON.parse(orig);
 z.applyMark(a,'s1','<img src=foo onerror=alert(123)>');z.applyMark(a,'p2','');
 z.manual(a,true);z.watchStamp(a,12.231);
 assert(z.done(a));assert.equal(z.resumeTime(a),12.231);
 open('major/reel/marks');
 assert(!views.major().includes('<img src=foo'));
 assert.equal(z.toList().length,2);assert(z.mdLog().includes(z.locate(a.cues[0])));
 const raw=JSON.parse(JSON.stringify(db));
 raw.pmReels.bogus={};raw.pmReels[a.id].marks.s999={time:0,text:'no'};raw.pmReels[a.id].marks.s2={time:0,text:'t'.repeat(701)};
 const safe={};z.recover(safe,raw);assert.deepEqual(safe.pmReels,db.pmReels);
 z.applyMark(a,'p2',null);assert.equal(z.toList().length,1);
 Object.assign(db,d);
 console.log('PASS 347 films • 3309 parts • 7211 subtitle marks • 429 units • 271 outline objectives • 730 pages • 90 days • backups')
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
