'use strict';
// 三种入口都从题库读原题。用实际导出的 SVG 复核判别数字和三镜的字幕时序。
const assert=require('node:assert/strict');
const {questions,compile,summary,display,methods,feedback}=require('./mistakes.cjs');
const {visible}=require('./pages.cjs');
const art=require('../../web/route/repair-art.js');
const pen=require('../../web/route/movie.js').painter(null,null,false,art);
const data=compile(true),types={},ids=new Set(),used=new Set(),notes=new Set();
const trim=s=>s.replace(/\s/g,'');
const frame=t=>{
  const v=Math.round(t*24);
  assert(Math.abs(t*24-v)<1e-7,'非整帧 '+t);
  return v
};
const figs={
  'u/1.1.1':['8 → 4 格','获得 1 比特'],
  'e/23':['6 天','7 天','全部完成需 7 天'],
  'v/23':['6 天','全部完成需 6 天'],
  'u/10.9':['10 天','12 天','全部完成需 12 天'],
  'e/28':['2 × 5 ＋ 1 ＝ 11 条新连线'],'v/28':['中心到 6 人','共 6 条'],
  'u/14.6':['2 × 9 ＋ 1 ＝ 19 条新连线'],
  'u/12.5.2':['5 秒','4 秒','4.6 秒','规格内，控制线外'],
  'e/60':['8 ÷ 10 ＝ 80%','还差 2 次'],'v/60':['16 ÷ 20 ＝ 80%','再开 10 次'],
  'e/63':['50 分钟 ÷ 10 人 ＝ 5 分钟'],'v/63':['1 人超过 5 分钟，未通过'],
  'e/72':['2 大 2 小','6 份送 10 单'],'v/72':['1 大 3 小','5 份送 9 单'],
  'u/21.2.5':['2 ＋ 3 ＝ 5','省去 AC'],'u/21.2.7':['丙 的最大差为 20'],
  'e/22':['30 ÷ 6 ＝ 5 天'],'v/22':['18 ÷ 3 ＝ 6 天'],
  'u/15.10':['5% 未超过 5%','11 ÷ 200 ＝ 5.5%'],
  'u/16.6.1':['90＋10＋2 ＝ 102 万元'],'u/16.7':['90＋12 − 4 ＝ 98 万元'],
  'e/55':['CV＝24－27＝－3 万','SV＝24－30＝－6 万'],'v/55':['CV＝24－20＝＋4 万','SV＝24－30＝－6 万'],
  'u/11.6.2':['CPI＝80 ÷ 100＝0.8','EAC＝200 ÷ 0.8','＝250 万元'],
  'u/23.5':['成功率 8 ÷ 40＝20%','达成率 8 ÷ 10＝80%'],
  'u/21.2.1':['3 × 5＋2 × 3＝21'],'u/21.3':['2＋0.4＝2.4 年']
};
function graphic(row,progress=.875){
  const f=row.film,[,a,b]=f.nodes[0].steps;
  const svg=pen.draw(f,a.at+(b.at-a.at)*progress,{paused:true});
  assert(!/NaN|undefined|Infinity/.test(svg));
  return [...svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g)].map(x=>x[1]).join('|')
}
let linked=0,clues=0;
for(const [key,id,stage,q] of questions()){
  const row=data[key],v=key[0];
  types[v]=(types[v]||0)+1;
  assert.equal(row.id,id);assert.equal(row.code,q.key);assert.equal(row.question,q.question);
  assert.deepEqual(row.options,q.options);assert.equal(row.answer,q.answer);
  assert.equal(row.hints.length,3);assert.equal(row.hints[q.answer],null);
  if(row.related!=='-'){assert.match(row.related,/^[pcm][1-9][0-9]*$/);linked++}
  const reasons=new Set(),issues=new Set(),same=new Set();
  for(const [pick,h]of row.hints.entries()){
    if(pick===q.answer)continue;
    const {frames,film:f,text}=h,n=f.nodes[0];
    assert.equal(f.id,id);assert.equal(f.stage,stage);assert.equal(f.question,q.question);
    assert.equal(f.nodes.length,1);assert.equal(n.at,0);assert.equal(n.title,f.title);
    assert(!ids.has(n.code));ids.add(n.code);
    assert.equal(frame(f.duration),frames);assert.equal(n.outro,f.duration);assert.equal(f.summary.at,f.duration);
    assert(f.duration>=22&&f.duration<=45,key);assert(frame(f.duration-n.recap)>=136);
    assert.equal(n.steps.length,3);assert.equal(n.steps[0].at,0);assert.equal(n.relation,'flow');
    const [a,b,c]=n.steps,letter='ABC'[pick],ok='ABC'[q.answer],parts=feedback(text);
    assert.equal(a.label,'误选 '+letter);assert.match(a.title,/^误区 · .+/);
    assert.equal(a.drawing[0],'picked');assert.equal(a.drawing[1],letter);
    assert.equal(trim(a.drawing.slice(2).join('')),trim(display(q.options[pick])));
    assert.match(b.title,/^查证 · .+/);assert(b.drawing.length>=2);used.add(b.drawing[0]);
    assert(c.title.startsWith('应选 '+ok+' · '));assert.equal(c.cause,display(q.options[q.answer]));
    assert(!c.drawing);assert.equal(n.steps[0].cause,f.title);
    let prev=-1;
    for(const [start,end,s] of f.subs){
      assert(frame(start)>prev&&frame(end)-frame(start)>=58,key+' '+s);
      assert(s&&visible(s)<=27.201&&!/[₁₂₃₄]/.test(s),key+' '+s);
      assert(end<n.recap);prev=frame(end)
    }
    const captions=[];
    for(const [i,step] of n.steps.entries()){
      const end=n.steps[i+1]?.at??n.recap;
      assert(frame(end-step.at)>=(i===1?141:126),key+' 镜头 '+i);
      const cues=f.subs.filter(([l])=>l>=step.at&&l<end);
      assert(cues.length>0);
      assert.equal(frame(cues[0][0]-step.at),i?5:0);
      assert.equal(frame(end-cues.at(-1)[1]),5);
      for(let j=1;j<cues.length;j++)assert.equal(frame(cues[j][0]-cues[j-1][1]),2);
      const line=cues.map(([,,s])=>s).join('');
      if(i<2)assert.equal(trim(line),trim(display(parts[i])),key);
      else assert(line.length>=12&&/[。！？]$/.test(line)&&!line.startsWith('迁移练习'),key+' '+line);
      captions.push(line)
    }
    issues.add(a.title);reasons.add(text);notes.add(text);
    same.add(JSON.stringify([n.title,b.drawing,b.cause,n.takeaway,c.cause,captions[2]]));
    if(figs[key]){
      const drawn=graphic(h);
      for(const expected of figs[key])assert(drawn.includes(expected),key+' '+expected+' '+drawn);
      clues++
    }
  }
  assert.equal(reasons.size,2);assert.equal(issues.size,2);
  assert.equal(same.size,1,key+' 两个错项应回到同一幅图、同一结论')
}
assert.deepEqual(types,{e:76,v:76,u:429});assert.equal(linked,574);
assert.equal(ids.size,1162);assert.equal(notes.size,1162);assert.equal(clues,Object.keys(figs).length*2);
assert.deepEqual(used,new Set(Object.values(methods)));
const all=summary(data);assert.equal(all.questions,581);assert.equal(all.steps,3486);
assert.equal(all.choices,1162);assert.equal(all.frames,Math.round(all.seconds*24));
assert.equal(all.cues,4723);assert.equal(all.frames,825909);
console.log('错题补讲通过，581 题、1,162 个不同误选、3,486 步、'+linked+' 个同集回看、'+clues+' 组数值及全部字幕时序。');
