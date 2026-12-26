// What grows by the river along the city: konar and almond shrubs on the field, each where the satellite picture has a dark spot; thin green
// turf with dry yellow stalks at the lip (P1 fig. 6); brown tamarisk thickets behind the gravel on the far side, single bushes and weeds on it;
// today's citrus and almond orchards N of the river. Boulders, cobbles and gravel of the bed. Small things only from near by.
import { Group, Color, Object3D, MeshStandardMaterial } from 'three';
import { groundY, fbm } from '../site.js';
import { tuftGeometry, swayMat, rockGeo } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { scatter } from '../palace/scatter.js';
import { groveSteps, willowGeo } from '../gorge/willow.js';
import { broadGeo } from '../gorge/broadleaf.js';
import { done } from '../gorge/impostor.js';
import { inPoly, mix } from '../gorge/plan.js';
import { inCity } from '../outline.js';
import { BANK_S, COURSE, edgeAt, threadAt, bankAt, trackAt } from './course.js';
import { place } from './face.js';
import { SHRUBS } from './shrub-places.js';
import { ofTheWest } from '../west/field-shrubs.js';
import { BUSHES, taken } from '../bridges/plan.js';

export const meta = {
  id: 'bishapur/bank-plants', name: { fa: 'گیاهان و سنگ‌های کنارهٔ رود', en: 'Plants and stones of the river bank' },
  kind: 'plant', place: 'bishapur', made: 'code', size: { w: 1400, d: 1000, h: 7 },
  sources: ['satellite picture z18', 'P1 fig. 6', 'f156', 'f312'], budget: { tris: 500000 },
};
// today's orchards on the far bank and the walled one inside the bend (satellite picture): corners, the way the rows run (degrees), their pitch
const ORCHARDS = [[[[190, -600], [330, -640], [470, -655], [470, -560], [300, -500], [232, -545]], 12, 6], [[[262, -480], [330, -492], [357, -462], [330, -402], [250, -408], [205, -440]], 40, 7], [[[-255, -590], [-120, -655], [-70, -650], [-85, -615], [-130, -588], [-215, -562]], 28, 5.5], [[[-345, -560], [-270, -555], [-300, -505], [-345, -470], [-400, -480]], 55, 6],
  [[[-690, -385], [-560, -430], [-520, -400], [-600, -330], [-640, -330]], 60, 6.5], [[[-600, -160], [-660, -290], [-620, -300], [-560, -225], [-590, -170]], 62, 6], [[[-33, -545], [28, -545], [40, -500], [48, -472], [0, -458], [-18, -500]], 20, 6]];
