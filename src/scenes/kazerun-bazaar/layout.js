// The plan of the bazaar: every lane, square and street, in metres (NOTES.md#plan). Written as [east, north] from the
// origin 29.6182 N, 51.6555 E as traced on the satellite image, and turned here into the scene's x = east, z = -north.
// `roof` is today's; the 1920s state (`old`) has vaults where vaults still stand and poles and mats elsewhere.
const P = (pts) => pts.map(([e, n]) => [e, -n]);

// the coppersmiths' square: middle, half sizes, long axis u (north-east), across v (south-east)
const uu = [0.76, 0.65], ul = Math.hypot(...uu), U = [uu[0] / ul, uu[1] / ul], V = [U[1], -U[0]];
export const SQ = { c: [62, -58], a: 14, b: 9, mouth: -4, east: 8 };
// The square is no true rectangle: on the satellite image its south-east side is shorter and swings outwards to the east. The mouth's wall
// (v = -9) stays as measured; the far side is drawn in and turned by what the image shows (about 2 m sure; the published area, 500 m2, is kept).
export const sq = (u, v) => { const k = Math.max(0, (v + 9) / 18), t = (u + 14) / 28; u += k * (-0.5 - 2.5 * t); v += k * (-0.8 + 2.3 * t); return [SQ.c[0] + U[0] * u + V[0] * v, -(SQ.c[1] + U[1] * u + V[1] * v)]; };   // -> scene [x, z]
const en = (u, v) => { const p = sq(u, v); return [p[0], -p[1]]; };

// The vaulted crossing (crossing.js) at the bend of the lane east of the square: five sides, clockwise from its near left corner, in its own
// frame (right, forward) as one comes in from the square. Its place is INFERRED.
export const XR = (() => {
  const c = [92.5, -76.5], from = [82, -70], l = Math.hypot(c[0] - from[0], c[1] - from[1]), f = [(c[0] - from[0]) / l, (c[1] - from[1]) / l], g = [f[1], -f[0]], way = ([r, k]) => [c[0] + g[0] * r + f[0] * k, c[1] + g[1] * r + f[1] * k];
  const turn = 0.89, e = [Math.cos(turn) * 2.3, Math.sin(turn) * 2.3], b = [-0.92, 2.9 - e[1]], q = [b[0] + e[0], 2.9], p = [b[0] - e[0], b[1] - e[1]];
  return { poly: [[-2.6, -3.2], p, q, [2.6, 2.9], [2.6, -3.2]], at: (v) => { const w = way(v); return [w[0], -w[1]]; }, way, into: way([0, -3.24]), on: way([b[0] - 0.04 * Math.sin(turn), b[1] + 0.04 * Math.cos(turn)]), w1: 3.9, w2: 3.9 };
})();

