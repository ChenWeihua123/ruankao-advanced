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
const bookbox='[逐项考纲](大纲对照.md)　·　[视频与字幕](课程索引.md)　·　[教材页码](按页查课.md)　·　[30 天强化](30天强化.md)　·　[60 天稳步](60天稳步.md)\n\n[逐题辨析](考点辨析课.md)　·　'+app('按页批改',clinic.base+'/mark')+'　·　'+app('大纲成绩',clinic.base+'/report')+'　·　[案例视频与板书](案例视频.md)　·　[计算题册](计算题册.md)　·　[计算推导](计算推导.md)\n\n[案例训练](案例分析.md)　·　[讲评](案例分析讲评.md)　·　[考点与错题回看](五年变式回看.md)　·　[职业道德与英语](职业道德与专业英语.md)　·　[论文训练](论文训练.md)';
const first=pmFind('6.1'),example=pmFind('10.7.2'),closing=pmFind('10.9');
saveFile('README.md','# 信息系统项目管理师专题\n\n'+app('进入私人站点','major')+'　·　'+app('离线应用','major',true)+'　·　[本书目录和教材来源](../README.md#教材目录)　·　[2023 版考试大纲](../考试大纲.md)　·　[8 道样题讲解](../大纲样题解析.md)\n\n'+bookbox+
'\n\n以《信息系统项目管理师教程》第 4 版为主线。教材 24 章拆为 402 项知识讲解和 24 组章末练习，大纲的职业道德与专业英语补充 3 项。课程按目录逐项提炼，配原创情境、自测与参考作答。教材插图、逐字表述与题干请对照原书。\n\n## 从哪里开始\n\n'+
'1. **第一次学**　从 '+pmHref(first,'项目管理概论')+' 进入，从 PMBOK 的发展理解过程、原则和绩效域，再学第 8–17 章。看完第 18 章，用可观察的指标检查第 8–17 章的管理动作是否产生了效果。\n'+
'2. **案例优先**　先做[案例分析](案例分析.md)，再按[案例分析讲评](案例分析讲评.md)检查证据、纠正措施和效果。比如做完'+pmHref(closing,'双路径赶工')+'，回看 '+app('关键路径法 '+pmClock(example.start),pmPath(example,true))+'，再打开'+app('教材网络图','major/lab/crash')+'自己操作。\n'+
'3. **错题复习**　核对后选择“还要练”，在'+app('复习队列','major/practice/0/review')+'重答。看答案时分别核查条件、术语、单位和结论，保留出错的中间步骤。\n'+
'4. **写论文**　只用公开资料启发问题，按本人项目填事实、权限、关键选择与结果。'+app('打开项目卡与论文训练','major/papers')+'。\n\n## 纸上学习\n\n'+pdf('major',null,'全书精讲 · '+b+' 页')+'　·　'+pdf('major-practice',null,'专题训练 · '+p+' 页')+'　·　'+pdf('major-lab',null,'案例讲评与计算推演 · '+pmLabBook.pages+' 页')+'　·　'+pdf('major-clinic',null,'考点辨析课 · '+coach.pages+' 页')+'　·　'+app('按章、学习日或题型选页','major/print')+'\n\n全书精讲开头收录大纲索引，正文标有教材页和视频时间，章末另有按原题顺序整理的 '+sum(PM.units.map(u=>u.bookTasks?.length||0))+' 条导读。专题训练把题面和核对页分开，可单独打印。第四册含 429 道单选题、答案速查和解析，可选印当天的题目。案例和计算练习在第三册，C01 至 C25 对应视频，J01 至 J66 对应计算推演。选[案例题面](../../web/index.html#pm/major/print/films)或[计算题面](../../web/index.html#pm/major/print/lab)后，可选择只打印核对页。书中二维码和联网链接需要站点访问权，解压后打开离线应用也能学。此处“讲义页”指全书精讲的页码，和教材印刷页不同。\n\n## 章节索引\n\n| 分章讲义 | 教材页 | 视频 | 学习项 | 大纲考点 | 讲义页 | 网页 |\n| --- | --- | --- | --- | --- | --- | --- |\n'+groups+
'\n\n## 视频与精读\n\n主课 147 节 MP4，片长合计 '+time(pmDura(pmSections))+'。'+vIntro+'详见[案例课表与板书](案例视频.md)。'+cxSpeak+'可在[辨析课表](考点辨析课.md)中按章答题、回看。\n\n中文配音为合成普通话，配内嵌字幕和独立 SRT。板书与停顿用于读图、思考和作答。应用中默认每项后进入讲义精读，按内容自动翻页，遇到自测暂停。可切换为只播放视频。单独下载的 MP4 包含讲解、图解和要点板书，详细精读页及答题框在网页中使用。网页精读的时长是阅读估算。\n\n## 资料口径\n\n大纲按[注明来源的公开版本](../考试大纲.md)整理。112 道近年考点练习按 2022–2026 年公开资料转述、改编，每题有出处。选择时注意大纲变更年份。原题版本、考生回忆和实际机考试题可能存在差异。论文场景和练习解析供自查，实际答题以当次题面为准。进度和草稿存于当前浏览器，换设备前在学习设置中导出备份。\n');
for(const c of pmClasses){
 const n=c.n;
 let text=pmBookMarkdown(n);
 text=text.replace('[高项专题](',intro+'\n\n[高项专题](');
 text=text.replace('## '+pmCaption(n)+'\n\n','## '+pmCaption(n)+'\n\n'+app('本章视频与讲义','major/chapter/'+n,true)+'　·　'+cr(n,false,'本章辨析题纸')+'　·　'+cr(n,true,'本章辨析解析')+(n<=25?'　·　'+filmLinks(n):'')+'　·　'+pg(c.a[0],'全书精讲第 '+range(c)+' 页')+'　·　'+app('大纲对照','major/syllabus/'+n)+'\n\n');
 for(const u of c.a){
  const title='### '+pmItemName(u)+'\n\n';
  text=text.replace(title,title+goLocal(u,'离线视频 '+pmClock(u.start),true)+'　·　'+pg(u,'讲义第 '+span(pmBookRange(u))+' 页')+'　·　'+app('闭卷练习',pmDrillPath(u,n,'all'))+'　·　'+app('先答后听',clinic.path(clinic.byCode.get(u.code)),true)+'\n\n')
 }
 text+='\n---\n\n'+(n>1?doc(n-1)+'　·　':'')+'[返回目录](README.md)'+(n<26?'　·　'+doc(n+1):'');
 saveFile(docName(n),text)
}
for(let n of [30,60]){
 let s=pmAgendaMarkdown(n);
 s=s.replace('共 429 项。','429 项课程。').replace('按第 4 版',intro+'\n\n按第 4 版');
 for(let d of pmBuildDays(n)){
  const match=']('+pmPublic+pmDayPath(n,d.day)+')\n\n';
  s=s.replace(match,match+app('离线学习日',pmDayPath(n,d.day),true)+'　·　'+app('离线辨析题纸',clinic.base+'/paper/d'+n+'_'+d.day,true)+'　·　'+app('离线批改',clinic.base+'/mark/d'+n+'_'+d.day,true)+'　·　'+app('打印今天的讲义','major/print/'+n+'/'+d.day)+'　·　'+pg(d.first,'精讲第 '+pmRanges(d.list.map(pmBookRange)).range+' 页')+'\n\n');
 }
 saveFile(n+(n===30?'天强化':'天稳步')+'.md',s)
}
saveFile('课程索引.md','# 高项视频课表\n\n'+intro+'　·　[25 节案例讲评](案例视频.md)　·　[26 组考点辨析](考点辨析课.md)\n\n点击微课链接在站内分段学习，点击 MP4 或 SRT 直接打开离线文件。时长为整节视频的播放时间，表内各项标明起播位置。普通话合成讲解与中文字幕同步。5.1.4、15.6.2 用读题板开场，18.5.2 的方案用板书展开。5.1.5、6.4.3、10.1.1、10.5.2、15.11 的原理板书留给静读。每一项都有口播。个别术语发音请对照屏幕文字。\n\n'+
pmClasses.map(c=>'## '+pmCaption(c.n)+'\n\n'+doc(c.n)+'\n\n'+c.groups.map(g=>{
 const a=pmUnits(g);const [title,start,dur]=PM.sections[g];
 return '### '+g+'　'+title+'\n\n'+video(g,'MP4 · '+duration(dur))+'　·　'+video(g,'中文字幕','.srt')+'　·　'+goLocal(a[0],'离线播放',true)+'\n\n'+a[0].lead+'\n\n'+a.map(u=>'- '+app(pmClock(u.start)+'　'+pmItemName(u),pmPath(u,true))+'　'+u.hook+'　'+pg(u)).join('\n')
}).join('\n\n')).join('\n\n'));
saveFile('大纲对照.md','# 2023 版大纲逐项对照\n\n'+intro+'　·　[大纲样题解析](../大纲样题解析.md)\n\n'+app('大纲成绩',clinic.base+'/report')+'　·　'+app('离线成绩',clinic.base+'/report',true)+'\n\n综合知识按大纲末级考点对照各学习项。表中最后一列可直接打开本考点的辨析题组，先作答，再核对。案例和论文按大纲列出的方向练习。教材与大纲存在少量标题用词差异，按编号和含义对照。\n\n## 考试要求\n\n'+
PM.req.map(([s,ns],i)=>(i+1)+'. '+s+' '+ns.map(n=>app(n<25?'第 '+n+' 章':'补充 '+n,'major/chapter/'+n)).join('、')).join('\n')+'\n\n## 案例与论文\n\n[案例 20 个方向](案例分析.md)　·　[论文 16 个方向](论文训练.md)\n\n'+
pmClasses.map(c=>'## '+pad(c.n)+'　'+(PM.scopeNames[c.n]||c.name)+'\n\n'+doc(c.n)+(pmNaming[c.n]?'　·　'+pmNaming[c.n]:'')+'\n\n| 综合知识考点 | 讲义 | 微课起点 | 纸质页 | 随堂辨析 |\n| --- | --- | --- | --- | --- |\n'+PM.exam.filter(x=>x.chapter===c.n).map(x=>{
 const sub=x.units.map(pmFind);
 return '| '+app(safe(x.scope+'　'+x.title),'major/syllabus/'+c.n+'/'+pmDash(x.scope))+' | '+sub.map(u=>pmHref(u)).join('、')+' | '+sub.map(u=>app(pmClock(u.start),pmPath(u,true))).join('、')+' | '+sub.map(u=>pg(u,span(pmBookRange(u)))).join('、')+' | '+app(sub.length+' 题',clinic.base+'/mark/'+clinic.stamp(sub.map(u=>clinic.byCode.get(u.code))))+' |'
}).join('\n')).join('\n\n'));
saveFile('按页查课.md','# 教材印刷页与配套 PDF 页码\n\n'+intro+'\n\n配套 PDF 的前 15 页为本书正文之前的内容。印刷第 1 页对应阅读器第 16 页。同一页可能结束上一节并开始下一节。点击页码可在课程页临时选择本机文件，文件不上传。\n\n'+pmBookChapters.map(c=>'## '+pmCaption(c.n)+'\n\n| 教材印刷页 | 配套 PDF 页 | 相关讲义 | 课程 |\n| --- | --- | --- | --- |\n'+Array.from({length:c.a.at(-1).end-c.a[0].leadPage+1},(_,i)=>{
 const n=c.a[0].leadPage+i,items=pmByPage(n);
 return '| '+app('第 '+n+' 页',pmPageIndex(n))+' | '+(n+15)+' | '+items.map(u=>pmHref(u,safe(pmItemName(u)))).join(' · ')+' | '+app('离线查看',pmPageIndex(n),true)+' |'
}).join('\n')).join('\n\n'));

