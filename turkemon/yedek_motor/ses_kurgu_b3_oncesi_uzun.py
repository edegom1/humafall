#!/usr/bin/env python3
"""Bölüm 3 sesli kurgu: replikler (gerçek sürelerle) + aksiyon aralıkları + müzik/ortam/efekt/yaratık olayları → ses/sahneNN.json/.wav, bolum3_tam.wav.
Görüntü (studio/scripts/bolum_veri.py 3) bu zaman çizelgesinden senkronlanır. Kullanım: python ses_kurgu.py (ses_sistemi venv'i ile).
Kapanış sırası (seri standardı): final → merak (gölge) → karakter CTA + yorum sorusu → sonraki bölüm tanıtımı → yayın günü (Cumartesi & Pazar 11:00)."""
import json, os, subprocess, sys, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); SS = D + "/../ses_sistemi"; K = SS + "/kutuphane/"; DIR = os.environ.get("B3_DIR", "bolum3_duzenli")
L = {l["id"]: l for l in json.load(open(D + "/replikler.json", encoding="utf-8"))["lines"]}
PAN = dict(ediz=-0.3, ege=0.4, tug=0.15, ayla=0.1, deha=-0.2, karan=-0.35, alya=0.25, mira=0.3, pars=0.35, baran=0.4, liva=0.3, golge=0.0)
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
r = lambda i, a=0.25: ("r", "b3" + i, a)
SAHNE = {
 # 0 — KANCA (ilk 3-5 sn): Tuğ rakip takımda, Bozkul saldırıyor → donma karesi → "Bir gün önce..."
 0: kur([r("s00_ediz1", 0.2), r("s00_tug1", 0.3), ("y", "bozkul", "saldiri_oncesi", -5), ("p", 0.3), r("s00_ege1", 0.1), ("y", "bozkul", "guc", -3), ("s", "buz_donma", -6),
        ("p", 1.5), ("m", None), ("s", "gizem_yankisi", -12), ("p", 2.4)], "tehlike", "kalabalik", mdb=-17, odb=-27, giris=0.35, kuyruk=0.3),
 # 1 — LOGO (≈3 sn, temiz)
 1: kur([("s", "gong", -12), ("p", 0.9), ("y", "kozi", "isim", -4), ("p", 0.6), ("y", "damlu", "isim", -5), ("p", 0.9)], "macera", None, mdb=-14, giris=0.2, kuyruk=0.2),
 # 2 — Meydan: 5 kişilik takım kuralı; Tuğ'un mor kâğıdı (ipucu)
 2: kur([("p", 1.0), r("s02_ayla1", 0.4), r("s02_ayla2", 0.5), r("s02_ediz1", 0.3), r("s02_ege1", 0.2), ("s", "komik_boink", -14), ("p", 0.3), r("s02_ediz2", 0.4), ("s", "kagit", -12), ("p", 0.3),
        r("s02_tug1", 0.5), r("s02_ege2", 0.4), r("s02_tug2", 1.2)], "macera", "cekirge", odb=-28),
 # 3 — Çarşı: Deha + Nazarcık, Karan + Kangalaş katılır; takım adı Közpınar; Tuğ kayıt kâğıdını götürür
 3: kur([("s", "ayak_toprak", -16), ("p", 2.8), r("s03_deha1", 0.3), ("y", "nazarcik", "isim", -6), ("p", 0.2), r("s03_deha2", 0.4), ("s", "kosu", -12), ("p", 2.3),
        ("y", "kangalas", "isim", -5), r("s03_karan1", 0.4), r("s03_karan2", 0.4), r("s03_ege3", 0.2), ("s", "komik_boink", -14), ("p", 0.3), r("s03_ediz3", 0.2), ("y", "kozi", "heyecan", -5),
        ("y", "damlu", "mutlu", -7), ("p", 0.5), r("s03_tug3", 0.3), ("s", "kagit", -12), ("p", 3.0)], "komik", "cekirge", odb=-28),
 # 4 — İhanet: panoda Tuğ'un adı Ayaz Takımı'nda
 4: kur([("p", 1.2), ("s", "sasirma_cin", -10), r("s04_ege4", 0.4), r("s04_mira1", 0.5), r("s04_ediz4", 0.5), r("s04_tug4", 0.7), ("m", "duygusal", -18), r("s04_ege5", 0.6),
        r("s04_mira2", 0.6), r("s04_karan3", 1.4)], "gizem", "ruzgar", odb=-30),
 # 5 — Arena kapısı: Alya + Çakır beşinci kişi olur
 5: kur([("p", 0.4), ("s", "kanat_cirpma", -10), ("y", "cakir", "isim", -5), ("p", 1.5), r("s05_alya1", 0.3), r("s05_alya2", 0.4), r("s05_deha3", 0.4), r("s05_ediz5", 0.3),
        ("y", "kozi", "heyecan", -6), ("p", 2.6), r("s05_ayla3", 1.0)], "macera", "kalabalik", odb=-30),
 # 6 — Arena: takım tanıtımı
 6: kur([("s", "gong", -9), ("p", 1.0), r("s06_ayla4", 0.3), ("s", "tezahurat", -15), ("p", 0.6), r("s06_pars1", 0.1), ("y", "kivrim", "isim", -5), ("p", 0.3), r("s06_liva1", 0.1),
        ("y", "lalen", "mutlu", -6), ("p", 0.3), r("s06_baran1", 0.1), ("y", "bacali", "isim", -5), ("p", 0.3), r("s06_karan4", 0.1), ("y", "kangalas", "isim", -5), ("p", 0.3), r("s06_alya3", 1.2)],
       "mucadele", "kalabalik", mdb=-21, odb=-25),
 # 7 — 1. düello: lav ↔ toprak siper, su ile soğutma, buhar, Bekçi Havlaması hücumu
 7: kur([("s", "duduk", -10), ("p", 1.0), r("s07_pars2", 0.1), ("y", "kivrim", "guc", -3), ("s", "lav", -6), ("p", 0.5), r("s07_karan5", 0.1), ("s", "toprak_siper", -5), ("p", 1.0),
        r("s07_deha4", 0.2), r("s07_ege6", 0.1), ("y", "damlu", "guc", -3), ("p", 0.7), ("s", "buhar", -6), ("p", 1.0), r("s07_baran2", 0.3), r("s07_karan6", 0.1),
        ("y", "kangalas", "guc", -2), ("s", "carpisma_tas", -7, 0.7), ("p", 1.7), ("y", "bacali", "korku", -7), ("p", 0.4), ("m", "zafer", -17), ("s", "zafer_zili", -12), ("s", "tezahurat", -13),
        ("p", 0.4), r("s07_ayla5", 1.2)], "mucadele", "kalabalik", mdb=-19, odb=-25),
 # 8 — 2. düello (gökyüzü): Göç Rüzgârı ↔ Çakım Dalışı; Mira rüzgârı ters çevirir
 8: kur([("s", "duduk", -10), ("p", 0.9), r("s08_mira3", 0.1), ("y", "leyla", "guc", -3), ("s", "kanat_cirpma", -7), ("p", 1.3), r("s08_alya4", 0.1), ("y", "cakir", "guc", -2), ("s", "elektrik", -7),
        ("p", 1.5), r("s08_deha5", 0.3), r("s08_mira4", 0.1), ("y", "leyla", "guc", -3), ("s", "kanat_cirpma", -7), ("p", 1.6), ("s", "darbe", -10), ("p", 0.5),
        ("m", "gizem", -18), ("s", "zafer_zili", -15), ("s", "tezahurat", -15), ("p", 0.4), r("s08_ayla6", 0.6), r("s08_alya5", 1.4)], "mucadele", "kalabalik", mdb=-19, odb=-25),
 # 9 — 3. düello: Ediz ↔ Tuğ; Kırağı Ulumu, "Onlar izliyor...", Kıvılcım Dansı → buz erir → Bozkul kayar
 9: kur([("s", "duduk", -10), ("p", 0.6), r("s09_ayla7", 0.3), r("s09_tug5", 0.1), ("y", "bozkul", "guc", -3), ("s", "buz_donma", -6), ("p", 1.2), ("y", "kozi", "korku", -5),
        r("s09_ediz6", 0.4), r("s09_ediz7", 0.5), ("m", "duygusal", -18), r("s09_tug6", 0.6), ("m", "mucadele", -17), r("s09_deha6", 0.3), r("s09_ediz8", 0.1),
        ("y", "kozi", "guc", -2), ("s", "ates_citirti", -6), ("p", 0.4), ("s", "buz_catlama", -8), ("p", 0.6), ("s", "kayma", -6), ("y", "bozkul", "korku", -6), ("p", 1.4),
        ("m", "zafer", -16), ("s", "zafer_zili", -10), ("s", "tezahurat", -11), ("p", 0.3), r("s09_ayla8", 1.6)], "mucadele", "kalabalik", mdb=-19, odb=-25),
 # 10 — Final → merak (gölge) → CTA + yorum sorusu → tanıtım → yayın günü
 10: kur([("p", 1.0), r("s10_ediz9", 0.5), r("s10_tug7", 0.6), ("s", "ayak_toprak", -14), ("p", 1.6), ("m", "gizem", -16), ("s", "gizem_yankisi", -12), ("p", 0.6),
         r("s10_golge1", 0.6), r("s10_ege7", 0.5), r("s10_ediz10", 0.8), ("m", "macera", -17), r("s10_alya6", 0.4), r("s10_deha7", 0.4), r("s10_karan7", 0.3), ("p", 3.6)],
        "duygusal", "kalabalik", mdb=-18, odb=-32, kuyruk=0.8),
}
if __name__ == "__main__":
    out = D + "/ses"; os.makedirs(out, exist_ok=True); parts = []; toplam = 0
    for no, j in SAHNE.items():
        jf = f"{out}/sahne{no:02d}.json"; json.dump(j, open(jf, "w"), ensure_ascii=False, indent=1); w = f"{out}/sahne{no:02d}.wav"
        subprocess.run([sys.executable, SS + "/tools/mikser.py", jf, w], check=True); parts.append(w); toplam += j["sure"]; print(f"sahne {no:2d}: {j['sure']:5.1f} sn")
    open(out + "/liste.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", out + "/liste.txt", "-c:a", "pcm_s16le", "-ar", "48000", out + "/bolum3_tam.wav"], check=True)
    print(f"toplam {toplam/60:.1f} dk")
