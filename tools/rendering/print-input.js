const dir='/workspace/scratch/print/';
function svgFile(name,html){
 let s=html.match(/<svg[\s\S]*?<\/svg>/)[0];
 let css='<style>svg {color:#3d526b}text{font-family:"Noto Sans CJK SC"} .diagram text{fill:#17263e;font-size:15.5px;text-anchor:middle}.diagram .dim{fill:#565e6d;font-size:14px}.diagram .flag{fill:#335b9e;font-weight:700}.diagram .block{fill:#fff;stroke:#8a9dbd;stroke-width:1.25}.diagram .hl{fill:#f2f6fd;stroke:#345fb6}.diagram .arc{stroke:#565e6d;stroke-width:1.55;fill:none}</style>';
 if(!s.includes('class="netGraph"'))s=s.replace('<svg ','<svg class="diagram" ');
 const [w,h]=s.match(/viewBox="0 0 (\d+) (\d+)/).slice(1);
 s=s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" ').replaceAll('currentColor','#465878').replaceAll('var(--mist)','#f2f6fd').replace('><defs>','>'+css+'<defs>');
 fs.writeFileSync(dir+name+'.svg',s)
}
for(const key of uniq(['tradeEssay',...Object.values(workedFigures).flat().map(t=>t[1]).filter(v=>typeof v==='string')])){
 svgFile(key,key==='network'?chartNetwork([2,5,3,4,4,2]):studyDiagram(key))
}
for(let k in trackInfo){
 setTrack(k);
 const indices=Object.fromEntries(lessonList.map(l=>[l.id,l.name]));
 let exercises=trackCalc.map((c,i)=>makeNum(c.id,routeList(k).find(d=>d.calc===c)?.num.split('_').at(-1)*1||2026+i));
 for(let m of exercises){
  if(m.graph)svgFile(m.id,calculationGraph(m.graph));
  if(m.diagram)svgFile(m.id,chartNetwork(m.diagram))
 }
 const data={k,info,book:books[k],guide:readingMap[k],lectures:lessonList.map(({video,...x})=>({...x,movie:video?{title:video.title,seconds:video.seconds}:null,figs:workedFigures[x.id]||[],cross:crossData(x.id)})),route:routeList().map(d=>({day:d.day,name:d.name,goal:d.goal,study:d.study.map(x=>x.name),refs:d.refs,practice:d.practice,taskPath:d.taskPath,calc:d.calc.name,num:d.num,deck:d.deck.map(c=>c.id)})),process:k==='pm'?processText:[],cross:crossList(),cases:trackCases,cards,archive:trackArchive,close:closeGroup(),focus:focusList(),originals:originalPapers.filter(p=>p.track===k),projects,checks,factKeys,guideText:paperGuides[k],structure:pathways[k],model:modelPapers[k],topics:ownTopics(),mock:shuffle(mockPick(k),73513417),calc:exercises,tactics:tactics[k],steps:readSteps[k],indices};
 fs.writeFileSync(dir+k+'.json',JSON.stringify(data));
 console.log(k,data.lectures.length,data.archive.length,data.calc.length,data.route.length,data.calc.map(x=>x.fields.length).join(''))
}
