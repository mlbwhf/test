function aaGrowCss(){
  if(document.getElementById('aa-grow-css'))return;
  const st=document.createElement('style');st.id='aa-grow-css';
  st.textContent='.aa-lv{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.03em;white-space:nowrap}'
  +'#aa-app .aa-panel .aa-dim-row{grid-template-columns:minmax(96px,150px) 1fr 100px}#aa-app .aa-panel .aa-dim-score .aa-lv{display:block;width:max-content;margin:3px 0 0 auto}'
  +'.aa-gp{margin:0 0 22px;padding:26px;border-radius:16px;background:linear-gradient(160deg,#F2FAFB 0%,#FFFFFF 55%);border:1px solid #DCEAEA}'
  +'.aa-gp-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:14px;margin-bottom:18px}'
  +'.aa-gp-eye{font:700 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#0E8074}'
  +'.aa-gp-head h3{margin:6px 0 4px;font-size:22px;line-height:1.2;color:#053947}.aa-gp-head p{margin:0;font-size:14px;color:#475569;max-width:560px;line-height:1.55}'
  +'.aa-gp-head p a{color:#0170B9;font-weight:600;white-space:nowrap}'
  +'.aa-gp-filter{display:flex;flex-wrap:wrap;gap:6px}'
  +'.aa-gp-filter button{min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid #C7DEDE;background:#fff;color:#334155;font:600 13px/1 inherit;cursor:pointer;transition:all .2s}'
  +'.aa-gp-filter button[aria-pressed="true"]{background:#053947;border-color:#053947;color:#fff}'
  +'.aa-gp-filter button:focus-visible,.aa-gp-act:focus-visible{outline:2px solid #0170B9;outline-offset:2px}'
  +'.aa-gp-card{position:relative;background:#fff;border:1px solid #E2ECEC;border-radius:14px;padding:18px;min-width:0;animation:aagp-in .5s ease-out both;transition:box-shadow .2s,transform .2s}'
  +'.aa-gp-card:hover{box-shadow:0 14px 34px -22px rgba(5,57,71,.55);transform:translateY(-2px)}'
  +'.aa-gp-card[hidden]{display:none}'
  +'.aa-gp-focus{display:grid;grid-template-columns:200px 1fr;gap:24px;padding:22px;margin-bottom:16px;border-width:2px}'
  +'.aa-gp-focus:before{content:"Start here";position:absolute;top:-11px;left:20px;padding:3px 10px;border-radius:999px;background:#053947;color:#fff;font:700 10.5px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase}'
  +'.aa-gp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}'
  +'.aa-gp-top{display:flex;align-items:center;gap:14px;margin-bottom:12px}'
  +'.aa-gp-top strong{display:block;font-size:16px;line-height:1.25;color:#053947}.aa-gp-top small{display:block;margin-top:3px;font-size:12.5px;color:#64748b}'
  +'.aa-gp-ring{flex:none;display:block}.aa-gp-ring .v{animation:aagp-fill 1.2s cubic-bezier(.2,.7,.2,1) both}'
  +'.aa-gp-ring text{font:700 15px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;fill:#053947}'
  +'.aa-gp-side{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}'
  +'.aa-gp-side strong{font-size:19px;line-height:1.2;color:#053947}'
  +'.aa-gp-stair{display:flex;align-items:flex-end;gap:5px;height:46px}'
  +'.aa-gp-stair span{display:flex;align-items:flex-end;justify-content:center;width:46px;border-radius:6px 6px 2px 2px;background:#E6EEEE;font:700 9.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.04em;text-transform:uppercase;color:#94A3B8;padding-bottom:5px}'
  +'.aa-gp-stair span:nth-child(1){height:20px}.aa-gp-stair span:nth-child(2){height:32px}.aa-gp-stair span:nth-child(3){height:46px}'
  +'.aa-gp-stair span.on{color:#fff}.aa-gp-stair span.me{box-shadow:0 0 0 2px #fff,0 0 0 4px currentColor}'
  +'.aa-gp-h{margin:14px 0 8px;font:700 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#64748b}'
  +'.aa-gp-acts{display:grid;gap:8px}'
  +'.aa-gp-act{display:grid;grid-template-columns:26px 1fr;gap:10px;align-items:start;width:100%;text-align:left;padding:10px 12px;border:1px solid #E2ECEC;border-radius:10px;background:#FAFCFC;cursor:pointer;font:inherit;color:#334155;transition:background .2s,border-color .2s}'
  +'.aa-gp-act:hover{border-color:#9FCFD0}'
  +'.aa-gp-act i{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;border:2px solid #9FB8BC;font-style:normal;font-size:13px;font-weight:700;color:transparent;transition:all .2s}'
  +'.aa-gp-act b{display:block;font-size:14px;color:#0f172a;margin-bottom:2px}.aa-gp-act span{font-size:13px;line-height:1.5}'
  +'.aa-gp-act[aria-pressed="true"]{background:#F0FAF5;border-color:#A7DDC2}.aa-gp-act[aria-pressed="true"] i{background:#16A34A;border-color:#16A34A;color:#fff}'
  +'.aa-gp-act[aria-pressed="true"] b{text-decoration:line-through;text-decoration-color:#16A34A}'
  +'.aa-gp-prog{margin-top:8px;font-size:12px;color:#64748b}'
  +'.aa-gp-items{display:flex;flex-wrap:wrap;gap:8px}'
  +'.aa-gp-items a{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 14px 8px 10px;border-radius:999px;border:1px solid #CFE3E4;background:#fff;color:#053947;font-size:13.5px;font-weight:600;text-decoration:none;transition:all .2s}'
  +'.aa-gp-items a:hover{background:#053947;border-color:#053947;color:#fff}'
  +'.aa-gp-items em{font-style:normal;font:700 9.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;padding:4px 7px;border-radius:999px;background:#E6F3F1;color:#0E8074}'
  +'.aa-gp-items a:hover em{background:rgba(255,255,255,.18);color:#fff}'
  +'@keyframes aagp-in{from{opacity:0;transform:translateY(10px)}}@keyframes aagp-fill{from{stroke-dashoffset:151}}'
  +'@media(max-width:700px){.aa-gp{padding:18px 14px}.aa-gp-focus{grid-template-columns:1fr;gap:14px}.aa-gp-grid{grid-template-columns:1fr}}'
  +'@media(prefers-reduced-motion:reduce){.aa-gp-card,.aa-gp-ring .v{animation:none}.aa-gp-card:hover{transform:none}}'
  +'@media print{.aa-gp-filter{display:none}.aa-gp-card{break-inside:avoid;animation:none}.aa-gp-card[hidden]{display:block}}';
  document.head.appendChild(st);
}
function aaChip(l){if(typeof AA_GROW_EN!=='undefined'&&!AA_GROW_EN)return '';const L=AA_LEVELS[l];return '<span class="aa-lv" style="background:'+L.bg+';color:'+L.fg+'">'+L.n+'</span>';}
function aaRing(s,max,l,size){const p=max?s/max:0,C=151,L=AA_LEVELS[l];
  return '<svg class="aa-gp-ring" width="'+size+'" height="'+size+'" viewBox="0 0 60 60" role="img" aria-label="'+s+' out of '+max+'">'
    +'<circle cx="30" cy="30" r="24" fill="none" stroke="#E6EEEE" stroke-width="6"/>'
    +'<circle class="v" cx="30" cy="30" r="24" fill="none" stroke="'+L.fg+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-p)).toFixed(1)+'" transform="rotate(-90 30 30)"/>'
    +'<text x="30" y="35" text-anchor="middle">'+s+'</text></svg>';}
