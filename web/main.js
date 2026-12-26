import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, overlayAt } from './story.js';

const W = 1080, H = 1920;
const glCanvas = document.getElementById('gl');
const outCanvas = document.getElementById('c');
const outCtx = outCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1200);
const rx = (a) => a * Math.PI / 180;

// ---------- toon materials ----------
const grad = (() => {
  const d = new Uint8Array([92, 92, 92, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: rx_ === 1 && ry_ === 1 ? P.tex(c) : P.texRep(c, rx_, ry_), color });
const texBasic = (c, rx_ = 1, ry_ = 1) => new THREE.MeshBasicMaterial({ map: rx_ === 1 && ry_ === 1 ? P.tex(c) : P.texRep(c, rx_, ry_), side: THREE.DoubleSide });

const M = {
  asphalt: texM(P.asphalt(1), 2, 14),
  sidewalk: toon({ color: '#4c5466' }),
  curb: toon({ color: '#d8dbe2' }),
  laneYellow: toon({ color: '#f2c14e', emissive: '#6e5210', emissiveIntensity: 0.35 }),
  whitePaint: toon({ color: '#e6ecf5' }),
  rukoDark: toon({ color: '#27314a' }),
  rukoMid: toon({ color: '#33405e' }),
  rukoWarm: toon({ color: '#5c4b44' }),
  pole: toon({ color: '#383f4c' }),
  winWarm: new THREE.MeshBasicMaterial({ color: '#ffcb6b' }),
  winCool: new THREE.MeshBasicMaterial({ color: '#4b6b96' }),
  redLight: new THREE.MeshBasicMaterial({ color: '#ff2b2b' }),
  dimAmber: toon({ color: '#3b321a' }),
  dimGreen: toon({ color: '#1a3625' }),

  roomWall: texM(P.plasterWall(2, '#ecd9ba', '#c8af88', true), 1, 1),
  roomFloor: texM(P.ceramicTile('#4d6b87', '#425e78', '#2a3c4d', 6), 2, 2),
  wood: texM(P.woodPlanks(3, 28, 48, 36), 1, 1),
  woodDark: toon({ color: '#4f3321' }),
  woodLight: toon({ color: '#9c6c43' }),
  bedSheet: texM(P.bedSheet('#2a6b8c', '#4fa0c2', '#e4f3f8'), 1, 1),
  bedSheetDani: texM(P.bedSheet('#3e4a70', '#6072a6', '#e4e9f5'), 1, 1),
  pillow: toon({ color: '#f7f2e8' }),
  blanketRiko: toon({ color: '#d9534f' }),
  wardrobe: toon({ color: '#7a4f30' }),
  metal: toon({ color: '#adb8c4' }),
  lampShade: new THREE.MeshBasicMaterial({ color: '#ffe59c' }),

  bathWall: texM(P.ceramicTile('#dceff0', '#c2e0e3', '#6b8e91', 8, 5, '#2b8a96'), 2, 1),
  bathFloor: texM(P.ceramicTile('#9abdc2', '#89aeb3', '#4d6b70', 6), 2, 2),
  porcelain: toon({ color: '#f4f8fa' }),
  mirror: new THREE.MeshBasicMaterial({ color: '#b8e0f0' }),
  waterStream: new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0.78 }),

  porchTile: texM(P.porchTile(), 3, 2),
  alleyWall: texM(P.plasterWall(5, '#c4b8a6', '#8a7e6e', true), 2, 1),
  alleyConcrete: toon({ color: '#394154' }),
  awning: texM(P.corrugatedRoof('#5a6b78'), 3, 1),
  ironFence: toon({ color: '#272c36' }),
  plant: toon({ color: '#3d7a47' }),
  pot: toon({ color: '#9c4a32' }),
  scooterRed: toon({ color: '#d92f2f' }),
  scooterDark: toon({ color: '#232834' }),
  scooterSeat: toon({ color: '#1b1d24' }),
  headlight: new THREE.MeshBasicMaterial({ color: '#fff3a8' }),
  taillight: new THREE.MeshBasicMaterial({ color: '#ff2b2b' }),
  plasticBlue: toon({ color: '#256ec2' }),
  stoolRed: toon({ color: '#cc3535' }),

  warkopWall: texM(P.woodPlanks(8, 28, 42, 42), 2, 1),
  warkopFloor: texM(P.ceramicTile('#7d634b', '#6d553f', '#423225', 6), 2, 2),
  daniWall: texM(P.plasterWall(9, '#cddae6', '#a4b4c4', true), 1, 1),
  daniFloor: texM(P.ceramicTile('#c9baa4', '#b8a890', '#756858', 6), 2, 2),
  tape: toon({ color: '#efe0a8' }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true;
  if (opts.noInk) m.userData.ndSkip = true;
  parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
  }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color('#091229') }, hor: { value: new THREE.Color('#1c2a4d') }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color('#000') }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 28, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- global lights ----------
const hemi = new THREE.HemisphereLight('#8aa8e8', '#2a221d', 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffcf86', 1.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#0e1730', 30, 180);

// Reusable active-zone PointLights (2 lights only = 4x faster shading on CPU & GPU!)
const plKey = new THREE.PointLight('#ffc15e', 5.2, 18, 1.2); scene.add(plKey);
const plAccent = new THREE.PointLight('#ff3b30', 0.0, 16, 1.2); scene.add(plAccent);

