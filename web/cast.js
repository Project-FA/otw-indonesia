// Indonesian cartoon cast: Riko (3 outfits) & Dani (iconic reveal) + comedy FX cards.
// Concatenated after toonbase.js -> web/toon.js

// Custom hyperbolic comedy FACE expressions
FACE.smug = { eye: ["lid", "lid"], brow: [-2, 3], mouth: "smirk" };
FACE.smug_big = { eye: ["slit", "slit"], brow: [-4, 4], mouth: "grin" };
FACE.squint = { eye: ["slit", "slit"], brow: [4, -2], mouth: "dash" };
FACE.shock_wide = { eye: ["shock", "shock"], brow: [-9, -8], mouth: "O" };
FACE.panic = { eye: ["shock", "shock"], brow: [-10, -4], mouth: "scream" };
FACE.melas = { eye: ["puppy", "puppy"], brow: [-6, 5], mouth: "frown_big" };
FACE.deadpan = { eye: ["slit", "slit"], brow: [0, 0], mouth: "dash" };
FACE.grin_big = { eye: ["happy", "happy"], brow: [-5, -5], mouth: "laugh" };
FACE.chew = { eye: ["happy", "happy"], brow: [-2, 2], mouth: "chew" };
FACE.sleepy = { eye: ["dash", "dash"], brow: [-2, 1], mouth: "o" };

// Helper for custom mouth & eyes drawn cleanly on top when toonbase's eye/mouth lacks them
const drawExtraFace = (p, cx, hc, W, expr, facing, look, lid, skin) => {
  const u = W / 100, fx = cx + 7 * u * facing, ey = hc, mx = cx + 8 * u * facing, my = hc + 20 * u;
  if (expr === "panic") {
    // giant terrified white eyes with tiny pupils + high raised brows
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u;
      p.ell(x, ey - 2 * u, 11.8 * u, 12.2 * u, "#ffffff", 3.2 * u);
      p.dot(x + look * 2 * u, ey - 1 * u, 3.0 * u, "#1b1620");
      taper(p, [x - side * 9 * u, ey - 26 * u], [x + side * 9 * u, ey - 21 * u], 5.2 * u, 2.4 * u);
    }
    const mw = 19 * u, mh = 18 * u;
    p.ell(mx, my + 4 * u, mw, mh, "#5a1420", 3.6 * u);
    p.clip([[mx - mw, my - 3 * u], [mx + mw, my - 3 * u], [mx + mw, my + 5 * u], [mx - mw, my + 5 * u]], () => {
      p.ell(mx, my + 4 * u, mw, mh, "#ffffff", 0);
    });
    p.ell(mx, my + 12 * u, 10 * u, 5.5 * u, "#ff6b7a", 0);
    p.ell(mx, my + 4 * u, mw, mh, null, 3.6 * u);
    for (const s of [-1, 1]) p.ell(cx + s * 46 * u, hc - 24 * u, 4 * u, 8 * u, "#7fd4ff", 2.2 * u);
  } else if (expr === "shock_wide") {
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u;
      p.ell(x, ey - 1 * u, 11.5 * u, 11.5 * u, "#ffffff", 3 * u);
      p.dot(x + look * 2 * u, ey, 3.1 * u, "#1b1620");
      taper(p, [x - side * 9 * u, ey - 25 * u], [x + side * 9 * u, ey - 20 * u], 4.8 * u, 2.4 * u);
    }
    p.ell(mx, my + 3 * u, 10.5 * u, 13 * u, "#5a1420", 3.4 * u);
  } else if (expr === "melas") {
    // ultra shiny puppy eyes (muka melas!)
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u;
      p.ell(x, ey, 11.5 * u, 11.5 * u, "#ffffff", 3 * u);
      p.ell(x + look * 2 * u, ey + 1.5 * u, 8.2 * u, 8.2 * u, "#1b1620", 0);
      p.ell(x - 3 * u, ey - 3 * u, 3.2 * u, 3.2 * u, "#ffffff", 0);
      p.ell(x + 3.5 * u, ey + 3.5 * u, 1.8 * u, 1.8 * u, "#ffffff", 0);
      // sad inner-high eyebrows
      taper(p, [x - side * 10 * u, ey - 25 * u], [x + side * 9 * u, ey - 14 * u], 5 * u, 2.6 * u);
    }
    p.arc(mx, my + 8 * u, 10 * u, 7 * u, 200, 340, 4.2 * u);
  } else if (expr === "smug_big") {
    // cheeky ultra-wide confident grin
    p.ell(mx, my - 1 * u, 18 * u, 9.5 * u, "#ffffff", 3.4 * u, 0, 180);
    p.stroke([[mx - 18 * u, my - 1 * u], [mx + 18 * u, my - 1 * u]], 3.6 * u);
    for (const k of [-1, 0, 1]) p.stroke([[mx + k * 7 * u, my - 1 * u], [mx + k * 7 * u, my + 7.5 * u]], 1.8 * u);
  } else if (expr === "chew") {
    // puffed cheeky chewing smile
    p.ell(mx + 4 * u, my + 2 * u, 10 * u, 7.5 * u, skin, 0);
    p.arc(mx + 1 * u, my - 3 * u, 12 * u, 6 * u, 10, 165, 4.2 * u);
    p.ell(mx + 14 * u, my - 1 * u, 6 * u, 5 * u, "#f5a59a", 0);
  }
};

