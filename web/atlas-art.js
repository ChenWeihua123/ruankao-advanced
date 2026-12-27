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