// ==================== WORLD: 6 DISTINCT INDONESIAN NIGHT ZONES ====================
const world = new THREE.Group(); scene.add(world);

// ---------- ZONE 1: Jalanan / Lampu Merah (x=0, z=0) ----------
const z1 = new THREE.Group(); world.add(z1);
add(box(9.6, 0.2, 76), M.asphalt, 0, -0.1, -12, z1, { cast: false });
for (const s of [-1, 1]) {
  add(box(3.4, 0.26, 76), M.sidewalk, s * 6.5, 0.03, -12, z1, { cast: false });
  add(box(0.28, 0.28, 76), M.curb, s * 4.9, 0.04, -12, z1, { cast: false });
}
// yellow dashed lane marks & zebra cross
for (let z = -42; z <= 18; z += 4.2) add(box(0.18, 0.03, 2.1), M.laneYellow, 0, 0.02, z, z1, { cast: false, noInk: true });
for (let x = -3.8; x <= 3.8; x += 0.95) add(box(0.55, 0.03, 2.6), M.whitePaint, x, 0.02, -3.5, z1, { cast: false, noInk: true });

// Hero Traffic Light gantry
const tlPole = add(new THREE.CylinderGeometry(0.14, 0.17, 6.2, 10), M.pole, -4.4, 3.1, -6.5, z1);
const tlArm = add(box(4.8, 0.18, 0.18), M.pole, -2.0, 5.7, -6.5, z1);
const tlBox = add(box(0.86, 2.15, 0.62), M.scooterDark, -0.15, 5.05, -6.5, z1);
add(box(0.94, 0.12, 0.72), M.pole, -0.15, 6.18, -6.5, z1);
const redBulb = add(new THREE.SphereGeometry(0.26, 16, 14), M.redLight, -0.15, 5.65, -6.22, z1, { cast: false, noInk: true });
add(new THREE.SphereGeometry(0.23, 14, 12), M.dimAmber, -0.15, 5.05, -6.22, z1, { cast: false, noInk: true });
add(new THREE.SphereGeometry(0.23, 14, 12), M.dimGreen, -0.15, 4.45, -6.22, z1, { cast: false, noInk: true });
// soft red glow halo sprite
const redHalo = add(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,48,40', 0.62)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -0.15, 5.65, -6.02, z1, { cast: false, noInk: true });

// Ruko skyline along street
const rukoList = [
  [-9.5, -14, 5.2, 9, 10, M.rukoDark], [-9.5, -26, 5.6, 12, 9, M.rukoWarm], [-9.5, -2, 5.2, 8.2, 9, M.rukoMid],
  [9.5, -10, 5.4, 10.5, 10, M.rukoMid], [9.5, -22, 5.4, 8.5, 9, M.rukoDark], [9.5, -34, 5.8, 13, 10, M.rukoWarm],
  [-4.2, -38, 10, 14, 6, M.rukoDark], [5.0, -40, 11, 16, 6, M.rukoMid],
];
rukoList.forEach(([x, z, w, h, d, mat], i) => {
  add(box(w, h, d), mat, x, h / 2, z, z1);
  if (Math.abs(x) < 11 && z > -35) {
    const side = x < 0 ? 1 : -1;
    for (let fy = 2.6; fy < h - 1; fy += 2.6) for (let fz = -d * 0.3; fz <= d * 0.3; fz += 2.6) {
      add(box(0.12, 1.0, 1.3), (i + fy) % 2 === 0 ? M.winWarm : M.winCool, x + side * (w / 2 + 0.02), fy, z + fz, z1, { cast: false, noInk: true });
    }
  }
});
// Streetlamp right sidewalk
add(new THREE.CylinderGeometry(0.1, 0.12, 5.8, 8), M.pole, 4.9, 2.9, -3.0, z1);
add(box(1.5, 0.12, 0.12), M.pole, 4.2, 5.75, -3.0, z1);
add(box(0.55, 0.16, 0.35), M.lampShade, 3.6, 5.65, -3.0, z1, { cast: false, noInk: true });
// Distant parked motor silhouette on right edge (far out of center)
const streetScooter = new THREE.Group(); streetScooter.position.set(3.2, 0, -15); z1.add(streetScooter);
add(box(0.5, 0.7, 1.5), M.scooterDark, 0, 0.65, 0, streetScooter);
add(new THREE.SphereGeometry(0.16, 10, 8), M.headlight, 0, 0.92, 0.78, streetScooter, { cast: false, noInk: true });
// Moving distant car/scooter headlight pair for living night street
const movingLight = new THREE.Group(); movingLight.position.set(1.8, 0.6, -34); z1.add(movingLight);
add(new THREE.SphereGeometry(0.16, 10, 8), M.headlight, -0.45, 0, 0, movingLight, { cast: false, noInk: true });
add(new THREE.SphereGeometry(0.16, 10, 8), M.headlight, 0.45, 0, 0, movingLight, { cast: false, noInk: true });
add(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,235,170', 0.45)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0.2, movingLight, { cast: false, noInk: true });

// ---------- ZONE 2: Kamar Riko (x=60, z=0) ----------
const z2 = new THREE.Group(); z2.position.set(60, 0, 0); world.add(z2);
add(box(9.0, 0.2, 8.6), M.roomFloor, 0, -0.1, 0, z2, { cast: false });
add(tbox(9.0, 4.4, 0.25, 4), M.roomWall, 0, 2.2, -3.9, z2, { cast: false }); // back wall
add(tbox(0.25, 4.4, 8.6, 4), M.roomWall, -4.4, 2.2, 0, z2, { cast: false }); // left wall
add(tbox(0.25, 4.4, 8.6, 4), M.roomWall, 4.4, 2.2, 0, z2, { cast: false }); // right wall
add(box(9.0, 0.2, 8.6), M.woodDark, 0, 4.4, 0, z2, { cast: false });

// Bed on left-back
const bed2 = new THREE.Group(); bed2.position.set(-1.3, 0, -2.0); z2.add(bed2);
add(box(2.4, 0.36, 3.0), M.wood, 0, 0.22, 0, bed2);
add(box(2.26, 0.32, 2.86), M.bedSheet, 0, 0.52, 0, bed2);
add(box(2.4, 1.15, 0.16), M.woodDark, 0, 0.65, -1.48, bed2); // headboard
const pil2 = add(box(1.1, 0.26, 0.62), M.pillow, -0.25, 0.78, -1.0, bed2); pil2.rotation.y = 0.08;
const blk2 = add(box(1.65, 0.2, 1.45), M.blanketRiko, 0.22, 0.72, 0.55, bed2); blk2.rotation.y = -0.14;

// Nightstand & warm desk lamp
add(box(0.95, 0.68, 0.85), M.wood, 1.25, 0.34, -3.15, z2);
add(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12), M.metal, 1.25, 0.72, -3.15, z2);
add(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), M.metal, 1.25, 1.0, -3.15, z2);
add(new THREE.ConeGeometry(0.28, 0.32, 14, 1, true), M.lampShade, 1.25, 1.28, -3.15, z2, { noInk: true });

