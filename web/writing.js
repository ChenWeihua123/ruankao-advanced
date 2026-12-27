'use strict';
const factKeys=['项目简称（脱敏）','时间、规模与主要交付物','本人职责与权限','业务问题与影响','亲历的决策与取舍','结果、证据与局限'];
const checks=['每个子问题都有明确对应段落','背景、时间、规模和个人职责可信且一致','对关键概念的说明与本项目相关','至少一处具体情境包含原因、行动与取舍','题目要求的图表、数据或示例均已给出','指标写清时间和比较口径，未捏造结果','写出局限与改进，检查敏感信息和格式'];
const paperCount=s=>String(s||'').replace(/\s/g,'').length;
function ownTopics(){return paperTopics.filter(t=>t.track===track)}
function archivedTopic(x){return {id:x.id,title:x.topic,focus:x.prompt,story:x.trap,artifacts:'根据设问列出对应的图表、角色、动作和验证记录。',link:x.url}}
function getTopic(id){return ownTopics().find(x=>x.id===id)||trackArchive.filter(x=>x.subject==='论文').map(archivedTopic).find(x=>x.id===id)||ownTopics()[0]}
function platformGuide(){
 const g=paperGuides[track];
 return `<article class="panel article"><h2>${g.title}</h2><p class="desc">五段结构用于列提纲。考试时按题面决定是否写摘要、篇幅分配、图表与小标题。</p>${g.pattern.map((x,i)=>`<div class="teachStep"><span>${i+1}</span><div><b>${x.split('|')[0]}</b><p>${x.split('|')[1]}</p></div></div>`).join('')}<div class="tip"><strong>教学示例 · 虚构段落</strong><p>${g.example}</p></div><p class="desc">${g.critique}</p></article>`
}
function projectPanel(i,brief=false){
 const [name,group,src,url,facts,conflict,pm,arch,sa,proof]=projects[i];
 return `<div class="projectDetail">${tag(group,'blue')}<h3>${name}</h3><h4>公开事实</h4><p>${facts}</p>${ext(url,src)}<hr><h4>练习切入点</h4><p>${conflict}</p><h4>${info.short}写作思路</h4><p>${({pm,arch,sa})[track]}</p><h4>可在本人项目中找的证据</h4><p>${proof}</p>${brief?'':`<div class="notice">请只借鉴业务问题。公开项目、角色和数据不能冒充本人经历。</div>`}</div>`
}
function pastWriting(){
 const a=trackArchive.filter(x=>x.subject==='论文').sort((x,y)=>y.year-x.year);
 return `<p class="desc">按历年论文考点重拟设问，每篇可以单独保存。若要核对当年题意，请打开题源。</p><div class="panel entries">${a.map(x=>`<div class="entry">${href('compose/'+x.id,`<div class="rowmain"><b>${x.topic}</b><div class="details"><span>${x.year} 年${x.season}</span><span>${x.kind}</span><span>${db.essays[x.id]?'已有草稿':'拟题训练'}</span></div></div>`,'itemRow')}${href('question/'+x.id+'/exams','看题源','link')} </div>`).join('')}</div>`
}
function drafts(){
 const a=Object.entries(db.essays).filter(([k,p])=>paperCount(p.text)||p.done?.length).sort((a,b)=>b[1].at-a[1].at);
 return a.length?`<div class="panel entries">${a.map(([id,x])=>href('compose/'+id,`<div class="rowmain"><b>${esc(getTopic(id).title)}</b><div class="details"><span>${new Date(x.at).toLocaleDateString('zh-CN')}</span><span>${paperCount(x.text)} 字符</span><span>自检 ${x.done?.length||0}/${checks.length}</span></div></div>${I('chevron-right',16)}`,'itemRow')).join('')}</div>`:empty('还没有草稿，选择一个主题开始列提纲。',href('compose/'+ownTopics()[0].id,'开始写作','btn primary'))
}
views.write=()=>{
 const tab=state.writeTab||'topics',ls=ownTopics();
 return heading('论文工坊','先梳理真实经历，再按题面搭建结构。草稿自动保存在当前浏览器。',`<button class="btn" data-act="projectFact">${I('briefcase-business',17)} 我的项目卡</button>`)+
 tabs([['topics','主题模板'],['examples','项目素材'],['past','历年方向'],['guide','写作框架'],['sample','范文精读'],['drafts','我的草稿']],tab,'writeTab')+
 `<div class="paperSection">${track==='pm'&&tab==='topics'?pmSession.promo():''}${track==='pm'&&['sample','topics','guide'].includes(tab)?pmDesk.promo(0,true):''}${tab==='sample'?samplePage():tab==='examples'?`<div class="notice">${I('info')} 以下资料来自真实项目或政策文件。业务冲突与写作建议是练习提示，并不代表公开资料披露了这些实现细节。</div><div class="formulaGrid">${projects.map(([name,g,src,url,f,c],i)=>`<article class="panel formula">${tag(g)}<h3>${name}</h3><p>${c}</p><button data-act="projectView" data-id="${i}" class="btn">查看事实与来源</button></article>`).join('')}</div>`:tab==='past'?pastWriting():tab==='guide'?platformGuide():tab==='drafts'?drafts():`<div class="formulaGrid">${ls.map(t=>`<article class="panel formula"><div class="row between">${I('file-pen-line',21)}<small>${db.essays[t.id]?.text?.length?'继续编辑':'主题框架'}</small></div><h3>${t.title}</h3><p>${t.story}</p>${href('compose/'+t.id,'进入写作','btn')}</article>`).join('')}</div>`}</div>`
};
actions.projectView=id=>modal('项目素材',projectPanel(+id),'wide');
actions.projectFact=()=>{
 modal('我的项目卡',`<form id="personalProject"><p class="muted">仅记录已脱敏的个人经历。保存在这台设备，不会自动覆盖已有草稿。</p>${factKeys.map((s,i)=>`<label class="factLine">${s}<textarea rows="2" maxlength="1000" name="p${i}">${esc(db.fact?.[i])}</textarea></label>`).join('')}<div class="buttons"><button class="btn primary">保存项目卡</button></div></form>`,'wide');
 $('#personalProject').onsubmit=e=>{e.preventDefault();db.fact=[...new FormData(e.target).values()];save();closeModal();toast('已保存项目卡')}
};
function paperPane(){
 const t=getTopic(params[0]);let k=state.paperTab;
 if(k==='list')return `<div class="checkList">${checks.map((txt,i)=>`<label><input type="checkbox" data-check="${i}" ${db.essays[t.id]?.done?.includes(i)?'checked':''}>${txt}</label>`).join('')}<button class="btn primary" data-act="paperFinish">完成本次练习</button></div>`;
 if(k==='project')return `<button class="btn full" data-act="projectFact">整理个人项目事实</button>${projects.map((a,i)=>`<details><summary>${a[0]} ${I('chevron-down',16)}</summary>${projectPanel(i,true)}</details>`).join('')}`;
 return `<div class="guide">${pmDesk.compose(t)}${t.id.startsWith('pmessay')?href('major/papers/'+t.chapter,'查看拆题与项目来源','link'):''}<b>审题重点</b><p>${esc(t.story)}</p><b>可用证据</b><p>${esc(t.artifacts)}</p>${t.link?ext(t.link,'查原题出处'):''}${t.id===modelPapers[track].topic?href('sample','阅读同题范文和批注','link'):''}<hr>${paperGuides[track].pattern.map((v,i)=>`<div><b>${i+1}. ${v.split('|')[0]}</b><p>${v.split('|')[1]}</p></div>`).join('')}</div>`
}
function syncPaperTab(){
 $$('.paperSide .tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.val===state.paperTab);b.setAttribute('aria-pressed',b.dataset.val===state.paperTab)});
 $('#guidePanel').innerHTML=paperPane()
}
views.compose=()=>{
 state.paperTab='guide';const t=getTopic(params[0]);const a=db.essays[t.id]||{text:'',done:[]};
 return `${crumb('write','论文工坊')}<div class="reader composer"><section class="panel essay">
 <div class="row between">${tag(t.link?'历年考点变式':'专项写作','blue')}<button data-act="savePaper" class="minor">${I('file-down',17)} 导出 Markdown</button></div>
 <h1>${esc(t.title)}</h1><div class="story">${esc(t.focus)}</div>
 <div class="row between essayToolbar"><div class="buttons"><button data-act="scaffold" class="btn small">${I('list-tree',15)} 插入提纲</button><button class="minor" data-act="projectFact">我的项目卡</button></div><small id="length">${paperCount(a.text)} 字符</small></div>
 <textarea id="paper" rows="18" maxlength="30000" placeholder="在这里写下你的项目背景、具体问题和解决过程。可以先插入提纲，再逐段替换方括号内容。">${esc(a.text)}</textarea>
 <div class="row between footerRow"><small id="saveStatus">${a.text?'已保存在本机':'输入后自动保存在本机'}</small><button class="btn primary" data-act="showChecks">逐项自检</button></div></section>
 <aside class="panel sticky paperSide">${tabs([['guide','写作提示'],['project','项目素材'],['list','自检清单']],state.paperTab,'paperTab')}<div id="guidePanel">${paperPane()}</div></aside></div>`
};
function saveEssay(){
 const t=getTopic(params[0]),text=$('#paper').value;
 db.essays[t.id]={text,at:Date.now(),done:state.paperTab==='list'?$$('[data-check]:checked').map(i=>Number(i.dataset.check)):db.essays[t.id]?.done||[]};
 save();$('#length').textContent=paperCount(text)+' 字符';$('#saveStatus').textContent=saveProblem?'保存失败，请立即导出':'已自动保存在本机'
}
function initEssay(){$('#paper').addEventListener('input',saveEssay);$('#guidePanel').addEventListener('change',saveEssay)}
actions.showChecks=()=>{state.paperTab='list';syncPaperTab();$('.paperSide').scrollIntoView({block:'nearest'})};
actions.paperFinish=()=>{
 const t=getTopic(params[0]);saveEssay();if(!paperCount($('#paper').value)){toast('先写下提纲或正文');return}
 const left=checks.length-db.essays[t.id].done.length;
 tick('essay',t.id);toast(left?'本次已记录，仍有 '+left+' 项可完善。':'已完成所有自检项。')
};
actions.scaffold=()=>{
 const t=getTopic(params[0]),field=$('#paper');
 const fact=(i)=>db.fact?.[i]?.trim()||'['+factKeys[i]+']';
 const template=paperGuides[track].pattern.map((v,i)=>`${['一','二','三','四','五'][i]}、${v.split('|')[0]}\n${[fact(0)+'，'+fact(1)+'。我负责'+fact(2)+'。项目要解决'+fact(3)+'。','['+t.focus+']',fact(4)+'。['+t.story+']','[证据：'+t.artifacts+']',fact(5)][i]}`).join('\n\n');
 if(field.value.includes('一、'+paperGuides[track].pattern[0].split('|')[0])){toast('草稿中已有这份提纲');return}
 field.value+=(field.value?'\n\n':'')+template;saveEssay();field.focus()
};
actions.savePaper=()=>{saveEssay();const t=getTopic(params[0]);download(t.title+'.md',`# ${t.title}\n\n${$('#paper').value}\n\n---\n\n${checks.map((c,i)=>'- ['+(db.essays[t.id].done.includes(i)?'x':' ')+'] '+c).join('\n')}`)}
