// KID — parametrik karakter motoru (Ediz, Ege, Tuğ, Kutlu Hoca, Nine). alp.js'ten türetildi; pilot alp.js'i kullanmaya devam eder.
// ALP/EDİZ — ana kahraman. Kafa ve saç SİLİNDİRİK koordinatlarla (φ, y, r) tanımlıdır → her açıda (ön, 3/4, yan, arka) aynı tasarım.
// Oran: ~5,2 baş boyu (TV anime 11 yaş). Işık: sol-üst. Gölgeler parça başına SERT şekillerdir (bulanık filtre yok).
import { part, ink, taper, pathOf, ell, rot, lerp, clamp, TAU, INK, INKK } from './anime.js';
const INKK0 = () => INKK;
export const ALP_PAL = { skin: '#ffdcbc', skinSh: '#f0ae8a', skinHi: '#fff1de', hair: '#7a4527', hairSh: '#4c2812', hairHi: '#b9743f', iris: '#8a4a1e', irisDk: '#3a1c0a', irisLt: '#d99a52', vest: '#27408a', vestSh: '#18285e', vestHi: '#4a6ac0', scarf: '#ff8a1f', scarfSh: '#d85a08', scarfHi: '#ffb455', shirt: '#fbfbff', shirtSh: '#c3cbe6', pants: '#cdb57c', pantsSh: '#a58d58', sock: '#fff', shoe: '#f4f4fa', shoeSh: '#c0c4d8', shoeRed: '#e23a3a', stone: '#31dccb', pack: '#f4c430', packSh: '#c99414' };
let S = ALP_PAL, C = {}; const sd = [-1, -1.1];
const PJ = (phi, y, r, th) => [r * Math.sin(phi + th), y, Math.cos(phi + th)];
// ---- SAÇ TUTAMLARI: [φ kökü, kök y, uç y, yarı genişlik(φ), r, kıvrım(φ), uç sivriliği]
const ALP_LOCKS = [
  // yan tutamlar (kulak önü, çene hizasına)
  { p: -1.42, y0: -34, y1: 26, w: 0.22, r: 44.5, c: 0.05 }, { p: 1.42, y0: -34, y1: 26, w: 0.22, r: 44.5, c: -0.05 },
  { p: -1.12, y0: -42, y1: 36, w: 0.2, r: 45.5, c: 0.08 }, { p: 1.12, y0: -42, y1: 36, w: 0.2, r: 45.5, c: -0.08 },
  // kakül: 5 katmanlı, ortadan ayrık, uçlar kaşın üstünde / yanlarda göz kenarına iner
  { p: -0.86, y0: -58, y1: -6, w: 0.3, r: 46, c: 0.22 }, { p: -0.5, y0: -62, y1: -16, w: 0.28, r: 47, c: 0.16 }, { p: -0.14, y0: -64, y1: -26, w: 0.25, r: 48, c: 0.1 },
  { p: 0.18, y0: -64, y1: -22, w: 0.26, r: 48, c: -0.1 }, { p: 0.52, y0: -62, y1: -14, w: 0.28, r: 47, c: -0.16 }, { p: 0.88, y0: -58, y1: -4, w: 0.3, r: 46, c: -0.22 },
];
let LOCKS = ALP_LOCKS;
function lockPts(L, th, sway = 0) {
  const A = [], B = [], N = 7;
  for (let i = 0; i <= N; i++) { const u = i / N, w = L.w * Math.pow(1 - u, 0.75) + (u > 0.97 ? 0 : 0.012), ph = L.p + L.c * u * u * 3 + sway * u * u, y = lerp(L.y0, L.y1, u), r = L.r + 3.2 * Math.sin(Math.PI * u) - u * 1.8; A.push(PJ(ph - w, y, r, th)); B.push(PJ(ph + w, y, r, th)); }
  const pts = [...A, ...B.reverse().slice(1)]; return pts.map((q) => [q[0], q[1]]);
}
function lockDepth(L, th) { return Math.cos(L.p + th); }
// ---- KAFA YÜZEYİ (v3): her y yüksekliğinde elips kesit → rx yarı genişlik, rz ön derinlik, cz çenenin öne kayması.
// Silüet ve tüm yüz özellikleri AYNI yüzeyden hesaplanır: hiçbir açıda göz/ağız yüzün dışına taşmaz, kafatası yuvarlak (düz alın kutusu yok).
const HY = [-63, -59, -53, -45, -35, -23, -10, 2, 12, 20, 28, 35, 41, 46, 50, 53, 55.5];
const HX = [0, 18, 28.5, 36.5, 42.5, 46.5, 48, 47.6, 46, 43.6, 39.6, 34.2, 27.8, 20.8, 13.4, 6.6, 0];
function hs(y) { let rx = 0; if (y > HY[0] && y < HY[HY.length - 1]) for (let i = 0; i < HY.length - 1; i++) if (y <= HY[i + 1]) { const u = (y - HY[i]) / (HY[i + 1] - HY[i]), k = u * u * (3 - 2 * u); rx = lerp(HX[i], HX[i + 1], lerp(u, k, 0.35)); break; }
  const lo = Math.max(0, y - 10); return [rx, rx + lo * 0.24, lo * 0.27]; }
// yüzey noktası: φ (0 = yüzün önü), y, dr (yüzeyden dışarı) → [ekran x, y, yüzün kameraya bakışı]
function surf(phi, y, dr, th) { const [rx, rz, cz] = hs(y), xL = (rx + dr) * Math.sin(phi), zL = cz + (rz + dr) * Math.cos(phi); return [xL * Math.cos(th) + zL * Math.sin(th), y, Math.cos(phi + th)]; }
function silX(y, th, dr = 0) { const [rx, rz, cz] = hs(y), c = cz * Math.sin(th), h = Math.hypot((rx + (rx > 0 ? dr : 0)) * Math.cos(th), (rz + (rz > 0 ? dr : 0)) * Math.sin(th)); return [c - h, c + h]; }
const OUT_Y = [-63, -60, -55, -48, -38, -26, -12, 2, 14, 24, 30, 36, 42, 47, 51, 54];
function faceOutline(th) {
  const R = [], L = []; const nose = Math.abs(th) > 0.55 ? (hs(30)[2] + hs(30)[1] + 5) * Math.sin(th) : null;
  for (const y of OUT_Y) { let [l, r] = silX(y, th); if (nose !== null && y >= 28 && y <= 32) { if (th > 0) r = Math.max(r, nose); else l = Math.min(l, nose); } R.push([r, y]); L.push([l, y]); }
  const chin = surf(0, 55.5, 0, th); return [[(R[0][0] + L[0][0]) / 2, -64], ...R.slice(1), [chin[0], 56.5], ...L.slice(1).reverse()];
}
// saç çizgisi (alın → şakak → kulak üstü → ense): |φ|'ye göre y; cfg.hl = [ön, şakak, kulak, ense]
function hairY(phi, hl) { const a = Math.abs(((phi + Math.PI) % TAU + TAU) % TAU - Math.PI), K = [0, 0.95, 1.4, 1.75, 2.15, Math.PI], V = [hl[0], hl[1], hl[2], (hl[2] + hl[3]) / 2, hl[3], hl[3] + 4];
  for (let i = 0; i < K.length - 1; i++) if (a <= K[i + 1]) { const u = (a - K[i]) / (K[i + 1] - K[i]); return lerp(V[i], V[i + 1], u * u * (3 - 2 * u)); } return V[V.length - 1]; }
