# Graph Report - humafall  (2026-12-10)

## Corpus Check
- 137 files · ~141,337 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 830 nodes · 1809 edges · 55 communities (35 shown, 20 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 66 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b7caebd9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- numpy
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
- dublaj2.py
- akis_tani.py
- Akış düzeltme raporu (v2 → v2 düzenli)
- kid_v2.js
- HumaFall site paketi
- subprocess
- TÜRKEMON — Bölüm 2: Pınarova'nın Sırrı — YouTube paketi
- Evren: ANADİYAR
- TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK)
- Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez)
- TÜRKEMON – Seslendirme oyuncusu kayıt rehberi
- Synfig (komut satırı)
- dogallik_olc.py
- kayit_isle.py
- TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni
- Ses üretim yöntemi araştırması (TÜRKEMON dublajı)
- TÜRKEMON Ses Sistemi
- kozi_v2.js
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
- bolum2/ses_kurgu.py

## God Nodes (most connected - your core abstractions)
1. `part()` - 60 edges
2. `taper()` - 45 edges
3. `ell()` - 39 edges
4. `drawHead()` - 20 edges
5. `lerp()` - 20 edges
6. `drawFrame()` - 19 edges
7. `pathOf()` - 18 edges
8. `fillStroke()` - 16 edges
9. `ell()` - 15 edges
10. `drawFrame()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `ring()` --calls--> `ell()`  [EXTRACTED]
  turkemon/studio/engine/fx.js → turkemon/studio/engine/anime.js
- `drawEye()` --calls--> `pathOf()`  [EXTRACTED]
  turkemon/studio/engine/kid.js → turkemon/studio/engine/anime.js
- `drawMouth()` --calls--> `ell()`  [EXTRACTED]
  turkemon/studio/engine/kid.js → turkemon/studio/engine/anime.js
- `drawMouth()` --calls--> `part()`  [EXTRACTED]
  turkemon/studio/engine/kid.js → turkemon/studio/engine/anime.js
- `drawMouth()` --calls--> `pathOf()`  [EXTRACTED]
  turkemon/studio/engine/kid.js → turkemon/studio/engine/anime.js

## Import Cycles
- None detected.

## Communities (55 total, 20 thin omitted)

### Community 0 - "numpy"
Cohesion: 0.07
Nodes (76): skor(), bar(), bass(), bell(), brass(), cue(), davul(), deg() (+68 more)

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
Cohesion: 0.13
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
Cohesion: 0.33
Nodes (4): main(), olc(), robotik(), son()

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

### Community 19 - "dublaj2.py"
Cohesion: 0.20
Nodes (7): fisilti(), main(), nefes_ornek(), ses_hareketi(), hareket(), main(), uzun_bosluk()

### Community 21 - "Akış düzeltme raporu (v2 → v2 düzenli)"
Cohesion: 0.25
Nodes (7): Akış düzeltme raporu (v2 → v2 düzenli), Sonuçlar, Tanı: sorun nereden geliyor?, Uygulanan düzenlemeler (`tools/akis_duzelt.py`), v3 güncelleme, v3 – hedefli yeniden üretim (7 şüpheli replik), Yapılamayanlar (dürüst)

### Community 22 - "kid_v2.js"
Cohesion: 0.08
Nodes (36): ALP_LOCKS, ALP_PAL, armDraw(), AYLA, B, C, CALKAN, CAST (+28 more)

### Community 23 - "HumaFall site paketi"
Cohesion: 0.29
Nodes (6): Alan adı, Bilinen sınırlar, Cloudflare Pages, GitHub Pages, HumaFall site paketi, Netlify (sürükle-bırak)

### Community 24 - "subprocess"
Cohesion: 0.48
Nodes (4): dosya(), miks(), yankı(), yukle()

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
Cohesion: 0.33
Nodes (5): 1) EDİZ (kahraman, 11), 2) EGE (komik arkadaş, 11), 3) TUĞ (rakip, 12), Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez), Yardımcı kadro (S1)

### Community 29 - "TÜRKEMON – Seslendirme oyuncusu kayıt rehberi"
Cohesion: 0.33
Nodes (5): Karakter yönergesi, Replik listesi, Teknik, Teslim ve işleme, TÜRKEMON – Seslendirme oyuncusu kayıt rehberi

### Community 30 - "Synfig (komut satırı)"
Cohesion: 0.40
Nodes (4): Bu projedeki yeri, Render, .sif yapısı (XML), Synfig (komut satırı)

### Community 33 - "TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni"
Cohesion: 0.40
Nodes (4): Klasörler, Mevcut altyapı incelemesi (özet), Onay sırası (kurallar gereği), TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni

### Community 34 - "Ses üretim yöntemi araştırması (TÜRKEMON dublajı)"
Cohesion: 0.40
Nodes (4): Bu oturumdaki karşılaştırma, Robotiklik ölçümü hakkında, Ses üretim yöntemi araştırması (TÜRKEMON dublajı), Öneri (açık)

### Community 35 - "TÜRKEMON Ses Sistemi"
Cohesion: 0.40
Nodes (4): Dürüst notlar, Klasörler, TÜRKEMON Ses Sistemi, Yeni yaratığa ses vermek

### Community 36 - "kozi_v2.js"
Cohesion: 0.18
Nodes (11): BOZKUL_P, DAMLU_P, drawFlame(), drawKozi(), flame(), KOZI_AK, KOZI_ALEV, KOZI_KIZGIN (+3 more)

### Community 52 - "TÜRKEMON – BÖLÜM 3: İLK AHİT — Senaryo"
Cohesion: 0.15
Nodes (12): Sahne 0 — Soğuk Açılış — Karşı Tarafta, Sahne 10 — Final — Sır, Sahne 1 — Başlık, Sahne 2 — Ahit Sabahı, Sahne 3 — Takım Kuruluyor, Sahne 4 — İhanet, Sahne 5 — Beşinci Kişi, Sahne 6 — Arena — Takımlar (+4 more)

### Community 53 - "kozi.js"
Cohesion: 0.21
Nodes (11): BOZKUL_P, DAMLU_P, drawFlame(), drawKozi(), flame(), KOZI_AK, KOZI_ALEV, KOZI_KIZGIN (+3 more)

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `L()` connect `karakterler.js` to `kid.js`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `numpy` be split into smaller, more focused modules?**
  _Cohesion score 0.06641697877652934 - nodes in this community are weakly interconnected._
- **Why does `part()` connect `part` to `kid.js`, `anime.js`, `alp.js`, `taper`, `kozi.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `bolum2.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08771929824561403 - nodes in this community are weakly interconnected._
- **Why does `taper()` connect `taper` to `kid.js`, `anime.js`, `alp.js`, `part`, `kozi.js`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Should `bolum1_render.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0517120894479385 - nodes in this community are weakly interconnected._
- **Should `karakterler.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13691026827012026 - nodes in this community are weakly interconnected._