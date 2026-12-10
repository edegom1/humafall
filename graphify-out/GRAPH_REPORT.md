# Graph Report - humafall  (2026-12-10)

## Corpus Check
- 157 files · ~173,941 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 1003 nodes · 2331 edges · 60 communities (42 shown, 18 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 134 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bbcbb524`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sfx_kutuphane.py
- bolum2.js
- bolum1_render.mjs
- karakterler.js
- bolum1.js
- manifest.json
- kid.js
- pilot.js
- soundfile
- anime.js
- alp.js
- part
- dublaj3.py
- bolum2_ek.js
- TÜRKEMON – BÖLÜM 1: İLK TÜRKEMONUM! — Senaryo v3 (hook'lu, genişletilmiş)
- TÜRKEMON – BÖLÜM 2: PINAROVA'NIN SIRRI — Senaryo
- taper
- akis_duzelt.py
- bolum3.js
- akis_tani.py
- Akış düzeltme raporu (v2 → v2 düzenli)
- kid_v2.js
- HumaFall site paketi
- sys
- TÜRKEMON — Bölüm 2: Pınarova'nın Sırrı — YouTube paketi
- Evren: ANADİYAR
- TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK)
- Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez)
- TÜRKEMON – Seslendirme oyuncusu kayıt rehberi
- Synfig (komut satırı)
- numpy
- kayit_isle.py
- TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni
- Ses üretim yöntemi araştırması (TÜRKEMON dublajı)
- TÜRKEMON Ses Sistemi
- yaratik_sesi.py
- Sezon 1 — 20 Türkemon (özgün)
- bolum2_cfg.js
- CLAUDE.md
- .claude/CLAUDE.md
- README.md
- bolum1/youtube_paketi.md
- isimler.md
- bolum1_devam.sh
- bolum_devam.sh
- b1_stills.sh
- b_stills.sh
- bolum1_tam.sh
- bolum_tam.sh
- stills.sh
- TÜRKEMON – BÖLÜM 3: İLK AHİT — Senaryo
- kozi.js
- yaratik_sesi_oncesi_b3.py
- muzik.py
- sfx_pilot.py
- TÜRKEMON — Seri Standardı (her bölümde uygulanır)
- TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi
- bolum1/ses_kurgu.py

## God Nodes (most connected - your core abstractions)
1. `part()` - 60 edges
2. `taper()` - 45 edges
3. `ell()` - 39 edges
4. `sweep_noise()` - 26 edges
5. `drawFrame()` - 23 edges
6. `crackle()` - 21 edges
7. `sat()` - 20 edges
8. `lerp()` - 20 edges
9. `drawHead()` - 20 edges
10. `drawFrame()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `alev_kasirgasi()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `ates_citirti()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `buz_donma()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `donusum()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `patlama()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py

## Import Cycles
- None detected.

## Communities (60 total, 18 thin omitted)

### Community 0 - "sfx_kutuphane.py"
Cohesion: 0.08
Nodes (52): ag_firlatma(), alev_kasirgasi(), ates_citirti(), ates_puskurme(), ayak_cim(), ayak_toprak(), bp(), buhar() (+44 more)

### Community 1 - "bolum2.js"
Cohesion: 0.09
Nodes (55): actorsAt(), beastPose(), BEASTS, blinkAt(), camAt(), CFG, CHESTY(), drawActor() (+47 more)

### Community 2 - "bolum1_render.mjs"
Cohesion: 0.05
Nodes (41): a, b, { chromium }, ff, MIME, require, root, [s0, s1, out] (+33 more)

### Community 3 - "karakterler.js"
Cohesion: 0.14
Nodes (40): L(), ell(), fillStroke(), glow(), OUT, rrect(), star(), _alp() (+32 more)

### Community 4 - "bolum1.js"
Cohesion: 0.11
Nodes (39): actorsAt(), beastPose(), blinkAt(), camAt(), CFG, CHESTY(), drawActor(), drawBush() (+31 more)

### Community 5 - "manifest.json"
Cohesion: 0.06
Nodes (38): env, fps, p01, dur, env, file, text, who (+30 more)

### Community 6 - "kid.js"
Cohesion: 0.07
Nodes (51): lerp(), ALP_LOCKS, ALP_PAL, ALYA, armDraw(), AYLA, B, BARAN (+43 more)

### Community 7 - "pilot.js"
Cohesion: 0.13
Nodes (30): ALP_X(), alpState(), BAC_X(), bacState(), bg, blinkAt(), camAt(), drawFrame() (+22 more)

### Community 8 - "soundfile"
Cohesion: 0.15
Nodes (7): dur(), kur(), dur(), line(), sd(), visemes(), visemes()

### Community 9 - "anime.js"
Cohesion: 0.17
Nodes (11): INK, INKK, rot(), TAU, GROUND_Y, makeBG(), mk(), rng() (+3 more)

### Community 10 - "alp.js"
Cohesion: 0.15
Nodes (25): ALP_PAL, armDraw(), drawAlp(), drawBackCap(), drawEye(), drawHead(), drawMouth(), FACE_R (+17 more)

### Community 11 - "part"
Cohesion: 0.16
Nodes (22): part(), FC, fireBlast(), ring(), rocks(), sparks(), drawCrystals(), drawTree() (+14 more)

### Community 12 - "dublaj3.py"
Cohesion: 0.13
Nodes (11): olc(), hareket(), main(), uzun_bosluk(), main(), olc(), robotik(), son() (+3 more)

### Community 13 - "bolum2_ek.js"
Cohesion: 0.20
Nodes (10): drop(), evAt(), fx2(), kozExtra(), koziForm(), kozPal(), kozScale(), POOL (+2 more)

### Community 15 - "TÜRKEMON – BÖLÜM 1: İLK TÜRKEMONUM! — Senaryo v3 (hook'lu, genişletilmiş)"
Cohesion: 0.15
Nodes (12): Sahne 0 — Soğuk Açılış — Uçurum (00:00–01:10), Sahne 10 — Taşın Sırrı ve Kapanış (14:15–15:30), Sahne 1 — Başlık (01:10–01:30), Sahne 2 — Sabah Telaşı (01:30–03:00), Sahne 3 — Meydan ve Tuğ (03:00–04:30), Sahne 4 — Boncuk Taş Töreni (04:30–06:30), Sahne 5 — Işığı Takip (06:30–07:45), Sahne 6 — Közi! (07:45–09:45) (+4 more)

### Community 16 - "TÜRKEMON – BÖLÜM 2: PINAROVA'NIN SIRRI — Senaryo"
Cohesion: 0.15
Nodes (12): Sahne 0 — Soğuk Açılış — Gece Pınarı, Sahne 10 — Kapanış — Takım, Sahne 1 — Başlık, Sahne 2 — Yola Çıkış, Sahne 3 — Yolda Tuğ, Sahne 4 — Ayla Usta, Sahne 5 — Sahte Satıcılar, Sahne 6 — Zeytinlikte (+4 more)

### Community 17 - "taper"
Cohesion: 0.19
Nodes (27): ell(), glowBands(), taper(), drawEye(), BOZKUL, bozkul(), CAKIR, cakir() (+19 more)

### Community 18 - "akis_duzelt.py"
Cohesion: 0.33
Nodes (6): breath_down(), hedef(), isle(), main(), pembe(), xfade()

### Community 19 - "bolum3.js"
Cohesion: 0.09
Nodes (56): actorsAt(), altAt(), banner(), beastPose(), BEASTS, blinkAt(), BSC, camAt() (+48 more)

### Community 20 - "akis_tani.py"
Cohesion: 0.19
Nodes (6): frames(), tani(), fisilti(), main(), nefes_ornek(), ses_hareketi()

### Community 21 - "Akış düzeltme raporu (v2 → v2 düzenli)"
Cohesion: 0.25
Nodes (7): Akış düzeltme raporu (v2 → v2 düzenli), Sonuçlar, Tanı: sorun nereden geliyor?, Uygulanan düzenlemeler (`tools/akis_duzelt.py`), v3 güncelleme, v3 – hedefli yeniden üretim (7 şüpheli replik), Yapılamayanlar (dürüst)

### Community 22 - "kid_v2.js"
Cohesion: 0.05
Nodes (47): ALP_LOCKS, ALP_PAL, armDraw(), AYLA, B, C, CALKAN, CAST (+39 more)

### Community 23 - "HumaFall site paketi"
Cohesion: 0.29
Nodes (6): Alan adı, Bilinen sınırlar, Cloudflare Pages, GitHub Pages, HumaFall site paketi, Netlify (sürükle-bırak)

### Community 24 - "sys"
Cohesion: 0.20
Nodes (6): dur(), kur(), dosya(), miks(), yankı(), yukle()

### Community 25 - "TÜRKEMON — Bölüm 2: Pınarova'nın Sırrı — YouTube paketi"
Cohesion: 0.33
Nodes (5): Açıklama, Başlık, Etiketler (virgülle, YouTube etiket alanına yapıştır — 500 karakter sınırının altında), Not, TÜRKEMON — Bölüm 2: Pınarova'nın Sırrı — YouTube paketi

### Community 26 - "Evren: ANADİYAR"
Cohesion: 0.33
Nodes (5): Bölgeler (Anadolu + Orta Asya esinli), Elementler, Evren: ANADİYAR, Eğitmen yolu, Sezon 1 ana yayı (20 bölüm)

### Community 27 - "TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK)"
Cohesion: 0.33
Nodes (5): Hareket dili (2D anime mantığı), TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK), Çizim dili, Özel güç efekt kütüphanesi (2D, kod ile), Üretim hattı (aynı altyapı)

### Community 28 - "Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez)"
Cohesion: 0.29
Nodes (6): 1) EDİZ (kahraman, 11), 2) EGE (komik arkadaş, 11), 3) TUĞ (rakip, 12), Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez), Bölüm 3 ile eklenen turnuva kadrosu (kilitli tasarım — `studio/engine/kid.js` CAST), Yardımcı kadro (S1)

### Community 29 - "TÜRKEMON – Seslendirme oyuncusu kayıt rehberi"
Cohesion: 0.33
Nodes (5): Karakter yönergesi, Replik listesi, Teknik, Teslim ve işleme, TÜRKEMON – Seslendirme oyuncusu kayıt rehberi

### Community 30 - "Synfig (komut satırı)"
Cohesion: 0.40
Nodes (4): Bu projedeki yeri, Render, .sif yapısı (XML), Synfig (komut satırı)

### Community 31 - "numpy"
Cohesion: 0.14
Nodes (38): skor(), ag_firlatma(), alev_kasirgasi(), ates_citirti(), ayak_cim(), ayak_toprak(), bp(), buz_donma() (+30 more)

### Community 33 - "TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni"
Cohesion: 0.25
Nodes (7): Durum ve devam notu (Bölüm 3), Klasörler, Mevcut altyapı incelemesi (özet), Onay sırası (kurallar gereği), TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni, Yayın, Üretim hattı (Bölüm N)

### Community 34 - "Ses üretim yöntemi araştırması (TÜRKEMON dublajı)"
Cohesion: 0.40
Nodes (4): Bu oturumdaki karşılaştırma, Robotiklik ölçümü hakkında, Ses üretim yöntemi araştırması (TÜRKEMON dublajı), Öneri (açık)

### Community 35 - "TÜRKEMON Ses Sistemi"
Cohesion: 0.40
Nodes (4): Dürüst notlar, Klasörler, TÜRKEMON Ses Sistemi, Yeni yaratığa ses vermek

### Community 36 - "yaratik_sesi.py"
Cohesion: 0.23
Nodes (22): duduk(), at(), bacali(), bozkul(), cakir(), cat(), click(), curve() (+14 more)

### Community 52 - "TÜRKEMON – BÖLÜM 3: İLK AHİT — Senaryo"
Cohesion: 0.15
Nodes (12): Sahne 0 — Soğuk Açılış — Karşı Tarafta, Sahne 10 — Final — Sır, Sahne 1 — Başlık, Sahne 2 — Ahit Sabahı, Sahne 3 — Takım Kuruluyor, Sahne 4 — İhanet, Sahne 5 — Beşinci Kişi, Sahne 6 — Arena — Takımlar (+4 more)

### Community 53 - "kozi.js"
Cohesion: 0.21
Nodes (11): BOZKUL_P, DAMLU_P, drawFlame(), drawKozi(), flame(), KOZI_AK, KOZI_ALEV, KOZI_KIZGIN (+3 more)

### Community 54 - "yaratik_sesi_oncesi_b3.py"
Cohesion: 0.20
Nodes (16): at(), bacali(), cat(), click(), crackle(), curve(), damla(), damlu() (+8 more)

### Community 55 - "muzik.py"
Cohesion: 0.21
Nodes (15): bar(), bass(), bell(), brass(), cue(), davul(), deg(), hat() (+7 more)

### Community 56 - "sfx_pilot.py"
Cohesion: 0.33
Nodes (7): boom(), chirp(), env(), lp(), noise(), tone(), whoosh()

### Community 57 - "TÜRKEMON — Seri Standardı (her bölümde uygulanır)"
Cohesion: 0.22
Nodes (8): 1. Bölüm yapısı, 2. Abone çağrısı (CTA) kuralları, 3. Sonraki bölüm tanıtımı, 4. Yayın takvimi (değişmez), 5. Görsel kalite kontrolü (render sonrası kare kare), 6. Ses kalite kontrolü, 7. Telif, TÜRKEMON — Seri Standardı (her bölümde uygulanır)

### Community 58 - "TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi"
Cohesion: 0.29
Nodes (6): Açıklama, Başlık, Etiketler (virgülle — 500 karakter sınırının altında), Kapak (küçük resim) metni, Not, TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `L()` connect `karakterler.js` to `kid.js`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Should `sfx_kutuphane.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08311688311688312 - nodes in this community are weakly interconnected._
- **Why does `part()` connect `part` to `kid.js`, `anime.js`, `alp.js`, `taper`, `kozi.js`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **Should `bolum2.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08771929824561403 - nodes in this community are weakly interconnected._
- **Why does `taper()` connect `taper` to `kid.js`, `anime.js`, `alp.js`, `part`, `kozi.js`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `bolum1_render.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0517120894479385 - nodes in this community are weakly interconnected._
- **Should `karakterler.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13691026827012026 - nodes in this community are weakly interconnected._