# Dino Üçlüsü — İnteraktif Anime Mini Dizi (Bölüm 1: "Gizemli Parlayan Yumurta")

Komedi & Slice of Life. Miniş (küçük, çevik), Dubiş (tombul, rahatına düşkün) ve Gugiş (uzun gagalı, bilmiş) bir parlayan yumurta bulur.
Bölüm yumurtanın çatladığı en heyecanlı anda durur; izleyici **A** (kurcala) ya da **B** (mağaraya taşı) seçer, CTA ile yorumlara karar yazmaya davet edilir ve "2. Bölüm Önizleme" kartı çıkar.

## Çalıştırma
```bash
cd dino-dizisi
./serve.sh            # = python3 -m http.server 8080
# tarayıcıda: http://localhost:8080
```
ES modülleri kullanıldığı için `index.html` dosyasını çift tıklayıp `file://` ile açmayın; yerel sunucu gerekir. Derleme adımı yoktur (saf HTML5 Canvas + JS).
Kısayollar: **Boşluk** oynat/duraklat · **R** baştan · **M** ses · **C** altyazı · **F** tam ekran · karar anında **A / B**.
`?autostart` parametresi (tarayıcı izin veriyorsa) bölümü otomatik başlatır.

## Görsel akış (statik kadraj yok)
- **Kamera yönetmeni:** `player._autoCam()` her bölümü derlerken, açık kamera hareketi olmayan konuşma bölümlerine ~4–5 sn'de bir otomatik hareket ekler
  (konuşana doğru zoom-in, kaydırma, geri çekilme, çapraz sürüklenme). Üstüne sürekli hafif "el kamerası" salınımı biner. Sahne bazlı sinematik hareketler `cam`, `shake`, `speed`, `flash` cue'larıyla elle yazılır.
