#!/usr/bin/env python3
"""script.json + sahneler.json + zaman çizelgesinden SENARYO.md ve SAHNE_PLANI.md üretir."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mmss(t): return f"{t:05.2f}".replace(".", ",") + " sn"
def main():
    sdir = os.path.join(ROOT, sys.argv[1]); sc = json.load(open(os.path.join(sdir, "script.json"), encoding="utf-8")); sid = sc["id"]
    tm = json.load(open(os.path.join(ROOT, "output", sid, "timing.json"), encoding="utf-8")); pl = json.load(open(os.path.join(sdir, "sahneler.json"), encoding="utf-8")); V = sc["voices"]
    s = [f"# {sc['title']} — Senaryo\n", f"**Özet:** {sc['logline']}\n", "**Karakterler:** Rıfat Amca (78, her pazar bankta), Selim (26, yeni güvenlik görevlisi), Cem (≈45, kapıdaki gri paltolu adam), hemşire ve ziyaretçi (figüran).\n",
         "**Ters köşe:** Herkes yaşlı adamın bir hastayı beklediğini sanır; mesele \"önce kim gelecek\" inadıdır ve beklenen kişi de aynı saatte binanın kapısında beklemektedir. Önceden yerleştirilen ayrıntılar: iki bardak çay, saksıya dökülen çay, 15:00 zili, kapı sensörünün önünde duran adam, soğumuş kâğıt bardak, aynı kaşlar, iki kamera.\n",
         "**Kıssa:** Bazı mesafeler, kilometreyle değil, atılmamış bir adımla ölçülür.\n", "---\n"]
    for p in pl:
        b = tm["beats"][p["beat"]]; s.append(f"## {p['ad']}  ({mmss(b['start'])} – {mmss(b['end'])})\n")
        beat = next(x for x in sc["beats"] if x["id"] == p["beat"])
        for ln in beat["lines"]: s.append(f"- **{V[ln['who']]['label']}:** {ln['text']}")
        if not beat["lines"]: s.append("- *(Diyalog yok — görsel/müzik anı)*")
        s.append("")
    s.append(f"## Kapanış kartı\n\n**Sen olsaydın, ilk adımı sen atar mıydın? Yorumda yaz.**\n"); open(os.path.join(sdir, "SENARYO.md"), "w", encoding="utf-8").write("\n".join(s))
    t = [f"# {sc['title']} — Sahne planı\n", "Format 9:16, 1080x1920, 24 fps. Süreler `timing.json`'dan (gerçek ses süreleri).\n"]
    for i, p in enumerate(pl, 1):
        b = tm["beats"][p["beat"]]; beat = next(x for x in sc["beats"] if x["id"] == p["beat"])
        t += [f"## Sahne {i}: {p['ad']}", f"- **Zaman:** {mmss(b['start'])} – {mmss(b['end'])}", f"- **Karakter konumları:** {p['konum']}", f"- **Kamera:** {p['kamera']}", f"- **Mimikler:** {p['mimik']}", f"- **Vücut hareketleri:** {p['hareket']}"]
        nar = [l["text"] for l in beat["lines"] if l["who"] == "anlatici"]; dia = [f"{V[l['who']]['label']}: {l['text']}" for l in beat["lines"] if l["who"] != "anlatici"]
        t += [f"- **Anlatıcı:** {' '.join(nar) if nar else '—'}", f"- **Diyaloglar:** {' / '.join(dia) if dia else '—'}", f"- **Arka plan sesleri:** {p['ses']}", f"- **Müzik:** {p['muzik']}", f"- **Geçiş:** {p['gecis']}\n"]
    open(os.path.join(sdir, "SAHNE_PLANI.md"), "w", encoding="utf-8").write("\n".join(t)); print("SENARYO.md, SAHNE_PLANI.md yazıldı")
main()
