// TÜRKEMON — BÖLÜM 2: PINAROVA'NIN SIRRI  Otomatik yönetmen (scripts/bolum2_yonetmen_uret.py ile bolum1.js'ten üretilir; elle düzenleme yapmayın).
// Ses kurgusu (veri.json) zaman çizelgesidir: replik başlangıçları → kamera kesmeleri + konuşan karakter + dudak senkronu;
// efekt sesleri → görsel efektler; Közi sesleri → Közi animasyonları. Sahne başına yalnızca set, oyuncu yerleşimi ve özel anlar elle tanımlıdır.
import { makeSet, drawCrystals, XOFF } from '/engine/sets.js';
import { drawKid, CAST, HEIGHT, HAND } from '/engine/kid.js';
import { bg as bgDOF, post as postFX, gemGlow } from '/engine/gorsel2.js';
import { drawKozi, drawFlame, BOZKUL_P, KOZI_KIZGIN, KP, DAMLU_P, KOZI_ALEV, KOZI_AK } from '/engine/kozi.js';
import { fireBlast, ring, sparks, speedLines, radialLines } from '/engine/fx.js';
import { lerp, clamp, ell, part, taper, TAU, glowBands, INK, setInk } from '/engine/anime.js';
export const W = 1920, H = 1080, FPS = 24; const FEET = 880, SC = 0.62;
const sat = (u) => clamp(u, 0, 1), fract = (x) => x - Math.floor(x);
const ease = { lin: (u) => u, io: (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out: (u) => 1 - Math.pow(1 - u, 3) };
const SIL = { pal: { skin: '#1c1626', skinSh: '#120e1a', skinHi: '#2a2236', hair: '#1c1626', hairSh: '#120e1a', hairHi: '#2a2236', iris: '#ffd23a', irisDk: '#ffb000', irisLt: '#fff2a0', shirt: '#1c1626', shirtSh: '#120e1a', pants: '#1c1626', pantsSh: '#120e1a', pantsHi: '#2a2236', shoe: '#120e1a', shoeSh: '#0a0810', vest: '#1c1626', vestSh: '#120e1a', sock: '#1c1626' }, longPants: true, longSleeve: true, robe: true, hood: true };
// ---------------- SAHNE TANIMLARI ----------------
// x: dünya konumu; kf: [[zaman, x]] (zaman: saniye | 'L:id' replik başı | 'L:id+0.5' | 'E' sahne sonu-…); face: +1 sağa bakar
// ---------------- SAHNE TANIMLARI (Bölüm 2) ----------------
// x: dünya konumu; kf: [[zaman, x]]; sk: [[zaman, batma_px]] (suya batma, su çizgisinde kırpılır); face: +1 sağa bakar. Pınar havuzu x≈1530–2470.
const BEASTS = new Set(['kozi', 'bozkul', 'damlu']);
const CFG = {
  0: { set: 'pinar_gece', cast: { ediz: { x: 1440, face: 1 }, ege: { kf: [[0, 1560], [1.0, 1560], [1.5, 1700]], sk: [[0, 0], [1.3, 0], [1.8, 70], ['L:b2s00_ediz2', 100], ['L:b2s00_ediz3', 150], ['L:b2s00_ediz3+0.9', 460]], face: -1 } }, kozi: { x: 1290, face: 1 },
       underGlow: [1760, 1.5, 'E'], silhouettes: { xs: [2640, 2800], from: 'L:b2s00_pusat1-0.6' }, crystals: [0.4], wideZ: 0.9, ending24: 'Bundan bir gün önce...', eyes: [2560, 330, 0.5, 'L:b2s00_ege1'] },
  1: { title: true },
  2: { set: 'cinar_sabah', cast: { ege: { x: 850, face: 1 }, ediz: { x: 1040, face: 1 }, nine: { x: 1330, face: -1 }, kutlu: { x: 1640, face: -1 } }, kozi: { x: 1180, face: 1 },
       stone: { who: 'ege', from: 'L:b2s02_ege1-0.3', to: 'L:b2s02_ege2+1.0', flicker: true }, eyes: [1500, 560, 'L:b2s02_kutlu1', 'L:b2s02_kutlu2+1'] },
  3: { set: 'yol_deniz', cast: { ege: { kf: [[0, 100], ['L:b2s03_ediz2', 1700], ['E', 1760]], face: 1 }, ediz: { kf: [[0, 320], ['L:b2s03_ediz2', 1920], ['E', 1980]], face: 1 }, tug: { kf: [[0, 560], ['L:b2s03_ediz2', 2160], ['E', 2200]], face: 1 } },
       kozi: { kf: [[0, 440], ['L:b2s03_ediz2', 2040], ['E', 2080]], face: 1 }, bozkul: { kf: [[0, 700], ['L:b2s03_ediz2', 2300], ['E', 2330]], face: 1 }, walkUntil: 'L:b2s03_ediz2', eyes: [1500, 430, 'L:b2s03_ege1', 'L:b2s03_tug3'] },
  4: { set: 'cesme', cast: { ege: { x: 720, face: 1 }, ediz: { x: 900, face: 1 }, tug: { x: 1100, face: 1 }, ayla: { x: 1420, face: -1 } }, kozi: { x: 560, face: 1 }, bozkul: { x: 1230, face: 1 },
       stone: { who: 'ege', from: 'L:b2s04_ege1-0.4', beam: 1700 }, eyes: [1700, 175, 'L:b2s04_ayla2', 'L:b2s04_ayla3'] },
  5: { set: 'sahil', cast: { pusat: { x: 1440, face: -1 }, calkan: { x: 1770, face: -1 },
         ege: { kf: [[0, 780], ['L:b2s05_ege1-1.2', 780], ['L:b2s05_ege1', 1250], ['L:b2s05_pusat2+1.0', 1250], ['L:b2s05_calkan2-0.2', 300]], face: 1 },
         ediz: { kf: [[0, 960], ['L:b2s05_pusat2+1.0', 960], ['L:b2s05_calkan2-0.2', 120]], face: 1 }, tug: { kf: [[0, 620], ['L:b2s05_pusat2+1.0', 620], ['L:b2s05_calkan2-0.2', -160]], face: 1 } },
       kozi: { kf: [[0, 1080], ['L:b2s05_pusat2+1.0', 1080], ['L:b2s05_calkan2-0.2', 200]], face: 1 }, bozkul: { kf: [[0, 500], ['L:b2s05_pusat2+1.0', 500], ['L:b2s05_calkan2-0.2', -300]], face: 1 }, eyes: [1600, 70, 'L:b2s05_calkan1', 'L:b2s05_tug1'] },
  6: { set: 'zeytinlik', cast: { ege: { x: 1000, face: 1 }, ediz: { x: 1240, face: -1 }, tug: { kf: [[0, 2400], ['L:b2s06_tug1-2.2', 2400], ['L:b2s06_tug1', 1620]], face: -1 } },
       kozi: { kf: [[0, 1480], ['L:b2s06_ege3-1.6', 1480], ['L:b2s06_ege3-0.3', 1110]], face: -1 }, bozkul: { kf: [[0, 2560], ['L:b2s06_tug1-2.2', 2560], ['L:b2s06_tug1', 1790]], face: -1 }, eyes: [760, 560, 'L:b2s06_ediz1', 'L:b2s06_ediz2+1'] },
  7: { set: 'pinar_gece', cast: { ege: { kf: [[0, 940], ['L:b2s07_calkan2-0.4', 940], ['L:b2s07_calkan2+1.4', 1640]], sk: [[0, 0], ['L:b2s07_ege1', 0], ['L:b2s07_ege1+1.2', 70]], face: 1 }, ediz: { x: 1100, face: 1 }, tug: { x: 1260, face: 1 },
         calkan: { x: 2180, face: 1 }, pusat: { x: 2380, face: -1 } }, kozi: { x: 1180, face: 1 }, bozkul: { x: 1360, face: 1 }, pump: 2440, net: { from: 'calkan', to: 1640 }, crystals: [0.5], eyes: [2620, 300, 'L:b2s07_pusat1', 'L:b2s07_tug1+1'] },
  8: { set: 'pinar_gece', cast: { ege: { kf: [[0, 1640], ['L:b2s08_ediz1-0.6', 1640], ['L:b2s08_ediz1-0.5', 1420]], sk: [[0, 70], [0.7, 460], ['L:b2s08_ediz1-0.55', 460], ['L:b2s08_ediz1-0.5', 0]], face: 1 },
         ediz: { x: 1280, face: 1 }, tug: { x: 1060, face: 1 },
         calkan: { kf: [[0, 2180], ['L:b2s08_pusat1+0.4', 2180], ['L:b2s08_calkan1+1.8', 3400]], face: -1 }, pusat: { kf: [[0, 2340], ['L:b2s08_pusat1+0.6', 2340], ['L:b2s08_pusat1+2.6', 3500]], face: -1 } },
       kozi: { x: 1170, face: 1 }, bozkul: { x: 950, face: 1 }, damlu: { kf: [[0, 1700], ['L:b2s08_ediz1-0.5', 1540]], sk: [[0, 999], ['L:b2s08_ediz1-0.55', 999], ['L:b2s08_ediz1-0.5', 0]], face: -1 },
       pump: 2440, net: { from: 2180, to: 1640 }, fireTo: 2440, waterTo: 2440, under: ['L:b2s08_ege1-1.8', 'L:b2s08_ediz1-0.5'], crystals: [0.5], eyes: [1700, 40, 'L:b2s08_tug1', 'L:b2s08_ege4'] },
  9: { set: 'pinar_safak', cast: { ege: { x: 1180, face: 1 }, ediz: { x: 1360, face: 1 }, tug: { x: 1540, face: 1 }, ayla: { x: 1820, face: -1 } }, kozi: { x: 860, face: 1 }, damlu: { x: 1050, face: 1 }, bozkul: { x: 1680, face: 1 }, koziForm: 'alev',
       stone: { who: 'ediz', from: 'L:b2s09_ayla2-0.6', to: 'L:b2s09_ediz1+1.5' }, poolGlow: true, eyes: [2420, 560, 'L:b2s09_ayla3', 'L:b2s09_tug1+1'] },
  10: { set: 'pinar_gece', cast: { ege: { x: 1140, face: 1 }, ediz: { x: 1310, face: 1 }, tug: { x: 1560, face: -1 } }, kozi: { x: 1440, face: -1 }, damlu: { x: 990, face: 1 }, bozkul: { x: 1760, face: -1 }, koziForm: 'alev',
       crystals: [0, 'crack'], endCard: true, eyes: [2480, 360, 'L:b2s10_ege2', 'E'] },
};

let D = null; const SET = {};
export function init(data) {
  D = data;
  for (const sc of D.scenes) {
    const c = CFG[sc.no]; sc.cfg = c; if (c.set && !SET[c.set]) SET[c.set] = makeSet(c.set);
    sc.L = {}; for (const l of sc.lines) sc.L[l.id] = l;
    const T = (v) => { if (typeof v === 'number') return v; if (v === 'E') return sc.dur; const m = /^L:(\w+)([+-][\d.]+)?$/.exec(v); const L0 = sc.L[m[1]]; if (!L0) { console.log('eksik replik', m[1]); return sc.dur * 0.5; } return L0.t + (m[2] ? +m[2] : 0); };
    sc.T = T; const prep = (o) => { if (!o) return; if (o.kf) o.k = o.kf.map(([a, b]) => [T(a), b]); if (o.sk) o.skk = o.sk.map(([a, b]) => [T(a), b]); if (o.from !== undefined) o.t0 = T(o.from); o.t1 = o.to !== undefined ? T(o.to) : 1e9; };
    for (const k in (c.cast || {})) prep(c.cast[k]); prep(c.kozi); prep(c.bozkul); prep(c.damlu); prep(c.stone); prep(c.silhouettes);
    if (c.under) c.underT = c.under.map(T); if (c.underGlow) c.underGlowT = [T(c.underGlow[1]), T(c.underGlow[2])]; if (c.walkUntil) c.walkT = T(c.walkUntil); if (c.netFly) c.netFly.t0 = T(c.netFly.at);
    if (c.eyes) c.eyesT = [T(c.eyes[2]), T(c.eyes[3])];
    sc.shots = planShots(sc);
  }
}
const posAt = (o, t) => { if (!o.k) return o.x; const k = o.k; if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / Math.max(1e-3, k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], ease.io(u)); } return k[k.length - 1][1]; };
const skAt = (o, t) => { if (!o || !o.skk) return 0; const k = o.skk; if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / Math.max(1e-3, k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], u); } return k[k.length - 1][1]; };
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
    if (c.walkT && l.t < c.walkT) type = i % 3 === 2 ? 'two' : 'track';
    else if (i === 0 && first > 3) type = 'ms';
    else if (strong.has(l.emo) && prevType !== 'cu') type = 'cu';
    else if (prevWho === l.who) type = prevType === 'ms' ? 'two' : 'ms';
    else type = ['ms', 'two', 'ms', 'ots'][i % 4];
    if (l.id === 'b2s10_ediz2') type = 'audience';
    shots.push({ t0, type, who: l.who, other: prevWho && prevWho !== l.who ? prevWho : null, line: l }); prevWho = l.who; prevType = type;
  });
  const last = ls.length ? ls[ls.length - 1] : null; if (last && sc.dur - (last.t + last.dur) > 2.5) shots.push({ t0: last.t + last.dur + 0.4, type: 'wide' });
  // efekt anlarında kısa kesmeler (aksiyon)
  for (const e of sc.ev) { if (['saldiri_firlatma', 'guc_biriktirme', 'buz_donma'].includes(e.id) && c.kozi) shots.push({ t0: e.t - 0.05, type: e.id === 'guc_biriktirme' ? 'kozi' : 'action', dur: 1.1 }); if (e.k === 'y' && e.who === 'damlu' && e.id === 'guc') shots.push({ t0: e.t - 0.05, type: 'action', dur: 1.3 }); if (e.id === 'ag_firlatma') shots.push({ t0: e.t - 0.05, type: 'wide', dur: 1.4 }); }
  if (c.under) shots.push({ t0: c.underT[0], type: 'under', dur: c.underT[1] - c.underT[0] });
  extraShots(sc, shots);
  if (c.stone && c.stone.t0 !== undefined && c.stone.t0 < sc.dur) shots.push({ t0: c.stone.t0 + 0.25, type: 'stone', dur: 2.0, who: c.stone.who || 'ediz' });
  shots.sort((a, b) => a.t0 - b.t0); return shots;
}
function actorsAt(sc, t) {
  const c = sc.cfg, A = {};
  for (const who in (c.cast || {})) A[who] = { who, x: posAt(c.cast[who], t), v: velAt(c.cast[who], t), face: c.cast[who].face };
  if (c.kozi) A.kozi = { who: 'kozi', x: posAt(c.kozi, t), v: velAt(c.kozi, t), face: c.kozi.face };
  if (c.bozkul) A.bozkul = { who: 'bozkul', x: posAt(c.bozkul, t), v: velAt(c.bozkul, t), face: c.bozkul.face };
  if (c.damlu) A.damlu = { who: 'damlu', x: posAt(c.damlu, t), v: velAt(c.damlu, t), face: c.damlu.face };
  for (const k in A) { const o = k === 'kozi' ? c.kozi : k === 'bozkul' ? c.bozkul : k === 'damlu' ? c.damlu : c.cast[k]; A[k].sink = skAt(o, t); if (A[k].x < -700 || A[k].x > 3150) delete A[k]; }
  return A;
}
function camAt(sc, t, A) {
  const c = sc.cfg; let cur = sc.shots[0]; for (const s of sc.shots) { if (s.t0 <= t && (!s.dur || t < s.t0 + s.dur)) cur = s; }
  // geçici aksiyon kesmesi bittiyse önceki asıl çekime dön
  if (cur.dur && t >= cur.t0 + cur.dur) { cur = sc.shots.filter((s) => !s.dur && s.t0 <= t).pop() || sc.shots[0]; }
  const next = sc.shots.find((s) => s.t0 > cur.t0); const t1 = next ? next.t0 : sc.dur; const u = sat((t - cur.t0) / Math.max(0.5, t1 - cur.t0));
  const vis = Object.values(A).filter((a) => !(a.sink > 300)); const xs = (vis.length ? vis : [{ x: 1500 }]).map((a) => a.x); const mn = Math.min(...xs), mx = Math.max(...xs); const S = (who) => A[who] && !(A[who].sink > 300) ? A[who].x : (mn + mx) / 2;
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
    case 'kozi': cx = (A.kozi || A.damlu).x; z = 3.4 * (1 + 0.1 * u); cy = FEET - 85; rot = -0.04; break;
    case 'stone': { const st = c.stone, h = HEIGHT[cur.who] || 1, f = A[cur.who] ? A[cur.who].face : 1; cx = S(cur.who) + f * 40 * h; z = 4.6 * (1 + 0.08 * u); cy = FEET - 262 * h; break; }
    case 'action': { const K = A.kozi || A.damlu || Object.values(A)[0]; cx = c.fireTo ? (K.x + c.fireTo) / 2 : K.x + 200; z = 0.85; cy = FEET - 180; rot = 0.03; break; }
    case 'under': cx = 960; z = 1; cy = 540; break;
  }
  return { cx, cy, z, rot, type: cur.type, who: cur.who };
}
const nearest = (A, who) => { if (!A[who]) return null; let b = null, d = 1e9; for (const k in A) { if (k === who || BEASTS.has(k)) continue; const dd = Math.abs(A[k].x - A[who].x); if (dd < d) { d = dd; b = k; } } return b; };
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
  } else if (tgt) { P.head.lx = 0.2; }
  // sahneye özel tepkiler (Bölüm 2)
  if (speakingL && speakingL.id === 'b2s10_ediz2' && who === 'ediz') { const w = Math.sin(tq * 5) * 0.1; P.head.yaw = 0.05; P.byaw = 0.95; P.arm[1] = { a: 2.0 + w, e: 0.4 }; }
  if (sc.no === 0 && who === 'ediz') { P.arm = [{ a: 0.4, e: 0.4 }, { a: 1.55, e: 0.15 }]; P.lean = 0.1; if (!speakingL || speakingL.who !== 'ediz') P.head.emo = 'surprised'; }
  if (a.sink > 12) { const k = Math.sin(tq * 11); P.arm = [{ a: 2.7 + k * 0.3, e: 0.6 }, { a: 2.5 - k * 0.3, e: 0.7 }]; P.head.emo = 'surprised'; if (!speakingL || speakingL.who !== who) P.head.mouth = 'O'; P.hip = [{ a: 0.3 * k, k: 0.4 }, { a: -0.3 * k, k: 0.4 }]; P.bob = 0; }
  if ((who === 'calkan' || who === 'pusat') && Math.abs(a.v) > 330) P.head.emo = 'surprised';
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
    if (m === 'saldiri_oncesi') { P.crouch = 0.65; P.angry = 1; P.brow = -2; P.flame = 1.3; P.mouth = 0.3 * Math.abs(Math.sin(tq * 14)); P.gait = { fa: 0.4, fb: 0.5, ha: -0.6, hb: 0.8, fa2: -0.3, fb2: 0.5, ha2: -0.4, hb2: 0.8 }; P.lx = 0.8; }
    if (m === 'guc') { P.flame = 2.0; P.mouth = 0.9; y -= Math.sin(sat(u / 0.8) * Math.PI) * 40; P.pitch = -0.12; }
    if (m === 'mutlu') { y -= Math.abs(Math.sin(u * 7)) * 40 * (1 - u / 1.8); P.mouth = 0.5; P.tail = Math.sin(tq * 12) * 0.7; }
    if (m === 'heyecan') { y -= Math.abs(Math.sin(u * 5.5)) * 90 * (1 - u / 1.8); P.mouth = 0.7; P.flame = 1.4; P.tail = Math.sin(tq * 14) * 0.8; }
    if (m === 'isim' || m === 'cagri') { P.mouth = 0.4 + 0.4 * Math.abs(Math.sin(tq * 9)); P.pitch = -0.1; P.tail = Math.sin(tq * 10) * 0.6; }
    if (m === 'yorgun') { P.crouch = 1; P.flame = 0.3; P.blink = 0.6; }
    if (sc.no === 0 && !m) { P.crouch = 0.5; P.flame = 0.4; P.tail = -0.3; P.lx = 0.9; }
    const fx = sc.ev.find((e) => (e.id === 'ates_puskurme' || e.id === 'saldiri_firlatma' || e.id === 'guc_biriktirme') && t >= e.t && t < e.t + 1.2);
    if (fx) { P.flame = 1.8; P.mouth = 1; P.crouch = 0.4; }
  }
  if (a.who === 'damlu') {
    const ev = sc.ev.filter((e) => e.k === 'y' && e.who === 'damlu' && t >= e.t && t < e.t + 1.8).pop(); const m = ev ? ev.id : null, u = ev ? (t - ev.t) : 0;
    P.flame = 0.5 + Math.sin(tq * 4) * 0.1;
    if (m === 'mutlu' || m === 'isim') { y -= Math.abs(Math.sin(u * 6)) * 34 * (1 - u / 1.8); P.mouth = 0.45; P.tail = Math.sin(tq * 10) * 0.6; }
    if (m === 'cagri') { P.mouth = 0.4; P.pitch = -0.08; }
    if (m === 'korku') { P.crouch = 0.8; P.tail = -0.4; }
    if (m === 'guc' && u < 1.3) { P.mouth = 0.9; P.crouch = 0.35; P.flame = 1.4; P.pitch = -0.1; }
  }
  return { P, y };
}
// ---------------- ÇİZİM ----------------
const toS = (x, y, cam) => [960 + (x - cam.cx) * cam.z, 540 + (y - cam.cy) * cam.z];
function drawActor(ctx, sc, a, t, tq, cam, speakingL, lastSpeaker, A) {
  const [sx, sy] = toS(a.x, FEET, cam); if (sx < -600 || sx > W + 600) return;
  ctx.fillStyle = 'rgba(30,15,50,.3)'; const sw = (BEASTS.has(a.who) ? 120 : 80) * cam.z; const sink = a.sink || 0; if (sink > 400) return; if (sink < 5) { ell(ctx, sx, sy + 8 * cam.z, sw, sw * 0.2); ctx.fill(); }
  ctx.save(); if (sink > 0) { ctx.beginPath(); ctx.rect(-W, -H, 3 * W, sy + 4 * cam.z + H); ctx.clip(); ctx.translate(0, sink * cam.z); }
  if (CAST[a.who]) {
    const { P, face } = kidPose(sc, a, t, tq, speakingL, lastSpeaker, A); P.face = face;
    let bounce = 0; const bo = sc.ev.find((e) => e.id === 'komik_boink' && t >= e.t && t < e.t + 0.6); if (bo && a.who === 'ege') bounce = -Math.sin((t - bo.t) / 0.6 * Math.PI) * 50;
    ctx.save(); ctx.translate(sx, sy + bounce * cam.z); const s = SC * cam.z * HEIGHT[a.who]; ctx.scale(s, s); HAND.ok = false; drawKid(ctx, P, CAST[a.who]); ctx.restore(); if (HAND.ok && P.arm[1] && P.arm[1].gem) { const fl = sc.cfg.stone.flicker ? (Math.sin(t * 9) < -0.2 ? 0.15 : 1) : 1; gemGlow(ctx, HAND.x, HAND.y, 15 * HAND.s, P.arm[1].gem === 'ege' ? '90,170,255' : '70,240,215', t, fl); }
    const st = sc.cfg.stone; if (st && a.who === (st.who || 'ediz') && t >= st.t0 && t < st.t1 && !(st.flicker && Math.sin(t * 9) < -0.2)) drawStoneGlow(ctx, sc, a, t, cam, face, A);
  } else {
    const isK = a.who === 'kozi', isD = a.who === 'damlu'; const { P, y } = beastPose(sc, a, t, tq, isK ? kozPal(sc, t) : isD ? DAMLU_P : BOZKUL_P);
    ctx.save(); ctx.translate(sx, sy + y * cam.z); const s = SC * cam.z * (isK ? kozScale(sc, t) : isD ? 0.66 : 1.0); if (isK) kozExtra(ctx, sc, t, P, sx, sy + y * cam.z, s); ctx.scale(s, s); drawKozi(ctx, P); ctx.restore();
  }
  ctx.restore();
  if (sink > 0 && sink < 400) { const k = 0.5 + 0.5 * Math.sin(t * 7); ring(ctx, sx, sy + 4 * cam.z, (70 + 20 * k) * cam.z, 5 * cam.z, 'rgba(200,235,255,.85)', 0.8); ring(ctx, sx, sy + 4 * cam.z, (120 + 30 * k) * cam.z, 3 * cam.z, 'rgba(200,235,255,.5)', 0.5); }
}
function drawStoneGlow(ctx, sc, a, t, cam, face, A) {
  const [x, y] = toS(a.x + face * 8, FEET - 255 * SC / 0.62 * 0.62 * 1.0 - 0, cam); const k = 0.6 + 0.4 * Math.sin(t * 6); const sy = y + 0 * cam.z;
  const hy = toS(a.x, FEET - (336 - 134) * SC * (HEIGHT[a.who] || 1), cam)[1];
  if (!HAND.ok) glowBands(ctx, x, hy, 40 * cam.z * (0.8 + 0.4 * k), a.who === 'ege' ? '90,180,255' : '80,240,220', 0.9, 4);
  if (sc.cfg.stone.beam) { let tx = typeof sc.cfg.stone.beam === 'number' ? sc.cfg.stone.beam : a.x + 900; if (sc.cfg.stone.beam === 'kozi' && A.kozi) tx = A.kozi.x; const [bx, by] = toS(tx, FEET - 120, cam); const u = sat((t - sc.cfg.stone.t0) / 0.8);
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
  titleText(ctx, 'TÜRKEMON', 420, 190, u); titleText(ctx, "BÖLÜM 2: PINAROVA'NIN SIRRI", 520, 54, sat((t - 2.4) / 0.8), true);
  for (let i = 0; i < 18; i++) { const ph = fract(t * 0.5 + i * 0.137); const x = 200 + (i * 211) % 1520, y = 120 + ph * 900; ctx.fillStyle = `rgba(150,220,255,${0.7 * (1 - ph)})`; ell(ctx, x, y, 7, 11); ctx.fill(); }
  ctx.save(); ctx.translate(W / 2 + 330, 790); ctx.scale(0.6, 0.6); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, mouth: t > 1.6 && t < 2.6 ? 0.5 : 0, gait: trot(0, 0.05), tail: Math.sin(tq * 5) * 0.5, flame: 0.6 }); ctx.restore();
}
function sceneFX(ctx, sc, t, tq, cam, A) {
  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam); const K = A.kozi; fx2(ctx, sc, t, tq, cam, A, wp);
  for (const e of sc.ev) {
    const u = t - e.t; if (u < 0 || u > 2.5) continue;
    if (e.id === 'guc_biriktirme' && K && u < 1.4) { const [x, y] = wp(K.x + K.face * 60, FEET - 80); glowBands(ctx, x, y, (40 + 120 * u) * cam.z, '255,170,40', 1, 4); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 7, r = (130 * (1 - u * 0.5)) * cam.z; drawFlame(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 30 * cam.z, 9 * cam.z, tq, i); } }
    if (e.id === 'ates_puskurme' && K && u < 1.1) { const [x, y] = wp(K.x + K.face * 140, FEET - 110); fireBlast(ctx, x, y, 110 * cam.z * (0.6 + u), sat(u), K.face < 0 ? Math.PI : 0); }
    if (e.id === 'saldiri_firlatma' && K && u < 0.9) { const tx = c.fireTo || K.x + K.face * 600; const p = sat(u / 0.8); const [x, y] = wp(lerp(K.x, tx, p), FEET - 140 - Math.sin(p * Math.PI) * 60); fireBlast(ctx, x, y, 90 * cam.z, 0.6, t * 4); sparks(ctx, x, y, 14, 0.5, 3, 120 * cam.z); if (cam.type === 'action') speedLines(ctx, W, H, t, K.face, 18); }
    if (e.id === 'patlama' && u < 1.6 && false) { const tx = c.fireTo || (K ? K.x + 400 : 1500); const [x, y] = wp(tx, FEET - 170); const p = u / 1.6; fireBlast(ctx, x, y, 200 * cam.z, 0.4 + p * 0.6, 0.4); ring(ctx, x, y, (100 + p * 600) * cam.z, 20 * (1 - p), '#fff', 1 - p); sparks(ctx, x, y, 40, p, 8, 560 * cam.z); }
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
  if (c.under && t >= c.underT[0] && t < c.underT[1]) { drawUnder(ctx, sc, t, tq); ctx.restore(); return fades(ctx, sc, t); }
  const A = actorsAt(sc, t); const cam = camAt(sc, t, A); const S = SET[c.set];
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot); const ov = 1 + Math.abs(cam.rot) * 3; ctx.scale(ov, ov); ctx.translate(-W / 2, -H / 2);
  // sarsıntı
  const shk = sc.ev.find((e) => (e.id === 'patlama' || e.id === 'darbe' || e.id === 'carpisma_tas') && t >= e.t && t < e.t + 0.5); if (shk) { const k = 1 - (t - shk.t) / 0.5; ctx.translate(Math.sin(t * 97) * 14 * k, Math.cos(t * 83) * 10 * k); }
  const camX = cam.cx - 960, camY = cam.cy - 780 + 240 / cam.z; setInk(clamp(2.4 / cam.z, 0.42, 1)); bgDOF(ctx, (g) => S.draw(g, camX + (c.set === 'ev' ? 0 : XOFF), camY, cam.z, t), cam.z);
  if (c.crystals) { const cr = sc.ev.find((e) => e.id === 'carpisma_tas'); const pt = sc.ev.find((e) => e.id === 'patlama'); drawCrystals(ctx, t, c.crystals[0] === 0 ? 1.2 : (pt ? sat((t - pt.t) / 1.2) * 1.4 : c.crystals[0]), cr ? Math.max(-1, (t - cr.t) / 0.9) : -1); }
  // gizli sarı gözler (izleyici oyunu)
  if (c.eyes && t >= c.eyesT[0] && t < c.eyesT[1]) { const [x, y] = toS(c.eyes[0], FEET - c.eyes[1], cam); drawEyes(ctx, x, y, 0.55 * cam.z, 0.9, t); }
  props(ctx, sc, t, tq, cam, A);
  // sisteki silüetler (Gölge Kurultayı)
  if (c.silhouettes) { const h = { t: c.silhouettes.t0 }; if (t > h.t) { const a = sat((t - h.t) / 1.0) * 0.9; c.silhouettes.xs.forEach((x, i) => { const [sx, sy] = toS(x, FEET, cam); ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, sy); const s = SC * cam.z * (i ? 1.15 : 0.95); ctx.scale(-s, s); drawKid(ctx, { byaw: 0.4, head: { yaw: 0.3, emo: 'angry' } }, SIL); ctx.restore(); }); } }
  // Karakonç (9. sahnede açığa çıkar)
  if (c.karakonc) { const h = sc.ev.find((e) => e.id === 'homurtu'); const pt = sc.ev.find((e) => e.id === 'patlama'); if (h && t > h.t - 0.3) { let a = sat((t - h.t + 0.3) / 0.8); if (pt && t > pt.t) a *= 1 - sat((t - pt.t - 0.6) / 1.2); const [sx, sy] = toS(c.karakonc, FEET, cam); drawShadowBeast(ctx, sx, sy, cam.z * 0.8, a, t); } }
  // oyuncular
  const spk = sc.lines.find((l) => t >= l.t && t <= l.t + l.dur); const prev = sc.lines.filter((l) => l.t + l.dur < t).pop(); const lastSpeaker = prev ? prev.who : null;
  const bigK = koziForm(sc, t).k > 0.5; const order = Object.values(A).sort((a, b) => { const r = (q) => q.who === 'kozi' && bigK ? -1 : BEASTS.has(q.who) ? 1 : 0; return r(a) - r(b); });
  for (const a of order) { if (a.who === 'kozi' && c.bush) continue; drawActor(ctx, sc, a, t, tq, cam, spk, lastSpeaker, A); }
  netDraw(ctx, sc, t, cam, A);
  if (c.bush && A.kozi) { drawActor(ctx, sc, A.kozi, t, tq, cam, spk, lastSpeaker, A); drawBush(ctx, sc, t, cam); }
  sceneFX(ctx, sc, t, tq, cam, A);
  ctx.restore();
  S.drawFore(ctx, camX + XOFF, camY, cam.z);
  if (S.fog) drawFog(ctx, t, S.fog, c.fogMove);
  if (S.tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = S.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  postFX(ctx, { night: /gece|aksam|safak/.test(S.pal || c.set) }); setInk(1);
  // darbe beyazlığı
  const fl = sc.ev.find((e) => (e.id === 'patlama' && sc.no !== 8) && t >= e.t && t < e.t + 0.25); if (fl) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - fl.t) / 0.25})`; ctx.fillRect(0, 0, W, H); }
  if (c.ending24) { const g = sc.ev.find((e) => e.id === 'gizem_yankisi'); if (g && t > g.t - 0.8) { const a = sat((t - g.t + 0.8) / 0.6); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); if (t > g.t) { ctx.fillStyle = `rgba(0,0,0,${sat((t - g.t) / 0.5)})`; ctx.fillRect(0, 0, W, H); titleText(ctx, c.ending24, H / 2 + 20, 84, sat((t - g.t) / 0.6), true); if (0) titleText(ctx, 'Bundan 24 saat önce...', 560, 72, sat((t - g.t - 0.3) / 0.6), true); } } }
  if (c.endCard) endCard(ctx, sc, t);
  fades(ctx, sc, t);
}
// ---------------- BÖLÜM 2 EKLERİ ----------------
const POOL = { x: 2000, y: 968, rx: 470, ry: 80 };
const evAt = (sc, id, t, d, who) => sc.ev.find((e) => e.id === id && (!who || e.who === who) && t >= e.t && t < e.t + d);
function drop(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(40,90,160,.7)'; ctx.stroke(); ctx.restore(); }
function splash(ctx, x, y, u, s) { for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i - 10.5) * 0.11, v = (260 + (i * 53) % 200) * s; const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 900 * s * u * u; drop(ctx, px, py, (9 + (i % 4) * 3) * s, 1 - u); } ring(ctx, x, y, (40 + 260 * u) * s, 8 * s * (1 - u), '#e8f8ff', 1 - u); }
function fx2(ctx, sc, t, tq, cam, A, wp) {
  const c = sc.cfg; powerFX(ctx, sc, t, tq, cam, A, wp);
  // suya düşme sıçraması
  for (const e of sc.ev) if (e.id === 'su_sicrama' && t >= e.t && t < e.t + 1.1) { const who = A.ege && A.ege.sink > 0 ? A.ege : null; const [x, y] = wp(who ? who.x : POOL.x - 300, FEET + 10); splash(ctx, x, y, (t - e.t) / 1.1, cam.z); }
  // Damla Şakır: su hücumu
  const dg = evAt(sc, 'guc', t, 1.6, 'damlu'); if (dg && A.damlu) { const D0 = A.damlu, u = t - dg.t, tx = c.waterTo || D0.x + D0.face * 700; for (let i = 0; i < 14; i++) { const q = sat(u / 0.7 - i * 0.05); if (q <= 0 || q >= 1) continue; const [x, y] = wp(lerp(D0.x + D0.face * 60, tx, q), FEET - 110 - Math.sin(q * Math.PI) * 90 + Math.sin(i * 2.1) * 14); ctx.fillStyle = i % 2 ? 'rgba(120,210,255,.9)' : 'rgba(220,245,255,.95)'; ell(ctx, x, y, (34 - i) * cam.z, (22 - i * 0.6) * cam.z); ctx.fill(); drop(ctx, x + Math.sin(i * 3) * 30 * cam.z, y + 26 * cam.z, 7 * cam.z, 0.9); }
    if (u > 0.6 && u < 1.6) { const [x, y] = wp(tx, FEET - 130); splash(ctx, x, y, (u - 0.6), cam.z * 0.8); } }
  // Kırağı Ulumu: buz halkaları pompaya
  const bz = evAt(sc, 'buz_donma', t, 1.6); if (bz && A.bozkul) { const B = A.bozkul, u = t - bz.t, tx = c.pump || B.x + 600; const p = sat(u / 1.0); for (let i = 0; i < 6; i++) { const q = sat(p - i * 0.08); const [x, y] = wp(lerp(B.x + B.face * 90, tx, q), FEET - 120 - Math.sin(q * Math.PI) * 40); ring(ctx, x, y, (30 + i * 10) * cam.z, 6 * cam.z, '#c8f4ff', 1 - q * 0.6); } sparks(ctx, ...wp(tx, FEET - 140), 24, sat((u - 0.8) / 0.8), 7, 260 * cam.z); }
  // buhar: ateş + su aynı hedefte
  const f1 = sc.ev.find((e) => e.id === 'saldiri_firlatma'), w1 = sc.ev.find((e) => e.k === 'y' && e.who === 'damlu' && e.id === 'guc');
  if (f1 && w1 && c.pump) { const t0 = Math.max(f1.t, w1.t) + 0.7; const u = t - t0; if (u > 0 && u < 3.2) for (let i = 0; i < 10; i++) { const q = fract(u * 0.5 + i * 0.1); const [x, y] = wp(c.pump - 60 + (i * 37) % 140, FEET - 200 - q * 360); ctx.fillStyle = `rgba(245,248,255,${0.55 * (1 - q) * sat((3.2 - u) / 1)})`; ell(ctx, x, y, (50 + q * 90) * cam.z, (36 + q * 60) * cam.z); ctx.fill(); } }
}
function props(ctx, sc, t, tq, cam, A) {
  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam);
  // havuz ışığı: Yıldız Tuzu parçası (gece: sönük mor; şafak: parlak)
  if (SET[c.set].pool) { const [x, y] = wp(POOL.x, POOL.y); const bright = c.poolGlow ? 1 : 0.35; const k = 0.6 + 0.4 * Math.sin(t * 2.4); ctx.save(); ctx.globalAlpha = 0.5 * bright * k; ctx.fillStyle = c.poolGlow ? '#9ff0ff' : '#6a5ac8'; ell(ctx, x, y, 160 * cam.z, 34 * cam.z); ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(x, y - 6 * cam.z); ctx.rotate(0.2); ctx.fillStyle = c.poolGlow ? '#e8fdff' : '#8a7ad8'; ctx.beginPath(); ctx.moveTo(0, -20 * cam.z); ctx.lineTo(9 * cam.z, 0); ctx.lineTo(0, 20 * cam.z); ctx.lineTo(-9 * cam.z, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    if (c.poolGlow) for (let i = 0; i < 14; i++) { const q = fract(t * 0.35 + i * 0.071); const [px, py] = wp(POOL.x - 300 + (i * 97) % 600, POOL.y - q * 420); ctx.fillStyle = `rgba(200,250,255,${0.8 * (1 - q)})`; ell(ctx, px, py, 5 * cam.z, 5 * cam.z); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const q = fract(t * 0.25 + i * 0.2); ring(ctx, x + (i - 2) * 120 * cam.z, y + Math.sin(i) * 20 * cam.z, (20 + q * 60) * cam.z, 2 * cam.z, 'rgba(220,240,255,.6)', 0.6 * (1 - q)); } }
  // su altındaki gizemli ışık (soğuk açılış): iki parlak göz
  if (c.underGlow && t >= c.underGlowT[0] && t < c.underGlowT[1]) { const [x, y] = wp(c.underGlow[0], POOL.y + 10); const a = sat((t - c.underGlowT[0]) / 1.0); glowBands(ctx, x, y, 90 * cam.z, '90,190,255', 0.5 * a, 3); for (const d of [-1, 1]) { ctx.fillStyle = `rgba(160,250,255,${a})`; ell(ctx, x + d * 16 * cam.z, y, 7 * cam.z, 4 * cam.z); ctx.fill(); } }
  // pompa
  if (c.pump) { const [x, y] = wp(c.pump, FEET); const s = cam.z; const pe = sc.ev.find((e) => e.id === 'pompa' && t >= e.t && t < e.t + 4.2); const bz = sc.ev.find((e) => e.id === 'buz_donma'); const frozen = bz && t > bz.t + 0.6; const pist = pe && !frozen ? Math.abs(Math.sin((t - pe.t) * 8.2)) * 40 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    taper(ctx, [[-60, -60], [-200, -30], [-300, 40]], 14, '#3a3448'); // boru havuza
    part(ctx, [[-70, 0], [-70, -120], [70, -120], [70, 0]], { fill: '#6a5a7a', shade: '#4a3e58', sd: [-1, -0.3], sw: 14, lw: 3.4 }); part(ctx, [[-50, -120], [-40, -150], [40, -150], [50, -120]], { fill: '#4a3e58', lw: 3 });
    part(ctx, [[-10, -150 - pist], [-10, -230 - pist], [10, -230 - pist], [10, -150 - pist]], { fill: '#b0a8c0', lw: 2.6 }); part(ctx, [[-50, -230 - pist], [50, -230 - pist], [50, -244 - pist], [-50, -244 - pist]], { fill: '#3a3448', lw: 2.6 });
    ctx.fillStyle = '#ffd23a'; ell(ctx, 30, -70, 10, 10); ctx.fill(); ctx.fillStyle = '#e8402a'; ell(ctx, -30, -70, 10, 10); ctx.fill();
    if (frozen) { ctx.globalAlpha = 0.65; part(ctx, [[-82, 6], [-82, -136], [-50, -160], [50, -160], [82, -136], [82, 6]], { fill: '#c8f0ff', lw: 3, line: '#7ab8e0' }); ctx.globalAlpha = 1; for (let i = 0; i < 7; i++) part(ctx, [[-70 + i * 22, -136], [-60 + i * 22, -136], [-65 + i * 22, -100 + (i % 3) * 14]], { fill: '#e8fbff', lw: 1.6 }); }
    ctx.restore(); }
}
function netDraw(ctx, sc, t, cam, A) {
  const c = sc.cfg; if (!c.net) return; const e = sc.ev.find((v) => v.id === 'ag_firlatma'); if (!e || t < e.t) return; const u = sat((t - e.t) / 0.7);
  const fx = typeof c.net.from === 'number' ? c.net.from : (A[c.net.from] ? A[c.net.from].x : 2200); const x = lerp(fx, c.net.to, ease.out(u)), y = lerp(FEET - 300, FEET - 10, u) - Math.sin(u * Math.PI) * 220;
  const [sx, sy] = toS(x, y, cam); const r = (60 + 120 * u) * cam.z, ry = u < 1 ? r * 0.6 : r * 0.22;
  ctx.save(); ctx.translate(sx, sy); ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 3 * cam.z; ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); ctx.clip(); ctx.lineWidth = 2 * cam.z;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * r / 6 - r, -ry); ctx.lineTo(i * r / 6 + r, ry); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * r / 6 + r, -ry); ctx.lineTo(i * r / 6 - r, ry); ctx.stroke(); }
  ctx.restore(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.fillStyle = '#5a5a6a'; ell(ctx, Math.cos(a) * r, Math.sin(a) * ry, 6 * cam.z, 6 * cam.z); ctx.fill(); } ctx.restore();
}
function drawUnder(ctx, sc, t, tq) {
  const c = sc.cfg, u = t - c.underT[0], U = c.underT[1] - c.underT[0];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a5a9a'); g.addColorStop(0.5, '#0e3a6e'); g.addColorStop(1, '#061a36'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); const zz = 1 + 0.06 * u / U; ctx.scale(zz, zz); ctx.translate(-W / 2, -H / 2);
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300 + Math.sin(t * 0.6 + i) * 60; ctx.fillStyle = 'rgba(160,220,255,.08)'; ctx.beginPath(); ctx.moveTo(x - 40, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 180, H); ctx.lineTo(x - 60, H); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(200,235,255,.35)'; ctx.beginPath(); ctx.moveTo(0, 90); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 90 + Math.sin(x * 0.012 + t * 2) * 10); ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  // yüzeyde ağın gölgesi
  ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#06142a'; ctx.lineWidth = 4; ctx.translate(700, 70); for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 40 - 200, -40); ctx.lineTo(i * 40 + 200, 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 40 + 200, -40); ctx.lineTo(i * 40 - 200, 60); ctx.stroke(); } ctx.restore();
  for (let i = 0; i < 9; i++) { const x = 80 + i * 230; for (let k = 0; k < 3; k++) taper(ctx, [[x + k * 24, H], [x + k * 24 + Math.sin(t * 1.4 + i + k) * 30, H - 160 - (i * 37) % 120], [x + k * 24 + Math.sin(t * 1.2 + i) * 50, H - 260 - (i * 53) % 140]], 10, k % 2 ? '#1e6a4a' : '#2a8a5a'); }
  // Ege
  const l = sc.lines.find((q) => q.who === 'ege' && t >= q.t && t <= q.t + q.dur); const bond = sc.L.b2s08_ege2 ? sat((t - sc.L.b2s08_ege2.t + 0.3) / 0.8) : 0;
  const P = { byaw: 0.6, head: { yaw: 0.45, mouth: l ? mouthAt(l, t - l.t) : 'O', emo: l ? (EMO[l.emo] || 'neutral') : 'surprised', blink: blinkAt(tq, 1), sway: 0 }, arm: [{ a: 1.9 + Math.sin(tq * 3) * 0.2, e: 0.5 }, { a: 1.2 + Math.sin(tq * 3 + 1) * 0.2, e: 0.6 }], hip: [{ a: 0.25 + Math.sin(tq * 2.4) * 0.2, k: 0.4 }, { a: -0.15 - Math.sin(tq * 2.4) * 0.2, k: 0.5 }], scarf: 0.6, face: 1 };
  const ex = 820, ey = 820 + Math.sin(t * 1.6) * 14;
  if (bond > 0) { glowBands(ctx, ex + 8, ey - 205, 180 * bond, '90,190,255', 0.8 * bond, 5); ctx.save(); ctx.globalAlpha = 0.5 * bond; ctx.strokeStyle = '#bff4ff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ex + 8, ey - 205); ctx.quadraticCurveTo(1060, ey - 300, 1240, 690); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.08 + Math.sin(t * 1.3) * 0.04); ctx.scale(0.95, 0.95); drawKid(ctx, P, CAST.ege); ctx.restore();
  const st = 0.5 + 0.5 * Math.sin(t * 6); glowBands(ctx, ex + 8, ey - 205, (30 + 30 * bond) * (0.8 + 0.3 * st), '90,180,255', 0.9, 4);
  // Damlu
  const dv = sc.ev.filter((e) => e.k === 'y' && e.who === 'damlu' && t >= e.t && t < e.t + 1.2).pop();
  ctx.save(); ctx.translate(1240 + Math.sin(t * 1.1) * 20, 760 + Math.sin(t * 2.2) * 18); ctx.scale(0.8, 0.8); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, flame: 0.8 + 0.2 * Math.sin(tq * 5), mouth: dv ? 0.5 : 0, gait: trot(tq * 0.8, 0.35), tail: Math.sin(tq * 3) * 0.6, lx: -0.6, blink: blinkAt(tq, 2) ? 1 : 0 }); ctx.restore();
  // kabarcıklar
  for (let i = 0; i < 40; i++) { const q = fract(t * (0.18 + (i % 5) * 0.03) + i * 0.137); const x = (i * 149) % W + Math.sin(t * 2 + i) * 12, y = H - q * (H + 60); ctx.strokeStyle = `rgba(220,245,255,${0.7 * (1 - q * 0.5)})`; ctx.lineWidth = 2.4; const r = 4 + (i % 4) * 3; ell(ctx, x, y, r, r); ctx.stroke(); }
  ctx.restore();
}
function endCard(ctx, sc, t) {
  const l = sc.L.b2s10_tug1; if (!l) return; const t0 = l.t + l.dur + 0.6; if (t < t0) return; const u = sat((t - t0) / 0.8);
  ctx.save(); ctx.fillStyle = `rgba(8,6,24,${0.82 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  titleText(ctx, 'TÜRKEMON', 230, 130, u); titleText(ctx, 'SONRAKİ BÖLÜM: İLK AHİT!', 380, 62, sat((t - t0 - 0.6) / 0.6), true);
  titleText(ctx, 'Közi mi, Damlu mu? Yorumlara yaz!', 530, 52, sat((t - t0 - 1.4) / 0.6), true);
  titleText(ctx, 'Sarı gözleri kaç kez gördün?', 630, 46, sat((t - t0 - 2.0) / 0.6), true);
  titleText(ctx, 'Abone ol, maceraya devam!', 730, 44, sat((t - t0 - 2.6) / 0.6), true);
  const k = sat((t - t0 - 1.0) / 1.0), tq = Math.floor(t * 12) / 12;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 - 200, 990); ctx.scale(0.55, 0.55); drawKozi(ctx, { face: 1, t: tq, flame: 1.1, mouth: 0.4 + 0.3 * Math.sin(t * 8), gait: trot(0, 0.05), tail: Math.sin(t * 8) * 0.6 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 200, 990); ctx.scale(0.5, 0.5); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, flame: 0.7, mouth: 0.3 + 0.3 * Math.sin(t * 7 + 1), gait: trot(0, 0.05), tail: Math.sin(t * 7) * 0.6 }); ctx.restore();
  drawEyes(ctx, 1720, 900, 1.2, sat((t - t0 - 3.5) / 1.0), t);
}

