'use strict';
/* 同一笔预约，改变条件便重绘坐标、时间轴和实物。所有图形由帧时间直接计算。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./repair-art.js'));
  else root.LabArt=make(root.RepairArt)
})(typeof window==='undefined'?globalThis:window,function(RepairArt){
  return function(api){
    const original=RepairArt(api);
    const {R,C,group,end,rod,arrow,txt,tick,miniNote,frameSheet,mix,span,clamp,spring,ink,deep,steel,blue,white,butter,orange,mint,pale}=api;
    const {min,max,ceil,round,abs,PI,sin,cos,pow,floor}=Math;
    const teal='#047A70',red='#AA432B',violet='#6552AE',gray='#CEDFEB',peach='#FFE4D4',sea='#CFF0E7',sand='#FFEDBC',lilac='#EEE8FF',light='#EAF4FB';
    const colors=[blue,teal,violet],lightSet=[pale,sea,lilac];
    const print=(n,d=2)=>String(+n.toFixed(d)).replace('-','−');
    const show=(v,u)=>print(v)+(u==='%'?'%':u?' '+u:'');
    function pop(x,y,f,paint){
      if(f<=.001)return;
      const k=.9+.1*spring(f);
      group(x,y+6*(1-f),k,0,k,f);paint();end()
    }
    function tab(x,y,w,h,s,bg=blue,fg=white,sz=30){
      R(x-w/2,y-h/2,w,h,min(17,h*.36),bg);
      txt(s,x,y-1,sz,fg,true,w-15)
    }
    function note(s,p,at=.47,y=114){
      pop(0,y,span(p,at,at+.23),()=>miniNote(0,0,s,28,white,deep,408))
    }
    function title(s){txt(s,0,-119,31,deep,true,420)}
    function dot(x,y,col,r=13){C(x,y,r+4,white);C(x,y,r,col)}
    function line(x,y,x2,y2,f,col=deep,w=6){
      if(f>0)rod(x,y,mix(x,x2,f),mix(y,y2,f),w,col)
    }
    const pos=(x,a,b)=>min(b,max(a,x));
    function plot([unit,...items],p){
      const n=items.length/2,values=items.filter((_,i)=>i%2);
      const lo=min(0,...values),hi=max(0,...values),scale=418/max(.0001,hi-lo),x0=-209-lo*scale;
      for(let i=0;i<n;i++){
        const y=(i-(n-1)/2)*(n===2?123:98)-6,c=i*.25/n;
        const v=values[i],k=span(p,.04+c,.46+c),col=v<0?red:colors[i];
        pop(-116,y-19,span(p,c,c+.23),()=>txt(items[2*i],0,0,32,ink,true,194));
        pop(113,y-19,span(p,.2+c,.45+c),()=>txt(show(v,unit),0,0,33,col,true,210));
        R(-209,y+7,418,30,14,light);
        const width=v*scale*k;
        R(x0+min(0,width),y+7,abs(width),30,min(14,abs(width)*.48),col);
        if(lo<0)R(x0-2,y+2,4,40,2,deep);
        if(v===0)C(x0,y+22,6,col)
      }
    }
    function sum([unit,...items],p){
      const n=items.length/2,vs=items.filter((_,i)=>i%2),total=vs.reduce((a,b)=>a+b,0);
      const t=span(p,.04,.63)*total;
      R(-214,-130,428,59,16,light);
      let x=-214,r=t;
      for(let i=0;i<n;i++){
        const v=vs[i],w=total?428*min(v,max(0,r))/total:0;
        const y=36+(i-(n-1)/2)*min(78,188/n),f=span(p,.34*i/n,.32+.34*i/n);
        if(w>0)R(x,-130,w,59,12,colors[i]);
        x+=w;r-=v;
        pop(0,y,f,()=>{
          C(-192,0,15,colors[i]);txt(items[i*2],-84,-1,31,ink,true,172);
          txt(show(v,unit),106,-1,32,colors[i],true,213)
        })
      }
      if(total===0)txt('合计 0',0,-103,30,deep,true,270)
    }
    function equations(parts,p){
      const n=parts.length,d=min(119,298/n),h=min(83,d-10);
      for(const [i,s]of parts.entries()){
        const final=i===n-1,t=span(p,i*.58/n,i*.58/n+.26);
        pop(0,(i-(n-1)/2)*d-5,t,()=>{
          tab(0,0,440,h,s,final?deep:lightSet[i%3],final?white:ink,final?35:32)
        })
      }
    }
    function ruler([unit,top,v,target,label],p){
      const X=value=>-199+398*value/top,x=X(target);
      const high=label==='上限',alert=label==='触发值';
      const bad=alert?v>=target:high?v>target:v<target;
      const main=bad?red:teal,r=span(p,.21,.68),xx=X(v*r);
      title(show(v,unit)+' '+(abs(v-target)<.000001?'＝':v>target?'＞':'＜')+' '+show(target,unit));
      R(-199,-16,398,30,15,light);
      if(v*r>0)R(-199,-16,xx+199,30,15,main);
      for(const value of [0,top]){
        const xp=X(value);rod(xp,16,xp,24,4,steel);
        txt(print(value),xp,46,24,steel,true,72)
      }
      const k=span(p,0,.22);
      line(x,-47,x,25,k,deep);
      pop(pos(x,-129,129),-69,k,()=>tab(0,0,194,45,label+' '+print(target),deep,white,27));
      dot(xx,-1,main,15);
      pop(0,106,span(p,.45,.72),()=>tab(0,0,339,62,'本次 '+show(v,unit),main,white,33))
    }
    function count([n,active,label,unit],p){
      const cols=n<=6?n:n<=12?ceil(n/2):n===16?8:ceil(n/3),rows=ceil(n/cols);
      const dx=min(83,436/cols),dy=min(84,163/rows),d=min(dx-6,dy-7,69);
      title(label+' · '+active+' '+unit);
      for(let i=0;i<n;i++){
        const j=floor(i/cols),k=i%cols,hot=i<active,v=span(p,.48*i/n,.48*i/n+.2);
        const x=(k-(min(n-j*cols,cols)-1)/2)*dx,y=-4+(j-(rows-1)/2)*dy;
        pop(x,y,v,()=>{
          R(-d/2,-d/2,d,d,11,hot?teal:light);
          if(hot)tick(0,0,d*.62,white,v);
          else C(0,0,5,steel)
        })
      }
      note('总数 '+n+'　其中 '+active,p,.56,111)
    }
    function halve([q],p){
      title('从十六格逐次对半分');
      const j=span(p,.06,.72)*q,done=floor(j),r=16/pow(2,done);
      for(let i=0;i<16;i++){
        const x=-184+52.5*(i%8),y=-44+81*floor(i/8);
        const remove=i>=r?1:i>=r/2&&done<q?span(j-done,.02,.9):0;
        group(x,y,1,0,1,1-.78*remove);
        R(-23,-33,46,66,9,remove>.6?steel:blue);R(10,-6,6,12,3,white);end()
      }
      note('线索 '+done+' 条　保留 '+r+' 格',p,.14)
    }
    function singleCash([a,b,i,fold],p){
      const v=span(p,.05,.38),k=fold?span(p,.31,.7):0;
      arrow(-208,0,220,0,6,deep);
      arrow(-117,0,-117,80,11,red,v);
      arrow(117,0,117,-82,11,teal,v);
      txt('今天',-117,-27,28,ink,true,130);txt('一年末',117,30,28,ink,true,132);
      pop(-117,109,v,()=>txt('−'+a+' 万',0,0,32,red,true,164));
      pop(117,-119,v,()=>txt('＋'+b+' 万',0,0,32,teal,true,164));
      if(fold){
        arrow(94,-65,-117,-65,7,blue,k);
        pop(-104,-112,span(p,.51,.75),()=>tab(0,0,215,56,print(b/(1+i/100))+' 万',blue,white,31));
        pop(114,105,k,()=>txt('折现率 '+i+'%',0,0,27,ink,true,218))
      }
    }
    function windows([s,e,mode],p){
      const X=d=>-202+30*(d-6),k=span(p,.04,.52);
      title('测试线占用 · 整点交接');
      for(const [i,[start,finish]]of [[9,12],[s,e]].entries()){
        const y=i?24:-54,c=i?teal:blue;
        R(-202,y-28,390,56,13,light);
        const w=(finish-start)*30*span(p,i*.16,.42+i*.16);
        R(X(start),y-28,w,56,10,c);
        if(w>21)txt(i?'乙':'甲',X(start)+w/2,y-1,26,white,true,28);
        if(mode>0)for(const v of [start,finish])line(X(v),y+28,X(v),62,k,c,3)
      }
      const a=max(s,9),b=min(e,12);
      if(mode===2&&b>a){
        const f=span(p,.31,.64);
        R(X(a),-26,(b-a)*30*f,22,6,orange)
      }
      [6,9,12,15,19].forEach(v=>txt(v,X(v),76,23,steel,true,64));
      note(mode===2?'重叠 '+max(0,b-a)+' 小时':'甲 9 至 12 点　乙 '+s+' 至 '+e+' 点',p,.48,121)
    }
    function engagement([c,d,step],p){
      title('值班主管 · 参与度');
      const X=k=>-174+87*k;
      const items=['不知晓','抵制','中立','支持','领导'];
      for(const [i,word]of items.entries()){
        const x=X(i);
        tab(x,0,83,60,word,i===c?blue:step&&i===d?teal:light,i===c||step&&i===d?white:ink,26)
      }
      const k=span(p,.05,.35);
      pop(X(c),-62,k,()=>tab(0,0,62,52,'C',blue));
      if(step>0)pop(X(d),64,span(p,.2,.47),()=>tab(0,0,62,52,'D',teal));
      if(step===2&&c!==d)arrow(X(c),63,X(d)-Math.sign(d-c)*37,63,7,deep,span(p,.41,.70));
      note(step===2?(c===d?'当前和期望重合':'从当前 C 看向期望 D'):step?'D 指期望状态':'C 指当前状态',p,.55,120)
    }
    function packages([a,b,step],p){
      const X=n=>-153+39*(n-1);
      title('上级工作编号');
      const names=['甲','乙'];
      for(let n=1;n<=10;n++){
        const x=X(n),first=n<=6,last=n>=a&&n<=b;
        txt(n,x,-65,25,ink,true,33);
        const error=step&&first===last&&p>.41;
        for(let i=0;i<2;i++){
          const y=i?48:-12,f=span(p,.14*i+.023*n,.3+.14*i+.023*n),hot=i?last:first;
          if(n===1)txt(names[i],-204,y,29,colors[i]);
          pop(x,y,f,()=>{
            R(-17,-24,34,48,9,error?hot?red:peach:hot?colors[i]:light);
            if(hot)tick(0,0,23,white,f);else if(error)C(0,0,5,red)
          })
        }
      }
      note(step?'重 '+max(7-a,0)+' 项　漏 '+(10-b+max(0,a-7))+' 项':'甲 1 至 6　乙 '+a+' 至 '+b,p,.51)
    }
    function dependency([a,b,step],p){
      const X=k=>k?148:-148,Y=i=>i?66:-93;
      for(const i of [0,1]){
        const y=Y(i),v=i?b:a;
        R(-146,y-27,292,54,20,light);
        txt(i?'乙活动':'甲活动',0,y-1,30,ink,true,154);
        for(const u of [0,1]){
          const x=X(u),q=i<=step&&v===u,fg=q?white:ink;
          tab(x,y,130,65,u?'完成 F':'开始 S',q?colors[i]:gray,fg,28)
        }
      }
      const k=span(p,.1,.47);
      if(step===2){
        const x=X(a),end=X(b),d=span(p,.07,.71);
        line(x,-57,x,-14,clamp(d*3),deep,7);
        if(a!==b)line(x,-14,end,-14,clamp(d*3-1),deep,7);
        arrow(end,-14,end,31,7,deep,clamp(d*3-2));
      }else if(step===1)arrow(X(b),-15,X(b),31,7,teal,k);
      else arrow(X(a),-57,X(a),-8,7,blue,k);
      txt(step===2?'甲在前，乙在后':'看'+(step?'乙':'甲')+'的约束点',0,125,25,deep,true,402)
    }
    function paths([c,a,b,focus],p){
      const k=span(p,.02,.31),r=span(p,.22,.59);
      const boxW=31,exit=-212+c*boxW;
      title('共用 '+c+' 天　两支同时开始');
      R(-212,-36,c*boxW*k,58,13,focus===2?violet:deep);
      if(k>.7)txt(c,-212+c*boxW/2,-8,31,white,true,60);
      for(let i=0;i<2;i++){
        const y=i?48:-62,v=i?b:a,x=exit+6;
        const col=i===focus?violet:colors[i],len=boxW*v;
        line(exit,-7,exit,y,k,col,6);
        R(x,y-27,len*r,54,12,col);
        if(r>.6)txt((i?'乙 ':'甲 ')+v,x+len*r/2,y-1,29,white,true,len*r-8);
        pop(173,y,span(p,.38+.08*i,.63+.08*i),()=>{
          tab(0,0,94,56,(v+c)+' 天',v===max(a,b)?deep:light,v===max(a,b)?white:steel,26)
        })
      }
      note(a===b?'两支同长 · '+(c+a)+' 天':(a>b?'甲':'乙')+'支更晚 · '+(c+max(a,b))+' 天',p,.57)
    }
    function earned([t,money,step],p){
      const X=t=>-156+57*t,Y=v=>76-1.36*v,f=span(p,.04,.4);
      const x=X(money/20),y=Y(money),g=span(p,.22,.63);
      arrow(-156,76,221,76,5,deep);arrow(-156,76,-156,-135,5,deep);
      for(let j=0;j<=6;j++){
        const h=X(j);txt(j,h,101,22,steel,true,45);
        if(j%2===0&&j)txt(20*j,-198,Y(j*20),22,steel,true,68)
      }
      txt('万元',-70,-120,25,deep);txt('月',215,103,23,deep);
      line(X(0),Y(0),X(6),Y(120),f,blue,8);
      if(step>0){
        line(-156,y,x,y,clamp(g*2),teal,5);
        line(x,y,x,76,clamp(g*2-1),teal,5);
        if(g>.25)dot(x,y,teal,11)
      }
      if(step===2){
        const at=X(t);
        line(at,76,at,-91,span(p,.35,.62),violet,4);
        if(g>.56)dot(at,76,violet,9)
      }
      txt(step===2?'已过 '+t+' 月　挣得 '+money/20+' 月':step?'挣值 '+money+' 万　对应 '+money/20+' 月':'计划每月 20 万元',0,132,24,deep,true,418)
    }
    function message([i],p){
      const words=['送达','理解','认可','行动'];
      title('得到哪些反馈');
      for(let j=0;j<4;j++){
        const x=(j-1.5)*113,hot=i>=j,k=span(p,j*.116,j*.116+.23);
        if(j)arrow(x-74,-18,x-39,-18,7,hot?teal:steel,k);
        pop(x,-18,k,()=>{
          C(0,0,36,hot?teal:light);
          if(hot)tick(0,0,39,white,k);else txt('?',0,0,36,steel);
          txt(words[j],0,68,30,ink,true,102)
        })
      }
      note('最多能确认到'+words[i],p,.52)
    }
    function wires([n,m,step],p){
      const count=n+m,points=Array.from({length:count},(_,k)=>{
        const angle=-PI*.5+k*PI*2/count;
        return [181*cos(angle),100*sin(angle)-30]
      });
      const edges=[[],[],[]];
      for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)edges[+(i>=n)+ +(j>=n)].push([i,j]);
      for(let j=0;j<=step;j++)for(const [idx,[a,b]]of edges[j].entries()){
        const v=idx/edges[j].length,k=step===j?span(p,.41*v,.41*v+.31):1;
        line(...points[a],...points[b],k,[step===0?blue:gray,teal,red][j],[4,5,8][j])
      }
      points.forEach(([x,y],i)=>{
        const fresh=i>=n;
        if(fresh&&!step)return;
        dot(x,y,fresh?red:deep,fresh?18:14);
        if(fresh)txt(i-n+1,x,y-1,24,white,true,25)
      });
      const v=edges.map(e=>e.length);
      note(step===0?'原来共 '+v[0]+' 条':step===1?'新旧联系 '+v[1]+' 条':'新人间 '+v[2]+' 条　共新增 '+(v[1]+v[2]),p,.53)
    }
    function priority([a,b,step],p){
      for(let i=1;i<=5;i++){
        const y=104-i*43,x=-147+i*63;
        txt(i,-148,y,24,deep);
        txt(i,x,94,24,deep);
        for(let j=1;j<=5;j++){
          const xx=-147+j*63,v=i*j,hot=a===i&&b===j;
          const color=v<5?teal:v<12?violet:red;
          const k=span(p,.035*(5-i+j),.035*(5-i+j)+.24);
          const chosen=hot&&p>.32;
          pop(xx,y,k,()=>{
            R(-29,-19,58,38,9,chosen?deep:step===2?(v<5?sea:v<12?lilac:peach):light);
            if(step||!chosen)txt(step?v:'·',0,0,24,chosen?white:step===2?color:steel,true,45);
            else tick(0,0,26,white,1)
          })
        }
      }
      txt('概率',-201,-24,24,ink,true,60);txt('影响',-148,94,24,ink,true,76);
      txt(step===2?'低 1–4　中 5–11　高 12–25':'概率 '+a+' 级　影响 '+b+' 级',0,126,25,deep,true,428)
    }
    function makeBuy([n],p){
      const X=v=>-161+22*v,Y=v=>68-v*2.22,k=span(p,0,.42);
      arrow(-161,68,217,68,5,deep);arrow(-161,68,-161,-135,5,deep);
      for(const v of [0,4,8,12,16])txt(v,X(v),89,22,steel,true,45);
      for(const v of [24,40,80])txt(v,-198,Y(v),23,ink,true,56);
      line(X(0),Y(24),X(16),Y(56),k,blue,7);
      line(X(0),Y(0),X(16),Y(80),k,teal,7);
      txt('自制',-83,-118,26,blue);txt('外购',-5,-118,26,teal);
      dot(X(8),Y(40),deep,10);
      const q=span(p,.25,.68);
      line(X(n),68,X(n),min(Y(5*n),Y(24+2*n))-12,q,violet,4);
      if(q>.33){
        dot(X(n),Y(24+2*n),blue,8);
        if(n!==8)dot(X(n),Y(5*n),teal,8)
      }
      txt('台数 '+n+'　自制 '+(24+2*n)+' 万　外购 '+(5*n)+' 万',0,126,25,deep,true,427)
    }
    function cloudLab([i,stage],p){
      const names=['计算、存储','系统、运行环境','预约应用','账号和业务设置'];
      for(let j=0;j<4;j++){
        const y=90-j*68,owned=j<=i,col=owned?blue:teal;
        pop(0,y,span(p,.115*j,.115*j+.25),()=>{
          tab(-76,0,280,59,names[j],owned?pale:sea,deep,29);
          tab(145,0,141,59,stage?owned?'云厂商':'馆方':owned?'已托管':'馆方',col,white,28)
        })
      }
      const y=56-68*i;
      line(-222,y,221,y,span(p,.42,.69),deep,5)
    }
    function recoveryLab([a,b,step],p){
      const X=v=>-27+3.2*v,k=span(p,.02,.57),x=X(0);
      title('故障发生在 10 点');
      arrow(-211,0,212,0,6,steel);rod(x,-71,x,75,6,deep);
      const q=step===1?1:k,r=step===0?0:k;
      arrow(x,-33,X(-a),-33,12,a>15?red:blue,q);
      if(step)arrow(x,34,X(b),34,12,b>30?red:teal,r);
      dot(x,0,deep,11);
      pop(-130,-73,q,()=>txt('回退 '+a+' 分',0,0,28,a>15?red:blue,true,197));
      if(step)pop(107,73,r,()=>txt('中断 '+b+' 分',0,0,28,b>30?red:teal,true,217));
      note(step?'中断目标 30 分钟':'回退目标 15 分钟',p,.5,121)
    }
    function checks([a,b,c,n],p){
      const items=[a,b,c];
      title('同一笔请求');
      items.forEach((s,i)=>{
        const x=(i-1)*152,good=i<n;
        const k=span(p,.16*i,.16*i+.29),color=good?teal:i===n?red:steel;
        if(i)arrow(x-108,-16,x-45,-16,7,color,k);
        pop(x,-16,k,()=>{
          C(0,0,42,good?teal:i===n?peach:light);
          if(good)tick(0,0,49,white,k);else txt('?',0,0,42,color);
          txt(s,0,77,30,ink,true,125)
        })
      });
      note(n===3?'业务结果已核对':'先补'+items[n]+'证据',p,.51)
    }
    function limitsLab([n,h,step],p){
      const X=v=>-204+25.5*(v-7),c=n<10||n>h,d=n<12||n>16;
      for(let j=0;j<=min(step,1);j++){
        const y=-81+j*103,a=j?12:10,b=j?16:h,col=colors[j];
        const k=span(p,.12*j,.12*j+.33);
        txt((j?'控制界限 ':'合同规格 ')+a/10+' 至 '+b/10+' 秒',0,y-42,27,deep,true,420);
        R(-204,y-17,408,34,11,light);
        R(X(a),y-17,(X(b)-X(a))*k,34,11,col);
        const v=span(p,.28+j*.08,.61+j*.08);
        if(v>.02)dot(X(7+(n-7)*v),y,(j?d:c)?red:deep,14)
      }
      for(const i of [8,12,16,20,23])txt(i/10,X(i),67,23,steel,true,72);
      note('实测 '+n/10+' 秒　'+(step===0?c?'不合格':'合格':d?'单点越界':'单点未越界'),p,.56,116)
    }
    function rolling([now,at,mode],p){
      const X=v=>(v-4.5)*55;
      title('每格一周');
      for(let j=1;j<=8;j++){
        const col=j<now?gray:j===now||mode&&j===now+1?teal:light;
        pop(X(j),-28,span(p,j*.035,j*.035+.23),()=>tab(0,0,49,70,String(j),col,col===teal?white:ink,30))
      }
      if(mode)line(X(now)-20,20,X(now+1)+20,20,span(p,.24,.48),teal,9);
      if(mode===2)arrow(X(at),82,X(at),29,9,violet,span(p,.38,.72));
      note(mode===2?'指定任务在第 '+at+' 周':mode?'本轮细化第 '+now+'、'+(now+1)+' 周':'本周为第 '+now+' 周',p,.48)
    }
    function last([n,g,step],p){
      const H=v=>v*183/max(n,g),limit=59-H(g);
      for(let i=0;i<10;i++){
        const x=-182+40*i,v=i===9?n:4,t=span(p,i*.03,i*.03+.36);
        const h=H(v)*t,col=v>g&&step===2?red:i===9?violet:blue;
        R(x-16,59-h,32,h,7,col);
        if(t>.86&&h>28)txt(v,x,59-h/2,23,white,true,31)
      }
      const a=(36+n)/10;
      if(step===1)line(-207,59-H(a),207,59-H(a),span(p,.34,.69),deep,6);
      if(step===2)line(-207,limit,207,limit,span(p,.34,.69),red,6);
      note(step===2?'上限 '+g+' 分　最长 '+n+' 分':step?'平均 '+a+' 分钟':'九人 4 分　一人 '+n+' 分',p,.49)
    }
    function spread([d,g,step],p){
      const X=v=>-195+55*v;
      for(let v=0;v<=7;v++)txt(v,X(v),69,24,steel,true,41);
      for(let j=0;j<2;j++){
        const y=-91+91*j;
        R(-196,y-4,386,8,4,gray);
        txt(j?'乙':'甲',-220,y,24,deep,true,29);
        for(let i=0;i<3;i++){
          const v=4+(j?d*(i-1):0),z=span(p,.12*i+.06*j,.41+.12*i+.06*j);
          const offset=j&&d?0:(i-1)*25;
          pop(mix(X(4),X(v),z),y+offset,z,()=>dot(0,0,step===2&&v>g?red:colors[j],10))
        }
      }
      if(step===1)line(X(4),-138,X(4),45,span(p,.31,.71),violet,4);
      if(step===2)line(X(g),-138,X(g),45,span(p,.31,.71),red,5);
      note(step===2?'每笔上限 '+g+' 分':step?'均值线 4 分钟':'两组三笔观测 · 分钟',p,.47,117)
    }
    function lpLab([cap,h,x,y,step],p){
      const X=n=>-143+45*n,Y=n=>65-31*n;
      arrow(-143,65,198,65,5,deep);arrow(-143,65,-143,-147,5,deep);
      for(let i=0;i<=6;i++){
        txt(i,X(i),87,22,steel,true,34);
        if(i)txt(i,-169,Y(i),22,steel,true,39)
      }
      txt('小',-202,-121,25,ink);txt('大',209,64,25,ink);
      const k=span(p,.04,.55);
      line(X(0),Y(cap),X(cap),Y(0),k,blue,5);
      line(X(max(0,(h-6)/2)),Y(min(h,6)),X(h/2),Y(0),k,teal,5);
      for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
        if(i+j>cap||2*i+j>h)continue;
        const a=span(p,.027*(i+j),.33+.027*(i+j));
        if(a>.08)dot(X(i),Y(j),deep,6*a)
      }
      if(step){
        pop(X(x),Y(y),span(p,.41,.68),()=>dot(0,0,red,12));
        note('大 '+x+' 箱　小 '+y+' 箱　'+(3*x+2*y)+' 单',p,.52,122)
      }else{
        C(-184,123,8,blue);txt('箱数上限',-101,123,25,deep,true,142);
        C(20,123,8,teal);txt('工时上限',113,123,25,deep,true,142)
      }
    }
    function assignLab([v,step],p){
      const chosen=!step?[0,0,-1]:v>7?[0,2,1]:[1,0,2],mat=[[4,5,10],[2,6,7],[6,3,v]];
      for(let j=0;j<3;j++){
        const y=-62+59*j;
        txt(['甲','乙','丙'][j],-182,y,30,deep);
        for(let i=0;i<3;i++){
          const x=-76+i*119;
          const high=chosen[j]===i,t=span(p,.1*j+.041*i,.42+.1*j+.041*i);
          if(!j)txt(['扫码','打包','送书'][i],x,-122,28,ink,true,111);
          pop(x,y,t,()=>tab(0,0,106,50,mat[j][i],high?step?teal:red:light,high?white:ink,32))
        }
      }
      note(step?'合计 '+min(v+7,14)+' 人时':'两人都选扫码 · 冲突',p,.49,119)
    }
    function cashLab([r,step],p){
      const a=[-50,-80,40,60,60,60,60];
      const pv=(r,i)=>a[i]/pow(1+r/100,i);
      const net=r=>a.reduce((s,c,i)=>s+pv(r,i),0);
      if(step===2){
        title('把两次试算放在一起');
        for(const [j,k]of [25.78,25.79].entries()){
          const v=net(k);
          pop(0,j*80-49,span(p,.21*j,.37+.21*j),()=>{
            tab(-127,0,181,64,k+'%',pale,deep,30);
            arrow(-21,0,15,0,7,steel);
            tab(121,0,198,64,(v>0?'＋':'')+print(v,4)+' 万',v>0?teal:red,white,29)
          })
        }
        note('在正负之间 · 约 25.79%',p,.52);return
      }
      title(step?'折现率 '+print(r)+'% · 现值':'原现金流 · 万元');
      for(const [i,c]of a.entries()){
        const x=-199+i*66,f=span(p,i*.044,.38+i*.044),v=step?pv(r,i):c,h=abs(v)*f*.85;
        const col=v<0?red:teal;
        R(x-20,v<0?-9:-9-h,40,h,9,col);
        if(f>.8)txt(print(v,step?1:0),x,v<0?h+10:-28-h,22,col,true,71);
        txt(i,x,103,24,deep,true,53)
      }
      rod(-223,-9,223,-9,4,steel);
      txt(step?'合计约 '+print(net(r),4)+' 万元':'第 0 年至第 6 年',0,132,24,ink,true,421)
    }
    const custom={plot,sum,equations,ruler,count,halve,singleCash,windows,engagement,packages,dependency,paths,earned,
      message,wires,priority,makeBuy,cloudLab,recoveryLab,checks,limitsLab,rolling,last,spread,lpLab,assignLab,cashLab};
    return function(s,p,t,unit,index){
      if(!s.drawing||t<unit.at)return false;
      const [k,...values]=s.drawing;
      if(!Object.hasOwn(custom,k))return original(s,p,t,unit,index);
      group(0,0,1,0,1,1,'lab-'+k);
      frameSheet();custom[k](values,p);end();return true
    }
  }
});
