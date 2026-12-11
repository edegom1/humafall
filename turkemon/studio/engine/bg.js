// Arka plan: anime stüdyo tarzı katmanlı gün batımı vadisi. Her katman sert kenarlı şekiller (cel), kayalıklarda kontur; paralaks için ofscreen önbellek.
import { part, taper, pathOf, ell, lerp, TAU } from './anime.js';
const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const GROUND_Y = 0; // dünya y'si: zemin çizgisi
export function makeBG() {
  const W = 1920, H = 1080, WORLD = 5200; const r = rng(7);
  // gökyüzü: 6 sert renk bandı + güneş + cel bulutlar
  const sky = mk(W, H, (c) => { const bands = ['#3b3f8f', '#6a4aa0', '#b0509a', '#ee6f88', '#ff9a66', '#ffc77a', '#ffe3a0']; const hs = [0, 150, 290, 410, 510, 590, 650]; bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, hs[i], W, (hs[i + 1] || 800) - hs[i] + 2); });
    // bantlar arası dalgalı sınır (el çizimi hissi)
    c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(1280, 610, 118, 0, TAU); c.fill(); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(1270, 600, 92, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(1280, 610, 150 + i * 36, 0, TAU); c.stroke(); }
    // yıldızlar
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(r() * W, r() * 200, 3, 3); }
  });
  const cloud = (c, x, y, s, col, sh) => { part(c, [[x, y], [x + 30 * s, y - 34 * s], [x + 80 * s, y - 52 * s], [x + 140 * s, y - 36 * s], [x + 190 * s, y - 56 * s], [x + 250 * s, y - 28 * s], [x + 300 * s, y - 6 * s], [x + 250 * s, y + 18 * s], [x + 120 * s, y + 24 * s], [x + 30 * s, y + 18 * s]], { fill: col, shade: sh, sd: [-1, -1], sw: 10 * s, lw: 0 }); };
  const clouds = mk(WORLD * 0.1 + W, H, (c) => { for (let i = 0; i < 9; i++) cloud(c, i * 330 + r() * 120, 170 + r() * 260, 0.9 + r() * 0.9, i % 2 ? '#ffb7a0' : '#ffd6b0', i % 2 ? '#e8708a' : '#f59a94'); });
  // uzak dağlar (kontursuz, atmosferik) ve orta tepeler
  const far = mk(WORLD * 0.2 + W, H, (c, w) => { const pts = [[0, 760]]; for (let x = 0; x <= w; x += 140) pts.push([x, 520 + Math.sin(x * 0.004) * 90 - r() * 80]); pts.push([w, 760]); part(c, pts, { fill: '#6e4a8e', shade: '#533a78', sd: [-1, -0.4], sw: 22, lw: 0, closed: true }); });
  const mid = mk(WORLD * 0.45 + W, H, (c, w) => { const pts = [[0, 800]]; for (let x = 0; x <= w; x += 120) pts.push([x, 640 + Math.sin(x * 0.0055 + 1) * 70 - r() * 40]); pts.push([w, 800]); part(c, pts, { fill: '#8a5a8a', shade: '#6a4474', sd: [-1, -0.5], sw: 20, lw: 0 }); for (let i = 0; i < 26; i++) { const x = r() * w, y = 660 + r() * 40; c.fillStyle = '#6a8a5a'; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); } });
  // peri bacaları (kapadokya esinli): konik kaya + şapka, kontur + sert gölge
  const rocks = mk(WORLD * 0.7 + W, H, (c, w) => { const rr = rng(21); for (let i = 0; i < 18; i++) { const x = 120 + i * 280 + rr() * 120, h = 150 + rr() * 220, bw = 36 + rr() * 30, y0 = 820; part(c, [[x - bw * 1.5, y0], [x - bw * 0.9, y0 - h * 0.45], [x - bw * 0.55, y0 - h * 0.88], [x, y0 - h], [x + bw * 0.55, y0 - h * 0.88], [x + bw * 0.9, y0 - h * 0.45], [x + bw * 1.5, y0]], { fill: '#d8a07a', shade: '#a86e66', hi: '#f2c49e', sd: [-1, -0.2], sw: bw * 0.8, hiw: 8, lw: 3.4 }); part(c, [[x - bw * 0.9, y0 - h * 0.93], [x, y0 - h * 1.1], [x + bw * 0.9, y0 - h * 0.93], [x + bw * 0.5, y0 - h * 0.84], [x - bw * 0.5, y0 - h * 0.84]], { fill: '#8a5a50', shade: '#6a3e46', sd: [-1, -0.2], sw: 8, lw: 3 }); for (let k = 0; k < 4; k++) taper(c, [[x - bw * 0.5 + k * bw * 0.35, y0 - h * 0.4], [x - bw * 0.45 + k * bw * 0.35, y0 - h * 0.15]], 2.6, '#8a5a58'); } });
  // zemin: çim şeridi katmanları
  const ground = mk(WORLD + W, 1900, (c, w) => { const gy = 0; const rr = rng(33); c.fillStyle = '#b88a58'; c.fillRect(0, 900, w, 1000);
    part(c, [[0, 800], [0, 760], ...Array.from({ length: Math.ceil(w / 90) }, (_, i) => [i * 90, 762 + Math.sin(i * 0.4) * 6]), [w, 760], [w, 1900], [0, 1900]], { fill: '#6aa04a', shade: '#4e8040', sd: [-0.2, -1], sw: 36, lw: 0 });
    // yol
    c.fillStyle = '#d2a870'; c.beginPath(); c.moveTo(0, 880); for (let x = 0; x <= w; x += 120) c.lineTo(x, 860 + Math.sin(x * 0.005) * 8); c.lineTo(w, 1900); c.lineTo(0, 1900); c.closePath(); c.fill(); c.fillStyle = '#b88a58'; c.beginPath(); c.moveTo(0, 940); for (let x = 0; x <= w; x += 120) c.lineTo(x, 930 + Math.sin(x * 0.005 + 1) * 6); c.lineTo(w, 1900); c.lineTo(0, 1900); c.closePath(); c.fill();
    // çim tutamları (el çizimi çizgiler)
    for (let i = 0; i < 380; i++) { const x = rr() * w, y = 770 + rr() * 90; for (let k = -1; k <= 1; k++) taper(c, [[x + k * 5, y], [x + k * 9, y - 22 - rr() * 14]], 3.2, '#2f5a30'); }
    // taşlar
    for (let i = 0; i < 40; i++) { const x = rr() * w, y = 880 + rr() * 150, s = 8 + rr() * 16; part(c, [[x - s, y], [x - s * 0.4, y - s * 0.8], [x + s, y - s * 0.4], [x + s * 0.8, y + s * 0.4], [x - s * 0.3, y + s * 0.5]], { fill: '#b69a82', shade: '#8a7260', sd: [-1, -1], sw: s * 0.4, lw: 2.4 }); }
  });
  const fore = mk(WORLD * 1.3 + W, H, (c, w) => { const rr = rng(77); for (let i = 0; i < 90; i++) { const x = rr() * w, y = 1040 + rr() * 40; for (let k = -2; k <= 2; k++) taper(c, [[x + k * 7, y], [x + k * 14, y - 70 - rr() * 60]], 6, '#26442a'); } });
  return {
    draw(ctx, camX, camY, zoom, t) { // ekran uzayında çizer
      const cx = W / 2; const sy = (camY) * 0.1;
      ctx.drawImage(sky, 0, 0); ctx.drawImage(clouds, -camX * 0.04 - ((t * 6) % 300) * 0 - t * 10, -camY * 0.05 * zoom);
      const z = (f) => (zoom - 1) * f + 1; // paralaks + zoom karışımı
      const layer = (img, f, dy) => { ctx.save(); ctx.translate(cx, 780 * 1); ctx.scale(z(f * 0.6 + 0.4), z(f * 0.6 + 0.4)); ctx.translate(-cx, -780); ctx.drawImage(img, -camX * f * 1.0 * 1, dy - camY * f * 0.6); ctx.restore(); };
      layer(far, 0.12, -30); layer(mid, 0.25, -10); layer(rocks, 0.45, 0);
      ctx.save(); ctx.translate(cx, 780); ctx.scale(zoom, zoom); ctx.translate(-cx, -780); ctx.drawImage(ground, -camX, -camY); ctx.restore();
    },
    drawFore(ctx, camX, camY, zoom) { ctx.save(); ctx.translate(960, 780); ctx.scale(zoom * 1.1, zoom * 1.1); ctx.translate(-960, -780); ctx.drawImage(fore, -camX * 1.5, 60 - camY * 1.5); ctx.restore(); },
  };
}
