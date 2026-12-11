# Graph Report - humafall  (2026-12-10)

## Corpus Check
- 270 files · ~347,648 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 9)

## Summary
- 1897 nodes · 4068 edges · 118 communities (87 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 193 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4dca8f8f`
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
- os
- TÜRKEMON – BÖLÜM 1: İLK TÜRKEMONUM! — Senaryo v3 (hook'lu, genişletilmiş)
- TÜRKEMON – BÖLÜM 2: PINAROVA'NIN SIRRI — Senaryo
- taper
- akis_duzelt.py
- bolum3.js
- bolum4_oncesi_ani.js
- Akış düzeltme raporu (v2 → v2 düzenli)
- kid_v2.js
- HumaFall site paketi
- TÜRKEMON — Bölüm 4: Sarı Gözlerin Peşinde — YouTube paketi
- TÜRKEMON — Bölüm 2: Pınarova'nın Sırrı — YouTube paketi
- Evren: ANADİYAR
- TÜRKEMON — Görsel Stil Rehberi: Klasik 2D Japon Anime (3B YOK)
- Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez)
- TÜRKEMON – Seslendirme oyuncusu kayıt rehberi
- Synfig (komut satırı)
- numpy
- bolum3_oncesi_uzun.js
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
- bolum4.js
- kid_oncesi_b3uzun.js
- sfx_kutuphane_oncesi_b3uzun.py
- validate.py
- sets_oncesi_b3uzun.js
- compress.py
- caveman-compress/README.md
- Rules
- cli.py
- _compress_file_locked
- detect.py
- cavecrew/SKILL.md
- sweep_noise
- Caveman Help
- dublaj.py
- Rules
- Rules
- Caveman Compress
- caveman-explore/tests/skill-file.test.mjs
- caveman-commit
- caveman-review
- file_lock
- caveman-explore/package.json
- caveman-learn/package.json
- _body_candidate_error
- Review Caveman evidence
- Manage eval-gated experiments
- caveman-setup/SKILL.md
- Bölüm 3 "İlk Ahit" — Genişletme Önerisi (5 dk → ~15 dk)
- write_bytes_atomic
- Caveman Licensing
- Evaluate an optimization observation
- caveman-stats
- TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi
- caveman-discover/SKILL.md
- caveman-learn skill
- interface
- interface
- interface
- interface
- interface
- interface
- subprocess
- investigate-first/SKILL.md
- lean-build/SKILL.md
- megacave/README.md
- migration/SKILL.md
- safe-refactor/SKILL.md
- surgical-patch/SKILL.md
- ultracave/README.md
- verify-and-stop/SKILL.md
- bolum_v4.sh
- bolum4/ses_kurgu.py
- TÜRKEMON – BÖLÜM 4: SARI GÖZLERİN PEŞİNDE — Senaryo
- ses_kurgu_b4_oncesi_ani.py
- bolum_v4_tekrar.sh

## God Nodes (most connected - your core abstractions)
1. `part()` - 60 edges
2. `taper()` - 45 edges
3. `drawFrame()` - 43 edges
4. `ell()` - 40 edges
5. `drawFrame()` - 38 edges
6. `sat()` - 37 edges
7. `sweep_noise()` - 36 edges
8. `sat()` - 35 edges
9. `toS()` - 33 edges
10. `drawFrame()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `ring()` --calls--> `ell()`  [EXTRACTED]
  turkemon/studio/engine/fx.js → turkemon/studio/engine/anime.js
- `ag_firlatma()` --calls--> `sweep_noise()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `alev_kasirgasi()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `alev_kasirgasi()` --calls--> `sweep_noise()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py
- `ates_citirti()` --calls--> `crackle()`  [INFERRED]
  turkemon/yedek_motor/sfx_kutuphane_oncesi_b3.py → turkemon/ses_sistemi/tools/yaratik_sesi.py

## Import Cycles
- None detected.

## Communities (118 total, 31 thin omitted)

### Community 0 - "sfx_kutuphane.py"
Cohesion: 0.09
Nodes (46): ag_firlatma(), alev_kasirgasi(), ates_citirti(), ayak_cim(), ayak_toprak(), bas_donmesi(), bp(), buhar() (+38 more)

### Community 1 - "bolum2.js"
Cohesion: 0.09
Nodes (55): actorsAt(), beastPose(), BEASTS, blinkAt(), camAt(), CFG, CHESTY(), drawActor() (+47 more)

### Community 2 - "bolum1_render.mjs"
Cohesion: 0.05
Nodes (41): a, b, { chromium }, ff, MIME, require, root, [s0, s1, out] (+33 more)

### Community 3 - "karakterler.js"
Cohesion: 0.13
Nodes (39): ell(), fillStroke(), glow(), OUT, rrect(), star(), _alp(), alp() (+31 more)

### Community 4 - "bolum1.js"
Cohesion: 0.11
Nodes (39): actorsAt(), beastPose(), blinkAt(), camAt(), CFG, CHESTY(), drawActor(), drawBush() (+31 more)

### Community 5 - "manifest.json"
Cohesion: 0.06
Nodes (38): env, fps, p01, dur, env, file, text, who (+30 more)

### Community 6 - "kid.js"
Cohesion: 0.06
Nodes (51): lerp(), ALP_LOCKS, ALP_PAL, ALYA, armDraw(), AYLA, B, BARAN (+43 more)

### Community 7 - "pilot.js"
Cohesion: 0.13
Nodes (30): ALP_X(), alpState(), BAC_X(), bacState(), bg, blinkAt(), camAt(), drawFrame() (+22 more)

### Community 8 - "soundfile"
Cohesion: 0.08
Nodes (12): dur(), kur(), dur(), kur(), dur(), line(), sd(), visemes() (+4 more)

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
Cohesion: 0.11
Nodes (16): frames(), tani(), olc(), fisilti(), main(), nefes_ornek(), ses_hareketi(), hareket() (+8 more)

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
Cohesion: 0.08
Nodes (68): actorsAt(), altAt(), banner(), beastPose(), BEASTS, blinkAt(), BSC, camAt() (+60 more)

### Community 20 - "bolum4_oncesi_ani.js"
Cohesion: 0.07
Nodes (84): actorsAt(), altAt(), banner(), beastPose(), BEASTS, blinkAt(), BSC, camAt() (+76 more)

### Community 21 - "Akış düzeltme raporu (v2 → v2 düzenli)"
Cohesion: 0.25
Nodes (7): Akış düzeltme raporu (v2 → v2 düzenli), Sonuçlar, Tanı: sorun nereden geliyor?, Uygulanan düzenlemeler (`tools/akis_duzelt.py`), v3 güncelleme, v3 – hedefli yeniden üretim (7 şüpheli replik), Yapılamayanlar (dürüst)

### Community 22 - "kid_v2.js"
Cohesion: 0.08
Nodes (36): ALP_LOCKS, ALP_PAL, armDraw(), AYLA, B, C, CALKAN, CAST (+28 more)

### Community 23 - "HumaFall site paketi"
Cohesion: 0.29
Nodes (6): Alan adı, Bilinen sınırlar, Cloudflare Pages, GitHub Pages, HumaFall site paketi, Netlify (sürükle-bırak)

### Community 24 - "TÜRKEMON — Bölüm 4: Sarı Gözlerin Peşinde — YouTube paketi"
Cohesion: 0.29
Nodes (6): Açıklama, Başlık, Etiketler (virgülle — 500 karakter sınırının altında), Kapak (küçük resim) metni, Not, TÜRKEMON — Bölüm 4: Sarı Gözlerin Peşinde — YouTube paketi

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
Cohesion: 0.25
Nodes (7): 1) EDİZ (kahraman, 11), 2) EGE (komik arkadaş, 11), 3) TUĞ (rakip, 12), Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez), Bölüm 3 ile eklenen turnuva kadrosu (kilitli tasarım — `studio/engine/kid.js` CAST), Ses kimlikleri v4 (Bölüm 3 uzun sürümden itibaren), Yardımcı kadro (S1)

### Community 29 - "TÜRKEMON – Seslendirme oyuncusu kayıt rehberi"
Cohesion: 0.33
Nodes (5): Karakter yönergesi, Replik listesi, Teknik, Teslim ve işleme, TÜRKEMON – Seslendirme oyuncusu kayıt rehberi

### Community 30 - "Synfig (komut satırı)"
Cohesion: 0.40
Nodes (4): Bu projedeki yeri, Render, .sif yapısı (XML), Synfig (komut satırı)

### Community 31 - "numpy"
Cohesion: 0.12
Nodes (34): ag_firlatma(), alev_kasirgasi(), ates_citirti(), ayak_cim(), ayak_toprak(), bp(), carpisma_tas(), cekirge() (+26 more)

### Community 32 - "bolum3_oncesi_uzun.js"
Cohesion: 0.09
Nodes (56): actorsAt(), altAt(), banner(), beastPose(), BEASTS, blinkAt(), BSC, camAt() (+48 more)

### Community 33 - "TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni"
Cohesion: 0.20
Nodes (9): Durum ve devam notu (Bölüm 3), Durum ve devam notu (Bölüm 3 uzun sürüm), Durum ve devam notu (Bölüm 4), Klasörler, Mevcut altyapı incelemesi (özet), Onay sırası (kurallar gereği), TÜRKEMON — Özgün Türk Kültürü Esinli Macera Evreni, Yayın (+1 more)

### Community 34 - "Ses üretim yöntemi araştırması (TÜRKEMON dublajı)"
Cohesion: 0.40
Nodes (4): Bu oturumdaki karşılaştırma, Robotiklik ölçümü hakkında, Ses üretim yöntemi araştırması (TÜRKEMON dublajı), Öneri (açık)

### Community 35 - "TÜRKEMON Ses Sistemi"
Cohesion: 0.40
Nodes (4): Dürüst notlar, Klasörler, TÜRKEMON Ses Sistemi, Yeni yaratığa ses vermek

### Community 36 - "yaratik_sesi.py"
Cohesion: 0.20
Nodes (24): duduk(), zafer_zili(), at(), bacali(), bozkul(), cakir(), cat(), click() (+16 more)

### Community 52 - "TÜRKEMON – BÖLÜM 3: İLK AHİT — Senaryo"
Cohesion: 0.11
Nodes (17): Sahne 0 (taslak no: 0) — Soğuk Açılış — Karşı Tarafta, Sahne 10 (taslak no: 5B) — Gece Bahçede Tuğ, Sahne 11 (taslak no: 6) — Arena — Takımlar, Sahne 12 (taslak no: 7) — Birinci Düello — Lav ve Siper, Sahne 13 (taslak no: 8) — İkinci Düello — Gökyüzü, Sahne 14 (taslak no: 9) — Üçüncü Düello — Ediz ve Tuğ, Sahne 15 (taslak no: 10) — Final — Sır, Sahne 1 (taslak no: 1) — Başlık (+9 more)

### Community 53 - "kozi.js"
Cohesion: 0.21
Nodes (11): BOZKUL_P, DAMLU_P, drawFlame(), drawKozi(), flame(), KOZI_AK, KOZI_ALEV, KOZI_KIZGIN (+3 more)

### Community 54 - "yaratik_sesi_oncesi_b3.py"
Cohesion: 0.20
Nodes (16): at(), bacali(), cat(), click(), crackle(), curve(), damla(), damlu() (+8 more)

### Community 55 - "muzik.py"
Cohesion: 0.20
Nodes (19): skor(), bar(), bass(), bell(), brass(), cue(), davul(), deg() (+11 more)

### Community 56 - "sfx_pilot.py"
Cohesion: 0.33
Nodes (7): boom(), chirp(), env(), lp(), noise(), tone(), whoosh()

### Community 57 - "TÜRKEMON — Seri Standardı (her bölümde uygulanır)"
Cohesion: 0.22
Nodes (8): 1. Bölüm yapısı, 2. Abone çağrısı (CTA) kuralları, 3. Sonraki bölüm tanıtımı, 4. Yayın takvimi (değişmez), 5. Görsel kalite kontrolü (render sonrası kare kare), 6. Ses kalite kontrolü, 7. Telif, TÜRKEMON — Seri Standardı (her bölümde uygulanır)

### Community 58 - "TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi"
Cohesion: 0.29
Nodes (6): Açıklama, Başlık, Etiketler (virgülle — 500 karakter sınırının altında), Kapak (küçük resim) metni, Not, TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi

### Community 59 - "bolum4.js"
Cohesion: 0.06
Nodes (90): actorsAt(), altAt(), banner(), beastPose(), BEASTS, blinkAt(), BSC, camAt() (+82 more)

### Community 60 - "kid_oncesi_b3uzun.js"
Cohesion: 0.06
Nodes (51): ALP_LOCKS, ALP_PAL, ALYA, armDraw(), AYLA, B, BARAN, C (+43 more)

### Community 61 - "sfx_kutuphane_oncesi_b3uzun.py"
Cohesion: 0.09
Nodes (45): ag_firlatma(), alev_kasirgasi(), ates_citirti(), ayak_cim(), ayak_toprak(), bp(), buhar(), buz_catlama() (+37 more)

### Community 62 - "validate.py"
Cohesion: 0.08
Nodes (24): benchmark_pair(), count_tokens(), main(), print_table(), count_bullets(), extract_code_blocks(), extract_fenced_spans(), extract_headings() (+16 more)

### Community 63 - "sets_oncesi_b3uzun.js"
Cohesion: 0.10
Nodes (26): BOZKUL_P, DAMLU_P, drawFlame(), drawKozi(), flame(), KOZI_AK, KOZI_ALEV, KOZI_KIZGIN (+18 more)

### Community 64 - "compress.py"
Cohesion: 0.13
Nodes (12): AnthropicSdkUnavailable, call_anthropic_sdk(), call_claude(), call_claude_cli(), call_codex_cli(), call_openai_compat(), call_opencode_cli(), configured_model() (+4 more)

### Community 65 - "caveman-compress/README.md"
Cohesion: 0.08
Nodes (22): Before / After, Benchmarks, How It Work, <img src="../../docs/assets/dancing-rock.svg" width="20" height="20" alt="rock"/> Caveman (421 tokens), Install, Original (827 tokens), Part of Caveman, Provider / model (+14 more)

### Community 66 - "Rules"
Cohesion: 0.09
Nodes (20): caveman, Example output, How to invoke, See also, What it does, 1. Answer first, 2. Kill ceremony, 3. Short word (+12 more)

### Community 67 - "cli.py"
Cohesion: 0.20
Nodes (7): main(), backup_dir_for(), compress_file(), is_sensitive_path(), legacy_backup_dir_for(), lock_path_for(), _state_base_dir()

### Community 68 - "_compress_file_locked"
Cohesion: 0.12
Nodes (9): build_compress_prompt(), build_fix_prompt(), _compress_file_locked(), find_credential(), _is_smaller_than_body(), mask_code_blocks(), read_source(), restore_code_blocks() (+1 more)

### Community 69 - "detect.py"
Cohesion: 0.18
Nodes (6): detect_file_type(), _is_code_line(), is_generated(), _is_json_content(), _is_yaml_content(), should_compress()

### Community 70 - "cavecrew/SKILL.md"
Cohesion: 0.13
Nodes (13): cavecrew, Example chaining, How to invoke, Model overrides, See also, What it does, Auto-clarity (inherited), Chaining patterns (+5 more)

### Community 71 - "sweep_noise"
Cohesion: 0.15
Nodes (14): ates_puskurme(), buz_donma(), guc_biriktirme(), saldiri_firlatma(), crackle(), sweep_noise(), ates_puskurme(), buz_donma() (+6 more)

### Community 72 - "Caveman Help"
Cohesion: 0.14
Nodes (12): caveman-help, Example output, How to invoke, See also, What it does, Caveman Help, Configure Default Mode, Deactivate (+4 more)

### Community 73 - "dublaj.py"
Cohesion: 0.36
Nodes (4): main(), olc(), robotik(), son()

### Community 74 - "Rules"
Cohesion: 0.15
Nodes (12): 1. Classical register, 2. Particles carry structure, 3. Each fact once, 4. Payload in original script, 5. Tool runs, 6. Never perform, Floor, megacave (+4 more)

### Community 75 - "Rules"
Cohesion: 0.15
Nodes (12): 1. Fragments, 2. One word when one word is enough, 3. Each fact once, 4. Cut conjunctions only when order survives, 5. Tool runs, 6. Never perform, Floor, Persistence (+4 more)

### Community 76 - "Caveman Compress"
Cohesion: 0.17
Nodes (11): Boundaries, Caveman Compress, Compress, Compression Rules, Pattern, Preserve EXACTLY (never modify), Preserve Structure, Process (+3 more)

### Community 77 - "caveman-explore/tests/skill-file.test.mjs"
Cohesion: 0.23
Nodes (3): md, skillFile, skill

### Community 78 - "caveman-commit"
Cohesion: 0.18
Nodes (9): caveman-commit, Example output, How to invoke, See also, What it does, Auto-Clarity, Boundaries, Examples (+1 more)

### Community 79 - "caveman-review"
Cohesion: 0.18
Nodes (9): caveman-review, Example output, How to invoke, See also, What it does, Auto-Clarity, Boundaries, Examples (+1 more)

### Community 80 - "file_lock"
Cohesion: 0.20
Nodes (4): file_lock(), LockTimeoutError, _try_lock_nonblocking(), _unlock()

### Community 81 - "caveman-explore/package.json"
Cohesion: 0.20
Nodes (9): description, files, license, name, private, scripts, test, type (+1 more)

### Community 82 - "caveman-learn/package.json"
Cohesion: 0.20
Nodes (9): description, files, license, name, private, scripts, test, type (+1 more)

### Community 83 - "_body_candidate_error"
Cohesion: 0.25
Nodes (4): _body_candidate_error(), first_nonblank_line(), _frontmatter_block_count(), _thematic_break_count()

### Community 84 - "Review Caveman evidence"
Cohesion: 0.25
Nodes (7): Hard rules, Review Caveman evidence, Step 1 — Load context, Step 2 — Establish baseline, Step 3 — Test the leading explanation with traces, Step 4 — Inspect representative traces, Step 5 — Report

### Community 85 - "Manage eval-gated experiments"
Cohesion: 0.25
Nodes (7): Manage eval-gated experiments, Non-negotiable gates, Step 1 — Load project and experiment, Step 2 — Evaluate evidence, Step 3 — Propose one action, Step 4 — Block unsafe execution, Step 5 — Re-read after external operator action

### Community 86 - "caveman-setup/SKILL.md"
Cohesion: 0.25
Nodes (7): Failure templates (use verbatim, filled in — never soften), Rules (non-negotiable), Step 1 — Find every live LLM callsite, Step 2 — Pick the app slug, Step 3 — Wire each callsite, Step 4 — Verify with one real request, Step 5 — Report

### Community 87 - "Bölüm 3 "İlk Ahit" — Genişletme Önerisi (5 dk → ~15 dk)"
Cohesion: 0.25
Nodes (7): Bölüm 3 "İlk Ahit" — Genişletme Önerisi (5 dk → ~15 dk), Esin ve telif sınırı, Seri standardına uyum, Yeni sahne akışı, Örnek yeni replikler (taslak), Üretim maliyeti (dürüst tahmin, ücretsiz hat), Üç tema ve TÜRKEMON karşılığı

### Community 88 - "write_bytes_atomic"
Cohesion: 0.33
Nodes (3): write_bytes_atomic(), _write_target(), write_text_atomic()

### Community 89 - "Caveman Licensing"
Cohesion: 0.29
Nodes (6): Canonical Files, Caveman Licensing, Contributions, Third-party code, Trademarks, What changed in 3.0.0

### Community 90 - "Evaluate an optimization observation"
Cohesion: 0.29
Nodes (6): 1. Read the exact observations, 2. Ask the operator to choose, 3. Design a candidate and paired eval, 4. Apply only the approved candidate, 5. Report observations, not savings, Evaluate an optimization observation

### Community 91 - "caveman-stats"
Cohesion: 0.29
Nodes (5): caveman-stats, Example output, How to invoke, See also, What it does

### Community 92 - "TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi"
Cohesion: 0.29
Nodes (6): Açıklama, Başlık, Etiketler (virgülle — 500 karakter sınırının altında), Kapak (küçük resim) metni, Not, TÜRKEMON — Bölüm 3: İlk Ahit — YouTube paketi

### Community 93 - "caveman-discover/SKILL.md"
Cohesion: 0.33
Nodes (5): Step 1 — Inventory the workflows, Step 2 — Name them, Step 3 — Propose, then apply, Step 4 — Verify, Step 5 — Report

### Community 94 - "caveman-learn skill"
Cohesion: 0.40
Nodes (4): caveman-learn skill, Honesty, Install, What it does

### Community 95 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 96 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 97 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 98 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 99 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 100 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 101 - "subprocess"
Cohesion: 0.24
Nodes (6): dur(), kur(), dosya(), miks(), yankı(), yukle()

### Community 115 - "TÜRKEMON – BÖLÜM 4: SARI GÖZLERİN PEŞİNDE — Senaryo"
Cohesion: 0.08
Nodes (23): Sahne 0 — Soğuk Açılış — Gece Pınarı, Sahne 10 — Kart — Üç Yıl Önce, Sahne 11 — Anı — Camcı Tezgâhı, Sahne 12 — Kart — İki Yıl Önce, Sahne 13 — Anı — Yayladaki Fırtına, Sahne 14 — Kart — İlk Ahit'ten Önce, Sahne 15 — Anı — Çarşıda Tanışma, Sahne 16 — Bugüne Dönüş (+15 more)

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `part()` connect `part` to `kid.js`, `anime.js`, `alp.js`, `taper`, `kozi.js`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `sfx_kutuphane.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0935374149659864 - nodes in this community are weakly interconnected._
- **Why does `read_source()` connect `_compress_file_locked` to `compress.py`, `cli.py`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `bolum2.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08771929824561403 - nodes in this community are weakly interconnected._
- **Why does `_write_target()` connect `write_bytes_atomic` to `compress.py`, `cli.py`, `_compress_file_locked`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `bolum1_render.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0517120894479385 - nodes in this community are weakly interconnected._
- **Should `karakterler.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13140096618357489 - nodes in this community are weakly interconnected._