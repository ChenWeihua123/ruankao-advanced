// Instrument actual canvas text transforms at editorial beats. Report candidate overlaps for visual review.
'use strict';
const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const {makeStage}=require('../work/atelier.cjs');
const args=process.argv.slice(2);
const ids=args.length?args:['Promo',...require('../work/plans/catalog.json').map(f=>f.id)];
const flags=process.env.FOCUS_ONLY?require('../work/flags.json'):null;
const target=flags?'work/layout-flags/':process.env.KINDS?'work/layout-'+process.env.KINDS+'/':'work/layout/';
fs.mkdirSync(target,{recursive:true});
const stdWidth=640,out=createCanvas(stdWidth,stdWidth*9/16),g=out.getContext('2d',{alpha:false});
const scale=1280/stdWidth;
const paintText=g.fillText.bind(g);
const widths=new Map();
let text=[],counts={},scanned=0;
const sum=(k)=>counts[k]=(counts[k]||0)+1;
g.fillText=function(word,x,y,limit){
 if(this.globalAlpha<.57||!word.trim().length)return paintText(word,x,y,limit);
 const t=this.getTransform();
 if(Math.abs(t.b)>0.043||Math.abs(t.c)>0.043)return paintText(word,x,y,limit);
 const tx=(t.a*x+t.c*y+t.e)*scale,ty=(t.b*x+t.d*y+t.f)*scale;
 const fontSize=Number(this.font.match(/([0-9.]+)px/)?.[1]);
 const fs=Math.abs(t.d)*fontSize*scale;
 const key=this.font+':'+word;
 if(!widths.has(key))widths.set(key,this.measureText(word).width);
 const width=Math.min(widths.get(key),limit||Infinity)*Math.abs(t.a)*scale;
 const left=tx-(this.textAlign==='center'?.5:this.textAlign==='right'?1:0)*width;
 const ly=ty-.806*fs,ry=ty+.068*fs;
 const body=word.replace(/^[ 　]+|[　 ]+$/g,'');
 // The ink of most CJK glyphs occupies 0.84–0.95 of its em. Allow kerning at each end.
 text.push({word:body,l:left+.04*fs,r:left+width-.04*fs,t:ly,b:ry,fs,c:this.fillStyle});
 return paintText(word,x,y,limit)
};
const show=w=>[w.word, ...[w.l,w.r,w.t,w.b,w.fs].map(Math.round),w.c];
for(const id of ids){
 const book=require('../work/plans/'+id+'.json');
 const stage=makeStage(book),rows=new Map(),summary={};
 let views=0;
 for(const [i,cut]of book.cuts.entries()){
  if(flags&&!flags[id]?.[i])continue;
  if(process.env.KINDS&&!process.env.KINDS.split(',').includes(cut.k))continue;
  const middle=(cut.fromFrame+cut.lead);
  const frames=new Set();
  const add=f=>frames.add(Math.max(cut.fromFrame,Math.min(cut.end-1,Math.round(f))));
  const voiceLen=cut.end-middle-(cut.tail||0);
  if(flags)for(const t of [.55,.82,1.5,2.25,3.5,4.12,4.88])add(cut.fromFrame+book.fps*t);
  const phases=cut.k==='promo'?Array.from({length:29},(_,i)=>(i+.45)/29):
  ['point','atlas','goal','intro','outro','story','lens','story2','process'].includes(cut.k)?[.07,.28,.53,.78,.944]:[.16,.63,.92];
  for(const t of phases)add(middle+voiceLen*t);
  if(cut.k==='field')for(let t=.44;t<16;t+=.25)add(cut.fromFrame+book.fps*t);
  if(cut.lead>=book.fps)add(cut.fromFrame+cut.lead*.76);
  if(cut.k==='outro')add(cut.end-book.fps*1.5);
  for(const f of frames){
   text=[];
   stage.draw(out,i,f);
   scanned++;views++;
   const record=(reason,...words)=>{
    const key=[reason,i,...words.map(w=>w.word)].join('/');
    if(!rows.has(key))rows.set(key,[reason,i,cut.k,cut.c,cut.h,f,...words.map(show)])
   };
   for(let m=0;m<text.length;m++){
    const a=text[m];
    const size=[...a.word].length;
    if(a.r<0||a.l>1280||a.t>=720||a.b<=0||a.fs<9.2)continue;
    if((a.r>1276||a.l<4||a.t<3||a.b>714)&&size>=2)record('edge',a);
    if((a.fs<17.8&&size>=4)||(a.fs<15&&size>=2))record('tiny',a);
    if(a.fs>=22&&/undefined|null|\[object|NaN|^ +$/.test(a.word))record('token',a);
    if(a.fs<15)continue;
    for(let j=m+1;j<text.length;j++){
     const b=text[j];
     if(b.fs<15)continue;
     const dx=Math.min(a.r,b.r)-Math.max(a.l,b.l);
     const dy=Math.min(a.b,b.b)-Math.max(a.t,b.t);
     const fmin=Math.min(a.fs,b.fs);
     if(dx<fmin*.16||dy<fmin*.23)continue;
     if(a.word===b.word&&Math.abs(a.l-b.l)<5&&Math.abs(a.t-b.t)<6)continue;
     if(a.word.length+b.word.length<=3)continue;
     if(dx>.55*fmin&&dy>.43*fmin)record('overlap',a,b);
     else if(dx>.28*fmin&&dy>.4*fmin)record('near',a,b)
    }
   }
  }
 }
 for(const row of rows.values()){sum(row[0]);summary[row[0]]=(summary[row[0]]||0)+1}
 fs.writeFileSync(target+id+'.json',JSON.stringify([...rows.values()])+'\n');
 console.log(id,views,JSON.stringify(summary));
}
console.log(scanned,'frames, candidates',counts)
