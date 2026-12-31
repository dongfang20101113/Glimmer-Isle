// Use isolated browser processes and one GPU workload at a time.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

const root = path.join(__dirname, '..', 'tests', 'web');
for (const test of fs.readdirSync(root).filter(name => name.endsWith('.cjs')).sort()) {
  console.log('Running', test);
  const result = spawnSync(process.execPath, [path.join(root, test)], {stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
