'use strict';
// 读取真实打包页，通过模拟视频事件检查逐题跳转、拖动、看完、连播与离线回退。
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const details=process.argv.includes('--details'),exercises=process.argv.includes('--exercises'),canvas=process.argv.includes('--canvas');
const family=r=>exercises?r?.chapter:r?.film.id;
const chain=details?'#detailChain':exercises?'#solveChain':'#pageChain';
const html=execFileSync('python3',['-B','-c',[
  'import sys, csv, io',details?'from package import detail_plan as page_plan,detail_assets as page_assets':exercises?'from package import exercise_plan as page_plan,exercise_assets as page_assets,exercise_page':'from package import page_plan,page_assets',
  'rows=page_plan(); files=page_assets(rows)',
  "listing=files['"+(details?'分步精讲':exercises?'章末解题':'按页推演')+".m3u8'].decode().splitlines()",
  "assert listing[2::2]==[q['file']for q in rows] and listing[0]=='#EXTM3U'",
  "sheet=list(csv.reader(io.StringIO(files['"+(details?'小节与时间':exercises?'题号与时间':'页码与时间')+".tsv'].decode('utf-8-sig')),delimiter='\\t'))",
  'assert len(sheet)=='+(details?488:exercises?239:789)+' and len({len(v)for v in sheet})==1',
  "assert [int(s["+(exercises||details?3:0)+"])for s in sheet[1:]]==sorted(e['page']for q in rows for e in q['items'])",
  "assert not any(x.lstrip().startswith(('=', '+','-','@'))for row in sheet for x in row)",
  "assert set(s[5]for s in sheet[1:])==set(listing[2::2])",
  canvas&&exercises?"sys.stdout.buffer.write(exercise_page())":"sys.stdout.buffer.write(files['index.html'])"
].join('\n')],{encoding:'utf8',cwd:__dirname,maxBuffer:8e6});
assert(!/__([A-Z_]{3,})__/.test(html),'离线模板替换不完整');
function load(local=false,delayed=false){
  const errors=[],virtualConsole=new VirtualConsole();
  virtualConsole.on('jsdomError',e=>errors.push(e));
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole,
    url:(local?'file:///course/':'https://offline.example.org/')+'index.html'+(details?'#details':exercises?'#exercises':'#pages')});
  const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
  const event=k=>new w.Event(k);
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  const surface=createCanvas(390,219);w.HTMLCanvasElement.prototype.getContext=()=>surface.getContext('2d');w.Path2D=Path2D;
  w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
  Object.defineProperty(d,'hidden',{get(){return !!this.off}});
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return 390}});
  const media=w.HTMLMediaElement.prototype;
  Object.defineProperties(media,{
    currentTime:{get(){return this.t||0},set(t){assert(Number.isFinite(t)&&t>=0);this.t=t}},
    readyState:{get(){return !delayed||this.ready?1:0}},
    paused:{get(){return !this.playing}},
    ended:{get(){return !!this.over}}
  });
  media.load=function(){this.playing=false;this.loaded=true};
  media.play=function(){this.playing=true;this.dispatchEvent(event('play'));return Promise.resolve()};
  media.pause=function(){if(!this.playing)return;this.playing=false;this.dispatchEvent(event('pause'))};
  postcss.parse($('style').textContent);
  for(const tag of all('script'))w.eval(tag.textContent);
  assert.equal(all(exercises?'.exTile':'.studyRow').length,24);
  assert.equal($('#noSave').hidden,!local);
  const rows=Array.from(details?w.RouteExplanations:exercises?w.RouteChecks:w.RoutePages);
  assert.equal(rows.length,details?487:exercises?238:788);
  const path=r=>details?'#explain/'+r.key:exercises?'#solve/'+r.chapter+'/'+r.part:'#study/'+r.page+'/'+r.code;
  function go(url){
    const hash=typeof url==='string'?url:path(url);
    if(local)w.location.hash=hash;else w.history.replaceState(null,'',hash);
    w.dispatchEvent(event('hashchange'))
  }
  const times=new Map();let offset=0;
  const byCode=new Intl.Collator('en',{numeric:true});
  const order=details?[...rows].sort((a,b)=>byCode.compare(a.key,b.key)):rows;
  for(const [i,r]of order.entries()){
    if((details?order[i-1]?.chapter:family(order[i-1]))!==(details?r.chapter:family(r)))offset=0;
    times.set(r,offset/24);offset+=r.frames
  }
  const close=()=>{assert.deepEqual(errors,[]);w.close()};
  return {d,w,event,$,all,go,rows,times,path,close}
}
function routeTest(){
  const {d,w,event,$,all,go,rows,times,path,close}=load();
  const full=process.argv.includes('--full');
  const picks=full?rows:rows.filter((r,i)=>i<12||r.key==='21.2.2/2'||[101,231,234,770,771,772,787,788].includes(r.key)||family(rows[i-1])!==family(r)||family(rows[i+1])!==family(r));
  let seen=0,steps=0,pictures=0;
  for(const r of picks){
    go(r);const v=$('video'),n=r.film.nodes[0],offset=times.get(r),dest=path(r);
    assert(v?.loaded&&v.paused&&v.muted&&v.playsInline);
    assert.equal(v.currentTime,offset);
    const src=v.getAttribute('src');
    assert(src.startsWith(String(details?r.chapter:family(r)).padStart(2,'0')+' ')&&src.endsWith('.mp4'));
    assert.equal($('.pageMovieInfo a').getAttribute('href'),src+'#t='+offset.toFixed(5)+','+((offset*24+r.frames)/24).toFixed(5));
    assert.equal($('.caseOrigin a').getAttribute('href'),'https://zhixu-pm-route.lattercroft2.chatgpt.site/#film/'+r.film.id+'/'+r.origin);
    assert.equal($('.studyScript').open,false);assert.equal($('.lensCap').hidden,false);
    assert.equal($('.lensCap span').textContent,r.film.subs[0][2]);
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
    assert.equal($('.lensQueue [aria-current]').hash,dest);
    assert.equal(all('.lensStops button').length,n.steps.length+1);
    if(seen<2||full||seen%23===0){
      const plan=w.RouteStill.plan(r.film),i=plan.findIndex(b=>b.step?.drawing);
      const spot=i<0?plan.find(b=>b.step):plan[i];
      $('.lensStart').click();assert(!v.paused);
      const button=$('.lensControls .clipStill');
      assert(button&&button.getAttribute('aria-haspopup')==='dialog');button.click();
      const dialog=$('.stillDialog[open]');assert(dialog&&v.paused&&$('.stillPane svg'));
      assert.equal(all('.stillHead option').length,plan.length);
      const select=$('.stillHead select');
      select.value=String(plan.indexOf(spot));select.dispatchEvent(event('change'));
      assert.equal($('.stillRead h2').textContent,spot.title);
      assert.equal($('.stillFocus').textContent,spot.step.label);
      const cue=spot.cues.at(-1);
      all('.stillLines button').at(-1).click();
      assert($('.stillLines [aria-pressed=true]').textContent.includes(cue[2]));
      assert.equal(v.currentTime,offset);
      $('[data-still="4"]').click();
      assert.equal($('.stillPane').style.getPropertyValue('--still-width'),'400%');
      $('[data-still="play"]').click();
      assert(!v.paused&&!$('.stillDialog[open]'));
      assert(Math.abs(v.currentTime-(offset+cue[0]))<1e-5,dest);
      assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
      d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'v'}));
      assert($('.stillDialog[open]')&&v.paused);
      $('[data-still="back"]').click();assert(v.paused&&d.activeElement===v);
      assert(Math.abs(v.currentTime-(offset+cue[0]))<1e-5,dest)
    }
    for(const [i,step]of n.steps.entries()){
      all('.lensStops button')[i].click();steps++;
      assert.equal(v.currentTime,offset+(step.at+.34));
      assert.equal($('.conceptExplanation.current b').textContent,step.title);
      assert.equal($('.lensStops [aria-pressed="true"]').textContent,step.title);
      assert($('.lensCap b').textContent.includes(step.cause));
      if(step.drawing){
        $('.conceptExplanation.current [data-case-figure]').click();pictures++;
        assert.equal(v.currentTime,offset+((n.steps[i+1]?.at??n.recap)-.75))
      }
    }
    all('.lensStops button').at(-1).click();
    assert.equal($('.lensCap span').textContent,n.takeaway);
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
    assert(Math.abs(v.currentTime-(offset+r.frames/24-.12))<.00001);
    const rail=$('.lensControls input');rail.value=String(r.film.duration);rail.dispatchEvent(event('input'));v.dispatchEvent(event('timeupdate'));
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false','拖动不能直接记为已看完');
    assert(v.paused);
    $('.lensStart').click();assert(!v.paused);assert.equal(v.currentTime,offset);
    v.currentTime=(offset+r.frames/24)-.03;v.dispatchEvent(event('timeupdate'));
    assert(v.paused);assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
    assert.equal(w.location.hash,dest);seen++;
    const sibling=rows[rows.indexOf(r)+1];
    if(family(sibling)===family(r)){
      assert.equal($('.clipNext').hash,path(sibling));assert($(chain))
    }else{
      assert(!$(chain));assert.equal($('.clipNext').hash,details?sibling?'#details/'+sibling.film.id:'#details':exercises?sibling?'#exercises/'+sibling.chapter:'#exercises':sibling?'#pages/'+sibling.film.id:'#pages')
    }
  }
  if(full){assert.equal(steps,details?1700:exercises?714:2364);assert.equal(pictures,details?692:exercises?284:433)}
  const pick=rows[details?0:1];go(pick);$('.clipToggle').click();
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
  const v=$('video');$(chain).click();$('.lensStart').click();
  assert(!v.paused);d.off=true;d.dispatchEvent(event('visibilitychange'));assert(v.paused);d.off=false;
  $('.lensStart').click();v.currentTime=times.get(pick)+pick.film.duration;v.dispatchEvent(event('timeupdate'));
  assert.equal(w.location.hash,path(rows[details?1:2]));w.dispatchEvent(event('hashchange'));
  assert(!$('video').paused);assert.equal($(chain).checked,true);
  assert(!v.hasAttribute('src'),'切换后旧视频仍保持加载状态');
  const last=rows[details?2:exercises?10:3];go(last);assert(!$(chain));
  const x=$('video');$('.lensStart').click();x.over=true;x.dispatchEvent(event('ended'));
  assert.equal(w.location.hash,path(last));assert(x.paused);
  go(rows[details?3:exercises?11:4]);assert.equal($(chain).checked,false);
  $('.lensExpand').click();assert(d.body.classList.contains('lensCinema'));
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert(!d.body.classList.contains('lensCinema'));
  if(details){
    go('#details/01');assert.equal(all('.studyRow.clipSeen').length,3);
    go('#details/chapter/21');assert.equal($('#detailKind').value,'c21');
    const example=rows.find(q=>q.key==='21.2.2/2');
    go(path(example)+'/at/2');assert($('.studyScript').open);
    assert.equal($('video').currentTime,times.get(example)+(example.film.nodes[0].steps[1].at+.34));
    assert.equal($('.conceptExplanation.current b').textContent,example.film.nodes[0].steps[1].title);
  }else if(exercises){
    go('#exercises/1');assert.equal(all('.studyRow.clipSeen').length,11);
    go('#exercises/21');assert.equal($('#exChapter').value,'21')
  }else{
  go('#pages/cards');
  $('#pageWord').value='BVC';$('#pageWord').dispatchEvent(event('input'));
  assert.equal($('.recallPin').dataset.retry,'546/18.7.1');$('.recallPin').click();
  go('#pages/retry');assert.equal($('.recallFlip a').hash,'#study/546/18.7.1');
  go($('.recallFlip a').hash);assert($('video'));assert(!$('.recallReply').open);
  assert.equal($('.recallPin').getAttribute('aria-pressed'),'true');
  assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.movies.pages.1.retry')),{'546/18.7.1':true});
  $('.recallPin').click();assert.equal($('.recallPin').getAttribute('aria-pressed'),'false');
  go('#pages/p/639');assert.equal($('.studyRow').hash,'#study/639/21.3');
  go('#pages/01');assert.equal(all('.studyRow.clipSeen').length,4);
  go('#pages/chapter/21');assert.equal($('#pageKind').value,'c21');
  go('#study/114/4.2.1');assert($('video'));assert.equal($('.zoomPoint').hash,'#zoom/114');
  go('#zoom/114');assert(!$('video'));assert($('canvas'));assert(!$('.zoomCheck details').open);
  $('.caseFigure').click();assert($('.conceptExplanation.current'));
  assert.equal($('.caseOrigin a').hash,'#study/114/4.2.1');
  assert($('.caseOrigin a:nth-child(2)').getAttribute('href').startsWith('https://'));
  $('.clipToggle').click();
  assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.movies.pages.1.closeups')),{'114':true});
  go($('.caseOrigin a').hash);assert($('video'));assert($('.zoomPoint'));
  go('#study/239/8.1.3');assert.equal($('.zoomPoint').hash,'#zoom/239-8.1.3');
  go('#zoom/239-8.1.3');assert.equal($('.caseOrigin a').hash,'#study/239/8.1.3');
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');$('.clipToggle').click();
  go('#zoom/239');assert.equal($('.caseOrigin a').hash,'#study/239/8.1.4');
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
  go('#zoom/239-8.1.3');assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true');
  assert.deepEqual(JSON.parse(w.localStorage.getItem('zhixu.pm.movies.pages.1.closeups')),{'114':true,'239-8.1.3':true});
  go('#zoom/chapter/4');assert($('.zoomRow[href="#zoom/114"].clipSeen'));
  }
  close();
  console.log((details?'精讲':exercises?'章末':'按页')+' MP4 已检查 '+seen+' 段、'+steps+' 个步骤和 '+pictures+' 个图解，章节定位、看完标记、进度条、连续播放和窄屏显示通过。')
}
function restricted(){
  const {d,w,event,$,go,rows,times,close}=load(true,true);
  const r=details?rows.find(q=>q.key==='21.2.2/2'):rows[exercises?202:786];go(r);
  const v=$('video');
  assert(v.loaded&&v.paused);assert.equal(v.currentTime,0);
  $('.lensStops button').click();v.ready=true;v.dispatchEvent(event('loadedmetadata'));
  assert.equal(v.currentTime,times.get(r)+(r.film.nodes[0].steps[0].at+.34));
  $('.clipStill').click();assert($('.stillDialog[open] .stillPane svg'));
  v.dispatchEvent(event('error'));
  assert(!$('.stillDialog'));assert($('.clipStill'));
  assert(!$('video'));assert($('canvas'));assert($('.view').textContent.includes('已切换到随包动画'));
  $('.lensStops button').click();assert.equal($('.conceptExplanation.current b').textContent,r.film.nodes[0].steps[0].title);
  $('.clipToggle').click();go(details?'#details/chapter/21':exercises?'#exercises/21':'#pages/p/639');assert($('.clipSeen'));
  go(rows[details?15:exercises?203:787]);assert($('video'));
  w.Path2D=undefined;$('video').dispatchEvent(event('error'));assert($(exercises?'.solveScript':'.studyScript').open);
  assert($('.view').textContent.includes('当前设备无法绘制动画'));
  $('.clipStill').click();assert($('.stillDialog[open] .stillPane svg'));
  assert(!$('.stillFoot [data-still="play"]'));$('[data-still="next"]').click();
  assert($('.stillRead h2').textContent);$('[data-still="back"]').click();assert(!$('.stillDialog[open]'));
  d.dispatchEvent(event('visibilitychange'));close();
  console.log('延迟加载、缺少 MP4 时切换动画、不支持绘图时显示讲解及本地存储受限均通过。')
}
function standalone(){
  const {w,go,rows,$,all,close}=load();
  for(const r of rows.filter(r=>r.part===1||process.argv.includes('--full'))){
    go(r);assert($('canvas'));assert(!$('video'));
    assert.equal($('.caseOrigin a').getAttribute('href'),'index.html#film/'+r.film.id+'/'+r.origin);
    assert.equal($('.exAnswerText').textContent,r.answer);
    all('.lensStops button').at(-1).click();
    assert.equal($('.lensCap span').textContent,r.film.nodes[0].takeaway);
    $('.clipToggle').click();assert.equal($('.clipToggle').getAttribute('aria-pressed'),'true')
  }
  go('#exercises');assert.equal(all('.exTile').length,24);
  w.Path2D=undefined;go(rows.at(-1));assert($('.solveScript').open);close();
  console.log('离线章末解题独立页通过，题目、跳转、全景、答案、标记和无画布回退正常。')
}
try{if(exercises&&canvas)standalone();else{routeTest();restricted()}}catch(e){console.error(e.stack?.slice(0,800));process.exitCode=1}
