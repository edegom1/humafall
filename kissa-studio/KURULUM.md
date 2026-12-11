# Kıssa Stüdyo — Kurulum ve Kullanım

Özgün, sinematik 3B kıssa videoları üreten, **tamamen ücretsiz/açık kaynak** ve **GPU'suz** çalışan sistem.

## Gereksinimler
Linux/macOS, Python ≥3.10, Node ≥18, ffmpeg (libass+rubberband), ≥8 GB RAM, ≥15 GB disk. 4 çekirdekte 88 sn'lik video ≈ 1,5 saat render.
Render motoru Chromium'un yazılım GL'sini (SwiftShader) kullanır; GPU varsa çok daha hızlı olur.

## Kurulum (bir kez)
```bash
cd kissa-studio
./kissa kur          # venv, pip paketleri, npm (playwright), TTS ve ASR modelleri
```
Playwright'ın Chromium'u yoksa: `npx playwright install chromium`.
Bu depoda ortam zaten hazırsa `PLAYWRIGHT_PATH=/opt/node-tools/node_modules/playwright` ayarlanabilir.

## Mevcut videoyu yeniden üretme
```bash
./kissa uret son-gorusme     # ses → olaylar → altyazı → müzik/efekt → render → MP4 → QC
```
Çıktı: `output/son-gorusme/son-gorusme_final.mp4` (ve `teslim/Son_Gorusme.mp4`).
Kaldığı yerden devam eder (kareler `output/<id>/frames_1080x1920/`).

## Yeni hikâye
1. Claude Code'da: `/yeni-kissa <id> <fikir>` (`.claude/commands/yeni-kissa.md`) — hikâyeyi, sahneleri ve kodu yazdırır.
2. Elle: `./kissa yeni <id>` → `stories/<id>/script.json` (metin, sesler, `alts`, `emphasis`) ve `story.js` (karakter/kamera/ses olayı).
3. `./kissa ses <id>` → Türkçe TTS (Chatterbox), ASR ile anlaşılırlık ölçümü, zayıf satırlarda otomatik alternatif seçimi.
4. `./kissa onizle <id> 1 5 12.5 ...` → hızlı kareler; yön/kırpılma/kapanma hatalarını düzeltin.
5. `./kissa uret <id>` → bitmiş MP4; `./kissa kontrol <id>` → QC raporu.

## Mimari
- `engine/` — three.js ile prosedürel 3B: karakter rig'i (yüz, dudak senkronu, IK), hastane seti, ışık ön ayarları, bloom/renk derecelendirme/CCTV, zaman çizelgesi (iki kipli anahtar kare).
- `tools/` — `tts.py`, `asr_check.py`, `tts_refine.py`, `dump_story.mjs`, `audio.py` (özgün müzik/efekt/mix), `subs.py`, `render.mjs`, `mux.sh`, `qc.py`, `docs.py`, `kissa.py`.
- `stories/<id>/` — `script.json`, `story.js`, `sahneler.json`, üretilen `SENARYO.md`, `SAHNE_PLANI.md`.
- Yeni mekân: `engine/src/set_<ad>.js` yazıp `director.js` → `SETS`e ekleyin. Yeni karakter: `meta.actors` içine tanım (boy, yaş, cilt, saç, giysi).

## Sınırlar (dürüst notlar)
- Görünüm "stilize sinematik 3B" (vinil/kil oyuncak estetiği); fotogerçekçi insan değildir.
- Türkçe TTS açık kaynak model çıktısıdır; ElevenLabs gibi ücretli seslerden daha az doğaldır. İsterseniz kendi sesinizi `output/<id>/audio/satirlar/<satir>.wav` (48 kHz mono) olarak koyup `tts.py`'yi atlayabilirsiniz.
- Ses kalitesini dinleyerek değil ASR (WER) ile ölçtüm.