export const CAST = {
  riko_kolor: {
    skin: "#e9b992",
    hair: "#1d1820",
    shirt: "#f7f4ec",      // white/cream singlet
    shorts: "#2e548a",     // navy-blue kolor
    shortsStripe: "#5c92d6",
    singlet: true,
    barefoot: true,
    socks: "none",
    helmet: null,
  },
  riko_kaos_1sock: {
    skin: "#e9b992",
    hair: "#1d1820",
    shirt: "#2c6ec4",      // blue t-shirt
    shorts: "#253042",
    shortsStripe: "#4a5d7a",
    singlet: false,
    barefoot: false,
    socks: "left_only",    // iconic one white sock gag!
    helmet: null,
  },
  riko_helm: {
    skin: "#e9b992",
    hair: "#1d1820",
    shirt: "#2c6ec4",      // blue t-shirt
    shorts: "#2c3648",     // dark pants/jeans
    pants: true,
    shortsStripe: "#4b5a75",
    singlet: false,
    barefoot: false,
    socks: "shoes",
    helmet: "#d92d2d",     // glossy RED open-face helmet
  },
  dani_reveal: {
    skin: "#dfa980",
    hair: "#1d1820",
    shirt: "#f7ecd0",      // cream singlet
    shorts: "#d12d36",     // bright RED kolor!
    shortsStripe: "#ff747a",
    singlet: true,
    barefoot: true,
    socks: "none",
    helmet: "#2ea44f",     // glossy GREEN open-face helmet!
  },
};

