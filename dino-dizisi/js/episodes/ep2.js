// BÖLÜM 2 — "Çat! İçinden Ne Çıktı?" (Bölüm 1, A seçeneği: "Yumurtayı açıp içine bak!")
// Şema ep1.js ile aynıdır. Yeni: Pasta (bebek dino) aktörü, 'scenery' (forest|cave), 'cave' ışık seviyesi, pasta act'leri (show, glow, hiccup, squeeze, pop, wobble).
const say = (id, o = {}) => ({ say: id, ...o });
const act = (who, a, o = {}) => ({ do: 'act', who, a, ...o });
const mv = (who, x, dur, o = {}) => ({ do: 'move', who, x, dur, ...o });
const emo = (who, icon, o = {}) => ({ do: 'emo', who, icon, ...o });
const egg = (a, o = {}) => ({ do: 'egg', a, ...o });
const cam = (o) => ({ do: 'cam', ...o });
const sfx = (name, o = {}) => ({ do: 'sfx', name, ...o });
const wait = (s) => ({ wait: s });
const setup = (actors, o = {}) => ({ do: 'setup', actors, ...o });

export default {
  id: 'ep2', no: 2, title: 'Çat! İçinden Ne Çıktı?', series: 'Dino Üçlüsü', genre: 'Komedi & Macera',
  audioBase: 'audio/ep2/',
  initial: { cam: { x: 1900, zoom: 1.15, y: 340 }, egg: { visible: true, x: 2010, cracks: 1, glow: 1 }, actors: { minis: { x: 1930, face: 1 }, dubis: { x: 1650, face: 1, hold: 'fruit' }, gugis: { x: 1770, face: 1 } } },
  lines: {
    // ---- HOOK
    h1: { who: 'minis', text: 'Çat! Çıktı, çıktı! İçinden bir şey çıktı!', emo: 'excited' },
    h2: { who: 'gugis', text: 'Bu... bu bir yavru! Gagam şaşkınlıktan titriyor!', emo: 'curious' },
    h3: { who: 'dubis', text: 'Dur, o benim meyvemi koklıyor! Meyve bende, meyve bende!', emo: 'panic' },
    // ---- SAHNE 1: ilk bakış
    a01: { who: 'minis', text: 'Selam küçüğüm! Biz senin yeni arkadaşlarınız!', emo: 'excited' },
    a02: { who: 'pasta', text: 'Pa... pa?', emo: 'curious' },
    a03: { who: 'gugis', text: 'Konuşuyor! Bilimsel olarak tarihi bir an yaşıyoruz!', emo: 'excited' },
    a04: { who: 'dubis', text: 'Çok minik... Ben bu kadar minik bir şey hiç görmedim.', emo: 'sleepy' },
    a05: { who: 'pasta', text: 'Mmm... meyve! Meyve!', emo: 'happy' },
    a06: { who: 'dubis', text: 'Ha! Ne akıllı, ilk kelimesi meyve bile oldu!', emo: 'happy' },
    a07: { who: 'gugis', text: 'Hayır Dubiş, ilk kelimesi "pa" idi. "Meyve" ikinci kelime.', emo: 'smug' },
    a08: { who: 'minis', text: 'Bence ona bir isim koymalıyız. Parıltılı ve tatlı bir isim!', emo: 'excited' },
    a09: { who: 'gugis', text: 'Bilimsel öneri: Kabuklu Ufaklık Üçüncü.', emo: 'smug' },
    a10: { who: 'minis', text: 'Hayır! Çok uzun. Ben bir ismi buldum: Pasta!', emo: 'excited' },
    a11: { who: 'dubis', text: 'Pasta mı? Şimdi karnım acıktı.', emo: 'sleepy' },
    a12: { who: 'pasta', text: 'Pa-sta! Pasta! Pasta!', emo: 'happy' },
    a13: { who: 'gugis', text: 'Kabul etti! İsmini beğendi, tüyleri bile parladı!', emo: 'excited' },
    a14: { who: 'minis', text: 'Hoş geldin Pasta! Dino Üçlüsü artık dörtlü oldu!', emo: 'happy' },
    // ---- SAHNE 2: açlık ve hıçkırık
    b01: { who: 'pasta', text: 'Aç! Aç! Aç!', emo: 'panic' },
    b02: { who: 'dubis', text: 'Aç mı? Ben aç mıyım? Yok, o aç! Ay, ne yapacağım?', emo: 'panic' },
    b03: { who: 'gugis', text: 'Sakin ol. Minik dinolar önce yumuşak meyve yer. Dubiş, meyveni ver.', emo: 'smug' },
    b04: { who: 'dubis', text: 'Meyvemi mi? Ama... bu benim son meyvem...', emo: 'sleepy' },
    b05: { who: 'minis', text: 'Dubiş, bebek acıkmış! Lütfen!', emo: 'excited' },
    b06: { who: 'dubis', text: 'Peki, peki. Al bakalım minik, tadını çıkar.', emo: 'sleepy' },
    b07: { who: 'pasta', text: 'Yam yam yam! Mmmm!', emo: 'happy' },
    b08: { who: 'minis', text: 'Bak, hepsini bitirdi bile! Çok iştahlı!', emo: 'excited' },
    b09: { who: 'pasta', text: 'Hık! Hık!', emo: 'curious' },
    b10: { who: 'gugis', text: 'Hıçkırık! Ve her hıçkırıkta parlıyor, gördünüz mü?', emo: 'curious' },
    b11: { who: 'dubis', text: 'Hıçkırınca ışık saçıyor! Bu çok güzel ama biraz da korkutucu.', emo: 'scared' },
    b12: { who: 'minis', text: 'Nefesini tut Pasta! Bir, iki, üç!', emo: 'excited' },
    b13: { who: 'pasta', text: 'Hık! Anne!', emo: 'happy' },
    b14: { who: 'dubis', text: 'Anne mi? Bana mı dedi? Gugiş, bana anne dedi!', emo: 'panic' },
    b15: { who: 'gugis', text: 'Muhtemelen ilk gördüğü ve meyvesini verdiği kişi sen olduğun için.', emo: 'smug' },
    // ---- SAHNE 3: oyun ve işaret taşı
    c01: { who: 'minis', text: 'Hadi Pasta, seni oyun oynamaya götürelim!', emo: 'excited' },
    c02: { who: 'pasta', text: 'Oyun! Oyun!', emo: 'happy' },
    c03: { who: 'minis', text: 'Bak, saklambaç! Ben sayarım, sen saklan!', emo: 'excited' },
    c04: { who: 'gugis', text: 'Bir bebek için biraz karmaşık bir kural değil mi?', emo: 'smug' },
    c05: { who: 'pasta', text: 'Bee! Bulundum!', emo: 'happy' },
    c06: { who: 'dubis', text: 'Hadi ama, daha saklanmadın ki Pasta!', emo: 'sleepy' },
    c07: { who: 'minis', text: 'Aaa, bakın! Pasta taşın yanında durdu!', emo: 'curious' },
    c08: { who: 'gugis', text: 'Bu taş geceleri parlayan taştı, ama şimdi yine parlıyor!', emo: 'curious' },
    c09: { who: 'pasta', text: 'Işık! Ana ışık! Gel!', emo: 'curious' },
    c10: { who: 'dubis', text: 'Bizi bir yere mi götürmek istiyor?', emo: 'scared' },
    c11: { who: 'gugis', text: 'Taşın üzerindeki işaretler mağaranın girişindekilerle aynı!', emo: 'curious' },
    c12: { who: 'minis', text: 'Peki o zaman. Pasta nereye derse oraya!', emo: 'excited' },
    // ---- SAHNE 4: mağaranın içi
    d01: { who: 'minis', text: 'Vay canına! Her yer parlıyor! Bu bir kristal mağarası!', emo: 'excited' },
    d02: { who: 'dubis', text: 'Çok karanlık... Dönelim mi? Ben dışarıyı daha çok seviyorum.', emo: 'scared' },
    d03: { who: 'pasta', text: 'Hık! Parla! Parla!', emo: 'happy' },
    d04: { who: 'gugis', text: 'Bakın! Pasta hıçkırdıkça kristaller de yanıp sönüyor!', emo: 'curious' },
    d05: { who: 'minis', text: 'Demek ki bu mağara Pasta’yı tanıyor!', emo: 'excited' },
    d06: { who: 'gugis', text: 'Şu dar geçitten geçelim, ışıklar oraya doğru yoğunlaşıyor.', emo: 'smug' },
    d07: { who: 'dubis', text: 'Ben bu delikten geçemem! Ben geniş ve yumuşak bir dinoyum!', emo: 'panic' },
    d08: { who: 'minis', text: 'Nefesini içine çek Dubiş! Hadi, sen yaparsın!', emo: 'excited' },
    d09: { who: 'dubis', text: 'Of... Hnnng... Sıkıştım! Karnım kaldı!', emo: 'panic' },
    d10: { who: 'gugis', text: 'Pasta, belki sen de itersen... Ne yapıyorsun?', emo: 'curious' },
    d11: { who: 'pasta', text: 'Hık! Çıkar!', emo: 'happy' },
    d12: { who: 'dubis', text: 'Ayyy! Çıktım! Hem de fırlayarak çıktım!', emo: 'excited' },
    d13: { who: 'minis', text: 'Pasta, sen hem tatlı hem de güçlüsün!', emo: 'excited' },
    d14: { who: 'gugis', text: 'Dikkat edin, önümüzde büyük bir açıklık var. Çok sessiz...', emo: 'scared' },
    d15: { who: 'dubis', text: 'Sessizlik benim en az sevdiğim şey.', emo: 'scared' },
    // ---- SAHNE 5: gölge
    e01: { who: 'minis', text: 'Şu duvardaki işaretlere bakın! Hepsi Pasta’nın kabuğuna benziyor!', emo: 'curious' },
    e02: { who: 'gugis', text: 'Bir zamanlar buraya başka yumurtalar da bırakılmış olmalı.', emo: 'curious' },
    e03: { who: 'dubis', text: 'Yani Pasta’nın... kardeşleri mi var?', emo: 'scared' },
    e04: { who: 'pasta', text: 'Anne... uzak... gelir!', emo: 'scared' },
    e05: { who: 'minis', text: 'Kim geliyor Pasta? Kim?', emo: 'panic' },
    e06: { who: 'gugis', text: 'Yer titriyor... Bir şey bize doğru geliyor!', emo: 'scared' },
    e07: { who: 'dubis', text: 'Ben demiştim! Ben sessizlikten hoşlanmam demiştim!', emo: 'panic' },
    e08: { who: 'minis', text: 'Bakın, devasa bir gölge duvara yansıyor!', emo: 'scared' },
    e09: { who: 'gugis', text: 'Bu... bu bir dişi dino mu? Hem de koca bir tane!', emo: 'scared' },
    e10: { who: 'pasta', text: 'Anne! Anne!', emo: 'happy' },
    e11: { who: 'dubis', text: 'Hayır! Anne benim! Yani... Yani öyleydi!', emo: 'panic' },
    e12: { who: 'minis', text: 'Pasta’nın gerçek annesi olabilir mi?', emo: 'curious' },
    e13: { who: 'gugis', text: 'Ya da Pasta’yı geri almaya gelen biri olabilir...', emo: 'scared' },
    e14: { who: 'pasta', text: 'Hık!', emo: 'curious' },
    e15: { who: 'minis', text: 'Bir karar vermeliyiz, çabuk!', emo: 'panic' },
    ca: { who: 'minis', text: 'Pasta’nın elinden tutup gölgeyle yüzleşelim!', emo: 'excited' },
    cb: { who: 'gugis', text: 'Önce saklanıp gölgenin kim olduğunu görelim.', emo: 'smug' },
  },
  scenes: [
    { id: 'hook', title: 'Hook', steps: [
      { do: 'music', mode: 'happy' }, egg('shake', { amp: 3, dur: 0.6 }), wait(0.4), mv('minis', 1900, 0.5, { ease: 'out' }),
      egg('burst', { n: 90, kind: 'confetti', at: 0.2 }), { do: 'shake', amp: 14, dur: 0.6, at: 0.2 }, egg('hide', { at: 0.3 }),
      { do: 'act', who: 'pasta', a: 'show', x: 2010, face: -1, at: 0.3 }, act('pasta', 'glow', { v: 0.5, dur: 0.3, at: 0.3 }),
      act('dubis', 'jump', { h: 60, at: 0.3 }), act('gugis', 'scare', { at: 0.3, h: 30 }),
      say('h1', { at: 0.4 }), say('h2', { gap: 0.1 }), say('h3', { gap: 0.1 }), act('dubis', 'scare', { at: 0.2 }),
      { do: 'title', text: 'ÇAT! İÇİNDEN NE ÇIKTI?', sub: 'DİNO ÜÇLÜSÜ · BÖLÜM 2', dur: 2.3 }, wait(2.2) ] },

    { id: 'tanisma', title: 'Sahne 1 · İlk Bakış', steps: [
      cam({ x: 1900, zoom: 1.25, y: 340, dur: 1.6 }), mv('minis', 1930, 1, { face: 1 }), act('pasta', 'wobble', { at: 0 }), say('a01'),
      cam({ x: 1960, zoom: 1.4, y: 380, dur: 1.2 }), act('pasta', 'poke', { at: 0 }), say('a02'), say('a03', { gap: 0.1 }), act('gugis', 'jump', { h: 40, at: 0.2 }),
      say('a04', { gap: 0.2 }), cam({ x: 1850, zoom: 1.1, dur: 1.4 }), mv('pasta', 1990, 0.8, { ease: 'out', at: 0.1 }), emo('pasta', 'heart', { at: 0.5 }),
      say('a05', { at: 0.2 }), act('pasta', 'jump', { h: 36, at: 0.3 }), say('a06', { gap: 0.1 }), act('dubis', 'laugh', { at: 0.1 }), say('a07', { gap: 0.15 }),
      say('a08', { gap: 0.2 }), emo('minis', 'idea', { at: 0.2 }), say('a09'), act('minis', 'shiver', { dur: 0.8, at: 0.4 }), say('a10', { gap: 0.2 }), act('minis', 'jump', { h: 60, at: 0.3 }),
      say('a11', { gap: 0.1 }), act('pasta', 'glow', { v: 0.9, dur: 0.4, at: 0.2 }), say('a12', { at: 0.1 }), act('pasta', 'bounce', { n: 2, at: 0 }),
      say('a13', { gap: 0.2 }), act('gugis', 'bounce', { n: 2, at: 0 }), say('a14', { gap: 0.2 }), act('minis', 'arm', { v: 1, dur: 1.5, at: 0.2 }), egg('hide'),
      { do: 'sparkles', x: 2010, y: 480, n: 26, kind: 'spark', at: 0.2 }, wait(1) ] },

    { id: 'beslenme', title: 'Sahne 2 · Açlık ve Hıçkırık', steps: [
      { do: 'dusk', v: 0, dur: 0.1 }, cam({ x: 1850, zoom: 1.15, dur: 1.2 }), say('b01', { at: 0.3 }), act('pasta', 'scare', { at: 0.2, h: 24 }), say('b02', { gap: 0.1 }), act('dubis', 'scare', { at: 0.2 }),
      say('b03', { gap: 0.2 }), say('b04', { gap: 0.3 }), act('dubis', 'sweat', { dur: 1, at: 0.2 }), say('b05', { gap: 0.2 }), act('minis', 'poke', { at: 0.1 }),
      mv('dubis', 1960, 1.4, { ease: 'inOut', at: 0 }), say('b06', { at: 0.6 }), act('dubis', 'arm', { v: 1, dur: 1.4, at: 0.2 }),
      cam({ x: 1990, zoom: 1.45, y: 400, dur: 1.4 }), say('b07', { at: 0.2 }), act('pasta', 'bounce', { n: 3, at: 0.1 }), emo('pasta', 'heart', { at: 0.4 }),
      say('b08', { gap: 0.3 }), act('minis', 'laugh', { at: 0.1 }), say('b09', { gap: 0.4 }), act('pasta', 'hiccup', { at: 0 }),
      say('b10', { gap: 0.2 }), act('gugis', 'poke', { at: 0.2 }), say('b11', { gap: 0.15 }), act('dubis', 'shiver', { dur: 1.2, at: 0.3 }),
      say('b12', { gap: 0.2 }), act('minis', 'arm', { v: 1, dur: 1.4, at: 0.2 }), wait(0.5), act('pasta', 'hiccup', { at: 0 }), say('b13', { at: 0.1 }),
      emo('dubis', 'heart', { at: 0.3 }), say('b14', { gap: 0.2 }), act('dubis', 'jump', { h: 52, at: 0.2 }), act('gugis', 'laugh', { at: 0.2 }), say('b15', { gap: 0.2 }), wait(0.8) ] },

    { id: 'oyun', title: 'Sahne 3 · Oyun', steps: [
      { do: 'music', mode: 'happy' }, cam({ x: 1700, zoom: 1.1, y: 340, dur: 1.4 }), mv('minis', 1750, 1.2), mv('gugis', 1840, 1.3), mv('dubis', 1960, 1.2, { face: -1 }), mv('pasta', 1880, 1.2, { face: -1 }),
      say('c01', { at: 0.3 }), act('pasta', 'bounce', { n: 2, at: 0 }), say('c02', { gap: 0.1 }), say('c03', { gap: 0.1 }), act('minis', 'arm', { v: 1, dur: 1, at: 0.2 }),
      mv('pasta', 1640, 2.2, { at: 0.4, ease: 'inOut' }), say('c04', { at: 0.3 }), say('c05', { at: 0.2 }), act('pasta', 'jump', { h: 40, at: 0.1 }), say('c06', { gap: 0.15 }), act('dubis', 'laugh', { at: 0.2 }),
      cam({ x: 1790, zoom: 1.3, y: 350, dur: 1.4 }), mv('pasta', 1800, 1.2, { at: 0, ease: 'out' }), { do: 'prop', a: 'runeGlow', v: 1, dur: 1 }, { do: 'music', mode: 'mystery' },
      say('c07', { at: 0.3 }), emo('minis', 'idea', { at: 0.2 }), act('pasta', 'glow', { v: 1, dur: 0.8, at: 0.2 }), say('c08', { gap: 0.2 }), act('gugis', 'poke', { at: 0.3 }),
      say('c09', { gap: 0.2 }), mv('pasta', 1940, 1.6, { at: 0, ease: 'inOut', face: 1 }), say('c10', { gap: 0.2 }), act('dubis', 'shiver', { dur: 1.2, at: 0.2 }), say('c11', { gap: 0.2 }), say('c12', { gap: 0.2 }),
      act('minis', 'jump', { h: 52, at: 0.2 }), wait(0.8) ] },

    { id: 'magara', title: 'Sahne 4 · Kristal Mağara', steps: [
      { do: 'flash', amp: 0.9, dur: 0.7 }, { do: 'scenery', mode: 'cave', glow: 0.4 }, { do: 'music', mode: 'mystery' },
      setup({ minis: { x: 850, face: 1 }, gugis: { x: 700, face: 1 }, dubis: { x: 560, face: 1, hold: 'fruit' }, pasta: { x: 930, face: 1 } }, { cam: { x: 800, zoom: 1.1, y: 330 } }),
      { do: 'cam', x: 860, zoom: 1.15, y: 335, dur: 1.5 }, say('d01', { at: 0.4 }), act('minis', 'jump', { h: 62, at: 0.3 }), say('d02', { gap: 0.15 }), act('dubis', 'shiver', { dur: 1.2, at: 0.2 }),
      { do: 'cave', v: 0.9, dur: 1, at: 0.3 }, act('pasta', 'hiccup', { at: 0 }), say('d03', { at: 0.1 }), say('d04', { gap: 0.2 }), { do: 'cave', v: 0.4, dur: 1.2 }, say('d05', { gap: 0.2 }), act('gugis', 'arm', { v: 1, dur: 1.4, at: 0.1 }),
      mv('minis', 1260, 3, { at: 0.2 }), mv('pasta', 1170, 3, { at: 0.2, face: 1 }), mv('gugis', 1030, 3, { at: 0.2 }), mv('dubis', 860, 3, { at: 0.2 }),
      cam({ x: 1100, zoom: 1.2, y: 345, dur: 3 }), say('d06', { at: 0.2 }), say('d07', { at: 0.1 }), act('dubis', 'scare', { at: 0.2, h: 30 }), say('d08', { gap: 0.2 }),
      act('dubis', 'squeeze', { dur: 3.5, at: 0.4 }), say('d09', { at: 0.4 }), act('dubis', 'sweat', { dur: 1.8, at: 0.2 }), say('d10', { gap: 0.2 }),
      act('pasta', 'glow', { v: 1, dur: 0.6, at: 0.3 }), { do: 'cave', v: 1, dur: 0.6 }, say('d11', { at: 0.2 }), act('pasta', 'hiccup', { at: 0.3 }),
      act('dubis', 'pop', { at: 0.5 }), mv('dubis', 930, 0.5, { at: 0.5, ease: 'out' }), say('d12', { at: 0.6 }), act('gugis', 'scare', { at: 0.2, h: 30 }), { do: 'cave', v: 0.5, dur: 1.5 },
      say('d13', { gap: 0.2 }), act('minis', 'jump', { h: 50, at: 0.2 }), cam({ x: 1300, zoom: 1.15, y: 340, dur: 2.4 }), mv('minis', 1500, 2.4, { at: 0.2 }), mv('pasta', 1420, 2.4, { at: 0.2 }), mv('gugis', 1270, 2.4, { at: 0.2 }), mv('dubis', 1100, 2.4, { at: 0.2 }),
      { do: 'cave', v: 0.15, dur: 2 }, say('d14', { at: 0.3 }), act('gugis', 'shiver', { dur: 1, at: 0.3 }), say('d15', { gap: 0.3 }), wait(0.8) ] },

    { id: 'golge', title: 'Sahne 5 · Gölge', steps: [
      { do: 'music', mode: 'tense' }, cam({ x: 1500, zoom: 1.2, y: 345, dur: 1.8, bars: 0.6 }), mv('minis', 1680, 1.6), mv('pasta', 1600, 1.6), mv('gugis', 1450, 1.6), mv('dubis', 1280, 1.6),
      say('e01', { at: 0.5 }), { do: 'cave', v: 0.6, dur: 1 }, say('e02', { gap: 0.2 }), say('e03', { gap: 0.2 }), act('dubis', 'scare', { at: 0.2, h: 28 }),
      cam({ x: 1550, zoom: 1.5, y: 400, dur: 1.2 }), say('e04', { gap: 0.3 }), act('pasta', 'shiver', { dur: 1.2, at: 0.2 }), say('e05', { gap: 0.2 }), act('minis', 'scare', { at: 0.2, h: 36 }),
      { do: 'shake', amp: 6, dur: 1.5 }, sfx('tension'), say('e06', { at: 0.3 }), act('gugis', 'shiver', { dur: 1.4, at: 0.2 }), say('e07', { gap: 0.2 }), act('dubis', 'sweat', { dur: 1.4, at: 0.2 }),
      { do: 'dusk', v: 0.3, dur: 2 }, { do: 'cave', v: 0.1, dur: 1.2 }, { do: 'shake', amp: 10, dur: 1 }, sfx('thud'), say('e08', { at: 0.3 }), emo('minis', '!', { at: 0.1 }),
      say('e09', { gap: 0.3 }), act('gugis', 'scare', { at: 0.2, h: 40 }), act('pasta', 'glow', { v: 1, dur: 0.5, at: 0.6 }), say('e10', { gap: 0.3 }), act('pasta', 'bounce', { n: 2, at: 0 }),
      say('e11', { gap: 0.2 }), act('dubis', 'jump', { h: 48, at: 0.2 }), say('e12', { gap: 0.2 }), emo('minis', 'idea', { at: 0.2 }), say('e13', { gap: 0.3 }), { do: 'shake', amp: 12, dur: 1.2 }, sfx('tension'), act('pasta', 'hiccup', { at: 0.2 }),
      say('e14', { at: 0.4 }), { do: 'flash', amp: 0.4, dur: 0.5 }, cam({ x: 1560, zoom: 1.35, y: 360, dur: 0.8 }), say('e15', { gap: 0.3 }), wait(0.4), { do: 'decision' } ] },
  ],
  decision: {
    title: 'Ne yapalım?', cta: 'Karar senin! Seçimini yap ve yorumlara A ya da B yaz — en çok oy alan seçenek 3. Bölüm’de gerçek olacak!',
    options: [ { key: 'A', label: 'Pasta’nın peşinden gidip gölgeyle yüzleş!', hint: 'Miniş’in kuyruğu şimdiden titriyor…' }, { key: 'B', label: 'Saklanıp gölgenin kim olduğunu gizlice izle!', hint: 'Gugiş’e göre bu en güvenlisi…' } ],
    copy: (k, o) => `Dino Üçlüsü 2. Bölüm — Ben ${k} seçtim: ${o.label} 🦖`,
  },
  outcomes: {
    A: { label: 'Pasta’nın peşinden gidip gölgeyle yüzleş!', music: 'mystery', steps: [
      say('ca', { at: 0.1 }), mv('minis', 1700, 2.4, { at: 0.2 }), mv('pasta', 1650, 2.4, { at: 0.2 }), mv('gugis', 1520, 2.6, { at: 0.2 }), mv('dubis', 1400, 2.8, { at: 0.2 }), cam({ x: 1700, zoom: 1.3, dur: 2.4, at: 0.2 }),
      act('pasta', 'glow', { v: 1, dur: 1.5, at: 0.8 }), { do: 'cave', v: 1, dur: 1.5, at: 0.8 }, wait(2.4) ],
      title: 'Seçimin kaydedildi: Pasta’nın peşinden gidip gölgeyle yüzleş!', next: '3. Bölüm Önizleme — “Gölgenin Ardındaki Yüz”', teaser: 'Üçlü kocaman gölgenin önünde duruyor. Pasta ileri koşuyor, kristaller bir anda ışıkla patlıyor… ve gölge konuşmaya başlıyor!' },
    B: { label: 'Saklanıp gölgenin kim olduğunu gizlice izle!', music: 'tense', steps: [
      say('cb', { at: 0.1 }), mv('minis', 1360, 1.6, { at: 0.2 }), mv('pasta', 1300, 1.6, { at: 0.2 }), mv('gugis', 1230, 1.6, { at: 0.2 }), mv('dubis', 1160, 1.6, { at: 0.2 }), { do: 'cave', v: 0.05, dur: 1.4, at: 0.2 },
      cam({ x: 1400, zoom: 1.45, dur: 2, at: 0.3 }), act('dubis', 'shiver', { dur: 1.6, at: 0.5 }), wait(2.4) ],
      title: 'Seçimin kaydedildi: Saklanıp gölgenin kim olduğunu gizlice izle!', next: '3. Bölüm Önizleme — “Kristal Kuytudaki Gözler”', teaser: 'Üçlü kristal sütunların ardına gizleniyor. Gölge yaklaştıkça Pasta’nın hıçkırığı artıyor… ve saklandıkları yer artık güvenli değil!' },
  },
};
