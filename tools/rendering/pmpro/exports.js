setTrack('pm');
const out='/workspace/ruankao-advanced',root=out+'/信息系统项目管理师',dest=root+'/高项专题';
fs.mkdirSync(dest,{recursive:true});
function saveFile(name,s){test(/^.{1,72}\.md$/.test(name));test(!/undefined|NaN|\[object Object\]|�/.test(s),name);fs.writeFileSync(dest+'/'+name,s.trim()+'\n','utf8')}
const app=(t,path,offline=false)=>'['+t+']('+(offline?'../../web/index.html#pm/':pmPublic)+path+')';
const video=(g,txt,end='.mp4')=>'['+txt+'](../../web/series/'+pmDash(g)+end+')';
const pmHref=(u,txt=u.code)=>app(txt,pmPath(u));
const pdf=(k,p,t)=>'['+t+'](../../web/print/'+k+'.pdf'+(p?'#page='+p:'')+')';
const goLocal=(u,txt,play=false)=>app(txt,pmPath(u,play),true);
const localM=(url,name)=>'['+name+']('+url+')';
const docName=n=>pad(n)+'-'+PM.titles[n]+'.md';
const doc=n=>localM(docName(n),pmCaption(n));
const intro='[返回专题目录](README.md)　·　[考试大纲](../考试大纲.md)　·　'+app('打开在线专题','major')+'　·　'+app('离线专题','major',true);
const pg=(u,txt)=>pdf('major',pmBookRange(u)[0],txt||'纸质讲义');
const fill=u=>[u.leadPage||u.page,u.end];
const span=arr=>arr[0]+(arr[0]!==arr[1]?'–'+arr[1]:'');
const safe=x=>String(x).replaceAll('|','\\|').replaceAll('\n',' ');
const range=t=>span([pmBookRange(t.a[0])[0],pmBookRange(t.a.at(-1))[1]]);
const groups=pmClasses.map(t=>'| '+doc(t.n)+' | '+(t.n<=24?span([t.a[0].leadPage,t.a.at(-1).end]):'大纲补充')+' | '+t.groups.length+' | '+t.a.length+' | '+PM.exam.filter(x=>x.chapter===t.n).length+' | '+pg(t.a[0],range(t))+' | '+app('学习','major/chapter/'+t.n)+' · '+app('离线','major/chapter/'+t.n,true)+' |').join('\n');
const time=t=>[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60)].map(pad).join('∶');
const b=pmGuide.pages,p=pmWorkbook.pages;
const lab=pmLabKit;
const mate=(p,answers=false,txt='')=>{
 const t=pmLabBook.sets[p],r=answers?t.a:t.q;
 return pdf('major-lab',r[0],txt||t.id+(answers?' 讲评':' 题面')+'第 '+span(r)+' 页')
};
const filmLinks=n=>app('在线讲评',pmSolvePath(n))+'　·　'+app('离线讲评',pmSolvePath(n),true);
const mainLab=(s,l=lab.ptitle(s))=>app(l,lab.path(s));
const labOpen=p=>app('在线推演',p)+'　·　'+app('离线推演',p,true);
const ctTime=time(sum(pmSolutions.map(v=>v.seconds)));
const marks=sum(lab.all.map(s=>lab.compute(s).answers.length));
const vIntro='高项专题另有 '+pmSolutions.length+' 部独立案例讲评，共 '+sum(pmSolutions.map(v=>v.questions.length))+' 问，播放时长 '+ctTime+'。其中包括静读材料、答题和核对的时间。';
const caseIndex=pmSolutions.map(v=>{
 const n=v.n,u=pmExample(n),route='../../web/solutions/film'+n;
 const a=lab.sceneLinks(n);
 return '## '+pad(n)+'　'+v.title+'\n\n'+doc(n)+'　·　'+filmLinks(n)+'　·　'+mate(pmSolvePath(n))+'　·　'+mate(pmSolvePath(n),true)+'\n\n'+localM(route+'.mp4','MP4 '+pmClock(Math.round(v.seconds)))+'　·　'+localM(route+'.srt','中文字幕')+'\n\n'+u.story+'\n\n'+v.questions.map((q,i)=>{
  const [ask,answer,note]=u.tasks[i];
  const relevant=a.filter(s=>s.casePair[1]===i+1);
  const b=pmSolvePath(n,i+1);
  return '### 第 '+(i+1)+' 问　'+ask+'\n\n读题 '+pmClock(q.at)+'　·　'+app('讲解 '+pmClock(q.explain),b)+'　·　'+app('离线定位',b,true)+'　·　核对 '+pmClock(q.review)+'\n\n'+q.topics.map(([pos,heading,fact,step])=>'- '+pmClock(pos)+'　**'+heading+'**　'+fact+'。'+step).join('\n')+'\n\n**作答示例**　'+answer+'\n\n**自查**　'+note+(relevant.length?'\n\n**代入计算**　'+relevant.map(s=>mainLab(s,s.title)+'（'+app('离线',lab.path(s),true)+'）').join('　·　'):'');
 }).join('\n\n')
}).join('\n\n');
saveFile('案例视频.md','# 案例讲评视频与随堂板书\n\n'+intro+'　·　'+app('按章节选案例',pmSolvePath())+'　·　[微课索引](课程索引.md)　·　[计算题册](计算题册.md)\n\n'+vIntro+'每章一组原创案例，另加职业道德。与微课中出现的章末自测共用题目，另录逐问讲评。先读材料再回答，继续播放时听解释，对照两块板书检查漏点。选“讲解”可以直接进入相应小问。MP4 和 SRT 链接供解压后使用。\n\n'+pmSolutions.map(v=>pad(v.n)+'. '+app(v.title,pmSolvePath(v.n))+'　'+pmClock(Math.round(v.seconds))).join('\n')+'\n\n'+caseIndex);
const methodA=pmCrashChoices(),normal=pmCrashStatus(),opts=methodA[38];
const how=plan=>Object.entries(plan).map(([id,k])=>id+' 压 '+k+' 天').join('、');
const irrR=pmIrr(pmCash);
const fixed=(x,k=4)=>(+x.toFixed(k)).toString().replaceAll('-','−');
const pv=(i,k=4)=>fixed(pmNpv(pmCash,i),k);
function extraMath(solved){
 const a='## 加练 A　关键路径与赶工费\n\n教材第 332 至 333 页　·　10.9　·　'+labOpen('major/lab/crash')+'　·　'+mate('major/lab/crash',solved)+'\n\n以下活动按双代号网络的起止事件表示。虚活动 5→8 和 11→12 不耗时、不计费。每项只能在正常和最短持续时间之间按整天压缩，假设直接费在这个区间内线性变化。请找出正常工期、关键路径和正常直接费，再把工期压到不超过 38 天，求最低增加费用与对应的赶工方案。\n\n| 活动 | 事件 | 正常天数 | 正常费（元） | 最短天数 | 最短时费用（元） |\n| --- | --- | --- | --- | --- | --- |\n'+pmCrashBase.map(t=>'| '+[t.id,t.a+'→'+t.b,t.normal,t.cost,t.fast,t.total].join(' | ')+' |').join('\n')+'\n\n';
 const b='## 加练 B　净现值和内部收益率\n\n教材第 639 页　·　21.3 第 2 题　·　'+labOpen('major/lab/irr')+'　·　'+mate('major/lab/irr',solved)+'\n\n第 0 期到第 6 年末的净现金流量依次为 '+pmCash.join('、')+' 万元。求基准年折现率为 10% 时的净现值，再试算内部收益率。注意第一笔发生在期初。\n\n';
 if(!solved)return a+'**自测**　正常工期 ______ 天，关键路径 ______ ，直接费 ______ 元。赶工方案 ______ ，最低增费 ______ 元。\n\n'+b+'**自测**　NPV ______ 万元，IRR ______ %。另写一行说明精确根与选择题近似值如何区分。\n\n';
 return a+'### 沿全部路径验算\n\n| 路径 | 正常天数 | 方案一 | 方案二 |\n| --- | --- | --- | --- |\n'+pmPathNames.map((p,i)=>'| '+[p,normal.times[i],...opts.plans.map(plan=>pmCrashStatus(plan).times[i])].join(' | ')+' |').join('\n')+
 '\n\n正常直接费 '+normal.base+' 元。最长路径 '+normal.critical[0]+' 为 '+normal.duration+' 天，至少要在这条路径上省出 6 天。先在关键路径上按每缩短一天的增费排序。J 每天 100 元，能压 2 天。N 每天 120 元，能压 3 天。下一档为 G 或 M，每天 150 元。仅让这条路径达标就至少需要 2×100＋3×120＋150＝710 元。\n\n'+opts.plans.map((p,i)=>'- 方案'+('一二'[i])+'　'+how(p)+'。调整后关键路径为 '+pmCrashStatus(p).critical.join('、')+'。').join('\n')+
 '\n\n两种方案均使所有路径不超过 38 天，取到上述下界，因此最低直接费为 '+(normal.base+opts.fee)+' 元。继续压缩时须重新识别关键路径。单压一条路径的活动，可能完全无法缩短项目工期。\n\n### 工期目标变化时\n\n下表按网络汇合点分段枚举，保留满足每个期限的最低增费，列出一组可行方案。请先试算 37 天的情况，检查侧支路是否也到了最大长度。\n\n| 期限（天） | 最低增费（元） | 直接费合计（元） | 一组可行压缩量 |\n| --- | --- | --- | --- |\n'+Object.keys(methodA).reverse().map(t=>'| '+[t,methodA[t].fee,normal.base+methodA[t].fee,how(methodA[t].plans[0])||'保持正常'].join(' | ')+' |').join('\n')+
 '\n\n'+b+'### 期末现金流逐笔折现\n\n第 t 年末的金额要除以 (1＋10%) 的 t 次方。保留中间精度再求和。\n\n| 时点 | 净额（万元） | 现值（万元） | 累计（万元） |\n| --- | --- | --- | --- |\n'+pmCash.map((v,t)=>'| '+[t,v,fixed(v/1.1**t),fixed(pmNpv(pmCash.slice(0,t+1),.1))].join(' | ')+' |').join('\n')+
 '\n\nNPV 约 '+pv(.1)+' 万元，在 10% 的基准下为正。25% 时净现值 '+pv(.25)+' 万元，26% 时为 '+pv(.26)+' 万元。现金流只由负转正一次，逐步二分，将区间缩到净现值接近 0，得到 IRR 约 '+fixed(irrR.r*100)+'%。教材备选值 25.87% 最接近，代回原式的净现值仍有 '+pv(.2587)+' 万元。按题目选择最合适的选项，精算请保留自己的计算结果。\n\n'
}
function workbook(solved){
 const label=solved?'计算推导':'计算题册',other=solved?'计算题册':'计算推导';
 let number=0;
 const parts=lab.topics.filter(t=>t.sets?.length).map(t=>{
 const start=number+1;
 const body=t.sets.map(s=>{
   const main=lab.markdown(s,undefined,2,solved).trim();
   const n=pad(++number);
   const buttons=labOpen(lab.path(s))+'　·　'+mate(lab.path(s),solved)+'　·　'+pmHref(pmFind(s.code),'回看讲义')+(s.casePair?'　·　'+app('对应案例',pmSolvePath(...s.casePair)):'');
   const name=main.split('\n')[0];
   return main.replace(name,'## '+n+'　'+name.slice(3)+'\n\n'+buttons)
 }).join('\n\n');
 return {body,range:pad(start)+'–'+pad(number)+'　'+t.title+'　'+t.blurb}
 });
 test.equal(number,lab.all.length);
 return '# '+label+'　'+number+' 组自测与两项加练\n\n'+intro+'　·　'+app('计算推演','major/lab')+'　·　['+other+']('+other+'.md)　·　[案例讲评](案例视频.md)\n\n'+(solved?'每题按题册序号给出建模过程、推导与自测参考值。表内分步值为近似显示，保留完整精度到最后。':'先合上讲解，列公式、代数值、写单位，再补一句对项目的影响。空格对应站内核对项，网页可改动参数并保存草稿。')+'覆盖第 21 章例 1 至例 24 和 6 道章末题的计算要点，另有自编案例与变式。默认题设共 '+marks+' 项数值核对，末尾另列两项加练。教材例题按计算条件整理，题目、图表和讲评采用教学表述。\n\n'+parts.map(s=>'- '+s.range).join('\n')+'\n- 加练 A　赶工费用与双代号网络\n- 加练 B　内部收益率试算\n\n'+parts.map(s=>s.body).join('\n\n')+'\n\n'+extraMath(solved);
}
for(const flag of [false,true])saveFile((flag?'计算推导':'计算题册')+'.md',workbook(flag));

const clinic=pmClinic,coach=pmPrintData['major-clinic'],cDur=time(Math.round(clinic.totalTime));
const cxDoc=(n,more=false)=>'辨析-'+pad(n)+(more?'-解析':'')+'.md';
const cr=(n,more=false,t)=>localM(cxDoc(n,more),t||(more?'答案与解析':'空白题纸'));
const avLink=(n,ext)=>localM('../../web/clinic/c'+n+'.'+ext,ext==='mp4'?'MP4':'中文字幕');
const cq=(o,j=0)=>coach.items[pmDash(o.code)][j];
const cxPDF=(o,j=0)=>pdf('major-clinic',cq(o,j),(j?'解析':'题纸')+'第 '+cq(o,j)+' 页');
const cpath=o=>clinic.path(o);
const ca=o=>'ABC'[o.key]+'　'+o.options[o.key];
const ctime=o=>pmClock(o.start);
const sectionC=n=>clinic.films[n-1];
const cxSpeak='26 组辨析课共 '+clinic.all.length+' 道原创三选一，时长 '+cDur+'，包含想题和看板书的时间。第 11.3.1 题用文字讲评，其余题配合成普通话和中文字幕。';
const tabC=clinic.films.map(f=>{
 const n=f.n,one=f.rows[0];
 const g=[
  cr(n,false,pad(n)+'　'+f.title),
  String(f.rows.length),app('答题',cpath(one))+' · '+app('离线',cpath(one),true),cr(n,true,'解析'),
  [0,1].map(j=>pdf('major-clinic',cq(one,j),span([cq(one,j),cq(f.rows.at(-1),j)]))).join(' / '),
  app(pmClock(Math.round(f.seconds)),clinic.play(f))+' · '+avLink(n,'mp4')+' · '+avLink(n,'srt')
 ];
 return '| '+g.join(' | ')+' |'
}).join('\n');
saveFile('考点辨析课.md','# 信息系统项目管理师 · 考点辨析课\n\n'+intro+'\n\n'+app('先答后听',clinic.base)+'　·　'+app('离线练习',clinic.base,true)+'　·　'+app('录入纸上答案',clinic.base+'/mark')+'　·　'+app('大纲成绩',clinic.base+'/report')+'　·　'+app('选印错题',clinic.base+'/paper/miss')+'　·　'+pdf('major-clinic',null,'A4 练习册 '+coach.pages+' 页')+'　·　'+pdf('major-clinic',coach.toc.answers,'答案速查表')+'\n\n'+cxSpeak+'每个教材学习项和大纲补充单元各一道。用来辨清概念和边界，题量、选项数、计时均为随堂练习安排。\n\n## 用法\n\n1. **找漏洞**　先做每行的空白题纸。选出答案后写一句理由，再去对应的解析。把最容易误选的那个词圈出来，次日用空白纸重答。\n2. **按日练**　从[30 天强化](30天强化.md)或[60 天稳步](60天稳步.md)进入当天的辨析课。网页可按 A、B、C 键作答，订正后从待订正列表移除。直接查看答案、播放视频和看文字都不计分。\n3. **对照教材**　解析按题标注教材印刷页、精讲页和小节。练习册的题号对应讲义编号，解析页右上角二维码从本页第一题开始。'+app('按印刷页查课','major/page')+'。\n\n4. **纸上批改**　练习册第 4 至 100 页是空白题纸，扫右上角二维码打开该页答卷。也可在'+app('离线批改',clinic.base+'/mark',true)+'里输入页码。按题序填 A、B、C，跳过一道就用一个短横线占位。第 4 页的 A－CB 表示跳过第二题。选择“仅核对”可预览，选择“批改并记录”才更新错题本。答卷可导出为复盘清单。\n5. **找出盲点**　在'+app('大纲成绩',clinic.base+'/report')+'中筛选“已标掌握但答错”。271 个考点对应 405 道题，同一考点的所有题最近都答对才记为全答对。24 道章末题另计。连播时可勾选“揭晓前暂停”。\n\n## 题纸与讲评\n\n| 章名与空白题纸 | 题数 | 练习 | 核对 | PDF 题纸 / 解析 | 连播与本地文件 |\n| --- | ---: | --- | --- | --- | --- |\n'+tabC+'\n\n第 25、26 项分别为大纲补充的职业道德、专业英语。链接中的“离线”、MP4、中文字幕及 PDF 可在解压完整离线包后打开。两个版本的进度分别保存在浏览器里，学习设置里可导入导出。\n');
for(const f of clinic.films){
 const n=f.n,first=f.rows[0],trail=localM('考点辨析课.md','课程索引')+'　·　'+doc(n)+'　·　'+app('大纲对照','major/syllabus/'+n);
 const dest=clinic.play(f,first);
 const introQ=cr(n,true,'打开答案与解析')+'　·　'+app('在线答题',cpath(first))+'　·　'+app('离线答题',cpath(first),true)+'　·　'+cxPDF(first)+'　·　'+app('打印本组',clinic.base+'/paper/'+n)+'　·　'+app('录入本组',clinic.base+'/mark/'+n)+'　·　'+app('离线录入',clinic.base+'/mark/'+n,true);
 const qs=f.rows.map(o=>{
  return '## '+pad(o.i+1)+'　'+o.code+'\n\n'+o.prompt+'\n\n'+o.options.map((z,i)=>'- [ ] '+'ABC'[i]+'　'+z).join('\n')+'\n\n判断依据 _________________________________\n\n'+app('单题练习',cpath(o))+'　·　'+cxPDF(o)+'　·　'+app('按本页录入',clinic.base+'/mark/p'+cq(o))
 });
 saveFile(cxDoc(n),'# '+pmCaption(n)+' · 考点辨析题纸\n\n'+trail+'\n\n'+introQ+'\n\n本组 '+f.rows.length+' 题，每题只选一项。答题后再核对关键条件和排除理由。\n\n'+qs.join('\n\n')+'\n\n---\n\n'+cr(n,true,'核对本组答案')+(n<26?'　·　'+cr(n+1,false,'下一组题纸'):''));
 const entry=cr(n,false,'回到题纸')+'　·　'+app('整章连播',dest)+'　·　'+app('离线播放',dest,true)+'　·　'+avLink(n,'mp4')+'　·　'+avLink(n,'srt')+'　·　'+cxPDF(first,1);
 const answers=f.rows.map(o=>{
  const route=clinic.play(f,o);
  const u=o.u,back=(o.page?app('教材第 '+o.page+' 页','major/page/'+o.page):app('大纲第 '+n+' 项','major/syllabus/'+n));
  const lead=[back,pg(u,'讲义第 '+span(pmBookRange(u))+' 页'),cxPDF(o,1),app('重做本题',clinic.path(o)),app('讲评 '+ctime(o),route),app('离线定位',route,true)].join('　·　');
  const related=[pmHref(u,'看精讲'),goLocal(u,'离线微课',true),app('闭卷默写',pmDrillPath(u,n,'all'))];
  if(!u.exercise&&u.scope)related.push(app('大纲 '+u.scope,'major/syllabus/'+n+'/'+pmDash(u.scope)));
  return '## '+pad(o.i+1)+'　'+o.title+'\n\n'+lead+'\n\n'+o.prompt+'\n\n**'+ca(o)+'**　'+o.clue+'\n\n'+o.ex+'\n\n'+(o.script?'**讲解字幕**　'+o.script:'**文字讲评**　先查能承受多大的风险，再确定要留多少储备、采用哪种方法来估算。')+'\n\n'+related.join('　·　')
 });
 saveFile(cxDoc(n,true),'# '+pmCaption(n)+' · 辨析课答案与解析\n\n'+trail+'\n\n'+entry+'\n\n**答案速查**　'+f.rows.map(o=>pad(o.i+1)+' '+ca(o)[0]).join('　')+'\n\n'+answers.join('\n\n')+'\n\n---\n\n'+cr(n,false,'重做本组题纸')+'　·　'+localM('考点辨析课.md','全部课程'));
}

