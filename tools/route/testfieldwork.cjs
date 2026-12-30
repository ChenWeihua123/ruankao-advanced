'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('./fieldwork.cjs'),{local,out}=require('./story.cjs');
const art=require('../../web/route/fieldwork-art.js'),movie=require('../../web/route/movie.js');
const {groups,rows}=compile(true);
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.js'),'utf8').replace(/^[^=]+=/,'').trim().replace(/;$/,''));
function content(){
  const index=read('index-data');
  const seen=new Set();
  for(const [i,r]of rows.entries()){
    const unit=index.units[r.code],f=r.film,n=f.nodes[0];
    assert.equal(r.group,1+Math.floor(i/4));assert(groups[r.group-1].task);
    assert.equal(r.chapter,unit.chapter);assert(!seen.has(unit.chapter));seen.add(unit.chapter);
    assert.equal(r.id,String(i+1).padStart(2,'0'));
    assert.equal(f.duration*24,r.frames);
    assert.equal(n.outro,f.duration);
    assert.equal(f.subs.length,6);
    let last=n.at;
    for(const [j,step]of n.steps.entries()){
      const end=n.steps[j+1]?.at??n.recap;
      for(const [a,b,line]of f.subs.slice(j*2,j*2+2)){
        assert(a>last&&a>=step.at&&b<end&&b>a+3&&line.length>=4);
        assert(Number.isInteger(a*24)&&Number.isInteger(b*24));last=b
      }
    }
    assert.equal(n.steps.length,3);
    assert(n.recap>last&&n.outro>=n.recap+5.99);
    for(const v of r.quizzes)assert.equal(v.feedback.length,3)
  }
  const replies=id=>rows[id-1].quizzes.map(q=>q.options[q.answer]);
  const has=(id,i,s)=>assert(replies(id)[i].includes(String(s)),id+' '+s);
  const pct=(n,d)=>100*n/d;
  has(1,1,'166');assert.equal(pct(166-12,200),77);
  has(3,0,new Set([17,18,18,19,20]).size);
  has(5,0,145-125);has(6,0,+(5.5/1.1+6.05/1.1**2-10).toFixed(8));
  for(const [i,d]of [6,3].entries())has(13,i,2+Math.max(4,d)+1);
  const buy=n=>50*n-(1200+30*n);
  assert.equal(buy(60),0);has(15,0,(60*50).toLocaleString('en-US'));has(15,1,buy(80));
  const costs=p=>[4000*p,500+800*p];
  has(16,0,Math.min(...costs(.25)));has(16,1,Math.min(...costs(.1)));
  assert.equal(costs(.15625)[0],costs(.15625)[1]);
  assert.equal(pct(12,50)-pct(10,100),14);
  for(const n of [9-12,9-10])has(18,0,String(n).replace('-','−'));
  for(const x of [9/12,9/10])has(18,1,x.toFixed(2));
  assert.equal(pct(144+22,160+40),83);assert.equal(pct(22,40),55);
  has(22,1,.7*40-22);
  const score=(limit,canAdd)=>Math.max(...Array.from({length:8},(_,mask)=>{
    const choose=a=>a.reduce((n,x,i)=>n+((mask>>i&1)*x),0);
    return ((!canAdd&&(mask&2))||choose([4,3,3])>limit)?0:choose([8,7,6])
  }));
  has(24,0,score(7,false));has(24,1,score(7,true));
  assert(rows[23].answer.includes(score(6,true)+' 分'));
}
function check(all=false){
  const pen=movie.painter(null,null,false,art);
  let checked=0,small=null,drawing=0;
  for(const {id,film,frames}of rows){
    const n=film.nodes[0],ticks=new Set([0,.2,n.at-.02,n.recap+.04,n.recap+.8,n.recap+2.1,film.duration-.1]);
    for(const [i,s]of n.steps.entries()){
      const until=n.steps[i+1]?.at??n.recap;
      for(const d of [-.8,-.63,-.1,0,.3,.52,.82,1.6])ticks.add(s.at+d);
      for(const p of [.15,.36,.58,.88])ticks.add(s.at+p*(until-s.at));
      const image=pen.draw(film,(s.at+until)/2);
      if(image.includes('data-layer="field-'+Number(id)+'-'+i+'"'))drawing++
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.01,(a+b)/2,b-.01,b+.01])ticks.add(t);
    for(const t of all?Array.from({length:frames},(_,i)=>i/24):ticks){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),id+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),id);
      if(t<n.at)assert(svg.includes('data-layer="field-truck"'),id);
      if(t>n.recap+1)assert(svg.includes('data-layer="paths"'),id);
      if(t>=n.recap)assert(!svg.includes('data-layer="field-'),id);
      for(const [,size,s]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        if(!small||+size<small.size)small={id,t,size:+size,s}
      }
      checked++
    }
  }
  assert.equal(drawing,57,'特写图页数量');
  console.log('复核 24 章，48 个判断、144 条选项反馈、24 个追问和 57 处情境图解，动画取样',checked,'最小文字',small);
  assert(small.size>=20)
}
function proof(){
  const {createCanvas}=require('@napi-rs/canvas'),{setup,proofs}=require('./render.cjs');
  const {canvas,pen}=setup(1280,art);
  fs.mkdirSync(proofs,{recursive:true});
  for(let g=0;g<6;g++){
    const group=createCanvas(4*416,4*234),ctx=group.getContext('2d');
    for(let i=0;i<4;i++){
      const r=rows[g*4+i],f=r.film,n=f.nodes[0];
      const times=n.steps.map((s,j)=>s.at+.81*((n.steps[j+1]?.at??n.recap)-s.at));
      times.push(i===0?2.7:f.duration-.7);
      for(const [x,time]of times.entries()){
        pen.draw(f,time,{paused:time>=n.recap});
        ctx.drawImage(canvas,416*x,234*i,416,234)
      }
    }
    fs.writeFileSync(path.join(proofs,'field-'+(g+1)+'.jpg'),group.toBuffer('image/jpeg',94))
  }
}
content();
if(process.argv.includes('--proof'))proof();
else check(process.argv.includes('--full'));
