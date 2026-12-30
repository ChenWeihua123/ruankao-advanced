// Read, decide, then check. All 83 diagrams run from the same Remotion clock.
// The blue bookmark carries an answer from the question to its final position.
function fieldActivity(){
 const b=part.field,t=age,design=b.design,n=chapterId;
 const A=(part.lead/clockFps)+part.q[1][0]/1000,B=part.lead/clockFps+part.q[2][0]/1000;
 const move=(a,d=.72)=>stepEase(t,a,a+d),rise=(a,d=.48)=>bounce(t,a,a+d);
 const m=move(A),v=move(B),question=t<A,solved=t>=B;
 const palette=[BLUE,SEA,'#6454ad','#ba532d'],shade=['#daf0fe','#cff3e7','#e8e4fd','#ffe2c8'];
 const unpack=(i)=>b.items[i],count=b.items.length,last=count-1;
 const w=(s,x,y,size=30,c=INK,maxw=960)=>ftext(String(s),x,y,size,c,true,'center',maxw);
 const icon=(key,x,y,s=1,tint=BLUE,rot=0)=>glyph(key,x,y,s,tint,rot);
 const marker=(x,y,scale=.78,lean=0,look=1)=>hero(x,y,scale,solved?'happy':question?'think':'bright',look,lean,solved?'wave':question?'stay':'float',0);
 const surf=(x,y,sx,sy,r=27,bg=W)=>{box(x,y+6,sx,sy,r,'#18568121');box(x,y,sx,sy,r,bg)};
 const bubbleAt=(s,x,y,sz=25,fg=INK,bg=W,width=440)=>capsule(s,x,y,sz,fg,bg,width,17,sz*1.7);
 const track=(s,x=640,y=554,sz=29,c=DEEP)=>{
  let u=move(solved?B:A,.35);
  if(!s||u<.01)return;
  local(x,y+11*(1-u),()=>capsule(s,0,0,sz,W,c,1140,30,62),1,0,u);
 };
 const roll=move(.38,4.75)+move(A,4.25)+move(B,4.6);
 landscape((n+2)%6,chapterAge*6+roll*74);
 // One van carries the successive quantities. Prices and allocations are
 // deliberately on separate lines and in different units in the same cell.
 function vogel(){
  const xs=[150,300,449,598,757,904],ys=[202,269,343,413,477];
  const cost=[[4,9,12],[5,6,8]];
  const second=idx===3,final=idx===4;
  const no1=idx>=3||idx===2&&solved,full3=final||second&&solved;
  const has=(i,j)=>i===0&&j===0?(idx>=3||idx===2&&!question?15:0):
    j===1&&final&&!question?5:i===1&&j===2&&full3?20:0;
  const chosen=idx===0?[1,4]:idx===1?(question?[1,1]:!solved?[1,5]:[1,5]):idx===2?[1,1]:second?[2,3]:[3,2];
  surf(67,164,924,349,36);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
   const x=xs[j],y=ys[i],width=j===4?150:139,height=i===1||i===2?68:55;
   let value='',size=29,color=INK,bg='#eaf4fb';
   const selectedColumn=second&&!question&&j===3;
   const selectedRow=idx===1&&!question&&i===1;
   if(!i){
    value=['元／箱','一店','二店','三店',final?'出库':'余量','行罚数'][j];size=25;
    if(final&&j===5)value='行检查';
    bg=selectedColumn?SEA:DEEP;color=W;
   }else if(!j){
    value=['','甲仓','乙仓',final?'实收':'需求',final?'费用':'列罚数'][i];
    size=25;bg=selectedRow?SEA:'#d9eafa';color=selectedRow?W:DEEP;
   }else if(i<=2&&j<=3){
    const num=cost[i-1][j-1],amt=has(i-1,j-1);
    const hl=idx===1&&i===1&&j<=2||idx===2&&i===1&&j===1||selectedColumn&&i===2;
    let grey=(j===1&&no1&&!final);
    if(amt){
     const pos=idx===2?move(A,.42):idx===3&&j===3?move(B,.42):final&&j===2?move(A,.38):1;
     box(x-width/2,y-height/2,width,height,17,grey?'#d9e6f1':'#cef2e6');
     w(num+' 元',x,y-14*pos,24,grey?'#47647d':SEA);
     alpha(pos,()=>w(amt+' 箱',x,y+15,26,DEEP));
     continue
    }
    value=num;size=34;
    bg=grey?'#e6eef2':hl?'#ffe59a':selectedColumn||selectedRow?'#cef1e5':'#edf6fc';
    if(grey)color='#748b9f';
   }else if(i===3&&j<=3){
    let r=[15,10,20][j-1],closed=(no1&&j===1)||(full3&&j===3);
    if(!final&&closed)r=0;
    value=(final&&j===2&&question?'？':r)+' 箱';size=26;
    bg=idx===0&&!question||idx===2&&j===1||selectedColumn?'#ffedbd':'#e6f2fa';
   }else if(j===4&&i<=2){
    let r=final?[20,25]:[no1?5:20,full3?5:25];
    value=(final&&question?'？':r[i-1])+' 箱';size=25;
    if(idx===0&&solved||idx===2&&i===1)bg='#ffe8ac';
   }else if(final){
    if(i===4&&j<=3){value=question?'待算':solved||j===2?[60,75,160][j-1]+' 元':'？';size=24;bg='#ffedb2'}
    else if(j===5&&i<=2){value=question?'待核':i===1?'20＝20':'25＝25';size=22;bg='#d4f6ef'}
    else if(j===4&&i===3){value=question?'？':'45 箱';size=26}
    else if(j===4&&i===4){value=solved?'295 元':'求和';size=26;bg=solved?SEA:LIGHT;color=solved?W:DEEP}
    else continue
   }else if(j===5&&i<=2||i===4&&j<=3){
    let isrow=j===5,hidden=idx===0||(idx===1&&(question||!isrow&&!solved))||(second&&question);
    if(no1&&i===4&&j===1){value='已满足';size=22}
    else if(idx===2&&solved)value='重算',size=21;
    else if(hidden)value=idx===0?'—':'？';
    else{
     value=isrow?(second?[3,2]:[5,1])[i-1]:(second?[0,3,4]:[1,3,4])[j-1];
     let focus=second?i===4&&j===3:j===5&&i===1;
     bg=focus?'#ffc955':'#f3ebd7';color=focus?INK:DARKGOLD;
    }
   }else if(i===3&&j===4){
    value=idx===0&&!solved?'合计':full3?'10 箱':no1?'30 箱':'45 箱';
    size=24;bg='#d4f2ec';color=SEA
   }else continue;
   box(x-width/2,y-height/2,width,height,16,bg);
   w(value,x,y,size,color,width-7)
  }
  // The physical shipment moves only after the viewers have chosen a cell.
  let px=xs[chosen[1]],py=ys[chosen[0]];
  if(idx===0&&question){px=xs[1]+(xs[3]-xs[1])*move(1,3.3);py=ys[3]}
  if(idx===1&&question){px=mix(xs[1],xs[2],move(1,2.4));py=ys[1]}
  if(second&&question){px=mix(xs[2],xs[3],move(2.2,2.1));py=ys[2]}
  if(second&&!question&&!solved){px=xs[3];py=ys[4]}
  if(idx===1&&!question){px=mix(xs[2],xs[5],m);py=ys[1]}
  if(idx===2&&question){px=mix(xs[4],xs[1],move(1,2.4));py=mix(ys[1],ys[3],move(1,2.4))}
  if(final&&solved){px=xs[4];py=ys[4]}
  if(!final||!question){
   let bob=2*sin(5*t);
   disk(px-52,py-17+bob,12,'#e88041');disk(px-52,py-17+bob,6,W);
  }
  const pass=idx===2?move(A+.2,1.76):idx===3?move(B+.1,2):idx===4?move(A,2):0;
  const call=idx===0?(!solved?'总数？':'45 箱'):idx===1?(!solved?'比价差':'甲行先'):idx===2?(!question?'发 15 箱':'发几箱？'):second?(!solved?'再比一次':'发 20 箱'):(!solved?'核对':'295 元');
  bubbleAt(call,1129,211,27,INK,solved?'#ffe694':W,229);
  let x=1127+sin(pass*TAU-PI*.5)*24+8*sin(t*1.4);
  oval(x,479,84,9,'#2138632d');
  marker(x,327-9*sin(pass*PI),.78,-.09*sin(pass*PI),-1);
  local(x,432,()=>{
   box(-72,-32,95,57,10,'#ef9943');box(-72,-32,95,49,10,GOLD);
   box(-36,-32,22,21,3,'#ffe7ae');
   box(23,-20,45,44,10,BLUE);box(31,-13,26,16,4,'#b6e8f9');
   disk(62,13,5,'#f9eea3');box(-74,18,147,13,5,DEEP);
   for(const p of [-46,44]){disk(p,30,16,INK);disk(p,30,8,LIGHT);disk(p+4*sin(t*4),30+4*cos(t*4),3,BLUE)}
  },1,.018*sin(t*3.4))
 }
 // One icon story for each path. Group labels remain meaningful when watched without sound.
 const symbols=[
 [],['手信机','','问量对'],['网邮机','','','险温锁'],['向工查','表签钟',''],
 ['','','钟检锁'],['表链票','人票人','票时对否','图链数'],['校工手','表册历','旗组档'],
 ['钱机量','','光查检印'],['表量印','印对否时','档检信'],['','光奖险对','检印表'],
 [],['','','量钱期','钱时险'],['','险图工温','检表查','书查工钱'],
 ['','','雨奖','组标问信'],['','机组信册','信组检'],['温脑坏','险盾钱','感盾查表','脑量锁'],
 ['期历表','','工奖检'],['印钟法','问对旗','人查检'],['','人组查','钟机历盾'],
 ['机数表','表印档',''],['卡钱书','法机数',''],[],['表表队','书工人钱','量组检'],
 ['组报册标','书检光','图钱店信'],['法否查','表章挡法','印表法','光工图']
 ];
 function symbolAt(i){
  return (symbols[n]?.[idx]||'')[i]||semantic(unpack(i).join(''));
 }
 const timed=(i,total=count)=>i===0?.31:i===total-1?B:A+(i-1)*1.68;
 function courierLine(){
   const er=design==='relation',fan=design==='fan',step=design==='stairs';
   const xs=count===4?[178,486,794,1102]:count===3?[235,640,1045]:[365,915];
   const yy=i=>step?362-30*i:329;
   const base=yy(0);
   const pair=er&&n===5;
   let px=xs[0],py=base-108;
   for(let i=0;i<last;i++){
     let x=xs[i],X=xs[i+1],y=yy(i),Y=yy(i+1);
     let d=timed(i+1),k=move(d-.4,1.26);
     px+=(X-x)*k;py+=(Y-y)*k-32*sin(k*PI);
     if(fan){
      for(let di of [-1,0,1]){
       let ry=i===0?y:y+di*44,ny=i===0?Y+di*44:Y;
       line(x,ry,X,ny,'#bbd4df',8);
       arrow(x+70,mix(ry,ny,.17),X-76,mix(ry,ny,.81),di?TEAL:BLUE,7,16,move(d-.6,1.36));
       const u=wrapN(t*.44-di*.26,1);
       local(mix(x,X,u),mix(ry,ny,u),()=>box(-11,-9,22,18,5,GOLD));
      }
     }else{
      const p=timed(i+1)-.45;
      let sec=move(p,.84);
      line(x,y,X,Y,'#bfdae6',16);
      if(pair){
       line(x,y,mix(x,X,sec),mix(y,Y,sec),BLUE,11);
       bubbleAt(i===0?'1':'N',mix(x,X,.5),y-36,28,DEEP,W,98)
     }else if(er||n===16||n===3||n===18||n===24){
       // A shared assignment connects roles. There is no precedence constraint.
       for(let k=0;k<4;k++)disk(x+(.23+.18*k)*(X-x),y,7,k/4<sec?BLUE:W)
      }else{
       arrow(x+66,y,X-82,Y,SEA,9,19,sec);
       let u=wrapN(t*.35-.4*i,1);
       if(sec>0)disk(mix(x,X,u*sec),mix(y,Y,u*sec),9,GOLD)
      }
     }
   }
   for(let i=0;i<count;i++){
     let x=xs[i],y=yy(i),u=rise(.11+i*.22,.67),go=move(timed(i),.56);
     const [title,note]=unpack(i),width=count===4?296:380;
     let tint=palette[i],show=!(n===11&&idx===0)&&t>=timed(i)||solved;
     if(go>.01)disk(x,y,68+3*sin(2*t-i),shade[i]);
     local(x,y,()=>{
       disk(0,0,59,W);
       icon(symbolAt(i),0,0,.72,tint,.032*sin(2.37*t+i))
     },.93+.07*u,0,u);
     const up=step?y+87:422;
     bubbleAt(title,x,up,28,go>.44?W:INK,go>.44?tint:W,width-5);
     const leave=n===11&&idx===0||n===10&&idx===2;
     const open=show||leave||[6,16].includes(n)&&idx===2&&i===0;
     local(x,up+51,()=>{
         if(open)bubbleAt(note,0,0,24,DEEP,'#ffffffed',width);
         else{box(-45,-18,90,36,18,'#ffffffb6');for(let j=-1;j<=1;j++)disk(j*18,0,5,'#6499b8')}
     });
   }
   if(n===11&&idx===0&&t>=A){
      bubbleAt('第 2 月末',840,443,23,DEEP,W,165);
      dash(843,175,843,404,DEEP,3,[8,10],-t*6)
   }
   if(step){
    marker(px,py-9,.51,-.08,1);
   }else marker(px,py-.4,.62,-.064*sin(t*2),px<640?1:-1);
 }
 function classify(){
   const keys=b.items.map(c=>c[0]),notes=b.items.map(c=>c[1]),rows=keys.length;
   let y0=rows===4?196:rows===3?221:256,gap=rows===4?89:rows===3?111:143,h=rows===4?74:87;

   const starts=keys.map((_,i)=>i===last?B:i?A+(i-1)*1.70:A);
   if(rows===4){starts[1]=A+1.35;starts[2]=A+2.84}
   if(rows===3)starts[1]=A+2;
   if(n===7||n===18)starts[0]=.28,starts[1]=1.56;
   if(n===1)starts[0]=A,starts[1]=A+2.20;
   if(n===3)starts[0]=.36,starts[1]=A;
   if(n===16||n===20||n===22)starts.forEach((_,i)=>starts[i]=.44+i*.89);
   if(n===15&&idx===1)starts[2]=.30;
   if(n===11&&idx===3)starts[0]=.24;
   const left=297,linex=742;
   // The stamp walks down the three shelves. A row unfolds into evidence in place.
   let focus=question?mn(last,Math.floor(move(.5,4.3)*rows)):solved?last:mn(last-1,Math.floor((t-A)*.53));
   let yp=y0+gap*(question?move(.44,4.72)*last:last*(1-m)+m*move(A+1,3.86)*mx(0,last-1)+v);
   let k=move(.22,.6);

   line(234,y0,234,y0+gap*last,'#bed5de',14);
   line(234,y0,234,yp,POOL,12);
   for(let i=0;i<rows;i++){
     let cy=y0+i*gap,p=move(.07+i*.12,.49),r=move(starts[i],.53),sel=focus===i,tint=palette[i];
     let name=keys[i],note=notes[i];
     if(solved&&n===22&&idx===0&&i<2)note=i?'4 ÷ 80 ＝ 5%':'20 ÷ 100 ＝ 20%';
     if(solved&&n===20&&idx===1&&i===2)note='暂缓 · 超出预算';
     // In identification questions, present the observation first and reveal its term.
     if(n===5&&idx===3||n===13||n===24&&idx===3||n===23&&idx===2)[name,note]=[note,name];
     let rr=sel?29:23;
     disk(234,cy,rr,sel?tint:W);w(i+1,234,cy,26,sel?W:DEEP,36);
     local(22*(1-p),cy,()=>{
       surf(left,-h/2,437,h,22,sel?shade[i]:W);
       disk(351,0,h*.385,'#ecf6fa');
       icon(symbolAt(i),351,0,rows===4?.44:.51,tint,.035*sin(t*2.7+i));
       w(name,553,0,29,INK,310);
       const X=831;
       line(linex,0,X,0,'#ffffffac',9);
       arrow(linex,0,X,0,tint,7,14,r);
       box(X+14,-h/2,377,h,22,'#ffffffc7');
       if(r<1)alpha(1-r,()=>{
        for(let j=-1;j<2;j++)disk(1032+j*21,0,5+.65*sin(t*4-j),tint)
       });
       clip(X+14,-h/2,377*r,h,22,()=>{
         box(X+14,-h/2,377,h,22,tint);
         if(r>.32)fitLines(note,1034,0,350,h-11,28,W,true,'center',1.20,2)
       });
     },1,0,p)
   }
   const act=sin(t*2.2)*.04;
   marker(111,clamp(yp,243,423),.88,-act,1);
 }
 function divide(){
   const special=n===5&&idx===2;
   const premise=special?2:1,branchCount=count-premise;
   let x0=special?191:281,hub=special?469:448,edge=special?680:627;
   let center=336,dy=branchCount===3?118:164;
   let boxW=special?236:314;
   function origin(x,i){
    const [label,note]=unpack(i);
    surf(x-boxW/2,278,boxW,135,26);
    bubbleAt(label,x,315,29,W,DEEP,boxW-15);
    w(note,x,374,25,DEEP,boxW-21);
   }
   if(special){
     arrow(304,338,350,338,SEA,7,13,move(.3,1.3));
     origin(x0,0);origin(hub,1)
   }else origin(x0,0);
   if(!special)line(x0+boxW/2-1,center,hub+48,center,BLUE,9);
   for(let i=0;i<branchCount;i++){
     const index=i+premise,y=center+(i-(branchCount-1)*.5)*dy;
     let [course,action]=unpack(index);
     const begin=i===branchCount-1?B:A+2.15*i,done=move(begin,.68);
     const tint=palette[(index)%4];

     // The question is visible at each destination, the answer only after time to decide.
     const sx=special?hub+boxW/2:hub+48;
     bez(sx,center,(sx+edge)*.5,center,(sx+edge)*.5,y,edge+24,y,'#bed9e5',11);
     alpha(done,()=>bez(sx,center,(sx+edge)*.5,center,(sx+edge)*.5,y,edge+24,y,tint,10));
     if(done>.02){
       let p=wrapN((t-begin)*.60,1);
       let [xx,yy]=bezpoint(sx,center,(sx+edge)*.5,center,(sx+edge)*.5,y,edge+24,y,p);
       disk(xx,yy,8,GOLD);
     }
     surf(edge,y-50,1231-edge,100,26,W);
     disk(edge+57,y,38,shade[index]);icon(symbolAt(index),edge+57,y,.53,tint,.05*sin(t*1.9));
     w(course,edge+207,y,28,INK,208);
     if(done<.98)alpha(1-done,()=>w('？',edge+417,y,36,BLUE,88));
     let width=1231-edge-316;
     alpha(done,()=>{
        const xx=edge+309+width/2,sz=28;
        box(edge+309,y-41,width,82,21,tint);
        fitLines(action,xx,y,width-11,70,sz,W,true,'center',1.18,2)
     });
   }
   let jump=move(A-.42,1.3)+move(B-.42,1.56);
   marker((special?x0:239)+jump*(special?145:78),210-11*sin(PI*jump),.58,.08*sin(t*2),1)
 }
 function timing(){
    const rho=n===4&&idx===1?1:0;
    const xs=[195,n===4?560:n===19?724:674,1090],y=364;
    const lo=rho?1:n===4?1:0,hi=rho?0:n===4?2:1;
    surf(77,275,1126,213,36);
    line(xs[0],y,rho?xs[1]:xs[2],y,LIGHT,18);
    const nowx=mix(xs[lo],xs[hi],rho?m:move(.53,4.98));
    line(xs[lo],y,nowx,y,rho?'#bc5634':BLUE,16);
    for(let i=0;i<3;i++){
     let [lab,note]=unpack(i);
     const x=xs[i],tint=palette[i];
     const later=i===2&&((n===3||rho)&&!solved);
     bubbleAt(later?'？':lab,x,313,31,tint,W,229);
     local(x,y,()=>{disk(0,0,21,tint);disk(0,0,9,W)},1+.12*sin(t*3+i));
     if(rho&&i===2)alpha(v,()=>bubbleAt(note,x-34,429,24,W,tint,295));
     else if(!later)bubbleAt(note,x,429,25,W,tint,i===0?315:338)
    }
    const mid=n===3?'下单早于查询':n===19?'备份后新增 4 笔':rho?'向前查 15 分钟':'向后算 20 分钟';
    if(!question)bubbleAt(mid,rho?639:n===4?785:n===19?455:441,240,23,W,SEA,300);
    let q=question?nowx:mix(xs[hi],xs[2],v);
    if(rho)q=mix(xs[lo],xs[hi],m);
    if(n===4&&!rho)q=nowx;
    const extra=question&&rho?sin(t)*10:0;
    marker(q+extra,209,.55,rho?-.09:.09,rho?-1:1);
 }
 function barsFigure(){
    const pareto=design==='pareto',earned=n===11;
    const values=pareto?[48,32,15,5]:earned?[80,60,70]:n===13?[30,42,31]:n===16?[1,1.2,.2]:[8,5,3];
    let max=mx(...values);
    const nums=pareto?['48 次','32 次','15 次','5 次']:earned?['80 万','60 万','70 万']:n===16?['1 万元','1.2 万元','0.2 万元']:n===13?['30 单','42 单','31 单']:['8 天','5 天','少算 3 天'];
    const y=429;
    let xs=count===4?[309,523,737,951]:[314,608,902],acc=0,heights=[];
    surf(91,168,1100,333,30);
    line(147,y,1140,y,STEEL,5);
    if(pareto)for(let j=0;j<3;j++){
      let yy=y-110*(j);
      dash(182,yy,1030,yy,LIGHT,2);
      w(['0%','50%','100%'][j],1106,yy,22,SEA,96)
    }
    for(let i=0;i<values.length;i++){
      let x=xs[i],v0=values[i],height=pareto?v0*2.2:v0*190/max;
      let begin=earned&&i===1?A:n===16&&i>0||n===20&&i===2?A+.66*i:.22+.59*i;
      let p=move(begin,.92),width=pareto?130:161,h=p*height,tint=palette[i];
      box(x-width/2,y-h,width,h,12,tint);
      if(pareto&&i===0){if(h>67)w(nums[i],x,y-h+41,29,W,190)}
      else if(p>.1)w(nums[i],x,y-h-29,29,INK,190);
      else w('？',x,y-45,38,BLUE);
      w(unpack(i)[0],x,465,26,DEEP,211);
      if(pareto){
        acc+=v0;heights.push(y-2.2*acc);
        let sec=i===0?A:i===1?A+2.08:B+(i-2)*1.35;
        let r=move(sec,.69);
        if(i&&r)line(xs[i-1],heights[i-1],mix(xs[i-1],x,r),mix(heights[i-1],heights[i],r),SEA,7);
        if(r>.3){
         disk(x,heights[i],13,GOLD);disk(x,heights[i],7,SEA);
         if(i===1||i===3)bubbleAt(acc+'%',x+26,heights[i]-41,23,W,SEA,119)
        }
      }
    }
    if(earned&&!question){
     const from=xs[1],direction=solved?-1:1;
     dash(from+direction*81,y-60*190/max,from+direction*210,y-60*190/max,SEA,3);
     if(!solved)bubbleAt('EV − AC',755,214,25,W,SEA,207);
     else bubbleAt('EV − PV',460,202,25,W,SEA,207)
    }
    if(pareto)marker(161,237,.62,.07,1);
    else marker(1084,mix(351,245,m)+44*v,.76,-.1,-1);
 }
 function blocksFigure(){
    if(n===1){
     const xs=[180,310,440,570,700,830,960,1090];
     for(let i=0;i<8;i++){
       const x=xs[i],gone=i<4?m:i===6?0:v;
       let final=i===6&&solved;
       const col=i<4?DEEP:SEA;
       local(x,348+23*gone,()=>{
         box(-57,-41,114,95,10,final?'#f4a43b':col);
         poly([-65,-35,0,-75,65,-35],final?GOLD:BLUE);
         box(-37,-15,74,69,9,W);
         w(i<4?'西'+(i+1):'东'+(i-3),0,16,26,col,67);
       },1-.09*gone,0,1-.71*gone)
     }
     const x=249+m*646+v*65;
     marker(x,212,.58,.06,1);
     bubbleAt((question?8:solved?1:4)+' 间候选冷库',640,461,31,W,DEEP,370);return
    }
    if(n===9){
     const pos=[121,744,1004],sizes=[614,250,154];
     surf(80,253,1120,218,34);
     for(let i=0;i<3;i++){
      let x=pos[i],width=sizes[i],p=move(i===2?A:.17+.66*i,.91);
      box(x,308,width,81,23,shade[i]);
      box(x,308,width*p,81,23,palette[i]);
      w(p>.48?unpack(i)[0]:'？',x+width/2,348,28,p>.48?W:DEEP,width-6)
     }
     bubbleAt(solved?'合计 100 人时':'工作包共 100 人时',640,428,27,INK,W,318);
     marker(228+680*move(.18,4.3)+154*m,216,.68,.065,1);
     return
    }
    // Parallel factors of a multiplication are grouped, without implying a time dependency.
    let xs=[234,620,1035];
    for(let i=0;i<3;i++){
     let [num,cap]=unpack(i);
     if(i)w(['','×','＝'][i],(xs[i-1]+xs[i])/2,365,54,DEEP,88);
     surf(xs[i]-160,294,320,158,28);
     w(i===2&&!solved?'？':num,xs[i],338,32,palette[i],287);
     w(i===1&&!question?'共 60 万分钟':i===1?'每人次':cap,xs[i],405,24,INK,290)
    }
    marker(251+365*m+434*v,221,.64,.054,1);
 }
 function successors(){
    const X=j=>110+136*j;
    const ends=[6,5],names=['丙','丁'];
    // Both activities are direct successors of 甲. No link from 丙 to 丁.
    surf(69,165,1142,342,32);
    for(let j=0;j<=7;j++){
     w(j,X(j),474,23,DEEP,60);dash(X(j),225,X(j),451,LIGHT,2)
    }
    let distance=224*move(.65,2.2)+312*move(2.96,2.14);
    marker(X(0)+distance,266,.56,.075,1);
    box(X(0),316,X(4)-X(0),58,16,BLUE);
    w('甲　最早完成时点 4',X(2),344,29,W,463);
    for(let j=0;j<2;j++){
     const y=j===0?260:400,x=X(ends[j]);
     const hue=j===0?SEA:palette[2],a=X(4);
     line(a,345,a,y,hue,6);
     dash(a,y,x,y,hue,5,[12,15],-t*24);
     box(x,y-29,180,58,15,hue);
     w(names[j]+'　'+ends[j]+' 开始',x+90,y,26,W,172);
     if(!question)bubbleAt(['2 天','1 天'][j],(a+x)/2,y-37,22,DEEP,shade[j+1],110);
     if(solved&&j)arrow(a+5,y+39,x-8,y+39,ORANGE,8,13,v);
     if(!solved)disk(mix(a,x,wrapN(t*.4+j*.3,1)),y,8,GOLD)
    }
    if(solved)bubbleAt('丁先受影响',X(3),206,26,DEEP,APRICOT,276);
 }
 function network(){
   if(n===20){
    const sign=([[name,note],x,y,key,col])=>{
     surf(x-176,y-64,352,128);
     icon(key,x-107,y,.75,col);
     w(name,x+54,y-23,30,col,210);w(note,x+49,y+28,23,INK,244);
    }
    for(let i=0;i<2;i++){
     let y=244+i*194;
     sign([b.items[i],258,y,i?'钱':'卡',palette[i]]);
     let p=move(A+i*.71,1.49);
     line(435,y,735,344,'#c7dce7',17);
     arrow(435,y,735,344,palette[i],10,21,p);
     if(p>0){let q=p*wrapN(t*.52+i*.26,1);disk(mix(435,735,q),mix(y,344,q),11,GOLD)}
    }
    if(!solved){surf(754,280,375,127);w('还要重新办证？',941,344,32,DEEP)}
    else sign([b.items[2],953,344,'书',SEA]);
    marker(599+138*m+175*v,231-28*sin(v*PI),.67,-.06,1);return
   }
   const insert=idx===3;
   const extra=insert?question?0:solved?3:t<A+2.35?1:2:0;
   const join=mx(4+extra,6);
   const f=4+extra,cp=f>6?0:f<6?1:2;
   const X=x=>180+87*x;
   const a=extra?move(extra===3?B:extra===2?A+2.35:A,.77):0;
   let extension=extra?extra-1+a:0;
   let meet=mx(4+extension,6),begin=move(.43,3.94);
   surf(54,162,1172,351,35);
   for(let i=0;i<=10;i++){
     w(i,X(i),475,24,DEEP,78);dash(X(i),213,X(i),451,'#e3eef5',2)
   }
   w('时点',111,475,22,STEEL,86);
   let focus=!question||insert;
   line(X(0),274,X(0),403,LIGHT,10);
   line(X(4+extension),274,X(meet),274,LIGHT,12);
   line(X(6),403,X(meet),403,LIGHT,12);
   let cx=X(meet);
   if(focus){
     arrow(cx,274,cx,332,DEEP,6,13,m);
     arrow(cx,403,cx,345,DEEP,6,13,m);
     disk(cx,338,12,GOLD)
   }
   function band(label,from,num,y,p,tint){
      const x=X(from)+3,ww=num*87-6;
      box(x,y-27,ww,55,18,shade[0]);box(x,y-27,ww*p,55,18,tint);
      if(p>.53)w(label,x+ww/2,y,27,W,ww-13);
   }
   band('甲 · 4 天',0,4,274,clamp(begin*1.5),focus&&cp!==1?SEA:BLUE);
   band('乙 · 6 天',0,6,403,begin,focus&&cp!==0?SEA:BLUE);
   if(extension>.06)band('＋'+extra,4,extension,274,1,ORANGE);
   if(focus)band('丙 · 3 天',meet,3,338,insert?1:m,SEA);
   else bubbleAt('丙 · 3 天，等谁？',908,338,28,DEEP,LIGHT,330);
   if(!question){
     const call=insert?'会合 '+join+'　完工 '+(join+3):solved?'逆推　9 − 3 ＝ 6':'正推　取较大值 6';
      bubbleAt(call,995,214,26,W,SEA,341)
   }
   marker(X(0)+87*mn(6*begin,meet)+87*mx(0,meet-6),203,.43,.032,1)
 }
 function six(){
    surf(203,198,822,298,36);
    const values=['ES　0','工期　4','EF　4','LS　2','总时差　2','LF　6'];
    const titles=['最早开始','持续时间','最早完成','最迟开始','最迟开始减最早开始','最迟完成'];
    const order=[.26,.42,1.02,A+1.11,A+2.76,1.57];
    for(let i=0;i<6;i++){
     let x=354+i%3*263,y=i<3?273:414;
     let reveal=move(order[i],.59);
     box(x-126,y-63,252,126,22,shade[i<3?0:1]);
     w(titles[i],x,y-30,22,STEEL,241);
     w(reveal>.37?values[i]:'？',x,y+18,35,i<3?DEEP:SEA,225)
    }
    if(solved)bubbleAt('自由时差　FF ＝ 6 − 4 ＝ 2',642,186,23,W,SEA,430);
    if(!question&&t<B)arrow(869,344,355,344,SEA,5,13,move(A,1.25));
    marker(1128,339-63*m+84*v,.82,-.08,-1)
 }
 function sigma(){
    surf(80,169,1125,333,35);
    const x=v=>194+v*67,y=v=>438-166*Math.exp(-.5*((v-6)/2)**2);
    let end=move(B,1.28)*8;
    let points=[x(0),438];
    for(let j=0;j<=140;j++){let v=j*.1;if(v<=end)points.push(x(v),y(v))}
    points.push(x(end),438);if(end>.1)poly(points,'#b7eee3');
    for(let j=0;j<140;j++){let v=j*.1;line(x(v),y(v),x(v+.1),y(v+.1),BLUE,5)}
    line(x(0),438,x(14),438,DEEP,3);
    for(let j=0;j<=14;j+=2){
     w(j,x(j),470,23,DEEP,70);
     if(j===6||j===8){
      dash(x(j),y(j),x(j),438,j===8?SEA:BLUE,4);
      disk(x(j),y(j),11,j===8?SEA:GOLD);
     }
    }
    if(!question){
      bubbleAt('期望  (2 ＋ 4 × 5 ＋ 14) ÷ 6 ＝ 6',405,211,24,DEEP,LIGHT,584);
      bubbleAt('标准差  (14 − 2) ÷ 6 ＝ 2',896,211,24,SEA,AQUA,451);
      if(solved)bubbleAt('约 84.1%',517,390,27,W,SEA,228);
    }else bubbleAt('单项 PERT 估计',640,211,25,DEEP,LIGHT,404);
    marker(263+19*sin(2*t),327,.67,.07,1)
 }
 function roster(){
   const x=d=>393+d*125;
   surf(86,166,1100,339,29);
   for(let i=0;i<4;i++){
     w('第 '+(i+1)+' 天',x(i)+60,204,24,STEEL,110);
     let cy=258+62*i,p=move(i===3?B:.17+i*.51,1.21);
     if(i<3||solved){
       bubbleAt('同事 '+(i+1),254,cy,24,W,palette[i],185);
       const width=369*p;
       box(x(0),cy-26,width,52,19,palette[i]);
       if(width>200)w(unpack(i)[0]+'　连续 3 天',x(0)+184,cy,25,W,333)
     }else{
       w('任务四',251,cy,26,INK,220);
       if(!question){
        arrow(x(3)+61,cy,x(5)+40,cy,'#b85431',6,14,m);
        w('？',x(3)+55,cy,26,RED,120);
        bubbleAt('只剩 1 天',x(1)+32,cy,25,W,'#ae5137',261)
       }else bubbleAt('谁还能接？',x(1)+86,cy,25,DEEP,LIGHT,325);
     }
     if(i<3||solved)box(x(3)+3,cy-26,112,52,15,'#e2f1f7');
   }
   for(let i=1;i<4;i++)dash(x(i),224,x(i),484,'#ffffff9f',3);
   if(!question&&!solved)dash(x(4)+4,218,x(4)+4,478,'#c05332',4);
   marker(1035,314+40*m-75*v,.81,-.06,-1)
 }
 function mesh(){
   const dot=(i)=>i===5?[811,233]:i===6?[811,431]:[364+172*cos(-PI/2+TAU*i/5),340+147*sin(-PI/2+TAU*i/5)];
   for(let i=0;i<7;i++)for(let j=i+1;j<7;j++){
     let [x,y]=dot(i),[X,Y]=dot(j),isLast=i===5&&j===6;
     let r=move(isLast?B:j<5?.15+(i+j)*.1:A+i*.46+(j-5)*.19,.82);
     if(!r)continue;
     line(x,y,mix(x,X,r),mix(y,Y,r),isLast?'#d86735':j<5?'#72a0c4':SEA,isLast?12:j<5?6:4);
     if(j>=5&&r<1)disk(mix(x,X,r),mix(y,Y,r),9,GOLD);
   }
   for(let i=0;i<7;i++){
    let [x,y]=dot(i);
    let tint=i<5?DEEP:SEA;
    disk(x,y,39,W);disk(x,y,32,tint);w(i<5?i+1:i===5?'甲':'乙',x,y,29,W,54)
   }
   let list=[['组内',10],['各连 5 人',question?'？':10],['两人之间',solved?1:'？']];
   for(let i=0;i<3;i++)bubbleAt(list[i][0]+'　'+list[i][1],1044,348+i*59,25,INK,i===2&&solved?'#ffe594':W,286);
   marker(1044,236,.77,-.06,-1)
 }
 function packetFlow(){
    const x=[284,636,988];
    surf(106,247,1068,240,32);
    line(201,353,1077,353,'#e2f1f7',23);
    line(201,353,284+704*v,353,TEAL,12);
    for(let i=0;i<3;i++){
      let deficit=i===1&&question;
      let current=y=>{icon('信',x[i],y,.98,deficit?RED:i===1?SEA:BLUE);bubbleAt('第 '+(i+1)+' 段',x[i],282,24,W,deficit?'#ba532d':DEEP,260)};
      if(deficit){
        box(x[i]-96,311,192,78,18,APRICOT);
        bubbleAt('第 2 段',x[i],282,24,W,'#ba532d',260);
        w('丢失',x[i],349,31,'#ae521f')
      }else if(i===1){
        let y=353-142*(1-m);
        if(m>.96)current(y);else icon('信',636,y,.92,SEA);
      }else current(353);
      w(i===1?(question?'等待重传':solved?'已补齐':'重传到达'):i===2?(solved?'按序交付':'先缓存'):'已收到',x[i],437,28,DEEP,248)
    }
    marker(257+698*v,201,.49,.03,1)
 }
 function board(){
   if(design==='vogel')return vogel();
   if(design==='clock')return timing();
   if(n===10&&idx===2)return successors();
   if(design==='fork')return divide();
   if(design==='compare')return classify();
   if(design==='mesh')return mesh();
   if(design==='branch')return network();
   if(design==='six')return six();
   if(design==='schedule')return roster();
   if(design==='sigma')return sigma();
   if(design==='packet')return packetFlow();
   if(design==='bars'||design==='pareto')return barsFigure();
   if(design==='bits')return blocksFigure();
   return courierLine();
 }
 board();
 setHeader(part.h,solved?b.reason:b.setup,part.c,idx+1);
 mark(58,52,.87);w('考点加练',137,52,25,DEEP,112);
 bubbleAt((idx+1)+' ／ '+stepCount,113,105,22,DEEP,'#ffffffee',154);
 const stageWord=question?'先想一想':solved?'核对结果':'跟着拆解';
 bubbleAt(stageWord,1171,112,22,question?DEEP:W,question?W:solved?SEA:BLUE,181);
 if(question){
  const p=ramp(t,.58,A);
  const sec=clamp(ceil(A-t),1,5);
  let x=364,y=552;
  box(x,y-6,552,14,7,'#ffffffec');box(x,y-6,552*(1-p),14,7,BLUE);
  disk(x+552*(1-p),y,12,GOLD);
  bubbleAt('先试 '+sec+' 秒',258,y,24,DEEP,W,178);
  bubbleAt('可暂停',1018,y,23,DEEP,W,177);
 }else track(solved?b.result:b.reason,640,554,29,solved?SEA:DEEP);
}