function hairCapPts(th, hl, dr) {
  const a0 = -Math.PI / 2 - th + 0.02, a1 = Math.PI / 2 - th - 0.02, N = 26, line = [];
  for (let i = 0; i <= N; i++) { const ph = lerp(a0, a1, i / N), y = hairY(ph, hl), q = surf(ph, y, dr, th); line.push([q[0], q[1]]); }
  const yR = line[N][1], yL = line[0][1], up = [], dn = [];
  for (let k = 1; k <= 10; k++) { const y = lerp(yR, -63 - dr, k / 10); up.push([silX(y, th, dr)[1], y]); }
  for (let k = 9; k >= 1; k--) { const y = lerp(yL, -63 - dr, k / 10); dn.push([silX(y, th, dr)[0], y]); }
  return [...line, ...up, [silX(-63 + 0.5, th, dr)[0] * 0 + (up[up.length - 1][0] + dn[0][0]) / 2, -63 - dr - 1.5], ...dn];
}
// ---- GÖZ
function drawEye(ctx, cx, cy, s, side, st, th) {
  const w = 14.5 * s, h = (st.open ?? 1) * 19, top = cy - h * 0.95, bot = cy + h * 0.9;
  if (h < 1.2) { taper(ctx, [[cx - w, cy], [cx, cy + 2], [cx + w, cy - 1]], 5.5); return; }
  const E = [[cx - w, cy - 2], [cx - w * 0.6, top + h * 0.12], [cx, top], [cx + w * 0.62, top + h * 0.12], [cx + w, cy - 2], [cx + w * 0.7, bot - h * 0.06], [cx, bot], [cx - w * 0.65, bot - h * 0.08]];
  ctx.save(); pathOf(ctx, E, true); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
  const lx = (st.lx ?? 0) * w * 0.35, ly = (st.ly ?? 0) * h * 0.3, ir = Math.min(w * 0.82, h * 0.82) + 3, ix = cx + lx + Math.sin(th) * -2 * 0, iy = cy + ly + 1;
  ell(ctx, ix, iy, ir * 0.92 * Math.max(0.78, s), ir * 1.12); ctx.fillStyle = S.iris; ctx.fill();
  ctx.save(); ell(ctx, ix, iy, ir * 0.92 * Math.max(0.78, s), ir * 1.12); ctx.clip(); ell(ctx, ix, iy + ir * 0.55, ir * 0.95, ir * 0.62); ctx.fillStyle = S.irisLt; ctx.fill(); ell(ctx, ix, iy - ir * 0.55, ir * 1.1, ir * 0.62); ctx.fillStyle = S.irisDk; ctx.fill(); ctx.restore();
  ell(ctx, ix, iy, ir * 0.92 * Math.max(0.78, s), ir * 1.12); ctx.lineWidth = 1.6; ctx.strokeStyle = S.irisDk; ctx.stroke(); ell(ctx, ix, iy + 1, ir * 0.36 * Math.max(0.8, s), ir * 0.48); ctx.fillStyle = '#150a1e'; ctx.fill(); { const g = ctx.createRadialGradient(ix, iy + ir * 0.5, 0, ix, iy + ir * 0.5, ir); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ell(ctx, ix, iy + ir * 0.45, ir * 0.7, ir * 0.5); ctx.fill(); }
  ell(ctx, ix - ir * 0.28, iy - ir * 0.34, ir * 0.27, ir * 0.3); ctx.fillStyle = '#fff'; ctx.fill(); ell(ctx, ix + ir * 0.3, iy + ir * 0.4, ir * 0.12, ir * 0.12); ctx.fill(); ell(ctx, ix + ir * 0.12, iy + ir * 0.62, ir * 0.07, ir * 0.07); ctx.fill();
  // üst göz kapağı gölgesi (sert bant)
  ctx.beginPath(); ctx.rect(cx - w - 2, top - 2, w * 2 + 4, h * 0.34); ctx.fillStyle = 'rgba(70,35,50,.28)'; ctx.fill();
  ctx.restore();
  // üst kirpik çizgisi (kalın, dış köşede uzar) + alt çizgi (ince)
  const o = side; taper(ctx, [[cx - w * 1.02, cy - 1 + (st.sad ? 3 : 0)], [cx - w * 0.5, top + h * 0.1], [cx + w * 0.2, top - 1], [cx + w * 0.8, top + h * 0.15], [cx + w * 1.12 * (1), cy - h * 0.28]].map(([x, y]) => [x, y]), 6.4);
  taper(ctx, [[cx + w * 1.0, cy - h * 0.3], [cx + w * 1.26, cy - h * 0.55], [cx + w * 1.5, cy - h * 0.62]], 4.2);
  taper(ctx, [[cx - w * 0.85, bot - 3], [cx, bot + 1.5], [cx + w * 0.85, bot - 3]], 1.8);
  if (st.happy) { /* kapalı mutlu göz: yay */ }
}
// ---- AĞIZ ŞEKİLLERİ (Türkçe ses zarfı → görem)
export function drawMouth(ctx, x, y, shape, s = 1) {
  const w = 10 * s;
  const mouth = (pts, open, teeth) => { part(ctx, pts, { fill: '#7a1f2e', lw: 2.6 }); if (open) { ctx.save(); pathOf(ctx, pts, true); ctx.clip(); ell(ctx, x, y + open * 0.9, w * 0.6, open * 0.45); ctx.fillStyle = '#ff7f95'; ctx.fill(); if (teeth) { ctx.fillStyle = '#fff'; ctx.fillRect(x - w, y - open * 0.55, w * 2, open * 0.28); } ctx.restore(); } };
  switch (shape) {
    case 'A': mouth([[x - w, y], [x - w * 0.4, y - 3.5], [x + w * 0.4, y - 3.5], [x + w, y], [x + w * 0.6, y + 11], [x, y + 13], [x - w * 0.6, y + 11]], 13, true); break;
    case 'E': mouth([[x - w * 1.05, y], [x, y - 2.5], [x + w * 1.05, y], [x + w * 0.7, y + 6], [x, y + 7], [x - w * 0.7, y + 6]], 7, true); break;
    case 'I': taper(ctx, [[x - w * 1.05, y - 1], [x, y + 2], [x + w * 1.05, y - 1]], 3.4); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.rect(x - w * 0.8, y, w * 1.6, 2.5); ctx.fill(); taper(ctx, [[x - w * 0.9, y + 3.5], [x, y + 4.5], [x + w * 0.9, y + 3.5]], 2); break;
    case 'O': mouth([[x - w * 0.55, y], [x, y - 4], [x + w * 0.55, y], [x + w * 0.5, y + 8], [x, y + 11], [x - w * 0.5, y + 8]], 9, false); break;
    case 'U': mouth([[x - w * 0.4, y], [x, y - 2.5], [x + w * 0.4, y], [x + w * 0.35, y + 5], [x, y + 7], [x - w * 0.35, y + 5]], 6, false); break;
    case 'open': mouth([[x - w * 1.15, y - 1], [x, y - 4], [x + w * 1.15, y - 1], [x + w * 0.8, y + 10], [x, y + 14], [x - w * 0.8, y + 10]], 14, true); break;
    default: taper(ctx, [[x - w * 0.85, y - 1], [x - w * 0.3, y + 2.4], [x + w * 0.4, y + 2.2], [x + w * 0.95, y - 2.2]], 3.6);
  }
}
// arkada/yanda görünen saç kütlesi: φ∈[1.5, 2π-1.5] aralığının görünen kısmı → ekranda x aralığı
function drawBackCap(ctx, th, sway) {
  const xs = []; for (let i = 0; i <= 40; i++) { const phi = 1.62 + (TAU - 3.24) * (i / 40); if (Math.cos(phi + th) > 0.02) xs.push(47.5 * Math.sin(phi + th)); }
  if (xs.length < 2) return; const x0 = Math.min(...xs), x1 = Math.max(...xs); if (x1 - x0 < 6) return;
  const top = (x) => -6 - 57 * Math.sqrt(Math.max(0, 1 - (x / 48) * (x / 48))); const pts = [];
  for (let i = 0; i <= 8; i++) { const x = lerp(x0, x1, i / 8); pts.push([x, top(x) + 1]); }
  const ny = 24 + sway * 6; pts.push([x1, 10], [x1 - (x1 - x0) * 0.2, ny + 8], [lerp(x0, x1, 0.55), ny + 14 + sway * 4], [x0 + (x1 - x0) * 0.2, ny + 6], [x0, 8]);
  part(ctx, pts, { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 9, hiw: 5, lw: 2.8 });
  for (let i = 1; i < 5; i++) { const x = lerp(x0, x1, i / 5); taper(ctx, [[x, top(x) + 4], [x + (i - 2.5) * 2 + sway * 4, 8], [x + (i - 2.5) * 3 + sway * 7, ny + 8]], 2.6, S.hairSh); }
}
// uzun saç / at kuyruğu: gövdenin ARKASINDA çizilir (kafa koordinatında)
function drawBackHair(ctx, th, sway) {
  const k = Math.sin(th), bk = -(Math.sign(k) || 1);
  if (C.longHair) { const L2 = C.longHair, bx = -k * 14; part(ctx, [[-46 + bx, -30], [-54 + bx, 30], [-50 + bx + sway * 6, L2 * 0.75], [-36 + bx + sway * 10, L2], [-12 + bx + sway * 10, L2 + 10], [12 + bx + sway * 10, L2 + 10], [36 + bx + sway * 10, L2], [50 + bx + sway * 6, L2 * 0.75], [54 + bx, 30], [46 + bx, -30]], { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 10, hiw: 4, lw: 2.8 });
    for (let i = -2; i <= 2; i++) taper(ctx, [[bx + i * 16, 20], [bx + i * 18 + sway * 6, L2 * 0.6], [bx + i * 15 + sway * 10, L2 + 4]], 2.2, S.hairSh); }
  if (C.pony) { const ax = bk * (34 + 14 * Math.abs(k)), ay = -56; ctx.save(); ctx.translate(ax, ay); ctx.rotate(-bk * (0.42 + 0.15 * Math.abs(k)) + sway * 0.5); part(ctx, [[-12, -4], [12, -4], [20, 28], [16, 64], [6, 98], [-2, 112], [-8, 88], [-16, 50], [-18, 18]], { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 7, hiw: 3, lw: 2.8 }); taper(ctx, [[0, 20], [4, 60], [0, 100]], 2, S.hairSh); ctx.restore();
    ctx.save(); ctx.translate(ax * 0.92, ay + 2); ell(ctx, 0, 0, 9, 7); ctx.fillStyle = C.band || '#ffd23a'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
}
// ---- KAFA
export function drawHead(ctx, st = {}) {
  const th = st.yaw ?? 0; ctx.save(); ctx.rotate(st.tilt ?? 0);
  const locks = LOCKS.map((L) => ({ L, d: lockDepth(L, th) }));
  const sway = st.sway ?? 0;
  const back = locks.filter((q) => q.d < 0).sort((a, b) => a.d - b.d), front = locks.filter((q) => q.d >= 0).sort((a, b) => a.d - b.d);
  const dHair = (q) => { const pts = lockPts(q.L, th, sway * (q.L.y1 > 0 ? 1 : 0.5)); part(ctx, pts, { fill: S.hair, shade: S.hairSh, hi: q.d > 0.2 ? S.hairHi : null, sd, sw: 7, hiw: 4, lw: 2.6 }); };
  const hl = C.hl || (C.headscarf ? [-40, -24, 22, 60] : [-36, -24, -4, 30]);
  // arka saç kütleleri (uzun saç / at kuyruğu / topuz) — kafanın arkasında
  if (C.buns) for (const sgn of [-1, 1]) { const q = surf(sgn * 1.05, -52, 6, th); if (q[2] > -0.6) { ell(ctx, q[0] + sgn * 6, q[1] - 10, 17, 17); ctx.fillStyle = S.hair; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); taper(ctx, [[q[0] + sgn * 6 - 9, q[1] - 14], [q[0] + sgn * 6 + 6, q[1] - 20]], 2.2, S.hairSh); } }
  if (C.curly) { for (let i = 0; i <= 12; i++) { const a = Math.PI * (-0.08 + 1.16 * i / 12); const x = -50 * Math.cos(a), y = -6 - 58 * Math.sin(a); ell(ctx, x * 1.06, y * 1.04, 17, 17); ctx.fillStyle = S.hair; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); } }
  if (C.headscarf) { part(ctx, [[-56, -10], [-54, -48], [-32, -70], [0, -76], [32, -70], [54, -48], [56, -10], [54, 30], [40, 60], [0, 72], [-40, 60], [-54, 30]], { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 10, hiw: 5, lw: 3 }); }
  // kafatası arkası saç hacmi
  if (!C.headscarf) { const dome = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); dome.push([-50 * Math.cos(a), -8 - 57 * Math.sin(a)]); } dome.push([47, 8], [36, 28], [0, 34], [-36, 28], [-47, 8]); part(ctx, dome, { fill: S.hair, shade: S.hairSh, sd, sw: 10, lw: 3 }); }
  back.forEach(dHair);
  // boyun (gövdeye bindirir: kopukluk yok)
  part(ctx, [[-13, 34], [-12.5, 80], [12.5, 80], [13, 34]], { fill: S.skin, shade: S.skinSh, sd, sw: 6, lw: 3 }); taper(ctx, [[-11, 52], [0, 58], [11, 52]], 2, S.skinSh);
  // kulaklar
  const ear = (side) => { const ph = side * Math.PI / 2, n = Math.cos(ph + th), q = surf(ph, 15, 0, th), cx0 = silX(15, th); const out = Math.sign(q[0] - (cx0[0] + cx0[1]) / 2) || side; const w = 5 + 8 * Math.max(0, n), x = q[0] + out * (1 - Math.max(0, n)) * 4;
    part(ctx, [[x - out * 2, 2], [x + out * w, 3], [x + out * (w + 2), 14], [x + out * (w - 1), 25], [x + out * 1, 29], [x - out * 2, 24]], { fill: S.skin, shade: S.skinSh, sd, sw: 4, lw: 2.4 }); if (n > 0.2) taper(ctx, [[x + out * w * 0.7, 9], [x + out * w * 0.35, 15], [x + out * w * 0.6, 22]], 2, S.skinSh); };
  const earN = [-1, 1].map((sd2) => ({ sd2, n: Math.cos(sd2 * Math.PI / 2 + th) }));
  if (!C.headscarf) earN.filter((e) => e.n <= 0.06 && e.n > -0.5).forEach((e) => ear(e.sd2));
  // yüz / kafa silüeti
  const fo = faceOutline(th); part(ctx, fo, { fill: S.skin, shade: S.skinSh, hi: S.skinHi, sd: [-0.9, -0.7], sw: 8, hiw: 4, lw: 3.2 });
  // alın gölgesi (kakül altı)
  ctx.save(); pathOf(ctx, fo, true); ctx.clip(); ctx.translate(0, 9); { const cp = hairCapPts(th, hl, 3); pathOf(ctx, cp, true); ctx.fillStyle = S.skinSh; ctx.fill(); } for (const q of front.filter((q) => q.L.y0 < -50)) { pathOf(ctx, lockPts(q.L, th, sway), true); ctx.fillStyle = S.skinSh; ctx.fill(); } ctx.restore();
  // yüz özellikleri — hepsi yüzeyde ve silüete kırpılı
  const em = st.emo || 'neutral', eyeY = 14, sx = silX(eyeY, th);
  ctx.save(); pathOf(ctx, fo, true); ctx.clip();
  const eyes = [];
  for (const side of [-1, 1]) { const q = surf(side * 0.5, eyeY, 2, th); if (q[2] > 0.05) { const s = clamp(q[2] + 0.2, 0.42, 1), w = 14.5 * s; let cx = q[0]; if (cx + w * 1.05 > sx[1] - 2) cx = sx[1] - 2 - w * 1.05; if (cx - w * 1.05 < sx[0] + 2) cx = sx[0] + 2 + w * 1.05; eyes.push({ side, cx, cy: q[1], s }); } }
  // göz çakışmasını önle (yan profilde)
  if (eyes.length === 2 && eyes[1].cx - eyes[0].cx < 14.5 * (eyes[0].s + eyes[1].s) * 1.02) { const far = eyes[0].s < eyes[1].s ? 0 : 1; eyes.splice(far, 1); }
  for (const e of eyes) drawEye(ctx, e.cx, e.cy, e.s, e.side, { open: (st.blink ? 0.05 : (st.open ?? 1)) * (em === 'surprised' ? 1.15 : em === 'angry' ? 0.82 : 1), lx: (st.lx ?? 0), ly: (st.ly ?? 0), sad: em === 'sad' }, th);
  const nose = surf(0, 30, 1, th); if (nose[2] > 0.05) { const k = Math.sign(Math.sin(th) || 1); taper(ctx, [[nose[0] - k * 1, nose[1] - 5], [nose[0] + k * 2.5, nose[1] + 3], [nose[0] + k * 0.5, nose[1] + 4.5]], 2.2, '#c47a5a'); }
  const mp = surf(0, 43, 1, th); if (mp[2] > 0.05) { ctx.save(); ctx.translate(mp[0], mp[1]); ctx.scale(clamp(0.45 + 0.55 * Math.cos(th), 0.45, 1), 1); drawMouth(ctx, 0, 0, st.mouth || 'closed', 1); ctx.restore(); }
  if (C.freckles) for (const side of [-1, 1]) { const q = surf(side * 0.62, 27, 1, th); if (q[2] > 0.2) for (let i = 0; i < 4; i++) { ell(ctx, q[0] - 6 + (i % 2) * 7 + i, q[1] - 3 + (i >> 1) * 5, 1.6, 1.6); ctx.fillStyle = '#c9783e'; ctx.fill(); } }
  if (C.wrinkles) for (const side of [-1, 1]) { const q = surf(side * 0.5, 14, 1, th); if (q[2] > 0.2) { taper(ctx, [[q[0] + side * 16, q[1] + 6], [q[0] + side * 22, q[1] + 10]], 1.4, '#b0785a'); taper(ctx, [[q[0] - 10, q[1] + 16], [q[0] + 8, q[1] + 17]], 1.2, '#c08a6a'); } }
  for (const side of [-1, 1]) { const q = surf(side * 0.72, 30, 1, th); if (q[2] > 0.25) { ell(ctx, q[0], q[1] + 1, 9 * q[2], 4.5); ctx.fillStyle = 'rgba(255,120,130,.28)'; ctx.fill(); for (let i = 0; i < 3; i++) taper(ctx, [[q[0] - 6 + i * 4, q[1] + 3], [q[0] - 4 + i * 4, q[1] - 2]], 1.3, '#f08a8a'); } }
  const mole = surf(-0.85, 28, 1, th); if (C.mole && mole[2] > 0.3) { ell(ctx, mole[0], mole[1], 1.8, 1.8); ctx.fillStyle = '#7a4527'; ctx.fill(); }
  if (C.blush) for (const side of [-1, 1]) { const q = surf(side * 0.7, 29, 1, th); if (q[2] > 0.2) { ell(ctx, q[0], q[1], 8 * q[2], 4); ctx.fillStyle = C.blush; ctx.fill(); } }
  ctx.restore();
  // kaşlar (saçın altından görünebilir)
  for (const e of eyes) { const by = eyeY - 25 - (em === 'surprised' ? 7 : 0), a = em === 'angry' ? 0.38 : em === 'sad' ? -0.34 : em === 'surprised' ? 0 : -0.04, bw = 14 * e.s, side = e.side;
    taper(ctx, [[e.cx - bw, by + (a * -bw * side) * 0.9], [e.cx, by - 3 + (em === 'angry' ? 2 : 0)], [e.cx + bw, by + (a * bw * side) * 0.9]], (C.thickBrow ? 6 : 4.4), C.brow || S.hairSh); }
  if (C.beard) { const b = surf(0, 40, 0, th)[0]; part(ctx, [[b - 40, 20], [b - 30, 40], [b - 18, 70], [b, 96], [b + 18, 70], [b + 30, 40], [b + 40, 20], [b + 22, 34], [b + 12, 50], [b - 12, 50], [b - 22, 34]], { fill: C.beard, shade: C.beardSh, sd, sw: 6, lw: 2.6 }); part(ctx, [[b - 22, 39], [b - 8, 35], [b, 37], [b + 8, 35], [b + 22, 39], [b + 10, 42], [b - 10, 42]], { fill: C.beard, shade: C.beardSh, sd, sw: 3, lw: 2.2 }); }
  // görünen kulak (yüzün önünde), sonra ön saç kapağı (kulağın üstünü örter)
  if (!C.headscarf) earN.filter((e) => e.n > 0.06).forEach((e) => ear(e.sd2));
  part(ctx, hairCapPts(th, hl, C.headscarf ? 5 : 3.5), { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 8, hiw: 4, lw: 3 });
  if (C.headscarf) { const q = surf(0, -44, 6, th); for (let i = -3; i <= 3; i++) { const p2 = surf(i * 0.32, -40 + Math.abs(i) * 6, 6, th); if (p2[2] > 0.1) { ell(ctx, p2[0], p2[1], 3, 3); ctx.fillStyle = C.dot || '#fff6d0'; ctx.fill(); } } }
  if (C.band) { const pts = []; for (let i = 0; i <= 20; i++) { const ph = lerp(-Math.PI / 2 - th + 0.05, Math.PI / 2 - th - 0.05, i / 20), y = hairY(ph, hl) - 6, q = surf(ph, y, 5, th); pts.push([q[0], q[1]]); } const pts2 = pts.map(([x, y]) => [x, y - 9]).reverse(); part(ctx, [...pts, ...pts2], { fill: C.band, shade: 'rgba(0,0,0,.18)', sd, sw: 3, lw: 2.4 }); }
  drawBackCap(ctx, th, sway);
  front.forEach(dHair);
  if (C.ahoge) { const ah = [[PJ(0.1, -62, 46, th)], [PJ(0.04, -72, 47, th)], [PJ(-0.1, -81, 47, th)]].map((a) => [a[0][0] + sway * 8, a[0][1]]); const ahP = [[ah[0][0] - 5, ah[0][1] + 4], [ah[1][0] - 3, ah[1][1]], [ah[2][0] + sway * 4, ah[2][1]], [ah[1][0] + 5, ah[1][1] + 3], [ah[0][0] + 5, ah[0][1] + 4]]; part(ctx, ahP, { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 4, lw: 2.6 }); }
  if (C.glasses) { const g = eyes.map((e) => [e.cx, e.cy, e.s]); g.forEach((q) => { ell(ctx, q[0], q[1], 19 * clamp(q[2], 0.45, 1), 18); ctx.fillStyle = 'rgba(220,240,255,.18)'; ctx.fill(); ctx.lineWidth = 4 * INKK0(); ctx.strokeStyle = C.glasses === true ? '#3a2a1a' : C.glasses; ctx.stroke(); taper(ctx, [[q[0] - 10, q[1] - 8], [q[0] - 4, q[1] - 12]], 2.4, 'rgba(255,255,255,.85)'); }); if (g.length === 2) { taper(ctx, [[g[0][0] + 17 * g[0][2], g[0][1] - 2], [(g[0][0] + g[1][0]) / 2, g[0][1] - 6], [g[1][0] - 17 * g[1][2], g[1][1] - 2]], 3.4, C.glasses === true ? '#3a2a1a' : C.glasses); } }
  ctx.restore();
}

