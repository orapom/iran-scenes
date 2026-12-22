// The Sardar, the two-storey gate pavilion at the far end of the long pool, between the inner and the outer garden
// (OpenStreetMap way 440601775). The garden front as w14 and c33 show it: a wide segmental arch glazed in three leaves
// between two small doors with a round hole over each, a deep recess at either end, a terrace with a pierced brick
// balustrade, and set back on it a tall storey open right through: three pointed windows over three square ones, a blind
// arch over a small niche on each side, then a large arch. The outer front is taken as the same (w52 shows its end); its
// inside has not been seen in any photo and stays closed.
import { Mesh, Group, MeshStandardMaterial, PlaneGeometry, DoubleSide } from 'three';
import { SARDAR } from '../layout.js';
import { archPts, persianArch, shoulder, rect, box, slab, panel, tube, edging, finish, merge, WORLD } from '../geom.js';
import { kahgelMaterial, litPatch } from '../kahgel.js';
import { latticeTexture } from '../tex.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/sardar', name: { fa: 'عمارت سردر', en: 'Sardar (gate pavilion)' }, kind: 'building', place: 'dowlatabad-garden', made: 'code',
  size: { w: 21.7, d: 21.5, h: 10.6 }, sources: ['OpenStreetMap way 440601775', 'refs w14, c33, w10, w52', 'NOTES.md, "The Sardar"'], budget: { tris: 12000 },
};
export const T = 4.2, TOP = 10.6, UP = { hw: 6.6, back: 3.5 };   // the terrace's floor, the roof, the upper storey: half width, how far it stands back
const inside = (pts, u, y) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && u < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };

export function build(ctx) {
  const { U, mat, kah, noise } = shared(ctx), G = new Group(), W = [], E = [], D = [], GL = [], LT = [], { w, d, z, x } = SARDAR, hw = w / 2;
  // a window's timber: a frame round the outline, uprights and crossbars cut at the arch, thin glass behind
  const timber = (f, pts, u0, u1, y0, y1, nu, ys, at, glass = true) => {
    D.push(finish(tube(pts.map(([u, y]) => [u, y]), at + 0.05, at - 0.05), f, 0.8), finish(edging(pts.map(([u, y]) => [(u - (u0 + u1) / 2) * 0.94 + (u0 + u1) / 2, y0 + (y - y0) * 0.97]), 0.09, at + 0.045, false), f, 0.9));
    for (let i = 1; i < nu; i++) { const u = u0 + (u1 - u0) * i / nu; let t = y0; while (t < y1 && inside(pts, u, t + 0.04)) t += 0.04; const k = nu > 6 && i % 3 === 0 ? 0.05 : 0.022; D.push(finish(box(u - k, u + k, y0, t, at - 0.03, at + 0.04), f, 0.9)); }
    for (const y of ys) { let a = u0, b = u1; while (a < b && !inside(pts, a + 0.02, y)) a += 0.03; while (b > a && !inside(pts, b - 0.02, y)) b -= 0.03; D.push(finish(box(a, b, y - 0.025, y + 0.025, at - 0.03, at + 0.035), f, 0.9)); }
    if (glass) GL.push(finish(panel(pts, [], at - 0.02), f, 1));
  };
  for (const s of [-1, 1]) {
    // ---- the lower storey: the front toward the inner garden (s = -1) and the outer one
    const f = { cx: x, cz: z + (s < 0 ? 0 : d), nx: 0, nz: s }, big = persianArch(-2.25, 2.25, 0.3, 2.75, 0.85, 14, 0.42), holes = [big];
    W.push(finish(tube(big, 0, -0.45), f, 0.62)); E.push(finish(edging(big, 0.07, 0.02), f, 1.1));
    timber(f, big, -2.25, 2.25, 0.3, 3.7, 12, [0.75, 1.35, 1.95, 2.45, 2.95], -0.4); D.push(finish(box(-2.2, 2.2, 0.3, 0.72, -0.44, -0.37), f, 0.8));
    for (const k of [-1, 1]) {
      const q = shoulder(k * 3.75 - 0.6, k * 3.75 + 0.6, 0.04, 2.4, 0.18); holes.push(q); W.push(finish(tube(q, 0, -0.4), f, 0.6)); E.push(finish(edging(q, 0.05, 0.02), f, 1.1));
      D.push(finish(box(k * 3.75 - 0.58, k * 3.75 - 0.01, 0.04, 2.02, -0.42, -0.34), f, 0.8), finish(box(k * 3.75 + 0.01, k * 3.75 + 0.58, 0.04, 2.02, -0.42, -0.34), f, 0.8)); GL.push(finish(panel(rect(k * 3.75 - 0.58, k * 3.75 + 0.58, 2.02, 2.4), [], -0.38), f, 1));
      const c = Array.from({ length: 12 }, (_, i) => [k * 3.75 + Math.sin(i * Math.PI / 6) * 0.13, 3.3 + Math.cos(i * Math.PI / 6) * 0.13]); holes.push(c); W.push(finish(tube(c, 0, -0.45, { back: true }), f, 0.2));
      // the deep recess at the end: a flat arch, a door and a window in its back wall
      const r = persianArch(k * 7.6 - 2.3, k * 7.6 + 2.3, 0.02, 2.9, 0.75, 12, 0.42); holes.push(r); W.push(finish(tube(r, 0, -1.5, { back: true }), f, (u, y, v) => 0.75 - 0.35 * Math.min(1, -v / 1.5))); E.push(finish(edging(r, 0.06, 0.02), f, 1.1));
      D.push(finish(box(k * 7.0 - 0.55, k * 7.0 + 0.55, 0.05, 2.2, -1.5, -1.44), f, 0.6)); W.push(finish(edging(rect(k * 7 - 0.55, k * 7 + 0.55, 0.05, 2.2), 0.08, -1.45), f, 0.6), finish(edging(archPts(k * 8.6 - 0.45, k * 8.6 + 0.45, 0.9, 1.9, 6, 0.14), 0.05, -1.47), f, 0.7));
      E.push(finish(edging(rect(k * 3.75 - 0.85, k * 3.75 + 0.85, 0.15, 3.75), 0.035, 0.015), f, 1.08));
    }
    W.push(finish(slab(rect(-hw, hw, -0.1, T - 0.12), holes, 0.45), f, (u, y, v) => (v < -0.01 ? 0.6 : 0.92 + 0.08 * Math.min(1, y))), finish(box(-hw - 0.1, hw + 0.1, T - 0.14, T + 0.04, -0.45, 0.12), f, 1.03));
    // ---- the balustrade: pierced panels between low posts (w10)
    const n = 9, b = w / n; for (let i = 0; i < n; i++) {
      const a = -hw + i * b, g = new PlaneGeometry(b - 0.24, 0.62); g.translate(a + b / 2, T + 0.36, -0.12); const uv = g.toNonIndexed().attributes.uv.clone(), q = finish(g, f, 1);
      for (let k = 0; k < uv.count; k++) q.attributes.uv.setXY(k, uv.getX(k) * (b - 0.24) / 0.62, uv.getY(k)); LT.push(q);
    }
    for (let i = 0; i <= n; i++) W.push(finish(box(-hw + i * b - 0.13, -hw + i * b + 0.13, T, T + 0.86, -0.25, 0.01), f, 1));
    W.push(finish(box(-hw, hw, T + 0.67, T + 0.78, -0.22, -0.02), f, 1.04));
    // ---- the upper storey, open through to the sky on its other side
    const F = { cx: x, cz: f.cz - s * UP.back, nx: 0, nz: s }, H = [], y0 = T;
    const win = (u, hw2, spring, rise, nu) => {
      const p = persianArch(u - hw2, u + hw2, y0 + 2.55, y0 + spring, rise, 9, 0.12), q = rect(u - hw2, u + hw2, y0 + 0.55, y0 + 2.25); H.push(p, q);
      W.push(finish(tube(p, 0, -0.4), F, 0.72), finish(tube(q, 0, -0.4), F, 0.72)); E.push(finish(edging(p, 0.06, 0.02), F, 1.1));
      timber(F, p, u - hw2, u + hw2, y0 + 2.55, y0 + spring + rise, nu, [y0 + 3.3, y0 + spring], -0.2, false); D.push(finish(edging(rect(u - hw2 + 0.07, u + hw2 - 0.07, y0 + 0.62, y0 + 2.18), 0.07, -0.2, false), F, 0.8));
      // the crossed tracery in the head
      for (const [m, c] of [[1.6, 0], [-1.6, 0], [1.6, hw2], [-1.6, -hw2], [1.6, -hw2], [-1.6, hw2]]) { let on = null; for (let v = -hw2; v <= hw2 + 0.01; v += 0.03) { const Y = y0 + spring + 0.1 + m * (v - c) * 0.6, ok = Y > y0 + spring && inside(p, u + v, Y); if (ok && !on) on = [v, Y]; if ((!ok || v > hw2 - 0.03) && on) { const l = Math.hypot(v - on[0], Y - on[1]); if (l > 0.08) { const g = box(0, l, -0.018, 0.018, -0.22, -0.17); g.rotateZ(Math.atan2(Y - on[1], v - on[0])); g.translate(u + on[0], on[1], 0); D.push(finish(g, F, 0.9)); } on = null; } } }
    };
    win(0, 0.86, 3.75, 0.95, 8); for (const k of [-1, 1]) { win(k * 1.75, 0.5, 3.55, 0.75, 5); win(k * 5.1, 0.8, 3.7, 0.95, 6); }
    for (const k of [-1, 1]) {
      const a = persianArch(k * 3.25 - 0.45, k * 3.25 + 0.45, y0 + 2.7, y0 + 4.9, 0.55, 8, 0.12), m = persianArch(k * 3.25 - 0.28, k * 3.25 + 0.28, y0 + 0.6, y0 + 1.75, 0.45, 8, 0.12); H.push(a, m);
      W.push(finish(tube(a, 0, -0.1, { back: true }), F, 0.9), finish(tube(m, 0, -0.35, { back: true }), F, 0.55)); E.push(finish(edging(a, 0.04, 0.02), F, 1.1), finish(edging(m, 0.04, 0.02), F, 1.1), finish(edging(rect(k * 5.1 - 1.15, k * 5.1 + 1.15, y0 + 0.3, y0 + 5.7), 0.035, 0.015), F, 1.08));
    }
    E.push(finish(edging(rect(-2.6, 2.6, y0 + 0.3, y0 + 5.7), 0.035, 0.015), F, 1.08));
    W.push(finish(slab(rect(-UP.hw, UP.hw, y0 - 0.05, TOP - 0.16), H, 0.4), F, (u, y, v) => (v < -0.01 ? 0.7 : 1)), finish(box(-UP.hw - 0.08, UP.hw + 0.08, TOP - 0.18, TOP, -0.4, 0.1), F, 1.03));
    // ---- the ends
    const e = { cx: x + s * hw, cz: z + d / 2, nx: s, nz: 0 }, u = { cx: x + s * UP.hw, cz: z + d / 2, nx: s, nz: 0 }, ud = d / 2 - UP.back;
    W.push(finish(box(-d / 2 + 0.45, d / 2 - 0.45, -0.1, T, -0.45, 0), e, 0.95), finish(box(-d / 2, d / 2, T, T + 0.78, -0.25, 0), e, 1), finish(box(-ud + 0.4, ud - 0.4, T - 0.05, TOP, -0.4, 0), u, 0.97));
  }
  const xa = x - hw + 0.3, xb = x + hw - 0.3, ua = x - UP.hw + 0.2, ub = x + UP.hw - 0.2;
  W.push(finish(box(xa, xb, T - 0.2, T, z + 0.3, z + d - 0.3), WORLD, 0.9), finish(box(ua, ub, TOP - 0.3, TOP - 0.1, z + UP.back + 0.2, z + d - UP.back - 0.2), WORLD, 0.85));
  const add = (L, m, name) => { const o = new Mesh(merge(L), m); o.castShadow = o.receiveShadow = true; o.name = name; G.add(o); return o; };
  add(W, mat, 'walls');
  const line = kahgelMaterial(kah, U, noise, 'dg-line'); line.color.setRGB(2.1, 2.3, 2.7); line.polygonOffset = true; line.polygonOffsetFactor = -1; add(E, line, 'lines').userData.noCollide = true;
  const wood = new MeshStandardMaterial({ color: 0x5a3323, roughness: 0.75, side: DoubleSide }); litPatch(wood, U, 'sardar-wood', 0.6); add(D, wood, 'timber');
  const glass = new MeshStandardMaterial({ color: 0xa3a69e, roughness: 0.2, metalness: 0.1 }); litPatch(glass, U, 'sardar-glass', 1.6); add(GL, glass, 'glass');
  const lat = new MeshStandardMaterial({ map: latticeTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.95, color: 0xe0cdb6 }); litPatch(lat, U, 'lattice', 0.7); add(LT, lat, 'balustrade');
  return G;
}