- **Karakter oyunu:** göz kırpma, nefes, yürüme/sallanma, kaş oynatma, baş sallama/eğme, öne eğilme, küçük zıplama, karın sallanması (Dubiş), gaga dürtme (Gugiş), konuşana bakma; `act` makroları: zıplama, tökezleme, şaşırma, kahkaha, ter, el kaldırma.
- **Derin arka plan:** gökyüzü + bulutlar, uzak dağlar ve dumanlı volkan, tepeler, orta plan kayalar, iki kat ağaç, ışık huzmeleri, ateş böcekleri, uçuşan yapraklar, ön plan çalılar; akşam/gece geçişi (`dusk` cue'su).
- **İpuçları (yazısız):** dev ayak izleri (`prop tracks`) ve parlayan işaretli taş (`prop runeGlow`), yumurtanın ışığı, hız çizgileri, duygu ikonları.
- **Zaman çizelgesi:** sahne işaretçileri (ilerleme çubuğunda sarı çizgiler), sahne butonlarıyla hızlı atlama, −10/+10 sn (←/→), çubuğa tıklayarak atlama, süre göstergesi. Süre ≈ 8 dk.
- **Balon / altyazı:** altyazı çubuğu varsayılan açık (C), konuşma balonu varsayılan **kapalı** (N ile açılır; karakterlerin üstünde yazı istemeyenler için).

## Ses: robotik olmayan seslendirme (3 katman)
1. **Harici doğal ses kayıtları (öncelikli):** `audio/ep1/<replik_id>.mp3|.ogg|.wav|.m4a` dosyaları sayfa açılırken otomatik algılanır
   (HEAD isteğiyle), süreleri ölçülür; zaman çizelgesi, altyazı, konuşma balonu, ağız hareketi ve jestler **gerçek ses süresine** göre senkron çalışır.
   Replik kimlikleri `js/episodes/ep1.js` içindeki `lines` anahtarlarıdır (`h1, h2, h3, l01 … l14, ca, cb`).
   İsteğe bağlı `audio/ep1/manifest.json`: `{ "l01": { "dur": 3.1, "env": { "fps": 50, "env": [0..1,…] } } }` — ağız zarfı için.
2. **Tarayıcı sesi (yedek):** Dosya yoksa Web Speech `tr-TR` sesi kullanılır; noktalamaya göre cümleler bölünür, `!` `?` `...` ve duyguya (panik, heyecan, uykulu…)
   göre perde/hız değişir, aralara doğal duraklama konur; karaktere göre ton (Miniş yüksek/hızlı, Dubiş alçak/yavaş).
3. **Sessiz mod:** Ses yoksa/kapalıysa tahmini sürelerle altyazı ve konuşma balonu (daktilo efekti) kusursuz çalışır.

### Dahil gelen sesler (çocuk tınılı, nasıl üretildi)
`audio/ep1/` içindeki 105 kayıt **Chatterbox Multilingual TTS (MIT)** ile üretildi (ücretsiz, API anahtarı gerekmez). Her karakter için perdesi/formantı
çocuk tınısına kaydırılmış kısa bir **referans ses** hazırlanır; replikler bu referansın **klonlanmasıyla** okunur, yani tonlamayı sonradan perde kaydırarak değil model
kendi doğal tonlamasıyla üretir. Her satır için 2 aday üretilir, Whisper ile anlaşılırlık ölçülür (ortalama hata ≈ %13) ve en iyisi seçilir.
Bu bir yapay ses modelidir; gerçek çocuk kaydı ya da profesyonel bir ses servisi (ör. ElevenLabs) ile aynı dosya adlarıyla değiştirilebilir.
```bash
cd ../kissa-studio
node ../dino-dizisi/tools/export_lines.mjs output/dino-kids/lines.json   # ep1.js'ten replik listesi
python tools/kids_refs.py                                                # çocuk tınılı referanslar
python tools/tts_kids.py output/dino-kids/lines.json --n 2               # üretim (devam ettirilebilir)
python tools/kids_export.py ../dino-dizisi/audio/ep1                     # mp3 + manifest.json
```
Ekranda karakterlerin üstünde yazı/konuşma balonu çıkmaz; yalnızca altta altyazı çubuğu vardır (C tuşuyla kapatılabilir).
### Kendi seslerinizi takmak
Dosyaları `audio/ep1/` içine **replik_id.mp3** adıyla koyun (örn. `l01.mp3`), `manifest.json` varsa silin ya da süreleri güncelleyin; sayfayı yenileyin. Başka kod gerekmez.
(ElevenLabs vb. ücretli servisler kullanılmadı; isterseniz oradan üretip aynı adlarla koyabilirsiniz.)

## Mimari (yeni bölüm eklemek kolaydır)
```
dino-dizisi/
  index.html  css/style.css  serve.sh
  js/main.js                  arayüz (kontroller, karar & bitiş ekranları, kısayollar)
  js/engine/player.js         zaman çizelgesi derleyici + 60 FPS sahne oynatıcı (cue'lar, tween, kamera, efektler, karar akışı)
  js/engine/characters.js     Miniş/Dubiş/Gugiş çizimi (göz kırpma, nefes, yürüme, zıplama, şaşırma, gülme, gaga dürtme, ağız), yumurta, duygu ikonları
  js/engine/background.js     derinlikli orman + mağara (parallax katmanlar, ışık huzmeleri, ateş böcekleri)
  js/engine/audio.js          VoiceManager (harici ses algılama, TTS yedeği, ağız zarfı) + WebAudio efekt/müzik
  js/episodes/ep1.js          BÖLÜM VERİSİ (replikler, sahneler, karar, sonuçlar)  ← yeni bölüm için bunu kopyalayın
  js/episodes/index.js        bölüm kaydı (birden çok bölüm olunca üstte seçici görünür)
  audio/ep1/                  replik sesleri (+ manifest.json)
```
**Yeni bölüm:** `js/episodes/ep2.js` oluşturun (şema `ep1.js` başında), `js/episodes/index.js` içindeki listeye ekleyin, `audioBase: 'audio/ep2/'` verin.
Adımlar: `{ say: 'id' }` (ses bitene dek bekler), `{ wait: s }`, `{ do: 'move|emo|act|egg|cam|fx…', at: +s }`.

## Lisans
Kod: MIT. Ses üretimi: Chatterbox (MIT). Yazı tipi gömülü değil (sistem fontları: Baloo 2 varsa kullanılır).
