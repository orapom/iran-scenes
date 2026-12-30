// Qal'eh Dokhtar, the fortress over the mouth of Tang-e Chogan, both states from one plan (plan.js). near: all its masonry stone by stone, the rubble
// strewn over the hill, grass, arrow slits, vault openings; made with the gorge (gorge/index.js) and shown with it. far: the same masses coarsely, for the
// set view, the palace and the city. How high the walls stood in 270 is not known: kept modest, marked "assumed" (NOTES.md "The fortress").
import { Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, BoxGeometry, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY, fbm } from '../site.js';
import { WALLS, TOWERS, ROOMS, LINES, HILL, SKIRT, SINK, inside, rubbleAt } from './plan.js';
import { Masonry } from './masonry.js';
import { stoneMat, stoneSteps } from './stone-tex.js';
import { solids, sides, DOOR } from './solid.js';
import { rockS, ROAD, HIGHWAY, nearest } from '../gorge/plan.js';
import { merlon } from '../city/wall.js';
import { scatter } from '../palace/scatter.js';
import { mulberry } from '../palace/plan.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { cobble } from '../rooms/walls.js';
import { cragTop } from '../gorge/crag.js';

export const meta = {
  id: 'bishapur/fortress', name: { fa: 'قلعه دختر بیشاپور', en: 'Fortress Qal\'eh Dokhtar' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 185, d: 220, h: 36 }, sources: ['NOTES.md#the-fortress', 'g1-plan1-fortress', 'g1-plan2-profile', 'p1-fig13', 'p1-fig8', 'sat-fort', 'q01', 'q02', 'q03', 'f248', 'f002', 'f252', 'f004'], budget: { tris: 900000 },
};
// all the masses at one fineness; yields between them
function* masses(whole, step) {
  const r = mulberry(8123), B = new Masonry(whole, step, r); let sd = 1; const blocks = TOWERS.map((t) => [t.poly, t.at, t.r]);
  B.covered = (x, z, top) => TOWERS.some((t) => (t.abs ? (t.then > top - 1.2) : false) && (t.poly ? inside(t.poly, x, z) : Math.hypot(x - t.at[0], z - t.at[1]) < t.r)) || WALLS.some((w) => w.abs && (w.then[0] ?? w.then) > top - 1.2 && nearest(w.pts, x, z).d ** 2 < 6);
  for (const w of WALLS) { sd += 3.7; if (w.fallen && !whole) continue; if (w.rock) { if (step > 1) { B.whole = false; B.wall(w, sd); B.whole = whole; } yield; continue; } B.wall(w, sd); yield; }   // (ribs of rock: near by made of slabs, steps(); from afar a worn mass, the same in both states)
  for (const t of TOWERS) { B.tower(t, sd += 3.7); yield; }
  const roofs = [];
  for (const R of ROOMS) {
    const c = R.p.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), g = R.p.map(([x, z]) => groundY(x, z)), top = Math.max(...g) * 0.6 + g.reduce((a, b) => a + b) / g.length * 0.4 + 3;
    for (const [i, [a, b, d]] of sides(R).entries()) {
      sd += 1.9; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], out = n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) > 0 ? 1 : -1;
      if (whole) { const o = { w: 0.75, abs: true, then: top }; if (d) { const k = (l - DOOR) / 2 / l; B.wall({ ...o, pts: [a, at(k)] }, sd); B.wall({ ...o, pts: [at(1 - k), b] }, sd + 0.6); roofs.push({ lintel: [at(k), at(1 - k)], y: Math.max(groundY(...at(0.5)) + 1.95, top - 1), top }); } else B.wall({ ...o, pts: [a, b] }, sd); }
      else { const hole = R.hole === i; B.wall({ pts: [a, b], w: hole ? 1.9 : 0.85, now: hole ? Math.max(3.1, R.h * 1.5) : [R.h, R.h * (0.5 + r() * 0.8), R.h][i % 3], on: 3, holes: hole ? (l > 7 ? [0.27, 0.73] : [0.5]).map((k) => [l * k, Math.min(2, l * 0.42), 2.1, out]) : null }, sd); }
    }
    if (whole) roofs.push({ p: R.p, y: top - 0.65 }); yield;
  }
  for (const l of LINES) { B.wall({ pts: l.pts, w: l.w, now: l.h, then: 2.3 }, sd += 1.9); yield; }
  B.roofs = roofs; return B;
}
const lint = (B, { lintel: [a, b], y, top }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = -uz * 0.375, nz = ux * 0.375, A = [a[0] - ux * 0.1, a[1] - uz * 0.1], E = [b[0] + ux * 0.1, b[1] + uz * 0.1]; const ring = [[-1, y], [1, y], [1, top], [-1, top], [-1, y]]; B.sheet(1, 4, (i, j) => { const [s, h] = ring[j], p = i ? E : A; return [p[0] + nx * s, h, p[1] + nz * s, i * l, h + s * 0.4, j === 0 || j === 1 || j === 4 ? 0.55 : 0.95]; }, true); };
function roofMesh(roofs) {   // flat earth roofs behind the walls' tops, which stand round them as a low parapet
  const P = [], N = [], q = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); N.push(...n); } };
  for (const { p, y } of roofs) if (p) { const c = p.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]), big = p.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / l * 0.1, z + (z - c[1]) / l * 0.1]; }); let s = 0; for (let i = 0; i < 4; i++) { const a = big[i], b = big[(i + 1) % 4]; s += a[0] * b[1] - b[0] * a[1]; } const o = s > 0 ? [...big].reverse() : big, up = o.map(([x, z]) => [x, y + 0.24, z]), lo = o.map(([x, z]) => [x, y - 0.06, z]); q(up[0], up[1], up[2], up[3], [0, 1, 0]); q(lo[3], lo[2], lo[1], lo[0], [0, -1, 0]); for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, dx = o[k][0] - o[i][0], dz = o[k][1] - o[i][1], l = Math.hypot(dx, dz); q(lo[i], lo[k], up[k], up[i], [-dz / l, 0, dx / l]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); const m = new Mesh(g, new MeshStandardMaterial({ color: 0xb79c74, roughness: 1 })); m.name = 'fortress-roofs'; m.castShadow = m.receiveShadow = true; return m;
}
function merlons(L, mat) { const im = new InstancedMesh(merlon(), mat, L.length), o = new Object3D(); L.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); im.name = 'fortress-merlons'; return im; }

