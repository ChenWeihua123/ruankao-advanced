
const fs=require('fs'),{Resvg}=require('@resvg/resvg-js'),root='/workspace/scratch/maps/';
const fontFiles=['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'];
for(let file of fs.readdirSync(root).filter(f=>f.endsWith('.svg'))){
 const doc=fs.readFileSync(root+file);
 const r=new Resvg(doc,{fitTo:{mode:'width',value:1440},background:'white',font:{fontFiles,loadSystemFonts:false,defaultFontFamily:'Noto Sans CJK SC'}});
 fs.writeFileSync(root+file.slice(0,-4)+'.png',r.render().asPng());
 if(file.includes('answer')||file.includes('student'))fs.writeFileSync(root+file.slice(0,-4)+'-s.png',new Resvg(doc,{fitTo:{mode:'width',value:640},background:'white',font:{fontFiles,loadSystemFonts:false,defaultFontFamily:'Noto Sans CJK SC'}}).render().asPng());
}
