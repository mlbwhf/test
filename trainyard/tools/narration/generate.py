#!/usr/bin/env python3
"""Record the class-film narration with Piper (open-source TTS, runs offline).

Input: a JSON object {key: [who, text]} collected from the films (window.__narr).
Output: apps/web/public/narration/<key>.mp3 and apps/web/components/narration-manifest.json.
Usage: generate.py texts.json <piper-bin> <voices-dir>
"""
import json, os, subprocess, sys, tempfile

VOICES = {  # who -> Piper voice
    "n": "en_US-lessac-high",      # narrator
    "you": "en_US-ryan-high",      # the Value Architect
    "nia": "en_US-amy-medium",
    "mateo": "en_US-joe-medium",
    "priya": "en_US-kristin-medium",
    "owen": "en_US-hfc_male-medium",
}

def key(who: str, text: str) -> str:
    h = 0x811C9DC5
    b = text.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{who}-{h:08x}"

def main() -> None:
    src, piper, vdir = sys.argv[1:4]
    root = os.path.join(os.path.dirname(__file__), "..", "..")
    out = os.path.join(root, "apps/web/public/narration")
    man_p = os.path.join(root, "apps/web/components/narration-manifest.json")
    os.makedirs(out, exist_ok=True)
    manifest = json.load(open(man_p)) if os.path.exists(man_p) else {}
    for k, (who, text) in json.load(open(src)).items():
        assert key(who, text) == k, (k, key(who, text))
        mp3 = os.path.join(out, k + ".mp3")
        if k in manifest and os.path.exists(mp3):
            continue
        with tempfile.TemporaryDirectory() as td:
            wav = os.path.join(td, "a.wav")
            subprocess.run([piper, "-m", os.path.join(vdir, VOICES.get(who, VOICES["n"]) + ".onnx"), "-f", wav, "--sentence-silence", "0.25"], input=text.encode(), check=True, capture_output=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "22050", "-b:a", "40k", mp3], check=True)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3], capture_output=True, text=True).stdout.strip())
        manifest[k] = round(dur, 2)
        print(k, manifest[k])
    json.dump(dict(sorted(manifest.items())), open(man_p, "w"), indent=0)

if __name__ == "__main__":
    main()
