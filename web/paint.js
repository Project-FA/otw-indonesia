// Canvas2D painted textures for "OTW" Ala Indonesia. Deterministic, rich stylized craft.
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = rx === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.wrapT = ry === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
export const texRep = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}

export function asphalt(seed = 1) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#242c3e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const l = 14 + r() * 16;
    g.fillStyle = hsl(222 + r() * 12, 18, l, 0.5);
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5);
  }
  // subtle wet sheen patches reflecting amber/blue night sky
  for (let i = 0; i < 14; i++) {
    const gr = g.createRadialGradient(r() * 512, r() * 512, 10, r() * 512, r() * 512, 70 + r() * 60);
    gr.addColorStop(0, i % 3 === 0 ? 'rgba(255,190,90,0.09)' : 'rgba(90,140,220,0.12)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  }
  return c;
}

export function plasterWall(seed = 2, baseHex = '#e6d3b2', darkHex = '#cbb38a', stripe = true) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = baseHex; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,245,220,0.18)' : 'rgba(90,65,40,0.08)';
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 50, 12 + r() * 34, r() * 3, 0, 7); g.fill();
  }
  // faint damp marks near floor
  const gr = g.createLinearGradient(0, 390, 0, 512);
  gr.addColorStop(0, 'rgba(70,55,40,0)'); gr.addColorStop(1, 'rgba(65,50,36,0.22)');
  g.fillStyle = gr; g.fillRect(0, 390, 512, 122);
  if (stripe) {
    g.fillStyle = darkHex; g.fillRect(0, 468, 512, 44);
    g.fillStyle = 'rgba(40,25,18,0.28)'; g.fillRect(0, 466, 512, 5);
  }
  return c;
}

export function ceramicTile(colA = '#dceef0', colB = '#b8d7da', grout = '#6d8a8e', grid = 8, accentRow = -1, accentCol = '#2a8f9a') {
  const [c, g] = cv(512, 512), s = 512 / grid;
  g.fillStyle = grout; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) {
    const isAcc = y === accentRow;
    g.fillStyle = isAcc ? accentCol : ((x + y) % 2 ? colA : colB);
    g.beginPath(); g.roundRect(x * s + 3, y * s + 3, s - 6, s - 6, 4); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.26)';
    g.fillRect(x * s + 6, y * s + 6, s - 16, 6);
    if (isAcc) {
      g.fillStyle = 'rgba(255,255,255,0.32)';
      g.beginPath(); g.arc(x * s + s / 2, y * s + s / 2, s * 0.18, 0, 7); g.fill();
    }
  }
  return c;
}

export function porchTile() {
  const [c, g] = cv(512, 512), s = 128;
  g.fillStyle = '#4e4842'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = x * s, py = y * s;
    g.fillStyle = (x + y) % 2 ? '#c9baa2' : '#b8a78c';
    g.fillRect(px + 3, py + 3, s - 6, s - 6);
    g.strokeStyle = '#6f5c48'; g.lineWidth = 4;
    g.strokeRect(px + 12, py + 12, s - 24, s - 24);
    g.fillStyle = '#8b4a3a';
    g.beginPath(); g.moveTo(px + s/2, py + 24); g.lineTo(px + s - 24, py + s/2); g.lineTo(px + s/2, py + s - 24); g.lineTo(px + 24, py + s/2); g.closePath(); g.fill();
    g.fillStyle = '#e6d8be';
    g.beginPath(); g.arc(px + s/2, py + s/2, 12, 0, 7); g.fill();
  }
  return c;
}

export function woodPlanks(seed = 3, hue = 28, sat = 46, lig = 38) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 6, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = lig - 5 + r() * 10;
    g.fillStyle = hsl(hue + r() * 6 - 3, sat, L); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 16; k++) {
      g.strokeStyle = hsl(hue - 3, sat, L - 10 - r() * 6, 0.45);
      g.lineWidth = 1.5 + r() * 2;
      const x = i * w + 5 + r() * (w - 10);
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 8 - 4, 170, x + r() * 8 - 4, 340, x + r() * 6 - 3, 512); g.stroke();
    }
    g.fillStyle = 'rgba(20,12,8,0.8)'; g.fillRect(i * w, 0, 3, 512);
    const cut = 90 + r() * 340;
    g.fillStyle = 'rgba(20,12,8,0.65)'; g.fillRect(i * w, cut, w, 3);
  }
  return c;
}

export function bedSheet(base = '#2f6d8c', stripe = '#5aa0bd', check = '#d9ecf2') {
  const [c, g] = cv(512, 512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe;
  for (let i = 0; i < 512; i += 64) { g.fillRect(i, 0, 22, 512); g.globalAlpha = 0.55; g.fillRect(0, i, 512, 22); g.globalAlpha = 1; }
  g.fillStyle = check; g.globalAlpha = 0.28;
  for (let i = 28; i < 512; i += 64) { g.fillRect(i, 0, 6, 512); g.fillRect(0, i, 512, 6); }
  g.globalAlpha = 1;
  return c;
}

export function corrugatedRoof(col = '#63717d') {
  const [c, g] = cv(256, 256);
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 24) {
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(i, 0, 8, 256);
    g.fillStyle = 'rgba(10,14,22,0.28)'; g.fillRect(i + 12, 0, 9, 256);
  }
  return c;
}

