'use strict';
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../');
const out = path.resolve(root, 'web/route');
const local = path.resolve(root, 'tools/local/route');
const actions = new Set(('queue desk book truck clock map build screen scan server cloud net link lock shield split merge branch sort list file stamp sign archive version undo gate target flag team talk mail vote train calendar path bar calc coins scale chart gauge inspect test fix loop alert risk contract box law idea gear people search key').split(' '));
const links = new Set(['flow','fork','compare','join','cycle']);
const glyphs = s=>[...s].reduce((n,c)=>n+(/[ -~]/.test(c)?0.54:1),0);

function load(folder=path.join(__dirname,'lessons')) {
  let all = {};
  for (const name of fs.readdirSync(folder).filter(f=>f.endsWith('.txt')).sort()) {
    let unit;
    for (const raw of fs.readFileSync(path.join(folder,name),'utf8').split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const cols = line.split('|').map(x=>x.trim());
      if (line.startsWith('@')) {
        const [id, relation, title, takeaway] = cols;
        const code = id.slice(1);
        assert(!all[code] && /^[a-zA-Z0-9.-]+$/.test(code), '编号重复或非法 '+code);
        assert(cols.length===4 && links.has(relation) && title && takeaway, name+' '+line);
        unit = {code, relation, title, takeaway, steps:[]};
        all[code] = unit;
      } else {
        const [action, title, cause, label, say] = cols;
        assert(unit && cols.every(Boolean) && cols.length===5 && actions.has(action), name+' '+line);
        unit.steps.push({action, title, cause, label, say});
      }
    }
  }
  return all;
}

function voice(unit) {
  let at = .28;
  const rnd=n=>Math.round(100*n)/100;
  const transcript=[];
  for(const {say} of unit.steps){
    const chunks=[];
    for (const piece of say.match(/[^。！？，、；]+[。！？，、；]?/gu)||[say]) {
      const prev=chunks.at(-1);
      if(prev && (prev.length<8 || piece.length<6 || prev.length+piece.length<62)) {
        chunks[chunks.length-1]+=piece;
      }else chunks.push(piece);
    }
    assert.equal(chunks.join(''),say);
    for(const text of chunks) {
      const syllables=text.replace(/[。！？，、；“”]/gu,'').length;
      const end=rnd(at+syllables/5.12+.19);
      transcript.push({text,start:rnd(at),end});
      at=end+.16;
    }
    at+=.16;
  }
  let seed = 34119;
  for (const ch of unit.code) seed = (seed*31+ch.charCodeAt(0))%2147483647;
  return {
    caption:{language:'Mandarin Chinese',description:'标准普通话，像在带着身边的一位学员看动画推理。轻松自然，清楚连贯，问题稍稍上扬，关键处略停，数字、术语读清楚。按每行时间说完，句间短暂停顿，平稳近讲，干净的单人干声。'},
    seed,seconds:Math.ceil((transcript.at(-1).end+.6)*10)/10,transcript,
    sampling:{n_steps:48,audio_guidance:3.05,cfg_keep_transcript_schedule:[{end_step:48,keep:false}]}
  };
}
module.exports = {load,voice,actions,links,glyphs,root,out,local};
if(require.main===module) {
  const data = load(), ids = process.argv.slice(2);
  if(ids.length) console.log(JSON.stringify(Object.fromEntries(ids.map(c=>[c,voice(data[c])]))));
  else console.log(Object.keys(data).length+' 个主题，预计口播 '+Math.round(Object.values(data).reduce((sum,x)=>sum+voice(x).seconds,0)/60)+' 分钟');
}
