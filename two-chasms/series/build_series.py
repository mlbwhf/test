"""Build the AI chasm series from episodes.py: episodes.js (videos), out/blog-NN.html, linkedin-posts.md.

Usage: python3 build_series.py [media.json]
media.json (optional) maps episode number -> {"video": url, "poster": url, "id": attachment_id};
when present, the blog posts embed the uploaded video.
"""
import html
import json
import sys
from pathlib import Path

from episodes import EPISODES, SRC, Q

HERE = Path(__file__).parent
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
SITE = "https://twochasms.com"
media = json.loads(Path(sys.argv[1]).read_text()) if len(sys.argv) > 1 else {}

# ---------------------------------------------------------------- video timelines
vids = []
for ep in EPISODES:
    scenes = []
    for s in ep["video"]:
        s = dict(s)
        if s["type"] == "quote":
            s["text"], s["who"] = Q[s["q"]]
        if "src" in s:
            s["src"] = SRC[s["src"]][0].split(" (")[0].replace(", Economy chapter", "")
        if "rows" in s:
            s["rows"] = [[a, b, SRC[c][0].split(" (")[0].replace(", Economy chapter", "")] for a, b, c in s["rows"]]
        scenes.append(s)
    scenes.append({"type": "cta", "k": f"Part {ep['n']} of 6 · {ep['title']}", "d": 5})
    vids.append({"n": ep["n"], "pos": ep["pos"], "scenes": scenes})
(HERE / "episodes.js").write_text("window.EPISODES = " + json.dumps(vids, ensure_ascii=False, indent=1) + ";\n")


# ---------------------------------------------------------------- blog posts
def nav(cur):
    items = []
    for e in EPISODES:
        label = f"Part {e['n']}: {html.escape(e['title'])}"
        items.append(f"<li><strong>{label}</strong> (you are here)</li>" if e["n"] == cur
                     else f'<li><a href="/{e["slug"]}/">{label}</a></li>')
    return "<ol>" + "".join(items) + "</ol>"


for ep in EPISODES:
    m = media.get(str(ep["n"]))
    parts = []
    if m:
        parts.append(
            f'<!-- wp:video {{"id":{m["id"]}}} -->\n<figure class="wp-block-video"><video controls playsinline '
            f'poster="{m["poster"]}" preload="metadata" src="{m["video"]}"></video>'
            f'<figcaption class="wp-element-caption">Part {ep["n"]} of 6, in 30 seconds (no sound).</figcaption></figure>\n<!-- /wp:video -->')
    parts.append(f'<p><em>{html.escape(ep["dek"])}</em></p>')
    parts.append(ep["blog"].strip())
    src_items = "".join(f'<li>{html.escape(SRC[k][0])}. <a href="{SRC[k][1]}" target="_blank" rel="noopener">Source</a></li>'
                        for k in ep["sources"])
    parts.append(f"<h3>Sources</h3><ul>{src_items}</ul>")
    parts.append("<p><small>The surveys cited measure AI adoption and value, not the Two Chasms states; "
                 "mapping them onto the framework is our reading.</small></p>")
    parts.append(f"<h3>The series: the AI chasm, one ledge at a time</h3>{nav(ep['n'])}")
    parts.append('<p>Where is your team on the path? <a href="/assess/">Take the 12-minute assessment</a> '
                 'or read <a href="/two-chasms-explained/">the two chasms, explained</a>.</p>')
    (OUT / f"blog-{ep['n']:02d}.html").write_text("\n\n".join(parts) + "\n")

# ---------------------------------------------------------------- LinkedIn
days = ["Tue", "Thu", "Tue", "Thu", "Tue", "Thu"]
md = ["# The AI chasm: a six-part LinkedIn series", "",
      "Post twice a week (Tue/Thu, mid-morning in your audience's time zone). Upload each video natively",
      "(LinkedIn ranks native video above links), paste the post text, then add the first comment with the blog link",
      "straight after posting. Videos: `series/video/ep-NN.mp4` (1080×1350, 4:5, silent, burned-in text).", ""]
for ep, d in zip(EPISODES, days):
    n = len(ep["linkedin"])
    md += [f"## Part {ep['n']} · {ep['title']}  ({d}, week {(ep['n'] + 1) // 2})", "",
           f"Video: `series/video/ep-{ep['n']:02d}.mp4` · Blog: {SITE}/{ep['slug']}/ · {n} characters", "",
           "```", ep["linkedin"], "```", "",
           "**First comment:**", "", "```", f"{ep['comment']} {SITE}/{ep['slug']}/", "```", ""]
(HERE / "linkedin-posts.md").write_text("\n".join(md))
print("built", len(EPISODES), "episodes")
