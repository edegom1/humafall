// KÖZİ — ateş tilkisi (yavru). Yan/3-4 görünüş, +x'e bakar. Dört bacaklı anatomi (ön: omuz-dirsek-bilek, arka: kalça-diz-topuk), 3 katman alevli kuyruk.
import { part, taper, pathOf, ell, lerp, clamp, TAU, INK, glowBands } from './anime.js';
import { tube, joint } from './alp.js';
export const KP = { fur: '#ff8d2e', furSh: '#d9531a', furHi: '#ffb867', cream: '#fff0cf', creamSh: '#f0cfa0', sock: '#6e3320', sockSh: '#4a2014', ear: '#7a3018', iris: '#e8402a', irisDk: '#7a1e12', irisLt: '#ffb040', flame: '#ffd23a', flameO: '#ff7a1c', flameR: '#e8341a' };
let S = KP; const sd = [-1, -1.1];
export const BOZKUL_P = { fur: '#9aaec8', furSh: '#6a7e9e', furHi: '#d6e4f4', cream: '#f4f8ff', creamSh: '#c8d4e8', sock: '#3e4c66', sockSh: '#28334a', ear: '#3e4c66', iris: '#3ad0ff', irisDk: '#1a5a8a', irisLt: '#c8f4ff', flame: '#c8f4ff', flameO: '#7ad8ff', flameR: '#3a8ad0' };
// Damlu (Bölüm 2): su kedisi — aynı dört bacaklı gövde, kısa kulak (earK), su rengi 'alevler' = su yüzgeçleri/damlalar
export const DAMLU_P = { fur: '#5ab4e8', furSh: '#2f7fc0', furHi: '#a8e2ff', cream: '#e8f8ff', creamSh: '#b4dcf0', sock: '#2a6aa8', sockSh: '#1a4a80', ear: '#1e5a96', iris: '#1aa0e0', irisDk: '#0a4a7a', irisLt: '#9ff0ff', flame: '#e8fbff', flameO: '#8adcff', flameR: '#3aa0e8', earK: 0.62, whisk: true };
// ALEV KÖZİ (Bölüm 2 dönüşümü): koyu kor kızılı kürk, altın gözler, beyaz-sarı alevler; P.mane ile sırtta alev yelesi
export const KOZI_ALEV = { ...KP, fur: '#ff5a1a', furSh: '#c0280e', furHi: '#ffb24a', cream: '#fff3c4', creamSh: '#f2c88a', sock: '#3a1010', sockSh: '#220808', ear: '#5a1408', iris: '#ffc21a', irisDk: '#a03a00', irisLt: '#fff6a0', flame: '#fff27a', flameO: '#ff9a1c', flameR: '#ff3a1a' };
export const KOZI_AK = { ...KP, fur: '#fff6e0', furSh: '#ffd9a0', furHi: '#ffffff', cream: '#ffffff', creamSh: '#fff0d0', sock: '#ffe8c0', sockSh: '#ffd090', ear: '#ffd090', iris: '#ffffff', irisDk: '#ffd080', irisLt: '#ffffff', flame: '#ffffff', flameO: '#fff2b0', flameR: '#ffd060' };
export const KOZI_KIZGIN = { ...KP, iris: '#ff2a2a', irisDk: '#5a0000', irisLt: '#ff9a7a' };
function flame(ctx, x, y, h, w, t, ph = 0, layers = 3) { // sert kenarlı alev dilimi (anime)
  const cols = [S.flameR, S.flameO, S.flame, '#fff6c8'];
  for (let i = 0; i < layers; i++) { const k = 1 - i * 0.26, sw = Math.sin(t * 9 + ph + i) * w * 0.25; const pts = [[x - w * k, y], [x - w * 0.55 * k + sw * 0.3, y - h * 0.45 * k], [x + sw, y - h * k], [x + w * 0.45 * k + sw * 0.4, y - h * 0.5 * k], [x + w * k, y], [x, y + 3]]; part(ctx, pts, { fill: cols[i], lw: i === 0 ? 2.6 : 0 }); }
}
export function drawFlame(ctx, x, y, h, w, t, ph = 0, pal = KP) { const o = S; S = pal; flame(ctx, x, y, h, w, t, ph); S = o; }
function leg(ctx, root, a, b, c, len1, len2, hind, shade) { // a: üst açı, b: alt, c: pençe
  const j1 = [root[0] + Math.sin(a) * len1, root[1] + Math.cos(a) * len1], j2 = [j1[0] + Math.sin(a + b) * len2, j1[1] + Math.cos(a + b) * len2];
  tube(ctx, root, j1, hind ? 20 : 15, 11, S.fur, S.furSh, hind ? 1.12 : 1.02, { sw: 5 }); tube(ctx, j1, j2, 10.5, 7.5, S.sock, S.sockSh, 1, { sw: 3 });
  ctx.save(); ctx.translate(j2[0], j2[1] + 2); ctx.rotate(-(a + b) * 0.2 + c); part(ctx, [[-9, -6], [8, -7], [20, 2], [18, 9], [-9, 9]], { fill: S.sock, shade: S.sockSh, sd, sw: 4, lw: 2.8 }); for (const x of [8, 13]) taper(ctx, [[x, 3], [x + 1, 8]], 1.6, '#2a0f08'); ctx.restore(); joint(ctx, j1, 8.5, hind ? S.fur : S.sock); return j2;
}
export function drawKozi(ctx, P = {}) {
  S = P.pal || KP;
  const f = P.face ?? 1, bob = P.bob ?? 0, t = P.t ?? 0, crouch = P.crouch ?? 0, pitch = P.pitch ?? 0, g = P.gait || { fa: 0.1, fb: 0.1, ha: -0.1, hb: 0.1, fa2: -0.1, fb2: 0.1, ha2: 0.1, hb2: 0.1 };
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, bob + crouch * 18); ctx.rotate(pitch);
  const sway = P.tail ?? Math.sin(t * 3) * 0.2, fl = P.flame ?? 0.5;
  // ---- KUYRUK (en arkada): 3 katman, uç alevli
  ctx.save(); ctx.translate(-80, -112); ctx.rotate(-0.95 + sway * 0.35);
  const tailPts = (sc, dy) => [[0, 8 * sc + dy], [-40 * sc, -6 * sc + dy - 10 * sway], [-96 * sc, -46 * sc + dy - 14 * sway], [-150 * sc, -70 * sc + dy - 18 * sway], [-176 * sc, -50 * sc + dy - 6 * sway], [-150 * sc, -26 * sc + dy], [-100 * sc, -4 * sc + dy + 8], [-44 * sc, 22 * sc + dy], [-4, 20 * sc + dy]];
  part(ctx, tailPts(1, 0), { fill: S.fur, shade: S.furSh, hi: S.furHi, sd, sw: 10, hiw: 5, lw: 3.2 });
  part(ctx, [[-96, -40], [-150, -64], [-176, -50], [-150, -28], [-104, -8], [-82, -24]], { fill: S.cream, shade: S.creamSh, sd, sw: 6, lw: 0 }); // krem uç
  flame(ctx, -176, -50, 56 + fl * 40, 22, t, 0); flame(ctx, -160, -62, 42 + fl * 30, 15, t, 2); flame(ctx, -152, -36, 36 + fl * 24, 14, t, 4);
  ctx.restore();
  // alev yelesi (sırt boyunca, gövdenin arkasında)
  if (P.mane > 0) { const m = P.mane; [[-70, 0], [-42, 1.3], [-14, 2.6], [14, 3.9], [44, 5.2], [70, 6.5]].forEach(([x, ph], i) => flame(ctx, x, -132 + Math.abs(x) * 0.06, (46 + 30 * Math.sin(i * 1.7) ** 2) * m * (0.8 + fl * 0.4), 17 * m, t, ph)); }
  const hipR = [-62, -92 + crouch * 14], shR = [56, -96 + crouch * 14];
  // uzak bacaklar
  leg(ctx, [hipR[0] + 12, hipR[1]], g.ha2, g.hb2, 0, 52, 52, true); leg(ctx, [shR[0] - 14, shR[1]], g.fa2, g.fb2, 0, 46, 46, false);
  // ---- GÖVDE
  part(ctx, [[-88, -108], [-62, -138], [-12, -146], [44, -140], [86, -122], [96, -88], [74, -58], [24, -48], [-36, -52], [-84, -74]], { fill: S.fur, shade: S.furSh, hi: S.furHi, sd, sw: 12, hiw: 5, lw: 3.6 });
  part(ctx, [[96, -92], [88, -62], [50, -50], [10, -50], [0, -66], [38, -74], [76, -84]], { fill: S.cream, shade: S.creamSh, sd, sw: 6, lw: 2.8 }); // göğüs/karın
  // göğüs tüyü (sivri)
  part(ctx, [[96, -92], [112, -76], [96, -72], [104, -58], [86, -64], [80, -50], [76, -66]], { fill: S.cream, shade: S.creamSh, sd, sw: 4, lw: 2.6 });
  // sırt tüy desenleri (parça gölgeleri)
  for (const x of [-30, 0, 30]) taper(ctx, [[x, -143], [x + 8, -128], [x + 4, -116]], 3, S.furSh);
  // arka but (kalça) hacmi
  part(ctx, [[-86, -104], [-56, -120], [-30, -96], [-44, -62], [-80, -70]], { fill: S.fur, shade: S.furSh, hi: S.furHi, sd, sw: 9, hiw: 4, lw: 2.8 });
  // yakın bacaklar
  leg(ctx, hipR, g.ha, g.hb, 0, 52, 52, true); leg(ctx, shR, g.fa, g.fb, 0, 46, 46, false);
  // ---- BAŞ (3/4): origin = baş merkezi
  ctx.save(); ctx.translate(104 + (P.hx ?? 0), -154 + crouch * 10 + (P.hy ?? 0)); ctx.rotate(P.headTilt ?? 0); ctx.scale(1.12, 1.12);
  // uzak kulak
  const ea = P.ear ?? 0; const ear = (dx, sc, col, inner) => { ctx.save(); ctx.translate(dx, -38); ctx.rotate(-0.25 + ea); part(ctx, [[-18, 6], [-30, -62 * sc], [-6, -92 * sc], [16, -48 * sc], [18, 4]], { fill: col, shade: S.furSh, hi: col === S.fur ? S.furHi : null, sd, sw: 7, hiw: 4, lw: 3.2 }); if (inner) part(ctx, [[-12, 0], [-18, -50 * sc], [-4, -68 * sc], [8, -38 * sc], [10, 0]], { fill: S.cream, shade: S.creamSh, sd, sw: 4, lw: 0 }); part(ctx, [[-30, -62 * sc], [-6, -92 * sc], [-2, -76 * sc], [-24, -56 * sc]], { fill: S.ear, lw: 0 }); ctx.restore(); };
  ear(-22, 0.88 * (S.earK || 1), S.furSh, false);
  // yanak tüyleri (arkada)
  part(ctx, [[-30, 14], [-62, 24], [-44, 30], [-66, 42], [-36, 40], [-20, 34]], { fill: S.cream, shade: S.creamSh, sd, sw: 5, lw: 2.8 });
  // kafatası + ağız çıkıntısı
  const open = P.mouth ?? 0;
  if (open > 0.05) part(ctx, [[30, 18], [66, 20 + open * 16], [58, 28 + open * 20], [22, 32 + open * 8]], { fill: '#7a1f2e', lw: 2.8 }); // alt çene (açık)
  part(ctx, [[-34, -8], [-28, -40], [0, -54], [30, -46], [46, -24], [76, -8], [82, 6], [72, 16 + open * 4], [24, 22], [-14, 30], [-34, 14]], { fill: S.fur, shade: S.furSh, hi: S.furHi, sd, sw: 9, hiw: 5, lw: 3.4 });
  part(ctx, [[34, 8], [72, 8], [78, 6], [72, 16 + open * 4], [24, 22]], { fill: S.cream, shade: S.creamSh, sd, sw: 4, lw: 0 }); // ağız altı krem
  if (open > 0.05) { part(ctx, [[30, 18], [66, 17], [60, 24 + open * 14], [24, 30 + open * 8]], { fill: '#7a1f2e', lw: 0 }); ell(ctx, 50, 24 + open * 12, 12, 5 + open * 4); ctx.fillStyle = '#ff7f95'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(58, 18); ctx.lineTo(62, 18 + 5 + open * 2); ctx.lineTo(66, 18); ctx.fill(); }
  // burun
  part(ctx, [[74, -4], [84, -2], [86, 6], [78, 8], [72, 4]], { fill: '#2a1822', lw: 2.4 }); ell(ctx, 78, -1, 2.4, 1.6); ctx.fillStyle = '#fff'; ctx.fill();
  taper(ctx, [[74, 9], [66, 19], [52, 20 + open * 4]], 2.4); // ağız çizgisi
  if (S.whisk) for (const [dy, dx] of [[-2, 34], [6, 38], [14, 32]]) taper(ctx, [[70, 6 + dy * 0.3], [70 + dx * 0.6, 2 + dy], [70 + dx, dy * 1.4]], 1.6, '#123a66');
  // GÖZ (iri anime gözü, 3/4)
  const bl = P.blink ?? 0, eh = 21 * (1 - bl * 0.94), ex = 28, ey = -8;
  if (eh > 3) { const E = [[ex - 15, ey], [ex - 9, ey - eh * 0.8], [ex + 4, ey - eh], [ex + 14, ey - eh * 0.7], [ex + 17, ey], [ex + 12, ey + eh * 0.85], [ex + 2, ey + eh], [ex - 10, ey + eh * 0.8]]; ctx.save(); pathOf(ctx, E, true); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); const lx = (P.lx ?? 0.25) * 4, ly = (P.ly ?? 0) * 3; ell(ctx, ex + 3 + lx, ey + 1 + ly, 12, eh * 1.02); ctx.fillStyle = S.iris; ctx.fill(); ctx.save(); ell(ctx, ex + 3 + lx, ey + 1 + ly, 12, eh * 1.02); ctx.clip(); ell(ctx, ex + 3 + lx, ey + eh * 0.55 + ly, 13, eh * 0.55); ctx.fillStyle = S.irisLt; ctx.fill(); ell(ctx, ex + 3 + lx, ey - eh * 0.55 + ly, 14, eh * 0.55); ctx.fillStyle = S.irisDk; ctx.fill(); ctx.restore(); ell(ctx, ex + 4 + lx, ey + 1 + ly, 5.2, eh * 0.5); ctx.fillStyle = '#1a0a10'; ctx.fill(); ell(ctx, ex - 1 + lx, ey - eh * 0.36 + ly, 4.6, eh * 0.3); ctx.fillStyle = '#fff'; ctx.fill(); ell(ctx, ex + 8 + lx, ey + eh * 0.42 + ly, 2.2, 2.2); ctx.fill(); ctx.restore(); taper(ctx, [[ex - 17, ey + 2], [ex - 6, ey - eh * 0.95], [ex + 8, ey - eh * 1.05], [ex + 18, ey - eh * 0.55], [ex + 24, ey - eh * 0.2]], 6.2); taper(ctx, [[ex - 8, ey + eh * 0.9], [ex + 4, ey + eh * 1.03], [ex + 14, ey + eh * 0.7]], 1.8); } else taper(ctx, [[ex - 14, ey + 2], [ex + 2, ey + 5], [ex + 18, ey]], 5);
  taper(ctx, [[ex - 10, ey - 30 - (P.brow ?? 0)], [ex + 4, ey - 34 - (P.brow ?? 0)], [ex + 18, ey - 28 - (P.brow ?? 0) + (P.angry ?? 0) * 6]], 3.6, S.ear);
  // alın alev tacı
  flame(ctx, 8, -52, 28 + fl * 22, 9, t, 1); flame(ctx, 22, -48, 22 + fl * 16, 7, t, 3); flame(ctx, -6, -48, 20 + fl * 14, 7, t, 5);
  // yakın kulak (önde)
  ear(4, S.earK || 1, S.fur, true);
  // yakın yanak tüyleri
  part(ctx, [[-6, 20], [-34, 36], [-14, 38], [-30, 54], [4, 40]], { fill: S.cream, shade: S.creamSh, sd, sw: 4, lw: 2.8 });
  ctx.restore(); ctx.restore();
}
