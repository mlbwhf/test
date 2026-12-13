// Run the patched script headless: every assessment, low / mid / high / mixed answers.
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const store=()=>{const m={};return {getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}};};
let posted=[];
const mk=()=>{const el={innerHTML:'',getAttribute:()=>null,classList:{add(){},remove(){}},value:'',style:{},focus(){},appendChild(){}};
  const css=[];const g={location:{hash:'#/',pathname:'/assessments/agile-assessment/'},sessionStorage:store(),localStorage:store(),
  document:{getElementById:id=>id==='aa-grow-css'?(css.length?{}:null):el,createElement:()=>({}),head:{appendChild:x=>css.push(x)}},
  addEventListener(){},scrollTo(){},setTimeout:(f)=>f(),fetch:(u,o)=>{posted.push([u,JSON.parse(o.body)]);return Promise.resolve({});}};g.window=g;g.el=el;return g;};
// expose internals
const body=src.replace(/\}\)\(\);\s*$/,"window.__T={ASSESSMENTS,STATE,submit,renderResults,AA_GROW,AA_ITEMS,aaLevel};})();");
let bad=0,cases=0;
for(const mode of ['low','mid','high','mixed','na']){
  const g=mk();new Function('window','document','location','sessionStorage','localStorage','fetch','setTimeout',body)(g,g.document,g.location,g.sessionStorage,g.localStorage,g.fetch,g.setTimeout);
  const T=g.__T;
  for(const id of Object.keys(T.ASSESSMENTS)){
    cases++;const a=T.ASSESSMENTS[id];T.STATE.currentId=id;T.STATE.answers={};T.STATE.userEmail='t@example.com';
    a.dimensions.forEach((d,di)=>d.questions.forEach((q,qi)=>{const sc=mode==='low'?1:mode==='mid'?3:mode==='high'?5:mode==='na'?'na':[1,3,5,2,4][(di+qi)%5];T.STATE.answers[q.id]={text:'',score:sc};}));
    T.submit();
    const html=T.renderResults(id);
    const res=JSON.parse(g.sessionStorage.getItem('aa_result'));
    const saved=JSON.parse(g.localStorage.getItem('aa_results'))[id];
    const chk=(c,m)=>{if(!c){bad++;console.log('FAIL',mode,id,m);}};
    chk(html.includes('Your level and next actions, by dimension'),'panel');
    chk((html.match(/class="aa-grow-card"/g)||[]).length===a.dimensions.length,'cards');
    chk(!/undefined|NaN|\[object/.test(html),'junk in html');
    a.dimensions.forEach(d=>{const G=T.AA_GROW[id][d.id];chk(G,'no grow '+d.id);['c','i','a'].forEach(k=>{chk(G[k].do.length===2&&G[k].do.every(x=>x.split('|').length===2&&x.split('|')[1].trim()),'do '+d.id+k);chk(G[k].it.length>=2&&G[k].it.every(q=>T.AA_ITEMS[q]),'items '+d.id+k);});
      const exp=T.aaLevel(res.dimScores[d.id],a.perDimMax);const sv=saved.d.find(x=>x.i===d.id);chk(sv&&sv.l===exp&&sv.s===res.dimScores[d.id],'saved level '+d.id);});
    const want=mode==='low'||mode==='na'?'c':mode==='mid'?'i':mode==='high'?'a':null;
    if(want)chk(saved.d.every(x=>x.l===want),'expected all '+want+' got '+saved.d.map(x=>x.l+x.s).join(','));
    chk(saved.next.length===Math.min(3,a.dimensions.length)&&saved.next.every(n=>n.t&&n.n),'next');
    // restore path: clear the session copy, the page must rebuild from the saved record
    g.sessionStorage.removeItem('aa_result');const again=T.renderResults(id);chk(again.includes('aa-grow-card')&&again.includes(res.band.name),'restore');
    if(mode==='mixed'&&id==='agile-assessment'){fs.writeFileSync(process.argv[3],html);console.log(saved.d.map(x=>x.n+': '+x.s+'/'+x.m+' '+x.l).join(' | '));console.log(JSON.stringify(saved.next));}
  }
}
console.log('cases',cases,'bad',bad,'posts',posted.length,posted[0][0],'record bytes',JSON.stringify(posted[0][1]).length);
