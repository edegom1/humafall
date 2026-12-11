// TÜRKEMON stüdyo çekirdeği: anime çizim ilkelleri.
// - smooth(): kontrol noktalarından Catmull-Rom → bezier kapalı/açık eğri
// - part(): tek parça = taban renk + SERT gölge şekli (parçanın kendi formunu kayıkla ofsetleyerek, bulanıklık YOK) + parlama + değişken kalınlıkta kontur
// - taper(): iki uçta incelen mürekkep çizgisi (kirpik, saç tutamı çizgisi)
export const TAU = Math.PI * 2, INK = '#241a38';
export let INKK = 1; export const setInk = (k) => { INKK = k; };
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function pathOf(ctx, pts, closed = true, append = false) {
  const n = pts.length; if (!append) ctx.beginPath(); if (n < 2) return; ctx.moveTo(pts[0][0], pts[0][1]);
  const P = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (closed) ctx.closePath();
}
// o: {fill, shade, hi, sd:[dx,dy] gölge yönü(ışığa ters), sw: gölge kalınlığı, lw: kontur, line}
export function part(ctx, pts, o = {}) {
  const { fill = '#fff', shade = null, hi = null, sd = [-1, -1.15], sw = 9, lw = 3.2, line = INK, hiw = 5, closed = true } = o;
  pathOf(ctx, pts, closed); ctx.fillStyle = fill; ctx.fill();
  if (shade) { // sert gölge: şekil, ışık yönünün TERSİNE kaydırılmış kopyasının dışında kalan bant
    ctx.save(); pathOf(ctx, pts, closed); ctx.clip();
    ctx.beginPath(); ctx.rect(-3000, -3000, 6000, 6000); const m = ctx.getTransform(); ctx.save(); ctx.translate(sd[0] * sw, sd[1] * sw); pathOf(ctx, pts, closed, true); ctx.restore(); ctx.fillStyle = shade; ctx.fill('evenodd'); ctx.restore();
  }
  if (hi) { ctx.save(); pathOf(ctx, pts, closed); ctx.clip(); ctx.beginPath(); ctx.rect(-3000, -3000, 6000, 6000); ctx.save(); ctx.translate(-sd[0] * hiw, -sd[1] * hiw); pathOf(ctx, pts, closed, true); ctx.restore(); ctx.fillStyle = hi; ctx.fill('evenodd'); ctx.restore(); }
  if (lw) ink(ctx, pts, lw, line, closed);
}
// Değişken kalınlık: alt-sağ kenarlar kalın (ışık sol-üstten), üst-sol ince — gerçek anime kontur ağırlığı hissi
export function ink(ctx, pts, lw = 3, col = INK, closed = true) {
  lw *= INKK;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col;
  pathOf(ctx, pts, closed); ctx.lineWidth = lw * 0.78; ctx.stroke();
  ctx.translate(lw * 0.32, lw * 0.4); pathOf(ctx, pts, closed); ctx.lineWidth = lw * 0.62; ctx.stroke(); ctx.restore();
}
// Uçları incelen mürekkep çizgisi (açık eğri): p0→pN, ortada kalınlık w
export function taper(ctx, pts, w = 4, col = INK, k = 0.5) {
  w *= 0.45 + 0.55 * INKK;
  const N = 28, seg = []; // örnekle
  const n = pts.length, P = (i) => pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); for (let s = 0; s < N / (n - 1) + 1; s++) { const t = s / (N / (n - 1) + 1); const t2 = t * t, t3 = t2 * t; seg.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  seg.push(pts[n - 1]); const m = seg.length, L = [], R = [];
  for (let i = 0; i < m; i++) { const a = seg[Math.max(0, i - 1)], b = seg[Math.min(m - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const u = i / (m - 1), th = w * Math.sin(Math.PI * Math.pow(u, 0.7)) * 0.5 + 0.2; L.push([seg[i][0] - dy * th, seg[i][1] + dx * th]); R.push([seg[i][0] + dy * th, seg[i][1] - dx * th]); }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (let i = m - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
export const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export function ell(ctx, x, y, rx, ry, a = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, TAU); }
// yumuşak ama bulanıksız parıltı: konsantrik düz halkalar (anime tarzı bantlı ışık)
export function glowBands(ctx, x, y, r, rgb, a = 1, n = 4) { for (let i = 0; i < n; i++) { const u = (i + 1) / n; ctx.fillStyle = `rgba(${rgb},${(0.1 + 0.16 * (1 - u)) * a})`; ell(ctx, x, y, r * u, r * u); ctx.fill(); } }
