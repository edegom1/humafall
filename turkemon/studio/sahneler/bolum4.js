// TÜRKEMON — BÖLÜM 4: SARI GÖZLERİN PEŞİNDE  Otomatik yönetmen (bolum3.js temel alındı; aynı ses-zaman çizelgesi mantığı).
// Yeni: sahnede gölge (sarı göz), kristal yolu/kese/sandık, Nazar Işığı, gölgeye Alev Kuyruk, duman, falcı tabelası, Deha'nın haritası, not kartı, seslendirilmiş zaman kartı ('card').
// (lav, toprak siper, su, buhar, havlama dalgası, rüzgâr, şimşek dalışı, buz dalgası/zemini, kıvılcım dansı, kayma), donma karesi, ilan panosu, gölge izleyici, kapanış kartları.
import { makeSet, XOFF } from '/engine/sets.js';
import { drawKid, CAST, HEIGHT, HAND } from '/engine/kid.js';
import { bg as bgDOF, post as postFX } from '/engine/gorsel2.js';
import { drawKozi, drawFlame, KOZI_ALEV } from '/engine/kozi.js';
import { drawYaratik } from '/engine/yaratik.js';
import { drawBacali } from '/engine/bacali.js';
import { ring, sparks, speedLines, radialLines, rocks } from '/engine/fx.js';
import { lerp, clamp, ell, part, taper, TAU, glowBands, INK, setInk } from '/engine/anime.js';
export const W = 1920, H = 1080, FPS = 24; const FEET = 880, SC = 0.62;
const sat = (u) => clamp(u, 0, 1), fract = (x) => x - Math.floor(x);
const ease = { lin: (u) => u, io: (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out: (u) => 1 - Math.pow(1 - u, 3) };
const SIL = { pal: { skin: '#1c1626', skinSh: '#120e1a', skinHi: '#2a2236', hair: '#1c1626', hairSh: '#120e1a', hairHi: '#2a2236', iris: '#ffd23a', irisDk: '#ffb000', irisLt: '#fff2a0', shirt: '#1c1626', shirtSh: '#120e1a', pants: '#1c1626', pantsSh: '#120e1a', pantsHi: '#2a2236', shoe: '#120e1a', shoeSh: '#0a0810', vest: '#1c1626', vestSh: '#120e1a', sock: '#1c1626' }, longPants: true, longSleeve: true, robe: true, hood: true };
const BEASTS = new Set(['kozi', 'damlu', 'bozkul', 'nazarcik', 'kangalas', 'cakir', 'leyla', 'kivrim', 'lalen', 'bacali']);
const BSC = { kozi: 0.82, damlu: 0.9, bozkul: 1, nazarcik: 0.9, kangalas: 1, cakir: 1, leyla: 1, kivrim: 1, lalen: 1, bacali: 1 };
// ---------------- SAHNE TANIMLARI (Bölüm 4: Sarı Gözlerin Peşinde) ----------------
// cast: çocuklar; bz: yaratıklar {x | kf, face, alt, lock}; zaman: saniye | 'L:replik±s' | 'Y:yaratık:ses[#n]±s' | 'S:efekt[#n]±s' | 'E'
// Yeni (B4): golge {kf|x, h, face, rock, from, to} sahnede sarı gözlü gölge; kristal modları: ground | path {kf:[[t,x,y]]} | kozi (ağız) | kese (Közi'nin boynunda) | sandik | golge (gölgenin elinde)
// sandik {x, open:[[t,0..1]]}; card: zaman kartı sahnesi (seslendirilir); noteCard: ekranda not; blue: {kim: [t0,t1]} maviye boyanmış eller; fall: [[kim, t, süre]] düşme;
// dozing: [[kim, t0, t1]] uyuklama; toCam: izleyiciye bakan replikler; smoke: [{x, at}] duman; flameTo: Alev Kuyruk hedefi; nazar: Nazar Işığı hedefi; wtx: Damla Şakır hedefi; sign: tabela
const G = (off, kf) => kf.map(([t, x]) => [t, x + off]);
const W7 = [[0, 250], ['L:b4s07_karan2+0.6', 1150], ['S:kosu', 1150], ['S:kosu+2.4', 2800]];
const CFG = {
  0: { set: 'pinar_gece', cast: { ediz: { kf: [[0, 1040], [0.6, 1180]], face: 1 }, ege: { kf: [[0, 640], ['L:b4s00_ege1-0.7', 640], ['L:b4s00_ege1+0.3', 960]], face: 1 } },
       bz: { kozi: { kf: [[0, 1200], [0.6, 1340]], face: 1, lock: true }, damlu: { kf: [[0, 500], ['L:b4s00_ege1-0.6', 500], ['L:b4s00_ege1+0.4', 820]], face: 1 } },
       golge: { x: 2380, h: 170, from: -2, face: -1, rock: true }, kristal: [{ mode: 'golge', from: -1, to: 'E' }],
       shots: [[0, 'golge', 1.15]], freeze: 'gizem_yankisi', ending24: 'BU SABAH...' },
  1: { title: true },
  2: { set: 'cesme', cast: { karan: { x: 640, face: 1 }, alya: { x: 800, face: 1 }, ege: { x: 960, face: 1 }, ediz: { x: 1120, face: 1 }, deha: { x: 1280, face: 1 }, ayla: { x: 1500, face: -1 } },
       bz: { kozi: { x: 500, face: 1 }, damlu: { x: 380, face: 1 }, nazarcik: { x: 1370, face: -1, alt: [[0, 190]] }, cakir: { x: 870, face: 1, alt: [[0, 330]] } },
       holds: [{ who: 'ayla', g: 'nisan', from: 'L:b4s02_ayla1+0.3', to: 'L:b4s02_ediz1-0.3' }, { who: 'ediz', g: 'nisan', from: 'L:b4s02_ediz1-0.3', to: 'L:b4s02_karan1+0.6' },
               { who: 'ayla', g: 'note', from: 'L:b4s02_ayla2+1.0', to: 'L:b4s02_ediz2-0.2' }, { who: 'ediz', g: 'note', from: 'L:b4s02_ediz2-0.2', to: 'L:b4s02_ege2+0.6' }],
       noteCard: { text: ['Kristali sakla.', 'Onlar geliyor.', '— Tuğ'], from: 'L:b4s02_ediz3-0.15', to: 'L:b4s02_ediz3+2.6' },
       shots: [['L:b4s02_ayla1+0.6', 'hand', 2.2, 'ayla'], ['L:b4s02_ediz1+0.1', 'hand', 1.8, 'ediz']], eyes: [2250, 560, 'L:b4s02_deha1', 'L:b4s02_ediz3'] },
  3: { set: 'carsi', board: { x: 1560, kind: 'harita', dots: ['L:b4s03_deha1+0.6', 'L:b4s03_deha1+3.4'], hl: 'L:b4s03_deha3+0.2' },
       cast: { ediz: { x: 560, face: 1 }, ege: { x: 710, face: 1 }, alya: { x: 860, face: 1 }, karan: { x: 1010, face: 1 }, deha: { x: 1290, face: -1 } },
       bz: { kozi: { x: 420, face: 1 }, damlu: { x: 300, face: 1 }, nazarcik: { x: 1190, face: -1, alt: [[0, 210]] } },
       shots: [['L:b4s03_deha1+0.4', 'board', 3.6], ['L:b4s03_deha3+0.1', 'board', 2.8]], toCam: ['b4s03_ege3'], eyes: [2650, 640, 'L:b4s03_deha5', 'L:b4s03_ediz2'] },
  4: { set: 'bahce', cast: { ege: { x: 700, face: 1 }, deha: { x: 860, face: 1 }, alya: { x: 1010, face: 1 }, karan: { x: 1170, face: 1 }, ediz: { x: 1420, face: 1 } },
       bz: { kozi: { kf: [[0, 1600], ['L:b4s04_ediz1+0.8', 1600], ['S:kazma-0.4', 1860], ['S:kazma+2.6', 1860], ['L:b4s04_karan1+0.6', 1560]], face: -1, fk: [[0, -1], ['L:b4s04_ediz1+0.7', 1], ['S:kazma+2.6', -1]] }, damlu: { x: 560, face: 1 } },
       digger: 'kozi', kristal: [{ mode: 'ground', x: 1985, from: -5, to: 'S:kazma+1.3' }, { mode: 'path', kf: [['S:kazma+1.3', 1985, 870], ['S:kazma+1.75', 1985, 730], ['S:kazma+2.1', 1950, 805]], from: 'S:kazma+1.3', to: 'S:kazma+2.1' },
         { mode: 'kozi', from: 'S:kazma+2.1', to: 'L:b4s04_ediz2+1.0' }, { mode: 'kese', from: 'L:b4s04_ediz2+1.0', to: 'E' }],
       holds: [{ who: 'ege', g: 'tas', from: 'L:b4s04_ege1-0.2', to: 'L:b4s04_deha1' }], blue: { ege: [0, 'E'] },
       shots: [['S:kazma-0.2', 'beast', 2.4, 'kozi'], ['S:kazma+1.3', 'beast', 1.6, 'kozi'], ['L:b4s04_ediz2+0.6', 'beast', 2.2, 'kozi'], ['L:b4s04_ege1+0.4', 'hand', 2.0, 'ege']] },
  5: { set: 'carsi', sign: { x: 1100, text: 'FAL' }, cast: { alya: { x: 330, face: 1 }, ediz: { x: 480, face: 1 }, deha: { x: 630, face: 1 }, karan: { x: 770, face: 1 },
         ege: { kf: [[0, 860], ['L:b4s05_ege1-0.6', 860], ['L:b4s05_ege1-0.1', 980]], face: 1 },
         calkan: { kf: [[0, 1240], ['L:b4s05_calkan2+0.9', 1240], ['L:b4s05_calkan2+2.4', 3300]], face: -1 },
         pusat: { kf: [[0, 1390], ['L:b4s05_calkan2+0.2', 1390], ['L:b4s05_calkan2+0.6', 1075], ['L:b4s05_calkan2+0.9', 1075], ['L:b4s05_calkan2+2.6', 3400]], face: -1 } },
       bz: { kozi: { x: 380, face: 1 }, damlu: { x: 240, face: 1 }, kangalas: { kf: [[0, 900], ['L:b4s05_karan1+0.5', 900], ['L:b4s05_karan1+2.0', 3300]], face: 1 }, nazarcik: { x: 650, face: 1, alt: [[0, 210]] }, cakir: { x: 300, face: 1, alt: [[0, 320]] } },
       holds: [{ who: 'ege', g: 'canta', from: 0, to: 'L:b4s05_calkan2+0.6' }, { who: 'pusat', g: 'canta', from: 'L:b4s05_calkan2+0.6', to: 'E' }], kristal: [{ mode: 'kese', from: 0, to: 'E' }], blue: { ege: [0, 'E'] },
       shots: [['L:b4s05_calkan2+0.3', 'at', 1.6, { x: 1080, z: 2.0, y: 650 }]], eyes: [1100, 700, 'L:b4s05_pusat1', 'L:b4s05_ege2'] },
  6: { set: 'yol_deniz', cast: {
         pusat: { kf: [[0, 350], ['L:b4s06_alya1+0.9', 1480], ['S:kayma', 1480], ['S:kayma+0.5', 1640], ['S:darbe-0.35', 1640], ['S:darbe', 1720], ['S:darbe+0.4', 1660], ['S:patlama', 1660], ['S:patlama+0.05', 3600]], face: 1 },
         calkan: { kf: [[0, 150], ['L:b4s06_alya1+0.9', 1330], ['S:kayma', 1330], ['S:kayma+0.5', 1520], ['S:patlama', 1520], ['S:patlama+0.05', 3600]], face: 1 },
         alya: { kf: [[0, -500], ['L:b4s06_alya1-0.4', 600]], face: 1 }, ege: { kf: [[0, -650], ['L:b4s06_ege1-0.6', 780]], face: 1 }, karan: { kf: [[0, -800], ['L:b4s06_karan1-0.8', 460]], face: 1 },
         deha: { kf: [[0, -900], ['L:b4s06_deha1-1.0', 330]], face: 1 }, ediz: { kf: [[0, -1000], ['L:b4s06_deha1-0.6', 190]], face: 1 } },
       bz: { cakir: { kf: [[0, -400], ['Y:cakir:guc', 300], ['Y:cakir:guc+0.8', 2000]], face: 1, lock: true, alt: [[0, 300], ['Y:cakir:guc', 320], ['Y:cakir:guc+0.8', 20], ['Y:cakir:guc+1.2', 0]] },
         damlu: { kf: [[0, -700], ['L:b4s06_ege1-0.5', 920]], face: 1 }, kangalas: { kf: [[0, -850], ['L:b4s06_karan1-0.6', 620]], face: 1 }, kozi: { kf: [[0, -1100], ['L:b4s06_deha1-0.5', 60]], face: 1 } },
       wall: { x: 1800 }, wtx: 1470, fall: [['pusat', 'S:kayma', 1.1], ['calkan', 'S:kayma+0.08', 1.1], ['pusat', 'S:darbe', 1.0]],
       holds: [{ who: 'pusat', g: 'canta', from: 0, to: 'L:b4s06_pusat2-0.4' }, { who: 'pusat', g: 'tas', from: 'L:b4s06_pusat2-0.4', to: 'S:patlama' }], kristal: [{ mode: 'kese', from: 0, to: 'E' }],
       blue: { pusat: ['L:b4s06_pusat2+1.2', 'E'], ege: [0, 'E'] }, smoke: [{ x: 1600, at: 'S:patlama' }],
       shots: [['Y:cakir:guc-0.1', 'at', 1.8, { x: 1450, z: 1.1, y: 640 }], ['Y:damlu:guc+0.1', 'at', 2.4, { x: 1250, z: 1.0, y: 660 }], ['S:toprak_siper-0.1', 'at', 1.6, { x: 1650, z: 1.4, y: 660 }],
         ['S:darbe-0.4', 'at', 1.4, { x: 1700, z: 1.9, y: 680 }], ['L:b4s06_pusat2+1.0', 'hand', 2.0, 'pusat'], ['S:patlama-0.1', 'at', 1.8, { x: 1500, z: 1.2, y: 630 }]],
       eyes: [1600, 330, 'S:patlama+0.5', 'S:patlama+1.7'] },
  7: { set: 'zeytinlik', cast: { ediz: { kf: G(260, W7), face: 1 }, ege: { kf: G(110, W7), face: 1 }, alya: { kf: G(-60, W7), face: 1 }, karan: { kf: G(-210, W7), face: 1 }, deha: { kf: G(-360, W7), face: 1 } },
       bz: { kozi: { kf: G(420, W7), face: 1 }, damlu: { kf: G(-480, W7), face: 1 }, nazarcik: { kf: G(-300, W7), face: 1, alt: [[0, 190]] }, kangalas: { kf: G(-560, W7), face: 1 }, cakir: { kf: G(-100, W7), face: 1, alt: [[0, 320]] } },
       kristal: [{ mode: 'kese', from: 0, to: 'E' }], shots: [['S:yaprak_hisirti', 'beast', 2.0, 'kozi'], ['S:yaprak_hisirti+2.0', 'at', 1.4, { x: 2050, z: 2.2, y: 420 }]],
       eyes: [2050, 500, 'S:yaprak_hisirti-0.4', 'S:kosu'] },
  8: { set: 'pinar_aksam', sandik: { x: 1450, open: [[0, 0], ['S:carpisma_tas', 0], ['S:carpisma_tas+0.7', 1], ['S:carpisma_tas#1-0.2', 1], ['S:carpisma_tas#1+0.25', 0]] },
       cast: { deha: { x: 620, face: 1 }, ege: { x: 760, face: 1 }, karan: { x: 900, face: 1 }, alya: { x: 1050, face: 1 }, ediz: { x: 1200, face: 1 }, ayla: { kf: [[0, 1600], ['L:b4s08_ayla2+0.8', 1600], ['L:b4s08_ayla2+4.2', 3300]], face: -1 } },
       bz: { kozi: { kf: [[0, 1290], ['L:b4s08_ediz1+0.4', 1290], ['L:b4s08_ediz1+1.4', 1350], ['S:kristal#1+0.9', 1350], ['S:kristal#1+1.9', 1290]], face: 1, lock: true }, damlu: { x: 480, face: 1 }, nazarcik: { x: 700, face: 1, alt: [[0, 200]] } },
       kristal: [{ mode: 'kese', from: 0, to: 'S:kristal#1-0.4' }, { mode: 'path', kf: [['S:kristal#1-0.4', 1395, 805], ['S:kristal#1-0.05', 1425, 760], ['S:kristal#1+0.3', 1450, 840]], from: 'S:kristal#1-0.4', to: 'S:kristal#1+0.3' }, { mode: 'sandik', from: 'S:kristal#1+0.3', to: 'E' }],
       shots: [['S:carpisma_tas-0.1', 'sandik', 2.6], ['S:kristal#1-0.7', 'sandik', 2.6], ['S:carpisma_tas#1-0.3', 'sandik', 1.6]] },
  // ---- ANILAR (9-16): nöbet başı → Deha/Nazarcık (camcı) → Karan/Kangalaş (yayla fırtınası, Deha ile tanışma) → çarşıda tanışma (B3 kayıtları) → bugün. flash: anı filtresi
  9: { set: 'pinar_aksam', sandik: { x: 1450, open: [[0, 0]] },
       cast: { deha: { x: 620, face: 1 }, ege: { x: 780, face: -1 }, karan: { x: 930, face: -1 }, alya: { x: 1070, face: -1 }, ediz: { x: 1210, face: -1 } },
       bz: { kozi: { x: 1330, face: -1 }, damlu: { x: 470, face: 1 }, kangalas: { x: 330, face: 1 }, nazarcik: { x: 700, face: 1, alt: [[0, 200]] }, cakir: { x: 1000, face: -1, alt: [[0, 330]] } },
       kristal: [{ mode: 'sandik', from: 0, to: 'E' }] },
  10: { card: 'ÜÇ YIL ÖNCE...', ani: true },
  11: { set: 'carsi', flash: true, sign: { x: 1100, text: 'CAMCI' },
        cast: { deha: { kf: [[0, 640], ['L:b4a3_deha5-0.6', 640], ['L:b4a3_deha5+0.4', 700]], face: 1 } },
        bz: { nazarcik: { kf: [[0, 1110], ['L:b4a3_deha1+0.8', 1110], ['L:b4a3_deha1+2.0', 1380], ['L:b4a3_deha2', 1520], ['L:b4a3_deha2+1.0', 940], ['L:b4a3_deha2+2.0', 1420], ['L:b4a3_deha2+3.0', 1000],
            ['L:b4a3_deha3+1.0', 1260], ['L:b4a3_deha4', 1150], ['L:b4a3_deha5+0.8', 1150], ['L:b4a3_deha5+2.6', 820]], face: -1,
            alt: [[0, 150], ['L:b4a3_deha1+0.8', 170], ['L:b4a3_deha1+2.0', 400], ['L:b4a3_deha2+1.0', 250], ['L:b4a3_deha2+2.0', 430], ['L:b4a3_deha2+3.0', 290], ['L:b4a3_deha3+1.0', 350], ['L:b4a3_deha5+0.8', 330], ['L:b4a3_deha5+2.6', 250]] } },
        shots: [[0, 'at', 2.6, { x: 1100, z: 1.25, y: 600 }], ['L:b4a3_deha1+0.6', 'at', 2.8, { x: 1250, z: 1.1, y: 560 }], ['L:b4a3_deha2+0.2', 'at', 3.4, { x: 1200, z: 0.85, y: 560 }], ['L:b4a3_deha4+0.1', 'beast', 2.8, 'nazarcik'], ['L:b4a3_deha6-0.3', 'at', 3.2, { x: 760, z: 1.7, y: 620 }]] },
  12: { card: 'İKİ YIL ÖNCE...', ani: true },
  13: { set: 'yayla_aksam', flash: true, rain: true, wall: { x: 1460, sc: 0.7 },
        cast: { karan: { kf: [[0, 380], ['L:b4a5_karan1+1.2', 380], ['L:b4a5_karan2-0.3', 1080]], face: 1 }, deha: { kf: [[0, -700], ['L:b4a5_deha1-1.6', -700], ['L:b4a5_deha1+0.2', 840]], face: 1 } },
        bz: { nazarcik: { kf: [[0, -640], ['L:b4a5_deha1-1.6', -640], ['L:b4a5_deha1+0.3', 920], ['L:b4a5_deha2+1.2', 1300]], face: 1, alt: [[0, 260], ['L:b4a5_deha2+1.2', 330]] },
          kangalas: { kf: [[0, 1360], ['Y:kangalas:mutlu+0.3', 1360], ['Y:kangalas:mutlu+1.3', 1190], ['S:kayma+0.2', 1190], ['S:kayma+0.9', 1320]], face: -1, fk: [[0, -1], ['S:kayma+0.2', 1], ['L:b4a5_karan6', -1]], s: 0.55, lock: true } },
        pile: { x: 1360, out: ['S:carpisma_tas', 'S:carpisma_tas#1'] }, boulder: { kf: [['S:kayma', 3050], ['S:darbe', 1560]], r: 70 }, lamp: { who: 'nazarcik', from: 'L:b4a5_deha2', to: 'L:b4a5_karan6' },
        shots: [['L:b4a5_karan1+0.2', 'at', 2.6, { x: 1300, z: 1.45, y: 700 }], ['S:carpisma_tas-0.2', 'at', 1.8, { x: 1340, z: 1.7, y: 730 }], ['S:carpisma_tas#1-0.2', 'at', 2.0, { x: 1340, z: 1.7, y: 730 }],
          ['Y:kangalas:mutlu-0.2', 'at', 2.4, { x: 1300, z: 2.0, y: 760 }], ['S:kayma+0.05', 'at', 1.5, { x: 2300, z: 0.95, y: 640 }], ['S:toprak_siper-0.2', 'at', 2.6, { x: 1360, z: 1.35, y: 690 }], ['L:b4a5_karan6+0.2', 'at', 3.0, { x: 1180, z: 1.6, y: 700 }]] },
  14: { card: "İLK AHİT'TEN ÖNCE...", ani: true },
  15: { set: 'carsi', flash: true, board: { x: 1780, kind: 'ilan' },
        cast: { ege: { x: 1380, face: 1, fk: [[0, 1], ['L:b3s03_deha1-0.2', -1]] }, ediz: { x: 1520, face: 1, fk: [[0, 1], ['L:b3s03_deha1-0.1', -1]] }, tug: { x: 1650, face: 1, fk: [[0, 1], ['L:b3s03_deha1+0.1', -1]] },
          deha: { kf: [[0, 520], ['L:b3s03_deha1-1.6', 520], ['L:b3s03_deha1-0.1', 1170]], face: 1 }, karan: { kf: [[0, 380], ['L:b3s03_karan1-1.5', 380], ['L:b3s03_karan1-0.1', 960]], face: 1 } },
        bz: { kozi: { x: 1600, face: 1, fk: [[0, 1], ['L:b3s03_deha1', -1]] }, damlu: { x: 1270, face: 1, fk: [[0, 1], ['L:b3s03_deha1', -1]] }, bozkul: { x: 1860, face: -1 },
          nazarcik: { kf: [[0, 600], ['L:b3s03_deha1-1.6', 600], ['L:b3s03_deha1-0.1', 1255]], face: 1, alt: [[0, 210], ['L:b3s03_deha1', 300]] }, kangalas: { kf: [[0, 250], ['L:b3s03_karan1-1.5', 250], ['L:b3s03_karan1-0.1', 820]], face: 1 } },
        shots: [[0, 'at', 2.4, { x: 1500, z: 1.0, y: 600 }], ['L:b4a7_deha1-0.2', 'at', 3.2, { x: 460, z: 1.35, y: 620 }]] },
  16: { set: 'pinar_aksam', dark: true, sandik: { x: 1450, open: [[0, 0]] },
        cast: { deha: { x: 620, face: 1 }, ege: { x: 780, face: -1 }, karan: { x: 930, face: -1 }, alya: { x: 1070, face: -1 }, ediz: { x: 1210, face: -1 } },
        bz: { kozi: { x: 1330, face: -1 }, damlu: { x: 470, face: 1 }, kangalas: { kf: [[0, 330], ['Y:kangalas:mutlu-0.6', 330], ['Y:kangalas:mutlu+0.4', 840]], face: 1 }, nazarcik: { x: 640, face: 1, alt: [[0, 330]] }, cakir: { x: 1000, face: -1, alt: [[0, 330]] } },
        kristal: [{ mode: 'sandik', from: 0, to: 'E' }] },
  17: { card: 'O GECE...' },
  18: { set: 'pinar_gece', ayaz: true, sandik: { x: 1450, open: [[0, 0], ['S:carpisma_tas', 0], ['S:carpisma_tas+0.6', 1]] },
        golge: { kf: [[0, 2420], ['Y:cakir:guc+0.3', 2420], ['Y:cakir:guc+0.6', 2560]], h: 170, from: 'S:gizem_yankisi-0.2', to: 'S:patlama+0.25', face: -1, rock: true },
        cast: { deha: { x: 560, face: 1 }, alya: { x: 700, face: 1 }, karan: { x: 840, face: 1 }, ege: { x: 990, face: 1 }, ediz: { x: 1150, face: 1 },
          tug: { kf: [[0, 3500], ['L:b4s10_tug1-1.6', 3500], ['L:b4s10_tug1-0.1', 2950]], face: -1 } },
        bz: { kozi: { kf: [[0, 1290], ['Y:kozi:guc-0.1', 1290], ['Y:kozi:guc+0.7', 1560], ['S:patlama+0.2', 1560], ['Y:kozi:heyecan+0.3', 2050], ['L:b4s10_alya2', 2050], ['L:b4s10_alya2+1.4', 1700]], face: 1, lock: true },
          damlu: { x: 430, face: 1 }, kangalas: { x: 300, face: 1 }, nazarcik: { x: 620, face: 1, alt: [[0, 170]] },
          cakir: { kf: [[0, 760], ['Y:cakir:guc', 760], ['Y:cakir:guc+0.6', 2440], ['Y:cakir:guc+1.3', 2700], ['L:b4s10_ege2+0.4', 2700], ['L:b4s10_ege2+1.8', 820]], face: 1,
            alt: [[0, 0], ['Y:cakir:guc-0.4', 0], ['Y:cakir:guc', 260], ['Y:cakir:guc+0.6', 300], ['Y:cakir:guc+1.3', 460], ['L:b4s10_ege2+1.8', 300]] },
          bozkul: { kf: [[0, 3600], ['L:b4s10_tug1-1.5', 3600], ['L:b4s10_tug1', 2800]], face: -1, lock: true } },
        sleep: [0, ['damlu', 'kangalas']], dozing: [['karan', 0, 'L:b4s10_ediz2+0.7'], ['ege', 0, 'L:b4s10_ediz2+0.3'], ['deha', 0, 'L:b4s10_ediz2+0.6'], ['alya', 0, 'L:b4s10_ediz2+0.8']],
        kristal: [{ mode: 'sandik', from: 0, to: 'S:kristal+0.2' }, { mode: 'path', kf: [['S:kristal+0.2', 1450, 820], ['S:kristal+1.3', 1620, 560], ['L:b4s10_ediz2+1.4', 2200, 460], ['L:b4s10_ediz2+2.2', 2375, 600]], from: 'S:kristal+0.2', to: 'L:b4s10_ediz2+2.2' },
          { mode: 'golge', from: 'L:b4s10_ediz2+2.2', to: 'S:patlama' }, { mode: 'path', kf: [['S:patlama', 2520, 600], ['S:patlama+0.9', 2250, 380], ['Y:kozi:heyecan+0.45', 2140, 735]], from: 'S:patlama', to: 'Y:kozi:heyecan+0.45' },
          { mode: 'kozi', from: 'Y:kozi:heyecan+0.45', to: 'E' }],
        flameTo: 'golge', nazar: 'golge', ice: { from: 'bozkul', tx: 2380, noFreeze: true }, tg: { kozi: 2420, nazarcik: 2420, cakir: 2420, bozkul: 2500 }, smoke: [{ x: 2560, at: 'S:patlama', y: 300 }],
        shots: [['S:carpisma_tas-0.1', 'sandik', 1.7], ['S:kristal+0.4', 'kcam', 3.2], ['L:b4s00_ediz1-0.12', 'golge', 1.25], ['L:b4s10_tug1-1.6', 'enter', 1.5, 'tug'],
          ['S:patlama-0.1', 'at', 1.0, { x: 2450, z: 1.5, y: 560 }], ['S:patlama+0.9', 'kcam', 1.1], ['Y:kozi:heyecan-0.1', 'beast', 1.6, 'kozi']] },
  19: { set: 'pinar_gece', ayaz: true, tugShy: true, sandik: { x: 1450, open: [[0, 1]] },
        cast: { karan: { x: 600, face: 1 }, alya: { x: 740, face: 1 }, deha: { x: 880, face: 1 }, ege: { x: 1020, face: 1 }, ediz: { x: 1180, face: 1 },
          tug: { kf: [[0, 1640], ['L:b4s11_tug4+0.7', 1640], ['L:b4s11_tug4+4.2', 3400]], face: -1 }, ayla: { kf: [[0, -700], ['L:b4s11_ayla1-2.2', -700], ['L:b4s11_ayla1-0.1', 450]], face: 1 } },
        bz: { kozi: { x: 1320, face: 1 }, bozkul: { kf: [[0, 1800], ['L:b4s11_tug4+0.8', 1800], ['L:b4s11_tug4+4.4', 3550]], face: -1 }, damlu: { x: 470, face: 1 }, kangalas: { x: 330, face: 1 },
          nazarcik: { x: 880, face: 1, alt: [[0, 200]] }, cakir: { x: 760, face: 1, alt: [[0, 320]] } },
        kristal: [{ mode: 'kozi', from: 0, to: 'E' }] },
  20: { set: 'ucurum', cast: { pusat: { x: 1640, face: 1 }, calkan: { x: 1810, face: 1 } }, golge: { x: 2120, h: 0, from: -2, face: -1 }, blue: { pusat: [0, 'E'], calkan: [0, 'E'] },
        shots: [[0, 'at', 1.4, { x: 1900, z: 1.05, y: 620 }]] },
  21: { set: 'pinar_safak', cast: { karan: { x: 700, face: 1 }, alya: { x: 850, face: 1 }, deha: { x: 1000, face: 1 }, ege: { x: 1150, face: 1 }, ediz: { x: 1310, face: 1 } },
        bz: { kozi: { x: 1460, face: -1 }, damlu: { x: 560, face: 1 }, kangalas: { x: 420, face: 1 }, nazarcik: { x: 1060, face: 1, alt: [[0, 210]] }, cakir: { x: 880, face: 1, alt: [[0, 330]] } },
        holds: [{ who: 'ediz', g: 'ediz', from: 0, to: 'L:b4s13_deha1+1.0' }], toCam: ['b4s13_ege1', 'b4s13_deha2', 'b4s13_alya1', 'b4s13_ediz2'],
        shots: [['L:b4s13_ediz1+0.2', 'hand', 2.8, 'ediz']], eyes: [2900, 560, 'L:b4s13_ediz2', 'E'], end: true },
};
let D = null; const SET = {};
export function init(data) {
  D = data;
  for (const sc of D.scenes) {
    const c = CFG[sc.no]; sc.cfg = c; if (c.set && !SET[c.set]) SET[c.set] = makeSet(c.set);
    sc.L = {}; for (const l of sc.lines) sc.L[l.id] = l;
    const T = (v) => {
      if (typeof v === 'number') return v; if (v === 'E') return sc.dur;
      let m = /^L:(\w+)([+-][\d.]+)?$/.exec(v); if (m) { const L0 = sc.L[m[1]]; if (!L0) { console.log('eksik replik', m[1]); return sc.dur * 0.5; } return L0.t + (m[2] ? +m[2] : 0); }
      m = /^Y:(\w+):(\w+)(?:#(\d))?([+-][\d.]+)?$/.exec(v); if (m) { const es = sc.ev.filter((e) => e.k === 'y' && e.who === m[1] && e.id === m[2]); const e = es[+(m[3] || 0)]; if (!e) { console.log('eksik olay', v); return sc.dur * 0.5; } return e.t + (m[4] ? +m[4] : 0); }
      m = /^S:(\w+)(?:#(\d))?([+-][\d.]+)?$/.exec(v); if (m) { const es = sc.ev.filter((e) => e.k === 's' && e.id === m[1]); const e = es[+(m[2] || 0)]; if (!e) { console.log('eksik efekt', v); return sc.dur * 0.5; } return e.t + (m[3] ? +m[3] : 0); }
      console.log('zaman?', v); return 0;
    };
    sc.T = T; const prep = (o) => { if (!o) return; if (o.kf) o.k = o.kf.map(([a, b]) => [T(a), b]); if (o.alt) o.ak = o.alt.map(([a, b]) => [T(a), b]); if (o.from !== undefined) o.t0 = T(o.from); o.t1 = o.to !== undefined ? T(o.to) : 1e9; };
    for (const k in (c.cast || {})) { prep(c.cast[k]); if (c.cast[k].fk) c.cast[k].fkT = c.cast[k].fk.map(([a, b]) => [T(a), b]); } for (const k in (c.bz || {})) { prep(c.bz[k]); if (c.bz[k].fk) c.bz[k].fkT = c.bz[k].fk.map(([a, b]) => [T(a), b]); } prep(c.golge);
    c.holds = c.holds || (c.hold ? [c.hold] : []); c.holds.forEach(prep); (c.kristal || []).forEach((k) => { prep(k); if (k.cover) k.tc = T(k.cover); }); prep(c.vision); prep(c.topac); prep(c.reach);
    for (const key of ['dizzy', 'dim', 'shy']) if (c[key]) c[key + 'T'] = [T(c[key][0]), T(c[key][1])]; if (c.sleep) c.sleepT = T(c.sleep[0]);
    if (c.eyes) c.eyesT = [T(c.eyes[2]), T(c.eyes[3])];
    if (c.wall) { const e = sc.ev.find((x) => x.id === 'toprak_siper'); c.wall.t0 = e ? e.t : 1e9; c.wall.t1 = c.wall.end ? T(c.wall.end) : 1e9; }
    if (c.hurt) c.hurtT = c.hurt.map(([w, a, d]) => [w, T(a), d]);
    if (c.ice) { c.ice.es = sc.ev.filter((x) => x.k === 'y' && x.who === c.ice.from && x.id === 'guc'); const e = c.ice.es[c.ice.n || 0]; c.ice.t0 = e ? e.t : 1e9; c.ice.tm = c.ice.melt ? T(c.ice.melt) : 1e9; }
    if (c.freeze) { const g = sc.ev.find((e) => e.id === c.freeze); c.freezeT = g ? g.t - 0.9 : 1e9; c.blackT = g ? g.t : 1e9; }
    if (c.sandik) c.sandik.k = c.sandik.open.map(([a, b]) => [T(a), b]); (c.kristal || []).forEach((k) => { if (k.mode === 'path') k.pk = k.kf.map(([a, x, y]) => [T(a), x, y]); });
    prep(c.noteCard); if (c.fall) c.fallT = c.fall.map(([w, a, d]) => [w, T(a), d]); if (c.dozing) c.dozT = c.dozing.map(([w, a, b]) => [w, T(a), T(b)]);
    if (c.blue) { c.blueT = {}; for (const w in c.blue) c.blueT[w] = [T(c.blue[w][0]), T(c.blue[w][1])]; } (c.smoke || []).forEach((q) => { q.t = T(q.at); });
    if (c.board && c.board.dots) { c.board.d0 = T(c.board.dots[0]); c.board.d1 = T(c.board.dots[1]); c.board.hlT = T(c.board.hl); } c.toCamS = new Set(c.toCam || []);
    if (c.pile) c.pile.ot = c.pile.out.map(T); if (c.boulder) c.boulder.k = c.boulder.kf.map(([a, b]) => [T(a), b]); if (c.lamp) { c.lamp.t0 = T(c.lamp.from); c.lamp.t1 = T(c.lamp.to); }
    sc.shots = planShots(sc);
  }
}
const kfAt = (k, t, e = ease.io) => { if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / Math.max(1e-3, k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], e(sat(u))); } return k[k.length - 1][1]; };
const posAt = (o, t) => o.k ? kfAt(o.k, t) : o.x;
const altAt = (o, t) => o.ak ? kfAt(o.ak, t) : 0;
const velAt = (o, t) => o.k ? (posAt(o, t + 0.05) - posAt(o, t - 0.05)) / 0.1 : 0;
// ---------------- KAMERA PLANI ----------------
const HEADY = (who) => FEET - 268 * (HEIGHT[who] || 1), CHESTY = (who) => FEET - 205 * (HEIGHT[who] || 1);
function planShots(sc) {
  const c = sc.cfg; if (c.title || c.card) return [];
  const shots = []; const ls = sc.lines; const first = ls.length ? ls[0].t : sc.dur;
  shots.push({ t0: 0, type: 'wide' }); let prevWho = null, prevType = 'wide';
  const strong = new Set(['korku', 'kararli', 'sefkat', 'endise', 'panik', 'heyecan', 'savas', 'utanc']);
  ls.forEach((l, i) => {
    const t0 = Math.max(0, l.t - 0.12); let type;
    if (l.who === 'golge') type = 'golge';
    else if (i === 0 && first > 3) type = 'ms';
    else if (strong.has(l.emo) && prevType !== 'cu') type = 'cu';
    else if (prevWho === l.who) type = prevType === 'ms' ? 'two' : 'ms';
    else type = ['ms', 'two', 'ms', 'ots'][i % 4];
    if (c.wideBz && i % 2 === 1) type = 'wide';   // düello sahnelerinde her iki replikten biri yaratık dövüşünü gösterir
    shots.push({ t0, type, who: l.who, other: prevWho && prevWho !== l.who && prevWho !== 'golge' ? prevWho : null, line: l }); prevWho = l.who; prevType = type;
  });
  const last = ls.length ? ls[ls.length - 1] : null; if (last && sc.dur - (last.t + last.dur) > 2.5 && !c.end) shots.push({ t0: last.t + last.dur + 0.4, type: 'wide' });
  // saldırı anları: saldıran + hedef birlikte (geçici kesme)
  for (const e of sc.ev) {
    if (e.k === 'y' && e.id === 'guc' && c.bz && c.bz[e.who]) shots.push({ t0: e.t - 0.05, type: 'duel', dur: e.who === 'kangalas' ? 1.9 : 1.6, a: e.who, b: c.tg && c.tg[e.who] });
    if (e.k === 'y' && e.id === 'saldiri_oncesi' && c.bz && c.bz[e.who]) shots.push({ t0: e.t - 0.05, type: 'beast', dur: 1.0, a: e.who });
    if (e.id === 'toprak_siper') shots.push({ t0: e.t - 0.05, type: 'wallcam', dur: 1.5 });
    if (e.id === 'buhar' && c.steam) shots.push({ t0: e.t + 0.1, type: 'wide', dur: 1.6 });
    if (e.id === 'kayma' && c.slip) shots.push({ t0: e.t - 0.1, type: 'beast', dur: 1.4, a: c.slip });
    if (e.id === 'tezahurat') shots.push({ t0: e.t + 0.2, type: 'crowd', dur: 1.8 });
  }
  for (const [at, type, dur, who] of (c.shots || [])) shots.push({ t0: sc.T(at), type, dur, who, cust: true });
  shots.sort((a, b) => a.t0 - b.t0); return shots;
}
function actorsAt(sc, t) {
  const c = sc.cfg, A = {};
  for (const who in (c.cast || {})) { const o = c.cast[who]; let f = o.face; if (o.fkT) for (const [a, b] of o.fkT) if (t >= a) f = b; A[who] = { who, x: posAt(o, t), v: velAt(o, t), face: f, alt: 0 }; }
  for (const who in (c.bz || {})) { const o = c.bz[who]; let f = o.face; if (o.fkT) for (const [a, b] of o.fkT) if (t >= a) f = b; A[who] = { who, x: posAt(o, t), v: velAt(o, t), face: f, alt: altAt(o, t), lock: o.lock, s: o.s || 1 }; }
  for (const k in A) if (A[k].x < -700 || A[k].x > 3150) delete A[k];
  return A;
}
function camAt(sc, t, A) {
  const c = sc.cfg; let cur = sc.shots[0]; for (const s of sc.shots) { if (s.t0 <= t && (!s.dur || t < s.t0 + s.dur)) cur = s; } const cu = sc.shots.filter((s) => s.cust && s.t0 <= t && t < s.t0 + s.dur).pop(); if (cu) cur = cu; // özel çekim etkinken önceliklidir
  if (cur.dur && t >= cur.t0 + cur.dur) { cur = sc.shots.filter((s) => !s.dur && s.t0 <= t).pop() || sc.shots[0]; }
  const next = sc.shots.find((s) => s.t0 > cur.t0); const t1 = next ? next.t0 : sc.dur; const u = sat((t - cur.t0) / Math.max(0.5, t1 - cur.t0));
  const vis = Object.values(A); const xs = (vis.length ? vis : [{ x: 1500 }]).map((a) => a.x); const mn = Math.min(...xs), mx = Math.max(...xs); const S = (who) => A[who] ? A[who].x : (mn + mx) / 2;
  const TX = (tg, a) => tg === 'wall' && c.wall ? c.wall.x : tg === 'lava' ? lavaEnd(sc, t, A) : typeof tg === 'number' ? tg : A[tg] ? A[tg].x : a + 600;
  let cx, cy, z, rot = 0;
  switch (cur.type) {
    case 'wide': if (c.wideBz) { const bz = Object.values(A).filter((o) => c.bz && c.bz[o.who]); if (bz.length) { const bx = bz.map((o) => o.x), lo = Math.min(...bx), hi = Math.max(...bx), al = Math.max(...bz.map((o) => o.alt)); cx = (lo + hi) / 2; z = clamp(1500 / (hi - lo + 650), 0.95, 1.7) * (1 + 0.05 * u); cy = FEET - 190 - al * 0.55; break; } }
      cx = (mn + mx) / 2; z = clamp(1500 / (mx - mn + 700), 0.62, c.wideZ || 1.0) * 1.15 * (1 + 0.05 * u); cy = FEET - 200; break;
    case 'faceoff': { const a = S('ediz'), b = S('tug'); cx = (a + b) / 2; z = clamp(1500 / (Math.abs(a - b) + 520), 1.2, 2.4) * (1 + 0.05 * u); cy = FEET - 250; break; }
    case 'two': { const o = cur.other || nearest(A, cur.who); const a = S(cur.who), b = o ? S(o) : a + 200; if (Math.abs(a - b) > 800) { cx = a + Math.sign(b - a) * 70; z = 4.0 * (1 + 0.05 * u); cy = CHESTY(cur.who) - 38 * (HEIGHT[cur.who] || 1); break; } cx = (a + b) / 2; z = clamp(1650 / (Math.abs(a - b) + 330), 2.1, 3.4) * (1 + 0.04 * u); cy = FEET - 250; break; }
    case 'ms': { const o = nearest(A, cur.who); const dir = o ? Math.sign(S(o) - S(cur.who)) || 1 : 1; cx = S(cur.who) + dir * 70; z = 4.0 * (1 + 0.05 * u); cy = CHESTY(cur.who) - 38 * (HEIGHT[cur.who] || 1); break; }
    case 'ots': { const o = cur.other || nearest(A, cur.who); const a = S(cur.who), b = o ? S(o) : a - 200; if (Math.abs(a - b) > 800) { cx = a + Math.sign(b - a) * 70; z = 4.0 * (1 + 0.05 * u); cy = CHESTY(cur.who) - 38 * (HEIGHT[cur.who] || 1); break; } cx = lerp(b, a, 0.72); z = 3.2 * (1 + 0.04 * u); cy = CHESTY(cur.who) - 40; break; }
    case 'cu': { const o = nearest(A, cur.who); const dir = o ? Math.sign(S(o) - S(cur.who)) || 1 : 1; cx = S(cur.who) + dir * 30; z = 6.2 * (1 + 0.06 * u); cy = HEADY(cur.who) + 12; rot = 0.012 * Math.sin(t * 0.7); break; }
    case 'hand': case 'enter': { const h = HEIGHT[cur.who] || 1, f = A[cur.who] ? A[cur.who].face : 1; cx = S(cur.who) + (cur.type === 'hand' ? f * 40 * h : 0); z = cur.type === 'hand' ? 3.6 * (1 + 0.08 * u) : 2.2; cy = cur.type === 'hand' ? FEET - 175 * h : FEET - 230; break; }
    case 'board': cx = c.board.x; z = 2.15 * (1 + 0.05 * u); cy = FEET - 285; break;
    case 'duel': { const a = A[cur.a]; if (!a) { cx = (mn + mx) / 2; z = 1; cy = FEET - 200; break; } const bx = TX(cur.b, a.x); const bAlt = A[cur.b] ? A[cur.b].alt : 0; cx = (a.x + bx) / 2; z = clamp(1450 / (Math.abs(a.x - bx) + 620), 0.9, 1.9) * (1 + 0.06 * u); cy = FEET - 210 - (a.alt + bAlt) * 0.5; rot = 0.02 * Math.sin(t * 2); break; }
    case 'vision': cx = c.vision.x; z = 1.45 * (1 + 0.05 * u); cy = FEET - c.vision.h + 30; break;
    case 'topac': cx = c.topac.x; z = 3.4 * (1 + 0.06 * u); cy = FEET - 80; break;
    case 'kristal': { const k = (c.kristal || [])[0]; cx = k ? k.x + 60 : 1500; z = 2.2 * (1 + 0.05 * u); cy = FEET - 190; break; }
    case 'beast': { const a = A[cur.a || cur.who] || Object.values(A)[0]; cx = a.x; z = 3.0 * (1 + 0.08 * u); cy = FEET - 110 - a.alt; rot = -0.03; break; }
    case 'wallcam': cx = c.wall.x - 100; z = 1.6 * (1 + 0.06 * u); cy = FEET - 200; break;
    case 'crowd': if (c.wideBz) { const bz = Object.values(A).filter((o) => c.bz && c.bz[o.who]); const bx = bz.length ? bz.map((o) => o.x) : [mn, mx]; cx = (Math.min(...bx) + Math.max(...bx)) / 2; z = 1.05 * (1 + 0.04 * u); cy = FEET - 300; break; }
      cx = (mn + mx) / 2; z = 0.75; cy = FEET - 420; break;
    case 'golge': { const G0 = golgeAt(sc, t) || { x: posAt(c.golge, t), y: FEET - c.golge.h }; cx = G0.x; z = 3.4 * (1 + 0.08 * u); cy = G0.y - 120; break; }
    case 'at': cx = cur.who.x; z = cur.who.z * (1 + 0.04 * u); cy = cur.who.y; break;
    case 'sandik': cx = c.sandik.x; z = 2.6 * (1 + 0.05 * u); cy = FEET - 160; break;
    case 'kcam': { const p = kristalNow(sc, t); cx = p[0]; cy = p[1] + 40; z = 1.7; break; }
  }
  return { cx, cy, z, rot, type: cur.type, who: cur.who };
}
const nearest = (A, who) => { if (!A[who]) return null; let b = null, d = 1e9; for (const k in A) { if (k === who || BEASTS.has(k)) continue; const dd = Math.abs(A[k].x - A[who].x); if (dd < d) { d = dd; b = k; } } return b; };
// ---------------- POZLAR ----------------
const walkP = (ph, A = 0.42, bobA = 6) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { hip: [{ a: s * A, k: Math.max(0, -c) * 0.7 + 0.05 }, { a: -s * A, k: Math.max(0, c) * 0.7 + 0.05 }], arm: [{ a: -s * A * 0.9, e: 0.35 + Math.max(0, s) * 0.3 }, { a: s * A * 0.9, e: 0.35 + Math.max(0, -s) * 0.3 }], bob: -Math.abs(Math.sin(ph * TAU)) * bobA, step: s > 0 ? 1 : 0 }; };
const blinkAt = (t, off = 0) => { const k = fract((t + off) / 3.3); return k > 0.955; };
const EMO = { saskin: 'surprised', korku: 'surprised', panik: 'surprised', kararli: 'angry', iddiali: 'angry', ciddi: 'angry', savas: 'angry', endise: 'sad', utanc: 'sad' };
function mouthAt(l, lt) { if (!l || lt < 0 || lt > l.dur) return 'closed'; for (const g of l.gaps) if (lt > g[0] && lt < g[1]) return 'closed'; let cur = 'closed'; for (const [tt, sh] of l.v) { if (tt <= lt) cur = sh; else break; } const e = l.env[Math.min(l.env.length - 1, Math.floor(lt / 0.04))] || 0; return e < 0.12 ? 'closed' : cur; }
function kidPose(sc, a, t, tq, speakingL, lastSpeaker, A) {
  const who = a.who; const P = { byaw: 0.62, head: { yaw: 0.55, mouth: 'closed', blink: blinkAt(tq, who.length * 0.37), emo: 'neutral', sway: Math.sin(tq * 2.2 + who.length) * 0.03 }, scarf: 0.25 + Math.sin(tq * 4) * 0.12 };
  const moving = Math.abs(a.v) > 12; let face = a.face;
  if (moving) { face = Math.sign(a.v); const run = Math.abs(a.v) > 330; Object.assign(P, walkP(tq * (run ? 2.3 : 1.55) + who.length * 0.1, run ? 0.85 : 0.45, run ? 14 : 6)); if (run) P.lean = 0.14; P.scarf = 0.9; }
  else { P.hip = [{ a: 0.06, k: 0.03 }, { a: -0.05, k: 0.04 }]; P.arm = [{ a: 0.1, e: 0.25 }, { a: -0.05, e: 0.25 }]; P.bob = Math.sin(tq * 2.4 + who.length) * 2.5; }
  const tgt = speakingL && speakingL.who !== who && speakingL.who !== 'golge' ? speakingL.who : lastSpeaker && lastSpeaker !== who && lastSpeaker !== 'golge' ? lastSpeaker : null;
  if (!moving && tgt && A[tgt]) face = Math.sign(A[tgt].x - a.x) || face;
  if (speakingL && speakingL.who === who) {
    const l = speakingL, lt = t - l.t; P.head.mouth = mouthAt(l, lt); P.head.emo = EMO[l.emo] || 'neutral'; const e = l.env[Math.min(l.env.length - 1, Math.floor(lt / 0.04))] || 0; const w = Math.sin(tq * 5) * 0.15 * e;
    if (!moving) switch (l.emo) {
      case 'heyecan': case 'mutlu': P.arm[1] = { a: 2.3 + w, e: 0.25 }; P.bob -= e * 8; break;
      case 'kararli': case 'iddiali': P.arm[1] = { a: 1.25 + w, e: 0.9 }; P.lean = 0.04; break;
      case 'savas': P.arm[1] = { a: 1.55 + w * 0.5, e: 0.08 }; P.arm[0] = { a: -0.3, e: 1.2 }; P.lean = 0.09; P.hip = [{ a: 0.32, k: 0.25 }, { a: -0.28, k: 0.1 }]; break;
      case 'saskin': case 'panik': case 'korku': P.arm = [{ a: -0.7 - w, e: 0.6 }, { a: 0.9 + w, e: 0.7 }]; P.lean = -0.04; break;
      case 'sefkat': case 'sakin': P.arm[1] = { a: 0.7 + w, e: 0.5 }; break;
      case 'komik': P.arm[1] = { a: 2.7, e: 2.3 + w }; P.head.tilt = 0.08; break;
      case 'merak': P.arm[1] = { a: 1.0 + w, e: 1.9 }; P.head.tilt = 0.06; break;
      case 'endise': case 'utanc': P.arm = [{ a: 0.35, e: 1.5 }, { a: 0.3, e: 1.5 }]; P.head.ly = 0.35; break;
      case 'ciddi': P.arm = [{ a: 0.45, e: 1.7 }, { a: 0.4, e: 1.7 }]; break;
      case 'fisilti': P.arm[1] = { a: 1.6, e: 2.1 }; P.lean = 0.06; P.head.ly = 0.25; break;
    }
  } else if (tgt) { P.head.lx = 0.2; }
  // Tuğ: Ediz konuşurken gözünü kaçırır (iç çatışma ipucu)
  if (who === 'tug' && sc.cfg.tugShy && speakingL && speakingL.who === 'ediz') { P.head.ly = 0.4; P.head.emo = 'sad'; face = -Math.sign((A.ediz ? A.ediz.x : 0) - a.x) || face; P.head.yaw = 0.2; }
  // turnuva kazanma: kolları havaya
  const win = sc.ev.find((e) => e.id === 'zafer_zili' && t >= e.t && t < e.t + 2.2); const winners = sc.cfg.winners || [];
  if (win && winners.includes(who) && !(speakingL && speakingL.who === who)) { const k = Math.sin(tq * 9) * 0.15; P.arm = [{ a: -2.6 + k, e: 0.2 }, { a: 2.6 - k, e: 0.2 }]; P.head.emo = 'neutral'; P.head.mouth = 'A'; P.bob -= Math.abs(Math.sin(tq * 7)) * 14; }
  const h = sc.cfg.holds.find((q) => who === q.who && t >= q.t0 && t < q.t1); if (h && !moving) { P.arm[1] = { a: 1.05, e: 1.0, gem: h.g }; if (h.g === 'note' || h.g === 'kristal') P.head.ly = 0.3; }
  else if (h && moving) P.arm[1] = { ...P.arm[1], gem: h.g };
  const rc = sc.cfg.reach; if (rc && who === rc.who && t >= rc.t0 && t < rc.t1 && !moving) { const k = Math.abs(Math.sin(tq * 7)); P.arm = [{ a: 0.35 + 0.15 * k, e: 0.2 }, { a: 0.5 - 0.2 * k, e: 0.15 }]; P.lean = 0.32; P.head.ly = 0.55; P.hip = [{ a: 0.25, k: 0.9 }, { a: -0.15, k: 0.7 }]; P.bob = 26; }
  const fl = (sc.cfg.fallT || []).find(([w, a, d]) => w === who && t >= a && t < a + d); if (fl) { const q = (t - fl[1]) / fl[2], k = Math.sin(Math.min(1, q * 1.6) * Math.PI * 0.5) * (1 - sat((q - 0.6) / 0.4)); P.lean = -0.45 * k; P.arm = [{ a: -2.4 * k, e: 0.3 }, { a: 2.6 * k, e: 0.3 }]; P.hip = [{ a: 0.6 * k, k: 0.2 }, { a: -0.2 * k, k: 0.5 }]; P.bob = 30 * k; P.head.emo = 'surprised'; P.head.mouth = 'A'; }
  const dz = (sc.cfg.dozT || []).find(([w, a, b]) => w === who && t >= a && t < b); if (dz) { P.head.blink = true; P.head.ly = 0.5; P.head.tilt = 0.12 * Math.sin(tq * 0.8); P.bob += 3 * Math.sin(tq * 1.3); P.arm = [{ a: 0.08, e: 0.2 }, { a: -0.05, e: 0.2 }]; }
  if (speakingL && speakingL.who === who && sc.cfg.toCamS && sc.cfg.toCamS.has(speakingL.id)) { P.byaw = 0.15; P.head.yaw = 0.05; P.head.lx = 0; }
  return { P, face };
}
const trot = (ph, a = 0.5) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: s * a, fb: -Math.max(0, c) * 0.45 * a, ha: -s * a, hb: Math.max(0, -c) * 0.7 + 0.2, fa2: -s * a, fb2: -Math.max(0, -c) * 0.9 * a, ha2: s * a, hb2: Math.max(0, c) * 0.7 + 0.2 }; };
const gallop = (ph) => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU); return { fa: 1.1 * s, fb: -0.8 * Math.max(0, c), ha: -1.0 * s, hb: 0.9 * Math.max(0, -c) + 0.3, fa2: 1.1 * Math.sin(ph * TAU - 0.5), fb2: -0.8 * Math.max(0, Math.cos(ph * TAU - 0.5)), ha2: -1.0 * Math.sin(ph * TAU - 0.5), hb2: 0.9 * Math.max(0, -Math.cos(ph * TAU - 0.5)) + 0.3 }; };
const yEv = (sc, who, t, d = 1.8) => sc.ev.filter((e) => e.k === 'y' && e.who === who && t >= e.t && t < e.t + d).pop();
const hurtAt = (sc, who, t) => { for (const [w, t0, d] of (sc.cfg.hurtT || [])) if (w === who && t >= t0 && t < t0 + d) return 1 - (t - t0) / d; return 0; };
function frozenKozi(sc, t) { const c = sc.cfg; if (!c.ice || c.ice.noFreeze) return 0; const k = sc.ev.find((e) => e.k === 'y' && e.who === 'kozi' && e.id === 'guc'); const tEnd = k ? k.t + 0.9 : 1e9; return t > c.ice.t0 + 0.8 && t < tEnd ? 1 : 0; }
function beastPose(sc, a, t, tq) {
  const ev = yEv(sc, a.who, t); const m = ev ? ev.id : null, u = ev ? t - ev.t : 0; let y = -a.alt; const hurt = hurtAt(sc, a.who, t);
  const moving = Math.abs(a.v) > 12; const face = moving && !a.lock ? Math.sign(a.v) : a.face;
  if (a.who === 'kozi') {
    const P = { face, t: tq, flame: 0.55 + Math.sin(tq * 6) * 0.15, blink: blinkAt(tq, 1.3) ? 1 : 0, lx: 0.3, gait: trot(0, 0.05), tail: Math.sin(tq * 3) * 0.3 };
    if (moving) { const fast = Math.abs(a.v) > 300; P.gait = fast ? gallop(tq * 2.6) : trot(tq * 1.7, 0.45); y -= fast ? Math.abs(Math.sin(tq * 2.6 * TAU)) * 20 : Math.abs(Math.sin(tq * 1.7 * TAU)) * 5; P.flame = 1.0; } else P.bob = Math.sin(tq * 2.4 + 1) * 2;
    if (m === 'korku') { P.crouch = 0.8; P.flame = 0.25; P.tail = -0.4; P.pitch = 0.05; P.lx = -0.5; }
    if (m === 'saldiri_oncesi') { P.crouch = 0.65; P.angry = 1; P.brow = -2; P.flame = 1.3; P.mouth = 0.3 * Math.abs(Math.sin(tq * 14)); P.lx = 0.8; }
    if (m === 'guc') { P.flame = 2.0; P.mouth = 0.9; y -= Math.sin(sat(u / 0.8) * Math.PI) * 70; P.pitch = -0.12; P.gait = gallop(tq * 3); }
    if (m === 'mutlu') { y -= Math.abs(Math.sin(u * 7)) * 40 * (1 - u / 1.8); P.mouth = 0.5; P.tail = Math.sin(tq * 12) * 0.7; }
    if (m === 'heyecan') { y -= Math.abs(Math.sin(u * 5.5)) * 90 * (1 - u / 1.8); P.mouth = 0.7; P.flame = 1.4; }
    if (m === 'isim' || m === 'cagri') { P.mouth = 0.4 + 0.4 * Math.abs(Math.sin(tq * 9)); P.pitch = -0.1; P.tail = Math.sin(tq * 10) * 0.6; }
    if (frozenKozi(sc, t) && m !== 'guc') { P.crouch = 0.5; P.flame = 0.3; P.angry = 0.6; P.gait = trot(0, 0.02); P.tail = Math.sin(tq * 9) * 0.2; }
    const c = sc.cfg; let rot = 0;
    const hk = hurtAt(sc, 'kozi', t); if (hk > 0) { P.crouch = Math.max(P.crouch || 0, 0.85 * hk); P.pitch = -0.22 * hk; P.flame = 0.15; P.lx = -0.6; P.mouth = 0.4 * hk; P.tail = -0.5; }
    if (c.dimT && t >= c.dimT[0] && t < c.dimT[1]) { P.flame = Math.min(P.flame, 0.12); if (!moving) { P.crouch = Math.max(P.crouch || 0, 0.35); P.lx = -0.3; } }
    if (c.shyT && t >= c.shyT[0] && t < c.shyT[1] && !moving) { P.crouch = 0.55; P.lx = -0.7; P.tail = -0.4 + Math.sin(tq * 3) * 0.1; P.flame = 0.35; P.hx = -6; }
    if (c.dizzyT && t >= c.dizzyT[0] && t < c.dizzyT[1]) { P.crouch = 0.75; P.headTilt = Math.sin(tq * 6) * 0.3; P.mouth = 0.35; P.tail = Math.sin(tq * 8) * 0.5; P.blink = fract(tq * 0.8) > 0.5 ? 1 : 0; rot = Math.sin(tq * 5) * 0.14; }
    const sp = sc.ev.find((e) => e.k === 's' && e.id === 'donme' && t >= e.t - 0.05 && t < e.t + 0.85); if (sp) { const u2 = t - sp.t; P.face = (Math.floor(u2 / 0.07) % 2 ? -1 : 1) * face; y -= Math.sin(sat(u2 / 0.8) * Math.PI) * 46; P.gait = gallop(tq * 3); P.flame = 1.4; P.tail = Math.sin(tq * 24) * 0.9; P.crouch = 0.2; }
    const dg = c.digger === 'kozi' && sc.ev.find((e) => e.k === 's' && e.id === 'kazma' && t >= e.t && t < e.t + 1.7); if (dg && !moving) { P.crouch = 0.55; P.pitch = 0.22; P.gait = trot(tq * 4.5, 0.9); y += Math.abs(Math.sin(tq * 14)) * 6; P.tail = Math.sin(tq * 12) * 0.8; P.mouth = 0; }
    if (c.sleep && t >= c.sleepT && c.sleep[1].includes('kozi') && !moving) { P.blink = 1; P.crouch = 0.95; P.flame = 0.28 + 0.06 * Math.sin(tq * 1.5); P.tail = -0.7; P.bob = Math.sin(tq * 1.2) * 2.5; P.mouth = 0; P.lx = 0; P.pitch = 0.08; }
    return { P, y, kind: 'kozi', rot };
  }
  const P = { face, t: tq, blink: blinkAt(tq, a.who.length * 0.7) ? 1 : 0, mouth: 0, crouch: 0, atk: 0, hurt, fly: a.alt > 20 ? 1 : 0, lx: 0.3 };
  if (moving && a.alt < 20) { P.walk = tq * (Math.abs(a.v) > 300 ? 2.6 : 1.6); y -= Math.abs(Math.sin(P.walk * TAU)) * (Math.abs(a.v) > 300 ? 16 : 4); } else P.bob = Math.sin(tq * 2.4 + a.who.length) * 2;
  if (m === 'isim' || m === 'cagri' || m === 'mutlu') { P.mouth = 0.35 + 0.4 * Math.abs(Math.sin(tq * 9)); y -= m === 'mutlu' ? Math.abs(Math.sin(u * 7)) * 26 * (1 - u / 1.8) : 0; }
  if (m === 'saldiri_oncesi') { P.crouch = 0.7; P.atk = 0.35; P.mouth = 0.25 * Math.abs(Math.sin(tq * 14)); }
  if (m === 'korku') { P.crouch = 0.8; P.mouth = 0.3; }
  if (m === 'guc') { const ant = sat(u / 0.25), act = sat((u - 0.25) / 0.2), rec = sat((u - 1.2) / 0.4); P.crouch = 0.6 * ant * (1 - act); P.atk = Math.max(ant * 0.4, act) * (1 - rec); P.mouth = 0.9 * act * (1 - rec); }
  if (sc.cfg.slip === a.who) { const k = sc.ev.find((e) => e.id === 'kayma'); if (k && t > k.t - 0.1 && t < k.t + 1.6) { const q = sat((t - k.t + 0.1) / 0.5); P.tilt = -0.5 * Math.sin(q * Math.PI * 0.9); P.hurt = Math.max(P.hurt, 0.6); P.mouth = 0.6; } }
  if (hurt > 0) { P.mouth = Math.max(P.mouth, 0.5); P.crouch = Math.max(P.crouch, 0.3); }
  if (sc.cfg.sleep && t >= sc.cfg.sleepT && sc.cfg.sleep[1].includes(a.who) && !moving) { P.blink = 1; P.crouch = 0.8; P.mouth = 0; P.bob = Math.sin(tq * 1.2) * 2; }
  return { P, y, kind: a.who };
}
// ---------------- ÇİZİM ----------------
const toS = (x, y, cam) => [960 + (x - cam.cx) * cam.z, 540 + (y - cam.cy) * cam.z];
function drawActor(ctx, sc, a, t, tq, cam, speakingL, lastSpeaker, A) {
  const [sx, sy] = toS(a.x, FEET, cam); if (sx < -700 || sx > W + 700) return;
  const isB = BEASTS.has(a.who); const sw = (isB ? 110 : 80) * cam.z * (a.alt > 0 ? clamp(1 - a.alt / 600, 0.35, 1) : 1);
  ctx.fillStyle = `rgba(30,15,50,${a.alt > 0 ? 0.18 : 0.3})`; ell(ctx, sx, sy + 8 * cam.z, sw, sw * 0.2); ctx.fill();
  if (!isB) {
    let look = a.who === 'tug' && sc.cfg.ayaz ? CAST.tug_ayaz : CAST[a.who]; if (!look) return; const bl = sc.cfg.blueT && sc.cfg.blueT[a.who]; if (bl && t >= bl[0] && t < bl[1]) look = { ...look, pal: { ...look.pal, hand: '#3a7ae0', handSh: '#2450a8' } };
    const { P, face } = kidPose(sc, a, t, tq, speakingL, lastSpeaker, A); P.face = face;
    ctx.save(); ctx.translate(sx, sy); const s = SC * cam.z * (HEIGHT[a.who] || 1); ctx.scale(s, s); HAND.ok = false; drawKid(ctx, P, look); ctx.restore();
    if (HAND.ok && P.arm[1] && P.arm[1].gem === 'note' && sc.no === 2) glowBands(ctx, HAND.x, HAND.y, 26 * HAND.s, '170,90,240', 0.55 + 0.25 * Math.sin(t * 5), 3);
    if (HAND.ok && P.arm[1] && P.arm[1].gem === 'ediz') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, HAND.x, HAND.y, 44 * HAND.s, '80,240,220', 0.55 + 0.3 * Math.sin(t * 3.5), 4); ctx.restore(); sparkle(ctx, HAND.x, HAND.y, 44 * HAND.s, t); }
    if (HAND.ok && P.arm[1] && P.arm[1].gem === 'nisan') sparkle(ctx, HAND.x, HAND.y, 40 * HAND.s, t, 0.8);
    if (HAND.ok && P.arm[1] && P.arm[1].gem === 'kristal') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, HAND.x, HAND.y, 40 * HAND.s, '120,200,255', 0.6 + 0.25 * Math.sin(t * 4), 4); ctx.restore(); sparkle(ctx, HAND.x, HAND.y, 46 * HAND.s, t); }
    return;
  }
  const { P, y, kind, rot } = beastPose(sc, a, t, tq); const s = SC * cam.z * (BSC[kind] || 1) * (a.s || 1);
  ctx.save(); ctx.translate(sx, sy + y * cam.z); if (P.tilt && kind !== 'kozi') ctx.rotate(P.tilt * P.face); if (rot) ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 'kozi') drawKozi(ctx, P); else if (kind === 'bacali') drawBacali(ctx, { face: P.face, t: tq, bob: P.bob || 0, hit: P.hurt, angry: P.atk > 0.2 ? 1 : 0, squash: P.crouch * 0.6 }); else drawYaratik(ctx, kind, P);
  ctx.restore();
  // ağzında kristal (Közi)
  if (kind === 'kozi') { const kr = (sc.cfg.kristal || []).find((k) => k.mode === 'kozi' && t >= k.t0 && t < k.t1); if (kr) { const cr = (P.crouch || 0); drawCrystal(ctx, sx + P.face * 174 * s, sy + y * cam.z + (-138 + cr * 26) * s, 26 * s, t, 1); } }
  if (kind === 'kozi') { const ks = (sc.cfg.kristal || []).find((k) => k.mode === 'kese' && t >= k.t0 && t < k.t1); if (ks) drawKese(ctx, sx + P.face * 112 * s, sy + y * cam.z + (-96 + (P.crouch || 0) * 22) * s, s * 1.1, t); }
  // donmuş ayaklar (Közi)
  if (kind === 'kozi' && frozenKozi(sc, t)) { const k = sat((t - sc.cfg.ice.t0 - 0.8) / 0.3); ctx.save(); ctx.globalAlpha = 0.82 * k; part(ctx, [[sx - 120 * s, sy + 6 * cam.z], [sx - 110 * s, sy - 60 * s], [sx - 40 * s, sy - 92 * s], [sx + 50 * s, sy - 80 * s], [sx + 125 * s, sy - 50 * s], [sx + 120 * s, sy + 6 * cam.z]], { fill: '#c8f0ff', shade: '#8ad0f0', hi: '#f4feff', sd: [-1, -1], sw: 14 * s, hiw: 6 * s, lw: 2.6, line: '#5aa8d8' }); ctx.restore(); }
}
function drawEyes(ctx, x, y, s, a = 1, t = 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,6,20,.55)'; ell(ctx, x, y, 34 * s, 20 * s); ctx.fill(); const bl = fract(t / 2.7) > 0.94 ? 0.15 : 1; for (const d of [-1, 1]) { ctx.fillStyle = '#ffd23a'; ell(ctx, x + d * 13 * s, y, 8 * s, 5 * s * bl, d * 0.25); ctx.fill(); ctx.fillStyle = '#5a3a00'; ell(ctx, x + d * 13 * s, y, 2 * s, 4 * s * bl); ctx.fill(); } ctx.restore(); }
function titleText(ctx, txt, y, size, a = 1, sub = false, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = `900 ${size}px system-ui,sans-serif`; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.12; ctx.strokeStyle = INK; ctx.strokeText(txt, W / 2, y); if (col) ctx.fillStyle = col; else if (sub) ctx.fillStyle = '#fff'; else { const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#ff7a1c'); ctx.fillStyle = g; } ctx.fillText(txt, W / 2, y); ctx.restore(); }
// LOGO (3 sn): temiz harfler, alev/parçacık yok; yalnızca harflerin üstünden geçen tek ışık süpürmesi
function drawTitle(ctx, sc, t, tq) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1440'); g.addColorStop(0.6, '#3a2a6a'); g.addColorStop(1, '#5a3a5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W / 2, 470, 40, W / 2, 470, 760); rg.addColorStop(0, 'rgba(255,200,120,.35)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  const k = ease.out(sat(t / 0.45)); ctx.save(); ctx.translate(W / 2, 430); ctx.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k); ctx.translate(-W / 2, -430);
  titleText(ctx, 'TÜRKEMON', 470, 200, k); ctx.restore();
  // ışık süpürmesi (harflerin içinde kalır)
  const sw = sat((t - 0.5) / 0.9); if (sw > 0 && sw < 1) { const x = lerp(400, 1520, sw);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 120, 250, 240, 260); ctx.clip(); ctx.globalAlpha = 0.55 * Math.sin(sw * Math.PI); ctx.textAlign = 'center'; ctx.font = '900 200px system-ui,sans-serif'; ctx.fillStyle = '#fffbe8'; ctx.fillText('TÜRKEMON', W / 2, 470); ctx.restore(); }
  titleText(ctx, 'BÖLÜM 4: SARI GÖZLERİN PEŞİNDE', 590, 64, sat((t - 0.7) / 0.5), true);
  const kk = sat((t - 0.3) / 0.5);
  ctx.save(); ctx.globalAlpha = kk; ctx.translate(W / 2 - 330, 960); ctx.scale(0.62, 0.62); drawKozi(ctx, { face: 1, t: tq, flame: 1.0 + Math.sin(tq * 5) * 0.2, mouth: t > 1.0 && t < 1.8 ? 0.5 : 0, gait: trot(0, 0.05), tail: Math.sin(tq * 6) * 0.5 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = kk; ctx.translate(W / 2 + 330, 960); ctx.scale(0.6, 0.6); drawYaratik(ctx, 'damlu', { face: -1, t: tq, mouth: t > 1.6 && t < 2.4 ? 0.5 : 0, blink: blinkAt(tq, 2) ? 1 : 0 }); ctx.restore();
}
// ---------------- ETKİLER ----------------
const evOf = (sc, id) => sc.ev.find((e) => e.id === id);
function lavaEnd(sc, t, A) { const c = sc.cfg; return c.wall ? c.wall.x + 40 : A.kangalas ? A.kangalas.x + 80 : 1300; } // lav duvara kadar akar (duvar tam önünde yükselir)
function drawLava(ctx, sc, t, cam, A) { // Kıvrım: Lav Tüküren → zeminde ilerleyen lav şeridi; su gelince soğuyup taşa döner
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'kivrim' && x.id === 'guc'); if (!e || t < e.t + 0.3 || !A.kivrim) return;
  const st = evOf(sc, 'buhar'); const cool = st ? sat((t - st.t - 0.3) / 1.6) : 0; const x0 = A.kivrim.x - 70, x1 = lavaEnd(sc, t, A); const gd = sc.cfg.wall && sc.cfg.wall.t0 < 1e8 ? Math.max(0.9, sc.cfg.wall.t0 + 0.35 - e.t - 0.3) : 0.9; const grow = sat((t - e.t - 0.3) / gd);
  const xe = lerp(x0, x1, sc.cfg.wall ? grow : ease.out(grow)); const n = 18;
  for (let i = 0; i < n; i++) { const q = i / (n - 1), x = lerp(x0, xe, q); const [sx, sy] = toS(x, FEET + 4, cam); const r = (46 + 12 * Math.sin(i * 1.7 + t * 4)) * cam.z;
    ctx.fillStyle = cool > 0 ? `rgb(${lerp(255, 90, cool) | 0},${lerp(110, 80, cool) | 0},${lerp(30, 80, cool) | 0})` : '#ff7a1a'; ell(ctx, sx, sy, r, r * 0.26); ctx.fill();
    if (cool < 0.8) { ctx.fillStyle = `rgba(255,230,90,${0.8 * (1 - cool)})`; ell(ctx, sx + Math.sin(t * 5 + i) * 8 * cam.z, sy - 2 * cam.z, r * 0.45, r * 0.1); ctx.fill(); } }
  if (cool < 1) { const [hx, hy] = toS(xe, FEET, cam); glowBands(ctx, hx, hy - 10 * cam.z, 70 * cam.z, '255,140,40', 0.8 * (1 - cool), 3); }
  // ağızdan çıkan lav yayı (ilk an)
  const u = t - e.t; if (u > 0.2 && u < 1.1) { const p = sat((u - 0.2) / 0.5); for (let i = 0; i < 10; i++) { const q = sat(p - i * 0.06); const x = lerp(A.kivrim.x - 90, x0 - 260, q); const [sx, sy] = toS(x, FEET - 60 - Math.sin(q * Math.PI) * 120 + q * 60, cam); ctx.fillStyle = i % 2 ? '#ffb02a' : '#ff6a1a'; ell(ctx, sx, sy, (24 - i) * cam.z, (18 - i) * cam.z); ctx.fill(); } }
}
function drawWall(ctx, sc, t, cam) { // Kangalaş: Toprak Siper → yerden yükselen taş duvar; hücumla parçalanır
  const c = sc.cfg; if (!c.wall || t < c.wall.t0) return; const up = ease.out(sat((t - c.wall.t0) / 0.6)); const br = sat((t - c.wall.t1) / 0.5); if (br >= 1) { rocks(ctx, ...toS(c.wall.x, FEET - 60, cam), sat((t - c.wall.t1) / 1.2), 3); return; }
  const [sx, sy] = toS(c.wall.x, FEET + 6, cam); const s = cam.z * (c.wall.sc || 1), h = 250 * up;
  ctx.save(); if (br > 0) { ctx.globalAlpha = 1 - br; ctx.translate(Math.sin(t * 90) * 6 * s, 0); }
  const RK = [[-62, 0, 52, 44], [0, 0, 56, 48], [62, 0, 50, 42], [-34, 1, 50, 42], [30, 1, 54, 44], [-4, 2, 48, 40], [-48, 2, 36, 30], [44, 2, 34, 28]]; // [x, sıra, yarıçapX, yarıçapY]
  RK.forEach(([dx, row, rx, ry], i) => { const yb = sy - (row * 78 + ry) * s; const lift = sat(up * 3 - row * 0.9) ; if (lift <= 0) return; const yy = yb + (1 - lift) * 160 * s; const pts = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, j = 1 + 0.12 * Math.sin(i * 3.1 + k * 2.3); pts.push([sx + dx * s + Math.cos(a) * rx * j * s, yy + Math.sin(a) * ry * j * s]); }
    part(ctx, pts, { fill: i % 2 ? '#a87a52' : '#9a6e48', shade: '#6e4a2e', hi: '#cfa070', sd: [-1, -0.7], sw: 16 * s, hiw: 6 * s, lw: 3 }); });
  ctx.restore(); if (up < 1) rocks(ctx, sx, sy - 20 * s, up, 5);
}
function drawSteam(ctx, sc, t, cam) { const e = evOf(sc, 'buhar'); if (!e || !sc.cfg.steam) return; const u = t - e.t; if (u < 0 || u > 5.5) return; const c = sc.cfg; const cx = c.wall ? c.wall.x + 180 : 1600; const a = sat(u / 0.4) * sat((5.5 - u) / 1.5);
  for (let i = 0; i < 16; i++) { const q = fract(u * 0.22 + i * 0.0625); const [x, y] = toS(cx - 520 + (i * 151) % 1100 + Math.sin(t + i) * 30, FEET - 60 - q * 420, cam); ctx.fillStyle = `rgba(245,248,255,${0.62 * a * (1 - q * 0.6)})`; ell(ctx, x, y, (110 + q * 160) * cam.z, (70 + q * 90) * cam.z); ctx.fill(); } }
