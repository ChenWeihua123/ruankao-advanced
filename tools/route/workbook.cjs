'use strict';
/* 打印版与网页共用课表、实作和角色。准备素材时不依赖音频或私有录音。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {base,data}=require('./guide.cjs');
const {setup}=require('./render.cjs');
const {root,local}=require('./film.cjs');
const dir=path.join(local,'tmp','pdfs');
fs.mkdirSync(dir,{recursive:true});
const {index,tasks,all,notes,audit}=data();
const entries=fs.readFileSync(path.join(root,'信息系统项目管理师','49个过程总表.md'),'utf8')
  .split(/\r?\n/).map(s=>s.match(/^### (\d+) (.*?) · (.+)过程组/)).filter(Boolean);
assert.equal(entries.length,49);
const processes=entries.map(([_,id,title,group],i)=>{
  const rows=all.filter(v=>v.process===i).sort((a,b)=>a.code.localeCompare(b.code,'en'));
  const n=rows[0];
  assert.equal(+id,i+1);assert.equal(rows.length,3);
  const simplify=s=>s.replace(/制订/g,'制定').replaceAll(' ','');
  assert.equal(simplify(title),simplify(n.parent));
  return {title:n.parent,id,group,chapter:n.chapter,section:n.section,code:n.code,source:n.sourceTable,
    lengths:rows.map(v=>v.items.length),times:rows.map(v=>[v.film,v.panels.find(q=>q[3]==='itto')[2]])}
});
const domains=all.filter(n=>n.targets).sort((a,b)=>Number(a.section.split('.')[1])-Number(b.section.split('.')[1]))
  .map(n=>({title:n.parent,section:n.section,code:n.code,film:n.film,at:n.at,total:n.targets.length}));
assert.equal(domains.length,8);
const {canvas,pen}=setup(1536);
function art(name,action,seed,view){
  pen.cover(action,seed,view);
  fs.writeFileSync(path.join(dir,name+'.png'),canvas.toBuffer('image/png'))
}
art('banner','book',4,'banner');
const small=setup(576);
const icons=['queue','target','list','calendar','risk','net','team','version','gauge','map','mail','stamp','link'];
for(const [i,a]of icons.entries()){
  small.pen.cover(a,i+1);fs.writeFileSync(path.join(dir,'case'+(i+1)+'.png'),small.canvas.toBuffer('image/png'))
}
small.ctx.clearRect(0,0,576,324);small.pen.cover('book',4,'mark');
fs.writeFileSync(path.join(dir,'mark.png'),small.canvas.toBuffer('image/png'));
const pkg={base,index,tasks,processes,domains,audit};
fs.writeFileSync(path.join(dir,'course.json'),JSON.stringify(pkg));
console.log('打印版素材已就绪，'+processes.length+' 个过程，'+tasks.length+' 份任务。')
