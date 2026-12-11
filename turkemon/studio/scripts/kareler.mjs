// Kullanım: node kareler.mjs <bolum_no> <çıktı_klasörü> t1 t2 ...  — tam çözünürlüklü (1920x1080) JPEG kareler (window.__jpeg ile)
import { createRequire } from 'module'; const require = createRequire('/home/user/humafall/dino-dizisi/tools/x.js');
const { chromium } = require('/opt/node-tools/node_modules/playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); try { const d = fs.readFileSync(path.join(root, u)); r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const [bn, out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 600 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CERR', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/sahneler/bolum${bn}.html`); await p.waitForFunction('window.__done', { timeout: 30000 });
for (const t of ts) { const j = await p.evaluate((t) => { window.__draw(t); return window.__jpeg(0.9); }, +t); fs.writeFileSync(path.join(out, `t${(+t).toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(j, 'base64')); }
await b.close(); srv.close();
