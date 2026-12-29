'use strict';
// 视频版每段先走完项目情境，再停在决策点。只用播放器观看也能作答和复核。
// 网页逐项回链的三张主课表，可按过程编号查第 8 至第 17 章。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const {root,local,glyphs}=require('./story.cjs');
const {srt}=require('./film.cjs');
const {setup,proofs}=require('./render.cjs');
const {subtitleMovie,fps,seconds,hash,sourceIDs}=require('./silent.cjs');
const {compile}=require('./handoff.cjs');
const art=require('../../web/route/handoff-art.js');
const source=sourceIDs('handoff-video.cjs','../../web/route/handoff-art.js');
const dir=path.join(root,'exports','小约的项目课','视频'),tmp=path.join(local,'handoff');
const rows=compile(true),pad=n=>String(n).padStart(2,'0');
function lesson(k=1){
  assert.equal(k,1);
  const id='49-processes',name='49个过程贯通练习',title='一笔超时预约 · 49 个过程贯通练习';
  const items=[],chapters=[],subs=[];
  let frames=0,answers=0;
  for(const r of rows){
    const {key,film,ask,answer,why,options}=r,n=film.nodes[0],label=pad(key)+' · '+film.title;
    const start=frames,base=start,prompt=start+r.frames,letter='ABC'[answer];
    const read=Math.ceil(1.95+glyphs(ask+options.join(''))/4.9),explain=Math.ceil(2+glyphs(why)/4.65);
    const revealAt=prompt+fps*read,end=revealAt+fps*explain;
    const cap=(t,s,msg)=>subs.push([seconds(t),seconds(s),msg]);
    cap(start,start+Math.round(n.at*fps)-2,film.title+'\n'+film.question);
    for(const [a,b,s]of film.subs){
      const step=n.steps.findLast(q=>q.at<=a);
      cap(start+Math.round(a*fps),start+Math.round(b*fps),(a-step.at<.33?step.code+' '+step.title+'　'+step.cause+'\n':'')+s)
    }
    cap(start+Math.round(n.recap*fps)+2,prompt-4,n.takeaway);
    cap(prompt+4,revealAt-1,ask+'\n'+options.map((s,i)=>'ABC'[i]+'　'+s).join('\n'));
    cap(revealAt,end-3,'选 '+letter+'　'+options[answer]+'\n'+why);
    const banner={...film,duration:read+explain,summary:{at:read+explain},subs:[],
      nodes:[{...n,at:0,steps:[{at:0,action:'book',label:'',title:'',cause:''}],recap:read+explain,outro:read+explain}]};
    items.push({id:key,film,label,start,base,prompt,revealAt,end,letter,ask,answer,why,options,banner});
    chapters.push({label,start,end});frames=end;answers+=explain
  }
  for(const [i,[a,b,s]]of subs.entries())assert(a>=0&&b>a&&s&&b<=seconds(frames)&&(!i||a>=subs[i-1][1]));
  const caption=srt({subs});
  const meta=';FFMETADATA1\ntitle='+title+'\nartist=知序 · 小约的项目课\nalbum=信息系统项目管理师 · 贯通练习\ncomment=试点后的新项目，数字独立计算。各过程可以往复和并行，此处按实例选取观察时点。\n'+
    chapters.map(o=>'[CHAPTER]\nTIMEBASE=1/'+fps+'\nSTART='+o.start+'\nEND='+o.end+'\ntitle='+o.label+'\n').join('');
  const signature=hash(JSON.stringify({items,source,meta,caption}));
  return {id,k,name,title,items,chapters,meta,frames,subs,caption,answers,signature}
}
const ink='#202E49',muted='#425E78',blue='#166ECC',sky='#DDF1FA',teal='#067562',white='#FFF';
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function makePainter(width){
  const {canvas,ctx:c,pen}=setup(width,art),scale=width/1280,layout=new Map();
  function rect(x,y,w,h,r,color){
    if(w<=0)return;
    c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.fillStyle=color;c.fill()
  }
  function font(size){c.font='700 '+size+'px MGBold'}
  function text(s,x,y,size,maxW,fg=ink,align='left'){
    font(size);c.fillStyle=fg;c.textAlign=align;c.textBaseline='alphabetic';
    assert(c.measureText(s).width<=maxW*1.075,s);
    c.fillText(s,x,y+size*.365,maxW)
  }
  function lines(s,maxW,maxLines,fs){
    const key=[s,maxW,maxLines,fs].join('|');
    if(layout.has(key))return layout.get(key);
    for(let k=fs;k>=fs-6;k--){
      font(k);
      const chars=Array.from(s),cache=new Map();
      function split(i,n){
        const key=n*1000+i;
        if(cache.has(key))return cache.get(key);
        const tail=chars.slice(i).join('').trim();
        if(c.measureText(tail).width<=maxW)return [tail];
        if(n===1)return null;
        let best,amount=Infinity;
        for(let j=i+1;j<chars.length;j++){
          if(/[\d.]/.test(chars[j-1])&&/[\d.%×＋＝]/.test(chars[j])||/[（“《×＋＝]/.test(chars[j-1])||/[，、。？！：”）》]/.test(chars[j]))continue;
          const a=chars.slice(i,j).join('').trim();
          if(!a||c.measureText(a).width>maxW)break;
          const rest=split(j,n-1);if(!rest)continue;
          const minRows=Math.max(1,Math.ceil(c.measureText(tail).width/maxW));
          const cost=Math.abs(a.length-tail.length/minRows)+(/[。？！、，]/.test(a.at(-1))?0:7)+
            (/^[时分元天号万]/.test(chars[j])&&/\d/.test(a.at(-1))?10:0)+
            (rest.length+1>minRows?6:0)+(rest.at(-1).length<4?14:0);
          if(cost<amount){amount=cost;best=[a,...rest]}
        }
        cache.set(key,best);return best
      }
      const list=split(0,maxLines);
      if(list){const result={list,k};layout.set(key,result);return result}
    }
    throw Error('请缩短题干 '+s)
  }
  function multi(t,x,y,size,w,max=2,col=ink){
    const {list,k}=lines(t,w,max,size);
    for(const [i,s]of list.entries())text(s,x,y+(i-(list.length-1)/2)*k*1.32,k,w,col);
  }
  function decision(e,i){
    const done=i>=e.revealAt,t=(i-e.prompt)/fps,timer=Math.max(0,(e.revealAt-i)/(e.revealAt-e.prompt));
    c.save();c.scale(scale,scale);
    rect(0,0,1280,720,0,sky);
    // 只取小约所在的画面，避免底层对白和编号遮住题干。
    c.save();c.beginPath();c.roundRect(40,251,358,417,31);c.clip();
    c.translate(-56,95);c.scale(.72/scale,.72/scale);pen.draw(e.banner,t,{paused:true,captions:false});c.restore();
    rect(39,26,1202,206,32,'#B5DAEA');rect(39,20,1202,206,32,white);
    rect(69,43,191,46,23,done?teal:blue);
    text((done?'核对思路  ':'自己判断  ')+pad(e.id),165,65,26,165,white,'center');
    text('超时预约  /  '+e.film.title,293,65,27,830,muted);
    text(pad(e.id)+' / 11',1201,65,26,118,muted,'right');
    multi(e.ask,78,151,38,1120);
    if(done){
      rect(420,251,822,413,32,white);
      rect(442,274,781,118,24,'#DDF7EA');
      rect(465,300,65,65,33,teal);
      text(e.letter,497,331,37,52,white,'center');
      multi(e.options[e.answer],564,330,36,624,2,teal);
      multi(e.why,469,514,33,736,5);
      rect(444,638,777*ease((i-e.revealAt)/(e.end-e.revealAt)),8,5,teal);
    }else for(let j=0;j<3;j++){
      const y=250+145*j;
      rect(420,y+5,822,122,27,'#B7D9E3');rect(420,y,822,122,27,white);
      rect(455,y+27,67,67,34,'#DFF1FF');
      text('ABC'[j],488,y+60,37,53,blue,'center');
      multi(e.options[j],552,y+59,35,645);
    }
    rect(40,564,358,105,25,ink);
    const footer=done?(e.id==='11'?'复述这次交接':'说出你的理由'):'还剩 '+Math.ceil(timer*(e.revealAt-e.prompt)/fps)+' 秒';
    text(footer,218,609,33,319,white,'center');
    rect(76,643,286*(done?1:timer),8,5,done?'#79DFBD':'#FFD96F');
    c.restore()
  }
  function frame(e,i){
    assert(i>=e.start&&i<e.end);
    if(i<e.prompt){
      const t=(i-e.start)/fps;
      pen.draw(e.film,t,{paused:t>=e.film.nodes[0].recap})
    }else decision(e,i);
    for(const at of [e.prompt,e.start,e.end]){
      if(at===0||e.id==='11'&&at===e.end||Math.abs(at-i)>6)continue;
      const dt=(i-at)/6;
      c.save();c.scale(scale,scale);c.translate(3400*ease((dt+1)/2)-1725,0);
      c.transform(1,0,.18,1,0,0);c.fillStyle='#8CD0EA';c.fillRect(-215,0,1582,720);
      c.fillStyle=sky;c.fillRect(-308,0,1582,720);c.restore()
    }
    return canvas
  }
  return {canvas,frame,layout}
}
function proof(){
  const p=lesson(),{frame}=makePainter(960);
  function sheet(name,list,columns=3,w=448){
    const h=w*9/16,canvas=createCanvas(w*columns,h*Math.ceil(list.length/columns)),ctx=canvas.getContext('2d');
    list.forEach(([e,j],i)=>ctx.drawImage(frame(e,j),i%columns*w,Math.floor(i/columns)*h,w,h));
    fs.writeFileSync(path.join(proofs,'handoff-'+name+'.jpg'),canvas.toBuffer('image/jpeg',92))
  }
  let steps=[];
  const questions=[],summaries=[];
  for(const e of p.items){
    const n=e.film.nodes[0];
    for(const [i,s]of n.steps.entries()){
      const last=n.steps[i+1]?.at??n.recap;
      steps.push([e,e.start+Math.round((s.at+.86*(last-s.at))*fps)])
    }
    questions.push([e,e.prompt+30],[e,e.revealAt+54]);
    summaries.push([e,e.prompt-14])
  }
  for(let i=0;i<steps.length;i+=12)sheet('story-'+i,steps.slice(i,i+12));
  for(let i=0;i<questions.length;i+=10)sheet('quiz-'+i,questions.slice(i,i+10),2,544);
  sheet('summary',summaries);
  const first=p.items[0],last=p.items.at(-1);
  sheet('cuts',[[first,0],[first,first.start+Math.round(first.film.nodes[0].steps[1].at*fps)],[last,last.end-1],
    ...[-12,-4,-1,1,4,12].map(d=>[last,last.prompt+d])]);
  console.log(p.title,p.frames,p.subs.length,p.chapters.length,p.frames/fps)
}
const {paths,done,run}=subtitleMovie({dir,tmp,lesson,makePainter,proof});
function describe(published=false){
  const p=lesson(),f=paths(p);
  let record=null;
  if(published){
    assert(done(p,f),'需要核对贯通练习');
    record=JSON.parse(fs.readFileSync(f.log,'utf8'));
    assert.equal(record.frames,p.frames);assert.equal(record.subtitles,p.subs.length);assert.equal(record.chapters,p.items.length);
    assert.deepEqual(record.items,p.items.map(e=>e.id));assert(record.maxSame<fps*3&&record.compared>=p.items.length*10)
  }
  return {id:p.id,title:p.name,file:p.name+'.mp4',frames:p.frames,duration:p.frames/fps,record,
    items:p.items.map(e=>({key:e.id,title:e.film.title,at:e.start/fps,prompt:e.prompt/fps,answer:e.revealAt/fps,end:e.end/fps}))}
}
module.exports={lesson,makePainter,fps,paths,done,describe,dir,tmp};
if(require.main===module){
  const [task,...args]=process.argv.slice(2);
  if(task==='plan')process.stdout.write(JSON.stringify(describe(args.includes('--published'))));
  else run(task,[1]).catch(err=>{console.error(err);process.exitCode=1})
}
