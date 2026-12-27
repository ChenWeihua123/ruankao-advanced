const fs=require('fs'),test=require('node:assert/strict');
const dir='/workspace/sites/ke-du/dist/';
const [source,art]=new Function([dir+'weave-art.js',dir+'bridge-art.js','deep/plain/reading.js','terms/art.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\nreturn [pmReadingData,readingArt]')();
const ns=process.argv.slice(2),qa=ns.includes('qa');let frames=0,parts=0,tiny=new Set(),duration=0;
const clean=t=>t.toLowerCase().replace(/\s/g,'');
for(const data of source){
 const n=data.num;if(!qa&&!ns.includes(String(n)))continue;
 const m=art.toMovie(data);let prev=-1;duration+=m.seconds;
 const obj={n,frames:m.ff,seconds:m.seconds,voice:m.voice,name:m.p.title,lesson:m.p,items:m.scenes};
 const seen=new Set(),small=new Set();
 if(qa)fs.writeFileSync('terms/plan/g'+n+'.json',JSON.stringify(obj));
 for(const o of m.scenes){
  test(!seen.has(o.key));seen.add(o.key);parts++;
  const list=art.frames(m,o);test.equal(list[0],o.start);
  for(let f of list){
   test(f>prev&&f<=prev+12&&f<o.stop);prev=f;frames++;test.equal(art.at(m,f),o);
   let ops;try{ops=art.scene(m,f)}catch(err){console.error(n,o.key,f);throw err}
   const labels=ops.filter(a=>a[0]==='t'),combined=clean(labels.map(a=>a[3]).join(''));
   const has=x=>test(combined.includes(clean(x)),[n,o.key,f,x,combined]);
   switch(o.kind){
    case 'read':has(m.p.body);break;
    case 'zh':has(m.p.zh);break;
    case 'talk':for(const s of m.p.lens)has(s);has(art.caption(o,f));break;
    case 'ask':has(o.q[0]);o.q[1].forEach(has);test(!combined.includes(clean(o.q[5])));break;
    case 'answer':has(o.q[3]);has(o.q[1][o.q[2]]);has(o.q[4]);has(o.q[5]);break;
    case 'word':has(o.w[2]);has(o.w[5]);if(f>=o.t[1])o.w.slice(2).forEach(has);else test(!combined.includes(clean(o.w[7])));
   }
   const pos=[];
   for(const [,x,y,s,z,c,a,b,w]of labels){
    test(c in art.colors&&z>16&&s.trim());
    if(z<23)tiny.add([o.key,n,z,s].join(' '));
    const ww=art.width(s)*z,l=x-({start:0,middle:.5,end:1})[a]*ww;
    test(l>=-1&&l+ww<=1281&&y>=z/2&&y+z/2<=721,[n,o.key,x,y,s,z,w]);
    for(const [a1,y1,x2,y2,ss]of pos){
     if(Math.min(y+.48*z,y2)-Math.max(y-.48*z,y1)>1&&Math.min(l+ww,x2)-Math.max(l,a1)>1)throw Error(JSON.stringify([n,f,o.key,a1,y1,x2,y2,l,y,ww,z,ss,s]))
    }
    pos.push([l,y-.48*z,l+ww,y+.48*z,s])
   }
   if(!qa)process.stdout.write(JSON.stringify([f,o.t.includes(f),ops])+'\n')
  }
 }
 test.equal(prev,m.ff-1)
}
if(qa)console.log({frames,parts,duration,tiny:tiny.size,samples:[...tiny].slice(0,12)})
