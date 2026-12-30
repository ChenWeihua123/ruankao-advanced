/* 阶段实作。计算和选择由浏览器核对，项目文稿由学员根据要点自评。 */
(function(host){
'use strict';
const tasks=host.RoutePractice;
const blank=()=>({values:[],text:'',review:false,checked:[]});
const clean=(entry,task)=>{
  if(!entry||!task)return blank();
  const text=typeof entry.text==='string'?entry.text.slice(0,1800):'';
  const review=!!entry.review;
  return {text,review,values:task.checks.map((q,i)=>typeof entry.values?.[i]==='string'?entry.values[i].slice(0,24):''),
    checked:task.rubric.map((q,i)=>review&&!!text.trim()&&entry.checked?.[i]===true)}
};
const read=raw=>{
  const out={};
  for(const [i,t]of tasks.entries())if(raw?.[i+1])out[i+1]=clean(raw[i+1],t);
  return out
};
function passes(q,v){
  if(Array.isArray(q[2]))return String(q[1])===v;
  const s=String(v??'').trim().normalize('NFKC').replace(/[−–﹣]/g,'-').replace(/\s/g,'');
  const value=q[2]&&s.endsWith(q[2])?s.slice(0,-q[2].length):s;
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value))return false;
  return Math.abs(Number(value)-q[1])<1e-7
}
function done(t,r){
  return !!(r?.review&&r.text.trim()&&t.rubric.every((s,i)=>r.checked[i])&&t.checks.every((q,i)=>passes(q,r.values[i])))
}
const show=(q,v)=>Array.isArray(q[2])?q[2][v]||'未作答':v||'未作答';
const count=book=>tasks.filter((t,i)=>done(t,book?.[i+1])).length;
const htmlSafe=s=>String(s).replace(/[\\[\]<>*_~|#]/g,'\\$&');
function documentText(book,base){
  const md=['# 小约的项目课 · 三馆实作手册','','姓名　____________　　　日期　____________','',
    '这份手册中的数字是独立练习条件。先完成每一页的判断和小结，再对照文末的参考解法。',''];
  for(const [idx,t] of tasks.entries()){
    const n=idx+1,r=clean(book?.[n],t);
    md.push('## '+n+'　'+t.sheet+' · '+t.title,'','[回到阶段实作]('+base+'#practice/'+n+')','',t.intro,'');
    t.rows.forEach((row,i)=>{md.push('| '+row.join(' | ')+' |');if(!i)md.push('| '+row.map(()=>'---').join(' | ')+' |')});
    md.push('');
    for(const [i,q]of t.checks.entries()){
      md.push((i+1)+'. '+q[0]+(Array.isArray(q[2])?'　'+q[2].map((w,j)=>'ABC'[j]+'. '+w).join('　'):'　'+q[2]),'','   我的答案　'+(r.values[i]?htmlSafe(show(q,r.values[i])):'__________'),'')
    }
    md.push('### 我的'+t.sheet,'',t.brief,'',r.text?htmlSafe(r.text).split('\n').map(s=>'> '+s).join('\n'):'______________________________\n\n______________________________','',
      ...t.rubric.map((l,i)=>'- ['+(r.checked[i]?'x':' ')+'] '+l),'','换个条件再想想。'+t.transfer,'');
  }
  md.push('## 参考解法与回看入口','');
  for(const [i,t]of tasks.entries()){
    md.push('### '+(i+1)+'　'+t.sheet,'');
    for(const [j,q]of t.checks.entries()){
      const ans=Array.isArray(q[2])?q[2][q[1]]:q[1]+q[2];
      md.push((j+1)+'. '+ans+'。'+q[3]+' [回看 '+q[4]+']('+base+'#unit/'+q[4]+')','');
    }
    md.push('**参考文稿**　'+t.model,'','**条件变化**　'+t.note,'')
  }
  return md.join('\n');
}
function init({main,book,save,icon,btn,esc,join,href,bar,heading,stages,films,unit,clock,pad,afterWork}){
  const pieces=n=>films.filter(f=>f.stage===n);
  const progress=n=>book()[n]||blank();
  const url=n=>'#practice/'+n;
  function pill(n,small=false){
    const t=tasks[n-1];if(!t)return '';
    const r=progress(n),ok=done(t,r),status=ok?'实作已完成':r.review?'继续订正':r.text||r.values.some(Boolean)?'继续实作':'做阶段实作';
    return '<a class="deskEntry'+(small?' compact':'')+(ok?' complete':'')+'" href="'+url(n)+'"><span class="deskIcon">'+icon(ok?'badge-check':'clipboard-check',23)+'</span><span><small>'+esc(status)+' · '+t.checks.length+' 个判断与计算</small><b>'+esc(t.title)+'</b></span>'+icon('chevron-right',19)+'</a>'
  }
  function download(){
    const a=document.createElement('a'),blob=new Blob([documentText(book(),'https://zhixu-pm-route.lattercroft2.chatgpt.site/')],{type:'text/markdown;charset=utf-8'});
    const address=URL.createObjectURL(blob);
    a.href=address;a.download='小约的项目课-三馆实作手册.md';a.click();setTimeout(()=>URL.revokeObjectURL(address),2500)
  }
  function nav(n){
    return '<nav class="line crumbs" aria-label="位置"><a href="#route">学习路线</a>'+icon('chevron-right',15)+
      (n?'<a href="#practice">阶段实作</a>'+icon('chevron-right',15)+'<span>'+esc(stages[n-1].name)+'</span>':'<span>阶段实作</span>')+'</nav>'
  }
  function list(){
    const doneCount=count(book());
    main.innerHTML=nav(0)+heading('三馆实作手册','看完一个阶段，替团队做一次决定。10 份短记录合在一起，就是你自己的项目复盘。')+
      '<section class="card pad workIntro"><div><h2>已完成 '+doneCount+' / 10 份</h2>'+bar(doneCount,10)+'</div>'+'<a class="btn" href="workbook.pdf" download="小约的项目课-学习手册.pdf">'+icon('file-down')+'下载学习手册 PDF</a>'+'<button type="button" class="btn" id="downloadDesk">'+icon('download')+'导出实作记录</button></section>'+
      '<div class="workGrid">'+join(tasks,(t,i)=>'<section class="card pad"><div class="boxhead"><h3><span class="num">'+pad(i+1)+'</span>'+esc(t.sheet)+'</h3>'+href('#stage/'+(i+1),'回到视频')+'</div><p>'+esc(stages[i].name)+' · 第 '+pieces(i+1)[0].id+'–'+pieces(i+1).at(-1).id+' 集</p>'+pill(i+1)+'</section>')+'</div>'+
      '<p class="deskHint">实作与观看记录分别统计。实作稿会保存在当前浏览器，也会随学习记录备份。导出的 Markdown 手册包含题目、你的作答和文末参考解法。</p>';
    main.querySelector('#downloadDesk').onclick=download
  }
  function page(n){
    const t=tasks[n-1],r=progress(n);
    if(!t||!Number.isInteger(n))return list();
    const g=pieces(n),next=n<10?g.at(-1).id*1+1:76;
    const table='<div class="dataWrap"><table class="given"><caption>本题条件</caption><thead><tr>'+join(t.rows[0],c=>'<th scope="col">'+esc(c)+'</th>')+'</tr></thead><tbody>'+
      join(t.rows.slice(1),row=>'<tr><th scope="row">'+esc(row[0])+'</th>'+join(row.slice(1),c=>'<td>'+esc(c)+'</td>')+'</tr>')+'</tbody></table></div>';
    function question(q,index){
      const name='answer'+index;
      const options=Array.isArray(q[2]);
      const input=options?'<div class="deskOptions">'+join(q[2],(s,i)=>'<label><input name="'+name+'" type="radio" value="'+i+'"'+(r.values[index]===String(i)?' checked':'')+'><span>'+esc(s)+'</span></label>')+'</div>':
      '<div class="deskInput"><input aria-label="第 '+(index+1)+' 题'+(q[2]?'，单位'+q[2]:'')+'" name="'+name+'" maxlength="24" autocomplete="off" type="text"'+(q[1]>=0?' inputmode="decimal"':'')+' value="'+esc(r.values[index])+'" placeholder="填写数值"><span>'+esc(q[2])+'</span></div>';
      return '<fieldset><legend><span class="num">'+(index+1)+'</span>'+esc(q[0])+'</legend>'+input+'<div id="help'+index+'" class="deskWhy" hidden></div></fieldset>'
    }
    main.innerHTML=nav(n)+'<div class="workTitle"><div><p class="eyebrow">阶段 '+pad(n)+' · '+esc(t.sheet)+'</p><h1>'+esc(t.title)+'</h1></div>'+btn('#stage/'+n,'回到第 '+g[0].id+'–'+g.at(-1).id+' 集','list-video','sm')+'</div>'+
      '<div class="deskLayout"><section class="card pad deskCase"><h2>现场记录</h2><p>'+esc(t.intro)+'</p>'+table+
      '<p class="micro">本题用独立数据练习，条件以本页为准。</p><div class="deskProgress"><h3 id="deskState"></h3><p id="deskNote" class="muted"></p></div></section>'+
      '<form class="card pad workForm"><h2>先作判断</h2>'+join(t.checks,question)+
      '<label for="memo" class="deskBrief"><b>写下你的'+esc(t.sheet)+'</b><span>'+esc(t.brief)+'</span></label>'+
      '<textarea maxlength="1800" rows="6" placeholder="写下结论、依据和行动。可分行记录。" id="memo">'+esc(r.text)+'</textarea>'+
      '<div class="boxhead"><span class="micro">输入后自动保存在本机</span><button type="submit" class="btn primary">'+icon('list-checks')+'核对并查看解法</button></div>'+
      '<div id="deskReview" hidden><h3 tabindex="-1" id="feedback" role="status"></h3><h2>对照参考文稿</h2><p>'+esc(t.model)+'</p><p class="muted">逐条对照自己的记录，勾选已写清的部分。文字由你自评。</p>'+
      '<div class="rubric">'+join(t.rubric,(s,i)=>'<label><input type="checkbox" name="rubric'+i+'" '+(r.checked[i]?'checked':'')+'><span>'+esc(s)+'</span></label>')+'</div>'+
      '<details><summary>'+esc(t.transfer)+'</summary><p>'+esc(t.note)+'</p></details><div class="line">'+btn('#practice','全部实作','notebook-pen')+'<button type="button" class="btn" id="downloadDesk">'+icon('download')+'导出手册</button></div></div></form></div>'+
      '<nav class="stageNext" aria-label="下一步">'+btn('#review/'+n,'查看复习清单','list-checks')+'<span id="deskContinue"></span></nav>';
    const query=s=>main.querySelector(s),form=query('.workForm');
    let previous;
    const setProgress=()=>{
      const ok=done(t,r),filled=r.values.filter(v=>v?.trim()).length;
      query('#deskState').textContent=ok?'本阶段实作已完成':'已作答 '+filled+' / '+t.checks.length+' 题';
      query('#deskNote').textContent=ok?'已保存到三馆实作手册。':!r.review?'做完判断，写一段说明，再展开解法。':'核对正确答案，补全说明后逐项自评。';
      query('.deskProgress').classList.toggle('complete',ok);
      if(previous!==ok){
        query('#deskContinue').innerHTML=ok&&afterWork?afterWork():
          btn('#film/'+pad(next),n===10?'选学 · 职业判断与英语':'进入第 '+pad(next)+' 集','arrow-right','primary');
        previous=ok
      }
      if(r.review)query('#feedback').textContent='答对 '+t.checks.filter((q,i)=>passes(q,r.values[i])).length+' / '+t.checks.length+' 题 · 要点自评 '+r.checked.filter(Boolean).length+' / 3';
    };
    const feedback=()=>{
      query('#deskReview').hidden=!r.review;
      if(r.review)t.checks.forEach((q,i)=>{
        const right=passes(q,r.values[i]),u=unit(q[4]);
        const help=query('#help'+i);
        const correct=Array.isArray(q[2])?q[2][q[1]]:q[1]+q[2];
        help.hidden=false;help.classList.toggle('right',right);
        help.innerHTML='<b>'+(right?'答对了':r.values[i]?.trim()?'再想一想':'尚未作答')+'</b><p>'+(right?'':'参考答案为“'+esc(correct)+'”。')+esc(q[3])+'</p>'+
          '<a class="link" href="#unit/'+esc(q[4])+'">'+icon('circle-play',16)+'回看第 '+u.film+' 集 '+clock(u.at)+' · '+esc(u.name)+'</a>'
      });
      setProgress()
    };
    function sync(){
      t.checks.forEach((q,i)=>{r.values[i]=form.elements.namedItem('answer'+i).value||'';});
      r.text=query('#memo').value;
      r.checked=t.rubric.map((q,i)=>{
        const check=form.elements.namedItem('rubric'+i);
        if(!r.text.trim())check.checked=false;
        check.disabled=!r.text.trim();
        return check.checked
      });
      book()[n]=r;save();setProgress();
    }
    form.addEventListener('input',e=>{
      sync();
      if(r.review&&e.target.name.startsWith('answer'))feedback()
    });
    form.addEventListener('change',e=>{if(e.target.matches('input[type=radio],input[type=checkbox]')){sync();if(r.review)feedback()}});
    form.addEventListener('submit',e=>{
      e.preventDefault();r.review=true;sync();feedback();
      const bad=query('.deskWhy:not(.right)');const pos=bad?.closest('fieldset')||query('#feedback');
      if(bad)bad.setAttribute('tabindex','-1');
      (bad||pos).focus({preventScroll:true});pos.scrollIntoView({block:'center'})
    });
    query('#downloadDesk').onclick=download;
    for(let i=0;i<t.rubric.length;i++)form.elements.namedItem('rubric'+i).disabled=!r.text.trim();
    feedback()
  }
  return {pill,list,page}
}
host.RouteNotebook={read,init,count,documentText,completed:(n,book)=>!!tasks[n-1]&&done(tasks[n-1],book?.[n])};
})(typeof window==='undefined'?globalThis:window);
