'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {out,local,actions,links}=require('./story.cjs');
const {index,records,compile,summary,fps}=require('./checkpoints.cjs');
const art=require('../../web/route/checkpoint-art.js');
const rows=compile(true);
const byId=id=>rows.find(r=>r.uid===id);
const bad=/NaN|Infinity|undefined|null|object Object|data-layer="turn"/;
const list=(n,t=0)=>Array.from({length:n},(_,i)=>i+t);
const total=a=>a.reduce((x,y)=>x+y,0);
const perFrame=x=>assert(Math.abs(x*fps-Math.round(x*fps))<1e-7);
function proof(keys,name='proof-exercises',cols=5,width=352,ratio=.85){
  const {setup,proofs}=require('./render.cjs'),{createCanvas}=require('@napi-rs/canvas');
  const shots=[],{canvas,pen}=setup(1280,art);
  for(const key of keys){
    const [id,i]=String(key).split(':'),s=byId(id);
    assert(s,id);
    const n=s.film.nodes[0],ts=[2.5,...n.steps.map((st,k)=>st.at+((n.steps[k+1]?.at??n.recap)-st.at)*ratio),n.outro-.64];
    for(const t of i?[ts[+i]]:ts)shots.push([s.film,t])
  }
  const h=width*9/16,group=createCanvas(width*cols,h*Math.ceil(shots.length/cols)),ctx=group.getContext('2d');
  for(const [i,[film,t]]of shots.entries()){
    pen.draw(film,t,{paused:t>=film.nodes[0].recap});
    ctx.drawImage(canvas,i%cols*width,Math.floor(i/cols)*h,width,h)
  }
  fs.mkdirSync(proofs,{recursive:true});
  fs.writeFileSync(path.join(proofs,name+'.jpg'),group.toBuffer('image/jpeg',95));
  console.log(name,shots.length)
}
function verifyMath(){
  const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' / '+b);
  const artAt=(id,i)=>byId(id).film.nodes[0].steps[i-1].drawing;
  const show=(id,...xs)=>{const r=byId(id),story=JSON.stringify(r.film);
    for(const x of xs)assert(story.includes(String(x)),id+' 缺少 '+x)
  };
  assert.deepEqual(artAt('06-12',2),['plot','分钟','改造前',20,'改造后',5]);
  near((20-5)/20,.75);show('06-12','百分之七十五');
  show('10-06','FS−'+(12-7));show('10-09',(7+8+12)/3,(7+8*4+12)/6);
  const lens=[44,43,42,41],alts=[lens,lens.map(x=>x-5),[38,37,37,36],[38,38,36,36]];
  assert.deepEqual([0,1,2,3].map(art.lengths),alts);
  const rates=[[1,300],[1,200],[3,300],[2,350],[2,150],[2,100],[2,150],[3,120]];
  const best=total(rates.flatMap(([n,a])=>list(n).map(()=>a)).sort((x,y)=>x-y).slice(0,6));
  assert.equal(best,710);show('10-14',2*100+3*120);show('10-15',best);
  assert(Math.max(...alts[2],...alts[3],37)<=38);assert.equal((6+4*9+18)/6,10);
  show('11-05',String(100-115).replace('-','−'));assert.equal(12*11/2,66);
  assert.deepEqual(artAt('15-03',2),['plot','万元','获利',4,'亏损',-2.4,'持平',0]);near(10*.4-8*.3,1.6);
  const shares=artAt('16-04',1);assert.equal(shares[3]+shares[5],10);near(shares[3]/10,.7);
  const flow=[-50,-80,40,60,60,60,60],pv=r=>total(flow.map((x,i)=>x/(1+r/100)**i));
  near(pv(10),67.514,.0005);show('21-02',+pv(10).toFixed(3));
  let lo=25,hi=26;for(let i=0;i<55;i++){const mid=(lo+hi)/2;if(pv(mid)>0)lo=mid;else hi=mid}
  near(lo,25.7854,.00005);
  show('21-03',lo.toFixed(2),pv(25).toFixed(4),pv(26).toFixed(4).replace('-','−'),pv(25.87).toFixed(4).replace('-','负 '));
  show('21-04',(8000+200+200)/(.2*20000));let optimum=0;
  for(let x=0;x<=40;x++)for(let y=0;y<=30;y++){
    if(9*x+4*y<=360&&4*x+5*y<=200&&3*x+10*y<=300)optimum=Math.max(optimum,7000*x+12000*y)
  }
  assert.equal(optimum,7000*20+12000*24);
  assert.deepEqual([1360*4+520*3,1360*5+520*10,1360*200+520*300],[7000,12000,optimum]);show('21-05',optimum);show('21-06',optimum);
  // 八个站点的最小连通长度用逐点扩展复核，与片中逐边挑选的算法独立。
  const edges=[[1,2,1],[3,4,1],[1,3,2],[7,8,2],[6,7,4],[3,5,5],[5,6,5],[2,3,3],[2,4,2],[2,5,7],[4,6,8],[4,7,6],[5,7,6],[6,8,4]];
  const seen=new Set([1]);let length=0;
  while(seen.size<8){
    const [a,b,w]=edges.filter(([a,b])=>seen.has(a)!==seen.has(b)).sort((a,b)=>a[2]-b[2])[0];
    seen.add(a);seen.add(b);length+=w
  }
  assert.equal(length,20);assert.deepEqual(artAt('21-07',3),['mst','4']);
  const A=[[20,11,8],[16,16,10],[12,12,12]];
  const regret=A.map(row=>Math.max(...row.map((v,i)=>Math.max(...A.map(x=>x[i]))-v)));
  assert.deepEqual(regret,[5,4,8]);show('21-08','中价');
  assert.deepEqual(artAt('24-10',3),['pairs','截止前','书面撤回','截止后','撤销'])
}
function check(){
  const info=summary(rows),source=records();
  assert.deepEqual([info.questions,info.actions,info.visuals,info.props,info.frames,info.cues],[238,714,238,284,179935,952]);
  assert.deepEqual([...new Set(rows.map(r=>r.chapter))],list(24,1));
  assert.deepEqual(rows.map(r=>r.key),list(238,1));
  assert.equal(new Set(rows.map(r=>r.uid)).size,238);
  const types={};
  for(const [k,r]of rows.entries()){
    const f=r.film,n=f.nodes[0],u=index.units[r.code],q=source[k];
    for(const prop of ['ref','answer','page','part','code','origin','chapter','from','to'])assert.equal(r[prop],q[prop]);
    assert.equal(u.kind,'exercise');assert.equal(u.chapter,r.chapter);
    assert(r.page>=u.from&&r.page<=u.to&&f.question.includes('第 '+r.page+' 页'));
    assert.equal(f.id,u.film);assert.equal(u.at,r.origin);assert.equal(f.title,q.title);
    assert(n.at>=5&&n.steps.length===3&&f.nodes.length===1&&links.has(n.relation));
    assert.equal(f.subs.length,4);assert.equal(f.subs[0][0],0);
    assert(n.steps.some(s=>s.drawing));assert(n.steps.every(s=>actions.has(s.action)));
    assert.equal(n.at,n.steps[0].at);perFrame(n.recap);
    assert.equal(f.duration*fps,r.frames);assert(f.duration>26&&f.duration<45);
    const kind=r.ref.split(/[ ·]/)[0];types[kind]=(types[kind]||0)+1;
    for(const [j,[start,end,line]]of f.subs.entries()){
      perFrame(start);perFrame(end);assert(end-start>=4.9&&line&&!bad.test(line));
      assert(start>=(n.steps[j-1]?.at||0));assert(end<(n.steps[j]?.at??n.recap));
      if(j)assert(Math.abs(start-n.steps[j-1].at)<.24);
    }
  }
  assert.equal(total(Object.values(types)),238);verifyMath();
  console.log('逐题核对完毕',JSON.stringify({info,types}));return {...info,types}
}
function inspect(all=false){
  const report=check(),pen=require('../../web/route/movie.js').painter(null,null,false,art),chars=new Set(),small=new Map();
  let sampled=0,clips=0;
  for(const r of rows){
    const f=r.film,n=f.nodes[0],times=new Set([0,.42,n.at-.51,n.at-.21,n.at-1/24,n.recap-.61,n.recap,n.recap+.37,n.recap+1.16,n.recap+2.12,n.recap+3.74,f.duration-1/24]);
    for(const c of r.ref+r.answer+r.topic)if(c>' ')chars.add(c);
    for(const [j,s]of n.steps.entries()){
      const next=n.steps[j+1]?.at??n.recap;
      for(const portion of [.12,.23,.49,.71,.85,.9])times.add(s.at+(next-s.at)*portion);
      for(const delta of [-.71,-.26,-1/24,0,1/24,.39,.71,1.6])times.add(s.at+delta)
    }
    for(const at of all?list(r.frames).map(i=>i/fps):[...times]){
      const svg=pen.draw(f,at,{paused:at>=n.recap}),tag=r.uid+' '+at;
      assert(!bad.test(svg),tag);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,tag);
      assert(svg.includes('data-layer="ticket"'),tag);
      if(at>n.recap+3)assert(svg.includes('data-layer="paths"'),tag);
      if(at<n.at)assert(svg.includes('data-layer="try-first"'),tag);
      if(at>=n.recap)assert(!/data-layer="(?:lab|repair|case|page|exercise)-/.test(svg),tag);
      const j=n.steps.findLastIndex(s=>at>=s.at),s=n.steps[j];
      if(s?.drawing&&at-s.at>1&&(n.steps[j+1]?.at??n.recap)-at>.71)assert(svg.includes('-'+s.drawing[0]+'"'),tag+' '+s.drawing[0]);
      for(const [,size,line]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of line)if(c>' ')chars.add(c);
        if(!small.has(line)||+size<small.get(line).size)small.set(line,{size:+size,uid:r.uid,at,line})
      }
      sampled++
    }
    clips++
  }
  const smallest=[...small.values()].sort((a,b)=>a.size-b.size).slice(0,45);
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,all?'qa-exercises-full.json':'qa-exercises.json'),JSON.stringify({...report,clips,sampled,characters:[...chars].sort().join(''),smallest}));
  console.log('镜头',JSON.stringify({clips,sampled,min:smallest[0]}));assert(smallest[0].size>=19.8,JSON.stringify(smallest[0]))
}
module.exports={rows,check,inspect,proof};
if(require.main===module){
  const [cmd,...keys]=process.argv.slice(2);
  if(cmd==='--check')check();
  else if(cmd==='--proof')proof(keys);
  else inspect(cmd==='--all')
}
