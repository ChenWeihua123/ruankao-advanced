// Paint exactly the same glyphs and avatar into two alpha masks. Ask whether
// the bookmark obscures any ink, rather than just its typographic bounding box.
'use strict';
const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const text=fs.readFileSync('work/atelier.cjs','utf8');
const tmp='work/actor-stage.cjs';
const intro="function hero(x,y,s=1,mood='bright',look=1,lean=0,action='float',land=0){";
const hook=`
 if(z.__inspect){
   const org=z;z=org.__mask;
   z.save();
   const u=org.getTransform();
   z.setTransform(u.a,u.b,u.c,u.d,u.e,u.f);
   z.globalAlpha=org.globalAlpha;
   hero(x,y,s,mood,look,lean,action,land);z.restore();
   z=org;z.__inspect(x,y,s);
 }`;
if(!text.includes(intro))throw Error('actor declaration');
fs.writeFileSync(tmp,text.replace(intro,intro+hook));
const {makeStage}=require('../'+tmp);
const flags=process.env.FOCUS_ONLY?require('../work/flags.json'):null;
const outdir=flags?'work/occlusion-flags':process.env.KINDS?'work/occlusion-'+process.env.KINDS:'work/occlusion';fs.mkdirSync(outdir,{recursive:true});
const width=640,height=360,canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
const mask=createCanvas(width,height),m=mask.getContext('2d'),ink=createCanvas(width,height),i=ink.getContext('2d');
const orig=ctx.fillText.bind(ctx);
const has=[];
let match=[],freq={},hops=0,sum=0,vol=0,words=[],total=0;
ctx.__mask=m;
ctx.__inspect=(x,y,s)=>{
 if(ctx.globalAlpha<.46)return;
 const t=ctx.getTransform();
 const x0=t.a*x+t.c*y+t.e,y0=t.b*x+t.d*y+t.f;
 const r=110*Math.max(Math.abs(t.a),Math.abs(t.d))*s;
 for(const w of words){
   if(w.l>=x0+r||w.r<x0-r||w.t>=y0+r||w.b<y0-r)continue;
   const l=Math.max(0,Math.floor(w.l)-1),top=Math.max(0,Math.floor(w.t)-1);
   const w0=Math.min(width,Math.ceil(w.r)+1)-l,h0=Math.min(height,Math.ceil(w.b)+1)-top;
   if(w0<=1||h0<=1)continue;
   const a=m.getImageData(l,top,w0,h0).data;
   const b=i.getImageData(l,top,w0,h0).data;
   let pixels=0;
   for(let j=3;j<a.length;j+=4)if(a[j]>145&&b[j]>139)pixels++;
   if(pixels>=7)match.push([w.text,pixels]);
 }
 m.clearRect(0,0,width,height)
};
ctx.fillText=function(word,x,y,limit){
 if(this.globalAlpha>=.56&&typeof word==='string'&&word.trim().length>0){
   const t=this.getTransform();
   const fs=Number(this.font.match(/([0-9.]+)px/)[1]);
   const size=fs*Math.abs(t.d);
   if(size>7.4&&Math.abs(t.b)<.056){
      const w=Math.min(this.measureText(word).width,limit||Infinity)*Math.abs(t.a),ey=t.b*x+t.d*y+t.f,ex=t.a*x+t.c*y+t.e;
      const left=ex-w*(this.textAlign==='left'?0:this.textAlign==='right'?1:.5);
      words.push({l:left,r:left+w,t:ey-.9*size,b:ey+.2*size,text:word});
      i.save();i.setTransform(t.a,t.b,t.c,t.d,t.e,t.f);i.font=this.font;i.textAlign=this.textAlign;i.textBaseline=this.textBaseline;
      i.fillText(word,x,y,limit);i.restore()
   }
 }
 return orig(word,x,y,limit)
};
const names=process.argv.slice(2),from=process.env.KINDS?.split(',');
for(const id of names.length?names:require('../work/plans/catalog.json').map(v=>v.id)){
 const p=require('../work/plans/'+id+'.json'),stage=makeStage(p),rows=new Map();
 let count=0;
 for(let c of p.cuts){
    if(flags&&!flags[id]?.[p.cuts.indexOf(c)])continue;
    if(from&&!from.includes(c.k))continue;
    const frames=new Set(),add=f=>frames.add(Math.round(Math.min(c.end-1,Math.max(c.fromFrame,f))));
    const speech=c.fromFrame+c.lead;
    if(c.k==='field')for(let t=.44;t<16;t+=.25)add(c.fromFrame+p.fps*t);
    if(flags)for(const t of [.55,.82,1.5,2.25,3.5,4.12,4.88])add(c.fromFrame+p.fps*t);
    if(c.lead>15)add(c.fromFrame+c.lead*.68);
    if(['test','check','review','desk'].includes(c.k)){
        for(let sec of [.171,.3,.47,.625,.79,.93,1.17])add(speech+sec*p.fps);
        for(let r of [.54,.89])add(speech+(c.end-speech)*r)
    }else for(let r of [.075,.24,.46,.70,.94])add(speech+(c.end-speech)*r);
    for(const f of frames){
      match=[];words=[];
      m.clearRect(0,0,width,height);i.clearRect(0,0,width,height);
      stage.draw(canvas,p.cuts.indexOf(c),f,{clean:true});
      count++;
      for(const [text,pixels] of match){
        const key=c.fromFrame+'/'+text;
        if(!rows.has(key)||rows.get(key).pixels<pixels)rows.set(key,{cut:p.cuts.indexOf(c),k:c.k,c:c.c,f,text,pixels});
      }
    }
 }
 const res=[...rows.values()].sort((a,b)=>b.pixels-a.pixels);
 for(const e of res)freq[e.k]=(freq[e.k]||0)+1;
 fs.writeFileSync(outdir+'/'+id+(from?'-'+from.join(''):'')+'.json',JSON.stringify(res)+'\n');
 console.log(id,count,'frames',res.length,'candidates',res.slice(0,2).map(e=>[e.k,e.cut,e.text,e.pixels]));
 total+=count;vol+=res.length
}
console.log(total,'frames',vol,'candidates',freq);
