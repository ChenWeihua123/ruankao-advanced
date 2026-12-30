'use strict';
// 页内问题及讲解沿用已有项目课讲义，另写场景、因果、全景和取景顺序。场景编号按课序。
// + 合并分支，? 分叉，= 对照，> 顺序，@ 循环。每步首字选择动画，下一词为全景标签。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {actions,links,out,local}=require('./story.cjs');
const source=path.join(__dirname,'pages.txt'),target=path.join(out,'page-stories.js');
const fps=24;
const sec=x=>x/fps;
const visible=s=>[...s].reduce((z,c)=>z+(c===' '?.26:/[a-z0-9A-Z:/.*%-]/.test(c)?.59:1),0);
const tag={队:'queue',台:'desk',书:'book',车:'truck',钟:'clock',图:'map',馆:'build',屏:'screen',扫:'scan',库:'server',云:'cloud',网:'net',链:'link',锁:'lock',盾:'shield',分:'split',合:'merge',岔:'branch',排:'sort',单:'list',文:'file',章:'stamp',签:'sign',档:'archive',版:'version',退:'undo',门:'gate',靶:'target',旗:'flag',组:'team',谈:'talk',信:'mail',票:'vote',教:'train',历:'calendar',路:'path',横:'bar',算:'calc',钱:'coins',秤:'scale',表:'chart',仪:'gauge',查:'inspect',验:'test',修:'fix',环:'loop',警:'alert',险:'risk',约:'contract',箱:'box',法:'law',灯:'idea',轮:'gear',人:'people',找:'search',钥:'key'},rel={'>':'flow','=':'compare','+':'join','?':'fork','@':'cycle'};
assert.deepEqual(new Set(Object.values(tag)),actions);assert.deepEqual(new Set(Object.values(rel)),links);
function records(){
  const all=[];
  for(const name of fs.readdirSync(path.join(out,'notes')).sort()){
    if(!/^\d\d\.js$/.test(name))continue;
    const id=name.slice(0,-3);
    const notes=JSON.parse(fs.readFileSync(path.join(out,'notes',name),'utf8').split('window.RouteNotes["'+id+'"]=').at(-1).trim().slice(0,-1));
    for(const u of notes){
      if(!u.chapter||u.chapter>24)continue;
      for(const [page,title,q,a,w]of u.refs){
        const key=all.length+1;
        all.push({key,id,code:u.code,chapter:u.chapter,origin:u.at,topic:u.caption,page,title,q,a,w})
      }
    }
  }
  assert.equal(all.length,788);
  assert.equal(new Set(all.map(p=>p.chapter)).size,24);
  assert.equal(new Set(all.map(p=>p.code)).size,426);
  assert.equal(new Set(all.map(p=>p.page)).size,730);
  assert.equal(new Set(all.map(p=>p.id)).size,74);
  assert.equal(new Set(all.map(p=>p.page+'/'+p.code)).size,788);
  return all
}
// 先按句号分镜，分号或逗号用于复句。一条字幕不会把小数、标准编号拆成两行。
function split(s,at=''){
  if(at){
    const pos=s.indexOf(at);
    assert(pos>0,s+' 未找到分镜 '+at);
    return [s.slice(0,pos),s.slice(pos)]
  }
  let cost=Infinity,best;
  for(let i=1;i<s.length;i++){
    const a=s.slice(0,i).trim(),b=s.slice(i).trim();
    if(!b||!a||/[“《（「〈【{(＋×=＝]/.test(a.at(-1))||/^[”）》！？】、，％%。.,:：；;’]/.test(b))continue;
    if(/[a-zA-Z\d./]/.test(a.at(-1))&&/^[a-zA-Z\d./]/.test(b)&&s[i]!==' '&&s[i-1]!==' ')continue;
    const penalty=/[。！？]/.test(a.at(-1))?0:/[；;]/.test(a.at(-1))?17:/[，：,]/.test(a.at(-1))?27:/[、]/.test(a.at(-1))?42:96;
    const k=penalty+Math.abs(a.length-b.length)*.65+(Math.min(a.length,b.length)<8?16:0);
    if(k<cost){cost=k;best=[a,b]}
  }
  assert(best,'无法断行 '+s);return best
}
// 优先在句读处换字幕。只有这些没有标点的长句允许按词组边界补断点。
// 小数、标准号、标点和公式必须留在同一条。不因中英文空格丢掉信息。
const phrases=[
  '要把技术上可行的方案','放在同一经济口径下评价','把门诊高峰平均排队时间','由 18 分钟降到',
  '与有空余能力才拉取任务','可以采用不同的进度跟踪精度','和工作膨胀到占满','和“按多种可能时长',
  '和因投入本项目放弃','都受工作包或活动','和“本季度一次验收','及作为执行补充的',
  '并及时用于调度','从现场进入区域计算中心','和“迅速恢复所有功能','和信息安全系统工程',
  '与 IaaS 功能架构','与不可逆的工程改造','写成项目集经理的定义','与首次在封面印制','就代表数据要素实现','当作合作伙伴','与开发方法判断排程方式','承担管理和领导职责的部分',
  '和整体项目风险的来源','与项目固有的变化性','都可能成为采购管理对象','先向几家候选方','交给有资质的单位',
  '识别受控项与适用版本','数据管理能力成熟度评估模型','调整热点数据和访问负荷','协调本地代理与远端存根',
  '都要参与安全方案','还可能引起事业环境因素更新','由客户或发起人正式签字','还可比较实际与计划收益',
  '和实际人事安排分别由','都允许二十、三十件并列','“未来要成为什么”','“平时怎样做事”'
];
function cues(s){
  if(visible(s)<=27.2)return [s];
  const ends=[]; // 先计算候选位置，再从全部可行的切分中挑选一组
  for(let i=1;i<=s.length;i++){
    const c=s[i-1];
    if(i===s.length)ends.push([i,0]);
    else if(/[。！？]/.test(c))ends.push([i,0]);
    else if(/[；：，,]/.test(c))ends.push([i,8]);
    else if(c==='、')ends.push([i,24]);
    else if(c==='”'&&s[i]==='“'||phrases.some(t=>s.startsWith(t,i)))ends.push([i,17])
  }
  const best=new Map([[0,{score:0,parts:[]}]]);
  for(const [stop,penalty]of ends){
    let candidate;
    for(const [start,v]of best){
      const piece=s.slice(start,stop).trim(),width=visible(piece);
      if(width>27.2||width<1)continue;
      const score=v.score+penalty+37+Math.pow((width-19)/4,2)+Math.pow(Math.max(0,10-width),2)*2;
      if(!candidate||score<candidate.score)candidate={score,parts:v.parts.concat(piece)}
    }
    if(candidate)best.set(stop,candidate)
  }
  assert(best.has(s.length),'缺少长句可用断点 '+s);
  return best.get(s.length).parts
}
// 课堂题干及公式仍用讲义原字形。跨平台绘制时把缺少的上下标替换为常规写法。
const screen=s=>s.replace(/([xBCD])([₁₂₃₄])/g,(_,c,v)=>c+('₀₁₂₃₄'.indexOf(v))).replace(/ⁿ/g,'^n');
// 每行是题号和三个镜头。空字段沿用小约在主课中的原动作，取景或演算道具只在讲解时出现。
const propFile=path.join(__dirname,'page-art.txt');
function props(){
  const byKey=new Map();
  for(const line of fs.readFileSync(propFile,'utf8').trim().split(/\r?\n/)){
    if(!line||line.startsWith('#'))continue;
    const [id,...cols]=line.split('|'),key=+id;
    assert(/^\d+$/.test(id)&&key>=1&&key<=788&&!byKey.has(key)&&cols.length<=3&&cols.at(-1),line);
    const items=cols.map(v=>{
      if(!v)return null;
      const cut=v.indexOf(':'),style=v.slice(0,cut),args=v.slice(cut+1).split(',');assert(cut>0,line);
      assert(/^[a-z]+$/.test(style)&&args.length&&args.every(x=>x.trim()===x&&x&&x===screen(x)),line);
      return [style,...args]
    });
    byKey.set(key,items)
  }
  return byKey
}
function scene(record,line,drawings=[]){
  const {key,id,code,chapter,origin,topic,page,title,q,a,w}=record;
  const [nt,p1,p2,p3,takeaway,after]=line.split('|');
  assert.equal(line.split('|').length,after?6:5,line);
  assert.equal(+nt.slice(0,-1),key,'请按学习顺序填写 '+key);
  const relation=rel[nt.at(-1)];assert(relation&&takeaway&&visible(takeaway)<=27.6,line);
  const pieces=[a,...split(w,after)];
  const subs=[];let frame=0;
  function read(s,first){
    s=screen(s);const parts=cues(s);assert.equal(parts.join('').replace(/\s/g,''),s.replace(/\s/g,''));
    for(const [i,t]of parts.entries()){
      const math=/[=÷×−+/]|[a-zA-Z]{4}|\d.*\d/.test(t);
      const hold=(i===0?1.32:.6)+visible(t)/(math?3.85:4.33);
      const frames=Math.ceil(fps*Math.max(i?2.45:4.5,hold));
      subs.push([sec(frame+(i?1:first?0:5)),sec(frame+frames-(i===parts.length-1?5:1)),t]);
      frame+=frames
    }
  }
  read(q,true);
  const intro=sec(frame);
  const steps=[p1,p2,p3].map((src,i)=>{
    const [word,...line]=src.split(' '),action=tag[word[0]],label=word.slice(1),cause=line.join(' ');
    assert(action&&label&&visible(label)<=7.1&&cause&&visible(cause)<=24.5,key+' '+src);
    const at=sec(frame);read(pieces[i],false);
    return {at,action,label,title:label,cause,...(drawings[i]?{drawing:drawings[i]}:{})}
  });
  const recap=sec(frame);frame+=Math.ceil(fps*Math.max(5.2,1.25+visible(takeaway)/4.25));
  const duration=sec(frame),station=1+(key-1)%5;
  const node={code:code+'.page'+page,station,relation,title,takeaway,at:intro,steps,panels:[],recap,outro:duration};
  const film={id,title,question:'教材第 '+page+' 页 · 先想一想',stage:chapter,palette:(chapter-1)%4,duration,summary:{at:duration},nodes:[node],subs};
  const text=[q,...pieces];
  return {key,code,chapter,origin,topic,page,frames:frame,film,...(text.some(s=>s!==screen(s))?{text}:{})}
}
function compile(check=false,partial=false){
  const input=records(),lines=fs.readFileSync(source,'utf8').trim().split(/\r?\n/).filter(s=>s&&!s.startsWith('#'));
  const art=props(),rows=lines.map((l,i)=>scene(input[i],l,art.get(i+1)));
  if(!partial){
    assert.equal(rows.length,788);
    const code='window.RoutePages='+JSON.stringify(rows)+';\n';
    if(check)assert(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')===code,'请重新生成 page-stories.js');
    else fs.writeFileSync(target,code)
  }
  return rows
}
function summary(rows){
  const frames=rows.reduce((n,r)=>n+r.frames,0);
  const withProps=rows.map(r=>r.film.nodes[0].steps.filter(s=>s.drawing).length);
  return {questions:rows.length,actions:rows.length*3,visuals:withProps.filter(n=>n>0).length,props:withProps.reduce((a,b)=>a+b,0),frames,seconds:frames/fps,cues:rows.reduce((n,r)=>n+r.film.subs.length,0)}
}
module.exports={records,scene,props,compile,summary,cues,split,visible,screen,fps,source,target,tag};
if(require.main===module){
  const data=records(),opts=process.argv.slice(2);
  if(opts[0]==='outline'){
    const first=Number(opts[1]||1),last=Number(opts[2]||data.length);
    for(const r of data.slice(first-1,last)){
      console.log([r.key,r.code,r.page,r.title,r.q,r.a,...split(r.w)].join('|'))
    }
  }else console.log(summary(compile(opts.includes('--check'),opts.includes('--partial'))))
}
