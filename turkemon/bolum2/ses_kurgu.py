#!/usr/bin/env python3
"""Bölüm 2 sesli kurgu: replikler (gerçek sürelerle) + aksiyon aralıkları + müzik/ortam/efekt/yaratık olayları → ses/sahneNN.json/.wav, bolum2_tam.wav.
Görüntü (studio/scripts/bolum_veri.py) bu zaman çizelgesinden senkronlanır. Kullanım: python ses_kurgu.py (ses_sistemi venv'i ile)"""
import json, os, subprocess, sys, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); SS = D + "/../ses_sistemi"; K = SS + "/kutuphane/"; DIR = "bolum2_duzenli"
L = {l["id"]: l for l in json.load(open(D + "/replikler.json", encoding="utf-8"))["lines"]}
PAN = dict(ediz=-0.3, ege=0.4, tug=0.15, kutlu=0.0, nine=-0.1, ayla=0.1, calkan=0.3, pusat=0.35)
def dur(p): return sf.info(K + p).duration
def kur(adimlar, muzik, ortam, mdb=-19, odb=-24, giris=0.6, kuyruk=2.0):
    """('r', id, ara) replik | ('p', sn) sessiz an | ('y', kim, ses, db) yaratık | ('s', sfx, db, ofset) efekt | ('m', cue, db) müzik değişimi"""
    ev = []; t = giris; mstart = 0.0; mcue = muzik; mlist = []
    for a in adimlar:
        if a[0] == "r":
            l = L[a[1]]; ev.append(dict(k="B", dir=DIR, who=l["who"], id="v2_" + a[1], t=round(t, 2), pan=PAN[l["who"]])); t += dur(f"{DIR}/{l['who']}/v2_{a[1]}.wav") + (a[2] if len(a) > 2 else 0.25)
        elif a[0] == "p": t += a[1]
        elif a[0] == "y": ev.append(dict(k="y", who=a[1], id=a[2], t=round(t, 2), db=a[3] if len(a) > 3 else -4, pan=-0.4)); t += 0.15
        elif a[0] == "s": ev.append(dict(k="s", id=a[1], t=round(t + (a[3] if len(a) > 3 else 0), 2), db=a[2], pan=0.0))
        elif a[0] == "m": mlist.append((mcue, mstart, t, mdb)); mcue, mstart = a[1], t; mdb = a[2] if len(a) > 2 else mdb
    S = t + kuyruk; mlist.append((mcue, mstart, S, mdb))
    for (c, a, b, db) in mlist:
        if c: ev.append(dict(k="m", id=c, t=round(a, 2), db=db, sure=round(b - a, 2), dongu=True, fi=1.0, fo=1.5))
    if ortam: ev.append(dict(k="o", id=ortam, t=0, db=odb, sure=round(S, 2), dongu=True, fi=1.0, fo=1.5))
    return dict(sure=round(S, 2), olaylar=ev)
