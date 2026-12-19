// Renders two-chasms-explainer.html to MP4: seeks the timeline frame by frame and pipes JPEGs to ffmpeg.
// Usage: node render.js [fps]   (run from this folder)
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
const fps = +process.argv[2] || 30;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  await p.goto('file://' + path.resolve(__dirname, 'two-chasms-explainer.html'));
  await p.evaluate(() => document.fonts.ready);
  const dur = await p.evaluate(() => window.DURATION);
  const out = path.resolve(__dirname, 'two-chasms-explainer.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let i = 0; i < dur * fps; i++) {
    await p.evaluate(t => seek(t), i / fps);
    ff.stdin.write(await p.screenshot({type: 'jpeg', quality: 95}));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.evaluate(() => seek(26.5));
  await p.screenshot({path: path.resolve(__dirname, 'two-chasms-explainer-poster.jpg'), type: 'jpeg', quality: 88});
  await b.close();
  console.log('done', out);
})();