// ================= GÖVDE / İSKELET =================
// pose: {face:+1|-1, byaw:0(yan)…1(ön), lean, bob, hip:[{a,k},{a,k}], arm:[{a,e},{a,e}] (açı: aşağıdan, ileri +), head:{…drawHead durumu}, scarf:sallanma, step:0|1 (hangi bacak önde)}
export function tube(ctx, a, b, w0, w1, col, shade, bulge = 1.08, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm = (w0 + w1) / 2 * bulge;
  const pts = [[a[0] + nx * w0, a[1] + ny * w0], [m[0] + nx * wm, m[1] + ny * wm], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [m[0] - nx * wm, m[1] - ny * wm], [a[0] - nx * w0, a[1] - ny * w0]];
  part(ctx, pts, { fill: col, shade, sd, sw: o.sw ?? 5, lw: o.lw ?? 3, hi: o.hi || null });
}
export const joint = (ctx, p, r, col) => { ell(ctx, p[0], p[1], r, r); ctx.fillStyle = col; ctx.fill(); };
function legDraw(ctx, hipP, L, face, tone) {
  const a = L.a, k = L.k, th = 92, sh = 92; const kn = [hipP[0] + Math.sin(a) * th, hipP[1] + Math.cos(a) * th]; const an = [kn[0] + Math.sin(a - k) * sh, kn[1] + Math.cos(a - k) * sh];
  if (C.longPants) tube(ctx, kn, an, 16, 13, S.pants, S.pantsSh, 1.02, { sw: 4 }); else { tube(ctx, kn, an, 15, 11, S.skin, S.skinSh, 1.02, { sw: 4 }); // baldır
  tube(ctx, [kn[0] + (an[0] - kn[0]) * 0.55, kn[1] + (an[1] - kn[1]) * 0.55], an, 13.5, 11.5, S.sock, S.shirtSh, 1, { sw: 3 }); } // çorap
  // ayakkabı
  const fa = a - k * 0.4; ctx.save(); ctx.translate(an[0], an[1] + 4); ctx.rotate(-fa * 0.35); part(ctx, [[-13, -10], [14, -8], [38, 2], [40, 10], [-14, 12]], { fill: S.shoe, shade: S.shoeSh, sd, sw: 6, lw: 3.2 }); if (S.shoeRed) part(ctx, [[-14, 5], [40, 5], [40, 11], [-14, 13]], { fill: S.shoeRed, lw: 0 }); ctx.restore();
  tube(ctx, hipP, kn, 20, 15.5, S.pants, S.pantsSh, 1.06, { sw: 6 }); // şort uyluk
  joint(ctx, kn, 13, C.longPants ? S.pants : S.skin); return an;
}
function armDraw(ctx, shP, A, tone) {
  const a = A.a, e = A.e, up = 70, lo = 66; const el = [shP[0] + Math.sin(a) * up, shP[1] + Math.cos(a) * up], wr = [el[0] + Math.sin(a + e) * lo, el[1] + Math.cos(a + e) * lo];
  if (C.longSleeve) tube(ctx, el, wr, 11.5, 9.5, S.shirt, S.shirtSh, 1.02, { sw: 4 }); else tube(ctx, el, wr, 10.5, 8, S.skin, S.skinSh, 1.02, { sw: 4 });
  if (C.stripes) for (const u of [0.3, 0.65]) { const p = [el[0] + (wr[0] - el[0]) * u, el[1] + (wr[1] - el[1]) * u], dx = wr[0] - el[0], dy = wr[1] - el[1], d = Math.hypot(dx, dy) || 1; taper(ctx, [[p[0] - dy / d * 11, p[1] + dx / d * 11], [p[0] + dy / d * 11, p[1] - dx / d * 11]], 4.5, C.stripes); }
  // el
  ctx.save(); ctx.translate(wr[0], wr[1]); ctx.rotate(-(a + e) + Math.PI); part(ctx, [[-8, -2], [-9, 10], [-4, 18], [5, 18], [9, 10], [8, -2]], { fill: S.hand || S.skin, shade: S.handSh || S.skinSh, sd, sw: 4, lw: 2.8 }); part(ctx, [[8, 3], [15, 9], [13, 14], [7, 10]], { fill: S.hand || S.skin, lw: 2.4 }); if (A.gem) drawGem(ctx, A.gem); if (A.staff) { ctx.rotate((a + e) - Math.PI); taper(ctx, [[0, -150], [0, 40], [0, 230]], 9, '#7a4f2a'); ell(ctx, 0, -158, 12, 12); ctx.fillStyle = '#9ad8ff'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore();
  tube(ctx, shP, el, 14, 11.5, S.shirt, S.shirtSh, 1.08, { sw: 5 }); // tişört kolu
  joint(ctx, el, 9, C.longSleeve ? S.shirt : S.skin); return wr;
}
// elde tutulan taş: yönlü kesimli kristal + iç ışık; ekran konumu HAND'e yazılır (yönetmen ışığı oraya basar)
export const HAND = { x: 0, y: 0, s: 1, ok: false };
const GEM = { ege: ['#bfe6ff', '#4a9cf0', '#1e4fa8'], ediz: ['#c8fff4', '#31dccb', '#127a78'], kristal: ['#f0fbff', '#86d0ff', '#2a5ab8'] }; // kristal: Yıldız Tuzu
export function drawGem(ctx, g) {
  if (g === 'note' || g === 'form') { // elde kâğıt: mor not (ipucu) / beyaz kayıt formu
    const [f, sh] = g === 'note' ? ['#9a5ad8', '#6a2ea8'] : ['#fbf8ee', '#d8d0b8']; ctx.save(); ctx.translate(2, 20); ctx.rotate(0.35);
    part(ctx, [[-15, -11], [15, -13], [17, 13], [-13, 15]], { fill: f, shade: sh, sd: [-1, -1], sw: 6, lw: 2.4 }); ctx.strokeStyle = g === 'note' ? 'rgba(255,255,255,.55)' : 'rgba(60,60,90,.5)'; ctx.lineWidth = 1.5;
    for (const y of [-5, 1, 7]) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(10, y - 1); ctx.stroke(); }
    const m = ctx.getTransform(); HAND.x = m.e; HAND.y = m.f; HAND.s = Math.hypot(m.a, m.b); HAND.ok = true; ctx.restore();
    part(ctx, [[7, 8], [13, 16], [9, 22], [4, 14]], { fill: S.hand || S.skin, shade: S.handSh || S.skinSh, sd, sw: 2, lw: 2.2 }); return;
  }
  if (g === 'nisan' || g === 'tas' || g === 'canta') { // Bölüm 4: Pınar Nişanı / maviye boyanmış taş / bez çanta
    ctx.save(); ctx.translate(0, 24);
    if (g === 'nisan') { part(ctx, [[-9, -16], [-3, -16], [-6, 4]], { fill: '#2a7ab8', lw: 2 }); part(ctx, [[3, -16], [9, -16], [6, 4]], { fill: '#c84a3a', lw: 2 }); ell(ctx, 0, 6, 15, 15); ctx.fillStyle = '#f2c23a'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, 0, 6, 8, 8); ctx.fillStyle = '#5ac8ff'; ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke(); }
    else if (g === 'tas') { part(ctx, [[-14, -6], [-6, -15], [9, -13], [16, -2], [11, 12], [-6, 14], [-15, 5]], { fill: '#3a8cff', shade: '#1e58c0', hi: '#9ad0ff', sd: [-1, -1], sw: 6, lw: 2.4 }); }
    else { part(ctx, [[-16, -4], [16, -4], [19, 26], [-19, 26]], { fill: '#c8a070', shade: '#8a6a40', sd: [-1, -1], sw: 6, lw: 2.4 }); ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(-6, -16); ctx.lineTo(6, -16); ctx.lineTo(9, -4); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); }
    const m = ctx.getTransform(); HAND.x = m.e; HAND.y = m.f; HAND.s = Math.hypot(m.a, m.b); HAND.ok = true; ctx.restore();
    part(ctx, [[7, 8], [13, 16], [9, 22], [4, 14]], { fill: S.hand || S.skin, shade: S.handSh || S.skinSh, sd, sw: 2, lw: 2.2 }); return;
  }
  const [lt, md, dk] = GEM[g] || GEM.ediz; ctx.save(); ctx.translate(0, 22); ctx.rotate(Math.PI);
  const r = 15, O = [[0, -r * 1.55], [r * 0.85, -r * 0.45], [r * 0.7, r * 0.75], [0, r * 1.25], [-r * 0.7, r * 0.75], [-r * 0.85, -r * 0.45]];
  part(ctx, O, { fill: md, lw: 2.6, line: '#0e2240' });
  const F = (pts, c) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  F([O[0], O[1], [0, -r * 0.1]], lt); F([O[0], O[5], [0, -r * 0.1]], '#ffffff'); F([O[2], O[3], [0, r * 0.35]], dk); F([O[1], O[2], [0, r * 0.35], [0, -r * 0.1]], md); F([O[4], O[5], [0, -r * 0.1], [0, r * 0.35]], lt);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(O[0][0], O[0][1]); ctx.lineTo(0, -r * 0.1); ctx.lineTo(0, r * 0.35); ctx.lineTo(O[3][0], O[3][1]); ctx.stroke();
  const m = ctx.getTransform(); HAND.x = m.e; HAND.y = m.f; HAND.s = Math.hypot(m.a, m.b); HAND.ok = true;
  ctx.restore();
  // başparmak taşın önünde
  part(ctx, [[7, 8], [13, 16], [9, 22], [4, 14]], { fill: S.hand || S.skin, shade: S.handSh || S.skinSh, sd, sw: 2, lw: 2.2 });
}
export function drawAlp(ctx, P = {}) { return drawKid(ctx, P, EDIZ); }
export function drawKid(ctx, P = {}, cfg = EDIZ) {
  S = cfg.pal; C = cfg; LOCKS = cfg.locks || ALP_LOCKS;
  const f = P.face ?? 1, by = P.byaw ?? 0.45, bob = P.bob ?? 0, lean = P.lean ?? 0; const hip = P.hip || [{ a: 0.05, k: 0 }, { a: -0.05, k: 0 }], arm = P.arm || [{ a: 0.08, e: 0.2 }, { a: -0.08, e: 0.2 }];
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, bob);
  const pelvis = [0, -196], W = lerp(26, 39, by) * (C.wide || 1), sepX = lerp(2, 21, by), shX = lerp(4, W * 1.1, by);
  // arka bacak/kol (uzak)
  const farH = [pelvis[0] - sepX * 0.6, pelvis[1] + 4], nearH = [pelvis[0] + sepX * 0.6, pelvis[1] + 4];
  const far = P.step ? 1 : 0, near = 1 - far;
  const farShP = [-shX + Math.sin(lean) * 140, -326], nearShP = [shX + Math.sin(lean) * 140, -326];
  // sırt çantası + eşarp kuyruğu (arkada)
  if (C.pack) { const k = C.pack; ctx.save(); ctx.translate(Math.sin(lean) * 70 - 22 - (1 - by) * 8 - (k - 1) * 14, -300 + (k - 1) * 20); ctx.scale(k, k); part(ctx, [[-18, -34], [14, -36], [20, 6], [22, 40], [-14, 46], [-24, 20]], { fill: S.pack, shade: S.packSh, sd, sw: 8, lw: 3.2 }); part(ctx, [[-14, -14], [8, -14], [10, 6], [-14, 6]], { fill: S.packSh, lw: 2.2 }); ctx.restore(); }
  if (C.hood) { ctx.save(); ctx.translate(Math.sin(lean) * 140 - 8, -346); part(ctx, [[-46, 10], [-40, -30], [-10, -46], [26, -40], [44, -6], [30, 22], [-20, 24]], { fill: S.shirt, shade: S.shirtSh, sd, sw: 8, lw: 3 }); ctx.restore(); }
  if (C.scarf) { const sc = P.scarf ?? 0; ctx.save(); ctx.translate(Math.sin(lean) * 140 - 14, -340); part(ctx, [[6, -6], [-10, -2], [-24 - sc * 18, 30 - sc * 8], [-34 - sc * 46, 70 - sc * 26], [-30 - sc * 62, 92 - sc * 40], [-14 - sc * 50, 84 - sc * 34], [-8 - sc * 30, 50 - sc * 14], [4, 10]], { fill: S.scarf, shade: S.scarfSh, sd, sw: 5, lw: 3 }); ctx.restore(); }
  if (C.longHair || C.pony) { const H0 = P.head || {}; ctx.save(); ctx.translate(Math.sin(lean) * 150 + (P.hx ?? 0), -336 - 86 + (P.hy ?? 0)); ctx.scale(1.2 * (C.head || 1), 1.2 * (C.head || 1)); ctx.rotate(H0.tilt ?? 0); drawBackHair(ctx, H0.yaw ?? 0.5, H0.sway ?? 0); ctx.restore(); }
  legDraw(ctx, farH, hip[far], f); armDraw(ctx, farShP, arm[far]); if (C.robe) legDraw(ctx, nearH, hip[near], f);
  // gövde
  ctx.save(); ctx.translate(pelvis[0], pelvis[1]); ctx.rotate(lean * 0.9);
  part(ctx, [[-W * 1.0, 0], [-W * 1.1, -50], [-W * 1.2, -112], [-W * 1.16, -136], [-W * 0.86, -149], [-W * 0.36, -152], [W * 0.36, -152], [W * 0.86, -149], [W * 1.16, -136], [W * 1.2, -112], [W * 1.1, -50], [W * 1.0, 0]], { fill: S.shirt, shade: S.shirtSh, sd, sw: 8, lw: 3.4 });
  if (C.robe) { const fl = 1 + 0.25 * Math.abs(Math.sin(hip[0].a)); part(ctx, [[-W * 1.1, -30], [-W * 1.6 * fl, 150], [-W * 0.4, 164], [W * 0.5, 164], [W * 1.6 * fl, 150], [W * 1.1, -30]], { fill: S.pants, shade: S.pantsSh, hi: S.pantsHi, sd, sw: 10, hiw: 4, lw: 3.4 }); taper(ctx, [[0, -10], [-4, 80], [-2, 160]], 2.6, S.pantsSh); }
  // şort kemeri bölgesi
  part(ctx, [[-W * 1.02, 6], [-W * 1.0, -12], [W * 1.0, -12], [W * 1.02, 6], [W * 0.9, 24], [-W * 0.9, 24]], { fill: S.pants, shade: S.pantsSh, sd, sw: 6, lw: 3 });
  // yelek: iki ön panel (yan görünüşte tek panel), kıvrım çizgileri
  if (C.bib) { part(ctx, [[-W * 0.7, -4], [-W * 0.72, -104], [W * 0.72, -104], [W * 0.7, -4]], { fill: S.vest, shade: S.vestSh, sd, sw: 6, lw: 3 }); taper(ctx, [[-W * 0.6, -104], [-W * 0.9, -146]], 7, S.vestSh); taper(ctx, [[W * 0.6, -104], [W * 0.9, -146]], 7, S.vestSh); for (const x of [-W * 0.52, W * 0.52]) { ell(ctx, x, -98, 4.5, 4.5); ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); } part(ctx, [[-W * 0.36, -70], [W * 0.36, -70], [W * 0.32, -40], [-W * 0.32, -40]], { fill: S.vestSh, lw: 2 }); }
  if (C.stripes) for (let yy = -136; yy < -10; yy += 22) { if (!C.bib || yy < -110) { ctx.save(); ctx.beginPath(); ctx.rect(-W * 1.4, yy, W * 2.8, 8); ctx.clip(); part(ctx, [[-W * 1.0, 0], [-W * 1.1, -50], [-W * 1.2, -112], [-W * 1.16, -136], [-W * 0.86, -149], [-W * 0.36, -152], [W * 0.36, -152], [W * 0.86, -149], [W * 1.16, -136], [W * 1.2, -112], [W * 1.1, -50], [W * 1.0, 0]], { fill: C.stripes, lw: 0 }); ctx.restore(); } }
  if (C.star) { ctx.save(); ctx.translate(-W * 0.45, -100); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = i / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); taper(ctx, [[0, -146], [0, -70], [0, 0]], 2.6, S.shirtSh); }
  const vL = [[-W * 1.2, -112], [-W * 1.1, -50], [-W * 1.0, -4], [-W * 0.18, -8], [-W * 0.22, -100], [-W * 0.42, -150], [-W * 0.86, -149], [-W * 1.16, -136]]; const vR = vL.map(([x, y]) => [-x, y]);
  if (C.vest) part(ctx, vL, { fill: S.vest, shade: S.vestSh, hi: S.vestHi, sd, sw: 7, hiw: 3, lw: 3 }); if (C.vest) part(ctx, vR, { fill: S.vest, shade: S.vestSh, sd, sw: 7, lw: 3 });
  if (C.vest) taper(ctx, [[-W * 0.9, -52], [-W * 0.6, -48], [-W * 0.4, -56]], 2.4, S.vestSh); taper(ctx, [[W * 0.9, -60], [W * 0.62, -56], [W * 0.44, -64]], 2.4, S.vestSh);
  // boyun taşı
  if (S.stone) { ell(ctx, 0, -134, 8, 9); ctx.fillStyle = S.stone; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, -2.5, -137, 2.6, 2.6); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
  // yakın bacak/kol
  if (!C.robe) legDraw(ctx, nearH, hip[near], f); armDraw(ctx, nearShP, { ...arm[near], staff: C.staff });
  // kafa
  ctx.save(); ctx.translate(Math.sin(lean) * 150 + (P.hx ?? 0), -336 - 86 + (P.hy ?? 0)); ctx.scale(1.2 * (C.head || 1), 1.2 * (C.head || 1)); const H = { ...(P.head || {}) }; H.yaw = (H.yaw ?? 0.5) * 1; drawHead(ctx, H); ctx.restore();
  if (C.scarf) { ctx.save(); ctx.translate(Math.sin(lean) * 140 + 2, -343); part(ctx, [[-31, -2], [-25, -11], [0, -14], [26, -11], [32, -2], [25, 9], [0, 12], [-25, 9]], { fill: S.scarf, shade: S.scarfSh, hi: S.scarfHi, sd, sw: 5, hiw: 3, lw: 3 }); part(ctx, [[18, 4], [30, 6], [33, 26 + (P.scarf ?? 0) * 4], [22, 30], [14, 14]], { fill: S.scarf, shade: S.scarfSh, sd, sw: 3, lw: 2.6 }); ctx.restore(); }
  ctx.restore();
}

