/* 49 个管理过程。按三个问题阅读，手上有什么，怎样处理，下一位能拿到什么。 */
(function(){
'use strict';
const rows=window.RouteHandoff,groups=['启动','规划','执行','监控','收尾'];
const find=key=>rows.find(r=>r.key===key);
const steps=r=>r.film.nodes[0].steps;
const all=rows.flatMap(r=>steps(r).filter(s=>!s.seen).map(s=>({s,r})));
const url=(row,s)=>'#relay/'+row.key+(s?'/'+s.code:'');
const letter=i=>'ABC'[i];
function read(raw){
  const out={};
  for(const r of rows){
    const data=raw?.[r.key],a=data?.pick;
    if(!data||typeof data!=='object')continue;
    const entry={};if(data.done===true)entry.done=true;
    if(Number.isInteger(a)&&a>=0&&a<r.options.length)entry.pick=a;
    if(entry.done||entry.pick!=null)out[r.key]=entry
  }
  return out
}
function init({main,icon,esc,join,clock,href,btn,pad,book,save,searchText,standalone=false}){
  const $=(q,b=main)=>b.querySelector(q),viewer=RouteLens.player({main,icon,esc,join,clock});
  const classes=standalone?'index.html':'#route',home=standalone?'离线影片目录':'学习路线';
  const chapter=standalone?'index.html#film/59':'#film/59';
  const hint='三馆试点结束后，又立了一个小项目。书已到馆，读者却没来取。谁能决定何时把这本书交给下一位？';
  const total=clock(Math.round(rows.reduce((n,r)=>n+r.film.duration,0)));
  const state=r=>book().relay?.[r.key]||{};
  const picked=r=>state(r).pick!=null;
  const good=r=>state(r).pick===r.answer;
  const done=r=>!!state(r).done;
  const pending=r=>!good(r)||!done(r);
  const score=()=>rows.filter(good).length;
  const count=()=>rows.filter(done).length;
  const next=()=>rows.find(pending);
  function update(r,key,value){
    const data=book();if(!data.relay)data.relay={};
    const entry=data.relay[r.key]||(data.relay[r.key]={});
    if(value===false)delete entry[key];else entry[key]=value;
    if(!Object.keys(entry).length)delete data.relay[r.key];
    save()
  }
  function mark(r){
    if(good(r))return done(r)?'已完成':'已答对';
    return picked(r)?'待订正':done(r)?'待作答':''
  }
  const caption=()=> '看完 '+count()+' / 11 段　答对 '+score()+' / 11 题';
  const status=r=>'<small class="relayState" data-key="'+r.key+'">'+esc(mark(r))+'</small>';
  const crumb=inner=>'<nav class="line crumbs" aria-label="位置">'+href(classes,home)+icon('chevron-right',15)+
    (!standalone?href('#processes','49 个过程')+icon('chevron-right',15):'')+
    (inner?href('#relay','一笔超时预约'):'<span>一笔超时预约</span>')+'</nav>';
  function record(){
    const first=next();
    return '<div class="workLink">'+icon('route',20)+href('#relay','49 个过程贯通练习 · '+caption())+(first&&score()>0?href(url(first),'接着学'):'')+'</div>'
  }
  function entry(compact=false){
    const r=next(),label=!r?'重看练习':score()||count()?'接着学':'从第 1 段开始';
    return '<section class="card pad relayCall'+(compact?' inLesson':'')+'"><div><p class="eyebrow">49 个过程贯通练习 · 无声字幕</p>'+
      '<h3>一笔超时预约</h3><p>'+esc(compact?'跟着小约复盘一次变更，直到下一位读者取走书。':hint)+'</p>'+
      '<p class="micro">'+(score()||count()?caption():'11 段动画 · '+total+' · 11 个决定')+'</p></div>'+
      '<div class="line">'+btn(url(r||rows[0]),label,'play','primary sm')+href('#relay','看全过程')+'</div></section>'
  }
  function lesson(f){
    return ['59','75'].includes(f.id)?entry(true):''
  }
  function unit(code){
    if(!/^\d+\.\d+\.[123]$/.test(code))return '';
    const item=all.find(({s})=>s.code===code.slice(0,-2));
    return item?'<div class="caseRelated">'+href(url(item.r,item.s),'看这个过程怎样用 · '+item.r.film.title)+'</div>':''
  }
  function search(q,picks){
    for(const {s,r}of all){
      const fields=[s.title,s.cause,s.note,...s.trio,...r.film.subs.filter(([a])=>steps(r).findLast(t=>t.at<=a)===s).map(v=>v[2])];
      const match=fields.find(t=>searchText(t).includes(q));
      if(match||q===s.code||searchText('一笔超时预约'+r.film.title).includes(q))picks.push([6,s.film,'贯通练习 · '+s.title,match||s.cause,url(r,s),s.at])
    }
  }
  function item(r,here=false,brief=false){
    return '<a class="conceptRow relayRow" href="'+url(r)+'"'+(here?' aria-current="page"':'')+'><span class="conceptNum">'+pad(r.key)+'</span>'+
      '<span><b>'+esc(r.film.title)+'</b>'+(brief?'':'<small>'+esc(r.film.question)+'</small>')+status(r)+'</span><time>'+clock(Math.ceil(r.film.duration))+'</time></a>'
  }
  function overview(){
    const r=next(),mistakes=rows.filter(v=>picked(v)&&!good(v));
    main.innerHTML=crumb(false)+'<div class="topicTitle"><h1>一笔超时预约</h1><p>49 个过程贯通练习 · '+total+' 无声动画 · 11 个决定</p></div>'+
      '<section class="card pad relayIntro"><p>'+esc(hint)+'</p><p>这次单独计工期和费用。按情境往下走，每段先看小约手上有什么，再决定把什么交给谁。实际项目中，各过程可以交错、并行或重复。</p>'+
      '<div class="line">'+btn(url(r||rows[0]),r&&(count()||score())?'继续第 '+r.key+' 段':'从第 1 段开始','play','primary')+
      '<span class="muted">'+caption()+'</span>'+(standalone?href('视频/49个过程贯通练习.mp4','打开 14 分钟 MP4'):'')+'</div>'+
      (mistakes.length?'<div class="line"><b>待订正</b>'+join(mistakes,m=>href(url(m),'第 '+m.key+' 段'))+'</div>':'')+'</section>'+
      '<div class="studio relayMap"><section class="card conceptUnit"><div class="boxhead"><h2>按故事顺序看</h2><span class="micro">建议学完第 59 集再做</span></div>'+join(rows,r=>item(r))+'</section>'+
      '<aside class="card pad relayGroups"><h2>按过程组查找</h2><p>点过程名直达实例。在讲解下方，还能回看输入、工具与技术、输出三张表。</p>'+
      join(groups,g=>{
        const list=all.filter(q=>q.s.group===g);
        return '<section><h3>'+g+'<span class="micro">'+list.length+' 个过程</span></h3><div class="line">'+
          join(list,({s,r})=>href(url(r,s),s.title))+'</div></section>'
      })+'<p>指导与管理项目工作在第 8 段初次出现，变更获批后在'+href('#relay/11/8.5','第 11 段')+'再次出现。</p></aside></div>'+
      '<div class="line lensMove">'+href(chapter,'回看第 59 集 · 读者点头以后怎样收尾')+(!standalone?href('#stage/9','继续第 9 阶段'):'')+'</div>';
    return '一笔超时预约'
  }
  function watch(key,focus){
    const r=find(key);
    if(!r)return overview();
    const f=r.film,n=f.nodes[0],target=n.steps.find(s=>s.code===focus);
    const nextRow=rows[+key],prev=rows[+key-2];
    function references(s){
      const titles=['输入','工具与技术','输出'];
      return '<div class="relayRefs">'+join(s.trio,(m,k)=>{
        const a=standalone?'index.html':'',link=a+'#film/'+s.film+'/'+s.targets[k];
        return '<a href="'+link+'"><span>'+titles[k]+'</span><b>'+esc(m)+'</b><small>'+icon('circle-play',15)+' 第 '+s.film+' 集 '+clock(s.targets[k])+'</small></a>'
      })+'</div>'
    }
    const explanations=join(n.steps,(s,j)=>{
      const next=n.steps[j+1]?.at??n.recap,quote=f.subs.filter(q=>q[0]>=s.at&&q[0]<next).map(q=>q[2]).join('');
      return '<li class="conceptExplanation"><button data-lens-step="'+j+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
        '<p>'+esc(s.code)+'　'+esc(s.group)+'过程组'+(s.seen?'　'+href('#relay/'+s.seen+'/'+s.code,'回看第一次用到这个过程'):'')+'</p>'+
        '<p>'+esc(quote)+'</p>'+references(s)+'<p>'+esc(s.note)+'</p></li>'
    });
    main.innerHTML=crumb(true)+'<div class="filmTitle"><h1><span class="num">'+pad(key)+'</span>'+esc(n.title)+'</h1><p class="muted">贯通练习 · 无声字幕</p></div>'+
      '<div class="studio lensView relayView"><div class="view">'+viewer.view(f,'贯通练习')+
      '<section class="card pad relayQuiz"><div class="boxhead"><h2>你来决定</h2><button class="link" id="relaySeen"></button></div>'+
      '<p>'+esc(r.ask)+'</p><div id="relayOptions"></div><div id="relayReason" aria-live="polite"></div></section>'+
      '<section class="card pad lensText"><h2>追踪这次交接</h2><p class="muted">每步各举一个输入、一种方法和一个输出。点选卡片回看正课中的完整表格。</p>'+
      '<ol>'+explanations+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></section></div>'+
      '<aside><section class="card lensQueue"><h2>一笔超时预约</h2>'+join(rows,v=>item(v,v===r,true))+'</section>'+
      '<div class="line lensMove">'+(prev?btn(url(prev),'上一段','chevron-left','sm'):'')+
      (nextRow?btn(url(nextRow),'下一段','chevron-right','sm soft'):btn('#relay','回顾 11 个决定','list-checks','sm primary'))+href('#relay','全部过程')+'</div>'+
      '<p class="muted relayProgress"></p><p class="micro">这是试点后的新项目。各过程可以反复和并行。学习记录不改变正课的续看位置。</p></aside></div>';
    const stateButton=$('#relaySeen'),explain=$('#relayReason'),options=$('#relayOptions');
    function refresh(){
      stateButton.setAttribute('aria-pressed',String(done(r)));
      stateButton.textContent=done(r)?'已看完 · 撤销':'标记看完';
      $('.relayState[data-key="'+r.key+'"]').textContent=mark(r);
      $('.relayProgress').textContent=caption()
    }
    function question(retry=false){
      const pick=retry?null:state(r).pick;
      options.innerHTML=join(r.options,(s,i)=>'<button data-relay-pick="'+i+'"'+(pick!=null?' aria-pressed="'+(i===pick)+'" disabled':'')+
        ' class="relayOption'+(pick!=null&&r.answer===i?' correct':pick===i?' incorrect':'')+'"><span>'+letter(i)+'</span>'+esc(s)+'</button>');
      explain.innerHTML=pick==null?'':'<p class="relayVerdict">'+(pick===r.answer?'判断正确':'你选了 '+letter(pick)+'，这里应选 '+letter(r.answer))+'</p><p>'+esc(r.why)+'</p>'+
        '<p class="relayHint">'+esc(r.hint)+'</p><div class="line">'+(nextRow?btn(url(nextRow),'继续第 '+nextRow.key+' 段','arrow-right','sm primary'):btn('#relay','核对全程','list-checks','sm primary'))+
        '<button id="relayRetry" class="link">重新作答</button></div>';
      if(pick!=null)$('#relayRetry').onclick=()=>{question(true);$('button',options).focus()};
      refresh()
    }
    options.onclick=e=>{
      const b=e.target.closest('[data-relay-pick]');if(!b||b.disabled)return;
      viewer.pause();update(r,'pick',Number(b.dataset.relayPick));question();
      const retry=$('#relayRetry');retry.focus({preventScroll:true});
      const loc=explain.getBoundingClientRect();
      if(loc.bottom>window.innerHeight)explain.scrollIntoView({block:'nearest'})
    };
    stateButton.onclick=()=>{update(r,'done',!done(r));refresh()};
    const complete=()=>{if(!done(r)){update(r,'done',true);refresh()}};
    question();
    return viewer.mount({r,art:RouteHandoffArt,complete,target})
  }
  return {overview,watch,entry,record,lesson,unit,search,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteRelay={init,read};
})();
