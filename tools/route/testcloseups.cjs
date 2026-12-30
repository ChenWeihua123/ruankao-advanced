'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile,sizes}=require('./closeups.cjs'),{out}=require('./story.cjs');
const art=require('../../web/route/closeup-art.js'),movie=require('../../web/route/movie.js');
const rows=compile(true);
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.js'),'utf8').replace(/^[^=]+=/,'').trim().replace(/;$/,''));
function content(){
  assert.equal(rows.length,191);
  const pages=read('page-stories'),labels=[],formats=new Set();
  for(const r of rows){
    const f=r.film,n=f.nodes[0],page=pages.find(p=>p.key===r.key);
    assert.equal(r.page,page.page);assert.equal(r.code,page.code);
    assert.equal(r.chapter,page.chapter);assert.equal(r.origin,page.origin);
    assert.equal(f.id,page.film.id);assert.equal(n.code,'close.'+r.page);
    assert.notEqual(f.title,page.film.title);
    assert(f.question.endsWith('？')&&r.ask.endsWith('？')&&r.answer.length>=24,r.page);
    assert.equal(Math.round(f.duration*24),r.frames);
    assert.equal(n.outro,f.duration);
    assert.equal(f.subs.length,6);
    assert(n.at>=4&&n.steps.length===3&&n.steps.some(s=>s.drawing));
    let last=n.at;
    for(const [j,step]of n.steps.entries()){
      if(step.drawing)formats.add(step.drawing[0]);
      const end=n.steps[j+1]?.at??n.recap;
      for(const [a,b,line]of f.subs.slice(j*2,j*2+2)){
        assert(a>last&&a>=step.at&&b<end&&b>a+3&&line.length>=4);
        assert(Number.isInteger(a*24)&&Number.isInteger(b*24));last=b;
        labels.push(line)
      }
    }
    assert(n.recap>last&&n.outro>=n.recap+6)
  }
  assert.deepEqual(formats,new Set(Object.keys(sizes)));
  assert.equal(labels.length,1146);
  assert.equal(new Set(labels).size,labels.length);
  const has=(page,...args)=>{
    const {film,answer}=rows.find(r=>r.page===page),draw=film.nodes[0].steps.map(s=>s.drawing?.join('|')).join('|');
    for(const term of args)assert((draw+'|'+answer).includes(String(term)),page+' '+term)
  };
  has(2,30-5);has(114,(10/400-20/1000).toFixed(3)*100+'个百分点');
  has(155,97/100*100+'%');has(156,4/200*100+'%');has(198,2*2*5);
  has(227,100*15/60);has(248,2+1+1);
  has(307,2+3,7-3);has(334,3+5+.2,4+.6*5+.2);
  has(337,2+(5-4)/(6-4),(2.5/4).toFixed(3),'－'+(4-2.5));
  has(343,(4+5+12)/3,(4+4*5+12)/6);
  for(const rate of [1,.8,.8*.75])has(352,Math.round(50+60/rate));
  has(366,200+100+300+500);has(420,10-6);has(431,.3*200);has(435,4000+1000+600);
  has(457,108-100,108-103);has(522,'90%','60%');has(524,2/40*100+'%',1/10*100+'%');
  has(537,100*.5,20*.5);has(543,4*10,100*2/40+'%');
  has(582,800+500-300);has(594,6+.5*3,6-.5*3);
  has(609,Math.round(10000*1.05**2));has(612,Math.abs(-100+55/1.1+55/1.1**2).toFixed(2));
  has(615,10/20);
  const before=[4,2,3,0],after=before.map((v,i)=>v+([0,3].includes(i)?2:-2));
  const cost=q=>q.reduce((a,b,i)=>a+[3,6,4,2][i]*b,0);
  assert.deepEqual(after,[6,0,1,2]);has(621,cost(before),cost(after));
  const tree=rows.find(r=>r.page===630).film;
  const preview=movie.painter(null,null,false,art).draw(tree,tree.nodes[0].recap-2);
  assert(preview.includes('保留 2 ＋ 3 ＋ 9 ＝ '+(2+3+9)));
  const m=[[3,1],[0,2]],transpose=m=>m[0].map((_,i)=>m.map(r=>r[i]));
  const low=Math.max(...m.map(r=>Math.min(...r))),high=Math.min(...transpose(m).map(c=>Math.max(...c)));
  assert.deepEqual([low,high],[1,2]);has(632,low,high);
  const original=[[6,5],[4,10]],best=transpose(original).map(c=>Math.max(...c));
  const regret=original.map(r=>Math.max(...r.map((v,i)=>best[i]-v)));
  assert.deepEqual(regret,[5,2]);has(636,...regret);
  has(637,(2+10)/2,Math.sqrt(((2-6)**2+(10-6)**2)/2));
  has(647,100*.4+80*.6);has(652,90*.3+70*.7);
  has(660,16/20*100+'%');has(668,12-(10-2+1));has(672,4/20*100+'%',4/5*100+'%');
  has(678,6500/5000);has(702,90*.3+70*.7);has(715,300/60+3);
  has(728,(10/11*100).toFixed(2)+'%')
}
function check(all=false){
  const pen=movie.painter(null,null,false,art);
  let checked=0,small=null,drawing=0;
  for(const {page:id,film,frames}of rows){
    const n=film.nodes[0],ticks=new Set([0,.2,n.at-.02,n.recap+.04,n.recap+.8,n.recap+2.1,film.duration-.1]);
    for(const [i,s]of n.steps.entries()){
      const until=n.steps[i+1]?.at??n.recap;
      for(const d of [-.8,-.63,-.1,0,.3,.52,.82,1.6])ticks.add(s.at+d);
      for(const p of [.15,.36,.58,.88])ticks.add(s.at+p*(until-s.at));
      const image=pen.draw(film,(s.at+until)/2);
      if(image.includes('data-layer="closeup-'+Number(id)+'-'+i+'"'))drawing++
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.01,(a+b)/2,b-.01,b+.01])ticks.add(t);
    for(const t of all?Array.from({length:frames},(_,i)=>i/24):ticks){
      const svg=pen.draw(film,t,{paused:t>=n.recap});
      assert(!/(?:NaN|Infinity|undefined|null|object Object|data-layer="turn")/.test(svg),id+' '+t);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
      assert(svg.includes('data-layer="ticket"'),id);
      if(t<n.at)assert(!svg.includes('data-layer="closeup-'),id);
      if(t>n.recap+1)assert(svg.includes('data-layer="paths"'),id);
      if(t>=n.recap)assert(!svg.includes('data-layer="closeup-'),id);
      for(const [,size,s]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        if(!small||+size<small.size)small={id,t,size:+size,s}
      }
      checked++
    }
  }
  assert.equal(drawing,438,'特写图页数量');
  console.log('复核 191 段细看、573 步、191 个条件追问和 438 处特写，动画取样',checked,'最小文字',small);
  assert(small.size>=20)
}
function proof(){
  const {createCanvas}=require('@napi-rs/canvas'),{setup,proofs}=require('./render.cjs');
  const {canvas,pen}=setup(1280,art);
  fs.mkdirSync(proofs,{recursive:true});
  for(let g=0;g<rows.length;g+=6){
    const batch=rows.slice(g,g+6);
    const group=createCanvas(4*400,batch.length*225),ctx=group.getContext('2d');
    for(const [i,r]of batch.entries()){
      const f=r.film,n=f.nodes[0];
      const times=n.steps.map((s,j)=>s.at+.80*((n.steps[j+1]?.at??n.recap)-s.at));
      times.push(i===0?2.7:f.duration-.7);
      for(const [x,time]of times.entries()){
        pen.draw(f,time,{paused:time>=n.recap});
        ctx.drawImage(canvas,400*x,225*i,400,225)
      }
    }
    fs.writeFileSync(path.join(proofs,'zoom-'+(g/6+1)+'.jpg'),group.toBuffer('image/jpeg',91))
  }
}
content();
if(process.argv.includes('--proof'))proof();
else check(process.argv.includes('--full'));
