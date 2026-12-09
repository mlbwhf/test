import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
const OUT=process.argv[2]; fs.mkdirSync(OUT,{recursive:true});
const cards=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const css=`@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1080px;overflow:hidden;background:#fff;font-family:'Archivo',sans-serif;color:#111114}
.c{width:1080px;height:1080px;padding:72px 80px 64px;display:flex;flex-direction:column;position:relative}
.rule{position:absolute;left:0;top:0;width:100%;height:14px;background:#2545f5}
.top{display:flex;justify-content:space-between;align-items:center}
.eb{font-family:'IBM Plex Mono',monospace;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#2545f5;font-weight:600;max-width:700px;line-height:1.3}
.brand{font-weight:900;font-size:34px;letter-spacing:-.02em}.brand span{color:#2545f5}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center}
.num{font-weight:900;letter-spacing:-.05em;line-height:.9;color:#111114}
.num span{color:#2545f5}
.lab{font-size:46px;line-height:1.18;font-weight:700;letter-spacing:-.015em;margin-top:34px;max-width:900px}
.sub{font-size:32px;line-height:1.3;color:#55555e;margin-top:22px;max-width:900px}
.bot{display:flex;align-items:center;gap:18px;border-top:3px solid #111114;padding-top:26px}
.chip{font-family:'IBM Plex Mono',monospace;font-size:20px;letter-spacing:.08em;border:3px solid;padding:7px 14px;font-weight:600}
.HIGH{color:#177245}.MEDIUM{color:#9a6a00}.DERIVED{color:#2545f5}
.src{font-family:'IBM Plex Mono',monospace;font-size:22px;color:#55555e;line-height:1.35}`;
const page=await (await chromium.launch()).newPage({viewport:{width:1080,height:1080}});
for(const c of cards){
  const size=c.size||330;
  const h=`<style>${css}</style><div class="c"><div class="rule"></div><div class="top"><span class="eb">${c.eyebrow}</span><span class="brand">REPORT<span>AI</span></span></div><div class="mid"><div class="num" style="font-size:${size}px">${c.num}</div><div class="lab">${c.label}</div>${c.sub?`<div class="sub">${c.sub}</div>`:''}</div><div class="bot"><span class="chip ${c.conf}">${c.conf}</span><span class="src">${c.source}<br>report-ai.org</span></div></div>`;
  await page.setContent(h,{waitUntil:'networkidle'}); await page.evaluate(()=>document.fonts.ready);
  const over=await page.evaluate(()=>{const cd=document.querySelector('.c');return [...cd.querySelectorAll('*')].some(e=>{const r=e.getBoundingClientRect();return r.bottom>1080.5||r.right>1080.5})});
  await page.screenshot({path:`${OUT}/${c.file}`}); console.log(c.file, over?'OVERFLOW':'ok');
}
process.exit(0);
