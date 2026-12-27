const fs=require('fs');
const [src,art]=new Function(['/workspace/sites/ke-du/dist/weave-art.js','bridge/bridge.js','bridge/art.js'].map(f=>fs.readFileSync(f,'utf8').replace('return {toMovie','return {graph,toMovie')).join('\n')+';return [pmBridgeSource,bridgeArt]')();

let data={};
for(let [p]of src)for(let q of p.qs){
 let w=art.chart(q);if(!w)continue;
 let ops=[];art.graph(q,w,10,ops);
 data[q.anchor]=ops
}
fs.writeFileSync('bridge/graphs.json',JSON.stringify(data));
console.log(Object.keys(data).length,JSON.stringify(Object.values(data)[0]))
