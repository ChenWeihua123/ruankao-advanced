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
