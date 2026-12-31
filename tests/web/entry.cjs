// Check the release, not a development server. A fresh context owns all saves.
const {chromium} = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

const origin = process.env.GLIMMER_ORIGIN;
const files = [
  ['', 'Glimmer-Horizon.html', '#rose', /世界的回响/],
  ['/tides', 'Glimmer-Tides.html', '#prefs', /潮汐纪事/],
  ['/island', 'Glimmer-Island.html', '.member.selected', /星屿小队/],
];
const root = path.resolve(__dirname, '../../dist');
const local = name => pathToFileURL(path.join(root, name)).href;
const app = origin && new URL('/apps/glimmer', origin).href;

(async () => {
  const browser = await chromium.launch({channel: process.env.GLIMMER_BROWSER || process.env.DCHAT_TEST_CHANNEL || 'msedge'});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 180)); });
    for (const [suffix, name, selector, title] of files) {
      if (origin) {
        const bytes = fs.readFileSync(path.join(root, name));
        for (const location of [app + suffix, app + suffix + '/']) {
          const result = await page.request.get(location, {maxRedirects: 0});
          assert.equal(result.status(), 200, location);
          assert.ok((await result.body()).equals(bytes), location);
          const csp = result.headers()['content-security-policy'];
          assert.ok(csp.includes("script-src 'sha256-") && csp.includes("connect-src 'none'"), location);
          assert.equal(csp.includes('sandbox allow-scripts'), suffix === '/island');
          assert.equal(result.headers()['set-cookie'], undefined);
          // A streaming gzip response has no uncompressed Content-Length.
          // Compare the normal decoded GET above, then measure the identity response.
          const head = await page.request.head(location, {headers: {'Accept-Encoding': 'identity'}});
          assert.equal(head.status(), 200);
          assert.equal(Number(head.headers()['content-length']), bytes.length);
        }
        const download = await page.request.get(app + (suffix || '/horizon') + '.html');
        assert.equal(download.status(), 200);
        assert.ok(download.headers()['content-disposition']?.includes('filename="' + name + '"'));
        assert.ok((await download.body()).equals(fs.readFileSync(path.join(root, name))), name);
      }
      await page.goto(origin ? app + suffix : local(name));
      await page.waitForSelector(selector);
      assert.match(await page.title(), title);
      console.log('OK', name);
    }
    await page.goto(origin ? app : local(files[0][1]));
    await page.waitForSelector('#rose');
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name: '保存并返回潮汐纪事'}).click();
    await page.waitForSelector('#prefs');
    assert.match(await page.title(), /潮汐纪事/);
    await page.click('#prefs');
    await page.getByRole('button', {name: '进入世界的回响'}).click();
    await page.waitForSelector('#rose');
    assert.match(await page.title(), /世界的回响/);
    await page.reload();
    await page.waitForSelector('#rose');
    const saves = await page.evaluate(() =>
      ['dchat.horizon.v1', 'dchat.tides.v1'].map(key => !!JSON.parse(localStorage.getItem(key))));
    assert.deepEqual(saves, [true, true]);
    assert.deepEqual(errors, []);
    console.log('PASS entries, book switching, saves and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
