const {Resvg}=require('@resvg/resvg-js'),fs=require('fs');
const gh=require('./figs.json').concat(require('./qgraphs.json')),dir='/workspace/sites/ke-du/dist/';
const css=fs.readFileSync(dir+'labs.css','utf8').split('\n').filter(l=>l.startsWith('.labChart ')&&!l.includes('figcaption')&&!l.includes('svg{')).map(x=>x.replaceAll('.labChart ','').replaceAll('svg text','text')).join('\n');
const map=new Map(Array.from(fs.readFileSync(dir+'style.css','utf8').matchAll(/--([A-Za-z]+):([^;\n]+);/g),m=>[m[1],m[2]]).reverse());
const sr=css.replace(/var\(--([A-Za-z]+)\)/g,(s,k)=>map.get(k))+ ' text{font-family:"ZX Study Print", sans-serif}';
for (const f of gh){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+f.view+'"><style>'+sr+'</style>'+f.svg+'</svg>';
 fs.writeFileSync('graphs/'+f.s+'.svg',svg);
 const graph=new Resvg(svg,{font:{fontFiles:['tmp/pdfs/Regular.ttf'],defaultFontFamily:'ZX Study Print'},background:'#fff',fitTo:{mode:'width',value:960}});
 fs.writeFileSync('graphs/'+f.s+'.png',graph.render().asPng());
}