const M = SQ.mouth, E = SQ.east;
// id, points, clear width, roof: vault (whitewashed), vaultOld (bare plaster), shed (metal gable), boards (timber), open
export const LANES = [
  { id: 'now', pts: [[-62, 103], [128, 265.5]], w: 5.4, roof: 'shed', trades: ['grocer', 'clothes', 'shoes', 'cloth', 'spices', 'clothes'] },
  { id: 'now-north', pts: [[143, 284.5], [182, 320]], w: 4.8, roof: 'shed', trades: ['cloth', 'grocer', 'clothes'] },
  { id: 'middle', pts: [[-66, 92], [-22, 43]], w: 5, roof: 'shed', trades: ['gold', 'gold', 'clothes', 'gold', 'shoes'] },
  { id: 'main-1', pts: [[-82, 72], [-35, 34], [-10, 20], [2, 6]], w: 4.8, roof: 'shed', trades: ['shoes', 'clothes', 'cloth', 'shoes', 'spices'] },
  { id: 'main-2', pts: [[2, 6], [-1, -6], [5, -22]], w: 3.9, roof: 'vault', trades: ['shoes', 'clothes', 'cloth'] },
  { id: 'main-3', pts: [[5, -22], [41, -40.5]], w: 4.8, roof: 'shed', trades: ['cloth', 'spices', 'pots', 'clothes'] },
  { id: 'main-4', pts: [[41, -40.5], [47.5, -47], en(M, -9)], w: 4.2, roof: 'vaultOld', trades: ['pots', 'pots', 'spices'] },
  { id: 'west', pts: [[-113, 35], [-50, -22], [-40, -31]], w: 5, roof: 'shed', trades: ['clothes', 'cloth', 'shoes', 'grocer'] },
  { id: 'cross', pts: [[-57, -45.5], [-24, -28.5]], w: 7, roof: 'shed', trades: ['grocer', 'spices', 'grocer'] },
  { id: 'south', pts: [[-25, -32.5], [14, -77]], w: 4.4, roof: 'shed', trades: ['grocer', 'cloth', 'clothes', 'spices'] },
  { id: 'link', pts: [[-12.6, -45.5], [3.4, -24.4]], w: 3.6, roof: 'vaultOld', trades: ['felt', 'felt', 'cloth'] },
  { id: 'abafath', pts: [[68, -2], [61, -30]], w: 4.8, roof: 'shed', trades: ['pots', 'spices', 'cloth'] },
  { id: 'abafath-2', pts: [[61, -30], en(10.5, -13), en(10.5, -9)], w: 4, roof: 'vaultOld', trades: ['pots', 'pots'] },
  { id: 'east-1', pts: [en(E, 9), [82, -70], XR.into], w: XR.w1, roof: 'vaultOld', trades: ['spices', 'pots', 'cloth'] },
  { id: 'east-2', pts: [[114.5, -65.5], [136, -48]], w: 4, roof: 'boards', trades: ['cloth', 'clothes', 'shoes'] },
  { id: 'east-3', pts: [[136, -48], [158, -30]], w: 3.9, roof: 'vault', trades: ['clothes', 'shoes', 'cloth'] },
  // the Shah Hamzeh lane, from the square's south-east side to Hazrati Street (NOTES.md#hamzeh-lane): its line is read off the roofs of the satellite
  // image, the order of its roofs (vault, timber ceiling, gable, open) off four press photos of 2017-2022; the joint with the square is INFERRED
  { id: 'hamzeh-1', pts: [en(-6, 9), [68, -92], [76, -116], [88, -139]], w: 4.2, roof: 'vault', oldRoof: 'vaultHz', trades: ['spices', 'maleki', 'spices', 'pots', 'grocer', 'maleki'] },
  { id: 'hamzeh-2', pts: [[88, -139], [101, -157], [112, -170]], w: 4.4, roof: 'poles', oldRoof: 'vaultHz', trades: ['spices', 'maleki', 'cloth', 'maleki', 'spices'] },
  { id: 'hamzeh-3', pts: [[112, -170], [117.3, -181], [122, -188.5]], w: 4.4, roof: 'shed', trades: ['maleki', 'spices', 'maleki'] },
  // three roofed passages between the western and the main lane, read off the image (two long pale gables and one across); their ends are inferred to about 8 m
  { id: 'brothers-1', tan: true, pts: [[-60.1, -7.8], [-53, -1], [-34, 16], [-25.3, 24.4]], w: 4.4, roof: 'shed', trades: ['clothes', 'shoes', 'cloth'], now: true },
  { id: 'brothers-2', tan: true, pts: [[-46.3, -21], [-42, -17], [-16, 6], [-8.2, 13]], w: 3.8, roof: 'shed', trades: ['cloth', 'gold', 'clothes'], now: true },
  { id: 'brothers-3', tan: true, pts: [[-41, 6.4], [-32, -5]], w: 3.6, roof: 'shed', trades: ['shoes', 'cloth'], now: true },
  { id: 'berlian-passage', pts: [[-25.4, 130.4], [-21.7, 124.9], [-5, 107.7]], w: 3.6, roof: 'shed', trades: ['clothes', 'shoes', 'gold'], now: true },
  // corridors inside the two shopping complexes: only the outlines are known, their course is INFERRED (mall.js)
  { id: 'berlian-1', tan: true, pts: [[19.5, 172.8], [24.7, 166.7], [43.5, 143]], w: 3.6, roof: 'flat', trades: ['clothes', 'shoes', 'cloth', 'gold'], now: true },
  { id: 'berlian-2', tan: true, pts: [[36, 152.5], [15.5, 133]], w: 3.4, roof: 'flat', trades: ['clothes', 'cloth', 'shoes'], now: true },
  { id: 'zeytoun-1', tan: true, pts: [[4.5, 80.5], [13, 84], [35.5, 104]], w: 3.6, roof: 'flat', trades: ['clothes', 'shoes', 'clothes', 'gold'], now: true },
  { id: 'zeytoun-2', tan: true, pts: [[25, 94.7], [32.6, 86.4]], w: 3.4, roof: 'flat', trades: ['cloth', 'shoes', 'clothes'], now: true },
  { id: 'east-1b', pts: [XR.on, [102, -73.5]], w: XR.w2, roof: 'vaultOld', trades: ['cloth', 'spices', 'pots'] },
].map((l) => ({ ...l, pts: P(l.pts) }));
// the shells round them, and the free-standing block west of the main lane, read off the satellite image
export const MALLS = [
  { id: 'zeytoun', h: 5.6, pts: [[8.2, 88.4], [26.6, 105.6], [33, 110], [41.5, 106.5], [45.4, 99.5], [43, 89.5], [17.8, 71.5], [9.7, 77.7]] },
  { id: 'berlian-north', h: 6, pts: [[0.2, 141.8], [8, 152.4], [31.5, 170.5], [55, 141], [36, 118], [28, 111], [22.2, 119]] },
  { id: 'block-west', h: 5, pts: [[-83, 32], [-72, 43], [-50, 23], [-62, 13]] },
].map((m) => ({ ...m, poly: P(m.pts) }));
export const roofFor = (l, old) => (!old ? l.roof : l.oldRoof || (l.roof.startsWith('vault') ? 'vaultOld' : 'mats'));
const NOW = LANES.filter((l) => l.now);   // roofed in our own time
// before Abu Ishaq Street was cut the bazaar ran on without a break (local news 2016): the stretch now under the street
const LINK = { id: 'now-link', pts: P([[128, 265.5], [143, 284.5]]), w: 5, roof: 'shed', trades: ['cloth', 'grocer', 'shoes'], old: true };
// 1920s only: from the lane across the open ground to the front of the old shrine (INFERRED)
const COURT = { id: 'alley-hamzeh-front', pts: P([[131, -196], [148.2, -188.1]]), w: 6 };
export function setEra(old) { const c = ALLEYS.indexOf(COURT); if (old && c < 0) ALLEYS.push(COURT); if (!old && c >= 0) ALLEYS.splice(c, 1); const i = LANES.indexOf(LINK); if (old && i < 0) LANES.push(LINK); if (!old && i >= 0) LANES.splice(i, 1); for (const l of NOW) { const k = LANES.indexOf(l); if (old && k >= 0) LANES.splice(k, 1); if (!old && k < 0) LANES.push(l); } for (const a of [BPASS, CORNER]) { const k = ALLEYS.indexOf(a); if (old && k >= 0) ALLEYS.splice(k, 1); if (!old && k < 0) ALLEYS.push(a); } const j = ALLEYS.indexOf(MIR); if (old && j >= 0) ALLEYS.splice(j, 1); if (!old && j < 0) ALLEYS.push(MIR); }