for(const marked of [false,true]){
 const pairs=pmCases.map((u,i)=>{
  const route=app('在线作答','major/cases/'+u.chapter)+'　·　'+app('离线练习','major/cases/'+u.chapter,true)+'　·　'+filmLinks(u.chapter);
  const text=marked?u.tasks.map(([q,a,r],j)=>'**第 '+(j+1)+' 问　'+r+'**\n\n'+q+'\n\n'+a).join('\n\n')+'\n\n**检查思路**　'+PM.tips[i]:u.tasks.map(([q,a,r],j)=>(j+1)+'. '+q).join('\n');
  return '## '+pad(i+1)+'　'+u.caption+'\n\n大纲第 '+u.chapter+' 项　·　'+route+'\n\n'+u.story+'\n\n'+text;
 });
 saveFile(marked?'案例分析讲评.md':'案例分析.md','# 案例分析 · '+(marked?'逐问讲评':'闭卷训练')+'\n\n'+intro+'　·　'+(marked?'[回到试题](案例分析.md)':'[逐问核对](案例分析讲评.md)')+'\n\n按案例分析的 20 个大纲方向各选一组原创案例，共 60 个分问。前 19 组来自本套章末原创练习，另补职业道德情境。先写出材料中的事实，再判断影响、说明方法和责任人，最后给出可以验证的结果。计算题要写公式、代入、结果和管理含义。\n\n'+pairs.join('\n\n'))
}
saveFile('五年变式回看.md','# 从历年考点回到教材\n\n'+intro+'　·　[读卷索引](../读卷索引.md)　·　[题意与解析](../近五年考点.md)\n\n按考试年份和批次整理。点击题目进入原创变式，核对后沿课程编号回看讲义与视频。回忆、转述及考情汇总可能漏题，按原链接查证。2022 年资料来自旧版大纲时期。\n\n'+
 [2026,2025,2024,2023,2022].map(year=>'## '+year+' 年\n\n'+pdf('major-practice',pmSheets['arc'+year],'打印试题')+'　·　'+pdf('major-practice',pmSheets['ans'+year],'核对页')+'\n\n| 考次 · 科目 | 考点与练习 | 讲义 | 视频 | 题源 |\n| --- | --- | --- | --- | --- |\n'+trackArchive.filter(q=>q.year===year).map(q=>{
 const a=pmReviewCourses(q);
 return '| '+q.season+' · '+q.subject+' | '+app(safe(q.topic),'question/'+q.id+'/exams')+' | '+a.map(u=>pmHref(u)).join('、')+' | '+a.map(u=>app(u.code,pmPath(u,true))).join('、')+' | ['+q.source+' · '+q.kind+']('+q.url+') |'
}).join('\n')).join('\n\n'));
saveFile('职业道德与专业英语.md','# 职业道德与专业英语\n\n'+intro+'　·　'+doc(25)+'　·　'+doc(26)+'　·　'+app('英语词汇自查','major/english')+'\n\n先只看术语，遮住中文含义与搭配，回忆自己在哪类情境中需要这个词。读材料时先找主体和动作，再找否定、数量、时间和范围限制。\n\n'+
 uniq(PM.lexicon.map(r=>r[0])).map(k=>'## '+k+'\n\n| 英语 | 中文 | 常用搭配 |\n| --- | --- | --- |\n'+PM.lexicon.map(([category,en,zh,use],i)=>category===k?'| '+app(safe(en),'major/english/'+i)+' | '+safe(zh)+' | '+safe(use)+' |':'').filter(Boolean).join('\n')).join('\n\n')+
 '\n\n## 情境单选\n\n先做 8 道职业道德和 12 道英文阅读。参考答案集中在文末。另可练习[职业道德案例](案例分析.md)。\n\n'+
 PM.quiz.map((q,i)=>'### '+pad(i+1)+'　'+app(q.title,pmRecord(q))+'\n\n'+q.story+'\n\n'+q.prompt+'\n\n'+q.options.map((v,j)=>'- '+('ABCD'[j])+'. '+v).join('\n')).join('\n\n')+
 '\n\n## 单选讲评\n\n'+PM.quiz.map((q,i)=>'**'+pad(i+1)+'　'+('ABCD'[q.correct])+'**　'+q.answer).join('\n\n'));
