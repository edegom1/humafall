// Modern ofis: soğuk gri iç mekân, büyük ekranlar, kablolar, kahve bardakları, kedi tahtı (yatağı), duvar ekranı, kapı.
import * as THREE from 'three';
import { mat } from './rig.js';
import { V, tex, box, cyl, ellm, plane, makePaperCup, makePlant, makeChair, roundRect } from './props.js';

function seeded(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
const W = 9, D = 9, H = 3.2, ZB = -5;       // oda: x∈[-4.5,4.5], arka duvar z=-5, ön z=+4
export function buildOfis(scene) {
  const root = new THREE.Group(); scene.add(root); const R = seeded(7); const S = { root, anim: [], ref: {}, screens: {} };
  const wall = mat(0x6d737b, { rough: 0.9 }), wall2 = mat(0x565c64, { rough: 0.9 }), floorM = new THREE.MeshStandardMaterial({ color: 0x585e66, roughness: 0.38, metalness: 0.05 }), ceil = mat(0x7a8088, { rough: 0.95 });
  root.add(plane(W, 11, floorM, [0, 0, -0.5], [-Math.PI / 2, 0, 0])); root.add(plane(W, 11, ceil, [0, H, -0.5], [Math.PI / 2, 0, 0]));
  root.add(plane(W, H, wall, [0, H / 2, ZB], [0, 0, 0])); root.add(plane(11, H, wall2, [-W / 2, H / 2, -0.5], [0, Math.PI / 2, 0])); root.add(plane(11, H, wall2, [W / 2, H / 2, -0.5], [0, -Math.PI / 2, 0])); root.add(plane(W, H, wall, [0, H / 2, 5], [0, Math.PI, 0]));
  // şerit tavan ışıkları
  const lm = new THREE.MeshBasicMaterial({ color: 0xe9f0ff }); for (const z of [-4, -2, 0, 2]) for (const x of [-2.5, 0, 2.5]) root.add(box(1.4, 0.04, 0.22, lm, [x, H - 0.03, z], false));
  // pencere (sol duvar): gece şehir
  const city = tex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f4a'); g.addColorStop(0.6, '#3a3a78'); g.addColorStop(1, '#6b4f86'); x.fillStyle = g; x.fillRect(0, 0, w, h); const rr = seeded(3); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { x.globalAlpha = 0.3 + rr() * 0.7; x.fillRect(rr() * w, rr() * h * 0.5, 2, 2); } x.globalAlpha = 1; x.fillStyle = '#e9e6ff'; x.beginPath(); x.arc(w * 0.78, h * 0.2, 36, 0, 7); x.fill(); x.fillStyle = '#1a1840'; x.beginPath(); x.arc(w * 0.78 + 14, h * 0.2 - 8, 32, 0, 7); x.fill();
    for (let i = 0; i < 26; i++) { const bw = 40 + rr() * 70, bh = 110 + rr() * 230; const bx = i * 42 - 10; x.fillStyle = `rgb(${20 + rr() * 20},${22 + rr() * 20},${50 + rr() * 30})`; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = '#ffd98a'; for (let k = 0; k < 14; k++) if (rr() > 0.5) x.fillRect(bx + 6 + rr() * (bw - 14), h - bh + 8 + rr() * (bh - 16), 5, 7); } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.9), new THREE.MeshBasicMaterial({ map: city, toneMapped: false })); win.position.set(-W / 2 + 0.01, 1.7, -1.3); win.rotation.y = Math.PI / 2; root.add(win);
  for (const dz of [-2.7, -0.6, 1.5]) root.add(box(0.06, 1.95, 0.06, mat(0x2a2e34, { rough: 0.5 }), [-W / 2 + 0.04, 1.7, dz], false));
  root.add(box(0.06, 0.05, 5.5, mat(0x2a2e34, {}), [-W / 2 + 0.04, 2.67, -1.3], false)); root.add(box(0.06, 0.05, 5.5, mat(0x2a2e34, {}), [-W / 2 + 0.04, 0.75, -1.3], false));
  // ana çalışma masası (arka duvar boyunca)
  const wood = mat(0xb9a58a, { rough: 0.5 }), metal = mat(0x2d3036, { rough: 0.4, metal: 0.6 });
  const deskTop = box(5.2, 0.05, 0.85, wood, [-0.6, 0.75, ZB + 0.6]); root.add(deskTop); for (const x of [-3.1, 1.9]) root.add(box(0.05, 0.75, 0.8, metal, [x, 0.375, ZB + 0.6]));
  root.add(box(5.0, 0.4, 0.04, mat(0x3a3e45, {}), [-0.6, 0.55, ZB + 0.2], false));
  // monitörler
  const mkScr = (w, h) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, ctx: c.getContext('2d'), t }; };
  const monitor = (x, y, z, w, h, scr, ang = 0) => { const g = new THREE.Group(); g.add(box(w + 0.05, h + 0.05, 0.035, mat(0x16181c, { rough: 0.35 }), [0, 0, 0])); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: scr.t, toneMapped: false })); p.position.z = 0.019; g.add(p); g.add(box(0.07, 0.3, 0.05, metal, [0, -h / 2 - 0.1, -0.05])); g.add(box(0.4, 0.015, 0.22, metal, [0, -h / 2 - 0.25, -0.02])); g.position.set(x, y, z); g.rotation.y = ang; root.add(g); return g; };
  S.screens.main = mkScr(1.5, 0.84); S.screens.side = mkScr(1.0, 0.56); S.screens.side2 = mkScr(1.0, 0.56); S.screens.wall = mkScr(2.2, 1.24);
  monitor(-0.6, 1.3, ZB + 0.55, 1.5, 0.84, S.screens.main); monitor(-2.0, 1.2, ZB + 0.6, 1.0, 0.56, S.screens.side, 0.22); monitor(0.9, 1.2, ZB + 0.55, 1.0, 0.56, S.screens.side2, -0.2);
  // duvar ekranı (sunum): sağ taraf, arka duvarda
  const wallScr = new THREE.Group(); wallScr.add(box(2.3, 1.34, 0.05, mat(0x101216, { rough: 0.3 }), [0, 0, 0])); const wp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.24), new THREE.MeshBasicMaterial({ map: S.screens.wall.t, toneMapped: false })); wp.position.z = 0.028; wallScr.add(wp); wallScr.position.set(3.0, 1.4, ZB + 0.04); root.add(wallScr); S.ref.wallScreen = wallScr;
  // sunum masası (duvar ekranının önünde)
  root.add(box(2.6, 0.05, 1.0, mat(0xd6d9de, { rough: 0.35 }), [3.0, 0.75, ZB + 0.75])); for (const dx of [-1.15, 1.15]) for (const dz of [-0.4, 0.4]) root.add(box(0.05, 0.75, 0.05, metal, [3.0 + dx, 0.375, ZB + 0.75 + dz]));
  // klavye, fare, bardaklar, kablolar
  root.add(box(0.5, 0.015, 0.16, mat(0x1d1f23, {}), [-0.6, 0.78, ZB + 0.95], false)); const mouse = ellm(0.03, 0.015, 0.045, mat(0x1d1f23, {}), [-0.15, 0.785, ZB + 0.95]); root.add(mouse); S.ref.mouse = mouse;
  const cupCols = [0xf4f1ea, 0x3b6ea5, 0xe4577a, 0xf3c34a, 0x2a9d96, 0xf4f1ea, 0x8a3d4a];
  [[-2.7, 0.9], [-1.5, 1.0], [0.2, 0.85], [1.55, 0.95], [-0.95, 1.05], [3.5, 0.7], [2.5, 0.85]].forEach(([x, dz], i) => { const c = makePaperCup(); c.scale.setScalar(1.0); c.children[0].material = mat(cupCols[i % 7], { rough: 0.7 }); c.position.set(x, i < 5 ? 0.775 : 0.775, ZB + dz); root.add(c); });
  for (let i = 0; i < 5; i++) { const pts = [V(-1.3 + i * 0.5, 1.0, ZB + 0.4), V(-1.2 + i * 0.5, 0.7, ZB + 0.25), V(-1.0 + i * 0.6, 0.3, ZB + 0.2), V(-0.9 + i * 0.7, 0.01, ZB + 0.6 + R())]; const cb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 6), mat(i % 2 ? 0x15171a : 0xdadde2, { rough: 0.6 })); cb.castShadow = false; root.add(cb); }
  // kedi tahtı: kürsü + altın kadife yatak + yüksek sırt
  const throne = new THREE.Group(); const gold = mat(0xd9a43a, { rough: 0.55, emissive: 0x4a3008, ei: 0.35 }), vel = mat(0x9a2f4a, { rough: 0.9 });
  throne.add(box(0.7, 0.16, 0.62, mat(0x40454d, { rough: 0.6 }), [0, 0.08, 0])); const bed = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 14, 36), vel); bed.rotation.x = Math.PI / 2; bed.position.y = 0.2; bed.scale.set(1, 1, 1); bed.castShadow = true; throne.add(bed);
  const pad = cyl(0.27, 0.27, 0.07, mat(0xd7ccb7, { rough: 1 }), [0, 0.19, 0], 28); throne.add(pad); const back = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 14, 0, Math.PI, 0, Math.PI / 2), vel); back.scale.set(1, 1.5, 0.45); back.position.set(0, 0.17, -0.2); back.rotation.y = Math.PI; back.castShadow = true; throne.add(back);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), gold); const a = -0.8 + i * 0.4; sp.position.set(Math.sin(a) * 0.3, 0.62 + (i % 2 ? 0.04 : 0.08) + (i === 2 ? 0.06 : 0), -0.2 - Math.cos(a) * 0.02); throne.add(sp); }
  throne.add(box(0.5, 0.012, 0.4, gold, [0, 0.17, 0.05], false)); throne.position.set(1.95, 0.775, ZB + 0.6 + 0.15); throne.scale.setScalar(1.0); throne.rotation.y = 0.0; root.add(throne); S.ref.throne = throne;
  // sandalyeler (diğer çalışanlar), bitkiler, çöp kutusu, raf
  const chairAt = (x, z, ry) => { const c = makeChair(); c.position.set(x, 0, z); c.rotation.y = ry; c.scale.setScalar(1.05); root.add(c); return c; };
  S.chairMain = chairAt(-1.2, ZB + 1.55, Math.PI); S.chair2 = chairAt(-2.6, ZB + 1.55, Math.PI + 0.3);
  const p1 = makePlant(0.9, 60, 4); p1.position.set(-4.0, 0, ZB + 0.45); root.add(p1); S.anim.push((p, t) => p1.userData.sway(t)); const p2 = makePlant(0.7, 40, 9); p2.position.set(4.0, 0, ZB + 0.5); root.add(p2); S.anim.push((p, t) => p2.userData.sway(t + 2));
  // yapışkan notlar ve poster (arka duvar)
  const notes = tex(512, 256, (x, w, h) => { x.fillStyle = '#4a5058'; x.fillRect(0, 0, w, h); const cs = ['#f3d34a', '#f08aa6', '#7bd0e8', '#a6e08a']; const rr = seeded(5); for (let i = 0; i < 14; i++) { x.fillStyle = cs[i % 4]; x.save(); x.translate(20 + (i % 7) * 70, 20 + ((i / 7) | 0) * 100); x.rotate((rr() - 0.5) * 0.2); x.fillRect(0, 0, 56, 56); x.fillStyle = '#333'; for (let k = 0; k < 3; k++) x.fillRect(6, 10 + k * 12, 40 - k * 8, 3); x.restore(); } });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), new THREE.MeshBasicMaterial({ map: notes })); np.position.set(-2.8, 2.15, ZB + 0.01); root.add(np);
  // kapı (sağ duvar)
  const door = new THREE.Group(); door.add(box(0.05, 2.1, 1.0, mat(0x30343a, { rough: 0.5 }), [0, 1.05, 0.5])); door.position.set(W / 2 - 0.05, 0, -2.4); root.add(door); root.add(box(0.06, 2.15, 0.06, mat(0x20232a, {}), [W / 2 - 0.04, 1.08, -2.42], false)); root.add(box(0.06, 2.15, 0.06, mat(0x20232a, {}), [W / 2 - 0.04, 1.08, -1.38], false)); root.add(box(0.06, 0.06, 1.1, mat(0x20232a, {}), [W / 2 - 0.04, 2.15, -1.9], false));
  const dark = plane(1.0, 2.1, new THREE.MeshBasicMaterial({ color: 0x0b0c10 }), [W / 2 - 0.04, 1.05, -1.9], [0, -Math.PI / 2, 0]); root.add(dark); S.ref.door = door;
  // sarkıt lambalar
  for (const x of [-2, 1.2]) { const l = new THREE.Group(); l.add(cyl(0.004, 0.004, 0.8, mat(0x222, {}), [0, 0.4, 0], 4, false), ellm(0.16, 0.1, 0.16, new THREE.MeshBasicMaterial({ color: 0xfff1d6 }), [0, 0, 0])); l.position.set(x, 2.7, ZB + 1.2); root.add(l); }
  // sahne ekran çizim bağlantısı
  S.bind = (meta) => { S.fn = { main: meta.screen, side: meta.screenSide, side2: meta.screenSide2, wall: meta.wall }; };
  S.updateScreens = (t) => { for (const k of Object.keys(S.screens)) { const sc = S.screens[k], f = S.fn?.[k]; const w = sc.c.width, h = sc.c.height; if (f) f(sc.ctx, w, h, t); else { sc.ctx.fillStyle = '#111827'; sc.ctx.fillRect(0, 0, w, h); } sc.t.needsUpdate = true; } };
  S.update = (p, t) => { for (const f of S.anim) f(p, t); door.rotation.y = -(p.door ?? 0) * 1.4; };
  return S;
}
