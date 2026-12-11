#!/usr/bin/env python3
"""Doğal tonlama seçimi: her satır için N aday üretir (ifadeli ayarlar), ASR ile anlaşılırlığı doğrular,
anlaşılır adaylar arasından f0 (perde) değişimi en zengin olanı seçer. Kullanım: python tools/tts_natural.py stories/<id> [--n 3]"""
import json, os, sys, hashlib, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ.setdefault("HF_HOME", os.path.join(ROOT, ".cache", "hf")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf, librosa, torch
from faster_whisper import WhisperModel
from tts import trim_silence, process_voice
from tts_refine import norm, wer, load16
def f0std(y, sr):
    y16 = librosa.resample(y, orig_sr=sr, target_sr=16000); f = librosa.yin(y16, fmin=70, fmax=330, sr=16000, frame_length=1024)
    e = librosa.feature.rms(y=y16, frame_length=1024, hop_length=256)[0][: len(f)]; m = e > 0.3 * np.median(e); st = 12 * np.log2(f[m] / np.median(f[m])); return float(np.std(st)) if len(st) > 5 else 0.0
def main():
    story = sys.argv[1]; n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 3
    sdir = os.path.join(ROOT, story); sp = os.path.join(sdir, "script.json"); script = json.load(open(sp, encoding="utf-8")); sid = script["id"]; out = os.path.join(ROOT, "output", sid)
    raw_d = os.path.join(out, "audio", "ham"); pro_d = os.path.join(out, "audio", "satirlar"); cache_f = os.path.join(out, "audio", "cache.json"); cache = json.load(open(cache_f))
    asr = WhisperModel("small", device="cpu", compute_type="int8"); from chatterbox.mtl_tts import ChatterboxMultilingualTTS; model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for b in script["beats"]:
        for ln in b["lines"]:
            v = script["voices"][ln["who"]]; best = None; t1 = time.time()
            for si in range(n):
                torch.manual_seed(v.get("seed", 1) + sum(map(ord, ln["id"])) + 977 * (si + 1))
                w = model.generate(ln["text"], language_id=script["language"], exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"], temperature=v.get("temperature", 0.8))
                y = trim_silence(w.squeeze().numpy().astype(np.float32), model.sr); tmp = os.path.join(out, "audio", "_c.wav"); sf.write(tmp, y, model.sr)
                segs, _ = asr.transcribe(load16(tmp), language="tr", beam_size=5, condition_on_previous_text=False); e = wer(norm(ln["text"]), norm(" ".join(s.text for s in segs))); fs = f0std(y, model.sr)
                dur = len(y) / model.sr; wps = len(ln["text"].split()) / dur
                score = (-4.0 * e) + fs * 0.35 - max(0, wps - 2.9) * 0.8   # anlaşılırlık > tonlama zenginliği > hız
                print(f"  {ln['id']} aday{si}: WER={e:.2f} f0std={fs:.2f}st hız={wps:.2f}w/s skor={score:.2f}", flush=True)
                if best is None or score > best[0]: best = (score, y, e, fs)
            sf.write(os.path.join(raw_d, ln["id"] + ".wav"), best[1], model.sr); process_voice(os.path.join(raw_d, ln["id"] + ".wav"), os.path.join(pro_d, ln["id"] + ".wav"), v, ln.get("tempo", 1.0))
            cache[ln["id"]] = hashlib.sha1(json.dumps([ln["text"], v, script["language"]], sort_keys=True).encode()).hexdigest()[:12]; json.dump(cache, open(cache_f, "w"))
            print(f"-> {ln['id']} seçildi WER={best[2]:.2f} f0std={best[3]:.2f} ({time.time()-t1:.0f}s)", flush=True)
if __name__ == "__main__": main()