const wk=pmWorkshop,wkBook=pmPrintData['major-workshop'];
const wkDoc=(n,more=false)=>'章末'+(more?'讲评':'题纸')+'-'+pad(n)+'.md';
const wd=(n,a,t)=>localM(wkDoc(n,a),t||(a?'分步讲评':'空白题纸'));
const wkPDF=(o,a=false)=>{const p=wkBook.items[o.code][+a];return pdf('major-workshop',p,(a?'讲评':'题纸')+'第 '+p+' 页')};
const wDur=time(Math.round(wk.totalTime)),allDur=time(Math.round(pmDura(pmSections)+sum(pmSolutions.map(v=>v.seconds))+clinic.totalTime+wk.totalTime+pmEvidence.totalTime+pmAtlas.totalTime+pmWeave.totalTime+pmBoard.totalTime+pmTrail.totalTime));
const wkIntro='按教材 24 章的 238 个习题和分问编写原创追问，共 '+wDur+'，时长含读题、解题与教材对照。'+wk.all.filter(o=>o.quiet).map(o=>o.code).join('、')+' 采用文字讲评，其他追问配合成普通话与中文字幕。';
const wkFilm=(f,ext)=>localM('../../web/'+f.file+'.'+ext,ext==='mp4'?'MP4':'中文字幕');
const wkIndex=wk.films.map(f=>{
 const n=f.n,one=f.rows[0],both=wkBook.chapters[n];
 const head=wd(n,false,pad(n)+'　'+f.title),pages=['q','a'].map(x=>pdf('major-workshop',both[x][0],span(both[x]))).join(' / ');
 const links=app('作答',wk.path(one))+' · '+app('离线',wk.path(one),true);
 return '| '+[head,f.rows.length,links,wd(n,true,'分步讲评'),pages,app(pmClock(Math.round(f.seconds)),wk.play(f,one))+' · '+wkFilm(f,'mp4')+' · '+wkFilm(f,'srt')].join(' | ')+' |'
}).join('\n');
saveFile('章末讲评.md','# 信息系统项目管理师 · 章末讲评与原创追问\n\n'+intro+'\n\n'+app('选择章节或找错题',wk.base)+'　·　'+app('本地练习',wk.base,true)+'　·　'+pdf('major-workshop',null,'章末讲评 · '+wkBook.pages+' 页')+'　·　'+app('打印错题与收藏',wk.base+'/paper')+'\n\n'+wkIntro+'\n\n先打开题纸，遮住讲评，写下判断依据和结论。索引中的章名链接到题纸，每章的解法单独成篇。可先试[第 10 章赶工费率](../../web/index.html#pm/major/workshop/10/13)，然后在[赶工推演](../../web/index.html#pm/major/lab/crash)调整工期，检查不同目标下的最低追加费用。\n\n题号按本册编排，遇到原书案例的分问就拆开练。每题旁边的“原书”标记用于翻书，选择题字母只适用于第四版原选项。题面、两步推理和讲评均为教学整理。原题、图表和完整选项请查教材。自评、草稿、笔记和收藏保存在当前浏览器，换设备时可导出备份。\n\n| 章节与题纸 | 追问 | 动手练 | 核对 | PDF 题纸 / 解析页 | 连播与文件 |\n| --- | ---: | --- | --- | --- | --- |\n'+wkIndex);
for(const f of wk.films){
 const n=f.n,trail=localM('章末讲评.md','全部章节')+'　·　'+doc(n)+'　·　'+app('本章练习',wk.chapter(n))+'　·　'+app('离线练习',wk.chapter(n),true);
 const q=f.rows.map(o=>{
  const links=[app('写答案',wk.path(o)),app('离线答题',wk.path(o),true),wkPDF(o),app('教材第 '+o.pg+' 页',pmPageIndex(o.pg))];
  return '## '+o.code+'　原书'+o.kind+'\n\n'+links.join('　·　')+'\n\n'+o.prompt+'\n\n判断依据　____________________\n\n结论　____________________'
 }).join('\n\n');
 saveFile(wkDoc(n),'# '+pmCaption(n)+' · 章末追问题纸\n\n'+trail+'　·　'+wd(n,true)+'\n\n共 '+f.rows.length+' 道原创追问，按原书题序编排。每题都能独立作答，不必填写原书选择题的字母。\n\n'+q+'\n\n---\n\n'+wd(n,true,'写完了，核对解法')+'　·　'+app('按章打印',wk.base+'/paper/'+n,true));
 const ans=f.rows.map(o=>{
  const film=wk.play(f,o),caps=[app('看讲评 '+pmClock(o.start),film),app('离线视频',film,true),app('重做',wk.path(o)),wkPDF(o,true)];
  const back=[pmHref(o.u,o.unit+'　'+o.u.caption),pg(o.u,'精讲第 '+span(pmBookRange(o.u))+' 页'),app('对应微课',pmPath(o.u,true),true),app('随堂辨析',clinic.path(clinic.byCode.get(o.u.code)))];
  if(o.u.scope)back.push(app('考纲 '+o.u.scope,'major/syllabus/'+o.u.chapter+'/'+pmDash(o.u.scope)));
  return '## '+o.code+'　'+o.book+'\n\n'+caps.join('　·　')+(o.quiet?'　·　文字讲评':'')+'\n\n**追问**　'+o.prompt+'\n\n1. '+o.why+'\n2. '+o.how+'\n\n'+o.reading+'\n\n**教材对照**　'+app('第 '+o.pg+' 页',pmPageIndex(o.pg))+'，配套 PDF 第 '+(o.pg+15)+' 页。\n\n'+o.ans+'\n\n'+back.join('　·　')
 }).join('\n\n');
 saveFile(wkDoc(n,true),'# '+pmCaption(n)+' · 章末讲评与教材对照\n\n'+trail+'　·　'+wd(n,false)+'\n\n'+app('本章连播',wk.play(f,f.rows[0]))+'　·　'+wkFilm(f,'mp4')+'　·　'+wkFilm(f,'srt')+'　·　'+app('打印本章讲评',wk.base+'/paper/'+n+'/answers',true)+'\n\n先核对原创追问的判断依据和结论，再看原书解法。字母对应教材选项，书面讲评保留完整思路。逐字字幕随视频另附。\n\n'+ans+'\n\n---\n\n'+(n<24?wd(n+1,false,'下一章追问')+'　·　':'')+localM('章末讲评.md','返回目录'));
}
const mgDeck=pmMargin,mgBook=pmPrintData['major-margin'];
const mgName=(n,ans=false)=>'逐页'+(ans?'辨析':'默写')+'-'+pad(n)+'.md';
const mgDoc=(n,ans=false,txt='')=>localM(mgName(n,ans),txt||('第 '+n+' 章'+(ans?'解析':'默写')));
const mgMark=(o,a=false)=>mgBook.items[o.i][+a];
const mgPDF=(o,a=false,txt='')=>pdf('major-margin',mgMark(o,a),txt||((a?'解析':'默写')+'第 '+mgMark(o,a)+' 页'));
const mgIntro='教程印刷第 1–730 页各有练习。同一页涉及多个小节时分开出题，共 788 道原创题、2,028 处关键词，关联 426 个学习项。各题配有问题、提示、参考作答和判断依据。职业道德和专业英语 3 个大纲补充项另见对应课程。';
const mgIndex=mgDeck.groups.map(g=>{
 const n=g.n,first=g.list[0],end=g.list.at(-1);
 const qp=[mgMark(first),mgMark(end)],ap=[mgMark(first,true),mgMark(end,true)];
 return '| '+[doc(n),first.p+'–'+end.p,g.list.length,sum(g.list.map(o=>o.keys.length)),mgDoc(n,false,'默写')+' · '+mgDoc(n,true,'辨析'),mgPDF(first,false,span(qp))+' · '+mgPDF(first,true,span(ap)),app('练习',mgDeck.base+'/'+n)+' · '+app('离线',mgDeck.base+'/'+n,true)].join(' | ')+' |'
}).join('\n');
saveFile('逐页精读.md','# 逐页精读 · 730 页教材自测\n\n'+intro+'\n\n'+app('开始精读',mgDeck.base)+'　·　'+app('离线精读',mgDeck.base,true)+'　·　'+pdf('major-margin',null,'默写与解析 · '+mgBook.pages+' 页')+'　·　'+app('选印错题',mgDeck.base+'/paper/miss',true)+'　·　[按页查课](按页查课.md)\n\n'+mgIntro+'\n\n## 用法\n\n1. **找位置**　书页取教材正文下方的印刷页码。手上的 PDF 有 15 页前置内容，在站内可搜“PDF 347”直达教材第 332 页，也能搜“302–309”。页码后有字母表示同页多题。下表最后两列分别指配套默写册的页码和网页版入口。\n2. **先想再写**　遮住填空提示，用自己的话解释概念。如果是计算，写出公式、代入、单位和判断。需要帮助时，点开一处关键词。站内可从课程或考纲条目进入，也能从板书跳转到当页。\n3. **检验理由**　对照“辨析”一栏。网页提示只比对关键词，遇到同义表达要自己判断。选“待巩固”后进入错题本。自评通过后依次间隔 3、7、14、30、60 天复习。进度独立于课程掌握。\n4. **回到原文**　试做'+app('第 332 页',mgDeck.path(mgDeck.find(332)))+'，定位'+app('对应板书',mgDeck.watch(mgDeck.find(332)),true)+'。同页多题可试'+app('教材第 718 页的四题',mgDeck.path(mgDeck.find(718)),true)+'。视频对应所在知识点，精读问答为配套网页板书。教材原文、图表与题干请对照原书。\n\n## 全书索引\n\n| 章节 | 印刷页码 | 题数 | 空位 | Markdown | PDF 默写 · 解析 | 应用 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+mgIndex+'\n\n[复习记录 · 可复印](../../web/print/major-margin.pdf#page=3)　·　'+pdf('major-margin',mgBook.toc.answers,'自评方法')+'　·　[2023 版大纲对照](大纲对照.md)');
for(const g of mgDeck.groups){
 const n=g.n,lesson=pmCaption(n),scope='c'+n;
 const head='[返回逐页精读](逐页精读.md)　·　'+doc(n)+'　·　'+app('在线精读',mgDeck.base+'/'+n)+'　·　'+app('离线精读',mgDeck.base+'/'+n,true);
 for(const a of [false,true]){
  const key=a?'解析与辨析':'闭卷默写';
  const bits=g.list.map(o=>{
   const p='## '+mgDeck.rowName(o)+'　'+o.name+'\n\n';
   const track=[o.code+'　'+o.u.caption,'教材 '+o.p+' 页','PDF '+(o.p+15)+' 页',mgPDF(o,a)];
   const action=[app('在线作答',mgDeck.path(o,scope)),app('本地作答',mgDeck.path(o,scope),true)];
   if(a)action.push(app('板书',mgDeck.watch(o),true),goLocal(o.u,'微课 '+pmClock(o.u.start),true),goLocal(o.u,'讲义'),pg(o.u,'精讲第 '+span(pmBookRange(o.u))+' 页'));
   if(a&&o.u.scope)action.push(app('大纲 '+o.u.scope,'major/syllabus/'+o.n+'/'+pmDash(o.u.scope),true));
   const main=a?'**参考作答**　'+o.answer+'\n\n**辨析**　'+o.reason:'**提示**　'+o.answer.replace(/【([^【】]+)】/g,(_,w)=>'＿'.repeat(Math.max(3,Math.ceil(w.length*1.24))))+'\n\n判断依据　＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿';
   return p+track.join('　·　')+'\n\n'+o.prompt+'\n\n'+main+'\n\n'+action.join('　·　')
  }).join('\n\n');
  saveFile(mgName(n,a),'# '+lesson+' · '+key+'\n\n'+head+'\n\n'+mgDoc(n,!a)+'　·　'+mgPDF(g.list[0],a)+'　·　'+app('打印本章',mgDeck.paperLink(scope,a?'answers':'questions'),true)+'\n\n本章 '+g.list.length+' 道原创题、'+sum(g.list.map(o=>o.keys.length))+' 处关键词。题号取印刷页码，多题共页用字母区分。'+(a?'【】内标出关键词，结合上下文解释理由。':'先遮住提示独立作答，再填空。横线长度不代表字数。')+'\n\n'+bits+'\n\n---\n\n'+mgDoc(n,!a)+'　·　[逐页精读目录](逐页精读.md)'+(n<24?'　·　'+mgDoc(n+1,false,'下一章练习'):''))
 }
}

const evDeck=pmEvidence,evBook=pmPrintData[evDeck.book];
const ax=pmAtlas,abook=pmPrintData[ax.book],aa=ax.art;
const atIntro='第 4 版正文中按编号收录 217 幅图和 122 张表，包含 36 张跨页图表的 40 处续表。24 节图表课合计 '+time(Math.round(ax.totalTime))+'，其中 329 张有普通话导入，共 '+time(Math.round(ax.voiceTime))+'，其余时间用于动画、读法板书、作答与核对。另有 10 张全程为静音图解。';
const afile=(n,a)=>'图表'+pad(n)+'-'+PM.titles[n]+(a?'-图解与答案':'-练习纸')+'.md';
const amark=(n,a,title)=>localM(afile(n,a),title||(a?'图解与答案':'练习纸'));
const asset=(n,ext)=>'图表精讲/视频/a'+n+'.'+ext;
const adir='图表精讲/图解';
fs.mkdirSync(dest+'/'+adir,{recursive:true});
const apart=(n)=>localM(asset(n,'mp4'),'MP4')+' · '+localM(asset(n,'srt'),'中文字幕');
const astart=(f)=>[app('在线观看 '+duration(f.seconds),ax.resume(f)),app('本地连播',ax.resume(f),true),apart(f.n)].join('　·　');
const arow=(o,a=true)=>pdf(ax.book,o.print[+a],(a?'图解':'题纸')+'第 '+o.print[+a]+' 页');
const aOpt=(k='all',a=false)=>app('按范围选印',ax.paperPath(k,a),true);
const aRange=(f,i)=>pdf(ax.book,f.rows[0].print[i],span([f.rows[0].print[i],f.rows.at(-1).print[i]]));
const atIndex=ax.films.map(f=>'| '+[app(pmCaption(f.n),ax.chap(f.n),true),f.rows.filter(o=>!o.table).length+' / '+f.rows.filter(o=>o.table).length,amark(f.n,false)+' · '+amark(f.n,true),aRange(f,0)+' / '+aRange(f,1),astart(f),duration(f.voice)].join(' | ')+' |').join('\n');
const atMatrix=[[ax.matrixURL(),'49 个过程'],[ax.matrixURL('goals'),'八大绩效域'],[ax.base+'/haul','调运方案推演'],[ax.base+'/decision','七种准则'],[ax.refPath(),'标准索引']];
const atroute=(title,path,detail)=>[app(title,path),'　·　',app('离线',path,true),'　',detail].join('');
const aproc=ax.process.map(p=>'| '+[app(p.c.code,ax.matrixURL(p.c.code),true),p.area,p.group,p.name,app(p.o.tag,ax.path(p.o),true),app(p.table.tag,ax.path(p.table),true),app(p.c.name,evDeck.path(p.c),true)].join(' | ')+' |').join('\n');
const agoal=ax.goals.map(g=>'| '+[app(g.f.title,ax.path(g.o),true),g.o.tag,g.f.rows.map(c=>app(c.code+' '+safe(c.focus),ax.matrixURL(c.code),true)).join(' · ')].join(' | ')+' |').join('\n');
const astd=ax.standards.map(r=>'| '+[app(r.ref,ax.refPath(r),true),safe(r.name),safe(r.why),app(r.p,pmPageIndex(r.p),true)].join(' | ')+' |').join('\n');
const asub=ax.all.filter(o=>!o.length).map(o=>app(o.tag,ax.play(o),true)).join('、');
const selectedScenarios=[
 [ax.matrixURL('P18'),'从排程到案例','选“制订进度计划”，对照图 10-12 和输入输出表，再解释两条并行路径为什么不能占用同一位工程师。'],
 [ax.matrixURL('G39'),'从目标到证据','在 G39 分开核对时间和资金。进度储备多一天，能抵销资金储备少一万元吗？'],
 [ax.base+'/haul','运费 79 → 69 → 68','点击运价格子，先找检验数为正的格子。试改调整量，核查供需、回路和最小费用。'],
 [ax.base+'/decision/5','风险系数与进货量','从风险系数 1 开始，改成 0，观察最优进货量从 20 件变成 30 件。把需求 10 件的概率改成 100%，其他清零，看看结果。'],
 [ax.refPath(),'标准号自查','遮住标准号或用途后再说出答案，核对标准主题。编号按第 4 版教材列示，引用时另查有效版本。'],
 [ax.base+'/report','筛选需要重做的图表','先自评，次日重做待巩固题。通过后按 3、7、14、30、60 天间隔复习。']
];
saveFile('图表精讲.md','# 图表精讲 · 339 道读图练习\n\n'+intro+'\n\n'+[app('在线课程',ax.base),app('离线课程',ax.base,true),pdf(ax.book,null,'图表精讲 · 445 页'),aOpt()].join('　·　')+'\n\n'+atIntro+'每张含重绘图解、读法、应用题、解题依据与易错点。跨页表按表号计一次，练习和解法按编号自主编写。\n\n## 用一张图练一次判断\n\n1. 先打开练习纸。圈出要判断的量、发生的时点和可以改变的条件，独立写出推理。\n2. 看图解和答案。图解提炼原理和数据关系，详细图形、坐标和长表可按教材页码核对。点视频分段链接可回到讲解或练习位置。\n3. 在网页自评。课程默认停在答案前，单题练习与视频共用草稿。直接打开离线 MP4 时，请自行暂停。\n\n'+selectedScenarios.map(([path,t,s])=>'- '+atroute(t,path,s)).join('\n')+'\n\n## 章节、视频和打印范围\n\n表内 PDF 页码指图表讲义。第 4–97 页为题纸，第 98–436 页为图解，每张一页，附录第 437–445 页。同页只想打印某一道题，可在网页勾选后用浏览器打印。完整离线文件放在“图表精讲/视频”，字幕文件按 MP4 时间轴编排。\n\n| 教材章节 | 图 / 表 | Markdown | 题纸 / 解析页 | 视频与字幕 | 语音时长 |\n| --- | --- | --- | --- | --- | --- |\n'+atIndex+'\n\n静音图解包括 '+asub+'。站点用动画配合讲师音轨与字幕播放，离线包另含可独立观看的 MP4。合成语音中的术语、数字和缩写请与画面核对。\n\n## 十大管理与五大过程组\n\n'+atroute('过程矩阵',ax.matrixURL(),'启动 2 个，规划 24 个，执行 10 个，监控 12 个，收尾 1 个。')+'　'+pdf(ax.book,437,'打印矩阵')+'\n\n| 编号 | 领域 | 过程组 | 过程 | 数据流 | 过程表 | 联训情境 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+aproc+'\n\n## 八大绩效域与 39 项目标\n\n'+atroute('目标矩阵',ax.matrixURL('goals'),'先说明判断标准，再选一条项目证据验证效果。')+'　'+pdf(ax.book,438,'打印对照表')+'\n\n| 绩效域 | 表号 | 选择一项，检验预期目标 |\n| --- | --- | --- |\n'+agoal+'\n\n## 对照三组计算\n\n- '+app('双代号网络',ax.path(ax.get('f10-25')),true)+'　'+app('赶工试算','major/lab/crash',true)+'　'+pdf(ax.book,439,'最低增量证明')+'\n- '+app('运输与位势',ax.base+'/haul',true)+'　'+pdf(ax.book,440,'调整量与费用下界')+'\n- '+app('进货与损失',ax.base+'/decision',true)+'　'+pdf(ax.book,441,'七种准则的结果')+'\n\n## 教材列举的 71 项技术标准\n\n'+app('按编号和用途查找',ax.refPath(),true)+'　·　'+pdf(ax.book,442,'打印索引')+'。以教材第 719–729 页列举的标准和分部为范围，仅用于备考识记。术语和用途为归纳短句。\n\n| 标准编号 | 主题简写 | 应用场景 | 教材页 |\n| --- | --- | --- | --- |\n'+astd);
for(const f of ax.films){
 const n=f.n;
 for(const a of [false,true]){
  const head='[图表精讲目录](图表精讲.md)　·　'+doc(n)+'　·　'+amark(n,!a)+'　·　'+aOpt('c'+n,a)+'　·　'+app('离线按张练习',ax.chap(n),true);
  const lines=f.rows.map(o=>{
   const x=pmCut(o.scope),imagefile=adir+'/'+o.k+'.svg';
   const meta='教材第 '+o.pg+' 页　·　'+app('PDF 第 '+(o.p+15)+' 页起',pmPageIndex(o.p),true)+'　·　'+goLocal(o.u,'小节 '+o.code)+'　·　'+app('大纲 '+o.scope,'major/syllabus/'+x.chapter+'/'+pmDash(x.scope),true)+'　·　'+arow(o,a);
   const prompt=(o.hint?'**已知条件**　'+o.hint+'\n\n':'')+'**应用题**　'+o.prompt;
   const part='## '+o.tag+'　'+(a?o.name:o.code)+'\n\n'+meta+'\n\n'+prompt+'\n\n';
   const site=[app('在线作答',ax.path(o)),app('本地练习',ax.path(o,'c'+n),true),app('板书 '+pmClock(o.t[2]),ax.play(o,2),true)].join('　·　');
   if(!a)return part+'我的判断与依据\n\n______________________________\n\n______________________________\n\n'+site;
   const svg=aa.svg(o.k,o.mode,o.nodes,1,'day',o.title);
   test(svg.includes('viewBox="0 0 1152 360"')&&!/<script\b/i.test(svg));
   fs.writeFileSync(dest+'/'+imagefile,svg,'utf8');
   const nodes=o.nodes.map(s=>{let [k,v]=s.split('=');return '- **'+k+'**　'+v}).join('\n');
   const start=app('在线观看 '+pmClock(o.t[0]),ax.play(o)),slots=o.t.slice(0,5).map((s,j)=>app(['看图','读法','作答','核对','易错点'][j]+' '+pmClock(s),ax.play(o,j),true)).join(' · ');
   const cues=o.subs.length?o.subs.map(([u,v,s])=>'> '+pmClock(o.t[0]+.5+u)+'　'+s).join('\n>\n'):'本张为静音图解。';
   const process=ax.process.find(p=>p.o===o),goal=ax.goals.find(g=>g.o===o);
   const link=process?app('过程矩阵',ax.matrixURL(process.c.code),true)+'　·　'+app('案例联训 '+process.c.code,evDeck.path(process.c),true):goal?goal.f.rows.map(c=>app('目标 '+c.code,ax.matrixURL(c.code),true)).join('　·　'):'';
   return part+'!['+o.title+']('+imagefile+')\n\n'+nodes+'\n\n**图解读法**　'+o.note+'\n\n**参考解法**　'+o.answer.replace(/【([^】]+)】/g,'**$1**')+'\n\n**易错点**　'+o.trap+'\n\n'+start+'　·　'+site+(link?'\n\n'+link:'')+'\n\n**本地分段**　'+slots+'\n\n'+cues
  });
  saveFile(afile(n,a),'# '+pmCaption(n)+' · 图表'+(a?'图解与答案':'练习纸')+'\n\n'+head+'\n\n'+f.rows.length+' 张。'+(a?'图解按教学目的重绘。复述时遮住答案里的关键词，再检查自己能否补出推理。':'先独立写出结论和判断依据，再对照图解核验。题号与教材对应。')+'\n\n'+(a?astart(f)+'\n\n':'')+lines.join('\n\n---\n\n')+'\n\n'+head+'\n')
 }
}

const evName=(f,a)=>'联训'+pad(f.n)+'-'+f.title+'-'+(a?'分步解析':'情境题纸')+'.md';
const evDoc=(f,a,t)=>localM(evName(f,a),t||(a?'分步解析':'情境题纸'));
const evLocal=(f,s='.mp4')=>'../../web/'+f.file+s;
const evIntro='案例联训共 88 题，覆盖 49 个管理过程与 39 项绩效目标。18 节视频全长 '+time(Math.round(evDeck.totalTime))+'，包含约 '+Math.round(evDeck.voiceTime/60)+' 分钟普通话导入及中文字幕，其余为读题、动态推演、分步答案和易错提醒。';
const evPaper=(o,a=false)=>pdf(evDeck.book,evBook.items[o.code][+a],(a?'解析':'题纸')+'第 '+evBook.items[o.code][+a]+' 页');
const evIndex=evDeck.films.map(f=>{
 const start=f.rows[0],end=f.rows.at(-1);
 const ref=(a)=>pdf(evDeck.book,evBook.items[start.code][+a],span([evBook.items[start.code][+a],evBook.items[end.code][+a]]));
 const links=app('作答',evDeck.setPath(f))+' · '+app('离线练习',evDeck.setPath(f),true);
 return '| '+[app(f.no+'　'+f.title,evDeck.setPath(f)),start.code+'–'+end.code,evDoc(f,false)+' · '+evDoc(f,true),links,ref(false)+' / '+ref(true),app('连播 '+duration(f.seconds),evDeck.resume(f),true)+' · '+localM(evLocal(f),'MP4')+' · '+localM(evLocal(f,'.srt'),'SRT')].join(' | ')+' |'
}).join('\n');
const evFocus=[['P06','G22','变更获批后怎样证明已生效'],['P23','G32','估算怎样支持决策'],['P42','G39','怎样核实风险应对与储备'],['P45','G21','采购到货与合同履行'],['P49','G01','干系人出席与有效参与']].map(([p,g,t])=>'| '+[t,...[p,g].map(s=>{const o=evDeck.get(s);return app(o.title,evDeck.path(o),true)+' · '+evPaper(o,true)})].join(' | ')+' |').join('\n');
saveFile('案例联训.md','# 案例联训 · 十大管理与八大绩效域\n\n'+intro+'\n\n'+app('进入联训',evDeck.base)+'　·　'+app('本地练习',evDeck.base,true)+'　·　'+pdf(evDeck.book,null,'联训全册 · 141 页')+'　·　'+app('按漏项补练',evDeck.base+'/report')+'　·　'+app('按条件选印',evDeck.paperPath(),true)+'\n\n'+evIntro+'\n\n以三家医院共建转诊平台为虚构背景。每题独立设定约束，判断依据以当题为准。以下参考答案用于练习，评分项由本站按案例提炼。教材页码均为第 4 版印刷页。\n\n## 怎样练\n\n1. 从'+app('P18 一个人两条路',evDeck.path(evDeck.get('P18')))+'开始，先写项目经理根据什么作判断、用什么方法、交付什么结果。计算写出假设、列式和单位。再看'+app('资源平衡图解',evDeck.play(evDeck.get('P18'),'diagram'),true)+'，辨认逻辑路径与资源约束。\n2. 做完过程题 P，再做关联目标题 G。写清记录来源、实际值与目标的差异，以及如何确认行动生效。纸质练习可复印[复习记录](../../web/print/major-evidence.pdf#page=3)和[自评说明](../../web/print/major-evidence.pdf#page=53)。\n3. 逐项勾选实质正确的内容，每道题三项。口述或纸面答案也可自评。漏写项会进入错题本，第二天复练。三项齐全后依次间隔 3、7、14、30、60 天。记录保存在当前浏览器，切换设备或在线、离线环境前可导出备份。\n\n## 同一件事，换个角度\n\n| 练习目标 | 过程题 | 绩效目标题 |\n| --- | --- | --- |\n'+evFocus+'\n\n## 课程与题纸\n\n| 专题 | 题号 | Markdown | 应用 | 题纸 / 解析页 | 视频与字幕 |\n| --- | --- | --- | --- | --- | --- |\n'+evIndex+'\n\n## 按题号查课\n\n| 题号与作答 | 对照课 | 起点 | 题纸与解析 | 换个角度 |\n| --- | --- | --- | --- | --- |\n'+evDeck.all.map(o=>'| '+[app(o.title,evDeck.path(o)),app(o.section+'　'+safe(o.focus),pmPath(o.u),true),app(pmClock(o.start),evDeck.play(o),true),evPaper(o)+' · '+evPaper(o,true),evDeck.paired(o).map(q=>app(q.code,evDeck.path(q),true)).join(' · ')].join(' | ')+' |').join('\n'));
for(const f of evDeck.films){
 const head='[案例联训目录](案例联训.md)　·　'+doc(f.ch)+'　·　'+app('本组在线练习',evDeck.setPath(f))+'　·　'+app('离线图解课',evDeck.resume(f),true)+'　·　'+localM(evLocal(f),'MP4')+'　·　'+localM(evLocal(f,'.srt'),'SRT');
 for(const a of [false,true]){
  const intro='片长 '+duration(f.seconds)+'，含普通话情境导入 '+duration(f.voice)+'，另有读题、图解、分步答案和易错点。'+(a?'每题对照三项，结合当题条件判断同义表达。':'先独立写出三点，再对照解析。可将答案填入应用，或用打印纸作答。');
  const rows=f.rows.map(o=>{
   const p='## '+o.title+'\n\n';
   const nav=[app('在线作答',evDeck.path(o)),app('离线作答',evDeck.path(o),true),evPaper(o,a),app('视频 '+pmClock(o.start),evDeck.play(o),true)];
   const focus='**'+o.section+'　'+o.focus+'**　·　'+app('教材表 '+o.table+' · '+o.pg+' 页',pmPageIndex(o.pg),true)+'　·　'+app('大纲 '+o.scope,'major/syllabus/'+o.chapter+'/'+pmDash(o.scope))+'\n\n';
   const text=evDeck.slotNames(o).map((t,j)=>'- [ ] **'+t+'**　'+o.points[j]).join('\n')+'\n\n**易错点**　'+o.error;
   const times=evDeck.moments(o).map((s,j)=>app(['读题','图解','第一点','第二点','第三点','易错点'][j]+' '+pmClock(s),evDeck.play(o,['start','diagram','step1','step2','step3','trap'][j]),true)).join(' · ');
   const cues=o.subs.map(([start,end,s])=>'- '+pmClock(start)+'　'+s).join('\n');
   const extension=o.more.map((s,j)=>{const u=o.course[j];return '### '+evDeck.moreNames[f.goal][j]+'\n\n'+s+(f.goal?'':'\n\n**教材条目**　'+u.items.join('、'))+'\n\n'+app('精讲 '+u.code,pmPath(u),true)+'　·　'+app('微课',pmPath(u,true),true)+'　·　'+pg(u)+'　·　'+app('教材 '+u.page+' 页',pmPageIndex(u.page),true)}).join('\n\n');
   const pairs=evDeck.paired(o).map(q=>app(q.title,evDeck.path(q),true)+'　'+evDoc(evDeck.film(q.n),false,'题纸')).join('　·　');
   return p+nav.join('　·　')+'\n\n'+o.prompt+'\n\n'+(a?focus+text+'\n\n'+extension+'\n\n### 讲评定位\n\n'+times+'\n\n'+cues+'\n\n**换个角度**　'+pairs:evDeck.slotNames(o).map((t,j)=>(j+1)+'. '+t+'　____________________________').join('\n\n'))
  });
  saveFile(evName(f,a),'# 联训 '+pad(f.n)+' · '+f.title+' · '+(a?'分步解析':'情境题纸')+'\n\n'+head+'\n\n'+evDoc(f,!a)+'　·　'+app('本组打印',evDeck.paperPath('s'+f.n,a?'answers':'questions'),true)+'\n\n'+intro+'三院转诊平台为虚构项目，各题条件独立。\n\n'+rows.join('\n\n---\n\n')+'\n\n'+evDoc(f,!a)+'　·　[回到联训目录](案例联训.md)')
 }
}

const wv=pmWeave,wbk=pmPrintData[wv.book],wa=wv.art;
const wIntro='第 8–17 章共 49 个管理过程，按教材总表逐项解释 239 项输入、247 项工具与技术、181 项输出。同一条目在不同过程分别计数。49 节课共 '+time(Math.round(wv.totalTime))+'，开头的情境、选择和推演含 '+time(Math.round(wv.voiceTime))+' 合成普通话和 362 条字幕，另有分栏动画、留时练习及静音板书。';
const wdir='过程拆解',wPath=(p,local=true)=>local?'../../../web/index.html#pm/'+p:pmPublic+p;
const wLink=(t,p,local=true)=>localM(wPath(p,local),t),wPDF=(n,t)=>localM('../../../web/print/major-process.pdf'+(n?'#page='+n:''),t||'第 '+n+' 页');
const wLabel=['线索题纸','关键词默写','逐项详解'],wName=(f,i)=>f.p.id+'-'+wLabel[i]+'.md';
const wDoc=(f,i,t=wLabel[i],base='')=>localM(base+wName(f,i),t),wList=f=>wLabel.map((s,i)=>wDoc(f,i)).join(' · ');
const wCmd=(f)=>[wLink('课程',wv.procPath(f)),wLink('分段播放',wv.viewPath(f)),wLink('在线版',wv.procPath(f),false)].join(' · ');
const wMovie=f=>localM('视频/p'+f.p.num+'.mp4','MP4 '+duration(f.seconds))+' · '+localM('视频/p'+f.p.num+'.srt','字幕');
const wTop='[本组目录](README.md)　·　[高项专题](../README.md)　·　[逐项考纲](../大纲对照.md)　·　[文件交接](文件交接.md)　·　[过程对照](过程对照.md)　·　[条目索引](条目索引.md)';
const wJump=(o,t)=>localM(wName(o.f,2)+'#'+o.k.toLowerCase(),t||o.f.p.name+' '+o.label);
const wLine=(a)=>a.map(o=>wJump(o,o.proc)).join('、')||'—';
const wSheets=['questions','blank','answers'];
const wChapter=(n)=>wv.films.filter(f=>f.p.chapter===n);
fs.mkdirSync(dest+'/'+wdir+'/图解',{recursive:true});
const wSave=(name,s)=>saveFile(wdir+'/'+name,s);
const wGuide=(n)=>wChapter(n).map(f=>'| '+[wDoc(f,2,f.p.id+'　'+f.p.section+' '+f.p.name),f.group,f.cols.map(a=>a.length).join(' / '),wDoc(f,0,'识别')+' · '+wDoc(f,1,'默写'),wPDF(wv.pdfPage(f.one),'题纸')+' · '+wPDF(wv.pdfPage(f.one,true),'详解'),wLink(f.p.title,wv.viewPath(f)),wMovie(f)].join(' | ')+' |').join('\n');
const wIndex=Array.from({length:10},(_,i)=>i+8).map(n=>'## 第 '+n+' 章　'+PM.titles[n]+'\n\n'+localM('../'+docName(n),'回到本章')+'　·　'+wLink('全章练习',wv.setPath('c'+n))+'　·　'+wLink('按章选印',wv.paperPath('c'+n))+'\n\n| 编号与讲义 | 过程组 | 入 / 技 / 出 | 题纸 | 讲义 PDF | 动画分段 | 本地文件 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+wGuide(n)).join('\n\n');
wSave('README.md','# 流动图书馆 · 十大管理与 49 个过程\n\n'+wTop+'\n\n'+wLink('在线学习',wv.base,false)+'　·　'+wLink('离线学习',wv.base)+'　·　'+wPDF(null,'整本讲义 PDF · '+wbk.pages+' 页')+'\n\n'+wIntro+'\n\n案例围绕一辆进入社区的流动图书车展开。情境为教学创作，各题数字独立。列名按输入、工具与技术、输出排列。印刷页码加 15 等于所给教材 PDF 页码。下列讲义 PDF 指本专题的 260 页练习册。\n\n## 建议的第一轮\n\n1. 从'+wDoc(wv.film('P01'),0,'谁让书车出发')+'读起。判断哪个角色能做决定，再写出一项输入、一个使用方法和一份结果。\n2. 在'+wLink('两项对照',wv.pairPath('P26','P12'))+'中比较技术检查和客户验收。把'+wJump(wv.topic('P26-3-3'),'控制质量的输出')+'接到'+wJump(wv.topic('P12-1-4'),'确认范围的输入')+'，再看收尾交接的证据。\n3. 选择'+wLink('只会选，还需默写',wv.setPath('weak'))+'尝试不看选项作答。'+wLink('复习记录',wv.base+'/report')+'会分开保留三类练习结果。错题次日再练，答对后依次间隔 3、7、14、30、60 天。\n4. 试着把'+wLink('资源平衡情境',wv.viewPath(wv.film('P18'),'view'))+'改写成三点案例答案，再去'+wLink('三院转诊平台',evDeck.path(evDeck.get('P18')))+'检验是否能迁移。逐项资料包含判断依据、应用、关键词和书页，所有题目与答案均供练习自查。\n\n'+wIndex+'\n\n## 其他入口\n\n'+[
 ['按词查用法',wv.base+'/term','按总表标题及正文要点反查 1,459 个词。'],
 ['对照两个过程',wv.base+'/compare','可任意选择两项，也有 20 组带辨析说明的练习。'],
 ['文件交接',wv.base+'/route','沿着 12 条案例路线，核实 56 处交接。'],
 ['按需印题',wv.base+'/paper','按过程、章节、错题或路线勾选题目，导出线索、默写题或解析。'],
 ['全书过程矩阵',ax.matrixURL(),'连到表格、数据流图和案例联训。']
].map(([s,p,t])=>'- '+wLink(s,p)+'　·　'+wLink('在线',p,false)+'　'+t).join('\n')+'\n\n视频播放器默认停在答案前。若只想看开场讲解，可切换播放模式。离线 MP4 和同名 SRT 对应整节课，网页内的音轨字幕只适用于单独下载的讲解音频。');
for(const f of wv.films){
 const {p,rows,scenes}=f;
 const ref='图解/'+p.id+'.svg';
 const svg=wa.svg(f,scenes[2].stop-1,{hideSub:true});test(!/<script|undefined|NaN/.test(svg));fs.writeFileSync(dest+'/'+wdir+'/'+ref,svg,'utf8');
 const lift=([k,caption])=>wLink(caption+' '+pmClock(scenes[k].start/12),wv.viewPath(f,scenes[k].key));
 const sub=scenes.slice(0,3).map((s,j)=>'**'+lift([j,['进入情境','核对判断','应用推演'][j]])+'**\n\n'+s.subs.map(([a,b,t])=>'> '+pmClock(s.start/12+.5+a)+'　'+t).join('\n>\n')).join('\n\n');
 const refs=[localM('../'+docName(p.chapter),'本章讲义'),wLink('配套案例',evDeck.path(evDeck.get(p.id))),wLink('数据流图',ax.path(f.grid.o)),wLink('表 '+p.table,ax.path(f.grid.table)),wLink('对应大纲','major/syllabus/'+p.chapter+'/'+pmDash(p.section))].join('　·　');
 const nav=wTop+'\n\n'+wCmd(f)+'　·　'+wList(f)+'　·　'+wMovie(f);
 for(let i=0;i<3;i++){
  const a=i===2,kind=wSheets[i];
  let body=wv.markdown([f.one,...rows],kind,p.id+' '+p.name).replaceAll(pmPublic,'../../../web/index.html#pm/');
  body=body.replace(/\n\n/,()=>'\n\n'+nav+'\n\n'+wLink('选印',wv.paperPath(p.id,kind))+'　·　'+(i!==1?wPDF(wv.pdfPage(f.one,a),a?'讲义解析':'讲义题纸')+'　·　':'')+refs+'\n\n');
  if(a){
   body=body.replace('**'+p.figure[1]+'**',()=> '![过程应用示意图]('+ref+')\n\n**'+p.figure[1]+'**').replace('\n\n- 输入　**','\n\n**三栏各选一项**\n\n- 输入　**');
   let seq=0;
   body=body.replace(/^\*\*(?:输入|工具与技术|输出) \d+\*\*　/gm,m=>{
    const o=rows[seq++];test(m.includes(o.label));return '#### '+o.k+'\n\n'+m
   });
   test.equal(seq,rows.length);
   for(const o of rows){
    const s=wLink('查条目',wv.termPath(o.l.title));
    test(body.includes(s));
    const tk=wLink('默写',wv.path(wv.word(o)))+'　'+s;
    const extra=wLink('教材第 '+o.l.p+' 页',pmPageIndex(o.l.p))+'　'+wPDF(wv.pdfPage(o,true),'讲义第 '+wv.pdfPage(o,true)+' 页')+'　'+wLink('在线练习',wv.path(o),false);
    body=body.replace(tk,()=>tk+'　'+extra)
   }
   body+='\n### 普通话逐句字幕\n\n'+sub+'\n\n'+lift([3,'三栏路线'])+'　·　'+lift([scenes.length-1,'闭卷复述'])+'\n\n### 沿文件回查\n\n'+wv.traces.filter(t=>t.rows.some(o=>o.f===f)).map(t=>'- '+wLink(t.name,wv.base+'/route/'+t.id)+'　'+t.question).join('\n')
  }
  const v=wv.nOf(p.num+1);
  body+='\n\n---\n\n'+wList(f)+'　·　'+(v?wDoc(v,i,'下一节 '+v.p.name)+'　·　':'')+'[回到本组目录](README.md)\n';
  wSave(wName(f,i),body)
 }
}
wSave('文件交接.md','# 顺着文件学 · 12 条路线与 56 处交接\n\n'+wTop+'\n\n每行从左侧的输出追到右侧的输入。括号中的更新表示修订已有文件。具体文件有时属于总表所列“项目文件”或“项目管理计划”的明细。相邻两行可以是分支、汇合和反馈，不必都排成一条直线。\n\n'+wv.traces.map((t,i)=>'## '+pad(i+1)+'　'+t.name+'\n\n'+t.lead+'\n\n**先想一想**　'+t.question+'\n\n'+wLink('在线查看',wv.base+'/route/'+t.id,false)+'　·　'+wLink('练习',wv.setPath(t.id))+'　·　'+wPDF(235+i,'纸质路线')+'\n\n| 文件或成果 | 上游输出 | 下游输入 | 具体用途 |\n| --- | --- | --- | --- |\n'+t.items.map(({a,b,title,reason})=>'| '+[wLink(title,wv.termPath(title)),wJump(a),wJump(b),safe(reason)].join(' | ')+' |').join('\n')+'\n\n**核对**　'+t.conclusion).join('\n\n'));
wSave('过程对照.md','# 两个过程有什么不同 · 20 组情境判断\n\n'+wTop+'\n\n每组先独立写下两个过程各自的动作和证据。对照双方的输入、工具与技术、输出，再说明相似文件的不同用法。\n\n'+wv.pairs.map(([x,y,prompt,reason],i)=>{
 const a=wv.nOf(x),b=wv.nOf(y),url=wv.pairPath(a.p.id,b.p.id);
 return '## '+pad(i+1)+'　'+prompt+'\n\n'+wDoc(a,2,a.p.name)+'　·　'+wDoc(b,2,b.p.name)+'　·　'+wLink('对照练习',url)+'　·　'+wPDF(247+Math.floor(i/4),'打印')+'\n\n'+reason+'\n\n| 栏目 | '+a.p.name+' | '+b.p.name+' |\n| --- | --- | --- |\n'+wa.colNames.map((c,j)=>'| '+c+' | '+[a,b].map(f=>f.buckets[j].map(o=>wJump(o,o.l.title)).join('、')).join(' | ')+' |').join('\n')
}).join('\n\n'));
wSave('条目索引.md','# 按条目查出处\n\n'+wTop+'\n\n下列 149 个总表标题按首次出现排列。点过程编号直接查看讲义相应条目。只有总表标题列为输入、输出、工具或更新。明细、更新内容与相关要点另列。若某文件仅在例子中被提到，请对照实际条目判断是否在该过程产出。\n\n'+wLink('在 1,459 个词中搜索',wv.base+'/term')+'　·　'+wPDF(252,'纸质速查表')+'\n\n'+wv.termList.map(t=>'## '+t.name+'\n\n'+wLink('查词',wv.termPath(t.name))+'　·　'+wLink('练习',wv.setPath(t.k))+'　·　'+wLink('在线查询',wv.termPath(t.name),false)+'\n\n'+t.groups.map((g,i)=>!g.length?'':'- **'+wv.groupLabels[i]+'**　'+wLine(g)).filter(Boolean).join('\n')).join('\n\n'));
const wInChapter=u=>{const a=wv.byCode.get(u.code);if(!a)return '';const o=a[0];return '　·　'+wDoc(o.f,2,'过程拆解 '+o.proc,wdir+'/')+'　·　'+app('本栏练习 '+a.length+' 项',wv.setPath('u'+pmDash(u.code)),true)+'　·　'+app('分段视频',wv.play(o),true)};
const wInScope=x=>wv.byScope.has(x.scope)?app(wv.byScope.get(x.scope).length+' 项',wv.setPath('s'+pmDash(x.scope)),true):'—';
const wOnPage=n=>wv.byPage.has(n)?app(wv.byPage.get(n).length+' 项',wv.setPath('p'+n),true):'—';


const bd=pmBoard,bdDir='绩效推演',bdTitle='海岛联票 · 八大绩效域';
const bdIntro='第 18 章的 39 项预期目标各配一道决策题和两道数字变式，共 117 组、234 个数值空与 39 个处置判断，另有 8 道复述和 39 个论文切入点。8 节动画共 '+time(Math.round(bd.totalTime))+'，含 '+time(Math.round(bd.voiceTime))+' 合成普通话和 278 条字幕，其余时间用于读题、选择、板书和复述。';
const bdTop='[本组目录](README.md)　·　[高项专题](../README.md)　·　[逐项考纲](../大纲对照.md)　·　[按管理过程查目标](过程与目标.md)　·　[临界值实验](临界值实验.md)';
const bdBook=(n,t)=>localM('../../../web/print/major-board.pdf'+(n?'#page='+n:''),t||'第 '+n+' 页');
const bdName=(f,k)=>f.p.id+'-'+['闭卷题纸','图解讲义','复述与写作','字幕与笔记'][k]+'.md';
const bdD=(f,k,t,dir='',id='')=>localM(dir+bdName(f,k)+(id?'#'+id.toLowerCase():''),t);
const bdS=(name,s)=>saveFile(bdDir+'/'+name,s);
const bdMovie=f=>localM('视频/d'+f.p.num+'.mp4','MP4 '+duration(f.seconds))+' · '+localM('视频/d'+f.p.num+'.srt','中文字幕');
const bdDocs=f=>['题纸','图解','练笔','字幕'].map((t,i)=>bdD(f,i,t)).join(' · ');
const bdIndex=f=>[bdD(f,1,f.p.section+' '+f.p.name),f.p.goals.length+' 项',bdDocs(f),bdMovie(f),wLink(f.p.title,bd.viewPath(f,'intro')),bdBook(pmPrintData[bd.book].toc[f.p.id],'导读')].join(' | ');
const bdLocation=(o,t,dir='')=>bdD(o.f,1,t,dir,o.k);
const bdGoal=(o)=>[bdLocation(o,o.k+' '+o.g.name),'表 '+o.f.p.table+' / '+wLink(o.g.page+' 页',pmPageIndex(o.g.page)),wLink(o.g.title,bd.path(o)),wLink(pmClock(o.scene.start/12),bd.play(o)),wLink('改数',bd.simPath(o)),bdBook(bd.pdfPage(o),'题纸')+' · '+bdBook(bd.pdfPage(o,true),'图解')].join(' | ');
fs.mkdirSync(dest+'/'+bdDir+'/图解',{recursive:true});
bdS('README.md','# '+bdTitle+'\n\n'+bdTop+'\n\n'+wLink('在线课程',bd.base,false)+'　·　'+wLink('离线课程',bd.base)+'　·　'+bdBook(null,'练习册 PDF · 101 页')+'　·　'+localM('../'+docName(18),'第 18 章讲义')+'\n\n'+bdIntro+'\n\n## 怎样开始\n\n1. 先用**题纸**算出两项数值，写明分母、方向和单位。判断达标与否时用原值，最终答案保留两位小数。\n2. 观看对应题号的情境与演算，或打开**图解**核对每项选择的理由。写出结论仍然依赖哪些条件。\n3. 点“改数”，只换一个参数，观察结论何时改变。例题中的阈值是虚构的联票项目约定。绩效域的预期目标和检查方法请对照表 18-1、18-2、18-4 至 18-9。\n4. 用**练笔**中的提示换成本人真实项目的事实、权衡和结果，勿把虚构经历当作个人履历。进入 '+wLink('我的复习记录',bd.base+'/report')+' 查看错误、到期项目和草稿。\n\n## 视频和讲义\n\n| 课程 | 目标 | 分册 | 本地视频 | 离线互动 | PDF |\n| --- | --- | --- | --- | --- | --- |\n'+bd.films.map(f=>'| '+bdIndex(f)+' |').join('\n')+'\n\n观看本地 MP4 时配视频文件夹的同名 SRT。网页播放器另有讲解音轨和对应音轨字幕。分段定位、答前暂停、计分、复习与定制打印请用网页。网页成绩保存在当前浏览器，可导出备份。\n\n## 39 项目标速查\n\n| 目标 | 教材 | 情境 | 片段 | 调参 | PDF |\n| --- | --- | --- | --- | --- | --- |\n'+bd.main.map(o=>'| '+bdGoal(o)+' |').join('\n')+'\n\n## 手边工具\n\n'+[['按项目练习','list'],['复述与写作','write'],['选题打印','paper'],['到期与错题','report'],['临界值推演示例','sim/G30/2_5']].map(([t,v])=>'- '+wLink(t,bd.base+'/'+v)+'　·　'+wLink('在线版',bd.base+'/'+v,false)).join('\n'));
for(const f of bd.films){
 const {p,items,scenes}=f;
 const toolbar=bdTop+'\n\n'+bdDocs(f)+'　·　'+bdMovie(f)+'　·　'+wLink('本节课',bd.procPath(f))+'　·　'+wLink('在线',bd.procPath(f),false);
 for(const o of items){
  const a=bd.art.diagram(o.g,o.calc);
  test(!/<script|undefined|NaN/.test(a));fs.writeFileSync(dest+'/'+bdDir+'/图解/'+o.k+'.svg',a,'utf8')
 }
 for(const [j,[m,label]] of bd.modes.entries()){
  let body=bd.markdown(f.tasks,m,p.section+' '+p.name,false);
  body=body.replace('\n\n','\n\n'+toolbar+'\n\n');
  for(const o of items){
   const g=o.g;
   const heading='### '+g.id+'　'+g.title+'\n\n';
   const refs=[bdD(f,0,'闭卷题纸','',g.id),bdD(f,1,'讲义解析','',g.id),bdD(f,2,'联系写作','',g.id),wLink('看视频 '+pmClock(o.scene.start/12),bd.play(o)),wLink('在线片段',bd.play(o),false),bdBook(bd.pdfPage(o,j===1),j===1?'纸上图解':'纸上练习')];
   const others=[wLink('课内题',bd.path(o)),wLink('变式一',bd.path(o.row[1])),wLink('变式二',bd.path(o.row[2])),wLink('调参数',bd.simPath(o)),wLink('写作',bd.path(bd.word(o.k)))];
   const pic='!['+g.concept+' · '+o.calc.answers.join('、')+'](图解/'+g.id+'.svg)\n\n';
   const linked=[localM('../'+wdir+'/'+wName(wv.film(g.p),2),g.p+'　'+g.processName),bdLocation(bd.topic(g.aux),g.aux+'　'+g.relatedName),wLink('案例联训',evDeck.path(evDeck.get(o.k))),wLink('查教材页码',pmPageIndex(g.page))];
   test(body.includes(heading),g.id);body=body.replace(heading,()=>('### '+g.id+'\n\n**'+g.title+'**\n\n'+refs.join('　·　')+'\n\n'+others.join('　·　')+'\n\n'+(j===1?pic+linked.join('　·　')+'\n\n':'')))
  }
  bdS(bdName(f,j),body)
 }
 bdS(bdName(f,3),'# '+p.section+' '+p.name+' · 分段字幕与笔记\n\n'+toolbar+'\n\n时码从本节课开头计算，点击段名进入离线网页对应片段。下方引文是配音字幕，其他文字是静音板书的阅读提示。\n\n'+scenes.map(s=>{
  const {g}=s;
  let t='## '+wLink(pmClock(s.start/12)+'　'+s.title,bd.viewPath(f,s.key))+'\n\n';
  if(s.length)t+=s.subs.map(([a,b,v])=>'> '+pmClock(s.start/12+.5+a)+'　'+v).join('\n>\n');
  else if(s.pane===1)t+=p.entry+'\n\n'+p.remember;
  else if(s.pane===3)t+=g.letters.map((ix,j)=>'- '+'ABC'[j]+'　'+g.options[ix][0]).join('\n');
  else if(s.pane===5)t+=g.fallacy+'\n\n'+g.action;
  else t+=p.prompt+'\n\n'+p.answer+'\n\n'+p.frame;
  if(g&&s.pane===4)t+='\n\n'+bdLocation(bd.topic(g.id),'看逐步演算');
  return t
 }).join('\n\n'))
}
const bdThreshold=(o)=>{
 const {g}=o,rows=bd.changes(g,g.calc),ref=bdLocation(o,g.id+' · '+g.title);
 const data=(c)=>wLink(c.ab.map((v,j)=>v+g.inputs[j][1]).join(' / '),bd.simPath(o,c.ab))+'　'+c.answers.join('、')+'　'+c.status;
 let a='## '+g.id+'　'+g.concept+'\n\n'+ref+'　·　'+wLink('打开原题',bd.simPath(o))+'\n\n'+g.calc.desc+'\n\n'+g.ask+' '+g.limit+'。\n\n输入顺序　'+g.inputs.map(v=>v[0]).join(' / ')+'　·　结果顺序　'+g.calc.labels.join(' / ')+'\n\n';
 if(!rows.length)return a+'单独调整一项，题设范围内结论相同。改变两个量，再查证据是否充分。';
 return a+rows.map(({i,prev,next})=>'### 改变'+g.inputs[i][0]+'　'+prev.ab[i]+' → '+next.ab[i]+'\n\n- '+data(prev)+'\n- '+data(next)+'\n\n'+next.take).join('\n\n')
};
bdS('临界值实验.md','# 一次只改一个数 · 39 个绩效目标\n\n'+bdTop+'\n\n从课内题出发，分别向上或向下寻找让判断发生变化的最近一对相邻整数。某个方向未列出表示此方向内未找到不同结论。先遮住右列自行推断，再点左侧参数复算。\n\n'+bd.main.map(bdThreshold).join('\n\n'));
bdS('过程与目标.md','# 哪个管理过程能提供证据\n\n'+bdTop+'\n\n按管理过程反查对应的绩效推演，回到管理动作检验其效果。这里列出每道题最先建议核查的过程，实际项目中可能需要同时核对多个过程。\n\n'+wv.films.filter(f=>bd.byProc.has(f.p.id)).map(f=>{
 const rows=bd.byProc.get(f.p.id);
 return '## '+f.p.id+'　'+f.p.name+'\n\n'+localM('../'+wdir+'/'+wName(f,2),'过程讲义')+'　·　'+wLink('过程分段课',wv.viewPath(f))+'\n\n'+rows.map(o=>'### '+bdLocation(o,o.k+' '+o.g.name)+'\n\n'+o.g.proc+'\n\n**换一个域再看**　'+bdLocation(bd.topic(o.g.aux),o.g.aux+' '+o.g.relatedName)+'　'+o.g.other).join('\n\n')
}).join('\n\n'));
const bdScope=x=>bd.byScope.has(x.scope)?bdD(bd.byScope.get(x.scope)[0].f,1,bd.byScope.get(x.scope).length+' 项',bdDir+'/'):'—';
const bdPg=n=>(bd.byPage.get(n)||[]).map(o=>bdLocation(o,o.k,bdDir+'/')).join(' · ')||'—';
const bdBookChapter=u=>bd.byCode.has(u.code)?'　·　'+bdD(bd.byCode.get(u.code),1,'绩效推演',bdDir+'/')+'　·　'+app('本域练习',bd.base+'/list/'+bd.byCode.get(u.code).p.id,true):'';


const hr=pmTrail,hrDir='考纲跟学',hrBook=pmPrintData[hr.book];
const hrIntro='以虚构的校园冷链配送项目贯穿 26 课。271 个综合知识考点各有一组判断与证据题、一道换条件追问，另有 45 道看图再算题、80 项数值检查。26 节动画共 '+time(Math.round(hr.totalTime))+'，包括约 '+time(Math.round(hr.voiceTime))+' 合成普通话、784 条字幕，以及读题、解题、思考和回顾。每节有口播开场，260 道题带语音提示，11 道题只用板书解析。';
const hrTop='[考纲跟学目录](README.md)　·　[考点速查](考点速查.md)　·　[看图再算](看图再算.md)　·　[高项专题](../README.md)　·　[考试大纲](../../考试大纲.md)';
const hrPDF=(n,t)=>localM('../../../web/print/major-bridge.pdf'+(n?'#page='+n:''),t||'第 '+n+' 页');
const hrSub=['判断与证据','换个条件','跟学讲义','字幕与笔记'];
const hrName=(f,k)=>f.p.id+'-'+hrSub[k]+'.md';
const hrD=(f,k,t,dir='',id='')=>localM(dir+hrName(f,k)+(id?'#'+id.toLowerCase():''),t||hrSub[k]);
const hrS=(name,s)=>saveFile(hrDir+'/'+name,s);
const hrMovie=f=>localM('视频/c'+f.p.num+'.mp4','MP4 '+duration(f.seconds))+' · '+localM('视频/c'+f.p.num+'.srt','中文字幕');
const hrDocs=f=>['主问题','追问','讲义','字幕'].map((t,i)=>hrD(f,i,t)).join(' · ');
const hrIndex=f=>[hrD(f,2,f.p.section+' '+f.p.name),f.items.length+' 组',hrDocs(f),hrMovie(f),wLink(f.p.title,hr.viewPath(f,'intro')),hrPDF(hrBook.guide[f.p.id],'导读')].join(' | ');
const hrLocation=(o,t,dir='')=>hrD(o.f,2,t,dir,o.k);
const hrLesson=(o)=>[hrLocation(o,o.q.scope+' '+o.q.topic),o.q.page?wLink(o.q.page+' 页',pmPageIndex(o.q.page)):'补充',wLink(o.k+' '+o.q.name,hr.path(o)),wLink(pmClock(o.scene.start/12),hr.play(o)),wLink(pmClock(o.solution.start/12),hr.play(o,true)),wLink('追问',hr.path(o.plus))+(o.retry?' · '+wLink('再算',hr.recalcPath(o)):''),hrPDF(hr.pg(o),'题纸')+' · '+hrPDF(hr.pg(o,true),'讲评')].join(' | ');
const hrAnchor=(o,k,t)=>hrD(o.f,k,t,'',o.k);
const hrChart=t=>'!['+t.q.topic+' · 原题图解](图解/'+t.k+'.svg)';
fs.mkdirSync(dest+'/'+hrDir+'/图解',{recursive:true});
hrS('README.md','# 考纲跟学 · 一箱鲜桃进校园\n\n'+hrTop+'\n\n'+wLink('在线上课',hr.base,false)+'　·　'+wLink('离线上课',hr.base)+'　·　'+hrPDF(null,'打印版 PDF · 343 页')+'　·　'+wLink('按题选印',hr.base+'/paper')+'\n\n'+hrIntro+'\n\n## 第一次做题\n\n1. 从探头迟到的告警开始。先读 '+hrAnchor(hr.main[0],0,'T001 题面')+'，判断说法，再从两条真实记录中找出更能说明问题的那一条。结论和依据各算一项。每题给出独立条件，请勿在两道题间沿用数字。\n2. 看'+wLink('第一段讲解',hr.play(hr.main[0],true))+'。视频默认在答案前暂停。点选下方选项可计分，点“看答案”或“只看解析”本身不计分。选“只看讲解”保留开场、逐题提示和小结。\n3. 用'+hrAnchor(hr.main[0],1,'换个条件')+'测试迁移。想清哪项前提改变了，写依据和结论，最后对照参考作答自行判断。可从'+wLink('我的复习记录',hr.base+'/report')+'只挑判断错或证据错的题重做。\n4. 从'+wLink('关键路径再算',hr.recalcPath(hr.topic('T113')))+'开始，先看图中原来的数，再按新条件填写数值。写明单位和中间步骤，至少各算一次并行路径。\n\n## 课程与本地视频\n\n| 课次 | 题组 | 分册 | 本地视频 | 离线互动 | PDF |\n| --- | --- | --- | --- | --- | --- |\n'+hr.films.map(f=>'| '+hrIndex(f)+' |').join('\n')+'\n\n视频文件夹中每个 MP4 都配同名 SRT。网页内的音轨另有对应字幕，时间轴与独立视频不同。纯板书题号为 '+hr.main.filter(o=>!o.solution.length).map(o=>o.k).join('、')+'。个别合成发音以屏幕文字为准。成绩存于当前浏览器，切换设备或切换线上与离线环境前请导出备份。\n\n## 按范围练习\n\n'+[['十大管理','list/areas'],['八大绩效域','list/domains'],['案例范围','list/cases'],['论文范围','list/essay'],['看图再算','recalc'],['只重做判断','list/claim'],['核对关键证据','list/proof'],['换个条件再写','list/change']].map(([t,v])=>'- '+wLink(t,hr.base+'/'+v)+'　·　'+wLink('在线版',hr.base+'/'+v,false)).join('\n')+'\n\n## 口径与核对\n\n以 2023 版大纲的末级条目对照教程。第 1 至 24 章对应 402 项教材讲解，另 24 组章末练习见[章末讲评](../章末讲评.md)。第 25、26 项补充职业道德和专业英语。题目均为教学创作，实际法规和标准请以最新有效文本为准。对照[原始考纲范围](../../考试大纲.md)及[综合知识、案例和论文三科对照](../大纲对照.md)。');
hrS('考点速查.md','# 271 个考点 · 题号与时间对照\n\n'+hrTop+'\n\n教材标注为印刷页。片段时码按整部 MP4 计算，跳转使用离线版。最后一列定位本册 PDF 内的题纸与讲评。另见'+wLink('按题号、关键词、教材页查找',hr.listPath())+'。\n\n'+hr.films.map(f=>'## '+hr.titleOf(f)+'\n\n'+hrDocs(f)+'　·　'+hrMovie(f)+'\n\n| 大纲与讲义 | 教材 | 题号 | 读题 | 讲评 | 延伸 | 打印 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+f.items.map(o=>'| '+hrLesson(o)+' |').join('\n')).join('\n\n'));
for(const f of hr.films){
 const {p,items,scenes}=f;
 const toolbar=hrTop+'\n\n'+hrDocs(f)+'　·　'+hrMovie(f)+'　·　'+wLink('离线课程',hr.procPath(f))+'　·　'+wLink('在线课程',hr.procPath(f),false)+'　·　'+hrPDF(hrBook.guide[p.id],'本节导读');
 for(const o of items)if(o.retry){
  const a=hr.art.diagram(o.q);
  test(!/<script|undefined|NaN/.test(a));fs.writeFileSync(dest+'/'+hrDir+'/图解/'+o.k+'.svg',a,'utf8')
 }
 for(const [j,[m]] of hr.modes.entries()){
  let body=hr.markdown(items,m,hr.titleOf(f)+' · '+p.title,false);
  body=body.replace('\n\n','\n\n'+toolbar+'\n\n');
  for(const o of items){
   const {q,k}=o;
   const t=j===2?q.scope+'　'+q.topic:q.name;
   const heading='### '+k+'　'+t+'\n\n';
   const refs=[hrAnchor(o,0,'原题'),hrAnchor(o,1,'追问'),hrAnchor(o,2,'讲义与解析'),wLink('读题 '+pmClock(o.scene.start/12),hr.play(o)),wLink('讲解 '+pmClock(o.solution.start/12),hr.play(o,true)),wLink('在线片段',hr.play(o),false),hrPDF(hr.pg(o,j===2),j===2?'讲评页':'题纸')];
   const others=[wLink('做判断',hr.path(o,p.id)),wLink('写追问',hr.path(o.plus,p.id)),wLink('大纲原条目',hr.syllabusPath(o))];
   if(o.retry)others.push(wLink('看图再算',hr.recalcPath(o)),localM('看图再算.md#'+o.k.toLowerCase(),'纸笔推导'));
   const proc=wv.films.find(g=>g.p.section===q.scope);
   const link=[localM('../'+docName(o.n),p.name+' · 主讲义'),...o.units.map(u=>wLink(u.code+' 教材课',pmPath(u)))];
   if(proc)link.push(localM('../'+wdir+'/'+wName(proc,2),'对应过程'));
   if(o.n===18)link.push(localM('../'+bdDir+'/'+bdName(bd.nOf(q.j),1),'绩效推演'));
   if(q.page)link.push(wLink('教材第 '+q.page+' 页',pmPageIndex(q.page)));
   test(body.includes(heading),k);body=body.replace(heading,()=>('### '+k+'\n\n**'+t+'**\n\n'+refs.join('　·　')+'\n\n'+others.join('　·　')+'\n\n'+(j===2?link.join('　·　')+'\n\n':'')));
   if(o.retry&&j===2)body=body.replace('**看图再算**　'+o.retry.prompt,()=>hrChart(o)+'\n\n**看图再算**　'+o.retry.prompt)
  }
  hrS(hrName(f,j),body)
 }
 hrS(hrName(f,3),'# '+p.section+' '+p.name+' · 分段字幕与笔记\n\n'+toolbar+'\n\n时码按本节 MP4 计算，片段名打开离线课程。引文是配音字幕，其余为方便检索的题面或板书说明。\n\n'+scenes.map(s=>{
  const {q}=s;
  let t='## '+wLink(pmClock(s.start/12)+'　'+s.title,hr.viewPath(f,s.key))+'\n\n';
  if(s.length)t+=s.subs.map(([a,b,v])=>'> '+pmClock(s.start/12+.5+a)+'　'+v).join('\n>\n');
  else if(s.pane===1)t+=q.setup+'\n\n'+q.claim+'\n\n'+hr.art.picks(q).map((opt,i)=>'- '+'AB'[i]+'　'+opt).join('\n');
  else if(s.pane===3)t+='**静音板书**　'+hr.art.solve(q)+'\n\n'+q.why;
  else t+=p.prompt+'\n\n'+p.answer+'\n\n'+p.next;
  if(q&&s.pane===3)t+='\n\n'+hrLocation(hr.topic(q.anchor),'查看完整讲义与追问');
  return t
 }).join('\n\n'))
}
hrS('看图再算.md','# 看图再算 · 45 题与 80 个数值\n\n'+hrTop+'\n\n'+wLink('离线练习与判分',hr.recalcPath())+'　·　'+wLink('在线练习',hr.recalcPath(),false)+'　·　'+hrPDF(319,'题纸')+'　·　'+hrPDF(334,'核对页')+'\n\n每题先看原图，再按新的条件重算。原图与新题的答案可能不同。时间允许用整时、时分或小数表示。百分数以 100 为满值，可保留两位小数。参考推导集中在末尾。\n\n'+hr.drills.map(t=>'## '+t.k+'\n\n**'+t.q.name+'**　·　'+wLink('填写数值',hr.recalcPath(t))+'　·　'+hrLocation(t,t.q.scope+' '+t.q.topic)+'　·　'+localM('#核对-'+t.k.toLowerCase(),'看推导')+'\n\n'+t.q.setup+'\n\n'+hrChart(t)+'\n\n**新问题**　'+t.prompt+'\n\n'+t.steps.map(([name,unit])=>'- '+name+'　________　'+unit).join('\n')).join('\n\n')+'\n\n---\n\n'+hr.drills.map(t=>'## 核对 '+t.k+'\n\n'+localM('#'+t.k.toLowerCase(),'回到原图')+'　·　'+hrPDF(hrBook.diagrams[t.k][1],'核对页')+'\n\n'+t.answer+'\n\n'+t.steps.map(([name,unit,n,hint])=>'- **'+name+'**　'+(unit==='时刻'?(n===11?'11:00':'11:30'):n+' '+unit)+'。'+hint).join('\n')).join('\n\n'));
const hrScope=x=>hrLocation(hr.byScope.get(x.scope),hr.byScope.get(x.scope).k,hrDir+'/');
const hrPg=n=>(hr.byPage.get(n)||[]).map(o=>hrLocation(o,o.k,hrDir+'/')).join(' · ')||'—';
const hrBookChapter=u=>hr.byCode.has(u.code)?'　·　'+hrLocation(hr.byCode.get(u.code),'跟学 '+hr.byCode.get(u.code).k,hrDir+'/')+'　·　'+app('判断与证据',hr.path(hr.byCode.get(u.code)),true):'';


const deskZ=pmDesk,wrDir='从案例到论文',wrName=(n,m)=>pad(n)+'-'+['材料题','案例讲评','批注示范'][m]+'.md';
fs.mkdirSync(dest+'/'+wrDir,{recursive:true});
const wrLink=(n,m,t,pr='')=>localM(pr+wrName(n,m),t||['材料题','讲评','示范'][m]),wrS=(name,s)=>saveFile(wrDir+'/'+name,s);
const wrBook=(n,t)=>localM('../../../web/print/major-studio.pdf'+(n?'#page='+n:''),t||'第 '+n+' 页');
const wrIntro='20 个案例方向各有一项独立练习，先判四句话、算一个数，再写一段建议。16 个论文方向各有一篇六节示范，共 96 处批注与 96 道练笔。七个模拟项目取材于公开业务场景，角色、金额、过程和结果均为虚构。';
const wrHead='[从案例到论文](README.md)　·　[七项公开背景](项目与来源.md)　·　[96 道练笔](分段练笔.md)　·　[高项专题](../README.md)　·　[考试大纲](../../考试大纲.md)';
const wrTab='| 大纲方向 | 教学项目 | 独立练习 | 批注与练笔 |\n| --- | --- | --- | --- |\n'+deskZ.all.map(c=>'| '+localM('../'+docName(c.n),pad(c.n)+'　'+PM.titles[c.n])+' | '+c.g.info[0]+' | '+wrLink(c.n,0,c.a.title)+' · '+wrLink(c.n,1)+' | '+(c.p?wrLink(c.n,2,c.b.title)+' · '+wLink('练笔',deskZ.forRead(c.n,1)):'仅案例')+' |').join('\n');
wrS('README.md','# 从案例到论文\n\n'+wrHead+'\n\n'+wLink('在线学习',deskZ.base,false)+'　·　'+wLink('离线学习',deskZ.base)+'　·　'+wLink('错题与练笔记录',deskZ.base+'/report')+'　·　'+wrBook(null,'A4 讲练册 · 118 页')+'　·　'+wLink('按方向选印',deskZ.base+'/print')+'\n\n'+wrIntro+'\n\n## 先判断，后动笔\n\n1. 只按题面判断。有依据选“支持”，有明确反例或冲突选“反驳”，缺关键条件选“不足”。做计算时先确定分母、单位和状态日。\n2. 写简答后再看讲评。依次检查事实、处置和验证。每题三项自查用于学习，不代表官方评分。\n3. 范文中的后续处理不能当作案例时点的既有证据。改用自己真实且脱敏的项目经历，写下本人能负责的工作、遇到的约束、决策和依据。\n4. 应用里每个章节的六段练笔与正式草稿分开。可预览本人练笔并选择追加，导出备份可跨浏览器迁移。\n\n'+wrTab+'\n\n## 按页复习\n\n'+[[3,'公开背景与虚构情节 · 3–4'],[5,'独立题纸 · 5–24'],[25,'讲评 · 25–44'],[45,'范文 · 45–108'],[109,'逐段练笔 · 109–113'],[114,'五层工作分解结构'],[115,'进度网络和资源平衡'],[116,'项目卡与改稿'],[118,'复习记录']].map(([n,t])=>'- '+wrBook(n,t)).join('\n')+'\n\n按公开的 2023 版大纲设计，案例范围为第 3 至 20 项和第 24、25 项，论文为第 5 至 20 项。题型和篇幅以实际试题为准。');
wrS('项目与来源.md','# 公开背景与模拟项目\n\n'+wrHead+'\n\n> 只引用可查的业务背景。七个训练项目均为虚构。不要把示范当作本人的经历或公开项目的真实实施记录。\n\n'+deskZ.projs.map(g=>{
 const [name,area,source,url,fact]=g.ref;
 const [title,ind,period,size,scope,brief]=g.info;
 return '## '+pad(g.i+1)+'　'+name+'\n\n[公开来源 · '+source+']('+url+')\n\n'+fact+'\n\n### 教学虚构　'+title+'\n\n'+[ind,period,size,scope].join('　·　')+'\n\n'+brief+'\n\n'+g.rows.map(c=>'- '+PM.titles[c.n]+'　'+wrLink(c.n,0,c.a.title)+(c.p?'　·　'+wrLink(c.n,2,c.p.title):'')).join('\n')+'\n'
}).join('\n')+'\n## 本人的事实卡\n\n'+factKeys.map(k=>'- [ ] '+k).join('\n')+'\n\n'+wLink('打开论文工坊','write')+'　·　'+wrBook(116,'空白事实卡'));
wrS('分段练笔.md','# 96 道分段练笔\n\n'+wrHead+'\n\n先按自己的证据写，每段写完再对照批注。按实际题面增减段落，不必照搬示范结构。\n\n'+deskZ.written.map(c=>'## '+pad(c.n)+'　'+c.b.title+'\n\n'+wrLink(c.n,2,'读批注范文')+'　·　'+wLink('写整篇','compose/'+c.b.id)+'　·　'+wrLink(c.n,0,'先做材料题')+'\n\n'+pmDeskData.asks[c.n].map((s,j)=>'- [ ] '+wLink(pad(j+1)+'　'+s,deskZ.forRead(c.n,j+1))).join('\n')+'\n').join('\n'));
for(const c of deskZ.all)for(const m of c.p?[0,1,2]:[0,1]){
 const n=c.n,k=['question','solution','article'][m],head=wrHead+'\n\n'+[localM('../'+docName(n),'本章讲义'),wrLink(n,m===1?0:1),m===2?wrLink(n,0):c.p?wrLink(n,2,'同题范文'):'',wrBook(deskZ.pdf.items[n][m]),wLink('在线入口',m===2?deskZ.forRead(n):deskZ.forCase(n),false),wLink('离线入口',m===2?deskZ.forRead(n):deskZ.forCase(n))].filter(Boolean).join('　·　');
 let body=deskZ.markdown(c,k,'../../../web/index.html#pm/').replace('[在线作答]','[离线作答]');
 test(body.includes('\n\n'));
 body=body.replace('\n\n',()=>'\n\n'+head+'\n\n');
 wrS(wrName(n,m),body);
}
const wrHeadLink='[20 组材料练习与 16 篇批注示范](从案例到论文/README.md)　·　[分段练笔](从案例到论文/分段练笔.md)　·　[七项公开背景](从案例到论文/项目与来源.md)　·　'+pdf(deskZ.book,0,'A4 讲练册 · 118 页');
const wrLinks=n=>deskZ.byN.has(n)?'\n\n'+wrLink(n,0,'独立材料题',wrDir+'/')+'　·　'+wrLink(n,1,'证据与讲评',wrDir+'/')+(pmEssay(n)?'　·　'+wrLink(n,2,'同题批注示范',wrDir+'/')+'　·　'+app('分段练笔',deskZ.forRead(n,1),true):''):'';


const reelHead='[全书视频课表](视频课表/README.md)　·　[教材页码定位](视频课表/按页找视频.md)　·　[按大纲找课](视频课表/考点与课程.md)　·　'+app('字幕与讲义检索',pmReel.base)+'　·　'+app('离线复听',pmReel.base,true);
const lessonPath=n=>'视频课表/'+docName(n);
{
 const v=pmReel,title='视频课表',chapterFile=n=>docName(n),name=n=>pmCaption(n);
 fs.mkdirSync(dest+'/'+title,{recursive:true});
 const H=(page,s)=>saveFile(title+'/'+page,s),L=(text,path)=>wLink(text,path,true),R=(text,path)=>wLink(text,path,false);
 const ret='[视频课表](README.md)　·　[专题首页](../README.md)　·　[按大纲查课](考点与课程.md)　·　[按教材页码查课](按页找视频.md)';
 const mp4=f=>(['bridge','atlas','weave','board'].includes(f.kind)?'../'+f.label+'/视频/'+f.file.split('/')[1]:'../../../web/'+f.file);
 const facts=a=>[a.length+' 节',v.asTime(sum(a.map(f=>f.seconds))),sum(a.map(f=>f.list.length))+' 段',sum(a.map(f=>f.cues.length))+' 句字幕',sum(a.map(f=>f.deck.length))+' 张随课讲义'];
 const index=pmChapters.map(n=>{
  const a=v.byChapter.get(n);
  return '| '+localM(chapterFile(n),name(n))+' | '+facts(a).join(' | ')+' | '+L('离线',v.mapPath(n))+' · '+R('在线',v.mapPath(n))+' |'
 }).join('\n');
 const headline='## 按章节找视频\n\n| 章节与逐句稿 | 课数 | 含停顿的时长 | 段落 | 中文字幕 | 讲义 | 教材与考纲 |\n| --- | --- | --- | --- | --- | --- | --- |\n';
 const list=v.courses.map(m=>'| '+R(m.label,v.byKind(m.id))+' | '+m.about+' | '+facts(m.films).join(' | ')+' | '+L('打开',v.byKind(m.id))+' |').join('\n');
 const first='[返回高项专题](../README.md)　·　[2023 版考试大纲](../../考试大纲.md)　·　[教材目录与来源](../../README.md#教材目录)';
 H('README.md','# 信息系统项目管理师 · 视频课表与逐句讲义\n\n'+first+'\n\n'+R('在线使用',v.base)+'　·　'+L('离线使用',v.base)+'　·　[考点与课程](考点与课程.md)　·　[按页找视频](按页找视频.md)　·　'+L('个人标记与笔记',v.base+'/marks')+'\n\n'+
 '第 4 版教材 24 章加上职业道德和专业英语两项补充，共 429 项学习内容。九类课程合计 347 节，约 25 小时 42 分 40 秒，时长包括读图、作答与静音板书。3,309 个段落可单独播放，7,211 句中文字幕可定位。11,804 张随课讲义按现有讲解、算例、板书和练习分段整理，含 2,891 张先答后看的提示。不同课程会从不同角度复习同一个知识点。\n\n'+
 '## 三种找课方法\n\n1. **从题目找方法**　试搜 “CPI”“关键路径” 或 “10.7.2”。打开'+L('关键路径讲义',v.base+'/play/series_10-7/h15')+'，先想清楚为什么要等较晚完成的支路，再看'+L('赶工推演','major/lab/crash')+'。\n2. **按页码学**　搜索“教材 332 页”或“PDF 347”。两者都指向教材同一页。页码用于关联对应小节与讲义，口播采用教学举例。需要原文、原题、表格数据时请另开配套教材。\n3. **按大纲自查**　打开'+L('第 18 章对照',v.mapPath(18))+'，选考点查看微课、讲义和相关视频。搜索“十大管理”“八大绩效域”“ITTO”可切换学习范围。搜讲义时会包含缩写、公式和相关例题。勾选“只搜字幕”可查找讲师原话。\n\n'+
 '## 怎样用一段视频复习\n\n- **先答**　用顺序播放看完整材料。遇到静音板书，请暂停，写出依据、判断和行动。需要在答案出现前自动暂停时，进原课选“逐项练习”。\n- **再听**　点时间回到原句，单句循环适合跟读。整段循环保留静音练习。“连听讲解”会跳过较长的无字幕时间，可能略过材料和板书。部分段落只有屏幕文字。普通话为合成讲解，术语、数字及字母请对照中文字幕与公式。\n- **留痕**　字幕、段落和讲义可分别标记。点书签写下自己错在什么地方，关闭前导出 Markdown。手动标记学完与原课掌握、答题分开记录，进度保存在当前浏览器。换设备请在学习设置中导出、导入 JSON 备份。\n\n'+
 headline+index+'\n\n## 按用途选课\n\n| 在线课表 | 内容 | 课数 | 含停顿的时长 | 段落 | 字幕 | 讲义 | 离线 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n'+list+'\n\n'+
 '## 每天按量复习\n\n'+[30,60].map(n=>'### '+n+' 天计划\n\n'+pmBuildDays(n).map(d=>'- 第 '+d.day+' 天　'+d.tag+'　·　'+d.list.length+' 项　·　'+L('离线课表',v.daysPath(n,d.day))+'　·　'+R('在线课表',v.daysPath(n,d.day))+'　·　'+L('当天练习',pmDayPath(n,d.day))).join('\n')).join('\n\n')+'\n\n在线链接需要站点授权。离线链接请先完整解压，保留 web 与各科文件夹的相对位置。播放器使用 MP4 或同步的矢量板书与普通话音轨，分章文档同时提供完整 MP4 与 SRT 文件。\n');
 const pgHeads='# 教材页码与复习视频\n\n'+ret+'\n\n印刷页码加 15 得到配套 PDF 的阅读器页码。每行可跳到该页对应的微课、回忆题与参考解读。一页涉及多项内容时，按小节分别列出。教材中的图、表和题干请对照原书。\n\n';
 const allp=pmChapters.slice(0,24).map(n=>{
  const rows=v.byChapter.get(n).filter(f=>f.kind==='series').flatMap(f=>f.deck.filter(h=>h.ask&&h.pg));
  return '## '+name(n)+'\n\n| 教材 | PDF | 小节 | 微课 | 随课讲义 | 全部关联 |\n| --- | --- | --- | --- | --- | --- |\n'+rows.map(h=>{
   const p=h.pg.p,o=h.o,b=h.f.deck[h.idx+1];
   test(b.pg?.p===p);
   return '| '+p+' | '+(p+15)+' | '+o.u.code+'　'+h.title.replaceAll('|','｜')+' | '+L(v.exact(o.at),v.part(o))+' | '+L('回忆',v.learn(h))+' · '+L('解读',v.learn(b))+' | '+L('离线',v.page(p))+' · '+R('在线',v.page(p))+' |'
  }).join('\n')
 }).join('\n\n');
 H('按页找视频.md',pgHeads+allp);
 H('考点与课程.md','# 2023 版考试大纲 · 271 个综合知识考点的讲义与视频\n\n'+ret+'\n\n'+R('在线大纲对照','major/syllabus')+'　·　'+L('三科说明与样题','outline')+'　·　[20 个案例方向与 16 个论文方向](../从案例到论文/README.md)\n\n下表按公开版大纲的末级条目列出课程。部分条目对应多个教材小节，点小节编号可查看相应的讲义、视频和练习。第 25、26 项按大纲补充。\n\n'+pmChapters.map(n=>{
   const sub=PM.exam.filter(q=>q.chapter===n);
   const links=[localM(chapterFile(n),'逐句稿'),localM('../'+docName(n),'分章讲义'),L('考纲对照',v.mapPath(n)),pmCaseNums.includes(n)&&L('材料练习',deskZ.forCase(n)),pmEssay(n)&&L('论文示范',deskZ.forRead(n))].filter(Boolean).join('　·　');
   return '## '+name(n)+'\n\n'+pmIntro(n)+'\n\n'+links+'\n\n| 大纲考点 | 教材微课与讲义 | 情境跟学 | 关联视频 |\n| --- | --- | --- | --- |\n'+sub.map(q=>{
    const a=v.byScope.get(q.scope),b=a.find(o=>o.f.kind==='bridge'&&o.source?.q?.scope===q.scope);
    test(b,q.scope);
    const ss=q.units.map(c=>{const o=v.byCode.get(c).find(o=>o.f.kind==='series');return L(c,v.part(o))}).join(' · ');
    return '| '+q.scope+'　'+q.title+' | '+ss+' | '+L(b.source.q.anchor,v.part(b))+' | '+R('在线',v.scope(q.scope))+' · '+L('离线',v.scope(q.scope))+' |'
   }).join('\n')
  }).join('\n\n'));
 for(const n of pmChapters){
  const a=v.byChapter.get(n);
  let out='# '+name(n)+' · 逐句视频与随课讲义\n\n'+ret+'\n\n'+localM('../'+docName(n),'主讲义')+'　·　'+L('离线查本章',v.chapter(n))+'　·　'+R('在线查本章',v.chapter(n))+'　·　'+L('大纲对照',v.mapPath(n))+'\n\n'+facts(a).join('　·　')+'。时间均从每节课开头算起。蓝色时间链接打开离线播放器。静音板书请配合视频观看，参考作答可先遮住再核对。\n\n';
  for(const m of v.courses){
   const ls=a.filter(f=>f.cat===m);if(!ls.length)continue;
   out+='## '+m.label+'\n\n';
   for(const f of ls){
    out+='### '+v.title(f)+'\n\n'+v.asTime(f.seconds)+'　·　'+R('在线播放',v.point(f))+'　·　'+L('离线播放',v.point(f))+'　·　'+localM(mp4(f)+'.mp4','MP4')+'　·　'+localM(mp4(f)+'.srt','SRT')+'　·　'+L('原课与练习',f.raw)+'\n\n';
    for(const o of f.list){
     out+='#### '+(o.ix+1)+'　'+o.title+'\n\n'+L('从 '+v.exact(o.at)+' 开始',v.part(o))+'　·　'+L('讲义与习题',o.lesson)+'　·　'+R('在线定位',v.part(o))+(o.pg.length?'　·　'+L(v.pageHint(o),pmPageIndex(o.pg[0])):'')+'\n\n';
     if(o.cues.length)out+=o.cues.map(c=>'- '+L(v.exact(c.a),v.locate(c))+'　'+(c.spoken?'':'〔文字讲评〕')+c.s).join('\n')+'\n\n';
     else out+='这一段为静音板书。请先读图和材料，再核对以下内容。\n\n';
     out+=o.deck.map(h=>'**'+L(h.label,v.learn(h))+'　'+h.title+'**\n\n'+h.body.join('\n\n')).join('\n\n')+'\n\n'
    }
   }
  }
  H(chapterFile(n),out)
 }
 console.log('视频课表与分段讲义',facts(v.all));
}

const fullIntro='整卷训练含 6 套三科原创模拟卷。450 道单选覆盖 405 个非章末学习项，对照 271 个考纲考点。每卷 5 道专业英语，18 道案例含 44 个计算填空与 175 个文字核分要点，6 道论文配三问、构思示例和自评清单。';
const fullHead='[整卷训练](整卷训练/README.md)　·　[按考纲查试题](整卷训练/考纲与题号.md)　·　[六套模拟卷 · 208 页](../../web/print/major-full.pdf)　·　'+app('在线作答',pmSession.base)+'　·　'+app('离线作答',pmSession.base,true);
{
 const label='整卷训练',z=pmSession;
 fs.mkdirSync(dest+'/'+label,{recursive:true});
 const links=(t,p)=>wLink(t,p,true);
 const cover='[试卷目录](README.md)　·　[高项专题](../README.md)　·　'+wLink('在线作答',z.base,false)+'　·　'+links('离线作答',z.base);
 const head=['# 信息系统项目管理师 · 整卷训练','[高项专题](../README.md)　·　[按考纲查试题](考纲与题号.md)　·　'+wLink('在线作答',z.base,false)+'　·　'+links('离线作答',z.base),fullIntro,
  '与历年考点改编题分开使用。以下均为原创模拟题，材料为虚构练习，试题难度、分值和自评条目不是官方阅卷数据。',
  '[六套模拟卷 PDF · 208 页](../../../web/print/major-full.pdf)　·　[目录](../../../web/print/major-full.pdf#page=2)　·　[成绩单](../../../web/print/major-full.pdf#page=4)　·　[考纲索引](../../../web/print/major-full.pdf#page=197)　·　[订正单](../../../web/print/major-full.pdf#page=208)',
  '第 5–124 页是六套题本，每套 20 页，含答题卡、作文格纸和草稿。第 125–196 页集中列出解析，方便模考前收起。解析中点教材定位可在线打开对应视频。',
  '## 选择一套开始',
  '| 套卷 | 重点 | 题本 | 核对 | 在线 | 离线 |\n| --- | --- | --- | --- | --- | --- |'];
 const to=pi=>'第'+pi+'套',file=(n,k)=>pad(n)+'-'+k+'.md';
 const rows=[];
 for(const [i,p]of pmFullSheets.entries()){
  const n=i+1,dir='major/full/paper/'+n;
  const [q1,q2,a1,a2]=pmPrintData['major-full'].refs[i];const sheetPDF=(a,b)=>'['+a+'–'+b+' 页](../../../web/print/major-full.pdf#page='+a+')';
  rows.push('| '+to(n)+' | '+p.name+' | [空白题本]('+file(n,'题本')+')　'+sheetPDF(q1,q2)+' | [解析与自评]('+file(n,'解析')+')　'+sheetPDF(a1,a2)+' | '+wLink('开始作答',dir,false)+' | '+links('打开试卷',dir)+' |');
  for(const [type,t]of [['blank','题本'],['keys','解析']]){
   let doc=z.markdown(n,type,links);
   const extra=type==='keys'?'[空白题本]('+file(n,'题本')+')':'[答后核对]('+file(n,'解析')+')';
   doc=doc.replace('\n\n',()=>'\n\n'+cover+'　·　'+extra+'　·　打印 '+(type==='keys'?sheetPDF(a1,a2):sheetPDF(q1,q2))+'\n\n');
   const path=label+'/'+file(n,t);
   saveFile(path,doc)
  }
 }
 head[head.length-1]+='\n'+rows.join('\n');
 head.push('## 使用建议',
  '1. 按科计时。综合与案例连考共 240 分钟，综合知识在 120–150 分钟内交卷，留下 90–120 分钟作答案例。模拟按参加两科处理，连考满 180 分钟可交案例。论文单独开启 120 分钟。切换页面与关闭浏览器不暂停计时。不限时练习可分次完成。\n2. 单选每题 1 分，未答计 0 分。案例每题 25 分，计算填空以题面给出的单位和小数位核对，保留自己的算式。文字题按要点对应到自己实际写出的句子。论文三问各 15 分，全文检查 30 分，条目供参考。\n3. 每科满分 75 分。可用各科 45 分作自测参考，特殊安排以当次公告为准。错题可在站内按题重练，原卷成绩与单题练习各自保留。空白题请到答卷复盘查找。\n4. 本机只保留每套最新的详细答卷，重做前可以导出。在线或离线作答请只开一个页面。换设备前导出学习备份，导入会覆盖目标浏览器内已有记录。',
  links('按章回练','major/full/progress')+'　·　'+links('待巩固','major/full/redo')+'　·　[30 天计划](../30天强化.md)　·　[60 天计划](../60天稳步.md)　·　[五年变式](../五年变式回看.md)',
  '## 每套的案例与论文');
 for(const [i,p]of pmFullSheets.entries()){
  head.push('### '+to(i+1)+'　'+p.name);
  head.push(p.c.map((c,k)=>'- '+links('案例 '+(k+1)+'　'+c.t,z.path(p.items[k+75]))).concat('- '+links(p.e.t,z.path(p.items[78]))+'　·　'+links('相关范文',pmDesk.forRead(p.e.n))).join('\n'))
 }
 head.push('## 考试通知与标准',z.refs.map(([t,u])=>'- ['+t+']('+u+')').join('\n'));
 saveFile(label+'/README.md',head.join('\n\n'));
 const out=['# 按 2023 版考纲查找整卷训练',cover,'表中“卷号 · 题号”指向可独立作答的题目。同一道单选只归入一个考纲考点。每个学习项可从解析跳到讲义和本节视频，职业道德与英语按考纲补充。'];
 const seen=new Set();
 for(const n of pmChapters){
  out.push('## '+n+'　'+PM.titles[n],links('分章单练','major/full/chapter/'+n)+'　·　[教材讲义](../'+docName(n)+')　·　'+links('视频与考点',pmReel.mapPath(n)));
  let rr=['| 考纲考点 | 学习项与视频 | 卷号 · 题号 |','| --- | --- | --- |'];
  for(const x of PM.exam.filter(o=>o.chapter===n)){
   const g=z.queue('s'+pmDash(x.scope));test(g.list.length);
   for(const o of g.list){test(!seen.has(o.id));seen.add(o.id)}
   rr.push('| '+links(x.scope+'　'+x.title,'major/full/lane/'+g.slug)+' | '+x.units.map(k=>links(k,z.lessonVideo(k))).join('、')+' | '+g.list.map(o=>links(o.n+' · '+pad(o.i+1),z.path(o))).join('、')+' |')
  }
  out.push(rr.join('\n'))
 }
 test.equal(seen.size,450);saveFile(label+'/考纲与题号.md',out.join('\n\n'));
 console.log('整卷',pmFullSheets.length,'题目',seen.size,'学习项',z.byCode.size)
}
const englishHeader='[26 篇英语精读与视频](英语精读/README.md)　·　[同缩写辨义](英语精读/同缩写辨义.md)　·　[双语词卡](英语精读/词汇索引.md)　·　'+pdf('major-reading',2,'精读练习册 · 121 页');
const engFile=f=>pad(f.p.num)+'-'+f.p.name+'.md';
{
 const z=pmEnglishLab,label='英语精读',book='../../../web/print/major-reading.pdf';
 fs.mkdirSync(dest+'/'+label,{recursive:true});
 const write=(fn,s)=>saveFile(label+'/'+fn,s);
 const off=(t,path)=>'['+t+'](../../../web/index.html#pm/'+path+')';
 const pg=(t,n)=>'['+t+']('+book+'#page='+n+')';
 const intro='[英语精读](README.md)　·　[高项专题](../README.md)　·　[考试大纲](../../考试大纲.md)　·　'+off('离线课堂',z.base);
 const nav='[精读练习册]('+book+')　·　'+pg('答题卡',3)+'　·　'+pg('阅读示例',4)+'　·　'+pg('答案速查',121)+'　·　[同缩写辨义](同缩写辨义.md)　·　[372 张词卡](词汇索引.md)　·　[按量复习](按量复习.md)';
 const home='# 专业英语精读\n\n[高项专题](../README.md)　·　[考纲要求](../../考试大纲.md)　·　'+app('在线学习',z.base)+'　·　'+off('离线学习',z.base)+'　·　'+off('阅读错题',z.base+'/miss')+'\n\n'+nav+'\n\n';
 const chapter=f=>'['+f.p.section+'　'+f.p.name+']('+engFile(f)+')';
 const clip=(f,k)=>off(pmClock(f.track.get(k).start/12),z.viewPath(f,k));
 const planIntro='30 天版每天 12–13 张，60 天版每天 6–7 张。也可按教材知识点选择跟章版。每套计划包含 26 篇短文和 372 张词卡，各安排一次。复习记录共用。';
 const dayDoc=(d)=>off('第 '+d.day+' 天',z.schedule(d.n,d.day,true));
 write('README.md',home+'按 2023 版大纲 26.1 和 26.2 练词汇与阅读。24 章教材、职业道德和专业英语各配一篇英文材料，每篇 3 道四选一，共 78 题。短文、项目例句和练习均为原创。页码对应第 4 版教材的相关主题，方便回看中文课程。词条包含项目语境中的拓展表达。\n\n'+
 '## 怎么练\n\n'+
 '1. **先不看中文**　读英文原文，给每道题找出原文中的主语、动作和限制条件，算清时间与数量。'+pg('空白短文题本',5)+'在第 5–30 页。\n'+
 '2. **带着证据改错**　'+pg('逐题解析',31)+'在第 31–56 页。对照原句、答案和中文理由，写出误读的一个词。网页提交后可查看原句高亮和最新错题。只看答案不会计分。\n'+
 '3. **回想词义**　'+pg('第 57–118 页',57)+'每页 6 张词卡。'+off('离线复习词卡',z.base+'/deck')+'时先读英文例句，自评后按 1、3、7、14、30 天复习。'+planIntro+'\n'+
 '4. **换一个语境**　先做'+off('进度网络中的 PDM',z.study(z.no(10),'test'))+'，再做'+off('图纸里的 PDM',z.study(z.no(23),'test'))+'。同一词形的两种解释见'+pg('第 119–120 页',119)+'。\n\n'+
 '26 部 720p 视频共 3 小时 12 分 22 秒，含自主阅读、答题和词卡时间。25 课配普通话合成小结，共约 5 分 58 秒。第 23 课为静音板书与中文提示，可另听'+off('第 10 课小结',z.viewPath(z.no(10),'talk'))+'和'+off('第 23 章有声串讲',pmJourney.chapter(23))+'。字幕已显示在画面中，使用外部字幕时可按需关闭重复显示。\n\n'+
 '## 分章课堂\n\n| 课次与讲义 | 原创短文 | 练习 | 影片 | 词卡 | 题本与解析 |\n| --- | --- | --- | --- | --- | --- |\n'+z.films.map(f=>{
 const {p}=f,n=p.num;
 return '| '+chapter(f)+' | '+p.en+' | '+off('读文做题',z.study(f,'test'))+' | ['+pmClock(f.seconds)+' MP4](视频/g'+n+'.mp4) · [SRT](视频/g'+n+'.srt) | '+off(f.ws.length+' 张',z.reviewKey(f))+' | '+pg('题本',n+4)+' · '+pg('解析',n+30)+' |'
 }).join('\n'));
 for(const f of z.films){
  const {p}=f,n=p.num;
  const text=z.markdown(f,true,true,true).replaceAll(pmPublic,'../../../web/index.html#pm/').replace('在线精读视频','离线精读视频');
  const details='[独立练习](练习-'+pad(n)+'.md)　·　[本章中文课程](../'+docName(n)+')　·　'+app('在线课堂',z.procPath(f))+'　·　'+off('复习本章词卡',z.reviewKey(f))+'　·　'+pg('空白练习',n+4)+'　·　'+pg('解析',n+30);
  write(engFile(f),text.replace('\n\n',()=>'\n\n'+details+'\n\n')+'\n## 影片分段\n\n'+f.scenes.map(o=>'- '+clip(f,o.key)+'　'+o.name).join('\n'));
  write('练习-'+pad(n)+'.md',z.markdown(f,false,true)+'\n[核对本篇解析]('+engFile(f)+')　·　'+intro+'\n')
 }
 const alias=o=>chapter(o.f)+'　·　'+off(o.w[2]+' '+o.w[3],z.pass(o))+'　·　'+off(o.w[1],pmJourney.point(o.u));
 write('同缩写辨义.md','# 同缩写辨义\n\n'+intro+'\n\n'+off('先遮住释义再练习',z.base+'/pairs')+'　·　'+pg('纸质对照',119)+'\n\n'+
  z.groups.map(([k,q])=>'## '+k+'\n\n'+q+'\n\n'+z.byTerm.get(k.toLowerCase()).map(o=>alias(o)+'\n\n> '+o.w[5]+'\n\n'+o.w[6]+'\n\n'+o.w[7]).join('\n\n')).join('\n\n')+
  '\n\n## 换一章看同一个词\n\n'+z.other.map(a=>'- '+a.map(alias).join('　/　')).join('\n'));
 write('词汇索引.md','# 双语词卡索引\n\n'+intro+'\n\n'+off('打开双语词库',z.base+'/vocab')+'　·　'+off('开始复习',z.reviewKey())+'\n\n课内页码按第 4 版相关主题定位。点击词形看英文例句和项目语境，点击章节读全课讲义，点击时码定位视频。\n\n'+
  '| 英文词形 | 英文表达 | 中文含义 | 讲义 | 相关主题 | 片段 | 词卡页 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+z.allW.slice().sort((a,b)=>a.w[2].localeCompare(b.w[2],'en')).map(o=>{
   const {w,f}=o,n=57+Math.floor(z.allW.indexOf(o)/6);
   return '| '+off(w[2],z.pass(o))+' | '+safe(w[4])+' | '+safe(w[3])+' | '+chapter(f)+' | '+off(w[1],pmJourney.point(o.u))+' | '+clip(f,'w'+(o.j+1))+' | '+pg(n,n)+' |'
  }).join('\n'));
 write('按量复习.md','# 按量复习\n\n'+intro+'\n\n'+planIntro+'\n\n'+[30,60].map(n=>'## '+n+' 天\n\n| 练习 | 当日词卡 | 英文短文 | 跟章版 |\n| --- | --- | --- | --- |\n'+pmBuildDays(n).map(v=>{
  const a=z.forDay(n,v.day,true);
  return '| '+dayDoc(a)+' | '+a.ws.length+' 张　·　'+safe(a.ws.map(o=>o.w[2]).join(' / '))+' | '+(a.items.map(f=>off(f.p.en,z.study(f,'test'))).join(' / ')||off('复习阅读错题',z.base+'/miss'))+' | '+off(v.tag,z.schedule(n,v.day))+' |'
 }).join('\n')).join('\n\n'));
 console.log('专业英语',z.films.length,z.allW.length,z.allQ.length)
}

const chapterHeading='[26 节全章串讲](全章串讲/README.md)　·　[全书逐页时间表](全章串讲/按页查串讲.md)　·　[考纲到串讲](全章串讲/考纲与串讲.md)　·　'+app('按页检索视频','major/deep');
{
 const z=pmJourney,ja=journeyArt,label='全章串讲';fs.mkdirSync(dest+'/'+label,{recursive:true});
 const all=z.all,write=(fn,s)=>saveFile(label+'/'+fn,s);
 const home='[串讲首页](README.md)　·　[返回高项专题](../README.md)　·　[教材目录](../../README.md#教材目录)　·　[2023 年版考试大纲](../../考试大纲.md)';
 const link=(text,path)=>'['+text+'](../../../web/index.html#pm/'+path+')';
 const online=(text,path)=>'['+text+']('+pmPublic+path+')';
 const docLink=m=>'['+z.fullTitle(m)+']('+z.mdName(m)+'.md)';
 const timeLink=o=>link(z.s2t(o.start),z.point(o));
 const cover='# 信息系统项目管理师 · 全章串讲\n\n[高项专题](../README.md)　·　[教材目录](../../README.md#教材目录)　·　[全部视频课表](../视频课表/README.md)　·　[考纲跟学](../考纲跟学/README.md)\n\n';
 const body=online('进入在线课堂',z.base)+'　·　'+link('打开离线课堂',z.base)+'　·　'+online('按考纲看课堂',z.base+'/scope')+'　·　[按教材页码找片段](按页查串讲.md)　·　[从考纲定位](考纲与串讲.md)\n\n'+
 '一条公交线路从立项走到运营。每章用一个小问题开场，依次看教材讲解、做逐页练习和随堂辨析，最后回到开场案例。每题先试答，接着看图解或另一种情境，再对照要点。课上不要求先读完整章。\n\n'+
 '建议第一次从'+link('第 6 章的建站与发车',z.chapter(6))+'开始，再连学第 8–17 章的十大管理和第 18 章的八大绩效域。如果正在练计算，试试'+link('第 332 页赶工表',z.page(332))+'、'+link('第 352 页的完工估算',z.page(352))+'和'+link('第 639 页内部收益率复核',z.page(639))+'。\n\n'+
 '## 怎样用这一套课\n\n'+
 '- **在线学**　按教材印刷页、配套 PDF 页码、小节或原句检索。输入 332 或 PDF 347 都能找到赶工表，按 10.7.2 可直达进度计划工具与技术。\n'+
 '- **练题**　选择“答前暂停”，先在精读题写几行，核对后自评。辨析题点选提交，错题同步到原课。只看解析不判分。选择“只听讲解”可以略过静音板书。\n'+
 '- **离线看**　解压离线包，打开网页入口或按下表使用 MP4。支持章节标记的播放器可在片内目录间跳转。内嵌字幕与可选 SRT 对应同一时钟，画面已有字幕时，可关闭外部字幕轨。\n'+
 '- **记笔记**　每段可留位置和文字，点击课堂笔记回到相应时刻。数据存于当前浏览器，网页“学习数据”可导出和导入备份，串讲进度与教材掌握记录独立保存。\n\n'+
 '## 章节目录\n\n'+
 '| 顺序 | 串讲讲义 | 开场案例 | 讲解与辨析各 | 图解 | 片长 | 课堂与文件 |\n| --- | --- | --- | ---: | ---: | --- | --- |\n'+
 all.map(m=>'| '+pad(m.n)+' | '+docLink(m)+' | '+m.theme+' | '+m.units.length+' | '+m.cards+' | '+z.tm(m.ticks)+' | '+link('课堂',z.chapter(m.n))+'　[MP4](视频/j'+m.n+'.mp4)　[SRT](视频/j'+m.n+'.srt) |').join('\n')+
 '\n\n## 范围与出处\n\n'+
 '教材第 4 版第 1–24 章含 402 项知识讲解与 24 组章末练习。第 25、26 节补充大纲中的职业道德规范与专业英语。429 项讲解和 429 道辨析之间插入 791 组原创图解，其中 788 组逐页对应教材第 1–730 页，另有 3 组补充图解。页码按配套 PDF 比正文印刷页多 15 页的关系换算。图表和文字为原创梳理，题干及答案若与课本表述有差异，请以原书和适用考试要求为准。\n\n'+
 '每节加入公交导入和结课解答，合计 1,701 个片段与 4,153 条同步字幕。总片长 17 小时 55 分 56 秒，含约 3 小时 35 分 16 秒的有声字幕和其余静音读题、板书及练习。部分片段只有板书，例如 11.3.1 的随堂辨析。微课与辨析复用视频课表中的对应原课，无需重复看。串讲的时长不重复计入原来的 347 节课程。\n\n'+
 '普通话讲师为 Sound 合成音色。导入和原课采用同一讲师，按句校订、剪接、调整音量并重排时间码，可能出现个别读音和停顿差异。公式、数字与专业名词请对照板书、字幕和讲义。\n';
 write('README.md',cover+body);
 for(const m of all){
  let doc=z.markdown(m,true).replace('[在线串讲](../../../web/index.html#pm/major/deep)',online('在线串讲',z.chapter(m.n)));
  doc+='\n[全书逐页时间表](按页查串讲.md)　·　[考纲与串讲](考纲与串讲.md)　·　[分章详解](../'+docName(m.n)+')　·　[逐句复听](../视频课表/'+docName(m.n)+')\n';
  test((doc.match(/^## /gm)||[]).length>=m.units.length);
  write(z.mdName(m)+'.md',doc)
 }
 const lookup=['# 按教材页码查串讲','',home,'','教材正文印刷页加 15 对应配套 PDF 页码。同一页跨几个小节时，每项单列。片内时间从本章开头算起。',''];
 for(const m of all.slice(0,24)){
  lookup.push('## '+z.fullTitle(m),'',docLink(m)+'　·　'+link('从头播放',z.chapter(m.n))+'　·　'+link('本章精读','major/pages/'+m.n),'','| 教材页 | PDF 页 | 小节 | 随堂图解 | 试答 | 换个角度 | 核对答案 |','| ---: | ---: | --- | --- | --- | --- | --- |');
  for(const o of m.scenes.filter(o=>o.row?.p)){
   const r=o.row;lookup.push('| '+link(String(r.p),pmMargin.path(r))+' | '+(r.p+15)+' | '+link(o.u.code,z.unit(o.u))+' | '+r.name+' | '+timeLink(o)+' | '+link(z.s2t(o.reveal),z.addressAt(m,o.reveal))+' | '+link(z.s2t(o.solve),z.addressAt(m,o.solve))+' |')
  }
  lookup.push('')
 }
 write('按页查串讲.md',lookup.join('\n'));
 const scope=['# 从 2023 年版考纲定位串讲','',home,'','按综合知识大纲 271 个条目索引 405 项非章末学习内容。每个编号依次链接教材讲解、一道随堂辨析和所在单元的逐页图解。另可按题号打开考纲跟学课或整卷训练。',''];
 for(const m of all){
  scope.push('## '+z.fullTitle(m),'',docLink(m)+'　·　'+link('核对本章范围','major/syllabus/'+m.n),'','| 大纲 | 考点 | 讲解 · 辨析 · 图解 | 应用 |','| --- | --- | --- | --- |');
  for(const x of PM.exam.filter(x=>x.chapter===m.n)){
   const use=x.units.map(c=>{
    const u=pmFind(c),pieces=m.scenes.filter(s=>s.u===u&&s.row);
    test(pieces.length);
    return link(c,z.unit(u))+' · '+link('辨析',z.unit(u,'q'))+' · '+pieces.map(o=>link(o.row.p?String(o.row.p)+' 页':o.row.name,z.point(o))).join('、')
   });
   const tr=pmTrail.byCode.get(x.units[0]);
   const sheets=x.units.flatMap(c=>pmSession.byCode.get(c)||[]).filter(v=>v.i<75);
   test(sheets.length);test.equal(x.units[0],tr.units[0].code);
   scope.push('| '+link(x.scope,z.base+'/scope/'+m.n+'/'+pmDash(x.scope))+' | '+x.title+' | '+use.join('　／　')+' | '+link('考纲 '+tr.k,pmTrail.path(tr))+' · '+sheets.map(v=>link('卷 '+v.n+' 第 '+(v.i+1)+' 题',pmSession.path(v))).join('、')+' |')
  }
  scope.push('')
 }
 write('考纲与串讲.md',scope.join('\n'));
 console.log('全章串讲',all.length,'讲义、逐页索引与考纲索引，片段',z.flat.length,'字幕',z.totalSubs)
}

const bookbox=chapterHeading+'\n\n'+englishHeader+'\n\n'+fullHead+'\n\n'+reelHead+'\n\n'+wrHeadLink+'\n\n'+'[考纲跟学](考纲跟学/README.md)　·　[271 组题号速查](考纲跟学/考点速查.md)　·　[看图再算](考纲跟学/看图再算.md)\n\n[逐项考纲](大纲对照.md)　·　[视频与字幕](课程索引.md)　·　[逐页精读](逐页精读.md)　·　[教材页码](按页查课.md)　·　[30 天强化](30天强化.md)　·　[60 天稳步](60天稳步.md)\n\n[图表精讲](图表精讲.md)　·　[过程拆解](过程拆解/README.md)　·　[绩效推演](绩效推演/README.md)　·　[案例联训](案例联训.md)　·　[章末题纸与讲评](章末讲评.md)　·　[逐题辨析](考点辨析课.md)　·　'+app('按页批改',clinic.base+'/mark')+'　·　'+app('大纲成绩',clinic.base+'/report')+'　·　[案例视频与板书](案例视频.md)　·　[计算题册](计算题册.md)　·　[计算推导](计算推导.md)\n\n[案例训练](案例分析.md)　·　[讲评](案例分析讲评.md)　·　[考点与错题回看](五年变式回看.md)　·　[职业道德与英语](职业道德与专业英语.md)　·　[论文训练](论文训练.md)';
const first=pmFind('6.1'),example=pmFind('10.7.2'),closing=pmFind('10.9');
saveFile('README.md','# 信息系统项目管理师专题\n\n'+app('进入私人站点','major')+'　·　'+app('离线应用','major',true)+'　·　[本书目录和教材来源](../README.md#教材目录)　·　[2023 版考试大纲](../考试大纲.md)　·　[8 道样题讲解](../大纲样题解析.md)\n\n'+bookbox+
'\n\n以《信息系统项目管理师教程》第 4 版为主线。教材 24 章拆为 402 项知识讲解和 24 组章末练习，大纲的职业道德与专业英语补充 3 项。课程按目录逐项提炼，配原创情境、自测与参考作答。教材插图、逐字表述与题干请对照原书。\n\n## 从哪里开始\n\n想按考纲速度复习，可以先做[冷链项目的第一道题](考纲跟学/C01-判断与证据.md#t001)，再到[考纲跟学](考纲跟学/README.md)按题号回看讲义、视频和追问。想直接学教材，可按下列步骤进行。\n\n'+
'1. **第一次学**　从 '+pmHref(first,'项目管理概论')+' 进入，从 PMBOK 的发展理解过程、原则和绩效域，再学第 8–17 章。看完第 18 章，做[海岛联票的绩效推演](绩效推演/README.md)，用可观察的指标检查第 8–17 章的管理动作是否产生了效果。\n'+
'2. **案例优先**　用[案例联训](案例联训.md)按 49 个过程和 39 项绩效目标各练一题。遇到不熟悉的材料，可用[过程拆解](过程拆解/README.md)反查来源与用法。再做[案例分析](案例分析.md)，按[案例分析讲评](案例分析讲评.md)检查证据、纠正措施和效果。比如做完'+pmHref(closing,'双路径赶工')+'，回看 '+app('关键路径法 '+pmClock(example.start),pmPath(example,true))+'，再打开'+app('教材网络图','major/lab/crash')+'自己操作。\n'+
'3. **错题复习**　核对后选择“还要练”，在'+app('复习队列','major/practice/0/review')+'重答。看答案时分别核查条件、术语、单位和结论，保留出错的中间步骤。\n'+
'4. **写论文**　只用公开资料启发问题，按本人项目填事实、权限、关键选择与结果。'+app('打开项目卡与论文训练','major/papers')+'。\n5. **逐页精读**　'+mgIntro+'见[逐页精读目录](逐页精读.md)，也可以'+app('按教材页码练习',mgDeck.base)+'。\n\n## 纸上学习\n\n'+pdf('major-full',null,'六套模拟卷 · 208 页')+'　·　'+pdf('major',null,'全书精讲 · '+b+' 页')+'　·　'+pdf('major-practice',null,'专题训练 · '+p+' 页')+'　·　'+pdf('major-lab',null,'案例讲评与计算推演 · '+pmLabBook.pages+' 页')+'　·　'+pdf('major-clinic',null,'考点辨析课 · '+coach.pages+' 页')+'　·　'+pdf('major-workshop',null,'章末讲评 · '+wkBook.pages+' 页')+'　·　'+pdf('major-margin',null,'逐页精读 · '+mgBook.pages+' 页')+'　·　'+pdf(evDeck.book,null,'案例联训 · '+evBook.pages+' 页')+'　·　'+pdf(ax.book,null,'图表精讲 · 445 页')+'　·　'+pdf(wv.book,null,'过程拆解 · 260 页')+'　·　'+pdf(bd.book,null,'绩效推演 · 101 页')+'　·　'+pdf(hr.book,null,'考纲跟学 · 343 页')+'　·　'+app('按章、学习日或题型选页','major/print')+'\n\n- **全书精讲与专题训练**　全书精讲含大纲索引、教材页码、视频时间和 238 条章末练习导读。专题训练的题目和核对页可分开打印。下表“讲义页”指全书精讲页码。\n- **案例讲评与计算推演**　C01 至 C25 对应视频，J01 至 J66 对应计算推演。选[案例题面](../../web/index.html#pm/major/print/films)或[计算题面](../../web/index.html#pm/major/print/lab)后可单独打印核对页。\n- **考点辨析与章末讲评**　前者含 429 道单选题、答案速查和解析，可按天选印。后者按原书题序给出原创追问、两步解题和教材对照。\n- **逐页精读**　默写题纸第 4–207 页，解析第 209–412 页。扫描题纸上的二维码可直达当页第一道题。\n- **案例联训**　第 4–52 页为答题纸，第 54–141 页为分步解析。用[资源平衡](../../web/index.html#pm/major/evidence/P18)试写三点，按条核对后选择需补练的内容。\n- **图表精讲**　练习纸第 4–97 页，图文解析第 98–436 页，矩阵、推导和标准索引第 437–445 页。可以按章节、图号、表号、页码或复习状态选题。\n- **过程拆解**　题纸第 5–53 页，逐项详解第 54–234 页。另附 12 条交接路线、20 组易混过程与条目索引。\n- **绩效推演**　题纸第 12–50 页，图解第 51–89 页，第 90–98 页可用于复述与论文构思。\n\n书中二维码和在线链接需要使用站点所有者账号登录。离线学习请解压并打开本地应用。\n\n## 章节索引\n\n| 分章讲义 | 教材页 | 视频 | 学习项 | 大纲考点 | 讲义页 | 网页 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+groups+
'\n\n## 视频与精读\n\n基础课表 347 部 MP4 共 '+allDur+'，含读题与思考时间。主课 147 节 MP4，片长合计 '+time(pmDura(pmSections))+'。'+vIntro+'另有[26 部串讲合辑](全章串讲/README.md)，将教材讲解、逐页图解和考点辨析串接为完整一章，每章加上公交导入和结课解答，约 17 小时 56 分钟，含静音练习和板书。重合内容不重复计时。另配[专业英语精读](英语精读/README.md)的 26 部 MP4，含 25 段合成讲解小结，第 23 课为静音图解。详见[案例课表与板书](案例视频.md)。'+cxSpeak+'可在[辨析课表](考点辨析课.md)中按章答题、回看。'+wkIntro+'见[章末讲评索引](章末讲评.md)。'+evIntro+'见[案例联训索引](案例联训.md)。'+atIntro+'详见[图表精讲](图表精讲.md)。'+wIntro+'详见[过程拆解](过程拆解/README.md)。'+bdIntro+'见[绩效推演](绩效推演/README.md)。'+hrIntro+'详见[考纲跟学](考纲跟学/README.md)。\n\n中文配音为合成普通话，配内嵌字幕和独立 SRT。板书与停顿用于读图、思考和作答。应用中默认每项后进入讲义精读，按内容自动翻页，遇到自测暂停。可切换为只播放视频。单独下载的 MP4 包含讲解、图解和要点板书，详细精读页及答题框在网页中使用。网页精读共 '+sum(PM.units.map(u=>pmSlides(u).length)).toLocaleString('zh-CN')+' 页，含 1,576 页逐页自测与解析，均为静音互动板书。精读时长按阅读速度估算，另计于视频时长之外。\n\n## 资料口径\n\n大纲按[注明来源的公开版本](../考试大纲.md)整理。112 道近年考点练习按 2022–2026 年公开资料转述、改编，每题有出处。选择时注意大纲变更年份。原题版本、考生回忆和实际机考试题可能存在差异。论文场景和练习解析供自查，实际答题以当次题面为准。进度和草稿存于当前浏览器，换设备前在学习设置中导出备份。\n');
for(const c of pmClasses){
 const n=c.n;
 let text=pmBookMarkdown(n);
 text=text.replace('[高项专题](',intro+'\n\n[高项专题](');
 text=text.replace('## '+pmCaption(n)+'\n\n','## '+pmCaption(n)+'\n\n'+app('本章视频与讲义','major/chapter/'+n,true)+'　·　'+cr(n,false,'本章辨析题纸')+'　·　'+cr(n,true,'本章辨析解析')+(n<=24?'　·　'+wd(n,false,'章末追问')+'　·　'+wd(n,true,'核对解法')+'　·　'+mgDoc(n,false,'逐页默写')+'　·　'+mgDoc(n,true,'逐页辨析')+'　·　'+amark(n,false,'本章图表练习')+'　·　'+amark(n,true,'图解与答案'):'')+(n<=25?'　·　'+filmLinks(n):'')+'　·　'+pg(c.a[0],'全书精讲第 '+range(c)+' 页')+'　·　'+app('大纲对照','major/syllabus/'+n)+'\n\n');
 for(const u of c.a){
  const title='### '+pmItemName(u)+'\n\n';
  text=text.replace(title,title+app('从此处串讲',pmJourney.unit(u),true)+'　·　'+goLocal(u,'离线视频 '+pmClock(u.start),true)+'　·　'+pg(u,'讲义第 '+span(pmBookRange(u))+' 页')+'　·　'+app('闭卷练习',pmDrillPath(u,n,'all'))+'　·　'+app('先答后听',clinic.path(clinic.byCode.get(u.code)),true)+wInChapter(u)+bdBookChapter(u)+hrBookChapter(u)+ax.list(u).map(o=>'　·　'+app(o.tag,ax.path(o),true)).join('')+evDeck.list(u).map(o=>'　·　'+app('联训 '+o.code,evDeck.path(o),true)).join('')+(wk.byCode.get(u.code)||[]).map(o=>'　·　'+app('追问 '+o.code,wk.path(o),true)).join('')+'\n\n')
 }
 text+='\n---\n\n'+(n>1?doc(n-1)+'　·　':'')+'[返回目录](README.md)'+(n<26?'　·　'+doc(n+1):'');
 saveFile(docName(n),text.replace('\n\n',()=>'\n\n'+localM('全章串讲/'+pmJourney.mdName(pmJourney.book(n))+'.md','串讲讲义')+'　·　'+app('全章串讲',pmJourney.chapter(n),true)+'　·　'+localM('英语精读/'+engFile(pmEnglishLab.no(n)),'本章英语精读')+'　·　'+localM(lessonPath(n),'视频逐句稿与随课讲义')+'　·　'+app('本章视频课表',pmReel.chapter(n))+'　·　'+app('离线复听',pmReel.chapter(n),true)+'　·　'+app('本章单选','major/full/chapter/'+n,true)+wrLinks(n)+'\n\n'))
}
for(let n of [30,60]){
 let s=pmAgendaMarkdown(n);
 s=s.replace('共 429 项。','429 项课程。').replace('按第 4 版',intro+'\n\n按第 4 版');
 for(let d of pmBuildDays(n)){
  const match=']('+pmPublic+pmDayPath(n,d.day)+')\n\n';
  s=s.replace(match,match+app('离线学习日',pmDayPath(n,d.day),true)+'　·　'+app('英语跟章',pmEnglishLab.schedule(n,d.day),true)+'　·　'+app('英语按量',pmEnglishLab.schedule(n,d.day,true),true)+'　·　'+app('离线视频课表',pmReel.daysPath(n,d.day),true)+'　·　'+app('当日单选','major/full/lane/d'+n+'_'+d.day,true)+(hr.day(n,d).length?'　·　'+app('离线跟学',hr.listPath('d'+n+'_'+d.day),true):'')+'　·　'+app('离线辨析题纸',clinic.base+'/paper/d'+n+'_'+d.day,true)+'　·　'+app('离线批改',clinic.base+'/mark/d'+n+'_'+d.day,true)+'　·　'+app('打印今天的讲义','major/print/'+n+'/'+d.day)+'　·　'+pg(d.first,'精讲第 '+pmRanges(d.list.map(pmBookRange)).range+' 页')+(ax.day(n,d).length?'　·　'+app('图表加练',ax.groupUrl('d'+n+'_'+d.day),true):'')+(evDeck.day(n,d).length?'　·　'+app('案例联训练习纸',evDeck.paperPath('d'+n+'_'+d.day),true):'')+(mgDeck.day(n,d).length?'　·　'+app('精读默写纸',mgDeck.paperLink('d'+n+'_'+d.day),true):'')+d.list.filter(u=>u.exercise&&u.chapter<=24).map(u=>'　·　'+wd(u.chapter,false,'第 '+u.chapter+' 章追问')).join('')+'\n\n');
 }
 saveFile(n+(n===30?'天强化':'天稳步')+'.md',s)
}
saveFile('课程索引.md','# 高项视频课表\n\n'+chapterHeading+'\n\n'+englishHeader+'\n\n'+reelHead+'\n\n'+intro+'　·　[25 节案例讲评](案例视频.md)　·　[26 组考点辨析](考点辨析课.md)　·　[24 章追问](章末讲评.md)　·　[18 组案例联训](案例联训.md)　·　[24 章图表课](图表精讲.md)　·　[49 节过程拆解](过程拆解/README.md)　·　[8 节绩效推演](绩效推演/README.md)　·　[26 节考纲跟学](考纲跟学/README.md)\n\n本专题共 '+allDur+'，含读题和思考时间。'+cxSpeak+wkIntro+evIntro+atIntro +wIntro+bdIntro+hrIntro+'\n\n点击微课链接在站内分段学习，点击 MP4 或 SRT 直接打开离线文件。时长为整节视频的播放时间，表内各项标明起播位置。普通话合成讲解与中文字幕同步。5.1.4、15.6.2 用读题板开场，18.5.2 的方案用板书展开。5.1.5、6.4.3、10.1.1、10.5.2、15.11 的原理板书留给静读。主课每一项都有口播。个别术语发音请对照屏幕文字。\n\n'+
pmClasses.map(c=>'## '+pmCaption(c.n)+'\n\n'+doc(c.n)+'\n\n'+c.groups.map(g=>{
 const a=pmUnits(g);const [title,start,dur]=PM.sections[g];
 return '### '+g+'　'+title+'\n\n'+video(g,'MP4 · '+duration(dur))+'　·　'+video(g,'中文字幕','.srt')+'　·　'+goLocal(a[0],'离线播放',true)+'\n\n'+a[0].lead+'\n\n'+a.map(u=>'- '+app(pmClock(u.start)+'　'+pmItemName(u),pmPath(u,true))+'　'+u.hook+'　'+pg(u)).join('\n')
}).join('\n\n')).join('\n\n'));
saveFile('大纲对照.md','# 2023 版大纲逐项对照\n\n'+intro+'　·　[大纲样题解析](../大纲样题解析.md)\n\n'+app('大纲成绩',clinic.base+'/report')+'　·　'+app('离线成绩',clinic.base+'/report',true)+'\n\n综合知识按大纲末级考点对照各学习项。“考纲跟学”列关联 271 组闭卷题面、讲义与视频，见[题号与时间速查](考纲跟学/考点速查.md)。“过程拆解”列关联第 8–17 章 49 个考点的输入、工具与技术、输出。“绩效推演”列可按第 18 章的 8 个绩效域查看 39 项预期目标及推演。“随堂辨析”列可打开本考点的辨析题组。“逐页精读”列按教材印刷页回顾。“案例联训”列为十大管理和八大绩效域的专题练习。“图表应用”列按原书编号关联 151 个考点，共 339 张图表。案例和论文按大纲列出的方向练习。教材与大纲存在少量标题用词差异，按编号和含义对照。\n\n## 考试要求\n\n'+
PM.req.map(([s,ns],i)=>(i+1)+'. '+s+' '+ns.map(n=>app(n<25?'第 '+n+' 章':'补充 '+n,'major/chapter/'+n)).join('、')).join('\n')+'\n\n## 案例与论文\n\n[案例 20 个方向](案例分析.md)　·　[论文 16 个方向](论文训练.md)\n\n'+
pmClasses.map(c=>'## '+pad(c.n)+'　'+(PM.scopeNames[c.n]||c.name)+'\n\n'+doc(c.n)+(pmNaming[c.n]?'　·　'+pmNaming[c.n]:'')+'\n\n| 综合知识考点 | 讲义 | 微课起点 | 纸质页 | 随堂辨析 | 逐页精读 | 案例联训 | 图表应用 | 过程拆解 | 绩效推演 | 考纲跟学 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n'+PM.exam.filter(x=>x.chapter===c.n).map(x=>{
 const sub=x.units.map(pmFind);
 return '| '+app(safe(x.scope+'　'+x.title),'major/syllabus/'+c.n+'/'+pmDash(x.scope))+' | '+sub.map(u=>pmHref(u)).join('、')+' | '+sub.map(u=>app(pmClock(u.start),pmPath(u,true))).join('、')+' | '+sub.map(u=>pg(u,span(pmBookRange(u)))).join('、')+' | '+app(sub.length+' 题',clinic.base+'/mark/'+clinic.stamp(sub.map(u=>clinic.byCode.get(u.code))))+' | '+(sub.flatMap(mgDeck.list).length?app(sub.flatMap(mgDeck.list).length+' 题',mgDeck.paperLink('s'+pmDash(x.scope)),true):'补充项')+' | '+(evDeck.all.filter(o=>o.scope===x.scope).map(o=>app(o.code,evDeck.path(o),true)).join(' · ')||'—')+' | '+(ax.byScope.has(x.scope)?app(ax.byScope.get(x.scope).length+' 张',ax.groupUrl('s'+pmDash(x.scope)),true):'—')+' | '+wInScope(x)+' | '+bdScope(x)+' | '+hrScope(x)+' |'
}).join('\n')).join('\n\n'));
saveFile('按页查课.md','# 教材印刷页与配套 PDF 页码\n\n'+intro+'\n\n配套 PDF 的前 15 页为本书正文之前的内容。印刷第 1 页对应阅读器第 16 页。同一页可能结束上一节并开始下一节。点击页码可在课程页临时选择本机文件，文件不上传。可同时查看[逐页精读、默写与解析索引](逐页精读.md)。\n\n'+pmBookChapters.map(c=>'## '+pmCaption(c.n)+'\n\n| 教材印刷页 | 配套 PDF 页 | 相关讲义 | 课程 | 逐页精读 | 图表应用 | 过程拆解 | 绩效推演 | 考纲跟学 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n'+Array.from({length:c.a.at(-1).end-c.a[0].leadPage+1},(_,i)=>{
 const n=c.a[0].leadPage+i,items=pmByPage(n);
 return '| '+app('第 '+n+' 页',pmPageIndex(n))+' | '+(n+15)+' | '+items.map(u=>pmHref(u,safe(pmItemName(u)))).join(' · ')+' | '+app('离线查看',pmPageIndex(n),true)+' | '+mgDeck.byPage.get(n).map(o=>app(mgDeck.rowName(o)+' '+safe(o.name),mgDeck.path(o,'c'+o.n),true)).join(' · ')+' | '+((ax.byPage.get(n)||[]).map(o=>app(o.tag+(n>o.p?' 续':''),ax.path(o),true)).join(' · ')||'—')+' | '+wOnPage(n)+' | '+bdPg(n)+' | '+hrPg(n)+' |'
}).join('\n')).join('\n\n'));

for(const marked of [false,true]){
 const pairs=pmCases.map((u,i)=>{
  const route=app('在线作答','major/cases/'+u.chapter)+'　·　'+app('离线练习','major/cases/'+u.chapter,true)+'　·　'+filmLinks(u.chapter);
  const text=marked?u.tasks.map(([q,a,r],j)=>'**第 '+(j+1)+' 问　'+r+'**\n\n'+q+'\n\n'+a).join('\n\n')+'\n\n**检查思路**　'+PM.tips[i]:u.tasks.map(([q,a,r],j)=>(j+1)+'. '+q).join('\n');
  return '## '+pad(i+1)+'　'+u.caption+'\n\n大纲第 '+u.chapter+' 项　·　'+route+'\n\n'+u.story+'\n\n'+text;
 });
 saveFile(marked?'案例分析讲评.md':'案例分析.md','# 案例分析 · '+(marked?'逐问讲评':'闭卷训练')+'\n\n'+intro+'　·　'+(marked?'[回到试题](案例分析.md)':'[逐问核对](案例分析讲评.md)')+'\n\n'+wrHeadLink+'\n\n按案例分析的 20 个大纲方向各选一组原创案例，共 60 个分问。前 19 组来自本套章末原创练习，另补职业道德情境。先写出材料中的事实，再判断影响、说明方法和责任人，最后给出可以验证的结果。计算题要写公式、代入、结果和管理含义。\n\n'+pairs.join('\n\n'))
}
saveFile('五年变式回看.md','# 从历年考点回到教材\n\n'+intro+'　·　[读卷索引](../读卷索引.md)　·　[题意与解析](../近五年考点.md)\n\n按考试年份和批次整理。点击题目进入原创变式，核对后沿课程编号回看讲义与视频。回忆、转述及考情汇总可能漏题，按原链接查证。2022 年资料来自旧版大纲时期。\n\n'+
 [2026,2025,2024,2023,2022].map(year=>'## '+year+' 年\n\n'+pdf('major-practice',pmSheets['arc'+year],'打印试题')+'　·　'+pdf('major-practice',pmSheets['ans'+year],'核对页')+'\n\n| 考次 · 科目 | 考点与练习 | 讲义 | 视频 | 题源 |\n| --- | --- | --- | --- | --- |\n'+trackArchive.filter(q=>q.year===year).map(q=>{
 const a=pmReviewCourses(q);
 return '| '+q.season+' · '+q.subject+' | '+app(safe(q.topic),'question/'+q.id+'/exams')+' | '+a.map(u=>pmHref(u)).join('、')+' | '+a.map(u=>app(u.code,pmPath(u,true))).join('、')+' | ['+q.source+' · '+q.kind+']('+q.url+') |'
}).join('\n')).join('\n\n'));
saveFile('职业道德与专业英语.md','# 职业道德与专业英语\n\n[英语精读与练习](英语精读/README.md)　·　[同缩写辨义](英语精读/同缩写辨义.md)　·　[双语例句](英语精读/词汇索引.md)\n\n'+intro+'　·　'+doc(25)+'　·　'+doc(26)+'　·　'+app('英语词汇自查','major/english')+'\n\n先只看术语，遮住中文含义与搭配，回忆自己在哪类情境中需要这个词。读材料时先找主体和动作，再找否定、数量、时间和范围限制。\n\n'+
 uniq(PM.lexicon.map(r=>r[0])).map(k=>'## '+k+'\n\n| 英语 | 中文 | 常用搭配 |\n| --- | --- | --- |\n'+PM.lexicon.map(([category,en,zh,use],i)=>category===k?'| '+app(safe(en),'major/english/'+i)+' | '+safe(zh)+' | '+safe(use)+' |':'').filter(Boolean).join('\n')).join('\n\n')+
 '\n\n## 情境单选\n\n先做 8 道职业道德和 12 道英文阅读。参考答案集中在文末。另可练习[职业道德案例](案例分析.md)。\n\n'+
 PM.quiz.map((q,i)=>'### '+pad(i+1)+'　'+app(q.title,pmRecord(q))+'\n\n'+q.story+'\n\n'+q.prompt+'\n\n'+q.options.map((v,j)=>'- '+('ABCD'[j])+'. '+v).join('\n')).join('\n\n')+
 '\n\n## 单选讲评\n\n'+PM.quiz.map((q,i)=>'**'+pad(i+1)+'　'+('ABCD'[q.correct])+'**　'+q.answer).join('\n\n'));
saveFile('论文训练.md','# 信息系统项目管理师 · 论文训练\n\n'+intro+'\n\n'+wrHeadLink+'\n\n[范文精读](../范文精读.md)　·　[原有工坊](../论文工坊.md)　·　'+app('在线写作','major/papers')+
 '\n\n下列 16 个方向按大纲第 5 至 20 项编写。公开项目只提供可查的业务背景。练习中的角色、问题和应对为教学假设。请依据本人实际负责的工作写作，脱敏后如实说明细节和结果。\n\n## 先写事实卡\n\n'+factKeys.map(k=>'- [ ] '+k).join('\n')+'\n\n## 通用框架\n\n'+paperGuides.pm.pattern.map((t,i)=>(i+1)+'. '+t.replace('|','　')).join('\n')+'\n\n最终按题面所列子问题、篇幅、格式与图表要求组织材料。\n\n## 公开项目和政策来源\n\n'+projects.map(([title,category,who,url,fact,hook,sample],i)=>
 '### '+(i+1)+'　'+title+'\n\n'+fact+'\n\n[查看公开来源 · '+who+']('+url+')\n\n**教学设问**　'+hook+'\n\n**高项写作切入点**　'+sample).join('\n\n')+
 '\n\n## 分方向演练\n\n'+PM.essays.map(t=>'### '+pmNText(t.chapter)+'　'+t.title+'\n\n'+app('拆题','major/papers/'+t.chapter)+'　·　'+app('起草正文','compose/'+t.id)+'　·　'+doc(t.chapter)+'\n\n'+t.focus+'\n\n'+t.seq.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n**公开背景**　'+projects[t.project][0]+'\n\n**查找自己的证据**　'+t.artifacts+'\n\n**交卷前检查**　'+t.trap).join('\n\n')+
 '\n\n## 自查\n\n'+checks.map(s=>'- [ ] '+s).join('\n'));

const reader=(pref)=>[
 '## 信息系统项目管理师 · 全书专题',
 app('进入专题','major')+'　·　[离线学习]('+pref+'web/index.html#pm/major)　·　[分章讲义]('+(pref?'':'信息系统项目管理师/')+'高项专题/README.md)　·　[逐项大纲]('+(pref?'':'信息系统项目管理师/')+'高项专题/大纲对照.md)　·　[课程与字幕]('+(pref?'':'信息系统项目管理师/')+'高项专题/课程索引.md)',
 '先学第 6 章，再把第 8–17 章的 49 个过程放进同一条项目主线。学到第 18 章，试着用八个绩效域的 39 项预期目标检查项目。全书 24 章及大纲补充共 429 项，含 402 项知识讲解、24 组章末练习、职业道德和专业英语 3 项。按目录提炼原理和例题，章末有 238 条按原题顺序整理的导读。',
 '| 任务 | 资料 | 使用方法 |\n| --- | --- | --- |\n'+[
 ['全章串讲',app('在线课堂',pmJourney.base)+'　·　[26 部 MP4 与讲义](@全章串讲/README.md)　·　[逐页时间表](@全章串讲/按页查串讲.md)　·　[考纲检索](@全章串讲/考纲与串讲.md)','按教材原序看 429 项微课、791 组逐页与补充图解、429 道辨析。共 17 小时 55 分 56 秒，含约 3 小时 35 分钟普通话合成讲解与静音练习。'],
 ['专业英语精读',app('读文与查词',pmEnglishLab.base)+'　·　[26 课讲义和视频](@英语精读/README.md)　·　[双语词表](@英语精读/词汇索引.md)　·　[同缩写辨义](@英语精读/同缩写辨义.md)　·　[精读册 · 121 页]('+pref+'web/print/major-reading.pdf)','26 篇原创项目短文，78 道题，372 张词卡。独立视频合计 3 小时 12 分 22 秒，含静音阅读、作答和词卡练习。25 课有普通话小结，第 23 课为静音板书。'],
 ['整卷训练',app('在线作答',pmSession.base)+'　·　[6 套题本与解析](@整卷训练/README.md)　·　[271 个考点与题号](@整卷训练/考纲与题号.md)　·　[打印版 · 208 页]('+pref+'web/print/major-full.pdf)',fullIntro],
 ['视频课表',app('字幕与讲义检索',pmReel.base)+'　·　[分章逐句稿](@视频课表/README.md)　·　[按页查视频](@视频课表/按页找视频.md)　·　[按考点找课](@视频课表/考点与课程.md)','按术语、教材页码和字幕查课。可单句或整段循环、阅读同步讲义、标记和导出笔记。'],
 ['案例与论文',app('在线练习',deskZ.base)+'　·　[材料题与批注示范](@从案例到论文/README.md)　·　[分段练笔](@从案例到论文/分段练笔.md)　·　[讲练册 · 118 页]('+pref+'web/print/major-studio.pdf)',wrIntro],
 ['考纲跟学',app('按考点学',hr.base)+'　·　[26 节视频与讲义](@考纲跟学/README.md)　·　[271 个考点](@考纲跟学/考点速查.md)　·　[跟学手册 · 343 页]('+pref+'web/print/major-bridge.pdf)',hrIntro],
 ['通读','[全书精讲 · '+b+' 页]('+pref+'web/print/major.pdf)　·　[按页查课](@按页查课.md)','按印刷页或 PDF 页反查课程。教材印刷页、教材电子版页和自编讲义页分别标注。'],
 ['逐页精读',app('按页默写',mgDeck.base)+'　·　[逐页目录](@逐页精读.md)　·　[默写与解析 · '+mgBook.pages+' 页]('+pref+'web/print/major-margin.pdf)',mgIntro],
 ['看课',app('观看进度管理示例','major/watch/10-7-2')+'　·　'+app('动手赶工','major/lab/crash'),'147 节普通话动画共 5 小时 5 分 54 秒，含静读与思考停顿。视频后可自动展开图文精读，在自测处停下作答。'],
 ['随堂辨析',app('先答后听','major/clinic')+'　·　[分章题纸与字幕](@考点辨析课.md)　·　[练习册 · '+coach.pages+' 页]('+pref+'web/print/major-clinic.pdf)',cxSpeak],
 ['章末讲评',app('逐题写出思路','major/workshop')+'　·　[题纸与讲评](@章末讲评.md)　·　[章末讲评 · '+wkBook.pages+' 页]('+pref+'web/print/major-workshop.pdf)',wkIntro],
 ['纸上批改',app('按页录入','major/clinic/mark')+'　·　'+app('大纲成绩','major/clinic/report')+'　·　'+app('上次批改','major/clinic/mark/last'),'练习册第 4 至 100 页可扫码录入，用短横线占位留空。批改后重做错题，按 271 个综合知识考点检查答题结果。'],
 ['绩效推演',app('看课与练习',bd.base)+'　·　[分节讲义与视频](@绩效推演/README.md)　·　[练习册 · 101 页]('+pref+'web/print/major-board.pdf)',bdIntro],
 ['过程拆解',app('看课与默写',wv.base)+'　·　[分节讲义与视频](@过程拆解/README.md)　·　[课后题纸 · 260 页]('+pref+'web/print/major-process.pdf)',wIntro],
 ['图表精讲',app('看图与练习',ax.base)+'　·　[24 章视频和图解](@图表精讲.md)　·　[图表讲义 · 445 页]('+pref+'web/print/major-atlas.pdf)',atIntro],
 ['案例联训',app('88 道情境题','major/evidence')+'　·　[题纸与分步解析](@案例联训.md)　·　[配套 PDF · 141 页]('+pref+'web/print/major-evidence.pdf)',evIntro],
 ['案例课',app('在线听逐问讲评','major/solutions')+'　·　[案例视频与板书](@案例视频.md)','25 部独立案例讲评，75 个分问，另计 1 小时 7 分 14 秒。可在讲解前暂停并写下思路。'],
 ['动手算',app('17 类推演','major/lab')+'　·　[计算题册](@计算题册.md)　·　[计算推导](@计算推导.md)','64 组数值自测和两项加练。第 21 章 24 个教材例题、6 道章末题均可改动参数。'],
 ['练习','[专题训练 · '+p+' 页]('+pref+'web/print/major-practice.pdf)　·　'+app('按天选页','major/print'),'题面与答案分开。先做[案例](@案例分析.md)，再看[逐问讲评](@案例分析讲评.md)。'],
 ['动笔复盘','[案例讲评与计算推演 · '+pmLabBook.pages+' 页]('+pref+'web/print/major-lab.pdf)　·　'+app('选择案例','major/print/films')+'　·　'+app('选择计算','major/print/lab'),'按 C01 至 C25、J01 至 J66 查找题纸与核对页。可扫码回看讲评视频或在网页修改题设。'],
 ['安排进度','[30 天强化](@30天强化.md)　·　[60 天稳步](@60天稳步.md)','两套计划都覆盖全书、429 道辨析题、88 道案例联训、339 道图表加练、49 节过程拆解、8 节绩效推演、271 组考纲跟学、26 类计算、112 道五年考点变式和 235 个英语词条。选择一套即可。'],
 ['查漏补缺','[近五年变式回看](@五年变式回看.md)　·　[道德与英语](@职业道德与专业英语.md)','题目据公开资料改编，含回忆版与考情整理。先自己判断，再回看对应视频和教材。'],
 ['写作','[论文训练](@论文训练.md)　·　'+app('写作练习','major/papers'),'覆盖大纲的 16 个写作方向。借鉴公开项目的业务问题，按本人实际工作填写证据和结果。']
 ].map(a=>'| '+a.join(' | ')+' |').join('\n').replaceAll('](@',']('+(pref?'':'信息系统项目管理师/')+'高项专题/'),
 '专题配套资料均为原创教学整理。学习数据存在当前浏览器，在线与离线进度可通过导出和导入备份转移。'
 ].join('\n\n')+'\n\n';
const originals='/workspace/scratch/pmpro/docs/orig-';
const oldRoot=fs.readFileSync(originals+'root.md','utf8'),oldPM=fs.readFileSync(originals+'pm.md','utf8');
let newRoot=oldRoot.replace('先选一个考试资格。',reader('')+'## 三科基础课程\n\n先选一个考试资格。')
 .replace('## 分科资源','## 分科基础资源')
 .replace('- **课程**　37 节普通话动画微课','- **高项专题课程**　147 节主课、25 节案例讲评、26 组辨析课、24 组章末讲评、18 组案例联训、24 章图表课、49 节过程拆解、8 节绩效推演和 26 节考纲跟学，基础课表合计 347 部，时长 '+allDur+'。MP4 及配套 SRT 分别位于 \x60web/series\x60、\x60web/solutions\x60、\x60web/clinic\x60、\x60web/workshop\x60、\x60web/evidence\x60、\x60信息系统项目管理师/高项专题/图表精讲/视频\x60、\x60信息系统项目管理师/高项专题/过程拆解/视频\x60、\x60信息系统项目管理师/高项专题/绩效推演/视频\x60 和 \x60信息系统项目管理师/高项专题/考纲跟学/视频\x60。线上使用优化编码，图表、过程、绩效和跟学课由动画配合讲师音轨播放。离线版保留原始成片。两版的分段和字幕时间一致，课中设有静音板书与自测，详情见[课程索引](信息系统项目管理师/高项专题/课程索引.md)。\n- **基础课程**　37 节普通话动画微课');
let newPM=oldPM.replaceAll('制定项目管理计划','制订项目管理计划').replaceAll('制定进度计划','制订进度计划').replace('## 学习入口',reader('../')+'## 基础课程与专项练习')
 .replace('## 教材目录\n\n','## 教材目录\n\n[全章串讲与讲义](高项专题/全章串讲/README.md)　·　[专业英语精读](高项专题/英语精读/README.md)　·　[逐页默写与解析](高项专题/逐页精读.md)　·　[图表精讲与视频](高项专题/图表精讲.md)　·　[49 个过程](高项专题/过程拆解/README.md)　·　[八大绩效域](高项专题/绩效推演/README.md)　·　[考纲跟学](高项专题/考纲跟学/README.md)　·　[分章课程](高项专题/README.md)　·　[教材印刷页与电子版逐页对应](高项专题/按页查课.md)　·　[考试大纲逐项对照](高项专题/大纲对照.md)\n\n');
for(let [folder,body]of [[out,newRoot],[root,newPM]]){
 test(body.includes('全书专题')&&!/undefined|NaN|\[object Object\]|�|\]\(@/.test(body));fs.writeFileSync(folder+'/README.md',body,'utf8')
}
console.log('资料',fs.readdirSync(dest).length,'大纲',PM.exam.length,'学习项',PM.units.length,'主课',pmSections.length,'时长',time(pmDura(pmSections)),'案例',pmSolutions.length,'时长',ctTime,'计算自测',marks,'辨析',clinic.films.length,clinic.all.length,cDur,'打印页',b,p,pmLabBook.pages,coach.pages,wkBook.pages,mgBook.pages,'逐页精读',mgDeck.all.length,'章末',wk.all.length,wDur,'案例联训',evBook.pages,evDeck.all.length,'过程',wv.choices.length,wbk.pages,'合计',allDur);

{
 const fn=root+'/考试大纲.md';let copy=fs.readFileSync(fn,'utf8');
 const see='[配套跟学讲义与 26 节视频](高项专题/考纲跟学/README.md)　·　[271 个考点逐题查找](高项专题/考纲跟学/考点速查.md)　·　[教程与三科对照](高项专题/大纲对照.md)';
 if(!copy.includes(see)){test(copy.includes('## 一、考试说明'));copy=copy.replace('## 一、考试说明',see+'\n\n## 一、考试说明');fs.writeFileSync(fn,copy,'utf8')}
}
{
 const fn=root+'/考试大纲.md';let copy=fs.readFileSync(fn,'utf8');
 const note='[20 个案例方向与 16 个论文方向的独立练习](高项专题/从案例到论文/README.md)　·　[96 道分段练笔](高项专题/从案例到论文/分段练笔.md)';
 if(!copy.includes(note)){test(copy.includes('## 一、考试说明'));copy=copy.replace('## 一、考试说明',note+'\n\n## 一、考试说明');fs.writeFileSync(fn,copy,'utf8')}
}
console.log('All film duration',allDur);

{const fn=root+'/考试大纲.md',note='[按大纲找讲义、视频与情境题](高项专题/视频课表/考点与课程.md)　·　[按教材页码找视频](高项专题/视频课表/按页找视频.md)';const body=fs.readFileSync(fn,'utf8');if(!body.includes(note))fs.writeFileSync(fn,body.replace('## 一、考试说明',note+'\n\n## 一、考试说明'),'utf8')}

{const fn=root+'/考试大纲.md',note='[按考纲查找 450 道整卷原创单选](高项专题/整卷训练/考纲与题号.md)　·　[六套模拟题与参考解析](高项专题/整卷训练/README.md)';const body=fs.readFileSync(fn,'utf8');if(!body.includes(note))fs.writeFileSync(fn,body.replace('## 一、考试说明',note+'\n\n## 一、考试说明'),'utf8')}

{const fn=root+'/考试大纲.md',note='[按 271 项考纲定位串讲、图解与试题](高项专题/全章串讲/考纲与串讲.md)　·　[全章串讲视频与讲义](高项专题/全章串讲/README.md)';const body=fs.readFileSync(fn,'utf8');if(!body.includes(note))fs.writeFileSync(fn,body.replace('## 一、考试说明',note+'\n\n## 一、考试说明'),'utf8')}

{const fn=root+'/考试大纲.md',note='[大纲第 26 项配套精读与视频](高项专题/英语精读/README.md)　·　[双语词卡](高项专题/英语精读/词汇索引.md)　·　[8 组同缩写辨义](高项专题/英语精读/同缩写辨义.md)';const body=fs.readFileSync(fn,'utf8');if(!body.includes(note))fs.writeFileSync(fn,body.replace('## 一、考试说明',note+'\n\n## 一、考试说明'),'utf8')}
