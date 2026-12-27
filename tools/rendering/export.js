const repo='/workspace/ruankao-advanced',baseUrl='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/';
const stamp='2026 年 12 月 25 日';
const n3=n=>String(n).padStart(3,'0');
const mlink=(v,t)=>'['+v.replaceAll('[','【').replaceAll(']','】')+']('+t.replaceAll(' ','%20').replaceAll('(','%28').replaceAll(')','%29')+')';
const file=(a,t=a)=>mlink(t,a+'.md');
const anchor=(s)=>s.toLowerCase().replace(/[^\p{L}\p{M}\p{N} _-]/gu,'').replaceAll(' ','-');
const anchorL=(s,title=s,path='')=>mlink(title,path+'#'+anchor(s));
const route=(s='',k=track)=>'#'+k+(s?'/'+s:'');
const online=(t,p='',k=track)=>mlink(t,baseUrl+route(p,k));
const offline=(t,p='',k=track)=>mlink(t,'../web/index.html'+route(p,k));
const at=(s,p='',k=track)=>online(s,p,k)+' · '+offline('离线练习',p,k);
const join=(ls)=>ls.filter(Boolean).join('\n\n')+'\n\n';
const table=rows=>paperTable(rows.map(r=>r.map(c=>String(c).replaceAll('|','\\|').replaceAll('\n',' '))));
const arr=(ls)=>ls.map((l,i)=>(i+1)+'. '+l).join('\n');
const opts=q=>q.options?q.options.map((s,i)=>'- '+'ABCD'[i]+'. '+s).join('\n'):'';
const dirname=()=>repo+'/'+info.name;
const topNav=()=> '[本资格目录](README.md) · [三科总览](../README.md) · '+online('私人站点')+' · '+offline('离线应用');
const bookLink=(s='打印练习册',page=0)=>mlink(s,'../web/print/'+track+'.pdf'+(page?'#page='+page:''));
const sec=(n,s)=>'## '+n+' '+s+'\n\n';
const pathRef=(s,num,p,label='第 '+pad(num)+' 题')=>anchorL(label,s,p+'.md');
const partThis=(n,label='题')=>'### 第 '+pad(n)+' '+label;
const answerTitle=(n,label='题')=>'### 第 '+pad(n)+' '+label+'解析';
const backRef=(n,label='题')=>anchorL('第 '+pad(n)+' '+label,'返回题目');
const goKey=(n,label='题')=>anchorL('第 '+pad(n)+' '+label+'解析','核对解析');
const byIndex=(a,id)=>{let i=a.findIndex(z=>z.id===id);test(i!==-1,id);return i+1};
function pageFile(n,s){
 if(n!=='README')s=s.replace(/^(# .+)\n+/,(_,title)=>title+'\n\n'+topNav()+'\n\n');
 if(/undefined|\[object Object\]|NaN|�/.test(s))throw new Error(n+' invalid content '+s.match(/.{0,15}(?:undefined|\[object Object\]|NaN|�).{0,40}/)[0]);
 fs.writeFileSync(dirname()+'/'+n+'.md',s.replace(/\n{3,}/g,'\n\n').replace(/[ \t]+$/gm,'').trim()+'\n')
}
function asset(name,label){
 const src='/workspace/scratch/print/'+name+'.png',dest='图示/'+name+'.png';
 fs.mkdirSync(dirname()+'/图示',{recursive:true});fs.copyFileSync(src,dirname()+'/'+dest);
 return '!'+mlink(label,dest)
}
function lectureTitle(l){return pad(byIndex(lessonList,l.id))+' '+l.name}
function lectureLink(id,s){let l=findLesson(id);return anchorL(lectureTitle(l),s||l.name,'精炼讲义.md')}
function anno(q,s=q.topic){return pathRef(s,byIndex(trackArchive,q.id),'近五年考点','考点 '+n3(byIndex(trackArchive,q.id)))}
function lessonData(){
 const major=lessonList.map(l=>[lectureLink(l.id,lectureTitle(l)),l.label,l.page||'补充',l.video?online('微课 '+duration(l.video.seconds),'video/'+l.id):online('复习','notes/'+l.id)]);
 const prefix=join(['# '+info.name+' · 精炼讲义','以《'+info.book+'》第 '+info.edition+' 版为主线。配套讲义按学习任务加了专题和补充，左列编号为阅读顺序。页码采用书内印刷页。练习和推演均为原创。',track==='pm'?'管理过程同时给出短例和教材汇总表中的一级条目。复习时结合'+file('管理过程与绩效域','五大过程组与八大绩效域对照表')+'查漏。':'',table([['阅读顺序','教材位置','起始页','在线学习'],...major])]);
 const main=lessonList.map((l,i)=>{
  let body=lessonMarkdown(l).replace(/^## .+\n\n/,'');
  if(crossData(l.id))body=body.replace(crossSection(crossData(l.id)),'');
  for(const [title,g,cap] of workedFigures[l.id]||[])if(typeof g==='string'){
   const tar='### '+title+'\n\n';test(body.includes(tar),title);body=body.replace(tar,tar+asset(g,title)+'\n\n')
  }
  body=body.replaceAll('输入：','**输入**　').replaceAll('工具与技术：','**工具与技术**　').replaceAll('输出：','**输出**　').replaceAll('示例：','**示例**　');
  const more=crossData(l.id);let extras=[online('在线讲义','notes/'+l.id),online('默写','recall/r'+l.id),bookLink('练习册第 '+(booklets[track].toc.lesson+i)+' 页',booklets[track].toc.lesson+i)];
  if(l.video)extras.push(anchorL(lectureTitle(l),'视频与字幕','课程视频.md'));
  if(more)extras.push(anchorL(crossTitle(more),'项目串讲','项目串讲.md'));
  return join(['## '+lectureTitle(l),'**'+l.label+'**　'+extras.join(' · '),body.trim(),anchorL(info.name+' · 精炼讲义','回到讲义索引')])
 }).join('\n');
 pageFile('精炼讲义',prefix+main)
}
function movieData(){
 const ls=lessonList.filter(l=>l.video);
 let body=join(['# '+info.name+' · 课程视频','共 '+ls.length+' 节，时长 '+duration(sum(ls.map(l=>l.video.seconds)))+'。普通话合成讲师配音，中文字幕已嵌入画面。独立 SRT 可供支持外挂字幕的播放器选用，开启后可能出现两层文字。',track==='sa'?'《类图与领域建模》从 00:09.5 到 00:17 是静音读图题，先猜数量和成交单价应放在哪个对象上，再跟下一段核对。':'','表内时间取自每个分镜的起点。“字幕”便于跟读，“要点”供课后复述。',table([['微课','时长','情境'],...ls.map(l=>[anchorL(lectureTitle(l),l.video.title),duration(l.video.seconds),l.video.sub])])]);
 for(const l of ls){
  let v=l.video;
  const times=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+(t%1?'.5':'');
  const ref='../web/media/';
  body+=join(['## '+lectureTitle(l),'**'+v.title+'**　'+v.sub+' · '+duration(v.seconds),[online('在线播放','video/'+v.id),mlink('本地 MP4',ref+v.id+'.mp4'),mlink('中文字幕 SRT',ref+'subtitles/'+v.id+'.srt'),lectureLink(l.id,'配套讲义')].join(' · '),
   table([['起点','分镜','字幕','要点'],...v.scenes.map(s=>[times(s.fromSec),s.heading,s.spoken||s.caption,s.caption])])])
 }
 pageFile('课程视频',body)
}
const crossTitle=t=>pad(crossList().indexOf(t)+1)+' '+findLesson(t.ref).name;
function projectCourse(){
 const [n,intro]=pathways[track];
 let s=join(['# '+info.name+' · '+n,intro,'> 以下均为虚构教学情境，各节按专题独立设定条件与数据。尝试先回答标题中的问题，再看给出的记录和决策。',arr(crossList().map(t=>anchorL(crossTitle(t),t.title)+' · '+findLesson(t.ref).name))]);
 for(const t of crossList()){
  const i=byIndex(trackCases,t.practice),q=trackCases[i-1];
  s+=join(['## '+crossTitle(t),lectureLink(t.ref,'回看讲义')+' · '+pathRef('案例 '+pad(i)+' '+q.title,i,'案例实战','第 '+pad(i)+' 组')+' · '+online('在线回答追问','cross/'+t.ref),crossSection(t)])
 }
 pageFile('项目串讲',s)
}
function highFrequency(){
 const f=focusList(),a=trackArchive.filter(q=>q.subject==='案例分析');
 let s=join(['# '+info.name+' · 高频清单','从本资料 '+a.length+' 条案例分析考点归纳出 '+f.length+' 个专题，按覆盖年份和条目数组织。同一条可归入多组，资料来自公开整理和考生回忆，范围及样本量有限。统计只用于确定练习先后，不预测考题。','## 看到设问先做什么',table([['题干','落笔顺序','常见陷阱'],...readSteps[track]]),'## 可直接练习的答题方法',
  tactics[track].map(([t,how,eg])=>join(['### '+t,how,'**示范**　'+eg])).join(''),'## 闭卷检查表','每次练习先读设问，在材料旁写下证据所在的句子，展开需要的术语与动作。完成后再对照题解。']);
 for(const [i,x] of f.entries()){
  const calc=x.calc&&trackCalc.find(c=>c.id===x.calc);
  s+=join(['### '+pad(i+1)+' '+x.name,'- [ ] 本次能够独立写出要点　·　'+x.years.join('、')+' 年　·　'+x.items.length+' 条','**默写要点**　'+x.cue,'**常见失分**　'+x.pit,lectureLink(x.ref,'讲义 · '+findLesson(x.ref).name)+(calc?' · '+pathRef('计算 · '+calc.name,byIndex(trackCalc,x.calc),'计算专练'):''),x.items.map(q=>anno(q,q.year+' '+q.topic)).join(' · ')])
 }
 pageFile('高频清单',s)
}
function specialPM(){
 if(track!=='pm')return;
 const groups=['启动','规划','执行','监控','收尾'];
 let s=join(['# 从 49 个管理过程到 8 个绩效域','准备一次开馆验收。先看谁能确认范围，再查质量证据从哪里来，最后看读者能否少排队。在同一情境下分别回答“怎样做”和“效果如何”。','## 过程组与知识领域','按第 4 版第 220–221 页归类。五个过程组可以在多个阶段内重复。先遮住表头辨认归属，再遮住内容写出每行过程。',table([['知识领域',...groups.map(g=>g+'（'+processText.filter(p=>p[1]===g).length+'）')],...info.clusters[0].map(n=>[lectureLink(track+n),...groups.map(g=>processText.filter(p=>+p[0]===n&&p[1]===g).map(p=>p[2]).join('、')||'—')])]),'## 十大管理怎么串起来','下表为例子。'+file('49个过程总表','按过程查阅教材汇总表与易混点')+'，也可以'+online('按文件名称反查与分列默写','itto')+'。']);
 for(const n of info.clusters[0]){
  const l=findLesson(track+n),rows=processText.filter(p=>+p[0]===n);
  s+=join(['### '+l.name,lectureLink(l.id,'第 '+l.page+' 页起')+' · '+anchorL(crossTitle(crossData(l.id)),crossData(l.id).title,'项目串讲.md'),table([['过程','代表性输入','工具与技术','代表性输出','例子'],...rows.map(([n,g,label,ins,tools,out,action])=>[label,ins,tools,out,action])])])
 }
 s+='## 八大绩效域怎样检验\n\n';
 for(const num of info.clusters[1]){
  const l=findLesson('pm'+num),t=crossData(l.id);
  s+=join(['### '+l.name,lectureLink(l.id,'对应讲义')+' · '+anchorL(crossTitle(t),t.title,'项目串讲.md'),l.intro,arr(l.core),goalMarkdown(l.id),'**现场证据**　'+t.label,table(crossTable(t)),'**自测**　'+l.prompt,'**核对**　'+l.answer])
 }
 pageFile('管理过程与绩效域',s);
 pageFile('49个过程总表',ittoLibrary().replace('按第 4 版',at('按名称反查并默写','itto')+'\n\n按第 4 版'))
}
function practiceCase(){
 const tb=booklets[track].toc;
 let s=join(['# '+info.name+' · 案例实战','共 12 组原创情境，每组 3 个小问。每组先留 15 分钟独立练习。答题时把题干事实与判断分开，按问号编号。核对时每写出一项完整要点就勾一格，再用不同颜色补上遗漏。要点为自评参考，不代表实际评分标准。',file('高频清单')+' · '+file('五年审题')+' · '+bookLink('打印题目',tb.case)+' · '+bookLink('参考要点',tb.caseA),
  arr(trackCases.map((q,i)=>pathRef(q.title,i+1,'案例实战','第 '+pad(i+1)+' 组')+' · '+q.type)),'## 题目']);
 let k='## 参考要点\n\n';
 for(let [i,q] of trackCases.entries()){
  s+=join([partThis(i+1,'组'),'**'+q.title+'**　'+at('在线分问作答','question/'+q.id+'/cases'),q.story,arr(q.parts.map(p=>p.q)),goKey(i+1,'组')+' · '+bookLink('第 '+(tb.case+i)+' 页',tb.case+i)]);
  k+=join([answerTitle(i+1,'组'),'**'+q.title+'**　'+lectureLink(q.refId,'回看讲义 · '+findLesson(q.refId).name),q.parts.map((p,j)=>'#### '+(j+1)+' '+p.q+'\n\n'+p.points.map(v=>'- [ ] '+v).join('\n')).join('\n\n'),backRef(i+1,'组')])
 }
 pageFile('案例实战',s+k)
}
function practiceChoice(){
 const {toc:t,paper}=booklets[track];
 let s=join(['# '+info.name+' · 综合自测','75 道原创单选，每题 1 分。与练习册顺序相同。纸面作答后，在应用中进入「打印与批改」的「纸质答题卡」，每组输入 5 个字母，跳过的题用短横线占位。',at('录入纸质答卷','workbook/entry')+' · '+bookLink('查看题目',t.mcq)+' · '+bookLink('答题卡',t.sheet)+' · '+bookLink('答案页',t.mcqA),'## 题目']);
 let k='## 答案与解析\n\n'+table([['题号','答案','题号','答案','题号','答案'],...Array.from({length:5},(_,i)=>Array.from({length:3},(_,j)=>{let b=(j*5+i)*5;return [pad(b+1)+'–'+pad(b+5),paper.slice(b,b+5).map(id=>'ABCD'[byId(id).correct]).join('')]}).flat())]);
 for(let [i,id] of paper.entries()){
  const q=byId(id);
  s+=join([partThis(i+1),q.prompt,opts(q),goKey(i+1)+' · '+online('在线重做','question/'+id+'/test')]);
  k+=join([answerTitle(i+1),'**'+ 'ABCD'[q.correct]+'. '+q.options[q.correct]+'**',q.answer,lectureLink(q.refId)+' · '+backRef(i+1)])
 }
 pageFile('综合自测',s+k)
}
function practiceMath(){
 const b=booklets[track];
 let s=join(['# '+info.name+' · 计算专练','共 '+b.math.length+' 类，各配一道与打印版数据相同的原创题。先列条件、公式和单位，再计算。中间结果不舍入，百分数按百分号前的数字填写。题型覆盖复习需要，实际考点以当次试题为准。',at('进入计算专练','math')+' · '+bookLink('打印题目',b.toc.num)+' · '+bookLink('打印解析',b.toc.numA),table([['题型','专题','练习册页码'],...trackCalc.map((m,i)=>[pathRef(pad(i+1)+' '+m.name,i+1,'计算专练'),m.category,bookLink(String(b.toc.num+i),b.toc.num+i)])]),'## 题目']);
 let k='## 分步解析\n\n';
 for(let [i,id] of b.math.entries()){
  const a=makeNum(id.split('_')[1],+id.split('_')[2]);
  test.equal(a.type,trackCalc[i].id);
  s+=join([partThis(i+1),'**'+a.name+'**　'+at('核对同一组数值','number/'+id),a.prompt,(a.diagram||a.graph)?asset(a.id,a.name+'题图'):'',a.table?table(a.table):'',arr(a.fields.map(f=>f.label+'　＿＿＿＿ '+f.unit+'（'+(f.digits?'非整数保留 '+f.digits+' 位小数':'整数')+'）')),goKey(i+1)]);
  k+=join([answerTitle(i+1),'**'+a.name+'**　'+backRef(i+1),'**公式与判断**　'+a.formula,a.fields.map((f,j)=>'**'+(j+1)+'. '+f.label+'　'+f.answer+(f.unit?' '+f.unit:'')+'**\n\n'+f.steps).join('\n\n'),a.tip?'**检查点**　'+a.tip:''])
 }
 pageFile('计算专练',s+k)
}
const yearsAsked=[2026,2025,2024,2023,2022];
const overview=(y)=>[String(y),...['综合知识','案例分析','论文'].map(s=>trackArchive.filter(q=>q.year===y&&q.subject===s).length),uniq(trackArchive.filter(q=>q.year===y).map(q=>q.url)).length,originalPapers.filter(p=>p.track===track&&p.year===y).length];
function archiveStudy(){
 const papers=originalPapers.filter(p=>p.track===track),urls=uniq(trackArchive.map(q=>q.url));
 const summary=table([['年份','综合考点','案例考点','论文考点','网页来源','整理资料'],...yearsAsked.map(overview)]);
 let src=join(['# '+info.name+' · 读卷索引','收录 '+urls.length+' 个网页来源和 '+papers.length+' 份分科资料，按考试年份整理。下表题量统计的是本资料收录的相关考点，年份按来源所述场次归类。回忆材料可能不完整，答案和解析需回到适用版本的教材核实。第三方页面的访问条件可能变化。',file('近五年考点')+' · '+file('五年审题')+' · '+online('在线筛选','papers'),summary]);
 let s=join(['# '+info.name+' · 近五年考点','共 '+trackArchive.length+' 条。来源涵盖公开整理、考生回忆与考情汇总。每条都注明考次和出处。“题意”按资料转述，“练习”另行命题。保留相似的设问方式，替换场景或数值，用来检验可迁移的知识。练习解析对应改编题，不能当作原卷的标准答案。','先看题意与练习，合上来源页面独立作答。用文末核对词逐点查漏，回看陷阱后，隔一天在错题本重做。',file('读卷索引')+' · '+file('高频清单')+' · '+at('按科目筛选','exams'),summary,yearsAsked.map(y=>anchorL(y+' 年',y+' 年')).join(' · ')+' · '+anchorL('答案与审题提醒')]);
 let sol='## 答案与审题提醒\n\n';
 for(let y of yearsAsked){
  const ls=trackArchive.filter(q=>q.year===y);let docs=papers.filter(p=>p.year===y);
  s+='## '+y+' 年\n\n';src+='## '+y+' 年\n\n';
  if(docs.length)src+=join(['### 分科资料',table([['考次','科目','资料与类型','阅读切口','相关讲义'],...docs.map(p=>[p.season,p.subject,mlink(p.name,p.url)+'（'+p.kind+' · '+(p.format||'PDF')+(p.pages?' '+p.pages+' 页':'')+(p.start>1?'，从第 '+p.start+' 页起':'')+'）',p.hint,lectureLink(p.ref)])])]);
  src+='### 网页与对应考点\n\n';
  for(const url of uniq(ls.map(q=>q.url))){
   const qs=ls.filter(q=>q.url===url),q=qs[0],subject=uniq(qs.map(x=>x.subject)).join('、');
   src+=join(['**'+uniq(qs.map(x=>x.season)).join('、')+' · '+subject+'**　'+mlink(q.source+' · '+q.kind,url),qs.map(z=>anno(z,n3(byIndex(trackArchive,z.id))+' '+z.topic)).join(' · ')])
  }
  for(const q of ls){
   const no=n3(byIndex(trackArchive,q.id));
   s+=join(['### 考点 '+no,'**'+q.topic+'**　'+q.year+' 年'+q.season+' · '+q.subject+' · '+mlink(q.source+'（'+q.kind+'）',q.url),'**题意**　'+q.summary,'**练习**　'+q.prompt,opts(q),anchorL('解析 '+no,'答案与易错点')+' · '+online('在线作答','question/'+q.id+'/exams')]);
   sol+=join(['### 解析 '+no,'**'+(q.options?'ABCD'[q.correct]+'. '+q.options[q.correct]+' · ':'')+q.topic+'**',q.answer,'**核对词**　'+q.keys.join('、'),'**审题提醒**　'+q.trap,anchorL('考点 '+no,'返回题目')])
  }
 }
 pageFile('近五年考点',s+sol);
 pageFile('读卷索引',src)
}
function writingKit(){
 const guide=paperGuides[track],past=trackArchive.filter(q=>q.subject==='论文');
 let s=join(['# '+info.name+' · 论文工坊','先读题，用自己的话改写子要求。再选能提供一手细节的项目，画出范围、时间、个人职责和关键证据。题目对字数、摘要、表格与图示有要求时，按该次题面调整。',at('进入在线工坊','write')+' · '+file('范文精读')+' · '+bookLink('打印写作练习',booklets[track].toc.write),'## 个人项目事实卡','只保留本人可以核实且允许披露的事实。涉及客户、个人或内部系统时先脱敏。',table([['需要回答','我的素材','证据来源'],...factKeys.map(k=>[k,'　','　'])]),'## '+guide.title,arr(guide.pattern.map(p=>{let [t,s]=p.split('|');return '**'+t+'**　'+s})),
  '### 可替换的段落骨架','> 在〔时间〕，我负责〔授权范围〕。当时〔角色〕在〔业务环节〕遇到〔可观察问题〕，项目约束是〔范围、成本、合规或时间限制〕。我组织〔参与者〕比较了〔备选方案〕。依据〔数据来源与口径〕，我们决定〔选择与理由〕，并留下〔决策记录〕。实施到〔节点〕时，〔偏差〕促使我调整了〔具体动作〕。在〔观察期〕按同一口径复核，〔可证明的结果〕。仍有〔局限〕，下次我会〔可检验的改进〕。',
  '### 教学片段',guide.example,'**批注**　'+guide.critique,'## 专题提纲','同一项目可以换角度复盘。每道题先写三个小标题，再把下面列出的证据放进最相关的一段。']);
 for(const [i,t] of ownTopics().entries()){
  s+=join(['### '+pad(i+1)+' '+t.title,'**设问重点**　'+t.focus,'**切入点**　'+t.story,'**可用证据**　'+t.artifacts,at('起草这道题','compose/'+t.id)])
 }
 s+=join(['## 公开项目与政策材料','下列段落分开记录了公开事实和练习推演。公开报道无法证明个人参与、选型过程或真实成效。只借鉴业务约束，写作时换成自己的经历。']);
 for(const [i,p] of projects.entries()){
  let [name,group,source,url,facts,conflict,pm,arch,sa,proof]=p;
  s+=join(['### '+(i+1)+' '+name,group+' · '+mlink(source,url),'**公开资料**　'+facts,'**练习推演**　'+conflict,'**本方向练笔**　'+({pm,arch,sa})[track],'**可以准备的材料**　'+proof])
 }
 s+=join(['## 对照历年论文设问',table([['考次','考点与原创练习','容易忽略的限制'],...past.map(q=>[q.year+' 年'+q.season,anno(q),q.trap])]),'## 提交前自查',checks.map(t=>'- [ ] '+t).join('\n')]);
 let article=paperReadingMD();
 if(track==='arch')article=article.replace('**图 1　交易与查询的职责边界**\n\n','**图 1　交易与查询的职责边界**\n\n'+asset('tradeEssay','查询与交易服务的职责和数据流')+'\n\n');
 pageFile('论文工坊',s);pageFile('范文精读',article)
}
function recallExport(){
 let s=join(['# '+info.name+' · 每日默写','共 '+cards.length+' 道。每日建议先写 5 道，再对照文末参考要点。先用完整句解释概念，再用核对词检查遗漏。能解释、举例并说明边界，才算通过。',at('练习默写卡','recall')+' · '+file('学习计划')+' · '+bookLink('打印默写纸',booklets[track].toc.word),table([['组别','题数','起始题'],...uniq(cards.map(c=>c.deck)).map(label=>[label,cards.filter(c=>c.deck===label).length,anchorL('默写 '+n3(cards.findIndex(c=>c.deck===label)+1),'第 '+(cards.findIndex(c=>c.deck===label)+1)+' 题')])]),'## 题目']);
 let sol='## 参考要点\n\n';
 for(const [i,c] of cards.entries()){
  const no=n3(i+1);
  s+=join(['### 默写 '+no,c.prompt,'- [ ] 能复述　□ 有遗漏　□ 需要重学','我的回答　＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿',anchorL('核对 '+no,'参考要点')+' · '+online('在线默写','recall/'+c.id)]);
  sol+=join(['### 核对 '+no,'**'+c.label+'**　'+c.deck,c.answer,'**核对词**　'+c.keys.join('、'),lectureLink(c.ref,'查讲义')+' · '+anchorL('默写 '+no,'返回题目')])
 }
 pageFile('每日默写',s+sol)
}
function planExport(){
 let s=join(['# '+info.name+' · 30 天学习计划','先读当天讲义，再完成闭卷任务和计算。当天的 5 张默写卡按讲义分配，覆盖本方向的全部卡片，剩余位置用于间隔复习。时间少时优先保留案例和订正，可拆分为多个学习时段。',at('在线记录进度','plan')+' · '+bookLink('打印计划',booklets[track].toc.plan)+' · '+file('全书框架'),'每天的计算题有一组固定数值。再次遇到同类题时，纸面可按题型查找，应用提供新数值供重练。']);
 for(const [i,d] of routeList().entries()){
  if(!(i%7))s+='## '+planStages[Math.floor(i/7)]+'\n\n';
  let focus=d.focus==='test'?file('综合自测',d.practice):d.focus[0]==='p'?anchorL(pad(byIndex(ownTopics(),d.target.id))+' '+d.target.title,d.practice,'论文工坊.md'):d.focus[0]==='y'?anno(d.target,d.practice):pathRef(d.practice,byIndex(trackCases,d.target.id),'案例实战','第 '+pad(byIndex(trackCases,d.target.id))+' 组');
  let idx=byIndex(trackCalc,d.calc.id);
  s+=join(['### 第 '+pad(d.day)+' 天　'+d.name,'- [ ] '+d.goal+'\n- 讲义　'+d.study.map(l=>lectureLink(l.id)).join('、')+'\n- 训练　'+focus+'\n- 计算　'+pathRef(d.calc.name,idx,'计算专练')+' · '+offline('本日数据','number/'+d.num)+'\n- 默写\n'+d.deck.map((c,j)=>'  '+(j+1)+'. '+anchorL('默写 '+n3(byIndex(cards,c.id)),c.prompt,'每日默写.md')).join('\n'),at('进入第 '+d.day+' 天','plan/'+d.day)])
 }
 pageFile('学习计划',s);
 let road=roadMarkdown(track);
 for(const l of lessonList)road=road.replace('- [ ] '+l.label+'　'+l.name,'- [ ] '+l.label+'　'+lectureLink(l.id));
 pageFile('全书框架',road)
}
function diagramPractice(){
 const items=mapList();
 const img=(o,k)=>{
  const name=o.id+'-'+k+'.png',src='/workspace/scratch/maps/'+name,dest='图示/'+name;
  fs.mkdirSync(dirname()+'/图示',{recursive:true});fs.copyFileSync(src,dirname()+'/'+dest);
  return '!'+mlink(o.title+(k==='paper'?'空白图':'参考图'),dest);
 };
 let paper=join(['# '+info.name+' · 读图填空','共 '+items.length+' 组原创题，'+items.length*5+' 个空。先看材料和空白图，独立想答案，再看备选项，最后到文末逐空订正。每个空位选择一个最合适的答案。关联的历年资料只表明涉及相近考点。',at('交互读图与订正','maps'),arr(items.map((o,i)=>anchorL('第 '+pad(i+1)+' 组',o.kind+' · '+o.title))),'## 练习题']);
 let sol='## 核对与复盘\n\n';
 for(const [i,o] of items.entries()){
  const a=byId(o.related);
  paper+=join([partThis(i+1,'组'),'**'+o.kind+' · '+o.title+'**　'+at('直接在图上填写','maps/'+o.id),o.story,img(o,'paper'),'图示说明　'+o.description,table([['编号','问题','A','B','C','我的选择'],...o.steps.map((v,j)=>[j+1,v.name,...v.options,'____'])]),goKey(i+1,'组')]);
  sol+=join([answerTitle(i+1,'组'),'**'+o.title+'**　'+backRef(i+1,'组'),img(o,'answer'),arr(o.steps.map(s=>'**'+'ABC'[s.correct]+'　'+s.answer+'**　'+s.why)),'**举一反三**　'+o.summary,'讲义　'+lectureLink(o.lesson)+' · '+anno(a,a.year+' 年考点变式 · '+a.topic)+' · '+mlink('读题源',a.url)])
 }
 pageFile('读图填空',paper+sol)
}
function contentsFile(){
 const k=track,n=info.name,b=books[k],v=lessonList.filter(l=>l.video),c=booklets[k],ref=readingMap[k];
 const references=info.sources.map(([t,u])=>mlink(t,u)).join(' · ');
 const focusIntro={pm:'先用第 6 章区分项目与运营。再用第 8–17 章讲清一件变更如何穿过十大知识领域，最后用第 18 章检查八个绩效域的目标。',arch:'先把第 7、8 章的架构风格与质量属性对起来，再回到第 6、9、18 章。沿着售票链路比较一致性、可靠性和安全边界。',sa:'先沿第 10、11 章走一遍业务流程。把一句借用规则分别画成数据流、用例、类、状态和交互模型，再写出验收条件。'}[k];
 const common=join(['## 学习入口',focusIntro,online('进入私人站点')+' · '+offline('打开离线应用')+' · '+online('从第 1 天开始','plan/1')+' · '+online('第一节微课','video/'+track+info.intro),
  bookLink('A4 讲义与实战练习册 · '+c.pages+' 页')+' · '+bookLink('第 '+c.toc.sheet+' 页答题卡',c.toc.sheet)+' · '+online('录入纸质答卷','workbook/entry'),
  table([['任务','Markdown 资料','练习方式'],
   ['建立框架',file('全书框架')+' · '+file('学习计划'),'按 30 个学习日安排，允许拆分或调整'],
   ['看课',file('课程视频')+' · '+file('精炼讲义'),v.length+' 节配音动画，'+lessonList.length+' 篇讲义，按教材页码定位'],
   ...(k==='pm'?[['抓主线',file('管理过程与绩效域')+' · '+file('49个过程总表')+' · '+online('反查','itto'),'按五大过程组和十大知识领域定位 49 个过程，再核对八域的 39 项预期目标与检查示例']]:[]),
   ['串讲',file('项目串讲'),pathways[k][0]+'，共 '+crossList().length+' 节，含工作记录和追问'],
   ['案例',file('高频清单')+' · '+file('案例实战'),focusList().length+' 组考点，12 组案例、36 个小问，逐问复核'],
   ['读图',file('读图填空')+' · '+online('在线作答','maps'),mapList().length+' 组图题，'+mapList().length*5+' 个空位，含空白图、参考图和每空的理由'],
   ['限时卷',file('案例限时A卷','A 卷')+' · '+file('案例限时B卷','B 卷')+' · '+online('在线计时','timed'),timedRule(k)+'。附逐问自评要点与同类题源'],
   ['辨析',file('小节辨析')+' · '+online('在线自测','check'),sectionList().length+' 道情境判断题，每节一题，题目与参考解析分列'],
   ['计算',file('计算专练'),trackCalc.length+' 类，题面与练习册匹配，附公式、步骤、单位和易错点'],
   ['记忆',file('每日默写'),cards.length+' 道，按文末参考要点核对'],
   ['综合',file('综合自测'),'75 道原创单选，顺序与本册答题卡一致'],
   ['读卷',file('读卷索引')+' · '+file('五年审题')+' · '+file('近五年考点'),'2022–2026 年共 '+trackArchive.length+' 条考点转述与原创变式'],
   ['论文',file('论文工坊')+' · '+file('范文精读'),ownTopics().length+' 个专题、7 份公开项目或政策素材和 1 篇带批注的教学范文']]),
  '练习和讲义依据教材框架编写。历年材料包含第三方整理与考生回忆，原始题干、选项及考次可能存在差异。作答后请回到来源和当期教材核实。',references+' · [返回三科总览](../README.md)']);
 if(k==='pm'){
  let raw=fs.readFileSync('/workspace/scratch/pm-readme.md','utf8');
  raw=raw.replace('考试大纲：**','**').replace('配套官方教材：《','配套官方教材《').replace('## 教材目录',join(['大纲给出考试目标、能力要求、三科范围和样题。请配合'+file('大纲样题解析','8 道大纲样题解析')+'与'+file('精炼讲义')+'复习。'+online('网页查阅大纲','outline'),common])+'## 教材目录');
  pageFile('README',raw)
 }else{
  let s=join(['# '+n,'## 备考范围','《'+info.book+'》（第 '+info.edition+' 版，清华大学出版社，ISBN '+ref.isbn+'）。'+ref.outline,table([['科目','复习范围','学习任务'],...ref.scope.map(a=>a.slice(0,3))]),common,'## 教材目录','以下按书内印刷页码排列。点击章名可查对应讲义，另设的专题与大纲补充单列在末尾。',table([['章节','讲义','起始页'],...b.map(o=>['第 '+o.n+' 章',lectureLink(k+o.n),o.page])])]);
  s+=b.map(o=>join(['### 第 '+o.n+' 章 '+o.name,table([['节次','内容','页码'],...o.sections.map((t,i)=>[o.n+'.'+(i+1),t,o.pages[i]])])])).join('');
  s+=join(['### 专题与大纲补充',arr(lessonList.filter(l=>l.special).map(l=>lectureLink(l.id)+(l.page?' · 第 '+l.page+' 页':' · 大纲补充'))),anchorL('教材目录','回到教材目录')]);
  pageFile('README',s)
 }
}
for(const k of ['pm','arch','sa']){
 setTrack(k);
 trackArchive=trackArchive.slice().sort((x,y)=>y.year-x.year);
 for(const fn of [contentsFile,diagramPractice,planExport,lessonData,movieData,projectCourse,specialPM,highFrequency,practiceCase,practiceChoice,practiceMath,recallExport,writingKit,archiveStudy])fn();
 let reading=readingMD().replace('# 核对与复盘','## 核对与复盘');
 for (const t of closeGroup()){
  reading=reading.replace('回顾《'+findLesson(t.ref).name+'》，再做「'+t.q.topic+'」考点变式。','回顾'+lectureLink(t.ref)+'，再做'+anno(t.q)+'的考点变式。')
 }
 pageFile('五年审题',reading);
 pageFile('小节辨析',checkMD());
 for(let key of ['a','b']){
  let body=timedMD(key,'review');
  for(const l of lessonList)body=body.replaceAll(online(l.name,'notes/'+l.id),lectureLink(l.id));
  pageFile('案例限时'+key.toUpperCase()+'卷',body)
 }
 console.log(info.name,fs.readdirSync(dirname()).length,lessonList.length,videos.filter(v=>v.id.startsWith(k)).length);
}
