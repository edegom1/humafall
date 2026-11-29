// SON GÖRÜŞME — sahne koreografisi. Zamanlar ses zaman çizelgesinden (T) türetilir.
const PI = Math.PI;
export const meta = {
  fps: 24, set: 'hastane', duration: 90,
  actors: {
    rifat: { height: 1.68, age: 'old', skin: 0xd9a283, seed: 3, stoop: 0.10, belly: 0.03, eyeColor: 0x3a2616, nose: 1.25, browThick: 1.6, browColor: 0xa8a8a8,
      hair: { style: 'cap-gray', color: 0xbdbdbd, mustache: 0xc4c4c4 }, hat: { type: 'flatcap', color: 0x6b5a46 },
      outfit: { type: 'cardigan', top: 0x8a7552, bottom: 0x3b3a3d, shoes: 0x2b221c, shirt: 0xd9d2c0, accent: 0x4a3720, cuff: 0xd9d2c0 } },
    selim: { height: 1.80, age: 'young', skin: 0xe2ad8b, seed: 5, eyeColor: 0x2a1a10, hair: { style: 'short', color: 0x1a1210 }, hat: { type: 'kep', color: 0x16233f },
      outfit: { type: 'uniform', top: 0x1b2c4e, bottom: 0x151c2e, shoes: 0x0e0e10, cuff: 0x1b2c4e } },
    cem: { height: 1.79, age: 'adult', skin: 0xd9a283, seed: 11, eyeColor: 0x3a2616, eyeBags: true, nose: 1.25, browThick: 1.6, browColor: 0x4a4a4c,
      hair: { style: 'short', color: 0x3d3b44, stubble: true }, outfit: { type: 'coat', top: 0x6d737c, bottom: 0x23252b, shoes: 0x161412, scarf: 0x7a2a2e, cuff: 0x6d737c } },
    hemsire: { height: 1.64, age: 'young', skin: 0xeab79a, seed: 8, build: 'slim', lipColor: 0xc4534f, eyeColor: 0x2b1d14, hair: { style: 'bun', color: 0x3a2418 }, outfit: { type: 'scrubs', top: 0x2a9d96, bottom: 0x2a9d96, shoes: 0xf2f2f2, sleeves: 'short' } },
    ziyaretci: { height: 1.66, age: 'adult', skin: 0xe0ac8a, seed: 14, build: 'stocky', lipColor: 0xb44a4a, hair: { style: 'short', color: 0x2a1c14 }, outfit: { type: 'coat', top: 0x8a3d4a, bottom: 0x2e2a34, shoes: 0x2a1c14, cuff: 0x8a3d4a } },
  },
  props: { thermos: { type: 'thermos' }, glass1: { type: 'glass' }, glass2: { type: 'glass' }, tray: { type: 'tray' }, cupC: { type: 'cup' }, flowers: { type: 'flowers' } },
};

