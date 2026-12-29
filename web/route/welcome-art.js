/* 先导片独有的道具。人物、视差、转场和全景与正课共用。坐标原点是小约身前的演示区。 */
'use strict';
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.RouteWelcomeArt=make;
})(typeof window==='undefined'?globalThis:window,function({
  R,C,group,end,rod,arrow,txt,tick,miniNote,book,person,gearTruck,sheet,wheelClock,badge,
  span,spring,mix,ink,deep,water,blue,white,orange,coral,teal,violet,pale
}){
  const {sin,PI,min}=Math;
  const cx=[-181,0,181],colors=[blue,teal,violet];
  function card(x,y,w,h,color=white,r=18){
    R(x-w/2,y-h/2+6,w,h,r,'#29496A24');
    R(x-w/2,y-h/2,w,h,r,color);
  }
  function check(x,y,k,good=true){
    if(k<.001)return;
    group(x,y,.72+.28*spring(k),0,.72+.28*spring(k),k);
    C(0,0,24,white);C(0,0,20,good?teal:coral);
    if(good)tick(0,0,24,white);
    else{rod(-8,-8,8,8,5,white);rod(8,-8,-8,8,5,white)}
    end();
  }
  function ticket(x,y,k,paint,label,alpha=1){
    if(alpha<.001)return;
    group(x,y,k,0,k,alpha);
    card(0,0,129,58,paint,13);txt(label,0,-2,29,white,true,110);end()
  }
  function building(x,y,k,c,label){
    group(x,y,k);
    R(-69,-55,138,99,6,white);
    for(let i=0;i<4;i++)R(i*33-56,-24,14,62,4,'#A8D4EB');
    R(-78,-60,156,39,7,c);R(-76,35,152,13,5,c);txt(label,0,-43,25,white);
    end()
  }
  function schedule(row,p){
    const q=row?1:span(p,.15,.81);
    const z=row?span(p,.0,.6):0;
    const full=50;
    card(0,-8,529,280);
    for(let i=0;i<=6;i++){
      const x=-93+i*full;
      R(x-1,-83,3,158,1,i===4&&row?teal:'#DEEDF4');
      txt(String(i),x,-109,24,i===4&&row?teal:deep)
    }
    txt('天',239,-109,24,deep);
    const names=['接口','清洗','联调'];
    for(let i=0;i<3;i++){
      const c=colors[i],y=-59+i*52;
      txt(names[i],-182,y-2,29,i===2&&!row?'#58718A':deep);
      const days=[4,3,2][i],f=i===2?z:min(1,4*q/days);
      const w=days*full,x=i===2?107:-93;
      R(x,y-20,w,40,10,'#E6F2FB');if(f>.001)R(x,y-20,w*f,40,10,c);
      if(f>.74)txt(days+' 天',x+w*f/2,y-1,24,white,true,w*f-10);
    }
    if(!row)miniNote(13,104,'同一天开始',28,deep,pale);
    else if(z>.72)miniNote(0,104,'4 + 2 = 6 天',27,white,deep);
    else miniNote(0,104,'等两组完成',26,deep,pale);
  }
  function counts(p,row,t){
    if(!row){
      card(-70,-6,341,270);card(175,-6,132,270);
      for(let i=0;i<10;i++){
        const a=i===9?span(p,.47,.79):span(p,i*.028,.22+i*.028);
        const x=i===9?175:-203+i*33;
        const col=i===9?teal:blue;
        if(a>.001){
          const r=a*.34;group(x,42,r,0,r,a);
          person(0,0,1,i,0,.67*sin(i+5*t));end();
          const h=14*(i===9?2:6)*a;
          R(x-10,-20-h,20,h,8,col);
        }
      }
      miniNote(-70,91,'甲馆  9 × 6 分',28,white,blue);
      miniNote(175,91,'1 × 2 分',26,white,teal,94);
      if(p>.71)miniNote(175,-83,'乙馆',29,teal,pale);
      return
    }
    if(row===1){
      const x=span(p,.48,.84);
      card(0,-5,496,277);
      txt('（6 + 2）÷ 2 = 4 分钟',0,-102,31,ink);
      if(x>.08)rod(-190,-79,-190+395*x,-116,6,coral);
      const w=mix(205,369,x);
      R(-205,-44,w-2,59,11,blue);R(-205+w+2,-44,410-w-2,59,11,teal);
      for(let i=0;i<10;i++){
        const pos=i===9?w+(410-w)*.5:(i+.5)*w/9;
        C(-205+pos,-15,7.4,white)
      }
      const label=x<.32?'两家馆各占一半？':'9 人和 1 人';
      txt(label,0,67,32,x<.32?coral:deep);
      return
    }
    card(0,-5,481,274);
    const q=span(p,.05,.55),r=span(p,.48,.84);
    for(let i=0;i<10;i++){
      const h=(i===9?21:63)*(1-.82*q),x=-189+42*i;
      R(x-15,-47-h,30,h,6,i===9?teal:blue)
    }
    txt('9 × 6 + 1 × 2 = 56 分钟',0,-7,30,ink);
    if(q>.55){
      group(0,69,.9+.1*q,0,.9+.1*q,q);
      miniNote(0,0,'56 ÷ 10 = 5.6 分钟',33,white,r<.65?deep:'#BB442D',383);
      end()
    }
  }
  function objects(s,p,t,node,index){
    if(!node||node.stage||node.code==='sum')return false;
    const i=node.station+index;
    switch(i){
      case 1:{
        const q=span(p,.09,.57);
        card(-127,-7,222,245);
        sheet(-127,-23,.69,-.05,water,q);
        check(-67,-65,q);
        txt('准时上线',-125,84,30,teal);
        card(132,-7,223,245);
        wheelClock(132,-26,.59,.25+q*.083);
        txt('等了 20 分',132,84,30,'#A44435');
        return true
      }
      case 2:{
        const q=span(p,.1,.82);
        person(-176+q*283,108,.896,5,0,sin(t*8)*sin(q*PI));
        person(194,42,.728,2,q);
        R(146,45,104,67,12,water);R(131,31,135,23,9,blue);
        arrow(-186,119,124,119,10,ink,q);
        miniNote(-174,-124,'开始排队',29,deep,white);
        miniNote(174,-124,'开始受理',29,deep,white);
        wheelClock(0,-105,.489,q*.33);
        return true
      }
      case 3:{
        const q=span(p,.14,.85);
        wheelClock(-128,-8,1.03,mix(20/60,5/60,q));
        card(119,-3,211,219);
        txt('原来 20 分',119,-70,29,deep);
        arrow(119,-35,119,12,9,teal,q);
        miniNote(119,63,'目标 ≤ 5 分',28,white,teal);
        return true
      }
      case 4:
      case 5:{
        const unified=i===5;
        for(let j=0;j<3;j++){
          const x=cx[j];
          building(x,-93,.86,colors[j],'甲乙丙'[j]+'馆');
          const q=span(p,.08+j*.17,.4+j*.17);
          if(!unified){
            const vy=28-59*q;
            sheet(x,vy+27,.55,-.08+.11*q,colors[j],q);
            if(q>.46)ticket(x,106,.88,colors[j],['填一次','再填一次','第三次'][j],q);
          }else{
            arrow(0,87,x,-33,7,colors[j],q);
            const move=span(p,.2+j*.12,.54+j*.12);
            ticket(x*move,87-move*92,.96,blue,'A-071',q);
            if(q>.95)check(x+61,-65,q)
          }
        }
        if(unified)ticket(0,104,1.22,deep,'A-071');
        return true
      }
      case 6:{
        const q=span(p,.3,.86);
        card(-101,-3,296,245);
        miniNote(-99,-79,'本期范围',28,white,blue);
        card(157,-5,169,245,pale);
        txt('待评估',157,-81,26,deep);
        ticket(-100,-2,1.06,teal,'跨馆取书');
        ticket(157-256*(1-q),76-q*60,1.08,deep,'图书推荐');
        if(q>.98)check(-100,76,1);
        return true
      }
      case 7:case 8:schedule(i-7,p);return true;
      case 9:{
        const q=span(p,.26,.79);
        gearTruck(-125,-3,.81,t,(1-q)*3.9,1);
        badge(-87,-103,span(p,.18,.36),false,.92);
        if(q>0){
          arrow(-55,95,101,95,8,blue,q);
          gearTruck(203-56*q,-5,.74,t,5,1);
          miniNote(142,-108,'备用车',29,white,teal);
        }
        return true
      }
      case 10:case 11:{
        const move=span(p,.1,.7),p1=i===11?1:move;
        const names=['预约','配送','取书'];
        for(let j=0;j<3;j++){
          let x=cx[j];
          if(j<2)arrow(x+56,-17,x+118,-17,9,deep);
          R(x-65,-68,130,105,20,colors[j]);R(x-47,-54,94,35,12,white);
          txt('A-071',x,-38,24,deep);txt(names[j],x,5,29,white);
          if(p1>=.47*j)check(x+41,-73,span(p1,.46*j,.46*j+.06));
        }
        if(i===10){
          const x=-181+p1*362;
          ticket(x,-131-14*sin(2*PI*p1),1.04,deep,'取消');
          arrow(x,-94,x,-69,7,deep);
          ticket(0,99,1.15,blue,'同一单');
        }else{
          let x=181-257*span(p,.33,.83);
          person(-174,131,.55,6,span(p,.3,.7));book(x,92-20*sin(move*PI),.61,-move*.18,orange,true);
          R(114,130,143,10,4,deep);
          if(x<-35)miniNote(144,87,'已撤下',25,white,teal)
        }
        return true
      }
      case 12:{
        const q=span(p,.16,.7);
        ticket(0,-125,1.05,blue,'加推荐？');
        const labels=['工期','费用','权限'];
        for(let j=0;j<3;j++){
          const z=span(p,.22+j*.09,.45+j*.09);
          arrow(0,-86,cx[j],-21,7,deep,z);
          ticket(cx[j],8,1,colors[j],labels[j],z)
        }
        if(q>.92){arrow(0,43,0,71,9,deep);ticket(0,107,1.12,deep,'提交审批')}
        return true
      }
      case 13:case 14:case 15:counts(p,i-13,t);return true;
      case 16:{
        const q=span(p,.11,.75);
        building(-161,-84,.87,blue,'试点馆');building(158,-84,.87,teal,'新馆');
        arrow(-104,-83,95,-83,7,deep,q);
        person(-171,117,.8,2,1-q);person(160,117,.81,5,q);
        sheet(-94+187*q,50-49*sin(PI*q),.54,.25-.42*q,teal,q);
        if(q>.92)check(178,-95,1);
        return true
      }
      case 18:{
        const q=span(p,.04,.5);
        for(let j=0;j<2;j++){
          const x=j?138:-138;
          card(x,2,222,225);
          txt(j?'换个条件':'本集一问',x,-68,30,deep);
          const a=span(p,.07+j*.21,.4+j*.21);
          for(let m=0;m<3;m++){
            R(x-70,-31+m*40,140,31,9,m===j+1&&a>.82?teal:'#DDEDF6');
            C(x-51,-16+m*40,7,white);
            if(m===j+1&&a>.82)tick(x+32,-16+m*40,18,white,a)
          }
        }
        arrow(-23,0,23,0,8,blue,q);
        return true
      }
      default:return false;
    }
  }
  return objects
});
