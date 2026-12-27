const fs=require('fs');
const [src,art]=new Function(['/workspace/sites/ke-du/dist/weave-art.js','bridge/bridge.js','bridge/art.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';return [pmBridgeSource,bridgeArt]')();
let bad=[],cnt=0,charts=[],rules=[];
for(let raw of src){
 let f=art.toMovie(raw);
 for(let o of f.scenes){
  if(o.pane===3&&art.chart(o.q))charts.push(o.q.i)
  for(let t of o.t.slice(0,-1)){
   let r=art.scene(f,t),ss=r.filter(s=>s[0]==='t').map(s=>s[3]);
   for(let [i,s]of ss.entries()){
    if(/^[。，、,；.!！？”’：）)×＝＋÷%]/.test(s)||/[“（(]$/.test(s))bad.push(o.key+' '+ss[i-1]+' / '+s)
    if(o.pane===3&&/[＝＋×÷－]$/.test(s))rules.push(o.key+' '+s+' / '+ss[i+1])
    cnt++
   }
  }
 }
}
console.log(cnt,charts.length,bad.length,rules.length,bad.slice(0,8),rules.slice(0,6))
