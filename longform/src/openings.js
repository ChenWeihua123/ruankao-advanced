// Twenty-four short incidents. The state change in each object is driven by its spoken line.
function actOne(ep,x,y,beat){
 const t=secs,n=chapterId;
 const u=(a,b)=>stepEase(t,a,b),b=(a,d=.6)=>bounce(t,a,a+d),wave=sin(2.1*t);
 const second=u(3.1,4.1),third=u(6.3,7.1),last=u(9.1,10);
 const cap=(txt,px,py,c=DARK,sz=29,maxW=384)=>capsule(txt,px,py,sz,W,c,maxW,23,sz*1.86);
 const tag=(txt,px,py,c=DEEP,sz=29,maxW=344)=>capsule(txt,px,py,sz,c,W,maxW,24,sz*1.89);
 const shadow=()=>oval(0,116,204,18,'#17375822');
 const badge=(x0,y0,txt,ok=true)=>{disk(x0,y0,32,ok?SEA:'#e56546');if(!txt)ok?tick(x0,y0,34):cross(x0,y0,30,W);else ftext(txt,x0,y0,39,W)};
 const bubble=(txt,x0,y0,c)=>local(x0,y0,()=>{
   poly([-43,15,-11,24,-56,55],c);cap(txt,0,0,c,28,331)
 },1+.03*wave);
 const pict=(key,x0=0,y0=0,size=.98,p=ph)=>drawTownItem(key,x0,y0,size,p,false);
 const row=(a,t,label,col,yy,scale=1)=>{
  let sw=267;
  ftext(label,-177,yy,26,DARK,true,'left',71);
  box(-96,yy-23,sw,46,15,'#e3eef9');
  box(-96,yy-23,sw*a*scale,46,15,col);
  if(a>.63)ftext(t,-96+sw*a*scale-14,yy,27,W,true,'right',139)
 };
 const sign=(label,xx,yy,c=BLUE)=>local(xx,yy,()=>{box(-5,4,10,78,5,DEEP);cap(label,0,0,c,25,170)});
 const head=(xx,yy,j,p=1)=>{local(xx,yy,()=>{box(-21,0,42,46,18,[TEAL,BLUE,'#e69040','#7e79ba'][j%4]);disk(0,-12,18,'#ffba88');box(-18,-33,36,17,9,DARK)},p)};
 const watch=(txt,xx,yy,tagColor=W)=>{clock(xx,yy,66,t*.062,tagColor,DARK);cap(txt,xx,yy+96,DEEP,28,174)};
 const note=(xx,yy,w=326,h=212)=>{box(xx-w/2,yy-h/2+10,w,h,24,'#22547520');box(xx-w/2,yy-h/2,w,h,24,W)};
 local(x,y,()=>{
  disk(4,-8,179,'#ffffff63');disk(58,-43,147,'#ffffff6b');shadow();
  switch(n){
   case 1:{
    const move=u(.12,2.33);
    local(120*(1-move),92+2*wave,()=>{
      truck(0,0,1.31,BLUE,1-move);
      box(-179,-188,198,99,14,'#ffefc6');
      for(let i=0;i<3;i++)strawberry(-148+65*i,-140+4*cos(3*t+i),.57,.07*wave);
      box(-142,-74,120,16,8,TEAL);
    });
    let show=b(3.05,.82);
    local(63,-144-5*wave,()=>{
      note(0,0,222,103);glyph('温',-65,0,.64,BLUE);ftext('8.0 ℃',33,-2,41,DARK);
    },show,-.03,clamp(show));
    if(t>7.6)local(124,81,()=>{clock(0,0,48,t*.13,GOLD,DARK);badge(44,-23,'?',false)},b(7.6));
    break
   }
   case 2:{
    let leave=u(.41,3.2),hot=u(3.15,6.2);
    disk(75,-1,143,'#7095ac');box(-68,-1,286,111,0,'#7095ac');disk(75,-1,118,DARK);box(-43,-1,236,102,0,DARK);
    truck(-69+79*leave,100,1.1,BLUE,1-leave);
    local(-136,-108,()=>{for(let i=0;i<4;i++)box(-47+i*24,36-18*i,18,20+18*i,7,leave>.74?'#a1bece':SEA);if(leave>.74)cross(-4,8,89,RED)});
    if(hot>.01)local(68,-69,()=>{cap('温度上升',0,0,'#b24436',27,191);badge(99,-6,'!',false)},b(3.25));
    if(last>.02)local(-8,143,()=>tag('还能报警吗？',0,0),last);
    break
   }
   case 3:{
    [-1,0,1].forEach((j,i)=>{
     const amt=b(i*.6+.06,.6);
     local(j*147,18,()=>{tower(0,10,.77,[BLUE,SEA,'#7966b4'][i]);cardstrip(0,72,.65,[BLUE,SEA,'#7966b4'][i])},.77+.23*amt,0,.45+.55*amt);
     if(i>0&&second>.2)cross(j*147-74,67,32,RED)
    });
    if(t<6.1)tag('积分互通？',0,-143);
    else local(20,-142,()=>{cap('采购负责人签字？',0,0,DARK,27);pencil(141,-52,.92,.55)},b(6.1));
    break
   }
   case 4:{
    const r=u(2.6,3.4),s=u(4.95,5.8);
    for(let j=0;j<2;j++){
     const xx=-108+j*216,pr=j?s:r,h=(j?117:155)*pr;
     box(xx-93,58,186,62,18,DEEP);
     box(xx-76,72,152,11,6,DARK);
     box(xx-73,43-h,146,35+h,8,W);
     if(pr>.23)alpha(pr,()=>{
       ftext('归还率',xx,74-h,25,DEEP);
       box(xx-55,100-h,110,4,2,ICE);
       ftext(j?'70%':'90%',xx,143-h,42,j?'#be5f2e':SEA)
     })
    }
    cap(last>.4?'从哪笔记录开始查？':'同一天，两张报表',0,-169,DARK,29);
    if(last>.1)glyph('查',53+100*cos(t*1.8),104,.89,BLUE,.16*wave);
    break
   }
   case 5:{
    let ok=b(2.26,.5);
    for(let d of [-1,1]){
     local(d*109,34,()=>{phone(0,0,1.69,SEA,ok>.45?'✓':'…');if(ok>.4)cap('支付成功',0,106,SEA,24,164)},1,-d*.06);
    }
    local(0,-140+5*wave,()=>{
      box(-141,-54,282,108,18,GOLD);
      for(let j=0;j<6;j++)box(62,-49+j*17,4,8,2,'#a16623');
      ftext('余票',-41,0,34,DARK);ftext('1',99,0,56,DARK);
    },1-.06*third,-.043);
    if(t>4.21)local(0,40,()=>badge(0,0,'!',false),b(4.21));
    break
   }
   case 6:
   case 18:{
    const library=n===6,a=u(.14,2.64),wait=u(3.1,6.1);
    if(library){tower(89,0,1.3,BLUE);if(a>.2)badge(172,-100,'')}
    else{truck(45+46*a,3,1,BLUE,.69,true);sign('校车',-130,-82,DEEP)}
    for(let i=0;i<9;i++){let f=b(2.31+i*.39,.41);local(175-i*44,70+7*sin(2*t-i*.42),()=>head(0,0,i,.85),f)}
    if(wait>.1)local(-30,-178,()=>{tag(library?'全部打勾':'发车准点',0,0,SEA,27);badge(89,0,'')},wait);
    if(wait>.75)cap(library?'队伍排了两圈':'排队 20 分钟',0,148,'#a84838',26);
    break
   }
   case 7:{
    const r=b(3.7,.69),pen=u(6.15,7.2);
    note(24,-8,317,278);ftext('预期收入',27,-113,28,DEEP);
    box(-104,-90,255,4,2,SKY);
    local(27,-37,()=>ftext('＋30 万',0,0,51,SEA),r);
    for(let j=0;j<2;j++)box(-87,21+j*31,194-(j*57),9,5,SKY);
    pencil(118-253*pen,31-38*sin(PI*pen),1.55,.59+pen*.51);
    if(t>9.15)local(40,-192,()=>cap('不装呢？',0,0,DARK,31),b(9.15));
    break
   }
   case 8:{
    phone(9,9,2.1,BLUE);
    local(-32,-132,()=>bubble('加一句语音提醒？',0,0,BLUE),b(1.3));
    local(125,8,()=>bubble('好！',0,0,SEA),b(4.64));
    if(t>7.4)local(0,133,()=>{note(0,0,340,67);for(let k=0;k<9;k++)box(-145+33*k,-13,27,26,7,k===5?GOLD:SKY);badge(35,-37,'?',false)},b(7.4));
    break
   }
   case 9:{
    note(0,-14,313,286);
    ftext('内部测试',-29,-108,33,DARK);
    if(t>1.1)local(90,-106,()=>badge(0,0,''),b(1.1));
    box(-124,-60,244,6,3,SKY);ftext('验收人',-56,8,31,DEEP);
    dash(-102,60,87,60,MUTE,3,[10,7]);pencil(187-198*second+173*third,49+12*sin(PI*third),1.5,.62+.37*third);
    if(third>.5)badge(70,13,'?',false);
    break
   }
   case 10:{
    note(0,0,401,293);let progress=u(.36,2.07),save=u(4.69,5.86);
    row(progress,save>.55?'8 天':'9 天','甲',BLUE,-16,1-save/9);
    row(progress,'9 天','乙',TEAL,67);
    cap('两队并行',0,-146,DARK);
    dash(174,-71,174,106,DEEP,4,[12,9]);
    if(third>.01)local(-9,-85,()=>ftext('提前了吗？',0,0,30,'#be5a25'),third);
    break
   }
   case 11:{
    note(0,-15,403,314);
    row(u(.15,2.04),'10 万','计划',BLUE,-84);
    row(u(4.1,5.27),'9 万','花费',SEA,0,.9);
    row(0,'','完成','#a93238',82);
    if(t>7.4)local(31,82,()=>ftext('值多少？',0,0,31,DARK),b(7.4));
    break
   }
   case 12:{
    truck(10,101,1.29,BLUE,.12,true);
    clock(-112,-104,73,t*.03,W,DEEP);
    cap('08:05 到站',73,-117,SEA,29,209);
    if(t>5.85)local(76,-46,()=>cap('08:00 截止',0,0,'#ad4738',29,209),b(5.85));
    break
   }
   case 13:{
    let overlap=u(6.75,8.24);
    for(let j=0;j<2;j++){
     const xx=(j-.5)*(212-91*overlap),yy=j?36+62*overlap:-26-45*overlap;
     local(xx,yy,()=>{
      note(0,0,197,181);box(-97,-91,194,49,14,j?SEA:BLUE);
      ftext('周一上午',0,-65,25,W);
      ftext(j?'西馆调网络':'东馆装机器',0,24,29,DARK);
     },1,(j-.5)*.12)
    }
    if(overlap>.38){cap('老周',-140,-192,DARK);badge(114,-89,'!',false)}
    break
   }
   case 14:{
    for(let j=0;j<10;j++){
     let a=j%5*73-146,yy=Math.floor(j/5)*84-24;
     head(a,yy,j,.88);
     if(j<7||third<.4)disk(a+17,yy-18,14,SEA),tick(a+17,yy-18,17,W);
     else{disk(a+17,yy-18,14,RED);ftext('?',a+17,yy-19,20,W)}
    }
    tag('10 人已读',0,-128);
    if(t>5.4)local(0,146,()=>cap('3 人还是白跑一趟',0,0,DARK,26),b(5.4));
    break
   }
   case 15:{
    let weather=u(5.44,7.24);
    puff(-45,-140,1.12,'#86b6d2');puff(57,-122,1.06,'#6497b8');
    if(weather>.02)for(let i=0;i<21;i++){let xx=(i*53)%340-170,yy=-78+wrapN(i*91+t*235,160);line(xx,yy,xx-5,yy+14,'#4095d7',3)}
    box(-191,83,390,27,13,DEEP);truck(-67+47*second,88,.74,BLUE,.34);
    oval(58,77,141*weather,20*weather,'#6cc9ee');
    if(weather>.4)badge(137,31,'!',false);else tag('大雨预报',8,-16,DEEP,28);
    break
   }
   case 16:{
    for(let d of [-1,1]){
     let xx=d*95,up=86*(1-u(.13,1.72));
     local(xx,44-up,()=>{box(-64,-42,128,121,14,'#c18858');box(-64,-52,128,112,14,'#f4c681');box(-12,-52,24,37,4,'#ffefc6');ftext('闸机',0,21,28,DARK)});
    }
    if(t>3.05)local(-44,-105,()=>bubble('还没安装！',0,0,BLUE),b(3.05));
    if(third>.13)local(44,114,()=>bubble('报价含安装吗？',0,0,DARK),third);
    break
   }
   case 17:{
    const a=u(1.05,4);
    box(-193,117,377,15,7,DEEP);truck(-153+85*a,114,.88,BLUE,.28);
    box(139,9,38,113,7,DARK);
    local(159,20,()=>{box(-191,-12,205,25,11,W);for(let j=0;j<5;j++)box(-182+j*41,-12,23,25,5,RED)},1,1.26*(1-a));
    cap(second>.4?'夜班门卫':'评审通过',0,-137,second>.4?DARK:SEA);
    if(third>.03)badge(163,-64,'?',false);
    break
   }
   case 19:{
    monitor(0,-20,2.21);
    let k=u(2.25,3.85),bl=u(5.03,5.46);
    if(bl<.95)ftext(k>.4?'旧版本':'更新失败',0,-42,39,k>.4?SEA:RED);
    if(bl>.6)ftext('…',0,-48,43,MUTE);
    if(t>7.3)local(0,117,()=>{cap('数据库字段已变',0,0,DARK,28);badge(137,-25,'!',false)},b(7.3));
    break
   }
   case 20:{
    for(let i=0;i<3;i++){
     let xx=151*(i-1);
     if(i)trail(xx-117,13,xx-38,13,u(i*1.3,i*1.3+.6),SEA,9,false);
     tower(xx,52,.71,[SEA,DEEP,BLUE][i])
    }
    cardstrip(-108+second*180,-119+.5*wave,.87,TEAL);
    if(third>.12)local(0,121,()=>cap('修楼，还是改系统？',0,0,DARK,28),third);
    break
   }
   case 21:{
    const a=[[0,-136],[185,87],[-185,87]];
    for(let i=0;i<3;i++){
     let p=a[i],q=a[(i+1)%3],len=[3,4,2][i],g=u(.54+i,.99+i);
     trail(...p,...q,g,i===1?BLUE:SEA,15,false);
     if(g>.5)tag(len+' km',(p[0]+q[0])/2,(p[1]+q[1])/2,DEEP,26,112)
    }
    a.forEach(([x,y])=>{disk(x,y,43,W);tower(x,y+25,.4,DEEP)});
    if(t>7.1)local(0,18,()=>glyph('书',0,0,.62,BLUE),b(7.1));
    break
   }
   case 22:{
    let speed=u(1.52,4.1),toss=u(5.58,9.3);
    for(let j of [-1,1]){tower(j*119,32,.92,j<0?BLUE:SEA);cap((j<0?24:22)+round(speed*19)+' 件',j*119,-116,j<0?BLUE:SEA,27,154)}
    let x0=-103*cos(PI*3*toss);
    if(t>4.72)local(x0,106-62*abs(sin(PI*3*toss)),()=>{cap('复杂申请',0,0,DARK,25,151)},b(4.72));
    break
   }
   case 23:{
    pict('library',0,26,.93);
    for(let j=0;j<4;j++)local(54+j*23,99-j*17,()=>bookicon(0,0,.63,[BLUE,SEA,ORANGE,'#817bba'][j],-.03),b(.4+j*.38));
    cap(third>.22?'纸张湿度？':'照着手册做',0,-144,DARK,29);
    if(third>.1)local(25,16+53*abs(sin(t*3)),()=>{disk(0,0,18,POOL);poly([-18,0,0,-34,18,0],POOL)},third);
    break
   }
   case 24:{
    watch('响应',-110,-12);if(t>3.6)local(110,-12,()=>watch('恢复',0,0,GOLD),b(3.6));
    if(third>.3)local(0,-161,()=>cap('一个小时，约定哪一项？',0,0,DARK,27,393),third);
   }
  }
 });
}
