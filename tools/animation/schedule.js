function reschedule(){
 if(part.k==='atlas'&&part.m[4]==='f10-20'){
  let mu=581,sigma=201,bottom=470,peak=232,a=plus(.25,.85),b=plus(3.65,1.11);
  ftext('看截止日左侧的面积',640,134,40,INK);
  function bell(x){return bottom-peak*Math.exp(-(((x-mu)/sigma)**2)/2)}
  const draw=(lo,hi,c)=>{
    if(hi<=lo)return;
    let pts=[lo,bottom];for(let x=lo;x<hi;x+=4)pts.push(x,bell(x));
    pts.push(hi,bell(hi),hi,bottom);poly(pts,c)
  };
  draw(51,1113,'#d5e3f9');draw(51,mix(51,mu,a),OCEAN);draw(mu,mu+sigma*b,TEAL);
  let pts=[];for(let x=51;x<=1113;x+=4)pts.push(x,bell(x));chain(pts,INK,4);
  line(48,bottom,1131,bottom,INK,4);
  for(let i=0;i<2;i++){
   let x=mu+sigma*i;dash(x,bottom,x,bell(x)-(i?65:26),INK,3);
   disk(x,bell(x),6,INK);ftext(i?'55.3 天':'51 天',x,bottom+35,29,INK);
  }
  label('均值',mu,188,W,INK,22,136,11);
  label('截止日',mu+sigma,236,INK,W,24,160,11);
  alpha(a,()=>ftext('50%',456,392,42,W));
  alpha(b,()=>ftext('+ 34%',mu+95,394,34,W));
  local(1015,304,()=>{
   box(-112,-60,225,122,18,INK);ftext('按期概率约',0,-29,22,LIGHT);ftext((50+round(34*b))+'%',0,19,48,GOLD)
  },.93+.07*spring(.18));return true
 }
 if(part.k==='atlas'&&part.m[4]==='f10-19'){
  ftext('三点估算  ·  设计编码',640,140,39,INK);
  let s=plus(.08,1.28);
  for(let i=0;i<3;i++){
   let x=[282,653,1024][i],v=plus([0,1.48,.62][i],.29);
   local(x,317,()=>{
    disk(0,0,101,i===1?OCEAN:W);
    ftext(['乐观','最可能','悲观'][i],0,-40,28,i===1?W:STEEL);
    ftext([13,20,35][i]+' 天',0,16,45,i===1?W:INK);
    label('× '+[1,4,1][i],0,83,i===1?GOLD:INK,i===1?INK:W,25,128,12)
   },.91+.09*v,0,.38+.62*v)
  }
  label('期望工期  =  ( 13 + 4 × 20 + 35 ) ÷ 6  =  21 天',640,509,INK,W,31,1098,14);
  return true
 }
 if(part.k==='atlas'&&part.m[4]==='f10-14'){
  ftext('同样晚一天，影响谁？',640,133,40,INK);
  const delay=plus(.21,1.12);
  let x=110+50*delay;
  label('第 20 天',153,220,W,STEEL,24,220,10);label('第 30 天',435,220,W,STEEL,24,220,10);
  dash(155,251,155,416,pl[3],3);dash(435,251,435,417,pl[3],3);
  box(155+50*delay,274,280,57,12,OCEAN);ftext('D   10 天',295+50*delay,302,29,W);
  box(435+50*delay,341,193,57,12,SEA);ftext('E  跟着晚',531+50*delay,369,27,W);
  arrow(470,305,513,335,TEAL,4,10);
  line(723,225,723,415,INK,3);
  for(let i=0;i<2;i++){let y=260+114*i;
   ftext(i?'总浮动时间':'自由浮动时间',800,y-23,28,STEEL,true,'left');ftext(i?'175 − 20 = 155 天':'30 − 30 = 0 天',800,y+22,35,INK,true,'left')}
  label('紧后活动被推迟，项目终点仍有余量',640,491,INK,W,30,1050,14);
  return true
 }
 if(part.k==='process'||part.k==='atlas'||part.k==='check'){
  let code=part.k==='atlas'?part.m[4].split('-')[1]:'',smooth=['17','18'].includes(code)||part.k==='check',check=part.k==='check',case1=part.k==='process';
  let q=smooth?(check?plus(3.58,.84):code==='17'?0:plus(.04,.92)):code==='15'?0:code==='16'?plus(.21,1.46):plus(4.93,.98);
  let h=smooth?'资源平滑  ·  用余量让出时段':'资源平衡  ·  人手不够，工期可能延长';
  if(case1&&secs<6.1)h='一个人，同一天能做两份工作吗？';
  if(check&&secs<4.94)h='只在浮动时间内移动，选哪种方法？';
  ftext(h,640,134,40,INK,true,'center',1113);
  face(154,489,1.19,1,1,q>.45?'point':'think',true);
  let cx=320,cy=245,step=158;
  let rows=smooth?[[0,1,'A'],[1,1,'B'],[2,2,'C'],[1+q,1,'D'],[2+q,1,'E'],[4,1,'F']]:[[0,1,'A'],[1,2,'B'],[1+2*q,1,'C'],[3+q,1,'J']];
  let dh=smooth?43:61,height=rows.length*dh;
  for(let i=0;i<5;i++){
   let x=cx+i*step;box(x,cy-12,step-4,height+14,11,i===1&&q<.54?'#ffe1d0':W);
   ftext('第 '+(i+1)+' 天',x+step/2,cy-44,25,i===1?pl[2]:STEEL);
  }
  for(let [i,[start,dur,n]] of rows.entries()){
   let x=cx+start*step+5,y=cy-7+dh*i,w=step*dur-14;
   let res=n==='B'||n===(smooth?'D':'C');
   let c=res?(q>.82?TEAL:RED):(n==='J'||n==='F')?NIGHT:OCEAN;
   box(x,y,w,dh-6,10,c);ftext(n+(res?(check?' · 设备':' · 同一人'):''),x+w/2,y+(dh-6)/2,mn(26,dh/2),W);
  }
  let labeltext=smooth?(q<.33?'B 和 D 都需要同一'+(check?'台设备':'个人'):'D、E 顺延一天，依然在第 5 天完成'):(q<.33?'第 2 天  ·  B 和 C 争用同一人':'C 推迟 2 天，完工日推迟 1 天');
  if(code==='18'&&slot>0)labeltext='如果第 3 天也缺人，原来的余量还够吗？';
  if(case1&&slot>2)labeltext='冲突解除后，重新核对完工日';
  label(labeltext,651,536,INK,W,25,1010,11);return true
 }
 return false
}
