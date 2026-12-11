// YARATIKLAR (Bölüm 3+) — her biri AYRI ANATOMİ: silüetinden tanınır, renk değişimi değil.
// Damlu: yuvarlak kedi + damla kuyruk | Bozkul: uzun bacaklı köşeli kurt + buz dikenleri | Nazarcık: kanatlı nazar boncuğu (uçar)
// Kangalaş: iri kutu gövdeli çoban köpeği + taş tasma | Çakır: dik duran şahin, şimşek desenli | Leyla: uzun bacaklı leylek
// Kıvrım: alçak, uzun lav semenderi | Lalen: lale başlı uçan peri. Hepsi +x'e bakar, orijin = ayak hizası ortası.
// P: { face, t, mouth 0..1, blink 0..1, crouch 0..1, walk (faz, yoksa durur), atk 0..1 (saldırı gerilimi), hurt 0..1, fly 0..1 }
import { part, taper, pathOf, ell, lerp, clamp, TAU, INK, glowBands } from './anime.js';
const sd = [-1, -1.1];
const tube = (ctx, a, b, w0, w1, col, sh, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm = (w0 + w1) / 2 * 1.06;
  part(ctx, [[a[0] + nx * w0, a[1] + ny * w0], [m[0] + nx * wm, m[1] + ny * wm], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [m[0] - nx * wm, m[1] - ny * wm], [a[0] - nx * w0, a[1] - ny * w0]], { fill: col, shade: sh, sd, sw: o.sw ?? 5, lw: o.lw ?? 3 }); };
// anime gözü: beyaz + iris (3 ton) + parlama; yan görünüş için yatay sıkıştırma
function eye(ctx, x, y, w, h, c, P, k = {}) {
  const bl = P.blink ?? 0, hh = h * (1 - bl * 0.94);
  if (hh < 2.5) { taper(ctx, [[x - w, y], [x, y + 3], [x + w, y]], 4); return; }
  const E = [[x - w, y], [x - w * 0.6, y - hh * 0.85], [x + w * 0.2, y - hh], [x + w * 0.9, y - hh * 0.6], [x + w, y], [x + w * 0.7, y + hh * 0.85], [x, y + hh], [x - w * 0.7, y + hh * 0.8]];
  ctx.save(); pathOf(ctx, E, true); ctx.fillStyle = k.white || '#fff'; ctx.fill(); ctx.clip();
  const ix = x + w * 0.15 + (P.lx ?? 0.2) * w * 0.3, iy = y + (P.ly ?? 0) * hh * 0.3, ir = Math.min(w, hh) * 0.82;
  ell(ctx, ix, iy, ir * 0.85, ir * 1.1); ctx.fillStyle = c[0]; ctx.fill(); ctx.save(); ell(ctx, ix, iy, ir * 0.85, ir * 1.1); ctx.clip(); ell(ctx, ix, iy + ir * 0.6, ir, ir * 0.6); ctx.fillStyle = c[2]; ctx.fill(); ell(ctx, ix, iy - ir * 0.6, ir * 1.1, ir * 0.6); ctx.fillStyle = c[1]; ctx.fill(); ctx.restore();
  ell(ctx, ix, iy + 1, ir * (k.slit ? 0.14 : 0.36), ir * (k.slit ? 0.9 : 0.48)); ctx.fillStyle = '#120a18'; ctx.fill();
  ell(ctx, ix - ir * 0.3, iy - ir * 0.38, ir * 0.3, ir * 0.32); ctx.fillStyle = '#fff'; ctx.fill(); ell(ctx, ix + ir * 0.3, iy + ir * 0.42, ir * 0.13, ir * 0.13); ctx.fill();
  ctx.restore();
  taper(ctx, [[x - w * 1.05, y + 1], [x - w * 0.5, y - hh * 0.9], [x + w * 0.4, y - hh * 1.02], [x + w * 1.1, y - hh * 0.4]], k.lash ?? 5);
  if (P.atk > 0.4) taper(ctx, [[x - w * 0.8, y - hh - 10], [x + w * 0.9, y - hh - 2]], 4, k.brow || INK);
}
function mouthOpen(ctx, pts, P, tongue = '#ff7f95') { part(ctx, pts, { fill: '#6a1828', lw: 2.6 }); ctx.save(); pathOf(ctx, pts, true); ctx.clip(); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); ell(ctx, (Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys), (Math.max(...xs) - Math.min(...xs)) * 0.35, (Math.max(...ys) - Math.min(...ys)) * 0.45); ctx.fillStyle = tongue; ctx.fill(); ctx.restore(); }
const legs4 = (P, a = 0.45) => { if (P.walk === undefined || P.walk === null) return [0.05, -0.05, -0.05, 0.05]; const s = Math.sin(P.walk * TAU); return [s * a, -s * a, -s * a, s * a]; };

