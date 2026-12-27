const fs=require("fs"),{Resvg}=require("@resvg/resvg-js");
const path=require('node:path').resolve(__dirname, '../../node_modules/lucide-static/icons')+'/';
process.chdir(__dirname);
fs.mkdirSync("marks",{recursive:true});
for (let f of fs.readdirSync(path)) {
 if(!f.endsWith(".svg"))continue;
 let d=fs.readFileSync(path+f,"utf8").replace('currentColor','#ffffff').replace('stroke-width="2"','stroke-width="1.65"');
 fs.writeFileSync('marks/'+f.replace('.svg','.png'),new Resvg(d,{fitTo:{mode:'width',value:140},font:{loadSystemFonts:false}}).render().asPng())
}
