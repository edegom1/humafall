---
name: synfig
description: Synfig Studio (açık kaynak 2D vektör animasyon, github.com/synfig) ile .sif/.sifz sahne dosyası yazma ve komut satırından PNG/MP4 render. TÜRKEMON gibi 2D anime işlerinde ek efekt katmanı, ara geçiş, logo/başlık animasyonu veya kemik (skeleton) animasyonu gerektiğinde kullan.
---

# Synfig (komut satırı)

Kurulum (oturum yeni konteynerde açılırsa): `DEBIAN_FRONTEND=noninteractive apt-get install -y synfig` (Ubuntu paketi, 1.5.x).
Doğrulama: `synfig --version`.

## Render
- Tek kare PNG: `synfig sahne.sif -t png -o kare.png --time 0.5`
- Video: `synfig sahne.sif -t ffmpeg -o cikti.mp4` (fps/süre .sif içindeki `fps`, `begin-time`, `end-time`)
- Kare dizisi: `synfig sahne.sif -t png -o kare.png` → kare.0000.png …
- Boyut zorlama: `-w 1920 -h 1080`; kalite: `-Q 1` (en iyi) … `-Q 10`; kenar yumuşatma `-a 8`
- Saydam PNG dizisi üretip ffmpeg ile mevcut TÜRKEMON karelerinin üstüne bindirilebilir (`overlay` filtresi).

## .sif yapısı (XML)
```xml
<canvas version="1.2" width="1920" height="1080" view-box="-8 4.5 8 -4.5" fps="24" begin-time="0f" end-time="2s" bgcolor="0 0 0 0">
  <layer type="circle" version="0.2">
    <param name="color"><color><r>1</r><g>0.5</g><b>0.1</b><a>1</a></color></param>
    <param name="radius"><animated type="real">
      <waypoint time="0s" before="clamped" after="clamped"><real value="0.3"/></waypoint>
      <waypoint time="1s" before="ease" after="ease"><real value="1.5"/></waypoint>
    </animated></param>
    <param name="origin"><vector><x>0</x><y>0</y></vector></param>
  </layer>
</canvas>
```
- Koordinatlar birim cinsinden (view-box; 1 birim = 120 px @1920 genişlik, view-box -8..8 ile).
- Sık katmanlar: `circle`, `rectangle`, `region` (bline/spline dolgu), `outline` (kontur), `advanced_outline`, `polygon`, `star`, `linear_gradient`, `radial_gradient`, `blur`, `text`, `import` (PNG içe aktarma), `group`/`PasteCanvas` (iç içe, dönüşüm), `skeleton` (kemik).
- Animasyon: herhangi bir `param` içine `<animated type="...">` + `waypoint` (interpolasyon: clamped, linear, ease, constant, TCB).
- Karışım: katmana `<param name="blend_method"><integer value="..."/></param>`; 0=Composite, 13=Add(eklemeli ışık), 16=Screen.

## Bu projedeki yeri
Ana TÜRKEMON hattı Canvas2D + Playwright motorudur (`turkemon/studio`). Synfig, bağımsız efekt/başlık/geçiş animasyonları üretmek veya kemikli ara sahneler denemek için ikinci araçtır; çıktısı ffmpeg ile kurguya eklenir. Kullanıcı karar vermeden mevcut hattı Synfig'e taşıma.
