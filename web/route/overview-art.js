/* 贯穿十段导览的到馆短信。正常投递是蓝色信封，错发、阻塞和核验通过另有符号与文字。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.TourArt=make
})(typeof window==='undefined'?globalThis:window,function(api){
  'use strict';
  const {R,C,poly,group,end,rod,arrow,txt,tick,frameSheet,gearTruck,book,coin,person,pin,cog,wheelClock,
    mix,span,spring,pulse,ink,deep,steel,blue,white,water,butter,orange,pale}=api;
  const {sin,PI,max}=Math;
  const mint='#B7EBD8',green='#107668',red='#B3392E',warm='#FFE5D0',amber='#924714',
    shade='#AFCBDB',honey='#FFF1C1',grey='#E9F0F5',deny='#CB483B';
  function box(x,y,w,h,s,bg=pale,fg=deep,size=28){
    R(x-w/2,y-h/2,w,h,Math.min(16,h*.39),bg);txt(s,x,y-2,size,fg,true,w-14)
  }
  function pop(x,y,k,paint){
    if(k<.003)return;
    const z=.72+.28*spring(k);
    group(x,y+10*(1-k),z,0,z,k);paint();end()
  }
  function note(label,p,bg=deep,from=.46){
    pop(0,107,span(p,from,from+.2),()=>box(0,0,434,56,label,bg,white,30))
  }
  function mark(x,y,k,pass=true,r=21){
    pop(x,y,k,()=>{
      C(0,0,r,pass?green:deny);
      if(pass)tick(0,0,r*1.15);
      else for(const s of [-1,1])rod(-r*.35,s*r*.35,r*.35,-s*r*.35,r*.23,white)
    })
  }
  function envelope(x,y,k,tilt=0,color=blue){
    group(x,y,k,tilt);
    R(-82,-51,164,112,17,deep);R(-82,-57,164,108,16,color);
    poly([-78,-46,0,-3,78,-46,78,-32,0,16,-78,-32],white);
    end()
  }
  function fly(k,a,b,y,scale=.43,h=12){
    envelope(mix(a,b,k),y-h*sin(PI*k),scale,-.14*sin(PI*2*k))
  }
  function cabinet(x,y,k,opened=0,occupied=false){
    group(x,y,k);
    R(-69,-87,138,164,15,deep);R(-63,-90,126,159,14,blue);
    R(-50,-64,100,108,9,ink);
    if(occupied)book(0,-12,.62,-.1,orange);
    group(-50,-10,1-.94*opened,0,1);
    R(0,-54,100,108,8,water);R(76,-21,11,38,5,white);end();
    C(-39,-77,6,occupied?mint:butter);
    R(-26,-80,42,7,3,white);
    end()
  }
  function chart(x,y,w,p,color=blue){
    R(x,y-12,w,24,11,grey);if(p>.001)R(x,y-12,max(1,w*p),24,11,color)
  }
  function ladder(lines,p,caption,bg=green){
    lines.forEach(([left,right,color],j)=>{
      const y=-110+j*65,k=span(p,.055+j*.18,.32+j*.18);
      box(-131,y,174,49,left);
      arrow(-31,y,8,y,7,steel,k);
      pop(121,y,k,()=>box(0,0,202,49,right,color===false?warm:color?mint:grey,color===false?red:color?green:deep))
    });
    note(caption,p,bg,.56)
  }
  function schedule(i,p){
    const k=span(p,.01,.26),u=span(p,.22,.6),v=span(p,.61,.79);
    if(i===0){
      box(-162,-17,114,70,'定接口');
      txt('2 天',-163,47,28,deep);
      for(const side of [-1,1]){
        const y=side<0?-94:50;
        rod(-103,-17,-75,-17,8,steel);
        rod(-75,-17,-75,mix(-17,y,k),8,steel);
        arrow(-75,y,-34,y,8,steel,k);
        pop(39,y,k,()=>box(0,0,136,58,side<0?'设备 4 天':'程序 3 天',side<0?honey:pale,side<0?amber:deep));
        if(u>.003){
          rod(109,y,130,y,8,steel);
          rod(130,y,130,mix(y,-17,u),8,steel)
        }
      }
      arrow(130,-17,153,-17,8,steel,u);
      pop(189,-17,u,()=>box(0,0,73,93,'联测',mint,green,27));
      note('两边都好，再联测',p,green,.52)
    }else{
      const x=-128,step=42;
      for(const n of [0,2,5,6,8]){
        const xx=x+n*step;
        txt(n+'',xx,-125,25,steel);rod(xx,-102,xx,57,2,shade)
      }
      const task=(name,y,start,d,f,color)=>{
        const a=x+start*step,w=d*step;
        R(a,y-16,w,32,9,grey);
        if(f>.02)R(a,y-16,w*f,32,9,color);
        txt(name,-182,y-2,26,ink)
      };
      task('接口',-86,0,2,k,steel);task('设备',-44,2,4,u,orange);
      task('程序',-2,2,3,Math.min(1,u*4/3),blue);task('联测',40,6,2,v,green);
      if(u>.68)pop(103,-1,span(u,.68,.9),()=>box(0,0,40,32,'等',honey,amber,22));
      note('2 ＋ 4 ＋ 2 ＝ 8 天',p,green,.58)
    }
  }
  // 开头接住上一集留下的问题。读者和短信保持蓝色识别，收件场所随问题而变。
  function opening(id,t,k){
    const h=sin(k*PI),w=.7*h;
    rod(-221,115,223,115,16,shade);
    switch(id){
      case 1:
        gearTruck(-172+80*k,40,.53,t,4,1);
        person(140,111,1.11,1,w);fly(span(k,0,.45),-114,113,-98,.58,26);
        break;
      case 2:
        gearTruck(-129+209*k,40,.72,t,4,1);
        cabinet(176,49,.74,k,false);fly(span(k,0,.35),-147,154,-95,.55,28);break;
      case 3:
        person(-137,105,1.19,2,w);
        cabinet(138,36,1.02,k,false);
        book(-51+116*k,-18-54*h,.7,-.22,orange,true);break;
      case 4:
        cog(-151,-52,.88,k*2,steel);cog(-61,-4,.67,-k*2.6,blue);
        wheelClock(138,5,.78,.42*k);arrow(-192,78,81,78,10,green,k);break;
      case 5:
        cabinet(-143,15,1.15,.79,true);
        cog(4,-24,.69,Math.min(k,.42)*3,steel);mark(64,-63,k,false,26);
        envelope(160,6,.7,-.1,shade);break;
      case 6:
        cabinet(-153,26,.95,.32,true);
        for(const n of [0,1])fly(span(k,n*.34,.6+n*.34),-98,142,-57+n*96,.5);
        break;
      case 7:
        pin(-145,21,1.35,green);pin(145,21,1.35,orange);
        box(-145,65,133,54,'西馆',mint,green);box(145,65,133,54,'东馆',warm,red);
        fly(k,-93,94,-117,.51,24);break;
      case 8:
        rod(-165,0,-58,0,10,steel);arrow(-58,0,85,-87,10,green,k);
        arrow(-58,0,85,87,10,blue,k);
        envelope(-165,0,.67,-.1);pop(158,-87,k,()=>box(0,0,138,62,'修正',mint,green));
        pop(158,87,k,()=>box(0,0,138,62,'代领',pale,deep));break;
      case 9:
        for(let i=0;i<4;i++)person(-202+i*68+22*k,104,.86,i+1,0,sin(16*k+i));
        wheelClock(137,6,.81,.28*k);break;
      case 10:
        cabinet(-147,44,.91,.13,true);cabinet(147,44,.91,.79,false);
        pin(-146,-54,.8,green);pin(146,-54,.8,blue);fly(k,-95,95,-11,.54,62);break
    }
  }
  const scenes={
    10(p,t){
      const k=span(p,0,.56);
      gearTruck(-161+95*k,48,.53,t,3*(1-k),1);
      person(mix(-65,115,k),87,1.05,1,.25+.65*pulse(p,.61,.21),sin(k*24)*(1-k));
      cabinet(213,22,.76,k,false);
      fly(span(p,0,.26),-172,113,-125,.5);
      pop(-135,-71,span(p,.45,.65),()=>box(0,0,164,58,'书还没到',warm,red));
      mark(174,-54,span(p,.54,.7),false,25);
      rod(-233,107,245,107,11,shade)
    },
    11(p){
      const k=span(p,.28,.74);
      txt('晚高峰平均等候',0,-119,30,deep);
      for(const [i,s]of ['原来','目标'].entries()){
        const y=-57+72*i;
        txt(s,-182,y,28,steel);
        chart(-131,y,233,i?k*.25:span(p,.01,.26),i?green:orange);
        txt(i?'5 分':'20 分',166,y,28,i?green:amber)
      }
      note('第 12 周复测  ·  不超过 5 分钟',p,green,.53)
    },
    12(p){
      box(-125,-103,193,56,'项目组');box(125,-103,193,56,'运营组');
      const k=span(p,.03,.36),u=span(p,.31,.63);
      pop(-125,-11,k,()=>box(0,0,179,62,'上线凭据',mint,green));
      pop(125,-11,u,()=>box(0,0,179,62,'等候记录',mint,green));
      arrow(-126,27,-62,72,7,steel,k);arrow(126,27,62,72,7,steel,u);
      note('一起核对是否成功',p)
    },
    20(p,t){
      const z=span(p,.15,.72);
      txt('16:00',-151,-120,32,red);txt('16:30',151,-120,32,green);
      rod(-151,13,151,13,11,shade);C(-151,13,13,deny);C(151,13,13,green);
      gearTruck(-151+302*z,-38,.46,t,4*(1-z),1);
      box(-151,51,142,40,'发车',warm,red,25);box(151,51,142,40,'入柜',mint,green,25);
      envelope(-58,-116,.4,0,deny);
      note('短信早了半小时',p,deny,.58)
    },
    21(p,t){
      for(const [j,name]of ['加车','改提醒'].entries()){
        const y=-83+j*105;
        box(-155,y,104,49,name);
        const k=span(p,j*.34,.31+j*.34);
        arrow(-81,y,160,y,8,shade);
        cabinet(184,y,.44,.39,k>.9);
        if(!j){
          gearTruck(mix(-30,109,k),y,.34,t,3*(1-k),1);envelope(-60,y-34,.27,0,deny)
        }else if(k>.01)fly(k,151,91,y-12,.34);
        mark(205,y+23,k,!!j)
      }
      note('跟着入柜确认发短信',p,green,.56)
    },
    22(p){ladder([['试点记录','扫码可行'],['成本估算','核对条件'],['发起人','签发章程',true]],p,'明确试点权限')},
    30(p,t){
      const z=span(p,.02,.42);
      person(-134,101,1.14,2,.5+sin(3*t)*.35);
      cabinet(124,37,1.05,z,false);
      book(-55,-18+2*sin(t),.78,-.15,orange,true);
      pop(89,-109,span(p,.39,.62),()=>box(0,0,266,60,'开门 ≠ 已入柜',warm,red,32));
      rod(-212,120,208,120,13,shade)
    },
    31(p){
      const a=span(p,.1,.34),b=span(p,.3,.5),c=span(p,.55,.74);
      cabinet(-126,-44,.92,1-a*.9,a>.8);
      if(a<.81)book(-202+78*a,-46,.48,-.13,orange);
      for(const [i,u]of [b,c].entries()){
        const y=-89+86*i;
        box(22,y,115,48,i?'重扫':'确认',i?grey:pale);
        arrow(91,y,134,y,7,steel,u);
        if(i)pop(181,y,u,()=>box(0,0,80,46,'不发',grey,steel,26));
        else if(u>.05)envelope(181,y,.41*u)
      }
      note('同一次入柜  ·  只发 1 条',p,green,.56)
    },
    32(p){
      const x=[-143,0,143];
      box(0,-111,258,50,'同一入柜事件',pale,deep);
      x.forEach((a,i)=>{
        const k=span(p,.07+i*.14,.34+i*.14);
        arrow(0,-79,a,-21,7,steel,k);
        pop(a,15,k,()=>box(0,0,123,58,['设备','规则','联测'][i],mint,green))
      });
      note('记录一起通过的版本',p)
    },
    40(p){schedule(0,p)},41(p){schedule(1,p)},
    42(p){
      txt('工时',-177,-86,30,deep);txt('设备款',-174,9,30,deep);
      for(let j=0;j<6;j++){
        const x=-79+55*j,s=span(p,.05+.064*j,.22+.064*j);
        R(x-22,-108,43,48,11,pale);
        pop(x,-86,s,()=>coin(0,0,.56));
        C(x,9,7,shade)
      }
      arrow(-88,9,132,9,7,steel,span(p,.36,.64));
      pop(193,9,span(p,.48,.7),()=>coin(0,0,.88));
      note('逐日投入  ·  验收后付款',p,green)
    },
    50(p,t){
      const k=span(p,.04,.44);
      cabinet(-175,2,.71,.82,true);
      cog(-19,-17,.73,sin(32*t)*pulse(p,.28,.12),steel);
      arrow(-115,-19,-84,-19,7,steel,k);
      envelope(155,-14,.63,0,shade);
      mark(56,-17,k,false,27);
      box(0,-116,337,46,'确认消息中断',warm,red);
      note('谁接警？多久升级？',p,deny)
    },
    51(p){
      const k=span(p,.16,.54);
      box(0,-112,340,49,'触发条件  ·  自检失败',warm,red);
      cabinet(-146,-1,.65,.55,false);cabinet(146,-1,.65,.13,true);
      arrow(-74,-6,70,-6,9,steel,k);
      mark(-105,-40,span(p,.02,.3),false);mark(183,-40,k);
      note('切到备机  ·  再跑试单',p,green)
    },
    52(p){ladder([['约好时限','夜间到场'],['接上设备','模拟切换'],['核对业务','试单通过',true]],p,'按约验收，留下记录')},
    60(p){
      box(-160,-105,119,49,'柜机');box(160,-105,119,49,'后台');
      for(const [i,label]of ['西馆 7','回执丢失','重试 7'].entries()){
        const y=-43+76*i,k=span(p,.03+i*.238,.26+i*.238);
        arrow(i===1?171:-171,y,i===1?10:171,y,7,shade,k);
        pop(i===1?95:mix(-147,5,k),y,span(k,0,.47),()=>box(0,0,132,50,label,i===1?warm:mint,i===1?red:green,26));
        mark(i===1?-11:196,y,span(k,.6,.86),i!==1,17)
      }
    },
    61(p){
      for(const [i,s]of ['首次','重试','下次'].entries()){
        const y=-104+65*i,k=span(p,.02+i*.17,.26+i*.17);
        txt(s,-165,y,27,steel);
        pop(-30,y,k,()=>box(0,0,139,50,i===2?'西馆 8':'西馆 7',i===2?honey:pale,i===2?amber:deep));
        if(i===1)pop(144,-71,k,()=>box(0,0,142,60,'同一笔',mint,green,27));
        if(i===2)pop(144,y,k,()=>box(0,0,142,47,'新一笔',honey,amber,27))
      }
      note('按事件号识别重试',p,deep,.54)
    },
    62(p){
      const k=span(p,.08,.33),u=span(p,.36,.68);
      for(const j of [-1,1]){
        box(-163,-37+j*63,114,51,'西馆 7',pale,deep);
        arrow(-99,-37+j*63,-57,-37,7,steel,k)
      }
      pop(4,-38,k,()=>box(0,0,111,83,'登记 1',mint,green,26));
      arrow(68,-38,129,-38,7,steel,u);
      if(u>.001)fly(u,109,176,-38,.48);
      note('发送端再去重  ·  1 条',p,green)
    },
    63(p){ladder([['事件号','测试 07',true],['结果、时间','已留证',true],['真实姓名','不写入',false]],p,'只留验证需要的字段')},
    70(p){
      pin(-130,-26,.98,green);pin(130,-26,.98,orange);
      box(-130,17,135,48,'书在西馆',mint,green,25);box(130,17,135,48,'写成东馆',warm,red,25);
      const k=span(p,.08,.35);
      fly(k,-93,42,-48,.42);mark(42,-45,span(p,.38,.57),false,26);
      note('暂停这批  ·  查已发范围',p,deny)
    },
    71(p){
      const k=span(p,.26,.67);
      box(-135,-86,169,53,'发车馆 · 东',warm,red,27);box(-135,14,169,53,'取书馆 · 西',mint,green,27);
      arrow(-42,mix(-86,14,k),89,-35,9,k<.62?deny:green);
      envelope(153,-35,.62,-.06*sin(k*2*PI),k<.62?deny:blue);
      mark(201,-73,span(k,.5,1));
      note('提醒读取取书馆',p,green)
    },
    72(p,t){
      for(const [j,l]of [['东馆','西馆'],['西馆','东馆']].entries()){
        const y=-88+104*j,k=span(p,.04+j*.24,.29+j*.24);
        box(-165,y,99,51,l[0]);box(145,y,104,51,l[1],mint,green);
        arrow(-94,y,75,y,8,steel,k);
        gearTruck(mix(-69,42,k),y-26,.28,t,k<1?4:0,1);mark(206,y,k,true,16)
      }
      note('换方向  ·  切备机  ·  再测',p,green,.5)
    },
    80(p){
      for(const [i,[name,value,color]]of [['计划价值',30,steel],['挣值',24,blue],['实际成本',27,orange]].entries()){
        const y=-105+i*65,k=span(p,.03+i*.14,.31+i*.14);
        txt(name,-160,y-2,26,deep);
        chart(-92,y,203,k*value/30,color);
        txt(value+' 万',170,y-2,27,ink)
      }
      note('同一状态日  ·  两种偏差',p,deep,.58)
    },
    81(p){
      box(-156,-19,127,59,'待处理');
      for(const j of [0,1]){
        const k=span(p,.03+.27*j,.38+.27*j),y=j?36:-81;
        arrow(-81,-19,-26,y,8,steel,k);
        pop(103,y,k,()=>box(0,0,236,63,j?'新增代领 · 送审':'地点有误 · 报修',j?honey:mint,j?amber:green,26))
      }
      note('分别登记  ·  按权限决定',p,deep,.54)
    },
    82(p){ladder([['修正地点','批准发布',true],['新增代领','暂缓',false],['复测通过','签收移交',true]],p,'保留回退办法')},
    90(p){
      const k=span(p,.03,.74);
      for(const [i,title]of ['人工','自助'].entries()){
        const y=-88+108*i,u=span(k,.12*i,.79+.12*i);
        box(-158,y,113,54,title);
        for(let j=0;j<3;j++)person(-54+j*56+25*u,y+31,.48,1+i*3+j,.75*pulse(u,.68,.25),sin(u*16));
        wheelClock(163,y,.36,.35*u)
      }
      note('排队开始  →  首次受理',p,deep,.54)
    },
    91(p){
      for(const [i,[n,t]]of [[9,4],[1,10]].entries()){
        const y=i?3:-92,k=span(p,.01+i*.18,.28+i*.18);
        for(let j=0;j<n;j++){
          const a=span(k,.061*j,.34+.061*j);
          pop(-197+j*23,y,a,()=>{C(0,0,10,i?deny:blue)})
        }
        pop(128,y,k,()=>box(0,0,190,51,n+' 人 × '+t+' 分',i?warm:pale,i?red:deep))
      }
      note('46 ÷ 10 ＝ 4.6 分钟',p,green,.5)
    },
    92(p){
      const k=span(p,.18,.68);
      box(0,-112,384,48,'合并人均  4.6 分钟',mint,green,29);
      for(let j=0;j<10;j++){
        const x=-190+42*j,h=j===9?116:47;
        R(x-12,52-h,24,h,9,j===9?deny:water)
      }
      if(k>.001)pop(60,-43,k,()=>box(0,0,187,44,'仍有人等 10 分',warm,red,23));
      note('分时段复测  ·  查错发率',p,deep)
    },
    100(p,t){
      person(-154,83,1.06,2,.67+.3*sin(4*t),0);person(155,83,1.12,4,span(p,.3,.6),0);
      box(-151,-117,123,50,'示范');box(151,-117,123,50,'试单',mint,green);
      const k=span(p,.14,.64);
      book(mix(-73,76,k),12-sin(PI*k)*57,.51,-.18+.36*k,orange,true);
      note('闭馆后，谁来确认？',p)
    },
    101(p){
      const k=span(p,.1,.41),u=span(p,.42,.74);
      txt('闭馆',-75,-116,29,red);txt('下班',93,-116,29,deep);
      rod(-180,-52,182,-52,8,shade);
      if(k>.001)rod(-184,-52,-75,-52,12,deny);
      pin(-74,-51,.56,orange);pin(93,-51,.56,blue);
      pop(-120,19,k,()=>box(0,0,197,59,'延时开放',honey,amber));
      pop(120,19,u,()=>box(0,0,197,59,'自助取书',mint,green));
      note('先找出用不上服务的人',p,deep,.54)
    },
    102(p){ladder([['资金','超过就排除'],['人手','核对班次'],['夜间客流','重估收益',true]],p,'让条件变化，再算一次')},
    103(p){
      const k=span(p,.03,.34),u=span(p,.42,.7);
      cabinet(-158,-29,.84,1-k,true);
      fly(u,-52,43,-31,.46);
      person(158,57,1.05,1,u);
      mark(-114,-100,k);mark(39,-100,u);
      note('新馆重测  ·  读者少等了吗',p,green,.56)
    }
  };
  return function(s,p,t,unit,index){
    const key=unit?.code?.split('.tour.')[1];
    if(!key)return false;
    const id=+key;
    if(t<unit.at&&index===0){
      group(0,0,1,0,1,1,'tour-intro');
      const k=span(t,0,unit.at);
      opening(id,t,k);
      end();return true
    }
    group(0,0,1,0,1,1,'tour-'+id+'-'+index);
    if(id!==1||index!==0)frameSheet();
    scenes[id*10+index](p,t);
    end();return true
  }
});
