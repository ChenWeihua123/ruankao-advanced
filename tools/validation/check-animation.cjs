'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '../animation'));
const { setup, files } = require('../animation/runG.cjs');
assert.equal(files.length, 19, '缺少动画模块');
const codes = new Set();
let draws=0, totalSteps=0, totalCues=0;
for (let n=1; n<=26; n++) {
  const filename = 'draft/test'+n+'.json';
  const { book, api } = setup(filename, 320, 'debug');
  assert.equal(book.n, n);
  for (const item of book.units) {
    assert.ok(!codes.has(item.c), '章节重复 '+item.c);
    codes.add(item.c);
  }
  let prev=0;
  const cues=[];
  for (const step of book.steps) {
    assert.ok(step.a>=prev && step.b>step.a && step.b<=book.total, filename);
    prev=step.b;
    assert.ok(book.units.find(u=>u.c===step.c), step.c);
    for (const [a,b,t] of step.q) {
      assert.ok(a>=step.a && b>a && b<=step.b && t.trim(), step.c);
      cues.push([a,b,t]);
    }
    const snap = api.draw((step.a+step.b)/2);
    assert.equal(snap.unit.c, step.c);
    assert.ok(api.trace().length > 3, step.c);
    draws++;
    totalSteps++;
  }
  const stamp = s => {
    const [h,m,v,ms] = s.split(/[:,]/).map(Number);
    return ((h*60+m)*60+v)*1000+ms;
  };
  const srt = fs.readFileSync('draft/test'+n+'.srt','utf8').replace(/\r/g,'').trim().split(/\n\s*\n/);
  const actual = srt.map((row,i)=>{
    const [id, range, ...lines] = row.split('\n');
    assert.equal(Number(id),i+1);
    return [...range.split(' --> ').map(stamp),lines.join('').trim()];
  });
  assert.equal(actual.length,cues.length,filename);
  for (let i=0;i<actual.length;i++) {
    const [a,b,t]=cues[i];
    assert.deepEqual(actual[i],[a,b,t.replace(/\n/g,'').trim()],filename+' 第 '+(i+1)+' 条字幕');
  }
  totalCues+=cues.length;
}
assert.equal(codes.size,429);
console.log('通过 · '+codes.size+' 个学习项，'+totalSteps+' 段分镜，'+totalCues+' 条字幕，'+draws+' 帧抽检');
