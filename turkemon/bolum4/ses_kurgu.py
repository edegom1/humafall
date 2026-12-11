#!/usr/bin/env python3
"""Bölüm 4 sesli kurgu: replikler (gerçek sürelerle) + aksiyon aralıkları + müzik/ortam/efekt/yaratık olayları → ses/sahneNN.json/.wav, bolum4_tam.wav.
Görüntü (studio/scripts/bolum_veri.py 4) bu zaman çizelgesinden senkronlanır. Kullanım: python ses_kurgu.py (ses_sistemi venv'i ile).
B4_DIR: replik klasörü (varsayılan bolum4_v4_duzenli). B4_TASLAK=1: ses dosyası yoksa süre metinden tahmin edilir, miks yapılmaz (görüntü denemesi).
Zaman kartları seslendirilir (STANDART 1.5): sahne 0 'Bu sabah...' (b4s00_ediz2) ve sahne 17 'O gece...' (b4s09_ediz1); anı kartları (sahne 10, 12, 14) Deha/Karan'ın sesiyle.
Kapanış sırası (seri standardı): final → merak (uçurum) → karakter CTA + yorum sorusu → sonraki bölüm tanıtımı → yayın günü (Cumartesi & Pazar 11:00)."""
import json, os, subprocess, sys, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); SS = D + "/../ses_sistemi"; K = SS + "/kutuphane/"; DIR = os.environ.get("B4_DIR", "bolum4_v4_duzenli")
L = {l["id"]: l for l in json.load(open(D + "/replikler.json", encoding="utf-8"))["lines"]}
L3 = {l["id"]: l for l in json.load(open(D + "/../bolum3/replikler.json", encoding="utf-8"))["lines"]}  # anı sahnesinde Bölüm 3 kayıtları aynen
PAN = dict(ediz=-0.3, ege=0.4, tug=0.15, ayla=0.1, deha=-0.2, karan=-0.35, alya=0.25, golge=0.0, calkan=0.3, pusat=0.4)
TASLAK = os.environ.get("B4_TASLAK") == "1"
def dur(p, metin=""):
    if TASLAK and not os.path.exists(K + p): return 0.45 + 0.075 * len(metin.replace("|", ""))
    return sf.info(K + p).duration
def kur(adimlar, muzik, ortam, mdb=-19, odb=-24, giris=0.6, kuyruk=2.0):
    """('r', id, ara) replik | ('p', sn) sessiz an | ('y', kim, ses, db) yaratık | ('s', sfx, db, ofset) efekt | ('m', cue, db) müzik değişimi"""
    ev = []; t = giris; mstart = 0.0; mcue = muzik; mlist = []
    for a in adimlar:
        if a[0] == "r":
            b3 = a[1].startswith("b3"); l = (L3 if b3 else L)[a[1]]; dd = "bolum3_v4_duzenli" if b3 else DIR
            e = dict(k="B", dir=dd, who=l["who"], id="v2_" + a[1], t=round(t, 2), pan=PAN[l["who"]]); d = dur(f"{dd}/{l['who']}/v2_{a[1]}.wav", l["text"])
            if TASLAK: e["d"] = round(d, 2)
            ev.append(e); t += d + (a[2] if len(a) > 2 else 0.25)
        elif a[0] == "p": t += a[1]
        elif a[0] == "y": ev.append(dict(k="y", who=a[1], id=a[2], t=round(t, 2), db=a[3] if len(a) > 3 else -4, pan=-0.4)); t += 0.15
        elif a[0] == "s": ev.append(dict(k="s", id=a[1], t=round(t + (a[3] if len(a) > 3 else 0), 2), db=a[2], pan=0.0))
        elif a[0] == "m": mlist.append((mcue, mstart, t, mdb)); mcue, mstart = a[1], t; mdb = a[2] if len(a) > 2 else mdb
    S = t + kuyruk; mlist.append((mcue, mstart, S, mdb))
    for (c, a, b, db) in mlist:
        if c: ev.append(dict(k="m", id=c, t=round(a, 2), db=db, sure=round(b - a, 2), dongu=True, fi=1.0, fo=1.5))
    if ortam: ev.append(dict(k="o", id=ortam, t=0, db=odb, sure=round(S, 2), dongu=True, fi=1.0, fo=1.5))
    return dict(sure=round(S, 2), olaylar=ev)
