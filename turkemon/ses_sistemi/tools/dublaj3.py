#!/usr/bin/env python3
"""Hedefli yeniden üretim (v3): yalnızca belirtilen replikler; AYNI referans sesler/kimlikler. Kopukluğun üretim kaynağına karşı:
tüm cümle tek seferde (gruplara bölmeden), daha yüksek cfg_weight (daha dengeli tempo), N aday; seçim: Whisper + kelime-içi UZUN boşluk sayısı + ünlü/sn penceresi + perde hareketi.
Çıktı yeni klasöre: kutuphane/diyalog_v3/<kim>/v2_<id>.wav (mevcut dosyalara dokunmaz). Kullanım: dublaj3.py metin/v2_replikler.json id1,id2 [--n 4]"""
import json, os, sys, re, subprocess, time
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KS = D + "/../../kissa-studio"; os.environ.setdefault("HF_HOME", KS + "/.cache/hf"); sys.path.insert(0, KS + "/tools"); sys.path.insert(0, D + "/tools")
import numpy as np, soundfile as sf, librosa, torch
from scipy import signal
from faster_whisper import WhisperModel
from tts import trim_silence
from tts_refine import norm, wer, load16
import akis_tani
P = json.load(open(D + "/sesler.json", encoding="utf-8")); CH = P[os.environ.get("DUBLAJ_PROFIL", "karakterler")]; TEMPO = P[os.environ.get("DUBLAJ_TEMPO", "tempo_v2")]  # v4: DUBLAJ_PROFIL=karakterler_v4 DUBLAJ_TEMPO=tempo_v4 DUBLAJ_REF=referans_v4
EM3 = {"korku": (0.80, 0.38), "savas": (0.80, 0.42), "utanc": (0.55, 0.45), "ciddi": (0.50, 0.45), "komik": (0.80, 0.38), "fisilti": (0.45, 0.5), "heyecan": (0.82, 0.36), "mutlu": (0.72, 0.38)}
V = set("aeıioöuüâ")
def hareket(y, sr):
    y16 = librosa.resample(y, orig_sr=sr, target_sr=16000); f0, _, _ = librosa.pyin(y16, fmin=90, fmax=600, sr=16000, frame_length=1024, hop_length=320)
    if np.isfinite(f0).sum() < 8: return 0.0
    st = 12 * np.log2(f0[np.isfinite(f0)] / np.nanmedian(f0)); return float(np.std(signal.medfilt(st, 5)))
def uzun_bosluk(f, asr):
    """kelime İÇİ >100 ms boşluk sayısı + kelime arası >300 ms sayısı (Whisper kelime sınırlarıyla)."""
    y, sr = sf.read(f); y = y if y.ndim == 1 else y.mean(1); hop = int(sr * 0.01); rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)]); v = rms > max(np.percentile(rms, 95) * 0.03, 1e-4); idx = np.where(v)[0]
    segs, _ = asr.transcribe(load16(f), language="tr", beam_size=5, word_timestamps=True, condition_on_previous_text=False); segs = list(segs); words = [(w.start, w.end) for s in segs for w in s.words]; txt = " ".join(w.word.strip() for s in segs for w in s.words)
    ic = ar = 0; c = 0; s0 = 0
    for i in range(idx[0], idx[-1] + 1):
        if not v[i]:
            if c == 0: s0 = i
            c += 1
        elif c:
            L = c * 0.01; mid = (s0 + c / 2) * 0.01
            if L > 0.10 and any(ws + 0.04 < mid < we - 0.04 for ws, we in words): ic += 1
            elif L > 0.30: ar += 1
            c = 0
    return ic, ar, txt, (len(y) / sr)
