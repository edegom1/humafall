# TÜRKEMON – Seslendirme oyuncusu kayıt rehberi

Bu kit, gerçek bir seslendirme sanatçısının kaydını doğrudan dizi hattına sokmak içindir. **Hiçbir gerçek kişinin sesi izinsiz kullanılmaz veya klonlanmaz.** Her oyuncuyla yazılı sözleşme (kayıt hakkı, ticari yayın, süre, ücret, yapay zekâ eğitimi/klonlamaya izin verilip verilmediği) yapılır.

## Teknik
- Format: WAV, 48 kHz, 24-bit, mono. Telefon kaydı yalnızca taslak içindir.
- Sessiz oda, mikrofon ağızdan 15–20 cm, pop filtre. **Her seansın başında 10 sn "oda sesi"** kaydedin (`oda_sesi_<karakter>.wav`): gürültü giderme buna göre yapılır.
- Her replik için **3 farklı yorum (take)**: normal, biraz daha abartılı, biraz daha içten. Dosya adı: `<replik_id>.wav` (alternatifler `<id>_b.wav`).
- **Nefesleri ve ağız seslerini kesmeyin**; işleme hattı onları korur.
- Üst üste konuşma (bölme) olan repliklerde karşıdaki oyuncu ayrı kaydedilir; bindirme montajda yapılır. Bölünen replik **sonu kesilmiş** (yarım bırakılmış) okunur.

## Karakter yönergesi
- **Ediz:** genç, enerjik, cesur. Şaşırınca sesi yükselir, savaşta kısa ve kararlı. Günlük konuşma: "yaa", "hadi", "bir dakika".
- **Ege:** komik, hareketli, sakar. Korkuyu ve şaşkınlığı büyütür, kendi kendine konuşur, kelimeleri yutar, gülerek konuşur.
- **Tuğ:** kendinden emin, rekabetçi, kontrollü. Yavaş, vurgulu, kısa cümleler; bağırmaz, soğukkanlı.

## Replik listesi
`metin/sahne_el.json` içindeki senaryo ve `rapor/elevenlabs_paket.json` içindeki 15 duygu satırı **taslak metindir**; oyuncu doğal söyleyişe uyarlayabilir (replik kimliği ve anlam korunur).

## Teslim ve işleme
```
kayit/ham/ediz/<id>.wav   kayit/ham/ege/<id>.wav   kayit/ham/tug/<id>.wav
python tools/kayit_isle.py kayit metin/<replik_listesi>.json
```
Hat: gürültü giderme (oda sesine göre) → çok yumuşak kapı (nefes korunur) → baş/son kırpma → karakter başına tutarlı ses seviyesi → Whisper ile replik doğrulama (yanlış okuma uyarısı) → `kutuphane/diyalog/<kim>/<id>.wav`. Dudak senkronu için `turkemon/studio/scripts/visemes.py` aynı dosyalardan çalışır.
