#!/usr/bin/env python3
"""TÜRKEMON Bölüm 2 'Pınarova'nın Sırrı' — senaryo. Çıktı: senaryo.md, replikler.json.
Bölüm 1 formülü korunur: (1) soğuk açılış yanlış anlama kurar (Ege'yi suya çeken bir canavar mı?), (2) 8. sahnede aynı an geniş planda
yeni anlamla döner (Damlu, Ege'yi ağdan kurtarmak için suya çekmiş), (3) gizli sarı gözler oyunu sürer, (4) kapanış: izleyici sorusu
(Közi mi Damlu mu?) + sonraki bölüm vaadi (İlk Ahit). Duygusal yay: Bölüm 1'de taşı mavi parlayan ama Türkemonu gelmeyen Ege dostunu bulur.
Süre hikâyenin ihtiyacı kadar; dolgu yok. Biçim: id, who, emo, text; ' | ' nefes. Çalıştır: python3 senaryo.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); S = []
def sahne(no, ad, yer, muzik, ortam, ozet, satirlar, kamera="", gizli=""): S.append(dict(no=no, ad=ad, yer=yer, muzik=muzik, ortam=ortam, ozet=ozet, kamera=kamera, gizli=gizli, satirlar=satirlar))
sahne(0, "Soğuk Açılış — Gece Pınarı", "Pınarova pınarı, gece; su kararmış, gökte çatlak kristal", "tehlike", "su",
 "HOOK: Ege pınarın kenarından kayar; sudaki mavi bir gölge onu aşağı çeker. Ediz elini uzatır, Közi suya giremez. Karanlıkta bir kahkaha. Su sıçrar, ekran beyaza döner: 'Bundan bir gün önce...'",
 [("b2s00_ediz1", "ediz", "korku", "Ege! | Tut elimi!"),
  ("b2s00_ege1", "ege", "panik", "Ediz! | Bir şey beni | aşağı çekiyor!"),
  ("b2s00_ediz2", "ediz", "panik", "Közi, | suya giremezsin! | Geri dur!"),
  ("b2s00_pusat1", "pusat", "komik", "Ha ha! | Pınarın sırrı | artık bizim!"),
  ("b2s00_ediz3", "ediz", "korku", "Egeee!")],
 "Doğrudan aksiyon; su sıçraması ve beyaz geçiş", "Kayalıkta sarı iki göz")
sahne(1, "Başlık", "Başlık kartı", "macera", "-", "Közi'nin kıvılcımları ve su damlaları 'TÜRKEMON' yazısını oluşturur.", [], "Logo, 8 sn", "")
sahne(2, "Yola Çıkış", "Kızılova, köy çınarı, sabah", "macera", "kus_sabah",
 "Nine çantayı hazırlar, Kutlu Hoca görevi verir: Pınarova'nın pınarı sönüyor, ilk Ahit orada. Ege'nin taşı hâlâ mavi yanıp sönüyor ama Türkemonu yok.",
 [("b2s02_nine1", "nine", "sakin", "Çantana kurabiye koydum. | Bir de yedek çorap."),
  ("b2s02_ediz1", "ediz", "utanc", "Nine, | herkesin önünde | çorap deme!"),
  ("b2s02_kutlu1", "kutlu", "ciddi", "Pınarova'nın pınarı | günden güne sönüyor. | Ayla Usta yardım bekliyor."),
  ("b2s02_kutlu2", "kutlu", "sakin", "İlk Ahit de orada. | Ama önce pınar, | sonra düello."),
  ("b2s02_ediz2", "ediz", "heyecan", "İlk Ahit! | Közi, duydun mu? | Yola çıkıyoruz!"),
  ("b2s02_ege1", "ege", "endise", "Benim taşım hâlâ | mavi yanıp sönüyor. | Ama Türkemonum yok."),
  ("b2s02_nine2", "nine", "sefkat", "Taş acele etmez, Ege. | Doğru dostu bekler."),
  ("b2s02_ege2", "ege", "komik", "O zaman ben de beklerken | bir kurabiye yerim.")],
 "Çınar altı; Ege'nin taşı yakın plan", "Çınarın gövdesinde sarı göz")
sahne(3, "Yolda Tuğ", "Bozkırdan kıyıya inen yol", "komik", "ruzgar",
 "Tuğ ve Bozkul yola katılır; Ahit rekabeti. Yolun sonunda deniz görünür: Ediz denizi ilk kez görür.",
 [("b2s03_tug1", "tug", "iddiali", "Pınarova'ya mı? | Ben de oraya gidiyorum."),
  ("b2s03_ediz1", "ediz", "kararli", "İlk Ahit'i | ben alacağım, Tuğ."),
  ("b2s03_tug2", "tug", "ciddi", "Sırada önce ben varım. | Bozkul acele etmez."),
  ("b2s03_ege1", "ege", "komik", "Bozkul acele etmez, | ama ben acıktım."),
  ("b2s03_tug3", "tug", "iddiali", "Sizinle mi yürüyeceğim? | Peki. | Ama yavaş kalmayın."),
  ("b2s03_ediz2", "ediz", "saskin", "Bak! | Deniz! | İlk kez deniz görüyorum!"),
  ("b2s03_ege2", "ege", "mutlu", "Ay ay ay! | Ne kadar mavi! | Taşım gibi!")],
 "Yürüyüş takip; tepede geniş plan, deniz açılır", "Kaya arkasında sarı göz")
sahne(4, "Ayla Usta", "Pınarova köyü, kurumuş çeşme başı", "gizem", "dalga",
 "Su ustası Ayla, pınarın karardığını anlatır; pınar iyileşmeden Ahit olmaz. Ege'nin taşı pınara doğru titrer.",
 [("b2s04_ayla1", "ayla", "endise", "Hoş geldiniz, çocuklar. | Ama kötü bir zamanda geldiniz."),
  ("b2s04_ayla2", "ayla", "ciddi", "Pınarımız kararıyor. | Su her gün | biraz daha azalıyor."),
  ("b2s04_ediz1", "ediz", "kararli", "Kutlu Hoca bizi gönderdi. | Yardım etmeye geldik."),
  ("b2s04_tug1", "tug", "ciddi", "Peki ya Ahit? | Ben düello için geldim."),
  ("b2s04_ayla3", "ayla", "sakin", "Pınar iyileşmeden | Ahit olmaz, Tuğ."),
  ("b2s04_ege1", "ege", "saskin", "Ediz! | Taşım pınara doğru | titriyor!"),
  ("b2s04_ayla4", "ayla", "saskin", "İlginç. | Pınar seni | çağırıyor olabilir.")],
 "Çeşme başında dairesel; Ayla girişi alçak açı", "Çeşmenin ağzında sarı göz")
sahne(5, "Sahte Satıcılar", "Pınarova sahili, pazar tezgâhı", "komik", "dalga",
 "Kılık değiştirmiş Çalkan ve Pusat 'pınar suyu' satar. Tuğ şüphelenir. Çocuklar gidince ikili planını fısıldar: bu gece pınarın dibindeki Yıldız Tuzu parçası.",
 [("b2s05_pusat1", "pusat", "komik", "Pınar suyu! | Taze pınar suyu! | Şişesi bir altın!"),
  ("b2s05_calkan1", "calkan", "komik", "Pusat, bağırma. | Kılık değiştirdik, | unuttun mu?"),
  ("b2s05_ege1", "ege", "mutlu", "Pınar suyu mu? | Bir tane alayım!"),
  ("b2s05_tug1", "tug", "ciddi", "Pınar kurumuşken | bu su nereden geldi?"),
  ("b2s05_pusat2", "pusat", "panik", "Şey... | yağmurdan! | Yani, buluttan!"),
  ("b2s05_calkan2", "calkan", "fisilti", "Bu gece pınarın dibindeki | Yıldız Tuzu parçasını alıyoruz."),
  ("b2s05_pusat3", "pusat", "fisilti", "Kurultay bize | kocaman bir ödül verecek."),
  ("b2s05_calkan3", "calkan", "komik", "Ama önce | bu çocuklardan kurtulmalıyız.")],
 "Tezgâh orta plan; çocuklar çıkınca kamera ikiliye yaklaşır", "Tezgâhın altında sarı göz")
sahne(6, "Zeytinlikte", "Zeytinlik, gün batımı", "duygusal", "cekirge",
 "Ege dostu olmadığı için üzgün. Ediz onu teselli eder, Közi Ege'ye sokulur. Tuğ pınarda ışıklar görür.",
 [("b2s06_ege1", "ege", "utanc", "Herkesin bir dostu var. | Senin Közi'n, | Tuğ'un Bozkul'u."),
  ("b2s06_ege2", "ege", "endise", "Belki benim taşım | yanlış parlıyordur."),
  ("b2s06_ediz1", "ediz", "sefkat", "Ege, | sen benim ilk dostumsun. | Közi'den bile önce."),
  ("b2s06_ediz2", "ediz", "mutlu", "Hem taşın hâlâ parlıyor. | Demek ki biri | seni bekliyor."),
  ("b2s06_ege3", "ege", "mutlu", "Közi bana sokuldu! | Sıcacık, | tıpkı poğaça gibi!"),
  ("b2s06_tug1", "tug", "ciddi", "Duygusal an bittiyse... | Pınarın orada | ışıklar var.")],
 "Gün batımı arka ışık; Közi'nin kuyruğu sıcak ışık", "Zeytin dalında sarı göz")
sahne(7, "Gece Pınarı", "Pınar, gece", "tehlike", "su",
 "Çocuklar Çalkan ve Pusat'ı pompayla pınarı boşaltırken yakalar. Çalkan ağı fırlatır; Ege'nin ayağı kayar (soğuk açılışın anı).",
 [("b2s07_ediz1", "ediz", "fisilti", "Şşş... | İki kişi var. | Sabahki satıcılar!"),
  ("b2s07_calkan1", "calkan", "iddiali", "Pompa hazır, Pusat. | Pınarı boşalt!"),
  ("b2s07_pusat1", "pusat", "komik", "Boşaltıyorum, | boşaltıyorum! | Ay, ıslandım!"),
  ("b2s07_tug1", "tug", "kararli", "Durun! | O pınar köyün!"),
  ("b2s07_calkan2", "calkan", "iddiali", "Gölge Kurultayı adına! | Ağı at, Pusat!"),
  ("b2s07_ege1", "ege", "panik", "Ediz! | Ayağım kaydı!")],
 "Kaya arkasından gözetleme; ağ atışında hızlı kesme", "Pompanın yanında sarı göz")
sahne(8, "Sudaki Dost — Hook Ödülü", "Pınar, gece; su altı", "mucadele", "su",
 "Aynı an geniş planda: ağ tam Ege'nin durduğu yere düşer; Ege'yi suya çeken, onu ağdan kurtaran su kedisi Damlu'dur. Su altında Ege'nin taşı parlar, Damlu onu seçer. Damla Şakır + Kıvılcım Dansı + Kırağı Ulumu: pompa donar, ikili kaçar.",
 [("b2s08_ege1", "ege", "saskin", "Sen... | beni ağdan mı kurtardın?"),
  ("b2s08_ege2", "ege", "mutlu", "Taşım parlıyor! | Sen benim dostumsun!"),
  ("b2s08_ediz1", "ediz", "saskin", "Ege! | Yanında bir kedi var! | Sudan bir kedi!"),
  ("b2s08_ege3", "ege", "heyecan", "Adı Damlu! | Damlu, | Damla Şakır!"),
  ("b2s08_ediz3", "ediz", "kararli", "Közi, | ateş gücü!"),
  ("b2s08_ediz4", "ediz", "heyecan", "Közi büyüdü! | Alev Kasırgası!"),
  ("b2s08_tug2", "tug", "saskin", "Bu nasıl bir güç? | Közi hepimizden güçlü!"),
  ("b2s08_tug1", "tug", "kararli", "Bozkul, | Kırağı Ulumu! | Pompayı dondur!"),
  ("b2s08_pusat1", "pusat", "panik", "Pompa dondu! | Çalkan, | kaçalım!"),
  ("b2s08_calkan1", "calkan", "iddiali", "Bunu Kurultay'a anlatacağım! | Bu daha bitmedi!"),
  ("b2s08_ege4", "ege", "heyecan", "Başardık! | Damlu, | başardık!")],
 "Soğuk açılışın kareleri, bu kez geniş: ağ boşa düşer; su altı mavi plan", "Ağın düştüğü kayada sarı göz")
sahne(9, "Pınar Akıyor", "Pınar, şafak öncesi", "duygusal", "su",
 "Yıldız Tuzu yerinde, pınar yeniden akar. Ayla Usta, Ediz'in taşının tuzu 'tanıdığını' fark eder. İlk Ahit yarın gün doğarken.",
 [("b2s09_ayla1", "ayla", "mutlu", "Pınar yeniden akıyor! | Yıldız Tuzu yerinde."),
  ("b2s09_ayla2", "ayla", "saskin", "Ediz, | senin taşın da parladı. | Tuzu tanıdı sanki."),
  ("b2s09_ediz1", "ediz", "saskin", "Benim taşım mı? | Kutlu Hoca da | aynı şeyi demişti."),
  ("b2s09_ayla3", "ayla", "ciddi", "Yarın, gün doğarken | ilk Ahit başlıyor. | Hazır olun."),
  ("b2s09_tug1", "tug", "iddiali", "Sonunda. | Yarın ilk ben çıkacağım."),
  ("b2s09_ege1", "ege", "komik", "Damlu, | yarın düello var. | Önce kahvaltı.")],
 "Pınar ışıkla dolar; Ediz'in taşı yakın plan", "Pınarın üstündeki kayada sarı göz")
sahne(10, "Kapanış — Takım", "Pınar başı, gece; son kare gökyüzü", "gizem", "cekirge",
 "Ateş ve su: yeni takım. Ediz izleyiciye sorar: Közi mi Damlu mu? Sarı gözler son kareyi kapatır. Sonraki: İlk Ahit.",
 [("b2s10_ediz1", "ediz", "mutlu", "Közi ateş, | Damlu su. | Biz artık tam bir takımız!"),
  ("b2s10_ege1", "ege", "komik", "Ama Damlu Közi'yi ıslatırsa | kızmak yok!"),
  ("b2s10_ediz2", "ediz", "saskin", "Sen olsan Ayla Usta'ya karşı | kimi seçerdin? | Közi mi, Damlu mu? | Yorumlara yaz!"),
  ("b2s10_ege2", "ege", "fisilti", "Bu bölümde de | sarı gözler saklandı. | Kaç kez gördün?"),
  ("b2s10_tug1", "tug", "ciddi", "Bir sonraki bölümde | ilk Ahit. | Kaçırmayın.")],
 "İzleyiciye bakış; kapanış kartı: 'Sonraki: İlk Ahit!'", "Son karede kayalıkta sarı gözler")
js = {"lines": [dict(id=i, who=w, emo=e, text=t, sahne=s["no"]) for s in S for (i, w, e, t) in s["satirlar"]]}
json.dump(js, open(D + "/replikler.json", "w"), ensure_ascii=False, indent=1)
md = ["# TÜRKEMON – BÖLÜM 2: PINAROVA'NIN SIRRI — Senaryo\n", "16:9, 1920x1080, 24 fps, Türkçe dublaj. Süre hikâyenin ihtiyacı kadar; dolgu yok.\n",
      "**Tekrar izleme kancaları:** (1) Soğuk açılışta Ege'yi suya çeken şey bir tehdit gibi görünür; 8. sahnede aynı an geniş planda: Damlu onu ağdan kurtarmıştır. (2) Her sahnede gizli sarı gözler. (3) 'Közlük!' ve yeni 'Damla Şakır!' çağrıları.\n**CTA:** 'Közi mi, Damlu mu? Yorumlara yaz!' + sarı göz sayımı + sonraki bölüm: İlk Ahit.\n**Yeni karakterler:** Ayla Usta (Pınarova su ustası), Çalkan & Pusat (Gölge Kurultayı'nın komik hırsız ikilisi), Damlu (Ege'nin su kedisi).\n"]
for s in S:
    md.append(f"## Sahne {s['no']} — {s['ad']}\n- **Yer:** {s['yer']}\n- **Müzik:** {s['muzik']} • **Ortam:** {s['ortam']}\n- **Kamera:** {s['kamera']}\n- **Gizli ayrıntı:** {s['gizli']}\n- **Özet:** {s['ozet']}\n")
    for (i, w, e, t) in s["satirlar"]: md.append(f"  - **{w.upper()}** ({e}): {t.replace(' | ', ' — ')}")
    md.append("")
open(D + "/senaryo.md", "w", encoding="utf-8").write("\n".join(md)); print(len(js["lines"]), "replik,", len(S), "sahne")
