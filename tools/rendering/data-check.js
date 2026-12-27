eval(fs.readFileSync('/workspace/scratch/pmpro/route-check.js','utf8')+';this.routeMajor=routeMajor;');
const assert=test;
const ids=[...allLessons,...archive,...caseBank,...caseMaps,...allSections,...Object.keys(trackInfo).flatMap(k=>timedItems(k)),...drills,...paperTopics,...reviewCards,...pmQA,...PM.quiz].map(x=>x.id);
assert.equal(ids.length,new Set(ids).size);
assert.deepEqual(Array.from(uniq(archive.map(q=>q.year))).sort(),[2022,2023,2024,2025,2026]);
for(const q of archive){
 assert(/^https?:\/\//.test(q.url)&&q.kind&&q.topic&&q.summary&&q.trap&&q.prompt&&q.answer&&q.keys.length,q.id);
 assert(q.trap.length>6&&q.answer.length>8,q.id);
 if(q.options){assert.equal(q.options.length,4);assert(q.correct>=0&&q.correct<4);assert.equal(uniq(q.options).length,4)}else assert(q.subject!=='综合知识')
}
assert.equal(processText.length,49);
assert.deepEqual(['启动','规划','执行','监控','收尾'].map(g=>processText.filter(p=>p[1]===g).length),[2,24,10,12,1]);
let n=0,f=0,links=0;
const available=o=>!o.includes('undefined')&&!o.includes('NaN')&&!o.includes('�')&&!o.includes('[object Object]');
const check=(html,id='')=>{assert(available(html),id+' content '+html?.match(/.{0,22}(?:undefined|NaN|�|\[object Object\]).{0,22}/)?.[0]);for(const m of html.matchAll(/href="#([a-z]+)(?:\/([\w-]+))?(?:\/([\w-]+))?/g)){const [,k,p,i]=m;assert(Object.hasOwn(trackInfo,k),k);if(p)assert(Object.hasOwn(views,p),p);if(p==='number'&&i)assert(validExercise(i,k),i);if(p==='plan'&&i)assert(+i>0&&+i<31,i);if(i&&['major','itto','outline'].includes(p)){assert(routeMajor(html.slice(m.index+7).split('"')[0]),m[0]);continue}if(i&&p!=='exams'&&p!=='number'&&p!=='plan'&&p!=='test'&&p!=='timed')assert(ids.includes(i),'unregistered link '+i);links++}};
for(const k of Object.keys(trackInfo)){
 setTrack(k);check(views.outline(),'outline');for(let s of Object.keys(state))delete state[s];
 assert.equal(books[k].length,lessonList.filter(l=>!l.special&&l.num<=books[k].length).length);
 assert(lessonList.find(l=>l.id===track+info.intro&&l.video));assert(trackCalc.some(c=>c.id===info.calc));
 const mock=mockPick(k);assert.equal(mock.length,75);assert.equal(uniq(mock.map(x=>x.prompt)).length,75);for(let v of [0,1,2,3])assert([18,19].includes(mock.filter(q=>q.correct===v).length));for(const q of mock){assert(findLesson(q.refId));assert.equal(uniq(q.options).length,4);assert(q.answer.length>9)} 
 if(k==='pm'){
  assert.equal(Object.values(goalExamples).flat().length,39);
  for(const id of letterPages.map(n=>'pm'+n)){
    const l=findLesson(id);assert(l&&domainGoals(id).length&&goalSource(id).includes('表 18-'));
    for(const [g,ex] of domainGoals(id)){assert(goalBlock(l).includes(g));assert(lessonMarkdown(l).includes(ex))}
  }
  assert.equal(processTables.length,49);assert.equal(sum(processTables.map(t=>t.columns.flat().length)),667);
  const terms=uniq(processTables.flatMap(t=>t.columns.flat()));
  for (const [i,t] of processTables.entries()){
   assert(t.columns.every(a=>a.length===uniq(a).length&&a.every(w=>w.length)));
   let x=processInfo(i); assert.equal(x.bk.sections[+x.section.split('.')[1]-1],x.p[2]);assert(x.page>=x.bk.page && x.page<x.start);
   assert(!x.p.join(' ').includes('商业文件'));assert(lessonMarkdown(findLesson('pm'+x.p[0])).includes(ittoRef(i)));
   params=['pr'+i];section='itto';check(views.itto(),'itto'+i)
  }
  for (const term of terms) {state.ittoQuery=term;assert(ittoResult().includes('ittoHit'),term)}
  state.ittoQuery='';assert.equal(ittoBridges().length,13);
  assert(available(ittoLibrary()));
 }
 for(const ids of info.clusters)for(const id of ids)assert(findLesson(k+id));
 for(const page of ['home','courses','exams','cases','math','recall','write','saved','stats','mistakes','test','papers','reading','sample','plan','cross','workbook','timed','itto','maps','check']){section=page;params=[];check(views[page](),page)}
 for(const [p,fld,opts] of [['courses','courseMode',['all','video','focus','todo','cross','road',...(k==='pm'?['process']:[])]],['write','writeTab',['topics','guide','examples','past','drafts','sample']],['cases','caseTab',['past','sets','how','focus']]]){
  section=p;for(const v of opts){state[fld]=v;check(views[p](),p+v)}
 }
 for(let y=2022;y<=2026;y++){assert(trackArchive.some(q=>q.year===y));section='exams';params=[String(y)];check(views.exams(),k+y)}
 assert(uniq(originalPapers.map(x=>x.url)).length===originalPapers.length);for(const x of originalPapers)assert(findLesson(x.ref)&&x.url.startsWith('https://')&&(x.pages>0||x.format));
 assert.equal(closeGroup().length,5);assert.equal(uniq(closeGroup().map(x=>x.q.year)).length,5);for(const x of closeGroup()){section='reading';params=[x.id];check(views.reading(),x.id);state.readChoice=x.correct;assert(x.options[x.correct]);check(views.reading(),x.id);check(readingMD(),k);check(paperReadingMD(),k)}
 assert.equal(booklets[track].paper.length,75);assert(booklets[k].paper.every(id=>byId(id).isDrill));assert.equal(fs.statSync('dist/print/'+track+'.pdf').size,booklets[k].size);
 for(let wt of ['entry','math','book']){section='workbook';params=[wt];check(views.workbook(),k+' print '+wt)}
 const plan=routeList();assert.equal(plan.length,30);assert.equal(uniq(plan.flatMap(p=>p.deck)).length,cards.length);assert.equal(uniq(plan.map(p=>p.target).filter(x=>trackCases.includes(x))).length,trackCases.length);assert.equal(uniq(plan.flatMap(p=>p.study)).length,lessonList.length);
 for(let day of plan){assert.equal(day.deck.length,5);assert.equal(uniq(day.deck).length,5);assert(validExercise(day.num,k));assert(day.study.every(l=>l.track===k));if(day.focus!=='test')assert.equal(day.target.track,k);section='plan';params=[String(day.day)];check(views.plan(),k+' day '+day.day)}
 check(routeMD(),k);check(crossMarkdown(),k);for(let item of crossList()){assert(trackCases.find(q=>q.id===item.practice));section='cross';params=[item.ref];check(views.cross(),item.ref)}
 for(const l of lessonList){assert(l.core.length>=2&&l.prompt&&l.answer&&l.lead&&l.name,l.id);section='notes';params=[l.id];check(views.notes(),l.id);check(lessonMarkdown(l),l.id);if(l.video){section='video';check(views.video(),l.id);assert(l.video.scenes.length>=3);assert(fs.existsSync('dist/media/'+l.id+'.mp4'))}}
 for(const c of cards){assert(findLesson(c.ref));section='recall';params=[c.id];check(views.recall(),c.id)}
 for(const code of ['a','b']){
  const qs=timedItems(k,code);assert.equal(qs.length,k==='pm'?3:5);
  for(const q of qs){
    assert.equal(q.parts.length,3);assert.equal(sum(q.parts.map(timedFull)),25);assert(q.context.length>=1);
    assert(q.related.every(id=>byId(id)&&byId(id).subject==='案例分析'));assert(q.refs.every(id=>findLesson(id)));
    assert(q.parts.every(p=>p.points.length>=2&&p.rubric.every(([v,s])=>v>=1&&v<=4&&s.length>=10)));
  }
  const m=db.timed=newTimed(k,code,105);m.selected=[0,1,2];section='timed';params=['run'];
  for(let i=0;i<qs.length;i++){m.pos=i;check(views.timed(),k+code+i)}
  assert(!timedMD(code).includes('核对与复盘'));assert(available(timedMD(code,'review')));
  m.end=Date.now();db.timed=null;db.scripts=[m];params=['report',String(m.end)];check(views.timed(),'timedReport');
  assert.equal(timedTotal(m),0);m.marks=m.marks.map(i=>i.map(a=>a.map(()=>true)));assert.equal(timedTotal(m),75);
  db.scripts=[];params=[];
 }
 const checksHere=sectionList();
 assert.equal(checksHere.length,({pm:120,arch:119,sa:142})[k]);assert.equal(checksHere.length,uniq(checksHere.map(x=>x.prompt)).length);
 for(const b of books[k])assert.deepEqual(checksHere.filter(x=>x.chapter===b.n).map(x=>x.part),b.sections);
 check(checkMD(), 'checks');
 for(const o of checksHere){
  assert(o.page>0&&o.part.length&&o.prompt.length>15&&o.answer.length>20&&typeof o.isTrue==='boolean',o.id);
  assert.equal(recordLink(o),'check/'+o.id);assert.equal(byId(o.id),o);
  if(o.topic)assert.equal(findLesson(o.topic).track,k);
  params=[o.id];section='check';state.revealedUnit='';const quiz=views.check();
  check(quiz,o.id);assert(!quiz.includes(esc(o.answer)));assert(quiz.includes(esc(o.prompt)));
  state.revealedUnit=o.id;db.results[o.id]={miss:!!(o.index%2)};const rev=views.check();check(rev,o.id);assert(rev.includes(esc(o.answer)));
  delete db.results[o.id]
 }
 state.revealedUnit='';params=[];
 for(const o of mapList()){
  assert.equal(o.steps.length,5);assert.equal(findLesson(o.lesson).track,k);assert.equal(byId(o.related).subject,'案例分析');
  for(const s of o.steps){assert(s.why.length>11);assert.equal(s.options[s.correct],s.answer);assert.equal(uniq(s.options).length,3)}
  if(o.calc)assert(trackCalc.find(x=>x.id===o.calc));assert.equal(recordLink(byId(o.id)),'maps/'+o.id);
  section='maps';params=[o.id];const m=mapMarks(o);check(views.maps(),o.id);
  m.values=o.steps.map(s=>s.correct);m.submitted=true;assert.equal(mapScore(o,m),5);check(views.maps(),o.id);
  assert.equal((mapSvg(o,m).match(/data-map-slot/g)||[]).length,5);
 }
 params=[];db.maps={};
 const groups=focusList();assert(trackArchive.filter(q=>q.subject==='案例分析').every(q=>groups.some(g=>g.items.includes(q))));
 for(const q of questions){section='question';params=[q.id,q.year?'exams':q.isDrill?'test':'cases'];check(views.question(),q.id);if(q.parts){assert(q.parts.length>=3);assert(findLesson(q.refId));assert(q.parts.every(p=>p.points.length>=2))}else check(provenance(q),q.id)}
 for(const p of [...ownTopics(),...trackArchive.filter(q=>q.subject==='论文')]){section='compose';params=[p.id];check(views.compose(),p.id);state.paperTab='project';check(paperPane(),p.id)}
 console.log(k,'lectures',lessonList.length,'videos',lessonList.filter(l=>l.video).length,'cases',trackCases.length,'cards',cards.length,'calculations',trackCalc.length,'essay',ownTopics().length,'archive',trackArchive.length,'links',uniq(trackArchive.map(q=>q.url)).length);
}
for(const def of calcTypes){
 setTrack(def.tracks[0]);
 const rndm=new Set();
 for(let i=0;i<1000;i++){
  const seed=(Math.imul(i,2654435761)+2049)>>>0;
  const ex=makeNum(def.id,seed);
  assert(ex.prompt.length>12);assert(validExercise(ex.id,track));assert(ex.fields.length);
  rndm.add(JSON.stringify([ex.prompt,ex.diagram,ex.table]));
  const nums=ex.fields.map(o=>o.answer);
  for(let v of ex.fields){assert(Number.isFinite(v.answer)&&v.steps&&v.label);if(v.digits===0)assert(Number.isInteger(v.answer));if(v.unit==='%')assert(v.answer>=0&&v.answer<=200);f++}
  if(ex.type==='cpm'){
   const [a,b,c,d,e,z]=ex.diagram;
   const longest=Math.max(a+b+d+z,a+c+e+z);
   assert.deepEqual(nums,[longest,a+b,longest-z-d,longest-(a+b+d+z),0,longest-(a+b+d+z)])
  }
  if(ex.type==='assign'){let b=Infinity;for(let a=1;a<=3;a++)for(let c=1;c<=3;c++){if(a===c)continue;b=Math.min(b,ex.table[1][a]+ex.table[2][c]+ex.table[3][6-a-c])}assert.equal(nums[0],b)}
  if(ex.type==='evm'){assert(nums[0]>nums[1]&&nums[2]<0&&nums[3]<0&&nums[4]<1&&nums[5]<1&&nums[6]>nums[0]);assert(Math.abs((nums[6]-nums[7])-(nums[1]-nums[2]))<.011)}
  if(ex.type==='parallel')assert(Math.abs(nums[1]+nums[2]-100)<1e-5&&nums[0]>=nums[1]);
  if(ex.type==='availability')assert(nums[1]>0&&Math.abs((1-nums[0]/100)*8760-nums[1])<.01&&nums[2]>99.94);
  if(ex.type==='baseline')assert(nums[0]<nums[1]);
  if(ex.type==='crash')assert(nums[2]>=nums[1]);
  if(ex.type==='crit')assert(nums[0]>=0);
  n++;
  if(i===0){section='number';params=[ex.id];check(views.number(),ex.id)}
 }
 assert(rndm.size>4,def.id);
}
console.log('PASS:',n,'generated questions;',f,'numeric fields;',links,'internal links;',uniq(archive.map(q=>q.url)).length,'archive URLs');
