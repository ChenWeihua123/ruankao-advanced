
// Green and amber describe the impact. The horizontal divider separates
// conditions inside the organization from changes in its environment.
function mobileStrategy(){
 const t=secs,lens=part.k==='lens';
 const pivot=lens?1:stepEase(t,8.61,9.48);
 const focus=stepEase(t,lens?4.11:15.58,lens?7.63:18.57);
 const demo=stepEase(t,lens?8.01:21.89,lens?12.43:23.66);
 const factors=lens?['选书员有经验','缺少配送车','附近新开学校','网店送货上门']:['调度系统成熟','司机培训不足','新增政策补贴','燃油价格上涨'];
 const points=lens?[.29,2.57,7.96,10.33]:[12.21,19.87,9.52,23.18];
 landscape(1,chapterAge*9+161*pivot);
 setHeader(pivot<.52?'新补贴，能算自己的优势吗？':'先判断来源，再看影响','内部找优势和劣势，外部找机会和威胁','SWOT 分析');
 if(pivot<1)local(-260*pivot,0,()=>{
    const k=stepEase(t,.17,2.84),unsure=stepEase(t,5.72,6.64);
    box(0,527,1280,51,3,'#7899ad');dash(0,556,1280,556,W,6,[72,45],-112*t);
    const x=257+139*k;
    truck(x,524,1.49,BLUE,1);
    bookicon(x-156,358,.8,BLUE,-.12);bookicon(x-79,360,.8,SEA,.08);
    capsule('流动图书车',x-90,412,26,W,DEEP,218,14,46);
    const y=201+31*k;
    coins(237,y,.89,3);
    capsule('新补贴',406,y,28,DARK,GOLD,219,23,58);
    trail(661,413,767,413,stepEase(t,2.91,3.92),SEA,10);
    if(t>2.82)capsule(unsure>.47?'钱从哪儿来？':'内部优势？',940,413,35,W,unsure>.57?DEEP:BLUE,322,24,79)
 },1,0,1-pivot);
 if(pivot>.01)local(220*(1-pivot),0,()=>{
   box(55,175,877,396,30,W);
   const y=[309,468],xs=[392,732],n=['S  优势','W  劣势','O  机会','T  威胁'];
   for(let j=0;j<2;j++){
      const here=j?demo:focus;
      capsule(j?'外部':'内部',149,y[j],28,here>.57?W:DARK,here>.57?DEEP:'#e6f1f8',161,17,58);
      ftext(j?'不利':'有利',xs[j],212,27,j?'#a34733':SEA);
      for(let i=0;i<2;i++){
        const k=2*j+i,c=i?'#ab5133':SEA,at=points[k],u=stepEase(t,at,at+.82);
        const x=xs[i],v=stepEase(t,at,at+.5)*(1-stepEase(t,at+1.37,at+2.13));
        local(x,y[j],()=>{
           box(-157,-69,314,138,19,i?'#fff1df':'#dcf3e8');
           const capture=lens?(k<2?focus:demo):1;
           if(capture>.1)ftext(n[k],0,-28,26,c);
           if(u>.01)local(0,17+6*(1-u),()=>ftext(factors[k],0,0,29,DARK,true,'center',284),.91+.09*pop(u),0,u)
        },1+.042*v)
      }
   }
 },1,0,pivot);
 hero(1087,245+150*pivot+8*hover(.63),1.04,pivot<.54?'think':demo>.91?'happy':'bright',-1,-.069,'wave');
 if(pivot>.68)capsule(lens?demo>.5?'看外部变化':'看自己的条件':t<12.06?'机会来自外部':t<15.77?'优势来自内部':'分清内外利弊',1084,226,27,DARK,GOLD,289,16,55);
 return true
}

