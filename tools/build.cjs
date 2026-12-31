// Build portable files from the two self-contained pages. No bundler or network.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {version} = require('../package.json');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, {recursive: true});
const files = [
  ['web/tides/index.html', 'Glimmer-Horizon.html'],
  ['web/tides/index.html', 'Glimmer-Tides.html'],
  ['web/glimmer/index.html', 'Glimmer-Island.html'],
];

const sums = [];
for (const [source, name] of files) {
  const html = fs.readFileSync(path.join(root, source), 'utf8').replace(/\r\n?/g, '\n');
  if (!html.startsWith('<!doctype html>') || !html.includes('</html>') || /<script\b[^>]*\bsrc\s*=/i.test(html))
    throw new Error('Expected standalone HTML in ' + source);
  fs.writeFileSync(path.join(dist, name), html);
  const hash = crypto.createHash('sha256').update(html).digest('hex');
  sums.push(hash + '  ' + name);
}
fs.writeFileSync(path.join(dist, 'SHA256SUMS'), sums.join('\n') + '\n');
fs.writeFileSync(path.join(dist, 'VERSION'), version + '\n');
console.log('Glimmer Isle', version, '→', dist);
