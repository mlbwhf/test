const {chromium}=require('playwright');const fs=require('fs');
const tpl=fs.readFileSync(__dirname+'/banner.html','utf8');
const B=[
 {f:'banniere-ai-native-foundations-fr.png',BADGE:'AI-NATIVE · FOUNDATIONS',TAG:'Certification AI-Native Foundations',H1:'Promptez en<br>toute confiance.',DESC:'Démystifiez l’IA, les LLM, le RAG et les agents, puis repensez l’un de vos propres processus pour un impact immédiat.',FOOT:'Débutants en IA • Sans prérequis • Cours de 2 jours',
  CARD:'<div class="l">Prompt</div><div class="in">Repenser mon rapport hebdomadaire avec l’IA<span class="cur"></span></div><div class="bar"></div><div class="bar b2"></div><div class="bar b3"></div>'},
 {f:'banniere-ai-native-value-architect-fr.png',STYLE:'<style>h1{font-size:88px}.left{width:1130px}.chips{gap:10px;flex-wrap:nowrap}.chips b{font-size:25px;padding:12px 15px}.chips i{font-size:24px}</style>',BADGE:'AI-NATIVE · VALUE ARCHITECT',TAG:'Certification AI-Native Value Architect',H1:'De l’opportunité IA<br>à la valeur mesurable.',DESC:'Évaluez la faisabilité et le risque, guidez les solutions du concept à la production, et démontrez la valeur livrée.',FOOT:'Cours de 2 jours • En direct en ligne • Examen inclus',
  CARD:'<div class="l">AI-Native Value Blueprint</div><div class="chips"><b>Sense</b><i>→</i><b>Discover</b><i>→</i><b>Design</b><i>→</i><b>Deliver</b></div><div class="bar"></div><div class="bar b2"></div><div class="bar b3"></div>'}
];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2160,height:1080},deviceScaleFactor:1});
 for(const x of B){let h=tpl;for(const k of ['BADGE','TAG','H1','DESC','FOOT','CARD'])h=h.replace('__'+k+'__',x[k]);h=h.replace('</head>',(x.STYLE||'')+'</head>');await p.setContent(h);await p.screenshot({path:__dirname+'/'+x.f});console.log('ok',x.f);}
 await b.close();})();