// ============ DAMLU — yuvarlak su kedisi (oturan somun silüeti, büyük kafa, damla kuyruk) ============
export const DAMLU = { body: '#5ab4e8', sh: '#2f7fc0', hi: '#b4e8ff', belly: '#e6f8ff', bellySh: '#b4dcf0', fin: '#8adcff', iris: ['#1aa0e0', '#0a4a7a', '#9ff0ff'] };
function damlu(ctx, P) {
  const C = DAMLU, t = P.t ?? 0, [l1, l2, l3, l4] = legs4(P, 0.35), sq = Math.sin(t * 3) * 0.02;
  // damla kuyruk (arkada, yukarı kıvrık, ucunda su balonu)
  const tw = Math.sin(t * 2.4) * 8; part(ctx, [[-50, -40], [-86, -50], [-110, -92 + tw], [-104, -134 + tw], [-84, -146 + tw], [-92, -116 + tw], [-84, -82], [-58, -62]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 7, hiw: 3, lw: 3 });
  ell(ctx, -88, -160 + tw, 15, 18); ctx.fillStyle = 'rgba(180,232,255,.85)'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, -93, -166 + tw, 4, 5); ctx.fillStyle = '#fff'; ctx.fill();
  // kısa yuvarlak patiler
  for (const [x, a] of [[-38, l3], [32, l2]]) { ell(ctx, x + a * 18, -10, 17, 12); ctx.fillStyle = C.sh; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); }
  // gövde: somun
  ctx.save(); ctx.scale(1 + sq, 1 - sq);
  part(ctx, [[-62, -14], [-70, -54], [-50, -92], [0, -104], [50, -92], [66, -52], [58, -14], [0, -4]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 10, hiw: 4, lw: 3.4 });
  part(ctx, [[10, -12], [12, -62], [40, -78], [58, -54], [54, -16]], { fill: C.belly, shade: C.bellySh, sd, sw: 5, lw: 0 });
  for (const [x, y, r] of [[28, -36, 5], [42, -52, 3.5], [20, -58, 3]]) { ell(ctx, x, y, r, r); ctx.strokeStyle = 'rgba(80,160,220,.8)'; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.restore();
  for (const [x, a] of [[-18, l4], [48, l1]]) { ell(ctx, x + a * 18, -8, 18, 12); ctx.fillStyle = C.body; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke(); for (const d of [-6, 2, 10]) taper(ctx, [[x + a * 18 + d, -2], [x + a * 18 + d, 3]], 1.6); }
  // BÜYÜK YUVARLAK KAFA
  ctx.save(); ctx.translate(40, -122 + (P.crouch ?? 0) * 14); ctx.rotate(P.tilt ?? 0);
  // yanak yüzgeçleri (dalgalı)
  for (const s of [-1, 1]) part(ctx, [[s * 46, 4], [s * 74, -6 + Math.sin(t * 4) * 3], [s * 66, 12], [s * 80, 22], [s * 52, 26]], { fill: C.fin, shade: C.sh, sd, sw: 4, lw: 2.6 });
  // kulaklar: kısa, yuvarlak, uçta damla
  for (const [x, r] of [[-30, -0.3], [30, 0.3]]) { ctx.save(); ctx.translate(x, -46); ctx.rotate(r); part(ctx, [[-16, 6], [-12, -22], [0, -34], [12, -22], [16, 6]], { fill: C.body, shade: C.sh, sd, sw: 5, lw: 3 }); part(ctx, [[-8, 2], [-6, -16], [0, -24], [6, -16], [8, 2]], { fill: C.belly, lw: 0 }); ctx.restore(); }
  part(ctx, [[-56, -4], [-50, -40], [-20, -60], [20, -60], [50, -40], [58, -4], [44, 30], [0, 44], [-44, 30]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 9, hiw: 4, lw: 3.4 });
  part(ctx, [[-30, 18], [-14, 6], [14, 6], [34, 18], [20, 38], [-18, 38]], { fill: C.belly, lw: 0 });
  // alın damlası
  part(ctx, [[0, -54], [8, -36], [0, -28], [-8, -36]], { fill: '#e8fbff', lw: 2.2 });
  eye(ctx, -20, -8, 15, 19, C.iris, P); eye(ctx, 24, -8, 15, 19, C.iris, P);
  ell(ctx, 3, 12, 4, 3); ctx.fillStyle = '#123a66'; ctx.fill();
  if ((P.mouth ?? 0) > 0.1) mouthOpen(ctx, [[-8, 18], [12, 18], [8, 18 + 14 * P.mouth], [-4, 18 + 14 * P.mouth]], P); else { taper(ctx, [[-8, 18], [-2, 22], [3, 18]], 2.2); taper(ctx, [[3, 18], [8, 22], [14, 18]], 2.2); }
  for (const s of [-1, 1]) for (const dy of [-2, 6]) taper(ctx, [[s * 26, 14 + dy], [s * 48, 8 + dy * 1.6]], 1.4, '#123a66');
  ctx.restore();
}

