// Kullanım: node serve_shot.mjs <sayfa.html> <çıktı.png> [genişlik yükseklik]  — stüdyo klasörünü servis edip sayfayı Chromium ile kaydeder (window.__done bekler)
import { createRequire } from 'module'; const require = createRequire('/home/user/humafall/dino-dizisi/tools/x.js');
const { chromium } = require('/opt/node-tools/node_modules/playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); try { const d = fs.readFileSync(path.join(root, u)); r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const [page, out, W = 1600, H = 900] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CERR', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/${page}`); await p.waitForFunction('window.__done', { timeout: 30000 }).catch(() => console.log('timeout')); await p.screenshot({ path: out }); await b.close(); srv.close();
