// BÖLÜM 1 — "Gizemli Parlayan Yumurta". Yeni bölümler için bu dosyayı kopyalayıp episodes/index.js'e ekleyin.
// Şema: meta + lines (replik: kim, metin, duygu) + scenes[].steps (sıralı sahne akışı) + decision + outcomes.
//   Adımlar:  { wait: s }  { say: 'id' }(sesi bitene kadar bekler)  { do: 'cue', at: +s (bloklamaz), ... }
//   Cue'lar:  setup move face look emo mood hold sfx music cam shake flash speed text title bush sparkles act egg decision end
export default {
  id: 'ep1', no: 1, title: 'Gizemli Parlayan Yumurta', series: 'Dino Üçlüsü', genre: 'Komedi & Slice of Life',
  audioBase: 'audio/ep1/',
  initial: { cam: { x: 900, zoom: 1 }, actors: { minis: { x: 1000, face: -1 }, dubis: { x: 1210, face: -1, hold: 'fruit' }, gugis: { x: 1430, face: -1 } } },
  // Replik kimlikleri aynı zamanda ses dosyası adıdır: audio/ep1/<id>.mp3|.ogg|.wav|.m4a
  lines: {
    h1: { who: 'minis', text: 'Aaa! Çalıdan bir şey fırladı!', emo: 'panic' },
    h2: { who: 'dubis', text: 'Ay, meyvem yere düştü!', emo: 'panic' },
    h3: { who: 'gugis', text: 'Dur, dur! Bu parlıyor!', emo: 'curious' },
    l01: { who: 'minis', text: 'Aa! Şuna bakın, parlıyor! Hem de bayağı parlıyor!', emo: 'excited' },
    l02: { who: 'dubis', text: 'Bence bu kocaman bir meyve... yenir mi acaba?', emo: 'sleepy' },
    l03: { who: 'gugis', text: 'Meyve mi? Bir saniye, önce ben inceleyeyim.', emo: 'smug' },
    l04: { who: 'gugis', text: 'Gagama hiç normal gelmedi bu iş... Ürperdim resmen.', emo: 'scared' },
    l05: { who: 'dubis', text: 'Yenmiyorsa ne işe yarıyor ki?', emo: 'sleepy' },
    l06: { who: 'minis', text: 'Hadi beklemeyelim, dokunalım!', emo: 'excited' },
    l07: { who: 'dubis', text: 'Ay, kaçıyor! Koşmasak olmaz mı ya, nefesim kesildi!', emo: 'panic' },
    l08: { who: 'gugis', text: 'Durun! Önümüzde dik bir yokuş var!', emo: 'panic' },
    l09: { who: 'minis', text: 'Yetişemiyorum, çok hızlı!', emo: 'panic' },
    l10: { who: 'gugis', text: 'Şşt! Bir ses duydum... İçinden geliyor.', emo: 'curious' },
    l11: { who: 'dubis', text: 'Ben mi korkuyorum, yoksa yer mi titriyor?', emo: 'scared' },
    l12: { who: 'minis', text: 'Çatlıyor! Yumurta çatlıyor!', emo: 'excited' },
    l13: { who: 'dubis', text: 'Şimdi ne yapacağız?!', emo: 'panic' },
    l14: { who: 'minis', text: 'Çabuk karar verin! Kurcalayalım mı, yoksa mağaraya mı taşıyalım?', emo: 'panic' },
    ca: { who: 'minis', text: 'Tamam, öyle yapıyoruz! Hadi dokunalım!', emo: 'excited' },
    cb: { who: 'gugis', text: 'Mantıklı. Önce güvenli mağaraya taşıyoruz.', emo: 'smug' },
  },
  scenes: [
    { id: 'hook', steps: [   // ---- HOOK (ilk 3-5 sn): çalı sallanır, parıltılı yumurta fırlar, üçlü panikler
      { do: 'sfx', name: 'rustle' }, { do: 'bush', a: 'shake', amp: 1, dur: 0.9, glow: 0.9 }, { do: 'music', mode: 'happy' }, { wait: 0.55 },
      { do: 'egg', a: 'shoot', x: 830 }, { do: 'text', text: 'VIZZZ!', x: 600, y: 250, color: '#fff3a0', size: 96 },
      { do: 'act', who: 'minis', a: 'scare', at: 0.95 }, { do: 'act', who: 'dubis', a: 'drop', at: 0.95 }, { do: 'act', who: 'gugis', a: 'scare', at: 1.0, h: 30 },
      { do: 'emo', who: 'dubis', icon: '!', at: 1.0 }, { do: 'bush', a: 'shake', glow: 0, at: 1.2, dur: 0.6 },
      { say: 'h1', at: 0.4 }, { say: 'h2', gap: 0.1 }, { say: 'h3', gap: 0.1 },
      { do: 'title', text: 'GİZEMLİ PARLAYAN YUMURTA', sub: 'DİNO ÜÇLÜSÜ · BÖLÜM 1', dur: 2.3 }, { wait: 2.2 } ] },
    { id: 'tanisma', steps: [   // ---- SAHNE 1: karakterler yumurtayı inceler
      { do: 'cam', x: 960, zoom: 1.12, dur: 1.4 }, { do: 'face', who: 'minis', dir: -1 }, { do: 'move', who: 'minis', x: 930, dur: 0.9, ease: 'out' }, { do: 'act', who: 'minis', a: 'bounce', n: 2, at: 0.9 },
      { say: 'l01', at: 0.2 }, { do: 'emo', who: 'minis', icon: 'spark' },
      { do: 'move', who: 'dubis', x: 1090, dur: 1.6 }, { do: 'emo', who: 'dubis', icon: '?', at: 1.0 }, { say: 'l02', at: 0.1 },
      { do: 'move', who: 'gugis', x: 1010, dur: 1.3 }, { do: 'emo', who: 'gugis', icon: 'idea', at: 0.6 }, { say: 'l03', at: 0.1 },
      { do: 'act', who: 'gugis', a: 'poke' }, { do: 'egg', a: 'wobble', amp: 0.16, dur: 1.4, at: 0.2 }, { do: 'sfx', name: 'hum', at: 0.2 }, { do: 'text', text: 'BZZZZ!', x: 860, y: 330, color: '#7be6d0', at: 0.2 },
      { do: 'sparkles', x: 830, y: 540, n: 22, at: 0.2 }, { do: 'act', who: 'gugis', a: 'shiver', dur: 1.4, at: 0.7 }, { do: 'emo', who: 'gugis', icon: '!', at: 0.7 },
      { say: 'l04', at: 0.9 }, { do: 'act', who: 'dubis', a: 'arm', v: 0.7, dur: 1.2, at: 0.1 }, { say: 'l05', gap: 0.1 } ] },
    { id: 'kovalamaca', steps: [   // ---- SAHNE 2: yumurta kaçar, yokuş aşağı kovalamaca
      { do: 'move', who: 'minis', x: 860, dur: 0.6, ease: 'out' }, { do: 'mood', who: 'minis', mood: 'excited' }, { say: 'l06', at: 0.1 },
      { do: 'act', who: 'minis', a: 'jump', h: 50 }, { do: 'egg', a: 'hop', h: 50, at: 0.3 }, { do: 'sfx', name: 'pop', at: 0.3 },
      { do: 'music', mode: 'tense', at: 0.3 }, { do: 'speed', amp: 1, dur: 0.9, at: 0.5 },
      { do: 'egg', a: 'roll', x: 2010, dur: 9.4, at: 0.5 }, { do: 'cam', x: 1800, zoom: 1.0, dur: 9.2, at: 0.5, ease: 'inOut' },
      { do: 'move', who: 'minis', x: 1880, dur: 9.0, at: 0.6, ease: 'inOut' }, { do: 'move', who: 'gugis', x: 1700, dur: 9.4, at: 0.8, ease: 'inOut' }, { do: 'move', who: 'dubis', x: 1560, dur: 10, at: 1.0, ease: 'out' },
      { do: 'act', who: 'dubis', a: 'sweat', dur: 8, at: 2.0 },
      { say: 'l07', at: 1.4 }, { do: 'act', who: 'gugis', a: 'trip', at: 0.9 }, { say: 'l08', at: 0.5 }, { say: 'l09', gap: 0.1 } ] },
    { id: 'magara', steps: [   // ---- SAHNE 3: mağara ağzı, yumurta çatlamaya başlar
      { do: 'cam', x: 1900, zoom: 1.2, y: 330, dur: 1.5, bars: 0.6 }, { do: 'music', mode: 'mystery' }, { do: 'act', who: 'dubis', a: 'sweat', dur: 3 }, { wait: 0.8 },
      { do: 'egg', a: 'glow', v: 0.8, dur: 0.8 }, { do: 'egg', a: 'crack', v: 0.3, dur: 0.3, at: 0.4 }, { do: 'text', text: 'ÇIT!', x: 1990, y: 440, color: '#ffd23f', at: 0.4 }, { say: 'l10', at: 0.3 },
      { do: 'egg', a: 'shake', amp: 3, dur: 1.4 }, { do: 'egg', a: 'crack', v: 0.6, dur: 0.3, at: 0.2 }, { do: 'text', text: 'ÇIT ÇIT!', x: 2000, y: 430, color: '#ffd23f', at: 0.2 }, { do: 'act', who: 'dubis', a: 'shiver', dur: 1.5, at: 0.3 }, { say: 'l11', at: 0.2 },
      { do: 'egg', a: 'crack', v: 0.9, dur: 0.3 }, { do: 'sfx', name: 'tension' }, { do: 'shake', amp: 10, dur: 0.6 }, { do: 'emo', who: 'minis', icon: '!', at: 0.1 }, { say: 'l12', at: 0.3 },
      { do: 'egg', a: 'glow', v: 1, dur: 0.4 }, { do: 'flash', amp: 0.5, dur: 0.5 }, { do: 'speed', amp: 0.8, dur: 0.8 }, { do: 'act', who: 'dubis', a: 'scare', h: 40 }, { say: 'l13', at: 0.25 },
      { do: 'cam', x: 1960, zoom: 1.3, y: 350, dur: 0.8 }, { do: 'egg', a: 'crack', v: 1, dur: 0.3 }, { say: 'l14', at: 0.3 }, { wait: 0.3 }, { do: 'decision' } ] },
  ],
  // ---- FİNAL: iki karar + CTA
  decision: {
    title: 'Ne yapalım?', cta: 'Karar senin! Seçimini yap ve yorumlara A ya da B yaz — en çok oy alan seçenek 2. Bölüm’de gerçek olacak!',
    options: [ { key: 'A', label: 'Yumurtayı hemen kurcala!', hint: 'Miniş zaten parmaklarını ovuşturuyor…' }, { key: 'B', label: 'Yumurtayı güvenli mağaraya taşı!', hint: 'Gugiş’e göre bu çok daha mantıklı…' } ],
    copy: (k, o) => `Dino Üçlüsü 1. Bölüm — Ben ${k} seçtim: ${o.label} 🥚`,
  },
  outcomes: {
    A: { label: 'Yumurtayı hemen kurcala!', music: 'happy', steps: [
      { do: 'egg', a: 'shake', amp: 3, dur: 1 }, { do: 'move', who: 'minis', x: 1930, dur: 0.9, ease: 'out' }, { do: 'act', who: 'minis', a: 'arm', v: 1, dur: 1.5, at: 0.3 }, { say: 'ca', at: 0.2 },
      { do: 'egg', a: 'burst', n: 90, kind: 'confetti', at: 0.2 }, { do: 'shake', amp: 16, dur: 0.6, at: 0.2 }, { do: 'act', who: 'dubis', a: 'jump', h: 70, at: 0.2 }, { do: 'act', who: 'gugis', a: 'scare', at: 0.2 }, { do: 'text', text: 'ÇATTT!', x: 1990, y: 330, size: 110, color: '#fff3a0', at: 0.2 }, { wait: 1.8 } ],
      title: 'Seçimin kaydedildi: Yumurtayı hemen kurcala!', next: '2. Bölüm Önizleme — “Çat! İçinden Ne Çıktı?”', teaser: 'Parıltılı kabuk dağıldı, mağaranın içinden minik bir silüet üçlüye bakıyor… Ve nedense Dubiş’in meyvesini koklamaya başladı!' },
    B: { label: 'Yumurtayı güvenli mağaraya taşı!', music: 'mystery', steps: [
      { say: 'cb', at: 0.1 }, { do: 'move', who: 'gugis', x: 1930, dur: 1.0 }, { do: 'move', who: 'minis', x: 1890, dur: 1.0 }, { do: 'move', who: 'dubis', x: 1830, dur: 1.4 }, { do: 'egg', a: 'moveTo', x: 2130, dur: 2.6, at: 0.4 }, { do: 'move', who: 'minis', x: 2040, dur: 2.2, at: 0.4 }, { do: 'move', who: 'gugis', x: 2000, dur: 2.2, at: 0.4 }, { do: 'cam', x: 2060, zoom: 1.25, dur: 2.4, at: 0.4 }, { do: 'egg', a: 'glow', v: 1, dur: 1.5, at: 0.4 }, { do: 'sparkles', x: 2130, y: 520, n: 30, at: 1.6 }, { do: 'sfx', name: 'sparkle', at: 1.6 }, { wait: 2.6 } ],
      title: 'Seçimin kaydedildi: Yumurtayı güvenli mağaraya taşı!', next: '2. Bölüm Önizleme — “Mağaranın Parlayan Sırrı”', teaser: 'Mağaranın duvarlarındaki kristaller yumurtayla birlikte aynı ritimde yanıp sönüyor… Ve derinlerden kimin ayak sesleri geliyor?' },
  },
};