// ============ BOZKUL — buz kurdu: uzun bacaklar, uzun burun, sırtta buz kristal dikenleri ============
export const BOZKUL = { fur: '#8fa6c8', sh: '#5a7096', hi: '#d6e4f4', cream: '#f4f8ff', creamSh: '#c4d2e8', dark: '#2e3a56', ice: '#c8f4ff', iceSh: '#5ac8f0', iris: ['#3ad0ff', '#0e4a7a', '#c8f4ff'] };
function bozkul(ctx, P) {
  const C = BOZKUL, t = P.t ?? 0, [l1, l2, l3, l4] = legs4(P, 0.5), cr = (P.crouch ?? 0) + (P.atk ?? 0) * 0.35;
  const leg = (x, y, a, near, hind) => { const k = [x + Math.sin(a) * 50, y + 52], f = [k[0] + Math.sin(a * 0.5) * 8 + (hind ? -6 : 4), -8]; tube(ctx, [x, y], k, near ? 15 : 13, 10, near ? C.fur : C.sh, C.sh); tube(ctx, k, f, 9, 7, near ? C.fur : C.sh, C.sh, { sw: 3 }); part(ctx, [[f[0] - 10, -12], [f[0] + 16, -12], [f[0] + 18, 0], [f[0] - 10, 0]], { fill: C.dark, lw: 2.6 }); };
  // kuyruk: gür, uçta kristal
  const tw = Math.sin(t * 3) * 10; part(ctx, [[-70, -128], [-120, -150 + tw], [-168, -170 + tw], [-150, -140 + tw], [-176, -132 + tw], [-130, -120], [-74, -108]], { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 8, hiw: 4, lw: 3 });
  part(ctx, [[-168, -170 + tw], [-196, -186 + tw], [-184, -158 + tw], [-200, -146 + tw], [-170, -146 + tw]], { fill: C.ice, shade: C.iceSh, sd, sw: 4, lw: 2.6 });
  leg(-64, -104 + cr * 10, l3, false, true); leg(50, -110 + cr * 10, l2, false, false);
  // gövde: uzun, köşeli, göğüs öne
  part(ctx, [[-84, -112], [-60, -142], [0, -150], [56, -150], [88, -134], [92, -104], [70, -84], [0, -90], [-60, -88]].map(([x, y]) => [x, y + cr * 10]), { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 11, hiw: 5, lw: 3.6 });
  part(ctx, [[58, -140], [96, -120], [100, -96], [80, -80], [62, -96]].map(([x, y]) => [x, y + cr * 10]), { fill: C.cream, shade: C.creamSh, sd, sw: 5, lw: 2.6 });
  // sırt buz dikenleri (KRİSTAL YELE — silüet imzası)
  [[-56, 26], [-30, 34], [-4, 40], [22, 44], [46, 40]].forEach(([x, h], i) => { const y = -146 + cr * 10, hh = h * (1 + (P.atk ?? 0) * 0.4); part(ctx, [[x - 11, y + 4], [x - 3 + i, y - hh], [x + 11, y + 4]], { fill: C.ice, shade: C.iceSh, hi: '#ffffff', sd, sw: 4, hiw: 2, lw: 2.6 }); });
  leg(-50, -100 + cr * 10, l4, true, true); leg(66, -104 + cr * 10, l1, true, false);
  // BAŞ: uzun burun, dik sivri kulaklar
  ctx.save(); ctx.translate(96, -170 + cr * 22); ctx.rotate((P.tilt ?? 0) + cr * 0.12);
  for (const [x, sc, col] of [[-16, 0.9, C.sh], [6, 1, C.fur]]) part(ctx, [[x - 12, -18], [x - 4, -72 * sc], [x + 16, -20]], { fill: col, shade: C.sh, sd, sw: 5, lw: 3 });
  part(ctx, [[6, -22], [10, -60], [16, -24]], { fill: C.dark, lw: 0 });
  const m = P.mouth ?? 0;
  if (m > 0.1) mouthOpen(ctx, [[30, 14], [92, 12 + m * 6], [84, 22 + m * 22], [28, 26 + m * 8]], P);
  part(ctx, [[-30, 0], [-24, -30], [10, -38], [40, -24], [94, -8], [100, 6], [90, 14 + m * 4], [40, 18], [-10, 30], [-32, 20]], { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 8, hiw: 4, lw: 3.4 });
  part(ctx, [[40, 10], [92, 8], [90, 14 + m * 4], [40, 20], [-6, 28], [10, 14]], { fill: C.cream, lw: 0 });
  part(ctx, [[92, -8], [104, -6], [104, 4], [94, 4]], { fill: C.dark, lw: 2.4 });
  if (m > 0.1) for (const x of [56, 76]) part(ctx, [[x, 12 + m * 4], [x + 4, 22 + m * 6], [x + 8, 12 + m * 4]], { fill: '#fff', lw: 1.6 });
  eye(ctx, 22, -12, 12, 13, C.iris, P, { slit: (P.atk ?? 0) > 0.3, lash: 4.4 });
  taper(ctx, [[8, -26], [36, -28 + (P.atk > 0.3 ? 6 : 0)]], 4, C.dark);
  ctx.restore();
}

