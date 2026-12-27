
const colors={'ink':'#171b24','card':'#ffffff','sub':'#485669','tertiary':'#8a9dbd','accent':'#345fb6','mist':'#f2f6fd','tint':'#eaf0fc','badBg':'#fff2f0','bad':'#a94545'};
const css=fs.readFileSync('dist/plus.css','utf8').split('/* CASE MAPS */')[1].split('/* CASE LAYOUT */')[0].replaceAll(/var\(--(\w+)\)/g,(m,k)=>colors[k]).replaceAll('.exerciseMap ','.diagram ').replaceAll('.exerciseMap{display:block;width:100%;height:auto;min-width:660px}','');
const root='/workspace/scratch/maps/';
fs.mkdirSync(root,{recursive:true});
for (let o of caseMaps){
 setTrack(o.track);
 test(findLesson(o.lesson));test(byId(o.related).subject==='案例分析');if(o.calc)test(trackCalc.some(t=>t.id===o.calc));
 for (let type of ['paper','answer','student','op0','op1','op2']){
  const m=type==='student'?{values:[0,1,2,0,2],submitted:true}:type.startsWith('op')?{values:o.steps.map(()=>+type.at(-1)),submitted:false}:null;
  let svg=mapSvg(o,m,null,type);
  const fonts=[...svg.matchAll(/font-size:([\d.]+)px/g)].map(m=>+m[1]);if(Math.min(...fonts)<13)console.log(o.id,type,Math.min(...fonts));
  test.deepEqual([...svg.matchAll(/data-map-slot="(\d)/g)].map(m=>+m[1]).sort(),[0,1,2,3,4]);
  if(type.startsWith('op'))continue;
  svg=svg.replace('class="exerciseMap"','class="diagram" width="800" height="'+o.height+'"').replace('<defs>','<defs><style>text{font-family:"Noto Sans CJK SC"}'+css+'</style>');
  fs.writeFileSync(root+o.id+'-'+type+'.svg',svg)
 }
}
console.log('maps',caseMaps.length,[0,1,2].map(i=>caseMaps.flatMap(o=>o.steps).filter(s=>s.correct===i).length))
