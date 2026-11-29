#!/usr/bin/env python3
"""TTS kalite kontrolü + kelime düzeyi zamanlama: Whisper ile her satırı geri yazıya çevirir,
beklenen metinle karşılaştırır (WER) ve altyazı için kelime zamanlarını words.json'a yazar.
Kullanım: python tools/asr_check.py stories/<id> [--model small]"""
import json, os, sys, re, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ.setdefault("HF_HOME", os.path.join(ROOT, ".cache", "hf"))
from faster_whisper import WhisperModel
import numpy as np, soundfile as sf, librosa
def load16(p):
    y, sr = sf.read(p); y = y if y.ndim == 1 else y.mean(1); return librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=16000)
def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower(); s = re.sub(r"[^\w\s]", " ", s); return s.split()
def wer(ref, hyp):
    d = [[0] * (len(hyp) + 1) for _ in range(len(ref) + 1)]
    for i in range(len(ref) + 1): d[i][0] = i
    for j in range(len(hyp) + 1): d[0][j] = j
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hyp) + 1): d[i][j] = min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (ref[i-1] != hyp[j-1]))
    return d[-1][-1] / max(1, len(ref))
def main():
    story = sys.argv[1]; model_name = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "small"
    sdir = os.path.join(ROOT, story); script = json.load(open(os.path.join(sdir, "script.json"), encoding="utf-8")); sid = script["id"]
    out = os.path.join(ROOT, "output", sid); timing = json.load(open(os.path.join(out, "timing.json"), encoding="utf-8"))
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    words = {}; rep = []
    for b in script["beats"]:
        for ln in b["lines"]:
            p = os.path.join(out, "audio", "satirlar", ln["id"] + ".wav")
            segs, _ = model.transcribe(load16(p), language="tr", word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
            ws = []; txt = []
            for sg in segs:
                txt.append(sg.text)
                for w in sg.words: ws.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
            hyp = " ".join(txt).strip(); e = wer(norm(ln["text"]), norm(hyp)); words[ln["id"]] = ws
            rep.append({"id": ln["id"], "who": ln["who"], "wer": round(e, 3), "ref": ln["text"], "hyp": hyp})
            print(f"{ln['id']} [{ln['who']}] WER={e:.2f}\n   ref: {ln['text']}\n   hyp: {hyp}", flush=True)
    json.dump(words, open(os.path.join(out, "words.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(rep, open(os.path.join(out, "asr_report.json"), "w"), ensure_ascii=False, indent=1)
    avg = sum(r["wer"] for r in rep) / len(rep); print(f"\nOrtalama WER: {avg:.3f}")
main()
