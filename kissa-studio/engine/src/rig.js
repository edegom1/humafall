// Prosedürel stilize 3D karakter: gövde, yüz, eller, giysi, IK (iki kemikli) ve dudak senkronu.
import * as THREE from 'three';
import { clamp, lerp, smooth, rng } from './util.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const matCache = new Map();
export function mat(color, o = {}) {
  const key = JSON.stringify([color, o]);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, envMapIntensity: o.env ?? 0.6 });
  if (o.po) { m.polygonOffset = true; m.polygonOffsetFactor = -o.po; m.polygonOffsetUnits = -o.po; }
  matCache.set(key, m); return m;
}
const mesh = (geo, m, shadow = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = shadow; x.receiveShadow = true; return x; };
const ell = (rx, ry, rz, m, seg = 24) => { const x = mesh(new THREE.SphereGeometry(1, seg, Math.max(12, seg * 0.7 | 0)), m); x.scale.set(rx, ry, rz); return x; };

// İki kemikli IK: kökten hedefe, kutup (pole) yönüne doğru dirsek/diz.
const _d = V(), _p = V(), _t = V();
export function ik2(root, target, l1, l2, pole, outMid, outEnd) {
  _d.copy(target).sub(root); let dist = _d.length(); const maxR = (l1 + l2) * 0.999; const minR = Math.abs(l1 - l2) + 0.01;
  dist = clamp(dist, minR, maxR); _d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist); const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (_p.lengthSq() < 1e-6) _p.set(0, 0, 1); _p.normalize();
  outMid.copy(root).addScaledVector(_d, a).addScaledVector(_p, h);
  outEnd.copy(root).addScaledVector(_d, dist);
}
const Y = V(0, 1, 0);
function placeSeg(m, p0, p1, len) {
  const d = _t.copy(p1).sub(p0); const L = d.length(); m.position.copy(p0).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, L / len, 1);
}

// --- İfade parametreleri -------------------------------------------------
// [browRaise, browTilt(+üzgün/-kızgın), browAsym, lidOpen, smile, mouthW, mouthOpen, cheek, headTilt, round]
export const EXPR = {
  neutral:   [0.00, 0.00, 0.0, 0.88, 0.05, 1.00, 0.00, 0.0, 0.00, 0],
  soft:      [0.05, 0.10, 0.0, 0.84, 0.45, 1.05, 0.00, 0.3, 0.02, 0],
  smile:     [0.10, 0.00, 0.0, 0.80, 0.85, 1.15, 0.10, 0.6, 0.03, 0],
  warm:      [0.12, 0.35, 0.0, 0.82, 0.55, 1.05, 0.00, 0.4, 0.05, 0],
  sad:       [0.00, 0.85, 0.0, 0.70, -0.55, 0.9, 0.00, 0.0, 0.05, 0],
  worried:   [0.35, 0.80, 0.0, 0.95, -0.25, 0.95, 0.05, 0.0, -0.03, 0],
  curious:   [0.45, 0.10, 0.5, 0.98, 0.10, 0.95, 0.00, 0.0, -0.06, 0],
  surprised: [0.95, 0.10, 0.0, 1.10, 0.00, 0.85, 0.55, 0.0, 0.00, 0.6],
  thoughtful:[0.15, 0.30, 0.3, 0.72, -0.05, 0.95, 0.00, 0.0, 0.07, 0],
  stern:     [-0.15, -0.55, 0.0, 0.85, -0.25, 0.95, 0.00, 0.0, 0.00, 0],
  tired:     [-0.05, 0.50, 0.0, 0.58, -0.20, 0.95, 0.00, 0.0, 0.03, 0],
  moved:     [0.10, 0.90, 0.0, 0.70, 0.15, 0.95, 0.00, 0.5, 0.03, 0],
};
export const EXPR_KEYS = Object.keys(EXPR);

function headSurf(g, x, y) { // başın ön yüzey z'si
  const u = x / (g.rx * g.taper(y)), v = y / g.ry; const s = 1 - u * u - v * v; return g.rz * Math.sqrt(Math.max(0, s)) * (g.zscale(y));
}

export class Character {
  constructor(spec) {
    this.spec = spec; const s = this.s = (spec.height ?? 1.75) / 1.8; this.name = spec.name;
    this.skin = new THREE.Color(spec.skin ?? 0xe3b08f); const skinHex = this.skin.getHex();
    this.mSkin = mat(skinHex, { rough: 0.6, emissive: this.skin.clone().multiplyScalar(0.10).getHex(), env: 0.35 });
    this.mSkinDark = mat(this.skin.clone().multiplyScalar(0.78).getHex(), { rough: 0.7 });
    const o = spec.outfit ?? {};
    const mTop = this.mTop = mat(o.top ?? 0x3a5a8c, { rough: o.topRough ?? 0.85 });
    const mBottom = this.mBottom = mat(o.bottom ?? 0x2a2f3a, { rough: 0.85 });
    const mShoe = mat(o.shoes ?? 0x1c1a1a, { rough: 0.5, metal: 0.05 });
    this.root = new THREE.Group(); this.root.name = spec.name;
    this.body = new THREE.Group(); this.root.add(this.body);
    this.torso = new THREE.Group(); this.body.add(this.torso); this.torso.position.set(0, 0.06 * s, 0);
    const bw = spec.build === 'slim' ? 0.92 : spec.build === 'stocky' ? 1.12 : 1.0;
    const belly = spec.belly ?? 0.0;
    this.shoulderX = 0.205 * s * bw; this.shoulderY = 0.50 * s;

    // gövde
    const chest = ell(0.205 * bw * s, 0.235 * s, 0.135 * s, mTop, 28); chest.position.set(0, 0.30 * s, 0); this.torso.add(chest);
    const waist = ell(0.185 * bw * s, 0.18 * s, (0.125 + belly) * s, mTop, 24); waist.position.set(0, 0.10 * s, belly * 0.4 * s); this.torso.add(waist);
    const shoulders = ell(0.235 * bw * s, 0.06 * s, 0.105 * s, mTop, 20); shoulders.position.set(0, 0.47 * s, -0.005); this.torso.add(shoulders);
    this.pelvis = ell(0.19 * bw * s, 0.13 * s, 0.13 * s, mBottom, 20); this.body.add(this.pelvis); this.pelvis.position.set(0, -0.01 * s, 0);
    // boyun
    this.neck = new THREE.Group(); this.torso.add(this.neck); this.neck.position.set(0, 0.55 * s, 0.0);
    const neckM = mesh(new THREE.CylinderGeometry(0.055 * s, 0.065 * s, 0.14 * s, 16), this.mSkin); neckM.position.y = 0.045 * s; this.neck.add(neckM);

    // baş
    this.head = new THREE.Group(); this.neck.add(this.head); this.head.position.set(0, 0.17 * s, 0.01 * s);
    const hs = spec.headScale ?? 1.14; this.hs = hs * s;
    const g = this.hg = { rx: 0.148 * hs * s, ry: 0.168 * hs * s, rz: 0.152 * hs * s,
      taper: (y) => (y < 0 ? 1 - 0.20 * Math.pow(Math.min(1, -y / (0.168 * hs * s)), 1.3) : 1),
      zscale: (y) => 1 };
    const headGeo = new THREE.SphereGeometry(1, 56, 40); const pos = headGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const yy = y * g.ry; const t = g.taper(yy); x *= g.rx * t; z *= g.rz * (y < 0 ? 1 - 0.10 * Math.pow(-y, 1.5) : 1); y = yy; // çene hafif kısalır
      pos.setXYZ(i, x, y, z); }
    headGeo.computeVertexNormals(); this.headMesh = mesh(headGeo, this.mSkin); this.head.add(this.headMesh);
    this.buildFace(spec); this.buildHair(spec); this.buildHeadgear(spec);

