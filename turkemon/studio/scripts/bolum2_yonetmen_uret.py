#!/usr/bin/env python3
"""bolum2.js üretici: Bölüm 1 otomatik yönetmeninden (sahneler/bolum1.js) türetir ve Bölüm 2'ye özgü öğeleri ekler.
Bölüm 1 dosyasına dokunmaz. Çalıştır: python3 scripts/bolum2_yonetmen_uret.py"""
import os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/sahneler/"
s = open(D + "bolum1.js").read()
def R(a, b):
    global s
    assert a in s, ("YOK", a[:90])
    s = s.replace(a, b, 1)
R("// TÜRKEMON — BÖLÜM 1: İLK TÜRKEMONUM!  Otomatik yönetmen.", "// TÜRKEMON — BÖLÜM 2: PINAROVA'NIN SIRRI  Otomatik yönetmen (scripts/bolum2_yonetmen_uret.py ile bolum1.js'ten üretilir; elle düzenleme yapmayın).")
R("import { drawKozi, drawFlame, BOZKUL_P, KOZI_KIZGIN, KP } from '/engine/kozi.js';", "import { drawKozi, drawFlame, BOZKUL_P, KOZI_KIZGIN, KP, DAMLU_P, KOZI_ALEV, KOZI_AK } from '/engine/kozi.js';")
# ---------------- CFG ----------------
a = s.index("const CFG = {"); b = s.index("let D = null;")
s = s[:a] + open(os.path.dirname(os.path.abspath(__file__)) + "/bolum2_cfg.js").read() + "\n" + s[b:]
# ---------------- init ----------------
R("if (o.kf) o.k = o.kf.map(([a, b]) => [T(a), b]); if (o.from !== undefined) o.t0 = T(o.from); };",
  "if (o.kf) o.k = o.kf.map(([a, b]) => [T(a), b]); if (o.sk) o.skk = o.sk.map(([a, b]) => [T(a), b]); if (o.from !== undefined) o.t0 = T(o.from); o.t1 = o.to !== undefined ? T(o.to) : 1e9; };")
R("prep(c.kozi); prep(c.bozkul); prep(c.stone);",
  "prep(c.kozi); prep(c.bozkul); prep(c.damlu); prep(c.stone); prep(c.silhouettes);\n    if (c.under) c.underT = c.under.map(T); if (c.underGlow) c.underGlowT = [T(c.underGlow[1]), T(c.underGlow[2])]; if (c.walkUntil) c.walkT = T(c.walkUntil); if (c.netFly) c.netFly.t0 = T(c.netFly.at);")
R("const velAt = (o, t) =>", "const skAt = (o, t) => { if (!o || !o.skk) return 0; const k = o.skk; if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / Math.max(1e-3, k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], u); } return k[k.length - 1][1]; };\nconst velAt = (o, t) =>")
# ---------------- kamera planı ----------------
R("if (c.walkAll) type = i % 3 === 2 ? 'two' : 'track';", "if (c.walkT && l.t < c.walkT) type = i % 3 === 2 ? 'two' : 'track';")
R("if (sc.no === 10 && l.id === 's10_ediz2') type = 'audience';", "if (l.id === 'b2s10_ediz2') type = 'audience';")
R("for (const e of sc.ev) { if (['patlama', 'saldiri_firlatma', 'guc_biriktirme'].includes(e.id) && c.kozi) shots.push({ t0: e.t - 0.05, type: e.id === 'guc_biriktirme' ? 'kozi' : 'action', dur: e.id === 'patlama' ? 1.4 : 1.1 }); }",
  "for (const e of sc.ev) { if (['saldiri_firlatma', 'guc_biriktirme', 'buz_donma'].includes(e.id) && c.kozi) shots.push({ t0: e.t - 0.05, type: e.id === 'guc_biriktirme' ? 'kozi' : 'action', dur: 1.1 }); if (e.k === 'y' && e.who === 'damlu' && e.id === 'guc') shots.push({ t0: e.t - 0.05, type: 'action', dur: 1.3 }); if (e.id === 'ag_firlatma') shots.push({ t0: e.t - 0.05, type: 'wide', dur: 1.4 }); }\n  if (c.under) shots.push({ t0: c.underT[0], type: 'under', dur: c.underT[1] - c.underT[0] });")
R("  if (c.bozkul) A.bozkul = { who: 'bozkul', x: posAt(c.bozkul, t), v: velAt(c.bozkul, t), face: c.bozkul.face };",
  "  if (c.bozkul) A.bozkul = { who: 'bozkul', x: posAt(c.bozkul, t), v: velAt(c.bozkul, t), face: c.bozkul.face };\n  if (c.damlu) A.damlu = { who: 'damlu', x: posAt(c.damlu, t), v: velAt(c.damlu, t), face: c.damlu.face };\n  for (const k in A) { const o = k === 'kozi' ? c.kozi : k === 'bozkul' ? c.bozkul : k === 'damlu' ? c.damlu : c.cast[k]; A[k].sink = skAt(o, t); if (A[k].x < -700 || A[k].x > 3150) delete A[k]; }")
