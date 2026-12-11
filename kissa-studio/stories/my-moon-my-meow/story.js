// MY MOON MY MEOW — 90 sn'lik özel yayın / açılış jeneriği. Zamanlar mutlak (müzik ritmine göre), VO zamanları T'den.
const PI = Math.PI;
export const meta = {
  fps: 24, set: 'ofis', duration: 90,
  actors: {
    miyavlon: { kind: 'cat', scale: 1.0, fur: 0x8b9096, stripe: 0x4a4f55, light: 0xe9e6e0 },
    defne: { height: 1.68, age: 'adult', skin: 0xe9b79a, seed: 21, build: 'slim', lipColor: 0xb8505a, eyeColor: 0x3a2616, hair: { style: 'bun', color: 0x2a1a12 }, outfit: { type: 'shirt', top: 0xb8c4e6, bottom: 0x2b3038, shoes: 0xf2f2f2, glasses: true } },
    kerem: { height: 1.82, age: 'adult', skin: 0xd9a283, seed: 22, eyeColor: 0x2a1a10, hair: { style: 'short', color: 0x2a2220, stubble: true }, outfit: { type: 'coat', top: 0x2f5f56, bottom: 0x2a2f38, shoes: 0xe9e9e9 } },
    asli: { height: 1.72, age: 'adult', skin: 0xf0c3a6, seed: 23, build: 'slim', lipColor: 0xc4534f, eyeColor: 0x4a3020, hair: { style: 'bun', color: 0x7a4a2a }, outfit: { type: 'scrubs', top: 0xe4577a, bottom: 0x30343c, shoes: 0xf4f1ea, sleeves: 'short' } },
  },
  props: {},
};

