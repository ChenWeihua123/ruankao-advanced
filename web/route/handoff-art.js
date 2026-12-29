/* 超时预约。共用主角、场景、动作和全景，近景里把业务状态和计算落在具体的预约单上。 */
'use strict';
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.RouteHandoffArt=make;
})(typeof window==='undefined'?globalThis:window,function({
  R,C,group,end,rod,arrow,txt,tick,miniNote,book,person,coin,badge,frameSheet,formula,matrix,
  span,mix,spring,ink,deep,water,blue,white,orange,butter,coral,teal,violet,pale
}){
  const {sin,PI}=Math;
  const sky='#D5ECFA',peach='#FFE7DF',cream='#FFF3D1';
  // 部分远景用同一个小道具，在近景展开数据与交接细节。
  const codes=new Set(('17.3 17.4 9.4 9.5 9.6 10.3 10.5 13.4 10.6 10.7 11.4 11.5 12.3 14.3 15.4 15.6 15.7 16.3 8.4 13.8 8.5 14.5 17.5 17.6 12.4 15.8 15.9 10.8 11.6 9.8 8.7 8.8 12.5 9.7 8.9').split(' '));
  function tile(x,y,w,h,color,word,size=30,fg=ink,r=15){
    R(x-w/2,y-h/2,w,h,r,color);
    if(word)txt(word,x,y-2,size,fg,true,w-14)
  }
  function bar(x,y,w,h,color,f){
    if(f<.005)return;
    R(x,y-h/2,w*f,h,Math.min(h/2,9,w*f/2),color)
  }
  function label(x,y,s,f,w=140,bg=blue,fs=29){
    if(f<.005)return;
    const k=.84+.16*spring(f);
    group(x,y+12*(1-f),k,0,k,f);
    tile(0,0,w,57,bg,s,fs,white);
    end()
  }
  function clocks(p,renew=false,reminder=false){
    frameSheet();
    const f=span(p,.14,.8),a=span(p,.06,.21),b=span(p,.37,.55),c=span(p,.68,.88);
    const y=-9;
    rod(-181,y,181,y,16,sky);bar(-181,y,362,16,teal,f);
    const words=['送达',reminder?'提醒':renew?'重发':'过半','到期'];
    for(const [i,x]of [-181,0,181].entries()){
      const dot=[a,b,c][i],col=i===1&&renew?orange:teal;
      C(x,y,16,white);C(x,y,13,dot>.5?col:sky);
      txt(['0','24','48'][i]+' h',x,y+44,30,deep);
      label(x,-86,words[i],dot,106,i===1&&renew?coral:blue)
    }
    group(mix(-181,181,f),y-26-13*sin(PI*f),1,0,1,a);
    book(0,0,.37,.18*sin(PI*2*f),orange,true);end();
    tile(0,97,405,57,pale,renew?'首次送达仍是起点':reminder?'只提醒 · 不延长':'从确认送达时刻算',30)
  }
  function twoPaths(p,late=false){
    frameSheet();
    const a=span(p,0,.21),b=span(p,.2,.5),c=span(p,.2,.62),d=span(p,.62,.88);
    const right=late?184:176;
    for(const j of [-1,1]){
      const col=j===1?blue:teal;
      arrow(-125,-30,-68,-30+j*63,8,col,j===1?c:b);
      arrow(68,-30+j*63,130,-30,8,col,d)
    }
    label(-172,-30,'接口 2',a,119,ink,27);
    label(0,-97,'计时 3',b,138,teal);
    label(0,37,late?'回执 5':'回执 4',c,138,late?coral:blue);
    label(right,-30,'联测 2',d,115,ink,27);
    label(0,112,late?'预计  2＋5＋2＝9 天':'关键  2＋4＋2＝8 天',span(p,.59,.86),394,late?ink:blue,33)
  }
  function timeline(p){
    frameSheet();
    const wx=40;
    for(let i=0;i<=8;i++)R(-90+i*wx,-131,2,211,1,sky);
    for(const [i,[s,a,b]]of [['接口',0,2],['计时',2,5],['回执',2,6],['联测',6,8]].entries()){
      const y=-103+49*i,k=span(p,.03+[0,.16,.16,.52][i],[.22,.55,.66,.82][i]);
      const col=i===1?teal:blue;
      txt(s,-170,y,29);
      bar(-89+a*wx,y,(b-a)*wx-4,39,col,k);
      if(k>.72)txt((b-a)+' 天',-91+(a+b)/2*wx,y-1,25,white)
    }
    label(0,110,'两组并行 · 联测等双方',span(p,.55,.9),392,ink,30)
  }
  function split(p){
    const left=span(p,.04,.33),z=span(p,.36,.68),y=span(p,.62,.83);
    frameSheet();
    for(const j of [-1,1]){
      const color=j===1?blue:teal;
      arrow(-123,-30,-57,-30+j*76,9,color,z);arrow(56,-30+j*76,129,-30,9,color,y)
    }
    label(-170,-30,'接口',left,111,ink);label(0,-106,'计时',z,118,teal);
    label(0,46,'回执',z,118);label(178,-30,'联测',y,112,ink);
    txt('两边都好才能合起来',0,116,30)
  }
  function devices(p,start=false){
    const f=span(p,.24,.71);
    for(let i=0;i<2;i++){
      const x=i?124:-124,v=i?f:span(p,.02,.36);
      person(x,127,.8,i+2,v,0);
      group(x,-90,1,0,1,start&&i?.19+v*.81:.98);
      R(-84,-55,168,108,12,ink);R(-75,-46,150,83,6,white);R(-95,49,190,16,8,deep);
      txt(i?'回执':'计时',0,-8,31,start&&i&&v<.35?coral:deep);
      bar(-56,19,112,9,i?teal:blue,v);end();
      badge(x+83,-52,v,true,.72)
    }
  }
  function joinQueue(p,done){
    const f=span(p,.2,.83),z=span(p,.65,.94);
    const x=mix(-70,76,f),y=-61-46*sin(PI*f);
    if(done){person(144,83,1,1,z);person(-142,83,1,0,1-z)}
    else{person(-142,83,1,1,.5);person(143,83,1,2,f)}
    arrow(-79,5,72,5,11,blue,span(p,.07,.64));
    book(x,y,.58,PI*.17*sin(f*2*PI),orange,true);
    miniNote(-141,125,done?'原预约':'白班',30,ink,white);
    miniNote(142,125,done?'首位候补':'夜班',30,white,teal);
    badge(207,-62,z,true,.72)
  }
  function worked(p,rows,foot){
    frameSheet();
    for(const [i,[l,m]]of rows.entries()){
      const x=span(p,.03+i*.12,.31+i*.17),y=-106+66*i;
      txt(l,-129,y,30,deep,true,186);
      group(94,y,.9+.1*x,0,.9+.1*x,.18+.82*x);
      tile(0,0,234,55,pale,m,31,ink);end()
    }
    label(0,108,foot,span(p,.56,.85),416,blue,31)
  }
  function borrow(p,test=false){
    frameSheet();
    const f=span(p,.08,.72);
    const data=test?[['并发测试','100 组'],['提前释放','0 次'],['重复借出','0 次']]:
      [['到点以前','原预约有效'],['到点且未取','原预约失效'],['有候补者','顺次交接']];
    for(const [i,[l,r]]of data.entries()){
      const y=i*89-93,v=span(f,i*.25,.4+i*.28);
      tile(-117,y,182,70,pale,l,30);
      arrow(-12,y,39,y,7,blue,v);
      label(133,y,r,v,176,i?teal:blue,30)
    }
  }
  function budget(p){
    frameSheet();
    const f=span(p,.2,.51),r=span(p,.49,.75);
    tile(-115,-94,204,61,pale,'活动 11000',28);
    label(120,-94,'应急 1000',f,192,teal,29);
    bar(-210,-25,372,22,blue,span(p,.04,.37));
    bar(162,-25,34,22,teal,f);bar(196,-25,17,22,orange,r);
    txt('成本基准  12000 元',0,26,35);
    label(0,104,'再加管理储备 500 元',r,413,ink,32)
  }
  function proposal(p,approved){
    frameSheet();
    const x=span(p,.12,.6),y=span(p,.55,.84);
    tile(-114,-100,184,58,pale,'原有范围',31);
    tile(111,-100,184,58,approved?sky:cream,'新增提醒',31);
    tile(-117,-24,186,54,sky,'48 h 到期',29);tile(111,-24,195,54,cream,'24 h 提醒',29);
    arrow(0,11,0,59,9,blue,x);
    label(0,103,approved?'已批准 · 改版后复测':'先提请求 · 等待审批',y,390,approved?teal:ink,32)
  }
  function supply(p,ok){
    frameSheet();
    const f=span(p,.21,.73);
    for(const [j,s]of ['正常送达','重复回执','中断演练'].entries()){
      const y=-94+93*j;
      tile(-80,y,245,66,pale,s,32);
      if(j===2&&!ok&&f<.55){
        tile(126,y,123,59,peach,'遗漏',31);continue
      }
      const v=span(p,.03+j*.23,.32+j*.23);badge(125,y,v,true,.9)
    }
  }
  return (s,p,t)=>{
    if(!codes.has(s.code))return false;
    const f=span(p,.12,.68);
    group(0,0,1,0,1,1,'relay-'+s.code);
    switch(s.code){
      case '17.3':
        for(let i=0;i<4;i++){
          const g=span(p,.03+i*.13,.36+i*.13);
          const x=-184+i*124;
          person(x,61,.98,i,.5*g,0);label(x,112,['晚班','候补','值班','供方'][i],g,109,i%2?teal:blue,28)
        }
        break;
      case '17.4':case '17.6':
        matrix(['晚班','候补'],['知情','共测'],[['先','后'],['先','后']],[1,3],p,s.code==='17.4'?'约定目标':'核对参与');break;
      case '9.4':clocks(p);break;
      case '9.5':borrow(p);break;
      case '9.6':
        label(0,-112,'超时预约处理',span(p,0,.25),292,ink,32);
        for(const [i,m]of ['回执','计时','测试'].entries()){
          const c=[blue,teal,violet][i],x=164*(i-1);
          arrow(0,-75,x,24,9,c,span(p,.17,.6));label(x,84,m,span(p,.29+i*.09,.67+i*.09),145,c,33)
        }
        break;
      case '10.3':formula(['开发排期','按工作日','留书连续算 48 小时'],p);break;
      case '10.5':split(p);break;
      case '13.4':case '13.8':devices(p,s.code==='13.8');break;
      case '10.6':timeline(p);break;
      case '10.7':twoPaths(p);break;
      case '11.4':
        worked(p,[['接口＋联测','2000＋2000'],['计时','3000'],['回执','4000']],'合计 11000 元');break;
      case '11.5':budget(p);break;
      case '12.3':case '12.5':borrow(p,true);break;
      case '14.3':
        worked(p,[['发现异常','立即电话'],['5 分钟内','值班回电'],['没有回应','升级主管']],'记下结果再复查');break;
      case '15.4':clocks(p,true);break;
      case '15.6':
        worked(p,[['可能性 20%','多花 2000 元'],['可能性 80%','多花 0 元'],['期望增量','2000 × 0.2']],'平均多花 400 元');break;
      case '15.7':case '15.8':
        worked(p,[['回执中断','暂停转出'],['逐笔核实','值班员确认'],['服务恢复','复核再开启']],s.code==='15.7'?'事先约定应对':'执行并记录结果');break;
      case '16.3':
        worked(p,[['计时','自行开发'],['模拟回执','外购服务'],['演练报告','供方提交']],'写入采购说明书');break;
      case '8.4':case '8.8':{
        const first=s.code==='8.4';
        worked(p,[['提醒',first?'暂不纳入':'增加一次'],['工期基准',first?'8 天':'9 天'],['成本基准',first?'12000 元':'13000 元']],first?'发布首版计划':'批准后同步更新');break
      }
      case '8.5':clocks(p,!s.seen,!!s.seen);break;
      case '14.5':
        for(const [i,name]of ['白班','夜班'].entries()){
          const x=i?120:-120;
          person(x,59,1.1,i,f,0);miniNote(x,-140,name,29);
          label(x,110,i?'仍认第二次':'认首次',span(p,.28+i*.19,.64+i*.19),194,i?coral:teal,31)
        }break;
      case '17.5':case '9.8':proposal(p,false);break;
      case '12.4':supply(p,false);break;
      case '15.9':formula(['没有误放','人工积压增加','登记次生风险'],p);break;
      case '10.8':twoPaths(p,true);break;
      case '11.6':worked(p,[['计划值','PV 6000'],['挣值','EV 5000'],['实际成本','AC 6250']],'CV＝5000−6250＝−1250');break;
      case '8.7':worked(p,[['原有偏差','另行纠偏'],['新增提醒','增加 1 天'],['新增费用','1000 元']],'分开评估再报批');break;
      case '9.7':formula(['核实的可交付成果','客户检查并签收','验收的可交付成果'],p);break;
      case '8.9':joinQueue(p,true);break
    }
    end();return true
  }
});
