// Render the case-study videos (spacex.html, musk.html) to MP4. node render.js spacex|musk|all [stills [t1,t2,...]]
// node render.js 3            -> video/ep-03.mp4 (+ ep-03-poster.jpg)
// node render.js 3 stills     -> stills/ep-03-*.jpg at scene midpoints (quick check)
// node render.js all          -> all six episodes
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
const fs = require('fs');
const FPS = 30;

async function one(b, n, stills) {
  const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  await p.goto('file://' + path.resolve(__dirname, '' + n + '.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const dur = await p.evaluate(() => window.DURATION);
  const nn = n;
  if (stills) {
    fs.mkdirSync(path.resolve(__dirname, 'stills'), {recursive: true});
    const marks = process.argv[4] ? process.argv[4].split(',').map(Number) : [3, 10, 18, 25, 32, 38, 44, 50];
    for (const [i, t] of marks.entries()) {
      await p.evaluate(t => seek(t), t);
      await p.screenshot({path: path.resolve(__dirname, `stills/${nn}-${i}.jpg`), type: 'jpeg', quality: 80});
    }
    await p.close(); return;
  }
  fs.mkdirSync(path.resolve(__dirname, 'video'), {recursive: true});
  const out = path.resolve(__dirname, `video/${nn}.mp4`);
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
  await p.evaluate(() => seek(4.5));
  await p.screenshot({path: path.resolve(__dirname, `video/${nn}-poster.jpg`), type: 'jpeg', quality: 88});
  await p.close();
  console.log('done', out, dur.toFixed(1) + 's');
}

(async () => {
  const arg = process.argv[2] || '1', stills = process.argv[3] === 'stills';
  const list = arg === 'all' ? ['spacex', 'musk'] : [arg];
  const b = await chromium.launch();
  for (const n of list) await one(b, n, stills);
  await b.close();
})();
