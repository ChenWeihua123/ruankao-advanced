'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM, VirtualConsole } = require('jsdom');
const postcss = require('postcss');
const web = path.resolve(__dirname, '../../web');
const read = (name) => fs.readFileSync(path.join(web, name), 'utf8');
const errors = [];
const consoleBridge = new VirtualConsole();
consoleBridge.on('jsdomError', error => errors.push(error.message));
const dom = new JSDOM(read('index.html'), {
  url: 'https://local.invalid/', runScripts: 'outside-only', virtualConsole: consoleBridge
});
const { window } = dom;
const { document } = window;
const context = dom.getInternalVMContext();
const run = (code, filename) => vm.runInContext(code, context, { filename });
const noop = () => {};
window.matchMedia = () => ({matches:false});
window.scrollTo = window.Element.prototype.scrollIntoView = window.Element.prototype.scrollTo = noop;
window.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };
window.HTMLDialogElement.prototype.close = function(){ this.open = false; };
window.HTMLMediaElement.prototype.pause = noop;
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
try {
  for (const element of document.querySelectorAll('link[href]')) {
    const name = element.getAttribute('href');
    assert.ok(fs.statSync(path.join(web, name)).isFile(), name);
    if (name.endsWith('.css')) postcss.parse(read(name), { from:name });
  }
  for (const el of document.scripts) {
    const file = el.getAttribute('src');
    run(file ? read(file) : el.textContent, file || 'inline');
  }
  const courses = ['pm', 'arch', 'sa'];
  const pages = ['home','courses','plan/1','test','cases','exams','math','recall','write','stats','workbook'];
  const checks = courses.flatMap(c => pages.map(p => c + '/' + p));
  for (const page of ['', '/process', '/lab', '/atlas','/board','/bridge','/deep','/clinic',
    '/studio','/reel','/full','/pages','/solutions','/workshop','/evidence','/papers','/deep/terms']) {
    checks.push('pm/major'+page);
  }
  for (const id of checks) {
    window.history.replaceState({}, '', '#'+id);
    run('render()', id);
    const content = document.querySelector('#content').textContent.trim();
    assert.ok(content.length >= 15 && !/没有找到这一页|\[object Object\]|undefined|\bNaN\b/.test(content), id + ' ' + content.slice(0,120));
    assert.equal(run('track'), id.split('/')[0]);
    assert.equal(run('section'), id.split('/')[1]);
    assert.deepEqual(errors, [], id);
  }
  const units = run('PM.units.length');
  assert.equal(units, 429);
  assert.equal(run('new Set(PM.units.map(u=>u.code)).size'), units);
  console.log('通过 · '+checks.length+' 个学习页面，'+units+' 个高项学习项，'+document.scripts.length+' 个脚本节点');
} finally {
  window.close();
}
