'use strict';
/* 第四版正文按页推演。图示始终和分镜的时间进度相连，暂停或拖动后可以回到同一帧。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./case-art.js'));
  else root.PageArt=make(root.CaseArt)
})(typeof window==='undefined'?globalThis:window,function(CaseArt){
  return function(api){
    const drawCase=CaseArt(api);
    const {R,C,E,poly,group,end,rod,arrow,txt,tick,miniNote,frameSheet,
      span,clamp,mix,spring,ink,deep,steel,blue,white,butter,orange,coral,green,mint,pale}=api;
    const {abs,round,cos,sin,PI,min,max}=Math,teal='#087D72',violet='#6852B4',red='#AC482C',light='#FFF0CB';
    const hue=[blue,teal,violet,red];
    const num=s=>Number(String(s).replace('−','-'));
    const v10=v=>String(round(v*1e6)/1e6).replace('-','−');
    function enter(x,y,k,paint){
      if(k<.001)return;
      const zoom=.87+.13*spring(k);
      group(x,y+5*(1-k),zoom,0,zoom,k);paint();end()
    }
    function box(x,y,w,h,label,bg=blue,fg=white,size=31){
      R(x-w/2,y-h/2,w,h,min(15,h*.4),bg);
      txt(label,x,y-1,size,fg,true,w-16)
    }
    function note(label,p,y=113,w=403){
      enter(0,y,span(p,.4,.77),()=>miniNote(0,0,label,30,white,deep,w))
    }
    function path(xy,k,width,color){
      for(let j=1;j<xy.length;j++){
        const u=clamp(k*(xy.length-1)-(j-1));
        if(u<=0)break;
        const [a,b]=xy[j-1],[c,d]=xy[j];
        rod(a,b,mix(a,c,u),mix(b,d,u),width,color)
      }
    }
    function dash(x,y,X,Y,width,color,f=1){
      const count=Math.max(2,round(Math.hypot(x-X,y-Y)/19));
      for(let i=0;i<count;i++){
        let a=i/count,b=Math.min(f,(i+.54)/count);
        if(a>=b)break;
        rod(mix(x,X,a),mix(y,Y,a),mix(x,X,b),mix(y,Y,b),width,color)
      }
    }
    function pairs(a,p){
      const n=a.length/2,dy=min(121,293/n),h=min(84,dy-8);
      for(let i=0;i<n;i++){
        const y=(i-(n-1)/2)*dy-6,u=i*.48/n,j=hue[i%4];
        const k=span(p,u,u+.2),v=span(p,u+.1,u+.34);
        enter(-126,y,k,()=>box(0,0,207,h,a[i*2],pale,ink,32));
        arrow(-18,y,18,y,6,j,v);
        enter(126,y,v,()=>box(0,0,207,h,a[2*i+1],j,white,32))
      }
    }
    function tiles(a,p){
      const n=a.length,m=Math.ceil(n/2),dy=min(124,300/m),h=min(94,dy-9);
      a.forEach((s,i)=>{
        const x=i===n-1&&n%2?0:i%2?118:-118;
        const y=(Math.floor(i/2)-(m-1)/2)*dy-6;
        const k=span(p,.57*i/n,.57*i/n+.24);
        enter(x,y,k,()=>{
          const col=hue[i%4];
          R(-112,-h/2,224,h,16,pale);C(-89,0,15,col);
          tick(-89,0,19,white,k);txt(s,15,-1,30,ink,true,180)
        })
      })
    }
    function tracks(a,p){
      for(let i=0;i<2;i++){
        const x=i?119:-119,col=hue[i];
        box(x,-127,214,46,a[i],col);
        for(let j=0;j<4;j++){
          const y=-68+j*61,q=span(p,.3*i+.06*j,.3*i+.06*j+.24);
          if(j)arrow(x,y-42,x,y-22,5,col,q);
          enter(x,y,q,()=>box(0,0,211,42,a[2+2*j+i],pale,col,29))
        }
      }
    }
    function nest([outer,...parts],p){
      const a=span(p,.03,.34);
      R(-220,-135,440,258,26,pale);
      box(0,-98,360,59,outer,blue);
      for(const [i,s]of parts.entries()){
        const x=(i-(parts.length-1)/2)*201,k=span(p,i*.26+.12,.46+i*.26);
        enter(x,27,k,()=>box(0,0,parts.length===1?327:190,112,s,teal,white,34))
      }
      arrow(-177,102,-177+354*a,102,6,deep)
    }
    function life([kind],p){
      const v=span(p,.01,.74),a=kind==='投入';
      const X=t=>-194+388*t,Y=v=>58-169*v;
      rod(-199,61,207,61,5,steel);rod(-199,61,-199,-131,5,steel);
      for(let j=0;j<4;j++)txt(['启动','准备','执行','结束'][j],X([.083,.276,.60,.90][j]),86,25,deep,true,84);
      function line(fn,k,c){
        for(let j=0;j<70*k;j++){
          const t=j/70,u=min(1,t+1/70);
          rod(X(t),Y(fn(t)),X(u),Y(fn(u)),7,c)
        }
        C(X(k),Y(fn(k)),10,c)
      }
      if(a){
        line(t=>.045+.93*span(t,.055,.684)*(1-span(t,.71,1)),v,blue);
        txt('成本与人力投入',-52,-128,28,deep,true,267)
      }else{
        const r=t=>.88*(1-t)**1.45+.04,c=t=>.05+.95*t**2.33;
        line(r,span(p,0,.46),teal);line(c,span(p,.24,.76),red);
        txt('风险',-140,-130,28,teal,true,100);txt('变更代价',124,-130,28,red,true,171)
      }
      txt('典型趋势示意',0,127,24,steel,true,295)
    }
    function doors([arg],p){
      const goal=num(arg),groups=span(p,.1,.37),one=span(p,.41,.66);
      for(let i=1;i<=4;i++){
        const x=105*(i-2.5),same=Math.ceil(goal/2)===Math.ceil(i/2);
        const selected=i===goal,f=same?selected?0:one:groups;
        group(x,-31,1,0,1,1-.7*f);
        R(-42,-83,84,160,10,selected&&one>.54?teal:same&&groups>.52?blue:steel);
        C(0,-35,23,white);txt(i,0,-37,30,deep);
        C(26,17,7,butter);
        if(f>.1){
          rod(-15,25,15,55,6,white);rod(-15,55,15,25,6,white)
        }
        if(selected&&one>.54)tick(0,42,38,white,one);
        end()
      }
      note('先排除两扇，再排除一扇',p,107)
    }
    function zero([root],p){
      const X=n=>-172+86*(n-10),Y=n=>27-20*n;
      rod(-210,Y(0),210,Y(0),5,steel);
      const k=span(p,.04,.67);
      rod(X(10),Y(6),X(10+4*k),Y(6-8*k),7,blue);
      for(const [n,c]of [[10,6],[14,-2]]){
        C(X(n),Y(c),10,blue);
        txt(c===6?'+6 万':'−2 万',X(n),c===6?-127:102,28,deep,true,130);
        txt(n+'%',X(n),c===6?57:-5,26,ink,true,100)
      }
      const x=X(num(root));
      enter(x,Y(0),span(p,.41,.69),()=>{rod(0,0,0,-101,4,teal);C(0,0,11,red);box(0,-115,164,56,root+'%',teal)});
      txt('线性插值',-69,106,28,steel,true,136)
    }
    function trail(a,p){
      a.forEach((item,i)=>{
        const x=i%2?118:-118,y=i>1?64:-78,k=span(p,.14*i,.14*i+.25),bad=i===3;
        if(i===1)arrow(-27,y,27,y,7,blue,k);
        if(i===2)arrow(118,-37,-118,23,6,blue,k);
        if(bad)dash(-27,y,27,y,5,red,k);
        enter(x,y,k,()=>box(0,0,181,73,item+(bad?'？':''),bad?light:pale,bad?red:ink));
        if(bad)enter(0,y,k,()=>{C(0,0,18,white);rod(-8,-8,8,8,6,red);rod(-8,8,8,-8,6,red)})
      })
    }
    function usecase(a,p){
      for(let i=0;i<2;i++){
        const y=i?69:-82,k=span(p,i*.3,.28+i*.3);
        const [from,to]=i?[a[2],a[3]]:[a[1],a[0]];
        E(-150,y,79,45,pale);E(150,y,79,45,pale);
        txt(from,-150,y-1,28,ink,true,143);
        txt(to,150,y-1,28,ink,true,143);
        txt(i?'扩展':'包含',0,y-30,26,deep,true,100);
        dash(-69,y,64,y,5,hue[i],k);
        if(k>.92){rod(66,y,50,y-13,5,hue[i]);rod(66,y,50,y+13,5,hue[i])}
      }
    }
    function diamond(a,p){
      for(let i=0;i<2;i++){
        const y=i?68:-78,g=span(p,.32*i,.34+.32*i);
        box(-165,y,130,73,a[2*i],pale,ink);
        box(165,y,130,73,a[2*i+1],pale,ink);
        txt(i?'组合':'聚合',12,y-31,28,hue[i]);
        rod(-62,y,-62+162*g,y,5,hue[i]);
        poly([-100,y,-79,y-16,-58,y,-79,y+16],hue[i]);
        if(!i)poly([-93,y,-79,y-10,-65,y,-79,y+10],white)
      }
    }
    function nodes(a,p){
      arrow(-70,-24,70,-24,8,teal,span(p,.17,.52));
      for(let i=0;i<2;i++){
        const x=i?150:-150;
        enter(x,-24,span(p,.32*i,.32*i+.32),()=>{
          R(-82,-72,164,144,19,pale);
          box(0,-34,164,76,a[2*i],hue[i]);
          txt(a[2*i+1],0,38,32,ink)
        })
      }
      note('示例 · 时间在活动框内',p)
    }
    function sf([next,old],p){
      const k=span(p,.06,.38),v=span(p,.3,.64);
      R(-205,-14,410,3,1,pale);
      box(-126,-86,180,60,'紧前 · '+next,pale,ink,27);
      R(0,-115,207*k,59,12,blue);
      if(k>.32)txt('S 开始',99,-86,31,white,true,146);
      R(-207,15,207*v,59,12,teal);
      if(v>.9)txt('F 完成',-99,44,31,white,true,154);
      box(126,45,180,60,'紧后 · '+old,pale,ink,27);
      arrow(0,-70,0,47,7,red,v);
      note('旧班最早在交接时结束',p,118)
    }
    function gantt([e,len,l,text],p){
      const es=num(e),ls=num(l),d=num(len),x=t=>-125+(t-es)*325/(ls+d-es);
      for(let n=es;n<=ls+d;n++){
        const v=x(n);
        txt(n,v,-121,25,steel,true,50);R(v-1,-100,2,171,1,'#CBDCE5')
      }
      for(const [i,s]of [es,ls].entries()){
        const y=i?39:-59,k=span(p,.29*i,.4+.29*i);
        txt(i?'最迟':'最早',-189,y,28,ink,true,84);
        R(x(s),y-27,(x(s+d)-x(s))*k,54,12,hue[i]);
        if(k>.71)txt(s+' → '+(s+d),(x(s)+x(s+d))/2,y,30,white,true,x(s+d)-x(s)-9)
      }
      const t=span(p,.4,.77);
      rod(x(es),-20,x(es),2,5,ink);arrow(x(es),-9,x(ls),-9,6,ink,t);
      note(text,p)
    }
    function dummy([v],p){
      const k=span(p,.1,.64);
      dash(-104,-12,101,-12,6,blue,k);
      if(k>.91){rod(111,-12,95,-27,7,blue);rod(111,-12,95,3,7,blue)}
      for(const side of [-1,1]){
        C(154*side,-12,43,teal);txt(side<0?'甲':'乙',154*side,-12,32,white)
      }
      txt('虚活动',0,-92,35,deep);
      note('时间 '+v+' · 资源 '+v,p,93)
    }
    function lag([a,b,c],p){
      const neg=num(b)<0,u=neg?122:-122,w=-u,k=span(p,.03,.65);
      rod(-206,-5,206,-5,6,pale);
      box(u,-90,198,68,'完成 '+a,blue);
      C(u,-5,14,blue);arrow(u,-5,w,-5,9,neg?violet:teal,k);
      enter(w,-90,span(p,.33,.67),()=>box(0,0,190,68,'最早 '+c,neg?violet:teal));
      C(mix(u,w,k),-5,11,orange);
      note(a+(neg?' − ':' + ')+abs(num(b))+' ＝ '+c+' 天',p,95)
    }
    function ports([a,b],p){
      for(const [i,n]of [num(a),num(b)].entries()){
        const side=i?1:-1;
        for(let j=0;j<n;j++){
          const y=(j-(n-1)*.5)*71,k=span(p,.29*i+.04*j,.29*i+.04*j+.25);
          if(!i)arrow(-151,y,-64,y*.23,6,blue,k);
          else arrow(64,y*.23,151,y,6,teal,k);
          enter(190*side,y,k,()=>{C(0,0,29,hue[i]);txt(j+1,0,0,29,white)})
        }
      }
      box(0,0,134,88,'集成',deep);
      txt('汇聚',-74,-117,26,deep,true,83);txt('分支',75,-117,26,teal,true,83)
    }
    // 同一条密度曲线，分别画一个范围和截至某一天的累计面积。面积只用于解释近似概率。
    function normal([mode],p){
      const n=num(mode),wide=n>=3,k=span(p,.02,.63),X=t=>t*(wide?54:69),Y=t=>25-151*Math.exp(-t*t/2);
      const b=wide?3.85:3,m=n===4?(k<.33?1:k<.67?2:3):1;
      for(let j=-90;j<90;j++){
        const x=b*j/90,z=b*(j+1)/90,y=Y(x);
        const selected=n===3?abs(x)>=3:n===4?abs(x)<=m:n===2?abs(x)<=1:x<=1;
        const active=selected&&(n===4||x<=b*(k*2-1)||k>.94);
        R(X(x)-1,y,X(z)-X(x)+1,26-y,0,active?x< -1?butter:'#86CFCB':pale);
        rod(X(x),y,X(z),Y(z),3.4,blue)
      }
      rod(-215,26,215,26,4,steel);
      const l=n===3?3:m;
      for(const v of [-l,0,l]){
        const x=X(v);
        dash(x,Y(v),x,25,3,steel);
        txt(wide?v===0?'均值':(v<0?'−':'+')+abs(v)+'σ':String(24+5*v),x,57,26,ink,true,53)
      }
      if(n===3)for(const x of [-188,188]){
        const h=span(p,.13,.61);
        R(x-19,22,38*h,8,3,red);arrow(x,-49,x,14,6,red,h)
      }
      const title=n===1?'29 天内约 84.13%':n===2?'19 至 29 天内约 68%':n===3?'两端合计约 0.27%':'区间内约 '+['','68%','95%','99.73%'][m];
      if(n===4)miniNote(0,113,title,30,white,deep,405);else note(title,p)
    }
    function interval([a,x,y,b,u,v,center,unit],p){
      const lo=min(num(x),num(u)),hi=max(num(y),num(v));
      const X=t=>-117+306*(t-lo)/(hi-lo);
      dash(X(num(center)),-86,X(num(center)),69,5,steel);
      for(const [i,[label,start,end]]of [[a,x,y],[b,u,v]].entries()){
        const y=i?55:-72,q=span(p,.25*i,.47+.25*i);
        const x1=X(num(start)),x2=X(num(end));
        txt(label,-184,y,30,deep,true,90);
        rod(x1,y,x2,y,24,pale);
        rod(x1,y,mix(x1,x2,q),y,24,hue[i]);
        for(const [j,val]of [start,end].entries()){
          const x=j?x2:x1,tx=x+(x2-x1<73?(j?26:-26):0);
          rod(x,y-16,x,y+16,6,hue[i]);
          txt(val,tx,y-43,26,ink,true,83)
        }
      }
      note('参照值 '+center+' '+unit,p,115)
    }
    function budget(a,p){
      const [base,cr,mr]=a.map(num),tot=base+cr+mr;
      const title=['活动成本','加应急储备','加管理储备'];
      let left=-209;
      for(let i=0;i<3;i++){
        const w=418*num(a[i])/tot,k=span(p,.17*i,.17*i+.33);
        const y=-119+i*65;
        box(-107,y,211,53,title[i],pale,ink,28);
        const line=[base+' 万',base+' + '+cr+' ＝ '+(base+cr),(base+cr)+' + '+mr+' ＝ '+tot][i];
        enter(108,y,k,()=>box(0,0,201,52,line,hue[i],white,28));
        R(left,55,w*k,25,5,hue[i]);left+=w
      }
      note('基准 '+(base+cr)+' 万 · 预算 '+tot+' 万',p,117)
    }
    function funds([plan,allot],p){
      const k=span(p,0,.79),X=t=>-195+384*t,Y=n=>77-170*n;
      rod(-195,77,207,77,5,steel);rod(-195,77,-195,-109,5,steel);
      const stages=[0,.27,.53,.78,1];
      for(let j=0;j<4;j++){
        const s=stages[j],b=stages[j+1],n=span(b)*.96+.04;
        const u=span(p,j*.16,j*.16+.26);
        if(u>.01){
          const y=Y(s===0?0:span(s)*.96+.04);
          rod(X(s),y,X(s),mix(y,Y(n),u),8,teal);
          rod(X(s),Y(n),X(mix(s,b,u)),Y(n),8,teal)
        }
      }
      const points=Array.from({length:61},(_,i)=>[X(i/60),Y(.91*span(i/60))]);
      path(points,k,7,blue);
      txt(plan,-109,-131,27,blue,true,190);txt(allot,117,-131,27,teal,true,190);
      txt('累计金额随时间变化 · 示意',0,118,26,deep,true,418)
    }
    function threshold([control,actual,spec],p){
      const X=t=>-196+392*t/2.12;
      for(const [i,[label,maxv]]of [['控制',control],['规格',spec]].entries()){
        const y=i?11:-97,x=X(num(maxv)),k=span(p,.02,.56);
        txt(label+'上限 '+maxv+' 秒',-76,y,28,ink,true,256);
        rod(-196,y+37,X(2.12),y+37,22,pale);
        rod(-196,y+37,x,y+37,22,hue[i]);rod(x,y+16,x,y+58,6,ink);
        const pos=X(num(actual)*k);
        C(pos,y+37,13,white);C(pos,y+37,9,k*num(actual)>num(maxv)?red:teal)
      }
      note('实测 '+actual+' 秒 · 超控制上限',p,116)
    }
    function channels([count,added],p){
      const n=num(count),m=num(added);
      const points=Array.from({length:n},(_,i)=>[-174+69*(i%6),i<6?-119:53]);
      const pos=[[-80,-33],[80,-33]];
      for(let i=0;i<m;i++)for(const [j,[x,y]]of points.entries()){
        const [a,b]=pos[i],q=span(p,.24*i+.013*j,.24*i+.013*j+.21);
        if(q>.01)rod(a,b,mix(a,x,q),mix(b,y,q),4,hue[i])
      }
      rod(-80,-33,mix(-80,80,span(p,.56,.75)),-33,8,red);
      for(const [x,y]of points){C(x,y,17,steel);C(x,y,9,pale)}
      for(const [j,[x,y]]of pos.entries()){C(x,y,29,hue[j]);txt('甲乙'[j],x,y,28,white)}
      note('12 × 2 + 1 ＝ 25 条',p,115)
    }
    function choice([a,x,b,y],p){
      for(let i=0;i<2;i++){
        const t=i?32:-100,k=span(p,.08+.17*i,.41+.17*i);
        const val=[a,b][i],prob=[x,y][i];
        box(142,t,168,71,val,pale,deep);
        arrow(49,t,-92,-33,7,hue[i],k);
        txt(num(prob)*100+'%',-28,t+(i?6:-6),27,ink,true,90)
      }
      enter(-152,-33,span(p,.37,.71),()=>box(0,0,133,81,v10(num(a)*num(x)+num(b)*num(y)),deep));
      note('从净收益倒推 · 万美元',p)
    }
    function recovery(a,p){
      const X=[-193,-115,197];
      rod(X[0],-8,X[2],-8,7,pale);
      for(let i=0;i<3;i++){
        const x=X[i],y=i===1?57:-70;
        box(x+(i===0?20:i===2?-21:0),y,119,53,a[i],i===1?red:pale,i===1?white:deep,29);
        C(x,-8,12,hue[i])
      }
      arrow(X[1],-8,X[0],-8,8,blue,span(p,0,.41));
      arrow(X[1],-8,X[2],-8,8,teal,span(p,.27,.74));
      txt('中断',-113,107,26,red,true,103);
      enter(53,60,span(p,.28,.72),()=>txt('RTO 40 分钟',0,0,27,teal,true,184));
      enter(-106,-128,span(p,.07,.33),()=>txt('RPO 10 分钟',0,0,27,blue,true,184))
    }
    function trio(a,p){
      const values=[a[1],a[3],a[5]].map(num),hi=max(...values,.01);
      values.forEach((n,i)=>{
        const k=span(p,i*.14,.48+i*.14),y=-118+i*103;
        txt(a[i*2],-103,y,30,ink,true,216);
        txt(a[i*2+1]+' '+a.at(-1),117,y,30,hue[i],true,215);
        R(-209,y+26,418,24,9,pale);
        R(-209,y+26,418*k*n/hi,24,9,hue[i])
      })
    }
    function wait([x,z],p){
      const a=num(x),b=num(z),u=span(p,.02,.4),v=span(p,.28,.68);
      const w=400*a/(a+b),t=400-w;
      arrow(-200,-72,200,-72,7,deep,span(p,.1,.64));
      txt('提前期 '+(a+b)+' 天',0,-115,30,ink);
      R(-200,-39,w*u,79,14,blue);
      R(w-200,-39,t*v,79,14,teal);
      if(u>.67)txt('等待 '+x+' 天',-200+w/2,0,32,white,true,w-11);
      if(v>.67)txt('处理 '+z+' 天',200-t/2,0,32,white,true,t-11);
      arrow(w-200,67,200,67,7,teal,v);
      enter(200-t/2,113,v,()=>txt('周期 '+z+' 天',0,0,28,teal,true,t+16))
    }
    function limits([center,sd],p){
      const a=num(center),d=3*num(sd);
      for(let i=0;i<3;i++){
        const y=-121+88*i,k=span(p,.14*i,.14*i+.32);
        const label=['UCL','CL','LCL'][i];
        txt(label,-164,y,30,ink,true,111);
        const eq=['20 + 3 × 2 ＝ '+(a+d),String(a),'20 − 3 × 2 ＝ '+(a-d)];
        enter(36,y,k,()=>txt(eq[i],0,0,31,deep,true,298));
        rod(-199,y+32,mix(-199,199,k),y+32,6,i===1?teal:red)
      }
      note('三倍标准差 ＝ '+d,p,120)
    }
    function run(a,p){
      for(const y of [-133,-38,57])rod(-203,y,203,y,4,y===-38?teal:red);
      const points=[29,46,61,34,57,46,69,39].map((v,i)=>[-175+i*50,-38-v]);
      const u=span(p,.02,.79);
      path(points,u,5,blue);
      points.forEach(([x,y],i)=>{
        if(u*7<i)return;
        C(x,y,10,white);C(x,y,7,blue)
      });
      note('示意 · 连续 '+a[0]+' 点在同侧',p,113)
    }
    function region([mode],p){
      const X=t=>-160+t*68,Y=t=>68-t*46;
      const shape=[[0,0],[3,0],[3,2],[1,4],[0,4]],k=span(p,.04,.63);
      for(let i=1;i<=4;i++){
        rod(X(i),Y(0),X(i),Y(4.4),3,pale);
        rod(X(0),Y(i),X(4.2),Y(i),3,pale);
        txt(i,X(i),Y(0)+23,22,ink,true,38);
        txt(i,X(0)-26,Y(i),22,ink,true,38)
      }
      poly(shape.flatMap(([x,y])=>[X(x),Y(y)]),'#ABE3DB');
      rod(X(0),Y(0),X(0),Y(4.6),4,deep);rod(X(0),Y(0),X(4.6),Y(0),4,deep);
      txt('y',X(0)-49,Y(4.46),26,ink,true,42);txt('x',X(4.94),Y(0),26,ink,true,43);
      path([[0,4],[1,4],[3,2],[3,0]].map(([x,y])=>[X(x),Y(y)]),1,5,teal);
      if(num(mode)===2){
        const cost=mix(4,13,k);
        rod(X(0),Y(cost/3),X(4),Y((cost-4)/3),6,violet)
      }
      for(const [x,y]of shape)C(X(x),Y(y),6,teal);
      enter(X(1),Y(4),span(p,.38,.72),()=>{
        C(0,0,11,white);C(0,0,8,red);box(108,3,153,52,'(1, 4)',deep)
      });
      note('最大值 1 + 3 × 4 ＝ 13',p,130)
    }
    function loop([n,m],p){
      const a=num(n),b=num(m),d=min(a,b);
      const coords=[[-147,-106],[147,-106],[147,29],[-147,29]];
      const steps=['+ '+d,a+' − '+d,'+ '+d,b+' − '+d];
      for(const [i,[x,y]]of coords.entries()){
        const k=span(p,i*.115,.26+i*.115),[dx,dy]=coords[(i+1)%4],positive=i%2===0;
        const h=Math.sign(dx-x),v=Math.sign(dy-y);
        arrow(x+72*h,y+33*v,dx-72*h,dy-33*v,6,steel,k);
        enter(x,y,k,()=>box(0,0,142,65,steps[i],positive?teal:red))
      }
      note('两个减号格剩 '+(a-d)+' 和 '+(b-d),p)
    }
    function routes([start,a,x,y,b,u,v],p){
      const routes=[[a,num(x),num(y)],[b,num(u),num(v)]];
      const total=routes.map(([,i,j])=>i+j);
      for(const [i,[name,c,d]]of routes.entries()){
        const y=i?31:-105,k=span(p,.24*i,.24*i+.31);
        const main=total[i]===min(...total);
        const col=main?teal:steel;
        arrow(-154,-37,-54,y,6,col,k);
        txt(c,-113,y+(i?8:-7),28,col,true,66);
        box(0,y,108,58,name,col);
        arrow(54,y,151,-37,6,col,k);
        txt(d,102,y+(i?8:-7),28,col,true,69)
      }
      C(-186,-37,36,ink);txt(start,-186,-38,30,white);
      C(186,-37,36,ink);txt('终',186,-38,30,white);
      const j=total.indexOf(min(...total)),best=routes[j][0];
      note(total[0]+' 与 '+total[1]+' · 经 '+best+' 更短',p,113)
    }
    function cycle(a,p){
      const k=span(p,.19,.68);
      const pts=[[-133,-109],[133,-109],[133,34],[-133,34]];
      const skip=a.map(num).indexOf(max(...a.map(num)));
      pts.forEach(([x,y],i)=>{
        const [X,Y]=pts[(i+1)%4],v=Math.sign(Y-y);
        const cut=i===skip,u=(x+X)/2+v*37,z=(y+Y)/2;
        if(cut)dash(x,y,X,Y,6,red,1-k);else rod(x,y,X,Y,8,teal);
        C(u,z,22,white);txt(a[i],u,z,31,cut?red:deep);
        if(cut&&k>.65){rod(u-19,z-16,u+19,z+16,5,red);rod(u+19,z-16,u-19,z+16,5,red)}
      });
      for(const [x,y]of pts)C(x,y,22,deep);
      note('并列最大，任选一条删除',p,113)
    }
    function spanning([n],p){
      const pts=[[-174,-110],[-174,26],[-72,-39],[0,35],[87,-39],[177,-114],[177,31]];
      for(const [i,[x,y]]of [[0,2],[1,2],[2,3],[3,4],[4,5],[4,6]].entries()){
        const [u,v]=pts[x],[r,s]=pts[y];
        const k=span(p,i*.091,.29+i*.091);
        rod(u,v,mix(u,r,k),mix(v,s,k),8,teal)
      }
      for(const [i,[x,y]]of pts.entries()){
        C(x,y,27,deep);txt(i+1,x,y,28,white,true,44)
      }
      note('连通示意 · '+n+' 个点，'+(num(n)-1)+' 条边',p)
    }
    function roots(values,p){
      const cf=[-50,-80,40,60,60,60,60];
      txt('利率',-125,-115,27,steel,true,161);txt('净现值（万元）',102,-115,27,steel,true,243);
      values.forEach((v,i)=>{
        const y=i?29:-52;
        const amount=cf.reduce((z,c,n)=>z+c/(1+num(v)/100)**n,0);
        const label=abs(amount)<.0005?'约 0':amount.toFixed(4).replace('-','−');
        box(-119,y,202,62,v+'%',i?red:teal);
        enter(108,y,span(p,i*.26,.31+i*.26),()=>box(0,0,205,62,label,pale,ink))
      });
      note('先按原表代回，再看选项',p)
    }
    // 例 21-10 按人员减去行最小值，再按任务减去列最小值。例 21-11 使用另一张缩减矩阵。
    // 第 623 页的自测问题只假设有六个零，和例 21-11 的五个零分开标明。
    function assignrow([mode],p){
      const step=num(mode),X=i=>-113+92*i,Y=j=>-85+47*j;
      const table=[[2,15,13,4],[10,4,14,15],[9,14,16,13],[7,8,11,9]];
      const reduced=table.map(a=>a.map(n=>n-min(...a)));
      const normal=reduced.map(a=>a.map((n,i)=>n-min(...reduced.map(row=>row[i]))));
      const hypothetical=[[0,5,2,6],[8,0,1,3],[0,2,0,0],[0,3,5,4]];
      const blocked=[[0,8,2,5],[11,0,5,4],[2,3,0,0],[0,11,4,5]];
      const updated=blocked.map((a,j)=>a.map((n,i)=>n-2*Number(j===0||j===3)+2*Number(i===0)));
      const source=[table,table,normal,hypothetical,hypothetical,table,blocked,blocked,updated][step];
      const best=[3,1,0,2],partial=[0,1,2,-1],select=step===8?[2,1,3,0]:step>=3&&step<5||step===6?partial:best;
      for(let k=0;k<4;k++){
        txt('A'+(k+1),-188,Y(k),24,deep,true,60);txt('B'+(k+1),X(k),-129,24,deep,true,73)
      }
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const x=X(i),y=Y(j),h=i===select[j],at=span(p,j*.114,.37+j*.114);
        let value=source[j][i],bg=pale,fg=ink;
        if(step===1){
          if(p>=.21+j*.049)value=reduced[j][i];
          if(p>=.45+i*.077)value=normal[j][i];
          if(!value)bg=mint
        }else if(step===6||step===7){
          const count=Number([1,2].includes(j))+Number(!i);
          if(!count)bg=light;
          if(count===2){bg=violet;fg=white}
          if(step===7&&p>=.18+i*.085)value=updated[j][i]
        }else if(at>.5&&h){bg=teal;fg=white}
        else if(value===0)bg=mint;
        box(x,y,77,39,String(value),bg,fg,26)
      }
      if([4,6,7].includes(step)){
        const k=span(p,.17,.74);
        // 把覆盖线放在数字下侧，单线、双线交点仍容易辨认。
        rod(X(0)-29,-105,X(0)-29,mix(-105,77,k),5,red);
        for(const j of [1,2])rod(-151,Y(j)+14,mix(-151,201,k),Y(j)+14,5,red)
      }
      const message=['例 21-10 · 每人一项','先减各行最小值，再减各列','四个独立零 · 每列一个','自测示意 · 六个零只配三对','自测示意 · 三条线可盖全','例 21-10 · 4 + 4 + 9 + 11 ＝ 28','例 21-11 · 未覆盖最小为 2','第 1、4 行减 2，第 1 列加 2','例 21-11 · 现可配齐四对'][step];
      note(message,p,116)
    }
    const methods={assignrow,pairs,tiles,tracks,nest,life,doors,zero,trail,usecase,diamond,nodes,sf,gantt,dummy,lag,ports,
      normal,interval,budget,funds,threshold,channels,choice,recovery,trio,wait,limits,run,region,loop,routes,cycle,spanning,roots};
    return function(s,p,t,unit){
      // 开场先读题。即便暂停、拖动到开头，解题图也不会先于第一步出现。
      if(!s.drawing||t<unit.at)return false;
      const [kind,...v]=s.drawing;
      if(!Object.hasOwn(methods,kind))return drawCase(s,p,t);
      group(0,0,1,0,1,1,'page-'+kind);
      frameSheet();methods[kind](v,p);end();
      return true
    }
  }
});