// ================= KADRO (kilitli tasarımlar: evren/karakterler.md) =================
const B = { skin: '#ffdcbc', skinSh: '#f0ae8a', skinHi: '#fff1de', iris: '#8a4a1e', irisDk: '#3a1c0a', irisLt: '#d99a52', sock: '#fff', shoe: '#f4f4fa', shoeSh: '#c0c4d8' };
export const EDIZ = { pal: ALP_PAL, ahoge: true, mole: true, scarf: true, vest: true, pack: 1 };
const L = (p, y0, y1, w, r, c) => ({ p, y0, y1, w, r, c });
const EGE_LOCKS = []; for (let i = 0; i < 11; i++) { const p = -1.5 + i * 0.3; EGE_LOCKS.push(L(p, -66, -22 + Math.abs(p) * 26 + (i % 2) * 6, 0.24, 52, (i % 2 ? 0.14 : -0.14))); }
export const EGE = { pal: { ...B, hair: '#ffd25a', hairSh: '#d99a22', hairHi: '#fff0a8', iris: '#3f7a3a', irisDk: '#1d3f1a', irisLt: '#8ac06a', shirt: '#ffd23a', shirtSh: '#d9a414', vest: '#3d9a4a', vestSh: '#276a32', vestHi: '#5cc06a', pants: '#3d9a4a', pantsSh: '#276a32', shoe: '#ff8a1f', shoeSh: '#c8600c', pack: '#e23a3a', packSh: '#a81e22', stone: '#9a6a3a' },
  locks: EGE_LOCKS, curly: true, glasses: true, freckles: true, bib: true, longPants: true, longSleeve: true, stripes: '#2a2230', pack: 1.45, wide: 1.18 };