function drawWater(ctx, sc, t, cam, A) { // Damlu: Damla Şakır → su hücumu (lav üstüne)
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'damlu' && x.id === 'guc'); if (!e || !A.damlu) return; const u = t - e.t; if (u < 0.2 || u > 1.6) return; const D0 = A.damlu, tx = sc.cfg.wtx || (sc.cfg.wall ? sc.cfg.wall.x + 220 : D0.x + 700);
  for (let i = 0; i < 16; i++) { const q = sat((u - 0.2) / 0.7 - i * 0.045); if (q <= 0 || q >= 1) continue; const [x, y] = toS(lerp(D0.x + 60, tx, q), FEET - 120 - Math.sin(q * Math.PI) * 220 + Math.sin(i * 2.1) * 14, cam); ctx.fillStyle = i % 2 ? 'rgba(120,210,255,.92)' : 'rgba(220,245,255,.95)'; ell(ctx, x, y, (36 - i) * cam.z, (24 - i * 0.7) * cam.z); ctx.fill(); }
  if (u > 0.9) sparks(ctx, ...toS(tx, FEET - 30, cam), 18, sat((u - 0.9) / 0.7), 4, 220 * cam.z); }
function drawBark(ctx, sc, t, cam, A) { // Kangalaş: Bekçi Havlaması → ses dalgası halkaları + hücum hız çizgileri
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'kangalas' && x.id === 'guc'); if (!e || !A.kangalas) return; const u = t - e.t; if (u < 0 || u > 1.6) return; const K = A.kangalas;
  for (let i = 0; i < 4; i++) { const q = sat((u - i * 0.12) / 0.7); if (q <= 0 || q >= 1) continue; const [x, y] = toS(K.x + K.face * (120 + q * 380), FEET - 120, cam); ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 9 * cam.z * (1 - q); ctx.beginPath(); ctx.ellipse(x, y, (40 + q * 60) * cam.z, (90 + q * 140) * cam.z, 0, -1.2, 1.2); ctx.stroke(); ctx.restore(); }
  if (u > 0.35 && u < 1.2 && cam.type === 'duel') speedLines(ctx, W, H, t, K.face, 18); const hit = u - 0.95; if (hit > 0 && hit < 0.5) { const [x, y] = toS(K.x + K.face * 120, FEET - 120, cam); radialLines(ctx, x, y, W, H, t, `rgba(255,250,220,${0.7 * (1 - hit / 0.5)})`, 44); } }
