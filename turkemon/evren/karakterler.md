# Ana İnsan Karakterler (kilitli tasarım — hiçbir bölümde değişmez)

## 1) EDİZ (kahraman, 11)
- **Yüz:** yuvarlak, iri koyu kahve gözler, küçük burun, her zaman biraz açık ağız, sol yanakta minik beni.
- **Saç:** dağınık, kısa, kestane; alında dik duran tek tutam ("antenli" saç).
- **Kıyafet (sabit):** turuncu atkı, lacivert kolsuz yelek, beyaz tişört, haki şort, kırmızı çizgili spor ayakkabı, boynunda Boncuk Taşı (mavi-turkuaz), sırtında sarı sırt çantası.
- **Oran:** 3,5 baş boyu; ince ama enerjik.
- **Ses:** parlak, genç, hızlı; heyecanlanınca yükselir. Konuşma tarzı: "Hadi, olur mu böyle!", "Yaparız biz bunu!", asla pes etmez, ara sıra "ya ya ya" der.
- **Gelişim:** cesur ama tez canlı; yenilgiden öğrenir.

## 2) EGE (komik arkadaş, 11)
- **Yüz:** yuvarlak gözlükler (lens parlaması), çil, geniş gülümseme.
- **Saç:** sarı, kıvırcık, bulut gibi hacimli.
- **Kıyafet:** yeşil tulum önlük, sarı-siyah çizgili uzun kollu tişört, büyük kırmızı çanta (içinden hep beklenmedik şey çıkar), turuncu botlar, kahverengi kolye taşı.
- **Oran:** 3 baş; tombul.
- **Ses:** biraz burunsal, tizli, çabuk telaşlanan. Tarzı: kendi kendine konuşur, "Ay ay ay!", yiyecekle ilgili benzetme yapar ("Bu iş poğaça gibi sıcak!"); sakarlıkları hep iyi bir şeye çıkar.

## 3) TUĞ (rakip, 12)
- **Yüz:** keskin ama sevimli, ince kaşlar, hep yarım gülümseme.
- **Saç:** koyu mor-siyah, arkaya taralı, uzun tek perçem öne düşer.
- **Kıyafet:** mor kapüşonlu ceket (beyaz yıldız nakışı), siyah pantolon, gümüş eldivenler, boynunda mor taş. Pelerin yok.
- **Oran:** 4 baş; uzun, dik duruş.
- **Ses:** sakin, alaycı, hafif tok; kendinden emin. Tarzı: "Şanslısın.", "Bunu bekliyordum.", yenilince bile şık kalır; zamanla Ediz'in dostuna dönüşür.
- **Türkemonları:** Bozkul (buz kurdu) ve Karakonç (gölge) (bkz. liste).

## Yardımcı kadro (S1)
Kutlu Hoca (yaşlı eğitmen/öğretmen, hikâye rehberi), Nine Sabiha (Ediz'in ninesi, Közi ile bağ), Çalkan & Pusat (komik kötüler, rakibe değil Gölge Kurultayı'na bağlı).

## Bölüm 3 ile eklenen turnuva kadrosu (kilitli tasarım — `studio/engine/kid.js` CAST)
Takımlar tam 5 kişi. Yaratık tasarımları `studio/engine/yaratik.js` (her birinin ayrı anatomisi: kafa, göz, kulak/boynuz, gövde oranı, bacak, kuyruk, desen, duruş) + Közi (`kozi.js`) + Bacalı (`bacali.js`).

**Közpınar Takımı** (ad: Közi ateş + Damlu pınar)
| Kim | Yaş/rol | Görünüş (değişmez) | Ses (sesler.json) | Türkemon |
|---|---|---|---|---|
| Ediz | kahraman | kahverengi kirpi saç, turuncu atkı, mavi yelek | mevcut | Közi (ateş tilkisi) |
| Ege | komik dost | sarı kıvırcık saç, yeşil tulum, sarı-siyah çizgili tişört | mevcut | Damlu (su kedisi) |
| Deha (erkek) | akıllı/stratejist | lacivert düzgün saç, lacivert çerçeveli gözlük, turkuaz yelek | `deha` perde 1.32 | Nazarcık (uçan nazar boncuğu, ışık) |
| Karan (erkek) | cesur, güçlü, komik, duygusal | kızıl-kahve dikenli saç, beyaz alın bandı, turuncu çizgili tişört, iri gövde | `karan` perde 1.14 | Kangalaş (iri çoban köpeği, toprak) |
| Alya (kız) | akıllı, cesur, kendinden emin, kararlı | koyu at kuyruğu, sarı saç bandı, ahududu tişört | `alya` perde 1.5 | Çakır (şimşek şahini) |

