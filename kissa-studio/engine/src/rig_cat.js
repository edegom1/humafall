// Prosedürel stilize kedi: gövde, kafa, kulak, bıyık, kuyruk (zincir), dört bacak IK, yürüyüş, oturma, uzanma, ayakta durma.
import * as THREE from 'three';
import { clamp, lerp, smooth } from './util.js';
import { mat, ik2 } from './rig.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const ell = (rx, ry, rz, m, seg = 20) => { const o = mesh(new THREE.SphereGeometry(1, seg, Math.max(10, seg * 0.7 | 0)), m); o.scale.set(rx, ry, rz); return o; };
const Y = V(0, 1, 0);
function seg(m, p0, p1, len) { const d = p1.clone().sub(p0); const L = d.length(); m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, L / len, 1); }

export class Cat {
  constructor(spec) {
    this.spec = spec; this.name = spec.name; const s = this.s = spec.scale ?? 1.0; this.hs = s; this.isCat = true;
    const fur = spec.fur ?? 0x8b9096, dark = spec.stripe ?? 0x4f5359, light = spec.light ?? 0xe9e6e0;
    const tabby = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#' + new THREE.Color(fur).getHexString(); x.fillRect(0, 0, 128, 256); x.fillStyle = '#' + new THREE.Color(spec.stripe ?? 0x4f5359).getHexString(); for (let i = 0; i < 9; i++) { const y = 18 + i * 26; x.beginPath(); x.moveTo(0, y); for (let u = 0; u <= 128; u += 8) x.lineTo(u, y + Math.sin(u * 0.15 + i) * 4 + (u < 20 || u > 108 ? 6 : 0)); for (let u = 128; u >= 0; u -= 8) x.lineTo(u, y + 8 + Math.sin(u * 0.15 + i) * 4); x.closePath(); x.fill(); } x.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 160; i++) x.fillRect(Math.random() * 128, Math.random() * 256, 1, 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
    const mTab = new THREE.MeshStandardMaterial({ map: tabby, roughness: 0.95 });
    const mFur = mat(fur, { rough: 0.95 }), mDark = mat(dark, { rough: 0.95 }), mLight = mat(light, { rough: 0.95 }), mPink = mat(0xd98a8c, { rough: 0.6 });
    this.mFur = mFur; this.root = new THREE.Group(); this.root.name = spec.name; this.body = new THREE.Group(); this.root.add(this.body);
    // gövde
    this.chest = ell(0.095 * s, 0.09 * s, 0.14 * s, mTab, 28); this.hip = ell(0.095 * s, 0.09 * s, 0.13 * s, mTab, 28); for (const b of [this.chest, this.hip]) { b.geometry = new THREE.SphereGeometry(1, 28, 20); b.geometry.rotateX(Math.PI / 2); } this.body.add(this.chest, this.hip);
    this.belly = ell(0.085 * s, 0.07 * s, 0.14 * s, mLight, 16); this.body.add(this.belly);
    this.neck = ell(0.06 * s, 0.065 * s, 0.07 * s, mFur, 14); this.body.add(this.neck);
    const chestPatch = ell(0.05 * s, 0.05 * s, 0.05 * s, mLight, 12); this.chestPatch = chestPatch; this.body.add(chestPatch);
    // kafa
    this.head = new THREE.Group(); this.body.add(this.head); const hk = ell(0.082 * s, 0.07 * s, 0.075 * s, mFur, 28); this.head.add(hk);
    for (const sd of [-1, 1]) { const ch = ell(0.034 * s, 0.03 * s, 0.03 * s, mFur, 12); ch.position.set(sd * 0.062 * s, -0.026 * s, 0.03 * s); this.head.add(ch); }
    const muz = ell(0.04 * s, 0.03 * s, 0.032 * s, mLight, 16); muz.position.set(0, -0.025 * s, 0.062 * s); this.head.add(muz);
    const nose = ell(0.011 * s, 0.008 * s, 0.008 * s, mPink, 10); nose.position.set(0, -0.007 * s, 0.092 * s); this.head.add(nose);
    this.mouthM = ell(0.014 * s, 0.002 * s, 0.006 * s, mat(0x3a0f12, { rough: 0.9 }), 10); this.mouthM.position.set(0, -0.032 * s, 0.088 * s); this.head.add(this.mouthM);
    this.tongue = ell(0.008 * s, 0.003 * s, 0.01 * s, mat(0xd86a74, {}), 8); this.tongue.position.set(0, -0.036 * s, 0.087 * s); this.head.add(this.tongue); this.tongue.visible = false;
    // alın "M" çizgileri
    for (const dx of [-0.02, 0, 0.02]) { const m_ = ell(0.005 * s, 0.003 * s, 0.022 * s, mDark, 8); m_.position.set(dx * s, 0.063 * s, 0.025 * s); m_.rotation.x = -0.6; this.head.add(m_); }
    // kulaklar
    this.ear = {}; for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.052 * s, 0.058 * s, -0.005 * s); this.head.add(g); const e = mesh(new THREE.ConeGeometry(0.03 * s, 0.065 * s, 4), mFur); e.rotation.y = Math.PI / 4; e.position.y = 0.03 * s; g.add(e); const inn = mesh(new THREE.ConeGeometry(0.019 * s, 0.045 * s, 4), mPink); inn.rotation.y = Math.PI / 4; inn.position.set(0, 0.026 * s, 0.006 * s); g.add(inn); g.rotation.z = -sd * 0.28; this.ear[sd < 0 ? 'L' : 'R'] = g; }
    // gözler
    this.eye = {}; for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.035 * s, 0.014 * s, 0.062 * s); this.head.add(g);
      const ball = ell(0.021 * s, 0.021 * s, 0.014 * s, mat(0xc7d968, { rough: 0.25, emissive: 0x4a5a10, ei: 0.35 }), 16); g.add(ball);
      const pup = ell(0.0045 * s, 0.017 * s, 0.003 * s, mat(0x050505, {}), 8); pup.position.z = 0.0135 * s; g.add(pup);
      const hl = ell(0.003 * s, 0.003 * s, 0.002 * s, new THREE.MeshBasicMaterial({ color: 0xffffff }), 6); hl.position.set(0.006 * s, 0.007 * s, 0.015 * s); g.add(hl);
      const lid = mesh(new THREE.SphereGeometry(0.0225 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mFur); lid.scale.z = 0.8; const lg = new THREE.Group(); lg.add(lid); g.add(lg); this.eye[sd < 0 ? 'L' : 'R'] = { g, ball, lg }; }
    // bıyık
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CylinderGeometry(0.0005 * s, 0.0008 * s, 0.09 * s, 4), mat(0xf4f4f0, {})); w.castShadow = false; w.position.set(sd * 0.065 * s, (-0.02 - i * 0.006) * s, 0.075 * s); w.rotation.z = sd * (Math.PI / 2 - 0.12 + i * 0.1); w.rotation.y = sd * -0.25; this.head.add(w); }
    // bacaklar
    this.leg = {}; const defs = { FL: [-1, 'chest', 0.12, 0.12], FR: [1, 'chest', 0.12, 0.12], RL: [-1, 'hip', 0.13, 0.13], RR: [1, 'hip', 0.13, 0.13] };
    for (const [k, [sd, par, l1, l2]] of Object.entries(defs)) { const r = 0.022 * s; const up = mesh(new THREE.CapsuleGeometry(r, l1 * s - 2 * r, 4, 10), mFur), lo = mesh(new THREE.CapsuleGeometry(r * 0.85, l2 * s - 1.7 * r, 4, 10), mFur), paw = ell(0.03 * s, 0.022 * s, 0.045 * s, mLight, 12), joint = ell(r * 1.05, r * 1.05, r * 1.05, mFur, 8); this.root.add(up, lo, paw, joint); this.leg[k] = { sd, par, up, lo, paw, joint, l1: l1 * s, l2: l2 * s, mid: V(), end: V() }; }
    // kuyruk (zincir)
    this.tail = []; const N = 10; for (let i = 0; i < N; i++) { const t = ell(0.02 * s * (1 - 0.15 * i / N), 0.02 * s, 0.032 * s, i > N - 3 ? mDark : (i % 3 === 1 ? mDark : mFur), 10); this.root.add(t); this.tail.push(t); }
    this.blinkT = []; let tt = 1.5; for (let i = 0; i < 60; i++) { tt += 2.2 + (i * 7919 % 100) / 40; this.blinkT.push(tt); }
    this.shadow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.scale.set(0.38 * s, 0.6 * s, 1); this.root.add(m); return m; })();
    this.hand = { L: { g: this.leg.FL.paw }, R: { g: this.leg.FR.paw } };
  }
  // poz karışımı: duruş, oturma, uzanma, arka ayaklar üstünde
  update(st) {
    const s = this.s, t = st.t, x = st.x ?? {}; this.root.position.set(st.pos[0], st.y0 ?? 0, st.pos[1]); this.root.rotation.y = st.yaw;
    const sit = clamp(st.sit ?? 0), lie = clamp(x.lie ?? 0), rear = clamp(x.rear ?? 0), crouch = clamp(x.crouch ?? 0); const stand = Math.max(0, 1 - Math.max(sit, lie, rear));
    const w = st.walk?.w ?? 0, ph = st.walk?.phase ?? 0; const wl = w * stand;
    const P = (a, b, c, d) => stand * a + sit * b + lie * c + rear * d;
    const breathe = Math.sin(t * 2.2) * 0.004 * s;
    // omuz (chest) ve kalça (hip) konumu/eğimi
    const chY = (P(0.235, 0.27, 0.12, 0.43) - crouch * 0.07) * s + breathe + w * Math.sin(4 * Math.PI * ph) * 0.006 * s, chZ = P(0.12, 0.07, 0.12, 0.0) * s, chR = P(0, -0.38, 0.02, -1.15);
    const hpY = (P(0.235, 0.105, 0.11, 0.2) - crouch * 0.05) * s, hpZ = P(-0.14, -0.14, -0.13, -0.13) * s, hpR = P(0, -0.5, 0, 0.3);
    this.chest.position.set(0, chY, chZ); this.chest.rotation.x = chR; this.hip.position.set(0, hpY, hpZ); this.hip.rotation.x = hpR;
    this.belly.position.copy(this.chest.position).lerp(this.hip.position, 0.55); this.belly.position.y -= 0.045 * s; this.belly.rotation.x = (chR + hpR) / 2;
    this.chestPatch.position.set(0, chY - 0.03 * s * (1 - rear * 0.5), chZ + 0.075 * s * Math.cos(chR)); this.chestPatch.position.y += Math.sin(-chR) * 0.075 * s * -0.0;
    // boyun & kafa: gövde önünde
    const fwd = V(0, Math.sin(-chR), Math.cos(chR)); const neckBase = this.chest.position.clone().addScaledVector(fwd, 0.1 * s); neckBase.y += 0.03 * s + (rear > 0.01 ? 0.03 * s : 0);
    this.neck.position.copy(neckBase); this.neck.rotation.x = chR * 0.7 + 0.5;
    const headPos = neckBase.clone().add(V(0, (0.045 + 0.07 * (sit + rear * 0.5)) * s, 0.065 * s * (1 - 0.5 * sit)));
    if (lie > 0.5) headPos.y -= 0.02 * s; this.head.position.copy(headPos);
    // bakış
    let yaw = 0, pitch = 0; this.root.updateMatrixWorld(true);
    if (st.look && (st.lookW ?? 1) > 0) { const lh = this.root.worldToLocal(st.look.clone()); const d = lh.sub(headPos); yaw = clamp(Math.atan2(d.x, d.z), -1.1, 1.1); pitch = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.7, 0.8); }
    this.head.rotation.set(pitch + (x.headPitch ?? 0) + Math.sin(t * 0.9) * 0.01 + chR * 0.0, yaw + (x.headYaw ?? 0) * 1.0, (x.headTilt ?? 0));
    // gözler: ciddi bakış (yarı kapalı), esneme/uyku için lid 0..1
    let blink = 0; for (const b of this.blinkT) { const d = t - b; if (d > -0.02 && d < 0.14) { blink = Math.sin(Math.PI * clamp((d + 0.02) / 0.16)); break; } }
    const lid = clamp((x.lid ?? 0.62)) * (1 - blink);
    for (const k of ['L', 'R']) { const E = this.eye[k]; E.lg.rotation.x = lerp(1.35, -0.9, clamp(lid)) ; E.ball.rotation.set(0, 0, 0); if (st.look) { E.ball.rotation.y = clamp(yaw * 0.0, -0.1, 0.1); } }
    // ağız / esneme / miyav
    const mo = clamp(x.mouth ?? 0); this.mouthM.scale.set(0.014 * s * (1 + 0.5 * mo), (0.002 + 0.03 * mo) * s, 0.006 * s * (1 + mo)); this.mouthM.position.y = (-0.032 - 0.012 * mo) * s; this.tongue.visible = mo > 0.35; this.tongue.position.y = (-0.04 - 0.012 * mo) * s;
    // kulaklar: kıpırdama
    const tw = x.earTwitch ?? 0; this.ear.L.rotation.z = 0.28 + Math.sin(t * 17) * 0.1 * tw - (x.earBack ?? 0) * 0.5; this.ear.R.rotation.z = -0.28 - Math.sin(t * 15 + 1) * 0.1 * tw + (x.earBack ?? 0) * 0.5;
    // bacak hedefleri
    const stride = 0.2 * s; this.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    const gaitPh = { FL: 0, RR: 0, FR: 0.5, RL: 0.5 };
    for (const [k, L] of Object.entries(this.leg)) {
      const front = k[0] === 'F', sd = L.sd; const parM = (front ? this.chest : this.hip); parM.updateMatrix();
      const shoulder = V(sd * 0.062 * s, -0.035 * s, front ? 0.03 * s : -0.02 * s).applyMatrix4(parM.matrix);
      // dinlenme ayak konumu poza göre
      let fx = sd * 0.07 * s, fy = 0.012 * s, fz = front ? chZ + 0.03 * s : hpZ - 0.02 * s;
      if (sit > 0) { const sx = sd * 0.06 * s, sy = 0.012 * s, sz = front ? 0.10 * s : -0.02 * s; fx = lerp(fx, sx, sit); fz = lerp(fz, sz, sit); }
      if (lie > 0) { const sz = front ? 0.2 * s : -0.02 * s; fx = lerp(fx, sd * 0.055 * s, lie); fz = lerp(fz, sz, lie); }
      if (rear > 0) { const sz = front ? 0.12 * s : -0.1 * s; fx = lerp(fx, sd * 0.07 * s, rear); fz = lerp(fz, sz, rear); }
      let fy2 = fy; if (wl > 0.001) { const u = (ph + gaitPh[k]) % 1; let gz, gy = 0; if (u < 0.5) gz = lerp(stride / 2, -stride / 2, u / 0.5); else { const v = (u - 0.5) / 0.5; gz = lerp(-stride / 2, stride / 2, smooth(v)); gy = 0.045 * s * Math.sin(Math.PI * v); } fz = lerp(fz, (front ? 0.12 * s : -0.14 * s) + gz, wl); fy2 = lerp(fy, fy + gy, wl); }
      let target = V(fx, fy2 + 0.02 * s, fz);
      const pawW = front ? (st.handW?.[sd < 0 ? 'L' : 'R'] ?? 0) : 0; const pawT = front ? st.handT?.[sd < 0 ? 'L' : 'R'] : null;
      if (pawT && pawW > 0) target.lerp(pawT.clone().applyMatrix4(inv), pawW);
      ik2(shoulder, target, L.l1, L.l2, V(0, 0.4, front ? -0.5 : -0.9), L.mid, L.end);
      seg(L.up, shoulder, L.mid, L.l1); seg(L.lo, L.mid, L.end, L.l2); L.joint.position.copy(L.mid); L.paw.position.copy(L.end).add(V(0, -0.012 * s, 0.014 * s));
      L.paw.rotation.x = pawT && pawW > 0.5 ? -0.5 : 0;
    }
    // kuyruk: kökten zincir, dalga + hedef yön
    const base = V(0, 0.0, -0.11 * s).applyMatrix4(this.hip.matrix); const tyaw = x.tailYaw ?? 0, tup = x.tailRaise ?? 0.35, tw2 = x.tailWave ?? 0.0, tcurl = x.tailCurl ?? 0;
    let p = base.clone(), dirA = Math.PI + 0.0; // arkaya doğru (−z)
    let heading = 0, pitchA = 0.35 + tup * 1.1; const N = this.tail.length;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); heading = tyaw * (0.25 + 0.75 * u) + Math.sin(t * 5 - i * 0.55) * 0.35 * tw2 * u; pitchA = (0.2 + tup * 1.2) * (1 - u * 0.5) - tcurl * u * 0.9 + Math.sin(t * 2 + i * 0.3) * 0.04;
      const d = V(Math.sin(heading) * Math.cos(pitchA) * 1, Math.sin(pitchA), -Math.cos(heading) * Math.cos(pitchA)).normalize(); const step = 0.034 * s;
      const np = p.clone().addScaledVector(d, step); const o = this.tail[i]; o.position.copy(p).addScaledVector(d, step * 0.5); o.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone()); p = np;
    }
    this.shadow.position.set(0, 0.004, 0.0); this.shadow.scale.set(lerp(0.34, 0.3, sit) * s, lerp(0.55, 0.38, Math.max(sit, lie)) * s, 1);
    this.neck.visible = true;
  }
}
