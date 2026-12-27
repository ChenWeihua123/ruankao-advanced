'use strict';
/* 海岛联票 · 绩效推演。每张图的刻度、单位、分母随参数更新。 */
const boardArt=(()=>{
 const {at,caption,svgFor,colors,wrap,width}=weaveArt;
 const {calculate,preset,num}=boardMath;
 const seq=n=>Array.from({length:n},(_,i)=>i),pn=n=>String(n).padStart(2,'0');
 const lin=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-lin(x),3),pct=(x,y)=>100*x/y;
 const panes=['开场','观察','情境','选择','演算','行动','回顾'];
 function toMovie([p,ff,voice,items]){
  const scenes=items.map(([key,t,v,length,subs],idx)=>{
   const g=p.goals.find(o=>o.id===key.slice(0,3)),suffix=key.length===4?key.slice(-1):'';
   const pane=key==='intro'?0:key==='map'?1:key==='end'?6:suffix==='q'?3:suffix==='a'?4:suffix==='v'?5:2;
   const title=g?g.id+' · '+(pane===2?g.title:panes[pane]):pane===0?p.title:pane===1?'观察方法':'回顾与追问';
   return {key,t,idx,g,v,length,subs,start:t[0],stop:t[t.length-1],title,pane,cap:subs.map(s=>s[2]).join('')}
  });
  return {p,ff,voice,scenes,seconds:ff/12,file:'board/d'+p.num}
 }
 function metrics(g,c){
  const [a,b]=c.ab,[x,y]=c.values,pos=x=>Math.max(0,x),m=Math.max;
  function bar(title,unit,rows,limit=0){
   const max=m(1,...rows.map(([_,v])=>Math.abs(v)),limit);
   return {title,unit,max,rows}
  }
  function span(title,unit,rows,mark=0){
   const max=m(1,...rows.map(([k,v,l=0])=>l+v),mark);
   return {title,unit,max,rows,span:true,mark}
  }
  function count(unit,labels,nums,title='逐项核对'){return bar(title,unit,labels.split('/').map((l,i)=>[l,nums[i]]))}
  function ratio(labels,nums,title='统一为百分率'){return bar(title,'%',labels.split('/').map((l,i)=>[l,nums[i]]),100)}
  switch(g.id){
   case 'G01':return count('次','全部会议/双方齐备/至少需要',[a,b,Math.ceil(a*4/5)],'有权作决定的场次');
   case 'G02':return count('项','全部修改/已证实分歧/其他修改',[a,b,y],'核实修改原因');
   case 'G03':return ratio('试用前/试用后',[a*2.5,b*2.5],'同一批员工的满意率');
   case 'G04':return count('人','无手机旅客/已登船/受阻',[a,a-b,b],'按旅客人数核查');
   case 'G05':return count('张','已接收/可追溯/关键项缺失',[a,x,b],'交接单去向');
   case 'G06':return count('项','接手/按时交接/按时且通过',[10,a,x],'两项条件逐层核查');
   case 'G07':return count('次','抽查/方式适当/待复盘',[a,b,y],'带班方式与任务匹配');
   case 'G08':return count('万','改进前/改进后',[a,b],'同口径返工费用（万元）');
   case 'G09':return count('批','演示/通过任务/需补验证',[a,b,y],'任务检验');
   case 'G10':return span('第 14 天截止','天',[['设备到货',a],['软件准备',b],['联合测试',3,m(a,b)]],14);
   case 'G11':return bar('计划和实绩（天）','天',[['计划',a],['允许至',1.05*a],['实际',b]]);
   case 'G12':return span('当日早晨至第 7 天结束','天',[['设备可用',5,2],['资金可用',pos(8-a),Math.min(7,a-1)],['人员可用',pos(8-b),Math.min(7,b-1)],['共同可用',x,7-x]],7);
   case 'G13':return count('台','初估/更新/现有设备',[a*6,x,14],'站点设备需求');
   case 'G14':return count('工时','总投入/远期细节/其他工作',[a,b,y],'规划投入');
   case 'G15':return count('类','应覆盖/已写全/仍有缺项',[a,b,y],'角色类别');
   case 'G16':return span('批准后再更新','天',[['影响分析',1],['等候批准',a,1],['更新与通知',b,1+a]],4);
   case 'G17':return count('张','昨天关单/昨天办妥/今天关单/今天办妥',[40,36,a,x],'投入相同工时');
   case 'G18':return count('次','抽查/符合/偏离',[a,x,b],'按适用流程核对');
   case 'G19':return count('人','送达/正确复述/需再确认',[a,b,y],'信息理解程度');
   case 'G20':return count('个','安装/库存/返修/合计',[a,b,2,x],'按设备状态核对');
   case 'G21':return count('批','迟到/首验未过/两项均未过/两项均通过',[a,b,1,y],'交集只扣一次');
   case 'G22':return count('项','提出/评审/已获批准/实际上线',[10,8,a,x],'批准与实施分别查');
   case 'G23':return ratio('第一轮/第二轮',[8,x],'差错率随处理量归一化');
   case 'G24':return count('项','全部功能/直接支持/需要补证',[a,b,y],'从功能追到业务目标');
   case 'G25':return count('人','全部样本/换乘成功/目标至少',[a,b,Math.ceil(a*.9-1e-8)],'换乘成功人数');
   case 'G26':return count('万','第一月末/第二月末/第三月末/第四月末',[1,1+a,x,x+3],'累计节省（万元）');
   case 'G27':return count('个','边界情形/判断相同/有分歧',[a,b,y],'先比对，再查规则');
   case 'G28':return count('人','受邀/回复/其中满意',[100,a,b],'分母随问题改变');
   case 'G29':return bar('各批失败率','%',[['白天',2],['补传部分',pct(b,a)],['全天',y]]);
   case 'G30':return {title:'每位旅客的等待时间',spot:true,max:m(6,b),unit:'分钟',rows:[...Array(10-a).fill(1),...Array(a).fill(b)]};
   case 'G31':return span('越界到实际分流','分',[['收到消息',a],['调人开通',b,a],['实际行动',a+b]],8);
   case 'G32':return count('人','原来运力/预计人数/加车后/需求下调后',[b,a,b+30*x,a-20],'按每车 30 座计算');
   case 'G33':return count('项','条件清单/有依据/待补依据',[b,a,y],'强制项另查');
   case 'G34':return count('项','因素总数/有方案/三项齐备',[10,a,x],'落实应对条件');
   case 'G35':return span('步行和同步同时开始','分',[['旅客步行',a],['票务同步',b],['验票',2,m(a,b)]],10);
   case 'G36':return bar('净值与正负方向','万',[['停航影响',-x],['补贴收益',.02*b],['净影响',y]]);
   case 'G37':return span('先切换，再核对','分',[['切换设备',a],['核对数据',b,a],['完整恢复',a+b]],15);
   case 'G38':return bar('金额按元计','元',[['租金节省',x],['额外开支',-b],['净节省',y]]);
   case 'G39':return count('万','原储备/已使用/剩余储备/预计需要',[8,a,x,b],'成本储备（万元）')
  }
 }
function tools(ops,p={id:'t'},o={key:''}){
  const add=(...cmd)=>ops.push(cmd);
  const r=(x,y,w,h,c='c',line='',rad=10,b=2)=>add('r',x,y,w,h,c,line,rad,b);
  const dot=(x,y,r,c='b',line='',b=2)=>add('c',x,y,r,c,line,b);
  const path=(pts,c='l',b=2,d=0)=>add('l',pts,c,b,d,false);
  const rule=(x,y,x2,c='l',b=2)=>path([[x,y],[x2,y]],c,b);
  const tx=(x,y,s,z=30,c='i',mw=1150,a='start',b=500)=>{
   if(!s)return;
   const w=width(s),sz=Math.min(z,Math.floor(mw/w));
   if(sz<17)throw Error([p.id,o.key,s,mw,sz].join(' '));
   add('t',x,y,s,sz,c,a,b,mw)
  };
  const mid=(x,y,s,z=30,c='i',mw=1150,b=700)=>tx(x,y,s,z,c,mw,'middle',b);
  const right=(x,y,s,z=25,c='d',mw=300,b=500)=>tx(x,y,s,z,c,mw,'end',b);
  const text=(x,y,s,z,w,h,c='i',bold=false,min=25,a='start',sp=1.42)=>{
   const {lines,lh,z:q}=wrap(s,z,w,h,sp,min);
   for(let k=0;k<lines.length;k++)tx(x,y+(k-(lines.length-1)*.5)*lh,lines[k],q,c,w,a,bold?700:500)
  };
  const dial=(x,y,n,c='b')=>{dot(x,y,22,'m',c,2);mid(x,y,n,25,c,37)};

  return {dot,tx,mid,right,r,rule,path,dial,text}
 }
 function plot(g,c,ops,x,y,w,h,t=1){
  const {dot,tx,mid,right,r,rule,path}=tools(ops),m=metrics(g,c);
  const {max,rows,unit,span,spot,mark}=m,neg=rows.some(a=>a[1]<0);
  const b=26,n=rows.length,size=26,bdy=y+h-55;
  r(x,y,w,h,'c','l',13,1);
  tx(x+b,y+40,m.title,29,'i',w-2*b,'start',700);
  rule(x+b,y+73,x+w-b);
  if(spot){
   const base=y+h-64,ht=h-184,yn=k=>base-ht*k/max,step=(w-b*2)/10;
   const guide=yn(5);
   rule(x+b,base,x+w-b,'l');
   path([[x+b,guide],[x+w-b,guide]],'b',2,7);
   rows.forEach((minutes,i)=>{
    const cx=x+b+step*(i+.5),u=ease(t*1.3-i*.031),a=minutes>5?'b':'a',height=(base-yn(minutes))*u;
    r(cx-step*.27,base-height,step*.54,height,a,'',4,1);
    mid(cx,yn(minutes)-19,String(minutes),23,a==='b'?'b':'i',step,600)
   });
   tx(x+b,base+32,'每柱 1 人    ·    虚线表示 5 分钟',23,'d',w-b*2);return
  }
  const info=mark?'竖线为第 '+mark+' '+unit+'的界限':span?'按时间先后对齐':neg?'零线左为负，右为正':unit==='万'?'金额单位为万元':unit==='%'?'以百分率比较':'单位    '+(unit==='分'?'分钟':unit);
  const left=x+b,space=w-b*2,base=left+space*(neg?.5:0),top=y+86;
  const rowH=(h-137)/n,hgt=Math.min(13,rowH*.175);
  for(let i=0;i<n;i++){
   const [label,v,offset=0]=rows[i];
   const yy=top+rowH*i+rowH*.34,k=yy+rowH*.38;
   const val=num(v)+(unit==='万'?' 万元':unit),vb=Math.ceil(Math.min(180,width(val)*size));
   tx(left,yy,label,size,'d',space-vb-13);
   right(x+w-b,yy,val,size,'i',vb+2,700);
   r(left,k,space,hgt,'l','',4,1);
   const tone=i===n-1?'b':'a',dx=space/(max*(neg?2:1)),wid=Math.abs(v)*dx*ease(t*1.34-.095*i);
   if(wid>0)r(base+offset*dx-(v<0?wid:0),k,wid,hgt,tone,'',4,1);
   if(mark||neg){
    const cx=mark?left+space*mark/max:base;
    path([[cx,k-5],[cx,k+hgt+5]],'i',2,0);
   }
  }
  tx(left,y+h-27,mark?'竖线标出 '+mark+' '+(unit==='分'?'分钟':'天')+'的界限':info,24,'d',space)
 }
 function diagram(g,c,label=''){
  const ops=[];plot(g,c,ops,0,0,480,388);
  return svgFor(ops,label||g.title+'　'+c.answers.join('、')).replace('1280 720','480 388').replace('width="1280" height="720"','width="480" height="388"')
 }
 function ferry(ops,x,y,t){
  const {dot,r,path,mid,rule}=tools(ops),v=Math.sin(2*Math.PI*t);
  const dx=x+32*t,dy=y+5*Math.sin(t*13);
  for(let i=0;i<3;i++)path(seq(60).map(k=>[x-180+7*k,y+81+i*16+3.7*Math.sin(k*.54+t*12+i)]),i===0?'b':'a',3);
  // Separate bow, deck, cabin, roof and boarding bridge.
  const poly=(arr,c,w=3)=>path(arr.map(([a,b])=>[dx+a,dy+b]),c,w);
  poly([[-127,27],[126,27],[92,69],[-94,69],[-127,27]],'b',5);
  poly([[-55,47],[112,47]],'a',4);
  for(let i=0;i<3;i++)dot(dx-92+i*13,dy+46,3,'b');
  r(dx-103,dy-33,185,58,'y','b',7,4);
  r(dx-75,dy-72,96,37,'m','b',7,3);
  r(dx-46,dy-91,23,17,'l','b',3,2);
  poly([[45,-33],[45,-111],[87,-98],[45,-89]],'b',3);
  for(let i=0;i<6;i++)r(dx-88+i*28,dy-17,14,19,'b','',3);
  for(let i=0;i<3;i++)r(dx-62+i*26,dy-62,16,11,'b','',2);
  for(let i=0;i<2;i++)dot(dx-39-i*20+5*v,dy-112-i*22-6*v,i*4+8,'x','l',3)
 }
 function scene(film,frame,opts={}){
  const {p,scenes}=film;
  const f=Math.max(0,Math.min(film.ff-1,Math.floor(frame))),o=at(film,f),{g,t,idx,key,start,stop,pane}=o;
  const progress=(f-start)/Math.max(1,stop-1-start),u=f-start,subtitle=opts.hideSub?'':caption(o,opts.clock??f);
  const ops=[],{dot,tx,mid,right,r,rule,path,dial,text}=tools(ops,p,o);
  const c=g?.calc,ref=g?'第 '+g.page+' 页':'第 18 章',isEnd=pane===6,show=isEnd&&f>=t[1];
  r(0,0,1280,720,'x','',0);
    for(let i=2;i>=0;i--){
   const y=33+8*i;
   for(let k=0;k<8;k++)rule(75-2.14*(k+1),y+k,75+2.14*(k+1),['i','b','a'][i],2.8);
   for(let k=0;k<7;k++)rule(75-2.14*(7-k),y+k+8,75+2.14*(7-k),['i','b','a'][i],2.8)
  }
  tx(111,48,'知序',26,'i',86,'start',700);path([[188,34],[188,62]]);

  tx(213,48,'绩效推演    ·    海岛联票',25,'d',356);
  right(1225,48,p.section+'    '+p.name+'    /    表 '+p.table,24,'d',605);
  rule(55,86,1225);
  r(55,113,104,49,'m','',8);mid(107,137,g?g.id:p.id,26,'b',90);
  const caseTitle=pane===0?p.title:pane===1?'从哪里找证据':isEnd?(show?'复述要点':'再想一步'):g.title;
  tx(184,137,caseTitle,37,'i',783,'start',700);
  right(1225,137,(g?g.concept:pane===0?'虚构项目实训':pane===1?'绩效要点':'跨域联系'),25,'d',238);
  let note='',foot='';
  if(pane===0){
   text(56,305,p.lead,38,670,197,'i',true,31);
   tx(56,470,p.name+'   ·   '+p.goals.length+' 项预期目标',28,'b',674,'start',700);
   ferry(ops,971,373,progress);
   note='每题先算两项数据，再选一种处置。片中约定仅属于本题。'
  }
  if(pane===1){
   const y=205,h=154;
   for(let i=0;i<2;i++){
    r(55,y+i*182,1170,h,i?'c':'m','',12);
    tx(88,y+75+i*182,i?'现场观察':'核心方法',29,'b',173,'start',700);
    text(288,y+75+i*182,i?p.remember:p.entry,32,902,h-23,'i',false,27)
   }
   note='把观察拆成四步　目标、数据、判断和下一步。'
  }
  if(pane===2){
   const top=184;
   text(55,top+79,c.desc,33,1170,154,'i',false,28);
   r(55,361,1170,75,'m','',10);
   tx(84,398,'题中约定',26,'b',141,'start',700);
   tx(245,398,g.limit,29,'i',948);
   text(55,505,g.ask,31,1170,108,'b',true,28);
   note='先算两项数值，保留符号和单位。'
  }
  if(pane===3){
   const wait=Math.max(1,Math.ceil((stop-f)/12));
   tx(55,204,'根据题设，哪种做法最有根据？',31,'i',952,'start',700);
   g.letters.forEach((k,j)=>{
    const y=249+j*107;
    r(55,y,1170,91,'c','l',10,1);
    dial(108,y+45,'ABC'[j]);
    text(166,y+45,g.options[k][0],29,1021,80,'i',false,24)
   });
   note=f>=t[1]?'最后 '+wait+' 秒。请说出支持判断的一条事实。':'可以暂停，写下选择和理由。';
   foot=c.answers.map((_,i)=>c.labels[i]).join(' / ')
  }
  if(pane===4){
   const rate=opts.reduced?1:lin(u/Math.min(stop-start-12,108));
   plot(g,c,ops,55,186,440,376,rate);
   const anchor=531,wide=688;
   c.steps.forEach((s,j)=>{
    const y=220+72*j;
    tx(anchor,y,s,29,u/12>=2*j?'i':'d',wide);
    rule(anchor,y+34,1222)
   });
   for(let j=0;j<2;j++){
    const x=anchor+354*j;
    r(x,422,335,139,'m','',10);
    mid(x+167,459,c.labels[j],26,'d',316);
    mid(x+167,516,c.answers[j],39,'b',310)
   }
   note=c.status+'　·　'+g.concept
  }
  if(pane===5){
   dial(80,212,'ABC'[g.index]);tx(133,212,g.options[0][0],31,'i',1086,'start',700);
   rule(55,261,1225);
   const bits=[['判断边界',g.fallacy],['跟进行动',g.action]];
   for(let j=0;j<bits.length;j++){
    const y=332+j*149;
    if(j)r(55,y-71,1170,145,'m','',10);
    tx(82,y,bits[j][0],28,'b',158,'start',700);
    text(265,y,bits[j][1],30,929,128,'i',false,26)
   }
   note='核对目标　'+g.name
  }
  if(isEnd){
   const v=show?p.answer:p.connect,a=show?p.frame:p.prompt;
   tx(55,213,show?'参考要点':'和其他绩效域如何配合',26,'b',960,'start',700);
   text(55,307,v,34,1170,137,'i',false,30);
   r(55,398,1170,161,'m','',11);
   tx(82,477,show?'写作迁移':'想一想',28,'b',153,'start',700);
   text(274,478,a,32,920,132,'i',true,26);
   note=show?'结合自己的项目，写清负责人、依据、行动和复查结果。':'暂停画面，试着在 2 句话内回答。'
  }
  rule(55,581,1225);
  if(subtitle)mid(640,617,subtitle,34,'i',1168,500);
  else if(note&&(!o.length||(opts.clock??f)-start>=6+o.length*12+3)){
   tx(55,617,note,27,'d',foot?805:1168,'start',500);
   if(foot)right(1225,617,foot,24,'b',335)
  }
  panes.forEach((s,j)=>{
   let x=55+129*j;
   if(pane===j)dot(x+6,674,6);
   tx(x+23,674,s,24,pane===j?'b':'d',100,'start',pane===j?700:500)
  });
  right(1225,674,ref+'     '+pn(idx+1)+' / '+pn(scenes.length),23,'d',270);
  rule(55,705,1225,'l',4);
  if(progress)rule(55,705,55+1170*progress,'a',4);
  return ops
 }
 function svg(m,f,opts){
  const ops=scene(m,f,opts),title=ops.filter(o=>o[0]==='t').map(o=>o[3]).join('，');
  return svgFor(ops,title)
 }
 function frames(m,o){
  const ticks=new Set(),{key,t,start,stop,subs,pane}=o;
  for(const x of t)if(x<stop)ticks.add(x);
  for(let a=start;a<stop;a+=pane===0?2:pane===4&&a-start<110?3:9)ticks.add(a);
  for(const sub of subs)for(const tm of sub.slice(0,2))ticks.add(start+6+Math.ceil(tm*12-1e-7));
  for(const tm of [start+6,start+9+Math.ceil(o.length*12)])if(tm<stop)ticks.add(tm);
  if(pane===3)for(let a=stop-12;a>=t[1];a-=12)ticks.add(a);
  ticks.add(stop-1);return [...ticks].sort((a,b)=>a-b)
 }
 return {toMovie,frames,at,caption,svg,scene,diagram,metrics,colors,width,panes}
})();
