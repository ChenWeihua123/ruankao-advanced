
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
 const z=pmWeave,b=pmPrintData[z.book],ar=z.art,open=p=>go(p.slice(6));
 const count=(a,n)=>assert.equal(a.length,n),modes=['questions','blank','answers'];
 assert.equal(b.pages,260);count(Object.keys(b.items),716);count(z.films,49);
 count(z.cases,49);count(z.choices,667);count(z.words,667);count(z.units,716);count(z.all,1383);
 count(z.cases.filter(o=>o.options[0]===o.answer),25);
 unique(z.all.map(o=>o.id));unique(z.units.map(o=>o.k));unique(z.choices.map(o=>o.l.answer));unique(z.choices.map(o=>o.hint));
 assert.equal(z.byCode.size,147);assert.equal(z.byScope.size,49);assert.equal(z.byPage.size,201);assert.equal(z.byProc.size,49);
 assert.equal(z.lookup.size,1383);assert.equal(z.index.size,1459);count(z.termList,149);count(z.terms,1459);
 assert.equal(z.totalTime,15975.75);assert.equal(Math.round(z.voiceTime*1000),1191943);
 assert.equal(sum(z.choices.map(o=>o.l.tags.length)),2524);count(z.choices.filter(o=>o.l.q>o.l.p),89);
 for(let j=0;j<3;j++)count(z.choices.filter(o=>o.col===j),[239,247,181][j]);
 const strip=s=>s.trim().replace(/[\r\uFEFF]/g,'').split('\n').map(t=>t.trimEnd()).join('\n');
 let subs=0,segments=0,un=new Set();
 go('process');go('process/report');go('process/route');go('process/compare');go('process/paper');go('process/term');
 for(const f of z.films){
  const {p,scenes,grid}=f;
  assert.equal(grid.c.code,p.id);assert.equal(grid.table.k,'t'+p.table);assert.equal(grid.g,f.op);assert.equal(grid.o.k,p.ref);
  assert.equal(f.one.hint,p.decision);assert.equal(f.options[p.idx],p.yes);assert.equal(f.options[1-p.idx],p.no);
  assert(f.scopes.includes(p.section)&&f.scopes.length===1);
  assert.equal(z.film(p.id),f);assert.equal(z.nOf(p.num),f);assert.equal(f.ff,f.seconds*12);assert.equal(z.ceiling(f,'talk'),scenes[4].start/12);
  assert.equal(z.pdfPage(f.one),4+p.num);assert(z.pdfPage(f.one,true)>=54&&z.pdfPage(f.one,true)<=234);
  open(z.procPath(f));open(z.viewPath(f));open(z.setPath(p.id));
  const srt=fs.readFileSync('/workspace/scratch/pmpro/weave/hq/p'+p.num+'.srt','utf8');
  assert.equal(strip(z.trackSrt(f)),strip(srt),p.id);
  const vl=strip(fs.readFileSync('dist/'+f.file+'.srt','utf8')).split(/\n\n/).map(r=>r.split('\n').slice(-1)[0]);
  assert.deepEqual(vl,scenes.flatMap(o=>o.subs.map(a=>a[2])));
  let start=0,voice=0;
  for(const s of scenes){
   open(z.viewPath(f,s.key));segments++;
   assert.equal(s.idx,scenes.indexOf(s));assert.equal(s.start,start);assert(s.stop>s.start&&s.t.every((v,i)=>i===0||s.t[i-1]<v));
   for(const n of [start,s.stop-1]){assert.equal(z.pointOf(f,n/12,'full'),s);assert.equal(z.frameOf(f,n/12,'full'),n)}
   for(const frame of uniq([...s.t.slice(0,-1),s.stop-1])){const body=ar.svg(f,frame);assert(/<svg/.test(body));check(body)}
   if(s.idx<3){
    assert(s.length>0&&s.subs.length>0&&s.v>voice);
    let t=0;
    for(const [a,e,label] of s.subs){
     assert(a>=t-0.001&&e>a&&e<=s.length+.002&&label,s.key+' '+[a,e,t,s.length].join(' '));
     assert.equal(ar.caption(s,start+6+(a+e)*6),label);t=e;subs++
    }
    assert(s.start+6+s.length*12<s.stop);voice=s.v+s.length
   }else assert(!s.length&&!s.subs.length);
   if(s.idx===0)assert.equal(z.atPause(s),s.stop/12);
   else if(s.idx>=4)assert.equal(z.atPause(s),s.t[1]/12);
   else assert(!Number.isFinite(z.atPause(s)));
   start=s.stop
  }
  assert.equal(start,f.ff);assert.equal(scenes.at(-1).key,'test');
  for(let j=0;j<3;j++){
   open(z.procPath(f)+'/'+(j+1));
   const bucket=f.buckets[j];
   assert.equal(f.anchors[j].line,bucket[p.anchors[j][0]-1].l);
   assert.deepEqual(bucket.map(o=>o.l.title),bucket[0].u.items);
   assert.equal(bucket[0].u.process,p.num-1);
   const u='u'+pmDash(bucket[0].u.code);
   open(z.setPath(u));check(z.forUnit(bucket[0].u));assert.equal(z.collection(u).a.length,bucket.length)
  }
  for(const m of modes)open(z.paperPath(p.id,m));
  for(const o of f.rows){
   const w=z.word(o),l=o.l;
   assert.equal(f.scenes[o.slot+3],o.scene);assert.equal(o.scene.l,l);assert.equal(o.scene.key,o.k.slice(4));assert.equal(z.ask(w),o);
   assert(l.p>230&&l.q>=l.p&&l.q<570);assert(!o.hint.includes(o.answer)&&!o.hint.includes(w.answer),o.k);
   assert.equal(w.answer,l.answer.match(/【(.+?)】/)[1]);assert.equal(w.scene,o.scene);assert.equal(o.answer,l.title);
   assert(z.pdfPage(o,true)>z.pdfPage(f.one,true)&&z.pdfPage(o,true)<=234);
   for(const tag of [o.l.title,...o.l.tags])assert(z.termOf(tag).entries.includes(o));
   for(let n=l.p;n<=l.q;n++)assert(z.byPage.get(n).includes(o));
   for(let r=0;r<9;r++){
    const options=z.options(o,r);
    unique(options);count(options,4);assert(options.includes(l.title));count(options.filter(t=>z.accept(o,t)),1)
   }
   assert(!z.accept(w,'完全不符合题意的作答'));open(z.readPath(o));
  }
  for(const o of z.byProc.get(p.id)){
   assert.equal(z.lookup.get(o.id),o);assert.equal(byId(o.id),o);assert.equal(recordLink(o),z.path(o));assert(z.accept(o,o.answer));assert(!z.accept(o,''));
   open(z.path(o));
   const view=z.view(o.kind===2?'word':'ask',o.k);
   assert(view.includes('data-set-name="'+(o.kind?p.id:'case')+'"'),o.id);
   if(o.kind===2)assert(!view.split('id="wvFeedback"')[0].includes('<p class="wvFocus">'+o.answer+'</p>'));
  }
 }
 count(z.traces,12);count(z.pairs,20);assert.equal(subs,362);assert.equal(segments,912);count(z.traces.flatMap(t=>t.items),56);
 for(const r of z.traces){
  go('process/route/'+r.id);open(z.setPath(r.id));
  for(const {a,b,title,reason} of r.items){
   assert(a.col===2&&b.col===0&&a.proc!==b.proc&&reason.length>6);
   for(const o of [a,b]){assert(z.termOf(title).entries.includes(o));un.add(o.proc);assert(r.rows.includes(o))}
  }
 }
 assert.equal(un.size,49);
 for(const [x,y]of z.pairs){const a=z.nOf(x).p.id,b=z.nOf(y).p.id;open(z.pairPath(a,b));open(z.pairPath(b,a));open(z.setPath('a'+a+b))}
 for(const t of z.terms){
  assert.equal(z.index.get(t.k),t);assert.equal(z.termOf(t.name),t);unique(t.entries.map(o=>o.id));equal(t.entries.map(o=>o.id),t.groups.flat().map(o=>o.id));
  open(z.termPath(t.name));open(z.setPath(t.k));assert(z.collection(t.k).a.length===t.entries.length)
 }
 for(const s of 'all miss due fresh saved notes draft weak case input methods output updates cloze links'.split(' ')){
  open(z.setPath(s));for(const m of modes)open(z.paperPath(s,m))
 }
 for(let i=8;i<=17;i++){open(z.setPath('c'+i));check(z.chapter(i))}
 for(let g=0;g<5;g++)open(z.setPath('g'+g));
 for(const s of z.byScope.keys()){open(z.setPath('s'+pmDash(s)));check(z.syllabus(pmCut(s)))}
 for(const n of z.byPage.keys()){open(z.setPath('p'+n));check(z.page(n))}
 for(const n of [30,60]){
  let v=[];
  for(const d of pmBuildDays(n)){
   const k='d'+n+'_'+d.day,a=z.collection(k).a;v.push(...a);open(z.setPath(k));open(z.paperPath(k));
   if(a.length){assert(z.daily(n,d).includes(k));assert(z.dailyMD(n,d).includes(k));check(z.daily(n,d))}
  }
  equal(v.map(o=>o.k),z.choices.map(o=>o.k))
 }
 for(const [k,yes,no]of [
 ['P17-2-3',['5天','五天','５'],['.5','5万','四']],
 ['P19-3-1',['0.75','75%','０．７５'],['75','0.75万','0.75%']],
 ['P23-2-2',['-0.5','－０．５ 万元','-5000元','−.5万'],['0.5','5000元','-5000']],
 ['P23-2-3',['1.11','1.11111'],['1.01','11.1%']],
 ['P24-2-3',['2000元','0.2万','两千元'],['2万','两百元','2000万元']],
 ['P35-3-1',['75％','0.75'],['75','0.075','750%']],
 ['P45-3-3',['80％','0.8'],['80','8','八十%']]
 ]){const o=z.word(z.topic(k));for(const s of yes)assert(z.accept(o,s),k+' '+s);for(const s of no)assert(!z.accept(o,s),k+' '+s)}
 const pv=z.words.find(o=>o.answer==='PV、EV、AC');assert(z.accept(pv,'AC、PV 和 EV'));assert(!z.accept(pv,'ACPV'));
 const full=z.forPaper(z.collection());count(full,716);const q=z.markdown(full,'questions'),a=z.markdown(full),s=z.markdown(full,'blank');
 count(q.match(/一级条目　____/g),667);count(s.match(/（　　　　）/g),667);count(a.match(/对应板书 /g),667);count(a.match(/## /g).filter(Boolean),196);
 assert(!s.includes('【')&&!s.includes('】')&&!q.includes('对应板书'));
 for(const mode of modes)check(z.paperHTML(full,z.collection(),mode));
 console.log('PASS 49 process films, 912 aligned segments, 362 cues, 667 rows, 1383 exercises, 1459 entries, 20 pairs and reverse, 12 routes, 56 transfers, PDF and both day plans');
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
