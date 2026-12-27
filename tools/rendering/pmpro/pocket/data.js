
const assert=test;
setTrack("pm");
const codes=new Set(PM.units.map(u=>u.code));
const keys=new Set(),tagged=new Set();let screens=0,alllinks=0;
const unique=items=>assert.equal(uniq(items).length,items.length);
const equal=(a,b)=>assert.deepEqual(Array.from(a).sort(),Array.from(b).sort());
eval(fs.readFileSync('/workspace/scratch/pmpro/route-check.js','utf8')+';this.routeMajor=routeMajor;');
{
const books=['major','major-bridge','major-clinic','major-margin','major-workshop','major-atlas','major-process','major-board','major-evidence','major-lab','major-studio','major-practice','major-full','major-reading'];
const key=(n)=>pmPrintData[books[n-1]],dbP={chapters:pmClasses.map(c=>[c.n,c.name]),books:books.map(k=>[pmPrintData[k].title,pmPrintData[k].pages]),public:pmPublic,source:pmSource};
const mark=a=>a?pmDash(a):'',path=h=>h.split('#pm/').at(-1), units=PM.units;
const group=(k,i)=>key(k).items[i],range=(q,a)=>[...q,...a];
const seen=new Set;
function route(val){test(routeMajor('pm/'+val),val);seen.add(val);return val}
dbP.notes=units.map(t=>{
 let c=t.code,z=t.chapter,s=pmTrail.byCode.get(c),q=pmClinic.byCode.get(c),b=pmBoard.byCode.get(c),pr=pmWeave.byCode.get(c)||[],kind=t.kind==='exercise',work=key(5).chapters[z];
 test(q&&q.key>=0&&q.key<3);
 const row={c,n:z,title:pmItemName(t).split('　').slice(1).join('　'),p:t.page,e:t.end,theme:t.key,ws:pmBookRange(t),type:t.kind,clip:route(pmJourney.unit(t)),
 explain:t.teach,detail:t.detail,story:t.example,attention:t.trap,ask:t.ask,answer:t.answer,extra:t.more,s:t.scope,
 check:[q.prompt,q.options,q.key,q.ex,q.clue,...group(3,mark(c))]};
 if(kind)Object.assign(row,{story:t.story,tasks:t.tasks.map(a=>a.slice(0,2)),w:range(work.q,work.a)});
 if(s){const a=s.q;row.test=[s.k,a.topic,a.name,a.setup,a.claim,a.ok,a.proof,a.why,...a.swap.slice(2,4),...group(2,s.k)];test.equal(row.test.length,12)}
 if(b)row.targets=b.items.map(i=>[i.k,i.g.name,...group(8,i.k),...group(9,i.k)]);
 if(pr.length)row.proc=[pr[0].proc,pr[0].f.p.name,...group(9,pr[0].proc),pr.map(j=>[j.l.title||j.answer,group(7,j.k)[1],j.hint,j.l.answer]),...group(7,pr[0].proc)];
 return row
});
dbP.figures=pmAtlas.all.map(o=>[o.code,o.title,o.p,o.end,...group(6,o.k),o.tag,o.k,o.mode,o.nodes,o.note,o.prompt,o.ans,o.trap,route(pmAtlas.path(o))]);
dbP.works=pmWorkshop.all.map(o=>[o.n,o.unit,o.pg,o.code,o.book,o.prompt,o.why,o.how,o.ans,...group(5,o.code),route(pmWorkshop.path(o)),o.reading]);
dbP.physical=pmMargin.all.map(m=>[m.p,m.code,m.name,m.prompt,m.clean,m.reason,...group(4,m.i),route(pmJourney.page(m.p,m.slot))]);
dbP.six=pmSession.all.map(o=>[o.n,o.i+1,o.codes,o.head,...group(13,o.n-1)[o.i],o.options,o.answer,o.why,route(pmSession.path(o))]);
dbP.sets=key(13).refs;
dbP.past=trackArchive.map((o,i)=>[o.year,o.season,o.topic,o.subject,o.kind,o.source,o.url,o.summary,o.prompt,o.options,o.correct,o.answer,o.trap,pmSheets['t'+i],pmSheets['a'+i],pmReviewCourses(o).map(t=>t.code)]);
dbP.studio=key(11).items;
dbP.english=pmEnglishLab.films.map(({p})=>[p.num,p.en,p.title,p.body,p.zh,p.qs,key(14).toc['q'+p.num],key(14).toc['a'+p.num],route('major/deep/terms/'+p.num+'/test')]);
dbP.words=pmEnglishLab.allW.map((o,i)=>[o.u.u.code,...o.w.slice(1),key(14).toc['w'+(1+Math.floor(i/6))]]);
dbP.calc=[...pmLabKit.all,{title:'关键路径与赶工费',code:'10.9',module:'crash'},{title:'净现值和内部收益率',code:'21.3',module:'irr'}].map((o,i)=>{
 const url=route(i<64?pmLabKit.path(o):'major/lab/'+o.module),info=key(10).sets[url];test.equal(info.id,'J'+String(i+1).padStart(2,'0'));
 return [info.id,o.title,pmLabKit.topics.find(t=>o.module===t.key).title,o.code,...range(info.q,info.a),url]});
dbP.cases=pmSolutions.map((o,i)=>{let url=route('major/solutions/'+o.n),p=key(10).sets[url];return [p.id,o.title,...range(p.q,p.a),url]});
dbP.routine=cards.map(t=>[t.label,+t.ref.match(/(\d+)/)[1],t.prompt,t.answer,t.deck])
dbP.evidence=pmEvidence.all.map(t=>[t.code,t.u.code,t.chapter,t.scope,t.label,t.focus,t.name,t.prompt,t.points,t.error,t.more,t.pair,...group(9,t.code),route(pmEvidence.path(t))])
dbP.recalc=pmTrail.drills.map(t=>[t.k,t.q.scope,t.q.name,t.q.setup,t.prompt,t.steps,t.answer,...key(2).diagrams[t.k],route(pmTrail.recalcPath(t)),fs.readFileSync('/workspace/ruankao-advanced/信息系统项目管理师/高项专题/考纲跟学/图解/'+t.k+'.svg','utf8')])
test.equal(dbP.routine.length,143);test.equal(dbP.evidence.length,88);test.equal(dbP.recalc.length,45);
for(let n=1;n<=730;n++)route('major/page/'+n);
for(let n=1;n<=6;n++)route('major/full/paper/'+n);

dbP.days={};for(const n of [30,60]){
 dbP.days[n]=pmBuildDays(n).map(d=>{
 const e=pmEnglishLab.forDay(n,d.day,true);
 return [d.tag,d.list.map(t=>t.code),e.ws.map(o=>pmEnglishLab.allW.indexOf(o)),e.items.map(f=>f.p.num),route('major/schedule/'+n+'/'+d.day)]
 });
}
for(let n=1;n<=26;n++)route('major/deep/'+n);
for(const x of dbP.notes)if(x.s)route('major/deep/scope/'+x.n+'/'+mark(x.s));
console.log('PASS',dbP.notes.length, dbP.words.length, dbP.physical.length, new Set(dbP.notes.filter(x=>x.s).map(x=>x.s)).size, seen.size, 'routes');
console.log(JSON.stringify(dbP.notes[1]).slice(0,216), JSON.stringify(dbP.chapters).slice(0,235),JSON.stringify(dbP.calc[64]));
fs.writeFileSync('/workspace/scratch/pmpro/pocket/data.json',JSON.stringify(dbP))
}
