// Anime tarzı dinozor karakterleri (Miniş, Dubiş, Gugiş), yumurta, meyve ve duygu ikonları. Hepsi Canvas ile çizilir.
import { clamp, lerp, TAU } from './util.js';
import { OUT, fillStroke, ell, rrect, star, glow, mixHex } from './draw.js';

export const SPECS = {
  minis: { id: 'minis', name: 'Miniş', color: '#2fd0b8', dark: '#1b9a8c', belly: '#d9fff4', accent: '#ffd23f', bubble: '#e9fffb', tag: '#18a898', head: { x: 12, y: -168 }, voice: { pitch: 1.55, rate: 1.15 } },
  dubis: { id: 'dubis', name: 'Dubiş', color: '#ff9eb5', dark: '#e0708f', belly: '#fff0d6', accent: '#ffcf70', bubble: '#fff1f5', tag: '#e0587f', head: { x: 36, y: -250 }, voice: { pitch: 0.75, rate: 0.88 } },
  pasta: { id: 'pasta', name: 'Pasta', color: '#ffe27a', dark: '#f0b43c', belly: '#fffbe0', accent: '#ff9ec4', bubble: '#fffbe0', tag: '#e0a020', head: { x: 12, y: -168 }, voice: { pitch: 2.0, rate: 1.1 } },
  gugis: { id: 'gugis', name: 'Gugiş', color: '#b79bff', dark: '#8465e0', belly: '#f1e9ff', accent: '#ffbf47', bubble: '#f4efff', tag: '#7a56e0', head: { x: 70, y: -350 }, voice: { pitch: 1.1, rate: 1.0 } },
};

export function makeActor(id, x = 0, y = 600) {
  return { id, x, y, facing: 1, scale: 1, sx: 1, sy: 1, ox: 0, tilt: 0, jump: 0, mouth: 0, blink: 0, wide: 0, smile: 0.4, lid: id === 'dubis' ? 0.3 : 0, brow: 0, lookX: 0, lookY: 0, walk: 0, phase: Math.random() * 6, beak: 0, armUp: 0, hold: null, emo: null, emoT: -9, sweat: 0, shake: 0, hidden: false, blinkNext: 1 + Math.random() * 3, z: 0 };
}

function eye(ctx, x, y, r, a, skin) {
  const open = Math.max(0.06, 1 - a.blink) * (1 + a.wide * 0.18);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, open);
  ell(ctx, 0, 0, r * (1 + a.wide * 0.18), r * 1.15); fillStroke(ctx, '#fff', 4);
  const pr = r * (0.66 - a.wide * 0.24), px = clamp(a.lookX, -1, 1) * r * 0.38, py = clamp(a.lookY, -1, 1) * r * 0.34;
  ell(ctx, px, py, pr, pr * 1.18); ctx.fillStyle = '#2a2140'; ctx.fill();
  ell(ctx, px + pr * 0.32, py - pr * 0.42, pr * 0.34, pr * 0.34); ctx.fillStyle = '#fff'; ctx.fill();
  ell(ctx, px - pr * 0.35, py + pr * 0.35, pr * 0.16, pr * 0.16); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
  if (a.lid > 0.02) { ctx.save(); ell(ctx, 0, 0, r * 1.05, r * 1.18); ctx.clip(); ctx.fillStyle = skin; ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * (0.4 + 2.2 * a.lid) * 0.9 + 0.01); ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 1.4 + r * (0.4 + 2.2 * a.lid) * 0.9); ctx.lineTo(r * 1.2, -r * 1.4 + r * (0.4 + 2.2 * a.lid) * 0.9); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function brow(ctx, x, y, len, tilt, w = 5) { ctx.beginPath(); ctx.moveTo(x - len / 2, y + tilt * 7); ctx.lineTo(x + len / 2, y - tilt * 7); ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke(); }
