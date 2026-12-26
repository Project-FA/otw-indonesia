// Story choreography for "OTW" Ala Indonesia (2320 frames @ 30 fps = 77.33s)
import { M, camFromKeys, idle, blinkAt, walk, clamp, lerp, ramp, q } from './motion.js';

export const TOTAL = 2320;

export const LIGHTS = {
  nightStreet: { sky: '#5c7cd6', ground: '#1a1e2e', hemi: 0.72, sun: '#9cb8ff', sunI: 0.85, fog: '#0d152c', fogNear: 22, fogFar: 110, skyTop: '#070e21', skyHor: '#192a54', az: 35, el: 40, sat: 1.2, vig: 0.3, gain: '#eef2ff', lift: '#04050c' },
  roomWarm:    { sky: '#ffdca8', ground: '#4a3524', hemi: 0.92, sun: '#ffca78', sunI: 1.35, fog: '#2b2019', fogNear: 20, fogFar: 90, skyTop: '#161428', skyHor: '#3a2c24', az: -35, el: 50, sat: 1.15, vig: 0.24, gain: '#fff6e8', lift: '#060302' },
  panicRed:    { sky: '#ff7075', ground: '#301418', hemi: 0.88, sun: '#ff3b42', sunI: 1.55, fog: '#2e0e14', fogNear: 18, fogFar: 80, skyTop: '#240910', skyHor: '#591620', az: 20, el: 45, sat: 1.32, vig: 0.36, gain: '#ffdfdf', lift: '#0c0102' },
  bathPanic:   { sky: '#d8f4ff', ground: '#40606b', hemi: 1.05, sun: '#e8fbff', sunI: 1.2, fog: '#223840', fogNear: 20, fogFar: 90, skyTop: '#10242c', skyHor: '#2c4c57', az: -15, el: 65, sat: 1.14, vig: 0.22, gain: '#f4fcff', lift: '#020608' },
  terasNight:  { sky: '#7aa0e8', ground: '#36291e', hemi: 0.82, sun: '#ffd080', sunI: 1.15, fog: '#0f1a36', fogNear: 22, fogFar: 95, skyTop: '#081026', skyHor: '#1e3059', az: 55, el: 38, sat: 1.18, vig: 0.26, gain: '#f5f0e8', lift: '#04050a' },
  warkopWarm:  { sky: '#ffd694', ground: '#4d321c', hemi: 0.96, sun: '#ffbe61', sunI: 1.35, fog: '#1c1824', fogNear: 22, fogFar: 95, skyTop: '#0b1226', skyHor: '#2c221b', az: -25, el: 52, sat: 1.18, vig: 0.24, gain: '#fff4de', lift: '#060302' },
  warkopDim:   { sky: '#8fa2c9', ground: '#2a221c', hemi: 0.62, sun: '#ffbe6b', sunI: 0.68, fog: '#0c101a', fogNear: 14, fogFar: 65, skyTop: '#050814', skyHor: '#181826', az: -10, el: 58, sat: 0.85, vig: 0.42, gain: '#d6deeb', lift: '#020206' },
  daniRoom:    { sky: '#dce8ff', ground: '#4d4138', hemi: 0.98, sun: '#ffdfaa', sunI: 1.25, fog: '#1c2433', fogNear: 20, fogFar: 95, skyTop: '#0e1629', skyHor: '#2c3448', az: 25, el: 48, sat: 1.18, vig: 0.20, gain: '#fffbf0', lift: '#030306' },
};

