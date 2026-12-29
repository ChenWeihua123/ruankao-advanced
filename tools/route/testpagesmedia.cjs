'use strict';
// 读取真实打包页，通过模拟视频事件检查逐题跳转、拖动、看完、连播与离线回退。
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'),postcss=require('postcss');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const html=execFileSync('python3',['-B','-c',[
  'import sys, csv, io','from package import page_plan,page_assets',
  'rows=page_plan(); files=page_assets(rows)',
  "listing=files['按页推演.m3u8'].decode().splitlines()",
  "assert listing[2::2]==[q['file']for q in rows] and listing[0]=='#EXTM3U'",
  "sheet=list(csv.reader(io.StringIO(files['页码与时间.tsv'].decode('utf-8-sig')),delimiter='\\t'))",
  'assert len(sheet)==789 and len({len(v)for v in sheet})==1',
  "assert [int(s[0])for s in sheet[1:]]==sorted(e['page']for q in rows for e in q['items'])",
  "assert not any(x.lstrip().startswith(('=', '+','-','@'))for row in sheet for x in row)",
  "assert set(s[5]for s in sheet[1:])==set(listing[2::2])",
  "sys.stdout.buffer.write(files['index.html'])"
].join('\n')],{encoding:'utf8',cwd:__dirname,maxBuffer:5e6});
assert(!/__([A-Z_]{3,})__/.test(html),'离线模板替换不完整');
function load(local=false,delayed=false){
  const errors=[],virtualConsole=new VirtualConsole();
  virtualConsole.on('jsdomError',e=>errors.push(e));
  const dom=new JSDOM(html,{runScripts:'outside-only',virtualConsole,
    url:(local?'file:///course/':'https://offline.example.org/')+'index.html#pages'});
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
  assert.equal(all('.studyRow').length,24);
  assert.equal($('#noSave').hidden,!local);
  const rows=Array.from(w.RoutePages);
  assert.equal(rows.length,788);
  const path=r=>'#study/'+r.page+'/'+r.code;
  function go(url){
    const hash=typeof url==='string'?url:path(url);
    if(local)w.location.hash=hash;else w.history.replaceState(null,'',hash);
    w.dispatchEvent(event('hashchange'))
  }
  const times=new Map();let offset=0;
  for(const r of rows){
    if(rows[r.key-2]?.film.id!==r.film.id)offset=0;
    times.set(r,offset/24);offset+=r.frames
  }
  const close=()=>{assert.deepEqual(errors,[]);w.close()};
  return {d,w,event,$,all,go,rows,times,path,close}
}
function routeTest(){
  const {d,w,event,$,all,go,rows,times,path,close}=load();
  const full=process.argv.includes('--full');
  const picks=full?rows:rows.filter((r,i)=>[1,2,3,4,101,231,234,770,771,772,787,788].includes(r.key)||rows[i-1]?.film.id!==r.film.id);
  let seen=0,steps=0,pictures=0;
  for(const r of picks){
    go(r);const v=$('video'),n=r.film.nodes[0],offset=times.get(r),dest=path(r);
    assert(v?.loaded&&v.paused&&v.muted&&v.playsInline);
    assert.equal(v.currentTime,offset);
    const src=v.getAttribute('src');
    assert(src.startsWith(r.film.id+' ')&&src.endsWith('.mp4'));
    assert.equal($('.pageMovieInfo a').getAttribute('href'),src+'#t='+offset.toFixed(5)+','+((offset*24+r.frames)/24).toFixed(5));
    assert.equal($('.caseOrigin a').getAttribute('href'),'https://zhixu-pm-route.lattercroft2.chatgpt.site/#film/'+r.film.id+'/'+r.origin);
    assert.equal($('.studyScript').open,false);assert.equal($('.lensCap').hidden,false);
    assert.equal($('.lensCap span').textContent,r.film.subs[0][2]);
    assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
    assert.equal($('.lensQueue [aria-current]').hash,dest);
    assert.equal(all('.lensStops button').length,4);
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
    const sibling=rows[r.key];
    if(sibling?.film.id===r.film.id){
      assert.equal($('.clipNext').hash,path(sibling));assert($('#pageChain'))
    }else{
      assert(!$('#pageChain'));assert.equal($('.clipNext').hash,sibling?'#pages/'+sibling.film.id:'#pages')
    }
  }
  if(full){assert.equal(steps,2364);assert.equal(pictures,433)}
  const pick=rows[1];go(pick);$('.clipToggle').click();
  assert.equal($('.clipToggle').getAttribute('aria-pressed'),'false');
  const v=$('video');$('#pageChain').click();$('.lensStart').click();
  assert(!v.paused);d.off=true;d.dispatchEvent(event('visibilitychange'));assert(v.paused);d.off=false;
  $('.lensStart').click();v.currentTime=times.get(pick)+pick.film.duration;v.dispatchEvent(event('timeupdate'));
  assert.equal(w.location.hash,path(rows[2]));w.dispatchEvent(event('hashchange'));
  assert(!$('video').paused);assert.equal($('#pageChain').checked,true);
  assert(!v.hasAttribute('src'),'切换后旧视频仍保持加载状态');
  const last=rows[3];go(last);assert(!$('#pageChain'));
  const x=$('video');$('.lensStart').click();x.over=true;x.dispatchEvent(event('ended'));
  assert.equal(w.location.hash,path(last));assert(x.paused);
  go(rows[4]);assert.equal($('#pageChain').checked,false);
  $('.lensExpand').click();assert(d.body.classList.contains('lensCinema'));
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert(!d.body.classList.contains('lensCinema'));
  go('#pages/p/639');assert.equal($('.studyRow').hash,'#study/639/21.3');
  go('#pages/01');assert.equal(all('.studyRow.clipSeen').length,4);
  go('#pages/chapter/21');assert.equal($('#pageKind').value,'c21');
  close();
  console.log('按页 MP4 已检查 '+seen+' 段、'+steps+' 个步骤和 '+pictures+' 个图解，章节定位、看完标记、进度条、同集连播和窄屏显示通过。')
}
function restricted(){
  const {d,w,event,$,go,rows,times,close}=load(true,true);
  const r=rows[786];go(r);
  const v=$('video');
  assert(v.loaded&&v.paused);assert.equal(v.currentTime,0);
  $('.lensStops button').click();v.ready=true;v.dispatchEvent(event('loadedmetadata'));
  assert.equal(v.currentTime,times.get(r)+(r.film.nodes[0].steps[0].at+.34));
  v.dispatchEvent(event('error'));
  assert(!$('video'));assert($('canvas'));assert($('.view').textContent.includes('已切换到随包动画'));
  $('.lensStops button').click();assert.equal($('.conceptExplanation.current b').textContent,r.film.nodes[0].steps[0].title);
  $('.clipToggle').click();go('#pages/p/639');assert($('.clipSeen'));
  go(rows[787]);assert($('video'));
  w.Path2D=undefined;$('video').dispatchEvent(event('error'));assert($('.studyScript').open);
  assert($('.view').textContent.includes('当前设备无法绘制动画'));
  d.dispatchEvent(event('visibilitychange'));close();
  console.log('延迟加载、缺少 MP4 时切换动画、不支持绘图时显示讲解及本地存储受限均通过。')
}
try{routeTest();restricted()}catch(e){console.error(e.stack?.slice(0,800));process.exitCode=1}
