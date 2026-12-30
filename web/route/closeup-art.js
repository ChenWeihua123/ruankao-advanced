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
  // 第619页，在非负象限先切去右上角，再把目标等值线向上推到最后一个接触点。
  function linear(p,j,rows){
    const ax=x=>-189+45*x,ay=y=>40-43*y;
    const cut=j?1:span(p,.18,.57),a=3-2*cut,b=4-2*cut;
    group(0,0,1,0,1,1,'feasible-set');
    R(ax(0),ay(4),135,172,0,peach);
    api.poly([ax(0),ay(0),ax(3),ay(0),ax(3),ay(b),ax(a),ay(4),ax(0),ay(4)],leaf);
    for(const x of [1,2,3]){
      rod(ax(x),ay(0),ax(x),ay(4),2,white);
      txt(x,ax(x),57,22,navy)
    }
    for(const y of [1,2,3,4]){
      rod(ax(0),ay(y),ax(3),ay(y),2,white);
      txt(y,ax(0)-18,ay(y),22,navy)
    }
    rod(ax(0),ay(0),ax(3.5),ay(0),4,deep);
    rod(ax(0),ay(0),ax(0),ay(4.4),4,deep);
    txt('0',ax(0)-16,56,22,navy);
    txt('x',ax(3.63),ay(0),24,navy);txt('y',ax(0)-32,ay(4.36),23,navy);
    rod(ax(0),ay(4),ax(a),ay(4),5,sea);
    rod(ax(3),ay(0),ax(3),ay(b),5,sea);
    if(cut>.001)rod(ax(a),ay(4),ax(3),ay(b),6,sea);
    if(j){
      const z=mix(2.2,13,span(p,.05,.61)),x1=max(0,z-13.2),x2=min(z,3.52);
      rod(ax(x1),ay((z-x1)/3),ax(x2),ay((z-x2)/3),6,plum);
      pop(ax(1),ay(4),span(p,.55,.67),()=>{C(0,0,12,white);C(0,0,9,red)})
    }
    const notes=j?['x ＋ 3y','(1，4)','最大值 13']:rows;
    notes.forEach((s,i)=>pop(110,-105+i*66,span(p,.04+.19*i,.21+.19*i),()=>box(0,0,234,56,s,i===2?leaf:i===1?lilac:sky,i===2?sea:i===1?plum:deep,29)));
    end()
  }
  // 第620页。甲乙连接一二馆，丙连接三四馆。补在乙三保持六个基格独立。
  function transport(p){
    for(let c=0;c<4;c++)txt(['一','二','三','四'][c],-105+c*84,-135,25,steel);
    for(const [r,basis]of [[1,1,0,0],[0,1,0,0],[0,0,1,1]].entries()){
      const y=-84+r*56;txt('甲乙丙'[r],-189,y,30,navy);
      for(const [c,v]of basis.entries()){
        const x=-105+c*84,fill=r===1&&c===2;
        R(x-38,y-24,76,48,13,pale);
        if(v)pop(x,y,span(p,.04+r*.07+c*.025,.23+r*.07+c*.025),()=>box(0,0,76,48,'正',leaf,sea,26));
        if(fill)pop(x,y,span(p,.43,.63),()=>box(0,0,76,48,'0',mango,deep,31))
      }
    }
  }
  // 第622–624页，共用同一个四阶例子。从原表减行最小值，寻找独立零，覆盖、调整，再回原表计价。
  const baseCost=[[4,6,8,7],[6,9,11,8],[9,7,7,10],[12,9,13,9]];
  function assign(p,page,j){
    const phase=(page-622)*3+j;
    const cover=phase>=5&&phase<=7,partial=phase===4,final=phase===8;
    const note=[
      ['原始表','行是人','列是任务'],['逐行减','4、6','7、9'],['已少 26','列最小值','都是零'],
      ['六个零','前两人','争同一列'],['只选三个','第二人','还没匹配'],['最少三线','第三四行','和第一列'],
      ['找最小数','未覆盖区','最小为 2'],['未盖减 2','单线不变','交叉加 2'],['回到原表','6＋6＋7＋9','最小 28']
    ][phase];
    group(0,0,1,0,1,1,'assignment-'+phase);
    for(const [r,row]of baseCost.entries()){
      for(const [c,cost]of row.entries()){
        const x=-203+63*c,y=-124+51*r,both=c===0&&r>=2,bare=c>0&&r<2;
        const change=phase===7&&p>.27+.04*r+.035*c;
        const reduced=cost-min(...row);
        const n=phase===0||final||phase===1&&p<r*.12+.13?cost:
          reduced+(!change?0:both?2:bare?-2:0);
        const marked=partial?p>.07+r*.12&&[0,-1,2,3][r]===c:(final?p>.06+r*.115:phase===7&&p>.49+r*.06)?[1,0,2,3][r]===c:false;
        const zero=n===0&&p>.06+.05*(r+c);
        const bg=marked?sea:phase===6&&bare&&n===2?mango:change&&both?peach:zero?leaf:cover&&bare?lilac:sky;
        R(x-28,y-22,56,44,12,bg);
        if(cover){
          // 两个色带交叠处就是要加回最小数的格，数字留在色带之上。
          const k=span(p,.025,.40)*(phase===7?1-span(p,.46,.59):1);
          if(k>.001&&(r>=2||c===0)){
            group(x,y,1,0,1,k*(both?.43:.21));
            R(-28,-22,56,44,12,mango);end()
          }
        }
        txt(n,x,y-2,31,marked?white:change&&both?red:zero?sea:deep,true,46)
      }
    }
    if(cover){
      const k=span(p,.025,.40)*(phase===7?1-span(p,.46,.59):1);
      if(k>.003){
        // 线移到格侧，覆盖关系可见，数字完整保留。
        rod(-222,-147,-222,mix(-147,52,k),6,orange);
        for(const y of [-39,12])rod(-231,y,mix(-231,14,k),y,5,orange)
      }
    }
    for(const [i,s]of note.entries())pop(126,-115+64*i,span(p,.03+.18*i,.20+.18*i),()=>box(0,0,195,55,s,i===2?leaf:i===1?lilac:pale,i===2?sea:i===1?plum:deep,30));
    end()
  }
  // 共享聚合与组合都把菱形放在整体一端。重放时先看结构，再看生命周期。
  function ownership(p,j){
    const k=span(p,.09,.36),x=-57;
    group(0,0,1,0,1,1,'uml-whole');
    for(const [i,t]of (j?['预约单','专属明细']:['值班小组','馆员']).entries()){
      const a=i?150:-150;
      txt(i?'部分':'整体',a,-128,27,steel);
      pop(a,-67,span(p,i*.12,i*.12+.15),()=>box(0,0,150,67,t,i?leaf:sky,i?sea:deep,30))
    }
    if(k>.002){
      rod(x+17,-67,mix(x+17,78,k),-67,6,deep);
      group(x,-67,k);
      api.poly([-21,0,0,-16,21,0,0,16],deep);
      if(!j)api.poly([-13,0,0,-9,13,0,0,9],white);
      end()
    }
    pop(0,26,span(p,.31,.59),()=>{
      box(-121,0,195,56,j?'预约单销毁':'小组解散',peach,red,29);
      flow(-15,0,16,0,1,steel);
      box(121,0,195,56,j?'明细也销毁':'馆员仍存在',j?peach:lake,j?red:sea,29)
    });
    end()
  }
  // 归一化示意，和下方的阶段边界共用横轴，不将投入强度画成累计成本。
  function lifecycle(p,j){
    const k=span(p,.03,.64);
    group(0,0,1,0,1,1,'lifecycle-curves');
    const labels=j===1?[['人力与成本投入强度',deep]]:[['风险与不确定性',sea],['变更代价',red]];
    for(const [i,[s,col]]of labels.entries()){
      const x=labels.length===1?0:i?122:-107;
      R(x-100,-151,200,41,12,i?peach:j===1?sky:lake);
      txt(s,x,-132,26,col,true,190)
    }
    const ax=t=>-207+t*414,ay=v=>18-v*114;
    for(const t of [.25,.5,.75])rod(ax(t),-98,ax(t),20,3,pale);
    rod(-209,21,210,21,5,slate);
    const values=j===1?[
      [u=>.11+.79*(1-Math.pow(1-min(1,u/.68),1.1))**2*(1-Math.pow(max(0,u-.68)/.32,1.7)),blue]
    ]:[[u=>.11+.83*(1-u)**1.66,sea],[u=>.09+.85*u**2.2,red]];
    for(const [f,col]of values){
      const pts=Array.from({length:41},(_,i)=>[ax(k*i/40),ay(f(k*i/40))]);
      if(j===1)api.poly([ax(0),17,...pts.flat(),ax(k),17],sky);
      // 分段折线的法向偏移成带，保持线宽，避免每帧数十次旋转。
      if(k>.002){
        const band=side=>pts.flatMap(([x,y],i)=>{
          const [a,b]=pts[max(i-1,0)],[c,d]=pts[min(i+1,40)],h=4*side/max(.001,Math.hypot(c-a,d-b));
          return [x-(d-b)*h,y+(c-a)*h]
        });
        const a=band(1),b=band(-1),strip=[...a];for(let i=b.length-2;i>=0;i-=2)strip.push(b[i],b[i+1]);
        api.poly(strip,col);
        C(ax(k),ay(f(k)),10,col);C(ax(k),ay(f(k)),5,white)
      }
    }
    ['启动','准备','执行','结束'].forEach((s,i)=>txt(s,ax((i+.5)/4),46,25,navy));
    end()
  }
  function dependency(p,j){
    // 甲的开始端约束乙的完成端，乙可能先开工，也可以晚于最早时点结束。
    group(0,0,1,0,1,1,'sf-endpoints');
    const extra=j===2?76*span(p,.32,.62):0;
    box(123,-80,179,52,'甲 · 新馆',sky,deep,30);
    box(-96+extra*.5,27,260+extra,52,'乙 · 临时点',leaf,sea,30);
    C(34,-80,9,blue);C(34+extra,27,9,sea);
    rod(34,-144,34,57,3,deep);
    R(-152,-152,160,48,10,pale);txt('九点开始',-72,-130,27,deep);
    flow(34,-72,34,10,span(p,.11,.40),blue);
    txt('S',2,-78,26,deep);txt('F',63+extra,26,26,sea);
    if(extra>5)pop(125,-26,span(p,.38,.68),()=>txt('十点结束',0,0,26,sea));
    end()
  }
  function offsetBars(p,j){
    const at=t=>-194+43*(t-5),base=at(10),anchor=j===0?10:j===1?8:12;
    const k=span(p,.08,.41),late=j===2?span(p,.39,.65):0;
    const start=mix(base,at(anchor),k)+43*late;
    group(0,0,1,0,1,1,'fs-offset');
    for(const t of [6,8,10,12,13,14]){
      const x=at(t);
      rod(x,-105,x,34,3,t===10?steel:slate);
      txt(t,x,-132,25,t===10?deep:navy)
    }
    R(at(5),-101,215,51,13,sky);
    txt('甲到时点十',at(7.5),-77,26,deep);
    if(j===2){
      rod(at(13),-95,at(13),36,5,plum);
      pop(129,-75,late,()=>box(0,0,165,41,'场地 13',lilac,plum,24))
    }
    C(base,-75,10,blue);
    if(j&&k>.002)flow(base,-32,at(anchor),-32,k,j===1?sea:red);
    box(-153,10,129,51,['FS ＋ 0','FS − 2','FS ＋ 2'][j],j===2?peach:lake,j===2?red:sea,26);
    rod(start,-9,start,28,8,sea);C(start,10,11,sea);
    const s=j===2&&late<.52?'逻辑起点 12':'乙最早开始 '+(j===2?13:anchor);
    pop(min(122,start+25),49,span(p,.19,.4),()=>txt(s,0,0,26,deep,true,202));
    end()
  }
  function spans(p,j){
    // 统一横轴，早方案 2–5，晚方案 4–7。
    const x=t=>-208+50*t;
    for(let t=2;t<=7;t++){
      rod(x(t),-98,x(t),28,3,t===2||t===7?slate:pale);
      txt(t,x(t),-130,27,navy)
    }
    const bar=(t,y,back)=>{
      const width=150*span(p,back?.055:.02,back?.47:.41),left=back?x(t+3)-width:x(t);
      if(width>.5)R(left,y-26,width,52,14,back?leaf:sky);
      pop(x(t+1.5),y,span(p,.34,.52),()=>txt(t+' 到 '+(t+3),0,0,27,back?sea:deep));
      txt(back?'最迟':'最早',-170,y,26,navy)
    };
    if(j!==1)bar(2,-70,false);
    if(j)bar(4,11,true);
    if(j===1)pop(0,-70,span(p,.15,.37),()=>txt('从 7 倒推 3 天',0,0,28,sea));
    if(!j)pop(0,11,span(p,.15,.37),()=>txt('从 2 顺推 3 天',0,0,28,deep));
    if(j===2)flow(x(2),11,x(4)-10,11,span(p,.39,.63),orange)
  }
  function seven(p){
    group(0,0,1,0,1,1,'disconnected');
    const pts=Array.from({length:6},(_,i)=>[-93+107*Math.cos(i*Math.PI/3),-43+89*Math.sin(i*Math.PI/3)]);
    for(const [i,[x,y]]of pts.entries()){
      const [u,v]=pts[(i+1)%6],k=span(p,i*.071,.15+i*.071);
      if(k>.002)rod(x,y,mix(x,u,k),mix(y,v,k),10,blue)
    }
    for(const [i,[x,y]]of pts.entries()){
      C(x,y,22,deep);txt(i+1,x,y-1,25,white)
    }
    C(141,-74,28,peach);txt('7',141,-76,29,red);
    pop(139,5,span(p,.4,.62),()=>box(0,0,162,51,'仍然孤立',peach,red,27));
    end()
  }
  const colors={算:sea,网:deep,矩:plum,标:navy,对:navy,层:plum,比:navy,点:navy};
  return function(step,p,t,node,index){
    if(!step.drawing||t<node.at)return false;
    const [kind,...items]=step.drawing,page=Number(node.code.split('.')[1]);
    const result=kind==='网'?null:items.pop();
    group(0,0,1,0,1,1,'closeup-'+page+'-'+index);
    frameSheet();
    if(page===138&&index<2)ownership(p,index);
    else if(page===213&&index>0)lifecycle(p,index);
    else if(page===306)dependency(p,index);
    else if(page===307)spans(p,index);
    else if(page===309&&node.steps[0].drawing?.[0]==='算')offsetBars(p,index);
    else if(page===619&&index!==1)linear(p,index,items);
    else if(page===620&&index===1)transport(p);
    else if(page>=622&&page<=624)assign(p,page,index);
    else if(page===631&&index===1)seven(p);
    else switch(kind){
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
