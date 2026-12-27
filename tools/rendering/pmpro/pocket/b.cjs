'use strict'
const fs=require('node:fs'),check=require('node:assert/strict'),path=require('node:path'),Markdown=require('markdown-it'),md=new Markdown({html:false,linkify:false}),domlib=require('jsdom'),d=JSON.parse(fs.readFileSync('data.json'));
const base='/workspace/ruankao-advanced/信息系统项目管理师/',read=s=>fs.readFileSync(base+s+'.md','utf8'),get=s=>read('高项专题/'+s),pad=n=>('0'+n).slice(-2),heads=s=>s.split('\n## ').slice(1);
const mark=s=>md.render(s.trim().split('\n').filter(r=>!r.includes('](')||/\]\(https?:/.test(r)&&!r.includes(']('+'../')&&!r.includes('.md)')&&!r.includes('mp4')&&!r.includes('/#pm/')&&!r.includes('srt')).join('\n').replace(/- \[ \] /g,'- □ ')).replace(/<a href="(https?:[^"]+)"/g,'<a target="_blank" rel="noopener noreferrer" href="$1"').replace(/<table>/g,'<div class="table"><table>').replace(/<\/table>/g,'</table></div>');
const para=s=>mark(s.split('\n').slice(1).join('\n'));
const title=s=>s.split('\n')[0].replace(/^#+ /,'').trim();
const splitHeading=(s,h)=>{const i=s.indexOf(h);check(i>=0,h+' '+s.slice(0,46));return [s.slice(0,i),s.slice(i)]};
d.outline=mark(read('考试大纲').replace(/^# .*$/m,'').replace(/^.*?\(README.md#教材目录\).*$/gm,t=>t.startsWith('大纲用')?t.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1'):'').replace(/\[([^\]]+)\]\(#[^)]+\)/g,'$1'));
d.outA=mark(read('大纲样题解析').replace(/^# .*$/m,''));
let p=get('从案例到论文/项目与来源').replace(/^# .*$/m,'');
d.sources=mark(p);
check.equal((d.sources.match(/<a /g)||[]).length,7);
d.abc={};for(const [k,refs] of Object.entries(d.studio)){
 const n=+k,full=t=>get('从案例到论文/'+pad(n)+'-'+t),q=full('材料题'),a=full('案例讲评');
 let o=[title(q).split(' · ').slice(1).join(' · '),para(q),para(a)];
 check(o[0]);
 if(refs.length>2){
  const s=full('批注示范'),[q,a]=splitHeading(s,'## 示范正文');
  o.push(title(s),para(q),mark(a))
 }
 d.abc[k]=o;
}
const cases=heads(get('案例视频'));check.equal(cases.length,d.cases.length);
cases.forEach((s,i)=>{
 const parts=s.split('\n### '),t=d.cases[i];check.equal(parts.length,4);
 check(title(s).includes(t[1]));
 const q=parts.slice(1).map(e=>{let a=e.split('**作答示例**');check.equal(a.length,2);return [title(e),mark(a[1])]});
 t.push(para(parts[0]),q)
});
const math=heads(get('计算题册')),exp=heads(get('计算推导'));
check.equal(math.length,66);check.equal(exp.length,66);
math.forEach((q,i)=>{
 const a=exp[i],t=d.calc[i];check(title(q)===title(a));
 const r=splitHeading(a,'\n### ')[1];
 const clean=para(q).replace(/_{4,}/g,'＿＿＿＿');
 check(clean.length>60&&mark(r).length>80,t[0]);
 t.push(clean,mark(r));
});
d.papers=[];
for(let n=1;n<=6;n++){
 const pack=(key)=>{
 const raw=get('整卷训练/'+pad(n)+'-'+key),[,a,b]=raw.split(/\n## (?:二、案例分析|三、论文|规则来源)/);
 const cases=a.split('\n### 案例 ').slice(1).map(c=>para(c).replace(/_{4,}/g,'＿＿＿＿'));
 check.equal(cases.length,3);
 return [...cases,para(b.trim())]
 };
 let q=pack('题本'),a=pack('解析');
 const line=get('整卷训练/'+pad(n)+'-题本').split('\n').find(s=>s.includes('[整卷训练]('));
 d.papers.push(line.split('　')[0]);
 for(let j=0;j<4;j++){let r=d.six[(n-1)*79+75+j];check.equal(r[0],n);check(q[j].length>90&&a[j].length>200,'wrong '+n+'/'+j);r.push(q[j],a[j])}
}
for(const [k,v] of Object.entries(d)){
 const s=JSON.stringify(v).replace(/\\n/g,' ');
 check(!/workspace\/|localhost|file:\/\/|<script|javascript:|<iframe|href=\\?"(?!https?:)|<img|onerror=|<object|<button/i.test(s),'external or markup '+k);
}
const [tips,block]=read('高频清单').split('## 闭卷检查表');
d.speed=mark(tips.split('\n').slice(1).join('\n'));
d.hints=block.split('\n### ').slice(1).map((r,i)=>{
 const head=r.split('\n')[0],stamp=r.split('\n')[2].split('·').slice(1).join(' · ').trim(),nu=(r.match(/精炼讲义\.md#(\d+)-/)||[])[1],refs=[...r.matchAll(/近五年考点\.md#考点-(\d+)/g)].map(x=>+x[1]);
 const getRule=key=>r.split('**'+key+'**')[1].split('\n')[0].trim();
 check(refs.length>0);return [head,stamp,getRule('默写要点'),getRule('常见失分'),refs,+nu===27?19:+nu||null]
});
check.equal(d.hints.length,13);check.equal(new Set(d.hints.flatMap(r=>r[4])).size,58);check(d.hints.flatMap(r=>r[4]).every(i=>d.past[i-1][3]==='案例分析'));
for(const z of d.recalc){const svg=z[10];check(svg.startsWith('<svg ')&&svg.trim().endsWith('</svg>'));check(!/xlink|javascript:|href=|foreignObject|script|style=.?url\(|[ \t]on\w+=|<image|<!ENTITY|\/workspace/i.test(svg));}

const texts=JSON.stringify(d);
const fragment=domlib.JSDOM.fragment([d.outline,d.outA,d.sources,...Object.values(d.abc).flat().slice(0,6),d.calc[0][9],d.calc[0][10],d.six[75][10]].join('\n'));
check.equal(fragment.querySelectorAll('script').length,0);
check.equal((d.outline.match(/<table>/g)||[]).length>=3,true);
check(d.outline.includes('两种系统')||d.outline.includes('现有')||d.outline.includes('搭配')||d.outline.includes('试题二'));
check.equal(d.notes.length,429);check.equal(d.chapters.length,26);check.equal(d.words.length,372);
check.equal(new Set(d.notes.map(t=>t.c)).size,429);
check.equal(d.physical.length,788);check.equal(d.figures.length,339);check.equal(d.words.length,372);
console.log('panels',Buffer.byteLength(texts),d.papers);
for (const [m,b] of d.books) console.log(m,b);
fs.writeFileSync('lib.json',texts)
