// usage: [SCALE=0.5] [RESUME=1] [SWIFTSHADER=1] node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const { chromium } = pw;

const [,, outdir, spec, step = '1', qual = '0.95'] = process.argv;
if (!outdir || !spec) {
  console.error('usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]');
  process.exit(1);
}
fs.mkdirSync(outdir, { recursive: true });

let frames = [];
for (const part of spec.split(',')) {
  if (part.includes('-')) {
    const [a, b] = part.split('-').map(Number);
    for (let f = a; f <= b; f += +step) frames.push(f);
  } else {
    frames.push(+part);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const root = process.env.WEB || path.resolve('web');
const srv = http.createServer((q, s) => {
  const urlPath = decodeURIComponent(q.url.split('?')[0]);
  if (urlPath === '/favicon.ico') { s.writeHead(204); return s.end(); }
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const p = path.join(root, rel);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  const ext = path.extname(p).toLowerCase();
  s.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise((r) => srv.on('listening', r));

function hasGpu() {
  if (process.env.SWIFTSHADER === '1') return false;
  if (fs.existsSync('/dev/dri/renderD128')) return true;
  try {
    execSync('nvidia-smi -L', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const useGpu = hasGpu();
const args = useGpu
  ? ['--ignore-gpu-blocklist', '--enable-webgl', '--enable-unsafe-swiftshader']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const launchOpts = { args };
if (fs.existsSync('/usr/bin/google-chrome')) launchOpts.executablePath = '/usr/bin/google-chrome';

const b = await chromium.launch(launchOpts);
const scale = Number(process.env.SCALE || 1);
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', (m) => console.log('PAGE', m.text()));
pg.on('pageerror', (e) => console.log('ERR', e.message));

await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.HASH || ''}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) {
  console.log('page error');
  await b.close();
  srv.close();
  process.exit(1);
}

const t0 = Date.now();
let rendered = 0;
for (const f of frames) {
  const fp = path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && fs.existsSync(fp)) {
    try {
      if (fs.statSync(fp).size > 0) continue;
    } catch {}
  }
  const d = await pg.evaluate(([f, q, s]) => {
    if (window.location.hash === '#nd') window.DEBUG_ND = 1;
    if (window.location.hash === '#e') window.DEBUG_E = 1;
    window.renderFrame(f);
    const src = document.getElementById('c');
    if (s >= 0.99) return src.toDataURL('image/jpeg', q);
    const oc = document.createElement('canvas');
    oc.width = Math.round(src.width * s);
    oc.height = Math.round(src.height * s);
    oc.getContext('2d').drawImage(src, 0, 0, oc.width, oc.height);
    return oc.toDataURL('image/jpeg', q);
  }, [f, +qual, scale]);
  const tmp = `${fp}.tmp`;
  fs.writeFileSync(tmp, Buffer.from(d.split(',')[1], 'base64'));
  fs.renameSync(tmp, fp);
  rendered++;
}

const denom = Math.max(rendered, 1);
console.log(`done ${rendered}/${frames.length} rendered (${useGpu ? 'GPU' : 'SwiftShader'}), ${((Date.now() - t0) / denom / 1000).toFixed(2)} s/frame`);
await b.close();
srv.close();
