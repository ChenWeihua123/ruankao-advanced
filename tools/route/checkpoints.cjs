'use strict';
// 按教材第 4 版章末练习的出现顺序，对照已有讲义核对项。新片使用独立情境提问，不复制原题选项。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {actions,links,out}=require('./story.cjs');
const {fps,visible,screen,summary}=require('./pages.cjs');
const source=path.join(__dirname,'checkpoints.txt'),target=path.join(out,'checkpoint-stories.js');
const index=JSON.parse(fs.readFileSync(path.join(out,'index-data.js'),'utf8').trim().split('window.RouteIndex=')[1].slice(0,-1));
const sec=k=>k/fps,pad=n=>String(n).padStart(2,'0');
const tag={队:'queue',台:'desk',书:'book',车:'truck',钟:'clock',图:'map',馆:'build',屏:'screen',扫:'scan',库:'server',云:'cloud',网:'net',链:'link',锁:'lock',盾:'shield',分:'split',合:'merge',岔:'branch',排:'sort',单:'list',文:'file',章:'stamp',签:'sign',档:'archive',版:'version',退:'undo',门:'gate',靶:'target',旗:'flag',组:'team',谈:'talk',信:'mail',票:'vote',教:'train',历:'calendar',路:'path',横:'bar',算:'calc',钱:'coins',秤:'scale',表:'chart',仪:'gauge',查:'inspect',验:'test',修:'fix',环:'loop',警:'alert',险:'risk',约:'contract',箱:'box',法:'law',灯:'idea',轮:'gear',人:'people',找:'search',钥:'key'},rel={'>':'flow','=':'compare','+':'join','?':'fork','@':'cycle'};
assert.deepEqual(new Set(Object.values(tag)),actions);assert.deepEqual(new Set(Object.values(rel)),links);
// 各章每个印刷页上开始的最后一项。跨页题按题干起页，案例按小问起页，另保留整节页码区间。
const pageEnds=[[2,11],[5,9],[5,10],[4,10],[6,10],[8,13],[4],[2,8,11],[3,9],[2,10,13,15],[5,9],[2,10,12],[3,10,13],[10],[1,10],[3,10],[3,8],[5,9],[1,10],[4,7],[7,8],[5,10],[1,9],[3,11]];
function records(){
  const docs=[],articles=new Map(JSON.parse(fs.readFileSync(path.join(out,'read-index.js'),'utf8').trim().split('window.RouteReadIndex=')[1].slice(0,-1)));
  for(const {id,stage}of index.films){
    const notes=JSON.parse(fs.readFileSync(path.join(out,'notes',id+'.js'),'utf8').split('window.RouteNotes["'+id+'"]=').at(-1).trim().slice(0,-1));
    for(const r of notes.filter(v=>v.bookTasks)){
      assert.equal(r.film,id);docs.push({...r,stage})
    }
  }
  assert.equal(docs.length,24);
  const rows=[];
  for(const [ci,u]of docs.sort((a,b)=>a.chapter-b.chapter).entries()){
    const {chapter,code,film:id,from,to,caption:topic,at:origin,stage}=u;
    assert.equal(chapter,ci+1);
    const ends=pageEnds[ci];assert.equal(ends.length,to-from+1);assert.equal(ends.at(-1),u.bookTasks.length);
    for(const [i,[ref,raw]]of u.bookTasks.entries()){
      // 下标在部分中文系统字体中缺字，核对栏用完整的端点含义。
      const answer=raw.replace('Sᵦ＝Fₐ−5','后项开始＝前项完成−5');
      const part=i+1,key=rows.length+1,uid=pad(chapter)+'-'+pad(part);
      const page=from+ends.findIndex(e=>part<=e),[number,title]=ref.split(' · ');
      assert(number&&title&&answer&&page>=from&&page<=to,uid);
      assert(index.byPage[page]?.length&&index.units[code].from<=page&&index.units[code].to>=page,uid+' 教材位置不符');
      const article=articles.get(code).indexOf(ref);assert(article>=0,uid+' 缺少讲义定位');
      rows.push({key,uid,id,chapter,stage,part,page,from,to,ref,answer,number,title,topic,origin,code,article})
    }
  }
  assert.equal(rows.length,238);return rows
}
// 每张图明确区分数值与显示标签。整数题号或年份也可能是标签，不做全局数字转换。
const sizes={pairs:[4,6],tiles:[2,3,4,5,6],join:[3],steps:[3,4],plot:[5,7],sum:[5,7],ruler:[5],cashLab:[2],cloudLab:[2],
  mst:[1],regret:[1],leadcheck:[0],routecheck:[1],overlapcheck:[0],equations:[2,3,4]};
