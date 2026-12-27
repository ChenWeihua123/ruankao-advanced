const fs=require('fs'),{Resvg}=require('@resvg/resvg-js');
const src='/workspace/sites/ke-du/dist/media/',root='/workspace/scratch/print/';
const fontFiles=['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'];
for(let file of ['pm.svg','arch.svg','sa.svg','brand.svg',...fs.readdirSync(root).filter(f=>f.endsWith('.svg'))]){
 const doc=fs.readFileSync((fs.existsSync(root+file)?root:src)+file);
 let r=new Resvg(doc,{fitTo:{mode:'width',value:file.includes('brand')?160:1550},font:{fontFiles,loadSystemFonts:false,defaultFontFamily:'Noto Sans CJK SC'}});
 fs.writeFileSync(root+file.slice(0,-4)+'.png',r.render().asPng())
}
