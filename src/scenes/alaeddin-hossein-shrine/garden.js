// The garden of the seminary (photos ap-seminary-1, ap-seminary-2): one great dark broadleaf tree beside the pool, evergreen
// orange-like trees and dense shrubs in the beds, a vine yellowing on a trellis of pale pipes, low
// stone blocks, and the long blue pool with its water. Trunks and limbs grow out of one another; every leaf is a leaf.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { gardenLight } from './garden-light.js';
import { Bag, box } from './kit.js';
import { RANGE } from './rooms-plan.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/garden', name: { fa: 'درختان، داربست مو و حوض مدرسه', en: "The seminary's trees, vine trellis and pool" },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 12, d: 19, h: 9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-seminary', 'reference photos ap-seminary-1, ap-seminary-2 (SOURCES.md)'],
  budget: { tris: 220000 },
};
const Y = RANGE.court, UP = new Vector3(0, 1, 0);
export const POOL = { x0: -48.9, x1: -45.9, z0: -8.5, z1: 1.5, rim: 0.25, deep: 0.42 };
export const BEDS = [[-54, -50.2, -12.4, 5.9], [-44.6, -42.9, -8.6, 5.9]];
// a spray: nine pointed leaves round a twig, 0.3 m across; local +y looks out of the crown
function spray(seed, wide) {
  const R = rng(seed), P = [], N = [], C = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + R() * 0.6, o = 0.02 + R() * 0.1, y0 = (R() - 0.5) * 0.1, L = 0.085 + R() * 0.06, w = L * wide, e = (R() - 0.35) * 0.9, c = Math.cos(a), s = Math.sin(a), at = (l, q, d) => [c * (o + l * Math.cos(e)) - s * q, y0 + l * Math.sin(e) + d, s * (o + l * Math.cos(e)) + c * q], b = at(0, 0, 0), t = at(L, 0, -0.012), l = at(L * 0.48, w, 0.016), r = at(L * 0.48, -w, 0.016), k = 0.72 + R() * 0.5;
    for (const [T, m] of [[[b, t, l], 1], [[b, r, t], 0.86]]) for (const p of T) { P.push(...p); N.push(c * 0.45, 0.9, s * 0.45); C.push(k * m, k * m, k * m * 0.9); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
// four leaves of a vine (1474-1): a hand's breadth, five lobes with bays between, hanging from their stalks, a little cupped, edges paler
function grape(seed) {
  const R = rng(seed), P = [], N = [], C = [], E = [[0, 0.16], [0.5, 0.5], [0.85, 0.42], [1.2, 0.74], [1.62, 0.5], [2.15, 0.88], [2.66, 0.6], [Math.PI, 1.0]], rim = [...E, ...E.slice(1, -1).reverse().map(([a, r]) => [2 * Math.PI - a, r])];
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + R(), S = 0.062 + R() * 0.03, c = Math.cos(a), s = Math.sin(a), tip = -0.5 - R() * 0.9, o = 0.02 + R() * 0.07, y0 = (R() - 0.5) * 0.13, k = 0.78 + R() * 0.4, at = (b, r) => { const l = -Math.cos(b) * r * S, q = Math.sin(b) * r * S, d = -0.25 * r * r * S; return [c * (o + (l + S * 0.2) * Math.cos(tip)) - s * q, y0 + (l + S * 0.2) * Math.sin(tip) + d, s * (o + (l + S * 0.2) * Math.cos(tip)) + c * q]; }, n = [c * 0.5, 0.82, s * 0.5];
    for (let j = 0; j < rim.length; j++) { const p = rim[j], q = rim[(j + 1) % rim.length], m = j % 2 ? 0.92 : 1; for (const [v, e] of [[at(0, 0), 0.8], [at(...p), 1.06], [at(...q), 1.06]]) { P.push(...v); N.push(...n); C.push(k * m * e, k * m * e, k * m * e * 0.9); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
// a limb through a line of points, tapering from r0 to r1; uv in metres
function limb(pts, r0, r1, n = 7) {
  const P = [], N = [], U = [], rings = pts.map((p, i) => { const d = new Vector3().subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(0, i - 1)]).normalize(), a = new Vector3(0.31, 0.2, 0.93).cross(d).normalize(), b = d.clone().cross(a), r = r0 + (r1 - r0) * i / (pts.length - 1); return Array.from({ length: n + 1 }, (_, k) => { const t = k / n * Math.PI * 2, q = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [p.clone().addScaledVector(q, r * (1 + 0.09 * Math.sin(t * 3 + i))), q, k / n]; }); }); let s = 0;
  for (let i = 0; i < rings.length - 1; i++) { const l = pts[i].distanceTo(pts[i + 1]); for (let k = 0; k < n; k++) for (const [ri, ki] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const [p, q, u] = rings[i + ri][k + ki]; P.push(p.x, p.y, p.z); N.push(q.x, q.y, q.z); U.push(u, s + ri * l); } s += l; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
// a tree: the trunk bends and forks; each limb starts inside the one it grows from; sprays stand round the outer twigs
function tree(o) {
  const R = rng(o.seed), W = [], S = [], q = (k) => (R() - 0.5) * 2 * k, top = o.y + o.h;
  const grow = (p, d, len, r, depth) => { const pts = [p.clone()], n = 4; let c = p.clone(), e = d.clone(); for (let i = 0; i < n; i++) { e.add(new Vector3(q(0.2), (o.lift ?? 0.12) + q(0.1), q(0.2))).normalize(); c = c.clone().addScaledVector(e, len / n); if (c.y > top - 0.3) c.y = top - 0.3; pts.push(c); } const r1 = r * 0.62; W.push(limb(pts, r, r1, depth > 2 ? 5 : 8));
    if (depth >= o.depth) { for (const f of [2, 3, 4]) for (let i = 0; i < o.tuft; i++) { const a = new Vector3(q(1), q(0.85) + 0.15, q(1)); if (a.lengthSq() > 1) a.normalize(); S.push([pts[f].clone().addScaledVector(a, o.puff)]); } return; }
    const k = depth === 0 ? o.fork : 3; for (let i = 0; i < k; i++) { const a = i / k * 6.283 + q(0.5) + depth, t = new Vector3(Math.cos(a), 0.55 + R() * 0.5, Math.sin(a)).multiplyScalar(o.open).add(e).normalize(), from = i === 0 ? pts[n] : pts[n].clone().lerp(pts[n - 1], R() * 0.8); grow(from, t, len * (0.62 + R() * 0.2), r1 * 0.86, depth + 1); } };
  const p0 = new Vector3(o.x, o.y - 0.15, o.z); W.push(limb([p0, p0.clone().setY(o.y + 0.12)], o.r * 1.7, o.r * 1.06, 9)); grow(p0.clone().setY(o.y + 0.05), new Vector3(o.lean ?? 0.08, 1, o.lean ?? -0.05).normalize(), o.trunk, o.r, 0);
  const c = new Vector3(); for (const s of S) c.add(s[0]); c.multiplyScalar(1 / S.length); let m = 0; for (const s of S) m = Math.max(m, s[0].distanceTo(c)); for (const s of S) { s[1] = s[0].clone().sub(c).add(new Vector3(0, 0.5, 0)).normalize(); s[2] = 0.42 + 0.58 * Math.min(1, s[0].distanceTo(c) / m * 1.25) * (0.75 + 0.25 * Math.max(0, s[1].y)); s[3] = o.size ?? 1; } return { wood: W, S };
}
// a dense shrub: sprays over a lumpy ball that stands on the ground, dark within; round = clipped smooth
function shrub(x, z, rx, h, n, seed, round) { const R = rng(seed), S = [], k = round ? 0.11 : 0.52, lump = (p) => 0.78 + 0.3 * Math.sin(p.x * 9 + seed) * Math.sin(p.y * 8 + seed * 2) * Math.sin(p.z * 9.5) + 0.22 * R(); for (let i = 0; i < n; i++) { const v = 1 - (i + 0.5) / n * 1.35, a = i * 2.39996, s = Math.sqrt(Math.max(0, 1 - v * v)), d = new Vector3(Math.cos(a) * s, v, Math.sin(a) * s), b = 1 + k * (Math.sin(a * 3.1 + v * 5 + seed) * 0.6 + R() - 0.7) + (R() < (round ? 0.03 : 0.1) ? 0.08 + R() * (round ? 0.06 : 0.26) : 0), at = new Vector3(x + d.x * rx * b, Y + Math.max(0.12, h * 0.42 + d.y * h * 0.58 * b), z + d.z * rx * b); S.push([at, d.clone().add(new Vector3(round ? 0 : (R() - 0.5) * 0.9, 0.35, round ? 0 : (R() - 0.5) * 0.9)).normalize(), (0.5 + 0.5 * Math.max(0, d.y + 0.55) / 1.55) * lump(at), round ? 0.8 : 1]); } return S; }
export function garden(ctx) {
  const { S, M } = shared(ctx), L = gardenLight(ctx), G = new Group(), B = new Bag('garden-stone'), R = rng(7), g0 = L.M, phone = shared(ctx).phone ? 0.5 : 1; G.name = 'garden';
  // sprays as copies of one shape: [place, outward, shade, size]; tint = two colours to mix
  const leafMat = L.patch(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), 'leaf'); { const f = leafMat.onBeforeCompile; leafMat.onBeforeCompile = (sh, r) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); f.call(leafMat, sh, r); }; }
  const shapes = [spray(3, 0.27), spray(9, 0.42), grape(5)], mats = [], leaves = (list, tint, shape, shadow = true) => { const Q = list.map((s) => [R(), s]).sort((a, b) => a[0] - b[0]).map((a) => a[1]).slice(0, Math.ceil(list.length * phone)), im = new InstancedMesh(shapes[shape], leafMat, Q.length), m = new Matrix4(), q = new Quaternion(), t = new Quaternion(), v = new Vector3(), c = new Color(), a = new Color(tint[0]), b = new Color(tint[1]); Q.forEach(([p, d, k, z], i) => { q.setFromUnitVectors(UP, d); t.setFromAxisAngle(UP, R() * 6.283); q.multiply(t); const e = z * (0.72 + R() * 0.45) / Math.sqrt(phone); im.setMatrixAt(i, m.compose(p, q, v.set(e, e, e))); im.setColorAt(i, c.copy(a).lerp(b, R() * (tint[2] ?? 0.5) + (k > 0.85 ? 0.25 : 0)).multiplyScalar(k)); }); im.castShadow = shadow; im.receiveShadow = true; im.userData.noCollide = true; im.userData.full = Q.length; im.computeBoundingSphere(); mats.push(im); G.add(im); };
  const bark = L.patch(new MeshStandardMaterial({ map: barkSheet(), roughness: 0.95 }), 'bark'), wood = [], stems = [];
  // the great tree west of the pool and the three evergreens stand in yard-trees.js (GARDEN), with the forest's own twigs
  const T = [];
  for (const [o, tint, k] of T) { const t = tree(o); wood.push(...t.wood); stems.push(limb([new Vector3(o.x, o.y, o.z), new Vector3(o.x, o.y + 1.9, o.z)], o.r * 1.5, o.r * 1.3, 6)); leaves(t.S, tint, k); }
  // shrubs crowd the beds (the clipped round bush of ap-seminary-1 is gone on 1474-1, May 2025); two pots of leafy shrubs on the terrace of the south side
  const core = [], bush = (x, z, rx, h, n, seed, tint, round) => { leaves(shrub(x, z, rx, h, Math.round(n * 2.5), seed, round).map((q) => [q[0], q[1], q[2], q[3] * 0.62]), tint, 0); core.push(new SphereGeometry(1, 14, 10).scale(rx * 0.86, h * 0.5, rx * 0.86).translate(x, Y + h * 0.42, z)); };
  for (const [x, z, r, h, n, i] of [[-43.9, 4.5, 0.62, 1.05, 700, 5], [-43.7, 2.5, 0.72, 1.5, 800, 1], [-43.8, -1.6, 0.75, 1.7, 850, 2], [-43.75, -3.5, 0.78, 1.35, 800, 3], [-43.7, -7.6, 0.75, 1.3, 760, 4], [-53, 4.4, 0.95, 1.5, 1000, 6], [-51.3, 4.7, 0.85, 1.15, 800, 7], [-53.1, 1.7, 0.8, 1.2, 760, 8], [-51.2, 1.9, 0.75, 0.95, 640, 9], [-51.1, -3.4, 0.8, 1.05, 700, 10], [-53.1, -4.6, 0.85, 1.4, 820, 12], [-51.2, -6.2, 0.8, 1.2, 740, 13], [-51.1, -8.8, 0.8, 1.05, 700, 14], [-52.9, -11.4, 0.85, 1.35, 800, 15], [-51.2, -11.4, 0.8, 1.1, 700, 16]]) bush(x, z, r, h, n, i, i % 3 ? ['#3f6a30', '#7a9c4a', 0.6] : ['#4f7434', '#9aa656', 0.6], false);
  G.add(new Mesh(mergeGeometries(core.map((g) => g.toNonIndexed())), L.patch(new MeshLambertMaterial({ color: '#24381a' }), 'core')));
  // the trellis over the way east of the pool: pale pipes, a grapevine on them turning yellow
  { const x0 = -45.45, x1 = -42.95, y = Y + 2.45, zs = [-6.6, -3.2, 0.2, 3.4], pipe = (a, b, r = 0.026) => wood0.push(limb([a, b], r, r, 8)), wood0 = [], V = (x, h, z) => new Vector3(x, h, z), vine = []; for (const z of zs) { for (const x of [x0, x1]) pipe(V(x, Y, z), V(x, y, z), 0.032); pipe(V(x0 - 0.12, y, z), V(x1 + 0.12, y, z)); } for (const x of [x0, x0 + 0.83, x0 + 1.67, x1]) pipe(V(x, y + 0.03, zs[0] - 0.1), V(x, y + 0.03, zs[3] + 0.1), 0.02);
    const m = L.patch(new MeshStandardMaterial({ color: '#d5d3c6', roughness: 0.5, metalness: 0.15 }), 'pipe'), p = new Mesh(mergeGeometries(wood0), m); p.castShadow = true; p.userData.noCollide = true; G.add(p); for (const z of zs) for (const x of [x0]) stems.push(limb([V(x, Y, z), V(x, y, z)], 0.045, 0.045, 5));
    for (const [z, s] of [[-6.4, 1], [3.2, -1]]) { const pts = [V(x1 - 0.1, Y - 0.05, z)]; for (let i = 1; i < 6; i++) pts.push(V(x1 - 0.1 + Math.sin(i * 1.9) * 0.07, Y + i * 0.5, z + Math.cos(i * 1.3) * 0.08)); for (let i = 1; i < 7; i++) pts.push(V(x1 - 0.3 * i, y + 0.07 + Math.sin(i) * 0.03, z + s * i * 0.55)); wood.push(limb(pts, 0.045, 0.016, 6)); }
    for (let i = 0; i < 2300; i++) { const x = x0 - 0.15 + R() * (x1 - x0 + 0.3), z = zs[0] + R() * (zs[3] - zs[0]), th = Math.sin(x * 2.3 + z * 1.1) + Math.sin(z * 1.9 - x); if (th < -0.9 && R() < 0.8) continue; const hang = R() < 0.3 ? R() * R() * 0.7 : 0; vine.push([V(x, y + 0.04 + R() * R() * 0.34 - hang, z), V((R() - 0.5) * 0.7, 1, (R() - 0.5) * 0.7).normalize(), 0.7 + R() * 0.3, 0.95]); } leaves(vine, ['#4c7030', '#a08a3c', 0.6], 2); }
  { const w = new Mesh(mergeGeometries(wood), bark); w.castShadow = w.receiveShadow = true; w.userData.noCollide = true; G.add(w); }
  // fallen leaves and earth in the beds, their curbs, a few low stone blocks (ap-seminary-2)
  for (const [a, b, c, e] of BEDS) { B.add(earth(L), box(a, b, Y, Y + 0.09, c, e)); for (const [p, q, r, s] of [[a - 0.14, b + 0.14, c - 0.14, c], [a - 0.14, b + 0.14, e, e + 0.14], [a - 0.14, a, c, e], [b, b + 0.14, c, e]]) B.add(g0.render, box(p, q, Y, Y + 0.16, r, s)); } for (const [x, z, w, d, h] of [[-45.2, 6.6, 0.36, 0.3, 0.36], [-49.8, 3.4, 0.4, 0.34, 0.34], [-42.0, 5.2, 0.5, 0.32, 0.26]]) B.add(g0.render, box(x - w / 2, x + w / 2, Y, Y + h, z - d / 2, z + d / 2));
  // the pool: a painted basin 0.42 m deep, its rim, and the water a hand below the rim
  const { x0, x1, z0, z1, rim: r, deep } = POOL, yb = Y - deep, yt = Y + 0.24, yw = Y + 0.1; for (const [a, b, c, e] of [[x0 - r, x1 + r, z0 - r, z0], [x0 - r, x1 + r, z1, z1 + r], [x0 - r, x0, z0, z1], [x1, x1 + r, z0, z1]]) B.add(g0.render, box(a, b, Y - 0.1, yt, c, e)); for (const [a, b, c, e] of [[x0, x1, z0, z0 + 0.012], [x0, x1, z1 - 0.012, z1], [x0, x0 + 0.012, z0, z1], [x1 - 0.012, x1, z0, z1]]) B.add(g0.poolBlue, box(a, b, yb, yt - 0.03, c, e)); B.add(g0.poolFloor, box(x0, x1, yb - 0.02, yb, z0, z1));
  const water = pool(S); { const w = new Mesh(box(x0, x1, yw - 0.001, yw, z0, z1), water); w.userData.noCollide = true; w.renderOrder = 2; w.receiveShadow = true; G.add(w); }
  const trees = new Set(mats.slice(0, T.length)), low = G.children.filter((o) => !trees.has(o) && !(o.material === bark));
  const st = B.group(); G.add(st); const block = new Mesh(mergeGeometries([box(x0, x1, yb, Y + 1.2, z0, z1), ...stems.map((g) => { g.deleteAttribute('uv'); const q = g; q.setAttribute('uv', new Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; })]), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); block.name = 'garden-stops'; void M;   // seen by the walking grid only
  G.userData = { solids: [st, block], update(t) { const eye = G.userData.eye; if (!ctx.STILL) water.userData.uT.value = t; const d = eye ? Math.hypot(eye.x + 48, eye.z + 2) : 0; for (const m of mats) m.count = Math.ceil(m.userData.full * (d < 30 ? 1 : d < 60 ? 0.6 : 0.35));
    // what grows lower than the walls is drawn only for an eye in the garden, over the walls, or before the way in
    const near = !eye || eye.x < -40.5 || (eye.y > 4.6 && !(eye.x < -34 && eye.y < 5.4)) || (eye.z > -20 && eye.z < -3 && eye.x < -8 && eye.y < 3.2); for (const o of low) o.visible = near; } }; G.add(block); return G;
}
function barkSheet() { const [c, g] = canvas(128, 256), R = rng(19); g.fillStyle = '#6d5c49'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${R() < 0.55 ? '44,34,26' : '150,132,110'},${0.15 + R() * 0.3})`; g.fillRect(R() * 128, R() * 256, 1 + R() * 3, 8 + R() * 34); } return tex(c); }
let EARTH = null; const earth = (L) => { if (EARTH) return EARTH; const [c, g] = canvas(256, 256), R = rng(29); g.fillStyle = '#5b4632'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const k = R(); g.fillStyle = k < 0.5 ? `rgba(40,28,18,${R() * 0.5})` : k < 0.8 ? `rgba(126,102,74,${R() * 0.5})` : `rgba(${150 + R() * 40 | 0},${120 + R() * 30 | 0},50,${R() * 0.8})`; g.beginPath(); g.ellipse(R() * 256, R() * 256, 1 + R() * 3.4, 1 + R() * 1.6, R() * 3, 0, 7); g.fill(); } EARTH = L.patch(new MeshStandardMaterial({ map: tex(c), roughness: 1 }), 'earth'); return EARTH; };
// still water: small waves in the shader, the sky's mirror stronger at a low angle, the painted floor seen through it
function pool(S) {
  const m = new MeshStandardMaterial({ color: '#2f7488', roughness: 0.06, metalness: 0, transparent: true, depthWrite: false, envMap: S.env.day, envMapIntensity: 1 }), uT = { value: 0 }; m.userData = { shrineEnv: true, envDay: 1.1, envNight: 0.7 }; m.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uT;').replace('#include <normal_fragment_maps>', `vec2 wp = vWp.xz; vec2 gw = vec2(0.0); for (int i = 0; i < 5; i++) { float a = float(i) * 1.7 + 0.4, k = 3.2 + float(i) * 2.9; vec2 d = vec2(cos(a), sin(a)); gw += d * cos(dot(wp, d) * k + uT * (0.7 + 0.35 * float(i)) + float(i)) * 0.016; } normal = normalize((viewMatrix * vec4(gw.x, 1.0, gw.y, 0.0)).xyz);
    float ca = sin(wp.x * 13.0 + sin(wp.y * 9.0 + uT * 0.8) * 1.7 + sin(wp.y * 3.1)) + sin(wp.y * 12.0 + sin(wp.x * 11.0 - uT * 0.6) * 1.9 + sin(wp.x * 2.3) * 2.0); ca = pow(clamp(1.0 - abs(ca) * 0.8, 0.0, 1.0), 3.0); float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0); diffuseColor.rgb += vec3(0.35, 0.45, 0.42) * ca * 0.08; diffuseColor.a = mix(0.36 + 0.07 * ca, 0.94, fr);`); }; m.customProgramCacheKey = () => 'alaeddin-garden-pool'; m.userData.uT = uT; return m;
}
export function build(ctx) { return garden(ctx); }
