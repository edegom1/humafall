// KID — parametrik karakter motoru (Ediz, Ege, Tuğ, Kutlu Hoca, Nine). alp.js'ten türetildi; pilot alp.js'i kullanmaya devam eder.
// ALP/EDİZ — ana kahraman. Kafa ve saç SİLİNDİRİK koordinatlarla (φ, y, r) tanımlıdır → her açıda (ön, 3/4, yan, arka) aynı tasarım.
// Oran: ~5,2 baş boyu (TV anime 11 yaş). Işık: sol-üst. Gölgeler parça başına SERT şekillerdir (bulanık filtre yok).
import { part, ink, taper, pathOf, ell, rot, lerp, clamp, TAU, INK } from './anime.js';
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
// ---- YÜZ KONTURU: y'ye göre yarıçap
const FACE_Y = [-52, -34, -14, 8, 24, 36, 45, 51]; const FACE_R = [36, 43, 44, 42, 36, 26, 13, 5];
const faceR = (y) => { for (let i = 0; i < FACE_Y.length - 1; i++) if (y <= FACE_Y[i + 1]) { const u = (y - FACE_Y[i]) / (FACE_Y[i + 1] - FACE_Y[i]); return lerp(FACE_R[i], FACE_R[i + 1], clamp(u, 0, 1)); } return 4; };
function faceOutline(th) {
  const L = [], R = [], ys = [-48, -30, -10, 8, 22, 34, 43, 50];
  for (const y of ys) { const r = faceR(y); L.push([-r * 0.995, y]); R.push([r * 0.995, y]); }
  // çene ucu yön tarafına kayar (3/4 ve profil için)
  const chinX = 7 * Math.sin(th) * 2.4; const nb = Math.max(0, Math.sin(Math.abs(th))) * Math.sign(th || 1); const pts = [...L, [chinX, 53], ...R.reverse()]; if (Math.abs(th) > 0.7) { const k = Math.sign(th); /* profil: burun ve çene çıkıntısı */ pts.forEach((p) => { if (p[1] > 18 && p[1] < 40) p[0] += k * 3.5 * (Math.abs(th) - 0.7) * (k * p[0] > 0 ? 1 : 0); }); }
  return pts;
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
// ---- KAFA
export function drawHead(ctx, st = {}) {
  const th = st.yaw ?? 0; ctx.save(); ctx.rotate(st.tilt ?? 0);
  const locks = LOCKS.map((L) => ({ L, d: lockDepth(L, th) }));
  const sway = st.sway ?? 0;
  const back = locks.filter((q) => q.d < 0).sort((a, b) => a.d - b.d), front = locks.filter((q) => q.d >= 0).sort((a, b) => a.d - b.d);
  const dHair = (q) => { const pts = lockPts(q.L, th, sway * (q.L.y1 > 0 ? 1 : 0.5)); part(ctx, pts, { fill: S.hair, shade: S.hairSh, hi: q.d > 0.2 ? S.hairHi : null, sd, sw: 7, hiw: 4, lw: 2.6 }); };
  // arka saç gövdesi (kafatası kubbe)
  const dome = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); dome.push([-48 * Math.cos(a), -6 - 56 * Math.sin(a)]); } for (const [x, y] of [[44, 4], [30, 30], [0, 34], [-30, 30], [-44, 4]].slice(0, 5)) dome.push([x * 1.0, y * 0.8]);
  if (C.curly) { for (let i = 0; i <= 12; i++) { const a = Math.PI * (-0.08 + 1.16 * i / 12); const x = -50 * Math.cos(a), y = -6 - 58 * Math.sin(a); ell(ctx, x * 1.06, y * 1.04, 17, 17); ctx.fillStyle = S.hair; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); } }
  if (C.headscarf) { part(ctx, [[-56, -10], [-52, -50], [-30, -72], [0, -78], [30, -72], [52, -50], [56, -10], [54, 30], [40, 58], [0, 70], [-40, 58], [-54, 30]], { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 10, hiw: 5, lw: 3 });
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.65; ell(ctx, 40 * Math.cos(a), -20 + 44 * Math.sin(a), 3, 3); ctx.fillStyle = C.dot || '#fff6d0'; ctx.fill(); } }
  part(ctx, dome, { fill: S.hair, shade: S.hairSh, sd, sw: 10, lw: 3 });
  back.forEach(dHair);
  // boyun
  part(ctx, [[-12, 34], [-11, 62], [11, 62], [12, 34]], { fill: S.skin, shade: S.skinSh, sd, sw: 6, lw: 3 });
  // kulaklar (görünürse)
  for (const side of [-1, 1]) { const dd = Math.cos(side * Math.PI / 2 + th); if (dd > -0.05) { const x = 42 * Math.sin(side * Math.PI / 2 + th), sc = clamp(Math.abs(Math.sin(side * Math.PI / 2 + th)) * 0 + 0.55 + dd * 0.5, 0.35, 1); part(ctx, [[x, 6], [x + side * 9 * sc, 8], [x + side * 10 * sc, 20], [x + side * 3, 28], [x, 24]], { fill: S.skin, shade: S.skinSh, sd, sw: 4, lw: 2.4 }); } }
  // yüz
  const fo = faceOutline(th); part(ctx, fo, { fill: S.skin, shade: S.skinSh, hi: S.skinHi, sd: [-0.9, -0.7], sw: 8, hiw: 4, lw: 3.2 });
  // alın gölgesi (kakül altı): ön tutamların kopyası aşağı kaydırılıp yüze kırpılır
  ctx.save(); pathOf(ctx, fo, true); ctx.clip(); ctx.translate(0, 11); for (const q of front.filter((q) => q.L.y0 < -50)) { pathOf(ctx, lockPts(q.L, th, sway), true); ctx.fillStyle = S.skinSh; ctx.fill(); } ctx.restore();
  // yüz özellikleri
  const R = 38, lookTh = th, pj = (phi, y, r = R) => PJ(phi, y, r, lookTh);
  const eyeY = 14, em = st.emo || 'neutral';
  for (const side of [-1, 1]) { const q = pj(side * 0.5, eyeY, 41); if (q[2] > 0.12) { const s = clamp(q[2] + 0.18, 0.4, 1); drawEye(ctx, q[0], q[1], s, side, { open: (st.blink ? 0.05 : (st.open ?? 1)) * (em === 'surprised' ? 1.18 : em === 'angry' ? 0.82 : 1), lx: (st.lx ?? 0), ly: (st.ly ?? 0), sad: em === 'sad' }, th);
    // kaş
    const by = eyeY - 25 - (em === 'surprised' ? 7 : 0) + (em === 'sad' ? 0 : 0), a = em === 'angry' ? 0.38 : em === 'sad' ? -0.34 : em === 'surprised' ? 0 : -0.04; const bw = 15 * s; taper(ctx, [[q[0] - bw, by + (a * -bw * side) * 0.9 - side * 0], [q[0], by - 3 + (em === 'angry' ? 2 : 0)], [q[0] + bw, by + (a * bw * side) * 0.9]].map(([x, y]) => [x, y]), 4.4, C.brow || S.hairSh); } }
  const nose = pj(0, 30, 41); if (nose[2] > 0) { taper(ctx, [[nose[0] - 1, nose[1] - 4], [nose[0] + 2 * Math.sign(Math.sin(th) || 1), nose[1] + 3.5], [nose[0] + 4 * Math.sign(Math.sin(th) || 1), nose[1] + 3]], 2.2, '#c47a5a'); }
  if (C.beard) { const b = pj(0, 40, 40)[0]; part(ctx, [[b - 40, 20], [b - 30, 40], [b - 18, 70], [b, 96], [b + 18, 70], [b + 30, 40], [b + 40, 20], [b + 22, 34], [b + 12, 50], [b - 12, 50], [b - 22, 34]], { fill: C.beard, shade: C.beardSh, sd, sw: 6, lw: 2.6 }); part(ctx, [[b - 22, 39], [b - 8, 35], [b, 37], [b + 8, 35], [b + 22, 39], [b + 10, 42], [b - 10, 42]], { fill: C.beard, shade: C.beardSh, sd, sw: 3, lw: 2.2 }); }
  const mp = pj(0, 43, 38); if (mp[2] > 0.1) { ctx.save(); ctx.translate(mp[0], mp[1]); drawMouth(ctx, 0, 0, st.mouth || 'closed', clamp(mp[2] + 0.2, 0.5, 1)); ctx.restore(); }
  if (C.freckles) for (const side of [-1, 1]) { const q = pj(side * 0.62, 27, 38); if (q[2] > 0.2) for (let i = 0; i < 4; i++) { ell(ctx, q[0] - 6 + (i % 2) * 7 + i, q[1] - 3 + (i >> 1) * 5, 1.6, 1.6); ctx.fillStyle = '#c9783e'; ctx.fill(); } }
  if (C.wrinkles) for (const side of [-1, 1]) { const q = pj(side * 0.5, 14, 41); if (q[2] > 0.2) { taper(ctx, [[q[0] + side * 16, q[1] + 6], [q[0] + side * 22, q[1] + 10]], 1.4, '#b0785a'); taper(ctx, [[q[0] - 10, q[1] + 16], [q[0] + 8, q[1] + 17]], 1.2, '#c08a6a'); } }
  // yanak kızarıklığı (sert çizgiler)
  for (const side of [-1, 1]) { const q = pj(side * 0.78, 30, 38); if (q[2] > 0.25) { for (let i = 0; i < 3; i++) taper(ctx, [[q[0] - 6 + i * 4, q[1] + 2], [q[0] - 4 + i * 4, q[1] - 3]], 1.4, '#f08a8a'); } }
  // ben (sol yanak)
  const mole = pj(-0.9, 28, 38); if (C.mole && mole[2] > 0.3) { ell(ctx, mole[0], mole[1], 1.8, 1.8); ctx.fillStyle = '#7a4527'; ctx.fill(); }
  drawBackCap(ctx, th, sway);
  front.forEach(dHair);
  // ahoge (antenli tutam)
  if (C.ahoge) { const ah = [[PJ(0.1, -62, 46, th)], [PJ(0.04, -72, 47, th)], [PJ(-0.1, -81, 47, th)]].map((a) => [a[0][0] + sway * 8, a[0][1]]); const ahP = [[ah[0][0] - 5, ah[0][1] + 4], [ah[1][0] - 3, ah[1][1]], [ah[2][0] + sway * 4, ah[2][1]], [ah[1][0] + 5, ah[1][1] + 3], [ah[0][0] + 5, ah[0][1] + 4]]; part(ctx, ahP, { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 4, lw: 2.6 }); }
  if (C.glasses) { const g = [-1, 1].map((sd2) => pj(sd2 * 0.5, 14, 41)).filter((q) => q[2] > 0.12); g.forEach((q) => { ell(ctx, q[0], q[1], 19 * clamp(q[2] + 0.2, 0.5, 1), 18); ctx.fillStyle = 'rgba(220,240,255,.18)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3a2a1a'; ctx.stroke(); taper(ctx, [[q[0] - 10, q[1] - 8], [q[0] - 4, q[1] - 12]], 2.4, 'rgba(255,255,255,.85)'); }); if (g.length === 2) { taper(ctx, [[g[0][0] + 17, g[0][1] - 2], [(g[0][0] + g[1][0]) / 2, g[0][1] - 6], [g[1][0] - 17, g[1][1] - 2]], 3.4, '#3a2a1a'); } }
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
const GEM = { ege: ['#bfe6ff', '#4a9cf0', '#1e4fa8'], ediz: ['#c8fff4', '#31dccb', '#127a78'] };
export function drawGem(ctx, g) {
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
  const pelvis = [0, -196], W = lerp(24, 36, by) * (C.wide || 1), sepX = lerp(0, 17, by);
  // arka bacak/kol (uzak)
  const farH = [pelvis[0] - sepX * 0.6, pelvis[1] + 4], nearH = [pelvis[0] + sepX * 0.6, pelvis[1] + 4];
  const far = P.step ? 1 : 0, near = 1 - far;
  const farShP = [-sepX * 1.2 + Math.sin(lean) * 140, -336 + 4], nearShP = [sepX * 1.2 + Math.sin(lean) * 140, -336 + 4];
  // sırt çantası + eşarp kuyruğu (arkada)
  if (C.pack) { const k = C.pack; ctx.save(); ctx.translate(Math.sin(lean) * 70 - 22 - (1 - by) * 8 - (k - 1) * 14, -300 + (k - 1) * 20); ctx.scale(k, k); part(ctx, [[-18, -34], [14, -36], [20, 6], [22, 40], [-14, 46], [-24, 20]], { fill: S.pack, shade: S.packSh, sd, sw: 8, lw: 3.2 }); part(ctx, [[-14, -14], [8, -14], [10, 6], [-14, 6]], { fill: S.packSh, lw: 2.2 }); ctx.restore(); }
  if (C.hood) { ctx.save(); ctx.translate(Math.sin(lean) * 140 - 8, -352); part(ctx, [[-46, 10], [-40, -30], [-10, -46], [26, -40], [44, -6], [30, 22], [-20, 24]], { fill: S.shirt, shade: S.shirtSh, sd, sw: 8, lw: 3 }); ctx.restore(); }
  legDraw(ctx, farH, hip[far], f); armDraw(ctx, farShP, arm[far]); if (C.robe) legDraw(ctx, nearH, hip[near], f);
  // gövde
  ctx.save(); ctx.translate(pelvis[0], pelvis[1]); ctx.rotate(lean * 0.9);
  part(ctx, [[-W * 1.0, 0], [-W * 1.18, -50], [-W * 1.38, -128], [-W * 1.1, -148], [W * 1.1, -148], [W * 1.38, -128], [W * 1.18, -50], [W * 1.0, 0]], { fill: S.shirt, shade: S.shirtSh, sd, sw: 8, lw: 3.4 });
  if (C.robe) { const fl = 1 + 0.25 * Math.abs(Math.sin(hip[0].a)); part(ctx, [[-W * 1.1, -30], [-W * 1.6 * fl, 150], [-W * 0.4, 164], [W * 0.5, 164], [W * 1.6 * fl, 150], [W * 1.1, -30]], { fill: S.pants, shade: S.pantsSh, hi: S.pantsHi, sd, sw: 10, hiw: 4, lw: 3.4 }); taper(ctx, [[0, -10], [-4, 80], [-2, 160]], 2.6, S.pantsSh); }
  // şort kemeri bölgesi
  part(ctx, [[-W * 1.02, 6], [-W * 1.0, -12], [W * 1.0, -12], [W * 1.02, 6], [W * 0.9, 24], [-W * 0.9, 24]], { fill: S.pants, shade: S.pantsSh, sd, sw: 6, lw: 3 });
  // yelek: iki ön panel (yan görünüşte tek panel), kıvrım çizgileri
  if (C.bib) { part(ctx, [[-W * 0.7, -4], [-W * 0.72, -104], [W * 0.72, -104], [W * 0.7, -4]], { fill: S.vest, shade: S.vestSh, sd, sw: 6, lw: 3 }); taper(ctx, [[-W * 0.6, -104], [-W * 0.9, -146]], 7, S.vestSh); taper(ctx, [[W * 0.6, -104], [W * 0.9, -146]], 7, S.vestSh); for (const x of [-W * 0.52, W * 0.52]) { ell(ctx, x, -98, 4.5, 4.5); ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); } part(ctx, [[-W * 0.36, -70], [W * 0.36, -70], [W * 0.32, -40], [-W * 0.32, -40]], { fill: S.vestSh, lw: 2 }); }
  if (C.stripes) for (let yy = -136; yy < -10; yy += 22) { if (!C.bib || yy < -110) { ctx.save(); ctx.beginPath(); ctx.rect(-W * 1.4, yy, W * 2.8, 8); ctx.clip(); part(ctx, [[-W * 1.0, 0], [-W * 1.18, -50], [-W * 1.38, -128], [-W * 1.1, -148], [W * 1.1, -148], [W * 1.38, -128], [W * 1.18, -50], [W * 1.0, 0]], { fill: C.stripes, lw: 0 }); ctx.restore(); } }
  if (C.star) { ctx.save(); ctx.translate(-W * 0.45, -100); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = i / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); taper(ctx, [[0, -146], [0, -70], [0, 0]], 2.6, S.shirtSh); }
  const vL = [[-W * 1.38, -128], [-W * 1.18, -50], [-W * 1.0, -4], [-W * 0.18, -8], [-W * 0.22, -100], [-W * 0.46, -146], [-W * 1.1, -148]]; const vR = vL.map(([x, y]) => [-x, y]);
  if (C.vest) part(ctx, vL, { fill: S.vest, shade: S.vestSh, hi: S.vestHi, sd, sw: 7, hiw: 3, lw: 3 }); if (C.vest) part(ctx, vR, { fill: S.vest, shade: S.vestSh, sd, sw: 7, lw: 3 });
  if (C.vest) taper(ctx, [[-W * 0.9, -52], [-W * 0.6, -48], [-W * 0.4, -56]], 2.4, S.vestSh); taper(ctx, [[W * 0.9, -60], [W * 0.62, -56], [W * 0.44, -64]], 2.4, S.vestSh);
  // boyun taşı
  if (S.stone) { ell(ctx, 0, -134, 8, 9); ctx.fillStyle = S.stone; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, -2.5, -137, 2.6, 2.6); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
  // yakın bacak/kol
  if (!C.robe) legDraw(ctx, nearH, hip[near], f); armDraw(ctx, nearShP, { ...arm[near], staff: C.staff });
  // kafa
  ctx.save(); ctx.translate(Math.sin(lean) * 150 + (P.hx ?? 0), -336 - 98 + (P.hy ?? 0)); ctx.scale(1.2 * (C.head || 1), 1.2 * (C.head || 1)); const H = { ...(P.head || {}) }; H.yaw = (H.yaw ?? 0.5) * 1; drawHead(ctx, H); ctx.restore();
  if (!C.scarf) { ctx.restore(); return; }
  // eşarp: boyun halkası + gravite eğrisiyle arkaya sallanan kuyruk
  ctx.save(); ctx.translate(Math.sin(lean) * 130 + 2, -322); const sc = P.scarf ?? 0;
  part(ctx, [[-30, -4], [-24, -16], [0, -19], [26, -16], [32, -4], [24, 10], [0, 13], [-24, 10]], { fill: S.scarf, shade: S.scarfSh, hi: S.scarfHi, sd, sw: 5, hiw: 3, lw: 3 });
  part(ctx, [[-14, 2], [-34 - sc * 14, 12 + sc * 4], [-60 - sc * 30, 24 + sc * 10 - sc * 12], [-82 - sc * 40, 34 + sc * 8 - sc * 18], [-70 - sc * 34, 46 + sc * 8 - sc * 14], [-48 - sc * 20, 38 - sc * 4], [-24, 26], [-8, 16]], { fill: S.scarf, shade: S.scarfSh, sd, sw: 5, lw: 3 });
  ctx.restore();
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
export const CAST = { ediz: EDIZ, ege: EGE, tug: TUG, kutlu: KUTLU, nine: NINE, ayla: AYLA, calkan: CALKAN, pusat: PUSAT };
export const HEIGHT = { ediz: 1, ege: 0.94, tug: 1.07, kutlu: 1.24, nine: 1.1, ayla: 1.2, calkan: 1.3, pusat: 1.18 };

