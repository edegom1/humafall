# Akış düzeltme raporu (v2 → v2 düzenli)

Yeni ses ÜRETİLMEDİ. Ediz/Ege/Tuğ ses kimlikleri, referanslar ve tonlar aynı. Orijinaller `yedek/v2_orijinal_20261205/` (salt okunur) ve `cikti/onceki/` içinde; düzenlenmişler ayrı yerde: `kutuphane/diyalog_duzenli/`, `cikti/duzenli/`.

## Tanı: sorun nereden geliyor?
| Belirti | Kaynak | Kanıt |
|---|---|---|
| Cümleler/gruplar arası uzun bekleme | **Birleştirme (benim v2 hattım)** | Gruplar arasına sabit 0.09–0.42 sn eklemiştim; atempo bunu yalnızca %8–14 kısalttı. Bazı satırlarda 0.5–0.95 sn boşluk (ör. `tug_meydan` 0.95, `ediz_sefkat` 0.69). Paketlerde satırlar arası 0.9 sn, sahnede elle konmuş 1–3.5 sn boşluklar |
| Yapay "ölü" sessizlik | **Birleştirme** | Dijital sıfır (np.zeros) oranı %3–18 (`tug_isteksiz_kabul` %18) |
| Kopuk/heceli okuma | **Üretim (Chatterbox)** ağırlıklı; birleştirme tıklamaları katkı yapabilir | 22 satırda toplam 36 "kelime içi" boşluk adayı. Ancak Türkçede ünsüz kapanmaları (k,t,p,ç; 50–90 ms) da kelime içi sessizlik gibi görünür; ayırt etmek zor |
| Yavaş/ağır akış | **Üretim** | Ünlü/sn çoğu satırda 2.3–4.4 (doğal konuşma ≈ 4.5–6). `ediz_heyecan` 2.3 |
| Son işlem (EQ, sıkıştırma, atempo, loudnorm) | Ana neden değil | Boşluk üretmiyor; atempo ağız hızını %8–14 artırmıştı |

## Uygulanan düzenlemeler (`tools/akis_duzelt.py`)
1. Kelime ARASI sessizlik: ≤0.10 sn dokunulmaz; 0.10–0.30 → 0.10–0.18; >0.30 → en çok 0.26 sn.
2. Kelime İÇİ sessizlik: ≤0.10 sn **dokunulmaz** (ünsüz kapanması korunur), daha uzun kopmalar ≤0.12 sn. (İlk denememde 25 ms'ye indirmiştim; "yaptın→yapsın", "burada→Bora'dayım" gibi bozulmalar yaptı, geri aldım.)
3. Tüm kesim noktalarında 12 ms eş güç çapraz geçiş (tıklama/kesilme yok).
4. Dijital sıfır yerine −62 dBFS pembe oda tınısı (ölü sessizlik ≈ %1'e indi).
5. Araya eklenmiş nefes sesleri −5 dB.
6. Baş 25 ms / son 80 ms + kısa fade.
7. Yalnızca yavaş okunan satırlara hafif tempo (Ediz/Tuğ en çok ×1.06, Ege ×1.03; pitch korunur); fısıltı satırlarına tempo uygulanmadı.
8. Sahne zamanlaması repliklerin gerçek sürelerinden hesaplanıyor (`tools/sahne_kur.py`): tepki aralığı 0.08–0.30 sn, bölmeler eksi ofset. Paket aralığı 0.9 → 0.55 sn.

## Sonuçlar
- Toplam replik süresi 94.9 → ≈ 81 sn; dört dosya: Ediz 26.0→21.0, Ege 31.7→27.7, Tuğ 25.2→18.8, sahne 58.0→50.1 sn.
- Dijital sıfır sessizlik %3–18 → ≈ %1.
- Kopuk heceler: yalnızca üretim kaynaklı olanlar **tam çözülemez**; birleştirme kaynaklı kısım giderildi. Kelime içi aday sayısı 36 → ~41 çıktı çünkü ünsüz kapanmalarını bilerek korudum; bu sayı gerçek hata ölçüsü değil.
- Whisper doğruluğu: ortalama WER 0.20 → 0.27 (ilk sürüm), işlem işlem denemede 0.25 → 0.28; fark 4–6 kelimelik satırlarda tek kelime. Tek tek işlemlerin hiçbiri belirgin kötüleştirmedi; bu ölçüm bu kısa satırlarda dalgalanıyor. **Telaffuz kararı kulakla verilmeli.**

## Yapılamayanlar (dürüst)
- Chatterbox'ın kendi ürettiği hece kopukluğunu/yapay vurgusunu yeniden üretmeden gideremem; bunun için yeni üretim gerekir ve onayını bekliyorum.
- Fısıltı satırları yapay fısıltı olduğu için işlem sınırlı.

## v3 – hedefli yeniden üretim (7 şüpheli replik)
Whisper kontrolü (v3 aracındaki bir hata yüzünden başta boş dönüyordu; düzeltildi) ile 7 replik v2-önce / v2-düzenli / v3-yeni karşılaştırıldı (`rapor/v3_karsilastirma.json`).
- **v3 net daha iyi:** `ege_panik` (WER 0.50→0.00), `s01` (0.80/1.00→0.40) → karma sete alındı (`kutuphane/diyalog_v3_karma`, düzenli: `diyalog_v3_duzenli`).
- **Eşit:** ege_utanc, tug_isteksiz_kabul, s07 → v2-düzenli kalır.
- **v3 daha kötü:** ediz_heyecan ("Pashardık", çok hızlı), tug_meydan (kelime yutulmuş) → v3 kullanılmadı.
- Sahne: `cikti/v3/v3_sahne_3_karakter_duzenli.mp3` (48.9 sn). Hiçbir orijinal dosya değiştirilmedi.
- Not: Whisper yalnızca anlaşılırlığı ölçer; doğallığa kulak karar verir.

### v3 güncelleme
- Aday seçim formülündeki hız hedefi (5.2→3.2 ünlü/sn) düzeltildi; hızlı/kelime yutan aday artık kazanmıyor.
- `tug_meydan` yeniden üretildi: Whisper tam metni okudu, uzun boşluk 0, 4.4→3.3 sn. Karma sete alındı (ege_panik, s01, tug_meydan). `ediz_heyecan` iyileşmediği için v2-düzenli kaldı.
