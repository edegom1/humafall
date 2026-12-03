#!/usr/bin/env python3
"""Türkçe TTS (Chatterbox Multilingual, MIT) — satır satır üretir, önbellekler, ses karakterini işler,
zaman çizelgesini (timing.json) ve dudak senkronu zarflarını (lipsync.json) çıkarır.
Kullanım: python tools/tts.py stories/<id> [--force]"""
import json, hashlib, os, sys, subprocess, time
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("HF_HOME", os.path.join(ROOT, ".cache", "hf"))

def trim_silence(y, sr, top_db=38, pad=0.06):
    import librosa
    _, idx = librosa.effects.trim(y, top_db=top_db, frame_length=1024, hop_length=256)
    a = max(0, idx[0] - int(pad * sr)); b = min(len(y), idx[1] + int(pad * sr))
    y = y[a:b].copy(); f = int(0.02 * sr)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y

def compress_pauses(path, max_gap=0.22, top_db=36):
    """Ses içindeki uzun sessizlikleri (max_gap'ten uzun) kısaltır; yapay uzatılmış 'Aaa...' ve boşlukları sıkılaştırır."""
    import librosa
    y, sr = sf.read(path); y = y if y.ndim == 1 else y.mean(1); iv = librosa.effects.split(y, top_db=top_db, frame_length=1024, hop_length=256)
    if len(iv) <= 1: return path
    out = []; gap = int(max_gap * sr); keep = int(0.04 * sr)
    for i, (a_, b_) in enumerate(iv):
        out.append(y[max(0, a_ - keep):min(len(y), b_ + keep)])
        if i + 1 < len(iv): sil = iv[i + 1][0] - b_; out.append(np.zeros(min(sil, gap) if sil > gap else sil, dtype=y.dtype))
    z = np.concatenate(out); tmp = path.replace('.wav', '_pc.wav'); sf.write(tmp, z, sr); return tmp

def process_voice(src, dst, v, tmul=1.0):
    """ffmpeg rubberband ile ses karakteri (perde/tempo/formant) + hafif EQ ve sıkıştırma."""
    pitch, tempo = v.get("pitch", 1.0), v.get("tempo", 1.0) * tmul; formant = v.get("formant", "preserved")
    af = f"rubberband=pitch={pitch}:tempo={tempo}:formant={formant}:pitchq=quality,highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=2"
    if v.get("compress_pauses"): src = compress_pauses(src, v.get("max_gap", 0.22))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af, "-ar", "48000", "-ac", "1", dst], check=True)

def envelope(path, fps=50):
    y, sr = sf.read(path); y = y if y.ndim == 1 else y.mean(1)
    hop = int(sr / fps); win = int(sr * 0.03); n = max(1, len(y) // hop)
    rms = np.array([np.sqrt(np.mean(y[i * hop:i * hop + win] ** 2) + 1e-12) for i in range(n)])
    rms = np.convolve(rms, np.ones(3) / 3, mode="same"); p = np.percentile(rms, 95) + 1e-9
    e = np.clip((rms / p - 0.10) / 0.9, 0, 1) ** 0.9
    return {"fps": fps, "env": [round(float(x), 3) for x in e]}

def main():
    story = sys.argv[1]; force = "--force" in sys.argv
    sdir = os.path.join(ROOT, story) if not os.path.isabs(story) else story
    script = json.load(open(os.path.join(sdir, "script.json"), encoding="utf-8")); sid = script["id"]
    out = os.path.join(ROOT, "output", sid); raw_d = os.path.join(out, "audio", "ham"); pro_d = os.path.join(out, "audio", "satirlar")
    os.makedirs(raw_d, exist_ok=True); os.makedirs(pro_d, exist_ok=True)
    cache_f = os.path.join(out, "audio", "cache.json"); cache = json.load(open(cache_f)) if os.path.exists(cache_f) else {}
    todo = []
    for b in script["beats"]:
        for ln in b["lines"]:
            v = script["voices"][ln["who"]]; h = hashlib.sha1(json.dumps([ln["text"], v, script["language"]], sort_keys=True).encode()).hexdigest()[:12]
            ln["_hash"] = h
            if force or cache.get(ln["id"]) != h or not os.path.exists(os.path.join(pro_d, ln["id"] + ".wav")): todo.append(ln)
    pc_f = os.path.join(out, "audio", "proc.json"); pc = json.load(open(pc_f)) if os.path.exists(pc_f) else {}
    todo_ids = {l["id"] for l in todo}
    for b in script["beats"]:
        for ln in b["lines"]:
            sig = f"{ln.get('tempo', 1.0)}|{json.dumps(script['voices'][ln['who']], sort_keys=True)}"
            if ln["id"] not in todo_ids and pc.get(ln["id"]) != sig and os.path.exists(os.path.join(raw_d, ln["id"] + ".wav")):
                process_voice(os.path.join(raw_d, ln["id"] + ".wav"), os.path.join(pro_d, ln["id"] + ".wav"), script["voices"][ln["who"]], ln.get("tempo", 1.0)); pc[ln["id"]] = sig; print("yeniden işlendi (tempo)", ln["id"], flush=True)
    json.dump(pc, open(pc_f, "w"))
    if todo:
        import torch
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        t0 = time.time(); model = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); print(f"model yüklendi {time.time()-t0:.1f}s", flush=True)
        for ln in todo:
            v = script["voices"][ln["who"]]; torch.manual_seed(v.get("seed", 1) + sum(map(ord, ln["id"])))
            t1 = time.time()
            w = model.generate(ln["text"], language_id=script["language"], exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"], temperature=v.get("temperature", 0.8))
            y = w.squeeze().numpy().astype(np.float32); y = trim_silence(y, model.sr)
            rawp = os.path.join(raw_d, ln["id"] + ".wav"); sf.write(rawp, y, model.sr)
            process_voice(rawp, os.path.join(pro_d, ln["id"] + ".wav"), v, ln.get("tempo", 1.0))
            cache[ln["id"]] = ln["_hash"]; json.dump(cache, open(cache_f, "w"))
            print(f"{ln['id']} [{ln['who']}] {len(y)/model.sr:.2f}s  üretim {time.time()-t1:.1f}s :: {ln['text'][:60]}", flush=True)
    # zaman çizelgesi + dudak zarfları
    timing = {"beats": {}, "lines": {}, "total": 0.0}; lip = {}; t = 0.0
    for b in script["beats"]:
        t += b.get("gap", 0.4); bs = t; first = True
        for ln in b["lines"]:
            p = os.path.join(pro_d, ln["id"] + ".wav"); info = sf.info(p); d = info.frames / info.samplerate
            if not first: t += ln.get("pause", 0.25)
            first = False
            timing["lines"][ln["id"]] = {"start": round(t, 3), "end": round(t + d, 3), "dur": round(d, 3), "who": ln["who"], "text": ln["text"], "beat": b["id"]}
            lip[ln["id"]] = envelope(p); t += d
        if not b["lines"]: t += b.get("silence", 0.0)
        timing["beats"][b["id"]] = {"start": round(bs, 3), "end": round(t, 3)}
    timing["total"] = round(t, 3)
    json.dump(timing, open(os.path.join(out, "timing.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(lip, open(os.path.join(out, "lipsync.json"), "w"))
    print("Toplam konuşma zaman çizelgesi:", timing["total"], "sn")

if __name__ == "__main__":
    main()
