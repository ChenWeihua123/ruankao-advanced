'use strict';
// 教材图表、49 个管理过程的三列清单、八个绩效域的结果证据。
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pm,source}=require('./source.cjs');
const chapters=Array.from({length:26},(_,n)=>require('../animation/final/ch'+String(n+1).padStart(2,'0')+'.json'));
const atlas=source('atlas','pmAtlasSource').films.flatMap(f=>f[3]);
const steps=chapters.flatMap(c=>c.steps);
const group=pm.units.filter(v=>Array.isArray(v.items));
const tests=source('clinic','pmClinicFilms').flatMap(f=>f.items);
const margin=source('margin','pmMarginData');
const figures=steps.filter(s=>s.k==='atlas');
const goalPairs=steps.filter(s=>s.k==='goal'&&s.m[2]===0);
const extraReading={'t2-2':3,'f3-11':1,'t3-10':1,'f4-1':0,'t4-2':1,'t5-4':4,'f15-9':1,'f16-2':0,'f20-1':1,'t24-4':0};
const asKey=id=>(id[0]==='t'?'表 ':'图 ')+id.slice(1);
const codeList=new Map(pm.units.map(v=>[v.code,v]));
const stepByCode=new Map();
for (const s of steps) {
  if(!stepByCode.has(s.c))stepByCode.set(s.c,[]);
  stepByCode.get(s.c).push(s)
}
function selectClip(code,kind,rank=0){
  const matches=stepByCode.get(code).filter(s=>s.k===kind);
  assert(matches[rank],code+'/'+kind+'#'+rank);return matches[rank]
}
function fromOld(clip){
  const file='ch'+clip.c.split('.')[0].padStart(2,'0');
  return {file,a:clip.a/1000,b:clip.b/1000,lines:clip.q.map(([a,b,text])=>[(a-clip.a)/1000,(b-clip.a)/1000,text])};
}
// 新的例题镜头仅取原始讲义中对应的短讲。图表已使用的音频不重复播放。
function actionFile(name) {
  const {actions}=require('./story.cjs');
  const out=new Map();
  for(const line of fs.readFileSync(path.join(__dirname,name),'utf8').trim().split(/\r?\n/)){
    const [code,list,heading]=line.split('|');
    const props=list.split(' ');
    assert(heading&&props.every(p=>actions.has(p))&&!out.has(code),line);
    out.set(code,{props,heading})
  }
  return out
}
const instruments=actionFile('focus.txt'),workshop=actionFile('workshop.txt');
const wordSpaces={Increasedby:'Increased by',Increasedto:'Increased to',Percentagepoints:'Percentage points',Notnecessarily:'Not necessarily'};
const wording={
  '6.4.1.1':'食堂菜单与过敏原',
  '6.4.1.2':'停电与临时换场地'
};
function expandCase(ref,existing){
  const code=ref.code,out=[],clips=stepByCode.get(code);
  for(const [j,step]of clips.filter(v=>v.k==='point').entries()){
    const key=code+'.'+(j+1);
    const selected=existing.some(v=>v.clips.some(w=>Math.abs(w.a-step.a/1000)<.0001));
    if(selected){assert(!instruments.has(key));continue}
    const {props,heading}=instruments.get(key)||{};
    assert.equal(heading,step.h,key);
    const items=step.m.map(w=>wordSpaces[w]||w);
    assert.equal(props.length,items.length,code);
    out.push({key:'p'+key,kind:'point',title:wording[key]||heading,why:code==='6.4.1'?(j?'原则 9—12 · 复杂性、风险与应变':'原则 1—4 · 人、协作与价值'):'另一个例子 · '+ref.caption,items,props,clips:[fromOld(step)]});
    if(key==='6.4.1.1'){
      out.push({key:'p6.4.1.0',kind:'point',title:'工期缩短能省掉测试吗',why:'原则 5—8 · 从全局看方法与质量',
        items:['系统思维','展现领导力','按情境裁剪','内建质量'],props:['link','team','gear','test'],clips:[fromOld(selectClip(code,'lens'))]})
    }
  }
  const examples=clips.filter(v=>v.k==='example');
  if(examples.length){
    const {props,heading}=workshop.get(code);
    assert.equal(heading,ref.caption,code);assert.equal(props.length,examples.length,code);
    for(const [j,step]of examples.entries()){
      out.push({key:'e'+code+'.'+(j+1),kind:'example',title:step.h,why:heading,rank:j+1,
        items:step.m.slice(0,2),props:[props[j]],clips:[fromOld(step)]})
    }
  }
  return out
}
function panelsFor(code){
  const ref=codeList.get(code),plans=[];
  if(!ref)return plans;
  if(ref.items){
    const key='it'+code;
    const old=stepByCode.get(code).find(s=>s.k==='term')||selectClip(code,'lens');
    plans.push({key,kind:'itto',title:ref.parent+' · '+ref.title,why:'表 '+ref.sourceTable+'　'+ref.title+'清单',items:ref.items,clips:[fromOld(old)]});
  }
  for(const [key,c,title,form,items,,,,,pg] of atlas.filter(a=>a[1]===code)){
    const old=figures.find(s=>s.m[4]===key)||selectClip(code,'point',extraReading[key]);
    plans.push({key,kind:'figure',title,form,why:asKey(key)+'　'+({流:'沿着箭头找先后',阶:'从基础到更高层次',比:'对照各项区别',环:'看反馈如何回到起点',支:'从同一主题看不同方面'})[form],items,clips:[fromOld(old)]})
  }
  for(const g of goalPairs.filter(s=>s.c===code)){
    const m=g.m;
    const pair=steps.find(s=>s.k==='goal'&&s.m[0]===m[0]&&s.m[2]===1);
    plans.push({key:m[0],kind:'goal',title:g.h,why:m[4],items:m[5].map(([label,unit,n])=>label+'='+n+unit).concat(m[6].map(r=>r.join('='))),rule:m[7],answer:m[10],working:m[11],prompt:m[12],clips:[fromOld(g),fromOld(pair)]})
  }
  return plans.concat(expandCase(ref,plans));
}
const allPanels=pm.units.flatMap(u=>panelsFor(u.code));
assert.equal(allPanels.length,1019);
assert.equal(new Set(allPanels.map(v=>v.key)).size,1019);
for(const k of ['figure','goal','itto','point','example']){
  for(const card of allPanels.filter(v=>v.kind===k)){
    assert(card.title&&card.why&&card.items.length>0);
    for (const {file,a,b,lines} of card.clips)assert(file&&b>a&&lines.length,card.key)
  }
}
module.exports={pm,atlas,margin,tests,asKey,chapters,steps,selectClip,fromOld,goalPairs,panelsFor,allPanels};
if(require.main===module){
  for (const kind of ['figure','itto','goal','point','example']){
    const cards=allPanels.filter(v=>v.kind===kind),txt=cards.flatMap(v=>v.items);
    const seconds=cards.flatMap(v=>v.clips).reduce((sum,c)=>sum+c.b-c.a,0);
    console.log(kind,cards.length,txt.length,Math.round(seconds)+'s',Math.max(...cards.map(v=>v.items.length)))
  }
}