/** Glossy open-face Indonesian motorcycle helmet (helm bogo/half-face) with visor & loose strap */
const drawOpenHelmet = (p, H, cx, hc, col, light, ow, u, tilted = 0, strapFlap = 0) => {
  const g = p.g;
  g.save();
  if (tilted) { g.translate(cx, hc); g.rotate(rad(tilted)); g.translate(-cx, -hc); }
  const dark = mul(col, [0.58, 0.58, 0.66]), bright = mix(col, "#ffffff", 0.42);
  // main dome cap over forehead/ears (NO center ellipse covering the face!)
  const cap = ellPts(cx, hc - H.b * 0.26, H.a * 1.16, H.b * 0.88, 175, 365, 0, 48);
  // side cheek pads framing face cleanly
  for (const s of [-1, 1]) {
    const cheek = [
      [cx + s * H.a * 0.86, hc - H.b * 0.3],
      [cx + s * H.a * 1.18, hc - H.b * 0.18],
      [cx + s * H.a * 1.12, hc + H.b * 0.48],
      [cx + s * H.a * 0.82, hc + H.b * 0.42],
    ];
    p.shadedFill(cheek, col, dark, light, 0.25 * H.a, 0.35);
    p.poly(cheek, null, ow * 0.85);
  }
  p.shadedFill(cap, col, dark, light, H.a, 0.35);
  p.clip(cap, () => {
    // racing stripe
    p.poly([[cx - 12 * u, hc - H.b * 1.2], [cx + 12 * u, hc - H.b * 1.2], [cx + 10 * u, hc - H.b * 0.2], [cx - 10 * u, hc - H.b * 0.2]], "#ffffffcc", 0);
    // glossy specular swoosh
    p.stroke(ellPts(cx - 28 * u, hc - H.b * 0.62, 0.26 * H.a, 0.18 * H.b, 195, 300, 0, 16), 8 * u, bright);
    p.ell(cx - 34 * u, hc - H.b * 0.72, 10 * u, 5 * u, "#ffffffbb", 0);
  });
  p.inkRing(cap, ow * 0.95, thickAngle(light));
  // black rubber trim band
  p.band([[cx - H.a * 1.14, hc - H.b * 0.28], [cx, hc - H.b * 0.35], [cx + H.a * 1.14, hc - H.b * 0.28]], "#1d1a22", 6.5 * u, 1.8 * u, "round");
  // raised clear tinted visor perched on top!
  const vp = ellPts(cx, hc - H.b * 0.56, H.a * 1.12, H.b * 0.36, 180, 360, 0, 36);
  g.save(); g.globalAlpha = 0.42; p.poly(vp, "#a8e6ff", 3 * u); g.restore();
  p.stroke([[cx - H.a * 1.0, hc - H.b * 0.56], [cx + H.a * 1.0, hc - H.b * 0.56]], 3.2 * u, "#241726");
  for (const s of [-1, 1]) p.dot(cx + s * H.a * 1.04, hc - H.b * 0.32, 4.5 * u, "#241726");
  // flapping unbuckled chin strap
  const fl = Math.sin(strapFlap) * 14 * u;
  p.stroke([[cx - H.a * 0.85, hc + H.b * 0.44], [cx - H.a * 0.65 + fl, hc + H.b * 0.92], [cx - H.a * 0.5 + fl * 1.3, hc + H.b * 1.18]], 4.5 * u, "#221e28");
  p.stroke([[cx + H.a * 0.85, hc + H.b * 0.44], [cx + H.a * 0.6 + fl * 0.5, hc + H.b * 0.94]], 4.5 * u, "#221e28");
  g.restore();
};

/** Hair tuft style (spiky messy Indonesian guy hair) */
const drawHair = (p, H, cx, hc, col, ow, u, messy = false) => {
  const topY = hc - H.b * 0.95;
  const pts = [
    [cx - H.a * 0.95, hc - H.b * 0.15],
    [cx - H.a * 1.08, hc - H.b * 0.58],
    [cx - H.a * 0.65, topY - (messy ? 26 : 12) * u],
    [cx - H.a * 0.25, topY - (messy ? 4 : 8) * u],
    [cx + H.a * 0.08, topY - (messy ? 34 : 18) * u],
    [cx + H.a * 0.45, topY - (messy ? 10 : 6) * u],
    [cx + H.a * 0.82, topY - (messy ? 24 : 10) * u],
    [cx + H.a * 1.08, hc - H.b * 0.52],
    [cx + H.a * 0.95, hc - H.b * 0.15],
    [cx + H.a * 0.62, hc - H.b * 0.45],
    [cx + H.a * 0.18, hc - H.b * 0.36],
    [cx - H.a * 0.22, hc - H.b * 0.48],
    [cx - H.a * 0.65, hc - H.b * 0.38],
  ];
  p.poly(pts, col, ow * 0.8);
  // shine arc
  p.stroke([[cx - 26 * u, hc - H.b * 0.72], [cx + 4 * u, hc - H.b * 0.8]], 3.5 * u, "#4a4352");
};