// unroofed lanes between the houses
export const ALLEYS = [
  { id: 'alley-middle', pts: [[-22, 43], [-13, 55], [2, 73], [15, 60], [17, 50], [32, 34], [54, 18]], w: 3.6 },
  { id: 'alley-shrine', pts: [en(14, -4), [84, -38], [98, -27], [122, -5]], w: 4.4 },
  { id: 'alley-abafath', pts: [en(-14, 3), [31, -84], [-1, -115]], w: 6 },
  { id: 'alley-south', pts: [[14, -77], [25, -90]], w: 3.4 },
  { id: 'alley-abafath-north', pts: [[68, -2], [66, 12], [60, 17]], w: 4.4 },
  { id: 'alley-hamzeh', pts: [[122, -188.5], [134.6, -205], [146.4, -220.5], [156, -233]], w: 4.4 },
  { id: 'alley-east', pts: [[158, -30], [168, -18]], w: 4 },
  { id: 'alley-dyers', pts: [[112, -76], [139, -107], [158, -131.5], [169.8, -146.2], [200, -186.2], [206.5, -194]], w: 5 },
  { id: 'alley-seminary', pts: [[182, 320], [187.4, 315.5], [218.7, 282.4], [258.4, 320]], w: 7 },
  { id: 'alley-mir-abdollah', pts: [[-236, 70], [-204.5, 37], [-195.3, 29], [-210.5, 15.4]], w: 4.5 },
  { id: 'alley-berlian', pts: [[-5, 107.7], [0, 100], [4, 90], [4, 83], [2, 73]], w: 3 },
  { id: 'alley-corner', pts: [[-66.2, 171], [-70.7, 175], [-81, 184.2], [-91.6, 193.6], [-102, 204]], w: 4, bare: 34 },
  { id: 'alley-north', pts: [[54, 18], [57, 40], [58.5, 55], [61, 67], [62, 78], [66.5, 85], [76, 94], [84, 104], [88, 118], [90, 130], [93, 142]], w: 6 },
  { id: 'alley-north-2', pts: [[93, 142], [85, 156], [76, 170], [75, 180], [83, 188], [95, 197], [106, 206]], w: 4 },
  { id: 'alley-park', pts: [[54, 18], [84, 24], [100, 14], [122, -5], [150, -8], [205, -38], [252, -110]], w: 7 },
].map((l) => ({ ...l, pts: P(l.pts) }));

