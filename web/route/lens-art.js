'use strict';
/* 概念辨析镜头。局部坐标原点为小约右手边。画布预览、网页和成片共用运动函数。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.ConceptArt=make
})(typeof window==='undefined'?globalThis:window,function({
  R,C,E,poly,group,end,rod,arrow,txt,tick,star,miniNote,formula,matrix,frameSheet,
  book,parcel,person,gearTruck,sheet,coin,stack,terminal,wheelClock,cog,pin,loupe,badge,shadow,
  clamp,pulse,spring,mix,span,ease,ink,deep,steel,water,blue,white,butter,orange,coral,green,leaf,mint,teal,violet,pale
}){
  const {sin,cos,PI}=Math,colors=[blue,teal,violet,orange],sky='#DBF1FB',peach='#FFE6BD',navy='#123A64';
  function note(text,y=122,k=1,bg=deep,x=0,w=454){
    if(k<.005)return;
    group(x,y+12*(1-k),.96+.04*k,0,.96+.04*k,k);
    miniNote(0,0,text,31,white,bg,w);end()
  }
  function tab(x,y,w,h,label,bg=blue,fg=white,size=31){
    R(x-w/2,y-h/2,w,h,Math.min(h*.45,19),bg);
    txt(label,x,y-1,size,fg,true,w-15)
  }
  function pop(x,y,k,draw){
    if(k<.01)return;
    const a=.78+.22*spring(k);
    group(x,y+18*(1-k),a,0,a,k);draw();end()
  }
  function cells(values,p,footer){
    const n=values.length,step=Math.min(149,488/n),x0=-step*(n-1)/2;
    for(const [i,text]of values.entries()){
      const f=span(p,i*.117,.39+i*.117),x=x0+i*step;
      if(i)arrow(x-step*.67,-21,x-step*.34,-21,7,deep,span(f,.04,.55));
      pop(x,-21,f,()=>{
        R(-step*.34,-78,step*.68,150,22,white);
        const type=i%5;
        if(type===0)book(0,-19,.46,-.06,blue,true);
        if(type===1)cog(0,-20,.47,f*1.45,teal);
        if(type===2)sheet(0,-21,.29,-.08,violet,f,'test');
        if(type===3)person(0,14,.51,i,.5);
        if(type===4)parcel(0,-20,.39,-.07,f);
        txt(text,0,39,29,deep,true,step*.68-5)
      });
    }
    note(footer,113,span(p,.52,.84))
  }
  // 三馆每晚实际排队。前后计时使用相同的开始和结束事件。
  function waitTime(p,t){
    const d=span(p,.21,.79),m=Math.round(20-15*d);
    for(let i=0;i<4;i++){
      const a=1-span(d,.27*i,.27*i+.25);
      if(a<=0)continue;
      group(-156+i*58+d*83,68,1,0,1,a);person(0,0,.94,i,.24,sin(t*5+i)*.4);end()
    }
    R(57,-37,161,111,12,water);R(48,-53,179,26,13,blue);
    terminal(136,-98,.39,d,0);book(64-d*77,-22-48*sin(PI*d),.46,-.2,orange,true);
    tab(-73,-107,203,69,m+' 分钟',m===5?teal:deep);
    note('排队起点 → 窗口受理',123,1)
  }
  function library(p,t,type){
    const pair=type!==147;
    const left=pair?'甲馆':'预约',right=pair?'乙馆':'配送';
    for(const s of [-1,1]){
      const x=s*170;
      R(x-60,-53,120,129,10,white);R(x-69,-67,138,29,11,blue);
      for(const j of [-1,1])R(x+j*27-16,-16,32,52,4,sky);
      tab(x,-108,118,48,s<0?left:right,teal);
    }
    const q=span(p,.14,.84);
    arrow(-103,47,102,47,8,deep,q);
    if(type===147||type===452)gearTruck(mix(-100,101,q),-2,.55,t,q<1?5:0,2);
    else{
      const h=sin(PI*q),x=mix(-160,159,q),y=2-71*h;
      sheet(x,y,.5+.15*h,-.13+.24*q,orange,.96,'list');
      badge(191,-38,span(q,.77,1),true,.71)
    }
    note(type===147?'配合发车，当日可取':type===452?'跟踪当日可取率':'登记一次，共用记录',127,span(p,.39,.72))
  }
  function twoSums(p,id){
    const diff=id===145,a=span(p,.08,.61),b=span(p,.41,.8);
    stack(-144,63,6,a);stack(144,63,5,a);
    for(const [x,s]of [[-144,'效益 60'],[144,'投入 50']])tab(x,-105,178,53,s,white,deep);
    C(0,19,35,blue);txt(diff?'−':'÷',0,16,41,white);
    if(diff&&b>0)coin(144-144*b,-37-42*sin(PI*b),.85*b,b);
    note(diff?'净收益 10 ÷ 50 = 20%':'60 ÷ 50 = 1.2',121,b)
  }
  function entropy(p,avg){
    const a=span(p,.06,.32),collapse=avg?span(p,.49,.73):0;
    for(let j=0;j<4;j++){
      const x=(j-1.5)*120,value=j===1;
      const v=collapse>.5?(value?'1':'0'):'1/4';
      R(x-51,-82,102,159,17,white);
      R(x-44,-76,88,145,13,value&&a>.4?blue:sky);
      C(x,-41,20,value?butter:white);txt(j+1,x,-42,26,ink);
      R(x+25,3,9,24,4,value?white:water);
      tab(x,40,81,42,v,white,deep,26)
    }
    if(avg)note(collapse>.5?'必然结果　熵 = 0':'等概率　熵 = 2 比特',133,1);
    else note('−log₂(1/4) = 2 比特',133,span(p,.41,.72))
  }
  // 同一笔期末现金流，对齐基准日后方可相减。
  function cash(id,p){
    const q=span(p,.17,.76),v=id===337||id===341||id===339;
    const r=id===343?'.21':'.10';
    const delta=span(p,.4,.79);
    if(id===336){
      bars(p,[['单利',120],['复利',121]],125,'本金 100 万 · 两年 · 10%','万');return
    }
    for(const [x,s]of [[-156,'今天'],[156,'一年末']])tab(x,-113,141,47,s);
    rod(-195,42,197,42,9,deep);
    for(const x of [-156,156])C(x,42,13,deep);
    if(v||id===343){
      arrow(93,5,-88,5,9,teal,q);
      const value=id===343?100:110;
      tab(156-312*q,-37-26*sin(PI*q),145,49,(q>.99?value:'121')+' 万',q>.99?teal:deep);
      if(id===341)note('110 − 100 = 10 万',113,delta);
      else if(id===339)note('折现后　年末收回',113,delta);
      else if(id===343)note('121 ÷ 1'+r+' = 100',113,delta);
      else note('121 ÷ 1.10 = 110',113,delta)
    }else{
      tab(-156,-24,159,54,'−100 万',deep);
      pop(156,-24,q,()=>tab(0,0,159,54,'+121 万',teal));
      note(id===338?'累计转正　+21 万':'只有两次现金流',112,span(p,.36,.81))
    }
  }
  function bars(p,rows,cap,foot,unit='',em=-1){
    const space=rows.length>3?60:74,y0=-31-(rows.length-1)*space/2;
    frameSheet();
    rows.forEach(([lab,val],i)=>{
      const y=y0+space*i,a=span(p,i*.104,.46+i*.1),length=193*val/cap;
      txt(lab,-169,y,31,ink,true,128);
      R(-95,y-17,196,36,17,pale);R(-95,y-17,length*a,36,17,em<0||i===em?colors[i%4]:'#98B7D3');
      if(a>.23)txt(String(val)+unit,167,y,30,deep,true,117)
    });
    note(foot,106,span(p,.4,.75),deep,0,421)
  }
  function compareDay(p,id){
    const q=span(p,.14,.61),v=id===205||id===206;
    if(!v){
      const times=id===310?['周一','周三','周五']:['18:55','19:00','19:12'];
      const mid=id===310?0:-74;
      frameSheet();
      tab(0,-123,350,53,id===310?'请求 → 开工 → 交付':'数据点 → 中断 → 恢复');
      rod(-180,-18,180,-18,8,deep);
      for(const [i,s]of times.entries()){
        const x=[-180,mid,180][i];
        C(x,-18,15,white);C(x,-18,9,i===1?coral:blue);txt(s,x,-64,30,deep)
      }
      if(id===310){
        arrow(-175,17,175,17,9,blue,q);arrow(0,54,175,54,9,teal,span(p,.44,.79));
        note('前置 4 天　周期 2 天',117,span(p,.52,.81));return
      }
      arrow(mid,33,(id===120?-1:1)*180,33,12,id===120?coral:teal,q);
      note(id===120?'回看 5 分钟 ＞ 3 分钟':'用时 12 分钟 ≤ 15 分钟',105,span(p,.4,.71));return
    }
    frameSheet();
    for(let j=0;j<8;j++)tab(-189+54*j,-88,50,53,j+1,j<3?blue:j<(id===205?6:5)?teal:pale,j<(id===205?6:5)?white:deep);
    const x2=-54+54*(id===205?3:2);
    arrow(-54,-29,x2,-29,8,orange,q);tab(0,28,330,55,id===205?'最晚完成　第 6 天末':'后项开始　第 6 天初',sky,deep);
    note(id===205?'总时差　6 − 3 = 3 天':'自由时差　第 4、5 天',108,span(p,.43,.77))
  }
  // 依赖图用同一水平时间轴。前后活动长度保持不变，移动后项直到满足端点约束。
  function dependency(id,p){
    const fs=id===194,ss=id===195,ff=id===196;
    const firstX=fs||ff?-72:78;
    const from=firstX+(fs||ff?69:-69),target=from-(fs||ss?-57:57);
    const q=span(p,.17,.68),x=target-72*(1-q);
    frameSheet();
    arrow(-208,-127,209,-127,6,steel);
    R(-50,-145,100,33,12,white);txt('时间',0,-130,25,deep);
    tab(firstX,-72,142,64,'前项',blue);
    const tip=x+(fs||ss?-57:57);
    for(let j=0;j<6;j++)R(from-3,-40+j*10,6,6,3,steel);
    tab(x,44,118,56,'后项',q>.99?teal:orange);
    arrow(from,-37,tip,16,7,deep,span(p,.09,.42));
    C(from,-44,8,butter);C(tip,17,8,butter);
    note(({194:'前完 → 后始',195:'前始 → 后始',196:'前完 → 后完',197:'前始 → 后完'})[id],115,1)
  }
  function resources(p,id){
    const q=span(p,.15,.76);
    if(id===445){
      for(let i=0;i<3;i++){
        const f=span(q,i*.2,.5+i*.2);
        if(f>.02)pop((i-1)*151,-25,f,()=>{
          for(let j=0;j<3;j++)book(j*19-18,j*8-56,.68,-.09,colors[j],true);
          tab(0,61,138,54,'75 册',white,deep)
        })
      }
      note('75 × 3 = 225 册',128,span(p,.34,.64));return
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*92;
      const f=j===4?span(p,.46,.77):1;
      pop(x,24,f,()=>{person(0,38,1.05,j,.32);tab(0,78,85,44,j===4?'180':'225',white,ink,27)})
    }
    note(p<.52?'4 人　900 册':'5 人　1080 册',-141,1);
  }
  function pathTime(id,p){
    const q=span(p,.23,.72);
    frameSheet();
    if(id!==209)tab(-93,-81,198,51,'甲',blue);
    let b=-151+158*q,a=164;
    if(id===209){b=-82;a=279-93*q}
    if(id===210){b=8-122*q;a=181}
    if(id===209)tab(57.5,-81,279,51,'原计划',blue);
    if(id===208){R(187,-121,6,191,3,teal);txt('限期',137,-101,26,deep,true,70)}
    tab(b+a/2,12,a,54,id===209?'赶工':'乙',teal);
    note(({207:'资源错峰，完工可能推迟',208:'在可用时差内错开',209:'6 天 → 4 天，多花 1200 元',210:'搭接后可能返工'})[id],105,1,deep,0,424)
  }
  function control(p,id){
    const q=span(p,.2,.78);
    if(id===329){
      frameSheet();
      const dx=31,mu=-154+7*dx;

      const pts=[[mu-132,13]];
      for(let i=0;i<=80;i++){
        let z=i/10-4;pts.push([mu+dx*z,13-123*Math.exp(-z*z/2)])
      }
      pts.push([mu+132,13]);poly(pts.flat(),sky);
      for(const [x,s]of [[mu-5*dx,'2'],[mu,'7'],[mu+3*dx,'10']]){
        R(x-3,-130,6,165,3,x===mu?steel:teal);tab(x,40,60,47,s,x===mu?deep:teal)
      }
      arrow(mu+5,-69,mu+3*dx-5,-69,8,orange,q);
      note('距上限 3　Cpk = 3 ÷ 3 = 1',110,span(p,.32,.64));return
    }
    frameSheet();
    const values=id===325?[4,5,4,6,3,4,5,6,12,10]:[5,6,5,7,4,5,6,7,6,7];
    const y=t=>55-13*t;
    for(const level of id===330?[2,10]:[2,5.5,9]){
      const yy=y(level);
      rod(-202,yy,133,yy,level===5.5?4:6,level===5.5?water:orange);
      txt(id===330?level===2?'下限 2':'上限 10':level===2?'LCL':level===9?'UCL':'CL',180,yy,25,deep,true,81)
    }
    for(let j=0;j<values.length;j++){
      const x=-193+35*j,a=span(p,.055*j,.19+.055*j),v=values[j];
      if(!a)continue;
      if(j)rod(x-35,y(values[j-1]),x-35+35*a,mix(y(values[j-1]),y(v),a),5,deep);
      C(x,y(v),10*a,v>9?coral:teal)
    }
    note(id===330?'按客户要求判断合格':id===331?'按过程数据判断异常':'越过控制限，调查原因',109,span(p,.4,.71))
  }
  function riskMatrix(p){
    const q=span(p,.21,.65);
    frameSheet();
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const score=(3-i)*(j+1);
      R(-153+j*94,-115+i*62,90,58,9,score>=6?'#FFBA90':score>=3?'#FDE383':'#B7E6C2')
    }
    txt('高',-193,-85,27,deep);
    txt('低',-193,38,27,deep);
    txt('概率',-192,-24,23,deep);
    txt('影响增大 →',-19,105,30,deep);
    pin(-109+q*188,38-q*116,1.03,blue);
    pop(173,23,q,()=>tab(0,0,108,48,'优先',deep))
  }
  function bubbles(id,p,t){
    const q=span(p,.11,.83);
    frameSheet();
    if(id===266){
      for(let i=0;i<4;i++){
        const y=-117+i*54,len=[139,103,63,42][i];
        txt(['运输','分拣','装车','签收'][i],-186,y,27,steel,true,99);
        R(39-len*q,y-16,len*q,32,6,orange);R(39,y-16,len*q*1.18,32,6,blue)
      }
      rod(39,-138,39,78,6,deep);
      note('变化越宽，影响越大',105,1);return
    }
    if(id===265){
      const values=[1,2,5,9,12,13,11,7,6,4,2,1];
      for(let i=0;i<12;i++){
        const h=values[i]*14*span(p,.02+.028*i,.47+i*.04);
        R(-204+i*34,63-h,29,h,9,i<8?blue:orange)
      }
      rod(-214,65,218,65,5,ink);rod(65,-131,65,65,5,ink);
      tab(135,-108,127,58,'12 周',ink);
      note('按期完成的次数占多少',110,span(p,.34,.71));return
    }
    arrow(-133,68,-133,-139,6,deep);arrow(-133,68,202,68,6,deep);
    txt('紧迫性',64,113,28,ink);txt('邻近性',-186,-60,26,ink,true,90);
    for(const [j,[x,y,r]]of [[-68,7,31],[34,-41,43],[136,13,21],[153,-104,34],[-52,-111,23]].entries()){
      const a=span(q,j*.1,.4+j*.1);
      C(x,y+2*sin(t*1.6+j),a*r,colors[j%4])
    }
  }
  function parties(p,id){
    if(id===256){
      const pts=Array.from({length:5},(_,i)=>[150*cos((i*.4-.5)*PI),97*sin((i*.4-.5)*PI)-24]);
      let k=0;
      for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){
        const a=span(p,.056*k,.24+.055*k++);
        if(a>.002)rod(...pts[i],mix(pts[i][0],pts[j][0],a),mix(pts[i][1],pts[j][1],a),6,deep)
      }
      pts.forEach(([x,y],i)=>{C(x,y,33,white);person(x,y+20,.38,i)});
      note('5 × 4 ÷ 2 = 10',126,span(p,.28,.79));return
    }
  }
  function teamGraph(id,p){
    const q=span(p,.15,.82);
    if(id===247){
      for(const [i,s]of ['执行','负责','征询','知会'].entries()){
        const x=(i-1.5)*111;
        pop(x,0,span(q,i*.14,.45+i*.15),()=>{
          person(0,41,1.03,i,.21);tab(0,-127,68,56,'RACI'[i],deep);
          tab(0,102,100,57,s,white,ink)
        })
      }
      return
    }
    if(id===295||id===365){
      frameSheet();
      const labels=id===295?['令其满意','重点管理','监督','随时告知']:['优势 S','劣势 W','机会 O','威胁 T'];
      for(let i=0;i<4;i++){
        const x=-97+210*(i%2),y=-81+107*Math.floor(i/2);
        const a=span(p,.09*i,.49+.09*i);
        pop(x,y,a,()=>tab(0,0,191,95,labels[i],colors[i],white,29))
      }
      note(id===295?'向上权力大　向右利益高':'上看内部　下看外部',111,1);return
    }
  }
  const channels={31:['柜机','分配方','下发配置'],30:['馆名域名','DNS','查到地址'],29:['本机','路由器','选择方向'],
      32:['网关 IP','ARP','网关地址'],27:['请求','确认','有序传输'],28:['报文','接收端','自行保障'],
      33:['网页','服务器','收到响应'],34:['发件方','邮件服务','转发邮件'],35:['发文件','接收方','文件传输'],
      128:['客户端','远端过程','返回结果'],134:['馆号','接口','库存数量'],434:['甲馆','乙馆','统一口径'],
      61:['车载机','分拣机','状态上报'],70:['节点 A','节点 B','交换记录'],57:['签署','核验','可信绑定'],
      52:['抽取','转换','装入仓库'],67:['开发组','运维组','反馈改进'],124:['预约','配送','联调验证'],
      96:['现状','目标','识别差距'],255:['通知方','接收方','互动式沟通']};
  function systemFlow(p,t,id){
    const row=channels[id];
    if(!row)return false;
    for(const [i,s]of row.slice(0,2).entries()){
      const x=i?164:-164;
      terminal(x,2,.55,span(p,.12,.62),i%2);
      tab(x,-114,159,52,s,white,deep,30)
    }
    const a=span(p,.08,.45),b=span(p,.5,.8);
    arrow(-71,-26,71,-26,8,blue,a);
    if(![28,34,35,61].includes(id))arrow(71,27,-71,27,8,teal,b);
    if(a>0&&a<1)C(-70+140*a,-26,12,butter);
    if(![28,34,35,61].includes(id)&&b>0&&b<1)C(70-140*b,27,12,orange);
    note(row[2],115,span(p,.39,.74));return true
  }
  function racks(p,id){
    const q=span(p,.08,.81);
    const virtual=id===65;
    frameSheet();
    if([62,63,64].includes(id)){
      const r=id-62,items=['基础设施','运行平台','应用软件','账号和数据'];
      for(let i=0;i<4;i++){
        const a=span(p,.053*i,.42+.11*i),y=96-65*i;
        tab(-75,y,248,53,items[i],i<=r?blue:teal);
        const label=i<=r?'供方':'客户';
        arrow(57,y,91,y,6,deep,a);
        if(a>.45)tab(152,y,103,49,label,sky,deep,28)
      }
      return
    }
    for(let i=0;i<3;i++){
      const x=(i-1)*142;
      const r=span(p,.12*i,.46+.12*i);
      pop(x,-48,r,()=>{
        R(-61,-77,122,155,18,sky);
        if(virtual){parcel(0,-22,.49,.01,r);txt('容器',0,41,27,deep)}
        else{book(0,-19,.47,-.1,colors[i],true);txt('馆 '+(i+1),0,40,25,deep)}
      })
    }
    tab(0,92,414,65,virtual?'共用宿主内核':'同一服务，租户间隔离',teal)
  }
  function storage(id,p){
    const q=span(p,.16,.66);
    if(id===119){
      for(let j=0;j<2;j++){
        tab(-176,j*120-79,104,60,j?'增量':'差异',white,ink);
        for(let i=0;i<4;i++){
          let x=-73+i*87,y=j*120-77,ok=j||i===0||i===3;
          R(x-38,y-37,75,72,15,ok?colors[i]:pale);
          txt(i===0?'全':'+'+i,x,y,26,ok?white:steel);
          if(ok)tick(x,y+49,25,teal,span(p,i*.1,.4+i*.12))
        }
      }
      note('用到的副本不同',136,span(p,.44,.78));return
    }
    terminal(-156,-23,.53,q,1);
    for(let j=0;j<3;j++){
      R(96,-128+67*j,143,59,14,j===1?blue:deep);
      for(let k=0;k<3;k++)C(122+k*18,-97+67*j,5,k===0?butter:mint);
    }
    if(id===44)rod(-71,-21,90,-21,11,steel);
    else{
      arrow(-73,-21,-23,-21,8,steel,q);arrow(42,-21,87,-21,8,steel,q);
      C(7,-21,40,white);C(7,-21,30,teal);txt('网',7,-22,29,white)
    }
    note(({44:'主机直接连盘',45:'共享目录　文件访问',46:'提供块设备',47:'传送存储命令'})[id],110,1)
  }
  function band(id,p,t){
    if(id===42){
      for(let s of [-1,1])for(let j=0;j<3;j++){
        const y=(j-1)*84-28;
        C(185*s,y,26,white);C(185*s,y,17,colors[j]);
      }
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const x=-151,y=(j-1)*84-28,q=span(p,.13*j,.44+.14*j),dy=(i-j)*84;
        if(q>0)rod(x,y,x+302*q,y+dy*q,6,colors[j])
      }
      note('发送和接收都用多天线',132,1);return
    }
    for(let k=0;k<12;k++){
      const x=-205+k*37,j=k%3,height=103+sin(t*3+k*.9)*34;
      const y=34-height;
      R(x,y,30,height,13,colors[j]);
      txt('ABC'[j],x+15,62,26,deep)
    }
    note('同一时段，分开频率资源',128,1)
  }
  function verdict(id,p){
    const q=span(p,.14,.76);
    let row=id===242?['核实','质量检查','核实正确']:id===188?['接受','授权客户','正式接受']:['收尾','运营接收','责任移交'];
    sheet(-112,-23,.86,-.08,teal,span(p,.05,.55),'test');
    arrow(-17,-27,37,-27,8,deep,q);person(132,77,1.21,3,q);tab(123,-138,195,53,row[1]);
    badge(198,10,span(p,.42,.77),true,.8);note(row[2],129,1)
  }
  function pvChart(p,id){
    if(id===478||id==='先找计划点'){
      frameSheet();
      const segs=[[-181,41],[-108,19],[-37,-20],[38,-79],[118,-122]];
      const visible=span(p,.12,.6);
      for(let j=0;j<4;j++){
        const a=segs[j],b=segs[j+1];
        rod(...a,...b,8,teal);C(...a,10,blue)
      }
      C(...segs[4],10,blue);
      for(const [i,s]of segs.entries())txt(i+1,s[0],87,28,ink);
      txt('周',187,87,28,deep);
      rod(-196,59,176,59,5,ink);rod(-196,-142,-196,59,5,ink);
      arrow(-193,-79,32,-79,6,orange,visible);
      arrow(38,-78,38,60,6,orange,span(p,.33,.72));
      txt('8 万',-115,-113,30,deep);txt('10 万',177,-121,27,deep);
      return
    }
    const rows=[['PV',30],['EV',24],['AC',27]];
    const foot=({219:'以本周末为准',220:'计划做 50%',221:'实际做 40%',222:'实际花 27 万',535:'EV − PV = −6 万'})[id];
    bars(p,rows,30,foot,'万',id===535||id===219?-1:id-220)
  }
  function reserves(id,p){
    const q=span(p,.08,.72);
    const table=[['工作估算',90],['含应急储备',96],['再加管理储备',100]];
    const last=id-215;
    frameSheet();
    for(let j=0;j<3;j++){
      const a=span(q,.12*j,.62+.14*j),x=-142+142*j;
      const [name,v]=table[j],h=127*v/100*a;
      R(x-44,23-h,88,h,8,j===last?colors[j]:'#ADCAD8');
      txt(name,x,53,25,deep,true,132);
      if(a>.04)txt(v+' 万',x,-4-h,28,ink)
    }
    note(['估算 90 万','成本基准 96 万','总预算 100 万'][last],116,.95,colors[last],0,422)
  }
  function transport(id,p){
    const q=span(p,.37,.78);
    const price=[[1,2],[2,9]];
    if(id===346){bars(p,[['甲供',5],['乙供',5],['东需',5],['西需',5]],5,'供应 10 = 需求 10','箱');return}
    if(id===347){
      matrix(['甲','乙'],['东','西'],price,[0,3],p,q>.54?'5 × 1 + 5 × 9 = 50':'从最低运价 1 开始');return
    }
    if(id===348){
      matrix(['甲 0','乙 7'],['东 1','西 2'],price,[2],p,'乙东　2 − 7 − 1 = −6');return
    }
    const m=Math.round(q*5);
    frameSheet();
    for(let i=0;i<2;i++){
      txt(i?'乙':'甲',-190,-52+i*102,34,deep);
      txt(i?'西':'东',-62+i*183,-126,30,deep)
    }
    for(let j=0;j<4;j++){
      const x=-62+183*(j%2),y=-52+102*Math.floor(j/2),inc=j===1||j===2;
      tab(x,y,124,54,String(inc?m:5-m)+' 箱',inc?teal:sky,inc?white:deep);
      C(x-56,y-23,18,inc?blue:coral);txt(inc?'+':'−',x-56,y-23,26,white)
    }
    for(const [a,b,x,y]of [[5,-48,53,-48],[121,-18,121,17],[53,50,6,50],[-62,19,-62,-20]])
      arrow(a,b,x,y,6,deep,1);
    note('总运费　'+(50-m*6)+' 元',118,1)
  }
  function decision(id,p){
    const q=span(p,.38,.74);
    if(id===350){
      const work=p<.32?[[2,3],[3,9]]:p<.49?[[0,1],[0,6]]:p<.72?[[0,0],[0,5]]:[[2,3],[3,9]];
      matrix(['甲','乙'],['任务 1','任务 2'],work,[1,2],p,p<.32?'原始人时':p<.49?'各行约减':p<.72?'各列约减，选独立零':'总计　3 + 3 = 6 人时');return
    }
    if(id===455||id===355){
      matrix(['策略一','策略二'],['对手一','对手二'],[[4,2],[5,3]],id===455?[]:p<.41?[1,3]:p<.66?[2,3]:[3],p,
        id===455?'只列行方收益':p<.41?'行最小值为 2、3':p<.66?'列最大值为 5、3':'最大下限 = 最小上限 = 3');return
    }
    const regret=(id===359||id===361)&&p>.36;
    const price=regret?[[0,6],[6,0]]:[[10,'−2'],[4,4]];
    const sel=({356:[0],357:[2,3],358:[0,1,2,3],359:[1,2],360:[0,1],361:[0,1]})[id]||[];
    const note=({356:'各行最好　10 ＞ 4',357:'各行最差　4 ＞ −2',358:'每行均值都是 4',359:'最大悔值　6 和 6',360:'期望收益　7 ＞ 4',361:'期望悔值　1.5 ＜ 4.5',
      '读收益表':'收益单位　万元','重新读表':'高 75%　低 25%'})[id];
    matrix(['扩建','维持'],['高客流','低客流'],price,q>.27?sel:[],p,
      (id===359||id===361)&&p<.36?'各列最好收益减去各格':note)
  }
  function roads(id,p){
    const pts=[[-157,56],[1,-75],[161,56]];
    const q=span(p,.3,.73),road=id===352,remove=id===354;
    for(let j=0;j<3;j++){
      const a=pts[j],b=pts[(j+1)%3],active=road?j===2:j!==2;
      const show=active||!remove?1:1-q;
      const c=active&&q>.12?teal:remove&&j===2?coral:'#ACBDCC';
      if(show>0){
        group(0,0,1,0,1,show);
        rod(...a,...b,16,c);
        tab((a[0]+b[0])/2,(a[1]+b[1])/2,58,49,[3,2,4][j],white,deep);end()
      }
    }
    for(const [i,[x,y]]of pts.entries()){
      C(x,y,42,white);C(x,y,35,blue);txt('甲乙丙'[i],x,y-1,34,white);
    }
    const progress=span(p,.16,.78),x=road?-156+312*progress:0;
    if(road)pin(x,23,.74,orange);else pin(1,-106,.57,orange);
    note(road?'甲到丙　4 ＜ 3 + 2':remove?'删去最长边，仍然连通':'接通全部　3 + 2 = 5',139,span(p,.45,.77))
  }
  function vehicles(p,id,t){
    const only=id===345,q=span(p,only?.02:.38,.68);
    if(!only&&p<.38){
      // 三辆小车与一大一小两种可行派车方案。
      for(const x of [-151,0,151])gearTruck(x,-13,.45,t,3,1);
      tab(0,-130,200,53,'3 辆小车',teal);
      note('只用小车　3 × 3 = 9',119,1);
      return
    }
    gearTruck(-116-36*(1-q),-17,.72,t,3,2);
    gearTruck(120-43*(1-q),6,.51,t,3,1);
    tab(-123,-137,192,53,'8 箱 · 5',blue);tab(122,-137,178,53,'4 箱 · 3',teal);
    note(only?'8x + 4y ≥ 10':'一大一小　5 + 3 = 8',123,1)
  }
  function stagedSigns(p,id){
    const arr=id===311?[6,2,2]:[6,0,2];
    const n=arr.reduce((a,b)=>a+b,0),q=span(p,.13,.72);
    for(let i=0;i<n;i++){
      const x=-164+82*(i%5),y=-77+108*Math.floor(i/5);
      const ok=i<arr[0],c=ok?teal:i<arr[0]+arr[1]?steel:coral;
      pop(x,y,span(p,i*.04,.38+.04*i),()=>{
        C(0,0,35,white);C(0,0,30,c);
        if(ok)tick(0,0,30,white);else if(c===steel)R(-12,-3,24,6,3,white);else txt('×',0,-3,34,white)
      })
    }
    note(id===311?'推荐 60%　贬损 20%':'6 ÷ 8 = 75%',124,q)
  }
  const sequences={
    19:[['8','分钟','高峰','增开'],'数据 → 信息 → 知识 → 智慧'],
    21:[['试行','测量','改进'],'检验到馆准时率'],
    22:[['传感','计算','控制'],'从柜门状态到控制动作'],
    157:[['团队','读者','价值'],'核对干系人需要'],
    159:[['计划','执行','监控'],'一轮试点也要管理'],
    160:[['需求','访谈','更新'],'输入 → 工具与技术 → 输出'],
    163:[['问题','思路','收益'],'要不要继续研究'],
    164:[['条件','证据','比较'],'值不值得做，能不能做成'],
    168:[['设备','培训','运输'],'协调跨馆计划'],
    173:[['时点','读数','保留'],'20 时　扫码 50 秒'],
    174:[['问题','责任','跟进'],'追踪到解决为止'],
    175:[['条件','措施','经验'],'启用前检查照度'],
    181:[['核验','撤销','释放'],'确认退订功能'],
    184:[['需求','验证','验收'],'双向查找证据'],
    187:[['说明书','分解','词典'],'一起批准作为范围基准'],
    237:[['甲馆','清单','分拣','包裹','乙馆'],'检查上游输入和下游需要'],
    253:[['编码','传递','解码','反馈'],'确认对方理解了什么'],
    273:[['柜机','维护','馆方'],'明确外部与内部职责'],
    281:[['设计','招标','建造'],'关注拆分后的交接'],
    282:[['设计','建造','运营'],'把运营责任纳入安排'],
    283:[['建设','拥有','运营','移交'],'核对产权与移交时点'],
    316:[['开发','受控','产品'],'核对版本所在位置'],
    318:[['申请','评估','决定','实施','验证'],'授权后再实施'],
    369:[['能力','流程','客户','财务'],'四个视角互相影响'],
    379:[['设计','运行','测量','改进'],'从输入追到输出'],
    387:[['隐性','跟岗','隐性'],'通过模仿学会判断'],
    '外化':[['隐性','写下','显性'],'把诀窍变成可查规则'],
    '组合化':[['显性','合并','显性'],'把显性知识编成手册'],
    '内化':[['显性','练习','隐性'],'把手册练成自身能力'],
    460:[['细分','选人群','定位'],'不便跨馆的人就近取书'],
    473:[['空出','拉取','处理'],'有能力再拉取下一项'],
    489:[['边界','协商','分工'],'选择如何完成承诺'],
    497:[['试点','推广','复查'],'规模增大，复查更密'],
    501:[['规划','实施','控制'],'从决策跟到采购关闭'],
    526:[['站内信','建议','加短信'],'对照原有承诺'],
    536:[['原范围','请求','授权','发布'],'追到实际生效版本'],
    537:[['接受','使用','效果'],'按原承诺核实三类证据'],
    4:[['甲馆','共享','乙馆'],'少一次重复录入']
  };
  const maths={
    414:['尝试 50 次　成功 45 次','成功率 = 45 ÷ 50','90%'],
    342:['NPV　110 − 100 = 10 万','NPVR = NPV ÷ 投资现值','10 ÷ 100 = 10%'],
    340:['息税前利润　8 万','项目总投资　100 万','ROI = 8 ÷ 100 = 8%'],
    203:['两个前项　3 和 5','ES = max(3, 5) = 5','EF = 5 + 2 = 7'],
    204:['两个后项　8 和 10','LF = min(8, 10) = 8','LS = 8 − 2 = 6'],
    200:['O = 2　M = 5　P = 14','(2 + 4 × 5 + 14) ÷ 6 = 6 天','标准差　(14 − 2) ÷ 6 = 2'],
    201:['乐观 2　最可能 5　悲观 14','(2 + 5 + 14) ÷ 3','预计用时　7 天'],
    267:['损失 2 万　概率 20%','预期损失　20000 × 0.2','4000 − 租金 2000 = 2000'],
    287:['节省 10 万　分得三成','利润增加　10 × 30% = 3 万','调整后核对最高限价'],
    290:['节省 2 万　分得两成','费用增加　2 × 20% = 0.4 万','再查上限和下限'],
    224:['EV = 24　AC = 27','CV = EV − AC','24 − 27 = −3 万'],
    225:['EV = 24　PV = 30','SV = EV − PV','24 − 30 = −6 万'],
    226:['EV = 24　AC = 27','CPI = EV ÷ AC','24 ÷ 27 ≈ 0.89'],
    227:['EV = 24　PV = 30','SPI = EV ÷ PV','24 ÷ 30 = 0.8'],
    228:['CPI = 24 ÷ 27 = 8/9','EAC = BAC ÷ CPI','60 ÷ (8/9) = 67.5 万'],
    230:['EAC = 67.5　AC = 27','ETC = EAC − AC','67.5 − 27 = 40.5 万'],
    231:['BAC = 60　EAC = 67.5','VAC = BAC − EAC','60 − 67.5 = −7.5 万'],
    232:['剩余工作　60 − 24 = 36','剩余资金　60 − 27 = 33','TCPI = 36 ÷ 33 ≈ 1.09'],
    229:['CPI × SPI = 8/9 × 0.8','36 ÷ (32/45) = 50.625','27 + 50.625 = 77.625 万'],
    85:['目标 5%　固有、控制各 50%','检查风险 = 5% ÷ (0.5 × 0.5)','可接受上限　20%'],
    374:['1000 单 ÷ 每人 100 单','需求 10 人　已有 2 人','还缺 8 人'],
    481:['每轮 2 万　预计 4 轮','2 × 4 = 8 万','再核对剩余预算']
  };
  // 仅替换需要演算、协议流向等具体信息的道具。其他镜头沿用全部课程的公共角色库。
  const painters=new Map();
  function show(ids,fn){
    for(const id of ids){
      if(painters.has(id))throw Error('重复的辨析镜头 '+id);
      painters.set(id,fn)
    }
  }
  show([144],waitTime);
  show([143,147,452],library);
  show([145,146],(p,t,id)=>twoSums(p,id));
  show([1,2],(p,t,id)=>entropy(p,id===2));
  show([336,337,338,339,341,343,'统一现金流'],(p,t,id)=>cash(id,p));
  show([120,121,205,206,310],(p,t,id)=>compareDay(p,id));
  show([194,195,196,197],(p,t,id)=>dependency(id,p));
  show([445,'人数向上取整'],(p,t,id)=>resources(p,id));
  show([207,208,209,210],(p,t,id)=>pathTime(id,p));
  show([241,325,329,330,331],(p,t,id)=>control(p,id===241?325:id));
  show([262],riskMatrix);
  show([264,265,266],(p,t,id)=>bubbles(id,p,t));
  show([256],(p,t,id)=>parties(p,id));
  show([247,295,365],(p,t,id)=>teamGraph(id,p));
  show([62,63,64,65,66],(p,t,id)=>racks(p,id));
  show([44,45,46,47,119],(p,t,id)=>storage(id,p));
  show([42,43],(p,t,id)=>band(id,p,t));
  show([242,188,180],(p,t,id)=>verdict(id,p));
  show([219,220,221,222,478,535,'先找计划点'],(p,t,id)=>pvChart(p,id));
  show([215,216,217],(p,t,id)=>reserves(id,p));
  show([346,347,348,349],(p,t,id)=>transport(id,p));
  show([350,455,355,356,357,358,359,360,361,'读收益表','重新读表'],(p,t,id)=>decision(id,p));
  show([352,353,354],(p,t,id)=>roads(id,p));
  show([345,'检验可行解'],(p,t,id)=>vehicles(p,id,t));
  show([311,375],(p,t,id)=>stagedSigns(p,id));
  show(Object.keys(channels).map(Number),systemFlow);
  show(Object.keys(sequences).map(k=>Number(k)||k),(p,t,id)=>cells(sequences[id][0],p,sequences[id][1]));
  show(Object.keys(maths).map(Number),(p,t,id)=>formula(maths[id],p));
  return function draw(s,p,t){
    const id=s.term||s.title,paint=painters.get(id);
    if(!paint)return false;
    group(0,0,1,0,1,1,'concept-object');
    paint(p,t,id);end();
    return true
  }
});