export function signBoard(title, sub = '', bg = '#1e5a46', fg = '#ffdd59', border = '#f4f1e6', w = 1024, h = 320) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(18, 18, w - 36, h - 36);
  g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(36, 36, w - 72, h - 72);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (sub) {
    g.fillStyle = '#241726'; g.font = '900 108px "DejaVu Sans", Arial Black, sans-serif';
    g.fillText(title, w / 2 + 5, h * 0.42 + 6);
    g.fillStyle = fg; g.fillText(title, w / 2, h * 0.42);
    g.fillStyle = '#ffffff'; g.font = 'bold 46px "DejaVu Sans", Arial, sans-serif';
    g.fillText(sub, w / 2, h * 0.74);
  } else {
    g.fillStyle = '#241726'; g.font = '900 120px "DejaVu Sans", Arial Black, sans-serif';
    g.fillText(title, w / 2 + 5, h / 2 + 6);
    g.fillStyle = fg; g.fillText(title, w / 2, h / 2);
  }
  return c;
}

export function wallClock(hour = 19, min = 0) {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#d94c38'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.fill();
  g.lineWidth = 14; g.strokeStyle = '#241726'; g.stroke();
  g.fillStyle = '#fff9ec'; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#241726'; g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30 - Math.PI / 2, major = i % 5 === 0;
    g.strokeStyle = major ? '#241726' : '#8a8275'; g.lineWidth = major ? 9 : 4;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * (major ? 168 : 186), 256 + Math.sin(a) * (major ? 168 : 186));
    g.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200);
    g.stroke();
  }
  g.fillStyle = '#241726'; g.font = '900 48px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    g.fillText(String(n), 256 + Math.cos(a) * 136, 256 + Math.sin(a) * 136);
  }
  // hands
  const mh = (min / 60) * Math.PI * 2 - Math.PI / 2;
  const hh = ((hour % 12 + min / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = '#241726'; g.lineCap = 'round';
  g.lineWidth = 18; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(hh) * 105, 256 + Math.sin(hh) * 105); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(mh) * 155, 256 + Math.sin(mh) * 155); g.stroke();
  g.fillStyle = '#d94c38'; g.beginPath(); g.arc(256, 256, 18, 0, 7); g.fill();
  return c;
}

export function calendarCard(day = 'SABTU', date = '19:00', note = 'NGOPI!') {
  const [c, g] = cv(384, 480);
  g.fillStyle = '#fff9ee'; g.fillRect(0, 0, 384, 480);
  g.fillStyle = '#d93832'; g.fillRect(0, 0, 384, 118);
  g.strokeStyle = '#241726'; g.lineWidth = 12; g.strokeRect(6, 6, 372, 468);
  g.fillStyle = '#ffffff'; g.font = '900 58px "DejaVu Sans", sans-serif'; g.textAlign = 'center';
  g.fillText(day, 192, 80);
  g.fillStyle = '#241726'; g.font = '900 84px "DejaVu Sans", sans-serif';
  g.fillText(date, 192, 236);
  g.fillStyle = '#d93832'; g.font = '900 62px "DejaVu Sans", sans-serif';
  g.fillText(note, 192, 340);
  g.strokeStyle = '#d93832'; g.lineWidth = 8;
  g.beginPath(); g.ellipse(192, 322, 130, 56, -0.06, 0, 7); g.stroke();
  g.fillStyle = '#4a3d33'; g.font = 'bold 34px "DejaVu Sans", sans-serif';
  g.fillText('Warkop Mas Budi', 192, 428);
  return c;
}

export function sachetStrip(seed = 11) {
  const [c, g] = cv(256, 768), r = rng(seed);
  g.clearRect(0, 0, 256, 768);
  const cols = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d', '#8338ec'];
  g.strokeStyle = '#241726'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 760); g.stroke();
  for (let i = 0; i < 6; i++) {
    const y = 26 + i * 120, col = cols[(i + seed) % cols.length];
    g.fillStyle = col;
    g.beginPath(); g.roundRect(38, y, 180, 106, 8); g.fill();
    g.strokeStyle = '#241726'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#fff5cc';
    g.beginPath(); g.roundRect(62, y + 18, 132, 34, 6); g.fill();
    g.fillStyle = '#241726'; g.beginPath(); g.arc(128, y + 76, 18, 0, 7); g.fill();
    g.fillStyle = '#ffdd59'; g.beginPath(); g.arc(128, y + 76, 10, 0, 7); g.fill();
  }
  return c;
}

