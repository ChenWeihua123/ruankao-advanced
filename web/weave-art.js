'use strict';
/* 流动图书馆案例。网页动画与 MP4 图稿以每秒 12 格为统一时间基准。 */
const weaveArt=(()=>{
 const W=1280,H=720,scale=12,colNames=['输入','工具与技术','输出'],chartTitle={case:'情境判断',answer:'参考选择',view:'案例推演',chain:'过程路线',test:'回顾与复述'};
 const colors={x:'#111a29',c:'#1c283c',i:'#f7f9ff',d:'#b9c6dd',l:'#40516e',b:'#a6c8ff',r:'#101b30',a:'#638ed9',m:'#233b60',u:'#7184a2',y:'#304c74'};
 const units=c=>/^\s$/u.test(c)?.36:/[A-Z]/.test(c)?.76:/[A-Za-z0-9%.,+()/=]/.test(c)?.61:1.02;
 const width=t=>Array.from(t).reduce((a,b)=>a+units(b),0);
 const xml=t=>String(t).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'})[c]);
 const seq=n=>Array.from({length:n},(_,i)=>i),num=v=>Math.round(v*100)/100,panes=['提问','判断','推演','路线',...colNames,'复述'];
 const clean=s=>s.replace(/[【】]/g,''),parens=/[“（《【〈]/,punct=/^[。，、！？％”）》】〉]/;
 const pg=(p,q)=>p+(p===q?'':'–'+q);
 function split(s,z,w){
  const raw=s.match(/[A-Za-z0-9]+(?:[.,-][A-Za-z0-9]+)*(?:%|万?元)?|\s+|./gu)||[],tokens=[];
  let prefix='';
  for(const k of raw){
   if(parens.test(k)){prefix+=k;continue}
   if(tokens.length&&(!k.trim()||punct.test(k))){tokens[tokens.length-1]+=k;continue}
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
    const v=cost[j+1]+1+extra+Math.pow(1-w0/w,2)*(end?.93:1.55)+(end&&i>0&&w0<w*.23?.7:0);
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
 function wrap(s,z,w,h,sp,min){
  const id=[s,z,w,h,sp,min].join('|');
  if(fitCache.has(id))return fitCache.get(id);
  while(z>=min){
   const lines=split(s,z,w),lh=Math.round(z*sp);
   if((lines.length-1)*lh+z<h+1){
    const layout={lines,lh,z};
    if(fitCache.size>4200)fitCache.clear();
    fitCache.set(id,layout);return layout
   }
   z--
  }
  throw Error('Cannot fit '+s+' '+w+' '+h)
 }
 const lin=x=>Math.max(0,Math.min(1,x)),easing=x=>1-Math.pow(1-lin(x),3),pn=n=>String(n).padStart(2,'0');
 function toMovie([p,ff,voice,segments]){
  const cols=colNames.map((_,j)=>p.lines.filter(l=>l.id[4]==j+1));
  const anchors=p.anchors.map(([k,label],j)=>({label,line:cols[j][k-1]}));
  const options=p.idx?[p.no,p.yes]:[p.yes,p.no];
  const scenes=segments.map(([key,t,v,length,subs],idx)=>{
   const start=t[0],stop=t[t.length-1],l=p.lines[idx-4],col=l?+l.id[4]-1:-1;
   const title=l?l.title:chartTitle[key],pane=l?4+col:idx<4?idx:7;
   return {key,t,idx,v,length,subs,start,stop,l,col,title,pane,cap:subs.map(s=>s[2]).join('')}
  });
  const op=atlasArt.matrix[p.chapter-8].findIndex(group=>group.includes(p.num)),group=atlasArt.groups[op];
  return {p,ff,voice,scenes,anchors,options,cols,group,op,area:atlasArt.areas[p.chapter-8],seconds:ff/scale,file:'weave/p'+p.num}
 }
 function caption(o,f){
  const u=f-o.start-6;
  if(u<0||!o.subs.length)return '';
  return o.subs.find(r=>r[0]*12<=u+1e-7&&r[1]*12>u+1e-7)?.[2]||''
 }
 function at(film,f){
  const rows=film.scenes;
  let a=0,b=rows.length;
  while(a+1<b){const k=(a+b)>>1;if(rows[k].start<=f)a=k;else b=k}
  return rows[a]
 }

 function scene(film,frame,opts={}){
  const {p,scenes,options,group,area,cols,anchors}=film;
  const f=Math.max(0,Math.min(film.ff-1,Math.floor(frame))),o=at(film,f),{l,t,idx,col,key,start,stop,pane}=o;
  const progress=(f-start)/Math.max(1,stop-1-start),u=f-start,secs=Math.ceil((stop-f)/12),subtitle=opts.hideSub?'':caption(o,opts.clock??f);
  const ops=[],add=(...cmd)=>ops.push(cmd);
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
   const {lines,lh,z:q}=wrap(s,z,w,h,sp,min);
   for(let k=0;k<lines.length;k++)tx(x,y+(k-(lines.length-1)*.5)*lh,lines[k],q,c,w,a,bold?700:500)
  };
  const dial=(x,y,n,c='b')=>{dot(x,y,22,'m',c,2);mid(x,y,n,25,c,37)};
  const intro=key==='case',chain=['chain','test'].includes(key);
  const reveal=!l||f>=t[1];
  // Shared masthead
  r(0,0,1280,720,'x','',0);
  for(let i=2;i>=0;i--){
   const y=33+8*i;
   for(let k=0;k<8;k++)rule(75-2.14*(k+1),y+k,75+2.14*(k+1),['i','b','a'][i],2.8);
   for(let k=0;k<7;k++)rule(75-2.14*(7-k),y+k+8,75+2.14*(7-k),['i','b','a'][i],2.8)
  }
  tx(111,48,'知序',26,'i',86,'start',700);path([[188,34],[188,62]]);
  tx(213,48,'过程拆解    ·    流动图书馆',25,'d',356);
  right(1225,48,'第 '+p.chapter+' 章    项目'+area+'管理    /    '+group+'过程组',24,'d',576);
  rule(55,86,1225);
  r(55,113,102,49,'m','',8);mid(106,137,p.section,25,'b',90);
  tx(183,137,p.name,36,'i',720,'start',700);
  const meta=l?(p.section+'.'+(col+1)+'    ·    第 '+pg(l.p,l.q)+' 页'):p.title;
  right(1225,137,meta,26,'d',408);
  let note='',extra='';
  if(intro){
   text(56,u<t[1]-start?337:249,p.decision,43,1160,124,'i',true,34);
   if(f<t[1]){
    rule(57,481,1224,'l',2);
    const a=lin(u/(t[1]-start-1));
    const w=48+1069*a;
    for(let i=0;i<4;i++)dot(70+380*i,481,6,a+1e-3>=i/3?'b':'u');
    const x=w+9,y=460;
    r(x,y-18,65,28,'m','b',6);r(x+42,y-11,16,12,'b','',2);
    for(let k=0;k<3;k++)r(x+8+k*10,y-12,6,12,'a','',1);
    for(const off of [14,50])dot(x+off,y+11,6,'x','b');
    note='带着情境读题，先想判断依据'
   }else{
    options.forEach((s,i)=>{
     const y=371+i*97;
     r(55,y-41,1170,82,'c','l',10);dial(106,y,String.fromCharCode(65+i));
     text(165,y,s,32,1028,71,'i',false,26)
    });
    note=f<t[2]?'选出更合适的处理办法，想一想另一项错在哪里':'可以暂停，先写下你的选择和理由';
    if(f>=t[2])extra='还剩  '+secs+' 秒'
   }
  }else if(key==='answer'){
   r(55,199,1170,94,'m','',10);
   dial(108,246,p.idx?'B':'A');
   text(164,246,p.yes,33,1020,75,'i',true,27);
   text(58,426,p.why,36,1159,210,'i',false,29);
   note='用自己的话说明另一种做法会带来什么问题'
  }

  else if(key==='view'){
   const [kind,headline,items]=p.figure,N=items.length,max=Math.max(1,...items.map(v=>v[2])),a=lin(.1+progress/.74);
   tx(55,228,headline,35,'i',1167,'start',700);
   const step=i=>lin(a*N-i);
   if(kind==='scale'){
    const inc=258/N;
    for(let i=0;i<N;i++){
     const [label,v,n]=items[i],y=286+inc*(i+.5),r0=step(i);
     tx(55,y,label,29,r0?'i':'d',228,'start',700);
     r(292,y-14,510,28,'c','l',4);
     if(r0>.01)r(292,y-14,510*(n/max)*easing(r0),28,i===N-1?'b':'a','',4);
     right(1224,y,r0>.17?v:'…',32,r0?'b':'u',385,700)
    }
    if(p.num===14||p.num===26){
     const ratio=p.num===14?5/6:.9,x=292+510*ratio;
     path([[x,284],[x,544]],'i',2,6)
    }
   }else if(kind==='sum'){
    const tot=items[N-1][2],sum=items.slice(0,-1).reduce((s,r)=>s+r[2],0);
    if(tot!==sum)throw Error(p.name);
    r(55,292,1170,37,'c','l',5);
    let s=0;
    for(let i=0;i<N-1;i++){
     if(items[i][2]&&step(i))r(55+s,292,1170*easing(step(i))*items[i][2]/tot,37,['a','b','y'][i],'x',3);
     s+=1170*items[i][2]/tot
    }
    let bw=(1170-53*(N-1))/N;
    for(let i=0;i<N;i++){
     let x=55+i*(bw+53),last=i===N-1;
     r(x,373,bw,142,last?'m':'c',step(i)?'a':'l',9);
     mid(x+bw/2,410,items[i][0],25,'d',bw-12,500);
     if(step(i)>.02)mid(x+bw/2,469,items[i][1],34,last?'i':'b',bw-14);
     if(i)mid(x-27,444,last?'＝':'＋',32,'d',45)
    }
   }else if(kind==='matrix'){
    const sep=N===4?2:1,span=Math.ceil(N/sep),bw=(1170-20*(span-1))/span,bh=sep===2?121:209;
    for(let i=0;i<N;i++){
     const z=step(i),x=55+i%span*(bw+20),y=(sep===1?301:277)+Math.floor(i/span)*(bh+16);
     r(x,y,bw,bh,z>.05?'m':'c',z>.05?'a':'l',10);
     tx(x+24,y+(sep===2?35:53),items[i][0],28,'d',bw-48);
     if(z>.04){
      const h=sep===2?y+83:y+130;
      text(x+24,h,items[i][1],35,bw-48,sep===2?53:108,'i',true,26)
     }
    }
   }else{
    const gap=kind==='fork'?48:38,bw=(1170-gap*(N-1))/N;
    if(kind==='fork'){
     path([[55+bw/2,324],[55+bw/2,278],[1225-bw/2,278],[1225-bw/2,324]],'a',3);
     dot(640,278,7,'b')
    }
    for(let i=0;i<N;i++){
     const [tag,val]=items[i],x=55+i*(bw+gap),cx=x+bw/2,h=kind==='fork'?324:303,z=step(i);
     if(i&&['split','chain','rank'].includes(kind)){
      rule(x-gap,402,x,'l',3);
      if(z>.01){rule(x-gap,402,x-gap+gap*z,'a',3);dot(x-gap+gap*z,402,4,'b')}
     }
     r(x,h,bw,195,z>.04?'m':'c',z>.04?'a':'l',9);
     if(kind==='set')dial(cx,h,pn(i+1));
     mid(cx,h+60,tag,30,z?'b':'d',bw-18,700);
     if(z>.04)text(cx,h+132,val,32,bw-38,98,'i',true,26,'middle',1.32)
    }
   }
   note='对照图示复述一次判断过程'
  }else if(chain){
   const test=key==='test',ready=!test||f>=t[1];
   tx(55,225,test?(ready?'核对这三个总表条目':'遮住术语，按线索说出三个总表条目'):'从这道题中，各选一个条目串起来',34,'i',1160,'start',700);
   const x0=55,w=365,gap=37.5;
   for(let i=0;i<3;i++){
    const x=x0+(gap+w)*i,a=anchors[i],z=test?(ready?1:0):lin(.24+progress*4-i);
    const lit=z>.03;
    if(i)rule(x-gap,402,x,lit?'a':'l',3);
    r(x,280,w,244,lit?'m':'c',lit?'a':'l',10);
    mid(x+w/2,328,colNames[i],26,'b',w-30);
    text(x+w/2,398,lit?a.line.title:'？',33,w-28,90,'i',true,24,'middle',1.28);
    rule(x+24,451,x+w-24,'l',1);
    mid(x+w/2,486,a.label,27,'d',w-20,500)
   }
   note=ready?'这是本题的一条处理思路，完整条目见三栏详解':'先说出术语，再解释为什么用它';
   if(!ready)extra='还剩  '+Math.ceil((t[1]-f)/12)+' 秒'
  }

  else {
   const k=+l.id.slice(6),num=colNames[col]+'    '+pn(k)+'  /  '+pn(cols[col].length);
   tx(55,212,num,25,'b',540,'start',700);
   right(1225,212,reveal?'核对条目和关键词':'只看线索，试着说出条目名称',25,'d',570);
   if(!reveal){
    text(56,347,l.hint,42,1155,151,'i',true,34);
    rule(56,482,1224,'l');rule(56,482,56+1168*lin(u/(t[1]-start-1)),'a',4);
    note='回想总表中，这条线索归入哪一项';
    extra='还剩  '+Math.ceil((t[1]-f)/12)+' 秒'
   }else{
    tx(55,269,l.hint,30,'d',1160);
    tx(55,335,l.title,39,'i',1160,'start',700);
    const tags=l.tags.join('、'),key=l.answer.match(/【(.+?)】/)[1];
    const count=width(tags);
    if(count>77){
     text(56,410,clean(l.answer),31,1162,83,'i',false,27);
     rule(55,468,1225,'l',1);
     text(56,524,tags,23,1164,93,'d',false,19,'start',1.22)
    }else if(count){
     text(56,420,clean(l.answer),32,1162,102,'i',false,27);
     rule(55,483,1225,'l',1);
     text(56,530,tags,26,1164,78,'d',false,21,'start',1.25)
    }else text(56,458,clean(l.answer),35,1162,152,'i',false,28);
    note='默写关键字    '+key;extra='表 '+p.table
   }
  }
  rule(55,576,1225);
  if(subtitle)mid(640,615,subtitle,34,'i',1168,500);
  else if(note&&(!o.length||(opts.clock??f)-start>=6+o.length*12+3)){
   tx(55,615,note,27,l&&reveal?'b':'d',947,'start',500);
   if(extra)right(1225,615,extra,25,'b',207)
  }
  panes.forEach((s,j)=>{
   let x=55+[0,114,228,342,497,617,820,976][j];
   if(pane===j)dot(x+6,674,6);
   tx(x+23,674,s,24,pane===j?'b':'d',151,'start',pane===j?700:500)
  });
  right(1225,674,pn(idx+1)+' / '+pn(scenes.length),23,'d',116);
  rule(55,705,1225,'l',4);
  if(progress)rule(55,705,55+1170*progress,'a',4);
  return ops
 }
 function svgFor(ops,title){
  const tone=v=>colors[v]||'none';
  let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+xml(title)+'">';
  for(const [kind,x,y,c,d,e,f,g,h]of ops){
   if(kind==='t')a+=`<text x="${num(x)}" y="${num(y+.35*d)}" font-size="${d}" fill="${tone(e)}" text-anchor="${f}" font-weight="${g}" style="white-space:pre">${xml(c)}</text>`;
   if(kind==='r')a+=`<rect x="${num(x)}" y="${num(y)}" width="${num(c)}" height="${num(d)}" rx="${g}" fill="${tone(e)}" stroke="${tone(f)}" stroke-width="${h}"/>`;
   if(kind==='l')a+=`<polyline points="${x.map(t=>t.map(num).join(',')).join(' ')}" fill="none" stroke="${tone(y)}" stroke-width="${c}" stroke-linecap="round" stroke-linejoin="round"${d?' stroke-dasharray="'+d+' '+d+'"':''}/>`;
   if(kind==='c')a+=`<circle cx="${num(x)}" cy="${num(y)}" r="${num(c)}" fill="${tone(d)}" stroke="${tone(e)}" stroke-width="${f}"/>`
  }
  return a+'</svg>'
 }
 function svg(m,f,opts){
  const ops=scene(m,f,opts),title=ops.filter(p=>p[0]==='t').map(p=>p[3]).join('，');
  return svgFor(ops,title)
 }
 function frames(m,o){
  const ticks=new Set();
  const {key,t,start,stop,subs}=o;
  for(const x of t)if(x<stop)ticks.add(x);
  if(['view','chain','case'].includes(key)){
   const t1=key==='case'?t[1]:stop;
   for(let a=start;a<t1;a+=3)ticks.add(a)
  }
  for(const sub of subs)for(const tm of sub.slice(0,2))ticks.add(start+6+Math.ceil(tm*12-1e-7));
  for(let a=start;a<stop;a+=9)ticks.add(a);
  for(let i=0;i<t.length-1;i++){
   if(!((o.l||o.key==='test')&&i===0||key==='case'&&i===2))continue;
   for(let a=t[i+1]-12;a>t[i];a-=12)ticks.add(a)
  }
  ticks.add(stop-1);
  return [...ticks].sort((a,b)=>a-b)
 }
 return {scene,toMovie,svg,svgFor,frames,caption,at,colors,W,H,panes,colNames,clean,width,wrap,pg}
})();
