// Sahne nesneleri: çay bardağı, termos, bank, bitki, saat, tabela, kapı vb.
import * as THREE from 'three';
import { mat } from './rig.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function tex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const box = (w, h, d, m, p = [0, 0, 0], sh = true) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.position.set(...p); x.castShadow = sh; x.receiveShadow = true; return x; };
export const cyl = (rt, rb, h, m, p = [0, 0, 0], seg = 24, sh = true) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); x.position.set(...p); x.castShadow = sh; x.receiveShadow = true; return x; };
export const ellm = (rx, ry, rz, m, p = [0, 0, 0], seg = 16) => { const x = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.max(8, seg * 0.7 | 0)), m); x.scale.set(rx, ry, rz); x.position.set(...p); x.castShadow = true; x.receiveShadow = true; return x; };
export const plane = (w, h, m, p = [0, 0, 0], r = [0, 0, 0]) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); x.position.set(...p); x.rotation.set(...r); x.receiveShadow = true; return x; };
export const mbasic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, ...o });

// --- İnce belli çay bardağı -------------------------------------------------
export function makeTeaGlass(scale = 1) {
  const g = new THREE.Group(); const pts = [];
  // profil: taban -> bel -> ağız (lathe); yarıçap metre
  const prof = [[0.0, 0], [0.019, 0], [0.021, 0.004], [0.0225, 0.02], [0.0195, 0.045], [0.0185, 0.056], [0.0215, 0.07], [0.0255, 0.092], [0.0265, 0.098]];
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, envMapIntensity: 1.6, clearcoat: 1 })); glass.renderOrder = 3; g.add(glass);
  const tp = []; for (const [r, y] of [[0, 0.003], [0.0185, 0.003], [0.0205, 0.02], [0.0175, 0.045], [0.0165, 0.056], [0.0195, 0.07], [0.0235, 0.088]]) tp.push(new THREE.Vector2(r, y));
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(tp, 24), mat(0xa8420a, { rough: 0.15, emissive: 0x5a1a00, ei: 0.45, opacity: 0.93 })); liquid.renderOrder = 2; g.add(liquid);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.012, 28), mat(0xf2efe6, { rough: 0.3 })); saucer.position.y = -0.006; saucer.castShadow = saucer.receiveShadow = true; g.add(saucer);
  g.userData = { liquid, fill: (f) => { liquid.scale.y = Math.max(0.001, f); liquid.visible = f > 0.01; } };
  g.scale.setScalar(scale); return g;
}
export function makeThermos() {
  const g = new THREE.Group(); const body = cyl(0.045, 0.045, 0.27, mat(0xb9bcc2, { rough: 0.28, metal: 0.85, env: 1.2 }), [0, 0.135, 0], 28); g.add(body);
  const band = cyl(0.0465, 0.0465, 0.09, mat(0xa3262a, { rough: 0.5 }), [0, 0.07, 0], 28); g.add(band);
  const cap = cyl(0.04, 0.046, 0.05, mat(0xa3262a, { rough: 0.45 }), [0, 0.295, 0], 28); g.add(cap);
  const top = cyl(0.03, 0.04, 0.02, mat(0x222222, { rough: 0.4 }), [0, 0.325, 0], 20); g.add(top);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 8, 20, Math.PI), mat(0x303030, { rough: 0.5 })); h.position.set(-0.05, 0.18, 0); h.rotation.set(0, 0, Math.PI / 2 + Math.PI); h.rotation.z = Math.PI / 2; h.scale.set(1.2, 1, 1); h.position.set(-0.052, 0.19, 0); g.add(h);
  g.userData.spout = V(0.03, 0.32, 0); return g;
}
export function makePaperCup() {
  const g = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.092, 24, 1, false), mat(0xf4f1ea, { rough: 0.7 })); cup.position.y = 0.046; cup.castShadow = true; g.add(cup);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.0345, 0.0295, 0.04, 24, 1, true), mat(0xa4642e, { rough: 0.9, side: THREE.DoubleSide })); sleeve.position.y = 0.045; g.add(sleeve);
  const lid = cyl(0.039, 0.037, 0.008, mat(0xe8e4dc, { rough: 0.6 }), [0, 0.096, 0], 24); g.add(lid);
  return g;
}
export function makeTray() { const g = new THREE.Group(); const t = cyl(0.13, 0.115, 0.012, mat(0xc9cbd0, { rough: 0.25, metal: 0.8, env: 1.2 }), [0, 0.006, 0], 32); g.add(t); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.004, 6, 32), mat(0xc9cbd0, { rough: 0.25, metal: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.012; g.add(rim); return g; }
export function makeFlowers() { const g = new THREE.Group(); const cols = [0xe4577a, 0xf3c34a, 0xf2f2f2, 0xd9467a]; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.04 + (i % 3) * 0.015; const st = cyl(0.004, 0.004, 0.32, mat(0x2f7a38, {}), [Math.cos(a) * r * 0.5, 0.16, Math.sin(a) * r * 0.5], 5); st.rotation.set(Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2); g.add(st); const f = ellm(0.04, 0.03, 0.04, mat(cols[i % 4], { rough: 0.8 }), [Math.cos(a) * r * 1.4, 0.33 + (i % 2) * 0.02, Math.sin(a) * r * 1.4], 10); g.add(f); } const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 14, 1, true), mat(0xf4efe0, { rough: 0.9, side: THREE.DoubleSide })); wrap.position.y = 0.11; wrap.rotation.x = Math.PI; g.add(wrap); return g; }