export function glassDisplayFront() {
  const [c, g] = cv(512, 384);
  g.fillStyle = 'rgba(220,240,250,0.28)'; g.fillRect(0, 0, 512, 384);
  // shelves of gorengan & buns inside
  for (const sy of [130, 255, 360]) {
    g.fillStyle = '#6f4e37'; g.fillRect(10, sy, 492, 14);
    for (let x = 44; x < 470; x += 66) {
      g.fillStyle = sy === 130 ? '#e39b39' : '#c77d32';
      g.beginPath(); g.ellipse(x, sy - 16, 26, 18, 0.15, 0, 7); g.fill();
      g.strokeStyle = '#241726'; g.lineWidth = 3; g.stroke();
    }
  }
  // diagonal glare
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.beginPath(); g.moveTo(60, 0); g.lineTo(140, 0); g.lineTo(30, 384); g.lineTo(-20, 384); g.closePath(); g.fill();
  g.strokeStyle = '#b9c8d0'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 370);
  return c;
}

/** Iconic crooked printed PHOTO POSTER of the Warkop taped onto Dani's bedroom wall! */
export function warkopPoster() {
  const [c, g] = cv(1024, 1024);
  // Slight off-white photographic print margin
  g.fillStyle = '#faf5e8'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = '#241726'; g.lineWidth = 10; g.strokeRect(6, 6, 1012, 1012);

  // Inner printed photo area
  g.save();
  g.beginPath(); g.rect(36, 36, 952, 952); g.clip();

  // Warm tungsten wall background
  const bg = g.createLinearGradient(0, 36, 0, 988);
  bg.addColorStop(0, '#a86f38'); bg.addColorStop(0.55, '#d69952'); bg.addColorStop(1, '#6f4222');
  g.fillStyle = bg; g.fillRect(36, 36, 952, 952);

  // Glowing hanging bulb radial halo
  const bulb = g.createRadialGradient(512, 230, 18, 512, 230, 420);
  bulb.addColorStop(0, 'rgba(255,248,185,0.95)'); bulb.addColorStop(0.35, 'rgba(255,205,100,0.45)'); bulb.addColorStop(1, 'rgba(255,180,70,0)');
  g.fillStyle = bulb; g.fillRect(36, 36, 952, 952);

  // Warkop signboard inside photo
  g.fillStyle = '#1d5b47'; g.fillRect(150, 74, 724, 142);
  g.strokeStyle = '#ffdd59'; g.lineWidth = 10; g.strokeRect(160, 84, 704, 122);
  g.fillStyle = '#ffdd59'; g.font = '900 66px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('WARKOP MAS BUDI', 512, 134);
  g.fillStyle = '#ffffff'; g.font = 'bold 30px "DejaVu Sans", sans-serif';
  g.fillText('KOPI • MI • GORENGAN • 24 JAM', 512, 182);

  // Hanging bulb cord
  g.strokeStyle = '#241726'; g.lineWidth = 8; g.beginPath(); g.moveTo(512, 36); g.lineTo(512, 240); g.stroke();
  g.fillStyle = '#fff9d6'; g.beginPath(); g.arc(512, 260, 28, 0, 7); g.fill();
  g.strokeStyle = '#241726'; g.lineWidth = 5; g.stroke();

  // Sachet strips left & right
  const cols = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d'];
  for (const sx of [100, 180, 844, 924]) {
    g.strokeStyle = '#241726'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx, 215); g.lineTo(sx, 620); g.stroke();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = cols[(i + sx) % cols.length];
      g.beginPath(); g.roundRect(sx - 28, 240 + i * 58, 56, 48, 5); g.fill();
      g.strokeStyle = '#241726'; g.lineWidth = 3; g.stroke();
    }
  }

  // Wooden counter + warm blue wall paneling
  g.fillStyle = '#5c3822'; g.fillRect(36, 560, 952, 428);
  g.fillStyle = '#8b5734'; g.fillRect(36, 540, 952, 54);
  g.strokeStyle = '#241726'; g.lineWidth = 6; g.strokeRect(36, 540, 952, 54);
  // Blue plastic stools painted inside the poster
  for (const bx of [240, 780]) {
    g.fillStyle = '#2b6fb8'; g.beginPath(); g.roundRect(bx - 64, 710, 128, 36, 8); g.fill();
    g.strokeStyle = '#241726'; g.lineWidth = 6; g.stroke();
    g.fillRect(bx - 52, 746, 18, 170); g.fillRect(bx + 34, 746, 18, 170);
  }
  // Coffee glasses on counter
  for (const gx of [340, 680]) {
    g.fillStyle = '#f2e8cf'; g.beginPath(); g.roundRect(gx - 24, 484, 48, 60, 6); g.fill();
    g.fillStyle = '#3a2216'; g.fillRect(gx - 18, 504, 36, 34);
    g.strokeStyle = '#241726'; g.lineWidth = 4; g.strokeRect(gx - 24, 484, 48, 60);
  }
  // Faint paper fold crease across the photo so it obviously reads as a printed poster!
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(36, 512); g.lineTo(988, 512); g.stroke();
  g.strokeStyle = 'rgba(30,20,14,0.18)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(36, 516); g.lineTo(988, 516); g.stroke();

  // Tiny "PRINT A3" paper texture grain
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 40; i++) g.fillRect(36, 36 + i * 24, 952, 3);
  g.restore();

  // Slight comic label on bottom border of print? No — keep it purely visual like a cheap printed photo!
  return c;
}
