// Derinlikli orman + mağara arka planı. Statik katmanlar bir kez ön-çizilir (60 FPS için), hareketli parçalar her karede çizilir.
import { rng, clamp, TAU } from './util.js';
import { OUT, fillStroke, ell, star, glow } from './draw.js';

export function groundY(x) { if (x < 1250) return 585; if (x < 1750) return 585 + ((x - 1250) / 500) * 28; return 613; }
export const BUSH = { x: 400, y: 585 }, CAVE = { x: 2120, y: 613 };

function layer(w, h, draw) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = h; draw(c.getContext('2d'), w, h); return c; }

function tree(ctx, x, base, h, w, col, leaf, r) {
  ctx.fillStyle = col; ctx.fillRect(x - w * 0.09, base - h * 0.5, w * 0.18, h * 0.5);
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x + (r() - 0.5) * w * 0.5, base - h * (0.62 + r() * 0.34), w * (0.28 + r() * 0.2), h * (0.16 + r() * 0.1), 0, 0, TAU); ctx.fillStyle = leaf[i % leaf.length]; ctx.fill(); }
}

export function makeBackground(W = 1280, H = 720, WORLD = 2400) {
  const r = rng(11);
  const sky = layer(W, H, (c) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ec6ff'); g.addColorStop(0.55, '#c7ecff'); g.addColorStop(1, '#fff3c9'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(c, W * 0.74, H * 0.2, 260, 'rgba(255,248,200,A)', 0.9); c.beginPath(); c.arc(W * 0.74, H * 0.2, 44, 0, TAU); c.fillStyle = '#fffbe0'; c.fill(); });
  const hills = [0.12, 0.26].map((f, i) => layer(WORLD * f + W + 60, H, (c, w) => { c.fillStyle = i ? '#8fd6a3' : '#b7e4c9'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w; x += 20) c.lineTo(x, 400 - i * 30 + Math.sin(x * 0.006 + i * 2) * 60 + Math.sin(x * 0.017 + i) * 22); c.lineTo(w, H); c.closePath(); c.fill(); }));
  const tr = [[0.45, ['#4fb06b', '#63c27d', '#3d9a5a'], '#5a4a3a', 0.65], [0.75, ['#2f9d57', '#46b56a', '#278a4a'], '#4a3b2f', 1.0]].map(([f, leaf, trunk, sc], i) => layer(WORLD * f + W + 100, H, (c, w) => { const rr = rng(40 + i); for (let x = 20; x < w; x += 110 + rr() * 90) tree(c, x, 560 + i * 20, (300 + rr() * 150) * sc, (180 + rr() * 80) * sc, trunk, leaf, rr); }));
  const VOLC = { x: 0, y: 250 };
  const far = layer(WORLD * 0.05 + W + 60, H, (c, w) => {
    const rr = rng(901); c.fillStyle = '#a9bde0'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 470);
    for (let x = 0; x <= w; x += 30) c.lineTo(x, 440 - Math.abs(Math.sin(x * 0.011 + 1.3)) * 120 - rr() * 14); c.lineTo(w, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let x = 60; x < w; x += 190) { const y = 440 - Math.abs(Math.sin(x * 0.011 + 1.3)) * 120; c.beginPath(); c.moveTo(x - 24, y + 34); c.lineTo(x, y); c.lineTo(x + 24, y + 34); c.closePath(); c.fill(); }
    const vx = w * 0.64; VOLC.x = vx; c.beginPath(); c.moveTo(vx - 230, 520); c.lineTo(vx - 46, 250); c.lineTo(vx + 46, 250); c.lineTo(vx + 230, 520); c.closePath(); c.fillStyle = '#8e86b8'; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(70,50,110,.55)'; c.stroke();
    c.beginPath(); c.ellipse(vx, 252, 54, 12, 0, 0, TAU); c.fillStyle = '#ff9a4d'; c.fill(); c.beginPath(); c.moveTo(vx - 40, 262); c.lineTo(vx - 70, 340); c.lineTo(vx - 40, 330); c.closePath(); c.fillStyle = 'rgba(255,140,70,.65)'; c.fill();
  });
  const rocks = layer(WORLD * 0.6 + W + 100, H, (c, w) => { const rr = rng(404); for (let i = 0; i < 16; i++) { const x = rr() * w, y = 560 + rr() * 26, s = 34 + rr() * 60; c.beginPath(); c.moveTo(x - s, y + 10); c.lineTo(x - s * 0.5, y - s * 0.7); c.lineTo(x + s * 0.2, y - s * 0.9); c.lineTo(x + s, y + 10); c.closePath(); c.fillStyle = i % 2 ? '#8c8aa3' : '#9a97b3'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(40,30,70,.55)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.7); c.lineTo(x + s * 0.2, y - s * 0.9); c.lineTo(x, y - s * 0.3); c.closePath(); c.fill(); } });
  const ground = layer(WORLD, H, (c, w) => {
    const g = c.createLinearGradient(0, 560, 0, H); g.addColorStop(0, '#7fd96a'); g.addColorStop(1, '#4fb25a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w; x += 20) c.lineTo(x, groundY(x) - 28 + Math.sin(x * 0.02) * 4); c.lineTo(w, H); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = '#2f8a46'; c.stroke();
    c.fillStyle = 'rgba(255,225,150,.55)'; c.beginPath(); c.moveTo(0, groundY(0) + 24); for (let x = 0; x <= w; x += 20) c.lineTo(x, groundY(x) + 22 + Math.sin(x * 0.01) * 6); for (let x = w; x >= 0; x -= 20) c.lineTo(x, groundY(x) + 70 + Math.sin(x * 0.012) * 8); c.closePath(); c.fill();
    const rr = rng(77); for (let i = 0; i < 160; i++) { const x = rr() * w, y = groundY(x) - 20 + rr() * 90; c.strokeStyle = '#2f8a46'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y - 14); c.moveTo(x, y); c.lineTo(x + 5, y - 16); c.stroke(); }
    for (let i = 0; i < 46; i++) { const x = rr() * w, y = groundY(x) + 6 + rr() * 80; c.fillStyle = ['#ff7aa8', '#fff', '#ffd23f', '#b79bff'][i % 4]; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = 200 + rr() * (w - 400), y = groundY(x) + 40 + rr() * 50; ell(c, x, y, 22 + rr() * 14, 12); fillStroke(c, '#c8ccd4', 3.5); }
    // mağara ağzı
    const cx = CAVE.x, cy = CAVE.y - 28; c.save(); c.beginPath(); c.moveTo(cx - 280, cy + 40); c.bezierCurveTo(cx - 290, cy - 280, cx + 290, cy - 280, cx + 280, cy + 40); c.closePath(); c.fillStyle = '#8f8a99'; c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(cx - 170, cy + 40); c.bezierCurveTo(cx - 180, cy - 190, cx + 180, cy - 190, cx + 170, cy + 40); c.closePath(); const dg = c.createRadialGradient(cx, cy - 20, 10, cx, cy - 20, 220); dg.addColorStop(0, '#1c1830'); dg.addColorStop(1, '#0b0916'); c.fillStyle = dg; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    for (const [dx, dy, s, col] of [[-120, 10, 1, '#7be6ff'], [-70, 28, 0.7, '#b79bff'], [110, 20, 1.1, '#ff9ec4'], [140, 34, 0.6, '#7be6ff']]) { c.beginPath(); c.moveTo(cx + dx, cy + dy); c.lineTo(cx + dx - 12 * s, cy + dy - 44 * s); c.lineTo(cx + dx + 4 * s, cy + dy - 70 * s); c.lineTo(cx + dx + 18 * s, cy + dy - 40 * s); c.closePath(); fillStroke(c, col, 3); }
    for (let i = 0; i < 12; i++) { const x = cx - 300 + i * 54 + rr() * 20, y = cy + 30 + rr() * 22; ell(c, x, y, 34 + rr() * 16, 20); fillStroke(c, '#a9a4b6', 4); }
    c.restore();
  });
  const fore = layer(WORLD * 1.25 + W, H, (c, w) => { const rr = rng(5); for (let x = 0; x < w; x += 90 + rr() * 140) { for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 14, H + 6, 46 + rr() * 30, 70 + rr() * 50, (rr() - 0.5) * 0.7, 0, TAU); c.fillStyle = ['#1f8a46', '#2aa356', '#17753b'][k % 3]; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(20,50,30,.55)'; c.stroke(); } } });
  const flies = Array.from({ length: 36 }, () => ({ x: r() * WORLD, y: 250 + r() * 380, p: r() * 6, s: 0.4 + r() }));
  const leaves = Array.from({ length: 14 }, () => ({ x: r() * WORLD, y: r() * H, p: r() * 6, s: 25 + r() * 30 }));
  const cloud = (ctx, x, y, s) => { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy, rr] of [[0, 0, 40], [38, -12, 48], [86, 2, 38], [46, 14, 44]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); ctx.fill(); } };
  return {
    WORLD, W, H,
    drawBack(ctx, camLeft, t) {
      ctx.drawImage(sky, 0, 0); cloud(ctx, ((t * 8) % (W + 400)) - 200, 120, 1); cloud(ctx, ((t * 5 + 600) % (W + 400)) - 200, 190, 0.7);
      ctx.drawImage(far, -camLeft * 0.05, 0);
      { const vx = VOLC.x - camLeft * 0.05; for (let i = 0; i < 6; i++) { const u = ((t * 0.13 + i / 6) % 1), x = vx + Math.sin(t * 0.6 + i) * 18 + u * 70, y = 244 - u * 190, r = 22 + u * 52; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = `rgba(150,140,175,${0.5 * (1 - u)})`; ctx.fill(); } glow(ctx, vx, 252, 90 + Math.sin(t * 3) * 14, 'rgba(255,150,70,A)', 0.55); }
      ctx.drawImage(hills[0], -camLeft * 0.12, 0); ctx.drawImage(hills[1], -camLeft * 0.26, 0); ctx.drawImage(tr[0], -camLeft * 0.45, 0); ctx.drawImage(rocks, -camLeft * 0.6, 0); ctx.drawImage(tr[1], -camLeft * 0.75, 0);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = 760 + i * 130 - camLeft * 0.4, a = 0.07 + 0.04 * Math.sin(t * 0.9 + i); ctx.fillStyle = `rgba(255,248,200,${a})`; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x - 260, H); ctx.lineTo(x - 360, H); ctx.closePath(); ctx.fill(); } ctx.restore();
    },
    drawGround(ctx) { ctx.drawImage(ground, 0, 0); },
    drawBush(ctx, t, shake, glowAmt) {
      const bx = BUSH.x, by = BUSH.y + 26; if (glowAmt > 0.01) glow(ctx, bx, by - 70, 200 + glowAmt * 80, 'rgba(255,245,160,A)', glowAmt);
      ctx.save(); ctx.translate(bx + Math.sin(t * 55) * shake * 9, by); for (const [dx, dy, rx, ry, col] of [[-70, -20, 70, 56, '#1f8a46'], [0, -50, 86, 74, '#2aa356'], [72, -22, 68, 54, '#1f8a46'], [-20, -80, 56, 44, '#35b863'], [34, -92, 48, 40, '#2aa356']]) { ell(ctx, dx + Math.sin(t * 40 + dx) * shake * 4, dy, rx, ry); fillStroke(ctx, col, 4.5); } ctx.restore();
    },
    drawFront(ctx, camLeft, t) { ctx.drawImage(fore, -camLeft * 1.25, 40); },
    drawFx(ctx, camLeft, t, night) {
      for (const f of flies) { const x = f.x + Math.sin(t * f.s + f.p) * 40, y = f.y + Math.cos(t * f.s * 1.3 + f.p) * 26, a = 0.35 + 0.4 * Math.sin(t * 3 * f.s + f.p); ctx.fillStyle = `rgba(255,248,150,${clamp(a)})`; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); glow(ctx, x, y, 16, 'rgba(255,248,150,A)', clamp(a) * 0.5); }
      for (const l of leaves) { const y = ((l.y + t * l.s) % (H + 40)) - 20, x = l.x + Math.sin(t + l.p) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + l.p); ell(ctx, 0, 0, 9, 4); ctx.fillStyle = '#7fd96a'; ctx.fill(); ctx.restore(); }
    },
  };
}
