// The scrub of the slopes upstream: single dark bushes a few metres apart on the pale eastern slope, a few larger ones that the satellite picture shows one by
// one, and dry tussocks between the ledges. Kinds: wild almond or hawthorn by the shrubs in the gorge's photos; from above only their dark dots are seen.
import { Group, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { groundY, polyDist } from './field.js';
import { BRANCH_S, BRANCH_N, RUIN, UP, along } from './up-field.js';
import { foliage } from './foliage.js';
import { bark } from './plant-parts.js';
import { levels } from './tree-kit.js';
import { SPEC } from './shrub-almond.js';
import { tuft, weed } from './herbs.js';
import { vn3, h01, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/up-scrub', name: { fa: 'بوته‌های دامنهٔ بالادست', en: 'Scrub of the upstream slopes' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 224, d: 300, h: 130 }, sources: ['places/tang-e-tikab/NOTES.md#upstream-valley'], budget: { tris: 150000 },
};
// those that stand out on the picture [x, z, height]
const SEEN = [[309, -120, 4.6], [306.5, -122.5, 3.6], [312.5, -118.5, 3.4], [264, -97, 3.6], [321, -147, 3], [320, -133, 2.8], [337.5, -148.5, 2.8], [302, -58, 2.6], [427, -27, 3.6], [418, -6, 2.6], [437, 0, 2], [355, -120, 3], [350, -124, 2.6], [341, -125, 2.4], [380, -132, 2.8]];
export function shrubs() {
  const L = SEEN.map(([x, z, h]) => [x, z, h / 2.4]); for (let i = 0, n = 0; i < 5200 && n < 330; i++) { const x = UP.x0 + 4 + 216 * h01(i, 5, 1), z = UP.z0 + 6 + 308 * h01(i, 5, 2), e = smooth(392, 410, x) * smooth(20, -10, z), hollow = smooth(296, 312, x) * smooth(402, 390, x) * smooth(-108, -96, z) * smooth(6, -8, z); if (h01(i, 5, 3) > 0.06 + 0.75 * e + 0.42 * hollow + 0.1 * smooth(60, 75, z)) continue; if (polyDist(RUIN.outer, x, z) < 2 && h01(i, 5, 4) > 0.15 || along(BRANCH_S, x, z).d < 4.5 || along(BRANCH_N, x, z).d < 5 || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 3.4)) continue; L.push([x, z, (0.28 + 0.42 * h01(i, 5, 6) ** 1.6) * (1 + 0.25 * e)]); n++; } return L;
}
export function build(ctx) {
  const g = new Group(), L = shrubs().map(([x, z, s]) => [x, groundY(x, z) - 0.12, z, s]), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), V = new Vector3(), S = new Vector3(), C = new Color(), leaf = foliage(ctx), wood = bark(ctx);
  // far bushes of few leaves; within 24 m the full ones
  const seeds = [3, 47], sets = seeds.map((sd, v) => { const l = L.filter((_, i) => i % 2 === v), D = levels('shrub-almond', SPEC, sd); return { l, far: [[D[3].wood, wood], [D[2].leaves, leaf]].map(([a, m]) => mesh(a, m, l.length)), near: [[D[1].wood, wood], [D[1].leaves, leaf]].map(([a, m]) => mesh(a, m, 40)) }; });
  function mesh(a, m, n) { const q = new InstancedMesh(a, m, n); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.userData.noCollide = true; g.add(q); return q; }
  const last = new Vector3(1e9, 0, 0), sort = (p) => { for (const { l, far, near } of sets) { let a = 0, b = 0; l.forEach(([x, y, z, s], i) => { const n = b < 40 && Math.hypot(x - p.x, y - p.y, z - p.z) < 24; E.set(0, i * 2.4, 0); M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(s * 1.15, s, s * 1.15)); C.setScalar(0.72 + 0.35 * h01(i, 8, 2)); for (const q of n ? near : far) { q.setMatrixAt(n ? b : a, M); q.setColorAt(n ? b : a, C); } n ? b++ : a++; }); for (const q of far) { q.count = a; q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; } for (const q of near) { q.count = b; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } } };
  sort(new Vector3(300, 110, 0));
  // tussocks and low herbs on the ledges, thicker in the hollow and inside the enclosure
  const r = ctx.rng(311), T = [[], [], []]; for (let i = 0; i < 15000; i++) { const x = UP.x0 + 224 * r(), z = -150 + 308 * r(), w = Math.min(along(BRANCH_S, x, z).d, along(BRANCH_N, x, z).d), way = smooth(34, 8, w), inside = polyDist(RUIN.outer, x, z) < 0 ? 0.35 : 0; if (w < 3 || r() > (0.10 + 0.45 * way + inside) * (0.35 + 1.1 * smooth(-0.3, 0.5, vn3(x * 0.12, 3, z * 0.12)))) continue; const k = r(); T[k < 0.45 ? 0 : k < 0.62 ? 1 : 2].push([x, groundY(x, z) - 0.04, z, 0.35 + 0.65 * r() ** 1.6]); }
  const tone = [[0.45, 0.41, 0.27], [0.22, 0.25, 0.11], [0.37, 0.36, 0.23]]; [tuft('bent', 3, 1.05, 0.7, 0.5, false, r), weed(r), tuft('fine', 3, 0.7, 0.42, 0.9, false, r)].forEach((geo, k) => { const m = new InstancedMesh(geo, leaf, T[k].length); T[k].forEach(([x, y, z, h], i) => { E.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(h, h * (0.7 + r() * 0.5), h)); m.setMatrixAt(i, M); const t = 0.8 + r() * 0.4; m.setColorAt(i, C.setRGB(tone[k][0] * t, tone[k][1] * t, tone[k][2] * t)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.userData.noCollide = true; g.add(m); });
  g.userData.update = (t, dt, cam) => { if (last.distanceToSquared(cam.position) > 25) { last.copy(cam.position); sort(cam.position); } }; return g;
}
