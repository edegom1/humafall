// Kare kare render: node render_frames.mjs <sayfa.html> <çıktı_dizini> <fps> <toplam_sn> [başlangıç_kare] [bitiş_kare]
// Deterministik: her kare t=n/fps için canvas'a çizilir, JPEG olarak kaydedilir (1920x1080).
import { createRequire } from 'module'; const require = createRequire('/home/user/humafall/dino-dizisi/tools/x.js');
const { chromium } = require('/opt/node-tools/node_modules/playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); try { const d = fs.readFileSync(path.join(root, u)); r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const [page, out, fps, total, s0, s1] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const N = Math.round(+fps * +total), a = +(s0 || 0), b = Math.min(N, +(s1 || N));
const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/${page}`); await p.waitForFunction('window.__done'); const t0 = Date.now();
for (let n = a; n < b; n++) { const j = await p.evaluate((t) => { window.__draw(t); return window.__jpeg(0.93); }, n / +fps); fs.writeFileSync(path.join(out, String(n).padStart(5, '0') + '.jpg'), Buffer.from(j, 'base64')); if (n % 48 === 0) console.log(n, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's', flush()); }
function flush() { return ''; }
await br.close(); srv.close(); console.log('bitti', b - a, 'kare');
