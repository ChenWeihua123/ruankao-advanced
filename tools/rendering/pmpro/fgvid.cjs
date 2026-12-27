/* Export a short, deterministic progression of text and paths. */
const {rows,art}=require('./fgart.cjs');
let input=process.argv.slice(2);
for(const row of rows){
 const [id,code,title,mode,nodes]=row;
 if(!input.includes(code.split('.')[0])&&!input.includes('all'))continue;
 const phases=Array.from({length:41},(_,j)=>art.scene(id,mode,nodes,j/40));
 const unique=[],order=[];let prev='';
 for(const ops of phases){
  const k=JSON.stringify(ops);
  if(k!==prev){prev=k;unique.push(ops)}
  order.push(unique.length-1)
 }
 process.stdout.write(JSON.stringify([id,art.theme.night,order,unique])+'\n')
}
