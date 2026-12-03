#!/usr/bin/env python3
"""TTS iyileştirme: ASR'yi hakem kullanarak zayıf satırlar için alternatif cümle/tohum dener, en anlaşılır olanı seçer.
Seçilen metin script.json'daki 'text' alanına yazılır (altyazı ile ses aynı kalır).
Kullanım: python tools/tts_refine.py stories/<id> [--thr 0.12] [--seeds 3]"""
import json, os, sys, re, hashlib, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ.setdefault("HF_HOME", os.path.join(ROOT, ".cache", "hf"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf, librosa, torch
from faster_whisper import WhisperModel
from tts import trim_silence, process_voice
NUM = {"10": "on", "11": "on bir", "15": "on beş", "2": "iki", "2.": "ikinci", "1": "bir"}
def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower(); s = re.sub(r"[^\w\s]", " ", s); return [NUM.get(w, w) for w in s.split()]
def expand(ws): out = []; [out.extend(w.split()) for w in ws]; return out
def wer(ref, hyp):
    ref, hyp = expand(ref), expand(hyp); d = [[0] * (len(hyp) + 1) for _ in range(len(ref) + 1)]
    for i in range(len(ref) + 1): d[i][0] = i
    for j in range(len(hyp) + 1): d[0][j] = j
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hyp) + 1): d[i][j] = min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (ref[i-1] != hyp[j-1]))
    return d[-1][-1] / max(1, len(ref))
def load16(p):
    y, sr = sf.read(p); y = y if y.ndim == 1 else y.mean(1); return librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=16000)
def main():
    story = sys.argv[1]; thr = float(sys.argv[sys.argv.index("--thr") + 1]) if "--thr" in sys.argv else 0.12; nseed = int(sys.argv[sys.argv.index("--seeds") + 1]) if "--seeds" in sys.argv else 3
    sdir = os.path.join(ROOT, story); sp = os.path.join(sdir, "script.json"); script = json.load(open(sp, encoding="utf-8")); sid = script["id"]
    out = os.path.join(ROOT, "output", sid); raw_d = os.path.join(out, "audio", "ham"); pro_d = os.path.join(out, "audio", "satirlar")
    asr = WhisperModel("small", device="cpu", compute_type="int8"); rep = {r["id"]: r for r in json.load(open(os.path.join(out, "asr_report.json"), encoding="utf-8"))}
    bad = [ln for b in script["beats"] for ln in b["lines"] if ln["id"] in rep and wer(norm(ln["text"]), norm(rep[ln["id"]]["hyp"])) > thr]
    print("zayıf satırlar:", [l["id"] for l in bad], flush=True)
    if not bad: return
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); cache_f = os.path.join(out, "audio", "cache.json"); cache = json.load(open(cache_f))
    for ln in bad:
        v = script["voices"][ln["who"]]; cands = []; orig = ln["text"]
        texts = [orig] + [a for a in ln.get("alts", [])]
        best = (wer(norm(orig), norm(rep[ln["id"]]["hyp"])), orig, None, None)  # mevcut dosya
        print(f"\n{ln['id']}: mevcut WER={best[0]:.2f}", flush=True)
        for ti, text in enumerate(texts):
            for si in range(nseed):
                if ti == 0 and si == 0: continue
                seed = v.get("seed", 1) + sum(map(ord, ln["id"])) + 101 * (si + 1) + 7 * ti; torch.manual_seed(seed); t1 = time.time()
                w = model.generate(text, language_id=script["language"], exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"], temperature=v.get("temperature", 0.8))
                y = trim_silence(w.squeeze().numpy().astype(np.float32), model.sr); tmp = os.path.join(out, "audio", "_cand.wav"); sf.write(tmp, y, model.sr)
                segs, _ = asr.transcribe(load16(tmp), language="tr", beam_size=5, condition_on_previous_text=False); hyp = " ".join(s.text for s in segs).strip(); e = wer(norm(text), norm(hyp))
                print(f"   cand t{ti}s{si} WER={e:.2f} ({time.time()-t1:.0f}s) :: {hyp}", flush=True)
                if e < best[0] - 1e-9: best = (e, text, os.path.join(out, 'audio', f"_best_{ln['id']}.wav"), y); sf.write(best[2], y, model.sr)
                if e == 0: break
            if best[0] == 0: break
        if best[3] is not None:
            y = best[3]; rawp = os.path.join(raw_d, ln["id"] + ".wav"); sf.write(rawp, y, model.sr); process_voice(rawp, os.path.join(pro_d, ln["id"] + ".wav"), v)
            ln["text"] = best[1]; h = hashlib.sha1(json.dumps([ln["text"], v, script["language"]], sort_keys=True).encode()).hexdigest()[:12]; cache[ln["id"]] = h
            print(f"  -> {ln['id']} seçildi WER={best[0]:.2f}: {best[1]}", flush=True)
        else: print(f"  -> {ln['id']} mevcut korundu", flush=True)
    json.dump(script, open(sp, "w", encoding="utf-8"), ensure_ascii=False, indent=2); json.dump(cache, open(cache_f, "w"))
if __name__ == "__main__": main()
