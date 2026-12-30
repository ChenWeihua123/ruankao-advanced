'use strict';
// 检查每道随堂题暂停时既不截断讲解，也不进入下一个小节。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const folder=path.resolve(__dirname,'../../web/route');
const world=vm.createContext({window:{}});
const run=name=>vm.runInContext(fs.readFileSync(path.join(folder,name+'.js'),'utf8'),world,{filename:name+'.js'});
for(const file of ['index-data','mistakes','in-film'])run(file);
const {RouteIndex:D,RouteMistakes:M,RouteInFilm}=world.window;
const keys=new Set(),times=[],types={book:0,exercise:0,extra:0};
let films=0,withPanels=0;
for(const {id} of D.films){
  run('films/'+id);run('notes/'+id);
  const film=world.window.RouteLessons[id],notes=world.window.RouteNotes[id];
  const points=RouteInFilm.plan(film,notes);
  if(id==='75')assert.equal(points.length,0);
  else{assert(points.length>0);films++}
  const segments=[...film.nodes,film.summary];
  for(const [i,p] of points.entries()){
    const {node:n,q,at,key}=p,where=id+' '+key;
    assert.equal(p.number,i+1);assert(!keys.has(key),where);keys.add(key);
    assert.equal(q.key,n.code);assert.equal(key,'u/'+n.code);
    const k=film.nodes.indexOf(n);
    assert(k>=0&&n.at<at&&n.recap<at&&n.outro<=at,where);
    const end=segments[k+1].at;
    assert(Math.abs(end-.7-at)<.00001,where);
    const last=film.subs.filter(([a])=>a>=n.at&&a<end).at(-1);
    assert(last&&last[1]+.55<=at,where+' 末句 '+last?.[1]+' 暂停 '+at);
    assert(film.subs.every(([a,b])=>at<a||at>=b),where);
    times.push(at-last[1]);
    if(n.panels.length){
      assert(n.panels.at(-1).at<at&&Math.abs(n.panels.at(-1).end-end)<.001,where);
      withPanels++
    }
    const u=D.units[n.code],r=M[key];
    assert.equal(u.film,id);assert.deepEqual(Array.from(u.quiz),[q.answer,3]);
    assert.equal(r.answer,q.answer);assert.equal(r.question,q.question);assert.deepEqual(Array.from(q.options),Array.from(r.options));
    assert(q.why&&q.options.every((_,v)=>v===q.answer?!r.hints[v]:r.hints[v]?.film?.nodes[0].steps.length===3));
    types[u.kind]++
  }
}
assert.deepEqual([...keys].sort(),Object.entries(D.units).filter(([,u])=>u.quiz).map(([code])=>'u/'+code).sort());
assert.equal(films,75);assert.equal(keys.size,429);assert.deepEqual(types,{book:402,exercise:24,extra:3});
console.log('边看边练 · '+films+' 集、'+keys.size+' 题、'+2*keys.size+' 条错项补讲。'+withPanels+' 题含图表或清单，最短留白 '+Math.min(...times).toFixed(3)+' 秒。',types);
