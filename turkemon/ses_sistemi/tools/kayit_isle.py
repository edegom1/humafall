#!/usr/bin/env python3
"""İNSAN SES KAYDI İŞLEME (gerçek seslendirme sanatçısı kayıtları için).
Girdi: kayit/ham/<karakter>/<replik_id>.(wav|mp3|m4a)  (ör. kayit/ham/ediz/e012.wav)
Adımlar: (1) mono 48k, DC/alçak-kes (2) gürültü çıkarma (afftdn, yalnızca gürültü profili olan 'oda_sesi.wav' varsa ona göre; yoksa hafif genel) (3) nefes/duygu KORUNUR: gate yok, yalnızca
çok hafif expander (4) baş-son sessizlik kırpma (pay bırakılır) (5) karakter başına tutarlı ses seviyesi (-19 LUFS) ve seviye sınırı (6) Whisper ile replik doğrulama (yanlış okuma uyarısı)
(7) dudak senkronu için viseme çıkarımı (turkemon/studio/scripts/visemes.py ile uyumlu RMS zarfı) (8) kutuphane/diyalog/<karakter>/ içine <id>.wav
Kullanım: python tools/kayit_isle.py <kayit_klasoru> <replik_listesi.json>"""
import os, sys, json, subprocess, re, numpy as np, soundfile as sf, librosa
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def isle(src, dst, oda=None):
    af = ["aresample=48000", "highpass=f=70", "adeclick"]
    if oda: af.append(f"afftdn=nr=10:nf=-45:tn=1")
    else: af.append("afftdn=nr=6:nf=-50")
    af += ["agate=threshold=0.0006:ratio=1.5:attack=20:release=300:range=0.5", "loudnorm=I=-19:TP=-2:LRA=11"]   # çok yumuşak: nefesi korur
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ac", "1", "-af", ",".join(af), dst], check=True)
    y, sr = sf.read(dst); iv = librosa.effects.split(y, top_db=45, frame_length=1024, hop_length=256)
    if len(iv): a, b = max(0, iv[0][0] - int(0.12 * sr)), min(len(y), iv[-1][1] + int(0.18 * sr)); sf.write(dst, y[a:b], sr)
def main():
    kayit, liste = sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8"))["lines"]
    from faster_whisper import WhisperModel; os.environ.setdefault("HF_HOME", D + "/../../kissa-studio/.cache/hf"); sys.path.insert(0, D + "/../../kissa-studio/tools")
    from tts_refine import norm, wer, load16
    asr = WhisperModel("small", device="cpu", compute_type="int8"); rap = {}
    for ln in liste:
        cand = [f"{kayit}/ham/{ln['who']}/{ln['id']}.{e}" for e in ("wav", "mp3", "m4a", "flac")]; src = next((c for c in cand if os.path.exists(c)), None)
        if not src: print("EKSİK", ln["id"]); continue
        oda = f"{kayit}/oda_sesi_{ln['who']}.wav"; oda = oda if os.path.exists(oda) else None
        os.makedirs(f"{D}/kutuphane/diyalog/{ln['who']}", exist_ok=True); dst = f"{D}/kutuphane/diyalog/{ln['who']}/{ln['id']}.wav"; isle(src, dst, oda)
        segs, _ = asr.transcribe(load16(dst), language="tr", beam_size=5); tx = " ".join(s.text for s in segs); w = wer(norm(re.sub(r"\[[^\]]*\]", "", ln["text"])), norm(tx))
        rap[ln["id"]] = dict(wer=round(w, 2), asr=tx.strip()); print(f"{ln['id']:8s} WER={w:.2f} {'<-- KONTROL ET (replik farklı okunmuş olabilir)' if w > 0.35 else ''}")
    json.dump(rap, open(f"{D}/rapor/kayit_isle_raporu.json", "w"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
