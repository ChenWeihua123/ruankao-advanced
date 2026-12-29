'use strict';
// 供只使用视频播放器的学员练习。先倒计时，保留选择题，再复用课堂中的三步动画。
// 同一组选择题分别在浏览器、打印稿、字幕及十个分阶段 MP4 中使用。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {subtitleMovie,fps,seconds,hash,sourceIDs}=require('./silent.cjs');
const {setup,proofs}=require('./render.cjs');
const {createCanvas}=require('@napi-rs/canvas');
const {films,stages,srt}=require('./film.cjs');
const {compile}=require('./transfer.cjs');
const {root,local,glyphs}=require('./story.cjs');
const transfer=compile(true),dir=path.join(root,'exports','小约的项目课-变式练习'),tmp=path.join(local,'drills');
const source=sourceIDs('drills.cjs');
const pad=n=>String(n).padStart(2,'0');
const sky='#DDF1FA',deep='#202E49',blue='#146DC7',white='#FFFFFF',slate='#426482',teal='#086959';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const esc=t=>t.replace(/([\\=#;])/g,'\\$1').replace(/[\n\r]+/g,' ');
function lesson(k){
  assert(Number.isInteger(k)&&k>=1&&k<=10);
  const stage=stages[k-1],id=pad(k);
  const title='换个条件 · '+id+' '+stage.name,name=id+' '+stage.name;
  const subs=[],items=[];let frames=0,answers=0;
  for(const f of films.filter(v=>Math.min(v.stage,10)===k)){
    const q=transfer[f.id],{question,options,answer}=q;
    const letter='ABC'[answer],film=structuredClone(q.film);
    const label=(f.id==='76'?'选修':'第 '+f.id+' 集')+' · '+f.title;
    film.nodes[0].title='选 '+letter+' · '+film.title;
    const n=film.nodes[0], first=n.steps[0];
    const read=Math.max(13,Math.ceil(glyphs(question+options.join(''))/4.5+2));
    const reveal=3,pre=read+reveal;
    const start=frames,base=start+pre*fps;
    const end=base+Math.ceil(film.duration*fps),banner={...film,subs:[],duration:pre,summary:{at:pre},
      nodes:[{...n,steps:[{...first,at:0,action:'book',title:'',label:'',cause:''}],recap:pre,outro:pre}]};
    // 中文题干与完整选项作为可检索字幕，播放器默认看画面内的文字即可。
    subs.push([seconds(start),seconds(start)+read,question+'\n'+options.map((s,i)=>'ABC'[i]+'　'+s).join('\n')]);
    subs.push([seconds(start)+read,seconds(base),'选 '+letter+'　'+options[answer]]);
    for(const [a,b,say]of film.subs)subs.push([seconds(base)+a,seconds(base)+b,say]);
    subs.push([seconds(base)+n.recap+.5,seconds(end)-.15,'选 '+letter+'　'+q.why]);
    items.push({id:f.id,read,pre,reveal,start,base,end,film,banner,label,question,options,answer,letter,stage:f.stage===11?'选修 · 职业道德与专业英语':'阶段 '+id+' · '+stage.name});
    frames=end;answers+=film.duration;
  }
  assert(items.length);
  items.at(-1).final=true;
  const chapters=items.map(e=>({start:e.start,end:e.end,label:e.label}));
  const meta=';FFMETADATA1\ntitle='+esc(title)+'\nartist=知序 · 小约的项目课\nalbum=信息系统项目管理师 · 变式练习\ncomment=无声字幕动画，倒计时期间可暂停作答。第 76 集选修。\n'+chapters.map(o=>
    '[CHAPTER]\nTIMEBASE=1/'+fps+'\nSTART='+o.start+'\nEND='+o.end+'\ntitle='+esc(o.label)+'\n').join('');
  for(let i=0;i<subs.length;i++){
    const [a,b,t]=subs[i];
    assert(a>=0&&b>a&&t&&b<=seconds(frames)&&(!i||a>=subs[i-1][1]-.002));
  }
  const caption=srt({subs});
  const signature=hash(JSON.stringify({items,source,meta,caption}));
  return {k,id,items,title,name,frames,meta,caption,chapters,answers,signature,subs};
}
function makePainter(width){
  const kit=setup(width),{canvas,pen,ctx:c}=kit,s=width/1280;
  function box(x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
  }
  function dot(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function font(size,bold=true){c.font=(bold?'700 ':'400 ')+size+'px '+(bold?'MGBold':'MGRegular')}
  function label(t,x,y,size,color,max,align='left',bold=true){
    font(size,bold);c.textBaseline='alphabetic';c.textAlign=align;c.fillStyle=color;
    assert(c.measureText(t).width<=max*1.12,'文字超宽 '+t+' '+max);
    c.fillText(t,x,y+size*.37,max)
  }
  const layout=new Map();
  function lines(text,max,size){
    const key=text+'|'+max+'|'+size;
    if(layout.has(key))return layout.get(key);
    const chars=[...text];font(size);
    if(c.measureText(text).width<=max){const row={texts:[text],size};layout.set(key,row);return row}
    let best=null;
    for(let k=size;k>=size-6&&!best;k--){
      font(k);
      for(let i=1;i<chars.length-1;i++){
        const a=chars.slice(0,i).join('').trim(),b=chars.slice(i).join('').trim();
        if(!a||!b||/[“《（]/.test(a.at(-1))||/^[、。》！？，：；”）%]/.test(b))continue;
        if(/[A-Za-z0-9]/.test(chars[i-1])&&/[a-zA-Z0-9]/.test(chars[i]))continue;
        const aw=c.measureText(a).width,bw=c.measureText(b).width;
        if(Math.max(aw,bw)>max)continue;
        const score=Math.abs(aw-bw)*.29+(/[？，。、,.”：]/.test(a.at(-1))?0:65)+(b.length===1?132:0);
        if(!best||score<best.score)best={texts:[a,b],size:k,score}
      }
    }
    assert(best,'无法换行 '+text);
    layout.set(key,best);return best
  }
  function multi(t,x,y,size,col,w,align='left'){
    const row=lines(t,w,size),step=row.size*1.29;
    for(let i=0;i<row.texts.length;i++)label(row.texts[i],x,y+(i-(row.texts.length-1)*.5)*step,row.size,col,w,align);
  }
  function board(e,t){
    const chosen=t>=e.read,remaining=e.read-t,p=clamp(t/e.read);
    c.save();c.scale(s,s);
    const bg=['#DDF1FA','#DFF5EB','#E4EFFE','#FFECC8'][e.film.palette];
    box(0,0,1280,720,0,bg);
    c.save();c.beginPath();c.roundRect(47,233,423,428,30);c.clip();
    c.translate(-46,85);c.scale(.78/s,.78/s);pen.draw(e.banner,t,{paused:true,captions:false});c.restore();
    box(48,20,1184,192,36,'#B4D9E8');box(48,13,1184,192,36,white);
    box(76,32,175,44,22,blue);
    label('换个条件  '+e.id,164,53,24,white,155,'center');
    label(e.stage,273,54,26,slate,451);
    label(e.label,1196,54,25,slate,475,'right');
    multi(e.question,640,133,38,deep,1100,'center');
    box(485,222,767,441,40,'#F4FAFC');
    for(let i=0;i<3;i++){
      const y=239+139*i,ok=chosen&&i===e.answer;
      const b=chosen?(ok?teal:slate):deep;
      const pop=ok?1+.019*Math.sin(clamp((t-e.read)/.48)*Math.PI):1;
      c.save();c.translate(876,y+60);c.scale(pop,pop);c.translate(-876,-(y+60));
      box(507,y+6,725,122,26,ok?'#65BFA7':'#B9DCE4');
      box(507,y,725,122,26,ok?'#D2F6DE':white);
      dot(563,y+61,31,ok?teal:chosen?'#D6E2E8':'#DDEFFC');
      label('ABC'[i],563,y+60,35,ok?white:chosen?slate:blue,52,'center');
      multi(e.options[i],615,y+61,33,b,588);
      c.restore()
    }
    box(48,569,422,92,30,deep);
    if(!chosen){
      const r=31;
      dot(104,616.5,r,'#426582');
      c.strokeStyle='#FFCA47';c.lineWidth=6;c.lineCap='round';
      c.beginPath();c.arc(104,616.5,r,-Math.PI*.5,Math.PI*(1.5-2*p));c.stroke();
      label(pad(Math.ceil(remaining)),104,616,28,white,50,'center');
      label('可暂停作答',297,615,34,white,272,'center');
    }else{
      dot(105,616,32,'#76E0AB');
      c.strokeStyle=teal;c.lineWidth=6;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(91,617);c.lineTo(101,627);c.lineTo(120,605);c.stroke();
      label('选 '+e.letter+'　看推演',294,615,32,white,278,'center')
    }
    c.restore()
  }
  function frame(e,i){
    assert(e.start<=i&&i<e.end);
    if(i<e.base)board(e,(i-e.start)/fps);
    else{
      const t=(i-e.base)/fps;
      pen.draw(e.film,t,{paused:t>=e.film.nodes[0].recap})
    }
    for(const at of [e.base,e.start,e.end]){
      if(at===0||e.final&&at===e.end)continue;
      const dt=(i-at)/fps;
      if(Math.abs(dt)>=.29)continue;
      // 快速翻过题面，片头和片尾始终完整。
      c.save();c.scale(s,s);c.translate(3390*ease((dt+.29)/.58)-1680,0);
      c.transform(1,0,.22,1,0,0);c.fillStyle='#8CD0EA';c.fillRect(-274,0,1614,720);
      c.fillStyle=sky;c.fillRect(-357,0,1607,720);c.restore()
    }
    return canvas
  }
  return {canvas,frame,layout}
}

function proof(request){
  const all=Array.from({length:10},(_,k)=>lesson(k+1));
  const entries=all.flatMap(u=>u.items);
  const {frame}=makePainter(960);
  const ids=request.length?request:['01','11','23','60','76'];
  const w=432,h=w*9/16;
  const grid=createCanvas(3*(w+2),ids.length*(h+2)),g=grid.getContext('2d');
  g.imageSmoothingQuality='high';
  for(const [j,id] of ids.entries()){
    const e=entries[Number(id)-1];assert(e&&e.id===id);
    for(const [x,i] of [e.start+fps,e.base-fps,e.end-fps].entries())
      g.drawImage(frame(e,i),x*(w+2),j*(h+2),w,h);
  }
  fs.writeFileSync(path.join(proofs,'drill-sheet.jpg'),grid.toBuffer('image/jpeg',94));
  for(const e of entries)for(const t of [e.start+24,e.base-24,e.base+24,e.end-24])frame(e,t);
  console.log('核对了',entries.length,'道题，合计',all.reduce((a,v)=>a+v.frames,0),'帧')
}

const {paths,done,run}=subtitleMovie({dir,tmp,lesson,makePainter,proof});
module.exports={lesson,makePainter,fps,paths,dir,tmp,done};
if(require.main===module)run(process.argv[2],process.argv.slice(3)).catch(e=>{console.error(e);process.exitCode=1});