// 27 phrase-locked shots across 6 distinct zones
export const SHOTS = [
  { id: 1,  a: 0,    b: 125,  light: 'nightStreet', zone: 'Z1', flashIn: 0 },
  { id: 2,  a: 125,  b: 205,  light: 'roomWarm',    zone: 'Z2', flashIn: 0.25 },
  { id: 3,  a: 205,  b: 276,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 4,  a: 276,  b: 338,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 5,  a: 338,  b: 418,  light: 'warkopWarm',  zone: 'Z5', flashIn: 0.25 },
  { id: 6,  a: 418,  b: 496,  light: 'roomWarm',    zone: 'Z2', flashIn: 0.22 },
  { id: 7,  a: 496,  b: 545,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 8,  a: 545,  b: 618,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 9,  a: 618,  b: 684,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 10, a: 684,  b: 797,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 11, a: 797,  b: 915,  light: 'roomWarm',    zone: 'Z2', flashIn: 0 },
  { id: 12, a: 915,  b: 986,  light: 'panicRed',    zone: 'Z2', flashIn: 0.30 },
  { id: 13, a: 986,  b: 1060, light: 'bathPanic',   zone: 'Z3', flashIn: 0.25 },
  { id: 14, a: 1060, b: 1144, light: 'bathPanic',   zone: 'Z3', flashIn: 0 },
  { id: 15, a: 1144, b: 1239, light: 'panicRed',    zone: 'Z2', flashIn: 0.28 },
  { id: 16, a: 1239, b: 1311, light: 'nightStreet', zone: 'Z1', flashIn: 0.22 },
  { id: 17, a: 1311, b: 1402, light: 'terasNight',  zone: 'Z4', flashIn: 0.25 },
  { id: 18, a: 1402, b: 1512, light: 'terasNight',  zone: 'Z4', flashIn: 0 },
  { id: 19, a: 1512, b: 1589, light: 'terasNight',  zone: 'Z4', flashIn: 0 },
  { id: 20, a: 1589, b: 1728, light: 'warkopWarm',  zone: 'Z5', flashIn: 0.25 },
  { id: 21, a: 1728, b: 1768, light: 'warkopWarm',  zone: 'Z5', flashIn: 0 },
  { id: 22, a: 1768, b: 1852, light: 'warkopDim',   zone: 'Z5', flashIn: 0.20 },
  { id: 23, a: 1852, b: 1940, light: 'warkopDim',   zone: 'Z5', flashIn: 0 },
  { id: 24, a: 1940, b: 1986, light: 'warkopDim',   zone: 'Z5', flashIn: 0 },
  { id: 25, a: 1986, b: 2152, light: 'daniRoom',    zone: 'Z6', flashIn: 0.28 },
  { id: 26, a: 2152, b: 2203, light: 'daniRoom',    zone: 'Z6', flashIn: 0 },
  { id: 27, a: 2203, b: 2320, light: 'daniRoom',    zone: 'Z6', flashIn: 0 },
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];

