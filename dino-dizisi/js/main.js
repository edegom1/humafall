// Arayüz bağlayıcı: oynatıcı, ses, kontroller, karar ve bitiş ekranları.
import { Player } from './engine/player.js';
import { AudioEngine, VoiceManager } from './engine/audio.js';
import { episodes, byId } from './episodes/index.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let ep = byId(params.get('ep') || episodes[0].id); let player, audio, voice;

const caption = $('caption');
const ui = {
  onCaption(name, text, color) { if (!name) { caption.hidden = true; return; } if (!player.subs) { caption.hidden = true; return; } $('capName').textContent = name; $('capName').style.background = color; $('capText').textContent = text; caption.hidden = false; },
  onState(s) { $('bPlay').textContent = s === 'playing' ? '⏸' : '▶'; },
  onSubs(on) { $('bSubs').classList.toggle('on', on); if (!on) caption.hidden = true; },
  onDecision(d) { $('decTitle').textContent = d.title; $('decCta').textContent = d.cta; const box = $('opts'); box.innerHTML = ''; d.options.forEach((o) => { const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = `<span class="k">${o.key}</span><span><b>${o.label}</b><small>${o.hint || ''}</small></span>`; b.onclick = () => choose(o.key); box.appendChild(b); }); $('decOv').hidden = false; },
  onChosen() { $('decOv').hidden = true; },
  onEnd(choice, e) { const o = e.outcomes[choice]; $('endTitle').textContent = o.title; $('endNext').textContent = o.next; $('endTeaser').textContent = o.teaser; $('endCta').textContent = 'Yorumlara karar “' + choice + '” yaz ve 2. Bölüm’de kazanan seçeneği birlikte görelim!'; $('endOv').hidden = false; },
  onRestart() { $('decOv').hidden = true; $('endOv').hidden = true; caption.hidden = true; },
};

function choose(key) { player.choose(key); }
async function init() {
  document.title = `${ep.series} · ${ep.no}. Bölüm — ${ep.title}`; $('epname').textContent = `${ep.no}. Bölüm: ${ep.title}`; $('kicker').textContent = `${ep.genre.toUpperCase()} · BÖLÜM ${ep.no}`; $('title').textContent = ep.title;
  if (episodes.length > 1) { const s = $('epselect'); s.hidden = false; s.innerHTML = episodes.map((e) => `<option value="${e.id}" ${e.id === ep.id ? 'selected' : ''}>${e.no}. Bölüm — ${e.title}</option>`).join(''); s.onchange = () => { location.search = '?ep=' + s.value; }; }
  audio = new AudioEngine(); voice = new VoiceManager(audio);
  const res = await voice.load(ep.audioBase, Object.keys(ep.lines));
  $('audiostat').textContent = res.found === res.total ? `🎙️ Doğal ses kayıtları bulundu (${res.found}/${res.total})` : res.found > 0 ? `🎙️ ${res.found}/${res.total} ses kaydı bulundu; eksikler tarayıcı sesiyle/altyazıyla oynar` : (voice.ttsOK && voice.ttsVoice ? '🔈 Harici ses yok → tarayıcı Türkçe sesi + altyazı' : '💬 Harici ses yok → sessiz mod: altyazı ve konuşma balonu');
  player = new Player({ canvas: $('cv'), audio, voice, ui }); window.__player = player; player.load(ep);
  const sb = $('startBtn'); sb.disabled = false; sb.textContent = '▶ Bölümü Başlat'; sb.onclick = async () => { $('startOv').hidden = true; await player.start(); };
  if (params.has('autostart')) sb.click();
  $('bPlay').onclick = () => { if (player.state === 'idle') sb.click(); else player.toggle(); };
  $('bRestart').onclick = async () => { $('startOv').hidden = true; await player.restart(); };
  $('bSound').onclick = (e) => { const on = !audio.on; audio.setOn(on); voice.setOn(on); e.currentTarget.classList.toggle('on', on); e.currentTarget.textContent = on ? '🔊 Ses' : '🔇 Ses'; };
  $('bSubs').onclick = () => player.setSubs(!player.subs);
  $('bFull').onclick = () => { const s = $('stage'); if (document.fullscreenElement) document.exitFullscreen(); else s.requestFullscreen?.(); };
  $('againBtn').onclick = () => $('bRestart').click();
  $('changeBtn').onclick = async () => { $('endOv').hidden = true; $('startOv').hidden = true; player.voice.stop(); await player.seek(1e9); if (player.state !== 'decision') await player.start(); };
  $('copyBtn').onclick = async () => { const k = player.choice || localStorage.getItem(`dino.${ep.id}.choice`) || 'A'; const o = ep.outcomes[k]; const txt = ep.decision.copy(k, o); try { await navigator.clipboard.writeText(txt); $('copyBtn').textContent = '✅ Kopyalandı!'; } catch { prompt('Yorum metni:', txt); } };
  addEventListener('keydown', (e) => { if (e.target.tagName === 'SELECT') return; if (e.code === 'Space') { e.preventDefault(); $('bPlay').click(); } else if (e.key === 'r' || e.key === 'R') $('bRestart').click(); else if (e.key === 'm' || e.key === 'M') $('bSound').click(); else if (e.key === 'c' || e.key === 'C') $('bSubs').click(); else if (e.key === 'f' || e.key === 'F') $('bFull').click(); else if (player.state === 'decision' && /^[ab]$/i.test(e.key)) choose(e.key.toUpperCase()); });
  // ---- zaman çizelgesi: sahne işaretçileri, hızlı atlama, süre göstergesi, balon düğmesi
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; const chap = $('chapters'), prg = $('prog');
  player.sceneMarks.forEach((m, i) => { const sc = ep.scenes[i]; const b = document.createElement('button'); b.textContent = `${mmss(m.t)} ${sc.title || sc.id}`; b.onclick = () => player.jumpTo(m.t); b.dataset.i = i; chap.appendChild(b); const u = document.createElement('u'); u.style.left = (m.t / player.total) * 100 + '%'; u.title = sc.title || sc.id; prg.appendChild(u); });
  const skip = (d) => player.jumpTo(Math.max(0, player.t + d)); for (const [txt, d] of [['⏪ −10 sn', -10], ['+10 sn ⏩', 10]]) { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => skip(d); chap.appendChild(b); }
  prg.onclick = (e) => { const r = prg.getBoundingClientRect(); player.jumpTo(((e.clientX - r.left) / r.width) * player.total); };
  $('bBub').onclick = () => { player.bubbles = !player.bubbles; $('bBub').classList.toggle('on', player.bubbles); };
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') skip(-10); else if (e.key === 'ArrowRight') skip(10); else if ((e.key === 'n' || e.key === 'N')) $('bBub').click(); });
  (function prog() { const p = player; $('progBar').style.width = Math.min(100, (p.t / (p.total || 1)) * 100) + '%'; $('tcur').textContent = `${mmss(p.t)} / ${mmss(p.total)}`; let ci = 0; p.sceneMarks.forEach((m, i) => { if (p.t >= m.t - 0.01) ci = i; }); chap.querySelectorAll('button[data-i]').forEach((b) => b.classList.toggle('cur', +b.dataset.i === ci)); requestAnimationFrame(prog); })();
}
init();
