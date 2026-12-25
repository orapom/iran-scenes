// Tang-e Chogan: the plan of the gorge from the city's NE corner to the last relief, in the scene's metres (x east, z south).
// The six reliefs stand where OpenStreetMap has them, each checked on the satellite picture (z18, 0.52 m a pixel): all six nodes lie
// on the cliffs' edge. Their sizes are the published ones; how high each hangs over the ground, and the height of the old water
// channel's scar, were measured on photos against people and the panels' own size (places/bishapur/NOTES.md, "Tang-e Chogan").
// The feet of the cliffs, the gravel bed, the thread of water, the road, the path, the weir, the orchards: the same picture and OSM.
// Used by site.js (the land's height, for every ring of ground) and by the modules of this folder. No imports, so site.js can use it.
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;

// at: the panel's middle at the foot of the cliff; n: the way it faces (unit, x z); w, h: the panel; sill: its lower edge over the
// ground before it; back: how deep it is cut; hollow: how far its middle lies behind its edges (III is a cylinder's inside)
const unit = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
export const RELIEFS = [
  // as measured in 17 photos solved together (NOTES.md "Relief I"): 9.20 m between its cut sides, 5.25 to 5.5 m high under a brow a metre deep, leaning back 3 degrees (relief-1.js), its shelf 2 to 2.7 m deep; over, edge: as at III
  { id: 1, bank: 's', at: [944, -282], n: unit(0.62, -0.78), w: 9.2, h: 5.4, sill: 1.1, back: 0.8, hollow: 0, wide: [1.0, 0.6], over: 1.0, edge: [[-3, 3.6], [-1.4, 2.2], [-0.6, 1.4], [0, -1.2], [0.4, -1.2], [1, -0.4], [3, -0.7], [4.5, -0.9], [6, -0.8], [7, -1.0], [8, -1.3], [10, -1.9], [13, -2.4]] },
  { id: 2, bank: 's', at: [1053.88, -181.81], n: unit(0.1, -0.995), w: 12.46, h: 4.52, sill: 0.7, back: 0.3, hollow: 0, wide: [0.6, 0.6] },   // flat, as measured; the rock round it, up to 3 m before it, is measured too (relief-2-rock.js)
  // the hollow as measured in 57 photos solved together (NOTES.md "Relief III"): chord 9.20 m, 7.05 m high, its foot 3.5 m over the road, its form in reliefs/measured/relief-3-form.js; curve: the same, coarse, metres behind the
  // panel's plane, for the map and the ground. over: the brow is open that much higher; edge: where the cliff's own face lies round it (height over the foot, metres out of the plane), just behind the measured rock (relief-3-rock.js)
  { id: 3, bank: 'n', at: [950, -454], n: unit(-0.62, 0.78), w: 9.2, h: 7.05, sill: 3.5, back: 1.3, hollow: 2.2, wide: [2.3, 2.1], over: 2.0, edge: [[-3.6, 3.4], [-1.5, 2.3], [-0.6, -2.9], [0.1, -2.9], [1, 2.3], [3, 1.3], [5, 0.9], [7, 0.5], [9, 0.0], [12, -0.4]],
    curve: [-0.24, -0.49, -0.74, -0.98, -1.21, -1.42, -1.62, -1.79, -1.95, -2.08, -2.18, -2.23, -2.23, -2.18, -2.08, -1.94, -1.77, -1.57, -1.35, -1.11, -0.85, -0.58, -0.27, 0.14], lean: -0.033 },
  { id: 4, bank: 'n', at: [991, -427], n: unit(-0.46, 0.887), w: 8.45, h: 4.53, sill: 1.45, back: 0.32, hollow: 0 },   // the drawn sheet with the rock of its frame; the carved field in it is 7.45 m wide, 3.40 m high, its ledge 0.35 m higher
  { id: 5, bank: 'n', at: [1041, -413.5], n: unit(-0.22, 0.975), w: 10.2, h: 6.4, sill: 2.3, back: 0.95, hollow: 0 },   // the drawn sheet; the carved field in it is 9.40 m wide, 4.9 m high, its ledge 0.9 m higher, the dead man under it
  { id: 6, bank: 'n', at: [1063.5, -407.5], n: unit(-0.16, 0.987), w: 11, h: 4.6, sill: 6.5, back: 0.55, hollow: 0 },   // the drawn sheet is the carved field: 11.00 m wide, 4.40 m high at its left end, 4.60 at its right
];
// how far a panel's face lies behind its plane, u metres from its middle
export const hollowAt = (r, u) => { if (!r.curve) return -r.hollow * (1 - (u / (r.w / 2)) ** 2); const n = r.curve.length - 1, x = Math.min(n - 1e-6, Math.max(0, (u / r.w + 0.5) * n)), i = x | 0, t = x - i, C = (k) => r.curve[Math.min(n, Math.max(0, k))], a = C(i - 1), b = C(i), c = C(i + 1), d = C(i + 2); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
export const along = (r) => (r.bank === 'n' ? [r.n[1], -r.n[0]] : [-r.n[1], r.n[0]]);   // along the panel, to the east
const ends = (r, e = 1.6) => { const t = along(r), k = r.w / 2 + e; return [[r.at[0] - t[0] * k, r.at[1] - t[1] * k], [r.at[0] + t[0] * k, r.at[1] + t[1] * k]]; };
const E = (i) => ends(RELIEFS[i - 1]);

// the feet of the two cliffs, from west to east; third number: how high the bare wall stands before the slope leans back
export const FOOT_N = [[600, -820, 1], [655, -740, 1], [710, -655, 2], [785, -607, 2], [845, -577, 3], [874, -548, 9], [879, -520, 13], [883, -500, 14], [897, -484, 14], [918, -471, 14],
  ...E(3).map((p) => [...p, 17]), [972, -437.5, 16], ...E(4).map((p) => [...p, 14]), [1010, -419.5, 15], [1024, -417, 18], ...E(5).map((p) => [...p, 21]), [1051.5, -414.2, 21], ...E(6).map((p) => [...p, 22]),
  [1083, -404, 17], [1100, -402.5, 13], [1125, -409, 12], [1148, -410.5, 12], [1172, -404, 10], [1200, -423, 8], [1225, -441, 5], [1262, -470, 3], [1330, -495, 2], [1400, -525, 2], [1500, -600, 3], [1650, -760, 3]];
export const FOOT_S = [[735, -262, 0], [765, -276, 0], [800, -309, 0.5], [835, -328, 1.5], [868, -342, 3], [886, -339, 4], [902, -321, 5], [920, -302.5, 7],
  ...E(1).map((p) => [...p, 9]), [966, -264.5, 8], [982, -250, 8], [998, -233, 9], [1012, -215, 9], [1024, -199, 11], ...E(2).map((p) => [...p, 13]), [1082, -181.5, 11], [1108, -176, 7], [1150, -163, 5], [1210, -148, 4], [1300, -138, 3], [1400, -160, 3], [1500, -215, 3], [1620, -290, 3], [1760, -370, 3]];
// the thread of water through the gravel, from the plain up the gorge: x, z, and how far the gravel reaches on its N and S side
export const THREAD = [[430, -368, 12, 8], [500, -392, 12, 8], [550, -428, 14, 10], [604, -466, 12, 26], [660, -489, 9, 46], [730, -497, 8, 58], [800, -484, 8, 54], [850, -452, 10, 44], [890, -420, 12, 40], [922, -388, 15, 20],
  [945, -362, 22, 15], [965, -330, 28, 12], [985, -300, 36, 9], [1010, -278, 46, 8], [1060, -252, 52, 12], [1120, -238, 40, 20], [1180, -240, 16, 26], [1240, -226, 24, 22], [1310, -222, 30, 18], [1380, -248, 28, 20], [1440, -300, 26, 20], [1500, -350, 24, 20], [1600, -420, 20, 20], [1760, -500, 20, 20]];
// the clear stream of the spring farther up, under its trees along the N cliff, down to the river
export const STREAM = [[1420, -495], [1370, -455], [1310, -420], [1240, -400], [1180, -391], [1120, -389.5], [1080, -388], [1040, -393], [1000, -401], [962, -414], [930, -432], [905, -436], [884, -428]];
export const PATH_N = [[584, -500], [606, -506], [640, -512], [665, -517], [689, -522], [743, -529], [810, -538], [837, -531], [862, -521], [868, -506], [873, -494], [888, -479], [905, -467], [925, -454], [945, -441], [962, -428], [980, -418.5], [1005, -411.5], [1035, -405], [1052, -400.5], [1070, -397.5]];
export const ROAD = [[660, -295], [688, -284], [716, -270], [737, -266], [749, -272], [763, -289], [779, -304], [803, -325], [829, -341], [858, -353], [883, -358], [896, -352], [908, -338], [926, -321], [950, -302], [980, -278], [1011, -254], [1040, -236], [1072, -218], [1095, -206], [1131, -194], [1158, -185], [1224, -170], [1298, -166], [1420, -179], [1600, -199]];   // (on up the valley: shapur-cave/valley-road.js)
export const HIGHWAY = [[590.5, -478], [613.5, -417], [640, -351], [646, -334], [660, -295], [683, -241], [696.5, -209], [713.5, -173], [761.5, -79]];   // the Kazerun road; its bridge is the first stretch
export const WEIR = [[889, -363.5], [933, -385.5]], CAUSEWAY = [[933, -385.5], [926, -403], [914, -423], [908, -434], [905.5, -441], [917, -457]];
export const STEPS = [[1062.5, -203], [1056.5, -193]];   // down from the road to relief II
export const PIPE = [[1131, -211], [1198, -262]];
export const ORCHARD = [[1007, -337], [1036, -345], [1090, -330], [1122, -325], [1147, -353], [1195, -364], [1262, -378], [1395, -395], [1500, -372], [1490, -345], [1440, -298], [1370, -262], [1290, -247], [1207, -254], [1100, -298], [1050, -319]];
export const BUND = [[990, -352], [1007, -331], [1050, -312], [1100, -291], [1160, -268], [1196, -256], [1290, -241], [1370, -256], [1414, -276]];   // the wall between gravel and orchard
// where one may walk or fly here; the city's own ground (its bounds) and this one lie over each other along their shared edge
export const BOUNDS = [[676, -112], [676, -296], [628, -326], [590, -400], [552, -478], [546, -545], [700, -545], [860, -590], [900, -540], [960, -500], [1100, -470], [1230, -470], [1262, -460], [1330, -488], [1408, -520], [1412, -150], [1236, -132], [1100, -128], [960, -118], [930, -30], [790, 0], [726, -112]];
export const CHANNEL = 3.45;   // the scar of the old water channel along the N cliff: this far over the path

// nearest point of a polyline: distance (signed: + to the left walking along it, seen with north up), and the place along it
function near(P, x, z) {
  let best = 1e18, k = 0, t = 0, cx = 0, cz = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1]; let u = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz); u = u < 0 ? 0 : u > 1 ? 1 : u;
    const px = x - a[0] - dx * u, pz = z - a[1] - dz * u, d = px * px + pz * pz; if (d < best) { best = d; k = i; t = u; cx = px; cz = pz; }
  }
  const a = P[k], b = P[k + 1], c = (b[0] - a[0]) * cz - (b[1] - a[1]) * cx;
  return { d: Math.sqrt(best) * (c < 0 ? 1 : -1), k, t };
}
export const nearest = near;
const val = (P, q, i) => mix(P[q.k][i], P[q.k + 1][i], q.t);
export const rockN = (x, z) => near(FOOT_N, x, z), rockS = (x, z) => { const q = near(FOOT_S, x, z); q.d = -q.d; return q; };   // d > 0: in the rock

