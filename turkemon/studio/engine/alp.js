// ALP — ana kahraman. Kafa ve saç SİLİNDİRİK koordinatlarla (φ, y, r) tanımlıdır → her açıda (ön, 3/4, yan, arka) aynı tasarım.
// Oran: ~5,2 baş boyu (TV anime 11 yaş). Işık: sol-üst. Gölgeler parça başına SERT şekillerdir (bulanık filtre yok).
import { part, ink, taper, pathOf, ell, rot, lerp, clamp, TAU, INK } from './anime.js';
export const ALP_PAL = { skin: '#ffdcbc', skinSh: '#f0ae8a', skinHi: '#fff1de', hair: '#7a4527', hairSh: '#4c2812', hairHi: '#b9743f', iris: '#8a4a1e', irisDk: '#3a1c0a', irisLt: '#d99a52', vest: '#27408a', vestSh: '#18285e', vestHi: '#4a6ac0', scarf: '#ff8a1f', scarfSh: '#d85a08', scarfHi: '#ffb455', shirt: '#fbfbff', shirtSh: '#c3cbe6', pants: '#cdb57c', pantsSh: '#a58d58', sock: '#fff', shoe: '#f4f4fa', shoeSh: '#c0c4d8', shoeRed: '#e23a3a', stone: '#31dccb', pack: '#f4c430', packSh: '#c99414' };
const S = ALP_PAL, sd = [-1, -1.1];
const PJ = (phi, y, r, th) => [r * Math.sin(phi + th), y, Math.cos(phi + th)];
// ---- SAÇ TUTAMLARI: [φ kökü, kök y, uç y, yarı genişlik(φ), r, kıvrım(φ), uç sivriliği]
const LOCKS = [
  // yan tutamlar (kulak önü, çene hizasına)
  { p: -1.42, y0: -34, y1: 26, w: 0.22, r: 44.5, c: 0.05 }, { p: 1.42, y0: -34, y1: 26, w: 0.22, r: 44.5, c: -0.05 },
  { p: -1.12, y0: -42, y1: 36, w: 0.2, r: 45.5, c: 0.08 }, { p: 1.12, y0: -42, y1: 36, w: 0.2, r: 45.5, c: -0.08 },
  // kakül: 5 katmanlı, ortadan ayrık, uçlar kaşın üstünde / yanlarda göz kenarına iner
  { p: -0.86, y0: -58, y1: -6, w: 0.3, r: 46, c: 0.22 }, { p: -0.5, y0: -62, y1: -16, w: 0.28, r: 47, c: 0.16 }, { p: -0.14, y0: -64, y1: -26, w: 0.25, r: 48, c: 0.1 },
  { p: 0.18, y0: -64, y1: -22, w: 0.26, r: 48, c: -0.1 }, { p: 0.52, y0: -62, y1: -14, w: 0.28, r: 47, c: -0.16 }, { p: 0.88, y0: -58, y1: -4, w: 0.3, r: 46, c: -0.22 },
];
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
  ell(ctx, ix, iy + 1, ir * 0.36 * Math.max(0.8, s), ir * 0.48); ctx.fillStyle = '#150a1e'; ctx.fill();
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
    const by = eyeY - 25 - (em === 'surprised' ? 7 : 0) + (em === 'sad' ? 0 : 0), a = em === 'angry' ? 0.38 : em === 'sad' ? -0.34 : em === 'surprised' ? 0 : -0.04; const bw = 15 * s; taper(ctx, [[q[0] - bw, by + (a * -bw * side) * 0.9 - side * 0], [q[0], by - 3 + (em === 'angry' ? 2 : 0)], [q[0] + bw, by + (a * bw * side) * 0.9]].map(([x, y]) => [x, y]), 4.4, S.hairSh); } }
  const nose = pj(0, 30, 41); if (nose[2] > 0) { taper(ctx, [[nose[0] - 1, nose[1] - 4], [nose[0] + 2 * Math.sign(Math.sin(th) || 1), nose[1] + 3.5], [nose[0] + 4 * Math.sign(Math.sin(th) || 1), nose[1] + 3]], 2.2, '#c47a5a'); }
  const mp = pj(0, 43, 38); if (mp[2] > 0.1) { ctx.save(); ctx.translate(mp[0], mp[1]); drawMouth(ctx, 0, 0, st.mouth || 'closed', clamp(mp[2] + 0.2, 0.5, 1)); ctx.restore(); }
  // yanak kızarıklığı (sert çizgiler)
  for (const side of [-1, 1]) { const q = pj(side * 0.78, 30, 38); if (q[2] > 0.25) { for (let i = 0; i < 3; i++) taper(ctx, [[q[0] - 6 + i * 4, q[1] + 2], [q[0] - 4 + i * 4, q[1] - 3]], 1.4, '#f08a8a'); } }
  // ben (sol yanak)
  const mole = pj(-0.9, 28, 38); if (mole[2] > 0.3) { ell(ctx, mole[0], mole[1], 1.8, 1.8); ctx.fillStyle = '#7a4527'; ctx.fill(); }
  drawBackCap(ctx, th, sway);
  front.forEach(dHair);
  // ahoge (antenli tutam)
  const ah = [[PJ(0.1, -62, 46, th)], [PJ(0.04, -72, 47, th)], [PJ(-0.1, -81, 47, th)]].map((a) => [a[0][0] + sway * 8, a[0][1]]); const ahP = [[ah[0][0] - 5, ah[0][1] + 4], [ah[1][0] - 3, ah[1][1]], [ah[2][0] + sway * 4, ah[2][1]], [ah[1][0] + 5, ah[1][1] + 3], [ah[0][0] + 5, ah[0][1] + 4]]; part(ctx, ahP, { fill: S.hair, shade: S.hairSh, hi: S.hairHi, sd, sw: 4, lw: 2.6 });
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
  tube(ctx, kn, an, 15, 11, S.skin, S.skinSh, 1.02, { sw: 4 }); // baldır
  tube(ctx, [kn[0] + (an[0] - kn[0]) * 0.55, kn[1] + (an[1] - kn[1]) * 0.55], an, 13.5, 11.5, S.sock, S.shirtSh, 1, { sw: 3 }); // çorap
  // ayakkabı
  const fa = a - k * 0.4; ctx.save(); ctx.translate(an[0], an[1] + 4); ctx.rotate(-fa * 0.35); part(ctx, [[-13, -10], [14, -8], [38, 2], [40, 10], [-14, 12]], { fill: S.shoe, shade: S.shoeSh, sd, sw: 6, lw: 3.2 }); part(ctx, [[-14, 5], [40, 5], [40, 11], [-14, 13]], { fill: S.shoeRed, lw: 0 }); ctx.restore();
  tube(ctx, hipP, kn, 20, 15.5, S.pants, S.pantsSh, 1.06, { sw: 6 }); // şort uyluk
  joint(ctx, kn, 13, S.skin); return an;
}
function armDraw(ctx, shP, A, tone) {
  const a = A.a, e = A.e, up = 70, lo = 66; const el = [shP[0] + Math.sin(a) * up, shP[1] + Math.cos(a) * up], wr = [el[0] + Math.sin(a + e) * lo, el[1] + Math.cos(a + e) * lo];
  tube(ctx, el, wr, 10.5, 8, S.skin, S.skinSh, 1.02, { sw: 4 });
  // el
  ctx.save(); ctx.translate(wr[0], wr[1]); ctx.rotate(-(a + e) + Math.PI); part(ctx, [[-8, -2], [-9, 10], [-4, 18], [5, 18], [9, 10], [8, -2]], { fill: S.skin, shade: S.skinSh, sd, sw: 4, lw: 2.8 }); part(ctx, [[8, 3], [15, 9], [13, 14], [7, 10]], { fill: S.skin, lw: 2.4 }); ctx.restore();
  tube(ctx, shP, el, 14, 11.5, S.shirt, S.shirtSh, 1.08, { sw: 5 }); // tişört kolu
  joint(ctx, el, 9, S.skin); return wr;
}
export function drawAlp(ctx, P = {}) {
  const f = P.face ?? 1, by = P.byaw ?? 0.45, bob = P.bob ?? 0, lean = P.lean ?? 0; const hip = P.hip || [{ a: 0.05, k: 0 }, { a: -0.05, k: 0 }], arm = P.arm || [{ a: 0.08, e: 0.2 }, { a: -0.08, e: 0.2 }];
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, bob);
  const pelvis = [0, -196], W = lerp(24, 36, by), sepX = lerp(0, 17, by);
  // arka bacak/kol (uzak)
  const farH = [pelvis[0] - sepX * 0.6, pelvis[1] + 4], nearH = [pelvis[0] + sepX * 0.6, pelvis[1] + 4];
  const far = P.step ? 1 : 0, near = 1 - far;
  const farShP = [-sepX * 1.2 + Math.sin(lean) * 140, -336 + 4], nearShP = [sepX * 1.2 + Math.sin(lean) * 140, -336 + 4];
  // sırt çantası + eşarp kuyruğu (arkada)
  ctx.save(); ctx.translate(Math.sin(lean) * 70 - 22 - (1 - by) * 8, -300); part(ctx, [[-18, -34], [14, -36], [20, 6], [22, 40], [-14, 46], [-24, 20]], { fill: S.pack, shade: S.packSh, sd, sw: 8, lw: 3.2 }); part(ctx, [[-14, -14], [8, -14], [10, 6], [-14, 6]], { fill: S.packSh, lw: 2.2 }); ctx.restore();
  legDraw(ctx, farH, hip[far], f); armDraw(ctx, farShP, arm[far]);
  // gövde
  ctx.save(); ctx.translate(pelvis[0], pelvis[1]); ctx.rotate(lean * 0.9);
  part(ctx, [[-W * 1.0, 0], [-W * 1.18, -50], [-W * 1.38, -128], [-W * 1.1, -148], [W * 1.1, -148], [W * 1.38, -128], [W * 1.18, -50], [W * 1.0, 0]], { fill: S.shirt, shade: S.shirtSh, sd, sw: 8, lw: 3.4 });
  // şort kemeri bölgesi
  part(ctx, [[-W * 1.02, 6], [-W * 1.0, -12], [W * 1.0, -12], [W * 1.02, 6], [W * 0.9, 24], [-W * 0.9, 24]], { fill: S.pants, shade: S.pantsSh, sd, sw: 6, lw: 3 });
  // yelek: iki ön panel (yan görünüşte tek panel), kıvrım çizgileri
  const vL = [[-W * 1.38, -128], [-W * 1.18, -50], [-W * 1.0, -4], [-W * 0.18, -8], [-W * 0.22, -100], [-W * 0.46, -146], [-W * 1.1, -148]]; const vR = vL.map(([x, y]) => [-x, y]);
  part(ctx, vL, { fill: S.vest, shade: S.vestSh, hi: S.vestHi, sd, sw: 7, hiw: 3, lw: 3 }); part(ctx, vR, { fill: S.vest, shade: S.vestSh, sd, sw: 7, lw: 3 });
  taper(ctx, [[-W * 0.9, -52], [-W * 0.6, -48], [-W * 0.4, -56]], 2.4, S.vestSh); taper(ctx, [[W * 0.9, -60], [W * 0.62, -56], [W * 0.44, -64]], 2.4, S.vestSh);
  // boyun taşı
  ell(ctx, 0, -134, 8, 9); ctx.fillStyle = S.stone; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, -2.5, -137, 2.6, 2.6); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  // yakın bacak/kol
  legDraw(ctx, nearH, hip[near], f); armDraw(ctx, nearShP, arm[near]);
  // kafa
  ctx.save(); ctx.translate(Math.sin(lean) * 150 + (P.hx ?? 0), -336 - 98 + (P.hy ?? 0)); ctx.scale(1.2, 1.2); const H = { ...(P.head || {}) }; H.yaw = (H.yaw ?? 0.5) * 1; drawHead(ctx, H); ctx.restore();
  // eşarp: boyun halkası + gravite eğrisiyle arkaya sallanan kuyruk
  ctx.save(); ctx.translate(Math.sin(lean) * 130 + 2, -322); const sc = P.scarf ?? 0;
  part(ctx, [[-30, -4], [-24, -16], [0, -19], [26, -16], [32, -4], [24, 10], [0, 13], [-24, 10]], { fill: S.scarf, shade: S.scarfSh, hi: S.scarfHi, sd, sw: 5, hiw: 3, lw: 3 });
  part(ctx, [[-14, 2], [-34 - sc * 14, 12 + sc * 4], [-60 - sc * 30, 24 + sc * 10 - sc * 12], [-82 - sc * 40, 34 + sc * 8 - sc * 18], [-70 - sc * 34, 46 + sc * 8 - sc * 14], [-48 - sc * 20, 38 - sc * 4], [-24, 26], [-8, 16]], { fill: S.scarf, shade: S.scarfSh, sd, sw: 5, lw: 3 });
  ctx.restore();
  ctx.restore();
}
