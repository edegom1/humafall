// Işık ön ayarları. dir: odak noktasından ışığa yön vektörü; dist: uzaklık.
// Koridorda pencere ışığı -z yönünden (pencere) gelir.
const WARM = 0xffe9cf, COOL = 0xdce8ff, TUNG = 0xffd9a6;
export const LIGHTS = {
  // pencereye (koridor sonuna) doğru bakan yüz: pencere ışığı önden vurur
  corridorFront: { hemi: [0xe9f0ff, 0x8a8f86, 0.85], key: { color: COOL, i: 2.6, dir: [0.25, 0.35, -1], dist: 9 }, fill: { color: WARM, i: 0.55, dir: [-0.5, 0.4, 0.8], dist: 8 }, rim: { color: 0xbcd4ff, i: 0.7, dir: [-0.4, 0.7, 0.9], dist: 8 }, lamps: [{ pos: { rel: 'rifat', p: [0.0, 2.7, 0.0] }, color: 0xfff0d8, i: 5, dist: 7 }], env: 0.35, exposure: 0.85, bloom: 0.22, shafts: true, grade: { lift: [0.01, 0.02, 0.03], gain: [1.03, 1.0, 0.96], sat: 1.08 }, vignette: 0.4, fog: [0xcfd6da, 22, 70] },
  // koridorun girişinden pencere yönüne bakış (kontrajur)
  corridorBack: { hemi: [0xdbe5f2, 0x7c7f78, 0.85], key: { color: 0xfff1de, i: 1.5, dir: [-0.3, 0.6, 0.9], dist: 9 }, fill: { color: WARM, i: 0.6, dir: [0.4, 0.3, 0.9], dist: 8 }, rim: { color: 0xe8f0ff, i: 3.2, dir: [0.1, 0.5, -1], dist: 8 }, lamps: [{ pos: { rel: 'rifat', p: [0.0, 2.6, 2.4] }, color: 0xfff0d8, i: 7, dist: 8 }, { pos: [0, 2.9, -6], color: 0xfff0d8, i: 5, dist: 8 }], env: 0.38, exposure: 0.9, bloom: 0.28, shafts: true, grade: { lift: [0.01, 0.02, 0.03], gain: [1.03, 1.0, 0.96], sat: 1.08 }, vignette: 0.42, fog: [0xcfd6da, 24, 70] },
  lobby: { hemi: [0xeaf1ff, 0x9b978c, 0.9], key: { color: 0xfff6ea, i: 1.5, dir: [0.4, 0.8, 0.8], dist: 9 }, fill: { color: COOL, i: 0.55, dir: [-0.6, 0.3, 0.7], dist: 8 }, rim: { color: 0xcfe0ff, i: 1.0, dir: [0.5, 0.6, -0.8], dist: 8 }, lamps: [{ pos: [-0.8, 2.9, 3.0], color: 0xfff4e4, i: 6, dist: 8 }, { pos: [0.5, 2.9, 5.5], color: 0xfff4e4, i: 4, dist: 8 }], env: 0.38, exposure: 0.85, bloom: 0.18, grade: { lift: [0.01, 0.015, 0.025], gain: [1.02, 1.0, 0.98], sat: 1.06 }, vignette: 0.38, fog: [0xd8dbde, 40, 100] },
  // dışarısı: kapalı sonbahar günü
  outside: { hemi: [0xd9e4f0, 0x8d8372, 1.0], key: { color: 0xffe9cc, i: 2.0, dir: [-0.6, 0.8, 0.7], dist: 12 }, fill: { color: COOL, i: 0.6, dir: [0.7, 0.3, 0.6], dist: 10 }, rim: { color: 0xffe2b8, i: 1.4, dir: [0.6, 0.5, -0.7], dist: 10 }, lamps: [], env: 0.45, exposure: 0.9, bloom: 0.18, sky: true, grade: { lift: [0.01, 0.015, 0.025], gain: [1.03, 1.0, 0.95], sat: 1.1 }, vignette: 0.4, fog: [0xe6e1d6, 28, 90] },
  // kıssa kartı arkaplanı için koyu
  dark: { hemi: [0x223344, 0x111111, 0.2], key: { color: 0xffffff, i: 0, dir: [0, 1, 1] }, fill: { color: 0xffffff, i: 0, dir: [0, 1, 1] }, rim: { color: 0xffffff, i: 0, dir: [0, 1, 1] }, lamps: [], env: 0.1, exposure: 1, bloom: 0, vignette: 0.5, shadow: false },
};