// ============ NAZARCIK — kanatlı nazar boncuğu (havada süzülür) ============
export const NAZAR = { out: '#1a4ac8', outSh: '#0e2a80', ring: '#ffffff', mid: '#6ac8ff', core: '#0e1a3a', wing: '#e8f4ff', wingSh: '#a8c8f0', gold: '#ffd24a' };
function nazarcik(ctx, P) {
  const C = NAZAR, t = P.t ?? 0, fl = Math.sin(t * 2.2) * 10, flap = Math.sin(t * 14) * (0.35 + (P.atk ?? 0) * 0.3);
  ctx.save(); ctx.translate(0, -190 + fl);
  // ışık halesi
  glowBands(ctx, 0, 0, 120 + (P.atk ?? 0) * 60, '180,230,255', 0.5 + (P.atk ?? 0) * 0.6, 4);
  // kanatlar (tüylü, 3 kat)
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 50, -10); ctx.rotate(s * (-0.3 + flap)); for (let i = 0; i < 3; i++) part(ctx, [[0, 0], [s * (40 + i * 22), -36 + i * 18], [s * (74 + i * 16), -20 + i * 22], [s * (46 + i * 10), 10 + i * 6]], { fill: i === 2 ? C.wingSh : C.wing, shade: C.wingSh, sd, sw: 4, lw: 2.6 }); ctx.restore(); }
  // püskül kuyruk
  taper(ctx, [[0, 58], [Math.sin(t * 3) * 6, 86], [Math.sin(t * 3) * 10, 108]], 4, C.gold); ell(ctx, Math.sin(t * 3) * 10, 112, 8, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  // boncuk gövde: koyu mavi → beyaz → açık mavi → göz
  ell(ctx, 0, 0, 64, 62); ctx.fillStyle = C.out; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ell(ctx, 0, 0, 64, 62); ctx.clip(); ell(ctx, 10, 12, 64, 62); ctx.fillStyle = C.outSh; ctx.globalCompositeOperation = 'source-atop'; ctx.fill(); ctx.restore();
  ell(ctx, 4, 0, 44, 44); ctx.fillStyle = C.ring; ctx.fill(); ctx.lineWidth = 2.4; ctx.stroke();
  ell(ctx, 6, 0, 32, 34); ctx.fillStyle = C.mid; ctx.fill(); ctx.stroke();
  // göz (boncuğun merkezi = canlının gözü)
  const bl = P.blink ?? 0; ell(ctx, 8 + (P.lx ?? 0.2) * 6, 0, 17, 20 * (1 - bl * 0.9)); ctx.fillStyle = C.core; ctx.fill(); if (bl < 0.6) { ell(ctx, 2, -8, 6, 7); ctx.fillStyle = '#fff'; ctx.fill(); ell(ctx, 14, 8, 3, 3); ctx.fill(); }
  ell(ctx, -30, -34, 12, 8, -0.6); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  // küçük ağız (boncuğun altında)
  if ((P.mouth ?? 0) > 0.1) mouthOpen(ctx, [[-4, 40], [14, 40], [10, 40 + 10 * P.mouth], [0, 40 + 10 * P.mouth]], P); else taper(ctx, [[-2, 42], [5, 46], [12, 42]], 2.2, '#ffffff');
  ctx.restore();
  ell(ctx, 0, -6, 44 - fl * 0.6, 8); ctx.fillStyle = 'rgba(20,30,60,.18)'; ctx.fill();
}

