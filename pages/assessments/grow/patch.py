"""Apply the AA-GROW edits to the shared assessment script. Each edit is (search, replace):
single-line literal anchors, the same ones used on the live pages."""
import sys, json
block = open(__file__.rsplit('/',1)[0] + '/grow-block.js').read()
A1 = "const SOON_CARDS = ["
A2 = "const result={assessmentId:a.id,total,maxDisplay,dimScores,band,perspective:STATE.perspective,ts:Date.now()};"
A3 = "let result=null;try{result=JSON.parse(sessionStorage.getItem('aa_result')||'null');}catch(e){}"
A4 = "<div class=\"aa-dim-score\">${s}/${a.perDimMax}</div></div>`;}).join('');"
A5 = "<div class=\"aa-panel\" style=\"margin-bottom:22px\"><h3>What your score means</h3><p style=\"font-size:15px;line-height:1.65\">${result.band.summary}</p></div>`;"
EDITS = [
 (A1, block + A1),
 (A2, A2 + "\n  aaSaveResult(a,result);"),
 (A3, A3 + "\n  if(a&&(!result||result.assessmentId!==id)){result=aaRestore(a);}"),
 (A4, "<div class=\"aa-dim-score\">${s}/${a.perDimMax}${aaChip(aaLevel(s,a.perDimMax))}</div></div>`;}).join('');"),
 (A5, A5 + "\n  html+=aaGrowHtml(a,result);"),
]
if __name__ == '__main__':
    src = open(sys.argv[1]).read()
    for s, r in EDITS:
        assert src.count(s) == 1, (src.count(s), s[:60])
        src = src.replace(s, r)
    open(sys.argv[2], 'w').write(src)
    if len(sys.argv) > 3: json.dump([{'search': s, 'replace': r} for s, r in EDITS], open(sys.argv[3], 'w'))
