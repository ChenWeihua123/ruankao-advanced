{
 const valid=new Set(['home','book','syllabus','days','drills','map','info','papers','english','shelf','saved','outline','samples','sources','saved/wrong','saved/done','saved/retry','saved/drafts','saved/stars']);
 buildIndex();
 for(const key of lookupRows){valid.add(key.k)}
 for(const [id,o]of reg){valid.add(o.route)}
 Object.keys(categories).forEach(k=>valid.add('drills/'+k));
 for(let n=1;n<=26;n++){valid.add('subject/'+n);valid.add('chapter/'+n);for(let s of ['units','physical','figures','work','past'])valid.add('chapter/'+n+'/'+s)}
 for(let n=1;n<=6;n++)for(let m of ['subject','case','write'])valid.add('paper/'+n+'/'+m);
 for(let n of [30,60])for(let day=1;day<=n;day++)valid.add('days/'+n+'/'+day);
 for(const v of ['教材 332 页','第 730 页','1','PDF 347','PDF 745','第 5 章','10.7.2','考纲 10.7','PDM','PV','T113','表10-2','图10-14','J65','第 3 卷 第 5 题','2023','论文','项目','管理','电子档案','投资','基准','绩效域','进度','2001','PDF 746','<a title="x">test</a>','foo&bar','<!bad>'])valid.add('search/'+encodeURIComponent(v));
 for(let n=1;n<=26;n++)valid.add('print/'+n);
 for(let n of [30,60])for(let k=1;k<=n;k++){valid.add('sheet/'+n+'/'+k);valid.add('sheet/'+n+'/'+k+'/answers')}
 const local=new Set,external=new Set,bookPages=new Set(),foundIds=new Set;
 let pageCount=0,links=0,buttons=0,questions=0,forms=0,svg=0,largest=0,highest='',old=memory;
 const safeOutput=h=>{const m=h.match(/.{0,30}(?:\bundefined\b|\bNaN\b|\[object Object\]|�|<iframe|<script|onerror=|javascript:|\/workspace\/).{0,60}/i);test(!m,active+' : '+m?.[0])};
 const pages=new Map(),indices=new Set();
 for(const key of valid){
  qMap.clear();active=key;focusName='';
  test(key.startsWith('search/')||validRoute(key),key);
  let h;try{h=renderRoute(key)}catch(e){printLog('FAILED',key);throw e}
  test(h&&h.includes('<h1>')&&focusName,key);safeOutput(h);test(!h.includes('没有对应的学习页'),key);pageCount++;
  if(h.length>largest){largest=h.length;highest=key}
  for(const m of h.matchAll(/<a [^>]*?href="([^"]+)"/g)){
   const target=m[1];links++;
   if(target.startsWith('#')){
    const k=target.slice(1);test(k.startsWith('search/')||validRoute(k),[key,k].join(' -> '));local.add(k);
    if(!k.startsWith('search/')&&(!valid.has(k)))valid.add(k)
   }else if(target.startsWith('讲义/')){
    const [f,pg]=target.split('#page=');const n=Number(f.split('/')[1].slice(0,2));test.equal(f,bookFile(n));test(pg===undefined||between(pg,1,vols[n-1][1]),target);bookPages.add(target);indices.add(n)
   }else{test(target.match(/^https?:\/\//),key+' '+target);external.add(target)}
  }
  const ids=new Set();
  for(const m of h.matchAll(/ id="([^"]+)"/g)){test(!ids.has(m[1]),key+' repeated '+m[1]);ids.add(m[1])}
  for(const m of h.matchAll(/data-question="([^"]+)"/g)){
   const k=m[1];test(reg.has(k),k);test(qMap.has(k),k);const z=reg.get(k);test.equal(z.route,key);
   const [_,title,body,why]=qMap.get(k);test(body&&why&&body.length>6&&why.length>6,k);safeOutput(why);
   foundIds.add(k);questions++
  }
  forms+=(h.match(/<textarea/g)||[]).length;buttons+=(h.match(/<button/g)||[]).length;svg+=(h.match(/<svg /g)||[]).length;
 }
 test.equal(foundIds.size,reg.size);
 test.equal(indices.size,files?14:0);test.equal(lookupRows.filter(a=>a.group==='词卡').length,372);
 const ids=Array.from(reg.keys());let i=1;
 for(const [id,o]of reg){
  memory.records[id]={ok:true,pick:o.opts?o.ans:null,had:true,times:1,ts:Date.now()};
  if(!o.opts&&!id.startsWith('word')&&!id.startsWith('recalc'))memory.drafts[id]={txt:'<svg/onload=1> &草稿 '+id,ts:Date.now()};
  if(i++%23===0)memory.saved[o.route]={title:o.title,ts:Date.now(),on:true}
 }
 const restored=restore(JSON.parse(JSON.stringify(memory)));
 test.deepEqual(memory.records,restored.records);test.equal(Object.keys(memory.drafts).length,forms);
 let answers=0;
 for(const v of new Set([...reg.values()].map(t=>t.route))){
  active=v;qMap.clear();let h=renderRoute(v);safeOutput(h);
  test(!h.includes('<svg/onload='));answers+=Array.from(h.matchAll(/class="feedback"/g)).length
 }
 test.equal(answers,reg.size);for(let n of [30,60]){const ids=cardIndex(n).flat();test.equal(new Set(ids).size,143);test.equal(ids.length,143)}
 for(const [n,days]of Object.entries(d.days)){
  const flat=days.flatMap(t=>t[1]),cards=days.flatMap(t=>t[2]),reads=days.flatMap(t=>t[3]);
  test.equal(flat.length,429);test.equal(new Set(flat).size,429);
  test.equal(cards.length,372);test.equal(new Set(cards).size,372);test.equal(new Set(reads).size,26);test.equal(reads.length,26)
 }
 for(const n of [30,60]){
   let picks=0,nJudges=0,wordcount=0,observed=new Set();
   for(let dd=1;dd<=n;dd++){
     const [title,codes,refs]=d.days[n][dd-1];
     const ql=quickForm(n,dd),al=quickForm(n,dd,true);
     const qv=ql.split('<section class="paperQ">').slice(1),av=al.split('<section class="paperQ">').slice(1);
     test.equal(qv.length,av.length);
     let qq=0,scope=[];
     for(const c of codes){
       const item=byCode.get(c),[q,o,ans,why]=item.check;
       if(item.s&&!observed.has(item.s)){observed.add(item.s);scope.push(item.s)}
       test(qv[qq].includes(esc(q)));test(av[qq].includes(esc(o[ans]))&&av[qq].includes(esc(why)));qq++;picks++;
     }
     for(const t of groups.filter(t=>scope.includes(t.s))){
       const [id,topic,setup,txt,claim,y,proof,why]=t.test;
       test(qv[qq].includes(esc(claim)),id);test(av[qq].includes(esc((y?'成立。':'不成立。')+proof)),id);qq++;nJudges++;
     }
     for(const i of refs){
       const [c,r,en,zh,full,ex]=d.words[i];
       test(qv[qq].includes(esc(en)));test(av[qq].includes(esc(zh+' · '+full)));qq++;wordcount++;
     }
     test.equal(qq,qv.length)
   }
   printLog('Plan and keys',n,picks,nJudges,wordcount);
   test.deepEqual([picks,nJudges,wordcount],[429,271,372]);
 }
 const summary={pageCount,links,local:local.size,ext:external.size,bookPages:bookPages.size,questions,forms,answers,svg,buttons,highest,largest};
 if(files)fs.writeFileSync('proof.json',JSON.stringify({summary,external:[...external],books:[...bookPages]}));
 printLog(summary)
}
