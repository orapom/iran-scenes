// Rubble masonry of the cemetery (today-commons-ahlulbayt, today-commons-imams): dark basalt of every size, some brown, roughly bedded, in wide,
// pale, smeared mortar. Each stone is a shape of its own: an eight-cornered outline cut from its place in the bed, a low blunt face, sunk in
// an uneven mortar skin. Far off one plain mass stands in.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshBasicMaterial } from 'three';
import { shared } from './soil.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/rubble', name: { fa: 'دیوار سنگ لاشه', en: 'Rubble wall' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 5.7, d: 0.55, h: 2 },
  sources: ['src/scenes/baqi/PLAN.md#23-the-imams-enclosure', 'places/baqi/NOTES.md#entrance'], budget: { tris: 12000 },
};
const STOP = new MeshBasicMaterial({ visible: false });
const TONE = [[0.105, 0.105, 0.112], [0.135, 0.13, 0.13], [0.165, 0.158, 0.155], [0.125, 0.118, 0.115], [0.20, 0.175, 0.155], [0.23, 0.205, 0.18], [0.15, 0.15, 0.158]];
// W: [{ a, b: [x, z] of the ends, y: [foot at a, at b], h: [height at a, at b], t: thickness, faces: which sides are seen (1 left of a->b, -1 right) }]
export function rubble(ctx, W, seed = 1, reach = 95) {
  const M = shared(ctx), r = rng(seed), G = new Group(), SV = [], SC = [], MV = [], FV = [], HV = [];
  for (const { a, b, y, h, t = 0.5, faces = [1, -1], ends = true } of W) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, top = (s) => h[0] + (h[1] - h[0]) * s / l + 0.05 * Math.sin(s * 2.3 + seed) + 0.03 * Math.sin(s * 6.1), foot = (s) => y[0] + (y[1] - y[0]) * s / l;
    const sides = faces.map((e) => ({ L: l, H: (s) => top(e > 0 ? s : l - s), p: (s, v, o) => { const q = e > 0 ? s : l - s; return [a[0] + ux * q + uz * e * (t / 2 + o), foot(q) + v, a[1] + uz * q - ux * e * (t / 2 + o)]; } }));
    if (ends) for (const e of [0, 1]) sides.push({ L: t, H: () => top(e * l), p: (s, v, o) => { const w = (s - t / 2) * (e ? 1 : -1), q = e ? l + o : -o; return [a[0] + ux * q - uz * w * -1 * -1, foot(e * l) + v, a[1] + uz * q + ux * w]; } });
    for (const { L, H, p } of sides) {
      // the mortar skin
      const nx = Math.max(1, Math.round(L / 0.16)), ny = 9, P = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const s = L * i / nx, v = -0.25 + (H(s) + 0.25) * j / ny; P.push(p(s, v, i && i < nx && j < ny ? (r() - 0.5) * 0.028 : 0)); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = i * (ny + 1) + j; for (const k of [q, q + ny + 1, q + 1, q + 1, q + ny + 1, q + ny + 2]) MV.push(...P[k]); }
      for (const k of [[0, -0.25], [L, -0.25], [0, H(0)], [0, H(0)], [L, -0.25], [L, H(L)]]) { FV.push(...p(k[0], k[1], 0)); HV.push(...p(k[0], k[1] < 0 ? k[1] : k[1] + 0.6, 0)); }
      const stone = (s0, s1, v0, v1) => {
        const w = s1 - s0, k = v1 - v0, c = () => 0.06 + r() * 0.30, O = [[s0 + w * c(), v0], [s1 - w * c(), v0 + k * r() * 0.08], [s1, v0 + k * c()], [s1 - w * r() * 0.06, v1 - k * c()], [s1 - w * c(), v1], [s0 + w * c(), v1 - k * r() * 0.08], [s0, v1 - k * c()], [s0 + w * r() * 0.06, v0 + k * c()]];
        const out = 0.012 + r() * 0.035, mx = (s0 + s1) / 2 + (r() - 0.5) * w * 0.3, my = (v0 + v1) / 2 + (r() - 0.5) * k * 0.3, tone = TONE[Math.floor(r() * TONE.length)], f = 0.8 + r() * 0.5, C = p(mx, my, out + 0.004 + r() * 0.014), F = O.map(([s, v]) => p(s + (mx - s) * 0.13, v + (my - v) * 0.13, out + (r() - 0.5) * 0.014)), B = O.map(([s, v]) => p(s, v, -0.014));
        for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; SV.push(...C, ...F[i], ...F[j], ...F[i], ...B[i], ...F[j], ...F[j], ...B[i], ...B[j]); for (let n = 0; n < 9; n++) SC.push(tone[0] * f, tone[1] * f, tone[2] * f); }
      };
      for (let v = -0.12; v < 4;) { const k = 0.13 + r() * 0.2, g = 0.018 + r() * 0.022; let any = false;
        for (let s = -r() * 0.12 + 0.02; s < L - 0.05;) { const w = k * (0.8 + r() * r() * 1.6), s1 = Math.min(L - 0.01, s + w), hi = H((s + s1) / 2) - 0.015; if (s1 - Math.max(0.01, s) > 0.07 && v + k * 0.55 < hi) { any = true; const u = Math.max(0.01, s), t1 = Math.min(hi + 0.03, v + k), q = r(); if (q > 0.05) { if (k > 0.2 && q < 0.33) { const m = v + k * (0.4 + r() * 0.2); stone(u, s1, v, m - g); stone(u + 0.01, s1 - 0.01, m, t1); } else stone(u, s1, Math.max(-0.12, v - 0.035 + r() * 0.07), t1 - 0.03 + r() * 0.06); } } s = s1 + g + r() * 0.02; }
        if (!any && v > 0) break; v += k + g; }
    }
    // the top: mortar with stones bedded flat
    const nt = Math.max(1, Math.round(l / 0.3)); for (let i = 0; i < nt; i++) { const s = l * i / nt, e = l * (i + 1) / nt, q = (v, o) => [a[0] + ux * v + uz * o, foot(v) + top(v), a[1] + uz * v - ux * o]; for (const k of [q(s, -t / 2), q(e, -t / 2), q(s, t / 2), q(s, t / 2), q(e, -t / 2), q(e, t / 2)]) { MV.push(...k); FV.push(...k); }
      if (r() < 0.75) { const c = q((s + e) / 2, (r() - 0.5) * t * 0.3), w = 0.1 + r() * 0.06, d = t * (0.24 + r() * 0.2), hh = 0.03 + r() * 0.06, tone = TONE[Math.floor(r() * TONE.length)], K = [[-1, -1], [1, -0.8], [0.9, 1], [-0.85, 0.9]].map(([m, n]) => [m * w * (0.8 + r() * 0.4), n * d * (0.8 + r() * 0.4)]), at = ([m, n], v, f) => [c[0] + ux * m * f + uz * n * f, c[1] + v, c[2] + uz * m * f - ux * n * f]; const push = (...z) => { for (const k of z) { SV.push(...k); SC.push(...tone); } };
        for (let j = 0; j < 4; j++) { const A = K[j], B = K[(j + 1) % 4]; push(at(A, -0.02, 1), at(A, hh, 0.8), at(B, -0.02, 1), at(B, -0.02, 1), at(A, hh, 0.8), at(B, hh, 0.8), at(A, hh, 0.8), at([0, 0], hh * 1.15, 1), at(B, hh, 0.8)); } } }
  }
  const mk = (V, mat, C) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); if (C) g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.material.side = 2; m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  const near = [mk(MV, M.mortar), mk(SV, M.field, SC)], far = mk(FV, M.rubble), c = far.geometry.boundingSphere || (far.geometry.computeBoundingSphere(), far.geometry.boundingSphere); for (const m of [...near, far]) m.userData.noCollide = true; far.visible = false; let was = true;
  // what stops a walker, always there and never drawn, 0.6 m higher than the stone so that nobody steps over a low grave wall: the grid is often made while the eye is far off
  const stop = new BufferGeometry(); stop.setAttribute('position', new Float32BufferAttribute(HV, 3)); const solid = new Mesh(stop, STOP); solid.name = 'solid'; solid.userData.noReflect = true; G.add(solid);
  G.userData.tris = (MV.length + SV.length) / 9; G.userData.update = (cam) => { const on = c.center.distanceTo(cam.position) - c.radius < reach; if (on === was) return false; was = on; near.forEach((m) => { m.visible = on; }); far.visible = !on; return true; };
  return G;
}
export function build(ctx) { return rubble(ctx, [{ a: [-2.85, 0], b: [2.85, 0], y: [0, 0], h: [1.9, 2] }], 5, 1e9); }
