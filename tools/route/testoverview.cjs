'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('./overview.cjs'),{out}=require('./story.cjs');
const art=require('../../web/route/overview-art.js'),movie=require('../../web/route/movie.js');
const rows=compile(true);
function content(){
  let next=1,n=0;
  const lessons=rows.flatMap(r=>r.lessons);
  for(const r of rows){
    const f=r.film,node=f.nodes[0];
    assert.equal(f.duration*24,r.frames);
    assert.equal(node.outro,f.duration);assert(node.recap+5.99<=node.outro);
    assert.equal(node.steps.length*2,f.subs.length);
    let last=node.at;
    for(const [i,s]of node.steps.entries()){
      const end=node.steps[i+1]?.at??node.recap;
      assert(r.lessons.some(q=>q.part===i));
      for(const [a,b,l]of f.subs.slice(2*i,2*i+2)){
        assert(Number.isInteger(a*24)&&Number.isInteger(b*24));
        assert(a>=s.at&&a>last&&b>a+3.64&&b<end&&l.length>=7);last=b
      }
      n++
    }
    for(const q of r.lessons){
      const src=fs.readFileSync(path.join(out,'films',q.id+'.js'),'utf8');
      const film=JSON.parse(src.slice(src.indexOf('={')+1).replace(/;\s*$/,''));
      assert.equal(+q.id,next++);assert.equal(film.title,q.title);assert.equal(film.stage,r.stage);
      const unit=film.nodes.find(v=>v.code===q.code);
      assert.equal(unit.at,q.at);assert.equal(unit.title,q.focus)
    }
  }
  assert.equal(n,32);
  const result=id=>lessons[id-1].answer;
  const duration=c=>2+Math.max(4,c)+2;
  assert.equal(duration(3),8);assert.equal(duration(5),9);
  assert(result(23).includes(duration(5)+' 天'));
  for(const diff of [24-30,24-27])assert(result(55).includes('−'+Math.abs(diff)+' 万元'));
  assert(result(63).includes((9*4+10)/10+' 分钟'));
  assert.equal(rows.reduce((a,r)=>a+r.frames,0),10691)
}
function check(full){
  const pen=movie.painter(null,null,false,art);
  let small=null,total=0;
  for(const {film:f,frames,id,stage}of rows){
    const n=f.nodes[0],marks=new Set([0,1.5,n.at-.02,n.recap,n.recap+.33,n.recap+1.8,f.duration-.09]);
    for(const [i,s]of n.steps.entries()){
      const end=n.steps[i+1]?.at??n.recap;
      for(const rise of [-.68,-.42,-.17,0,.26,.54,.74,1.13])marks.add(s.at+rise);
      for(const a of [.21,.39,.59,.81]){
        const t=s.at+a*(end-s.at);marks.add(t);
        assert(pen.draw(f,t).includes('data-layer="tour-'+stage+'-'+i+'"'),id+' '+i)
      }
    }
    for(const [a,b]of f.subs)for(const t of [a-.01,a+.01,(a+b)/2,b-.01,b+.01])marks.add(t);
    for(const t of full?Array.from({length:frames},(_,i)=>i/24):marks){
      const svg=pen.draw(f,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),id+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),id);
      if(t<n.at)assert(svg.includes('data-layer="tour-intro"'),id);
      if(t>n.recap+1)assert(svg.includes('data-layer="paths"'),id);
      if(t>=n.recap)assert(!svg.includes('data-layer="tour-'),id);
      const cc=f.subs.find(v=>v[0]+.02<t&&t<v[1]-.02);
      if(cc)assert(svg.includes(cc[2]),cc[2]);
      for(const [,size,s]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        if(!small||+size<small.size)small={id,t,size:+size,s}
      }
      total++
    }
  }
  console.log('阶段导览 · 10 段、32 场、75 对引导题和正课镜头。已核对',total,'帧，最小文字',small);
  assert(small.size>=20)
}
function proof(){
  const {createCanvas}=require('@napi-rs/canvas'),{setup,proofs}=require('./render.cjs');
  const {canvas,pen}=setup(1280,art);
  fs.mkdirSync(proofs,{recursive:true});
  for(let j=0;j<2;j++){
    const sheet=createCanvas(5*352,5*198),ctx=sheet.getContext('2d');
    for(let i=0;i<5;i++){
      const r=rows[j*5+i],f=r.film,n=f.nodes[0];
      const times=n.steps.map((s,j)=>s.at+.82*((n.steps[j+1]?.at??n.recap)-s.at));
      if(times.length===3)times.unshift(1.9);
      times.push(f.duration-.5);
      for(const [x,t]of times.entries()){
        pen.draw(f,t,{paused:t>=n.recap});ctx.drawImage(canvas,352*x,198*i,352,198)
      }
    }
    fs.writeFileSync(path.join(proofs,'tour-'+(j+1)+'.jpg'),sheet.toBuffer('image/jpeg',95))
  }
}
content();
if(process.argv.includes('--proof'))proof();
else check(process.argv.includes('--full'));
