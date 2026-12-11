// Yönetmen: hikâye zaman çizelgesini deterministik olarak kare kare değerlendirir ve çizer.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { Character, EXPR, mat } from './rig.js';
import { buildHastane } from './set_hastane.js';
import { buildOfis } from './set_ofis.js';
import { Cat } from './rig_cat.js';
import { makeTeaGlass, makeThermos, makePaperCup, makeTray, makeFlowers, V } from './props.js';
import { Track, EASE, clamp, lerp, mix, smooth } from './util.js';
import { LIGHTS } from './lighting.js';
import { Compositor } from './compositor.js';

const SETS = { hastane: buildHastane, ofis: buildOfis };

export async function boot({ story, timing, lipsync, W, H, fps, canvas, overlayEl, quality = 1 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // tonemap/gamma compositor'da
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; // IBL pahalı: yalnızca parlak/metal malzemelere uygulanır
  scene.environment = null;

  const meta = story.meta; const set = SETS[meta.set](scene);
  if (set.bind) set.bind(meta);
  const A = {}; const actorTracks = {};
  const T = timing;
  const comp = new Compositor(renderer, W, H);

  // --- ışıklar ---------------------------------------------------------------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1); key.castShadow = true; const SM = Math.round(1024 * (quality >= 1 ? 2 : 1)); key.shadow.mapSize.set(SM, SM); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, near: 0.5, far: 30 }); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); scene.add(fill, fill.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5); scene.add(rim, rim.target);
  const lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffffff, 0, 8, 2); scene.add(l); return l; });

  // --- karakterler -------------------------------------------------------------
  for (const [name, spec] of Object.entries(meta.actors)) { const c = spec.kind === 'cat' ? new Cat({ ...spec, name }) : new Character({ ...spec, name }); scene.add(c.root); A[name] = c; actorTracks[name] = { trk: {}, talk: [], vis: new Track() }; }
  // --- nesneler ------------------------------------------------------------
  const PR = {}; const propTracks = {};
  const makers = { glass: makeTeaGlass, thermos: makeThermos, cup: makePaperCup, tray: makeTray, flowers: makeFlowers };
  for (const [name, d] of Object.entries(meta.props ?? {})) { const o = makers[d.type](d.scale ?? 1); scene.add(o); PR[name] = o; propTracks[name] = { trk: {} }; o.userData.steamTex = null; }
  // buhar sprite'ları
  const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const steamers = []; for (const [name, d] of Object.entries(meta.props ?? {})) if (d.type === 'glass' || d.type === 'cup') { const sp = []; for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 6; scene.add(s); sp.push(s); } steamers.push({ name, sp, top: d.type === 'glass' ? 0.1 : 0.1 }); }
  const streamM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.MeshStandardMaterial({ color: 0xa8420a, roughness: 0.1, transparent: true, opacity: 0.85, emissive: 0x5a1a00 })); streamM.visible = false; scene.add(streamM);

  // --- takip eden çözümleyiciler ---------------------------------------------
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const camPosNow = new THREE.Vector3();
  function resolveTarget(v, t) { // -> THREE.Vector3 (dünya)
    if (Array.isArray(v)) return new THREE.Vector3(v[0], v[1], v[2]);
    if (v === 'cam') return camPosNow.clone();
    if (v && v.rel) { const c = A[v.rel]; c.root.updateMatrixWorld(true); return new THREE.Vector3(...v.p).applyMatrix4(c.root.matrixWorld); }
    if (v && v.head) { const c = A[v.head]; c.root.updateMatrixWorld(true); const p = c.head.getWorldPosition(new THREE.Vector3()); if (v.p) p.add(new THREE.Vector3(...v.p)); return p; }
    if (v && v.prop) { const o = PR[v.prop]; o.updateMatrixWorld(true); const p = o.getWorldPosition(new THREE.Vector3()); if (v.p) p.add(new THREE.Vector3(...v.p)); return p; }
    if (v && v.pl) { const o = PR[v.pl]; o.updateMatrixWorld(true); return new THREE.Vector3(...v.p).applyMatrix4(o.matrixWorld); }
    if (v && v.hand) { const c = A[v.hand]; c.root.updateMatrixWorld(true); return c.hand[v.side || 'R'].g.getWorldPosition(new THREE.Vector3()); }
    if (v && v.mouth) { const c = A[v.mouth]; c.root.updateMatrixWorld(true); const p = c.head.localToWorld(new THREE.Vector3(0, -0.07 * c.hs, 0.19 * c.hs)); if (v.p) p.add(new THREE.Vector3(...v.p)); return p; }
    return null;
  }
  // Çözümlenmiş (vektör) iz değeri: iki ucu da çözümleyip karıştırır
  function evalTarget(track, t) {
    const sg = track.seg(t); if (!sg) return null; const ra = sg.a == null ? null : resolveTarget(sg.a, t), rb = sg.b == null ? null : resolveTarget(sg.b, t);
    if (!ra && !rb) return null; if (!ra) return rb; if (!rb) return ra; return sg.u >= 1 ? rb : sg.u <= 0 ? ra : ra.lerp(rb, sg.u);
  }
  const exprVec = (n) => (typeof n === 'string' ? EXPR[n] : n) ?? EXPR.neutral;

  // --- Hikâye API'si -----------------------------------------------------------
  const E = {
    T, meta, W, H, fps,
    actor(name) { const tr = actorTracks[name]; const START = { sit: 0.9, seatH: 0.5, lean: 0.6, twist: 0.5, expr: 0.45, look: 0.4, lookW: 0.4, hwL: 0.5, hwR: 0.5, handL: 0.5, handR: 0.5, gripL: 0.35, gripR: 0.35, palmL: 0.3, palmR: 0.3, headPitch: 0.5, headYaw: 0.5, eyePitch: 0.3, eyeYaw: 0.3, lapHands: 0.5, blink: 0.1 };
      const api = { key(t, o, ease, dur) { for (const [k, v] of Object.entries(o)) { const trk = (tr.trk[k] ??= new Track()); const st = k in START && ease !== 'linear'; if (st) trk.key(t, v, 'inOut', 'start', dur ?? START[k]); else trk.key(t, v, ease ?? 'inOut', 'arrive'); } return api; },
      show(t, on = 1) { tr.vis.key(t, on, 'hold'); return api; },
      talk(t0, lineId) { tr.talk.push({ t0, id: lineId }); return api; } }; tr.vis.key(-1e6, 1, 'hold'); return api; },
    prop(name) { const tr = propTracks[name]; const H = new Set(['attach', 'vis', 'stream', 'streamTo']); const api = { key(t, o, ease = 'inOut') { for (const [k, v] of Object.entries(o)) (tr.trk[k] ??= new Track()).key(t, v, H.has(k) ? 'hold' : ease, 'arrive'); return api; } }; return api; },
    world: (() => { const trk = {}; const api = { trk, key(t, o, ease = 'inOut') { for (const [k, v] of Object.entries(o)) (trk[k] ??= new Track()).key(t, v, k === 'clock' ? 'linear' : ease, 'arrive'); return api; } }; return api; })(),
    shots: [], overlays: [], sfxList: [],
    sfx(t, name, o = {}) { E.sfxList.push({ t, name, ...o }); return E; },
    shot(id, t0, t1, o) { E.shots.push({ id, t0, t1, ...o }); return E; },
    overlay(o) { E.overlays.push(o); return E; },
  };
  scene.traverse((o) => { if (!o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if ((m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) && (m.metalness > 0.3 || m.isMeshPhysicalMaterial || m.userData.useEnv)) { m.envMap = envTex; } });
  story.build(E);
  E.shots.sort((a, b) => a.t0 - b.t0);

  // yürüme için kümülatif mesafe tabloları
  const DT = 1 / 60; const walkTab = {};
  const duration = meta.duration;
  function buildWalk(name) { const tr = actorTracks[name].trk.pos; if (!tr) return null; const n = Math.ceil(duration / DT) + 2; const d = new Float32Array(n); const sp = new Float32Array(n); let prev = tr.eval(0), acc = 0; for (let i = 0; i < n; i++) { const p = tr.eval(i * DT); const dd = Math.hypot(p[0] - prev[0], p[1] - prev[1]); acc += dd; d[i] = acc; sp[i] = dd / DT; prev = p; } return { d, sp }; }
  for (const name of Object.keys(A)) walkTab[name] = buildWalk(name);
  const lip = lipsync || {};
  function envAt(id, tt) { const e = lip[id]; if (!e) return 0; const f = tt * e.fps; if (f < 0 || f >= e.env.length - 1) return 0; const i = f | 0; return lerp(e.env[i], e.env[i + 1], f - i); }

  // --- kare değerlendirme -----------------------------------------------------
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 220);
  const camSplit = [new THREE.PerspectiveCamera(30, W / (H / 2), 0.05, 220), new THREE.PerspectiveCamera(30, W / (H / 2), 0.05, 220)];
  function shotAt(t) { let s = E.shots[0]; for (const x of E.shots) if (t >= x.t0) s = x; return s; }
  const shake = (t, a, f = 1) => [Math.sin(t * 1.7 * f + 1) * a + Math.sin(t * 3.1 * f) * a * 0.4, Math.sin(t * 1.3 * f + 2) * a + Math.cos(t * 2.7 * f) * a * 0.4, Math.sin(t * 0.9 * f + 5) * a * 0.5];
  function applyActors(t) {
    for (const [name, c] of Object.entries(A)) {
      const tr = actorTracks[name]; const g = tr.trk; const vis = tr.vis.eval(t) ?? 1; c.root.visible = vis > 0.5; if (!c.root.visible) continue;
      const num = (k, d = 0) => (g[k] ? g[k].eval(t) : d);
      const pos = g.pos ? g.pos.eval(t) : [0, 0];
      let walk = { w: 0, phase: 0 }; const wt = walkTab[name]; if (wt) { const i = clamp(Math.round(t / DT), 0, wt.d.length - 1); const sp = (wt.sp[Math.max(0, i - 2)] + wt.sp[i] + wt.sp[Math.min(wt.sp.length - 1, i + 2)]) / 3; walk = { w: smooth((sp - 0.10) / 0.35), phase: wt.d[i] / (2 * 0.60 * c.s) }; }
      const handT = {}, handW = { L: num('hwL'), R: num('hwR') }; for (const sd of ['L', 'R']) { const k = g['hand' + sd]; handT[sd] = k ? evalTarget(k, t) : null; if (!handT[sd]) handW[sd] = 0; }
      let look = g.look ? evalTarget(g.look, t) : null;
      // dudak senkronu
      let talk = 0, round = 0; for (const s of tr.talk) { const e = envAt(s.id, t - s.t0); if (e > 0) { talk = Math.pow(e, 0.85); round = (Math.sin((t - s.t0) * 9.3) > 0.55 ? 0.7 : 0) * e; break; } }
      const expr = g.expr ? g.expr.eval(t, exprVec) : EXPR.neutral;
      const KNOWN = new Set(['pos','yaw','sit','lean','twist','handL','handR','hwL','hwR','gripL','gripR','palmL','palmR','look','lookW','expr','seatH','headPitch','headYaw','eyePitch','eyeYaw','lapHands','blink','y0']); const xs = {}; for (const k of Object.keys(g)) if (!KNOWN.has(k)) xs[k] = g[k].eval(t);
      const st = { x: xs, y0: num('y0'), pos, yaw: num('yaw'), sit: num('sit'), lean: num('lean'), twist: num('twist'), walk, handT, handW, grip: { L: num('gripL', 0.15), R: num('gripR', 0.15) }, palm: { L: g.palmL?.eval(t), R: g.palmR?.eval(t) }, look, lookW: g.lookW ? g.lookW.eval(t) : 1, expr, talk, round, t, headPitch: num('headPitch'), headYaw: num('headYaw'), eyePitch: num('eyePitch'), eyeYaw: num('eyeYaw'), lapHands: g.lapHands ? g.lapHands.eval(t) : 1, seatH: num('seatH', 0.475), blink: g.blink ? g.blink.eval(t) : undefined };
      c.update(st);
    }
    for (const c of Object.values(A)) c.root.updateMatrixWorld(true);
  }
  const handWorld = (a, side) => A[a].hand[side].g.localToWorld(new THREE.Vector3(0, 0.055, 0.0));
  const propMode = (name, t) => { const g = propTracks[name].trk; return g.attach ? g.attach.eval(t) : null; };
  function poseProps(t) { // el ile bağlanmamış nesneler: doğrudan konum/dönüş
    for (const [name, o] of Object.entries(PR)) {
      const g = propTracks[name].trk; const vis = g.vis ? g.vis.eval(t) : 1; o.visible = vis > 0.5;
      if (!propMode(name, t)) { if (g.pos) o.position.fromArray(g.pos.eval(t)); if (g.rot) o.rotation.set(...g.rot.eval(t)); else o.rotation.set(0, 0, 0); }
      if (o.userData.fill) o.userData.fill(g.fill ? g.fill.eval(t) : 0.8);
      o.updateMatrixWorld(true);
    }
  }
  function attachProps(t) { // ele bağlı nesneler: el konumunu izler
    for (const [name, o] of Object.entries(PR)) { const att = propMode(name, t); if (!att) continue; const g = propTracks[name].trk; const p = handWorld(att.actor, att.hand); const off = g.attachOff ? g.attachOff.eval(t) : (att.off ?? [0, 0, 0]); o.position.set(p.x + off[0], p.y + off[1], p.z + off[2]); if (g.rot) o.rotation.set(...g.rot.eval(t)); else o.rotation.set(0, 0, 0); o.updateMatrixWorld(true); }
  }
  function effectsProps(t) {
    // buhar
    for (const s of steamers) { const o = PR[s.name]; const g = propTracks[s.name].trk; const amt = o.visible ? (g.steam ? g.steam.eval(t) : 0) : 0; const base = o.localToWorld(new THREE.Vector3(0, s.top, 0)); s.sp.forEach((sp, i) => { const u = (t * 0.35 + i / s.sp.length) % 1; sp.position.set(base.x + Math.sin(t * 1.5 + i * 2) * 0.012 * u * 2, base.y + 0.01 + u * 0.16, base.z + Math.cos(t * 1.1 + i) * 0.01 * u * 2); const sc = 0.03 + 0.05 * u; sp.scale.set(sc, sc * 1.4, 1); sp.material.opacity = amt * Math.sin(Math.PI * u) * 0.32; sp.visible = amt > 0.01; }); }
    // çay akışı
    streamM.visible = false; for (const [name, o] of Object.entries(PR)) { const g = propTracks[name].trk; if (g.stream && g.stream.eval(t) > 0.5 && g.streamTo) { const a = o.localToWorld(o.userData.spout.clone()); const b = resolveTarget(g.streamTo.eval(t, (v) => v), t); if (b) { const dir = b.clone().sub(a); const L = dir.length(); streamM.visible = true; streamM.position.copy(a).addScaledVector(dir, 0.5); streamM.scale.set(0.0045, L, 0.0045); streamM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); } } }
  }
  function applyWorld(t) {
    const w = E.world.trk; const p = {}; for (const k of Object.keys(w)) p[k] = w[k].eval(t);
    if (w.clock && set.clock && set.clock.userData) { const c = p.clock; set.clock.userData.setTime(Math.floor(c[0]), c[1]); }
    set.update({ doorEntrance: p.doorEntrance ?? 0, doorPartition: p.doorPartition ?? 0, door: p.door ?? 0 }, t); if (set.updateScreens) set.updateScreens(t);
    return p;
  }
  function applyLight(shot, t) {
    const L = { ...LIGHTS[shot.light ?? 'corridorFront'], ...(shot.lightOverride ?? {}) };
    const f = resolveTarget(shot.focus ?? [0, 1, 0], t) ?? new THREE.Vector3(0, 1, 0);
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    const set3 = (l, d) => { l.color.set(d.color); l.intensity = d.i; l.position.copy(f).add(new THREE.Vector3(...d.dir).multiplyScalar(d.dist ?? 8)); l.target.position.copy(f); l.target.updateMatrixWorld(); };
    set3(key, L.key); set3(fill, L.fill); set3(rim, L.rim); key.castShadow = L.shadow !== false;
    key.shadow.camera.left = -(L.shadowSize ?? 3); key.shadow.camera.right = (L.shadowSize ?? 3); key.shadow.camera.top = (L.shadowSize ?? 3); key.shadow.camera.bottom = -(L.shadowSize ?? 3); key.shadow.camera.updateProjectionMatrix();
    lamps.forEach((l, i) => { const d = (L.lamps ?? [])[i]; if (!d) { l.intensity = 0; return; } l.color.set(d.color); l.intensity = d.i; l.distance = d.dist ?? 8; const p = resolveTarget(d.pos, t); l.position.copy(p); });
     if (set.ref.sky) set.ref.sky.visible = L.sky !== false;
    if (set.shafts) set.shafts.visible = !!L.shafts; if (L.fog) { scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]); } else scene.fog = null;
    return L;
  }
  function camFor(shot, t, camObj) {
    const u = clamp((t - shot.t0) / Math.max(1e-6, shot.t1 - shot.t0)); const e = (EASE[shot.ease ?? 'inOut'])(u);
    const rv = (s) => resolveTarget(s, t); const pa = rv(shot.from.pos), pb = rv(shot.to?.pos ?? shot.from.pos), la = rv(shot.from.look), lb = rv(shot.to?.look ?? shot.from.look);
    const pos = pa.clone().lerp(pb, e), look = la.clone().lerp(lb, e); const fov = lerp(shot.from.fov ?? 30, shot.to?.fov ?? shot.from.fov ?? 30, e);
    const sk = shake(t, shot.shake ?? 0.004); pos.add(new THREE.Vector3(sk[0], sk[1], sk[2])); look.add(new THREE.Vector3(sk[1] * 0.5, sk[0] * 0.5, 0));
    camObj.position.copy(pos); camObj.up.set(0, 1, 0); camObj.lookAt(look); camObj.rotateZ((shot.roll ?? 0) + Math.sin(t * 0.7) * 0.002); camObj.fov = fov; camObj.updateProjectionMatrix();
  }
  // HTML bindirmeleri
  const ovEls = E.overlays.map((o) => { const el = document.createElement('div'); el.className = 'ov ' + (o.cls ?? ''); el.innerHTML = o.html; if (o.css) Object.assign(el.style, o.css); el.style.opacity = 0; overlayEl.appendChild(el); return el; });
  function applyOverlays(t) { E.overlays.forEach((o, i) => { const el = ovEls[i]; const fi = o.fadeIn ?? 0.25, fo = o.fadeOut ?? 0.25; let a = 0; if (t >= o.t0 && t <= o.t1) a = Math.min(clamp((t - o.t0) / Math.max(1e-6, fi)), clamp((o.t1 - t) / Math.max(1e-6, fo))); el.style.opacity = a; if (o.update) o.update(el, t); }); }

  function renderFrame(t) {
    const w = applyWorld(t);
    poseProps(t); applyActors(t); attachProps(t); effectsProps(t);
    const shot = shotAt(t); const L = applyLight(shot, t);
    const wm = w.warm ?? 0; let grade = L.grade ?? {}; if (wm > 0) { const GOLD = new THREE.Color(0xffc263); key.color.lerp(GOLD, wm); rim.color.lerp(GOLD, wm); rim.intensity *= 1 + wm; hemi.color.lerp(GOLD, wm * 0.4); const g0 = grade.gain ?? [1, 1, 1]; grade = { ...grade, gain: [g0[0] + 0.1 * wm, g0[1] + 0.02 * wm, g0[2] - 0.12 * wm], sat: (grade.sat ?? 1.05) + 0.12 * wm }; }
    const o = { exposure: (L.exposure ?? 1) * (w.exposure ?? 1), bloom: (L.bloom ?? 0.35) + 0.25 * wm, grade, fade: w.fade ?? 0, flash: w.flash ?? 0, vignette: L.vignette ?? 0.35, grain: L.grain ?? 0.03, t };
    if (shot.split) { for (let i = 0; i < 2; i++) { const s = shot.split[i]; camFor(s, t, camSplit[i]); camPosNow.copy(camSplit[i].position); const Lw = applyLight({ ...shot, light: s.light ?? shot.light, focus: s.focus ?? shot.focus }, t); renderer.shadowMap.needsUpdate = true; comp.renderSplit(scene, camSplit[i], i, { ...o, cctv: true, exposure: (Lw.exposure ?? 1) * (s.exposure ?? 1) }); } comp.finishSplit(o); }
    else { camFor(shot, t, cam); if (window.__cam) { const c = window.__cam; cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.fov = c[6] ?? 35; cam.updateProjectionMatrix(); } camPosNow.copy(cam.position); applyActors(t); attachProps(t); effectsProps(t); comp.render(scene, cam, o); }
    applyOverlays(t);
    return shot.id;
  }
  window.__renderer = renderer; window.__lamps = lamps; window.__key = key; window.__THREE = THREE; window.__camObj = cam; window.renderFrame = renderFrame; window.__tracks = actorTracks; window.__E = E; window.__A = A; window.__PR = PR; window.__scene = scene;
  return { renderFrame, E };
}
