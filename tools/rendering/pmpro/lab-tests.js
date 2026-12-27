
const assert=test;
setTrack('pm');
const kit=pmLabKit;
const input=(k,id)=>kit.normal(kit.entry(k,id));
const solve=(k,id,p={})=>kit.compute(kit.entry(k,id),{...input(k,id),...p});
const ref=e=>kit.compute(kit.numbered[e-1]).raw;
const close=(v,t,msg='')=>assert(Math.abs(v-t)<1e-6*Math.max(1,Math.abs(v),Math.abs(t)),msg+' '+v+' != '+t);
const eq=(v,t)=>assert.deepEqual(v,t);
const range=n=>Array.from({length:n},(_,i)=>i);
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
const invalid=(k,id,fields,text='')=>assert.throws(()=>solve(k,id,fields),e=>e instanceof RangeError&&(!text||e.message.includes(text)));
const examples=kit.numbered;
let seed=75461121;
function rand(n=100){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const data=a=>Object.fromEntries(a.map((x,i)=>['p'+i,String(x)]));
const matrix=m=>Object.fromEntries(m.flatMap((r,i)=>r.map((x,j)=>['r'+i+'c'+j,String(x)])));
const ids=kit.all.map(kit.hash);
const mark=/(undefined|NaN|Infinity|\[object Object\]|�)/;
assert.equal(new Set(ids).size,64);assert.equal(kit.topics.length,17);assert.equal(examples.length,24);
let answers=0;
for(const s of kit.all){
 const v=kit.compute(s),h=kit.result(v),t=kit.markdown(s);
 assert(!mark.test(h+t),s.id);
 assert.equal((h.match(/<article class="labStep">/g)||[]).length,v.steps.length);
 assert.equal((t.match(/^# /gm)||[]).length,1);
 assert(t.includes(s.ask));assert(t.includes(s.hint));
 assert.equal(v.answers.length,new Set(v.answers.map(a=>a.id)).size);
 assert(v.answers.length);
 for(const a of v.answers){
  assert(Number.isFinite(a.v));assert(kit.compare(a,String(a.v)),s.id+' '+a.v);
  const got=kit.answerRow(a).split('　').at(-1).split(' ')[0];
  assert(kit.compare(a,got),s.id+' printed '+got);
  assert(!kit.compare(a,String(a.v+.1))&&!kit.compare(a,'')&&!kit.compare(a,'1e2')&&!kit.compare(a,'<script>1</script>'));
  answers++;
 }
 for(const k in kit.normal(s))invalid(s.module,s.id,{[k]:''});
}
close(ref(1).pay,3);close(ref(2).ebit,200);close(ref(2).roi,40);close(ref(3).npv,44.47196850687);
close(ref(4).npv[0],1427.15040577);close(ref(4).npv[1],1777.08924502);assert(ref(4).npvr[0]>ref(4).npvr[1]);close(ref(5).pc[1],607.22835528);
close(ref(6).pay,8.58663267);close(ref(7).z,60882.35294118);eq(ref(8).x,[1,4]);close(ref(8).z,13);
eq(ref(9).flow,[[3,0,0,0],[0,0,3,4],[1,3,1,0]]);eq(ref(9).rounds.map(o=>o.now),[69,68]);close(ref(9).first,79);
eq(ref(10).match,[3,1,0,2]);close(ref(10).total,28);close(ref(11).rounds[0].delta,2);
close(ref(12).cost,14);eq(ref(12).routes[0],[0,1,1,0,0]);eq(ref(13).pick,[0,2,2]);close(ref(13).val,1800);
eq(ref(14).path,[0,1,4,8,7]);close(ref(14).weight,11);close(ref(15).weight,19);close(ref(16).v,1);close(ref(17).u,-200);
eq(range(7).map(i=>ref(18+i).winner.pick),[[3],[0],[1,2],[1,2],[2],[1],[2]]);
eq(range(7).map(i=>ref(18+i).winner.optimal),[200,50,75,100,100,60,30]);
close(solve('finance','q3').raw.years,2.1);eq(solve('linear','q4').raw.x,[20,24]);close(solve('linear','q4').raw.z,428000);
close(solve('network','q5').raw.weight,20);eq(solve('decision','q6').raw.winner.pick,[1]);
for(const [k,id,v] of [['contract','case',138],['contract','a',9.8],['contract','b',12],['contract','seller',92]])close(solve(k,id).raw.paid,v);
const e=solve('evm','case').raw;
close(e.es,3.4);close(e.cv,-6);close(e.sv,-12);close(e.time,-.6);close(e.eac[0],106);close(e.eac[1],112.5);close(e.eac[2],127.125);
const special=solve('evm','case',{p5:0,p3:0,p7:0}).raw;
assert(special.cpi===null&&special.spi===null&&special.eac[1]==null&&special.eac[2]==null&&special.es===null);
const terminal=solve('evm','case',{p3:100,p4:100,p5:105,p6:0}).raw;
assert(terminal.tcpi==null);assert(solve('evm','exhaust').raw.tcpi===null);
assert.equal(solve('schedule','base').raw.tf[2],2);eq(solve('schedule','short').raw.active,['ACD','ACE']);
assert.equal(solve('emv','balance').raw.saving,0);close(solve('quality','library').raw.cpk,2/3);close(solve('quality','center',{p2:11}).raw.cpk,1);
assert(!solve('quality','ticket').raw.inside&&solve('quality','ticket').raw.conform);
assert(solve('quality','library').raw.inside&&!solve('quality','library').raw.conform);
assert(solve('finance','e6',{p0:50}).raw.pay===null);eq(solve('finance','e5',{p0:0}).raw.pc,[1000,800,700]);
assert.equal(solve('transport','zero').raw.total,64);
invalid('finance','e2',{p5:500},'利息');invalid('finance','e1',{r0c0:0},'初始');
invalid('evm','case',{p9:9},'储备');invalid('evm','case',{p4:101},'BAC');invalid('evm','case',{p7:77},'上月');
invalid('decision','e23',{p2:1},'调整到 100');invalid('transport','e9',{p0:34},'总供给');invalid('transport','e9',{p0:2.4},'整数');
invalid('quality','center',{p3:0});invalid('linear','e8',{r0c0:0,r2c0:0});invalid('contract','case',{p4:100});
invalid('pert','simple',{r0c1:16});invalid('network','e14',{p1:-1},'整数');invalid('channel','case',{p1:'1e2'});
console.log('PASS 64 numerical sets, 24 examples, end questions, invalid fields and '+answers+' numeric checks');

// The independent transport oracle exhausts all feasible city allocations.
function exhaustive(c,a,b){
 let val=Infinity,count=0;
 const rec=(i,j,cost)=>{
  if(i===a.length){if(!sum(b)){val=Math.min(val,cost);count++}return}
  if(j===b.length){if(!a[i])rec(i+1,0,cost);return}
  const lastRow=i===a.length-1,lastCol=j===b.length-1;
  let lo=lastRow?b[j]:lastCol?a[i]:0,hi=Math.min(a[i],b[j]);
  for(let q=lo;q<=hi;q++){a[i]-=q;b[j]-=q;rec(i,j+1,cost+c[i][j]*q);b[j]+=q;a[i]+=q}
 };
 rec(0,0,0);
 return val
}
function perm(a){return a.length?a.flatMap((x,i)=>perm(a.filter((t,j)=>i!==j)).map(v=>[x,...v])):[[]]}
const p4=perm(range(4));
eq(ref(7).integer,{x:[0,970,0,2765],z:60875});
eq(solve("linear","tie").answers.map(a=>a.v),[10,0,3]);
const flat=solve('assign','e10',matrix(range(4).map(()=>range(4).map(()=>1))));
assert.equal(flat.raw.opts.length,24);assert(!kit.grade(flat,[4,4,1,2,2,4]).every(Boolean));
const more=solve('dynamic','e13',matrix(range(3).map(()=>range(5).map(()=>0))));
assert.equal(more.raw.solutions.length,10);
for(const row of more.raw.solutions)assert(kit.grade(more,[0,...row]).every(Boolean));
assert(!kit.grade(more,[0,0,0,0]).every(Boolean));
for(let it=0;it<1400;it++){
 let u=[0,0,0],v=[0,0,0,0],total=rand(13)+1;
 for(let j=0;j<total;j++){u[rand(3)]++;v[rand(4)]++}
 let c=range(3).map(()=>range(4).map(()=>rand(11)));
 const result=solve('transport','e9',{...matrix(c),...data([...u,...v])}).raw;
 close(result.total,exhaustive(c,u.slice(),v.slice()),'transport '+it);
 assert(result.first>=result.total);
 c=range(4).map(()=>range(4).map(()=>rand(23)));
 const assignment=solve('assign','e10',matrix(c)),ass=assignment.raw;
 close(ass.total,Math.min(...p4.map(p=>sum(p.map((x,j)=>c[j][x])))));
 assert.equal(new Set(ass.match).size,4);
 const optimal=p4.filter(p=>sum(p.map((x,j)=>c[j][x]))===ass.total);
 assert.equal(ass.solutions.length,optimal.length);
 for(const row of optimal)assert(kit.grade(assignment,[assignment.answers[0].v,ass.total,...row.map(x=>x+1)]).every(Boolean))
}
console.log('PASS 1,400 random transport tables against exhaustive flow enumeration and 1,400 assignment tables against 24 permutations');
for(let it=0;it<500;it++){
 const A=range(3).map(i=>[rand(9)+1,rand(9)+1,rand(36)+10]),c=[rand(20),rand(20)];
 const model=solve('linear','q4',matrix([...A,c])).raw;
 const oracle=[];
 for(let x=0;x<47;x++)for(let y=0;y<47;y++)if(A.every(r=>x*r[0]+y*r[1]<=r[2]))oracle.push(c[0]*x+c[1]*y);
 close(model.integer.z,Math.max(...oracle));
 assert(model.z>=model.integer.z-1e-7);
 assert(A.every(r=>dot(model.x,r)<=r[2]+1e-6));
 const forecast=solve('evm','case',{p4:1+rand(99),p5:1+rand(150)}).raw;
 close(forecast.eac[1],(forecast.bac/forecast.cpi));
 const q=range(4).map(()=>range(4).map(()=>rand(501)-200));
 const p1=rand(101),p2=rand(101-p1),p3=rand(101-p1-p2),p=[p1,p2,p3,100-p1-p2-p3];
 const {shown}=solve('decision','e23',{...matrix(q),...data([...p,0])}).raw;
 eq(shown[4].pick,shown[5].pick);eq(shown[4].pick,shown[6].pick);
 const costs=[rand(300),rand(300),rand(300)],yA=Array.from({length:3},()=>range(5).map(()=>rand(201)));
 const best=solve('dynamic','e13',matrix(yA)).raw;
 let limit=-Infinity;for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)limit=Math.max(yA[0][i]+yA[1][j]+yA[2][4-i-j],limit);
 close(best.val,limit);
 const pairs=kit.entry('network','e14').edge;
 const ar=range(pairs.length).map(()=>rand(37));
 const fw=range(9).map(i=>range(9).map(j=>i===j?0:1e4));
 pairs.forEach(([a,b],i)=>fw[a-1][b-1]=ar[i]);
 for(let v=0;v<9;v++)for(let a=0;a<9;a++)for(let b=0;b<9;b++)fw[a][b]=Math.min(fw[a][b],fw[a][v]+fw[v][b]);
 eq(solve('network','e14',data(ar)).raw.dist,fw[0]);
 const mst=kit.entry('network','q5').edge,weights=mst.map(()=>rand(50));
 const known=new Set([1]);let total=0;
 while(known.size<8){
  const k=range(mst.length).filter(j=>known.has(mst[j][0])!==known.has(mst[j][1])).sort((a,b)=>weights[a]-weights[b])[0];
  total+=weights[k];known.add(mst[k][0]);known.add(mst[k][1])
 }
 close(solve('network','q5',data(weights)).raw.weight,total);
 const [a,b,c1,x,y]=range(5).map(()=>rand(14)+1);
 const times=solve('schedule','base',data([a,b,c1,x,y])).raw;
 const duration=(b,c1)=>Math.max(a+b+x,a+c1+x,a+c1+y);
 close(times.deadline,duration(b,c1));close(times.tf[2],duration(b,c1)-duration(-1e6,c1));
 assert(times.ff.every((q,i)=>q>=0&&q<=times.tf[i]));
}
console.log('PASS 500 sets each of linear optimization, EAC, expected regret, budget DP, Floyd vs Dijkstra, Prim vs Kruskal, and CPM');
