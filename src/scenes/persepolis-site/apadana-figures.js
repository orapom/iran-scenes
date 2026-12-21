// The Apadana reliefs' figures as sculpted solids (pass 4), for apadana-sculpt.js: each figure in its own frame,
// metres, x the way it walks, y up from the sole, z out of the slab (0 = the relief's ground). Every mass is a solid
// whose section meets the ground at a near-vertical wall (ellipsoids and capsules centred on z = 0, stretched in z;
// outlines extruded and rounded over their top edge), so the outline is cut straight down and the body rounds within,
// as the photos show the low relief: the body ~8-9 cm proud, the nearer arm and the head ~10-11 cm, the hands and
// what they hold 11-12 cm, the far leg and arm 4-6 cm. The fine carving is drawn as strokes (a groove or a ridge
// that follows the surface, its depth a few mm): the pleats, the hat's flutes, the eye's lids, the ear, the rows of
// snail curls in the hair and beard (a ring cut round a small boss), the fingers closed round the shaft, the straps.
//
// Measured from the close photos against the 1 m register (cm-04 frontal ~1350 px a metre at the figures, cm-relief
// ~2200 px a metre): figure 0.92 m sole to hat top; head 0.11 m tall; the beard to 0.09 m below the chin; the fist
// 0.05 m; the spear shaft 0.022 m; the Median's gorytos (bow case) 0.3 x 0.25 m hanging over the thighs; the Persian
// robe's front a cascade of 5-6 stepped folds; the faces 10-11 cm proud (cm-03 raking).
//
// o (the same as apadana-relief.js' person): { hat, dress, hold, kandys, back, lead, shield, quiver, gorytos, v }
// v: 0/1, a small pose variant (the lower hand, the stride).

// Pass 5: the depths measured from 3D scans of the reliefs (PROGRESS-apadana.log, figure height H): the body a flat
// plane 0.021 H proud (2.0 cm here, pass 4 had 8.5), the shoulder the highest point, the face 0.02 H, hair 0.017 H,
// beard 0.016 H falling back to its tip; the outline cut straight down half the depth, then rounded over a band
// ~0.025 m wide into the flat top. The layer values below are still written on pass 4's scale (body 0.085) and mapped
// by zm(): the body and everything below scale by 0.235, the layers above it (near arm, hands, what they hold) add
// only 1-2 mm each, so a fist still stands over the robe but nothing stands out like a statue.
const Z = { far: 0.05, legF: 0.06, body: 0.085, near: 0.102, hand: 0.118, top: 0.122 };
const zm = (h) => (h <= 0.085 ? h * 0.235 : 0.02 + (h - 0.085) * 0.065);
const RD = 0.022;                 // the rounding band at the outline (the scans: 0.025-0.03 H)
function mk() {
  const L = [], S = [];
  const rdc = (rd) => Math.min(rd, RD), kk = (k) => k * 0.35;
  const api = {
    L, S,
    // an ellipse (r = [rx, ry, h]), a capsule a..b (radii ra..rb), an outline: each raised h (see apadana-sculpt.js:
    // cut down to wf of h at the outline, rounded up over rd)
    ell: (c, r, k = 0.008, rd = null, wf = 0.5) => (L.push({ t: 'ell', c: [c[0], c[1]], r: [r[0], r[1]], h: zm(r[2]), rd: rdc(rd ?? Math.min(r[0], r[1]) * 0.85), wf, k: kk(k) }), api),
    cap: (a, b, ra, rb, h, k = 0.008, wf = 0.5) => (L.push({ t: 'cap', a: [a[0], a[1]], b: [b[0], b[1]], ra, rb, h: zm(h), rd: rdc(Math.max(ra, rb) * 0.95), wf, k: kk(k) }), api),
    poly: (pts, h, rr, k = 0.008, wf = 0.5) => (L.push({ t: 'poly', poly: pts, h: zm(h), rd: rdc(Math.max(0.012, rr * 1.5)), wf, k: kk(k) }), api),
    // the same with the height in metres as measured (no mapping) and its own rounding
    ellM: (c, r, h, rd, k = 0.002, wf = 0.5) => (L.push({ t: 'ell', c: [c[0], c[1]], r: [r[0], r[1]], h, rd, wf, k }), api),
    polyM: (pts, h, rd, k = 0.002, wf = 0.5) => (L.push({ t: 'poly', poly: pts, h, rd, wf, k }), api),
    // a stroke: a groove (h < 0) or ridge (h > 0) of half-width w along a..b, following the surface. Strokes 3 mm and
    // wider are cut in the mesh; finer ones go to the figure's detail map (1.5 mm texels, the shader's normal)
    st: (a, b, w, h) => (S.push({ t: 'seg', a, b, w, h: h * 0.55 }), api),
    stM: (a, b, w, h) => (S.push({ t: 'seg', a, b, w, h }), api),
    line: (pts, w, h) => { for (let i = 1; i < pts.length; i++) api.st(pts[i - 1], pts[i], w, h); return api; },
    lineM: (pts, w, h) => { for (let i = 1; i < pts.length; i++) api.stM(pts[i - 1], pts[i], w, h); return api; },
    ring: (c, R, w, h) => (S.push({ t: 'ring', c, R, w, h: h * 0.55 }), api),
    // a snail curl (the scans: a raised knob with a spiral cut round it 1.5 turns, tight rows): the dome, the spiral
    // groove from the rim in to the boss; d (-1/1) the way it turns
    // pass 5b (the guard scan beside ours): each curl a domed knob standing ~3 mm over the hair or beard it sits on
    // (base, metres), the knobs packed so they touch, the spiral cut round it
    curl: (c, R, d = 1, base = 0.0175) => {
      L.push({ t: 'ell', c: [c[0], c[1]], r: [R, R], h: base + 0.0028, rd: R * 0.95, wf: Math.max(0.3, (base - 0.0012) / (base + 0.0028)), k: 0.0005 });
      const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = d * t * Math.PI * 3 + c[0] * 900, r = R * (0.92 - 0.62 * t); pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
      api.lineM(pts, Math.max(0.0007, R * 0.17), -0.0009);
      return api;
    },
  };
  return api;
}