export const TUG = { pal: { ...B, skin: '#f8d2b0', skinSh: '#e0a682', hair: '#3a2550', hairSh: '#1e1030', hairHi: '#6a4a8a', iris: '#5a3a8a', irisDk: '#2a1648', irisLt: '#a07ad0', shirt: '#6a3aa8', shirtSh: '#45237a', pants: '#24202e', pantsSh: '#121018', shoe: '#2c2838', shoeSh: '#16141e', hand: '#c8ccd8', handSh: '#8a90a4', stone: '#a65ae0' },
  locks: [L(-1.42, -34, 6, 0.22, 44.5, 0.05), L(1.42, -34, 6, 0.22, 44.5, -0.05), L(-0.7, -64, -40, 0.32, 47, -0.3), L(-0.2, -66, -46, 0.3, 48, -0.3), L(0.3, -66, -44, 0.3, 48, -0.3), L(0.42, -62, 22, 0.15, 48, -0.22)],
  hood: true, star: true, longPants: true, longSleeve: true, brow: '#1e1030' };
export const KUTLU = { pal: { ...B, skin: '#f2c9a2', skinSh: '#d39c76', hair: '#eef0f4', hairSh: '#b8bccb', hairHi: '#ffffff', iris: '#5a4030', irisDk: '#2a1a10', irisLt: '#9a7a5a', shirt: '#2f6a6a', shirtSh: '#1d4848', pants: '#3e7a5a', pantsSh: '#28563e', pantsHi: '#5a9a76', shoe: '#6a4a2a', shoeSh: '#40280f', stone: '#ffd24a' },
  locks: [L(-1.42, -34, 10, 0.25, 44.5, 0.05), L(1.42, -34, 10, 0.25, 44.5, -0.05), L(-1.1, -40, 4, 0.2, 45, 0.05), L(1.1, -40, 4, 0.2, 45, -0.05)],
  beard: '#f4f6fa', beardSh: '#c4c8d4', robe: true, longPants: true, longSleeve: true, staff: true, wrinkles: true, brow: '#c4c8d4', head: 0.92 };