// ============ KANGALAŞ — iri çoban köpeği: kutu gövde, siyah maske, sarkık kulak, taş tasma, kıvrık kuyruk ============
export const KANGAL = { fur: '#e2c48e', sh: '#b8945a', hi: '#f6e2b4', mask: '#2a2220', maskSh: '#161210', stone: '#8a8a96', stoneSh: '#5a5a66', iris: ['#a8641a', '#4a2a08', '#e8b060'] };
function kangalas(ctx, P) {
  const C = KANGAL, t = P.t ?? 0, [l1, l2, l3, l4] = legs4(P, 0.32), cr = (P.crouch ?? 0) + (P.atk ?? 0) * 0.25;
  const leg = (x, a, near) => { const top = [x, -96 + cr * 8], ft = [x + Math.sin(a) * 26, -14]; tube(ctx, top, ft, near ? 22 : 20, 17, near ? C.fur : C.sh, C.sh, { sw: 6 }); part(ctx, [[ft[0] - 20, -18], [ft[0] + 24, -18], [ft[0] + 26, 0], [ft[0] - 20, 0]], { fill: near ? C.fur : C.sh, shade: C.sh, sd, sw: 4, lw: 3 }); for (const d of [0, 10, 18]) taper(ctx, [[ft[0] + d, -6], [ft[0] + d, 0]], 1.8); };
  // kıvrık kuyruk (sırtın üstüne)
  part(ctx, [[-96, -150], [-128, -190], [-104, -226], [-70, -214], [-92, -196], [-96, -176], [-82, -160]], { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 7, hiw: 3, lw: 3 });
  leg(-78, l3, false); leg(66, l2, false);
  // KUTU GÖVDE (geniş, yüksek)
  part(ctx, [[-110, -100], [-106, -158], [-70, -176], [40, -178], [96, -166], [112, -124], [100, -84], [40, -76], [-60, -76], [-106, -84]].map(([x, y]) => [x, y + cr * 8]), { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 13, hiw: 5, lw: 3.8 });
  taper(ctx, [[-40, -168], [-30, -130], [-44, -96]], 3, C.sh); taper(ctx, [[20, -170], [28, -136], [16, -100]], 3, C.sh);
  leg(-62, l4, true); leg(84, l1, true);
  // BAŞ: geniş, kare çene, siyah maske, sarkık kulaklar
  ctx.save(); ctx.translate(112, -184 + cr * 20); ctx.rotate(P.tilt ?? 0);
  // TAŞ TASMA (imza)
  for (let i = 0; i < 7; i++) { const a = -0.2 + i * 0.5, x = -18 + Math.cos(a) * 46, y = 62 + Math.sin(a) * 14; part(ctx, [[x - 11, y - 8], [x + 10, y - 9], [x + 12, y + 7], [x - 10, y + 8]], { fill: C.stone, shade: C.stoneSh, sd, sw: 4, lw: 2.6 }); }
  part(ctx, [[-46, -10], [-40, -48], [0, -62], [40, -52], [58, -26], [84, -12], [88, 22], [70, 40], [20, 48], [-30, 46], [-50, 22]], { fill: C.fur, shade: C.sh, hi: C.hi, sd, sw: 9, hiw: 4, lw: 3.6 });
  // maske: ağız-burun bölgesi siyah
  part(ctx, [[30, -24], [84, -12], [88, 22], [70, 40], [24, 42], [12, 10]], { fill: C.mask, shade: C.maskSh, sd, sw: 4, lw: 0 });
  const m = P.mouth ?? 0; if (m > 0.1) mouthOpen(ctx, [[40, 26], [84, 24], [78, 34 + m * 18], [40, 36 + m * 10]], P);
  part(ctx, [[78, -16], [92, -14], [94, -2], [80, 0]], { fill: '#100c0c', lw: 2.4 }); ell(ctx, 85, -11, 3, 2); ctx.fillStyle = '#fff'; ctx.fill();
  eye(ctx, 16, -24, 11, 12, C.iris, P, { lash: 4.4 });
  // sarkık kulaklar (siyah uçlu)
  for (const [x, col] of [[-26, C.sh], [-4, C.fur]]) part(ctx, [[x - 8, -46], [x + 18, -50], [x + 20, -10], [x + 6, 14], [x - 10, -6]], { fill: col, shade: C.sh, sd, sw: 5, lw: 3 });
  part(ctx, [[-6, -6], [12, -10], [8, 12], [0, 14]], { fill: C.mask, lw: 0 });
  ctx.restore();
}

// ============ ÇAKIR — şimşek şahini: dik duruş, kanca gaga, sarı çizgiler; uçarken kanat açar ============
export const CAKIR = { body: '#8a5a2a', sh: '#5a3a18', hi: '#c08a4a', chest: '#f4ecd8', chestSh: '#c8b890', bolt: '#ffe14a', beak: '#ffc21a', beakDk: '#3a2a10', iris: ['#ffb000', '#7a3a00', '#fff09a'] };
function cakir(ctx, P) {
  const C = CAKIR, t = P.t ?? 0, fly = P.fly ?? 0, flap = fly ? Math.sin(t * 16) : 0, dive = P.atk ?? 0;
  ctx.save(); ctx.translate(0, -fly * 180 + (fly ? Math.sin(t * 5) * 8 : 0)); ctx.rotate(dive * 0.9 * fly);
  // kuyruk tüyleri
  part(ctx, [[-30, -60], [-78, -24], [-70, -12], [-84, 4], [-56, -6], [-22, -40]], { fill: C.body, shade: C.sh, sd, sw: 5, lw: 3 }); taper(ctx, [[-70, -18], [-40, -40]], 3, C.bolt);
  // pençeler (uçmazken)
  if (fly < 0.5) for (const x of [-4, 16]) { tube(ctx, [x, -52], [x + 2, -14], 7, 5, C.beak, '#c8900a', { sw: 2 }); for (const d of [-10, 0, 10]) taper(ctx, [[x + 2, -14], [x + 2 + d, -2], [x + 4 + d * 1.3, 2]], 3.4, C.beakDk); }
  // uzak kanat
  const wing = (near) => { ctx.save(); ctx.translate(-4, -108); const a = fly ? (-0.9 + flap * 0.8) : -0.95; ctx.rotate(a * (near ? 1 : 0.85)); const L = fly ? 1.35 : 0.72;
    part(ctx, [[0, -6], [-60 * L, -26], [-120 * L, -8], [-150 * L, 22], [-110 * L, 20], [-120 * L, 40], [-76 * L, 30], [-70 * L, 50], [-30, 26]], { fill: near ? C.body : C.sh, shade: C.sh, hi: near ? C.hi : null, sd, sw: 7, hiw: 3, lw: 3 });
    taper(ctx, [[-30 * L, -8], [-56 * L, 6], [-48 * L, 14], [-90 * L, 26]], 4.4, C.bolt); ctx.restore(); };
  wing(false);
  // gövde: dik damla
  part(ctx, [[-30, -54], [-40, -100], [-24, -140], [12, -152], [36, -126], [38, -80], [22, -50]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 9, hiw: 4, lw: 3.4 });
  part(ctx, [[4, -60], [0, -110], [24, -132], [36, -100], [32, -64]], { fill: C.chest, shade: C.chestSh, sd, sw: 4, lw: 0 });
  for (const y of [-78, -96, -114]) taper(ctx, [[12, y], [22, y + 4], [30, y]], 2.2, C.sh);
  wing(true);
  // BAŞ: kanca gaga, kaş çıkıntısı (keskin bakış)
  ctx.save(); ctx.translate(14, -166); ctx.rotate(P.tilt ?? 0);
  part(ctx, [[-30, 8], [-28, -20], [-6, -36], [22, -32], [36, -14], [30, 12], [0, 22]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 6, hiw: 3, lw: 3.2 });
  part(ctx, [[-24, -26], [-46, -34], [-30, -14]], { fill: C.body, lw: 2.6 }); // ense tüyü
  part(ctx, [[2, 12], [10, -4], [30, 4], [26, 16]], { fill: C.chest, lw: 0 });
  const m = P.mouth ?? 0;
  part(ctx, [[30, -12], [50, -10], [60, 2], [54, 14], [48, 6], [32, 6]], { fill: C.beak, shade: '#c8900a', sd, sw: 3, lw: 2.8 });
  if (m > 0.1) part(ctx, [[32, 8], [50, 10 + m * 10], [34, 14 + m * 8]], { fill: C.beak, lw: 2.4 });
  eye(ctx, 12, -12, 10, 11, C.iris, P, { lash: 3.6 });
  taper(ctx, [[-2, -26], [28, -22]], 5.5, C.sh); taper(ctx, [[-8, 0], [6, 6], [22, 2]], 3, C.bolt);
  ctx.restore(); ctx.restore();
}

