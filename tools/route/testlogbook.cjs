'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom');
const {build,compile}=require('./logbook.cjs');
const index=JSON.parse(fs.readFileSync(path.join(__dirname,'../../web/route/index-data.js'),'utf8')
  .replace(/^window\.RouteIndex=/,'').trim().replace(/;$/,''));
const records=compile(true);
const source=fs.readFileSync(path.join(__dirname,'logbook.txt'),'utf8');
for(const [key,replacement] of [
  ['01|6.2.3|00|63|','01|6.2.3|00|01|'],
  ['01|6.2.3|00|63|','01|6.2.4|00|63|'],
  ['+35|39|','+36|39|'],
  ['+35|39|','+35|999|'],
  ['+40|44|','+35|44|']
]){
  assert(source.includes(key));
  assert.throws(()=>build(source.replace(key,replacement)),assert.AssertionError);
}
const page=execFileSync('python3',['-B','-c',
  'import start,sys;from package import INDEX,WEB;sys.stdout.buffer.write(start.logbook(INDEX,WEB))'],
  {cwd:__dirname,encoding:'utf8',maxBuffer:1024*1024});
assert(!/<script[^>]*\ssrc=|<link[^>]*\shref=|__[A-Z_]+__/.test(page));
const vc=new VirtualConsole(),faults=[];
vc.on('jsdomError',e=>faults.push(e));
const dom=new JSDOM(page,{
  url:'file:///course/三馆项目档案.html#logbook/01',runScripts:'dangerously',virtualConsole:vc,
  beforeParse(w){
    w.scrollTo=()=>{};
    w.HTMLElement.prototype.scrollIntoView=function(){};
    w.innerWidth=345;
  }
});
const win=dom.window,doc=win.document,$=s=>doc.querySelector(s),all=s=>Array.from(doc.querySelectorAll(s));
const root='小约的项目课/',player=root+'index.html',library='从这里开始.html';
const ref=(id,at)=>player+'#film/'+id+'/'+(at??index.units[records[+id-1].code].at);
function go(id){
  dom.reconfigure({url:'file:///course/三馆项目档案.html#logbook/'+id});
  win.dispatchEvent(new win.HashChangeEvent('hashchange'));
  assert.deepEqual(faults,[])
}
function href(sel){return $(sel).getAttribute('href')}
assert.deepEqual(faults,[]);
assert.equal(href('.logHeader a'),library);
assert.equal(href('.logHeader .btn'),player);
const visited=new Set();
let jumps=0;
for(const r of records){
  go(r.id);
  const f=index.films[+r.id-1];
  assert.equal($('.logCard h2').textContent,r.title);
  assert.equal(href('.logStage [aria-current]'),'#logbook/'+r.id);
  assert.equal(all('.logStages a').length,index.stages.length);
  assert.equal(href('.logStages [aria-current]'),'#logbook/'+index.films.find(it=>it.stage===f.stage).id);
  assert.equal(href('.logCard .logActions a'),ref(r.id));
  assert.equal(href('.logField:first-child a'),r.from==='00'?root+'视频/00.mp4':ref(r.from));
  assert.equal(href('.logField:last-child a'),r.id==='75'?root+'workbook.pdf#page=22':ref(r.to==='00'?'59':r.to));
  assert.equal(href('.logOpen a'),player+'#film/'+r.id);
  if(f.stage<11)assert.equal(href('.logOpen a+a'),root+'阶段导览.html#tour/'+f.stage+'/'+f.id);
  else assert.equal(all('.logOpen a').length,1);
  if(r.id==='75')assert.equal(href('.logFoot a+a'),root+'书车结业推演.html');
  if(+r.id<75)assert.equal(href('.logFoot a:last-child'),'#logbook/'+index.films[+r.id].id);
  for(const [i,a] of all('.logAside a').entries()){
    assert.equal(a.getAttribute('href'),ref(f.id,r.spots[i].at));
    jumps++;
  }
  for(const link of all('a')){
    assert(link.textContent.trim()&&!/null|undefined/.test(link.getAttribute('href')));
    const target=new URL(link.href);
    assert.equal(target.protocol,'file:');
    assert(target.pathname.startsWith('/course/'));
    if(target.hash.startsWith('#logbook/')){
      assert.equal(target.pathname,win.location.pathname);
      const id=target.hash.split('/')[1];
      assert.equal(records[+id-1].id,id);
      visited.add(id)
    }
  }
}
go('000');
assert.equal($('.logCard h2').textContent,records[0].title);
assert.equal(jumps,40);assert.equal(visited.size,76);
assert.deepEqual(faults,[]);
dom.window.close();
console.log('离线三馆项目档案核对完毕。76 条记录、40 处字幕提示、导览和结业去向均通过。');
