'use strict';
// 复用精学顺序和各合辑原有的整数帧号，不复制影片，不以取整后的秒数拼接。
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),web=path.join(root,'web/route'),folder='小约的项目课';
const fps=24;
function catalog(){
  // 所有课程资料按离线课堂相同方式装入独立上下文，避免污染绘图模块。
  const data=vm.createContext({});
  data.window=data;
  for(const name of ['index-data','films/00','concepts','cases','page-stories','explanations','checkpoint-stories','handoff','practice','transfer','notebook','lab-scenes','mastery']){
    const filename=path.join(web,name+'.js');
    vm.runInContext(fs.readFileSync(filename,'utf8'),data,{filename})
  }
  const {RouteIndex:{stages,films,units},RouteMastery,RouteLessons,RouteConcepts,RouteTransfer}=data;
  const {rows}=RouteMastery.plan(data);
  const pages=new Map();
  for(const f of films){
    const raw=fs.readFileSync(path.join(web,'notes',f.id+'.js'),'utf8');
    const notes=JSON.parse(raw.split('"]=',2)[1].replace(/;\s*$/,''));
    for(const u of notes)for(const [page,,question,answer,detail]of u.refs||[]){
      pages.set('study/'+page+'/'+u.code,{question,answer,detail})
    }
  }
  assert.equal(pages.size,788);
  const {released}=require('./film.cjs');
  const files=[],pool=new Map(),clips=[],cut=(key,index,from,until)=>{
    assert(!pool.has(key),key);assert(Number.isInteger(from)&&Number.isInteger(until)&&0<=from&&from<until,key);
    pool.set(key,{key,index,from,until})
  };
  for(const f of [RouteLessons['00'],...films]){
    const frames=Math.ceil(f.duration*fps);
    const id=f.id,index=files.length;
    files.push({file:'视频/'+id+'.mp4',frames});
    const key='film/'+id;
    cut(key,index,0,frames);
    const ref=released(id);
    assert.equal(ref.duration,f.duration);
    const rec=pool.get(key);
    rec.cues=ref.subs.map(([a,b,text])=>[a,b,text]);
    rec.question=f.question;rec.takeaway=f.takeaway||ref.nodes.at(-1).takeaway;
    rec.unit=(f.codes||[]).filter(t=>units[t].chapter).join(' ');
    if(f.exam)rec.recall={prompt:f.exam.question,answer:f.exam.options[f.exam.answer]+'　'+f.exam.why,choices:f.exam.options};
  }
  const specs=[
    ['change','变式练习','drills',10],['concept','概念辨析','shorts',10],['case','再问一步','cases-video',10],
    ['study','按页推演','pages-video',74],['solve','章末解题','checkpoints-video',24],['relay','','handoff-video',1]
  ];
  for(const [kind,group,source,n] of specs){
    const {lesson,dir}=require('./'+source+'.cjs');
    const relative=group?'../'+folder+'-'+group:'视频';
    assert.equal(path.resolve(root,'exports',folder,relative),dir);
    for(let k=1;k<=n;k++){
      const {items,name,frames,subs}=lesson(k),index=files.length;
      assert(!/[\\/:?*<>#|]/.test(name));
      files.push({file:relative+'/'+name+'.mp4',frames});
      let pos=0;
      for(const it of items){
        const id=kind==='study'?it.page+'/'+it.code:kind==='solve'?it.chapter+'/'+it.part:it.id;
        assert.equal(it.start,pos);
        const key=kind+'/'+id;
        cut(key,index,it.start,it.end);pos=it.end;
        const rec=pool.get(key);
        const within=t=>Math.round((t-it.start/fps)*1000)/1000;
        rec.cues=subs.filter(([s])=>Math.round(s*fps)>=it.start&&Math.round(s*fps)<it.end).map(([a,b,t])=>[within(a),within(b),t]);
        assert(rec.cues.length&&rec.cues.every(([a,b])=>a>=-.002&&b>a&&b<=(it.end-it.start)/fps+.002),key);
        rec.takeaway=it.film.nodes[0].takeaway;
        if(kind==='relay'){
          rec.unit=it.film.nodes[0].steps.map(s=>s.code).join(' ');
          rec.recall={prompt:it.ask,answer:it.options[it.answer]+'　'+it.why,choices:it.options}
        }else{
          const code=it.film.nodes[0].code.replace(/\.(?:v|b|ex|page|q)\d+$/,'');
          const u=units[code];
          assert(u&&u.film===it.film.id&&(!it.code||code===it.code),key);
          assert(Number.isFinite(u.at)&&u.at>=0&&u.at<films[+u.film-1].duration,key);
          rec.unit=code;rec.origin=u.film;rec.at=u.at;rec.topic=u.caption||u.name;
          if(it.page)rec.page=it.page;
          if(kind==='solve')rec.recall={prompt:'第 '+it.chapter+' 章 · '+it.ref+'　请先对照第 '+it.page+' 页的原题作答。',answer:it.answer};
          if(kind==='study'){
            const {question,answer,detail}=pages.get(key);
            rec.recall={prompt:question,answer:answer+'　'+detail}
          }
          if(kind==='case')rec.recall={prompt:it.ask,answer:it.answer};
          if(kind==='change')rec.recall={prompt:it.question,answer:it.options[it.answer]+'　'+RouteTransfer[it.id].why,choices:it.options};
          if(kind==='concept')rec.recall={prompt:it.film.title,answer:rec.takeaway};
        }
        // 画面按与 MP4 相同的时间点显示题面与解法。缺少额外合辑仍可放映。
        if(group){
          rec.film=it.film;
          if(kind==='change'){
            rec.playFrom=it.base-it.start;rec.reveal=it.read*fps;
            assert.equal(it.end-it.base,Math.ceil(it.film.duration*fps))
          }else assert.equal(it.end-it.start,Math.ceil(it.film.duration*fps-.000001),key)
        }
      }
      assert.equal(pos,frames)
    }
  }
  // 课堂顺序和教材章节顺序不同。用段落键找回所在影片和帧号，内置动画仍按本段计时。
  const explainer=require('./explain-video.cjs'),positions=new Map();
  const relative='../'+folder+'-分步精讲';
  assert.equal(path.resolve(root,'exports',folder,relative),explainer.dir);
  for(let chapter=1;chapter<=24;chapter++){
    const {items,name,frames}=explainer.lesson(chapter),index=files.length;
    files.push({file:relative+'/'+name+'.mp4',frames});
    let cursor=0;
    for(const {key,start,end,film}of items){
      assert.equal(cursor,start);cursor=end;
      assert(!positions.has(key),key);
      positions.set(key,{start,end,index,film})
    }
    assert.equal(cursor,frames)
  }
  assert.equal(positions.size,487);
  for(const r of data.RouteExplanations){
    const key='explain/'+r.key,n=r.film.nodes[0];
    const {start,end,index,film}=positions.get(r.key);
    assert.equal(end-start,r.frames);assert.equal(JSON.stringify(film),JSON.stringify(r.film));
    cut(key,index,start,end);
    Object.assign(pool.get(key),{
      film:r.film,cues:r.film.subs,takeaway:n.takeaway,unit:r.code,
      origin:r.film.id,at:r.origin,topic:r.topic,page:r.page,
      recall:{prompt:'请用自己的话解释“'+r.film.title+'”。',answer:n.takeaway}
    })
  }
  function use(key,id,stage,label,title,chapter=0){
    const row=pool.get(key);
    assert(row,key);
    assert(/^[0-9]{2}$/.test(id)&&stage>=0&&stage<=11&&title&&label,key);
    assert(!/[\t\r\n]/.test(title+label),key);
    if(key!=='film/00'){
      assert(row.recall?.prompt&&typeof row.recall.answer==='string'&&row.recall.answer&&!row.recall.answer.includes('undefined'),key)
    }
    const refs=key.startsWith('relay/')?row.unit.split(' '):row.unit?row.unit.split(' '):[];
    const chapters=[...new Set(refs.map(k=>units[k]?.chapter||Number(k.split('.')[0])).filter(n=>n>0&&n<=24))];
    if(chapter>0&&chapter<=24)assert(chapters.includes(chapter),key);
    clips.push({...row,id,stage,label,title,chapter,chapters});
    pool.delete(key)
  }
  use('film/00','00',0,'先导片',RouteLessons['00'].title);
  for(const r of rows){
    if(!pool.has(r.key)){
      assert(/^(?:check|test|lab|practice)\//.test(r.key),r.key);
      continue
    }
    const f=r.group.f;
    use(r.key,f.id,f.stage,r.type==='solve'?'第 '+r.chapter+' 章 · '+r.label:
      r.type==='relay'?'过程贯通 · '+r.label:r.label,r.title,r.chapter)
  }
  const extra=films.at(-1);
  use('film/76','76',11,'选修',extra.title);
  for(const entry of RouteConcepts.filter(q=>q.film.id==='76'))use('concept/'+entry.key,'76',11,'概念辨析',entry.film.title);
  use('change/76','76',11,'换个条件',RouteTransfer['76'].question);
  assert.equal(pool.size,0,[...pool.keys()].slice(0,5).join(','));
  assert.equal(clips.length,2057);assert.equal(files.length,230);
  assert.equal(new Set(files.map(x=>x.file)).size,files.length);
  const frames=clips.reduce((n,x)=>n+x.until-x.from,0);
  const detail=clips.filter(c=>c.key.startsWith('explain/'));
  assert.equal(detail.length,487);assert(detail.every(c=>c.film&&files[c.index].file.startsWith(relative+'/')));
  assert.equal(detail.reduce((n,c)=>n+c.until-c.from,0),789102);
  assert(clips.every(x=>Number.isInteger(x.index)&&x.index>=0&&x.index<files.length));
  assert.equal(files.reduce((n,x)=>n+x.frames,0),3021873);assert.equal(frames,3021873);
  for(let i=1;i<clips.length;i++)assert(+clips[i].id>=+clips[i-1].id,clips[i].key);
  assert.equal(clips.at(-4).key,'change/75');
  assert.equal(clips.filter(c=>c.origin&&c.id!==c.origin).length,181);
  assert.equal(clips.filter(c=>c.recall).length,2056);
  assert.equal(clips.reduce((n,c)=>n+c.cues.length,0),24377);
  return {fps,frames,files,clips,stages:['先导',...stages.map(s=>s.name)]}
}
if(require.main===module)process.stdout.write(JSON.stringify(catalog()));
module.exports={catalog};
