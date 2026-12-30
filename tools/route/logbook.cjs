'use strict';
// 只从课堂已发布的正课和字幕取定位。任何一个标签或回看链接都要落到这条时间线上。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const web=path.join(__dirname,'../../web/route');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const index=JSON.parse(read(path.join(web,'index-data.js')).replace(/^window\.RouteIndex=/,'').trim().replace(/;$/,''));
const pad=n=>String(n).padStart(2,'0');
const plain=field=>field.length&&field===field.trim()&&!/[<>;\t]/.test(field);
const film=id=>{
  const text=read(path.join(web,'films',id+'.js'));
  const marker='window.RouteLessons["'+id+'"]=';
  return JSON.parse(text.slice(text.indexOf(marker)+marker.length).trim().replace(/;$/,''))
};
function build(source=read(path.join(__dirname,'logbook.txt'))){
  const rows=[],titles=new Set();
  let item,lesson;
  for(const line of source.split('\n')){
    if(!line||line.startsWith('#'))continue;
    const cols=line.split('|');
    assert(cols.every(plain),line);
    if(line.startsWith('+')){
      const [lo,hi,label,note,first,last]=cols,a=Number(lo.slice(1)),b=Number(hi);
      assert(item&&cols.length===6&&/^\+[1-9]\d*$/.test(lo)&&/^[1-9]\d*$/.test(hi),line);
      assert(0<a&&a<=b&&b<=lesson.subs.length,line);
      const head=lesson.subs[a-1],tail=lesson.subs[b-1];
      assert.equal(head[2].slice(0,8),first,item.id+' 第 '+a+' 句已有改动');
      assert.equal(tail[2].slice(0,8),last,item.id+' 第 '+b+' 句已有改动');
      assert(label.length<=12&&note.length<=23,line);
      assert((item.spots.at(-1)?.until||0)<=head[0]&&head[0]<tail[1]&&tail[1]<=lesson.duration,line);
      item.spots.push({a,b,label,note,at:head[0],until:tail[1]});
    }else{
      const [id,code,from,to,title,situation,decision,reason,aside='']=cols;
      const ref=index.films[rows.length],focus=index.units[code];
      assert((cols.length===8||cols.length===9)&&id===ref?.id&&id===pad(rows.length+1),line);
      assert(/^\d\d$/.test(from)&&+from<+id&&(+from>0||id==='01'),line);
      assert(/^\d\d$/.test(to)&&(+id<75?+id<+to&&+to<=75:to==='00'),line);
      assert(!titles.has(title)&&title.length<=13&&situation.length<=48&&decision.length<=80&&reason.length<=45&&aside.length<=100,line);
      assert(focus?.film===id&&ref.codes.includes(code),line);
      lesson=film(id);
      const shot=lesson.nodes.find(n=>n.code===code);
      assert.equal(shot?.title,focus.name,id);
      assert.equal(shot.at,focus.at,id);
      assert.equal(lesson.title,ref.title);
      item={id,code,from,to,title,situation,decision,reason,aside,spots:[]};
      titles.add(title);rows.push(item)
    }
  }
  assert.equal(rows.length,76);
  for(const r of rows){
    assert.equal(!!r.spots.length,!!r.aside,r.id);
    if(r.to!=='00')assert(rows[+r.to-1].id===r.to,r.id);
    if(r.from!=='00')assert(rows[+r.from-1].id===r.from,r.id)
  }
  assert.equal(rows.filter(r=>r.aside).length,29);
  assert.equal(rows.flatMap(r=>r.spots).length,40);
  return rows
}
function compile(check=false){
  const rows=build(),out=path.join(web,'logbook-data.js');
  const js='window.RouteLogbookData='+JSON.stringify(rows)+';\n';
  if(check)assert.equal(read(out),js,'请更新 logbook-data.js');
  else fs.writeFileSync(out,js);
  return rows
}
module.exports={build,compile};
if(require.main===module){
  const rows=compile(process.argv.includes('--check'));
  console.log('三馆项目档案已核对',rows.length,'个正课定位、',rows.filter(r=>r.aside).length,'条读数提示和',
    rows.flatMap(r=>r.spots).length,'处同步字幕区间。')
}
