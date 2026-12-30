'use strict';
// 教材印刷页、问题、片内位置及图解中的数值。用独立计算复核关键例题。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {compile,records,summary,screen,visible,fps}=require('./pages.cjs');
const index=JSON.parse(fs.readFileSync(path.join(__dirname,'../../web/route/index-data.js'),'utf8').split(/^[^=]+=/)[1].trim().slice(0,-1));
const all=compile(true),source=records();
const info=summary(all);
// 推演、讲义与回想题共用印刷页和小节号。不能凭数组位置猜对应关系。
const sandbox={window:{RoutePages:all}};
for(const name of ['page-recall','pages']){
  const file=fs.readFileSync(path.join(__dirname,'../../web/route',name+'.js'),'utf8');
  assert(!/<\/script/i.test(file),name);
  require('node:vm').runInNewContext(file,sandbox)
}
const recall=Array.from(sandbox.window.RouteRecall),keys=all.map(r=>r.page+'/'+r.code);
assert.deepEqual(recall.map(a=>a[0]).sort(),keys.sort());
assert.equal(new Set(recall.map(a=>a[2])).size,788);
assert.equal(new Set(recall.map(a=>a[3])).size,788);
const keywords=new Map(),norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const study=sandbox.window.RoutePageStudy.init({main:{addEventListener(){}},movies:{player:()=>({})},esc:String,join:(a,fn)=>a.map(fn).join(''),book:()=>({}),stages:[],films:[],toc:[],pad:String,icon:()=>''});
for(const [key,label,ask,answer]of recall){
  assert(ask.length>=18&&/[？。]$/.test(ask)&&answer.length>=45,key);
  assert(study.note(...key.split('/')).includes('data-retry="'+key+'"'),key);
  for(const tag of label.split('、')){
    assert(tag.trim()===tag&&tag&&!/[<>]/.test(tag),key+' '+tag);
    const q=norm(tag);
    if(!keywords.has(q))keywords.set(q,new Set());
    keywords.get(q).add('#study/'+key)
  }
}
assert(keywords.size>2300);
for(const [q,expected]of keywords){
  const picks=[];
  study.search(q,picks);
  assert.deepEqual(new Set(picks.filter(v=>v[0]===0).map(v=>v[4])),expected,q);
  const {html,count}=study.glossary(q);
  assert(count>=expected.size,q);
  for(const url of expected)assert(html.includes('href="'+url+'"'),q+' '+url)
}
assert.equal(study.note(731,'1.1.1'),'');
console.log('回想题与参考思路各 788 条，'+keywords.size+' 个不同检索词均可定位到对应的按页推演。');
assert.deepEqual([info.questions,info.actions,info.visuals,info.props,info.frames,info.cues],[788,2364,319,433,785194,5335]);
const list=n=>Array.from({length:n},(_,k)=>k);
const values=(q,field)=>[...new Set(q.map(r=>r[field]))].sort((a,b)=>a-b);
assert.deepEqual(values(all,'page'),list(730).map(i=>i+1));
assert.deepEqual(values(all,'chapter'),list(24).map(i=>i+1));
assert.deepEqual(values(all,'key'),list(788).map(i=>i+1));
assert.deepEqual(values(all.map(r=>r.film),'id'),list(74).map(i=>String(i+1).padStart(2,'0')));
const clean=s=>s.replace(/\s/g,'');
const sum=a=>a.reduce((x,y)=>x+y,0);
const near=(x,y,d=1e-6)=>assert(Math.abs(x-y)<d,x+' ≠ '+y);
const number=s=>Number(String(s).replace('−','-'));
const where=k=>all[k-1];
const perFrame=v=>near(v*fps,Math.round(v*fps));
for(const [i,r]of all.entries()){
  const f=r.film,n=f.nodes[0],u=index.units[r.code],doc=source[i];
  assert.equal(f.id,u.film);assert.equal(r.origin,u.at);
  assert.equal(f.title,doc.title);
  assert.equal(r.topic,u.caption);assert.equal(u.chapter,r.chapter);
  assert.equal(r.code,doc.code);assert.equal(doc.page,r.page);
  assert(index.byPage[r.page].some(([k,name])=>k===r.code&&name===f.title));
  assert.equal(f.nodes.length,1);assert.equal(n.steps.length,3);
  assert.equal(n.at,n.steps[0].at);
  assert.equal(n.outro,f.duration);assert.equal(r.frames,Math.round(f.duration*fps));
  const points=[0,...n.steps.map(q=>q.at),n.recap,f.duration];
  points.forEach(perFrame);
  assert(points.every((t,j)=>!j||t-points[j-1]>=4.49));
  const parts=points.slice(0,4).map((a,j)=>{
    const b=points[j+1];
    const group=f.subs.filter(q=>q[0]>=a&&q[0]<b);
    assert(group.length,r.key);
    for(const [i,[start,end,text]]of group.entries()){
      perFrame(start);perFrame(end);
      assert(end<b&&end-start>=2.16&&visible(text)<=27.21&&text===text.trim(),r.key+' '+text);
      assert(i===0?start-a<=.21:start>group[i-1][1]);
    }
    return group.map(q=>q[2]).join('')
  });
  assert.deepEqual([parts[0],parts[1],parts[2]+parts[3]].map(clean),[doc.q,doc.a,doc.w].map(t=>clean(screen(t))));
  if(r.text)assert.deepEqual(parts.map(clean),r.text.map(t=>clean(screen(t))));
  for(const {drawing:q}of n.steps){
    if(!q)continue;
    const [type,...a]=q;
    if(type==='pairs')assert.equal(a.length%2,0);
    if(type==='ratio')assert(+a[0]>=0&&+a[0]<=+a[1]&&+a[1]>0);
    if(type==='bars'||type==='trio'){
      assert.equal(a.length,type==='bars'?5:7);
      assert(a.filter((s,i)=>i%2).every(s=>Number.isFinite(number(s))))
    }
  }
}
function fig(k,s,name){
  const [type,...args]=where(k).film.nodes[0].steps[s-1].drawing;
  assert.equal(type,name,k+'/'+s);
  return args
}
function has(k,...numbers){
  const entry=clean(JSON.stringify(where(k))).replaceAll('−','-');
  for(const x of numbers)assert(entry.includes(clean(String(x)).replaceAll('−','-')),k+' 缺 '+x)
}
const pen=require('../../web/route/movie.js').painter(null,null,false,require('../../web/route/page-art.js'));
function show(k,s){
  const f=where(k).film,n=f.nodes[0],a=n.steps[s-1].at,b=n.steps[s]?.at??n.recap;
  const svg=pen.draw(f,a+(b-a)*.85,{paused:true});
  return Array.from(svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g),m=>m[1])
}
const bars=(k,s=1)=>fig(k,s,'bars').filter((x,i)=>i%2).map(number);
const trio=(k,s=1)=>fig(k,s,'trio').filter((x,i)=>i%2).map(number);
has(101,bars(101)[1]-bars(101)[0]);has(102,260-90);
has(105,(2*.05*3).toFixed(1),2*(1+.05*3));
const compound=1000*1.06**5,simple=1000*(1+.06*5);
has(106,compound.toFixed(2),simple,(compound-simple).toFixed(2));
const flows=fig(107,1,'balance').map(number);has(107,2-sum(flows.slice(0,3))/flows[3]);
const discounted=[-100,60/1.1,60/1.1**2];
fig(109,2,'balance').forEach((s,i)=>near(number(s),discounted[i],.00051));
has(109,sum(discounted).toFixed(2));
assert.deepEqual(bars(110),[100,200].map(n=>20/n*100));
has(112,6+90/120);near(number(fig(113,1,'zero')[0]),10+(14-10)*6/(6+2));
has(174,sum(bars(174,2)));has(200,7-4,10-7);
for(const [a,b,c]of [1,2].map(i=>fig(202,i,'lag').map(number)))near(a+b,c);
has(210,8*.25);has(221,3600/1800);has(222,10/2);has(224,2*60);
for(const [k,i,o,m,p]of [[225,1,2,5,14],[238,2,7,8,12]])assert.deepEqual(bars(k,i),[(o+m+p)/3,(o+4*m+p)/6]);
const es=Math.max(4,7),lf=Math.min(13,12),d=3;
assert.deepEqual(fig(230,1,'gantt').slice(0,3).map(number),[es,d,lf-d]);has(230,lf-d-es);
has(231,Math.min(8,11)-6);
has(234,10+14,9+16,Math.hypot(3,4));
// 标准正态分布密度从 0 积到 z。核对两段不同的阴影和单、双侧尾差。
const area=z=>sum(list(20000).map(i=>Math.exp(-.5*((i+.5)*z/20000)**2)))*z/20000/Math.sqrt(2*Math.PI);
assert(show(234,2).some(s=>s.includes(((.5+area(1))*100).toFixed(2)+'%')));
assert(show(234,3).some(s=>s.includes(Math.round(area(1)*200)+'%')));
assert(show(749,1).some(s=>s.includes(((1-area(3)*2)*100).toFixed(2)+'%')));
has(239,(2960-2600)/(6-3));
const candidates=[];
for(const j of list(3))for(const n of list(4))for(const g of list(2))for(const m of list(2)){
  const length=[44,43,42,41].map((x,i)=>x-j-n-(i<2?g:0)-(i%2?0:m));
  if(Math.max(...length)<=38)candidates.push(j*100+n*120+150*(g+m))
}
has(240,Math.min(...candidates));
has(241,5-2);has(244,6-8,6/8);
const budget=fig(258,1,'budget').map(number);has(258,sum(budget.slice(0,2)),sum(budget));
const [control,actual,spec]=fig(260,1,'threshold').map(number);assert(control<actual&&actual<spec);
has(269,8-2-3);const channels=n=>n*(n-1)/2;
has(286,channels(12),channels(14),channels(14)-channels(12));
has(300,.7*.5);has(313,850/1000*100+'%',400/1000*100+'%');
const [gain,p,loss,q]=fig(314,1,'choice').map(number);near(p+q,1);near(gain*p+loss*q,bars(314,2)[0]);
has(323,(11/200*100).toFixed(1)+'%');has(324,(10*.4-8*.3).toFixed(1));
const price=10+1+(13-10)*.6;has(338,price,Math.min(12,price)-13);
has(339,13+1,13+1-(13-10)*.4,(1-3*.4).toFixed(1));
const marks=fig(453,1,'recovery').map(v=>{const [h,m]=v.split(':');return +h*60+ +m});
has(453,marks[1]-marks[0],marks[2]-marks[1]);
has(570,bars(570)[1]-bars(570)[0]);has(571,96-120,96/120);has(573,50-60);
assert.deepEqual(trio(574,2),[20*.6,20*.5,13]);
const [pv,ev,ac]=trio(575);
has(575,ev-pv,(ev/pv).toFixed(2),ev-ac,ev/ac);
const remaining=100-40,cpi=40/50,spi=40/50;
assert.deepEqual(trio(576),[50+remaining,50+remaining/cpi,50+remaining/(cpi*spi)]);
has(577,remaining/(100-50),remaining/(125-50));
has(578,80+63);has(579,162-98,150-162);has(580,100-109);
has(638,80/100,100/80);has(639,90+30,110-120);has(643,(50*1.1).toFixed(0));
has(678,20+4-2,30-(20+4-2));has(683,8/40*100+'%',8/10*100+'%');
has(688,30000/6000);has(713,80*.3+90*.7);
const vertices=[[0,0],[3,0],[3,2],[1,4],[0,4]];
const objective=vertices.map(([x,y])=>x+3*y);
const value=Math.max(...objective);has(767,value);
assert.deepEqual(vertices[objective.indexOf(value)],[1,4]);
has(768,3+4-1);has(769,Math.min(...fig(769,1,'loop').map(number)));