saveFile('论文训练.md','# 信息系统项目管理师 · 论文训练\n\n'+intro+'　·　[范文精读](../范文精读.md)　·　[原有工坊](../论文工坊.md)　·　'+app('在线写作','major/papers')+
 '\n\n下列 16 个方向按大纲第 5 至 20 项编写。公开项目只提供可查的业务背景。练习中的角色、问题和应对为教学假设。请依据本人实际负责的工作写作，脱敏后如实说明细节和结果。\n\n## 先写事实卡\n\n'+factKeys.map(k=>'- [ ] '+k).join('\n')+'\n\n## 通用框架\n\n'+paperGuides.pm.pattern.map((t,i)=>(i+1)+'. '+t.replace('|','　')).join('\n')+'\n\n最终按题面所列子问题、篇幅、格式与图表要求组织材料。\n\n## 公开项目和政策来源\n\n'+projects.map(([title,category,who,url,fact,hook,sample],i)=>
 '### '+(i+1)+'　'+title+'\n\n'+fact+'\n\n[查看公开来源 · '+who+']('+url+')\n\n**教学设问**　'+hook+'\n\n**高项写作切入点**　'+sample).join('\n\n')+
 '\n\n## 分方向演练\n\n'+PM.essays.map(t=>'### '+pmNText(t.chapter)+'　'+t.title+'\n\n'+app('拆题','major/papers/'+t.chapter)+'　·　'+app('起草正文','compose/'+t.id)+'　·　'+doc(t.chapter)+'\n\n'+t.focus+'\n\n'+t.seq.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n**公开背景**　'+projects[t.project][0]+'\n\n**查找自己的证据**　'+t.artifacts+'\n\n**交卷前检查**　'+t.trap).join('\n\n')+
 '\n\n## 自查\n\n'+checks.map(s=>'- [ ] '+s).join('\n'));

const reader=(pref)=>[
 '## 信息系统项目管理师 · 全书专题',
 app('进入专题','major')+'　·　[离线学习]('+pref+'web/index.html#pm/major)　·　[分章讲义]('+(pref?'':'信息系统项目管理师/')+'高项专题/README.md)　·　[逐项大纲]('+(pref?'':'信息系统项目管理师/')+'高项专题/大纲对照.md)　·　[课程与字幕]('+(pref?'':'信息系统项目管理师/')+'高项专题/课程索引.md)',
 '先学第 6 章，再把第 8–17 章的 49 个过程放进同一条项目主线。学到第 18 章，试着用八个绩效域的 39 项预期目标检查项目。全书 24 章及大纲补充共 429 项，含 402 项知识讲解、24 组章末练习、职业道德和专业英语 3 项。按目录提炼原理和例题，章末有 238 条按原题顺序整理的导读。',
 '| 任务 | 资料 | 使用方法 |\n| --- | --- | --- |\n'+[
 ['通读','[全书精讲 · '+b+' 页]('+pref+'web/print/major.pdf)　·　[按页查课](@按页查课.md)','按印刷页或 PDF 页反查课程。教材印刷页、教材电子版页和自编讲义页分别标注。'],
 ['看课',app('观看进度管理示例','major/watch/10-7-2')+'　·　'+app('动手赶工','major/lab/crash'),'147 节普通话动画共 5 小时 5 分 54 秒，含静读与思考停顿。视频后可自动展开图文精读，在自测处停下作答。'],
 ['随堂辨析',app('先答后听','major/clinic')+'　·　[分章题纸与字幕](@考点辨析课.md)　·　[练习册 · '+coach.pages+' 页]('+pref+'web/print/major-clinic.pdf)',cxSpeak],
 ['纸上批改',app('按页录入','major/clinic/mark')+'　·　'+app('大纲成绩','major/clinic/report')+'　·　'+app('上次批改','major/clinic/mark/last'),'练习册第 4 至 100 页可扫码录入，用短横线占位留空。批改后重做错题，按 271 个综合知识考点检查答题结果。'],\n ['案例课',app('在线听逐问讲评','major/solutions')+'　·　[案例视频与板书](@案例视频.md)','25 部独立案例讲评，75 个分问，另计 1 小时 7 分 14 秒。可在讲解前暂停并写下思路。'],
 ['动手算',app('17 类推演','major/lab')+'　·　[计算题册](@计算题册.md)　·　[计算推导](@计算推导.md)','64 组数值自测和两项加练。第 21 章 24 个教材例题、6 道章末题均可改动参数。'],
 ['练习','[专题训练 · '+p+' 页]('+pref+'web/print/major-practice.pdf)　·　'+app('按天选页','major/print'),'题面与答案分开。先做[案例](@案例分析.md)，再看[逐问讲评](@案例分析讲评.md)。'],
 ['动笔复盘','[案例讲评与计算推演 · '+pmLabBook.pages+' 页]('+pref+'web/print/major-lab.pdf)　·　'+app('选择案例','major/print/films')+'　·　'+app('选择计算','major/print/lab'),'按 C01 至 C25、J01 至 J66 查找题纸与核对页。可扫码回看讲评视频或在网页修改题设。'],
 ['安排进度','[30 天强化](@30天强化.md)　·　[60 天稳步](@60天稳步.md)','两套计划均含全书、429 道辨析题、26 类计算、112 道五年考点变式和 235 个英语词条，选择一套即可。'],
 ['查漏补缺','[近五年变式回看](@五年变式回看.md)　·　[道德与英语](@职业道德与专业英语.md)','题目据公开资料改编，含回忆版与考情整理。先自己判断，再回看对应视频和教材。'],
 ['写作','[论文训练](@论文训练.md)　·　'+app('写作练习','major/papers'),'覆盖大纲的 16 个写作方向。借鉴公开项目的业务问题，按本人实际工作填写证据和结果。']
 ].map(a=>'| '+a.join(' | ')+' |').join('\n').replaceAll('](@',']('+(pref?'':'信息系统项目管理师/')+'高项专题/'),
 '专题配套资料均为原创教学整理。学习数据存在当前浏览器，在线与离线进度可通过导出和导入备份转移。'
 ].join('\n\n')+'\n\n';
const originals='/workspace/scratch/pmpro/docs/orig-';
const oldRoot=fs.readFileSync(originals+'root.md','utf8'),oldPM=fs.readFileSync(originals+'pm.md','utf8');
let newRoot=oldRoot.replace('先选一个考试资格。',reader('')+'## 三科基础课程\n\n先选一个考试资格。')
 .replace('## 分科资源','## 分科基础资源')
 .replace('- **课程**　37 节普通话动画微课','- **高项专题课程**　147 节主课、25 节案例讲评和 26 组辨析课，MP4 及配套 SRT 分别位于 \x60web/series\x60、\x60web/solutions\x60 和 \x60web/clinic\x60。线上使用优化编码，离线版保留原始成片。两版的分段和字幕时间一致，少数环节为静音板书，详情见[课程索引](信息系统项目管理师/高项专题/课程索引.md)。\n- **基础课程**　37 节普通话动画微课');
let newPM=oldPM.replace('## 学习入口',reader('../')+'## 基础课程与专项练习')
 .replace('## 教材目录\n\n','## 教材目录\n\n[分章课程](高项专题/README.md)　·　[教材印刷页与电子版逐页对应](高项专题/按页查课.md)　·　[考试大纲逐项对照](高项专题/大纲对照.md)\n\n');
for(let [folder,body]of [[out,newRoot],[root,newPM]]){
 test(body.includes('全书专题')&&!/undefined|NaN|\[object Object\]|�|\]\(@/.test(body));fs.writeFileSync(folder+'/README.md',body,'utf8')
}
console.log('资料',fs.readdirSync(dest).length,'大纲',PM.exam.length,'学习项',PM.units.length,'主课',pmSections.length,'时长',time(pmDura(pmSections)),'案例',pmSolutions.length,'时长',ctTime,'计算自测',marks,'辨析',clinic.films.length,clinic.all.length,cDur,'打印页',b,p,pmLabBook.pages,coach.pages);
