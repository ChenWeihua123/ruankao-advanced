const fs=require('fs'),path=require('path'),vm=require('vm'),{Resvg}=require('@resvg/resvg-js');
const root=path.resolve(__dirname,'charts'),dist='/workspace/sites/ke-du/dist',fontFiles=['Regular','Bold'].map(k=>'/usr/share/fonts/opentype/noto/NotoSansCJK-'+k+'.ttc');
const art=vm.runInNewContext(fs.readFileSync(dist+'/atlas-art.js','utf8')+'\n;atlasArt');
const rows=Array.from({length:24},(_,j)=>JSON.parse(fs.readFileSync(root+'/'+(j+1)+'.json'))).flat();
function render(row,prop=1,scheme='night',width=1152){
 const s=art.svg(row[0],row[3],row[4],prop,scheme);
 const out=new Resvg(s,{fitTo:{mode:'width',value:width},font:{fontFiles,loadSystemFonts:false,defaultFontFamily:'Noto Sans CJK SC'}});
 return out.render().asPng()
}
if(require.main===module){
 const args=process.argv.slice(2),ls=rows.filter(r=>!args.length||args.includes(r[0])||args.includes('all')),folder=root+'/paper';
 fs.mkdirSync(folder,{recursive:true});
 if(!args.length||args.includes('all')){
  const out={col:art.theme.day,shapes:{},data:{sup:art.sup,dem:art.dem,tables:art.tables,loops:art.loops,costs:art.costs,profit:art.profit,prob:art.prob,regret:art.regret,best:art.methods.map((_,i)=>art.score(i)),sums:art.sums,flow:art.flowInfo,matrix:art.matrix}};
  for(let row of ls)out.shapes[row[0]]=art.scene(row[0],row[3],row[4],1);
  fs.writeFileSync(root+'/shapes.json',JSON.stringify(out));console.log(Object.keys(out.shapes).length,'figures');
 }
 if(args.length){
  const sk=args.includes('dark')?'dark':'day';
  for(let row of ls)fs.writeFileSync(folder+'/'+row[0]+'.png',render(row,1,sk,args.includes('preview')?576:1152))
 }
}
module.exports={rows,art,render}