// rows of snail curls over a box (x0..x1, y0..y1), staggered
function curls(f, x0, x1, y0, y1, R, inside = null, base = 0.0175) {
  let row = 0;
  for (let y = y0 + R; y <= y1 - R * 0.6; y += R * 1.85, row++) for (let x = x0 + R + (row % 2) * R; x <= x1 - R * 0.6; x += R * 2.05) if (!inside || inside(x, y)) f.curl([x, y], R, row % 2 ? 1 : -1, base);
}
// pass 5c: the head is now the profile head of apadana-head.js (see there), placed as one solid 'hf' evaluated in the
// workers: its frame (mm, y down) mapped so the nose's tip sits at (0.087, 0.752) and the head (band to beard tip,
// 149 mm there) is 0.157 H = 0.1445 m; its depth x 0.92 (the face ~0.02 H proud, as the scans). crown: 'fluted' (the
// Persian), 'cap' (the Median felt cap), 'band' (a fillet only), 'none' (the figure's own headgear goes over it).
// Each kind of figure its own curls, wear and chips (seed from its description).
export const HEAD_S = 0.00097, HEAD_O = [0.087 - 204 * HEAD_S, 0.752 + 170 * HEAD_S];
export const HEAD_BOX = [-0.112, 0.66, 0.106, 0.99];   // the head part, meshed finer (apadana-sculpt.js)
const strHash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
function profileHead(f, v) {
  f.L.push({ t: 'hf', ox: HEAD_O[0], oy: HEAD_O[1], s: HEAD_S, zs: 0.92, v, k: 0.001 });
}
export function personSolids(o) {
  const { hat = 'fluted', dress = 'robe', hold = 'none', kandys = false, back = false, lead = false, shield = false, v = 0 } = o;
  const quiver = o.quiver ?? (hold === 'spear' && hat === 'fluted' && dress === 'robe');
  const gorytos = o.gorytos ?? (hold === 'spear' && hat === 'cap');
  const f = mk(), dv = v ? 1 : 0;
  // ---- legs, dress
  if (dress === 'robe') {
    f.poly([[-0.07, 0.5], [-0.095, 0.3], [-0.13, 0.08], [-0.125, 0.035], [0.16, 0.035], [0.15, 0.1], [0.09, 0.32], [0.07, 0.5]], 0.07, 0.035);
    f.ell([0.0, 0.27], [0.1, 0.24, Z.body - 0.004], 0.04);
    // the gathered front: a cascade of stepped folds hanging from the belt, its zigzag edge
    f.poly([[0.045, 0.49], [0.11, 0.44], [0.088, 0.42], [0.13, 0.36], [0.104, 0.34], [0.145, 0.27], [0.118, 0.25], [0.155, 0.17], [0.128, 0.15], [0.162, 0.06], [0.06, 0.06], [0.03, 0.3]], Z.body + 0.004, 0.012, 0.004);
    for (let i = 0; i < 5; i++) f.st([0.062 + i * 0.012, 0.455 - i * 0.075], [0.105 + i * 0.012, 0.425 - i * 0.075], 0.003, -0.003);
    // the pleats: long sweeping folds fanning from the belt to the hem, and the falling folds on the sleeve behind
    for (let i = 0; i < 9; i++) { const t = i / 8; f.line([[-0.02 + t * 0.06, 0.48], [-0.06 + t * 0.12, 0.28], [-0.115 + t * 0.2, 0.06]], 0.0035, -0.0032); }
    f.poly([[-0.065, 0.66], [-0.17, 0.4], [-0.15, 0.32], [-0.02, 0.5]], Z.body - 0.01, 0.018);
    // the sleeve hanging behind the arm: 7 folds running from the arm down and back to its hem
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, a = [-0.062 + 0.034 * t, 0.645 - 0.13 * t], b = [-0.158 + 0.02 * t, 0.415 - 0.085 * t]; f.stM(a, b, 0.0016, -0.0013); f.stM([a[0] + 0.003, a[1] - 0.004], [b[0] + 0.003, b[1] - 0.004], 0.0032, 0.0007); }
    f.st([-0.08, 0.5], [0.08, 0.5], 0.006, 0.004);   // the girdle
  } else if (dress === 'tunic' || dress === 'short') {
    f.poly([[-0.07, 0.6], [-0.095, 0.42], [-0.105, 0.31], [0.105, 0.31], [0.1, 0.44], [0.075, 0.6]], Z.body - 0.006, 0.03);
    f.ell([0.0, 0.46], [0.09, 0.15, Z.body], 0.04);
    const ft = 0.012 * dv;
    f.cap([-0.03, 0.33], [-0.035 - ft, 0.04], 0.03, 0.022, Z.legF);   // the far leg
    f.cap([0.05, 0.33], [0.085 + ft, 0.04], 0.032, 0.024, Z.body - 0.01);
    if (dress === 'tunic') { f.st([-0.03, 0.3], [-0.035, 0.08], 0.003, -0.0025); f.st([0.07, 0.3], [0.09, 0.08], 0.003, -0.0025); }   // the trousers' folds
    f.st([-0.1, 0.32], [0.1, 0.32], 0.004, 0.003);   // the hem
    f.st([-0.09, 0.52], [0.09, 0.52], 0.007, 0.004);   // the belt
    for (let i = 0; i < 4; i++) f.st([-0.07 + i * 0.045, 0.5], [-0.085 + i * 0.055, 0.33], 0.003, -0.0025);
    if (kandys) { f.poly([[-0.075, 0.68], [-0.15, 0.28], [-0.1, 0.27], [-0.045, 0.6]], Z.body - 0.012, 0.016); for (let i = 0; i < 3; i++) f.st([-0.08 - i * 0.016, 0.64], [-0.115 - i * 0.008, 0.31], 0.003, -0.003); }
    // the short sword (akinakes) at the hip, its scabbard's chape
    f.cap([0.06, 0.51], [0.135, 0.41], 0.012, 0.009, Z.near); f.ell([0.14, 0.4], [0.014, 0.012, Z.near]);
  } else if (dress === 'long') {
    f.poly([[-0.075, 0.55], [-0.09, 0.3], [-0.1, 0.035], [0.125, 0.035], [0.1, 0.3], [0.08, 0.55]], 0.07, 0.03);
    f.ell([0.0, 0.3], [0.095, 0.24, Z.body - 0.004], 0.04);
    for (let i = 0; i < 5; i++) f.line([[-0.05 + i * 0.03, 0.5], [-0.07 + i * 0.045, 0.25], [-0.08 + i * 0.05, 0.06]], 0.0035, -0.003);
    for (let x = -0.09; x < 0.12; x += 0.014) f.st([x, 0.07], [x, 0.04], 0.002, 0.0025);   // the fringe
    f.st([-0.1, 0.075], [0.12, 0.075], 0.003, -0.003);
  } else if (dress === 'dhoti') {
    f.poly([[-0.07, 0.5], [-0.09, 0.3], [0.1, 0.3], [0.08, 0.5]], Z.body - 0.008, 0.025);
    f.cap([-0.03, 0.31], [-0.03, 0.04], 0.026, 0.02, Z.legF); f.cap([0.05, 0.31], [0.085, 0.04], 0.028, 0.022, Z.body - 0.012);
    f.st([-0.08, 0.48], [0.08, 0.48], 0.006, 0.004); for (let i = 0; i < 3; i++) f.st([-0.05 + i * 0.05, 0.47], [-0.06 + i * 0.06, 0.32], 0.003, -0.003);
  }
  // shoes: the near one higher; the strap over the instep, the buttons
  f.ell([0.112 + 0.01 * dv, 0.022], [0.058, 0.022, Z.body - 0.02], 0.006);
  f.ell([-0.012, 0.02], [0.05, 0.02, Z.far], 0.006);
  for (let i = 0; i < 3; i++) f.stM([0.075 + i * 0.016 + 0.01 * dv, 0.044 - i * 0.006], [0.095 + i * 0.016 + 0.01 * dv, 0.008], 0.0012, -0.0009);
  f.stM([0.056 + 0.01 * dv, 0.006], [0.17 + 0.01 * dv, 0.006], 0.0016, 0.0007); f.stM([-0.02, 0.035], [0.005, 0.005], 0.0012, -0.0009);
  // ---- torso, neck, head
  // the torso a flat plane, the shoulder the highest point (the scans), the neck under the beard and the hair
  // (pass 5b: no separate shoulder disc: it read as a ring on the chest; the shoulder rises in the arm's own mass)
  f.ell([-0.004, 0.585], [0.082, 0.122, Z.body + 0.002], 0.04);   // blended into the dress below (no ring in raking light)
  f.polyM([[-0.036, 0.66], [0.026, 0.66], [0.034, 0.705], [0.02, 0.75], [-0.03, 0.76], [-0.04, 0.72]], 0.0098, 0.01);   // pass 5c: up under the head's beard and hair (no gap between them)
  // the head (the guard fragment's scan, see head()); the headgear over it
  const beard = hat !== 'curly' && dress !== 'dhoti';
  const hs = strHash(JSON.stringify(o));
  profileHead(f, { crown: hat === 'fluted' ? 'fluted' : hat === 'cap' ? 'cap' : (hat === 'bare' || hat === 'fillet') ? 'band' : 'none',
    hair: hat !== 'curly' && hat !== 'hood', beard, ear: hat !== 'hood', earFront: hat !== 'fluted' && hat !== 'cap', seed: hs % 100000, wear: 0.3 + ((hs >>> 17) % 100) / 300 });
  if (hat === 'fluted' || hat === 'cap' || hat === 'fillet' || hat === 'bare') { /* in the head */ }
  else if (hat === 'phryg') { f.polyM([[-0.07, 0.74], [-0.07, 0.86], [0.0, 0.908], [0.07, 0.902], [0.094, 0.872], [0.06, 0.852], [0.072, 0.83]], 0.0185, 0.012); f.lineM([[-0.06, 0.84], [0.06, 0.85]], 0.0016, -0.001); for (let i = 0; i < 3; i++) f.lineM([[-0.04 + i * 0.03, 0.85], [0.0 + i * 0.03, 0.9]], 0.0012, -0.0008); }
  else if (hat === 'tassel') {
    // the tall wrapped cap (cm-relief): bands round it leaning back to a blunt tip, the strap down the cheek
    f.polyM([[-0.06, 0.826], [0.07, 0.83], [0.068, 0.875], [0.052, 0.925], [0.018, 0.96], [-0.03, 0.974], [-0.075, 0.964],
      [-0.11, 0.938], [-0.128, 0.9], [-0.106, 0.892], [-0.078, 0.878], [-0.062, 0.852]], 0.019, 0.012);
    for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; f.stM([-0.064 - 0.05 * t, 0.842 + 0.07 * t], [0.066 - 0.05 * t, 0.85 + 0.1 * t], 0.004, -0.0012); }
    f.stM([0.035, 0.818], [0.032, 0.775], 0.0022, 0.0009);   // pass 5c: down the cheek in front of the ear
  } else if (hat === 'turban') { f.ellM([0.004, 0.88], [0.07, 0.06], 0.019, 0.014); for (let i = 0; i < 4; i++) f.stM([-0.064, 0.845 + i * 0.022], [0.07, 0.855 + i * 0.02], 0.002, -0.0011); }
  else if (hat === 'pointed') { f.polyM([[-0.068, 0.82], [0.075, 0.828], [0.016, 0.98], [-0.014, 0.98]], 0.0185, 0.012); f.stM([-0.066, 0.83], [0.074, 0.836], 0.0035, 0.001); }
  else if (hat === 'hood') { f.polyM([[-0.07, 0.7], [-0.072, 0.87], [0.0, 0.906], [0.066, 0.872], [0.07, 0.81], [0.046, 0.8], [0.03, 0.74], [0.034, 0.68]], 0.0182, 0.014); f.stM([-0.06, 0.84], [0.05, 0.852], 0.0018, -0.001); f.stM([0.036, 0.72], [0.058, 0.8], 0.0018, -0.001); }
  else if (hat === 'curly') { f.ellM([0.01, 0.83], [0.066, 0.056], 0.0185, 0.014); curls(f, -0.056, 0.076, 0.776, 0.884, 0.006, (x, y) => ((x - 0.01) / 0.066) ** 2 + ((y - 0.83) / 0.056) ** 2 < 0.92); }
  // ---- arms and what they hold
  // the fist closed round a shaft (the panel scan: four finger bands across it, 0.06 H tall, the thumb laid over the top)
  const fist = (c, rz = Z.hand) => {
    f.poly([[c[0] - 0.022, c[1] - 0.024], [c[0] + 0.016, c[1] - 0.028], [c[0] + 0.024, c[1] - 0.016], [c[0] + 0.024, c[1] + 0.018], [c[0] + 0.012, c[1] + 0.028], [c[0] - 0.02, c[1] + 0.026]], rz, 0.008, 0.003);
    for (let i = 0; i < 3; i++) f.stM([c[0] - 0.006, c[1] - 0.014 + i * 0.012], [c[0] + 0.024, c[1] - 0.013 + i * 0.012], 0.0011, -0.0011);
    for (let i = 0; i < 4; i++) f.ring([c[0] + 0.018, c[1] - 0.019 + i * 0.012], 0, 0.004, 0.0012);   // the knuckles
    f.stM([c[0] - 0.02, c[1] + 0.02], [c[0] + 0.014, c[1] + 0.026], 0.0045, 0.0008); f.stM([c[0] - 0.02, c[1] + 0.014], [c[0] + 0.012, c[1] + 0.019], 0.0009, -0.0009);
  };
  // the open hand (pass 5b, cm-relief: the hand as long as the face, 0.085 m wrist to fingertip, palm up and level,
  // the four fingers seen edge on, one over the other, straight and lifting a little at the tips, the thumb raised
  // apart at the back of the palm, the wrist a crease): c is the wrist; what it holds sits on the fingers
  const openHand = (c, up = false) => {
    const [x, y] = c, lift = up ? 0.01 : 0.002;
    f.cap([x - 0.012, y], [x + 0.012, y - 0.001], 0.0125, 0.0115, Z.hand - 0.006, 0.003);   // the wrist and heel of the hand
    f.poly([[x + 0.004, y - 0.011], [x + 0.05, y - 0.01], [x + 0.08, y - 0.006 + lift * 0.5], [x + 0.088, y - 0.001 + lift], [x + 0.085, y + 0.004 + lift],
      [x + 0.05, y + 0.005], [x + 0.02, y + 0.009], [x + 0.004, y + 0.011]], Z.hand - 0.004, 0.006, 0.002);
    // the fingers' partings, running out along the hand from the knuckles, and the knuckles' crease
    for (let i = 0; i < 3; i++) f.stM([x + 0.04, y - 0.0065 + i * 0.0042], [x + 0.084, y - 0.004 + i * 0.0035 + lift], 0.0011, -0.0011);
    f.stM([x + 0.04, y - 0.009], [x + 0.038, y + 0.005], 0.0013, -0.0009);
    f.stM([x - 0.003, y - 0.012], [x - 0.004, y + 0.011], 0.0012, -0.0008);   // the wrist's crease
    // the thumb raised at the back of the palm, its tip free
    f.cap([x + 0.012, y + 0.008], [x + 0.03, y + 0.024], 0.0065, 0.005, Z.hand - 0.002, 0.002);
    f.stM([x + 0.026, y + 0.017], [x + 0.031, y + 0.024], 0.0011, -0.0008);   // the nail
  };
  // the sleeve's rows of folds, on the coats and tunics (the Persian court robe's upper arm is smooth: the guard scan) (cm-relief, the scans: across the arm every ~0.012 m, each fold a curve sagging toward
  // the hand, cut as a step: a sharp groove on the shoulder side, a rounded ridge on the hand side)
  const armFolds = (a, b, r0, r1, sp = 0.012) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, n = Math.max(2, Math.round(L / sp));
    for (let i = 1; i < n; i++) {
      const t = i / n, cx = a[0] + dx * t, cy = a[1] + dy * t, r = (r0 + (r1 - r0) * t) * 0.92, sag = r * 0.45;
      const P = (s, o = 0) => [cx + nx * r * s + ux * (sag * (1 - s * s) + o), cy + ny * r * s + uy * (sag * (1 - s * s) + o)];
      f.lineM([P(-1), P(-0.5), P(0), P(0.5), P(1)], 0.0016, -0.0013);
      f.lineM([P(-0.9, 0.003), P(-0.45, 0.003), P(0, 0.003), P(0.45, 0.003), P(0.9, 0.003)], 0.0032, 0.0007);
    }
  };
  // the near arm: the upper arm with the shoulder's rise (the scans: the shoulder the relief's highest point), the
  // forearm; both in their sleeve's folds
  const upper = (to) => { f.cap([-0.008, 0.69], to, 0.038, 0.029, Z.near); f.ellM([-0.012, 0.672], [0.042, 0.036], zm(Z.near) + 0.0006, 0.03, 0.006); if (dress !== 'robe') armFolds([-0.004, 0.7], to, 0.037, 0.029, 0.0125); };
  // the forearm bare or in a tight cuff (cm-relief: smooth from the elbow to the wrist); the Persian robe's wide
  // sleeve hangs from it (its own folds, below)
  const fore = (a, b) => { f.cap(a, b, 0.024, 0.018, Z.near + 0.004); f.stM([b[0] - (b[0] - a[0]) * 0.12, b[1] - (b[1] - a[1]) * 0.12 - 0.018], [b[0] - (b[0] - a[0]) * 0.12, b[1] - (b[1] - a[1]) * 0.12 + 0.018], 0.0016, -0.0012); };
  if (hold === 'spear') {
    const lo = 0.47 + (v ? 0.035 : 0);
    upper([0.05, 0.575]); fore([0.05, 0.575], [0.122, 0.615]); fist([0.137, 0.62]);
    f.cap([0.02, 0.56], [0.118, lo], 0.022, 0.019, Z.body + 0.006); fist([0.137, lo], Z.hand - 0.004);
    f.cap([0.137, 0.035], [0.137, 0.885], 0.011, 0.011, Z.hand - 0.006, 0.004);
    f.poly([[0.124, 0.884], [0.15, 0.884], [0.146, 0.915], [0.137, 0.958], [0.128, 0.915]], Z.hand - 0.008, 0.006, 0.004); f.st([0.137, 0.888], [0.137, 0.95], 0.0018, 0.002);
    f.ell([0.137, 0.035], [0.019, 0.021, Z.hand - 0.004], 0.004);   // the apple at the butt
  } else if (hold === 'bowl') {
    // pass 5b (cm-relief): the forearm level, the hand open under the bowl, the bowl standing on the fingers: a wide
    // shallow bowl, an upright lip band a third of its height, the body rounding in to a low ring foot
    upper([0.04, 0.565]); fore([0.04, 0.565], [0.1, 0.618]); openHand([0.104, 0.62], true);
    const cx = 0.16, yf = 0.623, yt = yf + 0.06, yb = yf + 0.044, bw = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; bw.push([cx + Math.cos(a) * 0.06, yb + 0.001 - Math.sin(a) * 0.033]); }
    f.poly([[cx - 0.066, yt], [cx - 0.064, yb], ...bw.reverse(), [cx + 0.064, yb], [cx + 0.066, yt]], Z.top, 0.006, 0.002);
    f.stM([cx - 0.064, yb], [cx + 0.064, yb], 0.0019, -0.0014);   // the lip band's lower edge
    f.stM([cx - 0.065, yt - 0.0015], [cx + 0.065, yt - 0.0015], 0.0012, -0.0007);   // the rim
    f.poly([[cx - 0.017, yf + 0.012], [cx + 0.017, yf + 0.012], [cx + 0.02, yf], [cx - 0.02, yf]], Z.top - 0.002, 0.004, 0.002);   // the foot
  } else if (hold === 'jar' || hold === 'amphora') {
    const tall = hold === 'amphora' ? 0.05 : 0;
    upper([0.05, 0.57]); fore([0.05, 0.57], [0.12, 0.54]); openHand([0.12, 0.53], true);
    const cx = 0.158, y0 = 0.53 - tall * 0.4, Ht = 0.19 + tall * 1.2;
    // radius along the height: the foot, the swelling belly, the shoulder, the narrow neck, the flared lip
    const R = (t) => t < 0.06 ? 0.018 : t < 0.12 ? 0.012 + (t - 0.06) * 0.3 : t < 0.62 ? 0.03 + 0.016 * Math.sin((t - 0.12) / 0.5 * Math.PI * 0.85) : t < 0.8 ? 0.04 - (t - 0.62) * 0.15 : t < 0.94 ? 0.013 : 0.013 + (t - 0.94) * 0.12;
    const prof = []; for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push([cx + R(t), y0 + t * Ht]); } for (let i = 20; i >= 0; i--) { const t = i / 20; prof.push([cx - R(t), y0 + t * Ht]); }
    f.poly(prof, Z.top, 0.006, 0.002);
    for (const sd of [-1, 1]) {   // the loop handles from the neck out over the shoulder
      const pts = [[cx + sd * 0.012, y0 + Ht * 0.88], [cx + sd * 0.036, y0 + Ht * 0.92], [cx + sd * 0.056, y0 + Ht * 0.82], [cx + sd * 0.05, y0 + Ht * 0.66], [cx + sd * 0.036, y0 + Ht * 0.6]];
      for (let i = 1; i < pts.length; i++) f.cap(pts[i - 1], pts[i], 0.0045, 0.0045, Z.top - 0.006, 0.002);
    }
    f.stM([cx - 0.04, y0 + Ht * 0.62], [cx + 0.04, y0 + Ht * 0.62], 0.0018, 0.0009);   // the shoulder's moulding
    for (let i = -3; i <= 3; i++) f.stM([cx + i * 0.0085, y0 + Ht * 0.16], [cx + i * 0.011, y0 + Ht * 0.58], 0.0016, -0.0011);   // the fluting (cm-relief)
  } else if (hold === 'cloth') {
    // pass 5b: folded garments laid over the level forearm (cm-04, the Ionians' and Lydians' cloth), the open hand
    // showing beyond them; the cloth soft: a rounded roll over the arm, the two ends falling in front in three broad
    // folds that swing out to a curved hem with a fringe
    upper([0.045, 0.565]); fore([0.045, 0.565], [0.115, 0.585]); openHand([0.118, 0.586], false);
    f.poly([[0.058, 0.6], [0.08, 0.612], [0.105, 0.614], [0.122, 0.606], [0.124, 0.586], [0.104, 0.575], [0.06, 0.576]], Z.top - 0.003, 0.008, 0.003);
    const hem = []; for (let i = 0; i <= 8; i++) { const t = i / 8; hem.push([0.128 - t * 0.07, 0.468 + Math.sin(t * Math.PI) * 0.014 + t * 0.022]); }
    f.poly([[0.062, 0.582], [0.12, 0.584], [0.128, 0.56], [0.132, 0.5], ...hem, [0.056, 0.52], [0.058, 0.56]], Z.top - 0.006, 0.01, 0.003);
    for (let i = 0; i < 3; i++) { const x = 0.074 + i * 0.019; f.lineM([[x, 0.574], [x + 0.002, 0.53], [x + 0.006, 0.49 + i * 0.004]], 0.0036, -0.0017); }
    f.stM([0.062, 0.584], [0.122, 0.588], 0.0018, -0.0011);   // the roll's edge over the arm
    f.lineM(hem.map(([x, y]) => [x, y + 0.006]), 0.0016, -0.0008);
    for (let i = 0; i <= 14; i++) { const [x, y] = hem[Math.min(8, Math.round(i * 8 / 14))]; f.stM([x, y + 0.004], [x + 0.0005, y - 0.007], 0.0009, -0.0007); }   // the fringe
  } else if (hold === 'bow') {
    upper([0.05, 0.57]); fore([0.05, 0.57], [0.13, 0.55]); fist([0.15, 0.55]);
    f.cap([0.165, 0.38], [0.2, 0.47], 0.008, 0.008, Z.hand - 0.01); f.cap([0.2, 0.47], [0.2, 0.62], 0.008, 0.008, Z.hand - 0.01); f.cap([0.2, 0.62], [0.165, 0.72], 0.008, 0.008, Z.hand - 0.01);
    f.st([0.165, 0.38], [0.165, 0.72], 0.0015, 0.002);
  } else if (hold === 'tusk') {
    upper([0.05, 0.58]); fore([0.05, 0.58], [0.12, 0.62]); fist([0.13, 0.625]);
    f.cap([0.08, 0.6], [0.25, 0.665], 0.022, 0.016, Z.top); f.cap([0.25, 0.665], [0.33, 0.74], 0.016, 0.008, Z.top);
  } else if (hold === 'cub') {
    upper([0.05, 0.58]); fore([0.05, 0.58], [0.12, 0.6]);
    f.ell([0.16, 0.63], [0.075, 0.042, Z.top]); f.ell([0.225, 0.665], [0.03, 0.026, Z.top]); f.cap([0.11, 0.62], [0.1, 0.56], 0.01, 0.007, Z.top - 0.01);
  } else if (hold === 'yoke') {
    upper([0.04, 0.6]); fore([0.04, 0.6], [0.06, 0.72]);
    f.cap([-0.12, 0.745], [0.2, 0.745], 0.009, 0.009, Z.hand);
    for (const x of [-0.12, 0.2]) { f.st([x, 0.74], [x, 0.52], 0.0018, 0.0025); f.poly([[x - 0.05, 0.52], [x + 0.05, 0.52], [x + 0.032, 0.44], [x - 0.032, 0.44]], Z.hand - 0.006, 0.012); for (let i = 0; i < 3; i++) f.st([x - 0.045, 0.505 - i * 0.022], [x + 0.045, 0.505 - i * 0.022], 0.0018, -0.0025); }
  } else if (hold === 'flower') {
    upper([0.05, 0.58]); fore([0.05, 0.58], [0.11, 0.6]); fist([0.122, 0.6]);
    f.cap([0.124, 0.62], [0.132, 0.735], 0.005, 0.005, Z.hand - 0.006); f.ell([0.133, 0.75], [0.013, 0.02, Z.hand - 0.004], 0.004);
    f.st([0.126, 0.74], [0.133, 0.765], 0.0015, -0.002); f.st([0.14, 0.74], [0.133, 0.765], 0.0015, -0.002);
  } else if (lead) {
    upper([0.06, 0.6]); fore([0.06, 0.6], [0.14, 0.66]); openHand([0.145, 0.66]);   // the usher's near hand raised, the staff of office
  } else if (back) {
    upper([0.06, 0.62]); f.cap([0.06, 0.62], [0.2, 0.69], 0.024, 0.02, Z.near + 0.004); openHand([0.2, 0.69]);
  } else {
    upper([0.03, 0.52]); fore([0.03, 0.52], [0.05, 0.44]); fist([0.055, 0.42], Z.near + 0.008);   // the near arm down at the side
  }
  if (lead) { f.cap([-0.02, 0.68], [-0.1, 0.56], 0.024, 0.02, Z.body - 0.004); f.cap([-0.1, 0.56], [-0.16, 0.57], 0.02, 0.016, Z.body - 0.002); f.ell([-0.175, 0.57], [0.02, 0.022, Z.body], 0.005); }
  // the guards' gear: the Persian's quiver on the back and the bow over the shoulder; the Median's gorytos at the hip
  if (quiver) {
    // pass 5c: the quiver's top and the bow's strap start below the hair bunch and the beard (the head study: the strap
    // runs out from under the beard), so no line crosses the curls
    f.cap([-0.058, 0.712], [-0.095, 0.44], 0.026, 0.022, Z.body - 0.006); f.st([-0.072, 0.7], [-0.108, 0.46], 0.002, -0.003);
    f.cap([0.034, 0.686], [-0.05, 0.645], 0.007, 0.007, Z.near - 0.004); f.cap([-0.05, 0.645], [-0.088, 0.55], 0.007, 0.007, Z.near - 0.006); f.cap([-0.088, 0.55], [-0.082, 0.42], 0.007, 0.007, Z.near - 0.008);
    f.st([0.034, 0.686], [-0.05, 0.645], 0.0015, 0.0025); f.st([-0.05, 0.645], [-0.082, 0.42], 0.0015, 0.0025);
  }
  if (gorytos) {
    const g = [[-0.115, 0.47], [0.02, 0.5], [0.16, 0.45], [0.2, 0.34], [0.165, 0.22], [0.06, 0.235], [-0.07, 0.31], [-0.13, 0.39]];
    f.poly(g, Z.near - 0.002, 0.022, 0.006);
    const cx = 0.03, cy = 0.36; f.line([...g, g[0]].map(([x, y]) => [cx + (x - cx) * 0.86, cy + (y - cy) * 0.82]), 0.003, -0.0035);
    f.ell([0.08, 0.43], [0.018, 0.014, Z.near + 0.004], 0.004); f.st([0.02, 0.5], [0.02, 0.58], 0.004, 0.003);
    for (let i = 0; i < 3; i++) f.st([0.12 + i * 0.012, 0.28], [0.14 + i * 0.012, 0.21], 0.0018, 0.002);   // the tassels
  }
  if (shield) {
    f.poly([[0.08, 0.2], [0.04, 0.4], [0.06, 0.62], [0.16, 0.66], [0.24, 0.6], [0.25, 0.4], [0.2, 0.22], [0.14, 0.18]], Z.top, 0.03, 0.006);
    f.line([[0.08, 0.21], [0.05, 0.4], [0.07, 0.6], [0.16, 0.64], [0.235, 0.59], [0.24, 0.4], [0.2, 0.23], [0.14, 0.2], [0.08, 0.21]], 0.003, -0.003);
  }
  return { L: f.L, S: f.S, box: [-0.2, -0.01, 0.36, 0.985], head: HEAD_BOX };
}