R("const xs = Object.values(A).map((a) => a.x);", "const vis = Object.values(A).filter((a) => !(a.sink > 300)); const xs = (vis.length ? vis : [{ x: 1500 }]).map((a) => a.x);")
R("case 'action': { cx = c.fireTo ? (A.kozi.x + c.fireTo) / 2 : A.kozi.x + 200; z = 0.95; cy = FEET - 180; rot = 0.03; break; }",
  "case 'action': { const K = A.kozi || A.damlu || Object.values(A)[0]; cx = c.fireTo ? (K.x + c.fireTo) / 2 : K.x + 200; z = 0.85; cy = FEET - 180; rot = 0.03; break; }\n    case 'under': cx = 960; z = 1; cy = 540; break;")
R("case 'kozi': cx = A.kozi.x;", "case 'kozi': cx = (A.kozi || A.damlu).x;")
R("if (k === who || k === 'kozi' || k === 'bozkul') continue;", "if (k === who || BEASTS.has(k)) continue;")
R("const S = (who) => A[who] ? A[who].x : (mn + mx) / 2;", "const S = (who) => A[who] && !(A[who].sink > 300) ? A[who].x : (mn + mx) / 2;")
# ---------------- pozlar ----------------
a = s.index("  // sahneye özel tepkiler"); b = s.index("  return { P, face };\n}", a)
s = s[:a] + """  // sahneye özel tepkiler (Bölüm 2)
  if (speakingL && speakingL.id === 'b2s10_ediz2' && who === 'ediz') { const w = Math.sin(tq * 5) * 0.1; P.head.yaw = 0.05; P.byaw = 0.95; P.arm[1] = { a: 2.0 + w, e: 0.4 }; }
  if (sc.no === 0 && who === 'ediz') { P.arm = [{ a: 0.4, e: 0.4 }, { a: 1.55, e: 0.15 }]; P.lean = 0.1; if (!speakingL || speakingL.who !== 'ediz') P.head.emo = 'surprised'; }
  if (a.sink > 12) { const k = Math.sin(tq * 11); P.arm = [{ a: 2.7 + k * 0.3, e: 0.6 }, { a: 2.5 - k * 0.3, e: 0.7 }]; P.head.emo = 'surprised'; if (!speakingL || speakingL.who !== who) P.head.mouth = 'O'; P.hip = [{ a: 0.3 * k, k: 0.4 }, { a: -0.3 * k, k: 0.4 }]; P.bob = 0; }
  if ((who === 'calkan' || who === 'pusat') && Math.abs(a.v) > 330) P.head.emo = 'surprised';
  const stn = sc.cfg.stone; if (stn && who === (stn.who || 'ediz') && t >= stn.t0 && t < (stn.t1 ?? 1e9) && !moving && !(a.sink > 12)) { P.arm[1] = { a: 1.9, e: 0.9, gem: who === 'ege' ? 'ege' : 'ediz' }; P.head.ly = 0.5; }
""" + s[b:]
R("    if (sc.no === 10 && l.id === 's10_ediz2') { P.head.yaw = 0.05; P.byaw = 0.95; P.arm[1] = { a: 2.0 + w, e: 0.4 }; }\n", "")
R("if (m === 'saldiri_oncesi' || (sc.no === 0 && t > 3 && t < 12))", "if (m === 'saldiri_oncesi')")
R("if (m === 'yorgun' || (sc.no === 9 && ev === undefined && t > (sc.L.s09_ediz2 ? sc.L.s09_ediz2.t - 1 : 1e9)))", "if (m === 'yorgun')")
R("    const fx = sc.ev.find((e) => (e.id === 'ates_puskurme' || e.id === 'saldiri_firlatma' || e.id === 'guc_biriktirme') && t >= e.t && t < e.t + 1.2);",
  "    if (sc.no === 0 && !m) { P.crouch = 0.5; P.flame = 0.4; P.tail = -0.3; P.lx = 0.9; }\n    const fx = sc.ev.find((e) => (e.id === 'ates_puskurme' || e.id === 'saldiri_firlatma' || e.id === 'guc_biriktirme') && t >= e.t && t < e.t + 1.2);")
