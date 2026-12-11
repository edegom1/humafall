#!/usr/bin/env python3
"""Kıssa Stüdyo komut satırı.
  ./kissa kur                      ortamı kurar (venv, bağımlılıklar, modeller)
  ./kissa yeni <id>                şablondan yeni hikâye klasörü açar
  ./kissa ses <id>                 TTS + ASR doğrulama + zayıf satır iyileştirme + zaman çizelgesi
  ./kissa onizle <id> t1 t2 ...    seçilen saniyelerden küçük kareler + kontak şeridi
  ./kissa uret <id> [--hizli]      tüm hat: ses -> olaylar -> altyazı -> müzik/efekt -> render -> MP4 -> QC
  ./kissa kontrol <id>             kalite kontrol raporu"""
import os, subprocess, sys, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PY = os.path.join(ROOT, ".venv", "bin", "python")
ENV = {**os.environ, "HF_HOME": os.path.join(ROOT, ".cache", "hf")}
def sh(*a, **k): print("→", " ".join(a)); subprocess.run(a, check=True, cwd=ROOT, env=ENV, **k)
def need(cmd): 
    if not shutil.which(cmd): sys.exit(f"'{cmd}' bulunamadı. KURULUM.md'ye bakın.")
def kur():
    need("ffmpeg"); need("node")
    if not os.path.exists(PY): sh(sys.executable, "-m", "venv", ".venv")
    sh(PY, "-m", "pip", "install", "-q", "--upgrade", "pip"); sh(PY, "-m", "pip", "install", "-q", "-r", "requirements.txt")
    sh("npm", "install", "--no-audit", "--no-fund"); sh(PY, "-c", "from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C; C.from_pretrained(device='cpu')")
    sh(PY, "-c", "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')"); print("kurulum tamam")
def main():
    if len(sys.argv) < 2: print(__doc__); return
    c = sys.argv[1]; sid = sys.argv[2] if len(sys.argv) > 2 else None; st = f"stories/{sid}" if sid else None
    if c == "kur": kur()
    elif c == "yeni":
        dst = os.path.join(ROOT, st); 
        if os.path.exists(dst): sys.exit("klasör zaten var")
        shutil.copytree(os.path.join(ROOT, "stories", "_sablon"), dst); print("oluşturuldu:", st, "\nSonraki adım: Claude Code'da  /yeni-kissa", sid, "<fikir>")
    elif c == "ses": sh(PY, "tools/tts.py", st); sh(PY, "tools/asr_check.py", st); sh(PY, "tools/tts_refine.py", st); sh(PY, "tools/tts.py", st); sh(PY, "tools/asr_check.py", st)
    elif c == "onizle": ts = sys.argv[3:]; sh("node", "tools/contact.mjs", sid, "540", "960", f"output/{sid}/onizleme", *ts); sh(PY, "tools/sheet.py", f"output/{sid}/onizleme", f"output/{sid}/onizleme.png", "6", "270")
    elif c == "uret":
        sh("node", "tools/dump_story.mjs", sid); sh(PY, "tools/subs.py", st); sh(PY, "tools/audio.py", st)
        sh("node", "tools/render.mjs", sid, "--workers", "2"); sh("bash", "tools/mux.sh", sid); sh(PY, "tools/qc.py", sid)
    elif c == "kontrol": sh(PY, "tools/qc.py", sid)
    else: print(__doc__)
main()
