'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {out,local,actions}=require('./story.cjs');
const lab=require('../../web/route/lab-scenes.js');
const art=require('../../web/route/lab-art.js');
const index=JSON.parse(fs.readFileSync(path.join(out,'index-data.js'),'utf8').trim().split('window.RouteIndex=')[1].slice(0,-1));
const {rows,build,valid,description,visible}=lab;
function* values(fields,i=0,list=[]){
  if(i===fields.length){yield list;return}
  const [,,lo,hi,inc]=fields[i];
  for(let n=lo;n<=hi;n+=inc)yield* values(fields,i+1,[...list,n])
}
const alternatives=r=>[r.initial,r.trial[1],r.fields.map(f=>f[2]),r.fields.map(f=>f[3])];
const select=(r,v)=>build(r,v,index);
function proof(keys,name='proof-lab',cols=4,width=384,ratio=.84){
  const {setup,proofs}=require('./render.cjs'),{createCanvas}=require('@napi-rs/canvas');
  const shots=[];
  const {canvas,pen}=setup(1280,art);
  for(const key of keys){
    const [id,i,variant='0']=String(key).split(':'),r=rows[+id-1],s=select(r,alternatives(r)[+variant]);
    const n=s.film.nodes[0],ts=[...n.steps.map((st,k)=>st.at+((n.steps[k+1]?.at??n.recap)-st.at)*ratio),n.outro-.64];
    for(const t of i?[ts[+i-1]]:ts)shots.push([s.film,t])
  }
  const h=width*9/16,group=createCanvas(width*cols,h*Math.ceil(shots.length/cols)),ctx=group.getContext('2d');
  for(const [i,[film,t]]of shots.entries()){
    pen.draw(film,t,{paused:t>=film.nodes[0].recap});
    ctx.drawImage(canvas,i%cols*width,Math.floor(i/cols)*h,width,h)
  }
  fs.writeFileSync(path.join(proofs,name+'.jpg'),group.toBuffer('image/jpeg',94));
  console.log(name,shots.length)
}
const bad=/NaN|Infinity|undefined|null|object Object|data-layer="turn"/;
const digits=(n,m)=>+(Math.abs(n-m)<1e-8?1:n>m?2:0);
// 独立验算易错题。用枚举、交集、逐笔相加等方法复核，避免只测试显示。
function answer(id,[a,b,c]){
  switch(+id){
    case 2:return [[0,1],[2,2]][a][b];
    case 4:return [[0,2],[3,1]][a][b];
    case 5:case 9:case 15:return b;
    case 16:case 27:case 30:case 37:case 38:case 39:case 40:case 44:case 49:case 56:case 64:return a;
    case 29:return [[0,1],[2,3]][a][b];
    case 45:return [0,1,2,2][a];
    case 51:return [0,0,1,2][a];
    case 68:return [[0,1],[2,3]][a][b];
    case 1:return digits(a,b?10:5);
    case 3:return Math.max(0,Math.min(2,c-a>c+b-10?c-a:c+b-10));
    case 6:return b+2*a;
    case 7:return [3,3,2,1,0][a];
    case 8:return digits(b,a);
    case 10:return a<b?0:a===b?1:a-b<=20?2:3;
    case 11:return digits(12,10*(1+a/100));
    case 12:return [9,10,11].filter(k=>k>=a&&k<a+b).length;
    case 13:return b<=4&&a===1?0:a===1?2:1;
    case 14:return digits(a,b);
    case 17:{
      const claims=Array.from({length:10},(_,i)=>Number(i<6)+Number(i>=a-1&&i<b));
      return (claims.includes(2)?1:0)+(claims.includes(0)?2:0)
    }
    case 18:return Number(a>=15&&b);
    case 19:return Number(a>=20+b);
    case 20:return 2*a+b;
    case 21:return (a!==1?1:0)+(!b?2:0);
    case 22:return digits(a,b?6.5:5);
    case 23:return Number(b===2||b===0&&a<6||b===1&&a>6);
    case 24:return digits(b,20*a);
    case 25:return digits(a+b,20);
    case 26:return digits(b>1?-a:a,2);
    case 28:return b-1;
    case 31:return a*b>=12?2:a*b>4?1:0;
    case 32:return digits(100*b,60*a);
    case 33:return digits(8,a);
    case 34:return digits(Math.min(32-a,b-a),0);
    case 35:return b?2:digits(a,50);
    case 36:return digits(a+b+c,60);
    case 41:return digits(9000+60*a,b*(a+100));
    case 42:return digits(a,9);
    case 43:return (a>15?1:0)+(b>30?2:0);
    case 46:return Number(b>a);
    case 47:return digits(a,8+b);
    case 48:return digits(c+4,a+b);
    case 50:return digits(a,16+b);
    case 52:return (a+8<10||a+8>b+14?2:0)+(a+8<12||a+8>16?1:0);
    case 53:return digits(12,a+b);
    case 54:return digits(a,b+8);
    case 55:return (a<30?1:0)+(a<b?2:0);
    case 57:return Number([a*2>5,a*3>=10,a===5][b]);
    case 58:return [0,5,10,18].findIndex(x=>a-b<=x);
    case 59:return [0,2,5,10].findIndex(x=>10-a+b<=x);
    case 60:return digits(b,8);
    case 61:return b<a?0:b>a+1?2:1;
    case 62:return Number(a-b>=60);
    case 63:return a<=b?0:a+36<=10*b?1:2;
    case 65:return digits(a,60);
    case 66:return digits(5*a,2*b);
    case 67:return digits(a*b,300);
    case 69:return digits(a,50);
    case 70:return digits(a,2);
    case 71:return !a?0:a+4<=b?1:2;
    case 72:{
      const opts=[];
      for(let x=0;x<=a;x++)for(let y=0;y<=a;y++)if(x+y<=a&&x*2+y<=b)opts.push([3*x+2*y,x,y]);
      opts.sort((m,n)=>n[0]-m[0]);const [[best,x,y]]=opts;
      assert(best>opts[1][0]);
      return !x?0:y?1:2
    }
    case 73:{
      const mins=[10+Math.min(2+3,6+6),7+Math.min(4+3,5+6),a+Math.min(4+6,5+2)];
      assert(mins[0]>Math.min(...mins));return digits(mins[2],mins[1])
    }
    case 74:{
      const z=(1+a/10000);
      return digits([60,60,60,60,40,-80,-50].reduce((s,c)=>s/z+c,0),0)
    }
    case 75:return Number(b?a>5:50*4+30*5+20*a>500)
  }
}
function check(){
  assert.equal(rows.length,75);assert.equal(new Set(rows.map(r=>r.key)).size,75);
  const chars=new Set(),formats=new Map(),perRow=[];
  let total=0,checked=0,frames=0;
  function scan(s){for(const ch of s)if(ch>' ')chars.add(ch)}
  for(const [i,r]of rows.entries()){
    assert.equal(+r.id,i+1);
    const basic=select(r,r.initial),alt=select(r,r.trial[1]);
    frames+=basic.frames;
    assert.notDeepEqual(r.trial[1],r.initial,r.id);
    assert.notEqual(basic.verdict+' '+JSON.stringify(basic.steps),alt.verdict+' '+JSON.stringify(alt.steps));
    assert.ok(valid(r,r.initial));assert.ok(!valid(r,[]));assert.ok(!valid(r,[NaN]));assert.ok(!valid(r,[undefined]));
    for(const [j,f]of r.fields.entries()){
      const [name,unit,low,high,inc,initial,labels]=f;
      assert(name&&Number.isInteger(low)&&Number.isInteger(high)&&inc>0&&high>low&&low<=initial&&high>=initial);
      assert(labels?labels.length===high-low+1:unit);
      const wrong=r.initial.slice();wrong[j]=low-1;assert.throws(()=>select(r,wrong),RangeError);
      wrong[j]=high+1;assert.throws(()=>select(r,wrong),RangeError);
      wrong[j]=low+.1;assert.throws(()=>select(r,wrong),RangeError)
    }
    let count=0;
    const seen=new Set();
    scan(r.title+r.condition+r.keywords+r.trial[0]);
    for(const vals of values(r.fields)){
      const result=select(r,vals),{prompt,choices,answer:actual,verdict,tip,steps,film}=result;
      const key=r.id+' '+vals.join(','),expected=answer(r.id,vals);
      if(expected!==undefined){assert.equal(actual,expected,key);checked++}
      assert.ok(choices.length>=2&&choices.length<=4&&Number.isInteger(actual)&&choices[actual],key);
      assert.equal(new Set(choices).size,choices.length);seen.add(actual);
      assert(prompt&&verdict&&tip&&steps.length===3&&film.subs.length===3&&visible(r.title)<=17&&visible(verdict)<=27.65,key+' '+verdict);
      assert(Math.abs(result.frames-film.duration*24)<.0001);
      const text=[...description(r,vals),prompt,...choices,verdict,tip];
      for(const [j,st]of steps.entries()){
        assert(actions.has(st.action),key+' '+st.action);
        for(const [s,max]of [[st.title,16.99],[st.cause,27.65],[st.label,7.11],[st.caption,27.65]]){
          assert(s&&visible(s)<=max,key+' '+s+' '+visible(s));text.push(s)
        }
        const [start,end,sub]=film.subs[j];
        assert(start>=film.nodes[0].steps[j].at&&end>start&&end<(film.nodes[0].steps[j+1]?.at??film.nodes[0].recap));
        assert.equal(st.caption,sub);
        text.push(...st.drawing.map(String));assert(st.drawing.every(v=>typeof v==='string'||Number.isFinite(v)),key);
        if(count===0)formats.set(st.drawing[0],(formats.get(st.drawing[0])||0)+1)
      }
      const full=text.join(' ');
      assert(!bad.test(full),key);scan(full);
      count++;total++
    }
    assert(seen.size>=2,r.id+' 未形成不同结果');
    perRow.push({id:r.id,count,results:[...seen].sort()})
  }
  assert.equal(checked,total);
  const result={episodes:rows.length,settings:total,independentChecks:checked,diagrams:formats.size,frames};
  console.log('改条件推演',JSON.stringify(result));
  return {...result,perRow,formats:Object.fromEntries(formats),characters:[...chars].sort().join('')}
}
function inspect(all=false){
  const report=check(),pen=require('../../web/route/movie.js').painter(null,null,false,art);
  const chars=new Set(report.characters),small=new Map();
  let sampled=0,clips=0;
  for(const r of rows)for(const vals of (all?values(r.fields):alternatives(r))){
    const {film}=select(r,vals);
    const n=film.nodes[0],times=new Set(all?[n.recap+3.4]:[0,.42,n.recap-.61,n.recap,n.recap+.37,n.recap+1.16,n.recap+2.12,n.recap+3.74,film.duration-.04]);
    for(const [j,step]of n.steps.entries()){
      const until=n.steps[j+1]?.at??n.recap;
      for(const f of (all?[.84]:[.23,.49,.79,.90]))times.add(step.at+(until-step.at)*f);
      if(!all)for(const off of [-.7,-.21,0,.35,.70,1.53])if(step.at+off>=0)times.add(step.at+off)
    }
    const key=r.id+' '+vals.join(',');
    for(const at of [...times].sort((x,y)=>x-y)){
      const svg=pen.draw(film,at,{paused:at>=n.recap});
      const tag=key+' '+at;
      assert(!bad.test(svg),tag);
      assert.equal((svg.match(/<g[ >]/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,tag);
      assert(svg.includes('data-layer="ticket"'),tag);
      if(at>n.recap+3)assert(svg.includes('data-layer="paths"'),tag);
      if(at>=n.recap)assert(!/data-layer="(?:lab|repair|case|page)-/.test(svg),tag);
      else{
        const j=n.steps.findLastIndex(s=>at>=s.at),s=n.steps[j];
        if(at-s.at>1&&(n.steps[j+1]?.at??n.recap)-at>.7){
          assert(svg.includes('-'+s.drawing[0]+'"'),tag+' '+s.drawing[0])
        }
      }
      for(const [,size,s]of svg.matchAll(/font-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)){
        for(const c of s)if(c>' ')chars.add(c);
        if(!small.has(s)||+size<small.get(s).size)small.set(s,{size:+size,key,at,s})
      }
      sampled++
    }
    clips++
  }
  const smallest=[...small.values()].sort((a,b)=>a.size-b.size).slice(0,45);
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,all?'qa-lab-full.json':'qa-lab.json'),JSON.stringify({...report,clips,sampled,characters:[...chars].sort().join(''),smallest}));
  console.log('镜头',JSON.stringify({sampled,clips,min:smallest[0]}));assert(smallest[0].size>=19.8,JSON.stringify(smallest[0]))
}
module.exports={check,select,rows,values,proof,inspect,alternatives};
if(require.main===module){
  const [cmd,...keys]=process.argv.slice(2);
  if(cmd==='--check')check();
  else if(cmd==='--proof')proof(keys);
  else inspect(cmd==='--all')
}
