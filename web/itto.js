'use strict';
const ittoLabels=['输入','工具与技术','输出'];
const processInfo=i=>{
 const p=processText[i],t=processTables[i],bk=books.pm[+p[0]-1],start=bk.pages[+t.section.split('.')[1]-1];
 return {...t,p,bk,start,caption:'表 '+t.table+' · 第 '+t.page+' 页',lesson:'第 '+t.section+' 节 · 第 '+start+' 页起'}
};
const ittoTitle='49 个过程 · 输入、工具与技术、输出';
const ittoIntro='按第 4 版第 8–17 章的过程汇总表整理一级条目。括号里的“更新”表示修改已有文件。输入中的子计划、基准、登记册和工具的具体做法，可回到相应小节展开。页码为印刷页码，本地教材 PDF 阅读器页码加 15。';
function ittoRef(i){
 const x=processInfo(i);
 return x.caption+' · PDF 第 '+(x.page+15)+' 页　｜　'+x.lesson
}
function ittoMarkdown(i){
 const x=processInfo(i);
 return '**教材总表**　'+ittoRef(i)+'\n\n'+x.columns.map((list,j)=>'- '+ittoLabels[j]+'（'+list.length+'）　'+list.join(' / ')).join('\n')+'\n\n'+(ittoNotes[i]?'**辨析**　'+ittoNotes[i]+'\n\n':'')
}
function ittoLibrary(){
 return '# '+ittoTitle+'\n\n'+ittoIntro+'\n\n先用纸遮住一列，按括号中的数目默写，再看条目与应用。以“核实的可交付成果”为例，在控制质量的输出和确认范围的输入各出现一次。记清这两个位置，就能分辨验收与核实。\n\n'+
  uniq(processText.map(p=>p[0])).map(n=>'## 第 '+n+' 章　'+books.pm[+n-1].name+'\n\n'+
   processTables.filter(t=>processText[t.i][0]===n).map(({i})=>{
    const p=processText[i];return '### '+pad(i+1)+' '+p[2]+' · '+p[1]+'过程组\n\n'+ittoMarkdown(i)+'**应用**　'+p[6]+'\n\n'
   }).join('')).join('')+
 '## 反查文件与记录\n\n以下只列在本表按同一名称单列的输入与输出。某一项进入“项目文件”或“项目管理计划”后，明细可能不会再在总表中单独列出。\n\n'+
 paperTable([['名称','输出它的过程','以它为输入的过程'],...ittoBridges().map(x=>[x.name,x.from.map(i=>processText[i][2]).join('、'),x.to.map(i=>processText[i][2]).join('、')])])
}
actions.exportItto=()=>download('49个过程总表.md',ittoLibrary());
function ittoBridges(){
 const rows=(name,j)=>processTables.filter(t=>t.columns[j].includes(name)).map(t=>t.i);
 return uniq(processTables.flatMap(t=>t.columns[2])).map(name=>({name,from:rows(name,2),to:rows(name,0)})).filter(row=>row.to.length)
}
function ittoCompact(i){
 const x=processInfo(i);
 return `<details class="ittoCompact"><summary>教材总表 · 第 ${x.page} 页 ${I('chevron-down',16)}</summary>
 <div class="ittoIn">${x.columns.map((ls,j)=>`<p><strong>${ittoLabels[j]}（${ls.length}）</strong>　${ls.join(' / ')}</p>`).join('')}
 <p class="muted">${ittoRef(i)}</p>${ittoNotes[i]?`<p>${ittoNotes[i]}</p>`:''}
 ${href('itto/pr'+i,'分列默写与前后关联 '+I('chevron-right',16),'link')}</div></details>`
}
function ittoResult(){
 const group=state.ittoArea||'',field=state.ittoField||'',s=(state.ittoQuery||'').trim();
 const cols=itta=>itta.columns.map((c,j)=>[j,c.filter(w=>!s||match(w,s))]).filter(([j,list])=>list.length&&(!field||String(j)===field));
 const matches=processTables.filter(t=>{
  const p=processText[t.i];
  if(group&&group!==p[0])return false;
  return !s||cols(t).length||(!field&&match(p.slice(1,3).join(' '),s))
 });
 return `<div class="row between ittoCount" role="status"><small>匹配 ${matches.length} 个过程</small><button class="minor" data-act="ittoReset">清空筛选</button></div>`+(matches.length?`<section class="panel ittoResults">
 ${matches.map(t=>{
  const x=processInfo(t.i),p=x.p;
  return href('itto/pr'+t.i,`<div><small>${x.bk.name} · ${p[1]} · 第 ${x.page} 页</small><b>${p[2]}</b></div><div>${cols(t).map(([j,z])=>`<span><em>${ittoLabels[j]}</em>${s||field?z.join(' / '):z.length+' 项'}</span>`).join('')}</div>${I('chevron-right',15)}`,'ittoHit')
 }).join('')}</section>`:empty('教材汇总表中没有这项记录。可改用更短的词，或使用全局搜索查找具体做法。'))
}
function ittoSearch(){
 const terms=['核实的可交付成果','工作绩效数据','工作绩效信息','工作绩效报告','变更请求','立项管理文件'];
 return `<section class="panel ittoBox"><h2>按名称反查过程</h2><p class="desc">按一级条目检索。搜索“可交付成果”可以一起看到核实前、核实后和验收后的去向。</p>
 <div class="filterBar">${queryBox('ittoQuery','查过程、文件、工具或技术')}${select('ittoField',[['','全部列'],...ittoLabels.map((t,i)=>[String(i),t])],state.ittoField||'','筛选位置')}${select('ittoArea',[['','全部知识领域'],...uniq(processText.map(p=>p[0])).map(n=>[n,books.pm[+n-1].name])],state.ittoArea||'','选择知识领域')}</div>
 <div class="buttons">${terms.map(t=>`<button class="minor" data-act="ittoExample" data-id="${t}">${t}</button>`).join('')}</div></section>
 <div id="filtered">${ittoResult()}</div>`
}
actions.ittoExample=id=>{state.ittoArea=state.ittoField='';state.ittoQuery=id||'';render(false)};
actions.ittoReset=()=>actions.ittoExample('');
function ittoDetail(i){
 const x=processInfo(i),p=x.p,bridges=ittoBridges().filter(r=>r.from.includes(i)||r.to.includes(i));
 const item=j=>href('itto/pr'+j,processText[j][2],'link');
 return crumb('itto','49 个过程')+heading(p[2],x.bk.name+' · '+p[1]+'过程组 · '+ittoRef(i),href('notes/pm'+p[0],I('book-open',16)+' 章节讲义','btn'))+`<div class="stack">
 ${pmBridge(+p[0],x.section)}<div class="buttons">${href(pmWeave.procPath(pmWeave.nOf(i+1)),'分项讲义与练习','btn primary small')}${href(pmWeave.viewPath(pmWeave.nOf(i+1)),I('circle-play',16)+' 过程动画','btn small')}${href('major/process/term','查条目','minor')}</div><section class="panel ittoPractice"><div class="row between"><h2>分列默写</h2><button class="minor" data-act="ittoReveal" aria-pressed="false">全部展开</button></div>
 <p class="desc">${p[6]} 试着按数量写出每列条目，然后分别展开核对。这里的草稿仅供本次练习，记忆进度在日常默写中记录。</p>
 <div class="ittoCols">${x.columns.map((list,j)=>`<div><label for="col-${j}">${ittoLabels[j]} <small>${list.length} 项</small></label>
 <textarea id="col-${j}" rows="4" maxlength="1500" placeholder="试写${ittoLabels[j]}…" spellcheck="false"></textarea>
 <details data-ito="${j}"><summary>核对${ittoLabels[j]} ${I('chevron-down',15)}</summary>
 <ol>${list.map(s=>`<li>${s}</li>`).join('')}</ol></details></div>`).join('')}</div>
 ${ittoNotes[i]?`<p class="desc"><b>辨析</b>　${ittoNotes[i]}</p>`:''}
 </section>
 ${bridges.length?`<section class="panel"><h2>前后关联</h2><p class="desc">同名条目在汇总表中的去向。实际过程可迭代，表中归入项目文件或管理计划的明细不逐一列出。</p>
 ${bridges.map(r=>{
  const before=r.to.includes(i),all=(before?r.from:r.to).filter(j=>j!==i);
  return `<div class="ittoBridge"><b>${r.name}</b><small>${before?'来自以下过程':'作为以下过程的输入'}</small><div class="buttons">${all.map(item).join('')}</div></div>`
 }).join('')}</section>`:''}
 <div class="row between ittoNav">${i>0?href('itto/pr'+(i-1),I('chevron-left',16)+processText[i-1][2],'btn small'):'<span></span>'}
 ${href('recall/pr'+i,I('brain',16)+' 日常默写','btn primary small')}
 ${i<48?href('itto/pr'+(i+1),processText[i+1][2]+I('chevron-right',16),'btn small'):'<span></span>'}</div>
 </div>`
}
actions.ittoReveal=(_,el)=>{
 const a=$$('details[data-ito]'),open=a.some(d=>!d.open);
 for(const d of a)d.open=open;
 el.setAttribute('aria-pressed',String(open));el.textContent=open?'全部收起':'全部展开'
};
document.addEventListener?.('toggle',e=>{
 if(e.target?.matches?.('details[data-ito]')){
  const el=$('[data-act=ittoReveal]');if(!el)return;
  const open=$$('details[data-ito]').every(d=>d.open);
  el.setAttribute('aria-pressed',String(open));el.textContent=open?'全部收起':'全部展开'
 }
},true);
views.itto=()=>{
 if(track!=='pm')return views.courses();
 if(/^pr\d+$/.test(params[0]||'')){
  const i=+params[0].slice(2);if(processTables[i])return ittoDetail(i)
 }
 return crumb('courses','课程讲义')+heading('49 个管理过程','第 4 版 · '+ittoTitle.split(' · ')[1],`<button class="btn" data-act="exportItto">${I('download',16)} 导出总表</button>`)+href('major/process','过程拆解 · 49 节课与 667 条练习','btn small')+ittoSearch()+`<div class="ittoMatrix">${processMatrix(true)}<p class="desc">${ittoIntro}</p></div>`
};