// 从实际画面的数字恢复指派矩阵，用 24 种不同的派工核对最优解、覆盖线与调整量。
const perm=xs=>xs.length?xs.flatMap(x=>perm(xs.filter(y=>y!==x)).map(a=>[x,...a])):[[]];
const opts=perm(list(4));
const plan=(m,p)=>p.map((c,r)=>m[r][c]);
const best=m=>Math.min(...opts.map(p=>sum(plan(m,p))));
const matches=m=>Math.max(...opts.map(p=>plan(m,p).filter(v=>v===0).length));
function matrix(k,s){
  const words=show(k,s);
  const start=words.indexOf('B4')+1;
  assert(start>0);
  const flat=words.slice(start,start+16).map(number);
  assert(flat.every(Number.isFinite));
  return list(4).map(i=>flat.slice(i*4,i*4+4))
}
const table=matrix(770,1);
assert.deepEqual(table,[[2,15,13,4],[10,4,14,15],[9,14,16,13],[7,8,11,9]]);
const byRow=table.map(row=>row.map(v=>v-Math.min(...row)));
const byCol=byRow.map(row=>row.map((v,j)=>v-Math.min(...byRow.map(a=>a[j]))));
assert.deepEqual(matrix(770,2),byCol);
assert.deepEqual(matrix(770,3),byCol);
assert.deepEqual(matrix(771,3),table);
assert.deepEqual(plan(byCol,[3,1,0,2]),[0,0,0,0]);
assert.equal(best(table),28);assert.equal(sum(plan(table,[3,1,0,2])),best(table));
for(const p of opts)assert.equal(sum(plan(table,p))-sum(plan(byCol,p)),28);
const self=matrix(771,1),blocked=matrix(772,1);
assert.deepEqual(matrix(771,2),self);
const coverage=(i,j)=>Number(i===1||i===2)+Number(j===0);
for(const [m,count]of [[self,6],[blocked,5]]){
  assert.equal(m.flat().filter(v=>!v).length,count);
  assert.equal(matches(m),3);
  assert(m.every((row,i)=>row.every((v,j)=>v||coverage(i,j))))
}
const delta=Math.min(...blocked.flatMap((row,i)=>row.filter((v,j)=>coverage(i,j)===0)));
assert.equal(delta,2);
const adjusted=blocked.map((row,i)=>row.map((v,j)=>v+(coverage(i,j)-1)*delta));
assert.deepEqual(matrix(772,2),adjusted);assert.deepEqual(matrix(772,3),adjusted);
assert.deepEqual(plan(adjusted,[2,1,3,0]),[0,0,0,0]);assert.equal(matches(adjusted),4);
for(const k of [773,774]){
  const [from,a,x,y,b,w,z]=fig(k,1,'routes');
  const cost=[+x+ +y,+w+ +z],low=Math.min(...cost);
  assert(show(k,1).some(line=>line.includes('经 '+[a,b][cost.indexOf(low)]+' 更短')),from);has(k,low)
}
has(775,300-100);assert.equal(sum(trio(776)),400);has(776,1000+800);
has(779,7-1);has(781,-(10*10+10*20));
has(783,Math.max(50,0,-50,-100));has(784,150-50);
has(785,sum([-50,50,150,150].map((x,i)=>x*[.1,.3,.5,.1][i])));
has(786,90-30,100-67);
const flow=[-50,-80,40,60,60,60,60];
const npv=r=>sum(flow.map((x,i)=>x/(1+r/100)**i));
const [root,option]=fig(787,3,'roots').map(number);
near(npv(root),0,.0005);near(option,25.87);
assert(show(787,3).includes(npv(option).toFixed(4).replace('-','−')));
const data=[[20,11,8],[16,16,10],[12,12,12]];
const regret=data.map(row=>row.map((v,j)=>Math.max(...data.map(line=>line[j]))-v));
assert.deepEqual(trio(788),regret.map(row=>Math.max(...row)));
assert.deepEqual(show(788,2).filter(x=>/^\d$/.test(x)).slice(0,9).map(number),regret.flat());

