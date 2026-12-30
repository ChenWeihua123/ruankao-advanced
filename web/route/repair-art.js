'use strict';
/* 小约在答题纸、关键条件与真实结果之间穿行。所有动作都可以逐帧重放。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./page-art.js'));
  else root.RepairArt=make(root.PageArt)
})(typeof window==='undefined'?globalThis:window,function(PageArt){
  return function(api){
    const original=PageArt(api);
    const {R,C,group,end,rod,arrow,txt,tick,miniNote,frameSheet,mix,span,clamp,spring,ink,deep,steel,blue,white,butter,orange,mint,pale}=api;
    const {round,ceil,max,min,PI,sin,cos}=Math;
    const teal='#087C70',red='#AF4429',faint='#FFE6D7',violet='#6852B4',grey='#BCCFDF';
    function pop(x,y,p,draw){
      if(p<=.001)return;
      const k=.87+.13*spring(p);
      group(x,y+12*(1-p),k,0,k,p);draw();end()
    }
    function tab(x,y,w,h,s,bg,fg=white,sz=30){
      R(x-w/2,y-h/2,w,h,min(17,h*.45),bg);txt(s,x,y-2,sz,fg,true,w-17)
    }
    function note(s,p,from=.43){
      pop(0,115,span(p,from,from+.24),()=>miniNote(0,0,s,29,white,deep,409))
    }
    function picked([letter,...lines],p){
      const top=span(p,0,.20),z=.94+.06*spring(top),hit=span(p,.31,.56);
      group(24*(1-top),-9+7*(1-top),z,.047*(1-top));
      R(-232,-146,464,293,28,'#F6C9A2');R(-232,-154,464,293,28,white);
      R(-209,-135,418,80,19,faint);
      C(-153,-95,29,red);txt(letter,-153,-96,36,white,true,46);
      txt('你选的答案',0,-96,32,red,true,225);
      const k=span(p,.12,.41),j=span(p,.22,.51);
      rod(135,-110,mix(135,165,k),mix(-110,-80,k),10,red);
      rod(165,-110,mix(165,135,j),mix(-110,-80,j),10,red);
      lines.forEach((s,i)=>txt(s,0,18+54*(i-(lines.length-1)/2),lines.length>1?36:39,ink,true,418));
      const w=139+min(lines[0].length,10)*17;
      R(-w/2,99,w*hit,8,4,orange);
      end()
    }
    function join([a,b,c],p){
      for(const [i,label]of [a,b].entries()){
        const x=i?117:-117,col=i?teal:blue,v=span(p,.02+i*.15,.30+i*.15);
        pop(x,-107,v,()=>tab(0,0,218,74,label,col));
        const z=span(p,.12+i*.13,.48+i*.13);
        if(z){
          rod(x,-70,x,mix(-70,-10,clamp(z*2)),8,col);
          const pos=mix(x,0,clamp(z*2-1));if(z>.5)rod(x,-10,pos,-10,8,col);
          C(pos,mix(-70,-10,clamp(z*2)),10,col)
        }
      }
      arrow(0,-8,0,54,8,deep,span(p,.54,.7));
      pop(0,94,span(p,.56,.79),()=>tab(0,0,326,74,c,deep,white,34))
    }
    function bits(values,p){
      const [n,remain,answer]=values.map(Number),k=span(p,.21,.67);
      txt('八个等可能的柜格',0,-116,31,ink,true,412);
      for(let i=0;i<n;i++){
        const col=i%(n/2),x=(col-1.5)*97,y=i<n/2?-40:41;
        const keep=col<remain/2;
        const g=keep?1:1-.83*span(k,.1*(3-col),.94);
        group(x,y,1,0,1,g);R(-43,-35,86,68,11,keep&&k>.19?teal:blue);
        R(25,-7,7,16,3,white);txt(i+1,-6,-2,31,white,true,58);end()
      }
      note(n+' → '+remain+' 格　获得 '+answer+' 比特',p,.58)
    }
    function links(values,p,star=false){
      const [n,m]=values.map(Number),count=star?n:n+m;
      const pts=Array.from({length:count},(_,i)=>{
        const r=i*2*PI/count-PI*.5;
        return [173*cos(r),101*sin(r)-31]
      });
      const line=([x,y],[u,v],k,w,col)=>{if(k>0)rod(x,y,mix(x,u,k),mix(y,v,k),w,col)};
      if(star){
        for(let i=0;i<n;i++)line([0,-31],pts[i],span(p,i*.38/n,.35+i*.38/n),9,teal);
        C(0,-31,36,deep);txt('中',0,-34,31,white,true,53)
      }else{
        for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)line(pts[i],pts[j],1,3,'#D4E1EA');
        for(let i=0;i<m;i++)for(let j=0;j<n;j++){
          const k=(n*i+j)*.38/(m*n);
          line(pts[n+i],pts[j],span(p,.06+k,.32+k),5,i?teal:blue)
        }
        line(pts[n],pts[n+1],span(p,.57,.76),10,red)
      }
      pts.forEach(([x,y],i)=>{
        const fresh=!star&&i>=n,rad=fresh?21:14;
        C(x,y,rad+3,white);C(x,y,rad,fresh?i===n?blue:teal:deep);
        if(fresh)txt(i-n+1,x,y,25,white,true,30)
      });
      note(star?'中心到 '+n+' 人　共 '+n+' 条':m+' × '+n+' ＋ 1 ＝ '+(n*m+1)+' 条新连线',p,.57)
    }
    function connect(v,p){
      const points=[[-159,40],[0,-111],[159,40]];
      for(const [i,[a,b]]of [[0,1],[1,2],[0,2]].entries()){
        const [x,y]=points[a],[u,w]=points[b],k=span(p,.08+i*.26,.39+i*.26);
        rod(x,y,u,w,8,grey);
        if(i<2&&k)rod(x,y,mix(x,u,k),mix(y,w,k),12,i?teal:blue);
        const X=(x+u)/2,Y=(y+w)/2;
        C(X,Y,23,i===2?faint:white);txt(v[i],X,Y-2,31,i===2?red:ink,true,42);
        if(i===2)rod(X-18,Y+19,mix(X-18,X+18,k),mix(Y+19,Y-18,k),6,red)
      }
      points.forEach(([x,y],i)=>{C(x,y,35,deep);txt('ABC'[i],x,y-2,32,white,true,49)});
      note(v[0]+' ＋ '+v[1]+' ＝ '+(+v[0]+ +v[1])+'　省去 AC',p,.61)
    }
    function regrets(v,p){
      const nums=v.map(Number),rows=['甲','乙','丙'];
      const best=[max(nums[0],nums[2],nums[4]),max(nums[1],nums[3],nums[5])];
      const worst=rows.map((_,i)=>max(best[0]-nums[2*i],best[1]-nums[2*i+1]));
      const sel=worst.indexOf(min(...worst));
      const loss=p>=.27;
      (loss?['方案','旺季差','淡季差','最大差']:['方案','旺季','淡季']).forEach((t,i)=>txt(t,-181+115*i,-124,26,deep,true,102));
      rows.forEach((t,i)=>{
        const y=-64+i*57,w=span(p,.39+.088*i,.55+.09*i);
        txt(t,-181,y,30,ink,true,72);
        for(const j of [0,1]){
          const x=-66+115*j,actual=nums[i*2+j];
          tab(x,y,108,49,String(loss?best[j]-actual:actual),loss?pale:faint,deep)
        }
        pop(164,y,w,()=>tab(0,0,106,49,worst[i],i===sel&&p>.66?teal:blue))
      });
      if(p<.66)txt('旺季最高 '+best[0]+'　淡季最高 '+best[1],0,113,27,ink,true,416);
      else note('取最小　'+rows[sel]+' 的最大差为 '+worst[sel],p,.65)
    }
    function shorten(values,p){
      const [n,days,both]=values.map(Number),move=span(p,.18,.65);
      const len=312/n,lo=-117,maxTime=n-(both?days:0),finish=lo+len*(n-(both?days*move:0));
      for(let j=0;j<2;j++){
        const y=-78+j*115,current=n-(j&&!both?0:days*move),x=lo+len*current;
        txt(j?'路径乙':'路径甲',-174,y,28,deep,true,105);
        for(let i=0;i<n;i++){
          const left=lo+i*len,v=clamp(current-i);
          R(left,y-22,len-4,44,6,pale);
          if(v>0)R(left,y-22,(len-4)*v,44,6,j?teal:blue)
        }
        txt(Math.round(current)+' 天',x-35,y-43,28,ink,true,115)
      }
      const k=span(p,.45,.71);
      if(k)rod(finish+6,-113,finish+6,mix(-113,77,k),6,red);
      note((both?'压共用段':'只压甲支')+'　全部完成需 '+maxTime+' 天',p,.58)
    }
    function bounds(values,p){
      const [limit,v,control]=values.map(Number),k=span(p,.18,.65);
      const length=n=>312*n/limit;
      for(const [i,[name,hi]]of [['规格',limit],['控制',control]].entries()){
        const y=-93+107*i;
        txt(name,-180,y,29,deep,true,99);
        R(-118,y-19,312,40,17,pale);
        R(-118,y-19,length(hi),40,17,i?teal:blue);
        const x=-118+length(hi);rod(x,y-27,x,y+26,5,ink);txt(hi+' 秒',x,y-47,24,deep,true,93)
      }
      const x=-118+length(v)*k;
      rod(x,-114,x,51,6,red);C(x,-93,10,butter);C(x,14,10,butter);
      note(v+' 秒　规格内，控制线外',p,.55)
    }
    function meetings(values,p){
      const [n,ok,pct,extra]=values.map(Number),r=pct/100;
      const goal=extra?ceil((n*r-ok)/(1-r)-1e-6):ceil(n*r-ok-1e-6);
      const added=round(goal*span(p,.11,.68)),total=n+(extra?added:0);
      const x=i=>-176+(i%n)*39,y=i=>-46+Math.floor(i/n)*51;
      txt(extra?'每新增一场都合格':'保持总数不变',0,-119,30,deep,true,427);
      for(let i=0;i<n+extra*goal;i++){
        const hit=i<ok||i>=(extra?n:ok)&&i<(extra?n:ok)+added;
        const future=i>=total;
        C(x(i),y(i),17,hit?teal:future?pale:faint);
        if(hit)tick(x(i),y(i),21);
        else if(!future)rod(x(i)-7,y(i),x(i)+7,y(i),4,red)
      }
      const count=ok+added,rate=round(count/total*1000)/10;
      const sign=Math.abs(count*100/total-rate)<.00001?' ＝ ':' ≈ ';
      txt(count+' ÷ '+total+sign+rate+'%',0,54,29,rate>=pct?teal:ink,true,433);
      note((extra?'再开':'还差')+' '+goal+' 次，达到 '+pct+'%',p,.64)
    }
    function waiting(values,p){
      const [a,v,b,w,r,each]=values.map(Number),n=a+b;
      const y=k=>68-k*12.7;
      for(let i=0;i<n;i++){
        const u=span(p,.33*i/n,.4+.33*i/n),k=i<a?v:w,x=-181+i*40;
        R(x-15,y(k*u),30,68-y(k*u),8,k>r?red:teal);
        if(u>.73)txt(k,x,k>r?y(k*u)-23:y(r)-29,26,ink,true,39)
      }
      rod(-209,y(r),205,y(r),5,blue);
      txt(r+' 分钟',-138,-115,29,deep,true,172);
      note(each?b+' 人超过 '+r+' 分钟，未通过':(a*v+b*w)+' 分钟 ÷ '+n+' 人 ＝ '+r+' 分钟',p,.52)
    }
    function cargo(values,p){
      const [n,cap]=values.map(Number),big=cap-n;
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*111,when=.18+i*.19;
        const k=i<big?span(p,when,when+.24):0,h=71+50*k,col=k>.5?blue:teal;
        R(x-48,5-h,96,h,12,col);
        R(x-49,-h,98,14,5,k>.5?'#3D98E2':'#38A99A');
        R(x-10,-h+5,20,h-3,4,k>.5?'#6EB2F3':'#4CB9AA');
        tab(x,5-h/2,81,39,(k>.5?3:2)+' 单',white,deep,25);
        txt(k>.5?'2 份':'1 份',x,44,28,ink,true,98)
      }
      note(big+' 大 '+(n-big)+' 小　'+cap+' 份送 '+(n*2+big)+' 单',p,.57)
    }
    const custom={picked,join,links,hub:(a,p)=>links(a,p,true),connect,regrets,shorten,bounds,meetings,waiting,cargo,bits};
    return function(s,p,t,node,index){
      if(!s.drawing)return false;
      const [key,...values]=s.drawing;
      if(!Object.hasOwn(custom,key))return original(s,p,t,node,index);
      group(0,0,1,0,1,1,'repair-'+key);
      if(key!=='picked')frameSheet();
      custom[key](values,p);
      end();return true
    }
  }
});
