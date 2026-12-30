/* 同一份学习记录供主线和精学使用。#focus/ 后面的地址始终可独立打开。 */
(function(root){
'use strict';

function plan(data){
  const {films,units,toc,stages}=data.RouteIndex;
  const core=films.filter(f=>f.stage<=10);
  const rows=[],groups=[],byURL=new Map(),end=new Map();
  const parts=stages.filter(s=>s.id<=10).map(stage=>({stage,groups:[],rows:[]}));
  // 章节可以横跨很多阶段。等讲过本章最后一处正文与例题，再做全章回顾。
  for(const f of core)for(const c of f.codes){
    const ch=units[c].chapter;
    if(ch&&ch<=24)end.set(ch,f.id)
  }
  let group;
  function start(f,type,name,subtitle,chapter=0){
    const part=parts[f.stage-1];
    group={f,type,name,subtitle,chapter,rows:[],part};
    part.groups.push(group);groups.push(group)
  }
  function add(type,key,label,title,done,seconds=0,chapter=0){
    if(byURL.has(key))throw Error('精学入口重复 '+key);
    const item={type,key,label,title,done,seconds,chapter,group,no:rows.length,index:group.rows.length};
    rows.push(item);group.rows.push(item);group.part.rows.push(item);byURL.set(key,item)
  }
  function question(prefix,code,label,title){
    const key=prefix+'/'+code;
    add('quiz',({e:'test',v:'change',u:'check'})[prefix]+'/'+code,label,title,s=>s.answers?.[key]?.correct===true,0,
      prefix==='u'?units[code].chapter:0)
  }
  function clip(type,label,r){
    const key=type+'/'+r.key;
    const chapter=type==='concept'?units[r.film.nodes[0].code.split('.b')[0]].chapter:r.chapter;
    add(type,key,label,r.film.title,s=>s.clips?.['#'+key]===true,r.film.duration,chapter||0)
  }
  function pages(code){
    for(const r of data.RoutePages)if(r.code===code){
      const key=r.page+'/'+r.code;
      add('page','study/'+key,'第 '+r.page+' 页',r.film.title,s=>s.pages?.[key]===true,r.film.duration,r.chapter)
    }
  }
  // 正文精讲跟着对应学习项走，避免按教材编号排序打断正课。
  const details=new Map();
  for(const r of data.RouteExplanations||[]){
    if(!details.has(r.code))details.set(r.code,[]);
    details.get(r.code).push(r)
  }
  function explain(c){
    const u=units[c];
    for(const r of data.RouteCases)if(r.code===c)clip('case','再问一步',r);
    pages(c);
    for(const r of details.get(c)||[]){
      const caption='分步精讲 · '+c+(r.count>1?' · '+r.part+'/'+r.count:'');
      add('detail','explain/'+r.key,caption,r.film.title,s=>s.details?.[r.key]===true,r.film.duration,r.chapter)
    }
    if(u.quiz)question('u',c,'随堂题 · '+c,u.caption||u.name)
  }
  for(const f of core){
    const id=f.id;
    start(f,'film','第 '+id+' 集 · '+f.title,f.question);
    add('film','film/'+id,'正课',f.title,s=>!!s.progress?.[id]?.done,f.duration);
    question('e',id,'本集一问',f.exam.question);
    for(const r of data.RouteConcepts)if(r.film.id===id)clip('concept','概念辨析',r);
    for(const c of f.codes)if(units[c].kind!=='exercise')explain(c);
    question('v',id,'换个条件',data.RouteTransfer[id].question);
    const lab=data.RouteLab.rows[+id-1];
    add('lab','lab/'+id,'动手推演',lab.title,s=>{
      const q=s.labs?.[id];
      return !!q&&lab.solve(q.values).answer===q.pick
    });
    for(const [chapter,last] of [...end].sort((a,b)=>a[0]-b[0])){
      if(last!==id)continue;
      start(f,'chapter','第 '+chapter+' 章 · '+toc[chapter-1].name,
        '学完第 '+id+' 集，本章的内容已经讲齐。先独立做教材练习，再按题号核对。',chapter);
      const tasks=data.RouteChecks.filter(r=>r.chapter===chapter);
      for(const code of new Set(tasks.map(t=>t.code)))explain(code);
      for(const r of tasks)add('solve','solve/'+chapter+'/'+r.part,r.ref,r.film.title,
        s=>s.exercises?.[r.uid]===true,r.film.duration,chapter)
    }
    if(id==='59'){
      start(f,'relay','49 个过程 · 一笔超时预约','换一个小项目。每段都要看完动画，并判断交给下一位的是什么。');
      for(const r of data.RouteHandoff)add('relay','relay/'+r.key,'决定 '+r.key,r.film.title,s=>{
        const entry=s.relay?.[r.key];
        return entry?.done===true&&entry.pick===r.answer
      },r.film.duration)
    }
    if(films[+id]?.stage!==f.stage){
      const n=f.stage,t=data.RoutePractice[n-1];
      start(f,'practice','阶段实作 · '+t.sheet,t.brief);
      add('practice','practice/'+n,'写下判断',t.title,s=>data.RouteNotebook.completed(n,s.work))
    }
  }
  // 跨章正课在对应章内分别显示，只在总进度中计算一次。
  const chapters=toc.slice(0,24).map(ch=>{
    const ids=new Set(ch.units.map(c=>units[c].film));
    const items=rows.filter(r=>r.type==='film'?ids.has(r.group.f.id):r.chapter===ch.n);
    return {ch,last:end.get(ch.n),items,columns:[
      ['正课','film'],['辨析与追问','concept','case'],['按页推演','page'],['分步精讲','detail'],['随堂题','quiz'],['章末解题','solve']
    ].map(([name,...types])=>({name,rows:items.filter(r=>types.includes(r.type))}))}
  });
  return {parts,groups,rows,byURL,chapters}
}

// 先保留一分钟回想。计入完整视频和主动练习，不按播放速度压缩思考时间。
const budgets=[15,30,45,60],recallSeconds=60;
function effort(r){
  let seconds=Math.ceil(r.seconds);
  if(r.type==='quiz'||r.type==='relay')seconds+=60;
  if(r.type==='lab')seconds+=180;
  if(r.type==='practice')seconds+=900;
  if(r.type==='solve')seconds+=r.label.startsWith('选择')?60:r.label.startsWith('案例')?300:180;
  return seconds
}
function estimate(rows){return rows.length?rows.reduce((sum,r)=>sum+effort(r),recallSeconds):0}
function session(rows,state,minutes,from=0){
  if(!budgets.includes(minutes))return [];
  let seconds=recallSeconds,cut=0,spent=0;
  const result=[];
  for(let at=from;at<rows.length;at++){
    const r=rows[at];
    if(result.length&&result[0].group.part!==r.group.part)break;
    if(r.done(state))continue;
    const cost=effort(r);
    if(result.length&&seconds+cost>minutes*60)break;
    seconds+=cost;result.push(r);
    // 优先停在问答、推演或一组内容的结尾，留足剩余时间时才进入下一组。
    if(r.index+1===r.group.rows.length||['quiz','solve','relay'].includes(r.type)){
      cut=result.length;spent=seconds
    }
  }
  return cut&&spent>=minutes*45?result.slice(0,cut):result
}
// 以未完成的步骤模拟逐次学习。同一阶段内，次序、停止点和每次回想时间都沿用上面的实际安排。
function forecast(rows,state,minutes){
  if(!budgets.includes(minutes))return [];
  const left=rows.filter(r=>!r.done(state)),slots=[];
  for(let at=0;at<left.length;){
    const steps=session(left,state,minutes,at);
    if(!steps.length)break;
    slots.push({steps,part:steps[0].group.part,seconds:estimate(steps)});
    at+=steps.length
  }
  return slots
}
function readSession(raw){
  if(!budgets.includes(raw?.minutes)||!Array.isArray(raw.keys)||!raw.keys.length||raw.keys.length>180||
    raw.keys.some(key=>typeof key!=='string'||key.length>72))return null;
  return {minutes:raw.minutes,keys:raw.keys.slice()}
}
function resolveSession(p,saved){
  const data=readSession(saved);
  if(!data)return [];
  const steps=data.keys.map(k=>p.byURL.get(k));
  if(steps.some((r,i)=>!r||(i>0&&(r.no<=steps[i-1].no||r.group.part!==steps[0].group.part))))return [];
  if(steps.length>1&&estimate(steps)>data.minutes*60)return [];
  return steps
}

// 连播只在一道练习之前的同组短片中向前找。已经答过的题也保留为分界。
// 按计划学习时不延长计划。进入计划外的片段仍可单独播放。
function following(r,state,active=[]){
  const eligible=t=>['concept','case','page','detail'].includes(t.type);
  if(!r||!eligible(r)||active.length&&!active.includes(r))return [];
  const list=[];
  for(const item of r.group.rows.slice(r.index+1)){
    if(!eligible(item))break;
    if(item.done(state))continue;
    if(active.length&&!active.includes(item))break;
    list.push(item)
  }
  return list
}

const marker='#focus/';
const address=r=>marker+r.key;
const stageURL=n=>'#mastery/'+n;
function init({main,book,save,icon,btn,esc,join,href,heading,bar,clock,pad,time,note,playClip}){
  let cached=null,current=null,banner=null,old='';
  const get=()=>cached||(cached=plan(root));
  const done=r=>r.done(book());
  const first=rows=>rows.find(r=>!done(r));
  const total=rows=>rows.filter(done).length;
  const minutes=rows=>time(rows.reduce((s,r)=>s+r.seconds,0));
  const prefix=r=>r.group.type==='chapter'?'第 '+r.group.chapter+' 章':
    r.type==='practice'?'阶段 '+pad(r.group.f.stage):r.type==='relay'?'贯通练习':'第 '+r.group.f.id+' 集';
  const stamp=r=>r.seconds?clock(Math.ceil(r.seconds)):'';
  const goal=r=>({film:'播放正课',quiz:'答对这道题',lab:'调条件并答对',practice:'核对并完成自评',
    relay:r.type==='relay'&&book().relay?.[r.key.slice(6)]?.done?'作出判断':'播放动画'})[r.type]||'播放动画';
  const label=r=>r.label===r.title?r.title:r.label+' · '+r.title;
  let active=[];
  const reminder=r=>{
    if(r.type==='relay')return '下一位同事需要拿到什么？缺了它，哪个决定做不了？';
    if(r.type==='practice')return '向馆长说明你的决定、依据和下次复核的条件。';
    if(r.type==='solve')return '把“'+r.label+'”的解题依据讲给同伴听。哪一步最容易判断错？';
    if(r.type==='lab')return '再改一个条件，预测“'+r.title+'”的结果会怎样变。';
    if(r.type==='detail'||r.type==='page')return '不用看字幕，说说“'+r.title+'”和三馆项目有什么关系。';
    if(r.type==='quiz'||r.type==='concept'||r.type==='case')return '回想刚才的判断。如果换一个条件，你的结论还成立吗？';
    return r.group.f.question
  };
  // 只用本次实际学过的页，优先重练学员标过的那一题。未看逐页推演时沿用课末提问。
  function review(plan){
    const pages=plan.filter(r=>r.type==='page').reverse();
    const picked=pages.find(r=>book().retry?.[r.key.slice(6)])||pages[0];
    if(picked&&note){
      const [,page,code]=picked.key.split('/');
      const question=note(page,code,'合书回想 · 第 '+page+' 页');
      if(question)return '<div class="paceRecall">'+question+'<div class="line">'+
        href('#'+picked.key,'回看这段推演')+href('#pages/retry','再练清单')+'</div></div>'
    }
    return '<p>'+esc(reminder(plan.at(-1)))+'</p>'
  }
  function road(slots,minutes){
    const allSeconds=slots.reduce((sum,r)=>sum+r.seconds,0);
    const totalMinutes=Math.ceil(allSeconds/60),hours=Math.floor(totalMinutes/60),rest=totalMinutes%60;
    const length=(hours?hours+' 小时':'')+(rest?' '+rest+' 分钟':'');
    const extended=slots.filter(r=>r.seconds>minutes*60);
    const over=extended.length?'其中 '+extended.length+' 次需单独完成较长的一步，最长约 '+
      Math.ceil(Math.max(...extended.map(r=>r.seconds))/60)+' 分钟，可以中途暂停。':'';
    const items=join(get().parts,p=>{
      const list=slots.filter(s=>s.part===p);
      if(!list.length)return '';
      const n=p.stage.id,task=root.RoutePractice[n-1],a=list[0].steps[0],b=list.at(-1).steps.at(-1);
      const review=list.flatMap(s=>s.steps).filter(r=>r.type==='solve').map(r=>r.chapter);
      const chapters=Array.from(new Set(review));
      const ends=chapters.length?'章末题 · 第 '+chapters.join('、')+' 章':'';
      const sheet=get().byURL.get('practice/'+n);
      const work=done(sheet)?'已完成 · '+task.sheet:'实作 · '+task.sheet;
      const range=a.group.f===b.group.f?'第 '+a.group.f.id+' 集':'第 '+a.group.f.id+'–'+b.group.f.id+' 集';
      return '<li><div><b>'+href(address(a),pad(n)+'　'+p.stage.name)+'</b><small>'+range+
        '</small></div><span class="roadCount">约 '+list.length+' 次</span>'+
        '<div class="roadTask">'+esc([work,ends].filter(Boolean).join('　'))+'</div></li>'
    });
    return '<summary>剩余课表 · 约 '+slots.length+' 次，共约 '+length.trim()+icon('chevron-down',16)+'</summary>'+
      '<p>每次按 '+minutes+' 分钟安排，学到阶段末就停。计入原速视频、答题、实作和每次 1 分钟回想。'+over+
      '复看、订正和选学另计。点阶段名可直接到该阶段未完成处。</p>'+
      '<ol>'+items+'</ol>'
  }
  function pace(next){
    const plan=resolveSession(get(),book().session),end=plan.at(-1),resume=first(plan);
    if(end){
      const title=resume?'本次计划 · '+total(plan)+' / '+plan.length+' 步':'本次学完了 · 用一分钟回想';
      return '<section class="pace planned'+(resume?'':' finished')+'" aria-labelledby="paceHeading">'+
        '<div class="paceBody"><h2 id="paceHeading">'+esc(title)+'</h2>'+
        (resume?'<p>接着学 '+esc(prefix(resume)+' · '+label(resume))+'</p>'+
          '<p class="muted">学到 '+esc(prefix(end)+' · '+end.label)+' 后停下来回想。剩余约 '+Math.ceil(estimate(plan.filter(r=>!done(r)))/60)+' 分钟。</p>':
          review(plan))+
        '<details><summary>查看这 '+plan.length+' 步</summary><ol>'+
        join(plan,r=>'<li>'+href(address(r),prefix(r)+' · '+label(r))+'<small>'+(done(r)?'已完成':'待学')+'</small></li>')+'</ol></details></div>'+
        '<div class="paceButtons">'+(resume?btn(address(resume),'继续本次计划','play','sm soft'):'')+
        '<button type="button" data-end-session class="link">'+(resume?'取消本次计划，保留进度':next?'安排下一次':'收起本次计划')+'</button></div></section>'
    }
    if(!next)return '';
    const size=budgets.includes(book().prefs.studyMinutes)?book().prefs.studyMinutes:30;
    return '<details class="pace"><summary>这次有多少时间？按可用时间安排学习</summary>'+
      '<div class="paceBody"><label>我有 <select id="paceBudget">'+join(budgets,b=>'<option value="'+b+'"'+(size===b?' selected':'')+'>'+b+' 分钟</option>')+'</select></label>'+
      '<div role="status" id="pacePreview"></div>'+
      '<p class="muted">从全书第一个未完成处开始，不跨阶段。按原速整段估算，另留 1 分钟回想。作答和变式各留 1 分钟，动手推演 3 分钟，实作 15 分钟。章末选择题预留 1 分钟，案例 5 分钟，其余题 3 分钟。可按自己的节奏暂停。</p></div>'+
      '<button type="button" data-start-session class="btn sm primary">'+icon('play')+'按计划开始</button>'+
      '<details class="paceRoad"></details></details>'
  }
  function pacing(which){
    const end=main.querySelector('[data-end-session]');
    if(end)end.onclick=()=>{
      delete book().session;save();
      directory(which);
      const box=main.querySelector('.pace');
      if(box){box.open=true;box.querySelector('select').focus()}
      else main.querySelector('.deepResume a').focus()
    };
    const select=main.querySelector('#paceBudget');
    if(!select)return;
    let suggested;
    function preview(){
      const minutes=Number(select.value);
      const slots=forecast(get().rows,book(),minutes);
      suggested=slots[0]?.steps||[];
      const last=suggested.at(-1);
      if(!last)return;
      main.querySelector('.paceRoad').innerHTML=road(slots,minutes);
      const cost=Math.ceil(estimate(suggested)/60);
      main.querySelector('#pacePreview').innerHTML='<p>从 '+esc(prefix(suggested[0])+' · '+suggested[0].label)+' 开始，'+
        '共 '+suggested.length+' 步，约 '+cost+' 分钟。'+(cost>minutes?'这一步较长，可中途暂停。':'')+'</p>'+
        '<p>学到 <b>'+esc(prefix(last)+' · '+label(last))+'</b> 就回想一次。</p>'
    }
    select.onchange=preview;preview();
    main.querySelector('[data-start-session]').onclick=()=>{
      if(!suggested.length)return;
      const minutes=Number(select.value);
      book().prefs.studyMinutes=minutes;
      book().session={minutes,keys:suggested.map(r=>r.key)};
      save();location.hash=address(suggested[0])
    }
  }
  const flowOn=()=>book().prefs.flow===true;
  const flowChoice=()=>'<label class="flowSwitch"><input type="checkbox" name="flow"'+(flowOn()?' checked':'')+'>连播到练习前</label>';
  function setFlow(e){
    cancelFlow();
    book().prefs.flow=e.target.checked;save()
  }
  let cancelFlow=()=>{};
  const upcoming=()=>following(current,book(),active);
  const flowHint=items=>'<span class="flowHelp">本组还可连看 '+items.length+' 段 · 约 '+Math.ceil(items.reduce((s,i)=>s+i.seconds+3,0)/60)+' 分钟</span>';
  function flowControls(){
    const screen=main.querySelector('.lensScreen');
    if(!screen||!screen.querySelector('.lensCanvas'))return;
    const items=upcoming();
    if(!items.length)return;
    const wrap=document.createElement('div');
    wrap.className='deepFlow';
    wrap.innerHTML=flowChoice()+flowHint(items)+'<div class="flowWait" hidden><span role="status"></span>'+
      '<button type="button" class="link">先停在这里</button></div>';
    wrap.querySelector('input').onchange=setFlow;
    screen.append(wrap)
  }
  // 来自播放器自然结束的通知。点“标记看完”、拖到结尾、查某一步都不会触发。
  function ended(url){
    cancelFlow();
    const r=current;
    if(!r||url!=='#'+r.key||location.hash!==address(r)||!flowOn()||!done(r))return;
    const box=main.querySelector('.deepFlow'),next=upcoming()[0];
    if(!box||!next)return;
    const canMove=()=>box.isConnected&&r===current&&location.hash===address(r)&&!document.hidden&&
      !document.querySelector('dialog[open]')&&flowOn()&&done(r)&&next===upcoming()[0]&&
      main.querySelector('.lensStart')?.getAttribute('aria-pressed')==='false';
    const visible=()=>{
      const rect=main.querySelector('.lensCanvas').getBoundingClientRect();
      return !rect.height||(rect.bottom>0&&rect.top<window.innerHeight)
    };
    if(!canMove()||!visible()||main.querySelector('.caseQuestion details[open],.studyRecall details[open]'))return;
    const info=box.querySelector('.flowWait'),started=performance.now();
    const events=new AbortController(),opts={signal:events.signal,capture:true};
    const cancel=()=>{
      clearTimeout(timer);events.abort();info.hidden=true;box.classList.remove('waiting');
      cancelFlow=()=>{}
    };
    const timer=setTimeout(()=>{
      const ok=canMove()&&visible()&&performance.now()-started<5000;
      cancel();
      if(ok)playClip(address(next),main.querySelector('.lensControls select')?.value)
    },3000);
    cancelFlow=cancel;
    info.querySelector('span').textContent='3 秒后播放 · '+next.title;
    info.hidden=false;box.classList.add('waiting');
    for(const name of ['keydown','click','input','wheel','touchmove','visibilitychange','fullscreenchange']){
      document.addEventListener(name,cancel,opts)
    }
    window.addEventListener('pagehide',cancel,opts);
    window.addEventListener('blur',cancel,opts)
  }
  function textbook(){
    const {chapters}=get();
    const complete=chapters.filter(c=>!first(c.items)).length;
    return '<details class="deepHelp deepMap"><summary>按教材查缺 · 已完成 '+complete+' / 24 章的对应内容</summary>'+
      '<p>点击各项的进度，从本章该项最早的空缺开始。随堂题统计答对数，其他列统计看完数。跨章正课会出现在多章，总进度只计一次。</p>'+
      '<p>章末解题安排在本章最后一集之后。本集两题、动手推演、贯通练习、毕业复盘和阶段实作都跟着项目走，请回到阶段清单完成。</p>'+
      '<ol>'+join(chapters,({ch,last,items,columns})=>{
        const missing=first(items);
        return '<li class="deepChapter" data-chapter="'+ch.n+'">'+
          '<div>'+href('#chapter/'+ch.n,'第 '+ch.n+' 章 · '+ch.name)+
          '<small>第 '+last+' 集后回顾</small></div><div class="deepCounts">'+
          join(columns,({name,rows})=>{
            if(!rows.length)return '<span>'+esc(name)+'<b>—</b></span>';
            const left=first(rows),value=total(rows)+' / '+rows.length;
            return '<a href="'+address(left||rows[0])+'" class="'+(left?'pending':'complete')+'" aria-label="'+
              esc('第 '+ch.n+' 章，'+name+' '+value+'，'+(left?'继续':'回看'))+'">'+esc(name)+'<b>'+value+'</b></a>'
          })+'</div>'+
          btn(address(missing||items[0]),missing?'继续':'回看',missing?'chevron-right':'history','sm soft')+'</li>'
      })+'</ol></details>'
  }
  function directory(which){
    const {parts,rows}=get(),next=first(rows),count=total(rows);
    const part=parts.find(p=>String(p.stage.id)===which)||next?.group.part||parts.at(-1);
    const stage=part.stage,n=stage.id;
    const open=first(part.rows);
    const head=next?prefix(next)+' · '+label(next):'恭喜你，已走完 24 章。再回到三馆，你会拿出哪些证据？';
    const options=join(parts,p=>{
      const id=p.stage.id;
      return '<option value="'+id+'"'+(id===n?' selected':'')+'>'+pad(id)+'　'+esc(p.stage.name)+'　'+total(p.rows)+' / '+p.rows.length+'</option>'
    });
    const stageGroups=part.groups.map(g=>{
      const firstMissing=first(g.rows),left=g.rows.filter(r=>!done(r)),size=g.rows.length;
      const remain=left.some(r=>r.seconds)?' · 余下视频约 '+minutes(left):'';
      return '<section class="deepGroup card is-'+g.type+(firstMissing?'':' complete')+'" data-lesson="'+g.f.id+'">'+
        '<div class="deepSummary"><div><h3>'+esc(g.name)+'</h3><p>'+esc(g.subtitle)+'</p></div>'+
        btn(address(firstMissing||g.rows[0]),!firstMissing?'回看':left.length===size?'开始':'继续',!firstMissing?'history':'arrow-right','sm soft')+'</div>'+
        '<details'+(open?.group===g?' open':'')+'><summary>'+icon('chevron-down',16)+'<span>'+esc('已完成 '+(size-left.length)+' / '+size+' 步'+remain)+'</span></summary>'+
        '<ol>'+join(g.rows,(r,i)=>{
          const finished=done(r);
          return '<li><a href="'+address(r)+'" class="deepStep'+(finished?' complete':'')+'"'+(open===r?' aria-current="step"':'')+'>'+
            '<span class="stepNum num">'+(finished?icon('check',16):pad(i+1))+'</span>'+
            '<span class="stepName"><small>'+esc(r.label)+'</small><b>'+esc(r.title)+'</b></span>'+
            '<span class="stepMeta">'+esc(finished?'已完成':stamp(r)||goal(r))+icon('chevron-right',16)+'</span></a></li>'
        })+'</ol></details></section>'
    }).join('');
    main.innerHTML='<nav class="line crumbs" aria-label="位置">'+href('#route','学习路线')+icon('chevron-right',16)+
      href('#learn','按顺序学')+icon('chevron-right',16)+'<span>全书精学</span></nav>'+
      heading('全书精学','沿着三馆项目，把每集讲解、短片和推演连起来。每章内容全部讲过后，再集中做章末题。')+
      '<section class="card deepResume"><div><p class="eyebrow">'+(next?'接着学 · 阶段 '+pad(next.group.f.stage):'全书已完成')+'</p>'+
        '<h2>'+esc(head)+'</h2><p class="muted">已完成 '+count+' / '+rows.length+' 步 · 记录与主线共用</p>'+bar(count,rows.length)+'</div>'+
        (next?btn(address(next),count?'从未完成处继续':'从第 01 集开始','play','primary'):btn('#practice','回顾实作手册','notebook-pen','primary'))+'</section>'+
      (next?'':'<a class="deepCall" href="#fieldwork">'+icon('compass',21)+'<span><b>选做 · 书车结业推演</b>　换一个项目，检验 24 章能否实际用上。</span>'+icon('chevron-right',17)+'</a>')+
      '<div class="flowSetting">'+flowChoice()+'<span>只连播本组未看的讲解。遇到随堂题、章末题或计划终点就停下。</span>'+
      '<a class="link" href="timetable.pdf" download="小约的项目课-半小时课表.pdf">半小时课表 · 可打印勾选</a></div>'+
      pace(next)+
      '<details class="deepHelp"><summary>怎样安排时间、检查进度？</summary><p>每集正课后，先用“本集一问”回忆重点。再看辨析、追问、按页推演和分步精讲，答随堂题，最后换个条件亲自判断。第 59 集后再走一遍 49 个过程。</p>'+
      '<p>问答和推演以最近一次提交为准。章末解题记录观看进度，请先用自己的话回答，再播放核对。每阶段实作还要写下理由、完成自评。看过或答对的步骤会自动跳过。</p>'+
      '<p>学完本次计划时，若看过按页推演，可以换个例子检验自己。优先回想本次标过的题。在“学习记录”里打开再练清单，可查看全部标记。</p><p>视频时间按完整片段估算，另留作答、暂停和写作时间。先导片、阶段导览、第 76 集、错题补讲、'+href('#zoom','细看')+'和'+href('#fieldwork','书车结业推演')+'不计入精学进度。只想看正课和做每集两题，可回到'+href('#learn','按顺序学')+'。</p></details>'+
      textbook()+
      '<div class="deepHead"><h2>阶段 '+pad(n)+' · '+esc(stage.name)+'</h2><label>切换阶段<select id="deepStage">'+options+'</select></label></div>'+
      '<p class="muted">'+esc(stage.goal)+' <a class="link tourLink" href="#tour/'+n+'">'+icon('circle-play',16)+'看本阶段导览</a></p><div class="deepGroups">'+stageGroups+'</div>'+
      '<nav class="stageNext" aria-label="精学阶段">'+(n>1?btn(stageURL(n-1),'上一阶段','chevron-left','sm'):href('#welcome','先看导学'))+
        (n<10?btn(stageURL(n+1),'下一阶段','chevron-right','soft sm'):btn('#film/76','选学第 76 集','play','soft sm'))+'</nav>';
    main.querySelector('#deepStage').onchange=e=>{location.hash=stageURL(e.target.value)};
    main.querySelector('.flowSetting input').onchange=setFlow;
    pacing(which);
    return '全书精学 · 阶段 '+pad(n)
  }
  function close(){
    cancelFlow();
    banner?.remove();active=[];current=null;banner=null;old='';delete main.dataset.guided
  }
  function resolve(hash){
    if(!hash.startsWith(marker))return hash;
    current=get().byURL.get(hash.slice(marker.length))||null;
    if(!current)return '#mastery';
    active=resolveSession(get(),book().session);
    main.dataset.guided=current.type;
    const saved=current.type==='lab'&&book().labs?.[current.group.f.id];
    return '#'+current.key+(saved?'/'+saved.values.join(','):'')
  }
  function withinPlan(r){
    if(!active.includes(r))return null;
    const later=active.find(x=>x.no>r.no&&!done(x));
    if(later)return later;
    return active.find(x=>x!==r&&!done(x))||null
  }
  function onward(r,skip=false){
    if(active.includes(r))return withinPlan(r);
    const within=r.group.part.rows;
    // 选到中间时先向后学，再补同阶段和更早阶段的空缺。
    const later=within.find(x=>x.no>r.no&&!done(x));
    if(later)return later;
    if(skip)return get().rows.find(x=>x.no>r.no&&!done(x))||null;
    return first(within)||first(get().rows)||null
  }
  function forward(){
    if(!current||!done(current))return null;
    const next=onward(current);
    if(!next&&active.includes(current))return ['#mastery','本次学完，回想一分钟','circle-check'];
    return next?[address(next),'精学下一步 · '+next.label,'arrow-right']:['#mastery','回顾全书','trophy']
  }
  function update(){
    if(!current||!banner?.isConnected)return;
    const r=current,g=r.group,ok=done(r),next=onward(r,!ok);
    const planning=active.includes(r);
    const meta=planning?'本次 '+(active.indexOf(r)+1)+' / '+active.length+' · '+prefix(r):prefix(r)+' · '+(r.index+1)+' / '+g.rows.length;
    const key=[ok,next?.no,total(g.rows),r.type==='relay'&&book().relay?.[r.key.slice(6)]?.done].join('/');
    if(key===old)return;old=key;
    banner.classList.toggle('finished',ok);
    const text=!next?(planning?'本次学完，回想一分钟':'回顾全书'):next.no<r.no?'补学 · '+prefix(next):next.group.part!==g.part?'下一阶段 · '+prefix(next):'下一步 · '+(next.type==='film'?prefix(next):next.label);
    const target=next?address(next):'#mastery';
    const action=ok?'<a class="btn primary sm" data-deep-next href="'+target+'"'+(next?' title="'+esc(label(next))+'"':'')+'>'+esc(text)+icon('arrow-right',16)+'</a>':
      '<button type="button" class="btn sm soft" data-deep-act>'+esc(goal(r))+'</button>'+
      (next?'<a class="link" data-deep-skip href="'+address(next)+'">稍后学</a>':planning?href('#mastery','稍后学'):'');
    banner.innerHTML='<a class="deepHome" href="'+stageURL(g.f.stage)+'">'+icon('list-checks',17)+'全书精学</a>'+
      '<div class="deepNow"><span>'+esc(meta)+'</span><b>'+esc(r.label)+'</b></div>'+
      '<span class="deepStatus" role="status">'+(ok?icon('circle-check',17)+'已完成':'')+'</span><div class="deepActions">'+action+'</div>';
    const trigger=banner.querySelector('[data-deep-act]');
    if(trigger)trigger.onclick=()=>locate(r)
  }
  function locate(r){
    const find=q=>main.querySelector(q);
    const move=e=>{if(!e)return;e.scrollIntoView({block:'center'});e.focus?.({preventScroll:true})};
    const video=find('.lensStart:not(:disabled)');
    if(r.type==='film'){
      const box=find('#movie');
      move(box);
      if(!box.querySelector('.running'))box.querySelector('.tap:not([hidden])')?.click();
      return
    }
    if(r.type==='quiz'){
      const change=r.key.startsWith('change/');
      const selector=change?'#changeQuestion':'[data-quiz="'+(r.key.startsWith('check/')?'u/':'e/')+r.key.split('/')[1]+'"]';
      const question=find(selector);
      if(!question)return;
      find('[data-tab="'+(r.key.startsWith('check/')?'notes':'test')+'"]')?.click();
      for(let el=question.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
      question.querySelector('[data-redo],[data-retry-variant]')?.click();
      const fresh=find(selector);
      move(fresh?.querySelector('[data-answer]:not(:disabled),.varyOption:not(:disabled)')||fresh);return
    }
    if(r.type==='lab'){find('[data-lab-again]')?.click();move(find('.labPick:not(:disabled)')||find('#labPrompt'));return}
    if(r.type==='practice'){
      for(const field of main.querySelectorAll('.workForm fieldset')){
        const input=field.querySelector('input'),active=field.querySelector(':checked');
        const missing=input.type==='radio'?!active:!input.value.trim();
        if(missing||field.querySelector('.deskWhy:not([hidden]):not(.right)')){move(active||input);return}
      }
      move((!find('#memo').value.trim()&&find('#memo'))||find('#deskReview:not([hidden]) input:not(:checked)')||find('.workForm [type="submit"]'));return
    }
    if(r.type==='relay'&&book().relay?.[r.key.slice(6)]?.done){
      find('#relayRetry')?.click();move(find('[data-relay-pick]'));return
    }
    if(video){move(find('.lensScreen'));if(video.getAttribute('aria-pressed')!=='true')video.click()}
    else move(find('.clipToggle,#relaySeen'))
  }
  function mount(auto=false,speed){
    if(!current)return;
    const bar=document.createElement('nav');bar.className='deepBar';bar.setAttribute('aria-label','全书精学进度');
    banner=bar;main.prepend(bar);update();
    // 普通看片的设置留在原处。精学按当前学习组和计划边界判断能否接播。
    flowControls();
    if(auto){
      const screen=main.querySelector('.lensScreen'),rate=screen?.querySelector('.lensControls select');
      if(rate&&rate.value!==speed&&Array.from(rate.options).some(v=>v.value===speed)){
        rate.value=speed;rate.dispatchEvent(new Event('change'))
      }
      if(screen&&screen.getBoundingClientRect().bottom>window.innerHeight)screen.scrollIntoView({block:'start'})
    }
    const area=main.querySelector('.clipPath .clipNext');
    if(area)area.hidden=true;
    const q=current.key;
    if(q.startsWith('check/')||q.startsWith('change/')||q.startsWith('test/')){
      const target=main.querySelector(q.startsWith('change/')?'#changeQuestion':'[data-quiz="'+(q.startsWith('check/')?'u/':'e/')+q.split('/')[1]+'"]');
      target?.scrollIntoView({block:'center'})
    }
  }
  function stopChain(url,otherwise){
    if(!current)return otherwise(url);
    const solution=main.querySelector('.solveAnswer');
    if(solution)solution.open=true
  }
  return {directory,resolve,close,mount,update,forward,stopChain,ended,active:()=>!!current}
}
root.RouteMastery={plan,init,following,session,forecast,readSession,resolveSession,estimate};
})(typeof window==='undefined'?globalThis:window);