// ============ LEYLA — leylek: çok uzun kırmızı bacaklar, S boyun, uzun gaga, siyah kanat uçları ============
export const LEYLA = { body: '#fbfbff', sh: '#c8cce0', hi: '#ffffff', black: '#1e1a26', leg: '#e8402a', legSh: '#a82814', beak: '#ff5a2a', iris: ['#3a6ac8', '#102a6a', '#a8d0ff'] };
function leyla(ctx, P) {
  const C = LEYLA, t = P.t ?? 0, fly = P.fly ?? 0, flap = fly ? Math.sin(t * 7) : 0, gust = P.atk ?? 0;
  ctx.save(); ctx.translate(0, -fly * 160);
  const [l1, l2] = P.walk != null ? [Math.sin(P.walk * TAU) * 0.35, -Math.sin(P.walk * TAU) * 0.35] : [0.05, -0.05];
  // bacaklar: çok uzun, ince, ters diz
  if (fly < 0.6) for (const [a, near] of [[l2, false], [l1, true]]) { const hip = [-6, -170], kn = [hip[0] + Math.sin(a) * 30 - 6, -96], ft = [kn[0] + 10, -6]; tube(ctx, hip, kn, 6, 5, near ? C.leg : C.legSh, C.legSh, { sw: 2, lw: 2.6 }); tube(ctx, kn, ft, 5, 4.5, near ? C.leg : C.legSh, C.legSh, { sw: 2, lw: 2.6 }); for (const d of [-16, 0, 18]) taper(ctx, [[ft[0], ft[1]], [ft[0] + d, 2]], 3, C.legSh); }
  // uzak kanat
  const wing = (near) => { ctx.save(); ctx.translate(-10, -214); ctx.rotate(fly ? (-0.7 + flap * 0.9) * (near ? 1 : 0.8) : 0.1 + gust * -0.8); const L = fly || gust > 0.3 ? 1.6 : 1;
    part(ctx, [[10, 0], [-60 * L, -10], [-130 * L, 8], [-170 * L, 30], [-120 * L, 34], [-60 * L, 30], [0, 22]], { fill: near ? C.body : C.sh, shade: C.sh, sd, sw: 6, lw: 3 });
    part(ctx, [[-110 * L, 6], [-170 * L, 30], [-150 * L, 36], [-120 * L, 34], [-96 * L, 26]], { fill: C.black, lw: 0 }); ctx.restore(); };
  wing(false);
  // gövde: oval, yatay
  part(ctx, [[-80, -196], [-40, -232], [30, -236], [64, -214], [56, -180], [10, -164], [-50, -168]], { fill: C.body, shade: C.sh, hi: C.hi, sd, sw: 9, hiw: 4, lw: 3.4 });
  part(ctx, [[-80, -196], [-110, -184], [-94, -176], [-50, -168]], { fill: C.black, lw: 2.6 });
  wing(true);
  // S BOYUN + BAŞ
  const sw2 = Math.sin(t * 1.6) * 4; ctx.save(); ctx.translate(46, -222);
  part(ctx, [[-10, 6], [6, -30], [-4, -64 + sw2], [10, -96 + sw2], [24, -90 + sw2], [16, -60 + sw2], [26, -28], [12, 12]], { fill: C.body, shade: C.sh, sd, sw: 4, lw: 3 });
  ctx.translate(18, -106 + sw2); ctx.rotate(P.tilt ?? 0);
  part(ctx, [[-16, 4], [-14, -14], [4, -22], [20, -14], [22, 6], [4, 12]], { fill: C.body, shade: C.sh, sd, sw: 4, lw: 3 });
  const m = P.mouth ?? 0;
  part(ctx, [[18, -8], [96, -2], [100, 2], [20, 4]], { fill: C.beak, shade: '#c03a14', sd, sw: 2, lw: 2.6 });
  if (m > 0.1) part(ctx, [[20, 4], [94, 6 + m * 14], [20, 10]], { fill: C.beak, lw: 2.4 });
  eye(ctx, 4, -6, 6.5, 7.5, C.iris, P, { lash: 3 }); taper(ctx, [[-4, -14], [12, -16]], 2.6, C.black);
  ctx.restore(); ctx.restore();
}

