'use strict';
const bookletTOC={plan:'30 天学习计划',frame:'全书框架',lesson:'精炼讲义',process:'49 个管理过程',figures:'图表与推导',cross:'项目串讲',focus:'高频清单与审题',mcq:'综合知识自测',sheet:'综合知识答题卡',case:'多问案例实战',num:'计算专练',word:'理论默写纸',write:'论文提纲与项目卡',mcqA:'综合自测答案',caseA:'案例参考要点',numA:'计算分步解析',wordA:'默写参考要点'};
function printLink(k=track,label='下载练习册',cls='btn',pg=0){
 const b=booklets[k],name=trackInfo[k].name;
 return `<a class="${cls}" href="print/${k}.pdf${pg?'#page='+pg:''}" ${pg?'target="_blank" rel="noopener"':'download="'+name+'-核心讲义与实战练习册.pdf"'}>${I(pg?'external-link':'download',16)} ${label}</a>`
}
function workbookTOC(){
 const b=booklets[track],entries=Object.entries(bookletTOC).filter(([k])=>b.toc[k]);
 return `<section class="panel"><div class="row between"><h2>按章节打印</h2><small>点击章节，在新标签页查看 PDF</small></div>
 <div class="printContents">${entries.map(([key,name],i)=>{
 const start=b.toc[key],last=(b.toc[entries[i+1]?.[0]]||b.pages+1)-1;
 return `<a href="print/${track}.pdf#page=${start}" target="_blank" rel="noopener"><span>${name}</span><small>${start}${last===start?'':'–'+last} 页</small>${I('chevron-right',15)}</a>`
 }).join('')}</div><p class="desc">纸质练习册的页码从封面算起。有些阅读器会忽略跳页参数，可以手动输入页码。</p></section>`
}
function batchCard(){
 const b=booklets[track],input=db.bookInput||Array(15).fill('');
 return `<section class="panel paperEntry" id="paperEntry">
 <div class="row between"><h2>录入纸质答题卡</h2><span id="bookTotal" class="tag blue">已答 ${readCount(input)} / 75</span></div>
 <p class="desc">按本册第 ${b.toc.mcq}–${b.toc.sheet-1} 页的固定题序，每行填 5 个字母 A–D。跳过的题用短横线 - 占位。整行留空视为 5 题未答。也可以在第一格粘贴整张答卷。</p>
 <div class="bookFields">${input.map((v,i)=>`<label><span>${pad(i*5+1)}–${pad(i*5+5)}</span><input type="text" autocapitalize="characters" spellcheck="false" aria-label="第 ${i*5+1} 至 ${i*5+5} 题" autocomplete="off" placeholder="${i?'·····':'AC-DB'}" value="${esc(v)}" data-book="${i}"></label>`).join('')}</div>
 <small id="bookInputHint" role="status">按纸质题序保存，支持小写或全角字母。</small>
 <div class="buttons footerRow"><button class="btn primary" data-act="checkPaperInput">核对并交卷</button>${printLink(track,"单独打印答题卡","minor",b.toc.sheet)}<button class="minor" data-act="clearPaperInput">清空录入</button></div>
 </section>`
}
function readCount(a){return a.join('').replaceAll('-','').length}
function savedPaperOrder(s,k=track){return s.order.length===booklets[k].paper.length&&s.order.every((x,j)=>x===booklets[k].paper[j])}
function worksheetMath(){
 const b=booklets[track];
 return `<section class="panel"><div class="row between"><h2>按纸质题号重算</h2>${href('math','全部题型 '+I('chevron-right',14),'minor')}</div><p class="desc">与印刷题的条件和数值相同。在线填写后查看推导和单位。</p>
 <div class="printContents">${b.math.map((id,i)=>href('number/'+id,`<span>${pad(i+1)}　${trackCalc.find(x=>x.id===id.split('_')[1]).name}</span><small>第 ${b.toc.num+i} 页</small>${I('chevron-right',15)}`)).join('')}</div></section>`
}
views.workbook=()=>{
 const b=booklets[track],tab=['entry','math'].includes(params[0])?params[0]:'book';
 const rounds=db.history.filter(x=>savedPaperOrder(x));
 return heading('打印与批改',info.name+' · A4 练习册 · 答案集中在书末',printLink(track,'下载 PDF · '+(b.size/1048576).toFixed(1)+' MB','btn primary'))+
 tabs([['book','练习册目录'],['entry','纸质答题卡'],['math','计算题核对']],tab,'workTab')+
 `<div class="stack booklet">${tab==='entry'?batchCard()+`<section class="panel"><h2>纸质卷记录</h2>${rounds.length?rounds.map(x=>href('test/report/'+x.end,`<span>${new Date(x.end).toLocaleString('zh-CN',{hour12:false})}　·　${mockHits(x)} / 75 分</span> ${I('chevron-right',15)}`,'lineLink')).join(''):'<p class="desc">交卷后可查看逐题解析和错题分布。记录与综合自测一起保留最近 30 份。</p>'}</section>`:tab==='math'?worksheetMath():
 `<section class="panel printHero"><div><div class="row">${tag(b.pages+' 页','blue')} ${tag('个人学习版')}</div><h2>核心讲义与实战练习册</h2>
 <p class="desc">${lessonList.length} 篇讲义、${crossList().length} 节项目串讲，以及 75 道单选、12 组案例、${trackCalc.length} 类计算题和 ${cards.length} 道默写练习。附题目书签和在线练习链接。</p>
 <div class="buttons">${printLink(track,'在线查看','btn',1)}<button data-set="workTab" data-val="entry" class="btn flat">录入答案</button>${!db.mock?mockAction('print','flat','按本册题序作答'):''}</div></div>
 <img src="media/${track}.svg" alt=""></section>${track==='pm'?pmPrintBridge():''}${workbookTOC()}`}</div>`
};
actions.workEntry=()=>go('workbook/entry');
function bookUpdate(){
 const fields=$$('[data-book]');if(!fields.length)return;
 db.bookInput=fields.map(e=>e.value);
 $('#bookTotal').textContent='已答 '+readCount(db.bookInput)+' / 75';
 save();
 $('#bookInputHint').textContent=saveProblem?'浏览器空间不足，暂时无法保存。':'已保留当前录入。只统计本次提交的答案。';
}
function bindBook(){
 const fields=$$('[data-book]');if(!fields.length)return;
 fields.forEach((el,i)=>{
  el.addEventListener('input',e=>{
   const raw=el.value.normalize('NFKC').toUpperCase().replace(/[\s,，、]/g,'').replace(/[—–_]/g,'-');
   const before=db.bookInput?.[i]||'';
   if(/[^ABCD-]/.test(raw)||(raw.length>5&&(i!==0||raw.length!==75))){
    el.value=before;
    $('#bookInputHint').textContent='每格最多 5 个字母 A–D 或短横线。整卷粘贴请在首格一次填足 75 位。';return
   }
   if(raw.length===75){
    el.value=before;
    const apply=()=>{fields.forEach((x,j)=>x.value=raw.slice(j*5,j*5+5));bookUpdate();fields.at(-1).focus()};
    if(db.bookInput?.some(Boolean)){
     modal('替换当前录入？','<p class="desc">将用粘贴的 75 个选项替换本次答题卡中的内容。已提交的答卷不受影响。</p><div class="buttons"><button class="btn" data-act="close">取消</button><button class="btn primary" id="replaceInput">替换</button></div>');
     $('#replaceInput').onclick=()=>{closeModal();apply()}
    }else apply();
    return
   }
   el.value=raw;bookUpdate();
   if(raw.length===5&&before.length!==5&&fields[i+1]){fields[i+1].focus();fields[i+1].select()}
  });
 })
}
actions.clearPaperInput=()=>{
 if(!db.bookInput?.some(Boolean)){toast('答题卡已经是空的');return}
 modal('清空当前录入？','<p class="desc">仅清空本次纸质卷输入，已提交的答卷将保留。</p><div class="buttons"><button class="btn" data-act="close">取消</button><button class="btn primary" id="resetInputs">确认清空</button></div>');
 $('#resetInputs').onclick=()=>{delete db.bookInput;save();render(false)}
};
actions.checkPaperInput=()=>{
 const a=db.bookInput||[],j=a.findIndex(x=>x.length&&x.length!==5);
 if(j>=0){$('[data-book="'+j+'"]').focus();$('#bookInputHint').textContent='第 '+(5*j+1)+'–'+(5*j+5)+' 题未填足 5 位。未答的位置请用短横线 - 补齐。';return}
 const n=readCount(a);
 if(!n){$('#bookInputHint').textContent='请先填写至少一题。';return}
 const answers=Array.from(a.map(v=>v.padEnd(5,'-')).join(''),ch=>ch==='-'?null:'ABCD'.indexOf(ch));
 if(answers.length!==75||answers.some(v=>v===-1))return;
 modal('提交纸质答卷？',`<p class="desc">已答 ${n} 题，未答 ${75-n} 题。未答按 0 分计。提交后可查看逐题解析，错题自动进入错题本。进行中的在线答卷会保留。</p><div class="buttons"><button class="btn" data-act="close">继续检查</button><button class="btn primary" id="printSubmit">确认提交</button></div>`);
 $('#printSubmit').onclick=()=>{
  const m={order:booklets[track].paper.slice(),answers,flags:[],pos:0,elapsed:0,start:Date.now(),end:0};
  delete db.bookInput;finishMock(m,true)
 }
};