function drawWind(ctx, sc, t, cam, A) { // Leyla: Göç Rüzgârı → kıvrımlı rüzgâr şeritleri hedefe
  for (const e of sc.ev.filter((x) => x.k === 'y' && x.who === 'leyla' && x.id === 'guc')) { const u = t - e.t; if (u < 0 || u > 1.6 || !A.leyla) continue; const L = A.leyla, tg = A.cakir || { x: L.x - 900, alt: 200 }; const a = sat(u / 0.2) * sat((1.6 - u) / 0.4);
    for (let i = 0; i < 9; i++) { const ph = fract(u * 1.4 + i / 9); const pts = []; for (let k = 0; k <= 10; k++) { const q = k / 10 * ph; const x = lerp(L.x - 60, tg.x - 120, q), yy = FEET - lerp(L.alt + 120, tg.alt + 110, q) + Math.sin(q * 12 + i * 2 + t * 6) * 26 + (i - 4) * 16; pts.push(toS(x, yy, cam)); } ctx.save(); ctx.globalAlpha = 0.7 * a; taper(ctx, pts, 7 * cam.z, i % 2 ? '#ffffff' : '#d8ecff'); ctx.restore(); }
    for (let i = 0; i < 7; i++) { const q = fract(u * 0.9 + i * 0.14); const [x, y] = toS(lerp(L.x, tg.x, q), FEET - lerp(L.alt + 160, tg.alt + 140, q) + Math.sin(i * 3 + t * 8) * 60, cam); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6 + i); ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`; ell(ctx, 0, 0, 12 * cam.z, 5 * cam.z); ctx.fill(); ctx.restore(); } } }
function drawLightning(ctx, sc, t, cam, A) { // Çakır: Çakım Dalışı → zikzak şimşek izi + çarpma parlaması
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'cakir' && x.id === 'guc'); if (!e || !A.cakir) return; const u = t - e.t; if (u < 0 || u > 1.4) return; const C = A.cakir;
  const pts = []; for (let k = 0; k <= 12; k++) { const q = k / 12, tt = e.t + q * Math.min(u, 0.7); const o = sc.cfg.bz.cakir; const x = posAt(o, tt), al = altAt(o, tt); pts.push(toS(x + (k % 2 ? 18 : -18), FEET - al - 110 + (k % 2 ? -22 : 22), cam)); }
  const a = 1 - sat((u - 0.8) / 0.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; taper(ctx, pts, 16 * cam.z, '#fff27a'); taper(ctx, pts, 6 * cam.z, '#ffffff'); ctx.restore();
  glowBands(ctx, ...toS(C.x, FEET - C.alt - 110, cam), 80 * cam.z, '255,240,120', a, 3);
  const hit = u - 0.7; if (hit > 0 && hit < 0.4 && A.leyla) { const [x, y] = toS(A.leyla.x, FEET - A.leyla.alt - 140, cam); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,250,200,${0.8 * (1 - hit / 0.4)})`; ell(ctx, x, y, 160 * cam.z, 160 * cam.z); ctx.fill(); ctx.restore(); radialLines(ctx, x, y, W, H, t, `rgba(255,250,200,${0.6 * (1 - hit / 0.4)})`, 40); } }
