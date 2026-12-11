// TÜRKEMON PİLOT (≈40 sn). Zaman çizelgesi: karakterler "twos" (12 çizim/sn), kamera/efekt 24 fps. Çıktı 1920x1080.
import { makeBG } from '/engine/bg.js'; import { drawAlp } from '/engine/alp.js'; import { drawKozi, drawFlame } from '/engine/kozi.js'; import { drawBacali } from '/engine/bacali.js';
import { fireBlast, ring, sparks, speedLines, radialLines, rocks } from '/engine/fx.js'; import { lerp, clamp, ell, part, taper, TAU, glowBands } from '/engine/anime.js';
export const W = 1920, H = 1080, FPS = 24, TOTAL = 40;
const bg = makeBG(); let VIS = {};
export const setVisemes = (v) => { VIS = v; };
export const LINES = { p01: 3.5, p02: 8.2, p03: 15.4, p04: 19.5, p05: 26.0, p06: 31.0 };
const ease = { lin: (u) => u, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, io: (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 };
const kf = (t, ks, e = 'io') => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) { const [a, va] = ks[i], [b, vb] = ks[i + 1]; if (t <= b) return lerp(va, vb, ease[e]((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const sat = (u) => clamp(u, 0, 1), fract = (x) => x - Math.floor(x);
// ---- ağız (görem) zamanı
function mouthAt(id, t) { const s = LINES[id], v = VIS[id]; if (!v) return 'closed'; const lt = t - s; if (lt < 0 || lt > v.dur + 0.05) return 'closed'; let cur = 'closed'; for (const [tt, sh] of v.v) { if (tt <= lt) cur = sh; else break; } return cur; }
const speaking = (t) => Object.keys(LINES).find((id) => VIS[id] && t >= LINES[id] && t <= LINES[id] + VIS[id].dur);
const mouthAlp = (t) => { const id = speaking(t); return id ? mouthAt(id, t) : 'closed'; };
// ---- döngüler
const walkAlp = (ph, o = {}) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); const A = o.amp ?? 0.42; return { hip: [{ a: s * A, k: Math.max(0, -c) * 0.8 * (s > 0 ? 0.3 : 1) + 0.05 }, { a: -s * A, k: Math.max(0, c) * 0.8 + 0.05 }], arm: [{ a: -s * A * 0.9, e: 0.35 + Math.max(0, s) * 0.3 }, { a: s * A * 0.9, e: 0.35 + Math.max(0, -s) * 0.3 }], bob: -Math.abs(Math.cos(ph * TAU * 1)) * (o.bob ?? 7) + 4, step: s > 0 ? 0 : 1, lean: o.lean ?? 0.04 }; };
const runAlp = (ph) => walkAlp(ph, { amp: 0.9, bob: 16, lean: 0.16 });
const trot = (ph, a = 0.5) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: s * a, fb: -Math.max(0, c) * 0.9 * a * 2 * 0.5, ha: -s * a, hb: Math.max(0, -c) * 0.7 + 0.2, fa2: -s * a, fb2: -Math.max(0, -c) * 0.9 * a, ha2: s * a, hb2: Math.max(0, c) * 0.7 + 0.2 }; };
const gallop = (ph) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: 1.1 * s, fb: -0.8 * Math.max(0, c), ha: -1.0 * s, hb: 0.9 * Math.max(0, -c) + 0.3, fa2: 1.1 * Math.sin(ph * TAU - 0.5), fb2: -0.8 * Math.max(0, Math.cos(ph * TAU - 0.5)), ha2: -1.0 * Math.sin(ph * TAU - 0.5), hb2: 0.9 * Math.max(0, -Math.cos(ph * TAU - 0.5)) + 0.3 }; };
const blinkAt = (t, off = 0) => { const k = fract((t + off) / 3.1); return k > 0.95 ? Math.sin((k - 0.95) / 0.05 * Math.PI) : 0; };
// ---- dünya durumu (zaman fonksiyonları)
const ALP_X = (t) => kf(t, [[0, 520], [3.4, 1180], [32, 1180], [34, 1290]], 'lin') + (t > 19.4 && t < 24 ? kf(t, [[19.4, 0], [20.2, -70], [23.6, -70], [24.6, -20]], 'out') : 0);
const KOZI_X = (t) => t < 3.4 ? kf(t, [[0, 690], [3.4, 1370]], 'lin') : t < 20.6 ? 1370 : t < 21.4 ? kf(t, [[20.6, 1370], [21.4, 1500]], 'out') : t < 23.2 ? 1500 : t < 24.2 ? kf(t, [[23.2, 1500], [23.7, 1640], [24.2, 1560]], 'io') : t < 27.7 ? kf(t, [[24.2, 1560], [27.0, 1500]], 'io') : t < 28.8 ? kf(t, [[27.7, 1500], [28.8, 1970]], 'in') : kf(t, [[28.8, 1990], [31, 1900], [34, 1500]], 'out');
const BAC_X = (t) => t < 13.4 ? 2260 : t < 14.6 ? kf(t, [[13.4, 2260], [14.6, 2060]], 'out') : t < 23.1 ? 2060 : t < 24 ? kf(t, [[23.1, 2060], [24, 2150]], 'out') : t < 28.8 ? 2150 : kf(t, [[28.8, 2150], [30.4, 2900]], 'out');
// ---- kamera
// focus(wx, wy, z): dünya noktasını ekran merkezine alır
const focus = (wx, wy, z, o = {}) => ({ x: wx - 960, y: wy - 780 + 270 / z, z, rot: o.rot || 0, sx: o.sx || 0, sy: o.sy || 0 });
const shake = (t, t0, dur, amp) => (t >= t0 && t < t0 + dur) ? amp * (1 - (t - t0) / dur) : 0;
function camAt(t) {
  const ax = ALP_X(t), kx = KOZI_X(t), bx = BAC_X(t), mid = (ax + kx) / 2;
  if (t < 3.5) return focus(mid + 40, 700, kf(t, [[0, 1.0], [3.5, 1.12]], 'lin'));
  if (t < 8.2) return focus(mid + 30, 690, kf(t, [[3.5, 1.55], [8.2, 1.75]], 'lin'));
  if (t < 12.2) return focus(ax + kf(t, [[8.2, 20], [12.2, 8]], 'lin'), 622, kf(t, [[8.2, 5.2], [12.2, 6.0]], 'lin'), { rot: kf(t, [[8.2, -0.02], [12.2, 0.02]]) });
  if (t < 13.4) return focus(kx + 66, 800, kf(t, [[12.2, 4.4], [13.4, 4.9]], 'lin'));
  if (t < 15.4) return focus(1760, 700, kf(t, [[13.4, 0.9], [15.4, 1.0]], 'lin'), { sx: shake(t, 13.4, 1.2, 14) * Math.sin(t * 90), sy: shake(t, 13.4, 1.2, 10) * Math.cos(t * 77) });
  if (t < 19.4) return focus(1650, 700, kf(t, [[15.4, 1.05], [19.4, 1.22]], 'lin'), { rot: kf(t, [[15.4, 0], [17, -0.02], [19.4, 0.015]]) });
  if (t < 20.9) return focus(kx + 70, 810, kf(t, [[19.4, 1.9], [20.9, 2.4]], 'lin'), { rot: -0.05 });
  if (t < 23.1) return focus(kf(t, [[20.9, 1500], [23.1, 1950]], 'lin'), 740, kf(t, [[20.9, 1.0], [23.1, 1.1]], 'lin'), { sx: shake(t, 22.7, 0.4, 12) * Math.sin(t * 120) });
  if (t < 26) return focus(kf(t, [[23.1, 1900], [26, 1800]], 'io'), 730, kf(t, [[23.1, 1.1], [26, 1.15]], 'lin'), { sx: shake(t, 23.1, 0.8, 9) * Math.sin(t * 110) });
  if (t < 27.2) return focus(ax + 18, 624, kf(t, [[26, 4.8], [27.2, 5.4]], 'lin'), { rot: 0.03 });
  if (t < 27.7) return focus(kx - 120, 800, 2.2, { rot: -0.04 });
  if (t < 29.0) return focus(kf(t, [[27.7, 1560], [28.9, 2010]], 'in'), 760, 1.05, { sx: shake(t, 28.86, 0.5, 20) * Math.sin(t * 130) });
  if (t < 31) return focus(kf(t, [[29, 1980], [31, 1780]], 'out'), 720, kf(t, [[29, 1.2], [31, 0.95]], 'lin'));
  if (t < 34.7) return focus(kf(t, [[31, 1330], [34.7, 1300]], 'lin'), 700, kf(t, [[31, 1.6], [34.7, 1.3]], 'lin'));
  return focus(kf(t, [[34.7, 1300], [40, 1150]], 'io'), kf(t, [[34.7, 700], [40, 600]], 'io'), kf(t, [[34.7, 1.25], [40, 0.7]], 'io'));
}
// ---- karakter durumları
function alpState(t, tq) {
  const x = ALP_X(t), P = { face: 1, byaw: 0.45, head: { yaw: 0.55, mouth: mouthAlp(tq), blink: blinkAt(tq) > 0.5, emo: 'neutral', sway: Math.sin(tq * 3) * 0.04 }, scarf: 0.2 + Math.sin(tq * 5) * 0.1 };
  let y = 0;
  if (t < 3.4) Object.assign(P, walkAlp(tq * 1.6), { scarf: 0.9 }); // yürüyüş: adım frekansı
  else if (t >= 3.4 && t < 19.4) { Object.assign(P, { hip: [{ a: 0.06, k: 0.03 }, { a: -0.05, k: 0.04 }], bob: Math.sin(tq * 2.4) * 2.5, arm: [{ a: 0.1, e: 0.25 }, { a: -0.05, e: 0.25 }], lean: 0.02 });
    if (t > 3.5 && t < 7.9) { P.arm[1] = { a: 0.5 + Math.sin((t - 3.5) * 5) * 0.2, e: 0.9 }; P.head.emo = 'surprised'; P.head.emo = 'neutral'; P.head.yaw = 0.7; P.hip[1].a = -0.1; P.bob += Math.sin((t - 4) * 8) * 3; P.head.ly = -0.2; P.head.lx = 0.4; }
    if (t >= 8.2 && t < 12.2) { P.head.yaw = kf(t, [[8.2, 0.9], [9.5, 0.2], [12.2, 0.15]]); P.head.emo = 'neutral'; P.head.tilt = Math.sin((t - 8) * 1.5) * 0.04; P.head.lx = 0; P.byaw = 0.9; }
    if (t >= 12.2 && t < 13.4) P.head.yaw = 0.6;
    if (t >= 13.4 && t < 15.4) { P.head.emo = 'surprised'; P.arm = [{ a: -0.3, e: 0.5 }, { a: 0.5, e: 0.5 }]; P.head.yaw = 0.9; y -= kf(t, [[13.4, 0], [13.6, 20], [14.0, 0]]) ; }
    if (t >= 15.4 && t < 19.4) { P.head.emo = 'surprised'; P.hip[0].a = 0.2; P.hip[1].a = -0.25; P.arm = [{ a: -0.5, e: 0.6 }, { a: 0.4, e: 0.7 }]; P.lean = -0.04; P.head.yaw = 0.85; if (t > 17.5) { P.head.emo = 'angry'; } }
  }
  else if (t < 24.6) { P.head.emo = 'neutral'; if (t < 21.6) { P.arm = [{ a: -0.1, e: 0.2 }, { a: kf(t, [[19.5, 0.2], [20.0, 2.3]], 'out'), e: 0.1 }]; P.head.yaw = 0.9; P.head.emo = 'angry'; P.lean = 0.06; P.hip = [{ a: 0.35, k: 0.1 }, { a: -0.45, k: 0.3 }]; } else { P.arm = [{ a: -0.2, e: 0.5 }, { a: 0.4, e: 0.5 }]; P.head.emo = 'surprised'; } }
  else if (t < 31) { P.head.emo = t < 28.5 ? 'angry' : 'surprised'; P.arm = [{ a: -0.1, e: 0.2 }, { a: t > 26 && t < 27 ? kf(t, [[26, 0.3], [26.4, 2.2]], 'out') : 0.2, e: 0.15 }]; P.hip = [{ a: 0.3, k: 0.1 }, { a: -0.4, k: 0.3 }]; P.lean = 0.05; if (t > 28.7) { P.head.emo = 'surprised'; } }
  else if (t < 34.7) { const u = t - 31; P.head.emo = 'neutral'; P.head.mouth = mouthAlp(tq); const jump = u > 1.9 ? Math.abs(Math.sin((u - 1.9) * 5)) * 120 : 0; y -= jump; P.arm = [{ a: 2.6 * (u > 1.9 ? 1 : 0.2), e: 0.2 }, { a: -2.4 * (u > 1.9 ? 1 : 0.1), e: 0.2 }]; P.hip = jump > 10 ? [{ a: 0.5, k: 0.9 }, { a: -0.3, k: 1.1 }] : [{ a: 0.1, k: 0.05 }, { a: -0.1, k: 0.05 }]; P.head.yaw = 0.35; P.head.open = 1; P.scarf = jump > 10 ? 0.8 : 0.1; P.lean = 0.0; }
  else { P.hip = [{ a: 0.06, k: 0.03 }, { a: -0.05, k: 0.04 }]; P.arm = [{ a: 0.1, e: 0.25 }, { a: -0.05, e: 0.25 }]; P.head.yaw = 0.5; P.head.emo = 'neutral'; }
  return { x, y, P };
}
function koziState(t, tq) {
  const x = KOZI_X(t), P = { face: 1, t: tq, flame: 0.5 + Math.sin(tq * 6) * 0.15, blink: blinkAt(tq, 1.1), lx: 0.3, gait: trot(0, 0.05) }; let y = 0, mouth = 0;
  if (t < 3.4) { P.gait = trot(tq * 1.6, 0.45); P.bob = -Math.abs(Math.sin(tq * 1.6 * TAU)) * 5; P.tail = 0.3 + Math.sin(tq * 6) * 0.25; }
  else if (t < 12.2) { P.gait = trot(0, 0.04); P.bob = Math.sin(tq * 2.4 + 1) * 2; P.tail = Math.sin(tq * 4) * 0.4; if (t > 6.5 && t < 7.8) { y = -Math.abs(Math.sin((t - 6.5) * 6)) * 32; P.gait = { fa: 0.5, fb: -0.5, ha: -0.4, hb: 0.5, fa2: 0.4, fb2: -0.4, ha2: 0.3, hb2: 0.5 }; mouth = 0.5; P.flame = 0.9; } if (t >= 8.2) P.headTilt = Math.sin(tq * 2) * 0.05; }
  else if (t < 13.4) { P.blink = 0; mouth = 0.2; P.flame = 0.8; P.tail = Math.sin(tq * 9) * 0.5; P.headTilt = 0.05; }
  else if (t < 19.4) { P.crouch = 0.6; P.pitch = -0.06; P.flame = 0.9; P.angry = 1; P.brow = -2; P.gait = { fa: 0.4, fb: 0.5, ha: -0.6, hb: 0.8, fa2: -0.3, fb2: 0.5, ha2: -0.4, hb2: 0.8 }; P.lx = 0.8; mouth = t > 15.6 ? 0.3 * Math.abs(Math.sin(tq * 14)) : 0; P.tail = 0.5 + Math.sin(tq * 8) * 0.3; }
  else if (t < 21.0) { const u = sat((t - 19.9) / 1.1); P.crouch = kf(t, [[19.4, 0.5], [20.4, 1], [21.0, 0.2]]); P.flame = kf(t, [[19.4, 0.9], [20.8, 1.4]]); P.angry = 1; mouth = 0.6; P.gait = { fa: 0.5, fb: 0.7, ha: -0.7, hb: 0.9, fa2: -0.2, fb2: 0.6, ha2: -0.5, hb2: 0.9 }; P.pitch = 0.04; }
  else if (t < 23.0) { const u = sat((t - 21.2) / 0.5); P.gait = u < 1 ? gallop(tq * 2.6) : { fa: 0.4, fb: -0.6, ha: -0.5, hb: 0.5, fa2: 0.3, fb2: -0.5, ha2: -0.3, hb2: 0.5 }; y -= u < 1 ? Math.abs(Math.sin(tq * 2.6 * TAU)) * 22 : 0; P.pitch = -0.05; P.flame = 1.5; mouth = 0.9; P.tail = 0.6; }
  else if (t < 24.3) { const u = sat((t - 23.2) / 1.0); P.gait = u < 0.5 ? { fa: 1.0, fb: -0.7, ha: -0.9, hb: 0.9, fa2: 0.9, fb2: -0.7, ha2: -0.7, hb2: 0.7 } : gallop(tq * 2); y -= Math.sin(u * Math.PI) * 130; P.pitch = -0.2 * Math.sin(u * Math.PI); P.flame = 1.1; mouth = 0.4; }
  else if (t < 27.0) { P.crouch = 0.5; P.pitch = -0.04; P.gait = { fa: 0.4, fb: 0.5, ha: -0.6, hb: 0.8, fa2: -0.3, fb2: 0.5, ha2: -0.4, hb2: 0.8 }; P.angry = 1; P.flame = 1.0; mouth = 0.3; P.tail = 0.4 + Math.sin(tq * 9) * 0.3; }
  else if (t < 27.7) { P.crouch = 1; P.flame = 1.8; P.gait = { fa: 0.5, fb: 0.7, ha: -0.8, hb: 1.0, fa2: -0.2, fb2: 0.6, ha2: -0.6, hb2: 1.0 }; mouth = 0.8; P.tail = 1.2; }
  else if (t < 28.9) { P.gait = gallop(tq * 3); y -= Math.abs(Math.sin(tq * 3 * TAU)) * 18; P.pitch = -0.1; P.flame = 2; mouth = 1; P.tail = 1; P.lx = 1; }
  else if (t < 31) { P.gait = { fa: 0.3, fb: -0.4, ha: -0.4, hb: 0.5, fa2: 0.2, fb2: -0.3, ha2: -0.2, hb2: 0.5 }; P.crouch = 0.2; P.flame = kf(t, [[28.9, 2], [31, 0.6]]); mouth = 0.4; P.tail = 0.5; }
  else { P.gait = trot(0, 0.04); P.bob = Math.sin(tq * 3) * 3; P.flame = 0.9; mouth = 0.5 + 0.3 * Math.sin(tq * 6); P.tail = Math.sin(tq * 10) * 0.6; if (t > 32.9 && t < 34.7) { y = -Math.abs(Math.sin((t - 32.9) * 5.4)) * 110; P.gait = { fa: 0.9, fb: -0.6, ha: -0.8, hb: 0.9, fa2: 0.8, fb2: -0.5, ha2: -0.6, hb2: 0.7 }; } }
  P.mouth = mouth; return { x, y, P };
}
function bacState(t, tq) {
  const x = BAC_X(t), P = { face: -1, t: tq, blink: blinkAt(tq, 0.4) }; let y = 0, vis = t > 13.2;
  if (t < 14.6) { y = kf(t, [[13.4, 120], [14.0, -40], [14.6, 0]], 'out'); P.squash = t > 14.2 ? 0.8 * (1 - (t - 14.2) / 0.4) : 0; P.armA = 0.8; P.armB = -0.8; P.angry = 1; }
  else if (t < 23.1) { P.angry = 1; P.bob = Math.abs(Math.sin(tq * 3)) * 5; P.mouth = t > 16 ? 0.6 : 0; P.armA = Math.sin(tq * 4) * 0.5; P.armB = -Math.sin(tq * 4) * 0.5; }
  else if (t < 24.6) { P.hit = kf(t, [[23.1, 1], [24.3, 0]]); P.squash = 0.7 * Math.max(0, 1 - (t - 23.1) / 0.3); P.angry = 1; P.tilt = -0.18 * Math.max(0, 1 - (t - 23.1) / 1.2); P.mouth = 0.9; }
  else if (t < 28.9) { P.angry = 1; P.armA = 1.4 * (t > 25 && t < 25.8 ? 1 : 0.3); P.armB = -0.5; P.mouth = 0.5; }
  else { const u = (t - 28.9) / 1.5; y = -Math.sin(sat(u) * Math.PI) * 300 + (u > 0.9 ? 0 : 0); P.hit = 1; P.tilt = u * 6; P.mouth = 1; P.angry = 0; }
  return { x, y, P, vis };
}
const toS = (x, y, c, z) => [960 + (x - c.x - 960) * z + c.sx, 780 + (y - c.y - 780) * z + c.sy];
const FEET = 880, SC = 0.62;
export function drawFrame(ctx, t) {
  const tq = Math.floor(t * 12 + 1e-6) / 12; // karakterler twos
  const cam = camAt(t); const z = cam.z;
  ctx.save(); ctx.fillStyle = '#6aa04a'; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot); ctx.scale(1.0, 1.0); ctx.translate(-W / 2, -H / 2);
  const ov = 1 + Math.abs(cam.rot) * 3; ctx.translate(W / 2, H / 2); ctx.scale(ov, ov); ctx.translate(-W / 2, -H / 2);
  bg.draw(ctx, cam.x - cam.sx / z, cam.y - cam.sy / z, z, t);
  const A = alpState(t, tq), K = koziState(t, tq), B = bacState(t, tq);
  const actors = [['b', B.x], ['k', K.x], ['a', A.x]];
  // gölgeler (sert elips)
  const shadow = (x, w, lift = 0) => { const [sx, sy] = toS(x, FEET + 10, cam, z); ctx.fillStyle = 'rgba(40,20,60,.32)'; ell(ctx, sx, sy, w * z * (1 - lift * 0.4), w * 0.22 * z); ctx.fill(); };
  shadow(A.x, 95, Math.min(1, -A.y / 140)); shadow(K.x, 130, Math.min(1, -K.y / 140)); if (B.vis) shadow(B.x, 90, Math.min(1, -B.y / 200));
  const draw = (who) => {
    if (who === 'a') { const [sx, sy] = toS(A.x, FEET + A.y, cam, z); ctx.save(); ctx.translate(sx, sy); ctx.scale(SC * z, SC * z); drawAlp(ctx, A.P); ctx.restore(); }
    if (who === 'k') { const [sx, sy] = toS(K.x, FEET + K.y, cam, z); ctx.save(); ctx.translate(sx, sy); ctx.scale(SC * 0.86 * z, SC * 0.86 * z); drawKozi(ctx, K.P); ctx.restore(); }
    if (who === 'b' && B.vis) { const [sx, sy] = toS(B.x, FEET + B.y, cam, z); ctx.save(); ctx.translate(sx, sy); ctx.scale(SC * 0.95 * z, SC * 0.95 * z); drawBacali(ctx, B.P); ctx.restore(); }
  };
  // Bacalı kaya fırlarken zeminden çıkan toz/kaya
  draw('b'); draw('k'); draw('a');
  // ---- EFEKTLER
  const wp = (x, y) => toS(x, y, cam, z);
  // Bacalı çıkışı: toz + kaya parçaları
  if (t > 13.4 && t < 15) { const u = (t - 13.4) / 1.6; const [sx, sy] = wp(BAC_X(t) + 20, FEET + 8); rocks(ctx, sx, sy, u, 3); ring(ctx, sx, sy, 60 + u * 230, 10 * (1 - u), '#e8c8a0', 1 - u); }
  // Kıvılcım Dansı: hazırlık (parıltı) → fırlatma (spiral) → çarpma
  if (t > 20.0 && t < 21.4) { const u = (t - 20.0) / 1.4; const [sx, sy] = wp(K.x + 92, FEET - 70); glowBands(ctx, sx, sy, (30 + 90 * u) * z, '255,170,40', 1, 4); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 7, rr = (110 * (1 - u * 0.5) + 20) * z; drawFlame(ctx, sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.7, 34 * z * (0.6 + u), 10 * z, tq, i); } }
  if (t > 21.2 && t < 23.2) { const u = sat((t - 21.2) / 1.6); const [sx, sy] = wp(lerp(K.x, B.x - 40, 1), FEET - 100); fireBlast(ctx, sx, sy, 150 * z * (0.6 + u * 0.7), u, t * 2); sparks(ctx, sx, sy, 26, u, 2, 220 * z); }
  if (t > 22.8 && t < 24.4) { const u = (t - 22.8) / 1.6; const [sx, sy] = wp(B.x - 20, FEET - 160); fireBlast(ctx, sx, sy, 130 * z, 0.5 + u * 0.5, 0); ring(ctx, sx, sy, 80 + u * 380, 16 * (1 - u), '#fff6c8', 1 - u); ring(ctx, sx, sy, 50 + u * 260, 10 * (1 - u), '#ffd23a', 1 - u); sparks(ctx, sx, sy, 34, u, 5, 420 * z); }
  // Bacalı'nın taş atışı
  if (t > 24.9 && t < 26.2) { const u = (t - 24.9) / 1.3; const [sx, sy] = wp(lerp(B.x - 80, K.x - 20, u), FEET - 200 + Math.sin(u * Math.PI) * -150 + u * 100); ctx.save(); ctx.translate(sx, sy); ctx.rotate(u * 14); const s = 54 * z; part(ctx, [[-s, -s * 0.4], [-s * 0.3, -s], [s, -s * 0.5], [s * 0.8, s * 0.8], [-s * 0.6, s]], { fill: '#c79a72', shade: '#9a6d4c', sd: [-1, -1], sw: s * 0.4, lw: 4 }); ctx.restore(); }
  // Alev Kuyruk: kuyruk alevi, dash izleri, çarpma
  if (t > 27.0 && t < 28.9) { const [sx, sy] = wp(K.x - 160, FEET - 130); const u = sat((t - 27.0) / 1.9); for (let i = 0; i < 5; i++) drawFlame(ctx, sx - i * 36 * z * u, sy + Math.sin(tq * 20 + i) * 8 * z, (60 + i * 26) * z, (22 + i * 4) * z, tq, i); }
  if (t > 27.7 && t < 28.9) speedLines(ctx, W, H, t, -1, 26);
  if (t > 28.9 && t < 30.2) { const u = (t - 28.9) / 1.3; const [sx, sy] = wp(B.x - 10, FEET - 160); fireBlast(ctx, sx, sy, 190 * z, 0.4 + u * 0.6, 0.4); ring(ctx, sx, sy, 100 + u * 560, 20 * (1 - u), '#fff', 1 - u); sparks(ctx, sx, sy, 50, u, 8, 560 * z); radialLines(ctx, sx, sy, W, H, t, 'rgba(255,255,255,' + 0.85 * (1 - u) + ')', 54); }
  // DARBE KARESİ: 3 kare negatif (siyah-beyaz)
  const impact = t >= 28.86 && t < 28.86 + 3 / 24, impact1 = t >= 22.96 && t < 22.96 + 2 / 24;
  ctx.restore();
  // ön plan çimen
  ctx.save(); bg.drawFore(ctx, cam.x, cam.y, z * 1.0); ctx.restore();
  // sıcak gün batımı rengi: çok hafif amber örtü + kenar karartma (sert bantlar değil, düz alfa)
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,90,.18)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (impact || impact1) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); if (impact) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ccc'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  // başlık (son)
  if (t > 36.2) { const u = sat((t - 36.2) / 0.8); ctx.save(); ctx.globalAlpha = u; ctx.textAlign = 'center'; ctx.font = '900 150px system-ui,sans-serif'; ctx.lineWidth = 14; ctx.strokeStyle = '#241a38'; ctx.lineJoin = 'round'; ctx.strokeText('TÜRKEMON', W / 2, 520); const g = ctx.createLinearGradient(0, 400, 0, 540); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#ff7a1c'); ctx.fillStyle = g; ctx.fillText('TÜRKEMON', W / 2, 520); ctx.font = '700 44px system-ui,sans-serif'; ctx.fillStyle = '#fff'; ctx.lineWidth = 8; ctx.strokeText('PİLOT BÖLÜM', W / 2, 590); ctx.fillText('PİLOT BÖLÜM', W / 2, 590); ctx.restore(); }
  // açılış/kapanış solması
  const fade = t < 0.4 ? 1 - t / 0.4 : t > 39.4 ? (t - 39.4) / 0.6 : 0; if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
