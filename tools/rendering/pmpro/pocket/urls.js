
const assert=test;
setTrack("pm");
const codes=new Set(PM.units.map(u=>u.code));
const keys=new Set(),tagged=new Set();let screens=0,alllinks=0;
const unique=items=>assert.equal(uniq(items).length,items.length);
const equal=(a,b)=>assert.deepEqual(Array.from(a).sort(),Array.from(b).sort());
eval(fs.readFileSync('/workspace/scratch/pmpro/route-check.js','utf8')+';this.routeMajor=routeMajor;');
{
 const path='/workspace/scratch/pmpro/pocket/';
 const urls=JSON.parse(fs.readFileSync(path+'proof.json','utf8')).external;
 const set=new Set(urls.filter(t=>t.startsWith(pmPublic)).map(x=>'pm/'+x.slice(pmPublic.length)));
 let bad=[...set].filter(r=>r!=='pm/exams'&&!routeMajor(r));console.log(set.size,'routes',bad.length,bad.slice(0,9));test(!bad.length);
 const all=JSON.parse(fs.readFileSync(path+'lib.json','utf8'));
 for(const u of all.notes){
  let v=pmFind(u.c);test.equal(u.s,v.scope);test.equal(u.title,pmItemName(v).split('　').slice(1).join('　'));
  test.equal(u.check[2],pmClinic.byCode.get(u.c).key);
  if(u.s){let t=pmTrail.byCode.get(u.c);test.equal(t.q.scope,u.s);test.equal(t.q.ok,u.test[5])}
  if(u.proc)test.equal(u.proc[0],pmWeave.byCode.get(u.c)[0].proc)
 }
 console.log('PASS all book, syllabus and lesson mappings');
}
