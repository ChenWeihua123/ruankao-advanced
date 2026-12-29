'use strict';
// 把动画中的各步数字与独立求解的结果对照。教材页码均用第四版印刷页。
const assert=require('node:assert/strict');
const {read}=require('./cases.cjs');
const rows=read();
function at(key){const row=rows[key-1];assert.equal(Number(row.key),key);return row}
function fig(key,n,mode){
  const [name,...args]=at(key).film.nodes[0].steps[n-1].drawing;
  assert.equal(name,mode,'图解不对应 '+key+'/'+n);
  return args
}
function has(k,...values){
  const all=JSON.stringify(at(k));
  for(const v of values)assert(all.includes(String(v)),'第 '+k+' 段缺少计算值 '+v)
}
const number=s=>+String(s).replace('−','-');
function matrix(k,n){
  const a=fig(k,n,'grid');return [[a[3],a[4]],[a[6],a[7]]].map(r=>r.map(number))
}
const sum=a=>a.reduce((a,b)=>a+b,0);
const total=a=>sum(a.flat());
const near=(n,v,d=1e-6)=>assert(Math.abs(n-v)<d,n+' 与 '+v+' 不相等');
const range=(n)=>Array.from({length:n},(_,k)=>k);
const styles=new Set();
let diagrams=0;
for(const r of rows){
  const f=r.film,n=f.nodes[0],last=f.subs.at(-1);
  assert(n.at===n.steps[0].at&&last[1]<n.recap&&n.recap<n.outro);
  assert.equal(r.frames,Math.round(f.duration*24));
  for(const [i,s]of n.steps.entries()){
    const b=n.steps[i+1]?.at??n.recap;
    const lines=f.subs.filter(([t])=>t>=s.at&&t<b);
    assert(lines.length&&b-s.at>=5.95-1e-5);
    assert(lines.every(([t,e],i)=>e>t&&e<b&&(i===0||t>lines[i-1][1])));
    if(!s.drawing)continue;
    const [type,...a]=s.drawing;diagrams++;styles.add(type);
    if(type==='bars'){
      assert(a[0]&&a[2]&&a[4]);assert(a[1]>=0&&a[3]>=0&&Math.max(a[1],a[3])>0)
    }
    if(type==='ratio')assert(+a[0]>=0&&+a[0]<=+a[1]&&+a[1]>0);
    if(type==='math'||type==='steps')assert(a.length>=(type==='steps'?2:1)&&a.length<=4);
    if(type==='grid')assert(a.length===9||a.length===10&&/^[0-3]+$/.test(a[9]));
    if(type==='fleet')assert.equal(+a[0]*+a[1],+a[2]);
    if(type==='range')assert(+a[0]<=+a[1]&&+a[1]<=+a[2])
  }
}
assert.equal(diagrams,252);
assert.equal(styles.size,31);
const groups=[1,2].map(n=>fig(1,n,'crowd').map(Number));
near(sum(groups.map(([n,t])=>n*t))/sum(groups.map(a=>a[0])),5.6);
has(1,'5.6');
const cumulative=[-100,-100+66/1.1,-100+66/1.1+66/1.21];
fig(22,2,'balance').forEach((x,i)=>near(cumulative[i],number(x),.0051));
has(22,(1+40/(66/1.21)).toFixed(2),(100/66).toFixed(2));
for(const [o,m,p,e,w]of [[2,5,8,5,5],[2,5,14,7,6]]){
  near((o+m+p)/3,e);near((o+4*m+p)/6,w);near((2*m-o-p)/6,w-e)
}
near(Math.sqrt(18.45),4.3,.01);
has(50,'46.7','55.3','68%','84%');
const baseline=fig(51,1,'crash').slice(0,4).map(number);
const after=fig(51,2,'crash').slice(0,4).map(number);
assert.deepEqual(after,baseline.map(x=>x-5));
const candidates=[];
for(const j of range(3))for(const n of range(4))for(const g of range(2))for(const m of range(2)){
  const paths=baseline.map((t,i)=>t-j-n-(i<2?g:0)-(i%2?0:m));
  if(Math.max(...paths)<=38)candidates.push([j*100+n*120+150*(g+m),paths])
}
const best=Math.min(...candidates.map(c=>c[0]));
assert.equal(best,710);
assert.deepEqual(candidates.filter(a=>a[0]===best).map(a=>a[1]).sort(),[3,4].map(i=>fig(51,i,'crash').slice(0,4).map(number)).sort());
has(51,best);
for(const [k,rate,terms] of [[69,.8,[[.4,8],[.6,-4]]],[72,1.6,[[.4,10],[.3,-8],[.3,0]]]]){
  near(sum(terms.map(t=>t[0])),1);near(sum(terms.map(([p,x])=>p*x)),rate);has(k,rate)
}
near(120+10-.2*(120-100),126);has(78,'126');
const [bac,ev,ac,pv]=[60,24,27,30],cpi=ev/ac,spi=ev/pv;
has(130,ac+bac-ev,bac/cpi,ac+(bac-ev)/(cpi*spi));
has(131,((bac-ev)/(bac-ac)).toFixed(2),((bac-ev)/(bac/cpi-ac)).toFixed(2));
const plan=range(8).map(mask=>[60,40,30].map((w,i)=>!!(mask&1<<i)));
function maxValue(shared){
  return Math.max(...plan.filter(a=>sum(a.map((v,i)=>v*[60,40,30][i]))<=70).map(a=>sum(a.map((v,i)=>v*[9,7,6][i]))-(a[1]&&a[2]?shared:0)))
}
assert.equal(maxValue(0),13);assert.equal(maxValue(5),9);
function lp(M,score){
  const pairs=[];
  for(let x=0;x<=Math.min(...M.map(([a,b,s])=>s/a));x++)for(let y=0;M.every(([a,b,s])=>a*x+b*y<=s);y++)pairs.push([x,y,score(x,y)]);
  pairs.sort((a,b)=>b[2]-a[2]);
  assert(pairs[0][2]>pairs[1][2]);
  return pairs[0]
}
assert.deepEqual(lp([[1,1,4],[2,1,6]],(x,y)=>3*x+2*y),[2,2,10]);
const rowsOf=table=>table.map(sum),colsOf=A=>A[0].map((_,j)=>sum(A.map(r=>r[j])));
const start=matrix(182,1),price=matrix(182,2),change=matrix(182,3),finish=matrix(182,4);
const cost=A=>total(A.map((r,i)=>r.map((x,j)=>x*price[i][j])));
assert.deepEqual(rowsOf(start),rowsOf(finish));assert.deepEqual(colsOf(start),colsOf(finish));
assert.deepEqual(rowsOf(change),[0,0]);assert.deepEqual(colsOf(change),[0,0]);
const transport=range(6).map(t=>start.map((r,i)=>r.map((x,j)=>x+change[i][j]*t))).filter(A=>Math.min(...A.flat())>=0);
assert.deepEqual(transport.map(cost),[59,53,47,41,35]);assert.deepEqual(transport.at(-1),finish);
const C=[[2,4,5],[4,5,7],[3,1,1]],B=C.map(r=>r.map(n=>n-Math.min(...r)));
const opts=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const assignment=A=>opts.map(js=>sum(js.map((j,i)=>A[i][j])));
assert.equal(Math.min(...assignment(C)),8);assert.equal(assignment(C)[0],8);
assert.equal(Math.min(...assignment(B)),1);assert.equal(B.flat().filter(x=>!x).length,4);
const reduced=B.map((r,i)=>r.map((v,j)=>v-(i===2?0:1)+(j===0?1:0)));
assert.equal(assignment(reduced)[0],0);
assert.deepEqual(assignment(reduced),assignment(C).map(x=>x-8));
const profits=matrix(184,1).map(a=>[0,...a]);
assert.deepEqual(range(3).map(i=>profits[0][i]+profits[1][2-i]),[7,9,8]);
const score=matrix(186,1);
assert.equal(Math.max(...score.map(r=>Math.min(...r))),0);
assert.equal(Math.min(...score[0].map((_,j)=>Math.max(...score.map(r=>r[j])))),4);
assert.deepEqual(colsOf(score),[4,4]);assert.deepEqual(rowsOf(score),[4,4]);
const pay=matrix(187,1);
near(.7*pay[0][0]+.3*pay[0][1],6.4);
assert.deepEqual(pay.map(sum),[8,8]);
const cf=[-50,-80,40,60,60,60,60];
const npv=r=>sum(cf.map((v,i)=>v/((1+r)**i)));
let low=.25,high=.26;
for(let i=0;i<64;i++){
  const middle=(low+high)/2;
  if(npv(middle)>0)low=middle;else high=middle
}
near(npv(low),0);near(low,.257854,.0000006);
has(188,npv(.10).toFixed(3),(100*low).toFixed(4),(-npv(.2587)).toFixed(4));
assert.deepEqual(lp([[9,4,360],[4,5,200],[3,10,300]],(x,y)=>7000*x+12000*y),[20,24,428000]);
assert.deepEqual([4*1360+3*520,5*1360+10*520,200*1360+300*520],[7000,12000,428000]);
has(189,'428000','276');
// 用割扩张独立核算图 21-9。画面演示按边排序法。
const graph=[[1,2,1],[1,3,2],[2,3,3],[2,4,2],[2,5,7],[3,4,1],[3,5,5],[4,6,8],[4,7,6],[5,6,5],[5,7,6],[6,7,4],[6,8,4],[7,8,2]];
for(let v=1;v<=8;v++){
  const nodes=new Set([v]);let length=0;
  while(nodes.size<8){
    const [a,b,c]=graph.filter(([a,b])=>nodes.has(a)!==nodes.has(b)).sort((a,b)=>a[2]-b[2])[0];
    nodes.add(a);nodes.add(b);length+=c
  }
  assert.equal(length,20)
}
const revenues=[[20,11,8],[16,16,10],[12,12,12]];
const loss=revenues.map(r=>r.map((v,i)=>Math.max(...revenues.map(q=>q[i]))-v));
assert.deepEqual(loss.map(row=>Math.max(...row)),[5,4,8]);
assert.deepEqual(revenues.map(row=>Math.min(...row)),[8,10,12]);
console.log('已核对 '+rows.length+' 段的时间、'+diagrams+' 处图解与关键算例，包括挣值、赶工、运输、指派、投资、最小生成树和决策分析。');
