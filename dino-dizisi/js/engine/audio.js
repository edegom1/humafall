// Ses katmanı: (1) audio/ep1/ altındaki harici doğal ses kayıtları otomatik algılanır, (2) yoksa tarayıcı sesi (Web Speech, duyguya göre prosodi),
// (3) o da yoksa sessiz mod (altyazı + konuşma balonu). Ayrıca WebAudio ile efektler ve hafif müzik.
import { clamp, lerp, rng } from './util.js';

const EXTS = ['mp3', 'ogg', 'wav', 'm4a'];
const VOWELS = /[aeıioöuüâîû]/i;

export function estimateDuration(text) { const punct = (text.match(/[.!?…,;:]/g) || []).length; return clamp(text.length * 0.064 + punct * 0.17 + 0.45, 1.0, 10); }
function synthEnv(text, dur, fps = 60) {
  const n = Math.max(2, Math.ceil(dur * fps)), env = new Float32Array(n), r = rng(text.length * 31 + 7); let pos = 0.05; const total = [...text].length || 1; const rate = (dur - 0.15) / total;
  for (const ch of text) { const w = rate * (/[.!?…]/.test(ch) ? 3.2 : /[,;:]/.test(ch) ? 1.8 : 1); if (VOWELS.test(ch)) { const c = pos + w * 0.5, hw = Math.max(0.05, w * 0.9), amp = 0.55 + r() * 0.45; for (let i = Math.floor((c - hw) * fps); i < (c + hw) * fps; i++) if (i >= 0 && i < n) { const u = (i / fps - c) / hw; env[i] = Math.max(env[i], amp * (1 - u * u)); } } pos += w; }
  return env;
}

export class AudioEngine {
  constructor() { this.ac = null; this.on = true; this.musicMode = 'off'; this._timer = null; this._step = 0; this._duck = 1; }
  async unlock() { if (this.ac) { if (this.ac.state === 'suspended') await this.ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ac = new AC(); this.master = this.ac.createGain(); this.master.gain.value = this.on ? 0.9 : 0; this.master.connect(this.ac.destination); this.sfxG = this.ac.createGain(); this.sfxG.gain.value = 0.7; this.sfxG.connect(this.master); this.musG = this.ac.createGain(); this.musG.gain.value = 0.1; this.musG.connect(this.master);
    const len = this.ac.sampleRate; this.noise = this.ac.createBuffer(1, len, this.ac.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; await this.ac.resume(); }
  setOn(on) { this.on = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ac.currentTime, 0.05); }
  duck(v) { if (this.musG) this.musG.gain.setTargetAtTime(0.1 * v, this.ac.currentTime, 0.15); }
  _osc(type, f0, f1, t, d, g, dest) { const o = this.ac.createOscillator(), a = this.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.01); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(dest || this.sfxG); o.start(t); o.stop(t + d + 0.05); }
  _noise(t, d, g, f0, f1, q = 1, type = 'bandpass') { const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), a = this.ac.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + Math.min(0.04, d / 3)); a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(a); a.connect(this.sfxG); s.start(t); s.stop(t + d + 0.05); }
  sfx(name) {
    if (!this.ac || !this.on) return; const t = this.ac.currentTime + 0.01;
    switch (name) {
      case 'rustle': for (let i = 0; i < 4; i++) this._noise(t + i * 0.11, 0.13, 0.35, 2500, 5000, 1.2); break;
      case 'whoosh': this._noise(t, 0.5, 0.5, 400, 3500, 0.8); break;
      case 'boing': this._osc('sine', 180, 520, t, 0.35, 0.5); this._osc('triangle', 360, 900, t, 0.3, 0.2); break;
      case 'pop': this._osc('sine', 700, 180, t, 0.12, 0.6); break;
      case 'thud': this._osc('sine', 110, 40, t, 0.3, 0.9); this._noise(t, 0.2, 0.4, 600, 120, 0.7, 'lowpass'); break;
      case 'hum': { const o = this.ac.createOscillator(), l = this.ac.createOscillator(), lg = this.ac.createGain(), a = this.ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 130; l.frequency.value = 18; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.25, t + 0.15); a.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); o.connect(a); a.connect(this.sfxG); o.start(t); l.start(t); o.stop(t + 1.3); l.stop(t + 1.3); break; }
      case 'crack': this._noise(t, 0.08, 0.9, 5000, 1500, 0.9, 'highpass'); this._osc('square', 900, 200, t, 0.06, 0.3); break;
      case 'ding': this._osc('sine', 1318, 1300, t, 0.9, 0.35); this._osc('sine', 1975, 1950, t, 0.7, 0.18); break;
      case 'sparkle': for (let i = 0; i < 7; i++) this._osc('sine', 1800 + i * 330, null, t + i * 0.055, 0.25, 0.14); break;
      case 'gasp': this._noise(t, 0.28, 0.5, 900, 2200, 0.8); break;
      case 'slip': this._osc('sine', 900, 140, t, 0.45, 0.4); break;
      case 'tick': this._osc('square', 1500, 1200, t, 0.03, 0.2); break;
      case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => this._osc('triangle', f, null, t + i * 0.11, 0.5, 0.3)); break;
      case 'tension': this._osc('sine', 70, 55, t, 1.4, 0.5); break;
    }
  }
  music(mode) { this.musicMode = mode; if (!this.ac) return; if (this._timer) clearInterval(this._timer); this._timer = null; if (mode === 'off') return; this._step = 0; this._next = this.ac.currentTime + 0.1; this._timer = setInterval(() => this._sched(), 90); }
  _note(f, t, d, g, type = 'triangle') { const o = this.ac.createOscillator(), a = this.ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(this.musG); o.start(t); o.stop(t + d + 0.05); }
  _sched() {
    if (!this.ac) return; const mode = this.musicMode; const bpm = mode === 'happy' ? 116 : mode === 'mystery' ? 76 : 92, beat = 60 / bpm;
    const CH = mode === 'happy' ? [[261.6, 329.6, 392, 523.3], [220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.7, 392]] : [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [164.8, 207.7, 246.9, 329.6], [196, 246.9, 293.7, 392]];
    while (this._next < this.ac.currentTime + 0.35) { const s = this._step, bar = Math.floor(s / 8) % 4, ch = CH[bar], i = s % 8, t = this._next;
      if (mode === 'happy') { this._note(ch[(i * 3 + (i > 3 ? 1 : 0)) % 4] * (i % 4 === 3 ? 2 : 1), t, 0.28, 0.5); if (i % 4 === 0) this._note(ch[0] / 2, t, 0.4, 0.6, 'sine'); if (i % 2 === 1) this._noise(t, 0.04, 0.05, 6000, 6000, 1, 'highpass'); }
      else if (mode === 'mystery') { if (i % 2 === 0) this._note(ch[(i / 2) % 4] * 2, t, 0.9, 0.35, 'sine'); if (i === 0) this._note(ch[0] / 2, t, 1.6, 0.5, 'sine'); }
      else { if (i % 2 === 0) this._note(ch[0] / 2, t, 0.25, 0.7, 'sine'); if (i % 4 === 3) this._note(ch[2] * 2, t, 0.15, 0.25, 'square'); }
      this._next += beat / 2; this._step++; }
  }
}

