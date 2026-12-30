/* 结业推演。先交两次判断，再用动画和正课核对。首次提交单独保留。 */
(function(){
'use strict';
const {groups,rows}=window.RouteFieldCourse;
const letter=i=>'ABC'[i],url=r=>'#fieldwork/'+r.id;
const find=id=>rows.find(r=>r.id===id);
const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
const pair=v=>Array.isArray(v)&&v.length===2&&valid(v[0])&&valid(v[1]);
function read(raw){
  const out={};
  for(const {id}of rows){
    const rec=raw?.[id];
    if(!pair(rec?.first)||!pair(rec.picks))continue;
    out[id]={first:rec.first.slice(),picks:rec.picks.slice(),done:rec.done===true}
  }
  return out
}
function init({main,icon,btn,esc,join,href,clock,book,save,index,searchText,standalone=false}){
  const $=(q,el=main)=>el.querySelector(q),viewer=RouteLens.player({main,icon,esc,join,clock});
  const state=r=>book().fieldwork?.[r.id];
  const score=(r,key='picks')=>r.quizzes.filter((q,i)=>q.answer===state(r)?.[key]?.[i]).length;
  const due=r=>state(r)&&score(r)<2;
  const waiting=r=>!state(r)?.done||due(r);
  function stats(list=rows){
    const played=list.filter(r=>state(r)?.done).length,total=list.filter(state).length*2;
    const sum=key=>list.reduce((n,r)=>n+score(r,key),0);
    return {played,total,first:sum('first'),now:sum('picks'),missed:list.filter(due),next:list.find(waiting)}
  }
  function mark(r){
    if(!state(r))return '未作答';
    if(due(r))return '待订正';
    if(!state(r).done)return '待看演示';
    return score(r,'first')===2?'已完成':'已订正'
  }
  const summary=()=>{
    const s=stats();
    return '已答 '+s.total+' / 48 题　看完 '+s.played+' / 24 段'
  };
  const home=standalone?'index.html':'#learn',outline='#fieldwork';
  const crumbs=r=>'<nav class="line crumbs" aria-label="位置">'+href(home,standalone?'离线影片目录':'按顺序学')+icon('chevron-right',15)+
    (r?href(outline,'周末书车')+icon('chevron-right',15)+'<span>第 '+r.group+' 幕 · '+esc(groups[r.group-1].name)+'</span>':'<span>结业推演</span>')+'</nav>';
  const record=()=>'<div class="workLink">'+icon('compass',20)+href(outline,'书车结业推演 · '+summary())+'</div>';
  function entry(){
    return '<a href="'+outline+'" class="deskEntry fwEntry">'+icon('compass',26)+'<span><small>选做 · 结业推演</small><b>开一趟周末书车，做 48 个判断</b></span>'+icon('chevron-right',18)+'</a>'
  }
  function search(needle,picks){
    for(const r of rows){
      const line=[r.film.question,r.brief,...r.quizzes.map(q=>q.question)].find(s=>searchText(s).includes(needle));
      if(!line&&!searchText('书车结业推演 周末书车 '+r.film.title).includes(needle))continue;
      const u=index.units[r.code];
      picks.push([6,u.film,'书车结业推演 · '+r.film.title,line||r.film.question,url(r),u.at])
    }
  }
  const color=r=>!state(r)?'new':due(r)?'miss':'ok';
  function row(r,active){
    return '<a class="fwRow" href="'+url(r)+'"'+(active?' aria-current="step"':'')+'><span class="num">'+r.id+'</span>'+
      '<span>'+esc(r.film.title)+'</span><small data-state="'+color(r)+'" data-fw-row="'+r.id+'">'+mark(r)+'</small></a>'
  }
  function statsPanel(){
    const s=stats();
    const metrics=[['已答判断',s.total,48],['初答正确',s.first,s.total],['目前正确',s.now,s.total],['看完演示',s.played,24]];
    return '<dl class="fwStats card">'+join(metrics,([label,value,den])=>'<div><dt>'+label+'</dt><dd><b class="num">'+(den?value:'—')+'</b>'+
      (den?' / '+den:'')+'</dd></div>')+'</dl>'
  }
  function overview(){
    const s=stats(),action=!s.total?'从第 01 站出发':s.next?'继续第 '+s.next.id+' 站':'从第一站重温';
    const notes=s.next?'首次成绩保留，重答更新当前成绩。正确题数按已提交的题目统计。':
      '你已答对全部 48 题，也看完了 24 段演示。试着向三馆说明扩线的理由、条件和下一步行动。';
    main.innerHTML=crumbs()+
      '<section class="fwIntro card"><div><p class="eyebrow">'+icon('compass')+'结业推演 · 选做</p><h1>周末书车</h1>'+
      '<p>三家图书馆想把预约的书送到河湾和石桥。你来带队试行四个周末。最后要给馆长一个建议，是否再开一条线。</p>'+
      '<div class="line">'+btn(url(s.next||rows[0]),action,'arrow-right','primary')+
      (s.missed.length?btn(url(s.missed[0]),'待订正 '+s.missed.length+' 站','rotate-ccw','sm'):'')+'</div></div>'+
      '<div class="fwGuide"><h2>跟小约走过 24 站</h2><p>每站对应教材一章。先读现场记录，独立完成两个判断，再看三步无声动画，最后换个条件想一想。</p>'+
      '<p class="micro">建议看完第 75 集后做。动画共约 16 分钟，另留作答时间。进度单独保存。</p></div></section>'+
      statsPanel()+'<p class="muted fwNotice" id="fwSummary">'+notes+'</p>'+
      '<div class="fwActs">'+join(groups,(g,i)=>{
        const list=rows.filter(r=>r.group===i+1),a=stats(list);
        return '<section class="card pad"><p class="eyebrow">第 '+(i+1)+' 幕 <span>完成 '+list.filter(r=>!waiting(r)).length+' / 4 站</span></p>'+
          '<h2>'+esc(g.name)+'</h2><p class="muted">'+esc(g.task)+'</p><div>'+join(list,r=>row(r,false))+'</div>'+
          (a.total?'<p class="micro">初答正确 '+a.first+' / '+a.total+'　目前正确 '+a.now+' / '+a.total+'</p>':'')+'</section>'
      })+'</div><nav class="stageNext">'+href(home,standalone?'返回影片目录':'按顺序学')+
        (standalone?href('index.html#film/75','回看第 75 集'):href('#mastery','全书精学'))+'</nav>';
    return '周末书车 · 结业推演'
  }
  function backToBook(r){
    const u=index.units[r.code],extra=!standalone&&window.RouteExplanations?.find(x=>x.code===r.code);
    const where=standalone?'index.html#film/'+u.film+'/'+u.at:'#unit/'+r.code;
    return '<section class="card pad fwReview"><h2>回到教材第 '+r.chapter+' 章</h2>'+
      '<p>'+esc(r.code+'　'+(u.caption||u.name))+' · 第 '+u.page+' 页</p><div class="line">'+
      btn(where,'回看第 '+u.film+' 集 '+clock(u.at),'circle-play','soft sm')+
      (extra?href('#explain/'+extra.key,'分步精讲'):'')+'</div></section>'
  }
  function quiz(r,again){
    return '<form class="card pad fwTest">'+join(r.quizzes,(q,i)=>
      '<fieldset><legend><span>判断 '+(i+1)+'</span>'+esc(q.question)+'</legend>'+
      join(q.options,(s,k)=>'<label><input type="radio" name="choice'+i+'" value="'+k+'" required>'+
        '<b>'+letter(k)+'</b><span>'+esc(s)+'</span></label>')+'</fieldset>')+
      '<div class="line"><button class="btn primary" type="submit" disabled>提交两个判断</button>'+
      '<span class="muted" role="status">已选 0 / 2 题</span>'+(again?'<button type="button" class="link" id="fwCancel">返回上次结果</button>':'')+'</div>'+
      '<p class="micro">'+(again?'提交后更新目前成绩，首次作答保留。':'选好两题再提交，随后看小约的演示。')+'</p></form>'
  }
  function verdict(r){
    const data=state(r);
    return '<section class="card pad fwVerdict"><div class="boxhead"><h2>核对这两个判断</h2>'+
      '<button class="btn sm soft" id="fwRetry">'+icon('rotate-ccw',16)+'再答一次</button></div>'+
      join(r.quizzes,(q,i)=>{
        const pick=data.picks[i],hit=pick===q.answer;
        return '<section><h3>'+esc(q.question)+'</h3><p class="'+(hit?'fwRight':'fwWrong')+'">'+
          (hit?'答对了':'再想想')+' · 你选 '+letter(pick)+'　'+esc(q.options[pick])+'</p><p>'+esc(q.feedback[pick])+'</p>'+
          (hit?'':'<p class="fwRight">应选 '+letter(q.answer)+'　'+esc(q.options[q.answer])+'</p><p>'+esc(q.feedback[q.answer])+'</p>')+
          '<details><summary>其他选项为什么不合适？</summary>'+join(q.options,(s,k)=>k===pick||k===q.answer?'':'<p><b>'+letter(k)+'　'+esc(s)+'</b><br>'+esc(q.feedback[k])+'</p>')+'</details></section>'
      })+'<p class="micro">初答 '+data.first.map(letter).join('、')+'　答对 '+score(r,'first')+' / 2 题　目前答对 '+score(r)+' / 2 题</p></section>'
  }
  function script(r){
    const f=r.film,n=f.nodes[0];
    return '<details class="card pad lensText fwScript"><summary>分步看字幕和依据</summary><ol>'+
      join(n.steps,(s,i)=>{
        const text=f.subs.slice(i*2,i*2+2).map(q=>q[2]).join('');
        return '<li class="conceptExplanation"><button data-lens-step="'+i+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
          '<p>'+esc(s.cause)+'</p><p>'+esc(text)+'</p></li>'
      })+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details>'
  }
  function watch(r){
    const f=r.film,prev=rows[+r.id-2],next=rows[+r.id],group=rows.filter(x=>x.group===r.group);
    const nav=()=>'<nav class="stageNext" aria-label="相邻两站">'+(prev?href(url(prev),'上一站'):href(outline,'全部 24 站'))+
      (next?btn(url(next),'下一站 · '+next.film.title,'arrow-right','sm soft'):btn(outline,'看结业记录','list-checks','sm primary'))+'</nav>';
    function stage(retry=false,play=false){
      viewer.destroy();
      const result=!retry&&state(r);
      const title='<div class="filmTitle"><h1><span class="num">'+r.id+'</span>'+esc(f.title)+'</h1>'+
        '<p class="muted">第 '+r.id+' / 24 站 · 演示 '+clock(f.duration)+'</p></div>';
      const brief='<section class="fwBrief card pad"><h2>'+esc(f.question)+'</h2><p>'+esc(r.brief)+'</p></section>';
      main.innerHTML=crumbs(r)+title+'<div class="studio lensView fwStation"><div class="view">'+
        (result?'<div class="boxhead fwHead"><h2 tabindex="-1">目前答对 '+score(r)+' / 2 题 · 看小约怎么做</h2>'+
          '<button class="link" id="fwSeen"></button></div>'+viewer.view(f,'周末书车')+script(r)+brief+verdict(r)+
          '<section class="card pad fwAsk"><h2>换个条件</h2><p>'+esc(r.ask)+'</p><details><summary>想好后，核对思路</summary><p>'+esc(r.answer)+'</p></details></section>'+
          backToBook(r)+nav():brief+quiz(r,retry))+
        '</div><aside><section class="card pad fwGroup"><p class="eyebrow">第 '+r.group+' 幕</p><h2>'+esc(groups[r.group-1].name)+'</h2>'+
          '<div>'+join(group,x=>row(x,x===r))+'</div><p class="micro" id="fwProgress"></p>'+
          '<div class="line">'+href(outline,'查看 24 站')+(next?href(url(next),'下一站'):'')+'</div></section>'+
          '<p class="micro">成绩按每站首次和最近一次提交分别记录。'+(standalone?'记录只保存在当前浏览器中。':'不会改变正课和全书精学的进度。')+'</p></aside></div>';
      const seen=$('#fwSeen');
      function refresh(){
        if(seen){
          seen.setAttribute('aria-pressed',String(result.done));
          seen.textContent=result.done?'已看完 · 撤销':'标记看完'
        }
        const item=$('[data-fw-row="'+r.id+'"]');
        item.textContent=mark(r);item.dataset.state=color(r);
        $('#fwProgress').textContent=summary()
      }
      refresh();
      if(result){
        const markSeen=done=>{if(result.done!==done){result.done=done;save();refresh()}};
        seen.onclick=()=>markSeen(!result.done);
        $('#fwRetry').onclick=()=>{
          stage(true);
          $('.fwTest input').focus({preventScroll:true});
          $('.fwBrief').scrollIntoView({block:'start'})
        };
        viewer.mount({r,art:window.FieldArt,auto:play&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,complete:()=>markSeen(true)});
        if(!$('.lensCanvas'))$('.fwScript').open=true;
        if(play){
          $('.fwHead h2').focus({preventScroll:true});
          $('.fwHead').scrollIntoView({block:'start'})
        }
        return
      }
      const form=$('.fwTest'),submit=$('button[type="submit"]',form);
      const selection=()=>r.quizzes.map((_,i)=>{
        const input=$('input[name="choice'+i+'"]:checked',form);
        return input?Number(input.value):null
      });
      form.onchange=()=>{
        const picks=selection();
        $('[role="status"]',form).textContent='已选 '+picks.filter(valid).length+' / 2 题';
        submit.disabled=!pair(picks)
      };
      form.onsubmit=e=>{
        e.preventDefault();
        const picks=selection();
        if(!pair(picks))return;
        const prior=state(r);
        const data=book();
        if(!data.fieldwork)data.fieldwork={};
        data.fieldwork[r.id]={first:prior?.first||picks.slice(),picks,done:prior?.done===true};
        save();stage(false,true)
      };
      if(retry)$('#fwCancel').onclick=()=>{
        stage();$('.fwHead h2').focus()
      }
    }
    stage();
    return f.title+' · 周末书车'
  }
  function view(id){
    const r=find(id);
    return r?watch(r):overview()
  }
  return {view,record,entry,search,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteFieldwork={init,read};
})();
