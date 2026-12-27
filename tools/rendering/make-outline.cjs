'use strict';
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const md=require('markdown-it')({html:false,linkify:false,typographer:false});
const dir='/workspace/ruankao-advanced/信息系统项目管理师/';
const read=name=>fs.readFileSync(dir+name+'.md','utf8').trim();
const main=read('考试大纲'), key=read('大纲样题解析');
const chapters=Array.from(main.matchAll(/^#### (\d+)\. (.+)$/mg),m=>({n:+m[1],title:m[2]}));
const nav={'一、考试说明':'info','二、考试范围':'scope','综合知识':'knowledge','案例分析':'case','论文':'paper','三、题型举例':'questions','选择题':'choice','案例分析题':'analysis','论文题':'writing'};
const names=Object.fromEntries(Object.entries(nav).map(([k,v])=>[k.replace('、',''),v]));
const samples=key.split(/^### /m).slice(1).map(s=>s.split(/^## |\[回到大纲\]/m)[0].trim()); 
const labels=['pm1','pm8','pm21','pm10','pm10','pm13','pm9','pm15'];
if(chapters.length!==26||samples.length!==8)throw Error('incomplete');
const doc=new JSDOM('<body>'+md.render(main)+'</body>').window.document;
doc.querySelector('h1').remove();
doc.querySelector('p').remove();
const add=(before,s)=>before.insertAdjacentHTML('beforebegin',s);
for(const e of doc.querySelectorAll('h2,h3')){
 const k=nav[e.textContent];if(k)e.id='ol-'+k;
}
for(const a of doc.querySelectorAll('a')){
 let u=decodeURIComponent(a.getAttribute('href'));
 if(u.startsWith('#')){
  if(!names[u.slice(1)])throw Error('dead '+u);
  a.outerHTML='<button type="button" class="link" data-act="outlineJump" data-id="'+names[u.slice(1)]+'">'+a.innerHTML+'</button>';
 }else if(u.startsWith('README.')){a.setAttribute('href','#pm/courses');a.className='link'}
 else if(u.startsWith('https://')){a.target='_blank';a.rel='noreferrer noopener';a.className='link'}
 else throw Error('external typo '+u);
}
const hs=[...doc.querySelectorAll('h4')];
if(hs.length!==34)throw Error('incomplete headings');
for(let [i,h] of hs.entries()){
 if(i<26){h.id='ol-c'+(i+1);h.insertAdjacentHTML('beforeend','<a class="minor" href="#pm/notes/pm'+(i+1)+'">配套讲义</a>');continue}
 const j=i-26;
 h.id='ol-s'+(j+1);
 const a=doc.createElement('details');
 a.className='guideSample';
 a.innerHTML='<summary>查看参考解析</summary>'+md.render(samples[j].slice(samples[j].indexOf('\n')).trim())+'<div class="buttons"><a class="btn small" href="#pm/notes/'+labels[j]+'">查看对应讲义</a></div>';
 const box=a.querySelector('.buttons');
 let target=['','','number/m_regret_147','','number/m_cpm_147','cases','compose/p0','compose/p7'][j];
 if(target)box.insertAdjacentHTML('beforeend','<a class="btn small" href="#pm/'+target+'">'+(j>5?'写作练习':j===5?'案例训练':'计算练习')+'</a>');
 let last=h;
 while(last.nextElementSibling&&!['H2','H3','H4','HR'].includes(last.nextElementSibling.tagName))last=last.nextElementSibling;
 last.insertAdjacentElement('afterend',a);
 if(j===0)add(h,'<div class="notice">先独立作答，再点开各题解析。样题取自大纲公开版，参考解析为知序编写，供复习使用。考试要求以当次通知及题面为准。</div>');
}
for(const table of doc.querySelectorAll('table')){
 const outer=doc.createElement('div');outer.className='scrollTable';table.replaceWith(outer);outer.append(table)
}
let footer=doc.body.lastElementChild;if(footer.textContent.includes('返回教材目录'))footer.remove();
const out={nav,chapters,main,key,html:doc.body.innerHTML.trim()};
fs.writeFileSync('dist/data/outline.js',"const scopeDocument="+JSON.stringify(out)+";\n");
console.log('Syllabus',chapters.length,'topics,',doc.querySelectorAll('.guideSample').length,'solutions,',doc.querySelectorAll('table').length,'tables.');