// The wall of the S mountain over the gorge (f138, f156, b087, b101): x, z of its upper edge as the satellite picture shows it (z17), the
// edge's height and the height of the wall's foot, where the scree begins (elevation data, the wall's share of the slope from f138)
export const SCARP = [[1040, -150, 78, 66], [1085, -139, 92, 60], [1140, -125, 112, 57], [1200, -92, 130, 57], [1250, -56, 152, 58], [1290, -33, 172, 62], [1340, -20, 194, 66], [1390, -33, 214, 68], [1430, -21, 234, 74],
  [1520, -15, 262, 86], [1600, 0, 285, 100], [1660, 25, 306, 114], [1720, 58, 328, 132], [1800, 78, 352, 140], [1880, 112, 378, 150], [1960, 150, 404, 160]];
for (const p of SCARP) p[3] += Math.max(0, Math.min(40, (p[0] - 1230) * 0.13));   // f138: the scree reaches some two fifths of the way up at the far end, less at the near one
const screeLength = (base, x) => Math.min(270, Math.max(60, (base - 13 - Math.max(0, x - 1300) * 0.045) / 0.44));
export const scarpWeight = (x) => sm(1045, 1120, x) * (1 - sm(1880, 1955, x));
// the mountain's height with that step in it: behind the edge the dip slope as the data has it, before it scree at some 25-30 degrees
export function scarpY(x, z, h, fbm, dem) {
  if (x < 1040 || x > 1960 || z < -320 || z > 330) return h;
  const q = near(SCARP, x, z), D = -q.d, w = scarpWeight(x), top = val(SCARP, q, 2), base = val(SCARP, q, 3); let y;
  if (D > 0) y = mix(base, mix(top, h, sm(10, 120, D)), sm(13, 19, D));
  else {   // an even slope of rubble from the wall's foot down to the valley's floor (f138, f156; the radar smears the wall's height out over it), with low ribs down the fall line
    const len = screeLength(base, x), end = 13 + Math.max(0, x - 1300) * 0.045, u = (q.k + q.t) * 1.9, rib = 1 - Math.abs(2 * fbm(u * 1.4, 3.3 + D * 0.004, 2) - 1), k = sat(-D / len);
    y = mix(mix(base, end, k) + 3 * k * (k - 1) * 2 + ((rib - 0.6) * 4 + (fbm(x * 0.12, z * 0.12, 3) - 0.5) * 2.6) * sm(-3, -28, D) * sm(1, 0.7, k), h, sm(0.86, 1.2, -D / len));
  }
  return mix(h, y, w);
}
// 1 on the scree below the wall
export function scree(x, z) { if (x < 1040 || x > 1960 || z < -300 || z > 160) return 0; const q = near(SCARP, x, z), D = -q.d; return D > 6 ? 0 : sm(1.05, 0.8, -D / screeLength(val(SCARP, q, 3), x)) * scarpWeight(x); }
// where on the scree: along the wall (about 1 for 50 m) and metres below its edge line
export const screeAt = (x, z) => { const q = near(SCARP, x, z); return [q.k + q.t, Math.abs(q.d)]; };
// how far a point lies from the edge, for the crags' detail (none on the step itself)
export const offScarp = (x, z) => (x < 1040 || x > 1960 || z < -320 || z > 330 ? 1 : mix(1, sm(14, 70, Math.abs(near(SCARP, x, z).d)), scarpWeight(x)));
// the N mountain's face over the wall: steep beds to a brow some 85 m behind the foot, the brow rising to the E (b097, f148: ~105 m over VI
// against the panel's width; the elevation data has it lower still), then a gentler slope up into the mountain
export const FACE_D = 68;   // how far behind the foot the brow lies
export function domeY(x, z, d, foot, fbm) {
  const Hb = Math.min(132, Math.max(38, 62 + (x - 960) * 0.28)) + Math.max(0, -600 - z) * 0.38, k = 1 - sat(d / FACE_D);
  return foot + Hb * (1 - Math.pow(k, 1.75)) + Math.max(0, d - FACE_D * 0.94) * 0.42 + (fbm(x * 0.018, z * 0.018, 3) - 0.45) * 16 * sm(20, 80, d) + 160 * sm(-740, -900, z) + 160 * sm(1290, 1480, x);
}

