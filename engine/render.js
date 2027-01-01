// node engine/render.js <episode>                  renders out/<episode>/video.mp4 (run sound.py first)
// node engine/render.js <episode> stills 1,5.5,20  saves small check frames instead
// node engine/render.js <episode> sound           puts a new mix.wav on the finished video (only if timing.json didn't change)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process'), os = require('os');
const ROOT = path.resolve(__dirname, '..'), FPS = 30, [, , ep, mode, times] = process.argv;
const OUT = path.join(ROOT, 'out', ep);
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };

const server = http.createServer((q, r) => {
  const p = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPE[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(r);
});

function run(args) {
  return new Promise((ok, no) => {
    const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
    p.on('close', c => c ? no(new Error('ffmpeg exit ' + c)) : ok()); p.on('error', no); run.last = p;
  });
}

async function open(browser) {
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); });
  await page.goto(`http://localhost:${server.address().port}/engine/index.html?ep=${ep}`);
  await page.waitForFunction('window.ready', null, { timeout: 180000 });
  return page;
}
const frame = async (page, t, w = 1080) => Buffer.from(await page.evaluate(([t, w]) => {
  draw(t); let c = document.getElementById('o');
  if (w < 1080) { const d = document.createElement('canvas'); d.width = w; d.height = w * 16 / 9; d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); c = d; }
  return c.toDataURL('image/jpeg', .93).split(',')[1];
}, [t, w]), 'base64');

async function part(i, a, b) {
  const browser = await launch(), page = await open(browser),   // one browser each: a shared one draws every part in turn
    file = path.join(OUT, `part${i}.mp4`);
  const done = run(['-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', file]);
  const { stdin } = run.last;
  for (let f = a; f < b; f++) if (!stdin.write(await frame(page, f / FPS))) await new Promise(r => stdin.once('drain', r));
  stdin.end(); await done; await browser.close(); return file;
}

const join = async picture => {
  const tmp = path.join(OUT, 'new.mp4');
  await run([...picture, '-i', path.join(OUT, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', 'loudnorm=I=-14:TP=-1.5,alimiter=limit=0.85:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', tmp]);
  fs.renameSync(tmp, path.join(OUT, 'video.mp4'));
};

const launch = () => chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

server.listen(0, async () => {
  if (mode === 'sound') await join(['-i', path.join(OUT, 'video.mp4')]);
  else if (mode === 'stills') {
    const browser = await launch(), page = await open(browser);
    for (const t of times.split(',')) fs.writeFileSync(path.join(OUT, `still-${t}.jpg`), await frame(page, +t, 432));
    await browser.close();
  } else {
    const last = JSON.parse(fs.readFileSync(path.join(OUT, 'timing.json'))).at(-1);
    const n = Math.floor((last.t + last.d + last.g) * FPS), k = Math.min(4, os.cpus().length);
    const files = await Promise.all([...Array(k).keys()].map(i => part(i, Math.floor(n * i / k), Math.floor(n * (i + 1) / k))));
    fs.writeFileSync(path.join(OUT, 'parts.txt'), files.map(f => `file '${f}'`).join('\n'));
    await join(['-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt')]);
    files.forEach(f => fs.unlinkSync(f));
    console.log(`${ep}: rendered ${n} frames`);
  }
  server.close();
});