r = lambda i, a=0.25: ("r", "b2" + i, a)
SAHNE = {
 0: kur([("p", 0.8), ("s", "su_sicrama", -6), ("p", 0.4), r("s00_ediz1", 0.2), r("s00_ege1", 0.2), ("y", "kozi", "korku", -4), r("s00_ediz2", 0.3), r("s00_pusat1", 0.2),
        r("s00_ediz3", 0.1), ("s", "su_sicrama", -4), ("s", "kabarcik", -8), ("p", 1.5), ("m", None), ("s", "gizem_yankisi", -12), ("p", 3.2)], "tehlike", "su_akinti", mdb=-17, kuyruk=0.4),
 1: kur([("s", "ates_citirti", -10), ("p", 1.0), ("y", "kozi", "isim", -3), ("p", 0.6), ("y", "damlu", "isim", -3), ("p", 5.4)], "macera", None, mdb=-14, kuyruk=1.0),
 2: kur([("p", 1.2), r("s02_nine1", 0.3), r("s02_ediz1", 0.5), r("s02_kutlu1", 0.6), r("s02_kutlu2", 0.6), r("s02_ediz2", 0.2), ("y", "kozi", "heyecan", -4), ("p", 0.5),
        r("s02_ege1", 0.5), r("s02_nine2", 0.6), r("s02_ege2", 1.0)], "macera", None),
 3: kur([("s", "kosu", -14), ("p", 1.8), r("s03_tug1", 0.3), r("s03_ediz1", 0.3), r("s03_tug2", 0.4), ("s", "komik_boink", -12), r("s03_ege1", 0.3), r("s03_tug3", 0.8), ("p", 1.0),
        ("s", "dalga", -14), r("s03_ediz2", 0.4), r("s03_ege2", 1.4)], "komik", "ruzgar"),
 4: kur([("p", 1.5), r("s04_ayla1", 0.4), r("s04_ayla2", 0.5), r("s04_ediz1", 0.3), r("s04_tug1", 0.4), r("s04_ayla3", 0.6), ("s", "sasirma_cin", -10), r("s04_ege1", 0.3),
        ("s", "gizem_yankisi", -16), r("s04_ayla4", 1.4)], "gizem", "dalga"),
 5: kur([("p", 1.2), r("s05_pusat1", 0.3), r("s05_calkan1", 0.4), r("s05_ege1", 0.3), r("s05_tug1", 0.4), r("s05_pusat2", 0.6), ("s", "ayak_toprak", -14), ("p", 2.4),
        r("s05_calkan2", 0.3), r("s05_pusat3", 0.3), r("s05_calkan3", 1.2)], "komik", "dalga"),
 6: kur([("p", 1.5), r("s06_ege1", 0.5), r("s06_ege2", 0.6), r("s06_ediz1", 0.5), r("s06_ediz2", 0.4), ("p", 1.6), ("y", "kozi", "mutlu", -4), r("s06_ege3", 0.8),
        ("s", "ayak_toprak", -12), ("p", 1.6), r("s06_tug1", 1.2)], "duygusal", "cekirge"),
 7: kur([("s", "pompa", -13), ("p", 1.2), r("s07_ediz1", 0.4), r("s07_calkan1", 0.3), ("s", "pompa", -13), r("s07_pusat1", 0.4), r("s07_tug1", 0.3), r("s07_calkan2", 0.2), ("p", 0.9),
        r("s07_ege1", 0.1), ("s", "ag_firlatma", -6), ("p", 0.9)], "tehlike", "su_akinti", kuyruk=0.3),
 8: kur([("s", "pompa", -15), ("s", "ag_firlatma", -6, -0.5), ("p", 0.1), ("s", "su_sicrama", -5), ("p", 0.7), ("s", "kabarcik", -8), ("p", 0.6), ("y", "damlu", "cagri", -4), ("p", 0.6),
        r("s08_ege1", 0.4), ("y", "damlu", "isim", -3), ("p", 0.3), r("s08_ege2", 0.5), ("s", "su_sicrama", -6), ("p", 0.3),
        r("s08_ediz1", 0.3), r("s08_ege3", 0.1), ("y", "damlu", "guc", -3), ("p", 1.6), r("s08_ediz3", 0.2), ("s", "donusum", -4), ("p", 3.1), ("y", "kozi", "guc", -2), ("p", 0.8),
        r("s08_ediz4", 0.1), ("s", "alev_kasirgasi", -3), ("p", 2.3), r("s08_tug2", 0.3),
        r("s08_tug1", 0.1), ("s", "buz_donma", -6), ("p", 1.4), r("s08_pusat1", 0.3), r("s08_calkan1", 0.6), ("m", "zafer", -17), ("s", "zafer_zili", -12), ("y", "damlu", "mutlu", -4),
        r("s08_ege4", 1.4)], "mucadele", "su_akinti", mdb=-17),
 9: kur([("p", 1.5), r("s09_ayla1", 0.5), ("s", "gizem_yankisi", -14), r("s09_ayla2", 0.4), r("s09_ediz1", 0.6), r("s09_ayla3", 0.6), r("s09_tug1", 0.4), ("y", "damlu", "mutlu", -5),
        r("s09_ege1", 1.4)], "duygusal", "su_akinti"),
 10: kur([("p", 1.2), r("s10_ediz1", 0.4), ("y", "kozi", "mutlu", -5), r("s10_ege1", 0.5), ("y", "damlu", "cagri", -5), r("s10_ediz2", 0.6), r("s10_ege2", 0.5), r("s10_tug1", 0.8),
         ("m", "macera", -15), ("p", 8.0)], "gizem", "cekirge", kuyruk=2.0),
}
if __name__ == "__main__":
    out = D + "/ses"; os.makedirs(out, exist_ok=True); parts = []; toplam = 0
    for no, j in SAHNE.items():
        jf = f"{out}/sahne{no:02d}.json"; json.dump(j, open(jf, "w"), ensure_ascii=False, indent=1); w = f"{out}/sahne{no:02d}.wav"
        subprocess.run([sys.executable, SS + "/tools/mikser.py", jf, w], check=True); parts.append(w); toplam += j["sure"]; print(f"sahne {no:2d}: {j['sure']:5.1f} sn")
    open(out + "/liste.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "libmp3lame", "-q:a", "2", out + "/bolum2_sesli_animatik.mp3"], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "pcm_s16le", "-ar", "48000", out + "/bolum2_tam.wav"], check=True)
    print(f"toplam {toplam/60:.1f} dk")
