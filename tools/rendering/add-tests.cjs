  visit(base+'test');assert.equal($$('.testModes section').length,3);
  const beginMock=n=>{click('[data-act=mockStart][data-id="'+n+'"]');visit(base+'test/run');assert($('#mockTime'));assert.equal($$('.testSheet button').length,run('db.mock.order.length'))};
  beginMock('15');assert.equal(run('db.mock.order.length'),15);
  click('[data-act=mockFlag]');assert($('.flagged'));click('[data-act=mockAnswer][data-id="3"]');assert.equal(run('db.mock.answers[0]'),3);
  click('[data-act=mockClear]');assert.equal(run('db.mock.answers[0]'),null);
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'A',bubbles:true}));assert.equal(run('db.mock.answers[0]'),0);
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert.equal(run('db.mock.pos'),1);
  click('[data-act=mockMarked]');assert.equal(run('db.mock.pos'),0);click('[data-act=mockSkip]');assert.equal(run('db.mock.pos'),1);
  visit(base+'test');assert($('.mockResume'));run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');follow('.mockResume a');assert.equal(run('db.mock.answers[0]'),0);assert.equal(run('db.mock.pos'),1);
  visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');assert.equal(run('db.mock'),null);
  beginMock('75');assert.equal(run('db.mock.order.length'),75);
  let fail=run('db.mock.order[1]'),skip=run('db.mock.order[2]');
  for(let i=0;i<75;i++){
   if(i===2)continue;
   if(i>0)click('.testSheet [data-id="'+i+'"]');
   const answer=run('byId(db.mock.order[db.mock.pos]).correct');
   click('[data-act=mockAnswer][data-id="'+((answer+(i===1?1:0))%4)+'"]');
  }
  assert.equal($$('.testSheet .answered').length,74);
  click('[data-act=mockConfirm]');assert($('dialog').open);click('dialog [data-act=mockSkip]');assert.equal(run('db.mock.pos'),2);
  click('[data-act=mockConfirm]');click('[data-act=mockSubmit]');assert.equal(run('db.mock'),null);visit(base+'test/report/'+run('db.history[0].end'));
  assert.equal(run('mockHits(db.history[0])'),73);assert.equal($$('.testReview details').length,75);
  assert.equal(run('db.results["'+fail+'"].miss'),true);assert.equal(run('db.results["'+skip+'"]'),undefined);
  click('[data-set=resultTab][data-val=wrong]');assert.equal($$('.testReview details').length,1);
  click('[data-set=resultTab][data-val=empty]');assert.equal($$('.testReview details').length,1);
  run('local=validatedBackup(JSON.parse(packState(local)));db=null;render()');assert.equal(run('mockHits(db.history[0])'),73);
  beginMock('redo');assert.equal($$('.testSheet button').length,2);
  for(let i=0;i<2;i++){click('.testSheet [data-id="'+i+'"]');click('[data-act=mockAnswer][data-id="'+run('byId(db.mock.order[db.mock.pos]).correct')+'"]')}
  click('[data-act=mockConfirm]');click('[data-act=mockSubmit]');visit(base+'test');assert.equal(run('db.results["'+fail+'"].miss'),false);assert.equal($$('.testHistory a').length,2);
  visit(base+'question/'+fail+'/test');filledQuiz();
  visit(base+'test');const lastChapter=$('[data-select=mockRef] option:last-child').value;input('[data-select=mockRef]',lastChapter,'change');beginMock('chapter');assert.equal(run('byId(db.mock.order[0]).refId'),lastChapter);visit(base+'test');click('[data-act=mockDiscard]');click('[data-act=mockDrop]');
  assert.throws(()=>run('importRound({...db.history[0],flags:[-1]},track,true,v=>{if(!v)throw Error()})'));
  assert.throws(()=>run('importRound({...db.history[0],order:["__proto__"]},track,true,v=>{if(!v)throw Error()})'));
