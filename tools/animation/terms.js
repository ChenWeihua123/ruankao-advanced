/* Bring the terms onto the same desk as the spoken case. Only a spoken match is highlighted. */
const termAliases={
 '立项管理文件':'立项文件/可行性报告/可研报告','项目章程':'章程','项目管理计划':'管理总计划/总计划/管理计划','项目文件':'项目文件','协议':'协议/合同','项目范围说明书':'范围说明书',
 '组织过程资产':'过程资产/组织内留下/历史模板/现成模板','事业环境因素':'环境因素/公司文化/市场和法规/行业规定','专家判断':'专家/资深/懂行','数据表现':'数据表现/矩阵图/亲和图/思维导图','数据收集':'访谈/核对单/头脑风暴/调查问卷','数据分析':'数据分析/备选方案分析/偏差分析/根本原因分析/比较方案','人际关系与团队技能':'人际关系/团队技能/引导/冲突管理/谈判/积极倾听','项目管理信息系统':'信息系统/管理软件/项目系统','会议':'开会/会上/短会/例会/会议',
 '项目进度网络图':'进度网络图/网络图','批准的变更请求':'已批准/批准的/已经批准/获准/获批','验收的可交付成果':'验收的/验收过/已验收/正式接受','核实的可交付成果':'核实的/已核实/通过检查/质量合格',
 '决策':'投票/做决定/表决','决策技术':'决策/投票/矩阵','沟通技术':'视频连线/视频会议/沟通工具','供方选择标准':'选择标准/评选标准','紧前关系绘图法':'紧前关系/单代号','面向X的设计':'面向/设计时','测试/产品评估':'测试和产品评估/产品评估/测试','最终产品／服务或成果':'最终产品/最终服务/最终成果/最终的/移交/交接','其他知识领域规划过程的输出':'其他知识领域/各领域/其他领域','工作绩效数据':'绩效数据/原始数据','工作绩效报告':'绩效报告','工作绩效信息':'绩效信息','资源日历':'资源日历/可用日历','提前量和滞后量':'提前量/滞后量','自制或外购决策':'自制/外购','项目最终报告':'最终报告','选定的卖方':'选定/确定卖方/中标','人际关系和团队技能':'团队技能/引导/冲突管理/谈判','检查':'检查/逐项核对',
 '可行性研究文件':'可行性研究/可研文件','问题日志':'问题日志/问题记录','沟通需求分析':'沟通需求/分析需求','进度网络分析':'网络分析','应急应对策略':'应急/预案','个体和团队评估':'团队评估','团队绩效评价':'团队绩效/团队评价','确定和整合依赖关系':'依赖关系','敏捷或适应型发布规划':'发布规划/发布计划','测试与检查的规划':'测试和检查/测试与检查','自下而上估算':'自下而上','估算依据':'估算依据/估算的依据','资源分解结构':'资源分解/资源树','虚拟团队':'虚拟团队/异地协作'
};
function flashes(terms){
 const key='marks|'+part.a;
 if(seen.has(key))return seen.get(key);
 let full=allWords(),cues=[];
 for(let i=0;i<terms.length;i++){
  const name=terms[i].replace(/（更新）/g,'');
  let found=false;
  for(let txt of [name,...(termAliases[name]||'').split('/').filter(Boolean)]){
   let j=-1;
   while((j=full.indexOf(txt,j+1))>=0){
    const ms=part.tm?.[j]??round(j/full.length*span*1e3);
    if(cues.some(v=>v[1]===i&&abs(v[0]-ms)<875))continue;
    cues.push([mx(0,ms-127),i,txt.length]);found=true
   }
   if(found)break
  }
 }
 cues.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
 seen.set(key,cues);return cues
}
function termView(){
 let echo=!!part.echo;
 let [name,mode,terms,icons]=part.echo||part.term;
 let alternate=unit.c==='17.5.3'?['查明字号偏差','评估语音新要求','记录并反馈']:unit.c==='8.8.1'?['加一条提醒','评估连带影响','决定是否接受']:unit.c==='10.4.1'?['找到工作包','范围基准与进度规则','列出动作']:recipe().msgs;
 if(!alternate.length)alternate=unit.nodes.map(q=>q[0]);
 let notes=echo?alternate:part.m;
 let marks=part.marks||lensTiming(notes,recipe()).map(v=>part.a+round(v*1e3));
 if(echo)icons=recipe().icons;
 let j=mx(0,marks.filter(t=>now+72>=t).length-1);
 let left=(marks[j]-part.a)*.001, right=marks[j+1]?(marks[j+1]-part.a)*.001:span;
 let p=ramp(secs,left,right),kin=plus(left-.055,.4);
 let labels=['输入','工具与技术','输出'],tones=[OCEAN,'#5752b7',SEA];
 let color=tones[mode],g=icons?.[j]||'改',num=terms.length;
 let list=flashes(terms),hit=list.filter(v=>v[0]<=secs*1000).at(-1),cur=hit&&secs*1e3-hit[0]<2950?hit[1]:num===1?0:-1;
 resultHeader(name,labels[mode]+'  /  '+num+' 项',color);
 // A short three-step signpost to distinguish evidence, method and result.
 for(let i=0;i<3;i++){
  let w=i===1?158:83,lx=[867,960,1128][i];
  box(lx,115,w,43,10,i===mode?color:W);
  ftext(labels[i],lx+w*.5,137,22,i===mode?W:STEEL,true,'center',w-15)
 }
 const x0=num>5?491:561,x=(x0+31)/2-8,ww=1226-x0;

 const view=echo&&j===0?recipe().view:places[g]||g;
 local(x,314,()=>{
  vScene(0,0,num>5?.804:.88,view,p);
  if(view!==g)local(num>5?137:163,-76+hover(1.18)*3,()=>{
   disk(0,0,49,W,pl[3],4);glyph(g,0,0,.62,color);glint(12,-17,kin,7)
  },.89+.11*pop(kin),-.055)
 },.964+.036*kin,0,.67+.33*kin);
 const barWidth=mn(392,x0-103);
 box(x-barWidth*.5,465,barWidth,66,16,NIGHT);
 if(marks.length>1){
  chipNum(j+1,x-barWidth*.5+38,498,20,GOLD,INK);
  ftext(notes[j],x+24,497,30,W,true,'center',barWidth-92)
 }else ftext(notes[j],x,497,31,W,true,'center',barWidth-35);
 const columns=num>5?2:1,rows=ceil(num/columns),height=mn(107,378/rows),width=ww/columns;
 const top=365-height*rows/2;
 
 for(let i=0;i<num;i++){
  let col=columns===2?i%2:0, row=columns===2?Math.floor(i/2):i,cy=top+height*(row+.5),a=x0+col*width+5,w=width-11;
  let on=i===cur,unfold=plus(.04*i,.39),h=height-10;
  let pre=hit?clamp((secs*1e3-hit[0])/400):0;
  let ticked=list.some(v=>v[1]===i&&v[0]<=secs*1000);
  let align=columns===1?51:35,sz=columns===1?mn(38,27+3*(5-num)):24;
  local(a+9*(1-unfold),cy,()=>{
   box(0,-h/2,w,h,15,on?NIGHT:W);
   if(ticked&&!on){disk(align,0,18,pl[1]);tick(align,0,18,color)}
   else chipNum(i+1,align,0,on?21:18,on?GOLD:pl[1],on?INK:color);
   let ox=align+(columns===1?44:30);
   para(terms[i],ox+(on?3*(1-pre):0),0,w-ox-15,sz,2,on?W:INK,true,'left',1.15);
   if(on){box(w-10,-h*.24,5,h*.48,3,GOLD)}
  },1,0,.55+.45*unfold)
 }
}