/** Hand-held props drawn right at hand coordinates */
const drawPhone = (p, hx, hy, u, glow = true, rotDeg = -10) => {
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(rad(rotDeg));
  if (glow) {
    g.fillStyle = "rgba(120,210,255,0.34)";
    g.beginPath(); g.arc(0, 0, 40 * u, 0, 7); g.fill();
  }
  p.poly(rrect(-14 * u, -24 * u, 14 * u, 24 * u, 4 * u), "#222634", 3 * u);
  p.poly(rrect(-10 * u, -19 * u, 10 * u, 16 * u, 2 * u), glow ? "#a6e6ff" : "#3a455a", 1.5 * u);
  g.restore();
};

const drawToothbrush = (p, hx, hy, u, phase = 0) => {
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(rad(-25 + Math.sin(phase) * 14));
  p.band([[0, 0], [42 * u, -8 * u]], "#2cd3a2", 4.5 * u, 1.5 * u, "round");
  p.poly(rrect(32 * u, -18 * u, 48 * u, -6 * u, 2 * u), "#ffffff", 1.8 * u);
  // foamy toothpaste blobs
  for (let i = 0; i < 4; i++) p.ell((36 + i * 4) * u, (-21 - (i % 2) * 3) * u, 5 * u, 4 * u, "#e8fbff", 1.5 * u);
  g.restore();
};

const drawPerfume = (p, hx, hy, u, spray = 0) => {
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(rad(18));
  p.poly(rrect(-14 * u, -20 * u, 14 * u, 18 * u, 6 * u), "#5cd0ff", 2.8 * u);
  p.poly(rrect(-6 * u, -30 * u, 6 * u, -20 * u, 2 * u), "#f5d442", 2 * u);
  p.poly(rrect(-4 * u, -2 * u, 4 * u, 8 * u, 1 * u), "#ffffffcc", 0);
  if (spray > 0) {
    g.globalAlpha = Math.max(0, 1 - spray * 0.5);
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.25, d = (22 + spray * 55) * u;
      p.ell(-16 * u - Math.cos(a) * d, -26 * u + Math.sin(a) * d * 0.6, (8 + spray * 16) * u, (6 + spray * 12) * u, "#e6faff", 1.5 * u);
    }
  }
  g.restore();
};

const drawNoodleBowl = (p, hx, hy, u, f = 0) => {
  const g = p.g; g.save(); g.translate(hx, hy);
  // steam wisps curling upward
  for (let i = 0; i < 3; i++) {
    const sx = (-14 + i * 14) * u, ph = f * 0.14 + i * 1.9;
    const pts = [];
    for (let k = 0; k < 6; k++) pts.push([sx + Math.sin(ph + k * 0.9) * 6 * u, (-28 - k * 10) * u]);
    g.save(); g.globalAlpha = 0.72; p.stroke(pts, 4.2 * u, "#ffffff"); g.restore();
  }
  // bowl body (iconic Indonesian rooster-inspired white ceramic bowl with red rim!)
  const bp = [[-36 * u, -14 * u], [36 * u, -14 * u], [26 * u, 18 * u], [-26 * u, 18 * u]];
  p.poly(bp, "#faf6ee", 3.2 * u);
  p.band([[-34 * u, -8 * u], [34 * u, -8 * u]], "#d92d36", 4.5 * u, 1.2 * u);
  // yellow wavy noodles + green scallions + half egg!
  p.ell(0, -14 * u, 34 * u, 11 * u, "#f7c948", 2.5 * u);
  for (let i = -2; i <= 2; i++) p.arc(i * 10 * u, -15 * u, 8 * u, 4 * u, 0, 180, 2.2 * u);
  p.ell(14 * u, -17 * u, 10 * u, 6 * u, "#fff8e8", 1.8 * u);
  p.ell(15 * u, -17 * u, 4.5 * u, 3 * u, "#ff8c1a", 0);
  // dangling noodles lifted by fork!
  const liftY = (-38 - Math.sin(f * 0.12) * 8) * u;
  p.stroke([[-8 * u, -16 * u], [-11 * u, liftY + 8 * u], [-6 * u, liftY]], 3.2 * u, "#f7c948");
  p.stroke([[2 * u, -16 * u], [5 * u, liftY + 10 * u], [1 * u, liftY]], 3.2 * u, "#f7c948");
  p.stroke([[-12 * u, liftY], [18 * u, liftY - 12 * u]], 3.5 * u, "#c0cad6");
  g.restore();
};

