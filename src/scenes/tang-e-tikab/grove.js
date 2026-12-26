// Where the trees stand: the ones seen in the photos at their own places, the rest of the grove between the cliff foot, the walk, the
// pool and the gate as the satellite picture shows it; each drawn at the level of detail its distance asks for.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3, Euler, Color } from 'three';
import { foliage } from './foliage.js';
import { bark } from './plant-parts.js';
import { levels } from './tree-kit.js';
import { groundY, inPoly, polyDist, surface, column, padY, onLine, caveAt, westTop } from './field.js';
import { westTrees } from './west-trees.js';
import { inTunnel } from './light-tunnel.js';
import { wood } from './canopy.js';
import { ASPHALT, ISLAND, ISLAND_BUS, MEDIAN, WEDGE_N, WEDGE_S } from './west-plan.js';
import { WALK, TUNNEL, POOL, EYE, MAST, GATE, KIOSK, FALL, onSteps, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y } from './site.js';
import * as pepper from './tree-pepper.js';
import * as grey from './tree-grey.js';
import * as euca from './tree-eucalyptus.js';
import * as yellow from './tree-yellow.js';
import * as citrus from './tree-citrus.js';
import * as cypress from './tree-cypress.js';
import * as pine from './tree-pine.js';
import * as bare from './tree-bare.js';
import * as almond from './shrub-almond.js';
const KIND = { pepper, grey, euca, yellow, citrus, cypress, pine, bare, almond };
// [kind, x, z, scale]: read from the solved photos (tange-tikab-of-kazerun-1, mount-tange-tikab-of-kazerun-3, -6) and the satellite picture
export const SEEN = [
  ['pepper', 40.6, -7, 0.95], ['pepper', 59.6, -13.8, 0.85], ['pepper', 43.6, 3.7, 0.7], ['pepper', 48.8, 13.4, 1.1], ['pepper', 56.2, 14.4, 0.8], ['pepper', 34.6, 9.4, 0.62], ['pepper', 44.4, 7.8, 0.6], ['grey', 48.8, 9.0, 0.75], ['yellow', 31.2, 15.2, 1], ['bare', 60.8, 12.4, 0.8], ['pepper', 63.6, 3.2, 0.45], ['pepper', 59.8, 4.6, 0.4],
  ['pepper', 38.4, 2.4, 0.6], ['grey', 37.2, 0.0, 0.7], ['grey', 32.2, 3.4, 0.7], ['grey', 27, 7, 0.9], ['pepper', 24.6, 14, 0.9], ['grey', 20.5, 18, 1], ['pepper', 14, 21, 1], ['almond', 15.6, -21.4, 1.5], ['almond', 13.6, -20.2, 1.1], ['bare', 41.6, -36.6, 0.62], ['almond', 42.8, -36.2, 0.4], ['almond', 8, -36, 1.3], ['almond', -3, -36, 1], ['pepper', 69.6, -20.4, 0.95], ['pepper', 66.4, -21.8, 1.1], ['pepper', 65.4, -26.4, 1.6], ['grey', 69.4, -25, 1.6], ['pepper', 70.6, -18.4, 1.1],
  ['grey', 28.8, -4, 0.55], ['almond', 30.4, -6.6, 0.8], ['grey', 25, -3, 0.65], ['almond', 26.4, -7, 0.7], ['pepper', 22, 1, 0.75], ['grey', 19.6, -2, 0.8], ['almond', 23, -5.6, 0.8],
  ['grey', 30.6, 2.2, 0.75], ['grey', 28, -1.6, 0.7], ['grey', 32.2, -1.8, 0.55], ['pepper', 25.4, 2.6, 0.7], ['grey', 21.6, 7.6, 0.8], ['pepper', 16.6, 14.6, 0.85], ['grey', 27.4, 21, 0.95], ['pepper', 21, 26, 1],
  ['pepper', -5.5, 14.5, 1], ['pepper', -19.5, 15.5, 0.9], ['grey', 4.8, 5.2, 0.95], ['grey', 11, 0.5, 0.8], ['pepper', -15, 38.5, 0.85], ['pepper', -21.2, 47.5, 0.9], ['citrus', -35.4, 47, 1], ['pepper', -42.6, -10.6, 1.1], ['euca', -39.8, -7, 0.8], ['pepper', -57.4, -9.4, 0.7], ['grey', -54.6, -10.4, 0.8], ['pepper', -55.6, -7, 1.1], ['pepper', -36.2, -4.6, 1.1], ['bare', -58, 7, 1],
  ['cypress', -155.6, 80.6, 1.05], ['euca', -141, 73, 1.05], ['euca', -33.5, 36, 0.75], ['euca', -69, 20, 0.95], ['euca', -78, 30, 1.0], ['pepper', -36, 25, 1], ['almond', -50.8, -14.6, 0.7], ['almond', -45.6, -14.2, 0.8], ['grey', -43.4, -12.6, 0.8], ['almond', -49, -23.4, 0.8], ['almond', -45.6, -23.8, 0.9], ['grey', -51.6, -24, 0.6],
];
export function places(rng) {
  const r = rng(2024), L = SEEN.map(([k, x, z, s]) => ({ k, x, z, s, y: 0, a: r() * 6.28 })), o = {}, c = {}, put = (k, x, z, s) => L.push({ k, x, z, s, y: 0, a: r() * 6.28 });
  // two rows of bitter orange along the tunnel of lights
  for (let i = 0; i < 17; i++) for (const e of [-1, 1]) { const t = (i + 0.5) / 17, x = TUNNEL.a[0] + (TUNNEL.b[0] - TUNNEL.a[0]) * t + 0.465 * e * 4.8, z = TUNNEL.a[1] + (TUNNEL.b[1] - TUNNEL.a[1]) * t + 0.885 * e * 4.8; put('citrus', x + (r() - 0.5), z + (r() - 0.5), 0.85 + r() * 0.35); }
  for (let i = 0; i < 13; i++) { const a = 0.6 + i * 0.36; if (a > 4.4 && a < 5.1) continue; put(i % 3 ? 'citrus' : 'pepper', POOL.x + Math.cos(a) * 21, POOL.z + Math.sin(a) * 21, 0.95 + r() * 0.3); }
  // trees noted on the photos that would stand on the paved way are moved to its edge
  for (const t of L) { onLine(ROAD, t.x, t.z, o); if (Math.abs(o.d) < 3.3) { const m = (3.4 - Math.abs(o.d)) * Math.sign(o.d), dx = t.x - o.px, dz = t.z - o.pz, l = Math.hypot(dx, dz) || 1; t.x += dx / l * Math.abs(m); t.z += dz / l * Math.abs(m); } }
  L.push(...wood(rng, L));
  let miss = 0; while (L.length < 760 && miss < 9000) {
    const near = r() < 0.55, x = near ? -72 + r() * 98 : -166 + r() * 205, z = near ? -14 + r() * 92 : -14 + r() * 128; miss++; surface(x, z, c); if (c.rock > 0.05 || padY(x, z) !== undefined || inTunnel(x, z) !== null) continue; onLine(WALK, x, z, o); const w = Math.abs(o.d); if (w < 4.6) continue; if (x > 22 && z < 18) continue;
    if (Math.hypot(x + 7, z - 30) < 5 || Math.hypot(x + 17, z - 21) < 4 || onSteps(x, z) || Math.hypot(x - MAST.x, z - MAST.z) < 4 || Math.hypot(x - GATE.x, z - GATE.z) < 11 || Math.hypot(x - KIOSK.x, z - KIOSK.z) < 5 || Math.hypot(x - POOL.x, z - POOL.z) < 20 || (x < -156 && z > 74 && z < 104)) continue;
    if (Math.hypot(x + 45, z - 14) < 9) continue; const gap = x > -70 && x < 24 ? 2.7 : 3.5; if (L.some((t) => Math.hypot(t.x - x, t.z - z) < (t.wood ? 3.6 : gap))) continue;
    const q0 = r(), west = x < -60, sx = MAST.x - EYE.x, sz = MAST.z - EYE.z, sl = Math.hypot(sx, sz), line = Math.abs(((x - EYE.x) * sz - (z - EYE.z) * sx) / sl) < 5 && (x - EYE.x) * sx + (z - EYE.z) * sz < sl * sl * 1.05, q = (x > -32 || line) && q0 >= 0.82 && q0 < 0.92 ? 0.7 : q0; /* nothing tall between the opening view and the mast */ put(q < (west ? 0.36 : 0.5) ? 'pepper' : q < (west ? 0.6 : 0.82) ? 'grey' : q < (west ? 0.76 : 0.92) ? 'euca' : q < 0.94 ? 'citrus' : 'bare', x, z, line ? 0.6 + r() * 0.3 : (x > -45 ? 0.9 : 0.8) + r() * 0.55);
  }
  // shrubs rooted in the rock, high and low
  for (let i = 0, n = 0; i < 900 && n < 30; i++) { const x = -90 + r() * 200, z = -70 + r() * 150; column(x, z, c); if (c.rock < 0.9 || c.k < 0.62 || Math.hypot(x - EYE.x, z - EYE.z) < 14 || caveAt(x, z) !== null) continue; put('almond', x, z, 0.45 + r() * 0.5); n++; }
  // bushes on the apron under the big cave, and on the waterfall's ledges
  for (let i = 0, n = 0; i < 2500 && n < 95; i++) { const x = -6 + r() * 72, z = -50 + r() * 42; column(x, z, c); if (c.H > 43.8 || c.H < 31 || c.rock < 0.8 || c.k < 0.5 || padY(x, z) !== undefined || Math.hypot(x - EYE.x, z - EYE.z) < 11 || (x > 44 && z < -22 && z > -34)) continue; put(r() < 0.75 ? 'almond' : 'grey', x, z, 0.2 + r() * 0.34); n++; }
  for (let i = 0, n = 0; i < 1500 && n < 26; i++) { const x = -60 + r() * 25, z = -30 + r() * 18, y = groundY(x, z); if (y < 27 || Math.abs(x + 47.6) < 1.4 || Math.abs(groundY(x + 0.4, z) - y) + Math.abs(groundY(x, z + 0.4) - y) > 0.9) continue; put(['almond', 'pepper', 'grey'][n % 3], x, z, n % 3 ? 0.28 + r() * 0.35 : 0.4 + r() * 0.5); n++; }
  L.push(...westTrees(rng, L));
  const planted = [ISLAND, ISLAND_BUS, MEDIAN, WEDGE_N, WEDGE_S], O = L.filter((t) => caveAt(t.x, t.z) === null && !(t.x < -120 && polyDist(ASPHALT, t.x, t.z) < 0.7 && !planted.some((P) => polyDist(P, t.x, t.z) < -0.25)));   // no tree or bush in the asphalt
  for (const t of O) t.y = (inPoly(LAWN, t.x, t.z) ? LAWN_Y : inPoly(TERRACE, t.x, t.z) ? TERRACE_Y : inPoly(RED_PAD, t.x, t.z) ? RED_Y : 0.12 + (t.x < -4 && westTop(t.x, t.z) !== undefined ? westTop(t.x, t.z) : groundY(t.x, t.z))) - 0.12 - (t.sink || 0);
  // on a steep place the trunk stands on the lowest ground under it, so that its foot never hangs open over the drop
  for (const t of O) { if (t.x < -4 || inPoly(LAWN, t.x, t.z) || inPoly(TERRACE, t.x, t.z) || inPoly(RED_PAD, t.x, t.z)) continue; let m = t.y; for (let a = 0; a < 6; a++) m = Math.min(m, groundY(t.x + Math.cos(a * 1.047) * 0.45 * t.s, t.z + Math.sin(a * 1.047) * 0.45 * t.s) + 0.3 * t.s); t.y = Math.max(m, t.y - 1.6 * t.s); }
  return O;   // on the terraces the ground's own mesh lies lower beside the wide steps
}
export function build(ctx) { return plant(ctx, places(ctx.rng)); }
build.steps = function* (ctx) { const L = places(ctx.rng); yield; return plant(ctx, L); };
// draws a list of trees { k, x, y, z, s, a }; far: how many metres off they are still drawn
export function plant(ctx, T, far = 1e9) {
  const g = new Group(), leaf = foliage(ctx), wood = bark(ctx), sets = [], c = new Color(), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), S = new Vector3();
  const r = ctx.rng(8); for (const t of T) { const n = KIND[t.k].SEEDS.length; t.v = Math.floor(r() * n); t.tone = 0.84 + r() * 0.34; t.warm = (r() - 0.5) * 0.14; t.sy = 0.92 + r() * 0.18; }
  for (const k in KIND) KIND[k].SEEDS.forEach((seed, v) => { const list = T.filter((t) => t.k === k && t.v === v); if (!list.length) return; const L = levels(k, KIND[k].SPEC, seed); for (let l = 0; l < 4; l++) { const s = { list, l, a: null, b: null }; s.make = () => { const G = L[l], a = new InstancedMesh(G.wood, wood, list.length), b = new InstancedMesh(G.leaves, leaf, list.length); for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m); } a.castShadow = l < 2; b.setColorAt(0, c.setScalar(1)); s.a = a; s.b = b; }; sets.push(s); } });
  const at = new Vector3(1e9, 0, 0); const D = [11, 34, 84];
  function choose(cam) {
    if (at.distanceTo(cam) < 3) return; at.copy(cam); const home = Math.hypot(cam.x - EYE.x, cam.y - EYE.y, cam.z - EYE.z) < 6; for (const t of T) { const d = Math.hypot(t.x - cam.x, t.y - cam.y, t.z - cam.z) / Math.sqrt(t.s); t.l = d * Math.sqrt(t.s) > far ? 9 : home && (t.x < -64 || (t.x < -26 && t.z < 2)) ? 9 : d < D[0] ? 0 : d < (home ? 24 : D[1]) ? 1 : d < (home ? 62 : D[2]) ? 2 : 3; }   // from the opening view the grove's near edge hides the wood beyond the round pool, and the west jamb the waterfall's: there, and only there, it is not drawn (9)
    const among = cam.x < 8 && cam.y < 34 ? -0.2 : 0;   // among the trees they are drawn before the rock, whose costly surface is then skipped behind them; from the lip it is cheaper the other way
    for (const s of sets) { let n = 0; if (!s.a) { if (!s.list.some((t) => t.l === s.l)) continue; s.make(); } s.a.renderOrder = s.b.renderOrder = among; for (const t of s.list) if (t.l === s.l) { E.set(0, t.a, 0); M.compose(P.set(t.x, t.y, t.z), Q.setFromEuler(E), S.set(t.s, t.s * t.sy, t.s)); s.a.setMatrixAt(n, M); s.b.setMatrixAt(n, M); s.b.setColorAt(n, t.red ? c.setRGB(t.tone * 2.6, t.tone * 0.5, t.tone * 0.75) : c.setRGB(t.tone * (1 + t.warm), t.tone, t.tone * (1 - t.warm))); n++; } for (const m of [s.a, s.b]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
  }
  choose(ctx.camera.position.lengthSq() ? ctx.camera.position : new Vector3(EYE.x, EYE.y, EYE.z));
  g.userData.update = (t, dt, camera) => choose(camera.position); g.userData.trunks = T; return g;
}