function iceSpikes(ctx, x0, xe, p, u, cam) { for (let i = 0; i < 9; i++) { const q = i / 8; if (q > p) break; const x = lerp(x0, xe, q); const hh = (60 + (i % 3) * 30) * (1 - sat((u - 0.9 - q * 0.3) / 0.5)); if (hh <= 2) continue; const [sx, sy] = toS(x, FEET + 6, cam);
    part(ctx, [[sx - 22 * cam.z, sy], [sx - 4 * cam.z, sy - hh * cam.z], [sx + 22 * cam.z, sy]], { fill: '#e2f8ff', shade: '#8ad0f0', sd: [-1, 0], sw: 6 * cam.z, lw: 2.2, line: '#4a90c0' }); } }
function drawIce(ctx, sc, t, cam, A) { // Bozkul: Kırağı Ulumu → zeminde ilerleyen buz dikenleri + buz pisti; Kıvılcım Dansı ile erir (su). Kaçılan ulumalar yalnız diken dalgasıdır.
  const c = sc.cfg; if (!c.ice || !A.bozkul) return; const B = A.bozkul, K = A.kozi; const o = c.bz && c.bz.kozi;
  c.ice.es.forEach((e, idx) => { if (idx === (c.ice.n || 0)) return; const u = t - e.t; if (u < 0 || u > 1.6) return; const tx = o ? posAt(o, e.t) : B.x - 700; const p = ease.out(sat((u - 0.15) / 0.7)); const x0 = B.x - 80;
    iceSpikes(ctx, x0, lerp(x0, tx - 220, p), p, u, cam); if (u < 0.8) { const [hx, hy] = toS(B.x - 120, FEET - 120, cam); for (let i = 0; i < 5; i++) ring(ctx, hx - i * 40 * cam.z, hy, (30 + i * 14) * cam.z, 5 * cam.z, '#c8f4ff', 1 - u / 0.8); } });
  if (t < c.ice.t0) return; const u = t - c.ice.t0; const tx = c.ice.tx !== undefined ? c.ice.tx : K ? K.x : B.x - 700; const melt = sat((t - c.ice.tm) / 1.2); const fa = c.ice.fade ? 1 - sat((u - c.ice.fade) / 1.2) : 1; if (fa <= 0) return;
  const p = ease.out(sat((u - 0.15) / 0.7)); const x0 = B.x - 80, xe = lerp(x0, tx - 140, p);
  const [ax, ay] = toS(Math.min(x0, xe), FEET + 6, cam), [bx] = toS(Math.max(x0, xe), FEET + 6, cam); ctx.save(); ctx.globalAlpha = 0.85 * fa; ctx.fillStyle = melt > 0 ? `rgb(${lerp(205, 110, melt) | 0},${lerp(240, 190, melt) | 0},255)` : '#cdf0ff'; ell(ctx, (ax + bx) / 2, ay, (bx - ax) / 2 + 40 * cam.z, 26 * cam.z); ctx.fill();
  ctx.globalAlpha = 0.9 * (1 - melt * 0.6) * fa; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * cam.z; for (let i = 0; i < 6; i++) { const x = lerp(ax, bx, (i + 0.5) / 6); ctx.beginPath(); ctx.moveTo(x - 40 * cam.z, ay - 6 * cam.z); ctx.lineTo(x + 30 * cam.z, ay + 4 * cam.z); ctx.stroke(); } ctx.restore();
  if (melt > 0) for (let i = 0; i < 6; i++) { const q = fract(t * 0.6 + i / 6); ring(ctx, lerp(ax, bx, (i + 0.5) / 6), ay, (14 + q * 40) * cam.z, 2 * cam.z, 'rgba(230,250,255,.8)', (1 - q) * melt); }
  if (u < 1.6) iceSpikes(ctx, x0, xe, p, u, cam);
  if (u < 0.8) { const [hx, hy] = toS(B.x - 120, FEET - 120, cam); for (let i = 0; i < 5; i++) ring(ctx, hx - i * 40 * cam.z, hy, (30 + i * 14) * cam.z, 5 * cam.z, '#c8f4ff', 1 - u / 0.8); }
}
function drawSparkDance(ctx, sc, t, cam, A) { // Közi: Kıvılcım Dansı → yere dönen kıvılcım halkası + zıplayan alevler
  if (sc.cfg.kuyruk) return drawFlameTail(ctx, sc, t, cam, A); if (sc.cfg.flameTo) return drawFlameTo(ctx, sc, t, cam, A);
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'kozi' && x.id === 'guc'); if (!e || !A.kozi) return; const u = t - e.t; if (u < 0 || u > 1.8) return; const K = A.kozi; const a = sat(u / 0.2) * sat((1.8 - u) / 0.5);
  for (let i = 0; i < 14; i++) { const ang = i / 14 * TAU + t * 5, r = (110 + 150 * sat(u / 0.6)) * cam.z; const [cx, cy] = toS(K.x, FEET, cam); const x = cx + Math.cos(ang) * r * 1.6, y = cy + Math.sin(ang) * r * 0.25; ctx.save(); ctx.globalAlpha = a; drawFlame(ctx, x, y, (110 + 30 * Math.sin(i * 1.7 + t * 9)) * cam.z, 34 * cam.z, Math.floor(t * 12) / 12, i, KOZI_ALEV); ctx.restore(); }
  sparks(ctx, ...toS(K.x, FEET - 40, cam), 30, sat(u / 1.2), 9, 380 * cam.z); glowBands(ctx, ...toS(K.x, FEET - 20, cam), 200 * cam.z, '255,150,50', 0.7 * a, 4); }
