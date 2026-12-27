const {setup,read,canvas}=require('./runG.cjs');
const fs=require('fs');
let [name,list,dim='430',ncol='3',ratio='.59',prefix='draft']=process.argv.slice(2),w=+dim,h=w/16*9,n=+ncol;
let rows=list.split(','),made={};
let c=canvas.createCanvas(w*n+4*(n+1),Math.ceil((h+4)*Math.ceil(rows.length/n))+4),z=c.getContext('2d');
z.fillStyle='#a4b7cd';z.fillRect(0,0,c.width,c.height)
for(let [i,unit]of rows.entries()){
 let [topic,k='story',p=ratio,which='0']=unit.split(':');
 let num=+topic.split('.')[0];
 let entry=made[num]??=setup(prefix==='draft'?prefix+'/test'+num+'.json':prefix+'/ch'+String(num).padStart(2,'0')+'.json',w>520?1280:960,'debug');
 let q=entry.book.steps.filter(s=>s.c===topic&&s.k===k)[+which]||entry.book.steps.filter(s=>s.ref===k)[0];
 if(!q){console.log('Empty',i,unit);continue}
 let frame=q.a+(q.b-q.a)*+p;
 entry.api.draw(frame);
 z.drawImage(entry.c,4+(i%n)*(w+4),4+Math.floor(i/n)*(h+4),w,h)
}
fs.mkdirSync('sheets',{recursive:true});
fs.writeFileSync('sheets/'+name+'.jpg',c.toBuffer('image/jpeg',91));

