# TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK)

**Kural:** 3B model, plastik oyuncak görünümü, gerçekçi insan yüzü ve Pixar tarzı kullanılmaz. Pokémon'un hiçbir karakteri/tasarımı kopyalanmaz.

## Çizim dili
- Temiz, belirgin koyu kontur (`#2a2140`), uçlarda kalınlaşıp inceleşen çizgi hissi.
- **Cel shading:** tek tonlu sert gölge bandı (sağ-alt), ışık kenarı (sol-üst); yumuşak gradyan yok. Uygulandı: `tasarim/karakterler.js → cel()`.
- Doygun, sınırlı palet: karakter başına 3 ana renk + 1 vurgu; element renkleri sabit.
- **Gözler:** iri, dikey oval; kalın üst kirpik çizgisi, gradyanlı iris, koyu gözbebeği, çift parlama (büyük + küçük). Duygu = göz şekli (şaşkın: büyür, kızgın: kaş+alt göz kapağı, mutlu: kavis, üzgün: parlama titrer).
- Oranlar kilitli (Ediz 3,5 • Ege 3 • Tuğ 4 baş boyu); yüz/saç/kıyafet değişmez.
- Arka planlar: anime stüdyo arka plan stili (katmanlı gökyüzü, bulut, dağ, yaprak ışık demetleri, tuşeli doku), karakterden bir ton doygunluk düşük, aynı kontur mantığı.

## Hareket dili (2D anime mantığı)
- "Ones/twos" hissi: karakter hareketi 12 fps adımlı, kamera/efekt 30 fps akıcı; vuruşta 2-3 kare "hold".
- Yürüme/koşma: 8 kareli döngü (squash-stretch, kafa sallanması, saç/atkı gecikmeli takip).
- Aksiyon: hız çizgileri, **darbe karesi** (negatif/siyah-beyaz 2-3 kare), ekran titremesi, yakın plan göz kesmesi, "ters açı" patlama kamerası.
- Kamera: yavaş itme (push-in), dramatik zoom, pan, anime tarzı "paralaks" kaydırma.
- Ağız: Türkçe sesli harf zarfı (a/e/ı-i/o-ö/u-ü) 4 ağız şekli + kapalı; TTS ses zarfından otomatik.

## Özel güç efekt kütüphanesi (2D, kod ile)
Ateş (kıvılcım + alev dilimleri), Su (halka dalga + damla), Orman (sarmaşık çizgisi + yaprak), Elektrik (zikzak şimşek + beyaz flaş), Buz (kristal büyümesi), Hava (spiral çizgiler), Toprak (kaya patlaması), Gölge (mor sis + göz parıltısı), Işık (ışın demetleri + lens parıltısı), Efsanevi (altın halka + ekran renk kayması). Her efekt: yükleme → patlama → dağılma (3 aşama).

## Üretim hattı (aynı altyapı)
Karakter = kodla çizilen vektör (tutarlılık garanti) → sahne motoru (kamera/tween/efekt) → TTS çocuk/genç ses klonlama + yaratık SFX → deterministik MP4 render → sahne sahne birleştirme.