    // kıyafet detayları
    this.buildOutfit(spec, bw, belly);

    // uzuvlar (root uzayında)
    const rArm = (spec.build === 'slim' ? 0.043 : 0.05) * s;
    const longSleeve = (o.sleeves ?? 'long') === 'long';
    const mSleeve = longSleeve ? mTop : this.mSkin;
    this.arm = {}; this.leg = {}; this.hand = {};
    for (const side of ['L', 'R']) {
      const up = mesh(new THREE.CapsuleGeometry(rArm, 0.29 * s - 2 * rArm, 6, 14), mTop), lo = mesh(new THREE.CapsuleGeometry(rArm * 0.9, 0.27 * s - 1.8 * rArm, 6, 14), mSleeve);
      const elb = ell(rArm * 0.98, rArm * 0.98, rArm * 0.98, mSleeve, 12), shj = ell(rArm * 1.08, rArm * 1.08, rArm * 1.08, mTop, 12); this.root.add(up, lo, elb, shj); this.arm[side] = { elb, shj, up, lo, mid: V(), end: V(), l1: 0.29 * s, l2: 0.27 * s, ul: 0.29 * s, ll: 0.27 * s };
      const th = mesh(new THREE.CapsuleGeometry(0.083 * s, 0.43 * s - 0.166 * s, 6, 16), mBottom), sh = mesh(new THREE.CapsuleGeometry(0.060 * s, 0.42 * s - 0.12 * s, 6, 16), mBottom);
      const foot = new THREE.Group(); const shoe = ell(0.052 * s, 0.045 * s, 0.125 * s, mShoe, 16); shoe.position.set(0, 0.02 * s, 0.04 * s); foot.add(shoe);
      const sole = ell(0.053 * s, 0.014 * s, 0.13 * s, mat(0xe8e4dc, { rough: 0.9 }), 12); sole.position.set(0, -0.012 * s, 0.045 * s); foot.add(sole);
      const knee = ell(0.066 * s, 0.066 * s, 0.066 * s, mBottom, 14); this.root.add(th, sh, foot, knee); this.leg[side] = { knee, th, sh, foot, mid: V(), end: V(), l1: 0.43 * s, l2: 0.42 * s, tl: 0.43 * s, sl: 0.42 * s };
      this.hand[side] = this.buildHand(side, s, spec); this.root.add(this.hand[side].g);
    }
    // eklenen süslemeler (kol manşeti vb.)
    this.state = { grip: { L: 0.15, R: 0.15 } };
    this._r = rng(spec.seed ?? 7); this.blinkTimes = []; let tt = 1.2; for (let i = 0; i < 80; i++) { tt += 2.4 + this._r() * 3.2; this.blinkTimes.push(tt); }
    this.shadow = this.makeBlob(); this.root.add(this.shadow);
  }

  makeBlob() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.scale.set(0.9 * this.s, 0.7 * this.s, 1); m.renderOrder = 1; return m;
  }

  buildFace(spec) {
    const g = this.hg, s = this.s, hs = this.hs; const skin = this.mSkin; const old = spec.age === 'old';
    const surf = (x, y) => headSurf(g, x, y);
    // gözler
    this.eye = {}; const eyeX = 0.059 * hs / s * s; const eyeY = 0.028 * hs;
    this.eyeParts = {};
    for (const side of [-1, 1]) {
      const k = side < 0 ? 'L' : 'R'; const grp = new THREE.Group(); const ex = side * eyeX; grp.position.set(ex, eyeY, surf(ex, eyeY) - 0.006 * hs); this.head.add(grp);
      const ball = new THREE.Group(); grp.add(ball);
      const white = ell(0.031 * hs, 0.031 * hs, 0.028 * hs, mat(0xf6f3ee, { rough: 0.25, env: 0.3 }), 20); ball.add(white);
      const iris = ell(0.0175 * hs, 0.0175 * hs, 0.006 * hs, mat(spec.eyeColor ?? 0x4a3020, { rough: 0.3 }), 18); iris.position.z = 0.0262 * hs; ball.add(iris);
      const pupil = ell(0.0085 * hs, 0.0085 * hs, 0.004 * hs, mat(0x050505, { rough: 0.2 }), 12); pupil.position.z = 0.0295 * hs; ball.add(pupil);
      const hl = ell(0.0042 * hs, 0.0042 * hs, 0.002 * hs, new THREE.MeshBasicMaterial({ color: 0xffffff }), 8); hl.position.set(0.006 * hs, 0.007 * hs, 0.0325 * hs); ball.add(hl);
      // göz kapağı (üst)
      const lidGeo = new THREE.SphereGeometry(0.0335 * hs, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      const lidMat = old ? this.mSkinDark : skin; const lid = mesh(lidGeo, lidMat); lid.castShadow = false; lid.scale.z = 0.92; const lidG = new THREE.Group(); lidG.add(lid); grp.add(lidG);
      const lash = mesh(new THREE.TorusGeometry(0.0336 * hs, 0.0020 * hs, 6, 28, Math.PI), mat(0x120c08, { rough: 0.5 })); lash.rotation.z = 0; lash.rotation.x = Math.PI / 2; lash.scale.z = 1;
      // kirpik çizgisi kapağın ekvatorunda (x-z düzleminde yarım halka, öne bakan taraf)
      lash.rotation.set(Math.PI / 2, 0, 0); lash.rotation.z = Math.PI; lidG.add(lash);
      // alt kapak
      const lowGeo = new THREE.SphereGeometry(0.0335 * hs, 24, 8, 0, Math.PI * 2, 2.5, 0.5); const low = mesh(lowGeo, lidMat); low.castShadow = false; low.rotation.x = 0; const lowG = new THREE.Group(); lowG.add(low); grp.add(lowG);
      this.eyeParts[k] = { grp, ball, lidG, lowG, side };
      // göz altı torbası
      if (old || spec.eyeBags) { const bag = ell(0.026 * hs, 0.008 * hs, 0.01 * hs, this.mSkinDark, 12); bag.position.set(ex, eyeY - 0.034 * hs, surf(ex, eyeY - 0.034 * hs) - 0.001); bag.rotation.x = 0.2; this.head.add(bag); }
    }
    // kaşlar
    this.brow = {};
    const browPts = [V(-0.034, -0.002, 0), V(-0.017, 0.006, 0), V(0, 0.008, 0), V(0.017, 0.005, 0), V(0.034, -0.004, 0)].map((p) => p.multiplyScalar(hs));
    const bcurve = new THREE.CatmullRomCurve3(browPts); const bw = spec.browThick ?? 1.0;
    for (const side of [-1, 1]) {
      const k = side < 0 ? 'L' : 'R'; const geo = new THREE.TubeGeometry(bcurve, 14, 0.0085 * hs * bw, 8, false);
      const bm = mesh(geo, mat(spec.browColor ?? spec.hair?.color ?? 0x2a1a10, { rough: 0.9 })); bm.scale.z = 0.7; bm.castShadow = false;
      const grp = new THREE.Group(); grp.add(bm); this.head.add(grp); this.brow[k] = { grp, m: bm, side };
    }
    // burun
    const noseS = (spec.nose ?? 1.0) * 0.82; const nose = ell(0.027 * hs * noseS, 0.032 * hs * noseS, 0.030 * hs * noseS, skin, 20);
    nose.position.set(0, -0.014 * hs, surf(0, -0.014 * hs) + 0.006 * hs); this.head.add(nose);
    const tip = ell(0.021 * hs * noseS, 0.018 * hs * noseS, 0.02 * hs * noseS, mat(this.skin.clone().lerp(new THREE.Color(0xd9786a), old ? 0.22 : 0.06).getHex(), { rough: 0.55 }), 16);
    tip.position.set(0, -0.034 * hs * noseS, surf(0, -0.034 * hs) + 0.0145 * hs * noseS); this.head.add(tip);
    // kulaklar
    for (const side of [-1, 1]) { const ear = ell(0.0125 * hs, 0.034 * hs, 0.022 * hs, skin, 14); ear.position.set(side * (g.rx * 0.99), -0.005 * hs, -0.01 * hs); ear.rotation.z = side * 0.15; ear.rotation.y = side * 0.35; this.head.add(ear); }
    // yanak (allık) ve çizgiler
    const blushTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(230,100,100,0.55)'); gr.addColorStop(1, 'rgba(230,100,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    for (const side of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.06 * hs, 0.045 * hs), new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, depthWrite: false, opacity: old ? 0.8 : 0.7, polygonOffset: true, polygonOffsetFactor: -1 }));
      const bx = side * 0.092 * hs, by = -0.046 * hs; b.position.set(bx, by, surf(bx, by) + 0.002); b.rotation.y = side * 0.7; this.head.add(b); }
    if (old) this.buildWrinkles(spec);
    // ağız
    this.mouth = this.buildMouth(spec);
    this.mouth.base = { x: 0, y: -0.082 * hs };
  }

  buildWrinkles(spec) {
    const hs = this.hs, g = this.hg; const surf = (x, y) => headSurf(g, x, y);
    const m = mat(this.skin.clone().multiplyScalar(0.62).getHex(), { rough: 0.8, po: 1 });
    const arc = (cx, cy, w, bend, th = 0.0016) => { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6, x = cx + (u - 0.5) * w, y = cy + bend * (1 - Math.pow(2 * u - 1, 2)); pts.push(V(x * hs, y * hs, surf(x * hs, y * hs) + 0.0008)); } const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, th * hs, 5, false), m, false); this.head.add(t); };
    arc(0, 0.115, 0.13, 0.006); arc(0, 0.098, 0.15, 0.007); arc(0, 0.081, 0.115, 0.005, 0.0013);
    for (const sd of [-1, 1]) { arc(sd * 0.107, 0.012, 0.03, 0.004, 0.0012); arc(sd * 0.112, -0.004, 0.034, 0.005, 0.0012); arc(sd * 0.108, -0.02, 0.03, 0.004, 0.0011);
      // nazolabial kıvrım
      const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; const x = sd * (0.034 + u * 0.034) * hs, y = (-0.040 - u * 0.062) * hs; pts.push(V(x, y, surf(x, y) + 0.0008)); }
      this.head.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0016 * hs, 5, false), m, false)); }
  }

  buildMouth(spec) {
    const hs = this.hs; const N = 17; const mk = (color, rough, po) => { const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 2 * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
      const idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1; idx.push(a, b, c, b, d, c); } geo.setIndex(idx);
      const m = new THREE.Mesh(geo, mat(color, { rough, po, side: THREE.DoubleSide })); m.frustumCulled = false; m.castShadow = false; this.head.add(m); return m; };
    const lipColor = spec.lipColor ?? this.skin.clone().lerp(new THREE.Color(0xb85a52), spec.age === 'old' ? 0.45 : 0.55).getHex();
    return { lips: mk(lipColor, 0.5, 1), cav: mk(0x2a0c0c, 0.9, 2), teeth: mk(0xf2eee6, 0.4, 3), tongue: mk(0xc4585a, 0.6, 3), N, params: null };
  }

  updateMouth(smile, width, open, round) {
    const M = this.mouth, N = M.N, hs = this.hs, g = this.hg; const surf = (x, y) => headSurf(g, x, y);
    const W = 0.037 * hs * width * (1 - 0.45 * round), h = Math.max(0.0014 * hs, 0.034 * hs * open * (1 + 0.3 * round)), cy = smile * 0.010 * hs; const by = M.base.y;
    const up = [], lo = [];
    for (let i = 0; i < N; i++) { const n = (i / (N - 1)) * 2 - 1, x = n * W; const bell = 1 - n * n; const yU = by + cy * n * n * 1.4 + 0.0022 * hs * Math.pow(bell, 2) * Math.abs(Math.sin(n * 3)) * 0 + 0.0015 * hs * bell;
      const yL = by + cy * n * n * 1.4 - h * Math.pow(bell, 0.85) - 0.0025 * hs * bell; up.push([x, yU]); lo.push([x, yL]); }
    const nrm = (x, y, z) => { const n = V(x / (g.rx * g.rx), y / (g.ry * g.ry), z / (g.rz * g.rz)).normalize(); return n; };
    const setPoly = (mesh, A, B, z) => { const p = mesh.geometry.attributes.position, nn = mesh.geometry.attributes.normal; const put = (k, x, y) => { const zz = surf(x, y) + z; p.setXYZ(k, x, y, zz); const n = nrm(x, y, zz); nn.setXYZ(k, n.x, n.y, n.z); };
      for (let i = 0; i < N; i++) { put(i * 2, A[i][0], A[i][1]); put(i * 2 + 1, B[i][0], B[i][1]); } p.needsUpdate = true; nn.needsUpdate = true; mesh.geometry.computeBoundingSphere(); };
    const infl = 0.0048 * hs; const lipsU = up.map(([x, y], i) => { const n = (i / (N - 1)) * 2 - 1; return [x * (1 + 0.04), y + infl * (1 - n * n * 0.3)]; }), lipsL = lo.map(([x, y], i) => { const n = (i / (N - 1)) * 2 - 1; return [x * (1 + 0.04), y - infl * 1.15 * (1 - n * n * 0.3)]; });
    setPoly(M.lips, lipsU, lipsL, 0.0012);
    setPoly(M.cav, up, lo, 0.0022);
    const vis = open > 0.06; M.cav.visible = true; M.teeth.visible = vis; M.tongue.visible = open > 0.35;
    if (vis) { const th = Math.min(h * 0.42, 0.011 * hs); const tu = up.map(([x, y]) => [x * 0.86, y - 0.0004]); const tl = tu.map(([x, y], i) => { const n = (i / (N - 1)) * 2 - 1; return [x, y - th * (1 - n * n * 0.5)]; }); setPoly(M.teeth, tu, tl, 0.0030);
      const tg = lo.map(([x, y], i) => { const n = (i / (N - 1)) * 2 - 1; return [x * 0.55, y + h * 0.04 * (1 - n * n)]; }); const tgu = tg.map(([x, y], i) => { const n = (i / (N - 1)) * 2 - 1; return [x, y + h * 0.5 * Math.max(0, 1 - n * n * 1.6)]; }); setPoly(M.tongue, tgu, tg, 0.0034); }
  }

  buildHair(spec) {
    const h = spec.hair; if (!h) return; const hs = this.hs, g = this.hg; const m = mat(h.color, { rough: 0.8 });
    const grp = new THREE.Group(); this.head.add(grp); this.hairGroup = grp;
    if (h.style === 'short' || h.style === 'cap-gray') {
      const cap = ell(g.rx * 1.045, g.ry * 1.03, g.rz * 1.05, m, 36); // tam elips, kafa derisini örter
      const capGeo = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, h.style === 'short' ? 1.58 : 1.62); const c2 = mesh(capGeo, m); c2.scale.set(g.rx * 1.06, g.ry * 1.05, g.rz * 1.07); c2.rotation.x = -0.5; c2.position.set(0, 0.004 * hs, -0.006 * hs); grp.add(c2);
      if (h.style === 'short') { for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2; const tuft = ell(0.026 * hs, 0.02 * hs, 0.025 * hs, m, 10); tuft.position.set(Math.sin(a) * 0.115 * hs, 0.108 * hs + Math.cos(a * 2) * 0.004, 0.112 * hs - Math.abs(a) * 0.035); tuft.rotation.z = -a * 0.5; grp.add(tuft); } }
      else { for (const sd of [-1, 1]) { const t = ell(0.028 * hs, 0.05 * hs, 0.06 * hs, m, 12); t.position.set(sd * 0.138 * hs, 0.01 * hs, -0.035 * hs); grp.add(t); } const back = ell(0.13 * hs, 0.05 * hs, 0.05 * hs, m, 14); back.position.set(0, -0.045 * hs, -0.11 * hs); grp.add(back); }
    }
    if (h.style === 'bun') { // kadın karakter
      const capGeo = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.85); const c2 = mesh(capGeo, m); c2.scale.set(g.rx * 1.06, g.ry * 1.05, g.rz * 1.07); c2.rotation.x = -0.45; grp.add(c2);
      const bun = ell(0.06 * hs, 0.06 * hs, 0.06 * hs, m, 16); bun.position.set(0, 0.13 * hs, -0.12 * hs); grp.add(bun); }
    if (h.mustache) { const mm = mat(h.mustache, { rough: 0.9 }); for (const sd of [-1, 1]) { const mu = ell(0.032 * hs, 0.012 * hs, 0.016 * hs, mm, 12); const mx = sd * 0.021 * hs, my = -0.063 * hs; mu.position.set(mx, my, headSurf(g, mx, my) + 0.008 * hs); mu.rotation.z = sd * -0.28; grp.add(mu); } }
    if (h.stubble) { const sm = mat(0x3b3a3c, { rough: 1, opacity: 0.38 }); const sg = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 2.05, 1.09); const st = new THREE.Mesh(sg, sm); st.scale.set(g.rx * 1.012, g.ry * 1.012, g.rz * 1.012); st.renderOrder = 2; grp.add(st); }
    if (h.sideburns) { for (const sd of [-1, 1]) { const sb = ell(0.012 * hs, 0.04 * hs, 0.02 * hs, m, 10); sb.position.set(sd * 0.141 * hs, -0.02 * hs, 0.03 * hs); grp.add(sb); } }
  }

  buildHeadgear(spec) {
    const hg = spec.hat; if (!hg) return; const hs = this.hs, g = this.hg; const grp = new THREE.Group(); this.head.add(grp); this.hat = grp;
    if (hg.type === 'flatcap') {
      const m = mat(hg.color, { rough: 0.95 }); const top = ell(0.172 * hs, 0.06 * hs, 0.18 * hs, m, 28); top.position.set(0, 0.128 * hs, 0.004 * hs); top.rotation.x = -0.12; grp.add(top);
      const band = mesh(new THREE.TorusGeometry(0.152 * hs, 0.02 * hs, 10, 32), m); band.rotation.x = Math.PI / 2; band.scale.set(1, 1.04, 1.4); band.position.set(0, 0.104 * hs, -0.01 * hs); band.rotation.x = Math.PI / 2 - 0.1; grp.add(band);
      const bill = ell(0.115 * hs, 0.011 * hs, 0.085 * hs, m, 20); bill.position.set(0, 0.104 * hs, 0.148 * hs); bill.rotation.x = 0.18; grp.add(bill);
    }
    if (hg.type === 'kep') {
      const m = mat(hg.color, { rough: 0.8 }), mb = mat(0x0d0d10, { rough: 0.25, metal: 0.2 });
      const crown = mesh(new THREE.CylinderGeometry(0.152 * hs, 0.164 * hs, 0.085 * hs, 32), m); crown.position.set(0, 0.158 * hs, -0.012 * hs); crown.rotation.x = -0.1; grp.add(crown);
      const topd = mesh(new THREE.CylinderGeometry(0.176 * hs, 0.152 * hs, 0.018 * hs, 32), m); topd.position.set(0, 0.206 * hs, -0.018 * hs); topd.rotation.x = -0.1; grp.add(topd);
      const band = mesh(new THREE.CylinderGeometry(0.1665 * hs, 0.1665 * hs, 0.03 * hs, 32), mat(0x111418, {})); band.position.set(0, 0.127 * hs, -0.012 * hs); band.rotation.x = -0.1; grp.add(band);
      const vis = ell(0.115 * hs, 0.009 * hs, 0.085 * hs, mb, 20); vis.position.set(0, 0.128 * hs, 0.146 * hs); vis.rotation.x = 0.0; grp.add(vis);
      const badge = ell(0.018 * hs, 0.02 * hs, 0.005 * hs, mat(0xd6b04a, { metal: 0.8, rough: 0.3 }), 12); badge.position.set(0, 0.16 * hs, 0.152 * hs); badge.rotation.x = -0.1; grp.add(badge);
    }
  }

  buildOutfit(spec, bw, belly) {
    const s = this.s, o = spec.outfit ?? {}; const T = this.torso;
    const add = (m, p, parent = T) => { m.position.set(...p.map((v) => v * s)); parent.add(m); return m; };
    // yaka / içlik
    if (o.type === 'cardigan') { const mb = mat(o.accent ?? 0x6b4a2a, { rough: 0.9 }); for (let i = 0; i < 4; i++) { const b = ell(0.014 * s, 0.014 * s, 0.006 * s, mb, 8); b.position.set(0.015 * s, (0.40 - i * 0.1) * s, (0.131 - i * 0.002 + belly * (i > 1 ? 0.6 : 0)) * s); T.add(b); }
      const hem = mesh(new THREE.TorusGeometry(0.17 * s, 0.014 * s, 8, 28), mat(o.top, { rough: 1 })); hem.rotation.x = Math.PI / 2; hem.scale.set(1.05, 1.0 + belly * 2, 1); hem.position.set(0, 0.02 * s, belly * 0.5 * s); T.add(hem);
      const vneck = ell(0.045 * s, 0.075 * s, 0.01 * s, mat(o.shirt ?? 0xd9d2c0, { rough: 0.9 }), 12); vneck.position.set(0, 0.49 * s, 0.1 * s); vneck.rotation.x = -0.2; T.add(vneck); }
    if (o.type === 'uniform') { const mn = mat(o.top, {}); const belt = mesh(new THREE.TorusGeometry(0.175 * s, 0.018 * s, 8, 32), mat(0x0e0e10, { rough: 0.4, metal: 0.2 })); belt.rotation.x = Math.PI / 2; belt.position.set(0, 0.03 * s, 0.01 * s); belt.scale.set(1.03 * bw, 0.85, 1); T.add(belt);
      const buckle = ell(0.022 * s, 0.018 * s, 0.01 * s, mat(0xc4a24a, { metal: 0.9, rough: 0.3 }), 8); buckle.position.set(0, 0.03 * s, 0.145 * s); T.add(buckle);
      for (const sd of [-1, 1]) { const ep = ell(0.05 * s, 0.008 * s, 0.03 * s, mat(0x16191f, {}), 8); ep.position.set(sd * 0.185 * bw * s, 0.515 * s, 0.0); ep.rotation.z = sd * -0.18; ep.scale.set(0.045 * s, 0.008 * s, 0.03 * s); T.add(ep); }
      const badge = ell(0.02 * s, 0.024 * s, 0.006 * s, mat(0xd6b04a, { metal: 0.8, rough: 0.3 }), 10); badge.position.set(0.09 * bw * s, 0.4 * s, 0.132 * s); badge.rotation.y = 0.25; T.add(badge);
      const radio = mesh(new THREE.BoxGeometry(0.045 * s, 0.085 * s, 0.025 * s), mat(0x111111, { rough: 0.5 })); radio.position.set(-0.115 * bw * s, 0.43 * s, 0.12 * s); radio.rotation.y = -0.25; T.add(radio);
      const ant = mesh(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, 0.07 * s, 6), mat(0x111111, {})); ant.position.set(-0.13 * bw * s, 0.5 * s, 0.115 * s); ant.rotation.y = -0.25; T.add(ant);
      const tie = ell(0.014 * s, 0.075 * s, 0.006 * s, mat(0x0e0e10, {}), 8); tie.position.set(0, 0.42 * s, 0.136 * s); T.add(tie);
      // yarım ceket/bluz alt kenarı
      const hem = mesh(new THREE.TorusGeometry(0.18 * s, 0.02 * s, 8, 32), mn); hem.rotation.x = Math.PI / 2; hem.scale.set(1.03 * bw, 0.95, 1); hem.position.set(0, -0.05 * s, 0.0); T.add(hem); }
    if (o.type === 'coat') { // gri palto: kısa etek + yaka + düğmeler
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.205 * s * bw, 0.255 * s * bw, 0.40 * s, 32, 1, true), mat(o.top, { rough: 0.9, side: THREE.DoubleSide })); skirt.castShadow = true; skirt.scale.z = 0.85; skirt.position.set(0, -0.17 * s, 0); T.add(skirt);
      const rim = mesh(new THREE.TorusGeometry(0.255 * s * bw, 0.012 * s, 8, 32), mat(o.top, { rough: 1 })); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 0.85, 1); rim.position.set(0, -0.37 * s, 0); T.add(rim);
      for (const sd of [-1, 1]) { const lap = ell(0.05 * s, 0.13 * s, 0.025 * s, mat(o.top, { rough: 0.95 }), 12); lap.position.set(sd * 0.065 * s, 0.43 * s, 0.125 * s); lap.rotation.z = sd * 0.35; T.add(lap); }
      const mb = mat(0x1a1a1a, { rough: 0.4 }); for (let i = 0; i < 3; i++) { const b = ell(0.012 * s, 0.012 * s, 0.006 * s, mb, 8); b.position.set(0.02 * s, (0.32 - i * 0.15) * s, 0.137 * s); T.add(b); } }
    if (o.type === 'scrubs') { const vn = ell(0.05 * s, 0.07 * s, 0.01 * s, this.mSkin, 10); vn.position.set(0, 0.5 * s, 0.128 * s); T.add(vn); const pocket = ell(0.04 * s, 0.035 * s, 0.006 * s, mat(0x1f8c86, {}), 8); pocket.position.set(0.09 * s, 0.25 * s, 0.135 * s); T.add(pocket); }
    if (o.type === 'shirt') { const vn = ell(0.035 * s, 0.05 * s, 0.01 * s, mat(o.top, {}), 8); }
    if (o.scarf) { const sm = mat(o.scarf, { rough: 1 }); const sc = mesh(new THREE.TorusGeometry(0.095 * s, 0.045 * s, 12, 28), sm); sc.rotation.x = Math.PI / 2 - 0.15; sc.position.set(0, 0.56 * s, 0.01 * s); T.add(sc); const tail = ell(0.04 * s, 0.14 * s, 0.018 * s, sm, 10); tail.position.set(0.045 * s, 0.43 * s, 0.14 * s); tail.rotation.z = 0.08; T.add(tail); }
    if (o.glasses) { const gm = mat(0x1a1410, { rough: 0.4 }); for (const sd of [-1, 1]) { const rim = mesh(new THREE.TorusGeometry(0.036 * this.hs, 0.0038 * this.hs, 8, 24), gm); const gx = sd * 0.059 * this.hs, gy = 0.028 * this.hs; rim.position.set(gx, gy, headSurf(this.hg, gx, gy) + 0.014 * this.hs); this.head.add(rim); } const br = mesh(new THREE.CylinderGeometry(0.0035 * this.hs, 0.0035 * this.hs, 0.03 * this.hs, 6), gm); br.rotation.z = Math.PI / 2; br.position.set(0, 0.03 * this.hs, headSurf(this.hg, 0, 0.03 * this.hs) + 0.014 * this.hs); this.head.add(br); }
  }

  buildHand(side, s, spec) {
    const g = new THREE.Group(); const sk = this.mSkin; const sgn = side === 'R' ? 1 : -1; const old = spec.age === 'old';
    const palm = ell(0.040 * s, 0.045 * s, 0.020 * s, sk, 16); palm.position.set(0, 0.045 * s, 0); g.add(palm);
    const cuff = mesh(new THREE.CylinderGeometry(0.044 * s, 0.047 * s, 0.03 * s, 14), this.spec.outfit?.cuff ? mat(this.spec.outfit.cuff, {}) : this.mTop); cuff.position.y = -0.005 * s; g.add(cuff);
    const fingers = [];
    const lens = [0.05, 0.058, 0.054, 0.042].map((v) => v * s); const xs = [-0.028, -0.009, 0.010, 0.028].map((v) => v * s * sgn);
    for (let i = 0; i < 4; i++) { const f1 = new THREE.Group(); f1.position.set(xs[i], 0.085 * s, 0); g.add(f1); const a = mesh(new THREE.CapsuleGeometry(0.0095 * s, lens[i] * 0.55, 4, 8), sk); a.position.y = lens[i] * 0.34; f1.add(a);
      const f2 = new THREE.Group(); f2.position.y = lens[i] * 0.66; f1.add(f2); const b = mesh(new THREE.CapsuleGeometry(0.0088 * s, lens[i] * 0.5, 4, 8), sk); b.position.y = lens[i] * 0.3; f2.add(b); fingers.push({ f1, f2 }); }
    const t1 = new THREE.Group(); t1.position.set(0.03 * s * sgn, 0.045 * s, 0.006 * s); t1.rotation.z = -0.8 * sgn; g.add(t1); const tb = mesh(new THREE.CapsuleGeometry(0.011 * s, 0.03 * s, 4, 8), sk); tb.position.y = 0.022 * s; t1.add(tb);
    const t2 = new THREE.Group(); t2.position.y = 0.045 * s; t1.add(t2); const tc = mesh(new THREE.CapsuleGeometry(0.0098 * s, 0.026 * s, 4, 8), sk); tc.position.y = 0.017 * s; t2.add(tc);
    return { g, fingers, thumb: [t1, t2], sgn };
  }
  setGrip(side, grip) {
    const H = this.hand[side]; const a = grip; for (let i = 0; i < 4; i++) { H.fingers[i].f1.rotation.x = (0.15 + a * 1.15) ; H.fingers[i].f2.rotation.x = (0.15 + a * 1.45); }
    H.thumb[0].rotation.z = -H.sgn * lerp(0.9, 0.45, a); H.thumb[0].rotation.x = lerp(0, 0.5, a); H.thumb[1].rotation.x = lerp(0.1, 0.6, a);
  }

  // --- Her kare güncellemesi ------------------------------------------------
  // st: { pos:[x,z], yaw, sit, lean, twist, walk:{phase,w}, handT:{L:Vector3|null,R:..}, handW:{L,R}, grip:{L,R},
  //       look:Vector3|null, lookW, expr:[..], talk:0..1, t }
  update(st) {
    const s = this.s, root = this.root; root.position.set(st.pos[0], st.y0 ?? 0, st.pos[1]); root.rotation.y = st.yaw;
    const sit = st.sit ?? 0, w = st.walk?.w ?? 0, ph = st.walk?.phase ?? 0; const t = st.t;
    // nefes + hafif salınım
    const br = Math.sin(t * 1.6 + (this.spec.seed ?? 0)) * 0.5 + 0.5;
    const stoop = this.spec.stoop ?? 0;
    const hipStand = 0.90 * s, hipSit = (st.seatH ?? 0.475) + 0.085 * s;
    const bob = w * 0.022 * s * Math.cos(4 * Math.PI * ph) , sway = w * 0.016 * Math.sin(2 * Math.PI * ph);
    this.body.position.set(sway, lerp(hipStand, hipSit, sit) + bob, lerp(0, -0.07 * s, sit));
    this.body.rotation.set(0, 0, 0);
    this.pelvis.rotation.y = -w * 0.10 * Math.sin(2 * Math.PI * ph);
    this.torso.rotation.set((st.lean ?? 0) + stoop + sit * 0.06 + br * 0.012, (st.twist ?? 0) + w * 0.12 * Math.sin(2 * Math.PI * ph), w * 0.02 * Math.sin(2 * Math.PI * ph));
    this.torso.scale.set(1 + br * 0.008, 1 + br * 0.012, 1 + br * 0.01);
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const toLocal = (p) => p.clone().applyMatrix4(inv);
    // bacaklar
    const stride = 0.60 * s;
    for (const side of ['L', 'R']) {
      const sg = side === 'L' ? -1 : 1; const Lg = this.leg[side];
      const hip = V(sg * 0.095 * s, this.body.position.y - 0.005 * s, this.body.position.z); hip.x += this.body.position.x;
      let fx = sg * 0.10 * s, fy = 0, fz = 0.02 * s, pitch = 0;
      // oturma: ayaklar öne
      fz = lerp(fz, 0.42 * s + (side === 'R' ? 0.03 : -0.02), sit); fx = lerp(fx, sg * 0.115 * s, sit);
      if (w > 0.001 && sit < 0.5) { const off = side === 'L' ? 0 : 0.5; const u = (ph + off) % 1; let gz, gy = 0;
        if (u < 0.5) { gz = lerp(stride / 2, -stride / 2, u / 0.5); pitch = -0.30 * smooth((u - 0.38) / 0.12); } else { const v = (u - 0.5) / 0.5; gz = lerp(-stride / 2, stride / 2, smooth(v)); gy = 0.12 * s * Math.sin(Math.PI * v); pitch = 0.35 * Math.sin(Math.PI * v) * (1 - v) + 0.25 * (v > 0.85 ? (v - 0.85) / 0.15 * -1 : 0); }
        fz = lerp(fz, gz, w); fy = lerp(fy, gy, w); pitch *= w; fx = lerp(fx, sg * 0.085 * s, w); }
      const ank = V(fx, fy + 0.082 * s, fz);
      ik2(hip, ank, Lg.l1, Lg.l2, V(sg * 0.12, 0.2, 1), Lg.mid, Lg.end);
      placeSeg(Lg.th, hip, Lg.mid, Lg.tl); placeSeg(Lg.sh, Lg.mid, Lg.end, Lg.sl); Lg.knee.position.copy(Lg.mid);
      Lg.foot.position.set(Lg.end.x, Lg.end.y - 0.082 * s + 0.045 * s, Lg.end.z); Lg.foot.rotation.set(pitch + sit * 0.0, sg * 0.10 * (1 - w) * (sit ? 1 : 1), 0);
    }
    // eller (hedefler dünya uzayında verilirse yerel uzaya çevrilir)
    root.updateMatrixWorld(true);
    for (const side of ['L', 'R']) {
      const sg = side === 'L' ? -1 : 1; const A = this.arm[side];
      const shW = V(sg * this.shoulderX, this.shoulderY, 0).applyMatrix4(this.torso.matrixWorld); const sh = toLocal(shW);
      // dinlenme hedefi
      const swing = w * 0.22 * s * Math.sin(2 * Math.PI * (ph + (side === 'L' ? 0.5 : 0))) * -1;
      let rest = V(sg * 0.255 * s, 0, 0.03 * s + swing); rest.y = sh.y - 0.50 * s; rest.x = sh.x + sg * 0.045 * s;
      if (sit > 0) { const lap = V(sg * 0.15 * s, this.body.position.y + 0.12 * s, 0.22 * s); rest.lerp(lap, sit * (st.lapHands ?? 1)); }
      let target = rest; const hw = st.handW?.[side] ?? 0; let hl = null;
      if (st.handT?.[side] && hw > 0) { hl = toLocal(st.handT[side]); target = rest.clone().lerp(hl, hw); }
      ik2(sh, target, A.l1, A.l2, V(sg * 0.55, -0.55, -0.45), A.mid, A.end);
      placeSeg(A.up, sh, A.mid, A.ul); placeSeg(A.lo, A.mid, A.end, A.ll); A.elb.position.copy(A.mid); A.shj.position.copy(sh);
      // el yönü
      const H = this.hand[side]; const dir = A.end.clone().sub(A.mid).normalize();
      const palmN = (st.palm?.[side] ? V(...st.palm[side]) : V(-sg * 0.8, -0.2, 0.3)).normalize();
      let zA = palmN.clone().addScaledVector(dir, -palmN.dot(dir)).normalize(); const xA = new THREE.Vector3().crossVectors(dir, zA).normalize();
      const m4 = new THREE.Matrix4().makeBasis(xA, dir, zA); H.g.quaternion.setFromRotationMatrix(m4); H.g.position.copy(A.end);
      this.setGrip(side, st.grip?.[side] ?? 0.15);
    }
    // baş: bakış
    const roll = (st.expr?.[8] ?? 0);
    let yaw = 0, pitch = 0;
    this.neck.rotation.set(0, 0, 0); this.head.rotation.set(0, 0, 0);
    if (st.look && (st.lookW ?? 1) > 0) { root.updateMatrixWorld(true); const hp = this.head.getWorldPosition(V()); const tgt = this.torso.worldToLocal(st.look.clone()); const hl = this.torso.worldToLocal(hp.clone());
      const d = tgt.sub(hl); yaw = Math.atan2(d.x, d.z); pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z)); yaw = clamp(yaw, -1.05, 1.05) * (st.lookW ?? 1); pitch = clamp(pitch, -0.6, 0.55) * (st.lookW ?? 1); }
    this.neck.rotation.set(pitch * 0.35 + (st.headPitch ?? 0) * 0.3, yaw * 0.4, roll * 0.4); this.head.rotation.set(pitch * 0.65 + (st.headPitch ?? 0) * 0.7 + Math.sin(t * 0.7 + (this.spec.seed ?? 0)) * 0.006, yaw * 0.6 + Math.sin(t * 0.43) * 0.01 + (st.headYaw ?? 0), roll * 0.6);
    // göz bakışı
    root.updateMatrixWorld(true);
    for (const k of ['L', 'R']) { const E = this.eyeParts[k]; let ey = 0, ep = 0; if (st.look && (st.lookW ?? 1) > 0) { const wp = E.grp.getWorldPosition(V()); const l = E.grp.parent.worldToLocal(st.look.clone()); const dd = l.sub(E.grp.position); ey = clamp(Math.atan2(dd.x, dd.z), -0.45, 0.45); ep = clamp(-Math.atan2(dd.y, Math.hypot(dd.x, dd.z)), -0.4, 0.35); }
      ey += (st.eyeYaw ?? 0); ep += (st.eyePitch ?? 0); E.ball.rotation.set(ep, ey, 0); }
    // ifade
    const ex = st.expr ?? EXPR.neutral; const [bRaise, bTilt, bAsym, lidOpen, smile, mW, mOpen, cheek, , round] = ex;
    let blink = 0; for (const bt of this.blinkTimes) { const d = t - bt; if (d > -0.02 && d < 0.16) { blink = Math.sin(Math.PI * clamp((d + 0.02) / 0.18)); break; } } if (st.blink !== undefined) blink = Math.max(blink, st.blink);
    const hs = this.hs;
    for (const k of ['L', 'R']) { const E = this.eyeParts[k]; const open = clamp(lidOpen - cheek * 0.18, 0, 1.15) * (1 - blink); const th = lerp(1.35, -0.95, clamp(open / 1.1)); E.lidG.rotation.x = th * 0.9 - 0.05; E.lowG.rotation.x = -clamp(cheek * 0.5 + blink * 0.3, 0, 1) * 0.45 + 0.0; }
    for (const k of ['L', 'R']) { const B = this.brow[k]; const sd = B.side; const asym = (k === 'L' ? 1 : -1) * bAsym; const by = 0.0585 * hs + (bRaise + asym * 0.5) * 0.020 * hs; const bx = sd * (0.059 * hs - bTilt * 0.004 * hs - Math.max(0, -bTilt) * 0.006 * hs);
      B.grp.position.set(bx, by, headSurf(this.hg, bx, by) + 0.005 * hs); B.grp.rotation.set(-0.22, sd * -0.35, sd * (bTilt * -0.40) * -1); B.grp.rotation.z = sd * bTilt * 0.42 * -1 + 0; B.grp.rotation.z = -sd * bTilt * 0.42; }
    const talk = clamp(st.talk ?? 0); const mouthOpen = clamp(mOpen + talk * 0.85, 0, 1); const mouthRound = clamp(round + (st.round ?? 0) * 0.6);
    this.updateMouth(smile + Math.max(0, -0.15 * talk), mW * (1 - 0.15 * talk), mouthOpen, mouthRound);
    // gölge
    this.shadow.position.set(this.body.position.x * 0.5, 0.006, sit * 0.15 * s); this.shadow.scale.set(lerp(0.95, 1.05, sit) * s, lerp(0.7, 1.0, sit) * s, 1);
  }
}