// --- Bank -----------------------------------------------------------------
export function makeBench(w = 1.7) {
  const g = new THREE.Group(); const steel = mat(0x8e949c, { rough: 0.35, metal: 0.8, env: 1.0 }), seat = mat(0x4a6272, { rough: 0.6 });
  const s = box(w, 0.06, 0.46, seat, [0, 0.445, 0]); g.add(s);
  const back = box(w, 0.30, 0.05, seat, [0, 0.76, -0.22]); back.rotation.x = -0.12; g.add(back);
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) { g.add(cyl(0.022, 0.022, 0.45, steel, [x, 0.22, 0.12], 12)); g.add(cyl(0.022, 0.022, 0.45, steel, [x, 0.22, -0.14], 12)); const arm = box(0.05, 0.03, 0.46, steel, [x, 0.66, -0.02]); g.add(arm); const bk = box(0.04, 0.34, 0.03, steel, [x, 0.6, -0.24]); g.add(bk); }
  g.add(box(w, 0.03, 0.04, steel, [0, 0.12, 0.12]));
  return g;
}
export function makeChair() { const g = new THREE.Group(); const m = mat(0x3d6b8c, { rough: 0.5 }), st = mat(0x888e96, { rough: 0.4, metal: 0.7 }); g.add(box(0.46, 0.05, 0.44, m, [0, 0.45, 0])); const b = box(0.46, 0.34, 0.04, m, [0, 0.68, -0.21]); b.rotation.x = -0.1; g.add(b); for (const [x, z] of [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]]) g.add(cyl(0.015, 0.015, 0.45, st, [x, 0.225, z], 8)); return g; }