function drawings(src,id){
  assert(src,id+' 无图示');const a=[];
  for(const directive of src.split(';')){
    const [i,k,...args]=directive.split(' ');
    assert(/^[123]$/.test(i)&&!a[i-1]&&Object.hasOwn(sizes,k)&&sizes[k].includes(args.length),id+' '+directive);
    const vs=args.map((v,j)=>{
      assert(v.trim()&&v===screen(v));
      const number=['plot','sum'].includes(k)?j>=2&&!(j%2):k==='ruler'?j>=1&&j<=3:['cashLab','cloudLab','routecheck'].includes(k);
      if(number){assert(Number.isFinite(+v),id);return +v}
      assert(visible(v)<=({steps:4.1,equations:16.8,join:10}[k]??7.7),id+' 图例过长 '+v);
      return v
    });
    if(k==='sum')assert(vs.every(x=>typeof x!=='number'||x>=0));
    a[i-1]=[k,...vs]
  }
  return a
}
function scene(record,line){
  const {key,uid,id,chapter,stage,part,page,from,to,ref,answer,number,title,topic,origin,code,article}=record;
  const fields=line.split('|');assert.equal(fields.length,6,uid);
  const [head,p1,p2,p3,takeaway,pictures]=fields,q=head.slice(6),relation=rel[head[5]],art=drawings(pictures,uid);
  assert.equal(head.slice(0,5),uid);assert(relation&&q.endsWith('？')&&visible(q)<=27.2,uid+' '+q);
  assert(takeaway&&visible(takeaway)<=27.6&&takeaway===screen(takeaway),uid);
  const subs=[];let frame=0;
  const hold=(s,min=5.45)=>Math.ceil(fps*Math.max(min,1.50+visible(s)/(/[=÷×−+]|[a-zA-Z]{3}|\d.*\d/.test(s)?3.85:4.16)));
  function read(s,first,context=''){
    assert(s&&s===s.trim()&&!s.includes('~')&&s===screen(s)&&visible(s)<=27.2,uid+' '+s);
    const n=Math.max(hold(s,first?5.25:5.5),hold(context));
    subs.push([sec(frame+(first?0:5)),sec(frame+n-5),s]);frame+=n
  }
  read(q,true);
  const intro=sec(frame);
  const steps=[p1,p2,p3].map((src,i)=>{
    const [hint,caption]=src.split('~'),cut=hint.indexOf(' '),label=hint.slice(1,cut),action=tag[hint[0]],cause=hint.slice(cut+1);
    assert(action&&cut>=2&&visible(label)<=7.1&&cause&&visible(cause)<=24.5&&cause!==caption&&cause===screen(cause),uid+' '+hint);
    assert.equal(src.split('~').length,2,uid);
    const at=sec(frame);read(caption,false,cause);
    return {at,action,label,title:label,cause,...(art[i]?{drawing:art[i]}:{})}
  });
  assert.equal(new Set(steps.map(s=>s.title)).size,3,uid);
  const recap=sec(frame);frame+=hold(takeaway,5.8);
  const duration=sec(frame);
  const node={code:code+'.ex'+part,station:1+(key-1)%5,relation,title,takeaway,at:intro,steps,panels:[],recap,outro:duration};
  const question='第 '+chapter+' 章 · '+number+' · 第 '+page+' 页 · 第 '+id+' 集';
  assert(visible(question)<=26.5,uid);
  const film={id,title,question,stage,palette:(stage-1)%4,duration,summary:{at:duration},nodes:[node],subs};
  return {key,uid,chapter,part,page,from,to,ref,answer,code,topic,origin,article,frames:frame,film}
}
function compile(check=false){
  const input=records(),lines=fs.readFileSync(source,'utf8').trim().split(/\r?\n/).filter(s=>s&&!s.startsWith('#'));
  assert.equal(lines.length,input.length);
  const rows=lines.map((l,i)=>scene(input[i],l));
  assert.equal(new Set(rows.map(r=>r.film.subs[0][2])).size,rows.length);
  const content='window.RouteChecks='+JSON.stringify(rows)+';\n';
  if(check)assert(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')===content,'请重新生成 checkpoint-stories.js');
  else fs.writeFileSync(target,content);
  return rows
}
module.exports={records,scene,compile,summary,fps,source,target,index};
if(require.main===module)console.log(summary(compile(process.argv.includes('--check'))));