// ============ KIVRIM — lav semenderi: alçak, uzun, yayvan bacaklar, sırtta lav çatlaklı kaya plakaları ============
export const KIVRIM = { skin: '#4a3a3e', sh: '#2a2024', hi: '#6a5a5e', lava: '#ff7a1a', lavaHi: '#ffe14a', belly: '#c85a2a', iris: ['#ffb000', '#8a2a00', '#fff09a'] };
function kivrim(ctx, P) {
  const C = KIVRIM, t = P.t ?? 0, w = P.walk != null ? Math.sin(P.walk * TAU) : 0, glow = 0.6 + 0.4 * Math.sin(t * 5) + (P.atk ?? 0) * 0.6;
  const body = (dx) => Math.sin((dx / 120) + w * 1.2) * 6;
  // uzun kıvrık kuyruk
  part(ctx, [[-90, -40], [-150, -30 + body(-150)], [-210, -14 + Math.sin(t * 3) * 10], [-240, -24 + Math.sin(t * 3) * 14], [-206, -32], [-150, -48], [-90, -60]], { fill: C.skin, shade: C.sh, hi: C.hi, sd, sw: 7, hiw: 3, lw: 3 });
  // yayvan bacaklar (yanlara açık)
  const leg = (x, a, near) => { const top = [x, -40], el = [x + 22 + a * 20, -26], ft = [x + 30 + a * 24, -4]; tube(ctx, top, el, 12, 10, near ? C.skin : C.sh, C.sh, { sw: 4 }); tube(ctx, el, ft, 9, 8, near ? C.skin : C.sh, C.sh, { sw: 3 }); for (const d of [-8, 2, 12]) taper(ctx, [[ft[0], ft[1]], [ft[0] + d + 6, 2]], 4, near ? C.skin : C.sh); };
  leg(-70, -w, false); leg(50, w, false);
  // ALÇAK UZUN GÖVDE
  part(ctx, [[-100, -40], [-70, -78], [0, -86], [70, -80], [104, -58], [96, -30], [40, -22], [-50, -22]], { fill: C.skin, shade: C.sh, hi: C.hi, sd, sw: 9, hiw: 4, lw: 3.4 });
  part(ctx, [[-60, -26], [40, -24], [80, -34], [20, -36], [-50, -34]], { fill: C.belly, lw: 0 });
  // lav çatlaklı kaya plakaları (sırt)
  for (const [x, y, s] of [[-60, -76, 1], [-24, -86, 1.2], [14, -88, 1.2], [50, -80, 1]]) { part(ctx, [[x - 18 * s, y + 6], [x - 10 * s, y - 14 * s], [x + 12 * s, y - 16 * s], [x + 20 * s, y + 4]], { fill: C.sh, shade: '#140e10', hi: C.hi, sd, sw: 4, hiw: 2, lw: 2.8 }); taper(ctx, [[x - 8 * s, y - 8 * s], [x, y - 2], [x + 8 * s, y - 10 * s]], 3.4, `rgba(255,${Math.round(122 + 80 * glow)},26,${clamp(glow, 0.4, 1)})`); }
  leg(-52, w, true); leg(70, -w, true);
  // BAŞ: geniş, yassı, iri gözler üstte
  ctx.save(); ctx.translate(112, -54); ctx.rotate(P.tilt ?? 0);
  const m = P.mouth ?? 0; if (m > 0.1) mouthOpen(ctx, [[-4, 10], [64, 4], [60, 12 + m * 18], [0, 18 + m * 10]], P, '#ffb04a');
  part(ctx, [[-20, 10], [-14, -20], [20, -30], [56, -20], [70, -2], [62, 10], [20, 16]], { fill: C.skin, shade: C.sh, hi: C.hi, sd, sw: 6, hiw: 3, lw: 3.2 });
  taper(ctx, [[10, 8], [40, 10], [64, 4]], 2.4); ell(ctx, 58, -8, 2.4, 1.6); ctx.fillStyle = '#120a0a'; ctx.fill();
  eye(ctx, 18, -26, 11, 12, C.iris, P, { slit: true, lash: 4 });
  glowBands(ctx, 30, -4, 30 * glow, '255,140,40', 0.25, 3);
  ctx.restore();
}