// ---------------------------- EKRAN İÇERİKLERİ (tasarım taslakları) ----------------------------
const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
let EV = null;   // olay saatleri (build içinde atanır)
function stamp(x, w, h, t0, t, text, color, rot, cx, cy, scale = 1) { if (t < t0) return; const u = ease((t - t0) / 0.18); const sc = (2.2 - 1.2 * u) * scale; const al = Math.min(1, (t - t0) / 0.1); x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.globalAlpha = al; x.strokeStyle = color; x.fillStyle = color; x.lineWidth = 12; rr(x, -w * 0.28, -h * 0.09, w * 0.56, h * 0.18, 18); x.stroke(); x.font = `800 ${Math.round(h * 0.11)}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 4); if (t - t0 < 0.5) { x.globalAlpha = 0.5 * (1 - (t - t0) / 0.5); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, w * 0.35 * (t - t0) * 2.4, 0, 7); x.stroke(); } x.restore(); }
function bg(x, w, h, c) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); }
function appChrome(x, w, h, title) { x.fillStyle = '#1d1f2a'; x.fillRect(0, 0, w, 44); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(24 + i * 26, 22, 8, 0, 7); x.fill(); }); x.fillStyle = '#aab'; x.font = '600 20px Inter, sans-serif'; x.textAlign = 'center'; x.fillText(title, w / 2, 29); }
function cursor(x, px, py) { x.save(); x.translate(px, py); x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 30); x.lineTo(8, 23); x.lineTo(14, 36); x.lineTo(20, 33); x.lineTo(14, 21); x.lineTo(24, 21); x.closePath(); x.fill(); x.stroke(); x.restore(); }

function screenMain(x, w, h, t) {
  const E = EV; x.clearRect(0, 0, w, h);
  if (t < E.open) { x.fillStyle = '#05050a'; x.fillRect(0, 0, w, h); return; }          // karanlık
  const k = Math.min(1, (t - E.open) / 1.0);
  if (t < E.d1) {                                                                         // açılış: taslak afişi (mor-mavi)
    bg(x, w, h, ['#3b1d8f', '#1b5cd6']); appChrome(x, w, h, 'Taslak_01 — Afiş'); x.globalAlpha = 0.25 + 0.75 * k; const cx = w / 2, cy = h / 2 + 20; x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(cx + Math.cos(i) * 280, cy + Math.sin(i * 1.7) * 130, 60 + i * 10, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `800 ${Math.round(h * 0.13)}px Inter, sans-serif`; x.fillText('YENİ FİKİR', cx, cy - 10); x.font = `600 ${Math.round(h * 0.05)}px Inter, sans-serif`; x.fillStyle = '#cdd6ff'; x.fillText('Taslak — onay bekliyor', cx, cy + h * 0.1); const m = Math.round((t - E.open) * 1.4) % 3; x.fillStyle = '#fff'; x.fillRect(cx + 330 + m * 0, cy - h * 0.1, 4, h * 0.1); x.globalAlpha = 1; return;
  }
  if (t < E.d2) {                                                                         // Taslak 1: kurumsal logo (fazla ciddi)
    x.fillStyle = '#eef2f8'; x.fillRect(0, 0, w, h); appChrome(x, w, h, 'Taslak_01 — Kurumsal Logo'); x.fillStyle = '#0b3d91'; x.fillRect(0, 44, w, 18); const cx = w / 2, cy = h / 2 + 30;
    x.fillStyle = '#0b3d91'; rr(x, cx - 330, cy - 150, 140, 140, 16); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${Math.round(h * 0.2)}px Inter, sans-serif`; x.textAlign = 'center'; x.fillText('M', cx - 260, cy - 38); x.fillStyle = '#0b3d91'; x.textAlign = 'left'; x.font = `800 ${Math.round(h * 0.11)}px Inter, sans-serif`; x.fillText('MOON MEOW', cx - 160, cy - 62); x.font = `500 ${Math.round(h * 0.05)}px Inter, sans-serif`; x.fillStyle = '#4a5a7a'; x.fillText('KURUMSAL ÇÖZÜMLER A.Ş.', cx - 160, cy - 8);
    x.fillStyle = '#9fb0cf'; for (let i = 0; i < 4; i++) x.fillRect(cx - 330, cy + 50 + i * 26, 560 - i * 70, 10);
    stamp(x, w, h, E.s1, t, 'ONAYLANDI', '#c0392b', PI + 0.12, cx + 110, cy + 90); stamp(x, w, h, E.s1b, t, 'ONAYLANDI', '#1f9d55', -0.1, cx + 120, cy + 100); if (t > E.s1b) { x.fillStyle = 'rgba(255,255,255,0.0)'; } return;
  }
  if (t < E.d3) {                                                                         // Taslak 2: sosyal medya afişi (kalabalık) + sade versiyon altta
    const off = ease((t - E.scr) / 0.7) * h * 0.78 * (t > E.scr ? 1 : 0); x.save(); x.translate(0, -off); bg(x, w, h, ['#ff4fa3', '#ffd23f']); appChrome(x, w, h, 'Taslak_02 — Sosyal Medya');
    const rrn = (n) => { let a = n * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }; const R = rrn(4); for (let i = 0; i < 26; i++) { x.fillStyle = ['#00c2ff', '#7d2cff', '#ffffff', '#ff3b30', '#2ee59d'][i % 5]; x.globalAlpha = 0.85; x.beginPath(); if (i % 3) x.arc(R() * w, 80 + R() * (h - 120), 20 + R() * 70, 0, 7); else x.rect(R() * w, 80 + R() * (h - 140), 60 + R() * 120, 40 + R() * 80); x.fill(); } x.globalAlpha = 1;
    x.fillStyle = '#111'; x.textAlign = 'center'; x.font = `800 ${Math.round(h * 0.15)}px Inter, sans-serif`; x.fillText('MEGA', w / 2, h * 0.38); x.fillText('İNDİRİM!!!', w / 2, h * 0.56); x.font = `700 ${Math.round(h * 0.06)}px Inter, sans-serif`; x.fillText('%70 %80 %90 SADECE BUGÜN 🔥🔥', w / 2, h * 0.7); x.restore();
    x.save(); x.translate(0, h - off); x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.font = `700 ${Math.round(h * 0.1)}px Inter, sans-serif`; x.fillText('Sade.', w / 2, h * 0.5); x.fillStyle = '#c9b79a'; x.fillRect(w / 2 - 70, h * 0.56, 140, 6); x.restore();
    const cy = h * 0.55; if (t > E.s2) stamp(x, w, h, E.s2, t, 'ONAY', '#1f9d55', -0.12, w * 0.42, cy, 0.8); if (t > E.s2b) stamp(x, w, h, E.s2b, t, 'ÇİFT ONAY', '#c0392b', 0.1, w * 0.58, cy + 20, 0.9); return;
  }
  if (t < E.d4) {                                                                         // Taslak 3: FINAL_final_v7
    const rev = t > E.rev; const u = rev ? ease((t - E.rev) / 0.6) : 0; x.fillStyle = '#f2f3f7'; x.fillRect(0, 0, w, h); appChrome(x, w, h, 'Sunum — Kapak'); x.fillStyle = '#d9dde8'; rr(x, w * 0.1, 90, w * 0.8, h - 140, 18); x.fill(); x.fillStyle = '#22262e'; x.textAlign = 'center'; x.font = `800 ${Math.round(h * 0.11)}px 'DejaVu Sans Mono', monospace`; x.fillText('FINAL_final_v7', w / 2, h * 0.5); x.font = `500 ${Math.round(h * 0.045)}px Inter, sans-serif`; x.fillStyle = '#6a7080'; x.fillText('(gerçekten son sürüm)', w / 2, h * 0.62);
    if (rev) { x.save(); x.translate(w * (1 - u), 0); bg(x, w, h, ['#1b2a5a', '#6a4ad0']); appChrome(x, w, h, 'Sunum — Kapak v8'); x.fillStyle = '#fff'; x.font = `800 ${Math.round(h * 0.12)}px Inter, sans-serif`; x.fillText('FINAL_v8_BU_SEFER', w / 2, h * 0.5); x.restore(); } return;
  }
  { const c = EV.cur(t);                                                                  // Taslak 4: animasyon storyboard + imleç
    x.fillStyle = '#12151c'; x.fillRect(0, 0, w, h); appChrome(x, w, h, 'Taslak_04 — Animasyon Storyboard'); const pub = t > E.click;
    for (let i = 0; i < 6; i++) { const px = 40 + (i % 3) * ((w - 80) / 3), py = 90 + ((i / 3) | 0) * 200; x.fillStyle = '#232938'; rr(x, px, py, (w - 80) / 3 - 16, 180, 12); x.fill(); x.fillStyle = ['#6a4ad0', '#2ee59d', '#ffd23f', '#ff4fa3', '#00c2ff', '#ff7a3d'][i]; x.beginPath(); x.arc(px + 80, py + 90, 36, 0, 7); x.fill(); x.fillStyle = '#7c8499'; x.fillRect(px + 130, py + 70, 120, 8); x.fillRect(px + 130, py + 94, 90, 8); }
    x.fillStyle = '#232938'; x.fillRect(40, h - 150, w - 80, 24); x.fillStyle = '#6a4ad0'; x.fillRect(40, h - 150, (w - 80) * (pub ? 1 : 0.45), 24);
    x.fillStyle = pub ? '#1f9d55' : '#2f6df6'; rr(x, w - 330, h - 100, 270, 70, 14); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `800 ${Math.round(h * 0.06)}px Inter, sans-serif`; x.fillText(pub ? 'YAYINLANDI ✓' : 'YAYINLA', w - 195, h - 52);
    if (!pub) cursor(x, c[0] * w, c[1] * h); else if (t < E.click + 1.2) { x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 18; i++) { const a = i * 0.35, d = (t - E.click) * 220; x.beginPath(); x.arc(w - 195 + Math.cos(a) * d, h - 65 + Math.sin(a) * d * 0.7, 5, 0, 7); x.fill(); } } }
}
function screenSide(x, w, h, t) { x.fillStyle = '#10131a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6df6'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 40; i++) { const px = i * (w / 39), py = h * 0.55 + Math.sin(i * 0.5 + t * 1.5) * 50 + Math.sin(i * 0.17) * 40; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.fillStyle = '#6a7490'; for (let i = 0; i < 6; i++) x.fillRect(30, 40 + i * 40, 160 + (i * 37) % 120, 10); }
function screenWall(x, w, h, t) {
  const E = EV; if (t < E.climaxStart) { x.fillStyle = '#0b0c12'; x.fillRect(0, 0, w, h); x.fillStyle = '#9aa3c0'; x.font = `700 ${Math.round(h * 0.07)}px Inter, sans-serif`; x.textAlign = 'center'; x.fillText('SUNUM — HAZIR', w / 2, h / 2); return; }
  bg(x, w, h, ['#0b1030', '#2a1a62']); const pr = t > E.press; const cx = w / 2, cy = h * 0.46; const R0 = h * 0.28;
  const rn = (n) => { let a = n * 7919 + 13; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }; const q = rn(2); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + q() * 0.6})`; x.fillRect(q() * w, q() * h, 3, 3); }
  const glow = x.createRadialGradient(cx, cy, R0 * 0.2, cx, cy, R0 * 1.9); glow.addColorStop(0, pr ? 'rgba(255,214,120,0.55)' : 'rgba(180,170,255,0.35)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = glow; x.fillRect(0, 0, w, h);
  x.fillStyle = '#f1eddc'; x.beginPath(); x.arc(cx, cy, R0, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,0.07)'; for (const [dx, dy, r] of [[-0.35, -0.2, 0.18], [0.25, 0.1, 0.22], [-0.1, 0.4, 0.12]]) { x.beginPath(); x.arc(cx + dx * R0, cy + dy * R0, r * R0, 0, 7); x.fill(); }
  x.fillStyle = '#1a1840'; x.beginPath(); x.moveTo(cx - 70, cy + R0 * 0.96); x.quadraticCurveTo(cx - 80, cy + R0 * 0.35, cx - 38, cy + R0 * 0.28); x.lineTo(cx - 52, cy + R0 * 0.1); x.lineTo(cx - 22, cy + R0 * 0.22); x.lineTo(cx + 22, cy + R0 * 0.22); x.lineTo(cx + 52, cy + R0 * 0.1); x.lineTo(cx + 38, cy + R0 * 0.28); x.quadraticCurveTo(cx + 80, cy + R0 * 0.35, cx + 70, cy + R0 * 0.96); x.closePath(); x.fill();
  const lp = pr ? ease((t - E.press) / 0.9) : 0; x.save(); x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = '#ffd37a'; x.shadowBlur = pr ? 30 : 0; x.font = `800 ${Math.round(h * 0.085)}px Inter, sans-serif`; const ty = h * 0.88 + (1 - lp) * (pr ? 40 : 0); x.globalAlpha = pr ? lp : 1; x.fillText('My Moon My Meow', cx, ty); x.restore();
  if (pr) { x.fillStyle = 'rgba(80,60,0,0.5)'; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill(); const u = (t - E.press); for (let i = 0; i < 46; i++) { const a = i * 0.7 + (i % 5), d = 40 + u * (180 + (i % 7) * 70); const al = Math.max(0, 1 - u / 2.2); x.fillStyle = `rgba(255,${200 + (i % 4) * 14},120,${al})`; x.save(); x.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8); x.rotate(a + u * 3); const sz = 8 + (i % 4) * 4; x.beginPath(); for (let k = 0; k < 5; k++) { x.lineTo(Math.cos(k * 1.2566) * sz, Math.sin(k * 1.2566) * sz); x.lineTo(Math.cos(k * 1.2566 + 0.628) * sz * 0.4, Math.sin(k * 1.2566 + 0.628) * sz * 0.4); } x.closePath(); x.fill(); x.restore(); } }
}
meta.screen = screenMain; meta.screenSide = screenSide; meta.screenSide2 = (x, w, h, t) => screenSide(x, w, h, t + 3); meta.wall = screenWall;

export function build(E) {
  const { T } = E; const L = (id) => T.lines[id];
  const M = E.actor('miyavlon'), D = E.actor('defne'), K = E.actor('kerem'), A = E.actor('asli'); const W = E.world;
  E.meta.duration = 90;
  // ---------------- olay saatleri (saniye) ----------------
  const ev = EV = { open: 1.6, d1: 12.0, s1: 14.4, s1b: 17.6, d2: 25.0, scr: 29.2, s2: 31.0, s2b: 33.6, d3: 38.0, rev: 46.8, d4: 51.0, click: 62.2, climaxStart: 65.0, press: 79.4 };
  ev.cur = (t) => { // imleç yolu: kediden kaçarak butona
    const pts = [[0.2, 0.3, 51.0], [0.55, 0.5, 53.2], [0.4, 0.75, 55.0], [0.75, 0.4, 57.0], [0.6, 0.85, 59.0], [0.82, 0.88, 62.2]]; if (t <= pts[0][2]) return [pts[0][0], pts[0][1]]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][2]) { const a = pts[i - 1], b = pts[i], u = ease((t - a[2]) / (b[2] - a[2])); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } return [0.82, 0.88]; };
  const DESK_Y = 0.775, ZB = -5;
  // ---------------- sahne düzeni ----------------
  const ZT = ZB + 0.45, FACE = PI;                         // kedi duvara/ekrana bakar (yaw=PI)
  const THR = [1.95, ZB + 0.78];
  const SCR_Z = ZB + 0.6;                                   // ana monitör yüzeyi (kedi tarafı)
  const CZ = ZB + 0.85;                                     // kedinin masadaki z'si (monitörün önü)
  M.key(0, { sit: 0, rear: 0, crouch: 0, mouth: 0, headPitch: 0, headTilt: 0, tailWave: 0, tailYaw: 0, tailRaise: 0.2, hwR: 0, hwL: 0, handR: [0, 0, 0], handL: [0, 0, 0], earTwitch: 0, lid: 0.3, lie: 1, pos: THR, yaw: FACE + 0.5, y0: DESK_Y + 0.17, look: [-0.6, 1.3, ZB + 0.6] });
  M.key(6.0, { lid: 0.62 }); M.key(6.6, { lie: 0, sit: 1, look: [-0.6, 1.3, ZB + 0.6] });
  // zıpla: tahttan masaya, monitörün önüne yürü
  M.key(7.6, { sit: 0, y0: DESK_Y + 0.17 }); M.key(7.95, { y0: DESK_Y + 0.5 }, 'out'); M.key(8.3, { y0: DESK_Y }, 'in'); M.key(8.3, { pos: [1.55, CZ], yaw: FACE + 0.3 }, 'inOut');
  M.key(9.5, { pos: [0.2, CZ], yaw: FACE + 0.2 }, 'inOut'); M.key(10.2, { pos: [-0.5, CZ], yaw: FACE + 0.5 }, 'inOut'); M.key(10.5, { sit: 1 });
  M.key(10.7, { tailYaw: 0.9, tailRaise: 0.5 }); M.key(11.3, { tailYaw: -0.9 }); M.key(11.9, { tailYaw: 0.0, tailRaise: 0.35 });
  // taslak 1: pati ile damga
  const paw = (t0, tx, ty, tz, hold = 0.35, side = 'R') => { const hw = 'hw' + side, hn = 'hand' + side; M.key(t0 - 0.5, { [hn]: [tx, ty + 0.22, tz + 0.2], [hw]: 0 }); M.key(t0 - 0.28, { [hw]: 1, [hn]: [tx, ty + 0.16, tz + 0.12] }); M.key(t0, { [hn]: [tx, ty, tz] }, 'in'); M.key(t0 + hold, { [hw]: 1 }); M.key(t0 + hold + 0.3, { [hw]: 0 }); };
  M.key(12.0, { look: [-0.6, 1.3, ZB + 0.5] }); paw(14.3, -0.55, 1.15, SCR_Z); paw(17.5, -0.4, 1.08, SCR_Z);
  M.key(15.0, { tailYaw: 0.7 }); M.key(15.6, { tailYaw: -0.7 }); M.key(16.2, { tailYaw: 0 });
  // taslak 2: başını yana eğer, ekranı kaydırır, çift pati
  M.key(25.4, { headTilt: 0.0 }); M.key(26.0, { headTilt: 0.5 }); M.key(27.8, { headTilt: 0.0 });
  paw(29.1, -0.5, 1.0, SCR_Z, 0.5); M.key(29.9, { handR: [-0.5, 0.78, SCR_Z] }); paw(31.0, -0.55, 1.05, SCR_Z); 
  M.key(33.0, { handL: [-0.72, 1.0, SCR_Z + 0.2], hwL: 0 }); M.key(33.2, { hwL: 1, handL: [-0.72, 1.12, SCR_Z + 0.1], handR: [-0.45, 1.12, SCR_Z + 0.1], hwR: 1 }); M.key(33.5, { handL: [-0.72, 1.02, SCR_Z], handR: [-0.45, 1.02, SCR_Z] }, 'in'); M.key(34.4, { hwL: 1, hwR: 1 }); M.key(34.9, { hwL: 0, hwR: 0 });
  // taslak 3: esner
  M.key(40.0, { lid: 0.62 }); M.key(41.0, { lid: 0.15, headPitch: -0.3 }); M.key(41.5, { mouth: 1.0, headPitch: -0.5 }); M.key(43.1, { mouth: 1.0 }); M.key(43.8, { mouth: 0.0, lid: 0.55, headPitch: 0 });
  // taslak 4: imleci kovalar
  M.key(50.6, { sit: 0, crouch: 1, tailWave: 0.6, tailRaise: 0.1, lid: 0.95 });
  M.key(53.0, { pos: [-0.2, CZ] }); M.key(55.0, { pos: [-0.7, CZ] }); M.key(57.0, { pos: [0.0, CZ] }); M.key(59.0, { pos: [-0.35, CZ] });
  for (const [t0, tx] of [[52.0, -0.15], [54.0, -0.55], [56.2, 0.0], [58.2, -0.3], [60.0, 0.05]]) { M.key(t0 - 0.3, { handR: [tx, 1.2, SCR_Z + 0.15], hwR: 1 }); M.key(t0, { handR: [tx + 0.05, 0.98, SCR_Z] }, 'in'); M.key(t0 + 0.35, { hwR: 0.5 }); }
  M.key(61.0, { tailWave: 0.2 }); M.key(62.0, { handR: [0.45, 0.82, SCR_Z], hwR: 1 }); M.key(62.25, { handR: [0.45, 0.8, SCR_Z] }, 'in'); M.key(63.3, { hwR: 0 });
  M.key(63.2, { sit: 1, crouch: 0, tailWave: 0, tailRaise: 0.25, lid: 0.6 });
  // ---- insanlar (ekranın solunda oturur; kamera ekseninden uzak) ----
  D.key(0, { pos: [-2.15, ZB + 1.35], yaw: PI + 0.35, sit: 1, seatH: 0.5, expr: 'neutral', look: [-2.0, 1.2, ZB + 0.6], hwL: 0, hwR: 0, handL: [0, 0, 0], handR: [0, 0, 0] }); D.show(0, 0); D.show(2.0, 1);
  D.key(2.0, { handL: [-2.2, 0.85, ZB + 0.95], handR: [-1.95, 0.85, ZB + 0.95], hwL: 1, hwR: 1, gripL: 0.3, gripR: 0.3 });
  K.key(0, { pos: [-3.1, ZB + 1.4], yaw: PI + 0.6, sit: 1, seatH: 0.5, expr: 'neutral', look: [-2.4, 1.2, ZB + 0.6], hwL: 0, hwR: 0, handL: [0, 0, 0], handR: [0, 0, 0] }); K.show(0, 0); K.show(2.0, 1);
  K.key(2.0, { handL: [-3.15, 0.85, ZB + 1.0], handR: [-2.85, 0.85, ZB + 1.0], hwL: 1, hwR: 1 });
  A.key(0, { pos: [3.0, -2.0], yaw: PI, sit: 0, expr: 'neutral', hwL: 0, hwR: 0 }); A.show(0, 0); A.show(64.4, 1);
  D.key(14.2, { expr: 'surprised', look: { head: 'miyavlon' } }); D.key(16.2, { expr: 'worried' }); D.key(17.6, { expr: 'worried' }); D.key(19.4, { expr: 'neutral', look: [-2.0, 1.2, ZB + 0.6] });
  K.key(41.0, { look: { head: 'miyavlon' } }); K.key(43.9, { expr: 'tired' }); K.key(45.2, { expr: 'neutral' }); D.key(62.3, { expr: 'surprised', hwL: 0, hwR: 0, look: { head: 'miyavlon' } }); K.key(62.3, { expr: 'surprised', hwL: 0, hwR: 0, look: { head: 'miyavlon' } });
  // ---- doruk: sunum odası (65-82) ----
  D.key(64.4, { pos: [1.9, -2.2], yaw: PI - 0.25, sit: 0, hwL: 0, hwR: 0, expr: 'worried', look: [3.0, 1.4, ZB + 0.3] }, 'hold'); K.key(64.4, { pos: [4.0, -2.2], yaw: PI + 0.3, sit: 0, hwL: 0, hwR: 0, expr: 'worried', look: [3.0, 1.4, ZB + 0.3] }, 'hold');
  A.key(64.4, { pos: [3.0, -1.9], yaw: PI, expr: 'worried', look: [3.0, 1.4, ZB + 0.3] }, 'hold');
  M.key(64.4, { pos: [1.6, ZT + 0.5], y0: DESK_Y, yaw: FACE, sit: 1, crouch: 0, lie: 0, lid: 0.7, tailYaw: 0, hwR: 0 }, 'hold');
  M.key(65.2, { sit: 0 }); M.key(66.0, { pos: [2.0, ZT + 0.5], yaw: FACE }, 'inOut'); M.key(70.6, { pos: [3.0, ZT + 0.35], yaw: FACE }, 'inOut');
  M.key(71.4, { tailRaise: 0.5 });
  M.key(72.0, { rear: 1, sit: 0 }); M.key(72.7, { handR: [2.98, 1.0, ZB + 0.15], hwR: 1 }); M.key(73.4, { handR: [3.0, 1.3, ZB + 0.2] });
  M.key(74.0, { tailYaw: 1.1 }); M.key(77.0, { tailYaw: 1.1 }); M.key(77.6, { tailYaw: 0.0 });
  M.key(78.0, { handR: [3.0, 1.34, ZB + 0.2] }); M.key(78.9, { handR: [3.0, 1.34, ZB + 0.12] }, 'inOut'); M.key(79.4, { handR: [3.0, 1.33, ZB + 0.04] }, 'in'); M.key(80.3, { hwR: 0.4, handR: [3.0, 1.33, ZB + 0.1] });
  M.key(81.2, { rear: 0, sit: 1, hwR: 0 }); M.key(81.7, { tailRaise: 0.9 });
  for (const a of [D, K, A]) { a.key(77.0, { expr: 'worried' }); a.key(79.4, { expr: 'surprised' }); a.key(81.0, { expr: 'smile' }); }
  // ---- kapanış: alkış, kedi masadan iner, kapıya yürür ----
  const clap = (a, n, t0, t1) => { for (let t = t0, i = 0; t < t1; t += 0.16, i++) { const apart = i % 2 === 0; a.key(t, { handL: { rel: n, p: [apart ? 0.3 : 0.1, 1.3, 0.3] }, handR: { rel: n, p: [apart ? -0.3 : -0.1, 1.3, 0.3] }, hwL: 1, hwR: 1, gripL: 0.1, gripR: 0.1 }, 'linear'); } };
  clap(D, 'defne', 82.0, 85.4); clap(K, 'kerem', 82.2, 85.4); clap(A, 'asli', 82.1, 85.4); for (const a of [D, K, A]) a.key(85.6, { hwL: 0, hwR: 0 });
  M.key(83.0, { sit: 1 }); M.key(84.7, { sit: 0, tailRaise: 1.0 }); M.key(85.0, { pos: [3.0, ZT + 0.35], yaw: FACE }); M.key(86.0, { pos: [3.6, ZT + 0.95], yaw: 0.9 }, 'inOut');
  M.key(86.4, { y0: DESK_Y }); M.key(86.8, { y0: 0 }, 'in'); M.key(86.8, { pos: [3.7, -2.4] }, 'hold'); M.key(88.4, { pos: [4.3, -2.2], yaw: PI * 0.5 }, 'linear');
  W.key(0, { door: 0, warm: 0, fade: 0, exposure: 1 }); W.key(84.8, { door: 0 }); W.key(85.8, { door: 1 });
  for (const [a, b2] of [[14.2, 15.8], [17.4, 18.8], [29.0, 30.6], [31.0, 32.4], [33.4, 35.0], [62.1, 64.0], [79.2, 85.0]]) { W.key(a - 0.1, { warm: 0 }); W.key(a + 0.1, { warm: 1 }); W.key(b2 - 0.2, { warm: 1 }); W.key(b2 + 0.4, { warm: 0 }); }
  W.key(3.0, { fade: 0 }); W.key(88.9, { fade: 0 }); W.key(89.9, { fade: 1 });
  // ---------------- kamera planları (kamera aileleri) ----------------
  const cam = (pos, look, fov = 30) => ({ pos, look, fov });
  let shotN = 0; const shot = (t0, t1, p0, l0, f0, p1, l1, f1, light = 'ofis', o = {}) => E.shot('p' + (++shotN), t0, t1, { light, focus: l0, from: cam(p0, l0, f0), to: cam(p1 ?? p0, l1 ?? l0, f1 ?? f0), shake: 0.004, ...o });
  const SCRC = [-0.6, 1.2, ZB + 0.5], CAT = [-0.5, 0.98, CZ - 0.05];
  const FA = (t0, t1, light = 'ofis', f0 = 44, f1 = 40) => shot(t0, t1, [-0.6, 1.45, -2.0], [-0.6, 1.08, ZB + 0.5], f0, [-0.6, 1.4, -2.3], [-0.6, 1.08, ZB + 0.5], f1, light);   // ekran + kedi geniş
  const FB = (t0, t1, light = 'ofis', f0 = 30, f1 = 26) => shot(t0, t1, [-1.55, 1.25, CZ + 1.35], [-0.5, 1.08, CZ - 0.1], f0, [-1.35, 1.2, CZ + 1.15], [-0.5, 1.08, CZ - 0.1], f1, light);                        // kedi yakın
  const FC = (t0, t1, light = 'ofis', f0 = 38, f1 = 34) => shot(t0, t1, [0.45, 1.2, CZ + 0.95], [-0.6, 1.1, ZB + 0.45], f0, [0.3, 1.18, CZ + 0.8], [-0.6, 1.1, ZB + 0.45], f1, light);         // omuz üstü: pati + ekran
  const FD = (t0, t1, light = 'ofis') => shot(t0, t1, [-1.2, 1.5, -2.0], [-2.5, 1.25, ZB + 1.3], 34, [-1.3, 1.5, -2.2], [-2.5, 1.25, ZB + 1.3], 30, light);                          // ekip tepkisi
  shot(0.0, 2.6, [-0.6, 1.3, ZB + 1.4], SCRC, 36, [-0.6, 1.3, ZB + 1.1], SCRC, 30, 'ekran');
  FA(2.6, 6.4, 'ekran', 46, 42);
  shot(6.4, 9.3, [0.9, 1.35, -2.4], [1.9, 1.0, ZB + 0.8], 38, [0.6, 1.25, -2.6], [1.2, 0.95, ZB + 0.8], 36, 'ofis');
  FB(9.3, 11.6, 'ofis', 36, 32); FA(11.6, 12.9);
  FC(12.9, 14.3); FC(14.3, 15.6, 'altin', 30, 26); FD(15.6, 16.8); FC(16.8, 18.9, 'altin', 32, 28); FA(18.9, 21.3); FB(21.3, 23.2, 'ofis', 36, 32); FA(23.2, 25.0, 'ofis', 50, 44);
  FA(25.0, 27.2); FB(27.2, 29.0, 'ofis', 34, 30); FC(29.0, 30.7, 'altin', 30, 26); FA(30.7, 33.0, 'altin'); FB(33.0, 35.2, 'altin', 32, 28); FD(35.2, 38.0);
  FA(38.0, 40.6); FB(40.6, 44.2, 'ofis', 32, 26); FD(44.2, 46.8); FA(46.8, 49.2, 'ofis', 46, 40); FC(49.2, 51.0);
  FA(51.0, 53.4); FB(53.4, 55.6, 'ofis', 34, 30); FC(55.6, 57.6, 'ofis', 40, 34); FA(57.6, 60.4, 'ofis', 44, 38); FB(60.4, 62.0, 'ofis', 34, 30); FA(62.0, 63.8, 'altin', 48, 42); FD(63.8, 65.0);
  // doruk
  shot(65.0, 69.0, [0.3, 1.45, -1.4], [2.6, 1.2, ZB + 0.6], 46, [0.9, 1.45, -1.5], [2.7, 1.2, ZB + 0.6], 42, 'ofis', { shake: 0.002 });
  shot(69.0, 72.0, [1.5, 1.05, ZT + 1.9], [2.6, 0.95, ZT + 0.4], 36, [2.1, 1.05, ZT + 1.5], [2.9, 1.0, ZT + 0.35], 30, 'ofis', { shake: 0.002 });
  shot(72.0, 74.6, [2.0, 1.2, ZT + 1.6], [3.0, 1.2, ZB + 0.3], 32, [2.4, 1.25, ZT + 1.4], [3.0, 1.28, ZB + 0.3], 28, 'altin', { shake: 0.002 });
  shot(74.6, 77.4, [2.2, 1.5, -1.0], [3.0, 1.45, -2.4], 30, [2.4, 1.5, -1.0], [3.0, 1.45, -2.4], 26, 'ofis', { shake: 0.002 });
  shot(77.4, 79.8, [2.0, 1.3, ZT + 1.1], [3.0, 1.3, ZB + 0.3], 26, [2.3, 1.32, ZT + 0.95], [3.0, 1.33, ZB + 0.25], 22, 'ofis', { shake: 0.001 });
  shot(79.8, 82.0, [3.0, 2.3, -2.6], [3.0, 1.3, ZB + 0.3], 34, [3.0, 2.5, -0.8], [3.0, 1.25, ZB + 0.3], 44, 'altin', { shake: 0.002 });
  shot(82.0, 85.0, [3.0, 2.4, -0.4], [3.0, 1.0, -4.0], 46, [3.0, 2.5, 0.2], [3.0, 1.0, -4.0], 42, 'altin');
  shot(85.0, 87.4, [1.6, 1.0, ZT + 1.8], [3.3, 0.9, ZT + 0.5], 36, [2.0, 1.0, -1.6], [3.8, 0.5, -2.3], 36, 'ofis');
  shot(87.4, 90.0, [2.0, 0.6, -0.4], [4.0, 0.35, -2.3], 36, [2.8, 0.5, -0.4], [4.4, 0.4, -2.2], 32, 'ofis');
  // ---------------- bindirmeler ----------------
  E.overlay({ t0: 11.6, t1: 14.2, cls: 'titleCard', fadeIn: 0.5, fadeOut: 0.4, css: { top: '700px', left: '0', right: '0', textAlign: 'center' }, html: `<div style="font:800 118px Inter;color:#fff;text-shadow:0 8px 40px rgba(122,108,255,.9);letter-spacing:-2px;line-height:1.05">My Moon<br><span style="color:#f3c84a">My Meow</span></div>` });
  const counter = (from, to, n) => E.overlay({ t0: from, t1: to, fadeIn: 0.15, fadeOut: 0.25, css: { top: '150px', right: '50px' }, html: `<div style="font:800 40px Inter;color:#fff;background:rgba(10,10,20,.72);border:3px solid #f3c84a;border-radius:40px;padding:14px 30px">Miyavlon Onayı: <span style="color:#f3c84a">${n} / 7</span></div>` });
  counter(14.6, 22.5, 1); counter(31.4, 38.5, 3); counter(62.4, 66.0, 4); counter(79.7, 85.5, 7);
  const label = (a, b, txt, top = 1560) => E.overlay({ t0: a, t1: b, fadeIn: 0.2, fadeOut: 0.2, css: { top: top + 'px', left: 0, right: 0, textAlign: 'center' }, html: `<div style="display:inline-block;font:800 54px Inter;color:#fff;background:rgba(10,10,20,.7);padding:14px 34px;border-radius:18px">${txt}</div>` });
  label(18.0, 20.8, 'Çift tıkla… çift pati.'); label(34.2, 36.4, 'Çift onay.'); label(40.8, 44.0, 'Revizyon istiyorum. 🥱'); label(62.4, 64.6, 'Kimse kıpırdamıyor.');
  E.overlay({ t0: 86.9, t1: 90, cls: 'card', fadeIn: 0.7, fadeOut: 0.3, css: { top: '640px' }, html: `<div class="kissa" style="font-size:66px">Hiçbir taslak,<br>bir pati onayından<br><em>daha güçlü değildir.</em></div><div style="margin-top:50px;font:600 34px Inter;color:#cfd3ea;letter-spacing:2px">My Moon My Meow — Özel Yayın</div>` });
  // ---------------- ses olayları ----------------
  E.sfx(0.0, 'fan', { t1: 90 }); E.sfx(1.6, 'screenon', {});
  for (let t = 2.0; t < 12; t += 0.37) E.sfx(t, 'key', { vol: 0.5 });
  E.sfx(7.9, 'jump', {}); E.sfx(8.7, 'land', {}); E.sfx(10.4, 'swish', { vol: 0.6 }); E.sfx(10.9, 'swish', { vol: 0.6 }); E.sfx(11.8, 'whoosh', {});
  for (const [t, v] of [[14.3, 1], [17.5, 1], [29.1, 1], [31.0, 1], [33.6, 1.2], [62.3, 1], [79.4, 1.3]]) E.sfx(t, 'stamp', { vol: v });
  E.sfx(33.45, 'stamp', { vol: 0.9 }); E.sfx(12.9, 'whoosh', {}); E.sfx(25.0, 'whoosh', {}); E.sfx(35.2, 'whoosh', {}); E.sfx(38.0, 'whoosh', {}); E.sfx(46.8, 'whoosh', {}); E.sfx(51.0, 'whoosh', {}); E.sfx(65.0, 'whoosh', { vol: 0.8 });
  E.sfx(41.4, 'yawn', {}); for (const t of [52.0, 54.0, 56.2, 58.2, 60.0]) E.sfx(t, 'pawtap', { vol: 0.5 }); E.sfx(62.2, 'click', { vol: 1 }); E.sfx(62.3, 'sparkle', {});
  for (const [t, n] of [[14.7, 1], [31.6, 3], [62.5, 4]]) E.sfx(t, 'ding', { vol: 0.8 }); E.sfx(79.7, 'ding', { vol: 1 }); E.sfx(79.5, 'sparkle', { vol: 1.2 });
  E.sfx(82.0, 'applause', { t1: 85.6 }); E.sfx(85.6, 'door', { vol: 0.7 }); for (let t = 87.6; t < 89.0; t += 0.3) E.sfx(t, 'catstep', { vol: 0.4 });
  E.sfx(89.5, 'meow', { vol: 1.0 }); E.sfx(0, 'musicStart', {});
}
