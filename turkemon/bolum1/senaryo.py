#!/usr/bin/env python3
"""TÜRKEMON Bölüm 1 'İlk Türkemonum!' — sahne planı + replikler. Çıktı: senaryo.md, replikler.json (v2_replikler.json biçimi: id, who, emo, text; ' | ' = nefes/duraklama).
Çalıştır: python3 senaryo.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
S = []
def sahne(no, ad, zaman, yer, muzik, ortam, ozet, satirlar, kamera=""): S.append(dict(no=no, ad=ad, zaman=zaman, yer=yer, muzik=muzik, ortam=ortam, ozet=ozet, kamera=kamera, satirlar=satirlar))
sahne(1, "Gökyüzündeki Tuzlar", "00:00–02:00", "Gece, Bacalık yakını bozkır; gökte asılı Yıldız Tuzları", "gizem", "ruzgar", "Gökte parlayan kristallerden biri titrer, çatlar; bir ışık damlası yere düşer. Sarı gözlü bir gölge (Karakonç) izler. Başlık: TÜRKEMON.", [
 ("s01_kutlu", "kutlu", "ciddi", "Her yüz yılda bir | Yıldız Tuzları uyanır. | Ve bir çocuk, onları duyar."),
 ("s01_nine", "nine", "sakin", "Bu gece gökyüzü başka türlü parlıyor. | Bir şey değişiyor.")], "Geniş plan, gökyüzüne yavaş tilt; ışık damlası düşerken izleme kamerası")
sahne(2, "Sabah Telaşı", "02:00–03:30", "Kızılova köyü, Ediz'in evi", "macera", "kus_sabah", "Ediz geç uyanır; ninesi kahvaltıya çağırır. Bugün 11. yaş günü: Boncuk Taş töreni var. Ege pencereden poğaçayla gelir.", [
 ("s02_ediz1", "ediz", "heyecan", "Aaa! | Geç kaldım, geç kaldım! | Bugün tören var!"),
 ("s02_nine1", "nine", "sakin", "Önce kahvaltı, sonra tören. | Aç karnına Türkemon olmaz."),
 ("s02_ege1", "ege", "komik", "Ediz! | Bak, sıcak poğaça getirdim! | Tören heyecanı poğaçayla geçer."),
 ("s02_ediz2", "ediz", "mutlu", "Ege, sen hiç mi heyecanlanmıyorsun?"),
 ("s02_ege2", "ege", "komik", "Ben heyecanlanınca acıkıyorum. | O yüzden sürekli heyecanlıyım.")], "Ev içi, mutfak masası; Ediz'in yatağından kapıya takip")
sahne(3, "Kızılova Köyü", "03:30–05:00", "Köy meydanı, yaşıtlar ve Türkemonlar", "macera", "koy_kalabalik", "Ediz ve Ege meydana yürür; çocukların Türkemonları (Damlu, Filiz) gösterilir. Tuğ, Bozkul'uyla gösteriş yapar.", [
 ("s03_ege1", "ege", "saskin", "Şuna bak, | Damlu su fışkırtıyor. | Keşke benim de bir Türkemonum olsa."),
 ("s03_tug1", "tug", "iddiali", "Bakın kim gelmiş. | Ediz, Boncuk Taşını bulabildin mi?"),
 ("s03_ediz1", "ediz", "kararli", "Tuğ! | Bugün benim günüm. | Göreceksin."),
 ("s03_tug2", "tug", "ciddi", "Bunu bekliyordum. | Şanslısın."),
 ("s03_ege2", "ege", "komik", "Şans demişken, | benim poğaçam hâlâ sıcak.")], "Meydan, geniş plan; Tuğ'un girişinde düşük açı")
sahne(4, "Kutlu Hoca ve Boncuk Taş", "05:00–08:00", "Köy çınarının altı, tören", "gizem", "ruzgar", "Kutlu Hoca, Türkemon ile insanın yüzyıllık ahdini anlatır. Çocuklara Boncuk Taşları verilir. Ediz'in taşı kimsede olmayan bir ışıkla titreşir; Hoca bir an dondu. Sonra kendini toplayıp 'sen yolunu bul' der.", [
 ("s04_kutlu1", "kutlu", "sakin", "Çocuklar, | Anadiyar'da herkesin bir dostu vardır. | Taş sizi, dostunuza çağırır."),
 ("s04_ege1", "ege", "saskin", "Benimki mavi! | Ay ay ay, | taşım parlıyor!"),
 ("s04_tug1", "tug", "ciddi", "Benimkini zaten biliyordum."),
 ("s04_ediz1", "ediz", "saskin", "Benim taşım... | neden böyle sallanıyor?"),
 ("s04_kutlu2", "kutlu", "endise", "Ediz... | Bu taş başka bir yerden çağrılıyor. | Işığı takip et. | Ama dikkatli ol.")], "Çınar altı, dairesel yerleşim; taş yakın plan, ışık yansıması")
sahne(5, "Işığı Takip", "08:00–10:00", "Bozkır kıyısı, kayalık yol", "macera", "bozkir_ruzgar", "Ediz, taşın ışığını takip eder; Ege çantasıyla peşinden gelir. Garip izler ve yanmış çalılar görürler.", [
 ("s05_ege1", "ege", "endise", "Ediz, | geri dönelim mi? | Bu yer biraz ürkütücü."),
 ("s05_ediz1", "ediz", "kararli", "Taş burayı gösteriyor. | Yarım kalmayacağım."),
 ("s05_ege2", "ege", "komik", "Çantamda ekmek var. | Gerekirse korkak, ama tok olalım."),
 ("s05_ediz2", "ediz", "saskin", "Bak! | Yerde yanık izleri var.")], "İzleme planı, sırtlardan kayalık yola")
sahne(6, "Közi!", "10:00–12:00", "Kayaların arası, küçük mağara girişi", "komik", "mağara", "Çalıların arasında kuyruğunda köz parlayan bir tilki yavrusu yakalanmış. Ediz yardım eder; Közi korkar, kaçar, sonra döner. Taşla bağ: ışık ikisini sarar.", [
 ("s06_ediz1", "ediz", "saskin", "Şşş... | Korkma. | Sana zarar vermeyeceğim."),
 ("s06_ege1", "ege", "panik", "Ediz, | kuyruğu yanıyor! | Su getireyim mi?"),
 ("s06_ediz2", "ediz", "komik", "Yanmıyor ki, | bu onun kuyruğu. | Köz gibi parlıyor."),
 ("s06_ediz3", "ediz", "sefkat", "Adın ne senin? | Bilmiyorum ama... | sana Közi diyeceğim."),
 ("s06_ege2", "ege", "saskin", "Ediz! | Taşın parlıyor, | ona doğru!")], "Közi göz hizasında; yaklaşırken el planı")
sahne(7, "İlk Gün Dostluğu", "12:00–15:00", "Bozkır, dere kenarı", "duygusal", "dere", "Közi'nin yemek, ısınma ve oyun merakı; Ediz'in ona yaklaşımı. Ege'nin poğaçası Közi'nin ilk tadı. Közi kıvılcımlarını kontrol edemiyor, Ediz sabırla öğretir.", [
 ("s07_ege1", "ege", "mutlu", "Bak, | poğaçayı kokladı! | O artık bizden."),
 ("s07_ediz1", "ediz", "sefkat", "Yavaş yavaş, Közi. | Kıvılcımı içinden çıkar, | dışarı değil."),
 ("s07_ediz2", "ediz", "mutlu", "Yaptın! | Küçücük bir kıvılcım! | Aferin bana, ay yani sana!"),
 ("s07_ege2", "ege", "komik", "Bu tilki cin gibi. | Ediz, bu bölüm bizim bölümümüz.")], "Dere kenarı, güneş batışına yakın sıcak ışık")
sahne(8, "Gölge Çıkıyor", "15:00–18:00", "Bozkır, akşam; sis çökmesi", "tehlike", "ruzgar_sis", "Sis çöker; Çalkan ve Pusat'ın Pusatçık'ı, Yıldız Tuzu parçasını arayan hırsız ikilisi olarak çıkar. Közi'yi yakalamak ister. Közi korkar ve gücü ilk kez uyanır.", [
 ("s08_ege1", "ege", "korku", "Ediz, | sis çöküyor. | Etraf kapanıyor."),
 ("s08_tug1", "tug", "ciddi", "Geri çekilin. | Bu gölgeler köylü değil."),
 ("s08_ediz1", "ediz", "kararli", "Közi, | arkamdayım. | Seni bırakmam."),
 ("s08_ege2", "ege", "panik", "Ay ay ay! | Önümüzde bir şey var!")], "Sis perdesi, düşük açı; gölge yaklaşımı")
sahne(9, "İlk Mücadele", "18:00–20:00", "Bozkır, gösteri düellosu alanı", "mucadele", "ruzgar", "Közi ilk Kıvılcım Dansı'nı yapar; Tuğ'un Bozkul'u buzla destek verir. Gölge geri çekilir; Közi yorgun, Ediz'e sarılır. Tuğ, hafif bir saygıyla başını sallar.", [
 ("s09_ediz1", "ediz", "kararli", "Közi, | Kıvılcım Dansı! | Bütün kalbinle!"),
 ("s09_tug1", "tug", "ciddi", "Bozkul, | Kırağı Ulumu."),
 ("s09_ege1", "ege", "heyecan", "Başardılar! | Ediz, | başardık!"),
 ("s09_tug2", "tug", "iddiali", "Fena değildi. | Bir dahaki sefere | yalnız kalmayacaksın.")], "Düello açıları; Közi'nin güç anı için yakın plan")
sahne(10, "Gizemin İlk Parçası", "20:00–22:00", "Köy çınarı, gece", "gizem", "gece_cekirge", "Kutlu Hoca, Ediz'in taşının Yıldız Tuzu'ndan parça taşıdığını sezdirir; gökte bir kristal daha çatlar. Karakonç'un sarı gözleri son kez görünür. 'Devam edecek.'", [
 ("s10_kutlu1", "kutlu", "endise", "Ediz'in taşı... | Yıldız Tuzlarından biriydi. | Bunu kimse bilmemeliydi."),
 ("s10_ediz1", "ediz", "kararli", "Közi'yle birlikte | hepsini öğreneceğim."),
 ("s10_nine1", "nine", "sakin", "Önce uyu, | yarın yeni bir gün.")], "Gökyüzü tilt; son karede sarı gözler")
js = {"lines": [dict(id=i, who=w, emo=e, text=t, sahne=s["no"]) for s in S for (i, w, e, t) in s["satirlar"]]}
json.dump(js, open(D + "/replikler.json", "w"), ensure_ascii=False, indent=1)
md = ["# TÜRKEMON – BÖLÜM 1: İLK TÜRKEMONUM! — Senaryo ve sahne planı\n", "16:9, 1920x1080, 24 fps, Türkçe dublaj. Süre hedefi 20–22 dk (bu sürüm: iskelet senaryo; sahne 4/6/7/8 ve 9 genişletilecek, süre doldurmak için uzatma yok).\n"]
for s in S:
    md.append(f"## Sahne {s['no']} — {s['ad']} ({s['zaman']})\n- **Yer:** {s['yer']}\n- **Müzik:** {s['muzik']} • **Ortam:** {s['ortam']}\n- **Kamera:** {s['kamera']}\n- **Özet:** {s['ozet']}\n")
    for (i, w, e, t) in s["satirlar"]: md.append(f"  - **{w.upper()}** ({e}): {t.replace(' | ', ' — ')}")
    md.append("")
open(D + "/senaryo.md", "w", encoding="utf-8").write("\n".join(md)); print(len(js["lines"]), "replik,", len(S), "sahne")
