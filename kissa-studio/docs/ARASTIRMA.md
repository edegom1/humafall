# Araştırma notları

## Platform/format araştırması
Bu ortamda YouTube/Instagram/TikTok içeriklerini doğrudan izleyemedim (ağ kısıtı ve oturum gerektirir); web aramasında kıssa/mikro drama kalıplarını ölçen güvenilir bir kaynak çıkmadı. Bu yüzden tasarım kararları, sağlanan 3 referans videonun (Kurgum TV: kurye/cüzdan, kocanın telefonu, kırıcı sözler) **yapısal** analizine dayanıyor:
- Hepsi 73-77 sn, 9:16, 24 fps; ilk karede şok cümlesi, 8-10 kısa sahne, son kartta "Sen olsaydın?" seçimi.
- Sık kalıplar (bilinçli olarak **kullanılmadı**): maddi sıkıntı + bulunan para/emanet, tek cümlelik ahlak sorusu, ters köşe = "meğer yardım eden/şüphelenen kişi yanılıyormuş".
- Bizim fark: 3B sinematik dil, planted-detail (iki bardak çay, saksı, kapı sensörü, kaşlar, saat) ve ters köşede **iki kişinin de aynı şeyi yapması** (final 5 sn içinde anlam değişimi).
- Kaynaklar (dolaylı): YouTube Shorts 15 sn-3 dk dikey format (Shopify TR rehberi), Veo 3 ile yapay zekâ içerik artışı üzerine akademik çalışma (DergiPark, Ocak 2026).

## Açık kaynak depo/model değerlendirmesi (lisans / güncellik / maliyet)
| Araç | Lisans | Karar |
|---|---|---|
| Chatterbox Multilingual TTS (Resemble AI), v0.1.7, 23 dil (Türkçe dahil) | MIT | **Seçildi.** CPU'da çalışır, ücretsiz. Çıktıya PerTh filigranı ekler. |
| Piper `tr_TR-dfki-medium` | Ses verisi CC BY-NC-SA 4.0 | Ticari değil → reddedildi (Türkçe tek Piper sesi). |
| Coqui XTTS-v2 | CPML (ticari değil) | Reddedildi. |
| Meta MMS-TTS-tur | CC BY-NC 4.0 | Reddedildi. |
| Kokoro-82M | Apache-2.0 | Türkçe desteklemiyor. |
| faster-whisper (small) | MIT | ASR doğrulama + kelime zamanları. |
| three.js | MIT | 3B render. |
| Playwright + Chromium (SwiftShader) | Apache-2.0 | GPU'suz render. |
| Remotion | Şirket lisansı (ücretli olabilir) | Kullanılmadı. |
| Inter yazı tipi | OFL | Altyazı/kart. |
Üretken video modelleri (GPU gerekir) ve ücretli servisler (ElevenLabs, Canva, HeyGen vb.) kullanılmadı. İsteğe bağlı: ElevenLabs ile daha doğal ses üretilip `output/<id>/audio/satirlar/<satir>.wav` olarak konabilir; hat aynen çalışır.
