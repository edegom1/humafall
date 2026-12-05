// Bölümü deterministik olarak MP4'e çevirir (kare kare ekran + çevrimdışı ses karışımı).
// kullanım: PLAYWRIGHT_PATH=... node tools/render_video.mjs <çıktı_dizini> [fps=30]
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const out = path.resolve(process.argv[2]); const FPS = +(process.argv[3] || 30);
fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(root, u); try { const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(q.method === 'HEAD' ? undefined : d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?ep=${process.env.EP || "ep1"}`); await p.waitForFunction('window.__player');
await p.addStyleTag({ content: `body{overflow:hidden}.stage{position:fixed!important;left:0;top:0;width:1280px!important;height:720px!important;border:0!important;border-radius:0!important;z-index:99999;box-shadow:none!important}#badge{position:absolute;left:18px;top:16px;z-index:50;padding:8px 18px;border-radius:999px;background:rgba(20,12,40,.78);color:#ffe27a;font:800 22px "Baloo 2","Trebuchet MS",sans-serif;border:3px solid #ffe27a;display:none}` });
await p.evaluate(() => {
  const pl = window.__player; const L = (window.__log = []); window.__VT = 0; window.__mute = false;
  const badge = document.createElement('div'); badge.id = 'badge'; document.getElementById('stage').appendChild(badge);
  window.__badge = (t) => { badge.textContent = t || ''; badge.style.display = t ? 'block' : 'none'; };
  const A = pl.audio, V = pl.voice;
  A.sfx = (n) => { if (!window.__mute) L.push({ t: window.__VT, k: 'sfx', n }); };
  A.music = (m) => { A.musicMode = m; if (!window.__mute) L.push({ t: window.__VT, k: 'music', m }); };
  A.duck = (v) => { if (!window.__mute) L.push({ t: window.__VT, k: 'duck', v }); };
  A.unlock = async () => {};
  V.stop = () => { V.cur = null; A.duck(1); };
  V.play = (id, line, t0) => {
    const m = V.manifest[id]; const dur = V.duration(id, line.text); const start = pl.now;
    const h = { id, who: line.who, text: line.text, t0, dur, engine: 'file', done: false, paused: false, env: m?.env?.env || m?.env || null, envFps: m?.env?.fps || m?.fps || 50, syn: null, chunks: [] };
    if (Array.isArray(h.env?.env)) h.env = h.env.env;
    h.el = { get currentTime() { return pl.now - start; }, pause() {}, play() { return Promise.resolve(); } }; h.realDur = dur;
    if (!window.__mute) L.push({ t: window.__VT, k: 'voice', id }); A.duck(0.45); V.cur = h; return h;
  };
  window.__tick = () => { for (let i = 0; i < 2; i++) { pl.step(1 / 60); window.__VT += 1 / 60; const h = pl.line; if (h && !h.done && h.el.currentTime >= h.realDur) h.done = true; } pl.drawFrame(); };
});
console.log('manifest env check:', await p.evaluate(() => { const m = window.__player.voice.manifest; const k = Object.keys(m)[0]; return k + ' ' + JSON.stringify(Object.keys(m[k] || {})); }));
let n = 0;
async function shot() { await p.screenshot({ path: path.join(out, 'frames', String(n++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 }); }
async function frames(sec) { for (let i = 0; i < Math.round(sec * FPS); i++) { await p.evaluate(() => window.__tick()); await shot(); } }
const state = () => p.evaluate(() => window.__player.state);
async function until(st, max = 700) { for (let i = 0; i < max * FPS; i++) { await p.evaluate(() => window.__tick()); await shot(); if ((await state()) === st) return; } throw new Error('zaman aşımı ' + st); }
// 1) başlat
await p.evaluate(() => { const pl = window.__player; document.getElementById('startOv').hidden = true; pl.state = 'playing'; pl.last = performance.now(); cancelAnimationFrame(pl.raf); window.__player.audio.music('happy'); });
await until('decision'); console.log('karar ekranı, kare', n, 'VT', (await p.evaluate(() => window.__VT)).toFixed(1));
await frames(7);
// 2) A seçimi
await p.evaluate(() => window.__badge('A seçilirse…')); await p.keyboard.press('a'); await p.waitForTimeout(100); await until('ended'); await frames(4);
// 3) kararı geri al (sessiz), B seçimi
await p.evaluate(() => { window.__mute = true; window.__badge(''); }); await p.click('#changeBtn'); await p.waitForTimeout(800); await p.evaluate(() => { window.__mute = false; });
await p.evaluate(() => { window.__player.audio.music('mystery'); window.__player.audio.duck(1); });
await frames(1.5); await p.evaluate(() => window.__badge('B seçilirse…')); await p.keyboard.press('b'); await p.waitForTimeout(100); await until('ended'); await frames(4);
const total = await p.evaluate(() => window.__VT); console.log('toplam', total.toFixed(1), 's, kare', n);
fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ log: await p.evaluate(() => window.__log), total, frames: n, fps: FPS }));
// çevrimdışı SFX/müzik
const wav = await p.evaluate(async (total) => {
  const { AudioEngine } = await import('/js/engine/audio.js'); const log = window.__log; const SR = 44100;
  const off = new OfflineAudioContext(1, Math.ceil((total + 1) * SR), SR); let CT = 0;
  const proxy = new Proxy(off, { get(t, pr) { if (pr === 'currentTime') return CT; if (pr === 'resume') return () => Promise.resolve(); if (pr === 'state') return 'running'; const v = t[pr]; return typeof v === 'function' ? v.bind(t) : v; } });
  const A = new AudioEngine(); window.AudioContext = function () { return proxy; }; await A.unlock();
  const ev = log.filter((e) => e.k !== 'voice').sort((a, b) => a.t - b.t); let mode = 'off'; let tcur = 0;
  const run = (to) => { if (mode === 'off') { tcur = to; return; } while (tcur < to) { CT = tcur; A._sched(); tcur += 0.1; } };
  for (const e of ev) { run(e.t); CT = e.t; tcur = e.t; if (e.k === 'sfx') A.sfx(e.n); else if (e.k === 'duck') A.duck(e.v); else if (e.k === 'music') { A.music(e.m); clearInterval(A._timer); A._timer = null; mode = e.m; if (mode !== 'off') { A._next = e.t + 0.1; } } }
  run(total + 0.5);
  const buf = await off.startRendering(); const ch = buf.getChannelData(0); const i16 = new Int16Array(ch.length); for (let i = 0; i < ch.length; i++) i16[i] = Math.max(-1, Math.min(1, ch[i])) * 32767;
  let s = ''; const u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s);
}, total);
fs.writeFileSync(path.join(out, 'fx.s16'), Buffer.from(wav, 'base64')); console.log('fx.s16 yazıldı');
await b.close(); srv.close();
