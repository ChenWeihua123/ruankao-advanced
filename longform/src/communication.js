
// A pair contributes one undirected channel. In old–new counting, a final group of
// newcomer–newcomer edges is still missing. Draw it in a different colour.
function newChannels(){
 const t=secs,drill=part.c==='14.6',n=drill?2:3;
 const added=stepEase(t,drill?1.76:4.34,drill?2.94:5.69);
 const incoming=stepEase(t,drill?7.81:5.79,drill?10.84:8.62);
 const among=stepEase(t,drill?12.65:10.88,drill?13.71:12.59);
 const final=stepEase(t,drill?16.46:14.05,drill?19.43:15.75);
 const recap=stepEase(t,drill?21.68:16.4,drill?22.2:16.88);
 const shift=drill?0:stepEase(t,18.24,18.91);
 const network=t<(drill?30:18.49);
 const pull=stepEase(t,20.68,21.58),request=stepEase(t,22.94,24.39);
 landscape(network?0:1,chapterAge*9+97*shift);
 const a=n*6,inner=n*(n-1)/2,total=a+inner+15;
 const heading=!network?'同一份报告，谁先动手？':t<(drill?12.7:9.11)?'新来'+(n===2?'两':'三')+'人，多出几条渠道？':'新人之间也有沟通渠道';
 let note=t<(drill?7.9:5.72)?'假设两两都能直接沟通，每一对只算一条':among>.45?'新增渠道 ＝ 新老之间 ＋ 新人之间':'先把每个新人连到原有的六个人';
 if(final>.5)note='也可以用新总数减原来的渠道数';
 if(!network)note=t<20.68?'把消息主动发给接收方':'把资料放在共享区，有需要的人自己来取';
 setHeader(heading,note,network?'沟通渠道':'沟通方法');
 if(network){
  const positions=[];
  const x0=330,y0=368;
  for(let j=0;j<6;j++){
    const theta=(j*.3333333333+.1666666667)*PI;
    positions.push([x0+189*cos(theta),y0+154*sin(theta)]);
  }
  for(let j=0;j<n;j++)positions.push([670+(j===1&&n===3?90:0),232+268*j/(n-1)]);
  const existing=drill?1:stepEase(t,.11,2.33);
  box(52,173,776,399,29,'#ffffffcd');
  let drawn=[0,0,0];
  for(let i=0;i<n+6;i++){
   for(let j=i+1;j<n+6;j++){
     const group=j<6?0:i<6?1:2;
     const [u,max,ink]=[[existing,15,'#7f99bb'],[incoming,a,BLUE],[among,inner,'#c5482f']][group];
     const width=group===2?10:group===1?4:4;
     const f=clamp(max*u-drawn[group]++);
     if(f<=0)continue;
     const bright=group===0&&incoming>.5?.39:group===1&&among>.67?.56:1;
     alpha(bright,()=>trail(...positions[i],...positions[j],f,ink,width,false));
   }
  }
  for(let j=0;j<positions.length;j++){
    const [px,py]=positions[j],u=j>=6?added:1;
    if(u<=.02)continue;
    const hue=j<6?DEEP:inner&&among>.63?'#c05132':SEA;
    local(px,py,()=>{
       disk(0,0,36,W);
       disk(0,0,31,hue);
       ftext(j<6?String(j+1):'新'+(j-5),0,-1,22,W)
    },.81+.19*pop(u),0,u)
  }
  if(drill&&t<7.82)capsule('先自己数一数',1035,454,29,W,DEEP,314,19,58);
  else if(final>.45){
    const summary=(6+n)+' × '+(5+n)+' ÷ 2 ＝ '+total;
    capsule(summary,1036,396,29,DEEP,W,353,20,59);
    capsule(recap>.24?total+' − 15 ＝ '+(total-15)+' 条':'原来有 15 条',1036,505,31,W,SEA,343,23,64)
  }else{
    const first=!drill&&t<5.63;
    if(first)capsule('6 × 5 ÷ 2 ＝ 15',1037,435,31,W,DEEP,360,21,64);
    else{
     capsule('新老  '+n+' × 6 ＝ '+(incoming>.87?a:'？'),1036,395,27,W,BLUE,381,18,59);
     if(t>(drill?12.58:8.94))capsule('新人之间  ＋ '+(among>.72?inner:'？'),1037,489,28,W,'#b84532',342,19,56);
     if(among>.79)capsule('新增 '+(a+inner)+' 条',1038,552,25,DEEP,W,282,16,46)
    }
  }
  hero(1035,259+8*hover(.47),.88,among>.58?'happy':incoming>.55?'surprise':'think',-1,-.041,'point');
 }else{
  const send=stepEase(t,18.69,20.27);
  const yy=403;
  face(211,516,1.07,1,1,'point',t<20.63);
  face(1082,516,1.07,2,-1,request>.25?'wave':'idle',t>22.97);
  if(pull<.68){
    trail(342,yy,935,yy,send,BLUE,9);
    mail(344+572*send,yy-33-71*sin(PI*send),.85,BLUE,send>.85)
  }else{
    cloud(626,342,2.24,W);database(630,370,1.02,DEEP,pull);
    trail(972,yy-87,737,yy-87,request,SEA,8);
    trail(727,yy+22,965,yy+22,request,BLUE,9);
    mail(729+229*request,yy+19,.54,BLUE,request>.94);
    capsule('共享区',629,504,26,W,SEA,220,19,52)
  }
  hero(pull>.56?405:636,pull>.56?368:221,.73,'bright',1,-.12,'wave');
  capsule(pull>.56?'拉式沟通':'推式沟通',638,559,29,W,DEEP,308,21,52)
 }
 return true
}
function received(){
 const t=secs,swap=stepEase(t,16.16,16.98);
 landscape(3,chapterAge*8+96*swap);
 if(t<16.32){
  const repeat=stepEase(t,2.21,3.04),check=stepEase(t,5.16,6.53);
  const fix=stepEase(t,11.31,13.56),act=stepEase(t,14.21,15.58);
  const title=t<5.27?'五个人都签收了，够吗？':t<11.37?'五个人里，几人理解正确？':'请大家再说一遍';
  const note=t<2.29?'先确认消息是否送达':t<11.34?'请接收者说出下一次停机时刻':'讲清楚有歧义的地方，复述后再检查实际行动';
  setHeader(title,note,'监督沟通');
  for(let i=0;i<5;i++){
    const x=154+i*189,yes=i===0||i===3;
    const signed=stepEase(t,.03+i*.32,.63+i*.32);
    const res=stepEase(t,5.13+i*.18,5.79+i*.18);
    const revise=stepEase(t,11.47+i*.31,12.1+i*.31);
    const good=yes||revise>.52;
    box(x-83,193,166,282,24,W);
    if(signed>.28)capsule('已签收',x,230,23,W,DEEP,145,14,40);
    face(x-5,394,.53,i,1,repeat>.2?'wave':'idle',repeat>.4&&check<.8);
    if(repeat>.02){
       const label=res<.34?'几点？':good?'答对':'说错时间';
       capsule(label,x,437,23,W,res<.38?DEEP:good?SEA:'#bb452f',150,14,42)
    }else mail(x,432,.46,SEA);
  }
  const count=act>.4?'核实是否按时行动':fix>.05?'澄清 → 再复述':check>.92?'签收 5 人，答对 2 人':repeat>.43?'请复述停机时间':'签收 '+Math.round(5*stepEase(t,.21,1.91))+' / 5';
  capsule(count,537,531,31,W,check>.93&&fix<.04?'#b0442e':DEEP,762,21,57);
  hero(1108,353+10*hover(.54),.91,fix>.84?'happy':check>.61?'surprise':'think',-1,.04,'point')
 }else{
    setHeader('说好参会，为什么又没来？','先查消息是否送达，再问具体困难','监督沟通');
    box(138,192,658,363,30,'#ffffffef');
    for(let i=0;i<3;i++){
       const x=277+i*187;
       box(x-61,299,122,135,20,'#d9e5ef');
       box(x-64,378,128,48,15,'#adc1d2');
       box(x-54,415,14,51,5,DEEP);box(x+40,415,14,51,5,DEEP);
       if(i!==1)face(x,490,.99,i,1,'think');
       else if(t<19.63)question(x,321,.71,GOLD)
       else mail(x,321,.56,BLUE)
    }
    hero(983,364+8*hover(.54),1.27,'think',-1,.07,'point');
    capsule(t<19.64?'又缺席了':'收到邀请了吗？',992,519,29,DARK,GOLD,355,22,59)
 }
 return true
}
