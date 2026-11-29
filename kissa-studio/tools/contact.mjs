// Birden çok kareyi tek tarayıcı oturumunda üretir.  node tools/contact.mjs <id> <w> <h> <outdir> t1 t2 ...
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.otf': 'font/otf', '.png': 'image/png' };
const [id, w, h, outdir, ...ts] = process.argv.slice(2); fs.mkdirSync(outdir, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (!/GPU stall|GL Driver/.test(m.text())) console.log('[page]', m.text()); }); p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.goto(`http://localhost:${srv.address().port}/engine/render.html?story=stories/${id}/story.js&timing=output/${id}/timing.json&lip=output/${id}/lipsync.json&w=${w}&h=${h}`);
await p.waitForFunction('window.ready||window.bootError', null, { timeout: 60000 }); const be = await p.evaluate('window.bootError'); if (be) { console.log(be); process.exit(1); }
for (const t of ts) { const t0 = Date.now(); const sid = await p.evaluate((tt) => window.go(tt), +t); await (await p.$('#stage')).screenshot({ path: path.join(outdir, `f_${(+t).toFixed(2).padStart(6, '0')}.png`) }); console.log('t', t, sid, Date.now() - t0, 'ms'); }
await b.close(); srv.close();
