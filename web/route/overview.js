/* 阶段导览。短片和衔接题供预习、回想，进度仍由正课与练习记录。入口在影片包内也可独立打开。 */
(function(){
'use strict';
const rows=window.RouteTours,route=(r,key)=>'#tour/'+r.stage+(key?'/'+key:'');
function init({main,icon,btn,esc,join,href,clock,standalone=false,progress=()=>({}),searchText}){
  const viewer=RouteLens.player({main,icon,esc,join,clock});
  const $=q=>main.querySelector(q);
  const film=q=>(standalone?'index.html':'')+'#film/'+q.id;
  const sheet=r=>standalone?'workbook.pdf#page='+(2*r.stage+2):'#practice/'+r.stage;
  const end=standalone?'书车结业推演.html':'#fieldwork';
  function link(n){
    const r=rows[n-1];
    return r?'<a class="link tourLink" href="'+route(r)+'">'+icon('circle-play',16)+'阶段导览 · '+clock(r.film.duration)+'</a>':''
  }
  function lesson(f){
    const r=rows[f.stage-1],q=r?.lessons.find(q=>q.id===f.id);
    return q?'<div class="tourPrompt"><p class="micro">换到取书提醒这件事</p><p>'+esc(q.prompt)+'</p>'+
      href(route(r,q.id),'看阶段导览和参考思路')+'</div>':''
  }
  function search(needle,picks){
    for(const r of rows){
      const title='阶段导览 · '+r.film.title;
      if(searchText(title+' 取书提醒').includes(needle)){
        const q=r.lessons[0];picks.push([5,q.id,title,r.film.question,route(r),q.at]);continue
      }
      for(const q of r.lessons){
        if(searchText(q.prompt).includes(needle)||searchText(q.answer).includes(needle)){
          picks.push([9,q.id,title,q.prompt,route(r,q.id),q.at])
        }
      }
    }
  }
  function script(r){
    const f=r.film,n=f.nodes[0];
    return '<details class="card pad lensText tourScript"><summary>分步看字幕和全景</summary><ol>'+
      join(n.steps,(s,i)=>{
        const text=f.subs.slice(2*i,2*i+2).map(q=>q[2]).join('');
        return '<li class="conceptExplanation"><button data-lens-step="'+i+'"><span class="num">'+clock(s.at)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',16)+'</button>'+
          '<p>'+esc(s.cause)+'</p><p>'+esc(text)+'</p></li>'
      })+'</ol><p class="lensResult"><b>全景回看</b>'+esc(n.takeaway)+'</p></details>'
  }
  function question(q,pick){
    const {done,pos}=progress(q.id),selected=pick===q;
    return '<article class="tourQ"'+(selected?' aria-current="step"':'')+' data-tour-id="'+q.id+'">'+
      '<div class="tourQHead"><a href="'+film(q)+'"><span class="num">'+q.id+'</span>'+esc(q.title)+'</a>'+
      (done||pos>1?'<span class="micro">'+(done?'已看完':'看至 '+clock(pos))+'</span>':'')+'</div><p>'+esc(q.prompt)+'</p>'+
      '<details><summary>核对思路</summary><p>'+esc(q.answer)+'</p></details>'+
      '<a class="tourFocus link" href="'+film(q)+'/'+q.at+'">'+icon('circle-play',17)+
      '<span>正课 '+clock(q.at)+' · '+esc(q.focus)+'</span></a></article>'
  }
  function list(r,pick){
    const n=r.film.nodes[0];
    return '<section class="tourQuestions" aria-label="逐集思考"><h2>带着这些问题看正课</h2>'+
      '<p class="muted">点片名打开正课。先说出理由，再核对思路。想重看关键一步，点时间就能回到讲解。</p>'+
      join(n.steps,(s,i)=>'<section class="tourPart"><h3><span class="num">'+(i+1)+'</span>'+esc(s.title)+'</h3>'+
        '<div class="tourCards">'+join(r.lessons.filter(q=>q.part===i),q=>question(q,pick))+'</div></section>')+'</section>'
  }
  function choose(r){
    return '<nav class="card tourStages" aria-label="十段导览"><h2>同一条取书提醒</h2><ol class="lensQueue">'+
      join(rows,t=>'<li><a class="conceptRow" href="'+route(t)+'"'+(t===r?' aria-current="step"':'')+'>'+
        '<span class="conceptNum num">'+t.id+'</span><span><b>'+esc(t.film.title)+'</b><small>第 '+t.lessons[0].id+'–'+t.lessons.at(-1).id+' 集</small></span>'+
        '<time>'+clock(t.film.duration)+'</time></a></li>')+'</ol></nav>'
  }
  function view(stage,id){
    const r=rows.find(v=>String(v.stage)===stage)||rows[0];
    const pick=r.lessons.find(q=>q.id===id),n=r.film.nodes[0],next=rows[r.stage];
    const first=pick||r.lessons.find(q=>!progress(q.id).done)||r.lessons[0];
    const video='<div class="view">'+viewer.view(r.film,'阶段导览')+
      '<div class="line tourActions">'+btn(film(first),(progress(first.id).done?'重温':progress(first.id).pos>1?'继续':'观看')+'第 '+first.id+' 集','play','primary sm')+
      '<button type="button" class="link" data-tour-focus>'+icon('list-checks',17)+(pick?'核对本集思路':'看这 '+r.lessons.length+' 集的问题')+'</button></div>'+
      (pick?'<p class="tourPick"><b>第 '+pick.id+' 集</b>'+esc(pick.prompt)+'</p>':'')+script(r)+'</div>';
    const choices='<aside>'+choose(r)+'</aside>';
    const handoff='<section class="tourHandoff card pad"><p class="eyebrow">'+(next?'接下来要解决什么':'回到最初的问题')+'</p>'+
      '<p>'+esc(r.bridge)+'</p><div class="line">'+btn(sheet(r),'实作 · '+r.sheet,'notebook-pen','soft sm')+
      (next?btn(route(next),'下一段 · '+next.film.title,'arrow-right','sm'):btn(end,'挑战周末书车','compass','sm'))+'</div></section>';
    const crumbs=standalone?href('从这里开始.html','课程入口'):href('#learn','按顺序学');
    main.innerHTML='<nav class="line crumbs" aria-label="位置">'+crumbs+icon('chevron-right',15)+
      (standalone?href('按顺序看全套.html#film/'+first.id,'按顺序看全套'):href('#stage/'+r.stage,r.name))+
      icon('chevron-right',15)+'<span>阶段 '+r.id+' · 导览</span></nav>'+
      '<div class="filmTitle"><h1><span class="num">'+r.id+'</span>'+esc(r.film.title)+'</h1>'+
      '<p class="muted">跟着小约，从一条发早的短信看完十个阶段。无声字幕短片，另设练习数据，供预习和回顾。</p></div>'+
      '<div class="studio lensView tourView">'+video+choices+'</div>'+list(r,pick)+handoff;
    const focus=$('.tourQ[aria-current]')||$('.tourQuestions');
    const go=()=>{
      viewer.pause();if(pick)focus.querySelector('details').open=true;focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});focus.scrollIntoView({block:'start'})
    };
    $('[data-tour-focus]').onclick=go;
    viewer.mount({r,art:window.TourArt,target:pick?n.steps[pick.part]:null,complete:()=>{}});
    if(!$('.lensCanvas'))$('.tourScript').open=true;
    return '阶段导览 '+r.id+' · '+r.film.title
  }
  return {link,lesson,view,search,pause:viewer.pause,destroy:viewer.destroy}
}
window.RouteOverview={init};
})();
