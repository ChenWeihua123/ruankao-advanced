'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile,sizes}=require('./closeups.cjs'),{out}=require('./story.cjs');
const art=require('../../web/route/closeup-art.js'),movie=require('../../web/route/movie.js');
const rows=compile(true);
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.js'),'utf8').replace(/^[^=]+=/,'').trim().replace(/;$/,''));
function content(){
  assert.equal(rows.length,788);
  const pages=read('page-stories'),labels=[],formats=new Set();
  assert.deepEqual(rows.map(r=>r.key).sort(),pages.map(p=>p.key).sort());
  const unique=key=>new Set(rows.map(key)).size;
  assert.equal(unique(r=>r.page),730);
  assert.equal(unique(r=>r.key),788);
  assert.equal(unique(r=>r.slug),788);
  assert.equal(unique(r=>r.code),426);
  assert.equal(unique(r=>r.code.split('.').slice(0,2).join('.')),144);
  assert.equal(unique(r=>r.film.id),74);
  const visited=new Set();
  const sceneCaptions=new Set(pages.flatMap(p=>p.film.subs.map(s=>s[2])));
  for(const r of rows){
    assert.equal(r.slug,visited.has(r.page)?r.page+'-'+r.code:String(r.page));
    visited.add(r.page);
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
        assert(!sceneCaptions.has(line),'与按页推演字幕重复 '+line);labels.push(line)
      }
    }
    assert(n.recap>last&&n.outro>=n.recap+6)
  }
  assert.deepEqual(formats,new Set(Object.keys(sizes)));
  assert.equal(labels.length,4728);
  assert.equal(new Set(labels).size,labels.length);
  const has=(page,...args)=>{
    const {film,answer}=rows.find(r=>r.slug===String(page)),draw=film.nodes[0].steps.map(s=>s.drawing?.join('|')).join('|');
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
  // 以下用未取整的量独立复算，再核对画面中的结果。
  const negative=n=>'−'+Math.abs(n),percent=(x,n=0)=>(100*x).toFixed(n)+'%';
  has(105,negative(8-10));has(182,percent(6/10),percent(9/10));
  const own=22000+200*24,rent=1000*24;
  has(236,own,rent,own-rent);has(249,143300+2*57600);
  has(313,(2+5+14)/3,(2+4*5+14)/6);
  const es=Math.max(4,7),lf=Math.min(13,12),dur=3;
  has(318,es,lf,lf-dur,es+dur,lf-dur-es);
  has(319,Math.min(8-6,11-6));has(320,percent(840/1000));
  const z=(29-10-14)/Math.hypot(3,4);
  // 标准正态密度在 0 和 z 之间积分，中点法。
  let chance=.5;
  for(let j=0;j<1000;j++)chance+=Math.exp(-((z*(j+.5)/1000)**2)/2)/Math.sqrt(2*Math.PI)*z/1000;
  has(322,percent(chance,2));
  has(331,(7+8+12)/3,(7+4*8+12)/6);
  const rate=(2960-2600)/(6-3);
  has(332,rate,2600+2*rate);has(333,2*100+3*rate+150);
  has(344,1e5+4000,1e5+4000+6000);
  has(353,(100-40)/(100-50),(100-40)/(125-50));
  has(354,80+30+25+8);has(355,162-98,negative(150-162));
  has('362-12.2.1',92,95);has('309-10.5.2',10-2,10+2,Math.max(10+2,13));
  has(365,15000-4000-6000);has(368,percent(180/200),percent(150/180,2));
  has('372-12.4.2',percent(15/500),percent(3/500,1));has(400,percent(8/20),percent(2/20));
  const edges=n=>n*(n-1)/2;
  has(430,edges(12),edges(14),edges(14)-edges(12));
  has(442,.6*.4,negative(40000*.6));has(455,percent(.85),percent(.4));
  has(456,7000*.6+1000*.4);has(462,(9*.6+5*.4).toFixed(1));
  has(470,percent(11/200,1));has(482,70*.6+100*.4,90*.6+80*.4);
  has(494,11+3*.6,negative(12-13));has(495,13+1,13+1-3*.4);
  has(500,6+28,20+28);has(536,30/10,30/6);has(540,949,Math.ceil(1000*.95));
  has(545,90+30,negative(110-90-30));has(589,percent(1-.9973,2));
  has(607,(10000/1.05).toFixed(2));has(610,2+40/50);
  has(616,percent(.10+.04*6/(6+2)));
  has(618,18*1000+1);
  const points=[[0,0],[3,0],[3,2],[1,4],[0,4]],value=([x,y])=>x+3*y;
  assert(points.every(([x,y])=>x>=0&&x<=3&&y>=0&&y<=4&&x+y<=5));
  has(619,Math.max(...points.map(value)));
  const cheapest=[[4,6,8,7],[6,9,11,8],[9,7,7,10],[12,9,13,9]];
  const permute=arr=>arr.length?arr.flatMap(x=>permute(arr.filter(y=>y!==x)).map(q=>[x,...q])):[[]];
  const perms=permute([0,1,2,3]),sum=(table,cols)=>cols.reduce((s,c,r)=>s+table[r][c],0);
  const reduced=cheapest.map(r=>r.map(v=>v-Math.min(...r)));
  const delta=Math.min(...reduced.slice(0,2).flatMap(r=>r.slice(1)));
  const changed=reduced.map((line,r)=>line.map((v,c)=>v-(r<2?delta:0)+(c===0?delta:0)));
  assert.equal(delta,2);assert.equal(perms.length,24);
  const price=Math.min(...perms.map(q=>sum(cheapest,q)));
  assert.equal(price,28);
  const solutions=perms.filter(q=>sum(changed,q)===0);
  assert.deepEqual(solutions,[[0,3,2,1],[1,0,2,3]]);
  assert.deepEqual(solutions,perms.filter(q=>sum(cheapest,q)===price));
  has(622,cheapest.reduce((s,r)=>s+Math.min(...r),0));
  has(623,Math.max(...perms.map(q=>q.filter((c,r)=>!reduced[r][c]).length)));
  has(624,price);has(625,5+3,6+4);has(626,3+13,4+10);has(627,40+90);
  has(628,1000+800);has(629,4+3);has(631,7-1);has(633,negative(10*10+10*20));
  const cash=[-50,-80,40,60,60,60,60],pv=r=>cash.reduce((z,v,i)=>z+v/(1+r/100)**i,0);
  let lo=25,hi=26;
  for(let j=0;j<54;j++){
    const mid=(lo+hi)/2;
    if(pv(mid)>0)lo=mid;else hi=mid
  }
  assert(Math.abs(pv(lo))<1e-9&&pv(25.87)<-.24);
  has(639,pv(25).toFixed(4),negative(pv(26).toFixed(4)),lo.toFixed(4)+'%',lo.toFixed(2)+'%','25.87%');
  const alternatives=[[20,11,8],[16,16,10],[12,12,12]];
  const top=transpose(alternatives).map(c=>Math.max(...c));
  const regrets=alternatives.map(r=>Math.max(...r.map((v,i)=>top[i]-v)));
  assert.deepEqual(regrets,[5,4,8]);has(640,'高价/'+regrets[0],'中价/'+regrets[1],'低价/'+regrets[2]);
  has(647,100*.4+80*.6);has(652,90*.3+70*.7);
  has(660,16/20*100+'%');has(668,12-(10-2+1));has(672,4/20*100+'%',4/5*100+'%');
  has(678,6500/5000);has(702,90*.3+70*.7);has(715,300/60+3);
  has(728,(10/11*100).toFixed(2)+'%')
}
function check(all=false){
  const pen=movie.painter(null,null,false,art);
  let checked=0,small=null,drawing=0;
  for(const [row,{page:id,film,frames}]of rows.entries()){
    const n=film.nodes[0],ticks=new Set([0,.2,n.at-.02,n.recap+.04,n.recap+.8,n.recap+2.1,film.duration-.1]);
    for(const [i,s]of n.steps.entries()){
      const until=n.steps[i+1]?.at??n.recap;
      for(const d of [-.8,-.63,-.1,0,.3,.52,.82,1.6])ticks.add(s.at+d);
      for(const p of [.15,.36,.58,.88])ticks.add(s.at+p*(until-s.at));
      const image=pen.draw(film,(s.at+until)/2);
      if(image.includes('data-layer="closeup-'+Number(id)+'-'+i+'"'))drawing++
    }
    for(const [a,b]of film.subs)for(const t of [a-.01,a+.01,(a+b)/2,b-.01,b+.01])ticks.add(t);
    if(all&&row%25===0)console.log('逐帧核至第',id,'页，已检查',checked,'帧');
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
  assert.equal(drawing,1781,'特写图页数量');
  console.log('复核 788 段细看、2364 步、788 个条件追问和 1781 处特写，动画取样',checked,'最小文字',small);
  assert(small.size>=20)
}
function proof(){
  const {createCanvas}=require('@napi-rs/canvas'),{setup,proofs}=require('./render.cjs');
  const {canvas,pen}=setup(1280,art);
  fs.mkdirSync(proofs,{recursive:true});
  const selected=process.argv.slice(process.argv.indexOf('--proof')+1).map(Number);
  const total=Math.ceil(rows.length/6);
  assert(selected.every(i=>Number.isInteger(i)&&i>0&&i<=total),'检查图编号在 1 与 '+total+' 之间');
  // 每张总览包含至多 24 个全尺寸画面。重置离屏画布并释放对上批图像的引用。
  const group=createCanvas(1600,1);
  for(const i of selected.length?selected:Array.from({length:total},(_,i)=>i+1)){
    const g=(i-1)*6,batch=rows.slice(g,g+6);
    group.height=batch.length*225;
    const ctx=group.getContext('2d');
    for(const [i,r]of batch.entries()){
      const f=r.film,n=f.nodes[0];
      const times=n.steps.map((s,j)=>s.at+.80*((n.steps[j+1]?.at??n.recap)-s.at));
      times.push(i===0?2.7:f.duration-.7);
      for(const [x,time]of times.entries()){
        pen.draw(f,time,{paused:time>=n.recap});
        ctx.drawImage(canvas,400*x,225*i,400,225)
      }
    }
    fs.writeFileSync(path.join(proofs,'zoom-'+(g/6+1)+'.jpg'),group.toBuffer('image/jpeg',91));
    group.height=1;
    global.gc?.();
    if(i%10===0||i===total)console.log('细看检查图',i,'/',total)
  }
}
content();
if(process.argv.includes('--proof'))proof();
else check(process.argv.includes('--full'));