// a grain of stones and joints for the far masses, without a picture
const grain = `float wH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float wN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0); return mix(mix(mix(wH(i), wH(i + e.yxx), f.x), mix(wH(i + e.xyx), wH(i + e.yyx), f.x), f.y), mix(mix(wH(i + e.xxy), wH(i + e.yxy), f.x), mix(wH(i + e.xyy), wH(i + e.yyy), f.x), f.y), f.z); }`;
// the light the sunlit ground throws back, on a plain material too
const lit = (m, b, g) => { m.onBeforeCompile = (sh) => { sh.uniforms.uBounce = b; if (g) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWq = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;\n' + grain).replace('#include <color_fragment>', '#include <color_fragment>\n { float px = clamp(length(vViewPosition) / 700.0, 0.0, 1.0); diffuseColor.rgb *= (0.62 + 0.76 * mix(wN(vWq * vec3(1.6, 3.4, 1.6)), 0.5, px)) * (0.75 + 0.5 * wN(vWq * vec3(0.35, 0.22, 0.35))); }'); }
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;'); }; m.customProgramCacheKey = () => 'bsp-fort-lit' + (g ? 'g' : ''); };

// seven stones lying together within a metre and a half
const Y = new Vector3(0, 1, 0), up = new Vector3();
const handful = (r) => mergeGeometries(Array.from({ length: 7 }, (_, i) => { const g = cobble(51 + i, 0), s = 0.12 + Math.pow(r(), 1.5) * 0.24, a = r() * 6.3, d = Math.sqrt(r()) * 0.85; g.rotateX((r() - 0.5) * 0.7); g.scale(s * 1.3, s * 0.75, s); g.rotateY(r() * 6.3); g.translate(Math.cos(a) * d, s * 0.2, Math.sin(a) * d); return g; }));

// from afar: some 12 000 triangles in one mesh, no picture on it
export function* far(ctx = {}) {
  const whole = ctx.era === 'complete', G = new Group(), g = masses(whole, 1.7); let q; while (!(q = g.next()).done) if (Math.random() < 0.15) yield; const B = q.value; for (const r of B.roofs) if (r.lintel) lint(B, r);
  const m = new MeshStandardMaterial({ color: new Color(...(whole ? [0.6, 0.505, 0.375] : [0.35, 0.3, 0.24])), roughness: 1, vertexColors: true }), b = m.userData.bounce = { value: new Color(0, 0, 0) };
  lit(m, b, true);
  const M = new Mesh(B.geometry(), m); M.name = 'fortress-far'; G.add(M); if (whole) { G.add(merlons(B.merl, m)); G.add(roofMesh(B.roofs)); } G.name = 'fortress-far'; G.traverse((o) => { o.userData.noCollide = o.userData.whole = true; });   /* (whole: it is the far level itself, ../far/ takes nothing more from it) */ G.userData.mat = m; return G;
}
export function* steps(ctx = {}) {
  const whole = ctx.era === 'complete', G = new Group(), r = mulberry(91), o = new Object3D(), c = new Color(); G.name = 'fortress'; yield* stoneSteps(ctx.stoneWork); yield;
  const g = masses(whole, 0.32); let q; while (!(q = g.next()).done) yield; const B = q.value; for (const e of B.roofs) if (e.lintel) lint(B, e);
  const mat = stoneMat(whole), M = new Mesh(B.geometry(), mat); M.name = 'fortress-masonry'; M.castShadow = M.receiveShadow = true; G.add(M); yield;
  if (whole) { G.add(merlons(B.merl, mat)); G.add(roofMesh(B.roofs)); }
  { const box = new BoxGeometry(0.15, 0.55, 0.12), im = new InstancedMesh(box, new MeshStandardMaterial({ color: 0x17120d, roughness: 1 }), B.slits.length); B.slits.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.name = 'fortress-slits'; G.add(im); } yield;
  // loose stones: on the broken tops, fallen at the walls' feet and rolled down the slope, strewn over the whole hill (f248, q01)
  const big = [], small = [], tufts = [], ledges = [], y = (x, z) => cragTop(x, z) ?? B.g(x, z), hit = solids(whole), free = (x, z) => x > SKIRT[0] && x < SKIRT[1] && z > SKIRT[2] && z < SKIRT[3] && Math.abs(nearest(ROAD, x, z).d) > 6 && Math.abs(nearest(HIGHWAY, x, z).d) > 14 && rockS(x, z).d > 2;
  const put = (x, h, z, s, t) => (s > 0.24 ? big : small).push([x, h, z, s, t]);
  if (!whole) {
    for (const [x, h, z] of B.tops) if (r() < 0.62) put(x + (r() - 0.5) * 0.2, h + 0.03, z + (r() - 0.5) * 0.2, 0.13 + Math.pow(r(), 1.7) * 0.27, 0.95); yield;
    for (const [x, z, nx, nz, H] of B.feet) for (let k = Math.round(r() * (1.2 + H * 1.1)); k > 0; k--) { const d = Math.pow(r(), 1.8) * (1.4 + H * 0.65), e = (r() - 0.5) * 1.4, a = x + nx * d - nz * e, b = z + nz * d + nx * e; if (!free(a, b)) continue; const s = 0.12 + Math.pow(r(), 2) * 0.48; put(a, y(a, b) + s * 0.22, b, s, 1); } yield;
  }
  for (let i = 0; i < (whole ? 11000 : 80000); i++) { if (!(i % 900)) yield; const x = SKIRT[0] + r() * (SKIRT[1] - SKIRT[0]), z = SKIRT[2] + r() * (SKIRT[3] - SKIRT[2]); if (r() > rubbleAt(x, z, fbm) * 1.1 || !free(x, z) || hit(x, z)) continue; const s = 0.09 + Math.pow(r(), 2.1) * (whole ? 0.3 : 0.52); put(x, y(x, z) + s * 0.2, z, s, 1); }
  // the ribs of rock: broken edges of steep beds, slab behind slab along the rib
  for (const w of WALLS) if (w.rock) for (let i = 1; i < w.pts.length; i++) { const [a, b] = [w.pts[i - 1], w.pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let s = 0; s < l; s += 0.2) { const t = s / l, h = w.now[i - 1] + (w.now[i] - w.now[i - 1]) * t, e = (r() - 0.5) * 2.6, x = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * e, z = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * e, H = h * (0.3 + Math.pow(r(), 1.4) * 0.85) * (1 - Math.abs(e) * 0.36) * (0.45 + 1.1 * fbm(x * 0.3, z * 0.3, 2)); ledges.push([x, y(x, z), z, dir + (r() - 0.5) * 0.35, 0.8 + r() * 1.1, Math.max(0.4, H), 0.4 + r() * 0.45]); } }
  if (!whole) for (const w of WALLS) if (w.fallen) for (let i = 1; i < w.pts.length; i++) { const [a, b] = [w.pts[i - 1], w.pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = Math.round(l * 5); k > 0; k--) { const t = r(), e = (r() - 0.35) * 6, x = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * e, z = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * e, s = 0.14 + Math.pow(r(), 1.7) * 0.42; if (free(x, z) && !hit(x, z)) put(x, y(x, z) + s * 0.2, z, s, 1); } }
  if (!whole) for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, d = SINK[1] * (0.75 + r() * 0.35), x = SINK[0][0] + Math.cos(a) * d, z = SINK[0][1] + Math.sin(a) * d; big.push([x, y(x, z) + 0.1, z, 0.5 + r() * 0.5, 1.05]); }
  for (let i = 0; i < 70000; i++) { if (!(i % 900)) yield; const x = SKIRT[0] + r() * (SKIRT[1] - SKIRT[0]), z = SKIRT[2] + r() * (SKIRT[3] - SKIRT[2]); if (!free(x, z) || hit(x, z) || fbm(x * 0.06 + 5, z * 0.06, 3) + (r() - 0.5) * 0.22 < 0.47) continue; tufts.push([x, y(x, z) - 0.02, z, 0.7 + r() * 0.9, r() < 0.42]); }
  const stone = ctx.stone || new MeshStandardMaterial({ color: 0xefe3ce, roughness: 0.95 });
  const set = ([x, h, z, s, t], i, m) => { o.position.set(x, h, z); o.rotation.set((r() - 0.5) * 0.7, r() * 6.3, (r() - 0.5) * 0.7); o.scale.set(s * (0.85 + r() * 0.6), s * (0.42 + r() * 0.33), s * (0.8 + r() * 0.4)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const k = r(), v = t * (0.7 + r() * 0.42); m.setColorAt(i, k < 0.2 ? c.setRGB(v * 0.92, v * 0.94, v * 0.95) : k < 0.35 ? c.setRGB(v, v * 0.92, v * 0.8) : c.setRGB(v, v * 0.98, v * 0.93)); };
  const parts = [];
  for (let v = 0; v < 3; v++) { parts.push(scatter(big.filter((_, i) => i % 3 === v), cobble(v + 21, 1), stone, set, { cell: 26, range: 300, name: 'fortress-stones', shadow: true })); yield; }
  for (let v = 0; v < 2; v++) { parts.push(scatter(small.filter((_, i) => i % 2 === v), cobble(v + 31, 0), stone, set, { cell: 20, range: 120, name: 'fortress-stones' })); yield; }
  if (!whole) for (let v = 0; v < 2; v++) { parts.push(scatter(B.proud.filter((_, i) => i % 2 === v), cobble(v + 41, 1), stone, ([x, h, z, a, s, t], i, m) => { o.position.set(x, h, z); o.rotation.set((r() - 0.5) * 0.3, a, (r() - 0.5) * 0.4); o.scale.set(s * (1.1 + r() * 0.9), s * (0.75 + r() * 0.5), 0.2 + r() * 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const k = r(), q = t * (0.62 + r() * 0.4); m.setColorAt(i, k < 0.25 ? c.setRGB(q * 0.92, q * 0.92, q * 0.9) : c.setRGB(q, q * 0.95, q * 0.86)); }, { cell: 14, range: 62, name: 'fortress-face-stones' })); yield; }
  for (let v = 0; v < 2; v++) { parts.push(scatter(ledges.filter((_, i) => i % 2 === v), cobble(v + 61, 1), stone, ([x, h, z, a, sx, sy, sz], i, m) => { o.position.set(x, h + sy * 0.32, z); o.rotation.set((r() - 0.5) * 0.3, a, 0.2 + (r() - 0.5) * 0.35); o.scale.set(sx, sy * 0.85, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const q = 0.62 + r() * 0.36; m.setColorAt(i, c.setRGB(q, q * 0.95, q * 0.86)); }, { cell: 40, range: 700, name: 'fortress-ribs', shadow: true })); yield; }
  // the carpet of small rubble between them, seven to a piece
  if (!whole) { const L = []; for (let i = 0; i < 90000 && L.length < 24000; i++) { if (!(i % 900)) yield; const x = SKIRT[0] + 40 + r() * (SKIRT[1] - SKIRT[0] - 40), z = SKIRT[2] + r() * (SKIRT[3] - SKIRT[2]); if (r() > rubbleAt(x, z, fbm) * 1.5 || !free(x, z) || hit(x, z)) continue; const h = y(x, z); L.push([x, h, z, (y(x + 0.6, z) - y(x - 0.6, z)) / 1.2, (y(x, z + 0.6) - y(x, z - 0.6)) / 1.2]); }
    for (let v = 0; v < 2; v++) { parts.push(scatter(L.filter((_, i) => i % 2 === v), handful(r), stone, ([x, h, z, gx, gz], i, m) => { up.set(-gx, 1, -gz).normalize(); o.position.set(x, h, z); o.quaternion.setFromUnitVectors(Y, up); o.rotateY(r() * 6.3); o.scale.setScalar(0.75 + r() * 0.6); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(1, 0.95, 0.86).multiplyScalar(0.72 + r() * 0.4)); }, { cell: 14, range: 80, name: 'fortress-rubble' })); yield; } }
  parts.push(scatter(tufts, tuftGeometry(r, 16, 0.05, 0.2, 0.01, 0.24), swayMat(), ([x, h, z, s, green], i, m) => { o.position.set(x, h, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s, s * (0.7 + r() * 0.5), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, (green ? c.setRGB(0.29, 0.36, 0.13) : c.setRGB(0.66, 0.55, 0.33)).multiplyScalar(0.7 + r() * 0.5)); }, { cell: 16, range: 52, name: 'fortress-grass' }));
  for (const p of parts) G.add(p); G.userData = { mat, near: (cam) => { for (const p of parts) p.userData.near(cam); } }; return G;
}
// by itself: the whole of it, set down round its own middle
export function build(ctx = {}) { const g = steps(ctx); let q; while (!(q = g.next()).done); const G = new Group(); q.value.position.set(-900, -45, 215); G.add(q.value); return G; }
