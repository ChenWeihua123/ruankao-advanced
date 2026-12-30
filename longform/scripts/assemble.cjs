// Borrow the repository's subject-specific vector objects and worked diagrams.
// The camera, animation staging, edit, scoring reveals and soundtrack are independent.
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
const local=name=>read('src/'+name+'.js');
const library={};
for(const line of read('content/library.txt').trim().split(/\r?\n/)){
 if(!line||line.startsWith('#'))continue;
 const [id,question,result,...stops]=line.split('|');
 if(!question||!result||library[id]||stops.length<2||stops.length>3)throw Error(line);
 library[id]=[question,result,stops.map(s=>{
    const fields=s.split('~');
    if(fields.length!==3||fields.some(v=>!v.trim())||fields[0].length!==1)throw Error(s);
    return fields
 })]
}
for(let i=1;i<=49;i++)if(!library['P'+String(i).padStart(2,'0')])throw Error('Missing library stop '+i);
// Derive the short focus flags from the same selections as the handbook and
// offline viewer. No separate, manually synchronised timing list.
const flags={};
const retain=(n,i,field,value)=>{
 const id='Ch'+String(n).padStart(2,'0');
 const index=flags[id]??={};
 const entry=index[i]??={};
 if(entry[field])throw Error('Repeated study point '+id+'/'+i);
 entry[field]=value;
};
const picks=JSON.parse(read('content/picks.json'));
for(const [topic,rows] of picks.entries())for(const [n,i]of rows)retain(n,i,'topic',topic+1);
const highlights=read('content/handbook.txt').split(/\r?\n/).filter(s=>s&&!s.startsWith('#')).map(l=>l.split('|'));
for(let n=1;n<=24;n++){
 const plan=JSON.parse(read('work/plans/Ch'+String(n).padStart(2,'0')+'.json'));
 const points=highlights.filter(([code])=>parseInt(code,10)===n);
 if(points.length!==3)throw Error('Expected three review points for '+n);
 for(const [j,[code]]of points.entries()){
   const id=plan.cuts.findIndex(c=>c.c===code&&c.stage==='main'&&c.index===0);
   if(id<=0)throw Error('No section '+code);
   retain(n,id,'key',j+1);
 }
}
fs.writeFileSync(path.join(base,'work/flags.json'),JSON.stringify(flags)+'\n');
const kit=name=>{
 const original=read('../tools/animation/'+name+'.js');
 // A single headline is composited in the top safe area for the long-form edit.
 if(name==='panels')return original.replace(/function resultHeader\([^]*?\n\}/,'function resultHeader() {}');
 // Keep each GB/T reference and its use together as one cue.
 if(name==='studio')return original.replace(/^12\.1\.3 desk\/inspect .*$/m,s=>s.replaceAll('\u3000','·'));
 return original;
};
let parts=kit('motion')
 .replace(/const fontName=.*?;/, 'const fontName=()=>\'"Noto Sans CJK SC",sans-serif\';')
 .replace('fill(c);stroke(line,lw)','fill(c);if(!c)stroke(line,lw)')
 .replaceAll('fill(c);stroke(l,w)','fill(c);if(!c)stroke(l,w)')
 .replace('if(z.globalAlpha===0)return w;', 'if(z.globalAlpha<.004)return w;')
 .replace('fs.toFixed(2)','(Math.round(fs*4)/4).toFixed(2)')
 .replace('const INK=\'#142d4d\'', 'const INK=\'#202E49\'')
 .replace('#112b4d','#1c3555').replace('#2664c7','#2674c5')
 .replace('#ffc451','#ffbf45');
const pieces=[
 '/* Generated locally from the matching source tree by scripts/assemble.cjs. */',
 kit('vocab'),parts,
 ...['illustrate','classes','schedule','props','locations','vignettes','stories','panels','sequence','pointmap','points','worked','workshop','extras','studio','terms','advanced','drills'].map(kit),
 'const libraryStops='+JSON.stringify(library)+',reviewFlags='+JSON.stringify(flags)+';',local('library'),local('field'),
 ...['world','openings','journey','board','special','workshop','time','finance','quality','resource','communication','risk','procurement','stakeholders','domains','change','governance','decision','strategy','operations','standards','film','experiment','study','cases','after','close','show','paint'].map(local),
 '})();\nmodule.exports=MG;'
];
const stage=pieces.join('\n');
fs.mkdirSync(path.join(base,'work'),{recursive:true});
fs.writeFileSync(path.join(base,'work/atelier.cjs'),stage);
console.log('Paint module',stage.length,'characters.');
