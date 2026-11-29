#!/usr/bin/env python3
"""Turn VEED presenter clips into the films' talking heads.

Input: a folder of <key>.mp4 clips from VEED (key = narrationKey(who, text), see narrator.tsx).
Each clip is cropped to head and shoulders, compressed, and written to
apps/web/public/narration/<key>.mp4; apps/web/components/narration-video.json lists them.
Usage: veed.py <clips-dir>
"""
import glob, json, os, subprocess, sys

# Head-and-shoulders crop per presenter (w:h:x:y on the 736x1312 VEED frame).
CROP = {"default": "460:460:138:110"}

def main() -> None:
    src = sys.argv[1]
    root = os.path.join(os.path.dirname(__file__), "..", "..")
    out = os.path.join(root, "apps/web/public/narration")
    man_p = os.path.join(root, "apps/web/components/narration-video.json")
    os.makedirs(out, exist_ok=True)
    manifest = json.load(open(man_p)) if os.path.exists(man_p) else {}
    for clip in sorted(glob.glob(os.path.join(src, "*.mp4"))):
        key = os.path.basename(clip)[:-4]
        who = key.split("-")[0]
        dst = os.path.join(out, key + ".mp4")
        if not os.path.exists(dst):
            crop = CROP.get(who, CROP["default"])
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", clip, "-vf", f"crop={crop},scale=320:320",
                            "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-pix_fmt", "yuv420p",
                            "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-movflags", "+faststart", dst], check=True)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst],
                                   capture_output=True, text=True).stdout.strip())
        manifest[key] = round(dur, 2)
    json.dump(dict(sorted(manifest.items())), open(man_p, "w"), indent=0)
    print(len(manifest), "clips")

if __name__ == "__main__":
    main()