// Hero Wall Clock (19:00) & SABTU Calendar on back wall
const clockMat = new THREE.MeshBasicMaterial({ map: P.tex(P.wallClock(19, 0)), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
const clock2 = add(new THREE.PlaneGeometry(1.15, 1.15), clockMat, 1.15, 2.72, -3.72, z2, { cast: false, noInk: true });
const cal2 = add(new THREE.PlaneGeometry(0.85, 1.06), texBasic(P.calendarCard('SABTU', '19:00', 'NGOPI!')), -1.1, 2.58, -3.72, z2, { cast: false, noInk: true });

// Wardrobe slightly ajar on right
const ward2 = new THREE.Group(); ward2.position.set(3.25, 0, -2.1); z2.add(ward2);
add(box(1.6, 2.75, 1.0), M.wardrobe, 0, 1.38, 0, ward2);
const doorL = add(box(0.75, 2.5, 0.08), M.woodLight, -0.78, 1.35, 0.68, ward2); doorL.rotation.y = -0.65;
add(box(0.75, 2.5, 0.08), M.woodLight, 0.38, 1.35, 0.52, ward2);
// colorful shirts hanging inside ajar door
add(box(0.22, 0.9, 0.35), toon({ color: '#e63946' }), -0.35, 1.7, 0.15, ward2);
add(box(0.22, 0.9, 0.35), toon({ color: '#ffdd59' }), -0.1, 1.65, 0.12, ward2);
add(box(0.22, 0.9, 0.35), toon({ color: '#2a9d8f' }), 0.15, 1.72, 0.15, ward2);

// Floor clutter (slippers, crumpled shirt)
add(box(0.32, 0.1, 0.55), toon({ color: '#2b7de9' }), 0.4, 0.05, 0.4, z2).rotation.y = 0.4;
add(box(0.32, 0.1, 0.55), toon({ color: '#2b7de9' }), 1.25, 0.05, 0.9, z2).rotation.y = -0.8;
add(box(0.65, 0.18, 0.52), toon({ color: '#f4a261' }), 1.85, 0.09, -0.6, z2).rotation.y = 0.6;
// Window on left wall showing dark blue night sky
add(box(0.12, 1.4, 1.5), new THREE.MeshBasicMaterial({ color: '#14264a' }), -4.25, 2.35, -0.8, z2, { cast: false, noInk: true });
add(box(0.15, 0.08, 1.55), M.woodDark, -4.23, 2.35, -0.8, z2);
add(box(0.15, 1.45, 0.08), M.woodDark, -4.23, 2.35, -0.8, z2);
// Red panic strobe bulb halo overhead
const panicGlow2 = add(new THREE.PlaneGeometry(5.5, 5.5), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,30,45', 0.65)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 2.8, -3.55, z2, { cast: false, noInk: true });

// ---------- ZONE 3: Wastafel / Kamar Mandi (x=120, z=0) ----------
const z3 = new THREE.Group(); z3.position.set(120, 0, 0); world.add(z3);
add(box(7.4, 0.2, 7.4), M.bathFloor, 0, -0.1, 0, z3, { cast: false });
add(tbox(7.4, 4.2, 0.25, 3), M.bathWall, 0, 2.1, -3.2, z3, { cast: false });
add(tbox(0.25, 4.2, 7.4, 3), M.bathWall, -3.6, 2.1, 0, z3, { cast: false });
add(tbox(0.25, 4.2, 7.4, 3), M.bathWall, 3.6, 2.1, 0, z3, { cast: false });
// Sink vanity & porcelain basin
add(box(2.1, 0.85, 0.9), M.woodLight, 0, 0.42, -2.6, z3);
add(box(2.25, 0.14, 1.05), M.porcelain, 0, 0.92, -2.56, z3);
add(new THREE.CylinderGeometry(0.45, 0.36, 0.26, 16), M.porcelain, 0, 1.04, -2.52, z3);
add(new THREE.CylinderGeometry(0.05, 0.06, 0.36, 10), M.metal, 0, 1.18, -2.9, z3);
add(box(0.08, 0.07, 0.34), M.metal, 0, 1.34, -2.74, z3);
// Animated water stream
const waterStream = add(new THREE.CylinderGeometry(0.035, 0.05, 0.36, 8), M.waterStream, 0, 1.16, -2.58, z3, { cast: false, noInk: true });
// Mirror on back wall
add(box(1.7, 1.35, 0.08), M.woodDark, 0, 2.15, -3.06, z3);
add(new THREE.PlaneGeometry(1.52, 1.18), M.mirror, 0, 2.15, -3.01, z3, { cast: false, noInk: true });
// Perfume bottle & toothbrush cup on sink edge
add(new THREE.CylinderGeometry(0.09, 0.08, 0.22, 10), toon({ color: '#47b8e0' }), 0.72, 1.1, -2.55, z3);
add(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 10), toon({ color: '#f4d03f' }), -0.72, 1.08, -2.55, z3);
add(box(0.04, 0.28, 0.04), toon({ color: '#2ecc71' }), -0.74, 1.24, -2.55, z3).rotation.z = 0.25;
// Overhead fluorescent lamp bar
add(box(1.8, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: '#eefaff' }), 0, 3.6, -1.8, z3, { cast: false, noInk: true });
// Towel bar on right wall
add(box(0.08, 0.08, 1.1), M.metal, 3.4, 1.65, -1.4, z3);
add(box(0.14, 0.8, 0.75), toon({ color: '#e67e22' }), 3.35, 1.26, -1.4, z3);

// ---------- ZONE 4: Teras & Gang RT 04 (x=-60, z=0) ----------
const z4 = new THREE.Group(); z4.position.set(-60, 0, 0); world.add(z4);
add(box(8.8, 0.2, 6.2), M.porchTile, 0, -0.1, -1.0, z4, { cast: false });
add(box(8.8, 0.18, 22.0), M.alleyConcrete, 0, -0.14, 12.8, z4, { cast: false });
// Back house wall & doorway
add(tbox(8.8, 4.2, 0.3, 4), M.roomWall, 0, 2.1, -3.9, z4, { cast: false });
add(box(1.25, 2.35, 0.12), M.woodDark, -2.0, 1.18, -3.72, z4);
add(box(1.3, 1.1, 0.1), M.winWarm, 1.8, 2.1, -3.72, z4, { cast: false, noInk: true });
// Sloped corrugated awning
const awn = add(box(9.2, 0.12, 4.4), M.awning, 0, 3.35, -1.8, z4); awn.rotation.x = 0.14;
// Hanging warm porch lamp
add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), M.pole, 0, 3.05, -0.8, z4);
add(new THREE.SphereGeometry(0.14, 10, 8), M.lampShade, 0, 2.75, -0.8, z4, { cast: false, noInk: true });
add(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,205,105', 0.5)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 2.75, -0.65, z4, { cast: false, noInk: true });

// Neighboring gang walls & iconic "GANG RT 04" archway sign
for (const s of [-1, 1]) {
  add(tbox(0.45, 3.6, 22.0, 4), M.alleyWall, s * 4.4, 1.8, 9.2, z4);
  add(box(0.75, 2.95, 0.75), M.alleyWall, s * 3.1, 1.48, 2.1, z4); // gate pillar
}
// Open iron gate wing
const gateL = add(box(1.6, 1.7, 0.12), M.ironFence, -2.2, 0.9, 2.55, z4); gateL.rotation.y = 0.65;
const gateR = add(box(1.6, 1.7, 0.12), M.ironFence, 2.2, 0.9, 2.55, z4); gateR.rotation.y = -0.65;
// Overhead steel beam + BOLD READABLE "GANG RT 04" signboard facing BOTH front (+Z) and porch (-Z)!
add(box(6.8, 0.25, 0.25), M.ironFence, 0, 3.05, 2.1, z4);
const signRTFront = add(new THREE.PlaneGeometry(4.2, 1.25), texBasic(P.signBoard('GANG RT 04', 'JALAN KAMPUNG', '#1b4f72', '#ffdd59', '#f4f1e6')), 0, 3.72, 2.25, z4, { cast: false, noInk: true });
const signRTBack = add(new THREE.PlaneGeometry(4.2, 1.25), texBasic(P.signBoard('GANG RT 04', 'JALAN KAMPUNG', '#1b4f72', '#ffdd59', '#f4f1e6')), 0, 3.72, 1.95, z4, { cast: false, noInk: true });
signRTBack.rotation.y = Math.PI;
// Potted plants & blue stool
for (const [px, pz] of [[-3.3, -2.4], [3.2, -2.2], [-3.4, 3.8], [3.3, 4.6]]) {
  add(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 10), M.pot, px, 0.28, pz, z4);
  add(new THREE.SphereGeometry(0.45, 10, 8), M.plant, px, 0.85, pz, z4).scale.y = 1.25;
}
add(box(0.55, 0.55, 0.55), M.plasticBlue, 2.6, 0.28, -2.8, z4);