// ---------------- ALEV KÖZİ: "Közi, ateş gücü!" → dönüşüm (büyüme + alev yelesi + altın gözler) ----------------
const DON = 3.1; // dönüşüm süresi (ses: donusum)
function koziForm(sc, t) {
  if (sc.cfg.koziForm === 'alev') return { k: 1, on: true, white: 0, u: 9 };
  const e = sc.ev.find((x) => x.id === 'donusum'); if (!e || t < e.t) return { k: 0, on: false, white: 0, u: -1 };
  const u = (t - e.t) / DON; const k = sat((u - 0.3) / 0.6); const white = u > 0.18 && u < 1.0 ? Math.min(1, (u - 0.18) / 0.15, (1.0 - u) / 0.1) : 0;
  return { k: ease.io(k), on: u > 0.62, white, u };
}
const kozPal = (sc, t) => { const f = koziForm(sc, t); return f.white > 0.5 ? KOZI_AK : f.on ? KOZI_ALEV : (sc.cfg.kozi.pal || KP); };
const kozScale = (sc, t) => 0.82 + koziForm(sc, t).k * 0.72;
function kozExtra(ctx, sc, t, P, sx, sy, s) {
  const f = koziForm(sc, t); if (f.k <= 0 && f.white <= 0) return;
  P.mane = f.k; P.flame = 0.7 + f.k * 0.8; if (f.on) { P.brow = 4; P.angry = 0.6; }
  // arkadaki aura (eklemeli ışık) + yükselen korlar
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cy = sy - 120 * s, R = (240 + 60 * Math.sin(t * 6)) * s * (0.4 + f.k);
  const g = ctx.createRadialGradient(sx, cy, 0, sx, cy, R); g.addColorStop(0, `rgba(255,190,60,${0.5 * Math.max(f.k, f.white)})`); g.addColorStop(0.5, `rgba(255,90,20,${0.22 * Math.max(f.k, f.white)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(sx - R, cy - R, 2 * R, 2 * R);
  for (let i = 0; i < 16; i++) { const q = fract(t * 0.7 + i * 0.137); const x = sx + Math.sin(i * 7.3 + t) * 170 * s, y = sy - q * 420 * s; ctx.fillStyle = `rgba(255,${180 + (i % 3) * 25},80,${(1 - q) * 0.9 * f.k})`; ell(ctx, x, y, (2.2 + (i % 3)) * s, (2.2 + (i % 3)) * s); ctx.fill(); }
  ctx.restore();
}
function powerFX(ctx, sc, t, tq, cam, A, wp) {
  const K = A.kozi; const e = sc.ev.find((x) => x.id === 'donusum');
  if (K && e && t >= e.t && t < e.t + DON + 0.6) {
    const u = (t - e.t) / DON; const s = SC * cam.z * kozScale(sc, t); const [x, y] = wp(K.x, FEET);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // ışık sütunu
    const a = Math.min(sat(u / 0.2), sat((1.1 - u) / 0.3)); const bw = (90 + 140 * sat(u)) * cam.z; const gr = ctx.createLinearGradient(x - bw, 0, x + bw, 0); gr.addColorStop(0, 'rgba(255,120,30,0)'); gr.addColorStop(0.5, `rgba(255,230,150,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = gr; ctx.fillRect(x - bw, -200, 2 * bw, y + 200);
    // dönen alev şeritleri (sarmal)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 22; j++) { const q = j / 22, ang = t * 7 + q * 10 + i * TAU / 3; const r = (220 - q * 90) * s * 1.2, px = x + Math.cos(ang) * r, py = y - q * 520 * s * 1.4 + Math.sin(ang) * r * 0.25; if (Math.sin(ang) < -0.2 && j % 2) continue; ctx.globalAlpha = a * (1 - q * 0.5); drawFlame(ctx, px, py, (44 - q * 18) * s, (13 - q * 5) * s, tq, i * 7 + j, KOZI_ALEV); ctx.globalAlpha = 1; }
    // zemin halkası
    ring(ctx, x, y + 6 * cam.z, (120 + 260 * sat(u)) * s * 1.6, 10 * cam.z * a, '#ffd27a', 0.8 * a);
    ctx.restore();
    // dönüşüm sonu: beyaz parlama + hız çizgileri
    const fu = (t - e.t - DON * 0.95) / 0.35; if (fu > 0 && fu < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,248,225,${(1 - fu) * 0.95})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (u > 0.95 && u < 1.25) radialLines(ctx, x, y - 150 * s, W, H, t, `rgba(255,220,150,${0.6 * (1.25 - u) / 0.3})`, 40);
  }
  // ALEV KASIRGASI: Közi'nin ağzından ateş → hedefte dönen alev sütunu
  const k2 = sc.ev.find((x) => x.id === 'alev_kasirgasi' && t >= x.t && t < x.t + 2.6);
  if (K && k2) {
    const u = (t - k2.t) / 2.4, tx = sc.cfg.fireTo || K.x + K.face * 700; const s = SC * cam.z * kozScale(sc, t);
    const [mx, my] = wp(K.x + K.face * 170 * kozScale(sc, t) * SC * 1.12, FEET - 175 * kozScale(sc, t) * SC); const [bx, by] = wp(tx, FEET);
    if (u < 0.55) { const p = sat(u / 0.35); for (let i = 0; i < 14; i++) { const q = sat(p - i * 0.04); const px = lerp(mx, bx, q), py = lerp(my, by - 120 * cam.z, q) + Math.sin(i * 1.9 + t * 20) * 14 * cam.z; drawFlame(ctx, px, py + 40 * cam.z, (120 - i * 3) * cam.z, (44 - i * 1.2) * cam.z, tq, i, KOZI_ALEV); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,140,.55)'; ctx.lineCap = 'round'; ctx.lineWidth = 34 * cam.z; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(lerp(mx, bx, p), lerp(my, by - 120 * cam.z, p)); ctx.stroke(); ctx.lineWidth = 12 * cam.z; ctx.strokeStyle = 'rgba(255,255,230,.9)'; ctx.stroke(); ctx.restore(); }
    if (u > 0.2) { const p = sat((u - 0.2) / 0.3), fade = sat((1.08 - u) / 0.25), Hh = 620 * cam.z * p;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(bx, by - Hh * 0.4, 0, bx, by - Hh * 0.4, Hh * 0.8 + 1); gl.addColorStop(0, `rgba(255,170,60,${0.45 * fade})`); gl.addColorStop(1, 'rgba(255,80,0,0)'); ctx.fillStyle = gl; ctx.fillRect(bx - Hh, by - Hh * 1.3, 2 * Hh, 2 * Hh); ctx.restore();
      for (let j = 0; j < 30; j++) { const q = j / 30, w = (110 + q * 320) * cam.z * p, ang = t * 13 + q * 9; const px = bx + Math.cos(ang) * w * 0.6, py = by - q * Hh; ctx.save(); ctx.globalAlpha = fade; drawFlame(ctx, px, py + 50 * cam.z, (120 + q * 70) * cam.z, (46 + q * 30) * cam.z, tq, j, KOZI_ALEV); const px2 = bx - Math.cos(ang) * w * 0.6; drawFlame(ctx, px2, py + 50 * cam.z, (100 + q * 60) * cam.z, (38 + q * 26) * cam.z, tq, j + 31, KOZI_ALEV); ctx.restore(); }
      sparks(ctx, bx, by - Hh * 0.5, 30, fract(u * 2), 6, 380 * cam.z); }
  }
}
function extraShots(sc, shots) {
  const e = sc.ev.find((x) => x.id === 'donusum'); if (e) { shots.push({ t0: e.t - 0.05, type: 'power', dur: DON + 0.15 }); shots.push({ t0: e.t + DON + 0.1, type: 'reveal', dur: 1.6 }); }
  const k = sc.ev.find((x) => x.id === 'alev_kasirgasi'); if (k) shots.push({ t0: k.t - 0.05, type: 'action', dur: 2.5 });
}

function fades(ctx, sc, t) { let a = 0; if (sc.no !== 1 && sc.no !== 0) a = Math.max(a, 1 - t / 0.35); if (sc.no !== 0) a = Math.max(a, (t - (sc.dur - 0.3)) / 0.3); if (sc.no === 0) a = Math.max(a, 1 - t / 0.6); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); } }
export const total = () => D.total;