// ============ LALEN — lale başlı peri: taç yaprak başlık, yaprak etek, uçar ============
export const LALEN = { petal: '#ff3a6a', petalSh: '#c01a48', petalHi: '#ff9ab8', skin: '#fff0e0', skinSh: '#f0c8b0', leaf: '#4ac05a', leafSh: '#2a8a3a', wing: 'rgba(255,220,240,.75)', iris: ['#2a9a4a', '#0e4a1e', '#a8f0b0'] };
function lalen(ctx, P) {
  const C = LALEN, t = P.t ?? 0, fl = Math.sin(t * 2.6) * 9, flap = Math.sin(t * 18) * 0.25;
  ctx.save(); ctx.translate(0, -70 + fl);
  // saydam taç yaprak kanatlar
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(-8, -92); ctx.rotate(s * (0.5 + flap) - 0.2); part(ctx, [[0, 0], [-30, -50], [-12, -96], [10, -60]], { fill: C.wing, lw: 2.2 }); ctx.restore(); }
  // sap bacaklar
  for (const d of [-8, 8]) taper(ctx, [[d, -40], [d + Math.sin(t * 3 + d) * 4, -10], [d + Math.sin(t * 3 + d) * 6, 6]], 5, C.leafSh);
  // yaprak etek
  part(ctx, [[-30, -40], [-44, -60], [-20, -96], [20, -96], [44, -60], [30, -40], [10, -50], [0, -36], [-10, -50]], { fill: C.leaf, shade: C.leafSh, sd, sw: 5, lw: 3 });
  // gövde + kollar
  part(ctx, [[-12, -92], [-14, -120], [14, -120], [12, -92]], { fill: C.skin, shade: C.skinSh, sd, sw: 3, lw: 2.6 });
  const arm = (s) => { const a = (P.atk ?? 0) > 0.2 ? -1.6 : 0.4 + Math.sin(t * 2 + s) * 0.2; taper(ctx, [[s * 12, -116], [s * 12 + Math.sin(a) * 24 * s + 14, -116 + Math.cos(a) * 24]], 7, C.skinSh); };
  arm(-1); arm(1);
  // KAFA: yüz + LALE TAÇ (yukarı kalkık 3 taç yaprak = silüet imzası)
  ctx.save(); ctx.translate(4, -152); ctx.rotate(P.tilt ?? 0);
  part(ctx, [[-28, 4], [-26, -22], [0, -32], [26, -22], [30, 4], [16, 26], [-14, 26]], { fill: C.skin, shade: C.skinSh, sd, sw: 5, lw: 3 });
  for (const [x, h, col] of [[-26, 70, C.petalSh], [26, 70, C.petalSh], [0, 84, C.petal]]) part(ctx, [[x - 20, -6], [x - 22, -h * 0.6], [x, -h], [x + 22, -h * 0.6], [x + 20, -6]], { fill: col, shade: C.petalSh, hi: C.petalHi, sd, sw: 6, hiw: 3, lw: 3 });
  part(ctx, [[-32, -4], [-30, -24], [30, -24], [32, -4], [0, -10]], { fill: C.petal, shade: C.petalSh, sd, sw: 4, lw: 2.8 });
  eye(ctx, -9, 6, 8, 10, C.iris, P, { lash: 3.6 }); eye(ctx, 13, 6, 8, 10, C.iris, P, { lash: 3.6 });
  if ((P.mouth ?? 0) > 0.1) mouthOpen(ctx, [[-2, 18], [10, 18], [8, 18 + 8 * P.mouth], [0, 18 + 8 * P.mouth]], P); else taper(ctx, [[-1, 18], [4, 21], [9, 18]], 2);
  for (const s of [-1, 1]) { ell(ctx, 2 + s * 16, 16, 5, 3); ctx.fillStyle = 'rgba(255,110,150,.45)'; ctx.fill(); }
  ctx.restore(); ctx.restore();
  ell(ctx, 0, -6, 26, 6); ctx.fillStyle = 'rgba(20,30,20,.15)'; ctx.fill();
}

export const YARATIK = { damlu, bozkul, nazarcik, kangalas, cakir, leyla, kivrim, lalen };
// renk + saldırı efekt tonu (yönetmen kullanır)
export const YRGB = { kozi: '255,140,40', damlu: '90,180,255', bozkul: '160,230,255', nazarcik: '200,235,255', kangalas: '200,160,90', cakir: '255,230,70', leyla: '220,240,255', kivrim: '255,120,30', lalen: '255,120,170', bacali: '200,150,100' };
export function drawYaratik(ctx, kind, P = {}) {
  const fn = YARATIK[kind]; if (!fn) return; ctx.save(); ctx.scale(P.face ?? 1, 1);
  if (P.hurt) ctx.translate(-P.hurt * 14 + Math.sin((P.t ?? 0) * 70) * 3 * P.hurt, 0);
  ctx.translate(0, (P.bob ?? 0) + (P.crouch ?? 0) * 6); fn(ctx, P); ctx.restore();
}
