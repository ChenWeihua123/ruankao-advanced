'use strict';
// 核对停读分镜、题目和字幕。--full 也将每个代表时点和逐句时点按同一画笔实际描成 SVG。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const folder=path.resolve(__dirname,'../../web/route');
const world=vm.createContext({window:{}});
function run(name){vm.runInContext(fs.readFileSync(path.join(folder,name+'.js'),'utf8'),world,{filename:name+'.js'})}
run('still');
const {plan,chain,notes,verdict}=world.window.RouteStill;
const full=process.argv.includes('--full'),painted=new Set(),stats={};
const movie=require('../../web/route/movie.js');
const write=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const strip=s=>write(s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
let total=0,cues=0,frames=0,tests=0,solutions=0;
const qs=new Set();
for(let i=0;i<=76;i++){
  const id=('0'+i).slice(-2);run('films/'+id);
  const film=world.window.RouteLessons[id],rows=plan(film),pen=movie.painter(null,null,false,i?null:require('../../web/route/welcome-art.js'));
  const shapes=rows.filter(r=>r.panel).map(r=>r.panel);
  assert.equal(rows.length,2+film.nodes.reduce((s,n)=>s+1+n.steps.length+n.panels.length,0));
  assert.deepEqual(shapes,film.nodes.flatMap(n=>n.panels));
  assert.equal(rows[0].at,0);assert.equal(rows.at(-1).at,film.summary.at);assert.equal(rows.at(-1).end,film.duration);
  assert.deepEqual(rows.flatMap(r=>r.cues),film.subs);
  let last=0;
  for(const [index,r]of rows.entries()){
    const {at,end,frame,node,panel:p,kind}=r;
    const key=id+' '+index+' '+r.title;
    assert(at===last&&end>at&&frame>at&&frame<end,key);
    assert(r.title&&r.why&&!/[<>]/.test(r.title),key);
    last=end;
    stats[kind]=(stats[kind]||0)+1;
    const html=notes(r),txt=strip(html);
    assert(!/(undefined|NaN|Infinity|\[object|<script|onerror=)/.test(html),key);
    if(p){
      assert.equal(p.at,at);assert.equal(p.end,end);
      if(kind==='goal'){
        assert(p.at<frame&&frame<p.solve&&p.solve<p.review&&p.review<p.end);
        assert(p.working.every(t=>!txt.includes(t)),key);
        assert(txt.includes(p.rule)&&txt.includes(p.prompt),key);
        const correct=strip(verdict(p));
        for(const word of [p.answer,...p.working,...p.items.slice(2)])assert(correct.includes(word.replace(/\s+/g,' ')),key+' '+word);
        qs.add(p.key)
      }
      const visible=kind==='goal'?p.items.slice(0,2):p.items;
      for(const s of visible){
        const parts=['figure','goal'].includes(kind)?s.split('='):[s];
        for(const x of parts)assert(txt.includes(x.replace(/\s+/g,' ')),key+' '+x)
      }
      for(const phrase of (p.reading||p.explain||[]).flat()){
        assert(txt.includes(phrase.replace(/\s+/g,' ')),key+' '+phrase)
      }
    }else if(kind==='step'){
      assert(txt.includes(r.step.label.replace(/\s+/g,' ')),key);
      assert(node.steps[r.number-1]===r.step&&frame>r.step.at,key);
      assert.equal(r.number===1?node.at:r.step.at,at)
    }else if(node){
      const path=chain(node);
      for(const s of node.steps)assert(path.includes(s.label));
      if(kind==='recap'){assert.equal(at,node.recap);assert.equal(end,node.outro)}
      if(node.relation==='cycle')assert(path.endsWith(' → '+node.steps[0].label));
      if(node.relation==='compare')assert.equal(path,node.steps.map(s=>s.label).join(' · '));
      if(node.relation==='fork')assert(path.startsWith(node.steps[0].label+' → '));
      if(node.relation==='join')assert(path.endsWith(' → '+node.steps.at(-1).label))
    }
    const check=t=>{
      assert(t>=at&&t<end,key);
      const m=pen.draw(film,t,{paused:true,captions:false});frames++;
      assert(m.startsWith('<svg ')&&m.includes('viewBox="0 0 1280 720"')&&m.endsWith('</svg>'),key);
      assert(!/NaN|Infinity|undefined|<script|onerror=|id="subtitles"|<foreignObject/i.test(m),key);
      const texts=Array.from(m.matchAll(/<text [^<>]*>([^<>]+)<\/text>/g),o=>write(o[1]));
      assert(texts.length>1,key);
      if(t===frame){
        assert(texts.includes(r.title)&&texts.includes(kind==='example'?'章末推演 · '+r.why:r.why),key+' '+r.why+' '+texts.slice(-4).join(' / '));
        if(kind==='goal'){
          assert(texts.includes('可以暂停试算'));
          assert(!texts.includes(p.answer),key)
        }
      }
    };
    const type=node?.practice||p?.reading&&'reading'||p?.explain&&'explain'||p?.form||((id==='00'?'intro':'')+kind);
    const sample=!painted.has(type);
    if(sample||full){check(frame);painted.add(type)}
    if(kind==='goal'&&(full||sample))check((p.review+p.end)/2);
    if(kind==='step'||p)assert(r.cues.length,key);
    let before=0,after=0;
    for(const [a,b,line] of r.cues){
      assert(a>=at&&b>a&&b<=end&&line,key);
      if(kind==='goal'){
        assert(a>=p.solve||b<=p.solve,key);
        if(a>=p.solve){after++;solutions++}else{before++;tests++}
      }
      if(full||sample)check((a+b)/2);
      cues++
    }
    if(kind==='goal')assert(before&&after,key);
    total++
  }
}
assert.equal(total,3491);assert.equal(cues,9077);assert.equal(tests,131);assert.equal(qs.size,39);
assert.deepEqual(stats,{title:77,step:1879,recap:439,summary:77,figure:339,point:350,example:144,itto:147,goal:39});
if(full)assert.equal(frames,3491+9077+39);
console.log('逐镜看图通过 77 部、'+total+' 镜、'+cues+' 句字幕和 '+frames+' 个实际画面。39 题试算的 '+tests+' 句题干与 '+solutions+' 句解答均已分开。');