**Deha ve Karan'ın geçmişi (Bölüm 4 anıları — kanon):**
- *Deha & Nazarcık (üç yıl önce):* Deha'nın dedesi camcıdır. Fırından çıkan bin nazar boncuğundan biri kanat açar. Çarşı onu yakalamaya koşar; Deha bağırmaz, sayar: Nazarcık her korktuğunda üç kez göz kırpar. Sakin sesle konuşunca Nazarcık avucuna konar.
- *Karan & Kangalaş (iki yıl önce):* Yayla fırtınasında Karan taş yığınının altında bir yavru duyar. Korkar ama kaçmaz. Deha (Nazarcık ışık tutar) taşların sırasını hesaplar, Karan ağlaya ağlaya kaldırır ("gözüme yağmur kaçtı" → sonraki "toz kaçtı" şakasının kaynağı). Yamaçtan kaya yuvarlanınca minik Kangalaş ilk Toprak Siper'ini kurup Karan'ı korur. Deha ile Karan o gün arkadaş olur.
- *Takımla tanışma (İlk Ahit'ten önce):* Ediz, Ege ve Tuğ panonun önündeyken Deha hesaplar: "Takım beş kişi, bize tam iki yer var." Karan çekinir; Deha: "O kısım senin işin: cesaret." (Bölüm 3, Takım Kuruluyor sahnesi.) Deha'nın sözü: yüzde doksan hesap, yüzde on Karan'ın cesareti.

**Ayaz Takımı** (tüm üyelerde açık mavi `AYAZ_BAND`)
| Kim | Görünüş | Ses | Türkemon |
|---|---|---|---|
| Tuğ | mor kapüşonlu (Bölüm 3'ten itibaren Ayaz bandı: `tug_ayaz`) | mevcut | Bozkul (buz kurdu) |
| Mira (kız, kaptan) | gümüş-lila uzun saç, mavi ceket, beyaz pantolon | `mira` perde 1.36 | Leyla (leylek, hava) |
| Pars (erkek) | turuncu yukarı dikenli saç, mavi tişört | `pars` perde 1.44 | Kıvrım (lav semenderi) |
| Baran (erkek) | koyu kısa saç, kapüşon, iri | `baran` perde 1.0 | Bacalı (peri bacası taş cücesi) |
| Liva (kız) | pembe topuz saç, çiller, yeşil tişört | `liva` perde 1.78 | Lalen (lale perisi) |

**Tuğ'un ihaneti (kasıtlı olarak açıklanmadı):** mor not ipucu (2. sahne), "Sormayın", "Kazanmak zorundayım. Onlar izliyor...", "Henüz değil". Sarı gözlü gölge ("Tuğ başaramadı. Sıra bizde.") Gölge Kurultayı'na bağlanır. Tuğ tek boyutlu kötü değildir; baskı altındadır. Gelecek bölümde neden açıklanacağı kesin söz verilmez.


## Ses kimlikleri v4 (Bölüm 3 uzun sürümden itibaren)
Her karakter ayrı bir sentetik taban sesten (kokoro-onnx, Apache-2.0) türetilir; ayrıntı: `ses_sistemi/kutuphane/referans_v4/atama.json`. Ediz: af_aoede +4, Ege: pf_dora +3, Deha: af_nicole +3, Alya: bf_isabella +2, Mira: af_river +3, Liva: af_sarah +5, Ayla: af_kore +1, Tuğ: am_puck +5, Karan: am_liam +6, Pars: em_alex +6, Baran: am_michael +3, Gölge: im_nicola −1 (yarım ton). Bölüm 4 ile eklenenler: Çalkan: am_onyx +1, Pusat: bm_george +3 (formant korunur; yetişkin, kalın).
