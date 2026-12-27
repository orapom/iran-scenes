// Puts the trees in their places: today's from the aerial view (plan-trees.js); those of 1891 by what the two prints and the travellers
// say: old oranges close along both avenues, their crowns meeting, bakraei in rows filling the plots, pomegranates and date palms before
// the mansion (NOTES.md). How the plots were set out is not known: the rows are inferred.
import { rng } from '../../tex.js';
import * as orange from './orange.js';
import * as bough from './bough.js';
import * as bakraei from './bakraei.js';
import * as cypress from './cypress.js';
import * as pine from './pine.js';
import * as eucalyptus from './eucalyptus.js';
import * as broadleaf from './broadleaf.js';
import * as palm from './palm.js';
import * as beds from './beds.js';
import * as pomegranate from './pomegranate.js';
import { TREES } from './plan-trees.js';
import { todays } from './today-trees.js';
import { palms } from './old-land.js';
import { trackAt, trackX } from './house-track.js';
import { CROSS, HOUSE_PATH, avenueX, byEntrance, MANSION as M, OUTLINE_1891 as OUTLINE, PRINT, PRINT_EYE, crossZ, distToLine, inside, oldPath } from './layout.js';

// the sixteen palms of the print kitlv-81838: [px across the picture, metres from the camera (by the trunk's width), form, size] (NOTES.md)
const PALMS = [[30, 29, 1, 1], [107, 34, 0, 1], [152, 38, 1, 1.02], [208, 12.7, 1, 1.05], [421, 27, 0, 1.04], [463, 46, 1, 1.03], [481, 34, 1, 1], [725, 41, 1, 1.05], [783, 32, 0, 1.03], [838, 31, 0, 1.08], [897, 21, 1, 1.02], [931, 42, 0, 1], [965, 19, 1, 1.05], [1050, 32, 2, 0.84], [1155, 11, 1, 1.08], [1207, 29, 1, 1]];
// no two bushes side by side of one height: up to 30 % more or less, by the bush's own place (the print's thicket has no even top)
const uneven = (x, z) => { const q = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return 0.7 + 0.6 * (q - Math.floor(q)); };
const OLD = [[300, 8.0, 1.0, 1, 3.14], [-150, 7.0, 0.95, 1.05, 0.9], [1840, 9.6, 1.0, 0.95, 4.3]].map((t) => [...t, pomegranate.OLD_FORM]);
export function oldTrees() {
  const r = rng(1306), r2 = rng(1307), o = [], k = [], p = [], d = [], far = (x) => (x < 0 ? 0 : 0) + Math.max(0, x) * 0.0755, ax = (z) => (z < 0 ? 0 : far(z)), cross = (x, z) => Math.hypot(x - CROSS.x, z - CROSS.z) < 6.6;
  for (const s of [-1, 1]) { for (let z = -87 + r(); z < 87; z += 4.1 + r() * 0.7) { const by = z > -10 && z < -3, x = ax(z) + s * (3.75 + r() * 0.4 + (by ? 0.15 : 0)) + (s > 0 ? 0.25 : 0); if (!cross(x, z) && Math.abs(z - crossZ(x)) > 3) o.push({ x, z, s: 0.88 + r() * 0.26, w: by ? 0.97 : 1.26 });   // the crowns meet over the way; before the eye one pair leaves a small gap (kitlv-81839)
    } for (let x = -60; x < 68; x += 4.1 + r() * 0.7) { const z = crossZ(x) + s * (3.4 + r() * 0.4); if (!cross(x, z) && Math.abs(x - ax(z)) > 3.2) o.push({ x, z, s: 0.85 + r() * 0.25, w: 1.2 }); } }
  const hall = (x, z, m) => x > M.x - 17 - m && x < M.x + 15 + m && z > M.z - 3 - m && z < M.z + M.d + m, front = (x, z) => Math.abs(x - M.x) < 17 && z > M.z - 52 && z < M.z,
    // what the print's camera sees of the house, from about 49 m (kitlv-81838): kept open
    seen = (x, z) => { const t = (z - PRINT[1]) / (M.z - PRINT[1]); return t > -0.05 && t < 1 && Math.abs(x - (PRINT[0] + (M.x - 1 - PRINT[0]) * t)) < 2.2 + 5 * t; };
  for (let gx = -76; gx < 100; gx += 5.6) for (let gz = -88; gz < 144; gz += 5.6) { const x = gx + (r() - 0.5) * 1.6 + (Math.round(gz / 5.6) % 2) * 2.8, z = gz + (r() - 0.5) * 1.6; if (!inside(x * 1.03, z * 1.02, OUTLINE) || x < -76 || oldPath(x, z) < 3.4 || o.some((t) => Math.hypot(t.x - x, t.z - z) < 4) || hall(x, z, 2.5) || front(x, z) || byEntrance(x, z, 2.6)) continue; if (r() < 0.07) d.push({ x, z, s: 0.8 + r() * 0.3 }); else if (r() < 0.12) p.push({ x, z, s: 0.8 + r() * 0.4 }); else if (r() < 0.95) k.push({ x, z, s: 1.0 + r() * 0.4 }); }
  // the strip of 40 m out to the old north-west wall (aerial of 1956), planted like the plots (D)
  for (let gx = -115.6; gx < -77; gx += 5.6) for (let gz = -87; gz < 144; gz += 5.6) { const x = gx + (r2() - 0.5) * 1.8 + (Math.round(gz / 5.6) % 2) * 2.8, z = gz + (r2() - 0.5) * 1.6, q = r2(); if (x > -77.5 || !inside(x - 2.2, z + (z > 0 ? 2.2 : -2.2), OUTLINE)) continue; (q < 0.06 ? d : q < 0.11 ? p : q < 0.95 ? k : []).push({ x, z, s: q < 0.06 ? 0.8 + r2() * 0.3 : 1.0 + r2() * 0.4 }); }
  const REACH = 0.074;   // the slope of the sight line up to the sills of the mansion's upper windows: the farther pomegranates reach it, the mountains stay free
  // the grove before the mansion: the palms of the print, pomegranates between them
  for (const [px, D, kind, s] of PALMS) { const [dx, dz] = [M.x - PRINT[0], M.z - PRINT[1]], l = Math.hypot(dx, dz), e = (px - 640) / 1813 * D; d.push({ x: PRINT[0] + (dx * D - dz * e) / l, z: PRINT[1] + (dz * D + dx * e) / l, s, kind, tall: kind === 2 ? 1 : (D > 36 ? 15.2 : 14.3) / ([12.4, 13.8][kind] * s) }); }   // 13 to 15 m: their crowns are lost behind the orange leaves, only the short one on the right shows its head
  for (let i = 0; i < 210; i++) { const x = M.x - 16.5 + r() * 33, z = M.z - 50 + r() * 47; if (distToLine(x, z, HOUSE_PATH) > 4 && !seen(x, z) && !(z < PRINT[1] + 6 && Math.abs(x - PRINT[0] - 1.5) < 8) && !p.concat(d).some((t) => Math.hypot(t.x - x, t.z - z) < 2.5)) { const q = 0.85 + r() * 0.4, D = Math.hypot(x - PRINT[0], z - PRINT[1]), up = D > 13 && p.length % 5 < 3; p.push(up ? { x, z, kind: 3, s: 0.95 + 0.1 * q, tall: Math.min(1.5, uneven(x, z) * Math.min(1.35, (1.9 + REACH * D * q * 0.85) / 3.9)) } : { x, z, s: q * uneven(x, z) }); } }
  // the thicket near the camera: on both sides of the way some three bushes for every one before, within 25 m (kitlv-81838);
  // none so high that it hides the mountains: HIGH is each form's height, LOW the slope of the sight line under them
  const HIGH = [2.5, 2.6, 2.75, 3.7, 1.6], LOW = 0.03;
  // two old shrubs left of the way and one right of it, close by: limbs of 6 to 9 cm that rise aslant and arch 2 to 3 m up, one before the house's left end [px of 1920 in the print, metres, size, height, turn, form]
  for (const [px, D, s, tall, rot, kind] of OLD) { const [dx, dz] = [M.x - PRINT[0], M.z - PRINT[1]], l = Math.hypot(dx, dz), e = (px - 960) / 2720 * D; p.push({ x: PRINT[0] + (dx * D - dz * e) / l, z: PRINT[1] + (dz * D + dx * e) / l, kind, s, tall, rot, old: true }); }
  // through the right wing's door and windows one must see: there the bushes stay under the sills [px of 1920]
  const wing = (x, z) => { const [dx, dz] = [M.x - PRINT[0], M.z - PRINT[1]], X = x - PRINT[0], Z = z - PRINT[1], a = X * dx + Z * dz, px = 960 + 2720 * (Z * dx - X * dz) / a; return px > 1400 && px < 1730; };
  const r3 = rng(1308); for (let i = 0, n = 0; i < 1400 && n < 132; i++) { const a = r3() * 2.5 - 1.25, D = 4.5 + 20.5 * Math.sqrt(r3()), x = PRINT[0] + Math.sin(a) * D, z = PRINT[1] + Math.cos(a) * D; if (distToLine(x, z, HOUSE_PATH) < 2.6 || Math.abs(x - trackX(z)) < 2 || seen(x, z) || p.some((t) => Math.hypot(t.x - x, t.z - z) < (t.old ? 1.5 : 1.0)) || Math.sin(x * 0.83 + 1.4 * Math.sin(z * 0.47)) * Math.sin(z * 0.71 - x * 0.22) < -0.72 || d.some((t) => Math.hypot(t.x - x, t.z - z) < 1)) continue; { const back = D > 13 && r3() < 0.6, kind = back ? 3 : Math.floor(r3() * 5), q = r3(); const s = 0.42 + 0.7 * q * q + 0.12 * r3(), tall = 0.8 + 0.5 * r3(), top = wing(x, z) ? 2.1 - 0.026 * D : uneven(x, z) * (1.9 + (back ? REACH * (0.75 + 0.25 * r3()) : LOW) * D), low = back ? top / (HIGH[kind] * s * tall) : Math.min(1, top / (HIGH[kind] * s * tall)); p.push({ x, z, kind, s: s * Math.sqrt(low), tall: tall * Math.sqrt(low) }); n++; } }
  // low bushes closer to the way, none so high that it hides the beasts or the door
  const r4 = rng(1309); for (let i = 0, n = 0; i < 900 && n < 30; i++) { const t = 0.12 + 0.62 * r4(), D = t * 49, e = (r4() < 0.5 ? -1 : 1) * (2.0 + 2.4 * t + r4() * (0.8 + 2.4 * t)), x = PRINT[0] + (M.x - 1 - PRINT[0]) * t + e, z = PRINT[1] + D; if (Math.abs(x - trackX(z)) < 1.7 || p.some((q) => Math.hypot(q.x - x, q.z - z) < 1.2) || d.some((q) => Math.hypot(q.x - x, q.z - z) < 0.9)) continue; const s = 0.5 + 0.3 * r4(); p.push({ x, z, kind: 4, s, tall: Math.min(1.1, 1.25 / (1.6 * s)) }); n++; }
  for (let i = p.length - 1; i >= 0; i--) if (!p[i].old && trackAt(p[i].x, p[i].z) < (p[i].z > 122 ? 2.7 : 1.3)) p.splice(i, 1);   // none on the track or where the beasts stand
  // no bush within some two metres of who looks at the house's corner from the garden (22.9, 133)
  for (let i = p.length - 1; i >= 0; i--) { const t = p[i], dx = t.x - 22.92, dz = t.z - 132.96, a = Math.min(3.5, Math.max(0, -0.574 * dx + 0.819 * dz)); if (Math.hypot(dx + 0.574 * a, dz - 0.819 * a) < 2.3 + 1.6 * t.s) p.splice(i, 1); }
  // the two old oranges the photographer stood under: their leaves are the print's upper frame
  o.push({ x: PRINT[0] - 2.9, z: PRINT[1] + 0.5, s: 1.22, kind: 2 }, { x: PRINT[0] + 5.4, z: PRINT[1] + 1.2, s: 1.24, kind: 0 });
  return { o, k, p, d };
}
export function* plant(F, era) {   // (stops after each kind, so that the page goes on meanwhile)
  const S = F.S,     // n: its number, by which the grass under it is worn or not (context.js); trees added or gone later do not shift the others' numbers
    crown = (L, w, gone = 0) => { for (const t of L) if (t.gone) S.crownNo++; else S.crowns.push({ x: t.x, z: t.z, r: w * t.s * (t.w || 1), n: t.late ? 0 : S.crownNo++ }); S.crownNo += gone; };
  if (era === 'complete') {
    const T = oldTrees(); yield F.add({ kinds: orange.kinds(era), looks: { ...orange.looks, bark: 'oldorange', shade: 0.22, card: { ...orange.looks.card, name: 'old-orange', through: 0.4, close: 0 } } }, T.o, 1); yield F.add({ kinds: bakraei.kinds(), looks: bakraei.looks }, T.k, 2); yield F.add({ kinds: pomegranate.kinds(), looks: pomegranate.looks }, T.p.map((t, j) => ({ ...t, kind: t.kind ?? j % 3 })), 3); yield F.add({ kinds: palm.kinds(era), looks: { ...palm.looks, above: 0.7 } }, [...T.d, ...palms()], 4);
    yield F.add({ kinds: bough.kinds(), looks: bough.looks }, [{ x: PRINT[0], z: PRINT[1], s: 1, y: PRINT_EYE - 1.5, rot: 0, straight: true }], 5);
    crown(T.o, 3); crown(T.k, 2); crown(T.p, 1.4); return;
  }
  // the plots' crowns nearly touch, as the aerial shows; the avenue rows and the trees about the pool keep the size the photos give them
  const plot = (t) => Math.hypot(t.x, t.z) > 17 && Math.abs(t.x - avenueX(t.z)) > 4.6 && Math.abs(t.z - crossZ(t.x)) > 3.6, wide = (L, w, h) => L.map((t) => (plot(t) && !t.own ? { ...t, s: t.s * h, w: w / h } : t));
  const N = todays(TREES), T = { ...N, o: wide(N.o, 1.38, 1.12), k: wide(N.k, 1.42, 1.15), b: wide(N.b.map((t) => (t.own ? t : { ...t, kind: t.kind % 3 })), 1.27, 1.03), p: wide(N.p, 1.27, 1), e: wide(N.e, 1.2, 1) };
  // the rows along both avenues close up, 4 to 6 m high with uneven tops, on several stems (commons-02, -17); so do the oranges on the lawn of commons-20.
  // Away from them they stand up to a fifth higher or lower, one in eight is thin and half bare, and here and there one is gone where two others stand close
  // (which ones: a guess, by the tree's own place). Those about the pool stay as the photos show them
  const own = (t, k) => { const q = Math.sin(t.x * 12.9898 + t.z * 78.233 + k * 37.719) * 43758.5453; return q - Math.floor(q); };
  const row = (t) => Math.abs(t.x - avenueX(t.z)) < 7 || Math.abs(t.z - crossZ(t.x)) < 7 || Math.hypot(t.x + 57.5, t.z - 2) < 21;
  T.o = T.o.map((t) => {
    if (Math.hypot(t.x, t.z + 6) < 15) return { ...t, kind: t.x > 5 && t.x < 6 && t.z > -13 ? 4 : (t.kind ?? 0) % 3, w: t.x > 5 && t.x < 6 && t.z > -13 ? 0.94 : t.w }; const a = own(t, 1), kind = Math.floor(own(t, 2) * 3);
    if (row(t)) { const s = (4.4 + 1.1 * own(t, 3)) / orange.TALL[kind]; return { ...t, kind, s, w: Math.min(1.2, Math.max(t.s * (t.w || 1) / s, 1 / s)) }; }
    const thin = a < 0.125 && !t.own; return { ...t, kind: thin ? 3 : kind, tall: 0.82 + 0.38 * own(t, 3), gone: !t.own && !thin && a > 0.95 && T.o.filter((u) => Math.hypot(u.x - t.x, u.z - t.z) < 3.3).length > 2 }; });
  T.k = T.k.map((t) => ({ ...t, tall: 0.86 + 0.3 * own(t, 3) }));
  // the pair behind the pool are the two old ragged forms, those by the building the closed one
  const c = N.c.map((t) => (t.own ? t : { ...t, tall: t.j === 1 ? 1.11 : 1, kind: t.j < 2 ? t.j : Math.abs(t.z + 65) < 3 ? 2 : t.j % 3 }));
  yield F.add({ kinds: orange.kinds(era), looks: orange.looks }, T.o, 1); yield F.add({ kinds: bakraei.kinds(), looks: bakraei.looks }, T.k, 2); yield F.add({ kinds: cypress.kinds(), looks: cypress.looks }, c, 3); yield F.add({ kinds: pine.kinds(), looks: pine.looks }, T.p, 4);
  yield F.add({ kinds: eucalyptus.kinds(), looks: eucalyptus.looks }, T.e, 5); yield F.add({ kinds: broadleaf.kinds(), looks: broadleaf.looks }, T.b, 6); yield F.add({ kinds: palm.kinds(era), looks: palm.looks }, T.d, 7);
  yield F.add({ kinds: beds.kinds(), looks: beds.looks }, beds.places(), 8);
  crown(T.o, 2.05); crown(T.k, 2); crown(T.c, 1.8, 1); crown(T.p, 3); crown(T.e, 3.6); crown(T.b, 4.2);
}
