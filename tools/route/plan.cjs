'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pm} = require('./source.cjs');
const {links,actions} = require('./story.cjs');
const extras = ['start', 'finish1', 'finish2', 'finish3'];
const byCode = new Map(pm.units.map(u=>[u.code,u]));
const expand = s => (byCode.has(s)||extras.includes(s)) ? [s] : pm.units.filter(u=>u.section===s).map(u=>u.code);

function itinerary() {
  const stages = [], films = [];
  let stage;
  const recap=fs.readFileSync(path.join(__dirname,'recaps.txt'),'utf8').trim().split('\n');

  const content = fs.readFileSync(path.join(__dirname,'itinerary.txt'),'utf8').trim();
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('>')) {
      const [name,prompt,goal] = line.slice(1).split('|');
      stage={id:stages.length+1,name,prompt,goal};
      stages.push(stage);
    } else {
      const [source,title,question,relation,words,takeaway] = line.split('|');
      assert(stage && takeaway && links.has(relation), line);
      const codes = source.split(' ').flatMap(key=>{
        const units = expand(key);
        assert(units.length,key);
        return units;
      });
      const labels = words.split(' ');
      assert(labels.length>=2 && labels.length<=5, line);
      const id=String(films.length+1).padStart(2,'0');
      const [key,...props]=recap[films.length].trim().split(/\s+/);
      assert(key===id && props.length===labels.length && props.every(p=>actions.has(p)), '请核对本集总览图 '+id);
      films.push({id,props,stage:stage.id,title,question,relation,labels,takeaway,codes});
    }
  }
  const assigned = films.flatMap(f=>f.codes);
  const missing = [...byCode.keys(),...extras].filter(k=>!assigned.includes(k));
  const repeated = assigned.filter((k,i)=>assigned.indexOf(k)!==i);
  assert(!missing.length && !repeated.length,'遗漏 '+missing.join(',')+'  重复 '+repeated.join(','));
  return {stages,films};
}
module.exports={itinerary,byCode,extras};
if(require.main===module){
  const {films,stages}=itinerary();
  console.log(stages.length,films.length,films.reduce((s,f)=>s+f.codes.length,0));
  for (const s of stages) console.log(s.name,films.filter(f=>f.stage===s.id).map(f=>f.id+' '+f.codes.length).join(', '));
}
