'use strict';
/* 共享图稿。网页、视频和印刷文件都用 1152 × 360 的逻辑画布。 */
const atlasArt=(()=>{
 const W=1152,H=360,seq=n=>Array.from({length:n},(_,i)=>i);
 const items=a=>a.reduce((s,x)=>s+x,0),dot=(a,b)=>items(a.map((q,i)=>q*b[i]));
 const graphTypes={流:'先后与去向',环:'关系与反馈',阶:'顺序与层次',比:'对照与判断',支:'组成与联系'};
 const groups=['启动','规划','执行','监控','收尾'];
 const matrix=[
  [[1],[2],[3,4],[5,6],[7]],
  [[],[8,9,10,11],[],[12,13],[]],
  [[],[14,15,16,17,18],[],[19],[]],
  [[],[20,21,22],[],[23],[]],
  [[],[24],[25],[26],[]],
  [[],[27,28],[29,30,31],[32],[]],
  [[],[33],[34],[35],[]],
  [[],[36,37,38,39,40],[41],[42],[]],
  [[],[43],[44],[45],[]],
  [[46],[47],[48],[49],[]]
 ];
 const flowInfo={"f8-1":["制定项目章程",1,1],"f8-2":["制订项目管理计划",3,0],"f8-3":["指导与管理项目工作",1,1],"f8-4":["管理项目知识",1,1],"f8-5":["监控项目工作",2,1],"f8-6":["实施整体变更控制",2,1],"f8-7":["结束项目或阶段",2,1],"f9-1":["规划范围管理",2,0],"f9-2":["收集需求",2,1],"f9-4":["定义范围",2,1],"f9-5":["创建工作分解结构",2,1],"f9-9":["确认范围",2,1],"f9-10":["控制范围",2,1],"f10-1":["规划进度管理",3,0],"f10-2":["定义活动",2,1],"f10-3":["排列活动顺序",2,1],"f10-11":["估算活动持续时间",3,0],"f10-12":["制订进度计划",3,0],"f10-23":["控制进度",2,1],"f11-1":["规划成本管理",3,0],"f11-2":["估算成本",3,0],"f11-3":["制定预算",3,0],"f11-6":["控制成本",2,1],"f12-2":["规划质量管理",3,0],"f12-5":["管理质量",3,1],"f12-7":["控制质量",2,1],"f13-2":["规划资源管理",3,0],"f13-4":["估算活动资源",3,0],"f13-6":["获取资源",2,1],"f13-7":["建设团队",2,1],"f13-8":["管理团队",3,1],"f13-9":["控制资源",2,1],"f14-1":["规划沟通管理",3,0],"f14-3":["管理沟通",2,1],"f14-4":["监督沟通",2,1],"f15-2":["规划风险管理",3,0],"f15-4":["识别风险",3,0],"f15-5":["实施定性风险分析",2,1],"f15-7":["实施定量风险分析",3,1],"f15-11":["规划风险应对",2,1],"f15-12":["实施风险应对",2,1],"f15-13":["监督风险",2,1],"f16-1":["规划采购管理",3,0],"f16-2":["实施采购",2,1],"f16-3":["控制采购",3,0],"f17-1":["识别干系人",3,1],"f17-2":["规划干系人参与",3,1],"f17-3":["管理干系人参与",3,1],"f17-4":["监督干系人参与",3,1]};
 const areas=['整合','范围','进度','成本','质量','资源','沟通','风险','采购','干系人'];
 const pRows=matrix.map(row=>row.reduce((a,b)=>a+b.length,0)),pCols=groups.map((s,i)=>items(matrix.map(row=>row[i].length)));
 const sell=[10,20,30,40],profit=sell.map(q=>sell.map(s=>10*Math.min(q,s)-5*q)),prob=[.1,.3,.5,.1];
 const methods=['乐观法','悲观法','等可能法','最小最大悔值法','期望值法','风险调整法','最小期望悔值法'];
 const bestCol=sell.map((s,i)=>Math.max(...profit.map(row=>row[i]))),regret=profit.map(row=>row.map((v,i)=>bestCol[i]-v));
 function score(m=4,p=prob,k=1){
  const worth=profit.map(row=>dot(row,p)),sd=profit.map((row,i)=>Math.sqrt(dot(row.map(v=>(v-worth[i])**2),p)));
  const loss=[3,6].includes(m),grid=loss?regret:profit;
  const stats=grid.map((row,i)=>[
   Math.max(...row),Math.min(...row),items(row)/4,Math.max(...row),worth[i],worth[i]-k*sd[i],dot(row,p)
  ][m]);
  const best=(loss?Math.min:Math.max)(...stats),win=sell.filter((_,i)=>Math.abs(stats[i]-best)<1e-7);
  return {stats,win,grid,loss,best,worth,sd,inside:dot(bestCol,p),evpi:dot(bestCol,p)-Math.max(...worth)}
 }
 const costs=[[2,3,2,1],[10,8,5,4],[7,6,6,8]],sup=[3,7,5],dem=[4,3,4,4];
 const loops=[[[0,0],[0,3],[1,3],[1,0]],[[2,2],[2,0],[0,0],[0,3],[1,3],[1,2]]];
 const transfer=(g,loop,n)=>g.map((row,i)=>row.map((v,j)=>{
  const k=loop.findIndex(([a,b])=>a===i&&b===j);
  return v+(k<0?0:k%2?-n:n)
 }));
 function haul(g){
  const counts=g.map(row=>items(row)),cols=dem.map((_,j)=>items(g.map(row=>row[j])));
  const fee=g.map((row,i)=>dot(row,costs[i])),total=items(fee);
  const u=[0],v=[];
  for(let n=0;n<7;n++)g.forEach((row,i)=>row.forEach((q,j)=>{
   if(q>0){
    if(u[i]!=null)v[j]=costs[i][j]-u[i];
    else if(v[j]!=null)u[i]=costs[i][j]-v[j]
   }
  }));
  const delta=costs.map((row,i)=>row.map((val,j)=>u[i]+v[j]-val));
  return {g,fee,total,counts,cols,u,v,delta}
 }
 const tables=[haul([[0,0,0,3],[2,0,4,1],[2,3,0,0]])];
 loops.forEach((loop,n)=>{
  const a=tables[n];
  a.theta=Math.min(...loop.filter((_,k)=>k%2).map(([i,j])=>a.g[i][j]));
  tables.push(haul(transfer(a.g,loop,a.theta)))
 });
 const checked=[[1,0,3,5,2,1],[2,1,3,0,0,2],[2,0,1,2,1,1],[2,0,2,1,3,2]],sums=seq(6).map(i=>items(checked.map(row=>row[i])));
 const dec=(n,d=2)=>String(+n.toFixed(d)),lim=x=>Math.max(0,Math.min(1,x));
 const split=part=>part.map(t=>t.split('='));
 const ink='i',blue='b',edge='e',fill='f',main='m',card='c',hot='h',dim='d',rev='r',base='x';
 const theme={
  day:{i:'#1a263a',b:'#315ca8',e:'#c4d0e3',f:'#e8f0fd',m:'#3865b6',c:'#f5f8fc',h:'#244880',d:'#586d8b',r:'#ffffff',x:'#ffffff'},
  night:{i:'#f1f5ff',b:'#a4c8ff',e:'#40577a',f:'#233d64',m:'#77aafa',c:'#1a2942',h:'#bdd7ff',d:'#b6c7e2',r:'#101b2f',x:'#101b2f'},
  dark:{i:'#f2f4fa',b:'#a8c6fa',e:'#424e65',f:'#273a56',m:'#99bcf9',c:'#272b33',h:'#d2e2ff',d:'#bcc6d6',r:'#141a23',x:'#1e1e20'}
 };
 const glyph=c=>!c.trim()?.34:/[Iiltfrj:;.,|1]/.test(c)?.39:/[A-Za-z0-9\\_+\-=/()²³]/.test(c)?.68:1.02;
 const width=s=>items(Array.from(String(s),glyph));
 function scene(key,mode,nodes,phase=1){
  const mark=[],r=split(nodes),N=r.length;
  const at=i=>phase>=1?1:lim(phase*(N+.86)-i),on=i=>at(i)>.22,ac=i=>on(i)?blue:dim;
  const t=(x,y,s,z=27,color=ink,mw=320,align='middle',bold=false)=>{
   if(s==null||s==='')return;
   const size=Math.min(z,Math.floor(Math.max(1,mw)/Math.max(.5,width(s))*10)/10);
   mark.push(['t',x,y,String(s),size,color,align,bold?700:400,mw])
  };
  const box=(x,y,w,h,bg=card,border='',radius=9,l=2)=>mark.push(['r',x,y,w,h,bg,border,Math.min(radius,w/2,h/2),l]);
  const disk=(x,y,s,bg=fill,color='',l=2)=>mark.push(['c',x,y,s,bg,color,l]);
  const line=(pts,color=edge,w=2,dash=0,close=false)=>mark.push(['l',pts,color,w,dash,close]);
  const stroke=(x,y,a,b,color=edge,w=2,dash=0)=>line([[x,y],[a,b]],color,w,dash);
  const arrow=(x,y,a,b,c=main,w=3,dash=0,h=12)=>{
   const phi=Math.atan2(b-y,a-x),u=Math.cos(phi),v=Math.sin(phi);
   stroke(x,y,a-u*3,b-v*3,c,w,dash);
   line([[a-u*h-v*h*.56,b-v*h+u*h*.56],[a,b],[a-u*h+v*h*.56,b-v*h-u*h*.56]],c,w)
  };
  function node(i,x,y,w,h,nd=r[i],hotspot=false){
   const [label,descr]=nd,filled=on(i);
   box(x,y,w,h,filled?(hotspot?fill:card):base,filled&&hotspot?main:edge,10,2);
   if(!filled)return;
   t(x+w/2,y+h*.335,label,Math.min(33,h*.29),hotspot?hot:ink,w-26,'middle',true);
   t(x+w/2,y+h*.697,descr,Math.min(27,h*.25),hotspot?blue:dim,w-23)
  }
  const cap=(x,y,s,mw=500,c=blue)=>t(x,y,s,25,c,mw,'middle',true);
  const banner=(s,y=326)=>{if(phase>.72)cap(576,y,s,1080,hot)};
  function chart(x,y,w,h,data,color=main,dash=0,amt=phase){
   const a=data.map(([u,v])=>[x+w*u,y-h*v]);
   const shown=Math.max(0,Math.min(a.length-1,amt*(a.length-1))),j=Math.floor(shown),ps=a.slice(0,j+1);
   if(j<a.length-1)ps.push(a[j].map((b,i)=>b+(a[j+1][i]-b)*(shown-j)));
   if(ps.length>1)line(ps,color,5,dash);
   return ps.at(-1)
  }
  function grid(rows,weights,opts={}){
   const {x=12,y=8,w=1128,h=344,sz=27,accent=()=>false,muted=()=>false,show=()=>true}=opts;
   const ys=h/rows.length;
   const sizes=weights.map(z=>z*w/items(weights));
   rows.forEach((row,i)=>{
    let xx=x;
    row.forEach((s,j)=>{
     const yy=y+i*ys,ww=sizes[j],go=accent(i,j),low=muted(i,j);
     if(go||!i||i%2===0)box(xx+1,yy+1,ww-2,ys-2,go?fill:card,'',3);
     if(!i||!j||show(i,j))t(xx+ww/2,yy+ys/2,s,Math.min(sz,ys*.69),go?hot:low?dim:!i?blue:ink,ww-14,'middle',!i||go||!j);
     xx+=ww
    });
    if(!i||i===rows.length-1)stroke(x,y+(i+1)*ys,x+w,y+(i+1)*ys,edge,2)
   })
  }
  function compare(){
   const count=N<=5?1:2,lines=Math.ceil(N/count);
   const h=Math.min(84,334/lines),top=180-lines*h/2;
   const w=count===1?1056:552;
   r.forEach(([a,b],i)=>{
    const x=count===1?48:12+576*Math.floor(i/lines),y=top+h*(i%lines);
    const split=count===1?382:226;
    box(x,y+3,w,h-6,on(i)?card:base,edge,9,1.5);
    if(!on(i))return;
    box(x+1,y+4,split-1,h-8,fill,'',8);
    t(x+split/2,y+h/2,a,count>1?27:31,hot,split-23,'middle',true);
    t(x+split+28,y+h/2,b,count>1?26:30,ink,w-split-52,'start')
   })
  }
  function stream(){
   const count=N<=4?N:Math.ceil(N/2),two=N>4;
   const dw=Math.min(382,1132/count),bw=dw-54,bh=two?120:170;
   for(let i=0;i<N;i++){
    const next=i>=count,k=next?2*count-1-i:i;
    const cx=576+(k-(count-1)/2)*dw,cy=two?(next?272:86):180;
    if(i>0){
     if(i===count)arrow(cx,86+bh/2+9,cx,cy-bh/2-10,on(i)?main:edge);
     else {const d=next?-1:1;arrow(cx-d*(dw-bw/2-10),cy,cx-d*(bw/2+11),cy,on(i)?main:edge)}
    }
    node(i,cx-bw/2,cy-bh/2,bw,bh,r[i],i===N-1);
   }
  }
  function cluster(){
   const cols=N===3?3:Math.ceil(N/2),rows=N===3?1:2;
   const w=Math.min(376,1136/cols),h=116;
   const mid=rows===1?92:180,nx=rows===1?246:mid;
   if(rows===1){stroke(576,mid-31,576,mid+30,main,3);disk(576,mid-39,9,main)}
   const pad=rows===1?0:20;
   stroke(576-(cols-1)*w/2,mid+(rows===1?30:0),576+(cols-1)*w/2,mid+(rows===1?30:0),edge,3);
   r.forEach((nd,i)=>{
    const high=i<cols,y=(rows===1?nx:high?mid-h/2-pad-20:mid+h/2+pad+20),cx=576+(i%cols-(cols-1)/2)*w;
    stroke(cx,rows===1?mid+30:mid,cx,y+(high&&rows>1?h/2:-h/2),on(i)?main:edge,3);
    disk(cx,rows===1?mid+30:mid,6,on(i)?main:edge);
    node(i,cx-w/2+11,y-h/2,w-22,h)
   })
  }
  function level(){
   const h=335/N;
   r.forEach(([a,b],i)=>{
    const y=347-(i+.5)*h,w=490-i*275/(N-1),x=320-w/2;
    box(x,y-h/2+4,w,h-8,on(i)?fill:card,on(i)?main:edge,8,1.6);
    if(!on(i))return;
    t(320,y,a,Math.min(h*.57,31),hot,w-20,'middle',true);
    stroke(x+w+14,y,613,y,edge,2.5);
    disk(616,y,5,main);
    t(645,y,b,29,ink,482,'start')
   })
  }
  function ring(join=false){
   const dir=1;
   const pts=seq(N).map(i=>{
    const a=(i*2+(N===4?1:0))*Math.PI/N;
    return [196+128*Math.sin(a)*dir,180-126*Math.cos(a)]
   });
   for(let i=0;i<N;i++){
    const [x,y]=pts[i],[xx,yy]=pts[(i+1)%N],d=Math.hypot(xx-x,yy-y),v=32/d;
    if(join)stroke(x,y,xx,yy,edge,3);
    else arrow(x+(xx-x)*v,y+(yy-y)*v,xx+(x-xx)*v,yy+(y-yy)*v,on(i)?main:edge,3,0,10)
   }
   if(join&&N===4){stroke(...pts[0],...pts[2],edge,2.5);stroke(...pts[1],...pts[3],edge,2.5)}
   const gap=Math.min(83,337/N);
   pts.forEach(([x,y],i)=>{
    disk(x,y,25,on(i)?main:card,on(i)?main:edge);
    if(!on(i))return;
    t(x,y,i+1,26,rev,45,'middle',true);
    const ty=180-(N-1)*gap/2+gap*i;
    disk(426,ty,7,main);
    t(449,ty,(i+1)+'   '+r[i][0],27,blue,311,'start',true);
    t(782,ty,r[i][1],26,ink,355,'start');
    if(i<N-1)stroke(415,ty+gap/2,1140,ty+gap/2,edge,1.3)
   })
  }
function flow(){
   const [name,left,middle]=flowInfo[key],right=left+middle;
   const cols=[seq(left),seq(N-right).map(j=>j+right)];
   ['从哪里来','管理过程','形成什么'].forEach((s,j)=>cap([172,576,980][j],31,s));
   cols.forEach((pos,col)=>{
    const step=Math.min(123,293/pos.length);
    pos.forEach((z,i)=>{
     const cy=205+(i-(pos.length-1)/2)*step,go=on(z);
     const x=col?812:3;
     const a=col?754:340,d=col?804:397;
     line([[a,col?205:cy],[(a+d)/2,col?205:cy],[(a+d)/2,col?cy:205]],go?main:edge,2.4);
     arrow((a+d)/2,col?cy:205,d,col?cy:205,go?main:edge,2.4,0,9);
     node(z,x,cy-(step-12)/2,336,step-12)
    })
   });
   box(404,124,344,162,on(left)?fill:card,on(left)?main:edge,12,2);
   if(on(left)){
    t(576,middle?172:205,name,30,hot,322,'middle',true);
    if(middle){
     const [a,b]=r[left];
     t(576,215,a,26,blue,324);
     t(576,251,b,23,dim,324)
    }
   }
  }
  function sides(){
   node(0,322,13,508,94,r[0],true);
   node(1,322,131,245,98);node(2,585,131,245,98);
   node(3,322,253,508,94,r[3],true);
   node(4,6,94,263,172);node(5,883,94,263,172);
   for(const x of [296,856]){
    stroke(x,61,x,299,edge,3);
    stroke(x-27,180,x+26,180,main,3);
    [61,299].forEach(y=>stroke(x,y,x+(x<576?26:-26),y,edge,3));
    disk(x,180,7,main)
   }
  }
  function bars(nums,words=''){
   const top=words?14:22,h=(words?262:316)/N,m=Math.max(...nums);
   r.forEach(([a,b],i)=>{
    const y=top+(i+.5)*h;
    t(19,y,a,28,ink,235,'start',true);
    box(276,y-10,583,20,card,edge,6,1);
    const w=583*at(i)*nums[i]/m;
    if(w>1)box(276,y-10,w,20,main,'',5);
    if(on(i))t(1124,y,b,27,blue,235,'end',true)
   });
   if(words)banner(words)
  }
  function processMatrix(){
   grid([['领域',...groups,'合计'],...areas.map((s,i)=>[s,...matrix[i].map(v=>v.length||'·'),pRows[i]]),['合计',...pCols,49]],[1.3,1,1,1,1,1,1.2],{
    sz:21,h:352,y:4,show:(i,j)=>on(j-1),accent:(i,j)=>i===11||j===6,muted:(i,j)=>j&&i<=10&&i>0&&!matrix[i-1][j-1]?.length
   })
  }
  function span(){
   const up=key==='f10-15'||key==='f10-16',before=key==='f10-15'||key==='f10-17';
   const rows=up?[['A',1,1],['B',2,2],['C',before?2:4,1],['J',before?4:5,1]]:
    [['A',1,1],['B',2,1],['C',3,2],['D',before?2:3,1],['E',before?3:4,1],['F',5,1]];
   const h=248/rows.length;
   seq(6).forEach(j=>{
    stroke(149+j*193,52,149+j*193,290,edge,1.5,6);
    if(j<5)cap(245+j*193,24,'第 '+(j+1)+' 天')
   });
   const shared=up?'BC':'BD';
   rows.forEach(([k,s,d],i)=>{
    const y=45+(i+.5)*h;
    t(76,y,k,27,shared.includes(k)?blue:ink,90,'middle',true);
    const w=(d*193-10)*lim((phase*1.24-i/rows.length)*rows.length);
    if(w>3)box(154+(s-1)*193,y-h*.32,w,.64*h,shared.includes(k)?main:edge,'',5)
   });
   banner(shared.split('').join(' 与 ')+' 共用一人    ·    '+(before?'第 2 天冲突':up?'错开后第 5 天完成':'错开后仍在第 5 天完成'))
  }
  function chips(coords,links,start=0,wide=false){
   const radius=wide?26:23;
   links.forEach(([a,b,txt,dx=0,dy=-19,critical=false,k=0],j)=>{
    const [x,y]=coords[a],[xx,yy]=coords[b],d=Math.hypot(xx-x,yy-y),v=(radius+5)/d;
    if(phase<(k||j*.73/links.length)+start)return;
    arrow(x+(xx-x)*v,y+(yy-y)*v,xx+(x-xx)*v,yy+(y-yy)*v,critical?main:dim,critical?4:2.6,txt==='虚'?7:0,10);
    if(txt)t((x+xx)/2+dx,(y+yy)/2+dy,txt,wide?28:23,critical?blue:ink,112,'middle',true)
   });
   for(const [k,[x,y]] of Object.entries(coords)){
    disk(x,y,radius,card,edge,2.5);t(x,y,k,wide?28:22,ink,radius*1.8,'middle',true)
   }
  }
  function boxes(coords,links,w=157,h=85){
   links.forEach(([a,b,c,lab],i)=>{
    if(phase<i*.66/links.length)return;
    const u=coords[a],v=coords[b],y=u[1],z=v[1];
    arrow(u[0]+w/2+4,y,v[0]-w/2-5,z,c?main:dim,c?4:2.4,0,10);
    if(lab)t((u[0]+v[0])/2,(y+z)/2-23,lab,23,blue,110)
   });
   Object.entries(coords).forEach(([a,[x,y,b,c]],i)=>{
    const active=c&&phase>i*.61/Object.keys(coords).length;
    box(x-w/2,y-h/2,w,h,active?fill:card,active?main:edge,9,2);
    t(x,b?y-h*.21:y,a,26,active?hot:ink,w-16,'middle',true);
    if(b&&phase>=i*.65/Object.keys(coords).length)t(x,y+h*.21,b,23,active?blue:dim,w-16)
   })
  }
  function route(){
   chips({1:[35,64],2:[151,64],3:[267,64],4:[400,64],5:[552,172],6:[645,64],7:[552,284],8:[815,64],9:[710,284],10:[997,64],11:[848,177],12:[980,284],13:[1086,169]},
   [[1,2,'A 2',0,-22,1],[2,3,'B 4',0,-22,1],[3,4,'C 10',0,-22,1],[4,6,'F 6'],[6,8,'H 6'],[8,10,'I 7'],[10,13,'K 2',40,0],[4,5,'D 4',20,-18,1],[5,8,'虚',-9,-23],[4,7,'E 7',-28,22],[5,7,'G 5',34,0,1],[7,9,'J 8',0,-25,1],[9,11,'L 4',0,-24],[11,12,'虚',15,-20],[9,12,'M 5',0,22,1],[12,13,'N 6',44,5,1]]);
   cap(183,164,'共同前缀   16 天');
   if(phase>.52)cap(178,225,'上支   21 天',340,dim);
   if(phase>.73)cap(178,278,'下支   28 天');
   if(phase>.85)t(816,341,'A B C D G J M N   ·   44 天',25,hot,554,'middle',true)
  }
  function gold(){
   const coords={A:[95,170,'0 — 2',1],B:[330,66,'2 — 20',1],C:[330,233,'2 — 15'],D:[567,66,'20 — 30'],E:[812,66,'30 — 45'],F:[567,233,'20 — 30',1],G:[812,233,'30 — 200',1],H:[1056,170,'200 — 235',1]};
   boxes(coords,[['A','B',1],['A','C'],['B','D'],['D','E'],['B','F',1],['C','F'],['F','G',1],['E','H'],['G','H',1]]);
   banner('各框标最早起止时刻    ·    关键路径 A B F G H    ·    总工期 235')
  }
  function relations(){
   r.forEach(([lab,name],i)=>{
    const x=25+(i%2)*578,y=9+Math.floor(i/2)*177;
    const x1=x+186,x2=x+284;
    box(x,y,528,164,card,edge);
    t(x+24,y+51,lab,30,blue,115,'start',true);t(x+24,y+108,name,25,ink,160,'start');
    for(const [xx,yy,s]of [[x1,y+43,'A'],[x2,y+121,'B']]){
     box(xx,yy-22,190,44,fill,edge,5);
     t(xx+95,yy,s,25,hot,175)
    }
    if(!on(i))return;
    const a=x1+(lab[0]==='F'?190:0),b=x2+(lab[1]==='F'?190:0);
    disk(a,y+43,6,main);line([[a,y+44],[a,y+82],[b,y+82]],main,3);
    arrow(b,y+82,b,y+116,main,3);
    disk(b,y+121,5,main)
   })
  }
  function scale(){
   const p=u=>78+93*u;
   for(let i=0;i<=10;i++){
    t(p(i),69,i,25,dim,67);
    stroke(p(i),105,p(i),231,edge,1.5,7)
   }
   arrow(78,95,1090,95,dim,2);
   stroke(p(3),189,p(3)+372*lim(phase*2.5),189,main,6);
   if(phase>.35)line(seq(19).map(i=>[p(7+i/6),189+(i%2?(i%4===1?12:-12):0)]),blue,3);
   [3,10].forEach(u=>disk(p(u),189,14,fill,main,3));
   if(phase>.25)cap(p(5),261,'实线段');
   if(phase>.5)cap(p(8.5),261,'波形段');
   banner('按最早时间绘制    ·    等待与工作分开读')
  }
  function fish(){
   const a=[1,2,3,4,5,6];
   arrow(24,180,903,180,main,4,0,13);
   a.forEach((i,j)=>{
    const x=155+285*(j%3),y=j>=3?294:66;
    if(!on(i))return;
    stroke(x,y,x+116,180,dim,3);
    node(i,x-137,y-52,274,104)
   });
   node(0,912,111,232,138,r[0],true)
  }
function cumulative(){
   const x=116,y=284,w=938,h=220;
   [0,.23,.85,1].forEach(v=>{
    t(x-20,y-v*h,Math.round(v*100)+'%',23,dim,92,'end');
    stroke(x,y-v*h,x+w,y-v*h,edge,1.5,6)
   });
   arrow(x,y,x,y-h-36,dim);arrow(x,y,x+w+28,y,dim);
   const pts=[[0,0],[.09,.052],[.17,.15],[.25,.23],[.34,.36],[.50,.58],[.59,.72],[.70,.85],[.80,.95],[.96,.982],[1,.99]];
   chart(x,y,w,h,pts,main,0,phase*1.28);
   for(const [i,a,b,s]of [[0,.25,.23,'220'],[1,.5,0,'235'],[2,.70,.85,'245']]){
    if(!on(i))continue;
    const X=x+w*a,Y=y-h*b;
    stroke(X,y,X,b?Y:y-h,blue,2.6,7);
    if(b){stroke(x,Y,X,Y,blue,2.6,6);disk(X,Y,7,main)}
    t(X,320,s,26,blue,126,'middle',true)
   }
   t(1086,320,'万美元',23,dim,114,'end');cap(373,26,'累计概率    ·    按两个分位点示意',560)
  }
  function normal(){
   const f=i=>Math.exp(-.5*((i-45)/15)**2);
   const pts=seq(91).map(i=>[i/90,f(i)]),x=108,y=273,w=936,h=226;
   for(let i=0;i<=Math.floor(60*lim(phase*1.1));i++){
    const X=x+w*i/90;stroke(X,y,X,y-h*f(i),i<=45?fill:edge,10.6)
   }
   stroke(x-40,y,x+w+40,y,dim,2);
   chart(x,y,w,h,pts,main,0,phase*1.4);
   for(const i of [15,30,45,60,75]){
    const a=x+w*i/90,b=y-h*f(i);
    stroke(a,y,a,b,blue,2,7);
    t(a,302,dec(51+(i-45)/15*4.3,1),24,ink,116);
    t(a,339,['−2σ','−σ','均值','＋σ','＋2σ'][i/15-1],21,dim,118)
   }
   if(phase>.44){cap(469,230,'50%');cap(639,230,'34%')}
   cap(912,60,'截止日左侧的面积',358);t(1081,302,'天',22,dim,54)
  }
  function targets(){
   const xs=[[0,0],[35,-10],[-29,27],[-10,-44],[10,33]];
   [0,1,2,3].forEach(j=>{
    const x=146+286*j,y=136;
    [107,72,36].forEach((z,k)=>disk(x,y,z,k===1?fill:base,edge,2));
    stroke(x-107,y,x+107,y,edge,1.5);stroke(x,y-107,x,y+107,edge,1.5);disk(x,y,7,dim);
    if(!on(j))return;
    const tight=j>=2,center=j%2===0;
    xs.forEach(([a,b])=>{
     const size=tight?.4:1,offset=center?0:43;
     disk(x+a*size+offset,y+b*size-offset,5,main)
    });
    t(x,281,center?'靠近靶心':'偏离靶心',26,ink,276,'middle',true);
    t(x,325,tight?'落点集中':'落点分散',23,blue,261)
   })
  }
  function series(label,data,legends,unit='时间',ticks=[],points=[]){
   const x=56,y=291,w=738,h=219;
   t(x,25,label,24,dim,709,'start');
   [0,.25,.50,.75,1].forEach(v=>stroke(x,y-v*h,x+w,y-v*h,edge,1.5,6));
   arrow(x,y,x,y-h-25,dim,2);arrow(x,y,x+w+22,y,dim,2);
   ticks.forEach(([u,s])=>{
    const a=x+w*u;
    stroke(a,y,a,y-h,edge,2,5);
    t(a,y+33,s,22,dim,135)
   });
   t(x+w+12,y+33,unit,22,dim,144,'end');
   const gap=Math.min(77,308/data.length);
   data.forEach((ys,j)=>{
    const yy=177+(j-(data.length-1)/2)*gap;
    const c=[main,dim,blue,ink,hot][j],dash=[0,11,5.5,19,7][j];
    const u=lim(phase*1.39-j*.071);
    const seq=ys.map((v,k)=>Array.isArray(v)?v:[k/(ys.length-1),v]);
    const last=chart(x,y,w,h,seq,c,dash,u);
    if(u>.01){
     disk(last[0],last[1],6,c);
     stroke(847,yy,905,yy,c,4,dash);
     t(924,yy,legends[j],25,c,221,'start',true)
    }
   });
   if(phase>.69)points.forEach(([u,v,s,dx=0,dy=-22])=>{
    const X=x+w*u,Y=y-h*v;
    disk(X,Y,7,main,base,2);
    t(X+dx,Y+dy,s,23,ink,130,'middle',true)
   })
  }
  function graph(){
   const sig=(a,b,scale)=>seq(37).map(i=>scale*Math.exp(-(((i/36-a)/b)**2)));
   const arr=(a,m=100,n=a.length-1)=>a.map((v,i)=>[i/n,v/m]);
   switch(key){
    case 'f6-6':series('当期投入水平',[[.04,.12,.3,.68,.85,.95,.98,.8,.21,.024]],['人力与成本'],'时间',[[.09,'启动'],[.29,'准备'],[.58,'执行'],[.84,'结束']]);break;
    case 'f6-7':series('相对水平',[[.96,.86,.72,.51,.36,.24,.14,.07,.03],[.05,.065,.1,.15,.23,.35,.52,.72,.96]],['不确定性','变更代价']);break;
    case 'f6-12':series('过程组活动水平示意',[sig(.115,.106,.41),sig(.35,.229,.72),sig(.575,.208,1),sig(.53,.402,.38),sig(.926,.07,.36)],groups);break;
    case 'f6-13':series('每轮都要规划、执行和监控',[seq(73).map(i=>.09+.74*Math.sin(i*Math.PI/24)**2),[.18,.23,.25,.21,.26,.24,.21]],['团队投入','持续监控'],'时间',[[.167,'第一轮'],[.5,'第二轮'],[.833,'第三轮']]);break;
    case 'f10-24':series('剩余故事点    ·    练习数据',[arr([100,90,82,70,70,60,55],100,10),[1,0],[[.6,.55],[1,.11]]],['实际','理想','预测'],'天',[[.6,'第 6 天']],[[.6,.55,'55',0,-24],[.6,.4,'40',-27,27],[1,.11,'11',0,-27]]);break;
    case 'f11-5':series('累计金额示意',[[.01,.07,.19,.41,.66,.78,.88],[[0,.28],[.3,.28],[.3,.56],[.49,.56],[.49,.94],[1,.94]],arr([0,11,16,34,63],100,6)],['成本基准','分期拨款','实际支出']);break;
    case 'f11-7':series('价值量    ·    数据日期截面示意',[arr([0,10,28,48],100,5),arr([0,15,37,60,84,100]),arr([0,12,34,54],100,5)],['EV　48','PV　60','AC　54'],'时间',[[.60,'数据日期']]);break;
    case 'f15-1':series('要求的成功概率',[[.18,.56,.73,.85,.93,.99],[.14,.307,.474,.64,.805,.97],[.1,.147,.23,.36,.61,.95]],['风险规避','风险中立','风险冒险'],'投入',[[.48,'同额比较']]);break;
    case 'f18-6':series('偏差区间逐步收窄',[[1,.7,.524,.421,.35],[.25,.25,.25,.25,.25],[0,.09,.14,.18,.2]],['上界','估计中心','下界'],'时间',[[.08,'早期'],[.84,'后期']],[[0,1,'＋75%',48,-20],[0,0,'－25%',43,-35],[1,.35,'＋10%',-32,-21],[1,.2,'－5%',-16,28]]);break;
    case 'f18-13':series('累计完成故事点    ·    练习数据',[arr([0,2,4,9,9,9,9,10,17,24,30],40),[0,.875]],['实际','计划'],'天',[[.6,'第 6 天']],[[.6,.225,'9',0,-24],[1,.75,'30',-11,28],[1,.875,'35',-22,-22]]);break;
    case 'f18-14':series('累计支出    ·    练习数据',[arr([0,11,23,41,50,61]),arr([0,14,27,48,66,80]),arr([0,14,27,48,66,80],100/1.1),arr([0,14,27,48,66,80],125)],['实际 61','计划 80','上界 88','下界 64']);break;
    case 'f20-8':case 't20-2':{
     const data=key==='t20-2'?[6,7,8,9,10,11,12]:[48,49,51,47,53,55,49],center=key==='t20-2'?10:50;
     series(key==='t20-2'?'连续七点升高    ·    练习数据':'个体观测值    ·    练习数据',[data.map(v=>(v-center+7)/14),[13/14,13/14],[.5,.5],[1/14,1/14]],['观测值','UCL  '+(center+6),'CL    '+center,'LCL  '+(center-6)],'样本',[],data.map((v,i)=>[i/6,(v-center+7)/14,String(v)]));break
    }
    default:return false
   }
   return true
  }
  function factory(){
   box(21,125,203,105,card,edge);t(122,178,'选方案',29,ink,188,'middle',true);
   for(let i=0;i<2;i++){
    const y=i?263:91;
    line([[224,178],[303,178],[303,y]],edge,3);
    if(!on(i))continue;
    arrow(303,y,367,y,main);
    disk(431,y,55,i?fill:card,i?main:edge);
    cap(431,y,i?'改造':'新建',102);
    for(let j=0;j<2;j++){
     const z=y+(j?39:-39);
     if(phase<(i*2+j)*.14+.12)continue;
     arrow(490,y,701,z,main,2.5);
     t(593,z+(j?19:-19),j?'40%':'60%',24,blue,130);
     const id=i*2+j;
     t(725,z,[8000,'−3000',7000,1000][id],27,ink,160,'start',true)
    }
    if(phase>.7){
     box(921,y-59,203,118,i?fill:card,i?main:edge);
     t(1022,y-20,'期望净收益',23,dim,184);
     cap(1022,y+20,(i?'4600':'3600')+' 万元',179)
    }
   }
  }
  function tornado(){
   const x=603,y=71;
   t(x,25,'0',24,dim,65);stroke(x,50,x,292,dim,2);
   [['乙',-.42],['丙',.31],['甲',.24]].forEach(([name,v],i)=>{
    const h=y+92*i,l=v*906*at(i);
    t(100,h,name,29,ink,94,'middle',true);
    if(Math.abs(l)>0)box(Math.min(x,x+l),h-15,Math.abs(l),30,v>0?main:dim,'',5);
    if(at(i)>.84)t(x+l+(v<0?-12:12),h,dec(v),23,blue,100,v<0?'end':'start',true)
   });
   banner('练习数据    ·    左侧为负相关，右侧为正相关')
  }
  function flag(){
   const size=key==='t17-2'?N:5;
   grid([['干系人',...r.map(s=>s[0])],['干系人 1','C','','','D',''],['干系人 2','','','C','D',''],['干系人 3','','','','C、D','']],[1.1,...seq(size).map(()=>1)],{h:265,show:(_,j)=>on(j-1),accent:(i,j)=>i>0&&j===4&&on(j-1)});
   banner('C 是当前参与程度，D 是期望程度')
  }
  function gamble(){
   const j=+key.split('-')[1]-19;
   const {stats,win,grid:values,loss}=score(j),ls=loss?'悔值':'利润';
   grid([['进货',...sell.map((a,i)=>j>=4?a+'件 / '+prob[i]:'销量 '+a),['最大','最小','均值','最大','期望','E − σ','期望'][j]],...values.map((row,i)=>[sell[i]+' 件',...row,dec(stats[i])])],[1.1,1,1,1,1,1.1],{
    h:263,show:i=>phase>i*.163,accent:(i,k)=>i>0&&phase>i*.163&&win.includes(sell[i-1])&&[0,5].includes(k)
   });
   banner(methods[j]+'    ·    按'+ls+'计算（元）    ·    选择 '+win.join(' 或 ')+' 件')
  }
  function shipping(){
   const j=+key.split('-')[1]-10,ix=j===5?2:j===4?1:0;
   const m=tables[ix],data=[costs,m.g,m.g,m.delta,m.g,m.g][j],potential=j===2;
   grid([['产地',...dem.map((_,k)=>'B'+(k+1)+(potential?'　v = '+m.v[k]:'')),potential?'行位势':'供给'],...data.map((row,i)=>['A'+(i+1),...row.map(s=>s||j===3?s:'·'),potential?'u = '+m.u[i]:sup[i]]),['需求',...dem,15]],[1,1.2,1.2,1.2,1.2,1.1],{
    h:264,show:i=>phase>.146*i,accent:(i,k)=>i>0&&i<4&&k>0&&k<5&&phase>.146*i&&(j===0?data[i-1][k-1]===1: j===3?data[i-1][k-1]>0:data[i-1][k-1]>0)
   });
   banner(['单位运价    ·    供需平衡，合计 15','初始运量    ·    费用 3 ＋ 44 ＋ 32 ＝ 79','初始运量    ·    在有运量的基格上，u ＋ v ＝ 单位运价','教材检验数    ·    u ＋ v − 单位运价，正值提示可节约','第一轮后的运量    ·    费用从 79 降到 69','最终运量    ·    费用 6 ＋ 31 ＋ 31 ＝ 68'][j])
  }
  function defect(){
   grid([['日期',...r.map(a=>a[0]),'合计'],...checked.map((row,i)=>['第 '+(i+1)+' 天',...row,items(row)]),['合计',...sums,items(sums)]],[1.1,1,.95,.92,1.36,1.36,1.36,.8],{
    show:(i,j)=>phase>(j<7&&i<5?i*.12:.72),accent:(i,j)=>(i===5||j===7)&&phase>.70,sz:25
   })
  }
function plot(){
   const pts=[[0,0],[0,4],[1,4],[3,2],[3,0]],c=([x,y])=>[130+x*135,304-y*62];
   arrow(75,304,671,304,dim,2);
   arrow(130,332,130,13,dim,2);
   t(665,333,'x',24,blue,60);t(93,27,'y',24,blue,60);
   for(const [p,q]of [[[0,4],[3.7,4]],[[3,0],[3,4.35]],[[.49,4.51],[3.9,1.1]]])stroke(...c(p),...c(q),edge,2,6);
   line(pts.map(c),main,4,0,true);
   pts.forEach(([x,y],i)=>{
    if(!on(i))return;
    const [X,Y]=c([x,y]),label=r[i][0];
    disk(X,Y,7,i===2?hot:main);
    t(X+[-30,-31,0,33,0][i],Y+[19,0,-30,0,33][i],label,25,hot,64,'middle',true);
    const yy=92+52*i;
    if(i===2)box(676,yy-25,453,50,fill,'',5);
    t(704,yy,label,25,hot,73,'start',true);
    t(858,yy,'( '+x+' , '+y+' )',25,ink,170);
    t(1080,yy,x+3*y,26,blue,85,'end',true)
   });
   cap(857,34,'顶点坐标',167);cap(1040,34,'x ＋ 3y',147)
  }
  function tree(){
   const city=key==='f21-9',cut=key==='f21-7';
   const coords=city?[[62,152],[252,45],[252,264],[544,45],[544,264],[833,45],[833,264],[1068,153]]:
    [[98,156],[360,45],[789,45],[1037,156],[789,262],[360,262],[570,156]];
   const keep=city?[[1,2,1],[3,4,1],[1,3,2],[7,8,2],[6,7,4],[3,5,5],[5,6,5]]:
    [[1,7,3],[7,6,3],[2,7,3],[2,3,1],[3,5,2],[3,4,7]];
   const others=city?[[2,3,3],[2,4,2],[2,5,7],[4,6,8],[4,7,6],[5,7,6],[6,8,4]]:
    [[1,6,10],[4,5,8],[7,5,5],[7,3,4],[5,6,4]];
   function link([a,b,val],chosen=false){
    const [x,y]=coords[a-1],[p,q]=coords[b-1];
    const h=Math.abs(x-p)<25,diag=x!==p&&y!==q;
    stroke(x,y,p,q,chosen?main:edge,chosen?4:2.8,chosen?0:5);
    const factor=city&&diag&&[2,3,4,5].includes(a)&&p-x>230?.28:.5;
    const xx=x+factor*(p-x)+(h?23:0),yy=y+factor*(q-y)+(diag?-4:h?0:-18);
    if(diag)disk(xx,yy,17,base);
    t(xx,yy,val,23,chosen?blue:dim,64,'middle',true)
   }
   others.forEach((e,i)=>{if(!cut||phase<.14+i*.14)link(e)});
   keep.forEach((e,i)=>link(e,city?phase>i*.105:cut&&phase>.075+i*.105));
   coords.forEach(([x,y],i)=>{disk(x,y,27,card,edge);t(x,y,'V'+(i+1),21,ink,45,'middle',true)});
   if(cut)banner('连通 7 个点    ·    6 条边    ·    总长 19');
   else if(city)banner('连通 8 个点    ·    7 条边    ·    总长 20 千米');
   else banner('先看 V4 的两条候选边    ·    保持连通')
  }
  function address(){
   const stations=[1,2,5,9,8],cost=[2,1,1,7],acc=[0,2,3,4,11],reverse=key==='f21-4';
   stations.forEach((a,i)=>{
    const cx=106+i*235;
    if(i>0){
     arrow(cx-183,154,cx-52,154,dim,3);
     cap(cx-116,118,cost[i-1],64)
    }
    const chosen=on(reverse?4-i:i);
    disk(cx,154,45,chosen?fill:card,chosen?main:edge);
    t(cx,154,'V'+a,29,hot,76,'middle',true);
    if(chosen)t(cx,242,'('+acc[i]+' , '+(stations[i-1]||0)+')',26,blue,201)
   });
   cap(576,36,reverse?'从 V8 倒查前驱，复原路径':'从 V1 正向标号    ·    选取 V8 路径上的顶点',1045);
   banner('箭线上标边长    ·    下方依次标累计距离与前驱编号')
  }
  function fileTree(){
   const small=key==='f9-6';
   if(small){
    [[6,26],[323,26],[641,26],[296,217],[650,217]].forEach(([x,y],i)=>{
     const w=i<3?236:301;
     if(i>0&&i<3)arrow(x-70,y+57,x-8,y+57,on(i)?main:edge);
     node(i,x,y,w,114,r[i],i===2)
    });
    line([[759,140],[759,177],[446,177],[446,215]],main,3);
    line([[759,177],[801,177],[801,215]],main,3);
    t(147,269,'同层举例',26,blue,235);
    return
   }
   const size=1120/(N-1);
   node(0,379,12,394,115,r[0],true);
   stroke(576,127,576,168,main,3);stroke(16+size/2,168,1136-size/2,168,edge,3);
   r.slice(1).forEach((a,j)=>{
    const x=16+size*j;
    stroke(x+size/2,168,x+size/2,207,on(j+1)?main:edge,3);node(j+1,x+6,207,size-12,132)
   })
  }
  function transportLayers(){
   if(key==='f2-1'){
    r.forEach(([a,b],i)=>{
     const y=10+129*i;
     if(i>0){
      arrow(387,y-47,387,y-5,main,2.7);
      t(440,y-25,i===1?'北向接口':'南向接口',24,blue,225,'start')
     }
     if(!on(i))return;
     box(89,y,656,80,i===1?fill:card,edge);
     t(246,y+40,a,28,ink,264,'middle',true);t(557,y+40,b,26,blue,316)
    });
    if(phase>.58){
     arrow(758,179,855,179,main);
     box(870,140,260,80,fill,edge);
     cap(1000,179,'其他控制器',241);
     cap(864,104,'东西向接口',264)
    }
   }else{
    const positions=[[3,123],[229,123],[455,123],[681,236],[681,9],[925,9]];
    positions.forEach(([x,y],i)=>node(i,x,y,215,110,r[i],i===2));
    for(const [a,b]of [[0,1],[1,2],[4,5]]){
     const [x,y]=positions[a];
     arrow(x+215,y+55,positions[b][0],y+55,on(b)?main:edge,2,0,6)
    }
    if(phase>.35){
     line([[563,122],[563,64],[641,64]],main,3);arrow(640,64,677,64,main,3);
     line([[563,234],[563,292],[641,292]],dim,3,7);arrow(641,292,677,292,dim,3,7);
     arrow(790,232,790,125,dim,3,7);
     t(821,178,'可选',24,dim,100,'start')
    }
   }
  }
  function staircase(){
   if(key==='f6-8'){
    r.forEach(([a,b],j)=>{
     const x=7+j*189,y=12+50*j;
     if(j)line([[x-20,y-9],[x-12,y-9],[x-12,y+41],[x,y+41]],edge,3);
     node(j,x,y,169,86)
    })
   }else{
    const labels=['挂号','缴费','报告查询'];
    seq(3).forEach(j=>{
     const x=21+j*379;
     t(x+173,317,'增量 '+(j+1),28,ink,250,'middle',true);
     for(let i=0;i<=j;i++){
      const y=204-i*88;
      if(phase<.048+.25*j+.05*i)continue;
      box(x,y,344,78,i===j?fill:card,i===j?main:edge);
      t(x+172,y+39,labels[i],29,i===j?hot:dim,320,'middle',true)
     }
    })
   }
  }
  function vignette(){
   if(key==='f18-11'){
    grid([['日期','已完成','剩余','总量'],['昨天',30,50,80],['今天',40,50,90]],[1,1,1,1],{h:247,show:(i,j)=>on(j-1)&&phase>i*.17,accent:(i,j)=>i===2&&j===3&&on(2)});
    banner('练习数据    ·    对比两个日期的总量')
   }else if(key==='f18-12'){
    const x=[95,552,1002];
    stroke(95,164,1002,164,edge,5);
    for(const [i,s]of ['登记','开工','交付'].entries()){
     if(phase<i*.31)continue;
     disk(x[i],164,12,main);cap(x[i],100,s,155);
     t(x[i],40,['周一','周三','周五'][i]+'  9 时',25,ink,180)
    }
    if(phase>.24){arrow(552,210,1002,210,main,3);cap(778,255,'周期时间',326)}
    if(phase>.5){arrow(95,294,1002,294,dim,3);cap(555,336,'提前期',286)}
   }else{
    grid([['成员','周一','周二','记录完整度'],['甲','满意','难过','两次'],['乙','满意','未填写','一次']],[.86,1,1,1.17],{h:250,show:(i,j)=>on(j-1),accent:(i,j)=>i===2&&j===2&&on(1)});
    banner('练习情境    ·    横看变化，竖看同一天的反馈')
   }
  }
  function compareSides(){
   const vals=[.1,.3,.5,.7,.9].reverse(),sc=[.05,.1,.2,.4,.8];
   const h=[...sc,...sc.slice().reverse()];
   cap(365,25,'威胁    ·    消极影响',480);cap(882,25,'机会    ·    积极影响',480);
   grid([['概率',...h.map(v=>v.toFixed(2))],...vals.map(p=>[p.toFixed(1),...h.map(b=>((p*1000*b+.001)/1000).toFixed(2))])],[1.1,...seq(10).map(()=>1)],{
    y:53,h:293,sz:23,show:(i,j)=>phase>i*.067+(j>5?.31:0),accent:(i,j)=>i>0&&j>0&&i<=3&&[5,6].includes(j)&&phase>.53
   });
   stroke(632,53,632,345,main,2.5)
  }
  const wire=(pts,c=main,w=3,dash=0)=>{
   if(pts.length>2)line(pts.slice(0,-1),c,w,dash);
   arrow(...pts.at(-2),...pts.at(-1),c,w,dash,11)
  };
  function diamond(){
   const governance=key==='f3-5';
   const coords=governance?[[576,58],[168,180],[576,302],[984,180]]:[[168,180],[576,58],[576,302],[984,180]];
   const order=governance?[0,1,2,3]:[1,0,2,3];
   const pairs=[[0,1],[1,2],[2,3],[3,0]];
   if(!governance)pairs.push([0,2],[1,3]);
   for(const [a,b]of pairs){
    const i=order[a],j=order[b];
    stroke(...coords[i],...coords[j],on(i)&&on(j)?main:edge,3)
   }
   if(governance){
    for(const [x,y]of coords)stroke(576,180,x,y,edge,3);
    box(413,144,326,72,fill,main);cap(576,180,'组织的治理责任',300)
   }
   coords.forEach(([x,y],i)=>node(i,x-157,y-52,314,104))
  }
  function uml(){
   r.forEach(([a,b],i)=>{
    const x=12+Math.floor(i/3)*574,y=64+(i%3)*116;
    box(x,y-50,554,100,on(i)?card:base,edge);
    if(!on(i))return;
    const s=x+36,d=x+214;
    if(i===1)arrow(s,y,d,y,main,3,9,17);
    else if(i===2||i===5){
     stroke(s,y,d-32,y,main,3,i===5?9:0);
     line([[d-32,y-18],[d,y],[d-32,y+18]],main,3,0,true)
    }else if(i===3||i===4){
     stroke(s+54,y,d,y,main,3);
     line([[s,y],[s+27,y-16],[s+54,y],[s+27,y+16]],main,3,0,true);
     if(i===4)for(let k=-24;k<=24;k+=2){
      const dy=(25-Math.abs(k))*16/27;
      stroke(s+k+27,y-dy,s+k+27,y+dy,main,3)
     }
    }else stroke(s,y,d,y,main,3);
    t(x+262,y-17,a,30,hot,276,'start',true);
    t(x+262,y+20,b,25,dim,276,'start')
   })
  }
  function rollup(){
   const id=+key.slice(1).split('-')[0],area=id-8,ls=matrix[area],ix=ls.flat(),names=Object.values(flowInfo);
   const tip=id===12;
   const values=ix.map((v,i)=>[groups[ls.findIndex(cell=>cell.includes(v))],names[v-1][0],r[i][1]]);
   grid([['过程组',areas[area]+'管理过程','识别线索'],...values],[.76,1.8,1.4],{
    y:8,h:tip?251:343,sz:ix.length>5?26:28,
    show:(i,j)=>on(i-1),accent:(i,j)=>i>0&&j===1&&on(i-1)
   });
   if(tip)banner('另看范围管理    ·    确认范围    ·    正式接受可交付成果',306)
  }
  function quality(){
   node(0,15,80,212,126,['规划质量管理','指标与标准']);
   node(1,296,80,242,126,['管理质量','分析与改进'],true);
   node(2,656,80,226,126,r[2],true);
   node(4,937,80,201,126,['确认范围','验收决定']);
   if(on(1))arrow(232,143,288,143);
   if(on(2)){
    wire([[420,74],[420,49],[770,49],[770,73]],dim);
    cap(595,21,'测试与评估文件',404,dim);
    
   }
   if(on(3)){
    wire([[770,212],[770,270],[420,270],[420,212]],main,4);
    cap(595,311,'测量结果反馈给管理质量',473)
   }
   if(on(4)){
    
    wire([[816,212],[816,245],[1038,245],[1038,212]]);
    cap(988,279,'核实的成果',255)
   }
  }
  function configuration(){
   if(key==='f19-1'){
    const p=[[24,0,['草稿','可反复完善']],[448,2,['正式','受控使用']],[872,3,['修改','按批准内容处理']]];
    box(429,19,716,320,card,edge,17);
    cap(780,48,'变更控制',430);
    for(let [x,i,q]of p)node(i,x,115,254,123,q,i===2);
    if(on(0))wire([[93,109],[93,41],[217,41],[217,109]],dim);
    if(on(1)){arrow(285,178,441,178);cap(363,139,'评审通过',155)}
    if(on(3)){arrow(708,178,866,178);cap(786,139,'批准变更',154)}
    if(on(4)){wire([[998,244],[998,283],[575,283],[575,244]]);cap(784,313,'再次评审通过，形成新正式版',492)}
   }else{
    node(0,20,85,248,172,r[0],true);
    node(1,452,85,248,172,['受控库','集成与验证'],true);
    node(3,884,85,248,172,r[3]);
    if(on(1)){arrow(275,127,444,127);cap(359,86,'复制',145)}
    if(on(2)){arrow(708,127,877,127);cap(792,86,'检出',145)}
    if(on(4)){arrow(877,217,707,217);cap(792,257,'检入',145)}
    if(on(5)){arrow(444,217,275,217);cap(359,257,'更新',145)}
    banner('发布前要验证、确认并取得授权')
   }
  }
  function branches(){
   if(key==='t3-9'){
    node(0,15,99,284,162,['审计抽样','看选择与推断方法'],true);
    node(0,425,18,272,132);
    node(3,425,210,272,132);
    node(1,827,16,303,132);
    node(2,827,210,303,132);
    wire([[303,180],[362,180],[362,84],[419,84]],ac(0));
    wire([[303,180],[362,180],[362,276],[419,276]],ac(3));
    wire([[701,84],[820,84]],ac(1));
    wire([[701,84],[765,84],[765,276],[820,276]],ac(2))
   }else{
    const k=key==='f5-4',q=key==='f23-17',counts=q?[2,1,1]:k?[1,1,2]:key==='f5-15'?[3,1]:[3,1,1];
    const gap=1152/counts.length,nb=gap*.78;
    let ix=0;
    counts.forEach((v,j)=>{
     const x=(j+.5)*gap;
     const h=Math.min(154,330/v);
     for(let i=0;i<v;i++){
      const y=180+h*(i-(v-1)*.5),z=ix++;
      node(z,x-nb/2,y-(h-16)/2,nb,h-16,r[z],z===N-1&&!k);
      if(j>0&&v>1)wire([[x-gap/2,180],[x-gap/2,y],[x-nb/2-6,y]],ac(z));
      if(j<counts.length-1){
       line([[x+nb/2+3,y],[x+gap/2,y],[x+gap/2,180]],ac(z),3);
       if(i===v-1&&counts[j+1]===1)arrow(x+gap/2,180,x+gap-nb/2-5,180,ac(z))
      }
     }
    })
   }
  }
  function headTree(){
   const count=N-1,step=1140/count,wide=step-20;
   if(on(0))line([[576,125],[576,173]],main,3);
   stroke(6+step/2,173,1146-step/2,173,edge,3);
   node(0,370,13,412,110,r[0],true);
   for(let i=0;i<count;i++){
    const x=6+step*(i+.5);
    stroke(x,173,x,212,ac(i+1),3);
    disk(x,173,5,ac(i+1));node(i+1,x-wide/2,212,wide,135)
   }
  }
  function drills(){
   const j=+key.split('-')[1];
   if(j===9){
    grid([['每件产品','A','B','C','D','资源上限'],['甲原料',1,10,2,3,'18000 kg'],['乙原料',3,2,5,4,'13000 kg'],['利润',8,20,12,15,'元 / 件']],[1.36,1,1,1,1,1.42],{h:262,show:(i,j)=>on(i),accent:(i,j)=>j===5&&i>0&&i<=2&&on(i)});
    banner('目标    ·    最大化 8A ＋ 20B ＋ 12C ＋ 15D')
   }
   if(j===16){
    const a=[[2,15,13,4],[10,4,14,15],[9,14,16,13],[7,8,11,9]],s=[4,2,1,3];
    grid([['人员','任务一','任务二','任务三','任务四','行最小值'],...a.map((row,i)=>['A'+(i+1),...row,Math.min(...row)])],[1,1,1,1,1,1.22],{h:267,show:(i,j)=>phase>.055*i,accent:(i,j)=>i>0&&phase>.35+.095*i&&s[i-1]===j});
    banner('每行每列各选一格    ·    4 ＋ 4 ＋ 9 ＋ 11 ＝ 28')
   }
   if(j===17){
    grid([['投资额',0,100,200,300,400],['甲',0,300,600,1000,'—'],['乙',0,500,1000,1200,'—'],['丙','—',400,800,1100,1500]],[1.3,1,1,1,1,1],{h:258,show:i=>on(i-1),accent:(i,j)=>i>0&&j===[0,1,3,3][i]&&phase>.65});
    banner('单位为万元    ·    横杠项不可选    ·    甲 0、乙 200、丙 200 时收益为 1800')
   }
   if(j===18){
    grid([['储量','较暖','正常','较冷','行最小值'],['10 吨','−100','−175','−300','−300'],['15 吨','−150','−150','−250','−250'],['20 吨','−200','−200','−200','−200'],['列最大值','−100','−150','−200','−200']],[1.2,1,1,1,1.2],{h:265,show:(i,j)=>on(j===4?Math.max(i-1,2):i-1),accent:(i,j)=>phase>.67&&i>=3&&j>=3});
    banner('价格取负值    ·    鞍点在储 20 吨和较冷的交点    ·    收益为 −200 元')
   }
  }
  function recurrence(){
   const stages=[[['A',14]],[['B1',13],['B2',10]],[['C1',8],['C2',7],['C3',7]],[['D1',3],['D2',4]],[['E',0]]];
   const choice=[0,1,1,0,0],path=[4,3,4,3];
   const cx=i=>85+i*245,cy=(i,j)=>175+92*(j-(stages[i].length-1)/2);
   stages.forEach((column,i)=>column.forEach(([s,n],j)=>{
    const ok=on(4-i),hotspot=choice[i]===j;
    box(cx(i)-73,cy(i,j)-33,146,66,ok&&hotspot?fill:card,ok&&hotspot?main:edge);
    cap(cx(i),cy(i,j),s+(ok?'   ·   '+n:''),129,ok&&hotspot?hot:ink)
   }));
   arrow(895,26,264,26,dim,2);cap(1006,26,'倒推余程',201,dim);
   for(let i=0;i<4;i++){
    const a=cy(i,choice[i]),b=cy(i+1,choice[i+1]);
    if(on(4-i)){
     arrow(cx(i)+78,a,cx(i+1)-78,b,main,3);
     cap(cx(i)+122,(a+b)/2-26,path[i],61)
    }
   }
   banner('框中为到终点的最短余程    ·    最优路线 4 ＋ 3 ＋ 4 ＋ 3 ＝ 14 公里',332)
  }
  function directed(){
   const dots={1:[57,174],2:[378,41],4:[378,174],3:[378,302],5:[737,41],6:[737,174],7:[737,302],8:[1060,41],9:[1060,174]};
   const arcs=[[1,2,2,-13,-17,true],[1,4,8,0,20],[3,1,1,-8,20],[2,4,6,25,0],[4,3,7,25,0],[2,5,1,0,-20,true],[5,4,5,10,16],[6,4,1,0,21],[7,4,2,-15,16],[3,7,9,0,20],[6,5,3,24,0],[6,7,4,24,0],[8,5,2,0,-20],[5,9,1,0,-25,true],[9,6,6,0,21],[9,7,3,21,16],[9,8,7,26,0,true]];
   const step=[1,2,5,9,8];
   arcs.forEach(([a,b,n,dx,dy,chosen])=>{
    const [x,y]=dots[a],[u,v]=dots[b],d=Math.hypot(u-x,v-y),m=32/d;
    const active=chosen&&on(step.indexOf(b));
    arrow(x+(u-x)*m,y+(v-y)*m,u+(x-u)*m,v+(y-v)*m,active?main:dim,active?4:2,0,13);
    t((x+u)/2+dx,(y+v)/2+dy,n,23,active?blue:ink,42,'middle',true)
   });
   Object.entries(dots).forEach(([k,[x,y]])=>{
    const idx=step.indexOf(+k),active=idx>=0&&on(idx);
    disk(x,y,27,active?fill:card,active?main:edge);
    t(x,y,'V'+k,23,active?blue:ink,51,'middle',true)
   });
   if(phase>.35)cap(941,296,'注意 V3 指向 V1',314);
   if(phase>.68)cap(941,333,'反向不可走',314)
  }
  function bubble(){
   const x=111,y=279,h=235,w=540;
   arrow(x,y,x,y-h-24,dim,2);arrow(x,y,x+w+32,y,dim,2);
   [[0,0],[1,0],[0,1]].forEach(([a,b])=>cap(x+w*a-24,y-h*b+32*a,a||b?'高':'低',43,dim));
   t(x+w/2,y+43,'可监测性',26,blue,416,'middle',true);
   t(43,153,'邻',25,blue,32);t(43,185,'近',25,blue,32);t(43,217,'性',25,blue,32);
   if(on(1))line([[111,120],[280,165],[393,277]],dim,2.5,8);
   if(on(2))line([[330,39],[446,155],[651,199]],dim,2.5,8);
   const pts=[[151,234,11],[223,201,14],[296,231,9],[170,149,12],[351,140,21],[474,108,28],[578,97,52],[543,205,13],[299,77,26],[226,119,13],[362,198,25],[453,241,16]];
   pts.forEach(([a,b,c],j)=>{
    const rad=c*lim((phase*1.7-.08*j)*3);
    if(rad>2)disk(a,b,rad,j===6?main:fill,j===6?blue:dim,2)
   });
   node(2,716,29,422,123,['气泡越大','影响值越大'],true);
   node(3,716,203,422,123,['区域标记','另查风险可接受程度'])
  }
  function early(){
   if(key==='f10-9'){
    const s=95,w=39;
    arrow(45,298,1116,298,dim,2);
    [0,4,11,13,19,25].forEach(n=>{
     stroke(s+n*w,44,s+n*w,300,edge,2,7);
     t(s+n*w,328,n,25,dim,77,'middle',true)
    });
    const table=[['A',4,13,'4 至 13'],['B',11,15,'FS − 2   ·   13 − 2 ＝ 11'],['C',19,24,'SS ＋ 15   ·   4 ＋ 15 ＝ 19']];
    table.forEach(([k,l,h,s1],j)=>{
     const y=58+91*j;
     cap(42,y,k,62,dim);
     if(j&&!on(j-1))return;
     box(s+l*w,y-18,w*(h-l),36,j?main:dim,'',6);
     t(s+l*w+13,y,l,23,rev,50,'start',true);t(s+h*w-13,y,h,23,rev,50,'end',true);
     t(j===2?s+l*w-33:s+h*w+33,y,s1,27,blue,403,j===2?'end':'start',true)
    })
   }else if(key==='f10-10'){
    boxes({A:[167,90,'完成时刻 8'],B:[167,256,'完成时刻 13'],D:[952,174,'工期 4 天',1]},[['A','D',1],['B','D',1]],259,109);
    if(on(0))cap(580,49,'FS ＋ 1    ·    开始不早于 8 ＋ 1 ＝ 9',520);
    if(on(1))cap(580,282,'FF ＋ 2    ·    完成不早于 13 ＋ 2 ＝ 15',540);
    banner('统一换成开始时刻    ·    取 9 和 15 − 4 中较大者    ·    11 开始')
   }else{
    const x=394,z=88,xs=a=>x+z*a;
    [0,1,2,3,4,5,6,7,8].forEach(n=>{
     stroke(xs(n),53,xs(n),320,n===5?main:edge,n===5?3:1.7,n===5?7:0);
     cap(xs(n),27,n===5?'数据日':n,88,dim)
    });
    ['里程碑    上线','概要    开发与联测','详细    开发','详细    联测'].forEach((s,j)=>{
     const y=92+65*j;
     t(38,y,s,27,j===0?blue:ink,310,'start',true);
     if(!on(j))return;
     if(!j)line([[xs(7),y-20],[xs(7)+20,y],[xs(7),y+20],[xs(7)-20,y]],main,5,0,true);
     else box(xs(j===3?4:1),y-16,z*(j===1?6:3),32,j===1?dim:main,'',6)
    });
    if(on(3))wire([[xs(4)+4,222],[xs(4)+24,222],[xs(4)+24,251],[xs(4)+24,265]])
   }
  }
  function period(){
   if(key==='f6-14'){
    r.forEach(([s,a],i)=>{
     const x=48+i*116,y=46+82*i,w=606*lim((phase*1.4-i*.17)*1.4);
     if(w>42){
      box(x,y-31,w-24,62,card,'',6);
      line([[x,y-31],[x+w-30,y-31],[x+w,y],[x+w-30,y+31],[x,y+31]],main,2.5,0,true);
      if(w>420)cap(x+w/2,y,s+'    ·    '+a,391)
     }
    })
   }else if(key==='f6-1'){
    arrow(66,309,1113,309,dim,2.5);arrow(66,309,66,25,dim,2.5);
    t(85,31,'商业价值',25,blue,223,'start',true);
    node(0,108,169,280,115);
    node(2,790,25,280,115,r[2],true);
    if(on(1)){
     arrow(397,225,779,82,main,5);
     cap(555,108,'项目活动',216)
    }
    if(on(3)){
     stroke(930,146,930,300,dim,2.5,7);
     cap(852,222,'核验收益',137)
    }
    t(1104,335,'时间',24,dim,116,'end')
   }else if(key==='f6-4'){
    arrow(48,223,1112,223,dim,2.5);arrow(48,223,48,24,dim,2.5);
    chart(48,223,1048,191,[[0,.03],[.13,.14],[.23,.38],[.34,.72],[.44,.9],[.57,1],[.72,.97],[.81,.84],[.92,.48],[1,.23]]);
    r.forEach(([k,q],i)=>{
     const x=174+i*265;
     node(i,x-121,242,242,104);
     if(!on(i))return;
     stroke(x,69,x,223,edge,2,6);
     box(x-73,124,146,47,fill,main,7);
     cap(x,147,'项目 '+(i+1),139)
    })
   }else if(key==='f6-9'||key==='f6-11'){
    r.forEach((a,i)=>node(i,14+289*i,61,247,147,a,i>0));
    [0,1,2].forEach(i=>arrow(265+289*i,134,296+289*i,134,ac(i+1),2.5));
    if(on(3)){
     wire([[1004,213],[1004,262],[429,262],[429,213]]);
     cap(714,305,key==='f6-9'?'据回顾结果修订下一次计划':'据反馈调整下一轮优先顺序',685)
    }
   }else if(key==='f6-2'){
    box(15,5,1122,52,card,edge);
    cap(576,31,'组织战略    ·    决定投资方向',711);
    arrow(576,59,576,85,main,2.5);
    box(15,88,1122,202,base,main);
    if(on(1))cap(576,118,'项目组合    ·    统一选择和平衡资源',868);
    node(2,40,151,477,116,['项目集','挂号项目 ＋ 统一身份项目'],true);
    node(3,542,151,281,116,['独立列入的项目','节电改造']);
    node(4,848,151,264,116,r[4]);
    banner('资源可能跨项目共享')
   }else if(key==='f6-15'){
    box(14,9,1124,342,card,edge);cap(576,40,'外部环境    ·    市场与法规',630);
    box(54,75,1044,251,base,main);if(on(1))cap(576,101,'内部环境    ·    组织政策与治理',687);
    node(2,88,132,468,100,r[2],true);
    node(3,598,132,461,100,['独立项目','同样可以创造价值']);
    [322,829].forEach(x=>arrow(x,235,x,262,ac(4)));
    if(on(4))cap(576,286,'运营    ·    承接、维护并验证效益',710)
   }else{
    for(let i=0;i<4;i++)node(i,13+i*290,74,248,122,i===3?['运营','使用与维护']:r[i]);
    [0,1,2].forEach(i=>arrow(265+290*i,135,296+290*i,135,ac(i+1),2.5));
    if(on(3)){
     wire([[1007,200],[1007,234],[724,234],[724,200]]);
     cap(879,263,'修复与调整意见',345)
    }
    if(on(4)){
     wire([[1107,200],[1107,333],[133,333],[133,200]]);
     cap(408,303,'绩效与价值分析，回到决策层',493)
    }
    cap(576,31,'从战略到交付，再到实际使用',866,dim)
   }
  }
  function dual(){
   const k=key==='f14-2',q=key==='f5-5';
   if(k){
    node(0,12,76,277,144,['发送方','编码并发出信息'],true);
    node(2,863,76,277,144,['接收方','解码并解释信息'],true);
    if(on(1)){arrow(300,91,850,91);cap(576,49,'传递    ·    核对媒介和噪声',456)}
    if(on(3)){arrow(850,201,300,201,dim,3,10);cap(576,159,'确认    ·    我收到了',456,dim)}
    if(on(4)){wire([[1004,227],[1004,286],[152,286],[152,227]]);cap(576,249,'反馈    ·    我理解的是……',501)}
    banner('核对时间、时区、交付物与接受标准',329)
   }else if(q){
    node(0,12,126,281,109,['用户','发出统一请求']);
    node(1,436,126,270,109,['集成层','映射与合并'],true);
    [0,1,2].forEach(i=>{
     node(2,859,9+117*i,275,106,['数据源 '+(i+1),['登记','检查','处方'][i]]);
     const u=51+117*i;
     wire([[714,148],[762,148],[762,u],[851,u]],ac(2),2.5);
     wire([[851,u+25],[805,u+25],[805,207],[714,207]],ac(3),2.5,7)
    });
    arrow(302,148,427,148,ac(1));
    arrow(427,207,302,207,ac(3),2.5,7);
    cap(361,101,'分解请求',210);
    if(on(3))cap(358,256,'返回结果',228)
   }else{
    node(0,9,15,269,115,['治理要求','指明方向']);
    node(2,9,228,269,115,['服务需求','来自场景']);
    node(1,407,85,362,192,['能力体系','人员、过程、资源、技术'],true);
    if(on(1))wire([[285,73],[342,73],[342,142],[401,142]]);
    if(on(2))wire([[285,285],[342,285],[342,220],[401,220]]);
    node(3,896,15,246,115);
    node(4,896,228,246,115);
    if(on(3))wire([[775,142],[833,142],[833,73],[890,73]]);
    if(on(4)){arrow(1023,134,1023,225);wire([[890,285],[833,285],[833,218],[775,218]])}
   }
  }
  function turns(){
   if(key==='f18-4'){
    ['迭代','增量'].forEach((s,j)=>{
     const y=96+j*168;
     t(87,y,s,33,hot,124,'middle',true);
     ['初版','第二轮','第三轮'].forEach((ss,i)=>{
      const x=200+332*i;
      const go=phase>(.025+.15*(3*j+i));
      box(x,y-59,258,118,go?fill:card,go?main:edge);
      if(!go)return;
      cap(x+129,y-22,ss,224);
      t(x+129,y+22,(j?['挂号','挂号、缴费','挂号、缴费、取号']:['挂号草图','优化挂号步骤','简化挂号确认'])[i],24,ink,239);
      if(i<2)arrow(x+265,y,x+326,y)
     })
    })
   }else if(key==='f18-3'||key==='f23-1'||key==='t3-14'){
    const count=N-1,w=1152/count;
    for(let i=0;i<count;i++){
     node(i,i*w+19,32,w-41,146);
     if(i!==count-1&&key!=='t3-14')arrow((i+1)*w-18,107,(i+1)*w+14,107,ac(i+1),2.5)
    }
    if(on(count)){
     box(21,231,1109,109,fill,main);
     cap(576,286,({'f18-3':'从左往右，迭代与增量倾向通常加强','f23-1':'成长需要会调节岗位设计的实际效果','t3-14':'工程方法贯穿全程    ·    设计、编码、测试与确认记录'})[key],1042);
     if(key==='f18-3')arrow(33,208,1116,208,main,3);
     else [0,1,2,3].forEach(i=>arrow((i+.5)*w,226,(i+.5)*w,183,main,2.6))
    }
   }
  }
  function xyz(){
   const end=[[609,207],[196,32],[42,326]];
   for(let i=0;i<3;i++){
    const [x,y]=end[i];
    if(on(i)){
     arrow(196,207,x,y,ac(i),4);
     cap(x+(i===2?51:i===1?42:-11),y+(i===0?-33:0),'XYZ'[i],61)
    }
    node(i,712,13+i*115,418,103,r[i],i===2)
   }
   if(on(2)){
    const pts=[[415,207],[415,112],[333,179],[333,274],[415,207]];
    for(let j=0;j<4;j++)stroke(...pts[j],...pts[j+1],dim,2.5,6);
    stroke(333,179,114,179,dim,2.5,6);stroke(415,112,196,112,dim,2.5,6);
    stroke(114,179,114,274,dim,2.5,6);stroke(114,274,333,274,dim,2.5,6);
    disk(333,179,10,main);
    cap(463,62,'同一点对应三个维度',401)
   }
  }
  function chapters(){
   const j=Number(key.split('-')[1]);
   if(/^t21-/.test(key)&&j>=19&&j<=25)return gamble();
   if(/^t21-/.test(key)&&j>=10&&j<=15)return shipping();
   if(flowInfo[key])return flow();
   if(/^t(?:8-2|(?:9|1[0-7])-1)$/.test(key))return rollup();
   if(graph())return;
   switch(key){
    case 'f3-5':case 'f4-4':return diamond();
    case 't3-9':case 'f5-4':case 'f5-15':case 'f10-13':case 'f23-17':return branches();
    case 't3-14':case 'f23-1':case 'f18-3':case 'f18-4':return turns();
    case 't5-5':return uml();
    case 't5-9':case 't18-7':case 't18-8':case 'f22-1':return compare();
    case 'f5-12':return xyz();
    case 't15-2':case 'f13-5':return headTree();
    case 'f12-1':return quality();
    case 'f19-1':case 'f19-2':return configuration();
    case 't21-9':case 't21-16':case 't21-17':case 't21-18':return drills();
    case 'f21-2':return recurrence();
    case 'f21-3':return directed();
    case 'f15-6':return bubble();
    case 'f10-9':case 'f10-10':case 'f10-22':return early();
    case 'f6-1':case 'f6-2':case 'f6-4':case 'f6-9':case 'f6-11':case 'f6-14':case 'f6-15':case 'f6-16':return period();
    case 'f4-8':case 'f5-5':case 'f14-2':return dual();
    case 'f12-3':return grid([['类别','支出去向','例子'],...r.map(([s,v],i)=>[i<2?'一致性成本':'不一致成本',s,v])],[1.3,1.5,1.9],{show:i=>on(i-1),accent:(i,j)=>j===1&&i>0&&on(i-1)});
    case 'f23-19':return grid([['品牌差异','高介入','低介入'],['大','复杂购买','寻求多样性'],['小','降低失调','习惯购买']],[1,1.4,1.4],{show:(i,j)=>on((j-1)*2+i-1)});
    case 'f1-3':return sides();
    case 'f2-1':case 'f2-2':return transportLayers();
    case 'f3-9':{
     const nums=[5,14,11,6,4];
     grid([['层级','域','关注内容','目标数'],...r.map(([a,b],i)=>[i?'管理':'治理',a,b,nums[i]])],[1,1,1.9,.9],{show:i=>on(i-1),accent:(i,j)=>i===1&&on(0)});
     return
    }
    case 'f4-2':case 'f5-13':return ring(true);
    case 'f4-3':return grid([['竞争范围','低成本','独特性'],['全行业','总成本领先','差异性'],['细分市场','成本专注','差异化专注']],[1,1.1,1.1],{h:275,y:42,accent:(i,j)=>i===2&&j>0&&phase>.61,show:(i,j)=>phase>(i===2?.61:j*.18)});
    case 't4-1':return grid([['对象','有什么','谁使用','在哪里'],['硬件','收银机','门店员工','柜台'],['软件','收银程序','收银员','门店终端'],['网络','专用线路','收银终端','门店与总部间'],['数据','交易记录','财务与运营','中心数据库']],[1,1.1,1.2,1.5],{show:i=>on(i-1),h:282}),banner('示例    ·    按一行三个问题核查');
    case 'f6-8':case 'f6-10':return staircase();
    case 't6-7':return processMatrix();
    case 'f9-3':return grid([['需求','业务目标','成果','设计','测试'],['R7','及时介入','退款模块','超时通知','待补'],['R8','避免重复','订单模块','重复拦截','T8']],[.7,1.32,1.3,1.3,1],{show:(i,j)=>on(j),h:245,accent:(i,j)=>i===1&&j===4&&on(j)}),banner('示例    ·    从目标追到测试，再从测试反查需求');
    case 'f9-6':case 'f9-7':case 'f9-8':return fileTree();
    case 'f10-4':return boxes({'起点':[87,166],A:[316,81,'3 天'],B:[316,244,'6 天',1],C:[577,162,'2 天',1],D:[818,162],'终点':[1062,162]},[['起点','A'],['起点','B',1],['A','C'],['B','C',1],['C','D',1],['D','终点',1]]),banner('简化示例    ·    C 等两条路都完成');
    case 'f10-5':return relations();
    case 'f10-6':{
     const z=[['最早开始   ES','工期   D','最早完成   EF'],['最迟开始   LS','总浮动时间   TF','最迟完成   LF']];
     z.forEach((a,i)=>a.forEach((s,j)=>{box(95+j*321,10+i*241,318,99,card,edge);if(on(i*4+j))cap(254+j*321,59+i*241,s,290)}));
     box(95,112,960,136,fill,edge);if(on(3))cap(575,180,'活动名称');return
    }
    case 'f10-7':return chips({1:[125,148],2:[575,148],3:[1025,148]},[[1,2,'甲',0,-43],[2,3,'乙',0,-43]],0,true),banner('事件编号    ·    1 到 2 表示活动甲，2 到 3 表示活动乙',275);
    case 'f10-8':return chips({1:[144,111],2:[602,253],3:[602,111],4:[1003,111]},[[1,3,'A',0,-38],[1,2,'B',0,35],[2,3,'虚',42,0],[3,4,'C',0,-38]],0,true),banner('虚活动只表达约束    ·    C 需要同时等待 A 和 B');
    case 'f10-14':return gold();
    case 'f10-15':case 'f10-16':case 'f10-17':case 'f10-18':return span();
    case 'f10-19':return grid([['活动','乐观','最可能','悲观','期望'],...r.slice(0,4).map(([s,v],i)=>[s,...v.split('、'),[11,21,7,12][i]])],[1.3,1,1.1,1,1],{h:272,show:(i,j)=>on(i-1)&&(j!==4||phase>.7),accent:(i,j)=>i>0&&j===4&&phase>.7}),banner('1、4、1 加权    ·    四项串行，期望合计 51 天');
    case 'f10-20':return normal();
    case 'f10-21':return scale();
    case 'f10-25':return route();
    case 't10-3':return grid([['路径','正常','压 J 两天','再压 N 三天','再压 G 一天'],...['ABCDGJMN','ABCDGJLN','ABCEJMN','ABCEJLN'].map((a,i)=>[a,44-i,42-i,39-i,39-i-(i<2?1:0)])],[1.5,.8,1.2,1.3,1.25],{h:262,show:(i,j)=>on(j-1),accent:(i,j)=>i===1&&j===4&&on(3)}),banner('选压 G 的方案    ·    直接费用增加 200 ＋ 360 ＋ 150 ＝ 710 元');
    case 'f12-6':return fish();
    case 'f12-8':return defect();
    case 'f13-3':return grid([['任务','业务主管','产品经理','测试组','业务专家'],['验收准备','A','R','C','C'],['系统联测','I','A','R','C'],['上线评审','A','R','R','C']],[1.25,1,1,1,1],{h:258,show:(i,j)=>on(j-1),accent:(i,j)=>[1,3].includes(i)&&j===1||i===2&&j===2}),banner('演示    ·    R 执行，A 最终负责，C 征询，I 告知');
    case 'f15-3':return compareSides();
    case 'f15-8':return cumulative();
    case 'f15-9':return tornado();
    case 'f15-10':return factory();
    case 't17-2':return flag();
    case 'f18-7':return targets();
    case 'f18-8':return bars([1,5,20,50,150],'倍数仅用于示意    ·    需求阶段作为参照');
    case 'f18-9':case 'f18-11':case 'f18-12':return vignette();
    case 't21-5':return grid([['年份','0','1','2','3','4','5'],['净流入','−2995','1000','1000','0','1000','1000'],['折现期数','0','1','2','3','4','5']],[1.5,1,1,1,1,1,1],{h:249,show:(i,j)=>phase>j*.113,accent:(i,j)=>j===4&&phase>.47}),banner('单位为万元    ·    第 3 年扣除追加投资后净额为零');
    case 'f21-1':return plot();
    case 'f21-4':return address();
    case 'f21-6':case 'f21-7':case 'f21-9':return tree();
    case 'f21-8':return grid([['场次','第一场','第二场','第三场','第四场','第五场'],['主队',1,2,3,1,2],['客队',2,1,3,1,2]],[1,1,1,1,1,1],{h:252,show:(i,j)=>on(j-1),accent:(i,j)=>[1,4].includes(j)&&i===1&&on(j-1)}),banner('上下两排是队员编号    ·    先胜三场结束')
   }
   if(mode==='流')stream();
   else if(mode==='比')compare();
   else if(mode==='支')cluster();
   else if(mode==='环')ring();
   else level()
  }
  chapters();
  return mark
 }
 const xml=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'})[c]);
 const num=s=>Math.round(s*100)/100;
 function svg(key,mode,nodes,phase=1,skin='day',label=''){
  const data=scene(key,mode,nodes,phase),tone=theme[skin]||theme.day,clr=x=>tone[x]||'none';
  let content=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${xml(label||nodes.join('，'))}"><rect width="${W}" height="${H}" fill="${clr(base)}"/>`;
  for(const [kind,a,b,c,d,e,f,g,h] of data){
   if(kind==='t')content+=`<text x="${num(a)}" y="${num(b+.35*d)}" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif" font-size="${d}" font-weight="${g}" fill="${clr(e)}" text-anchor="${f}">${xml(c)}</text>`;
   if(kind==='c')content+=`<circle cx="${num(a)}" cy="${num(b)}" r="${num(c)}" fill="${clr(d)}" stroke="${clr(e)}" stroke-width="${f}"/>`;
   if(kind==='r')content+=`<rect x="${num(a)}" y="${num(b)}" width="${num(c)}" height="${num(d)}" rx="${num(g)}" fill="${clr(e)}" stroke="${clr(f)}" stroke-width="${h}"/>`;
   if(kind==='l')content+=`<polyline points="${[...a,...(e?[a[0]]:[])].map(p=>p.map(num).join(',')).join(' ')}" stroke="${clr(b)}" stroke-width="${c}" stroke-linejoin="round" stroke-linecap="round" ${d?'stroke-dasharray="'+d+' '+d+'"':''} fill="none"/>`
  }
  return content+'</svg>'
 }
 return {svg,scene,theme,width,graphTypes,matrix,areas,groups,pRows,pCols,score,methods,sell,profit,prob,regret,bestCol,costs,sup,dem,loops,transfer,haul,tables,checked,sums,dec,flowInfo}
})();

'use strict';
var MG=(()=>{
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,ceil=Math.ceil,abs=Math.abs,round=Math.round,mx=Math.max,mn=Math.min;
const clamp=(x,min=0,max=1)=>mx(min,mn(x,max)),ramp=(x,a=0,b=1)=>clamp((x-a)/(b-a||1)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,out=x=>1-(1-x)**3,smooth=x=>x*x*(3-2*x);
const pop=x=>1+2.15*(x-1)**3+1.15*(x-1)**2;
const warm=['#1e3554','#164562','#3175cf','#e8f5fa','#d8ebfa','#f4f9ff','#efb04d','#d96d4d'];
const INK='#142d4d',NIGHT='#112b4d',STEEL='#425e7c',MUTE='#57708a',SKY='#cde4fb',OCEAN='#2664c7',ICE='#f2f7ff',W='#ffffff',AQUA='#c4f1e9',SEA='#147b76',TEAL='#22aa9c',GOLD='#ffc451',RED='#db5945',APRICOT='#ffe3be',DARKGOLD='#895313',ORANGE='#ee8547',CHAR='#0c2341',LIGHT='#d8eaf7',LAV='#d8dcff',LILAC='#797aec',BG='#edf4ff';
const palettes=[
 [BG,'#d6e6fc',OCEAN,'#aecff7',GOLD,'#c6f1e7'],
 ['#eaf8f5','#d1f0e9','#167e80','#a5e2d4',GOLD,'#d2e4fb'],
 ['#f5f5ff','#e4e6ff','#515ec6','#cacdf7','#ffbe56','#bce9e9'],
 ['#fff6e5','#ffebc6','#b85932','#ffddb0','#ffb248','#c4e6f0'],
 ['#edf6ff','#d7ebff','#1869a8','#acd9f3','#ffbc50','#c4edea']
];
const themes={story:0,story2:1,example:4,atlas:0,check:2,goal:1,test:3,desk:4,lens:1,point:2,process:0,term:1};
const names={story:'故事开场',story2:'换个角度',example:'案例推演',atlas:'看图找线索',check:'易错辨析',goal:'结果验证',test:'情境判断',desk:'换个场景',term:'考点拆解',point:'要点精讲',lens:'拆开看',process:'过程演练'};
const browser=typeof document!=='undefined';
const fontName=b=>browser?'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif':(b?'"MGBold"':'"MGRegular"');
let z,stage,ratio,pl,unit,part,now,secs,span,ph,slot,slip,txt,topic,stepCount,header,stem,debug,trace,seen,cache,drawWords,testing=false;
let D,display,zero,enter,idx,opts;
const plus=(s=0,e=.45)=>out(ramp(secs,s,s+e)),spring=(s=0,e=.5)=>pop(ramp(secs,s,s+e)),curve=(p)=>ease(ramp(p));
function hover(t=1,phase=0){return sin(secs*2.8*t+phase)}
function hkey(a){let n=7;for(let i=0;i<a.length;i++)n=(31*n+a.charCodeAt(i))>>>0;return n}
function col(c,a){z.globalAlpha*=clamp(a);if(c)z.fillStyle=c}
function fill(c){if(c){z.fillStyle=c;z.fill()}}
function stroke(c,w=3){if(c&&w){z.strokeStyle=c;z.lineWidth=w;z.stroke()}}
function box(x,y,w,h,r=0,c=W,line=null,lw=2){
 if(w<=0||h<=0)return;
 if(!r&&!line){z.fillStyle=c;z.fillRect(x,y,w,h);return}
 z.beginPath();z.roundRect(x,y,w,h,mn(mx(r,0),w/2,h/2));fill(c);stroke(line,lw)
}
function disk(x,y,r,c=W,l=null,w=2){
 if(r<=0)return;z.beginPath();z.arc(x,y,r,0,TAU);fill(c);stroke(l,w)
}
function oval(x,y,rx,ry,c=W,l=null,w=2){
 if(rx<=0||ry<=0)return;z.beginPath();z.ellipse(x,y,rx,ry,0,0,TAU);fill(c);stroke(l,w)
}
function arc(x,y,r,a,b,c=INK,w=4){
 if(r<=0)return;z.beginPath();z.arc(x,y,r,a*PI,b*PI);stroke(c,w)
}
function line(x,y,x1,y1,c=INK,w=3){z.beginPath();z.moveTo(x,y);z.lineTo(x1,y1);stroke(c,w)}
function chain(arr,c,w=4){z.beginPath();for(let i=0;i<arr.length;i+=2){if(i===0)z.moveTo(arr[i],arr[i+1]);else z.lineTo(arr[i],arr[i+1])}stroke(c,w)}
function poly(arr,c,l=null,w=3){z.beginPath();z.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)z.lineTo(arr[i],arr[i+1]);z.closePath();fill(c);stroke(l,w)}
function bez(a,b,c,d,e,f,g,h,color,w=3){z.beginPath();z.moveTo(a,b);z.bezierCurveTo(c,d,e,f,g,h);stroke(color,w)}
function bezpoint(x0,y0,x1,y1,x2,y2,x3,y3,t){let k=1-t;return [x0*k*k*k+3*x1*k*k*t+3*x2*k*t*t+x3*t*t*t,y0*k*k*k+3*y1*k*k*t+3*y2*k*t*t+y3*t*t*t]}
function local(x,y,fn,s=1,rot=0,a=1,sy=s){
 if(s===0||sy===0||a<=0)return;z.save();z.translate(x,y);if(rot)z.rotate(rot);if(s!==1||sy!==1)z.scale(s,sy);if(a<1)col(null,a);fn();z.restore()
}
function alpha(f,fn){if(f<=0)return;z.save();col(null,f);fn();z.restore()}
function clip(x,y,w,h,r,fn){z.save();z.beginPath();z.roundRect(x,y,w,h,r);z.clip();fn();z.restore()}
function dash(a,b,c,d,col=MUTE,w=3,style=[9,10],offset=0){z.setLineDash(style);z.lineDashOffset=offset;line(a,b,c,d,col,w);z.setLineDash([]);z.lineDashOffset=0}
function arrow(x,y,X,Y,c,w=5,length=13,p=1){
 let dx=X-x,dy=Y-y;const l=Math.hypot(dx,dy);if(l<=.1||p<=0)return;
 const t=mn(length,l*p),ux=dx/l,uy=dy/l,u=x+dx*p,v=y+dy*p;
 line(x,y,u-.25*t*ux,v-.25*t*uy,c,w);
 chain([u-t*ux-t*.65*uy,v-t*uy+t*.65*ux,u,v,u-t*ux+t*.65*uy,v-t*uy-t*.65*ux],c,w)
}
function tick(x,y,sz,c=W,ratio=1){
 const d=sz/2;
 chain([x-d*.88,y-d*.07,x-d*.25,y+d*.6,x+d*.92,y-d*.7],c,mx(sz*.19,2))
}
function cross(x,y,sz,c=RED){let d=sz/2;line(x-d,y-d,x+d,y+d,c,mx(3,sz*.18));line(x-d,y+d,x+d,y-d,c,mx(3,sz*.18))}
function spark(x,y,r,c=GOLD){let d=r*.23;poly([x,y-r,x+d,y-d,x+r,y,x+d,y+d,x,y+r,x-d,y+d,x-r,y,x-d,y-d],c)}
function rays(x,y,r,amt=1,c=GOLD){if(amt<=0)return;for(let i=0;i<3;i++){let a=-PI*.72+i*.22*PI;let d1=r*(1.05-.15*amt),d2=r*(1.09+.48*amt);line(x+cos(a)*d1,y+sin(a)*d1,x+cos(a)*d2,y+sin(a)*d2,c,mx(3,r*.095))}}
const lower={'ᵢ':'i','ᵦ':'β','₂':'2','ₐ':'a'};
function lowerShape(t){return t.split(/([ᵢᵦ₂ₐ])/gu).filter(Boolean)}
function textSize(s,b=true){
 if(/[ᵢᵦ₂ₐ]/u.test(s))return lowerShape(String(s)).reduce((v,t)=>v+textSize(lower[t]||t,b)*(lower[t]?.7:1),0);
 let id=(b?'b':'r')+s;
 if(!cache.has(id)){z.font=(b?'700 ':'400 ')+'40px '+fontName(b);cache.set(id,z.measureText(s).width/40)}
 return cache.get(id)
}
function ftext(t,x,y,sz=30,c=INK,weight=true,align='center',maxw=1130){
 if(t===undefined||t===null||sz<=0||maxw<2)return 0;
 let s=String(t);if(!s.length)return 0;
 let width=textSize(s,weight),fs=mn(sz,maxw/mx(.01,width));let w=mx(1,width*fs);
 if(testing){trace.push([s,x,y,sz,+fs.toFixed(1),align,maxw,z.globalAlpha]);if(fs<17)++debug.small}
 if(z.globalAlpha===0)return w;
 if(/[ᵢᵦ₂ₐ]/u.test(s)){
  let left=x-(align==='left'?0:align==='right'?w:w*.5);
  for(let a of lowerShape(s)){
   if(lower[a])left+=ftext(lower[a],left,y+fs*.26,fs*.7,c,weight,'left',maxw);
   else left+=ftext(a,left,y,fs,c,weight,'left',maxw);
  }
  return w
 }
 z.font=(weight?'700 ':'400 ')+fs.toFixed(2)+'px '+fontName(weight);
 z.fillStyle=c;z.textAlign=align;z.textBaseline='alphabetic';z.fillText(s,x,y+fs*.362,maxw);
 return w
}
function segments(s,w){
 if(Array.isArray(s))return s;if(!s)return [];
 let t=String(s).replace(/【|】/g,''),chars=Array.from(t),ls=[],start=0;
 while(start<chars.length){
  let line='',j=start,last=0,f=0;
  while(j<chars.length){
   let b=chars[j],cost=/[A-Za-z0-9=+\-()'.:·×~]/.test(b)?.6:b===' '?.28:1;
   if(f+cost>w+.01&&j>start)break;line+=b;f+=cost;j++;
   if(/[。？！、，；\s；／/]/.test(b)&&f>w*.56)last=j
  }
  if(j<chars.length&&last>start)j=last;
  if(j<chars.length&&'。；，？！、）】”'.includes(chars[j]))j++;
  if(j===start)j++;
  ls.push(chars.slice(start,j).join('').trim());start=j
 }
 return ls.filter(Boolean)
}
function para(t,x,y,w,sz=34,maxlines=3,c=INK,bold=true,align='center',lh=1.32){
 let lines=segments(t,w/sz);
 while(lines.length>maxlines&&sz>=19){sz-=1;lines=segments(t,w/sz)}
 if(lines.length>maxlines&&typeof t==='string'){
   let full=String(t).replace(/[【】]/g,'');let cuts=ceil(full.length/maxlines);
   lines=Array.from({length:maxlines},(_,i)=>full.slice(i*cuts,(i+1)*cuts))
 }
 const h=sz*lh;lines.forEach((l,j)=>ftext(l,x,y+(j-(lines.length-1)/2)*h,sz,c,bold,align,w));
 return lines.length*h
}
function label(t,x,y,bg=INK,fg=W,sz=23,max=356,r=30,pad=17,left=false){
 let w=mn(max,textSize(t)*sz+pad*2),h=sz*1.68;
 let lx=left?x:x-w/2;
 box(lx,y-h/2,w,h,r,bg);ftext(t,lx+w/2,y,sz,fg,true,'center',w-pad*1.6);return w
}
function bubble(t,x,y,bg=W,fg=INK,sz=28,w=350,rot=0){
 local(x,y,()=>{let ww=label(t,0,0,bg,fg,sz,w,16,21);let left=-ww*.18;poly([left,sz*.76,left+23,sz*.76,left+3,sz*1.35],bg)},1,rot)
}
function bars(x,y,w,colr=OCEAN,r=4){for(let i=0;i<3;i++)box(x,y+18*i,w*(1-i*.12),7,r,colr)}
function chipNum(n,x,y,r=23,c=INK,fg=W){disk(x,y,r,c);ftext(String(n),x,y,r*1.16,fg,true,'center',r*1.64)}
function locate(a,v,field){let l=0,r=a.length;while(l<r){let i=(l+r)>>1;if(a[i][field]<=v)l=i+1;else r=i}return mx(l-1,0)}
function headAt(a,t){return a[locate(a,t,'a')]}
function current(p,t){return p.q[locate(p.q,t,0)]}
const protect=s=>String(s||'').replace(/(?:主线|[　 ]?·[　 ]?)/g,' ').replace(/[【】]/g,'').trim();
function sticker(x,y,w,h,c=INK){box(x,y,w,h,22,c);box(x+8,y+9,w-16,h-18,15,W)}
function titleline(main,small=''){
 const mxw=1100;
 if(small)label(small,640,130,pl[2],W,22,574);
 ftext(main,640,small?186:150,48,INK,true,'center',mxw)
}



function face(x,y,s=1,kind=0,look=0,act='idle',speak=false){
 const f=kind%6,skin=['#ffbb86','#ad6547','#ee9b68','#ffbf88','#df9064','#bd7752'][f],hair=['#173854','#172e45','#663d39','#162f4c','#583d37','#242c4b'][f],coat=[OCEAN,TEAL,ORANGE,'#7765ce','#1f8199','#3767bd'][f];
 const girl=[0,2,5].includes(f),glasses=[1,2,5].includes(f),hat=f===4;
 let tm=secs+f*.58,breathe=sin(tm*3)*1.9,blink=((tm+.25)%3.03<.095),tilt=look*.06+sin(tm*2.2)*.016;
 const gesture=act==='wave'||act==='point', stride=act==='walk'?sin(tm*10.5):0;
 const bob=abs(stride)*5;
 local(x,y,()=>{
 oval(0,0,53,8,'#20395818');
 for(const b of [-1,1]){
   let x0=b*14,x1=x0+23*stride*b;
   line(x0,-68,x1,-12,hair,23);
   box(x1-13,-14,32,14,6,INK);box(x1-12,-4,32,4,2,W);
 }
 local(0,breathe-bob,()=>{
  if(girl){box(-42,-194,81,91,31,hair);if(f===0)disk(-18,-195,21,hair)}
  box(-37,-126,74,76,23,coat);box(-33,-81,66,28,3,coat);
  poly([-14,-125,0,-103,16,-125],W);box(-9,-140,19,27,8,skin)
  const hx=32,hy=-109;
  for(let b of [-1,1]){
   const high=gesture&&b===1;
   let ex=high?61:46+4*stride*b,ey=high?(act==='wave'?-128:-90):-80+b*4,
       tx=high?(act==='wave'?64+8*sin(tm*6.9):95+3*sin(tm*4.7)):43+stride*b*16,ty=high?(act==='wave'?-167:-112):-59+b*3;
   if(act==='think'&&b===1){ex=52;ey=-89;tx=20;ty=-139}
   if(act==='hold'){ex=52;ey=-86;tx=41;ty=-93}
   line(b*hx,hy,b*ex,ey,coat,22);line(b*ex,ey,b*tx,ty,coat,20);disk(b*tx,ty,10,skin);
   if(high&&act==='point')line(b*tx,ty,tx+13,ty-5,skin,8)
  }
  if(act==='hold'){
   box(-43,-112,86,52,8,CHAR);box(-38,-108,76,44,4,SKY);disk(0,-86,9,W);
   for(let b of [-1,1])disk(39*b,-89,8,skin)
  }else{
   line(-13,-118,0,-89,W,2.8);line(14,-118,0,-89,W,2.8);
   box(-9,-92,18,22,3,W);box(-5,-87,10,6,1,GOLD);line(-5,-77,5,-77,STEEL,2)
  }
  local(0,-158,()=>{
   disk(0,-7,39,hair);disk(-33,3,7,skin);disk(33,3,7,skin);
   box(-32,-33,64,68,30,skin);
   if(girl){
    local(-15,-27,()=>oval(0,0,27,13,hair),1,-.55);
    local(24,-26,()=>oval(0,0,17,12,hair),1,.68)
   }else{
    box(-34,-40,68,20,9,hair);disk(-33,-23,9,hair);disk(33,-25,8,hair);
    if(f===1)for(let i=-2;i<=2;i++)disk(i*14,-35+abs(i)*3,13,hair);
    else poly([-19,-39,-6,-31,18,-10,33,-16,29,-38],hair)
   }
   if(hat){box(-35,-45,70,30,22,GOLD);box(-38,-26,82,9,4,ORANGE);box(-5,-46,10,20,4,'#ffe1a1')}
   local(look*4,1,()=>{
    for(let b of [-1,1]){
     let xx=b*13;
     line(xx-4.5,-11-b,xx+4,-11+b,hair,2.4);
     if(blink)line(xx-3,-2,xx+3,-2,INK,2.5);else oval(xx+look,-1,3.3,4.4,INK);
     if(glasses)disk(xx,-1,10,null,INK,2.4)
    }
    if(glasses)line(-2,-2,2,-2,INK,2);
    if(speak&&sin(secs*18)>.2)oval(1,15,6,3+3*abs(sin(secs*12)),INK);else arc(1,9,8,.18,.82,INK,2.6)
   })
  },1,tilt)
 })
 },s)
}
function city(x,y,w,h,c=SKY,off=0){
 for(let i=-2;i<ceil(w/82)+2;i++){
  let a=x+i*82-((off%82)+82)%82;let m=h*(.2+.78*((i*33+421)%13)/12);
  box(a,y-m,76,m,5,c);
  for(let j=1;j<=4;j++)if(j*21+12<=m){for(let k=0;k<3;k++)box(a+12+20*k,y-m+19*j-5,10,9,1,'#ffffff80')}
 }
}
function cloud(x,y,s=1,c=W){
 local(x,y,()=>{box(-50,-15,100,31,15,c);disk(-11,-16,24,c);disk(17,-12,19,c);disk(-31,-7,14,c)},s)
}
function plant(x,y,s=1){
 local(x,y,()=>{
  line(0,-12,0,-92,SEA,5);local(-18,-62,()=>oval(0,0,24,10,SEA),1,.52);
  local(21,-83,()=>oval(0,0,28,13,TEAL),1,-.65);local(-10,-95,()=>oval(0,0,22,11,'#4abc9a'),1,.92);
  local(16,-47,()=>oval(0,0,22,10,TEAL),1,-.51);poly([-26,-43,26,-43,20,0,-19,0],ORANGE);box(-30,-46,60,9,2,'#ffa45f')
 },s)
}
function truck(x,y,s=1,c=OCEAN,move=1,bus=false){
 local(x,y,()=>{
  oval(0,2,160,10,'#2249701a');
  box(-148,-53,294,30,8,INK);
  if(!bus){
   poly([36,-128,94,-128,134,-83,139,-44,36,-44],c);
   poly([54,-115,88,-115,117,-82,54,-82],W);
   line(89,-113,112,-87,SKY,6);
   box(-143,-154,168,111,9,W);box(-138,-66,164,22,4,pl[3]);
   local(-57,-108,()=>{for(let i=0;i<3;i++){
    let a=i*TAU/3;line(-cos(a)*23,-sin(a)*23,cos(a)*23,sin(a)*23,c,4.5)
   }});box(54,-73,23,5,2,W)
  }else{
   box(-147,-141,285,103,17,c);
   for(let j=0;j<6;j++){box(-136+j*45,-125,36,42,5,SKY);poly([-134+j*45,-121,-124+j*45,-121,-106+j*45,-88,-116+j*45,-88],'#f4fbff9b')}
   box(-145,-71,283,9,3,W);box(16,-127,41,91,7,INK);box(21,-121,31,49,3,SKY);
  }
  box(130,-66,13,16,4,GOLD);box(136,-41,14,11,3,W);
  for(let b of [-1,1]){disk(b*93,-26,27,CHAR);disk(b*93,-26,15,W);local(b*93,-26,()=>{
   disk(0,0,6,STEEL);line(-10,0,10,0,STEEL,3);line(0,-10,0,10,STEEL,3)
  },1,secs*4*move)}
 },s)
}
function clock(x,y,r,t,bg=W,c=INK){
 disk(x,y,r,bg,c,r*.074);
 for(let j=0;j<12;j++){let u=cos(TAU*j/12),v=sin(TAU*j/12);line(x+u*r*.78,y+v*r*.78,x+u*r*.88,y+v*r*.88,c,r*.048)}
 let a=TAU*t;
 line(x,y,x+sin(a)*r*.67,y-cos(a)*r*.67,ORANGE,r*.078);
 line(x,y,x+sin(a/12+1.9)*r*.42,y-cos(a/12+1.9)*r*.42,c,r*.095);disk(x,y,r*.079,c)
}
function bookicon(x,y,s=1,c=OCEAN,slant=0){
 local(x,y,()=>{
  box(-39,-49,79,104,7,c);
  box(-33,40,73,11,4,W);line(-23,-42,-23,34,'#ffffff70',3);box(-12,-24,40,18,4,W);box(-7,-18,30,5,2,SKY);
  poly([17,16,29,16,29,43,23,37,17,43],GOLD)
 },s,slant)
}
function sheet(x,y,s=1,c=OCEAN,sign=false){
 local(x,y,()=>{
  box(-45,-54,90,108,8,W,INK,3);
  box(-30,-40,42,12,3,c);
  bars(-29,-16,58,SKY);
  if(sign){disk(28,27,24,SEA);tick(28,27,21)}
  else{box(-29,36,33,6,2,c)}
 },s)
}
function water(x,y,s=1,c=OCEAN){
 local(x,y,()=>{z.beginPath();z.moveTo(0,-47);z.bezierCurveTo(-8,-28,-34,-11,-34,11);z.bezierCurveTo(-34,54,34,54,34,11);z.bezierCurveTo(34,-10,8,-26,0,-47);fill(c);arc(2,12,21,.55,.93,W,4)},s)
}
function packet(x,y,s=1,c=GOLD){
 local(x,y,()=>{
  box(-49,-40,98,87,7,c);poly([-49,-39,-30,-58,30,-58,49,-39],'#ffd88c');
  box(-9,-40,18,27,2,'#fff1c8');box(-36,8,36,26,2,W);line(-30,15,-9,15,INK,2);line(-30,25,-13,25,INK,2);
  line(-47,1,47,1,'#9a582722',2)
 },s)
}
function tower(x,y,s=1,c=OCEAN,mark=null){
 local(x,y,()=>{
  box(-65,-78,130,94,4,W);line(-67,16,67,16,INK,5);
  for(let k=-2;k<=2;k++)box(k*25-7,-56,14,68,2,c)
  box(-74,-76,148,13,3,INK);poly([-77,-80,0,-127,77,-80],c);disk(0,-97,9,W)
  if(mark)label(mark,0,-6,INK,W,25,144,6);
 },s)
}
function dots(x,y,step,rows,cols,c='#14356520',r=2){
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)disk(x+i*step,y+j*step,r,c)
}
function monitor(x,y,s,c=INK){
 local(x,y,()=>{box(-11,42,22,26,3,c);box(-50,63,100,8,4,c);box(-83,-63,166,113,9,c);box(-74,-54,148,91,4,W);disk(0,44,3,GOLD)},s)
}
function cardstrip(x,y,s,c=TEAL){
 local(x,y,()=>{box(-61,-38,122,77,9,c);box(-60,-19,120,12,2,INK);box(-44,12,25,12,2,W);line(-7,18,35,18,W,4)},s,-.15)
}
function keyhole(x,y,s=1,c=OCEAN,open=false){
 local(x,y,()=>{arc(open?-43:0,-13,22,1,2,INK,10);line(open?-65:-22,-13,open?-65:-22,1,INK,10);line(open?-21:22,-13,open?-21:22,2,INK,10);box(-38,-7,76,64,11,c);disk(0,18,9,W);box(-4,20,8,19,2,W)},s)
}
function bag(x,y,s,c=GOLD){
 local(x,y,()=>{arc(0,-23,29,1,2,INK,7);box(-55,-24,110,76,9,c);box(-54,2,108,7,3,INK);box(-10,-3,20,17,4,W)},s)
}
function bookstack(x,y,s=1,count=3,anim=0){
 local(x,y,()=>{for(let i=0;i<count;i++){let y1=-(i+1)*28;let p=anim?plus(i*.15,.3):1;
  local((i%2?8:-4)+(p-1)*35,y1,()=>{let c=[OCEAN,GOLD,TEAL,ORANGE,LILAC][i%5];box(-62,0,124,25,5,c);box(-49,4,109,17,4,W);line(-40,12,51,12,LIGHT,2)},1,0,p)
 }},s)
}



function therm(x,y,r=1,target=.62){
 local(x,y,()=>{
  box(-14,-65,28,112,14,W,INK,5);disk(0,43,23,W,INK,5);
  box(-7,36-90*target,14,90*target+8,7,RED);disk(0,43,14,RED);
  for(let i=0;i<5;i++)line(22,17-19*i,i%2?34:40,17-i*19,INK,4)
 },r)
}
function skyline(x,y,w,t=0,c=pl[3]){
 clip(x,y-266,w,273,0,()=>{cloud(x+56+20*sin(t),y-190,.92);cloud(x+341+16*cos(t),y-141,.6);city(x,y,w,142,c,t*37)})
 line(x,y,x+w,y,INK,4)
}
function bitToy(){
 const q=slot;
 if(part.k==='lens'){
  let d=secs,ln=pl[2],arr=plus(0,.73),on=smooth(ramp(d,4.9,5.36)),old=plus(6.2,.46),fade=plus(8,.5);
  disk(324,331,202,'#ceeee9');disk(364,322,153,'#edfcf9');
  skyline(60,494,528,secs*.25,'#bee2e3');
  box(57,495,535,43,8,'#a4c4d6');
  clip(61,496,524,36,1,()=>dash(45,517,642,517,W,4,[59,37],secs*88));
  truck(284-164*(1-arr),487+hover(1.6)*1.3,1.24,OCEAN,1);
  face(493+80*(1-arr),492,1.03,4,-1,d<4?'think':'hold');
  local(267,229+6*hover(.77),()=>{
   disk(0,0,61,W);therm(-5,0,.77,.45+.25*sin(d*.86));
   disk(-46,53,5,W);disk(-62,69,3,W)
  },spring(.21));
  local(926,342,()=>{
   box(-253,-169,506,348,28,'#91c6c3');
   box(-253,-182,506,348,26,INK);
   disk(-211,-141,6,on>.4?GOLD:TEAL);ftext('冷链运输   /   车厢 06',-196,-141,22,'#d9eaff',true,'left',272);
   for(let i=0;i<3;i++)box(177+i*13,-129-i*6-8,8,8+i*6,2,W);
   box(-228,-105,456,173,16,W);ftext('8',mix(0,-34,on),-22,132,pl[2]);
   alpha(on,()=>{ftext('℃',52,-12,58,INK);});
   alpha(1-on,()=>{ftext('?',84,-37,39,RED)});
   if(old<.001){ftext('需要什么信息？',0,114,28,'#d8efff')}
   else{local(0,114,()=>{clock(-139,0,23,.25,GOLD,INK);box(-176,-28,352,56,11,GOLD);ftext('采集时间    昨天 08:00',0,0,27,INK)},1,0,old)}
  },.94+.06*spring(.12),0,plus(.05,.33));
  if(d<8){let title=d<4.9?'数字 “8” 能说明什么？':d<6.2?'先看测量的对象和单位':'还要追问采集时间';
   label(title,323,128,W,INK,28,494,14)}
  else{
   let s=d<10.7?'数据 + 含义':d<12.8?'信息减少不确定性':d<16.8?'读数准，不代表来得及':'精确性  ≠  及时性';
   local(323,133,()=>label(s,0,0,ln,W,30,503,14),1,0,fade)
  }
  if(old>.4){local(1133,364,()=>{clock(0,0,32,.67+.04*hover(.3),W,RED)},spring(6.37),-.05)}
  return true
 }
 if(part.k==='story'){
  let d=secs,chosen=plus(9.6,.54),expired=plus(15.4,.4);
  box(113,160,1054,351,29,pl[1]);disk(1148,167,28,pl[0]);disk(117,499,22,pl[0]);
  label('市图书馆  ·  借还服务',640,160,INK,W,25,420,9);
  for(let i of [-1,1]){
   let x=640+i*281,open=i<0?chosen:0;
   local(x,336,()=>{
    box(-170,-116,340,202,13,W);box(-151,-99,302,167,5,SKY);
    clip(-151,-99,302,167,4,()=>{
     city(-180,75,345,179,'#b3d4f2');
     face(9,131,.99,0,1,'wave',true);
     local(0,-175*open,()=>{
      box(-151,-100,302,172,3,'#dce8f7');
      for(let i=0;i<8;i++)line(-149,-94+i*20,150,-94+i*20,'#bacfe4',3)
      label(i===1&&chosen>.5?'休息中':'?',0,-20,W,INK,i===1&&chosen>.5?25:39,185,14)
     })
    });
    box(-178,68,356,20,7,INK);box(-166,87,332,59,7,i===-1&&chosen>.5?SEA:OCEAN);
    ftext(i<0?'左侧窗口':'右侧窗口',0,115,28,W);
    if(!chosen)local(0,-104,()=>label('50%',0,0,INK,W,23,115),spring(6.75))
   },.99+(i===-1?.018*chosen:0))
  }
  face(640-135*chosen,539,1.18,3,chosen>0?-1:sin(d*2.2),d<9.64?'think':d<10.31?'walk':d<12.3?'wave':'idle')
  local(640,243,()=>bubble(chosen>.4?'往左走！':'去哪边？',0,0,chosen>.4?GOLD:W,INK,23,182),spring(.38));
  if(chosen>0){
   local(893,511,()=>label(expired>.3?'过期了，还管用吗？':'2 个可能 → 1 个  ·  1 比特',0,0,expired>.3?RED:SEA,W,26,430,14),.93+.07*chosen,0,chosen)
   if(expired)clock(1114,433,37,.72+secs*.04,W,RED)
  }
  return true
 }
 if(part.k==='story2'||part.k==='check'){
  const check=part.k==='check',d=secs,cc=check?8:4;
  let start=check?.7:4.12,end=check?999:5.2,u=plus(start,.48),v=plus(end,.47);
  let left=v>.6?cc/4:u>.6?cc/2:cc;const bits=v>.6?2:u>.6?1:0;
  ftext(check?'钥匙可能在哪个柜子里？':'四扇门，猜中哪一扇？',640,142,42,INK);
  ftext('假设每个位置出现的机会相同',640,198,25,MUTE,false);
  const w=check?119:206,ww=(cc-1)*w;
  for(let i=0;i<cc;i++){
   let alive=1-(i>=cc/2?u:i>=cc/4?v:0),target=left===1&&i===0;
   local(640-ww/2+i*w,335+10*(1-alive),()=>{
    const rw=check?93:151;
    box(-rw/2,-89,rw,168,11,alive>.4?pl[2]:pl[3]);
    box(-rw/2+7,-82,rw-14,153,7,target?GOLD:alive>.45?W:pl[1]);
    ftext(String(i+1).padStart(2,'0'),0,-26,check?26:42,alive>.45?INK:'#889bb4');
    if(!check)disk(rw/2-26,20,6,INK);
    if(alive<.5)cross(0,17,check?19:24,RED);
    if(target){disk(0,25,19,SEA);tick(0,25,19)}
    if(check){for(let k=0;k<3;k++)line(-16,23+8*k,16,23+8*k,SKY,3)}
   },.88+.12*alive,0,.5+.5*alive)
  }
  label((bits?cc+' → '+left+' 个可能':'每次排除一半')+(bits?'    获得 '+bits+' 比特':'    获得 1 比特'),640,494,INK,W,33,820,18,38);
  return true
 }
 if(part.k==='desk'){
  const closed=part.h.startsWith('先找');
  if(closed){
   disk(354,335,178,pl[1]);box(190,177,272,336,12,INK);box(207,194,238,318,6,W);box(225,212,201,171,4,SKY);
   disk(405,410,12,GOLD);face(527,523,1.17,0,-1,'think');
   local(324,319,()=>{chain([-70,-37,0,-100,70,-37],INK,4);box(-84,-39,168,79,9,RED);ftext('闭馆',0,0,41,W)},1,sin(secs*3.1)*.09*Math.exp(-secs*.6));
   para('停电了，纸牌还能传递信息吗？',908,248,490,42,2,INK);
   local(908,399,()=>label(secs<4.6?'纸牌就是载体':secs<7.42?'知道闭馆，就不用推门':'信息具有普遍性',0,0,pl[2],W,28,510,12),.91+.09*spring([.2,2.2,4.53,7.36,9.98][slot]||0));
   if(secs>7.38){local(830,487,()=>{ftext('“信息一定靠电脑传递”',64,0,25,STEEL);cross(-103,1,22,RED)},spring(7.41))}
  }else{
   let t=plus(.8,.52);
   disk(337,321,176,pl[1]);box(163,198,347,218,25,INK);box(181,220,311,162,13,W);
   ftext('38.5',336,302,93,pl[2]);disk(335,400,6,TEAL);
   for(let i=0;i<2;i++){
    let yy=231+i*168;let shot=plus(.51+i*1.9,.41);alpha(shot,()=>{
    arrow(517,311,699,yy,pl[2],5,15,shot);let pp=(secs*.75+i*.44)%1;disk(mix(517,687,pp),mix(311,yy,pp),5.3,GOLD);box(723,yy-65,388,133,24,W);
    if(!i){local(784,yy,()=>{box(-28,-25,35,60,10,OCEAN);box(-28,4,80,31,14,OCEAN);box(-32,28,88,9,5,INK);line(-2,2,19,2,W,4)},.97)}
    else therm(790,yy,.7,.86);
    ftext(i?'38.5 ℃':'38.5 码',972,yy-17,36,INK);
    ftext(i?'需要关注体温':'用来选鞋',972,yy+29,25,STEEL,false)
    })
   }
   if(secs>3.52){let titles=['数据','信息','知识'], keys=['一个数值','加上含义','根据经验做判断'];let at=secs<6.13?0:secs<9.57?1:2;for(let i=0;i<3;i++){let x=260+367*i;let b=plus([3.51,6.1,9.53][i],.36);if(i>0)arrow(x-210,513,x-143,513,pl[2],4,13,b);local(x,513,()=>label(titles[i]+'  ·  '+keys[i],0,0,at===i?INK:W,at===i?W:MUTE,24,294,14),.9+.1*b,0,b)}}
  }
  return true
 }
 return false
}
function cpm(){
 if(part.k==='story'||part.k==='story2'||part.k==='lens'){
  const calc=part.k==='story',change=part.k==='lens',d=secs;
  let progress=calc?ramp(d,.25,7.5):1,side=change?plus(3.25,.55):0,blip=change?plus(7.98,.34):0;
  const m=side>.5?1:2;
  const text=calc?'开头两天，收尾三天，中间同时做':change?'把 C 再缩短一天，什么时候能交？':'正推取晚，逆推取早';
  ftext(text,640,132,41,INK,true,'center',1100);
  const dirs=part.k==='story2'&&slot===2;
  const xs=[157,490,790,1115];
  let nodes=[[157,343,'A',2],[491,257,'B',4],[491,427,'C',m],[910,343,'D',3]];
  let emphasize=(!calc||d>=7.34);const recap=change&&slot>=3;
  for(let i=0;i<4;i++){
   const top=!(i%2),l=i<2,p=emphasize&&top?OCEAN:'#93afc9',ay=top?257:427;
   let pts=l?[240,343,310,343,310,ay,386,ay]:[579,ay,700,ay,700,343,804,343];
   chain(pts,p,top?7:5);
   let adv=dirs?1-(d*.63)%1:(d*.63)%1;
   let j=mn(2,Math.floor(adv*3));let v=adv*3-j;
   disk(mix(pts[j*2],pts[j*2+2],v),mix(pts[j*2+1],pts[j*2+3],v),7,top?GOLD:TEAL);
   if(!dirs)arrow(pts[4],pts[5],pts[6],pts[7],p,5,12);
   else arrow(pts[2],pts[3],pts[0],pts[1],p,5,12)
  }
  for(let i=0;i<nodes.length;i++){
   const [x,y,letter,dur]=nodes[i],high=emphasize&&i!==2,anim=calc?plus([.03,1.91,3.62,6.08][i],.43):1;
   local(x,y,()=>{
    box(-90,-46,180,92,17,high?OCEAN:W,high?null:pl[3],3);
    ftext(letter,-50,-3,33,high?GOLD:pl[2]);ftext(dur+' 天',28,-3,34,high?W:INK);
    if(i===2&&change&&!recap){
      label(side>.45?'压缩 1 天':'非关键活动',0,68,side>.45?GOLD:W,INK,22,250,13)
    }
    if(i!==2&&blip>.3&&!recap)rays(0,-48,23,blip,GOLD);
    if(i===2&&!change&&(!calc||d>11.4))label('浮动 2 天',0,71,AQUA,SEA,24,215,13)
   },.84+.16*anim,0,.2+.8*anim)
  }
  local(1098,344,()=>{
   disk(0,0,82,INK);arc(0,0,71,-.5,-.5+progress*2,GOLD,5);
   ftext((!calc||d>9.7)?'9 天':'?',0,-4,40,W)
  },1);
  if(!recap){
   let bright=calc?plus(8.97,.34):1;
   label('A + B + D  =  '+(bright>.15?'9 天':'?'),205,513,emphasize?OCEAN:W,emphasize?W:INK,26,370,10);
   label('A + C + D  =  '+(bright>.15?(5+m)+' 天':'?'),936,506,W,STEEL,26,368,12);
   if(!change&&!calc)label(dirs?'逆推取早  ←':'→  正推取晚',936,203,pl[2],W,25,372,15);
  }
  if(recap){box(229,494,821,63,15,slot>=4?INK:GOLD);ftext(slot===3?'赶工增加成本，快速跟进增加返工风险':'改动后，再算所有路径',640,525,29,slot===3?INK:W)}
  return true
 }
 return false
}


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

function gear(x,y,r,fill=OCEAN,rot=0){
 local(x,y,()=>{for(let i=0;i<8;i++)local(0,0,()=>box(-11,33,22,18,4,fill),1,i*PI/4);
 disk(0,0,40,fill);disk(0,0,23,W);disk(0,0,14,INK)},r/50,rot)
}
function wifi(x,y,sz,c=OCEAN,t=secs){
 local(x,y,()=>{for(let i=0;i<3;i++){let p=(t*1.34-i*.204+30)%1;arc(0,0,15+i*13,1.24,1.76,p<.75?c:pl[3],6)}
 disk(0,1,5,c)},sz)
}
function cycleIcon(x,y,r,c=OCEAN){
 for(let i=0;i<3;i++){
  local(x,y,()=>{arc(0,0,r,.02,.48,c,7);poly([9,r-11,8,r+11,-10,r],c)},1,(secs*.39+i*TAU/3))
 }
}
function compass(x,y,s=1,a=.53){
 local(x,y,()=>{
  disk(0,0,58,W,INK,6);disk(0,0,46,pl[1]);
  for(let i=0;i<8;i++)local(0,0,()=>line(0,-38,0,-48,STEEL,3),1,i*PI/4);
  local(0,0,()=>{poly([0,-42,11,0,-11,0],RED);poly([-11,0,11,0,0,42],INK)},1,a);
  disk(0,0,5,W)
 },s)
}
function target(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  [53,43,32,21,12].forEach((r,i)=>disk(-4,4,r,i%2?W:c));let a=1-plus(.18,.58);
  local(a*37,-a*37,()=>{line(-3,3,52,-52,INK,5);
   poly([32,-33,32,-49,54,-71,54,-54,69,-54,48,-33],GOLD);disk(-4,4,5,INK)})
 },s)
}
function people(x,y,s=1){
 local(x,y,()=>{
  for(let i of [-1,1,0]){
   let xx=i*41,yy=abs(i)*9;
   let a=i===-1?TEAL:i===0?INK:OCEAN;
   disk(xx,yy-24,18,a,W,3);
   box(xx-28,yy-2,56,41,20,a,W,3);box(xx-27,yy+16,54,18,5,a)
  }
 },s)
}
function shield(x,y,s=1,c=TEAL,ok=true){
 local(x,y,()=>{
  z.beginPath();z.moveTo(0,-59);z.quadraticCurveTo(28,-40,52,-43);z.bezierCurveTo(56,9,44,39,0,61);z.bezierCurveTo(-44,39,-56,9,-52,-43);z.quadraticCurveTo(-28,-40,0,-59);fill(c);
  poly([0,-53,38,-37,0,-10],'#ffffff25');
  if(ok)tick(0,-1,41);else cross(0,0,37,W);
 },s)
}
function signboard(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-4,-61,8,121,4,INK);
  poly([-52,-45,38,-45,58,-29,38,-13,-52,-13],c);
  poly([-36,-4,52,-4,52,27,-36,27,-56,11],GOLD);
  arrow(-20,-29,25,-29,W,4,8);arrow(15,11,-23,11,INK,4,8);
  line(-24,59,23,59,INK,6)},s)
}
function pencil(x,y,s=1,rot=.43,c=GOLD){
 local(x,y,()=>{
  box(-12,-60,24,94,3,c);poly([-12,33,11,33,0,60],'#f6c997');poly([-5,48,5,48,0,60],INK);
  box(-12,-59,24,12,2,RED);box(-12,-48,24,8,0,INK);line(0,-36,0,29,'#ffffff69',4)
 },s,rot)
}
function coins(x,y,s=1,n=4,extra=true){
 local(x,y,()=>{
  for(let i=0;i<n;i++){let c=i%2?GOLD:'#ec9936';let off=extra?(1-plus(.12*i,.25))*21:0;
   box(-54,24-i*16-off,62,15,5,c);box(-12,26-i*16-off,5,11,2,'#fcd893')
  }
  if(extra){disk(26,1,35,ORANGE);disk(24,-2,35,GOLD);disk(24,-2,27,null,'#f5a02a',3);ftext('¥',24,-2,38,INK)}
 },s)
}
function question(x,y,s=1,c=GOLD,text='?'){
 local(x,y,()=>{
  disk(0,0,48,c);poly([-30,31,-39,56,-2,42],c);
  if(text==='✓')tick(0,-2,43,INK);else if(text==='×')cross(0,0,40,W);else ftext(text,1,-3,59,INK,true,'center',68)
 },s)
}
function flag(x,y,s=1,c=RED){
 local(x,y,()=>{line(-31,50,-31,-60,INK,6);disk(-31,-60,6,INK);
  let t=5*sin(secs*3);z.beginPath();z.moveTo(-28,-54);z.bezierCurveTo(8,-81+t,22,-25+t,56,-51);z.lineTo(55,-4);z.bezierCurveTo(16,18+t,10,-22+t,-28,-6);fill(c);
  poly([-56,58,-44,41,-20,41,-6,58],INK)
 },s)
}
function chartIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<4;i++){
   const h=[33,54,46,76][i]*(.6+.4*plus(.13*i));box(-57+i*30,50-h,21,h,4,i===3?TEAL:c)
  }
  chain([-57,-3,-23,-29,6,-20,48,-49],INK,6);arrow(8,-21,48,-49,INK,5,12);
  line(-66,50,62,50,INK,5)
 },s)
}
function abacus(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-47,-60,94,120,11,INK);box(-38,-51,76,29,5,AQUA);
  for(let i=0;i<4;i++)box(i*10-4,-43,6,14,2,SEA);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(-38+20*j,-12+i*16,15,12,3,j===3?GOLD:((i+j+Math.floor(secs*4))%5===0?c:W))
 },s)
}
function traffic(x,y,s=1,phase=0){
 local(x,y,()=>{box(-28,-73,56,148,13,INK);for(let i=0;i<3;i++)disk(0,-45+i*45,17,i===phase?[RED,GOLD,TEAL][i]:'#385371')},s)
}
function magnify(x,y,s=1,c=OCEAN){
 local(x,y,()=>{line(18,20,53,56,INK,16);disk(-8,-8,43,'#d9f6ffde',c,9);arc(-8,-8,27,1.02,1.41,W,6)},s)
}
function mail(x,y,s=1,c=OCEAN,open=false){
 local(x,y,()=>{
  if(open){poly([-60,-29,0,-72,60,-29],c);sheet(0,-19,.76,TEAL)}
  box(-62,-30,124,81,10,c);poly([-56,46,0,1,55,46],'#ffffff48');
  chain([-55,-21,0,16,56,-21],W,5)
 },s)
}
function database(x,y,s=1,c=OCEAN,v=0){
 local(x,y,()=>{for(let i=2;i>=0;i--){
  let yy=(i-1)*34-6+v*(i-1)*10;
  box(-49,yy,98,24,0,c);oval(0,yy+23,49,14,c);
  oval(0,yy,49,14,i===0?SKY:'#ffffff6b',W,2.6);disk(30,yy+22,4,(Math.floor(secs*3)+i)%4===0?GOLD:W)
 }},s)
}
function servers(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<3;i++){box(-58,-52+i*37,116,32,7,i===1?c:INK);
   for(let j=0;j<4;j++)box(-45+j*10,-43+i*37,5,14,2,'#dbe9ff');
   disk(40,-36+i*37,6,(Math.floor(secs*2.6)+i)%4===0?GOLD:TEAL)
  }
 },s)
}
function phone(x,y,s=1,c=OCEAN,symbol=''){
 local(x,y,()=>{
  box(-34,-64,68,128,12,INK);box(-28,-56,56,103,5,W);box(-12,-57,24,5,3,INK);
  if(symbol)ftext(symbol,0,-8,30,c,true,'center',46);
  else{disk(0,-18,17,c);tick(0,-18,20);box(-17,10,34,5,2,SKY);box(-19,21,38,5,2,SKY)}
  disk(0,55,4,LIGHT)
 },s)
}
function cog(x,y,s=1,c=OCEAN){
 local(x,y,()=>{gear(-15,5,45,c,secs*.63);gear(35,-34,22,TEAL,-secs*1.26)},s)
}
function satellite(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  poly([-19,57,0,-22,19,57],null,INK,6);chain([-9,23,14,40,-17,53],INK,4);
  disk(0,-22,13,c);
  for(let i=0;i<3;i++){let r=22+i*14;for(let j=0;j<=1;j++){
   arc(0,-23,r,j-.24,j+.24,((secs*1.15+i*.24)%1<.76?c:SKY),5)
  }}
 },s)
}
function locationPin(x,y,s=1,c=RED){
 local(x,y,()=>{
  oval(0,53,30,7,'#19295b24');let t=5*hover();
  local(0,t,()=>{disk(0,-15,41,c);poly([-34,6,0,49,34,6],c);disk(0,-17,16,W)})
 },s)
}
function busstop(x,y,s=1){
 local(x,y,()=>{box(-7,-48,14,113,4,INK);box(-47,-59,94,80,9,TEAL);box(-33,-42,66,40,6,W);
  for(let k=0;k<3;k++)box(-27+18*k,-36,15,19,2,INK);
  for(let b of [-1,1])disk(20*b,0,7,INK)
 },s)
}
function hospital(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-73,-23,146,87,4,c);box(-44,-62,88,126,6,W);box(-11,25,22,39,4,INK);
  box(-25,-39,50,16,5,RED);box(-8,-55,16,48,5,RED);
  for(let j=0;j<3;j++)for(let b of [-1,1])box(58*b-6,-11+j*22,11,12,2,SKY);
  for(let b of [-1,1])box(27*b-7,20,14,21,3,SKY);line(-80,66,80,66,INK,5)
 },s)
}
function roadbridge(x,y,s=1,c=OCEAN,signal=true){
 local(x,y,()=>{
  for(let i of [-1,1]){
   box(i*53-6,-64,12,104,3,INK);line(i*53,-57,0,19,c,4);line(i*53,-57,i*98,19,c,4);
   line(i*53,-57,i*26,19,c,3);line(i*53,-57,i*75,19,c,3)
  }
  box(-103,13,206,14,6,c);for(let i=-2;i<=2;i++)arc(i*40,42,20,0,1,TEAL,5);
  let xx=-84+(secs*35)%170;box(xx-13,-1,26,13,3,GOLD);disk(xx-8,11,4,INK);disk(xx+8,11,4,INK);
  if(signal)wifi(0,-32,.83,SEA)
 },s)
}
function factory(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-50,-72,20,82,5,INK);box(-53,-69,26,10,2,RED);
  poly([-70,54,-70,-26,-42,-7,-42,-32,-10,-8,-10,-36,22,-10,22,-37,65,-9,65,54],c);
  for(let j=0;j<5;j++)box(-57+23*j,1,16,18,2,SKY);
  box(-12,28,35,27,2,INK);line(-75,56,74,56,NIGHT,5)
 },s)
}
function fruit(x,y,s=1,c=RED,bad=false){
 local(x,y,()=>{
  local(-14,4,()=>oval(0,0,31,42,c),1,-.32);
  local(14,4,()=>oval(0,0,31,42,c),1,.32);
  arc(-14,-24,17,1.57,2.04,INK,5);
  local(11,-39,()=>oval(4,0,19,8,SEA),1,-.51);
  arc(-19,-6,17,1.11,1.49,'#ffffffbf',5);if(bad){disk(24,10,13,'#984b35');disk(14,23,5,'#743e2f')}
 },s)
}
function coffee(x,y,s=1,c=TEAL,lid=true){
 local(x,y,()=>{
  poly([-41,-35,41,-35,31,53,-31,53],W,INK,3);poly([-39,-21,39,-21,33,29,-33,29],c);
  disk(0,4,17,W);local(0,4,()=>{oval(0,0,8,12,'#985641');line(0,-10,0,10,W,2)},1,.51)
  if(lid){box(-48,-43,96,13,6,INK);box(-41,-52,82,13,4,INK)}
  for(let i=-1;i<=1;i++){let d=sin(secs*2.9+i)*4;bez(i*17,-59,i*17+d*2,-66,i*17-d*2,-72,i*17,-79,'#57769296',3)}
 },s)
}
function bread(x,y,s=1){
 local(x,y,()=>{
  box(-48,-26,98,79,17,ORANGE);oval(1,-22,61,34,ORANGE);box(-40,-22,80,67,12,'#ffe0a1');oval(0,-23,50,24,'#ffe0a1');
  for(let i of [-1,1]){disk(i*16,-3,4,INK);disk(i*26,7,5,'#eaa26f')}arc(0,1,11,.17,.83,INK,3)
 },s)
}
function neural(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  let pts=Array.from({length:6},(_,i)=>[cos(PI*i/3+secs*.12)*54,sin(PI*i/3+secs*.12)*54]);
  for(let i=0;i<6;i++){let a=pts[i],b=pts[(i+2)%6];line(...a,...b,c,4);line(...a,0,0,c,3)}
  pts.forEach(([xx,yy],j)=>disk(xx,yy,10,j===Math.floor(secs*2)%6?GOLD:TEAL,W,2));
  disk(0,0,18,c);spark(0,0,12,W)
 },s)
}
function vr(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  arc(0,4,48,1,2,INK,9);box(-64,-27,128,71,22,INK);box(-53,-17,106,49,14,c);
  for(let i of [-1,1])disk(i*29,6,13,'#ffffff50');
  box(-13,28,26,24,12,pl[0]);spark(-19,-4,9,W)
 },s)
}
function ticket(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-65,-36,130,72,8,c);disk(-64,0,11,pl[0]);disk(65,0,11,pl[0]);
  dash(26,-35,26,35,W,3,[4,7]);spark(-18,-2,20,GOLD);line(37,-19,37,18,W,4);line(45,-18,45,18,W,4)
 },s,-.095)
}
function bulb(x,y,s=1,c=GOLD){
 local(x,y,()=>{disk(0,-9,37,c);box(-20,4,40,33,6,c);box(-18,34,36,12,4,INK);line(-10,53,10,53,INK,5);
  chain([-13,-11,0,2,13,-11],INK,4);line(0,2,0,32,INK,4);
  for(let j=0;j<5;j++){let k=-PI+j*PI/4;let r=57+3*hover(.83,j);line(cos(k)*47,-11+sin(k)*47,cos(k)*r,-11+sin(k)*r,c,5)}
 },s)
}
function cake(x,y,s=1,c=ORANGE){
 local(x,y,()=>{box(-60,-3,120,58,10,'#ffbd89');box(-61,-9,122,23,9,c);
  box(-42,-33,84,30,4,'#ffd990');box(-43,-38,86,14,7,c);
  for(let j=-1;j<=1;j++){box(j*25-3,-56,7,18,2,TEAL);oval(j*25,-64,5,7+hover(1.4,j),GOLD)}
  for(let i=-2;i<=2;i++)disk(i*23,31,6,W);line(-72,55,72,55,INK,7)
 },s)
}
function pizza(x,y,s=1,p=.36){
 local(x,y,()=>{
  let parts=8;
  for(let i=0;i<parts;i++){
   let a=i*TAU/parts,t=i===7?15*p:3;
   local(cos(a+.39)*t,sin(a+.39)*t,()=>{z.beginPath();z.moveTo(0,0);z.arc(0,0,52,a,a+TAU/parts);z.closePath();fill(GOLD);arc(0,0,52,a/PI,a/PI+.25,ORANGE,7);
   disk(35*cos(a+.31),35*sin(a+.31),7,RED);disk(21*cos(a+.54),21*sin(a+.54),4,SEA)})
  }
 },s)
}

function scanTag(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-64,-43,128,88,7,W,INK,3);
  let i=0;for(let p=-49;p<47;){let bw=[3,6,3,9,3,4,7,4][i%8];box(p,-24,bw,46,0,INK);p+=bw+3+(i++%3)}
  for(let j=0;j<7;j++)box(-50+j*15,27,9,4,2,c);
  let v=sin(secs*3.8)*31;line(-73,v,74,v,RED,5)
 },s)
}
function balanceIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{line(0,45,0,-49,INK,7);line(-34,51,34,51,INK,9);let t=sin(secs*2.1)*.13;
  local(0,-32,()=>{line(-59,0,59,0,c,8);disk(0,0,10,GOLD);
   for(let j of [-1,1])local(j*47,1,()=>{chain([-21,43,0,0,21,43],c,3);arc(0,43,23,0,1,c,7);line(-26,43,26,43,c,5)},1,-t)
  },1,t)
 },s)
}
function queueIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{for(let i=0;i<3;i++){let p=-41+i*40,d=sin(secs*3-i)*4;
  disk(p,-17+d,15,i===2?TEAL:c);box(p-18,1+d,36,40,16,i===2?TEAL:c);
  line(p-7,31+d,p-7,48,INK,7);line(p+7,31+d,p+7,48,INK,7)}
  arrow(-48,-48,52,-48,INK,5,10)
 },s)
}
function hourglass(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  let r=(secs*.16)%1;
  poly([-32,-50,32,-50,5,0,32,52,-32,52,-5,0],W,INK,4);
  let d=1-r;poly([-23*d,-39*d,23*d,-39*d,0,1],GOLD);poly([-24,46,24,46,0,45-r*37],GOLD);
  line(0,0,0,38-(r*28),GOLD,3);line(-41,-52,41,-52,c,9);line(-41,53,41,53,c,9)
 },s)
}
function pinwheel(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<4;i++){
   local(0,0,()=>{arc(0,0,44,-.5,-.1,[INK,TEAL,GOLD,c][i],8);
   poly([40,-23,54,-9,32,-8],[INK,TEAL,GOLD,c][i])},1,i*PI*.5+secs*.42)
  }
  disk(0,0,23,W);tick(0,0,21,SEA)
 },s)
}
function puzzle(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i of [-1,1]){
   let t=(1-plus(.1,.7))*13;
   local(i*(t+2),0,()=>{
    box(i<0?-54:0,-37,54,76,7,i<0?c:TEAL);
    if(i>0)disk(0,0,15,c);
    disk(i*29,i<0?-38:38,14,i<0?c:TEAL)
   })
  }
 },s)
}
function gantt(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-60,-48,121,98,8,W,INK,4);box(-60,-47,120,20,3,c);
  for(let q=-2;q<=2;q++)line(19*q,-26,19*q,45,SKY,2)
  for(let i=0;i<3;i++)box(-51+i*27,-17+20*i,42*plus(i*.2,.4),12,4,[OCEAN,GOLD,TEAL][i])
  for(let p of [-1,1])line(p*33,-55,p*33,-41,INK,6)
 },s)
}
function agenda(x,y,s=1,c=OCEAN,txt='1'){
 local(x,y,()=>{
  box(-49,-46,98,94,9,W,INK,4);box(-49,-45,98,23,4,c);
  for(let i of [-1,1])line(i*24,-54,i*24,-38,INK,6);
  ftext(txt,0,11,40,INK,true,'center',80)
 },s)
}
function courier(x,y,s=1,c=TEAL){
 local(x,y,()=>{
  box(-57,-32,78,55,6,c);poly([22,-18,43,-18,67,6,67,24,21,24],INK);box(29,-9,14,16,2,W);
  for(let j of [-1,1]){disk(j*36,26,15,CHAR);disk(j*36,26,6,W)}
  arrow(-43,-5,5,-5,W,6,11)
 },s)
}
function compassRose(x,y,s=1,c=OCEAN){
 local(x,y,()=>{poly([-52,36,0,-52,56,36,18,28,0,49,-18,28],c);line(0,-46,0,42,SKY,4);spark(41,-27,13,GOLD)},s,secs*.35)
}
function lemon(x,y,s=1,c=GOLD){
 local(x,y,()=>{disk(0,0,48,c);spark(-12,-16,17,W);disk(16,18,8,ORANGE)},s)
}
function shop(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-58,-39,116,95,6,W,INK,4);
  box(-49,-1,53,39,3,SKY);box(13,-1,33,57,4,INK);disk(23,26,3,GOLD);
  poly([-66,-24,-48,-53,48,-53,66,-24],c);
  for(let i=-2;i<=2;i++){
   box(i*26-13,-26,26,23,10,i%2?c:ORANGE);
   poly([i*26-13,-23,i*19-10,-54,i*19+9,-54,i*26+13,-23],i%2?c:ORANGE)
  }
 },s)
}
function stamp(x,y,s=1,c=TEAL){
 local(x,y,()=>{box(-50,19,100,20,5,INK);box(-40,5,80,23,9,c);
  box(-14,-34,28,51,12,INK);disk(0,-33,23,c);
  box(-43,46,86,7,3,c)
 },s)
}
function camera(x,y,s=1,c=INK){
 local(x,y,()=>{box(-62,-36,124,84,11,c);box(-41,-48,53,20,6,c);disk(-3,6,34,W);disk(-3,6,27,OCEAN);disk(-3,6,16,INK);disk(-9,-2,7,'#ffffffab');disk(45,-21,5,RED)},s)
}
function pot(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-52,-4,104,53,20,c);line(-68,-1,68,-1,INK,9);let ty=5*hover();
  local(0,ty-7,()=>{arc(0,0,33,1,2,INK,6);box(-46,-8,92,11,5,INK);disk(0,-34,8,INK)});
  for(let i=-1;i<=1;i+=2)bez(i*33,-33,i*33-10,-47,i*33+8,-48,i*33,-64,STEEL,4)
 },s)
}
function cup(x,y,s=1,c=GOLD){
 local(x,y,()=>{
  for(let i of [-1,1])disk(i*39,-26,18,null,ORANGE,7);
  z.beginPath();z.moveTo(-38,-50);z.lineTo(38,-50);z.quadraticCurveTo(41,12,0,20);z.quadraticCurveTo(-41,12,-38,-50);fill(c);
  box(-6,15,12,32,5,ORANGE);box(-32,38,64,17,6,INK);
  spark(0,-19,20,W);spark(58,-52,8+hover()*2,ORANGE)
 },s)
}
function leaflet(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-56,-44,112,90,7,W,INK,4);box(-48,-35,96,17,4,c);box(-45,-10,41,27,4,SKY);bars(5,-10,42,STEEL);line(-44,27,-8,27,STEEL,6)
 },s)
}
function fabric(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<3;i++){let yy=-50+i*34;box(-58,yy,116,30,5,i===1?c:INK);disk(-43,yy+15,7,i===1?GOLD:AQUA);line(-25,yy+14,39,yy+14,W,4)}
 },s)
}
function folder(x,y,s=1,c=GOLD){
 local(x,y,()=>{box(-60,-41,120,85,7,INK);box(-58,-52,55,28,7,INK);sheet(4,-14,.68,c);poly([-61,42,-72,-16,72,-16,61,42],c);box(-45,2,43,13,3,W)},s)
}
function checklist(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-48,-56,96,114,8,W,INK,4);box(-22,-65,44,20,6,c);
  for(let i=0;i<3;i++){
   box(-36,-32+i*27,18,18,4,SKY);line(-6,-23+i*27,32,-23+i*27,c,6);
   if(secs>i*.46)tick(-27,-25+i*27,17,SEA)
  }
 },s)
}
function pin(x,y,s=1,c=GOLD){local(x,y,()=>{poly([-23,-44,23,-44,14,8,26,19,-26,19,-14,8],c);line(0,20,0,55,INK,5);box(-31,-48,62,11,4,INK)},s,.29)}
function rocket(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  poly([-10,22,10,22,0,48+5*hover(2)],ORANGE);
  poly([-13,-1,-36,30,-11,24,11,24,36,30,13,-1],INK);
  z.beginPath();z.moveTo(0,-62);z.bezierCurveTo(-28,-38,-24,1,-14,26);z.lineTo(14,26);z.bezierCurveTo(24,1,28,-38,0,-62);fill(c);
  disk(0,-23,12,W);disk(0,-23,8,SKY)
 },s,.5)
}
function hammer(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-7,-8,14,62,5,'#b86a39');
  box(-36,-29,72,31,7,c);box(-46,-39,12,51,4,INK);box(34,-39,12,51,4,INK)
 },s,-.34+.2*hover())
}
function fieldbook(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-63,-56,126,112,8,INK);line(0,-38,0,42,W,4);
  for(let q of [-1,1]){local(q*33,0,()=>{box(-29,-45,58,87,7,W);bars(-20,-28,40,q>0?c:STEEL);box(-20,26,29,6,3,GOLD)},1,0,1)}
 },s)
}
function cursorIcon(x,y,s=1,c=OCEAN){local(x,y,()=>{poly([-31,-46,45,9,6,11,20,44,2,51,-12,17,-34,43],c,W,5)},s)}
function connection(x,y,s=1,c=OCEAN){
 local(x,y,()=>{for(let i of [-1,1]){
   local(i*25,-i*18,()=>{box(-41,-20,82,40,20,null,i===-1?c:INK,11)},1,-.67)
  }
  line(-18,14,18,-14,TEAL,11)
 },s)
}
function terminal(x,y,s=1,c=OCEAN,n=0){
 local(x,y,()=>{monitor(0,-7,.8,INK);
  for(let i=0;i<3;i++)box(-47,-34+16*i,80*(1-.15*i)*(.62+.38*plus(.23*i)),7,3,i===0?c:SKY);
  if(n===1)cursorIcon(28+8*hover(),8,.34,c);if(n===2){disk(40,16,22,SEA);tick(40,16,21,W)}
 },s)
}
function umbrella(x,y,s=1,c=OCEAN){
 local(x,y,()=>{arc(0,0,54,1,2,c,5);poly([-55,0,-39,-38,0,-54,40,-37,55,0,27,-7,0,0,-27,-7],c);line(0,0,0,38,INK,6);arc(-12,36,12,0,1,INK,6);for(let j of [-1,0,1])water(j*43,-74+hover(1.1,j)*8,.19,TEAL)},s)
}
function cone(x,y,s=1,c=ORANGE){
 local(x,y,()=>{poly([-40,39,-12,-47,12,-47,40,39],c);poly([-26,-3,-20,-20,20,-20,26,-3],W);poly([-36,27,-30,10,30,10,36,27],W);box(-55,34,110,17,5,INK)},s)
}
function dial(x,y,s=1,c=OCEAN){
 local(x,y,()=>{arc(0,15,54,1,2,'#aac4e5',16);arc(0,15,54,1,1.67,c,16);arc(0,15,54,1.76,2,ORANGE,16);let t=-1.37+hover(.53)*.47;
  line(0,15,cos(t)*42,15+sin(t)*42,INK,7);disk(0,15,10,INK);line(-39,43,39,43,INK,7)
 },s)
}
function warningIcon(x,y,s=1,c=GOLD){
 local(x,y,()=>{poly([0,-56,61,45,-61,45],c,INK,6);box(-5,-19,10,35,4,INK);disk(0,29,6,INK)},s)
}
function signalDots(x,y,s=1,c=OCEAN,active=true){
 local(x,y,()=>{for(let j=0;j<5;j++)box(-51+j*21,-5-11*j,14,37+j*11,5,(active||j<2)?c:pl[3])},s)
}
const glyphMap={
 '书':(s,c)=>bookicon(0,0,s,c,-.1),'册':s=>bookstack(0,52,s,4,true),'图':s=>fieldbook(0,0,s),
 '报':(s,c)=>leaflet(0,0,s,c),'表':(s,c)=>sheet(0,0,s,c),'签':(s,c)=>sheet(0,0,s,c,true),'检':(s,c)=>checklist(0,0,s,c),
 '笔':s=>pencil(0,0,s),'印':(s,c)=>stamp(0,0,s,c),'章':(s,c)=>stamp(0,0,s,c),'档':s=>folder(0,0,s),
 '锁':(s,c)=>keyhole(0,-9,s,c),'开':(s,c)=>keyhole(0,-9,s,c,true),'盾':(s,c)=>shield(0,0,s,c),'隐':(s,c)=>keyhole(0,-5,s,c),
 '校':(s,c)=>tower(0,40,.78*s,c),'院':(s,c)=>hospital(0,0,s*.83,c),'店':(s,c)=>shop(0,0,s*.89,c),'厂':(s,c)=>factory(0,6,s*.85,c),
 '车':(s,c)=>courier(0,0,s,c),'巴':(s,c)=>truck(0,31,s*.43,c,1,true),'站':s=>busstop(0,-3,s),'桥':(s,c)=>roadbridge(0,0,.68*s,c),
 '地':s=>locationPin(0,0,s),'灯':s=>traffic(0,0,s*.86,secs%4>2?0:2),'邮':(s,c)=>mail(0,-6,s,c,false),'信':(s,c)=>mail(0,1,s,c,true),
 '卡':(s,c)=>cardstrip(0,0,s,c),'票':(s,c)=>ticket(0,0,s,c),'货':s=>packet(0,5,s),'箱':s=>packet(0,5,s),
 '光':s=>bulb(0,0,s),'脑':(s,c)=>neural(0,0,s,c),'手':(s,c)=>phone(0,0,s,c),'机':(s,c)=>terminal(0,0,s,c,1),
 '标':(s,c)=>target(0,0,s,c),'服':(s,c)=>servers(0,0,s,c),'数':(s,c)=>database(0,0,s,c),'扫':s=>scanTag(0,0,s),
 '云':(s,c)=>{cloud(0,6,s*1.13,c);arrow(0,18,0,-18,W,6,13)},'网':(s,c)=>satellite(0,0,s,c),'链':(s,c)=>connection(0,0,s,c),
 '感':s=>therm(0,0,s*.83,.48+.19*hover()),'温':s=>therm(0,0,s*.86,.52+.22*hover()),'问':s=>question(0,0,s),
 '水':s=>water(0,0,s),'果':s=>fruit(0,0,s),'坏':s=>fruit(0,0,s,RED,true),'餐':(s,c)=>pot(0,0,s,c),
 '包':s=>bread(0,0,s),'饼':s=>pizza(0,0,s,1+.9*hover(.69)),'糕':s=>cake(0,0,s),'茶':(s,c)=>coffee(0,5,s*.89,c),
 '境':(s,c)=>vr(0,0,s,c),'照':(s,c)=>camera(0,0,s,c),'座':s=>plant(0,57,s),'图表':(s,c)=>chartIcon(0,0,s,c),
 '算':(s,c)=>abacus(0,0,s,c),'钱':s=>coins(0,-3,s),'量':(s,c)=>balanceIcon(0,0,s,c),'度':(s,c)=>dial(0,0,s,c),
 '表盘':(s,c)=>dial(0,0,s,c),'向':s=>compass(0,0,s,.74+.38*hover(.69)),'路':(s,c)=>signboard(0,0,s,c),
 '组':(s,c)=>people(0,0,s),'人':s=>people(0,0,s),'队':(s,c)=>queueIcon(0,0,s,c),'工':(s,c)=>cog(0,0,s,c),
 '钟':s=>clock(0,0,54*s,.02+secs*.064),'历':(s,c)=>agenda(0,0,s,c,'12'),'期':(s,c)=>gantt(0,0,s,c),'时':(s,c)=>hourglass(0,0,s,c),
 '环':(s,c)=>pinwheel(0,0,s,c),'拼':(s,c)=>puzzle(0,0,s,c),'奖':s=>cup(0,0,s),'旗':s=>flag(0,0,s),
 '放':(s,c)=>rocket(0,0,s,c),'查':(s,c)=>magnify(0,0,s,c),'雨':(s,c)=>umbrella(0,8,.86*s,c),'险':s=>warningIcon(0,0,s),
 '法':(s,c)=>hammer(0,0,s,c),'挡':s=>cone(0,0,s),'改':s=>pencil(0,0,s),'管':(s,c)=>bag(0,0,s,c),
 '圈':(s,c)=>neural(0,0,s,c),'核':s=>shield(0,0,s,SEA),'对':s=>{disk(0,0,47,SEA);tick(0,0,46)},'否':s=>{disk(0,0,47,RED);cross(0,0,42,W)}
};
const vocabSets=[
 ['雨',/暴雨|下雨|天[气灾]|大雨|洪水|梅雨/],['糕',/蛋糕|蜡烛/],['饼',/披萨|比萨|切成八/],['桥',/桥梁|大桥|桥面|架桥|桥头|桥上/],
 ['院',/医院|病房|药房|挂号|患者|医生|医师|病人|门诊|诊室|护士|诊疗|救护/],['巴',/公交|公汽|班车|客车|巴士|书车|流动图书馆|阅读车|班次|公交线路/],['灯',/信号灯|红灯|绿灯|红绿/],
 ['果',/苹果|水果|番茄|西红柿|桃子|一箱梨|果园/],['餐',/厨房|饭菜|餐馆|店里吃|锅碗|做菜|早餐|午餐|食堂|点餐|奶茶店/],['茶',/饮料|咖啡|奶茶|茶馆/],['包',/面包|烘焙|面团|面粉/],
 ['票',/车票|票价|票款|退票|买票|联票|门票|售票|票号|票务/],['温',/气温|温度|测温|冰柜|冷库|冷链|超温|保温/],['货',/包裹|快递|物流|仓库|仓储|一箱|发货|货物|库存|货架|收货|到货|备件/],
 ['车',/车辆|车间之外|司机|运输|货车|汽车|送货|配送|车队|车厢/],['店',/商店|商场|店铺|门店|小店|超市|分店|开店|开业/],['卡',/卡片|刷卡|IC 卡|借阅证|借书证|门禁|会员卡|校园卡|旧卡|银行卡|办证/],
 ['厂',/工厂|厂房|车间|智能制造|生产线|机床/],['站',/车站|站台|地铁|站点/],['水',/水管|水压|水利|水泵|漏水|水位|灌溉|浇水/],['照',/摄像|拍照|相机|照片/],['境',/虚拟现实|虚拟世界|元宇宙|沉浸|头显|眼镜/],['扫',/条码|标签|编码规则|扫码|扫描仪/],
 ['书',/书目|图书|借书|借阅|还书|读者|馆长|馆员|书架|书本|分馆|通借|借一本|出版|印刷|纸书/],['校',/学校|大学|高校|学生|老师|教师|教学楼|教室|校园|校方/],
 ['锁',/解锁|密码|口令|密钥|加密|保密|机密|登录|账号|帐号|隐私|泄露/],['盾',/安全|保护|防护|防范|攻击|破坏|风险转移/],
 ['脑',/模型训练|智能算法|人工智能|聚类|分类器|学习算法|深度学习|识别图像/],['云',/云端|云服务|云计算|上云|计算平台/],['数',/数据库|数据块|存储|硬盘|数据仓库|数据治理|数据管理|元数据|数据源/],['网',/联网|通信|网关|网络设备|链路|无线|信号|路由|网线|传输|网速/],['手',/手机|应用商店|线上|移动端|推送|短信|在线预约/],
 ['服',/服务器|机房|主机|机柜|宕机|交换机|数据中心|资源池/],['机',/终端|电脑|计算机|显示器|桌面|自助机|屏幕|接口|系统上线|鼠标|键盘/],
 ['邮',/邮箱|邮件|发件|下发通知|书面沟通|群发|发出.*通知/],['队',/排队|等候|值班|排班|队伍|轮流|人群|交班/],['杯',/饮水机/],
 ['期',/甘特|进度|关键路径|网络图|浮动|计划评审|计划编制|排程|关键链|工期|顺延/],['历',/日历|日期|里程碑|几号|月初|下周|明年|星期|每周|天内|工作日/],['钟',/时间|钟表|持续|耗时|分钟|小时|延误|晚了|推迟|逾期|超时|时限|秒/],
 ['量',/选择方案|利弊|权衡|取舍|对比方案|成本效益|投入产出|性价比|相差|比较|区分|同时考虑/],
 ['钱',/预算|储备|金额|总价|成本|现金|费用|收益|价值量|报价|估价|资金|花钱|投入|多花|少花|付款|发票|报销|退款|利息|工资|存款|开支|超支|节约|万元|利润|回报/],
 ['算',/计算|乘以|除以|估算|比例|偏差|标准差|样本|概率|公式|期望值|加权|百分之|小数/],['图表',/绩效|统计|分析|影响力|图表|数据|曲线|趋势|增长|比较|下降|增长率|增加率|比率|上升/],['度',/测量|指标|度量|阈值|打分|评价|级别|比对|性能|压力|效率|基准/],
 ['法',/法律|法规|纠纷|仲裁|诉讼|条款|侵权|裁决|立法|司法|裁定|法规/],['签',/签字|确认单|验收单|签收|签名|签订|签约|书面授权|协议|合同|发起人|章程|正式接[受收]|批准|获批/],
 ['查',/调查|查找|抽查|核实|故障|追溯|发现|诊断|查证|排查|原因|分析师|核查|检查|复查|审计|识别|访谈|寻找|查询|检索/],
 ['检',/验收|检查表|验证|清单|测试|评审|审查|核对|合规|质量|标准|规范|流程|规程|要求|条件/],
 ['险',/风险|不确定性|威胁|异常|警告|隐患|事故|漏了|出错|错误|缺陷|难点|阻碍|损失|失效|不合格/],['档',/文件|文档|档案|归档|文献|版本|资料|日志|记录|登记册/],
 ['组',/人员|同事|经理|开发组|成员|团队|员工|专家|组织|干系人|主管|部门|人手|领导|小组|用户|客户|工程师|冲突|合作|名单|权限|文化/],
 ['图',/教材|学习|培训|教育|知识|手册|词典|指南|阅读|经验|课程|图纸|设计图/],['报',/报告|总结|反馈|发布|报表|信息|发出|陈述/],['对',/通过|符合|成功|完成|有效|可行|确认|只需要/],
 ['旗',/目标|承诺|结果|成果|目的|终点|交付|目的地|收尾/],['地',/地点|地图|位置|区域|距离|站点/],['向',/方向|战略|决策|治理|导向|优先级|规划|对齐|方案/],
 ['环',/迭代|循环|持续|周期|阶段|反复|过程组|生命周期/],['链',/关系|依赖|联系|关联|协同|协调|连接|相互/],['拼',/分解|组合|整合|模块|匹配|组成|部分/],
 ['光',/创新|想法|主意|机会|建议|灵感|需求|希望|价值|愿景/],['改',/变更|更改|调整|纠偏|修改|改进|更新|修复|整改|改善|修正|变化/],
 ['工',/实施|执行|技术|设备|工程|工具|建设|方法|安排|运行|操作|维护|机制/],['路',/两种|分支|不同|分清|途径|选择|区分/],
 ['表',/表格|计划|单子|报表|基准|清楚|规则|范围|边界/]
];
function glyph(k,x,y,s=1,c=pl[2],rot=0){
 k=k==='杯'?'茶':k;
 if(!glyphMap[k]&&testing)throw Error('missing glyph '+k);
 local(x,y,()=>(glyphMap[k]||glyphMap['标'])(1,c),s,rot)
}
function semantic(t,backup='标',avoid=''){
 const pair=vocabSets.find(([i,r])=>i!==avoid&&r.test(String(t)));
 return pair?pair[0]:backup
}
function allWords(){
 if(!seen.has(part))seen.set(part,part.q.map(x=>x[2]).join(''));
 return seen.get(part)
}
function easingTrack(size=3,edge=0,dur=.52){
 let r=clamp((ph-edge)/(1-edge))*(size-.02);
 let i=mn(size-1,Math.floor(r)),v=out(clamp((r-i)*span/((size-.02)*dur)));
 return [i,v]
}


/* Classroom choreography. Cues are anchored to words where available, with a duration fallback. */
function cueAt(words,fraction=.4){
 if(!words)return fraction*span;
 const key=part.ref+'|'+part.a+'!'+words;
 if(seen.has(key))return seen.get(key);
 const a=String(words).split('/');
 let when=fraction*span;
 let found=false;
 if(part.tm){
  const full=allWords();
  for(let k of a){
   let m=full.indexOf(k);
   if(m>=0&&part.tm[m]!=null){when=part.tm[m]/1000;found=true;break}
  }
 }
 if(!found) outer:for(const k of a)for(const [s,u,line]of part.q){
   let i=line.indexOf(k);
   if(i>=0){
    when=(s-part.a+(u-s)*i/line.length)/1000;
    break outer
   }
 }
 seen.set(key,when);return when
}
const cue=(w,p=.5,speed=.47,delta=-.065)=>plus(cueAt(w,p)+delta,speed);
function glint(x,y,active=1,rad=10,c=GOLD){
 if(active>0&&active<1.1){
  for(let i=0;i<3;i++){
   let a=(i-1)*.6-.8;let r=(active*31+25);
   spark(x+r*cos(a),y+r*sin(a),sin(PI*active)*rad,c)
  }
 }
}
function depart(x,y,nx,ny,t,func,s=1,arc=45){
 let u=smooth(t);local(mix(x,nx,u),mix(y,ny,u)-arc*sin(u*PI),func,s,.15*sin(u*PI))
}
function road(x,y,w,d=0){
 box(x,y,w,32,5,'#9eb9d1');
 clip(x+2,y+4,w-4,25,4,()=>dash(x-54,y+16,x+w+100,y+16,W,4,[34,19],d%53));
}
function field(x,y,w,day='office',a=0){
 const green=pl[3],bcol=pl[1];
 if(day==='city'||day==='road'||day==='travel'){
  skyline(x,y-46,w,secs*.16,green);
  road(x,y-45,w,day==='road'?secs*52:0)
 }else if(day==='library'||day==='office'){
  box(x+12,y-286,w-24,285,16,bcol);
  if(day==='library'){
   for(let i of [-1,1])local(x+w/2+i*w*.37,y-162,()=>{
    box(-68,-96,136,204,5,green);
    for(let j=0;j<3;j++){let yy=-24+j*58;
      line(-59,yy,59,yy,pl[0],6);
      for(let a=0;a<5;a++){
       let ww=10+(a%3)*3,hh=24+((a*2+j*3)%5)*6;
       box(a*20-51,yy-hh-3,ww,hh,1,[W,pl[0],'#ffffff8f',pl[0],pl[2]+'55'][(a*3+j)%5]);
      }
    }
   },.77)
  }else{
   box(x+40,y-260,w-80,173,13,pl[0]);
   clip(x+40,y-260,w-80,173,13,()=>{
    cloud(x+w*.26+12*hover(.3),y-200,.89);city(x+58,y-87,w-77,130,green);
    line(x+w*.5,y-270,x+w*.5,y-87,bcol,12)
   });
  }
  box(x,y-8,w,11,4,pl[3]);
 }else if(day==='orchard'){
  disk(x+w*.72,y-215,49,GOLD);cloud(x+98+hover(.4)*12,y-222,.8);
  clip(x,y-205,w,205,20,()=>{
   oval(x+w*.22,y,w*.53,143,'#b0e5d6');oval(x+w*.74,y+30,w*.53,138,'#79cfb5');
   for(let j=0;j<7;j++)line(x+80*j,y+5,x+w*.38+21*j,y-51,'#deefaa',5)
  })
 }else{
  disk(x+w/2,y-146,mn(w*.39,174),pl[1]);
  disk(x+w*.74,y-191,mn(122,w*.22),pl[5]);
  line(x+20,y,x+w-20,y,pl[3],5);
 }
}
function serviceDesk(x,y,s=1,kind=0,g=0){
 local(x,y,()=>{
  face(60,-34,.90,kind,-1,g>.55?'point':'hold',true);
  box(-137,-113,281,114,9,OCEAN);box(-145,-124,298,19,6,INK);box(-119,-89,241,68,5,'#1e549e');
  monitor(-52,-161,.52,INK);
  local(-52,-166,()=>{for(let j=0;j<2;j++)box(-24,-9+j*10,54-j*10,5,2,j?SKY:OCEAN)});
  for(let i=0;i<4;i++)box(-43+i*24,-63,13,18,4,LIGHT)
 },s)
}
function chalkLine(x,y,w,h,c=pl[2],off=0){
 let p=(secs*.55+off)%1;
 chain([x,y,x+w*.57,y,x+w*.57,y+h,x+w,y+h],c,3.7);
 arrow(x+w*.65,y+h,x+w,y+h,c,3.8,10);
 let ll=w+abs(h),d=ll*p;
 disk(d<=w*.57?x+d:d<w*.57+abs(h)?x+w*.57:x+d-abs(h),d<=w*.57?y:d<w*.57+abs(h)?y+Math.sign(h)*(d-w*.57):y+h,6,GOLD)
}
function vScene(x,y,sc,view,emphasis=0){
 const id=view||'desk';
 const d=secs,t=emphasis;
 local(x,y,()=>{
  switch(id){
  case 'borrow':case 'library':{
   field(-239,146,478,'library');
   serviceDesk(73,135,.93,0,t);
   let w=plus(0,.87);
   face(-134-57*(1-w)+25*t,148,1.03,3,1,w<.91?'walk':t>.8?'wave':'think');
   let pp=t?clamp(t):(.05+.58*smooth(ramp(d,.81,2.61)));
   if(id==='borrow')depart(-107,50,37,4,pp,()=>cardstrip(0,0,.64,TEAL));
   else{bookstack(70,17,.50,2,true);depart(-109,49,65,-17,pp,()=>bookicon(0,0,.44,ORANGE))}
   break
  }
  case 'shop':case 'bookshop':case 'bread':case 'coffee':case 'cake':case 'food':case 'parcel':case 'store':{
   let pick={coffee:'茶',bread:'包',cake:'糕',shop:'卡',bookshop:'书',food:'餐',parcel:'货',store:'票'}[id];
   box(-190,-157,371,303,18,W);box(-170,-132,336,210,5,pl[1]);
   for(let k=0;k<7;k++){let c=k%2===0?GOLD:ORANGE;
    box(-200+56*k,-164,56,50,9,c);box(-200+56*k,-175,56,26,2,c)}
   let v=plus(0,.54);
   face(88,120,.95,2,-1,'wave',true);
   box(-177,44,356,104,12,pl[2]);box(-185,35,372,19,6,INK);
   for(let i of [0,1,2])box(-115+i*85,72,55,45,6,'#ffffff2a');
   face(-175-60*(1-v),165,1.02,1,1,v<.86?'walk':t>.4?'point':'idle');
   depart(-31,5,-123,57,t,()=>glyph(pick,0,0,.87,OCEAN));
   break
  }
  case 'hospital':case 'dispenser':{
   field(-230,152,460,'city');
   hospital(83,3,1.49,OCEAN);
   let t1=plus(.02,.8);
   face(-124-(1-t1)*50,127,.98,0,1,t1<.81?'walk':emphasis>.35?'hold':'think');
   if(id==='hospital'){
    let p=(secs*.14)%1;
    local(-169+345*smooth(p),101,()=>{courier(0,0,.79,W);box(-24,-15,20,6,2,RED);box(-17,-22,6,20,2,RED)},1)
   }else{glyph('手',6,16,1.08,OCEAN,-.11)}
   break
  }
  case 'orchard':case 'fruit':{
   field(-241,137,482,'orchard');
   if(id==='orchard'){
    plant(-127,127,1.76);fruit(-88,-14,.63);
    face(123,137,.98,4,-1,'hold');
    let v=(d*1.2)%1;
    water(-43,-45+137*v,.49,OCEAN);
    line(24,117,24,-38,INK,8);box(-12,-44,72,55,9,W,INK,4);therm(23,-14,.31,.61+.17*hover(.7));
    wifi(24,-63,.82,OCEAN)
   }else{
    terminal(26,-35,1.46,INK);
    box(-199,85,397,41,21,INK);for(let i=0;i<10;i++)disk(i*38-172,105,9,'#d9e9ff');
    let travel=(secs*56)%108;
    clip(-192,1,382,85,8,()=>{for(let i=-1;i<4;i++)fruit(-128+i*108+travel,54,.64,i%2===0?ORANGE:RED,i===1)});
    let v=(secs*.55)%1;
    magnify(-60+140*v,-40+.5*hover(),.88,SEA)
   }
   break
  }
  case 'bus':case 'car':case 'delivery':case 'lights':{
   field(-250,135,499,'road');let fast=(id==='lights'||id==='car')&&t>.7;
   truck(-28+12*sin(d*.62),91+hover(2.8)*1.3,1.13,id==='bus'?TEAL:OCEAN,1,id==='bus'||id==='car');
   if(id==='bus')busstop(179,22,1.02);
   else if(id==='delivery')scanTag(-95,-31,.72);
   else traffic(179,-1,1.31,fast?0:2);
   if(id!=='bus'){wifi(-13,-129,1.2,pl[2]);spark(-171,-74,12+hover()*3)}
   break
  }
  case 'forest':case 'agency':case 'town':case 'bridge':case 'plant':case 'power':case 'campus':{
   field(-228,149,456,'city');
   if(id==='bridge'){roadbridge(-24,-11,1.42,OCEAN);face(171,133,.82,4,-1,'hold')}
   else{
    if(id==='plant'||id==='power'){
     factory(-26,11,1.43);cog(21,-34,.74,INK);if(id==='power')water(131,27,.71)
    }else tower(-46,80,1.45,OCEAN);
    face(120,130,.99,id==='plant'?4:2,-1,t>.55?'hold':'think',true);
    glyph(id==='town'?'卡':id==='agency'?'签':id==='campus'?'书':'网',-185,71,.65,TEAL);
   }break
  }
  case 'packet':case 'hub':case 'cloud':case 'mirror':case 'database':case 'network':{
   let pair=id==='packet'?['机','机']:id==='hub'?['网','服']:id==='database'?['服','数']:id==='cloud'?['机','云']:id==='mirror'?['手','境']:['服','机'];
   for(let j=0;j<2;j++){
    let x=-145+290*j;
    disk(x,-23,82,pl[1]);glyph(pair[j],x,-23,1.05,j?SEA:OCEAN)
   }
   for(let j of [0,1]){
    let v=(.45*d+j*.5)%1,p=j===0?v:1-v,offset=j?43:-43;
    let path=[-135,offset+(j?32:-82),-40,offset+(j?115:-160),28,offset+(j?115:-160),134,offset+(j?32:-82)];
    bez(...path,pl[3],5);let [x,y]=bezpoint(...path,p);
    if(id==='packet')mail(x,y,.43,j?TEAL:OCEAN);else{disk(x,y,11,j?TEAL:OCEAN);disk(x,y,4,W)}
   }
   if(id==='cloud')cloud(142,-27,1.01,pl[2]);
   if(id==='network')satellite(-2,-22,.79,INK);else if(id==='mirror')vr(-1,-25,.98);else glyph(id==='hub'?'扫':'链',0,-25,.72,pl[2]);
   break
  }
  case 'vr':{
   box(-214,-117,428,252,23,pl[1]);box(-189,-96,375,185,10,W);
   for(let i=0;i<5;i++){let x=-155+78*i;line(x,-63,x,80,LIGHT,2);line(x,80,(x*1.28),122,LIGHT,2)}
   let adv=plus(.63,.62);
   box(-44+37*t,12,84,15,4,INK);for(let i of [0,1])box(-39+i*64+37*t,27,9,50,1,OCEAN);
   for(let i of [-1,1]){face(132*i,138,.93,i===-1?3:0,-i,adv>.55?'point':'hold');vr(i*132,-13,.63,INK)}
   spark(38*t,1,18+5*hover(.7));break
  }
  case 'team':case 'meeting':case 'speaker':case 'sign':case 'debate':{
   field(-220,139,441,'office');
   for(let i=0;i<3;i++){
    let x=(i-1)*136;face(x,133+(i%2?0:13),i%2?1.15:1.01,[1,0,3][i],1-i,t>.44&&i===1?'wave':i===2?'think':'hold',i===slot%3)
   }
   box(-187,71,374,20,7,INK);box(-161,89,324,67,4,OCEAN);
   if(id==='sign'){sheet(0,43,.78,pl[2],emphasis>.52);pencil(40+6*hover(),11,.73,.73)}
   else {monitor(-28,41,.47);coffee(61,45,.44)}
   if(id==='debate'){
     question(131,-110,.55);question(-149,-111,.55,GOLD,'!')
   }
   break
  }
  case 'desk':case 'plan':case 'audit':case 'security':case 'print':case 'data':case 'inspect':{
   field(-225,136,450,'office');
   face(86,124,1.19,id==='inspect'?4:id==='plan'?1:id==='print'?3:0,-1,emphasis>.56?'hold':'think');
   box(-179,81,347,70,7,pl[2]);box(-190,74,369,17,6,INK);
   if(id==='audit'||id==='plan'||id==='inspect'){
    sheet(-88,-16,1.3,OCEAN,emphasis>.69);
    if(id==='plan')pencil(-33+21*hover(.63),-22+8*hover(),1.11,.65);
    else magnify(-88+34*hover(.69),-18+24*sin(d*1.67),.81,SEA)
   }else if(id==='print'){
    box(-152,-11,123,76,11,INK);box(-135,-36,87,51,6,SKY);box(-141,8,101,9,2,W);sheet(-88,39+16*hover(.48),.66,OCEAN)
   }else{
    monitor(-81,-7,.98);glyph(id==='security'?'锁':id==='data'?'数':'卡',-81,-16,.59,pl[2])
   }
   break
  }
  case 'bank':case 'balance':case 'budget':{
   disk(-28,-3,153,pl[1]);face(-147,144,1.06,2,1,emphasis>.5?'point':'hold');line(-218,145,210,145,pl[3],6);
   if(id==='bank')tower(45,9,1.28,OCEAN);
   else if(id==='balance')balanceIcon(54,-30,1.68,pl[2]);
   else abacus(6,-22,1.28);
   coins(118,90,1.19,3+round(4*t));break
  }
  case 'timetable':case 'clock':case 'choice':case 'warning':{
   disk(55,-6,142,pl[1]);face(-137,140,1.15,4,1,t>.46?'point':'think');
   if(id==='timetable')gantt(72,-7,1.88);
   if(id==='clock')clock(71,-4,107,secs*.143,W,pl[2]);
   if(id==='choice')signboard(71,-13,1.9);
   if(id==='warning')warningIcon(70,-14,1.87);
   line(-211,139,211,139,pl[3],5);break
  }
  default:{
   disk(62,4,143,pl[1]);disk(89,17,92,pl[5]);face(-130,136,1.19,D%6,1,t>.31?'point':'think',true);
   glyph(glyphMap[id]?id:semantic(id,'光'),79,4+7*hover(.86),1.75);
   line(-221,139,211,139,pl[3],5)
  }
  }
 },sc)
}
const places={
 '书':'library','票':'store','果':'fruit','茶':'coffee','包':'bread','餐':'food','糕':'cake','校':'campus','院':'hospital','巴':'bus',
 '桥':'bridge','店':'shop','温':'delivery','网':'network','卡':'borrow','灯':'lights','厂':'plant','机':'desk','货':'parcel','手':'dispenser',
 '车':'delivery','数':'database','服':'network','云':'cloud','境':'vr','照':'照','邮':'packet','签':'sign','档':'audit','检':'inspect',
 '查':'audit','钟':'clock','表':'plan','量':'balance','险':'warning','组':'team','人':'meeting','期':'timetable','钱':'budget','锁':'security','信':'packet','盾':'security'
};
function chooseView(txt,backup='光'){
 if(/农民|田间|村里|农业|农场|浇水|菜地|果园/.test(txt))return 'orchard'
 let k=semantic(txt,backup);return places[k]||k
}
function captionBox(t,x,y,w=540,h=86,bg=W,c=INK,s=32){
 box(x-w*.5,y-h*.5,w,h,17,bg);para(t,x,y,w-38,s,2,c)
}


const recipes={};
function setFilms(str){
 for(let line of str.trim().split('\n')){
  let [c,view,icons,...strings]=line.trim().split(/\s+/g);
  if(!c||!view||!icons)continue;
  let a=view.split('/');
  recipes[c]={view:a[0],lens:a[1]||a[0],icons:[...icons],msgs:strings.map(s=>s.split('~')[0]),at:strings.map(s=>s.split('~')[1]||'')}
 }
}
/* Point to an exact word, otherwise choose a nearby sentence opening by content. */
function lensTiming(bits,r){
 const key='lens_time_'+part.a;
 if(seen.has(key))return seen.get(key);
 let whole=allWords(),start=part.a,ms=part.b-start,N=bits.length;
 let source=part.q.map(([a,b,line])=>[(a-start)/1000,line]);
 let here=0,outp=[];
 for(let i=0;i<N;i++){
  let target=i*span/N,candidates=[];
  let prev=(outp.at(-1)??-.9),lo=prev+.42,hi=span-(N-i)*mn(.8,span/N*.45),mark=r.at?.[i]||'';
  let sure=mark&&whole.includes(mark)?cueAt(mark):null;
  if(i===0){outp.push(0);continue}
  if(sure!=null&&sure>lo&&sure<=hi){outp.push(sure);continue}
  let msg=bits[i],g=target;
  for(let [t,row]of source){
   if(t<lo||t>hi||t<target-span/N*.64||t>target+span/N*.68)continue;
   let eq=0;
   for(let j=0;j<msg.length;j++){
    if(row.includes(msg[j]))eq+=.047;
    if(j>0&&row.includes(msg.slice(j-1,j+1)))eq+=.17
   }
   candidates.push([t,abs(t-target)/span*N-mn(.85,eq)])
  }
  candidates.sort((a,b)=>a[1]-b[1]);
  if(candidates.length)g=candidates[0][0];
  outp.push(clamp(g,lo,hi))
 }
 seen.set(key,outp);return outp
}
function recipe(){
 if(recipes[unit.c])return recipes[unit.c];
 let k='*'+unit.c;
 if(!seen.has(k)){
   let s=unit.nodes.map(n=>n.join('')).join(' '),u=unit.t+' '+s;
   seen.set(k,{view:chooseView(u,'光'),lens:chooseView(allWords()+' '+u,'光'),icons:unit.nodes.map((p,i)=>semantic(p.join(''),['档','工','旗'][i])),msgs:[]})
 }
 return seen.get(k)
}
function filmHint(){return seen.get('film!' + part.c)||recipe().msgs||[]}
function borrowBooks(){
 if(!['story','lens'].includes(part.k))return false;
 const story=part.k==='story';
 const t=secs,extra=story?cue('又拿',.13):1;
 const first=story?cue('先查数量',.31):cue('数一数',.26);
 const second=story?cue('借阅记录',.44):cue('换台',.63);
 const final=story?cue('三句',.56):cue('网络',.75);
 const count=story?mn(Math.floor(t*3.2)+1,5):5;
 const dh=-15+3.7*hover(.75);
 label('市图书馆   /   自助借书机',299,148,pl[2],W,25,554,12);
 field(54,514,537,'library');
 face(154,513,1.12,1,1,extra>.3?'point':'think');
 bookstack(313,475,1.03,count,true);
 depart(190,393,315,295+dh,extra,()=>local(0,0,()=>{bookicon(0,0,.78,ORANGE,PI/2);disk(52,-8,24,GOLD);ftext('+1',52,-10,21,INK)},.82));
 box(383,271,175,162,17,INK);box(397,284,146,118,6,W);
 ftext('在借数量',470,314,24,MUTE);ftext(count+' / 5',470,359,37,count<5?pl[2]:RED);
 disk(468,416,5,TEAL);box(414,434,113,50,5,STEEL);box(389,479,162,22,5,INK);
 if(first>.2)label('已达上限',470,246,RED,W,24,203,10);
 let y=story&&final<.52?226:187;
 if(story&&final<.52){
  bubble(first<.35?'再借一本，可以吗？':'先查记录，再比较',902,178,W,INK,34,518);
  local(912,345,()=>{
   box(-258,-94,538,201,24,W);
   for(let i=0;i<6;i++){let v=i<5?plus(.1*i+.06,.32):extra;
    local(-168+73*i,-23,()=>{bookicon(0,0,.63,i===5?ORANGE:OCEAN);
     if(i===5&&first>.45){disk(8,12,25,RED);cross(8,12,20,W)}},.85+.15*v,0,v)
   }
   ftext(first<.45?'上限是 5 本':'5 + 1 > 5',15,61,39,INK)
  },.98,0,enter)
  if(second)label('还需要馆员和设备',916,515,pl[2],W,27,538,12)
 }else{
  let keys=story?['业务按什么规矩办？','数据要怎样处理？','靠谁、靠什么实现？']:['每人最多借 5 本','查记录，与 5 比较','馆员、终端和网络'];
  let state=story?(cue('怎样处理',.72)>.21?cue('哪些设备',.87)>.3?2:1:0):(second>.54?2:first>.48?1:0);
  for(let i=0;i<3;i++){
   let on=i===state,y0=204+i*132;
   local(923,y0,()=>{
    box(-269,-55,539,110,21,on?pl[2]:W);
    disk(-207,0,39,on?W:pl[1]);glyph(['册','算','组'][i],-207,0,.49,pl[2]);
    ftext(unit.nodes[i][0],-144,-21,30,on?GOLD:pl[2],true,'left',358);
    ftext(keys[i],-144,22,30,on?W:INK,true,'left',373)
   },on?1.025:1,0,story?final:enter)
  }
 }
 return true
}
function marksScene(){
 if(!['story','lens'].includes(part.k))return false;
 let story=part.k==='story',d=secs;
 let t1=story?cue('改了',.19):cue('分数被',.20);
 let t2=story?cue('查不到',.38):cue('查分',.36);
 let i=t2>.2?2:t1>.2?1:0;
 let t3=story?cue('信息安全',.53):cue('同时',.58);
 let head=['被别人看见','被偷偷改动','本人查不到'];
 let cols=[OCEAN,'#ce542e',SEA];
 let examine=story?['看见','改了','查不到']:['保密性','完整性','可用性'];
 const boxX=304;
 ftext('期末成绩查询',boxX,146,36,INK);
 box(77,196,465,286,23,INK);box(92,212,435,236,12,W);
 box(124,241,140,38,8,pl[1]);ftext('学生  026',194,259,23,INK);
 if(i!==2){
   ftext('成绩',182,347,31,STEEL);
   ftext(i?'92':'82',354,333,88,cols[i]);
   if(i){pencil(457+14*hover(1.1),313,1.11,.57);line(290,393,424,393,RED,6)}
   else{
    local(460,354,()=>{oval(0,0,39,25,W,INK,4);disk(hover() *12,0,15,INK);disk(hover()*12-5,-4,5,W)},.92)
   }
 }else{
   warningIcon(294,319,.95);ftext('查询服务暂时不可用',311,403,30,RED,true,'center',404)
 }
 box(239,482,127,35,5,STEEL);box(169,513,260,15,6,INK);disk(312,464,5,i===2?RED:TEAL);
 for(let j=0;j<3;j++){
  let y=202+131*j;
  let begin=j==0?1:j===1?t1:t2;
  local(908,y,()=>{
   let ready=cue(examine[j],(j+.62)/3,.31);
   let active=j===i||t3>.63;
   box(-281,-55,562,110,20,active?W:pl[1]);
   box(-281,-46,9,92,4,active?cols[j]:pl[3]);
   glyph(['锁','笔','网'][j],-222,0,.62,cols[j]);
   ftext(head[j],-158,-1,29,INK,true,'left',215);
   if(ready>.02){
    local(153,0,()=>label(unit.nodes[j][0],0,0,cols[j],W,28,189,11),.75+.25*ready,0,ready)
   }else ftext('?',157,1,38,STEEL)
  },1,0,.28+.72*begin)
 }
 return true
}
function cakeStory(){
 if(part.k!=='lens')return false;
 let z1=cue('买材料',.46),z2=cue('动作',.89),act=z1>.39;
 if(unit.c==='9.6.2'){
  let a=cue('八块',.11),b=cue('拼',.22),rule=cue('层',.47);
  ftext('100% 原则',627,144,45,INK);
  disk(299,352,179,pl[1]);
  pizza(303,347,2.5,.19+2.38*(a-b));
  local(866,337,()=>{
   box(-298,-138,605,295,24,W);
   ftext('子项合计 = 父项的全部工作',0,-83,35,INK,true,'center',539);
   let total=mx(1,round(8*ramp(durNow(),.08,.4)));
   for(let j=0;j<8;j++)box(-228+58*j,-18,51,60,6,j<total?j===7?GOLD:OCEAN:SKY);
   ftext(total+' / 8',0,90,36,pl[2])
  });
  if(rule>.16)label('完整覆盖  ·  不重不漏  ·  含项目管理工作',733,526,INK,W,26,985,13);
  return true
 }
 ftext('生日蛋糕，怎么分清两种范围？',640,144,39,INK);
 cake(321,339,2.19);label('产品范围',319,508,act?W:pl[2],act?INK:W,26,260,12);
 let a=cue('口味',.21),b=cue('写',.34);
 alpha(a,()=>{bubble('几层？',152,237,W,INK,25,199);bubble('什么口味？',482,256,W,INK,25,225)});
 alpha(b,()=>label('生日快乐',322,348,INK,W,21,245,9));
 box(601,202,599,241,24,W);let names=['买材料','烤制','冷藏','送到家'];
 for(let i=0;i<4;i++){
  let a=cue(names[i],.43+.06*i,.35);
  let x=693+136*i;
  glyph(['货','餐','温','车'][i],x,298,.74,pl[2]);
  label(names[i],x,385,a>.2?pl[2]:pl[1],a>.2?W:STEEL,23,127,9);
  if(i<3)arrow(x+43,293,x+87,293,TEAL,4,8,a)
 }
 label('项目范围',899,508,act?pl[2]:W,act?W:INK,26,260,12);
 return true
}
function durNow(){return ph}
function evmToy(){
 if(!['story','lens'].includes(part.k))return false;
 const basic=part.k==='story';
 const nums=basic?[100,80,200]:[10,8,9],order=basic?['实际成本 AC','挣值 EV','完工预算 BAC']:['计划价值 PV','挣值 EV','实际成本 AC'];
 const palette=[basic?ORANGE:OCEAN,TEAL,basic?OCEAN:ORANGE];
 const title=basic?'每花 1 块钱，拿回多少工作？':'两个偏差，都从挣值出发';
 ftext(title,640,136,40,INK);
 let h=basic?[cue('一百万',.04),cue('八十万',.15),cue('两百万',.47)]:[cue('十万',.09),cue('八万',.18),cue('九万',.33)];
 let right=basic?cue('八毛',.29):cue('成本偏差',.51),next=basic?cue('两百五十',.55):cue('进度偏差',.74);
 let max=basic?200:10;
 for(let i=0;i<3;i++){
  const y=234+i*113;
  ftext(order[i],89,y-28,26,INK,true,'left',331);
  box(89,y,480,31,9,pl[1]);box(89,y,480*nums[i]/max*h[i],31,9,palette[i]);
  ftext(h[i]>.15?nums[i]+' 万元':'?',565,y-28,29,palette[i],true,'right',180)
 }
 let first=basic?'CPI  =  EV ÷ AC':'CV  =  EV − AC',second=basic?'EAC  =  BAC ÷ CPI':'SV  =  EV − PV';
 for(let j=0;j<2;j++){
  let y=259+170*j,info=j===0?right:next;
  box(636,y-69,560,142,18,j===0?W:INK);
  ftext(j?second:first,916,y-30,28,j?LIGHT:pl[2]);
  let eq=basic?['80 ÷ 100  =  0.8','200 ÷ 0.8  =  250 万元']:['8 − 9  =  −1 万元','8 − 10  =  −2 万元'];
  ftext(info>.15?eq[j]:'？',916,y+23,36,j?GOLD:INK,true,'center',501)
 }
 ftext(basic?'假设后续工作保持当前成本效率':'负值分别表示超支、进度落后',910,535,24,STEEL)
 return true
}
function connectClass(){
 if(part.k!=='lens')return false;
 let n=unit.c==='14.3.2'?5:0;
 if(!n)return false;
 let show=cue('再来',.69,.78),N=n+(show>.25?1:0),amt=cue('十条',.32,.39);
 let center=[337,327],p=Array.from({length:6},(_,i)=>{let theta=(i<=4?mix(i/5,i/6,show):5/6)*TAU-PI/2;return [center[0]+162*cos(theta),center[1]+158*sin(theta)]});
 for(let i=0;i<N;i++){
  for(let j=0;j<i;j++){
   let a=i===5?show:plus(.08*(i*(i-1)/2+j),.46);
   line(...p[j],mix(p[j][0],p[i][0],a),mix(p[j][1],p[i][1],a),i===5?ORANGE:OCEAN,4)
  }
 }
 for(let i=0;i<N;i++){let a=i===5?show:1;local(...p[i],()=>{disk(0,0,37,i===5?ORANGE:W,INK,3);face(0,26,.267,i,0,'idle')},a)}
 ftext('两两都能直接沟通',897,174,36,INK);
 box(621,225,548,204,22,W);
 ftext('n × ( n − 1 ) ÷ 2',897,281,41,pl[2]);
 ftext(N+' × '+(N-1)+' ÷ 2 = '+N*(N-1)/2,897,369,44,INK);
 label(N===5?'每对关系只算一次':'多 1 人，新增 5 条渠道',892,500,N===5?INK:GOLD,N===5?W:INK,29,564,14);
 return true
}
function uniqueScene(){
 if(unit.c==='1.1.2')return borrowBooks()
 if(unit.c==='2.1.4')return marksScene()
 if(['9.1.1','9.6.2'].includes(unit.c))return cakeStory()
 if(unit.c==='11.6.2')return evmToy()
 if(unit.c==='14.3.2')return connectClass();
 return false
}

function resultHeader(title,tag,color=pl[2]){
 const tx=protect(title);
 let wm=tag?mn(313,textSize(tag)*23+32):0;
 if(tag){label(tag,57,137,color,W,23,314,10,17,true)}
 ftext(tx,wm+(tag?87:57),137,37,INK,true,'left',wm?1116-wm:1149);
}
function storyFlow(){
 let r=recipe(),op=unit.nodes,n=op.length;
 let view=r.view;let infos=r.icons;
 const text=protect(part.h);
 let mark=ph<.18?0:ph<.47?1:2;
 let s=storySplit(),index=s[0],amount=clamp(s[1]),prev=index===0?0:index-1;
 const headlines=index<2?text:unit.key||text;
 if(ph<.65)resultHeader(text);
 else resultHeader(headlines,'考点',pl[2]);
 let w=.991+.022*sin(secs*.77);
 local(285,362,()=>{
   vScene(0,6,w,view,smooth(clamp(.085+.91*ph)));
   if(index>0) {
    let k=infos[index]||semantic(op[index].join(''),'对');
    local(238,-119+4*hover(.83),()=>{disk(0,0,54,W,pl[3],4);glyph(k,0,0,.65,pl[2]);glint(24,-16,amount*.93,10)},.8+.2*amount,-.12,amount)
   }
 },1-.04*(1-enter));
 for(let i=0;i<3;i++){
  let x=678,y=230+i*121,activate=clamp(i<index?1:i===index?amount:0),on=i===index||ph>.866;
  if(i<2){
   let h=pl[3];dash(x,y+42,x,y+83,h,5,[6,10],-secs*24);
   if(i<index)line(x,y+40,x,y+85,pl[2],5)
  }
  const glyphName=infos[i]||semantic(op[i].join(''),'标');
  local(x,y,()=>{
   let bg=on?W:activate>.45?'#ffffffb5':pl[1];
   box(63,-51,474,102,17,bg);
   disk(0,0,43,on?pl[2]:activate>.45?pl[3]:pl[1]);
   if(on){disk(0,0,36,W);glyph(glyphName,0,0,.5,pl[2]);}
   else if(activate>.6){tick(0,0,29,pl[2])}
   else ftext(i+1,0,-1,31,MUTE);
   if(on)box(66,-34,7,68,4,pl[2]);
   let pair=op[i];
   ftext(pair[0],95,-19,28,on?pl[2]:STEEL,true,'left',414);
   let w=418;
   if(activate>0){alpha(mn(1,activate*2),()=>ftext(pair[1],95,21+9*(1-activate),31,INK,true,'left',w))}
   else{box(95,14,120,8,4,'#7391b629');box(224,14,31,8,4,'#7391b629')}
  },1,0,.67+.33*activate)
 }
}
function storySplit(){
 let key='split'+part.a;
 let a=seen.get(key);
 if(!a){
  let cells=part.q,labels=unit.nodes;
  let limits=[0,.31,.62,1];
  let words=allWords();
  for(let j=1;j<=2;j++){
   let target=limits[j],cand=0,match=1.6;
   for(let i=1;i<cells.length;i++){
    let p=(cells[i][0]-part.a)/1000/span;
    if(p<limits[j-1]+.15||p>target+.15)continue;
    let sentence=cells[i][2],sim=abs(p-target);
    for(let phrase of labels[j]){
     for(let p=1;p<phrase.length;p++){
      if(sentence.includes(phrase.slice(p-1,p+1)))sim-=.018
     }
    }
    if(sim<match){cand=p;match=sim}
   }
   if(cand&&abs(cand-target)<.163)limits[j]=cand
  }
  if(limits[1]>limits[2]-.16)limits[2]=limits[1]+.21;
  a=limits;seen.set(key,a)
 }
 let i=ph<a[1]?0:ph<a[2]?1:2;return [i,out(clamp((ph-a[i])*span/.46)),clamp((ph-a[i])/(a[i+1]-a[i]))]
}
function progression(key,idx,x,y,s=1,tag=true){
 let p=clamp(ph*1.5),on=idx===0||(p>(idx-.03)/3);
 let v=out(clamp((ph*3-idx)*3)),colr=on?pl[2]:pl[3];
 local(x,y,()=>{disk(0,0,46,on?pl[1]:W);glyph(key,0,0,.58,colr)},s)
}
function mathPanel(){
 const [j,am,t]=storySplit(), r=recipe();
 resultHeader(part.h);
 let active=unit.nodes[j],ys=[234,355,476];
 let pct=ph,cap=unit.key;
 const ico=r.icons[j]||'算';
 vScene(300,358,1.015,r.view,.35+ph*.55);
 for(let i=0;i<3;i++){
  const u=unit.nodes[i],selected=i===j,w=538;
  let color=selected?pl[2]:INK,show=ph>.86||i<=j;
  local(925,ys[i],()=>{
    box(-298,-52,596,104,17,i===j&&i===2?INK:W);
    disk(-245,0,32,selected?GOLD:pl[1]);ftext(i+1,-245,-1,27,INK);
    ftext(u[0],-190,-22,25,i===j&&i===2?GOLD:pl[2],true,'left',451);
    if(!show){ftext('？',-177,18,31,MUTE)}
    else {
     let q=selected?am:1;
     ftext(u[1],-190,17+8*(1-q),33,i===j&&i===2?W:INK,true,'left',460);
     box(-190,40,407*(i<j?1:out(t)),4,3,i===j&&i===2?TEAL:pl[3])
    }
  },selected?.97+am*.03:1,0,show?1:.54)
 }
 if(ph>.74)label(cap,296,537,INK,W,23,538,12)
}
function chainPanel(){
 const a=recipe(),[j,am,k]=storySplit(),steps=unit.nodes;
 resultHeader(part.h);
 const dotcolor=[OCEAN,TEAL,ORANGE];
 const j2=(slot+1)%6;
 const wide=ph>.9;
 for(let i=0;i<3;i++){
  let x=239+399*i,q=i===j,y=351;
  if(i<2){
   let from=x+159,to=x+240;
   if(i<j){
    arrow(from,y,to,y,pl[2],5,14);
    let p=(secs*.66+i*.38)%1;
    disk(mix(from,to,p),y,7,GOLD)
   }else dash(from,y,to,y,pl[3],4,[7,9],-secs*19)
  }
  let p=i<j?1:q?am:0,da=q?.965+.035*am:1;
  local(x,y,()=>{
   box(-161,-145,322,298,23,q||wide?W:pl[1]);
   disk(0,-54,67,q?pl[1]:pl[0]);
   glyph(a.icons[i]||semantic(steps[i].join(''),'工'),0,-54+(q?5*hover():0),.82,q?dotcolor[i]:pl[2]);
   chipNum(i+1,-133,-116,19,q?pl[2]:pl[3],q?W:INK);
   ftext(steps[i][0],0,40,31,q?pl[2]:STEEL,true,'center',295);
   if(q||i<j||wide)para(steps[i][1],0,103,284,26,2,INK);
   else ftext('· · ·',0,92,37,MUTE);
   if(q)box(-117,140,234*out(k),6,3,dotcolor[i])
  },da,0,.67+.33*p)
 }
 if(ph>.7)label(protect(unit.key),640,538,INK,W,25,1028,11)
 else{let x=193+401*ph*3;box(199,536,878,5,2,pl[3]);disk(199+878*ph,538,10,pl[2])}
}
function hubPanel(){
 let a=recipe(),p=storySplit(),[i,on,q]=p;
 resultHeader(part.h);
 let points=[[247,272],[1033,272],[640,489]];
 let cardtype=protect(unit.h.split(' · ')[0]),t=secs,focus=cue('',.62);
 let c=pl[2];
 for(let j=0;j<3;j++){
  let [xx,yy]=points[j],s=(t*.47+j/3)%1;
  let x=640,y=299;
  let rel=j===2;
  line(x,y,xx,yy,j<=i?pl[2]:pl[3],5);disk(mix(x,xx,s),mix(y,yy,s),8,ORANGE)
 }
 disk(640,293,112,pl[1]);disk(640,293,94,W);
 glyph(a.icons[i]||'链',640,269+3*hover(),.89,pl[2]);
 label(cardtype,640,356,INK,W,23,275,9);
 for(let j=0;j<3;j++){
  let [u,v]=points[j],idx=j,pair=unit.nodes[j];
  local(u,v,()=>{
   box(-181,-65,362,132,21,j===i?pl[2]:W);
   ftext(pair[0],0,-27,27,j===i?GOLD:pl[2],true,'center',326);
   para(pair[1],0,22,320,27,2,j===i?W:INK)
  },i===j?.97+.03*on:1,0,j>i?.66:1)
 }
}
function story(){
 const r=recipe();
 if(unit.d==='math')return mathPanel();
 if(unit.d==='network'&&D%3===1)return hubPanel();
 if((D%5===2||D%7===4)&&unit.n>=3)return chainPanel();
 return storyFlow()
}
function lens(){
 let r=recipe(),bits=r.msgs;
 if(!bits.length&&part.k==='lens')bits=unit.nodes.map(p=>p[0]+' · '+p[1]);
 let n=bits.length;
 let times=lensTiming(bits,r);
 let at=mx(0,times.filter(t=>t<=secs+.081).length-1),cur=slot;
 let lin=mn(1,(slip*.76+.47)),w=.973+.018*hover(.51);
 let view=r.lens||r.view||chooseView(allWords());
 if(r.lens===r.view&&r.lens!=='orchard'&&r.lens!=='fruit'&&r.lens!=='vr'&&!bits.length)view=chooseView(txt);
 const small=protect(unit.h).split('/')[0];
 let banner=protect(unit.key||topic);
 resultHeader(banner,'再举个例子');
 const p=at/mx(n-1,1),prev=mx(0,at-1),u=plus(.05,.56);
 const isAB=unit.d==='compare'||unit.d==='fork';
 let colby=semantic(txt,'光');
 if(!r.msgs.length)view=chooseView(allWords(),r.icons[0]);
 local(285,366,()=>{
   vScene(0,0,w,view,.07+.85*smooth(ph));
   let ico=semantic(bits[at]+txt,r.icons[at%3]||'光');
   local(247,-121+hover(.92)*4,()=>{
    disk(0,0,53,W);glyph(ico,0,0,.61,pl[2]);glint(21,-32,slip*1.51)
   },.91+.09*out(clamp(slip*3.5)),-.088,u)
 },1,0,1);
 let final=at===n-1,dy=mn(116,351/n),s=175+((380-dy*n)/2);
 let pen=octave();
 for(let i=0;i<n;i++){
  let ly=s+(i+.5)*dy,active=i===at,revealed=i<at;
  let a=active?out(clamp((secs+.091-times[i])*2.92)):1;
  if(i<n-1)dash(677,ly+16,677,ly+dy-16,i<at?pl[2]:pl[3],4,[6,8],-secs*22);
  local(677,ly,()=>{
   let rank=active&&final;
   if(revealed){disk(0,0,22,pl[2]);tick(0,0,21)}
   else chipNum(i+1,0,0,active?25:21,active?GOLD:pl[1],INK);
   if(active){box(54,-dy*.445,500,dy*.89,14,rank?NIGHT:W);box(56,-dy*.28,6,dy*.56,3,rank?GOLD:pl[2])}
   if(!active&&!revealed){
    ftext(bits[i],82,0,27,'#536f80',false,'left',451)
   }else ftext(bits[i],82+10*(1-a),0,active?32:28,rank?W:active?pl[2]:INK,true,'left',451)
  },1,0,active||revealed?1:.57)
 }
}
function slideFraction(i,n){return clamp(slip*1.5)}
function octave(){return .55+.45*hover(1)}
function figurePanel(){
 const [nodes,ask,why,mode,key]=part.m;
 const st=out(ramp(secs,0,.33));
 let q=mn(1,.15+.85*out(ramp(secs,.01,mn(7,span*.93))));
 if(span>3)q=mn(1,.13+1.21*ph);
 const c={i:INK,b:pl[2],e:'#9ab7d9',f:'#d5eaff',m:OCEAN,c:'#f1f8ff',h:SEA,d:'#4c6882',r:W,x:W};
 const shapes=atlasArt.scene(key,mode,nodes,q);
 let titles=part.h.split(' · ');
 resultHeader(titles.slice(1).join(' · ')||part.h,titles.length>1?titles[0]:'读图');
 box(48,185,1184,368,22,W);
 local(64,189,()=>{
  for(const [op,x,y,u,v,a,b,d,e]of shapes){
   if(op==='t'){ftext(u,x,y,v,c[a],d>=600,b==='start'?'left':b==='end'?'right':'center',e||510)}
   if(op==='c')disk(x,y,u,c[v]||null,c[a],b);
   if(op==='r')box(x,y,u,v,d,c[a]||null,c[b],e);
   if(op==='l'){
    let pts=x.flat();if(a)pts.push(...x[0]);if(v){z.setLineDash([v,v]);z.lineDashOffset=-secs*12}
    chain(pts,c[y],u);
    if(v){z.setLineDash([]);z.lineDashOffset=0}
   }
  }
 },1,0,.65+.35*st);
}


function classCheck(){
 let [ask,answers,correct]=part.m;
 const labelW=961;
 const reveal=out(ramp(ph,.36,.48)),see=ph>.364;
 const h1=protect(ask);
 let scene=chooseView(ask,recipe().icons[1]||'查');
 let focus=see?'纠正易错点':'随堂辨析';
 let lead=label(focus,58,136,pl[2],W,23,231,11,17,true);
 ftext(see?protect(part.h):'带着问题听',90+lead,136,34,INK,true,'left',1086-lead);
 let progress=plus(.02,.37);
 if(answers.length<2)throw Error('missing options '+part.ref);
 let boxW=mn(598,1170*(ask.length/(ask.length+Math.max(42,answers.join('').length))));
 let width=clamp(boxW,493,590),h=mn(209,ceil(ask.length/16)*40+34),x=53+width/2;
 let big=ask.length>78,fs=big?27:31;
 let th=para(h1,x,175+h/2,width-23,fs,5,INK,true,'center',1.31);
 let hh=mn(213,553-183-mx(th,h)),cy=540-hh/2;
 vScene(x,cy,hh/365,scene,.27+ph*.69);
 let w=1156-width,cx=1231-w,dy=mn(126,363/answers.length);
 for(let i=0;i<answers.length;i++){
  const yes=i===correct&&see,rank=65+i;
  let y=360+(i-(answers.length-1)/2)*dy;
  local(cx+19*(1-progress),y,()=>{
   box(0,-dy*.439,w,dy*.878,16,yes?NIGHT:W);
   if(yes){
    disk(49,0,24,GOLD);tick(49,0,23,INK);
    box(w-15,-dy*.259,6,dy*.518,3,TEAL)
   }else chipNum(String.fromCharCode(rank),49,0,23,pl[1],pl[2]);
   para(answers[i],92,0,w-125,28,answers[i].length>26?3:2,yes?W:INK,true,'left',1.24);
  },1,0,(yes||!see?1:.72));
 }
}
function verdict(){
 const [case0,claim,good,proof,chapter]=part.m;
 let a=out(ramp(ph,.3,.43)),b=out(ramp(ph,.6,.77));
 const done=a>.2;
 resultHeader(part.h,'判断');
 let x=365;
 vScene(270,330,.81,chooseView(case0,'量'),.22+.71*ph);
 const y=512,colr=good?SEA:'#bd422e';
 if(done){
  local(270,y,()=>{
   label(good?'判断成立':'判断有误',0,0,colr,W,27,254,13,24)
  },.84+.16*a,0,a)
 }else{label('能成立吗？',270,y,pl[1],INK,26,259,13)}
 box(525,178,699,369,20,W);
 ftext('题设',561,213,25,pl[2],true,'left',136);para(case0,561,283,625,29,4,INK,true,'left',1.27);
 let liney=347;
 line(557,liney,1187,liney,pl[1],3);
 if(b<.25){
  ftext('待判断的说法',561,382,23,STEEL,true,'left',341);
  para(claim,561,461,624,30,3,done?colr:INK,true,'left',1.28)
  if(done){local(1150,385,()=>{disk(0,0,22,colr);if(good)tick(0,0,23);else cross(0,0,21,W)},a)}
 }else{
  ftext('判断依据',561,386,23,SEA,true,'left',319);
  para(proof,561,452+12*(1-b),620,32,3,INK,true,'left')
 }
}
function deskQuestion(){
 let [ask,how,why,p]=part.m;
 let lead=unit.type==='exercise'?'加练':'课后思考';
 if(p)lead+='  p.'+p;
 resultHeader(seeShort(part.h,33,'换个角度想一想'),lead);
 let view=chooseView(ask,recipe().icons[0]||'查'),t=ph;
 let key='d'+part.ref;
 vScene(308,349,1.012,view,.16+t*.81);
 const a=out(ramp(t,.42,.54));
 let main=a>.18?how:ask;
 box(602,188,607,328,22,W);
 label(a>.18?'答题切入点':'问题',647,245,a>.18?SEA:pl[2],W,22,250,9,18,true);
 para(String(main||ask),648,376+7*(1-a),518,34,5,INK,true,'left',1.33);
 if(a>.32){local(1150,240,()=>{disk(0,0,21,SEA);tick(0,0,20)},a)}
}
function seeShort(str,n,fallback){return str&&str.length<=n?str:fallback}
function example(){
 let [fact,how,ask]=part.m;
 let heading=part.h;
 resultHeader(heading,'案例拆解');
 let a=out(ramp(ph,.29,.42)),b=out(ramp(ph,.67,.78));
 let inc=0;let lines=[['题目要你做什么',ask],['定位事实',fact],['落到得分点',how]];
 vScene(281,344,.94,chooseView(allWords()+' '+fact,'查'),.36+.64*ph);
 let current=b>.5?2:(a>.4?1:0);
 for(let i=0;i<3;i++){
  let focus=i===current,y=230+128*i;
  let high=i===2&&focus,vis=i===0?1:i===1?a:b;
  local(882,y,()=>{
   box(-343,-57,696,116,16,high?NIGHT:W);
   if(focus)box(-342,-33,8,66,3,high?GOLD:pl[2]);
   let title=lines[i][0];
   ftext(title,-313,-33,20,high?GOLD:pl[2],true,'left',636);
   let value=lines[i][1];
   if(typeof value!=='string')value=JSON.stringify(value);
   para(value,-313,12,639,28,2,high?W:INK,true,'left',1.22)
  },1,0,.46+.54*vis)
 }
}
// Each of the 49 processes follows the project team in its mobile library.
const processGlyphs=['','签人组','历车钟','表签检','人脑标','站车度','站法改','签档旗','表信','网开档','对否','机车组','检签档','地车工','钟钟钟','服网检','历盾历','工查','期度','期险钟','算标量','机货工钱','算险钱钱','历旗钱','开钟标','查改检','扫标图','工签信报','工历组','档签钟','人组','量拼','箱工查','车书报','信手表','信对站','地组','挡险光','钟险历','雨光钱','灯车改','人钟档','险历钟','问钱笔','问报对','检钱档','店人组','人路标','信人组','组查旗'];
function briefLane(pos,tag,head,words,isAnswer){
 const light=isAnswer?SEA:pl[2];
 let y=336,amp=plus(0,.45);
 local(916,y+12*(1-amp),()=>{
  box(-299,-143,609,320,23,W);
  label(tag,-260,-95,light,W,23,285,11,17,true);
  if(isAnswer){
   local(242,-96,()=>{disk(0,0,22,AQUA);tick(0,0,25,SEA)},pop(plus(.08,.39)));
  }else question(249,-94,.47,GOLD);
  para(head,-260,-26,526,31,2,INK,true,'left',1.24);
  line(-258,24,269,24,pl[1],3);
  para(words,-260,97,526,29,3,isAnswer?SEA:INK,true,'left',1.34)
 },1,0,.56+.44*amp)
}
function processView(){
 let [role,items,id,head,problem,yes,fig,anchors,why]=part.m;
 let idx0=+id.slice(1),fn=protect(part.h).replace(/^流动图书馆\s*/,'');
 let glyphs=processGlyphs[idx0]||'组改签';
 resultHeader(fn,role==='view'?id+'  方法演练':role==='case'?id+'  现场':id+'  决定');
 if(role!=='view'){
  let ok=role==='answer',w=ph,small=span<4.75;
  if(ok){vScene(302,336,.86,chooseView(yes,glyphs[2]||'签'),ph);label('决策要点',302,518,SEA,W,23,255);}
  else{
   disk(299,354,182,pl[1]);
   clip(35,178,528,286,28,()=>city(57,418,472,164,pl[3],secs*.35));
   road(57,476,511,secs*.74);
   truck(238-62*(1-out(clamp(secs/1.07)))+9*hover(.41),469+hover(2.4),1.085,TEAL,1,true);
   face(475,475,1.13,idx0%6,-1,ph>.53?'think':'wave',true);
   label('流动图书馆',231,401,INK,W,21,217,6);
   local(327,258+hover(.67)*3,()=>{
    disk(0,0,65,W);glyph(glyphs[0],0,0,.74,pl[2]);glint(24,-33,plus(.13,.9)*1.09)
   },.95+.05*pop(plus(.03,.52)))
  }
  briefLane(idx0,ok?'如何处理':'团队遇到了什么',ok?yes:head,ok?(small?anchors[2]:why):problem,ok);return
 }
 let [shape,title,nodes]=fig,n=nodes.length,sep=[pl[2],SEA,LILAC,ORANGE],minTime=mn(.83,span/7);
 label(title,640,215,NIGHT,W,27,1050,14,23)
 let j=clamp(Math.floor((ph+.036)*n),0,n-1),gap=1118/n;
 if(shape==='scale'||shape==='sum'){
  let high=mx(...nodes.map(t=>t[2]),.001),dy=mn(79,284/n);
  let sum=shape==='sum',v=Array(n).fill(0);
  for(let i=0;i<n;i++){
   let [a,b,num]=nodes[i],t=out(ramp(ph,i*.62/n,i*.62/n+.22));
   let y=397+(i-(n-1)/2)*dy;
   let active= j===i,hue=active?NIGHT:sep[i];
   box(116,y-dy*.445,1053,dy*.89,14,active?W:'#ffffffa1');
   glyph(glyphs[i]||'量',158,y,.315,hue);
   ftext(a,198,y,26,hue,true,'left',238);
   let bx=450;box(bx,y-13,409,26,8,pl[1]);
   if(sum&&i===n-1&&Math.abs(nodes.slice(0,-1).reduce((x,o)=>x+o[2],0)-num)<.01){
    for(let k=0;k<n-1;k++){let gk=nodes[k][2]/high*409*t;box(bx,y-13,gk,26,2,sep[k]);bx+=gk}
   }else box(bx,y-13,t*num/high*409,26,8,sep[i]);
   if(t>0.01)local(1123,y,()=>ftext(b,0,0,29,hue,true,'right',240),.94+.06*t,0,t);
  }
  return
 }
 if(shape==='matrix'||shape==='set'){
  let yy=392,g=1132/n;
  for(let i=0;i<n;i++){
   let on=i<=j,sel=i===j,t=plus(i*span/(n+1)-.12,.56),x=640+g*(i-(n-1)/2);
   local(x,yy+(1-t)*14,()=>{
    box(-g/2+8,-118,g-16,246,17,sel?NIGHT:W);
    glyph(glyphs[i]||'组',0,-56+hover(.97,i)*3,.62,sel?GOLD:sep[i]);
    ftext(nodes[i][0],0,14,26,sel?GOLD:sep[i],true,'center',g-55);
    para(nodes[i][1],0,76,g-50,29,2,sel?W:INK);
   },1,0,mx(.36,t))
  }
  return
 }
 if(shape==='fork'){
  disk(640,358,54,pl[1]);glyph('路',640,358,.58,pl[2]);
  for(let i=0;i<2;i++){
   let sign=i?1:-1;let x=640+sign*357,anim=plus(i*span*.39+.103,.62);
   arrow(640+sign*54,358,640+sign*112,358,sep[i],5,13,.3+.7*anim);
   local(x,390,()=>{
    box(-230,-120,460,234,20,W);
    glyph(glyphs[i]||'表',0,-64,.52,sep[i]);
    ftext(nodes[i][0],0,0,29,sep[i],true,'center',386);
    para(nodes[i][1],0,63,409,32,2,INK)
   },.963+.037*anim,0,.44+.56*anim);
  }
  return
 }
 for(let i=0;i<n;i++){
  let s=plus(i*span*.72/n-.09,.5),accent=shape==='split'&&i===1?ORANGE:sep[i];
  let x=640+gap*(i-(n-1)/2);
  let y=365+(shape==='rank'?(1-i)*24:0),shift=j===i;
  if(i<n-1){
    let right=x+gap,yn=y-(shape==='rank'?24:0);
    let v=clamp((ph-(i+.42)/n)*n*1.86);
    dash(x+86,y,right-86,yn,pl[3],5,[8,11],secs*-20);
    arrow(x+86,y,right-86,yn,accent,5,11,v)
  }
  local(x,y,()=>{
   disk(0,0,76,shift?accent:W);disk(0,0,68,W);
   glyph(glyphs[i]||'表',0,hover(.88,i)*5,.78,accent);
   ftext(nodes[i][0],0,93,27,accent,true,'center',gap-18);
   para(nodes[i][1],0,144,gap-14,29,2,INK)
  },.96+.04*s,0,.42+.58*s)
 }
}
function goalView(){
 let [id,group,answer,concept,title,inputs,answers,limit,target,check,stat,steps,ask,take]=part.m;
 const icon=['','组','人','路','历','工','票','度','险'][group],col1=answer?SEA:pl[2];
 resultHeader(answer?concept+'  /  '+stat:title,id+(answer?'  验证':'  观察'));
 const h=answer?'看结果':'找证据';
 let y=182;
 box(57,186,638,342,20,W);
 let step=ph>.65&&span>8;
 ftext(answer?'计算结果':concept,94,232,27,col1,true,'left',568);
 for(let i=0;i<2;i++){
  let [a,b,v]=answer?answers[i]:inputs[i],value=answer?b:v+b;
  let left=90+i*293,delay=i?mn(span*.33,1.4):.064;
  let t=plus(delay,.49);
  local(left+140,328,()=>{
   box(-140,-59,280,120,15,answer&&i===1?NIGHT:pl[0]);
   ftext(a,0,-27,23,answer&&i===1?AQUA:STEEL,true,'center',250);
   ftext(value,0,20,39,answer&&i===1?GOLD:INK,true,'center',247)
  },.965+.035*pop(t),0,.56+.44*t)
 }
 let what=answer?take:limit;
 para(what,96,458,565,29,3,INK,true,'left');
 vScene(963,285,.67,chooseView(title+concept,icon),ph);
 box(735,408,482,120,16,answer?NIGHT:W);
 para(answer?check:ask,976,468,444,25,3,answer?W:INK,true,'center',1.24)
}

const line0=(...a)=>line(...a);
function decide(){
 if(part.k==="term"||part.echo)return termView();
 if(part.k==="point")return pointView();
 if(uniqueScene()||specific())return;
 switch(part.k){
  case 'story':case 'story2':return story();
  case 'check':return classCheck();
  case 'atlas':return figurePanel();
  case 'lens':return lens();
  case 'desk':return deskQuestion();
  case 'test':return verdict();
  case 'goal':return goalView();
  case 'process':return processView();
  case 'example':return example();
  default:throw Error('Invalid scene '+part.k)
 }
}

/*
 * Story-specific sequences. The audio time tags also drive the reveal of rule names, labels and conclusions.
 */
function belt(x,y,r,n=4){
 const b=(secs*43)%69;
 box(x,y-14,r,27,14,INK);
 clip(x+4,y-11,r-8,22,11,()=>{for(let j=-1;j<=r/69;j++){
  let t=x+b+j*69;
  disk(t,y,9,SKY);line(t-4,y-3,t+4,y+3,INK,2)
 }})
}
function guided(k,A,B,hue=OCEAN){
 let q=clamp(k);
 if(q<=0)return;
 let [x,y]=A,[u,v]=B;
 let l=mix(x,u,q),r=mix(y,v,q);
 line(x,y,l,r,hue,5);
 let pos=(.64*secs)%1;
 disk(mix(x,l,pos),mix(y,r,pos),9,GOLD)
}
function sixFactors(){
 if(part.k!=='lens')return false;
 resultHeader('从一张借书证，看懂国家信息化体系','六个要素');
 let tags=[
 ['书','信息技术应用','跨馆借书','借书服务'],
 ['档','信息资源','共享书目','书目'],
 ['网','信息网络','连接各分馆','把分馆'],
 ['工','信息技术和产业','终端与软件','研发设备'],
 ['组','信息化人才','开发、维护、服务','人才'],
 ['法','信息化政策法规和标准规范','授权规则、统一标准','政策法规']
 ];
 const s=cue('六项',.86);
 for(let i=0;i<6;i++){
  let k=tags[i],p=cue(k[3],[0,.11,.21,.42,.6,.75][i],.41,-.18);
  let x=238+(i%3)*402,y=i<3?267:458;
  local(x,y,()=>{
   box(-185,-84,370,168,20,p>.17?W:pl[1]);
   if(p<.5)chipNum(i+1,-139,0,26,pl[3],INK);
   if(!p){ftext('待点亮',24,0,24,STEEL);return}
   let a=1+.08*hover(1,i);
   local(-133,1,()=>{disk(0,0,36,pl[1]);glyph(k[0],0,0,.48,pl[2])},pop(p)*a);
   para(k[1],-79,-28,212,25,2,INK,true,'left',1.16);
   ftext(k[2],-79,35,25,pl[2],true,'left',244);
   if(s>.05){local(157,-60,()=>{disk(0,0,17,SEA);tick(0,0,16)},s)}
  },.975+.025*p)
 }
 return true
}
function citySpan(){
 if(!['story','lens'].includes(part.k))return false;
 let alt=part.k==='lens';
 if(!alt){
  const t=cue('桥',.24),a=cue('提供通用算力',.68),b=cue('传统设施',.79);
  resultHeader('数据中心和一座大桥，要分到哪一类？','新型基础设施');
  box(51,184,1178,361,21,W);
  const x=313;
  label('数据中心',x,226,BG,OCEAN,25);
  label('传统交通设施',954,226,pl[1],pl[2],25);
  servers(238,350,1.24,TEAL);servers(384,350,1.24,OCEAN);
  for(let i=0;i<4;i++)dash(458,325+i*18,783,325+i*18,i%2?OCEAN:'#b8d3ef',3,[18,14],secs*41*(i%2?-1:1));
  roadbridge(965,365,1.48,pl[2],t>.5);
  if(t>.03){disk(638,346,56,pl[1]);glyph('感',638,346,.71,pl[2])}
  label(a>.2?'信息基础设施':'提供计算能力',312,495,a>.2?INK:pl[1],a>.2?W:INK,28,481,15);
  label(t>.5?'融合基础设施':'监测桥梁健康',959,495,t>.5?SEA:pl[1],t>.5?W:INK,28,516,15);
  if(b>.2)glint(1100,468,b,19);
 }else{
  const which=cue('第二条',.48,.66),show=cue('后者',.76);
  resultHeader('新闻里都有桥，关键看它服务谁','对比');
  for(let i=0;i<2;i++){
   let x=338+606*i,p=i?which:1-which;
   local(x,359,()=>{
    box(-279,-172,558,358,19,i&&show>.2?NIGHT:W);
    label(i?'大学里的试验中心':'公路上的传感器',0,-122,pl[1],INK,26,426);
    if(i){glyph('校',-123,1,1.24,TEAL);magnify(75,1,1.39,OCEAN);roadbridge(70,-4,.39,TEAL,false)}
    else roadbridge(0,6,1.29,OCEAN);
    let title=i?(show>.35?'科研试验  →  创新':'要研究新型桥梁'):(ph>.24?'旧桥升级  →  融合':'要让旧桥更安全');
    ftext(title,0,130,32,i&&show>.2?W:INK,true,'center',490)
   },.965+.035*p,0,!i||which?1:.45);
  }
 }
 return true
}
function sensorLine(){
 if(part.k!=='story')return false;
 let show=cue('放在一起',.31),answer=cue('平台',.71),guard=cue('安全',.82);
 let temp=cue('热',.07,1.27),vibe=cue('抖',.18,.81);
 resultHeader('维修班长，先修哪台机床？','工业互联网');
 box(50,195,1180,351,23,W);
 let select=show>.42;
 for(let i=0;i<2;i++){
  let x=265+744*i,kk=i?vibe:temp;
  label(i?'乙机 · 振动':'甲机 · 温度',x,240,i?'#ffefcf':BG,i?DARKGOLD:OCEAN,27);
  local(x,360,()=>{
   factory(-17,3,1.03,pl[2]);gear(68,4,45,i?ORANGE:STEEL,secs*1.04);
   if(i===0){for(let j=0;j<3;++j){let t=(secs*.85+j/3)%1;alpha((1-t)*temp,()=>disk(-66+cos(j+secs)*9,-59-t*36,4+t*10,ORANGE))}}
   else if(kk>.1)for(let j=0;j<2;j++)arc(63,4,58+14*j,-.51,.51,GOLD,6)
  },1,i?.028*vibe*sin(secs*31):0);
  let amount=(i?.58:.76)*kk+.1;
  box(x-111,468,222,14,7,pl[1]);box(x-111,468,222*amount,14,7,i?GOLD:ORANGE);
  ftext(i?'振动趋势':'温度趋势',x,510,22,STEEL);
  guided(show,[i?852:422,351],[i?738:542,351],pl[2])
 }
 local(640,352,()=>{
  disk(0,0,110,pl[1]);chartIcon(1,-4,1.31,pl[2]);if(guard>.3)shield(77,66,.67,TEAL)
 },.93+.07*show,0,.25+.75*show);
 if(select)label(answer>.3?'平台分析':'汇集记录',640,503,INK,W,25,304);
 return true
}
function junction(){
 if(!['lens','story'].includes(part.k))return false;
 let alt=part.k==='lens',start=alt?cue('信号灯',.13):cue('位置',.06);
 let danger=alt?cue('停车',.59):cue('路口',.73),see=alt?cue('应用',.83):cue('通信类型',.5);
 let x=318+218*smooth(ramp(secs,.15,6.2))-15*danger;
 resultHeader(alt?'路口的消息，谁发的，谁用的？':'路上有点堵，消息从哪儿来？','车联网');
 box(51,181,1176,370,22,W);
 clip(55,209,1166,251,16,()=>{
  city(54,429,1250,160,pl[1]);
  road(54,429,1174,-secs*19);
  box(1081,322,10,111,4,STEEL);traffic(1086,301,.89,danger>.25?0:2);
  let i=x-276;
  if(!alt)courier(i,408,.92,TEAL);
  truck(x,438+hover(2.6),.79,pl[2],1,true);
  if(!alt){
    box(126,237,127,52,12,pl[1]);ftext('位置与速度',190,262,21,INK)
  }
  let st=alt||danger>.3;
  if(start){
   let path=[x,302,x+156,177,865,197,1033,296];
   bez(...path,pl[2],4);let p=(secs*.37)%1;
   let [u,v]=bezpoint(...path,st?1-p:p);
   mail(u,v,.49,st?INK:SEA);wifi(x,307,.69,INK);
  }
  if(alt&&start>.22&&danger<=.2)label('10 秒后变红',1079,219,APRICOT,DARKGOLD,22,217);
  if(danger>.4)bubble('前方停车',x+183,307,GOLD,INK,27)
 });
 label(see>.4?'通信看两端':'谁发给谁？',325,505,pl[1],pl[2],27);
 arrow(544,505,697,505,STEEL,4,12);
 label(see>.4?(alt?'提醒驾驶员 · 应用':'车与路侧设备 · 车路协同'):(alt?'信号灯  →  车辆':'车辆  →  平台'),935,505,INK,W,27,456)
 return true
}
function coffeeOrder(){
 if(part.k!=='story')return false;
 let snap=cue('拍',.1),send=cue('推荐',.22),order=cue('手机',.38),last=cue('生活需要',.85);
 resultHeader('一张照片如何变成一杯咖啡？','消费互联网');
 const points=[[202,354],[640,354],[1078,354]];
 let steps=[['购买','线下消费'],['分享','媒体传播'],['下单','线上交易']];
 for(let i=0;i<2;i++){
  let t=i?order:send;
  guided(t,[points[i][0]+119,345],[points[i+1][0]-118,345],pl[2]);
 }
 for(let [i,[x,y]] of points.entries()){
  let p=[1,send,order][i],k=[1,order,last][i];
  local(x,y,()=>{
   disk(0,-20,121,W);
   if(i===0){coffee(0,-14,1.36,TEAL);if(snap>.25)camera(76,-81,.72,INK)}
   if(i===1){box(-73,-95,143,138,9,BG);coffee(0,-26,.9,TEAL);if(send)tick(59,40,34,OCEAN)}
   if(i===2){phone(0,-16,1.51,INK);coffee(0,-9,.67,TEAL);if(order>.5)bag(72,33,.64,GOLD)}
   label(k>.3?steps[i][1]:steps[i][0],0,140,pl[2],W,28,286)
  },.94+.06*p,0,.35+.65*p);
 }
 return true
}

function chapterOne(){
 if(unit.n!==1)return false
 const k=unit.c;
 if(k==='1.1.3')return sixFactors();
 if(k==='1.2.1')return citySpan();
 if(k==='1.2.2')return sensorLine();
 if(k==='1.2.3')return junction();
 if(k==='1.3.3')return coffeeOrder();
 return false
}
function specific(){
 if(compareFront())return true;
 if(unit.c==='1.3.1')return planter()
 if(unit.c==='1.3.2')return manufacturing()
 if(unit.c==='1.4.1')return breadFactory()
 if(unit.c==='1.4.2')return townHall()
 if(unit.c==='1.4.3')return smartLevel()
 if(unit.c==='2.1.1')return deskComputer()
 if(unit.n===1)return chapterOne();
 return false;
}
function sequenceDuo(lead,name,A,B,at=.44,word='',end=''){
 const nowB=cue(word,at,.72);
 resultHeader(name,lead);
 for(let i=0;i<2;i++){
  let [scene,stage,result,detail]=i?B:A;
  let x=335+i*612,m=i?nowB:1-nowB,blue=i?SEA:OCEAN;
  local(x,353,()=>{
   box(-275,-167,550,361,22,W);
   label(stage,-240,-129,i?AQUA:'#e3ecfc',blue,24,441,12,16,true);
   if(typeof scene==='string')vScene(0,0,.594,scene,.18+ph*.73);
   else scene(m,i);
   if(i&&!nowB){ftext('？',0,145,34,MUTE);return}
   if(detail){ftext(result,0,122,29,blue,true,'center',502);ftext(detail,0,164,24,INK,true,'center',492)}
   else ftext(result,0,147,32,blue,true,'center',496);
   if(m>.2||ph>.77){box(-163,189,326,5,2.5,blue)}
  },.971+.029*m,0,!i?1:.44+.56*nowB);
 }
 disk(642,350,30,INK);
 if(end==='or')ftext('或',642,351,24,W);
 else arrow(627,350,655,350,GOLD,4,10);
 return true
}
function planter(){
 if(part.k!=='story')return false;
 let needs=cue('缺水',.024),drop=cue('浇水',.19),flow=cue('流通',.32),order=cue('订单',.74);
 resultHeader('一颗番茄，从地里到买家手中','农业信息化');
 field(52,535,509,'orchard');plant(212,524,1.94);fruit(256,350,.67,RED);
 let blink=hover(.56);
 wifi(408,327,.89,OCEAN);box(393,388,14,108,5,INK);box(351,329,94,78,13,W,INK,4);therm(396,369,.44,clamp(.88-.47*drop));
 if(needs>.2)bubble(drop>.5?'湿度恢复':'土壤缺水',249,233,drop>.5?SEA:ORANGE,W,27);
 if(drop>.15)for(let j=0;j<5;j++){
   let q=(secs*.87+j*.21)%1;
   alpha(sin(q*PI),()=>water(280+71*cos(3+j),352+152*q,.38,OCEAN))
 }
 let x=642;
 if(flow>.1)guided(flow,[476,385],[658,385],OCEAN);
 box(677,185,536,357,19,W);
 for(let [j,t,s] of [[0,'生产','按需浇水'],[1,'流通','扫码追溯'],[2,'经营','订单安排种植']]){
  let show=[needs,flow,order][j],cy=249+109*j;
  if(j)line(710,cy-54,1183,cy-54,pl[1],2);
  glyph(['水','扫','表'][j],749,cy,.64,show>.4?pl[2]:MUTE);
  ftext(t,823,cy,26,STEEL,true,'left');
  if(show)ftext(s,951,cy,30,pl[2],true,'left',226);
  else box(956,cy-4,133,8,3,pl[1])
 }
 return true
}
function townHall(){
 if(!['story','lens'].includes(part.k))return false;
 if(part.k==='lens')return sequenceDuo('两个“一网”','看清服务对象，再判断模式',['agency','办事','一网通办','申请人从一个入口办多件事'],['town','管事','一网统管','多部门发现、派单、处置'],.3,'水管');
 let one=cue('只填一次',.32,.89),app=cue('业务数据化',.63),data=cue('数据业务化',.85);
 resultHeader('办一张证，为什么要填三遍？','数字政府');
 let s=one;
 for(let i=0;i<3;i++){
  let x=233+i*405;
  local(x,267,()=>{
   box(-144,-77,289,167,19,W);
   tower(-69,29,.76,i===1?SEA:OCEAN);
   ftext('窗口 '+(i+1),53,-18,25,INK);
   if(s<.72)sheet(49,36,.51,pl[2]);
   else{disk(52,31,22,SEA);tick(52,31,22)}
  },1,0,plus(.09+.61*i,.48));
  const p=mix(x,638,s);
  if(s>.03){guided(one,[x,365],[638,431],pl[2])}
  if(i===1||s<.92)sheet(p,431,.61,pl[2]);
 }
 let t=data?'数据业务化   ·   从记录发现拥堵':app?'业务数据化   ·   记录办事过程':one?'只填一次，部门间按权限核验':'同一张表，重复填写';
 label(t,641,522,data?SEA:INK,W,29,1087,13)
 return true
}
function breadFactory(){
 if(part.k!=='story')return false;
 let a=cue('面包店',.22),b=cue('先找',.4),c=cue('工厂',.89);
 resultHeader('一份软件，为什么能考两个概念？','数字经济');
 box(45,198,1190,326,22,W);
 label('软件公司',241,246,BG,OCEAN,28);
 label('面包店',1048,246,AQUA,SEA,28);
 monitor(243,368,1.13);chartIcon(243,356,.64,SEA);
 shop(1052,358,1.11,TEAL);bread(985,398,.61);
 let travel=(secs*.3)%1;
 let p=smooth(travel);
 if(a){
  arrow(382,327,913,327,'#7b9bb5',5,14);
  local(403+455*p,327,()=>{box(-35,-25,70,50,9,OCEAN);ftext('</>',0,0,23,W)},1);
  arrow(925,401,380,401,pl[3],4,13);coins(mix(891,403,p),414,.48,3);
 }
 label('数字产业化',248,481,OCEAN,W,29);
 if(a)label('产业数字化',1048,481,SEA,W,29);
 label(b>.35?'先圈题目问的是谁':'售出软件',640,241,INK,W,25);
 ftext(c?'使用技术改进生产':'软件与服务',642,489,23,MUTE)
 return true
}
function deskComputer(){
 if(part.k!=='lens')return false;
 let appears=cue('桌面',.205,.69),move=cue('下班后',.48,1.66),store=cue('长期',.81);
 resultHeader('工作台和文件柜，哪一个像内存？','计算机组成');
 box(51,179,1178,373,22,W);
 let y=392;
 field(94,484,530,'office');face(248,466,1.05,0,1,appears>.55?'point':'think');
 box(128,y,451,28,8,INK);box(143,y+25,22,66,6,STEEL);box(535,y+25,22,66,6,STEEL);
 monitor(460,332,.83,INK);bars(416,310,86,SEA);
 box(862,225,227,256,19,INK);
 for(let i=0;i<3;i++){
  let yt=241+i*78;
  box(878,yt,195,68,8,i===1?'#b7e1e2':SKY);box(945,yt+27,58,11,5,i===1?SEA:STEEL);
 }
 let fx=move>.86?out(ramp(move,.86,1)):0;
 if(appears>.04&&fx<1)depart(362,350,970,352,move,()=>{
   folder(0,0,.66,GOLD);sheet(13,-21,.45,OCEAN)
 },.92*appears,101);
 if(fx>.1)tick(976,352,31,SEA);
 if(appears>.22)label('内存  ·  正在使用',361,513,OCEAN,W,25,493,12);
 if(move>.34)label(store>.33?'硬盘  ·  长期保存':'下班，材料归档',978,513,SEA,W,25,451,12);
 if(!appears)label('办事窗口',353,236,INK,W,25,454,10);
 return true
}
function compareFront(){
 let id=unit.c,story=part.k==='story',other=part.k==='lens';
 if(!story&&!other)return false;
 let cases={
 '1.3.1l':['城乡对比','是在改变农业生产，还是农村公共服务？',['orchard','田里的传感器','农业信息化','按湿度安排种植与灌溉'],['hospital','村里的远程会诊','农村信息化','专家共享与公共服务'],.29,'村里'],
 '1.3.2l':['系统互通','两台机床都装了电脑，就够了吗？',['print','技术投入','仍然靠人传纸条'],['plant','业务融合','设计调整，计划同步'],.48,'设计'],
 '1.4.3s':['数字社会','平均时间缩短，所有人都更方便了吗？',['dispenser','移动服务','看总体办理用时'],['agency','线下协助','分人群核验改进'],.25,'老人'],
 '1.4.4l':['数字生态','结清停车费，为什么还接到广告电话？',['car','原有目的','结算停车费用'],['security','新增目的','核实使用依据和授权'],.3,'广告'],
 '1.5.1s':['数字化转型','把表格拍成照片，问题就解决了吗？',['照','记录方式','照片还要手抄'],['data','业务流程','核对信息，减少重复录入'],.56,'系统'],
 '2.1.3l':['存储','一台服务器，看到的是文件还是磁盘？',['档','文件级','访问共享文件和目录'],['database','块级','主机管理文件系统'],.36,'块'],
 '2.2.6l':['虚拟现实','戴上设备，试走一座还没建成的车站',['vr','交互性','转头或低头，视角跟着变'],['campus','构想性','提前体验设计方案'],.5,'车站'],
 '3.1.4l':['治理与管理','商场准备延长营业时间',['meeting','谁定方向','董事会评估、指导、监督'],['timetable','谁来落实','经理排班并保障运营'],.51,'谁决定']
 };
 let args=cases[id+(other?'l':'s')];
 return args?sequenceDuo(...args):false
}
function manufacturing(){
 if(part.k!=='story')return false;
 const send=cue('排产',.13),question=cue('看技术',.43),data=cue('打通',.9);
 resultHeader('看订单能否直接送到车间','两化融合');
 box(53,182,1174,363,18,W);
 let a=plus(.05,.67),b=out(clamp(ph*1.78)),x=236,y=345;
 monitor(x,y,1.12);bars(x-41,y-37,88);
 factory(1040,y,1.58,pl[2]);
 let q=(secs*.35)%1;guided(send,[375,y],[848,y],pl[2]);
 if(send)sheet(424+372*q,y-39,.46,TEAL);
 label('客户订单',236,497,INK,W,27);
 label('排产计划',1040,497,pl[2],W,27);
 if(question)label('技术改变了什么？',641,230,pl[1],INK,27,496,11);
 if(data)label('数据能打通',638,473,GOLD,INK,29,398);
 return true
}
function smartLevel(){
 if(part.k!=='lens')return false;
 let head=['管理级','协同级','优化级','引领级'],cap=['管好单项服务','跨部门协同','用模型优化决策','带动周边城市'];
 let when=[0,cueAt('第三步',.32),cueAt('第四步',.48),cueAt('第五级',.66)],i=0;
 resultHeader('一座城市，如何走向更高的成熟度？','智慧城市');
 for(let j=0;j<4;j++){
  let h=59+j*42,x=87+j*288;
  let a=plus(when[j]-.18,.39),bottom=514;
  let width=267;if(a>.5)i=j;
  box(x,bottom-h,width,h,12,a>.2?j%2===0?OCEAN:SEA:pl[1]);
  if(a>.2){
   ftext((j+2)+'  '+head[j],x+width/2,bottom-h+30,25,W,true,'center',227);
   let u=bottom-h-105;
   glyph(['表','组','脑','旗'][j],x+130,u+11*(1-a),.91,pl[2]);
   ftext(cap[j],x+134,bottom-h-33,25,INK,true,'center',259)
  }else ftext('第 '+(j+2)+' 级',x+129,bottom-28,23,MUTE)
 }
 return true
}


const pointmap={
"b1.1.1":["bits","光问票算",["已知概率为1","I＝−log₂1＝0","−log₂(1/4)＝2比特","H＝ΣpᵢIᵢ"],["确定的事","信息量为零","概率变为四分之一","熵是加权平均"]],
"b1.1.2":["path","向查图工",["自助借书可行吗","借阅数量和期限","流程、表和界面","编码测试后交付并维护"],["规划：值不值得","分析：要做什么","设计：怎么做","实施与运维"]],
"b1.1.3":["field","温箱手厂",["冰箱提醒牛奶过期","上下游分享冷链信息","网上买菜","产、供、销共同变化"],["产品","产业","社会生活","国民经济"]],
"b1.2.1":["path","感网档算",["桥面振动","桥头到机房","保存一年记录","对照历史发现异常"],["感知","传输","存储","运算"]],
"b1.2.2":["field","网温扫",["消息发送成功","摄氏、华氏要换算","唯一标识找到设备"],["网络互联","数据互通","标识解析"]],
"b1.3.2":["rise","表数链脑光",["制订改造计划","业务内部共享","跨系统协同","模型辅助预测","产业协同创新"],["规划级","规范级","集成级","优化级","引领级"]],
"b1.4.1":["rise","档量钱",["能查询的订单记录","合规交易体现价值","数据信贷融资"],["资源化","资产化","资本化"]],
"b1.4.2":["field","手签组",["登录至办结都在线","甲收件、乙审批","两地分工办理"],["全程网办","代收代办","多地联办"]],
"b1.4.3":["field","表雨脑感组",["统一水位口径","监测积水风险","模拟积水范围","现场判断排水","跨部门协同"],["数据治理","态势感知","数字孪生","边际决策","多元融合"]],
"b1.5.1":["rise","数队查脑",["90","门诊有90人排队","雨天上午队更长","决定提前加开窗口"],["数据","信息","知识","智慧"]],
"b2.1.2":["path","地机包钟",["按地址跨网选路","端口定位进程","按序交付与重传","实时应用重视时延"],["网络层：送去哪里","传输层：交给哪个程序","可靠传输","实时通信"]],
"b2.1.2a":["layers","手机网信",["应用的上三层","端到端、跨网络","帧和比特","从低层依次向上"],["应用、表示、会话","传输、网络","数据链路、物理","接收端反向理解"]],
"b2.1.3a":["transfer","钱算锁档",["同成同败","总额保持不变","并发按规则隔离","提交后能恢复"],["原子性","一致性","隔离性","持久性"]],
"b2.1.3b":["path","票表数查",["订单是否发货","每季度退货率","抽取、转换、装载","记录越细，粒度越小"],["当前业务数据","历史分析","数据进入仓库的顺序","粒度"]],
"b2.1.3c":["field","表卡档链",["姓名、电话分列","编号查电话","一人多号、多个地址","联系人之间的关系"],["关系模型","键值","文档","图"]],
"b2.1.4":["field","钟险盾",["平时上午几十张","凌晨上万张，多问一句","跨系统看影响和趋势"],["建立基线","识别异常","看全局"]],
"b2.2.1":["path","温扫网灯",["温度转换成信号","读货箱的电子标签","时间、温度和编号上传","越界提醒"],["传感器","射频识别","网络层","应用层"]],
"b2.2.2":["field","厂工餐",["IaaS：自己装系统","PaaS：自己部署应用","SaaS：开箱直接用"],["基础设施即服务","平台即服务","软件即服务"]],
"b2.2.2a":["field","服机锁",["虚拟机分别装系统","容器共享主机内核","权限仍须隔离"],["各有系统","共享内核","管理边界"]],
"b2.2.3":["path","温服地盾",["先查小数点与单位","分区计算再汇总","局部偏热，安排核查","保护存储与隐私"],["采集与清洗","分布式处理","分析与应用","全程管理"]],
"b2.2.4":["path","果组签量",["参与者须获准","对同一记录达成一致","满足条件自动执行","入账前还要核对重量"],["联盟链","共识","智能合约","源头真实性"]],
"b2.2.5":["field","量果组工",["预测连续的重量","判断已定义的等级","根据相似性分堆","根据奖励改进动作"],["回归","分类","聚类","强化学习"]],
"b2.2.5a":["path","图档脑报",["诊断规则","当前设备表现","规则＋事实","说明判断依据"],["知识库","综合数据库","推理机","解释器"]],
"b3.1.2":["field","表图网机钱",["技术支撑什么","如何组织系统","共用什么资源","哪些业务需要","先做哪一项"],["原则","架构","基础设施","应用需求","投资优先级"]],
"b3.1.3":["orbit","向旗盾光组",["对齐组织方向","看实际收益","确认权责机制","试点新方法","让团队愿意使用"],["全局统筹","价值导向","机制保障","创新发展","文化助推"]],
"b3.1.4":["field","向组工报检",["明确方向与监督","安排计划和组织","把方案做出来","运行交付和支持","检查成效"],["治理：评估、指导、监控","规划与组织","建设、采购与实施","交付与支持","监控与评价"]],
"b3.2.1":["formula","险算量查",["AR＝IR×CR×DR","5%与两个50%","5%÷25%＝20%","检查风险不能超过20%"],["模型","已知条件","倒推出上限","管理含义"]],
"b3.2.2":["path","问档查笔",["了解说法","检查执行痕迹","选样核查","保存过程与结论"],["访谈","检查记录","抽样与取证","工作底稿"]],
"b3.2.4":["orbit","组锁票",["权责与授权安排","账号生命周期","单笔交易中的规则"],["组织层面","一般控制","应用控制"]],
"b4.1.2":["path","表组人报",["做哪项工作","谁向谁汇报","谁操作与复核","谁看见处理状态"],["任务","结构","人员","信息与控制"]],
"b4.1.3":["orbit","服网链",["集中部署","多个节点分担","用约定接口协作"],["集中式","分布式","面向服务"]],
"b4.1.4":["path","手工查改",["受理与记录","尽快恢复服务","找到根本原因","受控实施修复"],["服务台","事件管理","问题管理","变更管理"]],
"b4.1.5":["path","表人组检",["定义测量条件","同一人重复测","换人也能测得一致","先排除测量误差"],["先统一口径","可重复","可重现","先验证再改善"]],
"b4.2.1a":["orbit","向图盾档",["谁负责、管什么","主索引和标准口径","查重、访问权限","诊疗应用至归档"],["数据战略与治理","数据架构与标准","数据质量与安全","数据应用与生存周期"]],
"b4.2.1b":["rise","人组表度改",["经验驱动","项目内管理","形成组织规范","数据度量","持续改进"],["初始级","受管理级","稳健级","量化管理级","优化级"]],
"b4.2.2a":["orbit","人表工服",["谁来值班","怎样交接故障","用什么手段","设备和知识等保障"],["人员","过程","技术","资源"]],
"b4.2.2b":["path","档脑工",["采集和清洗","研判原因与建议","依授权执行与反馈"],["数据管理","分析决策","自动控制"]],
"b4.2.3":["field","人组盾量",["个人或组织权益","影响到公共利益","影响到国家安全","先看对象，再看程度"],["合法权益","社会秩序与公共利益","国家安全","解题顺序"]],
"b5.1.1a":["path","改数灯",["分步加工数据","多方访问公共数据","按事件通知订阅者"],["管道与过滤器","仓库风格","事件驱动"]],
"b5.1.1b":["orbit","问钟度量",["外界发生什么","何时、多快响应","调参数会影响质量","同时影响多个属性"],["刺激","环境与响应","敏感点","权衡点"]],
"b5.1.2a":["orbit","人环钟表",["谁发起退款","订单如何变化","对象按何顺序协作","静态结构与联系"],["用例图","状态机图","顺序图","类图"]],
"b5.1.2b":["relation","图票组",["结算指向计算总价","用券指向结算","会员指向顾客"],["包含","扩展","泛化"]],
"b5.1.2c":["path","人信工数量",["顾客或外部系统","订单、金额","结算或计价","订单记录","父图与子图输入输出对应"],["外部实体","数据流","加工","数据存储","平衡"]],
"b5.1.2d":["path","问查档检",["了解期望","澄清目标","约定可测条件","回到真实场景确认"],["需求获取","需求分析","规格说明","验证与确认"]],
"b5.1.3a":["field","工拼信路",["怎样创建对象","怎样组合结构","怎样分配职责","读题先找变化点"],["创建型","结构型","行为型","判断口径"]],
"b5.1.3b":["path","机光链",["职责保持单一","扩展新方式","依赖稳定的抽象"],["单一职责","开闭原则","依赖倒置"]],
"b5.1.4a":["boundary","量标标险",["低于18、18至60、高于60","17、18、19","59、60、61","刚好60岁应通过"],["等价类","下边界","上边界","找错"]],
"b5.1.4b":["truth","票历对开",["A有票，B未过期","真假、假真","各条件都经历真假","补一组真真才能开门"],["条件","两次试验","分别取值","最终判定"]],
"b5.1.5":["field","服组改",["双环境切换","小范围试用","程序与数据都能恢复"],["蓝绿部署","金丝雀发布","回退条件"]],
"b5.1.6":["rise","人表组度光",["初始级","项目规范级","组织改进级","量化提升级","创新引领级"],["一级","二级","三级","四级","五级"]],
"b5.2.1":["path","票链表数",["要记哪些事实","实体、属性与联系","关系、键与约束","索引与存储"],["需求","概念模型","逻辑模型","物理模型"]],
"b5.2.2":["field","档查组",["出生日期这个数据单元","格式、来源和允许值","患者、医生等核心对象"],["数据元","元数据","主数据"]],
"b5.2.3a":["backup","档历环",["周日留一份全量","全量＋四份增量","全量＋最近一份差异"],["完全备份","增量备份","差异备份"]],
"b5.2.3b":["restore","钟数工度",["09:50","中断前丢失10分钟","中断后耗时30分钟","分别对照RPO和RTO"],["最后可恢复到几点","数据丢失窗口","服务恢复耗时","区分目标与实测"]],
"b5.2.4":["path","旗表链检",["提出可验证的问题","清洗交易记录","哪些商品常一起买","换一批记录再试"],["业务目标","准备数据","关联分析","验证"]],
"b5.3.3":["field","店改查",["元和分不能直接相加","统一语义与换算规则","按原单复核"],["识别差异","模式映射","质量核对"]],
"b5.3.5":["rise","网数机查",["设备能连通","数据含义一致","业务流程协作","先找哪一层出了错"],["网络集成","数据集成","应用集成","定位问题"]],
"b5.4.2":["orbit","卡锁盾签",["核实身份","授权范围","防止泄露与篡改","事后有据可查"],["认证","访问控制","保密与完整","不可否认"]],
"b5.4.4":["field","表度检",["观察做了什么","看做到什么程度","两轴交叉逐项判断"],["过程域","能力等级","逐项评价"]],
"b6.1":["field","表旗检",["十大知识领域与五大过程组","十二原则与八个绩效域","先答行动，再看结果"],["第六版","第七版","练习方法"]],
"b6.2.3":["formula","钱算量队",["50万元","60−50＝10万元","10÷50＝20%","还要量读者等候时间"],["投入","净收益","回报率","再看目标"]],
"b6.2.5":["field","册数查",["内部形成的经验资产","外部可用的信息来源","是谁形成、谁控制"],["经验库","商业数据库","判断依据"]],
"b6.2.6":["rise","图检向查",["提供模板和经验","要求按规范执行","直接负责管理项目","看对项目的控制程度"],["支持型","控制型","指令型","辨认动作"]],
"b6.3.3":["field","签工人问",["正式授权","知识和技能","认同与榜样","找出他人追随的原因"],["职位","专业","参照","答题"]],
"b6.4.1a":["orbit","盾组信旗",["负责任地管好资源","团队共同协作","主动邀请参与","关注使用后的效益"],["管家式责任","协作环境","干系人参与","聚焦价值"]],
"b6.4.1b":["orbit","链人改检",["关注相互影响","根据情境带领团队","根据需要选方法","每一步建好质量"],["系统思维","领导力","裁剪","融入质量"]],
"b6.4.1c":["orbit","拼险环光",["识别复杂关系","权衡威胁与机会","变化后仍能恢复","支持采用新做法"],["驾驭复杂性","优化风险应对","适应性与韧性","驱动变革"]],
"b6.4.2":["curves","向钱度",["影响决策的空间大","改动带来的成本高","影响力和变更代价"],["项目初期","项目后期","两种趋势"]],
"b6.4.4":["count","签旗表拼",["制定章程、识别干系人","结束项目或阶段","规划24、执行10、监控12","过程组和知识领域"],["启动组有两个","收尾组有一个","中间三组","两个维度"]],
"b6.4.5":["orbit","组表工度",["干系人与团队","开发方法和生命周期、规划","项目工作与交付","度量与不确定性"],["人","方法","执行与交付","判断与应变"]],
"b7.1":["path","档查算签",["说明投资理由","方案初筛","深入论证","复核后作决定"],["立项申请","初步研究","详细研究","评估与决策"]],
"b7.2.1":["orbit","工钱组法",["技术能否落地","投入产出是否合算","操作和运维能否接住","社会影响与合规"],["技术","经济","运行环境","社会与法律"]],
"b7.2.3a":["formula","历度旗算",["100万元","今年可达110万元","今年预计135万元","135−110＝25万元"],["去年","无项目","有项目","增量净效益"]],
"b7.2.3b":["funnel","表查算度",["±30%","±20%","±10%","±5%"],["粗估","初步可研","详细可研","设计开发"]],
"b7.3":["path","表查报签",["明确范围并收集证据","复核关键假设","写出结论和限制","供有权人作判断"],["计划与调查","分析","报告与论证","决策依据"]],
"b8.1.1":["orbit","链脑地",["设计能否接上测试","旧卡可能读不出","两地开馆时间不同"],["接好过程","调动认知","看清背景"]],
"b8.1.2":["flow3","机险网",["单机响应≤1秒","三台机器共享通道","压测还要联动"],["单机合格","共享瓶颈","联动测试"]],
"b8.3.3":["field","钟签旗",["高峰平均等候≤3分钟","谁按什么标准判断","明确权限与退出条件"],["可测目标","批准要求","权责与退出"]],
"b8.4.3":["path","机历钱",["四台借书机及配套工作","八月底前装完","按时段分配预算"],["范围基准","进度基准","成本基准"]],
"b8.5.3":["field","历网工",["调排班追回延误","备用网络防中断","修好扫码器"],["纠正措施","预防措施","缺陷补救"]],
"b8.8.2":["loan","册机检",["借阅上限从5本改成8本","核对新规则所在版本","试借第6本"],["变更控制","配置控制","核实与审计"]],
"b8.9.3":["field","钟签报",["验收有量化目标","抽查200人，平均2.5分钟","说明差额、原因、责任人"],["目标与实测","结果与证据","偏差与后续"]],
"b9.4.2a":["path","笔人度",["各自写想法","全部记录，不抢答","先讨论再投票"],["独立构思","轮流分享","澄清再排序"]],
"b9.4.2b":["voting","票度组",["4票胜出","过半至少要5票","9票全部赞成"],["相对多数","大多数","一致同意"]],
"b9.4.3":["field","餐钟改",["缩短排队时间，提前预订","接单后3秒内给回执","临时迁移旧订单"],["业务与用户","功能与性能","过渡需求"]],
"b9.5.3":["pass20","问人标",["怎样算轻松？","20名新生，独立下单","1分钟内至少18人成功"],["含糊描述","环境与任务","通过阈值"]],
"b9.6.3":["path","量箱期",["考核范围、进度与成本","可估算和分派","尚待分解的未来工作"],["控制账户","工作包","规划包"]],
"b9.8.3":["field","餐险改",["免费多加一个按钮","重复扣款，未经批准","查明影响，走变更流程"],["擅自增加","识别偏差","处理偏差"]],
"b10.4.3":["path","书工旗",["可用的阅览室","铺线、安装、测试","验收通过，工期为0"],["先看成果","再看活动","到达节点"]],
"b10.5.2a":["overlap","书检时",["SS，开始到开始","FF，完成到完成","允许开始，未必立刻开始"],["先盯开始","再盯完成","只是约束"]],
"b10.5.2b":["dummy","机服链",["读卡器到货即可培训","调试需两台设备都到齐","虚活动，工期为0"],["各自依赖","画出汇合","只传逻辑"]],
"b10.6.2":["formula","钟算度",["14−2＝12天","σ＝2天","方差＝4天²"],["波动范围","标准差＝12÷6","方差＝2²"]],
"b10.7.2a":["floats","人钟时",["最早汇合在第5天末","不影响紧后活动最早开始","不影响项目完工日期"],["差两天才汇合","自由时差＝2","总时差＝3"]],
"b10.7.2b":["parallel","路路钱",["压左路无效","300＋400＝700元","压共用活动只用500元"],["同为九天","各缩一天","共用活动"]],
"b10.7.2c":["formula","钱钟度",["3200−2000＝1200元","6−4＝2天","1200÷2＝600元/天"],["多花多少","能省几天","最多压两天"]],
"b10.8.2":["burn","度检改",["起点20点","20−5＝15","新增后15＋8＝23"],["纵轴看剩余","完成五点","新增八点"]],
"b11.1.2a":["printer","机钱度",["每月租金500元","每张纸0.1元","固定、直接可以共存"],["固定还可直接归属","按量变动","两条分类轴"]],
"b11.1.2b":["profit","队钱否",["甲9万，乙6万，丙2万","最好替代收益＝6万","乙、丙不能一起做"],["只能选一个","最好替代方案","互斥条件"]],
"b11.3.3":["credit","量度签",["完工前记0","开工记5万，完工再记5万","先约定挣值计量方法"],["0/100","50/50","规则先行"]],
"b11.5.2":["reserve","钱险表",["工作估算80万","加应急储备10万","再加管理储备5万"],["工作估算","成本基准＝90万","项目预算＝95万"]],
"b11.6.2a":["ev1","钱车度",["CPI＝40÷50＝0.8","50＋60＝110万元","100÷0.8＝125万元"],["已花50万，挣40万","一次性偏差","效率持续"]],
"b11.6.2b":["ev2","档度算",["100−40＝60万元","0.8×0.75＝0.6","50＋60÷0.6＝150万元"],["剩余预算工作量","合并效率","先除再加"]],
"b11.6.2c":["ev3","工钱度",["BAC−EV＝60万元","BAC−AC＝50万元","TCPI＝60÷50＝1.2"],["剩下多少活","剩下多少钱","完工尚需绩效指数"]],
"b11.6.3":["ev4","钱表险",["AC＝50，ETC＝70万元","EAC＝50＋70＝120万元","VAC＝100−120＝−20万元"],["已用与尚需","预计总计","完工偏差"]],
"b12.1.1":["darts","标度钟",["精密度高","准确度低","每次快5分钟，仍应校准"],["落点集中","偏离靶心","转成项目判断"]],
"b12.1.2":["rise","书检组",["用户发现、出货前发现","检查流程、在设计中预防","建立质量文化"],["前两层","中间两层","全员参与"]],
"b12.1.3a":["formula","册表检",["GB/T19000","19001要求、19002应用指南","19004持续成功、19011审核"],["基础和术语","要求与应用","改进与审核"]],
"b12.1.3b":["field","组机书",["从选题到读者反馈","约束、统计、自动核对","产品、工作与服务质量"],["全员与全过程","全面方法","全面结果"]],
"b12.4.2a":["pdca","标厂册",["书脊偏移率降到1%","试装定位夹，再抽样","有效则纳入操作规程"],["计划","实施与检查","处理"]],
"b12.4.2b":["path","货改检",["定义延误，测一周","分析瓶颈，调整班次","跟踪指标，预防反弹"],["定义和测量","分析和改进","控制"]],
"b12.5.2a":["field","检表问",["逐项勾选防遗漏","记录次数，收集数据","看表格要解决什么问题"],["核对单","核查表","读出目的"]],
"b12.5.2b":["chart4","度雨时链",["区间分布","变量关系","过程稳定性","梳理潜在原因"],["直方图","散点图","控制图","因果图"]],
"b13.1.1a":["orbit","奖工人",["职位、奖励、惩罚","技术建议有分量","认同品格，愿意效仿"],["组织授权","专家权力","参照权力"]],
"b13.1.1b":["rise","餐队旗",["吃饭、有保障","融入团队，成果被肯定","主动挑战新任务"],["生理与安全","交往与尊重","自我实现"]],
"b13.1.1c":["field","水奖灯",["改善条件，减少抱怨","负责、认可、成长","消除不满≠激发热情"],["保健因素","激励因素","双因素理论"]],
"b13.1.1d":["path","查旗人",["X：需要督促和控制","Y：有意愿也能自我管理","别给员工贴上标签"],["X理论","Y理论","管理者的假设"]],
"b13.1.1e":["formula","奖旗度",["奖品对我有多重要","我觉得有多大把握","激发力量＝效价×期望值"],["目标效价","期望值","激发力量"]],
"b13.4.3":["formula","机历组",["60÷20＝3人","注明效率、期限和前提","按类别与类型分层"],["资源需求","估算依据","资源分解结构"]],
"b13.5.2":["score","核度算",["准时到场且证书有效","经验60%，成本得分40%","9×0.6＋7×0.4＝8.2"],["硬性条件","多标准决策","加权得分"]],
"b13.6.2":["team","队人人",["3人协同，处于发挥阶段","2人加入，重回震荡阶段","重新商定分工和决策规则"],["原本默契","重新磨合","阶段并非单向"]],
"b13.7.2":["field","钟度队",["暂时搁置或先强调共识","各用半场或由负责人拍板","给录音一组另找录音间"],["回避与缓和","妥协与强迫","合作解决问题"]],
"b14.1.2":["path","信问队",["确认消息送到","请复述，发现日期听错","还需处理停机引起的顾虑"],["已发送、已收到","已理解","已认可"]],
"b14.1.4":["rise","报历链",["改对日期，删掉寒暄","写清行动，依时间排序","用标题和小结串联"],["正确、简洁","清晰、连贯","语句衔接"]],
"b14.3.2a":["channel","队网人",["经理1人＋开发5人","6×5÷2＝15","仅向经理汇报，共5条"],["5人还是6人","无向渠道15条","星形渠道5条"]],
"b14.3.2b":["field","信书队",["主动发出维护通知","按需检索操作手册","同步协商，解决冲突"],["推式","拉式","交互式"]],
"b14.5.2":["versions","信表锁",["10家都签收了","2家仍在用旧表","修复权限，复核10份新表"],["送达的证据","行动的证据","纠正后复查"]],
"b15.1.3":["field","雨水机",["只有受损可能，属纯粹风险","暴雨属于自然风险","备用设备影响波及范围"],["后果","来源","影响范围"]],
"b15.1.4":["path","机钱挡钟",["设备泡坏，损失3万","停工导致订单减少","事前投入报警设备","资金闲置，失去机会"],["直接损失","间接损失","预防与控制","无形成本"]],
"b15.4.2":["swot","车路雨",["熟悉地形，车辆老旧","公路通车，雨季塌方","旧车＋连续降雨"],["内部优劣","外部机会与威胁","组合追问"]],
"b15.5.2":["clocks","历钟箱",["下月可能断货","今天要下替代订单","库存还能顶10天"],["邻近性","紧迫性","潜伏期"]],
"b15.6.2a":["emv","算钱度",["60%×10＋40%×(−5)＝4万","确定能赚3万","比较期望值，再看承受能力"],["方案甲","方案乙","回到决策点"]],
"b15.6.2b":["tornado","机度历",["一次只调一个因素","水平条按影响从大到小排","按时次数÷总模拟次数"],["敏感性分析","龙卷风图","模拟结果"]],
"b15.7.2a":["path","奖笔队历",["确保提前交卷","增加提前交卷的概率","与伙伴共享收益","按原计划做"],["开拓","提高","分享","接受"]],
"b15.7.2b":["field","雨院网",["预警达标就转场","礼堂停电，改线上直播","直播又可能引起网络拥堵"],["触发条件","弹回计划","次生风险"]],
"b15.9.2":["path","货工钱",["到货后复核运输风险","调试风险与新增风险","比较剩余储备与风险暴露"],["已过期的风险","剩余风险","储备分析"]],
"b16.3.3":["path","问信图",["信息邀请书","报价邀请书","建议邀请书"],["RFI问能力","RFQ问价格","RFP问方案"]],
"b16.4.2":["field","图队表",["楼层遗漏会影响报价","向所有投标人正式澄清","依据事先公布的标准"],["共同澄清","公平提供信息","按标准评估"]],
"b16.5.2":["orbit","灯检签",["灯具数量与亮度","询价、评审、签约流程","核对合同、工期和函件"],["检查交付物","审计过程","管理索赔"]],
"b16.6.1a":["path","工组核",["总包协调两项工作","买方分别签约与协调","认可、资质、非主体、不得再分包"],["总承包","单项承包","分包条件"]],
"b16.6.1b":["fixed","签钱度",["成本80万，仍付100万","80＋10＝90万","成本90万，费用仍为10万"],["总价100万","费用10万","成本增加"]],
"b16.6.1c":["award","钱奖度",["100−80＝20万","20×30%＝6万","80＋10＋6＝96万"],["节约20万","卖方奖励6万","买方共付96万"]],
"b16.6.1d":["ceiling","钱度签",["120−100＝20万","10−20×30%＝4万","公式价124万，限价122万"],["先算超支","再调利润","取较小值"]],
"b16.6.1e":["formula","钟算钱",["200元/小时，另计材料费","200×30＋1000＝7000元","最高金额、期限、核实记录"],["单价约定","数量不定","边界控制"]],
"b16.6.3a":["claims","信报签",["28天内发出意向通知","再于28天内提交材料","监理收到后28天内回应"],["事件到通知","通知到报告","收件到答复"]],
"b16.6.3b":["slack","地历钱",["场地晚交3天","总时差5天，可吸收延误","另证实际损失、责任和费用"],["有事件","查影响","看证据"]],
"b17.3.2a":["grid","旗报信查",["主任，重点管理","批准人，令其满意","住户，随时告知","适时监督"],["高权力、高利益","高权力、低利益","低权力、高利益","低权力、低利益"]],
"b17.3.2b":["orbit","挡钟法圈",["有能力叫停施工","必须立刻处理","正当的通行诉求","三个维度一起判断"],["权力","紧迫性","合法性","凸显模型"]],
"b17.3.3":["path","人度锁",["职务和联系方式","夜间噪声，施工期影响大","外部干系人，注意访问权限"],["身份信息","评估信息","分类信息"]],
"b17.4.2":["engagement","店旗核",["C：反对遮挡招牌","D：支持分时施工","看样，调整围挡，再确认"],["现状","期望","填补差距"]],
"b17.6.2":["field","队查图",["会议满座，夜班无人","对照登记册和会议记录","换班访谈，核对通行图"],["只看人数","查找缺口","改变方法"]],
"b18.1.1":["field","巴度路",["谁使用、谁受影响、谁审批","按优先级选择参与方式","施工改线后，回头重查"],["识别","分析和排序","持续监督"]],
"b18.2.1":["orbit","人车队",["先留意自己的情绪","司机为什么沉默","了解顾虑，协商排班"],["自我意识和管理","社交意识","社交技能"]],
"b18.3.1":["path","历机拼",["站牌一次交，软件每月交","尺寸稳定，导航需求可变","先规划安装，小步试用软件"],["交付节奏","开发方法","混合选择"]],
"b18.4.1":["accuracy","度钟量",["估计7.35天","实际12天","10条类似线路，预计8至12天"],["精确度","准确度","区间与信心"]],
"b18.5.1a":["stream","巴钟核",["检修10分钟，共用60分钟","等签字40分钟，等交接10分钟","保留安全检查，减少等待"],["操作与等待","价值流图","改进与复查"]],
"b18.5.1b":["path","路信货环",["流程与约束","调度专注和紧急通知","车辆备件和供应商","临时加班次，班后复盘"],["过程与制约","专注与沟通","实物与采购","变更与学习"]],
"b18.6.1":["field","问车核",["“随时”究竟是多快","有网络时每10秒更新一次","查时间戳，再问实际体验"],["原话","可核实的要求","验收和价值"]],
"b18.7.1a":["lead","历工钟",["从申请到交车，4天","从开工到交车，2天","开工前等了2天"],["提前期","周期时间","队列等待"]],
"b18.7.1b":["nps","人度算",["推荐60，中立25，贬损15","分母为全部100人","净推荐值＝60−15＝45"],["三组乘客","保留总分母","净推荐值"]],
"b18.7.1c":["field","手查雨",["下载量不能反映滞留人数","调查员上车，守时率提高","雨天同时影响下载和迟到"],["虚荣指标","观察效应","因果误判"]],
"b18.8.1":["path","问巴环",["到站和发车，统一定义","新夜班的乘客从哪儿来","先试运营，边收集边调整"],["概念模糊","情景模糊","试验与反馈"]],
"b19.1.1a":["path","工锁箱",["开发过程中的工作版本","基线受变更程序控制","正式交付的成套配置"],["开发库","受控库","产品库"]],
"b19.1.1b":["rise","笔章改",["草稿从0.01起","首次评审通过，1.0","修改中1.01，再发布1.1"],["草稿","正式发布","修改与复审"]],
"b19.1.4":["field","票检核",["能退票吗，多久到账","核对软件、文档和版本","查能力，查交付构成"],["功能配置审计","物理配置审计","判断线索"]],
"b19.2.1":["orbit","问度钟",["主动提出还是被动响应","重大、重要、一般","紧急也要按授权处理"],["动因","重要程度","紧迫程度"]],
"b19.2.4":["path","报算信座",["申请完整且有必要","分析影响，交有权者审查","通知后实施，跟踪过程","验证乘客体验，更新基准"],["申请与初审","论证与审查","通知实施与监控","效果与收尾"]],
"b19.2.6":["field","钟档票",["连续5分钟失败率高于1%","验证旧版，核对新增订单","买退票复测，通知各方"],["条件与决策人","版本和数据","验收与通知"]],
"b19.3.2":["path","查环档",["查编号、批准与分发记录","收旧换新，领用人确认","按要求保留，防止误用"],["追溯","回收","归档"]],
"b20.1.3":["field","巴钟旗",["目标少等10分钟","约定测法，跟踪依赖","收尾后由运营继续测量"],["共同效益","度量与依赖","移交与保持"]],
"b20.2.3a":["path","队车历",["10人待命，需求6人","无人掌握车辆调度","培训、引才或重排优先级"],["产能","能力","调整组合"]],
"b20.2.3b":["orbit","旗组钱",["方向对吗，谁决定","资源、本领、参与者","收益和风险是否平衡"],["战略与治理","产能和能力、干系人","价值和风险"]],
"b20.3.3":["field","书工检",["保留方法和适用条件","带新人，定人复核","到另一条线路检验成效"],["方法和知识","人才和治理","验证成效"]],
"b20.3.4":["rise","人组环",["个人经验到项目稳定","组织标准到量化管理","持续优化"],["一级和二级","三级和四级","五级"]],
"b20.4.2a":["cpk","量度算",["距上限8，距下限12","3σ＝3×2＝6毫升","Cpk＝8÷6≈1.33"],["较近的规格边界","三倍标准差","过程能力指数"]],
"b20.4.2b":["ucl","钟度险",["两班工具不同，先分开","白班均值10，标准差1","10±3×1，得到7和13"],["分层","单值示意","控制界限"]],
"b20.4.2c":["orbit","度查检",["负相关，r＝−0.9","是否受工作年限影响","检查残差，再用新数据验证"],["读相关系数","检查隐藏因素","验证模型"]],
"b20.4.3":["formula","度历旗",["820÷1000＝82%","已完成部分固定为12天","仅模拟剩余工作，再决策"],["先估概率","替换实绩","重算决策"]],
"b20.5.1":["path","机队检环",["管好产品与交付","安排工作，培养团队","支持分析和决策","持续改进过程"],["行动","管理","使能","提高"]],
"b20.5.2a":["tolerance","钱险旗",["10万预算，容许超出0.5万","预计11万，超过10.5万","及时上报，复核商业理由"],["分阶段授权","预测越界","持续业务验证"]],
"b20.5.2b":["orbit","问历组",["商业论证、组织、质量等","从准备、启动到项目收尾","委员会作关键决策"],["主题问什么","流程何时做","贯穿的指导"]],
"b21.1.1":["interest","钱环度",["8000＋400×2＝8800元","8000×1.05×1.05＝8820元","400×5%＝20元"],["单利计算","复利计算","相差20元"]],
"b21.1.2a":["payback","历钱度",["100−66＝34万","1＋34÷60.5≈1.56年","1＋40÷50＝1.8年"],["第一年还差34万","静态约1.56年","动态1.8年"]],
"b21.1.2b":["npvr","钟钱算",["55÷1.1＝50万","50＋50＝100万","10÷100＝10%"],["投资也要折现","投资现值＝100万","净现值率＝10%"]],
"b21.1.2c":["irr","度算旗",["15%时3万，20%时−3万","区间中点，约17.5%","使净现值为0的折现率"],["一正一负","插值估算","定义"]],
"b21.1.2d":["pw","机钱度",["效果与寿命相同","甲：30＋11÷1.1＝40万","乙：41万，选择甲"],["前提相同","费用现值","费用取小"]],
"b21.2.1a":["feasible","量图旗",["先画两条资源边界","满足全部制约的区域","找到最优顶点"],["画出边界","确定可行域","平移目标线"]],
"b21.2.1b":["optimal","算机钱",["x＋2y＝10","3x＋y＝15","x＝4，y＝3，收益25"],["复核10小时","机时15小时","比较利润"]],
"b21.2.2a":["cycle","货货钱",["第一仓到甲−1，到乙＋1","第二仓到甲＋1，到乙−1","3＋2−1−8＝−4元"],["一加一减","另一行补回","四格合计"]],
"b21.2.2b":["potential","量表算",["第一仓0，第二仓5","甲馆−3，乙馆3","0−3−1＝−4，无正检验数"],["确定位势","空格检验","判断最优"]],
"b21.2.3a":["reduce","人表度",["每人每岗各分配一次","4、1、3各减1","每列也恰好选择一次"],["一人一岗","行缩减","列缩减"]],
"b21.2.3b":["assign","组表算",["不能让两人同选一岗","覆盖全部零，调整未覆盖格","回原表累计耗时"],["独立零","调整矩阵","回原表"]],
"b21.2.4":["dynamic","钱度查",["一份投丙得5，两份投乙得8","三种总收益8、9、6","甲一份，丙一份，收益9"],["先看乙丙","轮到甲","反查决策"]],
"b21.2.5a":["shortest","地路旗",["经乙4＋6＝10","经丙5＋3＝8","非负边，最小候选距离可确定"],["候选距离","更新标号","确定标号"]],
"b21.2.5b":["tree","网算查",["从低到高，选边不成圈","4点3边，2＋3＋4＝9","也可逐圈删掉最贵边"],["避圈","边数检查","破圈"]],
"b21.2.6":["saddle","表度对",["第一行最小值2","第二列最大值2","一边保底，一边封顶"],["固定一行","固定一列","两个界重合"]],
"b21.2.7a":["regret","钱度核",["40−20＝20","100−80＝20","比较最大悔值，选乙"],["同一市场状态","另一个状态","大中取小"]],
"b21.2.7b":["choose","旗挡度",["乐观准则，选丙","悲观准则，选甲","等可能准则，选乙"],["乐观","悲观","等可能"]],
"b22.1.2":["path","册旗历",["为什么存在","想成为什么","今年新增20个服务点"],["使命","愿景","目标"]],
"b22.1.4":["field","车雨查",["10辆书车","雨天能按时调拨吗","查服务记录，再决定是否买车"],["资源清单","能力验证","确认差距"]],
"b22.2.3":["path","旗度查问",["统一目标，分解职责","选指标，定目标","跟踪指导，评价表现","给出改进办法，反馈本人"],["统一目标和职责","指标和目标值","指导和评价","分析和反馈"]],
"b22.2.4a":["rise","书箱人钱",["掌握分拣方法","每箱处理更快","读者满意度提高","单位配送成本下降"],["学习与成长","内部运营","客户","财务"]],
"b22.2.4b":["field","书队签",["平时记录，减少近因偏差","向不同观察者取证","反馈依据，保留申诉机会"],["关键事件","多方评价","核对事实"]],
"b22.3.2":["path","问网钟",["先问跨馆借书哪里慢","统一编号，调整职责与流程","比较实际等待时间"],["驱动和准备","策划和实施","评价和改进"]],
"b23.1.3":["formula","工人组",["2000÷100＝20人","18−2＋1＝17人","缺口3人，先核技能"],["需求预测","供给预测","缺口和对策"]],
"b23.1.5":["rise","奖书工核",["课后满意吗","能独立排故吗","回到岗位会用吗","返修率下降了吗"],["反应","学习","行为","结果"]],
"b23.1.6":["salary","钱量度",["7000−6000＝1000元","同级范围5500～6500元","先确定比较对象"],["级差","幅度","横向与纵向"]],
"b23.2.4":["orbit","钟工历",["2小时到达的兑现率","每人每天完成几单","订单翻倍，能否及时调整"],["效果","效率","弹性"]],
"b23.3.2":["field","笔检环",["新方法按机型分类","核对安全步骤再入库","收集反馈，变更后及时更新"],["创造和分类","审计与储存","分享和更新"]],
"b23.3.3":["path","人笔图工",["社会化，跟师傅做","外化，写成口诀","组合化，知识汇成流程图","内化，反复练习"],["跟着做","说出来","整理起来","练成习惯"]],
"b23.4.3a":["consumer","照钱店饼",["复杂型","减少失调型","习惯型","寻求多样化"],["高介入、差异大","高介入、差异小","低介入、差异小","低介入、差异大"]],
"b23.4.3b":["path","货签机",["规格、数量、条件不变","改规格，重新商议价格","第一次买检测设备"],["直接重购","调整重购","新购"]],
"b23.4.4":["rise","问奖钱",["听过名字，知道服务","喜欢服务，比较后偏爱","相信适合自己，最终下单"],["知晓和了解","喜爱和偏好","信服和购买"]],
"b24.1.1":["path","签查法",["尝试达成补充协议","查合同条款或交易习惯","原则由履行义务方负担"],["先补充","再查约定和习惯","再用法定规则"]],
"b24.1.2":["field","钟组笔",["截止收标的同一时间公开开标","按事先确定的标准与方法","主持开标，评审投标文件"],["招标人主持开标","评标委员会评审","抓题干动词"]],
"b24.1.3":["path","院表检",["公立事业单位用财政性资金租赁","集中采购目录内或限额标准以上","先看范围，再选采购方式"],["主体与资金","目录或限额","分开判断"]],
"b24.1.4":["field","扫工图",["图像处理方法","产品形状、构造等技术方案","造型与图案的美感"],["发明","实用新型","外观设计"]],
"b24.1.5":["orbit","机签锁",["收到文件不等于取得全部权利","查权属、使用与再许可范围","第三方组件单独核对"],["区分载体与权利","查合同","查外部许可"]],
"b24.1.6":["field","组校问",["成员使用，表明成员身份","组织控制，证明特定品质","先看使用者，再看证明对象"],["集体商标","证明商标","判别线索"]],
"b24.1.7":["path","队盾检",["明确外包双方职责","监测、报告、处置和记录","检查巡检表、处置单、演练记录"],["明确责任","落实制度","核对证据"]],
"b24.1.8":["field","报锁档",["纸质名单也包含数据","从收集到销毁都要保护","按类别和敏感程度规范领取"],["数据载体","数据处理","分类分级"]],
"b24.2.1a":["std","机网查",["GB/T·8566","GB/T·22032","软件还是整个系统"],["软件过程","系统过程","锁定对象"]],
"b24.2.1b":["path","机网盾工",["功能适合性、性能效率","兼容性、易用性","可靠性、信息安全性","维护性、可移植性"],["能用、快吗","合得来、易用吗","可靠吗、安全吗","好维护、好迁移吗"]],
"b24.2.1c":["std","人机数",["GB/T·25000.22","GB/T·25000.23","GB/T·25000.24"],["对象是人","对象是产品","对象是数据"]],
"b24.2.2a":["std","书网链",["GB/T·33745","GB/T·33474","GB/T·35319"],["统一名词","看整体架构","查接口"]],
"b24.2.2b":["std","云量检",["GB/T·37734、37740","GB/T·37735","GB/T·37738"],["采购与迁移","计量","质量评价"]],
"b24.2.3":["std","表度人",["GB/T·29264","GB/T·33850","GB/T·37696"],["服务分类","质量评价","人员能力"]],
"b25a":["field","钱组档",["与候选方有直接经济利益","主动申明，依规回避","注意保密，留痕备查"],["识别利益冲突","主动披露","留存记录"]],
"b25b":["path","度报查",["实际60%，另20%属于预测","如实报告，提出纠正措施","纠错后核查受影响的决策"],["区分事实和预测","报告与纠正","后续跟踪"]],
"b26.1a":["english","机手钟",["一套排队系统","顾客开始在线预约","等候时长减少一半"],["Deliverable","Outcome","Benefit"]],
"b26.1b":["english","笔章工",["提交请求，尚未决定","批准请求，取得依据","落实已获批的变更"],["Submit","Approve","Implement"]],
"b26.2a":["english","量度算",["100×(1＋10%)＝110份","终值为120份","从80%到90%，上升10个百分点"],["Increasedby","Increasedto","Percentagepoints"]],
"b26.2b":["english","检问钱",["必须或建议","可能，未必发生","未必如此，仍有可能"],["Must／Should","May","Notnecessarily"]],
"z21.1.1e1":["orbit","温表检",["和已知温度比较","上午的记录缺了两小时","用原始读数重新计算"],["校准","完整","验证"]],
"z21.1.3e1":["path","网厂院法",["基础设施、数据、创新","数字产业与产业数字化","数字社会、政府、民生","国际合作与数字化发展治理"],["打基础","看产业","看服务","看全局"]],
"z21.2.3e1":["path","车网云",["采集车速和位置","把记录送往平台","多车汇集，结合路段分析"],["端","管","云"]],
"z21.3.1e1":["field","网水量",["接入与维护","湿度低时才浇水","水耗、产量和质量"],["能连接","能用上","能受益"]],
"z21.3.3e1":["path","箱票锁",["谁发的，什么时候","串起寄件、中转和签收","只用争议处理所需信息"],["发货记录","核对单号","保护信息"]],
"z21.4.4e1":["rise","网签法光",["接入、物流和支付","申请入驻要多少手续","发生争议如何处理","保护原创设计"],["支撑体系","市场准入","市场规则","创新环境"]],
"z21.5.2e1":["field","钟光链",["空间虚拟，时间真实","用户离线后世界仍会运行","用户、网络与设备持续连接"],["时空性","独立性","连接性"]],
"z22.1.1e1":["field","机表改",["设备采集并输出","给出处理规则","纸质手册也能属于软件文档"],["硬件","程序","文档"]],
"z22.1.3e1":["path","机档链",["直接连接主机","网络上交付文件","网络上交付块设备"],["DAS","NAS","SAN"]],
"z22.1.3e2":["field","表算数",["一行记录一笔交易","按日合计，失去单笔细节","明细留在关系库，聚合另存"],["明细","汇总","混合存储"]],
"z22.1.5e1":["orbit","票数算",["访问高峰与数据增长不同步","计算与存储解耦","看响应时间和资源利用率"],["需求不同","分开调整","找到瓶颈"]],
"z22.2.6e1":["field","车感人",["操作会改变环境","视觉、听觉、触觉一起工作","行人按内部规则行动"],["交互性","多感知性","自主性"]],
"z23.1.1e1":["path","院组档",["确定方向、价值与资源","明确职责和衡量方式","提供服务，反馈真实数据"],["最高管理层","执行管理层","业务与服务执行层"]],
"z23.1.4e1":["field","店盾量",["先问业务最看重什么","哪些要求必须满足","规模、技术角色及采用方式"],["战略与目标","风险与合规","组织与技术"]],
"z23.2.2e1":["path","链查表",["对齐发票号、日期、金额","标出重复与异常组合","定位异常，回查原始凭证"],["多源融合","智能分析","可视化"]],
"z23.2.3e1":["orbit","印钱查",["检查授权流程的执行","核对金额和真实交易","拿整改后的样本再查"],["符合性测试","实质性测试","后续审计"]],
"z24.1.1e1":["rise","人机度",["人员、技术、流程、数据","让系统各部分配合","明确目标并检查绩效"],["四个要素","系统层","管理层"]],
"z24.1.2e1":["field","货组脑",["夜间收货和验货","值班安排与审批权限","库存能否同步更新"],["任务","人员与结构","信息与控制"]],
"z24.1.3e1":["path","地网工",["硬件、软件、网络、数据","内容、人员、位置","架构定需求，设计落配置"],["对象","三个视角","两个层次"]],
"z25.1.2e1":["path","人票路链",["旅客与外部支付系统","退票是目标，按钮是操作","主线与逾期分支","整理用例之间的关系"],["找参与者","合并需求","细化用例","调整模型"]],
"z25.2.5e1":["path","人锁查",["核对操作者身份","根据职责限制访问","留存并核查操作记录"],["身份认证","存取控制","审计"]],
"z25.3.1e1":["rise","网数链",["能接入、能通信","名称与编码要对应","订单、扣库存和补货"],["技术环境","数据集成","应用协作"]],
"z25.3.2e1":["field","网量查",["最远工位能否接入","高峰时的吞吐和延迟","访客与业务网络分开验证"],["覆盖","容量","隔离"]],
"z25.3.4e1":["path","脑网工",["接住程序的请求","把参数送到远端","转交组件，带回结果"],["本地代理","远程调用","远端存根"]],
"z25.4.1e1":["path","险检查",["风险决定要求","施工材料保护和现场测试","监测、检查与维护"],["建设前","建设中","投运后"]],
"z25.4.3e1":["orbit","组管盾",["使用方、建设方与服务方","定范围、责任和例外","机房、系统、网络与数据"],["共同协商","策略与落实","多层保护"]],
"z26.2.1e1":["field","桥历旗",["选址、地质和干系人不同","施工结束，桥仍可继续使用","完成、不可达或资源终止"],["独特性","临时性","结束条件"]],
"z26.2.2e1":["orbit","历钱检",["开馆日期提前","加派人手要多花钱","不能随手删掉验收测试"],["进度","资源与成本","质量与风险"]],
"z26.2.4e1":["path","卡链算车",["交付读卡设备","跨项目实现换乘优惠","按战略分配投资","每天持续结算"],["项目","项目集","项目组合","运营"]],
"z26.2.7e1":["path","手工历",["从构想到退出","上线、升级与迁移","产品路线与用户反馈"],["一个产品","多个项目","长期责任"]],
"z26.3.1e1":["field","组旗管",["专业队伍与人员安排","协调资源实现交付目标","稳定持续的业务运行"],["职能经理","项目经理","运营经理"]],
"z26.3.2e1":["orbit","组历网",["了解关键任务","协调共享资源和优先级","跟踪专业与行业变化"],["项目内","组织内","组织外"]],
"z26.4.3e1":["path","章历工查签",["授权开始","明确工作与安排","安排人手把事做成","同步检查和纠偏","确认并结束"],["启动","规划","执行","监控","收尾"]],
"z26.4.6e1":["rise","机钟量旗",["自助借书机","更多读者能自主办理","平均等候从15分钟降到5分钟","结合目标与代价来衡量"],["产出","成果","效益","价值"]],
"z27.2.2e1":["path","水表档",["关键条件可先验证","估周期、投入与主要成本","进一步论证并比较方案"],["辅助研究","初步研究","详细研究"]],
"z28.1.3e1":["field","表链人",["收集记录、分析进度","画出共同阻塞点","演示后请接手人操作"],["信息系统","可视化","知识传递"]],
"z28.1.4e1":["orbit","书旗历",["怎样量、谁更新","获批的比较依据","当前进度计划"],["管理计划","进度基准","项目文件"]],
"z28.2.1e1":["path","章表工查签",["制定项目章程","制订项目管理计划","指导工作、管理知识","监控工作、整体变更控制","结束项目或阶段"],["启动","规划","执行","监控","收尾"]],
"z28.2.2e1":["field","期签度",["交付日与效益核验日","谁记录，谁核验","按面积和相似天气比较"],["确定时间","明确责任","规定口径"]],
"z28.2.3e1":["path","工组签",["权限内的实现细节","影响共用接口","影响合同承诺"],["团队决定","跨组协调","正式授权"]],
"z29.1.1e1":["field","机书检",["速度、兼容性与功能","安装、迁移、培训","查协议和获批范围文件"],["产品能力","项目工作","回查边界"]],
"z29.1.2e1":["path","问量档",["排队超过十分钟","增加设备或简化操作","交给运营方复查效益"],["发现需要","比较方案","持续追踪"]],
"z29.2.1e1":["path","笔档拼签",["记录提出者与用途","本期承诺十二条","按交付物分解","正式接受与偏差管理"],["收集需求","定义范围","创建WBS","确认与控制"]],
"z29.2.2e1":["orbit","表人签",["检查来源和适用条件","谁来签，谁能拒收","记录意见和处理办法"],["需求复用","确认权限","变更控制"]],
"z29.2.3e1":["path","表拼检改",["重新选定需求","细化本轮范围","邀请客户代表检查","调整后续事项与顺序"],["本轮目标","分解工作","展示增量","收集反馈"]],
"z29.7.3e1":["path","检档签",["对照技术标准","核实的可交付成果","验收的可交付成果"],["技术核查","核实成果","正式接受"]],
"z210.1.1e1":["field","旗历链",["只标关键日期","看各项工作起止","看前后依赖关系"],["里程碑图","横道图","网络图"]],
"z210.1.2e1":["path","表工开",["同一时间最多两件","两件都在做，暂不拉取","释放容量，再领下一件"],["在制品上限","先疏通","按需拉动"]],
"z210.2.1e1":["path","笔链历查",["按小时排，列出工序","先后关系和持续时间","九点开工，十三点结束","查偏差，再作预测"],["定规则、列活动","排序、估时","制订进度计划","控制进度"]],
"z210.2.2e1":["field","车人历",["两台吊车就位","持证操作员仅一名","人和设备都能到场"],["数量","技能","资源日历"]],
"z210.2.3e1":["path","旗环签",["开学前通过审核","分轮试用，细化近期","冻结送审版本"],["固定节点","滚动安排","接口检查"]],
"z210.5.2e1":["field","厂法标",["团队外的供电单位","法规约束不能省","内外与强制性分开看"],["来源","性质","两个维度"]],
"z211.1.1e1":["path","笔货钱",["四月下单","按约定口径记录实际发生","六月付款"],["作出承诺","确认成本","现金支付"]],
"z211.1.3e1":["path","表量钟",["计划第二周四万，第三周六万","五万在区间正中","挣得进度二点五周"],["找区间","找比例","看时间差"]],
"z211.2.1e1":["path","书算签查",["哪类费用能报","每趟车预计三百元","两趟合计六百元","核实费用与完成的工作"],["规划成本管理","估算成本","制定预算","控制成本"]],
"z211.2.2e1":["field","档表链",["按楼层登记","按供应商记账","同一工作、同一时点"],["进度记录","成本归集","统一编码"]],
"z211.2.3e1":["path","钱组改",["只够再做一轮","退票优先于头像","考虑置换，核对承诺"],["资金边界","价值排序","范围协商"]],
"z212.1.4e1":["path","表工量改",["记录错取次数","在一排柜子上试点","比较同等取件量","有效则推广，继续改进"],["计划","执行","检查","处理"]],
"z212.2.1e1":["field","书工检",["定响应时间与测法","改进开发过程","检验实际结果"],["规划质量管理","管理质量","控制质量"]],
"z212.2.2e1":["path","检组环",["适用标准与检测条件","供应商与用户联合评审","试点有效后决定推广"],["核对要求","邀请参与","确定改进范围"]],
"z212.2.3e1":["path","机链环",["先打通一本书的借还","扫码、登记、更新馆藏","按反馈调整下一批"],["小批量","完整路径","回顾检验"]],
"z213.1.2e1":["path","标组管",["说清结果与边界","团队自己安排分工","跨部门协调与支持"],["约定目标","自主协作","排除障碍"]],
"z213.2.1e1":["path","书组工检",["需要什么，多少，何时用","落实人员与设备","训练提升，跟踪表现","核对实物与使用情况"],["规划与估算","获取资源","建设与管理团队","控制资源"]],
"z213.2.2e1":["field","工人期",["校准证书是否有效","有资质的操作员","纳入计划并落实责任"],["设备状态","人员资质","获取与归还"]],
"z213.2.3e1":["path","人组检",["只有一人掌握关键技能","轮流操作，及时纠正","独立完成并记录要点"],["识别瓶颈","结对练习","验证传递"]],
"z214.1.1e1":["path","机问检",["演示操作过程","请接收方复述或操作","修正后再核实"],["选择媒介","引导反馈","验证理解"]],
"z214.1.3e1":["field","邮签笔",["对外沟通","正式沟通","书面沟通"],["按边界","按程序","按形式"]],
"z214.1.5e1":["path","组章档",["收集建议和分歧","按权限和流程处理","正式记录并通知相关方"],["快速交流","正式决策","记录结论"]],
"z214.2.1e1":["path","表邮查",["定义触发条件和接收人","按约定发出通知","看信息需要是否满足"],["规划沟通管理","管理沟通","监督沟通"]],
"z214.2.2e1":["field","地钟档",["交付的定义一致吗","写明时区与截止时刻","双方可查，留存记录"],["文化与语言","时区与日历","工具与权限"]],
"z214.2.3e1":["path","表人度",["标出原因与等待时长","找到有权答复的人","比较处理前后的等待时间"],["看见阻塞","协同解决","看实际效果"]],
"z215.1.1e1":["path","货链量",["某批设备可能晚到","把相关性和其他不确定性算进来","预测范围与实现把握"],["单个风险","整体风险","看目标"]],
"z215.1.2e1":["field","组钱改",["承受能力因人而异","统计规律不等于单次必然","措施能改变后果"],["相对性","随机性","可变性"]],
"z215.1.3e1":["field","雨险路",["自然力引起","只有损失或无损失","人员疏忽属于人为因素"],["按来源","按后果","辨别维度"]],
"z215.1.5e1":["path","度检盾",["已知区间，实际值会波动","缺少足够认识","留出余量与恢复能力"],["变异性","模糊性","韧性"]],
"z215.2.1e1":["path","表算盾工查",["约定规则，发现停电风险","排优先级，估总体影响","选择措施","购买、安装","演练验证有效性"],["规划与识别","定性与定量","规划应对","实施应对","监督风险"]],
"z215.2.2e1":["field","钟链险",["窗口只有两天","联动收费、药房等系统","业务中断后果严重"],["规模","复杂性","重要性"]],
"z215.2.3e1":["path","表度组",["优先验证关键假设","观察指标与触发条件","带着结果重新排序"],["迭代前","迭代中","评审后"]],
"z215.10e1":["field","表度检",["本周第一，下周第三","概率与后果仍未降低","看数据和处理结果"],["相对名次","绝对水平","复查措施"]],
"z216.1.1e1":["path","院厂工",["博物馆买，服务商卖","服务商买，设备商卖","交付责任与设备责任"],["看第一份协议","看第二份协议","分别判断义务"]],
"z216.1.2e1":["path","表工检",["相同样品和判定规则","速度和返工率都要量","计入返工后的有效产量"],["统一条件","实测表现","依据规则选择"]],
"z216.2.1e1":["path","量签检",["自制或外购与采购策略","评审、选择与签约","检查履约，完成关闭"],["规划采购管理","实施采购","控制采购"]],
"z216.2.2e1":["field","链历管",["统一规格和交付节点","现场计划倒推到货时间","明确谁协调、谁验收"],["多卖方接口","运输与地点","治理与职责"]],
"z216.2.3e1":["path","书档签",["明确稳定的通用约定","约定本次交付物和验收","核对费用与获批条件"],["主体协议","本轮附件","变更程序"]],
"z216.4.1e1":["path","书档报",["采购工作说明书","事先确定的选择标准","建议书与证明材料"],["买方要求","评审依据","卖方回应"]],
"z216.6.2e1":["field","图锁法",["写清归属、许可和用途","未公开材料的保护","后果及处理途径"],["成果权属","保密条款","违约与争议"]],
"z217.1.1e1":["path","人工档",["章程前后就开始","施工引入新影响","持续识别与调整安排"],["启动识别","阶段变化","及时更新"]],
"z217.1.2e1":["path","问组量",["沿使用过程识别人群","当场模拟使用过程","观察改善和新代价"],["扩大范围","共同设计","衡量价值"]],
"z217.2.1e1":["path","查表人度",["识别干系人","规划干系人参与","管理干系人参与","监督干系人参与"],["启动","规划","执行","监控"]],
"z217.2.2e1":["field","组链邮",["让不同群体都能发言","协调相互影响的诉求","保留合适的反馈渠道"],["考虑差异","关系复杂性","工具选择"]],
"z217.2.3e1":["path","手组检",["先让真实使用者操作","一起定位操作障碍","更新待办，下轮验证"],["展示可用增量","即时协作","反馈回流"]],
"z219.1.2e1":["field","管档笔",["界定范围与职责","建库并维护版本","调查并说明差异"],["配置经理","配置管理员","配置项负责人"]],
"z219.1.3e1":["path","期锁检",["确定管理对象和要求","备份、权限和培训","试恢复并查关联记录"],["制定方针","落实保障","核验完整性"]],
"z219.2.2e1":["path","书查改",["先查已批准的要求","区分遗漏与新要求","纠正缺陷也要遵循流程"],["比对基准","查明差异","按流程处置"]],
"z219.2.3e1":["orbit","笔人章",["写明理由、方案和影响","项目经理协调各方","专业建议和审批权限"],["提交申请","组织评估","审查决定"]],
"z219.2.5e1":["field","钱历签",["追查节省的来源","比较延误和可用时差","综合评估、审批、跟踪"],["成本偏差","进度影响","合同控制"]],
"z219.3.1e1":["rise","笔书组印",["小型自用程序","专用程序，补齐使用说明","多人协作的工作文档","关键或普遍发行的软件"],["一级","二级","三级","四级"]],
"z220.1.1e1":["path","厂链旗",["场地和人员共用","多个组件需要协调","减少浪费"],["表面联系","实质依赖","共同效益"]],
"z220.1.2e1":["field","工组章",["列出需求和约束","统筹次序并保护效益","超出权限及时升级"],["组件经理","项目集经理","治理支持"]],
"z220.1.3e1":["orbit","旗钱人章环",["是否支持组织目标","谁跟踪剩饭量","听谁的意见","谁有权决定","定义、交付、收尾"],["战略一致性","效益管理","干系人参与","治理","生命周期"]],
"z220.2.1e1":["field","钱旗改",["投资上限一百万元","先排除超预算的搭配","条件改变，重新比较"],["限定条件","比较方案","动态平衡"]],
"z220.2.2e1":["path","表查签",["统一方法和信息","汇总并提出建议","按授权决定"],["管理办公室","组合经理","治理机构"]],
"z220.3.1e1":["path","旗度改",["缩短启动时间","找出现状与目标的差距","选做法、试点、复测"],["明确目标","成熟度评估","实践改进"]],
"z220.3.2e1":["field","钱算期",["初始投入十二万元","每年真正少付八万元","十二除以六"],["投入","收益","回收期"]],
"z220.4.1e1":["rise","度量检",["约百分之六十八","约百分之九十五","约百分之九十九点七三"],["一个标准差","两个标准差","三个标准差"]],
"z222.1.1e1":["field","店量标",["开分店、维持或收缩","成本领先与差异化","集中化"],["发展方向","竞争方式","聚焦市场"]],
"z222.1.3e1":["orbit","书厂盾险",["强项抓机会","借机会补短板","用强项化解威胁","减弱点、避威胁"],["优势与机会","劣势与机会","优势与威胁","劣势与威胁"]],
"z222.1.5e1":["path","问查改",["回访未续订家庭","按阅读能力推荐","更新评价与培训"],["验证假设","试点改进","配套能力"]],
"z222.2.1e1":["field","度旗量",["准时送达率","达到九成算合格","本月争取百分之九十五"],["指标","评价标准","商定目标"]],
"z222.2.2e1":["field","笔信人",["本人现场观察","他人反馈或系统记录","讨论如何推广有效行为"],["观察记录","收集信息","沟通辅导"]],
"z222.2.5e1":["path","表问旗",["事实对照目标","听员工讲困难","明确行动和支持"],["通报结果","分析原因","商定计划"]],
"z222.2.6e1":["orbit","奖人书改",["认可贡献","长期表现与岗位匹配","弥补能力差距","跟踪工作方法"],["激励","人事安排","培训开发","绩效改进"]],
"z222.3.1e1":["orbit","脑人书组",["推荐能力","目标读者和需求","订阅服务","分工、授权和资源"],["技术战略","市场战略","产品战略","组织架构创新"]],
"z223.1.1e1":["orbit","表人盾书度",["预测任务与人员需求","选对人","安全和福利","指导和培训","检验行为和结果"],["规划","招聘","维护","提升","评价"]],
"z223.1.2e1":["field","工开人",["同一层次增加任务","增加控制和决策责任","权责与工作负荷匹配"],["工作广度","工作深度","设计检查"]],
"z223.1.4e1":["field","表问笔",["相同问题和评分规则","围绕经历自由追问","固定提纲加灵活追问"],["结构化","非结构化","半结构化"]],
"z223.1.7e1":["path","笔人书",["写出意愿与能力","核对能力并安排实践","提供路径和机会信息"],["员工","管理者","组织"]],
"z223.2.1e1":["path","箱工链签人",["零件、工单与人员","检查、换件、测试","上一步决定下一步","修复并通过测试","食物重新得到冷藏"],["输入资源","活动","相互作用","输出结果","客户与价值"]],
"z223.2.2e1":["field","人旗链",["岗位职责汇成流程","业务模型逐层分解","发现无人接手的工作"],["自下而上","自上而下","对照核验"]],
"z223.2.3e1":["field","查人档",["发现偏差并反馈","对整体结果负责","系统、制度与监控"],["流程助手","流程管理者","执行保障"]],
"z223.2.5e1":["field","信度旗",["客户投诉","指标与标杆有差距","业务模式调整"],["问题导向","绩效导向","变革导向"]],
"z223.3.1e1":["path","问书度",["从重复故障出发","把知识用到现场","比较独立解决率"],["业务驱动","形成流程","衡量效果"]],
"z223.3.4e1":["path","标箱书网环",["缩短查找时间","按设备和故障分类","去重、排错","关联、索引和检索","授权使用与维护"],["明确目标","建立框架","净化去冗","知识整序","实施联网"]],
"z223.3.4e2":["field","信手改",["经验到达接收者","能在新情境下判断","现场检验，反馈修正"],["传输","吸收","应用"]],
"z223.3.5e1":["orbit","组箱钟厂",["谁来参与","需要交流什么","赶在定型之前","能协作、有条件验证"],["主体","客体","时间","环境"]],
"z223.3.6e1":["field","人书组",["特定领域知识差异","能力、意愿和激励","学习基础、意愿和环境"],["势能差","推力","拉力"]],
"z223.4.1e1":["path","水茶钱",["感到缺乏","想要特定的东西","有购买能力的欲望"],["需要","欲望","需求"]],
"z223.4.2e1":["orbit","店车表钱",["经销门店","仓储和运输","调查和广告","融资和保险"],["转售商","实体分销组织","营销服务机构","金融中介"]],
"z224.1.4e1":["path","照期查",["产品局部的美感设计","申请日前","国内外都要查"],["识别对象","核对时间","核对地域"]],
"z224.2.3e1":["path","签钟档",["明确服务对象与指标","起点、终点、责任方","用记录核对协议"],["约定级别","统一口径","评价履约"]]
};

/* Topic boards. Highlight keys are actual recorded sentence onsets in the chapter mix. */
const pointHues=[OCEAN,SEA,'#8558bd','#b86525','#285c8c','#386edd'];
function pointView(){
 let id=part.ref,notes=part.m;
 let [kind,icons,lines,keys]=part.storyboard||pointmap[id]||['field',recipe().icons.join?recipe().icons.join(''):recipe().icons,notes,notes];
 let t=part.marks.map(k=>(k-part.a)/1000),size=notes.length;
 let pieces=notes.map((b,i)=>{
   let j=keys.indexOf(b),a=t[i],fin=t[i+1]??span;
   let q=ramp(secs,a,fin),early=secs+.065>=a,live=early&&secs+.065<fin;
   const g=icons[mx(0,j)]||semantic(b,'图'),k=pointHues[(j<0?i:j)%pointHues.length];
   return {b,a,end:fin,g,info:lines[j]||'',i,j,early,q,live,k,show:plus(a-.14,.46),val:clamp((secs-a)*2.5)}
 });
 let hot=pieces.filter(x=>x.early).at(-1)||pieces[0];
 if(!hot)return;
 const n0=hot.i;
 resultHeader(part.h,part.storyboard?'难点加讲':'要点精讲');
 if(part.storyboard){for(let a of pieces)if(!glyphMap[a.g])a.g=semantic(a.b+a.info,['查','表','签','图','钟'][a.i]||'图');return advancedPoint(kind,hot,pieces)}
 if(typeof movePoint==='function'&&movePoint(hot,pieces))return;
 if(typeof worked==='function'&&worked(kind,hot,pieces))return;
 if(typeof corePoints==='function'&&corePoints(kind,hot,pieces))return;
 if(kind==='path'||kind==='rise')return ptPath(hot,pieces,kind==='rise');
 if(kind==='orbit'||kind==='field')return ptOffice(hot,pieces,kind);
 if(kind==='formula')return ptEquation(hot,pieces);
 return ptOffice(hot,pieces,'field');
}
function ptPath({i,q},cells,lift=false){
 let n=cells.length,gap=mn(1127/n,397),base=529;
 for(let a of cells){
  let x=640+gap*(a.i-(n-1)*.5),u=a.i===i,hue=a.k;
  let y=lift?(base-54-(a.i+1)*(163/n)):302;
  if(lift){
   let lineY=base-23-(base-y-23)*(.11+.89*a.show);
   box(x-gap/2+7,lineY,gap-14,base-lineY,11,a.early?a.k:pl[1]);
   if(a.early){ftext(a.b,x,lineY+31,28,W,true,'center',gap-38)}
   else ftext('0'+(a.i+1),x,base-17,23,MUTE);
   y=lineY-130;
  }else if(a.i<n-1){
   let r=mn(65,gap*.214);
   let k2=clamp((q-.57)/.34);
   let fr=x+r+13,to=x+gap-r-13;
   dash(fr,y,to,y,pl[3],4,[7,9],-28*secs);
   if(a.early)arrow(fr,y,to,y,hue,5,12,u?k2:1);
   if(u&&k2>0)disk(mix(fr,to,k2),y,7,GOLD)
  }
  if(!a.early){
   if(!lift){
    disk(x,y,51,W);ftext('0'+(a.i+1),x,y,28,'#7e8fae');
    line(x-29,y+125,x+29,y+125,pl[3],6)
   }
   continue
  }
  let anim=pop(ramp(secs,a.a-.09,a.a+.59)),k=mn(74,gap*.243);
  let fy=y+(1-anim)*16+hover(.67,a.i)*2;
  local(x,fy,()=>{
    if(!lift){disk(0,0,k+6,u?hue:pl[3]);disk(0,0,k,W)}
    glyph(a.g,0,0,lift?.78:mn(.94,k/75),a.k);
    if(u)glint(k-30,-k*.79,a.show*1.12,13);
  },(.78+.22*anim)*(u?1.05:.95),0,a.show);
  if(lift)para(a.info,x,y+83,gap-17,24,2,INK);
  else{
   let yy=y+127;
   label(a.b,x,yy,u?hue:W,u?W:hue,26,gap-10,13,17);
   para(a.info,x,yy+68,gap-15,26,2,INK)
  }
 }
}
function ptOffice(hot,cells,kind){
 let {i,j,k,g,b,info,q,a,show}=hot,n=cells.length;
 let flip=kind==='orbit',x=flip?859:404,rail=flip?249:1021;
 let dy=mn(107,364/n);
 for(let c of cells){
   let y=364+dy*(c.i-(n-1)*.5),active=c.i===i;
   if(c.i<n-1)dash(rail-165,y+18,rail-165,y+dy-17,c.i<i?c.k:pl[3],3,[5,8],secs*-28)
   let u=active?out(ramp(secs,c.a-.124,c.a+.245)):1;
   box(rail-132,y-dy*.4,331,dy*.8,14,active?NIGHT:c.early?W:'#ffffff76');
   if(c.i<i){disk(rail-165,y,20,c.k);tick(rail-165,y,19,W)}
   else chipNum(c.i+1,rail-165,y,active?24:19,active?GOLD:pl[1],active?INK:MUTE);
   if(c.early){
    ftext(c.b,rail+32,y+7*(1-u),active?28:25,active?W:STEEL,true,'center',298);
    if(active)box(rail-108,y+dy*.383,278*q,4,2,TEAL)
   }else{
    for(let f=-1;f<=1;f++)disk(rail+28+f*17,y,3.5,pl[3])
   }
 }
 if(flip){
  const rr=n===2?163:171,ang=TAU/n,a0=-PI*.52;
  disk(x,339,124,W);arc(x,339,131,-.5,1.5,pl[1],4);
  for(let cell of cells){
   let aa=(cell.i-i)*ang+a0+ang*(1-smooth(show));
   if(n===2)aa=PI/2+aa;
   let px=x+cos(aa)*rr*1.68,py=339+sin(aa)*126;
   let ry=cell.i===i?37:32;
   disk(px,py,ry,cell.early?cell.k:W);
   if(cell.i===i)tick(px,py,29);else ftext('0'+(cell.i+1),px,py,23,cell.early?W:MUTE);
  }
  local(x,336,()=>glyph(g,0,hover(.75)*5,1.33,k),.78+.22*pop(show),-.16*(1-show),.32+.68*show);
 }else{
  const view=pointScenes[part.ref]?.[j]||places[g]||g;
  vScene(x,329,.84,view,.19+.77*q);
  local(x+247,254+hover(.87)*4,()=>{
   disk(0,0,52,W);glyph(g,0,0,.62,k);glint(26,-30,show*1.12)
  },.82+.18*show,-.103)
 }
 local(x,516+9*(1-show),()=>{
   box(-328,-37,656,74,15,W);
   para(info,0,0,605,32,2,k,true,'center',1.06)
 },1,0,.4+.6*show)
}
function ptEquation(hot,cells){
 let {i,j,b,g,q,k,info,show}=hot;
 let view=pointScenes[part.ref]?.[j]||places[g]||g;
 if(/＝|×|÷|−|%/.test(info)&&i>0)view=(j%2?'budget':'balance');
 vScene(298,321,.86,view,.13+.83*q);
 label(b,298,506,k,W,29,453,12);
 let dy=mn(114,382/cells.length);
 for(let a of cells){
   let y=362+dy*(a.i-(cells.length-1)/2),active=i===a.i;
   let white=active&&i===cells.length-1;
   box(556,y-dy*.449,655,dy*.898,16,white?NIGHT:a.early?W:'#ffffff80');
   chipNum(a.i+1,602,y,22,active?GOLD:pl[1],INK);
   if(a.early){
    ftext(a.b,646,y-20,22,white?GOLD:STEEL,true,'left',524);
    ftext(a.info,646,y+17+12*(1-a.show),33,white?W:active?k:INK,true,'left',527)
   }else line(646,y,743,y,pl[3],5)
 }
}
const pointScenes={
 'b1.1.3':['store','delivery','shop','town'],'b1.2.2':['plant','delivery','inspect'],'b1.4.2':['desk','agency','meeting'],'b1.4.3':['data','bridge','mirror','plant','lights'],
 'b2.1.3c':['database','desk','plan','network'],'b2.2.2':['food','shop','bread'],'b2.2.2a':['town','food','security'],'b2.2.5':['fruit','orchard','fruit','plant'],
 'b3.1.2':['meeting','plan','network','desk','budget'],'b3.1.4':['meeting','team','plant','speaker','audit'],'b4.2.3':['desk','agency','security','balance'],
 'b6.1':['plan','meeting','audit'],'b7.2.3a':['plan','balance','budget','bank']
};


/* Motion diagrams. Every number is tied to the case spoken in this chapter. */
function lessonStrip(x,y,w,t,tone=NIGHT,size=31){
 box(x-w/2,y-36,w,72,15,tone);ftext(t,x,y,size,W,true,'center',w-47)
}
function worked(kind,hot,s){
 const {i,j,q,show,a,info,g,b,k}=hot;
 const r=hot.j,l=hot.i;
 let ok=pl[2],top=174,rise=pop(ramp(secs,a,a+.45));
 if(kind==='bits'){
   let probs=['P = 1','I = −log₂ 1 = 0','I = −log₂(1/4) = 2 bit','H = Σ pᵢ × Iᵢ'];
   box(53,190,668,340,16,W);
   if(j<=1){
    let t=ease(ramp(secs,0,4)),alpha=clamp(secs/5),x=182+132*t;
    let y=435-136*t;
    clip(72,200,631,310,12,()=>{
     box(82,213,610,275,17,'#e8f3fd');
     for(let i=0;i<12;i++){
      let ax=i*PI/6+secs*.23;
      line(x+52*cos(ax),y+52*sin(ax),x+65*cos(ax),y+65*sin(ax),GOLD,6)
     }
     disk(x,y,41,GOLD);
     cloud(505+24*hover(.18),256,.96,W);cloud(150+23*hover(.275),290,.77,W);
     poly([80,433,210,345,340,412,479,341,690,407,690,500,80,500],'#bfdfdb');
     poly([80,442,228,417,430,453,586,395,695,443,695,509,80,509],'#8bcabd');
     line(85,486,690,486,SEA,5);
     label('东',176,450,SEA,W,23,110)
    });
    if(j===1)bubble('确定发生',526,294,W,INK);
   }else{
    let hit=cue('抽中',.56,.57);
    for(let d=0;d<4;d++){
     let x=171+d*143,y=353;let sel=d===2,z0=j>2||hit>.18;
     let hue=sel&&z0?SEA:OCEAN;
     ticket(x,y-(sel&&z0?24:0)+4*hover(.74,d),.93,hue);
     ftext('1/4',x,426,26,hue);
     if(sel&&z0){disk(x,248,25,AQUA);tick(x,248,27,SEA)}
    }
    label(j>2?'把每种可能都考虑进去':'四张票，等概率抽一张',390,483,BG,INK,24,521,12);
   }
   ftext(b,970,257,32,STEEL,true,'center',443);
   let z0=plus(a+.43,.4);local(970,356,()=>{
     box(-229,-54,458,108,20,NIGHT);ftext(probs[j],0,0,40,GOLD,true,'center',418)
   },.91+.09*z0,0,.5+.5*z0);
   ftext(['这件事有多意外？','没有减少不确定性','从四种可能缩到一种','各结果的信息量按概率加权'][j],970,459,26,INK,true,'center',458);
   return true
 }
 if(kind==='transfer'){
  const credit=cue('一起成功',.26,.79),rolled=cue('一起撤销',.36,.56);
  let failed=j===0&&credit>.95&&rolled>.4;
  const inFlight=j===0&&credit<.71&&cue('扣掉',.19)>.1;
  let pct=j>0?1:failed?0:credit;
  let data=[500-100*pct,200+100*pct];
  for(let n=0;n<2;n++){
   let x=n?996:284;
   box(x-198,215,396,220,22,W);
   label(n?'小夏的账户':'小林的账户',x,258,n?SEA:OCEAN,W,26,290,12);
   const hue=n?SEA:OCEAN;
   let v=round(data[n]);
   coins(x-101,371,.84,mn(6,round(v/100))+1,false);
   ftext('¥ '+v,x+55,348,47,hue,true,'center',212);
   let bar=v/500*209;
   box(x-51,393,209,9,5,pl[1]);box(x-51,393,bar,9,5,hue);
  }
  let midd=j===0?(failed?'失败则撤销':inFlight?'等待另一笔':'一笔事务'):j===1?'两边相加':j===2?'隔离并发操作':'断电后重启';
  arrow(500,328,784,328,pl[3],6,14); 
  if(j<2){
    let x=mix(533,746,j===0&&inFlight?.42:pct);
    if(failed)x=mix(745,533,rolled);
    local(x,325,()=>{disk(0,0,43,GOLD);ftext('100',0,1,29,NIGHT)})
  }else{
    disk(640,326,62,W);
    if(j===2)keyhole(641,320,.77,OCEAN);else {database(640,321,.87,SEA);if(q>.44)chipNum('✓',685,293,21,GOLD,NIGHT)}
  }
  label(midd,640,233,pl[1],INK,24,287,14);
  let note=['原子性  ·  两步一起提交，或者一起撤销','一致性  ·  不计手续费，400 + 300 = 700 元','隔离性  ·  按隔离级别控制并发影响','持久性  ·  提交后的结果能从存储中恢复'][j];
  lessonStrip(640,509,1096,note);
  return true
 }
 if(kind==='layers'){
   const list=['应用层','表示层','会话层','传输层','网络层','数据链路层','物理层'],tags=['应用服务','数据格式','会话组织','端到端传输','选路寻址','组成帧','发送比特'];
   const pos=[0,3,5,7],len=[3,2,2,2],cur=(j===3?6-Math.floor(q*6):pos[j]+mn(len[j]-1,Math.floor(q*len[j])));
   for(let i=0;i<7;i++){
    let yy=203+i*54,focus=cur===i,hue=focus?pl[2]:i<3?'#e4edff':i<5?'#cfeee8':'#feebc1';
    box(86,yy-22,589,45,8,hue);
    chipNum(7-i,118,yy,18,focus?W:INK,focus?INK:W);
    ftext(list[i],159,yy,25,focus?W:INK,true,'left',173);
    ftext(tags[i],370,yy,23,focus?W:STEEL,true,'left',250);
    if(focus)arrow(745,yy,693,yy,pl[2],5,12);
   }
   let xx=974;
   disk(xx,328,133,W);phone(xx,330,1.52,INK,' ');
   for(let i=-3;i<=3;i++){let h=10+abs(sin(secs*3+i*.82))*42;box(xx+i*12-3,330-h/2,6,h,3,i%2?SEA:pl[2])}
   label(b,xx,522,NIGHT,W,26,420,13);
   return true
 }
 if(kind==='funnel'){
  let vals=[30,20,10,5];
  const z0=759;
  for(let c of s){
   const yy=225+c.j*87,sz=383*vals[c.j]/30*c.show;
   ftext(c.b,91,yy,29,c.live?c.k:MUTE,true,'left',242);
   line(372,yy,1155,yy,pl[1],2);
   box(z0-sz,yy-26,2*sz,52,13,c.k);
   if(c.early)ftext(c.info,z0,yy,29,W)
  }
  dash(z0,181,z0,536,pl[3],2,[2,10],secs*12);return true
 }
 if(kind==='count'){
  let values=[2,24,10,12,1],names=['启动','规划','执行','监控','收尾'];
  let visible=[true,j>=2,j>=2,j>=2,j>=1];
  for(let h=0;h<5;h++){
   let xx=197+h*222,hi=mn(199,values[h]*7+37),u=visible[h]?plus(s[h===0?0:h===4?1:2]?.a||0,.72):0,bot=426;
   let shade=pointHues[h];
   box(xx-89,bot-202,178,202,12,pl[1]);
   box(xx-89,bot-hi*u,178,hi*u,12,shade);
   if(u>0)ftext(values[h],xx,bot-mx(23,hi*u/2),mn(45,hi*.65),W);else ftext('?',xx,bot-67,33,STEEL);
   ftext(names[h],xx,192,27,INK)
  }
  lessonStrip(640,504,1062,j>=2?'2 + 24 + 10 + 12 + 1 = 49 个过程':s[i].info);
  return true
 }
 if(kind==='curves'){
   let x=150,y=472,w=932,h=242;
   let maxT=mx(.02,clamp(ph*1.8));
   arrow(x,y,x+w+103,y,INK,4);arrow(x,y,x,y-h-52,INK,4);
   for(let q=0;q<2;q++){
    let pts=[];const co=q?ORANGE:SEA;
    for(let k=0;k<=ceil(maxT*88);k++){
     let t=k/88;pts.push(x+w*t,y-16-h*(q?.83*t**2+.08:.16+.81*(1-t)**1.74));
    }
    chain(pts,co,6);
    disk(pts.at(-2),pts.at(-1),9,co)
   }
   label('影响决策的能力',391,219,W,SEA,26,290,13);
   label('变更代价',994,209,W,'#a44122',26,238,13);
   ftext('项目前期',189,522,26,INK);ftext('项目后期',1077,522,26,INK);
   return true
 }
 if(kind==='backup'||kind==='restore'||kind==='boundary'||kind==='truth'||kind==='relation')return coreTech(kind,hot,s);
 return false
}

function coreTech(kind,hot,s){
 const {i,j,q,show,a,info,g,b,k}=hot;
 if(kind==='backup'){
  let week=['周日','周一','周二','周三','周四','周五'];
  function row(num){
   let on=num===j||!j&&num===1, yy=num===1?289:407, hue=num===1?OCEAN:SEA;
   box(52,yy-52,1168,104,17,on?W:'#ffffff7f');
   ftext(num===1?'增量':'差异',137,yy,28,on?hue:STEEL);
   let appear=s.find(v=>v.j===num),t=appear&&appear.early?ramp(secs,appear.a+.12,appear.a+(appear.end-appear.a)*.74):0;
   for(let h=0;h<5;h++){
    let xx=278+166*h;
    let count=num===1?1:h;
    let ok=h===0||on&&(num===1?t>=(h-1)/5:t>.48&&h===4);
    let active=ok&&on;
    let tone=h===0?NIGHT:ok?hue:pl[3];
    if(j&&num===1&&t>0&&h>0)arrow(xx-99,yy,xx-63,yy,hue,4,10,clamp(t*5-h+1));
    if(h===0){database(xx-7,yy,.59,tone);ftext('全',xx+36,yy,22,NIGHT)}
    else if(j===0||j===1&&num===2){
     if(plus(.46*h)>.1){disk(xx,yy,22,pl[1]);ftext('?',xx,yy,22,STEEL)}
    }else {
     for(let step=0;step<count;step++){
      let x=xx+(step-(count-1)/2)*24;
      box(x-11,yy-24,22,48,6,tone);ftext(num===1?h:step+1,x,yy,21,W)
     }
     if(active){disk(xx+43,yy-28,14,GOLD);tick(xx+43,yy-27,14,NIGHT)}
    }
   }
   if(num===2&&j===2){
    let p=clamp((t-.08)*2.1);line(289,yy+39,289+633*p,yy+39,hue,3);
    if(p>.94)arrow(922,yy+39,948,yy+39,hue,4,9)
   }
   if(j>=num)label(num===1?'共 5 份':'共 2 份',1106,yy,hue,W,26,160,14);
   else {disk(1106,yy,22,APRICOT);ftext('!',1106,yy,30,RED)}
  }
  for(let h=0;h<6;h++)ftext(week[h],278+h*166,199,26,h===5?RED:INK);
  row(1);row(2);
  lessonStrip(640,517,1071,['周五早上出故障，上一次备份在周四晚上','按时间顺序恢复  ·  周日全量 + 周一至周四的四份增量','跳过中间三天  ·  周日全量 + 周四的差异备份'][j],NIGHT,29);
  return true
 }
 if(kind==='restore'){
  let x=443,len=232,y=346,left=x-len,right=x+len*3;
  arrow(88,y,1201,y,pl[3],6,14);
  let d1=j>1?1:j===1?clamp(q*2.68):0,d2=j>2?1:j===2?clamp(q*2.68):0;
  if(d1>0){arrow(x-9,y,x-len+12,y,OCEAN,7,17,d1);label('丢失窗口 10 分钟',x-len/2-6,420,OCEAN,W,24,281,13)}
  if(d2>0){arrow(x+8,y,right-10,y,SEA,7,17,d2);label('中断持续 30 分钟',x+len*1.5,420,SEA,W,24,423,13)}
  [left,x,right].forEach((xx,h)=>{
   if(h===2&&j<2)return;
   let color=[OCEAN,RED,SEA][h];
   disk(xx,y,11,color);dash(xx,300,xx,331,color,3,[5,6]);
   ftext(['09:50','10:00','10:30'][h],xx,269,37,color);
   ftext(['恢复点','中断','重新提供服务'][h],xx,211,26,INK)
  });
  lessonStrip(640,516,1104,['出故障的时刻和能恢复到的时刻，相差多久？','恢复点目标 RPO  ·  允许损失多长时间的数据？','恢复时间目标 RTO  ·  业务允许中断多久？','用实际结果对照目标，才能判断是否达标'][j],NIGHT,29);
  return true
 }
 if(kind==='relation'){
   let aa=['结算','用优惠券','会员'][j],bb=['计算总价','结算','顾客'][j];
   let yy=336,prog=clamp((q-.21)*2.32),len=360;
   for(let h=0;h<2;h++){
     let x=h?1001:279;
     if(j===2){glyph('人',x,yy-30,.99,h?SEA:OCEAN);label(h?bb:aa,x,yy+71,h?SEA:OCEAN,W,30,199,15)}
     else{oval(x,yy,170,80,W,h?SEA:OCEAN,5);ftext(h?bb:aa,x,yy,34,h?SEA:OCEAN)}
   }
   let x=460+len*prog;
   if(prog>0){
    if(j===2){
     line(460,yy,x-23,yy,INK,4);
     poly([x-25,yy-16,x,yy,x-25,yy+16],W,INK,4);
    }else{
     dash(460,yy,x,yy,INK,4,[12,10],-18*secs);
     chain([x-15,yy-11,x,yy,x-15,yy+11],INK,4);
    }
   }
   label(['«include»','«extend»','泛化'][j],640,266,pl[1],pl[2],31,328,16);
   lessonStrip(640,512,1086,['每次必做  ·  从基础用例指向被包含的用例','满足条件才增加  ·  从扩展用例指回基础用例','“是一种”  ·  空心三角形指向一般的参与者'][j]);
   return true
 }
 if(kind==='truth'){
   const t=clamp(q*1.7);
   let v=(j===0?0:j===1?t<.69?1:2:j===2?2:q<.25?2:3);
   let middle=369;
   box(69,184,688,354,19,W);
   const cols=[181,411,642];
   ['有票 A','有效 B','A 且 B'].forEach((l,idx)=>{ftext(l,cols[idx],227,28,INK);if(idx!==2)line(cols[idx]+115,209,cols[idx]+115,516,pl[1],2)});
   line(94,263,734,263,pl[1],3);
   for(let h=0;h<3;h++){
    let yy=311+82*h;
    if(v<=h){for(let x of cols)disk(x,yy,5,pl[3]);continue}
    if(h===2)box(85,yy-33,656,66,13,AQUA);
    for(let u=0;u<3;u++){
     let x=cols[u],yes=h===2||h===u;
     let c=yes?SEA:RED;
     disk(x-19,yy,18,c);
     if(yes)tick(x-19,yy,19);else cross(x-19,yy,14,W);
     ftext(yes?'真':'假',x+23,yy,27,INK)
    }
   }
   let xx=987,open=v===3,mt=open?ease(clamp((q-.25)*3.2)):0;
   clip(xx-140,188,280,226,12,()=>{
    box(xx-116,186,232,230,10,NIGHT);
    box(xx-105,197,210,207,7,SEA);
    if(mt>.4)tick(xx,293,71,W);
    for(let r of [-1,1]){
     let xo=xx+r*(55+mt*85);
     box(xo-53,196,106,214,6,SKY);
     disk(xo-r*30,305,7,OCEAN)
    }
   });
   label(open?'开门':'门还关着',xx,468,open?SEA:NIGHT,W,29,320,16);
   if(j===2)ftext('条件都取遍，判定仍为假',xx,530,23,INK);
   return true
 }
 if(kind==='boundary'){
  const x=round(lerpEdge(j,q)),ok=x>=18&&x<=60,yy=356;
  function lerpEdge(k,q0){
   if(!k)return [17,38,61][mn(2,Math.floor(q0*3))];
   if(k<3)return (k===1?17:59)+mn(2,Math.floor(q0*3));
   return 60
  }
  function pt(x){return x===38?640:x<38?263+(x-18)*113:1017+(x-60)*113}
  let xp=pt(x);
  line(86,yy,1196,yy,RED,9);line(pt(18),yy,pt(60),yy,TEAL,10);
  for(let age of [17,18,19,59,60,61]){
   let xx=pt(age),hue=age<18||age>60?RED:SEA;
   disk(xx,yy,13,hue);disk(xx,yy,6,W);
   ftext(age,xx,406,30,age===x?hue:STEEL)
  }
  label('有效范围   18 ≤ 年龄 ≤ 60',640,223,NIGHT,W,31,633,15);
  local(xp,yy-65+hover(.8)*5,()=>{
    let hue=ok?SEA:RED;
    poly([-13,19,0,40,13,19],hue);box(-46,-28,92,56,13,hue);
    ftext(x+' 岁',0,0,25,W)
  });
  let data=['有效和无效的输入，都要取样','17 不通过  ·  18 和 19 通过','59 和 60 通过  ·  61 不通过','程序误写成 < 60 时，60 岁会错误地被挡在门外'][j];
  lessonStrip(640,507,1092,data,j===3?'#973524':NIGHT);
  return true
 }
 return false
}


/* From the field to an exam question. When several answers look plausible, make the decisive constraint visible. */
function corePoints(kind,hot,s){
 const {j,q,a,info,k,b,g,show}=hot,t=clamp(q*1.42),u=out(t),v=ramp(q,.26,.78);
 const say=(msg,z=NIGHT,w=1116)=>lessonStrip(640,510,w,msg,z,30);
 if(kind==='flow3'){
  for(let h=-1;h<=1;h++){
   let x=179,y=319+108*h,z=h===0||j>=1,c=z?OCEAN:pl[3];
   alpha(z?1:.28,()=>{terminal(x,y,.665,c,1);ftext('0'+(h+2),x+78,y,26,INK)});
   line(309,y,411,y,c,5);line(411,y,534,319,c,5);
   if(z){
    let m0=secs*.59+.47*h+6;
    let r=m0%1;
    let f=mx(0,r-.34)/.66;
    let xx=r<.34?mix(309,411,r/.34):mix(411,534,f);
    packet(xx,mix(y,319,f),.39,h===0?GOLD:TEAL)
   }
  }
  let congestion=j>0;
  box(534,294,372,50,22,W,INK,4);
  for(let h=0;h<(congestion?5:1);h++)packet(congestion?566+49*h+3*hover(1.28,h):560+(secs*.54%1)*315,319,.38,congestion&&h%2===1?RED:GOLD);
  if(congestion){
   label('三台机器挤在同一条通道',717,222,W,INK,25,447,12);
   for(let n=0;n<3;n++)line(861+n*9,293,861+n*9,344,RED,4);
   warningIcon(734,411,.55+.048*hover(.79),GOLD);
  }else label('单机测试',696,222,W,OCEAN,26,290,12);
  arrow(918,319,992,319,INK,4,13);servers(1076,321,1.21,SEA);
  say(['一台借书机，1 秒内响应','三台机器同时使用，共用通道成了瓶颈','联动压测，才能发现单机测试看不到的问题'][j]);
  return true
 }
 if(kind==='loan'){
  let change=j===0?clamp((q-.39)*4):1;
  let cap=j===0?5+round(3*change):8;
  for(let side=0;side<2;side++){
   let x=350+side*576,ok=side===0||j===2&&q>.55,col0=ok?SEA:OCEAN;
   box(x-267,181,534,275,20,W);
   ftext(!side?'获批规则':ok?'升级后再试':'现场版本',x,226,30,col0);
   for(let i=0;i<8;i++){
    let xx=x+57*(i-3.5),yes=i<(side?ok?8:5:cap),focus=side&&i===5&&j===2;
    box(xx-23,291,46,79,6,yes?i%2?col0:NIGHT:pl[1]);
    if(yes||focus)ftext(i+1,xx,332,24,yes?W:MUTE);
    if(focus){if(ok)tick(xx,273,19,SEA);else cross(xx,273,19)}
   }
   if(j===2&&side)label(ok?'第 6 本，借出成功':'第 6 本，借出失败',x,414,ok?SEA:RED,W,24,448,11);
   else ftext('上限  '+(side?5:cap)+'  本',x,416,29,INK)
  }
  disk(638,319,33,GOLD);
  if(j===2&&q>.55)tick(638,319,29,INK);else ftext(j===0?'→':'≠',638,319,35,INK);
  say(['批准把上限从 5 本调整到 8 本','配置记录写明，哪个版本才包含这次变更？','核对现场版本，再用第 6 本书验证修复结果'][j]);
  return true
 }
 if(kind==='voting'||kind==='profit'){
  const votes=kind==='voting',values=votes?[4,3,2]:[9,6,2],w=802,base=233;
  const max=9,cap=votes?[4,5,9][j]:6;
  for(let h=0;h<3;h++){
   let y=base+h*90,score=values[h],tag=votes?'方案 '+['甲','乙','丙'][h]:['甲','乙','丙'][h]+'项目';
   let focused=votes?!h:j>0?h===1:!h;
   let tone=focused?SEA:OCEAN;
   box(56,y-39,1163,78,14,focused?W:'#ffffff97');
   ftext(tag,147,y,29,INK);
   for(let d=0;d<9;d++){
    let x=257+d*(w/9),z0=plus(.165*d+.11*h,.4),active=d<score&&z0>.1;
    if(votes){
     disk(x+27,y,29,active?tone:pl[1]);
     if(active)tick(x+27,y,27)
    }else{
     box(x,y-25,82,50,8,active?tone:pl[1]);
     if(active)ftext('¥',x+41,y,27,W)
    }
   }
   ftext(score+(votes?' 票':' 万'),1124,y,30,tone);
  }
  if(votes&&j>0){
   let x=243+w/9*cap;
   dash(x,171,x,461,RED,4,[11,7],-11*secs);disk(x,174,6,RED)
  }
  say(votes?['相对多数  ·  4 票领先，甲胜出','过半数  ·  至少 5 票，本次无人当选','一致同意  ·  需要 9 票'][j]:['只有一支队伍，三个项目只能选一个','选择甲，机会成本是另外两项中最高的 6 万元','乙和丙不能同时接，放弃的收益不能相加'][j]);
  return true
 }
 if(kind==='pass20'){
  if(j===0){
   vScene(326,317,.74,'food',q);
   bubble('怎样才算“轻松”呢？',866,295,W,INK,34,627,.018*hover(.91));
   say('“新生也能轻松点餐”  ·  怎么验收？');
  }else{
   let count=j===2?round(18*out(clamp(q*1.9))):0;
   box(45,184,837,266,17,W);
   for(let i=0;i<20;i++){
    let x=118+(i%10)*77,y=i<10?268:378;
    let on=i<count,c=on?SEA:OCEAN;
    alpha(plus((s[1]?.a||0)+.048*i,.4),()=>{
     disk(x,y-23,14,c);box(x-24,y-5,48,34,13,c);
     if(on){disk(x+19,y-19,13,GOLD);tick(x+19,y-19,14,NIGHT)}
    });
   }
   ftext(j===2?'1 分钟内下单成功':'首次使用',1045,248,29,INK);
   ftext(j===2?count+' / 20':'20 人',1045,331,58,SEA);
   if(j===2)label('通过门槛 90%',1045,407,W,INK,24,294,10);
   say(j===2?'至少 18 人在 1 分钟内独立下单，才算通过':'新生第一次使用，全程不给提示');
  }
  return true
 }
 if(['overlap','dummy','floats','burn','parallel'].includes(kind))return routeShow(kind,hot,s);
 if(['printer','credit','reserve','ev1','ev2','ev3','ev4'].includes(kind))return costShow(kind,hot,s);
 if(['darts','chart4','pdca'].includes(kind))return qualityShow(kind,hot,s);
 return typeof advancedShow==='function'&&advancedShow(kind,hot,s)
}

function routeShow(kind,hot,s){
 const {j,q,k,a}=hot;
 const speak=(t)=>lessonStrip(640,514,1124,t,NIGHT,29);
 const task=(x,y,w,c,t,fs=25)=>{
   box(x,y-34,w,68,13,c);ftext(t,x+w/2,y,fs,W,true,'center',w-20)
 }
 if(kind==='overlap'){
  const fe=j===0?0:j===1?clamp(q*1.85):1;
  const move=j<2?0:clamp((q-.13)*2.1);
  const sx=293,xe=869,sy=249,ey=390,dx=128*smooth(move);
  let first=419+dx,second=827+dx+86*fe;
  const watch=j===0?0:j===1?1:2;
  ftext('上架',133,sy,31,INK);ftext('登记',133,ey,31,INK);
  [sy,ey].forEach(y=>arrow(205,y,1182,y,pl[3],5,10));
  task(sx,sy,xe-sx,OCEAN,'图书上架');
  task(first,ey,second-first,SEA,'清点登记');
  if(j!==1){
    line(sx,sy+39,sx,ey,INK,4);arrow(sx,ey,first-8,ey,INK,4,12);
    disk(sx,sy+36,7,GOLD);label('SS',sx,sy-54,W,OCEAN,22,121,13)
  }
  if(j!==0){
    const end=mx(xe,second);
    line(xe,sy+35,xe,sy+59,INK,4);line(xe,sy+59,end+17,sy+59,INK,4);
    arrow(end+16,sy+59,end+16,ey-4,INK,4,12);
    disk(xe,sy+36,7,GOLD);label('FF',xe,sy-54,W,OCEAN,22,121,13);
  }
  speak(['开始到开始  ·  前项开始，后项才允许开始','完成到完成  ·  前项完成，后项才允许完成','这里给的是时间下限。满足依赖后，仍可选择晚一点'][watch]);return true
 }
 if(kind==='dummy'){
  let seen=j>0?1:clamp(q*2.74),v0=j===0?0:j===1?clamp(q*2.9):1;
  const nodes=[[136,326],[524,210],[524,430],[1104,317]];
  const edges=[[0,1,'读卡器到货'],[0,2,'服务器到货'],[1,3,'培训'],[2,3,'联机调试']];
  for(let h=0;h<edges.length;h++){
   let [a,b,t]=edges[h],[x,y]=nodes[a],[xx,yy]=nodes[b];
   let length=Math.hypot(xx-x,yy-y),dx=(xx-x)/length,dy=(yy-y)/length;
   let hue=h%2===0?OCEAN:SEA;
   let u=j>0?1:h%2===0?clamp(q*3.68):clamp((q-.28)*2.68);
   arrow(x+dx*36,y+dy*36,xx-dx*37,yy-dy*37,hue,5,13,u);
   if(u>.46)label(t,(x+xx)/2,(y+yy)/2-9,W,hue,25,292,11);
  }
  if(v0>0){
   let end=mix(246,391,v0);
   dash(524,246,524,end,INK,4,[10,9],-38*secs);
   if(v0>.24)chain([515,end-14,524,end,533,end-14],INK,4);
   label('虚活动  ·  0 天',654,322,GOLD,INK,23,210,11)
  }
  nodes.forEach(([x,y],h)=>chipNum(h+1,x,y,34,h===1?OCEAN:h===2?SEA:NIGHT,W))
  speak(['培训等读卡器，调试还要等服务器','从事件 2 连到事件 3，调试等两项都到齐','虚箭线只表达依赖关系，不花时间，也不占资源'][j]);return true
 }
 if(kind==='floats'){
  let free=j>1?1:j===1?smooth(clamp(q*2.16)):0,total=j===2?smooth(clamp((q-.19)*1.92)):0;
  const x=i=>287+115*i;
  for(let i=0;i<=7;i++){
   ftext(i===7?'第 7 天末':i,x(i),194,22,MUTE);
   dash(x(i),215,x(i),458,pl[3],3,[4,9])
  }
  for(let h=0;h<3;h++){
   let y=253+h*87;
   ftext(['小林','小周','小白'][h],164,y,29,INK);
   let start=[free*2+total,0,5+total][h],len=[3,5,1][h];
   if(h===0&&j>0)box(x(0),y-34,3*115,68,11,pl[3]);
   task(x(start),y,115*len,[OCEAN,SEA,NIGHT][h],['3 天','5 天','1 天'][h]);
   if(!h&&free>.03)label('晚 '+round(start)+' 天',x(start+3)+67,y,APRICOT,DARKGOLD,20,128,9)
  }
  if(j===2){arrow(x(6),375,x(7),375,ORANGE,4,12,clamp(total*1.25));ftext('期限',x(7)+47,428,21,DARKGOLD)}
  speak(['汇合时取较晚者  ·  max(3, 5)＝5 天','自由时差  ·  5−3＝2 天，未推迟小白最早开工','总时差  ·  还可借用后续的 1 天余量，共 3 天'][j]);return true
 }
 if(kind==='parallel'){
   let left=j===0?clamp((q-.39)*3.1):j===1?1:0,right=j===1?clamp(q*1.7):0,shared=j===2?clamp(q*2):0;
   let len0=round(9-left-shared),len1=round(9-right-shared);
   for(let i=0;i<2;i++){
    let y=i?395:245,solo=7-(i?right:left);
    ftext(i?'右路':'左路',121,y,28,INK);
    let length=84*(2-shared),start=208+length;
    box(209,y-36,9*84+3,72,11,pl[3]);
    task(208,y,length,pl[2],shared>.6?'1 天':'共用 2 天',24);
    task(start+3,y,84*solo,i?SEA:OCEAN,'分支  '+round(solo)+' 天');
    label((i?len1:len0)+' 天',1086,y,W,INK,29,220,16);
   }
   let total=mx(len0,len1);
   label('项目工期取较长者    '+total+' 天',640,320,NIGHT,W,26,543,12);
   speak(['只缩左路花 300 元  ·  右路仍要 9 天','分支各缩 1 天  ·  300 + 400＝700 元','改压共用活动  ·  500 元省 1 天，比各压一边少花 200 元'][j]);return true
 }
 if(kind==='burn'){
  const x=176,y=450,step=9.5,coords=[[241,20],[632,15],[1031,23]];
  for(let v of [5,10,15,20,25]){dash(x,y-v*step,1171,y-v*step,pl[3],2,[4,9]);ftext(v,x-35,y-v*step,21,STEEL)}
  arrow(x,y,1190,y,INK,4);arrow(x,y,x,174,INK,4);
  ftext('剩余点数',111,171,22,INK);
  for(let h=0;h<3;h++){
   let [xx,score]=coords[h],yy=y-score*step;
   ftext(['早晨','完成五点后','收工时'][h],xx,464,22,STEEL);
   if(h>j&&h!==0)continue;
   let p=h<j||h===0?1:smooth(clamp((q-.2)*1.78)),t=score,c=h===2?'#b45c1c':OCEAN;
   if(h>0){
    let [from,amount]=coords[h-1];
    t=mix(amount,score,p);line(from,y-step*amount,mix(from,xx,p),y-step*t,c,6);
    xx=mix(from,xx,p);yy=y-step*t
   }
   if(h===0||p>.15){
    disk(xx,yy,12,c,W,4);
    label(round(t)+' 点',xx,yy+(h===2?46:-45),W,c,26,136,12)
   }
  }
  lessonStrip(640,538,1085,['横轴是时间，纵轴是剩余工作量','完成 5 点  ·  20−5＝15 点','新增 8 点  ·  15＋8＝23 点，剩余工作量反而上升'][j],NIGHT,28);
  return true
 }
 return false
}

function costShow(kind,hot,s){
 const {j,q,k,a,b,info}=hot;
 const say=(t)=>lessonStrip(640,512,1129,t,NIGHT,29);
 if(kind==='printer'){
  const qty=round((j===0?30:0)+400*clamp(q*1.4));
  box(49,181,487,278,19,W);
  ftext('这个月印了',289,226,27,STEEL);
  local(291,325,()=>{
   box(-105,-51,210,87,17,INK);box(-108,-26,216,62,14,OCEAN);
   box(-74,-67,148,37,6,SKY);disk(79,1,7,GOLD);
   let h=20+31*((secs*1.34)%1);
   box(-65,7,130,h,5,LIGHT);line(-53,22,35,22,STEEL,3)
  });
  label(qty+' 张',294,417,NIGHT,W,25,223,16);
  for(let i=0;i<2;i++){
   let xx=894,y=253+i*133;
   box(xx-314,y-60,628,120,15,i>j?pl[1]:W);
   ftext(i?'按张计费':'固定租金',xx-283,y-19,27,STEEL,true,'left');
   ftext(i?'0.10 元 / 张':'按月收取',xx-283,y+24,24,MUTE,true,'left');
   if(i<=j)ftext((i?(qty*.1).toFixed(1):'500')+' 元',xx+261,y,42,i?SEA:OCEAN,true,'right');
   else ftext('？',xx+231,y,40,MUTE);
  }
  say(['专为本项目租用  ·  固定成本，也能直接归属','按印量收的费用随用量变化，属于可变成本','判断是否随产量变化，再判断能否直接归到项目'][j]);return true
 }
 if(kind==='credit'){
  let x=290,w=803,base=425;
  ftext('挣值确认方法',166,214,25,MUTE);
  for(let h=0;h<2;h++){
   let yy=289+h*123;
   label(h?'50/50':'0/100',166,yy,h?SEA:OCEAN,W,29,170,14);
   if(h>j){dash(x,yy,1115,yy,pl[3],3,[6,10]);continue}
   for(let d=0;d<3;d++){
    let xx=x+d*w/3;
    if(!h)ftext(['刚开工','进行中','完工'][d],xx+118,214,26,INK);
    let val=d===2?10:h?5:0,t=plus((s[h]?.a||0)+.64*d,.48);
    box(xx,yy-47,239,94,18,W);box(xx,yy+33-(val*6.6*t),239,14+val*6.6*t,11,h?AQUA:SKY);
    ftext(val+' 万',xx+119,yy,34,INK);
   }
  }
  say(['0/100 法  ·  完成前不确认挣值','50/50 法  ·  开始确认一半，完成再确认一半','预算同为 10 万元，依约定的规则确认挣值'][j]);return true
 }
 if(kind==='reserve'){
  const xs=[92,92+864,92+972],hues=[OCEAN,SEA,'#aa631f'];
  for(let i=0;i<3;i++){
    const x=253+i*390,active=i===j;
    box(x-167,182,334,120,16,active?NIGHT:W);
    ftext(['工作估算','应急储备','管理储备'][i],x,219,26,active?W:STEEL);
    let val=i<=j?[80,10,5][i]+' 万元':'?';
    ftext(val,x,263,32,active?GOLD:hues[i])
  }
  box(92,339,1026,52,14,pl[1]);
  for(let i=0;i<=j;i++){
   let f=plus(s[i]?.a||0,1.2);const v=[80,10,5][i];
   box(xs[i],339,v*10.8*f,52,8,hues[i]);
   if(f>.5)ftext(v,xs[i]+v*5.4,365,25,W)
  }
  if(j>=1){
   line(92,414,1064,414,SEA,4);line(92,398,92,414,SEA,4);line(1064,398,1064,414,SEA,4);
   label('成本基准  90 万元',545,424,pl[0],SEA,26,520,12)
  }
  if(j===2){ftext('另列',1163,413,24,DARKGOLD);arrow(1159,392,1125,366,DARKGOLD,3,8)}
  say(['成本估算还没加任何储备','成本基准 ＝ 80 ＋ 10 ＝ 90 万元','项目预算 ＝ 成本基准 90 ＋ 管理储备 5 ＝ 95 万元'][j]);return true
 }
 if(kind.slice(0,2)==='ev'){
  const eq={
   ev1:[['BAC = 100    AC = 50    EV = 40','CPI = EV ÷ AC = 0.8','单位为万元，实际花掉的比挣回的多'],['一次性偏差，剩余工作按原计划','EAC = AC + (BAC − EV)','50 + (100 − 40) = 110 万元'],['当前成本效率将会持续','EAC = BAC ÷ CPI','100 ÷ 0.8 = 125 万元']],
   ev2:[['剩余工作按预算计价','BAC − EV = 100 − 40','待完成的工作价值为 60 万元'],['两种效率同时影响剩余工作','CPI × SPI = 0.8 × 0.75','综合效率为 0.6'],['已花的 50 万元按实际值保留','AC + (BAC − EV) ÷ (CPI × SPI)','50 + 60 ÷ 0.6 = 150 万元']],
   ev3:[['原预算 100，已经挣了 40','BAC − EV = 100 − 40','剩下的工作价值 60 万元'],['原预算 100，实际花了 50','BAC − AC = 100 − 50','剩余资金只有 50 万元'],['为守住原预算，以 BAC 为目标','TCPI = (BAC − EV) ÷ (BAC − AC)','60 ÷ 50 = 1.2，每花 1 元要挣 1.2 元']],
   ev4:[['已发生的支出与剩余工作估算','AC = 50    ETC = 70','一个是实际值，一个是估计值'],['完工估算','EAC = AC + ETC','50 + 70 = 120 万元'],['完工偏差，原预算减去预计总数','VAC = BAC − EAC','100 − 120 = −20 万元，预计超支']]
  }[kind][j];
  const charts={
   ev1:[['挣值',40],['实际成本',50],['预计总额',[0,110,125][j]]],
   ev2:[['原预算',100],['已支出',50],['预计总额',[0,0,150][j]]],
   ev3:[['原预算',100],['剩余工作',60],['剩余资金',j>0?50:0]],
   ev4:[['已支出',50],['尚需',70],['预计总额',j>0?120:0]]
  }[kind];
  let width=491,xx=283;
  box(xx-width/2,181,width,375,17,W);
  ftext('金额（万元）',xx,222,24,STEEL);
  for(let i=0;i<3;i++){
    let x=xx+(i-1)*147,ratio=charts[i][1]/150;
    let h=plus(.18*i,.6);
    if(i===2)h=plus(a+.09,.52);
    let v=195*ratio*h,hue=i===0?OCEAN:i===1?SEA:'#925d28';
    box(x-44,283,88,193,9,BG);
    if(ratio>0){box(x-44,476-v,88,v,8,hue);ftext(charts[i][1],x,449-v,31,hue)}
    else ftext('?',x,389,31,MUTE);
    ftext(charts[i][0],x,512,25,INK)
  }
  box(566,181,665,375,17,W);
  label(b,896,231,pl[1],pl[2],27,580,15);
  ftext(eq[0],896,307,30,STEEL,true,'center',605);
  ftext(eq[1],896,388+7*(1-hot.show),34,INK,true,'center',610);
  let reveal=out(clamp((q-.21)*3.9));
  local(897,491+11*(1-reveal),()=>{
    box(-311,-44,622,88,14,NIGHT);
    ftext(reveal<=.04?'代入数值':eq[2],0,0,32,GOLD,true,'center',578)
  },1,0,.77+.23*reveal);
  return true
 }
 return false
}

function qualityShow(kind,hot,s){
 const {j,q,k,a,b,info}=hot;
 if(kind==='darts'){
   let x=341,y=350;
   for(let h=5;h>=0;h--)disk(x,y,33*h+21,h===0?RED:h%2?OCEAN:W);
   let points=[[-98,-32],[-115,-45],[-93,-65],[-85,-40],[-96,-48]];
   points.forEach(([xx,yy],i)=>{
    let at=.35+.65*i,amt=spring(at,.45);
    if(amt<=.1)return;
    local(x+xx+82*(1-amt),y+yy-54*(1-amt),()=>{
     line(0,0,52,-47,NIGHT,5);
     poly([25,-29,28,-46,59,-65,56,-49,71,-47,41,-29],GOLD,INK,1.5);
     disk(0,0,6,RED,W,2)
    },.9,i*.095-.25)
   });
   if(j>0){
    dash(x-98,y-51,x,y,NIGHT,3,[4,7],secs*9);
    label('偏离靶心',333,434,W,INK,23,253,11)
   }
   let u=j===2;
   if(u){
     box(628,180,582,227,16,W);
     for(let i=0;i<2;i++){
      const v=793+i*244;
      let hue=i?SEA:OCEAN;
      disk(v,266,64,pl[1],hue,5);
      for(let n=0;n<12;n++)line(v+cos(n*PI/6)*49,266+sin(n*PI/6)*49,v+cos(n*PI/6)*56,266+sin(n*PI/6)*56,hue,3);
      line(v,266,v-33,266,hue,6);
      let r=i*PI/6;line(v,266,v+sin(r)*43,266-cos(r)*43,ORANGE,5);disk(v,266,5,hue)
      ftext(i?'读数 09:05':'实际 09:00',v,366,27,INK)
     }
   }else{
    ftext(j?'离靶心有多远？':'五次落点靠近吗？',895,285,38,INK,true,'center',604)
   }
   lessonStrip(893,463,603,['精密度高  ·  落点集中','准确度低  ·  偏离目标','总是快 5 分钟，仍需校准'][j],NIGHT,29);return true
 }
 if(kind==='chart4'){
  let x=60,bx=712,y=466,w=570,h=214;
  box(x,187,699,359,19,W);
  const c=[OCEAN,SEA,'#7556b8','#9c5816'][j],start=154;
  if(j<3){
   arrow(start,y,bx+5,y,INK,3,12);arrow(start,y,start,y-h-20,INK,3,12);
   ftext(['人数','等车时长','等车时长'][j],x+78,217,21,STEEL);
   ftext(['等车时长（分钟）','雨量','采样时间'][j],x+520,508,24,INK)
  }
  if(!j){
   [1,4,7,4,2,1].forEach((d,i)=>{
    let u=plus(a+.23*i,1.1),val=d*h/7*u;
    const xx=start+9+88*i;
    box(xx,y-val-2,83,val,6,i===1?SEA:c);
    if(u>.6)ftext(d,xx+42,y-val-19,23,INK);
    if(i<4)ftext(i+'–'+(i+1),xx+41,y+35,21,MUTE)
   })
  }else if(j===1){
   const coords=[.1,.31,.22,.16,.34,.49,.31,.62,.44,.61,.5,.72,.83,.57,.94,.77,.65,.9,.98];
   for(let i=0;i<coords.length;i++){
    disk(start+34+i*26,y-23-coords[i]*h*.9,9*plus(a+i*.111,.34),i%3===0?TEAL:c)
   }
  }else if(j===2){
   const rows=[291,358,427];
   rows.forEach((yy,h)=>{dash(161,yy,676,yy,h===1?SEA:RED,3,[7,8],0);ftext(['上限','均值','下限'][h],706,yy,21,h===1?SEA:RED)});
   const marks=[345,397,319,385,356,374,389,342,303,347,312,378];
   let u=mn(marks.length,ceil(ramp(q,0,.71)*marks.length));
   for(let i=0;i<u;i++){
    let x1=176+i*43;
    if(i)line(x1-43,marks[i-1],x1,marks[i],c,4);
    disk(x1,marks[i],7,c)
   }
  }else{
    arrow(106,359,649,359,OCEAN,5,15);
    for(let h=0;h<4;h++){
     let yy=h%2?455:260,x1=120+(h>1?219:0),t=plus(a+.49*h,.58);
     arrow(x1,yy,x1+101,359,c,5,13,t);
     if(t>.48)label(['车辆','调度','人员','天气'][h],x1+19,yy+(h%2?24:-24),pl[1],INK,25,152,11)
    }
    label('延误',687,359,NIGHT,W,24,115,11)
  }
  label(b,996,248,c,W,31,345,16);
  para(['等一至两分钟的人有多少？','雨越大，等车时间越长吗？','过程随时间是否稳定？','可能是哪些原因造成的？'][j],989,360,385,32,3,INK);
  lessonStrip(994,483,409,info,NIGHT,27);
  return true
 }
 if(kind==='pdca'){
   let x=357,y=356;
   let selected=j===0?0:j===1?q<.52?1:2:3;
   for(let h=0;h<4;h++){
    let angle=-PI/2+h*PI/2,active=h===selected;
    let px=x+cos(angle)*171,py=y+sin(angle)*127;
    const el=r=>[x+cos(r)*171,y+sin(r)*127];
    let nodes=Array.from({length:23},(_,i)=>el(angle+.41+(1.57-.83)*i/22)).flat();
    chain(nodes,h<=selected?pl[2]:pl[3],5);
    arrow(...nodes.slice(-8,-6),...nodes.slice(-2),h<=selected?pl[2]:pl[3],5,13)
    disk(px,py,46,active?NIGHT:W);
    ftext(['P','D','C','A'][h],px,py-14,28,active?GOLD:pl[2]);
    ftext(['计划','实施','检查','处理'][h],px,py+17,20,active?W:STEEL)
   }
   local(x,y,()=>bookicon(0,0,1.06,OCEAN,.2*(1-hot.q)),1,0);
   let f=selected===1||selected===0;
   vScene(913,311,.75,f?'print':selected===2?'inspect':'plan',.07+q*.84);
   const t2=selected===2?'按同一口径抽样检查':selected===1?'试装定位夹':info;
   lessonStrip(912,493,555,t2,NIGHT,27);
   return true
 }
 return false
}

/* Work the choice with the learner. Each step of an example starts on its own speech cue. */
function advancedShow(kind,hot,s){
 const {i,j,q,k,info,b,show}=hot,slide=out(clamp(q*2.8)),t=ramp(q,.18,.88);
 const say=(txt=info,bg=NIGHT)=>lessonStrip(640,508,1115,txt,bg,30);
 const person=(x,y,k,r=1,name='')=>local(x,y,()=>{
  disk(0,0,35,W,k,3);disk(0,-8,11,k);box(-18,6,36,16,7,k);
  if(name)label(name,0,65,k,W,21,145,8,11);
 },r);
 if(kind==='score'){
  box(60,196,373,252,24,W);
  label('先看必备条件',247,239,OCEAN,W,27,320,11);
  for(let h=0;h<2;h++){
   let y=320+h*75;
   let on=cue(h?'证书':'现场',.06+.05*h);
   disk(122,y,24,on>.1?SEA:SKY);tick(122,y,24,W,on);
   ftext(h?'证书仍然有效':'明早现场到岗',169,y,28,INK,true,'left',246);
  }
  arrow(451,323,513,323,pl[2],5,12,plus(.1,.9));
  if(j===0){
   vScene(847,319,.77,'team',q);
  }else{
   for(let h=0;h<2;h++){
    let y=235+108*h,c=h?SEA:OCEAN;
    ftext((h?'成本得分':'经验得分'),627,y,27,INK);
    for(let d=0;d<10;d++){
     let on=j===2&&ramp(q,.03,.55)*10>d&&d<[9,7][h];
     box(719+d*36,y-25,32,50,6,on?c:W);
     if(on)tick(735+d*36,y,18,W)
    }
    label(h?'占 40%':'占 60%',1156,y,c,W,24,132,7,11)
   }
   if(j===2)ftext('9 × 0.6  ＋  7 × 0.4',850,425,36,INK);
   else ftext('同一量表，权重之和为 100%',868,425,27,STEEL);
  }
  say(['硬性条件缺一项，再多的加分也补不了','过门槛后，再比较候选人的经验和成本',cue('八点二',.93)>.1?'小林的加权得分  ＝  5.4 ＋ 2.8  ＝  8.2':'小林的两项得分分别为 9 分和 7 分'][j]);
  return true
 }
 if(kind==='team'){
  let join=cue('突然调来',.2,1.05),roll=cue('回到了/震荡阶段',.45,1.16);
  for(let a=-2;a<=2;a++){
   let newone=abs(a)===2,h=newone?join:1;
   if(h>.05)person(640+111*a,246-60*(1-h)+hover(.67,a*2)*3,newone?SEA:OCEAN,h);
  }
  if(join>.5)label('两名新同事加入',206,240,SEA,W,23,301,9);
  let bx=167,step=236;
  for(let h=0;h<5;h++){
   let x=bx+h*step,c=(roll<.55?3:1)===h;
   if(h!==4)arrow(x+86,415,x+step-83,415,STEEL,4,9);
   box(x-79,382,158,66,13,c?NIGHT:W);
   ftext(['形成','震荡','规范','发挥','解散'][h],x,416,30,c?W:INK);
  }
  let hx=bx+step*(3-2*roll);
  let hy=358-49*sin(PI*roll);
  if(roll>.1)bez(bx+step*3,358,bx+step*2.5,281,bx+step*1.5,281,bx+step,358,RED,4);
  disk(hx,hy+hover(1)*3,14,RED,W,4);say();
  return true
 }
 if(kind==='channel'){
   let pos=[],cx=420,cy=315,r=111;
   let shift=j===2?smooth(slide):0,formed=cue('经理也参加',.204,.5);
   for(let i=0;i<6;i++){
    let angle=mix((i/6-.25)*TAU,((i-1)/5-.25)*TAU,shift),rr=i?r:r*(1-shift);
    pos.push([cx+2.25*rr*cos(angle),cy+rr*sin(angle)]);
   }
   let n=0;
   for(let from=0;from<5;from++)for(let dest=from+1;dest<6;dest++){
    let h=n++,p0=j===0?0:j===1?clamp(q*1.92*15-h):1;
    const [x,y]=pos[from],[xx,yy]=pos[dest];
    let fade=from>0?1-shift:1;
    if(p0>0&&fade>.01)alpha(fade,()=>{
     line(x,y,mix(x,xx,p0),mix(y,yy,p0),from?pl[3]:OCEAN,from?3:4);
     if(h%3===0||j===2){
      let tick=(secs*.63+h*.31)%1;
      if(tick<p0)disk(mix(x,xx,tick),mix(y,yy,tick),6,from?STEEL:GOLD)
     }
    })
   }
   pos.forEach(([x,y],i)=>{if(i||formed>.02)person(x,y,i?SEA:OCEAN,i?.87:formed*1.07)});
   box(780,188,433,259,19,W);
   label(['参加人数','两两直接沟通','只和经理联系'][j],997,232,NIGHT,W,26,348,10);
   ftext(['1 ＋ 5','6 × 5 ÷ 2','6 − 1'][j],997,311,37,STEEL);
   ftext([formed>.11?'6 人':'5 名开发',ceil(clamp(q*1.92)*15)+' 条','5 条'][j],997,392,49,OCEAN);
   say(['把参加沟通的项目经理也计入人数','n 个人，两两直接沟通的渠道数为 n × ( n − 1 ) ÷ 2','当成员间没有直接联系时，数一数实际连线'][j]);
   return true
 }
 if(kind==='versions'){
  let fix=cue('再查十家/再查',.83,1.32),warn=cue('两个分馆',.36,.6);
  for(let i=0;i<10;i++){
   let x=196+(i%5)*222,y=i<5?252:395,old=(i===3||i===7)&&warn>.1&&fix<(i===3?.24:.73);
   let green=j===2&&fix>.1&&i<fix*10,ok=i<plus(.09,2)*10;
   let c=old?RED:green?SEA:OCEAN;
   box(x-93,y-61,186,122,14,W);
   ftext('分馆 '+String(i+1).padStart(2,'0'),x,y-30,23,STEEL);
   if(ok){
    disk(x-49,y+19,20,c);if(old)cross(x-49,y+19,15,W);else tick(x-49,y+19,21,W);
    ftext(old?'旧表':j===0?'已读':'新版',x+21,y+19,27,c)
   }
  }
  say(['10 份通知都送到，能证明都换好了吗？','打开提交记录，才发现还有 2 家用旧表','解决链接权限问题，再检查实际交回的版本'][j]);
  return true
 }
 if(kind==='swot'||kind==='grid'){
  let risk=kind==='swot',show1=cue('车辆老旧',.22),show2=cue('雨季',.58);
  let rows=risk?['司机熟悉地形','车辆老旧','新公路通车','雨季可能塌方']:['领导 · 令其满意','主任 · 重点管理','外围 · 适时监督','住户 · 随时告知'];
  let copy=risk?['S  优势','W  劣势','O  机会','T  威胁']:['高权力 / 低利益','高权力 / 高利益','低权力 / 低利益','低权力 / 高利益'];
  let xys=[],sel=risk?j<1?(show1>.1?1:0):j===1?(show2>.1?3:2):-1:[1,0,3,2][j];
  for(let i=0;i<4;i++){
   let x=444+i%2*450,y=i<2?243:384,c=[OCEAN,risk?RED:SEA,SEA,risk?RED:OCEAN][i];
   let vis=risk?[true,show1>.1,j>=1,show2>.1][i]:[1,0,3,2][i]<=j;
   let on=(risk&&j===2?i%2===1:i===sel)&&vis;
   box(x-218,y-64,436,128,14,on?c:W);
   ftext(copy[i],x,y-30,23,on?W:STEEL);
   if(vis){
    ftext(rows[i],x,y+19+5*hover(.67,i)*(on?.33:0),31,on?W:INK);
    if(on)disk(x-190,y-36,6,GOLD)
   }else dash(x-80,y+27,x+80,y+27,pl[3],4,[8,8],-secs*19)
  }
  if(risk){
   ftext('内部',145,247,30,INK);ftext('外部',145,394,30,INK);
   if(j===2){disk(893,314,26,GOLD);ftext('＋',893,314,33,INK)}
  }else{
   arrow(190,456,190,190,OCEAN,4,13);
   ftext('权',138,295,24,INK);ftext('力',138,330,24,INK);
   arrow(226,466,1110,466,OCEAN,4,13);
   ftext('利益',1166,444,24,INK)
  }
  say(risk&&j===2?'旧车遇上连续降雨，故障的可能性会怎样变化？':info);
  return true
 }
 if(kind==='clocks'){
  let end=1123,ev=740;
  let points=[147,ev,end],titles=['今天下单','下月断货','库存耗尽'];
  for(let h=0;h<3;h++){
   let x=points[h],on=[1,0,2][j]===h;
   let c=on?OCEAN:STEEL;
   if(h<2){
    let y=313;
    let hit=!h?j===0:j===2;
    line(x,y,points[h+1],y,pl[3],7);
    if(hit)line(x,y,mix(x,points[h+1],out(t)),y,k,10);
   }
   glyph(['签','箱','险'][h],x,231+hover(.63,h)*3,.59,c);
   disk(x,313,on?20:15,c,W,4);ftext(titles[h],x,380,28,c)
  }
  if(j!==1)label(j===0?'离事件还有多久？':'存量可支撑 10 天',j===0?446:928,254,W,INK,24,310,11);
  else{arrow(377,258,191,298,RED,5,12,slide);label('最晚行动时间',451,226,W,RED,25,257,11)}
  say(['邻近性  ·  事情发生的时间离现在有多近','紧迫性  ·  采取行动以前还剩多长时间','潜伏期  ·  事件发生到影响显现的时间'][j]);
  return true
 }
 if(kind==='emv'){
  let r=cue('四成',.13),yes=cue('期望净收益四万/期望净收益',.37);
  box(77,278,104,96,16,NIGHT);ftext('决策',129,326,29,W);
  line(181,326,316,256,SEA,4);
  line(181,326,316,411,j>0?OCEAN:pl[3],4);
  for(let h=0;h<2;h++){
   let y=193+122*h,c=h?RED:SEA,p=h?r:1;
   line(341,256,mix(341,591,p),mix(256,y,p),c,4);
   if(p>.08){
    label(h?'40%':'60%',479,h?305:205,W,c,24,112,10);
    box(591,y-29,220,59,12,c);
    ftext(h?'亏 5 万':'赚 10 万',701,y,29,W)
   }
  }
  chipNum('甲',332,256,38,SEA);chipNum('乙',332,411,38,j>0?OCEAN:pl[3]);
  if(yes>.01){
   box(858,193,333,116,14,W);
   ftext('6 万 − 2 万',1024,225,25,STEEL);
   ftext('4 万',1024,274,39,SEA)
  }
  if(j>0){
   line(372,411,mix(372,847,slide),411,OCEAN,4);
   label('确定收益',617,411,W,OCEAN,26,209,12);
   box(858,371,333,80,14,W);ftext('3 万',1024,411,33,OCEAN);
  }
  if(j===2)tick(1149,258,32,SEA,show);
  say(['甲的期望净收益 ＝ 60% × 10 ＋ 40% × (−5) ＝ 4 万元','乙的净收益确定为 3 万元','只比期望值选甲，再检查能否承受亏损 5 万元'][j]);return true
 }
 if(kind==='tornado'){
   if(j<2){
    let base=743;
    for(let h=0;h<3;h++){
     let y=232+86*h;
     let w=[357,209,65][h]*(j===1?1:h===0?plus(.59,1.62):h===2?cue('运费',.24,1.04):0);
     ftext(['设备单价','采购数量','运费'][h],190,y,27,INK);
     box(316,y-30,846,60,6,W);
     if(w>0){
      box(base-w,y-23,w,46,4,SEA);box(base,y-23,w,46,4,OCEAN);
     }
    }
    line(base,185,base,452,INK,4);
    if(j===1)arrow(1179,213,1179,427,RED,4,13,slide);
   }else{
    let at=808;
    box(69,190,1141,265,16,W);
    for(let h=0;h<21;h++){
     let height=182*Math.exp(-((h-10)**2)/29)*(h%2?.939:1);
     let x=100+h*52;
     box(x,417-height*plus(hot.a+h*.12,.56),41,height*plus(hot.a+h*.12,.56),4,x<at?SEA:ORANGE);
    }
    dash(at,199,at,432,INK,4,[11,8],secs*9);label('六月底',at,207,NIGHT,W,23,151,8);
    ftext('准时',243,260,29,SEA);ftext('逾期',1064,268,29,DARKGOLD);
   }
   say(['敏感性分析  ·  每次改变一个参数，观察成本变化','龙卷风图  ·  影响范围越大，横条越长，位置越靠上','模拟  ·  准时交货的次数 ÷ 模拟总次数  （示意）'][j]);return true
 }
 return typeof buyShow==='function'&&buyShow(kind,hot,s)
}
function buyShow(kind,hot,s){
 const {j,i,q,k,b,show,info}=hot;
 const riseVal=out(ramp(q,.1,.66));
 const say=(t=info,col=NIGHT)=>lessonStrip(640,510,1118,t,col,30);
 if(['fixed','award','ceiling'].includes(kind)){
  let pay=kind==='fixed',fp=kind==='ceiling',arr=pay?[[80,0,20],[80,10,0],[90,10,0]]:fp?[[100,10,0],[120,4,0],[120,2,0]]:[[100,10,0],[80,10,6],[80,10,6]];
  let lbl=pay?['固定总价','成本加固定费用','成本增加后']:fp?['目标价格','计算价格','实际支付']:['目标成本＋费用','节约后价格','买方应付'];
  const other=pay?'总价内的差额':fp?'利润':'节约奖励';
  const colors=[OCEAN,SEA,DARKGOLD];
  [pay?'实际成本':fp?'成本':'成本',pay?'固定费用':fp?other:'目标费用',pay||!fp?other:''].forEach((u,h)=>{
   if(!u)return;
   const x=249+h*332;
   disk(x-24,193,10,h===2?GOLD:colors[h]);ftext(u,x,193,24,STEEL,true,'left',262);
  });
  
  for(let h=0;h<3;h++){
   let y=259+80*h,src=arr[h],tot=src.reduce((a,b)=>a+b);
   box(50,y-33,1178,66,12,h===j?W:'#ffffff86');
   ftext(lbl[h],183,y,26,h===j?INK:STEEL,true,'center',251);
   if(h>j){line(324,y,1040,y,pl[3],4);continue}
   let p=328,spread=fp?5.76:6.32;
   if(!fp&&!pay&&h===1)spread=6.32;
   src.forEach((amt,a)=>{
    if(amt<1)return;
    let w=amt*spread,duration=h<j?1:out(ramp(q,.05+a*.112,.4+a*.112)),hue=a===2?GOLD:colors[a];
    box(p,y-24,mx(1,duration*w),48,5,hue);
    if(duration>.68&&w>34)ftext(amt,p+w*.5,y,w>42?24:21,a===2?DARKGOLD:W,true,'center',w-6);
    p+=w;
   });
   if(j===h&&q<.42)continue;
   let value=(!pay&&!fp&&h===1)?'奖 6 万':tot+' 万';
   ftext(value,1135,y,30,h===j?OCEAN:INK);
  }
  if(fp&&j===2){
    let x=328+122*5.76;
    dash(x,302,x,459,RED,4,[8,7],-secs*9);
    label('限价 122 万',995,194,RED,W,23,214,10);
  }
  say((pay?['范围和合同条件不变，按约定总价支付 100 万','合规实际成本 80 万 ＋ 固定费用 10 万 ＝ 90 万','费用仍为 10 万，合规成本增加到 90 万，合计 100 万']:fp?['目标利润 10 万，实际超支 20 万，卖方承担 30%','利润调整为 10 − 20 × 30% ＝ 4 万，计算价格 124 万','取 124 万与最高限价 122 万中的较小值，支付 122 万']:['目标成本 100 万 − 实际成本 80 万 ＝ 节约 20 万','卖方得 20 × 30% ＝ 6 万奖励，费用共 16 万','买方支付 80 ＋ 10 ＋ 6 ＝ 96 万元'])[j]);
  return true
 }
 if(kind==='claims'){
  let x0=151,w=326;
  let title=['事件发生','发意向通知','交报告和资料','监理作出回应'];
  let acts=[['从事件发生算起','发出书面索赔意向通知'],['从通知发出算起','提交索赔报告和有关资料'],['从监理收件算起','答复或要求补充资料']][j];
  label('教材程序示例',218,199,W,STEEL,23,295,12);
  for(let h=0;h<=3;h++){
   let x=x0+h*w,y=333;
   let col=h<j?SEA:h===j?OCEAN:pl[3];
   let progress=h<j?1:h===j?riseVal:0;
   if(h<3){
    line(x,y,x+w,y,pl[3],6);
    if(progress>.01){
     line(x,y,x+w*progress,y,col,7);
     if(h===j)disk(x+w*progress,y,13,GOLD,W,4);
     if(h===j){
      arc(x+w/2,260,45,-PI*.5,TAU*(mx(.001,progress)-.25),col,6);
      ftext('28 天',x+w/2,260,23,col);
     }else ftext('28 天内',x+w/2,270,24,col);
    }
   }
   disk(x,y,16,h<j+1?OCEAN:W,INK,4);
   if(h===j)disk(x,y,6,GOLD);
   ftext(title[h],x,405,27,h>j+1?MUTE:INK);
  }
  say(acts.join('，28 天内')+(j===2?'（依合同和法律）':''));
  return true
 }
 if(kind==='slack'){
   let x0=259,w=153;
   let late=cue('晚交场地/三天',.14,1.12);
   for(let h=0;h<5;h++){
    let x=x0+w*h;
    ftext('第 '+(h+1)+' 天',x+w/2,211,23,STEEL);
    box(x+4,249,w-8,66,11,j>0?SEA:pl[3]);
    if(j>0)ftext('余量',x+w/2,282,24,W);
    box(x+4,348,w-8,66,11,pl[1]);
   }
   ftext('总时差',152,282,28,INK);ftext('实际延误',152,381,28,INK);
   box(x0+4,348,mx(0,late*3*w-8),66,11,RED);
   if(late>.52)ftext('晚 3 天',x0+w*1.5,381,28,W);
   if(j>0){label('余 2 天',x0+4*w,381,W,SEA,25,256,10);tick(1119,283,42,SEA,slide0())}
   function slide0(){return j===1?riseVal:1}
   say(['要求顺延三天，先查这项工作还有多少余量','若延误可被现有时差完全吸收，总工期不因此延长','工期和费用分别举证，还要考虑责任归属和实际损失'][j]);return true
 }
 if(kind==='engagement'){
   let x0=155,w=241;
   let pos=[1,3],move=cue('调整围挡/安排现场',.72,.92);
   for(let h=0;h<5;h++){
    let x=x0+w*h;
    let current=h===1,should=h===3&&j>0;
    box(x-108,250,216,190,16,current?APRICOT:should?AQUA:W);
    ftext(['不了解','抵制','中立','支持','领导'][h]+'型',x,289,28,INK);
    if(current||should){
     chipNum(current?'C':'D',x,365,39,current?RED:SEA);
     label(current?'当前态度':'期望态度',x,202,current?RED:SEA,W,24,211,10)
    }
   }
   if(j>0){
    const start=x0+w+57,stop=x0+3*w-57;
    arrow(start,366,stop,366,OCEAN,5,12,j>1?1:riseVal);
    if(move>.01){disk(mix(start,stop,move),366,13,GOLD,INK,3);label('待验证',634,410,NIGHT,W,21,175,8)}
   }
   say(['店主反对招牌被挡，在“抵制型”下标记 C','希望他支持分时施工，在“支持型”下标记 D','看样、调整围挡、再次询问，确认是否真的转为支持'][j]);return true
 }
 if(kind==='accuracy'){
  const x=d=>173+116*(d-5),a=x(7.35),v=x(12),fy=345;
  line(x(5),fy,x(13),fy,INK,5);
  for(let h=5;h<=13;h++){
   line(x(h),fy-10,x(h),fy+11,INK,4);ftext(h,x(h),fy+42,25,STEEL)
  }
  ftext('天',1169,fy,28,INK);
  if(j===2){
   box(x(8),fy-14,mx(1,(v-x(8))*riseVal),28,8,TEAL);
   label('参考区间  8 至 12 天',x(10),278,W,SEA,26,360,11)
  }
  dash(a,251,a,344,OCEAN,3,[6,7],-16*secs);disk(a,fy,13,OCEAN,W,3);
  label('预计 7.35 天',a,223,OCEAN,W,24,244,11);
  if(j>0){
   dash(v,251,v,344,RED,3,[6,7],16*secs);disk(v,fy,13,RED,W,3);
   label('实际 12 天',v,223,RED,W,24,226,11);
   if(j===1){
    arrow(a+25,280,v-27,280,NIGHT,5,12,riseVal);
    label('相差 4.65 天',mix(a,v,.5),278,W,NIGHT,24,275,9);
   }
  }
  say(['写到小数点后两位，看起来很精确','小数位更多，不保证更接近真实结果','列出类似线路、估计区间和把握程度，一起说明'][j]);return true
 }
 if(kind==='stream'){
  let xx=145,w=990;
  const vals=[10,40,10],texts=['检修','等签字','等交接'];
  let y=332,cols=[SEA,OCEAN,LILAC];
  for(let h=0;h<3;h++){
    let size=vals[h]*w/60;
    let reveal=cue(['检修','等签字','交接'][h],.12*h,.71),center=xx+size/2;
    label(texts[h],center,y-89,W,cols[h],26,217,11);
    box(xx+2,y-36,size-4,72,8,pl[1]);
    if(reveal>.001)box(xx+2,y-36,(size-4)*reveal,72,8,cols[h]);
    if(reveal>.54)ftext(vals[h]+' 分钟',center,y,27,W);
    if(j>0&&h===1){
     let t=j===1?riseVal:1;
     line(xx+9,392,xx+size*t-9,392,INK,3);
     if(t>.3)ftext(j===2?'授权人员分时到场':'最长的一段在等签字',center,429,26,INK);
    }
    xx+=size;
  }
  say(['总耗时 10 ＋ 40 ＋ 10 ＝ 60 分钟，实际检修只用 10 分钟','把每段等待也画上去，看见改进的机会','保留必要安全检查，再看总耗时是否真的缩短'][j]);return true
 }
 if(kind==='lead'){
  let x0=134,w=253;
  let col=[OCEAN,SEA,RED][j];
  let begin=j===1?2:0,end=j===2?2:4;
  for(let h=0;h<5;h++){
   let x=x0+w*h;
   if(h!==4)line(x,255,x+w,255,pl[3],5);
   ftext('周'+['一','二','三','四','五'][h],x,204,24,INK);
   disk(x,255,h%2?9:15,h%2?MUTE:OCEAN,W,3);
   if(h%2===0)ftext(['提交申请','进车间','交车'][h/2],x,311,29,INK);
  }
  let start=x0+begin*w,length=w*(end-begin);
  box(start,367,length,67,13,W);box(start,367,length*riseVal,67,13,col);
  if(riseVal>.49)ftext(b+'  ·  '+(end-begin)+' 天',start+.5*length,399,30,W);
  say();return true
 }
 if(kind==='nps'){
  let n=[60,25,15],c=[SEA,STEEL,RED];
  for(let h=0;h<100;h++){
   let x=89+(h%20)*31,y=224+43*Math.floor(h/20),g=h<60?0:h<85?1:2;
   let m0=plus(.3+.063*h,.38);
   if(m0>.05)disk(x,y,11.6*m0,c[g]);
  }
  let state=['推荐者  9～10 分','中立者  7～8 分','贬损者  0～6 分'];
  for(let i=0;i<3;i++){
   let y=231+i*85;
   box(738,y-35,449,70,15,W);
   ftext(state[i],769,y,26,c[i],true,'left',286);ftext(n[i]+' 人',1119,y,28,c[i])
  }
  if(j>0){line(77,432,691,432,INK,3);label('分母 100 人',385,434,NIGHT,W,22,197,9)}
  say(j===2?'净推荐值  ＝  60 ÷ 100 × 100 − 15 ÷ 100 × 100  ＝  45':j?'中立者不参与相减，仍计入全部受访者':'100 位乘客，分为推荐者、中立者、贬损者');return true
 }
 return typeof mathShow==='function'&&mathShow(kind,hot,s);
}
function mathShow(kind,hot,s){
 const {j,q,info,b,k,show}=hot,run=out(ramp(q,.1,.7)),tick0=(q-.18)*1.3;
 const say=(t=info,bg=NIGHT)=>lessonStrip(640,510,1114,t,bg,30);
 if(kind==='cpk'||kind==='ucl'||kind==='tolerance'){
  let cap=kind==='tolerance',both=kind==='cpk';
  let ll=cap?9:both?490:7,rr=cap?11:both?510:13,mean=cap?10:both?502:10;
  let left=189,right=1088,fx=a=>mix(left,right,(a-ll)/(rr-ll)),m=both?502:10,point=fx(m);
  if(!cap){
   let unit=both?2:1;
   let xy=[left-50,392];
   let values=[];
   let top=148;
   for(let n=0;n<=180;n++){
    let u=mix(ll-.38*unit,rr+.38*unit,n/180),x=fx(u),y=392-top*Math.exp(-(((u-mean)/unit)**2)/2)*plus(.25,1.53);
    xy.push(x,y);values.push([x,y]);
   }
   xy.push(fx(rr+.38*unit),392);
   poly(xy,both?SKY:AQUA);
   for(let h=1;h<values.length;h++)line(...values[h-1],...values[h],both?OCEAN:SEA,3);
   line(78,392,1199,392,INK,4);
   for(let a of [ll,mean,rr]){
    let x=fx(a);
    dash(x,242,x,396,a===mean?OCEAN:RED,3,[9,7],-10*secs);
    ftext(a+(a===mean?(both?' 毫升':' 分钟'):''),x,429,26,INK);
    let ny=a===mean?193:226,tx=a===mean?'过程均值':(both?'规格':'控制')+(a===ll?'下限':'上限');
    label(tx,x,ny,W,INK,23,198,9)
   }
   if(both){
    [ll,rr].forEach((x,i)=>{
     let end=fx(x),from=point+(i?16:-16),y=301,d=abs(x-mean),col=i>0&&j===2?SEA:INK;
     let p=plus(i?.64:1.38,1.0);arrow(from,y,end+(i?-11:11),y,col,4,12,p);
     if(p>.85)label(d+' 毫升',mix(from,end,.52),y,col,W,24,136,8);
    });
   }else{
    if(j===0){
     label('白班',391,296,NIGHT,W,24,149,8);label('夜班',899,296,W,MUTE,24,154,8)
    }else for(let v of [-3,-2,-1,1,2,3]){
      line(fx(v+10),392,fx(v+10),381,INK,3);
    }
   }
   say((both?['距上限 8 毫升，距下限 12 毫升，均值偏向上限','标准差 σ ＝ 2 毫升，3σ ＝ 6 毫升','Cpk ＝ min(8，12) ÷ 6 ≈ 1.33，较近一侧决定结果']:['先按班次分层，分别看各组的用时','白班单次用时示意  ·  均值 10 分钟，标准差 1 分钟','单值示意  ·  10 ± 3 × 1，控制界限为 7 分钟和 13 分钟'])[j]);
  }else{
    let x0=fx(9),x1=fx(10),limit=fx(10.5),end=j?mix(x1,fx(11),j===1?run:1):x1;
    box(x0,289,fx(11)-x0,42,9,W);box(x0,289,limit-x0,42,9,AQUA);
    box(x0,298,x1-x0,24,6,SEA);if(j)box(x1,298,end-x1,24,6,end>limit?RED:OCEAN);
    dash(limit,212,limit,419,RED,4,[8,7],secs*11);
    disk(end,310,15,end>limit?RED:SEA,W,4);
    label('容忍上限  10.5 万',limit,207,RED,W,24,287,10);
    label('阶段预算 10 万',x1-17,398,NIGHT,W,25,232,11);
    if(j)label('预计 11 万',fx(11),398,W,RED,25,202,10);
    else ftext('9 万',x0,398,24,STEEL);
    if(j&&end>limit)warningIcon(1138,244,.55+.018*hover(1),GOLD);
    say(j===0?'阶段预算 10 万元，允许最多超出 5000 元':j===1?'预测越界就要报告，无须等到支出真正超标':'项目管理委员会重新评估继续投资的理由')
  }
  return true;
 }
 if(kind==='irr'){
  let x=129,y=316,w=612;
  arrow(x,450,x,186,INK,4,13);
  arrow(x-29,y,x+w+35,y,INK,4,13);
  let pts=[[214,214],[656,418]],t1=cue('提高到',.19),through=j===0?cue('负三万',.29,.88):1;
  for(let m=0;m<2;m++){
   let [xx,yy]=pts[m],z0=m?RED:SEA;
   if(m&&!t1)continue;
   dash(xx,yy,xx,y,z0,3,[6,8],-secs*12);
   disk(xx,yy,10,z0);label(m?'−3 万元':'＋3 万元',xx+117,yy,z0,W,23,177,9);
   ftext(m?'20%':'15%',xx,y+(m?-34:37),26,z0);
  }
  if(through>.01)line(...pts[0],mix(214,656,through),mix(214,418,through),OCEAN,5);
  if(j>0){
   disk(435,y,13,GOLD,INK,4);
   line(435,291,435,259,INK,3);
   label('约 17.5%',506,241,NIGHT,W,25,220,9)
  }
  ftext('净现值',905,218,27,STEEL);ftext('折现率',1106,218,27,STEEL);
  ['3 万元','−3 万元','0'].forEach((v,n)=>{
   if(n===2&&!j)return;
   const c=n===0?SEA:n===1?RED:OCEAN;
   box(818,249+n*72,383,61,12,W);
   ftext(v,903,280+n*72,27,c);
   ftext(['15%','20%','约 17.5%'][n],1100,280+n*72,27,c);
  });
  say(j===1?'线性插值  ·  15% ＋ 3 ÷ (3 ＋ 3) × 5% ＝ 17.5%':info);
  return true
 }
 if(kind==='payback'){
  let dyn=j===2,v=[-100,...(dyn?[60,50]:[66,60.5])],bal=[-100,-100+v[1],v[1]+v[2]-100];
  let title=['期初投资','第 1 年','第 2 年'];
  for(let h=0;h<3;h++){
   let x=263+376*h,c=h===0?RED:h===1?SEA:OCEAN,d=bal[h],live=h<=j+1;
   box(x-172,190,344,266,15,W);
   ftext(title[h],x,227,27,STEEL);
   if(live){
    ftext((v[h]>0?'＋':'')+v[h]+' 万',x,287,37,c);
    box(x-137,337,274,70,13,d>0?AQUA:APRICOT);
    ftext(d>0?'累计转正 '+d+' 万':'还差 '+abs(d)+' 万',x,372,25,INK)
   }else for(let d=-1;d<2;d++)disk(x+20*d,298,4,pl[3]);
   if(h<2){let y=308;
    disk(x+188,y,21,NIGHT);arrow(x+179,y,x+197,y,W,3,7,plus(.3+h*.57,.65))
   }
  }
  say(j===2?'按 10% 折现  ·  1 ＋ 40 ÷ 50 ＝ 1.8 年':j===1?'假设年内均匀回收  ·  1 ＋ 34 ÷ 60.5 ≈ 1.56 年':'第一年回收 66 万元，距收回全部投资还差 34 万元');
  return true
 }
 if(kind==='interest'||kind==='npvr'||kind==='pw'){
   let single=kind==='interest',pv=kind==='pw';
   let rows=single?[['单利','8000','＋ 400','＋ 400','8800 元'],['复利','8000','＋ 400','＋ 420','8820 元']]:pv?[['甲','30 万','＋ 11 ÷ 1.1','40 万元'],['乙','41 万','＋ 0','41 万元']]:[['第 1 笔','50 万','今天投入','50 万元'],['第 2 笔','55 万','折现 ÷ 1.1','50 万元']];
   let head=single?['方法','本金','首年利息','次年利息','两年本利和']:pv?['设备','现在付','后付折现','费用现值']:['投资','名义金额','换算','投资现值'];
   const cx=t=>(single?[158,344,569,801,1073]:[171,425,732,1071])[t];
   head.forEach((t,i)=>ftext(t,cx(i),212,25,STEEL));
   rows.forEach((r,d)=>{
    let y=294+108*d,col0=d===0?OCEAN:SEA;
    box(55,y-46,1170,92,14,W);
    r.forEach((v,i)=>{
     let last=i===r.length-1;
     if(single&&d>0&&j===0&&i>1)return;
     if(!single&&j===0&&last&&q<.69)return;
     if(i===0){label(v,cx(i),y,col0,W,27,190,10);return}
     let active=single&&d===1&&j>0&&i===3;
     if(active)box(cx(i)-93,y-31,186,62,12,GOLD);
     ftext(v,cx(i),y,last?34:30,last?col0:INK,true,'center',single?207:278)
    });
   });
   if(pv&&j===2)tick(1180,295,22,SEA,show);
   say(single&&j===2?'多出的 20 元，来自第一年 400 元利息再生利息':info);return true
 }
 return typeof optimizeShow==='function'&&optimizeShow(kind,hot,s);
}
function optimizeShow(kind,hot,s){
 const {j,q,b,show,info}=hot;
 const say=(t=info)=>lessonStrip(640,511,1146,t,NIGHT,30);
 const explain=(title,rows,u=rows.length,start=736,width=465)=>{
   box(start,190,width,265,17,W);label(title,start+width*.5,230,NIGHT,W,25,width-34,10);
   let gap=mn(52,170/rows.length);
   rows.forEach((h,d)=>{
    let y=365+gap*(d-(rows.length-1)/2);
    if(d<u)ftext(h,start+width*.5,y+6*(1-(d===u-1?show:1)),gap>48?29:25,d===u-1?OCEAN:INK,true,'center',width-34);
    else line(start+width*.34,y,start+width*.66,y,pl[3],4);
   });
 };
 const matrix=(columns,rows,cells,colors={},opts={})=>{
   const {x=228,y=284,w=150,h=72,fs=29,offset=132}=opts;
   for(let g=0;g<columns.length;g++)ftext(columns[g],x+w*g,y-h*.91,24,STEEL,true,'center',w-10);
   rows.forEach((v,r)=>{
    ftext(v,x-offset,y+h*r,25,INK,true,'center',offset*1.26);
    columns.forEach((_,c)=>{
     let X=x+w*c,Y=y+h*r,k=colors[''+r+c],str=cells[r][c];
     box(X-w*.5+3,Y-h*.5+3,w-6,h-6,10,k||W);
     if(str!=null)ftext(str,X,Y,fs,!k||[GOLD,SKY,AQUA,APRICOT].includes(k)?INK:W,true,'center',w-18);
    });
   })
 };
 if(['feasible','optimal'].includes(kind)){
  let solve=kind==='optimal';
  let X=v=>112+78*v,Y=v=>430-39*v;
  const a=solve?1:plus(.16,1.32),u=solve?1:plus(1.7,1.3);
  for(let t=1;t<7;t++){
   line(X(t),Y(0),X(t),Y(6),pl[1],2);
   line(X(0),Y(t),X(6.3),Y(t),pl[1],2)
  }
  if(solve||j>0)alpha(solve?1:plus(hot.a,.89),()=>poly([X(0),Y(0),X(5),Y(0),X(4),Y(3),X(0),Y(5)],AQUA));
  arrow(X(0),Y(0),X(0),Y(6.35),INK,4,11);
  arrow(X(0),Y(0),X(7),Y(0),INK,4,11);
  ftext('y',X(0)-39,Y(6.02),26,INK);ftext('x',X(7)+22,Y(0),26,INK);
  [3,5].forEach(v=>ftext(v,X(0)-27,Y(v),22,STEEL));
  [0,4,5].forEach(v=>ftext(v,X(v),Y(0)+26,22,STEEL));
  line(X(0),Y(5),X(a*6.12),Y(5-3.06*a),OCEAN,5);
  if(u>.06)line(X(3),Y(6),X(3+2*u),Y(6-6*u),SEA,5);
  if(j>0||solve){
    for(let [xx,yy]of [[0,5],[4,3],[5,0]])disk(X(xx),Y(yy),9,NIGHT,W,2);
    if(j===2){
     let value=solve?25:mix(5,25,smooth(clamp(q*1.6)));
     let ax=mx((value-3*6)/4,0);
     dash(X(ax),Y((value-4*ax)/3),X(value/4),Y(0),RED,4,[13,7],secs*12);
     if(value>24.6){disk(X(4),Y(3),13,GOLD,INK,3);label('(4，3)',X(4)+103,Y(3)-15,NIGHT,W,24,147,9)}
     if(!solve)arrow(211,372,318,301,RED,4,12,show)
    }
  }
  if(!solve)explain(['资源边界','共同满足的区域','目标函数'][j],['x ＋ 2y ≤ 10','3x ＋ y ≤ 15',j===2?'最大化  4x ＋ 3y':'x ≥ 0，y ≥ 0'],j?3:2);
  else explain(['两条约束取等号','第二式乘 2，再相减','比较各顶点收益'][j],j===2?['(0，5) → 15','(5，0) → 20','(4，3) → 25']:j?['6x ＋ 2y ＝ 30','5x ＝ 20','x ＝ 4，y ＝ 3']:['复核  x ＋ 2y ＝ 10','机时  3x ＋ y ＝ 15'],j?3:2);
  say(solve?['两条边界相交，意味着两种资源都被用完','6x ＋ 2y 减去 x ＋ 2y，得到 5x ＝ 20','4 × 4 ＋ 3 × 3 ＝ 25，收益 2.5 万元'][j]:['把复核时间与机时的上限分别画出来','两种任务的批数都非负，再取两个限制的公共部分','向收益增加的方向平移，最后接触可行域的点给出最优解'][j]);return true
 }
 if(['cycle','potential'].includes(kind)){
  const cost=kind==='potential',c0=cost?{'00':GOLD,'01':SEA,'11':SEA,'10':SEA}:{'00':RED,'01':SEA,'10':j?SEA:null,'11':j?RED:null};
  let values=cost?[[1,3],[2,8]]:[['−1 件','＋1 件'],[j?'＋1 件':'',j?'−1 件':'']];
  matrix(cost?['甲馆 · −3','乙馆 · 3']:['甲馆','乙馆'],cost?['一仓 · 0','二仓 · 5']:['一仓','二仓'],values,c0,{x:322,w:194,offset:190,y:283,h:100,fs:32});
  if(cost){
    explain(j===0?'有运量格的单位运费':'空格检验数',['行位势 ＋ 列位势','减去该格单位运费','0 ＋ (−3) − 1 ＝ −4'],j+2);
    say(['有运量时，行位势与列位势相加等于单位运费','一仓到甲馆处于空格，算出检验数 −4','按本例的符号约定，已无正检验数，不能再降费用'][j])
  }else{
   if(j>0){
    arrow(648,271,648,396,STEEL,4,12,show);
    if(j===2)label('行列合计不变',413,454,W,INK,23,275,10)
   }
   explain(j<2?'运量一增一减':'按单位运费计算',j<2?['一仓  −1 ＋ 1 ＝ 0','二仓  +1 − 1 ＝ 0','两馆收到的总数不变']:['增加  3 ＋ 2 ＝ 5 元','减少  1 ＋ 8 ＝ 9 元','净变化  −4 元'],[1,3,3][j]);
   say();
  }
  return true
 }
 if(kind==='reduce'||kind==='assign'){
  const first=kind==='reduce';
  const orig=[[4,1,3],[2,0,5],[3,2,2]],row=[[3,0,2],[2,0,5],[1,0,0]],colM=[[2,0,2],[1,0,5],[0,0,0]],next=[[1,0,1],[0,0,4],[0,1,0]];
  let chosen=['01','10','22'];
  let view=first?[orig,row,colM][j]:j===0?colM:j===1?(q>.67?next:colM):q>.45?orig:next;
  let c={};
  if(first){
   for(let d=0;d<3;d++)c[j===2?d+'0':'0'+d]=[OCEAN,SEA,SEA][j]
  }else if(j===0)c={'01':RED,'11':RED};
  else if(j===1&&q<=.67)c={'00':SKY,'02':SKY,'10':GOLD,'12':SKY,'21':APRICOT};
  else chosen.forEach(h=>c[h]=SEA);
  matrix(['岗位 1','岗位 2','岗位 3'],['甲','乙','丙'],view,c,{x:243,y:267,w:159,h:75,offset:137,fs:30});
  if(!first&&j===1&&q<=.67){
   line(402,238,402,450,RED,4);line(172,417,627,417,RED,4);
  }
  let phrases=first?[['甲  4、1、3','每行只能取一格','每列也只能取一格'],['行最小值 1、0、2','甲行同时减去 1','每个方案都少 3 小时'],['第一列再减去 1','第二、三列已有零','所有方案再少 1 小时']]:
   [['甲和乙同时选岗位 2','同一列的零相互冲突','需要 3 个独立零'],['两条线盖住全部零','未覆盖格减 1','交叉处加回 1'],['甲 → 2，乙 → 1','丙 → 3','1 ＋ 2 ＋ 2 ＝ 5 小时']];
  explain(first?['工时原表','每行都减最小值','每列再减最小值'][j]:['零不够独立','用最少的线覆盖零','回到原表算总工时'][j],phrases[j],Math.ceil(q*4.5)+1);
  say(info);return true
 }
 if(kind==='dynamic'){
  if(j===0){
   matrix(['乙、丙可用','最佳安排','收益'],['方案一','方案二'],[['1 份','给丙','5'],['2 份','都给乙','8']],{'02':SEA,'12':SEA},{x:260,w:154,y:285,h:97});
   explain('从最后两家算起',['固定可分配的份数','保留最优收益','还要保留分配去向']);
  }else{
   let results=[8,9,6];for(let x=0;x<3;x++){
     let y=234+92*x,h=x===1?SEA:OCEAN;
     ftext('甲 '+x+' 份',159,y,25,INK);box(226,y-29,407,58,11,W);
     box(226,y-29,results[x]*45*(j===1?plus(hot.a+.49*x,.67):1),58,11,h);ftext(results[x],676,y,29,h);
   }
   explain(j===1?'三种分法':'反查决策',['甲 1 份的收益为 4','余 1 份给丙得 5','4 ＋ 5 ＝ 9'],j===1?(q>.6?3:1):3);
  }
  say();return true
 }
 if(kind==='shortest'||kind==='tree'){
  let tree=kind==='tree',X=[130,382,382,635],Y=[327,213,436,327],name=tree?['甲','乙','丙','丁']:['起','乙','丙','终'];
  let drop=tree&&j===2?cue('删掉圈里',.87,.59):0;
  let e=tree?[[0,1,2],[1,3,3],[3,2,4],[2,0,6]]:[[0,1,4],[1,3,6],[0,2,5],[2,3,3]];
  for(let h=0;h<4;h++){
   let [a,d,value]=e[h],selected=tree?h<3&&secs>.5+1.52*h:j===0?h<2:h>1,cc=selected?(tree?SEA:h<2?OCEAN:SEA):pl[3];
   if(tree&&h===3&&j===2)cc=RED;
   let fx=mix(X[a],X[d],.51),fy=mix(Y[a],Y[d],.51);
   if(!(tree&&h===3&&drop===1)){
    alpha(tree&&h===3?1-drop:1,()=>{
     line(X[a],Y[a],X[d],Y[d],cc,6);
     if(selected){let anim=(secs*.4+.5*h)%1;disk(mix(X[a],X[d],anim),mix(Y[a],Y[d],anim),9,GOLD,INK,2)}
     chipNum(value,fx,fy,24,W,INK)
    })
   }
  }
  for(let t=0;t<4;t++)chipNum(name[t],X[t],Y[t],33,NIGHT);
  if(tree)explain(['从小到大选边','4 个顶点，只需 3 条边','从圈里去掉最贵的边'][j],['甲乙 2，乙丁 3','丁丙 4，回避成圈','2 ＋ 3 ＋ 4 ＝ 9'],j?3:1+round(q*2));
  else explain(['先记录暂定距离','丙到终点更快','确定最短路'][j],['经乙  4 ＋ 6 ＝ 10','经丙  5 ＋ 3 ＝ 8','最短用时  8 分钟'],j+1);
  say(info);return true
 }
 if(kind==='saddle'){
  let cols={'01':GOLD};
  if(!j)cols['00']=SEA;if(j===1)cols['11']=OCEAN;
  matrix(['乙选列 1','乙选列 2'],['甲选行 1','甲选行 2'],[[4,2],[5,1]],cols,{x:313,y:278,w:205,h:103,offset:186,fs:42});
  if(j===0){arrow(231,452,599,452,SEA,4,12,show)}
  explain(['先求每行的最小值','再求每列的最大值','两个界相等'][j],j===0?['第一行至少 2 分','第二行至少 1 分','保底选较大的 2']:j===1?['第一列最多 5 分','第二列最多 2 分','封顶选较小的 2']:['行最小 ＝ 2','列最大 ＝ 2','鞍点在第一行第二列'],1+ceil(q*3));
  say(j===2?'甲选第一行，乙选第二列，博弈值为 2':info);return true
 }
 if(['regret','choose'].includes(kind)){
  let careful=kind==='regret',scores=[[40,40],[20,80],[-20,100]],regret=[[0,60],[20,20],[60,0]],i=careful?1:[2,0,1][j],h=careful?'最大悔值':['最好','最差','平均'][j];
  const values=careful?regret.map(r=>mx(...r)):scores.map(r=>j===0?mx(...r):j===1?mn(...r):(r[0]+r[1])/2);
  let p=careful&&j===2?regret:scores,col={};
  if(careful&&j<2){col[j===0?'00':'21']=SEA;col['1'+j]=GOLD}
  else col[i+'2']=SEA;
  matrix(['冷清','火爆',h],['甲','乙','丙'],p.map((r,m)=>r.concat(careful&&j<2?null:values[m])),col,{x:221,y:265,w:159,h:76,offset:131,fs:30});
  let words=careful?[['冷清时最多赚 40','乙收益为 20','乙少赚 20'],['火爆时最多赚 100','乙收益为 80','乙少赚 20'],['甲、丙最大悔值 60','乙最大悔值 20','选乙，最大悔值最小']]:[['各行先找最大数','再从中取最大值','选丙，最高收益 100'],['各行先找最小数','再从中取最大值','选甲，保底收益 40'],['两种状态各占一半','乙  (20＋80) ÷ 2','选乙，平均收益 50']];
  explain(careful?(j===2?'悔值表':'收益表 · 同列相减'):['乐观准则','悲观准则','等可能准则'][j],words[j],1+ceil(q*2.7));
  say(info);return true
 }
 return typeof laterShow==='function'&&laterShow(kind,hot,s);
}
function laterShow(kind,hot,s){
 let {i,j,k,info,q,show,b,g}=hot;
 const say=t=>lessonStrip(640,510,1114,t||info,NIGHT,29);
 if(kind==='consumer'){
  const name=['复杂型','减少失调型','习惯型','寻求多样化'],imgs=['照','钱','店','饼'],example=['昂贵相机','高价相似品','惯用食盐','饼干常换味'];
  ftext('品牌差异大',467,198,25,INK);ftext('品牌差异小',957,198,25,INK);
  ftext('高介入',137,280,25,INK);ftext('低介入',137,397,25,INK);
  for(let h=0;h<4;h++){
   let X=467+490*(h===1||h===2?1:0),Y=h<2?280:397,on=h===j;
   let c=h%2?SEA:OCEAN;
   let ready=j>=h;
   box(X-233,Y-50,466,100,11,on?c:W);
   if(ready){
    let t=on?show:1;
    disk(X-165,Y,39,on?W:pl[0]);
    glyph(imgs[h],X-165,Y,.52*(.81+.19*pop(t)),c);
    ftext(name[h],X+30,Y-16+5*(1-t),29,on?W:INK);
    ftext(example[h],X+30,Y+21,22,on?W:STEEL);
   }else ftext('？',X,Y,34,MUTE);
  }
  say(b+'  ·  '+info);return true;
 }
 if(kind==='salary'){
   let X=q=>144+q*.485,v0=X(500),w0=X(1000),end=X(2000);
   line(X(0),428,X(2000)+39,428,INK,4);
   for(let h=0;h<5;h++){
    line(X(500*h),428,X(500*h),438,INK,4);
    ftext(5000+500*h,X(h*500),458,23,STEEL)
   }
   let p=j?plus(s[1].a,.84):0;
   label('等级一',171,335,W,INK,26,165,11);
   label('等级二',171,229,W,INK,26,165,11);
   if(p>0)box(w0-p*242.5,317,p*485,38,9,TEAL);
   for(let h=0;h<2;h++){
     let xx=h?end:w0,yy=h?229:335,c=h?SEA:OCEAN;
     dash(xx,yy,xx,425,c,3,[9,7],secs*15);
     disk(xx,yy,15,c,W,4);
     label((h?'7000':'6000')+' 元',xx,yy-49,c,W,24,180,10);
   }
   if(j!==1){
    arrow(w0+33,239,end-23,239,NIGHT,5,13,plus(.63,1));
    label('级差 1000 元',mix(w0,end,.51),239,NIGHT,W,24,208,10)
   }
   if(j)ftext('同一等级的上下限',w0,389,24,SEA);
   say();return true
 }
 if(kind==='english'){
   let sentences={
    'b26.1a':[['Deliverable','A new queuing system was delivered.'],['Outcome','Visitors book their slots online.'],['Benefit','Waiting time fell by 50%.']],
    'b26.1b':[['Submit','The team submitted a change request.'],['Approve','The board approved the request.'],['Implement','The team implemented the change.']],
    'b26.2a':[['Increased by','Requests increased by 10%.'],['Increased to','Requests increased to 120.'],['Percentage points','The rate rose by 10 percentage points.']],
    'b26.2b':[['Must / Should','We must review it. / We should review it.'],['May','It may cause a delay.'],['Not necessarily','Lower cost does not necessarily mean higher efficiency.']]
   }[part.ref];
   for(let h=0;h<3;h++){
    let x=58,y=222+96*h;
    const [term,example]=sentences[h],active=h===j;
    box(x,y-42,1160,84,15,active?NIGHT:W);
    ftext(term,x+31,y,27,active?GOLD:STEEL,true,'left',263);
    line(x+302,y-20,x+302,y+20,active?'#a8cef37a':pl[3],2);
    if(h<=j){
     let intensity=active?show:1;
     ftext(example,x+339,y+8*(1-intensity),32,active?W:INK,true,'left',785);
     if(active)box(x+339,y+28,109*show,4,2,TEAL);
    }else disk(x+339,y,5,pl[3]);
   }
   say(info);return true;
 }
 if(kind==='std'){
  const samples={
   'b24.2.1a':['软件获取、开发、运行、维护','含硬件、人员、设施和规程','抓住关键词，分清适用对象'],
   'b24.2.1c':['特定情境下能否完成借书','响应时间、故障恢复能力','借阅记录是否完整'],
   'b24.2.2a':['传感器厂商约定词义','看系统、通信和信息的关系','实体之间怎样交换信息'],
   'b24.2.2b':['先选服务，再做跨云迁移','用量账单按什么单位结算','用什么指标评价服务质量'],
   'b24.2.3':['统计运维属于哪类服务','约定服务质量指标与测量方法','检查工程师的知识与技能']
  }[part.ref];
  vScene(275,309,.739,chooseView(samples[j],g),.18+.8*q);
  label(b,274,494,k,W,25,416,11);
  for(let a of s){
   let y=251+114*a.i,selected=a.i===i,yy=y-52;
   box(520,yy,688,104,14,selected?NIGHT:W);
   if(a.early){
    let str=a.info.replace('·',' ');
    ftext(str,565,y-19,31,selected?GOLD:INK,true,'left',603);
    ftext(samples[a.j],565,y+22,24,selected?W:STEEL,true,'left',608);
    if(selected)box(529,y-31,6,62*show,3,TEAL);
   }else ftext(a.b,565,y,24,MUTE,true,'left',615);
  }
  return true
 }
 return false;
}

/* Scene actions share one clock with their captions and the learning page. */
function movePoint(hot,all){
 let {i,j,q,g,a,info,k,b}=hot;
 const prefix=part.ref;
 const nowPart=s=>mn(1,mx(0,(secs-(all[s]?.a??span))/((all[s]?.end??span)-(all[s]?.a??span)||1)));
 function tab(y=527,s=28){
  let n=all.length,w=mn(1170/n,363);
  for(let r of all){
   let x=640+(r.i-(n-1)*.5)*w,h=r.i===i,o=r.i<i;
   box(x-w*.47,y-29,w*.94,58,14,h?NIGHT:o?W:pl[1]);
   chipNum(r.i+1,x-w*.47+36,y,18,h?GOLD:o?AQUA:W,h?NIGHT:o?SEA:STEEL);
   ftext((prefix==='z21.2.3e1'?['端 · 采集','管 · 传输','云 · 综合分析'][r.i]:r.b),x+19,y,s,h?W:o?INK:STEEL,true,'center',w*.94-82);
   if(h)box(x-w*.4,y+25,w*.8*q,4,2,TEAL)
  }
 }
 function panel(A,B,X,Y,Wd,hue){
  box(X-Wd*.5,Y-54,Wd,108,19,W);
  ftext(A,X,Y-22,26,hue||SEA,true,'center',Wd-20);
  ftext(B,X,Y+21,30,INK,true,'center',Wd-20)
 }
 if(prefix==='z21.1.1e1'){
  tab();
  const x=365,Y=388;
  box(66,190,1148,287,22,W);
  if(!j){
   disk(320,330,125,'#eff6ff');
   for(let d of [-1,1]){
    let xx=320+d*81,amt=(d>0?79:36)+4*hover(1,d);
    box(xx-17,232,34,151,16,W,NIGHT,6);
    disk(xx,381,30,W,NIGHT,6);
    let c=d>0?RED:OCEAN;
    box(xx-8,381-amt,16,amt,8,c);
    disk(xx,381,20,c);
    for(let i=0;i<6;i++)line(xx+21,368-i*21,xx+(i%2?28:38),368-i*21,NIGHT,3);
    ftext(d<0?'参照':'待测',xx,440,24,c);
    label(d<0?'0 ℃':'+2 ℃',xx,217,W,c,26,130,14)
   }
   ftext('同一杯冰水',862,249,28,STEEL);
   let u=plus(.99,1.26);
   local(862,332,()=>{ftext('相差 2 ℃',0,0,56,RED)},.9+.1*u,0,u);
   if(u>.9)label('精确性  ·  离真值有多远？',862,419,ICE,INK,28,643,15)
  }else if(j===1){
   ftext('每小时应留一次记录',640,240,29,INK);
   const count=7,to=52+1122*ease(q);
   for(let j0=0;j0<count;j0++){
    let xx=169+j0*155,bad=[2,3].includes(j0),r=mx(0,out(clamp((q-j0*.076)*4)));
    box(xx-61,294,122,97,14,bad?'#fff0e6':'#e7f7f3');
    if(r>.001){if(bad)cross(xx,343,41*r,RED);else tick(xx,343,39*r,SEA)}
    ftext((j0+8)+' 时',xx,431,25,bad?RED:STEEL)
   }
   line(to,272,to,403,OCEAN,4);disk(to,276,6,OCEAN)
  }else {
   ftext('原始读数',330,245,27,STEEL);
   ftext('独立重算',907,245,27,STEEL);
   [2,3,4].forEach((n,index)=>{
     let X=184+148*index,p=pop(clamp((q-index*.11)*4.7));
     box(X-59,288,118,98,14,ICE);
     local(X,337,()=>ftext(n+' ℃',0,0,36,OCEAN),.73+p*.27,0,p)
   });
   arrow(590,337,676,337,INK,5,15,mn(1,q*5));
   ftext('（2＋3＋4）÷ 3',910,313,34,INK);
   let w=out(clamp((q-.28)*4));local(910,401,()=>{
      label('平均值   3 ℃',0,0,AQUA,SEA,33,380,15);tick(167,0,30,SEA)
   },.78+.22*w,0,w)
  }
  return true
 }
 if(prefix==='z21.2.3e1'){
  tab();
  box(55,187,1170,298,22,'#e5ebff');
  const x=286+97*ease(nowPart(0)),y=434;
  let p=plus(all[1].a,.68),h=plus(all[2].a,1.1);
  clip(55,187,1170,298,22,()=>{
   city(54,402,1190,210,'#d4def9',0);
   box(55,429,1170,61,5,NIGHT);
   for(let k=0;k<19;k++)box(56+k*70-(secs*44)%70,454,36,6,2,W)
  });
  let z=clamp((secs-all[0].a)*.53);
  truck(x,y,.68,OCEAN,.4,true);
  traffic(582,351,.7,0);box(579,400,6,34,1,INK);
  local(x-48,255,()=>bubble('车速  8 km/h',0,0,W,OCEAN,25,282),z);
  if(p>.05){
   let xx=812;cloud(xx,270,2.45,W);ftext('路况平台',xx,264,27,SEA);
   const t=clamp(((secs-all[1].a)*.65)%1);
   for(let hh=0;hh<2;hh++){
    let k=(t+.45*hh)%1;
    let pos=bezpoint(x+60,337,x+143,201,641,214,728,278,k);
    if(hh===0)bez(x+60,337,x+143,201,641,214,728,278,OCEAN,4);
    disk(...pos,11,hh?W:GOLD,OCEAN,3)
   }
   if(!h)label('发送位置与车速',858,380,W,INK,27,352,11)
  }
  if(h){
   const cols=[SEA,RED,OCEAN,'#755cbe'];
   for(let jj=0;jj<4;jj++){
    let xx=(jj?529+jj*147:191)-(1-h)*31;
    local(xx,411,()=>courier(0,0,.81,cols[jj]),1,0,h);
    if(jj&&h>.42){let v=(secs*.45+.28*jj)%1;line(xx,372,826,318,TEAL,3);disk(mix(xx,826,v),mix(372,318,v),8,GOLD)}
   }
   local(1083,250,()=>label('多车变慢',0,0,NIGHT,W,26,205,15),.8+.2*h,0,h)
  }
  return true
 }
 if(prefix==='z21.3.3e1'){
  tab();
  const when=nowPart(1),l=plus(a,.66);
  box(65,188,1150,285,24,W);
  let pts=[213,645,1058];
  let pos1=clamp(when*1.3);
  dash(pts[0],351,pts[2],351,pl[3],6,[12,12],-14*secs);
  line(pts[0],351,mix(pts[0],pts[2],pos1),351,TEAL,6);
  for(let t=0;t<3;t++){
   let cap=['寄件','转运','签收'][t],xx=pts[t],on=t===0||pos1>t*.46;
   ftext(cap,xx,413,31,on?INK:MUTE);
   disk(xx,351,14,on?SEA:W,on?W:pl[3],4);
   if(on)tick(xx,351,15,W)
  }
  if(!j){
   packet(213,267,.97);
   shop(1058,274,.93,OCEAN);
   bubble('我没收到货',704,254,'#fff0d5',DARKGOLD,27,319);
   question(438,267,.7)
  }else if(j===1){
   let xx=mix(213,1058,pos1);
   if(q<.55)label('运单  0729',212,223,NIGHT,W,25,234,14);
   courier(xx,290+2*hover(2.4),1.08,OCEAN);
   for(let t=0;t<3;t++)if(pos1>t*.42+.05&&xx-pts[t]>120)ftext(['09:30','14:20','16:00'][t],pts[t],285,28,SEA)
   if(q>.72)label('签收时间 16:00',884,220,NIGHT,W,25,245,14);
  }else{
   shield(200,265,.88,SEA);
   label('运单  0729',444,266,ICE,INK,26,266,12);
   ftext('姓名与电话',791,265,26,STEEL);
   box(900,247,235*l,38,8,NIGHT);
   if(l>.8)ftext('李 *   13******06',1017,265,23,W)
  }
  return true
 }
 if(prefix==='z21.5.2e1'){
  tab();
  const start=all[1].a;
  const g=out(ramp(secs,start+.27,start+2.85)),v=plus(all[2].a,.74);
  box(78,191,1124,288,21,NIGHT);
  clip(78,191,1124,288,21,()=>{
   for(let m=0;m<12;m++){
     let xx=116+m*94;let y=260+64*sin(m*4.6);
     if(xx<470||xx>720)spark(xx,y,5+3*hover(.5,m),m%2?'#5e89bf':GOLD)
   }
   for(let m=-5;m<=5;m++)line(640+m*86,386,640+m*151,489,'#2b4974',3);
   for(let y=386;y<480;y+=28)line(80,y,1200,y,'#2b4974',3);
   oval(634,446,202,30,'#234c6d');
   let s=clamp(.46+ph*2.8),h=74*s+66*g,y=412-h;
   box(600,383,68,59,11,ORANGE);
   line(634,391,634,y,TEAL,8);
   for(let dir of [-1,1]){
    let X=634+dir*28;
    local(X,y+30+dir*16,()=>oval(0,0,37,13,TEAL),s,-dir*.44)
   }
   for(let j0=0;j0<8;j0++){
    const u=j0*PI*.25+hover()*.076,cc=j0%2?'#fff0c7':'#ffbc75';
    disk(634+g*cos(u)*32,y+g*sin(u)*32,20*g,cc)
   }
   disk(634,y,8+11*g,GOLD);
   box(592,382,84,13,7,'#f6b454');
   if(j<2){
    phone(270,318,1.03,OCEAN,j?'×':'✓');
    label(j?'用户离线':'用户在线',268,420,j?'#2c4865':SEA,W,25,236,11);
    clock(950,313,65,ease(clamp(secs/6.5))*.64,W,INK);
    ftext(j?'后台继续计时':'现实时间',950,427,26,W)
   }else{
    ftext('朋友上线',312,273,28,W);
    phone(314,375,1,SEA);
    bez(361,381,422,398,424,297,548,295,TEAL,5);
    let q1=(secs*1.37)%1;
    for(let r=0;r<4;r++){let p=(q1+r*.25)%1,x=822-r*13-p*111,y=276+p*113;
      water(x,y,.17+p*.085,SKY)}
    local(944,252,()=>{box(-70,-35,112,77,19,SKY);arc(45,-4,33,-.5,.5,SKY,12);poly([-60,18,-119,-37,-119,-17,-63,32],SKY)},v,-.45)
   }
  });return true
 }
 if(prefix==='z22.1.3e1'){
  tab();
  const hue=[OCEAN,SEA,'#6956b8'][i],file=i===1,block=i===2;
  let left=233,right=1035;
  box(58,188,1164,295,23,W);
  let t=clamp(q*1.44);
  alpha(t,()=>{
   let size=clamp(q*4),ix=mix(left+163,right-123,.02+.94*((secs*.49)%1));
   dash(left+144,314,right-162,314,pl[3],6,[17,10],secs*-23);
   arrow(left+144,314,right-166,314,hue,5,13,size);
   if(file)folder(ix,314,.52,GOLD);
   else for(let x=0;x<3;x++)box(ix-33+24*x,303,19,23,4,x===1?GOLD:hue)
  });
  monitor(left,303,1.21,NIGHT);
  if(file)ftext('共享',left,286,27,SEA);else folder(left,285,.62,GOLD);
  if(block)servers(right,300,1.06,hue);
  else database(right,302,1,hue,.44+.35*hover(.8));
  label(['直连','文件共享','专用存储网络'][i],640,228,pl[1],INK,26,460,10);
  ftext(file?'客户端':'主机管文件',left,424,28,INK);
  ftext(['外接硬盘','设备管文件','提供逻辑磁盘'][i],right,424,28,hue);
  ftext(i===1?'网络传文件':'按块读写',640,385,30,hue);
  return true
 }
 if(prefix==='z22.1.3e2'){
  tab();
  let x=347;
  if(j<2)ftext('一个门店  /  当天 10,000 杯',343,222,31,INK);
  let arr=['08:14    绿茶   ¥12','08:21    奶茶   ¥16','08:23    红茶     ¥0','08:30    绿茶   ¥12'];
  for(let m=0;m<4;m++){
   let p=pop(ramp(secs,.28+m*.7,.8+m*.7)),y=281+54*m;
   local(x,y,()=>{
    box(-263,-22,526,44,10,j&&m===2?NIGHT:W);
    ftext('000'+(m+1),-235,0,23,j&&m===2?GOLD:MUTE,true,'left');
    ftext(arr[m],66,0,24,j&&m===2?W:INK)
   },.9+.1*p,0,p)
  }
  if(!j){coffee(925,335,1.43,TEAL,false);for(let k=0;k<5;k++){let t=(secs*.6+k*.2)%1;disk(892+12*k,249-33*t,5+4*t,OCEAN)}}
  else{
   let p=clamp((secs-all[1].a)*1.8);
   for(let j=0;j<4;j++){arrow(613,285+54*j,785,351,TEAL,4,10,p)}
   local(995,344,()=>{
    box(-194,-111,392,221,26,W);
    label(j===2?'多维库 · 汇总':'日汇总',0,-64,ICE,OCEAN,25,316,11);
    ftext('10,000',0,4,56,SEA);
    ftext(j===1?'哪一杯免单？':'快速生成月报',0,69,27,INK)
   },.94+.06*pop(p),0,p);
   if(j===2)label('关系库 · 明细',340,227,INK,W,27,510,12)
  }
  return true
 }
 if(prefix==='z22.1.5e1'){
  tab();
  const bp=nowPart(0),high=out(clamp((bp-.28)*2.35)),lift=out(clamp((nowPart(1)-.18)*2)),fall=out(clamp((nowPart(2)-.07)*1.95));
  const ff=1+round(9*(high-fall));
  box(67,201,408,260,22,W);
  label('示例  /  每分钟查询',270,240,ICE,OCEAN,26,380,14);
  ticket(155,347,.83,OCEAN);
  ftext(ff+' 万次',322,319,42,INK);
  box(240,372,181,15,6,SKY);box(240,372,181*(ff/10),15,6,ff>3?ORANGE:OCEAN);
  arrow(482,332,544,332,pl[2]);
  const scale=lift-fall;
  box(557,187,648,296,24,W);
  ftext('计算资源',694,273,28,INK);
  for(let n=0;n<5;n++){
   let xx=840+n*72;
   let p=n===0?1:clamp(scale*5-n+1);
   disk(xx,273,32,pl[1]);
   if(p>.01)local(xx,273,()=>gear(0,0,31,SEA,secs*.56+n),p,0,p)
  }
  dash(602,326,1162,326,pl[1],4);
  ftext('存储资源',694,390,28,INK);
  database(878,390,.63,OCEAN);
  ftext('保持不变',1049,390,29,STEEL);
  return true
 }
 if(prefix==='z22.2.6e1'){
  tab();
  box(138,196,1004,277,22,NIGHT);
  clip(153,211,974,247,15,()=>{
   box(153,211,976,244,12,SKY);
   city(156,350,979,123,'#accdf0',0);
   let dt=clamp(nowPart(0)*1.41-.34),shift=dt*126,h=clamp((q-.16)*1.7),X=593+shift;
   box(136,329,1010,137,0,'#a1dfca');
   poly([X-128,329,X+128,329,1088,471,218,471],'#556e87');
   for(let k=0;k<3;k++){
    let p=j===2?.33*k:(secs*.8+k*.33)%1;
    let cx=mix(X,664,p);
    line(cx,mix(342,467,p),cx+1,mix(346,471,p)+p*19,W,2+p*9)
   }
   local(501,448,()=>{
    disk(0,0,72,'#607a9e',NIGHT,17);
    for(let k=0;k<3;k++){let t=(k/3+.09)*TAU;line(0,0,74*cos(t),74*sin(t),NIGHT,11)}
    disk(0,0,23,NIGHT);disk(0,0,9,GOLD)
   },1,dt*1.26+(j===1?.074*hover(5):0));
   traffic(979,288,.81,j===2?2:0);
   box(972,347,12,67,3,INK);
   if(j===2){
    let xx=mix(885,488,h);
    for(let r=0;r<11;r++)box(502+r*36,352,24,13,1,'#fff8');
    local(xx,359+2*sin(20*q),()=>{
     line(-2,-18,-9-6*hover(3),2,NIGHT,6);
     line(2,-18,8+6*hover(3),2,NIGHT,6);
     box(-11,-51,21,35,6,SEA);
     line(1,-47,-14+7*hover(4),-21,SEA,7);
     disk(-2,-61,11,'#ffa968');
     arc(1,-61,10,1,1.91,NIGHT,5)
    })
   }
   if(j===1){for(let n=0;n<3;n++){let p=(n/3+secs*.96)%1;arc(541,406,56+47*p,-.32,.06,ORANGE,6)}}
   label(['转动方向盘','声音 ＋ 震动','行人看灯过街'][j],341,251,W,INK,27,320,12);
   if(j===0)arrow(617,273,737,273,OCEAN,8,17,dt)
  });
  return true
 }

 if(prefix==='z23.2.2e1'){
  tab(); 
  const rows=[['报销单',0,0],['付款记录',1,0]];
  for(let r=0;r<2;r++){
   let x=299+r*606;
   box(x-225,193,451,274,24,W);
   ftext(rows[r][0],x,232,30,INK);
   for(let l=0;l<3;l++){
    let duplicate=l===2&&r,highlight=duplicate||l===1;
    let y=290+57*l;
    let v=plus(l*.22+r*.45,.45);
    local(x,y,()=>{
     box(-203,-25,406,50,8,j&&highlight?NIGHT:ICE);
     let fg=j&&highlight?W:INK;
     ftext('票号  '+(duplicate?'B02':['A01','B02','C03'][l]),-100,0,25,fg);
     ftext('¥ '+(duplicate?'60':[48,60,32][l]),117,0,25,j&&highlight?GOLD:STEEL)
    },1,0,v)
   }
  }
  if(i!==2)for(let r=0;r<3;r++){
    let from=538,to=658,y=290+r*57,fy=r===2?347:y;
    let k=out(clamp((secs-(r===2?all[1].a+.14:1.5+r*1))*2.15));
    if(k)arrow(from,fy,to,y,r===2?RED:TEAL,6,13,k)
  }
  if(i===1){label('重复？',1178,377,RED,W,24,111,10)}
  if(i===2) {
   let s=spring(a),x=986+sin(q*TAU)*33;
   local(x,359,()=>magnify(0,0,.67,OCEAN),s);
   label('再查原始凭证',1128,225,NIGHT,W,22,183,11);
   box(68,188,464,285,19,W);
   ftext('每月异常记录数',300,230,25,STEEL);
   for(let m=0;m<5;m++){let xx=127+m*86,b=[2,3,8,2,1][m],h=b*16*clamp((q-m*.075)*3);box(xx-25,416-h,51,h,7,m===2?RED:SKY);ftext((3+m)+'月',xx,442,22,INK);if(q>.5)ftext(b,xx,393-h,22,INK)}
  }
  return true
 }
 if(prefix==='z23.2.3e1'){
   tab();
   box(73,183,1134,300,26,W);
   let T=plus(a,.6),cx=335;
   box(138,210,407,248,15,ICE);
   ftext('付款单  0086',cx,250,29,INK);
   ftext('12 件 × 50 元',cx,306,34,INK);
   line(182,338,492,338,SKY,3);
   for(let m=0;m<2;m++){
    let xx=246+176*m,b=m===0||j===2,t=b?SEA:MUTE;
    box(xx-75,362,148,68,14,b?AQUA:pl[1]);
    ftext(b?(m?'李  敏':'林  青'):'未签字',xx-17,395,24,t);
    if(b)tick(xx+45,396,21,t);
    else if(j===0)cross(xx+47,396,19,RED)
   }
   arrow(582,340,675,340,pl[3],6,16);
   let x=911;
   if(!j){ftext('要求  /  双人复核',x,243,25,STEEL);ftext('仅 1 人签字',x,328,48,RED);
    label('控制没有按要求执行',x,413,APRICOT,DARKGOLD,25,386,12)}
   else{
    ftext(j===1?'银行流水  /  600 元':'整改后再抽样',x,253,28,STEEL);
    ftext(j===1?'12 × 50 = 600 元':'两次签字都要查',x,335,39,INK);
    label(j===1?'金额相符':'核验整改效果',x,416,AQUA,SEA,27,364,11);
    if(j===2)spark(1105,258,16+5*hover(),GOLD)
   }
   return true
 }
 if(prefix==='z24.1.1e1'){
  tab();
  box(67,185,1146,286,20,W);
  face(163,440,.84,0,1,'point',true);
  let t=cue('编码/统一',.46,.6);
  if(i<2){
   for(let r=0;r<2;r++){
    let x=r?961:509;
    box(x-184,210,368,195,16,ICE);
    ftext(r?'药房系统':'处方系统',x,246,27,STEEL);
    line(x-160,276,x+160,276,SKY,2);
    glyph('箱',x-110,338,.68,OCEAN);
    ftext(t>.61?'A-12':r?'药片甲':'甲片',x+54,333,39,t>.6?SEA:INK);
    ftext('每盒 20 片',x+56,376,24,STEEL);
   }
   let same=t>.65;
   disk(734,312,29,same?AQUA:APRICOT);
   if(!same)cross(734,312,25,RED);else tick(734,312,26,SEA);
   if(same){
    let k=clamp((t-.65)/.35);arrow(560,439,900,439,TEAL,6,15,k);disk(561+340*k,439,8,TEAL)
   }else label('同一种药，名字对不上',736,439,ICE,STEEL,24,497,14);
  }else{
    let st=cue('上线',.82,.73);
    ftext('取药平均等候时间  /  示意',746,239,29,INK);
    for(let r=0;r<2;r++){
     let y=317+85*r,len=r?208*st:521;
     ftext(r?'上线后':'上线前',370,y,27,STEEL);
     box(467,y-21,570,42,10,ICE);box(467,y-21,len,42,10,r?TEAL:OCEAN);
     if(!r||st>.92)ftext(r?'查实绩':'定目标',1086,y,26,r?SEA:INK)
    }
    if(st>.5)tick(1170,403,28,SEA)
  }
  return true
 }
 if(prefix==='z24.1.2e1'){
  tab();
  box(66,183,1148,295,20,NIGHT);
  disk(146,246,35,GOLD);disk(162,235,29,NIGHT);
  for(let n=0;n<7;n++)spark(225+n*135,215+sin(n*2)*8,5+hover(n+1)*2,W);
  let v=out(clamp(secs*.47));
  box(112,409,455,6,3,STEEL);
  local(202*v+48,370,()=>{box(-105,-97,154,99,12,TEAL);box(48,-66,71,67,13,OCEAN);box(61,-57,52,28,4,ICE);glyph('箱',-26,-47,.61,W);for(let x of [-63,82]){disk(x,5,22,CHAR);disk(x,5,11,W);disk(x,5,5,STEEL)}},1,0,v);
  face(478,408,.74,4,-1,j===1?'wave':'idle',i===1);
  ftext('23:00  ·  夜间到货',294,442,26,W);
  const coords=[[900,244],[683,341],[1117,341],[900,432]];
  let names=['任务','人员','结构','信息与控制'];
  for(let [r,t]of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]){
   let [a,b]=coords[r],[u,v]=coords[t];
   line(a,b,u,v,STEEL,4);let d=(secs*.4+t*.4)%1;
   disk(mix(a,u,d),mix(b,v,d),6,TEAL)
  }
  for(let r=0;r<4;r++){
   let [x,y]=coords[r],p=[0,1,1,2][r],on=p===j;
   box(x-87,y-32,174,66,13,on?GOLD:p<j?AQUA:ICE);
   ftext(names[r],x,y,27,INK)
  }
  return true
 }
 if(prefix==='z25.2.5e1'){
  tab();
  box(61,182,1159,298,25,W);
  let u=cue('确认',.18);
  face(183,439,.93,0,1,j===0?'point':'idle',true);
  label('工号 025',187,450,ICE,STEEL,25,205,10);
  if(!j){
    glyph('卡',436,321,.96,OCEAN);
    arrow(535,324,756,324,OCEAN,5,14,plus(.48,1.52));
    if(u>.23){disk(876,319,78,AQUA);tick(876,319,86*u,SEA)}
    else glyph('锁',876,319,.92,STEEL);
    ftext('你是谁？',654,247,30,INK);
    label(u>.25?'身份已核对':'核对账号与凭据',653,426,u>.23?AQUA:ICE,u>.23?SEA:INK,26)
  }else if(j===1){
    let blocked=cue('看不到',.48);
    for(let r of [0,1]){
     let y=262+r*129,ready=r?blocked:hot.val;
     box(343,y-53,818,108,17,ICE);glyph(r?'隐':'地',423,y,.56,r?RED:OCEAN);
     ftext(r?'查看同事工资':'修改本人地址',685,y,30,INK);
     if(ready>.05)local(1008,y,()=>{label(r?'拒绝':'允许',0,0,r?APRICOT:AQUA,r?DARKGOLD:SEA,28);},.8+.2*ready,0,ready)
    }
  }else{
   ftext('操作记录  /  示例',732,232,31,INK);
   for(let m=0;m<3;m++){
    let x=462+268*m;
    box(x-127,278,254,129,14,ICE);
    ftext(['谁','什么时候','做了什么'][m],x,311,22,STEEL);
    ftext(['025','09:15:07','修改本人地址'][m],x,361,29,INK)
   }
   let t=ease(q),x=406+t*661;
   magnify(x,406+4*hover(),.68,OCEAN)
  }
  return true
 }
 if(prefix==='z25.3.2e1'){
  tab();box(71,182,1138,298,25,W);
  box(96,204,693,254,19,ICE);
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){
    let x=312+c*186,y=274+r*122;
    let hold=j===0&&!r&&c===2;
    if(hold)disk(x,y,57,APRICOT);
    if(j===1||hold)dash(155,324,x,y,pl[3],4,[7,12],-38*secs);
    box(x-57,y-31,114,62,12,W);box(x-35,y-30,70,44,7,INK);box(x-29,y-25,58,32,4,j===1?TEAL:SKY);
    if(j===1)disk(x,y-10,7+2*hover(1,c),W);
  }
  box(127,310,72,30,8,NIGHT);
  for(let d of [-1,1])line(163+d*24,308,159+d*36,265,INK,4);
  for(let r=0;r<3;r++)arc(163,288,18+r*16,1.2,1.8,j===2?SEA:OCEAN,4+1.7*hover(1,r));
  let x=990;
  ftext(['最远工位','并发开会','访客网络'][j],x,245,32,INK);
  if(j===0){
   let t=cue('最远',.2);
   for(let r=0;r<4;r++){
    let h=(r+1)*28;box(x-93+r*49,404-h,34,h,6,r>1&&t>.51?SKY:OCEAN)
   }
   ftext(t>.5?'走远再测':'门口信号满格',x,442,25,STEEL);
  }else if(j===1){
    for(let r=0;r<9;r++){
     let k=53+29*hover(.7,r);box(x-128+29*r,412-k,19,k,6,r===7?RED:TEAL)
    }
    ftext('高峰时延也要看',x,443,24,STEEL)
  }else{
   glyph('盾',x,341,.89,SEA);label('验证隔离',x,442,AQUA,SEA,25)
  }
  return true
 }
 if(prefix==='z25.3.4e1'){
  tab();
  for(let r=0;r<2;r++){
   let x=306+670*r;
   box(x-233,190,466,280,21,W);label(r?'远端机器':'本机',x,237,r?AQUA:SKY,r?SEA:INK,26,301,12);
   for(let m=0;m<2;m++){
    let xc=x-110+m*220;
    glyph(r?(m?'拼':'链'):m?'链':'机',xc,337,.72,r?SEA:OCEAN);
    ftext((r?['存根','组件']:['应用程序','代理'])[m],xc,424,26,INK)
   }
   arrow(x-39,337,x+40,337,r?TEAL:OCEAN,5,12,r?(j===2?plus(a-.1,.71):0):plus(1,.64))
  }
  if(j){
   let ret=cue('返回',.82),f=ret>.17;
   ftext('RPC',640,274,29,INK);
   let s=f?796:488,e=f?488:796,d=f?ret:j===1?clamp(q*1.46):1;
   arrow(s,333,e,333,f?TEAL:OCEAN,6,16,d);
   let p=mix(s,e,d);
   local(p,333,()=>{box(-32,-23,64,46,8,GOLD);line(-29,-18,0,5,NIGHT,3);line(29,-18,0,5,NIGHT,3)},.78);
   ftext(f?'返回结果':'传递参数',640,395,26,f?SEA:INK)
  }
  return true
 }
 if(prefix==='z26.2.1e1'){
  tab();
  let day=cue('十几年/几十年',.41);
  for(let t=0;t<2;t++){
    let xx=t?938:343;
    box(xx-275,185,550,295,23,W);
    let water=t?SKY:AQUA;
    clip(xx-260,260,520,159,16,()=>{
     box(xx-260,260,520,160,0,ICE);
     box(xx-260,357,520,93,0,water);
     for(let f=0;f<13;f++){
      let sx=xx-264+((f*69+secs*23)%551),sy=373+((f+1)*27)%42;
      line(sx,sy,sx+24,sy,t?'#a2c9f6':'#92dfd1',4)
     }
     for(let r of [-1,1]){
      let x=xx+r*143;
      box(x-9,308,18,t?90:70,4,STEEL)
      box(x-18,t?391:370,36,11,4,INK)
      oval(xx+r*264,357,t?64:124,61,'#99d6ab')
     }
     let b=plus(.17+t*.91,1.13);
     box(xx-247,302,494*b,19,5,OCEAN);
     if(b>.78){
      for(let n=0;n<23;n++)box(xx-240+n*21,290,4,13,0,INK);
      line(xx-241,291,xx+230,291,INK,4)
     }
     if(i===1){
      let X=xx-180+385*((secs*.27+t*.43)%1);
      box(X-26,275,55,14,4,ORANGE);
      box(X-19,261,32,16,4,GOLD);
      disk(X-16,292,7,INK);disk(X+15,292,7,INK)
     }
    });
    ftext(['甲河','乙河'][t]+['  ·  浅滩','  ·  深槽'][t],xx,221,28,INK);
    let v=[['地质条件不同','周边居民不同'],['施工有起点和终点','桥可以长期使用'],['达到目标可以结束','无法继续也可提前结束']][j];
    label(v[t],xx,448,j===2&&t?APRICOT:ICE,INK,26,473,11)
  }
  return true
 }
 if(prefix==='z26.2.4e1'){
  tab(523,26);
  box(68,179,1144,294,22,W);
  let stops=['公交读卡器','换乘优惠','交通或医疗？','结算与退款'];
  let desc=['一次改造，有明确结果','公交和地铁协调实现效益','投资对齐战略','持续、重复的日常服务'];
  let X=685,Y=334;
  if(j===0){
    glyph('巴',296,315,1.41,OCEAN);
    let t=plus(.54,.85);
    glyph('卡',506-t*109,355-18*t,.74,SEA,.19);
    if(t>.8)rays(387,336,58,t,GOLD)
  }else if(j===1){
    glyph('巴',202,315,1.01,OCEAN);glyph('站',520,315,1.02,SEA);
    arrow(285,315,437,315,TEAL,5,13,hot.val);
    glyph('卡',282+138*q,265-23*sin(PI*q),.61,SEA,.09)
    label('联动',360,402,AQUA,SEA,24,175)
  }else if(j===2){
    glyph('巴',217,331,1.06,OCEAN);glyph('院',493,332,1.03,SEA);
    let t=sin(q*TAU);glyph('钱',352+111*t,238,.64,ORANGE);
    ftext('？',355,344,40,STEEL)
  }else{
    let x=340;
    arc(x,332,102,-.4,1.46,SKY,11);
    for(let r=0;r<2;r++){
     let c=q*TAU+r*PI;
     disk(x+102*cos(c),332+102*sin(c),15,r?TEAL:OCEAN)
    }
    glyph('钱',x,332,1.05,ORANGE)
  }
  ftext(['项目','项目集','项目组合','运营'][j],889,246,28,STEEL);
  ftext(stops[j],889,Y-11,41,INK);
  label(desc[j],889,414,ICE,OCEAN,26,529,13);
  return true
 }
 if(prefix==='z26.4.6e1'){
  tab(526,27);box(74,185,1132,292,23,W);
  if(j===0){
   ftext('图书馆新设备',640,235,28,STEEL);
   for(let n=0;n<10;n++){
    let v=pop(ramp(q,.034*n,.034*n+.36));
    local(175+n*103,329,()=>{box(-34,-51,68,97,8,OCEAN);box(-25,-41,50,42,5,SKY);line(-21,21,21,21,INK,6);box(-41,45,82,12,5,INK)},v)
   }
   label('10 台自助机',640,433,ICE,INK,26,450,11)
  }else if(j===1){
   let x=731-99*ease(q);
   glyph('机',437,327,1.34,OCEAN);
   face(x,419,.93,2,-1,'hold',false);
   glyph('书',x-65-q*61,327,.54,SEA,.25);
   ftext('读者自己借书',948,327,30,INK)
  }else{
   ftext('平均等候时间',353,225,26,STEEL);
   let p=out(clamp((secs-all[2].a)*.77));
   for(let r of [0,1]){
    let y=309+r*91;
    ftext(['原来','现在'][r],187,y,26,INK);
    box(258,y-20,394,40,10,ICE);box(258,y-20,394*(r?1-p*2/3:1),40,10,r?TEAL:OCEAN);
    ftext((r?round(15-10*p):15)+' 分钟',738,y,28,INK)
   }
   if(j===2){ftext('少等',1001,260,27,STEEL);ftext(round(10*p)+' 分钟',1001,338,48,SEA)}
   else{
    glyph('量',994,304,1.02,SEA);
    label('效益与投入一起看',992,410,AQUA,SEA,24,346,12)
   }
  }
  return true
 }
 if(prefix==='b7.2.3a'){
  tab();
  box(70,186,1140,290,23,W);
  for(let m=0;m<3;m++){
    let x=208+228*m,t=plus(all[m]?.a??span,1.02),v=[100,110,135][m],h=1.26*t*v;
    let co=[STEEL,OCEAN,TEAL][m];
    box(x-65,402-h,130,h,12,co);
    ftext(['去年','今年不建','今年新建'][m],x,440,26,INK);
    if(t)ftext(round(t*v)+' 万',x,377-h,26,co);
  }
  if(j>=1)dash(475,263,784,263,SKY,4,[6,8],-22*secs);
  let x=976;
  if(j<3){
   glyph(j===0?'历':j===1?'钱':'巴',x,287,1.08,pointHues[j]);
   label(['去年净收益','自然增长 10 万','含项目效益'][j],x,412,ICE,INK,29,431,14)
  }else{
   ftext('用同一年的两种情形',x,247,25,STEEL);
   ftext('135 − 110',x,311,37,INK);
   let t=cue('二十五',.81);
   local(x,383,()=>ftext('25 万元',0,0,46,SEA),.82+.18*t,0,t);
   label('扣除自然增长',x,442,AQUA,SEA,24,320,11)
  }
  return true
 }
 if(prefix==='z27.2.2e1'){
  tab();
  box(63,185,1154,293,21,W);
  box(105,239,454,195,18,SKY);
  clip(110,246,444,182,15,()=>{
   for(let m=0;m<4;m++){
    let y=263+47*m;box(110,y-18,450,43,3,'#94d6f9');
    for(let n=0;n<17;n++)disk(125+28*n,y+23,5,n%2?W:OCEAN);
    let k=secs*.48+m*2;
    let xx=100+(485*(.5+.5*sin(k))),u=cos(k)>0?1:-1;
    local(xx,y,()=>{
     box(-40,-10,54,20,9,m%2?OCEAN:SEA);disk(16,0,11,GOLD);
     line(-12,-4,12+15*sin(6*k),-13,ORANGE,6);line(-10,5,13-11*sin(6*k),14,ORANGE,6)
    },1,u>0?0:PI)
   }
  });
  for(let r of [0,1]){
   let x=187+r*278;arc(x,235,15,1,2,STEEL,6);line(x+15,234,x+15,274,STEEL,6)
  }
  let x=867;
  ftext(['水量够不够？','哪些数据最关键？','哪种方案更合适？'][j],x,253,33,INK);
  let t=plus(a,.62);
  let data=[['水源','水质','供应能力'],['客流','建设期','运行成本'],['方案 A','方案 B','风险评估']][j];
  for(let m=0;m<3;m++){
   let v=plus(a+.3+.5*m,.54),xx=x+165*(m-1);
   local(xx,338,()=>{box(-73,-33,146,67,15,m?ICE:AQUA);ftext(data[m],0,0,26,INK)},.8+.2*v,0,v)
  }
  label(info,x,425,pl[1],INK,27,541,12)
  return true
 }
 if(prefix==='z28.1.3e1'){
  tab();
  box(63,183,1154,293,20,W);
  if(j<2){
    for(let r=0;r<10;r++){
      let y=226+51*(r%5),x=r<5?226:1054;
      let s=plus(.08*r,.51);
      let ex=r<5?539:741;
      if(j)arrow(x+(r<5?102:-102),y,ex,332+(r%5-2)*31,pl[3],5,12,plus(a+.165*r,.76));
      local(x,y,()=>{box(-98,-21,196,42,10,ICE);ftext('工作 '+String(r+1).padStart(2,'0'),-14,0,23,INK);disk(63,0,7,RED)},.75+.25*s,0,s)
    }
    let t=cue('接口',.24,.65);
    if(t<.12){glyph('机',640,315,1,OCEAN);ftext('哪里卡住了？',640,436,27,INK)}
    else{
     local(640,330,()=>{box(-87,-98,174,196,18,NIGHT);glyph('链',0,-24,.8,TEAL);ftext('同一接口',0,55,27,W)},t);
     if(j&&q>.55)label('共同瓶颈',640,211,APRICOT,RED,24)
    }
  }else{
    let v=cue('独立',.77);
    face(254,425,.96,2,1,v>.8?'idle':'point',v<.7);
    face(1026,425,.96,3,-1,v>.7?'hold':'idle',v>.7);
    glyph('机',474+333*v,323,.89,OCEAN);
    if(v<.2)arrow(600,324,855,324,TEAL,6,14,hot.val);
    if(v>.8)tick(654,325,65,SEA);
    label('演示',254,445,ICE,INK,23,258,11);
    label('独立操作',1026,445,v>.7?AQUA:ICE,INK,23,258,11);
    ftext('知识能传下去吗？',640,225,30,INK)
  }
  return true
 }
 if(prefix==='z28.1.4e1'){
  tab();
  let rows=[['进度管理计划','每周五更新','规则与阈值'],['进度基准','批准日期','比较依据'],['项目进度计划','最新日期','当前安排']];
  for(let m=0;m<3;m++){
    let x=259+382*m,h=m===i,u=all[m].show;
    box(x-176,191,352,281,21,m===2?SKY:AQUA);
    label(m<2?'项目管理计划':'项目文件',x,430,m<2?SEA:OCEAN,W,24,325,10);
    let k=plus(all[m].a,.68);
    if(k)local(x,304,()=>{
      box(-149,-91,298,182,15,W);
      ftext(rows[m][0],0,-53,26,INK);
      line(-127,-24,127,-24,ICE,4);
      ftext(rows[m][1],0,12,28,h?OCEAN:STEEL);
      ftext(rows[m][2],0,58,22,MUTE)
    },.9+k*.1,-.052+.052*k,k)
    else glyph('档',x,303,.9,m<2?SEA:OCEAN)
  }
  return true
 }
 if(prefix==='z28.2.1e1'){
  tab(526,26);
  let xx=189;
  for(let m=0;m<5;m++){
    let x=xx+225*m,c=i===m?OCEAN:STEEL,r=all[m],p=r.show;
    let cap=['项目章程','管理计划','指导工作','监控工作','结束阶段'][m];
    if(m<4)arrow(x+75,266,x+149,266,r.early?TEAL:pl[3],5,12,plus(r.a,.85));
    disk(x,266,69,r.early?W:pl[1]);
    if(r.early)glyph(r.g,x,264,.74*p,c);
    else ftext('?',x,265,36,STEEL);
    if(!r.early)continue;
    box(x-105,356,210,105,12,i===m?NIGHT:W);
    ftext(cap,x,386,25,i===m?W:INK);
    let sub=m===2?'管理知识':m===3?'变更控制':'';
    if(sub)ftext(sub,x,431,24,i===m?GOLD:SEA);
    else tick(x,431,24,i===m?GOLD:SEA);
    if(j===4&&q>.43)chipNum([1,1,2,2,1][m],x+47,219,23,GOLD,INK)
  }
  return true
 }
 if(prefix==='z28.2.2e1'){
  tab();box(69,186,1142,290,24,W);
  if(j===0){
   for(let m of [0,1]){
    let x=m?967:330;
    glyph(m?'温':'历',x,305,.99,m?ORANGE:OCEAN);
    label(m?'次年夏天 · 核实节电':'12 月 · 项目交付',x,425,m?APRICOT:ICE,INK,26,390,14)
   }
   let t=cue('明年',.23,1.21);
   arrow(446,310,846,310,OCEAN,6,16,plus(.1,1.31));
   ftext('效益要等到何时？',640,238,27,INK);
   disk(462+363*t,310,13,GOLD)
  }else if(j===1){
   face(238,412,.85,4,1,'point',true);face(1032,412,.85,1,-1,'hold',false);
   glyph('报',536+190*q,318,1.12,OCEAN);
   label('物业 · 记录用电量',238,440,ICE,INK,25,379,11);label('约定复核责任人',1032,440,ICE,INK,25,379,11)
  }else{
   ftext('在可比条件下复核',637,226,29,INK);
   glyph('温',218,341,.87,ORANGE);
   let t=cue('温度',.74,.62);
   for(let r=0;r<2;r++){
    let y=304+90*r;
    ftext(r?'改造后':'改造前',395,y,25,INK);
    box(481,y-26,379,50,12,ICE);box(481,y-26,(r?254:379)*t,50,12,r?TEAL:OCEAN)
   }
   ftext('每平方米',995,322,27,STEEL);ftext('用电量示意',995,383,28,INK)
  }
  return true
 }
 if(prefix==='z29.1.1e1'){
  tab();
  box(74,188,1132,286,21,W);
  let x=344;
  if(j!==2){
    box(x-101,211,190,220,18,NIGHT);box(x-82,234,153,82,13,ICE);
    ftext('车票',x-7,274,29,OCEAN);
    box(x-58,352,100,14,5,SKY);
    box(x-116,427,223,20,5,STEEL);
    let q=cue('出票',.14,1.41),p=cue('旧卡',.21,.8);
    local(x-6,361+43*q,()=>{box(-39,-23,78,46,5,GOLD);line(-29,-10,8,-10,INK,5);line(-29,8,-15,8,INK,5)},q);
    if(j===0){
     if(p>0)glyph('卡',142+48*p,343-p*19,.57,TEAL,.22);
     ftext('售票机能做什么？',858,248,32,INK);
     label('2 秒内出票',858,333,ICE,OCEAN,31,387,13);
     if(p>.1)label('兼容旧卡',858,413,AQUA,SEA,27,338,13)
    }else{
     ftext('为了交付，要做什么？',833,232,31,INK);
     for(let m=0;m<3;m++){
       let v=plus(a+.74*m,.5);
       if(v)local(624+208*m,338,()=>{glyph('工数组'[m],0,0,.74,OCEAN);ftext(['安装','迁移','培训'][m],0,79,26,INK)},.8+.2*v,0,v)
     }
    }
  }else{
    glyph('签',285,305,1.18,OCEAN);glyph('表',984,305,1.13,SEA);
    ftext('协议与合同',285,430,28,INK);ftext('获批的范围文件',984,430,28,INK);
    let x=322+604*ease(q);
    magnify(x,344,.79,ORANGE);
    label('培训是否在内？',639,248,ICE,INK,29,325,13)
  }
  return true
 }
 if(prefix==='z29.2.1e1'){
  tab(525,26);
  box(66,182,1148,294,25,W);
  if(j<2){
    let v=cue('十二条',.47,.75);
    for(let n=0;n<20;n++){
     let x=155+n%5*93,y=232+64*Math.floor(n/5),tt=plus(n*.05,.6),keep=n<12;
     local(x+(n>=12?28*v:0),y,()=>{
      box(-36,-24,72,48,9,j===1?keep?TEAL:ICE:SKY);
      ftext(String(n+1).padStart(2,'0'),0,0,22,j===1?keep?W:MUTE:INK)
     },.7+.3*tt,0,tt)
    }
    ftext(j?'本期承诺':'访谈收集',884,242,29,STEEL);
    ftext(j?'12 条':'20 条',884,319,53,j?SEA:OCEAN);
    label(j?'写清本期边界与验收条件':'先记来源和用途',884,423,ICE,INK,24,499,12)
  }else if(j===2){
   label('承诺交付的成果',640,237,NIGHT,W,29,458,12);
   for(let m=0;m<3;m++){
    let x=268+372*m,t=plus(a+.35*m,.61);
    if(t>0){
     line(640,268,640,315,SKY,5);line(640,315,x,315,SKY,5);arrow(x,315,x,377,TEAL,6,14,t);
     label('工作包 0'+(m+1),x,412,AQUA,SEA,27,294,14)
    }
   }
  }else{
   for(let m of [0,1]){
    let x=326+623*m;
    glyph(m?'度':'签',x,296,1.04,m?SEA:OCEAN);
    ftext(m?'控制范围':'确认范围',x,391,30,INK);
    ftext(m?'监测偏差，管理变动':'按约定正式接受',x,439,24,STEEL)
   }
   line(640,224,640,440,SKY,3)
  }
  return true
 }
 if(prefix==='z29.7.3e1'){
  tab();
  for(let m=0;m<3;m++){
    let x=249+391*m,y=311,t=all[m].show,h=j===m;
    box(x-158,182,316,292,23,h?W:ICE);
    ftext(['内部检查','核实的成果','客户验收'][m],x,226,28,h?OCEAN:STEEL);
    if(t){
     local(x,y,()=>{
       glyph(['检','机','签'][m],0,0,.8,m===2?SEA:OCEAN);
       if(m<j||q>.71&&m===j){disk(61,39,23,TEAL);tick(61,39,24,W)}
     },t)
     para(['技术标准是否达到','提交给客户验收','按约定试用并签字'][m],x,421,291,24,2,INK)
    }else ftext('？',x,323,38,MUTE);
    if(m<2)arrow(x+158,y,x+226,y,TEAL,5,13,plus(all[m+1].a-.55,.67))
  }
  return true
 }
 if(prefix==='z210.1.1e1'){
  tab();box(69,187,1140,289,20,W);
  if(j===0){
    line(157,331,1120,331,SKY,9);
    for(let m of [0,1]){
     let x=326+596*m,y=332,v=m?cue('正式演出',.22):cue('彩排',.12),h=m?SEA:OCEAN;
     let s=clamp((q-(m*.26))/.5);
     local(x,y,()=>{
      disk(0,0,19,h);disk(0,0,8,W);line(0,-9,0,-97,INK,5);poly([3,-98,104,-71,3,-48],h)
     },.89+.11*s,0,s);
     if(s>.1){ftext(m?'正式演出':'彩排',x,400,29,INK);ftext(m?'演出日':'前一天',x,450,24,STEEL)}
    }
    label('只标关键日期',636,240,ICE,OCEAN,26,362,14)
  }else if(j===1){
    for(let n=0;n<4;n++){
     let x=411+n*193;ftext('第 '+(n+1)+' 天',x+73,227,23,STEEL);
     dash(x-10,255,x-10,452,SKY,3,[7,9])
    }
    for(let m=0;m<3;m++){
     let y=291+m*66,k=plus(a+.38*m,.92),x=410+[0,193,578][m];
     ftext(['搭舞台','装灯光','彩排'][m],236,y,26,INK);
     box(x,y-21,[181,355,159][m]*k,42,8,[OCEAN,TEAL,LILAC][m])
    }
  }else{
   for(let m=0;m<3;m++){
    let x=246+m*390;
    
    box(x-130,245,260,148,19,m===1?SKY:ICE);
    glyph('工灯旗'[m],x,290,.5,m===0?OCEAN:SEA);
    ftext(['搭好舞台','安装灯光','联合调试'][m],x,356,26,INK);
    if(m!==2)arrow(x+143,322,x+250,322,m?STEEL:OCEAN,5,12,plus(a+.22*m,.68))
   }
   if(q>.55){label('前置条件未满足',245,435,APRICOT,DARKGOLD,24,330,12);cross(347,260,29,RED)}
  }
  return true
 }
 if(prefix==='z210.1.2e1'){
  tab();box(67,182,1146,296,24,W);
  let t=cue('通过/释放',.7,1.07),r=cue('空位',.83,1.28);
  let cols=['待办','进行中','已完成'];
  for(let m=0;m<3;m++){
   let x=271+371*m;
   box(x-174,193,346,273,15,ICE);
   label(cols[m],x,236,m===1?NIGHT:SKY,m===1?W:INK,26);
   if(m===1){chipNum(t>.8&&r<.7?1:2,x+116,232,21,GOLD,INK);ftext('上限 2',x-109,235,23,INK)}
  }
  function task(x,y,name,tone,c){
   box(x-147,y-37,294,74,13,W,tone,3);glyph(c,x-99,y,.37,tone);ftext(name,x+20,y,26,INK)
  }
  task(642,328,'等回复',LILAC,'邮');
  task(642+371*t,417-89*t,t>.79?'测试通过':'等测试',TEAL,'检');
  task(271+371*r,328+89*r,'下一件',OCEAN,'表');
  if(j===1)label('暂不拉取',271,418,APRICOT,DARKGOLD,26,275,12);
  return true
 }
 if(prefix==='z210.2.1e1'){
  tab(526,26);
  box(65,182,1150,296,23,W);
  for(let n=0;n<6;n++){
   let x=165+n*190;
   ftext((9+n)+':00',x,231,24,STEEL);dash(x,264,x,389,SKY,3,[7,9])
  }
  let late=cue('晚半小时',.9,1.07),start=165;
  for(let r=0;r<3;r++){
   let t=plus(r+1,.71),width=(r===0?2+.5*late:1)*190;
   let len=width*t;
   box(start,284,len-8,78,10,[OCEAN,SEA,LILAC][r]);
   if(t>.86)ftext(['通水','装机','试运行'][r],start+len*.5-5,323,28,W);
   if(j>=1&&t>.86)ftext(r===0&&late>.5?'2.5 小时':(r?'1':'2')+' 小时',start+len*.5-5,405,24,INK);
   start+=width
  }
  if(j>1){
   line(start-2,260,start-2,380,late>.56?RED:SEA,4);
   label(late>.66?'预计 13:30':'预计 13:00',start,431,late>.61?APRICOT:AQUA,INK,24,290,12)
  }
  return true
 }
 if(prefix==='z210.5.2e1'){
  tab();box(66,185,1148,288,24,W);

  for(let m=0;m<2;m++){
   let x=313+m*651;
   let q=m?cue('法规',.44,.53):1;
   local(x,315,()=>{
    glyph(m?'法':'厂',0,-15,.98,m?SEA:OCEAN);
    ftext(m?'法规要求':'供电单位',0,79,28,INK);
    label(m?'强制性依赖':'外部依赖',0,129,m?AQUA:ICE,m?SEA:OCEAN,23,310)
   },.9+.1*q,0,q)
  }
  if(j===2){
   disk(640,320,69,SKY);line(610,320,670,320,OCEAN,10);line(640,290,640,350,OCEAN,10);
   ftext('不同维度，可同时成立',640,218,27,INK)
  }
  return true
 }
 if(prefix==='z211.1.1e1'){
  tab();
  box(70,185,1142,295,22,W);line(211,343,1060,343,SKY,9);
  for(let m=0;m<3;m++){
   let x=264+376*m,active=j===m,k=clamp((q-.4)*2.5),past=m<=j;
   let v=cue(['四月','五月','六月'][m],.095*m,.56);
   local(x,329,()=>{
    if(v){glyph('笔货钱'[m],0,-64,.75,m===j?OCEAN:STEEL);
     label(['4 月 · 下单','5 月 · 收货','6 月 · 付款'][m],0,88,active?NIGHT:ICE,active?W:INK,28,335,12)}
    disk(0,14,17,past?TEAL:SKY);disk(0,14,7,W)
   },.94+.06*v)
  }
  if(i<2)disk(264+376*(i+clamp((q-.42)*1.76)),343,10,GOLD);
  return true
 }
 if(prefix==='z211.1.3e1'){
  tab();
  box(66,184,1148,294,22,W);
  let x=111,y=422;
  arrow(x,y,x+610,y,STEEL,4,12);arrow(x,y,x,211,STEEL,4,12);
  const xw=r=>135+r*171,yy=w=>y-30*w;
  for(let m=2;m<4;m++){
   let xx=xw(m);
   ftext('第'+m+'周',xx,451,22,STEEL);
   let c=m<3?2:4;
   if(m>1)dash(xx,yy(c+2),xx,y,SKY,3,[6,7])
  }
  let x2=xw(2),x3=xw(3);
  ftext('累计计划价值 / 万元',279,217,23,STEEL);
  let v=cue('六万',.23,.8);
  line(x2,yy(4),mix(x2,x3,v),yy(4+v*2),OCEAN,6);
  for(let [x,k,r]of [[x2,4,1],[x3,6,v]]){
   if(r>.37){
     disk(x,yy(k),9,OCEAN);ftext(k+'万',x-42,yy(k)-12,22,INK)
   }
  }
  let mx0=xw(2.5),my=yy(5);
  let t=cue('值五万',.5,.74),u=cue('两周半',.77,.8);
  if(t){
    arrow(124,my,mix(124,mx0-6,t),my,TEAL,4,12);
    label('5 万',188,my-25,AQUA,SEA,22,156,12);
    disk(mx0,my,12*t,TEAL)
  }
  if(u){arrow(mx0,my+12,mx0,y-4,TEAL,4,12,u);label('2.5 周',mx0,392,AQUA,SEA,22,158,10)}
  if(!j){ftext('在两周之间插值',959,275,30,INK);ftext('4 万 → 6 万',959,365,39,INK)}
  else if(j===1){
   ftext('挣值 EV＝5 万',956,251,30,INK);
   ftext('（5−4）÷（6−4）',956,326,30,OCEAN);
   ftext('＝ 0.5 周',956,402,35,SEA)
  }else{
   ftext('ES＝2＋0.5＝2.5 周',963,253,28,INK);
   ftext('SV(t)＝2.5−3',963,320,31,INK);
   label('落后 0.5 周',963,407,APRICOT,DARKGOLD,32,357,14)
  }
  return true
 }
 if(prefix==='z211.2.3e1'){
  tab();
  box(70,185,1140,290,21,W);
  ftext('本轮容量',337,236,27,STEEL);
  let change=cue('移到以后',.63,.84);
  for(let r of [0,1]){
    let x=205+260*r;
    box(x-112,282,225,145,16,ICE);
    if(r||j<2||change<.08) {
     glyph(r?'邮':'人',x,332,.64,r?SEA:OCEAN);
     ftext(r?'通知':'头像',x,400,28,INK)
    }
  }
  line(639,217,639,447,SKY,4);
  ftext(j===0?'仍有新需求':'待办清单',920,236,27,STEEL);
  let p=plus(all[1].a,.58);
  if(p>0){
    local(920-715*change,334-16*sin(PI*change),()=>{box(-111,-49,223,140,17,AQUA);glyph('票',0,-3,.64,SEA);ftext('退票',0,61,27,INK)},p);
    if(j===2){local(920,347,()=>{glyph('人',0,-26,.65,OCEAN);ftext('头像延后',0,49,27,INK)},clamp(2*change-1))}
  }else label('还够 1 轮，最多 2 项',922,342,SKY,INK,26,498,12)
  return true
 }
 if(prefix==='z212.1.4e1'){
  tab(525,26);box(61,184,1159,292,21,W);
  let p=cue('加粗',.34,.82),s=cue('图形',.42,.69);
  if(j<2){
   
   for(let n=0;n<6;n++){
    let x=196+234*(n%3),y=264+127*(~~(n/3)),active=[1,2].includes(n);
    let hue=s>.3&&n<3?pointHues[n%5]:active?OCEAN:STEEL;
    box(x-108,y-54,216,108,12,ICE,hue,4);
    ftext(['301','302','303','401','402','403'][n],x-25*s,y,29+(n<3?13*p:0),INK,n<3&&p>.45,'center',130);
    if(s>0&&n<3)local(x+58,y,()=>{
      if(n%3===0)disk(0,0,19,hue);
      if(n%3===1)box(-18,-18,36,36,5,hue);
      if(n%3===2)poly([-19,15,0,-19,19,15],hue)
    },s)
   }
   ftext(j?'加大区分度':'一周错取',964,254,29,STEEL);
   if(!j)ftext('10 次',969,346,53,RED);
   else{glyph('箱',952,343,.97,OCEAN);label('先试一排',952,435,AQUA,SEA,24,250)}
  }else{
   ftext('比较相同取件量  /  示意',417,227,28,STEEL);
   for(let n=0;n<2;n++){
    let v=n===0?1:plus(all[2].a,.97);
    let x=232+354*n,h=(n===0?138:41)*v;
    box(x-65,399-h,130,h,13,n===0?OCEAN:TEAL);
    ftext(n?'改造后':'改造前',x,436,25,INK)
   }
   if(j===2){magnify(859+147*q,336,.93,OCEAN);label('错取次数下降了吗？',953,421,ICE,INK,25)}
   else{glyph('环',965,298,.95,SEA);label('有效就推广',965,414,AQUA,SEA,26)}
  }
  return true
 }
 if(prefix==='z212.2.1e1'){
  tab();box(67,182,1147,292,22,W);
  let x=341;
  box(x-189,201,378,248,19,NIGHT);
  box(x-172,220,344,154,10,ICE);
  ftext('市立医院 · 预约挂号',x,250,25,INK);
  let t=(secs%2.54)/2.54;
  box(x-138,291,276,16,8,SKY);box(x-138,291,276*clamp(t*1.36),16,8,TEAL);
  if(t>.756)tick(x,345,31,SEA);
  ftext(j<2?'目标  ≤  2 秒':'实测用时  /  示例',x,409,24,W);
  if(!j){
   ftext('规定性能目标',856,241,30,INK);
   ftext('2 秒内打开',856,324,43,OCEAN);
   label('同时规定怎么测',856,411,ICE,INK,26);
  }else if(j===1){
    ftext('检查点提前',864,240,29,INK);
    line(654,338,1076,338,SKY,7);let next=cue('移到',.55,.8);
    for(let m=0;m<3;m++){
     disk(654+m*211,338,14,OCEAN);
     ftext(['开发','试用','上线'][m],654+m*211,400,25,INK)
    }
    glyph('检',1067-next*410,309-18*sin(next*PI),.53,TEAL)
  }else{
    ftext('示例 · 计时检验',849,238,27,STEEL);
    let k=clamp(q*2.15);
    ftext((1.8*k).toFixed(1)+' 秒',849,318,46,INK);
    if(k>.99)label('1.8 ≤ 2，符合标准',849,416,AQUA,SEA,26,438,16)
  }
  return true
 }
 if(prefix==='z212.2.3e1'){
  tab();
  box(69,184,1141,286,24,W);
  let words=['扫码','登记','更新馆藏'];
  const t=cue('借不走',.24);
  if(j===0){
    glyph('书',314,302,1.12,OCEAN);
    box(123,393,383,57,15,t>.1?MUTE:OCEAN);
    ftext('借  书',314,422,28,W);
    glyph('数',978,310,1.1,SEA);
    dash(438,304,858,304,RED,4,[8,8],-22*secs);disk(646,304,42,W);
    if(t)cross(646,304,49*t,RED);
    ftext('记录没有变化',978,417,28,INK)
  }else{
    for(let m=0;m<3;m++){
     let x=267+372*m,p=plus(all[1].a+.8*m,.61);
     if(p>.05){glyph('扫档数'[m],x,302,p*.83,pointHues[m]);ftext(words[m],x,416,29,INK)}
     if(m<2)arrow(x+109,299,x+265,299,TEAL,6,12,p);
     if(j===2){disk(x+62,245,23,TEAL);tick(x+62,245,22,W)}
    }
    if(j===2)label('请读者试用',639,212,NIGHT,W,23,267)
  }
  return true
 }
 if(prefix==='z213.2.1e1'){
  tab(528,25);
  box(71,185,1138,290,20,W);
  label('人员',224,237,ICE,OCEAN,24,165,11);label('实物资源',224,418,AQUA,SEA,24,202,11);
  let v=plus(all[1].a,.8);
  for(let r of [0,1]){
   let x=432+r*136;let t=clamp((q-r*.21)*3);
   if(v)face(x,321,.56,r,1,j===2?'wave':'idle',j===2);
   else{disk(x,263,44,ICE);ftext('?',x,263,33,MUTE)}
  }
  for(let r=0;r<3;r++){
   let x=399+r*106;
   if(v){
    box(x-37,381,74,58,9,INK);box(x-26,375,32,19,4,INK);
    disk(x,410,23,TEAL);disk(x,410,13,NIGHT);disk(x-5,407,5,W)
    if(j===3&&q>r*.21)tick(x+36,382,27,SEA)
   }else {box(x-37,381,74,58,9,ICE);ftext('?',x,410,27,INK)}
  }
  line(726,210,726,451,SKY,3);
  glyph(g,963,280,.85,OCEAN);
  label(b,963,368,NIGHT,W,25,395,12);
  para(info,963,435,413,24,2,INK);
  return true
 }
 if(prefix==='z213.2.3e1'){
  tab();box(65,182,1150,292,22,W);
  let v=cue('交换',.53,.73);
  if(j===0){box(182,230,347,184,18,ICE);glyph('历',354,291,.72,STEEL);ftext('休假中',354,380,27,INK)}
  else face(352-80*v,416,.83,1,1,v<.3?'point':'idle',i===1);
  face(918-80*v,416,.83,0,-1,'think',j===2);
  glyph('机',596+90*v,330,1.09,j===0?STEEL:OCEAN);
  if(j===1){glyph('手',457+272*v,334,.58,ORANGE,.7);label('两人轮流操作',634,218,AQUA,SEA,25,355,11)}
  else if(j===2){tick(737,263,48,SEA);glyph('检',1082,325,.8,OCEAN)}
  else label('谁会部署？',733,228,APRICOT,DARKGOLD,26,340,13);
  ftext(j===2?'独立操作并留下记录':j?'结对学习':'只有一人掌握关键技能',648,442,25,INK)
  return true
 }
 if(prefix==='z214.1.3e1'){
  tab();
  box(72,184,1136,291,22,W);
  face(199,424,.92,3,1,'hold',true);
  face(1062,424,.92,1,-1,'hold');
  label('项目经理',199,441,ICE,OCEAN,24,203,10);
  label('供应商',1062,441,AQUA,SEA,24,203,10);
  line(335,293,919,293,SKY,6);
  let v=(secs*.34)%1;
  if(j===0)dash(641,190,641,380,STEEL,4,[7,10],-secs*14);
  glyph('邮',339+580*v,293-36*sin(v*PI),.73,OCEAN,-.1);
  const pieces=['对外','正式','书面'];
  for(let m=0;m<3;m++){
   let p=all[m];
   let x=416+m*205;
   let t=p.show;
   if(t)label(pieces[m],x,412,j===m?NIGHT:SKY,j===m?W:INK,27,189,13,34);
   else box(x-50,407,100,9,5,SKY)
  }
  return true
 }
 if(prefix==='z214.2.1e1'){
  tab();box(71,184,1138,293,21,NIGHT);
  for(let r=0;r<39;r++){
    let xx=100+r*27,yy=205+(secs*148+r*37)%117;
    line(xx,yy,xx-6,yy+19,SKY,3)
  }
  for(let r=0;r<4;r++){
    let xx=332+r*215;
    let t=all[1].show,ok=t&&r<3;
    box(xx-96,331,192,106,15,W);
    glyph(r===3&&j===2?'险':ok?'对':'邮',xx-45,381,.51,r===3&&j===2?RED:ok?SEA:OCEAN);
    ftext(['一组','二组','三组','夜班'][r],xx+36,382,24,INK)
  }
  let name=['规划预警与回执规则','发送并收回执','夜班漏收，检查原因'][j];
  label(name,635,250,j===2?GOLD:W,INK,28,587,14);
  return true
 }
 if(prefix==='z214.2.3e1'){
  tab();box(67,185,1146,288,21,W);
  for(let m=0;m<3;m++){
    let xx=269+372*m;
    box(xx-165,204,330,248,16,ICE);
    ftext(['阻塞中','协调处理','取得答复'][m],xx,244,27,STEEL);
    line(xx-146,278,xx+146,278,SKY,3)
  }
  let x=269+372*(plus(all[1].a,.87)+plus(all[2].a,.85));
  let active=pointHues[i];
  box(x-137,303,274,126,16,active);
  ftext('改价功能',x,343,30,W);ftext(['等了 3 天','谁去问，几点前？','等待时间缩短了吗？'][i],x,393,24,W);
  return true
 }
 if(prefix==='z215.1.3e1'){
  tab();
  box(68,183,1144,293,22,W);
  box(91,207,443,244,11,SKY);
  clip(96,214,428,232,11,()=>{
   for(let n=0;n<63;n++){
    let x=113+n*31%427,y=210+(secs*252+34*n)%235;
    line(x,y,x-4,y+18,OCEAN,3)
   }
   box(311,212,228,240,0,NIGHT);
   box(346,248,154,110,6,SKY);
   for(let n=0;n<15;n++){
    let x=378-(secs*112+28*n)%123;
    line(461-x*.031+32*sin(x),268+n*7,415-x*.031+33*sin(x),292+n*7,OCEAN,3)
   }
   glyph('箱',418,396,.84,GOLD);
   oval(425,443,81,9,TEAL)
  });
  let x=874;
  ftext(['从哪里来？','有哪些后果？','还可能有什么原因？'][j],x,235,31,STEEL);
  label(['降雨','损失或无损失','值班员忘了关窗'][j],x,318,ICE,INK,28,491,13);
  let t=cue(['自然风险','纯粹风险','人为'][j],j*.33+.14);
  if(t)ftext(['自然风险','纯粹风险','人为因素'][j],x,404,37,SEA);
  return true
 }
 if(prefix==='z215.10e1'){
  tab();box(69,187,1141,286,23,W);
  for(let m=0;m<2;m++){
   let x=m?559:243;
   ftext(m?'本周':'上周',x,229,25,STEEL);
   for(let l=0;l<3;l++){
    let hit=m===0?!l:l===2,y=287+l*64;
    let item=hit?'漏水':m?'新增风险 '+(l+1):'其他风险';
    box(x-136,y-26,272,54,11,hit?OCEAN:ICE);
    ftext((l+1)+'   '+item,x,y,hit?27:23,hit?W:STEEL)
   }
  }
  let t=cue('第三名',.16,.83);
  if(t)arrow(382,287,417,415,ORANGE,5,11,t);
  let x=955;
  if(j===0){glyph('雨',x,279,.93,OCEAN);label('可以撤防水布了？',x,409,ICE,INK,28,420,12)}
  else if(j===1){ftext('概率没变',x,253,31,INK);ftext('损失没变',x,328,31,INK);label('仅相对名次改变',x,418,APRICOT,DARKGOLD,24,417)}
  else{glyph('检',x,275,.92,SEA);label('查修补记录和现场积水',x,407,AQUA,SEA,24,423,12)}
  return true
 }
 if(prefix==='z215.2.1e1'){
  tab();
  
  for(let m=0;m<7;m++){
   let x=139+168*m,r=[0,0,1,1,2,3,4][m],s=all[r];
   let t=plus(s.a+(m===1||m===3 ? .9 : 0),.68);
   let h=r===i;
   if(m!==6)arrow(x+55,313,x+107,313,TEAL,5,12,t);
   disk(x,313,52,h?OCEAN:W);if(t)glyph('表险度算盾工检'[m],x,313,.51,h?W:SEA);
   if(!t)chipNum(m+1,x,313,22,pl[1],INK);
   if(t)ftext(['规划管理','识别','定性','定量','规划应对','实施应对','监督'][m],x,409,26,INK)
  }
  label(info,637,209,ICE,OCEAN,25,765,12);return true
 }
 if(prefix==='z216.1.1e1'){
  tab();let x0=226+406*q;
  for(let r=0;r<3;r++){
   let x=227+413*r,up=r===1;
   box(x-132,193,264,239,20,W);
   glyph('院图机'[r],x,268,.92,[OCEAN,SEA,OCEAN][r]);
   ftext(['博物馆','图像服务商','设备商'][r],x,365,29,NIGHT);
   if(r<2){
    let t=plus(all[r]?.a||0,.7);
    if(t){arrow(x+138,315,x+270,315,OCEAN,5,13,t);
      ftext(['买服务','租相机'][r],x+207,270,25,STEEL)}
   }
  }
  let t=plus(.3,.6);
  if(t)label('买方',227,426,AQUA,SEA,25,179);
  label(j===0?'卖方':j===1?'买方':'卖方 ＋ 买方',640,426,j===1?AQUA:APRICOT,j===1?SEA:DARKGOLD,24,263);
  if(j>=1)label('卖方',1053,426,APRICOT,DARKGOLD,25,179);
  if(j<2){
    let x=228+j*413;
    local(x+185+q*48,211,()=>glyph('签',0,0,.43,SEA),1,.15*sin(q*Math.PI))
  }else{
    let s=cue('图像交晚',.82,.52);
    glyph(s?'图':'坏',849-s*413,212,.45,ORANGE)
  }
  return true
 }
 if(prefix==='z216.1.2e1'){
  tab();
  box(66,181,1148,300,22,W);
  if(j===0){
   glyph('档',639,273,1.07,OCEAN);
   let t=cue('样品',.23,.5);
   for(let r of [-1,1]){
    let x=640+r*390;
    glyph('扫',x,298,.91,SEA);
    label((r<0?'甲':'乙')+' · 试做',x,413,ICE,INK,26,269);
    arrow(640+r*105,287,x-r*90,287,TEAL,5,12,t);
    if(t)glyph('档',640+r*(116+t*126),243,.38,OCEAN)
   }
   ftext('同一组样品',640,404,29,STEEL)
  }else{
   let tx=cue('两百页',.43,.8),ty=cue('一百八十',.5,.8);
   for(let m=0;m<2;m++){
    let y=275+109*m,t=m?ty:tx;
    ftext(m?'乙':'甲',154,y,32,INK);
    box(202,y-23,407,46,9,ICE);box(202,y-23,(m?366:407)*t,46,9,m?SEA:OCEAN);
    if(t>.58)ftext((m?'180':'200')+' 页',702,y,30,INK);
   }
   ftext('一天扫描的页数',421,211,25,STEEL);
   if(j===1){glyph('问',998,294,1.05,OCEAN);ftext('速度决定胜负？',998,409,31,NIGHT)}
   else{ftext('还要比较',1001,229,25,STEEL);
    label('合格页数',1001,310,AQUA,SEA,31,331);
    label('返工成本',1001,395,APRICOT,DARKGOLD,31,331)}
  }
  return true
 }
 if(prefix==='z216.4.1e1'){
  tab();box(67,182,1145,298,23,W);
  let t=cue('回应',.76,.7);
  for(let m=0;m<3;m++){
   let x=277+365*m,h=m===j,w=m<=j;
   box(x-172,198,344,70,10,h?NIGHT:w?AQUA:ICE);
   ftext(['买方要求','评审依据','卖方回应'][m],x,232,28,h?W:w?SEA:STEEL);
   if(w){
    glyph('书档报'[m],x,330,.56,h?OCEAN:STEEL);
    ftext(['示例 · 焦距范围','符合要求才得分','参数与证明'][m],x,413,26,NIGHT);
   }else ftext('…',x,361,32,STEEL)
  }
  if(t){line(147,451,mix(147,1127,t),451,TEAL,6);disk(147+980*t,450,10,SEA)}
  return true
 }
 if(prefix==='z217.1.1e1'){
  tab();box(62,187,1156,281,21,W);
  box(439,209,405,226,15,ICE);
  for(let m=0;m<3;m++){
   let x=521+m*120;box(x-51,242,102,166,8,m===1?NIGHT:SKY);
   if(m!==1){for(let y of [276,330])box(x-24,y-18,48,36,6,W)}
   else{let t=10+26*(sin(secs*2)*.5+.5);for(let r of [-1,1])box(x-19+r*(t*.5+7),265,38,124,4,'#8bb3ed')}
  }
  let t=all[1]?.show??0;
  for(let m=0;m<4;m++){
   let x=m>1?1030:234,y=257+(m%2)*132;
   let v=m<2?1:t;
   if(v){
    local(x,y,()=>{
     glyph('人管车店'[m],-63,0,.55,m>1?SEA:OCEAN);
     ftext(['住户','物业','送餐员','附近商铺'][m],49,0,25,INK);
    },v)
   }
  }
  if(j===2) label('更新名单，通知绕行',642,409,AQUA,SEA,26,410);
  return true
 }
 if(prefix==='z217.2.1e1'){
  tab();
  box(62,187,1156,288,21,W);
  for(let m=0;m<4;m++){
   let x=218+280*m,t=all[m]?.show||0;
   let hit=m===j;
   if(m<3)arrow(x+76,315,x+200,315,SKY,6,12,1);
   if(t){
    label(['启动','规划','执行','监控'][m],x,228,hit?NIGHT:AQUA,hit?W:SEA,25,223);
    disk(x,318,58,hit?ICE:W);glyph('查历组度'[m],x,318,.61,hit?OCEAN:STEEL);
    ftext(['识别干系人','规划参与','管理参与','监督参与'][m],x,418,28,hit?NIGHT:SEA)
   }else chipNum(m+1,x,318,27,ICE,STEEL)
  }
  if(j===3)arrow(1056,372,492,372,TEAL,4,10,nowPart(3));
  return true
 }
 if(prefix==='z217.2.3e1'){
  tab();
  box(80,183,1120,298,18,W);
  box(226,191,268,277,17,NIGHT);box(240,206,240,244,14,ICE);
  ftext(j===0?'选座 · 2 楼':j===1?'操作疑问':'试用 · 3 楼',360,234,26,INK);
  for(let m=0;m<12;m++){
    let x=287+m%4*48,y=277+Math.floor(m/4)*46;
    let hot=m===5&&j===0&&q>.54||m===6&&j===2;
    box(x-17,y-16,34,33,7,hot?TEAL:SKY);
    if(hot)tick(x,y,22,W,1)
  }
  if(j===2)label('切换楼层',360,420,OCEAN,W,22,196);
  else if(j===1)label('选错楼层怎么办？',360,420,APRICOT,DARKGOLD,21,221);
  glyph(['手','问','检'][j],823,272,.75,j===1?ORANGE:OCEAN);
  ftext(['先让读者自己选','追问在哪一步发现','同一批人再测试'][j],823,365,34,NIGHT);
  ftext(['观察实际行为','把问题定位到界面','更新待办并验证改进'][j],823,420,26,STEEL);
  return true
 }
 if(prefix==='b18.7.1a'){
  tab();box(62,187,1156,286,21,W);
  const p=cue('周一',.02,.4),s=cue('周三',.11,.46),e=cue('周五',.19,.45);
  const x=[206,641,1076],v=[p,s,e],t=cue('四天',.34,.8);
  if(t){
   arrow(206,213,1076,213,TEAL,4,11,t);
   label('提前期 4 天',642,213,AQUA,SEA,24,255);
  }
  for(let m=0;m<3;m++){
   let o=x[m];
   line(o,322,x[m+1]||o,322,SKY,6);
   if(m<2)line(o,322,mix(o,x[m+1],v[m+1]),322,m?OCEAN:ORANGE,9);
   disk(o,322,14,v[m]?NIGHT:SKY);disk(o,322,6,W);
   if(v[m]){
    ftext(['周一 · 申请','周三 · 开工','周五 · 完成'][m],o,272,28,NIGHT);
    if(m===1&&j>=1)label('周期时间 2 天',855,388,ICE,OCEAN,29,348);
    if(!m&&j===2)label('排队等待 2 天',427,388,APRICOT,DARKGOLD,29,348);
   }
  }
  return true
 }
 if(prefix==='b18.7.1b'){
  tab();box(65,184,1152,295,22,W);let tm=[cue('六十人',.12,1),cue('二十五人',.22,1),cue('十五人',.28,1)];
  for(let n=0;n<100;n++){
   let g=n<60?0:n<85?1:2,x=125+n%20*27,y=264+Math.floor(n/20)*33;
   let delay=(n-[0,60,85][g])/[60,25,15][g];
   let hot=tm[g]>delay;
   disk(x,y,10,hot?[SEA,'#8f9ebb',ORANGE][g]:ICE);
  }
  ftext('每格一人 · 共 100 人',384,217,25,STEEL);
  const r=cue('四十五',.87,.46);
  for(let m=0;m<3;m++){
   let x=906,y=245+66*m;
   if(tm[m]>.1){
    disk(x-163,y,10,[SEA,'#8f9ebb',ORANGE][m]);
    ftext(['9~10 分 · 推荐者','7~8 分 · 被动者','0~6 分 · 贬损者'][m],x-135,y,24,m===1?STEEL:INK,true,'left',229);
    ftext([60,25,15][m]+'人',x+191,y,26,INK);
   }
  }
  if(j===1)label('中间组也计入分母',640,438,ICE,OCEAN,25,628);
  if(j===2)label(r?'（60 − 15）÷ 100 × 100 = 45':'推荐者占比 − 贬损者占比',640,438,AQUA,SEA,26,788);
  return true
 }
 if(prefix==='b18.5.1a'){
  tab();box(64,187,1152,285,21,W);
  ftext('从进门到出门',250,234,27,STEEL);let start=131;
  for(let m=0;m<3;m++){
   let x=start+[0,169,842][m],d=[166,670,166][m],t=cue(['检修','签字','交接'][m],.07+m*.079,.77);
   box(x,281,d,67,9,ICE);
   if(t>.01){
    box(x,281,d*t,67,9,[SEA,ORANGE,'#b27c37'][m]);
    if(t>.6)ftext(['检修','等待签字','等交接'][m],x+d/2,314,26,W);
    ftext([10,40,10][m]+'分钟',x+d/2,378,25,INK)
   }
  }
  if(cue('一小时',.23,.7))label('总耗时 60 分钟',971,230,ICE,OCEAN,26,347);
  if(j)ftext(j===1?'签字等待占总耗时的 2/3':'分时到场，保留检查，再计时',642,432,28,SEA);
  return true
 }
 if(prefix==='b18.4.1'){
  tab();box(67,186,1146,293,21,W);
  const xd=n=>149+100*(n-4);
  line(xd(4),351,xd(14),351,SKY,7);
  for(let n=4;n<=14;n++){
   let x=xd(n);line(x,343,x,363,STEEL,3);ftext(n+'',x,392,26,STEEL)
  }
  let t=cue('七点',.07,.68),u=cue('十二天',.34,.66),r=cue('八到',.79,.71);
  if(r){
   box(xd(8),327,400*r,48,9,'#21a49141');
   ftext('估计区间 8 到 12 天 · 依据 10 条类似线路',640,438,26,SEA);
  }
  if(t){disk(xd(7.35),351,11,OCEAN);line(xd(7.35),333,xd(7.35),278,OCEAN,4);label('估计 7.35 天',xd(7.35),245,ICE,OCEAN,28,348)}
  if(u){disk(xd(12),351,11,ORANGE);line(xd(12),333,xd(12),278,ORANGE,4);label('实际 12 天',xd(12),245,APRICOT,DARKGOLD,28,350)}
  if(u&&!r)ftext('小数位多，仍可能偏离实际',640,439,26,STEEL);
  return true
 }
 if(prefix==='z219.2.5e1'){
  tab();box(63,186,1154,291,21,W);
  const x=189,y=346,step=134;
  let t=cue('晚到',.18,.63),u=cue('三天',.41,.67);
  label('报价降低 2 万元',280,231,ICE,OCEAN,26,390);
  if(t&&j<2)ftext('到货晚 7 天',945,233,27,DARKGOLD);
  for(let m=0;m<7;m++){
   let w=clamp(7*t-m),left=m<3;
   let xx=x+step*m;
   box(xx-55,294,110,87,13,ICE);
   if(w)box(xx-55,381-w*87,110,87*w,13,left&&u?TEAL:ORANGE);
   ftext('第 '+(m+1)+' 天',xx,337,25,w>.7?W:STEEL)
  }
  if(u){
   ftext('3 天时差可用',x+step,420,28,SEA);
   if(cue('四天',.55))ftext('仍有 4 天可能影响交付',x+step*4.5,420,27,DARKGOLD)
  }
  if(j===2)label('还要算赶工费和延期风险',882,231,APRICOT,DARKGOLD,28,569);
  return true
 }
 if(prefix==='z219.2.2e1'){
  tab();box(60,182,1160,297,23,W);
  for(let m=0;m<2;m++){
   let x=354+m*572;
   ftext(m?'交付的界面':'已批准的需求',x,222,28,NIGHT);
   box(x-232,256,464,143,13,ICE);
   for(let n=0;n<3;n++){
    let o=x+(n-1)*143;
    if(m&&n===0){dash(o-55,372,o+55,372,STEEL,4,[6,7]);if(j>=1)cross(o,312,41,ORANGE);continue}
    glyph('餐',o,307,.36+n*.08,n?OCEAN:SEA);
    ftext(['小份','标准份','大份'][n],o,371,23,STEEL)
   }
  }
  line(640,216,640,406,SKY,3);
  if(j===0)ftext('小份选项在哪里？',640,440,28,STEEL);
  if(j===1)label('漏做已批准的功能 · 纠正缺陷',640,437,APRICOT,DARKGOLD,26,734);
  if(j===2)label('额外增加试吃装 · 评估新要求',640,437,AQUA,SEA,26,748);
  return true
 }
 if(prefix==='z219.3.1e1'){
  tab();
  for(let m=0;m<4;m++){
   let x=219+m*281,t=all[m]?.show||0;
   let y=427-49*m;
   box(x-127,y,254,472-y,11,m===j?OCEAN:t?SEA:SKY);
   if(t) {
    ftext(['一级 · 最低限度','二级 · 内部','三级 · 工作','四级 · 正式'][m],x,y+23,24,W);
    glyph('笔档组钱'[m],x,y-53,.45,m===j?OCEAN:STEEL);
    ftext(['小型自用工具','独立专用程序','多人联合开发','工资计算程序'][m],x,y-108,25,NIGHT);
   }else chipNum(m+1,x,y+23,18,W,STEEL)
  }
  return true
 }
 if(prefix==='z220.4.1e1'){
  tab();box(65,184,1150,290,22,W);
  const x=456,y=407,w=95,fn=v=>y-Math.exp(-.5*v*v)*190;
  let l=j+clamp(q*2.2),top=cue('平均',.067,.83);
  const points=t=>Array.from({length:145},(_,m)=>{let v=(m-72)/72*t;return [x+v*w,fn(v)]});
  let edges=points(l);
  if(q||j)poly([[x-l*w,y],...edges,[x+l*w,y]].flat(),AQUA);
  line(x-338,y,x+338,y,SKY,5);
  chain(points(3.38).flat(),OCEAN,6);
  for(let m=-3;m<=3;m++){
   let xx=x+w*m;dash(xx,y,xx,fn(m),abs(m)<=l?SEA:SKY,2,[7,5]);
   ftext(10+m+'',xx,y+33,25,abs(m)<=l?INK:MUTE);
   if(abs(m)===j+1)disk(xx,fn(m),8,TEAL)
  }
  ftext('时间 / 分钟',204,222,22,STEEL);
  ftext('均值 10 分钟',988,240,27,STEEL);
  ftext((9-j)+' 至 '+(11+j)+' 分钟',988,326,31,INK);
  if(q>.45)label(['约 68%','约 95%','约 99.73%'][j],988,415,AQUA,SEA,31,365,13);
  return true
 }
 if(prefix==='z220.2.1e1'){
  tab();box(62,183,1156,293,21,W);
  let amounts=[60,50,40],pig=['票','箱','书'],names0=['票务','仓库','培训'];
  if(j===0){
   label('预算 100 万元',640,231,ICE,OCEAN,28,439);
   for(let m=0;m<3;m++){
    let x=265+375*m;
    if(cue(names0[m],.069+m*.091,.45)){
      glyph(pig[m],x,324,.65,OCEAN);
      ftext(names0[m]+' '+amounts[m]+' 万',x,424,27,NIGHT)
    }
   }
  }else{
   let w=5.58,x=442;line(x+w*100,216,x+w*100,441,NIGHT,3);
   ftext('上限 100 万元',x+w*100,208,22,STEEL);
   for(let m=0;m<3;m++){
    let y=269+m*75,a=m===2?1:0,b0=m?2:1,r=[110,100,90][m];
    ftext(names0[a]+' ＋ '+names0[b0],252,y,28,NIGHT);
    box(x,y-22,w*amounts[a]-4,44,7,OCEAN);
    box(x+w*amounts[a],y-22,w*amounts[b0],44,7,m?TEAL:ORANGE);
    ftext(r+' 万',1122,y,26,m?INK:DARKGOLD)
   }
  }
  return true
 }
 if(prefix==='z220.3.2e1'){
  tab();box(64,186,1152,290,22,W);
  let x=220,y=422;
  for(let m=0;m<3;m++){
   let xx=x+310*m;
   if(m>0&&j<m)continue;
   let v=1;
   if(m===j)v=clamp(q*2.8);
   let h=120-60*m;
   ftext(['投入时','第 1 年末','第 2 年末'][m],xx,234,26,STEEL);
   line(xx-89,271,xx+89,271,SKY,4);
   if(m<2)box(xx-63,271,126,h,8,m?OCEAN:ORANGE);
   else{disk(xx,271,15,TEAL);label('收回投入',xx,366,AQUA,SEA,24,232)}
   ftext(['−12 万','−6 万','0 万'][m],xx,y+10,28,INK);
   if(m>0)arrow(xx-208,326,xx-91,326,TEAL,5,13,v)
  }
  if(j>=1){ftext('每年净省',1071,269,24,STEEL);ftext('8−2＝6 万',1071,329,26,SEA)}
  if(j===2)label('12÷6＝2 年',1067,414,NIGHT,W,24,236);
  return true
 }
 if(prefix==='z222.2.1e1'){
  tab();box(65,184,1150,291,21,W);
  if(j===0){
   ftext('准时送达率',284,330,33,NIGHT);
   ftext('＝',442,325,36,NIGHT);
   ftext('按时送达订单数',736,272,31,OCEAN);
   line(524,322,948,322,INK,4);
   ftext('应送订单总数',736,372,31,STEEL);
   ftext('× 100%',1057,322,31,NIGHT)
  }else{
   let x=v=>170+(v-80)*46;
   let t=cue('九十二',.8,.58);
   if(t)box(x(80),311,46*12*t,34,8,TEAL);
   for(let m of [80,85,90,95,100]){
    let xx=x(m);
    line(xx,352,xx,363,SKY,4);ftext(m+'%',xx,389,24,STEEL)
   }
   line(x(80),351,x(100),351,SKY,4);line(x(90),272,x(90),350,OCEAN,5);
   label('合格 90%',x(90)-37,240,ICE,OCEAN,25,211);
   if(j===2){
    line(x(95),272,x(95),350,ORANGE,5);label('目标 95%',x(95)+36,240,APRICOT,DARKGOLD,25,233);
    if(t>.65){
     ftext('实际 92%，已合格，距目标还差 3 个百分点',640,441,27,SEA);
     disk(x(92),327,8,NIGHT)
    }
   }
  }
  return true
 }
 if(prefix==='z222.1.3e1'){
  tab();
  let names0=['办入学书展','联合配送','推定制书单','缩小配送范围'];
  for(let m=0;m<4;m++){
   let x=505+437*(m%2),y=m<2?310:420;
   let hot=m===j;
   let t=all[m]?.show||0;box(x-212,y-49,424,96,11,hot?NIGHT:t?W:ICE);
   if(t)ftext(names0[m],x,y,28,hot?W:INK);
   else ftext('？',x,y,28,STEEL)
  }
  ftext('优势 · 选书专业',505,219,27,OCEAN);ftext('劣势 · 缺配送车',942,219,27,OCEAN);
  ftext('机会',175,295,26,INK);ftext('新学校',175,337,24,STEEL);
  ftext('威胁',175,401,26,INK);ftext('网店降价',175,443,24,STEEL);
  return true
 }
 if(prefix==='z222.2.5e1'){
  tab();box(58,184,1164,295,23,W);
  let x=99;
  for(let m=0;m<5;m++){
   const l=m===0||m===3;
   let o=x+115*m;
   ftext('周'+'一二三四五'[m],o+51,254,25,INK);
   box(o,289,103,108,9,l?APRICOT:AQUA);
   if(cue('两天',.14,.49))ftext(l?'+15分':'按时',o+51,343,24,l?DARKGOLD:SEA)
  }
  ftext('示例 · 约定下午五点送达',380,435,23,STEEL);
  let s=['先陈述事实','追问真实原因','约好支持与复查'];
  ftext(s[j],963,253,30,NIGHT);glyph('表问历'[j],963,330,.6,OCEAN);
  ftext(['两天各晚 15 分钟','学校临时换了地点','提前确认，周五再看'][j],963,425,27,SEA);
  return true
 }
 if(prefix==='z223.2.1e1'){
  tab();box(61,186,1158,288,22,W);
  for(let m=0;m<6;m++){
   let x=181+m*184,t=m<5?all[m]?.show||0:cue('价值是',.92,.4),h=m===j||m===5&&j===4;
   if(m<5)arrow(x+64,308,x+118,308,m<j?TEAL:SKY,5,12,1);
   disk(x,308,53,h?NIGHT:t?AQUA:ICE);
   if(t){glyph('箱工链签人旗'[m],x,308,.48,h?W:SEA);
    ftext(['输入','活动','相互作用','输出','客户','价值'][m],x,221,25,INK);
    ftext(['工单零件','检查换件','结果联动','修好冰箱','报修人','恢复冷藏'][m],x,409,24,h?OCEAN:STEEL)}
   else ftext(m+1+'',x,308,26,STEEL)
  }
  return true
 }
 if(prefix==='z223.3.4e1'){
  tab();box(65,184,1152,297,22,W);
  const names0=['目标，1 分钟内找到办法','设备与故障两级分类','去重，专家复核','把口语和专业词关联起来','开放授权访问，定期更新'];
  if(j<3){
   for(let m=0;m<20;m++){
    let y=247+Math.floor(m/5)*48,x=132+m%5*85,active=m%3===0;
    if(j===2&&active&&q>.27)continue;
    let t=cue('设备',.34,.75);
    glyph('档',x+(1-t)*sin(m*3)*39,y+(1-t)*cos(m*1.21)*28,.28,active?ORANGE:OCEAN)
   }
   glyph('钟书查'[j],862,279,.83,SEA)
  }else{
    box(145,220,391,71,12,ICE,SKY);
    glyph('查',198,255,.39,OCEAN);ftext('冰箱不凉',370,255,29,INK);
    arrow(335,302,335,364,TEAL,6,12,nowPart(j)*3>1?1:nowPart(j)*3);
    label('制冷异常',336,411,AQUA,SEA,27,335);
    glyph(j===3?'链':'开',861,273,.83,OCEAN)
  }
  ftext(names0[j],860,389,27,INK,true,'center',541);
  return true
 }
 if(prefix==='z223.4.1e1'){
  tab();box(58,185,1164,291,23,W);
  for(let m=0;m<3;m++){
   let x=262+379*m;let t=all[m]?.show||0;if(m<2)arrow(x+113,317,x+263,317,SKY,6,12,1);
   if(t){
    ftext(['需要','欲望','需求'][m],x,234,29,INK);
    glyph('水茶钱'[m],x,322,.8+.08*sin(q*Math.PI)*(m===j),m===j?SEA:OCEAN);
    label(['口渴，想喝东西','想喝一杯冰拿铁','愿意买，也买得起'][m],x,417,m===j?NIGHT:ICE,m===j?W:STEEL,25,341)
   }else chipNum(m+1,x,324,30,ICE,STEEL)
  }
  return true
 }
 if(prefix==='z224.2.3e1'){
  tab();box(64,184,1152,294,23,W);
  if(j===0){
   glyph('险',285,325,1.1,ORANGE);
   ftext('尽快响应',811,278,37,NIGHT);
   ftext('5 分钟？  还是 1 小时？',811,369,31,STEEL)
  }else{
   let st=239,goal=903,tc=cue('十分钟',.53,1);
   line(st,326,1081,326,SKY,7);
   box(goal,299,173,54,9,APRICOT);
   if(tc)line(st,326,st+(goal-st)*tc,326,TEAL,7);
   disk(st,326,16,SEA);disk(goal,326,16,ORANGE);
   if(j===1)disk(st+(goal-st)*tc,326,10,GOLD);
   ftext('生成工单',st,259,28,INK);ftext('值班员确认',goal,259,28,INK);
   if(tc){
    label('最长 10 分钟',575,285,AQUA,SEA,28,360);
    ftext('0 分钟',st,393,23,STEEL);ftext('10 分钟',goal,393,23,STEEL)
   }
   if(j===2)ftext('按约定周期统计达标次数',640,441,27,NIGHT)
  }
  return true
 }
 return false
}


setFilms(`1.1.2 borrow 册算组 规则：限借五本 处理：核对数量 实现：设备与人
1.1.3 library/borrow 册网组 借书服务＋书目 分馆联网＋技术供给 人才＋政策与标准
1.2.1 bridge/bridge 网桥光 旧桥装上传感器 交通服务升级＝融合 试验中心服务科研＝创新
1.2.2 plant 扫脑工 专属编号定位机床 对应档案与维修记录 连上平台，提前维护 记录失真会带偏决策
1.2.3 lights 灯网车 倒计时由路侧发出 车辆收到信号 提前提醒驾驶员 通信看两端，应用看用途
1.3.1 orchard 果水院 田里测温与湿度 安排生产，精准灌溉 医生跨地区会诊 辨别农业与农村
1.3.2 plant 工档链 两台电脑仍靠纸传话 让设计和排产共享数据 从设备走向业务协同
1.3.3 coffee 照车茶 看见朋友的评价 在线下单与线下配送 回到消费者的体验
1.4.1 bread 机包数 还有数字化治理 订单数据要清洗 数据价值化要看使用效果
1.4.2 agency 手签队 一个入口，提交申请 一网通办，方便办事 水管破裂，跨部门派单 一网统管，协同管事
1.4.3 hospital/town 手组钟 二级：管理 三级：跨部门协同 四级：模型优化决策 五级：引领周边发展
1.4.4 car/desk 车锁盾 停车结算需要车牌 推送广告另有目的 核实使用依据和权限 保留可以追查的记录
1.5.1 hospital 表工钟 把分诊经验说清楚 规则进入处理流程 结果变成可用数据 用结果反过来修正规则
1.5.2 vr 境组量 共同移动一张虚拟桌子 确认身份与所有权 交易需要规则 发生纠纷还要能治理
1.6 agency 机卡队
2.1.1 borrow/desk 扫数机 桌面放正在办的材料 内存给运行中的任务使用 柜子对应长期保存 硬盘持久存储 程序和文档一起交付
2.1.2 packet 手网链 寄到正确的楼 还得交给正确的人 跨网寻址看IP地址 把数据交给程序看端口 各层分工协作
2.1.3 database 数档服 共享目录提供文件 主机看到的是块设备 谁负责管理文件系统？ 先问拿到的是文件还是块
2.1.4 security 锁笔网 非授权人员看见成绩 有人改动了分数 需要时无法查询
2.1.5 network/lights 机脑网 救护车沿途要通行 集中管理通行规则 设备在各路口执行 控制与转发分离
2.2.1 delivery 温网手 识别：这是哪箱货 感知：读取箱内温度 传输：送到值班室 应用：研判并提醒
2.2.2 cloud/food 服云餐 租厨房，运行环境自己管 租操作台，部署自己的应用 点餐，直接使用软件 服务越完整，自管越少
2.2.3 delivery/parcel 扫查地 十亿条记录 三条线索 价值密度低 找到积压点，价值却很高
2.2.4 orchard/fruit 果册查 实物是梨，登记成苹果 多人抄下同一份记录 追踪后来谁改过 源头真伪要靠现场核验
2.2.5 fruit 果照算 好坏标签给定 按标签训练分类器 没有标签，按相似分堆 先看有没有标准答案
2.2.6 vr 境手光 交互：环境回应动作 沉浸：体验如临现场 构想：试验还未建成的方案
2.3 delivery 温网险
3.1.1 shop/meeting 标钱险 两家分店争同一笔钱 与业务目标是否一致~更接近 资源与风险能否承受~资源 谁决策，谁跟进~决定方向
3.1.2 shop/budget 向链钱 统一会员号属于原则 系统互联看架构~系统之间 共用能力与专用需求~哪些能力 最后排投资顺序~最后
3.1.3 meeting/shop 旗度光 统一方向与责任 检查收益能否兑现~收益 将监督写进制度~把监督 允许试验，鼓励分享~新点子
3.1.4 sign/shop 向组报 董事会权衡营业时间 评估、指导、监控 管理层排班和安排照明 反馈效果，检验方向
3.2.1 audit 险挡查 价格本身易错＝固有风险 复核没拦住＝控制风险~内部复核 抽查没发现＝检查风险~审计人员 前两者高，检查更严格~前两道
3.2.2 audit 组查档 每笔退款真的有两人签字？ 抽样，核对时间与签名~先抽 重新执行流程~重新 让底稿经得起复核~样本
3.2.3 security 档报检 报告指出离职账号仍有效 对照离职人员名单 复查账号是否实际停用 整改承诺需要证据
3.2.4 bank 签锁钱 权责看组织 账号管理看一般控制 付款限额看应用控制
3.3 shop 旗钟环
4.1.1 hospital 组票数 谁接诊，服务谁？ 找到业务步骤~经过哪些 弄清每一步读写哪些数据~每一步 据此划出边界~系统边界
4.1.2 hospital 向组机 业务目标是减少排队 两个科室重复放号~两个科室 先厘清责任和号源~先把 再选择合适的技术~再决定
4.1.3 hospital 队钟检 用户希望报到快一点 明确高峰时的负载 给出可测量的响应时间 让设计和测试共用标准
4.1.4 hospital/desk 工查改 备用屏恢复服务 追查黑屏根因~再找出 评估修复，安排上线~评估 对应事件、问题、变更~分别要
4.1.5 hospital 标量环 等候时间从20分降到8分 两次测量条件相同吗~两次 推广还是调整~推广 结果进入下一轮计划~下一轮
4.2.1 database/hospital 档数环 一个人，两份病历 编号不一致，明天还会重复 统一标准、责任和检查 覆盖记录的整个生命周期
4.2.2 hub/desk 钟组度 全天接听需要什么 夜间排班、工具与升级~夜里 人员、技术、资源、过程~把人员 接听速度和修复速度分开~接得快
4.2.3 security/shop 组险盾 商店查不了库存 城市挂号服务中断 损害对象与严重程度 两个维度共同定级
4.3 clock 钟档算
5.1.1 store/desk 票数钟 缓存让查询更快 票卖光了，余票还没改~可最后 保留时长影响响应和时效~保存多久 权衡性能与数据新鲜度~这就是
5.1.2 store 票度链 购票是用户任务 高峰响应速度是质量要求~高峰 需求连到设计和测试~把每条 双向追踪，评估变更~一改
5.1.3 store/hub 钱圈链 计价模块负责票价 窗口只传出发地与目的地~窗口 同一类责任放一起＝高内聚~同一类 依赖明确接口，降低耦合~怎么调用
5.1.4 desk/store 票查环 单独通过，连起来出错 关注配合过程＝集成测试~配合 改退票，再测买票~修好 验证未受影响＝回归测试~原来
5.1.5 desk/store 链检旗 合并代码，自动检查＝持续集成 合格版本随时可发＝持续交付~准备好 对谁发布，按策略决定~至于
5.1.6 desk/team 人组厂 个人记录用时和缺陷 小组定目标、分工、查进度~小组 组织推广经过验证的做法~公司 从个人到团队再到组织~镜头
5.2.1 database/store 人票链 一位旅客购买两张票 旅客相同，票号不同~旅客编号 票号唯一识别每张票~把车票 旅客编号关联多张车票~连回
5.2.2 data/database 算表档 票数按张记，填整数 源自哪站，几点更新~数据来自 谁负责维护~谁维护 说明数据来历与用法＝元数据~后面
5.2.3 clock/database 钟数服 10点故障，可恢复至9点50 数据回退10分钟~往前 10点半恢复，中断30分钟~十点半 分别对照RPO和RTO~实际结果 备份要做恢复演练~备份
5.2.4 store/bus 表度算 昨天卖了几张＝查询 比较两天客流＝分析~周一 历史数据建模，新数据验证~想预测 同时发生不等于存在因果~一起发生
5.2.5 security 机锁查 售票员能改票价吗 登录验证身份~登录 岗位与授权决定操作边界~有权 审计记录保留操作证据~出了问题
5.3.1 store/borrow 票链检 异厂商设备一起工作 接口约定票号与放行规则~票号 异常如何通知~出错 从买票到进站做端到端验证~一位旅客
5.3.2 network/bridge 网险检 两条线路，服务有保障吗 都穿过一根管子~同一根 管子一断，两条同时停~管子一断 核查独立性，实测切换~验收
5.3.3 database/data 站卡检 同名南站，新旧两处 编号对照，统一单位和日期~编号对照 合并后核总量，查未匹配项~合并 确认含义再关联~名字相同
5.3.4 print/clock 钟链算 上游按分钟传 下游按秒读~另一个 各自通过，合起来差60倍~各自
5.3.5 store/hub 票座钱 一个页面发起退票 撤销订单，释放座位~撤销 退款失败由谁接手~如果 业务编排也要处理异常~按业务
5.4.1 store/security 盾组查 上线前才补安全措施？ 设计时未区分岗位，返工昂贵~要是 需求提出，设计实施落实~需求 阶段延续到运行检查~运行
5.4.2 security 锁标工 确认身份＝安全服务 保护放在哪一层＝位置~哪一层 具体怎样实现＝机制~具体 分清目的、位置、手段~把目的
5.4.3 desk/security 人锁检 离职后账号仍有效 人事发出通知~人事负责 管理员收回权限~系统管理员 核实生效时间，留下记录~生效
5.4.4 audit 工度环 横向看有哪些过程 纵向看过程能力~再竖 能重复、能测量、能改进~稳定 临时完成与按规程完成有别~同样
6.1 library/agency 表组度 给读者办证 需求由谁收集，范围怎样确认~收集需求 办完后还有多少人在排队~办完 前看过程，后看结果~前一张
6.2.1 library/bridge 书历桥 3月改造，6月移交＝项目 每天借还图书＝运营~以后每天 临时性指项目有始有终~临时性 成果能在项目结束后留存~桥
6.2.2 clock/meeting 钟钱险 提前开馆，先看关键工作 增加人手会多花钱~多请人 并行施工有返工风险~并行 综合权衡，给出备选方案~一起比较
6.2.3 borrow/clock 机钟度 验收日看安装 三个月后测排队时间~三个月 标准与评价日期一起约定~成功标准 移交后由谁负责跟踪~移交
6.2.4 library/budget 书卡钱 改造一家分馆＝项目 多馆协同，一卡通借＝项目集~协调 图书馆还是体育馆~体育馆 按战略选投资＝项目组合~根据战略
6.2.5 desk/audit 档工组 预算表和历史教训 可复用＝组织过程资产~复用 人员可用性＝事业环境因素~调到 两者都可能来自组织内部~两样
6.2.6 team/debate 人组签 工程师该去哪儿？ 职能型，部门主管权力大~职能型 越接近项目型，项目经理权力越大~再向
6.2.7 borrow/desk 手工环 借书软件上线与升级 上线和升级可分别立项~第一次 长期看使用效果和下一版价值~产品经理 一件产品可经历多个项目~一件产品
6.3.1 meeting 人队旗 分馆缺人，谁负责？ 职能经理培养专业人员~职能 运营经理保证日常开门~运营 项目经理组织团队达成目标~项目经理
6.3.2 debate/team 人组店 组内争执，听清难处 跨部门协作，找到共同目标~其他部门 组织以外，理解客户和行业~公司 影响力不限于下属人数~影响力
6.3.3 meeting/plan 表旗钱 管理安排进度与轮班 领导激励团队克服困难~为什么 业务判断这件事值不值得做~值得 同一岗位需要多种能力~同一位
6.4.1 clock/inspect 钟检链 时间紧，能省略检查吗？ 价值关注读者体验~价值 系统思维关注下游影响~系统思维 用原则指导取舍~指导
6.4.2 desk/borrow 环拼组 同一页面改三遍＝迭代 借书后增加续借＝增量~先让 采购按计划，软件跟反馈~如果 组合使用＝混合方法~混合
6.4.3 plan 旗工检 启动、规划、执行、监控、收尾 分的是管理目的 监控与执行相互交叠~监控不会
6.4.4 plan/sign 表座签 横轴＝五个过程组 纵轴＝十大知识领域~竖着 接受成果属于范围管理~客户 正式验收落在监控过程组~按管理
6.4.5 borrow/team 票组度 交付的功能有价值吗？ 用户参与过讨论吗？~有没有参与 使用情况测量了吗？~使用情况 同一个问题关联多个绩效域~一个症状
6.4.6 borrow 机卡钟 一台借书机＝交付物 读者能自助借书＝成果~读者能 高峰少等10分钟＝收益~高峰 各方在意的好处体现价值~如果
6.5 parcel 货队环
7.1 plan/meeting 问钱旗 问题有多大，为什么值得解决 初步方案、投入、预期收益~初步方案 争取进一步论证~建议书 投资决策还要继续研究~能不能
7.2.1 plant/desk 工钱钟 技术能做，预算足够，时间来得及 别漏掉运行环境~还有 现场人员会不会用~人员 后续维护有没有条件~维护
7.2.2 choice/inspect 查工险 先筛掉走不通的方向 单独试验关键疑点~关键疑点 局部可行不代表整体可行~试验成功 还要做详细可行性研究~详细研究
7.2.3 budget/balance 钱度算 去年100万，今年预计增加30万 不改造也会自然增长10万~其中十万 同期比较有项目与无项目~同一年 项目增量＝30−10＝20万~二十万
7.3 meeting/audit 报查签 申报单位提出方案 独立评估，核对数据和假设~独立 销量少一成，回收期翻倍？~少一成 写清敏感条件，交授权方决策~依据
7.4 dispenser 机钱算
8.1.1 meeting/timetable 机期组 下周到货，明天安装？ 分计划各自成立，整体却会停~小组 合并排期，消除冲突~合起来 项目经理承担整合责任~责任
8.1.2 network/plant 工网险 一扇门换位置 网线、消防、供应商都受影响~消防 画出依赖关系~画出 逐条追问下游影响~沿着
8.1.3 plan/desk 表册度 看板显示任务状态 从卡片追溯解决办法~再点开 对比解决前后的等候时间~等候时间 可视化、知识复用、收益验证~工具
8.1.4 audit 险档查 风险来了，先问要查什么 怎样分析＝风险管理计划~怎么分析 风险有哪些＝风险登记册~哪些具体
8.2.1 meeting/plan 章工旗 章程授权，整合计划 推进工作，管理知识~执行 监控表现，控制变更~监控 正式结束项目或阶段~最后
8.2.2 audit/sign 表签档 两次评审能合并吗？ 先看目的和决策权~分别管 确认必要证据能保留~保留 做法可裁剪，义务仍要履行~方式
8.2.3 team/debate 工链组 团队自行安排任务 改动影响别人测试~另一个 团队之间协调依赖~约到一起 自主决策也要照看整体~自主
8.3.1 sign/audit 档签院 为什么值得做 已经承诺了什么~协议 现有条件和可复用模板~现有
8.3.2 debate/meeting 问光组 先分开访谈，了解顾虑 多想几个方案~方案 引导大家按共同标准比较~共同 帮助决策，发起人签字~主持
8.3.3 sign/plan 章表历 章程载明目标、标准与权限 假设日志还记录制约因素~假设日志 5月腾空＝待验证的假设~五月 暑假前开门＝制约因素~暑假
8.4.1 timetable 期链表 6月开门，7月才采购？ 把目标与分计划摊在一起~先把 对齐日期、人员和预算~日期 整合成能执行的安排~同一套
8.4.2 plant/meeting 工钟队 周五同一台设备被安排两次 商量轮流使用~轮流 重新确认交付日期~日期 检验冲突是否解决~会议
8.4.3 plan/budget 量历钱 计划里有规则，也有比较依据 怎样估算、怎样控制~估算 做什么、何时交、花多少~哪些工作 范围、进度和成本基准~三项
8.5.1 sign/audit 章检工 申请待批，不能开工 核对是否已批准~批准结果 计划、图纸、任务单要同版~同一版 按批准决定执行~获批
8.5.2 desk/meeting 人表钟 谁安排，哪一版，何时交 在系统里记录授权和版本~授权 开会只处理尚未解决的问题~协调 追踪责任人与完成时间~会后
8.5.3 desk 检数报 一个新界面＝可交付成果 测试80次，失败5次~测试 原始观察值＝工作绩效数据~失败
8.6.1 library/borrow 册查人 旧书总被分错类，光看手册够吗？ 查以前的处理记录~翻一翻 请经手的人现场演示~演示 人员、成果和经验都是线索~人员
8.6.2 library/borrow 册人检 能写进手册的知识 需要跟着师傅练的手艺~动作 观察、交流与实践~观察 换一本书验证是否学会~新人
8.6.3 desk/plan 钟笔组 今天发现的经验何时记录 等到收尾，可能错过复用时机~结束 问题、做法、适用条件~现在 交给下一组试用~下一组
8.7.1 budget/parcel 钱钟货 少付2万元，进度却晚3天 对齐财务和采购的截止日期~采购 设备未到，款项未付~原来 少花钱未必是节约~单看
8.7.2 audit/data 量度查 与目标差多少＝偏差 连续三个月增长＝趋势~连续 分版本、按模块追查原因~版本 差多少、往哪走、为什么~问题
8.7.3 meeting/audit 数报签 原始记录有80行 报告先说偏差和影响~报告 列备选办法、代价和决策事项~可选 数据→信息→报告~从数据
8.8.1 desk/meeting 改量签 一条提醒牵动多项工作 测试、培训和维护也要算~测试 评估影响后再决定~决定
8.8.2 meeting/sign 人组章 会上各方都点头 谁获授权作决定？~开工 意见一致仍须核对审批权~意见
8.8.3 sign/plan 表章检 批准1张，拒绝1张，暂缓1张 三张都要记录和通知~三张都 只有获批的进入实施~只有 更新、安排、核实~相关记录
8.9.1 inspect/sign 检签档 测试通过，客户正式接受了吗？ 核对义务、未决事项与移交清单~合同 提前终止也要收尾~提前 写明原因、已有工作、后续安排~原因
8.9.2 clock/balance 钟量查 第二期少用4天 先对齐工作量、人员和范围~工作量 判断方法贡献~新办法 区分条件变化带来的影响~条件
8.9.3 library/meeting 货报档 给运营团队移交成果和资料 给管理层提交最终报告~管理层 为后续项目保留经验和档案~下一个 约定谁在何时核实收益~最后
8.10 meeting 机险章
9.1.1 cake 糕表工 蛋糕几层、口味、题字 产品范围描述特征~产品 项目范围描述工作~买材料 圈功能，划动作~一道
9.1.2 campus/debate 手问钟 逾期就要多发短信吗？ 假期返乡，读者没法还~放假 分析问题，比较方案~业务分析 项目经理协调人手与时间~项目经理
9.2.1 shop/food 餐表签 定点菜规则，听顾客需要 选菜单，拆分备菜~菜单 上菜确认，加菜记账~上桌 规划、收集、定义、分解、确认、控制~六个
9.2.2 plant/desk 章笔钱 修古建筑与改图标 动一块砖可能要审批~动一块 图标可以多做几个版本~多试 需求稳定性与变更成本决定详略~稳定
9.2.3 plan/team 队标检 每轮选择一小块 按价值排序~价值 本轮先定通过条件~开始前 演示后重新排序~演示
9.3.1 food/sign 表旗档 还没定菜单，找谁签单？ 查目标与边界~章程 看推进方式和组织规则~怎么推进 据此选管理办法~这些线索
9.3.2 meeting 组量签
9.3.3 plan/audit 表档链 给两份计划贴标签 拆分、基准、验收＝范围管理~第一张 编号、排序、跟踪＝需求管理~第二张 一张管边界，一张管每条要求~记住
9.4.1 meeting/audit 人签问 前台、后台、签约人都要听 查干系人登记册~登记册 从协议找承诺~协议 翻假设日志，核实猜想~日志
9.4.2 campus/desk 问手查 选课网页难用在哪？ 让同学现场试用草图~草图 找不到退课按钮~按钮 观察行为，用原型澄清需求~观察
9.4.3 desk/parcel 包档链 想象需求是一件快递 文件记录包裹内装了什么~需求文件 追踪关系记录它从哪来到哪去
9.5.1 choice/budget 表钱检 20个愿望，预算只够实现5个 需求文件列明期望~需求文件 对照章程和风险记录~章程 选定本次承诺的内容~定义范围
9.5.2 campus/dispenser 扫量钱 刷卡慢，要换整扇门吗？ 先问必须实现什么功能~先分析 比较局部更换和全面改造~读卡器 兼容、停机、维护成本~兼容
9.5.3 plan/sign 档货检 装修只写全包够吗？ 谁买材料，哪些不做~瓷砖 怎样才算合格~铺平 特征、成果、验收标准、除外责任~说明书
9.6.1 shop/desk 表档链 三家分店共享会员 先找分解规则~管理计划 范围定边界，需求补细节~说明书 老清单可能漏掉跨店同步~老店
9.6.2 cake 糕拼组 披萨分成8块 加起来刚好覆盖整体~拼回来 项目管理也要分解进去~项目管理
9.6.3 town/plan 地档人 地图告诉你每户在哪 详细名册写明责任人~名册 工作分解结构要配词典
9.7.1 inspect/sign 检票章 电梯试运行正常 物业已正式签收了吗？~物业 带齐核实成果、标准、需求和证据~先带上 请有权的人正式确认~有权
9.7.2 meeting/clock 钟组签 约定2秒内开门，实测3秒 10人中9人说没关系~十个人 检查依据约定条件~检查 表决不能越权更改标准~决策
9.7.3 campus/inspect 检章改 四间教室，三间验收通过 通过的正式签认~签认 未通过的记录原因~原因 需要返修，按程序申请变更~返修
9.8.1 food/choice 餐险检 擅自送菜导致过敏 原来批准的边界是什么~检查 对照实际成果与需求~实际 有余量也要遵守授权~有时间
9.8.2 data/balance 算度查 4项偏差说明了什么？ 偏差分析看差多少~偏差分析 趋势分析看连续几期~趋势分析 总量不同，先换算成比例~总量
9.8.3 dispenser/plan 机改链 多加一台自助机 说明差异和影响后再申请~影响 获批，同步更新基准和需求~获批 采购和测试要用同一版本~采购
9.9 campus 表检工
10.1.1 timetable/bus 路标历 导航先选方法 填入条件，建立模型~再填 从模型得到具体安排~再从模型
10.1.2 timetable/food 餐钟历 食堂窗口空出，下一位上前 按需拉动看容量~按需拉动 烘焙课每周交一次作品~每周 固定迭代看时间~固定
10.2.1 timetable/campus 历链查 安排一场校园演出 定规则，列活动，排顺序~先定 估时间，排成表~知道每项 跟踪偏差，控制进度~场地
10.2.2 clock/timetable 历站表 两个人做海报 20支队伍改造同一车站~二十 共用设备、接口和更新频率~共用 选择工具与详细程度~排程
10.2.3 town/choice 地旗路 一年走多远？这周走哪段？ 路线图看方向和里程碑~路线图 短周期计划看眼前~短周期 用反馈调整方向~每到
10.3.1 timetable/plan 历旗书 暑假交付，开学进场？ 查章程里的里程碑~章程 看阶段、日历和规则~再看 选合适的时间尺度~几份
10.3.2 clock/meeting 钟量组 车站按小时排班 读书会也要这样吗？~读书会 专家判断，比较更新成本~请有经验 开会定下合适的粒度~再开会
10.3.3 plan/desk 表历钟 每周更新，延误超两天上报 5月8日安装设备~五月 第一份管规则，第二份排时间~第一份
10.4.1 campus/plan 书标历 培训新生如何使用图书馆 范围基准看交付承诺~先看 进度管理计划看分解粒度~再读 转成能排进日历的动作~接下来
10.4.2 timetable/bus 票路历 明天出差，先买车票 半年后的行程还没定~半年 滚动式规划，近期具体~滚动 远期先保留概要~远期
10.4.3 timetable/parcel 档链旗 活动清单里写安装闸机 地点和前置条件看活动属性~在哪儿 到货时点是里程碑~再看 运输耗时，里程碑历时为零~本身
10.5.1 store/inspect 货链检 铺地板和装书架 能同时开始吗？~同时 查活动属性，找限制~要读 核对里程碑和假设~再核对
10.5.2 timetable/choice 链路人 前后两件事，各看哪个动作？ 铺好地板再摆书架~地面 FS先完成，后开始~完成到开始 SF新保安开始，老保安结束~新保安
10.5.3 network/hub 链向旗 沿箭线能走到终点吗？ 箭线表示逻辑关系~网络图 检查中间是否断开~除了 还要讲清连接的理由~一张好图
10.6.1 clock/timetable 钟人历 校对需要8个工时 每天只能投入2小时~小林 8÷2＝4个工作日~四天 工作量与持续时间要分清~估算
10.6.2 budget/parcel 历箱算 去年搬库房用了3天 相似项目参考历史，用类比~今年 每小时50箱，400箱用8小时~每小时 单位效率乘除，用参数估算~参数估算
10.6.3 clock/plan 期雨档 施工要5天 下雨怎么办？~雨天 数字是持续时间估算~数字 人手、效率和风险写入依据~每天
10.7.1 timetable/car 链车历 两项工作没有先后约束 却得用同一辆车~同一辆 查网络图、历时和资源日历~排计划 再核对协议要求的交付日~再加
10.7.2 timetable/choice 路钟钱 压缩支线，工期还要9天 优先处理关键路径~想省 赶工加成本，快速跟进有返工风险~赶工 改完重算最长路径~每改
10.7.3 plan/timetable 历旗表 预测比上月晚7天 留下获批基准作比较~获批 当前进度计划反映最新安排~当前
10.8.1 timetable/clock 历度检 上周实绩能比本周计划吗？ 像拿今天的身高比明年的目标~身高 先对齐状态日期~先把 再比较实际与基准~再用
10.8.2 clock/warning 度险路 进度绩效指数小于1 一定会晚交吗？~断定 查路径，算浮动时间~先看 指标报警，网络图判断天数~指标
10.8.3 timetable/plan 历报改 下周可能交不了货 先报告进度预测~先报告 分析影响，提出纠偏办法~分析
10.9 timetable 路钱旗
11.1.1 budget/balance 钱历量 买甲少花2万元 买乙5年省5万元电费~每年 乙总支出少3万元~乙能省 比全生命周期成本~做决策
11.1.2 bank/choice 钱路标 已投入3万元做样机 新方案更好，要不要换？~换个方案 沉没成本不可收回~无法 比未来增量成本与收益~选择下一步
11.1.3 clock/timetable 历度量 实际用时6周 完成量对应计划第4周末~第四周 SV(t)＝4−6＝−2周~落后 找EV对应的计划时间~挣得进度
11.2.1 budget/plan 表算钱 制定报销办法 估每段行程花费~再估 汇总后报批预算~汇总 对照账单和实际行程~出发
11.2.2 bank/bridge 档签查 小活动和大工程能套一张表吗？ 历史数据可靠吗？~先看 谁批准，谁审计？~谁负责 确定估算精度和核对频率~成本估
11.2.3 team/budget 环钱标 两周一轮，每轮10万元 四轮粗估40万元~四十万 近处逐项估，远处再细化~近期 每轮查成本、价值和资金上限~每轮
11.3.1 timetable/bank 章险钱 只有总投资够吗？ 章程写明预先批准的资金~章程 查进度与风险安排~再看 资金何时到，风险有多大？~什么时候
11.3.2 balance/bank 钱量组 自有资金或银行借款 利息之外，还要比较什么？~除了 占用多少，偿还压力多大~占用 专家和团队协商计量办法~专家
11.3.3 budget/data 算度钱 单价估到小数点后两位 精确度关注保留的位数~精确度 准确度关注可接受区间~准确度 写得细也会有偏差~一笔费用
11.4.1 store/inspect 工人历 10台设备，只算采购价吗？ 对范围基准，补上布线和调试~范围基准 按人员与工时查价格~人员 夜间进场可能增加费用~夜里
11.4.2 budget/balance 盾钱算 预防检查5000元 返工预期损失降到2000元~返工 合计7000元~合起来 比原来预期少3000元~少花
11.4.3 budget/debate 量货历 报价8万和9万，选哪个？ 核对含税口径~含不含 运输、安装有没有算？~包含 报价有效期到哪一天？~保留
11.5.1 timetable/parcel 货签钱 下月交货，今天付一半 现金要提前备好~现金 核对估算、进度和协议~估价表 预算还要看时间分布~总价
11.5.2 budget/campus 钱历旗 本月限额20万，原需30万 当期缺口10万元~总预算 协调资金限制，重排日期~核对 检查里程碑能否保持~一旦
11.5.3 data/budget 算钱险 估算90万＋应急储备10万 成本基准100万~成本基准 基准外加管理储备5万~再加 项目预算105万~项目预算
11.6.1 bank/inspect 货度检 设备已全款购入 安装只完成5台~安装 按既定规则计量~事先 对齐实际成本与完成量~实际成本
11.6.2 budget/data 算钱历 计划PV＝10万 实际完成EV＝8万，花费AC＝9万~实际 CV＝EV−AC＝−1万~成本偏差 SV＝EV−PV＝−2万~再用
11.6.3 warning/budget 度报改 BAC＝100万，EAC＝120万 VAC＝100−120＝−20万~一百减 预测超支20万元~超支 报告要有依据和对策~报告
11.7 budget 算钱度
12.1.1 desk/shop 笔度检 普通笔流畅，智能笔断墨 功能少，质量也可以很好~前者 等级看功能与特征~等级 质量看满足要求的程度~质量看
12.1.2 choice/bread 坏检温 顾客退货后才处理 出炉即检查~出炉 把温度和时间写进规程~烘烤 人人主动改进，提前预防~学徒
12.1.3 desk/inspect 书检环 GB/T19000　基础和术语 19001　质量管理体系要求~变成一 19002　应用指南~变成二 19004　组织持续成功~末尾是四
12.1.4 hospital/bus 票人检 每一笔钱都算得准 屏幕太高，看不见~屏幕 符合要求，也要适合使用~质量既 站在使用者的角度验证~从使用者
12.2.1 plan/coffee 度工检 规划质量，定下七分满 管理质量，给杯子印刻度~店长 控制质量，实际再测一遍~出杯 标准、过程、结果~三件事
12.2.2 warning/choice 法险组 航班调度和报名表怎样测？ 查强制要求~法规 评估后果和参与者~出错 保留强制项，安排改进~裁剪
12.2.3 team/coffee 茶量环 杯盖扣不紧，先换10杯 到晚上可能要换1000杯~晚上 小批量交付，频繁测试~小批量 尽早处理，减少浪费~早点
12.3.1 hospital/desk 表人钟 怎样才算快？ 查需求文件与验收条件~需求文件 约定并发人数、场景、响应时间~同时在线 再对照适用标准~相关标准
12.3.2 balance/print 书查钱 培训师傅，预防成本 抽检印刷，评估成本~抽几本 出厂前重印，内部失败~出厂前 交付后退换，外部失败~到了读者
12.3.3 budget/plan 历度票 管理计划写明谁来做 时间、责任和改进方法~怎样改进 测量指标规定允许的差错数~质量测量 比赛规则与计分方法~前者
12.4.1 clock/audit 票表查 连续3次错误都在小数点 复查质量控制测量结果~质量控制 对照标准和流程~原来的 找出反复出错的原因~接下来
12.4.2 inspect/choice 图组查 鱼头写问题，鱼骨列原因 人员、方法、设备~人员 分支是待验证的假设~整理 回到现场核实原因~真正
12.4.3 audit/desk 报改检 旧模板漏了一步复核 质量报告写原因和建议~质量报告 更新检查表供测试使用~检查表 一份供决策，一份供操作~前一份
12.5.1 parcel/inspect 箱表度 验货先拆箱吗？ 备齐测量指标、测试文件和数据~测量 核对适用的版本~旧尺子
12.5.2 data/bus 车钟度 每天固定晚到5分钟 控制界限，过程稳定吗？~控制界限 规格界限，结果合格吗？~规格界限 稳定也可能不达标~过程稳定
12.5.3 data/sign 度检签 测量结果1.8秒 符合2秒以内的要求~两秒 先核实，后请客户验收~核实 测试通过与正式接受要分清~考试
12.6 print 量度检
13.1.1 meeting/speaker 章工人 同样一句话，为什么愿意听？ 来自职务，职位权力~负责人 来自知识，专家权力~只有你 来自认同，参照权力~如果
13.1.2 team/plant 工钟量 找一次工具耗10分钟 20个人合计200分钟~二十个人 固定位置，用后归位~画好 精益关注消除浪费~精益
13.2.1 clock/team 组工历 先规划并估算需求 获取人员和实物~再把 建设团队，处理分歧~队员 实物看数量、使用与归还~至于
13.2.2 delivery/plan 地人机 标出人和设备在哪里 设备自己保管，还是外租？~租用 位置、来源决定管理办法~位置
13.2.3 timetable/team 钟队组 设计等两天，开发等三天 测试还在后面~最后 组成稳定的跨职能小组~不同技能 相互补位，缩短等待~遇到
13.3.1 clock/plan 旗工组 周末要开三个自助窗口 调试人手和设备数量~几个人 谁负责供电？~现场 核对范围、时间与职责~范围基准
13.3.2 meeting/desk 组表人 组织图看汇报关系 责任分配矩阵看分工~另一张 R执行、A负责、C咨询、I知情~谁执行 每项工作有唯一的A~记住
13.3.3 parcel/meeting 机书组 设备领用与归还 查资源管理计划~资源管理计划 开会和解决争议看团队章程~开会 资源规则与协作约定分开~一份
13.4.1 clock/inspect 工表人 设备上线包含哪些动作？ 配置、调试、培训要核实~配置 查活动清单、属性和范围基准~先看 决定人员数量与技能~技术人员
13.4.2 budget/team 人站度 一处两人 三处同时开工，要六人~六个 依次安装，两人可轮换~依次 核对最高同时需求量~最高
13.4.3 data/plan 人量档 需要3名工程师 数量写入资源需求~三名
13.5.1 meeting/timetable 组历钱 名册上有十位工程师 下周谁能来？~下周 对照资源日历、需求与进度~先查 外部资源还要核预算与手续~外部
13.5.2 team/balance 章量历 报价最低，却缺必备资格证 先筛硬条件~先筛 可行方案再权衡经验、费用和时间~经验
13.5.3 desk/plant 机人历 设备分给甲组 小周负责安装，周四到场~小周 分配单写设备，派工单写人~物质 资源日历标可用时间~资源日历
13.6.1 timetable/team 组书查 交付有误，都靠团建吗？ 查团队章程与协作约定~翻开 从表现找能力差距~再查 操作不熟就安排带教~不会
13.6.2 debate/team 组问环 形成期，互相认识 震荡期，争论做法~争论 规范期到成熟期~规矩 解散期，各自离开~最后
13.6.3 audit/team 章链度 都拿证书，就算进步了吗？ 查交接漏项与补位情况~交接 观察合作表现~遇到 团队绩效评价看实际效果~团队绩效
13.7.1 timetable/inspect 人档报 交付延迟，先查责任分配 查问题日志与工作绩效报告~再查 测试环境准备好了吗？~测试环境 用事实支持反馈~事实
13.7.2 debate/warning 险组历 设备冒烟，行动必须果断 紧急情况可直接指挥~紧急 日常争用，共同协商排期~平时 按紧迫性和影响选办法~冲突
13.7.3 team/security 人档改 临时换班，门禁失效 人员安排与记录没同步~安排 及时更新责任分工~及时 影响获批内容要按程序处理~如果
13.8.1 parcel/inspect 机表历 投影仪领走却没到现场 分配、使用、状态逐一核对~分配单 跟踪实物位置、可用时间与归还~实物
13.8.2 choice/parcel 问工钱 少了两套设备 先查晚到、损坏或逾期未还~晚到 比较调拨、维修或租赁~再比较 复查效果~复查
13.8.3 budget/audit 报度改 调来两台备用机 说明缺口和受影响的工作~写明 写出措施与恢复效果~怎样 修改安排后同步计划与记录~计划
13.9 timetable 机组历
14.1.1 meeting/campus 校机人 明晚机房停电 学生关心何时不能选课~学生 值班员关心关机顺序~值班员 发起人关心影响和应对~发起人
14.1.2 desk/campus 信问检 收到“明天照常” 为什么还跑错了教室？~教室 送达、理解、认同、行动~发出去 复述时间与地点~复述
14.1.3 meeting/speaker 校组签 校长在正式会议上宣布安排 组织边界，内部沟通~边界 信息流向，向下沟通~方向 形式，正式的口头沟通~形式
14.1.4 desk/debate 问人笔 同事说“上线有点悬” 复述担心，确认含义~试着 区分工期和回退风险~时间 简洁记下结论，允许纠正~再用
14.1.5 team/meeting 人机队 程序员关心接口 窗口人员关心排队~窗口 现场演示，用户试一试~现场 方式要与对象匹配~评审
14.2.1 speaker/desk 历报检 约定每周五发简报，规划 整理并交付信息，管理~整理 有没有帮助决策？~帮助 验证沟通效果，监督~检查
14.2.2 agency/town 地钟档 同一栋楼，方便见面 跨时区，工作时间错开~跨过 统一术语，保存可查记录~书面 还要考虑语言与工具~语言
14.2.3 clock/meeting 表人问 任务卡3天没动 找出阻塞原因~说明 短会暴露障碍~短会 演示获取用户反馈~演示
14.3.1 timetable/desk 人签锁 先查干系人登记册 谁决定、谁受影响、谁知情？~谁能 再查参与需求与保密要求~参与
14.3.2 network/hub 人链算 五个人两两沟通 5×4÷2＝10条~五乘 同一对只算一次~同一对 再增一人，多5条，共15条~再来
14.3.3 desk/speaker 人历路 谁对谁讲什么？ 时间、方式与反馈~什么时候 无回应怎样升级？~没人 事先约定责任人和时限~反馈
14.4.1 desk/security 档数锁 昨天的数字改过了 附件里还有个人电话~电话 发出前核对版本、来源和权限~发出
14.4.2 meeting/desk 组邮信 通话讨论，互动沟通 发邮件，推式沟通~邮箱 查知识库，拉式沟通~知识库 谁主动取得信息？~怎么
14.4.3 timetable/meeting 历组档 下午两点的日历提醒 只能证明预先安排~安排 纪要记参与者、事项和承诺~谁参加 已发出的报告是沟通记录~报告
14.5.1 clock/audit 表邮工 计划是交班前送达 发件箱证明发过~发件箱 现场操作仍然没变~照旧 对照三份证据定位断点~三份
14.5.2 meeting/inspect 邮问检 送到、复述、行动 只有一半的人做对~一半 再发一遍有效吗？~再发 找出误解或执行条件不足~弄清楚
14.5.3 plan/data 人度历 交班时当面确认 漏办从10人降到2人~十位 用前后数据判断效果~数据 写入报告，约定复查~报告
14.6 meeting 人链量
15.1.1 warning/campus 票险度 闸机可能晚到 单个风险指向具体事件~具体 多项工作争抢时间~硬件 整体风险看项目目标的把握~整体
15.1.2 clock/food 雨票餐 雨天，露天售票更难 室内餐厅可能增收~室内 主体不同，影响不同~站在 搭雨棚后损失改变~雨棚
15.1.3 store/warning 水险钱 闸机进水，只有损失或无损失 纯粹风险~纯粹 提前买断设备可能赚也可能亏~提前 投机风险~投机
15.1.4 budget/bus 机票钱 设备直接损失2000元 少卖500元门票~暂停 预防投入300元~另外 直接损失、连带损失、预防投入~设备损失
15.1.5 clock/choice 队度检 等待5到30分钟，变异性 首次使用新技术，缺乏信息~首次 模糊性风险可用试验澄清~小范围
15.2.1 desk/power 盾工检 有预案以后呢？ 安装备电，实施应对~装好 定期试验，监督是否有效~定期
15.2.2 plant/bank 机链险 换屏幕和改支付系统 出错会波及多大范围？~支付一旦 复杂性和后果决定分析深度~接口
15.2.3 shop/network 票网检 动画效果和断网验票 先处理最担心的事~最让 尽早试验，保留调整空间~第一轮
15.3.1 timetable/meeting 历钱章 开园日期不允许推迟 成本有一定弹性~财务 查章程与干系人要求~章程 识别优先保护的目标~目标
15.3.2 clock/debate 队组度 三分钟和五分钟，谁说了算？ 请专家拿出历史投诉~专家 约定影响等级的标准~商定
15.3.3 choice/desk 人钱历 风险管理计划 问谁负责、经费哪来~谁来 问复查频率和分级方法~多长 问怎样报告~向谁
15.4.1 delivery/parcel 货历工 合同写周五发货 计划却是周五安装~进度表 发货日和到货日要分清~到货
15.4.2 bus/plant 雨钟险 “天气”两个字，够吗？ 原因，露天安装~露天 事件，连下三天大雨~三天 影响，联调可能推迟两天~联调
15.4.3 store/desk 报档人 哪些因素可能拖慢开园？ 整体情况看风险报告~风险报告 具体责任人看风险登记册~工程师
15.5.1 clock/data 量度表 两组都打了4分 4/5和4/10能直接比吗？~五分制 先查管理计划，统一口径~查一查 再给风险评分~评分
15.5.2 timetable/choice 钱历钟 概率相同，损失都是1万 采购窗口明天截止~明天 加班决策可再等两周~两周 还要看应对的紧迫性~最晚
15.5.3 warning/desk 度档雨 登记等级与依据 低优先级纳入观察清单~低优先级 雨季开始再复查~雨季
15.6.1 delivery/network 链钟度 只给风险名单够吗？ 找活动关系与持续时间~先后 哪些延误可能同时发生？~一起 数据支持建模~进度模型
15.6.2 budget/bus 巴钱算 晚到概率20％ 每次赔付5000元~赔五千 预期损失＝20％×5000＝1000元~两成乘 发生时仍赔5000元~真晚
15.6.3 timetable/data 历算度 模拟结果按日期排序 千次中800次如期开园~一千次 模型估计按期概率约80％~按这个模型 仍有约20％会晚~两成
15.7.1 plant/inspect 机人钱 建议把设备增加一倍 真正限制工期的是什么？~风险报告 查人手与资金~再查 缺人时，多租设备也无用~只缺
15.7.2 warning/plant 雨盾量 担心大雨淋坏设备 室内安装消除威胁~室内 搭雨棚降低损失~室外 规避和减轻，看风险还在不在~规避
15.7.3 store/plant 工险档 备用闸机能顶上 新增存放与保养问题~保养 记录次生风险~次生 落实任务、费用和责任人~负责人
15.8.1 timetable/delivery 历档人 预计晚两天就启用备用机 最新预报晚三天~最新 核查触发条件和责任人~触发 调用本地备用机~调过来
15.8.2 meeting/delivery 人货检 备用机在另一园区 说明影响，争取支持~说明 分配任务，跟踪到签收~调拨
15.8.3 timetable/inspect 工档人 插头已经不匹配 风险已成为现实问题~发生 记入问题日志，立即处理~日志
15.9.1 delivery/clock 队度量 目标是等待时间减半 原来10分钟，目标5分钟~缩短 实测9分钟，措施仍需复查~九分钟
15.9.2 budget/audit 钱查表 剩余储备是否足够？ 储备分析查余量~储备分析 是否按约定程序做？~流程 风险审计查过程~审计
15.9.3 parcel/warning 机险档 核实到货，关闭旧风险 屏幕反光带来新风险~阳光 评估拥堵影响~拥堵 指定跟进人，更新报告~专人
15.10 data/inspect 表改度 从设备晚到，到中午拥堵 论文里先写风险如何变化~变化 再写行动与验证数据~做了什么
15.11 choice 机钱险
16.1.1 sign/agency 组签照 博物馆、企业与摄影师 照片有瑕疵，谁负责？~照片模糊 按合同查交付承诺~先看
16.1.2 delivery/parcel 货工盾 展品搬运和设备故障 博物馆管理搬运风险~最懂展品 摄影公司准备备用机~摄影公司
16.2.1 budget/choice 量签检 选择采购策略，规划 选择卖方并签约，实施~接着 跟踪履约、验收结算、关闭~签完
16.2.2 budget/delivery 工地法 本地相机和跨国采购 复杂程度与地点~考虑 法规、治理和采购部门~法规
16.2.3 plan/sign 书环检 本月检索，下月语音导览 主协议写保密与付款规则~主协议 每轮交付与验收写在附件~每轮
16.3.1 inspect/print 表扫度 10万张照片数字化 已扫1万张，需要再做吗？~一万 对照需求和范围基准~范围基准 明确分工、精度与验收~精度
16.3.2 balance/budget 钱算锁 自制固定1万，每张另1元 外包每张3元~外包 10000÷(3−1)＝5000张~五千 还要评估能力和保密要求~保密
16.3.3 speaker/desk 问信钱 问市场，信息邀请书RFI 问价格，报价邀请书RFQ~规格 问方案，建议邀请书RFP~怎么做
16.4.1 sign/audit 度表报 事先公布画质、工期与价格标准 看到报价后临时加条件？~临时 对照原标准核查建议书~事先
16.4.2 meeting/print 问组邮 底片划痕是否需要修复？ 答案会影响报价~影响报价 投标人会议统一答疑~召开 所有潜在卖方获得相同信息~所有
16.4.3 choice/sign 奖章工 评审第一，能直接开工吗？ 选定卖方与签署协议分开~选定 谈妥条款，授权人签字~合同条款 按约定进场~开工
16.5.1 parcel/print 表检改 多交2000张，能多算钱吗？ 核对合同数量~先看 确认合格并查增量审批~合格 按合同与获批变更结算~结算
16.5.2 timetable/inspect 照查检 抽取100张照片 放大看污点，检查成果~放大
16.5.3 plant/sign 签钱档 入库以后还要看什么？ 验收、款项与未决事项~验收 正式书面通知关闭~有权 整理履约档案~档案
16.6.1 desk/balance 钱量险 范围明确，总价锁定 卖方通常承担成本上涨~卖方 成本补偿，买方关注超支~报销 先看费用如何结算~怎么结
16.6.2 sign/print 照度钱 高清、尽快，到底是多少？ 格式、分辨率、抽检办法~文件 明确验收与付款时限~几天
16.6.3 clock/agency 历签邮 库房晚开放，产生等待 拟索赔先按合同及时通知~提出
16.7 budget 签算钱
17.1.1 campus/town 卡人查 电梯加装刷卡 业主和物业都支持~赞成 急救人员能否进入？~急救 关注施加或受到影响的人~凡是
17.1.2 shop/team 组人检 只看图纸争论 请实际使用者亲自尝试~轮椅 共同设计，及早发现障碍~一起设计
17.2.1 meeting/team 人表检 识别受影响的人 规划期望的参与程度~希望 邀请试用，管理参与~居民 回访检查，监督效果~回访
17.2.2 meeting/campus 组手问 2000住户拉一个群？ 手机投票或当面沟通~年轻人 人数、关系和工具影响安排~人数
17.2.3 timetable/desk 历机改 每两周演示一次 首轮反映字号太小~第一轮 次轮验证字体改进~第二轮 用反馈校准交付预期~反馈
17.3.1 sign/town 章签人 业主名单之外 章程看发起人~章程 合同看服务商~维保 访谈查漏掉的使用者~门卫
17.3.2 data/team 量人标 有权调资源，也关注进展 权力与利益都高~双高 重点管理~重点 权力高、利益低，令其满意~细节
17.3.3 desk/plan 人问表 身份信息，姓名和部门 评估信息，关注点和影响力~最担心 分类信息，所属群体~分类
17.4.1 team/choice 机组签
17.4.2 debate/data 度人旗 当前不支持也不反对，属中立 希望主动带人参加试用~希望 期望水平，领导型~领导 标明当前C和期望D，找差距~当前
17.4.3 desk/meeting 历人报 “加强参与”怎样执行？ 周三物业邀请代表试用~周三 记录问题，周五反馈~周五 责任、时间、行动与验证~检查
17.5.1 meeting/audit 问档查 上次是否承诺绿色通道？ 先查问题日志和历史沟通~调出 核实承诺、责任人与处理进度~核对
17.5.2 speaker/debate 问人开 反对刷卡的原因是什么？ 担心照护人员进不了楼~担心 复述并核实顾虑~复述 一起协商临时授权~商量
17.5.3 debate/plan 档度改 记下诉求 评估影响~评估
17.6.1 meeting/data 手组度 表态有100人 实际到场只有3人~试用
17.6.2 desk/debate 表查改 从支持变成抵制 先调查原因~先找 时间冲突还是未兑现承诺？~施工 据此决定怎么调~找准
17.6.3 meeting/data 历度表 试用调整到周末 代表从3人增到20人~增加 记录变化并更新参与计划~记录 经验用于后续试点~试点
17.7 agency 货组人
18.1.1 library/bus 人问检 校园公交为谁开 学生准时、家长安心~学生 司机需要掉头空间~司机 共同试乘，继续收集意见~试乘
18.1.2 plan/bus 历机险 放学还有社团活动 规划，调整车次~安排 交付，修改预约界面~修改 不确定性，评估夜间风险~考虑
18.1.3 sign/meeting 查旗组 群里回复多，证据够吗 目标是否一致~是否同意 阻碍有多大，支持有多强~反对 合作能否持续~双方
18.2.1 team/bus 问组人 坐标录错了 鼓励主动说出问题~鼓励 协作核对，有人带头纠正~大家
18.2.2 meeting/bridge 路人钟 公交能否穿过老街 查路宽、问居民、算时间~路宽 多种专业共同决策~团队 执行结果带回讨论~执行结果
18.2.3 team/bus 路组查 负责人请假，路口却封闭了 谁能召集讨论、核查路线~召集 团队共同为结果负责~负责 观察行为胜过看头衔~实际行为
18.3.1 cloud/bus 车机拼 购车，按规定验收 预约软件，分批试用~预约 组合方法匹配不同交付物~组合
18.3.2 timetable/campus 期机环 半年后才试，反馈太晚 改为每两周交一项功能~两周 及早收反馈，滚动改规划~反馈
18.3.3 data/bus 问历旗 每周发布有用吗 检查学生是否用得上~学生 联合试车，节奏能否衔接~迭代 价值与衔接一起检查~价值
18.4.1 plan/timetable 旗期工 离开学还有半年 先定站点、车辆和日期~站点 近期试车安排到人~近期 远期工作逐步细化~越远
18.4.2 parcel/bus 量算表 试车时发现坐不下 对比实际与估计人数~实际人数 重算运力~运力 采购、预算、排班、通知联动~采购
18.4.3 clock/plan 问组改 200页计划找不到出车时间 能协调行动吗~协调 规划投入值得吗~投入 变化时调得动吗~情况
18.5.1 store/bus 路货人 谁把改道消息通知司机 谁跟供应商要零件~零件 理顺流程和责任~流程 聚焦关键任务~精力
18.5.2 plan/bus 站信标 新站牌迟迟没到 现场报告，协调供应商~报告 通知司机和学生临时位置~临时 连接规划与现场交付~规划
18.5.3 clock/inspect 表钟查 同一车牌原来抄三遍 一次录入，时间减半~一次 漏报减少~漏报 用前后记录验证改进~前后
18.6.1 cloud/bus 机度钟 公交位置软件，可交付物 位置准确、更新及时，质量~位置准 学生少等十分钟，价值~学生
18.6.2 data/campus 度表检 定位误差多大才算准 规划时与校方约定~规划 开发测试，试运行收反馈~开发 验收才有共同依据~交付成果
18.6.3 timetable/bus 签钟问 验收后还等了半小时 原定目标实现了吗~目标 收益出现了吗~收益 理解是否一致，用户是否愿用~理解
18.7.1 data/bus 量站车 2万次打开能决定加车吗 换成每站滞留人数~站点 约定阈值和调车动作~约定
18.7.2 data/clock 标表历 目标，九成学生等车≤10分钟 比较各站等车记录~记录 找出没达标的站点~达标 调整发车间隔~排班
18.7.3 timetable/bus 期险检 连续三天出现长队 及时告警，调度员看懂~告警 增派车辆，再看队伍长度~增派 及时、可用、行动有效~检验
18.8.1 choice/bus 雨问链 下雨可估概率，风险 方便指什么，模糊性~方便 改一站动多处，复杂性~站点
18.8.2 library/bus 图人钟 一张图澄清站点需求 试运行测出行车时间~试运行 参与和方法降低不确定性~干系人
18.8.3 inspect/campus 钱雨量 共享停车场可以省租金 防范暴雨，主动利用机会~防范 核查时间和资金储备~预留
18.9 timetable/bus 人钟度
19.1.1 store/parcel 脑书箱 程序、说明书和测试脚本 六月交付版本组合~六月 后续修改须保留原组合~保留
19.1.2 inspect/store 档人章 谁管库、谁管货 配置管理员维护配置库~配置管理员 负责人维护配置项~负责人 基线变动要授权审批~基线
19.1.3 inspect/desk 机查表 报告和库里都是第二版 截图却像第一版~客服 反查现场安装文件~现场 对照配置库与状态报告~库里
19.1.4 cloud/inspect 笔改查 识别受控项，分配编号 审批修改，记录状态~审批 清单和实际成果是否一致~清单 用审计来核实~审计
19.2.1 debate/plan 链问钱 查清连带影响 算清变更代价~代价
19.2.2 clock/sign 票旗改 加一行字还是补一行字 查双方批准的票样~票样 基准是判断差异的依据~基准 提出变更要遵循流程~约定
19.2.3 debate/meeting 票组章 售票员建议，技术组估算 项目经理组织影响分析~项目经理 查授权范围~授权 超出权限交有权者决定~超出
19.2.4 desk/audit 查度档 评估实施效果 对照计划确认~计划 完成变更收尾~最后
19.2.5 timetable/parcel 历签改 申请牵动工期、费用与合同 遗漏采购会买错规格~采购 统一登记，共同分析~登记 批准后更新并通知~批准
19.2.6 mirror/desk 票险检 十笔交易失败三笔 预定触发条件和决定人~触发 版本与新增数据一并考虑~退回 恢复后有人验证~验证
19.3.1 desk/plan 手脑表 怎样操作，产品文档 怎样设计，开发文档~工程师 进度偏差，管理文档~经理 再判断文档级别~多详细
19.3.2 print/audit 笔期档 两份最终版，信哪份 看编号和版本~编号 查审批与生效时间~审批 纸件和电子件对应~纸上
19.4 mirror 档改查
20.1.1 library/bus 票链旗 公交和地铁各装一套 协同交付实现换乘优惠~协调 项目集追求额外共同效益~共同
20.1.2 timetable/meeting 工组章 项目经理负责单个系统 项目集经理协调接口和进度~项目集经理 发起人与治理机构支持决策~重大资源
20.1.3 library/bus 旗人签 升级公交卡符合战略吗 能兑现效益吗~效益 谁参与，谁有权决定~各方 生命周期怎样管理~整个过程
20.2.1 library/budget 票货钱 票务、仓库、人才培养 目标可以互不依赖~依赖 竞争有限的资金~资金
20.2.2 balance/choice 钱表章 仓库和票务谁先拿钱 组合经理分析取舍~项目组合 权衡价值、风险和资源~风险 治理机构决策~治理机构
20.2.3 team/plan 组改旗 动态分配资源 检验是否支持战略~组织目标
20.3.1 library/clock 旗组度 目标，等待时间减半 按战略选项目~战略 协同共享数据~团队 用业务结果回查战略~业务结果
20.3.2 budget/clock 钟算钱 每单节省2分钟，每天300单 600分钟等于10个工时~六百 排班和需求决定能否利用~真正 区别工时和现金收益~现金收益
20.3.3 sign/team 表档人 复盘只发空表格够吗 规则和方法配套~规则 经验库与人才培养同步~保存 组织能力共同发挥作用~能力
20.3.4 team/data 表量环 各部门按自己的办法估算 统一流程，积累数据~统一 统计过程表现，持续改进~统计 查稳定实践和证据~证据
20.4.1 clock/data 度钟量 两窗口均值都是5分钟 乙用时1到9分钟~乙 8分钟内办完有把握吗~八分钟 均值与波动都要看~平均值的
20.4.2 data/plan 表度算 百个同类项目的历史记录 典型水平与波动构成基线~基线 找出因素和结果的联系~工作量 建模型做预测~预测
20.4.3 data/balance 钱量检 甲省2000元，六成把握 乙贵一点，九成把握~乙 对照质量与进度目标~质量 用实测检验预测~真实数据
20.5.1 audit/inspect 管表环 过程得到管理了吗 跨项目依规执行吗~不同项目 用数据控制和改进吗~数据
20.5.2 budget/timetable 期险章 允许最多晚2天 预计晚4天~四天 预计超容限即上报~超出 上级决定下一步~上级
20.6 library/budget 组钱险
21.1.1 bank/bank 钱期算 今天100元，年利率10% 明年得到110元~一年后 明年110÷1.1，今天100元~反过来
21.1.2 bank/budget 钱期度 先投10万 年末分别收回6万和4万~第一年末 静态回收期为2年~回本 正折现率下净现值为负~折现率
21.2.1 plant/delivery 车箱量 大车装5箱，小车装2箱 一共只有10箱~十箱 先画出可行域~限制
21.2.2 store/parcel 箱店算 供给100，需求90 增设需求量为10的虚拟点~虚拟 留存无额外费用，单价填0~仓库不
21.2.3 team/choice 组表人 三人各接一项任务 同一个人不能分派两次~最快
21.2.4 town/bridge 旗路算 从山顶逆推 记录各站到终点的最低费用~记下 加上起点到各站的费用~起点 找最小总和，还原路线~总和
21.2.5 town/bridge 路链量 三边分别长2、3、4公里 全部连通，2＋3＝5~连通 从长边一端到另一端~最长 直接走4公里更短~直接
21.2.6 choice/balance 表量查 两行最坏得分为3和1 取较大保底，选第一行~保底 对手按列控制最大损失~按列 上下值相等，找到鞍点~相等
21.2.7 budget/choice 雨算问 下雨赚2000，晴天赚500 降雨概率30%~三成 600＋350＝950元~期望 无概率时看题定准则~没给概率
21.3 library/choice 钱度算
22.1.1 timetable/bookshop 旗钟箱 明年更好，怎样判断 方向，服务周边学校~周边 目标，一年内配送时间减半~一年内 路径，分区备货~分区
22.1.2 library/bookshop 旗书期 为什么开书店 让孩子有合适的书读，使命~孩子 五年后成为阅读中心，愿景~五年 使命看理由，愿景看未来~存在
22.1.3 budget/bookshop 书车校 选书有经验，内部优势 缺少车，内部劣势~劣势 学校新开，外部机会~附近 网店送货，外部威胁~网上
22.1.4 delivery/parcel 钟量改 能承诺两小时送达吗 逐段测接单、拣货、运输~接单 比较要求与现状~战略要求 选培训、流程改进或设备~培训
22.1.5 data/bookshop 问书度 家长最在意的是送得快吗 回访发现怕选错书~选错 重查假设，试行分级选书~假设 用续订率检验~续订率
22.2.1 data/delivery 车度旗 工作内容，配送学校订单 评价标准，多久算合格~送达时间 共同商定目标与期限~商定
22.2.2 timetable/meeting 期查人 季末才指出错误，晚了 执行中持续观察记录~观察记录 及时辅导并解决困难~辅导
22.2.3 data/parcel 箱钟表 公司看准时，仓库只看包数 货物堆着没人发车~门口 岗位指标对齐组织目标~指标 用结果推动改进~改进
22.2.4 library/audit 人查表 先明确岗位责任 再选评价方法~选择 同类工作统一标准~同类
22.2.5 speaker/meeting 扫问查 反馈要具体 上周三单漏扫，查原因~三单 配提示器，下周核对~提示器 行动、支持、复查时间~事实
22.2.6 data/team 度工路 两人同样低分 操作不熟，安排培训~不会 路线过长，调整分工~路线 先诊断再决定~原因
22.3.1 store/bookshop 书人度 改做长期阅读服务 只看销量会引导推销~卖了 调整分工，鼓励持续服务~分工 看留存与满意度~留存
22.3.2 desk/bookshop 手链度 发张照片能帮人选书吗 按反馈改推荐~推荐 贯通库存和配送~库存 用续订率验证~续订
22.4 library/data 书人量
23.1.1 team/plant 人问组 新招10人，一周离开3人 岗位是否合适，有没人带~岗位 表现好能否获回报~回报 招聘、使用、培养与保留~招人
23.1.2 plant/parcel 笔工改 跟着师傅记下每项活动 工作分析说明现状~工作分析 发现重复领料，重划职责~重新 出发前备齐，属于岗位设计~统一
23.1.3 timetable/team 期人算 下季需求12人 现有8人，退休1人，新上岗2人~退休 供给9人，缺口3人~供给 把流入和流出一起算~流入
23.1.4 meeting/data 人表度 报名100人，录用10人，到岗8人 录用占应聘，10÷100~应聘 到岗占录用，8÷10~真正到岗 看清分母~分母
23.1.5 audit/plant 度工检 满分能说明修得好吗 实操测学习~实际操作 上岗查行为~回到岗位 重复报修率查业务效果~报修率
23.1.6 budget/plant 工量钱 高压设备维修与外观检查 责任、难度和条件~责任 比较岗位，确定薪酬等级~确定
23.1.7 choice/team 人路旗 技术最好，必须带队吗 晋升技术专家~高级 轮岗到设计部门~轮岗 结合意愿与组织需要~个人意愿
23.2.1 library/store 机箱工 登记报修，仓库备料 维修上门，客户确认~上门 端到端看同一条流程~客户的角度 从故障到恢复使用~起点
23.2.2 store/plan 问链人 从客户要的结果出发 倒推交付、交接人和资源~往回 为整条流程指定负责人~负责人
23.2.3 inspect/store 箱问钟 流程要求出发前核对 缺货时如何处理~没货 指定联系人和反馈时限~找谁 跟踪例外直至解决~跟踪
23.2.4 audit/inspect 签度改 工单签字，执行检查 一次修好率，绩效评价~修好 整体责任与持续改进~整套 体系层面审计~审计
23.2.5 library/plan 笔改检 一个地址采集三次 合并重复环节~合并 选片区试行~片区
23.3.1 speaker/desk 问档工 同一故障问了师傅十次 把排查卡放在工单旁边~卡片 新人能独立处理吗~新人
23.3.2 data/plant 数温工 报错17次，数据 都在高温天气，信息~高温 检查散热的办法，知识~散热 应用后返修少了，价值~返修
23.3.3 print/plant 书人手 说明书中的规定可直接查 能明确表达，显性知识~显性 听声判断需要跟着练~声音 隐性经验难以说尽~难以
23.3.4 database/inspect 档查改 知识库 定期检查与更新~定期
23.3.5 library/team 工脑货 维修员了解故障 设计师懂结构，采购员懂供货~设计师 定型前共同看样品~定型 协同产生创新~创新
23.3.6 inspect/desk 书扫工 200页手册发到邮箱 扫编号直接查到处理步骤~设备 把知识送到使用现场~时机
23.4.1 shop/store 钱钟问 降价一半，订单翻倍 多等三天，老顾客流失~三天 顾客真正看重什么~顾客真正 能兑现，能长期获益吗~承诺
23.4.2 bank/town 店法地 街对面新开维修店 竞争对手，微观环境~竞争 全行业节能政策~行业 政策影响，宏观环境~宏观
23.4.3 store/shop 问人签 买空调关心电费和噪声 识别使用和影响的人~使用 谁能决定购买~决定
23.4.4 data/shop 量查环 咨询500次，只成交5单 对照目标找出流失环节~目标 针对原因调整~原因 跟踪满意度和复购~满意度
23.5 team/plan 人工查
24.1.1 clock/sign 签人问 遇到争议 查明代表关系和承诺~代表
24.1.2 audit/balance 法查签 公开、公平、公正 遵守诚实信用~信用
24.1.3 store/budget 法人钱 政府采购 核查主体~主体 核查资金来源~资金
24.1.4 inspect/choice 机图查 防抖构造和拍摄方法 实用新型看产品~实用新型 形状、构造或其结合~形状
24.1.5 cloud/print 书图签 买画册可以印广告吗 获得书的所有权~所有权 使用插画要查著作权~著作权 核对许可范围~许可
24.1.6 agency/shop 茶组章 集体商标表明成员身份 证明商标证明特定特征~另一盒 留意产地与品质要求~品质
24.1.7 security/network 网人盾 维护外包，责任如何判断 先辨认网络运营者~运营者
24.1.8 data/security 量档盾 判断重要程度和受损影响 按分类分级保护~分类 落实处理责任~落实
24.2.1 library/data 度查表 评价哪些方面 查质量模型~质量模型
24.2.2 cloud/hub 感网书 传感器接入平台 交换数据~数据 查物联网相关标准~物联网
24.2.3 sign/plan 机度人 先定维护哪些系统 再定服务水平~服务水平 单独看人员能力~人员能力
24.3 agency/choice 钱档法
25 sign/hospital 院险签 检查单可能对调 先签验收再修复？~先把
26.1 desk/plan 书钱表 estimate，关注句中位置 estimate·costs，估算成本~成本 an·estimate，一份估算~冠词
26.2 data/inspect 签档查 只有批准的变更才能实施 选项说所有提交的变更~选项 偷换了条件和范围~马上`);

/* Bring the terms onto the same desk as the spoken case. Only a spoken match is highlighted. */
const termAliases={
 '立项管理文件':'立项文件/可行性报告/可研报告','项目章程':'章程','项目管理计划':'管理总计划/总计划/管理计划','项目文件':'项目文件','协议':'协议/合同','项目范围说明书':'范围说明书',
 '组织过程资产':'过程资产/组织内留下/历史模板/现成模板','事业环境因素':'环境因素/公司文化/市场和法规/行业规定','专家判断':'专家/资深/懂行','数据表现':'数据表现/矩阵图/亲和图/思维导图','数据收集':'访谈/核对单/头脑风暴/调查问卷','数据分析':'数据分析/备选方案分析/偏差分析/根本原因分析/比较方案','人际关系与团队技能':'人际关系/团队技能/引导/冲突管理/谈判/积极倾听','项目管理信息系统':'信息系统/管理软件/项目系统','会议':'开会/会上/短会/例会/会议',
 '项目进度网络图':'进度网络图/网络图','批准的变更请求':'已批准/批准的/已经批准/获准/获批','验收的可交付成果':'验收的/验收过/已验收/正式接受','核实的可交付成果':'核实的/已核实/通过检查/质量合格',
 '决策':'投票/做决定/表决','决策技术':'决策/投票/矩阵','沟通技术':'视频连线/视频会议/沟通工具','供方选择标准':'选择标准/评选标准','紧前关系绘图法':'紧前关系/单代号','面向X的设计':'面向/设计时','测试/产品评估':'测试和产品评估/产品评估/测试','最终产品／服务或成果':'最终产品/最终服务/最终成果/最终的/移交/交接','其他知识领域规划过程的输出':'其他知识领域/各领域/其他领域','工作绩效数据':'绩效数据/原始数据','工作绩效报告':'绩效报告','工作绩效信息':'绩效信息','资源日历':'资源日历/可用日历','提前量和滞后量':'提前量/滞后量','自制或外购决策':'自制/外购','项目最终报告':'最终报告','选定的卖方':'选定/确定卖方/中标','人际关系和团队技能':'团队技能/引导/冲突管理/谈判','检查':'检查/逐项核对',
 '可行性研究文件':'可行性研究/可研文件','问题日志':'问题日志/问题记录','沟通需求分析':'沟通需求/分析需求','进度网络分析':'网络分析','应急应对策略':'应急/预案','个体和团队评估':'团队评估','团队绩效评价':'团队绩效/团队评价','确定和整合依赖关系':'依赖关系','敏捷或适应型发布规划':'发布规划/发布计划','测试与检查的规划':'测试和检查/测试与检查','自下而上估算':'自下而上','估算依据':'估算依据/估算的依据','资源分解结构':'资源分解/资源树','虚拟团队':'虚拟团队/异地协作'
};
function flashes(terms){
 const key='marks|'+part.a;
 if(seen.has(key))return seen.get(key);
 let full=allWords(),cues=[];
 for(let i=0;i<terms.length;i++){
  const name=terms[i].replace(/（更新）/g,'');
  let found=false;
  for(let txt of [name,...(termAliases[name]||'').split('/').filter(Boolean)]){
   let j=-1;
   while((j=full.indexOf(txt,j+1))>=0){
    const ms=part.tm?.[j]??round(j/full.length*span*1e3);
    if(cues.some(v=>v[1]===i&&abs(v[0]-ms)<875))continue;
    cues.push([mx(0,ms-127),i,txt.length]);found=true
   }
   if(found)break
  }
 }
 cues.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
 seen.set(key,cues);return cues
}
function termView(){
 let echo=!!part.echo;
 let [name,mode,terms,icons]=part.echo||part.term;
 let alternate=unit.c==='17.5.3'?['查明字号偏差','评估语音新要求','记录并反馈']:unit.c==='8.8.1'?['加一条提醒','评估连带影响','决定是否接受']:unit.c==='10.4.1'?['找到工作包','范围基准与进度规则','列出动作']:recipe().msgs;
 if(!alternate.length)alternate=unit.nodes.map(q=>q[0]);
 let notes=echo?alternate:part.m;
 let marks=part.marks||lensTiming(notes,recipe()).map(v=>part.a+round(v*1e3));
 if(echo)icons=recipe().icons;
 let j=mx(0,marks.filter(t=>now+72>=t).length-1);
 let left=(marks[j]-part.a)*.001, right=marks[j+1]?(marks[j+1]-part.a)*.001:span;
 let p=ramp(secs,left,right),kin=plus(left-.055,.4);
 let labels=['输入','工具与技术','输出'],tones=[OCEAN,'#5752b7',SEA];
 let color=tones[mode],g=icons?.[j]||'改',num=terms.length;
 let list=flashes(terms),hit=list.filter(v=>v[0]<=secs*1000).at(-1),cur=hit&&secs*1e3-hit[0]<2950?hit[1]:num===1?0:-1;
 resultHeader(name,labels[mode]+'  /  '+num+' 项',color);
 // A short three-step signpost to distinguish evidence, method and result.
 for(let i=0;i<3;i++){
  let w=i===1?158:83,lx=[867,960,1128][i];
  box(lx,115,w,43,10,i===mode?color:W);
  ftext(labels[i],lx+w*.5,137,22,i===mode?W:STEEL,true,'center',w-15)
 }
 const x0=num>5?491:561,x=(x0+31)/2-8,ww=1226-x0;

 const view=echo&&j===0?recipe().view:places[g]||g;
 local(x,314,()=>{
  vScene(0,0,num>5?.804:.88,view,p);
  if(view!==g)local(num>5?137:163,-76+hover(1.18)*3,()=>{
   disk(0,0,49,W,pl[3],4);glyph(g,0,0,.62,color);glint(12,-17,kin,7)
  },.89+.11*pop(kin),-.055)
 },.964+.036*kin,0,.67+.33*kin);
 const barWidth=mn(392,x0-103);
 box(x-barWidth*.5,465,barWidth,66,16,NIGHT);
 if(marks.length>1){
  chipNum(j+1,x-barWidth*.5+38,498,20,GOLD,INK);
  ftext(notes[j],x+24,497,30,W,true,'center',barWidth-92)
 }else ftext(notes[j],x,497,31,W,true,'center',barWidth-35);
 const columns=num>5?2:1,rows=ceil(num/columns),height=mn(107,378/rows),width=ww/columns;
 const top=365-height*rows/2;
 
 for(let i=0;i<num;i++){
  let col=columns===2?i%2:0, row=columns===2?Math.floor(i/2):i,cy=top+height*(row+.5),a=x0+col*width+5,w=width-11;
  let on=i===cur,unfold=plus(.04*i,.39),h=height-10;
  let pre=hit?clamp((secs*1e3-hit[0])/400):0;
  let ticked=list.some(v=>v[1]===i&&v[0]<=secs*1000);
  let align=columns===1?51:35,sz=columns===1?mn(38,27+3*(5-num)):24;
  local(a+9*(1-unfold),cy,()=>{
   box(0,-h/2,w,h,15,on?NIGHT:W);
   if(ticked&&!on){disk(align,0,18,pl[1]);tick(align,0,18,color)}
   else chipNum(i+1,align,0,on?21:18,on?GOLD:pl[1],on?INK:color);
   let ox=align+(columns===1?44:30);
   para(terms[i],ox+(on?3*(1-pre):0),0,w-ox-15,sz,2,on?W:INK,true,'left',1.15);
   if(on){box(w-10,-h*.24,5,h*.48,3,GOLD)}
  },1,0,.55+.45*unfold)
 }
}


/* Cue-led demonstrations for the case collection. Keep the same clock as the core lecture. */
function evInfo(x,y,w,h,hot){
 box(x-w/2,y-h/2,w,h,16,W);
 let fw=mn(w*.36,mx(150,34+textSize(hot.b)*25));
 box(x-w/2+8,y-h/2+8,fw,h-16,12,hot.k);
 ftext(hot.b,x-w/2+8+fw/2,y,27,W,true,'center',fw-31);
 para(hot.info,x+fw/2+7,y,w-fw-53,29,2,NIGHT,true,'center',1.09);
 box(x-w/2+16,y+h/2-5,(w-32)*hot.q,4,2,TEAL)
}
function eStep(a,cells,hot){
 const d=mn(108,358/cells.length),y=365+(a.i-(cells.length-1)*.5)*d;
 const act=hot.i===a.i;
 if(a.i<cells.length-1)dash(700,y+14,700,y+d-12,act?a.k:pl[3],4,[7,8],-22*(a.early?secs:0));
 chipNum(a.i+1,700,y,act?25:20,act?GOLD:a.early?a.k:pl[1],a.early&&!act?W:INK);
 box(744,y-.429*d,477,d*.858,12,act?NIGHT:a.early?W:'#ffffff85');
 if(a.early){
  let fall=(1-a.show)*10;
  ftext(a.b,766,y-d*.16+fall,act?25:22,act?GOLD:STEEL,true,'left',433);
  ftext(a.info,766,y+d*.143+fall,act?27:24,act?W:INK,true,'left',433);
  if(act)box(764,y+d*.394,435*a.q,4,2,TEAL)
 }else{
   line(770,y,913,y,pl[3],6);line(936,y,992,y,pl[1],6)
 }
}
function evRail(hot,cells,illustrate){
 for(let v of cells)eStep(v,cells,hot);
 local(350,363,illustrate)
}
function evBoard(x,y,w,h,name,sub,c,fillc=W){
 box(x-w/2,y-h/2+5,w,h,14,pl[3]);
 box(x-w/2,y-h/2,w,h,13,fillc,c,3);
 ftext(name,x,y-(sub?20:0),30,c,true,'center',w-24);
 if(sub){line(x-w/2+16,y+4,x+w/2-16,y+4,pl[3],2);ftext(sub,x,y+26,24,STEEL,false,'center',w-24)}
}
function evScene(hot,cells,ids){
 let scenes=ids.split(' '),s=scenes[hot.i%scenes.length];
 evRail(hot,cells,()=>{
   let u=out(hot.show);
   vScene(0,-23,.88,s,hot.q*.92+.05);
   let px=-219+438*hot.q;
   line(-219,131,219,131,pl[3],5);
   disk(px,131,7,GOLD);disk(px,131,3,NIGHT);
   glint(px,131,hot.show*1.3,12);
   local(0,147+(1-u)*9,()=>label(hot.b,0,0,hot.k,W,27,465,14),.88+.12*u)
 })
}
function evDeck(hot,cells){
 let {i,show,k,q}=hot;
 let n=cells.length;
 let list=part.ref==='x4.2.1e3'?['患者主索引','就诊类型代码','数据元说明']:null;
 if(part.ref==='x1.2.2e2')list=['共享设计','生产调参','协同排产','按单生产','保养和预算'];
 if(part.ref==='x6.2.6e2')list=['可以选用','必须遵守','直接管理'];
 if(part.ref==='x23.3.4e3')list=['概括','比较','同现','预测','异常'];
 if(part.ref==='x22.2.4e1')list=['准时率','应变能力','核对交接单'];
 let w=mn(356,1146/n),base=340;
 for(let p of cells){
  const j=p.i,act=i===j,x=640+(j-(n-1)*.5)*w,f=act?-11*pop(show):9,y=base+f;
  let cc=p.early?p.k:pl[3];
  let t=act?p.q:1;
  if(!p.early){
   box(x-w*.432,y-113,w*.864,225,16,'#ffffff87');
   disk(x,y-1,33,pl[1]);ftext(j+1,x,y,28,MUTE);continue
  }
  let come=out(p.show);
  local(x,y+19*(1-come),()=>{
   box(-w*.448,-122,w*.896,253,17,p.k);
   box(-w*.448,-122,w*.896,245,16,W);
   let r=mn(68,w*.26),bg=act?pl[1]:pl[0];
   disk(0,-25,r,bg);
   let gx=p.g;
   if(part.ref==='x4.2.1e3'){
    let info=['P-017','01 / 02','YYYY-MM-DD'][j];
    box(-w*.337,-69,w*.674,87,8,j===2?NIGHT:cc);
    ftext(info,0,-35,27,W,true,'center',w*.576);
    if(j!==2){for(let f=0;f<16;f++){let dx=-52+f*6.4;line(dx,-8,dx,6,W,f%3===1?4:2)}}
    else line(-54,-2,52,-2,GOLD,4)
   }else{
    evSymbol(p,r,cc,act)
   }
   if(act&&part.ref!=='x4.2.1e3'){arc(0,-25,r+9,-.5,-.5+2*t,cc,5);glint(r*.65,-71,show*1.12)}
   label(list?list[j]:p.b,0,80,act?cc:pl[0],act?W:cc,26,w*.826,12,14);
   chipNum(j+1,-w*.449+26,-96,18,act?GOLD:cc,act?INK:W)
  },.89+.11*pop(p.show),0,.34+.66*come)
 }
 evInfo(640,522,1158,76,hot)
}
function evFlow(hot,cells){
 let n=cells.length;
 for(let p of cells){
  let g=mn(377,1121/n),x=640+(p.i-(n-1)*.5)*g,y=331;
  let act=p.i===hot.i;
  if(p.i<n-1){
   let left=x+79,right=x+g-79;
   dash(left,y,right,y,pl[3],3,[6,11],-secs*27);
   let q=act?clamp((p.q-.33)/.49):p.early?1:0;
   if(q){arrow(left,y,right,y,p.k,4,13,q);let v=mix(left,right,q);disk(v,y,9,p.k);disk(v,y,4,W)}
  }
  if(!p.early){disk(x,y,53,W);ftext(p.i+1,x,y,28,MUTE);continue}
  const id=part.ref;
  let real=({'x1.2.2e1':['network','database','inspect'],'x4.2.1e2':['plan','database','mirror','audit'],'x16.6.3e2':['sign','budget','audit','inspect'],'x20.4.2e3':['inspect','plan','team']})[id]?.[p.i];
  disk(x,y,81,p.k);disk(x,y,75,W);
  local(x,y,()=>{if(real)vScene(0,3,.302,real,p.q);else glyph(glyphMap[p.g]?p.g:semantic(p.info,'图'),0,hover(.72,p.i)*4,.94,p.k)},.83+.17*pop(p.show));
  label(p.b,x,y+115,act?p.k:W,act?W:p.k,25,g-14,12);
  if(act){arc(x,y,89,-.5,2*p.q-.5,GOLD,6);glint(x+47,y-55,p.show*1.2)}
 }
 evInfo(640,522,1158,76,hot)
}
function evCompare(hot,cells){
 let n=cells.length,g=mn(390,1135/n);
 for(let p of cells){
  let x=640+(p.i-(n-1)*.5)*g,y=352,act=p.i===hot.i;
  if(!p.early){box(x-g*.464,y-146,g*.928,304,16,'#ffffff94');ftext('0'+(p.i+1),x,y,27,MUTE);continue}
  local(x,y+8-12*p.show,()=>{
   let hh=act?p.k:W,fg=act?W:INK;
   box(-g*.464,-146,g*.928,326,17,hh);
   ftext(p.b,0,-101,28,act?GOLD:p.k,true,'center',g*.87-16);
   disk(0,-4,62,act?W:pl[1]);disk(0,-4,51,W);
   glyph(glyphMap[p.g]?p.g:semantic(p.info,'图'),0,hover(.72,p.i)*4-4,.68,p.k);
   para(p.info,0,116,g*.85-15,26,3,fg);
   if(act){let w=g*.77;box(-w/2,164,w*p.q,4,3,GOLD);glint(35,-40,p.show)}
  },.89+.11*pop(p.show))
 }
}
function evRelation(hot,cells,kind){
 let {i,k,q,show}=hot;
 function node(x,y,title,sub,c,underline=false){
  let w=248,h=94;
  box(x-w/2,y-h/2,w,h,4,W,c,3);
  ftext(title,x,y-22,27,c,true,'center',w-16);
  if(underline){let d=textSize(title)*26;line(x-d/2,y-6,x+d/2,y-6,c,1.8)}
  line(x-w/2,y,x+w/2,y,c,2);
  ftext(sub,x,y+23,23,INK,false,'center',w-26)
 }
 if(kind==='uml'){
  let y=333,lx=302,rx=981,o=i===1;
  node(lx,y,o?'小林 : 旅客':'旅客',o?'编号 = P203':'旅客编号',OCEAN,o);
  node(rx,y,o?'周五车票 : 车票':'车票',o?'车次 = 68':'车次、日期',SEA,o);
  let a=429,b=854;
  line(a,y,mix(a,b,clamp(q*2.6+.05)),y,k,4);
  ftext('持有',639,y-31,26,k);
  if(i===2){
   let n=cue('一名旅客',.734),z0=cue('多张票',.81);
   label('1',462,282,OCEAN,W,29);
   if(n){label('0..*',803,282,SEA,W,27);glint(806,261,z0)}
   for(let j=0;j<3;j++){
    let t=out(clamp(4*q-1-j*.59));if(!t)continue;
    local(843+103*j,437,()=>{box(-43,-26,86,52,6,SEA);line(-18,-23,-18,23,W,2);ftext('T'+(j+1),9,0,23,W)},t,(j-1)*.09)
   }
   face(313,461,.341,3,1,'point');
  }else{
   face(lx,457,.331,3,1,q<.45?'think':'point',true);glyph('票',rx,431,.46,SEA);
   if(q>.18)disk(mix(a,b,clamp(2*(q-.18))),y,7,GOLD);
   label(o?'具体实例':'类型之间的关系',640,435,W,k,24);
  }
 }else{
  const dia=kind==='diamond',def=dia?
   [['社团','学生','共享聚合','空心菱形'],['订单','订单明细','组合','实心菱形']]:
   [['学生票','车票','泛化','实线 + 空心三角'],['支付类','支付接口','实现','虚线 + 空心三角'],['查票类','时钟服务','依赖','虚线 + 箭头']];
  for(let [j,[l,r,t,s]] of def.entries()){
   let y=dia?272+145*j:230+106*j,act=j===i||i>=def.length;
   let hue=pointHues[j];
   if(j>i){
    line(206,y,365,y,pl[3],6);line(914,y,1073,y,pl[3],6);continue
   }
   const progress=i===j?ramp(q,.1,.62):1;
   let left=164,right=978,w=199;
   box(left-77,y-34,w+66,68,9,W,hue,3);box(right-55,y-34,w+66,68,9,W,hue,3);
   ftext(l,left+54,y,29,INK);ftext(r,right+77,y,29,INK);
   let x0=left-77+w+66,x1=right-55,sx=dia?x0+53:x0,p=mix(sx,x1,progress);
   if(dia){
    let xx=x0+27;
    poly([x0,y,xx,y-20,x0+54,y,xx,y+20],j?pointHues[1]:W,hue,4);
    if(i===2||act)arc(xx,y,36,-.5,-.5+2*clamp(3*q),GOLD,4)
   }
   if(j>0&&!dia)dash(sx,y,p,y,hue,4,[13,10],-(secs*14)%23);
   else line(sx,y,p,y,hue,4);
   if(!dia&&progress>.03){
    if(j<2)poly([p,y,p-35,y-19,p-35,y+19],W,hue,4);
    else chain([p-25,y-14,p,y,p-25,y+14],hue,4)
   }
   ftext(t,641,y-24,23,hue);ftext(s,641,y+27,24,STEEL,false);
   if(act)glint(p-26,y-10,clamp((q-.55)*3.1)*1.22,13)
  }
 }
 evInfo(640,522,1158,73,hot)
}
function evRate(hot,cells){
 let {i,k,q,show}=hot;
 for(let j=0;j<2;j++){
   let x=91+564*j,c=j===0?OCEAN:SEA,w=526;
   box(x,203,w,247,17,W);
   label(j?'乙院 · 按人数':'甲院 · 按人次',x+w/2,233,c,W,25,355,10);
   let opened=i>0||q>(j===0?.27:.63),group=i===0?clamp((q-.08-j*.45)*4.7):1;
   let cnt=j===0?3:1;
   for(let p=0;p<cnt;p++){
    let u=clamp(group*2.6-p*.64);
    if(u>0)face(x+w/2-86+(p-(cnt-1)*.5)*67,344,pop(u)*.366,0,1,'hold')
   }
   if(opened){
    ftext(j?'1 人':'3 人次',x+w/2+89,309,37,c);
    line(x+91,359,x+w-91,359,c,4)
   }
   if(i>0)ftext(j?'全部就诊人数':'全部门诊人次',x+w/2,403,28,STEEL);
   else ftext('同一位患者',x+w/2,404,26,MUTE,false);
 }
 let s=['同一月，复诊 3 次','要统一口径','统一定义与计算','明确决策权'][i];
 label(i>1?'请先对齐':'≠',636,318,GOLD,INK,i>1?22:43,i>1?150:89,11);
 label(s,640,465,pl[1],INK,24);
 evInfo(640,523,1158,73,hot)
}
function evMarks(hot,cells){
 const {i,q,k}=hot;
 const xs=[236,413,590,767,944],vals=[12,12,10,12,12];
 let count=i===0?0:i===1?mn(5,ceil((q+.025)*9)):5;
 let y=v=>420-(v-10)*62;
 box(83,176,1114,299,12,W);
 for(let [v,t,c]of [[13,'上限 13',RED],[11,'11 分钟',OCEAN],[10,'均值 10',STEEL]]){
  let p=clamp((i+q-(v===11?.5:0))*3);if(v===13)p=clamp((i+q-1.34)*4);
  if(p<=0)continue;
  dash(144,y(v),144+859*p,y(v),c,3,[11,8],0);
  ftext(t,1052,y(v),26,c,true,'left',132)
 }
 for(let j=0;j<count;j++){
   let x=xs[j],v=vals[j],t=i===1?pop(clamp(9*q-j+.1)):1;
   if(j)line(xs[j-1],y(vals[j-1]),x,y(v),INK,3);
   disk(x,y(v),t*13,v>11?ORANGE:OCEAN,W,3);
   ftext(v,x,y(v)-32,24,INK);
   if(i===2&&v>11)arc(x,y(v),22,-.5,2*clamp(q*4)-.5,ORANGE,3)
 }
 if(i===0){
   face(223,441,.91,3,1,q>.46?'point':'think',true);
   label('σ = 1 分钟',665,273,pl[1],OCEAN,32,349,14)
 }else label(vals.slice(0,count).filter(v=>v>11).length+' / 5 超过 11 分钟',623,202,NIGHT,W,22,388,10);
 evInfo(640,522,1158,78,hot)
}
function evMoney(hot,cells,kind){
 const {i,k,q}=hot;
 if(kind==='npv'){
  let x0=210,x1=1050,y=355;
  let progress=i===1?smooth(clamp((q-.13)/.66)):i>1?1:0;
  arrow(x0,y,x1+43,y,INK,5,14,1);
  for(let [x,t] of [[x0,'今天'],[x1,'第 1 年末']]){
   line(x,342,x,368,INK,5);label(t,x+(x===x0?87:0),393,W,INK,25);
  }
  arrow(x0,y,x0,464,RED,5,14,ramp(ph,.012,.12));
  ftext('−9 万元',x0+41,444,31,RED,true,'left');
  let start=cue('净流入',.17);
  if(start){
   arrow(x1,343,x1,239,SEA,5,15,start);
   local(mix(x1-37,x0+67,progress),277-42*sin(progress*PI),()=>{
    label((progress===1?'10':'11')+' 万元',0,0,SEA,W,31,256,12);
   },.75+.25*start);
  }
  if(i>=1){label('÷ 1.1',640,313,pl[1],INK,27,200,10);ftext('折回今天',640,388,25,MUTE)}
  if(i>1)label('净现值　＋1 万元',838,449,OCEAN,W,33,460,15);
 }else if(kind==='money'){
  let a=201,w=834;
  for(let j=0;j<2;j++){
   let y=222+106*j,c=j?SEA:OCEAN,k1=j?'实际可用资金':'总预算中的工作';
   let val=j?.5:.4,active=i>=j,t=i>j?1:i===j?smooth(clamp(.16+q*2)):0;
   box(a,y,w,80,12,W);
   if(active){
    box(a,y,w*val*t,80,12,c);ftext(j?'已花 50':'已挣 40',a+102,y+39,29,t>.55?W:INK);
    ftext(j?'剩余 50 万元':'剩余 60 万元',a+(w+w*val)/2,y+40,29,c)
   }
   ftext(j?'实付':'预算',137,y+40,24,MUTE)
  }
  ftext('单位为万元',1120,447,23,MUTE,false);
  if(i===2)label('还需达到 1.2 ／ 目前为 0.8',638,459,NIGHT,W,28,655,12)
 }else{
  let x=142,w=966,y=263;
  box(x,y,w,68,11,W);box(x,y,w*clamp(ph*3.33)*.70,68,11,SEA);ftext('安装',x+90,y+34,28,W);
  for(let j=0;j<3;j++){
   let t=x+w*.70+w*.10*j;
   let change=i>0&&j<2&&q+.82*(i-1)>j*.16;
   box(t+3,y,w*.1-6,68,6,change?ORANGE:pl[1]);
   ftext(change?'延误':'时差',t+w*.05,y+34,24,change?INK:STEEL)
  }
  line(x+w+10,228,x+w+10,377,INK,4);
  ftext('开业',x+w+10,200,28,INK);
  if(i>=1){
   arrow(x+w*.70,y+102,x+w*.9,y+102,ORANGE,5,13,i===1?clamp(q*3):1);
   label('总时差剩余 1 天',640,432,NIGHT,W,33,560,14)
  }else ftext('还要看总时差',638,431,32,OCEAN)
 }
 evInfo(640,522,1158,73,hot)
}
function evTab(hot,cells,kind){
 let {i,q,k}=hot;
 let regrets=kind==='regret',gain=kind==='gain',grades=part.ref==='x2.1.3e2';
 let data=regrets?[['低需求','高需求','最大悔值'],['40','40','60'],['20','80','20'],['−20','100','60']]:
 gain?[['低需求 × 25%','高需求 × 75%','期望收益'],['10','30','40'],['5','60','65'],['−5','75','70']]:
 grades?[['姓名','课程','分数'],['小王','数学','90'],['小叶','数学','80'],['小王','英语','101']]:
 [['抽样单位','是否缺签','金额差异'],['退款单 01','否','0 元'],['退款单 02','是','3 元'],['退款单 03','否','1 元']];
 let left=201,top=177,cw=294,rh=68;
 for(let row=0;row<data.length;row++){
  if(row&&(regrets||gain))chipNum('甲乙丙'[row-1],left-54,top+row*rh+rh/2,23,NIGHT);
  for(let c=0;c<3;c++){
   let x=left+c*cw,y=top+row*rh,j=row-1;
   let active=regrets?c===i:gain?j===i:grades?(i===0?row===1:c===2):c===[1,2,0][i];
   let cc=row>0?(active?pl[1]:W):active?OCEAN:NIGHT;
   let ink=!row?W:active?(grades&&i===2&&row===3?RED:NIGHT):STEEL;
   let visible=row===0||(!regrets&&!gain?(!grades||row<3||i===2):regrets?i>=c:row<=i+1);
   let z0=clamp(3*q-.27*(row-1));let t=data[row][c];
   if(regrets&&c<2&&row>0&&(c<i||c===i&&q>.365)){
    let d0=[['0','60'],['20','20'],['60','0']][row-1][c];
    t=[40,100][c]+' − '+(row===3&&c===0?'(−20)':t)+' = '+d0;
    if(j===1)ink=SEA
   }
   if(regrets&&row===2&&c===2&&i===2||gain&&row===3&&c===2&&i===2){cc=SEA;ink=W}
   if(!visible)t='—';
   box(x+3,y+3,cw-6,rh-6,9,cc);
   ftext(t,x+cw/2,y+rh/2+(active?6*(1-z0):0),row===0?25:28,ink,true,'center',cw-25);
   if(visible&&active&&row)box(x+8,y+rh-6,(cw-17)*z0,4,3,ink===RED?RED:TEAL);
  }
 }
 if(regrets){
  ftext(i===2?'按行取最大悔值，再取最小者':'本列最优收益 − 所选收益 = 悔值',640,470,24,STEEL)
 }else if(grades&&i===2){
   cross(1131,417,38,RED);ftext('101 超过上限',641,470,24,RED)
 }else if(!gain&&!grades)ftext('只展示 3 张样本，实际抽查 100 张',640,470,23,MUTE);
 else if(gain)ftext('表内为按概率加权后的贡献值',640,470,23,MUTE);
 evInfo(640,531,1158,71,hot)
}
function evCloud(hot,cells){
 let {i,q,k}=hot,ref=part.ref,j=+ref.split('e')[1];
 let standard=j===11?'37740':j===5?'40684':j===1?'36478.'+(i+1):hot.b;
 let feature=standard.replace(/^YD\/T /,'');
 let labels={1:['network','plan','database','packet'],2:['hospital','database','network'],3:['hospital','network','cloud','inspect'],4:['meeting','data','mirror'],5:['database','inspect','packet','team','security'],6:['library','team','cloud'],7:['cloud','plan','network','desk'],8:['desk','warning','database'],9:['database','cloud','library'],11:['plan','network','packet','sign']};
 let hero=labels[j]?.[i]||'plan';
 box(72,192,518,326,21,W);
 if(j===4&&i===2){
  glyph('照',193,283,.76,OCEAN);glyph('车',421,317,1,SEA);
  dash(241,288,369,312,OCEAN,4,[7,9],-28*secs);
  for(let k=0;k<3;k++)arc(420,427,29+k*14,1.22,1.78,k<=q*4?SEA:pl[3],4);
  line(123,430,537,430,pl[3],5);
 }else if(j===6&&i===2){
  for(let step0=0;step0<2;step0++){
   let x=194+step0*248,y=327;
   cloud(x,y+7*hover(.75,step0),1.02,step0?AQUA:SKY);
   ftext(step0?'乙云':'甲云',x,y,26,INK)
  }
  dash(251,361,383,361,SEA,4,[10,8],-secs*29);
  disk(251+132*((secs*.49)%1),361,8,GOLD);
 }else if(j===3&&i===0){
  box(256,215,124,218,28,pl[3]);box(239,249,158,140,30,NIGHT);box(248,259,140,119,25,'#1c4360');
  let x=262,y=302,d=secs*69%100;let wave=[0,0,0,-11,9,-25,24,-7,1,0,0,0,0];
  clip(252,264,130,70,5,()=>{for(let b=-2;b<=3;b++){
   chain(wave.flatMap((v,l)=>[x+b*99-d+l*8.25,y+v]),AQUA,4)
  }});
  ftext('76 bpm',319,350,25,W);spark(429,269+4*hover(.84),14,GOLD);
 }else if(j===2){
  for(let ix=0;ix<3;ix++){
   let xx=154,yy=253+68*ix;
   box(xx-23,yy-19,46,38,6,SEA);disk(xx-9,yy,6,GOLD);line(xx+4,yy,xx+13,yy,W,3);
   dash(xx+24,yy,308,326,i===2?MUTE:OCEAN,4,[9,7],-secs*37);
  }
  box(303,287,90,72,12,INK);[0,1,2].forEach(b=>disk(321+25*b,323,5,b<=round(q*2)?TEAL:GOLD));
  wifi(348,277,.75,OCEAN,secs);
  arrow(401,323,454,323,i===2?TEAL:pl[3],5);
  cloud(508,321,.73,SKY);
 }else vScene(330,330,.73,hero,q);
 let spec=/^YD/.test(standard)?'YD/T ':'GB/T ';
 label(spec+feature,330,475,NIGHT,W,31,446,12,25);
 let n=cells.length,dx=mn(97,371/n);
 for(let a of cells){
  let y=359+dx*(a.i-(n-1)*.5),act=i===a.i;
  if(a.i+1<n)dash(633,y+23,633,y+dx-24,a.early?a.k:pl[3],4,[9,7],-secs*20);
  chipNum(a.i+1,633,y,act?23:19,act?GOLD:a.early?a.k:W,!act&&a.early?W:INK);
  box(672,y-dx*.42,536,dx*.84,11,act?NIGHT:W);
  let name=/[0-9]/.test(a.b)?a.b:j===1?'36478.'+(a.i+1):a.b;
  if(j===11)name=['迁移准备','迁移设计','迁移实施','迁移交付'][a.i];
  if(j===5)name=['数据','目录','服务支撑','平台管理','安全机制'][a.i];
  ftext(name,695,y,26,act?GOLD:STEEL,true,'left',145);
  let text0=a.info.replace(/^GB\/T [0-9]+( • )?/,'');
  if(a.early)para(text0,855,y,336,24,2,act?W:INK,true,'left',1.23);
  else line(863,y,982,y,pl[3],5);
  if(act)box(696,y+dx*.381,490*q,4,2,TEAL)
 }
 ftext('按教程第 4 版辨析标准适用对象',331,541,21,MUTE,false)
}
function evBreakfast(hot,cells){
 let {i,k,q,show}=hot,name=unit.c;
 let map={
  '8.8.3':'consult budget sign','9.7.3':'inspect sign audit','12.4.3':'inspect mirror plan','13.8.3':'debate delivery sign',
  '14.5.3':'packet delivery inspect','15.8.3':'warning power plan','16.5.3':'delivery budget sign','17.6.3':'campus parcel team',
  '18.1.3':'team food clock','18.2.3':'warning meeting clock','18.3.3':'plant desk timetable','18.4.3':'power team plan',
  '18.5.3':'warning plan inspect','18.6.3':'sign clock campus','18.7.3':'clock warning inspect','18.8.3':'delivery bread plan'
 };
 let id=(map[name]||'food meeting sign').split(' ')[i];if(id==='consult')id='meeting';
 let n=Number(name.split('.')[0]),d=Number(name.split('.')[1]),letter=n===18?['','干系人','团队','开发方法和生命周期','规划','项目工作','交付','度量','不确定性'][d]+'绩效域':({8:'整合',9:'范围',12:'质量',13:'资源',14:'沟通',15:'风险',16:'采购',17:'干系人'})[n]+'管理';
 evRail(hot,cells,()=>{
  let pr=out(clamp((q-.07)/.37));
  let a=cos(ph*PI*3);
  box(-280,-161,564,302,21,W);box(-262,97,527,12,6,pl[3]);
  box(-231,-103,151,203,10,INK);
  box(-219,-94,127,31,6,GOLD);ftext('早餐柜',-156,-78,21,INK);
  let problem=i===0&&['15.8.3','18.2.3','18.8.3','12.4.3'].includes(name);
  for(let r=0;r<3;r++)for(let c=0;c<2;c++){
    let xx=-219+65*c,yy=-54+r*49;
    box(xx,yy,60,44,5,'#2d4c6b');
    let z0=(c+r*2)===(d+i)%6,kk=z0?pr:0;
    if(z0){
     box(xx+10,yy+13,41,25,7,APRICOT);
     line(xx+22,yy+13,xx+27,yy+22,W,5);line(xx+36,yy+13,xx+41,yy+22,W,5)
    }
    box(xx,yy,60*(1-kk*.79),44,4,problem?MUTE:pl[3]);
    if(kk<.3)box(xx+45,yy+11,5,19,2,INK)
  }
  if(problem)rays(-133,-136,24,clamp(.28+a*.64),RED);
  evLockerScene(name,i,q,id);
  label(letter,0,165,k,W,26,540,14)
 })
}
function evPathChoice(hot,cells){
 const {i,k,q}=hot;
 const lineColor=pl[3];
 box(74,198,1132,257,20,W);
 for(let j=0;j<2;j++){
  let x=224+276*j,y=327,c=pointHues[j],a=cells[j],a0=i===j;
  disk(x,y,65,pl[0]);
  if(a.early){
    vScene(x,y,.279,j?'meeting':'sign',a.q);
    arc(x,y,66,-.5,-.5+2*a.q,c,4)
  }else ftext('0'+(j+1),x,y,26,MUTE);
  if(j===0)arrow(305,327,415,327,i>0?OCEAN:lineColor,5,14,i===0?clamp(q*2-.82):1);
  label(a.b,x,418,a0?c:pl[0],a0?W:INK,26)
 }
 ftext('协商未成，可选择调解',346,229,25,STEEL,false);
 line(639,220,639,433,pl[1],2);
 ftext('仍未解决，核对仲裁协议',913,227,26,NIGHT);
 for(let j=0;j<2;j++){
  let x=1044,y=299+j*102,c=pointHues[j+2],a=cells[j+2];
  let t=i<j+2?0:i===j+2?out(clamp(q*1.7)):1;
  let z0=t?c:lineColor;
  line(693,350,741,350,z0,4);line(741,350,741,y,z0,4);
  dash(741,y,x-83,y,lineColor,4,[6,11],-secs*19);
  if(t>0)arrow(741,y,x-88,y,c,4,13,t);
  if(t)ftext(j?'无约定':'有效且适用',851,y-21,22,c);
  box(x-76,y-31,156,62,13,i===j+2?c:pl[0]);
  ftext(a.b,x,y,30,i===j+2?W:t?c:MUTE)
 }
 disk(693,350,11,i>=2?GOLD:pl[3]);
 evInfo(640,520,1158,77,hot)
}
function evBill(hot,cells){
 const {i,k,q,show}=hot;
 const blocks=[['迟交场地','请求补偿仓储费'],['合同约定','晚交场 → 多付租金'],['额外两天','2 × 300 = 600 元'],['随附材料','记录、租单与发票']];
 for(let d of cells){
  let x=98+(d.i%2)*563,y=191+(d.i>1?149:0);
  let c=d.k,act=d.i===i;
  box(x,y,520,132,15,act?NIGHT:W);
  box(x,y,7,132,3,d.early?d.k:pl[3]);
  if(d.early){
   let progress=d.show;
   local(x+85,y+65,()=>glyph(['表','签','算','票'][d.i],0,0,.64,act?GOLD:d.k),.8+.2*pop(progress));
   ftext('0'+(d.i+1)+'    '+d.b+' · '+blocks[d.i][0],x+164,y+38,24,act?GOLD:c,true,'left',326);
   ftext(blocks[d.i][1],x+164,y+89+7*(1-d.show),30,act?W:INK,true,'left',326);
   if(act)line(x+164,y+115,x+164+303*q,y+115,TEAL,4)
  }else{ftext(d.b,x+39,y+66,26,MUTE,true,'left');line(x+170,y+64,x+369,y+64,pl[1],6)}
 }
 evInfo(640,525,1158,75,hot)
}
function evStorage(hot,cells){
 let {i,q,k}=hot;
 let split=i===2;
 for(let j=0;j<2;j++){
  let x=310+j*653,c=j?SEA:OCEAN,active=split||j===i;
  box(x-192,194,384,266,18,W,active?c:pl[3],active?3:1);
  label(j?'多维数据库':'关系数据库',x,226,active?c:pl[0],active?W:STEEL,25,286,10);
  if(!j){
    for(let r=0;r<4;r++)for(let n=0;n<3;n++){
      let px=x-115+n*77,py=272+r*37;
      box(px,py,73,32,3,r===0?c:pl[1]);
      if(r===0)ftext(['日期','品种','杯数'][n],px+36,py+17,21,W);
      else ftext([['01','绿茶','2'],['02','红茶','3'],['03','绿茶','1']][r-1][n],px+36,py+17,20,INK,false);
    }
  }else{
    for(let y=1;y>=0;y--)for(let r=0;r<3;r++)for(let d=0;d<3;d++){
      let a=x+(d-r)*32,b=278+(d+r)*15+y*33;
      poly([a,b,a+31,b+14,a,b+28,a-31,b+14],AQUA,W,1.5);
      poly([a-31,b+14,a,b+28,a,b+60,a-31,b+46],SEA,W,1.5);
      poly([a+31,b+14,a,b+28,a,b+60,a+31,b+46],TEAL,W,1.5)
    }
  }
 }
 for(let j=0;j<2;j++){
  let x=640,y=303+j*92,r=i===1||split&&j,dir=r?1:-1,t=clamp(q*3.2-.34*j);
  label(j?'月汇总':'每杯明细',x,y-32,j?INK:NIGHT,W,23,203,12);
  let a=x-85*dir,b=x+110*dir;
  dash(a,y,b,y,pl[3],4,[6,9],-26*secs);
  if(t){arrow(a,y,b,y,r?SEA:OCEAN,4,14,t);disk(mix(a,b,t),y,6,GOLD)}
 }
 evInfo(640,520,1158,77,hot)
}
function evReldata(hot,cells){
 let {i,q,k}=hot;
 if(i===2){
  let blocks=[['教师表','教师号','T1','T2'],['授课表','教师号  ／  课程号','T1     C1','T2     C1'],['课程表','课程号','C1','']];
  for(let z=0;z<3;z++){
   let x=251+389*z,c=pointHues[z],w=293;
   for(let j=0;j<4;j++){
    box(x-w/2,204+j*61,w,57,6,j===0?c:j===1?pl[1]:W);
    if(j<2||z!==1||q>(j-2)*.25+.26)ftext(blocks[z][j],x,233+j*61,26,j?INK:W,true)
   }
   if(z<2)arrow(x+w/2+7,294,x+389-w/2-7,294,SEA,4,11)
  }
 }else{
   let multi=i===1;
   for(let ix=0;ix<2;ix++){
    let x=422+436*ix;
    let color=pointHues[ix],xt=multi?640:x;
    let p=ix&&multi?ramp(q,.18,.62):clamp(q*3.2);
    let pos=mix(x,xt,p);
    evBoard(x,245,254,78,ix?'王老师':'李老师','',color);
    dash(x,288,xt,373,pl[3],4,[9,8],-24*secs);
    if(p)line(x,288,pos,mix(288,373,p),color,5);
    if(!multi||!ix)evBoard(xt,414,254,78,ix?'美术':'数学','',multi?NIGHT:color);
    if(p>0&&p<1)disk(pos,mix(288,373,p),7,GOLD)
   }
 }
 evInfo(640,520,1158,78,hot)
}
function evModels(hot,cells){
 let {i,q,k}=hot,flow=part.ref==='x5.1.2e8';
 let done=out(clamp(2.2*q));
 let rise=(x,y,t,p,c=OCEAN)=>local(x,y+9*(1-p),()=>label(t,0,0,c,W,25,240,9),.86+.14*pop(p),0,p);
 if(!flow&&i<2){
  let names=['售票台','座位服务','收银台'],a0=i===0;
  for(let j=0;j<3;j++){
   let x=a0?245+391*j:[268,927,927][j],y=a0?221:[325,229,425][j];
   if(a0)dash(x,y+29,x,450,pl[3],3,[9,8],-secs*18);
   evBoard(x,y,219,66,names[j],'',pointHues[j])
  }
  for(let j=0;j<2;j++){
   let x1=a0?246:379,y1=a0?311+j*95:325;
   let x2=a0?637+391*j:816,y2=a0?y1:229+196*j;
   let t=out(clamp(q*3.2-j*1.18)),color=pointHues[j+1];
   if(!a0)line(x1,y1,x2,y2,pl[3],4);
   if(t){
    arrow(x1,y1,x2,y2,color,5,14,t);
    disk(mix(x1,x2,t),mix(y1,y2,t),7,GOLD);
    rise((x1+x2)/2,(y1+y2)/2+(a0?-32:j?37:-37),(j+1)+(j?'  请求付款':'  锁定座位'),t,color)
   }
  }
 }else if(!flow&&i===2){
   let xs=[333,529,879,1117],ys=[385,249,385];
   ftext('已锁定',202,ys[1],26,SEA);ftext('可售',202,ys[0],26,OCEAN);
   for(let j=0;j<3;j++){
    let x=xs[j],y=ys[j];
    let t=clamp(q*3.85-j*1.07);
    if(j>0)dash(x,210,x,441,pl[3],3,[9,8]);
    if(!t)continue;
    if(j>0)line(x,ys[j-1],x,y,k,5);
    line(x,y,mix(x,xs[j+1],t),y,k,5);disk(mix(x,xs[j+1],t),y,8,GOLD)
   }
   arrow(314,442,1156,442,INK,4);
   ftext('时间',1148,412,23,INK);
   if(q>.26)rise(525,320,'开始锁座',clamp(q*4-1),OCEAN);
   if(q>.56)rise(884,320,'超时释放',clamp(q*4-2.24),SEA);
 }else if(flow&&i===0){
   let t=out(clamp((q-.18)*2.7));
   box(152,288,238,88,4,W,k,3);
   ftext('订单',271,331,32,INK);
   line(390,331,533,331,k,3);
   poly([533,331,640,269,747,331,640,393],pl[1],k,3);
   ftext('包含',640,331,27,k);
   line(747,331,747+143*t,331,k,3);
   ftext('1',431,302,26,k);
   local(1009,332,()=>{
     box(-119,-44,238,88,4,W,SEA,3);
     ftext('车票',0,0,32,INK);
     ftext('N',-154,-30,26,SEA);
   },.85+.15*t,0,t);
   if(q>.41)rise(640,440,'一对多',clamp(q*3-.94),k);
 }else if(flow&&i===2){
   let t=ramp(q,.16,.59);
   box(105,270,252,109,28,W,OCEAN,4);ftext('待支付',231,323,31,OCEAN);
   arrow(358,325,908,325,NIGHT,4,16,t);
   box(911,270,252,109,28,W,SEA,4);ftext('已取消',1037,323,31,SEA);
   label('超过付款时限',633,265,pl[1],INK,26);
   disk(mix(364,901,t),325,8,GOLD);
   if(q>.55)rise(633,391,'释放座位',clamp(q*3-1.64),SEA)
 }else{
   let a=flow?['售票台','核验订单','核验记录']:['选座','付款','退票'];
   for(let j=0;j<3;j++){
     let x=230+j*408,c=pointHues[j],t=out(clamp(q*3.7-j*.96));
     if(flow&&j===1){disk(x,335,83,W,c,4)}
     else if(flow&&j===2){line(x-131,292,x+131,292,c,4);line(x-131,378,x+131,378,c,4)}
     else{box(x-120,288,240,94,flow?3:15,W,c,3);if(!flow)ftext('ref',x-90,307,20,c)}
     ftext(a[j],x,335,28,c);
     if(j===2)continue;
     let p=x+(flow&&j===1?87:122),b=x+(flow?j===0?320:276:284);
     if(t){arrow(p,335,b,335,c,4,13,t);disk(mix(p,b,t),335,6,GOLD)}
     let name=(flow?['订单数据','核验结果']:['已选好','申请退款'])[j];
     ftext(name,x+208,292,22,MUTE)
   }
 }
 evInfo(640,521,1158,75,hot)
}
function evCapability(hot,cells){
 let {i,q,k}=hot;
 let sigma=i===0?0:i===1?ramp(q,.03,.53):1;
 box(88,191,1106,262,16,W);
 let x=447,b=775;
 for(let j=0;j<2;j++){
  let y=311+j*117,c=pointHues[j];
  line(160,y,b+44,y,pl[3],3);
  chipNum(j?'乙':'甲',143,y-37,24,c);
  dash(x,y-95,x,y,pl[3],3,[7,8]);
  dash(b,y-95,b,y,RED,3,[7,8]);
  let v=[];
  for(let d=-260;d<=300;d+=4){
    let u=d/(54.6667*(j+1));let h=Math.exp(-.5*u*u)*80/(j+1);
    v.push(x+d,y-h*sigma);
  }
  if(sigma)chain(v,c,4);
  if(i===0)arrow(x,y-35,b-6,y-35,c,4,13,clamp(q*2.2));
  if(!i)ftext('6 分钟',605,y-66,24,INK);
  if(i>=1){ftext('σ = '+(j+1),x-176,y-78,23,c);ftext('3σ = '+(3+3*j),x+206,y-74,24,c)}
  let tx=i===2?'6 ÷ '+(3*(1+j))+' = '+(2-j):i===1?'看 3σ':'到最近规格限';
  label(tx,986,y-42,i===2?c:pl[0],i===2?W:INK,27,293,11);
 }
 evInfo(640,522,1158,76,hot)
}
function evSpending(hot,cells){
 let {i,q,k}=hot,irr=part.ref==='x7.2.3e4';
 if(irr){
   let a=274,b=982,y=336;
   arrow(a-70,y,b+100,y,STEEL,4,12);
   for(let j=0;j<2;j++){
    let x=j?b:a,f=j?SEA:OCEAN;
    line(x,y-14,x,y+14,f,5);
    ftext(j?'一年后':'今天',x,j?y+42:y-42,25,STEEL);
    let t=clamp((i+q)*2.84-j*.78);
    if(!t)continue;
    arrow(x,y,x,y+(j?-104:104),f,6,15,t);
    label(j?'+11 万元':'−10 万元',x+(j?-43:28),y+(j?-127:127),f,W,25,261,11)
   }
   label(i===0?'现金流':i===1?'11 ÷ (1 + r) = 10':'r = 10%',640,295,NIGHT,W,31,465,12);
   if(i>0)ftext('净现值 = 0',640,396,31,k)
 }else{
   let names=['流动资产','短期负债','净周转资金','固定资本'],nums=[12,7,5,45];
   let x=296,w=539,dp=67,y=212;
   for(let j=0;j<4;j++){
    let yy=y+j*dp,t=i===j?smooth(clamp(q*2.2)):i>j?1:0;
    let hue=j===1?'#b95749':pointHues[j];
    ftext(names[j],x-33,yy+22,23,i<j?MUTE:hue,true,'right');
    box(x,yy,w,45,7,W);
    let sc=(i<3?12:mix(12,45,ramp(q,0,.23)));
    if(t){
     let l=mn(w,w*t*nums[j]/sc);
     box(x,yy,l,45,7,hue);
     ftext(nums[j]+' 万元',865,yy+22,26,hue,true,'left')
    }
   }
   if(i>=2)label(i===2?'12 − 7 = 5':'45 ＋ 5 = 50',1108,328,NIGHT,W,24,211,11)
 }
 evInfo(640,524,1158,75,hot)
}
function advancedPoint(kind,hot,cells){
 const id=part.ref;
 if(unit.c==='24.2.2')return evCloud(hot,cells);
 if(id==='x5.1.2e7')return evTicket(hot,cells);
 if(id==='x16.6.3e3')return evPathChoice(hot,cells);
 if(id==='x16.6.3e6')return evBill(hot,cells);
 if(id==='x2.1.3e1')return evReldata(hot,cells);
 if(id==='x2.1.3e4')return evStorage(hot,cells);
 if(id==='x5.1.2e4'||id==='x5.1.2e8')return evModels(hot,cells);
 if(id==='x20.4.2e8')return evCapability(hot,cells);
 if(id==='x7.2.3e2'||id==='x7.2.3e4')return evSpending(hot,cells);
 if(['uml','arrows','diamond'].includes(kind))return evRelation(hot,cells,kind);
 if(['regret','gain','rows'].includes(kind))return evTab(hot,cells,kind);
 if(['money','buffer','npv'].includes(kind))return evMoney(hot,cells,kind);
 if(kind==='curve')return evMarks(hot,cells);
 if(kind==='fraction')return evRate(hot,cells);
 if(kind==='counter')return evBreakfast(hot,cells);
 if(kind==='links')return evFlow(hot,cells);
 if(kind==='tray')return evDeck(hot,cells);
 if(kind==='pair')return evCompare(hot,cells);
 if(kind==='path'||kind==='stairs')return ptPath(hot,cells,kind==='stairs');
 if(kind==='formula')return ptEquation(hot,cells);
 if(kind==='orbit')return ptOffice(hot,cells,'orbit');
 let scene={
  'x4.2.1e4':'security database inspect','x4.2.1e5':'meeting sign plan','x16.6.3e5':'clock sign plant parcel',
  'x20.4.2e2':'team agency meeting','x20.4.2e6':'warning meeting inspect','x5.1.2e7':'sign desk food',
  'x7.2.3e6':'budget campus audit','x2.1.3e5':'hub mirror database','x23.3.4e4':'library meeting inspect'
 }[id];
 if(!scene&&testing)throw Error('missing case diagram '+id);
 return evScene(hot,cells,scene||'meeting database team')
}

/* Recognizable details for the individual object, not a generic animation. */
function evSymbol(p,r,c,act){
 let id=part.ref,j=p.i,t=act?p.q:1,y0=-25;
 let pick={
  'x16.6.3e1':'查组签','x16.6.3e4':'档册查','x20.4.2e1':'标度时','x20.4.2e4':'表度检',
  'x5.1.2e6':'人链时档服','x7.2.3e1':'组货向机网','x1.2.2e2':'笔厂链检向','x3.1.4e1':'向组服度','x6.2.6e2':'书检组','x22.2.4e1':'钟人检'
 }[id]?.[j];
 if(id==='x5.1.2e5'||id==='x5.1.2e6'||id==='x2.1.3e6'||id==='x23.3.4e3'){
 local(0,y0,()=>{
  let end=out(clamp(t*3+.07));
  if(id==='x5.1.2e5'){
   if(j===0){
    for(let m=0;m<2;m++){
     let dx=-54+58*m,dy=-49+63*m;
     box(dx,dy,26,14,1,W,c,3);
     box(dx,dy+13,55,29,1,W,c,3)
    }
    dash(-25,-6,9,25,c,3,[5,4],-secs*16);
    chain([-6,25,9,25,8,10],c,3)
   }else if(j===1){
    box(-51,-33,64,66,1,W,c,4);
    for(let dy of [-21,5])box(-60,dy,25,14,1,W,c,3);
    line(13,0,43,0,c,3);disk(49,0,11,W,c,4);
   }else if(j===2){
    box(-59,-47,118,94,3,W,c,4);
    box(-43,-20,27,40,2,pl[1],c,3);
    box(17,-20,27,40,2,pl[1],c,3);
    line(-15,0,16,0,c,3);disk(-15+31*end,0,5,GOLD);
    for(let u of [-16,17])box(u-4,-4,8,8,1,W,c,2)
   }else if(j===3){
    poly([-36,-48,14,-48,39,-23,39,48,-36,48],W,c,4);
    chain([14,-48,14,-23,39,-23],c,3);
    ftext('.jar',1,13,28,c)
   }else{
    poly([-52,-19,-24,-42,52,-42,23,-19],W,c,4);
    poly([23,-19,52,-42,52,21,23,44],pl[1],c,4);
    box(-52,-19,75,63,1,W,c,4);
    box(-39,-7,50,37,3,c);line(-29,6,1,6,W,4);line(-29,18,-9,18,W,4)
   }
  }else if(id==='x5.1.2e6'){
   if(j===0){
    disk(-42,-27,9,W,c,3);line(-42,-17,-42,15,c,3);line(-59,-4,-25,-4,c,3);
    chain([-57,37,-42,15,-28,37],c,3);line(-25,-4,-9,-4,c,3);
    oval(24,-4,33,22,W,c,3);ftext('改签',24,-4,20,c)
   }else if(j===1){
    for(let [x,y] of [[-27,-21],[23,24]]){box(x-25,y-19,50,38,2,W,c,3);line(x-24,y-5,x+24,y-5,c,2)}
    chain([-27,-1,-27,24,-3,24],c,3);disk(-27,24,4,ORANGE)
   }else if(j===2){
    for(let m=0;m<2;m++){
     let dx=m?28:-28,dy=-40+46*clamp(t*2-m*.3);
     line(dx,-39,dx,17,c,3);disk(dx,dy,10,m?GOLD:TEAL)
    }
    box(-51,18,102,9,3,c);arrow(0,27,0,55,c,3,8,clamp(t*2-1))
   }else if(j===3){
    box(-52,-40,104,80,7,NIGHT);line(-49,-20,49,-20,W,2);
    for(let m=0;m<3;m++)disk(-41+12*m,-31,3.2,[ORANGE,TEAL,GOLD][m]);
    ftext('< / >',0,9,29,W)
   }else{
    line(-26,0,27,0,c,3);
    for(let v of [-36,36]){box(v-19,-29,38,58,4,W,c,3);for(let b=-1;b<2;b++)line(v-11,b*12,v+11,b*12,c,4)}
    disk(-15+30*end,0,5,GOLD)
   }
  }else if(id==='x2.1.3e6'){
   if(j===0){
    box(-59,-24,47,48,5,c);ftext('K',-36,0,29,W);arrow(-12,0,14,0,c,3,8);
    box(16,-24,47,48,5,W,c,3);ftext('V',40,0,29,c)
   }else if(j===1){
    for(let b=0;b<4;b++)for(let m=0;m<3;m++)box(-53+m*37,-49+b*25,32,20,2,m>0?c:W,c,2)
   }else if(j===2){
    box(-43,-54,86,108,8,W,c,3);ftext('{ }',-9,-27,28,c);
    box(-18,-3,49,41,5,pl[1],c,3);line(-10,11,21,11,c,3);line(-10,25,14,25,c,3)
   }else{
    for(let [a,b,d,f] of [[-48,21,0,-30],[0,-30,47,19],[0,-30,-22,49],[-22,49,47,19]])line(a,b,d,f,c,4);
    for(let [m,[a,b]]of [[-48,21],[0,-30],[-22,49],[47,19]].entries())disk(a,b,12,m<4*t?GOLD:W,c,3)
   }
  }else{
   if(j===0){
    for(let m=0;m<3;m++)for(let v=0;v<3;v++)disk(-40+m*40+(v-1)*(1-t)*9,-35+35*v,11,[OCEAN,SEA,LILAC][m])
   }else if(j===1){
    for(let m=0;m<3;m++){box(-50+35*m,44-[44,80,69][m]*end,13,[44,80,69][m]*end,3,c);box(-33+35*m,44-[73,49,94][m]*end,13,[73,49,94][m]*end,3,TEAL)}
   }else if(j===2){
    line(-32,0,32,0,c,5);disk(-33,0,24,W,c,4);disk(33,0,24,W,c,4);
    ftext('A',-33,0,25,c);ftext('B',33,0,25,c)
   }else{
    let pts=j===3?[-52,24,-27,1,-4,18,21,-13,52,-39]:[-53,19,-26,10,0,-44,24,9,52,16];
    if(j===3){chain(pts.slice(0,8),c,4);dash(21,-13,52,-39,c,4,[6,5],-secs*11)}else chain(pts,c,3);
    for(let m=0;m<10;m+=2)disk(pts[m],pts[m+1],m===4&&j===4?10:6,m===4&&j===4?RED:W,c,3)
   }
  }
 },mn(.9,r/63));
 }else{
  let h=pick||(glyphMap[p.g]?p.g:semantic(p.b+p.info,['表','组','票','机','图'][j]));
  glyph(h,0,hover(.72,j)*4-25,mn(.86,r*.0127),c)
 }
}
function evLockerScene(name,i,q,id){
 let t=out(clamp(q*2.85)),k=pointHues[i];
 const notes=(rows)=>{for(let j=0;j<rows.length;j++){
   let y=-57+j*56;
   let p=clamp(q*(rows.length+1.4)-j*.67+.2);
   if(!p)continue;
   box(-42,y-22,255,47,9,pl[0]);
   box(-42,y-22,7,47,3,pointHues[j]);
   ftext(rows[j],-9,y,22,INK,true,'left',202);
   if(p>.82)tick(193,y,19,SEA,clamp(p*5.56-4.56))
 }};
 if(name==='18.6.3'&&i===2){
  line(85,-100,85,72,pl[3],3);
  for(let j=0;j<2;j++){
   let p=j?clamp(q*3.1-1.05):t,c=j?RED:SEA,y=-55+91*j;
   if(!p)continue;
   box(85-(j?0:124)*p,y-15,p*(j?42:124),32,6,c);
   ftext(j?'东区 ＋1 分钟':'平均 −3 分钟',85,y-40,23,c);
   if(j&&p===1)rays(128,y-38,13,clamp(q*3-2),ORANGE);
  }
 }else if((name==='14.5.3'&&i===1)||(name==='17.6.3'&&i>0)){
  box(-40,-105,254,183,13,pl[0]);
  let a=name==='14.5.3';
  for(let gx=0;gx<5;gx++)for(let gy=0;gy<3;gy++)box(-32+48*gx,-93+53*gy,43,46,6,W);
  let route=a?[-6,10,185,10]:[-6,10,-6,-47,185,-47,185,10];
  if(!a)dash(-5,10,185,10,pl[3],4,[6,8]);
  chain(route,a?ORANGE:SEA,5);
  glyph('地',-5,-4,.36,RED);glyph('地',186,-4,.36,SEA);
  ftext(a?'西门':'校门',-5,52,21,INK);ftext(a?'东门':'卸货',179,52,21,INK);
  let u=clamp(q*1.68-.25);
  if(a){if(q>.25)cross(-2,-56,28,RED);if(q>.57)tick(186,-56,27,SEA)}
  else disk(-6+clamp(1.5*u-.25)*191,10-57*clamp(mn(u,1-u)*6),9,GOLD);
 }else if(name==='18.2.3'&&i===0){
  for(let j=0;j<2;j++){
   let b=clamp(q*3+.04-j*.53),x=28+119*j;
   box(x-48,-91,96,60,8,pl[1]);ftext('单 0'+(j+1),x,-62,23,OCEAN);
   arrow(x,-28,87,17,RED,4,11,b)
  }
  label('同一格',87,53,NIGHT,W,25,184,10);if(q>.37)rays(86,23,33,clamp((q-.37)*6),ORANGE)
 }else if(name==='18.3.3'&&i===1){
  box(16,-118,130,198,20,NIGHT);
  box(25,-104,112,168,14,W);
  ftext('我的订单',80,-72,21,INK);
  box(35,-43,92,10,4,pl[1]);box(35,-22,70,10,4,pl[1]);
  let p=smooth(clamp((q-.18)*3));
  local(80,29,()=>label('取餐',0,0,p>.5?OCEAN:pl[1],p>.5?W:STEEL,22,101,8),.6+p*.4);
  if(q>.6)glint(125,12,clamp((q-.6)*3.2),17);
 }else if(name==='18.4.3'&&i!==2){
  for(let j=0;j<3;j++){
    let x=-6+93*j;
    box(x-39,-99,79,156,10,pl[0]);box(x-39,-99,79,42,9,INK);
    ftext(['周一','周二','周三'][j],x,-78,21,W);
    if(j===2){label('通电',x,-19,SEA,W,21,79,8,8)}
  }
  let x=i?(-6+186*t):-6;label('测试',x,22,i?OCEAN:RED,W,21,79,8,8);
  if(!i&&q>.46)cross(-6,-18,27,RED);
 }else if(name==='18.5.3'&&i===0||name==='12.4.3'&&i===1){
  for(let j=0;j<2;j++){
   let x=9+j*140;
   box(x-55,-85,110,134,9,W,j?SEA:MUTE,3);
   box(x-27,-38,54,71,4,pl[1],INK,3);
   line(x+(j?16:-16),-12,x+(j?16:-16),7,INK,5);
   ftext(name==='18.5.3'?(j?'新版':'旧版'):(j?'B 型':'A 型'),x,-60,22,j?SEA:MUTE);
   if(!j&&q>.38)cross(x,-2,42,RED);
   if(j&&q>.6)tick(x,67,23,SEA)
  }
 }else if(name==='18.8.3'&&i===0){
  vScene(84,-5,.60,id,q);
  for(let j=0;j<16;j++){
   let x=-32+((j*51)%244),y=-124+((j*33+secs*119)%158);
   line(x,y,x-5,y+10,'#4597c8',2.7)
  }
 }else if(name==='15.8.3'&&i===1){
  disk(87,-10,83,q<.28?pl[1]:NIGHT);
  poly([97,-78,47,-6,83,-6,67,50,126,-23,94,-23],q<.28?GOLD:W);
  if(q>.22)line(33,47,145,-63,RED,9);
 }else if(name==='18.7.3'&&i===2)notes(['触发告警','分流排队人群','核对恢复时刻']);
 else if(name==='9.7.3'&&i===0){
  let p=ramp(q,.05,.54);
  disk(82,-22,85,pl[0]);
  arc(82,-22,85,-.5,p*2-.5,SEA,9);
  ftext(String(round(1000*p)),82,-29,39,INK);ftext('开关测试',82,17,22,SEA)
 }else if(name==='8.8.3'&&i===1)notes(['记录变更','评估影响','提交审批']);
 else if(name==='16.5.3'&&i===2)notes(['正式通知','验收文件','结算记录']);
 else if(name==='13.8.3'&&i===2)notes(['人 · 协调冲突','车 · 调整调度','记录处理结果']);
 else if(name==='12.4.3'&&i===2)notes(['分开标图','检查方向','跟踪差错率']);
 else if(name==='18.1.3'&&i===2)notes(['跟进补货时间','回访保洁员','确认买到早餐']);
 else vScene(84,-9,.65,id,q)
}
function evTicket(hot,cells){
 const {i,q,k}=hot;
 evRail(hot,cells,()=>{
  face(-161,106,.92,0,1,i===2?'point':'think',true);
  let y=-47;
  box(-51,-144,284,270,18,NIGHT);box(-38,-128,258,211,12,W);
  ftext('自助售票',91,-98,24,INK);
  glyph('票',90,y+6,.69,OCEAN);
  let msg=['办理改签','失败时保留原票','邻站有快车'][i];
  local(92,37,()=>label(msg,0,0,k,W,24,238,10),.85+.15*hot.show);
  box(19,101,148,8,4,STEEL);
  if(i===2){rays(193,-100,24,q,GOLD);if(q>.37)glint(192,-13,clamp(q*3-1))};
  label(['旅客主动说','旅客没提到','旅客很惊喜'][i],0,163,k,W,26,423,11)
 })
}


function nav(){
 let left=unit.type==='extra'?'拓展':unit.type==='exercise'?'练习':unit.c;
 let title=unit.h.replace(' · ','  /  ');
 box(0,0,1280,88,0,W);line(0,87,1280,87,'#0b3d7620',2);
 let x=45;
 box(x,20,49,49,14,NIGHT);
 for(let q=0;q<3;q++){let h=[15,27,21][q];box(x+11+10*q,58-h,6,h,3,[W,GOLD,'#9ae6d7'][q])}
 let w=ftext(left,114,44,30,pl[2],true,'left',154);
 line(137+w,30,137+w,59,'#cedceb',3);
 ftext(title,162+w,44,31,INK,true,'left',818-w);
 let number=(idx+1)+'/'+stepCount,ww=textSize(number)*22;
 ftext(number,1229,45,22,MUTE,true,'right',87);
 label(part.storyboard?'难点加讲':names[part.k]||'课堂',1210-ww-80,44,pl[1],pl[2],22,171,12,18);
}
function footer(){
 box(0,578,1280,142,0,NIGHT);
 let a0=unit.a,b0=unit.b;
 for(let ii=0;ii<stepCount;ii++){
  const sec=stem[ii],x=48+(sec.a-a0)/(b0-a0)*1184,l=mx(3,(sec.b-sec.a)/(b0-a0)*1184-7);
  box(x,687,l,6,3,'#38516e');
  if(ii<=idx)box(x,687,l*(ii===idx?ph:1),6,3,ii===idx?GOLD:'#90dbd3')
 }
 let cc=part.q[slot],s=cc[2],end=cc[1],last=slot===part.q.length-1,qafter=last?part.b:part.q[slot+1][0];
 let show=opts.cc!==false&&(now>=cc[0]-12&&now<mn(end+280,qafter));
 if(show){
  if(textSize(s,false)>32)para(s,640,630,1180,35,2,W,true,'center',1.24);
  else ftext(s,640,631,40,W,true,'center',1180);
 }else if(opts.cc===false){
  ftext(protect(unit.key),640,630,37,W,true,'center',1166)
 }
}
function stageSet(){
 box(0,0,1280,720,0,pl[0]);
 clip(0,88,1280,490,0,()=>{
  dots(23,121,20,5,5,'#16305818',2.2);
  dots(1177,457,20,5,5,'#16305814',2.2);
  let done=false;
  if(unit.c==='1.1.1')done=bitToy();
  if(unit.c==='10.7.2')done=cpm()||reschedule();
  if(!done)decide();
 });
 nav();footer()
}
function init(cv,book,quality){
 let context=cv.getContext('2d',{alpha:false}),cacheLocal=new Map(),units=new Map(book.units.map(u=>[u.c,u])),hash=new Map();
 let report={small:0,frame:0},audit=quality==='debug',groups=new Map(book.units.map(u=>[u.c,[]]));
 for(let s of book.steps)groups.get(s.c).push(s);
 let traceLog=[],lastContext={};
 let options=typeof quality==='object'?quality:{};
 function draw(ms,extra){
  stage=cv;z=context;ratio=cv.width/1280;testing=audit;debug=report;opts=extra||options;
  cache=cacheLocal;seen=hash;trace=traceLog;trace.length=0;
  now=clamp(round(ms),0,book.total-1);part=headAt(book.steps,now);unit=units.get(part.c);
  stem=groups.get(part.c);idx=stem.indexOf(part);stepCount=stem.length;
  span=mx(.001,(part.b-part.a)/1000);secs=clamp((now-part.a)/1000,0,span);
  ph=secs/span;slot=locate(part.q,now,0);const row=part.q[slot],t1=part.q[slot+1]?.[0]||part.b;
  slip=ramp(now,row[0],t1);txt=row[2];topic=part.h;
  pl=palettes[themes[part.k]??0];
  D=hkey(unit.c+part.ref);
  display=protect(unit.h);zero=(now-unit.a)/1000;enter=plus(0,.35);
  z.save();
  z.setTransform(ratio,0,0,ratio,0,0);
  z.lineCap=z.lineJoin='round';z.globalAlpha=1;
  stageSet();
  z.restore();
  ++report.frame;
  lastContext={unit,part,slot,idx,stepCount,secs,ph,row};
  return lastContext
 }
 return {draw,stat:()=>({...report,cache:cacheLocal.size}),trace:()=>traceLog,context:()=>lastContext,book}
}
return {init,headAt,locate,current,themes,names,palettes};
})();
if(typeof window!=='undefined')window.MG=MG;


