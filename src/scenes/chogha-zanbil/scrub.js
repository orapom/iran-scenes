// What grows and lies on the plain of Dur-Untash: camel-thorn and jujube scrub in rounded green bushes, small green shoots,
// dry tussocks (photo r51), stones and crumbs of brick near the visitor; date palms and tamarisks by the old city.
// Everything is instanced; the small things lie in a square of tiles that follows the eye.
import { GULLY, STREAM } from './gully.js';
import { Matrix4, InstancedMesh, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, MeshStandardMaterial, Object3D, Color, DoubleSide, Group, DynamicDrawUsage } from 'three';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { U, HEAD, WIND, addUniforms, hazeFrag } from './shade.js';
import { inHollow } from './land.js';
import { meadow } from './grass.js';
import { TEMPLES } from './temples.js';
import { PALACES } from './palaces.js';
import { TEMENOS, TEMENOS_GATES, OUTER, OUTER_GATES, WAYS, TRACK, SITES, inside, nearest } from './plan.js';

export const meta = {
  id: 'chogha-zanbil/scrub', name: { fa: 'بوته‌ها، سنگ‌ها و نخل‌ها', en: 'Scrub, stones and palms' }, kind: 'plant', place: 'chogha-zanbil', made: 'code',
  size: { w: 2.4, d: 2.4, h: 1.6 }, sources: ['NOTES.md#plants'], budget: { tris: 180000 },
};
const leafy = (key) => {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, side: DoubleSide });
  m.onBeforeCompile = (sh) => { addUniforms(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n uniform float uTime; ${WIND}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3]); vec2 wd = windAt(ip); float k = position.y * position.y * 0.05; transformed.x += wd.x * k + sin(uTime * 4.0 + position.x * 9.0 + ip.x) * 0.006 * position.y; transformed.z += wd.y * k;
      #endif`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.55));')); };
  m.customProgramCacheKey = () => 'cz-leaf-' + key; return m;
};
class Leaves { constructor() { this.p = []; this.n = []; this.c = []; }
  tri(a, b, c, n, col) { for (const v of [a, b, c]) { this.p.push(...v); this.n.push(...n); this.c.push(...col); } }
  geo() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); return g; } }
