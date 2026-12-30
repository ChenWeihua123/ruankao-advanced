/* 细看。沿用小约的场景与镜头。只在靠近道具时展开数据，拉远后回到现场。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make;
  else root.CloseupArt=make
})(typeof window==='undefined'?globalThis:window,function(api){
  'use strict';
  const {R,C,group,end,rod,arrow,txt,tick,frameSheet,mix,span,spring,ink,deep,steel,blue,white,orange,pale}=api;
  const sea='#096959',leaf='#BCEBD5',lake='#DBF7E8',red='#983C27',peach='#FFE3CE',plum='#514177',
    slate='#BDD7E8',sky='#DDEFFB',navy='#20395A',lilac='#EBE7FF',mango='#FFCA71',aquamarine='#39AE9A';
  const {max,min}=Math;
  const x3=[-154,0,154];
  function box(x,y,w,h,text,bg=sky,fg=deep,size=30){
    R(x-w/2,y-h/2,w,h,min(15,h*.35),bg);txt(text,x,y-2,size,fg,true,w-16)
  }
  function pop(x,y,p,fn){
    if(p<.003)return;
    const k=.87+.13*spring(p);
    group(x,y+9*(1-p),k,0,k,p);fn();end()
  }
  function flow(x1,y1,x2,y2,p,col=blue){
    if(p<=0)return;
    arrow(x1,y1,x2,y2,7,col,p);
    if(p<1)C(mix(x1,x2,p),mix(y1,y2,p),8,mango)
  }
  function tally(rows,p){
    rows.forEach((v,i)=>{
      const [a,b]=v.split('/'),y=-111+i*69,k=span(p,.04+i*.154,.27+i*.154);
      box(-130,y,188,54,a,pale,deep,28);
      flow(-25,y,8,y,span(k,0,.85));
      pop(122,y,k,()=>box(0,0,204,54,b,i===2?leaf:sky,i===2?sea:navy,29))
    })
  }
  function timeline(rows,p){
    rod(-164,-26,164,-26,9,slate);
    const k=span(p,.02,.56),x=mix(-156,156,k);
    rod(-156,-26,x,-26,10,blue);
    rows.forEach((r,i)=>{
      const [time,what]=r.split('/'),x=x3[i];
      txt(time,x,-100,31,navy,true,138);
      rod(x,-62,x,-26,5,slate);
      C(x,-26,16,k+.03>=i/2?blue:slate);C(x,-26,7,white);
      pop(x,31,span(p,.02+i*.19,.18+i*.19),()=>box(0,0,143,56,what,i===2?leaf:sky,i===2?sea:ink,29))
    });
    C(x,-26,9,mango)
  }
  function equation(lines,p){
    lines.forEach((s,i)=>{
      const k=span(p,.04+i*.26,.24+i*.26);
      pop(0,-95+i*119,k,()=>box(0,0,441,81,s,i?lake:sky,i?sea:deep,36))
    });
    flow(0,-48,0,-23,span(p,.21,.32),sea)
  }
  function chain(items,p){
    x3.forEach((x,j)=>{
      if(j)flow(x-86,-37,x-65,-37,span(p,.17*j-.06,.17*j+.04));
      const k=span(p,j*.17,j*.17+.20);
      pop(x,-36,k,()=>{
        box(0,0,124,81,items[j],[sky,lilac,leaf][j],[navy,plum,sea][j],32);
        C(0,-69,22,[blue,plum,sea][j]);txt(j+1,0,-71,26,white)
      })
    });
    const y=40,k=span(p,.075,.58);
    R(-155,y-4,310,8,4,pale);
    if(k)R(-155,y-4,310*k,8,4,aquamarine);
    C(-155+310*k,y,10,sea)
  }
  function tier(type,items,p){
    items.forEach((s,i)=>{
      const k=span(p,i*.16,i*.16+.20),y=-114+i*73;
      if(type==='核'){
        const done=span(p,i*.16+.06,i*.16+.21);
        box(21,y,392,56,s,done>.52?lake:pale,deep,29);
        C(-198,y,20,done>.04?sea:slate);tick(-198,y,26,white,done)
      }else{
        const deck=type==='层',w=deck?min(443,358+i*41):436;
        if(!deck&&i)flow(0,y-49,0,y-24,span(p,i*.16-.07,i*.16+.05));
        pop(0,y,k,()=>box(0,0,w,deck?62:48,s,[sky,lilac,leaf][i],[deep,plum,sea][i],deck?31:29))
      }
    })
  }
  function branches(type,items,p){
    const fork=type==='叉',core=fork?items[0]:items[3],side=fork?items.slice(1):items.slice(0,3);
    const start=fork?-72:-80,finish=fork?-4:-13;
    for(const [i,x]of x3.entries()){
      const s=x*.34,k=span(p,.15+i*.083,.30+i*.083);
      flow(fork?s:x,start,fork?x:s,finish,k,i===1?blue:sea)
    }
    const head=()=>box(0,0,max(189,core.length*32+44),61,core,blue,white,31);
    pop(0,fork?-110:28,span(p,fork?0:.36,fork?.18:.57),head);
    side.forEach((s,i)=>{
      const a=(fork?.225:.03)+i*.08;
      pop(x3[i],fork?31:-117,span(p,a,a+.18),()=>box(0,0,144,61,s,[lake,sky,lilac][i],[sea,navy,plum][i],29))
    })
  }
  function quadrant(rows,p,page,index){
    for(const [i,s]of rows.entries()){
      const k=span(p,.125*i,.16+.125*i);
      const hi=page===632?(index===0?[1,2].includes(i):[0,3].includes(i)):
        page===636?(index===0?[0,3].includes(i):[1,2].includes(i)):
        page===621?[1,2].includes(i):false;
      const accents=page===621||page===632||page===636;
      const bg=accents?(hi?peach:sky):[sky,lake,lilac,peach][i];
      const fg=accents?(hi?red:navy):[navy,sea,plum,red][i];
      pop((i%2?1:-1)*112,i<2?-96:8,k,()=>box(0,0,213,90,s,bg,fg,s.length<3?42:32))
    }
  }
  function network(items,p,page,index){
    const links=items[4].split('/');
    // 两跳/三跳用同一平面位置，穿插中心点时把另外三点放在外侧。
    const chain=page===45||page===154||page===630,merge=page===323;
    const loc=chain?[[-127,-100],[127,-100],[-127,17],[127,17]]:
      merge?[[-150,-105],[-150,24],[2,-41],[159,-41]]:[[0,-40],[-151,-112],[151,-112],[0,46]];
    const dim=chain?162:merge?116:139;
    for(const [i,e]of links.entries()){
      const [a,b]=[...e].map(c=>c.charCodeAt(0)-65),[x,y]=loc[a],[u,v]=loc[b];
      const k=span(p,.045+i*.12,.28+i*.12);
      rod(x,y,u,v,9,slate);
      if(k>.003){const xx=mix(x,u,k),yy=mix(y,v,k);rod(x,y,xx,yy,10,aquamarine);C(xx,yy,10,orange)}
    }
    if(page===630){
      const k=span(p,.29,.61);
      for(const [x,y,s]of [[0,-101,2],[0,-43,3],[0,16,9],...(!index?[[-127,-43,4]]:[])]){
        pop(x,y,k,()=>box(0,0,44,42,s,s===4?peach:leaf,s===4?red:sea,26))
      }
    }
    loc.forEach(([x,y],i)=>{
      const d=links.some(e=>e.includes('ABCD'[i]));
      box(x,y,dim,52,items[i],i===0?blue:d?sky:pale,i===0?white:d?deep:steel,28)
    })
  }
  function bars(type,items,p){
    const pair=type==='标',values=items.slice(0,pair?2:3).map(r=>r.split('/'));
    const upper=pair?+items[2]:max(...values.map(e=>+e[1]));
    for(const [i,[s,val]]of values.entries()){
      const y=pair?-91+i*98:-112+i*70;
      const k=span(p,.145*i,.29+.145*i);
      box(-156,y,135,50,s,i===1?lake:sky,i===1?sea:deep,27);
      R(-76,y-13,217,26,13,pale);
      if(k>.01)R(-76,y-13,max(1,217*k*val/upper),26,13,[blue,aquamarine,plum][i]);
      pop(185,y,k,()=>txt(val,0,-1,32,navy,true,76))
    }
  }
  function dots(items,p){
    const [n,first,second]=items.map(Number);
    const cols=n<10?n:n===20?5:n<=100?10:15,lines=Math.ceil(n/cols);
    const dx=min(64,425/cols),dy=min(66,160/lines),r=min(22,dx*.37,dy*.39);
    const k=span(p,.02,.6),x0=-(cols-1)*dx/2,y0=-62-(lines-1)*dy/2;
    for(let i=0;i<n;i++){
      const g=span(k*n,i-.25,i+.65);
      const x=x0+i%cols*dx,y=y0+Math.floor(i/cols)*dy;
      C(x,y,r,slate);
      if(g>.003&&i<first+second)C(x,y,r*(.63+.37*spring(g)),i<first?sea:orange)
    }
    const list=[[sea,first],...(second?[[orange,second]]:[]),...(n>first+second?[[slate,n-first-second]]:[])];
    pop(0,48,span(p,.34,.59),()=>{
      for(const [i,[col,num]]of list.entries()){
        const x=(i-(list.length-1)/2)*132;
        C(x-27,0,11,col);txt(num,x+16,-1,29,ink,true,70)
      }
    })
  }
  const colors={算:sea,网:deep,矩:plum,标:navy,对:navy,层:plum,比:navy,点:navy};
  return function(step,p,t,node,index){
    if(!step.drawing||t<node.at)return false;
    const [kind,...items]=step.drawing,page=Number(node.code.split('.')[1]);
    const result=kind==='网'?null:items.pop();
    group(0,0,1,0,1,1,'closeup-'+page+'-'+index);
    frameSheet();
    switch(kind){
      case '对':tally(items,p);break;
      case '轴':timeline(items,p);break;
      case '算':equation(items,p);break;
      case '链':chain(items,p);break;
      case '序':case '层':case '核':tier(kind,items,p);break;
      case '叉':case '并':branches(kind,items,p);break;
      case '矩':quadrant(items,p,page,index);break;
      case '网':network(items,p,page,index);break;
      case '标':case '比':bars(kind,items,p);break;
      case '点':dots(items,p);break;
    }
    if(result)pop(0,107,span(p,.515,.70),()=>box(0,0,449,59,result,colors[kind]||deep,white,30));
    else{
      const connections={129:'三个服务台共用一座预约库',192:'一名技术员要兼顾三馆',237:'延期取书牵动三项工作',426:'沿协作关系找到受影响的人',447:'三个馆依赖同一家供应商',560:'沿配置关系追查变更影响',568:'加开服务也要核对关联合同',656:'跨馆交接需要全程协调'};
      const label=page===630?(index===0?'圈内最大边是 4':'保留 2 ＋ 3 ＋ 9 ＝ 14'):
        page===45?(index===0?'先看共同读过的书':'再沿着借阅关系找书'):
        page===323?'两条前置工作都要完成':page===154?'按次序恢复三份增量':connections[page]||'沿关系线查找关联对象';
      pop(0,110,span(p,.49,.65),()=>box(0,0,449,51,label,deep,white,29))
    }
    end();return true
  }
});
