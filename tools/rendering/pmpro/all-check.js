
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

{
 const book=pmPrintData['major-full'];
 assert.equal(book.pages,208);
 for(let i=0;i<6;i++){
  const l=5+i*20,k=125+i*12;
  assert.deepEqual(book.refs[i],[l,l+19,k,k+11]);assert.equal(book.items[i].length,79);
  for(const [q,[a,b]] of book.items[i].entries()){
   assert(a>l&&a<=l+15&&b>k&&b<=k+11);
   if(q>=75){assert.equal(a,l+12+q-75);assert.equal(b,k+8+q-75)}
  }
  const html=pmSession.view('paper',String(i+1));
  for(const a of [l,l+16,k])assert(html.includes('print/major-full.pdf#page='+a))
 }
 console.log('PASS all 474 page sets for six full exams, with three print links per set');
}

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
{
 const z=pmDesk,book=pmPrintData[z.book],open=p=>go(p.slice(6)),answers=[3,2,137,27,-61.20,1,75,2,500,92,14,25,3,58.8,25,1,28,3,6,5];
 equal(z.nums,pmCaseNums);equal(z.ns,PM.essays.map(t=>t.chapter));assert.equal(z.lookup.size,20*6+16*7);
 assert.equal(book.pages,118);equal(Object.keys(book.items),z.nums.map(String));assert.equal(z.projs.length,7);
 unique([...z.lookup.keys(),...pmIndex.keys(),...pmTrail.lookup.keys()]);
 for(const s of z.refs)go('studio'+(s[0]?'/'+s[0]:''));
 for(const g of z.projs){
  const [name,industry,source,url,fact]=g.ref;
  assert(g.rows.length&&name&&source&&/^https?:\/\//.test(url)&&fact);open(z.forProj(g.i));
 }
 for(const [key]of z.scopeKeys)if(key){go('studio/list/'+key);go('studio/print/'+key)}
 assert(!routeMajor('pm/major/studio/read/4'));assert(!routeMajor('pm/major/studio/read/5/7'));assert(!routeMajor('pm/major/studio/case/21'));
 const sample=z.all.flatMap(o=>o.a.q).map(q=>q[1]);unique(sample);unique(z.all.flatMap(o=>o.a.records));unique(z.all.map(o=>o.a.task));unique(z.all.map(o=>o.a.sample));
 const qByType=[...new Set(z.all.flatMap(o=>o.a.q.map(q=>q[0])))];equal(qByType,['正','误','缺']);
 const variants=['正','误','缺'];let count=0,wordN=0;
 for(const [k,c]of z.all.entries()){
  const {a,p,b,unit,n,quiz}=c;
  assert.equal(c.n,pmCaseNums[k]);assert.equal(c.unit.chapter,n);assert.equal(a.records.length,4);assert.equal(a.q.length,4);assert.equal(quiz.length,5);
  assert.equal(Number(a.calc[1]),answers[k]);assert.equal(z.parse(a.calc[1]),answers[k]);assert.equal(a.keys.length,3);assert(a.sample.length>=85);
  assert(!!p===(n>=5&&n<=20));assert.equal(b?b.project:c.g.i,c.g.i);
  open(z.forCase(n));assert.equal(book.items[n][0],5+k);assert.equal(book.items[n][1],25+k);
  const q=z.markdown(c),solution=z.markdown(c,'solution');
  assert(q.includes(a.task)&&q.includes(a.calc[0])&&!q.includes(a.sample)&&solution.includes(a.sample));
  for(const [key,claim,why]of a.q)assert(q.includes(claim)&&solution.includes(why)&&!q.includes(why));
  for(let m=0;m<81;m++)for(const v of [String(answers[k]),String(answers[k]+.25)]){
   const x=[0,1,2,3].map(j=>variants[Math.floor(m/3**j)%3]).concat(v);count++;
   assert(z.success(x,c));assert.equal(z.filled(x),5);
   const got=z.assess(c,x),expected=a.q.map(([t],i)=>t===x[i]).concat(Number(v)===answers[k]);assert.deepEqual(got,expected)
  }
  if(!p)continue;
  assert.equal(book.items[n][2],45+(n-5)*4);
  open(z.forRead(n));assert.equal(p.sections.length,6);assert.equal(c.parts.length,6);assert.equal(p.grid.length>=5,true);
  assert(p.grid.every(row=>row.length===p.grid[0].length&&row.every(cell=>cell.length)));
  assert(c.size>=2200&&c.size<=2600);wordN+=c.size;
  const txt=z.markdown(c,'article');assert(txt.includes(c.b.title)&&txt.includes('虚构')&&txt.includes(c.g.ref[3]));
  for(const [j,[k,h,note,paras]]of p.sections.entries()){
   const u=pmFind(k);assert(u&&u.chapter===n&&note&&h&&paras.length>=2);assert(z.forUnit(u).includes(z.forRead(n,j+1)));
   open(z.forRead(n,j+1));assert.equal(book.items[n][3+j],book.items[n][2]+1+Math.floor(j/2));
   for(const s of [...paras,note,pmDeskData.asks[n][j]])assert(txt.includes(s))
  }
 }
 unique(z.written.flatMap(c=>c.p.sections.flatMap(v=>v[3])));unique(Object.values(pmDeskData.asks).flat());
 for(const o of z.lookup.values()){
  assert.equal(byId(o.id),o);assert.equal(recordLink(o),z.path(o));assert.equal(itemKind(o),z.label(o));assert.equal(myLink(o,'mistakes'),recordLink(o));
 }
 for(const v of ['',' ','-','.','0x10','2+3','5%','NaN','Infinity','1e4','8万元','9-2','−.','。'])assert.equal(z.parse(v),null);
 for(const [v,r]of [['−６１．２０',-61.2],['＋２',2],[' +3.2 ',3.2],['-.5',-.5]])assert.equal(z.parse(v),r);
 const spans=(l,t)=>pmRanges(z.spans(l,t)).range;
 assert.equal(spans(z.all,['q']),'5-24');assert.equal(spans(z.all,['a']),'25-44');assert.equal(spans(z.all,z.printTypes.map(v=>v[0])),'5-118');
 assert.equal(spans([z.byN.get(9)],['paper','task']),'61-64, 110, 114');
 assert.equal(spans([z.byN.get(10)],['q','a','paper','task']),'12, 32, 65-68, 110, 115');
 for(const days of [30,60]){
  const tasks=pmBuildDays(days).map(d=>z.daily(d)).join('');for(const n of z.nums)assert(tasks.includes(z.forCase(n)+'"'),days+' d '+n);for(const n of z.ns)assert(tasks.includes(z.forRead(n)+'"'))
 }
 for(const n of pmCaseNums){go('cases/'+n);if(pmEssay(n))go('papers/'+n)}
 console.log('PASS 20 evidence packs, 16 essays, 96 prompts,',wordN,'characters,',count,'grading combinations,',z.lookup.size,'IDs');
}

{
 const z=pmTrail,b=pmPrintData[z.book],ar=z.art,open=p=>go(p.slice(6));
 const count=(a,n)=>assert.equal(a.length,n),strip=s=>s.trim().replace(/[\r\uFEFF]/g,'').split('\n').map(t=>t.trimEnd()).join('\n');
 assert.equal(b.pages,343);count(Object.keys(b.items),271);count(Object.keys(b.diagrams),45);count(z.films,26);count(z.main,271);
 count(z.drills,45);count(z.writing,271);count(z.all,587);unique(z.all.map(o=>o.id));unique(z.all.map(o=>z.path(o)));
 for(const s of ['setup','name','claim','why','proof','red','scope','anchor','voice'])unique(z.main.map(o=>o.q[s]));
 unique(z.main.map(o=>o.q.swap[2]));unique(z.main.map(o=>o.q.swap[3]));
 assert.equal(z.totalTime,13006.5);assert.equal(Math.round(z.voiceTime*1000),2635591);
 for(const x of ['','/list','/report','/recalc','/paper'])go('bridge'+x);
 for(const [k]of z.groups()){
  go('bridge/list/'+k);for(const [m]of z.modes)open(z.paperPath(k,m));
 }
 equal(z.byScope.keys(),PM.exam.map(x=>x.scope));equal(z.byCode.keys(),PM.units.filter(x=>!x.exercise).map(u=>u.code));
 count([...z.byPage.values()].flat(),268);
 count(z.main.filter(o=>o.q.ok),136);count(z.main.filter(o=>!o.q.place),136);
 let voices=0,segments=0,subs=0,pauses=0,an=0;
 for(const f of z.films){
  const {p,scenes}=f;
  open(z.procPath(f));open(z.viewPath(f));assert.equal(p.name,PM.titles[p.num],p.id);
  assert.equal(z.film(p.id),f);assert.equal(z.nOf(p.num),f);assert.equal(f.ff,f.seconds*12);
  assert.equal(f.items.length,p.qs.length);assert.equal(scenes.length,p.qs.length*2+2);assert.equal(scenes[0].pane,0);
  assert.equal(scenes.at(-1).pane,4);assert(scenes[0].length);
  const srt=fs.readFileSync('/workspace/scratch/pmpro/bridge/hq/c'+p.num+'.srt','utf8');
  assert.equal(strip(z.trackSrt(f)),strip(srt),p.id);
  const vl=strip(fs.readFileSync('dist/'+f.file+'.srt','utf8')).split(/\n\n/).map(r=>r.split('\n').slice(-1)[0]);
  assert.deepEqual(vl,scenes.flatMap(o=>o.subs.map(a=>a[2])));subs+=vl.length;
  let start=0,voice=-1;
  for(const s of scenes){
   open(z.viewPath(f,s.key));segments++;
   assert.equal(s.idx,scenes.indexOf(s));assert.equal(s.start,start);assert(s.stop>s.start&&s.t.every((v,i)=>i===0||s.t[i-1]<v));
   for(const n of [start,s.stop-1]){assert.equal(z.pointOf(f,n/12,'full'),s);assert.equal(z.frameOf(f,n/12,'full'),n)}
   for(const frame of uniq([...s.t.slice(0,-1),s.stop-1])){const body=ar.svg(f,frame);assert(/<svg/.test(body));check(body)}
   if(s.length){
    assert(s.subs.length>0&&s.v>voice);voice=s.v+s.length;voices++;
    for(const [a,d,t]of s.subs){assert(a>=0&&d<=s.length+.02&&a<d&&t.trim().length);assert(ar.caption(s,s.start+6+(a+d)*6).includes(t),s.key)}
   }else assert(!s.subs.length);
   if([1,4].includes(s.pane)){pauses++;assert.equal(z.atPause(s),z.skipToAnswer(s));assert.equal(z.pointOf(f,z.skipToAnswer(s),'full').pane,s.pane===1?3:4)}
   else{assert.equal(z.atPause(s),Infinity);assert.equal(z.skipToAnswer(s),s.start/12)}
   start=s.stop
  }
  assert.equal(start,f.ff);
  for(const o of f.items){
   const {q,k,scene,solution,units}=o;
   assert.equal(o.id,'pmh-'+q.anchor);assert.equal(o.plus.id,o.id+'-p');assert.equal(z.topic(k),o);assert.equal(z.main[q.i-1],o);
   assert.equal(z.byScope.get(q.scope),o);assert.equal(q.n,p.num);assert.equal(q.topic,o.exam.title);assert.deepEqual(units.map(u=>u.code),o.exam.units);
   assert.equal(scene.key,k);assert.equal(solution.key,k+'a');assert.equal(scene.stop,solution.start);
   if(q.page){assert(units.some(u=>q.page>=u.page&&q.page<=u.end),k);assert(z.byPage.get(q.page).includes(o))}else assert(p.num>24);
   for(const u of units){assert.equal(z.byCode.get(u.code),o);assert(z.forUnit(u).includes('#pm/'+z.path(o)));assert(z.forUnit(u).includes('#pm/'+z.play(o)))}
   assert(z.syllabus(o.exam).includes('#pm/'+z.path(o)));
   assert(z.pg(o)>=29&&z.pg(o)<=171);assert.equal(z.pg(o,true),z.pg(o)+143);
   assert.equal(ar.picks(q)[q.place],q.proof);assert.equal(ar.picks(q)[1-q.place],q.red);
   for(const x of ['0','1'])for(const y of ['A','B']){
    const r=z.mark(o,[x,y]),v=Number(q.ok===!!+x)+Number(y==='AB'[q.place]);
    assert.equal(r.right,v);assert.equal(r.pass,v===2);assert(r.valid)
   }
   assert(!z.mark(o,z.unpack('0-')).valid);assert(!z.mark(o,z.unpack('1C')).valid);
   for(const m of ['questions','answers','apply'])open(z.paperPath(k,m));
   if(ar.chart(q))assert(o.retry);
   if(o.retry){
    an++;assert(ar.chart(q));assert.equal(o.retry.root,o);check(ar.diagram(q));
    const row=o.retry.steps,a=row.map(x=>String(x[2]));
    assert(z.recalcMark(a,row).pass);assert(!z.recalcMark(a.slice(1),row).valid);
    for(let i=0;i<a.length;i++){
     const wrong=a.slice();wrong[i]=String(+wrong[i]+.1);
     const r=z.recalcMark(wrong,row);assert(!r.pass&&r.valid&&!r.bits[i]&&r.right===row.length-1);
     for(const v of ['','0x10','  ','12A','1,2','--1','1e11','Infinity','●','NaN','+','-.']){wrong[i]=v;assert(!z.recalcMark(wrong,row).valid,v)}
    }
    assert(b.diagrams[k][0]>=319&&b.diagrams[k][0]<334);assert(b.diagrams[k][1]>=334&&b.diagrams[k][1]<=341);
   }
  }
 }
 count(z.drills.flatMap(x=>x.steps),80);
 const rm=(k,a)=>z.recalcMark(a,z.topic('T'+k).retry.steps);
 assert(rm(111,['11:00','１１点半']).pass);assert(rm(139,['100%','83.3333333％']).pass);assert(rm(116,['−１','-2.00']).pass);
 assert(rm(152,['28,000','18，000']).pass);assert(!rm(139,['1','0.833']).pass);assert(!rm(111,['23:72','11:30']).valid);
 for(const [k]of z.mathSets){open(z.recalcPath(null,k));for(const o of z.drills)open(z.recalcPath(o,k))}
 for(const o of z.all){assert.equal(byId(o.id),o);assert.equal(recordLink(o),z.path(o));open(z.path(o))}
 assert.equal(segments,594);assert.equal(subs,784);assert.equal(voices,286);assert.equal(pauses,297);assert.equal(an,45);
 for(const n of [30,60]){
  const days=pmBuildDays(n),ready=new Map(days.flatMap(d=>d.list.map(u=>[u.code,d.day])));
  equal(days.flatMap(d=>z.day(n,d).map(o=>o.id)),z.main.map(o=>o.id));
  for(const d of days){
   const k='d'+n+'_'+d.day,a=z.day(n,d);assert.deepEqual(z.choose(k),a);
   open(z.listPath(k));for(const [m]of z.modes)open(z.paperPath(k,m));
   for(const o of a)assert.equal(Math.max(...o.units.map(u=>ready.get(u.code))),d.day)
  }
 }
 for(const [m] of z.modes){const md=z.markdown(z.main,m);assert(!/(undefined|NaN|\[object Object\])/.test(md));count(md.match(/^### T\d+/gm),271);for(const [,url]of md.matchAll(/\]\(https:\/\/[^#]+#(pm\/major\/[^\)]+)\)/g))assert(routeMajor(url),url);check(z.paperHTML(z.main,m,'全部'))}
 for(const url of ['T000','T272','C27','C01/bad','list/d30_31','paper/d60_0','recalc/T001','watch/C01/T067','apply/T027/bad','recalc/T035/bad','T001/unknown','paper/T221/other'])assert(!routeMajor('pm/major/bridge/'+url),url);
 console.log('PASS 26 syllabus films, 594 segments, 286 spoken, 784 captions, 297 pauses, 271 syllabus ↔ 405 units and 268 page anchors, 542 graded decisions, 271 open variations, 45 charts with 80 graded numbers, 2 study plans and 343-page PDF');
}
{
 const z=pmBoard,b=pmPrintData[z.book],ar=z.art,open=p=>go(p.slice(6));
 const count=(a,n)=>assert.equal(a.length,n),strip=s=>s.trim().replace(/[\r\uFEFF]/g,'').split('\n').map(t=>t.trimEnd()).join('\n');
 assert.equal(b.pages,101);count(Object.keys(b.items),39);count(z.films,8);count(z.main,39);
 count(z.questions,117);count(z.writing,47);count(z.all,164);count(z.sortedWork,47);unique(z.all.map(o=>o.id));unique(z.all.map(z.path));
 unique(z.main.map(o=>o.g.title));unique(z.main.map(o=>o.g.test));unique(z.main.map(o=>o.g.prompt));unique(z.main.map(o=>o.g.proc));
 assert.equal(z.totalTime,3499);assert.equal(Math.round(z.voiceTime*1000),945344);
 for(const x of ['','/list','/report','/sim','/write','/paper'])go('board'+x);
 for(const [k]of z.scopeOpts){
  go('board/list/'+k);for(const [m]of z.modes)open(z.paperPath(k,m));
 }
 for(let k=0;k<3;k++)count(z.main.filter(o=>o.g.index===k),13);
 let voices=0,segments=0,subs=0,pauses=0,pairs=0;
 for(const f of z.films){
  const {p,scenes}=f;
  open(z.procPath(f));open(z.viewPath(f));assert.equal(p.name,pmEvidence.get(f.items[0].k).label.replace(/绩效域.*/,'绩效域'),p.id);
  assert.equal(z.film(p.id),f);assert.equal(z.nOf(p.num),f);assert.equal(f.ff,f.seconds*12);
  assert.equal(z.byTable.get('t'+p.table),f);assert(pmAtlas.get('t'+p.table)?.table);
  assert.deepEqual(f.items.map(o=>o.g.name),f.units[2].targets.map(t=>t[0]));
  const srt=fs.readFileSync('/workspace/scratch/pmpro/board/hq/d'+p.num+'.srt','utf8');
  assert.equal(strip(z.trackSrt(f)),strip(srt),p.id);
  const vl=strip(fs.readFileSync('dist/'+f.file+'.srt','utf8')).split(/\n\n/).map(r=>r.split('\n').slice(-1)[0]);
  assert.deepEqual(vl,scenes.flatMap(o=>o.subs.map(a=>a[2])));
  let start=0,voice=0;
  for(const s of scenes){
   open(z.viewPath(f,s.key));segments++;
   assert.equal(s.idx,scenes.indexOf(s));assert.equal(s.start,start);assert(s.stop>s.start&&s.t.every((v,i)=>i===0||s.t[i-1]<v));
   for(const n of [start,s.stop-1]){assert.equal(z.pointOf(f,n/12,'full'),s);assert.equal(z.frameOf(f,n/12,'full'),n)}
   for(const frame of uniq([...s.t.slice(0,-1),s.stop-1])){const body=ar.svg(f,frame);assert(/<svg/.test(body));check(body)}
   if([0,2,4].includes(s.pane)){
    assert(s.length>0&&s.subs.length>0&&s.v>voice);
    let t=0;voices++;
    for(const [a,e,label] of s.subs){
     assert(a>=t-.001&&e>a&&e<=s.length+.002&&label,s.key+' '+[a,e,t,s.length].join(' '));
     assert.equal(ar.caption(s,start+6+(a+e)*6),label);t=e;subs++
    }
    assert(s.start+6+s.length*12<s.stop);voice=s.v+s.length
   }else assert(!s.length&&!s.subs.length);
   if([3,6].includes(s.pane)){
    pauses++;const tm=z.atPause(s);assert.equal(tm,s.pane===3?s.stop/12:s.t[1]/12);
    const before=ar.svg(f,tm*12-1),after=ar.svg(f,tm*12);
    if(s.pane===3){
     assert(!before.includes(s.g.calc.steps[0]));assert(after.includes(s.g.calc.steps[0]),s.key+' visible');
    }else{assert(!before.includes('复述要点'));assert(after.includes('复述要点'))}
   }else assert.equal(z.atPause(s),Infinity);
   start=s.stop
  }
  assert.equal(f.ff,start);assert(f.voice>=0);
  for(const o of f.items){
   const {g}=o;assert.equal(o.f,f);assert.equal(pmEvidence.get(o.k).pg,g.page);assert.equal(g.name,pmEvidence.get(o.k).focus);
   assert.equal(g.processName,pmWeave.film(g.p).p.name);
   assert.equal(z.topic(g.aux).g.title,g.relatedName);assert.notEqual(z.topic(g.aux).f,f);
   equal(g.letters,[0,1,2]);assert.equal(g.letters[g.index],0);unique(g.options.map(q=>q[0]));unique(g.options.map(q=>q[1]));
   assert.equal(z.pdfPage(o),11+Number(o.k.slice(1)));assert.equal(z.pdfPage(o,true),50+Number(o.k.slice(1)));
   assert.equal(z.topic(g.id),o);assert.equal(z.word(g.id),o.row[3]);assert.equal(o.scene.g,g);
   assert.equal(z.byScope.get(p.section).length,p.goals.length);
   unique(o.row.slice(0,3).map(x=>x.calc.ab.join('_')));
   for(const x of o.row.slice(0,3)){
    const c=x.calc;
    assert.deepEqual(c,boardMath.calculate(g,boardMath.preset(g,x.kind)),x.id);assert.deepEqual(c,z.fromPair(o,c.ab.join('_')));
    assert(z.mark(x,c.answers.concat(g.index)).pass);assert(!z.mark(x,['0','','']).pass);
    if(!x.kind)assert(!z.mark(x,c.answers.concat((g.index+1)%3)).pass);
    open(z.simPath(x,c.ab));check(ar.diagram(g,c));
    const rows=z.changes(g,c);for(const a of rows){
     const i=a.i;
     assert.equal(a.next.ab[i],a.prev.ab[i]+a.step);assert.equal(a.prev.status,c.status);assert.notEqual(a.next.status,c.status);
     assert.equal(a.next.ab[1-i],c.ab[1-i]);pairs++;
    }
   }
  }
 }
 for(const o of z.all){assert.equal(byId(o.id),o);assert.equal(recordLink(o),z.path(o));open(z.path(o))}
 assert.equal(segments,180);assert.equal(subs,278);assert.equal(voices,86);assert.equal(pauses,47);
 for(const n of [30,60])equal(pmBuildDays(n).flatMap(d=>z.day(n,d).map(o=>o.id)),z.main.map(o=>o.id));
 for(const [s,u,val] of [['−１，０００．２５ 元','元',-1000.25],['０％','%',0],[' .2 ','次',.2],['1,0','%',null],['1 2','%',null],['0x10','元',null],['千','次',null],['20%','个百分点',null]])assert.equal(z.parseNum(s,u),val);
 for(const [m] of z.modes){const md=z.markdown(z.questions,m);assert(!/(undefined|NaN|\[object Object\])/.test(md));count(md.match(/^### G\d+/gm),39);for(const [,url]of md.matchAll(/\]\(https:\/\/[^#]+#(pm\/major\/[^\)]+)\)/g))assert(routeMajor(url),url);check(z.paperHTML(z.questions,m,'全部'))}
 const s=z.points(z.questions);assert.equal(s.possible,273);assert.equal(s.attempts,0);
 for(const url of ['G00','G38/3','D9','watch/D4/G33','watch/D7/G01a','list/null','sim/G34/0_2','write/G40','paper/G32/bad'])assert(!routeMajor('pm/major/board/'+url),url);
 console.log('PASS 8 domain films, 180 segments, 86 voiced parts, 278 cues, 47 pauses, 39 mapped targets, 117 sets and 273 checks, 47 writings, '+pairs+' boundary changes, PDF sheets, Markdown and calendar joins');
}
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
{
 const ev=pmEvidence,pd=pmPrintData[ev.book],ls=ev.all;
 const take=p=>go(p.slice(6));
 assert.equal(pd.pages,141);
 assert.equal(ls.length,88);assert.equal(ev.lookup.size,88);assert.equal(ev.byUnit.size,171);
 unique(ls.map(o=>o.prompt));unique(ls.map(o=>o.id));
 assert.equal(sum(ls.map(o=>o.subs.length)),178);
 assert.equal(Math.round(ev.totalTime),5024);assert.equal(Math.round(ev.voiceTime),615);
 assert.equal(sum(ls.map(o=>o.keys.length)),264);
 assert.equal(sum(ls.slice(0,49).flatMap(o=>o.course.map(v=>v.items.length))),667);
 equal(ls.slice(0,49).map(o=>o.u.process),Array.from({length:49},(_,i)=>i));
 equal(ls.slice(49).map(o=>o.focus),PM.units.flatMap(u=>u.targets?.map(t=>t[0])||[]));
 go('evidence');go('evidence/goals');go('evidence/report');go('evidence/paper');
 for(const n of [30,60]){
  equal(pmBuildDays(n).flatMap(d=>ev.day(n,d).map(o=>o.code)),ls.map(o=>o.code));
  for(const d of pmBuildDays(n)){
   const rows=ev.day(n,d),k='d'+n+'_'+d.day;
   if(!rows.length)continue;
   const x=ev.dailyMD(n,d);
   assert(x.includes(ev.path(rows[0],k)));
   equal(rows.map(o=>o.code),ev.collection(k).rows.map(o=>o.code));
   take(ev.paperPath(k,'mix'));take(ev.path(rows[0],k));
  }
 }
 assert.equal(ev.films.length,18);
 for(const f of ev.films){
  take(ev.setPath(f));take(ev.resume(f));take(ev.paperPath('s'+f.n,'mix'));
  for(const o of f.rows) {
   assert.equal(o.stop,f.rows[o.i+1]?.start||o.stop);
   const points=[...ev.moments(o),o.stop];
   assert(points.every((p,j)=>j===0?p>=0:p>points[j-1]),o.code);
   assert(o.subs.length&&o.subs.every(([start,end,string])=>start>=o.reveal&&end<=o.steps[0]+.005&&end>start&&string.length),o.code);
   assert(o.script&&o.table&&o.chapter&&o.pg&&o.scope&&o.focus&&o.label&&o.course.length===3,o.code);
   assert.equal(o.course.flatMap(u=>ev.list(u)).filter(t=>t===o).length,3);
   assert(pmCut(o.scope).units.includes(o.u.code));assert(ev.syllabus(pmCut(o.scope)).includes('案例联训'));
   assert(ev.page(o.pg).includes(o.code));
   assert.equal(itemKind(o),'案例联训');assert.equal(byId(o.id),o);assert.equal(recordLink(o),ev.path(o));
   const pages=pd.items[o.code];assert(pages[0]>=4&&pages[0]<=52);assert.equal(pages[1],54+ls.indexOf(o));
   const pairs=ev.paired(o);assert.equal(pairs.length,2);assert(pairs[0]!==pairs[1]&&pairs.every(w=>w.goal!==o.goal),o.code);
   take(ev.path(o));take(ev.play(o));
   for(const k of ['start','diagram','step1','step2','step3','trap'])take(ev.play(o,k));
   check(personalRow(o,'stats'),o.id);
   check(ev.forUnit(o.u),o.id);check(ev.lineMD(o,'a'),o.id)
  }
 }
 for(const m of ['left','star','miss','all','due','pass','goal','process','note','weak00','weak01','weak02','weak10','weak11','weak12'])
  for(const t of ['answers','questions','mix'])take(ev.paperPath(m,t));
 assert.equal((ev.markdown(ls,'mix').match(/#### \[/g)||[]).length,176);
 for(const [,url] of ev.markdown(ls,'mix').matchAll(/\]\(https:\/\/[^#]+#(pm\/[^)]+)\)/g))keys.add(url);
 console.log('PASS 88 dual cases, 264 points, 18 films, 178 subtitles, 171 linked courses, 667 process entries, 39 goal checks, 88 PDF page pairs, two complete calendars');
}
let links=0,counts={},times=0;
for(const x of pool){
 const courses=pmReviewCourses(x);
 assert(courses.length&&courses.every(q=>q?.code&&codes.has(q.code)),x.id);
 const body=pmReview(x);check(body,x.id);
 for (const u of courses){
  for (const flag of [true,false])assert(body.includes('#pm/'+pmPath(u,flag)),x.id);
  if(u.page)assert(body.includes('#pm/major/page/'+u.page),u.code);
  assert(body.includes('major.pdf#page='+pmBookRange(u)[0]),x.id);links++
 }
 if(!x.numbers){check(personalRow(x,'stats'),x.id);check(personalRow(x,'saved'),x.id)}
}
for(const item of [...pmQA,...PM.quiz]){
 assert.equal(byId(item.id),item);check(personalRow(item,'stats'),item.id);check(personalRow(item,'saved'),item.id)
}
console.log('Questions',pool.length,'review links',links);
go();go('syllabus');go('practice');go('english');go('print');go('print/practice');go('print/films');go('print/lab');
 let covered=[];
 for(const [path,row]of Object.entries(pmLabBook.sets)){
  assert(routeMajor('pm/'+path),path);keys.add('pm/'+path);
  for(const [first,last]of [row.q,row.a])for(let x=first;x<=last;x++)covered.push(x);
 }
 assert.deepEqual(covered.sort((a,b)=>a-b),Array.from({length:pmLabBook.pages-5},(_,i)=>i+6));
 assert.equal(Object.keys(pmLabBook.sets).length,91);go('cases');go('papers');go('lab/crash');go('lab/irr');
go('solutions');go('lab');
{
 const mg=pmMargin,rows=mg.all;
 go('pages');assert.equal(rows.length,788);assert.equal(mg.lookup.size,788);assert.equal(mg.byPage.size,730);assert.equal(mg.byCode.size,426);
 for(const g of mg.groups){assert(g.list.length);go('pages/'+g.n);equal(mg.groupFor('c'+g.n).list.map(q=>q.id),g.list.map(q=>q.id));assert.equal(mg.groupFor('m'+g.n).list.length,0);assert.equal(mg.groupFor('t'+g.n).list.length,0)}
 for(const o of rows){
  const pg=pmPrintData['major-margin'].items[o.i];
  const code=o.p+'/'+o.slot;
  for(const ans of [false,true])assert(mg.pdf([o],'定位','minor',ans).includes('major-margin.pdf#page='+pg[+ans]));
  assert.equal(mg.find(o.p,o.slot),o);
  assert.equal(byId(o.id),o);assert.equal(recordLink(o),mg.path(o));
  assert(mg.list(o.u).includes(o));assert.equal(mg.groupFor('u'+pmDash(o.code)).url,pmPath(o.u));
  assert(pmByPage(o.p).includes(o.u),code+' '+o.code);assert.equal(o.n,o.u.chapter);
  assert(o.keys.length&&o.reason&&o.prompt&&o.name&&o.clean);
  assert(o.clean.split('【').length===1&&o.clean.split('】').length===1);
  const sh=mg.slides(o.u).filter(c=>c.pg===o);
  assert.equal(sh.length,2);assert.equal(sh[0].body[0],o.prompt);assert.equal(sh[1].body[1],o.reason);assert.equal(sh[1].body[0],o.clean);
  assert(sh[0].ask&&!sh[1].ask);
  check(mg.classroom(o,true,'',false));check(mg.classroom(o,false,'同学的 <测试>',false));
  check(personalRow(o,'saved'));check(personalRow(o,'stats'));
  go(mg.path(o,'u'+pmDash(o.code)).slice(6));go(mg.watch(o).slice(6));
  if(o.u.scope)assert(mg.groupFor('s'+pmDash(o.u.scope)).list.includes(o));
 }
 for(const n of [30,60]){
  const all=pmBuildDays(n).flatMap(d=>mg.day(n,d));
  equal(all.map(t=>t.id),rows.map(t=>t.id));
  assert.equal((pmAgendaMarkdown(n).match(/逐页精读　\[/g)||[]).length,pmBuildDays(n).filter(d=>mg.day(n,d).length).length)
 }
 assert.equal(sum(rows.map(t=>t.keys.length)),2028);assert.equal((mg.markdown(rows).match(/### \[/g)||[]).length,788);
 assert.equal((mg.markdown(rows,true).match(/### \[/g)||[]).length,1576);
 go('pages/paper');
 for(const g of [...mg.groups.map(t=>'c'+t.n),'all','miss','due','left','star','note','ok','s10-7','u1-1-1','f0','d60_60'])for(const m of ['questions','mix','answers'])go('pages/paper/'+g+'/'+m);
 console.log("Margin",rows.length,'questions',mg.price(rows),'sec',mg.groups.length,'chapters and 30/60 days pass')
}


{
 const w=pmWorkshop,b=pmPrintData['major-workshop'];
 go('workshop');go('workshop/paper');
 equal(Object.keys(b.items),w.all.map(o=>o.code));
 test.equal(w.films.length,24);test.equal(w.all.length,238);test.equal(w.all.filter(x=>x.quiet).length,4);
 let subs=0;
 for(const f of w.films){
  go(w.chapter(f.n).slice(6));go(w.play(f).slice(6));go('workshop/paper/'+f.n+'/mix');
  const lines=fs.readFileSync('dist/'+f.file+'.srt','utf8').trim().split(/\n\n/).map(row=>row.split('\n').at(-1));
  assert.deepEqual(f.rows.flatMap(x=>x.subs.map(t=>t[1])),lines);subs+=lines.length;
  test.equal(f.rows.length,pmCh(f.n).work.bookTasks.length);
  let time=0;
  for(const o of f.rows){
   test.equal(o.start,time);test(o.start<o.reveal&&o.reveal<o.review&&o.review<o.stop);time=o.stop;
   test.equal(o.u,pmFind(o.unit));test.equal(o.id,byId(o.id).id);test.equal(byId(o.id),o);test.equal(o.n,f.n);
   test(o.pg>=f.work.page&&o.pg<=f.work.end);
   test.equal(recordLink(o),w.path(o));
   test(w.byCode.get(o.unit).includes(o)&&w.forUnit(o.u).includes('#pm/'+w.path(o)),o.code);
   test.equal(o.ans,f.work.bookTasks[o.i][1]);test.equal(o.book,f.work.bookTasks[o.i][0]);
   test(o.reading.length>5&&o.subs.length>0&&o.how&&o.why);
   test(w.page(o.pg).includes('#pm/'+w.path(o)));
   for(const m of ['miss','left','ok','star','retry'])test(routeMajor('pm/'+w.path(o,m)));
   for (const [j,k]of ['q','a'].entries()){
    const pg=b.items[o.code][j],r=b.chapters[o.n][k];
    test(pg>=r[0]&&pg<=r[1],o.code);
    test(w.sheet(o,!!j).includes('major-workshop.pdf#page='+pg))
   }
   go(w.path(o).slice(6));go(w.play(f,o).slice(6));check(personalRow(o,'stats'),o.id)
  }
  test(Math.abs(time-f.seconds)<.01)
 }
 test.equal(subs,558);
 for(const m of ['left','star','miss','all'])for(const t of ['answers','questions','mix'])go('workshop/paper/'+m+'/'+t);
 console.log('Verified 238 prompts, questions and reference pages, 24 films, '+subs+' subtitles, links and print views')
}
go('clinic');go('clinic/paper');
unique([...pool,...lessonList,...pmQA,...PM.quiz,...ownTopics(),...pmClinic.all,...pmWorkshop.all,...pmMargin.all].map(q=>q.id));
equal(PM.units.map(u=>u.code),pmClinic.all.map(o=>o.code));
const clinicDone=[];
for(const f of pmClinic.films){
 go('clinic/'+f.n);go('clinic/'+f.n+'/film');go('clinic/paper/'+f.n+'/mix');
 test.equal(f.rows.length,pmCh(f.n).a.length);
 let time=0;
 for(const o of f.rows){
  test.equal(o.u,pmFind(o.code));test.equal(o.id,byId(o.id).id);test.equal(byId(o.id),o);test.equal(o.n,f.n);
  test.equal(o.start,time);test(o.start<o.reveal&&o.reveal<o.stop);time=o.stop;
  test(o.page===0?o.n>=25:o.u.page<=o.page&&o.page<=o.u.end);
  test.equal(recordLink(o),pmClinic.path(o));
  test.equal(o.options.length,3);test(o.key>=0&&o.key<3);test(new Set(o.options).size===3);
  go(pmClinic.path(o).slice(6));
  for(let path of [pmClinic.play(f,o),pmClinic.path(o,'miss')])test(routeMajor('pm/'+path));
  check(personalRow(o,'stats'),o.id);
  clinicDone.push(o.id)
 }
 test(Math.abs(time-f.seconds)<.01);
}
for(const n of [30,60]){
 const entries=[];
 for(const day of pmBuildDays(n)){
  const code='d'+n+'_'+day.day;
  for(const u of day.list){
   let o=pmClinic.byCode.get(u.code);test.equal(pmClinic.collect(o,code).mode,code);
   test.equal(pmClinic.collect(o,code).rows.length,day.list.length);
   const r=pmClinic.path(o,code);test(routeMajor('pm/'+r));entries.push(o.id)
  }
  go(pmClinic.path(pmClinic.byCode.get(day.first.code),code).slice(6))
 }
 equal(entries,clinicDone)
}
console.log('Verified 429 question, time and answer sets and practice links on all 90 study days');
assert.deepEqual([...pmLabKit.numbered.map(s=>s.ex)],Array.from({length:24},(_,i)=>i+1));
assert.equal(pmLabKit.all.length,64);assert.equal(pmLabKit.topics.length,17);
unique(pmLabKit.all.map(pmLabKit.hash));
for(const m of pmLabKit.topics)go('lab/'+m.key);
for(const s of pmLabKit.all){
 const r=pmLabKit.compute(s);go(pmLabKit.path(s).slice(6));check(pmLabKit.result(r),s.id);
 assert.equal(s.code,pmFind(s.code).code);
 for(const t of r.answers)test(pmLabKit.compare(t,String(t.v)));
 if(s.casePair)test(pmSolveView(s.casePair[0]).includes(pmLabKit.path(s)));
}
console.log('All calculators, tutorial results, and case links verified');
assert.equal(pmSolutions.length,25);
for(const v of pmSolutions){
 const n=v.n,topic=pmExample(n),q=v.questions,m=JSON.parse(fs.readFileSync('/workspace/scratch/pmpro/solutions/work/'+n+'.json'));
 assert(topic.exercise&&topic.tasks.length===3&&q.length===3&&topic.story===m.scenes[0].plot);
 assert.equal(v.subs.length,m.subs.length);
 const rows=pmSolveView(n);assert((rows.match(/class="pmScriptLine"/g)||[]).length===v.subs.length);
 go('solutions/'+n);
 for(const [i,ask]of q.entries()){
  go('solutions/'+n+'/'+ask.num);assert.equal(i+1,ask.num);
  assert.equal(m.scenes[4*i+1].plot,topic.tasks[i][0]);assert.equal(m.scenes[4*i+4].plot,topic.tasks[i][1]);
  assert(ask.at<ask.explain&&ask.explain<ask.review&&ask.review<(q[i+1]?.at||v.seconds));
  assert(rows.includes('data-cue="'+ask.explain+'"'));assert(pmScore(topic).includes(pmSolvePath(n,ask.num)));
 }
}
console.log('Case films',sum(pmSolutions.map(v=>v.seconds)).toFixed(1),'s',sum(pmSolutions.map(v=>v.subs.length)),'verified captions');

 {
   const p=pmClinic,items=p.all;
   const sheets=Array.from({length:97},(_,i)=>'p'+(i+4));
   assert.equal(p.tabulate(0).groups.length,271);
   equal(p.tabulate(0).drills.map(o=>o.code),PM.exam.flatMap(x=>x.units));
   equal(p.tabulate(0).caseRows.map(o=>o.code),PM.units.filter(u=>u.exercise).map(u=>u.code));
   const groups=sheets.map(k=>p.sheetSet(k));
   equal(groups.flatMap(g=>g.rows).map(o=>o.code),items.map(o=>o.code));
   assert.deepEqual(groups.flatMap(g=>g.rows).map(o=>o.code),items.map(o=>o.code));
   for(const g of groups){
    assert(g.rows.length>0);
    assert(g.rows.every(o=>pmPrintData['major-clinic'].items[pmDash(o.code)][0]===g.page));
    assert.equal(g.page,+g.key.slice(1));go('clinic/mark/'+g.key)
   }
   go('clinic/mark');go('clinic/mark/last');go('clinic/report');go('clinic/mark/all');
   for(const n of [30,60])for(const d of pmBuildDays(n)){
    const key='d'+n+'_'+d.day;
    assert.deepEqual(p.sheetSet(key).rows.map(o=>o.code),d.list.map(v=>v.code));
    go('clinic/mark/'+key)
   }
   for(const f of p.films){
    const name=String(f.n);
    go('clinic/report/'+name);go('clinic/mark/'+name);
    const set=p.sheetSet(name);assert.equal(set.rows,f.rows);const s=p.stamp(set.rows);
    assert.deepEqual(p.sheetSet(s).rows,set.rows);go('clinic/mark/'+s);
    assert.equal(p.grade(set.rows,f.rows.map(o=>'ABC'[o.key]).join('')).right,set.rows.length);
    assert.equal(p.grade(set.rows,'-'.repeat(set.rows.length)).omitted.length,set.rows.length)
   }
   for(const g of p.tabulate(0).groups){
    assert(g.stats.done===0);assert(g.stage==='left');assert(g.a.every(o=>o.u.scope===g.x.scope));
    go('clinic/mark/'+p.stamp(g.a))
   }
   assert(!p.sheetSet('s00zz'));assert(!p.sheetSet('s0000'));assert(!p.sheetSet('d60_61'));assert(!p.sheetSet('p101'));
   console.log('All 97 PDF pages, 26 chapters, 90 study days, all 271 scope sets reconciled. 429 unique, ordered answer slots')
 }

for(const n of pmChapters){go('chapter/'+n);go('syllabus/'+n);go('practice/'+n)}
for(const q of PM.quiz){assert(q.options[q.correct]&&q.prompt&&q.answer);go('test/'+q.id)}
for(const o of PM.essays)go('papers/'+o.chapter);
for(const o of pmCases)go('cases/'+o.chapter);
for(const o of pmQA){go('drill/'+o.id+'/'+o.chapter+'/all')}
for(let n=1;n<=730;n++){assert(pmByPage(n).length,'page '+n);go('page/'+n)}
for(let i=0;i<235;i++)go('english/'+i);
for(let e of PM.exam){assert(e.units.length);assert(e.units.every(c=>pmFind(c).scope===e.scope));go('syllabus/'+e.chapter+'/'+pmDash(e.scope))}
let slides=0,spoken=0,captions=0,ask=0,at=14;
for (const g of pmSections){
 const u=pmUnits(g),path='dist/series/'+pmDash(g);
 assert.equal(pmCovers.svg(pmDash(g)),fs.readFileSync('/workspace/scratch/pmpro/fulltests/original/'+pmDash(g)+'.svg','utf8').trim());
 assert.equal(decodeURIComponent(pmCovers.url(pmDash(g)).split(',').slice(1).join(',')),pmCovers.svg(pmDash(g)));
 for(const ext of ['.mp4','.srt'])assert(fs.statSync(path+ext).size>60,path+ext);
 const lines=fs.readFileSync(path+'.srt','utf8').trim().split(/\n\n/).map(row=>row.split('\n').at(-1));
 assert.deepEqual(u.flatMap(x=>x.subs.map(t=>t[1])),lines);
 assert.equal(u[0].start,0);assert.equal(u.at(-1).stop,PM.sections[g][2]);assert(u[0].lead);
 let last=0;for(const [i,item] of u.entries()){
  assert(item.start===last&&item.start<item.theoryAt&&item.theoryAt<item.pause&&item.pause<item.stop,item.code);last=item.stop;
  assert(item.subs.length>0&&item.theory);captions+=item.subs.length;
  assert(item.subs.every(([n,line])=>n>=item.start&&n<item.stop&&line));
  for(const t of item.subs)assert(t[1].length<=26,item.code);
  if(item.theoryVoice)spoken++;
  const arr=pmSlides(item);slides+=arr.length;times+=pmReadSecs(item);
  assert(arr.every(t=>t.title&&t.label&&t.body.join('')&&t.seconds>=6));
  assert.equal(arr.filter(t=>t.ask&&t.pg).length,pmMargin.list(item).length);const a=arr.filter(t=>t.ask&&!t.pg);assert.equal(a.length,item.exercise?3:1);ask+=a.length;
  const s=arr.map(t=>t.title+t.body.join('')).join('');
  const complete=[item.lead,item.teach,...item.detail||[],item.example,item.trap,item.ask,item.answer,item.story,...item.tasks?.flat()||[],...item.more?.flat()||[],...item.bookTasks?.flat()||[],...item.targets?.flat()||[]].filter(Boolean);
  for(const sub of complete)assert(s.includes(sub),item.code+' '+sub);
  const id=pmDash(item.code);go('read/'+id);go('watch/'+id);
  const p=pmBookRange(item);assert.equal(p[0],at);assert(p[1]>=at);at=p[1]+1;
  if(item.scope)assert(pmCut(item.scope).units.includes(item.code));
  else assert(item.bookTasks.length>0)
 }
}
assert.equal(at-1,pmGuide.pages);assert.equal(ask,477);
console.log('Series',slides,'study pages',times,'reading sec',captions,'captions',spoken,'voiced theory',ask,'questions');
for(const n of [30,60]){
 const d=pmBuildDays(n);assert.equal(d.length,n);const first=new Map();
 for(const t of d)for(const u of t.list)first.set(u.code,t.day);
 equal(d.flatMap(t=>t.list.map(q=>q.code)),codes);
 equal(d.flatMap(t=>t.wordIds),PM.lexicon.map((_,i)=>i));
 equal(d.flatMap(t=>t.refs),trackArchive.map(q=>q.id));
 equal(d.flatMap(t=>t.quiz.map(q=>q.id)),PM.quiz.map(q=>q.id));
 equal(d.flatMap(t=>t.work.map(t=>t.id)),pmQA.filter(q=>q.exercise).map(q=>q.id));
 equal(uniq(d.map(t=>t.calc?.id)),trackCalc.map(t=>t.id));
 equal(uniq(d.flatMap(t=>t.essay?[t.essay.id]:[])),PM.essays.map(q=>q.id));
 for(const t of d){for(const id of t.refs){
  const q=byId(id);assert(q.year&&first.get(pmReviewCourses(q)[0].code)<=t.day,id)
 }
 assert(t.earlier.every(u=>first.get(u.code)<t.day));
 go('schedule/'+n+'/'+t.day);go('print/'+n+'/'+t.day);
 }
 console.log(n,'days, minutes range',Math.min(...d.map(x=>Math.ceil(x.study/60))),Math.max(...d.map(x=>Math.ceil(x.study/60))));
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