function drawConfetti(ctx, sc, t) { const e = evOf(sc, 'tezahurat'); if (!e) return; const u = t - e.t; if (u < 0 || u > 4) return; const cols = ['#ff5a3a', '#ffd23a', '#5ac8ff', '#ff8ad8', '#7ae07a', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x = ((i * 137) % W) + Math.sin(t * 2 + i) * 30, y = -40 + (u * (180 + (i % 7) * 40)) + ((i * 53) % 300) - 300; if (y > H) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.fillStyle = cols[i % 6]; ctx.globalAlpha = sat((4 - u) / 0.8); ctx.fillRect(-7, -4, 14, 8); ctx.restore(); } }
function drawBoard(ctx, sc, t, cam) { // ilan panosu (dünya koordinatı) + yazılar
  const b = sc.cfg.board; if (!b) return; const [x, y] = toS(b.x, FEET, cam); const s = cam.z;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-200, 200]) part(ctx, [[dx - 11, 6], [dx - 11, -400], [dx + 11, -400], [dx + 11, 6]], { fill: '#7a5030', shade: '#4a3018', sd: [-1, 0], sw: 6, lw: 3 });
  const box = (x0, y0, x1, y1, f, l, lw) => { ctx.fillStyle = f; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.strokeStyle = l; ctx.lineWidth = lw; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); };
  box(-240, -390, 240, -112, '#f2e6c8', '#5a3a20', 4); ctx.fillStyle = 'rgba(160,130,90,.25)'; ctx.fillRect(-236, -150, 472, 34); box(-258, -414, 258, -386, '#c84a3a', '#5a2018', 3);
  ctx.textAlign = 'center'; ctx.fillStyle = '#3a2418'; ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText(b.kind === 'harita' ? 'SARI GÖZLER' : 'İLK AHİT', 0, -350);
  if (b.kind === 'harita') drawMap(ctx, sc, t, b); else if (b.kind === 'ilan') { ctx.font = '800 26px system-ui,sans-serif'; ctx.fillText('TAKIM TURNUVASI', 0, -296); ctx.fillText('Her takım 5 kişi!', 0, -250); ctx.font = '700 22px system-ui,sans-serif'; ctx.fillText('Kayıt: Arena kapısı', 0, -200); ctx.fillText('Bugün öğlen', 0, -166); }
  else { ctx.font = '900 24px system-ui,sans-serif'; ctx.fillStyle = '#c0501a'; ctx.fillText('KÖZPINAR', -120, -306); ctx.fillStyle = '#2a7ab8'; ctx.fillText('AYAZ', 120, -306); ctx.font = '700 21px system-ui,sans-serif'; ctx.fillStyle = '#3a2418';
    ['Ediz', 'Ege', 'Deha', 'Karan', '. . . ?'].forEach((n, i) => ctx.fillText(n, -120, -276 + i * 30)); ['Mira', 'Pars', 'Baran', 'Liva'].forEach((n, i) => ctx.fillText(n, 120, -276 + i * 30));
    const hl = sat((t - sc.T('L:b3s04_ege4')) / 0.4); ctx.save(); ctx.fillStyle = '#7a1a10'; ctx.font = '900 22px system-ui,sans-serif'; ctx.fillText('TUĞ', 120, -156); if (hl > 0) { ctx.strokeStyle = `rgba(230,40,30,${hl})`; ctx.lineWidth = 4; ell(ctx, 120, -163, 46, 20); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(58,36,24,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(0, -140); ctx.stroke(); }
  ctx.restore();
}
// ---------------- BÖLÜM 3 UZUN SÜRÜM ETKİLERİ (kristal, Közlen hayali, topaç, ocak, dönüş, kazma, baş dönmesi, Alev Kuyruk) ----------------
function sparkle(ctx, x, y, r, t, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const q = fract(t * 0.7 + i * 0.21), ang = i * 2.4 + t; const px = x + Math.cos(ang) * r * (0.4 + q), py = y + Math.sin(ang) * r * (0.4 + q) - q * r * 0.5, k = (1 - q) * a, L = r * 0.22 * (1 - q * 0.5);
  ctx.strokeStyle = `rgba(220,245,255,${k})`; ctx.lineWidth = Math.max(1, r * 0.04); ctx.beginPath(); ctx.moveTo(px - L, py); ctx.lineTo(px + L, py); ctx.moveTo(px, py - L); ctx.lineTo(px, py + L); ctx.stroke(); } ctx.restore(); }
