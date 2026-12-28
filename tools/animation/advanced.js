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