export function* steps(ctx = {}) {
  let t0 = performance.now(); const late = () => { if (performance.now() - t0 < 7) return false; t0 = performance.now(); return true; };
  const G = new Group(), r = mulberry(6161), whole = ctx.era === 'complete', o = new Object3D(), c = new Color(), L = BANK_S[BANK_S.length - 1], groves = [], parts = [], posts = []; G.name = 'bank-plants';
  const tree = ([x, z, w, h], k, sink = 0.05) => { const b = 0.8 + r() * 0.4; return [x, groundY(x, z) - sink, z, w, h, ...k.map((v) => v * b)]; };
  const T = { shrub: [], tree: [], tam: [], rust: [], orch: [], tall: [] };
  if (!whole) for (let i = 0; i < SHRUBS.length; i += 3) { const x = SHRUBS[i] / 2, z = SHRUBS[i + 1] / 2; if (Math.hypot(x - 218, z + 354) < 13) continue; const w = Math.max(0.8, SHRUBS[i + 2] / 2 * 0.95); (w > 2 ? T.tree : T.shrub).push([x, z, w, w * (w > 2 ? 1.5 : 1.45) + 0.7 + r() * 0.8, ofTheWest(x, z)]); }   // (those of the W are counted here, so that all that follows stays where it was, and drawn there)
  // (the year 270: a few of them outside the wall)
  else for (let i = 0; i < 260; i++) { const [x, z, nx, nz, up] = place(r() * L), d = 2 + r() * 8; if (up > 0.6 && Math.hypot(x - 218, z + 354) > 13) T.shrub.push([x - nx * d, z - nz * d, 0.7 + r() * 1.1, 1.6 + r() * 1.4]); }
  if (late()) yield;
  // along the water: a place on the far side (+) or the near one, e metres out of the gravel's edge
  const by = (e, far) => { const i = Math.floor(r() * (COURSE.length - 1)), t = r(), a = COURSE[i], b = COURSE[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, W = mix(a[far ? 2 : 3], b[far ? 2 : 3], t), d = (far ? 1 : -1) * (W + e); return r() < l / 45 ? [mix(a[0], b[0], t) + (b[1] - a[1]) / l * d, mix(a[1], b[1], t) - (b[0] - a[0]) / l * d, W] : null; };
  const wild = (x, z) => x > -850 && x < 540 && bankAt(x, z).d < -2;
  for (let i = 0; i < 9000 && T.tam.length < 900; i++) { const p = by(1 + Math.pow(r(), 1.4) * 22, true); if (!p || !wild(p[0], p[1]) || threadAt(p[0], p[1]).a < threadAt(p[0], p[1]).W || fbm(p[0] * 0.03 + 4, p[1] * 0.03, 3) + (r() - 0.5) * 0.15 < 0.44) continue; const b = r(); T.tam.push([p[0], p[1], 0.9 + b * b * 1.9, 1.7 + b * 2.6]); if (!(i % 200) && late()) yield; }
  for (let i = 0; i < 5000 && T.tam.length < 1350; i++) { const p = by(-r() * 40, r() < 0.55); if (!p || !wild(p[0], p[1])) continue; const q = threadAt(p[0], p[1]); if (q.a < 8 || q.a > q.W + 14 || fbm(p[0] * 0.05 + 2, p[1] * 0.05, 2) < 0.5 + r() * 0.08) continue; T.tam.push([p[0], p[1], 0.4 + r() * r() * 1.1, 0.7 + r() * 1.3]); if (!(i % 200) && late()) yield; }
  for (let i = 0; i < 200; i++) { const s = r() * L, [x, z, nx, nz, up] = place(s), d = r() < 0.6 ? -0.9 - r() * 2 : 1.6 + r() * 2.5; if (up > 0.6 && Math.abs(s - 1684) > 13 && fbm(s * 0.03, 5.1, 2) > 0.48) T.rust.push([x + nx * (d + edgeAt(s, fbm)), z + nz * (d + edgeAt(s, fbm)), 0.45 + r() * 0.8, 0.7 + r() * 0.9]); }   // at the lip and at the foot (P1 fig. 6)
  if (!whole) for (const [P, a, k] of ORCHARDS) { const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), mx = P.reduce((s, p) => s + p[0], 0) / P.length, mz = P.reduce((s, p) => s + p[1], 0) / P.length; for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const x = mx + (i * ca + j * sa) * k + (r() - 0.5) * 0.6, z = mz + (j * ca - i * sa) * k + (r() - 0.5) * 0.6; if (inPoly(P, x, z) && r() < 0.94) T.orch.push([x, z, 1.5 + r() * 0.6, 2.6 + r() * 0.9]); } }
  for (let i = 0; i < 3000 && T.tall.length < 110; i++) { const p = by(6 + r() * 26, true); if (!p || !wild(p[0], p[1]) || fbm(p[0] * 0.02 + 9, p[1] * 0.02, 2) < 0.48) continue; const b = r(); T.tall.push([p[0], p[1], 1.7 + b * 1.7, 4.5 + b * b * 5]); }   // willows and planes on the far bank
  for (const k of Object.keys(T)) T[k] = T[k].filter((q) => !taken(q[0], q[1], whole, q[2] * 0.7)); if (!whole) T.shrub.push(...BUSHES);   // (the ancient bridge: nothing grows in it, bushes at its feet)
  yield;
  const add = function* (list, k, opt, sink) { if (!list.length) return; groves.push(yield* groveSteps(list.map((q) => tree(q, typeof k === 'function' ? k() : k, sink)).filter((_, i) => !list[i][4]), opt)); };
  yield* add(T.shrub, () => (r() < 0.75 ? [0.2, 0.235, 0.115] : [0.27, 0.28, 0.15]), { seed: 71, cell: 30, range: 30, stretch: 0.85, make: (k) => willowGeo(k, { size: 0.085, twigs: 420, per: 12, stems: 10, low: 1 }), name: 'bank-shrubs' }, 0.12);
  yield* add(T.tall, () => (r() < 0.5 ? [0.21, 0.255, 0.12] : [0.17, 0.215, 0.09]), { seed: 91, cell: 40, range: 32, stretch: 0.45, make: (k) => willowGeo(k, { size: 0.07, twigs: 420, per: 12 }), name: 'bank-willow' });
  yield* add(T.tree, [0.16, 0.2, 0.085], { seed: 73, cell: 34, range: 34, stretch: 0.6, make: (k) => broadGeo(k, 0.7, 1.2), name: 'bank-konar' });
  yield* add(T.tam, () => (r() < 0.55 ? [0.25, 0.21, 0.145] : [0.235, 0.265, 0.165]), { seed: 79, cell: 30, range: 26, stretch: 0.75, make: (k) => willowGeo(k, { kind: 2, size: 0.15, twigs: 240, per: 8, stems: 9, low: 1 }), name: 'bank-tamarisk' }, 0.12);
  yield* add(T.rust, () => (r() < 0.5 ? [0.2, 0.135, 0.075] : [0.13, 0.105, 0.075]), { seed: 83, cell: 30, range: 34, stretch: 0.9, make: (k) => willowGeo(k, { kind: 2, size: 0.16, twigs: 170, per: 7, stems: 9, low: 1 }), name: 'bank-brush' }, 0.12);
  yield* add(T.orch, [0.14, 0.2, 0.065], { seed: 89, cell: 34, range: 16, stretch: 0.75, make: (k) => broadGeo(k, 0.34, 1.75), name: 'bank-orchard' }); done(); for (const g of groves) G.add(g);
  for (const [x, z, w] of [...T.tree.filter((q) => !q[4]), ...T.orch]) posts.push([x, z, 0.35]); for (const [x, z, w] of T.shrub.filter((q) => !q[4])) posts.push([x, z, w * 0.55]);
  // turf and stalks on the field's edge
  const low = [], tall = [], dry = [], stones = [], grit = [], big = [], clods = []; yield;
  for (let i = 0; i < 220000 && low.length < 90000; i++) { if (!(i % 500) && late()) yield; const s = r() * L, [x0, z0, nx, nz, up] = place(s), d = Math.pow(r(), 1.6) * 20 - (up > 0.6 ? edgeAt(s, fbm) + 0.05 : 0), x = x0 - nx * d, z = z0 - nz * d; if (trackAt(x, z) < 1.7 && !whole || (whole && inCity(x, z, -4))) continue; if (fbm(x * 0.13, z * 0.13 + 5, 2) + (r() - 0.5) * 0.3 < 0.4) continue; low.push([x, groundY(x + nx * Math.min(0, d - 0.8), z + nz * Math.min(0, d - 0.8)), z, 0.7 + r() * 0.8, r() < 0.7 ? 0 : 1]); }
  for (let i = 0; i < 9000; i++) { if (!(i % 500) && late()) yield; const s = r() * L, [x0, z0, nx, nz, up] = place(s), d = r() * r() * 7 - (up > 0.6 ? edgeAt(s, fbm) - 0.1 : 0), x = x0 - nx * d, z = z0 - nz * d; if (up < 0.6 || fbm(s * 0.09, 3.3, 2) + 0.12 * (r() - 0.5) < 0.5) continue; dry.push([x, groundY(x0 - nx * Math.max(0.8, d), z0 - nz * Math.max(0.8, d)), z, 0.8 + r() * 1.1, r() < 0.8 ? 1 : 2]); }
  for (let i = 0; i < 60000 && tall.length < 14000; i++) { if (!(i % 500) && late()) yield; const p = by(r() * 34, true); if (!p || !wild(p[0], p[1])) continue; const q = threadAt(p[0], p[1]); if (q.a < q.W || fbm(p[0] * 0.09, p[1] * 0.09 + 3, 2) + (r() - 0.5) * 0.25 < 0.44) continue; tall.push([p[0], groundY(p[0], p[1]), p[1], 0.8 + r(), r() < 0.6 ? 1 : r() < 0.5 ? 0 : 2]); }   // brushwood ground on the far side
  // the bed
  const bed = (n, N, fn) => { for (let i = 0; i < n * 5 && N.length < n; i++) { const p = by(-r() * 90, r() < 0.45); if (!p || !wild(p[0], p[1])) continue; const q = threadAt(p[0], p[1]); if (q.a > q.W + 1) continue; fn(p[0], p[1], q); } };
  bed(13000, stones, (x, z) => { if (fbm(x * 0.09, z * 0.09 + 7, 2) < 0.4 + 0.2 * r()) return; const s = 0.04 + Math.pow(r(), 3.6) * 0.26; stones.push([x, groundY(x, z) + s * 0.15, z, s]); }); yield;
  bed(30000, grit, (x, z, q) => { if (q.a > 3 && fbm(x * 0.21, z * 0.21 + 2, 2) > 0.36 + 0.25 * r()) grit.push([x, groundY(x, z), z, 0.025 + Math.pow(r(), 2.4) * 0.085]); }); yield;
  bed(23000, tall, (x, z, q) => { if (q.a > 5.5 && fbm(x * 0.03 + 7, z * 0.03, 3) * 0.55 + fbm(x * 0.13, z * 0.13 + 5, 2) * 0.45 > 0.47 + r() * 0.1) tall.push([x, groundY(x, z), z, 0.7 + r(), r() < 0.35 ? 0 : r() < 0.6 ? 2 : 1]); }); yield;
  for (let i = 0; i < 1500; i++) { const s = r() * L, [x0, z0, nx, nz, up] = place(s), d = edgeAt(s, fbm) + 1 + r() * r() * 5, x = x0 + nx * d, z = z0 + nz * d; if (up < 0.6 || fbm(s * 0.045 + 11, 1.7, 3) < 0.44) continue; const k = 0.06 + Math.pow(r(), 3) * 0.26; clods.push([x, bankAt(x, z).d > -0.4 ? threadAt(x, z).bed + 0.45 : Math.max(groundY(x, z), threadAt(x, z).bed - 0.25), z, k]); }   // earth and stones fallen from the bank
  const col = [[0.34, 0.42, 0.16], [1.0, 0.79, 0.36], [0.42, 0.46, 0.22]], sway = swayMat(), set = (sy) => ([x, y, z, s, k], i, m) => { o.position.set(x, y - 0.03, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s, s * (sy + r() * 0.5), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...col[k]).multiplyScalar(0.7 + r() * 0.6)); };
  parts.push(scatter(low, tuftGeometry(r, 44, 0.03, 0.12, 0.0045, 0.85), sway, set(0.7), { cell: 10, range: 26, name: 'bank-grass' })); yield; parts.push(scatter(dry, tuftGeometry(r, 26, 0.2, 0.62, 0.004, 0.45), sway, set(0.6), { cell: 16, range: 75, name: 'bank-stalks' })); yield; parts.push(scatter(tall, tuftGeometry(r, 11, 0.25, 0.6, 0.009, 0.22), sway, set(0.7), { cell: 18, range: 70, name: 'bank-weeds' })); yield;
  const pebble = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }), rock = (tone, y0 = 0) => ([x, y, z, s], i, m) => { o.position.set(x, y + s * y0, z); o.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o.scale.set(s, s * 0.8, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...tone).multiplyScalar(0.55 + r() * 0.62)); };
  parts.push(scatter(stones, rockGeo(r, 1), pebble, rock([1.15, 1.07, 0.93]), { cell: 24, range: 80, name: 'bank-cobbles' })); yield; parts.push(scatter(grit, rockGeo(r, 0), pebble, rock([0.92, 0.87, 0.79], 0.2), { cell: 10, range: 17, name: 'bank-gravel' })); yield; parts.push(scatter(clods, rockGeo(r, 1), pebble, rock([0.5, 0.41, 0.3], 0.1), { cell: 24, range: 90, name: 'bank-clods' }));
  for (const p of parts) G.add(p); G.userData = { posts, near: (cam) => { for (const p of parts) p.userData.near(cam); for (const g of groves) g.userData.near(cam); } }; return G;
}
export function build(ctx = {}) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
