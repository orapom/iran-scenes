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

const Z = { far: 0.05, legF: 0.06, body: 0.085, near: 0.102, hand: 0.118, top: 0.122 };
function mk() {
  const L = [], S = [];
  const api = {
    L, S,
    // an ellipse (r = [rx, ry, h]), a capsule a..b (radii ra..rb), an outline: each raised h (see apadana-sculpt.js:
    // cut down to wf of h at the outline, rounded up over rd)
    ell: (c, r, k = 0.008, rd = null, wf) => (L.push({ t: 'ell', c: [c[0], c[1]], r: [r[0], r[1]], h: r[2], rd: rd ?? Math.min(r[0], r[1]) * 0.85, wf, k }), api),
    cap: (a, b, ra, rb, h, k = 0.008, wf) => (L.push({ t: 'cap', a: [a[0], a[1]], b: [b[0], b[1]], ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf, k }), api),
    poly: (pts, h, rr, k = 0.008, wf) => (L.push({ t: 'poly', poly: pts, h, rd: Math.max(0.022, rr * 1.5), wf, k }), api),
    // a stroke: a groove (h < 0) or ridge (h > 0) of half-width w along a..b, following the surface
    st: (a, b, w, h) => (S.push({ t: 'seg', a, b, w, h }), api),
    line: (pts, w, h) => { for (let i = 1; i < pts.length; i++) api.st(pts[i - 1], pts[i], w, h); return api; },
    ring: (c, R, w, h) => (S.push({ t: 'ring', c, R, w, h }), api),
    curl: (c, R) => { api.ring(c, R, R * 0.32, -0.0028); S.push({ t: 'ring', c, R: 0, w: R * 0.45, h: 0.0018 }); return api; },
  };
  return api;
}

// rows of snail curls over a box (x0..x1, y0..y1), staggered
function curls(f, x0, x1, y0, y1, R) {
  let row = 0;
  for (let y = y0 + R; y <= y1 - R * 0.6; y += R * 1.85, row++) for (let x = x0 + R + (row % 2) * R * 0.9; x <= x1 - R * 0.6; x += R * 1.9) f.curl([x, y], R);
}

