const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const dir='/workspace/sites/ke-du/dist/';
const [source,art]=new Function([dir+'atlas-art.js','weave/weave.js',dir+'weave-art.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nreturn [pmWeaveSource,weaveArt]')();
const args=process.argv.slice(2),qa=args.includes('qa'),stats={},tiny=new Set();
let units=0,segments=0,frames=0;
for(const row of source){
 const m=art.toMovie(row),n=m.p.num;
 if(!args.includes('all')&&!args.includes(String(n)))continue;
 const total=m.scenes.length;let last=-1;units++;
 for(const o of m.scenes){
  const ticks=art.frames(m,o),first=o.start,end=o.stop;
  assert.equal(ticks[0],first);assert.equal(ticks.at(-1),end-1);segments++;
  for(let k=0;k<ticks.length;k++){
   const f=ticks[k],ops=art.scene(m,f),img=ops.filter(a=>a[0]==='t');
   assert(f>last&&f<=last+12);last=f;frames++;
   const sub=art.caption(o,f);
   if(sub)assert(img.some(s=>s[3]===sub));
   const seen=img.map(a=>a[3].replaceAll(' ','')).join('');
   if(o.l&&f>=o.t[1]){
    const squash=s=>s.replaceAll(' ','');assert(seen.includes(squash(o.l.title)));assert(seen.includes(squash(art.clean(o.l.answer))));
    if(o.l.tags.length)assert(seen.includes(squash(o.l.tags.join('、'))));
   }
   const bounds=[];
   for(let [,x,y,s,z,c,a,b,w] of img){
    assert(c in art.colors&&z>16&&s.trim());
    if(z<23)tiny.add(o.key+' '+n+' '+z+' '+s);
    let ww=art.width(s)*z;
    let left=x-({start:0,middle:.5,end:1})[a]*ww;
    assert(left>=-1&&left+ww<=1281&&y>=z/2&&y+z/2<=721,[m.p.id,o.key,x,y,s,z,w]);
    for(const [l,t,r,b,ss]of bounds){
     if(Math.min(y+.48*z,b)-Math.max(y-.48*z,t)>1&&Math.min(left+ww,r)-Math.max(left,l)>1)throw Error(JSON.stringify([n,f,o.key,l,t,r,b,left,y,ww,z,ss,s]))
    }
    bounds.push([left,y-.48*z,left+ww,y+.48*z,s]);
   }
   if(!qa)process.stdout.write(JSON.stringify([f,o.t.includes(f),ops])+'\n')
  }
 }
 assert.equal(last,m.ff-1)
}
if(qa)console.log({units,segments,frames,tiny:tiny.size},[...tiny].slice(0,15));