function drawCrystal(ctx, x, y, r, t, a = 1) { // Yıldız Tuzu: altıgen çift piramit, iç ışık + parıltı
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, x, y, r * 2.2, '120,200,255', 0.55 + 0.2 * Math.sin(t * 4), 4); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(0.18 * Math.sin(t * 1.3));
  const O = [[0, -r * 1.5], [r * 0.75, -r * 0.4], [r * 0.6, r * 0.7], [0, r * 1.15], [-r * 0.6, r * 0.7], [-r * 0.75, -r * 0.4]];
  part(ctx, O, { fill: '#86d0ff', shade: '#2a5ab8', hi: '#f0fbff', sd: [-1, -0.6], sw: r * 0.5, hiw: r * 0.2, lw: Math.max(1.6, r * 0.09), line: '#123a78' });
  ctx.strokeStyle = 'rgba(240,252,255,.75)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.lineTo(0, r * 1.15); ctx.moveTo(-r * 0.75, -r * 0.4); ctx.lineTo(r * 0.6, r * 0.7); ctx.stroke(); ctx.restore(); sparkle(ctx, x, y, r * 1.8, t, a); }
function drawKristalWorld(ctx, sc, t, cam) { // yere gömülü kristal: topraktan sızan ışık; örtülünce söner
  for (const k of (sc.cfg.kristal || [])) { if (k.mode !== 'ground' || t < k.t0 || t >= k.t1) continue; const sink = sat((t - k.t0) / 0.8); const cov = k.tc ? sat((t - k.tc - 0.3) / 1.3) : 0; const [x, y] = toS(k.x, FEET + 4, cam); const a = (1 - cov * 0.88);
    ctx.save(); ctx.fillStyle = '#5a4030'; ell(ctx, x, y, 46 * cam.z, 12 * cam.z); ctx.fill(); ctx.restore();
    if (sink < 1) drawCrystal(ctx, x, y - (1 - sink) * 40 * cam.z, 16 * cam.z, t, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, y, x, y - 260 * cam.z); g.addColorStop(0, `rgba(130,210,255,${0.55 * a})`); g.addColorStop(1, 'rgba(130,210,255,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 26 * cam.z, y); ctx.lineTo(x - 60 * cam.z, y - 260 * cam.z); ctx.lineTo(x + 60 * cam.z, y - 260 * cam.z); ctx.lineTo(x + 26 * cam.z, y); ctx.fill(); glowBands(ctx, x, y - 6 * cam.z, 60 * cam.z, '120,200,255', 0.7 * a * (0.8 + 0.2 * Math.sin(t * 3)), 3); ctx.restore(); if (a > 0.3) sparkle(ctx, x, y - 40 * cam.z, 50 * cam.z, t, a); } }
let VIS = null;
function drawVision(ctx, sc, t, cam) { // Közlen'in ışıktan silueti (hayal): büyük, alev yeleli, iki kuyruklu; beyaz-mavi-turuncu ışık
  const v = sc.cfg.vision; if (!v || t < v.t0 || t > v.t1) return; const a = sat((t - v.t0) / 0.6) * sat((v.t1 - t) / 0.6); if (a <= 0) return;
  if (!VIS) { VIS = document.createElement('canvas'); VIS.width = 900; VIS.height = 620; } const g = VIS.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 900, 620); g.globalCompositeOperation = 'source-over';
  const tq = Math.floor(t * 12) / 12; g.save(); g.translate(470, 560); g.scale(1.45, 1.45); drawKozi(g, { face: 1, t: tq, flame: 2.2, mouth: 0.25, gait: trot(0, 0.05), tail: Math.sin(tq * 3) * 0.4, pitch: -0.05 }); g.restore();
  g.save(); g.translate(470, 560); g.scale(1.45, 1.45); g.translate(-80, -112); g.rotate(-0.55); drawFlame(g, -150, -40, 120, 34, tq, 3, KOZI_ALEV); g.restore();
  for (let i = 0; i < 5; i++) drawFlame(g, 330 + i * 46, 300 - Math.sin(i * 0.8) * 30, 110 + 20 * Math.sin(tq * 6 + i), 30, tq, i + 7, KOZI_ALEV);
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.42; const gr = g.createLinearGradient(0, 60, 0, 600); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#bfe8ff'); gr.addColorStop(1, '#ffd0a0'); g.fillStyle = gr; g.fillRect(0, 0, 900, 620); g.globalAlpha = 1;
  const [x, y] = toS(v.x, FEET - v.h, cam); const s = cam.z * 0.62; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, x, y, 330 * s, '140,200,255', 0.3 * a, 5); ctx.restore(); ctx.save(); ctx.globalAlpha = 0.82 * a * (0.92 + 0.08 * Math.sin(t * 5)); ctx.drawImage(VIS, x - 470 * s, y - 330 * s, 900 * s, 620 * s); ctx.restore(); sparkle(ctx, x, y, 300 * s, t, a); }
function drawTopac(ctx, sc, t, cam) { // dönen topaç: üst disk + koni, dönen çizgiler, zeminde iz halkası, hafif yalpalama
  const tp = sc.cfg.topac; if (!tp || t < tp.t0 || t >= tp.t1) return; const [x, y] = toS(tp.x, FEET + 4, cam); const s = cam.z; const wob = 0.07 * Math.sin(t * 2.6);
  ctx.save(); ctx.strokeStyle = 'rgba(90,60,40,.35)'; ctx.lineWidth = 2 * s; ell(ctx, x, y + 2 * s, 34 * s, 8 * s); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob); part(ctx, [[-28 * s, -34 * s], [28 * s, -34 * s], [6 * s, -2 * s], [0, 2 * s], [-6 * s, -2 * s]], { fill: '#d85a3a', shade: '#9a3020', hi: '#ff9a6a', sd: [-1, 0], sw: 8 * s, hiw: 3 * s, lw: 2.4 });
  ctx.save(); ctx.beginPath(); ctx.moveTo(-28 * s, -34 * s); ctx.lineTo(28 * s, -34 * s); ctx.lineTo(0, 0); ctx.closePath(); ctx.clip(); for (let k = 0; k < 4; k++) { const ph = fract(t * 6 + k / 4); const xx = lerp(-34, 34, ph) * s; ctx.fillStyle = k % 2 ? 'rgba(255,220,90,.9)' : 'rgba(60,120,220,.85)'; ctx.fillRect(xx - 4 * s, -36 * s, 8 * s, 40 * s); } ctx.restore();
  ctx.fillStyle = '#f4d8a8'; ell(ctx, 0, -34 * s, 28 * s, 8 * s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(); ctx.fillStyle = '#7a4a2a'; ell(ctx, 0, -38 * s, 5 * s, 4 * s); ctx.fill(); ctx.restore();
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.ellipse(x, y - 18 * s, (40 + i * 10) * s, (12 + i * 3) * s, 0, t * 9 + i * 2, t * 9 + i * 2 + 1.2); ctx.stroke(); ctx.restore(); } }
function drawOcak(ctx, sc, t, cam) { // ocak: taş halka + alevler (köz modunda küçük)
  const o = sc.cfg.ocak; if (!o) return; const [x, y] = toS(o.x, FEET + 10, cam); const s = cam.z; const tq = Math.floor(t * 12) / 12;
  for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU; const px = x + Math.cos(ang) * 70 * s, py = y + Math.sin(ang) * 16 * s; if (Math.sin(ang) < 0) continue; } 
  for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU + 0.2; if (Math.sin(ang) > 0) continue; part(ctx, [[x + Math.cos(ang) * 70 * s - 16 * s, y + Math.sin(ang) * 16 * s], [x + Math.cos(ang) * 70 * s, y + Math.sin(ang) * 16 * s - 18 * s], [x + Math.cos(ang) * 70 * s + 16 * s, y + Math.sin(ang) * 16 * s]], { fill: '#8a8290', shade: '#5a5260', sd: [-1, -1], sw: 6 * s, lw: 2.2 }); }
  ctx.fillStyle = '#2a1a14'; ell(ctx, x, y, 60 * s, 13 * s); ctx.fill(); ctx.fillStyle = '#ff7a2a'; for (let i = 0; i < 6; i++) { ell(ctx, x - 40 * s + i * 16 * s, y - 2 * s, 9 * s, 4 * s); ctx.fill(); }
  const n = o.ember ? 2 : 4, hh = o.ember ? 40 : 120; for (let i = 0; i < n; i++) drawFlame(ctx, x - 30 * s + i * (60 / Math.max(1, n - 1)) * s, y - 4 * s, (hh + 26 * Math.sin(tq * 7 + i * 2)) * s, (o.ember ? 14 : 26) * s, tq, i, KOZI_ALEV);
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(...toS(o.x + Math.sin(i * 3.7) * 40, FEET - 10 - fract(t * 0.5 + i / 9) * 260, cam)); ctx.fillStyle = `rgba(255,190,90,${0.9 * (1 - fract(t * 0.5 + i / 9))})`; ell(ctx, 0, 0, 3 * s, 3 * s); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU + 0.2; if (Math.sin(ang) <= 0) continue; part(ctx, [[x + Math.cos(ang) * 70 * s - 16 * s, y + Math.sin(ang) * 16 * s + 4 * s], [x + Math.cos(ang) * 70 * s, y + Math.sin(ang) * 16 * s - 16 * s], [x + Math.cos(ang) * 70 * s + 16 * s, y + Math.sin(ang) * 16 * s + 4 * s]], { fill: '#9a92a0', shade: '#5a5260', sd: [-1, -1], sw: 6 * s, lw: 2.2 }); } }
function drawOcakLight(ctx, sc, t, cam) { const o = sc.cfg.ocak; if (!o) return; const [x, y] = toS(o.x, FEET - 60, cam); const R = (o.ember ? 380 : 620) * cam.z * (1 + 0.04 * Math.sin(t * 11) + 0.03 * Math.sin(t * 17));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 10, x, y, R); g.addColorStop(0, `rgba(255,150,60,${o.ember ? 0.22 : 0.34})`); g.addColorStop(0.5, `rgba(255,110,40,${o.ember ? 0.08 : 0.13})`); g.addColorStop(1, 'rgba(255,100,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function drawSpinFX(ctx, sc, t, cam, A) { // Topaç Kaçışı: Közi'nin etrafında dönen hava halkaları + toz
  if (!A.kozi) return; for (const e of sc.ev.filter((x) => x.k === 's' && x.id === 'donme')) { const u = t - e.t; if (u < 0 || u > 1.0) continue; const K = A.kozi; const [x, y] = toS(K.x, FEET - 60, cam); const a = sat(u / 0.1) * sat((1.0 - u) / 0.3);
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.strokeStyle = i % 2 ? '#ffe2a8' : '#ffffff'; ctx.lineWidth = (7 - i) * cam.z; ctx.beginPath(); ctx.ellipse(x, y - i * 22 * cam.z, (110 + i * 14) * cam.z, (30 + i * 4) * cam.z, 0, u * 22 + i * 1.5, u * 22 + i * 1.5 + 2.2); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 8; i++) { const q = sat(u / 0.9); const [dx, dy] = toS(K.x + Math.cos(i * 0.8) * (60 + q * 120), FEET - q * 30 * (i % 3), cam); ctx.fillStyle = `rgba(220,200,170,${0.55 * (1 - q)})`; ell(ctx, dx, dy, (16 + q * 26) * cam.z, (10 + q * 12) * cam.z); ctx.fill(); } } }
function drawDig(ctx, sc, t, cam, A) { // kazma: geriye sıçrayan toprak topakları
  for (const e of sc.ev.filter((x) => x.k === 's' && x.id === 'kazma')) { const u = t - e.t; if (u < 0 || u > 1.9) continue; let x0, dir;
    if (sc.cfg.digger === 'kozi' && A.kozi) { x0 = A.kozi.x - A.kozi.face * 70; dir = -A.kozi.face; } else { const k = (sc.cfg.kristal || [])[0]; if (!k) continue; x0 = k.x; dir = 1; }
    for (let i = 0; i < 14; i++) { const q = fract(u * 1.6 + i / 14); if (u + 0.3 > 1.9 && q > 0.6) continue; const xx = x0 + dir * q * (80 + (i % 4) * 30), yy = FEET - Math.sin(q * Math.PI) * (70 + (i % 3) * 30); const [px, py] = toS(xx, yy, cam);
      ctx.fillStyle = i % 2 ? '#6a4a30' : '#8a6a48'; ell(ctx, px, py, (7 + (i % 3) * 3) * cam.z, (6 + (i % 2) * 2) * cam.z); ctx.fill(); } } }
