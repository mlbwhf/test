#!/usr/bin/env python3
"""Turn VEED presenter clips into the films' animated presenters.

Input: a folder of <key>.mp4 clips from VEED (key = narrationKey(who, text), see narrator.tsx).
Each clip keeps the full seated figure, is compressed, and written to
apps/web/public/narration/<key>.mp4; apps/web/components/narration-video.json lists them.
Usage: veed.py <clips-dir>
"""
import glob, json, os, subprocess, sys

# Full frame (the films animate the camera themselves), scaled to 360 wide.

def main() -> None:
    src = sys.argv[1]
    root = os.path.join(os.path.dirname(__file__), "..", "..")
    out = os.path.join(root, "apps/web/public/narration")
    man_p = os.path.join(root, "apps/web/components/narration-video.json")
    os.makedirs(out, exist_ok=True)
    manifest = json.load(open(man_p)) if os.path.exists(man_p) else {}
    for clip in sorted(glob.glob(os.path.join(src, "*.mp4"))):
        key = os.path.basename(clip)[:-4]
        dst = os.path.join(out, key + ".mp4")
        if not os.path.exists(dst):
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", clip, "-vf", "scale=360:-2",
                            "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-pix_fmt", "yuv420p",
                            "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-movflags", "+faststart", dst], check=True)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst],
                                   capture_output=True, text=True).stdout.strip())
        manifest[key] = round(dur, 2)
    json.dump(dict(sorted(manifest.items())), open(man_p, "w"), indent=0)
    print(len(manifest), "clips")

if __name__ == "__main__":
    main()
