#!/usr/bin/env python3
"""Bölüm 1 sesli animatik: her sahne için replikler (gerçek sürelerle) + aksiyon aralıkları + müzik/ortam/efekt/yaratık olayları.
Her sahne ayrı JSON + wav; sonra tümü tek dosyada. Kullanım: python ses_kurgu.py  (ses_sistemi venv'i ile)
Olay biçimi mikser.py ile aynı. 'B' = kutuphane/bolum1_duzenli."""
import json, os, subprocess, sys, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); SS = D + "/../ses_sistemi"; K = SS + "/kutuphane/"
L = {l["id"]: l for l in json.load(open(D + "/replikler.json", encoding="utf-8"))["lines"]}
PAN = dict(ediz=-0.3, ege=0.4, tug=0.15, kutlu=0.0, nine=-0.1)
def dur(p): return sf.info(K + p).duration
def kur(adimlar, muzik, ortam, mdb=-19, odb=-24, giris=0.6, kuyruk=2.0):
    """adimlar: ('r', id, ara) replik | ('p', sn) aksiyon/sessiz an | ('y', kim, ses, db) yaratık | ('s', sfx, db, ofset) efekt | ('m', cue, db) müzik değişimi"""
    ev = []; t = giris; mstart = 0.0; mcue = muzik; mlist = []
    for a in adimlar:
        if a[0] == "r":
            l = L[a[1]]; ev.append(dict(k="B", who=l["who"], id="v2_" + a[1], t=round(t, 2), pan=PAN[l["who"]])); t += dur(f"bolum1_duzenli/{l['who']}/v2_{a[1]}.wav") + (a[2] if len(a) > 2 else 0.25)
        elif a[0] == "p": t += a[1]
        elif a[0] == "y": ev.append(dict(k="y", who=a[1], id=a[2], t=round(t, 2), db=a[3] if len(a) > 3 else -4, pan=-0.4)); t += 0.15
        elif a[0] == "s": ev.append(dict(k="s", id=a[1], t=round(t + (a[3] if len(a) > 3 else 0), 2), db=a[2], pan=0.0))
        elif a[0] == "m": mlist.append((mcue, mstart, t, mdb)); mcue, mstart = a[1], t; mdb = a[2] if len(a) > 2 else mdb
    S = t + kuyruk; mlist.append((mcue, mstart, S, mdb))
    for (c, a, b, db) in mlist:
        if c: ev.append(dict(k="m", id=c, t=round(a, 2), db=db, sure=round(b - a, 2), dongu=True, fi=1.0, fo=1.5))
    if ortam: ev.append(dict(k="o", id=ortam, t=0, db=odb, sure=round(S, 2), dongu=True, fi=1.0, fo=1.5))
    return dict(sure=round(S, 2), olaylar=ev)