export const NINE = { pal: { ...B, skin: '#f4cfa8', skinSh: '#d8a27a', hair: '#c8324a', hairSh: '#8a1e32', hairHi: '#ff6a7a', iris: '#5a3a24', irisDk: '#2a180c', irisLt: '#a07a52', shirt: '#7a5aa0', shirtSh: '#56407a', pants: '#3a5a8a', pantsSh: '#26406a', pantsHi: '#5a7ab0', shoe: '#4a3a30', shoeSh: '#2a1e18' },
  locks: [L(-0.3, -60, -40, 0.2, 47, 0.1), L(0.3, -60, -40, 0.2, 47, -0.1)], headscarf: true, dot: '#fff2c0', robe: true, longPants: true, longSleeve: true, wrinkles: true, brow: '#9a8a80', head: 0.95 };

// boy ölçeği (Ediz=1)

// ---- Bölüm 2 kadrosu ----
export const AYLA = { pal: { ...B, skin: '#f0c49a', skinSh: '#d09a70', hair: '#1e9ab8', hairSh: '#126a84', hairHi: '#5ad0e8', iris: '#2a7aa0', irisDk: '#0e3a54', irisLt: '#7ad0f0', shirt: '#2a8ac0', shirtSh: '#1a6290', pants: '#1e5a8a', pantsSh: '#123e64', pantsHi: '#3a80b8', shoe: '#e8e0d0', shoeSh: '#b0a690', stone: '#4ad8ff' },
  locks: [L(-1.42, -34, 40, 0.26, 44.5, 0.04), L(1.42, -34, 40, 0.26, 44.5, -0.04), L(-1.0, -50, 30, 0.24, 46, 0.05), L(1.0, -50, 30, 0.24, 46, -0.05), L(-0.4, -64, -36, 0.3, 47.5, 0.25), L(0.3, -64, -38, 0.3, 47.5, 0.25)], headscarf: true, dot: '#e8fbff', robe: true, longPants: true, longSleeve: true, brow: '#2a1e2a' };