// Stylized Indonesian RED scooter (motor bebek) parked on porch — handlebars LOW so they never cover face!
const scooter = new THREE.Group(); scooter.position.set(-0.2, 0, -0.5); scooter.rotation.y = Math.PI * 0.42; z4.add(scooter);
add(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 14), M.scooterDark, 0, 0.28, 0.72, scooter).rotation.z = Math.PI / 2;
add(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 14), M.scooterDark, 0, 0.28, -0.72, scooter).rotation.z = Math.PI / 2;
add(box(0.48, 0.44, 1.15), M.scooterRed, 0, 0.56, -0.25, scooter);
add(box(0.42, 0.14, 0.88), M.scooterSeat, 0, 0.82, -0.32, scooter);
add(box(0.38, 0.78, 0.36), M.scooterRed, 0, 0.78, 0.55, scooter).rotation.x = -0.18;
add(box(0.76, 0.08, 0.08), M.metal, 0, 1.14, 0.48, scooter); // low handlebar!
add(new THREE.SphereGeometry(0.14, 10, 8), M.headlight, 0, 1.05, 0.72, scooter, { cast: false, noInk: true });
add(box(0.24, 0.12, 0.08), M.taillight, 0, 0.74, -0.84, scooter, { cast: false, noInk: true });
const scBeam = add(new THREE.ConeGeometry(0.9, 3.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffeaa0', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }), 0, 0.82, 2.35, scooter, { cast: false, noInk: true });
scBeam.rotation.x = -Math.PI / 2;

// ---------- ZONE 5: Interior Warkop "WARKOP MAS BUDI" (x=0, z=-80) ----------
const z5 = new THREE.Group(); z5.position.set(0, 0, -80); world.add(z5);
add(box(10.6, 0.2, 10.6), M.warkopFloor, 0, -0.1, 0, z5, { cast: false });
add(box(24, 0.22, 18), M.asphalt, 0, -0.16, 10.5, z5, { cast: false }); // alley outside warkop!
add(tbox(10.6, 4.4, 0.28, 4), M.warkopWall, 0, 2.2, -4.6, z5, { cast: false }); // back wall
add(tbox(0.28, 4.4, 10.6, 4), M.warkopWall, -5.2, 2.2, 0, z5, { cast: false }); // left wall
add(tbox(0.28, 4.4, 10.6, 4), M.warkopWall, 5.2, 2.2, 0, z5, { cast: false }); // right wall
add(box(11.0, 0.25, 11.2), M.woodDark, 0, 4.4, 0.2, z5, { cast: false });
// Front fascia framing open entrance
add(box(1.9, 4.4, 0.35), M.woodDark, -4.3, 2.2, 4.9, z5);
add(box(1.9, 4.4, 0.35), M.woodDark, 4.3, 2.2, 4.9, z5);
add(box(10.8, 1.15, 0.38), M.woodDark, 0, 3.88, 4.9, z5);
// Crisp non-mirrored Warkop signboards outside AND inside (sized cleanly for 9:16 margins)!
add(new THREE.PlaneGeometry(5.5, 1.18), texBasic(P.signBoard('WARKOP MAS BUDI', 'KOPI • MI • GORENGAN • 24 JAM', '#1d5b47', '#ffdd59', '#faf5e8')), 0, 3.88, 5.15, z5, { cast: false, noInk: true });
add(new THREE.PlaneGeometry(3.5, 0.88), texBasic(P.signBoard('WARKOP MAS BUDI', 'KOPI • MI • GORENGAN', '#1d5b47', '#ffdd59', '#faf5e8')), 0, 2.95, -4.42, z5, { cast: false, noInk: true });

// Service counter + glass gorengan display + hanging sachet strips!
add(box(7.8, 1.05, 1.05), M.woodDark, 0, 0.52, -3.55, z5);
add(box(8.1, 0.12, 1.25), M.woodLight, 0, 1.08, -3.55, z5);
const etalase = add(box(2.1, 1.0, 0.72), texBasic(P.glassDisplayFront()), -2.3, 1.64, -3.55, z5, { noInk: true });
add(new THREE.CylinderGeometry(0.2, 0.24, 0.45, 12), M.metal, 2.1, 1.36, -3.55, z5); // thermos/kettle
// Hanging sachet strips swaying inside — positioned OUTSIDE the Warkop signboard so text is 100% readable!
const sachetTex = P.tex(P.sachetStrip(3));
const sachetMeshes = [];
for (const [sx, sz] of [[-4.05, -2.5], [-3.25, -2.5], [3.25, -2.5], [4.05, -2.5]]) {
  const sm = add(new THREE.PlaneGeometry(0.54, 1.65), new THREE.MeshBasicMaterial({ map: sachetTex, transparent: true, side: THREE.DoubleSide }), sx, 2.68, sz, z5, { cast: false, noInk: true });
  sachetMeshes.push(sm);
}

// HERO EMPTY TABLE (completely empty except tiny tissue box & coaster!)
const heroTable = new THREE.Group(); heroTable.position.set(0, 0, 0.7); z5.add(heroTable);
add(box(1.95, 0.12, 1.0), M.woodLight, 0, 0.78, 0, heroTable);
for (const [lx, lz] of [[-0.85, -0.38], [0.85, -0.38], [-0.85, 0.38], [0.85, 0.38]]) add(box(0.11, 0.78, 0.11), M.woodDark, lx, 0.39, lz, heroTable);
// Lonely tiny tissue box & dark coaster
add(box(0.32, 0.16, 0.2), toon({ color: '#e63946' }), -0.62, 0.92, -0.22, heroTable);
add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12), M.woodDark, 0.55, 0.85, 0.15, heroTable);
// TWO EMPTY STOOLS (plastic blue!)
for (const sx of [-1.42, 1.42]) {
  const st = new THREE.Group(); st.position.set(sx, 0, 0.7); z5.add(st);
  add(box(0.46, 0.08, 0.46), M.plasticBlue, 0, 0.48, 0, st);
  for (const [ax, az] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) add(box(0.06, 0.48, 0.06), M.plasticBlue, ax, 0.24, az, st);
}
// Hanging tungsten bulb over hero table
add(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), M.pole, 0, 3.65, 0.7, z5);
const warkopBulb = add(new THREE.SphereGeometry(0.16, 12, 10), M.lampShade, 0, 2.86, 0.7, z5, { cast: false, noInk: true });
const warkopHalo = add(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,205,105', 0.58)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 2.86, 0.72, z5, { cast: false, noInk: true });

// ---------- ZONE 6: Kamar Dani — THE ICONIC REVEAL (x=-60, z=-80) ----------
const z6 = new THREE.Group(); z6.position.set(-60, 0, -80); world.add(z6);
add(box(9.6, 0.2, 9.0), M.daniFloor, 0, -0.1, 0, z6, { cast: false });
add(tbox(9.6, 4.5, 0.28, 4), M.daniWall, 0, 2.25, -3.7, z6, { cast: false }); // back wall
add(tbox(0.28, 4.5, 9.0, 4), M.daniWall, -4.6, 2.25, 0, z6, { cast: false });
add(tbox(0.28, 4.5, 9.0, 4), M.daniWall, 4.6, 2.25, 0, z6, { cast: false });
add(box(9.6, 0.2, 9.0), M.woodDark, 0, 4.5, 0, z6, { cast: false });

// Dani's bed right against back wall
const bed6 = new THREE.Group(); bed6.position.set(0, 0, -2.0); z6.add(bed6);
add(box(2.75, 0.36, 2.55), M.wood, 0, 0.22, 0, bed6);
add(box(2.6, 0.32, 2.4), M.bedSheetDani, 0, 0.52, 0, bed6);
add(box(2.75, 0.95, 0.16), M.woodDark, 0, 0.58, -1.25, bed6);
const pil6 = add(box(0.95, 0.26, 0.58), M.pillow, -0.82, 0.78, -0.82, bed6); pil6.rotation.y = 0.2;
// Messy snacks & sandals beside bed
add(box(0.82, 0.65, 0.75), M.wood, -2.0, 0.32, -2.75, z6); // nightstand
add(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 10), M.metal, -2.0, 0.68, -2.75, z6);
add(new THREE.ConeGeometry(0.24, 0.3, 12, 1, true), M.lampShade, -2.0, 1.05, -2.75, z6, { noInk: true });
add(box(0.82, 0.6, 0.6), M.stoolRed, 2.05, 0.3, -2.4, z6); // laundry basket / box
add(box(0.55, 0.22, 0.42), toon({ color: '#e9c46a' }), 2.05, 0.68, -2.4, z6); // folded clothes
add(box(0.32, 0.1, 0.55), toon({ color: '#2ea44f' }), 1.2, 0.05, -0.35, z6).rotation.y = -0.3;
// Bedroom wall shelf on right clearly showing this is a bedroom!
add(box(1.5, 0.09, 0.36), M.woodLight, 2.75, 1.85, -3.38, z6);
add(box(0.22, 0.42, 0.26), toon({ color: '#e63946' }), 2.3, 2.1, -3.38, z6);
add(box(0.22, 0.38, 0.26), toon({ color: '#2a9d8f' }), 2.6, 2.08, -3.38, z6);
add(box(0.26, 0.28, 0.26), toon({ color: '#ffdd59' }), 3.05, 2.03, -3.38, z6);

