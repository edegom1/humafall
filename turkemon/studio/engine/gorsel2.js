// GÖRSEL v2 — "TV anime" görünüm katmanı (Bölüm 1 ve 2 yönetmenleri kullanır).
// - bg(): arka planı ayrı tuvale çizip yakın planlarda alan derinliği bulanıklığı (suluboya arka plan hissi)
// - post(): yumuşak parlama (bloom), sıcak renk dengesi, vinyet
// - gemGlow(): elde tutulan taşın gerçek (eklemeli) ışığı, yıldız parıltıları, yüze vuran renkli ışık
import { ell, TAU } from './anime.js';
const W = 1920, H = 1080;
let BG = null, SM = null, SM2 = null;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// arka plan: draw(ctx2) çağrılır, sonra bulanıklıkla ana tuvale basılır
export function bg(ctx, draw, z) {
  const blur = Math.max(0, Math.min(9, (z - 1.5) * 2.6));
  if (blur < 0.6) { draw(ctx); return; }
  if (!BG) BG = mk(W, H); const b = BG.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.setTransform(ctx.getTransform()); draw(b);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${blur.toFixed(1)}px) saturate(1.08)`; ctx.drawImage(BG, 0, 0); ctx.filter = 'none';
  // atmosfer: uzak planı hafif aç (hava perspektifi)
  ctx.globalAlpha = Math.min(0.16, blur * 0.02); ctx.fillStyle = '#fff6ea'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// son işlem: parlama + renk + vinyet
export function post(ctx, o = {}) {
  const bloom = o.bloom ?? 0.22, warm = o.warm ?? 0.05, vig = o.vig ?? 0.32, night = !!o.night;
  if (!SM) { SM = mk(480, 270); SM2 = mk(480, 270); }
  const s = SM.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.filter = 'none'; s.clearRect(0, 0, 480, 270); s.drawImage(ctx.canvas, 0, 0, 480, 270);
  const s2 = SM2.getContext('2d'); s2.clearRect(0, 0, 480, 270); s2.filter = night ? 'blur(5px) brightness(1.25) contrast(1.6)' : 'blur(5px) brightness(1.05) contrast(1.9)'; s2.drawImage(SM, 0, 0); s2.filter = 'none';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = bloom; ctx.drawImage(SM2, 0, 0, W, H);
  ctx.globalAlpha = 1; if (warm) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = night ? `rgba(80,110,220,${warm * 2})` : `rgba(255,200,140,${warm * 2})`; ctx.fillRect(0, 0, W, H); }
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.42, W / 2, H * 0.5, H * 1.02); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, `rgba(10,6,24,${vig})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
// elde taş ışığı (ekran koordinatı x,y; r: ekran yarıçapı)
export function gemGlow(ctx, x, y, r, rgb, t, k = 1) {
  const p = 0.85 + 0.15 * Math.sin(t * 5.3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  const R = r * 7 * p; let g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${0.55 * k})`); g.addColorStop(0.25, `rgba(${rgb},${0.22 * k})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, `rgba(255,255,255,${0.45 * k})`); g.addColorStop(0.5, `rgba(${rgb},${0.45 * k})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  // yıldız parıltısı (4 kollu) + dönen ışık hüzmeleri
  ctx.fillStyle = `rgba(255,255,255,${0.85 * k})`;
  const star = (sx, sy, L, w) => { ctx.beginPath(); ctx.moveTo(sx, sy - L); ctx.quadraticCurveTo(sx + w, sy - w, sx + L, sy); ctx.quadraticCurveTo(sx + w, sy + w, sx, sy + L); ctx.quadraticCurveTo(sx - w, sy + w, sx - L, sy); ctx.quadraticCurveTo(sx - w, sy - w, sx, sy - L); ctx.fill(); };
  ctx.globalAlpha = 0.7; star(x, y - r * 0.4, r * 2.6 * p, r * 0.16); ctx.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { const a = t * 1.3 + i * TAU / 6, q = (t * 0.9 + i * 0.37) % 1; const d = r * (1.6 + q * 4.5); ctx.globalAlpha = (1 - q) * k; star(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * 0.7 * (1 - q * 0.5), r * 0.08); }
  ctx.globalAlpha = 0.14 * k; ctx.fillStyle = `rgb(${rgb})`; for (let i = 0; i < 8; i++) { const a = t * 0.4 + i * TAU / 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.05) * r * 12, y + Math.sin(a - 0.05) * r * 12); ctx.lineTo(x + Math.cos(a + 0.05) * r * 12, y + Math.sin(a + 0.05) * r * 12); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
