/* 小约登上周末流动书车。特写画同一组业务记录，回到全景时以正课的实物串起三个动作。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.FieldArt=make
})(typeof window==='undefined'?globalThis:window,function(api){
  'use strict';
  const {R,C,group,end,rod,arrow,txt,tick,frameSheet,gearTruck,book,coin,person,pin,badge,mix,span,spring,
    ink,deep,steel,blue,white,orange,pale}=api;
  const sea='#077866',leaf='#B7E8D0',lake='#E5F7F0',red='#B8482A',peach='#FFE6D4',
    slate='#B2C8D9',sky='#DDEFFB',navy='#20395A';
  const {sin,PI,max,min}=Math;
  function box(x,y,w,h,text,bg=sky,fg=deep,size=29){
    R(x-w/2,y-h/2,w,h,min(15,h*.35),bg);txt(text,x,y-2,size,fg,true,w-16)
  }
  function pop(x,y,p,fn){
    if(p<.005)return;
    const k=.83+.17*spring(p);
    group(x,y+12*(1-p),k,0,k,p);fn();end()
  }
  function note(s,p,bg=deep,y=108){
    pop(0,y,span(p,.5,.73),()=>box(0,0,432,53,s,bg,white,30))
  }
  function row(x,y,w,p,bg=blue){
    R(x,y,w,26,13,pale);if(p>.01)R(x,y,max(1,p*w),26,13,bg)
  }
  function fly(x1,y1,x2,y2,k,t){
    const y=mix(y1,y2,k)-15*sin(k*PI);
    gearTruck(mix(x1,x2,k),y,.39,t,4*k*(1-k)*4)
  }
  function compare(text,p,out,bg=deep){
    text.forEach(([left,right,good],i)=>{
      const k=span(p,i*.14,i*.14+.28),y=-109+i*67;
      box(-136,y,173,51,left,pale,deep,28);
      arrow(-34,y,10,y,7,steel,k);
      pop(118,y,k,()=>box(0,0,210,52,right,good===false?peach:good?leaf:sky,good===false?red:good?sea:navy,29))
    });
    note(out,p,bg)
  }
  function occupancy(percent,mark,p,label){
    const a=span(p,.04,.57),x=-194,w=388,y=2;
    txt(label,0,-114,30,navy);
    row(x,y,w,percent/100*a,percent<mark?orange:sea);
    const z=x+mark*w/100;
    rod(z,-32,z,56,6,deep);
    txt('目标 '+mark+'%',min(139,z),-58,26,deep);
    txt(percent+'%',-137,-44,35,percent<mark?red:sea)
  }
  const scenes={
    1(i,p,t){
      if(i===0){
        const f=span(p,.04,.62);
        rod(-213,40,211,40,25,slate);
        for(const x of [-188,164]){pin(x,23,.85,x<0?blue:orange);txt(x<0?'河湾':'石桥',x,-90,27,deep)}
        fly(-135,4,125,4,f,t);note('交付证据 · 到站记录',p);
      }else if(i===1){
        occupancy(83,80,p,'166 单 ÷ 200 单');note('按期取走 83%',p,sea)
      }else compare([['上月','60%'],['试点','83%',true],['下月','继续复测'] ],p,'把交付和效果分别报告')
    },
    2(i,p,t){
      if(i===0){
        const k=span(p,.14,.69);
        rod(-174,0,173,0,16,sky);
        for(const [j,x]of [-175,0,175].entries()){
          pin(x,-2,.8,j?blue:sea);txt(['城区','河湾','石桥'][j],x,-110,28,navy);
          txt(j?'缺网点':'有夜间点',x,47,25,j?red:sea)
        }
        fly(-165,82,151,82,k,t)
      }else if(i===1)compare([['使命','为何服务'],['愿景','期望的未来'],['目标','何时做到']],p,'让投入服务于方向');
      else{
        for(const j of [0,1]){
          txt(j?'石桥':'河湾',-164,-44+83*j,29,deep);
          for(let n=0;n<4;n++){
            const k=span(p,n*.135,.18+n*.135);
            const x=-54+78*n,y=-46+j*83;
            if(!j)txt('周'+(n+1),x,-113,25,steel);
            R(x-30,y-30,60,60,16,sky);pop(x,y,k,()=>{C(0,0,23,sea);tick(0,0,30,white,k)})
          }
        }
        note('各连续四个周末',p)
      }
    },
    3(i,p){
      const d=[17,18,18,19,20],f=i?span(p,.17,.61):0;
      d.forEach((v,j)=>{
        let x=-176+j*88;
        const dest=[-141,-47,-47,47,141][j];
        x=mix(x,dest,f);
        const y=-36-(j===2?62*sin(PI*f):0);
        pop(x,y,j===2?1-f:span(p,j*.045,.22+j*.045),()=>{
          const repeat=v===18;
          R(-37,-65,74,129,14,repeat?peach:sky);R(-37,-65,74,25,10,repeat?orange:blue);
          txt(v,0,1,34,repeat?red:deep);R(-17,36,34,6,3,white)
        })
      });
      if(i<2)note(i?'同一事件重传 · 合并一次':'五条上传记录',p);
      else note('保留五条日志 · 计四单',p,sea)
    },
    4(i,p){
      if(i===1){
        box(0,-112,189,53,'共用编号',deep,white);
        for(let j=0;j<3;j++){
          const x=(j-1)*149,k=span(p,.09*j,.32+j*.09);
          arrow(0,-80,x,2,8,blue,k);
          pop(x,30,k,()=>box(0,0,133,52,['主馆','分馆','书车'][j],sky,blue))
        }
        note('一处改变 · 三端受影响',p)
      }else compare([['显示需求','业务代表'],['共享规则','架构委员会',true],['跨馆经费','投资委员会']],p,'按本项目制度审议')
    },
    5(i,p){
      const k=span(p,.06,.55);
      txt('下月 · 同一批居民',0,-121,29,navy);
      for(const [j,n] of [125,145].entries()){
        const y=-56+j*71;
        txt(j?'有车':'无车',-175,y,27,deep);
        row(-120,y-13,244,n/150*k,j?sea:blue);
        txt(n,173,y,30,navy)
      }
      note(i===1?'都有延长服务':'145 − 125 = 20 单',p,sea)
    },
    6(i,p,t){
      if(i===0){
        const k=span(p,.08,.5);
        rod(-178,-8,178,-8,9,slate);
        [-166,0,166].forEach((x,j)=>{
          txt(['今天','年末 1','年末 2'][j],x,-119,27,steel);
          box(x,-65,137,51,['−10','+5.5','+6.05'][j],j?lake:peach,j?sea:red,31);
          C(x,-8,12,j?sea:red);
          pop(x,45,k,()=>coin(0,0,.57,t*.85))
        });
        note('金额单位 · 万元',p)
      }else if(i===1){
        compare([['第一年','5.5 ÷ 1.1'],['第二年','6.05 ÷ 1.1²'],['两笔现值','各 5 万',true]],p,'期数决定折现次数')
      }else{
        txt('两笔现值',0,-119,29,deep);
        [-105,105].forEach((x,j)=>{
          const k=span(p,.04+.14*j,.38+.14*j);
          pop(x,-61,k,()=>box(0,0,148,49,'5 万',leaf,sea));
          arrow(x,-28,0,19,7,sea,k)
        });
        box(0,44,233,46,'合计 10 万',blue,white);
        note('10 − 10 = 0 万元',p)
      }
    },
    7(i,p){
      if(i===1)compare([['投资评估','支持决策'],['批准章程','正式授权',true],['资源调动','权限之内']],p,'谁批准 · 权限到哪里');
      else compare([['待证条件','站点供电'],['联系站长','跟踪人'],['确认日期','写进日志']],p,'假设仍需核实')
    },
    8(i,p){
      if(i===1){
        const names=['未知','抵制','中立','支持','领导'];
        for(let j=0;j<5;j++){
          const x=(j-2)*89;
          box(x,0,81,54,names[j],j===2?peach:j===4?leaf:pale,j===2?red:j===4?sea:deep,26);
          if(j===2||j===4){
            txt(j===2?'当前':'期望',x,-104,26,steel);
            C(x,-57,14,j===2?orange:sea)
          }
        }
        arrow(21,-57,157,-57,7,blue,span(p,.12,.6));
        note('按行动找参与缺口',p)
      }else compare([['阅读','已知晓'],['明确赞成','支持'],['主动组织','领导',true]],p,'看行为再更新')
    },
    9(i,p){
      if(i===0){
        compare([['河湾','含联合培训',false],['石桥','含联合培训',false],['项目管理','缺项',false]],p,'两处重复 · 一项遗漏')
      }else if(i===1){
        const k=span(p,.09,.5);
        box(0,-114,220,47,'项目工作',navy,white,29);
        ['应用','安装','培训','管理'].forEach((s,j)=>{
          const x=(j-1.5)*111;
          arrow(0,-81,x,-7,6,blue,k);
          pop(x,26,k,()=>box(0,0,99,53,s,j===2?leaf:sky,j===2?sea:navy,28))
        });
        note('联合培训只算一次',p)
      }
    },
    10(i,p,t){
      const k=span(p,.09,.58);
      ['阅读器','网关','中心'].forEach((s,j)=>{
        const x=(j-1)*157;
        txt(s,x,-113,29,deep);
        R(x-60,-65,120,93,17,j===1?peach:sky);
        txt(['32 条',i===2?'已发':'待发',i===2?'32 条':'0 条'][j],x,-18,30,j===1?red:deep);
        if(j<2)arrow(x+60,-16,x+97,-16,6,j===1?orange:blue,j?k:1)
      });
      if(i===0)book(mix(-175,-36,k),58,.4,.12*sin(t*3),orange);
      else if(i===1)badge(83,-56,k,false,.7);
      else badge(164,40,k,true,.69);
      note(['感知 · 本地已读','传输 · 队列未发','应用 · 还要看名单'][i],p,i===1?red:deep,116)
    },
    11(i,p){
      txt('最多可借 3 册',0,-128,28,navy);
      for(let n=2;n<=4;n++){
        const x=(n-3)*149,f=span(p,.12*(n-2),.26+.12*(n-2)),ok=n<=3;
        pop(x,-21,f,()=>{
          for(let j=0;j<n;j++)book(18*(j-(n-1)/2),0,.44,.05*j,j%2?blue:orange);
          txt(n+' 册',0,-51,26,steel);
          box(0,61,112,45,ok?'通过':'拒绝',ok?leaf:peach,ok?sea:red,27)
        })
      }
      note(i===1?'二、三、四紧邻上边界':'第三册也应通过',p)
    },
    12(i,p){
      if(i===0)compare([['全市','范围过大',false],['当班','必要凭证',true],['领用','按授权']],p,'纸上记录也须保护');
      else if(i===2)compare([['发放','清点登记'],['收回','核对副本'],['处置','按制度',true]],p,'全程可查');
    },
    13(i,p){
      const c=i===2?3:6,k=span(p,.1,.55),days=3+max(4,c);
      txt('确认 2 天 · 试车 1 天',0,-117,28,steel);
      const left=-126,unit=32;
      for(const [j,n]of [4,c].entries()){
        const y=-57+78*j;
        txt(j?'联调':'配置',-181,y,27,deep);
        box(left+unit,y,unit*2-2,45,'2',sky,blue,26);
        R(left+unit*2,y-23,max(.1,n*unit*k),46,10,n===days-3?blue:leaf);
        if(k>.63)txt(n,left+unit*(2+n/2),y-2,29,n===days-3?white:sea);
        const m=left+unit*(days-1);
        if(n<days-3)rod(left+unit*(2+n),y,m,y,4,slate);
        box(m+unit/2,y,unit-2,45,'1',peach,red,25)
      }
      note(i===0?'两项同时开始':i===1?'2 + 6 + 1 = 9 天':'2 + 4 + 1 = 7 天',p)
    },
    14(i,p){
      ['执行 R','负责 A','咨询 C','告知 I'].forEach((s,j)=>{
        const x=(j%2-.5)*217,y=j<2?-77:53;
        pop(x,y,span(p,j*.11,j*.11+.24),()=>{
          R(-99,-55,198,111,16,j===1?leaf:pale);
          txt(s,0,-25,27,j===1?sea:steel);
          txt(['两名技师','站长','安全主管','司机'][j],0,19,31,j===1?sea:navy)
        })
      })
    },
    15(i,p){
      if(i===0){
        txt('同一规格 · 金额单位为元',0,-120,28,navy);
        for(const [j,title]of ['方案','固定投入','每只'].entries())txt(title,(j-1)*144,-60,26,steel);
        for(const [j,values]of [['自制','1200','30'],['外购','0','50']].entries()){
          values.forEach((s,q)=>pop((q-1)*144,-3+61*j,span(p,.17*j+.09*q,.22+.17*j+.09*q),()=>{
            box(0,0,132,47,s,j?sky:leaf,j?blue:sea,29)
          }))
        }
        note('自制 · 每只少花 20 元',p,deep,117)
      }else if(i===1){
        const ax=-181,base=62,w=334,h=167,k=span(p,.025,.64);
        rod(ax,base,ax,base-h-24,5,slate);rod(ax,base,ax+w+34,base,5,slate);
        const x=n=>ax+w*n/80,y=v=>base-h*v/4000;
        rod(ax,y(1200),x(k*80),y(1200+2400*k),7,sea);rod(ax,base,x(k*80),y(4000*k),7,blue);
        box(-117,-106,97,44,'自制',leaf,sea,26);box(-5,-106,97,44,'外购',sky,blue,26);
        const f=span(p,.4,.68);
        if(f>.06){rod(x(60),y(3000),x(60),base,4,orange);C(x(60),y(3000),12*f,red)}
        note('60 只时 · 都是 3000 元',p)
      }else compare([['自制','3600 元'],['外购','4000 元'],['自制省','400 元',true]],p,'80 只 · 可省 400 元',sea)
    },
    16(i,p){
      if(i===0)compare([['停电概率','25%'],['停电损失','4000 元'],['期望成本','1000 元']],p,'不带备用电源');
      else if(i===1)compare([['固定费用','500 元'],['剩余期望','200 元'],['总计','700 元',true]],p,'500 + 0.25 × 800',sea);
      else{
        txt('按停电概率比较期望成本',0,-115,28,navy);
        for(const [j,title]of ['概率','不带','带'].entries())txt(title,(j-1)*145,-56,26,steel);
        for(const [j,values]of [['25%','1000','700'],['10%','400','580']].entries()){
          const y=4+61*j;
          values.forEach((s,q)=>pop((q-1)*145,y,span(p,.24*j,.36+.24*j),()=>{
            const win=q===2-j;
            box(0,0,131,47,s,win?leaf:pale,win?sea:deep)
          }))
        }
        txt('金额单位 · 元',0,116,24,steel)
      }
    },
    17(i,p){
      if(i===0){
        compare([['通知','50 份送达'],['走向西门','12 人',false],['错误比例','24%',false]],p,'到达不等于理解')
      }else{
        for(const z of [-1,1]){
          pin(z*156,-16,.82,z>0?sea:orange);
          txt(z>0?'东门':'西门',z*156,-121,29,deep);
          arrow(0,44,z*113,0,9,z>0?sea:slate,span(p,.14,.52))
        }
        person(mix(-44,160,span(p,.34,.7)),58,.6,2,0,.4*sin(p*PI*9));
        note('周六 9 点 · 东门取书',p)
      }
    },
    18(i,p){
      if(i===0){
        for(const [j,v] of [12,9,10].entries()){
          const x=(j-1)*151,h=v*12*span(p,.12*j,.36+.12*j);
          R(x-40,35-h,80,max(.01,h),12,[blue,sea,orange][j]);
          if(h>=41)txt(v,x,11-h,30,j===2?ink:white);
          txt(['计划价值','挣值','实际成本'][j],x,67,25,navy)
        }
        txt('同一状态日 · 万元',0,118,24,steel)
      }
      if(i===1)compare([['挣值 EV','9 万'],['进度偏差','9 − 12 = −3',false],['成本偏差','9 − 10 = −1',false]],p,'均为负值 · 单位万元');
      if(i===2)compare([['进度指数','9 ÷ 12 = 0.75'],['成本指数','9 ÷ 10 = 0.90'],['对比 1','均低于 1',false]],p,'查路径 · 查成本原因')
    },
    19(i,p,t){
      txt('C7 · 现场版本',0,-120,29,navy);
      const f=span(p,.16,.59);
      for(const j of [0,1]){
        const y=-57+j*76;
        txt(j?'乙车':'甲车',-179,y,25,steel);
        gearTruck(-85,y,.33,t,0);
        arrow(-12,y,44,y,8,j?orange:blue,f);
        box(142,y,157,48,j&&f>.61?'1.3 回退':f<.4?'1.3':'1.4',j?peach:leaf,j?red:sea,27)
      }
      note('逐车核对，再决定关闭',p)
    },
    20(i,p){
      if(i===1)compare([['技术检查','40 项通过',true],['成果状态','已核实'],['业务验收','待确认']],p,'把证据交给授权代表');
      else compare([['符合','记录接受',true],['未接受','说明原因',false],['处理后','重新提交']],p,'留存实际决定')
    },
    21(i,p,t){
      if(i===1){
        const f=span(p,.09,.59);
        ['主机','备用'].forEach((s,j)=>{
          const x=(j-.5)*269;
          R(x-72,-88,144,114,17,navy);
          R(x-60,-75,120,84,11,j?leaf:peach);
          badge(x,-34,j?f:1,!!j,.8);txt(s,x,51,27,deep);
        });
        arrow(-46,-33,46,-33,11,sea,f);note('切换后，实际再办一笔',p)
      }else compare([['上周','相同故障'],['本周','临时恢复'],['后续','调查共因']],p,'验证修复，再受控发布')
    },
    22(i,p){
      if(i===0)compare([['河湾','144 ÷ 160'],['石桥','22 ÷ 40'],['合并','166 ÷ 200']],p,'两站的分母不同');
      else if(i===1){
        for(const [j,v]of [83,55].entries()){
          const y=-57+j*76,x=-111,w=302,goal=j?70:80;
          txt(j?'石桥':'总体',-173,y,28,deep);row(x,y-14,w,span(p,.12*j,.48+.12*j)*v/100,j?orange:sea);
          rod(x+w*goal/100,y-23,x+w*goal/100,y+20,6,navy);
          if(span(p,.12*j,.48+.12*j)>.55)txt(v+'%',x+53,y-1,25,j?deep:white)
        }
        txt('总体线 80% · 分站线 70%',0,-122,28,navy);
        note('达到总目标，扩线还要等',p,red)
      }else{
        txt('石桥 · 每格一单',0,-123,28,navy);
        for(let n=0;n<40;n++){
          const x=(n%10-4.5)*42,y=-67+Math.floor(n/10)*37;
          const k=n<22?span(p,n*.01,.17+n*.01):n<28?span(p,.4,.61):0;
          C(x,y,14,pale);
          if(k)C(x,y,14*k,n<22?blue:orange)
        }
        note('目标 28 单 · 还差 6 单',p)
      }
    },
    23(i,p,t){
      if(i===1){
        person(-144,48,.97,1,.9);person(135,48,.97,2,.7);
        const k=span(p,.1,.7);
        arrow(-58,-52,60,-52,10,sea,k);
        book(mix(-103,92,k),19,.45,.11*sin(t*2),orange);
        note('示范 → 实做 → 反馈',p)
      }else compare([['会背','复述原例'],['会用','辨认新例',true],['能传授','解释依据',true]],p,'换一组凭证再验证')
    },
    24(i,p){
      if(i===0)compare([['甲 · 改造','4 周 8 分'],['乙 · 扩线','尚未达标',false],['丙 · 目录','3 周 6 分']],p,'先核查启动条件');
      else{
        txt(i===1?'本轮仅甲丙入选':'复测通过 · 乙可参选',0,-118,29,navy);
        ['甲乙','甲丙','乙丙'].forEach((s,j)=>{
          const y=-58+59*j,k=span(p,.09*j,.32+.09*j),ok=i===2||j===1;
          txt(s,-168,y,28,deep);
          if(ok){
            row(-111,y-13,204,k*(15-j)/15,j===2-i?sea:blue);
            txt((15-j)+' 分',162,y,28,navy)
          }else box(36,y,265,46,'乙暂不符合',peach,red,25)
        });
        note(i===1?'甲丙 · 14 分':'甲乙 · 15 分',p,sea,119)
      }
    }
  };
  // 15 处直接演出原有实物动作，其余 57 处使用上面的情境图。
  const useProp=new Set([40,50,70,80,92,110,121,140,142,171,190,192,200,210,230]);
  return function(step,p,t,unit,i){
    const scene=+unit?.code?.slice(4);
    if(!unit?.code?.startsWith('bus.')||!Object.hasOwn(scenes,scene))return false;
    if(t<unit.at&&i===0){
      group(0,0,1,0,1,1,'field-truck');
      rod(-204,110,228,110,18,slate);
      gearTruck(-62+104*span(t,0,unit.at),14,1.06,t,3);
      pin(189,94,.83,orange);end();return true
    }
    if(useProp.has(10*scene+i))return false;
    group(0,0,1,0,1,1,'field-'+scene+'-'+i);frameSheet();
    scenes[scene](i,p,t);end();return true
  }
});