// All three bars use a common zero and an identical scale.
function agreedTarget(){
 const t=secs,standard=stepEase(t,.21,2.54),last=stepEase(t,3.23,5.48),proposed=stepEase(t,9.68,11.43);
 const check=stepEase(t,12.38,13.53),reveal=stepEase(t,14.02,14.62);
 landscape(3,chapterAge*10+96*reveal);
 setHeader(reveal>.53?'计划需要提前说清哪些事？':'合格线和个人目标是同一个数吗？',reveal>.53?'先约定内容、标准、目标、期限和权重，再用记录验收':'这里比较的是 24 小时内答复的问题占比','绩效计划');
 if(reveal<1)local(-157*reveal,0,()=>{
    box(61,174,886,392,29,W);
    for(let j=0;j<3;j++){
       const y=264+103*j,u=[standard,last,proposed][j],n=[90,92,95][j];
       const c=[DEEP,BLUE,SEA][j],label=['岗位合格线','上月实际','协商目标'][j];
       ftext(label,192,y,28,DARK);
       box(318,y-26,461,52,15,'#e5eef5');
       if(u>.04)box(318,y-26,u*n*4.61,52,15,c);
       if(j===2&&u<.14)ftext('还定在 90% ？',529,y,25,STEEL);
       else if(u>.84)capsule(n+'%',862,y,28,W,c,135,15,58)
    }
    if(standard>.9)dash(733,209,733,522,'#d7902d',5,[9,7],0);
    if(proposed>.71)ftext('示例中双方商定提高到 95%',485,531,24,SEA)
 },1,0,1-reveal);
 if(reveal>.01)local(178*(1-reveal),0,()=>{
   box(63,172,896,405,30,W);
   const item=['内容','标准','目标','期限','权重'],example=['处理咨询，记录收到和答复的时间','24 小时内答复率不低于 90%','商定提升到 95%，安排培训','本季末核对答复记录','商定这项工作占总分的比例'];
   for(let i=0;i<5;i++){
       const y=224+72*i,u=stepEase(t,[14.24,15.22,16.62,17.46,18.69][i],[15,16,17.29,18.4,19.82][i]);
       capsule(item[i],166,y,26,W,u>.41?i===2?SEA:DEEP:'#6990ab',135,19,52);
       if(u>.01)local(261+36*(1-u),y,()=>ftext(example[i],0,0,28,DARK,true,'left',642),1,0,u)
   }
 },1,0,reveal);
 hero(1093,325+8*hover(.61),1.05,proposed>.75?'happy':'think',-1,-.08,'wave');
 capsule(reveal>.5?'双方确认':check>.21?'核对记录':proposed>.52?'配套培训':'先看上月表现',1090,492,27,DARK,GOLD,296,16,57);
 return true
}

