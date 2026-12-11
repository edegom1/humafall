#!/usr/bin/env python3
"""TÜRKEMON dublaj v2 (ÜCRETSİZ, MIT: Chatterbox). Farkları: (1) replik 'nefes gruplarına' bölünür ('|'), her grup ayrı üretilip doğal duraklamalarla birleştirilir;
(2) {gulus} {nefes} işaretleri: gülme/nefes eklenir; (3) 'fisilti' duygusu: sesli kaynak + hava gürültüsü karışımı (yapay fısıltı, gerçek fısıltı değildir);
(4) seçim: Whisper + pyin perde hareketi + hız penceresi (2.3-4.2 hece/sn benzeri kelime hızı); eski 'robotik' ölçütü kaldırıldı. Kullanım: dublaj2.py metin/v2_replikler.json [--n 3] [--only a,b]"""
import json, os, sys, re, time, subprocess
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KS = D + "/../../kissa-studio"; os.environ.setdefault("HF_HOME", KS + "/.cache/hf"); sys.path.insert(0, KS + "/tools")
import numpy as np, soundfile as sf, librosa, torch
from scipy import signal
from faster_whisper import WhisperModel
from tts import trim_silence
from tts_refine import norm, wer, load16
P = json.load(open(D + "/sesler.json", encoding="utf-8")); CH = P["karakterler"]; EM = P["duygu_v2"]; TEMPO = P["tempo_v2"]
def ses_hareketi(y, sr):
    y16 = librosa.resample(y, orig_sr=sr, target_sr=16000); f0, _, _ = librosa.pyin(y16, fmin=90, fmax=600, sr=16000, frame_length=1024, hop_length=320)
    if np.isfinite(f0).sum() < 8: return 0.0
    st = 12 * np.log2(f0[np.isfinite(f0)] / np.nanmedian(f0)); return float(np.std(signal.medfilt(st, 5)))
def nefes_ornek(sr, r):
    n = int(0.32 * sr); x = signal.lfilter(*signal.butter(2, [500 / (sr / 2), 3500 / (sr / 2)], "band"), r.standard_normal(n)); return (x / np.abs(x).max() * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6 * 0.12).astype(np.float32)
def fisilti(y, sr, r):
    """Yapay fısıltı: sesin zarfıyla şekillenen hava gürültüsü + az miktarda sesli kaynak."""
    env = np.abs(signal.hilbert(y)); env = signal.lfilter([0.01], [1, -0.99], env); nz = r.standard_normal(len(y)); b, a = signal.butter(3, [900 / (sr / 2), 7000 / (sr / 2)], "band"); nz = signal.lfilter(b, a, nz) * env * 3.0
    b, a = signal.butter(2, 350 / (sr / 2), "high"); v = signal.lfilter(b, a, y) * 0.18; o = nz + v; return (o / (np.abs(o).max() + 1e-9) * 0.5).astype(np.float32)
GAP = lambda ph: 0.42 if ph.rstrip().endswith("...") else 0.2 if ph.rstrip().endswith(("?", "!", ".")) else 0.09
def main():
    lines = json.load(open(sys.argv[1], encoding="utf-8"))["lines"]; n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 3
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    asr = WhisperModel("small", device="cpu", compute_type="int8"); from chatterbox.mtl_tts import ChatterboxMultilingualTTS; model = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); sr = model.sr
    rf = D + "/rapor/v2.json"; rep = json.load(open(rf)) if os.path.exists(rf) else {}; tmp = D + "/rapor/_t"; os.makedirs(tmp, exist_ok=True)
    for ln in lines:
        if only and ln["id"] not in only: continue
        dst = f"{D}/kutuphane/diyalog/{ln['who']}/v2_{ln['id']}.wav"
        if os.path.exists(dst) and rep.get(ln["id"], {}).get("text") == ln["text"]: continue
        r = np.random.default_rng(sum(map(ord, ln["id"]))); emo = ln["emo"]; ex, cfg = EM[emo]; whisper = emo == "fisilti"; t1 = time.time(); parts = []; prev = None; info = []
        for gi, ph in enumerate([p.strip() for p in ln["text"].split("|")]):
            if ph == "{nefes}": parts.append(nefes_ornek(sr, r)); parts.append(np.zeros(int(0.05 * sr), np.float32)); continue
            gex, gcfg, text = ex, cfg, ph
            if ph == "{gulus}": text, gex, gcfg = "Ha ha ha ha ha!", 0.95, 0.2
            best = None
            for si in range(n):
                torch.manual_seed(3000 + sum(map(ord, ln["id"])) * 7 + gi * 131 + si * 977)
                w = model.generate(text, language_id="tr", audio_prompt_path=f"{D}/kutuphane/referans/{ln['who']}.wav", exaggeration=min(1.0, gex + 0.03 * si), cfg_weight=gcfg, temperature=0.9)
                y = trim_silence(w.squeeze().numpy().astype(np.float32), sr, top_db=34, pad=0.03); sf.write(f"{tmp}/c.wav", y, sr)
                segs, _ = asr.transcribe(load16(f"{tmp}/c.wav"), language="tr", beam_size=5, condition_on_previous_text=False); e = 0.0 if ph == "{gulus}" else wer(norm(text.rstrip("—")), norm(" ".join(s.text for s in segs)))
                dur = len(y) / sr; wps = len(text.split()) / max(dur, 0.1); mv = ses_hareketi(y, sr)
                sc = -4 * e + 0.25 * min(mv, 4) - max(0, 1.8 - wps) * 0.9 - max(0, wps - 4.2) * 0.8
                if best is None or sc > best[0]: best = (sc, y, e, mv, wps)
            y = best[1]; info.append(dict(g=ph, wer=round(best[2], 2), hareket=round(best[3], 2), wps=round(best[4], 2)))
            if prev is not None:
                g = GAP(prev); parts.append(np.zeros(int(g * sr), np.float32))
                if g > 0.3 and not whisper and emo not in ("ciddi", "iddiali"): parts.append(nefes_ornek(sr, r)); parts.append(np.zeros(int(0.04 * sr), np.float32))
            parts.append(y); prev = ph
        y = np.concatenate(parts); y = fisilti(y, sr, r) if whisper else y
        sf.write(f"{tmp}/b.wav", y, sr); v = CH[ln["who"]]; os.makedirs(os.path.dirname(dst), exist_ok=True)
        af = f"{v['eq']},acompressor=threshold=-20dB:ratio=2.2:attack=8:release=90,atempo={1.0 if whisper else TEMPO[ln['who']]},loudnorm=I={-24 if whisper else -19}:TP=-2:LRA=9"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{tmp}/b.wav", "-af", af, "-ar", "24000", "-ac", "1", dst], check=True)
        yy, s2 = sf.read(dst); rep[ln["id"]] = dict(text=ln["text"], who=ln["who"], emo=emo, sure=round(len(yy) / s2, 2), gruplar=info); json.dump(rep, open(rf, "w"), ensure_ascii=False, indent=1)
        print(f"-> {ln['id']} {len(yy)/s2:.1f}s ({time.time()-t1:.0f}s) " + " ".join(f"[{i['wer']}]" for i in info), flush=True)
if __name__ == "__main__": main()