// today's wide streets (they cut the old town in the 20th century); none of them in the old state
export const STREETS = [
  { id: 'abu-ishaq', name: { fa: 'خیابان ابواسحاق', en: 'Abu Ishaq Street' }, pts: [[40, 384], [95, 325], [250, 185], [398, 26]], w: 22 },
  { id: 'abuzar', name: { fa: 'خیابان ابوذر', en: 'Abuzar Street' }, pts: [[-132, 48], [-120, 26], [-5, -122], [130, -290]], w: 19 },
  { id: 'shohada-north', name: { fa: 'خیابان شهدای شمالی', en: 'North Shohada Street' }, pts: [[-83, 114], [-79, 131], [-66, 152], [-50, 170], [0, 217], [55, 266], [95, 325], [160, 400]], w: 20 },
  { id: 'hazrati', name: { fa: 'خیابان حضرتی', en: 'Hazrati Street' }, pts: [[398, 26], [330, -60], [298, -92], [270, -127], [238, -165], [220, -201], [201.5, -218.5], [185, -235], [168.5, -252.5], [150.5, -265], [131, -276], [75, -308]], w: 26, bed: [[229.5, -182], [225, -191], [216.5, -204.4], [201.5, -218.5], [185, -235], [168.5, -252.5], [150.5, -265], [134, -274.5]] },
  { id: 'west-street', name: { fa: 'خیابان سلمان فارسی', en: 'Salman Farsi Street' }, pts: [[-160, 142], [-300, 264]], w: 20 },
  { id: 'south-west', name: { fa: 'خیابان شهدای جنوبی', en: 'South Shohada Street' }, pts: [[-196, 107], [-240, 77], [-330, 18]], w: 20 },
].map((s) => ({ ...s, pts: P(s.pts), ...(s.bed ? { bed: P(s.bed) } : {}) }));   // bed: the planted strip between the two roadways

// open places. `today`/`old`: in which state it is there
export const PLACES = [
  { id: 'coppersmiths', name: { fa: 'میدان مسگرها', en: "Coppersmiths' Square" }, poly: [sq(-14, -9), sq(14, -9), sq(14, 9), sq(-14, 9)], both: true },
  { id: 'dyers', name: { fa: 'میدان رنگرزی (جای آن حدسی است)', en: "Dyers' Square (its place is inferred)" }, poly: P([[102, -80], [114, -80], [117, -63], [103, -65]]), both: true },
  { id: 'shohada', name: { fa: 'میدان شهدا (سر خیرات)', en: 'Shohada (Kheyrat) Square' }, poly: P([[-200, 122], [-186, 138], [-152, 146], [-130, 149], [-125, 152.5], [-119, 155.5], [-113, 157], [-107, 157.4], [-101, 157.8], [-95, 158.9], [-89, 161.2], [-84, 164.5], [-74, 170], [-66, 144], [-75.5, 131], [-78, 119], [-66, 108], [-60, 98], [-84, 73], [-116, 38], [-124, 23], [-128.8, 16.2], [-132.6, 19.6], [-146.8, 23], [-149.5, 20.8], [-173.4, 49.2], [-177, 56], [-202, 95]]), both: true },
  { id: 'parking', name: { fa: 'پارکینگ', en: 'Car park' }, poly: P([[142, 238], [164.5, 218.5], [185, 243], [192, 237], [170.5, 212.5], [146, 184], [118, 208]]), both: false },
  { id: 'hosseiniyeh-square', name: { fa: 'میدان حسینیه', en: 'Hosseiniyeh square' }, poly: P([[92, 23], [104, 33], [113, 45], [126, 41], [134, 36], [141, 39], [153, 14], [172, -4], [168, -12], [150, -9], [122, -6], [100, 13]]), both: false },
  { id: 'abuzar-parking', name: { fa: 'پارکینگ ابوذر', en: 'Abuzar car park' }, poly: P([[-109, -19], [-94, -40], [-77, -40], [-81, -48.5], [-96, -49], [-103, -56], [-128, -61], [-163, -74], [-198, -45], [-184, -30], [-166, -26], [-148, -9], [-126, -29]]), both: false },
  { id: 'crossing', name: { fa: 'چهارطاقی گذر (جای آن حدسی است)', en: 'Vaulted crossing (its place is inferred)' }, poly: XR.poly.map(XR.at), both: true },
];
export const ROUND = { c: [-142, -78], r: 27 };   // the planted island of the square (scene x, z)

