# TÜRKEMON Ses Sistemi

Dublaj, yaratık sesleri, ses efektleri, müzik ve miksin tek merkezi. Pilot (40 sn) ve çalışan görüntü sistemi (`turkemon/studio`) olduğu gibi duruyor.

## Klasörler

| Yol | İçerik |
|---|---|
| `sesler.json` | **Ses kimliği defteri**: Ediz / Ege / Tuğ perde, formant, tempo, EQ ve duygu → Chatterbox parametreleri |
| `kutuphane/referans/` | Karakter referans sesleri (taban sesten perde/formant kaydırmayla) |
| `kutuphane/diyalog/<kim>/` | Onaylanmış replikler |
| `kutuphane/yaratiklar/<ad>/` | Yaratık ses kütüphanesi (Közi: isim, çağrı, heyecan, korku, yorgun, saldırı öncesi, güç, mutlu; Bacalı: isim, korku, saldırı öncesi) |
| `kutuphane/sfx/` | 23 efekt (adım, koşu, yaprak, rüzgâr, su, mağara, kanat, nefes, ateş, elektrik, güç biriktirme, saldırı, darbe, patlama...) |
| `kutuphane/muzik/` | 7 özgün tema: macera, gizem, komik, duygusal, mücadele, zafer, tehlike |
| `tools/dublaj.py` | Replik üretimi + otomatik kalite ölçümü |
| `tools/yaratik_sesi.py` | Yaratık sentezleyici (profil + durum → ses; tohumlu, deterministik) |
| `tools/sfx_kutuphane.py`, `tools/muzik.py` | SFX ve müzik sentezi |
| `tools/mikser.py` | Zaman çizelgesi → stereo miks (diyalog varken müzik/ortam otomatik kısılır) |
| `metin/` | Replik setleri |
| `rapor/` | Kalite raporları |

## Yeni yaratığa ses vermek
`tools/yaratik_sesi.py` içine `def <ad>(durum, seed)` ekle, `YARATIKLAR` sözlüğüne kaydet, `python tools/yaratik_sesi.py` çalıştır. Aynı tohum = aynı ses; böylece sonraki bölümlerde yaratık aynı sesle konuşur.

## Dürüst notlar
- Diyalog **sentetik** (Chatterbox ses klonlama, MIT). Ses aktörü kalitesinde değildir; duygu aktarımı replikteki noktalama ve duygu parametresine bağlıdır.
- Whisper doğruluğu sesin güzel olduğunu göstermez; yalnızca anlaşılırlık ölçer. Robotiklik ölçümü (perde aralığı + enerji dinamiği) yardımcı bir sinyaldir, **insan kulağıyla onay şarttır**.
- Yaratık sesleri, SFX ve müzik kodla sentezlenmiştir: telifsizdir ama gerçek bir ses tasarımcısının kaydı kadar zengin değildir.
