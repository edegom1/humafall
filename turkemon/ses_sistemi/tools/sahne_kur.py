#!/usr/bin/env python3
"""Sahne zamanlaması repliklerin GERÇEK sürelerinden hesaplanır (elle boşluk bırakılmaz): her replik öncekinin bitişine göre başlar
(tepki aralığı 0.08-0.25 sn; bölme için eksi ofset). Efektler/Közi sesleri replik olaylarına bağlanır. Aynı replikler, aynı sıra, aynı müzik/efekt seti.
Kullanım: sahne_kur.py <diyalog_klasörü_kodu: d|D> <çıktı.json>"""
import sys, json, soundfile as sf, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = D + "/kutuphane/"; kind = sys.argv[1]; folder = {"d":"diyalog","D":"diyalog_duzenli","V":"diyalog_v3_duzenli"}[kind]
def dur(who, id_): y, sr = sf.read(f"{K}{folder}/{who}/v2_{id_}.wav"); return len(y) / sr
def sd(path):
    y, sr = sf.read(K + path); return len(y) / sr
ev = []; T = {}
def line(key, who, id_, start, pan, db=0): T[key] = (start, start + dur(who, id_)); ev.append(dict(k=kind, who=who, id="v2_" + id_, t=round(start, 2), pan=pan, db=db)); return T[key][1]
def fx(k, id_, t, db=0, pan=0.0, **kw): ev.append(dict(k=k, id=id_, t=round(t, 2), db=db, pan=pan, **kw)) if k != "y" else None
def cr(who, id_, t, db=-3, pan=0.0): ev.append(dict(k="y", who=who, id=id_, t=round(t, 2), db=db, pan=pan))
fx("s", "kosu", 0.2, -12, 0.5)
e1 = line("s01", "ege", "s01", 1.0, 0.45)
e2 = line("s02", "ediz", "s02", e1 + 0.10, -0.3); cr("kozi", "mutlu", e2 + 0.05, -3, -0.5)
e3 = line("s03", "ediz", "s03", e2 + 0.45, -0.3); fx("s", "homurtu", T["s03"][0] + 1.6, -9, 0.1); fx("s", "darbe", T["s03"][1] - 1.2, -17)
e4 = line("s04", "ege", "s04", e3 - 0.30, 0.5)                      # Ege, Ediz'in yarım kalan cümlesini böler
e5 = line("s05", "ediz", "s05", e4 + 0.08, -0.3)
e6 = line("s06", "ege", "s06", e5 + 0.15, 0.45); cr("kozi", "korku", T["s06"][0] + 1.0, -3, -0.5)
cr("bacali", "isim", e6 + 0.15, -2, 0.7); bs = e6 + 0.15 + sd("yaratiklar/bacali/isim.wav") + 0.05; cr("bacali", "saldiri_oncesi", bs, -3, 0.7)
e7 = line("s07", "ediz", "s07", bs + 0.5, -0.2)                      # hırıltının üstüne bağırır
fx("s", "carpisma_tas", bs + 1.0, -8, 0.5); cr("kozi", "saldiri_oncesi", T["s07"][0] + 0.9, -4, -0.4); fx("s", "guc_biriktirme", T["s07"][0] + 0.7, -8, -0.4)
g = T["s07"][1] - 0.2; cr("kozi", "guc", g, -4, -0.3); fx("s", "saldiri_firlatma", g + 0.9, -8, 0.2); fx("s", "patlama", g + 1.5, -6, 0.6); fx("s", "ates_puskurme", g + 1.5, -14, 0.5)
e8 = line("heyecan", "ediz", "ediz_heyecan", g + 2.5, -0.3); cr("kozi", "mutlu", T["heyecan"][0] + 0.9, -4, -0.5); fx("s", "zafer_zili", g + 2.4, -14)
e9 = line("sevinc", "ege", "ege_sevinc", e8 - 0.30, 0.45)
fx("s", "ayak_toprak", e9 - 0.2, -14, 0.3); e10 = line("rekabet", "tug", "tug_rekabet", e9 + 0.30, 0.1)
e11 = line("ciddi", "tug", "tug_ciddi", e10 + 0.18, 0.1); cr("kozi", "korku", T["ciddi"][0] + 1.2, -4, -0.5)
e12 = line("sefkat", "ediz", "ediz_sefkat", e11 + 0.25, -0.3); fx("s", "gizem_yankisi", e12 - 0.6, -18)
S = round(e12 + 2.0, 2)
fx("o", "ruzgar", 0, -26, 0, sure=S, dongu=1, fo=2); fx("o", "yaprak_hisirti", 0, -24, 0, sure=S, dongu=1, fo=2)
fx("m", "macera", 0, -17, 0, sure=round(T["s02"][1] + 1.0, 1), fi=1.5, fo=2.5)
fx("m", "gizem", T["s03"][0] + 0.6, -19, 0, sure=round(T["s06"][1] - T["s03"][0] + 1.2, 1), fi=2.0, fo=2.5)
fx("m", "tehlike", e6 - 0.8, -18, 0, sure=3.5, fi=1.0, fo=1.0)
fx("m", "mucadele", bs + 0.4, -17, 0, sure=round(g - bs + 1.8, 1), fi=0.4, fo=2.0)
fx("m", "zafer", g + 2.3, -18, 0, sure=round(T["sevinc"][1] - g - 1.2, 1), fi=0.8, fo=2.0)
fx("m", "gizem", e9 + 0.1, -20, 0, sure=round(S - e9 - 0.1, 1), fi=2.0, fo=3.0)
json.dump(dict(sure=S, olaylar=ev), open(sys.argv[2], "w"), ensure_ascii=False, indent=1); print("sahne süresi", S)