// the two skylit halls of the Berlian complex: middle, along u (north-east), across w (south-east)
export const BE = { x: 2, z: -121.5, c: 0.717, s: 0.697, U: 12, S: 1.65, C: 11.15, G: 4.3 };
export const beWorld = (u, w) => [BE.x + BE.c * u + BE.s * w, BE.z - BE.s * u + BE.c * w];
export const beLocal = (x, z) => { const a = x - BE.x, b = z - BE.z; return [a * BE.c - b * BE.s, a * BE.s + b * BE.c]; };
export const inBerlian = (x, z, pad = 0) => { const [u, w] = beLocal(x, z); return Math.abs(u) < BE.U + 0.5 + pad && Math.abs(w) < BE.C + 4.7 + pad; };
const beDoor = (x, z) => { const [u, w] = beLocal(x, z); return u < -BE.U && u > -BE.U - 1.6 && w > -3.4 && w < 1.4; };   // from the passage into the halls
export const DEPTH = 4.4;          // how deep the shops go behind the lane
export const OLD_SQUARE = { x: -118, z: -92 };

const seg2 = (px, pz, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = Math.min(1, Math.max(0, ((px - a[0]) * dx + (pz - a[1]) * dz) / L));
  return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
};
const bb = (pts) => (pts.bb ||= [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))]);
export const ring = (poly) => (poly.ring ||= [...poly, poly[0]]);   // an outline closed, made once (made anew for every point it was half the time the town took)
export const distTo = (pts, x, z) => { const q = bb(pts), X = Math.max(q[0] - x, 0, x - q[2]), Z = Math.max(q[1] - z, 0, z - q[3]); if (X > 14 || Z > 14) return Math.max(X, Z); let d = 1e9; for (let i = 1; i < pts.length; i++) d = Math.min(d, seg2(x, z, pts[i - 1], pts[i])); return d; };
export const inside = (poly, x, z) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }
  return c;
};

// A lane as a map (s along, t to the right) -> scene x, z, its corners mitred over 1.6 m.
export function path(pts) {
  const L = [0], D = [];
  for (let i = 1; i < pts.length; i++) { const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dz); D.push([dx / l, dz / l]); L.push(L[i - 1] + l); }
  const len = L[L.length - 1];
  const dir = (s) => {
    let k = 0; while (k < D.length - 1 && s > L[k + 1]) k++;
    let [x, z] = D[k]; const near = (j, d) => { const w = 0.5 * (1 - d / 1.6), n = D[j]; x = x * (1 - w) + n[0] * w; z = z * (1 - w) + n[1] * w; };
    if (k > 0 && s - L[k] < 1.6) near(k - 1, s - L[k]); else if (k < D.length - 1 && L[k + 1] - s < 1.6) near(k + 1, L[k + 1] - s);
    const l = Math.hypot(x, z); return [x / l, z / l];
  };
  const at = (s, t = 0) => {
    let k = 0; while (k < D.length - 1 && s > L[k + 1]) k++;
    const [dx, dz] = dir(s), u = s - L[k]; return [pts[k][0] + D[k][0] * u - dz * t, pts[k][1] + D[k][1] * u + dx * t];
  };
  // s and signed t of a point
  const project = (x, z) => {
    let best = [1e9, 0, 0];
    for (let k = 0; k < D.length; k++) {
      const px = x - pts[k][0], pz = z - pts[k][1], u = Math.min(L[k + 1] - L[k], Math.max(0, px * D[k][0] + pz * D[k][1])), qx = px - D[k][0] * u, qz = pz - D[k][1] * u, d = Math.hypot(qx, qz);
      if (d < best[0]) best = [d, L[k] + u, -qx * D[k][1] + qz * D[k][0]];
    }
    return { d: best[0], s: best[1], t: best[2] };
  };
  return { len, at, dir, project, corners: L.slice(1, -1) };
}
const BPASS = ALLEYS.find((a) => a.id === 'alley-berlian'), CORNER = ALLEYS.find((a) => a.id === 'alley-corner'), MIR = ALLEYS.find((a) => a.id === 'alley-mir-abdollah');   // only today: it leaves a street of today
for (const l of [...LANES, LINK, COURT, ...ALLEYS, ...STREETS]) l.path = path(l.pts);

