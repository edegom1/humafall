#!/usr/bin/env node
// Kare kare render: N tarayıcı işçisiyle paralel, kaldığı yerden devam eder.
// node tools/render.mjs <hikaye-id> [--w 1080] [--h 1920] [--fps 24] [--workers 3] [--from 0] [--to N] [--q 95]
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const id = args[0]; const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const W = +opt('w', 1080), H = +opt('h', 1920), fps = +opt('fps', 24), workers = +opt('workers', 3), q = +opt('q', 95), quality = +opt('quality', 1);
const timing = JSON.parse(fs.readFileSync(path.join(root, 'output', id, 'timing.json'), 'utf8'));
// süre: hikâye dosyasından (meta.duration) okunur
const probe = await import('file://' + path.join(root, 'stories', id, 'story.js')); const fake = { T: timing, meta: probe.meta, actor: () => new Proxy({}, { get: () => () => new Proxy({}, { get: () => () => 0 }) }), prop: () => new Proxy({}, { get: () => () => 0 }), world: { key() { return this; } }, shot() {}, overlay() {} };
const dur = (() => { try { const E = { T: timing, meta: { ...probe.meta }, actor: () => { const a = { key: () => a, show: () => a, talk: () => a }; return a; }, prop: () => { const a = { key: () => a }; return a; }, world: { key() { return this; } }, shot() { return E; }, overlay() { return E; } }; probe.build(E); return E.meta.duration; } catch (e) { return probe.meta.duration; } })();
const N = Math.ceil(dur * fps); const from = +opt('from', 0), to = Math.min(N, +opt('to', N));
const outDir = path.join(root, 'output', id, `frames_${W}x${H}`); fs.mkdirSync(outDir, { recursive: true });
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.otf': 'font/otf', '.png': 'image/png' };
const srv = http.createServer((qq, r) => { const f = path.join(root, decodeURIComponent(qq.url.split('?')[0])); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const port = srv.address().port; const t0 = Date.now(); let done = 0; const total = to - from;
console.log(`render: ${id} ${W}x${H}@${fps} süre=${dur.toFixed(2)}s kare=${from}..${to} işçi=${workers}`);
async function worker(k) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await p.goto(`http://localhost:${port}/engine/render.html?story=stories/${id}/story.js&timing=output/${id}/timing.json&lip=output/${id}/lipsync.json&w=${W}&h=${H}&fps=${fps}&q=${quality}`);
  await p.waitForFunction('window.ready||window.bootError', null, { timeout: 120000 }); const be = await p.evaluate('window.bootError'); if (be) throw new Error(be);
  const stage = await p.$('#stage');
  for (let i = from + k; i < to; i += workers) {
    const fn = path.join(outDir, String(i).padStart(5, '0') + '.jpg'); if (fs.existsSync(fn) && fs.statSync(fn).size > 5000) { done++; continue; }
    await p.evaluate((t) => window.go(t), i / fps); await stage.screenshot({ path: fn + '.tmp', type: 'jpeg', quality: q }); fs.renameSync(fn + '.tmp', fn); done++;
    if (done % 20 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${total}  ${(done / el).toFixed(2)} kare/sn  kalan ≈ ${Math.round((total - done) / (done / el) / 60)} dk`); }
  }
  await b.close();
}
await Promise.all(Array.from({ length: workers }, (_, k) => worker(k)));
srv.close(); console.log('render tamam', ((Date.now() - t0) / 1000).toFixed(0), 'sn'); 
