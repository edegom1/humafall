# TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni

Pokémon'un hiçbir karakteri, adı, tasarımı, logosu, müziği veya diyaloğu kullanılmaz. Tüm yaratıklar, isimler ve hikâye özgündür.
Yayın: KurgumTV (YouTube). Mevcut Dino Dizisi dosyalarına dokunulmaz; bu klasör bağımsızdır.

## Mevcut altyapı incelemesi (özet)
| Parça | Nerede | TÜRKEMON'da kullanımı |
|---|---|---|
| 2D canvas anime motoru (sahne/kamera/aktör/tween, replik derleyici) | `dino-dizisi/js/engine/*` | Aynı motor mantığı; karakterler vektör çizilir, bu yüzden **sabit yüz/saç/kıyafet** garantidir |
| Çocuk tınılı doğal TTS (Chatterbox klonlama, WER skorlu) | `kissa-studio/tools/tts_kids.py`, `kids_refs.py` | İnsan karakterler + yaratık "ses çizgileri" için referans ses klonlama |
| Deterministik MP4 render + ses karışımı | `dino-dizisi/tools/render_video.mjs`, `mux_video.py` | Sahne sahne render, sonra birleştirme |
| 3B kıssa motoru (three.js tabanlı) | `kissa-studio/engine`, `render.mjs` | İleride 3B sinematik sahneler için aday |

**Dürüst not (görsel kalite):** Bu ortamda gerçek "stüdyo 3B" (GPU, Blender/Maya rig) yok. Mevcut hat 2D vektör anime üretir. Bu yüzden önerim:
1. Sezon 1'i **yüksek kaliteli 2D vektör anime** olarak (Dino dizisiyle aynı hat, tutarlılık garanti) üret.
2. Daha sonra istenirse üst düzey 3B için dış bir hat (Blender + üretken video modeli) ekle; bu klasördeki tasarım rehberi (renk paleti, oranlar, ses kimlikleri) onun da referansı olur.

## Klasörler
- `evren/` — dünya, bölgeler, elementler, kurallar, 20 Türkemon (+ gelişim formları, yetenek ve ses efektleri)
- `tasarim/` — karakter tasarım sayfası (onay için), referans kütüphanesi
- `bolum1/` — "İlk Türkemonum!" sahne sahne senaryo, sahne promptları, replikler, YouTube paketi
- `bolum2/` — "Pınarova'nın Sırrı" (Damlu, Alev Közi)
- `bolum3/` — "İlk Ahit" (5'er kişilik takım turnuvası, Tuğ'un ihaneti): `senaryo.py` → `replikler.json`, `ses_kurgu.py`, `youtube_paketi.md`
- `studio/` — 2D vektör anime motoru (`engine/kid.js` çocuklar, `yaratik.js` yaratıklar, `sets.js` mekânlar) + bölüm yönetmenleri (`sahneler/bolumN.js`)
- `ses_sistemi/` — ses kimlikleri (`sesler.json`), dublaj (`tools/dublaj3.py`), yaratık sesleri ve efektler (sentez, telifsiz)
- `STANDART.md` — her bölümde uygulanan seri standardı (kanca, CTA, tanıtım, yayın günü, kalite kontrol)

## Onay sırası (kurallar gereği)
1. ✅ Evren + ana karakterler + 20 Türkemon listesi (yazıldı)
2. ⏳ **Tasarım sayfası onayı (SENDE)** — onaylanmadan 20 bölüm üretimine geçilmez
3. Bölüm 1 üretimi (sahne sahne → ses → montaj → MP4 + Shorts + kapak)

## Üretim hattı (Bölüm N)
1. `bolumN/senaryo.py` → `replikler.json`
2. Dublaj: `ses_sistemi/tools/bolum_devam.sh N 8 3` (devam edilebilir) → `kutuphane/bolumN_ham` → akış düzeltme `tools/akis_duzelt.py` → `bolumN_duzenli`
3. Ses kurgusu: `bolumN/ses_kurgu.py` (venv) → `bolumN/ses/` ; görüntü verisi: `studio/scripts/bolum_veri.py N`
4. Yönetmen: `studio/sahneler/bolumN.js` ; kare kontrolü: `node studio/scripts/kareler.mjs N <klasör> t1 t2…` ; render: `studio/scripts/bolum_tam.sh N <ad.mp4> 3`

## Yayın
Yeni bölümler **her Cumartesi ve Pazar saat 11:00** (değişmez; bkz. STANDART.md).
