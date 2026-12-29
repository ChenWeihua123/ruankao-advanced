'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {root,out,local,voice,load,glyphs}=require('./story.cjs');
const {panelsFor}=require('./depth.cjs');
const {synchronize}=require('./sync.cjs');
const {itinerary,byCode,extras}=require('./plan.cjs');
const {stages,films}=itinerary();
const scripts=load();
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const round=x=>Math.round(x*1000)/1000;
const media = path.join(out,'voice');
const draft = path.join(local, 'films');
const packageRoot=path.join(root,'exports','小约的项目课');
const bookRoot=path.join(root,'信息系统项目管理师','小约的项目课');
const file=(id,type,dir=draft)=>path.join(dir,id+'.'+type);
const exists=f=>fs.existsSync(f)&&fs.statSync(f).size>0;
const tune=fs.existsSync(path.join(__dirname,'takes.json'))?read(path.join(__dirname,'takes.json')):{};
const activities={'13.4.1':'自己试算','23.1.2':'判断岗位职责'};
function readData(code,rough) {
  const id=tune[code]||code, key=file(id,'json',path.join(local,'takes')),qa=file(id,'json',path.join(local,'qa'));
  const take=exists(key)?read(key):null;
  const clean=file(id,'json',path.join(local,'clean'));
  const refined=file(id,'json',path.join(local,'refined'));
  const master=file(id,'json',path.join(local,'master'));
  const chosen=exists(master)?'master':exists(refined)?'refined':exists(clean)?'clean':'takes';
  const checked=chosen==='master'?read(master):chosen==='refined'?read(refined):chosen==='clean'?read(clean):exists(qa)?read(qa):null;
  if(!rough&&!activities[code]){
    assert(take&&checked&&exists(key.replace(/json$/,'wav')),code+' 没有已核对的音轨');
    assert.equal(chosen,'master',code+' 尚未选定最终录音');
    assert(checked.expected===scripts[code].steps.map(s=>s.say).join(''),code+' 口播与录音不符');
  }
  const info=take||voice(scripts[code]);
  const rows=checked?.rows||info.transcript;
  assert.equal(rows.map(x=>x.text).join(''),scripts[code].steps.map(s=>s.say).join(''),code);
  return {id,info,rows,checked,chosen}
}
function timecodes(code,start=0,rough=false){
  const {id,info,rows,checked,chosen}=readData(code,rough),node=scripts[code];
  const steps=[],subs=[];
  let ix=0;
  for(const step of node.steps){
    const {say,...brief}=step;
    const stepStart=ix?rows[ix].start:0;
    steps.push({...brief,at:round(start+stepStart)});
    let txt='';
    while(txt.length<say.length){
      const row=rows[ix++];
      const total=row.text.length;
      const a=Math.max(row.first??row.start,row.start);
      const b=Math.max(row.last??row.end,a+.01);
      const times=row.timing||[];
      const parts=subdivide(row.text);
      let from=Math.max(row.start,a-.18);
      let count=0;
      const size=row.text.replace(/[，、。；！？“”]/g,'').length;
      for(const [k,part] of parts.entries()){
        count+=part.replace(/[，、。；！？“”]/g,'').length;
        const frac=count/size;
        const ideal=a+(b-a)*frac;
        const actual=times[Math.floor(frac*times.length)]-.115;
        const mark=Number.isFinite(actual)&&Math.abs(ideal-actual)<.66?actual:ideal;
        const stop=k===parts.length-1?Math.min(row.end,b+.21):Math.min(b-.65,Math.max(from+.72,mark));
        assert(stop>from,'字幕越界 '+code+' '+part);
        subs.push([round(start+from),round(start+stop),part]);
        from=stop;
      }
      txt+=row.text
    }
    assert.equal(txt,say);
  }
  const seconds=checked?.seconds||info.seconds;
  return {steps,subs,id,seconds,chosen}
}
function subdivide(s){
  // Dynamic programming favours punctuation and legible groups, keeping Chinese punctuation with the preceding line.
  const n=s.length;
  if(glyphs(s)<=22)return [s];
  const best=Array(n+1).fill(Infinity),next=Array(n+1).fill(null);
  best[n]=0;
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<=n;j++){
      const len=glyphs(s.slice(i,j));if(len>23)break;
      if(j<n&&/[，。！、？；：”）]/.test(s[j]))continue;
      const split=j===n?0:/[。，？！；]/.test(s[j-1])?0:s[j-1]==='、'?1.5:/[的或和把给按在了与用从对]/.test(s[j-1])?9:6;
      const score=best[j]+split+4+((len-15)/7)**2+(len<6?30:0);
      if(score<best[i]){best[i]=score;next[i]=j}
    }
  }
  let res=[];for(let i=0;i<n;i=next[i]){assert(next[i]>i);res.push(s.slice(i,next[i]))}
  return res;
}
function addDepth(code,at,clips,subs) {
  const panels=[];
  for(const {clips:old,...card} of panelsFor(code)){
    const start=at;
    at=round(at+.49);
    for (const [sequence,piece] of old.entries()){
      if(card.kind==='goal'&&sequence===1){
        card.solve=round(at+2.4);
        const seconds=card.working.reduce((n,s)=>n+Math.max(2.25,glyphs(s)*.167),0);
        at=round(card.solve+seconds+.36);
        card.review=at;
      }
      const {file,a,b,lines}=piece;
      clips.push({file,a,b,at,seconds:round(b-a),code,key:card.key});
      for(const [from,to,text] of lines){
        let pos=0;
        for(const part of subdivide(text)){
          const t=at+from+pos/text.length*(to-from);
          pos+=part.length;
          subs.push([round(t),round(at+from+pos/text.length*(to-from)),part])
        }
      }
      at=round(at+(b-a)+.22);
    }
    if(card.kind==='point'||card.kind==='example'){

      at=round(at+(card.kind==='point'?1.85:1.3));
    }else at=round(Math.max(at+1.05,start+3.1+card.items.length*1.3));
    synchronize(card,old[0],round(start+.49),at);
    panels.push({...card,at:start,end:at})
  }
  return {panels,at}
}
function makeFilm(f,rough=false) {
  const nodes=[],subs=[],clips=[];
  let at=2.75,station=0;
  for(const code of f.codes) {
    const src=scripts[code],ref=byCode.get(code);
    const cueAt=nodes.length?round(at+.46):at;
    const timing=timecodes(code,cueAt,rough);
    const recap=round(cueAt+timing.seconds);
    const node={code,at,station,recap,title:src.title,takeaway:src.takeaway,relation:src.relation,steps:timing.steps};
    nodes.push(node);subs.push(...timing.subs);
    if(activities[code])node.practice=activities[code];
    else clips.push({at:cueAt,id:timing.id,seconds:timing.seconds,code,source:timing.chosen});
    station+=node.steps.length;
    node.outro=round(recap+4.85);
    const depth=addDepth(code,node.outro,clips,subs);
    node.panels=depth.panels;
    at=depth.at;
  }
  const summary={at,code:'sum',relation:f.relation,title:f.title,takeaway:f.takeaway,steps:f.labels.map((label,i)=>{
    return {action:f.props[i],label};
  })};
  const duration=round(at+6.25);
  const data={id:f.id,title:f.title,question:f.question,stage:f.stage,palette:f.id==='75'?3:(f.stage-1)%3,nodes,subs,summary,duration};
  return {data,clips}
}
const formatTime=(sec,sep=',')=>{
  const ms=Math.round(sec*1000), h=Math.floor(ms/3600000), m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;
  return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':')+sep+String(ms%1000).padStart(3,'0')
};
function srt(film){
  return film.subs.map(([start,end,text],i)=>[i+1,formatTime(start)+' --> '+formatTime(end),text,''].join('\n')).join('\n')
}
function dump(film,rough){
  const {data,clips}=makeFilm(film,rough);
  for(const dir of [draft,media,path.join(out,'films')])fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(file(film.id,'json'),JSON.stringify({data,clips,rough}));
  fs.writeFileSync(file(film.id,'js',path.join(out,'films')),'window.RouteLessons=window.RouteLessons||{};window.RouteLessons["'+film.id+'"]='+JSON.stringify(data)+';\n');
  if(!rough){
    const dir=path.join(bookRoot,'字幕');fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(file(film.id,'srt',dir),srt(data));
  }
  return data
}
// 使用已发布的时间线时，无需重跑语音识别与配音制作。
function released(id){
  assert(/^\d\d$/.test(id));
  const src=fs.readFileSync(file(id,'js',path.join(out,'films')),'utf8');
  const prefix='window.RouteLessons=window.RouteLessons||{};window.RouteLessons["'+id+'"]=';
  assert(src.startsWith(prefix),'无法识别的课程文件 '+id);
  const movie=JSON.parse(src.slice(prefix.length).replace(/;\s*$/,''));
  assert.equal(movie.id,id);
  assert.equal(srt(movie),fs.readFileSync(file(id,'srt',path.join(bookRoot,'字幕')),'utf8').replace(/\r\n/g,'\n'),'字幕与第 '+id+' 集时间线不符');
  return movie
}
function stamp(id){
  return exists(file(id,'json'))&&!process.env.ROUTE_RELEASE ? read(file(id,'json')).data : released(id)
}
function selected(ids){
  const chosen=ids.length?ids.map(id=>films.find(f=>f.id===id.padStart(2,'0'))):films;
  assert(chosen.every(Boolean), '未知集号 '+ids);return chosen
}
if(require.main===module){
  const rough=process.argv.includes('--draft');
  let secs=0;
  for(const f of selected(process.argv.slice(2).filter(x=>!x.startsWith('--')))){
    const film=dump(f,rough);
    secs+=film.duration
  }
  console.log(rough?'试映时间线':'制作时间线',round(secs/60),'分钟')
}
module.exports={out,local,draft,root,media,stages,bookRoot,packageRoot,films,byCode,file,selected,stamp,released,formatTime,srt,makeFilm,dump,scripts,timecodes,subdivide,exists,read};
