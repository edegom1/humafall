// ---------------- BÖLÜM 2 EKLERİ ----------------
const POOL = { x: 2000, y: 968, rx: 470, ry: 80 };
const evAt = (sc, id, t, d, who) => sc.ev.find((e) => e.id === id && (!who || e.who === who) && t >= e.t && t < e.t + d);
function drop(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(40,90,160,.7)'; ctx.stroke(); ctx.restore(); }
function splash(ctx, x, y, u, s) { for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i - 10.5) * 0.11, v = (260 + (i * 53) % 200) * s; const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 900 * s * u * u; drop(ctx, px, py, (9 + (i % 4) * 3) * s, 1 - u); } ring(ctx, x, y, (40 + 260 * u) * s, 8 * s * (1 - u), '#e8f8ff', 1 - u); }
function fx2(ctx, sc, t, tq, cam, A, wp) {
  const c = sc.cfg; powerFX(ctx, sc, t, tq, cam, A, wp);
  // suya düşme sıçraması
  for (const e of sc.ev) if (e.id === 'su_sicrama' && t >= e.t && t < e.t + 1.1) { const who = A.ege && A.ege.sink > 0 ? A.ege : null; const [x, y] = wp(who ? who.x : POOL.x - 300, FEET + 10); splash(ctx, x, y, (t - e.t) / 1.1, cam.z); }
  // Damla Şakır: su hücumu
  const dg = evAt(sc, 'guc', t, 1.6, 'damlu'); if (dg && A.damlu) { const D0 = A.damlu, u = t - dg.t, tx = c.waterTo || D0.x + D0.face * 700; for (let i = 0; i < 14; i++) { const q = sat(u / 0.7 - i * 0.05); if (q <= 0 || q >= 1) continue; const [x, y] = wp(lerp(D0.x + D0.face * 60, tx, q), FEET - 110 - Math.sin(q * Math.PI) * 90 + Math.sin(i * 2.1) * 14); ctx.fillStyle = i % 2 ? 'rgba(120,210,255,.9)' : 'rgba(220,245,255,.95)'; ell(ctx, x, y, (34 - i) * cam.z, (22 - i * 0.6) * cam.z); ctx.fill(); drop(ctx, x + Math.sin(i * 3) * 30 * cam.z, y + 26 * cam.z, 7 * cam.z, 0.9); }
    if (u > 0.6 && u < 1.6) { const [x, y] = wp(tx, FEET - 130); splash(ctx, x, y, (u - 0.6), cam.z * 0.8); } }
  // Kırağı Ulumu: buz halkaları pompaya
  const bz = evAt(sc, 'buz_donma', t, 1.6); if (bz && A.bozkul) { const B = A.bozkul, u = t - bz.t, tx = c.pump || B.x + 600; const p = sat(u / 1.0); for (let i = 0; i < 6; i++) { const q = sat(p - i * 0.08); const [x, y] = wp(lerp(B.x + B.face * 90, tx, q), FEET - 120 - Math.sin(q * Math.PI) * 40); ring(ctx, x, y, (30 + i * 10) * cam.z, 6 * cam.z, '#c8f4ff', 1 - q * 0.6); } sparks(ctx, ...wp(tx, FEET - 140), 24, sat((u - 0.8) / 0.8), 7, 260 * cam.z); }
  // buhar: ateş + su aynı hedefte
  const f1 = sc.ev.find((e) => e.id === 'saldiri_firlatma'), w1 = sc.ev.find((e) => e.k === 'y' && e.who === 'damlu' && e.id === 'guc');
  if (f1 && w1 && c.pump) { const t0 = Math.max(f1.t, w1.t) + 0.7; const u = t - t0; if (u > 0 && u < 3.2) for (let i = 0; i < 10; i++) { const q = fract(u * 0.5 + i * 0.1); const [x, y] = wp(c.pump - 60 + (i * 37) % 140, FEET - 200 - q * 360); ctx.fillStyle = `rgba(245,248,255,${0.55 * (1 - q) * sat((3.2 - u) / 1)})`; ell(ctx, x, y, (50 + q * 90) * cam.z, (36 + q * 60) * cam.z); ctx.fill(); } }
}
function props(ctx, sc, t, tq, cam, A) {
  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam);
  // havuz ışığı: Yıldız Tuzu parçası (gece: sönük mor; şafak: parlak)
  if (SET[c.set].pool) { const [x, y] = wp(POOL.x, POOL.y); const bright = c.poolGlow ? 1 : 0.35; const k = 0.6 + 0.4 * Math.sin(t * 2.4); ctx.save(); ctx.globalAlpha = 0.5 * bright * k; ctx.fillStyle = c.poolGlow ? '#9ff0ff' : '#6a5ac8'; ell(ctx, x, y, 160 * cam.z, 34 * cam.z); ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(x, y - 6 * cam.z); ctx.rotate(0.2); ctx.fillStyle = c.poolGlow ? '#e8fdff' : '#8a7ad8'; ctx.beginPath(); ctx.moveTo(0, -20 * cam.z); ctx.lineTo(9 * cam.z, 0); ctx.lineTo(0, 20 * cam.z); ctx.lineTo(-9 * cam.z, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    if (c.poolGlow) for (let i = 0; i < 14; i++) { const q = fract(t * 0.35 + i * 0.071); const [px, py] = wp(POOL.x - 300 + (i * 97) % 600, POOL.y - q * 420); ctx.fillStyle = `rgba(200,250,255,${0.8 * (1 - q)})`; ell(ctx, px, py, 5 * cam.z, 5 * cam.z); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const q = fract(t * 0.25 + i * 0.2); ring(ctx, x + (i - 2) * 120 * cam.z, y + Math.sin(i) * 20 * cam.z, (20 + q * 60) * cam.z, 2 * cam.z, 'rgba(220,240,255,.6)', 0.6 * (1 - q)); } }
  // su altındaki gizemli ışık (soğuk açılış): iki parlak göz
  if (c.underGlow && t >= c.underGlowT[0] && t < c.underGlowT[1]) { const [x, y] = wp(c.underGlow[0], POOL.y + 10); const a = sat((t - c.underGlowT[0]) / 1.0); glowBands(ctx, x, y, 90 * cam.z, '90,190,255', 0.5 * a, 3); for (const d of [-1, 1]) { ctx.fillStyle = `rgba(160,250,255,${a})`; ell(ctx, x + d * 16 * cam.z, y, 7 * cam.z, 4 * cam.z); ctx.fill(); } }
  // pompa
  if (c.pump) { const [x, y] = wp(c.pump, FEET); const s = cam.z; const pe = sc.ev.find((e) => e.id === 'pompa' && t >= e.t && t < e.t + 4.2); const bz = sc.ev.find((e) => e.id === 'buz_donma'); const frozen = bz && t > bz.t + 0.6; const pist = pe && !frozen ? Math.abs(Math.sin((t - pe.t) * 8.2)) * 40 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    taper(ctx, [[-60, -60], [-200, -30], [-300, 40]], 14, '#3a3448'); // boru havuza
    part(ctx, [[-70, 0], [-70, -120], [70, -120], [70, 0]], { fill: '#6a5a7a', shade: '#4a3e58', sd: [-1, -0.3], sw: 14, lw: 3.4 }); part(ctx, [[-50, -120], [-40, -150], [40, -150], [50, -120]], { fill: '#4a3e58', lw: 3 });
    part(ctx, [[-10, -150 - pist], [-10, -230 - pist], [10, -230 - pist], [10, -150 - pist]], { fill: '#b0a8c0', lw: 2.6 }); part(ctx, [[-50, -230 - pist], [50, -230 - pist], [50, -244 - pist], [-50, -244 - pist]], { fill: '#3a3448', lw: 2.6 });
    ctx.fillStyle = '#ffd23a'; ell(ctx, 30, -70, 10, 10); ctx.fill(); ctx.fillStyle = '#e8402a'; ell(ctx, -30, -70, 10, 10); ctx.fill();
    if (frozen) { ctx.globalAlpha = 0.65; part(ctx, [[-82, 6], [-82, -136], [-50, -160], [50, -160], [82, -136], [82, 6]], { fill: '#c8f0ff', lw: 3, line: '#7ab8e0' }); ctx.globalAlpha = 1; for (let i = 0; i < 7; i++) part(ctx, [[-70 + i * 22, -136], [-60 + i * 22, -136], [-65 + i * 22, -100 + (i % 3) * 14]], { fill: '#e8fbff', lw: 1.6 }); }
    ctx.restore(); }
}
function netDraw(ctx, sc, t, cam, A) {
  const c = sc.cfg; if (!c.net) return; const e = sc.ev.find((v) => v.id === 'ag_firlatma'); if (!e || t < e.t) return; const u = sat((t - e.t) / 0.7);
  const fx = typeof c.net.from === 'number' ? c.net.from : (A[c.net.from] ? A[c.net.from].x : 2200); const x = lerp(fx, c.net.to, ease.out(u)), y = lerp(FEET - 300, FEET - 10, u) - Math.sin(u * Math.PI) * 220;
  const [sx, sy] = toS(x, y, cam); const r = (60 + 120 * u) * cam.z, ry = u < 1 ? r * 0.6 : r * 0.22;
  ctx.save(); ctx.translate(sx, sy); ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 3 * cam.z; ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); ctx.clip(); ctx.lineWidth = 2 * cam.z;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * r / 6 - r, -ry); ctx.lineTo(i * r / 6 + r, ry); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * r / 6 + r, -ry); ctx.lineTo(i * r / 6 - r, ry); ctx.stroke(); }
  ctx.restore(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.fillStyle = '#5a5a6a'; ell(ctx, Math.cos(a) * r, Math.sin(a) * ry, 6 * cam.z, 6 * cam.z); ctx.fill(); } ctx.restore();
}
function drawUnder(ctx, sc, t, tq) {
  const c = sc.cfg, u = t - c.underT[0], U = c.underT[1] - c.underT[0];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a5a9a'); g.addColorStop(0.5, '#0e3a6e'); g.addColorStop(1, '#061a36'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); const zz = 1 + 0.06 * u / U; ctx.scale(zz, zz); ctx.translate(-W / 2, -H / 2);
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300 + Math.sin(t * 0.6 + i) * 60; ctx.fillStyle = 'rgba(160,220,255,.08)'; ctx.beginPath(); ctx.moveTo(x - 40, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 180, H); ctx.lineTo(x - 60, H); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(200,235,255,.35)'; ctx.beginPath(); ctx.moveTo(0, 90); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 90 + Math.sin(x * 0.012 + t * 2) * 10); ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  // yüzeyde ağın gölgesi
  ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#06142a'; ctx.lineWidth = 4; ctx.translate(700, 70); for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 40 - 200, -40); ctx.lineTo(i * 40 + 200, 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 40 + 200, -40); ctx.lineTo(i * 40 - 200, 60); ctx.stroke(); } ctx.restore();
  for (let i = 0; i < 9; i++) { const x = 80 + i * 230; for (let k = 0; k < 3; k++) taper(ctx, [[x + k * 24, H], [x + k * 24 + Math.sin(t * 1.4 + i + k) * 30, H - 160 - (i * 37) % 120], [x + k * 24 + Math.sin(t * 1.2 + i) * 50, H - 260 - (i * 53) % 140]], 10, k % 2 ? '#1e6a4a' : '#2a8a5a'); }
  // Ege
  const l = sc.lines.find((q) => q.who === 'ege' && t >= q.t && t <= q.t + q.dur); const bond = sc.L.b2s08_ege2 ? sat((t - sc.L.b2s08_ege2.t + 0.3) / 0.8) : 0;
  const P = { byaw: 0.6, head: { yaw: 0.45, mouth: l ? mouthAt(l, t - l.t) : 'O', emo: l ? (EMO[l.emo] || 'neutral') : 'surprised', blink: blinkAt(tq, 1), sway: 0 }, arm: [{ a: 1.9 + Math.sin(tq * 3) * 0.2, e: 0.5 }, { a: 1.2 + Math.sin(tq * 3 + 1) * 0.2, e: 0.6 }], hip: [{ a: 0.25 + Math.sin(tq * 2.4) * 0.2, k: 0.4 }, { a: -0.15 - Math.sin(tq * 2.4) * 0.2, k: 0.5 }], scarf: 0.6, face: 1 };
  const ex = 820, ey = 820 + Math.sin(t * 1.6) * 14;
  if (bond > 0) { glowBands(ctx, ex + 8, ey - 205, 180 * bond, '90,190,255', 0.8 * bond, 5); ctx.save(); ctx.globalAlpha = 0.5 * bond; ctx.strokeStyle = '#bff4ff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ex + 8, ey - 205); ctx.quadraticCurveTo(1060, ey - 300, 1240, 690); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.08 + Math.sin(t * 1.3) * 0.04); ctx.scale(0.95, 0.95); drawKid(ctx, P, CAST.ege); ctx.restore();
  const st = 0.5 + 0.5 * Math.sin(t * 6); glowBands(ctx, ex + 8, ey - 205, (30 + 30 * bond) * (0.8 + 0.3 * st), '90,180,255', 0.9, 4);
  // Damlu
  const dv = sc.ev.filter((e) => e.k === 'y' && e.who === 'damlu' && t >= e.t && t < e.t + 1.2).pop();
  ctx.save(); ctx.translate(1240 + Math.sin(t * 1.1) * 20, 760 + Math.sin(t * 2.2) * 18); ctx.scale(0.8, 0.8); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, flame: 0.8 + 0.2 * Math.sin(tq * 5), mouth: dv ? 0.5 : 0, gait: trot(tq * 0.8, 0.35), tail: Math.sin(tq * 3) * 0.6, lx: -0.6, blink: blinkAt(tq, 2) ? 1 : 0 }); ctx.restore();
  // kabarcıklar
  for (let i = 0; i < 40; i++) { const q = fract(t * (0.18 + (i % 5) * 0.03) + i * 0.137); const x = (i * 149) % W + Math.sin(t * 2 + i) * 12, y = H - q * (H + 60); ctx.strokeStyle = `rgba(220,245,255,${0.7 * (1 - q * 0.5)})`; ctx.lineWidth = 2.4; const r = 4 + (i % 4) * 3; ell(ctx, x, y, r, r); ctx.stroke(); }
  ctx.restore();
}
function endCard(ctx, sc, t) {
  const l = sc.L.b2s10_tug1; if (!l) return; const t0 = l.t + l.dur + 0.6; if (t < t0) return; const u = sat((t - t0) / 0.8);
  ctx.save(); ctx.fillStyle = `rgba(8,6,24,${0.82 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  titleText(ctx, 'TÜRKEMON', 230, 130, u); titleText(ctx, 'SONRAKİ BÖLÜM: İLK AHİT!', 380, 62, sat((t - t0 - 0.6) / 0.6), true);
  titleText(ctx, 'Közi mi, Damlu mu? Yorumlara yaz!', 530, 52, sat((t - t0 - 1.4) / 0.6), true);
  titleText(ctx, 'Sarı gözleri kaç kez gördün?', 630, 46, sat((t - t0 - 2.0) / 0.6), true);
  titleText(ctx, 'Abone ol, maceraya devam!', 730, 44, sat((t - t0 - 2.6) / 0.6), true);
  const k = sat((t - t0 - 1.0) / 1.0), tq = Math.floor(t * 12) / 12;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 - 200, 990); ctx.scale(0.55, 0.55); drawKozi(ctx, { face: 1, t: tq, flame: 1.1, mouth: 0.4 + 0.3 * Math.sin(t * 8), gait: trot(0, 0.05), tail: Math.sin(t * 8) * 0.6 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 200, 990); ctx.scale(0.5, 0.5); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, flame: 0.7, mouth: 0.3 + 0.3 * Math.sin(t * 7 + 1), gait: trot(0, 0.05), tail: Math.sin(t * 7) * 0.6 }); ctx.restore();
  drawEyes(ctx, 1720, 900, 1.2, sat((t - t0 - 3.5) / 1.0), t);
}

// ---------------- ALEV KÖZİ: "Közi, ateş gücü!" → dönüşüm (büyüme + alev yelesi + altın gözler) ----------------
const DON = 3.1; // dönüşüm süresi (ses: donusum)
function koziForm(sc, t) {
  if (sc.cfg.koziForm === 'alev') return { k: 1, on: true, white: 0, u: 9 };
  const e = sc.ev.find((x) => x.id === 'donusum'); if (!e || t < e.t) return { k: 0, on: false, white: 0, u: -1 };
  const u = (t - e.t) / DON; const k = sat((u - 0.3) / 0.6); const white = u > 0.18 && u < 1.0 ? Math.min(1, (u - 0.18) / 0.15, (1.0 - u) / 0.1) : 0;
  return { k: ease.io(k), on: u > 0.62, white, u };
}
const kozPal = (sc, t) => { const f = koziForm(sc, t); return f.white > 0.5 ? KOZI_AK : f.on ? KOZI_ALEV : (sc.cfg.kozi.pal || KP); };
const kozScale = (sc, t) => 0.82 + koziForm(sc, t).k * 0.72;
function kozExtra(ctx, sc, t, P, sx, sy, s) {
  const f = koziForm(sc, t); if (f.k <= 0 && f.white <= 0) return;
  P.mane = f.k; P.flame = 0.7 + f.k * 0.8; if (f.on) { P.brow = 4; P.angry = 0.6; }
  // arkadaki aura (eklemeli ışık) + yükselen korlar
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cy = sy - 120 * s, R = (240 + 60 * Math.sin(t * 6)) * s * (0.4 + f.k);
  const g = ctx.createRadialGradient(sx, cy, 0, sx, cy, R); g.addColorStop(0, `rgba(255,190,60,${0.5 * Math.max(f.k, f.white)})`); g.addColorStop(0.5, `rgba(255,90,20,${0.22 * Math.max(f.k, f.white)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(sx - R, cy - R, 2 * R, 2 * R);
  for (let i = 0; i < 16; i++) { const q = fract(t * 0.7 + i * 0.137); const x = sx + Math.sin(i * 7.3 + t) * 170 * s, y = sy - q * 420 * s; ctx.fillStyle = `rgba(255,${180 + (i % 3) * 25},80,${(1 - q) * 0.9 * f.k})`; ell(ctx, x, y, (2.2 + (i % 3)) * s, (2.2 + (i % 3)) * s); ctx.fill(); }
  ctx.restore();
}
function powerFX(ctx, sc, t, tq, cam, A, wp) {
  const K = A.kozi; const e = sc.ev.find((x) => x.id === 'donusum');
  if (K && e && t >= e.t && t < e.t + DON + 0.6) {
    const u = (t - e.t) / DON; const s = SC * cam.z * kozScale(sc, t); const [x, y] = wp(K.x, FEET);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // ışık sütunu
    const a = Math.min(sat(u / 0.2), sat((1.1 - u) / 0.3)); const bw = (90 + 140 * sat(u)) * cam.z; const gr = ctx.createLinearGradient(x - bw, 0, x + bw, 0); gr.addColorStop(0, 'rgba(255,120,30,0)'); gr.addColorStop(0.5, `rgba(255,230,150,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = gr; ctx.fillRect(x - bw, -200, 2 * bw, y + 200);
    // dönen alev şeritleri (sarmal)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 22; j++) { const q = j / 22, ang = t * 7 + q * 10 + i * TAU / 3; const r = (220 - q * 90) * s * 1.2, px = x + Math.cos(ang) * r, py = y - q * 520 * s * 1.4 + Math.sin(ang) * r * 0.25; if (Math.sin(ang) < -0.2 && j % 2) continue; ctx.globalAlpha = a * (1 - q * 0.5); drawFlame(ctx, px, py, (44 - q * 18) * s, (13 - q * 5) * s, tq, i * 7 + j, KOZI_ALEV); ctx.globalAlpha = 1; }
    // zemin halkası
    ring(ctx, x, y + 6 * cam.z, (120 + 260 * sat(u)) * s * 1.6, 10 * cam.z * a, '#ffd27a', 0.8 * a);
    ctx.restore();
    // dönüşüm sonu: beyaz parlama + hız çizgileri
    const fu = (t - e.t - DON * 0.95) / 0.35; if (fu > 0 && fu < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,248,225,${(1 - fu) * 0.95})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (u > 0.95 && u < 1.25) radialLines(ctx, x, y - 150 * s, W, H, t, `rgba(255,220,150,${0.6 * (1.25 - u) / 0.3})`, 40);
  }
  // ALEV KASIRGASI: Közi'nin ağzından ateş → hedefte dönen alev sütunu
  const k2 = sc.ev.find((x) => x.id === 'alev_kasirgasi' && t >= x.t && t < x.t + 2.6);
  if (K && k2) {
    const u = (t - k2.t) / 2.4, tx = sc.cfg.fireTo || K.x + K.face * 700; const s = SC * cam.z * kozScale(sc, t);
    const [mx, my] = wp(K.x + K.face * 170 * kozScale(sc, t) * SC * 1.12, FEET - 175 * kozScale(sc, t) * SC); const [bx, by] = wp(tx, FEET);
    if (u < 0.55) { const p = sat(u / 0.35); for (let i = 0; i < 14; i++) { const q = sat(p - i * 0.04); const px = lerp(mx, bx, q), py = lerp(my, by - 120 * cam.z, q) + Math.sin(i * 1.9 + t * 20) * 14 * cam.z; drawFlame(ctx, px, py + 40 * cam.z, (120 - i * 3) * cam.z, (44 - i * 1.2) * cam.z, tq, i, KOZI_ALEV); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,140,.55)'; ctx.lineCap = 'round'; ctx.lineWidth = 34 * cam.z; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(lerp(mx, bx, p), lerp(my, by - 120 * cam.z, p)); ctx.stroke(); ctx.lineWidth = 12 * cam.z; ctx.strokeStyle = 'rgba(255,255,230,.9)'; ctx.stroke(); ctx.restore(); }
    if (u > 0.2) { const p = sat((u - 0.2) / 0.3), fade = sat((1.08 - u) / 0.25), Hh = 620 * cam.z * p;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(bx, by - Hh * 0.4, 0, bx, by - Hh * 0.4, Hh * 0.8 + 1); gl.addColorStop(0, `rgba(255,170,60,${0.45 * fade})`); gl.addColorStop(1, 'rgba(255,80,0,0)'); ctx.fillStyle = gl; ctx.fillRect(bx - Hh, by - Hh * 1.3, 2 * Hh, 2 * Hh); ctx.restore();
      for (let j = 0; j < 30; j++) { const q = j / 30, w = (110 + q * 320) * cam.z * p, ang = t * 13 + q * 9; const px = bx + Math.cos(ang) * w * 0.6, py = by - q * Hh; ctx.save(); ctx.globalAlpha = fade; drawFlame(ctx, px, py + 50 * cam.z, (120 + q * 70) * cam.z, (46 + q * 30) * cam.z, tq, j, KOZI_ALEV); const px2 = bx - Math.cos(ang) * w * 0.6; drawFlame(ctx, px2, py + 50 * cam.z, (100 + q * 60) * cam.z, (38 + q * 26) * cam.z, tq, j + 31, KOZI_ALEV); ctx.restore(); }
      sparks(ctx, bx, by - Hh * 0.5, 30, fract(u * 2), 6, 380 * cam.z); }
  }
}
function extraShots(sc, shots) {
  const e = sc.ev.find((x) => x.id === 'donusum'); if (e) { shots.push({ t0: e.t - 0.05, type: 'power', dur: DON + 0.15 }); shots.push({ t0: e.t + DON + 0.1, type: 'reveal', dur: 1.6 }); }
  const k = sc.ev.find((x) => x.id === 'alev_kasirgasi'); if (k) shots.push({ t0: k.t - 0.05, type: 'action', dur: 2.5 });
}
