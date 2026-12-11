#!/usr/bin/env python3
"""Kalite kontrol raporu: teknik şartlar, ses seviyesi, siyah/donuk kare, sessizlik, altyazı kuralları."""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def main():
    sid = sys.argv[1]; mp4 = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "output", sid, f"{sid}_final.mp4"); out = os.path.join(ROOT, "output", sid); rep = []; ok = True
    def chk(name, cond, detail=""): nonlocal ok; ok &= bool(cond); rep.append(f"[{'OK ' if cond else 'HATA'}] {name} {detail}")
    pr = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4).stdout); v = [s for s in pr["streams"] if s["codec_type"] == "video"][0]; dur = float(pr["format"]["duration"])
    chk("çözünürlük 1080x1920", (v["width"], v["height"]) == (1080, 1920), f"{v['width']}x{v['height']}"); chk("süre 75-90 sn", 75 <= dur <= 90, f"{dur:.2f} sn"); chk("24 fps", v["r_frame_rate"] == "24/1", v["r_frame_rate"])
    l = run("ffmpeg", "-nostats", "-i", mp4, "-af", "loudnorm=print_format=json", "-f", "null", "-").stderr; m = re.search(r"\{[^{}]*input_i[^{}]*\}", l, re.S)
    if m: j = json.loads(m.group(0)); chk("ses seviyesi -19..-13 LUFS", -19 <= float(j["input_i"]) <= -13, f"{j['input_i']} LUFS, tepe {j['input_tp']} dBTP"); chk("tepe < -0.5 dBTP", float(j["input_tp"]) < -0.5)
    bl = run("ffmpeg", "-nostats", "-i", mp4, "-vf", "blackdetect=d=0.4:pix_th=0.06", "-an", "-f", "null", "-").stderr; blacks = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bl)
    chk("uzun siyah kare yok (kısa geçiş karartmaları serbest)", all(float(a) > dur - 8 or float(b) - float(a) <= 0.8 or float(a) < 0.1 for a, b in blacks), str(blacks))
    sil = run("ffmpeg", "-nostats", "-i", mp4, "-af", "silencedetect=n=-45dB:d=1.2", "-f", "null", "-").stderr; sils = re.findall(r"silence_start: ([\d.]+)", sil); chk("uzun ses boşluğu yok", len(sils) == 0, str(sils))
    # altyazı
    ass = open(os.path.join(out, "altyazi.ass"), encoding="utf-8").read().splitlines(); evs = [x for x in ass if x.startswith("Dialogue")]; bad = 0; prev_end = 0
    def tsec(s): h, m_, s_ = s.split(":"); return int(h) * 3600 + int(m_) * 60 + float(s_)
    for e in [x for x in evs if ",IntroCTA," not in x and ",IntroHook," not in x]:
        p = e.split(",", 9); st, en = tsec(p[1]), tsec(p[2]); txt = re.sub(r"\{[^}]*\}", "", p[9]); lines = txt.split("\\N")
        if len(lines) > 2 or any(len(x) > 26 for x in lines) or en - st < 0.6: bad += 1
    chk("altyazı: ≤2 satır, ≤26 karakter, ≥0,6 sn", bad == 0, f"{len(evs)} parça, {bad} sorunlu")
    timing = json.load(open(os.path.join(out, "timing.json"), encoding="utf-8")); h0 = timing["lines"][next(iter(timing["lines"]))]
    sc_ = json.load(open(os.path.join(ROOT, 'stories', sid, 'script.json'), encoding='utf-8'))
    if not sc_.get('qc_skip_hook'): chk("kanca: ilk 3 sn içinde konuşma başlıyor", h0["start"] < 0.5, f"ilk satır {h0['start']:.2f} sn")
    print("\n".join(rep)); open(os.path.join(out, "qc_raporu.txt"), "w", encoding="utf-8").write("\n".join(rep) + "\n"); print("GENEL:", "GEÇTİ" if ok else "SORUN VAR"); sys.exit(0 if ok else 1)
main()