// ------------------------------------------------------------------ the land
// the river's level (the scene's plain lies ~5 m over the radar's there; the fall along the gorge, ~0.5 %, is the elevation data's)
const weirSide = (x, z) => { const [a, b] = WEIR, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[1] - a[1]) * (x - a[0]) - (b[0] - a[0]) * (z - a[1])) / l * -1; };   // + upstream
export const bedY = (x, z) => 3.4 + (x - 560) * 0.0058 + 0.9 * sm(-1.4, 0.6, weirSide(x, z) * (z > -430 && x < 1000 ? 1 : 0) + (x >= 1000 ? 9 : 0) - (z <= -430 ? 9 : 0));
export const floorY = (x) => 6.9 + (x - 560) * 0.0066;   // the flat ground beside it: the path, the orchards
export const WEIR_Y = bedY(930, -370) + 0.55;
// how far the gorge's own land counts at (x, z): 0 over the city and the far country, 1 from the road up to past the last relief
export function weight(x, z) {
  if (x < 520 || x > 1760 || z < -830 || z > -40) return 0;
  const w = Math.max(sm(662, 752, x) * sm(-60, -150, z - Math.max(0, x - 1000) * 0.25), sm(530, 612, x) * sm(-322, -372, z)); return w * (1 - sm(1580, 1750, x)) * sm(-830, -760, z);
}
// rock: the mountain's own height there (elevation data and its crags); fbm: site.js's noise
export function gorgeY(x, z, rock, fbm) {
  const n = near(FOOT_N, x, z), s = near(FOOT_S, x, z), dN = n.d, dS = -s.d, q = near(THREAD, x, z), left = q.d > 0, a = Math.abs(q.d), W = val(THREAD, q, left ? 2 : 3), fl = floorY(x), bd = bedY(x, z);
  let y = fl + (fbm(x * 0.05, z * 0.05, 2) - 0.5) * 0.5;
  // the pocket of ground before relief II lies lower than the road (steps lead down)
  y -= 1.5 * sm(26, 10, Math.hypot(x - 1053, (z + 191) * 1.5)) * sm(-207, -200, z);
  // the bank, the gravel with its bars, the channel in it
  const k = sm(W + 7, W - 1, a); if (k > 0) y = mix(y, bd + 0.25 + 0.5 * fbm(x * 0.045 + 3, z * 0.07, 2) + (a / (W + 1)) * 0.35 - 0.95 * sm(8.5, 3.4, a), k);
  const st = near(STREAM, x, z), e = Math.abs(st.d); if (e < 6 && dN < 0) y = Math.min(y, mix(fl - 1.35, y, sm(1.6, 6, e)));
  if (dN > 0) { const w = val(FOOT_N, n, 2), top = fl + w; y = fl + w * sm(-0.6, 3.6, dN) + (Math.max(rock, top + (dN - 3) * 0.5) - top) * sm(2, 40, dN); if (dN > 3) { const D = domeY(x, z, dN - 3, top, fbm); y = mix(Math.min(y, D), D, sm(5, 9, w) * sm(120, 85, dN) * sm(3, 4.5, dN)); } }
  else if (dS > 0) { const w = val(FOOT_S, s, 2), top = y + w; y = y + w * sm(-0.6, 3.6, dS) + (Math.max(rock, top) - top) * sm(1, 44, dS); }
  return y;
}
// between the city's river (bank/course.js) and the gorge's neither shape counted in full, and the bed was drowned in a slope of earth: it runs on through
export function mouthBed(x, z, h, fbm) {
  const w = sm(475, 520, x) * (1 - sm(612, 640, x)); if (w <= 0 || z > -340 || z < -540) return h; const q = near(THREAD, x, z), a = Math.abs(q.d), W = val(THREAD, q, q.d > 0 ? 2 : 3), k = sm(W + 9, W, a); if (k <= 0) return h;
  const g = bedY(x, z) + 0.25 + 0.5 * fbm(x * 0.045 + 3, z * 0.07, 2) + (a / (W + 1)) * 0.35 - 0.95 * sm(8.5, 3.4, a); return mix(h, Math.min(h, mix(h, g, k)), w);
}
// what stands over the bare ground and carries feet: the road's bridge, the weir's crest and the causeway
const inPoly = (B, x, z) => { let c = false; for (let a = 0, b = B.length - 1; a < B.length; b = a++) if ((B[a][1] > z) !== (B[b][1] > z) && x < B[b][0] + (B[a][0] - B[b][0]) * (z - B[b][1]) / (B[a][1] - B[b][1])) c = !c; return c; };
export { inPoly, sm, mix, sat };
export function deck(x, z, ground, whole) {
  let y = ground;
  if (!whole && x < 636 && z < -396) {   // the bridge, with ramps at both ends
    const [p, q] = HIGHWAY, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, t = (x - p[0]) * ux + (z - p[1]) * uz, e = Math.max(-t, t - l, 0), w = Math.abs((x - p[0]) * uz - (z - p[1]) * ux); if (w < (e > 0 ? 9 : 5.95) && e < 14) y = Math.max(y, mix(floorY(600) + 0.45, y, Math.max(sm(1, 14, e), e > 0 ? sm(4.7, 9, w) : 0)));
  }
  if (x > 880 && x < 940 && z < -355 && z > -462) {
    const w = near(WEIR, x, z), c = near(CAUSEWAY, x, z);
    if (Math.abs(w.d) < 0.75) y = Math.max(y, WEIR_Y); if (Math.abs(c.d) < 1.4) y = Math.max(y, mix(WEIR_Y, floorY(917), sm(0, 3.4, c.k + c.t)));
  }
  return y;
}
