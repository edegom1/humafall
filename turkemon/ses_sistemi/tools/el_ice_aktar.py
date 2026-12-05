#!/usr/bin/env python3
"""ElevenLabs'ten indirilen ham mp3'leri kütüphaneye al: ses seviyesi, 24 kHz, Whisper doğrulaması. (Üretim MCP aracıyla yapılır; bu araç yalnızca içe aktarır.)"""
import json, subprocess, os, sys, re, numpy as np, librosa
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(D)
sys.path.insert(0, "../../kissa-studio/tools"); os.environ.setdefault("HF_HOME", "../../kissa-studio/.cache/hf")
from faster_whisper import WhisperModel
from tts_refine import norm, wer, load16
man = json.load(open("kutuphane/elevenlabs_ham/manifest.json"))
man.append(dict(id="karsilastirma_nervous", prompt="[nervous] Bir dakika... [whispers] orada bir şey mi var? [gasps] Közi, sen de gördün mü?!", voice="Kirpi - Versatile", path="kutuphane/karsilastirma/elevenlabs_v4_kirpi.mp3"))
KIM = {"Kirpi - Versatile": "ediz", "Semih Bal - Podcast": "ege", "Eray - Calm": "tug"}
ID = {"[surprised] Vay be": "ediz_saskin", "[excited]": "ediz_heyecan", "[determined]": "ediz_kararli", "[softly]": "ediz_sefkat", "[nervous]": "ediz_endise",
 "[panicking] Aaa": "ege_panik", "[confused]": "ege_saskin", "[laughs] Ben mi": "ege_komik", "[giggles]": "ege_sevinc", "[embarrassed]": "ege_utanc",
 "[confident]": "tug_kendinden_emin", "[smirking]": "tug_rekabet", "[serious]": "tug_ciddi", "[intense]": "tug_meydan", "[surprised] Hım": "tug_isteksiz_kabul",
 "[out of breath]": "s01", "[amused]": "s02", "[whispers] Bir dakika": "s03", "[panicking] Ben duymadım": "s04", "[whispers] Şşt": "s05", "[whispers] [trembling": "s06", "[shouting]": "s07"}
asr = WhisperModel("small", device="cpu", compute_type="int8"); rep = {}
for m in man:
    key = next((v for k, v in ID.items() if m["prompt"].startswith(k)), None)
    if not key: continue
    who = KIM[m["voice"]]; src = m.get("path") or f"kutuphane/elevenlabs_ham/{m['id']}.mp3"; os.makedirs(f"kutuphane/diyalog/{who}", exist_ok=True); dst = f"kutuphane/diyalog/{who}/el_{key}.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", "highpass=f=70,loudnorm=I=-19:TP=-2:LRA=11", "-ar", "24000", "-ac", "1", dst], check=True)
    y, sr = librosa.load(dst, sr=16000); f0, _, _ = librosa.pyin(y, fmin=70, fmax=500, sr=sr); fm = np.nanmedian(f0) if np.isfinite(f0).any() else 0
    segs, _ = asr.transcribe(load16(dst), language="tr", beam_size=5, condition_on_previous_text=False); tx = " ".join(s.text for s in segs)
    w = wer(norm(re.sub(r"\[[^\]]*\]", "", m["prompt"])), norm(tx))
    rep[key] = dict(who=who, prompt=m["prompt"], voice=m["voice"], f0med=int(fm), sure=round(len(y) / sr, 2), wer=round(w, 2), asr=tx.strip())
    print(f"{key:20s} {who:5s} f0={int(fm):3d} {rep[key]['sure']:.1f}s WER={w:.2f} | {tx.strip()}")
json.dump(rep, open("rapor/elevenlabs_paket.json", "w"), ensure_ascii=False, indent=1)
