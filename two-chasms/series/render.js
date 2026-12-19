// Render the AI chasm series videos from video.html.
// node render.js 3            -> video/ep-03.mp4 (+ ep-03-poster.jpg)
// node render.js 3 stills     -> stills/ep-03-*.jpg at scene midpoints (quick check)
// node render.js all          -> all six episodes
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
const fs = require('fs');
const FPS = 30;

async function one(b, n, stills) {
  const p = await b.newPage({viewport: {width: 1080, height: 1350}});
  await p.goto('file://' + path.resolve(__dirname, 'video.html') + '?ep=' + n);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const dur = await p.evaluate(() => window.DURATION);
  const nn = String(n).padStart(2, '0');
  if (stills) {
    fs.mkdirSync(path.resolve(__dirname, 'stills'), {recursive: true});
    const marks = await p.evaluate(() => { let t = 0; return EPISODES.find(e => e.n === +new URLSearchParams(location.search).get('ep')).scenes.map(s => { const m = t + s.d * 0.7; t += s.d - 0.4; return m; }); });
    for (const [i, t] of marks.entries()) {
      await p.evaluate(t => seek(t), t);
      await p.screenshot({path: path.resolve(__dirname, `stills/ep-${nn}-${i}.jpg`), type: 'jpeg', quality: 80});
    }
    await p.close(); return;
  }
  fs.mkdirSync(path.resolve(__dirname, 'video'), {recursive: true});
  const out = path.resolve(__dirname, `video/ep-${nn}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const frames = Math.round(dur * FPS);
  for (let i = 0; i < frames; i++) {
    await p.evaluate(t => seek(t), i / FPS);
    const buf = await p.screenshot({type: 'jpeg', quality: 92});
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.evaluate(() => seek(3));
  await p.screenshot({path: path.resolve(__dirname, `video/ep-${nn}-poster.jpg`), type: 'jpeg', quality: 88});
  await p.close();
  console.log('done', out, dur.toFixed(1) + 's');
}

(async () => {
  const arg = process.argv[2] || '1', stills = process.argv[3] === 'stills';
  const list = arg === 'all' ? [1, 2, 3, 4, 5, 6] : [+arg];
  const b = await chromium.launch();
  for (const n of list) await one(b, n, stills);
  await b.close();
})();
