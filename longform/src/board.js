// Worked exercises. The reveal is timed against the beginning of the recorded explanation.
function answering(){
 const mode=part.k, test=mode==='test',check=mode==='check',desk=mode==='desk';
 const [ask,opts,ans,proof]=part.m;
 const [view,id0]=locale();
 const id=check?3:test?4:1;
 const color=accents[id],pal=skies[id];
 const wait=part.lead/clockFps;
 let reveal=stepEase(age,wait+(desk?.33:.14),wait+(desk?mn(span*.26+.4,1.34):.6));
 const show=reveal>.47;
 let x=check?338:332,y=356;
 landscape(id,chapterAge*6+reveal*60,false);
 const h=check?'选一项，再说出理由':test?'这句话成立吗？':'先找决定答案的条件';
 let q=check?'先独立判断，看看哪个选项最符合题意':test?'核对事实与判断之间，是否多走了一步':'试着把材料里的事实写成一个得分点';
 let title=check?(show?'正确选项  '+String.fromCharCode(65+ans):h):test?(show?(ans?'判断成立':'判断有误'):h):show?'得分点':h;
 if(show)q=part.h;
 setHeader(title,q,stepTag());
 const answerline=test?proof:desk?opts:null;
 let gy=280;
 if(check){
   const wide=81;
   let w=551,x=wide+w/2;
   const bodyh=224;
   box(wide,188,w,bodyh,32,'#fffffffa');
   poly([x-65,401,x-20,401,x-52,440],W);
   fitLines(ask,x,300,w-53,186,32,DARK,true,'center',1.32,5);
   const hotY=251+ans*115;
   const flight=stepEase(age,wait-.01,wait+.566);
   const rise=stepEase(age,wait+.54,wait+.955);
   for(let l=0;l<opts.length;l++){
     const yy=251+l*115,ok=l===ans&&show;
     let g=bounce(age,.06*l,.49+.06*l);
     const xx=715+(1-g)*30-(ok?10*reveal:0);
     local(xx,yy,()=>{
       box(1,-43,491,96,26,'#25366c15');box(0,-48,491,96,26,ok?'#136e65':W);
       disk(52,0,28,ok?GOLD:pal[1]);
       ftext(String.fromCharCode(l+65),52,0,30,ok?DARK:color);
       fitLines(opts[l],99,0,ok?331:359,85,32,ok?W:DARK,true,'left',1.18,2);
       if(ok){disk(451,0,20,'#209589');tick(451,0,22,W)}
     },1,0,show&&!ok?.79:1)
   }
   // Keep the lift in the gutter. Even a five-line prompt stays readable
   // while the bookmark moves to the upper option.
   const gx=mix(258,660,flight),hy=mix(502-13*sin(PI*flight),hotY,rise);
   oval(gx,565,50-13*rise,9,'#18244214');
   hero(gx,hy,.86-.15*flight,show?'happy':'think',1,flight*.07,'point',clamp(1-abs(rise-.95)*10));
   if(show)starburst(gx,hy,37,stepEase(age,wait+.86,wait+1.50));
   if(flight<.16)alpha(1-flight/.16,()=>{
     let x0=447;
     drawTownItem(chooseView(ask,recipe().icons[1]||'查'),x0,505,.415,.3,false)
   })
 }else if(test){
   let k=ans?'#16776e':'#b04a32';
   const lev=stepEase(secs,span*.38,span*.47+.27);
   box(83,193,560,332,35,W);
   capsule('题设',173,244,26,W,color,156,25,48);
   fitLines(ask,121,389,488,221,30,INK,true,'left',1.28,6);
   let fy=234+12*(1-reveal);
   box(708,193,495,332,35,show?DARK:W);
   capsule(lev>.4?'判断依据':'待判断的说法',895,fy+10,25,show?DARK:color,show?GOLD:pal[0],325,24,48);
   fitLines(lev>.4?answerline:opts,954,378,428,186,31,show?W:INK,true,'center',1.29,5);
   if(show){disk(1140,243,25,ans?TEAL:MELON);ans?tick(1140,243,30,W):cross(1140,243,23,W)}
   // Stay between the two columns even for the longest English prompts.
   let hx=657+10*reveal,hy=512-54*sin(PI*reveal);
   hero(hx,hy,.73,show?(ans?'happy':'surprise'):'think',1,.06*sin(reveal*PI),'wave');
   if(show) capsule(ans?'有依据':'条件不符',929,537,25,W,k,261,29,50)
 }else{
   let vp=chooseView(ask,recipe().icons[0]||'书');
   drawTownItem(vp,304,349,1.06,ph);
   let sx=604;
   box(sx,189,589,344,37,W);
   capsule(unit.type==='exercise'?'章末追问':'再想一步',sx+125,240,25,DEEP,skies[id][0],190,23,45);
   const text=show?answerline:ask;
   if(show){
    fitLines(ask,sx+296,327,512,119,26,'#466174',false,'center',1.24,4);
    box(sx+27,411,535,98,22,'#d4f5e7');
    fitLines(text,sx+295,460,498,90,31,'#126860',true,'center',1.23,2)
   }else fitLines(text,sx+296,387,506,217,33,INK,true,'center',1.3,5);
   hero(524+28*reveal,477-44*sin(PI*reveal),.79,show?'happy':'think',1,.02,'point')
 }
 if(!show&&pre>0){
   let r=ramp(age,0,wait),left=pre;
   box(364,601,555,76,38,'#ffffffee');
   let font=26,txt='留给你想一想';
   ftext(txt,403,639,font,INK,true,'left',195);
   box(592,632,219,14,9,pal[1]);
   box(592,632,mx(1,219*(1-r)),14,9,color);
   ftext(Math.ceil(left)+' 秒',863,639,24,color,true,'center',87)
 }
}
function fieldCase(){
 const [fact,how,ask]=part.m;
 const v=chooseView(allWords()+fact,'查'),skyid=byTheme[v]??1,c=accents[skyid];
 landscape(skyid,chapterAge*10+133*ph);
 const open=stepEase(ph,.12,.28),punch=stepEase(ph,.50,.64);
 const spotX=303-30*punch;
 drawTownItem(v,spotX,340,.96+.03*open,ph);
 const x=601,w=606;
 const name=part.h,question=String(ask).replace(/^[一二三四五六七八九十]、/,'');
 setHeader(unit.h,name,stepTag());
 let pieces=[['审题',question],['事实',fact],['得分点',how]];
 const p=[1,open,punch],centres=[243,373,500];
 for(let i=0;i<3;i++){
   let t=p[i],active=i===(punch>.35?2:open>.32?1:0),h=i===0?136:114,y=centres[i];
   local(x+(1-t)*32,y,()=>{
    box(0,-h/2,w,h,23,active?DARK:W);
    ftext(pieces[i][0],70,0,i===2?25:28,active?GOLD:c,true,'center',103);
    box(133,-h*.25,4,h*.5,4,active?'#ffffff40':skies[skyid][1]);
    fitLines(pieces[i][1],159,0,w-185,h-15,i===0?27:29,active?W:DARK,true,'left',1.19,i===0?4:3)
   },1,0,t);
 }
 const sy=243+130*open+127*punch;
 hero(528-33*sin(open*PI)-38*sin(punch*PI),sy,.77,ph>.62?'happy':'think',1,.05,'point');
}
function areaGoal(){
 const [id,domain,ans,aim,h,items,answers,limit,target,check,stat,steps,ask,fix]=part.m;
 const quiz=part.exercise;
 const accent=ans?SEA:DEEP;
 landscape(ans?1:0,chapterAge*8+126*ph);
 setHeader((ans?aim:h),ans?stat:limit,id+' · '+(ans?'验证':'观察'));
 const data=ans?answers:items;
 const colors=[BLUE,SEA];
 for(let i=0;i<2;i++){
   let [caption,symbol,number]=data[i],label0=ans?symbol:symbol==='第几天'?'第'+number+'天':number+symbol,dx=183+i*286,ap=bounce(age,.05+i*.55,.63+i*.55);
   local(dx,317,()=>{
     box(-134,-102,268,207,25,i?DARK:W);
     fitLines(caption,0,-54,235,70,25,i?W:DEEP,true,'center',1.21,2);
     fitLines(label0,0,25,228,92,47,i?GOLD:BLUE,true,'center',1.14,2)
   },.83+.17*ap,0,.7+.3*ap)
 }
 const xx=940;
 const pg=stepEase(ph,.26,.34);
 box(670,210,545,321,33,W);
 capsule(ans?'验证办法':'试着推算',809,268,26,W,accent,245,28,52);
 fitLines(ans?check:(quiz?.ask||ask),xx,403,484,184,30,DARK,true,'center',1.26,5);
 if(ans&&steps?.length&&(quiz||span>6)){
   const sequence=quiz?age/runTime:ph;
   let what=steps[mn(steps.length-1,Math.floor(clamp((sequence-.04)*1.05)*steps.length))];
   fitLines(what,311,517,513,103,27,DARK,true,'center',1.23,3);
 }else fitLines(ans?fix:(quiz?.given||target),311,517,497,112,27,DARK,true,'center',1.23,3);
 if(!ans&&part.thinking){
   const seconds=part.thinking/clockFps;
   if(remain<seconds-.06){
     const t=stepEase(seconds-remain,.06,.29);
     local(640,646,()=>{
       box(-248,-34,496,68,31,W);
       ftext('先算一算',-150,-1,28,DARK);
       box(-57,-6,194,12,6,'#d9e8f4');
       box(-57,-6,mx(10,194*clamp(remain/seconds)),12,6,SEA);
       ftext(ceil(remain)+' 秒',191,-1,27,DEEP)
     },1,0,t)
   }
 }
 hero(635,441-75*pg,.67,ans?'happy':'think',1,0,'point');
}
function codedTerms(){
 let [name,mode,terms,icons]=part.echo||part.term;
 let hints=part.echo?unit.nodes.map(x=>x[0]):part.m;
 let marks=part.marks||lensTiming(hints,recipe()).map(s=>part.a+s*1000);
 const i=mx(0,marks.filter(ms=>ms<=now+80).length-1);
 const id=[0,3,1][mode],c=accents[id],title=['输入','工具与技术','输出'][mode],land=skies[id];
 landscape(id,chapterAge*8+156*ph);
 let labels=['依据什么','怎样做','留下什么'];
 setHeader(name+' · '+title,labels[mode]+'？'+(hints[i]?'  '+hints[i]:''),stepTag());
 let q=flashes(terms),hi=q.filter(x=>x[0]<=secs*1e3).at(-1);
 let rank=hi&&secs*1e3-hi[0]<3400?hi[1]:terms.length===1?0:-1;
 const n=terms.length,cols=n>5?2:1,rows=ceil(n/cols);
 let width=cols===2?756:636,x0=1209-width,dy=mn(121,394/rows),w=width/cols;
 for(let j=0;j<n;j++){
  const j0=j%cols,row=Math.floor(j/cols),x=x0+w*j0,yy=367+(row-(rows-1)/2)*dy,t=terms[j];
  let on=rank===j,done=q.some(x=>x[0]<secs*1000&&x[1]===j);
  let h=dy-9,p=stepEase(age,j*.035,.37+j*.035);
  local(x+12*(1-p),yy,()=>{
    box(0,-h*.5,w-12,h,mn(22,h*.32),on?DARK:W);
    let r=mn(cols===2?18:23,h*.33),xx=cols===2?35:47;
    disk(xx,0,r,on?GOLD:done?SEA:land[0]);
    if(done&&!on)tick(xx,0,r,W);else ftext(j+1,xx,0,r*1.08,on?DARK:c,true,'center',r*1.62);
    const pad=cols===2?72:96;
    fitLines(t,pad,0,w-pad-32,h-8,cols===2?25:36,on?W:DARK,true,'left',1.14,2);
  },1,0,.46+.54*p)
 }
 const cx=x0*.5;
 let id0=icons?.[i]||recipe().icons[i]||'组';
 drawTownItem(places[id0]||id0,cx,337,cols===2?.78:.91,ph);
 for(let j=0;j<3;j++){
   let p=(x0-100)/3,x=50+(j+.5)*p;
   if(j<2)trail(x,519,x+p,519,1,land[4],6,false);
   capsule(['输入','工具技术','输出'][j],x,519,j===1?22:25,mode===j?W:c,mode===j?c:W,p-9,15,49)
 }
 const hx=x0-63;
 const ty=rank<0?338:clamp(367+(Math.floor(rank/cols)-(rows-1)/2)*dy,236,428);
 hero(hx,ty,.64,mode===2?'happy':'bright',1,.04,'point');
}
function diagrams(){
 let bg=part.stage==='deep'?1:part.k==='atlas'?0:(chapterId+3)%6;
 landscape(bg,chapterAge*5+ph*48,false);
 pl=[skies[bg][0],skies[bg][1],accents[bg],skies[bg][2],GOLD,skies[bg][5]];
 const isChart=part.k==='atlas';
 if(isChart){
   const [nodes,ask,why,mode,key]=part.m,tt=part.h.split(' · ');
   const h=tt.length>1?tt.slice(1).join(' · '):part.h;
   const line=chartClue(nodes,mode,key);
   setHeader(h,line,tt.length>1?tt[0]:'读图');
   box(42,177,1196,390,33,W);
   if(unit.c!=='10.7.2'||!['f10-15','f10-16','f10-17','f10-18','f10-20'].includes(key))
     figurePanel();
   else clip(44,166,1190,396,28,()=>reschedule());
   const lowNote=['f10-15','f10-16','f10-17','f10-18'].includes(key);
   const targetX=lowNote?164+138*ph:mn(key==='f6-1'?1050:1170,mx(105,130+1060*ph));
   trail(89,565,1183,565,ph,BLUE,5,false);
   hero(targetX,lowNote?539:562,.414,'bright',ph<.7?1:-1,.11*sin(PI*ph),'jump')
 }else{
   const a=part.marks||[];
   let k=mx(0,a.filter(v=>now+45>=v).length-1);
   let note=part.h===unit.h?unit.key:unit.h;
   if(part.stage==='deep')note=unit.h+' · 难点推演';
   setHeader(part.h,note,stepTag());
   clip(25,161,1230,417,22,()=>pointView());
   let shift=clamp((now-(a[k]??part.a))/430);
   let x=(['z219.3.1e1','b23.1.6'].includes(part.ref)?946:1127)+33*sin(shift*PI);
   hero(x,133-12*sin(shift*PI),.56,ph>.76?'happy':'bright',-1,-.085*sin(PI*shift),'wave');
   if(k>0&&shift<.99)starburst(x,126,45,shift)
 }
}