export const lightFor = (S, f) => {
  const base = LIGHTS[S.light];
  if (S.light === 'panicRed') {
    const p = 0.5 + 0.5 * Math.sin(f * 0.16);
    const g = Math.round(lerp(205, 238, p));
    const b = Math.round(lerp(208, 240, p));
    const hex = '#' + [255, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
    return { ...base, gain: hex };
  }
  return base;
};

export const worldAt = (f) => {
  const S = shotAt(f);
  return {
    panic: S.id === 12 || S.id === 15,
    rikoDim: S.id === 2 || S.id === 3,
    warkopDim: S.id >= 22 && S.id <= 24,
  };
};

// Camera choreography: every shot moves with distinct angle, parallax & easing
export const camAt = (f) => {
  const S = shotAt(f);
  const flash = S.flashIn && (f - S.a) < 5 ? S.flashIn * Math.pow(1 - (f - S.a) / 5, 1.8) : 0;
  let c;
  switch (S.id) {
    case 1: // Z1 Jalanan — wide establishing glide toward red traffic light
      c = camFromKeys([
        { f: 0,   pos: [3.2, 4.4, 9.5],  look: [-0.2, 4.4, -7.5], fov: 46, roll: -1.5 },
        { f: 65,  pos: [1.6, 3.3, 4.8],  look: [-0.2, 4.8, -6.8], fov: 42, roll: 0, ease: 'smooth' },
        { f: 125, pos: [-0.6, 2.5, 1.8], look: [-0.15, 5.1, -6.5], fov: 38, roll: 1.5, ease: 'smooth' },
      ], f);
      break;
    case 2: // Z2 Kamar Riko — medium push-in startling reveal (seated on bed, full calendar visible)
      c = camFromKeys([
        { f: 125, pos: [61.2, 2.05, 3.0], look: [59.1, 1.55, -1.6], fov: 46 },
        { f: 205, pos: [60.2, 1.92, 2.1], look: [59.0, 1.58, -1.6], fov: 41, roll: -1.5, ease: 'easeOut' },
      ], f, { kicks: [{ f: 140, a: 0.25 }] });
      break;
    case 3: // Z2 Tight CU panic realization
      c = camFromKeys([
        { f: 205, pos: [59.35, 1.98, 1.35], look: [58.85, 1.72, -1.6], fov: 40, roll: -2.0 },
        { f: 276, pos: [59.1,  2.02, 1.05], look: [58.85, 1.75, -1.6], fov: 37, roll: 1.5, ease: 'smooth' },
      ], f);
      break;
    case 4: // Z2 Insert CU wall clock 19:00 + calendar
      c = camFromKeys([
        { f: 276, pos: [60.85, 2.68, 0.45], look: [61.15, 2.72, -3.72], fov: 42, roll: -1.5 },
        { f: 338, pos: [61.05, 2.72, -0.15], look: [61.15, 2.72, -3.72], fov: 36, roll: 1.0, ease: 'easeOut' },
      ], f);
      break;
    case 5: // Z5 Warkop — warm outside-in establishing glide (full signboard fits 9:16!)
      c = camFromKeys([
        { f: 338, pos: [1.2, 2.5, -55.5], look: [0, 2.15, -80.0], fov: 50 },
        { f: 418, pos: [-0.4, 2.25, -59.2], look: [0, 2.05, -80.5], fov: 46, ease: 'smooth' },
      ], f);
      break;
    case 6: // Z2 OTS carefree scrolling phone
      c = camFromKeys([
        { f: 418, pos: [57.3, 2.35, 1.4], look: [59.1, 1.85, -1.8], fov: 40, roll: 1 },
        { f: 496, pos: [57.8, 2.25, 0.7], look: [59.0, 1.88, -1.7], fov: 36, ease: 'smooth' },
      ], f);
      break;
    case 7: // Z2 Tight CU shock "Bro, di mana?"
      c = camFromKeys([
        { f: 496, pos: [58.95, 2.18, 0.95], look: [58.8, 2.05, -1.6], fov: 37, roll: -1.8 },
        { f: 545, pos: [58.8,  2.22, 0.65], look: [58.8, 2.08, -1.6], fov: 34, roll: 1.5, ease: 'easeOut' },
      ], f, { kicks: [{ f: 500, a: 0.28 }] });
      break;
    case 8: // Z2 Low-angle smug typing
      c = camFromKeys([
        { f: 545, pos: [59.6, 1.15, 0.9], look: [58.8, 1.85, -1.6], fov: 39, roll: -2.5 },
        { f: 618, pos: [58.4, 1.25, 0.6], look: [58.8, 1.9, -1.6], fov: 36, roll: 1.5, ease: 'smooth' },
      ], f);
      break;
    case 9: // Z2 Medium push-out "OTW nih"
      c = camFromKeys([
        { f: 618, pos: [59.2, 2.0, 0.9], look: [58.8, 1.65, -1.6], fov: 36 },
        { f: 684, pos: [60.8, 2.25, 2.3], look: [59.0, 1.55, -1.8], fov: 44, ease: 'easeOut' },
      ], f);
      break;
    case 10: // Z2 High-angle wide overhead diagonal (still koloran di kasur!)
      c = camFromKeys([
        { f: 684, pos: [62.2, 3.65, 2.5], look: [58.9, 1.25, -1.8], fov: 46, roll: 2 },
        { f: 797, pos: [60.8, 3.15, 1.7], look: [58.8, 1.35, -1.7], fov: 42, roll: -1.2, ease: 'smooth' },
      ], f);
      break;
    case 11: // Z2 Whip-pan searching wardrobe & room chaos
      c = camFromKeys([
        { f: 797, pos: [60.4, 2.05, 2.5], look: [62.6, 1.6, -2.0], fov: 44, roll: -2 },
        { f: 855, pos: [59.8, 1.85, 2.1], look: [60.5, 1.35, -1.8], fov: 42, roll: 2.5, ease: 'easeOut' },
        { f: 915, pos: [61.2, 1.95, 2.4], look: [59.2, 1.45, -1.5], fov: 40, roll: -2, ease: 'smooth' },
      ], f, { kicks: [{ f: 825, a: 0.25 }, { f: 870, a: 0.28 }] });
      break;
    case 12: // Z2 LOW-ANGLE PANIC RED EXPLOSION!
      c = camFromKeys([
        { f: 915, pos: [61.2, 1.05, 2.9], look: [60.0, 1.32, -1.0], fov: 48, roll: -4.5 },
        { f: 948, pos: [60.3, 1.02, 2.4], look: [60.0, 1.35, -1.0], fov: 43, roll: 4.0, ease: 'easeOut' },
        { f: 986, pos: [59.5, 1.12, 2.5], look: [60.0, 1.32, -1.0], fov: 45, roll: -3.5, ease: 'smooth' },
      ], f, { kicks: [{ f: 918, a: 0.35 }, { f: 946, a: 0.25 }] });
      break;
    case 13: // Z3 Wastafel — centered upper-mid framing (no huge empty wall, subtitle clear below!)
      c = camFromKeys([
        { f: 986,  pos: [121.8, 1.55, 1.95], look: [119.75, 1.28, -1.4], fov: 42, roll: 1.5 },
        { f: 1060, pos: [121.0, 1.48, 1.35], look: [119.78, 1.32, -1.4], fov: 38, roll: -1.5, ease: 'smooth' },
      ], f, { kicks: [{ f: 1010, a: 0.22 }] });
      break;
    case 14: // Z3 Tight CU perfume spray x5 (centered!)
      c = camFromKeys([
        { f: 1060, pos: [118.9, 1.62, 1.65], look: [119.78, 1.38, -1.35], fov: 40, roll: -2.0 },
        { f: 1144, pos: [119.2, 1.60, 1.25], look: [119.78, 1.40, -1.35], fov: 36, roll: 2.0, ease: 'easeOut' },
      ], f, { kicks: [
        { f: 1068, a: 0.18 }, { f: 1082, a: 0.18 }, { f: 1096, a: 0.18 }, { f: 1110, a: 0.18 }, { f: 1124, a: 0.22 },
      ] });
      break;
    case 15: // Z2 Hopping 1-sock tracking full-body!
      c = camFromKeys([
        { f: 1144, pos: [59.1, 1.35, 3.0], look: [60.2, 1.25, -0.8], fov: 46, roll: -2 },
        { f: 1239, pos: [61.6, 1.45, 2.8], look: [60.5, 1.35, -0.8], fov: 44, roll: 2.5, ease: 'smooth' },
      ], f, { kicks: [{ f: 1165, a: 0.18 }, { f: 1200, a: 0.18 }] });
      break;
    case 16: // Z1 Cut back to EMPTY calm red traffic light!
      c = camFromKeys([
        { f: 1239, pos: [2.2, 1.65, 2.6], look: [-0.15, 5.2, -6.5], fov: 44, roll: 1 },
        { f: 1311, pos: [1.5, 1.75, 1.2], look: [-0.15, 5.4, -6.5], fov: 38, roll: -1, ease: 'smooth' },
      ], f);
      break;
    case 17: // Z4 Teras & Gang RT 04 — Wide establishing porch + scooter
      c = camFromKeys([
        { f: 1311, pos: [-56.4, 2.25, 7.6], look: [-60.0, 1.65, -1.2], fov: 48 },
        { f: 1402, pos: [-58.2, 2.0,  5.2], look: [-60.0, 1.55, -1.2], fov: 44, ease: 'smooth' },
      ], f);
      break;
    case 18: // Z4 Medium tight — Riko revving & texting clearly visible ABOVE scooter!
      c = camFromKeys([
        { f: 1402, pos: [-58.5, 2.15, 2.45], look: [-60.0, 1.68, -1.0], fov: 38, roll: -1.5 },
        { f: 1512, pos: [-59.3, 2.22, 1.95], look: [-60.0, 1.72, -1.0], fov: 35, roll: 1.5, ease: 'smooth' },
      ], f);
      break;
    case 19: // Z4 Wide pull-back past GANG RT 04 sign ("Padahal keluar gang aja belum")
      c = camFromKeys([
        { f: 1512, pos: [-59.4, 2.35, 5.5],  look: [-60.0, 1.9, -0.5], fov: 46 },
        { f: 1589, pos: [-58.0, 3.85, 11.4], look: [-60.0, 2.0, 0.5], fov: 50, ease: 'easeOut' },
      ], f);
      break;
    case 20: // Z5 Warkop running entrance -> melas puppy eyes (full sign margin!)
      c = camFromKeys([
        { f: 1589, pos: [1.8, 1.6, -68.5], look: [0, 1.55, -76.5], fov: 48, roll: -1.5 },
        { f: 1670, pos: [0.9, 1.68, -70.6], look: [0, 1.58, -77.5], fov: 44, roll: 1.0, ease: 'smooth' },
        { f: 1728, pos: [-0.3, 1.72, -71.5], look: [0, 1.62, -78.0], fov: 42, roll: 0, ease: 'easeOut' },
      ], f, { kicks: [{ f: 1665, a: 0.2 }] });
      break;
    case 21: // Z5 Doorway stop dead "Tapi pas masuk..."
      c = camFromKeys([
        { f: 1728, pos: [0.5, 1.88, -70.6], look: [0.0, 1.58, -78.5], fov: 50 },
        { f: 1768, pos: [0.25, 1.84, -71.5], look: [0.0, 1.52, -78.8], fov: 47, ease: 'smooth' },
      ], f);
      break;
    case 22: // *** TWIST 1: "MEJA MEREKA KOSONG." — slow eerie tension push-in showing BOTH empty stools! ***
      c = camFromKeys([
        { f: 1768, pos: [0.35, 2.08, -70.8], look: [0, 1.05, -79.3], fov: 50, roll: -0.5 },
        { f: 1852, pos: [0.1,  1.86, -73.0], look: [0, 0.95, -79.3], fov: 43, roll: 0.3, ease: 'smooth' },
      ], f, { kicks: [{ f: 1769, a: 0.28 }] });
      break;
    case 23: // Z5 Tight CU panicked Riko clutching phone under dim warkop bulb
      c = camFromKeys([
        { f: 1852, pos: [0.95, 1.82, -74.0], look: [0, 1.65, -76.4], fov: 32, roll: -2.5 },
        { f: 1940, pos: [0.55, 1.86, -74.4], look: [0, 1.68, -76.4], fov: 29, roll: 2.0, ease: 'smooth' },
      ], f, { kicks: [{ f: 1885, a: 0.28 }] });
      break;
    case 24: // Z5 Incoming Video Call pull-out
      c = camFromKeys([
        { f: 1940, pos: [-0.8, 1.88, -73.8], look: [0, 1.65, -76.4], fov: 35 },
        { f: 1986, pos: [-1.4, 1.98, -73.1], look: [0, 1.72, -76.4], fov: 42, ease: 'easeOut' },
      ], f, { kicks: [{ f: 1942, a: 0.3 }] });
      break;
    case 25: // *** TWIST 2: ICONIC VIDEO CALL REVEAL — Dani on bed + crooked taped Warkop poster! ***
      c = camFromKeys([
        { f: 1986, pos: [-60.0, 2.0,  -78.0], look: [-60.0, 1.68, -82.0], fov: 38 },
        { f: 2055, pos: [-59.6, 2.08, -76.8], look: [-60.0, 1.68, -82.2], fov: 44, ease: 'easeOut' },
        { f: 2152, pos: [-60.7, 2.15, -75.8], look: [-60.0, 1.72, -82.4], fov: 48, ease: 'smooth' },
      ], f, { kicks: [{ f: 1988, a: 0.25 }] });
      break;
    case 26: // Z6 Tight CU green helmet + peeling corner masking tape!
      c = camFromKeys([
        { f: 2152, pos: [-59.35, 2.12, -77.1], look: [-59.9, 2.02, -82.1], fov: 44, roll: 1.8 },
        { f: 2203, pos: [-59.55, 2.22, -77.5], look: [-59.9, 2.08, -82.3], fov: 40, roll: -1.2, ease: 'easeOut' },
      ], f, { kicks: [{ f: 2165, a: 0.2 }] });
      break;
    case 27: // Z6 Payoff slow pull-back showing whole absurd bedroom + crooked poster + Dani smug!
      c = camFromKeys([
        { f: 2203, pos: [-60.15, 2.02, -76.7], look: [-60.0, 1.68, -82.2], fov: 45 },
        { f: 2320, pos: [-59.5,  2.18, -75.2], look: [-60.0, 1.68, -82.2], fov: 50, ease: 'smooth' },
      ], f);
      break;
  }
  return { ...c, flash, shadowAt: c.look };
};

export const dofAt = (f) => {
  const S = shotAt(f);
  if ([3, 7, 14, 23, 26].includes(S.id)) return { focus: 2.4, cinf: 4.5, near: 1.0 };
  if ([2, 8, 12, 22].includes(S.id)) return { focus: 3.6, cinf: 3.2, near: 1.0 };
  return { focus: 6, cinf: 0, near: 1 };
};

// ==================== ACTORS (PER-PHRASE HYPERBOLIC CHOREOGRAPHY) ====================
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const id = idle(f, 7);
  let bl = blinkAt(f, 7);
  const blD = blinkAt(f, 19);
  const idD = idle(f, 19);
  const list = [];

  // Zone 2 — Kamar Riko (seated naturally on bed top y=0.68!)
  if ([2, 3, 6, 7, 8, 9, 10].includes(S.id)) {
    let expr = 'smug', L = 'hang', R = 'phone', propR = 'phone', tilt = id.tilt, headTilt = id.headTilt, lie = false, y = 0.56;
    if (S.id === 2) { expr = f > 140 ? 'shock_wide' : 'grin_big'; L = f > 140 ? 'cheek' : 'belly'; R = 'phone'; tilt = id.tilt + (f > 140 ? -6 : 0); bl = 0; }
    if (S.id === 3) { expr = 'panic'; L = 'cheek'; R = 'cheek'; propR = null; tilt = Math.sin(f * 0.65) * 3; headTilt = Math.cos(f * 0.8) * 4; bl = 0; }
    if (S.id === 6) { expr = 'smile'; L = 'belly'; R = 'phone'; }
    if (S.id === 7) { expr = 'shock_wide'; L = 'up'; R = 'phone'; headTilt = -6; bl = 0; }
    if (S.id === 8) { expr = 'smug_big'; L = 'phone'; R = 'phone'; propR = 'phone'; headTilt = Math.sin(f * 0.4) * 5; }
    if (S.id === 9) { expr = 'grin_big'; L = 'wave'; R = 'phone'; }
    if (S.id === 10) { expr = 'sleepy'; L = 'belly'; R = 'phone'; tilt = -8; }
    const key = `rk2_${S.id}_${q(expr)}_${q(bl)}_${q(tilt, 0)}_${Math.floor(f / 3)}`;
    list.push({
      x: 58.75, y: y + id.bob * 0.6, z: -1.55, s: 0.96, ground: 0.62, blob: true,
      tint: '#fff1d6',
      key,
      draw: (p) => T.indoChar(p, 'riko_kolor', {
        expr, blink: bl, look: S.id === 6 ? 1 : 0, facing: 0.25, seed: 3,
        L, R, propR, tilt, headTilt, bob: id.bob, lie, sit: true, f,
        rim: { color: '#ffcb6b', side: 1, strength: 0.85 },
      }),
    });
  }

  // Shot 11: frantic searching floor!
  if (S.id === 11) {
    const sx = 60.2 + Math.sin(f * 0.22) * 0.95;
    const w = walk(f, 797, 2.2, 0.7);
    list.push({
      x: sx, y: 0, z: -1.2, s: 0.98, ground: 0, tint: '#ffe8cc',
      key: `rk11_${Math.floor(f / 2)}`,
      draw: (p) => T.indoChar(p, 'riko_kolor', {
        expr: 'shock_wide', blink: 0, facing: Math.cos(f * 0.22) > 0 ? 0.5 : -0.5, seed: 3,
        L: 'panic', R: 'reach', tilt: Math.sin(f * 0.45) * 9, headTilt: Math.cos(f * 0.5) * 7,
        step: w.phase, f, rim: { color: '#ffcb6b', side: 1, strength: 0.8 },
      }),
    });
  }

  // Shot 12: FULL PANIC RED MODE!
  if (S.id === 12) {
    const shake = Math.sin(f * 0.55) * 0.04;
    const p12 = 0.5 + 0.5 * Math.sin(f * 0.16);
    const gb12 = Math.round(lerp(215, 248, p12)).toString(16).padStart(2, '0');
    list.push({
      x: 60.0 + shake, y: 0.08 + Math.abs(Math.sin(f * 0.35)) * 0.12, z: -1.0, s: 1.04, ground: 0,
      tint: `#ff${gb12}${gb12}`,
      key: `rk12_${Math.floor(f / 2)}`,
      draw: (p) => T.indoChar(p, 'riko_kolor', {
        expr: 'panic', blink: 0, facing: 0, seed: 3,
        L: 'panic', R: 'panic', tilt: Math.sin(f * 0.45) * 7, headTilt: Math.cos(f * 0.55) * 5,
        f, rim: { color: '#ff2e3b', side: 1, strength: 0.9 },
      }),
    });
  }

  // Zone 3 — Wastafel (shots 13 & 14) — pulled forward so zero vanity clipping & toothbrush 100% clear!
  if (S.id === 13 || S.id === 14) {
    const isSpray = S.id === 14;
    const sprayCycle = isSpray ? ((f - 1060) % 14) / 14 : 0;
    const isSqueeze = isSpray && sprayCycle < 0.45;
    list.push({
      x: 119.75, y: 0, z: -1.35, s: 1.0, ground: 0, tint: '#eefaff',
      key: `rk3_${S.id}_${Math.floor(f / 2)}`,
      draw: (p) => T.indoChar(p, 'riko_kolor', {
        expr: isSpray ? (isSqueeze ? 'squint' : 'nervous') : 'pained',
        blink: isSqueeze ? 1 : 0, facing: 0.3, seed: 3,
        L: isSpray ? 'hip' : 'wave',
        R: isSpray ? 'spray' : 'brush',
        propR: isSpray ? 'perfume' : 'brush',
        spray: isSqueeze ? sprayCycle * 2 : 0,
        mouthFoam: !isSpray,
        tilt: Math.sin(f * (isSpray ? 0.6 : 1.1)) * 5,
        headTilt: Math.cos(f * 0.8) * 5, f,
        rim: { color: '#a8ecff', side: -1, strength: 0.9 },
      }),
    });
  }

  // Shot 15: Hopping left-right with ONE white sock while texting!
  if (S.id === 15) {
    const hopPh = Math.abs(Math.sin((f - 1144) * 0.24));
    const hx = 60.2 + Math.sin((f - 1144) * 0.14) * 0.65;
    list.push({
      x: hx, y: hopPh * 0.22, z: -0.9, s: 0.98, ground: 0,
      tint: '#ffece8',
      key: `rk15_${Math.floor(f / 2)}`,
      draw: (p) => T.indoChar(p, 'riko_kaos_1sock', {
        expr: 'nervous', blink: bl, facing: 0.2, seed: 3,
        L: 'phone', R: 'phone', propR: 'phone',
        hop: hopPh, tilt: Math.sin((f - 1144) * 0.22) * 10, headTilt: -Math.sin((f - 1144) * 0.22) * 6,
        f, rim: { color: '#ff3b42', side: 1, strength: 0.85 },
      }),
    });
  }

  // Zone 4 — Teras & Gang RT 04 (shots 17, 18, 19) — seated cleanly on scooter seat!
  if ([17, 18, 19].includes(S.id)) {
    const rev = S.id === 17 ? Math.sin(f * 0.65) * 0.025 : 0;
    const expr = S.id === 17 ? 'nervous' : (S.id === 18 ? 'smug' : 'deadpan');
    list.push({
      x: -60.05, y: 0.56 + rev, z: -0.78, s: 1.0, ground: 0, blob: false,
      tint: '#ffeed6',
      key: `rk4_${S.id}_${Math.floor(f / 3)}`,
      draw: (p) => T.indoChar(p, 'riko_helm', {
        expr, blink: bl, facing: 0.25, seed: 3, sit: true,
        L: S.id === 18 ? 'phone' : 'rev',
        R: S.id === 18 ? 'rev' : 'rev',
        propL: S.id === 18 ? 'phone' : null,
        helmetTilt: -6, strapFlap: f * 0.25,
        tilt: S.id === 19 ? -4 : Math.sin(f * 0.3) * 2.5, headTilt: id.headTilt, f,
        rim: { color: '#ffcb6b', side: -1, strength: 0.9 },
      }),
    });
  }

  // Zone 5 — Warkop (shots 20, 21, 23, 24 — NOTE: Shot 22 is EMPTY TABLE!)
  if (S.id === 20) {
    const t = ramp(f, 1589, 1665);
    const rz = lerp(-71.2, -76.2, M.easeOut(t));
    const isMelas = f >= 1670;
    const w = walk(f, 1589, 3.2, 0.75);
    list.push({
      x: 0.0, y: isMelas ? 0 : Math.abs(Math.sin(w.phase * Math.PI * 2)) * 0.14, z: rz, s: 1.0, ground: 0,
      tint: '#ffeed0',
      key: `rk20_${isMelas ? 'mel' : 'run'}_${Math.floor(f / 2)}`,
      draw: (p) => T.indoChar(p, 'riko_helm', {
        expr: isMelas ? 'melas' : 'panic',
        blink: isMelas ? 0 : bl, facing: 0, seed: 3,
        L: isMelas ? 'melas' : 'run', R: isMelas ? 'melas' : 'run',
        helmetTilt: isMelas ? -4 : 8, strapFlap: f * 0.45,
        step: isMelas ? 0 : w.phase,
        tilt: isMelas ? 4 : Math.sin(f * 0.4) * 6, headTilt: isMelas ? -7 : 0, f,
        rim: { color: '#ffcb6b', side: 1, strength: 0.9 },
      }),
    });
  }

  if (S.id === 21 || S.id === 23 || S.id === 24) {
    const expr = S.id === 21 ? 'shock_wide' : (S.id === 23 ? 'panic' : 'shock_wide');
    const L = S.id === 21 ? 'hang' : 'phone';
    const R = S.id === 21 ? 'hang' : 'phone';
    list.push({
      x: 0.0, y: id.bob * 0.5, z: -76.4, s: 1.0, ground: 0, tint: '#dde4f0',
      key: `rk5_${S.id}_${Math.floor(f / 3)}`,
      draw: (p) => T.indoChar(p, 'riko_helm', {
        expr, blink: bl, facing: 0, seed: 3, L, R,
        propR: S.id === 21 ? null : 'phone',
        helmetTilt: -5, strapFlap: f * 0.14,
        tilt: S.id === 23 ? Math.sin(f * 1.4) * 3.5 : id.tilt, headTilt: id.headTilt, f,
        rim: { color: '#ffc970', side: -1, strength: 0.65 },
      }),
    });
  }

  // Zone 6 — Kamar Dani: THE ICONIC REVEAL (shots 25, 26, 27)!
  if ([25, 26, 27].includes(S.id)) {
    let expr = 'smug_big', L = 'bowl', R = 'bowl', propL = 'bowl', propR = null, dTilt = idD.headTilt;
    if (S.id === 25) { expr = (f > 2060 && f < 2115) ? 'chew' : 'smug_big'; }
    if (S.id === 26) { expr = 'smug'; dTilt = 4 + Math.sin(f * 0.25) * 3; }
    if (S.id === 27) { expr = f > 2260 ? 'grin_big' : 'smug_big'; R = 'thumb'; }
    list.push({
      x: -60.0, y: 0.56 + idD.bob * 0.8, z: -81.45, s: 0.96, ground: 0.56, blob: true,
      tint: '#fff6e4',
      key: `dani_${S.id}_${expr}_${Math.floor(f / 3)}`,
      draw: (p) => T.indoChar(p, 'dani_reveal', {
        expr, blink: blD, look: 0, facing: 0.08, seed: 19,
        L, R, propL, propR,
        helmetTilt: -3, strapFlap: f * 0.08,
        tilt: idD.tilt, headTilt: dTilt,
        bob: idD.bob, f,
        rim: { color: '#ffe099', side: -1, strength: 0.85 },
      }),
    });
  }

  return list;
};