// --- İnciri / kauçuk bitkisi ---------------------------------------------------
export function makePlant(size = 1.0, leaves = 90, seed = 4) {
  const g = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.30 * size, 0.22 * size, 0.42 * size, 28), mat(0xa65a38, { rough: 0.85 })); pot.position.y = 0.21 * size; pot.castShadow = pot.receiveShadow = true; g.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30 * size, 0.03 * size, 8, 28), mat(0xb4663f, { rough: 0.85 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.42 * size; g.add(rim);
  g.add(cyl(0.28 * size, 0.28 * size, 0.02 * size, mat(0x2a1b12, { rough: 1 }), [0, 0.41 * size, 0], 24));
  const trunkM = mat(0x5a4130, { rough: 0.9 }); let a = seed >>> 0; const rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  const leafM = [mat(0x2f7d3a, { rough: 0.5, env: 0.9 }), mat(0x3c8f45, { rough: 0.5, env: 0.9 }), mat(0x266b32, { rough: 0.5, env: 0.9 }), mat(0x4aa04f, { rough: 0.5, env: 0.9 })];
  g.add(cyl(0.04 * size, 0.06 * size, 1.3 * size, trunkM, [0, 1.05 * size, 0], 10));
  const cy = 1.75 * size, rx = 0.78 * size, ry = 0.62 * size; const swayParts = [];
  // dallar
  for (let i = 0; i < 7; i++) { const ang = i / 7 * Math.PI * 2 + rnd() * 0.4, up = 0.2 + rnd() * 0.5; const L = (0.55 + rnd() * 0.4) * size; const br = cyl(0.012 * size, 0.022 * size, L, trunkM, [Math.cos(ang) * L * 0.4, 1.5 * size + up * 0.4 * size, Math.sin(ang) * L * 0.4], 6); br.rotation.set(Math.sin(ang) * (0.9 + up * 0.3), 0, -Math.cos(ang) * (0.9 + up * 0.3)); g.add(br); }
  for (let i = 0; i < leaves; i++) {
    let x, y, z, d; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; d = x * x + y * y + z * z; } while (d > 1 || d < 0.28);
    const lf = new THREE.Group(); lf.position.set(x * rx, cy + y * ry, z * rx);
    const dirx = x, diry = y * 0.6, dirz = z; lf.rotation.y = Math.atan2(dirx, dirz); lf.rotation.x = -Math.atan2(diry, Math.hypot(dirx, dirz)) * 0.8 + 0.25;
    const leaf = ellm(0.095 * size, 0.014 * size, 0.2 * size, leafM[i % 4], [0, 0, 0.1 * size], 12); lf.add(leaf); g.add(lf); swayParts.push({ lf, ph: rnd() * 6.28, amp: 0.02 + rnd() * 0.03, base: lf.rotation.z });
  }
  g.userData.sway = (t) => { for (const p of swayParts) { p.lf.rotation.z = p.base + Math.sin(t * 1.3 + p.ph) * p.amp; } };
  return g;
}

// --- Duvar saati -------------------------------------------------------------
export function makeClock(r = 0.22) {
  const g = new THREE.Group();
  const face = tex(512, 512, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.strokeStyle = '#1b1b1b'; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 244, 0, 7); x.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; const l = i % 5 === 0 ? 34 : 14; x.lineWidth = i % 5 === 0 ? 8 : 3; x.beginPath(); x.moveTo(256 + Math.sin(a) * (232 - l), 256 - Math.cos(a) * (232 - l)); x.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232); x.stroke(); }
    x.fillStyle = '#1b1b1b'; x.font = 'bold 54px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), 256 + Math.sin(a) * 175, 256 - Math.cos(a) * 175); } });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 })); disc.position.z = 0.02; g.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 48), mat(0x20242a, { rough: 0.4, metal: 0.4 })); ring.position.z = 0.02; g.add(ring);
  const hm = new THREE.Group(); hm.position.z = 0.032; g.add(hm); const mh = box(0.012, r * 0.62, 0.004, mat(0x111111, {}), [0, r * 0.31, 0], false), mm = box(0.008, r * 0.86, 0.004, mat(0x111111, {}), [0, r * 0.43, 0.004], false);
  const hourG = new THREE.Group(), minG = new THREE.Group(); hourG.add(mh); minG.add(mm); hm.add(hourG, minG);
  const tip = ellm(0.018, 0.018, 0.006, mat(0xb5262a, {}), [0, 0, 0.012]); hm.add(tip);
  g.userData.setTime = (hh, mmn) => { minG.rotation.z = -(mmn / 60) * Math.PI * 2; hourG.rotation.z = -(((hh % 12) + mmn / 60) / 12) * Math.PI * 2; };
  return g;
}
// Tabela (canvas yazı)
export function makeSign(w, h, draw, emissive = false) {
  const t = tex(Math.round(w * 700), Math.round(h * 700), draw); const m = emissive ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 });
  const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; g.add(p); const fr = box(w + 0.03, h + 0.03, 0.012, mat(0x2a2f36, { rough: 0.5 }), [0, 0, -0.008], false); g.add(fr); return g;
}
export function roundRect(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