R("  return { P, y };\n}", """  if (a.who === 'damlu') {
    const ev = sc.ev.filter((e) => e.k === 'y' && e.who === 'damlu' && t >= e.t && t < e.t + 1.8).pop(); const m = ev ? ev.id : null, u = ev ? (t - ev.t) : 0;
    P.flame = 0.5 + Math.sin(tq * 4) * 0.1;
    if (m === 'mutlu' || m === 'isim') { y -= Math.abs(Math.sin(u * 6)) * 34 * (1 - u / 1.8); P.mouth = 0.45; P.tail = Math.sin(tq * 10) * 0.6; }
    if (m === 'cagri') { P.mouth = 0.4; P.pitch = -0.08; }
    if (m === 'korku') { P.crouch = 0.8; P.tail = -0.4; }
    if (m === 'guc' && u < 1.3) { P.mouth = 0.9; P.crouch = 0.35; P.flame = 1.4; P.pitch = -0.1; }
  }
  return { P, y };
}""")
# ---------------- çizim: oyuncu ----------------
R("const sw = (a.who === 'kozi' || a.who === 'bozkul' ? 120 : 80) * cam.z; ell(ctx, sx, sy + 8 * cam.z, sw, sw * 0.2); ctx.fill();",
  "const sw = (BEASTS.has(a.who) ? 120 : 80) * cam.z; const sink = a.sink || 0; if (sink > 400) return; if (sink < 5) { ell(ctx, sx, sy + 8 * cam.z, sw, sw * 0.2); ctx.fill(); }\n  ctx.save(); if (sink > 0) { ctx.beginPath(); ctx.rect(-W, -H, 3 * W, sy + 4 * cam.z + H); ctx.clip(); ctx.translate(0, sink * cam.z); }")
R("    if (a.who === 'ediz' && sc.cfg.stone && t >= sc.cfg.stone.t0) drawStoneGlow(ctx, sc, a, t, cam, face, A);",
  "    const st = sc.cfg.stone; if (st && a.who === (st.who || 'ediz') && t >= st.t0 && t < st.t1 && !(st.flicker && Math.sin(t * 9) < -0.2)) drawStoneGlow(ctx, sc, a, t, cam, face, A);")
R("    const isK = a.who === 'kozi'; const { P, y } = beastPose(sc, a, t, tq, isK ? (sc.cfg.kozi.pal || KP) : BOZKUL_P);\n    ctx.save(); ctx.translate(sx, sy + y * cam.z); const s = SC * cam.z * (isK ? 0.82 : 1.0); ctx.scale(s, s); drawKozi(ctx, P); ctx.restore();\n  }",
  "    const isK = a.who === 'kozi', isD = a.who === 'damlu'; const { P, y } = beastPose(sc, a, t, tq, isK ? kozPal(sc, t) : isD ? DAMLU_P : BOZKUL_P);\n    ctx.save(); ctx.translate(sx, sy + y * cam.z); const s = SC * cam.z * (isK ? kozScale(sc, t) : isD ? 0.66 : 1.0); if (isK) kozExtra(ctx, sc, t, P, sx, sy + y * cam.z, s); ctx.scale(s, s); drawKozi(ctx, P); ctx.restore();\n  }\n  ctx.restore();\n  if (sink > 0 && sink < 400) { const k = 0.5 + 0.5 * Math.sin(t * 7); ring(ctx, sx, sy + 4 * cam.z, (70 + 20 * k) * cam.z, 5 * cam.z, 'rgba(200,235,255,.85)', 0.8); ring(ctx, sx, sy + 4 * cam.z, (120 + 30 * k) * cam.z, 3 * cam.z, 'rgba(200,235,255,.5)', 0.5); }")
R("  const hy = toS(a.x, FEET - 336 * SC + 134 * SC, cam)[1];", "  const hy = toS(a.x, FEET - (336 - 134) * SC * (HEIGHT[a.who] || 1), cam)[1];")
R("glowBands(ctx, x, hy, 40 * cam.z * (0.8 + 0.4 * k), '80,240,220', 0.9, 4);", "glowBands(ctx, x, hy, 40 * cam.z * (0.8 + 0.4 * k), a.who === 'ege' ? '90,180,255' : '80,240,220', 0.9, 4);")
R("if (sc.cfg.stone.beam) { let tx = a.x + 900; if (sc.cfg.stone.beam === 'kozi' && A.kozi) tx = A.kozi.x;", "if (sc.cfg.stone.beam) { let tx = typeof sc.cfg.stone.beam === 'number' ? sc.cfg.stone.beam : a.x + 900; if (sc.cfg.stone.beam === 'kozi' && A.kozi) tx = A.kozi.x;")
# ---------------- başlık ----------------
R("titleText(ctx, 'BÖLÜM 1: İLK TÜRKEMONUM!', 520, 54, sat((t - 2.4) / 0.8), true);",
  "titleText(ctx, \"BÖLÜM 2: PINAROVA'NIN SIRRI\", 520, 54, sat((t - 2.4) / 0.8), true);\n  for (let i = 0; i < 18; i++) { const ph = fract(t * 0.5 + i * 0.137); const x = 200 + (i * 211) % 1520, y = 120 + ph * 900; ctx.fillStyle = `rgba(150,220,255,${0.7 * (1 - ph)})`; ell(ctx, x, y, 7, 11); ctx.fill(); }\n  ctx.save(); ctx.translate(W / 2 + 330, 790); ctx.scale(0.6, 0.6); drawKozi(ctx, { face: -1, t: tq, pal: DAMLU_P, mouth: t > 1.6 && t < 2.6 ? 0.5 : 0, gait: trot(0, 0.05), tail: Math.sin(tq * 5) * 0.5, flame: 0.6 }); ctx.restore();")