function drawDizzy(ctx, sc, t, cam, A) { const c = sc.cfg; if (!c.dizzyT || t < c.dizzyT[0] || t >= c.dizzyT[1] || !A.kozi) return; const K = A.kozi; const [x, y] = toS(K.x + K.face * 50, FEET - 175, cam); const a = sat((t - c.dizzyT[0]) / 0.2) * sat((c.dizzyT[1] - t) / 0.3);
  for (let i = 0; i < 4; i++) { const ang = t * 6 + i / 4 * TAU; const px = x + Math.cos(ang) * 70 * cam.z, py = y + Math.sin(ang) * 18 * cam.z; ctx.save(); ctx.globalAlpha = a; ctx.translate(px, py); ctx.rotate(t * 4 + i); ctx.fillStyle = '#ffe24a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = (k % 2 ? 6 : 14) * cam.z, q = k / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
function drawFlameTail(ctx, sc, t, cam, A) { // Alev Kuyruk: Közi'den Bozkul'a alev akışı; buz zırhında sönüp buhara döner
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'kozi' && x.id === 'guc'); if (!e || !A.kozi || !A.bozkul) return; const u = t - e.t; if (u < 0.15 || u > 1.9) return; const K = A.kozi, B = A.bozkul, tq = Math.floor(t * 12) / 12;
  const p = sat((u - 0.15) / 0.5), fade = 1 - sat((u - 1.0) / 0.5);
  for (let i = 0; i < 12; i++) { const q = i / 11 * p; const x = lerp(K.x + 90, B.x - 110, q); const [sx, sy] = toS(x, FEET - 90 - Math.sin(q * Math.PI) * 60, cam); ctx.save(); ctx.globalAlpha = fade * (0.5 + 0.5 * q); drawFlame(ctx, sx, sy + 30 * cam.z, (70 + 20 * Math.sin(i + t * 9)) * cam.z, 26 * cam.z, tq, i, KOZI_ALEV); ctx.restore(); }
  if (u > 0.6) { const k = sat((u - 0.6) / 1.2); for (let i = 0; i < 8; i++) { const [sx, sy] = toS(B.x - 110 + Math.sin(i * 2.1) * 40, FEET - 110 - k * 160 - i * 12, cam); ctx.fillStyle = `rgba(240,248,255,${0.6 * (1 - k)})`; ell(ctx, sx, sy, (40 + k * 60) * cam.z, (28 + k * 30) * cam.z); ctx.fill(); }
    const [hx, hy] = toS(B.x - 60, FEET - 110, cam); ring(ctx, hx, hy, (60 + k * 80) * cam.z, 6 * cam.z, '#c8f4ff', 1 - k); } }
// ---------------- KAPANIŞ KARTLARI (karakter CTA → yorum sorusu → tanıtım → yayın günü) ----------------
function banner(ctx, y, h, a, txt, sub, col = 'rgba(14,10,40,.78)') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, y, W, h); ctx.fillStyle = '#ffd23a'; ctx.fillRect(0, y, W, 6); ctx.restore(); titleText(ctx, txt, y + h * (sub ? 0.5 : 0.66), 54, a, true); if (sub) titleText(ctx, sub, y + h * 0.84, 38, a, true, '#ffd98a'); }
function endCard(ctx, sc, t) {
  const L = sc.L; const on = (id, d = 0) => L[id] ? sat((t - L[id].t - d) / 0.4) : 0;
  const cta = L.b4s13_ege1, de = L.b4s13_deha2, al = L.b4s13_alya1;
  if (cta && t >= cta.t - 0.1 && t < (de ? de.t : 1e9)) { banner(ctx, H - 210, 170, on('b4s13_ege1', 0.1), "Sence Tuğ'dan ne aldılar?", 'Tahminini yorumlara yaz!');
    const ab = sat((t - (cta.t + cta.dur * 0.62)) / 0.3); if (ab > 0) { ctx.save(); ctx.globalAlpha = ab; const bx = W - 360, by = 70; ctx.fillStyle = '#e8302a'; ctx.beginPath(); ctx.roundRect(bx, by, 300, 84, 42); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 40px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ABONE OL', bx + 150, by + 56); ctx.restore(); } }
  if (de && t >= de.t && t < (al ? al.t : 1e9)) { const a = on('b4s13_deha2', 0.1); banner(ctx, 40, 170, a, 'SONRAKİ BÖLÜMDE', "Tuğ'un sırrına bir adım daha...", 'rgba(20,10,30,.82)'); drawEyes(ctx, 1700, 125, 1.3, a, t); }
  if (al && t >= al.t) { const fin = al.t + al.dur + 0.4; banner(ctx, 40, 170, on('b4s13_alya1', 0.1) * (t < fin ? 1 : 0), 'YENİ BÖLÜMLER', 'HER CUMARTESİ VE PAZAR • 11:00');
    if (t >= fin) { const u = sat((t - fin) / 0.6); ctx.save(); ctx.fillStyle = `rgba(14,10,40,${0.9 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore(); titleText(ctx, 'TÜRKEMON', 300, 150, u); titleText(ctx, 'YENİ BÖLÜMLER', 470, 64, sat((t - fin - 0.3) / 0.5), true); titleText(ctx, 'HER CUMARTESİ VE PAZAR', 580, 74, sat((t - fin - 0.5) / 0.5), true, '#ffd98a'); titleText(ctx, 'SAAT 11:00', 690, 96, sat((t - fin - 0.7) / 0.5), false);
      const k = sat((t - fin - 0.8) / 0.6), tq = Math.floor(t * 12) / 12; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 - 420, 1010); ctx.scale(0.78, 0.78); drawKozi(ctx, { face: 1, t: tq, flame: 1.1, mouth: 0.3 + 0.3 * Math.sin(t * 8), gait: trot(0, 0.05), tail: Math.sin(t * 8) * 0.6 }); ctx.restore();
      ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 420, 1010); ctx.scale(0.8, 0.8); drawYaratik(ctx, 'damlu', { face: -1, t: tq, mouth: 0.3 + 0.3 * Math.sin(t * 7 + 1) }); ctx.restore(); } }
}
// ---------------- BÖLÜM 4 ETKİLERİ (sahnedeki gölge, kristal yolu, kese, sandık, Nazar Işığı, gölgeye Alev Kuyruk, duman, tabela, harita, not kartı, zaman kartı) ----------------
function golgeAt(sc, t) { const g = sc.cfg.golge; if (!g || t < g.t0 || t > g.t1 + 0.6) return null; const vis = sat((t - g.t0) / 1.0) * (1 - sat((t - g.t1) / 0.35)); return { x: posAt(g, t), y: FEET - g.h, a: vis, face: g.face || -1 }; }
function nazarHit(sc, t) { if (!sc.cfg.nazar) return 0; const e = sc.ev.find((x) => x.k === 'y' && x.who === 'nazarcik' && x.id === 'guc'); if (!e) return 0; const u = t - e.t - 0.5; return u > 0 && u < 1.4 ? 1 - u / 1.4 : 0; }
function drawGolge(ctx, sc, t, cam) { // sarı gözlü gölge: SIL siluet, sarı göz ışıltısı; elinde kristal; Nazar Işığı'nda sarsılır; dumanla kaybolur
  const g = sc.cfg.golge; if (!g) return;
  if (g.rock) { const rx0 = g.k ? g.k[0][1] + 70 : g.x; const [rx, ry] = toS(rx0, FEET + 4, cam); const w = 230 * cam.z, hh = g.h * cam.z;
    part(ctx, [[rx - w, ry], [rx - w * 0.82, ry - hh * 0.75], [rx - w * 0.45, ry - hh - 6 * cam.z], [rx + w * 0.35, ry - hh - 2 * cam.z], [rx + w * 0.8, ry - hh * 0.7], [rx + w, ry]], { fill: '#3a3550', shade: '#25223a', hi: '#5a557e', sd: [-1, -1], sw: 22 * cam.z, lw: 3 }); }
  const G0 = golgeAt(sc, t); if (!G0 || G0.a <= 0) return; const [x, y] = toS(G0.x, G0.y, cam); const rec = nazarHit(sc, t); const jx = rec * Math.sin(t * 60) * 8 * cam.z;
  const hold = (sc.cfg.kristal || []).find((k) => k.mode === 'golge' && t >= k.t0 && t < k.t1);
  ctx.save(); ctx.globalAlpha = G0.a * 0.95; ctx.translate(x + jx, y); const s = SC * cam.z * 0.8; ctx.scale(s, s); HAND.ok = false;
  drawKid(ctx, { face: G0.face, byaw: 0.3, lean: -0.18 * rec, head: { yaw: 0.25, emo: 'angry', mouth: 'closed' }, arm: [{ a: 0.2 + rec * 1.6, e: 1.4 - rec }, hold ? { a: 1.35, e: 0.5, gem: 'kristal' } : { a: 0.1, e: 1.4 }], hip: [{ a: 0, k: 0 }, { a: 0, k: 0 }] }, SIL); ctx.restore();
  if (hold && HAND.ok) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, HAND.x, HAND.y, 40 * HAND.s, '120,200,255', 0.6 + 0.25 * Math.sin(t * 4), 4); ctx.restore(); sparkle(ctx, HAND.x, HAND.y, 46 * HAND.s, t); }
  const h = SC * cam.z * 0.8; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, x + jx - G0.face * 10 * h, y - 410 * h, 70 * h, '255,210,60', 0.45 * G0.a * (0.8 + 0.2 * Math.sin(t * 3)), 3); ctx.restore();
}
function kristalPos(k, t) { const P = k.pk; if (t <= P[0][0]) return [P[0][1], P[0][2]]; for (let i = 0; i < P.length - 1; i++) if (t <= P[i + 1][0]) { const u = ease.io(sat((t - P[i][0]) / Math.max(1e-3, P[i + 1][0] - P[i][0]))); return [lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u)]; } const L = P[P.length - 1]; return [L[1], L[2]]; }
function kristalNow(sc, t) { const ks = sc.cfg.kristal || []; const p = ks.find((k) => k.mode === 'path' && t >= k.t0 && t < k.t1); if (p) return kristalPos(p, t);
  const G0 = golgeAt(sc, t); if (G0 && ks.find((k) => k.mode === 'golge' && t >= k.t0 && t < k.t1)) return [G0.x - G0.face * -40, G0.y - 150]; if (sc.cfg.sandik) return [sc.cfg.sandik.x, FEET - 110]; return [1500, FEET - 200]; }
function drawKristalPath(ctx, sc, t, cam) { for (const k of (sc.cfg.kristal || [])) { if (k.mode !== 'path' || t < k.t0 || t >= k.t1) continue; const [wx, wy] = kristalPos(k, t); const [x, y] = toS(wx, wy, cam); drawCrystal(ctx, x, y, 20 * cam.z, t, 1); sparkle(ctx, x, y, 50 * cam.z, t);
    for (let i = 1; i < 6; i++) { const [px, py] = kristalPos(k, t - i * 0.04); const [sx, sy] = toS(px, py, cam); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(140,210,255,${0.35 * (1 - i / 6)})`; ell(ctx, sx, sy, (16 - i * 2) * cam.z, (16 - i * 2) * cam.z); ctx.fill(); ctx.restore(); } } }
function drawKese(ctx, x, y, s, t) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, x, y - 6 * s, 34 * s, '120,200,255', 0.35 + 0.15 * Math.sin(t * 4), 3); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); part(ctx, [[-20, -14], [20, -14], [26, 18], [0, 28], [-26, 18]], { fill: '#b08050', shade: '#7a5430', sd: [-1, -1], sw: 8, lw: 3 });
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-22, -12); ctx.quadraticCurveTo(0, -34, 22, -12); ctx.stroke(); ctx.fillStyle = '#9ae0ff'; ell(ctx, 0, -14, 7, 4); ctx.fill(); ctx.restore(); }
function drawSandik(ctx, sc, t, cam) { // Pınar Sandığı: taş sandık, su motifi, menteşeli kapak; açıkken içindeki kristal parlar
  const b = sc.cfg.sandik; if (!b) return; const op = kfAt(b.k, t); const [x, y] = toS(b.x, FEET + 4, cam); const s = cam.z; const inside = (sc.cfg.kristal || []).find((k) => k.mode === 'sandik' && t >= k.t0 && t < k.t1);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  part(ctx, [[-92, 0], [-92, -96], [92, -96], [92, 0]], { fill: '#8a8aa0', shade: '#5a5a74', hi: '#b8b8cc', sd: [-1, -0.6], sw: 14, lw: 3.5 });
  ctx.strokeStyle = 'rgba(40,40,70,.45)'; ctx.lineWidth = 3; for (const dx of [-46, 46]) { ctx.beginPath(); ctx.moveTo(dx, -90); ctx.lineTo(dx, -6); ctx.stroke(); }
  ctx.strokeStyle = '#4ab0e0'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const xx = -70 + i * 7, yy = -48 + Math.sin(i * 0.9) * 6; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  if (inside && op > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, 0, -100, 130 * op, '120,200,255', 0.7 * op, 4); ctx.restore(); }
  ctx.save(); ctx.translate(-94, -96); ctx.rotate(-op * 1.75); part(ctx, [[0, 0], [0, -24], [188, -24], [188, 0]], { fill: '#9a9ab2', shade: '#6a6a84', hi: '#c8c8dc', sd: [-1, -1], sw: 10, lw: 3.5 }); ctx.restore();
  ctx.restore(); if (inside && op > 0.3) drawCrystal(ctx, x, y - 112 * s, 18 * s, t, sat((op - 0.3) / 0.4)); }
function drawNazar(ctx, sc, t, cam, A) { // Nazarcık: Nazar Işığı → toplanan mavi-beyaz ışık, gölgeye uzanan ışın, çarpma parlaması
  if (!sc.cfg.nazar || !A.nazarcik) return; const e = sc.ev.find((x) => x.k === 'y' && x.who === 'nazarcik' && x.id === 'guc'); if (!e) return; const u = t - e.t; if (u < 0 || u > 2.0) return; const G0 = golgeAt(sc, t); if (!G0) return; const N = A.nazarcik;
  const [nx, ny] = toS(N.x, FEET - N.alt - 90, cam), [gx, gy] = toS(G0.x, G0.y - 150, cam); const ch = sat(u / 0.35), fire = sat((u - 0.35) / 0.18), a = 1 - sat((u - 1.3) / 0.7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, nx, ny, (60 + 90 * ch) * cam.z, '150,210,255', 0.8 * a, 4);
  if (fire > 0) { ctx.globalAlpha = a; const ex = lerp(nx, gx, fire), ey = lerp(ny, gy, fire); taper(ctx, [[nx, ny], [lerp(nx, ex, 0.5), lerp(ny, ey, 0.5) - 20 * cam.z], [ex, ey]], 34 * cam.z, '#cfe8ff'); taper(ctx, [[nx, ny], [ex, ey]], 12 * cam.z, '#ffffff');
    if (fire >= 1) { ctx.globalAlpha = 1; glowBands(ctx, gx, gy, 280 * cam.z, '200,230,255', 0.9 * a, 5); } }
  ctx.restore(); if (fire >= 1 && a > 0.05) radialLines(ctx, gx, gy, W, H, t, `rgba(220,240,255,${0.6 * a})`, 40); }
function drawFlameTo(ctx, sc, t, cam, A) { // Alev Kuyruk gölgeye: alev akışı gölgeye varınca koyu dumana dönüşür (gölgeyi yakamaz)
  const e = sc.ev.find((x) => x.k === 'y' && x.who === 'kozi' && x.id === 'guc'); const G0 = golgeAt(sc, t); if (!e || !A.kozi || !G0) return; const u = t - e.t; if (u < 0.15 || u > 2.1) return; const K = A.kozi, tq = Math.floor(t * 12) / 12;
  const p = sat((u - 0.15) / 0.55), fade = 1 - sat((u - 1.1) / 0.5); const gx = G0.x + 30, gy = G0.y;
  for (let i = 0; i < 12; i++) { const q = i / 11 * p; const x = lerp(K.x + 90, gx, q), yy = lerp(FEET - 90, gy - 130, q) - Math.sin(q * Math.PI) * 80; const [sx, sy] = toS(x, yy, cam); ctx.save(); ctx.globalAlpha = fade * (0.5 + 0.5 * q) * (q > 0.85 ? 0.45 : 1); drawFlame(ctx, sx, sy + 30 * cam.z, (70 + 20 * Math.sin(i + t * 9)) * cam.z, 26 * cam.z, tq, i, KOZI_ALEV); ctx.restore(); }
  if (u > 0.7) { const k = sat((u - 0.7) / 1.2); for (let i = 0; i < 9; i++) { const [sx, sy] = toS(gx - 50 + Math.sin(i * 2.3) * 50, gy - 140 - k * 120 - i * 10, cam); ctx.fillStyle = `rgba(30,20,50,${0.6 * (1 - k)})`; ell(ctx, sx, sy, (36 + k * 50) * cam.z, (26 + k * 30) * cam.z); ctx.fill(); } } }
