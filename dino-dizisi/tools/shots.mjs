// Geliştirme aracı: yerel sunucu üzerinde sayfayı açıp belirli anların ekran görüntülerini alır.  node tools/shots.mjs out_dir t1 t2 ...
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(root, u); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(q.method === 'HEAD' ? undefined : d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
p.on('console', (m) => console.log('[c]', m.text().slice(0, 200))); p.on('pageerror', (e) => console.log('[ERR]', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction('window.__player', null, { timeout: 20000 });
for (const t of ts) { await p.evaluate(async (tt) => { document.getElementById('startOv').hidden = true; await window.__player.seek(+tt); }, t); await (await p.$('#stage')).screenshot({ path: path.join(out, `t_${String(t).padStart(5, '0')}.png`) }); console.log('shot', t, await p.evaluate(() => window.__player.state + ' total=' + window.__player.total.toFixed(1))); }
await b.close(); srv.close();
