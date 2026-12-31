
// The response and recovery commitments share an illustrative incident timeline.
// Do not treat the mere existence of a phone call as legal proof of compliance.
function serviceLevels(){
 const t=secs,check=unit.c==='24.2.3';
 const incident=stepEase(t,.06,1.26),answer=stepEase(t,check?2.83:1.88,check?4.27:3.76);
 const back=stepEase(t,check?4.74:4.52,check?6.84:5.86),term=stepEase(t,check?6.97:6.06,check?8.49:7.87);
 const law=stepEase(t,check?9.73:18.11,check?10.49:18.86);
 const second=check?stepEase(t,20.18,20.84):0;
 const list=law*(1-second);
 const focus=check?stepEase(t,24.68,25.68):stepEase(t,12.59,13.88);
 const title=list>.5?check?'把“及时”改成可验收的承诺':'条款理解不同，先查什么？':check?'接了电话，能算恢复服务吗？':'两小时响应，等于两小时修好吗？';
 const note=list>.5?check?'先确定服务范围，再约定指标、时限和取证方式':'把争议用词放回合同，联系其他条款和签约目的解释':'先查合同如何定义起算时间、有效响应和恢复标准';
 landscape(3,chapterAge*9+160*law+96*second);
 setHeader(title,note,check?'服务级别':'合同条款');
 const leaving=clamp(list*2),arriving=clamp(list*2-1);
 if(leaving<1)local(-174*leaving,0,()=>{
    const xs=[218,641,1064],clr=[DEEP,BLUE,SEA],prog=[incident,answer,back];
    box(65,172,1150,314,32,'#ffffffea');
    trail(254,349,604,349,answer,BLUE,11);
    trail(684,349,1026,349,back,SEA,11);
    for(let j=0;j<3;j++){
       const p=prog[j],x=xs[j];
       const hot=focus>.46?j===2:j===1;
       local(x,346,()=>{
           if(hot&&term>.46)disk(0,-86,82,'#ffeece');
           if(j===1){
              phone(0,-85,.89,BLUE,'');
              for(let k=0;k<3;k++){
                 const r=wrapN(t*.86+.32*k,1);
                 alpha(1-r,()=>arc(33,-93,19+32*r,-.29,.29,BLUE,5))
              }
           }else{
              monitor(0,-84,.93,DEEP);
              disk(0,-92,26,j===2?SEA:'#b54332');
              if(j===2)tick(0,-92,25,W);
              else ftext('!',0,-94,34,W)
           }
           disk(0,3,14,clr[j]);
           ftext((check?['报障','服务响应','恢复可用']:['半夜报障','一小时后回电','次日早上修复'])[j],0,54,28,DARK);
           if(term>.37){
              const s=j===0?'从何时起算？':j===1?check?'约定答复时限':'两小时内响应':check?'约定恢复时限':'另查恢复约定';
              ftext(s,0,105,25,clr[j])
           }
       },.9+.1*pop(p),0,.13+.87*p)
    }
    const txt=check?(second>.64?'答复与恢复，分别写清':'“及时”究竟指哪个节点？'):term>.33?'回电能否算响应，要核实约定':'先按顺序还原现场';
    capsule(txt,545,538,28,W,DEEP,837,20,58)
 },1,0,1-leaving);
 if(arriving>.01)local(162*(1-arriving),0,()=>{
    const labels=check?['服务范围','计时起点','目标时限','验收证据']:['争议用词','相关条款','签约目的'];
    const notes=check?['维护哪些系统，提供哪些支持','从报障还是从受理开始算','分别约定响应和恢复时限','工单、时间戳与运行记录']:['两边各自如何理解“响应”','核对合同正文、附件和验收约定','结合合同的性质与目的判断'];
    const cue=check?[10.08,12.11,13.86,15.04]:[18.56,21.31,23.83];
    box(76,177,876,394,31,W);
    for(let j=0;j<labels.length;j++){
        const y=check?239+90*j:258+110*j,u=stepEase(t,cue[j],cue[j]+.96);
        capsule(labels[j],229,y,27,W,u>.28?DEEP:'#7694ac',242,22,56);
        if(u>.09)local(379+24*(1-u),y,()=>ftext(notes[j],0,0,28,DARK,true,'left',539),1,0,u)
    }
 },1,0,arriving);
 hero(1043+30*list+86*sin(PI*list),526-153*arriving+5*hover(.58),.57+.53*arriving,term>.58?'think':'surprise',-1,-.035,'wave');
 return true
}