function drawSmoke(ctx, sc, t, cam) { // duman bombası / gölgenin kayboluşu
  for (const s of (sc.cfg.smoke || [])) { const u = t - s.t; if (u < 0 || u > 3.2) continue; const a = sat(u / 0.12) * (1 - sat((u - 1.6) / 1.6)); const q = sat(u / 1.2);
    for (let i = 0; i < 18; i++) { const ang = i * 2.39, r = (60 + 220 * q) * (0.6 + 0.4 * Math.sin(i * 1.7)); const [x, y] = toS(s.x + Math.cos(ang) * r, FEET - (s.y || 150) + Math.sin(ang) * r * 0.55 - u * 40, cam);
      const c = 140 + (i % 3) * 22; ctx.fillStyle = `rgba(${c},${c - 4},${c + 14},${0.85 * a})`; ell(ctx, x, y, (70 + q * 70) * cam.z, (55 + q * 50) * cam.z); ctx.fill(); }
    if (u < 0.25) { const [x, y] = toS(s.x, FEET - (s.y || 150), cam); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,200,${0.7 * (1 - u / 0.25)})`; ell(ctx, x, y, 200 * cam.z, 160 * cam.z); ctx.fill(); ctx.restore(); } } }
function drawSign(ctx, sc, t, cam) { const g = sc.cfg.sign; if (!g) return; const [x, y] = toS(g.x, FEET - 330, cam); ctx.save(); ctx.translate(x, y); ctx.scale(cam.z, cam.z); ctx.rotate(-0.04);
  ctx.fillStyle = '#5a2a6a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-110, -44, 220, 88, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd23a'; ctx.font = '900 54px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(g.text, 0, 19);
  ctx.fillStyle = '#ffd23a'; for (const dx of [-82, 82]) { ctx.save(); ctx.translate(dx, 0); ctx.rotate(t * 0.6); ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, q = k / 10 * TAU; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.restore(); }
const MAP = [[-160, -300], [-110, -210], [-60, -265], [-5, -175], [55, -300], [105, -235], [165, -185], [-185, -150], [20, -250], [145, -295], [-30, -135], [195, -255]];
function drawMap(ctx, sc, t, b) { // Deha'nın haritası: yol, pınar/arena/bahçe, sırayla yanan 12 sarı göz noktası; üç Yıldız Tuzu yeri halkayla
  ctx.strokeStyle = 'rgba(90,60,30,.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-220, -140); ctx.bezierCurveTo(-120, -270, 40, -120, 220, -310); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#6ab0e0'; ell(ctx, -150, -290, 34, 18); ctx.fill(); ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 4; ell(ctx, 120, -200, 40, 22); ctx.stroke(); ctx.fillStyle = '#7ab060'; ctx.fillRect(10, -318, 50, 30);
  ctx.font = '700 16px system-ui,sans-serif'; ctx.fillStyle = '#3a2418'; ctx.fillText('Pınar', -150, -262); ctx.fillText('Arena', 120, -168); ctx.fillText('Bahçe', 35, -276);
  const n = Math.floor(12 * sat((t - b.d0) / Math.max(0.1, b.d1 - b.d0)) + 1e-6); const hl = sat((t - b.hlT) / 0.4);
  MAP.slice(0, n).forEach(([x, y]) => { ctx.fillStyle = '#d8301a'; ell(ctx, x, y, 10, 10); ctx.fill(); ctx.fillStyle = '#ffd23a'; ell(ctx, x - 3.5, y - 1, 2.6, 1.8); ctx.fill(); ell(ctx, x + 3.5, y - 1, 2.6, 1.8); ctx.fill(); });
  if (hl > 0) { ctx.strokeStyle = `rgba(230,40,30,${hl})`; ctx.lineWidth = 4; for (const [x, y] of [[-150, -290], [120, -200], [35, -303]]) { ell(ctx, x, y, 54, 34); ctx.stroke(); } }
  ctx.fillStyle = '#3a2418'; ctx.font = '900 22px system-ui,sans-serif'; ctx.fillText(`${n} / 12`, 185, -128); }
function drawNoteCard(ctx, sc, t) { const n = sc.cfg.noteCard; if (!n || t < n.t0 || t > n.t1) return; const a = sat((t - n.t0) / 0.3) * sat((n.t1 - t) / 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,6,20,.45)'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.rotate(-0.03); ctx.fillStyle = '#9a5ad8'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-430, -250, 860, 500, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efe4fb'; ctx.beginPath(); ctx.roundRect(-400, -220, 800, 440, 10); ctx.fill(); ctx.textAlign = 'center'; ctx.fillStyle = '#3a1a5a';
  n.text.forEach((s, i) => { ctx.font = `${i === n.text.length - 1 ? 'italic 700 56' : '800 70'}px system-ui,sans-serif`; ctx.fillText(s, 0, -80 + i * 110); }); ctx.fillStyle = '#7a2ab8'; ell(ctx, 330, 170, 36, 36); ctx.fill(); ctx.restore(); }
// ---- ANI sahneleri: taş yığını (altında yavru), yuvarlanan kaya, Nazarcık ışığı, yağmur, anı filtresi
const PILE = [[-62, 0, 48, 40, 0], [0, 0, 54, 44, 1], [62, 0, 46, 40, 1], [-32, 1, 44, 36, 0], [32, 1, 46, 38, 1], [0, 2, 40, 34, 1]];
function drawPile(ctx, sc, t, cam) { const p = sc.cfg.pile; if (!p) return; const [sx, sy] = toS(p.x, FEET + 6, cam); const s = cam.z;
  PILE.forEach(([dx, row, rx, ry, g], i) => { const u = sat((t - p.ot[g]) / 0.55); if (u >= 1) return; const dir = g === 0 ? -1 : 1;
    const ox = dx * s + dir * 260 * u * s, oy = -(row * 66 + ry) * s - 220 * Math.sin(u * Math.PI * 0.8) * s + 120 * u * u * s;
    ctx.save(); ctx.globalAlpha = 1 - u * u; const pts = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + u * 3 * dir, j = 1 + 0.12 * Math.sin(i * 3.1 + k * 2.3); pts.push([sx + ox + Math.cos(a) * rx * j * s, sy + oy + Math.sin(a) * ry * j * s]); }
    part(ctx, pts, { fill: i % 2 ? '#8e7a66' : '#7e6a58', shade: '#544436', hi: '#b6a088', sd: [-1, -0.7], sw: 14 * s, hiw: 5 * s, lw: 3 }); ctx.restore(); }); }
function drawBoulder(ctx, sc, t, cam) { const b = sc.cfg.boulder; if (!b) return; const t0 = b.k[0][0], t1 = b.k[b.k.length - 1][0]; if (t < t0) return; const s = cam.z;
  if (t >= t1) { const u = (t - t1) / 1.2; if (u < 1) rocks(ctx, ...toS(b.k[b.k.length - 1][1], FEET - 60, cam), u, 7); return; }
  const x = kfAt(b.k, t, ease.lin); const [sx, sy] = toS(x, FEET - b.r, cam); const rot = -(x - b.k[0][1]) / b.r; const r = b.r * s;
  ctx.save(); ctx.translate(sx, sy + Math.abs(Math.sin(rot * 1.3)) * -8 * s); ctx.rotate(rot); const pts = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, j = 1 + 0.1 * Math.sin(k * 2.7); pts.push([Math.cos(a) * r * j, Math.sin(a) * r * j]); }
  part(ctx, pts, { fill: '#857060', shade: '#4e3e32', hi: '#b09a84', sd: [-1, -0.7], sw: 22 * s, hiw: 7 * s, lw: 3.4 }); ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(120,100,80,.35)'; ell(ctx, sx + (40 + i * 34) * s, FEET * 0 + toS(0, FEET - 8, cam)[1] - i * 6 * s, (18 - i * 3) * s, (10 - i * 2) * s); ctx.fill(); } }
function drawLamp(ctx, sc, t, cam, A) { const l = sc.cfg.lamp; if (!l || t < l.t0 || t > l.t1 || !A[l.who]) return; const a = sat((t - l.t0) / 0.6) * sat((l.t1 - t) / 0.6); const n = A[l.who];
  const [x, y] = toS(n.x, FEET - n.alt - 40, cam); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; glowBands(ctx, x, y, 300 * cam.z, '190,225,255', 0.32 + 0.06 * Math.sin(t * 5), 5);
  const g = ctx.createLinearGradient(x, y, x, y + 420 * cam.z); g.addColorStop(0, 'rgba(190,225,255,.22)'); g.addColorStop(1, 'rgba(190,225,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30 * cam.z, y); ctx.lineTo(x + 30 * cam.z, y); ctx.lineTo(x + 230 * cam.z, y + 420 * cam.z); ctx.lineTo(x - 230 * cam.z, y + 420 * cam.z); ctx.closePath(); ctx.fill(); ctx.restore(); }
function drawRain(ctx, sc, t) { if (!sc.cfg.rain) return; ctx.save(); ctx.strokeStyle = 'rgba(210,220,255,.38)'; ctx.lineWidth = 2.2; ctx.beginPath();
  for (let i = 0; i < 170; i++) { const x0 = (i * 173.3) % (W + 300) - 150, sp = 1500 + (i % 5) * 160, y = fract(i * 0.137 + t * sp / H) * (H + 80) - 40, x = x0 + (y - 0) * -0.22; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 40); } ctx.stroke(); ctx.restore(); }
function flashFX(ctx) { // anı filtresi: solgun + sıcak + yumuşak açık kenar
  ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.5)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,196,120,.6)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  const vg = ctx.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(255,240,215,0)'); vg.addColorStop(0.7, 'rgba(255,236,205,.18)'); vg.addColorStop(1, 'rgba(255,232,196,.62)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function drawCard(ctx, sc, t) { // zaman kartı (seslendirilir): gece göğü, hilal, yazı
  const k = sat((t - 0.2) / 0.8); if (sc.cfg.ani) { const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 1100); g.addColorStop(0, '#3a2a1a'); g.addColorStop(1, '#0c0805'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const x = (i * 397) % W, y = fract(i * 0.31 - t * 0.04) * H; ctx.fillStyle = `rgba(255,220,170,${(0.12 + 0.1 * Math.sin(t * 1.5 + i)) * k})`; ell(ctx, x, y, 4 + (i % 3), 4 + (i % 3)); ctx.fill(); }
    titleText(ctx, sc.cfg.card, H / 2 + 30, 96, sat((t - 0.3) / 0.6), true); return; }
  ctx.fillStyle = '#05040c'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = (i * 397) % W, y = (i * 211) % (H * 0.62); ctx.fillStyle = `rgba(255,255,255,${(0.3 + 0.3 * Math.sin(t * 2 + i)) * k})`; ctx.fillRect(x, y, 3, 3); }
  ctx.save(); ctx.globalAlpha = k; ctx.globalCompositeOperation = 'lighter'; glowBands(ctx, W / 2 + 420, 290, 170, '200,210,255', 0.35, 4); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#e8ecff'; ell(ctx, W / 2 + 420, 290, 70, 70); ctx.fill(); ctx.fillStyle = '#05040c'; ell(ctx, W / 2 + 452, 274, 64, 64); ctx.fill(); ctx.restore();
  titleText(ctx, sc.cfg.card, H / 2 + 80, 96, sat((t - 0.3) / 0.6), true); }
// ---------------- ANA ÇİZİM ----------------
export function drawFrame(ctx, T) {
  const sc = D.scenes.find((s) => T >= s.start && T < s.start + s.dur) || D.scenes[D.scenes.length - 1]; const tr = T - sc.start; const c = sc.cfg;
  const t = c.freeze ? Math.min(tr, c.freezeT) : tr; const tq = Math.floor(t * 12 + 1e-6) / 12;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (c.title) { drawTitle(ctx, sc, t, tq); ctx.restore(); return fades(ctx, sc, tr); }
  if (c.card) { drawCard(ctx, sc, t); ctx.restore(); return fades(ctx, sc, tr); }
  const A = actorsAt(sc, t); const cam = camAt(sc, t, A); const S = SET[c.set];
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot); const ov = 1 + Math.abs(cam.rot) * 3; ctx.scale(ov, ov); ctx.translate(-W / 2, -H / 2);
  const shk = sc.ev.find((e) => (e.id === 'patlama' || e.id === 'darbe' || e.id === 'toprak_siper' || e.id === 'buz_catlama' || (e.k === 'y' && e.who === 'kangalas' && e.id === 'guc')) && t >= e.t && t < e.t + 0.5); if (shk) { const k = 1 - (t - shk.t) / 0.5; ctx.translate(Math.sin(t * 97) * 12 * k, Math.cos(t * 83) * 8 * k); }
  const camX = cam.cx - 960, camY = cam.cy - 780 + 240 / cam.z; setInk(clamp(2.4 / cam.z, 0.42, 1)); bgDOF(ctx, (g) => S.draw(g, camX + XOFF, camY, cam.z, t), cam.z);
  if (c.eyes && t >= c.eyesT[0] && t < c.eyesT[1]) { const [x, y] = toS(c.eyes[0], FEET - c.eyes[1], cam); drawEyes(ctx, x, y, 0.55 * cam.z, 0.9, t); }
  drawGolge(ctx, sc, t, cam); drawBoard(ctx, sc, t, cam); drawSign(ctx, sc, t, cam); drawSandik(ctx, sc, t, cam); drawOcak(ctx, sc, t, cam); drawKristalWorld(ctx, sc, t, cam); drawTopac(ctx, sc, t, cam);
  drawIce(ctx, sc, t, cam, A); drawLava(ctx, sc, t, cam, A);
  const spk = sc.lines.find((l) => t >= l.t && t <= l.t + l.dur); const prev = sc.lines.filter((l) => l.t + l.dur < t).pop(); const lastSpeaker = prev ? prev.who : null;
  const order = Object.values(A).sort((a, b) => (BEASTS.has(a.who) ? 1 : 0) + (a.alt > 0 ? 1 : 0) - (BEASTS.has(b.who) ? 1 : 0) - (b.alt > 0 ? 1 : 0));
  for (const a of order) drawActor(ctx, sc, a, t, tq, cam, spk, lastSpeaker, A);
  drawPile(ctx, sc, t, cam); drawBoulder(ctx, sc, t, cam); drawWall(ctx, sc, t, cam); drawLamp(ctx, sc, t, cam, A); drawWater(ctx, sc, t, cam, A); drawBark(ctx, sc, t, cam, A); drawWind(ctx, sc, t, cam, A); drawLightning(ctx, sc, t, cam, A); drawSparkDance(ctx, sc, t, cam, A); drawSteam(ctx, sc, t, cam); drawSpinFX(ctx, sc, t, cam, A); drawDig(ctx, sc, t, cam, A); drawDizzy(ctx, sc, t, cam, A); drawOcakLight(ctx, sc, t, cam); drawVision(ctx, sc, t, cam); drawNazar(ctx, sc, t, cam, A); drawKristalPath(ctx, sc, t, cam); drawSmoke(ctx, sc, t, cam);
  ctx.restore();
  S.drawFore(ctx, camX + XOFF, camY, cam.z);
  if (S.tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = S.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  drawRain(ctx, sc, t); if (c.dark) { ctx.save(); ctx.fillStyle = 'rgba(20,14,50,.32)'; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  postFX(ctx, { night: /aksam|gece/.test(c.set) }); setInk(1); if (c.flash) flashFX(ctx);
  drawConfetti(ctx, sc, t);
  // donma karesi + "Bir gün önce..."
  if (c.freeze && tr >= c.freezeT) { const u = tr - c.freezeT; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${sat(u / 0.15) * 0.85})`; ctx.fillRect(0, 0, W, H); ctx.restore(); if (u < 0.18) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - u / 0.18)})`; ctx.fillRect(0, 0, W, H); }
    ctx.save(); const vg = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (tr >= c.blackT) { ctx.fillStyle = `rgba(0,0,0,${sat((tr - c.blackT) / 0.4)})`; ctx.fillRect(0, 0, W, H); titleText(ctx, c.ending24, H / 2 + 20, 84, sat((tr - c.blackT - 0.1) / 0.5), true); } }
  drawNoteCard(ctx, sc, t);
  if (c.end) endCard(ctx, sc, t);
  fades(ctx, sc, tr);
}
function fades(ctx, sc, t) { let a = 0; if (sc.no !== 1 && sc.no !== 0) a = Math.max(a, 1 - t / 0.35); if (sc.no !== 0 && !sc.cfg.end) a = Math.max(a, (t - (sc.dur - 0.3)) / 0.3); if (sc.cfg.end) a = Math.max(a, (t - (sc.dur - 0.6)) / 0.6); if (sc.no === 0) a = Math.max(a, 1 - t / 0.4); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); } }
export const total = () => D.total;
export const _veri = () => D; // hata ayıklama: sahne/çekim planı
