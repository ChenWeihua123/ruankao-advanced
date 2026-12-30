'use strict';
/* 从已经发布的逐集材料核对全书精学。纸面课表以首次学习为例，不写入个人进度。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),web=path.join(root,'web/route');
const names=['index-data','concepts','cases','page-stories','closeups-data','page-recall','explanations',
  'checkpoint-stories','handoff','practice','transfer','notebook','lab-scenes','mastery','overview-data','fieldwork-data'];
function classroom(){
  const data=vm.createContext({});
  data.window=data;
  for(const name of names){
    const filename=path.join(web,name+'.js');
    vm.runInContext(fs.readFileSync(filename,'utf8'),data,{filename})
  }
  return data
}
const read=(type,id)=>{
  const text=fs.readFileSync(path.join(web,type,id+'.js'),'utf8').trim();
  return JSON.parse(text.slice(text.indexOf('"]=')+3).replace(/;$/,''))
};
const count=(list,fn)=>list.reduce((n,v)=>n+fn(v),0);
const pad=n=>String(n).padStart(2,'0');
const equal=(a,b)=>assert.deepEqual(Array.from(a),Array.from(b));
// 同一小节可分成几段。按实际播放次序还原随课讲义的每个动作。
function inspect(data,full){
  const {RouteIndex:{toc,units,byPage,films},RoutePages:pages,RouteCloseups:zoom,RouteChecks:solutions,
    RouteRecall:recall,RouteExplanations:details,RoutePractice:work,RouteTours:tours,RouteFieldCourse:field}=data;
  const {rows,chapters,byURL,parts}=full;
  assert.equal(rows.length,2639);
  assert.equal(chapters.length,24);
  assert.equal(parts.length,10);
  assert.equal(byURL.size,rows.length);
  const at=key=>{assert(byURL.has(key),key);return byURL.get(key).no};
  const notes=new Map(),refs=new Set(),focused=new Set();
  const plan=films.slice(0,75);
  equal(plan.map(f=>f.id),tours.flatMap(r=>r.lessons.map(q=>q.id)));
  equal(field.rows.map(v=>v.chapter).sort((a,b)=>a-b),toc.slice(0,24).map(c=>c.n));
  for(const f of plan){
    const film=read('films',f.id),book=read('notes',f.id);
    equal(book.map(r=>r.code),f.codes);equal(film.nodes.map(r=>r.code),f.codes);
    assert.equal(f.title,film.title);
    assert(at('film/'+f.id)<at('test/'+f.id));
    assert(at('test/'+f.id)<at('change/'+f.id));
    assert(at('change/'+f.id)<at('lab/'+f.id));
    for(const [j,u]of book.entries()){
      const original=film.nodes[j];
      assert.equal(original.at,u.at);
      assert.equal(original.title,u.name);
      assert.equal(u.at,units[u.code].at);
      assert.equal(u.film,f.id);
      if(!u.chapter)continue;
      assert(!notes.has(u.code));notes.set(u.code,u);
      assert(original.steps.length>=2&&original.steps.every(s=>s.action&&s.cause&&s.title));
      assert(film.subs.some(([a,b])=>b>original.at&&a<original.outro),u.code);
      assert.equal(u.test.key,u.code);
      assert(u.test.why&&u.test.options[u.test.answer]);
      assert.equal(units[u.code].quiz[0],u.test.answer);
      assert(at('film/'+f.id)<at('check/'+u.code));
    }
  }
  const ids=toc.slice(0,24).flatMap(c=>c.units);
  assert.equal(ids.length,426);assert.equal(notes.size,426);
  equal([...notes.keys()].sort(),ids.slice().sort());
  assert.equal(new Set(ids.map(k=>notes.get(k).section)).size,144);
  assert.equal(Object.keys(byPage).length,730);
  for(let i=1;i<=730;i++){
    const group=byPage[i];assert(group.length,i);
    for(const [k,title]of group){
      const id=i+'/'+k;assert(!refs.has(id),id);refs.add(id);
      const r=notes.get(k).refs.find(v=>v[0]===i);
      assert(r&&r[1]===title&&r[2]&&r[3]&&r[4],id)
    }
  }
  assert.equal(refs.size,788);
  for(const list of [pages.map(r=>r.page+'/'+r.code),zoom.map(r=>r.page+'/'+r.code),recall.map(r=>r[0])]){
    equal(list.slice().sort(),[...refs].sort())
  }
  assert.equal(zoom.length,788);
  for(const r of zoom){
    const s=pages[r.key-1];
    assert(r.ask&&r.answer&&r.film.nodes[0].steps.length>=3);
    assert.equal(s.page,r.page);assert.equal(s.code,r.code);assert.equal(s.origin,r.origin);
    assert.equal(s.origin,notes.get(r.code).at);assert.equal(s.film.id,notes.get(r.code).film);
    assert(s.film.nodes[0].steps.length>=3)
  }
  const reviews=new Map();
  let paragraphs=0,problems=0,groups=0;
  for(const {ch,last,items}of chapters){
    const ids=ch.units,units=ids.map(k=>notes.get(k));
    const due=units.map(u=>u.film).sort().at(-1);
    assert.equal(last,due);
    const test=units.filter(u=>u.kind==='exercise');
    assert.equal(test.length,1);
    const section=test[0],scheduled=solutions.filter(s=>s.chapter===ch.n);
    assert.equal(scheduled.length,section.bookTasks.length);
    assert(scheduled.length>0);
    const first=at('solve/'+ch.n+'/1'),final=at('solve/'+ch.n+'/'+scheduled.length);
    const key=at('check/'+section.code);
    assert(key<first&&at('lab/'+due)<key,ch.n);
    for(const [i,s]of scheduled.entries()){
      const [ref,answer]=section.bookTasks[i];
      assert.equal(s.ref,ref);assert.equal(s.code,section.code);
      assert.equal(s.answer,answer.replace('Sᵦ＝Fₐ−5','后项开始＝前项完成−5'));
      assert.equal(s.part,i+1);
      assert.equal(s.origin,section.at);
      assert.equal(s.film.id,section.film);
      const row=rows[first+i];
      assert.equal(row.key,'solve/'+ch.n+'/'+s.part);
      assert.equal(row.group.f.id,due);
      assert.equal(row.chapter,ch.n);problems++
    }
    for(const u of units){
      const k=u.code,start=at('film/'+u.film),end=at('check/'+k);
      assert(start<key&&u.chapter===ch.n);
      assert(u.refs.length,k);
      const sequence=u.refs.map(([p])=>'study/'+p+'/'+k);
      let prev=start;
      for(const dest of sequence){
        const n=at(dest);
        assert(n>prev&&n<end&&items.includes(rows[n]),dest);
        assert.equal(rows[n].group.f.id,u.kind==='exercise'?due:u.film);
        prev=n
      }
      if(u.kind==='exercise')continue;
      assert.equal(u.kind,'book');
      assert(end<key&&end<at('change/'+u.film),k);
      const pieces=details.filter(d=>d.code===k);
      assert(pieces.length>0,k);
      let cursor=0;
      for(const [i,r]of pieces.entries()){
        const n=at('explain/'+r.key),scene=r.film.nodes[0];
        assert(n>prev&&n<end&&items.includes(rows[n]),r.key);prev=n;
        assert.equal(r.part,i+1);assert.equal(r.offset,cursor);assert.equal(r.count,pieces.length);
        assert.equal(r.origin,u.at);assert.equal(r.film.id,u.film);
        assert.equal(r.topic,u.caption);assert.equal(r.page,u.page);
        assert.equal(rows[n].group.f.id,u.film);
        assert.equal(rows[n].seconds,r.film.duration);
        assert.equal(rows[n].seconds*24,r.frames);
        cursor+=scene.steps.length;
        assert(scene.steps.every(s=>s.action&&s.cause&&s.label));
        assert(!focused.has(n));focused.add(n)
      }
      assert.equal(cursor,u.detail.length,k);
      groups++;paragraphs+=cursor
    }
    const stage=films[+due-1].stage;
    const next=+due<75?at('film/'+pad(+due+1)):rows.length;
    assert(final<next&&final<at('practice/'+stage));
    reviews.set(ch.n,{ch,due,first,final,count:scheduled.length,stage})
  }
  assert.equal(paragraphs,1700);assert.equal(groups,402);
  assert.equal(focused.size,487);assert.equal(problems,238);
  // 章末的追问随习题延后。比较每条片段的实际起点和所属组，不能直接用素材编号当播放次序。
  equal(data.RouteCases.map(r=>r.key).sort(),rows.filter(r=>r.type==='case').map(r=>r.key.slice(5)).sort());
  for(const r of data.RouteCases){
    const dest='case/'+r.key,item=byURL.get(dest),u=notes.get(r.code);
    assert.equal(r.film.id,u.film);assert.equal(r.origin,u.at);
    assert(at('film/'+u.film)<item.no&&item.no<at('check/'+u.code),dest);
    assert.equal(item.group.f.id,u.kind==='exercise'?reviews.get(u.chapter).due:u.film)
  }
  for(const p of parts){
    const i=p.stage.id,task=work[i-1];
    assert.equal(task.sheet,tours[i-1].sheet);
    assert.equal(p.rows.at(-1).key,'practice/'+i);
    assert(p.rows.every(r=>r.group.f.stage===i));
    assert.equal(p.rows[0].type,'film');
    assert(task.rubric.length===3);
    for(const q of task.checks)assert(at('film/'+notes.get(q[4]).film)<at('practice/'+i));
  }
  return reviews
}
const base='https://zhixu-pm-route.lattercroft2.chatgpt.site/#';
const cell=s=>String(s).replaceAll('|','｜').replaceAll('[','［').replaceAll(']','］').replace(/\s+/g,' ').trim();
const link=(url,title)=>'['+cell(title)+']('+base+url+')';
const slot=(item,label)=>link('focus/'+item.key,label);
function checkSchedule(data,full,minutes){
  const {rows}=full,M=data.RouteMastery;
  const slots=M.forecast(rows,{},minutes);
  const flat=slots.flatMap(s=>s.steps);
  equal(flat.map(s=>s.key),rows.map(s=>s.key));
  let i=0;
  for(const s of slots){
    assert(s.steps.every(r=>r.group.part===s.part));
    assert(s.seconds<=minutes*60||s.steps.length===1);
    equal(s.steps,M.session(rows.slice(i),{},minutes));
    equal(s.steps,M.resolveSession(full,{minutes,keys:s.steps.map(r=>r.key)}));
    i+=s.steps.length
  }
  return slots
}
function duration(seconds){
  const minutes=Math.ceil(seconds/60);
  return ((minutes>=60?Math.floor(minutes/60)+' 小时 ':'')+(minutes%60?minutes%60+' 分钟':'')).trim()
}
function caption(r){
  if(r.type==='solve')return '第 '+r.chapter+' 章 · '+r.label;
  if(r.type==='practice')return r.group.name;
  if(r.type==='lab'||r.type==='detail'||r.type==='page'||r.type==='concept'||r.type==='case'||r.type==='relay')return r.label+' · '+r.title;
  if(r.type==='film')return '正课 · '+r.title;
  if(r.key.startsWith('check/'))return r.label+' · '+r.title;
  return r.label+' · '+r.group.f.title
}
function agenda(data,full,reviews){
  const {parts,rows}=full,times=[15,30,45,60];
  const schedule=times.map(t=>checkSchedule(data,full,t));
  const slots=schedule[1];
  const md=['# 小约的项目课 · 每次半小时','','先看'+link('welcome','2 分 39 秒导学')+'，再打开'+link('mastery','全书精学')+'，展开“这次有多少时间？”，选择 30 分钟，点“按计划开始”。课表中的起点和终点都能直接打开。想让播放器按时停下，请从课堂发起本次计划。','',
    '第一次先想一个问题。三家图书馆准时上线了预约服务，排队时间从 20 分钟降到 8 分钟，和原定的 5 分钟目标还有多远？向馆长报告时，试着把“已经交付什么”和“还要验证什么”分开说。','',
    '## 怎么给自己留时间','',
    '下表按从头开始、原速观看来估算。包含正课、配套讲解、答题、实作和每次最后 1 分钟的回想。先导片、阶段导览、细看、重看、订正、选修和额外复习另留时间。合计先加总秒数再按分钟向上取整，单次时长分别向上取整。','',
    '| 每次可用 | 预计次数 | 合计约需 | 每周学 5 次 | 每周学 3 次 |',
    '| ---: | ---: | ---: | ---: | ---: |'];
  for(const [i,t]of times.entries()){
    const segments=schedule[i],n=segments.length;
    md.push('| '+t+' 分钟 | '+n+' 次 | '+duration(count(segments,s=>s.seconds))+' | '+Math.ceil(n/5)+' 周 | '+Math.ceil(n/3)+' 周 |')
  }
  const long=schedule[0].filter(s=>s.seconds>900);
  equal(long.map(s=>s.steps[0].key).sort(),['film/63',...full.parts.map(p=>'practice/'+p.stage.id)].sort());
  md.push('','选 15 分钟时，10 次实作加上回想各需约 16 分钟，第 63 集加上回想约需 '+Math.ceil(Math.max(...long.map(s=>s.seconds))/60)+' 分钟，可以中途暂停。课堂会跳过已完成的内容。答错、补学或改变每次时长后，请以课堂里的“剩余课表”为准。','',
    '## 十个阶段与要交出的成果','',
    '第 1 次可以学到第 02 集的“本集一问”。遇到一个算例，先说出它给出的条件，再看解法。分不清哪些数字属于三馆试点时，查'+link('logbook/01','三馆项目档案')+'。每个阶段完成一份实作，对照参考思路自评。试着回答阶段末尾的追问，把你的选择和理由讲给馆长听。','',
    '| 阶段 | 正课 | 学习次数 | 这一步要解决的问题 | 交出什么 |',
    '| --- | --- | ---: | --- | --- |');
  assert.equal(slots[0].steps.at(-1).key,'test/02');
  for(const p of parts){
    const {stage:s,rows:r}=p,n=s.id,task=data.RoutePractice[n-1];
    md.push('| '+link('mastery/'+n,pad(n)+' '+s.name)+' | '+r[0].group.f.id+'–'+r.at(-1).group.f.id+
      ' 集 | '+slots.filter(a=>a.part===p).length+' | '+cell(task.title)+' | '+slot(r.at(-1),task.sheet)+' |')
  }
  md.push('','## 什么时候做章末题','',
    '一章里的知识可能分散在多个阶段。比如第 10 章先教你排工期，到第 55 集才教你核对进展。学完整章再按教材原题独立作答，点题号看讲解。下表按复习时点排列。','',
    '| 讲到哪一集 | 教材章 | 在第几次复习 | 第一题 |',
    '| --- | --- | --- | --- |');
  const place=new Map(slots.flatMap((s,i)=>s.steps.map(r=>[r.no,i+1])));
  for(const r of [...reviews.values()].sort((a,b)=>a.first-b.first)){
    const {ch,due,first,final,count:size}=r,a=place.get(first),b=place.get(final);
    md.push('| 第 '+due+' 集后 | '+link('chapter/'+ch.n,'第 '+ch.n+' 章 '+ch.name)+' | 第 '+a+(a===b?'':'–'+b)+' 次 | '+
      slot(rows[first],rows[first].label)+'（共 '+size+' 题） |')
  }
  let at=0;
  for(const p of parts){
    const s=p.stage,task=data.RoutePractice[s.id-1];
    md.push('','## '+pad(s.id)+'　'+s.name,'',link('tour/'+s.id,'阶段导览')+'　'+s.goal,'',
      '| 次序 | 集号 | 从这里开始 | 完成这一步后停下 | 预计 |','| ---: | --- | --- | --- | ---: |');
    for(const c of slots.filter(q=>q.part===p)){
      const a=c.steps[0],b=c.steps.at(-1),id=a.group.f.id+(a.group.f===b.group.f?'':'–'+b.group.f.id);
      md.push('| '+(++at)+' | '+id+' | '+slot(a,caption(a))+' | '+(a===b?'完成本次实作并自评':slot(b,caption(b)))+' | '+Math.ceil(c.seconds/60)+' 分钟 |');
      if(a===b)assert.equal(a.type,'practice',a.key)
    }
    md.push('','**馆长追问**　'+task.transfer+' '+link('practice/'+s.id,'写完再核对')+'。')
  }
  assert.equal(at,slots.length);
  md.push('','## 结业之后','',
    '拿一张白纸画出从读者排队到三馆复测的过程。在每个关键决定旁写明依据、负责人和下一步。用'+link('fieldwork','书车结业推演')+'换一个项目检查自己，答不稳时先看反馈，再回到原集。最后可选学'+link('film/76','第 76 集的职业判断与英语')+'。','');
  assert(md.every(v=>!v.includes('undefined')&&!v.includes('NaN')));
  return md.join('\n')
}
function paper(data,full,reviews){
  const schedules=[15,30,45,60].map(t=>checkSchedule(data,full,t));
  const slots=schedules[1];
  const label=item=>[caption(item),'focus/'+item.key];
  const r=slots.map(({steps,seconds,part},i)=>{
    const a=steps[0],b=steps.at(-1);
    return {n:i+1,first:label(a),last:a===b?null:label(b),minutes:Math.ceil(seconds/60),stage:part.stage.id,
      from:a.group.f.id,to:b.group.f.id,chapters:[...new Set(steps.filter(s=>s.type==='solve').map(s=>s.chapter))]}
  });
  const summary=schedules.map(s=>[s.length,Math.ceil(count(s,g=>g.seconds)/60)]);
  const units=Array.from(reviews.values()).sort((a,b)=>a.first-b.first).map(({ch,first,final,due,count})=>{
    const locate=no=>slots.findIndex(s=>s.steps.includes(full.rows[no]))+1;
    assert.equal(full.rows[first].key,'solve/'+ch.n+'/1');
    return {n:ch.n,title:ch.name,from:locate(first),to:locate(final),due,count}
  });
  return {slots:r,summary,units}
}
function main(){
  const data=classroom(),full=data.RouteMastery.plan(data);
  const reviews=inspect(data,full);
  const target=path.join(root,'docs/route-timetable.md'),md=agenda(data,full,reviews);
  if(process.argv.includes('--print')){
    assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),md,'请先更新学习课表');
    process.stdout.write(JSON.stringify(paper(data,full,reviews)));
    return
  }
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),md,'请更新学习课表');
  else fs.writeFileSync(target,md);
  console.log('全书课表通过。426 个讲解起点、1,700 段细讲、788 个页内问题、238 道章末题和四档时间安排均已按学习次序核对。')
}
if(require.main===module)main();
