// Date palms (Phoenix dactylifera) of the gardens round the cemetery and the town (old-commons-before, old-roof-1908; a visitor of 1908: almost
// all round the town for miles): tall ones with long arching fronds, dry skirts and stubbed trunks, and many low young ones whose fronds
// rise from the ground; uneven, crowded and gappy, with thorn and mud walls between.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, InstancedBufferAttribute, Group, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { WAYS, WALL, TOWN, TOMBS, FIELD, SUBURBS, height, within, lineDist } from './plan.js';
import { shared, KIND } from './materials.js';
import { slab, stand, finish } from './masonry.js';
import { whole } from '../slices.js';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-palms', name: { fa: 'نخلستان‌های پیرامون بقیع', en: 'Palm gardens round al-Baqi' }, kind: 'tree', place: 'baqi', made: 'code', size: { w: 3600, d: 3600, h: 14 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'src/scenes/baqi/PLAN.md#35-wall-gate-ground-town'], budget: { tris: 330000 },
};
// q: 2 near (single leaflets), 1 middle (feathered strips), 0 far. H: the trunk (0.3: a young palm)
export function palm(q, seed = 1, H = 6.5) {
  const r = rng(seed), V = [], C = [], tri = (a, b, c, k, k2 = k) => { V.push(...a, ...b, ...c); C.push(...k, ...k, ...k2); }, young = H < 2, n = [3, 6, 10][q], bark = [0.27, 0.215, 0.165], stub = [0.36, 0.29, 0.21], ry = young ? 0 : [1, 4, Math.round(H * 3)][q], bx = 0.35 * Math.sin(seed * 2.1), X = (y) => bx * (y / H) ** 2;
  const P = (i, j, k = 1) => { const a = (j + 0.5 * (i % 2)) / n * 6.2832, y = i / ry * H - 0.2, R = (0.235 - 0.05 * i / ry + (i === 0 ? 0.09 : 0)) * k; return [X(y) + Math.cos(a) * R, y, Math.sin(a) * R]; };
  for (let i = 0; i < ry; i++) for (let j = 0; j < n; j++) { tri(P(i, j), P(i + 1, j), P(i, j + 1), bark); tri(P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), bark); if (q > 1 && i) { const a = P(i, j), b = P(i, j + 1), m = P(i + 0.75, j + 0.5, 1.32); tri(a, m, b, stub); } }   // the stubs of cut leaves, in turns
  const N = young ? [5, 11, 20][q] : [9, 19, 38][q], K = [1, 4, 10][q], top = X(H);
  for (let f = 0; f < N; f++) { const old = (f + 0.5) / N, a = f * 2.39996 + r() * 0.35, dead = !young && old > 0.84, up = dead ? -1.05 - r() * 0.35 : 1.42 - old * (young ? 0.75 : 1.35) + (r() - 0.5) * 0.22, len = (young ? 2.1 : dead ? 2.1 : 3.9) * (0.85 + r() * 0.3), bend = dead ? 0.35 : 0.95 + old * 0.95, k = dead ? [0.33, 0.255, 0.155] : [0.128 + 0.085 * old + 0.02 * r(), 0.140 + 0.045 * old + 0.02 * r(), 0.088], tip = k.map((c) => c * 1.45), pts = []; let x = 0, y = H - 0.15 * old, e = up;
    for (let i = 0; i <= K; i++) { pts.push([x, y]); x += Math.cos(e) * len / K; y += Math.sin(e) * len / K; e -= bend / K * (0.55 + 0.9 * i / K); } if (K === 1) pts[1][1] -= len * 0.12;
    const ca = Math.cos(a), sa = Math.sin(a), W = (u, v, s) => [top + ca * u - sa * s, v, sa * u + ca * s], wide = (t) => (0.62 * Math.pow(Math.sin(Math.min(1, t * 0.93 + 0.1) * Math.PI), 0.7)) * (young ? 0.75 : 1), at = (t) => { const g = Math.min(K - 1e-6, t * K), i = Math.floor(g), h = g - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * h, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * h]; };
    if (!q) { const [x1, y1] = pts[1]; for (const s of [-1, 1]) tri(W(0, H, 0), W(x1, y1, 0), W(x1 * 0.55, H + (y1 - H) * 0.55 + (dead ? 0 : 0.35), s * 0.55), k, k); continue; }
    // leaflets swept forward and hanging, longest at a third of the frond, on both sides of the rib; the middle weight has fewer, broader ones
    const m = q > 1 ? 24 : 8, lw = q > 1 ? 0.028 : 0.105; for (let i = 0; i < m; i++) { const t = 0.12 + 0.86 * (i + 0.5) / m, [x0, y0] = at(t), [x1, y1] = at(Math.min(1, t + lw)), w = wide(t) * (0.85 + r() * 0.3), dr = 0.32 + 0.5 * old + (dead ? 0.6 : 0); for (const s of [-1, 1]) tri(W(x0, y0, 0), W(x1, y1, 0), W(x0 + 0.42 * w + 0.1, y0 - w * dr, s * w * 0.92), k, tip); }
    if (q > 1) for (let i = 0; i < K; i++) tri(W(...pts[i], -0.025), W(...pts[i], 0.025), W(...pts[i + 1], 0), k.map((c) => c * 1.7)); }
  if (q > 1 && !young) for (let i = 0; i < 30; i++) { const a = r() * 6.28, s = 0.35 + r() * 0.5; tri([top, H - 0.3, 0], [top + Math.cos(a) * 0.1, H - 0.42, Math.sin(a) * 0.1], [top + Math.cos(a) * s, H - 0.9 - r() * 0.7, Math.sin(a) * s], [0.36, 0.22, 0.09]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
// gardens: [centre x, z, half width, half depth, turn, how full]; those by the cemetery after old-commons-before, those round the town a guess
const GARDENS = [[292, -120, 58, 26, 0.03, 1], [410, -122, 58, 34, 0.24, 1], [370, -196, 90, 38, 0.12, 0.9], [545, -178, 78, 46, 0.2, 0.9], [250, -190, 34, 40, 0.1, 0.8], [520, -282, 120, 50, 0.15, 0.8], [330, -300, 70, 50, 0, 0.7], [640, -62, 58, 58, 0, 0.9], [660, 80, 70, 70, 0.1, 0.9], [560, 150, 70, 46, -0.05, 0.9], [462, 138, 56, 40, 0.02, 0.8], [450, 236, 140, 42, 0, 0.7], [780, -160, 60, 90, 0, 0.7], [800, 60, 60, 110, 0, 0.7],
  [150, -290, 60, 48, 0.35, 0.8], [40, -400, 110, 44, -0.05, 0.8], [-180, -410, 90, 46, 0.03, 0.8], [-370, -390, 80, 50, 0.2, 0.7], [-560, -360, 90, 60, 0.1, 0.7], [-900, -120, 60, 150, 0, 0.7], [-880, 210, 60, 120, 0, 0.6], [-560, 400, 130, 50, 0, 0.7], [-200, 395, 150, 46, 0, 0.7], [90, 370, 110, 46, -0.1, 0.7], [300, 300, 70, 46, 0, 0.7]];
export function build(ctx) { return whole(steps(ctx)); }
export function* steps(ctx) {
  const r = rng(19), G = new Group(), M = shared(ctx).palm, m = new Matrix4(), q = new Quaternion(), e = new Euler(), P = new Vector3(), S = new Vector3(), col = new Color(), cells = [], ring = [...WALL, WALL[0]], town = [...TOWN, TOWN[0]], W = [];
  const ok = (x, z) => !within(WALL, x, z) && lineDist(x, z, ring) > 4 && WAYS.every(([w, l]) => lineDist(x, z, l) > w + 1.5) && !within(TOWN, x, z) && lineDist(x, z, town) > 7 && !within(FIELD, x, z) && SUBURBS.every((p) => !within(p, x, z)) && TOMBS.every(([, a, b]) => Math.hypot(a - x, b - z) > 6);
  const put = (l, x, z, s, sy = 0.75 + r() * 0.5) => { m.compose(P.set(x, height(x, z), z), q.setFromEuler(e.set((r() - 0.5) * 0.16, r() * 6.3, (r() - 0.5) * 0.16)), S.set(s, s * sy, s)); l.m.push(...m.elements); col.setScalar(0.75 + r() * 0.45); l.c.push(col.r * (0.95 + r() * 0.2), col.g, col.b * 0.95); };
  const patch = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.071 + 1.7 * Math.sin(z * 0.053)) + 0.22 * Math.sin(z * 0.113 - x * 0.037 + 1), cell = (x, z, young) => ({ x, z, young, m: [], c: [] });
  for (const [cx, cz, w, d, t, full] of GARDENS) { const c = Math.cos(t), s = Math.sin(t), B = new Map(), near = Math.hypot(cx - 380, cz) < 330;   // cut in squares of about 45 m, so that each takes its own weight
    const of = (x, z, y) => { const k = `${Math.floor(x / 45)},${Math.floor(z / 45)},${y}`; if (!B.has(k)) B.set(k, cell((Math.floor(x / 45) + 0.5) * 45, (Math.floor(z / 45) + 0.5) * 45, y)); return B.get(k); };
    for (let a = -w; a < w; a += 5.4) for (let b = -d; b < d; b += 5.4) { const u = a + (r() - 0.5) * 6, v = b + (r() - 0.5) * 6, x = cx + u * c - v * s, z = cz + u * s + v * c, p = patch(x, z); if (r() > (near ? 1.15 : 0.62) * p * full || !ok(x, z)) continue; if (r() < 0.52) put(of(x, z, true), x, z, 0.6 + r() * 0.8, 0.8 + r() * 0.4); else put(of(x, z, false), x, z, 0.62 + r() * 0.5); }
    for (const l of B.values()) cells.push(l);
    const Q = [[-w - 4, -d - 4], [w + 4, -d - 4], [w + 4, d + 4], [-w - 4, d + 4]].map(([u, v]) => [cx + u * c - v * s, cz + u * s + v * c]); Q.forEach((p, i) => { const n = Q[(i + 1) % 4], len = Math.hypot(n[0] - p[0], n[1] - p[1]), k = Math.round(len / 9); for (let j = 0; j < k; j++) { const f = (j + 0.5) / k, x = p[0] + (n[0] - p[0]) * f, z = p[1] + (n[1] - p[1]) * f; if (ok(x, z) && r() < 0.86) { const y = height(x, z); W.push(stand(slab(len / k + 0.1, 2.5, 0.5, KIND.earthen, 0.3).rotateY(-Math.atan2(n[1] - p[1], n[0] - p[0])).translate(x, y + 0.35 + 0.22 * Math.sin(j * 2.3), z), y)); } } }); yield; }
  // old tall palms in yards of the town, their heads over the wall (old-roof-1908 shows such trees behind the mosque)
  const yards = cell(170, -40, false); for (const [x, z] of [[186, -52], [181, -47], [190, -8], [176, 24], [196, 52], [168, -84], [160, -90], [188, -96], [150, 10], [192, -118], [183, 36], [205, -58], [70, 6], [78, -96], [96, -128]]) put(yards, x, z, 0.95, 0.9 + r() * 0.2); yards.g = [0, 0, 0].map(() => palm(1, 4, 16)); cells.push(yards);
  yield; const wide = Array.from({ length: 12 }, () => cell(0, 0, false)); for (let i = 0; i < 4200; i++) { const a = r() * 6.283, d = 360 + 1450 * Math.pow(r(), 0.85), x = 230 + Math.cos(a) * d, z = -30 + Math.sin(a) * d; if (patch(x * 0.35, z * 0.35) < 0.47 || GARDENS.some(([gx, gz, w, h]) => Math.abs(x - gx) < w + 6 && Math.abs(z - gz) < h + 6) || !ok(x, z)) continue; put(wide[Math.floor(a / 6.284 * 12)], x, z, 0.7 + r() * 0.5); }
  yield; const g = [palm(2), palm(1, 2), palm(0, 3)], y = [palm(2, 5, 0.3), palm(1, 6, 0.3), palm(0, 7, 0.3)], mk = (l, i) => { const o = new InstancedMesh((l.g || (l.young ? y : g))[i], M, 0); o.count = l.m.length / 16; o.instanceMatrix = l.im ??= new InstancedBufferAttribute(new Float32Array(l.m), 16); o.instanceColor = l.ic ??= new InstancedBufferAttribute(new Float32Array(l.c), 3); o.computeBoundingSphere(); o.castShadow = i < 2; o.userData.noCollide = true; G.add(o); return o; };
  for (const l of cells) { l.o = [mk(l, 0), mk(l, 1), mk(l, 2)]; l.o.forEach((o, i) => { o.visible = i === 2; }); l.at = 2; } for (const l of wide) if (l.m.length) mk(l, 2); if (W.length) G.add(finish(ctx, W, { amp: 0.14 }));
  G.userData.update = (t, dt, cam) => { let ch = false; for (const l of cells) { const d = Math.max(0, Math.hypot(l.x - cam.position.x, l.z - cam.position.z, cam.position.y) - 26), k = l.at, n = d < (k === 0 ? 30 : 25) ? 0 : d < (k < 2 ? 118 : 108) ? 1 : 2; if (n !== k) { l.o[k].visible = false; l.o[n].visible = true; l.at = n; ch = ch || Math.min(n, k) < 1; } } return ch; };
  return G;
}
