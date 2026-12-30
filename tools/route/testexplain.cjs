'use strict';
const assert=require('node:assert/strict');
const {compile,notes,stats,textOnScreen}=require('./explain.cjs');
const {visible}=require('./pages.cjs');
const {painter}=require('../../web/route/movie.js');
const draw=require('../../web/route/explain-art.js');
const rows=compile(true),parsed=notes(),summary=stats(rows),index=new Map();
const pen=painter(null,null,false,draw);
assert.deepEqual(summary,{units:402,films:487,steps:1700,drawings:692,frames:789102,seconds:32879.25,captions:5374});
const clean=s=>s.replace(/\s+/g,'');
const frames=t=>assert(Math.abs(t*24-Math.round(t*24))<1e-7,t);
let lists=0,total=0,checked=0;
const words=svg=>Array.from(svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g),v=>v[1]);
for(const [id,u]of parsed){
  const series=rows.filter(r=>r.code===id);
  assert(series.length,id);
  let count=0;
  for(const [k,r]of series.entries()){
    index.set(r.key,r);
    assert.equal(r.key,id+(k?'/'+(k+1):''));
    assert.equal(r.offset,count);assert.equal(r.part,k+1);assert.equal(r.count,series.length);
    assert.equal(r.chapter,u.chapter);assert.equal(r.origin,u.at);assert.equal(r.page,u.page);
    assert.equal(r.topic,u.caption);
    const f=r.film,n=f.nodes[0];
    assert.equal(f.id,u.film);assert.equal(f.nodes.length,1);
    assert.equal(n.steps[0].at,0);assert.equal(n.at,0);assert.equal(n.outro,f.duration);
    assert.equal(f.duration,r.frames/24);frames(n.recap);
    assert(n.outro-n.recap>=5.79);assert(n.steps.length>=2&&n.steps.length<=5);
    for(const [i,s]of n.steps.entries()){
      const a=s.at,b=n.steps[i+1]?.at??n.recap;
      frames(a);assert(b-a>=4.19,r.key+' '+s.label);
      const list=f.subs.filter(q=>q[0]>=a&&q[0]<b);
      assert(list.length);total+=list.length;
      for(const [j,[lo,hi,v]]of list.entries()){
        frames(lo);frames(hi);
        assert(hi<b&&hi-lo>2.4&&visible(v)<26.21&&v.trim()===v,r.key+' '+v);
        assert(j?lo>list[j-1][1]:lo-a<.22,r.key+' '+v);
        assert(!/^[。？，；！：、）】》)]/.test(v),v)
      }
      const text=u.detail[count++];
      assert.equal(clean(list.map(q=>q[2]).join('')),clean(textOnScreen(text)),id+' '+count);
      if(!s.drawing)continue;
      const [kind,...data]=s.drawing;
      if(kind==='itto'){
        lists++;
        const [items,offsets]=data;
        assert.equal(items.length,offsets.length);
        assert.equal(clean(items.join('、')),clean(text.split('包括')[1].replace(/。$/,'')));
        for(const [j,t]of offsets.entries()){
          assert(j?t>offsets[j-1]:t===a);assert(t<b);
          const svg=pen.draw(f,minTime(j,t),{paused:true});
          assert(words(svg).includes(items[j]),id+' '+items[j]);checked++
        }
        function minTime(j,t){return Math.min(t+.45,(t+(offsets[j+1]??b))/2)}
      }
      if(kind==='table')assert(data.length===8||data.length%3===0);
      const svg=pen.draw(f,a+(b-a)*.82,{paused:true});
      assert(svg.includes('data-layer="ticket"')&&svg.includes('-'+kind+'"'),r.key+' '+kind);
      assert(!/NaN|undefined|Infinity/.test(svg),r.key)
    }
    assert.equal(count-r.offset,n.steps.length)
  }
  assert.equal(count,u.detail.length)
}
assert.equal(index.size,summary.films);
assert.equal(total,summary.captions);
assert.equal(lists,147);
function labels(key,step,p=.85){
  const f=index.get(key).film,n=f.nodes[0],a=n.steps[step-1].at,b=n.steps[step]?.at??n.recap;
  const svg=pen.draw(f,a+(b-a)*p,{paused:true});
  const body=svg.split('data-layer="explain-')[1]?.split('data-layer="object-caption"')[0];
  assert(body,key+' '+step);return words(body)
}
function has(key,step,...expected){
  const show=clean(labels(key,step).join(' '));
  for(const v of expected)assert(show.includes(clean(v)),key+' '+step+' 缺 '+v+' '+show)
}
// 运输问题有一个自由变量。穷举可行分配，逐帧检验闭回路的四格和费用。
function bill(a){return a[0]+a[1]*3+a[2]*2+a[3]*8}
const candidates=Array.from({length:16},(_,i)=>[15-i,i,15+i,20-i]);
const low=Math.min(...candidates.map(bill));
assert.equal(low,145);assert.equal(bill(candidates[0]),205);
for(let k=0;k<=16;k++){
  const state=labels('21.2.2/2',2,.31+k*.036);
  const val=state.slice(-9,-1).filter((v,i)=>i%2).map(Number);
  assert.deepEqual(val,candidates[val[1]]);
  assert.equal(val[0]+val[1],15);assert.equal(val[2]+val[3],35);
  assert.equal(val[0]+val[2],30);assert.equal(val[1]+val[3],20);
  assert.equal(bill(val),205-4*val[1]);
  assert(state.at(-1).endsWith('费用 '+bill(val)))
}
has('21.2.2/2',3,'最低费用 '+low);
// 指派问题独立计算三阶矩阵。覆盖所有旧零，调整后再选独立零，最后必须回原表。
const raw=[[4,1,3],[2,0,5],[3,2,2]];
const rowsMin=raw.map(r=>r.map(x=>x-Math.min(...r)));
const small=rowsMin.map(r=>r.map((v,c)=>v-Math.min(...rowsMin.map(x=>x[c]))));
const options=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const score=(grid,pick)=>pick.reduce((acc,c,r)=>acc+grid[r][c],0);
assert(options.every(t=>score(small,t)>0));assert.deepEqual(small.flat(),[2,0,2,1,0,5,0,0,0]);
const y=2,x=1;
assert(small.every((r,j)=>r.every((v,i)=>v||i===x||j===y)));
const open=small.flatMap((r,j)=>j===y?[]:r.filter((v,i)=>i!==x));
const change=Math.min(...open);assert.equal(change,1);
const adjusted=small.map((r,j)=>r.map((v,i)=>v+(i===x&&j===y?change:i!==x&&j!==y?-change:0)));
const choices=options.filter(t=>score(adjusted,t)===0);
assert.deepEqual(choices,[[1,0,2]]);
assert.equal(score(raw,choices[0]),Math.min(...options.map(t=>score(raw,t))));
for(const [k,p,m]of [[1,.2,raw],[1,.4,rowsMin],[1,.8,small],[4,.8,adjusted],[5,.3,adjusted],[5,.85,raw]]){
  assert.deepEqual(labels('21.2.3',k,p).slice(-10,-1).map(Number),m.flat(),k+' '+p)
}
has('21.2.3',5,'= '+score(raw,choices[0])+' 小时');
const pv=r=>-100+66/(1+r)+60.5/(1+r)**2;
const irr=15+5*pv(.15)/(pv(.15)-pv(.20));
has('21.1.2/2',3,irr.toFixed(2)+'%');
const batches=Array.from({length:36},(_,k)=>[Math.floor(k/6),k%6]).filter(([x,y])=>x+y*2<=10&&3*x+y<=15);
has('21.2.1',4,'= '+Math.max(...batches.map(([x,y])=>4*x+3*y))+' 千元');
has('21.2.5',3,'最短距离 '+Math.min(4+6,5+3,4+2+3));
has('21.2.5',5,'= '+(4+2+3));has('21.2.4',2,'= '+Math.min(2+6+2,4+1+2));
has('4.2.1/2',2,'6 ÷ 600 = 1%');has('11.1.3',3,'4.8','AT = 6');
has('10.7.2',2,'TF = 7 − 4 = 3','FF = 8 − 7 = 1');
has('16.3.2',2,'Q = '+300/(5-2),'都是 500');has('20.4.1',3,'99.73%');
console.log('分步精讲',summary.films,'段，',summary.steps,'段细讲可逐字追溯，',checked,'次过程清单定位及重点推导复算通过。')
