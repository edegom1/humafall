# TÜRKEMON — Seri Standardı (her bölümde uygulanır)

## 1. Bölüm yapısı
1. **KANCA (ilk 3–5 sn):** bölümün gerçek, en çarpıcı anından bir sahne (soğuk açılış). İlk replik ≤0,5 sn'de başlar. Sahte/yanıltıcı kanca yok.
2. **Logo:** ≈3 sn, temiz okunur harfler, istenmeyen alev/parçacık artefaktı yok (B3: tek ışık süpürmesi).
3. Ana hikâye (ipuçları önceden ekilir; karakterler tek boyutlu değildir).
4. **Kapanış sırası:** final → merak (cliffhanger) → karakter ağzından abone çağrısı + yorum sorusu → sonraki bölüm tanıtımı → yayın günü.
5. **Zaman geçiş kartları seslendirilir (Bölüm 4'ten itibaren):** "Bir gün önce...", "24 saat önce", "Bu sabah...", "O gece..." gibi her kart ekrandaki yazıyla aynı anlamda bir anlatıcı/karakter sesiyle okunur (varsayılan anlatıcı: Ediz). Sessiz kart yok. Bölüm 3'teki sessiz "Bir gün önce..." kartı olduğu gibi kalır.

## 2. Abone çağrısı (CTA) kuralları
- Hikâyeye bağlı, bir karakter söyler; her bölümde **farklı cümle**.
- Çocuğu baskılamaz, korkutmaz, yanıltmaz ("abone olmazsan..." yok). Yorum sorusu açık uçlu olur (ör. "Sence Tuğ neden takım değiştirdi?").
- Ekranda: alt bant (soru) + kısa "ABONE OL" rozeti.

## 3. Sonraki bölüm tanıtımı
- Kesinleşmemiş olay kesinmiş gibi sunulmaz; plan/merak dili kullanılır ("sarı gözlerin peşindeyiz").

## 4. Yayın takvimi (değişmez)
- **HER CUMARTESİ VE PAZAR SAAT 11:00.** İfade değişebilir, gün ve saat değişmez. Son kartta yazılı + bir karakterin ağzından.

## 5. Görsel kalite kontrolü (render sonrası kare kare)
- Yüz: simetrik göz, yüz dışına taşan ağız/burun yok, konuşurken yüz biçimi sabit, önden/yandan kimlik korunur.
- Gövde: kopuk uzuv yok, kol omuzdan çıkar, el/ayak kayması yok; karakterler kadrajda çok küçük değil (konuşma çekimlerinde yakın/orta plan).
- Yaratıklar: renk değişimi değil ayrı silüet; saldırı = hazırlık → hareket → sonuç; aynı saldırı tekrarlanmaz; içinden geçme yok.
- Katman/ bulanıklık/ yarım yüz hatası yok. Kontrol `scripts/kareler.mjs` ile gerçek render karelerinden yapılır.

## 6. Ses kalite kontrolü
- Her karakter yaşına/cinsiyetine uygun ve birbirinden ayırt edilebilir (sesler.json perde/formant/EQ/tempo).
- Hece hece/robotik okuma, uzun duraksama, tekdüzelik, yanlış telaffuz, üst üste binme yok.
- Otomatik: Whisper WER + kelime içi boşluk; **ayrıca dosya sessizlik kontrolü** (B3'te ffmpeg vibrato sessiz çıktı üretti; dublaj3 artık korumalı).
- İsimlerdeki WER yükselmesi (Tuğ, Közpınar) ASR kaynaklı olabilir; karar dinleyerek verilir.
- Ücretli API/abonelik kullanılmaz; ücretsiz araçla kalite yetmezse dürüstçe raporlanır.

## 7. Telif
- Pokémon (veya başka bir eserin) karakteri, yaratığı, logosu, müziği, sahnesi, hikâyesi kopyalanmaz. Tüm yaratıklar özgün ve Türk kültürü esinlidir.