def main():
    lines = {l["id"]: l for l in json.load(open(sys.argv[1], encoding="utf-8"))["lines"]}; ids = sys.argv[2].split(","); n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 4
    asr = WhisperModel("small", device="cpu", compute_type="int8"); from chatterbox.mtl_tts import ChatterboxMultilingualTTS; model = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); sr = model.sr
    tmp = D + "/rapor/_t"; os.makedirs(tmp, exist_ok=True); rf = D + "/rapor/" + os.environ.get("DUBLAJ_RAPOR", "v3") + ".json"; rep = json.load(open(rf)) if os.path.exists(rf) else {}
    for lid in ids:
        ln = lines[lid]; who = ln["who"]; emo = ln["emo"]; ex, cfg = EM3[emo] if emo in EM3 else (0.7, 0.4); text = re.sub(r"\{[^}]*\}", "", ln.get("okunus", ln["text"])).replace("|", "").replace("—", "").strip(); text = re.sub(r"\s+", " ", text); best = None; t1 = time.time(); vow = sum(ch in V for ch in text.lower())
        for si in range(n):
            torch.manual_seed(7000 + int(os.environ.get("DUBLAJ_TOHUM", "0")) + sum(map(ord, lid)) * 7 + si * 977)  # DUBLAJ_TOHUM: yeniden üretimde farklı adaylar
            w = model.generate(text, language_id="tr", audio_prompt_path=f"{D}/kutuphane/{os.environ.get('DUBLAJ_REF', 'referans')}/{who}.wav", exaggeration=min(1.0, ex + 0.03 * si), cfg_weight=cfg, temperature=0.85)
            y = trim_silence(w.squeeze().numpy().astype(np.float32), sr, top_db=36, pad=0.04); c = f"{tmp}/c3.wav"; sf.write(c, y, sr)
            ic, ar, tx, dur = uzun_bosluk(c, asr); e = wer(norm(text), norm(tx)); rate = vow / dur; mv = hareket(y, sr)
            sc = -4 * e - 1.2 * ic - 0.8 * ar - abs(rate - 3.2) * 0.8 + 0.2 * min(mv, 4)
            print(f"  {lid} a{si}: WER={e:.2f} kelime-içi-uzun={ic} uzun-ara={ar} ünlü/sn={rate:.1f} hareket={mv:.1f} skor={sc:.2f}", flush=True)
            if best is None or sc > best[0]: best = (sc, y, e, ic, ar, rate, mv)
        sf.write(f"{tmp}/b3.wav", best[1], sr); v = CH[who]; whisper = emo == "fisilti"; dst = f"{D}/kutuphane/{os.environ.get('DUBLAJ_CIKTI', 'diyalog_v3')}/{who}/v2_{lid}.wav"; os.makedirs(os.path.dirname(dst), exist_ok=True)
        af = f"{v['eq']},acompressor=threshold=-20dB:ratio=2.2:attack=8:release=90,atempo={1.0 if whisper else TEMPO.get(who, 1.0)},loudnorm=I={-24 if whisper else -19}:TP=-2:LRA=9"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{tmp}/b3.wav", "-af", af, "-ar", "24000", "-ac", "1", dst], check=True)
        yo, _ = sf.read(dst)
        if not np.isfinite(yo).all() or np.sqrt(np.mean(np.square(yo))) < 1e-4:  # koruma: ffmpeg vibrato vb. aralıklı sessiz/NaN çıktı → vibrato'suz yeniden işle
            af2 = re.sub(r",?vibrato=[^,]*", "", af).lstrip(","); print(f"  UYARI {lid}: sessiz çıktı, vibrato'suz yeniden işleniyor", flush=True)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{tmp}/b3.wav", "-af", af2, "-ar", "24000", "-ac", "1", dst], check=True)
        rep[lid] = dict(wer=round(best[2], 2), kelime_ici_uzun=best[3], uzun_ara=best[4], unlu_sn=round(best[5], 1), hareket=round(best[6], 1)); json.dump(rep, open(rf, "w"), ensure_ascii=False, indent=1)
        print(f"-> {lid} seçildi WER={best[2]:.2f} ic={best[3]} ({time.time()-t1:.0f}s)", flush=True)
if __name__ == "__main__": main()