function mouth(ctx, x, y, w, a) {
  const o = a.mouth;
  if (o > 0.08) { ell(ctx, x, y + o * 5, w * (0.38 + 0.18 * o), 3 + o * w * 0.42); fillStroke(ctx, '#6a2142', 4); ctx.save(); ell(ctx, x, y + o * 5, w * (0.38 + 0.18 * o) - 2, 3 + o * w * 0.42 - 2); ctx.clip(); ell(ctx, x, y + o * w * 0.5 + 8, w * 0.28, w * 0.22); ctx.fillStyle = '#ff7a9a'; ctx.fill(); ctx.restore(); }
  else { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + a.smile * w * 0.5, x + w / 2, y); ctx.lineWidth = 4.5; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke(); }
}
function blush(ctx, x, y, r, s = 1) { ctx.save(); ctx.globalAlpha = 0.55 * s; ell(ctx, x, y, r, r * 0.6); ctx.fillStyle = '#ff6f91'; ctx.fill(); ctx.restore(); }
function shadow(ctx, w) { ctx.save(); ctx.globalAlpha = 0.22; ell(ctx, 0, 4, w, w * 0.16); ctx.fillStyle = '#10302a'; ctx.fill(); ctx.restore(); }

function drawMinis(ctx, a, t, P) {
  const sw = Math.sin(a.phase), bob = Math.abs(sw) * 7 * a.walk + Math.sin(t * 3.2) * 1.6; ctx.translate(0, -bob);
  const wag = Math.sin(t * 9 + 1) * 0.16 + sw * 0.18 * a.walk;
  ctx.beginPath(); ctx.moveTo(-26, -72); ctx.bezierCurveTo(-58, -76, -84, -64 + wag * 40, -102, -34 + wag * 70); ctx.bezierCurveTo(-82, -42 + wag * 30, -56, -34, -24, -36); ctx.closePath(); fillStroke(ctx, P.color);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); const x = -30 - i * 18, y = -62 + i * 10 - wag * 8 * i; ctx.moveTo(x, y); ctx.lineTo(x - 8, y - 18); ctx.lineTo(x + 8, y - 6); ctx.closePath(); fillStroke(ctx, P.accent, 3.5); }
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 15, -28 + bob); ctx.rotate(Math.sin(a.phase + (s > 0 ? 0 : Math.PI)) * 0.75 * a.walk); rrect(ctx, -8, 0, 17, 28, 8); fillStroke(ctx, s > 0 ? P.color : P.dark); ell(ctx, 7, 27, 15, 8); fillStroke(ctx, s > 0 ? P.color : P.dark); ctx.restore(); }
  ell(ctx, 0, -64, 40, 46); fillStroke(ctx, P.color); ell(ctx, 9, -56, 23, 33); ctx.fillStyle = P.belly; ctx.fill();
  ctx.save(); ctx.translate(26, -70); ctx.rotate(-a.armUp * 1.9 + Math.sin(a.phase) * 0.4 * a.walk); rrect(ctx, -5, 0, 12, 28, 6); fillStroke(ctx, P.dark, 4); ell(ctx, 1, 28, 8, 6); fillStroke(ctx, P.dark, 3); ctx.restore();
  ell(ctx, 14, -122, 48, 43); fillStroke(ctx, P.color);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); const x = -6 + i * 18; ctx.moveTo(x, -158 + Math.abs(i - 1) * 4); ctx.lineTo(x + 7, -178 + Math.abs(i - 1) * 6); ctx.lineTo(x + 15, -156 + Math.abs(i - 1) * 4); ctx.closePath(); fillStroke(ctx, P.accent, 3.5); }
  eye(ctx, 2, -126, 15, a, P.color); eye(ctx, 36, -128, 15, a, P.color);
  brow(ctx, 2, -150 - a.wide * 5, 20, a.brow * -1, 4.5); brow(ctx, 36, -152 - a.wide * 5, 20, a.brow, 4.5);
  blush(ctx, -10, -102, 11); blush(ctx, 48, -104, 11); ctx.fillStyle = OUT; ell(ctx, 52, -118, 2.4, 3); ctx.fill(); ell(ctx, 46, -118, 2.4, 3); ctx.fill();
  mouth(ctx, 24, -100, 22, a);
}
function drawDubis(ctx, a, t, P) {
  const sw = Math.sin(a.phase), bob = Math.abs(sw) * 7 * a.walk + Math.sin(t * 2.2) * 2.4; ctx.translate(0, -bob); ctx.rotate(sw * 0.07 * a.walk);
  ctx.beginPath(); ctx.moveTo(-84, -92); ctx.bezierCurveTo(-120, -96, -140, -64, -128, -44); ctx.bezierCurveTo(-110, -56, -92, -58, -80, -62); ctx.closePath(); fillStroke(ctx, P.color);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 46, -26 + bob); ctx.rotate(Math.sin(a.phase + (s > 0 ? 0 : Math.PI)) * 0.55 * a.walk); rrect(ctx, -17, 0, 34, 28, 14); fillStroke(ctx, s > 0 ? P.color : P.dark); ell(ctx, 8, 27, 26, 10); fillStroke(ctx, s > 0 ? P.color : P.dark); ctx.restore(); }
  ell(ctx, 0, -100, 108, 94); fillStroke(ctx, P.color); ell(ctx, 14, -86, 74, 66); ctx.fillStyle = P.belly; ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); const ang = -2.55 + i * 0.32, x = Math.cos(ang) * 104, y = -100 + Math.sin(ang) * 92; ctx.moveTo(x - 12, y + 6); ctx.lineTo(x - 2, y - 26); ctx.lineTo(x + 14, y + 8); ctx.closePath(); fillStroke(ctx, P.accent, 3.5); }
  ctx.save(); ctx.translate(66, -112); ctx.rotate(-a.armUp * 1.6); rrect(ctx, -9, -4, 18, 40, 9); fillStroke(ctx, P.dark, 4); ell(ctx, 0, 38, 12, 10); fillStroke(ctx, P.dark, 3); ctx.restore();
  if (a.hold === 'fruit') { ctx.save(); ctx.translate(86, -100); ell(ctx, 0, 0, 26, 26); fillStroke(ctx, '#ff7b39', 4.5); ell(ctx, -8, -8, 7, 5, -0.6); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(10, -44, 22, -36); ctx.quadraticCurveTo(12, -28, 0, -26); fillStroke(ctx, '#3fc96b', 3.5); ctx.restore(); }
  ell(ctx, 36, -196, 58, 52); fillStroke(ctx, P.color);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(14 + s * 26, -236); ctx.lineTo(18 + s * 34, -262); ctx.lineTo(30 + s * 30, -238); ctx.closePath(); fillStroke(ctx, P.accent, 3.5); }
  eye(ctx, 14, -200, 15, a, P.color); eye(ctx, 52, -202, 15, a, P.color);
  brow(ctx, 14, -226 - a.wide * 6, 22, -a.brow, 4.5); brow(ctx, 52, -228 - a.wide * 6, 22, a.brow, 4.5);
  blush(ctx, -2, -174, 14); blush(ctx, 70, -176, 14); mouth(ctx, 36, -172, 30, a);
  ctx.fillStyle = OUT; ell(ctx, 82, -194, 2.6, 3.2); ctx.fill();
}
function drawGugis(ctx, a, t, P) {
  const sw = Math.sin(a.phase), bob = Math.abs(sw) * 6 * a.walk + Math.sin(t * 2.6 + 2) * 1.8; ctx.translate(0, -bob);
  ctx.beginPath(); ctx.moveTo(-44, -118); ctx.bezierCurveTo(-82, -126, -108, -100, -112, -74); ctx.bezierCurveTo(-90, -86, -68, -88, -42, -92); ctx.closePath(); fillStroke(ctx, P.dark);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 18, -62 + bob); ctx.rotate(Math.sin(a.phase + (s > 0 ? 0 : Math.PI)) * 0.5 * a.walk); rrect(ctx, -7, 0, 14, 62, 7); fillStroke(ctx, s > 0 ? P.color : P.dark); ell(ctx, 9, 62, 24, 8); fillStroke(ctx, s > 0 ? P.color : P.dark); ctx.restore(); }
  ell(ctx, 0, -118, 54, 62); fillStroke(ctx, P.color); ell(ctx, 10, -108, 34, 46); ctx.fillStyle = P.belly; ctx.fill();
  const hx = 70 + a.beak * 62, hy = -272 + a.beak * 78 + Math.sin(t * 2) * 1.5;
  ctx.beginPath(); ctx.moveTo(16, -150); ctx.bezierCurveTo(24, -200, hx - 48, hy + 60, hx - 20, hy + 20); ctx.lineTo(hx + 22, hy + 20); ctx.bezierCurveTo(hx - 6, hy + 70, 52, -200, 52, -158); ctx.closePath(); fillStroke(ctx, P.color);
  ctx.save(); ctx.translate(34, -118); ctx.rotate(-a.armUp * 1.8 + Math.sin(t * 2) * 0.05); rrect(ctx, -6, 0, 13, 34, 6); fillStroke(ctx, P.dark, 4); ell(ctx, 0, 34, 9, 7); fillStroke(ctx, P.dark, 3); ctx.restore();
  const L = 66 + a.beak * 26, open = a.mouth * 0.5;
  ctx.save(); ctx.translate(hx + 26, hy + 12); ctx.rotate(open); ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(L * 0.55, 6, L, 14); ctx.quadraticCurveTo(L * 0.5, 22, -4, 18); ctx.closePath(); fillStroke(ctx, mixHex(P.accent, '#ff9a2f', 0.4), 4.5); ctx.restore();
  ell(ctx, hx, hy, 44, 40); fillStroke(ctx, P.color);
  ctx.save(); ctx.translate(hx + 26, hy + 2); ctx.beginPath(); ctx.moveTo(-6, -26); ctx.quadraticCurveTo(L * 0.6, -30, L, 4); ctx.quadraticCurveTo(L * 0.6, 8, -8, 14); ctx.closePath(); fillStroke(ctx, P.accent, 4.5); ell(ctx, L * 0.45, -2, 3, 2.4); ctx.fillStyle = '#c47a14'; ctx.fill(); ctx.restore();
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(hx - 10 + i * 12, hy - 36); ctx.rotate(-0.5 + i * 0.5 + Math.sin(t * 3 + i) * 0.06); ell(ctx, 0, -12, 7, 18); fillStroke(ctx, i === 1 ? P.accent : P.dark, 3.5); ctx.restore(); }
  eye(ctx, hx - 12, hy - 6, 11.5, a, P.color); eye(ctx, hx + 18, hy - 8, 11.5, a, P.color);
  ctx.lineWidth = 3.4; ctx.strokeStyle = '#3a3050'; for (const ex of [hx - 12, hx + 18]) { ell(ctx, ex, hy - 7, 17, 17); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(hx + 4, hy - 8); ctx.lineTo(hx + 2, hy - 8); ctx.stroke();
  brow(ctx, hx - 12, hy - 28 - a.wide * 5, 18, -a.brow, 4); brow(ctx, hx + 18, hy - 30 - a.wide * 5, 18, a.brow, 4); blush(ctx, hx - 28, hy + 14, 9);
}
function drawPasta(ctx, a, t, P) {
  drawMinis(ctx, a, t, P); const g = a.glow || 0, pulse = 0.5 + 0.5 * Math.sin(t * 4);
  glow(ctx, 6, -80, 120 + g * 100, 'rgba(255,240,150,A)', 0.28 + g * 0.5 + pulse * 0.1);
  for (const [x, y, r, c] of [[8, -58, 9, '#ff9ec4'], [-6, -40, 6, '#7be6d0'], [18, -76, 6, '#b79bff']]) { ell(ctx, x, y, r, r * 0.9); ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(-26, -138); for (let i = 0; i <= 6; i++) ctx.lineTo(-26 + i * 9.5, -138 + (i % 2 ? -10 : 6)); ctx.bezierCurveTo(40, -180, -20, -184, -26, -138); ctx.closePath(); fillStroke(ctx, '#fffbe0', 4);
}
const DRAW = { minis: drawMinis, dubis: drawDubis, gugis: drawGugis, pasta: drawPasta };

export function drawActor(ctx, a, t) {
  if (a.hidden) return; const P = SPECS[a.id];
  ctx.save(); ctx.translate(a.x + a.ox + (a.shake ? Math.sin(t * 70) * a.shake : 0), a.y); shadow(ctx, a.id === 'dubis' ? 120 : a.id === 'gugis' ? 70 : 50 * a.scale);
  ctx.translate(0, -a.jump); ctx.scale(a.facing * a.scale * a.sx, a.scale * a.sy); ctx.rotate(a.tilt);
  DRAW[a.id](ctx, a, t, P); ctx.restore();
  if (a.sweat > 0.02) { const hp = P.head; ctx.save(); ctx.translate(a.x + a.ox + a.facing * (hp.x + 30) * a.scale, a.y - a.jump + hp.y * a.scale + 20 + a.sweat * 24); ctx.globalAlpha = Math.min(1, a.sweat * 2); ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, 4, 0, 12); ctx.quadraticCurveTo(-12, 4, 0, -16); fillStroke(ctx, '#7fd8ff', 3); ctx.restore(); }
}
export function headPos(a) { const h = SPECS[a.id].head; return { x: a.x + a.ox + a.facing * h.x * a.scale, y: a.y - a.jump + h.y * a.scale }; }

