// Bölüm setleri: parametrik dış mekân (gökyüzü bantları, uzak dağ, orta tepe, dekor katmanı, zemin, ön plan) + iç mekân (Ediz'in evi).
// Hepsi sert kenarlı cel şekiller (bulanıklık yok), paralaks için ofscreen önbellek. Dünya: zemin çizgisi y=880 (zoom 1'de ekran y'si).
import { part, taper, ell, TAU, lerp } from './anime.js';
const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const W = 1920, H = 1080, WORLD = 4200; export const XOFF = 1500; // dünya x'i arka plan tuvaline bu kadar kaydırılır (sol kenarda boşluk kalmasın)
const PAL = {
  gece: { sky: ['#0c0a26', '#16123a', '#221a4e', '#2e2260', '#3a2a6e', '#4a3478', '#5a3e80'], far: '#2a2050', farSh: '#1e1840', mid: '#33285a', midSh: '#261e48', grass: '#2e4a46', grassSh: '#20383a', path: '#5a4a6a', pathSh: '#46385a', tuft: '#152826', moon: true, stars: 160, tint: 'rgba(60,70,160,.22)' },
  sabah: { sky: ['#7ec8f0', '#8ed0f2', '#a0d8f4', '#b4e0f4', '#c8e8f2', '#dcefee', '#eef4e4'], far: '#9ab4d8', farSh: '#86a0c8', mid: '#88b878', midSh: '#6e9e62', grass: '#7ab85a', grassSh: '#5e9a48', path: '#e0c08a', pathSh: '#c8a470', tuft: '#3e7a34', sun: [1500, 240, '#fff8d8'], tint: 'rgba(255,240,200,.08)' },
  gunduz: { sky: ['#4aa8e8', '#5cb2ec', '#70bcee', '#86c8f0', '#9cd2f0', '#b4ddf0', '#cce6ee'], far: '#8aa6cc', farSh: '#7690ba', mid: '#c8a070', midSh: '#a8805a', grass: '#a8b860', grassSh: '#8a9a4a', path: '#e6c890', pathSh: '#c8a670', tuft: '#5a7a34', sun: [380, 180, '#fffbe0'], tint: 'rgba(255,230,180,.06)' },
  gunbatimi: { sky: ['#3b3f8f', '#6a4aa0', '#b0509a', '#ee6f88', '#ff9a66', '#ffc77a', '#ffe3a0'], far: '#6e4a8e', farSh: '#533a78', mid: '#8a5a8a', midSh: '#6a4474', grass: '#6aa04a', grassSh: '#4e8040', path: '#d2a870', pathSh: '#b88a58', tuft: '#2f5a30', sun: [1280, 610, '#fff6d8'], tint: 'rgba(255,170,90,.16)' },
  safak: { sky: ['#2a3470', '#3e4a8a', '#5e5c9e', '#8a6ea8', '#c084a8', '#eea0a0', '#ffc8a0'], far: '#5a5a8e', farSh: '#46467a', mid: '#5e6a7e', midSh: '#4a566a', grass: '#4e7a5a', grassSh: '#3a6048', path: '#a8907e', pathSh: '#8a7466', tuft: '#2a4a36', stars: 30, tint: 'rgba(200,140,180,.12)' },
  aksam: { sky: ['#2a2450', '#3a2c5e', '#4c3468', '#5e3c6c', '#704a70', '#7e5a74', '#8a6a78'], far: '#4a3a60', farSh: '#3a2c50', mid: '#5a4466', midSh: '#463454', grass: '#4a6a4a', grassSh: '#38563c', path: '#8a7068', pathSh: '#6e5856', tuft: '#24402a', stars: 40, tint: 'rgba(90,70,140,.2)' },
};
// gökyüzü
function skyCanvas(p, crystals) {
  const r = rng(11);
  return mk(W, H, (c) => {
    const hs = [0, 150, 290, 410, 510, 590, 650]; const gr = c.createLinearGradient(0, 0, 0, 760); p.sky.forEach((col, i) => gr.addColorStop(Math.min(1, hs[i] / 700), col)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // suluboya bulutlar (gündüz paletleri): yumuşak kümeler, alt kenarı hafif gölgeli
    if (!p.moon && !p.stars) { const cr = rng(5); for (let k = 0; k < 7; k++) { const bx = cr() * W, by = 90 + cr() * 330, bs = 70 + cr() * 90; for (let j = 0; j < 9; j++) { const x = bx + (j - 4) * bs * 0.55 + cr() * 30, y = by - Math.sin(j / 8 * Math.PI) * bs * 0.55 + cr() * 20, r0 = bs * (0.45 + 0.35 * Math.sin(j / 8 * Math.PI)); const g = c.createRadialGradient(x, y - r0 * 0.25, 0, x, y, r0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, 'rgba(250,252,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(150,170,210,.18)'; c.beginPath(); c.ellipse(bx, by + bs * 0.25, bs * 2.3, bs * 0.22, 0, 0, TAU); c.fill(); } }
    if (p.stars) for (let i = 0; i < p.stars; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; const s = r() < 0.1 ? 4 : 2; c.fillRect(r() * W, r() * 560, s, s); }
    if (p.sun) { const [x, y, col] = p.sun; c.fillStyle = col; c.beginPath(); c.arc(x, y, 90, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(255,250,220,.3)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 120 + i * 34, 0, TAU); c.stroke(); } }
    if (p.moon) { c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(1540, 200, 70, 0, TAU); c.fill(); c.fillStyle = p.sky[1]; c.beginPath(); c.arc(1566, 184, 62, 0, TAU); c.fill(); }
  });
}
// Yıldız Tuzları: gökte asılı kristaller (ekran uzayında, canlı çizilir: titreşim/çatlama)
export function drawCrystals(ctx, t, crack = -1, crack2 = -1) {
  const C = [[300, 150, 26], [620, 90, 18], [900, 170, 34], [1180, 80, 20], [1420, 150, 24], [1700, 110, 16]];
  C.forEach(([x, y, s], i) => {
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.save(); ctx.translate(x, y + Math.sin(t * 0.8 + i) * 6);
    ctx.fillStyle = `rgba(150,230,255,${0.12 + 0.1 * glow})`; ell(ctx, 0, 0, s * 2.6, s * 2.6); ctx.fill();
    const cracked = (i === 2 && crack >= 0) || (i === 4 && crack2 >= 0); const cu = i === 2 ? crack : crack2;
    part(ctx, [[0, -s * 1.6], [s * 0.7, -s * 0.2], [0, s * 1.6], [-s * 0.7, -s * 0.2]], { fill: '#bff4ff', shade: '#62c8f0', hi: '#ffffff', sd: [-1, -0.4], sw: s * 0.4, hiw: 4, lw: 2.6, line: '#2a4a8a' });
    if (cracked && cu > 0) { const k = Math.min(1, cu); taper(ctx, [[-s * 0.3, -s * 1.1], [s * 0.15, -s * 0.2], [-s * 0.1, s * 0.5 * k + s * 0.2], [s * 0.3, s * 1.2 * k]], 3, '#ffffff'); if (cu > 1) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (cu - 1))})`; ell(ctx, 0, 0, s * 6 * (cu - 0.8), s * 6 * (cu - 0.8)); ctx.fill(); } }
    ctx.restore();
  });
}
// dekor katmanları
const fairy = (c, x, y0, h, bw) => { part(c, [[x - bw * 1.5, y0], [x - bw * 0.9, y0 - h * 0.45], [x - bw * 0.55, y0 - h * 0.88], [x, y0 - h], [x + bw * 0.55, y0 - h * 0.88], [x + bw * 0.9, y0 - h * 0.45], [x + bw * 1.5, y0]], { fill: '#d8a07a', shade: '#a86e66', hi: '#f2c49e', sd: [-1, -0.2], sw: bw * 0.8, hiw: 8, lw: 3.4 }); part(c, [[x - bw * 0.9, y0 - h], [x - bw * 0.5, y0 - h - bw * 0.9], [x + bw * 0.5, y0 - h - bw * 0.9], [x + bw * 0.9, y0 - h], [x, y0 - h + 10]], { fill: '#8a5a4a', shade: '#6a4038', sd: [-1, -0.3], sw: 10, lw: 3 }); };
const house = (c, x, y0, w, h, roof, wall, r) => {
  part(c, [[x - w / 2, y0], [x - w / 2, y0 - h], [x + w / 2, y0 - h], [x + w / 2, y0]], { fill: wall, shade: '#c8a888', sd: [-1, -0.1], sw: w * 0.12, lw: 3.4 });
  part(c, [[x - w / 2 - 18, y0 - h + 4], [x, y0 - h - w * 0.42], [x + w / 2 + 18, y0 - h + 4]], { fill: roof, shade: '#8a2a1a', sd: [-1, -0.3], sw: 14, lw: 3.4 });
  for (let i = 0; i < 2; i++) { const wx = x - w * 0.25 + i * w * 0.5; part(c, [[wx - 16, y0 - h * 0.62], [wx - 16, y0 - h * 0.62 - 36], [wx + 16, y0 - h * 0.62 - 36], [wx + 16, y0 - h * 0.62]], { fill: r() < 0.5 ? '#ffe08a' : '#6aa0c8', lw: 3 }); taper(c, [[wx, y0 - h * 0.62], [wx, y0 - h * 0.62 - 36]], 2.4); }
  part(c, [[x - 18, y0], [x - 18, y0 - 58], [x + 18, y0 - 58], [x + 18, y0]], { fill: '#7a4a2a', lw: 3 });
};
export function drawTree(c, x, y0, s, leaf = '#4e8a3e', leafSh = '#36683a', leafHi = '#78b058', trunk = '#7a4f30') {
  part(c, [[x - 40 * s, y0], [x - 26 * s, y0 - 200 * s], [x - 60 * s, y0 - 280 * s], [x - 18 * s, y0 - 250 * s], [x, y0 - 320 * s], [x + 20 * s, y0 - 250 * s], [x + 64 * s, y0 - 290 * s], [x + 28 * s, y0 - 200 * s], [x + 44 * s, y0]], { fill: trunk, shade: '#54321c', sd: [-1, -0.2], sw: 16 * s, lw: 3.4 });
  const blobs = [[0, -420, 190], [-170, -340, 140], [170, -350, 150], [-90, -520, 130], [100, -520, 140], [0, -280, 120]];
  for (const [dx, dy, r] of blobs) { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const rr = r * s * (0.86 + 0.14 * Math.sin(i * 2.7 + dx)); pts.push([x + dx * s + Math.cos(a) * rr, y0 + dy * s + Math.sin(a) * rr * 0.82]); } part(c, pts, { fill: leaf, shade: leafSh, hi: leafHi, sd: [-1, -1], sw: 26 * s, hiw: 12 * s, lw: 3.4 }); }
}
export function makeSet(name) {
  const cfg = SETS[name]; if (cfg.interior) return interior(cfg); const p = PAL[cfg.pal]; const r = rng(cfg.seed || 7);
  const sky = skyCanvas(p);
  const far = mk((WORLD + XOFF) * 0.2 + W, H, (c, w) => { if (cfg.sea) return seaLayer(c, w, p, r); const pts = [[0, 780]]; for (let x = 0; x <= w; x += 140) pts.push([x, (cfg.farY || 520) + Math.sin(x * 0.004) * 90 - r() * 80]); pts.push([w, 780]); part(c, pts, { fill: p.far, shade: p.farSh, sd: [-1, -0.4], sw: 22, lw: 0 }); });
  const mid = mk((WORLD + XOFF) * 0.45 + W, H, (c, w) => { if (cfg.sea === 'open') return; const pts = [[0, 820]]; for (let x = 0; x <= w; x += 120) pts.push([x, 650 + Math.sin(x * 0.0055 + 1) * 60 - r() * 40]); pts.push([w, 820]); part(c, pts, { fill: p.mid, shade: p.midSh, sd: [-1, -0.5], sw: 20, lw: 0 }); });
  const deco = mk((WORLD + XOFF) * 0.7 + W, H, (c, w) => {
    const rr = rng(21);
    if (cfg.deco === 'fairy') for (let i = 0; i < 22; i++) fairy(c, 160 + i * 300 + rr() * 120, 820, 150 + rr() * 200, 36 + rr() * 26);
    if (cfg.deco === 'village') for (let i = 0; i < 18; i++) house(c, 140 + i * 320 + rr() * 60, 830, 150 + rr() * 60, 110 + rr() * 50, rr() < 0.5 ? '#d8502e' : '#c84a3a', '#f4e2c4', rr);
    if (cfg.deco === 'rocks' || cfg.deco === 'cliff') for (let i = 0; i < 24; i++) { const x = rr() * w, s = 60 + rr() * 110; part(c, [[x - s, 830], [x - s * 0.7, 830 - s * 0.7], [x - s * 0.1, 830 - s], [x + s * 0.6, 830 - s * 0.8], [x + s, 830]], { fill: p.mid, shade: p.midSh, hi: p.far, sd: [-1, -0.6], sw: s * 0.3, hiw: 8, lw: 3.2 }); }
    if (cfg.deco === 'olive') for (let i = 0; i < 14; i++) drawTree(c, 160 + i * 430 + rr() * 140, 840, 0.3 + rr() * 0.1, cfg.pal === 'gece' ? '#3a5048' : '#8a9a5a', cfg.pal === 'gece' ? '#26382f' : '#66763e', cfg.pal === 'gece' ? '#4e6a5a' : '#b0c07a', '#6a5a4a');
    if (cfg.deco === 'whitevillage') for (let i = 0; i < 18; i++) { const x = 140 + i * 330 + rr() * 60; house(c, x, 830, 150 + rr() * 60, 120 + rr() * 50, '#c8603a', '#fbfaf2', rr); part(c, [[x - 14, 830], [x - 14, 784], [x + 14, 784], [x + 14, 830]], { fill: '#2a7ac8', lw: 2.6 }); }
    if (cfg.deco === 'arena') { // tribünler: basamaklı oturma + renkli seyirci + iki takımın bayrakları
      const cols = ['#e84a4a', '#4a8ae8', '#ffd24a', '#5ac06a', '#c06ad8', '#ff8a3a', '#f4f4f4', '#3ab8b8'], skin = ['#ffdcbc', '#e8b890', '#c98e62', '#f6d0ae'];
      for (let row = 0; row < 7; row++) { const y = 470 + row * 52; c.fillStyle = row % 2 ? '#b89a7a' : '#a8886a'; c.fillRect(0, y, w, 52); c.fillStyle = '#8a6a50'; c.fillRect(0, y + 44, w, 8);
        for (let x = 10 + (row % 2) * 22; x < w; x += 44) { if (rr() < 0.12) continue; const cc = cols[Math.floor(rr() * cols.length)]; c.fillStyle = cc; c.beginPath(); c.ellipse(x, y + 40, 15, 16, 0, Math.PI, 0); c.fill(); c.fillStyle = skin[Math.floor(rr() * 4)]; c.beginPath(); c.arc(x, y + 14, 11, 0, TAU); c.fill(); c.fillStyle = rr() < 0.5 ? '#3a2418' : '#1a1410'; c.beginPath(); c.arc(x, y + 9, 11, Math.PI, 0); c.fill(); } }
      c.fillStyle = '#7a5a40'; c.fillRect(0, 834, w, 14); c.fillStyle = '#e8d8b8'; c.fillRect(0, 822, w, 14);
      for (let i = 0; i < 30; i++) { const x = 120 + i * 230, blue = i % 2; taper(c, [[x, 470], [x, 300]], 6, '#5a4030'); part(c, [[x, 300], [x + 90, 312 + 6], [x + 84, 350], [x, 360]], { fill: blue ? '#8fdcff' : '#ff8a1f', shade: blue ? '#4aa8d8' : '#d85a08', sd: [-1, -0.4], sw: 8, lw: 3 }); part(c, [[x + 30, 318], [x + 44, 330], [x + 30, 344], [x + 36, 330]], { fill: blue ? '#ffffff' : '#fff3a0', lw: 0 }); }
      part(c, [[0, 470], [w, 470], [w, 440], [0, 440]], { fill: '#d8c0a0', shade: '#b89a7a', sd: [0, -1], sw: 10, lw: 3 }); }
    if (cfg.gate) { const x = (cfg.gate + XOFF) * 0.7; part(c, [[x - 330, 840], [x - 330, 330], [x + 330, 330], [x + 330, 840]], { fill: '#d8c0a0', shade: '#b0967a', hi: '#efe0c4', sd: [-1, -0.5], sw: 30, hiw: 8, lw: 3.6 });
      part(c, [[x - 150, 840], [x - 150, 560], [x - 110, 470], [x, 440], [x + 110, 470], [x + 150, 560], [x + 150, 840]], { fill: '#3a2a22', lw: 3.4 });
      for (const dx of [-250, 250]) part(c, [[x + dx - 40, 300], [x + dx - 40, 250], [x + dx + 40, 250], [x + dx + 40, 300]], { fill: '#c8a880', lw: 3 }); part(c, [[x - 220, 380], [x + 220, 380], [x + 220, 420], [x - 220, 420]], { fill: '#ff8a1f', shade: '#d85a08', sd: [0, -1], sw: 6, lw: 3 }); }
    if (cfg.deco === 'forest') for (let i = 0; i < 26; i++) drawTree(c, 100 + i * 230 + rr() * 80, 840, 0.45 + rr() * 0.2, p.grassSh, p.tuft, p.grass);
    if (cfg.tree) drawTree(c, (cfg.tree + XOFF) * 0.7, 840, 1.25, cfg.pal === 'gece' ? '#2e5a4a' : '#4e8a3e', cfg.pal === 'gece' ? '#1e3e36' : '#36683a', cfg.pal === 'gece' ? '#3e7060' : '#78b058', cfg.pal === 'gece' ? '#4a3428' : '#7a4f30');
    if (cfg.cave) { const x = (cfg.cave + XOFF) * 0.7; part(c, [[x - 420, 840], [x - 360, 520], [x - 140, 380], [x + 120, 400], [x + 360, 540], [x + 440, 840]], { fill: '#8a7a8a', shade: '#665a6a', hi: '#a89aa6', sd: [-1, -0.6], sw: 40, hiw: 10, lw: 3.6 }); part(c, [[x - 160, 840], [x - 150, 640], [x - 60, 560], [x + 60, 560], [x + 150, 640], [x + 160, 840]], { fill: '#1a1424', lw: 3.4 }); }
  });
  const ground = mk(WORLD + XOFF + W, 1900, (c, w) => {
    const rr = rng(33); c.fillStyle = p.pathSh; c.fillRect(0, 900, w, 1000);
    part(c, [[0, 800], [0, 760], ...Array.from({ length: Math.ceil(w / 90) }, (_, i) => [i * 90, 762 + Math.sin(i * 0.4) * 6]), [w, 760], [w, 1900], [0, 1900]], { fill: p.grass, shade: p.grassSh, sd: [-0.2, -1], sw: 36, lw: 0 });
    if (cfg.water) { c.fillStyle = '#4a8ac8'; c.fillRect(0, 960, w, 140); c.fillStyle = '#7ab8e8'; for (let i = 0; i < 120; i++) { c.fillRect(rr() * w, 975 + rr() * 110, 40 + rr() * 80, 4); } c.fillStyle = '#2a5a9a'; c.fillRect(0, 960, w, 8); }
    c.fillStyle = p.path; c.beginPath(); c.moveTo(0, 880); for (let x = 0; x <= w; x += 120) c.lineTo(x, 860 + Math.sin(x * 0.005) * 8); c.lineTo(w, cfg.water ? 950 : 1900); c.lineTo(0, cfg.water ? 950 : 1900); c.closePath(); c.fill();
    if (cfg.square) { c.fillStyle = '#d8c8a8'; c.fillRect(0, 875, w, 160); c.strokeStyle = '#b0a080'; c.lineWidth = 3; for (let x = 0; x < w; x += 70) { c.beginPath(); c.moveTo(x, 875); c.lineTo(x - 30, 1035); c.stroke(); } for (let y = 905; y < 1035; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    if (cfg.sand) { c.fillStyle = '#ecd6a4'; c.fillRect(0, 880, w, 1020); c.fillStyle = '#d8bc84'; for (let i = 0; i < 300; i++) c.fillRect(rr() * w, 890 + rr() * 140, 6, 3); }
    for (let i = 0; i < (cfg.sand ? 120 : 520); i++) { const x = rr() * w, y = 770 + rr() * 90; for (let k = -1; k <= 1; k++) taper(c, [[x + k * 5, y], [x + k * 9, y - 22 - rr() * 14]], 3.2, p.tuft); }
    for (let i = 0; i < 40; i++) { const x = rr() * w, y = 880 + rr() * 150, s = 8 + rr() * 16; part(c, [[x - s, y], [x - s * 0.4, y - s * 0.8], [x + s, y - s * 0.4], [x + s * 0.8, y + s * 0.4], [x - s * 0.3, y + s * 0.5]], { fill: '#b69a82', shade: '#8a7260', sd: [-1, -1], sw: s * 0.4, lw: 2.4 }); }
    if (cfg.pool) poolBack(c, cfg.pool + XOFF, p, cfg);
    if (cfg.fountain) fountain(c, cfg.fountain + XOFF);
    if (cfg.stall) stall(c, cfg.stall + XOFF);
    if (cfg.stalls) cfg.stalls.forEach((x) => stall(c, x + XOFF));
    if (cfg.board) { const x = cfg.board + XOFF; for (const dx of [-190, 190]) part(c, [[x + dx - 10, 880], [x + dx - 10, 500], [x + dx + 10, 500], [x + dx + 10, 880]], { fill: '#7a5030', shade: '#4a3018', sd: [-1, 0], sw: 6, lw: 3 });
      part(c, [[x - 230, 520], [x + 230, 520], [x + 230, 790], [x - 230, 790]], { fill: '#9a6a40', shade: '#6a4424', hi: '#c08a5a', sd: [-1, -0.6], sw: 12, hiw: 4, lw: 3.6 }); part(c, [[x - 250, 500], [x + 250, 500], [x + 236, 530], [x - 236, 530]], { fill: '#c84a3a', shade: '#8a2a1e', sd: [0, -1], sw: 6, lw: 3 }); }
    if (cfg.arenaFloor) { c.fillStyle = '#e8d4a8'; c.fillRect(0, 764, w, 1140); c.fillStyle = '#d8c094'; c.fillRect(0, 764, w, 10); c.strokeStyle = '#c8a878'; c.lineWidth = 6; for (const cx0 of cfg.arenaFloor) { c.beginPath(); c.ellipse(cx0 + XOFF, 960, 620, 70, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(cx0 + XOFF, 960, 120, 16, 0, 0, TAU); c.stroke(); } c.fillStyle = '#d4bc8a'; for (let i = 0; i < 260; i++) c.fillRect(rr() * w, 880 + rr() * 150, 7, 3); }

    if (cfg.deco === 'cliff') { const E = cfg.edge + XOFF; c.fillStyle = '#0c0a1e'; c.beginPath(); c.moveTo(E, 760); c.lineTo(E + 60, 1900); c.lineTo(w, 1900); c.lineTo(w, 760); c.closePath(); c.fill(); part(c, [[E - 20, 762], [E + 20, 800], [E + 50, 1100], [E + 10, 1900], [E - 80, 1900]], { fill: '#4a3e5a', shade: '#2e2640', sd: [1, -0.3], sw: 30, lw: 3.4 }); }
  });
  const fore = mk((WORLD + XOFF) * 1.6 + W, H, (c, w) => { const rr = rng(77); for (let i = 0; i < 130; i++) { const x = rr() * w, y = 1040 + rr() * 40; for (let k = -2; k <= 2; k++) taper(c, [[x + k * 7, y], [x + k * 14, y - 70 - rr() * 60]], 6, p.tuft); } });
  return {
    pal: cfg.pal, tint: p.tint, fog: cfg.fog, pool: cfg.pool, sea: cfg.sea, crystals: cfg.crystals, night: cfg.pal === 'gece',
    draw(ctx, camX, camY, zoom, t) {
      const cx = W / 2; ctx.drawImage(sky, 0, 0);
      const z = (f) => (zoom - 1) * f + 1;
      const layer = (img, f, dy) => { ctx.save(); ctx.translate(cx, 780); ctx.scale(z(f * 0.6 + 0.4), z(f * 0.6 + 0.4)); ctx.translate(-cx, -780); ctx.drawImage(img, -camX * f, dy - camY * f * 0.6); ctx.restore(); };
      layer(far, 0.12, -30); layer(mid, 0.25, -10); layer(deco, 0.7, 0);
      ctx.save(); ctx.translate(cx, 780); ctx.scale(zoom, zoom); ctx.translate(-cx, -780); ctx.drawImage(ground, -camX, -camY); ctx.restore();
    },
    drawFore(ctx, camX, camY, zoom) { if (cfg.noFore || zoom > 1.9) return; ctx.save(); ctx.translate(960, 780); ctx.scale(zoom * 1.1, zoom * 1.1); ctx.translate(-960, -780); ctx.drawImage(fore, -camX * 1.5, 60 - camY * 1.5); ctx.restore(); },
  };
}
function interior(cfg) {
  const room = mk(WORLD + XOFF + W, 1900, (c, w) => {
    c.fillStyle = '#f2d6a8'; c.fillRect(0, 0, w, 900); c.fillStyle = '#e4c08a'; for (let x = 0; x < w; x += 80) c.fillRect(x, 0, 6, 900); // ahşap duvar
    c.fillStyle = '#a8703e'; c.fillRect(0, 860, w, 1040); c.fillStyle = '#8a5a30'; for (let x = 0; x < w; x += 140) c.fillRect(x, 860, 5, 1040); c.fillRect(0, 856, w, 10);
    // pencere (sabah ışığı)
    for (const wx of [700, 2300]) { part(c, [[wx - 160, 260], [wx + 160, 260], [wx + 160, 600], [wx - 160, 600]], { fill: '#bfe6ff', lw: 6, line: '#6a4020' }); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(wx + 60, 360, 40, 0, TAU); c.fill(); taper(c, [[wx, 260], [wx, 600]], 8, '#6a4020'); taper(c, [[wx - 160, 430], [wx + 160, 430]], 8, '#6a4020'); c.fillStyle = 'rgba(255,240,190,.25)'; c.beginPath(); c.moveTo(wx - 160, 600); c.lineTo(wx + 160, 600); c.lineTo(wx + 420, 1040); c.lineTo(wx - 60, 1040); c.closePath(); c.fill(); }
    // kilim
    part(c, [[1000, 940], [1900, 940], [1960, 1030], [940, 1030]], { fill: '#c8324a', lw: 3 }); c.fillStyle = '#ffd24a'; for (let x = 1020; x < 1900; x += 60) { c.beginPath(); c.moveTo(x, 985); c.lineTo(x + 20, 960); c.lineTo(x + 40, 985); c.lineTo(x + 20, 1010); c.closePath(); c.fill(); }
    // masa + raf + Ediz'in çizimi
    part(c, [[1180, 760], [1720, 760], [1720, 790], [1180, 790]], { fill: '#8a5a30', shade: '#6a4020', sd: [0, -1], sw: 8, lw: 3 }); for (const x of [1200, 1690]) part(c, [[x, 790], [x + 22, 790], [x + 22, 900], [x, 900]], { fill: '#6a4020', lw: 3 });
    part(c, [[1340, 740], [1420, 740], [1410, 760], [1350, 760]], { fill: '#f4e2c4', lw: 2.6 }); ell(c, 1500, 748, 40, 12); c.fillStyle = '#e8a050'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#241a38'; c.stroke();
    part(c, [[1900, 300], [2140, 300], [2140, 470], [1900, 470]], { fill: '#fffaf0', lw: 4, line: '#6a4020' }); c.fillStyle = '#ff8d2e'; ell(c, 2010, 400, 50, 30); c.fill(); c.fillStyle = '#241a38'; c.font = '700 26px sans-serif'; c.fillText('İLK TÜRKEMONUM', 1912, 345);
    part(c, [[200, 300], [520, 300], [520, 320], [200, 320]], { fill: '#8a5a30', lw: 3 }); for (let i = 0; i < 6; i++) part(c, [[220 + i * 50, 300], [220 + i * 50, 230 - (i % 3) * 14], [255 + i * 50, 230 - (i % 3) * 14], [255 + i * 50, 300]], { fill: ['#c8324a', '#3d9a4a', '#27408a', '#f4c430'][i % 4], lw: 2.6 });
  });
  return {
    tint: 'rgba(255,220,160,.08)',
    draw(ctx, camX, camY, zoom) { ctx.fillStyle = '#f2d6a8'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(960, 780); ctx.scale(zoom, zoom); ctx.translate(-960, -780); ctx.drawImage(room, -camX - XOFF, -camY); ctx.restore(); },
    drawFore() {},
  };
}

// ---- Bölüm 2: Pınarova öğeleri ----
function seaLayer(c, w, p, r) {
  const night = p.moon || p.stars > 100; const cols = night ? ['#1a2a5a', '#14204a', '#0e183a'] : p === PAL.gunbatimi ? ['#7a5aa0', '#a0608a', '#5a4a8a'] : p === PAL.safak ? ['#7a7aaa', '#9a86b0', '#5a5e90'] : ['#3a8ad8', '#2a76c4', '#1e62aa'];
  c.fillStyle = cols[0]; c.fillRect(0, 610, w, 40); c.fillStyle = cols[1]; c.fillRect(0, 650, w, 60); c.fillStyle = cols[2]; c.fillRect(0, 710, w, 120);
  c.fillStyle = night ? 'rgba(255,240,200,.5)' : 'rgba(255,255,255,.55)'; for (let i = 0; i < 260; i++) c.fillRect(r() * w, 620 + r() * 190, 18 + r() * 50, 3);
  c.fillStyle = night ? '#24305a' : '#bcd8ee'; c.fillRect(0, 606, w, 5); // ufuk
}
function poolBack(c, x, p, cfg) { // pınar: arkada kaya duvarı + şelale, zeminde havuz
  const night = cfg.pal === 'gece';
  part(c, [[x - 560, 800], [x - 500, 520], [x - 300, 380], [x - 60, 330], [x + 200, 360], [x + 420, 470], [x + 560, 800]], { fill: night ? '#4a4a66' : '#9a8e8a', shade: night ? '#34344e' : '#766a68', hi: night ? '#5e5e7e' : '#b8aca6', sd: [-1, -0.6], sw: 46, hiw: 12, lw: 3.6 });
  for (const [dx, dy, s] of [[-380, 600, 60], [260, 560, 70], [-160, 470, 50], [420, 680, 55]]) part(c, [[x + dx - s, 800], [x + dx - s * 0.6, x ? 800 - s * 0.9 : 0], [x + dx + s * 0.5, 800 - s], [x + dx + s, 800]].map(([a, b]) => [a, b - (800 - dy) * 0.0]), { fill: night ? '#3c3c58' : '#857a76', lw: 2.6 });
  part(c, [[x - 70, 350], [x + 40, 350], [x + 60, 860], [x - 90, 860]], { fill: night ? '#5a7ab8' : '#9ad8f4', lw: 3 }); c.fillStyle = night ? 'rgba(200,220,255,.5)' : 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) c.fillRect(x - 60 + i * 12, 360 + (i % 3) * 30, 4, 480);
  for (let i = 0; i < 8; i++) { ell(c, x - 600 + i * 170, 790, 30, 18); c.fillStyle = night ? '#2e4a40' : '#4e8a3e'; c.fill(); }
  // havuz (zeminde, oyuncuların arkasında kalan kısım)
  ell(c, x, 968, 470, 80); c.fillStyle = night ? '#1e2e5a' : '#3a8ad0'; c.fill(); c.lineWidth = 6; c.strokeStyle = night ? '#3a3a52' : '#8a7e70'; c.stroke();
}
function fountain(c, x) { // kurumuş taş çeşme
  part(c, [[x - 150, 880], [x - 150, 600], [x - 120, 560], [x + 120, 560], [x + 150, 600], [x + 150, 880]], { fill: '#e8dcc4', shade: '#c4b496', hi: '#fff6e0', sd: [-1, -0.4], sw: 20, hiw: 6, lw: 3.4 });
  part(c, [[x - 90, 760], [x - 90, 640], [x - 60, 600], [x + 60, 600], [x + 90, 640], [x + 90, 760]], { fill: '#b8a888', lw: 3 }); part(c, [[x - 10, 700], [x + 30, 700], [x + 30, 716], [x - 10, 716]], { fill: '#8a7a5a', lw: 2.4 });
  part(c, [[x - 190, 880], [x - 190, 820], [x + 190, 820], [x + 190, 880]], { fill: '#d8ccb0', shade: '#b0a284', sd: [0, -1], sw: 10, lw: 3 }); part(c, [[x - 140, 830], [x + 140, 830], [x + 130, 850], [x - 130, 850]], { fill: '#6a5a4a', lw: 2 });
}
function stall(c, x) { // pazar tezgâhı: tente + şişeler
  for (const dx of [-170, 170]) part(c, [[x + dx - 8, 880], [x + dx - 8, 560], [x + dx + 8, 560], [x + dx + 8, 880]], { fill: '#8a5a30', lw: 2.6 });
  for (let i = 0; i < 6; i++) part(c, [[x - 200 + i * 66, 560], [x - 134 + i * 66, 560], [x - 140 + i * 66, 620], [x - 194 + i * 66, 620]], { fill: i % 2 ? '#fff6e0' : '#d8402e', lw: 2.6 });
  c.fillStyle = '#a8703e'; c.fillRect(x - 200, 760, 400, 120); c.fillStyle = '#7a4f2a'; c.fillRect(x - 200, 760, 400, 14); c.lineWidth = 3; c.strokeStyle = '#241a38'; c.strokeRect(x - 200, 760, 400, 120);
  for (let i = 0; i < 7; i++) { const bx = x - 160 + i * 52; part(c, [[bx - 12, 760], [bx - 12, 712], [bx - 5, 700], [bx - 5, 688], [bx + 5, 688], [bx + 5, 700], [bx + 12, 712], [bx + 12, 760]], { fill: 'rgba(120,200,255,.85)', lw: 2.4 }); }
}
export const SETS = {
  ucurum: { pal: 'gece', deco: 'cliff', edge: 2300, crystals: true, fog: 0.35, seed: 3 },
  ev: { interior: true },
  meydan: { pal: 'sabah', deco: 'village', square: true, seed: 5, noFore: true },
  cinar: { pal: 'gunduz', deco: 'village', tree: 1500, square: true, seed: 9, noFore: true },
  cinar_gece: { pal: 'gece', deco: 'village', tree: 1500, square: true, crystals: true, seed: 9, noFore: true },
  bozkir: { pal: 'gunduz', deco: 'fairy', seed: 13 },
  magara: { pal: 'gunduz', deco: 'rocks', cave: 1900, seed: 17 },
  dere: { pal: 'gunbatimi', deco: 'forest', water: true, seed: 19 },
  sis: { pal: 'aksam', deco: 'fairy', fog: 0.55, seed: 23 },
  // Bölüm 2
  cinar_sabah: { pal: 'sabah', deco: 'village', tree: 1500, square: true, seed: 9, noFore: true },
  yol_deniz: { pal: 'gunduz', deco: 'olive', sea: true, seed: 41 },
  cesme: { pal: 'sabah', deco: 'whitevillage', sea: true, square: true, fountain: 1700, seed: 43, noFore: true },
  sahil: { pal: 'gunduz', deco: 'olive', sea: 'open', sand: true, stall: 1600, seed: 47, noFore: true },
  zeytinlik: { pal: 'gunbatimi', deco: 'olive', sea: true, seed: 53 },
  pinar_gece: { pal: 'gece', deco: 'olive', pool: 2000, crystals: true, seed: 59, noFore: true },
  arena: { pal: 'gunduz', deco: 'arena', arenaFloor: [1500], seed: 61, noFore: true, farY: 420 },
  arena_aksam: { pal: 'gunbatimi', deco: 'arena', arenaFloor: [1500], seed: 61, noFore: true, farY: 420 },
  arena_kapi: { pal: 'gunduz', deco: 'arena', gate: 1600, square: true, seed: 67, noFore: true },
  meydan_pano: { pal: 'sabah', deco: 'whitevillage', square: true, seed: 71, noFore: true }, // ilan panosu yönetmende dünya koordinatında çizilir (yazılar için)
  carsi: { pal: 'sabah', deco: 'whitevillage', square: true, stalls: [1100, 2150], seed: 73, noFore: true },
  pinar_safak: { pal: 'safak', deco: 'olive', pool: 2000, seed: 59, noFore: true },
  carsi_aksam: { pal: 'gunbatimi', deco: 'whitevillage', square: true, stalls: [1100, 2150], seed: 73, noFore: true }, // Bölüm 3: topaç antrenmanı
  bahce_gece: { pal: 'gece', deco: 'village', tree: 2500, seed: 79, noFore: true }, // Bölüm 3: konuk evi bahçesi, ocak başı
  bahce: { pal: 'sabah', deco: 'village', tree: 2500, seed: 79, noFore: true }, // Bölüm 4: konuk evi bahçesi, sabah
  yayla_aksam: { pal: 'aksam', deco: 'rocks', fog: 0.25, seed: 83 }, // Bölüm 4 anı: yayladaki fırtına
  pinar_aksam: { pal: 'gunbatimi', deco: 'olive', pool: 2000, seed: 59, noFore: true }, // Bölüm 4: Pınar Sandığı
};