function balancedBook(){
 const t=secs,together=stepEase(t,9.66,10.57),later=stepEase(t,16.91,17.65);
 landscape(4,chapterAge*8+122*together+114*later);
 setHeader(later>.44?'件数能数，协作怎么评？':'修一本书更便宜，成绩就更好吗？',later>.44?'工作产量可直接计数，合作表现还需要同事反馈':'平衡计分卡把眼前的结果和今后的能力放在一起看','绩效评价');
 if(later<1)local(-240*later,0,()=>{
    const names=['财务','客户','内部流程','学习与成长'];
    const cases0=['单册成本降低','满意度下降','返工增多','新工艺没人学'];
    const times=[.11,1.98,3.89,5.57],high=[9.96,11.87,13.39,14.59];
    for(let i=0;i<4;i++){
      let x=279+(i%2)*463,y=274+197*Math.floor(i/2),u=stepEase(t,times[i],times[i]+.92),g=stepEase(t,high[i],high[i]+.91);
      let c=i===0?SEA:'#b44b2e',bg=g>.52?i===0?'#def7ec':'#fff2e2':W;
      local(x,y,()=>{
        box(-213,-87,426,174,26,bg);
        if(u>.01){
           local(-143,7,()=>{
              if(i===0)coins(0,0,.81,3);
              if(i===1){
                 disk(0,0,43,GOLD);disk(-14,-8,5,DARK);disk(14,-8,5,DARK);arc(0,24,15,1.12,1.88,DARK,5)
              }
              if(i===2){
                bookicon(0,-14,.65,BLUE,-.13);trail(-41,39,41,39,1,c,8)
              }
              if(i===3){
                bookicon(0,0,.78,STEEL,.06);disk(28,19,20,c);cross(28,19,17,W)
              }
           },.86+.14*pop(u),0,u);
           ftext(cases0[i],51,24,29,c);
           if(g>.2)capsule(names[i],51,-38,26,W,DEEP,272,17,48);
        }
      },.95+.05*u,0,.14+.86*u)
    }
 },1,0,1-later);
 if(later>.01)local(135*(1-later),0,()=>{
    const k=stepEase(t,19.47,20.58),share=stepEase(t,21.92,23.55);
    box(78,185,388,368,28,W);box(499,185,419,368,28,W);
    ftext('工作产量',272,234,30,DEEP);
    for(let i=0;i<5;i++){
       const u=stepEase(t,17.32+i*.254,17.98+i*.254);
       if(u>.01)bookicon(149+61*i,342-18*sin(PI*u),.62*u,i%2?SEA:BLUE)
    }
    capsule('本次送达 5 件',271,473,29,W,BLUE,355,16,56);
    if(k>.02)alpha(k,()=>{
       ftext('团队协作',708,234,30,DEEP);
       for(let i=0;i<3;i++)face(583+117*i,414,.62,1+i,i===2?-1:1,i===1?'wave':'stay',share>.21);
       if(share>.16)capsule('听取同事的反馈',708,473,29,W,SEA,360,17,56)
    })
 },1,0,later);
 hero(1096,327+9*hover(.67),1.08,t<2?'happy':t<8.72?'surprise':t<15?'think':'bright',-1,-.08,'wave');
 capsule(later>.5?'选合适的方法':together>.5?'四个维度一起看':'还要看什么？',1095,497,27,DARK,GOLD,297,15,56);
 return true
}

// Reuse the same population for numerator/denominator demonstrations.
// Empty spaces in each row are always measured against the same base of 800.
function rateBase(){
 const t=secs,a=stepEase(t,.02,1.33),b=stepEase(t,1.37,2.68),d=stepEase(t,2.76,4.68);
 const selection=stepEase(t,8.71,10.01),switchBase=stepEase(t,12.6,13.56);
 const repeat=stepEase(t,19.29,20.11),final=stepEase(t,22.52,23.38);
 const second=switchBase*(1-repeat)+final,first=selection*(1-second);
 const ready=selection>.44,all=second>.53;
 landscape(0,chapterAge*8+96*(switchBase+final));
 setHeader(ready?all?'从报名到到场，转化了多少？':'预约成功的，有多少人来了？':'到场率八成，分母是谁？','每一格是 20 人，深色表示本次用到的两个人数','口径辨析');
 box(57,173,880,399,32,W);
 for(let j=0;j<3;j++){
    const y=250+118*j,u=[a,b,d][j],n=[40,30,24][j],active=[second,first,selection][j];
    const c=j===2?SEA:j===1?BLUE:DEEP,warm=active>.5;
    if(warm)box(73,y-52,847,105,21,j===2?'#e2f6ed':'#e7f1fb');
    ftext(['报名','约上','到场'][j],146,y,28,DARK);
    for(let i=0;i<40;i++){
       let x=223+26*(i%20),yy=y+(i<20?-15:15),prog=clamp(n*u-i);
       box(x-10,yy-11,21,23,5,'#e0e7ed');
       if(prog>.03)local(x,yy,()=>box(-10,-11,21,23,5,ready&&!warm?'#a1b5c5':c),.76+.24*pop(prog),0,prog)
    }
    if(u>.9)ftext((n*20)+' 人',820,y,31,ready&&!warm?STEEL:c)
 }
 hero(1090,286+9*hover(.67),1.06,ready?'happy':'think',-1,-.08,'wave');
 ftext(ready?'480 ÷ '+(all?'800':'600'):'480 ÷ ？',1097,431,31,DARK);
 capsule(!ready?'谁是分母？':all?'60%':'80%',1093,512,32,W,ready?SEA:DEEP,278,19,64);
 return true
}
