// Hızlı önizleme: sayfayı aç, window.go(t) çağır, PNG kaydet.  node tools/still.mjs "<sayfa>?q" t out.png [w h]
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const [page, t, out, w = 1080, h = 1920] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(root, u); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (!/GPU stall|GL Driver/.test(m.text())) console.log('[page]', m.text()); }); p.on('pageerror', (e) => console.log('[pageerror]', e.message));
const sep = page.includes('?') ? '&' : '?';
await p.goto(`http://localhost:${port}/${page}${sep}w=${w}&h=${h}`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
if (process.env.CAM) await p.evaluate((c) => { window.__cam = c.split(',').map(Number); }, process.env.CAM);
const t0 = Date.now(); await p.evaluate((tt) => window.go(tt), +t); const el = await p.$('canvas'); await el.screenshot({ path: out });
console.log('ok', out, Date.now() - t0, 'ms'); await b.close(); srv.close();