/** Main character drawer. opts: expr, blink, look, facing, seed, L, R, tilt, headTilt, bob, step, propL, propR, spray, mouthFoam, helmetTilt, strapFlap, f, light, rim */
export const indoChar = (p, key, opts = {}) => {
  const O = typeof key === "string" ? CAST[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, step = 0,
    propL = null, propR = null, spray = 0, mouthFoam = false,
    helmetTilt = 0, strapFlap = 0, hop = 0, lie = false, sit = false, f = 0,
    light = rad(-120), rim = null, sil = false,
  } = opts;
  const lid = lidOf(blink);
  const skin = sil ? "#12101a" : O.skin;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = 1.05, legsL = sit ? 0.56 : 1.32, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH - hop * 85, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5.2 * u, cx = 300;
  const shirtCol = sil ? "#12101a" : O.shirt;
  const shortCol = sil ? "#12101a" : O.shorts;
  const armCol = sil ? "#12101a" : (O.singlet ? skin : mix(shirtCol, INK, 0.25));
  const legCol = sil ? "#12101a" : (O.pants ? shortCol : skin);

  p.rot = lie ? [rad(-72), cx, hipY] : (tilt ? [rad(tilt), cx, hipY] : null);

  // ---- legs ----
  for (const side of [-1, 1]) {
    if (sit) {
      // Natural seated bent legs tucked outward/downward on bed or scooter seat
      const hx = cx + side * 18 * u;
      const kx = cx + side * 46 * u, ky = hipY + 0.24 * HH;
      const fx = cx + side * 34 * u, fy = hipY + 0.56 * HH;
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy]), 6.8 * u + 2.8, INK);
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy]), 6.8 * u, legCol);
      if (O.socks === "shoes") {
        p.stroke([[fx - 6 * u * side, fy], [fx + 14 * u * side, fy]], 9.5 * u + 3, INK);
        p.stroke([[fx - 6 * u * side, fy], [fx + 14 * u * side, fy]], 9.5 * u, "#2a2e38");
        p.stroke([[fx - 6 * u * side, fy + 4 * u], [fx + 14 * u * side, fy + 4 * u]], 2.8 * u, "#f4f4f4");
      } else {
        p.stroke([[fx - 4 * u * side, fy], [fx + 12 * u * side, fy]], 7.5 * u + 2.6, INK);
        p.stroke([[fx - 4 * u * side, fy], [fx + 12 * u * side, fy]], 7.5 * u, skin);
      }
      continue;
    }
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 38 * (step ? 1 : 0);
    const hopRaise = hop && side > 0 ? 78 * hop : 0; // raise right leg when hopping with ONE sock!
    const hx = cx + side * 16 * u, fx = cx + side * (22 * u + (hopRaise ? 16 * u : 0)), fy = sole - 6 * u - up - hopRaise;
    const kneeX = (hx + fx) / 2 + side * (hopRaise ? 22 * u : 3 * u);
    const kneeY = (hipY + fy) / 2 - hopRaise * 0.25;
    p.stroke(curve([hx, hipY], [kneeX, kneeY], [fx, fy]), 6.8 * u + 2.8, INK);
    p.stroke(curve([hx, hipY], [kneeX, kneeY], [fx, fy]), 6.8 * u, legCol);
    // feet / sock / shoe
    const hasSock = O.socks === "left_only" && side < 0;
    const hasShoe = O.socks === "shoes";
    if (hasSock) {
      // white sock on left foot!
      p.stroke(curve([kneeX, kneeY], [fx, fy - 12 * u], [fx, fy]), 7.4 * u + 2.2, INK);
      p.stroke(curve([kneeX, kneeY], [fx, fy - 12 * u], [fx, fy]), 7.4 * u, "#ffffff");
      p.band([[fx - 8 * u, fy - 34 * u], [fx + 8 * u, fy - 34 * u]], "#d92d36", 3.5 * u, 1.2 * u);
      p.stroke([[fx - 5 * u, fy], [fx + 14 * u * side, fy]], 9 * u + 3, INK);
      p.stroke([[fx - 5 * u, fy], [fx + 14 * u * side, fy]], 9 * u, "#ffffff");
    } else if (hasShoe) {
      p.stroke([[fx - 6 * u * side, fy], [fx + 15 * u * side, fy]], 9.5 * u + 3, INK);
      p.stroke([[fx - 6 * u * side, fy], [fx + 15 * u * side, fy]], 9.5 * u, "#2a2e38");
      p.stroke([[fx - 6 * u * side, fy + 4 * u], [fx + 15 * u * side, fy + 4 * u]], 2.8 * u, "#f4f4f4");
    } else {
      // bare toes/foot
      p.stroke([[fx - 4 * u * side, fy], [fx + 13 * u * side, fy]], 7.5 * u + 2.6, INK);
      p.stroke([[fx - 4 * u * side, fy], [fx + 13 * u * side, fy]], 7.5 * u, skin);
    }
  }

  // ---- upper body ----
  const T = { a: (0.41 * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.24 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "phone": return { pts: [s, [X(12), s[1] + 0.36 * HH], [tcx + side * 0.35 * T.a, chin + 0.48 * HH]], front: true };
      case "brush": return { pts: [s, [X(26), s[1] + 0.1 * HH], [cx + side * 46 * u, hc + 28 * u]], front: true };
      case "spray": return { pts: [s, [X(26), s[1] + 0.08 * HH], [cx + side * 42 * u, hc + 32 * u]], front: true };
      case "bowl": return { pts: [s, [X(10), s[1] + 0.42 * HH], [tcx + side * 0.12 * T.a, chin + 0.62 * HH]], front: true };
      case "melas": return { pts: [s, [X(4), s[1] + 0.35 * HH], [tcx + side * 0.08 * T.a, chin + 0.52 * HH]], front: true };
      case "panic": return { pts: [s, [X(22), s[1] - 0.32 * HH], [X(38), s[1] - 0.85 * HH]], front: false };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.78 * HH]], front: false };
      case "wave": return { pts: [s, [X(18), s[1] - 0.2 * HH], [X(32 + 12 * Math.sin(f * 0.3)), s[1] - 0.64 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "cheek": return { pts: [s, [X(18), s[1] + 0.04 * HH], [cx + side * (H.a + 2 * u), hc + 0.2 * H.b]], front: true };
      case "thumb": return { pts: [s, [X(22), s[1] + 0.1 * HH], [X(46), s[1] - 0.14 * HH]], front: true, thumb: true };
      case "run": { const sw = Math.sin(f * 0.5 + (side > 0 ? Math.PI : 0)) * 28 * u; return { pts: [s, [X(12 + sw * 0.3), s[1] + 0.28 * HH], [X(16 + sw), s[1] + 0.05 * HH]], front: true }; }
      case "rev": return { pts: [s, [X(24), s[1] + 0.18 * HH], [X(44), s[1] + 0.28 * HH]], front: true };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      default: return { pts: [s, [X(5), s[1] + 0.48 * HH], [X(4), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.8 * u + 2.4, INK);
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.8 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.8 * u, skin);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.8 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 14 * u]], 3 * u, skin);
  };
  for (const a of arms) if (!a.front) drawArm(a);

  // Kolor shorts / pants skirt below torso
  const skBot = O.pants ? torsoBot + 0.38 * HH : torsoBot + 0.34 * HH;
  const sk = [[tcx - 0.96 * T.a, torsoBot - 0.18 * HH], [tcx + 0.96 * T.a, torsoBot - 0.18 * HH], [tcx + 1.04 * T.a, skBot], [tcx - 1.04 * T.a, skBot]];
  p.gradFill(sk, shortCol, sil ? shortCol : mul(shortCol, SH_CLOTH), light);
  if (!sil) p.clip(sk, () => {
    p.band([[tcx - 0.9 * T.a, skBot - 0.08 * HH], [tcx + 0.9 * T.a, skBot - 0.08 * HH]], O.shortsStripe, 0.06 * HH, 0);
    // center shorts split seam
    p.stroke([[tcx, torsoBot + 0.06 * HH], [tcx, skBot + 2]], 2.6 * u, INK);
  });
  p.poly(sk, null, ow * 0.85);

  // Torso (singlet or t-shirt)
  p.gradFill(tp, shirtCol, sil ? shirtCol : mul(shirtCol, SH_CLOTH), light);
  if (!sil) p.clip(tp, () => {
    if (O.singlet) {
      // wide scoop neck & arm straps showing singlet silhouette!
      p.ell(tcx, chin - 0.05 * HH, 0.38 * T.a, 0.24 * HH, skin, 2.4 * u);
      p.stroke([[tcx - 0.56 * T.a, chin + 0.04 * HH], [tcx - 0.56 * T.a, torsoBot]], 1.4 * u, "rgba(0,0,0,0.08)");
      p.stroke([[tcx + 0.56 * T.a, chin + 0.04 * HH], [tcx + 0.56 * T.a, torsoBot]], 1.4 * u, "rgba(0,0,0,0.08)");
    } else {
      // t-shirt crew neck collar
      p.stroke([[tcx - 0.24 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.24 * T.a, chin + 0.02 * HH]], 3.2 * u, mix(shirtCol, INK, 0.45));
      p.stroke([[tcx - 0.24 * T.a, chin + 0.06 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.24 * T.a, chin + 0.06 * HH]], 1.8 * u, "rgba(255,255,255,0.35)");
    }
    // elastic waistband of kolor shorts peeking slightly!
    p.band([[tcx - 1.3 * T.a, torsoBot - 0.14 * HH], [tcx + 1.3 * T.a, torsoBot - 0.14 * HH]], O.shortsStripe, 0.07 * HH, 1.4 * u);
    if (rim) {
      const s = rim.side || 1;
      p.stroke(ellPts(tcx + s * 0.72 * T.a, tcy, 0.24 * T.a, 0.76 * T.b, s > 0 ? -75 : 105, s > 0 ? 75 : 255, 0, 14), 7 * u * (rim.strength || 0.7), rim.color);
    }
  });
  p.inkRing(tp, ow, thick);

  for (const a of arms) if (a.front) drawArm(a);

  // Hand props in front
  if (propL === "phone") drawPhone(p, arms[0].pts[2][0], arms[0].pts[2][1], u, true, -10);
  if (propR === "phone") drawPhone(p, arms[1].pts[2][0], arms[1].pts[2][1], u, true, 10);
  if (propL === "perfume") drawPerfume(p, arms[0].pts[2][0], arms[0].pts[2][1], u, spray);
  if (propR === "perfume") drawPerfume(p, arms[1].pts[2][0], arms[1].pts[2][1], u, spray);
  if (propL === "bowl") drawNoodleBowl(p, arms[0].pts[2][0] + 18 * u, arms[0].pts[2][1] - 4 * u, u, f);
  if (propR === "bowl") drawNoodleBowl(p, arms[1].pts[2][0] - 18 * u, arms[1].pts[2][1] - 4 * u, u, f);

  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(lie ? -72 : tilt), [cx, hipY]);
  const Ah = (lie ? -72 : tilt) + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  if (!O.helmet && !sil) drawHair(p, H, cx, hc, O.hair, ow, u, true);
  p.shadedFill(hp, skin, sil ? skin : mul(skin, SH_SKIN), light, H.a);
  if (rim) {
    const s = rim.side || 1;
    p.clip(hp, () => {
      p.stroke(ellPts(cx + s * 0.72 * H.a, hc, 0.26 * H.a, 0.76 * H.b, s > 0 ? -75 : 105, s > 0 ? 75 : 255, 0, 14), 7.5 * u * (rim.strength || 0.7), rim.color);
    });
  }
  p.inkRing(hp, ow, thick);
  if (!sil) {
    if (O.helmet) {
      drawOpenHelmet(p, H, cx, hc, O.helmet, light, ow, u, helmetTilt, strapFlap);
    } else {
      drawHair(p, H, cx, hc, O.hair, ow, u, key === "riko_kolor" || key === "riko_kaos_1sock");
    }
    const skipBase = expr === "melas" || expr === "panic" || expr === "shock_wide";
    const baseExpr = (expr === "smug_big" || expr === "chew") ? "neutral" : expr;
    if (!skipBase) {
      faceFront(p, cx, hc, W, baseExpr, facing, look, lid, !!O.helmet, skin, null, false);
    }
    drawExtraFace(p, cx, hc, W, expr, facing, look, lid, skin);
    if (mouthFoam) {
      for (let i = 0; i < 6; i++) p.ell(cx + (i - 2.5) * 8 * u, hc + 22 * u + Math.sin(i * 2.1 + f * 0.4) * 5 * u, 6.5 * u, 5 * u, "#eefcff", 1.8 * u);
    }
  }
  p.rot = null;
  // Draw toothbrush ON TOP of head & mouthFoam so it is 100% clearly visible!
  if (propR === "brush") {
    const [bx, by] = arms[1].pts[2];
    const g = p.g; g.save(); g.translate(bx, by); g.scale(-1, 1);
    drawToothbrush(p, 0, 0, u, f * 0.85);
    g.restore();
  }
  if (propL === "brush") drawToothbrush(p, arms[0].pts[2][0], arms[0].pts[2][1], u, f * 0.85);
};

