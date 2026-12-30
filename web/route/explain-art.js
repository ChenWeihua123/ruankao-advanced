'use strict';
// 正文细讲。画面由片内时钟重新求值，暂停、单步、拖动进度均能还原同一解题状态。
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./page-art.js'));
  else root.ExplainArt=make(root.PageArt)
})(typeof window==='undefined'?globalThis:window,function(PageArt){
  return function(api){
    const fallback=PageArt(api);
    const {R,C,poly,group,end,rod,arrow,txt,tick,frameSheet,mix,span,spring,ink,deep,steel,
      blue,white,butter,orange,mint,pale}=api;
    const {min,max,ceil,round,floor,abs}=Math;
    const teal='#087D72',grape='#6852B4',brick='#AB452B',warm='#FFE5D3',lemon='#FFF2BE',cool='#CFEBFB';
    const colors=[blue,teal,grape,brick],hue=i=>colors[i%4];
    const show=(p,i,n,d=.25)=>span(p,.53*i/max(1,n-1),.53*i/max(1,n-1)+d);
    function pop(x,y,k,paint){
      if(k<.001)return;
      const f=.89+.11*spring(k);
      group(x,y+6*(1-k),f,0,f,k);paint();end()
    }
    function box(s,x,y,w,h,bg=blue,fg=white,size=30){
      R(x-w/2,y-h/2,w,h,min(h*.35,15),bg);
      txt(s,x,y-1,size,fg,true,w-13)
    }
    function line(s,y=115,col=deep,w=450,font=27){box(s,0,y,w,47,col,white,font)}
    function point(x,y,col=blue,r=11){C(x,y,r,col);C(x,y,.39*r,white)}
    function route(a,p){
      // 三至六站，按有向路径在图内换行。最后一站从右向左读时也保留编号。
      const n=a.length,m=n===3?1:n===4?2:3,rows=ceil(n/m);
      const dx=450/m,dy=m===1?91:125,w=dx-(m===1?116:32),h=m===1?60:76;
      for(let i=0;i<n;i++){
        const r=floor(i/m),c=i%m,j=r%2?m-1-c:c;
        const x=dx*(j-(m-1)/2),y=(r-(rows-1)/2)*dy-7;
        const k=show(p,i,n,.21),d=r%2?-1:1;
        if(i){
          if(!c)arrow(x,y-dy+h/2+5,x,y-h/2-5,6,steel,k);
          else arrow(x-d*(dx-w/2-5),y,x-d*(w/2+4),y,5,steel,k)
        }
        pop(x,y,k,()=>{
          box(a[i],0,0,w,h,i===n-1?teal:pale,i===n-1?white:deep,31);
          C(-w/2+7,-h/2+4,17,blue);txt(i+1,-w/2+7,-h/2+3,22,white)
        })
      }
    }
    function ladder(a,p){
      a.forEach((s,i)=>{
        const k=show(p,i,a.length,.28),x=-168+i*42,y=102-56*i;
        const right=x+167;
        R(-215,y+21,215+right,8,4,pale);
        if(i)arrow(x-55,y+40,x-29,y+11,6,steel,k);
        pop(x,y,k,()=>{
          C(0,0,21,hue(i));txt(i+1,0,-1,25,white);
          box(s,97,0,140,45,i===a.length-1?teal:pale,i===a.length-1?white:ink,28)
        })
      })
    }
    function table(a,p){
      const n=a.length===8?2:3,rows=a.length/n;
      const dy=min(90,292/rows),dx=464/n;
      for(let r=0;r<rows;r++){
        const y=-7+(r-(rows-1)/2)*dy;
        const k=show(p,r,rows,.2);
        pop(0,y,k,()=>{
          for(let c=0;c<n;c++){
            const x=(c-(n-1)/2)*dx,focus=r&&c===n-1;
            box(a[r*n+c],x,0,dx-6,dy-7,r?(focus?mint:pale):deep,r?ink:white,r?32:28)
          }
        })
      }
    }
    function wheel(a,p){
      const x=[0,151,0,-151],y=[-111,-5,101,-5];
      for(let i=0;i<4;i++){
        const j=(i+1)%4,k=span(p,.2*i+.05,.2*i+.26),init=span(p,.19*i,.19*i+.17);
        const dir=x[j]>x[i]?1:-1,down=y[j]>y[i]?1:-1;
        arrow(x[i]+dir*52,y[i]+down*33,x[j]-dir*52,y[j]-down*33,7,hue(i),k);
        if(k>0&&k<1)C(mix(x[i]+dir*52,x[j]-dir*52,k),mix(y[i]+down*33,y[j]-down*33,k),8,orange);
        pop(x[i],y[i],init,()=>box(a[i],0,0,155,61,hue(i),white,30))
      }
    }
    function itto([names,times],p,t){
      // 游标用实际的字幕起止时间插值，长清单分为固定页，正在讲的条目始终可见。
      let active=0;
      while(active+1<times.length&&times[active+1]<=t)active++;
      const n=names.length;
      const per=n<=5?n:ceil(n/2),from=floor(active/per)*per;
      const h=min(85,285/per);
      for(let j=0;j<per&&j+from<n;j++){
        const i=from+j,y=(j-(per-1)/2)*h-8,on=i===active;
        const q=span(t,times[i]-.05,times[i]+.36),past=i<active;
        const fg=on?white:ink,bg=on?blue:past?'#DBF3DE':pale;
        R(-225,y-h/2+4,442,h-8,14,bg);
        C(-198,y,18,on?white:past?teal:steel);
        txt(i+1,-198,y-1,23,on?blue:white);
        txt(names[i],18,y-1,31,fg,true,369);
        if(on)R(-219,y-h/2+8,4,(h-16)*q,2,butter)
      }
      if(n>5){
        R(225,-143,6,271,3,pale);R(225,-143,6,271*(active+1)/n,3,teal)
      }
    }
    function quality([all,before,after],p){
      const a=Number(before),b=Number(after),q=span(p,.37,.71),errors=round(mix(a,b,q));
      txt('例 · 重复记录占比',0,-126,28,deep);
      for(let i=0;i<a;i++){
        const x=-171+(i%9)*43,y=-62+54*floor(i/9),fixed=i>=errors;
        R(x-16,y-20,32,40,7,fixed?mint:warm);
        if(fixed)tick(x,y,23,teal);
        else {rod(x,y-9,x,y+1,5,brick);C(x,y+10,3,brick)}
      }
      txt([errors,'÷',all,'=',round(100*errors/all)+'%'].join(' '),0,51,34,ink);
      line(q<.05?'查到重复提交':q<.98?'提交前校验，入库时查重':'复查 · 3% 降到 1%',113,q<.98?brick:teal)
    }
    function deployment([full,stage],p){
      [full,stage].forEach((name,i)=>{
        const y=-78+134*i,n=10;
        const share=i?round(1+3*span(p,.31,.5)+6*span(p,.64,.82)):(p>.4?10:0);
        box(name,-158,y,130,66,pale,deep);
        const left=-60;
        for(let j=0;j<n;j++){
          const x=left+28*j,on=j<share;
          R(x,y-40,23,64,7,on?mint:cool);
          C(x+11.5,y+mix(11,-27,+on),8,on?teal:blue)
        }
        txt('新版流量 '+share*10+'%',73,y+45,24,deep)
      })
    }
    function backup([full,...days],p){
      const slots=[full,...days];
      for(let r=0;r<2;r++){
        const y=-59+137*r;
        txt(r?'增量 · 需要全部后续增量':'差分 · 需要最近一次差分',0,y-52,27,deep);
        slots.forEach((s,i)=>{
          const x=(i-1.5)*113,k=span(p,i*.12+.17*r,i*.12+.17*r+.25);
          const restore=!i||i===3||r;
          box(s,x,y,106,53,pale,steel);
          if(restore)pop(x,y,k,()=>box(s,0,0,106,53,i?teal:blue))
        })
      }
    }
    function recoverytime(names,p){
      const x=[-164,0,164];
      rod(-209,-10,209,-10,6,cool);
      names.forEach((s,i)=>{point(x[i],-10,i===1?brick:blue,13);txt(s,x[i],28,25,ink)});
      arrow(-4,-56,-160,-56,8,brick,span(p,.05,.37));
      arrow(4,-56,160,-56,8,teal,span(p,.45,.79));
      txt('RPO',-91,-105,33,brick);txt('RTO',91,-105,33,teal);
      line('可容忍丢失       恢复时限',103)
    }
    function many(a,p){
      for(let i=0;i<5;i++){
        const y=-118+i*55,value=+a[i*2+1],w=12*value;
        const k=show(p,i,5,.28);
        txt(a[i*2],-181,y,29,ink);
        R(-127,y-15,288,30,11,pale);R(-127,y-15,w*k,30,min(10,w*k/2),hue(i));
        txt(value,199,y,31,deep)
      }
    }
    function times([es,dur,lf,successor],p){
      const ef=es+dur,ls=lf-dur;
      const at=v=>-191+(v-es)*382/(lf-es);
      for(let i=es;i<=lf;i++){
        const x=at(i);
        txt(i,x,-126,26,deep);rod(x,-103,x,41,4,pale)
      }
      const q=span(p,.21,.66);
      for(const [s,left,y,col,k]of [['最早',es,-74,blue,1],['最迟',ls,-1,teal,q]]){
        const x=mix(at(es),at(left),k);
        box(s,x+(at(ef)-at(es))/2,y,at(ef)-at(es),49,col)
      }
      arrow(at(ef)+2,-74,at(successor),-74,6,brick,span(p,.55,.76));
      arrow(at(es),-1,at(ls)-4,-1,6,steel,q);
      line('TF = '+ls+' − '+es+' = '+(ls-es)+'      FF = '+successor+' − '+ef+' = '+(successor-ef),101)
    }
    function xyAxis(x=-167,y=74,right=208,top=-139){
      arrow(x,y,x,top,5,steel);arrow(x,y,right,y,5,steel)
    }
    function ev(a,p){
      const [x0,y0,x1,y1,value,at]=a.map(Number),k=(value-y0)/(y1-y0);
      const es=x0+k*(x1-x0),x=-130+168*k,y=39-130*k;
      xyAxis(-176,61,219,-141);
      rod(-130,39,38,-91,8,blue);point(-130,39);point(38,-91);
      txt(y0,-200,38,24);txt(y1,38,-125,24);
      const q=span(p,.19,.5),r=span(p,.5,.78);
      rod(-173,y,mix(-173,x,q),y,4,brick);
      txt('EV '+value,-123,y-23,24,brick);
      if(q>.98){point(x,y,brick);arrow(x,y+11,x,60,5,brick,r)}
      for(let i=0;i<3;i++)txt([x0,x1,at][i],-130+i*168,83,22,ink);
      line('ES = '+x0+' + '+k+' = '+es+'     AT = '+at,124,deep,452,25)
    }
    function riskgrid([vertical,horizontal],p){
      const power=vertical==='权力',n=power?2:3;
      const m=390/n,h=205/n;
      const ids=power?['令其满意','重点管理','适度监督','随时告知']:['中','高','高','低','中','高','低','低','中'];
      xyAxis(-181,87,224,-154);
      txt(vertical,-211,-65,24,deep,true,57);txt(horizontal,87,120,25,deep);
      ids.forEach((s,i)=>{
        const x=-177+(i%n+.5)*m,y=-128+(floor(i/n)+.5)*h;
        const bg=power?[lemon,warm,pale,mint][i]:({高:warm,中:lemon,低:mint})[s];
        pop(x,y,show(p,i,ids.length,.2),()=>box(s,0,0,m-7,h-7,bg,ink,29))
      });
      if(!power)txt('分级示例',-79,117,23,steel)
    }
    function ranges(names,p){
      names.forEach((s,i)=>{
        const y=-108+i*78,q=show(p,i,3,.31);
        const lo=[143,84,53][i]*q,hi=[149,110,42][i]*q;
        txt(s,-185,y,29,ink);R(44-lo,y-22,lo,44,min(10,lo/2),blue);R(44,y-22,hi,44,min(10,hi/2),orange)
      });
      rod(44,-139,44,81,4,deep);line('例 · 横条越长，影响越大',117)
    }
    function curve(fn,a,b,p,col=blue,thick=5){
      let prev=fn(a);
      for(let i=1;i<=48;i++){
        const pt=fn(mix(a,b,i*p/48));
        rod(...prev,...pt,thick,col);prev=pt
      }
    }
    function cumulate([level],p){
      const f=v=>[v*39-9,64-192/(1+Math.exp(-v))],to=level/100;
      const [x,y]=f(Math.log(to/(1-to))),q=span(p,.5,.79);
      xyAxis(-180,75,211,-147);curve(f,-4,5,span(p,0,.5),teal,7);
      txt(level+'%',-211,y,22,ink);
      rod(-179,y,mix(-179,x,q),y,4,brick);arrow(x,y,x,71,5,brick,span(p,.63,.87));
      if(q>.95)point(x,y,brick);
      txt('P'+level,x,108,27,brick);txt('成本',179,108,23,steel)
    }
    function breakeven(a,p){
      const [fixed,self,buy]=a.map(Number),qty=fixed/(buy-self),cost=qty*buy;
      const x=q=>-163+2.32*q,y=v=>62-.263*v;
      xyAxis(-163,62,218,-148);
      const f=q=>[x(q),y(fixed+self*q)],g=q=>[x(q),y(q*buy)];
      curve(f,0,151,span(p,0,.45),blue);curve(g,0,151,span(p,.17,.68),teal);
      txt('自制 '+fixed+' + '+self+'Q',-52,-119,25,blue);txt('外购 '+buy+'Q',133,3,25,teal);
      if(p>.47){point(...f(qty),brick);arrow(...f(qty),x(qty),61,5,brick,span(p,.5,.8))}
      line('Q = '+qty+' 件，两者都是 '+cost,111)
    }
    function calendar(a,p){
      a.forEach((s,i)=>{
        const y=(i-(a.length-1)/2)*110-7;
        pop(-84,y,show(p,i,a.length,.22),()=>box(s,0,0,250,55,hue(i)));
        if(!i)return;
        const k=show(p,i,a.length,.17);
        arrow(-84,y-74,-84,y-35,7,steel,k);
        pop(99,y-55,k,()=>box('28 天内',0,0,164,52,lemon,ink,28))
      })
    }
    function bell(a,p){
      const fn=v=>[v*61,48-169*Math.exp(-v*v/2)];
      const w=min(3,1+span(p,.21,.4)+span(p,.55,.74));
      const points=[-61*w,48];
      for(let k=0;k<=44;k++)points.push(...fn(mix(-w,w,k/44)));
      points.push(61*w,48);poly(points,mint);
      curve(fn,-3.54,3.54,1,teal,6);
      rod(-215,48,215,48,4,deep);
      for(const i of [-w,w])rod(...fn(i),61*i,48,5,blue);
      const level=floor(w+.00001);
      txt('均值',0,74,25,steel);
      for(const i of [-1,1])txt((i<0?'−':'+')+level+'σ',i*level*61,73,23,blue);
      line('正态分布 · 约 '+a[level-1],120)
    }
    function limits([rule],p){
      const rising=rule==='七点上升',vs=rising?[-2.1,-1.3,-.5,0,.9,1.3,2.3]:[-1,1,-.3,.7,3.55,1.2,-.6];
      const x=i=>i*53-126,y=z=>-31-z*30;
      for(const [s,z]of [['UCL',3],['CL',0],['LCL',-3]]){
        txt(s,-189,y(z),24,deep);rod(-145,y(z),213,y(z),4,z?cool:steel)
      }
      vs.forEach((value,i)=>{
        const k=show(p,i,vs.length,.18);
        if(!k)return;
        if(i)rod(x(i-1),y(vs[i-1]),mix(x(i-1),x(i),k),mix(y(vs[i-1]),y(value),k),5,blue);
        if(k>.89)point(x(i),y(value),value>3||rising&&i===6?brick:teal,10)
      });
      line('示例 · '+rule+'，应调查原因',114)
    }
    function discount(a,p){
      const [r0,y0,r1,y1]=a.map(Number),k=y0/(y0-y1),rate=r0+(r1-r0)*k;
      const x=mix(-131,158,k),q=span(p,.24,.69);
      xyAxis(-178,-28,216,-140);
      const y=v=>-28-v*28;
      txt('0',-203,-27,24,steel);
      txt(r0+'%',-130,2,26,blue);txt(r1+'%',156,-57,26,blue);
      txt('NPV  '+y0,-25,-115,25,teal);
      point(-131,y(y0),teal);point(158,y(y1),brick);
      txt('NPV  −'+abs(y1),45,49,25,brick);
      rod(-131,y(y0),mix(-131,158,q),mix(y(y0),y(y1),q),6,blue);
      if(q>=k){point(x,-28,brick,13);txt('零点',x,-62,23,brick)}
      line('直线插值 · IRR ≈ '+rate.toFixed(2)+'%',111)
    }
    function linear([what],p){
      const opt=what==='顶点',X=v=>-159+43*v,Y=v=>67-v*34;
      xyAxis(X(0),Y(0),216,-148);
      const q=opt?1:span(p,.18,.47);
      group(0,0,1,0,1,q);
      poly([X(0),Y(0),X(5),Y(0),X(4),Y(3),X(0),Y(5)],mint);end();
      rod(X(0),Y(5),X(8),Y(1),5,teal);
      rod(X(3),Y(6),X(5),Y(0),5,blue);
      txt('y',-190,-132,23);txt('x',215,87,23);txt('0',-184,67,22);
      txt('5',X(0)-24,Y(5),22);txt('5',X(5),Y(0)+17,22);
      if(opt){
        const z=mix(3,25,span(p,.06,.73)),x1=max(0,(z-16.8)/4);
        rod(X(x1),Y((z-4*x1)/3),X(z/4),Y(0),6,grape);
        for(const [x,y]of [[0,0],[5,0],[4,3],[0,5]])point(X(x),Y(y),x===4?brick:blue,9)
      }
      if(q>.82){point(X(4),Y(3),brick);txt('(4，3)',125,-64,26,brick)}
      line(opt?'4 × 4 + 3 × 3 = 25 千元':'两条边界相交于 (4，3)',122)
    }
    function transport([phase],p){
      const order=['供需','单价','初配','检验','回路','最优'],n=order.indexOf(phase);
      const prices=[1,3,2,8],initial=[15,0,15,20],sign=[-1,1,1,-1];
      const delta=n===4?round(15*span(p,.41,.78)):n===5?15:0;
      const current=initial.map((a,i)=>a+delta*sign[i]);
      const headings=['甲','乙','供给'],X=i=>[-81,61,184][i],Y=i=>[-66,12,74][i];
      const cost=prices.reduce((v,price,i)=>v+price*current[i],0);
      for(let i=0;i<3;i++){
        txt(headings[i],X(i),-134,24,deep);
        txt(['A 仓','B 仓','需求'][i],-189,Y(i),24,deep);
        if(i===2)continue;
        txt([15,35][i],X(2),Y(i),28,teal);
        txt([30,20][i],X(i),Y(2),28,teal)
      }
      txt('50',X(2),Y(2),26,ink);
      for(let i=0;i<4;i++){
        const x=X(i%2),y=Y(floor(i/2)),add=sign[i]>0;
        const highlight=n===1&&i===0||n===3&&i===1||n===5&&i===0;
        R(x-58,y-31,116,61,12,n===4?(add?mint:warm):highlight?lemon:pale);
        if(n===0)continue;
        if(n===1){pop(x,y,show(p,i,4),()=>txt(prices[i],0,0,31,highlight?brick:ink));continue}
        if(n===2){
          const k=[0,3,1,2][i],f=show(p,k,4);
          if(current[i])pop(x,y,f,()=>txt(current[i],0,0,31,deep));
          continue
        }
        if(n===4)txt(add?'+':'−',x-37,y,30,add?teal:brick);
        const label=highlight?'空':current[i];
        txt(label,x+(n===4?11:0),y,30,highlight?brick:deep)
      }
      if(n===4){
        // 进基格 A乙 起步。减号格只取能同步移动的较小值，随时保持两行两列总数。
        const stops=[[X(1),-107],[X(0),-107],[-147,-100],[-147,44],[X(0),49],[X(1),49],[128,43],[128,-98],[X(1),-107]];
        // 回路贴着四格的外沿，避免盖住数字。
        for(let i=0;i<stops.length-1;i++){
          const q=span(p,i*.046,i*.046+.07);
          (i%2===0?arrow:rod)(...stops[i],...stops[i].map((z,j)=>mix(z,stops[i+1][j],q)),4,teal)
        }
      }
      const foot=['供给 50 = 需求 50','单位运费 · 先配 A 到甲','初始总费用 205','检验数 0 + 7 − 3 = 4','各调 '+delta+' 件 · 费用 '+cost,'检验数 −4 · 最低费用 '+cost];
      line(foot[n],119,n===5?teal:deep)
    }
    function assign3([phase],p){
      // 选第 (甲,2)、(丙,1) 两个零做初始匹配。未匹配乙→标列2→标甲。
      const phases=['缩减','匹配','画线','调整','还原'],i=phases.indexOf(phase);
      const src=[4,1,3,2,0,5,3,2,2],byRow=src.map((v,k)=>v-[1,0,2][floor(k/3)]);
      const reduced=byRow.map((v,k)=>v-Number(k%3===0));
      const fixed=reduced.map((v,k)=>v+(k>5?1:0)+(k%3===1?1:0)-1);
      const chosen=[1,3,8],temp=[1,6],X=j=>-85+122*j,Y=j=>-76+j*63;
      const values=i===0?(p<.28?src:p<.57?byRow:reduced):
        i<3?reduced:i===3?(p<.52?reduced:fixed):p<.49?fixed:src;
      for(let k=0;k<3;k++){
        const marked=i===2&&(k===1?p>.09:k===0&&p>.38),mc=i===2&&k===1&&p>.25;
        txt(['甲','乙','丙'][k],-177,Y(k),29,marked?brick:ink);
        txt('任务 '+(k+1),X(k),-132,24,mc?brick:ink);
        if(marked)tick(-211,Y(k),22,brick);
        if(mc)tick(X(k)+53,-132,21,brick)
      }
      for(let k=0;k<9;k++){
        const x=X(k%3),y=Y(floor(k/3)),v=values[k];
        const on=i===1||i===2?temp.includes(k)&&p>.18:i===4&&chosen.includes(k);
        const cross=k===7,open=k<6&&k%3!==1;
        const bg=on?teal:i===3&&(open||cross)?(cross?lemon:warm):v===0?mint:pale;
        box(String(v),x,y,108,55,bg,on?white:ink,32);
        if(i===3&&p<.53&&(open||cross))txt(cross?'+1':'−1',x+35,y,21,brick)
      }
      if(i===2||i===3&&p<.85){
        const q=i===2?span(p,.51,.72):1,r=i===2?span(p,.62,.82):1;
        rod(X(1)+17,-103,X(1)+17,mix(-103,84,q),5,brick);
        rod(-142,Y(2)+19,mix(-142,213,r),Y(2)+19,5,brick)
      }
      const foot=[p<.28?'原表 · 用时单位为小时':p<.57?'行最小值为 1、0、2':'第一列再减 1','前两行争同一列 · 只能配两对','覆盖第三行和第二列','未覆盖减 1，交叉加 1',p<.49?'三个独立零 · 一人一项':'回原表 · 1 + 2 + 2 = 5 小时'];
      line(foot[i],117,i===4?teal:deep)
    }
    function edge(A,B,w,col=steel,k=1,bdx=0,bdy=0){
      const [a,b]=A,[c,d]=B,dx=c-a,dy=d-b;
      if(k<=0)return;
      rod(a,b,mix(a,c,k),mix(b,d,k),5,col);
      const x=(a+c)*.5+bdx,y=(b+d)*.5+bdy;
      C(x,y,18,white);txt(w,x,y-1,24,col)
    }
    function vertex(name,x,y,col=blue,detail=null,below=false){
      C(x,y,26,col);txt(name,x,y-1,27,white);
      if(detail!==null)txt(detail,x,y+(below?43:-44),23,col)
    }
    function path([phase],p){
      const final=phase==='最短';
      const V=[[-198,-32],[-76,-94],[-76,40],[49,-32],[192,-32]],names='ABCDT';
      const E=[[0,1,2],[0,2,4],[1,3,6],[2,3,1],[3,4,2]];
      for(const [i,j,w]of E)edge(V[i],V[j],w,final&&(i===2||j===2||j===4)?teal:steel);
      for(let k=4;k>=0;k--){
        const active=final||p>=(k===4?.02:k===3?.18:k===0?.65:.41);
        const value=[7,8,3,2,0][k];
        vertex(names[k],...V[k],!active||k===1&&final?steel:teal,active?'F='+value:null,k===2)
      }
      line(final?'经 C 到 D · 4 + 1 + 2 = 7':'从终点向前推，选较短的路',117)
    }
    function graph([phase],p){
      const i=['标号','更新','最短','破圈','生成树'].indexOf(phase);
      const V=[[-175,-29],[-12,-101],[-12,47],[160,-29]];
      const E=[[0,1,4],[0,2,5],[1,2,2],[1,3,6],[2,3,3]];
      const gone=i===4?2:i===3?(p>.58?2:p>.27?1:0):0;
      E.forEach(([a,b,w],j)=>{
        if((j===1&&gone>0)||(j===3&&gone===2))return;
        const active=i===4||i===2&&[1,4].includes(j)||i===0&&p>.28&&j===0||i===1&&(p>.54?[1,4]:[0,3]).includes(j);
        edge(V[a],V[b],w,active?teal:steel)
      });
      const d=i===0?null:i===1&&p<.54?10:8;
      V.forEach(([x,y],j)=>{
        const active=j===0||i===0&&j===1&&p>.28||i===2&&j!==1||i>=3;
        const value=(i===0?[0,p>.28?4:null,p>.28?5:null,null]:[0,4,5,d])[j];
        vertex('ABCD'[j],x,y,active?teal:blue);
        if(i<3&&value!==null)txt(value,x+(j===0?-43:j===3?46:47),y,25,brick)
      });
      const notes=['A 为起点 · 先定 B 为 4',p<.54?'经 B 到 D · 先记 10':'经 C 到 D · 改为 8','A → C → D · 最短距离 8',gone===2?'再删 BD，保留三条边':'在 ABC 中先删 AC','最小生成树 · 4 + 2 + 3 = 9'];
      line(notes[i],117)
    }
    const custom={
      route,ladder,table,wheel,itto,quality,switch:deployment,backup,recoverytime,many,
      float:(a,p)=>times(a.map(Number),p),ev,riskgrid,ranges,cumulate,break:breakeven,calendar,
      bell,limits,discount,linear,transport,assign3,path,graph
    };
    return function(s,p,t,unit,index){
      if(!s.drawing||t<unit.at)return false;
      const [kind,...values]=s.drawing;
      if(!Object.hasOwn(custom,kind))return fallback(s,p,t,unit,index);
      group(0,0,1,0,1,1,'explain-'+kind);
      frameSheet();custom[kind](values,p,t);end();
      return true
    }
  }
});
