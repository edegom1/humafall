#!/usr/bin/env python3
"""TÜRKEMON dublaj: Chatterbox (MIT) ile karakter referansını klonlayarak duygulu Türkçe replik üretir.
Her replik N aday -> Whisper doğruluğu + 'robotiklik' ölçütleri (perde hareketi, enerji dinamiği, hız, kırpılma) -> en iyi aday.
Çıktı: kutuphane/diyalog/<kim>/<id>.wav + rapor/<set>.json. Kullanım: dublaj.py metin/x.json [--n 3] [--only a,b] [--force]"""
import json, os, sys, time, subprocess
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KS = D + "/../../kissa-studio"
os.environ.setdefault("HF_HOME", KS + "/.cache/hf"); sys.path.insert(0, KS + "/tools")
import numpy as np, soundfile as sf, librosa, torch
from faster_whisper import WhisperModel
from tts import trim_silence, compress_pauses
from tts_refine import norm, wer, load16
P = json.load(open(D + "/sesler.json", encoding="utf-8")); CH, EM = P["karakterler"], P["duygu"]
def olc(y, sr):
    """Doğallık ölçütleri: f0 std (yarım ton), f0 aralığı, enerji dinamiği (dB std), kırpılma."""
    y16 = librosa.resample(y, orig_sr=sr, target_sr=16000)
    f = librosa.yin(y16, fmin=100, fmax=700, sr=16000, frame_length=1024)
    e = librosa.feature.rms(y=y16, frame_length=1024, hop_length=256)[0][:len(f)]; m = e > 0.3 * np.median(e)
    st = 12 * np.log2(f[m] / np.median(f[m])) if m.sum() > 5 else np.zeros(6)
    db = 20 * np.log10(e[m] + 1e-6) if m.sum() > 5 else np.zeros(6)
    return dict(f0std=float(np.std(st)), f0rng=float(np.percentile(st, 95) - np.percentile(st, 5)), dyn=float(np.std(db)), clip=float(np.mean(np.abs(y) > 0.98)), f0med=float(np.median(f[m])) if m.sum() > 5 else 0.0)
def robotik(o):
    """0..1: yüksek = robotik/düz. Düz perde + düz enerji = robotik."""
    return float(np.clip(1 - (o["f0rng"] / 9.0) * 0.6 - (o["dyn"] / 6.0) * 0.4, 0, 1))
def son(src, dst, v):
    af = f"{v['eq']},acompressor=threshold=-20dB:ratio=2.2:attack=8:release=90,loudnorm=I=-19:TP=-2:LRA=9"
    if abs(v.get("hiz", 1) - 1) > 0.01: af = f"atempo={v['hiz']}," + af
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af, "-ar", "24000", "-ac", "1", dst], check=True)
def main():
    set_ = json.load(open(sys.argv[1], encoding="utf-8")); lines = set_["lines"]; sid = set_["id"]
    n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 3
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None; force = "--force" in sys.argv
    rf = f"{D}/rapor/{sid}.json"; rep = json.load(open(rf)) if os.path.exists(rf) else {}
    todo = [l for l in lines if (only is None or l["id"] in only) and (force or rep.get(l["id"], {}).get("text") != l["text"] or not os.path.exists(f"{D}/kutuphane/diyalog/{l['who']}/{l['id']}.wav"))]
    print(len(todo), "replik", flush=True)
    if not todo: return
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS; model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    tmp = f"{D}/rapor/_t"; os.makedirs(tmp, exist_ok=True)
    for ln in todo:
        v = CH[ln["who"]]; ex, cfg = EM.get(ln.get("emo", "nötr"), EM["nötr"]); best = None; t1 = time.time()
        for si in range(n):
            torch.manual_seed(2000 + sum(map(ord, ln["id"])) * 7 + 977 * (si + 1))
            w = model.generate(ln["text"], language_id="tr", audio_prompt_path=f"{D}/kutuphane/referans/{ln['who']}.wav", exaggeration=min(1.0, ex + 0.04 * si), cfg_weight=cfg, temperature=0.9)
            y = trim_silence(w.squeeze().numpy().astype(np.float32), model.sr); sf.write(f"{tmp}/c.wav", y, model.sr)
            segs, _ = asr.transcribe(load16(f"{tmp}/c.wav"), language="tr", beam_size=5, condition_on_previous_text=False); e = wer(norm(ln["text"]), norm(" ".join(s.text for s in segs)))
            o = olc(y, model.sr); rb = robotik(o); dur = len(y) / model.sr; wps = len(ln["text"].split()) / dur
            score = -4.0 * e - 2.5 * rb - max(0, wps - 3.2) * 0.8 - max(0, 1.4 - wps) * 0.8 - 20 * o["clip"]
            print(f"  {ln['id']} a{si}: WER={e:.2f} f0rng={o['f0rng']:.1f}st dyn={o['dyn']:.1f}dB robotik={rb:.2f} hız={wps:.2f} skor={score:.2f}", flush=True)
            if best is None or score > best[0]: best = (score, y, e, o, rb, wps)
        os.makedirs(f"{D}/kutuphane/diyalog/{ln['who']}", exist_ok=True)
        sf.write(f"{tmp}/b.wav", best[1], model.sr); pth = compress_pauses(f"{tmp}/b.wav", 0.30)
        son(pth, f"{D}/kutuphane/diyalog/{ln['who']}/{ln['id']}.wav", v)
        yy, sr = sf.read(f"{D}/kutuphane/diyalog/{ln['who']}/{ln['id']}.wav")
        rep[ln["id"]] = dict(text=ln["text"], who=ln["who"], emo=ln.get("emo"), wer=round(best[2], 2), robotik=round(best[4], 2), f0med=round(best[3]["f0med"]), f0rng=round(best[3]["f0rng"], 1), dyn=round(best[3]["dyn"], 1), wps=round(best[5], 2), sure=round(len(yy) / sr, 2))
        json.dump(rep, open(rf, "w"), ensure_ascii=False, indent=1)
        print(f"-> {ln['id']} WER={best[2]:.2f} robotik={best[4]:.2f} ({time.time()-t1:.0f}s)", flush=True)
if __name__ == "__main__": main()
