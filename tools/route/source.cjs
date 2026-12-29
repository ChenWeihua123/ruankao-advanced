const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function source(file, variable) {
  const dir = path.resolve(__dirname, '../rendering/pmpro/deep/plain');
  return vm.runInNewContext(fs.readFileSync(path.join(dir, file + '.js'), 'utf8') + '\n;' + variable, {}, {filename: file + '.js'});
}
module.exports = {source, pm: source('major', 'pmSeries')};
