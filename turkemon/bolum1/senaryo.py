#!/usr/bin/env python3
"""TÜRKEMON Bölüm 1 'İlk Türkemonum!' — v2 senaryo (hook'lu, tekrar izlenebilir). Çıktı: senaryo.md, replikler.json.
Tasarım ilkeleri: (1) soğuk açılış = bölümün en iyi 60 sn'si, yanlış anlama kurar; (2) 9. sahnede aynı an yeni anlamla geri döner (ödül);
(3) her sahnede gizli 'Karakonç'un sarı gözleri' (tekrar izleme oyunu); (4) kapanış: açık soru + izleyici görevi + sonraki bölüm vaadi; (5) süre hikâyenin ihtiyacı kadar (~15 dk), dolgu yok.
Biçim: id, who, emo, text; ' | ' nefes/duraklama. Çalıştır: python3 senaryo.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); S = []
def sahne(no, ad, zaman, yer, muzik, ortam, ozet, satirlar, kamera="", gizli=""): S.append(dict(no=no, ad=ad, zaman=zaman, yer=yer, muzik=muzik, ortam=ortam, ozet=ozet, kamera=kamera, gizli=gizli, satirlar=satirlar))
sahne(0, "Soğuk Açılış — Uçurum", "00:00–01:10", "Gece, sisli uçurum kenarı; gökte çatlayan Yıldız Tuzu", "tehlike", "ruzgar_sis",
 "HOOK: Ediz uçurum kenarında, arkasında koşan Ege. Közi, gözleri parlayarak Ediz'e doğru alev topuyla atılır; Ediz 'Közi, yapma!' diye bağırır. Gökte kristal çatlar, ekran beyaza döner. Yazı: 'Bundan 24 saat önce...'",
 [("s00_ediz1", "ediz", "korku", "Közi, | dur! | Beni tanımıyor musun?"),
  ("s00_ege1", "ege", "panik", "Ediz, | gözleri değişti! | Sana saldıracak!"),
  ("s00_ediz2", "ediz", "kararli", "Hayır. | O bana asla zarar vermez."),
  ("s00_ediz3", "ediz", "korku", "Közi! | Lütfen!")],
 "İlk kare doğrudan aksiyon (başlık yok); Közi'nin atılışı ağır çekim, son karede beyaz patlama", "Karanlıkta sarı iki göz")
sahne(1, "Başlık", "01:10–01:30", "Başlık kartı", "macera", "-", "Közi'nin kuyruk kıvılcımından 'TÜRKEMON' yazısı oluşur; kısa müzik motifi (Türkemon motifi).", [], "Logo animasyonu, 8 saniye", "")
sahne(2, "Sabah Telaşı", "01:30–03:00", "Kızılova köyü, Ediz'in evi", "macera", "kus_sabah",
 "Ediz geç uyanır; bugün 11. yaş günü: Boncuk Taş töreni. Nine kahvaltıya çağırır, Ege poğaçayla pencereden girer. Duvarda Ediz'in 'ilk Türkemonum' çizimi.",
 [("s02_ediz1", "ediz", "heyecan", "Aaa! | Geç kaldım, geç kaldım! | Bugün tören var!"),
  ("s02_nine1", "nine", "sakin", "Önce kahvaltı, sonra tören. | Aç karnına Türkemon olmaz."),
  ("s02_ege1", "ege", "komik", "Ediz! | Sıcak poğaça getirdim! | Heyecan poğaçayla geçer."),
  ("s02_ediz2", "ediz", "mutlu", "Ege, sen hiç mi heyecanlanmıyorsun?"),
  ("s02_ege2", "ege", "komik", "Ben heyecanlanınca acıkıyorum. | O yüzden sürekli heyecanlıyım.")],
 "Yatak odasından mutfağa tek takip planı", "Pencere dışında sarı göz parıltısı (1 kare)")
sahne(3, "Meydan ve Tuğ", "03:00–04:30", "Köy meydanı", "komik", "koy_kalabalik",
 "Çocuklar Türkemonlarını gösterir; Tuğ, Bozkul'uyla gösteriş yapar ve Ediz'e meydan okur. Ege araya girip işi komikleştirir.",
 [("s03_ege1", "ege", "saskin", "Şuna bak, | Damlu su fışkırtıyor! | Keşke benim de olsa."),
  ("s03_tug1", "tug", "iddiali", "Bakın kim gelmiş. | Ediz, Boncuk Taşını bulabildin mi?"),
  ("s03_ediz1", "ediz", "kararli", "Tuğ! | Bugün benim günüm. | Göreceksin."),
  ("s03_tug2", "tug", "ciddi", "Bunu bekliyordum. | Şanslısın."),
  ("s03_ege2", "ege", "komik", "Şans demişken, | benim poğaçam hâlâ sıcak.")],
 "Meydan geniş plan; Tuğ girişi düşük açı", "Çınar dalında sarı göz")
sahne(4, "Boncuk Taş Töreni", "04:30–06:30", "Köy çınarı", "gizem", "ruzgar",
 "Kutlu Hoca ahdi anlatır; çocuklara taş verilir. Ediz'in taşı titrer ve ışık kuzeye doğru uzanır. Hoca bir an donar, sonra 'ışığı takip et' der.",
 [("s04_kutlu1", "kutlu", "sakin", "Çocuklar, | Anadiyar'da herkesin bir dostu vardır. | Taş sizi, dostunuza çağırır."),
  ("s04_ege1", "ege", "saskin", "Benimki mavi! | Ay ay ay, | taşım parlıyor!"),
  ("s04_tug1", "tug", "ciddi", "Benimkini zaten biliyordum."),
  ("s04_ediz1", "ediz", "saskin", "Benim taşım... | neden böyle sallanıyor?"),
  ("s04_kutlu2", "kutlu", "endise", "Ediz... | Bu taş başka bir yerden çağrılıyor. | Işığı takip et. | Ama dikkatli ol.")],
 "Çınar altı dairesel; taş yakın plan, ışık yansıması", "Taşın içinde bir an Közi'nin silueti")
sahne(5, "Işığı Takip", "06:30–07:45", "Bozkır kıyısı, kayalık yol", "macera", "bozkir_ruzgar",
 "Ediz ışığı izler, Ege çantasıyla peşinden gelir. Yanık izleri ve çalılar; ilk işaretler.",
 [("s05_ege1", "ege", "endise", "Ediz, | geri dönelim mi? | Bu yer biraz ürkütücü."),
  ("s05_ediz1", "ediz", "kararli", "Taş burayı gösteriyor. | Yarım kalmayacağım."),
  ("s05_ege2", "ege", "komik", "Çantamda ekmek var. | Gerekirse korkak ama tok olalım."),
  ("s05_ediz2", "ediz", "saskin", "Bak! | Yerde yanık izleri var.")],
 "İzleme planı", "Kaya arkasında sarı göz")
sahne(6, "Közi!", "07:45–09:45", "Kayalar arası, mağara girişi", "komik", "mağara",
 "Çalıların arasında kuyruk ucu köz parlayan yavru tilki sıkışmış. Ediz yardım eder; Közi önce kaçar, sonra döner. Taş ikisini ışıkla sarar. Ediz ona isim koyar.",
 [("s06_ediz1", "ediz", "saskin", "Şşş... | Korkma. | Sana zarar vermeyeceğim."),
  ("s06_ege1", "ege", "panik", "Ediz, | kuyruğu yanıyor! | Su getireyim mi?"),
  ("s06_ediz2", "ediz", "komik", "Yanmıyor ki, | bu onun kuyruğu. | Köz gibi parlıyor."),
  ("s06_ediz3", "ediz", "sefkat", "Adın ne senin? | Bilmiyorum ama... | sana Közi diyeceğim."),
  ("s06_ege2", "ege", "saskin", "Ediz! | Taşın parlıyor, | ona doğru!")],
 "Közi göz hizasında; yaklaşım el planı", "Mağara tavanında sarı göz")
sahne(7, "İlk Gün Dostluğu", "09:45–11:15", "Dere kenarı, gün batımı", "duygusal", "dere",
 "Közi'nin ilk poğaçası, kıvılcım kontrolü dersi. Ediz'in çağrı sözü doğar: 'Közlük!' (Közi'nin kuyruğu o kelimeyle parlar). Dostluk bağı.",
 [("s07_ege1", "ege", "mutlu", "Bak, | poğaçayı kokladı! | O artık bizden."),
  ("s07_ediz1", "ediz", "sefkat", "Yavaş yavaş, Közi. | Kıvılcımı içinden çıkar, | dışarı değil."),
  ("s07_ediz2", "ediz", "mutlu", "Yaptın! | Küçücük bir kıvılcım! | Aferin bana, ay yani sana!"),
  ("s07_ediz3", "ediz", "heyecan", "Bir isim lazım, bir çağrı! | Közlük! | Evet, Közlük!")],
 "Gün batımı arka ışığı; Közi'nin kuyruğu ışık kaynağı", "Dere aynasında sarı göz yansıması")
sahne(8, "Sis Çöküyor", "11:15–12:30", "Bozkır, akşam", "tehlike", "ruzgar_sis",
 "Sis çöker; gölge Yıldız Tuzu parçasını arar. Tuğ ve Bozkul yetişir. Közi'nin gözleri değişir (soğuk açılışın aynı karesi).",
 [("s08_ege1", "ege", "korku", "Ediz, | sis çöküyor. | Etraf kapanıyor."),
  ("s08_tug1", "tug", "ciddi", "Geri çekilin. | Bu gölgeler köylü değil."),
  ("s08_ediz1", "ediz", "kararli", "Közi, | arkamdayım. | Seni bırakmam.")],
 "Sis perdesi, düşük açı", "Sis içinde sarı çift göz (ilk kez net)")
sahne(9, "Gerçek Saldırı — Hook Ödülü", "12:30–14:15", "Uçurum kenarı (soğuk açılışla aynı yer)", "mucadele", "ruzgar",
 "Soğuk açılıştaki an tekrarlanır ama bu kez geniş planda: Közi'nin alev topu Ediz'e değil, Ediz'in arkasından atlayan gölgeye gidiyor. Közi onu korumuş. Tuğ'un Bozkul'u buzla destek verir; gölge geri çekilir. Ediz: 'Sana güvenmiştim.'",
 [("s09_ediz1", "ediz", "kararli", "Közi, | Kıvılcım Dansı! | Bütün kalbinle!"),
  ("s09_tug1", "tug", "ciddi", "Bozkul, | Kırağı Ulumu."),
  ("s09_ege1", "ege", "heyecan", "Başardılar! | Ediz, | başardık!"),
  ("s09_ediz2", "ediz", "sefkat", "Sana güvenmiştim, Közi. | Hiç şüphem yoktu."),
  ("s09_tug2", "tug", "iddiali", "Fena değildi. | Bir dahaki sefere | yalnız kalmayacaksın.")],
 "Aynı kareler, ikinci kez: kamera bu kez geriye çekilir, gölge görünür", "Gölgenin sarı gözleri; Közi'nin gözleri kırmızı değil turuncu")
sahne(10, "Taşın Sırrı ve Kapanış", "14:15–15:30", "Köy çınarı, gece; son kare gökyüzü", "gizem", "gece_cekirge",
 "Kutlu Hoca taşın bir Yıldız Tuzu parçası olduğunu sezdirir; taş fısıldar: bir isim. Gökte ikinci kristal çatlar. Ediz izleyiciye bakıp soru sorar.",
 [("s10_kutlu1", "kutlu", "endise", "Ediz'in taşı... | Yıldız Tuzlarından biriydi. | Bunu kimse bilmemeliydi."),
  ("s10_ediz1", "ediz", "kararli", "Közi'yle birlikte | hepsini öğreneceğim."),
  ("s10_nine1", "nine", "sakin", "Önce uyu, | yarın yeni bir gün."),
  ("s10_ediz2", "ediz", "saskin", "Bu bölümde sarı gözleri kaç kez gördün? | Yorumlara yaz, | Közi'ye de söyleriz!"),
  ("s10_kutlu2", "kutlu", "ciddi", "Bir sonraki bölümde | Pınarova'nın ilk ahdi | bizi bekliyor.")],
 "Gökyüzü tilt; kapanış kartı: 'Sonraki: Pınarova'nın Sırrı'", "Sarı gözler: son kareyi bu oyun kapatır")
js = {"lines": [dict(id=i, who=w, emo=e, text=t, sahne=s["no"]) for s in S for (i, w, e, t) in s["satirlar"]]}
json.dump(js, open(D + "/replikler.json", "w"), ensure_ascii=False, indent=1)
md = ["# TÜRKEMON – BÖLÜM 1: İLK TÜRKEMONUM! — Senaryo v2 (hook'lu)\n", "16:9, 1920x1080, 24 fps, Türkçe dublaj. Hedef ~15 dk (süre hikâyenin ihtiyacı kadar; dolgu yok).\n",
      "**Tekrar izleme kancaları:** (1) Soğuk açılış yanlış anlama kurar, 9. sahne aynı anı yeni anlamla gösterir. (2) Her sahnede Karakonç'un sarı gözleri gizli. (3) 'Közlük!' çağrı sözü bölümden bölüme taşınır.\n**CTA:** Kapanışta izleyici görevi ('sarı gözleri kaç kez gördün?') + sonraki bölüm vaadi ('Pınarova'nın Sırrı') + açık gizem (taşın sırrı).\n"]
for s in S:
    md.append(f"## Sahne {s['no']} — {s['ad']} ({s['zaman']})\n- **Yer:** {s['yer']}\n- **Müzik:** {s['muzik']} • **Ortam:** {s['ortam']}\n- **Kamera:** {s['kamera']}\n- **Gizli ayrıntı:** {s['gizli']}\n- **Özet:** {s['ozet']}\n")
    for (i, w, e, t) in s["satirlar"]: md.append(f"  - **{w.upper()}** ({e}): {t.replace(' | ', ' — ')}")
    md.append("")
open(D + "/senaryo.md", "w", encoding="utf-8").write("\n".join(md)); print(len(js["lines"]), "replik,", len(S), "sahne")
