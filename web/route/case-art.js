'use strict';
/* 按问题内容画出右侧随小约移动的道具。共同的角色、镜头和全景由 movie.js 绘制。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.CaseArt=make
})(typeof window==='undefined'?globalThis:window,function({
  R,C,E,poly,group,end,rod,arrow,txt,tick,star,miniNote,formula,matrix,frameSheet,
  book,parcel,person,gearTruck,sheet,coin,stack,terminal,wheelClock,cog,pin,loupe,badge,shadow,
  clamp,pulse,spring,mix,span,ease,ink,deep,steel,water,blue,white,butter,orange,coral,green,leaf,mint,teal,violet,pale
}){
  const {sin,cos,PI,abs,round,min,max}=Math,sky='#DBF1FB',peach='#FFE6BD',navy='#173A60';
  const hue=[blue,teal,violet,'#BC5A26',deep];
  const num=s=>Number(s.replace('−','-'));
  const line=(label,y=113,bg=deep,g=1,w=421)=>{
    if(g<=0)return;
    group(0,y+7*(1-g),.96+.04*g,0,.96+.04*g,g);
    miniNote(0,0,label,31,white,bg,w);end()
  };
  function tab(x,y,w,h,label,bg=blue,fg=white,size=31){
    R(x-w/2,y-h/2,w,h,min(17,h*.45),bg);
    txt(label,x,y-1,size,fg,true,w-14)
  }
  function pop(x,y,k,draw){
    if(k<.007)return;
    const a=.85+.15*spring(k);
    group(x,y+16*(1-k),a,0,a,k);draw();end()
  }
  function peopleAt(x,y,n,step,k,p){
    const count=min(10,n);
    for(let i=0;i<count;i++){
      const g=span(p,i*.033,i*.033+.28);
      if(g<=.01)continue;
      const col=i%5,row=~~(i/5),u=x+(col-(min(5,n-5*row)-1)*.5)*step;
      group(u-13*(1-g),y+(row-(count>5?.5:0))*93,k,0,k,g);
      person(0,0,1,i,g*.36+.1,1-g);end()
    }
  }
  function crowd([v,w],p){
    const n=num(v),m=num(w);
    frameSheet();
    peopleAt(0,n>5?20:45,n,83,n>1?.58:.98,p);
    line(n+' 人 × '+m+' 分 = '+(m*n)+' 人分钟',113,deep,span(p,.39,.69));
  }
  function fleet([v,w,r],p,t){
    const n=num(v),m=num(w),q=span(p,.05,.82);
    for(let i=1;i>=0;i--){
      const run=i<n;
      const x=run?-102+(q-.64)*101:-158,y=-92+i*106;
      if(!run){group(0,0,1,0,1,.47)}
      gearTruck(x,y,.55,t,run?6:0,1);
      if(!run)end();
      tab(121,y,204,59,run?'运 '+m+' 箱':'缺司机',run?teal:peach,run?white:ink)
    }
    line('本趟可送 '+r+' 箱',116,deep,span(p,.53,.83))
  }
  function fork([source,a,b],p){
    frameSheet();tab(-128,-9,208,80,source,blue);
    rod(-3,-9,27,-9,8,deep);rod(27,-80,27,65,7,deep);
    for(const [i,text] of [a,b].entries()){
      const t=i?65:-80,k=span(p,.09+i*.28,.39+i*.28);
      arrow(27,t,66,t,8,deep,k);
      pop(149,t,k,()=>tab(0,0,157,74,text,i?teal:violet))
    }
  }
  function steps(items,p){
    const n=items.length,step=min(176,484/n),x0=-step*(n-1)/2;
    frameSheet();
    items.forEach((text,i)=>{
      const x=x0+step*i,v=span(p,i*.45/n,.35+i*.45/n);
      if(i)arrow(x-step*.65,-42,x-step*.35,-42,6,steel,v);
      pop(x,-45,v,()=>{
        C(0,0,33,hue[i]);txt(i+1,0,-1,33,white,true,60);
        tab(0,98,step-7,61,text,pale,deep,30)
      })
    })
  }
  function bars([a,av,b,bv,unit],p){
    const ns=[num(av),num(bv)],hi=max(...ns,.01);
    frameSheet();
    [a,b].forEach((label,i)=>{
      const y=i?48:-84,v=span(p,.05+i*.27,.52+i*.27);
      txt(label,-115,y-3,33,ink,true,203);
      txt([av,bv][i]+' '+unit,112,y-3,34,hue[i],true,201);
      R(-207,y+28,414,34,16,pale);R(-207,y+28,414*v*ns[i]/hi,34,16,hue[i])
    })
  }
  function dates([start,stop,note],p){
    const q=span(p,.04,.75);
    frameSheet();
    rod(-153,5,153,5,13,pale);
    arrow(-153,5,153,5,10,blue,q);
    for(const [i,time]of [start,stop].entries()){
      const x=-130+260*i,k=i?.28+.72*span(p,.38,.71):1;
      group(x,-66,1,0,1,k);
      tab(0,0,208,82,time,i?teal:blue);
      C(0,71,15,i?teal:blue);C(0,71,6,white);end()
    }
    C(-130+260*q,5,12,orange);
    line(note,93,deep,span(p,.37,.74))
  }
  function ratio([av,bv,word],p){
    const a=num(av),b=num(bv),q=span(p,.04,.76);
    frameSheet();
    const portion=clamp(a/b);
    const count=b>0&&b<=12&&Number.isInteger(b)&&Number.isInteger(a)?b:20;
    const x=402/count;
    for(let i=0;i<count;i++){
      const y=clamp(portion*q*count-i),left=-201+i*x;
      R(left,-17,x-3,49,6,pale);R(left,32-49*y,x-3,49*y,6,teal)
    }
    txt(word+' '+av+' / '+bv,0,-81,38,ink,true,414);
    line(round(10000*a/b)/100+'%',101,blue,span(p,.49,.78))
  }
  function stations(values,p){
    frameSheet();
    for(const [i,v]of values.entries()){
      const k=span(p,i*.13,.38+i*.13),x=-152+i*152;
      tab(x,-98,128,50,['甲馆','乙馆','丙馆'][i],hue[i]);
      for(let j=0;j<num(v);j++){
        const u=clamp(k*num(v)-j);
        if(u<.01)continue;
        const y=66-45*(j>>1);
        person(x+(j%2===0?-24:24),y,.29*u,i+j,.31)
      }
      txt(v+' 人',x,100,32,ink,true,126)
    }
  }
  function balance(values,p){
    const scale=94/max(...values.map(n=>abs(num(n))),.1),n=values.length,step=441/n;
    frameSheet();
    rod(-221,-22,221,-22,4,steel);
    for(const [i,v]of values.entries()){
      const x=(i-(n-1)/2)*step,up=num(v)>=0,col=up?teal:coral;
      const f=span(p,i*.46/n,.38+i*.46/n),h=scale*num(v)*f;
      R(x-step*.295,min(-22,-22-h),step*.59,abs(h),10,col);
      if(f>.2)txt(v,x,-22-h+(up?-22:22),30,ink,true,step-6);
      txt(i===0?'期初':'第 '+i+' 年',x,123,26,deep,true,step-4)
    }
  }
  function equation(values,p){
    const count=values.length,step=count===4?73:89;
    values.forEach((v,i)=>{
      const q=span(p,i*.5/count,.3+i*.5/count),last=i===count-1;
      const y=(i-(count-1)/2)*step;
      const text=(last&&q<.08)?'？':v;
      group(24*(1-q),y,1,0,1,.34+.66*q);
      miniNote(0,0,text,count===4?33:37,last?white:ink,last?blue:white,460);end()
    })
  }
  function tree([top,a,b],p){
    const q=span(p,.09,.4);
    frameSheet();
    tab(0,-98,312,75,top);
    rod(0,-58,0,-10,9,deep);
    for(const [i,word]of [a,b].entries()){
      const g=span(p,.09+i*.23,.42+i*.23),x=i?114:-114;
      rod(0,-10,x*g,-10,8,deep);arrow(x,-7,x,38,8,deep,g);
      pop(x,82,g,()=>tab(0,0,207,75,word,i?teal:violet))
    }
  }
  function uml([type,specific,base],p){
    const dash=['依赖','实现'].includes(type),triangle=['泛化','实现'].includes(type),q=span(p,.18,.62);
    frameSheet();txt('UML · '+type,0,-102,35,deep,true,420);
    tab(-147,-6,164,91,specific,sky,deep,32);tab(147,-6,164,91,base,pale,deep,32);
    if(dash){
      for(let i=0;i<5;i++){
        const x=-65+i*22,d=clamp(q*5-i);
        if(d>0)R(x,-9,14*d,6,2,deep)
      }
    }else rod(-65,-6,mix(-65,triangle?35:65,q),-6,6,deep);
    if(triangle){
      group(50,-6,1,0,1,span(p,.52,.71));
      poly([-22,-25,14,0,-22,25],deep);poly([-16,-14,4,0,-16,14],white);end()
    }else if(dash){
      const v=span(p,.52,.71);
      rod(61,-6,61-23*v,-6-16*v,6,deep);rod(61,-6,61-23*v,-6+16*v,6,deep)
    }
    line(['关联','依赖','泛化','实现'].includes(type)?({关联:'对象间的结构联系',依赖:'使用方指向提供方',泛化:'特殊指向一般',实现:'实现者指向接口'})[type]:'',99,deep,span(p,.48,.77));
  }
  function kanban([busy,slots,waiting],p){
    const n=num(busy),m=num(slots),g=(n<m)?span(p,.19,.76):0;
    frameSheet();
    tab(-135,-108,157,56,'待办',pale,deep);
    tab(86,-108,243,56,'在制上限 '+m,blue);
    for(let i=0;i<m;i++){
      const x=28+120*i;
      R(x-52,-53,104,119,16,pale);
      if(i<n)sheet(x+1,6,.44,.02,i?teal:blue,span(p,0,.54),'list')
    }
    arrow(-89,3,-35,3,9,deep,n>=m?.2+.26*sin(p*PI):span(p,.02,.35));
    const x=mix(-142,27+120*n,g);
    sheet(x,6-62*sin(g*PI),.43,.09*sin(g*PI),orange,p,'list');
    if(n>=m)badge(-54,8,span(p,.32,.6),false,.69);
    line(n>=m?'已满，先等待':'完成一单，补入一单',109,n===m?navy:teal,span(p,.43,.77));
  }
  function limits([value,both,open],p){
    frameSheet();txt('恰好 '+value,0,-106,39,ink,true,406);
    for(const [i,t]of [both,open].entries()){
      const y=-13+i*99,k=span(p,.08+i*.26,.33+i*.26);
      tab(-93,y,231,72,t+' '+value,pale,deep);
      pop(120,y,k,()=>tab(0,0,187,70,i?'未超过':'已达到',i?peach:teal,i?ink:white))
    }
  }
  function timeline(v,p){
    const [a,da,b,db]=v.slice(0,4).map(num),u=span(p,.02,.45),w=span(p,.29,.76);
    const m=max(8,a+da,b+db),scale=345/m,zero=-146;
    frameSheet();
    for(let i=0;i<=m;i++){
      const x=zero+i*scale;
      R(x-1,-96,2,151,1,'#CEDDE5');
      if(m<=8||i%2===0)txt(i,x,-122,24,deep,true,36)
    }
    for(const [i,[start,d,q]]of [[a,da,u],[b,db,w]].entries()){
      const y=i*81-63,x=zero+start*scale;
      if(!d)continue;
      txt(i?'B':'A',-193,y,32,ink,true,43);
      R(x,y-21,scale*d*q,42,10,i?teal:blue);
      if(q>.82)txt(start+'→'+(start+d),x+d*scale/2,y,27,white,true,scale*d-6)
    }
    line(v[4],104,deep,span(p,.43,.74));
  }
  function shift(v,p){timeline(v,p)}
  function range([a,m,b,label],p){
    const v=(num(m)-num(a))/(num(b)-num(a)),pos=352*(v-.5);
    frameSheet();
    rod(-176,0,176,0,14,pale);
    arrow(-176,0,176,0,9,blue,span(p,.08,.74));
    for(const [i,[x,t]]of [[-176,a],[pos,m],[176,b]].entries()){
      C(x,0,13,hue[i]);pop(x,-68,span(p,.05+i*.16,.29+i*.16),()=>tab(0,0,114,61,t,hue[i]))
    }
    line(label,89,navy,span(p,.46,.77))
  }
  function curve([side,a,b],p){
    const which=num(side),start=which===1?-1:-3,stop=which===0?3:1;
    const u=span(p,.01,.76),top=x=>21-133*Math.exp(-x*x/2);
    frameSheet();
    for(let i=-105;i<105;i++){
      const x=i/35,y=top(x);
      const active=x>=start&&x<=stop&&x<=start+(stop-start)*u;
      R(i*2-1,y,3,21-y,.3,active?(x< -1?butter:'#8CCFEA'):pale)
    }
    for(let i=-104;i<106;i++)rod(i*2-2,top((i-1)/35),i*2,top(i/35),4,blue);
    rod(-215,22,215,22,4,steel);
    for(const [i,x]of [-1,0,1].entries()){
      const z=70*x,y=top(x);
      for(let at=y;at<17;at+=12)R(z-2,at,4,7,2,deep);
      txt(i===1?'51':i?'55.3':'46.7',z*1.56,53,27,ink,true,96);
      if(x)rod(z,25,z*1.37,40,3,steel)
    }
    line(which===0?'标准差约 4.3 天':which===1?'两侧合计约 68%':'约 68% + 16% = 84%',111,deep,span(p,.35,.78))
  }
  function crash(v,p){
    frameSheet();
    const rows=['DG · M','DG · L','E · M','E · L'],zero=-98,scale=21;
    for(const [i,label] of rows.entries()){
      const end=num(v[i]),y=-118+i*53,q=span(p,i*.079,.47+i*.079);
      const x=zero+scale*(end-32);
      txt(label,-169,y,26,deep,true,119);
      R(zero,y-15,scale*12,30,12,pale);
      R(zero,y-15,(x-zero)*q,30,12,end>38?coral:end===38?blue:teal);
      txt(end+' 天',193,y,27,end>38?'#A03A34':ink,true,86)
    }
    const limit=zero+6*scale;
    R(limit-2,-142,4,206,2,deep);
    for(const n of [32,38,44])txt(String(n),zero+scale*(n-32),82,22,deep,true,55);
    line(v[4],121,deep,span(p,.36,.7))
  }
  function sets([a,b,tag],p){
    frameSheet();
    const d=154-85*span(p,.04,.54),r=112;
    C(-d,-25,r,'#A2DBF8');C(d,-25,r,'#9BE3CA');
    if(d<r){
      const points=[],delta=Math.acos(d/r),v=span(p,.4,.74);
      for(let k=0;k<2;k++)for(let i=0;i<=50;i++){
        const t=PI*k+delta*(i/25-1);
        points.push(d*(2*k-1)+r*cos(t),-25+r*sin(t))
      }
      poly(points,v>.33?butter:'#7AB8BF');
      if(v>0)rod(0,-9,0,99,6,deep)
    }
    txt(a,-d-46,-25,33,ink,true,112);txt(b,d+46,-25,33,ink,true,112);
    line(tag,114,deep,span(p,.48,.78))
  }
  function field([a,b,label],p){
    frameSheet();txt('字段',-137,-100,29,steel,true,151);txt('条件',84,-100,29,steel,true,263);
    pop(-137,-19,span(p,0,.32),()=>tab(0,0,163,98,a,blue));
    pop(84,-19,span(p,.11,.48),()=>tab(0,0,252,98,b,mint,ink));
    line(label,105,deep,span(p,.35,.72))
  }
  function grid([col0,col1,r0,x,y,r1,k,z,foot,focus=''],p){
    matrix([r0,r1],[col0,col1],[[x,y],[k,z]],Array.from(focus,Number),p,foot)
  }
  function control([step],p){
    const q=num(step),v=q===1?7.5:6.5,X=n=>-204+51*(n-1);
    frameSheet();
    for(const [i,[title,a,b,color]]of [['规格',2,q===2?6:8,blue],['控制',3,7,teal]].entries()){
      const y=-91+i*81,k=span(p,i*.12,.35+i*.12);
      R(X(1),y-20,X(9)-X(1),40,15,pale);
      if(k>0)R(X(a),y-20,(X(b)-X(a))*k,40,7,color);
      txt(title,(X(a)+X(b))/2,y,27,k>.76?white:deep,true,108);
    }
    rod(X(1),26,X(9),26,4,steel);
    for(let i=1;i<=9;i++){rod(X(i),23,X(i),33,4,steel);txt(String(i),X(i),54,23,ink,true,44)}
    if(q>0){
      const x=X(v),k=span(p,.28,.75);
      rod(x,-133,x,-133+159*k,6,deep);
      for(let j=0;j<2;j++)pop(x,-91+81*j,span(p,.34+.22*j,.53+.22*j),()=>{C(0,0,15,white);C(0,0,10,(q===1)===!!j?coral:deep)})
    }
    line(q?v+' 秒 · '+(q===1?'超出控制限':'超出规格限'):'响应时间（秒）',111,deep,span(p,.4,.85))
  }
  function burn([arg],p){
    const v=num(arg),x=d=>-177+d*36,y=q=>67-4.6*q;
    frameSheet();
    for(const n of [0,20,40]){
      const b=y(n);
      txt(n,-207,b,24,steel,true,54);
      rod(x(0),b,x(10),b,4,pale)
    }
    for(const d of [0,5,10])txt(d+' 天',x(d),91,22,steel,true,90);
    rod(x(0),y(40)-11,x(0),y(0),4,steel);rod(x(0),y(0),x(10)+10,y(0),4,steel);
    const q=span(p,0,.45);
    rod(x(0),y(40),x(q*10),y(40-40*q),7,blue);
    txt('理想',121,8,25,blue,true,100);
    if(v){
      const k=span(p,.12,.64);
      const actual=v===2?[40,36,32,34,30,26]:[40,37,35,31,29,26];
      for(let i=0;i<5;i++){
        const g=clamp(5*k-i);
        if(g>0)rod(x(i),y(actual[i]),x(i+g),y(mix(actual[i],actual[i+1],g)),7,'#A44A27')
      }
      pop(x(5),y(26),span(p,.57,.76),()=>{C(0,0,9,'#A44A27');txt('26 点',54,-23,26,ink,true,110);rod(0,11,0,25,4,deep);C(0,y(20)-y(26),7,blue)});
      if(v===2)pop(x(3),-123,span(p,.36,.58),()=>tab(0,0,109,48,'加 6 点',peach,ink,25))
    }
    line(['每天少 4 点','纵向相差 6 点','40 + 6 − 20 = 26'][v],128,deep,span(p,.44,.81))
  }
  function pay([s],p){
    const v=num(s),X=n=>-186+62*(n-6);
    frameSheet();
    if(v){
      const q=span(p,.2,.61);
      R(X(8),-133,62,184*q,6,'#FFF0B4')
    }
    for(const [i,[a,b,val]] of [[6,9,8.8],[8,12,8.2]].entries()){
      const y=-85+86*i,k=span(p,i*.14,.3+i*.14);
      R(X(a),y-26,(X(b)-X(a))*k,52,13,hue[i]);
      if(k>.63)txt(i?'二级':'一级',X(i?10.6:7.23),y,28,white,true,124);
      if(v===2)pop(X(val),y,span(p,.42+.08*i,.7+.08*i),()=>{
        C(0,0,10,white);C(0,0,6,ink);txt(String(val),i?-23:30,-45,25,ink,true,86)
      })
    }
    rod(X(6),47,X(12),47,4,steel);
    for(let i=6;i<=12;i++){rod(X(i),43,X(i),53,4,steel);txt(String(i),X(i),71,23,ink,true,44)}
    line(['月薪（千元）','重叠 8 至 9 千元','8.8 千元 ＞ 8.2 千元'][v],119,deep,span(p,.33,.72))
  }
  function linear([s],p){
    const v=num(s),X=i=>-169+72*i,Y=i=>63-34*i;
    frameSheet();
    const k=span(p,0,.51);
    for(const t of [1,2,3,4]){
      rod(X(t),Y(0),X(t),Y(6),2,pale);
      txt(String(t),X(t),83,22,ink,true,53)
    }
    for(const t of [2,4,6]){
      rod(X(0),Y(t),X(4),Y(t),2,pale);
      txt(String(t),-192,Y(t),22,ink,true,43)
    }
    if(k>.01)poly([X(0),Y(0),X(0),Y(4*k),X(2*k),Y(2*k),X(3*k),Y(0)],'#94E5D3');
    rod(X(0),Y(0),X(0),Y(6),5,deep);rod(X(0),Y(0),X(4.4),Y(0),5,deep);
    txt('甲',179,Y(0),25,ink,true,65);txt('乙',-222,Y(5),25,ink,true,40);
    rod(X(0),Y(4),X(4*k),Y(4-4*k),6,blue);
    rod(X(0),Y(6),X(3*k),Y(6-6*k),6,violet);
    tab(118,-116,187,56,'x + y ≤ 4',blue,white,27);
    tab(118,-54,187,56,'2x + y ≤ 6',violet,white,27);
    if(v)pop(X(2),Y(2),span(p,.35,.71),()=>{C(0,0,12,white);C(0,0,8,coral);tab(86,0,116,43,'(2, 2)',deep,white,25)});
    line(v?'3 × 2 + 2 × 2 = 10':'绿色为共同可行域',128,deep,span(p,.4,.76))
  }
  // 三人指派和三种定价的行、列语义不同，但共享一套可辨认的表格坐标。
  function three(cols,rows,values,mark,foot,p){
    const X=i=>-51+i*107,Y=i=>-61+i*59;
    frameSheet();
    cols.forEach((s,i)=>txt(s,X(i),-127,27,deep,true,103));
    rows.forEach((s,j)=>{
      txt(s,-170,Y(j),28,ink,true,105);
      values[j].forEach((n,i)=>{
        const color=mark(j,i),v=span(p,.052*(i+3*j),.31+.052*(i+3*j));
        const bg=color&&v>.09?color:pale;
        R(X(i)-49,Y(j)-27,98,53,12,bg);txt(String(n),X(i),Y(j),31+v*3,bg===pale?ink:white,true,89)
      })
    });
    line(foot,121,deep,span(p,.37,.81));
    return {X,Y}
  }
  function assign([s],p){
    const v=num(s);
    const A=[[2,4,5],[4,5,7],[3,1,1]],B=A.map(row=>row.map(n=>n-min(...row)));
    const M=!v?A:v===1?B:B.map((row,j)=>row.map((n,i)=>n-Number(j<2)+Number(i===0)));
    const {X,Y}=three(['任务一','任务二','任务三'],['甲','乙','丙'],M,
      (j,i)=>v===3?(i===j?teal:null):v&&M[j][i]===0?blue:null,
      ['工时 · 行最小值 2、4、1','两条线盖住所有零','未覆盖区最小为 1','回原表 2 + 5 + 1 = 8'][v],p);
    if(v===1){
      rod(X(0)-34,-95,X(0)-34,-95+190*span(p,.17,.61),6,'#D66736');
      rod(-107,Y(2)+20,-107+325*span(p,.31,.78),Y(2)+20,6,'#D66736')
    }
  }
  function regret([s],p){
    const v=num(s),A=[[20,11,8],[16,16,10],[12,12,12]];
    const B=A.map(row=>row.map((n,i)=>max(...A.map(q=>q[i]))-n));
    three(['好','一般','差'],['高价','中价','低价'],v?B:A,
      (j,i)=>v===0?B[j][i]===0&&teal:v===1?j===1&&blue:B[j][i]===max(...B[j])&&(j===1?teal:violet),
      ['最高收益 20、16、12','后悔值 · 中价 4、0、2','行最大 5、4、8'][v],p)
  }
  function network([s],p){
    const v=num(s),nodes=[[-172,32],[0,-118],[172,32]];
    frameSheet();
    for(const [j,[a,b,c]]of [[0,1,2],[1,2,2],[0,2,3]].entries()){
      const [x,y]=nodes[a],[u,w]=nodes[b],k=span(p,.04+j*.11,.44+j*.11);
      const active=v===0||((v===2)===(j===2));
      rod(x,y,u,w,13,'#C5DCE9');
      if(active)rod(x,y,mix(x,u,k),mix(y,w,k),13,j===2?violet:teal);
      const r=(x+u)/2,t=(y+w)/2;
      C(r,t,22,white);txt(c,r,t,30,active?ink:steel,true,52)
    }
    for(const [i,[x,y]]of nodes.entries()){
      C(x,y,37,blue);txt('甲乙丙'[i],x,y,33,white,true,65)
    }
    line(['单位 · 千米','连通总长 2 + 2 = 4','最短路 3 千米'][v],116,deep,span(p,.47,.82))
  }
  function cash([s],p){
    const v=num(s),cf=[-50,-80,40,60,60,60,60];
    frameSheet();
    if(v===0){
      rod(-213,-37,213,-37,4,steel);
      cf.forEach((n,j)=>{
        const x=-189+j*63,a=n*span(p,j*.048,.37+j*.048),y=-37-a;
        R(x-19,min(y,-37),38,abs(a),9,n>0?teal:'#BB512D');
        txt((n<0?'−':'')+abs(n),x,-37-n-Math.sign(n)*20,24,ink,true,61);
        txt(String(j),x,n>0?-11:-65,23,deep,true,51)
      });
      line('第 0～6 年 · 万元',112,deep,span(p,.41,.84));
      return
    }
    const npv=r=>cf.reduce((a,c,i)=>a+c/(1+r/100)**i,0);
    const X=r=>-168+336*(r-25),Y=n=>19-58*n;
    const k=span(p,0,.66),height=Y(0),col=v===1?blue:teal;
    rod(-208,height,207,height,4,steel);
    txt('0',-219,height,23,deep,true,40);
    for(let i=0;i<100*k;i++){
      const x=25+i*.01;
      rod(X(x),Y(npv(x)),X(x+.01),Y(npv(x+.01)),7,col)
    }
    for(const x of [25,26]){
      const y=Y(npv(x));
      C(X(x),y,9,col);
      txt(x===25?'+2.2854':'−0.6101',X(x),x===25?-139:81,23,ink,true,136);
      txt(x+'%',X(x),x===25?50:-12,25,ink,true,97)
    }
    if(v===2){
      const r=25.785434;
      pop(X(r),height,span(p,.32,.69),()=>{C(0,0,13,white);C(0,0,9,coral);rod(0,-10,0,-96,4,coral);tab(0,-109,196,53,'25.7854%',deep,white,29)})
    }
    line(v===1?'净现值 · 万元':'保留两位约 25.79%',125,deep,span(p,.45,.84))
  }
  function mst([s],p){
    const v=num(s);
    const pts=[null,[-207,-28],[-129,-123],[-129,59],[0,-123],[0,59],[129,-123],[129,59],[207,-28]];
    const edges=[[1,2,1,1],[3,4,1,1],[1,3,2,2],[7,8,2,2],[6,7,4,3],[3,5,5,4],[5,6,5,4],
      [2,3,3],[2,4,2],[2,5,7],[4,6,8],[4,7,6],[5,7,6],[6,8,4]];
    const segment=([a,b],k,size,color)=>{
      const [x,y]=pts[a],[u,w]=pts[b];rod(x,y,mix(x,u,k),mix(y,w,k),size,color)
    };
    frameSheet();
    for(const e of edges)segment(e,1,5,'#C8DEE8');
    for(const [i,e]of edges.entries()){
      const [a,b,c,at]=e;if(!at||at>v)continue;
      const k=span(p,.035*i,.44+.04*i);
      segment(e,k,11,at===v?teal:blue);
      const x=(pts[a][0]+pts[b][0])/2,y=(pts[a][1]+pts[b][1])/2;
      if(k>.63){C(x,y,18,white);txt(String(c),x,y,26,deep,true,44)}
    }
    for(let i=1;i<=8;i++){
      const [x,y]=pts[i];C(x,y,26,navy);txt(String(i),x,y,28,white,true,45)
    }
    line(['','2 条 · 2 千米','4 条 · 6 千米','5 条 · 10 千米','7 条 · 20 千米'][v],118,deep,span(p,.42,.81))
  }
  const drawings={linear,assign,network,cash,mst,regret,pay,burn,sets,field,grid,control,tree,uml,kanban,limits,timeline,shift,range,curve,crash,math:equation,crowd,fleet,fork,steps,bars,dates,ratio,stations,balance};
  return function draw(s,p,t){
    if(!s.drawing)return false;
    const [style,...values]=s.drawing;
    if(!Object.hasOwn(drawings,style))throw Error('未知演示 '+s.title+' '+style);
    group(0,0,1,0,1,1,'case-'+style);
    drawings[style](values,p,t);
    end();return true
  }
});