# ---------------- efektler ----------------
R("function sceneFX(ctx, sc, t, tq, cam, A) {\n  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam); const K = A.kozi;",
  "function sceneFX(ctx, sc, t, tq, cam, A) {\n  const c = sc.cfg; const wp = (x, y) => toS(x, y, cam); const K = A.kozi; fx2(ctx, sc, t, tq, cam, A, wp);")
R("if (e.id === 'patlama' && u < 1.6) { const tx = c.fireTo", "if (e.id === 'patlama' && u < 1.6 && false) { const tx = c.fireTo")
# ---------------- ana çizim ----------------
R("  const A = actorsAt(sc, t); const cam = camAt(sc, t, A); const S = SET[c.set];",
  "  if (c.under && t >= c.underT[0] && t < c.underT[1]) { drawUnder(ctx, sc, t, tq); ctx.restore(); return fades(ctx, sc, t); }\n  const A = actorsAt(sc, t); const cam = camAt(sc, t, A); const S = SET[c.set];")
R("  // sisteki silüetler (Gölge Kurultayı)", "  props(ctx, sc, t, tq, cam, A);\n  // sisteki silüetler (Gölge Kurultayı)")
R("if (c.silhouettes) { const h = sc.ev.find((e) => e.id === 'homurtu'); if (h && t > h.t) { const a = sat((t - h.t) / 1.5) * 0.85; c.silhouettes.forEach((x, i) =>",
  "if (c.silhouettes) { const h = { t: c.silhouettes.t0 }; if (t > h.t) { const a = sat((t - h.t) / 1.0) * 0.9; c.silhouettes.xs.forEach((x, i) =>")
R("  for (const a of order) { if (a.who === 'kozi' && c.bush) continue; drawActor(ctx, sc, a, t, tq, cam, spk, lastSpeaker, A); }",
  "  for (const a of order) { if (a.who === 'kozi' && c.bush) continue; drawActor(ctx, sc, a, t, tq, cam, spk, lastSpeaker, A); }\n  netDraw(ctx, sc, t, cam, A);")
R("const order = Object.values(A).sort((a, b) => (a.who === 'kozi' || a.who === 'bozkul' ? 1 : 0) - (b.who === 'kozi' || b.who === 'bozkul' ? 1 : 0));",
  "const order = Object.values(A).sort((a, b) => (BEASTS.has(a.who) ? 1 : 0) - (BEASTS.has(b.who) ? 1 : 0));")
R("titleText(ctx, 'Bundan 24 s", "titleText(ctx, c.ending24, H / 2 + 20, 84, sat((t - g.t) / 0.6), true); if (0) titleText(ctx, 'Bundan 24 s")
R("const fl = sc.ev.find((e) => e.id === 'patlama' && t >= e.t && t < e.t + 0.25);", "const fl = sc.ev.find((e) => (e.id === 'patlama' && sc.no !== 8) && t >= e.t && t < e.t + 0.25);")
# kapanış kartı
a = s.index("function endCard(ctx, sc, t) {"); b = s.index("function fades(")
s = s[:a] + open(os.path.dirname(os.path.abspath(__file__)) + "/bolum2_ek.js").read() + "\n" + s[b:]
R("  if (c.under) shots.push({ t0: c.underT[0], type: 'under', dur: c.underT[1] - c.underT[0] });", "  if (c.under) shots.push({ t0: c.underT[0], type: 'under', dur: c.underT[1] - c.underT[0] });\n  extraShots(sc, shots);")
R("const order = Object.values(A).sort((a, b) => (BEASTS.has(a.who) ? 1 : 0) - (BEASTS.has(b.who) ? 1 : 0));", "const bigK = koziForm(sc, t).k > 0.5; const order = Object.values(A).sort((a, b) => { const r = (q) => q.who === 'kozi' && bigK ? -1 : BEASTS.has(q.who) ? 1 : 0; return r(a) - r(b); });")
open(D + "bolum2.js", "w").write(s); print("bolum2.js", len(s))
