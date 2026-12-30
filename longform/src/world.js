// Coordinates are in a 1280 × 720 design space. Shapes are rasterised at delivery size.
let bookNow,shot,chapterAge,age,runTime,frameNo,pre,remain,tip,cutIndex,chapterId,kindName,progressIn,clockFrame,clockFps;
const BLUE='#1a84d2',POOL='#30aaeb',CLOUDWHITE='#fdfefd',DARK='#202e49',TREE='#61b86c',DEEP='#185083',MELON='#ff8566';
const skies=[
 ['#dcf2fc','#bedfeb','#a8dbd9','#80c995','#55b477','#b5e4a5','#90d57e','#247bc6'],
 ['#e2f6ef','#c0e8df','#a2dace','#79c7ad','#4cab90','#b6e7bb','#80d19a','#177f81'],
 ['#ffedda','#ffddc5','#efc1b4','#eeaa80','#cf795c','#ffdc90','#efb663','#a04833'],
 ['#e8ebfc','#d5dff8','#bccbee','#99b4e0','#668abe','#c5ddf7','#9ac5e8','#4e63b4'],
 ['#fff5d7','#f6e3ad','#ccdfb4','#95c28b','#6fb284','#ddecaa','#a3d589','#97601e'],
 ['#def2ff','#bfdff7','#aedaf0','#80c8e3','#57aacc','#bde4eb','#90d6df','#126da2']
];
const accents=[BLUE,'#168b7c','#ba5836','#5262ba','#966126','#14649a'];
const nice=(t)=>clamp(t);
const wrapN=(v,n)=>(v%n+n)%n;
const stepEase=(t,a,b)=>smooth(ramp(t,a,b));
const pathEase=(t,a,b)=>ease(ramp(t,a,b));
const bounce=(t,a,b)=>pop(ramp(t,a,b));
const ct=(t,a,b,v,w)=>mix(v,w,stepEase(t,a,b));
const faceHue=['#1b7acb','#239ae2','#49b6f1','#a2e2ff'];
const isBook=()=>!['intro','outro','promo'].includes(part.k);
const splitLine=(s,w,b=true)=>{
 const len=Array.from(String(s)),all=[];
 let line='',last=0;
 for(let i=0;i<len.length;i++){
   let ch=len[i];if(ch==='\n'){all.push(line);line='';last=0;continue}
   if(line&&textSize(line+ch,b)>w&&!/^[，。！？；】）”》：、？]$/.test(ch)){
     let lc=Array.from(line);
     let cut=last>=lc.length*.56?last:lc.length;
     if(cut===lc.length&&/[A-Za-z0-9]/.test(ch)&&/[A-Za-z0-9]/.test(lc.at(-1))){
       let v=cut;while(v>0&&/[A-Za-z0-9.%+\-]/.test(lc[v-1]))v--;
       if(v>=.5*cut)cut=v;
     }
     while(cut>1&&/[（“《【]/.test(lc[cut-1]))cut--;
     all.push(lc.slice(0,cut).join('').trim());line=lc.slice(cut).join('');last=0;
   }
   line+=ch;if(/[，。！？、；：\s]/.test(ch))last=Array.from(line).length
 }
 if(line)all.push(line.trim());
 return all;
};
function fitLines(str,x,y,w,h,sz,fg=INK,weight=true,align='center',lh=1.28,maxRows=6){
 if(str==null||str==='')return;
 const id='fit/'+[str,w,h,sz,weight,lh,maxRows].join('|');
 let v=cache.get(id);
 if(!v){
  let lines,fs=sz;
  do{
   lines=splitLine(str,w/fs,weight);
   if((lines.length<=maxRows&&fs*lh*lines.length<=h+2)||fs<=16)break;
   fs-=.75;
  }while(true);
  if(lines.length===2 && textSize(lines[1])<textSize(lines[0])*.36 && !String(str).includes('\n')){
    let arr=Array.from(String(str));let cuts=[];
    for(let i=1;i<arr.length;i++)if(!/^[，。？！、；：）】]/.test(arr[i])&&!/[0-9a-zA-Z]/.test(arr[i-1]+arr[i])){
     let l=arr.slice(0,i).join(''),r=arr.slice(i).join('');let a=textSize(l),c=textSize(r);
     if(mx(a,c)*fs<=w)cuts.push([abs(a-c)-(/[，。；？！]/.test(arr[i-1])?2:0),l,r]);
    }
    if(cuts.length)lines=cuts.sort((a,b)=>a[0]-b[0])[0].slice(1);
  }
  v=[lines,fs];cache.set(id,v)
 }
 let [lines,fs]=v;
 lines.forEach((l,j)=>ftext(l,x,y+(j-(lines.length-1)*.5)*fs*lh,fs,fg,weight,align,w));
 return lines.length*fs*lh;
}
function puff(x,y,size=1,c=W){
 local(x,y,()=>{box(-66,-8,132,29,15,c);disk(-29,-5,22,c);disk(3,-15,32,c);disk(38,0,19,c)},size)
}
function sparkle(x,y,r,c=W){
 z.beginPath();z.moveTo(x,y-r);
 z.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);
 z.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);
 z.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);
 z.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);fill(c)
}
function starburst(x,y,size,t){
 for(let i=0;i<7;i++){
  let u=clamp(t-.025*(i%3)),a=i*2.4-.45;
  let r=size*(.58+.84*out(u));let colr=[W,GOLD,POOL,'#fd855a'][i%4];
  if(i%2===1)sparkle(x+r*cos(a),y+r*sin(a),size*.17*sin(PI*u),colr);
  else disk(x+r*cos(a),y+r*sin(a),size*.076*sin(PI*u),colr)
 }
}
function miniTree(x,y,s,colors,type=0){
 local(x,y,()=>{
   const a=colors[3],b=colors[4];
   if(type%3===1){
     box(-24,-111,48,95,24,a);box(-20,-105,27,76,14,colors[6]);
   }else if(type%3===0){
     disk(0,-66,36,a);disk(-14,-73,22,colors[6]);disk(20,-50,20,b);
   }else{
     disk(0,-33,36,a);disk(-9,-64,33,b);disk(13,-84,27,a);disk(-13,-87,20,colors[6]);
   }
   box(-4,-54,8,54,4,b);local(6,-38,()=>box(-3,-11,6,22,3,b),1,.76);
 },s)
}
function highrise(x,y,h,w,colr,type=0){
 box(x,y-h,w,h+3,9,colr);
 if(type%3===2){box(x+12,y-h-12,w*.45,20,5,colr);box(x+w*.49,y-h-21,4,15,3,colr)}
 if(type%3===1){box(x+9,y-h+11,w*.17,h*.8,4,'#ffffff40');box(x+w*.4,y-h+11,w*.17,h*.8,4,'#ffffff40')}
 else for(let j=0;j<3;j++)for(let l=0;l<2;l++)box(x+10+l*w*.4,y-h+13+19*j,w*.24,8,2,'#ffffff59')
}
function landscape(id,world=0,full=true){
 const pal=skies[id],t=chapterAge;
 box(0,0,1280,720,0,pal[0]);
 const sunX=1055-39*sin(t*.024);
 disk(sunX,166,64,'#fff6d3');disk(sunX,166,53,'#ffdc80');
 for(let j=0;j<6;j++){
   let x=wrapN(j*317+122-world*.125-t*(j%3+4),1902)-170;
   let y=143+(j*71%164)+6*sin(t*.4+j);
   puff(x,y,[.94,.73,1.2,.62,.93,.76][j],'#ffffffc7')
 }
 for(let j=0;j<4;j++){
   let x=wrapN(j*695+135-world*.18,2780)-490;
   oval(x,566,495,211+j%2*38,pal[1]);
 }
 if(full&&id!==1){
  for(let j=0;j<23;j++){
   let x=wrapN(j*86+174-world*.35,1978)-140;
   highrise(x,539,79+(j*53)%111,52+(j*71)%28,pal[2],j)
  }
 }
 for(let j=0;j<6;j++){
   let x=wrapN(j*405+37-world*.48,2430)-300;
   oval(x,604,333,120+(j*71)%56,id===5?'#95d4df':pal[3]);
 }
 for(let j=0;j<10;j++){
   let x=wrapN(j*181+20-world*.63,1810)-112;
   miniTree(x,560,.65+(j*7%6)*.15,pal,j)
 }
 box(0,550,1280,170,0,pal[5]);
 for(let j=0;j<15;j++){
   let x=wrapN(j*113+33-world*.82,1695)-132;
   oval(x,549,74,23+j*17%26,j%3?pal[6]:pal[5])
 }
 if(id===5){
   box(0,557,1280,163,0,'#9ad7ec');
   for(let j=0;j<18;j++)box(wrapN(j*132+sin(t*.8+j)*12-world*.85,1690)-89,575+j*43%130,29+(j*41%68),6,4,'#ffffff77')
 }else{
   box(0,557,1280,163,0,pal[5]);
   for(let j=0;j<22;j++){
    let x=wrapN(j*83+25-world*.9,1826)-135,y=584+(j*47)%128;
    box(x,y,14+j*21%48,6,4,pal[6]);
    if(j%4===1){disk(x+12,y-10,6,W);disk(x+22,y-7,4,'#ffbc55')}
   }
 }
}
// Original blue bookmark character. The yellow paper clip, eyes and split tail remain stable.
function hero(x,y,s=1,mood='bright',look=1,lean=0,action='float',land=0){
 const t=chapterAge;let bob=action==='walk'?-abs(sin(t*7.1))*7:action==='stay'?sin(t*2.8)*1.3:sin(3.36*t)*5;
 let a=action==='walk'?sin(t*7.1):0,blink=wrapN(t+.16,3.62)<.118||wrapN(t+.28,9.1)<.09;
 let sp=clamp(land),closed=blink||mood==='happy';
 local(x,y+bob*s,()=>{
  for(let i of [-1,1]){
   local(i*25,50,()=>{
    box(-6,-2,12,35,6,'#155690');box(-9,21,29,15,8,'#145184');box(-8,28,26,7,4,'#254161');
   },1,-i*a*.58-i*(action==='jump'?.42:.045))
  }
  for(let i of [-1,1]){
   const wave=i===1&&(action==='wave'||action==='point'||mood==='surprise');
   const w=wave?(action==='point'?-1.32:-2+.23*sin(t*8)):(action==='jump'?-1.75:-.48+i*a*.56+.09*sin(t*3));
   local(i*42,3,()=>{
    box(-7,-2,14,47,7,'#1a7bc7');disk(0,44,11,'#fdfdf8');
    if(wave&&action==='point')box(-4,40,9,23,5,W);
    else disk(7*i,38,5.5,'#fffefb');
   },1,i*w)
  }
  function body(dx,dy,tint){
   local(dx,dy,()=>{z.beginPath();z.moveTo(-51,62);z.lineTo(-51,-39);z.quadraticCurveTo(-51,-67,-24,-67);z.lineTo(23,-67);z.quadraticCurveTo(51,-67,51,-40);z.lineTo(51,62);z.quadraticCurveTo(51,76,39,69);z.lineTo(5,51);z.quadraticCurveTo(0,48,-5,51);z.lineTo(-39,69);z.quadraticCurveTo(-51,75,-51,62);fill(tint)})
  }
  body(2,6,'#1366b5');body(0,0,POOL);body(-.8,-1.3,'#27a9ef');
  box(-37,-55,34,8,4,'#91deff');disk(6,-51,4,'#8fdafa');
  local(24,-63,()=>{
    box(-12,-17,25,37,11,'#e69430');box(-12,-19,25,36,12,'#ffd262');box(-6,-12,13,22,7,'#ce8832');box(-6,-6,13,19,6,'#26a9ef');box(-1,-6,7,18,3.5,'#ffdc6d')
  },1,.24);
  let dx=look*3.8;
  for(let i of [-1,1]){
   let xx=i*20+dx,yy=-11;
   oval(i*33+dx,6,8.7,5.6,'#ffa89b');
   if(closed)arc(xx,yy+3,6.1,1.06,1.94,DARK,4.8);
   else {oval(xx,yy,6.5,9,DARK);disk(xx-1.6,yy-3.2,2.2,W)}
   if(mood==='think'||mood==='worried'||mood==='surprise')local(xx,yy-17,()=>box(-7,-2,14,4,2,DARK),1,i*(mood==='think'?.31:mood==='worried'?.34:-.12));
  }
  if(mood==='surprise')oval(dx,8,5.8,7.5,DARK);
  else if(mood==='think')box(dx-6,7,13,4,2,DARK);
  else if(mood==='worried')arc(dx,13,8,1.03,1.97,DARK,4);
  else if(mood==='happy'||mood==='bright'){
   z.beginPath();z.moveTo(dx-11,4);z.lineTo(dx+11,4);z.bezierCurveTo(dx+10,23,dx-11,23,dx-11,4);fill(DARK);oval(dx,13,6,3.3,'#ff8a75')
  }else arc(dx,3,8,.03,.97,DARK,4.2);
 },s*(1+.115*sp),lean+.021*sin(t*2.7),1,s*(1-.14*sp))
}
function mark(x,y,s=1){
 local(x,y,()=>{
  const levels=['#244992','#436fcc','#7297e4'];
  for(let j=0;j<3;j++){
    let k=8-j*8;
    if(j===2){poly([-18,k,0,k-10,18,k,0,k+10],levels[2]);poly([-18,k,0,k-10,0,k+10],'#517ed6')}
    else poly([-18,k,-12,k-3.5,0,k+3,12,k-3.5,18,k,0,k+10],levels[j]);
  }
 },s)
}
function capsule(text,x,y,sz,fg=INK,bg=W,wMax=910,p=22,h=sz*1.72){
 const w=mn(wMax,textSize(String(text))*sz+2*p);
 box(x-w/2,y-h/2,w,h,h*.5,bg);ftext(text,x,y,sz,fg,true,'center',w-p*1.6);return w;
}
function trail(x1,y1,x2,y2,f,clr=W,w=13,head=true){
 let d=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1);
 if(d<1||f<=0)return;
 local(x1,y1,()=>{
  const len=mx(.01,d*clamp(f)),h=mn(w*1.38,len*.35);
  box(0,-w*.5,head?mx(1,len-h*.7):len,w,w*.5,clr);
  if(head)poly([len-h,-h*.87,len+2,0,len-h,h*.87],clr);
 },1,a);
}
