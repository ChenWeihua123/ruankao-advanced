const canvas=require('@napi-rs/canvas'),fs=require('node:fs'),vm=require('node:vm');
for(const f of ['Regular','Bold'])canvas.GlobalFonts.registerFromPath('fonts/SC-'+f+'.otf','MG'+f);
const gl={console,performance,Map,Math,Set,Date,Intl,TextMetrics:canvas.TextMetrics,Path2D:canvas.Path2D,ImageData:canvas.ImageData,createSurface:(w,h)=>canvas.createCanvas(w,h),offline:true,assert:require('node:assert/strict')};
const ctx=vm.createContext(gl);
const files=['vocab','motion','illustrate','classes','schedule','props','locations','vignettes','stories','panels','drills','sequence','pointmap','points','worked','workshop','extras','studio','terms','advanced','course'].map(f=>f+'.js').filter(f=>fs.existsSync(f))
const source=files.map(f=>fs.readFileSync(f,'utf8')).join('\n')
vm.runInContext(source,ctx,{filename:'player.js'});
const show=gl.MG;
const read=f=>JSON.parse(fs.readFileSync(f,'utf-8'));
function setup(file,width=1280,quality='normal'){
const book=typeof file==='string'?read(file):file;
const c=canvas.createCanvas(width,Math.round(width*9/16));
const api=show.init(c,book,quality);
return {book,c,api};
}
module.exports={setup,canvas,show,read,ctx,gl,source,files};
if(require.main===module){
const [file,name,...times]=process.argv.slice(2)
const {book,c,api}=setup(file)
for(let tt of times){
 let ms=Math.round(parseFloat(tt)*1000)
 api.draw(ms);fs.writeFileSync('draft/'+name+tt+'.png',c.toBuffer('image/png'))
}
console.log(name,times.length,api.stat?.())
}