export const CALKAN = { pal: { ...B, skin: '#e8b890', skinSh: '#c08a64', hair: '#1a1620', hairSh: '#0c0a10', hairHi: '#3a3442', iris: '#3a2a1a', irisDk: '#1a1008', irisLt: '#7a5a3a', shirt: '#4a4058', shirtSh: '#2e283a', vest: '#7a5a38', vestSh: '#56402a', vestHi: '#9a7a50', pants: '#2a2632', pantsSh: '#16141c', shoe: '#3a2a20', shoeSh: '#20160e', stone: '#5a3a7a' },
  locks: [L(-1.42, -34, -4, 0.22, 44.5, 0.05), L(1.42, -34, -4, 0.22, 44.5, -0.05), L(-0.5, -64, -46, 0.4, 47, -0.1), L(0.4, -64, -46, 0.4, 47, -0.1)], beard: '#1a1620', beardSh: '#0c0a10', vest: true, longPants: true, longSleeve: true, wide: 1.32, brow: '#0c0a10', head: 1.02 };
export const PUSAT = { pal: { ...B, skin: '#ffd8b8', skinSh: '#eaa888', hair: '#e86a2a', hairSh: '#b04414', hairHi: '#ffa060', iris: '#3a6a2a', irisDk: '#1a3a10', irisLt: '#8ac06a', shirt: '#5a4a6e', shirtSh: '#3c3050', pants: '#3a3448', pantsSh: '#22202c', shoe: '#5a3a2a', shoeSh: '#38221a', stone: '#5a3a7a' },
  locks: [L(-1.42, -34, -10, 0.2, 44.5, 0.05), L(1.42, -34, -10, 0.2, 44.5, -0.05), L(-0.6, -66, -52, 0.3, 47, -0.4), L(0.0, -68, -56, 0.3, 48, 0.4), L(0.6, -66, -52, 0.3, 47, -0.4)], ahoge: true, freckles: true, longPants: true, longSleeve: true, wide: 0.86, brow: '#b04414' };
