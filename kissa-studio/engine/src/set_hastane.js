// Hastane seti: dış cadde, giriş kapısı, lobi (güvenlik masası), cam bölme, servis koridoru, pencere, bank ve saksı bitkisi.
import * as THREE from 'three';
import { mat } from './rig.js';
import { V, tex, box, cyl, ellm, plane, mbasic, makeBench, makeChair, makePlant, makeClock, makeSign, makeThermos, makeTeaGlass, makeTray, makePaperCup, roundRect } from './props.js';

const W = 5.0, HX = W / 2; // salon genişliği
const Z_ENT = 7.0, Z_PART = -2.0, Z_END = -12.0, H = 3.3;

function noiseTex(base, speck, w = 256, scale = 1, lines = false) {
  const t = tex(w, w, (x) => { x.fillStyle = base; x.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { x.fillStyle = speck[i % speck.length]; x.globalAlpha = 0.25; x.fillRect(Math.random() * w, Math.random() * w, 1 + Math.random() * 2, 1 + Math.random() * 2); } x.globalAlpha = 1;
    if (lines) { x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 2; x.strokeRect(0, 0, w, w); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(scale, scale); return t;
}
function seeded(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

export function buildHastane(scene) {
  const root = new THREE.Group(); scene.add(root); const R = seeded(21);
  const S = { root, anim: [], ref: {} };
  const matWall = mat(0xeae4d6, { rough: 0.9 }), matWain = mat(0x5f9a97, { rough: 0.7 }), matCeil = mat(0xf2f1ec, { rough: 0.95 });
  const floorCorr = new THREE.MeshStandardMaterial({ map: noiseTex('#aebcae', ['#9aa99b', '#bfcbbf', '#a3b2a5'], 256, 5, true), roughness: 0.32, metalness: 0.0, envMapIntensity: 0.9 });
  const floorLobby = new THREE.MeshStandardMaterial({ map: noiseTex('#d1cdc2', ['#c0bcb0', '#e0dcd2', '#b9b4a8'], 256, 5, true), roughness: 0.3, envMapIntensity: 0.9 });

  // --- zemin & tavan -------------------------------------------------------
  const fC = plane(W, Z_PART - Z_END, floorCorr, [0, 0, (Z_PART + Z_END) / 2], [-Math.PI / 2, 0, 0]); floorCorr.map.repeat.set(5, 13); root.add(fC);
  const fL = plane(W, Z_ENT - Z_PART, floorLobby, [0, 0, (Z_ENT + Z_PART) / 2], [-Math.PI / 2, 0, 0]); floorLobby.map.repeat.set(5, 9); root.add(fL);
  const ceil = plane(W, Z_ENT - Z_END, matCeil, [0, H, (Z_ENT + Z_END) / 2], [Math.PI / 2, 0, 0]); root.add(ceil);
  // --- duvarlar ------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const len = Z_ENT - Z_END, cz = (Z_ENT + Z_END) / 2;
    root.add(plane(len, H, matWall, [sx * HX, H / 2, cz], [0, -sx * Math.PI / 2, 0]));
    const wn = box(0.03, 1.12, len, matWain, [sx * (HX - 0.015), 0.56, cz]); root.add(wn);
    root.add(box(0.05, 0.05, len, mat(0xf4efe2, { rough: 0.6 }), [sx * (HX - 0.025), 1.14, cz], false));
    // korkuluk (tutunma barı)
    const rail = cyl(0.025, 0.025, Z_PART - Z_END - 0.4, mat(0xdfe3e6, { rough: 0.25, metal: 0.7 }), [sx * (HX - 0.07), 0.92, (Z_PART + Z_END) / 2], 12); rail.rotation.x = Math.PI / 2; root.add(rail);
  }
  { const x0 = -1.15, x1 = 1.15, y0 = 0.95, y1 = 2.55; const wallMat = matWall;
    root.add(plane(HX + x0, H, wallMat, [(-HX + x0) / 2, H / 2, Z_END]));  // sol
    root.add(plane(HX - x1, H, wallMat, [(x1 + HX) / 2, H / 2, Z_END]));    // sağ
    root.add(plane(x1 - x0, H - y1, wallMat, [0, (y1 + H) / 2, Z_END]));    // üst
    root.add(plane(x1 - x0, y0, wallMat, [0, y0 / 2, Z_END]));              // alt
    root.add(box(x1 - x0 + 0.0, y0, 0.02, matWain, [0, y0 / 2, Z_END + 0.012], false)); }
  // Giriş duvarının üst/yan dolgusu (kapı boşluğu dışında)
  // --- tavan ışıkları ------------------------------------------------------
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
  S.lampPos = [];
  for (const z of [6, 3, 0.5, -3, -5.5, -8, -10.5]) { const p = box(1.1, 0.04, 0.45, lightMat, [0, H - 0.03, z], false); root.add(p); S.lampPos.push([0, H - 0.2, z]); const g = plane(1.5, 0.7, new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.05, depthWrite: false }), [0, H - 0.04, z], [Math.PI / 2, 0, 0]); root.add(g); }
  // --- giriş cephesi (z = 7) ----------------------------------------------
  const facadeMat = mat(0xd9d0bf, { rough: 0.95 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xcfe4ea, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false });
  const alu = mat(0x9ea6ae, { rough: 0.35, metal: 0.8, env: 1.0 });
  const doorHalf = 1.2, doorH = 2.55;
  root.add(box(W, H - doorH, 0.3, facadeMat, [0, doorH + (H - doorH) / 2, Z_ENT + 0.15]));
  const sidePanel = (x0, x1, z, h, name) => { const w = x1 - x0, cx = (x0 + x1) / 2; const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat); gl.position.set(cx, h / 2, z); gl.renderOrder = 4; root.add(gl); root.add(box(w, 0.06, 0.07, alu, [cx, 0.03, z], false)); root.add(box(0.06, h, 0.07, alu, [x0, h / 2, z], false)); root.add(box(0.06, h, 0.07, alu, [x1, h / 2, z], false)); };
  sidePanel(-HX, -doorHalf, Z_ENT, doorH); sidePanel(doorHalf, HX, Z_ENT, doorH); root.add(box(2 * doorHalf + 0.1, 0.1, 0.12, alu, [0, doorH, Z_ENT])); root.add(box(HX * 2, 0.06, 0.1, alu, [0, doorH, Z_ENT], false));
  const slidingDoor = (zc, half, h, key) => { // iki kayar kanat; açılma 0..1
    const L = new THREE.Group(), Rr = new THREE.Group(); root.add(L, Rr); const pw = half;
    for (const [grp, sx] of [[L, -1], [Rr, 1]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(pw, h - 0.05), glassMat); gl.position.set(sx * pw / 2, h / 2, 0); gl.renderOrder = 4; grp.add(gl);
      grp.add(box(pw, 0.07, 0.06, alu, [sx * pw / 2, 0.04, 0], false), box(pw, 0.07, 0.06, alu, [sx * pw / 2, h - 0.04, 0], false), box(0.06, h, 0.06, alu, [sx * 0.03, h / 2, 0], false), box(0.06, h, 0.06, alu, [sx * (pw - 0.03), h / 2, 0], false));
      const sticker = box(pw - 0.08, 0.1, 0.004, mat(0xffffff, { opacity: 0.55, rough: 0.5 }), [sx * pw / 2, 1.15, 0.01], false); grp.add(sticker); grp.position.z = zc + (sx * 0.03); }
    S.anim.push((p) => { const o = p[key] ?? 0; L.position.x = -o * (pw * 0.98); Rr.position.x = o * (pw * 0.98); });
    return { L, Rr };
  };
  slidingDoor(Z_ENT, doorHalf, doorH, 'doorEntrance');
  // tabela: dış cephe
  const hs = makeSign(2.6, 0.5, (x, w, h) => { x.fillStyle = '#0f4f6e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 ' + Math.round(h * 0.46) + 'px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ŞEHİR HASTANESİ', w / 2, h * 0.52); }, false);
  hs.position.set(0, 2.92, Z_ENT + 0.31); root.add(hs);
  const hsI = makeSign(1.6, 0.3, (x, w, h) => { x.fillStyle = '#e9edf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0392b'; x.font = '800 ' + Math.round(h * 0.5) + 'px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GİRİŞ', w / 2, h * 0.52); }, false); hsI.position.set(0, 2.78, Z_ENT - 0.05); hsI.rotation.y = Math.PI; root.add(hsI);
  // --- cam bölme (z = -2): lobi / servis ---------------------------------------
  const pHalf = 0.95, pH = 2.6;
  sidePanel(-HX, -pHalf, Z_PART, pH); sidePanel(pHalf, HX, Z_PART, pH); root.add(box(HX * 2, H - pH, 0.18, mat(0xdfe6e4, { rough: 0.9 }), [0, pH + (H - pH) / 2, Z_PART]));
  slidingDoor(Z_PART, pHalf, pH, 'doorPartition');
  const ward = makeSign(1.5, 0.3, (x, w, h) => { x.fillStyle = '#1f6e5f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 ' + Math.round(h * 0.42) + 'px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SERVİS · 2. KORİDOR', w / 2, h * 0.52); }, false);
  ward.position.set(0, 2.82, Z_PART + 0.1); root.add(ward);
  const visit = makeSign(0.62, 0.42, (x, w, h) => { x.fillStyle = '#f7f3e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#16465e'; x.fillRect(0, 0, w, h * 0.3); x.fillStyle = '#fff'; x.font = '800 ' + Math.round(h * 0.13) + 'px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ZİYARET SAATLERİ', w / 2, h * 0.16); x.fillStyle = '#16465e'; x.font = '800 ' + Math.round(h * 0.22) + 'px Inter, sans-serif'; x.fillText('14:00 – 15:00', w / 2, h * 0.52); x.font = '500 ' + Math.round(h * 0.09) + 'px Inter, sans-serif'; x.fillStyle = '#333'; x.fillText('Her gün', w / 2, h * 0.78); }, false);
  visit.position.set(HX - 0.02, 1.72, -3.6); visit.rotation.y = -Math.PI / 2; root.add(visit);
  // --- servis koridoru: kapılar, saat, pencere --------------------------------
  const doorM = mat(0xb7c6c0, { rough: 0.6 });
  [-4.0, -6.2, -8.4].forEach((z, i) => { const d = box(0.06, 2.1, 1.0, doorM, [-HX + 0.03, 1.05, z]); root.add(d); const sl = box(0.03, 0.9, 0.18, mat(0x6f8f9c, { rough: 0.1, metal: 0.2 }), [-HX + 0.07, 1.45, z], false); root.add(sl); const num = makeSign(0.2, 0.1, (x, w, h) => { x.fillStyle = '#1c2a33'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 ' + Math.round(h * 0.6) + 'px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(212 + i * 2), w / 2, h / 2); }, false); num.position.set(-HX + 0.07, 2.28, z); num.rotation.y = Math.PI / 2; root.add(num);
    root.add(box(0.05, 2.18, 0.06, mat(0xe9e9e4, {}), [-HX + 0.04, 1.09, z - 0.53], false), box(0.05, 2.18, 0.06, mat(0xe9e9e4, {}), [-HX + 0.04, 1.09, z + 0.53], false)); });
  // pencere (uç duvar): dışarıda sonbahar bahçesi
  const gardenTex = tex(1024, 768, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3f6fa'); g.addColorStop(0.55, '#e6edf3'); g.addColorStop(1, '#c9d3c0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rr = seeded(5); for (let i = 0; i < 520; i++) { const px = rr() * w, py = h * 0.1 + rr() * h * 0.55; const r = 14 + rr() * 38; const cols = ['#d9892b', '#e3a93a', '#c4602a', '#a7b043', '#e5c24f']; x.fillStyle = cols[(rr() * 5) | 0]; x.globalAlpha = 0.55 + rr() * 0.35; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#6a5640'; x.fillRect(w * 0.18, h * 0.3, 18, h * 0.5); x.fillRect(w * 0.55, h * 0.25, 22, h * 0.55); x.fillRect(w * 0.82, h * 0.35, 16, h * 0.45); x.fillStyle = '#bfc9ad'; x.fillRect(0, h * 0.78, w, h * 0.22); });
  const winX0 = -1.15, winX1 = 1.15, winY0 = 0.95, winY1 = 2.55;
  const garden = new THREE.Mesh(new THREE.PlaneGeometry(winX1 - winX0, winY1 - winY0), new THREE.MeshBasicMaterial({ map: gardenTex, toneMapped: false, color: 0xffffff })); garden.position.set(0, (winY0 + winY1) / 2, Z_END - 0.12); root.add(garden); S.ref.garden = garden;
  const wf = mat(0xf0eee8, { rough: 0.5 }); root.add(box(winX1 - winX0 + 0.16, 0.08, 0.14, wf, [0, winY1 + 0.04, Z_END + 0.05]), box(winX1 - winX0 + 0.16, 0.08, 0.14, wf, [0, winY0 - 0.04, Z_END + 0.05]), box(0.08, winY1 - winY0, 0.14, wf, [winX0 - 0.04, (winY0 + winY1) / 2, Z_END + 0.05]), box(0.08, winY1 - winY0, 0.14, wf, [winX1 + 0.04, (winY0 + winY1) / 2, Z_END + 0.05]), box(0.05, winY1 - winY0, 0.1, wf, [0, (winY0 + winY1) / 2, Z_END + 0.04]), box(winX1 - winX0, 0.05, 0.1, wf, [0, 1.75, Z_END + 0.04]));
  root.add(box(winX1 - winX0 + 0.3, 0.05, 0.28, wf, [0, winY0 - 0.09, Z_END + 0.1]));
  const wg = new THREE.Mesh(new THREE.PlaneGeometry(winX1 - winX0, winY1 - winY0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.04, depthWrite: false })); wg.position.set(0, (winY0 + winY1) / 2, Z_END + 0.03); root.add(wg);
  // saat (uç duvar, pencere üstü)
  const clock = makeClock(0.2); clock.position.set(0, 2.9, Z_END + 0.02); root.add(clock); S.clock = clock; clock.userData.setTime(14, 50);
  // bank + bitki + tepsi
  const bench = makeBench(1.8); bench.position.set(0.0, 0, -9.2); bench.rotation.y = Math.PI; root.add(bench); S.bench = bench;
  const plant = makePlant(1.0, 110, 4); plant.position.set(1.55, 0, -9.4); root.add(plant); S.plant = plant; S.anim.push((p, t) => plant.userData.sway(t));
  // ikinci saksı ve diğer detaylar
  const plant2 = makePlant(0.6, 40, 9); plant2.position.set(-2.1, 0, -11.2); root.add(plant2); S.anim.push((p, t) => plant2.userData.sway(t + 2));
  for (const z of [-4.9, -5.6]) { const c = makeChair(); c.position.set(HX - 0.4, 0, z); c.rotation.y = -Math.PI / 2; root.add(c); }
  // tekerlekli sandalye
  const wc = new THREE.Group(); const wm = mat(0x2d3640, { rough: 0.5, metal: 0.4 });
  wc.add(box(0.46, 0.05, 0.42, mat(0x2b3a4a, { rough: 0.8 }), [0, 0.5, 0])); wc.add(box(0.46, 0.4, 0.04, mat(0x2b3a4a, { rough: 0.8 }), [0, 0.74, -0.2]));
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.017, 8, 28), wm); w.rotation.y = Math.PI / 2; w.position.set(sx * 0.28, 0.3, -0.05); wc.add(w); const sw = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 16), wm); sw.rotation.y = Math.PI / 2; sw.position.set(sx * 0.24, 0.09, 0.28); wc.add(sw); wc.add(box(0.03, 0.03, 0.4, wm, [sx * 0.22, 0.65, 0.0])); }
  wc.position.set(HX - 0.55, 0, -6.6); wc.rotation.y = -Math.PI / 2 + 0.2; root.add(wc);
  // ilan panosu
  const bb = makeSign(1.0, 0.7, (x, w, h) => { x.fillStyle = '#c9a674'; x.fillRect(0, 0, w, h); const c = ['#f7f7f2', '#e9f0f7', '#fbeeb5', '#f4d9d9']; for (let i = 0; i < 8; i++) { x.fillStyle = c[i % 4]; x.fillRect(30 + (i % 4) * 160, 30 + ((i / 4) | 0) * 160, 130, 130); x.fillStyle = '#444'; for (let k = 0; k < 5; k++) x.fillRect(42 + (i % 4) * 160, 48 + ((i / 4) | 0) * 160 + k * 20, 100 - (k % 3) * 18, 5); } }, false); bb.position.set(HX - 0.02, 1.55, -8.3); bb.rotation.y = -Math.PI / 2; root.add(bb);
  // yangın söndürücü
  const fe = new THREE.Group(); fe.add(cyl(0.06, 0.06, 0.34, mat(0xb52a24, { rough: 0.35, metal: 0.4 }), [0, 0.17, 0], 14)); fe.add(cyl(0.02, 0.03, 0.06, mat(0x222, {}), [0, 0.37, 0], 10)); fe.position.set(HX - 0.12, 0.45, -7.4); root.add(fe);
  // --- lobi: güvenlik masası -------------------------------------------------
  const desk = new THREE.Group(); const dm = mat(0x6b4a33, { rough: 0.55 }), dtop = mat(0xe8e2d4, { rough: 0.35 });
  desk.add(box(2.6, 1.0, 0.7, dm, [0, 0.5, 0])); desk.add(box(2.7, 0.05, 0.8, dtop, [0, 1.02, 0])); desk.add(box(0.7, 0.16, 0.5, mat(0x6b4a33, { rough: 0.5 }), [-0.9, 1.12, 0.16]));
  const mon = (x, ang) => { const g = new THREE.Group(); g.add(box(0.5, 0.31, 0.03, mat(0x15171b, { rough: 0.4 }), [0, 0.27, 0]), box(0.05, 0.14, 0.04, mat(0x15171b, {}), [0, 0.07, 0]), box(0.22, 0.015, 0.14, mat(0x15171b, {}), [0, 0.01, 0])); const scr = plane(0.46, 0.27, new THREE.MeshBasicMaterial({ color: 0x1b2a22 }), [0, 0.27, 0.017]); g.add(scr); g.position.set(x, 1.045, 0); g.rotation.y = ang; return { g, scr }; };
  const m1 = mon(0.2, Math.PI), m2 = mon(0.78, Math.PI + 0.15); desk.add(m1.g, m2.g); S.ref.monitor1 = m1.scr; S.ref.monitor2 = m2.scr;
  const kb = box(0.36, 0.015, 0.12, mat(0x25282d, {}), [0.35, 1.05, -0.2], false); desk.add(kb);
  const tm = makeTeaGlass(1); tm.position.set(-0.7, 1.05, -0.12); desk.add(tm); tm.userData.fill(0.4);
  desk.position.set(-1.15, 0, 1.6); root.add(desk); S.desk = desk;
  const chair = new THREE.Group(); const cm = mat(0x1d2024, { rough: 0.6 }); chair.add(box(0.5, 0.08, 0.5, cm, [0, 0.5, 0]), box(0.48, 0.55, 0.07, cm, [0, 0.82, -0.25]), cyl(0.03, 0.03, 0.4, mat(0x888, { metal: 0.8 }), [0, 0.25, 0], 8)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.28, 0.025, 0.04, mat(0x333, {}), [Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14]); l.rotation.y = -a; chair.add(l); }
  chair.position.set(-1.15, 0, 0.55); chair.rotation.y = Math.PI * 0.0; root.add(chair); S.chair = chair;
  // lobi: bekleme koltukları, bitki, ilanlar
  const lb = makeBench(1.6); lb.position.set(HX - 0.45, 0, 1.5); lb.rotation.y = -Math.PI / 2; root.add(lb);
  const lp = makePlant(0.85, 70, 12); lp.position.set(HX - 0.45, 0, 5.4); root.add(lp); S.anim.push((p, t) => lp.userData.sway(t + 4));
  const info = makeSign(0.9, 0.6, (x, w, h) => { x.fillStyle = '#12506b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 ' + Math.round(h * 0.17) + 'px Inter'; x.textAlign = 'left'; x.textBaseline = 'middle'; ['Bilgi', 'Poliklinik → 1. Kat', 'Servisler → 2. Kat', 'Acil ←'].forEach((s, i) => x.fillText(s, w * 0.08, h * (0.14 + i * 0.22))); }, false); info.position.set(-HX + 0.02, 1.9, 0.8); info.rotation.y = Math.PI / 2; root.add(info);
  // --- DIŞARISI ---------------------------------------------------------------
  const out = new THREE.Group(); root.add(out);
  const pave = new THREE.MeshStandardMaterial({ map: noiseTex('#b6ad9e', ['#a39a8b', '#c4bbac'], 256, 14, true), roughness: 0.45, envMapIntensity: 0.8 }); pave.map.repeat.set(10, 22);
  out.add(plane(40, 60, pave, [0, 0, Z_ENT + 30], [-Math.PI / 2, 0, 0]));
  out.add(plane(40, 30, mat(0x4a4a4e, { rough: 0.6 }), [0, 0.002, Z_ENT + 36], [-Math.PI / 2, 0, 0]));
  out.add(box(40, 0.14, 0.2, mat(0xcfc9bd, {}), [0, 0.07, Z_ENT + 21]));
  const facadeWide = box(40, 12, 0.5, facadeMat, [0, 6, Z_ENT + 0.01]); // dış cephe geniş duvar (kapı boşluğu hariç cam kısım dışında)
  out.add(box(18, H + 2, 0.3, facadeMat, [-HX - 9, (H + 2) / 2, Z_ENT + 0.15]), box(18, H + 2, 0.3, facadeMat, [HX + 9, (H + 2) / 2, Z_ENT + 0.15]), box(W, 4, 0.3, facadeMat, [0, H + 2, Z_ENT + 0.15]));
  // sonbahar ağaçları, lamba, yapraklar
  const treeM = mat(0x5a4636, { rough: 1 }); const lc = [0xd9892b, 0xe3a93a, 0xc4602a, 0xa7b043, 0xe5c24f];
  const tree = (x, z, s) => { const g = new THREE.Group(); g.add(cyl(0.14 * s, 0.2 * s, 3 * s, treeM, [0, 1.5 * s, 0], 8)); for (let i = 0; i < 9; i++) { const c = ellm((0.9 + R() * 0.7) * s, (0.8 + R() * 0.5) * s, (0.9 + R() * 0.7) * s, mat(lc[(R() * 5) | 0], { rough: 0.9 }), [(R() - 0.5) * 2.0 * s, (3.2 + R() * 1.6) * s, (R() - 0.5) * 2.0 * s], 10); g.add(c); } g.position.set(x, 0, z); out.add(g); S.anim.push((p, t) => { g.rotation.z = Math.sin(t * 0.6 + x) * 0.006; }); };
  tree(-5.5, 11.5, 1.4); tree(6, 12.5, 1.5); tree(-11, 15, 1.7); tree(10.5, 18, 1.6); tree(-4.2, 20, 1.5); tree(14, 22, 1.7); tree(2, 26, 1.9); tree(-14, 25, 1.8);
  const lamp = new THREE.Group(); lamp.add(cyl(0.05, 0.07, 4.8, mat(0x3a3f46, { rough: 0.5, metal: 0.6 }), [0, 2.4, 0], 10)); const hd = box(0.5, 0.1, 0.24, mat(0x2b3036, {}), [0.25, 4.8, 0]); lamp.add(hd); lamp.position.set(3.6, 0, 11); out.add(lamp);
  const leafMat = lc.map((c) => mat(c, { rough: 0.9, side: THREE.DoubleSide })); const leaves = [];
  for (let i = 0; i < 120; i++) { const l = ellm(0.05, 0.003, 0.035, leafMat[i % 5], [(R() - 0.5) * 9, 0.012, 7.6 + R() * 8], 6); l.rotation.y = R() * 6; l.castShadow = false; out.add(l); }
  // dış bank
  const ob = makeBench(1.8); ob.position.set(-3.2, 0, 8.6); ob.rotation.y = Math.PI * 0.5 + 0.5; out.add(ob);
  // Gökyüzü
  const skyTex = tex(512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb3c6'); g.addColorStop(0.5, '#d4dde3'); g.addColorStop(0.7, '#efe9dc'); g.addColorStop(1, '#efe9dc'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.4), 80 + Math.random() * 120, 14 + Math.random() * 24, 0, 0, 7); x.fill(); } });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })); root.add(sky); S.ref.sky = sky;
  // çevredeki apartmanlar (siluet)
  for (let i = 0; i < 9; i++) { const b = box(5 + R() * 6, 7 + R() * 14, 4, mat(new THREE.Color().setHSL(0.09, 0.12, 0.62 + R() * 0.12).getHex(), { rough: 1 }), [-40 + i * 10 + R() * 3, 0, Z_ENT + 46 + R() * 8]); b.position.y = b.geometry.parameters.height / 2; out.add(b); }
  // --- sis & ışık hüzmeleri -------------------------------------------------
  const shaftTex = tex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,248,230,0.0)'); g.addColorStop(0.2, 'rgba(255,248,230,0.55)'); g.addColorStop(1, 'rgba(255,248,230,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); });
  S.shafts = new THREE.Group(); for (let i = 0; i < 4; i++) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 5.5), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); sh.position.set(-0.7 + i * 0.5, 1.5, -10.4); sh.rotation.set(Math.PI / 2 - 0.45, 0, 0.0); sh.rotation.order = 'YXZ'; sh.rotation.x = -(Math.PI / 2) + 1.05; S.shafts.add(sh); } root.add(S.shafts);
  // toz zerreleri
  const dustGeo = new THREE.BufferGeometry(); const dn = 140; const dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) { dp[i * 3] = (R() - 0.5) * 2.4; dp[i * 3 + 1] = R() * 2.8; dp[i * 3 + 2] = -12 + R() * 6; } dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff4dc, size: 0.016, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true })); root.add(dust); S.anim.push((p, t) => { const a = dust.geometry.attributes.position; for (let i = 0; i < dn; i++) { a.setY(i, (dp[i * 3 + 1] + t * 0.03 * (1 + (i % 5) * 0.3)) % 2.8); a.setX(i, dp[i * 3] + Math.sin(t * 0.3 + i) * 0.05); } a.needsUpdate = true; });
  S.update = (p, t) => { for (const f of S.anim) f(p, t); };
  return S;
}
export { Z_ENT, Z_PART, Z_END, HX, H as HALL_H };
