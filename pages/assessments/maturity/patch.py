"""Agile Maturity (page 28785): level per dimension, recommended items, save for the dashboard.
Single-line literal anchors, the same ones applied to the live page."""
import sys, json
GROW = r'''  /* AA-GROW: Core / Intermediate / Advanced per dimension, recommended items, saved for My results */
  var MAT_LV={c:['Core','#92400E','#FEF3C7'],i:['Intermediate','#1E40AF','#DBEAFE'],a:['Advanced','#166534','#DCFCE7']};
  var MAT_IT=[
    {c:[['Class','Leading SAFe® (SA)','/training/safe/sa/'],['Service','Private team training','/team-training/']],i:[['Class','SAFe® Release Train Engineer (RTE)','/training/adv-safe/rte/'],['Class','SAFe® Lean Portfolio Management (LPM)','/training/adv-safe/lpm/']],a:[['Class','Implementing SAFe® with SPC','/training/adv-safe/spc/'],['Class','Leading the AI-Native Organization','/training/ai-native/ai-native-ready-certification-2/']]},
    {c:[['Class','Leading SAFe® (SA)','/training/safe/sa/'],['Class','SAFe® Product Owner / Product Manager (POPM)','/training/safe/popm/']],i:[['Class','SAFe® Product Owner / Product Manager (POPM)','/training/safe/popm/'],['Class','SAFe® Agile Product Management (APM)','/training/adv-safe/apm/']],a:[['Class','SAFe® Agile Product Management (APM)','/training/adv-safe/apm/'],['Class','AI-Native Value Architect','/training/ai-native/ai-native-change-agent/']]},
    {c:[['Class','SAFe® Scrum Master (SSM)','/training/safe/scrum-master/'],['Tool','Career Compass: find your certification path','/career-compass/']],i:[['Class','SAFe® Advanced Scrum Master (SASM)','/training/safe/asm/'],['Class','Implementing SAFe® with SPC','/training/adv-safe/spc/']],a:[['Class','Advanced SAFe® Practice Consultant (ASPC)','/training/adv-safe/aspc/'],['Class','AI-Native SAFe Fundamentals','/training/ai-native/ai-native-ready-certification/']]},
    {c:[['Class','SAFe® Scrum Master (SSM)','/training/safe/scrum-master/'],['Class','Leading SAFe® (SA)','/training/safe/sa/']],i:[['Class','SAFe® Release Train Engineer (RTE)','/training/adv-safe/rte/'],['Class','SAFe® Advanced Scrum Master (SASM)','/training/safe/asm/']],a:[['Class','Launching AI-Native SAFe ARTs','/training/ai-native/launching-ai-native-arts/'],['Class','SAFe® DevOps','/training/safe/devops/']]}
  ];
  function matLevel(lv){return lv>=3?'a':(lv>=2?'i':'c');}
  function matChip(lv){var L=MAT_LV[matLevel(lv)];return '<span style="display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.03em;white-space:nowrap;margin-left:8px;color:'+L[1]+';background:'+L[2]+'">'+L[0]+'</span>';}
  function matGrow(di,lv){var its=MAT_IT[di][matLevel(lv)];return '<p class="aa-mat-row-next" style="margin-top:8px"><b>Recommended at this level:</b> '+its.map(function(x){return '<a href="'+x[2]+'" style="color:#127E88;font-weight:600">'+x[1]+'</a>';}).join(' &middot; ')+'</p>';}
  function matSave(scores,stage){try{
    var d=DIMS.map(function(x,di){var lv=scores[di]-1;return {i:'d'+di,n:x.n,s:scores[di],m:5,l:matLevel(lv),a:lv<4?x.o[lv+1].slice(0,2):['Sustain it, and mentor others toward it'],it:MAT_IT[di][matLevel(lv)]};});
    var low=d.slice().sort(function(a,b){return a.s-b.s;}).slice(0,3).map(function(x){return {n:x.n,l:x.l,t:x.a[0]};});
    var rec={id:'agile-maturity',title:'Agile Maturity Assessment',total:scores.reduce(function(a,b){return a+b;},0),max:20,band:stage,bandId:stage.toLowerCase(),ts:Date.now(),url:'/assessments/agile-maturity/',d:d,next:low};
    var all=JSON.parse(localStorage.getItem('aa_results')||'{}');all[rec.id]=rec;localStorage.setItem('aa_results',JSON.stringify(all));
    fetch('/wp-json/aa/v1/student/assessment',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(rec)}).catch(function(){});
  }catch(e){}}
'''
A1 = "  var picks=[null,null,null,null];"
A2 = "    var stageIdx=LEVELS.indexOf(stage);"
A3 = "        '<span class=\"aa-mat-row-lv\">'+(lv+1)+' &middot; '+LEVELS[lv]+'</span></div>'+"
A4 = "        '<div class=\"aa-mat-meter\">'+segs+'</div>'+next+'</div>';"
A5 = "        next='<p class=\"aa-mat-row-next\"><b>Next ('+LEVELS[lv+1]+'):</b> '+nextItems+'</p>';"
A6 = "        '<button class=\"aa-mat-btn g\" id=\"mat-print\" type=\"button\">Save / print</button>'+"
EDITS = [
 (A1, GROW + A1),
 (A2, A2 + "\n    matSave(scores,stage);"),
 (A3, "        '<span class=\"aa-mat-row-lv\">'+(lv+1)+' &middot; '+LEVELS[lv]+matChip(lv)+'</span></div>'+"),
 (A4, "        '<div class=\"aa-mat-meter\">'+segs+'</div>'+next+matGrow(di,lv)+'</div>';"),
 (A5, "        next='<p class=\"aa-mat-row-next\"><b>Actions needed to reach '+LEVELS[lv+1]+':</b> '+nextItems+'</p>';"),
 (A6, "        '<a class=\"aa-mat-btn g\" href=\"/my-results/#agile-maturity\">Open my results dashboard</a>'+\n" + A6),
]
if __name__ == '__main__':
    src = open(sys.argv[1]).read()
    for s, r in EDITS:
        assert src.count(s) == 1, (src.count(s), s[:60])
        src = src.replace(s, r)
    open(sys.argv[2], 'w').write(src)
    if len(sys.argv) > 3: json.dump([{'search': s, 'replace': r} for s, r in EDITS], open(sys.argv[3], 'w'))
