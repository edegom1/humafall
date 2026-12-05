# Ses üretim yöntemi araştırması (TÜRKEMON dublajı)

**Neyi bilip neyi bilmediğim:** Aşağıdaki "denendi" satırları bu oturumda gerçekten çalıştırdığım sistemlerdir. "Denenmedi" olanlar yalnızca web aramasından ve model kartlarından aldığım bilgidir; lisans bilgisi **resmî metinden doğrulanmadı**, kullanmadan önce her modelin kendi LICENSE dosyası okunmalı. Ben sesleri **dinleyemem**: doğallık hükmü sende. Ölçümlerim yalnızca yardımcı sinyaldir.

| Sistem | Tür | Türkçe | Duygu / oyunculuk | Lisans / ticari kullanım | Durum |
|---|---|---|---|---|---|
| **ElevenLabs Eleven v4 / v3** | Bulut, ücretli | Çok sayıda yerli Türkçe ses, İstanbul/Ege aksanı | Satır içi etiketler: `[whispers] [shouting] [laughs] [gasps] [nervous] [interrupting]`... + noktalama | Ücretsiz plan: ticari kullanım ve kütüphane sesleri için uygun değil (kendi sitesine göre; resmî şartları arama sonucunda göremedim). Ticari yayın için ücretli plan + her sesin kendi kullanım şartı kontrol edilmeli | **Denendi (20 replik).** Kalan ücretsiz kredi ≈ 660 karakter; dakikalık üretim sınırına takıldım |
| **Chatterbox Multilingual** | Açık kaynak, yerel | Var (tr) | Tek parametre (exaggeration/cfg), etiket yok | MIT | **Denendi (36+ replik).** Önceki sesler bununla; onaylanmadı |
| XTTS-v2 (Coqui) | Açık, yerel | Var | Sınırlı | Ağırlıklar CPML = **ticari değil** | Elendi (lisans) |
| Trendyol-TTS | Açık | Türkçe | — | Kart MIT diyor, depodaki LICENSE CPML (çelişki) | Elendi (belirsiz) |
| Piper tr_TR-dfki | Açık, yerel | Var | Düz okuma | Ses kartı CC BY-NC-SA = ticari değil | Elendi |
| EMA-TTS (Apache-2.0 iddiası) | Açık | Türkçe | Duygu kontrolü kartta yok | Apache-2.0 (kart) | **Denenemedi:** Hugging Face'te kapılı (401) |
| FreyaTTS-small | Açık ağırlık | Türkçe | Klonlama ve duygu yok | Arama sonucunda lisans belirtilmemiş | Denenmedi |
| Pocket-TTS-tr | Açık | Türkçe, klonlama | Sesli kitap verisi, duygusal değil | CC BY 4.0 (kart) | Denenmedi |
| Fish Speech / OpenAudio, F5-TTS, Qwen3-TTS | Açık | Doğrulayamadım | Bazıları etiket destekliyor | Doğrulayamadım | Denenmedi (GPU yok: 4 CPU, 15 GB RAM) |
| Ses dönüştürme (RVC, OpenVoice v2, Seed-VC) | Açık | dilden bağımsız | Oyuncunun duygusunu başka tınıya taşır | Kod lisansları farklı; **ses sahibinin izni şart** | Denenmedi; ancak insan performansı gerektirir |
| **Gerçek seslendirme sanatçıları** | İnsan | Anadil | En iyisi: nefes, bölme, fısıltı, duygu geçişi, gülerek konuşma | Sözleşmeyle (kayıt hakkı, ticari kullanım, ücret) | Aşağıdaki kayıt/işleme sistemi hazır |

## Bu oturumdaki karşılaştırma
- Aynı repliği iki sistemde üretemedim (Chatterbox ve ElevenLabs'e aynı satırı vermek için ElevenLabs kredim yetmedi). Elimdeki karşılaştırma: aynı **senaryo**, iki sistem (`cikti/sahne_3_karakter_elevenlabs.mp3` ve `cikti/eski_chatterbox_test_sahnesi.mp3`).
- ElevenLabs'te üç karakter için **ayrı temel ses** kullandım (Kirpi → Ediz, Semih Bal → Ege, Eray → Tuğ). Whisper ölçümüyle konuşma perdesi ayrışıyor: Tuğ ≈ 107–142 Hz, Ediz ≈ 200–330 Hz (heyecanda), Ege ≈ 240–295 Hz (panik/sevinç). Bunlar yetişkin genç erkek sesleri; anime dublajında olduğu gibi çocuk karakteri yetişkin oyuncu seslendirir.
- Hâlâ şüpheli noktalar (kulakla kontrol edilmeli): Whisper "Közi"yi "Közü", "Ediz"i "Edis" duydu; "Yine mi Ege?" bazı yerlerde "Yinemeye gel" diye anlaşıldı → **özel isim telaffuzu** sorunu olabilir.

## Robotiklik ölçümü hakkında
İlk ölçütüm (perde aralığı) yin oktav hatalarından dolayı güvenilmezdi: hepsine "robotik 0" verdi. İkinci denemede (`tools/dogallik_olc.py`, pyin + espeak-ng robot çapası + profesyonel seslendirme demosu insan çapası) çapalar birbirinden yeterince ayrışmadı (enerji dinamiği 4,79 dB'e karşı 4,71 dB), skor anlamsız çıktı. **Sonuç: güvenilir otomatik "robotik" testi kuramadım.** Bu yüzden onay kriteri insan dinlemesi; yardımcı sinyal olarak yalnızca Whisper doğruluğu, konuşma hızı, replik içi duraklama ve kırpılma bayrakları tutuluyor.

## Öneri (açık)
1. **En iyi çözüm gerçek seslendirme sanatçısıdır.** Bölme, nefes, gülerek konuşma, fısıltıdan çığlığa geçiş ve karakterler arası etkileşim insan oyunculukla en güvenilir şekilde elde edilir.
2. **Karma yol:** Prodüksiyon boyunca ElevenLabs (ücretli plan) ile *geçici/pilot ses* üret → gerçek oyuncular aynı replik listesiyle kayıt versin → `tools/kayit_isle.py` ile işlenip aynı kimliklerle kütüphaneye girsin; görüntü ve mikser değişmesin.
3. Yalnızca AI ile gidilecekse: ElevenLabs ücretli plan (ticari hak), ses başına ayrı temel ses, replik başına birkaç alternatif ve sizin dinleyip seçmeniz.