// ==================== SECONDARY FX CARDS ====================
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const fx = [];
  if (S.id === 3 || S.id === 12 || S.id === 23) {
    const px = S.id === 23 ? 0.0 : (S.id === 3 ? 58.75 : 60.0);
    const py = S.id === 23 ? 1.8 : 2.0;
    const pz = S.id === 23 ? -76.2 : -1.0;
    fx.push({ x: px, y: py, z: pz, s: 0.72, blob: false, shadow: false, order: 5, key: `sw_${Math.floor(f / 2)}`, draw: (p) => T.fxSweat(p, (f % 24) / 24) });
  }
  if (S.id === 11) {
    fx.push({ x: 60.8, y: 2.35, z: -1.3, s: 0.65, blob: false, shadow: false, order: 5, key: `q_${Math.floor(f / 3)}`, draw: (p) => T.fxQuestion(p, f / 30) });
    fx.push({ x: 61.5, y: 1.1 + Math.abs(Math.sin(f * 0.35)) * 0.8, z: -1.0, s: 0.35, blob: false, shadow: false, order: 4, roll: f * 0.14, key: 'sock_fly', draw: (p) => T.fxFlyingSock(p, '#ffffff') });
  }
  if (S.id === 14) {
    const t = ((f - 1060) % 14) / 14;
    fx.push({ x: 119.35, y: 1.48, z: -1.25, s: 0.85, blob: false, shadow: false, order: 6, key: `sp_${Math.floor(t * 7)}`, draw: (p) => T.fxCloudSpray(p, t) });
  }
  if (S.id === 17 || S.id === 18) {
    const t = (f % 20) / 20;
    fx.push({ x: -60.95, y: 0.45 + t * 0.5, z: -0.75, s: 0.62, blob: false, shadow: false, order: 4, key: `ex_${Math.floor(t * 6)}`, draw: (p) => T.fxExhaust(p, t) });
  }
  if (S.id === 25 || S.id === 27) {
    const t = (f % 36) / 36;
    fx.push({ x: -59.75, y: 1.55, z: -80.9, s: 0.55, blob: false, shadow: false, order: 5, key: `st_${Math.floor(t * 8)}`, draw: (p) => T.fxSteam(p, t) });
  }
  return fx;
};

