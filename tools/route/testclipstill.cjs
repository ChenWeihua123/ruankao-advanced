'use strict';
// 同一个镜头同时供浏览器动画、离线影片和“逐步看图”使用。静态矢量图应与当时的字幕、道具、全景匹配。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../../web/route');
const raw=n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8');
const read=n=>{const s=raw(n);return JSON.parse(s.slice(s.indexOf('=')+1).trim().slice(0,-1))};
const context=vm.createContext({window:{}});
vm.runInContext(raw('still'),context);
const {plan,chain,notes}=context.window.RouteStill;
const movie=require('../../web/route/movie.js'),lab=require('../../web/route/lab-scenes.js');
const book=read('index-data'),full=process.argv.includes('--full');
const groups=[
  ['concepts','lens',189],['cases','case',191],['handoff','handoff',11],
  ['page-stories','page',788],['closeups-data','closeup',788],['checkpoint-stories','checkpoint',238],
  ['explanations','explain',487],['overview-data','overview',10],['fieldwork-data','fieldwork',24,o=>o.rows],
  ['transfer',null,76,o=>Object.values(o)],
  ['mistakes','repair',1162,o=>Object.values(o).flatMap(q=>q.hints.filter(Boolean))],
  ['lab-scenes','lab',75,()=>lab.rows.map(r=>lab.build(r,r.initial,book))]
];
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const bad=/undefined|\bNaN\b|\bInfinity\b|<script|<foreignObject|\bonerror=|\[object Object\]/i;
let cards=0,scenes=0,captions=0,frames=0,figures=0;
for(const [source,art,count,select=x=>x]of groups){
  const rows=select(art==='lab'?null:read(source));
  assert.equal(rows.length,count);
  const pen=movie.painter(null,null,false,art&&require(path.join(dir,art+'-art.js')));
  for(const [i,{film:f}]of rows.entries()){
    const n=f.nodes[0],table=plan(f);
    const key=source+' #'+(i+1)+' '+f.title;
    assert.equal(f.nodes.length,1,key);
    assert.equal(table.length,n.steps.length+1+Number(n.at>0),key);
    assert.equal(table[0].at,0,key);
    assert.equal(table.at(-1).kind,'recap',key);
    assert.equal(table.at(-1).end,f.duration,key);
    assert.equal(table.at(-1).at,n.recap,key);
    assert.equal(f.summary.at,f.duration,key);
    const labels=chain(n);
    for(const s of n.steps)assert(labels.includes(s.label),key);
    const run=full||i===0||i===rows.length-1||i%41===11;
    let previous=0,sub=0;
    for(const r of table){
      const {at,end,title,why,frame,kind}=r;
      assert(title&&why&&at===previous&&at<frame&&frame<end,key);
      const html=notes(r);
      assert(!bad.test(html),key+' '+html);
      if(kind==='step'){
        const s=n.steps[r.number-1];assert.equal(r.step,s,key);assert.equal(at,s.at,key);
        assert.equal(title,s.title,key);assert.equal(why,s.cause,key);assert(r.cues.length,key);
        if(s.drawing)figures++
      }
      const render=t=>{
        assert(t>=at&&t<end,key);
        const svg=pen.draw(f,t,{paused:true,captions:false});frames++;
        assert(svg.startsWith('<svg ')&&svg.endsWith('</svg>')&&!bad.test(svg)&&svg.includes('viewBox="0 0 1280 720"'),key);
        const words=Array.from(svg.matchAll(/<text [^<>]*>([^<>]+)<\/text>/g),m=>decode(m[1]));
        assert(words.includes(title)&&words.includes(why),key+' '+kind+' '+t+' 标题或因果句与画面不符 '+words.slice(-4).join('/'));
        if(kind==='step'&&r.step.drawing&&t===frame){
          if(art==='closeup')assert(svg.includes('data-layer="closeup-'+rows[i].page+'-'+(r.number-1)+'"'),key);
          const plain=movie.painter(null,null,false).draw(f,frame,{paused:true,captions:false});
          assert(svg!==plain,key+' 未画出专用图解')
        }
      };
      if(run)render(frame);
      for(const cue of r.cues){
        const [a,b,line]=cue;
        assert.equal(cue,f.subs[sub++],key);
        assert(a>=at-.00001&&b>a&&b<=end+.00001&&line,key+' '+a+'..'+b+' / '+at+'..'+end);
        if(run)render((a+b)/2);
        captions++
      }
      scenes++;previous=end
    }
    cards++;assert.equal(sub,f.subs.length,key)
  }
  console.log(source,count,'段，累计',frames,'帧')
}
assert.equal(cards,4039);assert.equal(scenes,18722);assert.equal(captions,23126);assert.equal(figures,5991);
if(full)assert.equal(frames,captions+scenes);
console.log('逐步看图核对',cards,'段补充动画、',scenes,'个镜头、',figures,'处特写和',captions,'句字幕，实际绘制',frames,'个画面。');