// *** THE ICONIC CROOKED PRINTED WARKOP POSTER TAPED WITH SELOTIP ***
const posterG = new THREE.Group();
posterG.position.set(0.05, 2.25, -3.48);
posterG.rotation.z = -0.105; // ~6 degrees visibly crooked!
z6.add(posterG);
const posterMesh = add(new THREE.PlaneGeometry(2.75, 2.75), texBasic(P.warkopPoster()), 0, 0, 0, posterG, { cast: false, noInk: true });
// Slight subtle peel shadow plane behind poster edge
add(new THREE.PlaneGeometry(2.78, 2.78), new THREE.MeshBasicMaterial({ color: '#1b1d26', transparent: true, opacity: 0.35 }), 0.06, -0.06, -0.03, posterG, { cast: false, noInk: true });
// 4 BIG BEIGE MASKING TAPE (SELOTIP) STRIPS clearly holding each corner!
const tapeConfigs = [
  [-1.26, 1.24, 0.68, 0.16, 0.62],
  [1.24, 1.22, 0.68, 0.16, -0.74],
  [-1.25, -1.24, 0.68, 0.16, -0.68],
  [1.24, -1.25, 0.68, 0.16, 0.58],
];
tapeConfigs.forEach(([tx, ty, tw, th, rz], i) => {
  const tp = add(new THREE.BoxGeometry(tw, th, 0.025), M.tape, tx, ty, i === 1 ? 0.06 : 0.025, posterG, { cast: false });
  tp.rotation.z = rz;
  if (i === 1) tp.rotation.x = 0.22; // top-right corner peeling slightly!
});

