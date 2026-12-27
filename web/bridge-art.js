'use strict';
/* 一箱鲜桃进校园。互动课堂、离线 MP4 和讲义图共用画板，时间单位为 1/12 秒。 */
const bridgeArt=(()=>{
 const {at,caption,svgFor,colors,width,clean}=weaveArt;
 const seq=n=>Array.from({length:n},(_,i)=>i),pn=n=>String(n).padStart(2,'0');
 const lin=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-lin(x),3);
 const parens=/[“（《【〈]/,punct=/^[。，、！？％”）》】〉,.!?；：]/;
 function split(s,z,w,precise=false){
  const raw=precise?s.match(/(?:[（(][0-9A-Za-z.]+(?:[÷＝＋×－−<>≥≤+-][0-9A-Za-z.]+){1,2}[)）](?:÷[（(][0-9.]+[−－+-][0-9.]+[)）])?)|(?:[A-Za-z0-9]+(?:[.][0-9]+)?(?:\(t\))?[²%]?)(?:[＝＋－−×÷<＞≤≥≈][-－−]?(?:[A-Za-z0-9]+(?:[.][0-9]+)?(?:\(t\))?[²%]?)){1,3}(?:万?元)?|(?:[A-Za-z0-9]+(?:[.,-][A-Za-z0-9]+)*(?:%|万?元)?)|\s+|./gu)||[]:s.match(/(?:[A-Za-z0-9]+(?:[.][0-9]+)?(?:\(t\))?[²%]?)(?:[＝＋－×÷<＞≤≥][-－]?(?:[A-Za-z0-9]+(?:[.][0-9]+)?(?:\(t\))?[²%]?))+(?:万?元)?|(?:[A-Za-z0-9]+(?:[.,-][A-Za-z0-9]+)*(?:%|万?元)?)|\s+|./gu)||[],tokens=[];
  let prefix='';
  for(const k of raw.flatMap(k=>width(k)*z>w-z&&k.includes('＝')?k.split(/(?=＝)/):[k])){
   if(parens.test(k)||/^[＝＋－×÷]$/.test(k)){prefix+=k;continue}
   if(tokens.length&&(!k.trim()||punct.test(k)||/^[万元时天箱校个张分钟趟台点人所]$/.test(k)&&/\d\s*$/.test(tokens.at(-1)))){tokens[tokens.length-1]+=k;continue}
   tokens.push(prefix+k);prefix=''
  }
  if(prefix)tokens[tokens.length-1]+=prefix;
  const n=tokens.length,cost=Array(n).fill(Infinity),next=[];cost[n]=0;
  for(let i=n-1;i>=0;i--){
   for(let j=i,w0=0;j<n;j++){
    w0+=width(tokens[j])*z;
    if(w0>w-3)break;
    const end=j===n-1;
    const extra=end?0:/[。？！]$/.test(tokens[j])?0:/[，、]$/.test(tokens[j])?.11:.23;
    const v=cost[j+1]+1+extra+(/^[＝÷×＋－]/.test(tokens[j+1]||'')?.3:0)+Math.pow(1-w0/w,2)*(end?.93:1.55)+(end&&i>0&&w0<w*.23?.7:0);
    if(v<cost[i]){cost[i]=v;next[i]=j+1}
   }
  }
  const rows=[];
  for(let i=0;i<n;i=next[i]){
   if(!next[i])throw Error('Word too wide '+s);
   rows.push(tokens.slice(i,next[i]).join('').trim())
  }
  return rows
 }
 const fitCache=new Map();
 function wrap(s,z,w,h,sp,min,precise=false){
  const id=[s,z,w,h,sp,min,precise].join('|');
  if(fitCache.has(id))return fitCache.get(id);
  while(z>=min){
   const lines=split(s,z,w,precise),lh=Math.round(z*sp);
   if((lines.length-1)*lh+z<h+1){
    const layout={lines,lh,z};
    if(fitCache.size>4200)fitCache.clear();
    fitCache.set(id,layout);return layout
   }
   z--
  }
  throw Error('Cannot fit '+s+' '+w+' '+h)
 }
 const panes=['开场','读题','找证据','讲解','回顾'];
 const word=q=>q.why.match(/【(.+?)】/)[1];
 const picks=q=>q.place?[q.red,q.proof]:[q.proof,q.red];
 const solve=q=>(q.ok?'成立':'不成立')+'  ·  记录 '+('AB'[q.place]);
 function toMovie([p,ff,voice,items]){
  const scenes=items.map(([key,t,v,length,subs],idx)=>{
   const q=p.qs.find(x=>x.anchor===key.slice(0,4));
   const pane=key==='intro'?0:key==='end'?4:key.endsWith('a')?3:1;
   const title=q?q.anchor+'  '+(pane===1?q.name:'讲解 · '+q.topic):pane===0?p.title:'合上书再说一遍';
   return {key,t,idx,q,v,length,subs,start:t[0],stop:t[t.length-1],title,pane,cap:subs.map(s=>s[2]).join('')}
  });
  return {p,ff,voice,scenes,seconds:ff/12,file:'bridge/c'+p.num}
 }
 function tools(ops,p={id:'t'},o={key:''},precise=false){
  const add=(...cmd)=>ops.push(cmd);
  const r=(x,y,w,h,c='c',line='',rad=10,b=2)=>add('r',x,y,w,h,c,line,rad,b);
  const dot=(x,y,r,c='b',line='',b=2)=>add('c',x,y,r,c,line,b);
  const path=(pts,c='l',b=2,d=0)=>add('l',pts,c,b,d,false);
  const rule=(x,y,x2,c='l',b=2)=>path([[x,y],[x2,y]],c,b);
  const tx=(x,y,s,z=30,c='i',mw=1150,a='start',b=500)=>{
   if(!s)return;
   const w=width(s),sz=Math.min(z,Math.floor(mw/w));
   if(sz<17)throw Error([p.id,o.key,s,mw,sz].join(' '));
   add('t',x,y,s,sz,c,a,b,mw)
  };
  const mid=(x,y,s,z=30,c='i',mw=1150,b=700)=>tx(x,y,s,z,c,mw,'middle',b);
  const right=(x,y,s,z=25,c='d',mw=300,b=500)=>tx(x,y,s,z,c,mw,'end',b);
  const text=(x,y,s,z,w,h,c='i',bold=false,min=25,a='start',sp=1.42)=>{
   const {lines,lh,z:q}=wrap(s,z,w,h,sp,min,precise);
   for(let k=0;k<lines.length;k++)tx(x,y+(k-(lines.length-1)*.5)*lh,lines[k],q,c,w,a,bold?700:500)
  };
  const dial=(x,y,n,c='b')=>{dot(x,y,22,'m',c,2);mid(x,y,n,25,c,37)};

  return {dot,tx,mid,right,r,rule,path,dial,text}
 }
function orchard(ops,p,rate){
  const {r,path,dot,tx,mid,right,rule}=tools(ops);
  const pi=Math.PI;
  const x=706,y=191;
  r(x,y,519,362,'c','l',12);
  for(let i=0;i<12;i++)for(let j=0;j<5;j++)dot(x+32+i*41,230+j*39,1.55,'l');
  // 路旁果树、校舍和随课次移动的配送车。
  const fruit=(x,y,k=1)=>{
   dot(x-4*k,y,6.8*k,'b');dot(x+4*k,y,6.8*k,'b');dot(x,y+4*k,6.8*k,'b');
   path([[x-2*k,y-3*k],[x,y],[x-1*k,y+5*k]],'a',Math.max(1,k*1.2));
   path([[x,y-6*k],[x+3*k,y-11*k],[x+10*k,y-12*k],[x+7*k,y-8*k],[x,y-6*k]],'b',1.6*k)
  };
  const tree=(a,b,k=1)=>{
   path([[a,b],[a,b-79*k]],'u',7*k);
   for(let [dx,dy]of [[0,-101],[-27,-73],[27,-73],[0,-59]])dot(a+dx*k,b+dy*k,32*k,'y');
   path([[a,b-25*k],[a-24*k,b-46*k]],'u',4*k);
   fruit(a-25*k,b-85*k,.78*k);fruit(a+14*k,b-95*k,k);fruit(a+27*k,b-61*k,.63*k)
  };
  const cloud=(x,y)=>{
   for(const [a,b,w]of [[-18,0,10],[0,-6,17],[21,0,11]])dot(x+a,y+b,w,'m');
   rule(x-18,y+6,x+20,'m',9)
  };
  cloud(793-23*rate,248);cloud(1019-29*rate,275);
  dot(917,259,27,'y');dot(917,259,18,'b');
  for(let i=0;i<9;i++){
   const a=(i/9+rate/15)*2*pi;
   path([[917+33*Math.cos(a),259+33*Math.sin(a)],[917+39*Math.cos(a),259+39*Math.sin(a)]],'a',2)
  }
  rule(736,415,1193,'u',3);
  tree(787,412,1.03);tree(852,415,.68);
  for(let i=0;i<2;i++)r(1068+73*i,335,55,79,'m','a',2);
  r(1109,318,48,96,'y','b',2);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)r(1075+i*88+16*k,350+23*j,10,14,'b','',2);
  r(1122,380,22,34,'x','b',1);
  dot(1133,345,13,'c','b',2);path([[1133,337],[1133,345],[1140,347]],'b',2);
  path([[1104,318],[1133,300],[1162,318]],'b',3);
  path([[1133,298],[1133,261],[1154,268],[1133,275]],'a',3);
  for(let j=0;j<10;j++)rule(749+45*j,448,769+45*j,'l',3);
  const a=766+272*(.5-.5*Math.cos(rate*pi)),b=421-Math.sin(rate*pi*8)*2;
  r(a,b-71,96,67,'b','',6);
  r(a+95,b-47,37,41,'a','',4);
  r(a+100,b-40,26,19,'m','',4);
  r(a-4,b-10,144,14,'d','',3);
  r(a+8,b-63,80,47,'m','',4);
  fruit(a+47,b-39,1.53);
  for(const k of [22,107]){
   dot(a+k,b+5,14,'x','b',3);dot(a+k,b+5,6,'d');
   let angle=rate*18;
   path([[a+k,b+5],[a+k+Math.cos(angle)*10,b+5+Math.sin(angle)*10]],'u',3)
  }
  tx(738,503,'果园',25,'d',60);
  right(1195,503,'学校',25,'d',60);
  rule(816,502,1112,'l',3);
  let cx=816+296*(p.num-1+rate)/26;
  if(cx>816)rule(816,502,cx,'a',4);
  for(let j=0;j<26;j++)dot(816+296*j/25,502,2.6,j<p.num?'b':'u');
  dot(cx,502,9,'c','b',3);dot(cx,502,3,'b')
 }
 // 计算题按题干的时点、费用与限制条件绘制，数值不随动画改变。
 function chart(q){
  const bars=(title,unit,...rows)=>({title,rows,unit});
  const nums=(title,unit,s,vs)=>bars(title,unit,...s.split('/').map((l,i)=>[l,vs[i]]));
  const matrix=(title,rows,cols,ab,cd,cells,legend)=>({title,rows:rows.split('/'),cols:cols.split('/'),ab,cd,cells,legend});
  const path=(title,rows,unit='天')=>({...bars(title,unit,...rows),path:true});
  switch(q.i){
   case 35:return nums('只比机器速度会漏掉等待','秒','扫码/等人',[2,2700]);
   case 38:return nums('从接报起算的两只钟','分','接单/恢复',[2,15]);
   case 66:return nums('每日未结单数的下界','张','目标上限/实际至少',[5,10]);
   case 74:return nums('全程净增 3 分钟','分','扫码省时/下游新增',[2,5]);
   case 83:return nums('明年有无项目对照','万','不建/建成/增量',[55,70,15]);
   case 85:return nums('三地同时称重','台','已批/至少需要',[2,3]);
   case 99:return nums('从愿望清单到范围','条','愿望/入选/其余',[40,25,15]);
   case 105:return nums('未批准的额外工作','时','第一周/第二周/第三周',[2,5,9]);
   case 109:return nums('超过 22 天才触发','天','基准/临界/预测',[20,22,23]);
   case 111:return path('上午 8 点起算 · 等待至开工',[['贴标',0],['SS＋2',2],['FS＋2',6]],'时');
   case 112:return nums('两种三点估算的结果','时','加权/等权',[6,7]);
   case 113:return path('总工期由 9 天变为 8 天',[['原 A B D',9],['新 A B D',7],['经 A C D',8]]);
   case 114:return nums('第六天的剩余工作量','点','理想/实际/差额',[8,13,5]);
   case 115:return nums('三年总费用','万','甲方案/乙方案',[17,13]);
   case 116:return nums('按是否可改变分开','万','已沉没/继续需付',[6,18]);
   case 117:return path('两个时点相差 3 天',[['ES',9],['AT',12]]);
   case 120:return nums('一次出车，八校安装','元','固定费/安装费/合计',[1200,2400,3600]);
   case 121:return nums('应急 6 万，管理 4 万','万','工作估算/成本基准/总预算',[90,96,100]);
   case 122:return nums('对比完工预测的假设','万','完工预算/按预算做/延续现状',[120,132,150]);
   case 128:return nums('缺陷造成的费用','万','内部失败/外部失败/合计',[3,4,7]);
   case 130:return nums('样本超过控制上限','毫米','控制上限/实测/规格上限',[4.5,5,6]);
   case 135:return nums('峰值看同时占用','台','前段/三校同时/后段',[2,6,2]);
   case 139:return nums('逐支核对探头','支','计划/已还/未还',[6,4,2]);
   case 146:return nums('新增 2×5＋1 条','条','原有/现在/新增',[10,21,11]);
   case 148:return nums('行动率为 60%','人','收到指令/改变路线/未改路线',[10,6,4]);
   case 152:return nums('直接损失与间接损失','元','设备重置/停工窝工',[20000,8000]);
   case 158:return nums('求期望后只扣一次租金','万','期望节省/租金/净节省',[14,6,8]);
   case 161:return nums('风险缓冲差 1 天','天','剩余储备/仍需缓冲',[3,4]);
   case 166:return nums('同为十台 · 计入启动费','万','自制/外购',[7,4]);
   case 169:return nums('单价乘实耗','元','工时/材料/本次结算',[2000,400,2400]);
   case 183:return nums('减少重复，保留必要核验','分','重复抄写/留存核验',[3,1]);
   case 201:return nums('首月少跑的车次','趟','月目标/已实现/缺口',[40,10,30]);
   case 206:return nums('净收益除以总成本','万','成本/节约/净收益',[12,18,6]);
   case 211:return nums('同口径核对两个上限','%','组织上限/他校均值/新校上限',[5,4,2]);
   case 213:return nums('预测晚 4 天，超容限','天','容许晚/预计晚',[2,4]);
   case 214:return nums('每年乘 1.1','万','期初/一年末/两年末',[10,11,12.1]);
   case 215:return nums('两笔 6.05 万折回期初','万','一期现值/二期现值/净现值',[5.5,5,.5]);
   case 216:return {title:'两条约束的公共可行域',graph:'xy'};
   case 217:return matrix('运价表 · 元','甲/乙','东/西',[1,2],[2,9],[1,2],'2＋2 ＜ 1＋9');
   case 218:return matrix('总工时 · 分钟','甲/乙','扫码/复核',[2,3],[4,9],[1,2],'3＋4 ＜ 2＋9');
   case 219:return matrix('费用分段算 · 元','经甲/经乙','前段/余程最小',[2,7],[4,3],[2,3],'经乙　4＋3＝7');
   case 220:return {title:'逐段更新到校距离 · 公里',graph:'net'};
   case 221:return matrix('甲的收益 · 找鞍点','行一/行二','列一/列二',[4,2],[3,1],[1],'第一行最小 · 第二列最大');
   case 222:return matrix('悔值表 · 万元','甲/乙','晴/雨',[0,6],[4,0],[1,2],'比较最坏悔值　4 ＜ 6');
   case 231:return nums('计时起点不同，暂不排名','分','东校入门/西校卸完',[12,8]);
   default:return null
  }
 }
