'use strict';
// 每一个正文学习项用一段或数段动画讲解。每一步与一段随课讲义对应。
// 分镜单独手写，字幕保留该段的假设、算式和适用范围。课堂、内置动画与分章影片共用时间线。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {out}=require('./story.cjs');
const {tag,visible,screen}=require('./pages.cjs');
const fps=24,sec=f=>f/fps,rel={'>':'flow','=':'compare','+':'join','?':'fork','@':'cycle'};
const root=path.join(__dirname,'explain'),target=path.join(out,'explanations.js');
const number=i=>String(i).padStart(2,'0');
const textOnScreen=s=>screen(s).replaceAll('ₜ','t').replaceAll('ᵗ','^t').replaceAll('ᵢ','i').replaceAll('ⱼ','j').replaceAll('ⁿ','^n').replaceAll('²','^2');
function notes(){
  const all=new Map();
  for(const id of Array.from({length:74},(_,n)=>number(n+1))){
    const data=fs.readFileSync(path.join(out,'notes',id+'.js'),'utf8');
    for(const u of JSON.parse(data.split('window.RouteNotes["'+id+'"]=').at(-1).trim().slice(0,-1))){
      if(u.kind!=='book'||u.chapter>24)continue;
      assert.equal(id,u.film);assert(!all.has(u.code));all.set(u.code,u)
    }
  }
  assert.equal(all.size,402);
  assert.equal([...all.values()].reduce((a,u)=>a+u.detail.length,0),1700);
  return all
}
// 给整句选一组停顿，尽量不切断单位、专名、数值和括号。长枚举保留顿号。
const badFirst=/[。！？、：；）〕》】”’…％%，.,:;!?)\]+×÷＝~—]/;
const badLast=/[（〔《【“‘(＋×÷＝—]/;
const noSplit=/[a-zA-Z0-9./_]/;
const seps='必须|或者|表示|包括|可能|确定|分别|再按|可以|要求|明确|从而|之后|采用|以及|评估|根据|需要|组织|例如|进行|记录|是否|为了|对应|之间|通常|依据|过程|通过|提供|一般|达到|作为|容易|避免|因为|在于|考虑|保证|识别|使用|制定|处理|仍然|即使|所得|同时|如果|只能|注意|确保|若是|变更|形成|利用|验证|判断|如有|从中|影响|既可|应在|还需|应当|项目|导致|便于|有助于|不是|有时|大于|信息|系统|提前|理解|代表|基于|用于|其中|实际|那么|转化|不能|不应|技术|并且|合并|一样|针对|不一定|收集|描述|允许|建议|规定|逐步|称为|还要|使得|完成|开展|安排|选择|按照|说明|连续|核对|促进|共享|运行时|了解|其他|实际通知|卖方费用|直接|多次|软件工程|不包括';
const pause=new RegExp('^(?:'+seps+')');
function cues(v){
  const s=textOnScreen(v).replace(/\s+/g,' ').trim();
  if(visible(s)<=25.5)return [s];
  const widths=[0];for(const ch of s)widths.push(widths.at(-1)+visible(ch));
  assert(widths.length===s.length+1,'检查增补字符 '+s);
  // 小括号内的坐标、花括号内的最大最小值和并排数值尽量成组阅读。
  const tied=new Set();
  for(const m of s.matchAll(/[(（{\[][^）)\]}。]{1,25}[）)\]}]|\d+(?:、\d+){1,6}|[\w]+\/[A-Z]+ \d+(?:\.\d+)?(?:—\d+)?/g)){
    for(let i=1;i<m[0].length;i++)tied.add(i+m.index)
  }
  const cuts=new Map([[0,{cost:0,list:[]}]]);
  for(let i=1;i<=s.length;i++){
    const last=i===s.length,ch=s[i-1],next=s[i];
    if(!last&&(badLast.test(ch)||badFirst.test(next)||noSplit.test(ch)&&noSplit.test(next)))continue;
    let pen=last||/[。！？]/.test(ch)?0:/[；：，,]/.test(ch)?7:
      /[、；”）》)]/.test(ch)?21:pause.test(s.slice(i))?27:next===' '||ch===' '?34:
      /[与和将并由把按使从再对到或时在]/.test(next)?48:105;
    if(!last&&/^(?:核对|对象|人与人|三点)/.test(s.slice(i-1)))pen+=132;
    if(!last&&/[的与和将并由把按使从再对或在/＋÷×=＝−]/.test(ch))pen+=55;
    if(!last&&(/^\d$/.test(ch)&&/^[百千万亿元分天个小时年月次日周]/.test(next)||next==='的'))pen+=90;
    if(tied.has(i))pen+=167;
    if(next==='＋'&&!tied.has(i))pen=42;
    let best;
    for(let j=Math.max(0,i-54);j<i;j++){
      const prior=cuts.get(j);if(!prior)continue;
      const w=widths[i]-widths[j]-.26*((s[i-1]===' ')+(s[j]===' '));if(w>26.201||w<1.999)continue;
      const cost=prior.cost+pen+33+((w-18)/3.2)**2+Math.max(0,8-w)**2*6;
      if(!best||cost<best.cost)best={cost,list:prior.list.concat(s.slice(j,i).trim())}
    }
    if(best)cuts.set(i,best);
  }
  const result=cuts.get(s.length)?.list;
  assert(result,'字幕缺断点 '+s);
  assert.equal(result.join('').replace(/\s/g,''),s.replace(/\s/g,''));
  return result
}
const drawNames=new Set([
  'assign3','backup','bell','break','budget','burn','calendar','channels','cumulate',
  'diamond','discount','dummy','ev','float','funds','graph','ladder','lag',
  'life','limits','linear','many','math','pairs','path','quality','ranges',
  'recoverytime','riskgrid','route','sf','steps','switch','table','threshold','tiles',
  'transport','tree','usecase','wheel'
]);
function drawing(s,ref){
  const [kind,...args]=s.split(',');
  assert(drawNames.has(kind)&&args.every(a=>a&&a.trim()===a),ref+' 图示 '+s);
  if(kind==='pairs')assert(args.length%2===0&&args.length>=4&&args.length<=10&&args.every(t=>visible(t)<=8.45),ref+' 配对 '+s);
  if(kind==='steps')assert(args.length>=2&&args.length<=4&&args.every(t=>visible(t)<=(args.length===4?4.7:6)),ref+' 步骤 '+s);
  if(kind==='tiles')assert(args.length>=2&&args.length<=8&&args.every(t=>visible(t)<=7.4),ref+' 格 '+s);
  if(kind==='math')assert(args.length>=2&&args.length<=4&&args.every(t=>visible(t)<=20.8),ref+' 算式 '+s);
  return [kind,...args]
}
function offsetList(u,pos){
  return pos===0&&u.chapter>=8&&u.chapter<=17&&/^表 \d+-\d+　/.test(u.detail[0])
}
function unit(u,src,k){
  const rows=[],count=src.length;
  let cursor=0;
  for(const [idx,line]of src.entries()){
    const [head,...parts]=line.split('|'),[ident,alt,...conclusion]=head.split(' ');
    const relation=rel[ident.at(-1)],title=alt||u.name,takeaway=conclusion.join(' ')||u.summary;
    if(offsetList(u,cursor)){
      const kind=u.detail[0].split('　')[1].split('包括')[0];
      const goal={输入:'作为判断依据的资料要在动手前核准',输出:'产出物和更新过的资料要交给后续使用者',工具与技术:'先看要解决的问题，再选用合适的方法'};
      const first=parts.shift();
      assert(first[0]==='*'&&goal[kind],line);
      parts.unshift(({输入:'档',输出:'箱',工具与技术:'轮'})[kind]+kind+' '+(first.slice(1)||goal[kind]))
    }
    assert(ident.slice(0,-1)===u.code&&relation&&parts.length>=2&&parts.length<=5,line);
    assert(count===1||alt&&conclusion.length&&idx<7,'多段需有小标题与分段结论 '+line);
    assert(visible(title)<=16&&visible(takeaway)<=27.5,head);
    const subs=[],offset=cursor;
    let frame=0;
    const steps=parts.map((r,j)=>{
      const [focus,prop,...tail]=r.split(':'),[word,...body]=focus.split(' ');
      const label=word.slice(1),cause=body.join(' '),action=tag[word[0]],ref=u.code+' '+(cursor+1);
      assert(!tail.length&&action&&label&&cause&&visible(label)<=6.65&&visible(cause)<=26.4,ref+' 分镜 '+r);
      const text=u.detail[cursor++];assert(text,ref+' 多出的动作 '+r);
      const at=sec(frame),lines=cues(text);
      for(const [i,line]of lines.entries()){
        const hard=/[=＝÷×−^+/]|[a-zA-Z]{3}|\d.*\d/.test(line);
        const len=Math.ceil(fps*Math.max(i?2.75:4.2,(i?.67:1.1)+visible(line)/(hard?3.6:4.28)));
        subs.push([sec(frame+(i?1:j?5:0)),sec(frame+len-(i===lines.length-1?5:1)),line]);
        frame+=len
      }
      let art=prop&&drawing(prop,ref);
      if(offsetList(u,cursor-1)){
        const items=text.split('包括')[1].replace(/。$/,'').split('、');
        const plain=s=>s.replace(/\s/g,'');
        // 光标按字幕时刻逐项移动。条目过长时仍保持完整名称。
        const ends=lines.map((_,i)=>plain(lines.slice(0,i+1).join('')).length);
        const offsets=items.map(item=>{
          const begin=plain(text).indexOf(plain(item)),atLine=ends.findIndex(to=>to>begin);
          assert(begin>=0&&atLine>=0);
          const before=ends[atLine-1]||0;
          const [start,finish]=subs[subs.length-lines.length+atLine];
          return start+(finish-start)*Math.max(0,(begin-before)/(ends[atLine]-before))
        });
        offsets[0]=at;
        art=['itto',items,offsets]
      }
      return {at,action,label,title:label,cause,...(art?{drawing:art}:{})}
    });
    const recap=sec(frame);
    frame+=Math.ceil(fps*Math.max(5.8,1.1+visible(takeaway)/3.95));
    const duration=sec(frame),code=u.code+'.expand'+(idx+1);
    const node={at:0,code,station:1+(k+idx)%5,relation,title,takeaway,steps,panels:[],recap,outro:duration};
    const film={id:u.film,title,stage:u.chapter,palette:(u.chapter-1)%4,duration,summary:{at:duration},nodes:[node],subs};
    const key=u.code+(idx?'/'+(idx+1):'');
    rows.push({key,code:u.code,chapter:u.chapter,topic:u.caption,page:u.page,origin:u.at,part:idx+1,count,offset,frames:frame,film})
  }
  assert.equal(cursor,u.detail.length,u.code+' 讲义段数');
  return rows
}
function compile(check=false,partial=false){
  const source=notes(),map=new Map(),rows=[];
  for(const file of fs.readdirSync(root).filter(s=>/^\d\d\.txt$/.test(s)).sort()){
    for(const line of fs.readFileSync(path.join(root,file),'utf8').trim().split(/\r?\n/)){
      if(!line||line.startsWith('#'))continue;
      const match=line.match(/^(\d+(?:\.\d+)+)[>=+@?]/);
      assert(match&&number(+match[1].split('.')[0])===file.slice(0,2),line);
      const k=match[1];assert(source.has(k),line);
      if(!map.has(k))map.set(k,[]);
      map.get(k).push(line)
    }
  }
  const issues=[];
  for(const [code,u]of source){
    if(partial&&!map.has(code))continue;
    try{assert(map.has(code),'缺少 '+code);rows.push(...unit(u,map.get(code),rows.length))}
    catch(e){issues.push(e.message)}
  }
  if(issues.length)throw Error(issues.join('\n'));
  if(!partial){
    assert.equal(map.size,402);assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
    const content='window.RouteExplanations='+JSON.stringify(rows)+';\n';
    if(check)assert.equal(fs.readFileSync(target,'utf8'),content,'重建详解时间线');
    else fs.writeFileSync(target,content)
  }
  return rows
}
function stats(rows){
  const f=rows.map(r=>r.film),steps=f.flatMap(r=>r.nodes[0].steps);
  const frames=rows.reduce((n,r)=>n+r.frames,0);
  return {units:new Set(rows.map(r=>r.code)).size,films:f.length,steps:steps.length,drawings:steps.filter(s=>s.drawing).length,frames,seconds:sec(frames),captions:f.reduce((s,r)=>s+r.subs.length,0)}
}
module.exports={notes,compile,stats,unit,cues,textOnScreen,target};
if(require.main===module)console.log(stats(compile(process.argv.includes('--check'),process.argv.includes('--partial'))))