r = lambda i, a=0.25: ("r", "b4" + i, a)
SAHNE = {
 # 0 — KANCA: gölge kristali almış → "Dur!" → donma → 'BU SABAH...' kartı + Ediz'in anlatıcı sesi (kural: kart seslendirilir)
 0: kur([r("s00_ediz1", 0.2), ("s", "kristal", -13), r("s00_golge1", 0.3), ("y", "kozi", "saldiri_oncesi", -6), r("s00_ege1", 0.1), ("p", 0.7),
        ("m", None), ("s", "gizem_yankisi", -12), ("p", 1.0), r("s00_ediz2", 0.0), ("p", 1.3)], "tehlike", "cekirge", mdb=-17, odb=-28, giris=0.35, kuyruk=0.3),
 # 1 — LOGO (≈3 sn, temiz)
 1: kur([("s", "gong", -12), ("p", 0.9), ("y", "kozi", "isim", -4), ("p", 0.6), ("y", "damlu", "isim", -5), ("p", 0.9)], "macera", None, mdb=-14, giris=0.2, kuyruk=0.2),
 # 2 — Nişan sabahı: Pınar Nişanı; Tuğ yok; Tuğ'un notu
 2: kur([("p", 1.0), r("s02_ayla1", 0.2), ("s", "kristal", -14), ("p", 0.6), r("s02_ediz1", 0.2), ("y", "kozi", "mutlu", -7), ("p", 0.4), r("s02_karan1", 0.3), r("s02_ege1", 0.2), ("s", "komik_boink", -14), ("p", 0.3),
        r("s02_alya1", 0.7), ("m", "gizem", -19), r("s02_deha1", 0.5), r("s02_ayla2", 0.4), ("s", "kagit", -12), ("p", 0.8), r("s02_ediz2", 0.5), ("s", "kagit", -14), ("p", 0.5),
        r("s02_ediz3", 0.9), r("s02_ege2", 0.5), r("s02_ediz4", 1.4)], "macera", "kalabalik", odb=-31),
 # 3 — Deha'nın haritası (12 nokta) + iki çanta planı
 3: kur([("s", "ayak_toprak", -16), ("p", 1.4), r("s03_deha1", 0.4), ("s", "kagit", -13), ("p", 0.8), r("s03_karan1", 0.3), r("s03_deha2", 0.4), r("s03_ege3", 0.6), r("s03_alya1", 0.4), r("s03_deha3", 0.4),
        r("s03_ediz1", 0.5), r("s03_ege1", 0.2), ("y", "kozi", "mutlu", -8), ("p", 0.5), ("m", "macera", -19), r("s03_deha4", 0.4), r("s03_alya2", 0.4), r("s03_deha5", 0.4),
        r("s03_ege2", 0.2), ("y", "damlu", "mutlu", -7), ("p", 0.4), r("s03_karan2", 0.4), r("s03_ediz2", 0.3), ("y", "kozi", "isim", -6), ("p", 1.4)], "gizem", "kalabalik", mdb=-20, odb=-31),
 # 4 — Bahçe (sabah): Közi kristali çıkarır, kese boynuna; Ege'nin fazla mavi taşı
 4: kur([("p", 1.6), r("s04_ediz1", 0.4), ("y", "kozi", "isim", -8), ("p", 0.6), ("s", "kazma", -11), ("p", 1.7), ("s", "kristal", -11), ("p", 0.5), r("s04_karan1", 0.4),
        r("s04_ediz2", 0.3), ("s", "kagit", -17), ("p", 1.2), ("y", "kozi", "mutlu", -7), ("p", 0.6), r("s04_ege1", 0.3), r("s04_alya1", 0.3), ("s", "komik_boink", -15), ("p", 0.3),
        r("s04_deha1", 0.4), r("s04_ege3", 1.5)], "komik", "cekirge", mdb=-20, odb=-28),
 # 5 — Falcılar: Çalkan & Pusat; Pusat çantayı kapar
 5: kur([("p", 1.2), r("s05_pusat1", 0.3), r("s05_calkan1", 0.4), r("s05_ege1", 0.3), r("s05_deha1", 0.4), ("s", "komik_boink", -15), ("p", 0.3), r("s05_ege2", 0.4),
        r("s05_pusat2", 0.3), ("s", "sasirma_cin", -14), ("p", 0.2), r("s05_calkan2", 0.1), ("s", "kosu", -9), ("p", 1.3), ("m", "mucadele", -18), r("s05_ege3", 0.2),
        r("s05_karan1", 0.1), ("y", "kangalas", "isim", -5), ("p", 0.5), r("s05_ediz1", 1.0)], "komik", "kalabalik", mdb=-19, odb=-30),
 # 6 — Kovalamaca: Çakır keser, Damlu kaydırır, Kangalaş siper; boyalı taş; 'Sarı Göz'; duman
 6: kur([("s", "kosu", -10), ("p", 1.4), r("s06_alya1", 0.05), ("y", "cakir", "guc", -3), ("s", "elektrik", -9), ("p", 1.4), r("s06_calkan1", 0.1), r("s06_pusat1", 0.2), r("s06_calkan4", 0.3), ("s", "komik_boink", -14), ("p", 0.4),
        r("s06_ege1", 0.05), ("y", "damlu", "guc", -3), ("s", "su_sicrama", -8, 0.5), ("p", 1.1), ("s", "kayma", -7), ("p", 1.3), r("s06_karan1", 0.05), ("y", "kangalas", "saldiri_oncesi", -6),
        ("s", "toprak_siper", -5), ("p", 1.5), ("s", "darbe", -12), ("p", 0.8), ("m", "komik", -18), r("s06_pusat2", 0.4), r("s06_calkan2", 0.3), r("s06_ege2", 0.3), r("s06_deha1", 0.4),
        r("s06_pusat3", 0.2), r("s06_calkan3", 0.1), ("s", "patlama", -15), ("s", "buhar", -10), ("p", 2.2), r("s06_alya2", 0.4), r("s06_karan2", 1.5)], "mucadele", "ruzgar", mdb=-19, odb=-30),
 # 7 — Zeytinlik (gün batımı): Tuğ'u konuşurlar; Karan'ın korkusu; Közi hırlar
 7: kur([("s", "ayak_cim", -15), ("p", 2.2), r("s07_ege1", 0.5), r("s07_ediz1", 0.6), r("s07_alya1", 0.6), r("s07_karan1", 0.6), r("s07_deha1", 0.5), r("s07_karan2", 0.8),
        ("s", "yaprak_hisirti", -11), ("y", "kozi", "saldiri_oncesi", -7), ("p", 1.5), r("s07_ediz2", 0.4), ("y", "nazarcik", "cagri", -8), ("p", 0.4), r("s07_deha2", 0.4), ("m", "tehlike", -20),
        r("s07_ediz3", 0.3), ("s", "kosu", -12), ("p", 2.2)], "duygusal", "cekirge", mdb=-20, odb=-29),
 # 8 — Pınar Sandığı (akşam): kristal sandığa; Ayla köye gider; nöbet
 8: kur([("p", 1.4), r("s08_ayla1", 0.3), ("s", "carpisma_tas", -15), ("s", "kristal", -13, 0.3), ("p", 0.9), r("s08_ediz1", 0.4), ("y", "kozi", "isim", -8), ("p", 1.5), ("s", "kristal", -14), ("p", 0.7),
        ("s", "carpisma_tas", -14), ("p", 0.8), r("s08_ayla2", 0.5), ("s", "ayak_toprak", -16), ("p", 1.0), r("s08_alya1", 0.3), r("s08_karan1", 0.3), r("s08_ege1", 0.3), ("s", "komik_boink", -15), ("p", 0.2),
        r("s08_karan2", 1.5)], "gizem", "su_akinti", mdb=-20, odb=-30),
 # 9 — Nöbet başında: Ege sorar; Deha başlar
 9: kur([("p", 0.8), ("s", "su_akinti", -24), r("a1_ege1", 0.4), r("a1_alya1", 0.4), r("a1_karan1", 0.3), ("s", "komik_boink", -18), ("p", 0.3), r("a1_deha1", 0.6), ("p", 0.6)], "duygusal", "su_akinti", mdb=-21, odb=-27),
 # 10 — KART 'ÜÇ YIL ÖNCE...' (Deha okur)
 10: kur([("s", "gizem_yankisi", -16), ("p", 0.5), r("a2_deha1", 0.0), ("p", 1.0)], "duygusal", None, mdb=-22, giris=0.5, kuyruk=0.4),
 # 11 — ANI: camcı tezgâhı → Nazarcık
 11: kur([("p", 0.6), ("s", "kristal", -14), r("a3_deha1", 0.2), ("y", "nazarcik", "cagri", -9), ("s", "kanat_cirpma", -13), ("p", 0.6), r("a3_deha2", 0.2), ("s", "kanat_cirpma", -14), ("y", "nazarcik", "cagri", -10), ("p", 0.8),
         r("a3_deha3", 0.5), r("a3_deha4", 0.6), ("m", "duygusal", -21), r("a3_deha5", 0.5), ("y", "nazarcik", "cagri", -14), ("s", "kristal", -18), ("p", 1.2), r("a3_deha6", 1.0)], "macera", "kalabalik", mdb=-21, odb=-30),
 # 12 — KART 'İKİ YIL ÖNCE...' (Karan okur)
 12: kur([("s", "ruzgar", -18), ("p", 0.5), r("a4_karan1", 0.0), ("p", 1.0)], "duygusal", None, mdb=-23, giris=0.5, kuyruk=0.4),
 # 13 — ANI: yayla fırtınası → Kangalaş; Deha ile tanışma
 13: kur([("p", 0.8), r("a5_karan1", 0.3), ("y", "kangalas", "isim", -18), ("p", 0.7), r("a5_karan2", 0.3), ("s", "ayak_toprak", -14), r("a5_deha1", 0.2), r("a5_karan3", 0.3), r("a5_deha2", 0.4),
         ("s", "carpisma_tas", -10), ("p", 0.9), r("a5_karan4", 0.4), r("a5_deha3", 0.2), ("s", "carpisma_tas", -9), ("p", 0.9), ("y", "kangalas", "mutlu", -12), ("p", 0.6), r("a5_karan5", 0.3),
         ("m", "mucadele", -19), ("s", "kayma", -10), ("p", 0.3), r("a5_deha4", 0.1), ("y", "kangalas", "guc", -4), ("s", "toprak_siper", -6), ("p", 0.55), ("s", "darbe", -8), ("p", 1.6),
         ("m", "duygusal", -21), r("a5_karan6", 0.5), ("y", "kangalas", "mutlu", -11), ("p", 0.4), r("a5_karan7", 1.2)], "tehlike", "ruzgar", mdb=-20, odb=-24),
 # 14 — KART 'İLK AHİT'TEN ÖNCE...' (Deha okur)
 14: kur([("s", "gizem_yankisi", -17), ("p", 0.5), r("a6_deha1", 0.0), ("p", 1.0)], "duygusal", None, mdb=-23, giris=0.5, kuyruk=0.4),
 # 15 — ANI: çarşıda tanışma (Bölüm 3 kayıtları aynen)
 15: kur([("p", 0.8), r("a7_deha1", 0.3), r("a7_karan1", 0.3), r("a7_deha2", 0.6), ("s", "ayak_toprak", -15), ("p", 0.8), ("r", "b3s03_deha1", 0.4), ("s", "kosu", -14), ("p", 0.5), ("r", "b3s03_karan1", 0.4), ("p", 0.4),
         ("r", "b3s03_karan2", 1.0)], "komik", "kalabalik", mdb=-21, odb=-30),
 # 16 — Bugüne dönüş
 16: kur([("p", 0.8), r("a8_ediz1", 0.3), r("a8_deha1", 0.3), r("a8_ege1", 0.3), r("a8_deha2", 0.6), r("a8_karan1", 0.3), ("s", "komik_boink", -17), r("a8_alya1", 0.4), ("y", "kangalas", "mutlu", -12), ("p", 0.3),
         ("y", "nazarcik", "cagri", -14), ("p", 0.5), r("a8_ediz2", 1.4)], "duygusal", "su_akinti", mdb=-21, odb=-27),
 # 17 — Kart: 'O GECE...' (Ediz anlatır)
 17: kur([("p", 0.9), r("s09_ediz1", 0.0), ("p", 1.3)], "gizem", "cekirge", mdb=-22, odb=-30, giris=0.3, kuyruk=0.4),
 # 18 — Gece pınarı: sandık açılır, kristal gölgeye uçar (KANCA anı, aynı kayıtlar), Alev Kuyruk, Nazar Işığı, Çakım Dalışı, Tuğ'un buzu, duman, Közi yakalar
 18: kur([("p", 2.2), r("s10_karan1", 0.4), ("s", "nefes", -14), ("p", 1.0), ("y", "kozi", "saldiri_oncesi", -9), ("p", 0.4), r("s10_ediz1", 0.6), ("s", "gizem_yankisi", -12), ("p", 0.5),
         ("s", "carpisma_tas", -14), ("s", "kristal", -11, 0.3), ("p", 1.3), r("s10_ediz2", 0.3), ("m", "tehlike", -17), ("p", 1.8),
         r("s00_ediz1", 0.2), r("s00_golge1", 0.3), r("s00_ege1", 0.3), r("s10_ediz3", 0.05), ("y", "kozi", "guc", -2), ("s", "ates_citirti", -7), ("p", 1.7),
         r("s10_golge1", 0.4), r("s10_deha1", 0.05), ("y", "nazarcik", "guc", -3), ("s", "donusum", -11), ("p", 1.3), r("s10_golge2", 0.3), r("s10_alya1", 0.05), ("y", "cakir", "guc", -3), ("s", "elektrik", -8), ("p", 1.7),
         r("s10_ege2", 0.1), r("s10_tug1", 0.05), ("y", "bozkul", "guc", -3), ("s", "buz_donma", -6), ("p", 1.4), r("s10_ediz4", 0.4), r("s10_golge3", 0.4), r("s10_tug2", 0.5), r("s10_golge4", 0.3),
         ("s", "patlama", -15), ("s", "buhar", -10), ("p", 0.7), r("s10_ediz5", 0.05), ("y", "kozi", "heyecan", -5), ("p", 1.5), ("m", "zafer", -18), r("s10_ege3", 0.3), r("s10_alya2", 1.5)], "tehlike", "cekirge", mdb=-19, odb=-28),
 # 19 — Tuğ: kısmi açıklama; yalnız gider; Ayla döner
 19: kur([("p", 1.0), r("s11_ediz1", 0.6), r("s11_tug1", 0.6), r("s11_ege1", 0.5), r("s11_deha1", 0.5), r("s11_tug2", 0.8), r("s11_ediz2", 0.5), r("s11_tug3", 0.6), r("s11_alya1", 0.6), r("s11_tug4", 0.4),
         ("s", "ayak_toprak", -15), ("y", "bozkul", "isim", -10), ("p", 3.0), r("s11_karan1", 0.5), r("s11_ege2", 0.8), ("s", "kosu", -14), ("p", 0.6), ("m", "macera", -20), r("s11_ayla1", 0.4), r("s11_ediz3", 0.2),
         ("y", "kozi", "mutlu", -6), ("p", 0.6), r("s11_ayla2", 1.5)], "duygusal", "cekirge", mdb=-19, odb=-29),
 # 20 — Uçurum: CLIFFHANGER — 'O çocuğun taşını gördünüz mü?'
 20: kur([("p", 1.5), r("s12_calkan1", 0.4), r("s12_pusat1", 0.4), ("s", "komik_boink", -17), ("p", 0.5), ("m", "gizem", -17), r("s12_golge1", 0.6), r("s12_calkan2", 0.5), r("s12_golge2", 0.6),
         r("s12_pusat2", 0.3), r("s12_calkan3", 0.3), ("s", "gizem_yankisi", -12), ("p", 1.8)], "tehlike", "ruzgar", mdb=-21, odb=-27, kuyruk=1.0),
 # 21 — Kapanış (şafak): taş parlar → Ege CTA + yorum sorusu → Deha tanıtım → Alya yayın günü → Ediz
 21: kur([("p", 1.0), ("s", "kristal", -15), ("p", 0.6), r("s13_ediz1", 0.5), r("s13_deha1", 0.6), ("m", "macera", -17), r("s13_ege1", 0.4), r("s13_deha2", 0.4), r("s13_alya1", 0.3),
         r("s13_ediz2", 0.2), ("y", "kozi", "isim", -6), ("p", 3.2)], "duygusal", "cekirge", mdb=-18, odb=-32, kuyruk=0.8),
}
if __name__ == "__main__":
    out = D + "/ses"; os.makedirs(out, exist_ok=True); parts = []; toplam = 0
    for no, j in SAHNE.items():
        jf = f"{out}/sahne{no:02d}.json"; json.dump(j, open(jf, "w"), ensure_ascii=False, indent=1); w = f"{out}/sahne{no:02d}.wav"
        if TASLAK: toplam += j["sure"]; print(f"sahne {no:2d}: {j['sure']:5.1f} sn (taslak)"); continue
        subprocess.run([sys.executable, SS + "/tools/mikser.py", jf, w], check=True); parts.append(w); toplam += j["sure"]; print(f"sahne {no:2d}: {j['sure']:5.1f} sn")
    if TASLAK: print(f"toplam {toplam/60:.1f} dk (taslak, miks yok)"); sys.exit(0)
    open(out + "/liste.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "pcm_s16le", "-ar", "48000", out + "/bolum4_tam.wav"], check=True)
    print(f"toplam {toplam/60:.1f} dk")
