// Anime sahne oynatıcısı: bölüm verisini (episodes/epN.js) zaman çizelgesine derler, 60 FPS Canvas'ta oynatır.
import { clamp, lerp, EASE, rng, TAU } from './util.js';
import { OUT, fillStroke, ell, rrect, star, glow } from './draw.js';
import { SPECS, makeActor, drawActor, drawEmo, headPos, makeEgg, drawEgg, drawFruit } from './characters.js';
import { makeBackground, groundY, BUSH, CAVE } from './background.js';
import { makeCave } from './cave.js';

const W = 1280, H = 720;
const MOODS = { panic: { wide: 1, brow: 1, smile: -0.3, lid: 0 }, scared: { wide: 1, brow: 1, smile: -0.5, lid: 0 }, excited: { wide: 0.35, brow: -0.3, smile: 1, lid: 0 }, sleepy: { wide: 0, brow: 0.2, smile: 0.35, lid: 0.45 }, smug: { wide: 0, brow: -0.5, smile: 0.7, lid: 0.25 }, curious: { wide: 0.2, brow: 0.5, smile: 0.2, lid: 0 }, happy: { wide: 0.1, brow: -0.2, smile: 1, lid: 0 }, neutral: { wide: 0, brow: 0, smile: 0.4, lid: 0 } };