// a rounded bush of many small leaves on thin twigs, denser and darker inside
function bush(seed, n, leaf, green) {
  const R = rng(seed), L = new Leaves(), lobes = Array.from({ length: 9 }, () => { const a = R() * 6.28, r = R() * 0.62; return [Math.cos(a) * r, 0.32 + R() * 0.42, Math.sin(a) * r, 0.34 + R() * 0.26]; });
  for (let i = 0; i < n; i++) {
    const b = lobes[Math.floor(R() * 9)], u = R() * 2 - 1, a = R() * 6.28, q = Math.sqrt(1 - u * u), k = 0.72 + 0.34 * R(), x = b[0] + Math.cos(a) * q * b[3] * k, y = Math.max(0.03, b[1] + u * b[3] * k), z = b[2] + Math.sin(a) * q * b[3] * k;
    const t = R() * 6.28, f = R() * 6.28, dx = Math.cos(t) * leaf, dz = Math.sin(t) * leaf, up = (0.3 + R()) * leaf, sh = (0.35 + 0.65 * Math.min(1, y / 0.9)) * (0.7 + 0.45 * R()) * (0.55 + 0.45 * (k - 0.72) / 0.34);
    L.tri([x - dx, y, z - dz], [x + dx, y + up * 0.3, z + dz], [x + Math.cos(f) * leaf, y + up, z + Math.sin(f) * leaf], [Math.cos(a) * q * 0.6, 0.6 + u * 0.4, Math.sin(a) * q * 0.6], green.map((v) => v * sh));
  }
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 0.3 + R() * 0.55, h = 0.4 + R() * 0.6; L.tri([-0.012, 0, 0], [0.012, 0, 0.01], [Math.cos(a) * r, h, Math.sin(a) * r], [0, 1, 0], [0.16, 0.11, 0.07]); }
  return L.geo();
}
function tuft(seed, n, h, col, spread = 0.16, wide = 0.006) {
  const R = rng(seed), L = new Leaves();
  for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R() * spread * 0.4, b = a + (R() - 0.5), l = h * (0.5 + 0.6 * R()), o = spread * (0.5 + R()), w = wide * (1 + R()), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.7 + 0.5 * R(), c = col.map((v) => v * s);
    L.tri([x - Math.sin(b) * w, 0, z + Math.cos(b) * w], [x + Math.sin(b) * w, 0, z - Math.cos(b) * w], [x + Math.cos(b) * o, l, z + Math.sin(b) * o], [0, 1, 0], c); }
  return L.geo();
}
// a date palm: a ringed trunk and arching fronds of narrow leaflets
export function palm(seed) {
  const R = rng(seed), L = new Leaves(), H = 6.5 + R() * 2, S = 8, K = 26, rad = (j, v) => 0.21 + 0.035 * v + 0.07 * Math.exp(-j * 0.5) - 0.0022 * j;   // (the stubs of cut fronds: short rings that widen upwards)
  for (let j = 0; j < K; j++) for (let i = 0; i < S; i++) { const y0 = H * j / K, y1 = H * (j + 1) / K, o = (j % 2) * 0.39, a = i / S * 6.28 + o, b = (i + 1) / S * 6.28 + o, P = (t, y, v) => [Math.cos(t) * rad(j, v), y, Math.sin(t) * rad(j, v)], n = [Math.cos((a + b) / 2), 0.1, Math.sin((a + b) / 2)], tn = 0.7 + 0.35 * R(), c = [0.25, 0.19, 0.135].map((v) => v * tn); L.tri(P(a, y0, 0), P(a, y1, 1), P(b, y1, 1), n, c); L.tri(P(a, y0, 0), P(b, y1, 1), P(b, y0, 0), n, c); }
  for (let f = 0; f < 42; f++) {
    // a frond: a bending rib with narrow leaflets on both sides, folded upwards into a trough near the trunk and hanging towards the tip
    const a = f * 2.4 + R() * 0.3, el = 1.25 - f / 42 * 1.8, len = 2.8 + R() * 0.7, ca = Math.cos(a), sa = Math.sin(a), N = 24, dead = f > 38; let x = 0, y = H, e = el, px = 0, py = H;
    const base = (dead ? [0.33, 0.265, 0.16] : [0.135, 0.185, 0.08]).map((v) => v * (f > 33 && !dead ? 1.2 : 1));
    for (let i = 0; i < N; i++) { const s = len / N, q = i / N; x += Math.cos(e) * s; y += Math.sin(e) * s; e -= 0.054 + 0.014 * q;
      if (i % 3 === 2) { const w = 0.028 * (1 - q); L.tri([ca * px - sa * w, py, sa * px + ca * w], [ca * px + sa * w, py, sa * px - ca * w], [ca * x, y + 0.01, sa * x], [0, 1, 0], [0.24, 0.24, 0.11]); px = x; py = y; }
      if (i < 3) continue; const w = 0.5 * Math.sin(Math.PI * (0.18 + 0.72 * q)) * (0.85 + 0.3 * R()), fold = 0.25 - 0.75 * q;
      for (const g of [-1, 1]) { const c = base.map((v) => v * (0.7 + 0.6 * R())), fw = 0.55 * w + 0.05, d = 0.036; L.tri([ca * (x - d), y, sa * (x - d)], [ca * (x + d), y + 0.008, sa * (x + d)], [ca * (x + fw * Math.cos(e)) - sa * g * w * 0.8, y + w * fold + fw * Math.sin(e) * 0.6, sa * (x + fw * Math.cos(e)) + ca * g * w * 0.8], [ca * 0.2, 0.9, sa * 0.2], c); } }
  }
  return L.geo();
}
const put = (g, mat, list, cast = true) => { const m = new InstancedMesh(g, mat, Math.max(1, list.length)), o = new Object3D(), c = new Color(); m.count = list.length; list.forEach(([x, y, z, s, t = 1, sy = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, (x * 12.9 + z * 78.2) % 6.28, 0); o.scale.set(s, s * sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(t, t, t * 0.96)); }); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); return m; };

