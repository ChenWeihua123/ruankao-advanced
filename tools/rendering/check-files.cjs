const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const md=require('markdown-it')({html:false});const Slugger=require('github-slugger').default;
const root=process.argv[2]||'/workspace/ruankao-advanced',web=path.join(root,'web'),site='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/';
const data=fs.readFileSync(web+'/index.html','utf8');
const context=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},location:{hash:''},document:{},process,console});
for(const [,f] of data.matchAll(/<script src="([^"]+)"/g)){let s=fs.readFileSync(web+'/'+f,'utf8');if(f==='ui.js')s=s.split("document.addEventListener('click'")[0];vm.runInContext(s,context,{filename:f})}
const execute=s=>vm.runInContext(s,context);
execute(fs.readFileSync('/workspace/scratch/pmpro/route-check.js','utf8'));
const counts={files:0,md:0,links:0,headings:0,images:0,app:0,external:0,anchors:0,pdfPages:0,printLinks:0};
const headings={},links=[],bad=[],routes=new Set(),outs=new Set(),images=new Set();
const plain=a=>a.map(t=>t.type==='text'||t.type==='code_inline'?t.content:'').join('');
const visitDir=dir=>{for(const item of fs.readdirSync(dir,{withFileTypes:true})){
 if(item.name.startsWith('.'))continue;
 const dest=path.join(dir,item.name);
 assert(!item.isSymbolicLink(),dest);
 if(item.isDirectory()){visitDir(dest);continue}
 assert(fs.statSync(dest).size>0,dest);
 counts.files++;
 if(!dest.endsWith('.md'))continue;
 counts.md++;const src=fs.readFileSync(dest,'utf8'),tokens=md.parse(src,{}),slugger=new Slugger();headings[dest]=new Set();
 if((src.match(/^# /gm)||[]).length!==1)bad.push(['Heading problem',dest]);
 for(const [i,t] of tokens.entries()){
  if(t.type==='heading_open'){
   counts.headings++;const val=plain(tokens[i+1].children);headings[dest].add(slugger.slug(val))
  }
  if(t.type==='inline'){
   if(/\]\((?![0-9])/.test(plain(t.children)))bad.push(['Unparsed',dest,t.content.slice(0,112)]);
   for(let sub of t.children){
    if(!['link_open','image'].includes(sub.type))continue;
    let url=sub.attrGet(sub.type==='link_open'?'href':'src');if(!url)throw Error(dest);
    if(sub.type==='image')counts.images++;
    links.push([dest,url])
   }
  }
 }
}};
visitDir(root);
function handleRoute(r,from){
 counts.app++;
 const [k,p,i]=r.split('/');
 if(!['pm','arch','sa'].includes(k)){bad.push(['track',r,from]);return}
 if(!p)return;
 routes.add(r)
}
for(const [dest,raw] of links){
 counts.links++;
 if(raw.startsWith(site+'#')){handleRoute(raw.slice(site.length+1),dest);continue}
 if(/^https?:\/\//.test(raw)){counts.external++;outs.add(new URL(raw).href);continue}
 const [file,hash]=decodeURIComponent(raw).split('#');
 const target=file?path.resolve(path.dirname(dest),file):dest;
 if(!fs.existsSync(target)||!target.startsWith(root+'/')){bad.push(['missing',dest,target]);continue}
 if(target.endsWith('.png'))images.add(target);
 if(!hash)continue;
 if(target.endsWith('index.html'))handleRoute(hash,dest);
 else if(target.endsWith('.pdf')){counts.pdfPages++;let k=path.basename(target,'.pdf'),n=Number(hash.split('=')[1]);if(!Number.isInteger(n)||!(n>0&&n<=execute('(booklets['+JSON.stringify(k)+']||pmPrintData['+JSON.stringify(k)+'])?.pages')))bad.push(['pdf',target,n])}
 else if(target.endsWith('.md')){counts.anchors++;if(!headings[target].has(hash))bad.push(['anchor',target,hash,dest])}
 else bad.push(['unknown',raw])
}
const pdfRefs=JSON.parse(fs.readFileSync('/workspace/scratch/print/links.json','utf8'));
for(const title of ['全书精讲','专题训练','案例讲评与计算推演','考点辨析课','章末讲评','逐页精读','案例联训','图表精讲','过程拆解','绩效推演','考纲跟学','从案例到论文','六套模拟卷','专业英语精读']){
 const obj=JSON.parse(fs.readFileSync('/workspace/scratch/pmpro/tmp/pdfs/qa-信息系统项目管理师-'+title+'.json','utf8'));assert.equal(obj.errors.length,0);pdfRefs.push(...obj.links)
}
for(const url of pdfRefs)if(url.startsWith(site+'#')){handleRoute(url.slice(site.length+1),'printed');counts.printLinks++}
for(const k of ['pm','arch','sa']){
 execute('setTrack("'+k+'")');
 const meta=execute('({keys:Object.keys(views),maps:mapList().map(x=>x.id),check:sectionList().map(x=>x.id),lessons:lessonList.map(l=>l.id),films:lessonList.filter(l=>l.video).map(l=>l.id),quests:questions.map(q=>q.id),cards:cards.map(c=>c.id),topics:[...ownTopics(),...trackArchive.filter(t=>t.subject==="论文")].map(t=>t.id),read:closeGroup().map(t=>t.id),cross:crossList().map(t=>t.ref),math:trackCalc.map(t=>t.id),book:booklets[track],urls:[...trackArchive,...originalPapers.filter(x=>x.track===track)].map(q=>q.url)})');
 assert.equal(fs.statSync(web+'/print/'+k+'.pdf').size,meta.book.size);
 for(const s of new Set(meta.urls))if(!outs.has(new URL(s).href))bad.push(['missing source in Markdown',s.slice(0,130)]);
 for(const f of meta.films)for(const dest of [f+'.mp4','posters/'+f+'.webp','subtitles/'+f+'.srt'])assert(fs.existsSync(web+'/media/'+dest),dest);
 for(const r of routes){
   let [course,page,id]=r.split('/');if(k!==course)continue;
   if(!meta.keys.includes(page)){bad.push(['no such page',r]);continue}
   if(['major','outline','itto'].includes(page)){if(!execute('routeMajor('+JSON.stringify(r)+')'))bad.push(['invalid link',r]);continue}
   if(!id)continue;
   const lookup={maps:meta.maps,check:meta.check,notes:meta.lessons,video:meta.films,question:meta.quests,recall:meta.cards,compose:meta.topics,workbook:['math','entry'],reading:meta.read,cross:meta.cross};
   if(lookup[page]&&!lookup[page].includes(id))bad.push(['bad id',r]);
   else if(page==='number'&&!execute('validExercise('+JSON.stringify(id)+',track)'))bad.push(['bad exercise',r]);
   else if(page==='plan'&&(+id<1||+id>30||isNaN(+id)))bad.push(['bad plan',r]);
   else if(!lookup[page]&&!['number','plan','test','exams'].includes(page))bad.push(['unknown route',r])
 }
}
console.log(counts,'Distinct external URLs',outs.size,'unique images',images.size,'tested routes',routes.size);console.log('problems',bad.length,bad.slice(0,8));
if(bad.length)process.exitCode=1