export class Player {
  constructor({ canvas, audio, voice, ui }) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.audio = audio; this.voice = voice; this.ui = ui || {}; this.bg = makeBackground(W, H, 2400); this.cave = makeCave(W, H, 2400);
    this.state = 'idle'; this.now = 0; this.t = 0; this.subs = true; this.last = 0; this.raf = 0; this.fast = false; this.reset();
    this._loop = this._loop.bind(this); this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() { const r = this.cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr); this.k = this.cv.width / W; }
  reset() {
    this.actors = { minis: makeActor('minis', 640, 585), dubis: makeActor('dubis', 800, 585), gugis: makeActor('gugis', 1000, 585), pasta: makeActor('pasta', 0, 585) };
    this.actors.pasta.scale = 0.62; this.actors.pasta.hidden = true; this.scenery = 'forest'; this.caveGlow = 0.5;
    this.egg = makeEgg(); this.fruit = { x: 0, y: 0, rot: 0, vy: 0, visible: false, rolling: false }; this.cam = { x: 700, y: 360, zoom: 1, shake: 0, bars: 0 };
    this.tweens = []; this.timers = []; this.fx = []; this.parts = []; this.cues = []; this.ci = 0; this.t = 0; this.hold = 0; this.line = null; this.bush = { shake: 0, glow: 0 }; this.title = null; this.dusk = 0; this.flash = 0; this.lineEnd = null; this.speakerId = null;
    this.speed = { a: 0, t0: -9 }; this.waitDecision = false; this.choice = null; this.props = { tracks: [], rune: { glow: 0.12 } }; this._camBase = null; this._mt = {}; if (this.bubbles === undefined) this.bubbles = false;
    for (const a of Object.values(this.actors)) { a.hidden = a.id === 'pasta'; }
  }
  // ---------------------------------------------------------------- derleme
  load(ep) {
    this.ep = ep; this.reset(); this._applySetup(ep.initial || {}); this.compile(); this.drawFrame();
  }
  _compileSteps(steps, start) {
    let cursor = start; const cues = [];
    for (const s of steps) {
      if (s.wait != null) { cursor += s.wait; continue; }
      if (s.say) { const line = this.ep.lines[s.say]; const dur = this.voice.duration(s.say, line.text); const t = cursor + (s.at || 0); cues.push({ t, type: 'say', id: s.say, dur, line, who: line.who }); cursor = t + dur + (s.gap ?? 0.16); continue; }
      cues.push({ t: cursor + (s.at || 0), type: 'do', ...s });
    }
    return { cues, end: cursor };
  }
  compile() {
    let cursor = 0; this.cues = []; this.sceneMarks = [];
    for (const sc of this.ep.scenes) { this.sceneMarks.push({ id: sc.id, t: cursor }); const c = this._compileSteps(sc.steps, cursor); this.cues.push(...c.cues); cursor = c.end; }
    this.cues.sort((a, b) => a.t - b.t); this.total = cursor; this._autoCam();
  }
  // Sürekli görsel devinim: açık kamera hareketi olmayan konuşma bölümlerine her ~4-5 sn'de bir otomatik kamera hareketi (zoom/pan) ekler.
  _autoCam() {
    const explicit = this.cues.filter((c) => c.type === 'do' && c.do === 'cam').map((c) => [c.t, c.t + (c.dur ?? 1)]);
    const busy = (t) => explicit.some(([a, b]) => t >= a - 0.2 && t <= b + 0.2); let last = -9, k = 0; const add = [];
    for (const c of this.cues) {
      if (c.type === 'do' && c.do === 'cam') last = c.t;
      if (c.type !== 'say') continue;
      if (c.t - last >= 4.2 && !busy(c.t + 0.15)) { add.push({ t: c.t + 0.15, type: 'do', do: 'camAuto', k: k++, who: c.who, dur: Math.min(5.5, c.dur + 0.4) }); last = c.t; }
    }
    this.cues.push(...add); this.cues.sort((a, b) => a.t - b.t); this.autoCamCount = add.length;
  }
  // ---------------------------------------------------------------- kontrol
  async start() { await this.audio.unlock(); this.audio.music('happy'); this.state = 'playing'; this.last = performance.now(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this._loop); this.ui.onState?.(this.state); }
  pause() { if (this.state !== 'playing') return; this.state = 'paused'; this.voice.pause(); this.audio.music('off'); this.ui.onState?.(this.state); }
  resume() { if (this.state !== 'paused') return; this.state = this.waitDecision ? 'decision' : 'playing'; this.voice.resume(); this.audio.music(this._musicMode || 'happy'); this.last = performance.now(); this.ui.onState?.(this.state); }
  toggle() { if (this.state === 'playing' || this.state === 'decision') this.pause(); else if (this.state === 'paused') this.resume(); }
  async jumpTo(t) { this.voice.stop(); this.audio.music('off'); this.ui.onRestart?.(); await this.seek(Math.max(0, Math.min(t, this.total - 0.05))); if (this.state === 'decision') return; await this.start(); }
  async restart() { this.voice.stop(); this.audio.music('off'); this.reset(); this._applySetup(this.ep.initial || {}); this.compile(); this.ui.onRestart?.(); await this.start(); }
  setSubs(on) { this.subs = on; this.ui.onSubs?.(on); }
  // ---------------------------------------------------------------- ana döngü
  _loop(ts) {
    this.raf = requestAnimationFrame(this._loop); let dt = Math.min(0.05, (ts - this.last) / 1000); this.last = ts;
    if (this.state === 'paused' || this.state === 'idle') { this.drawFrame(); return; }
    this.step(dt); this.drawFrame();
  }
  step(dt) {
    this.now += dt;
    if (this.state === 'playing') {
      // konuşma sesi uzarsa (tarayıcı sesi/harici dosya) zaman çizelgesini kısa süre bekle
      if (this.line && this.t >= this.line.t0 + this.line.dur && !this.line.done && this.line.engine !== 'silent' && this.hold < 2.5) { this.hold += dt; } else { this.t += dt; if (this.line && this.line.done) this.hold = 0; }
      this._advanceCues(); this._advanceTimers(); this._updateTweens(this.t);
      if (this.line) { this.voice.sync(this.line, this.t - this.line.t0); if (this.t >= this.line.t0 + this.line.dur && (this.line.done || this.hold >= 2.5 || this.line.engine === 'silent')) this._endLine(); }
    } else { this._advanceTimers(); this._updateTweens(this.t); }
    this._updateActors(dt); this._updateParts(dt);
  }
  _advanceCues() { while (this.ci < this.cues.length && this.cues[this.ci].t <= this.t) this._fire(this.cues[this.ci++]); }
  _advanceTimers() { for (let i = this.timers.length - 1; i >= 0; i--) { if (this.timers[i].t <= this.t) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); } } }
  later(d, fn) { this.timers.push({ t: this.t + d, fn }); }
  // ---------------------------------------------------------------- tween
  tw(obj, key, to, dur, ease = 'inOut') { this.tweens = this.tweens.filter((x) => !(x.obj === obj && x.key === key)); if (dur <= 0) { obj[key] = to; return; } this.tweens.push({ obj, key, from: obj[key], to, t0: this.t, dur, ease }); }
  kf(obj, key, frames) { let acc = 0; frames.forEach(([dt, v, ease], i) => { acc += dt; if (i === 0 && dt === 0) { obj[key] = v; return; } const at = acc; this.later(at - dt, () => this.tw(obj, key, v, dt || 0.001, ease || 'inOut')); }); }
  _updateTweens(t) { for (let i = this.tweens.length - 1; i >= 0; i--) { const w = this.tweens[i]; const u = clamp((t - w.t0) / w.dur); w.obj[w.key] = lerp(w.from, w.to, (EASE[w.ease] || EASE.inOut)(u)); if (u >= 1) this.tweens.splice(i, 1); } }
  // ---------------------------------------------------------------- cue'lar
  _fire(c) { if (c.type === 'say') return this._say(c); const h = this['do_' + c.do]; if (h) h.call(this, c); else console.warn('bilinmeyen cue', c.do); }
  _say(c) {
    const a = this.actors[c.who]; if (this.line) this._endLine(); this.speakerId = c.who; const spec = SPECS[c.who];
    this.line = this.voice.play(c.id, c.line, c.t, spec); this.line.t0 = c.t; this.line.dur = c.dur; this.lineT0 = c.t;
    const m = MOODS[c.line.emo] || null; if (m) for (const k of Object.keys(m)) this.tw(a, k, m[k], 0.15, 'out');
    for (const [id, o] of Object.entries(this.actors)) if (id !== c.who && !o.hidden) { this.tw(o, 'lookX', clamp(Math.sign(a.x - o.x) * o.facing * 0.9, -1, 1), 0.2); this.tw(o, 'lookY', -0.2, 0.2); }
    this.ui.onCaption?.(spec.name, c.line.text, spec.tag);
  }
  _endLine() { const h = this.line; if (!h) return; const a = this.actors[h.who]; this.voice.stop(); this.line = null; this.speakerId = null; a.mouth = 0; for (const k of ['wide', 'brow', 'lid']) this.tw(a, k, k === 'lid' && a.id === 'dubis' ? 0.3 : 0, 0.5); this.tw(a, 'smile', 0.4, 0.5); this.ui.onCaption?.(null); }
  _applySetup(s) {
    for (const [id, o] of Object.entries(s.actors || {})) { const a = this.actors[id]; if (!a) continue; a.x = o.x ?? a.x; a.y = o.y ?? groundY(a.x); a.facing = o.face ?? a.facing; a.hidden = !!o.hidden; a.hold = o.hold ?? a.hold; a.scale = o.scale ?? a.scale; }
    if (s.egg) Object.assign(this.egg, s.egg); if (s.cam) { Object.assign(this.cam, s.cam); this._camBase = { x: this.cam.x, y: this.cam.y, zoom: this.cam.zoom }; } if (s.fruit) Object.assign(this.fruit, s.fruit);
  }
  do_setup(c) { this._applySetup(c); }
  do_move(c) { const a = this.actors[c.who]; this.tw(a, 'x', c.x, c.dur ?? 1, c.ease || 'inOut'); if (c.face == null && Math.abs(c.x - a.x) > 8) a.facing = Math.sign(c.x - a.x) || a.facing; if (c.face != null) a.facing = c.face; if (c.y != null) this.tw(a, 'y', c.y, c.dur ?? 1); else this.later(c.dur ?? 1, () => { a.y = groundY(a.x); }); }
  do_face(c) { this.actors[c.who].facing = c.dir; }
  do_look(c) { const a = this.actors[c.who]; this.tw(a, 'lookX', c.x ?? 0, 0.2); this.tw(a, 'lookY', c.y ?? 0, 0.2); }
  do_emo(c) { const a = this.actors[c.who]; a.emo = c.icon; a.emoT = this.now; }
  do_mood(c) { const a = this.actors[c.who]; const m = typeof c.mood === 'string' ? MOODS[c.mood] : c.mood; for (const k of Object.keys(m)) this.tw(a, k, m[k], c.dur ?? 0.2, 'out'); }
  do_hold(c) { this.actors[c.who].hold = c.item; }
  do_sfx(c) { this.audio.sfx(c.name); }
  do_music(c) { this._musicMode = c.mode; this.audio.music(c.mode); }
  do_camAuto(c) {
    const cam = this.cam, b = this._camBase || (this._camBase = { x: cam.x, y: cam.y, zoom: cam.zoom }); const sp = this.actors[c.who]; const sx = sp ? clamp((sp.x - b.x) * 0.4, -150, 150) : 0; const d = c.dur ?? 3;
    const P = [() => [b.x + sx, b.y, b.zoom * 1.08], () => [b.x - 70, b.y, b.zoom * 1.02], () => [b.x, b.y, b.zoom * 0.97], () => [b.x + sx * 0.6, b.y - 22, b.zoom * 1.12], () => [b.x + 75, b.y + 14, b.zoom * 1.04]];
    const [x, y, z] = P[c.k % P.length](); this.tw(cam, 'x', x, d, 'inOut'); this.tw(cam, 'y', y, d, 'inOut'); this.tw(cam, 'zoom', z, d, 'inOut');
  }
  do_prop(c) {
    const pr = this.props; if (c.a === 'tracks') { pr.tracks = []; for (let i = 0; i < (c.n || 6); i++) { const u = i / Math.max(1, (c.n || 6) - 1); const x = c.x0 + (c.x1 - c.x0) * u; pr.tracks.push({ x, y: groundY(x) + 44 + (i % 2 ? 16 : -6), rot: (i % 2 ? 0.12 : -0.1), s: 0.8 + u * 0.35, t0: this.now + i * 0.28 }); this.later(i * 0.28, () => this.audio.sfx('tick')); } } else if (c.a === 'runeGlow') { this.tw(pr.rune, 'glow', c.v ?? 1, c.dur ?? 1, 'inOut'); }
  }
  do_cam(c) { { const b = this._camBase || (this._camBase = { x: this.cam.x, y: this.cam.y, zoom: this.cam.zoom }); if (c.x != null) b.x = c.x; if (c.y != null) b.y = c.y; if (c.zoom != null) b.zoom = c.zoom; } const d = c.dur ?? 1; if (c.x != null) this.tw(this.cam, 'x', c.x, d, c.ease || 'inOut'); if (c.y != null) this.tw(this.cam, 'y', c.y, d, c.ease || 'inOut'); if (c.zoom != null) this.tw(this.cam, 'zoom', c.zoom, d, c.ease || 'inOut'); if (c.bars != null) this.tw(this.cam, 'bars', c.bars, d); }
  do_shake(c) { this.cam.shake = c.amp ?? 14; this.tw(this.cam, 'shake', 0, c.dur ?? 0.5, 'out'); }
  do_flash(c) { this.flash = c.amp ?? 1; this.tw(this, 'flash', 0, c.dur ?? 0.4, 'out'); }
  do_speed(c) { this.speed = { a: c.amp ?? 1, t0: this.now, dur: c.dur ?? 0.8, ox: c.ox ?? 0.5, oy: c.oy ?? 0.5 }; }
  do_text(c) { return; this.fx.push({ type: 'text', text: c.text, x: c.x, y: c.y, color: c.color || '#ffd23f', t0: this.now, dur: c.dur ?? 1.1, size: c.size || 80, rot: c.rot ?? -0.12, world: c.world !== false }); }
  do_title(c) { this.title = { text: c.text, sub: c.sub, t0: this.now, dur: c.dur ?? 2.4 }; this.audio.sfx('whoosh'); this.later(0.28, () => { this.audio.sfx('thud'); this.cam.shake = 10; this.tw(this.cam, 'shake', 0, 0.4, 'out'); }); }
  do_bush(c) { if (c.a === 'shake') { this.bush.shake = c.amp ?? 1; this.tw(this.bush, 'shake', 0, c.dur ?? 0.8, 'out'); } if (c.glow != null) this.tw(this.bush, 'glow', c.glow, c.dur ?? 0.3); }
  do_sparkles(c) { this.burst(c.x, c.y, c.n ?? 24, c.kind || 'spark'); }
  do_dusk(c) { this.tw(this, 'dusk', c.v ?? 0, c.dur ?? 3, 'inOut'); }
  do_scenery(c) { this.scenery = c.mode || 'forest'; if (c.glow != null) this.caveGlow = c.glow; }
  do_cave(c) { this.tw(this, 'caveGlow', c.v ?? 0.5, c.dur ?? 1, 'inOut'); }
  do_scene(c) { /* sahne işareti; başka etki yok */ }
  do_decision() { this.waitDecision = true; this.state = 'decision'; this.audio.music('mystery'); this.ui.onDecision?.(this.ep.decision); this.ui.onState?.('decision'); }
  do_end() { this.state = 'ended'; this.audio.music('off'); this.ui.onEnd?.(this.choice, this.ep); this.ui.onState?.('ended'); }
  // ---- aktör makroları
  do_act(c) {
    const a = c.who ? this.actors[c.who] : null; const f = a ? a.facing : 1;
    switch (c.a) {
      case 'jump': this.kf(a, 'jump', [[0, 0], [0.2, c.h ?? 60, 'out'], [0.22, 0, 'in']]); this.kf(a, 'sy', [[0, 1], [0.08, 0.82, 'out'], [0.14, 1.12], [0.3, 0.9, 'in'], [0.14, 1]]); this.audio.sfx('boing'); break;
      case 'scare': this.audio.sfx('gasp'); a.emo = '!'; a.emoT = this.now; this.tw(a, 'wide', 1, 0.08, 'out'); this.tw(a, 'brow', 1, 0.08); this.kf(a, 'jump', [[0, 0], [0.14, c.h ?? 70, 'out'], [0.2, 0, 'in']]); this.tw(a, 'ox', -f * (c.back ?? 36), 0.34, 'out'); this.later(1.2, () => this.tw(a, 'ox', 0, 0.5)); this.tw(a, 'tilt', -0.28, 0.15, 'out'); this.later(0.9, () => { this.tw(a, 'tilt', 0, 0.4); this.tw(a, 'wide', 0.3, 0.5); }); this.kf(a, 'sy', [[0, 1], [0.06, 0.8], [0.2, 1.12], [0.2, 1]]); break;
      case 'shiver': this.tw(a, 'shake', 5, 0.1); this.later(c.dur ?? 1, () => this.tw(a, 'shake', 0, 0.2)); break;
      case 'poke': this.tw(a, 'beak', 1, 0.22, 'out'); this.later(0.5, () => this.tw(a, 'beak', 0, 0.35, 'inOut')); break;
      case 'laugh': for (let i = 0; i < 6; i++) this.later(i * 0.16, () => { a.jump = 0; this.tw(a, 'sy', i % 2 ? 1 : 0.9, 0.08); }); this.tw(a, 'mouth', 0.85, 0.1); this.later(1.0, () => this.tw(a, 'mouth', 0, 0.2)); break;
      case 'drop': this.drop(a); break;
      case 'trip': this.audio.sfx('slip'); this.tw(a, 'tilt', 1.0, 0.25, 'in'); this.tw(a, 'ox', f * 70, 0.5, 'out'); this.later(1.6, () => this.tw(a, 'ox', 0, 0.5)); this.kf(a, 'jump', [[0, 0], [0.12, 30, 'out'], [0.2, 0, 'in']]); this.later(0.45, () => { this.audio.sfx('thud'); this.cam.shake = 8; this.tw(this.cam, 'shake', 0, 0.3, 'out'); a.emo = '?'; a.emoT = this.now; }); this.later(1.5, () => this.tw(a, 'tilt', 0, 0.45)); break;
      case 'sweat': this.tw(a, 'sweat', 1, 0.3); this.later(c.dur ?? 2, () => this.tw(a, 'sweat', 0, 0.4)); break;
      case 'arm': this.tw(a, 'armUp', c.v ?? 1, 0.2, 'out'); if (c.dur) this.later(c.dur, () => this.tw(a, 'armUp', 0, 0.3)); break;
      case 'bounce': for (let i = 0; i < (c.n || 3); i++) this.later(i * 0.34, () => { this.kf(a, 'jump', [[0, 0], [0.14, c.h ?? 34, 'out'], [0.18, 0, 'in']]); }); break;
      case 'turn': a.facing = c.dir ?? -f; break;
      case 'show': a.hidden = false; if (c.x != null) { a.x = c.x; a.y = groundY(c.x); } if (c.face != null) a.facing = c.face; break;
      case 'glow': this.tw(a, 'glow', c.v ?? 1, c.dur ?? 0.5); break;
      case 'hiccup': this.kf(a, 'jump', [[0, 0], [0.1, 44, 'out'], [0.16, 0, 'in']]); this.audio.sfx('ding'); this.flash = Math.max(this.flash, 0.3); this.tw(this, 'flash', 0, 0.45, 'out'); this.burst(a.x, a.y - 60, 14, 'spark'); this.tw(a, 'glow', 1, 0.1); this.later(0.9, () => this.tw(a, 'glow', 0.35, 0.8)); break;
      case 'squeeze': this.tw(a, 'sx', 0.8, 0.5, 'in'); this.tw(a, 'sy', 1.08, 0.5, 'in'); this.tw(a, 'shake', 4, 0.2); this.later(c.dur ?? 2, () => { this.tw(a, 'shake', 0, 0.1); }); break;
      case 'pop': this.tw(a, 'sx', 1, 0.12, 'out'); this.tw(a, 'sy', 1, 0.12, 'out'); this.tw(a, 'shake', 0, 0.05); this.audio.sfx('pop'); this.kf(a, 'jump', [[0, 0], [0.16, 70, 'out'], [0.22, 0, 'in']]); this.cam.shake = 8; this.tw(this.cam, 'shake', 0, 0.35, 'out'); break;
      case 'wobble': for (let i = 0; i < 6; i++) this.later(i * 0.12, () => this.tw(a, 'tilt', i % 2 ? 0.2 : -0.2, 0.1)); this.later(0.8, () => this.tw(a, 'tilt', 0, 0.2)); break;
    }
  }
  drop(a) { const fr = this.fruit; fr.visible = true; fr.x = a.x + a.facing * 86 * a.scale; fr.y = a.y - 100; fr.rot = 0; a.hold = null; this.audio.sfx('pop'); this.tw(fr, 'y', groundY(fr.x) + 36, 0.55, 'bounce'); this.tw(fr, 'x', fr.x + 80, 0.8, 'out'); this.tw(fr, 'rot', 3.5, 0.8, 'out'); }
  // ---- yumurta makroları
  do_egg(c) {
    const e = this.egg;
    switch (c.a) {
      case 'show': e.visible = true; if (c.x != null) e.x = c.x; e.y = c.y ?? groundY(e.x); break;
      case 'shoot': { e.visible = true; e.x = BUSH.x; e.y = groundY(c.x); e.glow = 0.7; this.audio.sfx('whoosh'); this.tw(e, 'x', c.x, 0.95, 'linear'); this.kf(e, 'hop', [[0, 90], [0.45, 330, 'out'], [0.5, 0, 'in']]); this.tw(e, 'rot', TAU * 1.5, 0.95, 'linear'); this.later(0.96, () => { e.rot = 0; this.audio.sfx('thud'); this.audio.sfx('sparkle'); this.cam.shake = 14; this.tw(this.cam, 'shake', 0, 0.5, 'out'); this.flash = 0.7; this.tw(this, 'flash', 0, 0.35, 'out'); this.kf(e, 'hop', [[0, 0], [0.16, 56, 'out'], [0.16, 0, 'in'], [0.1, 20, 'out'], [0.1, 0, 'in']]); this.kf(e, 'sy', [[0, 1], [0.05, 0.8], [0.2, 1.08], [0.15, 1]]); this.burst(e.x, e.y - 60, 34, 'spark'); this.do_speed({ amp: 1, dur: 0.7, ox: (e.x - (this.cam.x - 640)) / W, oy: 0.7 }); }); break; }
      case 'wobble': this.tw(e, 'wob', c.amp ?? 0.1, 0.1); this.later(c.dur ?? 1, () => this.tw(e, 'wob', 0, 0.3)); break;
      case 'glow': this.tw(e, 'glow', c.v ?? 1, c.dur ?? 0.5); break;
      case 'hop': this.kf(e, 'hop', [[0, 0], [0.18, c.h ?? 40, 'out'], [0.2, 0, 'in']]); break;
      case 'roll': { e.visible = true; const x0 = e.x, dx = c.x - x0, dur = c.dur ?? 3; this.tw(e, 'x', c.x, dur, 'in'); const n = Math.floor(dur / 0.55); for (let i = 1; i <= n; i++) this.later(i * 0.55, () => this.kf(e, 'hop', [[0, 0], [0.12, 26, 'out'], [0.12, 0, 'in']])); this._roll = { x0, dx, dur, t0: this.t }; this.later(dur, () => { this._roll = null; }); break; }
      case 'crack': this.tw(e, 'cracks', c.v ?? 1, c.dur ?? 0.4, 'linear'); this.audio.sfx('crack'); break;
      case 'shake': this.tw(e, 'shake', c.amp ?? 4, 0.1); this.later(c.dur ?? 1, () => this.tw(e, 'shake', 0, 0.3)); break;
      case 'burst': this.burst(e.x, e.y - 70, c.n ?? 60, c.kind || 'confetti'); this.flash = 1; this.tw(this, 'flash', 0, 0.6, 'out'); this.audio.sfx('fanfare'); break;
      case 'hide': e.visible = false; break;
      case 'moveTo': this.tw(e, 'x', c.x, c.dur ?? 1, c.ease || 'inOut'); break;
    }
  }
  burst(x, y, n, kind = 'spark') { const r = rng((x | 0) + n); const cols = kind === 'confetti' ? ['#ff6f91', '#ffd23f', '#7be6d0', '#b79bff', '#7fd8ff'] : ['#fff3a0', '#ffffff', '#b8fff0']; for (let i = 0; i < n; i++) { const a = r() * TAU, s = 120 + r() * 380; this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 0, max: 0.8 + r() * 1.1, rot: r() * TAU, vr: (r() - 0.5) * 10, size: 5 + r() * 8, col: cols[i % cols.length], kind }); } }
  // ---------------------------------------------------------------- karar & sonuç
  choose(key) {
    if (this.state !== 'decision') return; const o = this.ep.outcomes[key]; this.choice = key; try { localStorage.setItem(`dino.${this.ep.id}.choice`, key); } catch { /* yoksay */ }
    dispatchEvent(new CustomEvent('dino:choice', { detail: { episode: this.ep.id, choice: key } }));
    this.waitDecision = false; this.state = 'playing'; this.audio.music(o.music || 'happy'); this._musicMode = o.music || 'happy'; this.ui.onChosen?.(key, o);
    const c = this._compileSteps([...o.steps, { do: 'end' }], this.t + 0.2); this.cues.push(...c.cues); this.cues.sort((a, b) => a.t - b.t); this.total = Math.max(this.total, c.end);
    this.ci = this.cues.findIndex((x) => x.t >= this.t - 1e-6 && !x._fired); if (this.ci < 0) this.ci = this.cues.length; this.cues.forEach((x, i) => { if (i < this.ci) x._fired = true; });
  }
  // ---------------------------------------------------------------- güncelleme
  _updateActors(dt) {
    const sp = this.speakerId; for (const a of Object.values(this.actors)) {
      if (a._px === undefined) a._px = a.x; const v = Math.abs(a.x - a._px) / Math.max(dt, 1e-4); a._px = a.x; const target = clamp(v / 140); a.walk = lerp(a.walk, target, 0.25); a.phase += v * dt * 0.048;
      { const m = (this._mt[a.id] ??= { n: 0.8 + Math.random() * 2 }); if (this.state === 'playing' && !a.hidden) { m.n -= dt; if (m.n < 0) { m.n = (sp === a.id ? 1.3 : 2.1) + Math.random() * 2.2; this._micro(a, sp === a.id); } } }
      a.blinkNext -= dt; if (a.blinkNext < 0) { a.blink = 1; a.blinkNext = 2 + Math.random() * 3.5; } a.blink = Math.max(0, a.blink - dt * 9);
      if (sp === a.id && this.line) { const lt = this.t - this.line.t0; const m = this.voice.mouth(this.line, lt); a.mouth = lerp(a.mouth, m, 0.55); } else if (a.id !== sp) a.mouth = lerp(a.mouth, 0, 0.3);
      if (!this._roll) a.y = a.y; if (Math.abs(a.x - a._px) < 0.01 && !this.tweens.some((w) => w.obj === a && w.key === 'y')) a.y = lerp(a.y, groundY(a.x), 0.2);
    }
    const e = this.egg; if (this._roll) { const u = clamp((this.t - this._roll.t0) / this._roll.dur); e.rot = (e.x - this._roll.x0) * 0.021; e.y = groundY(e.x); } else if (e.visible && !this.tweens.some((w) => w.obj === e && w.key === 'x')) e.y = groundY(e.x); else e.y = groundY(e.x);
    e.glowPhase += 0; const fr = this.fruit; if (fr.visible && !this.tweens.some((w) => w.obj === fr && w.key === 'y')) fr.y = groundY(fr.x) + 36;
  }
  // Karakter mikro-oyunu: konuşurken/dinlerken kaş, baş sallama, eğilme, zıplama, karın/gaga/kuyruk hareketleri (sürekli canlılık).
  _micro(a, speaking) {
    const f = a.facing, W2 = this.actors; const pick = (arr) => arr[(Math.random() * arr.length) | 0]; const kind = pick(speaking ? ['nod', 'brow', 'lean', 'hop', 'tilt', 'special'] : ['nod', 'brow', 'glance', 'tilt', 'special', 'hop']);
    switch (kind) {
      case 'nod': this.kf(a, 'tilt', [[0, 0], [0.14, 0.08], [0.14, -0.03], [0.2, 0]]); break;
      case 'tilt': { const d = Math.random() < 0.5 ? 1 : -1; this.kf(a, 'tilt', [[0, 0], [0.3, 0.1 * d, 'out'], [0.9, 0.1 * d], [0.4, 0, 'inOut']]); break; }
      case 'brow': { const b = a.brow; this.tw(a, 'brow', clamp(b + 0.55, -1, 1), 0.14, 'out'); this.later(0.8, () => this.tw(a, 'brow', b, 0.3)); break; }
      case 'lean': this.kf(a, 'ox', [[0, 0], [0.3, 12 * f, 'out'], [0.5, 0, 'inOut']]); break;
      case 'hop': this.kf(a, 'jump', [[0, 0], [0.12, 14, 'out'], [0.16, 0, 'in']]); break;
      case 'glance': { const sp = this.speakerId && W2[this.speakerId]; if (sp) this.tw(a, 'lookX', clamp(Math.sign(sp.x - a.x) * f * 0.9, -1, 1), 0.2); this.later(1.2, () => this.tw(a, 'lookX', 0, 0.4)); break; }
      case 'special': if (a.id === 'gugis') { this.tw(a, 'beak', 0.35, 0.12, 'out'); this.later(0.25, () => this.tw(a, 'beak', 0, 0.25)); } else if (a.id === 'dubis') { this.kf(a, 'sy', [[0, 1], [0.2, 1.05, 'out'], [0.25, 1, 'inOut']]); } else { this.kf(a, 'jump', [[0, 0], [0.1, 10, 'out'], [0.12, 0, 'in'], [0.1, 8, 'out'], [0.12, 0, 'in']]); } break;
    }
  }
  _updateParts(dt) { for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.life += dt; if (p.life > p.max) { this.parts.splice(i, 1); continue; } p.vy += (p.kind === 'confetti' ? 520 : 260) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.rot += p.vr * dt; } for (let i = this.fx.length - 1; i >= 0; i--) if (this.now - this.fx[i].t0 > this.fx[i].dur) this.fx.splice(i, 1); }
  // ---------------------------------------------------------------- çizim
  drawFrame() {
    const ctx = this.ctx, k = this.k; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H); const now = this.now, cam = this.cam;
    const sx = cam.shake ? (Math.random() - 0.5) * cam.shake : 0, sy = cam.shake ? (Math.random() - 0.5) * cam.shake : 0;
    const cv = (this._cv = { x: cam.x + Math.sin(now * 0.45) * 7 + Math.sin(now * 1.1) * 2.5, y: cam.y + Math.cos(now * 0.38) * 5, zoom: cam.zoom * (1 + Math.sin(now * 0.3) * 0.006) }); const camLeft = cv.x - W / 2 / cv.zoom;
    const CV = this.scenery === 'cave'; ctx.save(); ctx.translate(sx, sy); (CV ? this.cave : this.bg).drawBack(ctx, camLeft, now);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(cv.zoom, cv.zoom); ctx.translate(-cv.x, -cv.y);
    if (CV) { this.cave.drawGround(ctx); this.cave.drawWorldGlow(ctx, now, this.caveGlow); } else { this.bg.drawGround(ctx); this.bg.drawBush(ctx, now, this.bush.shake, this.bush.glow); this._drawProps(ctx, now); }
    const list = [...Object.values(this.actors).map((a) => ({ y: a.y, d: () => drawActor(ctx, a, now) })), { y: this.egg.y + 1, d: () => drawEgg(ctx, this.egg, now) }, { y: this.fruit.y, d: () => drawFruit(ctx, this.fruit) }].sort((a, b) => a.y - b.y); for (const it of list) it.d();
    for (const a of Object.values(this.actors)) drawEmo(ctx, a, now, now); this._drawParts(ctx); this._drawWorldFx(ctx, now);
    ctx.restore(); (CV ? this.cave : this.bg).drawFront(ctx, camLeft, now); (CV ? this.cave : this.bg).drawFx(ctx, camLeft, now); ctx.restore(); this._drawDusk(ctx);
    this._drawSpeed(ctx, now); if (this.flash > 0.01) { ctx.fillStyle = `rgba(255,255,255,${this.flash})`; ctx.fillRect(0, 0, W, H); }
    this._drawVignette(ctx); if (cam.bars > 0.01) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, cam.bars * 80); ctx.fillRect(0, H - cam.bars * 80, W, cam.bars * 80); }
    if (this.bubbles) this._drawBubble(ctx); this._drawTitle(ctx, now); this._drawScreenFx(ctx, now);
  }
  _drawProps(ctx, now) {
    const pr = this.props, rg = pr.rune.glow; const rx = 1800, ry = groundY(rx) - 4;
    // parlayan işaretli taş (sahne dekoru; işaretler ipucu sahnesinde parlar)
    ctx.save(); ctx.translate(rx, ry); ctx.beginPath(); ctx.moveTo(-84, 36); ctx.bezierCurveTo(-98, -60, -50, -170, 6, -176); ctx.bezierCurveTo(70, -170, 104, -70, 90, 36); ctx.closePath(); ctx.fillStyle = '#a8a5bd'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.bezierCurveTo(-60, -120, -20, -160, 6, -160); ctx.lineTo(-10, -60); ctx.closePath(); ctx.fill();
    const a = clamp(0.3 + 0.7 * rg + Math.sin(now * 3) * 0.08 * rg); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = rg > 0.5 ? '#7bf5e0' : '#8fb6c9'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(-8, -108, 24, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-38, -56); ctx.lineTo(-8, -86 + 4); ctx.lineTo(24, -56); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30, -30); ctx.quadraticCurveTo(-14, -48, 0, -30); ctx.quadraticCurveTo(14, -12, 30, -30); ctx.stroke(); ctx.restore();
    ctx.restore(); if (rg > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(rx - 8, ry - 90, 0, rx - 8, ry - 90, 190); g.addColorStop(0, `rgba(120,255,230,${0.4 * rg})`); g.addColorStop(1, 'rgba(120,255,230,0)'); ctx.fillStyle = g; ctx.fillRect(rx - 220, ry - 290, 440, 400); ctx.restore(); }
    // dev ayak izleri
    for (const f of pr.tracks) { const u = clamp((now - f.t0) / 0.35); if (u <= 0) continue; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(f.s * (0.6 + 0.4 * u), f.s * (0.6 + 0.4 * u) * 0.55); ctx.globalAlpha = u * 0.9;
      ctx.fillStyle = 'rgba(86,58,34,.75)'; ell(ctx, 0, 0, 34, 28); ctx.fill(); for (const [dx, dy, r] of [[-30, -30, -0.5], [0, -42, 0], [30, -30, 0.5]]) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(r); ell(ctx, 0, 0, 12, 22); ctx.fill(); ctx.restore(); }
      if (rg > 0.3) { ctx.strokeStyle = `rgba(130,255,230,${0.5 * rg})`; ctx.lineWidth = 5; ell(ctx, 0, 0, 36, 30); ctx.stroke(); } ctx.restore(); }
  }
  _drawDusk(ctx) {
    const d = this.dusk || 0; if (d < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${255 - 185 * d | 0},${255 - 170 * d | 0},${255 - 85 * d | 0},1)`); g.addColorStop(1, `rgba(${255 - 140 * d | 0},${255 - 150 * d | 0},${255 - 100 * d | 0},1)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    const e = this.egg; if (e.visible && e.glow > 0.05) { const p = this.w2s(e.x, e.y - 60 - (e.hop || 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 260 * this.cam.zoom; const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); rg.addColorStop(0, `rgba(190,255,235,${0.55 * e.glow * Math.min(1, d + 0.3)})`); rg.addColorStop(1, 'rgba(190,255,235,0)'); ctx.fillStyle = rg; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); ctx.restore(); }
  }
  w2s(x, y) { const c = this._cv || this.cam; return { x: (x - c.x) * c.zoom + W / 2, y: (y - c.y) * c.zoom + H / 2 }; }
  _drawParts(ctx) { for (const p of this.parts) { const al = clamp(1 - p.life / p.max); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = al; if (p.kind === 'confetti') { ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); } else { star(ctx, 0, 0, p.size, 0, 4, 0.3); ctx.fillStyle = p.col; ctx.fill(); } ctx.restore(); } }
  _drawWorldFx(ctx, now) { for (const f of this.fx) if (f.type === 'text' && f.world) this._drawText(ctx, f, now); }
  _drawScreenFx(ctx, now) { for (const f of this.fx) if (f.type === 'text' && !f.world) this._drawText(ctx, f, now); }
  _drawText(ctx, f, now) { const u = (now - f.t0) / f.dur, pop = u < 0.15 ? EASE.back(u / 0.15) : 1, al = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1; ctx.save(); ctx.translate(f.x, f.y - u * 24); ctx.rotate(f.rot); ctx.scale(pop, pop); ctx.globalAlpha = al; ctx.font = `900 ${f.size}px "Baloo 2","Trebuchet MS",sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0); ctx.restore(); }
  _drawSpeed(ctx, now) { const s = this.speed; const u = (now - s.t0) / (s.dur || 1); if (u < 0 || u > 1) return; const cx = (s.ox ?? 0.5) * W, cy = (s.oy ?? 0.5) * H, r = rng(7); ctx.save(); ctx.globalAlpha = (1 - u) * 0.8 * s.a; ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const a = r() * TAU, w = 0.012 + r() * 0.02, r0 = 160 + r() * 260, r1 = 1100; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  _drawVignette(ctx) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,40,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  _drawTitle(ctx, now) {
    const t = this.title; if (!t) return; const u = (now - t.t0) / t.dur; if (u > 1) { this.title = null; return; } const pop = u < 0.12 ? 2.6 - 1.6 * EASE.back(u / 0.12) : 1, al = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, H * 0.4); ctx.rotate(-0.05); ctx.fillStyle = 'rgba(255,90,140,.92)'; ctx.beginPath(); ctx.moveTo(-W, -92); ctx.lineTo(W, -150); ctx.lineTo(W, 190); ctx.lineTo(-W, 230); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke(); ctx.scale(pop, pop);
    const words = t.text.split(' '); let l1 = t.text, l2 = ''; if (words.length > 2) { const m = Math.ceil(words.length / 2); l1 = words.slice(0, m).join(' '); l2 = words.slice(m).join(' '); }
    ctx.font = '900 96px "Baloo 2","Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = OUT; ctx.fillStyle = '#fff6b0'; ctx.strokeText(l1, 0, l2 ? -2 : 24); ctx.fillText(l1, 0, l2 ? -2 : 24); if (l2) { ctx.strokeText(l2, 0, 92); ctx.fillText(l2, 0, 92); }
    if (t.sub) { ctx.font = '800 38px "Baloo 2","Trebuchet MS",sans-serif'; ctx.lineWidth = 9; ctx.strokeText(t.sub, 0, -86); ctx.fillStyle = '#fff'; ctx.fillText(t.sub, 0, -86); } ctx.restore();
  }
  _drawBubble(ctx) {
    const h = this.line; if (!h || !this.subs) return; const a = this.actors[h.who], spec = SPECS[h.who]; const hp = headPos(a); let p = this.w2s(hp.x + a.facing * 30, hp.y - 20); const age = clamp((this.t - h.t0) / 0.18); const pop = EASE.back(age); const prog = clamp((this.t - h.t0) / Math.max(0.5, h.dur * 0.82)); const text = h.text; const shown = text.slice(0, Math.ceil(text.length * prog));
    ctx.save(); ctx.font = '800 31px "Baloo 2","Trebuchet MS",sans-serif'; const maxW = 430; const words = text.split(' '); const lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; } lines.push(cur);
    const lw = Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width))) + 44, lh = 40, bh = lines.length * lh + 30; let bx = clamp(p.x - lw * 0.35, 24, W - lw - 24), by = clamp(p.y - bh - 38, 70, H - 260 - bh);
    ctx.translate(bx + lw / 2, by + bh); ctx.scale(pop, pop); ctx.translate(-(bx + lw / 2), -(by + bh));
    ctx.beginPath(); const tx = clamp(p.x, bx + 40, bx + lw - 40); ctx.moveTo(tx - 18, by + bh - 3); ctx.lineTo(clamp(p.x, tx - 70, tx + 70), clamp(p.y - 8, by + bh + 14, by + bh + 60)); ctx.lineTo(tx + 14, by + bh - 3); ctx.closePath(); ctx.fillStyle = spec.bubble; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
    rrect(ctx, bx, by, lw, bh, 26); ctx.fillStyle = spec.bubble; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(tx - 17, by + bh - 3); ctx.lineTo(tx + 13, by + bh - 3); ctx.strokeStyle = spec.bubble; ctx.lineWidth = 7; ctx.stroke();
    rrect(ctx, bx + 16, by - 20, 24 + ctx.measureText(spec.name).width * 0.78, 34, 14); ctx.fillStyle = spec.tag; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.font = '800 22px "Baloo 2","Trebuchet MS",sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(spec.name, bx + 28, by + 5);
    ctx.font = '800 31px "Baloo 2","Trebuchet MS",sans-serif'; ctx.fillStyle = '#2a2140'; let used = 0; lines.forEach((l, i) => { const take = Math.max(0, Math.min(l.length, shown.length - used)); ctx.fillText(l.slice(0, take), bx + 22, by + 44 + i * lh); used += l.length + 1; });
    ctx.restore();
  }
  // test/hata ayıklama: belirli bir ana sessizce atla
  async seek(target) { const was = this.voice.on, wasA = this.audio.on; this.voice.on = false; this.audio.on = false; this.reset(); this._applySetup(this.ep.initial || {}); this.compile(); this.state = 'playing'; this.fast = true; const dt = 1 / 60; let guard = 0; while (this.t < target && guard++ < 60 * 1500) { if (this.state === 'decision') break; this.step(dt); } this.fast = false; this.voice.on = was; this.audio.on = wasA; this.drawFrame(); }
}