const GATES = [...TEMENOS_GATES, ...OUTER_GATES], CAMP = (x, z) => x > 30 && x < 135 && z > 100 && z < 172;
// inside a building of the complete city, or within a step of it: no grass on floors in use
const HOUSES = [...TEMPLES.map(([, p, site]) => [p, site]), ...PALACES.map(([k, p]) => [p, k])].map(([p, site]) => { const { at, rot } = SITES[site], a = rot * Math.PI / 180, B = p.outer.reduce((b, o) => [Math.min(b[0], o[0]), Math.min(b[1], o[1]), Math.max(b[2], o[2]), Math.max(b[3], o[3])]); return { x: at[0], z: at[1], c: Math.cos(a), s: Math.sin(a), B }; });
const built = (x, z) => HOUSES.some((h) => { const dx = x - h.x, dz = z - h.z, u = h.c * dx + h.s * dz, v = h.c * dz - h.s * dx; return u > h.B[0] - 1 && u < h.B[2] + 1 && v > h.B[1] - 1 && v < h.B[3] + 1; });
const busy = (now, x, z) => (!now && (CAMP(x, z) || GATES.some((g) => Math.hypot(x - g.at[0], z - g.at[1]) < 14))) || inHollow(x, z) || nearest(TEMENOS, x, z, true).d < 5 || (now ? nearest(TRACK, x, z).d < 3 : WAYS.some((w) => nearest(w.line, x, z).d < w.w / 2 + 4) || nearest(OUTER, x, z, true).d < 7) || Object.values(SITES).some((s) => Math.hypot(x - s.at[0], z - s.at[1]) < 12) || (!now && built(x, z));

