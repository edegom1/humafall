// TÜRKEMON — BÖLÜM 1: İLK TÜRKEMONUM!  Otomatik yönetmen.
// Ses kurgusu (veri.json) zaman çizelgesidir: replik başlangıçları → kamera kesmeleri + konuşan karakter + dudak senkronu;
// efekt sesleri → görsel efektler; Közi sesleri → Közi animasyonları. Sahne başına yalnızca set, oyuncu yerleşimi ve özel anlar elle tanımlıdır.
import { makeSet, drawCrystals, XOFF } from '/engine/sets.js';
import { drawKid, CAST, HEIGHT, HAND } from '/engine/kid.js';
import { bg as bgDOF, post as postFX, gemGlow } from '/engine/gorsel2.js';
import { drawKozi, drawFlame, BOZKUL_P, KOZI_KIZGIN, KP } from '/engine/kozi.js';
import { fireBlast, ring, sparks, speedLines, radialLines } from '/engine/fx.js';
import { lerp, clamp, ell, part, taper, TAU, glowBands, INK, setInk } from '/engine/anime.js';
export const W = 1920, H = 1080, FPS = 24; const FEET = 880, SC = 0.62;
const sat = (u) => clamp(u, 0, 1), fract = (x) => x - Math.floor(x);
const ease = { lin: (u) => u, io: (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out: (u) => 1 - Math.pow(1 - u, 3) };
const SIL = { pal: { skin: '#1c1626', skinSh: '#120e1a', skinHi: '#2a2236', hair: '#1c1626', hairSh: '#120e1a', hairHi: '#2a2236', iris: '#ffd23a', irisDk: '#ffb000', irisLt: '#fff2a0', shirt: '#1c1626', shirtSh: '#120e1a', pants: '#1c1626', pantsSh: '#120e1a', pantsHi: '#2a2236', shoe: '#120e1a', shoeSh: '#0a0810', vest: '#1c1626', vestSh: '#120e1a', sock: '#1c1626' }, longPants: true, longSleeve: true, robe: true, hood: true };
// ---------------- SAHNE TANIMLARI ----------------
// x: dünya konumu; kf: [[zaman, x]] (zaman: saniye | 'L:id' replik başı | 'L:id+0.5' | 'E' sahne sonu-…); face: +1 sağa bakar
const CFG = {
  0: { set: 'ucurum', cast: { ediz: { x: 2140, face: -1 }, ege: { kf: [[0, 1200], [3.0, 1200], [5.4, 1560]], face: 1 } }, kozi: { x: 1820, face: 1, pal: KOZI_KIZGIN, kf: [[0, 1700], [3.2, 1820]] }, fireTo: 2140, crystals: [0.4], wideZ: 0.8, ending24: true },
  1: { title: true },
  2: { set: 'ev', cast: { nine: { x: 1500, face: -1 }, ediz: { kf: [[0, 500], [2.2, 1150]], face: 1 }, ege: { kf: [[0, 2400], ['L:s02_ege1-1.6', 2400], ['L:s02_ege1', 1800]], face: -1 } }, eyes: [2280, 380, 1.0, 6] },
  3: { set: 'meydan', cast: { ediz: { x: 950, face: 1 }, ege: { x: 1150, face: 1 }, tug: { kf: [[0, 2400], ['L:s03_tug1-2.2', 2400], ['L:s03_tug1', 1520]], face: -1 } }, bozkul: { kf: [[0, 2600], ['L:s03_tug1-2.2', 2600], ['L:s03_tug1', 1760]], face: -1 }, iceTo: 1150, eyes: [1350, 470, 3, 12] },
  4: { set: 'cinar', cast: { kutlu: { x: 1500, face: -1 }, ediz: { x: 980, face: 1 }, ege: { x: 1160, face: 1 }, tug: { x: 820, face: 1 } }, bozkul: { x: 640, face: 1 }, stone: { from: 'L:s04_ediz1-1.2', beam: true }, eyes: [1660, 600, 2, 10] },
  5: { set: 'bozkir', cast: { ediz: { kf: [[0, 400], ['E', 2400]], face: 1 }, ege: { kf: [[0, 150], ['E', 2160]], face: 1 } }, walkAll: true, stone: { from: 0 }, eyes: [1500, 420, 4, 14] },
  6: { set: 'magara', cast: { ediz: { kf: [[0, 1100], ['L:s06_ediz1', 1280], ['L:s06_ediz4', 1280], ['L:s06_ege4', 1500], ['L:s06_ediz5', 1550]], face: 1 }, ege: { kf: [[0, 880], ['L:s06_ediz4', 880], ['L:s06_ege4', 1150]], face: 1 } },
       kozi: { kf: [[0, 1780], ['L:s06_ege3-0.6', 1780], ['L:s06_ege3+0.4', 2600], ['L:s06_ediz5+1.0', 2600], ['L:s06_ediz5+3.0', 1740]], face: -1 }, stone: { from: 'L:s06_ediz5', beam: 'kozi' }, bush: 1820, eyes: [1950, 520, 2, 12] },
  7: { set: 'dere', cast: { ege: { x: 880, face: 1 }, ediz: { x: 1120, face: 1 } }, kozi: { x: 1400, face: -1 }, eyes: [1700, 560, 3, 14] },
  8: { set: 'sis', cast: { ege: { x: 880, face: 1 }, ediz: { x: 1100, face: 1 }, tug: { kf: [[0, 1700], ['L:s08_tug1-1.4', 1700], ['L:s08_tug1', 1420]], face: -1 } }, kozi: { x: 1260, face: 1 }, bozkul: { kf: [[0, 1950], ['L:s08_tug1-1.4', 1950], ['L:s08_tug1', 1640]], face: -1 }, silhouettes: [2050, 2230], eyes: [2140, 640, 1, 20], fogMove: true },
  9: { set: 'ucurum', cast: { ediz: { x: 2140, face: -1 }, ege: { x: 1560, face: 1 }, tug: { kf: [[0, 900], ['L:s09_tug1-1.5', 900], ['L:s09_tug1', 1300]], face: 1 } }, kozi: { x: 1820, face: 1 }, bozkul: { kf: [[0, 700], ['L:s09_tug1-1.5', 700], ['L:s09_tug1', 1480]], face: 1 }, fireTo: 2330, karakonc: 2330, crystals: [0.6], reveal: true },
  10: { set: 'cinar_gece', cast: { kutlu: { x: 1480, face: -1 }, nine: { x: 1660, face: -1 }, ediz: { x: 1100, face: 1 } }, kozi: { x: 900, face: 1 }, crystals: [0, 'crack'], endCard: true, eyes: [1300, 640, 'L:s10_ediz2', 'E'] },
};
let D = null; const SET = {};
export function init(data) {
  D = data;
  for (const sc of D.scenes) {
    const c = CFG[sc.no]; sc.cfg = c; if (c.set && !SET[c.set]) SET[c.set] = makeSet(c.set);
    sc.L = {}; for (const l of sc.lines) sc.L[l.id] = l;
    const T = (v) => { if (typeof v === 'number') return v; if (v === 'E') return sc.dur; const m = /^L:(\w+)([+-][\d.]+)?$/.exec(v); const L0 = sc.L[m[1]]; if (!L0) { console.log('eksik replik', m[1]); return sc.dur * 0.5; } return L0.t + (m[2] ? +m[2] : 0); };
    sc.T = T; const prep = (o) => { if (!o) return; if (o.kf) o.k = o.kf.map(([a, b]) => [T(a), b]); if (o.from !== undefined) o.t0 = T(o.from); };
    for (const k in (c.cast || {})) prep(c.cast[k]); prep(c.kozi); prep(c.bozkul); prep(c.stone);
    if (c.eyes) c.eyesT = [T(c.eyes[2]), T(c.eyes[3])];
    sc.shots = planShots(sc);
  }
}
const posAt = (o, t) => { if (!o.k) return o.x; const k = o.k; if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / Math.max(1e-3, k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], ease.io(u)); } return k[k.length - 1][1]; };
const velAt = (o, t) => o.k ? (posAt(o, t + 0.05) - posAt(o, t - 0.05)) / 0.1 : 0;
// ---------------- KAMERA PLANI ----------------
const HEADY = (who) => FEET - 268 * (HEIGHT[who] || 1), CHESTY = (who) => FEET - 205 * (HEIGHT[who] || 1);
function planShots(sc) {
  const c = sc.cfg; if (c.title) return [];
  const shots = []; const ls = sc.lines; const first = ls.length ? ls[0].t : sc.dur;
  shots.push({ t0: 0, type: 'wide' }); let prevWho = null, prevType = 'wide';
  const strong = new Set(['korku', 'kararli', 'sefkat', 'endise', 'panik', 'heyecan']);
  ls.forEach((l, i) => {
    const t0 = Math.max(0, l.t - 0.12); let type;
    if (c.walkAll) type = i % 3 === 2 ? 'two' : 'track';
    else if (i === 0 && first > 3) type = 'ms';
    else if (strong.has(l.emo) && prevType !== 'cu') type = 'cu';
    else if (prevWho === l.who) type = prevType === 'ms' ? 'two' : 'ms';
    else type = ['ms', 'two', 'ms', 'ots'][i % 4];
    if (sc.no === 10 && l.id === 's10_ediz2') type = 'audience';
    shots.push({ t0, type, who: l.who, other: prevWho && prevWho !== l.who ? prevWho : null, line: l }); prevWho = l.who; prevType = type;
  });
  const last = ls.length ? ls[ls.length - 1] : null; if (last && sc.dur - (last.t + last.dur) > 2.5) shots.push({ t0: last.t + last.dur + 0.4, type: 'wide' });
  // efekt anlarında kısa kesmeler (aksiyon)
  for (const e of sc.ev) { if (['patlama', 'saldiri_firlatma', 'guc_biriktirme'].includes(e.id) && c.kozi) shots.push({ t0: e.t - 0.05, type: e.id === 'guc_biriktirme' ? 'kozi' : 'action', dur: e.id === 'patlama' ? 1.4 : 1.1 }); }
  if (c.stone && c.stone.t0 !== undefined && c.stone.t0 < sc.dur) shots.push({ t0: c.stone.t0 + 0.25, type: 'stone', dur: 2.0, who: c.stone.who || 'ediz' });
  shots.sort((a, b) => a.t0 - b.t0); return shots;
}
function actorsAt(sc, t) {
  const c = sc.cfg, A = {};
  for (const who in (c.cast || {})) A[who] = { who, x: posAt(c.cast[who], t), v: velAt(c.cast[who], t), face: c.cast[who].face };
  if (c.kozi) A.kozi = { who: 'kozi', x: posAt(c.kozi, t), v: velAt(c.kozi, t), face: c.kozi.face };
  if (c.bozkul) A.bozkul = { who: 'bozkul', x: posAt(c.bozkul, t), v: velAt(c.bozkul, t), face: c.bozkul.face };
  return A;
}
function camAt(sc, t, A) {
  const c = sc.cfg; let cur = sc.shots[0]; for (const s of sc.shots) { if (s.t0 <= t && (!s.dur || t < s.t0 + s.dur)) cur = s; }
  // geçici aksiyon kesmesi bittiyse önceki asıl çekime dön
  if (cur.dur && t >= cur.t0 + cur.dur) { cur = sc.shots.filter((s) => !s.dur && s.t0 <= t).pop() || sc.shots[0]; }
  const next = sc.shots.find((s) => s.t0 > cur.t0); const t1 = next ? next.t0 : sc.dur; const u = sat((t - cur.t0) / Math.max(0.5, t1 - cur.t0));
  const xs = Object.values(A).map((a) => a.x); const mn = Math.min(...xs), mx = Math.max(...xs); const S = (who) => A[who] ? A[who].x : (mn + mx) / 2;
  let cx, cy, z, rot = 0;
  switch (cur.type) {
    case 'wide': cx = (mn + mx) / 2; z = clamp(1500 / (mx - mn + 700), 0.62, c.wideZ || 1.0) * 1.15 * (1 + 0.05 * u); cy = FEET - 200; break;
    case 'track': { const ed = A.ediz || Object.values(A)[0]; cx = ed.x - 60; z = 2.0; cy = FEET - 230; break; }
    case 'two': { const o = cur.other || nearest(A, cur.who); const a = S(cur.who), b = o ? S(o) : a + 200; cx = (a + b) / 2; z = clamp(1650 / (Math.abs(a - b) + 330), 2.1, 3.4) * (1 + 0.04 * u); cy = FEET - 250; break; }
    case 'ms': { const o = nearest(A, cur.who); const dir = o ? Math.sign(S(o) - S(cur.who)) || 1 : 1; cx = S(cur.who) + dir * 70; z = 4.0 * (1 + 0.05 * u); cy = CHESTY(cur.who) - 38 * (HEIGHT[cur.who] || 1); break; }
    case 'ots': { const o = cur.other || nearest(A, cur.who); const a = S(cur.who), b = o ? S(o) : a - 200; cx = lerp(b, a, 0.72); z = 3.2 * (1 + 0.04 * u); cy = CHESTY(cur.who) - 40; break; }
    case 'cu': { const o = nearest(A, cur.who); const dir = o ? Math.sign(S(o) - S(cur.who)) || 1 : 1; cx = S(cur.who) + dir * 30; z = 6.2 * (1 + 0.06 * u); cy = HEADY(cur.who) + 12; rot = 0.012 * Math.sin(t * 0.7); break; }
    case 'power': { const K = A.kozi || Object.values(A)[0]; cx = K.x; z = 2.3 * (1 + 0.14 * u); cy = FEET - 170; rot = 0.02 * Math.sin(t * 1.5); break; }
    case 'reveal': { const K = A.kozi || Object.values(A)[0]; cx = K.x - 80; z = 1.45 * (1 + 0.05 * u); cy = FEET - 230; rot = -0.035; break; }
    case 'audience': cx = S('ediz'); z = 5.0 * (1 + 0.08 * u); cy = HEADY('ediz'); break;
    case 'kozi': cx = A.kozi.x; z = 3.4 * (1 + 0.1 * u); cy = FEET - 85; rot = -0.04; break;
    case 'stone': { const st = c.stone, h = HEIGHT[cur.who] || 1, f = A[cur.who] ? A[cur.who].face : 1; cx = S(cur.who) + f * 40 * h; z = 4.6 * (1 + 0.08 * u); cy = FEET - 262 * h; break; }
    case 'action': { cx = c.fireTo ? (A.kozi.x + c.fireTo) / 2 : A.kozi.x + 200; z = 0.95; cy = FEET - 180; rot = 0.03; break; }
  }
  return { cx, cy, z, rot, type: cur.type, who: cur.who };
}
const nearest = (A, who) => { if (!A[who]) return null; let b = null, d = 1e9; for (const k in A) { if (k === who || k === 'kozi' || k === 'bozkul') continue; const dd = Math.abs(A[k].x - A[who].x); if (dd < d) { d = dd; b = k; } } return b; };
// ---------------- POZLAR ----------------
const walkP = (ph, A = 0.42, bobA = 6) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { hip: [{ a: s * A, k: Math.max(0, -c) * 0.7 + 0.05 }, { a: -s * A, k: Math.max(0, c) * 0.7 + 0.05 }], arm: [{ a: -s * A * 0.9, e: 0.35 + Math.max(0, s) * 0.3 }, { a: s * A * 0.9, e: 0.35 + Math.max(0, -s) * 0.3 }], bob: -Math.abs(Math.sin(ph * TAU)) * bobA, step: s > 0 ? 1 : 0 }; };
const blinkAt = (t, off = 0) => { const k = fract((t + off) / 3.3); return k > 0.955; };
const EMO = { saskin: 'surprised', korku: 'surprised', panik: 'surprised', kararli: 'angry', iddiali: 'angry', ciddi: 'angry', endise: 'sad', utanc: 'sad' };
function mouthAt(l, lt) { if (!l || lt < 0 || lt > l.dur) return 'closed'; for (const g of l.gaps) if (lt > g[0] && lt < g[1]) return 'closed'; let cur = 'closed'; for (const [tt, sh] of l.v) { if (tt <= lt) cur = sh; else break; } const e = l.env[Math.min(l.env.length - 1, Math.floor(lt / 0.04))] || 0; return e < 0.12 ? 'closed' : cur; }
function kidPose(sc, a, t, tq, speakingL, lastSpeaker, A) {
  const who = a.who; const P = { byaw: 0.62, head: { yaw: 0.55, mouth: 'closed', blink: blinkAt(tq, who.length * 0.37), emo: 'neutral', sway: Math.sin(tq * 2.2 + who.length) * 0.03 }, scarf: 0.25 + Math.sin(tq * 4) * 0.12 };
  const moving = Math.abs(a.v) > 12; let face = a.face;
  if (moving) { face = Math.sign(a.v); const run = Math.abs(a.v) > 330; Object.assign(P, walkP(tq * (run ? 2.3 : 1.55) + who.length * 0.1, run ? 0.85 : 0.45, run ? 14 : 6)); if (run) P.lean = 0.14; P.scarf = 0.9; }
  else { P.hip = [{ a: 0.06, k: 0.03 }, { a: -0.05, k: 0.04 }]; P.arm = [{ a: 0.1, e: 0.25 }, { a: -0.05, e: 0.25 }]; P.bob = Math.sin(tq * 2.4 + who.length) * 2.5; }
  // bakış: konuşana / dinleyene dön
  const tgt = speakingL && speakingL.who !== who ? speakingL.who : lastSpeaker && lastSpeaker !== who ? lastSpeaker : null;
  if (!moving && tgt && A[tgt]) face = Math.sign(A[tgt].x - a.x) || face;
  if (speakingL && speakingL.who === who) {
    const l = speakingL, lt = t - l.t; P.head.mouth = mouthAt(l, lt); P.head.emo = EMO[l.emo] || 'neutral'; const e = l.env[Math.min(l.env.length - 1, Math.floor(lt / 0.04))] || 0; const w = Math.sin(tq * 5) * 0.15 * e;
    if (!moving) switch (l.emo) {
      case 'heyecan': case 'mutlu': P.arm[1] = { a: 2.3 + w, e: 0.25 }; P.bob -= e * 8; break;
      case 'kararli': case 'iddiali': P.arm[1] = { a: 1.25 + w, e: 0.9 }; P.lean = 0.04; break;
      case 'saskin': case 'panik': case 'korku': P.arm = [{ a: -0.7 - w, e: 0.6 }, { a: 0.9 + w, e: 0.7 }]; P.lean = -0.04; break;
      case 'sefkat': case 'sakin': P.arm[1] = { a: 0.7 + w, e: 0.5 }; break;
      case 'komik': P.arm[1] = { a: 2.7, e: 2.3 + w }; P.head.tilt = 0.08; break;
      case 'endise': case 'utanc': P.arm = [{ a: 0.35, e: 1.5 }, { a: 0.3, e: 1.5 }]; break;
      case 'ciddi': P.arm = [{ a: 0.45, e: 1.7 }, { a: 0.4, e: 1.7 }]; break;
      case 'fisilti': P.arm[1] = { a: 1.6, e: 2.1 }; P.lean = 0.06; break;
    }
    if (sc.no === 10 && l.id === 's10_ediz2') { P.head.yaw = 0.05; P.byaw = 0.95; P.arm[1] = { a: 2.0 + w, e: 0.4 }; }
  } else if (tgt) { P.head.lx = 0.2; }
  // sahneye özel tepkiler
  if (sc.no === 0 || sc.no === 9) { if (who === 'ediz') { P.head.emo = speakingL && speakingL.who === 'ediz' ? P.head.emo : 'surprised'; P.arm = P.arm || []; if (!speakingL || speakingL.who !== 'ediz') P.arm = [{ a: -0.4, e: 0.5 }, { a: 0.8, e: 0.6 }]; } }
  if (sc.no === 9 && who === 'ediz') { const f = sc.ev.find((e) => e.id === 'saldiri_firlatma' && t >= e.t - 0.2 && t < e.t + 1.8); if (f) { P.bob = 46; P.arm = [{ a: 2.7, e: 1.3 }, { a: 2.6, e: 1.4 }]; P.head.emo = 'surprised'; P.lean = 0.12; } }
  const stn = sc.cfg.stone; if (stn && who === (stn.who || 'ediz') && t >= stn.t0 && t < (stn.t1 ?? 1e9) && !moving && !(a.sink > 12)) { P.arm[1] = { a: 1.9, e: 0.9, gem: who === 'ege' ? 'ege' : 'ediz' }; P.head.ly = 0.5; }
  return { P, face };
}
const trot = (ph, a = 0.5) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: s * a, fb: -Math.max(0, c) * 0.45 * a, ha: -s * a, hb: Math.max(0, -c) * 0.7 + 0.2, fa2: -s * a, fb2: -Math.max(0, -c) * 0.9 * a, ha2: s * a, hb2: Math.max(0, c) * 0.7 + 0.2 }; };
const gallop = (ph) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: 1.1 * s, fb: -0.8 * Math.max(0, c), ha: -1.0 * s, hb: 0.9 * Math.max(0, -c) + 0.3, fa2: 1.1 * Math.sin(ph * TAU - 0.5), fb2: -0.8 * Math.max(0, Math.cos(ph * TAU - 0.5)), ha2: -1.0 * Math.sin(ph * TAU - 0.5), hb2: 0.9 * Math.max(0, -Math.cos(ph * TAU - 0.5)) + 0.3 }; };
function beastPose(sc, a, t, tq, pal) {
  const P = { face: a.face, t: tq, flame: 0.55 + Math.sin(tq * 6) * 0.15, blink: blinkAt(tq, 1.3) ? 1 : 0, lx: 0.3, gait: trot(0, 0.05), tail: Math.sin(tq * 3) * 0.3, pal }; let y = 0;
  if (Math.abs(a.v) > 12) { P.face = Math.sign(a.v); const fast = Math.abs(a.v) > 300; P.gait = fast ? gallop(tq * 2.6) : trot(tq * 1.7, 0.45); y -= fast ? Math.abs(Math.sin(tq * 2.6 * TAU)) * 20 : Math.abs(Math.sin(tq * 1.7 * TAU)) * 5; P.flame = 1.0; }
  else { P.bob = Math.sin(tq * 2.4 + 1) * 2; }
  if (a.who === 'kozi') {
    const ev = sc.ev.filter((e) => e.k === 'y' && e.who === 'kozi' && t >= e.t && t < e.t + 1.8).pop();
    const m = ev ? ev.id : null, u = ev ? (t - ev.t) : 0;
    if (m === 'korku') { P.crouch = 0.8; P.flame = 0.25; P.tail = -0.4; P.pitch = 0.05; P.lx = -0.5; }
    if (m === 'saldiri_oncesi' || (sc.no === 0 && t > 3 && t < 12)) { P.crouch = 0.65; P.angry = 1; P.brow = -2; P.flame = 1.3; P.mouth = 0.3 * Math.abs(Math.sin(tq * 14)); P.gait = { fa: 0.4, fb: 0.5, ha: -0.6, hb: 0.8, fa2: -0.3, fb2: 0.5, ha2: -0.4, hb2: 0.8 }; P.lx = 0.8; }
    if (m === 'guc') { P.flame = 2.0; P.mouth = 0.9; y -= Math.sin(sat(u / 0.8) * Math.PI) * 40; P.pitch = -0.12; }
    if (m === 'mutlu') { y -= Math.abs(Math.sin(u * 7)) * 40 * (1 - u / 1.8); P.mouth = 0.5; P.tail = Math.sin(tq * 12) * 0.7; }
    if (m === 'heyecan') { y -= Math.abs(Math.sin(u * 5.5)) * 90 * (1 - u / 1.8); P.mouth = 0.7; P.flame = 1.4; P.tail = Math.sin(tq * 14) * 0.8; }
    if (m === 'isim' || m === 'cagri') { P.mouth = 0.4 + 0.4 * Math.abs(Math.sin(tq * 9)); P.pitch = -0.1; P.tail = Math.sin(tq * 10) * 0.6; }
    if (m === 'yorgun' || (sc.no === 9 && ev === undefined && t > (sc.L.s09_ediz2 ? sc.L.s09_ediz2.t - 1 : 1e9))) { P.crouch = 1; P.flame = 0.3; P.blink = 0.6; }
    const fx = sc.ev.find((e) => (e.id === 'ates_puskurme' || e.id === 'saldiri_firlatma' || e.id === 'guc_biriktirme') && t >= e.t && t < e.t + 1.2);
    if (fx) { P.flame = 1.8; P.mouth = 1; P.crouch = 0.4; }
  }
  return { P, y };
}
// ---------------- ÇİZİM ----------------
const toS = (x, y, cam) => [960 + (x - cam.cx) * cam.z, 540 + (y - cam.cy) * cam.z];
function drawActor(ctx, sc, a, t, tq, cam, speakingL, lastSpeaker, A) {
  const [sx, sy] = toS(a.x, FEET, cam); if (sx < -600 || sx > W + 600) return;
  ctx.fillStyle = 'rgba(30,15,50,.3)'; const sw = (a.who === 'kozi' || a.who === 'bozkul' ? 120 : 80) * cam.z; ell(ctx, sx, sy + 8 * cam.z, sw, sw * 0.2); ctx.fill();
  if (CAST[a.who]) {
    const { P, face } = kidPose(sc, a, t, tq, speakingL, lastSpeaker, A); P.face = face;
    let bounce = 0; const bo = sc.ev.find((e) => e.id === 'komik_boink' && t >= e.t && t < e.t + 0.6); if (bo && a.who === 'ege') bounce = -Math.sin((t - bo.t) / 0.6 * Math.PI) * 50;
    ctx.save(); ctx.translate(sx, sy + bounce * cam.z); const s = SC * cam.z * HEIGHT[a.who]; ctx.scale(s, s); HAND.ok = false; drawKid(ctx, P, CAST[a.who]); ctx.restore(); if (HAND.ok && P.arm[1] && P.arm[1].gem) { const fl = sc.cfg.stone.flicker ? (Math.sin(t * 9) < -0.2 ? 0.15 : 1) : 1; gemGlow(ctx, HAND.x, HAND.y, 15 * HAND.s, P.arm[1].gem === 'ege' ? '90,170,255' : '70,240,215', t, fl); }
    if (a.who === 'ediz' && sc.cfg.stone && t >= sc.cfg.stone.t0) drawStoneGlow(ctx, sc, a, t, cam, face, A);
  } else {
    const isK = a.who === 'kozi'; const { P, y } = beastPose(sc, a, t, tq, isK ? (sc.cfg.kozi.pal || KP) : BOZKUL_P);
    ctx.save(); ctx.translate(sx, sy + y * cam.z); const s = SC * cam.z * (isK ? 0.82 : 1.0); ctx.scale(s, s); drawKozi(ctx, P); ctx.restore();
  }
}
function drawStoneGlow(ctx, sc, a, t, cam, face, A) {
  const [x, y] = toS(a.x + face * 8, FEET - 255 * SC / 0.62 * 0.62 * 1.0 - 0, cam); const k = 0.6 + 0.4 * Math.sin(t * 6); const sy = y + 0 * cam.z;
  const hy = toS(a.x, FEET - 336 * SC + 134 * SC, cam)[1];
  if (!HAND.ok) glowBands(ctx, x, hy, 40 * cam.z * (0.8 + 0.4 * k), '80,240,220', 0.9, 4);
  if (sc.cfg.stone.beam) { let tx = a.x + 900; if (sc.cfg.stone.beam === 'kozi' && A.kozi) tx = A.kozi.x; const [bx, by] = toS(tx, FEET - 120, cam); const u = sat((t - sc.cfg.stone.t0) / 0.8);
    ctx.save(); ctx.globalAlpha = 0.35 * u; ctx.fillStyle = '#9ffff0'; ctx.beginPath(); ctx.moveTo(x, hy - 6 * cam.z); ctx.lineTo(lerp(x, bx, u), lerp(hy, by, u) - 30 * cam.z); ctx.lineTo(lerp(x, bx, u), lerp(hy, by, u) + 30 * cam.z); ctx.lineTo(x, hy + 6 * cam.z); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function drawEyes(ctx, x, y, s, a = 1, t = 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,6,20,.55)'; ell(ctx, x, y, 34 * s, 20 * s); ctx.fill(); const bl = fract(t / 2.7) > 0.94 ? 0.15 : 1; for (const d of [-1, 1]) { ctx.fillStyle = '#ffd23a'; ell(ctx, x + d * 13 * s, y, 8 * s, 5 * s * bl, d * 0.25); ctx.fill(); ctx.fillStyle = '#5a3a00'; ell(ctx, x + d * 13 * s, y, 2 * s, 4 * s * bl); ctx.fill(); } ctx.restore(); }
function drawShadowBeast(ctx, x, y, s, a, t) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 9; i++) { const ox = Math.sin(t * 1.3 + i * 1.7) * 30, oy = Math.cos(t * 1.1 + i * 2.3) * 20; ctx.fillStyle = i % 2 ? 'rgba(20,10,40,.75)' : 'rgba(40,20,70,.6)'; ell(ctx, x + ox * s + (i - 4) * 18 * s, y - 120 * s + oy * s - Math.abs(i - 4) * -10 * s, 90 * s, 120 * s); ctx.fill(); } ctx.restore(); drawEyes(ctx, x, y - 190 * s, 2.2 * s, a, t); }
function drawFog(ctx, t, amt, move) { ctx.save(); for (let i = 0; i < 6; i++) { const y = 520 + i * 90, off = ((t * (move ? 40 : 12) * (i % 2 ? 1 : -1) + i * 300) % 2400) - 400; ctx.fillStyle = `rgba(210,210,235,${amt * 0.22})`; for (let k = -1; k < 3; k++) { ell(ctx, off + k * 900, y, 520, 70); ctx.fill(); } } ctx.fillStyle = `rgba(200,200,230,${amt * 0.25})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function titleText(ctx, txt, y, size, a = 1, sub = false) { ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = `900 ${size}px system-ui,sans-serif`; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.1; ctx.strokeStyle = INK; ctx.strokeText(txt, W / 2, y); if (sub) ctx.fillStyle = '#fff'; else { const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#ff7a1c'); ctx.fillStyle = g; } ctx.fillText(txt, W / 2, y); ctx.restore(); }
function drawTitle(ctx, sc, t, tq) {
  const S = SET.ucurum || (SET.ucurum = makeSet('ucurum')); ctx.save(); S.draw(ctx, 600, 200, 0.9, t); drawCrystals(ctx, t); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 760); ctx.scale(0.9, 0.9); drawKozi(ctx, { face: 1, t: tq, flame: 1.2 + Math.sin(tq * 5) * 0.3, mouth: t > 1 && t < 2.6 ? 0.6 : 0, gait: trot(0, 0.05), tail: Math.sin(tq * 6) * 0.6 }); ctx.restore();
  const u = sat((t - 0.8) / 1.2); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t; const r = 420 * (1 - u) + 30; drawFlame(ctx, W / 2 + Math.cos(a) * r, 380 + Math.sin(a) * r * 0.3, 40 * (1 - u * 0.6), 12, tq, i); }
  titleText(ctx, 'TÜRKEMON', 420, 190, u); titleText(ctx, 'BÖLÜM 1: İLK TÜRKEMONUM!', 520, 54, sat((t - 2.4) / 0.8), true);
}
function sceneFX(ctx, sc, t, tq, cam, A) {
  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam); const K = A.kozi;
  for (const e of sc.ev) {
    const u = t - e.t; if (u < 0 || u > 2.5) continue;
    if (e.id === 'guc_biriktirme' && K && u < 1.4) { const [x, y] = wp(K.x + K.face * 60, FEET - 80); glowBands(ctx, x, y, (40 + 120 * u) * cam.z, '255,170,40', 1, 4); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 7, r = (130 * (1 - u * 0.5)) * cam.z; drawFlame(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 30 * cam.z, 9 * cam.z, tq, i); } }
    if (e.id === 'ates_puskurme' && K && u < 1.1) { const [x, y] = wp(K.x + K.face * 140, FEET - 110); fireBlast(ctx, x, y, 110 * cam.z * (0.6 + u), sat(u), K.face < 0 ? Math.PI : 0); }
    if (e.id === 'saldiri_firlatma' && K && u < 0.9) { const tx = c.fireTo || K.x + K.face * 600; const p = sat(u / 0.8); const [x, y] = wp(lerp(K.x, tx, p), FEET - 140 - Math.sin(p * Math.PI) * 60); fireBlast(ctx, x, y, 90 * cam.z, 0.6, t * 4); sparks(ctx, x, y, 14, 0.5, 3, 120 * cam.z); if (cam.type === 'action') speedLines(ctx, W, H, t, K.face, 18); }
    if (e.id === 'patlama' && u < 1.6) { const tx = c.fireTo || (K ? K.x + 400 : 1500); const [x, y] = wp(tx, FEET - 170); const p = u / 1.6; fireBlast(ctx, x, y, 200 * cam.z, 0.4 + p * 0.6, 0.4); ring(ctx, x, y, (100 + p * 600) * cam.z, 20 * (1 - p), '#fff', 1 - p); sparks(ctx, x, y, 40, p, 8, 560 * cam.z); }
    if (e.id === 'darbe' && u < 0.6) { const [x, y] = wp(c.karakonc || 1800, FEET - 200); ring(ctx, x, y, (60 + u * 700) * cam.z, 18 * (1 - u / 0.6), '#fff6c8', 1 - u / 0.6); radialLines(ctx, x, y, W, H, t, `rgba(255,255,255,${0.7 * (1 - u / 0.6)})`, 48); }
    if (e.id === 'elektrik' && u < 1.6) { // Bozkul: Kırağı Ulumu (buz) / taş parıltısı
      if (A.bozkul) { const B = A.bozkul; const tx = sc.no === 3 ? (A.ege ? A.ege.x : B.x - 400) : (c.karakonc || B.x + 600); const p = sat(u / 1.0); for (let i = 0; i < 6; i++) { const q = sat(p - i * 0.08); const [x, y] = wp(lerp(B.x + B.face * 90, tx, q), FEET - 120 - Math.sin(q * Math.PI) * 40); ring(ctx, x, y, (30 + i * 10) * cam.z, 6 * (1 - p), '#c8f4ff', 1 - p * 0.6); } const [ix, iy] = wp(tx, FEET - 160); if (p > 0.8) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; taper(ctx, [[ix, iy], [ix + Math.cos(a) * 70 * cam.z, iy + Math.sin(a) * 50 * cam.z]], 7 * cam.z, '#bff4ff'); } }
      else if (A.ediz) { const [x, y] = wp(A.ediz.x, FEET - 260); sparks(ctx, x, y, 20, sat(u / 1.2), 2, 200 * cam.z); }
    }
    if (e.id === 'sasirma_cin' && u < 0.8) { const who = (sc.lines.find((l) => l.t >= e.t - 0.1) || {}).who; const a = A[who] || A.ediz; if (a) { const [x, y] = wp(a.x + 60, FEET - 330 * (HEIGHT[a.who] || 1)); const s = (1 - u / 0.8) * 30 * cam.z; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 3); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.3 : s; ctx.lineTo(Math.cos(i / 8 * TAU) * r, Math.sin(i / 8 * TAU) * r); } ctx.fill(); ctx.restore(); } }
    if (e.id === 'zafer_zili' && K && u < 2) sparks(ctx, ...wp(K.x, FEET - 120), 30, sat(u / 2), 5, 300 * cam.z);
    if (e.id === 'ates_citirti' && K && u < 1.5) sparks(ctx, ...wp(K.x - K.face * 100, FEET - 120), 10, sat(u / 1.5), 1, 90 * cam.z);
    if ((e.id === 'hisirdama' || e.id === 'yaprak_hisirti') && c.bush && u < 1.2) { /* çalı sallanması drawBush içinde */ }
  }
}
function drawBush(ctx, sc, t, cam) { const c = sc.cfg; if (!c.bush) return; const sh = sc.ev.find((e) => (e.id === 'hisirdama' || e.id === 'kosu') && t >= e.t && t < e.t + 1.2); const w = sh ? Math.sin(t * 40) * 6 : 0; const [x, y] = toS(c.bush, FEET + 10, cam); const s = cam.z;
  for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; pts.push([x + (i - 2) * 60 * s + Math.cos(a) * 70 * s + w * s, y - 60 * s - Math.abs(i - 2) * -14 * s + Math.sin(a) * 55 * s]); } part(ctx, pts, { fill: '#5a9a48', shade: '#3e7a34', hi: '#7ab85a', sd: [-1, -1], sw: 14 * s, hiw: 6 * s, lw: 3 }); } }
// ---------------- ANA ÇİZİM ----------------
export function drawFrame(ctx, T) {
  const sc = D.scenes.find((s) => T >= s.start && T < s.start + s.dur) || D.scenes[D.scenes.length - 1]; const t = T - sc.start; const tq = Math.floor(t * 12 + 1e-6) / 12; const c = sc.cfg;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (c.title) { drawTitle(ctx, sc, t, tq); ctx.restore(); return fades(ctx, sc, t); }
  const A = actorsAt(sc, t); const cam = camAt(sc, t, A); const S = SET[c.set];
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot); const ov = 1 + Math.abs(cam.rot) * 3; ctx.scale(ov, ov); ctx.translate(-W / 2, -H / 2);
  // sarsıntı
  const shk = sc.ev.find((e) => (e.id === 'patlama' || e.id === 'darbe' || e.id === 'carpisma_tas') && t >= e.t && t < e.t + 0.5); if (shk) { const k = 1 - (t - shk.t) / 0.5; ctx.translate(Math.sin(t * 97) * 14 * k, Math.cos(t * 83) * 10 * k); }
  const camX = cam.cx - 960, camY = cam.cy - 780 + 240 / cam.z; setInk(clamp(2.4 / cam.z, 0.42, 1)); bgDOF(ctx, (g) => S.draw(g, camX + (c.set === 'ev' ? 0 : XOFF), camY, cam.z, t), cam.z);
  if (c.crystals) { const cr = sc.ev.find((e) => e.id === 'carpisma_tas'); const pt = sc.ev.find((e) => e.id === 'patlama'); drawCrystals(ctx, t, c.crystals[0] === 0 ? 1.2 : (pt ? sat((t - pt.t) / 1.2) * 1.4 : c.crystals[0]), cr ? Math.max(-1, (t - cr.t) / 0.9) : -1); }
  // gizli sarı gözler (izleyici oyunu)
  if (c.eyes && t >= c.eyesT[0] && t < c.eyesT[1]) { const [x, y] = toS(c.eyes[0], FEET - c.eyes[1], cam); drawEyes(ctx, x, y, 0.55 * cam.z, 0.9, t); }
  // sisteki silüetler (Gölge Kurultayı)
  if (c.silhouettes) { const h = sc.ev.find((e) => e.id === 'homurtu'); if (h && t > h.t) { const a = sat((t - h.t) / 1.5) * 0.85; c.silhouettes.forEach((x, i) => { const [sx, sy] = toS(x, FEET, cam); ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, sy); const s = SC * cam.z * (i ? 1.15 : 0.95); ctx.scale(-s, s); drawKid(ctx, { byaw: 0.4, head: { yaw: 0.3, emo: 'angry' } }, SIL); ctx.restore(); }); } }
  // Karakonç (9. sahnede açığa çıkar)
  if (c.karakonc) { const h = sc.ev.find((e) => e.id === 'homurtu'); const pt = sc.ev.find((e) => e.id === 'patlama'); if (h && t > h.t - 0.3) { let a = sat((t - h.t + 0.3) / 0.8); if (pt && t > pt.t) a *= 1 - sat((t - pt.t - 0.6) / 1.2); const [sx, sy] = toS(c.karakonc, FEET, cam); drawShadowBeast(ctx, sx, sy, cam.z * 0.8, a, t); } }
  // oyuncular
  const spk = sc.lines.find((l) => t >= l.t && t <= l.t + l.dur); const prev = sc.lines.filter((l) => l.t + l.dur < t).pop(); const lastSpeaker = prev ? prev.who : null;
  const order = Object.values(A).sort((a, b) => (a.who === 'kozi' || a.who === 'bozkul' ? 1 : 0) - (b.who === 'kozi' || b.who === 'bozkul' ? 1 : 0));
  for (const a of order) { if (a.who === 'kozi' && c.bush) continue; drawActor(ctx, sc, a, t, tq, cam, spk, lastSpeaker, A); }
  if (c.bush && A.kozi) { drawActor(ctx, sc, A.kozi, t, tq, cam, spk, lastSpeaker, A); drawBush(ctx, sc, t, cam); }
  sceneFX(ctx, sc, t, tq, cam, A);
  ctx.restore();
  S.drawFore(ctx, camX + XOFF, camY, cam.z);
  if (S.fog) drawFog(ctx, t, S.fog, c.fogMove);
  if (S.tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = S.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  postFX(ctx, { night: /gece|aksam|safak/.test(S.pal || c.set) }); setInk(1);
  // darbe beyazlığı
  const fl = sc.ev.find((e) => e.id === 'patlama' && t >= e.t && t < e.t + 0.25); if (fl) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - fl.t) / 0.25})`; ctx.fillRect(0, 0, W, H); }
  if (c.ending24) { const g = sc.ev.find((e) => e.id === 'gizem_yankisi'); if (g && t > g.t - 0.8) { const a = sat((t - g.t + 0.8) / 0.6); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); if (t > g.t) { ctx.fillStyle = `rgba(0,0,0,${sat((t - g.t) / 0.5)})`; ctx.fillRect(0, 0, W, H); titleText(ctx, 'Bundan 24 saat önce...', 560, 72, sat((t - g.t - 0.3) / 0.6), true); } } }
  if (c.endCard) endCard(ctx, sc, t);
  fades(ctx, sc, t);
}
function endCard(ctx, sc, t) {
  const l = sc.L.s10_kutlu2; if (!l) return; const t0 = l.t + l.dur + 0.6; if (t < t0) return; const u = sat((t - t0) / 0.8);
  ctx.save(); ctx.fillStyle = `rgba(8,6,24,${0.82 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  titleText(ctx, 'TÜRKEMON', 250, 130, u); titleText(ctx, 'SONRAKİ BÖLÜM: PINAROVA\'NIN SIRRI', 400, 60, sat((t - t0 - 0.6) / 0.6), true);
  titleText(ctx, 'Sarı gözleri kaç kez gördün? Yorumlara yaz!', 560, 50, sat((t - t0 - 1.4) / 0.6), true);
  titleText(ctx, 'Abone ol, Közi ile maceraya devam!', 680, 46, sat((t - t0 - 2.2) / 0.6), true);
  const k = sat((t - t0 - 1.0) / 1.0); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 980); ctx.scale(0.55, 0.55); drawKozi(ctx, { face: 1, t: Math.floor(t * 12) / 12, flame: 1.1, mouth: 0.4 + 0.3 * Math.sin(t * 8), gait: trot(0, 0.05), tail: Math.sin(t * 8) * 0.6 }); ctx.restore();
  drawEyes(ctx, 1700, 900, 1.2, sat((t - t0 - 3.5) / 1.0), t);
}
function fades(ctx, sc, t) { let a = 0; if (sc.no !== 1 && sc.no !== 0) a = Math.max(a, 1 - t / 0.35); if (sc.no !== 0) a = Math.max(a, (t - (sc.dur - 0.3)) / 0.3); if (sc.no === 0) a = Math.max(a, 1 - t / 0.6); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); } }
export const total = () => D.total;
