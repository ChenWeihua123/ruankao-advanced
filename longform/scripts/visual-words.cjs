// Index words actually painted on the animation, apart from narration captions.
// The shipped index makes full and partial guides deterministic across operating systems.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const {createCanvas}=require('@napi-rs/canvas');
const {makeStage}=require('../work/atelier.cjs');
const dst='work/visual-words.json';
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const version=1;
const plans=['Promo',...require('../work/plans/catalog.json').map(x=>x.id)].map(name=>'work/plans/'+name+'.json');
const inputs=['work/atelier.cjs',...plans].map(digest);
const graph=JSON.stringify([version,...inputs]);
const old=fs.existsSync(dst)&&!process.argv.includes('--force')?JSON.parse(fs.readFileSync(dst,'utf8')):{};
if(old.graph===graph&&old.rows?.length===25){console.log('Keeping checked screen index');process.exit(0)}
const stage=createCanvas(416,234);
let frames=0,words=0;
const rows=[];
const common=new Set(('案例高频 项目现场 读图 难点加讲 过程辨析 考点追问 换个情境 重点推演 案例拆解 绩效检验 本章练习 本章目录 小签的项目课 大纲补充 软考高级研习室 知序 知序研习室 信息系统项目管理师 题设 作答 讲解 提示 观察 判断 事实 审题 核对条件 快测 练习 结论 验证办法 试着推算 解答 课堂 回看 现场 案例 原因 判断依据 判断成立 判断有误 待判断的说法 找出依据 得分点 留给你想一想 先想一想 比较 参考答案 答案 自测 本章三问 输入 输出 工具与技术 再想一步 先找决定答案的条件 有依据 条件不符').split(' '));
for(const file of plans){
 const b=JSON.parse(fs.readFileSync(file,'utf8')),renderer=makeStage(b),book=[];
 if(b.n!==rows.length)throw Error(file);
 const normalize=s=>s.normalize('NFKC').replace(/\s+/g,'').toLowerCase();
 const keep=(word,alpha,size)=>{
   if(alpha<.64||size<15||word.length<2||!/[a-zA-Z一-龥]/.test(word))return false;
   if(common.has(word)||/^(第\s?\d+\s?[章页步]|剩余|[本全]章|重点\s?\d|下一个|回看\s?\d|[PpGg]\d\d\s·\s|三问快测|[先再]选一项|正确选项|第 \d+ 题|第 \d+ 至 |\d+ 秒|先独立判断|不翻笔记|核对关键条件)/.test(word))return false;
   return true
 };
 for(const [i,c] of b.cuts.entries()){
   // Avoid leaking quiz answers in the main search. Practice already has its own index.
   if(['review','test','check','desk','intro','outro','field'].includes(c.k))continue;
   const seen=new Set(),fr=c.fromFrame,len=c.end-fr;
   const base=normalize(c.h+' '+c.q.map(x=>x[2]).join(''));
   const times=new Set([.13,.33,.52,.735,.91].map(p=>Math.min(c.end-1,fr+Math.floor(len*p))));
   if(c.k==='point'&&c.marks)for(let delta of c.marks){
     const t=fr+c.lead+Math.round((delta-(c.offset??0)+520)*b.fps/1000);
     if(t>fr&&t<c.end)times.add(t)
   }
   for(const t of [...times].sort((a,b)=>a-b)){
     const trace=[];
     renderer.draw(stage,i,t,{captions:false,trace,clean:true});
     frames++;
     const active=[];
     for(const [raw,,,size,fs,,,alpha]of trace){
       const h=String(raw).trim();
       if(!keep(h,alpha,fs))continue;
       const word=normalize(h);
       if(seen.has(word)||base.includes(word))continue;
       seen.add(word);active.push(h)
     }
     if(active.length){
       book.push([i,Math.round((t-fr)*1000/b.fps),active]);
       words+=active.length
     }
   }
 }
 rows.push(book);console.log(b.id,frames,'frames',words,'labels')
}
const index=JSON.stringify({graph,frames,words,rows})+'\n';
fs.writeFileSync(dst+'.tmp',index);
fs.renameSync(dst+'.tmp',dst);
console.log('Screen index',Buffer.byteLength(index),'bytes');