export function makeScrub(c) {
  const { L, era } = c, now = era === 'today', G = new Group(), R = rng(515), n1 = simplex2(616); G.name = 'scrub';
  const green = [0.115, 0.185, 0.045], mat = leafy('a'), B = [[], []];
  // the bushes the classic photograph shows, where they stand; then the plain's own
  if (now) for (const [x, z, s] of [[136, 97, 2.6], [122, 118, 1.15], [104, 128, 0.55], [96, 131, 0.5], [84, 150, 0.85], [118, 113, 0.5], [149, 146, 0.42], [44, 141, 1.2], [156, 150, 0.3], [143, 156, 0.26]]) B[0].push([x, L.height(x, z) - 0.05, z, s, 1, 0.8]);
  // the dark strings of bushes in the south-western gully and along the stream bed that passes the reservoir (aerial view under the plan, NOTES.md#gully)
  if (now) for (const [line, step] of [[GULLY, 7], [STREAM, 11]]) for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = R() * step; t < d; t += step * (0.3 + 1.7 * R() ** 1.6)) { const x = a[0] + (b[0] - a[0]) * t / d + (R() - 0.5) * 6, z = a[1] + (b[1] - a[1]) * t / d + (R() - 0.5) * 6; B[1].push([x, L.height(x, z) - 0.08, z, 0.7 + 1.9 * R() * R(), 0.75 + 0.3 * R(), 0.8 + 0.3 * R()]); } }
  // the thicket on the visitors' approach, dark and man-high and more, between the south-east gate and the temenos (photos r28, r50; its place taken from r28: ±15 m)
  if (now) { const T = []; for (let i = 0; i < 46; i++) { const t = (i % 40) / 39, tree = i >= 40, x = 130 + 7 * Math.sin(t * 5) + (R() - 0.5) * 10, z = -47 - 54 * (tree ? 0.06 + 0.07 * (i - 40) : t) + (R() - 0.5) * 4, s = tree ? 4.4 + 1.3 * R() : (2.4 + 1.7 * R()) * (1 - 0.35 * t); T.push([x, L.height(x, z) - 0.1, z, s * (0.7 + 0.65 * R()), 0.62 + 0.55 * R(), 0.85 + 0.5 * R()]); } G.add(put(bush(9, 2300, 0.045, [0.098, 0.112, 0.068]), mat, T)); }
  // what the outer wall has left in its bank: broken brick and clods
  if (now) { const l = [], m2 = Array.from({ length: OUTER.length }, (_, i) => [OUTER[i], OUTER[(i + 1) % OUTER.length]]); for (const [a, b] of m2) { const n = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.9; for (let i = 0; i < n; i++) { const t = R(), w = (R() + R() - 1) * 7, l2 = Math.hypot(b[0] - a[0], b[1] - a[1]), x = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l2 * w, z = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l2 * w; if (fbm2(n1, x * 0.05, z * 0.05, 2) < -0.1) continue; l.push([x, L.height(x, z), z, 0.07 + 0.3 * R() ** 3, 1, 0.6]); } } const s = put(stone(), stoneMat(), l, false), c2 = new Color(); for (let i = 0; i < l.length; i++) { const u = R(); s.setColorAt(i, u < 0.55 ? c2.setRGB(0.42 + 0.1 * R(), 0.26, 0.17) : c2.setRGB(0.47, 0.35, 0.25)); } G.add(s); }
  const N = now ? 900 : 700; for (let i = 0; i < N * 3 && B[0].length + B[1].length < N; i++) { const r = 95 + 800 * R() ** 1.6, a = R() * 6.28, x = Math.cos(a) * r, z = Math.sin(a) * r; if (fbm2(n1, x * 0.012, z * 0.012, 3) + R() * 0.5 < 0.2 || busy(now, x, z) || Math.hypot(x - 167, z - 170) < 26 || (!now && inside(TEMENOS, x, z) && R() < 0.8)) continue; B[i % 2].push([x, L.height(x, z) - 0.05, z, 0.35 + R() * R() * 1.3, 0.75 + 0.4 * R(), 0.7 + 0.3 * R()]); }
  // near ones of many leaves, the rest of few: one mesh each, in rings
  const far = [], near = [[], []]; B.forEach((l, k) => l.forEach((b) => (Math.hypot(b[0] - 140, b[2] - 140) < 62 ? near[k] : far).push(b)));
  // (of the far ones those within 50 m of the visitor are changed for bushes of many leaves)
  const farB = put(bush(3, 300, 0.12, green), mat, far, false), HB = 14, closeB = put(bush(1, 2100, 0.05, green), mat, Array.from({ length: HB }, () => [0, -99, 0, 1])), M4 = far.map((_, i) => { const m = new Matrix4(); farB.getMatrixAt(i, m); return m; }), none = new Matrix4().makeScale(0, 0, 0); let swapped = []; closeB.count = 0; closeB.frustumCulled = false; G.add(closeB);
  const swap = (x, z) => { for (const i of swapped) farB.setMatrixAt(i, M4[i]); swapped = far.map((b, i) => [Math.hypot(b[0] - x, b[2] - z), i]).filter((q) => q[0] < 50).sort((a, b) => a[0] - b[0]).slice(0, HB).map((q) => q[1]); swapped.forEach((i, k) => { farB.setMatrixAt(i, none); closeB.setMatrixAt(k, M4[i]); closeB.setColorAt(k, new Color().setScalar(far[i][4])); }); closeB.count = swapped.length; for (const m of [farB, closeB]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  G.add(put(bush(1, 2100, 0.05, green), mat, near[0]), put(bush(2, 1500, 0.05, [0.165, 0.19, 0.075]), mat, near[1]), farB);
  // stones and shoots near the eye: tiles of 9 m that move with it
  const T = 9, K = 7, SN = 84, GN = 96, small = new InstancedMesh(stone(), stoneMat(), K * K * SN), shoots = new InstancedMesh(tuft(4, 16, 0.07, [0.115, 0.165, 0.045], 0.09), mat, K * K * GN), dry = new InstancedMesh(tuft(5, 26, 0.17, [0.40, 0.31, 0.17], 0.2), mat, K * K * 22);
  for (const m of [small, shoots, dry]) { m.instanceMatrix.setUsage(DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; G.add(m); } small.castShadow = true; small.setColorAt(0, new Color(1, 1, 1));
  // the standing grass of the drifts, in clumps, over a wider ring and only where the drifts are
  const GK = 11, GMAX = 11000, GT = 700, sward = new InstancedMesh(tuft(6, 20, 0.24, [0.165, 0.195, 0.07], 0.17, 0.0028), mat, GMAX); sward.instanceMatrix.setUsage(DynamicDrawUsage); sward.frustumCulled = false; sward.receiveShadow = true; sward.setColorAt(0, new Color(1, 1, 1)); G.add(sward);
  const sow = (x0, z0) => {
    let n = 0; for (let j = 0; j < GK; j++) for (let i = 0; i < GK; i++) { const I = x0 + i - (GK >> 1), J = z0 + j - (GK >> 1), cx = I * T, cz = J * T; if (Math.max(Math.abs(cx), Math.abs(cz)) < 46) continue;
      if (Math.max(...[[0, 0], [T, 0], [0, T], [T, T], [T / 2, T / 2]].map(([a, b]) => meadow(cx + a, cz + b))) < 0.3) continue;
      const r = rng(((I * 83492791) ^ (J * 29349667)) >>> 0 || 1), rim = Math.max(Math.abs(i - 5), Math.abs(j - 5)) > 3 ? 0.5 : 1;
      for (let k = 0; k < GT && n < GMAX; k++) { const x = cx + r() * T, z = cz + r() * T, p = r(), q = r(), md = meadow(x, z) + (q - 0.5) * 0.14; if (md < 0.56 || p > rim * Math.min(1, 0.25 + (md - 0.56) * 3.5) || busy(now, x, z)) continue;
        const s = (0.55 + 0.75 * q) * Math.min(1, 0.55 + (md - 0.56) * 2.4); o.position.set(x, L.height(x, z) - 0.01, z); o.rotation.set(0, p * 60, 0); o.scale.set(s * 1.25, s, s * 1.25); o.updateMatrix(); sward.setMatrixAt(n, o.matrix); const y = (q * 7.3) % 1; sward.setColorAt(n++, y > 0.8 ? col.setRGB(1.9, 1.35, 1.6) : col.setRGB(0.8 + 0.4 * y, 0.85 + 0.25 * y, 0.8)); } }
    sward.count = n; sward.instanceMatrix.needsUpdate = true; sward.instanceColor.needsUpdate = true;
  };
  const o = new Object3D(), col = new Color(); let ti = 1e9, tj = 1e9;
  const lay = (x0, z0) => {
    let a = 0, b = 0, d = 0;
    for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) {
      const I = x0 + i - (K >> 1), J = z0 + j - (K >> 1), r = rng(((I * 73856093) ^ (J * 19349663)) >>> 0 || 1), cx = I * T, cz = J * T, den = 0.5 + 0.5 * fbm2(n1, cx * 0.03, cz * 0.03, 2), wet = fbm2(n1, cx * 0.02 + 9, cz * 0.02, 2);
      if (Math.max(Math.abs(cx), Math.abs(cz)) < 46) continue;
      const at = (n, dens, f, sh = 0) => { for (let k = 0; k < n; k++) { const x = cx + r() * T, z = cz + r() * T, p = r(), q = r(), u = r(), dr = Math.max(0.04, Math.min(1, 0.32 + 2.1 * fbm2(n1, x * 0.13 + sh, z * 0.13, 2)));   // (in drifts, with bare soil between: photos r50, w36)
        if (p > dens * dr || busy(now, x, z)) continue; const y = L.height(x, z); o.position.set(x, y, z); f(q, u); o.updateMatrix(); } };
      at(SN, 0.35 + den * 0.65, (q, u) => { const s = 0.018 + 0.085 * q * q * q * (now ? 1 : 0.6) + 0.02 * u; o.position.y -= s * 0.25; o.rotation.set(u * 6, q * 40, q * 9); o.scale.set(s * (1 + u * 0.7), s * (0.5 + 0.4 * u), s); o.updateMatrix(); small.setMatrixAt(a, o.matrix); const br = u < 0.3; small.setColorAt(a++, br ? col.setRGB(0.40 + 0.1 * q, 0.25, 0.165) : col.setRGB(0.36 + 0.12 * u, 0.27 + 0.08 * u, 0.195 + 0.04 * u)); });
      at(GN, wet > 0 ? 0.25 + wet * 1.6 : 0.07, (q, u) => { o.rotation.set(0, u * 6.28, 0); const s = 0.4 + q * 0.9; o.scale.set(s, s, s); o.updateMatrix(); shoots.setMatrixAt(b++, o.matrix); }, 40);
      at(22, 0.34, (q, u) => { o.rotation.set(0, u * 6.28, 0); const s = 0.4 + q * 0.8; o.scale.set(s, s, s); o.updateMatrix(); dry.setMatrixAt(d++, o.matrix); }, 40);
    }
    small.count = a; shoots.count = b; dry.count = d; for (const m of [small, shoots, dry]) m.instanceMatrix.needsUpdate = true; if (small.instanceColor) small.instanceColor.needsUpdate = true;
  };
  if (!now) {   // gardens and palms along the ways and by the reservoir
    const P = [[], []]; for (let i = 0; i < 260; i++) { const k = i % 4, a = R() * 6.28; let x, z; if (k === 0) { x = -418 + (R() - 0.5) * 130 + 40; z = 170 + (R() - 0.5) * 160; } else if (k === 1) { const w = WAYS[0].line, t = Math.floor(R() * (w.length - 3)), u = R(); x = w[t][0] + (w[t + 1][0] - w[t][0]) * u + (R() < 0.5 ? -9 : 9); z = w[t][1] + (w[t + 1][1] - w[t][1]) * u + 9; } else { x = -150 + Math.cos(a) * 110 * Math.sqrt(R()) - 160; z = 40 + Math.sin(a) * 120 * Math.sqrt(R()); } if (busy(false, x, z)) continue; P[i % 2].push([x, L.height(x, z) - 0.1, z, 0.75 + R() * 0.5, 0.85 + 0.3 * R()]); }
    G.add(put(palm(7), mat, P[0]), put(palm(8), mat, P[1]));
  }
  G.userData.update = (t, dt, cam) => { const i = Math.round(cam.position.x / T - 0.5), j = Math.round(cam.position.z / T - 0.5); if (Math.abs(i - ti) > 0 || Math.abs(j - tj) > 0) { ti = i; tj = j; const v = cam.position.y < L.height(cam.position.x, cam.position.z) + 25; small.visible = shoots.visible = dry.visible = sward.visible = v; if (v) { lay(i, j); sow(i, j); swap(cam.position.x, cam.position.z); } } };
  return G;
}
function stone() { const g = new IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.86 + 0.2 * Math.sin(x * 4.1 + y * 2.7) * Math.cos(z * 3.3 - y * 2) + 0.07 * Math.sin(x * 9 + 1) * Math.sin(y * 8 + z * 7); p.setXYZ(i, x * k, y * k, z * k); } { const q = g.attributes.normal; for (let i = 0; i < q.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); q.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l); } } return g; }
function stoneMat() { const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); m.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)); }; return m; }
export function build() { const G = new Group(), mat = leafy('a'); G.add(put(bush(1, 2600, 0.045, [0.115, 0.185, 0.045]), mat, [[0, 0, 0, 1]]), put(palm(7), mat, [[4, 0, 0, 1]])); return G; }
export { U };