export class VoiceManager {
  constructor(audio) { this.audio = audio; this.map = {}; this.manifest = {}; this.on = true; this.cur = null; this.ttsOK = 'speechSynthesis' in window; this.ttsVoice = null; this.base = ''; if (this.ttsOK) { const pick = () => { const v = speechSynthesis.getVoices().filter((x) => /^tr/i.test(x.lang)); this.ttsVoice = v.find((x) => /neural|natural|online|premium|enhanced/i.test(x.name)) || v[0] || null; }; pick(); speechSynthesis.onvoiceschanged = pick; } }
  // audio/ep1/<id>.mp3|ogg|wav|m4a dosyalarını otomatik algılar (+ isteğe bağlı manifest.json: süre ve ağız zarfı)
  async load(base, ids) {
    this.base = base; this.map = {}; try { const r = await fetch(base + 'manifest.json', { cache: 'no-cache' }); if (r.ok) this.manifest = await r.json(); } catch { /* manifest zorunlu değil */ }
    await Promise.all(ids.map(async (id) => {
      const m = this.manifest[id]; const order = m?.file ? [m.file.split('.').pop()] .concat(EXTS) : EXTS;
      for (const ext of order) { const url = `${base}${id}.${ext}`; try { const r = await fetch(url, { method: 'HEAD', cache: 'no-cache' }); if (r.ok && !/text\/html/.test(r.headers.get('content-type') || '')) { const dur = m?.dur ?? await this._probeDur(url); this.map[id] = { url, ext, dur, env: m?.env || null }; return; } } catch { /* sonraki uzantı */ } }
    }));
    return { found: Object.keys(this.map).length, total: ids.length };
  }
  _probeDur(url) { return new Promise((res) => { const a = new Audio(); a.preload = 'metadata'; const done = (v) => { a.src = ''; res(v); }; a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : null); a.onerror = () => done(null); setTimeout(() => done(null), 2500); a.src = url; }); }
  has(id) { return !!this.map[id]; }
  duration(id, text) { return this.map[id]?.dur || estimateDuration(text); }
  play(id, line, t0, spec) {
    this.stop(); const dur = this.duration(id, line.text); const h = { id, who: line.who, text: line.text, t0, dur, engine: 'silent', done: false, el: null, paused: false, env: null, envFps: 50, syn: null, chunks: [] };
    const f = this.map[id];
    if (f && this.on) { h.engine = 'file'; h.env = f.env?.env || null; h.envFps = f.env?.fps || 50; const el = new Audio(f.url); el.preload = 'auto'; el.volume = 1; h.el = el; el.onended = () => { h.done = true; }; el.play().catch(() => { h.engine = 'silent'; }); this.audio.duck(0.45); }
    else if (this.ttsOK && this.on && this.ttsVoice && line.tts !== false) { h.engine = 'tts'; this._speak(h, line, spec); this.audio.duck(0.45); }
    if (!h.env) h.syn = synthEnv(line.text, dur); this.cur = h; return h;
  }
  // Tarayıcı sesi: noktalamaya göre parçalara bölünür, duyguya göre perde/hız değişir, aralara doğal duraklama konur.
  _speak(h, line, spec) {
    const parts = line.text.match(/[^.!?…]+[.!?…]*/g) || [line.text]; const sp = spec?.voice || { pitch: 1, rate: 1 }; const emo = line.emo || ''; let i = 0;
    const next = () => { if (i >= parts.length || h.cancelled) { h.done = true; return; } const txt = parts[i++].trim(); if (!txt) return next(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'tr-TR'; u.voice = this.ttsVoice; const q = /\?\s*$/.test(txt), ex = /!\s*$/.test(txt), dots = /(\.\.\.|…)\s*$/.test(txt);
      u.pitch = clamp(sp.pitch + (q ? 0.18 : 0) + (ex ? 0.1 : 0) + (emo === 'panic' || emo === 'excited' ? 0.12 : emo === 'sleepy' ? -0.15 : 0), 0.1, 2); u.rate = clamp(sp.rate * (ex ? 1.06 : dots ? 0.85 : 1) * (emo === 'panic' ? 1.12 : emo === 'sleepy' ? 0.85 : 1), 0.5, 1.6); u.volume = 1;
      u.onboundary = () => { h.pulse = performance.now(); }; u.onend = () => setTimeout(next, dots ? 380 : q ? 220 : ex ? 140 : 200); u.onerror = () => { h.done = true; }; h.chunks.push(u); speechSynthesis.speak(u); };
    speechSynthesis.cancel(); next(); this._ttsNext = next;
  }
  mouth(h, tLocal) { if (!h) return 0; if (h.engine === 'file' && h.env) { const i = Math.floor(clamp(h.el?.currentTime ?? tLocal, 0, 1e9) * h.envFps); return clamp(h.env[i] ?? 0); } if (h.engine === 'file' && h.el) { return clamp(Math.abs(Math.sin(h.el.currentTime * 14)) * (h.syn?.[Math.floor(h.el.currentTime * 60)] > 0.05 ? 1 : 0.2)); } const i = Math.floor(clamp(tLocal, 0, h.dur) * 60); return h.syn ? clamp(h.syn[i] ?? 0) : 0; }
  pause() { const h = this.cur; if (!h) return; h.paused = true; if (h.el) h.el.pause(); if (h.engine === 'tts' && this.ttsOK) speechSynthesis.pause(); }
  resume() { const h = this.cur; if (!h) return; h.paused = false; if (h.el) h.el.play().catch(() => {}); if (h.engine === 'tts' && this.ttsOK) speechSynthesis.resume(); }
  sync(h, tLocal) { if (h?.engine === 'file' && h.el && !h.paused && Math.abs(h.el.currentTime - tLocal) > 0.35 && tLocal < h.dur) { try { h.el.currentTime = tLocal; } catch { /* yoksay */ } } }
  stop() { const h = this.cur; if (h) { h.cancelled = true; if (h.el) { h.el.pause(); h.el.src = ''; } } if (this.ttsOK) speechSynthesis.cancel(); this.cur = null; this.audio.duck(1); }
  setOn(on) { this.on = on; if (!on) this.stop(); }
}
