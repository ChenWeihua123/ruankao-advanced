'use strict';
/* 专业英语。原文、证据、分镜、作答窗口和逐词翻面按同一时间轴生成。 */
const readingArt=(()=>{
 const {at,caption,svgFor,width,colors}=weaveArt,{tools,wrap}=bridgeArt;
 const pad=n=>String(n).padStart(2,'0'),letter=n=>'ABCD'[n],ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 const words=t=>t.split(/\s+/).length,cn=t=>Math.ceil(width(t)/5+.7);
 const quizTime=q=>Math.max(13,Math.ceil(words([q[0],...q[1]].join(' '))/2.55+3));
 function toMovie(p){
  let ff=0;const scenes=[];
  const push=(key,kind,name,len,obj={})=>{
   const start=ff,stop=start+Math.round(len*12),idx=scenes.length;
   const o={key,kind,name,idx,start,stop,t:[start,stop],subs:[],length:0,v:0,...obj};
   if(o.reveal)o.t.splice(1,0,start+o.reveal*12);
   scenes.push(o);ff=stop;return o
  };
  push('read','read','阅读 · '+p.en,Math.ceil(words(p.body)/1.9)+3);
  p.qs.forEach((q,j)=>{
   push('q'+(j+1),'ask','第 '+(j+1)+' 题 · 选择',quizTime(q),{q,j});
   push('a'+(j+1),'answer','第 '+(j+1)+' 题 · 依据',Math.max(12,cn(q[5])+Math.ceil(words(q[3])/3.7)+2),{q,j})
  });
  push('talk','talk','小结 · '+p.summary,Math.ceil(p.subs.at(-1)[1]+3.2),{subs:p.subs,length:p.voice});
  push('zh','zh','对照 · 中文意译',cn(p.zh)+2);
  p.words.forEach((w,j)=>{
   const reveal=Math.min(10,Math.max(6,Math.ceil(words(w[5])/2.35)+2));
   push('w'+(j+1),'word','词卡 '+pad(j+1)+' · '+w[2],reveal+Math.max(10,cn(w[6]+w[7])+1),{w,j,reveal})
  });
  return {p,scenes,ff,seconds:ff/12,voice:p.voice,file:'reading/g'+p.num}
 }
 function scene(m,frame,{hideSub=false,clock=frame,reduced=false}={}){
  const {p}=m,o=at(m,frame),{kind,key,idx,j,start,stop,t,q,w}=o;
  const ops=[],{r,tx,mid,right,dot,path,rule,text}=tools(ops,p,o),dt=frame-start;
  const isWord=kind==='word',ask=kind==='ask',shown=frame>=t[1],answer=kind==='answer',talk=kind==='talk';
  const active=ask||isWord&&!shown,endTick=active?t[1]:stop,sec=Math.ceil((endTick-frame)/12);
  const atTime=isWord&&shown?t[1]:start,progress=(frame-atTime)/(endTick-atTime);
  const label={read:'独立阅读',ask:'选择答案',answer:'回看原文',talk:p.voice?'普通话小结':'图解小结',zh:'中文意译',word:'词卡回想'}[kind];
  r(0,0,1280,720,'x','',0);
  tx(57,52,'知序    /    专业英语    /    '+p.section+'   '+p.name,24,'d',795,'start',700);
  right(1223,52,label+'     '+pad(idx+1)+' / '+pad(m.scenes.length),24,'b',380,700);
  rule(57,92,1223,'l',2);rule(57,92,57+1166*(idx+1)/m.scenes.length,'b',3);
  if(kind==='read'||kind==='zh'){
   const reading=kind==='read',val=reading?p.body:p.zh,z=reading?33:38,lh=reading?1.4:1.59;
   tx(57,143,reading?p.en:p.title,39,'i',870,'start',700);
   right(1223,143,reading?words(p.body)+' 词   ·   3 题':'按项目语境意译',24,'d',310);
   const L=wrap(val,z,1100,394,lh,24),y=405-(L.lines.length-1)*L.lh/2;
   const focus=Math.min(L.lines.length-1,Math.floor(dt*L.lines.length/(stop-start)));
   r(57,191,1166,430,'c','l',14);
   if(!reduced)r(59,y+focus*L.lh-L.lh*.45,6,L.lh*.90,'b','',3);
   for(const [k,s]of L.lines.entries())tx(90,y+k*L.lh,s,L.z,'i',1100);
   tx(57,665,reading?'先找谁做了什么，再圈出时间、否定与范围。':'回想每个判断用到了哪半句，再进入本章词卡。',25,'b',958);
  }else if(ask){
   text(59,173,q[0],36,1155,112,'i',true,29);
   for(const [k,s]of q[1].entries()){
    const y=286+k*97;
    r(57,y-43,1166,86,'c','l',10);
    r(81,y-23,50,46,'m','',8);mid(106,y,letter(k),25,'b',40);
    text(158,y,s,30,1035,77,'i',false,24);
   }
   tx(57,665,'第 '+(j+1)+' / 3 题     找到支持所选答案的词句。',25,'b',951);
  }else if(answer){
   tx(57,140,'第 '+(j+1)+' 题    /    '+q[4],31,'b',1140,'start',700);
   r(57,186,1166,186,'c','l',12);
   tx(88,222,'原文依据',23,'d',1010,'start',700);
   text(88,298,'“'+q[3]+'”',34,1100,119,'i',true,26);
   const a=q[2];r(57,390,1166,99,'m','',10);dot(107,439,25,'b');mid(107,439,letter(a),26,'r',37);
   text(158,439,q[1][a],31,1038,89,'i',true,25);
   text(59,570,q[5],29,1155,133,'i',false,25);
   tx(57,665,'核对依据    /    '+p.en,24,'d',958);
  }else if(talk){
   tx(57,149,p.summary,39,'i',850,'start',700);right(1223,149,p.voice?'听完再复述':'本段无配音',24,'d',365);
   const span=Math.floor(p.subs.at(-1)[1]*12),focus=Math.min(2,Math.max(0,Math.floor(3*(dt-6)/span)));
   for(let i=0;i<3;i++){
    const x=57+397*i,hot=focus===i&&!reduced;
    r(x,214,372,219,hot?'m':'c',hot?'b':'l',13);
    mid(x+186,265,p.lens[i*3],33,hot?'i':'b',338);
    mid(x+186,325,p.lens[i*3+1],26,'i',339,500);rule(x+38,358,x+334,'l',1);
    mid(x+186,395,p.lens[i*3+2],26,'i',343,500)
   }
   rule(245,460,1035,'l',3);for(let i=0;i<3;i++)dot(243+397*i,460,7,'b');
   if(!reduced){
    const lp=794*Math.min(1,Math.max(0,(dt-6)/span));
    rule(243,460,243+lp,'b',3);dot(243+lp,460,12,'x','b',4);
   }
   text(640,531,p.lens[9],29,1138,102,'b',true,24,'middle');
   const sub=hideSub?'':caption(o,clock);
   if(sub){r(44,606,1192,84,'r','',9);mid(640,648,sub,36,'i',1140,500)}
   else mid(640,648,hideSub?'':'想一想，哪条证据能改变你的判断？',25,'d',1100,500);
  }else if(isWord){
   tx(57,154,w[2],51,'i',480,'start',700);
   if(shown)right(1223,154,w[3],35,'b',640,700);else right(1223,154,'试说中文含义与英文全称',26,'d',540);
   r(57,215,1166,166,'c','l',12);text(90,297,w[5],33,1100,136,'i',false,27);
   if(!shown){
    mid(640,461,'把这个词放回句子里，试着翻译。',32,'b',1045);
    const count=Math.min(10,Math.floor(progress*11));
    for(let i=0;i<10;i++)r(480+33*i,526,23,6,i<count?'b':'l','',3)
   }else{
    tx(59,420,w[4],30,'b',1155,'start',700);
    text(59,479,w[6],29,1156,73,'i',false,25);
    rule(57,528,1223);
    text(59,585,w[7],27,1154,102,'d',false,23)
   }
   tx(57,665,w[1]+'     /     词卡 '+pad(j+1)+' / '+pad(p.words.length),24,'b',925);
  }
  if(!talk)right(1223,665,active?sec+' 秒后揭晓':sec+' 秒',24,'d',220);
  if(!reduced&&!talk)r(0,715,Math.max(1,1280*progress),5,'a','',0);
  return ops
 }
 const svg=(m,t,opts)=>{const ops=scene(m,t,opts);return svgFor(ops,ops.filter(x=>x[0]==='t').map(x=>x[3]).join('。'))};
 function frames(m,o){
  const set=new Set([o.stop-1]);for(const phase of o.t.slice(0,-1))set.add(phase);
  for(let i=o.start;i<o.stop;i+=o.kind==='talk'?3:12)set.add(i);
  for(const [a,b]of o.subs)for(const x of [a,b])set.add(o.start+6+Math.ceil(x*12-1e-7));
  return [...set].sort((a,b)=>a-b)
 }
 const motion=(o,f,shown,still)=>o.start+Math.floor((f-o.start)/(o.kind==='talk'&&!still?3:12))*(o.kind==='talk'&&!still?3:12);
 return {toMovie,at,frames,motion,svg,scene,colors,width,caption,letter}
})();
