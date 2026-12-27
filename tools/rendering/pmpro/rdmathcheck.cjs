const assert=require('node:assert/strict'),fs=require('node:fs');
const xs=JSON.parse(fs.readFileSync('board/lessons.json')).flatMap(x=>x.goals);
const {calculate,preset}=new Function(fs.readFileSync('/workspace/sites/ke-du/dist/board-math.js','utf8')+';return boardMath')();
const expected=JSON.parse(fs.readFileSync('board/golden.json'));
const max=Math.max,pos=n=>n>0?n:0,quota=(n,d=1)=>n<=0?0:Math.floor((n+d-1)/d),pct=(a,b)=>100*a/b;
const oracle=(a,b)=>[
 [pct(b,a),pos(quota(8*a,10)-b)],[pct(b,a),a-b],[b*2.5,2.5*(b-a)],[pct(b,a),a-b],
 [a-b,100-pct(b,a)],[a-b,10*(a-b)],[pct(b,a),a-b],[a-b,100-pct(b,a)],[pct(b,a),a-b],
 [3+(a>b?a:b),b<=a?0:b-a===1?1:2],[b-a,pct(b,a)-100],
 (d=>[d,5-d])([3,4,5,6,7].filter(i=>i>=a&&i>=b).length),[6*a+b,pos(6*a+b-14)],[pct(b,a),a-b],[pct(b,a),a-b],
 [1+a+b,pos(a+b-3)],[a-b,a-b-36],[a-b,100-pct(b,a)],[pct(b,a),a-b],[2+a+b,98-a-b],
 [a+b-1,11-a-b],[a+b,pct(a,a+b)],[pct(b,a),8-pct(b,a)],[pct(b,a),a-b],
 [pct(b,a),pos(pct(9*a-10*b,10*a))],[1+a+b,pos(5-a-b)],[pct(b,a),a-b],[pct(b,a),a],
 [20+b,(20+b)/(10+a/100)],[(10+(b-1)*a)/10,b<6?0:a*10],[a+b,pos(a+b-8)],
 [quota(a-b,30),quota(a-b-20,30)],[pct(a,b),b-a],[a-b,10*a-10*b],
 [a+pos(b-a)+2,11+pos(a-9)],[.08*a,.02*b-.08*a],[a+b,25-a-b],[2000*a,2000*a-b],[8-a,pos(a+b-8)]
];
let runs=0,prompts=0,reports={};
for(const [i,o] of xs.entries()){
 assert.deepEqual(calculate(o).values,expected[i],o.id);assert.equal(o.id,'G'+String(i+1).padStart(2,0));
 const changes=new Set(),choices=new Set();
 for(let k=0;k<3;k++){const m=calculate(o,preset(o,k));changes.add(m.desc);choices.add(m.values.join());prompts++}
 assert.equal(changes.size,3);assert(choices.size>=2);
 assert.throws(()=>calculate(o,['',0]));assert.throws(()=>calculate(o,[10.1,10]));assert.throws(()=>calculate(o,[o.inputs[0][3]+1,o.inputs[1][4]]));
 let kinds=new Set();
 for(let a=o.inputs[0][2];a<=o.inputs[0][3];a++)for(let b=o.inputs[1][2];b<=o.inputs[1][3];b++){
  const m=calculate(o,[a,b]),h=oracle(a,b)[i];runs++;
  assert(!/undefined|NaN|Infinity|[{}]/.test(m.desc+m.take+m.steps.join('')));
  assert(m.status&&m.take&&m.steps.length===3);kinds.add(m.status);
  for(let j=0;j<2;j++){
   const v=m.values[j],u=h[j],f=Math.round((Math.abs(u)+1e-9)*100)*Math.sign(u)/100;
   if(v!==f)throw Error([o.id,a,b,j,v,f,h,m.steps].join('/'));
   if(['%','个百分点'].includes(m.tags[j])&&o.id!=='G08'&&o.id!=='G11')assert(Math.abs(v)<=100+1e-8);
  }
 }
 reports[o.id]=kinds.size
}
assert.equal(xs.length,39);assert.equal(prompts,117)
console.log({runs,fields:runs*2,prompts,variants:Object.values(reports).reduce((a,b)=>a+b,0),invariants:Object.keys(reports).filter(k=>reports[k]<2)})
