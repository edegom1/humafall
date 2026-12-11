// BACALI — vahşi toprak/kaya cücesi (peri bacası şapkalı). Önden/3-4. Parçalı kaya plakaları, kısa kalın uzuvlar.
import { part, taper, ell, lerp } from './anime.js';
import { tube, joint } from './alp.js';
export const BP = { rock: '#c79a72', rockSh: '#9a6d4c', rockHi: '#e6bd96', hat: '#e26a3c', hatSh: '#a8421e', hatHi: '#ff9a62', band: '#ffd24a', dark: '#6a4630', eye: '#2a1a14' };
const S = BP, sd = [-1, -1.1];
export function drawBacali(ctx, P = {}) {
  const f = P.face ?? -1, bob = P.bob ?? 0, t = P.t ?? 0, sq = P.squash ?? 0, hit = P.hit ?? 0, ang = P.angry ?? 0;
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, bob); ctx.translate((hit ? Math.sin(t * 90) * 4 * hit : 0), 0); ctx.scale(1 + sq * 0.12, 1 - sq * 0.12);
  // bacaklar
  for (const dx of [-22, 22]) { tube(ctx, [dx, -52], [dx, -10], 17, 15, S.rock, S.rockSh, 1.05, { sw: 6 }); part(ctx, [[dx - 22, -8], [dx + 22, -8], [dx + 24, 4], [dx - 24, 4]], { fill: S.dark, shade: '#46301f', sd, sw: 4, lw: 3 }); }
  // kollar (arka)
  const arm = (side, a) => { const sh = [side * 50, -118], el = [sh[0] + side * 22 + Math.sin(a) * 6, sh[1] + 34], wr = [el[0] + side * 12 + Math.sin(a) * 28, el[1] + 28 - a * 10]; tube(ctx, sh, el, 15, 13, S.rock, S.rockSh, 1.05, { sw: 5 }); tube(ctx, el, wr, 13, 11, S.rock, S.rockSh, 1.05, { sw: 5 }); ell(ctx, wr[0], wr[1] + 4, 14, 13); ctx.fillStyle = S.rock; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#241a38'; ctx.stroke(); for (const k of [-5, 0, 5]) taper(ctx, [[wr[0] + k, wr[1] + 8], [wr[0] + k, wr[1] + 15]], 1.8); };
  arm(-1, P.armA ?? 0.3);
  // gövde (kaya)
  part(ctx, [[-52, -52], [-60, -92], [-46, -138], [0, -150], [46, -138], [60, -92], [52, -52], [0, -40]], { fill: S.rock, shade: S.rockSh, hi: S.rockHi, sd, sw: 11, hiw: 5, lw: 3.6 });
  // kaya plakaları ve çatlaklar
  part(ctx, [[-30, -60], [-4, -70], [-6, -50]], { fill: S.rockSh, lw: 2 }); part(ctx, [[14, -96], [38, -104], [34, -80], [20, -76]], { fill: S.rockHi, lw: 2.4 });
  taper(ctx, [[-36, -120], [-24, -104], [-30, -88], [-18, -74]], 2.6, '#6a4630'); taper(ctx, [[26, -62], [34, -76], [28, -86]], 2.4, '#6a4630');
  for (const [x, y] of [[-34, -76], [28, -122], [-10, -52]]) { part(ctx, [[x - 8, y], [x - 2, y - 8], [x + 8, y - 2], [x + 6, y + 6], [x - 4, y + 7]], { fill: '#d7ad86', shade: S.rockSh, sd, sw: 3, lw: 2.2 }); }
  arm(1, P.armB ?? -0.3);
  // kafa
  ctx.save(); ctx.translate(0, -176); ctx.rotate(P.tilt ?? 0);
  part(ctx, [[-50, 6], [-52, -22], [-34, -50], [0, -58], [34, -50], [52, -22], [50, 6], [30, 30], [0, 36], [-30, 30]], { fill: S.rock, shade: S.rockSh, hi: S.rockHi, sd, sw: 10, hiw: 5, lw: 3.6 });
  for (const dx of [-1, 1]) { const x = dx * 17, bl = P.blink ?? 0, h = 17 * (1 - bl * 0.9); part(ctx, [[x - 11, -2], [x, -2 - h], [x + 11, -2], [x, 14]], { fill: '#fff', lw: 2.6 }); ell(ctx, x + dx * 1, 2, 7, h * 0.6); ctx.fillStyle = '#4a2a18'; ctx.fill(); ell(ctx, x + dx * 1, 2, 3.8, h * 0.34); ctx.fillStyle = S.eye; ctx.fill(); ell(ctx, x - 2, -4, 2.8, 2.8); ctx.fillStyle = '#fff'; ctx.fill(); taper(ctx, [[x - 14 * dx, -22 - (ang ? dx * -6 * ang : 0)], [x, -26], [x + 14 * dx, -22 + (ang ? dx * -8 * ang : 0)]].map(([a, b]) => [a, b]), 4.2, S.dark); }
  ell(ctx, 0, 14, 5, 3.6); ctx.fillStyle = '#7a4a32'; ctx.fill();
  const mo = P.mouth ?? 0; if (mo > 0.1) part(ctx, [[-12, 22], [0, 20], [12, 22], [8, 30 + mo * 8], [0, 32 + mo * 8], [-8, 30 + mo * 8]], { fill: '#6a1f2a', lw: 2.4 }); else taper(ctx, [[-12, 24], [0, 28], [12, 24]], 3);
  // şapka (peri bacası): geniş kenar + konik uzun gövde + bant
  part(ctx, [[-66, -44], [-30, -58], [0, -62], [30, -58], [66, -44], [30, -50], [0, -52], [-30, -50]], { fill: S.hat, shade: S.hatSh, sd, sw: 6, lw: 3.4 });
  part(ctx, [[-36, -52], [-26, -120], [-12, -176], [0, -200], [12, -176], [26, -120], [36, -52]], { fill: S.hat, shade: S.hatSh, hi: S.hatHi, sd, sw: 12, hiw: 5, lw: 3.6 });
  part(ctx, [[-35, -62], [35, -62], [34, -76], [-34, -76]], { fill: S.band, shade: '#d9a420', sd, sw: 4, lw: 2.8 });
  taper(ctx, [[-18, -130], [-12, -150], [-8, -170]], 2.4, S.hatSh);
  ctx.restore(); ctx.restore();
}