// ---------- 2D billboard cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM);
cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('18,14,26', 0.58));

class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };

const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.3 }, sat: { value: 1.1 }, lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.25 }, flash: { value: 0 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .022, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.86, .70, dot(n, ns)) * .88);
    }
    return e * (1. - smoothstep(100., 350., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.014,.011,.018), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`,
}));

const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`,
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame helpers ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 35); sun.target.position.copy(focus);
  const ext = L.shadowExt || 16, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix();
}

function worldState(W_, f, zone = 'Z1') {
  // Traffic light red halo pulse
  const rp = 0.85 + 0.15 * Math.sin(f * 0.18);
  redHalo.scale.setScalar(1.0 + 0.07 * Math.sin(f * 0.18));
  // Moving distant scooter headlights along road
  movingLight.position.z = -34 + ((f * 0.22) % 32);
  // Subtle bulb flicker + reposition 2 fast zone lights
  if (zone === 'Z1') {
    plKey.color.set('#ffc466'); plKey.position.set(4.5, 5.2, -3); plKey.intensity = 4.2;
    plAccent.color.set('#ff3b30'); plAccent.position.set(-0.2, 5.1, -6.3); plAccent.intensity = 4.6 * rp;
  } else if (zone === 'Z2') {
    plKey.color.set('#ffc15e'); plKey.position.set(60.5, 2.35, -1.9);
    plKey.intensity = (W_.rikoDim ? 2.2 : 5.0) * (0.94 + 0.06 * Math.sin(f * 0.41));
    plAccent.color.set('#ff2233'); plAccent.position.set(60.0, 3.6, -0.5);
    plAccent.intensity = W_.panic ? (3.5 + 3.2 * Math.sin(f * 0.85)) : 0;
  } else if (zone === 'Z3') {
    plKey.color.set('#d8f4ff'); plKey.position.set(120.0, 3.3, -1.2); plKey.intensity = 5.0;
    plAccent.intensity = 0;
  } else if (zone === 'Z4') {
    plKey.color.set('#ffc363'); plKey.position.set(-60.0, 2.8, -0.8); plKey.intensity = 5.5;
    plAccent.intensity = 0;
  } else if (zone === 'Z5') {
    plKey.color.set('#ffbf58'); plKey.position.set(0.0, 2.65, -79.2);
    plKey.intensity = (W_.warkopDim ? 2.4 : 6.2) * (0.95 + 0.05 * Math.sin(f * 0.32));
    plAccent.color.set('#ffae42'); plAccent.position.set(0.0, 2.5, -82.8);
    plAccent.intensity = W_.warkopDim ? 1.2 : 3.5;
  } else {
    plKey.color.set('#ffe0a8'); plKey.position.set(-60.8, 2.5, -80.2); plKey.intensity = 5.0;
    plAccent.intensity = 0;
  }
  panicGlow2.visible = !!W_.panic;
  panicGlow2.material.opacity = W_.panic ? (0.45 + 0.35 * Math.sin(f * 0.85)) : 0;
  warkopHalo.scale.setScalar(W_.warkopDim ? 0.65 : 1.0);
  sachetMeshes.forEach((m, i) => { m.rotation.z = Math.sin(f * 0.06 + i * 1.4) * 0.04; });
  waterStream.scale.set(1 + 0.18 * Math.sin(f * 0.9), 1, 1 + 0.18 * Math.cos(f * 0.9));
  posterG.rotation.z = -0.105 + Math.sin(f * 0.07) * 0.008;
  clock2.rotation.z = W_.panic ? Math.sin(f * 0.9) * 0.06 : 0;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    const gY = a.ground ?? 0;
    if (a.blob !== false && a.y < gY + 0.65) {
      c.blob.visible = true; c.blob.position.set(a.x, gY + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

// ==================== CRISP 2D MOTION-GRAPHIC OVERLAYS (CHAT / VIDEO CALL / PANIC) ====================
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

function drawChatBubble(ctx, b, f) {
  const age = f - b.f0;
  if (age < 0) return;
  const pop = age < 7 ? 0.8 + 0.28 * Math.sin(age / 7 * Math.PI * 0.72) : 1;
  const shakeX = b.shake ? Math.sin(f * 1.9) * 8 : 0;
  ctx.save();
  const bx = b.outgoing ? 1010 : 70;
  const w = Math.min(790, Math.max(380, b.text.length * 25 + 150));
  const h = b.lines && b.lines.length > 1 ? 196 : 150;
  const x = (b.outgoing ? bx - w : bx) + shakeX;
  const y = b.y ?? 230;
  const cx = x + w / 2, cy = y + h / 2;
  ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.translate(-cx, -cy);

  // drop shadow
  ctx.fillStyle = 'rgba(10,8,18,0.48)';
  roundRectPath(ctx, x + 8, y + 10, w, h, 34); ctx.fill();

  // bubble body (high contrast, clean vector comic UI)
  ctx.fillStyle = b.outgoing ? '#1f6e52' : '#fffaf0';
  roundRectPath(ctx, x, y, w, h, 34); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = '#241726'; ctx.stroke();

  // sender label
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = '800 30px "DejaVu Sans", Arial, sans-serif';
  ctx.fillStyle = b.outgoing ? '#ffe484' : '#d12d36';
  ctx.fillText(b.sender, x + 36, y + 20);

  // message text
  ctx.font = '800 42px "DejaVu Sans", Arial, sans-serif';
  ctx.fillStyle = b.outgoing ? '#ffffff' : '#1b1620';
  const lines = b.lines || [b.text];
  lines.forEach((ln, i) => ctx.fillText(ln, x + 36, y + 66 + i * 50));

  // timestamp + double tick
  ctx.textAlign = 'right';
  ctx.font = '700 26px "DejaVu Sans", Arial, sans-serif';
  ctx.fillStyle = b.outgoing ? '#b7f5d9' : '#6c6573';
  ctx.fillText((b.time || '19:02') + (b.outgoing ? ' ✓✓' : ''), x + w - 30, y + h - 38);
  ctx.restore();
}

function drawPanicLines(ctx, alpha, f) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // red vignette flash
  const gr = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 1080);
  gr.addColorStop(0, 'rgba(255,30,45,0)'); gr.addColorStop(1, 'rgba(255,20,38,0.62)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  // radiating comic panic lines around edges
  ctx.strokeStyle = '#ffeb80'; ctx.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2 + (f % 3) * 0.09;
    const r0 = 420 + (i % 3) * 60, r1 = 1040;
    ctx.lineWidth = 4 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * 1.15);
    ctx.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1 * 1.15);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIncomingCall(ctx, f) {
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.55);
  const vib = Math.sin(f * 1.8) * 9;
  ctx.save();
  // Darkened glass card centered above subtitle safe area
  const x = 110 + vib, y = 260, w = 860, h = 500;
  ctx.fillStyle = 'rgba(14,22,38,0.88)';
  roundRectPath(ctx, x, y, w, h, 48); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#38d36f'; ctx.stroke();

  // pulsing avatar ring
  const ax = x + 150, ay = y + 250;
  ctx.beginPath(); ctx.arc(ax, ay, 88 + pulse * 26, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(56,211,111,${0.28 * (1 - pulse * 0.5)})`; ctx.fill();
  ctx.beginPath(); ctx.arc(ax, ay, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#2ea44f'; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  // cheeky D initial / green helmet badge
  ctx.fillStyle = '#ffffff'; ctx.font = '900 72px "DejaVu Sans", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', ax, ay + 4);

  // text
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8ef5b0'; ctx.font = '800 34px "DejaVu Sans", sans-serif';
  ctx.fillText('PANGGILAN VIDEO MASUK...', x + 275, y + 128);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 68px "DejaVu Sans", sans-serif';
  ctx.fillText('Dani', x + 275, y + 206);

  // red decline & green accept pills
  ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(x + 360, y + 360, 56, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(x + 610, y + 360, 56 + pulse * 8, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 42px "DejaVu Sans", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('✕', x + 360, y + 362);
  ctx.fillText('📹', x + 610, y + 362);
  ctx.restore();
}

function drawVideoCallFrame(ctx, f) {
  ctx.save();
  // Subtle rounded phone-call border frame (stays totally clean, keeps poster & Dani centered!)
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 8;
  roundRectPath(ctx, 26, 26, W - 52, H - 52, 46); ctx.stroke();

  // Bottom call buttons bar (ABOVE bottom subtitle zone y=1510-1720!)
  const by = 1435;
  ctx.fillStyle = 'rgba(18,22,32,0.74)';
  roundRectPath(ctx, 250, by - 46, 580, 92, 46); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.stroke();

  const btns = [
    { x: 365, bg: 'rgba(255,255,255,0.22)', label: '↻' },
    { x: 540, bg: '#e03131', label: '✕' },
    { x: 715, bg: 'rgba(255,255,255,0.22)', label: '🎤' },
  ];
  btns.forEach((b) => {
    ctx.fillStyle = b.bg;
    ctx.beginPath(); ctx.arc(b.x, by, b.bg === '#e03131' ? 35 : 29, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 30px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x, by + 2);
  });
  ctx.restore();
}

function drawOverlays(ov, f) {
  if (!ov) return;
  if (ov.panicLines > 0) drawPanicLines(outCtx, ov.panicLines, f);
  if (ov.videoCallFrame) drawVideoCallFrame(outCtx, f);
  if (ov.incomingCall) drawIncomingCall(outCtx, f);
  if (ov.chat) drawChatBubble(outCtx, ov.chat, f);
}

// ==================== MAIN RENDER FRAME ====================
window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f, S.zone);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);

  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  if (window.DEBUG_ND) {
    renderer.setRenderTarget(null); renderer.render(fs(new THREE.MeshBasicMaterial({ map: rtNd.texture })), fsCam);
    outCtx.drawImage(glCanvas, 0, 0); return true;
  }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.3; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.25;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // DOF to WebGL canvas
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);

  // Composite WebGL frame + crisp 2D motion-graphic UI overlays onto #c
  outCtx.drawImage(glCanvas, 0, 0);
  drawOverlays(overlayAt(f), f);
  return true;
};

window.TOTAL = TOTAL;
window.ready = true;
