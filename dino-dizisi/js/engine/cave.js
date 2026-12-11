// Mağara içi dekor: koyu mor derinlik katmanları, parlayan kristaller (nabız), sarkıtlar, damlalar, toz zerreleri.
import { rng, clamp, TAU } from './util.js';
import { OUT, fillStroke, ell, glow } from './draw.js';
import { groundY } from './background.js';

function layer(w, h, draw) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = h; draw(c.getContext('2d'), w, h); return c; }
function crystal(c, x, y, s, col, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const [dx, h, w] of [[-0.55, 1.0, 0.42], [0.1, 1.55, 0.55], [0.7, 0.8, 0.36]]) { c.beginPath(); c.moveTo(dx * s - w * s * 0.5, 0); c.lineTo(dx * s - w * s * 0.3, -h * s * 0.8); c.lineTo(dx * s, -h * s); c.lineTo(dx * s + w * s * 0.35, -h * s * 0.78); c.lineTo(dx * s + w * s * 0.5, 0); c.closePath(); fillStroke(c, col, 3.2); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(dx * s - w * s * 0.2, -h * s * 0.15); c.lineTo(dx * s - w * s * 0.12, -h * s * 0.7); c.lineTo(dx * s, -h * s * 0.9); c.lineTo(dx * s - w * s * 0.02, -h * s * 0.2); c.closePath(); c.fill(); }
  c.restore();
}

export function makeCave(W = 1280, H = 720, WORLD = 2400) {
  const r = rng(321);
  const back = layer(WORLD * 0.15 + W + 60, H, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a2b'); g.addColorStop(0.55, '#2a1858'); g.addColorStop(1, '#4a2b86'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d1145'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 36) c.lineTo(x, 470 - Math.abs(Math.sin(x * 0.012)) * 150 - r() * 30); c.lineTo(w, h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(70,40,130,.55)'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 30) c.lineTo(x, 70 + Math.abs(Math.sin(x * 0.02 + 1)) * 90 + r() * 26); c.lineTo(w, 0); c.closePath(); c.fill();
  });
  const mid = layer(WORLD * 0.45 + W + 80, H, (c, w, h) => {
    const rr = rng(77); c.fillStyle = '#2b1a60'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 28) c.lineTo(x, 520 - Math.abs(Math.sin(x * 0.02 + 2)) * 110 - rr() * 24); c.lineTo(w, h); c.closePath(); c.fill();
    c.fillStyle = '#3a2480'; for (let x = 40; x < w; x += 120 + rr() * 140) { const s = 28 + rr() * 40; c.beginPath(); c.moveTo(x - s * 0.5, 0); c.lineTo(x, s * 2.6 + rr() * 60); c.lineTo(x + s * 0.5, 0); c.closePath(); c.fill(); }
  });
  const cry = Array.from({ length: 22 }, (_, i) => ({ x: 120 + i * 130 + r() * 60, y: 560 + r() * 26, s: 34 + r() * 40, col: ['#7be6ff', '#b79bff', '#ff9ec4', '#7bf5e0'][i % 4], p: r() * TAU, rot: (r() - 0.5) * 0.5 }));
  const ground = layer(WORLD, H, (c, w, h) => {
    const g = c.createLinearGradient(0, 560, 0, h); g.addColorStop(0, '#5a4296'); g.addColorStop(1, '#2a1b5e'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 20) c.lineTo(x, groundY(x) - 6 + Math.sin(x * 0.03) * 3); c.lineTo(w, h); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(0, groundY(0) + 30); for (let x = 0; x <= w; x += 20) c.lineTo(x, groundY(x) + 28 + Math.sin(x * 0.02) * 5); for (let x = w; x >= 0; x -= 20) c.lineTo(x, groundY(x) + 70); c.closePath(); c.fill();
    const rr = rng(8); for (let i = 0; i < 70; i++) { const x = rr() * w, y = groundY(x) + 10 + rr() * 90; ell(c, x, y, 10 + rr() * 22, 6 + rr() * 8); fillStroke(c, ['#6b55a8', '#5a4796', '#7a63b8'][i % 3], 3); }
    for (const q of cry) { if (q.x > 60) crystal(c, q.x, groundY(q.x) + 4 + (q.y - 570) * 0.2, q.s * 0.75, q.col, q.rot); }
  });
  const front = layer(WORLD * 1.2 + W, H, (c, w, h) => {
    const rr = rng(55); c.fillStyle = '#0f0826'; for (let x = 0; x < w; x += 120 + rr() * 170) { const s = 34 + rr() * 54; c.beginPath(); c.moveTo(x - s * 0.7, -4); c.lineTo(x, s * 3.2 + rr() * 90); c.lineTo(x + s * 0.7, -4); c.closePath(); c.fill(); }
    for (let x = 30; x < w; x += 300 + rr() * 260) { const s = 40 + rr() * 50; c.beginPath(); c.moveTo(x - s, h + 4); c.lineTo(x, h - s * 1.5); c.lineTo(x + s, h + 4); c.closePath(); c.fill(); }
  });
  const drips = Array.from({ length: 5 }, () => ({ x: r() * WORLD, p: r() * 6, s: 0.5 + r() * 0.5 }));
  const dust = Array.from({ length: 40 }, () => ({ x: r() * WORLD, y: 120 + r() * 480, p: r() * 6, s: 0.2 + r() * 0.5 }));
  return {
    glowLevel: 0.5,
    drawBack(ctx, camLeft, t) { ctx.drawImage(back, -camLeft * 0.15, 0); ctx.drawImage(mid, -camLeft * 0.45, 0); },
    drawGround(ctx) { ctx.drawImage(ground, 0, 0); },
    // dünya içi parlak kristal ışıkları (zemin kristalleri) ve nabız
    drawWorldGlow(ctx, t, level) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const q of cry) { const p = 0.5 + 0.5 * Math.sin(t * 2.2 + q.p); glow(ctx, q.x, groundY(q.x) - q.s * 0.5, q.s * (2.2 + level * 1.4), 'rgba(140,220,255,A)', (0.1 + 0.26 * level) * (0.55 + 0.45 * p)); }
      ctx.restore();
    },
    drawFront(ctx, camLeft, t) { ctx.drawImage(front, -camLeft * 1.2, 0); },
    drawFx(ctx, camLeft, t) {
      for (const d of dust) { const x = ((d.x - camLeft * 0.9) % (W + 80) + W + 80) % (W + 80) - 40 + Math.sin(t * d.s + d.p) * 18, y = d.y + Math.cos(t * d.s * 1.3 + d.p) * 22; ctx.fillStyle = `rgba(200,190,255,${0.2 + 0.25 * Math.sin(t * 2 * d.s + d.p) ** 2})`; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill(); }
      for (const d of drips) { const u = ((t * d.s + d.p) % 3.2) / 3.2; if (u < 0.55) { const x = ((d.x - camLeft * 1.0) % W + W) % W, y = 40 + u * 1000; ctx.fillStyle = 'rgba(150,220,255,.8)'; ctx.beginPath(); ctx.ellipse(x, y, 3, 6, 0, 0, TAU); ctx.fill(); } }
    },
  };
}