function eventData(){
 const t=secs,details=stepEase(t,2.52,3.39),risk=stepEase(t,4.68,5.84);
 const pull=stepEase(t,8.1,9.41),group=stepEase(t,10.67,11.46),look=stepEase(t,13.31,14.62);
 const cleared=stepEase(t,15.71,16.33),reuse=stepEase(t,16.78,17.62);
 const note=reuse>.47?'即使做过汇总，目的改变后也要重新核对使用依据':'先确认公开的目的、适用依据以及必要的数据范围';
 landscape(1,chapterAge*10+103*group);
 setHeader(group>.4?'只看哪场人气高，还需要姓名吗？':'活动热度，能直接晒报名表吗？',note,'数据安全');
 box(58,174,837,400,31,W);
 if(group<.42){
    ftext('活动报名表',389,231,31,DEEP);
    if(details>.02)alpha(details*(1-pull),()=>{
        for(let i=0;i<3;i++){
          const x=204+260*i;
          box(x-116,281,232,248,21,i&&risk>.47?'#fde8e2':'#e3f0f8');
          ftext(['场次','姓名','手机号码'][i],x,320,27,DARK);
          for(let j=0;j<3;j++){
             const y=375+54*j;
             if(i<2)ftext(i===0?['甲场','乙场','乙场'][j]:'× ×',x,y,27,i?'#ab4734':DEEP);
             else for(let m=0;m<11;m++)disk(x-84+15*m+(m>2?9:0)+(m>6?9:0),y,4.4,'#ab4734')
          }
        }
    });
    if(risk>.34&&pull<.57)capsule('有识别风险',708,229,25,W,'#b14634',260,17,51);
    if(pull>.44){keyhole(445,373,1.29,SEA);capsule('先撤下，按规定处理',471,505,27,W,DEEP,654,18,54)}
    else if(details<.05){sheet(381,365,1.43,BLUE);capsule('准备公开活动情况',464,493,28,W,BLUE,639,17,56)}
 }else{
    ftext('各场参与人数（示例）',474,232,30,DEEP);
    const counts=[35,60,45];
    for(let i=0;i<3;i++){
       const y=313+76*i,u=stepEase(t,10.99+i*.237,11.97+i*.243);
       ftext(['甲场','乙场','丙场'][i],164,y,27,DARK);
       box(246,y-23,467,46,13,'#e4eef5');
       if(u>.05)box(246,y-23,467*counts[i]/60*u,46,13,i===1?SEA:BLUE);
       if(u>.81)ftext(counts[i]+' 人',795,y,27,DARK)
    }
    ftext(look>.53?'还要排查是否能关联到个人':'汇总不需要展示姓名和电话',478,532,26,STEEL)
 }
 hero(1062,317+8*hover(.63),1.14,cleared>.52&&reuse<.47?'bright':risk>.38&&pull<.53?'surprise':'think',-1,-.092,'wave');
 const text=reuse>.46?'用途改变，重新核对':cleared>.5?'审查后再发布':look>.47?'能认出个人吗？':group>.45?'按场次汇总':pull>.4?'暂停公开':risk>.51?'确实需要吗？':'目的是什么？';
 capsule(text,1068,495,26,DARK,GOLD,323,18,56);
 return true
}

function integrityCheck(){
 const t=secs,speak=stepEase(t,4.6,5.81),protect=stepEase(t,7.86,9.03);
 const resolve=stepEase(t,11.58,12.85),review=stepEase(t,13.87,14.69);
 const away=stepEase(t,15.93,16.67),declare=stepEase(t,19.22,20.23),step=stepEase(t,20.28,21.89);
 landscape(0,chapterAge*10+155*away);
 const note=away>.5?'主动披露利益关系，依照规定回避评审':'保留事实、控制影响、如实报告，修复后核验';
 setHeader(away>.43?'亲属企业投标，我还能当评委吗？':'验收前暴露问题，可以删掉记录吗？',note,'职业道德');
 if(away<1)local(-135*away,0,()=>{
    box(74,184,487,380,28,W);
    ftext('验收前检查记录',317,237,31,DEEP);
    const names=['查询功能','资料可见范围','通知服务'];
    for(let i=0;i<3;i++){
       const y=318+88*i,issue=i===1,bg=issue?'#ffe4dc':'#dcf1ed';
       box(106,y-32,419,64,13,bg);
       ftext(names[i],133,y,27,DARK,true,'left',253);
       if(issue)capsule('异常',446,y,24,W,'#ae422e',124,13,45);
       else tick(444,y,29,SEA)
    }
    face(696,506,.96,1,1,speak>.3?'wave':'idle',speak>.21&&protect<.52);
    if(t>4.62&&protect<.61)capsule('先删一行？',706,239,29,W,'#ad422f',254,17,58);
    if(protect>.38){
       const txt=review>.52?'如实决定验收':resolve>.52?'修复后再复测':'留存并报告';
       capsule(txt,762,227,29,W,DEEP,351,17,59);
       if(resolve>.61){
           sheet(879,393,1.14,SEA);disk(905,417,22,SEA);tick(905,418,21,W);
           ftext('复测记录',886,511,25,DEEP)
       }else keyhole(880,375,1.08,SEA)
    }
 },1,0,1-away);
 if(away>.01)local(116*(1-away),0,()=>{
    box(78,190,834,360,31,W);
    for(let i=0;i<3;i++){
       const x=227+196*i+(i===2?187*step:0),highlight=i===2;
       face(x,419,.74,i+1,1,highlight?step>.05&&step<1?'walk':'wave':'idle',highlight&&declare>.14);
       capsule(highlight?step>.65?'回避':'本人':'评委',x,482,27,W,highlight?step>.63?SEA:'#a54431':DEEP,146,16,52)
    }
    ftext(declare>.48?'已披露亲属关系，依规退出评审':'本次投标人中有亲属的公司',493,233,28,DARK);
    if(step>.49)dash(627,288,627,518,BLUE,5,[11,7],0)
 },1,0,away);
 hero(1089,325+9*hover(.57),1.02,review>.51||protect>.65?'bright':speak>.51?'surprise':'think',-1,-.08,'wave');
 const tag=away>.51?declare>.56?'披露并回避':'利益冲突':review>.45?'依据复测结果':protect>.51?'先保护读者':'记录须真实';
 capsule(tag,1090,494,28,DARK,GOLD,298,16,56);
 return true
}

