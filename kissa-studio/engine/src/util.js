// Ortak yardımcılar: easing, rastgelelik, interpolasyon ve zaman çizgisi parçaları.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const EASE = {
  linear: (u) => u,
  inOut: (u) => smooth(u),
  in: (u) => u * u,
  out: (u) => 1 - (1 - u) * (1 - u),
  soft: (u) => { u = clamp(u); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; },
  hold: (u) => (u >= 1 ? 1 : 0),
};
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Anahtar kareli iz (track).
// İki kip: 'arrive' (t anında değere VARIŞ: önceki anahtardan buraya interpolasyon) ve
//          'start'  (t anında değere GEÇİŞ BAŞLAR, d saniyede biter; öncesinde önceki değer korunur).
export class Track {
  constructor() { this.keys = []; this._dirty = true; }
  key(t, v, ease = 'inOut', mode = 'arrive', d = 0.4) {
    if (ease === 'hold') { mode = 'start'; d = 0.001; ease = 'linear'; }
    this.keys.push({ t, v, e: ease, m: mode, d }); this._dirty = true; return this;
  }
  _prep() {
    this.keys.sort((a, b) => a.t - b.t || 0); let prev = null, prevEnd = -1e9;
    for (const k of this.keys) {
      if (k.m === 'start') { k.tb = k.t; k.te = k.t + k.d; } else { k.tb = prev ? Math.min(prevEnd, k.t - 1e-4) : k.t - 1e-4; k.te = k.t; }
      k.from = prev ? prev.v : k.v; prev = k; prevEnd = k.te;
    }
    this._dirty = false;
  }
  // segment: {a, b, u} — a ve b ham değerler (çözümlenebilir), u: 0..1 yumuşatılmış ilerleme
  seg(t) {
    if (this._dirty) this._prep(); const K = this.keys; if (!K.length) return null;
    let cur = null; for (const k of K) { if (k.tb <= t) cur = k; else break; }
    if (!cur) return { a: K[0].v, b: K[0].v, u: 0 };
    if (t >= cur.te) return { a: cur.v, b: cur.v, u: 1 };
    const u = (EASE[cur.e] || EASE.inOut)((t - cur.tb) / Math.max(1e-6, cur.te - cur.tb));
    return { a: cur.from, b: cur.v, u };
  }
  eval(t, resolve) { const s = this.seg(t); if (!s) return undefined; const a = resolve ? resolve(s.a) : s.a, b = resolve ? resolve(s.b) : s.b; return s.u >= 1 ? b : s.u <= 0 ? a : mix(a, b, s.u); }
}
export function mix(a, b, u) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, u);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => lerp(x, b[i], u));
  return u >= 0.5 ? b : a;
}
