#!/usr/bin/env python3
"""Dino dizisi sesleri: çocuk tınılı referans seslerin klonlanmasıyla (Chatterbox Multilingual, MIT) doğal tonlamalı üretim.
Her satır için N aday üretilir; Whisper ile anlaşılırlık (WER) + tonlama zenginliği + hız puanıyla en iyisi seçilir. Devam ettirilebilir.
Kullanım: python tools/tts_kids.py <lines.json> [--n 2] [--only id1,id2] [--force]"""
import json, os, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ.setdefault("HF_HOME", os.path.join(ROOT, ".cache", "hf")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf, librosa, torch
from faster_whisper import WhisperModel
from tts import trim_silence, compress_pauses
from tts_refine import norm, wer, load16
from tts_natural import f0std
OUT = os.path.join(ROOT, "output", os.environ.get("KIDS_OUT", "dino-kids")); OUT = OUT; R = f"{OUT}/refs/"; L = f"{OUT}/lines/"; os.makedirs(L, exist_ok=True)
EMO = {  # exaggeration, cfg_weight
    "baby": (0.7, 0.32), "excited": (0.78, 0.30), "panic": (0.82, 0.28), "scared": (0.72, 0.33), "curious": (0.58, 0.38), "smug": (0.55, 0.40), "sleepy": (0.42, 0.45), "happy": (0.66, 0.34), "neutral": (0.5, 0.4)}
def main():
    lines = json.load(open(sys.argv[1], encoding="utf-8"))["lines"]; n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 2
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None; force = "--force" in sys.argv
    rep_f = f"{OUT}/report.json"; rep = json.load(open(rep_f)) if os.path.exists(rep_f) else {}
    todo = [l for l in lines if (only is None or l["id"] in only) and (force or not os.path.exists(L + l["id"] + ".wav") or rep.get(l["id"], {}).get("text") != l["text"])]
    print(len(todo), "satır üretilecek", flush=True)
    if not todo: return
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS; model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for ln in todo:
        ex, cfg = EMO.get(ln.get("emo"), EMO["neutral"]); best = None; t1 = time.time()
        for si in range(n):
            torch.manual_seed(1000 + sum(map(ord, ln["id"])) * 7 + 977 * (si + 1))
            w = model.generate(ln["text"], language_id="tr", audio_prompt_path=R + ln["who"] + ".wav", exaggeration=ex + 0.04 * si, cfg_weight=cfg, temperature=0.85)
            y = trim_silence(w.squeeze().numpy().astype(np.float32), model.sr); tmp = f"{OUT}/_c.wav"; sf.write(tmp, y, model.sr)
            segs, _ = asr.transcribe(load16(tmp), language="tr", beam_size=5, condition_on_previous_text=False); e = wer(norm(ln["text"]), norm(" ".join(s.text for s in segs)))
            try: fs = f0std(y, model.sr)
            except Exception: fs = 0.0
            dur = len(y) / model.sr; wps = len(ln["text"].split()) / dur
            score = -4.0 * e + 0.3 * min(fs, 5) - max(0, wps - 3.0) * 0.8 - max(0, 1.5 - wps) * 0.8
            print(f"  {ln['id']} aday{si}: WER={e:.2f} f0std={fs:.2f} hız={wps:.2f} skor={score:.2f}", flush=True)
            if best is None or score > best[0]: best = (score, y, e, fs, wps)
        sf.write(f"{OUT}/_best.wav", best[1], model.sr); p = compress_pauses(f"{OUT}/_best.wav", 0.28); y, sr = sf.read(p); sf.write(L + ln["id"] + ".wav", y, sr)
        f0, _, _ = librosa.pyin(y.astype(np.float32), fmin=100, fmax=700, sr=sr); rep[ln["id"]] = {"text": ln["text"], "who": ln["who"], "wer": round(best[2], 2), "wps": round(best[4], 2), "f0": round(float(np.nanmedian(f0))) if np.isfinite(f0).any() else 0, "dur": round(len(y) / sr, 2)}
        json.dump(rep, open(rep_f, "w"), ensure_ascii=False, indent=1)
        print(f"-> {ln['id']} [{ln['who']}] WER={best[2]:.2f} f0={rep[ln['id']]['f0']} dur={rep[ln['id']]['dur']}s ({time.time()-t1:.0f}s)", flush=True)
if __name__ == "__main__": main()
