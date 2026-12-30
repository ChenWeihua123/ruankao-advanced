/* 三馆试点的前因后果和独立例题。只读取已公布的字幕定位，不持有学习进度。 */
(function(){
'use strict';
const data=window.RouteLogbookData,rows=new Map(data.map(x=>[x.id,x]));
function init({main,films,stages,units,clock,esc,icon,searchText,standalone=false}){
  const clips=new Map(films.map(f=>[f.id,f]));
  const prefix=standalone?'小约的项目课/index.html':'';
  const watch=(id,t)=>prefix+'#film/'+id+'/'+t;
  const course=standalone?'从这里开始.html':'#learn';
  const welcome=standalone?'小约的项目课/视频/00.mp4':'#welcome';
  const project=id=>'#logbook/'+id;
  const link=(url,txt)=>'<a class="link" href="'+esc(url)+'">'+esc(txt)+'</a>';
  const seek=(id,at,txt,local)=>local?'<button type="button" class="link" data-seek="'+at+'">'+icon('circle-play',16)+esc(txt)+'</button>':
    '<a class="link" href="'+esc(watch(id,at))+'">'+icon('circle-play',16)+esc(txt)+'</a>';
  const piloting='三馆试点从晚高峰平均等候 20 分钟起步。第 12 周，按入队到开始受理的时间复测，人工和自助都要算，目标是平均不超过 5 分钟。';
  function reference(id){
    if(id==='00')return link(welcome,'导学 · 先做一次决定');
    const r=rows.get(id),t=units[r.code].at;
    return link(watch(id,t),'第 '+id+' 集 '+clock(t)+' · '+r.title)
  }
  function point(r,local){
    const f=clips.get(r.id),u=units[r.code];
    const title=f.stage===11?'大纲选修':u.chapter?'教材 '+r.code+' · 第 '+u.from+' 页':'综合推演';
    const origin='<div class="logField"><dt>从哪里接过来</dt><dd>'+esc(r.situation)+' '+reference(r.from)+'</dd></div>';
    const output='<div class="logField"><dt>留下什么</dt><dd>'+esc(r.decision)+'</dd></div>';
    const later=r.to!=='00'?reference(r.to):r.id==='75'?link(standalone?'小约的项目课/workbook.pdf#page=22':'#practice/10','第十阶段实作'):reference('59');
    const end='<div class="logField"><dt>'+(r.to==='00'?'回去检验':'用到哪里')+'</dt><dd>'+esc(r.reason)+' '+later+'</dd></div>';
    const tools='<div class="logActions">'+seek(r.id,u.at,(local?'回看 ':'第 '+r.id+' 集 ')+clock(u.at)+' · '+u.name,local)+
      '<span class="micro">'+esc(title)+'</span></div>';
    const spotList=r.aside?'<section class="logAside"><h4>本集的情境与条件</h4><p>'+esc(r.aside)+'</p><div class="logActions">'+
      r.spots.map(s=>seek(r.id,s.at,clock(s.at)+' '+s.label,local)).join('')+'</div></section>':'';
    return tools+'<dl class="logFacts">'+origin+output+end+'</dl>'+spotList
  }
  function lesson(id){
    const r=rows.get(id);
    return '<section class="logLesson" data-log="'+id+'">'+
      '<button class="logToggle" type="button" aria-expanded="false" aria-controls="logFields">'+
      '<span class="logName">'+icon('clipboard-check',17)+'三馆项目档案</span>'+
      '<span class="logFocus">'+esc(r.title)+'</span>'+icon('chevron-down',17)+'</button>'+
      '<div class="logBody" id="logFields" hidden>'+point(r,true)+
      '<div class="logFoot"><span>示例记录可帮助回想，不用另交作业。</span>'+link(project(id),'查看全程档案')+'</div></div></section>'
  }
  function mount(id){
    const r=rows.get(id),box=main.querySelector('.logLesson');
    const badge=box.querySelector('.logFocus'),toggle=box.querySelector('.logToggle'),body=box.querySelector('.logBody');
    toggle.onclick=()=>{
      body.hidden=!body.hidden;
      toggle.setAttribute('aria-expanded',String(!body.hidden))
    };
    // 小标题随当前例题变化，不改字幕，不挤占动画区域。拖动回到正课时也要复位。
    let prior=null;
    return t=>{
      const current=r.spots.find(s=>s.at<=t&&t<s.until)||null;
      if(prior===current)return;
      prior=current;
      box.classList.toggle('logExample',!!current);
      badge.textContent=current?current.label+' · '+current.note:r.title
    }
  }
  function search(needle,picks){
    if(!needle)return;
    const full=searchText('三馆项目档案');
    if(full.includes(needle)&&needle.length>=3){
      const r=data[0];
      picks.push([1,r.id,'三馆项目档案',piloting,project(r.id),units[r.code].at])
    }
    for(const r of data){
      const block=[r.title,r.situation,r.decision,r.reason,r.aside].find(t=>searchText(t).includes(needle));
      if(block!=null)picks.push([searchText(r.title)===needle?3:12,r.id,'项目档案 · '+r.title,block,project(r.id),units[r.code].at]);
    }
  }
  function page(raw){
    const focus=rows.get(raw)||data[0],f=clips.get(focus.id);
    const relevant=data.filter(r=>clips.get(r.id).stage===f.stage);
    const steps=stages.map(s=>{
      const head=data.find(r=>clips.get(r.id).stage===s.id);
      return '<a href="'+project(head.id)+'"'+(s.id===f.stage?' aria-current="page"':'')+'>'+
        esc(s.id===11?'选修':String(s.id).padStart(2,'0')+' '+s.name)+'</a>'
    }).join('');
    const related=relevant.map(r=>'<a href="'+project(r.id)+'"'+(r===focus?' aria-current="step"':'')+'>'+
      '<span class="num">'+r.id+'</span><span>'+esc(r.title)+'</span></a>').join('');
    const before=data[+f.id-2],after=data[+f.id];
    const walk=(other,caption)=>other?link(project(other.id),caption+' · '+other.id+' '+other.title):'';
    const returnToLesson=standalone?'小约的项目课/index.html#film/'+f.id:'#film/'+f.id;
    const next=f.id==='75'?link(standalone?'小约的项目课/书车结业推演.html':'#fieldwork','选做 · 书车结业推演'):walk(after,'下一集');
    const tags=['01','13','25','55','56','75'].map(id=>link(project(id),id+' '+rows.get(id).title)).join('');
    main.innerHTML='<nav aria-label="位置" class="line crumbs">'+link(course,standalone?'全套学习资料':'按顺序学')+
      icon('chevron-right',15)+'<span>三馆项目档案</span></nav>'+
      '<section class="logPage"><div class="logIntro"><h1>三馆项目档案</h1><p>'+piloting+'</p>'+
      '<p>计算练习各用题中条件。想对清主线的金额，先查第 25 集的成本基准，再看第 55 集第 6 周的进展。</p>'+
      '<details><summary>从立项看到毕业 · 关键记录</summary><div class="logActions">'+tags+'</div></details></div>'+
      '<nav class="logStages" aria-label="项目阶段">'+steps+'</nav>'+
      '<div class="logLayout"><article class="logCard card" id="record"><p class="eyebrow">'+
      esc(f.stage===11?'选修 · 第 76 集':('第 '+f.id+' 集 · '+f.title))+'</p><h2>'+esc(focus.title)+'</h2>'+
      '<p class="logQuestion">'+esc(f.question)+'</p>'+point(focus,false)+
      '<div class="logActions logOpen">'+link(returnToLesson,'打开第 '+f.id+' 集')+
      (f.stage<11?link(standalone?'小约的项目课/阶段导览.html#tour/'+f.stage+'/'+f.id:'#tour/'+f.stage+'/'+f.id,'用取书提醒再想一次'):'')+'</div>'+
      '<nav class="logFoot" aria-label="前后记录">'+walk(before,'上一集')+next+'</nav></article>'+
      '<nav class="logStage card" aria-label="本阶段记录"><h2>'+esc(stages[f.stage-1].name)+'</h2>'+related+'</nav></div>'+
      '<p class="muted logNote">这里用三馆情境串起各集判断。记录名称为教学示例，实际项目按组织规定与项目需要选用。</p></section>';
    const rail=main.querySelector('.logStages'),active=rail.querySelector('[aria-current]');
    if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=active.offsetLeft-12;
    if(rows.has(raw)&&window.innerWidth<=760)main.querySelector('#record').scrollIntoView({block:'start'});
    return focus.title+' · 三馆项目档案'
  }
  return {lesson,mount,page,search}
}
window.RouteLogbook={init}
})();