// is a spot free of every way and square? `pad`: metres kept clear round them; `skip`: a lane that does not count
export function free(x, z, pad, old, skip) {
  for (const l of LANES) if (l !== skip && distTo(l.pts, x, z) < l.w / 2 + pad) return false;
  for (const a of ALLEYS) if (distTo(a.pts, x, z) < a.w / 2 + Math.min(pad, 0.3)) return false;
  if (!old) for (const s of STREETS) if (distTo(s.pts, x, z) < s.w / 2 + Math.min(pad, 0.3)) return false;
  for (const p of PLACES) if ((p.both || !old) && inside(p.poly, x, z)) return false;
  return old || !inBerlian(x, z, 0.1);
}

const inWay = (x, z, l, old) => {   // is a point of a wall line in the mouth of another way?
  for (const o of LANES) {
    if (o === l || distTo(o.pts, x, z) >= o.w / 2 - 0.1) continue;
    const g = o.path.project(x, z); if (g.s > 0.05 && g.s < o.path.len - 0.05) return true;   // beyond a lane's end only if it comes in from the side
    if ([o.pts[0], o.pts[o.pts.length - 1]].some((e) => { const p = l.path.project(e[0], e[1]); return Math.abs(p.t) > l.w * 0.3 && p.d < l.w / 2 + 2.4; })) return true;
  }
  for (const o of ALLEYS) if (distTo(o.pts, x, z) < o.w / 2 - 0.1) return true;
  if (!old) for (const o of STREETS) if (distTo(o.pts, x, z) < o.w / 2) return true;
  return (!old && beDoor(x, z)) || PLACES.some((p) => (p.both || !old) && inside(p.poly, x, z));
};
// The shop fronts: both sides of every lane cut into the same bays (a vault's ribs need them opposite each other).
//   { lane, i, side, s0, s1, a, b: wall ends left and right as seen from the lane, x, z: middle, out: towards the lane, w, depth, open, trade, seed }
// open: no wall there, another way comes in. depth 0: a wall without a shop.
export const bays = (l) => { const n = Math.max(1, Math.round(l.path.len / 2.95)); return { n, p: l.path.len / n }; };
export function front(a, b, more) {   // from the two wall ends, left to right as seen from the lane
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / w, (b[1] - a[1]) / w];
  return { a, b, w, R, out: [-R[1], R[0]], x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ...more };
}
// a shop that would stand in one built before it (another lane's, the square's) gives way
export function clearOf(F, before = []) {
  const box = (f) => [f.x - f.out[0] * f.depth / 2, f.z - f.out[1] * f.depth / 2], ext = (h, v) => h.w / 2 * Math.abs(h.R[0] * v[0] + h.R[1] * v[1]) + h.depth / 2 * Math.abs(h.out[0] * v[0] + h.out[1] * v[1]), all = before.filter((g) => g.depth);
  for (const f of F) {
    if (!f.depth) continue; const A = box(f);
    for (const g of all) { if (g.lane === f.lane && g.lane !== 'street' && g.side === f.side) continue; const B = box(g), dx = A[0] - B[0], dz = A[1] - B[1]; if (Math.hypot(dx, dz) > 6.5) continue; if ([f.R, f.out, g.R, g.out].every((v) => Math.abs(dx * v[0] + dz * v[1]) < ext(f, v) + ext(g, v) - 0.06)) { f.depth = 0; break; } }
    if (f.depth) all.push(f);
  }
  return F;
}
export function fronts(old) {
  const F = [];
  LANES.forEach((l, li) => {
    const q = l.path, hw = l.w / 2, { n, p } = bays(l);
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const s0 = i * p, s1 = s0 + p, e0 = q.at(s0, side * hw), e1 = q.at(s1, side * hw), seed = li * 977 + (side + 1) * 311 + i * 37;
      // facing the shop on the right-hand side (+t) the lane runs on to one's left
      const f = front(side > 0 ? e1 : e0, side > 0 ? e0 : e1, { lane: l.id, i, side, s0, s1, seed, trade: l.trades[(i * 5 + (side > 0 ? 2 : 0) + ((seed * 13) % 7)) % l.trades.length] });
      const hit = [0.2, 0.5, 0.8].filter((k) => inWay(e0[0] + (e1[0] - e0[0]) * k, e0[1] + (e1[1] - e0[1]) * k, l, old)).length;
      f.open = hit >= 1; let depth = 0;
      for (const k of [1.2, 2.2, 3.2, DEPTH]) { if (![-0.42, 0, 0.42].every((u) => free(f.x + f.R[0] * f.w * u - f.out[0] * k, f.z + f.R[1] * f.w * u - f.out[1] * k, 0.25, old, l))) break; depth = k; }
      f.depth = f.open || f.w < 1.9 || depth < 2 ? 0 : depth; F.push(f);
    }
  });
  clearOf(F, squareFronts());
  if (!old) for (const f of F) { const l = LANES.find((k) => k.id === f.lane); if (l.roof !== 'shed' || !f.depth) continue; const o = ((f.seed * 17) % 6) * 0.03, m = ([x, z]) => [x + f.out[0] * o, z + f.out[1] * o]; f.a = m(f.a); f.b = m(f.b); [f.x, f.z] = m([f.x, f.z]); }   // no ruled line: each front stands up to 15 cm before or behind its neighbours (negah-4; amounts by eye)
  return F;
}
// the shops round the coppersmiths' square: straight fronts between the mouths of the lanes
export const TURN = 0.42, MR = 2.3;   // how far the wall comes forward right of the main mouth, and where it starts (from the mouth's middle)
export function squareFronts() {
  const R = [], side = (a, b, gaps, full) => {   // a, b: left to right as seen from the square; gaps measured on a side `full` metres long
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); gaps = gaps.map((g) => g.map((q) => q * L / full)); const at = (s) => [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]; let s = 0;
    for (const g of [...gaps, [L, L]]) { if (g[0] - s > 0.4) { const n = Math.max(1, Math.round((g[0] - s) / 3.1)), p = (g[0] - s) / n; for (let i = 0; i < n; i++) R.push(front(at(s + i * p), at(s + (i + 1) * p), { lane: 'square', side: 1, i, depth: p > 1.9 ? 3.2 : 0, trade: 'pots', seed: Math.round((Math.abs(s - 14 - M - MR) < 0.01 ? 14 + M + 2.8 : s) * 31 + i * 57 + a[0] * 7) })); } s = g[1]; }
  };
  side(sq(-14, -9), sq(14, -9), [[14 + M - 2.8, 14 + M + MR], [14 + 10.5 - 2.6, 14 + 10.5 + 2.6]], 28);   // north-west: two vaulted mouths
  side(sq(14, 9), sq(-14, 9), [[14 - E - 2.6, 14 - E + 2.6], [17.4, 22.6]], 28);                             // south-east: the old vaulted lane, the Shah Hamzeh lane
  side(sq(14, -9), sq(14, 9), [[2.4, 7.6]], 18);                                                              // north-east: to the shrine and the mosque
  side(sq(-14, 9), sq(-14, -9), [[2.6, 18]], 18);                                                             // south-west: to Abafath street; the small mosque
  // right of the north-west mouth the wall comes forward to meet one (koj-3, ava-6); the angle is read off the photos
  const i = R.findIndex((f) => Math.hypot(f.a[0] - sq(M + MR, -9)[0], f.a[1] - sq(M + MR, -9)[1]) < 0.05), f = R[i], c = Math.cos(TURN), s = Math.sin(TURN), b = [f.a[0] + (f.R[0] * c + f.out[0] * s) * f.w, f.a[1] + (f.R[1] * c + f.out[1] * s) * f.w];
  R[i] = { ...front(f.a, b, { lane: f.lane, side: f.side, i: f.i, depth: f.depth, trade: f.trade, seed: f.seed }), was: f.b }; return R;
}
