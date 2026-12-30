/* 每集一次可反复试的预约决策。改动条件时，立即清除旧结论和画面。 */
(function(){
'use strict';
const {rows,valid,build,display,description}=RouteLab;
function read(raw){
  const out={};
  for(const r of rows){
    const saved=raw?.[r.id];
    if(!saved||!valid(r,saved.values)||!Number.isInteger(saved.pick))continue;
    const {choices}=r.solve(saved.values);
    if(saved.pick<0||saved.pick>=choices.length)continue;
    out[r.id]={values:saved.values.slice(),pick:saved.pick}
  }
  return out
}
function init({main,icon,btn,esc,join,href,clock,pad,stages,films,searchText,index,book,save,label,heading}){
  const movie=RouteLens.player({main,icon,join,esc,clock});
  const $=(q,b=main)=>b.querySelector(q),all=(q,b=main)=>[...b.querySelectorAll(q)];
  const numeric=(field,v)=>field[1]==='基点'?v/100:v;
  const equal=(a,b)=>a?.length===b.length&&b.every((v,i)=>v===a[i]);
  const url=r=>'#lab/'+r.id;
  const stageOf=r=>films[+r.id-1].stage;
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const letters='ABCD';
  const mark=r=>{
    const item=book().labs?.[r.id];
    if(!item)return '';
    return r.solve(item.values).answer===item.pick?'已答对':'再试试'
  };
  const stats=list=>{
    const howMany=list.filter(r=>mark(r)).length;
    const correct=list.filter(r=>mark(r)==='已答对').length;
    return '已试 '+howMany+' / '+list.length+'　上次答对 '+correct
  };
  const resultURL=(r,vals)=>url(r)+'/'+vals.join(',');
  const find=r=>index.units[r.code];
  const jumpBack=r=>href('#unit/'+r.code,'回看 '+label(r.code));
  const page=r=>{
    const u=find(r);
    if(!u.page)return '';
    const pg=r.id==='74'?639:u.page;
    return index.byPage[pg]?.some(([k])=>k===r.code)?href('#study/'+pg+'/'+r.code,'第 '+pg+' 页推演'):''
  };
  function lesson(f){
    const r=rows[+f.id-1];
    return r?'<section class="card labEntry"><span class="eyebrow">'+icon('calculator',18)+'自己动手 · 选学</span>'+
      '<h3>'+esc(r.title)+'</h3><p>先选答案，再跟小约改条件、看变化。</p><div class="line">'+
      btn(url(r),mark(r)==='已答对'?'再试一次':mark(r)||'试一试','circle-play','soft sm')+href('#lab','全部 75 题')+'</div></section>':''
  }
  function stageLink(n){return n<=10?href('#lab/stage/'+n,'动手推演'):''}
  function record(){
    return '<div class="clipRecord">'+icon('calculator')+href('#lab','动手推演 · '+stats(rows))+'</div>'
  }
  function search(needle,picks){
    for(const r of rows){
      const title='动手推演 · '+r.title;
      if(searchText([title,r.keywords,r.code,r.condition,...r.fields.map(f=>f[0])].join(' ')).includes(needle)){
        picks.push([4,r.id,title,r.condition,url(r),find(r).at])
      }
    }
  }
  function directory(stage){
    const n=stage===undefined?0:Number(stage);
    if(!Number.isInteger(n)||n>10||n<0)throw Error('找不到该阶段。');
    const group=rows.filter(r=>!n||stageOf(r)===n),top=group.find(r=>!mark(r))||group.find(r=>mark(r)==='再试试')||group[0];
    const row=r=>{
      const f=films[+r.id-1],last=book().labs?.[r.id],badge=mark(r);
      return '<a class="labRow" href="'+(last?resultURL(r,last.values):url(r))+'">'+
        '<span class="num">'+r.id+'</span><div><h3>'+esc(r.title)+'</h3><p class="muted">'+esc(f.title)+'</p></div>'+
        (badge?'<span class="labBadge'+(badge==='再试试'?' again':'')+'">'+badge+'</span>':'<span></span>')+icon('chevron-right',19)+'</a>'
    };
    main.innerHTML='<nav class="line crumbs" aria-label="位置">'+href('#learn','按顺序学')+icon('chevron-right',16)+'<span>动手推演</span></nav>'+
      heading('换你来推演','每集都有一个可以改条件的情境。先预测，跟小约看三步动画，再只改一个条件试一次。独立记录最近一次判断，不影响主线进度。')+
      '<div class="card labHead"><div><span class="eyebrow">动手推演 · '+(n?esc(stages[n-1].name):'全部阶段')+'</span><h2>'+stats(group)+'</h2></div>'+
      btn(book().labs[top.id]?resultURL(top,book().labs[top.id].values):url(top),'第 '+top.id+' 集 · '+(mark(top)?'重试':'开始推演'),'play','primary')+'</div>'+
      '<nav class="line labFilters" aria-label="筛选推演阶段">'+join([0,1,2,3,4,5,6,7,8,9,10],k=>
        '<a class="btn sm" href="#lab'+(k?'/stage/'+k:'')+'"'+(k===n?' aria-current="page"':'')+'>'+(k?'阶段 '+pad(k):'全部')+'</a>')+'</nav>'+
      join(stages.filter(s=>s.id<=10&&(!n||s.id===n)),s=>'<section class="labChapter"><div class="pair"><h2>阶段 '+pad(s.id)+' · '+esc(s.name)+'</h2>'+href('#stage/'+s.id,'返回本阶段')+
        '</div><div class="card labList">'+join(group.filter(r=>stageOf(r)===s.id),row)+'</div></section>');
    return '动手推演'
  }
  function form(r,values){
    return join(r.fields,(f,i)=>{
      const [name,unit,lo,hi,inc,,words]=f,label='labInput'+i,v=values[i],value=display(f,v);
      const control=words?'<select id="'+label+'" data-lab-field="'+i+'">'+join(words,(t,j)=>'<option value="'+j+'"'+(v===j?' selected':'')+'>'+esc(t)+'</option>')+'</select>':
        '<div class="labAdjust"><input type="range" data-lab-field="'+i+'" id="'+label+'" min="'+lo+'" max="'+hi+'" step="'+inc+'" value="'+v+'" aria-valuetext="'+esc(value)+'">'+
        '<span class="labNumber"><input type="number" inputmode="'+(unit==='基点'?'decimal':'numeric')+'" data-lab-number="'+i+
        '" aria-label="'+esc(name)+'，'+(unit==='基点'?'百分比':unit)+'" min="'+numeric(f,lo)+'" max="'+numeric(f,hi)+'" value="'+numeric(f,v)+'" step="'+numeric(f,inc)+'">'+(unit==='基点'?'%':unit)+'</span></div>';
      return '<div class="labField"><label for="'+label+'">'+esc(name)+'</label>'+control+
        (!words?'<span class="labLimits">'+numeric(f,lo)+' 到 '+numeric(f,hi)+(unit==='基点'?'%，每次 0.01 个百分点':' '+unit+(inc===1?'':'，每次 '+inc+' '+unit))+'</span>':'')+'</div>'
    })
  }
  function show(id,query){
    if(id===undefined||id==='stage')return directory(query);
    const row=rows.find(r=>r.id===id);
    if(!row)throw Error('没有找到这道推演。');
    const f=films[+id-1],stage=stageOf(row);
    const values=query===undefined?row.initial.slice():/^[0-9]+(?:,[0-9]+){0,2}$/.test(query)&&query.length<=20?query.split(',').map(Number):null;
    if(!valid(row,values))throw Error('这组条件超出了题设范围，请从动手推演目录重新进入。');
    const previous=rows[+id-2],next=rows[+id];
    const move='<nav class="stageNext labMove" aria-label="切换推演">'+(previous?btn(url(previous),'第 '+previous.id+' 集','chevron-left','sm'):'<span></span>')+
      btn('#learn','按顺序学','route','sm')+(next?btn(url(next),'第 '+next.id+' 集','chevron-right','soft sm'):btn('#lab','全部推演','list-video','soft sm'))+'</nav>';
    const source='<div class="line labBack">'+jumpBack(row)+page(row)+href('#film/'+id,'回第 '+id+' 集')+'</div>';
    main.innerHTML='<nav class="line crumbs" aria-label="位置">'+href('#lab','动手推演')+icon('chevron-right',16)+
      href('#lab/stage/'+stage,stages[stage-1].name)+icon('chevron-right',16)+'<span>第 '+id+' 集</span></nav>'+
      '<header class="labTitle"><p class="eyebrow">'+esc(f.title)+' · 选学</p><h1>'+esc(row.title)+'</h1></header>'+
      '<div class="labLayout"><div class="card labInputs"><div class="pair"><h2>这次的条件</h2>'+
      '<button class="link" data-lab-reset>'+icon('rotate-ccw',16)+'恢复原题</button></div>'+
      '<p class="labScenario">'+esc(row.condition)+'</p><div class="labFields">'+form(row,values)+'</div>'+
      '<div class="labTrial"><p>'+esc(row.trial[0])+'</p><button type="button" class="btn sm soft" data-lab-trial>'+icon('repeat',15)+'试这组条件</button></div></div>'+
      '<div class="labRight"><section class="card labQuestion" aria-labelledby="labPrompt"><p class="eyebrow">先作判断 · 选一项</p>'+
      '<p class="labValues"></p><h2 id="labPrompt" aria-live="polite" tabindex="-1"></h2><div class="labOptions"></div><div class="labHelp" role="status"></div>'+
      '</section><div id="labAnswer"></div></div></div>'+source+move;
    const choices=$('.labOptions'),prompt=$('#labPrompt'),help=$('.labHelp'),output=$('#labAnswer');
    const fieldNodes=all('[data-lab-field]'),numbers=all('[data-lab-number]');
    const setControls=()=>{
      for(const [i,el]of fieldNodes.entries()){
        el.value=String(values[i]);
        if(!row.fields[i][6])el.setAttribute('aria-valuetext',display(row.fields[i],values[i]))
      }
      for(const el of numbers){
        const j=+el.dataset.labNumber;
        el.value=String(numeric(row.fields[j],values[j]));el.removeAttribute('aria-invalid')
      }
    };
    const text=vals=>description(row,vals).join('　·　');
    let current,answered=false;
    function pending(message=''){
      movie.destroy();output.replaceChildren();answered=false;
      current=build(row,values,index);
      help.textContent=message;
      prompt.textContent=current.prompt;
      $('.labValues').textContent=text(values);
      choices.innerHTML=join(current.choices,(s,j)=>'<button type="button" class="labPick" data-lab-pick="'+j+'"><span>'+letters[j]+'</span><b>'+esc(s)+'</b></button>');
      const invalid=numbers.some(el=>el.getAttribute('aria-invalid')==='true');
      if(invalid){
        $('.labValues').textContent='正在调整条件…';
        help.textContent='请按各输入框下方的范围和步长填写。';
        all('.labPick').forEach(el=>el.disabled=true)
      }
      $('[data-lab-trial]').disabled=!invalid&&equal(values,row.trial[1]);
      $('[data-lab-reset]').disabled=!invalid&&equal(values,row.initial)&&!message
    }
    function respond(j){
      if(answered||!choices.children[j]||choices.children[j].disabled)return;
      answered=true;
      const last=book().labs[id],compare=last&&!equal(last.values,values)?build(row,last.values,index):null;
      const {steps,answer,tip,verdict,film}=current,correct=answer===j;
      book().labs[id]={values:values.slice(),pick:j};save();
      all('.labPick').forEach((el,i)=>{
        el.disabled=true;
        if(i===answer||i===j){
          el.classList.add(i===answer?'right':'missed');
          const tag=document.createElement('small');tag.textContent=i===answer?correct?'选对了':'正确答案':'你的选择';el.append(tag)
        }
      });
      help.textContent='已记录本次判断。可以改动题目条件再试。';
      $('[data-lab-reset]').disabled=false;
      output.innerHTML='<div class="labReveal" tabindex="-1"><div class="labFeedback'+(correct?'':' rethink')+'">'+
        '<p>'+icon(correct?'circle-check':'lightbulb',20)+(correct?'判断正确':'再看一步')+' · '+letters[answer]+'　'+esc(current.choices[answer])+'</p>'+
        '<h2>'+esc(verdict)+'</h2><p class="muted">'+esc(text(values))+'</p></div>'+
        movie.view(film,'动手推演')+'</div>'+
        '<section class="card labDetails"><div class="pair"><h2>三步看明白</h2><a class="link" href="'+resultURL(row,values)+'">用相同条件重做</a></div>'+
        join(steps,(s,k)=>'<section class="conceptExplanation"><button data-lens-step="'+k+'"><span class="num">0'+(k+1)+'</span><b>'+esc(s.title)+'</b>'+icon('circle-play',17)+'</button>'+
          '<p>'+esc(s.cause)+'</p><p>'+esc(s.caption)+'</p><div class="line"><button class="link" data-case-figure="'+k+'">停在这张图</button></div></section>')+
        '<div class="labTake"><b>记住判断依据</b><p>'+esc(tip)+'</p></div>'+
        (compare?'<section class="labCompare"><h3>两次判断放在一起</h3><div><b>上次</b><p class="muted">'+esc(text(last.values))+'</p><p>'+esc(compare.verdict)+'</p></div>'+
          '<div><b>本次</b><p class="muted">'+esc(text(values))+'</p><p>'+esc(verdict)+'</p></div></section>':'')+
        '<div class="line labActions"><button data-lab-again class="btn soft sm">'+icon('repeat',16)+'改条件再试</button>'+
          btn('#learn','接着学','route','sm')+href('#lab','全部推演')+'</div></section>';
      $('[data-lab-again]').onclick=()=>{
        pending('改一个条件，先猜结果会不会变。');
        fieldNodes[0].focus({preventScroll:true});$('.labInputs').scrollIntoView({block:'start'})
      };
      movie.mount({r:current,art:window.LabArt,complete:()=>{},auto:!reduce&&!document.hidden});
      const top=$('.labReveal');top.focus({preventScroll:true});top.scrollIntoView({block:'start'})
    }
    choices.onclick=e=>{const node=e.target.closest('[data-lab-pick]');if(node)respond(+node.dataset.labPick)};
    function choose(preset){
      values.splice(0,values.length,...preset);setControls();pending('已更新本次条件。');
      prompt.focus({preventScroll:true});
      $('.labQuestion').scrollIntoView({block:'nearest'})
    }
    $('[data-lab-reset]').onclick=()=>choose(row.initial);
    $('[data-lab-trial]').onclick=()=>choose(row.trial[1]);
    for(const [i,el]of fieldNodes.entries()){
      const apply=()=>{
        const choice=values.slice();choice[i]=Number(el.value);
        if(!valid(row,choice)){setControls();return}
        if(choice[i]===values[i]&&!numbers.some(n=>n.hasAttribute('aria-invalid')))return;
        values[i]=choice[i];setControls();pending()
      };
      el.oninput=apply;el.onchange=apply
    }
    for(const el of numbers){
      const i=+el.dataset.labNumber,f=row.fields[i];
      el.oninput=()=>{
        const next=values.slice(),n=el.valueAsNumber*(f[1]==='基点'?100:1);
        next[i]=Math.round(n);
        if(!valid(row,next)||Math.abs(n-next[i])>1e-6){
          el.setAttribute('aria-invalid','true');pending();return
        }
        el.removeAttribute('aria-invalid');values[i]=next[i];
        const field=fieldNodes[i];field.value=String(values[i]);field.setAttribute('aria-valuetext',display(f,values[i]));
        pending()
      };
      el.onchange=el.oninput;
      el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!el.hasAttribute('aria-invalid'))choices.firstElementChild?.focus()}}
    }
    pending();return '动手推演 · '+row.title
  }
  return {show,stageLink,lesson,search,record,destroy:movie.destroy,pause:movie.pause}
}
window.RouteLabPlayer={init,read}
})();