export function build(E) {
  const { T } = E; const B = (id) => T.beats[id]; const L = (id) => T.lines[id];
  const R = E.actor('rifat'), S = E.actor('selim'), C = E.actor('cem'), N = E.actor('hemsire'), Z = E.actor('ziyaretci');
  const thermos = E.prop('thermos'), g1 = E.prop('glass1'), g2 = E.prop('glass2'), tray = E.prop('tray'), cup = E.prop('cupC'), flw = E.prop('flowers');
  const W = E.world; const total = T.total; E.meta.duration = total + 2.4;
  const cam = (pos, look, fov = 30) => ({ pos, look, fov });
  // --- yardımcılar ---------------------------------------------------------------
  const yawOf = (dx, dz) => Math.atan2(dx, dz);
  // sabit hızlı yürüyüş: pts[0]'da t0'da başlar; yön (yaw) segment başında döner. Bitiş zamanını döndürür.
  function walk(A, t0, pts, speed = 1.35, turn = 0.4, vol = 0.6) {
    let t = t0, yaw = null; const tStart = t0; A.key(t, { pos: pts[0] }, 'linear');
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1], d = Math.hypot(dx, dz); let y = yawOf(dx, dz);
      if (yaw !== null) { while (y - yaw > PI) y -= 2 * PI; while (y - yaw < -PI) y += 2 * PI; }
      if (yaw === null) A.key(t, { yaw: y }, 'linear'); else { A.key(t, { yaw }, 'linear'); A.key(t + turn, { yaw: y }, 'inOut'); }
      yaw = y; t += d / speed; A.key(t, { pos: pts[i] }, 'linear');
    }
    A.key(t, { yaw }, 'linear'); E.sfx(tStart, 'steps', { t1: t, rate: 1.85 * speed / 1.3, vol }); return t;
  }
  const SEAT = [-0.28, -9.19];                      // Rıfat'ın bank konumu (yaw = PI: pencereye bakar)
  const TR = [0.30, 0.475, -9.40];                  // tepsi
  const G1 = [TR[0] - 0.07, 0.487, TR[2]], G2 = [TR[0] + 0.07, 0.487, TR[2]];
  const POUR = [0, 0, -1.95];                       // termos eğimi
  const grip = (p, off) => ({ pl: p, p: off });
  const WIN = [0.2, 1.0, -11.8];                    // pencere (bakış hedefi)
  // =========================== t = 0 : BAŞLANGIÇ DURUMU ====================================
  R.key(0, { pos: SEAT, yaw: PI, sit: 1, seatH: 0.475, expr: 'thoughtful', look: [G1[0], 0.55, G1[2]], lookW: 1, hwL: 1, hwR: 0, gripL: 0.8, gripR: 0.2, handL: grip('thermos', [0, 0.135, 0]), palmL: [0.9, 0, 0.3] });
  S.key(0, { pos: [-1.15, 0.52], yaw: 0, sit: 1, seatH: 0.5, expr: 'neutral', hwL: 0, hwR: 0, look: [-0.9, 1.1, 1.7] });
  C.key(0, { pos: [0.1, 8.9], yaw: PI, expr: 'neutral', look: [0.0, 1.5, 3.0], hwL: 0, hwR: 0 }); C.show(0, 0);
  N.key(0, { pos: [-1.2, -1.2], yaw: PI }); Z.key(0, { pos: [1.2, -1.2], yaw: PI }); N.show(0, 0); Z.show(0, 0);
  tray.key(0, { pos: TR });
  g1.key(0, { pos: G1, fill: 0.0, steam: 0 }); g2.key(0, { pos: G2, fill: 0.0, steam: 0 });
  thermos.key(0, { pos: [-0.02, 0.80, -9.36], rot: POUR });
  cup.key(0, { vis: 0, pos: [0, 0, 0] }); flw.key(0, { vis: 0 });
  W.key(0, { clock: [14, 3], doorEntrance: 0, doorPartition: 0, fade: 0, exposure: 1, flash: 0 });

  // =========================== b01 : KANCA (çay dökme) ======================================
  const b1 = B('b01');
  thermos.key(0.0, { stream: 1, streamTo: { prop: 'glass1', p: [0, 0.09, 0] } });
  g1.key(0.1, { fill: 0.05, steam: 0.8 }, 'linear'); g1.key(1.7, { fill: 0.86, steam: 1 }, 'linear');
  thermos.key(1.75, { stream: 0 }); thermos.key(1.76, { pos: [-0.02, 0.80, -9.36], rot: POUR }); thermos.key(2.3, { pos: [0.16, 0.80, -9.36], rot: POUR });
  thermos.key(2.35, { stream: 1, streamTo: { prop: 'glass2', p: [0, 0.09, 0] } });
  g2.key(2.35, { fill: 0.05, steam: 0.8 }, 'linear'); g2.key(3.7, { fill: 0.86, steam: 1 }, 'linear');
  thermos.key(3.75, { stream: 0 }); thermos.key(4.5, { pos: [0.66, 0.615, -9.18], rot: [0, 0, 0] });
  R.key(1.8, { look: [G2[0], 0.55, G2[2]] }); R.key(3.9, { look: WIN, expr: 'neutral' });
  R.key(4.0, { handL: grip('glass1', [0, 0.05, 0]), palmL: [0.9, 0, 0.3], gripL: 0.55 });  // bardağı alır
  g1.key(4.2, { pos: G1 }); g1.key(5.4, { pos: [0.02, 0.94, -9.52] });
  // =========================== b02 : herkes bir hasta bekler sanır ==========================
  const b2 = B('b02'), a2 = L('b02a');
  W.key(b2.start, { clock: [14, 41] }, 'linear');
  // hemşire ve ziyaretçi koridora girip kamera arkasından uzaklaşır; kapı açılır
  const tp = b2.start - 0.3;
  W.key(tp - 0.5, { doorPartition: 0 }); W.key(tp + 0.2, { doorPartition: 1 }); W.key(tp + 6.0, { doorPartition: 1 }); W.key(tp + 6.8, { doorPartition: 0 });
  N.show(tp - 0.2, 1); Z.show(tp - 0.2, 1);
  const nEnd = walk(N, tp, [[-1.1, 0.4], [-1.2, -1.8], [-1.3, -4.0], [-1.55, -4.6]], 1.3); N.show(nEnd + 0.1, 0);
  const zEnd = walk(Z, tp + 0.6, [[1.1, 0.4], [1.05, -1.8], [-0.95, -3.5], [-1.5, -6.3], [-1.55, -8.0]], 1.1); Z.show(zEnd + 0.1, 0);
  Z.key(tp + 0.6, { handL: { rel: 'ziyaretci', p: [-0.2, 0.95, 0.3] }, hwL: 1, gripL: 0.6, palmL: [0.6, 0.3, 0.4] });
  flw.key(tp + 0.6, { vis: 1, attach: { actor: 'ziyaretci', hand: 'L' }, attachOff: [0, -0.1, 0], rot: [0, 0, 0] }); flw.key(zEnd + 0.1, { vis: 0 });
  // Selim masada: önce ekrana, sonra koridora, sonra kapıya bakar
  const tSw = a2.start + 3.4;   // "Selim de öyle sanıyordu"
  S.key(tSw, { yaw: PI, look: { head: 'rifat' }, expr: 'curious' }); S.key(tSw + 1.5, { yaw: 0, look: [0.1, 1.45, 8.8], expr: 'neutral' });
  S.key(a2.end + 0.1, { sit: 0 }); S.key(a2.end + 0.3, { pos: [-1.2, -9.95], yaw: 0.95, sit: 0, seatH: 0.5, look: { head: 'rifat' } }, 'hold');
  C.show(a2.start + 5.0, 1); C.show(a2.end + 0.2, 0);
  R.key(b2.start, { expr: 'thoughtful', look: WIN });
  // =========================== b03 : "Kimi bekliyorsunuz?" ================================
  const b3 = B('b03');
  S.key(L('b03a').start - 0.2, { expr: 'curious', look: { head: 'rifat' } }); S.talk(L('b03a').start, 'b03a');
  S.key(L('b03a').end, { expr: 'neutral' });
  R.key(L('b03a').end - 0.5, { look: { head: 'selim' }, expr: 'soft' });
  R.talk(L('b03b').start, 'b03b'); R.key(L('b03b').start, { expr: 'warm' }); R.key(L('b03b').end - 0.2, { expr: 'sad', look: WIN });
  S.key(L('b03b').start + 0.5, { expr: 'worried' }); S.key(L('b03c').start - 0.3, { expr: 'curious' }); S.talk(L('b03c').start, 'b03c');
  // =========================== b04 : zil, saksı ================================================
  const b4 = B('b04'); const bell = L('b04a').start + 1.55;
  W.key(b4.start - 0.2, { clock: [14, 58] }, 'linear'); W.key(bell - 0.15, { clock: [14, 59.8] }, 'linear'); W.key(bell + 0.05, { clock: [15, 0] }, 'linear');
  S.key(bell, { look: { head: 'rifat' }, expr: 'neutral' });
  const up = bell + 0.35;                                  // Rıfat kalkar
  R.key(up - 0.1, { sit: 0, lean: 0.05, hwL: 0 }); R.key(up + 0.3, { handL: grip('glass2', [0, 0.05, 0]), hwL: 1, gripL: 0.5, look: { prop: 'glass2' } });
  g2.key(up + 0.2, { pos: G2 }); g2.key(up + 1.3, { pos: [0.34, 1.0, -9.5] });
  const rEnd = walk(R, up + 0.9, [[-0.28, -9.19], [0.2, -9.7], [0.92, -9.55]], 0.85, 0.5);   // saksıya
  R.key(rEnd - 0.4, { yaw: PI * 0.5 }, 'inOut');
  g2.key(rEnd, { pos: [1.28, 0.86, -9.5] }); g2.key(rEnd + 0.5, { pos: [1.28, 0.8, -9.5], rot: [0, 0, 0] }); g2.key(rEnd + 1.0, { pos: [1.28, 0.78, -9.5], rot: [0, 0, 1.9] }); g2.key(rEnd + 1.9, { rot: [0, 0, 1.9] });
  R.key(rEnd - 0.2, { lean: 0.38 }); R.key(rEnd + 2.0, { lean: 0.05 });
  g2.key(rEnd + 0.9, { fill: 0.86 }); g2.key(rEnd + 1.7, { fill: 0.0 }); g2.key(rEnd + 2.3, { rot: [0, 0, 0] });
  g2.key(rEnd + 0.0, { steam: 0.0 }); g1.key(bell + 3, { steam: 0.0 });
  R.key(L('b04c').start, { expr: 'warm', look: { prop: 'glass2' } });
  // geri döner, otururken konuşmasına başlar
  const back = L('b04c').end - 0.5;
  g2.key(rEnd + 3.0, { pos: [0.5, 0.9, -9.5], rot: [0, 0, 0] }); g2.key(back + 1.3, { pos: G2, rot: [0, 0, 0] });
  const rBack = walk(R, back, [[0.88, -9.55], [0.2, -9.7], [-0.28, -9.19]], 0.9, 0.4);
  R.key(rBack + 0.45, { yaw: PI }, 'inOut'); R.key(rBack - 0.5, { sit: 1, lean: 0 }); R.key(rBack - 0.2, { handL: grip('glass1', [0, 0.05, 0]), look: WIN, expr: 'sad' });
  S.key(up + 1.6, { look: { prop: 'glass2' }, expr: 'surprised' }); S.key(L('b04b').start - 0.2, { look: { head: 'rifat' }, expr: 'curious' }); S.talk(L('b04b').start, 'b04b');
  S.key(L('b04c').start, { expr: 'soft' }); R.talk(L('b04c').start, 'b04c');
  // =========================== b05 : itiraf ================================================
  const b5 = B('b05');
  S.key(b5.start - 0.3, { sit: 1, seatH: 0.475 }); 
  S.key(b5.start - 0.3, { pos: [-1.2, -9.95], yaw: 0.95 }); S.key(b5.start + 0.4, { pos: [-0.88, -9.17], yaw: PI }, 'inOut');
  R.talk(L('b05a').start, 'b05a'); R.talk(L('b05c').start, 'b05c'); S.talk(L('b05b').start, 'b05b');
  R.key(L('b05a').start, { expr: 'sad', look: WIN }); R.key(L('b05a').start + 3.3, { look: { head: 'selim' } }); R.key(L('b05b').start, { expr: 'moved', look: { head: 'selim' } }); R.key(L('b05c').start, { expr: 'tired' }); R.key(L('b05c').end - 1.2, { look: WIN, expr: 'sad' });
  S.key(L('b05a').start, { expr: 'worried', look: { head: 'rifat' } }); S.key(L('b05b').start, { expr: 'curious' }); S.key(L('b05c').start, { expr: 'sad' });
  // =========================== b06-b07 : ertesi pazar, CCTV ====================================
  const b6 = B('b06'), b7 = B('b07'); const splitStart = b6.start + 2.4, splitEnd = L('b07a').start + 3.4;
  W.key(b5.end + 0.15, { fade: 0 }); W.key(b5.end + 0.7, { fade: 1 }); W.key(b6.start - 0.15, { fade: 1, clock: [14, 58] }); W.key(b6.start + 0.35, { fade: 0 });
  C.show(b5.end + 0.7, 1);
  C.key(b5.end + 0.7, { pos: [0.1, 8.9], yaw: PI, expr: 'sad', look: [0.0, 1.45, 3.0], hwR: 1, handR: grip('cupC', [0, 0.045, 0]), gripR: 0.6, palmR: [-0.9, 0, 0.3] });
  cup.key(b5.end + 0.7, { vis: 1, pos: [0.3, 1.0, 8.8], rot: [0, 0, 0], steam: 0 });
  S.key(b5.end + 0.7, { pos: [-1.15, 0.52], sit: 1, seatH: 0.5, yaw: 0, look: [-0.9, 1.1, 1.7], expr: 'thoughtful' }, 'hold');
  R.key(b5.end + 0.7, { expr: 'tired', look: WIN, handL: grip('glass1', [0, 0.05, 0]) });
  g1.key(b5.end + 0.5, { pos: [0.02, 0.94, -9.52], steam: 0 }); g1.key(b5.end + 0.7, { pos: G1, fill: 0.5, steam: 0 }); g2.key(b5.end + 0.7, { pos: G2, fill: 0.86, steam: 0 });
  R.key(b5.end + 0.8, { hwL: 0 }); thermos.key(b5.end + 0.6, { pos: [0.66, 0.615, -9.18], rot: [0, 0, 0], stream: 0 });
  S.key(b6.start + 1.5, { look: [-0.9, 1.1, 1.7], expr: 'curious' });
  // ---- b07 sonu: Selim kapıya koşar -----------------------------------------------------
  const b8 = B('b08'); const run0 = splitEnd + 0.1;
  S.key(run0, { sit: 0, look: [0, 1.4, 8.6], expr: 'surprised' });
  const sOut = walk(S, run0 + 0.55, [[-1.15, 0.52], [-0.7, 2.5], [-0.1, 5.0], [0.0, 6.4], [0.0, 7.9]], 2.4, 0.3);
  W.key(run0 + 0.5, { doorEntrance: 0 }); W.key(run0 + 1.7, { doorEntrance: 1 }); W.key(sOut + 2.5, { doorEntrance: 1 }); W.key(sOut + 3.6, { doorEntrance: 0 });
  S.key(b8.start - 0.4, { pos: [0.0, 7.9], yaw: 0.12, expr: 'neutral', look: { head: 'cem' } }, 'hold');
  C.key(b8.start - 0.4, { look: { head: 'selim' }, expr: 'worried' });
  S.talk(L('b08a').start, 'b08a'); C.talk(L('b08b').start, 'b08b'); S.talk(L('b08c').start, 'b08c');
  S.key(L('b08a').start, { expr: 'smile' }); C.key(L('b08a').start, { expr: 'surprised' }); C.key(L('b08b').start, { expr: 'sad' }); S.key(L('b08c').start, { expr: 'warm' }); C.key(L('b08c').start + 0.3, { expr: 'moved' });
  // ---- b08w : Cem eşiği geçer (kapı açılır), lobi, koridor ------------------------------------
  const w8 = B('b08w'); const cx = w8.start;
  const e1 = walk(C, cx + 0.1, [[0.1, 8.9], [0.1, 6.5]], 1.55, 0.3);
  cup.key(cx - 0.1, { pos: [0.3, 1.0, 8.8] }); cup.key(cx + 0.1, { attach: { actor: 'cem', hand: 'R' }, attachOff: [0, -0.05, 0], rot: [0, 0, 0] });
  W.key(cx - 0.1, { doorEntrance: 0 }); W.key(cx + 0.55, { doorEntrance: 0 }); W.key(cx + 1.15, { doorEntrance: 1 }); W.key(cx + 3.6, { doorEntrance: 1 }); W.key(cx + 4.5, { doorEntrance: 0 });
  C.key(e1 + 0.02, { pos: [0.0, 3.3] }, 'hold');
  const e2 = walk(C, e1 + 0.03, [[0.0, 3.3], [0.0, 0.9]], 1.6, 0.2);
  C.key(e2 + 0.03, { pos: [0.45, -4.4], yaw: PI }, 'hold');
  const e3 = walk(C, e2 + 0.04, [[0.45, -4.4], [0.3, -7.6]], 1.55, 0.2);
  W.key(e1 - 0.2, { doorPartition: 1 }); W.key(e3 + 4, { doorPartition: 1 });
  S.show(L('b08c').end + 0.4, 0);
  // =========================== b09 : kavuşma ============================================
  const b9 = B('b09'); const CB = [0.22, -8.45];     // Cem bankın arkasında
  C.key(b9.start - 0.3, { pos: CB, yaw: PI, look: { head: 'rifat' }, expr: 'moved', hwR: 0, hwL: 0 }, 'hold');
  cup.key(b9.start - 0.3, { vis: 0 });
  R.key(w8.start, { expr: 'tired', look: WIN }); R.key(b9.start - 0.4, { expr: 'moved' }); R.talk(L('b09a').start, 'b09a'); C.talk(L('b09b').start, 'b09b');
  R.key(L('b09a').start, { expr: 'warm' });
  // Rıfat soğuk bardağı omzunun üstünden uzatır; Cem alır ve içer
  const hand = L('b09a').end + 0.4;
  R.key(hand, { handL: grip('glass2', [0, 0.05, 0]), hwL: 1, gripL: 0.55 });
  g2.key(hand - 0.1, { pos: G2 }); g2.key(hand + 0.7, { pos: [0.07, 1.14, -8.9] }); g2.key(hand + 1.4, { pos: [0.1, 1.2, -8.82] });
  C.key(hand + 0.5, { handR: { prop: 'glass2', p: [0, 0.04, 0] }, hwR: 1, gripR: 0.55, palmR: [-0.9, 0, 0.3] });
  g2.key(L('b09b').start + 0.1, { pos: [0.1, 1.2, -8.82] }); g2.key(L('b09b').start + 0.5, { pos: [0.2, 1.55, -8.72] }); g2.key(L('b09b').end + 0.2, { pos: [0.2, 1.55, -8.72], rot: [-0.5, 0, 0] });
  R.key(hand + 1.6, { hwL: 0 }); C.key(L('b09b').start, { expr: 'soft', look: { head: 'rifat' } });
  R.key(L('b09b').start + 0.3, { expr: 'moved', look: { head: 'cem', p: [0, 0, 0] } });
  // =========================== b10 : kıssa kartı ========================================
  const b10 = B('b10'); const cardT = b10.start - 0.1;
  W.key(b9.end + 0.5, { fade: 0 }); W.key(cardT + 1.0, { fade: 0.82 });

  // ============================ SES OLAYLARI (ses tasarımı bunları okur) =========================
  E.sfx(0.0, 'pour', { t1: 1.75, vol: 0.8 }); E.sfx(2.35, 'pour', { t1: 3.75, vol: 0.8 }); E.sfx(3.95, 'clink', { vol: 0.5 }); E.sfx(4.5, 'clink', { vol: 0.6 });
  E.sfx(tp + 0.1, 'room', {}); E.sfx(a2.end + 0.15, 'chair', { vol: 0.5 });
  E.sfx(bell - 1.9, 'tick', { t1: bell + 0.6, vol: 0.7 }); E.sfx(bell, 'bell', { vol: 0.9 });
  E.sfx(up - 0.1, 'bench', { vol: 0.5 }); E.sfx(rEnd + 1.0, 'pour', { t1: rEnd + 1.75, vol: 0.55 }); E.sfx(rBack - 0.5, 'bench', { vol: 0.5 });
  E.sfx(b5.start + 0.5, 'bench', { vol: 0.45 });
  E.sfx(splitStart, 'cctv', { t1: splitEnd }); E.sfx(splitEnd - 0.7, 'swell', { vol: 0.8 });
  E.sfx(run0 + 1.7, 'door', { vol: 0.7 }); E.sfx(cx + 1.15, 'door', { vol: 0.7 }); E.sfx(e1 - 0.2, 'door', { vol: 0.6 });
  E.sfx(run0 + 1.5, 'outside', { t1: w8.end + 0.2 });
  E.sfx(hand + 0.5, 'glass', { vol: 0.5 }); E.sfx(L('b09b').start + 0.6, 'sip', { vol: 0.5 });
  E.sfx(b9.start, 'room', {});
  E.sfx(L('b08c').start, 'musicStart', {});

  // ============================ KAMERALAR ================================================
  const at = (id, t0, t1, p0, p1, look0, look1, fov0, fov1, light = 'outside', shake = 0.003) => E.shot(id, t0, t1, { light, focus: look0, from: cam(p0, look0, fov0), to: cam(p1, look1 ?? look0, fov1 ?? fov0), shake });
  // yüz yakın planı: aktörün yerel eksenine göre, hafif yakınlaşma
  const cu = (id, t0, t1, who, o = {}) => { const { dx = 0.4, dz = 1.75, dy = 1.3, f0 = 30, f1 = 26, drop = 0.12, light = 'corridorFront', shake = 0.003 } = o; E.shot(id, t0, t1, { light, focus: { head: who }, from: cam({ rel: who, p: [dx, dy, dz] }, { head: who, p: [0, -drop, 0] }, f0), to: cam({ rel: who, p: [dx * 0.85, dy, dz * 0.82] }, { head: who, p: [0, -drop, 0] }, f1), shake }); };
  // b01
  E.shot('s1a', 0, 2.1, { light: 'corridorFront', focus: [0.1, 0.8, -9.4], from: cam([0.85, 0.9, -11.0], [0.1, 0.78, -9.4], 38), to: cam([0.62, 0.86, -10.5], [0.1, 0.8, -9.4], 31), shake: 0.003, ease: 'linear' });
  E.shot('s1b', 2.1, 3.3, { light: 'corridorBack', focus: [0, 1.0, -9.2], from: cam([1.55, 1.35, -6.4], [-0.35, 1.05, -9.2], 36), to: cam([1.2, 1.3, -6.9], [-0.3, 1.05, -9.2], 34), shake: 0.004 });
  E.shot('s1c', 3.3, b1.end + 0.35, { light: 'corridorFront', focus: [0.2, 0.7, -9.4], from: cam([0.95, 0.68, -10.0], [0.3, 0.58, -9.4], 26), to: cam([0.55, 0.95, -10.3], [0.1, 0.95, -9.5], 22), shake: 0.003 });
  // b02
  E.shot('s2a', b2.start, tSw, { light: 'corridorBack', focus: [0, 1.2, -6], from: cam([0.1, 1.5, -2.85], [0.0, 1.05, -9.2], 36), to: cam([0.05, 1.5, -3.5], [-0.1, 1.0, -9.2], 34), shake: 0.004, ease: 'linear' });
  E.shot('s2b', tSw, tSw + 1.9, { light: 'lobby', focus: [-1.15, 1.3, 0.55], from: cam([0.6, 1.4, 0.95], [-1.2, 1.28, 0.55], 34), to: cam([0.45, 1.4, 0.8], [-1.2, 1.3, 0.55], 30), shake: 0.003 });
  E.shot('s2c', tSw + 1.9, a2.end + 0.5, { light: 'lobby', focus: [0, 1.4, 6], from: cam([0.4, 1.5, 2.3], [0.1, 1.3, 8.8], 26), to: cam([0.35, 1.5, 2.6], [0.1, 1.3, 8.8], 22), shake: 0.003 });
  // b03: diyalog
  cu('s3a', L('b03a').start - 0.2, L('b03b').start - 0.05, 'selim', { dx: 0.55, dz: 1.9, dy: 1.7, f0: 30, f1: 26 });
  cu('s3b', L('b03b').start - 0.05, L('b03c').start - 0.05, 'rifat', { dx: 0.45, dz: 1.7, dy: 1.22, f0: 30, f1: 25 });
  cu('s3c', L('b03c').start - 0.05, b4.start, 'selim', { dx: 0.55, dz: 1.9, dy: 1.7, f0: 28, f1: 25 });
  // b04
  E.shot('s4a', b4.start, bell - 0.05, { light: 'corridorBack', focus: [0, 1.4, -8], from: cam([0.6, 1.45, -5.6], [-0.25, 1.0, -9.2], 36), to: cam([0.5, 1.45, -6.0], [-0.2, 1.0, -9.2], 34), shake: 0.004 });
  E.shot('s4b', bell - 0.05, bell + 0.9, { light: 'corridorFront', focus: [0, 2.7, -11], from: cam([0.2, 2.0, -8.6], [0.0, 2.85, -11.95], 36), to: cam([0.15, 2.2, -9.0], [0.0, 2.85, -11.95], 28), shake: 0.002, ease: 'linear' });
  E.shot('s4c', bell + 0.9, L('b04b').start - 0.05, { light: 'corridorBack', focus: [1.0, 0.9, -9.5], from: cam([-0.1, 1.05, -6.9], [1.0, 0.85, -9.5], 38), to: cam([0.4, 1.0, -7.0], [1.12, 0.85, -9.5], 33), shake: 0.003 });
  cu('s4d', L('b04b').start - 0.05, L('b04c').start - 0.05, 'selim', { dx: 0.55, dz: 1.9, dy: 1.7, f0: 28, f1: 25 });
  E.shot('s4e', L('b04c').start - 0.05, b5.start, { light: 'corridorFront', focus: [0.9, 1.35, -9.55], from: cam([-0.1, 1.5, -11.0], [0.95, 1.38, -9.55], 30), to: cam([0.3, 1.5, -11.0], [0.95, 1.38, -9.55], 26), shake: 0.003 });
  // b05
  E.shot('s5a', b5.start, L('b05a').start + 1.6, { light: 'corridorFront', focus: [-0.55, 1.1, -9.2], from: cam([-0.45, 1.15, -11.6], [-0.55, 1.08, -9.2], 33), to: cam([-0.45, 1.15, -11.0], [-0.55, 1.08, -9.2], 29), shake: 0.003 });
  cu('s5b', L('b05a').start + 1.6, L('b05b').start, 'rifat', { dx: 0.4, dz: 1.7, dy: 1.22, f0: 29, f1: 23 });
  at('s5c', L('b05b').start, L('b05c').start - 0.05, [0.35, 1.42, -10.3], [0.15, 1.4, -10.1], { head: 'selim', p: [0, -0.05, 0] }, { head: 'selim', p: [0, -0.05, 0] }, 30, 25, 'corridorFront');
  cu('s5d', L('b05c').start - 0.05, b5.end + 0.1, 'rifat', { dx: 0.35, dz: 1.6, dy: 1.22, f0: 27, f1: 20, drop: 0.1 });
  // b06: ertesi pazar
  E.shot('s6a', b5.end + 0.2, splitStart, { light: 'lobby', focus: [-1.15, 1.3, 0.55], from: cam([1.1, 1.45, 1.0], [-1.15, 1.25, 0.55], 34), to: cam([0.8, 1.42, 0.85], [-1.15, 1.25, 0.55], 29), shake: 0.003 });
  E.shot('s6b', splitStart, b7.start + 1.0, { light: 'corridorFront', split: [
    { t0: splitStart, t1: b7.start + 1.0, light: 'corridorFront', focus: [-0.3, 1.1, -9.2], from: cam([-0.5, 1.75, -11.7], [-0.3, 1.15, -9.2], 34), to: cam([-0.4, 1.7, -11.5], [-0.3, 1.15, -9.2], 32), ease: 'linear', shake: 0.002 },
    { t0: splitStart, t1: b7.start + 1.0, light: 'outside', focus: [0.1, 1.4, 8.9], from: cam([-1.75, 2.55, 4.4], [0.1, 1.45, 8.9], 42), to: cam([-1.7, 2.5, 4.5], [0.1, 1.45, 8.9], 40), ease: 'linear', shake: 0.002 } ],
    from: cam([0, 0, 0], [0, 0, 1]) });
  E.shot('s7', b7.start + 1.0, splitEnd + 0.05, { light: 'corridorFront', split: [
    { t0: b7.start + 1.0, t1: splitEnd, light: 'corridorFront', focus: { head: 'rifat' }, from: cam({ rel: 'rifat', p: [0.1, 1.45, 1.8] }, { head: 'rifat' }, 26), to: cam({ rel: 'rifat', p: [0.04, 1.36, 0.95] }, { head: 'rifat' }, 15), shake: 0.002 },
    { t0: b7.start + 1.0, t1: splitEnd, light: 'outside', focus: { head: 'cem' }, from: cam({ rel: 'cem', p: [0.35, 1.9, 2.5] }, { head: 'cem' }, 24), to: cam({ rel: 'cem', p: [0.2, 1.75, 1.7] }, { head: 'cem' }, 13), shake: 0.002 } ], from: cam([0, 0, 0], [0, 0, 1]) });
  E.shot('s7b', splitEnd + 0.05, b8.start - 0.05, { light: 'lobby', focus: [0, 1.3, 3], from: cam([0.0, 1.55, -1.3], [0.0, 1.35, 7.8], 36), to: cam([0.0, 1.5, -0.6], [0.0, 1.35, 7.8], 32), shake: 0.008, ease: 'linear' });
  // b08: dışarı
  at('s8b', b8.start - 0.05, L('b08b').start - 0.05, [-0.6, 1.88, 10.6], [-0.45, 1.86, 10.4], { head: 'selim', p: [0, -0.06, 0] }, { head: 'selim', p: [0, -0.06, 0] }, 26, 22);
  at('s8c', L('b08b').start - 0.05, L('b08c').start - 0.05, [0.7, 1.82, 6.55], [0.55, 1.8, 6.8], { head: 'cem', p: [0, -0.06, 0] }, { head: 'cem', p: [0, -0.06, 0] }, 26, 21);
  at('s8d', L('b08c').start - 0.05, L('b08c').end + 0.1, [-0.55, 1.88, 10.5], [-0.4, 1.86, 10.3], { head: 'selim', p: [0, -0.06, 0] }, { head: 'selim', p: [0, -0.06, 0] }, 24, 21);
  // b08w
  E.shot('s8e', L('b08c').end + 0.1, e1 + 0.01, { light: 'outside', focus: [0.1, 0.3, 7.6], from: cam([0.55, 0.32, 5.9], [0.1, 0.15, 8.2], 30), to: cam([0.4, 0.45, 6.3], [0.1, 0.35, 7.6], 30), shake: 0.003 });
  E.shot('s8f', e1 + 0.01, e2 + 0.03, { light: 'lobby', focus: { head: 'cem' }, from: cam([0.7, 1.5, 0.6], { head: 'cem' }, 36), to: cam([0.5, 1.4, -0.9], { head: 'cem' }, 34), shake: 0.012 });
  E.shot('s8g', e2 + 0.03, b9.start, { light: 'corridorBack', focus: [0.3, 1.3, -7], from: cam([-0.3, 1.5, -2.7], [0.3, 1.1, -9.2], 34), to: cam([-0.1, 1.45, -3.6], [0.2, 1.1, -9.2], 32), shake: 0.005, ease: 'linear' });
  // b09
  cu('s9a', b9.start, L('b09a').end + 0.4, 'rifat', { dx: 0.35, dz: 1.65, dy: 1.22, f0: 28, f1: 22, drop: 0.1 });
  E.shot('s9b', L('b09a').end + 0.4, L('b09b').start + 0.2, { light: 'corridorFront', focus: [0.05, 1.3, -9.0], from: cam([0.3, 1.35, -11.2], [0.05, 1.3, -8.9], 30), to: cam([0.25, 1.4, -10.9], [0.1, 1.35, -8.85], 26), shake: 0.003 });
  cu('s9c', L('b09b').start + 0.2, b9.end + 0.5, 'cem', { dx: 0.5, dz: 1.7, dy: 1.55, f0: 30, f1: 24, drop: 0.08 });
  E.shot('s9d', b9.end + 0.45, total + 3, { light: 'corridorFront', focus: [0.0, 1.2, -9.0], from: cam([0.4, 1.42, -10.15], [0.05, 1.3, -9.0], 32), to: cam([1.05, 1.75, -11.55], [0.0, 1.2, -9.0], 40), shake: 0.003, ease: 'linear' });
  // ======================= BİNDİRMELER (HTML) =================================================
  const cctvHTML = (c, place) => `<div class="cctv"><span class="rec"></span>KAM ${c} · ${place}<br><span class="ts">PAZAR 14:58:12</span></div>`;
  const tsUpd = (base) => (el, t) => { const sec = Math.floor(base + (t - splitStart)); el.querySelector('.ts').textContent = 'PAZAR 14:58:' + String(sec % 60).padStart(2, '0'); };
  E.overlay({ t0: splitStart, t1: splitEnd + 0.05, html: cctvHTML('04', 'SERVİS KORİDORU'), css: { left: '56px', top: '56px' }, fadeIn: 0.1, fadeOut: 0.15, update: tsUpd(20) });
  E.overlay({ t0: splitStart, t1: splitEnd + 0.05, html: cctvHTML('01', 'GİRİŞ KAPISI'), css: { left: '56px', top: '1000px' }, fadeIn: 0.1, fadeOut: 0.15, update: tsUpd(20) });
  E.overlay({ t0: cardT + 0.3, t1: total + 2.3, cls: 'card', fadeIn: 0.9, fadeOut: 0.1, css: { top: '560px' },
    html: `<div class="tag">Son Görüşme</div><div class="rule"></div><div class="kissa">Bazı mesafeler,<br>kilometreyle değil,<br><em>atılmamış bir adımla</em><br>ölçülür.</div>` });
  E.overlay({ t0: b10.end - 0.1, t1: total + 2.3, cls: 'card', fadeIn: 0.5, fadeOut: 0.1, css: { top: '1130px' },
    html: `<div class="cta">Sen olsaydın, ilk adımı<br>sen atar mıydın?<br><span style="color:#e4b94a">Yorumda yaz.</span></div>` });
  W.key(total + 1.9, { fade: 0.82 }); W.key(total + 2.35, { fade: 1 });
}