// 回想题另给条件，不从三步动画复用数值。逐项对回参考思路，防止更新题干后仍显示旧答案。
const refs=new Map(recall.map(([key,,,answer])=>[key,answer]));
function reviewMath(key,...values){
  const result=refs.get(key);
  for(const value of values)assert(result?.includes(String(value)),key+' 回想题缺少 '+value)
}
const routeChannels=n=>n*(n-1)/2;
reviewMath('231/7.2.3',120-95,95-80);
reviewMath('232/7.2.3',260-90);
reviewMath('307/10.5.2',2+5,9-5,9-5-2);
reviewMath('309/10.5.2',Math.max(8-2,7),Math.max(8+2,7));
reviewMath('318/10.7.2',Math.min(11,13)-4-Math.max(3,6));
reviewMath('322/10.7.2',3**2+4**2,Math.hypot(3,4));
reviewMath('329/10.8.3','负 '+(120-96),96/120);
reviewMath('331/10.9',(7+8+12)/3,(7+4*8+12)/6);
reviewMath('332/10.9',2*(5200-4000)/(8-5));
reviewMath('341/11.4.1',80*.75,80*1.75,80*.95,Math.round(80*1.1));
reviewMath('350/11.6.2',20*.6,20*.5,13);
reviewMath('351/11.6.2','负 '+(13-10),(10/13).toFixed(2));
reviewMath('353/11.6.2',60/50);
reviewMath('356/11.7',(2+5+14)/3,(2+4*5+14)/6);
reviewMath('368/12.3.3',72/80*100+'%');
reviewMath('430/14.6',routeChannels(12),routeChannels(14),routeChannels(14)-routeChannels(12));
reviewMath('455/15.6.2',420/500*100+'%',175/500*100+'%');
reviewMath('456/15.6.2','负 '+(.2*5));
const contract=Math.min(20+2+(25-20)*.6,24);
reviewMath('494/16.6.1',contract,'亏损 '+(25-contract));
reviewMath('495/16.6.1',23+2,23+2-(23-20)*.4);
reviewMath('544/18.7.1',30/24,24/30);
reviewMath('545/18.7.1',70+25,'负 '+(70+25-90));
reviewMath('607/21.1.1',(100/1.1).toFixed(2));
reviewMath('608/21.1.1',Math.round(12000*(1+3*.05)));
reviewMath('609/21.1.1',Math.round(10000*1.05**2),Math.round(10000*(1+2*.05)));
reviewMath('610/21.1.2',2+(90-30-40)/50);
reviewMath('612/21.1.2',Math.round(-100+66/1.1+60.5/1.1**2)+' 万元');
reviewMath('615/21.1.2',1+40/50);
reviewMath('620/21.2.2',3+4-1);
reviewMath('628/21.2.4',1000+800);
reviewMath('637/21.2.7',-20*.2+50*.5+100*.3);
reviewMath('638/21.2.7',80-10,95-30);
reviewMath('639/21.3',root.toFixed(4),root.toFixed(2));
reviewMath('668/23.1.3',20+4-2,30-(20+4-2));
reviewMath('673/23.1.4',6/40*100+'%',6/8*100+'%');
reviewMath('702/23.3.4',80*.3+90*.7);
console.log('已核对第 1–730 页，788 个问题、2,364 步、5,335 条字幕、433 幅图解的定位与关键算例。');
