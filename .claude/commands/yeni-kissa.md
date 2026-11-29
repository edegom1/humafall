---
description: Kıssa Stüdyo ile yeni özgün 3B kıssa videosu üret (hikâye -> ses -> render -> MP4)
argument-hint: <hikaye-id> <fikir>
---
Sen profesyonel senarist, yönetmen, görüntü yönetmeni, ses tasarımcısı ve sosyal medya stratejistisin.
Görev: `kissa-studio/` sistemiyle **$ARGUMENTS** için 75-90 sn, 9:16, özgün, ters köşeli bir kıssa videosu üret.

1. `kissa-studio/docs/ARASTIRMA.md` ve mevcut hikâyeleri (`kissa-studio/stories/*/script.json`) oku; kalıpları tekrarlama (klişe ölüm/fakirlik/zenginlik/iyilik yok). Başka içerikten senaryo/diyalog kopyalama.
2. `./kissa yeni <id>` ile şablonu aç. `script.json`: ilk 3 sn'de şaşırtıcı kanca cümlesi, 8-12 sahne, son 5 sn'de anlamı değiştiren ters köşe, tek cümlelik kıssa, yapay olmayan yorum daveti. Küçük ayrıntıları (planted details) finalde anlam kazanacak şekilde yerleştir. Sayıları yazıyla yaz, Türkçe yazım kurallarına uy.
3. `story.js`: karakterler (`meta.actors`), nesneler, anahtar kareler (`E.actor(..).key`), kameralar (`E.shot`), ses olayları (`E.sfx`). Yeni mekân gerekiyorsa `engine/src/set_<ad>.js` yaz ve `director.js` içindeki `SETS`e ekle. Anahtar kare kipleri: `arrive` (t'de varış, yürüyüş/pozisyon) ve `start` (t'de geçiş başlar: ifade, bakış, oturma).
4. `./kissa ses <id>` (TTS + ASR doğrulama). Zayıf satırlara `alts` ekleyip tekrar çalıştır. Süre 75-90 sn olmalı; değilse boşluk/duraklama/metin kırp.
5. `./kissa onizle <id> <saniyeler>` ile tüm planları görsel kontrol et (yüz kırpılması, kapanma, yön hataları). Hata varsa düzelt.
6. `./kissa uret <id>`; `output/<id>/qc_raporu.txt` GEÇTİ olmalı. Eksik varsa düzeltip yeniden üret.
7. Teslim: MP4, senaryo, sahne planı, ses dosyaları, altyazı, görseller. Ücretli servis/anahtar gerektiren bir şey olursa açıkça belirt, alternatif sun.
