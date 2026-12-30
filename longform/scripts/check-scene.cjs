const {createCanvas}=require('@napi-rs/canvas'), fs=require('node:fs'),{makeStage}=require('../work/atelier.cjs');
const catalog=require('../work/plans/catalog.json');
const inputs=process.argv.slice(2);
const flags=process.env.FOCUS_ONLY?require('../work/flags.json'):null;
const errors=[],small=new Map(),fails=[],size=384,canvas=createCanvas(size,size/16*9);
let count=0;
for(const {id} of inputs.length?inputs.map(id=>({id})):catalog){
 const plan=require('../work/plans/'+id+'.json'),stage=makeStage(plan);
 for(const [i,cut]of plan.cuts.entries()){
  if(flags&&!flags[id]?.[i])continue;
  if(process.env.KINDS&&!process.env.KINDS.split(',').includes(cut.k))continue;
  for(const phase of [.03,.25,.55,.75,.956]){
   const frame=Math.min(cut.end-1,Math.round(cut.fromFrame+phase*(cut.end-cut.fromFrame)));
   const trace=[];
   try{
     stage.draw(canvas,i,frame,{trace});
     if(trace.length<2)fails.push([id,i,cut.k,phase,trace]);
     for(let [word,x,y,sz,fs,align,limit,alpha]of trace){
       if(fs<20&&alpha>.29&&word.length>2&&y<640)small.set(word,[id,i,phase,cut.k,word,sz,fs,x,y,limit])
     }
     count++;
   }catch(e){
    errors.push([id,i,cut.k,cut.h,phase,String(e.stack).split('\n').slice(0,4)]);
    break;
   }
  }
 }
 console.log(id,count,'frames',errors.length,'errors',small.size,'small',fails.length,'empty');
}
const probs=[...small.values()].sort((a,b)=>a[6]-b[6]);
fs.writeFileSync('work/scene-review.json',JSON.stringify({count,errors,fails,small:probs},null,1));
console.log('Error types',Array.from(new Set(errors.map(a=>a[5][0]))));console.log('Small',probs.length,probs.slice(0,5));
