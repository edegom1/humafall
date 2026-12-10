#!/usr/bin/env python3
"""TÜRKEMON Bölüm 3 'İlk Ahit' — senaryo. Çıktı: senaryo.md, replikler.json. Çalıştır: python3 senaryo.py
Seri standardı (STANDART.md): (1) ilk 3-5 sn HOOK bölümün gerçek olayından (Tuğ karşı takımda), (2) ihanete önceden küçük ipuçları,
(3) final + cliffhanger + karaktere özgü CTA + yorum sorusu + sonraki bölüm tanıtımı + 'her cumartesi ve pazar 11:00'.
Bölüm 2'nin vaadi: 'Bir sonraki bölümde ilk Ahit.' → İlk Ahit, beşer kişilik takım turnuvasıdır.
Takımlar (5+5): KÖZPINAR: Ediz/Közi, Ege/Damlu, Deha/Nazarcık, Karan/Kangalaş, Alya/Çakır — AYAZ: Tuğ/Bozkul, Mira/Leyla, Pars/Kıvrım, Baran/Bacalı, Liva/Lalen.
Tuğ'un gerçek nedeni AÇIKLANMAZ: mor mühürlü not, kararan taş, tribündeki sarı gözler (1-2. bölümlerdeki gizli sarı gözlerin sahibi) → Bölüm 4'e taşınır.
Biçim: id, who, emo, text; ' | ' nefes (üretimde silinir, tek akışta okunur)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); S = []
def sahne(no, ad, yer, muzik, ortam, ozet, satirlar, kamera="", gizli=""): S.append(dict(no=no, ad=ad, yer=yer, muzik=muzik, ortam=ortam, ozet=ozet, kamera=kamera, gizli=gizli, satirlar=satirlar))
sahne(0, "Soğuk Açılış — Karşı Tarafta", "Pınarova Ahit Arenası, gündüz; tribünler dolu", "tehlike", "kalabalik",
 "HOOK (0-5 sn): Arena kapısı açılır; karşı takımın en önünde Tuğ durur, boynunda Ayaz Takımı'nın buz mavisi bandı. Ediz donup kalır. Bozkul'un buz dalgası Közi'ye doğru gelir; kare donar: 'Bir gün önce...'",
 [("b3s00_ediz1", "ediz", "saskin", "Tuğ? | Neden onların tarafındasın?"),
  ("b3s00_tug1", "tug", "ciddi", "Üzgünüm, Ediz. | Bu sefer kazanmam lazım."),
  ("b3s00_ege1", "ege", "korku", "Ediz, dikkat! | Buz geliyor!")],
 "İlk kare doğrudan Tuğ'un yüzü; ters açı Ediz; buz dalgası kameraya; donma + beyaz geçiş", "Tribünde sarı iki göz")
sahne(1, "Başlık", "Logo kartı (kısa)", "macera", "-", "Kısa logo: 3 sn.", [], "Logo, 3 sn", "")
sahne(2, "Ahit Sabahı", "Pınarova meydanı, sabah; büyük ilan panosu", "macera", "kalabalik",
 "Ayla Usta kuralı açıklar: İlk Ahit takım turnuvasıdır, her takım beş kişi. Ediz, Ege ve Tuğ üç kişidir. İPUCU 1: Tuğ mor mühürlü bir not okur, saklar; taşı bir an kararır.",
 [("b3s02_ayla1", "ayla", "mutlu", "Günaydın çocuklar! | İlk Ahit bugün başlıyor."),
  ("b3s02_ayla2", "ayla", "ciddi", "Ama kural değişti. | Bu yıl Ahit bir takım turnuvası. | Her takım beş kişi."),
  ("b3s02_ediz1", "ediz", "saskin", "Beş kişi mi? | Biz sadece üç kişiyiz!"),
  ("b3s02_ege1", "ege", "komik", "Damlu'yu da sayarsak... | yine üç kişiyiz."),
  ("b3s02_ediz2", "ediz", "kararli", "Tuğ, | iki kişi daha bulursak | tamamız, değil mi?"),
  ("b3s02_tug1", "tug", "fisilti", "Hı? | Evet... | tabii."),
  ("b3s02_ege2", "ege", "merak", "Tuğ, | elindeki o mor kâğıt ne?"),
  ("b3s02_tug2", "tug", "ciddi", "Hiçbir şey. | Hadi, takım arkadaşı bulalım.")],
 "Pano önünde orta plan; Tuğ'un notu ve kararan taşı yakın plan (2 kare)", "Panonun arkasında sarı göz")
sahne(3, "Takım Kuruluyor", "Pınarova çarşısı, sabah", "komik", "kalabalik",
 "Deha (zeki, stratejik; Nazarcık) ve Karan (cesur, güçlü, komik ve duygusal; Kangalaş) katılır. Takımın adı Közpınar olur. İPUCU 2: Tuğ kayıt kâğıdını kendisi götürmek ister, kimsenin gözüne bakmaz.",
 [("b3s03_deha1", "deha", "ciddi", "Takım mı arıyorsunuz? | Hesapladım. | Ateş ve suyla dengelisiniz."),
  ("b3s03_deha2", "deha", "ciddi", "Ama havadan gelen saldırıya | açıksınız. | Nazarcık ışıkla bunu kapatır."),
  ("b3s03_karan1", "karan", "heyecan", "Ben de varım! | Kangalaş'la | en sağlam siperi biz kurarız!"),
  ("b3s03_karan2", "karan", "utanc", "Takım mı oluyoruz şimdi? | Ağlamıyorum, | gözüme toz kaçtı."),
  ("b3s03_ege3", "ege", "komik", "Takımın adı | Poğaça olsun!"),
  ("b3s03_ediz3", "ediz", "mutlu", "Közi ateş, | Damlu pınar... | Közpınar Takımı!"),
  ("b3s03_tug3", "tug", "ciddi", "Kayıt kâğıdını | ben götürürüm. | Siz burada bekleyin.")],
 "Çarşı geniş plan; her yeni üye kısa giriş pozu; Tuğ kâğıtla uzaklaşırken arkadan plan", "Tente gölgesinde sarı göz")
sahne(4, "İhanet", "Arena kayıt panosu, öğle", "tehlike", "kalabalik",
 "Panoda Tuğ'un adı Ayaz Takımı'nın listesindedir. Közpınar dört kişi kalır; turnuvadan elenme tehlikesi. Ediz ve Ege'nin gerçekçi hayal kırıklığı; Tuğ nedenini söylemez.",
 [("b3s04_ege4", "ege", "saskin", "Ediz... | Tuğ'un adı | Ayaz Takımı'nda yazıyor."),
  ("b3s04_mira1", "mira", "iddiali", "Doğru okudun. | Tuğ artık bizimle."),
  ("b3s04_ediz4", "ediz", "korku", "Tuğ! | Bu doğru mu? | Sen bizimleydin!"),
  ("b3s04_tug4", "tug", "ciddi", "Sormayın. | Lütfen... | sadece sormayın."),
  ("b3s04_ege5", "ege", "utanc", "Birlikte yürüdük, | birlikte pınarı kurtardık. | Bu mu yani?"),
  ("b3s04_mira2", "mira", "iddiali", "Dört kişiyle | turnuvaya giremezsiniz. | Görüşürüz, Közpınar."),
  ("b3s04_karan3", "karan", "korku", "Dört kişiyiz... | Elendik mi şimdi?")],
 "Pano yakın plan, isim kayar; Ediz-Tuğ ters açılar; Tuğ arkasını döner", "Panonun tepesinde sarı göz")
sahne(5, "Beşinci Kişi", "Arena kapısı", "macera", "kalabalik",
 "Alya ve şimşek şahini Çakır gelir; özgüvenli ve kararlı. Takım beş olur. Deha onu stratejiye bağlar.",
 [("b3s05_alya1", "alya", "iddiali", "Beşinci kişi mi lazım? | İşte geldim."),
  ("b3s05_alya2", "alya", "kararli", "Ben Alya, | bu da Çakır. | Hızlıyız ve kaybetmeyi sevmeyiz."),
  ("b3s05_deha3", "deha", "heyecan", "Bir şimşek şahini! | Hava açığımız kapandı!"),
  ("b3s05_ediz5", "ediz", "kararli", "Hoş geldin, Alya. | Közpınar tamam!"),
  ("b3s05_ayla3", "ayla", "mutlu", "Takımlar beşer kişi. | İlk Ahit başlasın!")],
 "Alya kapıdan siluet girişi, Çakır omzuna konar; kahramanlık açısı", "Kapı kemerinde sarı göz")
sahne(6, "Arena — Takımlar", "Ahit Arenası, tribünler, bayraklar", "mucadele", "kalabalik",
 "Seyirci uğultusu. Takımlar karşılıklı dizilir. Ayla kuralları söyler: üç düello, iki galibiyet alan kazanır. Her takım kendini tanıtır.",
 [("b3s06_ayla4", "ayla", "heyecan", "Sağımda Ayaz Takımı! | Solumda Közpınar! | Üç düello, iki galibiyet!"),
  ("b3s06_pars1", "pars", "iddiali", "Kıvrım'ın lavı | sizi pişirir!"),
  ("b3s06_liva1", "liva", "komik", "Lalen'in çiçek tozu | gözünüzü kamaştırır, hi hi!"),
  ("b3s06_baran1", "baran", "ciddi", "Bacalı. | Kaya gibi."),
  ("b3s06_karan4", "karan", "heyecan", "Kangalaş'ın siperi | kayadan da sağlam!"),
  ("b3s06_alya3", "alya", "iddiali", "Konuşmayı bırakın. | Sahada görelim.")],
 "Tribün geniş plan, bayraklar; iki takım karşılıklı yatay pan", "Tribün üst sırasında sarı göz")
sahne(7, "Birinci Düello — Lav ve Siper", "Arena", "mucadele", "kalabalik",
 "Karan+Kangalaş ve Ege+Damlu, Pars+Kıvrım ile Baran+Bacalı'ya karşı. Deha'nın planı: Kangalaş siper kurar, Damlu lavı soğutur; buhar perdesinde Kangalaş delip geçer. Közpınar 1-0.",
 [("b3s07_pars2", "pars", "savas", "Kıvrım, | Lav Tüküren!"),
  ("b3s07_karan5", "karan", "savas", "Kangalaş, | Toprak Siper!"),
  ("b3s07_deha4", "deha", "heyecan", "Ege, şimdi! | Lavı suyla soğut!"),
  ("b3s07_ege6", "ege", "heyecan", "Damlu, | Damla Şakır!"),
  ("b3s07_baran2", "baran", "saskin", "Buhar... | hiçbir şey göremiyorum."),
  ("b3s07_karan6", "karan", "heyecan", "Kangalaş, | Bekçi Havlaması! | Hücum!"),
  ("b3s07_ayla5", "ayla", "heyecan", "Birinci düello | Közpınar'ın!")],
 "Lav yaklaşırken alçak açı; siper yükselir; buhar beyaz perde; hücum hızlı takip", "Buharın içinde sarı göz")
sahne(8, "İkinci Düello — Gökyüzü", "Arena üstü gökyüzü", "mucadele", "ruzgar",
 "Alya+Çakır, Mira+Leyla'ya karşı. Alya'nın beklenmedik hamlesi: rüzgârın içine dalış. Mira rüzgârı ters çevirir; Çakır yere düşer. 1-1. Alya yenilgiyi dik kabul eder.",
 [("b3s08_mira3", "mira", "iddiali", "Leyla, | Göç Rüzgârı!"),
  ("b3s08_alya4", "alya", "kararli", "Rüzgâra karşı değil, | rüzgârın içinden! | Çakır, Çakım Dalışı!"),
  ("b3s08_deha5", "deha", "saskin", "Bunu hesaplamamıştım. | Harika!"),
  ("b3s08_mira4", "mira", "iddiali", "Ben hesapladım. | Leyla, rüzgârı ters çevir!"),
  ("b3s08_ayla6", "ayla", "ciddi", "İkinci düello | Ayaz Takımı'nın! | Skor bir bir!"),
  ("b3s08_alya5", "alya", "kararli", "Bu turu verdik. | Ama son söz | henüz söylenmedi.")],
 "Gökyüzü dikey kadrajlar; dalışta kamera düşer; ters rüzgârda sarsıntı", "Bulutun kenarında sarı göz")
sahne(9, "Üçüncü Düello — Ediz ve Tuğ", "Arena, öğleden sonra ışığı", "tehlike", "kalabalik",
 "Belirleyici düello. Bozkul Közi'nin ayaklarını dondurur. Ediz 'Neden?' diye sorar; Tuğ cevap vermez, gözü tribüne kayar. Deha bağırır: buz eriyince su olur! Kıvılcım Dansı yere: buz erir, Bozkul kayar, Közi kazanır.",
 [("b3s09_ayla7", "ayla", "heyecan", "Son düello! | Ediz ve Tuğ!"),
  ("b3s09_tug5", "tug", "kararli", "Bozkul, | Kırağı Ulumu!"),
  ("b3s09_ediz6", "ediz", "korku", "Közi'nin ayakları dondu!"),
  ("b3s09_ediz7", "ediz", "kararli", "Tuğ, söyle bana! | Neden?"),
  ("b3s09_tug6", "tug", "fisilti", "Kazanmak zorundayım. | Onlar izliyor..."),
  ("b3s09_deha6", "deha", "heyecan", "Ediz! | Buz eriyince su olur! | Yeri ısıt!"),
  ("b3s09_ediz8", "ediz", "heyecan", "Közi, | Kıvılcım Dansı! | Yere!"),
  ("b3s09_ayla8", "ayla", "heyecan", "Bozkul kaydı! | Kazanan Ediz ve Közi! | İlk Ahit Közpınar'ın!")],
 "Ediz-Tuğ yakın çekim ters açılar; Tuğ'un bakışı tribüne; buz çatlaması; buhar; zafer geniş plan", "Tribünde sarı gözler — bu kez kısılır")
sahne(10, "Final — Sır", "Arena, gün batımı", "duygusal", "kalabalik",
 "Ediz elini uzatır; Tuğ tutmaz ama sertlik kalkar. Mor taşı kararır. Tribünde pelerinli bir gölge, sarı gözlerle döner: 'Tuğ başaramadı. Sıra bizde.' (CLIFFHANGER). Ardından CTA, yorum sorusu, sonraki bölüm tanıtımı ve yayın takvimi.",
 [("b3s10_ediz9", "ediz", "sefkat", "Tuğ, | hâlâ dostuz. | Ne olursa olsun."),
  ("b3s10_tug7", "tug", "utanc", "Bunu anlamazsın, Ediz. | Henüz değil."),
  ("b3s10_golge1", "golge", "fisilti", "Tuğ başaramadı. | Sıra bizde."),
  ("b3s10_ege7", "ege", "saskin", "Ediz! | O sarı gözler... | Her yerde gördüğümüz gözler!"),
  ("b3s10_alya6", "alya", "iddiali", "Sence Tuğ neden takım değiştirdi? | Tahminini yorumlara yaz. | Cevabı ilk sen duymak için | Türkemon'a abone ol!"),
  ("b3s10_karan7", "karan", "mutlu", "Yeni bölümler | her cumartesi ve pazar | saat on birde! | Kaçırmak yok!"),
  ("b3s10_deha7", "deha", "ciddi", "Sonraki bölümde: | sarı gözlerin peşindeyiz."),
  ("b3s10_ediz10", "ediz", "kararli", "Tuğ'u | yalnız bırakmayacağız!")],
 "Gün batımı silüetler; gölgenin sarı gözleri yakın; izleyiciye bakan CTA; 'Sonraki bölüm' tanıtım kartı + 'Her Cumartesi & Pazar 11:00'", "Son kare: tribünde sarı gözler")
js = {"lines": [dict(id=i, who=w, emo=e, text=t, sahne=s["no"]) for s in S for (i, w, e, t) in s["satirlar"]]}
json.dump(js, open(D + "/replikler.json", "w"), ensure_ascii=False, indent=1)
md = ["# TÜRKEMON – BÖLÜM 3: İLK AHİT — Senaryo\n", "16:9, 1920x1080, 24 fps, Türkçe dublaj. Süre hikâyenin ihtiyacı kadar; dolgu yok.\n",
      "**HOOK (0-5 sn):** Tuğ karşı takımda: 'Tuğ? Neden onların tarafındasın?' — bölümün gerçek olayı, 4. sahnede açıklanır, 9. sahnede düelloya döner.\n",
      "**İhanet ipuçları:** mor mühürlü not (s2), kararan mor taş (s2), kayıt kâğıdını kendisi götürmek istemesi (s3), göz teması kurmaması, 'Onlar izliyor...' (s9), tribündeki sarı gözler.\n",
      "**Takımlar:** KÖZPINAR — Ediz/Közi, Ege/Damlu, Deha/Nazarcık, Karan/Kangalaş, Alya/Çakır. AYAZ — Tuğ/Bozkul, Mira/Leyla, Pars/Kıvrım, Baran/Bacalı, Liva/Lalen.\n",
      "**Bölüm sonu yapısı:** final (Közpınar kazanır) → cliffhanger (sarı gözlü gölge: 'Sıra bizde.') → Alya'nın CTA'sı + yorum sorusu → Karan: her cumartesi ve pazar saat 11:00 → Deha+Ediz: sonraki bölüm tanıtımı.\n",
      "**Yeni karakterler:** Deha, Karan, Alya, Mira, Pars, Baran, Liva; yaratıklar Nazarcık, Kangalaş, Çakır, Leyla, Kıvrım, Lalen (Bacalı Bölüm 1'den).\n"]
for s in S:
    md.append(f"## Sahne {s['no']} — {s['ad']}\n- **Yer:** {s['yer']}\n- **Müzik:** {s['muzik']} • **Ortam:** {s['ortam']}\n- **Kamera:** {s['kamera']}\n- **Gizli ayrıntı:** {s['gizli']}\n- **Özet:** {s['ozet']}\n")
    for (i, w, e, t) in s["satirlar"]: md.append(f"  - **{w.upper()}** ({e}): {t.replace(' | ', ' — ')}")
    md.append("")
open(D + "/senaryo.md", "w", encoding="utf-8").write("\n".join(md)); print(len(js["lines"]), "replik,", len(S), "sahne")