function graph(q,w,age,ops){
  // 460 × 260，原点由调用处平移。
  const {tx,mid,right,text,dot,path,rule,r}=tools(ops),cx=230;
  r(0,0,460,260,'c','l',10);
  if(!w){
   const keys=['AB'[1-q.place],'AB'[q.place]],hi=age>=.3;
   mid(230,37,'两条记录分别说明了什么？',27,'d',410,500);
   for(let j=0;j<2;j++){
    const y=102+80*j,h=j===1&&hi;
    r(19,y-35,422,70,h?'m':'x',h?'a':'',8);
    dot(54,y,20,h?'b':'l');mid(54,y,keys[j],24,h?'r':'i',32);
    tx(94,y,q.swap[j],27,h?'i':'d',232,'start',h?700:500);
    right(422,y,j?'关键':'次要',24,h?'b':'d',72,h?700:500)
   }
   rule(26,237,432,'l',3);
   const x=26+ease((age-.1)/.8)*406;
   if(x>26)rule(26,237,x,'a',4);
   return
  }
  mid(230,35,w.title,27,'i',410,700);
  if(w.graph==='xy'){
   const X=a=>80+a*71,Y=b=>218-b*36;
   const mark=(a,b,c='b',v=5)=>dot(X(a),Y(b),v,c);
   path([[X(0),Y(4.15)],[X(0),Y(0)],[X(4.68),Y(0)]],'u',3);
   const p=[[0,0],[0,3.5],[3,2],[4,0],[0,0]];
   for(let j=0;j<=7;j++){
    const y=j/2;rule(X(0),Y(y),X(Math.min((8-y)/2,7-2*y)),'y',5)
   }
   path(p.map(([a,b])=>[X(a),Y(b)]),'a',3);
   path([[X(2),Y(4)],[X(4),Y(0)]],'b',2);
   path([[X(0),Y(3.5)],[X(4.5),Y(1.25)]],'d',2);
   mid(75,65,'y',23,'d');mid(428,Y(0),'x',23,'d');
   for(const [a,b]of p)mark(a,b);
   mid(80,238,'0',23,'d');mid(X(4),239,'4',23,'d');
   mid(47,Y(3.5),'3.5',23,'d');
   if(age>.33){
    mark(3,2,'b',8);
    path([[X(3),Y(2)],[X(3),Y(0)]],'b',2,5);
    path([[X(0),Y(2)],[X(3),Y(2)]],'b',2,5);
    mid(180,179,'(3, 2)',27,'i',160);
    if(age>.56)tx(332,83,'23 元',27,'b',109,'start',700)
   }
   return
  }
  if(w.graph==='net'){
   const points=[[57,142],[222,85],[222,207],[399,142]];
   // 顺序为果园、甲、乙、学校。
   for(let [a,b,x,y,v,step]of [[0,1,122,83,6,4],[0,2,125,206,2,.08],[2,1,195,145,1,.27],[1,3,327,85,2,.55],[2,3,325,207,6,4]]){
    const p=points[a],q=points[b],dx=q[0]-p[0],dy=q[1]-p[1],k=28/Math.hypot(dx,dy);
    const color=age>=step?'b':'u';
    const h=[q[0]-k*dx,q[1]-k*dy];
    path([p,h],color,age>=step?4:2);
    path([[-.45,.2],[0,0],[-.45,-.2]].map(([u,v])=>[h[0]+k*(u*dx-v*dy),h[1]+k*(u*dy+v*dx)]),color,3);
    mid(x,y,String(v),25,age>=step?'b':'d',39)
   }
   points.forEach(([x,y],i)=>{dot(x,y,26,'m','a',2);mid(x,y,'园甲乙校'[i],24,'i',44)});
   mid(315,146,age>.55?'5 公里':'',23,'b',91);
   return
  }
  if(w.cols){
   w.cols.forEach((s,i)=>mid(187+147*i,79,s,24,'d',139,500));
   w.rows.forEach((s,j)=>{
    mid(66,122+51*j,s,24,'d',95);
    (j?w.cd:w.ab).forEach((v,i)=>{
     const x=187+147*i,y=123+51*j,hi=w.cells.includes(2*j+i)&&age>=.23+i*.09+j*.12;
     r(x-68,y-23,136,46,hi?'m':'x',hi?'a':'',7);
     mid(x,y,String(v),28,hi?'b':'i',132)
    })
   });
   if(age>=.57)mid(230,228,w.legend,24,'b',420);
   return
  }
  const max=Math.max(...w.rows.map(a=>a[1]));
  const count=w.rows.length;
  w.rows.forEach(([k,num],j)=>{
   const y=count===2?104+81*j:92+61*j,rise=ease((age*1.5-j*.22)/.82),x0=143;
   tx(21,y,k,24,'d',115);
   r(x0,y-8,185,16,'l','',4);
   const len=num?Math.max(2,185*num/max):0;
   if(q.i===113){
    const t=j===0?[2,6,1]:j===1?[2,4,1]:[2,5,1];
    let left=0;
    t.forEach((v,k)=>{
     const part=v*185/max;
     const w=Math.min(part,len*rise-left);
     if(w>2)r(x0+left,y-10,w-1.4,20,k===1?(j===2?'i':'b'):'a','',2);
     left+=part
    })
   }else if(rise*len>=1)r(x0,y-8,len*rise,16,j===count-1?'b':'a','',4);
   else if(!len)dot(x0,y,6,'b');
   right(439,y,num+' '+w.unit,25,'i',105,700)
  })
 }
 function inside(ops,x=55,y=306){
  return ops.map(([a,...v])=>{
   if(a==='l')v[0]=v[0].map(([p,q])=>[p+x,q+y]);else{v[0]+=x;v[1]+=y}
   return [a,...v]
  })
 }
 function diagram(q){
  const a=[];graph(q,chart(q),1,a);
  return svgFor(a,q.name+'　'+q.swap[0]+'　'+q.swap[1]).replace('0 0 1280 720','0 0 460 260').replace('width="1280" height="720"','width="460" height="260"')
 }
 function scene(film,frame,opts={}){
  const {p,scenes}=film,f=Math.max(0,Math.min(film.ff-1,Math.floor(frame))),o=at(film,f);
  const {q,t,idx,key,start,stop,pane}=o;
  const u=f-start,rate=u/Math.max(1,stop-1-start),clock=opts.clock??f;
  const subtitle=opts.hideSub?'':caption(o,clock),ops=[],{dot,tx,mid,right,r,rule,path,dial,text}=tools(ops,p,o);
  const intro=pane===0,ask=pane===1,reply=pane===3,show=f>=t[1],active=ask&&show?2:pane;
  r(0,0,1280,720,'x','',0);
  for(let i=2;i>=0;i--){
   const y=33+8*i;
   for(let k=0;k<8;k++)rule(75-2.14*(k+1),y+k,75+2.14*(k+1),['i','b','a'][i],2.8);
   for(let k=0;k<7;k++)rule(75-2.14*(7-k),y+k+8,75+2.14*(7-k),['i','b','a'][i],2.8)
  }
  tx(111,48,'知序',26,'i',79,'start',700);path([[188,34],[188,62]]);
  tx(214,48,'考纲跟学    ·    一箱鲜桃进校园',25,'d',444);
  right(1225,48,p.section+'    '+p.name,25,'d',525);
  rule(55,86,1225);
  r(55,111,111,50,'m','',8);mid(110,136,q?q.anchor:p.id,26,'b',92);
  const name=intro?p.title:ask?q.name:reply?q.scope+'    '+q.topic:show?'参考要点':'合上书说一遍';
  tx(192,135,name,reply?34:39,'i',reply?805:772,'start',700);
  let side=intro?'虚构项目练习':ask?pn(q.j)+'  /  '+pn(p.qs.length):reply?solve(q):show?'本节小结':'闭卷复述';
  right(1225,136,side,reply?28:26,reply?'b':'d',219,reply?700:500);
  let note='';
  if(intro){
   text(55,306,p.lead,35,615,246,'i',true,29);
   tx(55,481,p.frame.replaceAll('→','  →  '),29,'b',615,'start',700);
   tx(55,536,p.qs.length+' 个考点    ·    先判断，再找证据',25,'d',622);
   orchard(ops,p,opts.reduced?1:rate);
   note='每题记下一个判断和一个字母。片中项目和数据均为练习设定。'
  }else if(ask){
   if(!show){
    tx(55,211,'现场记录',25,'b',300,'start',700);
    text(55,308,q.setup,35,1170,148,'i',false,29);
    r(55,407,1170,151,'m','',12);
    tx(86,483,'判断',29,'b',114,'start',700);
    text(219,483,q.claim,34,974,120,'i',true,27);
    note='这句话成立吗？先想好你会引用哪条事实，再看两条记录。'
   }else{
    text(55,233,q.claim,34,1170,111,'i',true,27);
    picks(q).forEach((v,i)=>{
     const y=353+139*i;
     r(55,y-57,1170,119,'c','l',10);
     dial(111,y,'AB'[i]);
     text(170,y,v,32,1020,100,'i',false,26)
    });
    const s=Math.ceil((stop-f)/12);
    note=f>=t[2]?'还有 '+s+' 秒　·　你的判断是什么？哪条记录最有说服力？':'选出最能支持你判断的记录。你不赞同时，就找能反驳这句话的记录。'
   }
  }else if(reply){
   r(55,183,1170,104,'m','',11);
   tx(81,234,'关键证据',27,'b',158,'start',700);
   text(249,234,q.proof,32,938,91,'i',true,26);
   const a=[],g=chart(q);
   graph(q,g,opts.reduced?1:lin(u/Math.min(103,stop-start-15)),a);
   ops.push(...inside(a));
   tx(551,332,word(q),30,'b',653,'start',700);
   text(551,469,clean(q.why),30,673,196,'i',false,25,'start',1.39);
   note=o.length?'换个条件再试一次。讲义里有一道追问。':'静音板书　·　试着只看关键证据，复述判断依据。'
  }else{
   if(!show){
    tx(55,214,'凭记忆回答',27,'b',411,'start',700);
    text(55,326,p.prompt,41,1157,152,'i',true,32);
    rule(55,442,1225);
    tx(55,503,p.frame.replaceAll('→','   →   '),33,'b',1170);
    note='先说结论，再给依据。用一句话说明什么条件会改变结论。'
   }else{
    tx(55,211,p.prompt,28,'b',1167,'start',700);
    text(55,325,p.answer,35,1170,152,'i',false,29);
    r(55,416,1170,139,'m','',10);
    tx(83,486,p.num===26?'全程回望':'接着想',28,'b',186,'start',700);
    text(276,486,p.next,31,903,118,'i',true,28);
    note='复述要点可用自己的话表达。回到讲义，核对相关考点和选项。'
   }
  }
  rule(55,581,1225);
  if(subtitle)mid(640,617,subtitle,34,'i',1167,500);
  else if(note&&(!o.length||clock-start>=9+o.length*12))tx(55,617,note,27,'d',1168);
  panes.forEach((s,j)=>{
   const x=55+152*j;
   if(active===j)dot(x+6,674,6);
   tx(x+23,674,s,24,active===j?'b':'d',119,'start',active===j?700:500)
  });
  const pg=q&&reply?(q.page?'教材第 '+q.page+' 页':'大纲补充'):q?'考纲 '+q.scope:p.section;
  right(1225,674,pg+'     '+pn(idx+1)+' / '+pn(scenes.length),23,'d',373);
  rule(55,705,1225,'l',4);
  if(rate)rule(55,705,55+rate*1170,'a',4);
  return ops
 }
 function svg(m,f,opts){
  const ops=scene(m,f,opts),title=ops.filter(o=>o[0]==='t').map(o=>o[3]).join('，');
  return svgFor(ops,title)
 }
 function frames(m,o){
  const ticks=new Set(),{key,t,start,stop,subs,pane}=o;
  for(const x of t)if(x<stop)ticks.add(x);
  for(let a=start;a<stop;a+=pane===0?2:pane===3&&a-start<110?4:10)ticks.add(a);
  for(const sub of subs)for(const tm of sub.slice(0,2))ticks.add(start+6+Math.ceil(tm*12-1e-7));
  for(const tm of [start+6,start+9+Math.ceil(o.length*12)])if(tm<stop)ticks.add(tm);
  if(pane===1)for(let a=stop-12;a>=t[2];a-=12)ticks.add(a);
  ticks.add(stop-1);return [...ticks].sort((a,b)=>a-b)
 }
 return {tools,wrap,toMovie,frames,at,caption,svg,scene,chart,word,picks,solve,diagram,colors,width,panes}
})();
