'use strict';
views.outline=()=>{
 if(track!=='pm')return roadView();
 const ol=scopeDocument;
 return crumb('courses','课程讲义')+heading('信息系统项目管理师考试大纲','2023 版 · 公开版整理，附 8 道样题与学习解析',`<div class="buttons"><button class="btn" data-act="exportOutline">${I('download',16)} 大纲原文整理</button><button class="btn" data-act="exportSolutions">${I('file-down',16)} 样题解析</button></div>`)+
 `<div class="pmBridge row between"><b>大纲要求与教材对应关系</b>${href('major/syllabus','逐项学习','btn small')}</div><div class="reader syllabus"><article class="panel article syllabusBody">
 <div class="buttons jumpRow">${Object.entries(ol.nav).filter(([k])=>k.includes('、')).map(([k,v])=>`<button class="btn small" data-act="outlineJump" data-id="${v}">${k.slice(2)}</button>`).join('')}<label class="select"><select id="outlinePicker" aria-label="按大纲编号定位"><option value="">查找考点</option>${ol.chapters.map(c=>`<option value="c${c.n}">${c.n}. ${c.title}</option>`).join('')}</select>${I('chevron-down',15)}</label></div>
 ${ol.html}
 <div class="buttons footerRow"><button class="btn" data-act="outlineJump" data-id="info">回到考试说明</button>${href('courses','课程讲义','btn primary')}</div>
 </article><aside class="panel sticky sideBox outlineSide"><h3>快速定位</h3>${Object.entries(ol.nav).map(([k,v])=>`<button data-act="outlineJump" data-id="${v}" class="lineLink full ${k.includes('、')?'chapterKey':'partKey'}">${k}</button>`).join('')}
 <details><summary>展开 26 项考点 ${I('chevron-down',15)}</summary>${ol.chapters.map(c=>`<button class="lineLink full" data-act="outlineJump" data-id="c${c.n}">${c.n}. ${c.title}</button>`).join('')}</details></aside></div>`
};
actions.outlineJump=id=>{
 if(!/^[a-z0-9]+$/.test(id))return;
 const el=$('#ol-'+id);
 if(!el)return;
 el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
};
document.addEventListener?.('change',e=>{if(e.target.id==='outlinePicker'&&e.target.value){actions.outlineJump(e.target.value);e.target.value=''}});
actions.exportOutline=()=>download('考试大纲.md',scopeDocument.main.replaceAll('README.md#教材目录','https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/courses'));
actions.exportSolutions=()=>download('大纲样题解析.md',scopeDocument.key.replace(/考试大纲\.md(?:#三题型举例)?/g,'https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/outline').replaceAll('README.md#教材目录','https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/courses'));
