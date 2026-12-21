// The editor and invitation script was split into js/app/*.js. Tests that check its
// source read all parts together, in the order app.html loads them.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

function mainScriptFiles() {
  const app = fs.readFileSync(path.join(root, 'app.html'), 'utf8');
  return [...app.matchAll(/src="\/(js\/app\/[^"?]+)/g)].map(match => match[1]);
}

function readMainSource() {
  return mainScriptFiles().map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('');
}

module.exports = readMainSource;
module.exports.mainScriptFiles = mainScriptFiles;
