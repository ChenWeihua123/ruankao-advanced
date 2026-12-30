'use strict';
/* 从发布的时间线生成导学材料。只解析 JSON，不运行课件内的脚本。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {root,bookRoot,out,local,file,films,stages,media,released,exists}=require('./film.cjs');
const {pm,margin,atlas,asKey}=require('./depth.cjs');
const base='https://zhixu-pm-route.lattercroft2.chatgpt.site/';
const pad=n=>String(n).padStart(2,'0'),clock=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60));
const hms=n=>{n=Math.round(n);return [Math.floor(n/3600)+' 小时',Math.floor(n/60)%60+' 分',n%60+' 秒'].join(' ')};
const md=v=>String(v).replace(/\|/g,'\\|').replace(/\s*\r?\n/g,' ');
const link=(anchor,s)=>'['+md(s).replace(/([\[\]])/g,'\\$1')+']('+base+'#'+anchor+')';
const play=(id,at,label)=>link('film/'+id+'/'+at,label||'第 '+id+' 集 '+clock(at));
const unit=(u,label)=>link('unit/'+u.code,label||'第 '+u.film+' 集 '+clock(u.at));
const sum=(items,fn)=>items.reduce((n,f)=>n+fn(f),0);
const digest=data=>createHash('sha256').update(data).digest('hex');
const read=(name,prefix)=>{
  const script=fs.readFileSync(path.join(out,name+'.js'),'utf8').trim();
  assert(script.startsWith(prefix)&&script.endsWith(';'),name);
  return JSON.parse(script.slice(prefix.length,-1))
};
const clean=s=>s.trimEnd().replace(/[ \t]+$/gm,'')+'\n';
function write(file,s){
  const v=clean(s);
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),v,'须更新 '+path.basename(file));
  else fs.writeFileSync(file,v)
}
// 独立从仓库的教材目录读取章、节和子节，核对项目路线。
// 摘要按第 4 版公开书目所附目录交叉校验。取编号、去空格的标题和印刷起始页。
function textbook(index){
  const raw=fs.readFileSync(path.join(root,'信息系统项目管理师','README.md'),'utf8').split('## 教材目录\n').at(-1);
  const ch=[...raw.matchAll(/\[第(\d+)章 ([^\]]+?)\]\(#.+?\) \| (\d+) \|/g)].map(m=>m.slice(1));
  const entries=[...raw.matchAll(/^\s*- (?:\*\*)?(\d+(?:\.\d+){1,2})\s+(.+?)(?:\*\*)?（第 (\d+) 页）/gm)].map(m=>m.slice(1));
  assert.equal(ch.length,24);
  assert.equal(entries.filter(([k])=>k.split('.').length===2).length,144);
  assert.equal(entries.filter(([k])=>k.split('.').length===3).length,398);
  const order=(a,b)=>a[0].localeCompare(b[0],'en',{numeric:true});
  const sorted=ch.concat(entries).sort(order);
  assert.equal(new Set(sorted.map(v=>v[0])).size,566);
  const record=sorted.map(([k,name,page])=>[k,name.replace(/\s+/g,''),page].join('\t')).join('\n');
  assert.equal(digest(record),'a759046a30c209338320935e57571e970826c311042de15d77a53d4c3dd6fba3','教材目录已变动，请先按本版出版资料复核名称、编号和书内起始页');
  const parents=new Set(entries.filter(([k])=>k.split('.').length===3).map(([k])=>k.split('.').slice(0,2).join('.')));
  const leaves=entries.filter(([k])=>!parents.has(k));
  assert.equal(leaves.length,426);
  assert.equal(leaves.filter(([,t])=>t==='本章练习').length,24);
  for(const [num,title,page]of ch){
    const section=index.toc[Number(num)-1];
    assert.equal(section.name,title);
    assert.deepEqual(section.units,leaves.filter(([code])=>code.startsWith(num+'.')).map(([k])=>k),title+' 的学习项不完整');
    assert(index.byPage[page].some(([k])=>section.units.includes(k)),title+' 开篇页未映射');
  }
  for(const [k,title,page]of leaves){
    const u=index.units[k];
    assert.equal(u.page,Number(page),k+' 起始页不符');
    assert(title==='本章练习'?u.kind==='exercise':u.caption.includes(title),k+' 名称不符');
    assert.equal(Number(u.chapter),Number(k.split('.')[0]));
    assert(index.films.some(f=>f.id===u.film&&f.codes.includes(k)&&u.at>=0&&u.at<f.duration),k+' 未定位到视频');
  }
  for(const [code,title,page]of entries.filter(([k])=>parents.has(k))){
    assert(leaves.some(([k])=>index.units[k].section===code),title+' 无学习项');
    assert(index.byPage[page].length,title+' 所在页无法查询');
  }
  return {chapters:ch.length,sections:144,subsections:398,units:leaves.length};
}
function data(){
  const index=read('index-data','window.RouteIndex=');
  const catalog=textbook(index);
  const seen=new Set(),panels=new Map(),all=[],notes={},shots=[];
  const audit={catalog,seconds:0,chapters:0,frames:0,subtitles:0,actions:0,practices:[],panels:{}};
  const source=new Map(pm.units.map(p=>[p.code,p]));
  assert.deepEqual(index.stages,stages);
  assert.equal(index.films.length,76);
  for(const f of index.films){
    const id=f.id,film=released(id);
    const book=read('notes/'+id,'window.RouteNotes=window.RouteNotes||{};window.RouteNotes["'+id+'"]=');
    const planned=films[Number(id)-1];
    for(const field of Object.keys(planned))assert.deepEqual(f[field],planned[field],id+'/'+field);
    assert.equal(f.duration,film.duration);
    assert.equal(film.title,f.title);
    assert.deepEqual(f.codes,book.map(n=>n.code));assert.deepEqual(f.codes,film.nodes.map(n=>n.code));
    assert(f.exam.options[f.exam.answer]&&f.exam.why&&f.codes.includes(f.exam.key));
    audit.seconds+=film.duration;audit.frames+=Math.ceil(film.duration*24);
    audit.chapters+=book.length+1;audit.subtitles+=film.subs.length;
    for(const [ix,n]of film.nodes.entries()){
      const v=book[ix],u=source.get(n.code),key=index.units[n.code];
      assert(!seen.has(n.code)&&v.name===n.title&&v.at===n.at&&key.at===v.at&&v.film===id);
      seen.add(n.code);notes[n.code]=v;
      assert.deepEqual(key.quiz,v.test?[v.test.answer,v.test.options.length]:undefined);
      audit.actions+=n.steps.length;
      if(n.practice)audit.practices.push([id,n.code,n.practice,n.at,n.recap-n.at]);
      if(u){
        for(const k of ['section','chapter','caption','kind','page','end','items','bookTasks','tasks','targets','detail'])assert.deepEqual(v[k],u[k]===undefined?undefined:JSON.parse(JSON.stringify(u[k])),n.code+'/'+k);
        assert(v.test.options[v.test.answer]&&v.test.why,n.code);
        assert.deepEqual(v.refs.map(r=>r.slice(0,2)),JSON.parse(JSON.stringify(margin.filter(r=>r[1]===n.code).map(([p,,h])=>[p,h]))));
        assert(n.panels.length,n.code);
      }
      assert.deepEqual(v.panels,n.panels.map(p=>[p.key,p.title,p.at,p.kind]));
      for(const p of n.panels){
        assert(p.at>=n.outro-.01&&p.end<=film.duration&&p.end>p.at&&!panels.has(p.key),p.key);
        panels.set(p.key,{...p,code:n.code,film:id});
        audit.panels[p.kind]=(audit.panels[p.kind]||0)+1;
      }
      assert(n.steps.length>=2&&n.steps.every(s=>s.title&&s.cause&&s.action),n.code);
      all.push(v);
    }
    shots.push({id,duration:f.duration,chapters:film.nodes.length+1,subs:film.subs.length})
  }
  assert.equal(source.size,429);assert.deepEqual([...source.keys()].sort(),[...seen].filter(c=>source.has(c)).sort());
  assert.equal(all.length,433);assert.equal(seen.size,Object.keys(index.units).length);
  assert.equal(all.filter(n=>n.kind==='book').length,402);
  assert.equal(all.filter(n=>n.kind==='exercise').length,24);
  assert.equal(all.filter(n=>n.kind==='extra').length,3);
  assert.equal(all.filter(n=>n.film==='76'&&n.kind==='extra').length,3);
  assert.equal(index.toc.length,26);
  assert.deepEqual(index.toc.flatMap(x=>x.units),[...source.keys()]);
  assert.equal(index.syllabus.length,271);assert(index.syllabus.every(q=>q[2].length&&q[2].every(k=>notes[k])));
  assert.equal(Object.keys(index.byPage).length,730);
  for(let p=1;p<=730;p++)assert(index.byPage[p]?.every(([k,h])=>notes[k].refs.some(([n,title])=>n===p&&title===h)),p);
  assert.equal(sum(all,n=>n.refs?.length||0),788);
  assert.equal(sum(all,n=>n.detail?.length||0),1714);
  assert.equal(sum(all,n=>n.bookTasks?.length||0),238);
  assert.equal(sum(all,n=>n.items?.length||0),667);
  assert.deepEqual(audit.panels,{point:350,example:144,figure:339,itto:147,goal:39});
  assert.deepEqual(audit.practices.map(p=>p[0]),['22','66']);
  for(const row of atlas)assert.equal(panels.get(row[0])?.code,row[1],row[0]);
  for(const n of all){
    if(n.process!=null)assert.equal(panels.get('it'+n.code)?.code,n.code);
    for(const g of n.goals||[])assert.equal(panels.get(g.id)?.code,n.code)
  }
  const tasks=require('../../web/route/practice.js');
  assert.equal(tasks.length,10);assert.equal(sum(tasks,t=>t.checks.length),29);
  for(const [ix,t]of tasks.entries()){
    assert(t.rubric.length===3&&t.brief&&t.model&&t.note&&t.transfer);
    for(const q of t.checks){
      const v=notes[q[4]];assert(v&&q[3]&&(!Array.isArray(q[2])||q[2][q[1]]),t.title);
      assert(index.films[+v.film-1].stage<=ix+1,t.title+' 提前引用 '+v.code);
    }
  }
  return {index,all,notes,panels,audit,shots,tasks}
}
function mediaCheck({index,shots}){
  const rows=['sha256\tbytes\tpath'];let size=0;
  for(const {id,duration}of [released("00"),...shots]){
    const p=file(id,'m4a',media),a=file(id,'audit.json');
    const bytes=fs.readFileSync(p);
    assert(bytes.subarray(4,8).toString()==='ftyp');
    if(exists(a)){
      const x=JSON.parse(fs.readFileSync(a));
      assert(x.size===bytes.length&&x.seconds===duration&&Math.abs(x.decoded-duration)<.05&&x.peak<=1.001&&x.rms>.03,'音轨检查 '+id);
    }else assert(fs.existsSync(path.join(root,'docs','route-voice.tsv')),'正式音轨还没有检查报告 '+id);
    size+=bytes.length;rows.push([digest(bytes),bytes.length,'voice/'+id+'.m4a'].join('\t'));
  }
  assert.equal(rows.length,index.films.length+2);
  write(path.join(root,'docs','route-voice.tsv'),rows.join('\n'));return size
}
function guide(course){
  const {index:d,tasks,all,audit,panels,notes}=course,core=d.films.filter(f=>f.stage<11);
  const chapterLink=n=>link('chapter/'+n,(n>24?'补充 '+(n-24):'第 '+n+' 章')+'　'+d.toc[n-1].name);
  const chapterFile='教材内容对照表.md',pagesFile='按页找课.md',syllabusFile='按大纲找课.md';
  const chapter=(id,name)=>id>24?'补充 '+(id-24)+'　'+name:'第 '+id+' 章　'+name;
  const writeDoc=(name,parts)=>write(path.join(bookRoot,name),parts.join('\n'));
  const page=u=>u.from!==undefined?u.from+(u.to===u.from?'':'–'+u.to):'大纲补充';
  const indexDir='## 换个入口复习\n\n[按教材目录](教材内容对照表.md) · [按正文页码](按页找课.md) · [按 2023 版考试大纲](按大纲找课.md) · [49 个过程与 39 项绩效目标](过程与绩效.md) · [逐图逐表回看](图表索引.md) · [术语辨析](术语辨析.md) · [概念辨析短片](概念辨析短片.md) · [再问一步](再问一步.md) · [章末解题](章末解题.md) · [换个条件](换个条件.md) · [三馆实作](三馆实作手册.md) · [下载学习手册 PDF](../../web/route/workbook.pdf)';
  const cards=require('./transfer.cjs').compile(true);
  const {terms,notes:readings}=require('./terms.cjs').generate(true);
  const ordered=Object.values(cards).sort((a,b)=>+a.film.id- +b.film.id);
  const running=sum(ordered,q=>q.film.duration);
  const changes=['# 换个条件','',
    '[逐集目录](README.md) · [术语辨析](术语辨析.md) · [阶段实作](三馆实作手册.md)','',
    '每集先看“本集一问”中的条件，再独立做第二题。试着指出是哪一个条件改变了决定。点击题号可回到课堂作答，答完即可暂停、逐步查看或重播字幕动画。','',
    '共 '+ordered.length+' 题，动画合计约 '+Math.round(running/60)+' 分钟。每题的情境和数字独立使用。纸面练习可先在下面选出答案，再到文末核对三步推理。'];
  const keys=['## 参考答案与三步推理'];
  for(const f of d.films){
    const q=cards[f.id],n=q.film.nodes[0],s=d.stages[f.stage-1];
    assert.equal(q.key,f.exam.key);
    if(f===d.films.find(v=>v.stage===s.id)){
      changes.push('','## '+(s.id===11?'选修':pad(s.id))+'　'+s.name);
      keys.push('','### '+s.name)
    }
    changes.push('','### '+link('change/'+f.id,f.id+'　'+f.title),'',
      '**本集条件**　'+f.exam.question,'','**换个条件**　'+q.question,'',
      ...q.options.map((v,i)=>'- [ ] '+String.fromCharCode(65+i)+'　'+v));
    keys.push('','**第 '+f.id+' 集　'+String.fromCharCode(65+q.answer)+'　'+q.options[q.answer]+'**','',''+n.takeaway+'。','',
      ...n.steps.map((s,i)=>(i+1)+'. '+s.title+'。'+s.cause+'。'+q.film.subs[i][2]),'',
      unit(notes[q.key],'回看第 '+f.id+' 集 '+clock(notes[q.key].at)+' 的讲解'))
  }
  writeDoc('换个条件.md',changes.concat([''],keys));
  const micro=require('./concepts.cjs').compile(true),microSecs=sum(micro,r=>r.film.duration);
  const byTerm=new Map(micro.flatMap(r=>r.refs.map(id=>[id,r])));
  assert.equal(byTerm.size,terms.length);
  const look=(id,label)=>link('concept/'+byTerm.get(id).key+'/'+id,label);
  const lex=['# 术语辨析','',
    '[逐集目录](README.md) · [按章页回看](教材内容对照表.md) · [按课程看辨析](概念辨析短片.md) · '+link('glossary','在课堂中筛选术语'),'',
    '按教材主题和镜头归组的 '+terms.length+' 条说明，含项目示例、公式适用条件和常见缩写。回看链接指向相关情境，延伸解释保留在随课讲义中。英文简称可用浏览器或阅读器的查找功能检索。','',
    '同名术语要看语境。RBS 可指资源或风险分解结构，FF 可指完成到完成或自由时差，PV 分为计划价值与现值，ROI 的分子还要看题目采用的收益口径。','',
    '标准、法规和组织内部约定请按题设或实际业务所适用的版本核对。'];
  assert.equal(readings.length,429);
  for(const n of [...Array.from({length:24},(_,i)=>i+1),0,25,26]){
    const rows=terms.filter(t=>(d.units[t.c].chapter||0)===n);
    rows.sort((a,b)=>a.c.localeCompare(b.c,'en',{numeric:true})||a.t-b.t);
    lex.push('','## '+(n?chapter(n,d.toc[n-1].name):'毕业推演'),'','| 术语 | 含义 | 放回情境 | 相关镜头 | 动画 |','| --- | --- | --- | --- | --- |');
    for(const t of rows){
      const u=notes[t.c];
      lex.push('| '+md(t.name)+' | '+md(t.title)+' | '+md(t.body)+' | '+play(u.film,t.t)+' | '+look(t.id,'看短片')+' |');
    }
  }
  writeDoc('术语辨析.md',lex);
  const brief=['# 概念辨析短片','',
    '[按顺序学项目课](README.md) · [按教材查术语](术语辨析.md) · '+link('concepts','在课堂里筛选短片'),'',
    '全套 '+micro.length+' 段无声字幕动画，共 '+hms(microSecs)+'。短片按正课的顺序排列，可以按需暂停、逐步回放。以下时间均从该段短片起点算起。','',
    '先读标题，试着举个例子。点标题从头看，点术语直接看这一步，再用一两句话向同伴解释最后的全景。独立的数字算例以各段给出的条件为准。'];
  for(const s of d.stages){
    brief.push('','## '+(s.id===11?'选修':pad(s.id))+'　'+s.name,'',link('concepts/'+s.id,'按本阶段筛选'));
    for(const r of micro.filter(v=>v.film.stage===s.id)){
      const f=r.film,lesson=d.films[Number(f.id)-1],n=f.nodes[0];
      brief.push('','### '+r.key+'　'+link('concept/'+r.key,n.title),'',
        play(f.id,0,'第 '+f.id+' 集 · '+lesson.title)+'　·　'+clock(f.duration),'');
      for(const [i,p]of n.steps.entries()){
        const end=n.steps[i+1]?.at??n.recap;
        const text=f.subs.filter(q=>q[0]>=p.at&&q[0]<end).map(q=>q[2]).join('');
        assert(text&&(!p.term||byTerm.get(p.term)===r));
        const tag=p.term?look(p.term,p.title):md(p.title);
        brief.push('- '+clock(p.at)+'　**'+tag+'**　'+md(p.cause)+'。'+md(text))
      }
      brief.push('','**全景回看**　'+md(n.takeaway))
    }
  }
  writeDoc('概念辨析短片.md',brief);
  const farther=require('./cases.cjs').compile(true),minutes=hms(sum(farther,r=>r.film.duration));
  assert.equal(farther.length,191);
  const workbook=['# 再问一步','',
    '[按顺序学项目课](README.md) · '+link('cases','在课堂里筛选追问'),'',
    '全书 24 章、144 节各有对应的情境推演，某些节在不同的课里再练一次。共 '+farther.length+' 段无声字幕动画，合计 '+minutes+'。数字、条件和角色以各例为准。教材习题会标出页码，案例说明和追问由课程另编。','',
    '先试着解答标题的问题，再看小约分步验证。点击标题可以从头看，点步骤可以直接跳转。下方时间从每段短片的开头算起。看完请先回答“自己试一试”，再展开参考答案。'];
  for(const s of d.stages.slice(0,10)){
    workbook.push('','## '+pad(s.id)+'　'+s.name,'',link('cases/'+s.id,'按本阶段筛选'));
    for(const r of farther.filter(v=>v.film.stage===s.id)){
      const f=r.film,n=f.nodes[0],anchor='case/'+r.key;
      workbook.push('','### '+r.key+'　'+link(anchor,n.title),'',
        '教程第 '+r.page+' 页　·　'+r.code+' '+md(r.topic)+'　·　'+play(f.id,r.origin)+'　·　短片 '+clock(f.duration),'');
      for(const [i,p]of n.steps.entries()){
        const end=n.steps[i+1]?.at??n.recap;
        const words=f.subs.filter(q=>q[0]>=p.at&&q[0]<end).map(q=>q[2]).join('');
        assert(words&&d.units[r.code].film===f.id&&r.origin===d.units[r.code].at);
        workbook.push('- '+clock(p.at)+'　**'+link(anchor+'/'+(i+1),p.title)+'**　'+md(p.cause)+'。'+md(words))
      }
      workbook.push('','**全景回看**　'+md(n.takeaway),'','**自己试一试**　'+md(r.ask),'','<details><summary>核对参考答案</summary>','',md(r.answer),'','</details>')
    }
  }
  writeDoc('再问一步.md',workbook);
  const exercises=require('./checkpoints.cjs').compile(true);
  const totalStudy=hms(sum(exercises,r=>r.film.duration));
  const solutions=['# 按题号看章末解题','',
    '[逐集目录](README.md) · [按教材查讲解](教材内容对照表.md) · '+link('exercises','打开章末解题筛选')+' · '+link('pages','查看正文页内推演'),'',
    '对照《信息系统项目管理师教程》第 4 版的 24 章练习。题号和印刷页按教材定位，片中用新情境设问。多空题和部分案例拆成几段，同一题号可能出现几次。合计 '+exercises.length+' 个讲解片段，'+totalStudy+'。','',
    '看正课时先按项目路线学习。做完书中一章练习，再看对应短片。尝试回答开头的问题，顺着三步动作检查推理，最后用一句话复述全景。选“核对教材”可查看原练习的选项或作答思路。','',
    '三处容易误读的地方','',
    '- '+link('solve/4/6','第 128 页 · 服务质量')+'。A 与 C 的文字相同，保留原题疑点。',
    '- '+link('solve/10/9','第 331 页 · 三点估算')+'。题解使用三角分布。改用贝塔权重，结果会不同。',
    '- '+link('solve/21/3','第 639 页 · 内部收益率')+'。教材给出的选项为 25.87%，按所给现金流复算约为 25.79%，片中分别代入核对。'];
  for(const c of d.toc.slice(0,24)){
    const group=exercises.filter(r=>r.chapter===c.n);
    assert(group.length&&group.every(r=>notes[r.code].bookTasks[r.part-1][0]===r.ref));
    solutions.push('','## '+chapter(c.n,c.name),'',link('exercises/'+c.n,'本章 '+group.length+' 段')+' · '+unit(notes[group[0].code],'回看正课第 '+group[0].film.id+' 集')+' · '+link('pages/chapter/'+c.n,'按本章页码复习'),'',
      '| 印刷页 | 教材题号与讲解 | 先想一想 | 时长 |','| ---: | --- | --- | ---: |');
    for(const r of group)solutions.push('| '+r.page+' | '+link('solve/'+r.chapter+'/'+r.part,r.ref)+' | '+md(r.film.subs[0][2])+' | '+clock(Math.ceil(r.film.duration))+' |')
  }
  writeDoc('章末解题.md',solutions);
  const tours=require('./overview.cjs').compile(true);
  const studies=require('./pages.cjs').compile(true);
  const detail=require('./explain.cjs').compile(true);
  const closeups=require('./closeups.cjs').compile(true);
  const byClose=new Map(closeups.map(r=>[r.page+'/'+r.code,r]));
  const byStudy=new Map(studies.map(r=>[r.page+'/'+r.code,r]));
  const main=['# 小约的项目课','',
    link('welcome','先看 2 分 39 秒导学')+' · '+link('film/01/0','从第 01 集开始')+' · '+link('route','查看整条路线')+' · '+link('learn','按顺序学')+' · '+link('mastery','全书精学')+' · '+link('review','复习清单')+' · '+link('practice','做阶段实作')+' · [本地课堂](../../web/route/index.html) · [原逐章讲义视频](../趣味讲义-从入门到精通/README.md)','',
    '三家公共图书馆共用一套预约服务，读者还是要排队。你有 12 周时间，让晚高峰平均等候从 20 分钟降到不超过 5 分钟。蓝色预约单“小约”每到一站，你来做一个决定。最后，拿出证据回答馆长，项目到底成功了吗？','',
    '## 怎样一集一集学','',
    '第一次来，先看'+link('welcome','先做一次决定')+'，试算并行工期和平均等候时间。点十个阶段中的任意一个，可以回看先导片中对应的场景，或进入该阶段第一集。[先导片字幕](字幕/00.srt)另列，不计入正课时长。','',
    '每个阶段先看一段'+link('tour/1','取书提醒的故事')+'。书还在路上，短信却让读者来取书。跟着小约查原因、改规则、做联测，最后判断新馆能不能照着做。十段无声字幕导览共 '+hms(sum(tours,r=>r.film.duration))+'，另设练习数据。主线每集有一个衔接问题。想好理由再点“核对思路”，点时间回到正课的关键镜头。导览供预习和回想，不计入必修进度。','',
    '想从断点继续时，打开'+link('learn','按顺序学')+'。它会找到主线最早未完成的一步，带你回到影片、题目或实作。只想续播上次没看完的影片，可用首页上的“继续第几集”。','',
    '要按一条路线把全书细节学完，点'+link('mastery','全书精学')+'。先看正课、答“本集一问”，再跟着小约看辨析、追问、逐页推演和分步精讲。答完随堂题，换个条件，再亲手改变条件试一试。每章涉及的正课都学过后才集中核对章末题。学完一阶段，写一份实作。已看、已答对和已完成的记录与主线共用。也可展开“按教材查缺”，从每章未看完的动画或尚未答对的随堂题接着学。“这次有多少时间？”可安排 15、30、45 或 60 分钟。先看预计学到哪儿，再点“按计划开始”。关掉页面后可以继续本次计划，最后一步留一分钟回想。若本次看过按页推演，先做其中一道回想题，优先复习标过“还想再练”的题。取消计划不会清空已学记录。','',
    '想连续看完一道题之前的讲解，在“全书精学”或短片下方勾选“连播到练习前”。小约按顺序带你看同组未学的概念辨析、再问一步、按页推演和分步精讲。每段片尾留 3 秒，点“先停在这里”可继续思考。遇到练习、实作或本次计划终点就停。已答对的题仍会分隔两组讲解。','',
    '答错时可以点“看错题补讲”。小约先标出你选的那一项，再带你回到题目里找证据、作判断。看完点“回原题再答”，提交新答案后才会更改学习记录。也可以从'+link('mine/wrong','错题复习')+'重看。补讲是按需播放的无声字幕动画。','',
    '想把推导看清楚，可以打开'+link('details','分步精讲')+'。402 个正文学习项的 1,700 段讲解按项目路线编成 '+detail.length+' 段无声动画，合计 '+hms(sum(detail,r=>r.film.duration))+'。从随课讲义可以直接定位到对应动作。例如，'+link('explain/21.2.2/2','沿闭回路调整运量')+'，或'+link('explain/21.2.3/at/3','看怎样用最少的线覆盖零')+'。','',
    '同一概念换个条件又会怎样？'+link('zoom','细看')+'用 '+closeups.length+' 段选看动画讲清容易混淆的细节，合计 '+hms(sum(closeups,r=>r.film.duration))+'。例如'+link('zoom/114','检查异常条数和比例')+'、'+link('zoom/352','选择完工估算的假设')+'、'+link('zoom/621','调整两条运书线路')+'。每段结束时先想一想，再展开参考思路。','',
    '碰到书上的具体问题，可查'+link('pages','按页推演')+'。第 4 版正文 1–730 页，共 '+studies.length+' 段三步动画，合计 '+hms(sum(studies,r=>r.film.duration))+'。这些无声短片与随课讲义中的页内问题一一对应，可按页、章、小节或集号选看。不计入主线进度。','',
    '每段还有一道'+link('pages/cards','合书回想')+'题。搜“IT 审计风险”，想一想同一笔错费先被内部复核漏过，又被审计抽查漏过，各对应什么风险？说出理由再展开“核对思路”。点“还想再练”，下次就能从'+link('pages/retry','再练清单')+'找到这一题。','',
    '做完一章练习，可按[教材题号](章末解题.md)看'+link('exercises','章末解题')+'。24 章共 '+exercises.length+' 个无声讲解片段，合计 '+totalStudy+'。先独立想一想，再看三步演示，最后展开核对栏。部分多空题和案例分段讲解。','',
    '建议在第 59 集之后做'+link('relay','一笔超时预约')+'。11 段无声动画带你走过 49 个过程。按情境先答题，再点选输入、工具与技术或输出回到正课。练习采用独立的小项目，不沿用主线的工期和预算。','',
    '1. 先看 01–05 集。用自己的话说明要改变谁的处境、谁能决定项目方向、何时判断做得好不好。',
    '2. 顺序学完 06–74 集。答完“本集一问”，再做下方的“换个条件”，用三步字幕动画核对新判断。回看不懂的镜头，展开“随课讲义”核对术语、图表、例子与练习。每个阶段再写一份实作。',
    '3. 到第 75 集，合上笔记，独立算偏差、判断变更、说明验收与移交的依据。第 76 集补充职业道德与专业英语，可单独选学。','',
    '看完第 75 集后可选做'+link('fieldwork','书车结业推演')+'。为河湾和石桥试开周末书车，最后决定能否再开一条线。每章一站，共 48 个判断。每站先提交两题，再看三步动画，最后换个条件检验理由。保留首次和最近一次提交，错题可回到对应正课。24 段无声动画共约 16 分钟，单独记录进度。','',
    '主线 75 集，'+hms(sum(core,f=>f.duration))+'。加上选修共 76 集，'+hms(audit.seconds)+'。时长按片头至片尾计算，答题、复习与实作另留时间。','',
    '讲解使用普通话合成语音。第 22 集开头的查验人数试算、第 66 集的岗位职责判断留出约半分钟，按画面和字幕独立作答，倒计时结束后接着看讲解。遇到读音有疑问的术语，可点字幕或随课讲义核对。','',
    '在先导片或正课里，点播放器的“看清这一步”（小屏显示“看图”），也可按 V。先暂停，放大图表看细节，点字幕对照画面。按上一步、下一步逐镜回看，点返回保留暂停进度。想接着听再点“从这步播放”或“从这句播放”。试算题可先自己算，再展开“核对演算和判断”。','',
    '读配套短片里的算式，也可以点“逐步看图”。例如看'+link('zoom/623','指派问题里的六个零')+'，先把矩阵放大到 4 倍，尝试每行每列各选一个零，再切到下一步对照。点“图中文字”还可以读出图上的标注。变式题与动手推演在你提交判断后才显示解法。','',
    '在互动课堂的播放器下方打开“边看边练”。它会在一节讲完时暂停，答对的题会自动跳过。答错可以点“看错题补讲”或“回看本节”，再试一次。赶时间就点“稍后再做，继续播放”。答案和随课讲义同步，跳过不会记分。','',
    '互动课堂另有 76 段变式题字幕动画，合计约 30 分钟。两道逐集问题与随堂题合计 581 道选择题，题后解析可回看相关镜头。用搜索框可查教材编号、正文段落、字幕和缩写。','',
    '想验证改动一个条件会怎样，点开'+link('lab','动手推演')+'。第 01–75 集各一道。比如在'+link('lab/23','两条关键路径')+'上先压缩甲支，再压缩共同准备。在'+link('lab/75','三馆验收')+'中切换全体平均和逐馆平均。每次先选答案，再看三步无声动画。换一组条件作答后，可以并排核对两次结论。最后一次判断单独保存，不会影响主线完成情况。','',
    '遇到容易混淆的概念，打开本集下方的“概念辨析”或点'+link('glossary','术语表')+'里的“看短片”。'+link('concepts',micro.length+' 段无声字幕短片')+'涵盖 '+terms.length+' 个术语，共 '+hms(microSecs)+'，可按需选看，不计入正课时长。','',
    '想独立解题时，点'+link('cases','再问一步')+'。全书 144 节对应 '+farther.length+' 段推演，共 '+minutes+'。每段都有一个追问和参考答案，便于检查自己换个条件后还能不能讲明白。','',
    '点“看配套短片”可以从本集第一段开始，按顺序看辨析和推演。勾选“连播本集短片”后，最后一段会停住，点“做本集两道题”就能检验理解。短片的看完标记独立保存，'+link('review','复习清单')+'里可以从本集还没看过的第一段继续。','',
    '## 10 个阶段和一集选修','',
    '| 阶段 | 集号 | 净时长 | 这一步要解决的问题 | 完成一份实作 |','| --- | --- | --- | --- | --- |'];
  for(const s of d.stages){
    const g=d.films.filter(f=>f.stage===s.id);
    main.push('| '+link('stage/'+s.id,(s.id===11?'选修':pad(s.id))+' '+s.name)+' | '+g[0].id+(g.length>1?'–'+g.at(-1).id:'')+' | '+Math.round(sum(g,f=>f.duration)/60)+' 分钟 | '+(s.id<11?link('tour/'+s.id,s.prompt):s.prompt)+' | '+(s.id<11?link('practice/'+s.id,tasks[s.id-1].sheet):'英文验收回信')+' |');
  }
  main.push('',indexDir,'',
    '教材对应《信息系统项目管理师教程》第 4 版。项目课沿用本站的 24 章知识目录、教学图表与页码资料，按项目决策重排 402 个正文学习项和 24 组章末练习。原书前言、版权页和附录等不在正文页码索引内。讲解、图示与三馆案例用于学习，对标准条款、法规时效及原文措辞请核对教材和正式文本。','',
    '在“学习记录”里打开“复习清单”。每阶段分开记录观看、情境题和实作，随堂加练按需选做。打开待订正的题目，重新提交才会更新答案。进度、笔记和作答保存在当前浏览器。跨设备或清缓存前，先导出学习记录，在新设备上导入。独立课堂与原逐章讲义各自保存进度。','',
    '## 逐集目录','',
    '点片名从头播放。每集提供独立的 UTF-8 字幕，时间按本集起点计算。下载的 MP4 画面已含中文字幕，外挂字幕可用于检索与文本辅助。');
  for(const s of d.stages){
    const group=d.films.filter(f=>f.stage===s.id);
    main.push('','### '+(s.id===11?'选修':pad(s.id))+'　'+s.name,'',s.goal+(s.id<11?'　'+link('tour/'+s.id,'阶段导览 · '+tours[s.id-1].film.title):''),'',
      '| 集号 | 片名 | 时长 | 先想一想 | 字幕 |','| --- | --- | --- | --- | --- |');
    for(const f of group)main.push('| '+f.id+' | '+play(f.id,0,f.title)+' | '+clock(f.duration)+' | '+md(f.question)+' | [SRT](字幕/'+f.id+'.srt) |');
    if(s.id<=10)main.push('','**阶段实作**　'+link('practice/'+s.id,tasks[s.id-1].title)+'。'+tasks[s.id-1].brief)
  }
  main.push('','## 配套资料','','[回到信息系统项目管理师](../README.md) · [考试大纲与样题](../考试大纲.md) · [逐章精炼讲义](../精炼讲义.md) · [制作和校验方法](../../tools/route/README.md)');
  writeDoc('README.md',main);
  const chart=['# 教材内容与项目课对照','',
    '[按学习路线看课](README.md) · [按教材页码查找]('+pagesFile+') · [查看大纲]('+syllabusFile+')','',
    '《信息系统项目管理师教程》第 4 版，清华大学出版社，2023 年 3 月，ISBN 9787302624318。','',
    '[新版考试用书出版通知](https://gxt.fujian.gov.cn/zwgk/ztjj/fjrkzl/xxfb/ksxx/202303/t20230310_6128921.htm) · [书目信息](https://lib.squ.edu.cn/info/1024/2826.htm) · [公开转载目录](https://baike.baidu.com/item/%E4%BF%A1%E6%81%AF%E7%B3%BB%E7%BB%9F%E9%A1%B9%E7%9B%AE%E7%AE%A1%E7%90%86%E5%B8%88%E6%95%99%E7%A8%8B%EF%BC%88%E7%AC%AC4%E7%89%88%EF%BC%89/63630590)','',
    '正文共 '+audit.catalog.chapters+' 章、'+audit.catalog.sections+' 节、'+audit.catalog.subsections+' 个子节。每节只计最细一级，得到 402 个正文学习项和 24 组章末练习。按教材目录核对编号、名称和起始页，再与教材书签、印刷正文第 1–730 页及 339 组图表编号交叉检查。教材书签中 8.4 和 10.7 的“制定”按正文写作“制订”。章末练习按题号对应 [238 个解题片段](章末解题.md)，可从每段打开随课核对材料。','',
    '本表说明课程覆盖与定位。讲解按主题重组，随课讲义提供延伸细节、条目清单与练习核对。课程没有逐句朗读教材，也未复制原书图页。','',
    '下表按教材顺序排。页码范围也计入前置导读、图表和随课问题，个别相邻项会共用一页。点击时间会打开对应视频片段。第 25、26 组为大纲补充。','',
    '| 章名 | 学习项数 | 分布在哪几集 | 全书精学何时回顾 |','| --- | ---: | --- | --- |'];
  for(const c of d.toc){
    const ids=[...new Set(c.units.map(k=>notes[k].film))].sort();
    const last=ids.at(-1);
    const revisit=c.n<=24?link('mastery/'+d.films[+last-1].stage,'第 '+last+' 集后'):'选修';
    chart.push('| '+chapterLink(c.n)+' | '+c.units.length+' | '+ids.map(id=>link('film/'+id,id)).join('、')+' | '+revisit+' |');
  }
  for(const c of d.toc){
    chart.push('','## '+chapter(c.n,c.name),'','| 编号 | 教材主题 | 书内页码 | 讲解起点 | 看完能解释什么 |','| --- | --- | --- | --- | --- |');
    for(const k of c.units){
      const u=notes[k];chart.push('| '+k+' | '+(u.kind==='exercise'?link('exercises/'+c.n,'章末解题')+' · ':'')+md(u.caption)+' | '+page(u)+' | '+unit(u)+' | '+md(u.summary)+' |')
    }
  }
  writeDoc(chapterFile,chart);
  const pp=['# 按教材页码找课','','[学习路线](README.md) · [教材小节](教材内容对照表.md) · '+link('book','在课堂中输入页码')+' · '+link('pages','在课堂中看按页推演'),'',
    '使用第 4 版正文印刷页码 1–730。共 788 条页内问题，每道题都有独立三步推演。点随课问题查看讲义，点动画时长看推演，点正课位置返回该学习项开头。另有 '+closeups.length+' 段'+link('zoom','细看')+'，每道题配一个新例子和一道追问，点题名补看。'];
  for(let p=1;p<=730;p++){
    if(p%50===1)pp.push('','## 第 '+p+'–'+Math.min(p+49,730)+' 页','','| 页 | 随课问题 | 小节 | 三步动画 | 正课位置 | 细看（选看） |','| ---: | --- | --- | --- | --- | --- |');
    for(const [k,name]of d.byPage[p]){
      const id=p+'/'+k,r=byStudy.get(id);
      assert(r&&r.film.title===name&&r.film.id===notes[k].film&&r.origin===notes[k].at,id);
      const close=byClose.get(id);
      if(close)assert.equal(close.film.id,r.film.id);
      pp.push('| '+p+' | '+link('page/'+id,name)+' | '+k+' | '+link('study/'+id,clock(Math.ceil(r.film.duration)))+' | '+unit(notes[k])+' | '+(close?link('zoom/'+close.slug,close.film.title):'')+' |')
    }
  }
  writeDoc(pagesFile,pp);
  const exam=['# 按 2023 版考试大纲找课','','[学习路线](README.md) · [教材内容](教材内容对照表.md) · [查看大纲原文](../考试大纲.md)','',
   '下表对应本站整理的 271 个知识点，最后三项为选修。大纲、教材和项目课采用不同顺序，点击小节进入视频。'];
  let prev='';
  for(const [scope,name,codes]of d.syllabus){
    const ch=scope.split('.')[0];
    if(ch!==prev){prev=ch;exam.push('','## '+ch+'　'+d.toc[+ch-1].name,'','| 大纲号 | 主题 | 项目课 |','| --- | --- | --- |')}
    exam.push('| '+scope+' | '+md(name)+' | '+codes.map(k=>unit(notes[k],k+' · 第 '+notes[k].film+' 集 '+clock(notes[k].at))).join('、')+' |')
  }
  writeDoc(syllabusFile,exam);
  const fig=['# 逐图逐表回看','',
    '[学习路线](README.md) · [教材目录](教材内容对照表.md) · [过程与绩效](过程与绩效.md)','',
    '共 339 组读图与读表动画。按教材图表编号定位到解读开始处。内容根据原理重绘，讲义栏配有读图提示和易错点。'];
  for(const c of d.toc.slice(0,24)){
    const figures=atlas.filter(a=>notes[a[1]].chapter===c.n);if(!figures.length)continue;
    fig.push('','## '+chapter(c.n,c.name),'','| 编号 | 读图主题 | 时间点 | 小节 |','| --- | --- | --- | --- |');
    for(const [key,code,title]of figures){
      const p=panels.get(key);fig.push('| '+asKey(key)+' | '+md(title)+' | '+play(p.film,p.at)+' | '+unit(notes[code],code)+' |')
    }
  }
  writeDoc('图表索引.md',fig);
  const proc=['# 过程与绩效','',
    '[学习路线](README.md) · [教材目录](教材内容对照表.md) · [图表索引](图表索引.md)','',
    '## 49 个过程','',
    '先看'+link('relay','一笔超时预约')+'。这 11 段无声推演展示同一张预约单怎样从需求进入测试、变更和交接。表中选了一次典型应用，实际各过程可并行、反复或交错进行。','',
    '| 练习 | 怎样做决定 | 这段会用到哪些过程 |','| --- | --- | --- |',
    ...require('./handoff.cjs').compile(true).map(r=>'| '+link('relay/'+r.key,pad(r.key)+' '+r.film.title)+' | '+md(r.film.question)+' | '+
      r.film.nodes[0].steps.map(s=>link('relay/'+r.key+'/'+s.code,(s.seen?'再次':'')+s.title)).join('、')+' |'),'',
    '### 逐项查输入、工具与技术、输出','',
    '选定一个过程，先说清它要解决的问题，再分别从三列核对输入、工具与技术、输出。点时间进入清单镜头，点过程名看情境。','',
    '| 教材过程 | 表号 | 输入 | 工具与技术 | 输出 |','| --- | --- | --- | --- | --- |'];
  for(let i=0;i<49;i++){
    const a=all.filter(n=>n.process===i).sort((a,b)=>a.code.localeCompare(b.code,'en'));
    assert.equal(a.length,3);
    assert(a.every(v=>v.parent===a[0].parent));
    proc.push('| '+unit(a[0],a[0].section+' '+a[0].parent)+' | '+a[0].sourceTable+' | '+a.map(v=>{
      const p=panels.get('it'+v.code);return play(p.film,p.at)+'（'+v.items.length+' 项）'
    }).join(' | ')+' |')
  }
  proc.push('','## 八个绩效域的 39 项预期目标','',
    '每个例子给出观测值、判断依据和要补的证据。尝试先暂停算一遍，再用真实项目的条件说明判断的边界。');
  const ids=all.filter(v=>v.goals?.length);
  assert.equal(new Set(ids.map(v=>v.section)).size,8);
  for(let n=1;n<=8;n++){
    const u=notes['18.'+n+'.1'];
    const cases=ids.filter(v=>v.section===u.section).flatMap(v=>v.goals).sort((a,b)=>a.id.localeCompare(b.id));
    proc.push('','### '+unit(u,u.caption.split(' · ')[0]),'','| 预期目标 | 例题 | 时间点 | 回到现场怎么核对 |','| --- | --- | --- | --- |');
    for(const g of cases){
      const p=panels.get(g.id);proc.push('| '+md(g.title)+' | '+md(g.example)+' | '+play(p.film,p.at)+' | '+md(g.check)+' |')
    }
  }
  writeDoc('过程与绩效.md',proc);
  global.RoutePractice=tasks;
  require('../../web/route/notebook.js');
  writeDoc('三馆实作手册.md',[global.RouteNotebook.documentText({},base)]);
}
module.exports={data,mediaCheck,guide,base};
if(require.main===module){
  const course=data();
  guide(course);
  const size=process.argv.includes('--text')?0:mediaCheck(course);
  const {audit,shots}=course;
  fs.mkdirSync(local,{recursive:true});
  if(size)fs.writeFileSync(path.join(local,'publication.json'),JSON.stringify({base,audit,shots,size},null,2)+'\n');
  console.log(hms(audit.seconds),audit.frames,'帧，'+audit.actions+' 步，'+audit.subtitles+' 条字幕，'+(size?'音轨 '+size+' 字节':'本次只核对文字与时间线'))
}