export function personSolids(o) {
  const { hat = 'fluted', dress = 'robe', hold = 'none', kandys = false, back = false, lead = false, shield = false, v = 0 } = o;
  const quiver = o.quiver ?? (hold === 'spear' && hat === 'fluted' && dress === 'robe');
  const gorytos = o.gorytos ?? (hold === 'spear' && hat === 'cap');
  const f = mk(), dv = v ? 1 : 0;
  // ---- legs, dress
  if (dress === 'robe') {
    f.poly([[-0.07, 0.5], [-0.095, 0.3], [-0.13, 0.08], [-0.125, 0.035], [0.16, 0.035], [0.15, 0.1], [0.09, 0.32], [0.07, 0.5]], 0.07, 0.035);
    f.ell([0.0, 0.27], [0.1, 0.24, Z.body - 0.004]);
    // the gathered front: a cascade of stepped folds hanging from the belt, its zigzag edge
    f.poly([[0.045, 0.49], [0.11, 0.44], [0.088, 0.42], [0.13, 0.36], [0.104, 0.34], [0.145, 0.27], [0.118, 0.25], [0.155, 0.17], [0.128, 0.15], [0.162, 0.06], [0.06, 0.06], [0.03, 0.3]], Z.body + 0.004, 0.012, 0.004);
    for (let i = 0; i < 5; i++) f.st([0.062 + i * 0.012, 0.455 - i * 0.075], [0.105 + i * 0.012, 0.425 - i * 0.075], 0.003, -0.003);
    // the pleats: long sweeping folds fanning from the belt to the hem, and the falling folds on the sleeve behind
    for (let i = 0; i < 9; i++) { const t = i / 8; f.line([[-0.02 + t * 0.06, 0.48], [-0.06 + t * 0.12, 0.28], [-0.115 + t * 0.2, 0.06]], 0.0035, -0.0032); }
    f.poly([[-0.065, 0.66], [-0.17, 0.4], [-0.15, 0.32], [-0.02, 0.5]], Z.body - 0.01, 0.018);
    for (let i = 0; i < 5; i++) f.st([-0.07 - i * 0.012, 0.62 - i * 0.04], [-0.04 - i * 0.022, 0.5 - i * 0.03], 0.003, -0.003);
    f.st([-0.08, 0.5], [0.08, 0.5], 0.006, 0.004);   // the girdle
  } else if (dress === 'tunic' || dress === 'short') {
    f.poly([[-0.07, 0.6], [-0.095, 0.42], [-0.105, 0.31], [0.105, 0.31], [0.1, 0.44], [0.075, 0.6]], Z.body - 0.006, 0.03);
    f.ell([0.0, 0.46], [0.09, 0.15, Z.body]);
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
    f.ell([0.0, 0.3], [0.095, 0.24, Z.body - 0.004]);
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
  f.st([0.09, 0.04], [0.12, 0.005], 0.0025, -0.003); f.st([-0.02, 0.035], [0.005, 0.005], 0.0025, -0.003);
  // ---- torso, neck, head
  f.ell([0.0, 0.6], [0.082, 0.135, Z.body + 0.002]);
  f.cap([0.004, 0.69], [0.012, 0.77], 0.028, 0.026, Z.body + 0.006);
  // the head in profile (cm-relief, cm-03): the skull, the straight brow and long nose, full lips, the cheek rounded
  // down into the beard; the almond eye seen from the front in the profile face, its lids and the brow cut fine
  f.poly([[-0.03, 0.755], [-0.032, 0.83], [0.0, 0.852], [0.04, 0.848], [0.056, 0.832], [0.06, 0.82], [0.064, 0.812], [0.084, 0.79], [0.082, 0.785], [0.07, 0.786], [0.073, 0.779], [0.067, 0.775], [0.071, 0.768], [0.064, 0.762], [0.04, 0.752]], Z.near, 0.022, 0.006);
  f.poly([[0.034, 0.809], [0.047, 0.816], [0.06, 0.81], [0.047, 0.805]], Z.near + 0.003, 0.003, 0.003);
  f.st([0.058, 0.777], [0.07, 0.777], 0.0015, -0.002);
  f.line([[0.034, 0.811], [0.045, 0.817], [0.058, 0.812]], 0.0018, -0.0025); f.line([[0.036, 0.807], [0.046, 0.804], [0.056, 0.809]], 0.0018, -0.0025);
  f.st([0.03, 0.826], [0.064, 0.828], 0.003, 0.002);
  const beard = hat !== 'curly' && dress !== 'dhoti';
  if (beard) {
    // the beard: rows of snail curls below, fine waves over the cheek
    f.poly([[-0.004, 0.792], [0.058, 0.782], [0.072, 0.762], [0.07, 0.72], [0.056, 0.69], [0.0, 0.688], [-0.022, 0.73]], Z.near - 0.002, 0.014, 0.006);
    curls(f, -0.005, 0.068, 0.69, 0.752, 0.0062);
    for (let i = 0; i < 3; i++) f.st([0.0, 0.762 + i * 0.008], [0.055, 0.766 + i * 0.006], 0.0016, -0.0018);
    f.st([0.062, 0.79], [0.075, 0.784], 0.0015, -0.002);   // the moustache
  }
  if (hat !== 'curly') { f.ell([-0.045, 0.77], [0.042, 0.048, Z.near - 0.008]); curls(f, -0.085, -0.008, 0.728, 0.808, 0.0068); }
  f.ring([-0.004, 0.797], 0.011, 0.0025, -0.003);   // the ear
  // ---- headgear
  if (hat === 'fluted') {
    f.poly([[-0.045, 0.832], [0.063, 0.832], [0.073, 0.927], [-0.056, 0.927]], Z.near, 0.01);
    for (let i = 0; i < 9; i++) f.st([-0.04 + i * 0.0125, 0.842], [-0.05 + i * 0.0148, 0.922], 0.0028, -0.0032);
    f.st([-0.046, 0.838], [0.064, 0.838], 0.004, 0.003);
  } else if (hat === 'cap') {
    f.ell([0.002, 0.848], [0.064, 0.076, Z.near]); f.st([-0.06, 0.835], [0.062, 0.835], 0.005, 0.0035);
  } else if (hat === 'fillet') { f.ell([-0.04, 0.74], [0.046, 0.09, Z.near - 0.012]); f.st([-0.05, 0.832], [0.065, 0.838], 0.006, 0.004); curls(f, -0.08, 0.0, 0.67, 0.78, 0.007); }
  else if (hat === 'phryg') { f.poly([[-0.06, 0.74], [-0.062, 0.86], [0.0, 0.905], [0.07, 0.9], [0.09, 0.87], [0.05, 0.85], [0.058, 0.83]], Z.near - 0.004, 0.022); f.st([-0.05, 0.84], [0.05, 0.85], 0.003, -0.003); }
  else if (hat === 'tassel') {
    // the tall wrapped cap (cm-relief): bands round it, the tail hanging behind
    // the crown leans back and rounds over to a blunt tip behind; the bands run up the lean
    f.poly([[-0.052, 0.826], [0.062, 0.826], [0.06, 0.875], [0.046, 0.925], [0.016, 0.958], [-0.028, 0.972], [-0.07, 0.962],
      [-0.104, 0.936], [-0.122, 0.9], [-0.1, 0.892], [-0.072, 0.878], [-0.056, 0.852]], Z.near, 0.03);
    for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; f.st([-0.058 - 0.05 * t, 0.842 + 0.07 * t], [0.06 - 0.05 * t, 0.85 + 0.1 * t], 0.0056, -0.0035); }
    f.st([-0.05, 0.832], [0.06, 0.832], 0.0035, 0.0025);
    f.cap([0.0, 0.83], [0.008, 0.76], 0.0035, 0.003, Z.near - 0.006);   // the strap down the cheek
  } else if (hat === 'turban') {
    f.ell([0.0, 0.88], [0.064, 0.06, Z.near]);
    for (let i = 0; i < 4; i++) f.st([-0.06, 0.845 + i * 0.022], [0.06, 0.855 + i * 0.02], 0.0025, -0.003);
  } else if (hat === 'pointed') { f.poly([[-0.05, 0.82], [0.06, 0.82], [0.012, 0.975], [-0.014, 0.975]], Z.near - 0.004, 0.02); f.st([-0.05, 0.83], [0.06, 0.83], 0.004, 0.003); }
  else if (hat === 'hood') { f.poly([[-0.066, 0.7], [-0.066, 0.87], [0.0, 0.902], [0.062, 0.87], [0.066, 0.78], [0.04, 0.72], [0.034, 0.68]], Z.near - 0.006, 0.024); f.st([-0.06, 0.84], [0.05, 0.85], 0.003, -0.003); f.st([0.035, 0.72], [0.058, 0.79], 0.003, -0.003); }
  else if (hat === 'curly') { f.ell([0.01, 0.83], [0.062, 0.052, Z.near]); curls(f, -0.05, 0.07, 0.785, 0.875, 0.0068); }
  else if (hat === 'bare') f.st([-0.05, 0.832], [0.064, 0.838], 0.006, 0.004);
  // ---- arms and what they hold
  const fist = (c, rz = Z.hand) => { f.ell(c, [0.023, 0.028, rz], 0.006); for (let i = -1; i <= 2; i++) f.st([c[0] - 0.018, c[1] + i * 0.011 - 0.004], [c[0] + 0.02, c[1] + i * 0.011 - 0.002], 0.002, -0.0025); f.ell([c[0] - 0.014, c[1] + 0.02], [0.01, 0.008, rz - 0.004], 0.004); };
  const openHand = (c, up = false) => { f.poly([[c[0] - 0.02, c[1] - 0.01], [c[0] + 0.045, c[1] - 0.006], [c[0] + 0.05, c[1] + (up ? 0.012 : 0.002)], [c[0] - 0.02, c[1] + 0.012]], Z.hand - 0.004, 0.008, 0.005); for (let i = 0; i < 3; i++) f.st([c[0] + 0.012, c[1] - 0.003 + i * 0.005], [c[0] + 0.046, c[1] - 0.002 + i * 0.005], 0.0012, -0.002); };
  const upper = (to) => f.cap([0.0, 0.705], to, 0.031, 0.027, Z.near);
  const fore = (a, b) => f.cap(a, b, 0.026, 0.021, Z.near + 0.004);
  if (hold === 'spear') {
    const lo = 0.47 + (v ? 0.035 : 0);
    upper([0.05, 0.575]); fore([0.05, 0.575], [0.122, 0.615]); fist([0.137, 0.62]);
    f.cap([0.02, 0.56], [0.118, lo], 0.022, 0.019, Z.body + 0.006); fist([0.137, lo], Z.hand - 0.004);
    f.cap([0.137, 0.035], [0.137, 0.885], 0.011, 0.011, Z.hand - 0.006, 0.004);
    f.poly([[0.124, 0.884], [0.15, 0.884], [0.146, 0.915], [0.137, 0.958], [0.128, 0.915]], Z.hand - 0.008, 0.006, 0.004); f.st([0.137, 0.888], [0.137, 0.95], 0.0018, 0.002);
    f.ell([0.137, 0.035], [0.019, 0.021, Z.hand - 0.004], 0.004);   // the apple at the butt
  } else if (hold === 'bowl') {
    upper([0.05, 0.58]); fore([0.05, 0.58], [0.11, 0.6]); openHand([0.11, 0.6], true);
    f.poly([[0.1, 0.665], [0.225, 0.665], [0.215, 0.64], [0.19, 0.612], [0.135, 0.612], [0.11, 0.64]], Z.top, 0.01, 0.004); f.st([0.1, 0.655], [0.225, 0.655], 0.002, -0.003);
  } else if (hold === 'jar' || hold === 'amphora') {
    const tall = hold === 'amphora' ? 0.05 : 0;
    upper([0.05, 0.57]); fore([0.05, 0.57], [0.12, 0.54]); openHand([0.12, 0.53], true);
    f.ell([0.155, 0.6 - tall * 0.3], [0.042, 0.065 + tall * 0.6, Z.top], 0.006);
    f.cap([0.155, 0.66], [0.155, 0.71 + tall * 0.3], 0.014, 0.018, Z.top - 0.004, 0.005);
    for (const s of [-1, 1]) f.cap([0.155 + s * 0.022, 0.7 + tall * 0.2], [0.155 + s * 0.05, 0.63], 0.006, 0.006, Z.top - 0.01, 0.004);
    for (let i = 0; i < 7; i++) f.st([0.128 + i * 0.009, 0.565 - tall * 0.3], [0.13 + i * 0.008, 0.64], 0.0018, -0.0025);   // the fluting (cm-relief)
  } else if (hold === 'cloth') {
    upper([0.05, 0.57]); fore([0.05, 0.57], [0.125, 0.58]);
    f.poly([[0.075, 0.61], [0.215, 0.61], [0.22, 0.495], [0.075, 0.5]], Z.top - 0.006, 0.014, 0.005);
    for (let i = 0; i < 5; i++) f.st([0.078, 0.595 - i * 0.022], [0.215, 0.595 - i * 0.022], 0.002, -0.003);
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
    f.cap([-0.055, 0.76], [-0.095, 0.44], 0.026, 0.022, Z.body - 0.006); f.st([-0.07, 0.74], [-0.108, 0.46], 0.002, -0.003);
    f.cap([0.03, 0.725], [-0.05, 0.665], 0.007, 0.007, Z.near - 0.004); f.cap([-0.05, 0.665], [-0.088, 0.55], 0.007, 0.007, Z.near - 0.006); f.cap([-0.088, 0.55], [-0.082, 0.42], 0.007, 0.007, Z.near - 0.008);
    f.st([0.03, 0.725], [-0.082, 0.42], 0.0015, 0.0025);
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
  return { L: f.L, S: f.S, box: [-0.2, -0.01, 0.36, 0.985] };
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
  // legs: the far pair lower, the near pair proud; hocks and hooves
  for (const [lx, w, near] of [[-0.17, 0.034, 0], [-0.12, 0.03, 1], [0.13, 0.034, 0], [0.18, 0.03, 1]]) {
    const x = lx * big, h = near ? 0.088 : 0.05;
    f.cap([x, bh + 0.02], [x + (lx < 0 ? -0.012 : 0.006), bh * 0.45], w * 0.7, w * 0.45, h);
    f.cap([x + (lx < 0 ? -0.012 : 0.006), bh * 0.45], [x, 0.03], w * 0.42, w * 0.38, h);
    f.ell([x + 0.008, 0.018], [w * 0.5, 0.018, h - 0.004], 0.004);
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
      for (let i = 0; i < 8; i++) f.st([0.2 + i * 0.015, bh + 0.12 + i * 0.02], [0.17 + i * 0.015, bh + 0.14 + i * 0.02], 0.004, 0.004);   // the mane cut in tufts
      f.st([0.25, bh + 0.2], [0.33, bh + 0.15], 0.002, -0.003); f.cap([hx - 0.01, hy + 0.04], [hx - 0.02, hy + 0.07], 0.008, 0.004, 0.1);   // a bridle strap, the ear
    } else if (kind === 'ram') {
      f.ring([hx - 0.02, hy + 0.03], 0.03, 0.008, 0.008); f.ring([hx - 0.02, hy + 0.03], 0.016, 0.005, 0.006);
      for (let i = 0; i < 26; i++) f.curl([-0.15 + (i % 9) * 0.04 + (Math.floor(i / 9) % 2) * 0.02, bh + (Math.floor(i / 9) - 1) * 0.045 + 0.05], 0.011);   // the fleece
    } else {
      f.cap([hx - 0.03, hy + 0.04], [hx - 0.05, hy + 0.09], 0.01, 0.006, 0.1); f.cap([hx - 0.05, hy + 0.09], [hx - 0.02, hy + 0.12], 0.006, 0.004, 0.1);   // the horn
      for (let i = 0; i < 5; i++) f.st([0.2 + i * 0.012, bh - 0.02 + i * 0.02], [0.23 + i * 0.012, bh - 0.04 + i * 0.02], 0.0025, -0.003);   // the dewlap's folds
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
