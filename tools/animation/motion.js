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

