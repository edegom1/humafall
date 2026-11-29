#!/usr/bin/env python3
"""Altyazı üretimi: script.json + timing.json (+ words.json) -> ASS (burn-in) ve SRT.
Kurallar: Türkçe yazım doğru metinden gelir (ASR'den değil); zamanlama ASR kelime zamanlarından/orantıdan; alt güvenli alan;
iki satırı geçmez; vurgulu kelimeler altın renk."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GOLD = "&H4AC8F3&"   # BGR: #F3C84A
def tr_lower(s): return s.replace("İ", "i").replace("I", "ı").lower()
def fmt_ass(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
def fmt_srt(t): h = int(t // 3600); m = int(t % 3600 // 60); s = int(t % 60); ms = int(round((t - int(t)) * 1000)); return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
def word_times(line, text, asr_words):
    words = text.split(); st, en = line["start"], line["end"]
    if asr_words and abs(len(asr_words) - len(words)) <= 2:  # ASR kelime zamanlarını orantılı eşle
        a0, a1 = asr_words[0]["s"], asr_words[-1]["e"]; span = max(1e-3, a1 - a0)
        # ASR kelime sınırlarını hizala (sayı farkı varsa indeksle ölçekle)
        out = []
        for i, w in enumerate(words):
            j = min(len(asr_words) - 1, int(round(i * (len(asr_words) - 1) / max(1, len(words) - 1)))) if len(words) > 1 else 0
            out.append((w, st + asr_words[j]["s"], st + asr_words[j]["e"]))
        return out
    wts = [len(re.sub(r"\W", "", w)) + (4 if re.search(r"[.!?]$", w) else 2 if w.endswith(",") else 0) + 1 for w in words]; tot = sum(wts); out = []; t = st
    for w, k in zip(words, wts): d = (en - st) * k / tot; out.append((w, t, t + d)); t += d
    return out
def chunk(words, max_chars=21, max_lines=2):
    """Kelimeleri en çok 2 satır, satır başına ~21 karakter olacak şekilde gruplar; cümle sonunda böler."""
    chunks = []; cur = []; 
    def width(ws): return sum(len(w[0]) for w in ws) + max(0, len(ws) - 1)
    for w in words:
        trial = cur + [w]
        # iki satıra sığacak mı? basit paketleme
        lines = []; ln = []
        for x in trial:
            if width(ln + [x]) <= max_chars or not ln: ln.append(x)
            else: lines.append(ln); ln = [x]
        lines.append(ln)
        if len(lines) > max_lines and cur: chunks.append(cur); cur = [w]
        else: cur = trial
        if re.search(r"[.!?]$", w[0]) and len(cur) >= 3: chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    # çok kısa son parçayı öncekiyle birleştir
    if len(chunks) > 1 and len(chunks[-1]) == 1 and width(chunks[-2] + chunks[-1]) <= max_chars * 2 + 2: chunks[-2] += chunks.pop()
    return chunks
def layout(ws, max_chars=21):
    lines = []; ln = []
    for x in ws:
        if sum(len(w[0]) for w in ln) + max(0, len(ln)) + len(x[0]) <= max_chars or not ln: ln.append(x)
        else: lines.append(ln); ln = [x]
    lines.append(ln)
    if len(lines) == 2 and len(lines[0]) > 1:  # dengeli bölme
        allw = lines[0] + lines[1]; best = None
        for i in range(1, len(allw)):
            a, b = allw[:i], allw[i:]; wa = sum(len(w[0]) for w in a) + len(a) - 1; wb = sum(len(w[0]) for w in b) + len(b) - 1
            if max(wa, wb) <= max_chars + 3 and (best is None or abs(wa - wb) < best[0]): best = (abs(wa - wb), a, b)
        if best: lines = [best[1], best[2]]
    return lines
def emph_set(emph_phrases, words):
    flags = [False] * len(words); toks = [re.sub(r"[^\wİıĞğŞşÖöÜüÇç]", "", tr_lower(w[0])) for w in words]
    for ph in emph_phrases:
        pt = [re.sub(r"[^\wİıĞğŞşÖöÜüÇç]", "", tr_lower(p)) for p in ph.split()]
        for i in range(len(toks) - len(pt) + 1):
            if toks[i:i + len(pt)] == pt: [flags.__setitem__(i + k, True) for k in range(len(pt))]
    return flags
def build(sdir):
    script = json.load(open(os.path.join(sdir, "script.json"), encoding="utf-8")); sid = script["id"]; out = os.path.join(ROOT, "output", sid)
    timing = json.load(open(os.path.join(out, "timing.json"), encoding="utf-8")); wpath = os.path.join(out, "words.json"); words = json.load(open(wpath, encoding="utf-8")) if os.path.exists(wpath) else {}
    emph = script.get("emphasis", []); nosub = set(script.get("no_subtitle", []))
    hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Anlatici,Inter,70,&H00FFFFFF,&H00FFFFFF,&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,7,3,2,90,90,430,1
Style: Konusma,Inter,70,&H00E6F6FF,&H00E6F6FF,&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,7,3,2,90,90,430,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []; srt = []; n = 0
    for lid, l in timing["lines"].items():
        if lid in nosub: continue
        ws = word_times(l, l["text"], words.get(lid)); style = "Anlatici" if l["who"] == "anlatici" else "Konusma"
        ln_emph = next((ln.get("emph", []) for b in script["beats"] for ln in b["lines"] if ln["id"] == lid), []) + emph
        for ch in chunk(ws):
            flags = emph_set(ln_emph, ch); st = ch[0][1] - 0.05; en = ch[-1][2] + 0.18
            lines = layout(ch); idx = 0; parts = []
            for ln in lines:
                toks = []
                for w in ln:
                    t = w[0]
                    if flags[idx]: t = "{\\c" + GOLD + "\\fscx108\\fscy108}" + t + "{\\c\\fscx100\\fscy100}"
                    toks.append(t); idx += 1
                parts.append(" ".join(toks))
            text = "\\N".join(parts); n += 1
            ev.append(f"Dialogue: 0,{fmt_ass(max(0, st))},{fmt_ass(en)},{style},,0,0,0,,{{\\fad(60,70)\\fscx93\\fscy93\\t(0,130,\\fscx100\\fscy100)}}{text}")
            srt.append(f"{n}\n{fmt_srt(max(0, st))} --> {fmt_srt(en)}\n" + "\n".join(" ".join(w[0] for w in ln) for ln in lines) + "\n")
    # çakışmaları temizle: bir sonrakinin başlangıcı öncekinin bitişini keser
    open(os.path.join(out, "altyazi.ass"), "w", encoding="utf-8").write(hdr + "\n".join(ev) + "\n"); open(os.path.join(out, "altyazi.srt"), "w", encoding="utf-8").write("\n".join(srt))
    print(f"altyazı: {n} parça -> altyazi.ass / altyazi.srt")
if __name__ == "__main__": build(os.path.join(ROOT, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1])
