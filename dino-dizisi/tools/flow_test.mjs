// Uçtan uca akış testi: oynat -> karar ekranı -> seçim -> bitiş kartı; ekran görüntüleri alır. node tools/flow_test.mjs out_dir
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(root, u); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(q.method === 'HEAD' ? undefined : d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction('window.__player');
console.log('audiostat:', await p.textContent('#audiostat')); await p.screenshot({ path: path.join(out, 'a_start.png') });
await p.click('#startBtn'); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, 'b_playing.png') });
console.log('state after 1.5s:', await p.evaluate(() => window.__player.state + ' t=' + window.__player.t.toFixed(2)));
await p.evaluate(async () => { window.__player.voice.stop(); await window.__player.seek(1e9); }); await p.waitForTimeout(400); console.log('state at end of ep:', await p.evaluate(() => window.__player.state));
await p.screenshot({ path: path.join(out, 'c_decision.png') });
for (const key of ['A', 'B']) {
  if (key === 'B') { await p.click('#changeBtn'); await p.waitForTimeout(600); console.log('back to decision:', await p.evaluate(() => window.__player.state)); }
  await p.keyboard.press(key); await p.waitForTimeout(500); await p.evaluate(async () => { const pl = window.__player; for (let i = 0; i < 60 * 40 && pl.state === 'playing'; i++) pl.step(1 / 30); }); await p.waitForTimeout(300);
  console.log('after choice', key, await p.evaluate(() => window.__player.state + ' choice=' + window.__player.choice + ' stored=' + localStorage.getItem('dino.ep1.choice'))); await p.screenshot({ path: path.join(out, `d_end_${key}.png`) });
}
console.log('errors:', errs.length ? errs : 'yok'); await b.close(); srv.close();