// a beast walking toward +x (the atlas' beast(), at its scale s 1): 'horse', 'bull', 'zebu', 'ram', 'camel', 'dromedary'
export function beastSolids(kind) {
  const f = mk();
  const big = { ram: 0.72 }[kind] || 1;
  const camel = kind === 'camel' || kind === 'dromedary';
  const bh = (camel ? 0.5 : 0.36) * big, bw = (kind === 'horse' || camel ? 0.25 : 0.23) * big;
  if (kind === 'horse') {
    // the horse as the reliefs draw it: one outline for the body, the arched neck and the head (crest, poll, the
    // straight face, the muzzle; chest, belly, buttock), rounded within; the forelock tied in a tuft, the tail knotted
    f.poly([[-0.27, 0.47], [-0.24, 0.52], [-0.05, 0.5], [0.12, 0.53], [0.2, 0.63], [0.265, 0.72], [0.31, 0.715], [0.38, 0.6], [0.405, 0.56], [0.37, 0.53], [0.3, 0.585], [0.255, 0.6], [0.205, 0.49], [0.2, 0.42], [0.13, 0.33], [-0.05, 0.315], [-0.17, 0.335], [-0.26, 0.4]], 0.098, 0.034);
    f.ell([0.2, 0.45], [0.06, 0.07, 0.104]); f.ell([-0.19, 0.44], [0.075, 0.08, 0.104]);   // the chest and the haunch, fuller
    f.ell([0.28, 0.725], [0.012, 0.016, 0.106], 0.004); f.cap([0.27, 0.72], [0.262, 0.76], 0.009, 0.005, 0.104);   // the forelock, the ear
    f.cap([-0.27, 0.47], [-0.3, 0.38], 0.018, 0.022, 0.07); f.ell([-0.3, 0.37], [0.02, 0.016, 0.074]); f.cap([-0.3, 0.36], [-0.29, 0.26], 0.016, 0.01, 0.07);   // the tail
  } else f.ell([0, bh + 0.05], [bw, 0.12 * big, 0.1]);
  // the muscles as separate planes with crisp borders (the lion-bull and the delegations' beasts): the shoulder and
  // the forearm, the haunch and the thigh, each 1-2 mm over the body, the border cut
  const sx = kind === 'horse' ? 0.19 : 0.14 * big, hx0 = kind === 'horse' ? -0.18 : -0.15 * big, by0 = kind === 'horse' ? 0.44 : bh + 0.04;
  f.ellM([sx, by0 + 0.01], [0.072 * big, 0.085 * big], 0.0218, 0.006);
  f.ellM([hx0, by0 + 0.01], [0.08 * big, 0.095 * big], 0.0218, 0.006);
  f.lineM([[sx - 0.06 * big, by0 + 0.07 * big], [sx - 0.075 * big, by0 - 0.02], [sx - 0.04 * big, by0 - 0.08 * big]], 0.0014, -0.001);
  f.lineM([[hx0 + 0.07 * big, by0 + 0.08 * big], [hx0 + 0.085 * big, by0], [hx0 + 0.05 * big, by0 - 0.085 * big]], 0.0014, -0.001);
  f.lineM([[sx - 0.05 * big, by0 - 0.07 * big], [hx0 + 0.04 * big, by0 - 0.08 * big]], 0.0012, -0.0008);   // the belly line
  // legs: the far pair lower, the near pair proud; hocks and hooves
  for (const [lx, w, near] of [[-0.17, 0.034, 0], [-0.12, 0.03, 1], [0.13, 0.034, 0], [0.18, 0.03, 1]]) {
    const x = lx * big, h = near ? 0.088 : 0.05;
    f.cap([x, bh + 0.02], [x + (lx < 0 ? -0.012 : 0.006), bh * 0.45], w * 0.7, w * 0.45, h);
    f.cap([x + (lx < 0 ? -0.012 : 0.006), bh * 0.45], [x, 0.03], w * 0.42, w * 0.38, h);
    f.ell([x + 0.008, 0.018], [w * 0.5, 0.018, h - 0.004], 0.004);
    f.ellM([x + (lx < 0 ? -0.012 : 0.006), bh * 0.45], [w * 0.5, w * 0.6], zm(h) + 0.0008, 0.004);   // the knee / hock, knobbed
    f.stM([x - w * 0.4, 0.034], [x + w * 0.55, 0.034], 0.0012, -0.0009);   // the hoof's crown
  }
  if (camel) {
    f.ell([-0.03, bh + 0.17], [0.08, 0.085, 0.098]); if (kind === 'camel') f.ell([0.09, bh + 0.16], [0.07, 0.075, 0.098]);
    f.cap([0.2, bh + 0.06], [0.34, bh + 0.27], 0.04, 0.028, 0.098); f.ell([0.38, bh + 0.29], [0.06, 0.033, 0.1]);
    f.st([0.4, bh + 0.295], [0.43, bh + 0.29], 0.0018, -0.002);
  } else {
    const hx = 0.32 * big, hy = bh + 0.24 * big, horse = kind === 'horse';
    if (!horse) f.cap([0.17 * big, bh + 0.08], [0.28 * big, bh + 0.22 * big], 0.06 * big, 0.04 * big, 0.098);
    if (!horse) f.cap([hx - 0.03, hy + 0.025], [hx + 0.06 * big, hy - 0.035 * big], 0.032 * big, 0.022 * big, 0.104);
    f.ell(horse ? [0.318, 0.672] : [hx - 0.004, hy + 0.012], [0.007, 0.005, 0.108], 0.003);   // the eye
    if (horse) {
      for (let i = 0; i < 12; i++) { const t = i / 11, x = 0.19 + t * 0.09, y = 0.55 + t * 0.15; f.stM([x, y], [x - 0.022, y + 0.008], 0.004, 0.0012); f.stM([x - 0.006, y - 0.003], [x - 0.024, y + 0.003], 0.0008, -0.0008); }   // the mane cut in tufts
      f.ring([0.318, 0.672], 0.008, 0.0013, -0.001); f.stM([0.29, 0.62], [0.36, 0.585], 0.0015, -0.001);   // the eye's ring, the cheek's edge
      f.st([0.25, bh + 0.2], [0.33, bh + 0.15], 0.002, -0.003); f.cap([hx - 0.01, hy + 0.04], [hx - 0.02, hy + 0.07], 0.008, 0.004, 0.1);   // a bridle strap, the ear
    } else if (kind === 'ram') {
      f.ring([hx - 0.02, hy + 0.03], 0.03, 0.008, 0.008); f.ring([hx - 0.02, hy + 0.03], 0.016, 0.005, 0.006);
      for (let y = bh - 0.035; y < bh + 0.13; y += 0.019) for (let x = -0.2 + ((y * 97) % 1 > 0.5 ? 0.009 : 0); x < 0.2; x += 0.019) if (((x) / 0.165) ** 2 + ((y - bh - 0.036) / 0.086) ** 2 < 0.95) f.curl([x, y], 0.0075, x > 0 ? 1 : -1);   // the fleece in rows of curls
    } else {
      f.cap([hx - 0.03, hy + 0.04], [hx - 0.05, hy + 0.09], 0.01, 0.006, 0.1); f.cap([hx - 0.05, hy + 0.09], [hx - 0.02, hy + 0.12], 0.006, 0.004, 0.1);   // the horn
      for (let i = 0; i < 5; i++) f.st([0.2 + i * 0.012, bh - 0.02 + i * 0.02], [0.23 + i * 0.012, bh - 0.04 + i * 0.02], 0.0025, -0.003);   // the dewlap's folds
      for (let i = 0; i < 9; i++) { const t = i / 8; f.curl([0.13 + t * 0.13, bh - 0.035 + t * 0.15], 0.0055, 1); f.curl([0.115 + t * 0.13, bh - 0.02 + t * 0.15], 0.0055, -1); }   // the rows of curls along the dewlap (lion-bull)
      f.ring([hx - 0.004, hy + 0.012], 0.009, 0.0014, -0.0011);   // the eye's ring
      if (kind === 'zebu') f.ell([0.12, bh + 0.17], [0.06, 0.06, 0.098]);
      f.cap([-0.22, bh + 0.08], [-0.27, bh - 0.12], 0.012, 0.008, 0.07); f.ell([-0.27, bh - 0.14], [0.015, 0.025, 0.07]);
    }
  }
  // the lead rope from the muzzle up to the hand of the man ahead
  const mx = camel ? 0.43 : 0.32 * big + 0.07, my = camel ? bh + 0.29 : bh + 0.2 * big;
  f.cap([mx, my], [mx + 0.12, my + 0.12], 0.005, 0.005, 0.1, 0.004);
  return { L: f.L, S: f.S, box: [-0.36, -0.01, 0.62, camel ? 0.9 : 0.75] };
}

export const SCULPTED_BEASTS = new Set(['horse', 'bull', 'zebu', 'ram', 'camel', 'dromedary']);
export const figKey = (p) => p.kind === 'b' ? `b:${p.k}:${p.s}` : `p:${p.s}:${JSON.stringify(p.o)}`;