// Duygu ikonları (anime): !  ?  kalp  parıltı  öfke  zzz  fikir
export function drawEmo(ctx, a, t, now) {
  /* yazı/işaret (! ?) gösterilmez; yalnızca çizim ikonları (kalp, yıldız, ampul, öfke) */ if (!a.emo || a.hidden || a.emo === '!' || a.emo === '?') return; const age = now - a.emoT; if (age > 1.8 || age < 0) return; const hp = headPos(a); const u = clamp(age / 0.18); const pop = u < 1 ? 1 + (1 - u) * 0.8 : 1; const fade = age > 1.4 ? 1 - (age - 1.4) / 0.4 : 1; const x = hp.x + 46 * a.facing, y = hp.y - 56 - Math.sin(age * 8) * 2;
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop); ctx.globalAlpha = fade;
  if (a.emo === '!') { ctx.beginPath(); ctx.moveTo(-9, -34); ctx.lineTo(9, -34); ctx.lineTo(5, 6); ctx.lineTo(-5, 6); ctx.closePath(); fillStroke(ctx, '#ff3b4d', 4); ell(ctx, 0, 20, 7, 7); fillStroke(ctx, '#ff3b4d', 4); }
  else if (a.emo === '?') { ctx.font = '900 64px "Baloo 2","Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.strokeText('?', 0, 14); ctx.fillStyle = '#ffd23f'; ctx.fillText('?', 0, 14); }
  else if (a.emo === 'heart') { ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-34, -12, -16, -34, 0, -16); ctx.bezierCurveTo(16, -34, 34, -12, 0, 14); fillStroke(ctx, '#ff5b8a', 4); }
  else if (a.emo === 'spark') { star(ctx, 0, 0, 24, now * 2, 4, 0.3); fillStroke(ctx, '#fff3a0', 3.5); star(ctx, 22, -18, 11, -now * 3, 4, 0.3); fillStroke(ctx, '#fff3a0', 3); }
  else if (a.emo === 'anger') { ctx.strokeStyle = '#ff3b4d'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const [s, r] of [[1, 0], [-1, 1]]) { ctx.beginPath(); ctx.arc(s * 8, r * 4, 14, 0, TAU * 0.7, false); ctx.stroke(); } }
  else if (a.emo === 'idea') { ell(ctx, 0, -6, 18, 20); fillStroke(ctx, '#fff3a0', 4); rrect(ctx, -9, 12, 18, 12, 4); fillStroke(ctx, '#bbb', 3.5); }
  ctx.restore();
}

