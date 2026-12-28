const {setup,read,canvas}=require('./runG.cjs'),fs=require('fs');
const [mode='all',name='adv',...keys]=process.argv.slice(2);
const file=process.env.FILE||'draft/ch27.json',sz=Number(process.env.W)||400,cols=Number(process.env.COL)||3,rows=Number(process.env.ROW)||4,h=sz*9/16;
const {api,book,c}=setup(file,sz,'debug');
fs.mkdirSync('sheets',{recursive:true});
let n=0,a=0,cv=null,ctx=null;
function close(){
 if(cv)fs.writeFileSync('sheets/'+name+a+'.jpg',cv.toBuffer('image/jpeg',91));cv=null;a++
}
let testing=mode==='all';
let stat={},assets=[],ctot=0,errors=[];
for(let s of book.steps){
 let code=s.ref.slice(1);let full=mode==='full';
 let pp=keys.find(z=>z.split('/')[0]===code||z===s.storyboard[0]||z===s.c);
 if(keys.length&&!pp)continue;
 let mk=s.marks;
 for(let i=0;i<mk.length;i++){
  let pos=mk[i],end=mk[i+1]||s.b;
  if(!full&&mode!=='all' && i!==(pp?.includes('/')?+pp.split('/')[1]:mk.length-1))continue;
  let stamp=Math.round(pos+(end-pos)*(+(process.env.AT||.72)));
  try{
   api.draw(stamp);
   let t=api.trace(),tiny=t.filter(r=>r[4]<19.9&&r[7]>.49);
   if(tiny.length)stat[s.ref+'-'+i]=tiny.map(r=>[r[0],r[4]]);
   if(!t.some(r=>r[0]===s.h))errors.push([s.ref,'title']);
  }catch(e){errors.push([s.ref,i,e.stack.split('\n').slice(0,3)]);continue}
  if(!cv){cv=canvas.createCanvas(sz*cols,rows*(h+22));ctx=cv.getContext('2d');ctx.fillStyle='#111726';ctx.fillRect(0,0,cv.width,cv.height)}
  let x=(n%cols)*sz,y=Math.floor(n/cols)*(h+22);
  ctx.drawImage(c,x,y);
  ctx.font="16px MGBold";ctx.fillStyle='white';ctx.fillText(code+'   /   '+i+'    '+s.storyboard[0],x+10,y+h+16);
  n++;ctot++;if(n===cols*rows){close();n=0}
 }
}
if(n)close();
console.log('Rendered',ctot,a,'tiny',JSON.stringify(stat).slice(0,550),'errors',errors.length,JSON.stringify(errors.slice(0,4)));
fs.writeFileSync('qa/morescene-'+name+'.json',JSON.stringify({stat,errors}));if(errors.length)process.exitCode=1
