
// People that move at a site boundary retain their faces, colours and numbers.
function staffPeak(){
 const t=secs,three=part.k==='lens';
 const names=three?['甲馆','乙馆','丙馆']:['甲馆','乙馆'];
 const nums=three?[2,2,2]:[3,4];
 const n=nums.length,period=three?267:409;
 const sequential=stepEase(t,three?6.06:7.97,three?7.4:9.52);
 const same=stepEase(t,three?3.04:2.47,three?3.84:3.37);
 const reveal=stepEase(t,three?5.35:5.33,three?5.75:6.13);
 const q=stepEase(t,three?8.65:10.61,three?9.93:11.28);
 const breakAway=three?0:stepEase(t,16.99,17.82);
 const phase1=sequential>.4;
 landscape(1,chapterAge*10+82*sequential+88*breakAway);
 const title=breakAway>.54?'人手可以怎样估？':phase1?'错开施工，谁能接着干？':'同时开工，一共要几个人？';
 const why=breakAway>.45?'估完工作量，还要回到日历核对同一时刻的需要':phase1?'工期允许、技能匹配而且来得及转场，人员才能复用':'同一时间，每个人只能出现在一个工地';
 setHeader(title,why,'资源峰值');
 const x0=three?190:244,y=395;
 if(breakAway<1)alpha(1-breakAway,()=>{
   for(let i=n-1;i>=0;i--){
      const x=x0+period*i,go=stepEase(t,i*(three?1.25:1.02),i*(three?1.25:1.02)+.6);
      box(x-period*.464,188,period*.926,268,28,'#fffffff1');
      ftext(names[i]+'  '+nums[i]+' 人',x,232,31,i===0?DEEP:SEA);
      if(go>.1){
         for(let j=0;j<nums[i];j++){
          const xx=x+(j-(nums[i]-1)/2)*78;
          const sameKind=i===0||j<(three?2:3);
          let k=0;
          for(let v=0;v<i;v++)k+=nums[v];
          const orig=(k+j)%6;
          const visible= i>0&&sameKind?1-sequential:1;
          const tracked= i===0&&sameKind?1:0;
          const now=three?(stepEase(t,8.53,9.64)+stepEase(t,10.03,11.17)):stepEase(t,9.43,10.85);
          const visit=i>0&&sameKind?sequential:0;
          const shift=tracked?now*period-(three?0:39)*now:0;
          const at=tracked?mx(0,1-abs(now-Math.round(now))*2):1;
          if(visit>.1&&sameKind)alpha(visit,()=>{
             oval(xx,y-30,26,35,'#d8eaf1');
             disk(xx,y-89,18,'#d8eaf1')
          });
          if(visible>.02)local(xx+shift,y-12*(1-at),()=>{
             face(0,0,.61,orig,j%2===0?1:-1,at<.9?'walk':'idle');
          },.84+.16*go,0,visible*go)
         }
      }
      if(same>.07)capsule(phase1?'时段 '+(i+1):'同一时段',x,422,22,phase1?W:DARK,phase1?SEA:'#e5eff6',200,15,41)
   }
   let result=three?(phase1?(q>.75?'轮流施工，峰值 2 人':'同一组人依次去'):(reveal>.56?'2 × 3 ＝ 6 人':'2 × 3 ＝ ？')):phase1?(q>.7?'错峰施工，峰值 4 人':'能转场就能复用'):(reveal>.48?'3 ＋ 4 ＝ 7 人':'3 ＋ 4 ＝ ？');
   if(same>.14)capsule(result,452,523,32,W,phase1?SEA:DEEP,730,22,62);
   if(phase1){
      for(let i=0;i<n-1;i++){
        const loc=x0+period*(i+.5);
        disk(loc,267,23,SEA);trail(loc-14,267,loc+13,267,1,W,7)
      }
   }
 });
 if(breakAway>.02){
   const cards=[['类比估算','参考相似任务',17.01],['参数估算','单位用量 × 数量',19.49],['自下而上估算','汇总各小任务',22.24]];
   for(let i=0;i<3;i++){
      const [name,desc,a]=cards[i],r=stepEase(t,a,a+.61);
      if(!r)continue;
      const yy=240+i*125;
      local(468,yy,()=>{
        box(-375,-50,750,103,22,W);disk(-316,0,29,SEA);ftext(i+1,-316,0,27,W);
        ftext(name,-251,0,30,DARK,true,'left',253);
        ftext(desc,172,0,29,DEEP,true,'center',318)
      },.89+.11*r,0,r)
   }
 }
 hero(1064,328+9*hover(.61)+23*sequential,1.11,q>.51?'happy':'think',-1,-.04,'wave');
 capsule(phase1?'最高同时人数':'先对齐时间',1064,510,27,DARK,GOLD,333,18,54);
 return true
}
function responsibility(){
 const t=secs,lens=part.k==='lens';
 const pos=lens?[3.08,6.24,7.19,8.68]:[2.42,3.94,5.61,7.02];
 const on=stepEase(t,lens?10.41:13.52,lens?11.22:14.45);
 const mapping=lens?['测试员','测试经理','业务代表','项目经理']:['数据组','技术负责人','运维组','馆长'];
 const subject=lens?'测试':'迁移';
 landscape(0,chapterAge*7+98*on);
 if(lens&&t<3.01){
   setHeader('小林向谁汇报？','组织结构图呈现汇报关系','组织结构图');
   box(156,181,662,381,29,'#ffffffee');
   capsule('测试经理',486,252,31,W,DEEP,322,20,64);
   const f=stepEase(t,.19,1.85);
   for(let j=0;j<2;j++){
     const x=322+328*j;
     trail(x,405,x,348,f,DEEP,8,false);
     trail(x,348,486,348,f,DEEP,8,false);
     capsule(j?'小吴':'小林',x,455,30,W,j?BLUE:SEA,271,24,57)
   }
   trail(486,348,486,289,f,DEEP,9);
   hero(1017,345+13*hover(.71),1.3,'think',-1,.02,'point');
   return true
 }
 const late=t>=(lens?10.44:13.61);
 setHeader(late?'谁最终为这件事负责？':lens?'这次测试，各自做什么？':'今晚迁移数据，各自做什么？',late?'同一任务明确一位 A，执行工作可指定多位 R':'一行写一项工作，每列对应一个角色','责任分配矩阵');
 const hats=['R','A','C','I'];
 const labels=['执行','最终负责','提出意见','知会'];
 const tasks=['谁动手？','谁拍板？','先问谁？','告诉谁？'];
 const colours=[BLUE,SEA,'#bc612a','#5757b4'];
 box(61,183,939,383,28,'#ffffffef');
 ftext('岗位',146,242,28,DARK);
 ftext(subject,146,360,29,DARK);
 ftext('分工',146,488,27,STEEL);
 box(97,294,866,5,3,'#c7dce6');
 box(97,426,866,5,3,'#c7dce6');
 for(let j=0;j<4;j++){
   const x=300+187*j,show=stepEase(t,pos[j],pos[j]+.56);
   const after=stepEase(t,lens?3+j*.02:8.71+.33*j,lens?3.76+j*.02:9.42+j*.33);
   const highlight=j===1&&on>.5;
   if(highlight)box(x-89,202,178,339,22,'#d3f1e5');
   ftext(mapping[j],x,243,27,DARK,true,'center',173);
   if(show>.09){
     if(after<.5)capsule(tasks[j],x,361,24,W,colours[j],168,15,51);
     else{
       const mark=mx(after,.81);
       local(x,361,()=>{
        disk(0,0,46,colours[j]);ftext(hats[j],0,-2,42,W);
       },.88+.12*mark);
       ftext(labels[j],x,486,26,colours[j])
     }
   }else if(pos[j]-t<2.01)ftext('？',x,361,35,STEEL)
 }
 if(on>.2&&on<.9)starburst(487,360,79,on);
 hero(1121,338+9*hover(.58),.92,late?'bright':'think',-1,-.06,'point');
 if(late)capsule('一个 A',1118,494,29,DARK,GOLD,205,20,52);
 else if(t>11.38&&!lens)capsule('可有多个 R',1118,494,26,DEEP,W,221,15,52);
 return true
}
function chooseExpert(){
 const t=secs,weights=stepEase(t,5.61,6.73),eq=stepEase(t,9.31,10.01);
 const a=stepEase(t,11.48,12.35),b=stepEase(t,12.66,13.61);
 const hard=stepEase(t,14.4,15.12),fadeOut=stepEase(t,18.21,18.92);
 landscape(1,chapterAge*10+67*weights);
 const rule=t<5.67?'技术经验与可用时间，两个人各有优势':t<14.43?'能力和可用时间先定权重，再看加权得分':'只有满足硬性条件的候选人才进入评分';
 setHeader(t<14.34?'两位老师，请哪一位？':'一开始就应当约定什么？',rule,'多标准决策分析');
 const scores=[[90,60,78],[80,85,82]];
 if(fadeOut<1)alpha(1-fadeOut,()=>{
   box(52,185,942,377,32,'#ffffffee');
   const cols=[154,337,559,833];
   for(let i=0;i<4;i++){
      const intro=i===0?'老师':i===1?'能力':i===2?'时间':'合计';
      const tag=weights>.57&&[1,2].includes(i)?[null,' 60%',' 40%'][i]:'';
      ftext(intro+tag,cols[i],230,28,DARK);
   }
   for(let j=0;j<2;j++){
      const [u,v,w]=scores[j],y=330+130*j,good=j===1&&b>.46;
      if(good)box(70,y-49,889,107,24,'#d6f2e5');
      face(131,y+36,.42,j+1,1,good?'wave':'idle');
      ftext(j?'乙':'甲',186,y,29,DARK);
      const time=stepEase(t,2.02+j*1.13,2.94+j*1.13);
      const share=stepEase(t,2.16+j*1.13,3.18+j*1.13);
      if(time>.38)ftext(u+(eq>.51?' × 0.6':''),cols[1],y,31,DEEP);
      if(share>.49)ftext(v+(eq>.51?' × 0.4':''),cols[2],y,31,SEA);
      if(eq>.42){
         ftext('＋',451,y,29,DARK);
         ftext('＝',698,y,31,DARK)
      }
      ftext((j?b:a)>.42?w:'？',cols[3],y,39,good?SEA:DARK)
   }
 });
 if(fadeOut>.02)alpha(fadeOut,()=>{
   for(let i=0;i<3;i++){
     const rows=[['筛资格','满足硬性条件'],['定权重','能力、费用、可用时间'],['比总分','逐项加权，汇总得分']];
     const x=233+i*293,a=stepEase(t,[18.18,20.52,23.33][i],[18.89,21.22,24.02][i]);
     if(a<.02)continue;
     local(x,366,()=>{
       box(-130,-122,260,244,26,W);
       disk(0,-72,26,SEA);ftext(i+1,0,-72,25,W);
       ftext(rows[i][0],0,-7,32,DARK);
       fitLines(rows[i][1],0,64,220,81,25,DEEP,true,'center',1.25,2)
     },.87+.13*pop(a),0,a);
     if(i>0)trail(x-157,366,x-134,366,a,SEA,8)
   }
 });
 hero(1119,333+13*hover(.57),.96,b>.47?'happy':'think',-1,-.07,'wave');
 if(hard>.51&&fadeOut<.59)capsule('两人都合格',1119,506,26,W,SEA,220,17,53);
 else if(b>.52&&fadeOut<.61)capsule('乙领先 4 分',1119,507,26,DARK,GOLD,228,17,51);
 return true
}