SAHNE = {
 0: kur([("s", "ruzgar", -14), ("p", 2.0), ("s", "kosu", -10), ("p", 1.4), ("r", "s00_ediz1", 0.3), ("y", "kozi", "saldiri_oncesi", -2), ("s", "guc_biriktirme", -8), ("p", 0.6), ("r", "s00_ege1", 0.2),
        ("r", "s00_ediz2", 0.6), ("s", "ates_puskurme", -6), ("r", "s00_ediz3", 0.1), ("s", "saldiri_firlatma", -6), ("p", 0.9), ("s", "patlama", -4), ("p", 2.2), ("m", None), ("s", "gizem_yankisi", -12), ("p", 3.2)], "tehlike", "ruzgar", mdb=-17, kuyruk=0.4),
 1: kur([("s", "ates_citirti", -10), ("p", 1.0), ("y", "kozi", "isim", -3), ("p", 6.0)], "macera", None, mdb=-14, kuyruk=1.0),
 2: kur([("p", 1.5), ("s", "ayak_toprak", -14), ("r", "s02_ediz1"), ("r", "s02_nine1", 0.4), ("r", "s02_nine2", 0.5), ("r", "s02_ediz3", 0.3), ("r", "s02_nine3", 0.8), ("s", "komik_boink", -12), ("r", "s02_ege1"),
        ("r", "s02_ediz2", 0.2), ("r", "s02_ege2", 0.4), ("r", "s02_ege3", 1.2)], "macera", None),
 3: kur([("p", 2.0), ("r", "s03_ege1", 0.4), ("s", "ayak_toprak", -12), ("p", 0.8), ("r", "s03_tug1", 0.3), ("r", "s03_ediz1", 0.3), ("r", "s03_tug2", 0.4), ("r", "s03_tug3", 0.2), ("s", "elektrik", -12), ("p", 1.0),
        ("s", "komik_boink", -10), ("r", "s03_ege3", 0.3), ("r", "s03_ediz2", 0.6), ("r", "s03_ege2", 0.4), ("r", "s03_tug4", 0.4), ("r", "s03_ediz3", 1.2)], "komik", "yaprak_hisirti"),
 4: kur([("s", "gizem_yankisi", -14), ("p", 2.0), ("r", "s04_kutlu1", 0.6), ("r", "s04_kutlu3", 0.8), ("s", "sasirma_cin", -10), ("r", "s04_ege1", 0.3), ("r", "s04_tug1", 0.4), ("r", "s04_ege2", 0.2), ("r", "s04_tug2", 0.8),
        ("s", "elektrik", -14), ("p", 1.0), ("r", "s04_ediz1", 0.5), ("r", "s04_kutlu2", 0.6), ("r", "s04_ediz2", 1.4)], "gizem", "ruzgar"),
 5: kur([("s", "kosu", -12), ("p", 2.5), ("r", "s05_ege1", 0.3), ("r", "s05_ediz1", 0.4), ("r", "s05_ege2", 0.8), ("s", "yaprak_hisirti", -10), ("p", 0.8), ("r", "s05_ege3", 0.3), ("r", "s05_ediz3", 0.4),
        ("r", "s05_ege4", 0.6), ("s", "ayak_toprak", -12), ("p", 0.6), ("r", "s05_ediz2", 1.2)], "macera", "ruzgar"),
 6: kur([("s", "hisirdama", -10), ("y", "kozi", "korku", -3), ("p", 1.0), ("r", "s06_ediz1", 0.4), ("r", "s06_ege1", 0.2), ("r", "s06_ediz2", 0.4), ("s", "kosu", -10), ("y", "kozi", "korku", -4), ("r", "s06_ege3", 0.2),
        ("r", "s06_ediz4", 0.4), ("s", "kosu", -12), ("p", 1.6), ("s", "komik_boink", -12), ("r", "s06_ege4", 0.8), ("r", "s06_ediz5", 0.6), ("y", "kozi", "cagri", -3), ("p", 1.0),
        ("r", "s06_ediz3", 0.3), ("y", "kozi", "isim", -2), ("r", "s06_ediz6", 0.3), ("s", "sasirma_cin", -10), ("r", "s06_ege2", 0.4), ("s", "guc_biriktirme", -14), ("p", 2.0)], "komik", "magara_ortam"),
 7: kur([("s", "su_akinti", -18), ("p", 1.5), ("y", "kozi", "mutlu", -4), ("r", "s07_ege1", 0.5), ("r", "s07_ediz1", 0.6), ("r", "s07_ege3", 0.4), ("r", "s07_ediz4", 0.4), ("r", "s07_ege4", 0.6), ("s", "ates_citirti", -10), ("p", 1.0),
        ("r", "s07_ediz2", 0.4), ("y", "kozi", "heyecan", -3), ("r", "s07_ediz3", 0.3), ("s", "ates_puskurme", -12), ("p", 1.4), ("r", "s07_ediz5", 1.5)], "duygusal", "su_akinti"),
 8: kur([("s", "ruzgar", -12), ("p", 2.0), ("r", "s08_ege1", 0.4), ("s", "homurtu", -10), ("r", "s08_tug1", 0.3), ("r", "s08_ege3", 0.3), ("r", "s08_tug2", 0.3), ("y", "kozi", "korku", -3), ("r", "s08_ediz2", 0.4),
        ("r", "s08_ediz1", 0.3), ("r", "s08_tug3", 0.6), ("s", "gizem_yankisi", -10), ("p", 1.5)], "tehlike", "ruzgar"),
 9: kur([("s", "kosu", -10), ("p", 1.0), ("y", "kozi", "saldiri_oncesi", -2), ("r", "s09_ediz1", 0.2), ("s", "homurtu", -8), ("r", "s09_ege2", 0.2), ("r", "s09_ediz3", 0.2), ("s", "guc_biriktirme", -8), ("y", "kozi", "guc", -3), ("s", "saldiri_firlatma", -6, 0.6), ("p", 1.4), ("s", "patlama", -5),
        ("r", "s09_tug1", 0.3), ("s", "elektrik", -10), ("p", 1.2), ("s", "darbe", -8), ("p", 1.0), ("m", "zafer", -17), ("s", "zafer_zili", -12), ("r", "s09_ege1", 0.4), ("r", "s09_tug3", 0.4), ("y", "kozi", "yorgun", -4),
        ("r", "s09_ediz2", 0.6), ("r", "s09_tug2", 1.2)], "mucadele", "ruzgar", mdb=-17),
 10: kur([("p", 1.5), ("r", "s10_kutlu1", 0.5), ("r", "s10_ediz3", 0.4), ("r", "s10_kutlu3", 0.6), ("r", "s10_ediz1", 0.5), ("r", "s10_nine1", 0.4), ("r", "s10_nine2", 1.0), ("s", "gizem_yankisi", -10), ("p", 1.0), ("s", "carpisma_tas", -10), ("p", 2.0),
         ("r", "s10_ediz2", 0.6), ("r", "s10_kutlu2", 0.8), ("m", "macera", -15), ("p", 8.0)], "gizem", None, kuyruk=2.0),
}
if __name__ == "__main__":
    out = D + "/ses"; os.makedirs(out, exist_ok=True); parts = []; toplam = 0
    for no, j in SAHNE.items():
        jf = f"{out}/sahne{no:02d}.json"; json.dump(j, open(jf, "w"), ensure_ascii=False, indent=1); w = f"{out}/sahne{no:02d}.wav"
        subprocess.run([sys.executable, SS + "/tools/mikser.py", jf, w], check=True); parts.append(w); toplam += j["sure"]; print(f"sahne {no:2d}: {j['sure']:5.1f} sn")
    open(out + "/liste.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "libmp3lame", "-q:a", "2", out + "/bolum1_sesli_animatik.mp3"], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "pcm_s16le", "-ar", "48000", out + "/bolum1_tam.wav"], check=True)
    print(f"toplam {toplam/60:.1f} dk")