function aaStair(l){const L=AA_LEVELS[l],at={c:0,i:1,a:2}[l];
  return '<div class="aa-gp-stair" aria-hidden="true" style="color:'+L.fg+'">'+['Core','Int.','Adv.'].map((n,k)=>'<span class="'+(k<=at?'on':'')+(k===at?' me':'')+'" style="'+(k<=at?'background:'+L.fg:'')+'">'+n+'</span>').join('')+'</div>';}
function aaDone(){try{return JSON.parse(localStorage.getItem('aa_gp_done')||'{}')||{};}catch(e){return {};}}
if(!window.AAGP){window.AAGP={
  f(btn,l){const box=btn.closest('.aa-gp');box.querySelectorAll('.aa-gp-filter button').forEach(b=>b.setAttribute('aria-pressed',b===btn?'true':'false'));
    box.querySelectorAll('.aa-gp-card').forEach(c=>{c.hidden=!(l==='all'||c.getAttribute('data-l')===l);});},
  t(btn){const k=btn.getAttribute('data-k'),d=aaDone(),on=btn.getAttribute('aria-pressed')!=='true';
    if(on){d[k]=1;}else{delete d[k];}try{localStorage.setItem('aa_gp_done',JSON.stringify(d));}catch(e){}
    btn.setAttribute('aria-pressed',on?'true':'false');
    const card=btn.closest('.aa-gp-card'),all=card.querySelectorAll('.aa-gp-act'),n=card.querySelectorAll('.aa-gp-act[aria-pressed="true"]').length,pr=card.querySelector('.aa-gp-prog');
    if(pr)pr.textContent=n===all.length?'All actions done. Take the assessment again to see your new level.':n+' of '+all.length+' actions done';}
};}
function aaGrowHtml(a,result){
  const g=AA_GROW[a.id];if(!g)return '';
  if(typeof AA_GROW_EN!=='undefined'&&!AA_GROW_EN)return '';
  aaGrowCss();
  const done=aaDone();
  const rows=a.dimensions.map(d=>{const s=result.dimScores[d.id]||0;return {d:d,s:s,l:aaLevel(s,a.perDimMax)};}).sort((x,y)=>x.s-y.s);
  const n={c:0,i:0,a:0};rows.forEach(r=>{n[r.l]++;});
  const card=(r,i,focus)=>{
    const L=g[r.d.id]&&g[r.d.id][r.l];if(!L)return '';
    let nd=0;
    const acts=L.do.map((x,k)=>{const p=x.split('|'),key=a.id+'.'+r.d.id+'.'+r.l+'.'+k,on=!!done[key];if(on)nd++;
      return '<button type="button" class="aa-gp-act" data-k="'+key+'" aria-pressed="'+(on?'true':'false')+'" onclick="AAGP.t(this)"><i>&#10003;</i><span><b>'+p[0]+'</b>'+(p[1]||'')+'</span></button>';}).join('');
    const items=L.it.map(q=>{const it=AA_ITEMS[q];return it?'<a href="'+it[2]+'"><em>'+it[0]+'</em>'+it[1]+'</a>':'';}).join('');
    const prog='<p class="aa-gp-prog">'+(nd===L.do.length?'All actions done. Take the assessment again to see your new level.':nd+' of '+L.do.length+' actions done')+'</p>';
    const body='<div class="aa-gp-h">Actions for your level</div><div class="aa-gp-acts">'+acts+'</div>'+prog
      +'<div class="aa-gp-h">Recommended for you</div><div class="aa-gp-items">'+items+'</div>';
    const st='animation-delay:'+(focus?0:80+i*70)+'ms';
    if(focus){
      return '<div class="aa-gp-card aa-gp-focus" data-l="'+r.l+'" style="'+st+';border-color:'+AA_LEVELS[r.l].fg+'">'
        +'<div class="aa-gp-side">'+aaRing(r.s,a.perDimMax,r.l,112)+'<div><strong>'+r.d.name+'</strong><div style="margin-top:8px">'+aaChip(r.l)+'</div></div>'+aaStair(r.l)
        +'<small style="color:#64748b;font-size:12.5px">'+r.s+' out of '+a.perDimMax+' · '+AA_LEVELS[r.l].d+'</small></div>'
        +'<div>'+body+'</div></div>';
    }
    return '<div class="aa-gp-card" data-l="'+r.l+'" style="'+st+'"><div class="aa-gp-top">'+aaRing(r.s,a.perDimMax,r.l,58)
      +'<div style="flex:1;min-width:0"><strong>'+r.d.name+'</strong><small>'+r.s+' out of '+a.perDimMax+' · '+AA_LEVELS[r.l].d+'</small></div>'+aaChip(r.l)+'</div>'
      +aaStair(r.l)+body+'</div>';
  };
  const levels=['c','i','a'].filter(k=>n[k]);
  const filter=levels.length>1?'<div class="aa-gp-filter" role="group" aria-label="Show dimensions by level">'
    +'<button type="button" aria-pressed="true" onclick="AAGP.f(this,&quot;all&quot;)">All '+rows.length+'</button>'
    +levels.map(k=>'<button type="button" aria-pressed="false" onclick="AAGP.f(this,&quot;'+k+'&quot;)">'+AA_LEVELS[k].n+' '+n[k]+'</button>').join('')+'</div>':'';
  return '<div class="aa-gp" id="aa-gp"><div class="aa-gp-head"><div><div class="aa-gp-eye">Your growth plan</div>'
    +'<h3>What to work on next</h3>'
    +'<p>Every dimension gets its own level from your answers, and you see only the actions and classes for that level. Start with the first card. Tick actions off as you go. <a href="/my-results/">Open my results dashboard &rarr;</a></p></div>'+filter+'</div>'
    +card(rows[0],0,true)+'<div class="aa-gp-grid">'+rows.slice(1).map((r,i)=>card(r,i,false)).join('')+'</div></div>';
}