// ---------- Comedy FX Cards ----------
export const fxSweat = (p, t = 0) => {
  for (let i = 0; i < 5; i++) {
    const a = -2.6 + i * 0.65, d = 90 + ((t * 140 + i * 40) % 160);
    const x = 300 + Math.cos(a) * d, y = 420 + Math.sin(a) * d * 0.7;
    p.ell(x, y, 16, 26, "#88ddff", 6);
    p.ell(x - 4, y - 6, 5, 8, "#ffffff", 0);
  }
};
export const fxSteam = (p, t = 0) => {
  const g = p.g; g.save();
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI) * 0.85;
    const x = 220 + i * 80 + Math.sin(k * 7 + i) * 24, y = 800 - k * 540, s = 0.6 + k * 0.7;
    p.ell(x, y, 42 * s, 32 * s, "#ffffff", 0);
  }
  g.restore();
};
export const fxQuestion = (p, t = 0) => {
  const g = p.g; g.save(); g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 3; i++) {
    const x = 180 + i * 120, y = 480 + Math.sin(t * 6 + i * 2) * 40;
    g.save(); g.translate(x, y); g.rotate((i - 1) * 0.25 + Math.sin(t * 4) * 0.1);
    g.font = "900 180px Arial Black, sans-serif";
    g.lineWidth = 22; g.strokeStyle = "#241726"; g.strokeText("?", 0, 0);
    g.fillStyle = "#ffdd59"; g.fillText("?", 0, 0);
    g.restore();
  }
  g.restore();
};
export const fxCloudSpray = (p, t = 0) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t * 0.85);
  const s = 0.5 + t * 1.4;
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05, r = 55 * s;
    p.ell(300 + Math.cos(a) * r, 500 + Math.sin(a) * r * 0.7, 56 * s, 42 * s, "#d8f6ff", 4);
  }
  p.ell(300, 500, 62 * s, 48 * s, "#ffffff", 0);
  g.restore();
};
export const fxExhaust = (p, t = 0) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 0.75 * (1 - t));
  const r = 45 + t * 95;
  p.ell(300 + t * 60, 560 - t * 160, r, r * 0.78, "#cfd8e3", 5);
  g.restore();
};
export const fxSpark = (p, col = "#ffdd59") => {
  const g = p.g; g.save(); g.translate(300, 500);
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r = i % 2 ? 42 : 120;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  p.poly(pts, col, 8);
  g.restore();
};
export const fxFlyingSock = (p, col = "#ffdd59") => {
  const pts = [[240, 380], [320, 380], [320, 560], [410, 600], [380, 670], [230, 630], [240, 550]];
  p.poly(pts, col, 12);
  p.band([[246, 420], [314, 420]], "#d92d36", 18, 4);
};