// ---- Bölüm 3 kadrosu (İlk Ahit) ----
// KÖZPINAR: Deha, Karan, Alya — AYAZ: Mira, Pars, Baran, Liva (Ayaz takımı buz mavisi saç bandı takar). Silüetle ayırt edilir: gözlük+düzgün saç / iri+bantlı / at kuyruğu / uzun düz saç / dikenli / iri+kısa / çift topuz.
const AYAZ_BAND = '#8fdcff';
export const DEHA = { pal: { ...B, skin: '#eab98e', skinSh: '#c98d66', hair: '#1f2a48', hairSh: '#111830', hairHi: '#4a5c8a', iris: '#2a5a6a', irisDk: '#0e2a34', irisLt: '#6aaab8', shirt: '#f4f6fa', shirtSh: '#c4cad8', vest: '#2a9a8e', vestSh: '#1a6a62', vestHi: '#4ac0b2', pants: '#5a6272', pantsSh: '#3a4050', shoe: '#3a3e4a', shoeSh: '#22252e', stone: '#7ad8ff' },
  locks: [L(-1.42, -34, 2, 0.2, 44.5, 0.04), L(1.42, -34, 2, 0.2, 44.5, -0.04), L(-0.75, -62, -30, 0.34, 47, 0.32), L(-0.2, -64, -36, 0.32, 48, 0.32), L(0.38, -64, -32, 0.3, 48, 0.3), L(0.9, -60, -14, 0.24, 46.5, 0.1)],
  hl: [-38, -26, -6, 28], glasses: '#2a3a6a', vest: true, longPants: true, brow: '#111830', wide: 0.95 };
export const KARAN = { pal: { ...B, skin: '#e0a878', skinSh: '#bc7e54', hair: '#7a2e18', hairSh: '#4e1a0c', hairHi: '#b4532e', iris: '#6a3a1a', irisDk: '#2e1808', irisLt: '#b07a4a', shirt: '#e8572a', shirtSh: '#b23a14', pants: '#2e3a5a', pantsSh: '#1c243a', shoe: '#f4f4fa', shoeSh: '#c0c4d8', shoeRed: '#e8572a', stone: '#c08a4a' },
  locks: [L(-1.42, -34, -6, 0.22, 44.5, 0.05), L(1.42, -34, -6, 0.22, 44.5, -0.05), L(-0.8, -64, -48, 0.3, 47, -0.3), L(-0.3, -68, -52, 0.3, 48, 0.2), L(0.2, -68, -50, 0.3, 48, -0.2), L(0.7, -64, -46, 0.3, 47, 0.3)],
  hl: [-42, -28, -8, 26], band: '#ffffff', stripes: '#ffffff', longPants: true, longSleeve: true, wide: 1.32, thickBrow: true, brow: '#4e1a0c', head: 1.03 };
export const ALYA = { pal: { ...B, skin: '#f6d0ae', skinSh: '#dca482', hair: '#3a1f1c', hairSh: '#1e0e0c', hairHi: '#6a3a30', iris: '#c08a14', irisDk: '#5a3a04', irisLt: '#ffd25a', shirt: '#e8365a', shirtSh: '#b01e3e', pants: '#2a2632', pantsSh: '#16141c', shoe: '#ffd23a', shoeSh: '#c89a10', stone: '#ffe14a' },
  locks: [L(-1.42, -34, 24, 0.2, 44.5, 0.06), L(1.42, -34, 24, 0.2, 44.5, -0.06), L(-0.6, -62, -24, 0.32, 47, 0.28), L(0.0, -64, -30, 0.3, 48, 0.22), L(0.55, -62, -20, 0.3, 47, 0.2)],
  hl: [-36, -24, -4, 30], pony: true, band: '#ffd23a', longPants: true, longSleeve: true, blush: 'rgba(255,110,130,.3)', brow: '#1e0e0c', wide: 0.9 };
export const MIRA = { pal: { ...B, skin: '#fbe2cc', skinSh: '#e0b49a', hair: '#d6dcf2', hairSh: '#9aa2c8', hairHi: '#ffffff', iris: '#3a7ad0', irisDk: '#123a7a', irisLt: '#9ad0ff', shirt: '#2a5aa8', shirtSh: '#1a3a78', pants: '#f0f4fa', pantsSh: '#b8c2d8', shoe: '#2a3a5a', shoeSh: '#16203a', stone: '#9ad0ff' },
  locks: [L(-1.42, -34, 40, 0.24, 44.5, 0.03), L(1.42, -34, 40, 0.24, 44.5, -0.03), L(-1.05, -52, 34, 0.22, 46, 0.04), L(1.05, -52, 34, 0.22, 46, -0.04), L(-0.4, -64, -28, 0.36, 47.5, -0.05), L(0.35, -64, -30, 0.36, 47.5, 0.05)],
  hl: [-36, -24, -4, 30], longHair: 120, band: AYAZ_BAND, longPants: true, longSleeve: true, brow: '#7a82a8', wide: 0.9 };
export const PARS = { pal: { ...B, skin: '#f4c8a0', skinSh: '#d49a74', hair: '#ff6a1a', hairSh: '#c03a08', hairHi: '#ffb060', iris: '#c03a1a', irisDk: '#5a1006', irisLt: '#ff9a5a', shirt: '#3a7ac8', shirtSh: '#245694', pants: '#2a2a3a', pantsSh: '#16161e', shoe: '#ff6a1a', shoeSh: '#c03a08', stone: '#ff5a2a' },
  locks: [L(-1.42, -34, -14, 0.2, 44.5, 0.05), L(1.42, -34, -14, 0.2, 44.5, -0.05), L(-0.9, -60, -84, 0.22, 46, -0.35), L(-0.45, -64, -94, 0.22, 47, -0.2), L(0.0, -66, -100, 0.22, 48, 0.0), L(0.45, -64, -94, 0.22, 47, 0.2), L(0.9, -60, -84, 0.22, 46, 0.35), L(-0.2, -60, -26, 0.28, 48, 0.2)],
  hl: [-40, -26, -6, 26], band: AYAZ_BAND, longPants: true, brow: '#c03a08', thickBrow: true, wide: 0.95 };
export const BARAN = { pal: { ...B, skin: '#c98e62', skinSh: '#a46a42', hair: '#16141a', hairSh: '#08070a', hairHi: '#34303c', iris: '#3a2a1a', irisDk: '#160e06', irisLt: '#6a5a3a', shirt: '#5a6a7e', shirtSh: '#3a4656', pants: '#3a3a42', pantsSh: '#22222a', shoe: '#2a2a2e', shoeSh: '#141416', stone: '#a08a6a' },
  locks: [L(-1.42, -34, -16, 0.22, 44.5, 0.03), L(1.42, -34, -16, 0.22, 44.5, -0.03)],
  hl: [-46, -30, -10, 24], band: AYAZ_BAND, hood: true, longPants: true, longSleeve: true, wide: 1.45, thickBrow: true, brow: '#08070a', head: 0.98 };
export const LIVA = { pal: { ...B, skin: '#ffe0c4', skinSh: '#f0b49a', hair: '#ff8ac8', hairSh: '#d8569e', hairHi: '#ffc4e6', iris: '#3a9a4a', irisDk: '#145a1e', irisLt: '#9ae09a', shirt: '#7ad07a', shirtSh: '#4aa24e', pants: '#f4f0fa', pantsSh: '#c8c0d8', shoe: '#ff8ac8', shoeSh: '#d8569e', stone: '#ff9ad8' },
  locks: [L(-1.42, -34, 16, 0.2, 44.5, 0.06), L(1.42, -34, 16, 0.2, 44.5, -0.06), L(-0.6, -62, -22, 0.3, 47, 0.3), L(0.0, -64, -28, 0.3, 48, -0.2), L(0.6, -62, -22, 0.3, 47, -0.3)],
  hl: [-36, -24, -4, 30], buns: true, band: AYAZ_BAND, blush: 'rgba(255,100,150,.35)', freckles: true, brow: '#d8569e', wide: 0.85 };
export const TUG_AYAZ = { ...TUG, band: AYAZ_BAND };
export const CAST = { ediz: EDIZ, ege: EGE, tug: TUG, kutlu: KUTLU, nine: NINE, ayla: AYLA, calkan: CALKAN, pusat: PUSAT, deha: DEHA, karan: KARAN, alya: ALYA, mira: MIRA, pars: PARS, baran: BARAN, liva: LIVA, tug_ayaz: TUG_AYAZ };
export const HEIGHT = { ediz: 1, ege: 0.94, tug: 1.07, kutlu: 1.24, nine: 1.1, ayla: 1.2, calkan: 1.3, pusat: 1.18, deha: 0.98, karan: 1.08, alya: 1.0, mira: 1.05, pars: 0.97, baran: 1.14, liva: 0.9, tug_ayaz: 1.07 };