// ---------------------------------------------------------------- Yumurta
export function drawEgg(ctx, e, t) {
  if (!e.visible) return; const pulse = 0.5 + 0.5 * Math.sin(t * 5 + e.glowPhase);
  ctx.save(); ctx.translate(e.x + (e.shake ? Math.sin(t * 60) * e.shake : 0), e.y - e.hop);
  const gr = 130 + pulse * 40 + e.glow * 120; glow(ctx, 0, -60, gr, 'rgba(255,240,150,A)', 0.55 + e.glow * 0.4 + pulse * 0.15); glow(ctx, 0, -60, gr * 0.6, 'rgba(160,255,240,A)', 0.35 + e.glow * 0.3);
  ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, 0, e.hop * 0.0 + 6, 52, 9); ctx.fillStyle = '#10302a'; ctx.fill(); ctx.restore();
  ctx.rotate(e.rot + Math.sin(t * 22) * e.wob); ctx.scale(e.sx, e.sy);
  ctx.beginPath(); ctx.moveTo(0, -128); ctx.bezierCurveTo(44, -126, 62, -66, 54, -34); ctx.bezierCurveTo(48, -2, 20, 4, 0, 4); ctx.bezierCurveTo(-20, 4, -48, -2, -54, -34); ctx.bezierCurveTo(-62, -66, -44, -126, 0, -128); ctx.closePath();
  const g = ctx.createLinearGradient(-50, -120, 50, 0); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.6, '#cdf7ff'); g.addColorStop(1, '#bdb2ff'); fillStroke(ctx, g, 5.5);
  ctx.save(); ctx.clip(); for (const [x, y, r, c] of [[-22, -88, 12, '#ff9ec4'], [20, -62, 15, '#7be6d0'], [-8, -36, 10, '#ffd23f'], [28, -104, 8, '#b79bff'], [-30, -50, 8, '#7be6d0']]) { ell(ctx, x, y, r, r * 0.9); ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
  ell(ctx, -20, -102, 9, 18, -0.5); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  if (e.cracks > 0.02) { const seg = [[0, -126, 14, -108], [14, -108, 4, -92], [4, -92, 22, -76], [22, -76, 8, -60], [8, -60, 30, -44], [-6, -100, -22, -84], [-22, -84, -10, -70], [-10, -70, -30, -52], [-30, -52, -16, -40]]; const n = Math.ceil(seg.length * clamp(e.cracks)); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const [x1, y1, x2, y2] = seg[i]; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = 'rgba(255,230,120,.9)'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = OUT; ctx.lineWidth = 3.2; ctx.stroke(); } }
  ctx.restore();
  for (let i = 0; i < 5; i++) { const ang = t * 1.6 + i * (TAU / 5), r = 84 + Math.sin(t * 3 + i) * 12; star(ctx, e.x + Math.cos(ang) * r, e.y - e.hop - 64 + Math.sin(ang) * r * 0.7, 6 + (i % 3) * 3, t * 2 + i, 4, 0.3); ctx.fillStyle = `rgba(255,248,170,${0.55 + e.glow * 0.4})`; ctx.fill(); }
}
export function makeEgg() { return { x: 0, y: 600, hop: 0, rot: 0, sx: 1, sy: 1, glow: 0, glowPhase: 0, wob: 0, shake: 0, cracks: 0, visible: false }; }

export function drawFruit(ctx, f) { if (!f.visible) return; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ell(ctx, 0, -22, 26, 26); fillStroke(ctx, '#ff7b39', 4.5); ell(ctx, -8, -30, 7, 5, -0.6); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -48); ctx.quadraticCurveTo(10, -66, 22, -58); ctx.quadraticCurveTo(12, -50, 0, -48); fillStroke(ctx, '#3fc96b', 3.5); ctx.restore(); }