function dataGateway(){
 const t=secs,lens=part.k==='lens';
 const connect=stepEase(t,lens?.24:2.61,lens?2.08:4.26),exchange=stepEase(t,lens?2.56:4.57,lens?4.48:6.8);
 const third=lens?0:stepEase(t,6.92,8.91),choose=stepEase(t,lens?4.78:9.11,lens?5.42:9.99);
 const fields=stepEase(t,lens?5.46:11.8,lens?6.48:12.7),returning=lens?0:stepEase(t,16.5,17.33);
 const hot=stepEase(t,20.8,21.93);
 const labels=['网关接入','信息交换','云服务采购'],ids=['GB/T 38624.1','GB/T 36478 系列','GB/T 37734'];
 const xx=lens?[272,737]:[203,506,810];
 landscape(1,chapterAge*8+72*connect+91*exchange);
 setHeader(returning>.5?'连上了，就能读懂数据吗？':'同一条温度数据，该查哪份标准？',returning>.5?'字段含义、计量单位和交互方式也要一致':'先分清要解决的是接入、交换还是服务采购问题','按教材识别标准');
 const yy=342,vis=[1,exchange,third];
 for(let i=0;i<xx.length;i++){
    const x=xx[i],u=vis[i],show=[choose,fields,stepEase(t,14.76,15.64)][i];
    local(x,356,()=>{
       box(-137,-172,274,351,24,'#fffffff4');
       ftext(labels[i],0,-128,29,DEEP);
       if(i===0){
          box(-82,-74,24,105,12,'#bbdff2');disk(-70,29,23,'#5da2d2');
          box(-75,-14-23*connect,10,61,6,'#ce543b');disk(-70,29,14,'#ce543b');
          box(3,-59,90,86,13,DEEP);disk(26,-34,8,GOLD);disk(55,-34,8,connect>.64?'#7bf2cd':'#94b7d5');
          box(21,-12,49,11,5,W);trail(-48,-12,-4,-12,connect,BLUE,8);
          ftext('传感器',0,88,25,STEEL)
       }else if(i===1){
          monitor(0,-11,1.12,DEEP);ftext(returning>.49&&hot<.43?'8 ？':'8 ℃',0,-20,30,hot>.43?SEA:DARK);
          ftext('字段和单位',0,88,25,STEEL)
       }else{
          cloud(0,-3,1.74,'#9bcfea');tick(0,-21,49,DEEP);
          ftext('服务要求',0,88,25,STEEL)
       }
       if(show>.24)capsule(ids[i],0,140,24,W,SEA,255,13,50)
    },.96+.04*u,0,.17+.83*u);
    if(i>0&&u>.1){
       const start=xx[i-1]+137,dest=x-137;
       trail(start,yy,dest,yy,u,SEA,9)
    }
 }
 hero(1096,310+8*hover(.58),1.07,returning>.48&&hot<.45?'think':'bright',-1,-.08,'wave');
 capsule(returning>.44?hot>.53?'统一数据含义':'单位是什么？':choose>.52?'按用途查标准':'先问做哪件事',1095,487,27,DARK,GOLD,289,17,56);
 return true
}