// ==================== CRISP 2D MOTION-GRAPHIC OVERLAYS ====================
export const overlayAt = (f) => {
  const S = shotAt(f);
  const ov = {};
  if (S.id === 7) ov.chat = { f0: 496, sender: 'Dani', text: 'Bro, di mana?', outgoing: false, time: '19:01', y: 210 };
  if (S.id === 9) ov.chat = { f0: 618, sender: 'Riko', text: 'OTW nih, bentar lagi nyampe.', lines: ['OTW nih,', 'bentar lagi nyampe.'], outgoing: true, time: '19:02', y: 195 };
  if (S.id === 12) ov.panicLines = 0.72 + 0.2 * Math.sin(f * 0.8);
  if (S.id === 15) ov.panicLines = 0.42;
  if (S.id === 16) ov.chat = { f0: 1239, sender: 'Riko', text: 'Macet banget nih, lampu merah.', lines: ['Macet banget nih,', 'lampu merah.'], outgoing: true, time: '19:08', y: 220 };
  if (S.id === 18) ov.chat = { f0: 1402, sender: 'Riko', text: 'Aman, udah kelihatan warkopnya.', lines: ['Aman, udah kelihatan', 'warkopnya.'], outgoing: true, time: '19:13', y: 195 };
  if (S.id === 23) ov.chat = { f0: 1852, sender: 'Riko', text: 'Bro, lu di mana?', outgoing: true, time: '19:22', y: 205, shake: true };
  if (S.id === 24) ov.incomingCall = true;
  if (S.id >= 25) ov.videoCallFrame = true;
  return ov;
};