// Highlight a single relation from the diagram. The chart itself carries the full list.
function chartClue(nodes,mode,key){
 const w=allWords();
 let title=unit.key;
 if(key==='f1-1')return '管理模型说清业务规则，信息处理模型把规则落地';
 if(key==='f1-2')return '先说清业务逻辑，再选择实现方案';
 if(key==='f1-3')return '跨地区互认，还要统一编码和交换规则';
 if(key==='t18-9')return '采购提前，仍然要等机房就绪';
 if(key==='t15-5')return '先看触发条件，分清“等于”和“超过”';
 if(/数据流/.test(part.h))return '看清依据从哪来，再顺着输出找到下一个使用者';
 const s=nodes.map(n=>n.split('='));
 let score=([name,body])=>{
   let t=(w.includes(name)?6:0)+(body&&w.includes(body)?7:0);
   for(const z0 of [name,body||''])for(let j=0;j<z0.length-1;j++)if(w.includes(z0.slice(j,j+2)))t++;
   return t
 };
 const possible=s.slice().sort((a,b)=>score(b)-score(a));
 if(score(possible[0])>=1&&possible[0].length===2){
   const [k,v]=possible[0];
   if(k.length+v.length<29)return '关注「'+k+'」  ·  '+v;
 }
 if(title&&title.length<=31&&title!==part.h)return smallerTitle(title);
 const names=s.map(row=>row[0]).join('  ·  ');
 if(textSize(names,false)<32)return names;
 return ({流:'顺着箭头，判断每一步用到什么、留下什么',支:'先看共同目标，再区分每个分支的作用',环:'从起点往下看，找出下一次调整的依据',阶:'从低到高，比较相邻两层的区别',比:'按照同一个维度，比较各项的适用条件'})[mode];
}
function quickReview(){
 const [code,name,question,formula,shape]=part.review;
 const j=part.index,v=[0,3,1][j];
 const color=accents[v],sky=skies[v];
 const wait=part.lead/clockFps,answered=pre<=-.07;
 const reveal=stepEase(age,wait,wait+.46),jump=stepEase(age,wait-.215,wait+.54);
 landscape(v,age*11+215*j+reveal*138);
 setHeader(answered?'三问快测  ·  '+name:'三问快测  ·  '+['回忆条件','现场判断','独立作答'][j],answered?'核对关键条件，再复述一次结论':'不翻笔记，试着用一句话回答','回看 '+code,j+1);
 const xx=227,yy=372;
 disk(xx,yy-9,134,'#ffffff83');
 disk(xx,yy-9,111,W);
 oval(xx,550,116,13,'#173f6122');
 local(xx,yy-17,()=>{
   glyph(shape,0,0,1.23,color,.078*sin(age*2.1));
 },.87+.145*stepEase(age,.12,.87))
 const cx=809;
 const top=191;
 let questionHeight=268-81*reveal;
 let y=top+questionHeight*.5;
 box(408,top+8,785,questionHeight,34,'#1a4f6919');
 box(408,top,785,questionHeight,34,W);
 fitLines(question,cx-4,y,708,questionHeight-31,37,DARK,true,'center',1.33,4);
 let py=510-28*reveal;
 if(reveal>.02)alpha(reveal,()=>{
   box(408,406,785,145,27,DEEP);
   disk(473,479,29,TEAL);tick(473,479,31);
   fitLines(formula,833,py-5,604,128,38,W,true,'center',1.29,2);
 });
 if(pre>0){
   const pct=clamp(pre/wait);
   box(428,506,761,24,12,'#ffffffde');box(428,506,761*pct,24,12,color);
   disk(428+pct*761,518,15,GOLD);
   capsule('剩余 '+ceil(pre)+' 秒',640,644,32,W,DARK,275,31,67);
 }
 const x=301+56*jump;
 hero(x,467-92*sin(PI*jump),.88,answered?'happy':'think',1,.12*sin(PI*jump),'point');
 if(reveal>.12)starburst(x,465,88,stepEase(age,wait+.12,wait+.96));
 mark(68,60,1.06);ftext('章末快测',103,61,23,DEEP,true,'left',118);
 ftext('第 '+chapterId+' 章',65,101,23,DEEP,false,'left',157);
}
