// What the four tombs' grilles share (hi01, hi57, hi64, hi66): a wall of beaten silver with many-lobed windows, a grille of knobs on rods with green light behind,
// scaled colonnettes, mouldings that run round a box with mitred corners, urns. Each tomb gives its own box, windows and profile.
import { CylinderGeometry, IcosahedronGeometry, InstancedMesh, LatheGeometry, Mesh, Object3D, SphereGeometry, Vector2 } from 'three';
import { archAt } from '../../../lib/shrine/arch.js';
import { rng } from '../../../tex.js';
import { box } from '../front-geo.js';
import { turned } from './column.js';
import { fit, join, plate, quads, rectP, ribbon, sweep } from './geo.js';

export const meta = { id: 'bayn-al-haramayn/inside-cage', name: { fa: 'اجزای ضریح‌ها', en: 'Parts of the tomb grilles' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['refs hi01, hi57, hi64, hi66, hi84'], budget: { tris: 0 } };

// the four sides of a box [u0, u1, v0, v1]: middle, turn, width
export const sidesOf = ([u0, u1, v0, v1]) => ({ s: { u: (u0 + u1) / 2, v: v1, ry: 0, w: u1 - u0 }, n: { u: (u0 + u1) / 2, v: v0, ry: Math.PI, w: u1 - u0 }, e: { u: u1, v: (v0 + v1) / 2, ry: Math.PI / 2, w: v1 - v0 }, w: { u: u0, v: (v0 + v1) / 2, ry: -Math.PI / 2, w: v1 - v0 } });
// outline of a window with a many-lobed head that ends in a point, bottom left over the top to bottom right
export function lobed(cx, w, y0, s, a, lobes = 7, deep = 0.045) {
  const hw = w / 2, L = [], n = 28; for (let i = 0; i <= n; i++) { const t = i / n, y = s + (a - s) * Math.pow(t, 0.85), x = archAt(hw, s, a, y, 2.0), k = Math.abs(Math.sin(t * Math.PI * (lobes / 2))), o = i === n ? 0 : deep * (k - 0.55), d = Math.max(0.001, x + o * (1 - t * 0.4)); L.push([d, y + o * t * 0.6]); } L[n] = [0, a + deep * 1.2];
  return [[cx - hw, y0], ...L.map(([x, y]) => [cx - x, y]), ...L.slice(0, -1).reverse().map(([x, y]) => [cx + x, y]), [cx + hw, y0]];
}
// one course round a box: from [out, y] to [out, y]
export function course([u0, u1, v0, v1], [o0, y0], [o1, y1], skip = '') {
  const at = (o, y) => [[u0 - o, y, v0 - o], [u1 + o, y, v0 - o], [u1 + o, y, v1 + o], [u0 - o, y, v1 + o]], A = at(o0, y0), B = at(o1, y1), P = [], U = [], h = Math.hypot(o1 - o0, y1 - y0); for (const [i, k] of [[0, 'n'], [1, 'e'], [2, 's'], [3, 'w']]) { if (skip.includes(k)) continue; const j = (i + 1) % 4, l = Math.hypot(A[j][0] - A[i][0], A[j][2] - A[i][2]), Q = [[A[i], 0, 0], [A[j], l, 0], [B[j], l, h], [B[i], 0, h]]; for (const q of [0, 3, 2, 0, 2, 1]) { P.push(...Q[q][0]); U.push(l - Q[q][1], Q[q][2]); } } return quads(P, U);
}
export const lid = ([u0, u1, v0, v1], o, y, up = true) => { const c = [[u0 - o, v0 - o], [u0 - o, v1 + o], [u1 + o, v1 + o], [u1 + o, v0 - o]], X = up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; return quads(X.flatMap((k) => [c[k][0], y, c[k][1]]), X.flatMap((k) => c[k])); };

// the silver wall of one side with n windows. o: { y0, y1, sill, spring, apex, part (share of a bay the window takes), pointed }. put(geometry, material); posts and knobs collect places
export function grilleSide(put, M, side, n, o, posts, knobs) {
  const { u, v, ry, w } = side, b = w / n, ww = b * (o.part ?? 0.72), T = (q) => q.rotateY(ry).translate(u, 0, v), L = [], at = (x, z) => [u + x * Math.cos(ry) + z * Math.sin(ry), v - x * Math.sin(ry) + z * Math.cos(ry)];
  for (let i = 0; i < n; i++) L.push(lobed(-w / 2 + (i + 0.5) * b, ww, o.sill, o.spring, o.apex, o.lobes ?? 7)); put(T(plate(rectP(-w / 2, w / 2, o.y0, o.y1), L)), M.silver); for (const l of L) { put(T(sweep(l, 0, -0.21)), M.plain); put(T(ribbon(l, 0.045, 0.0, 0.025)), M.plain); }
  for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + 0.5) * b; put(T(fit(plate(rectP(cx - ww / 2 - 0.03, cx + ww / 2 + 0.03, o.sill - 0.02, o.apex + 0.08), [], -0.075), cx - ww / 2, o.sill, ww * 1, ww * 1)), M.grille); const g = plate(rectP(cx - ww / 2 - 0.05, cx + ww / 2 + 0.05, o.sill - 0.05, o.apex + 0.12), [], -0.2); put(T(fit(g, cx - ww / 2, o.sill - 0.05, ww, o.apex - o.sill + 0.17)), M.green);
    const d = Math.min(0.15, b * 0.11), y = (o.apex + o.y1) / 2 + 0.02, r = [[cx - d * 1.5, y], [cx, y - d], [cx + d * 1.5, y], [cx, y + d]]; put(T(plate(r, [], 0.028)), M.gilt); put(T(plate(r.map(([x, q]) => [cx + (x - cx) * 0.5, y + (q - y) * 0.5]), [], 0.036)), M.goldy);
    put(T(plate([[cx - ww * 0.36, o.sill + 0.0], [cx + ww * 0.36, o.sill], [cx + ww * 0.2, o.sill + 0.12], [cx, o.sill + 0.24], [cx - ww * 0.2, o.sill + 0.12]], [], -0.02)), M.silver); for (const k of [-1, 1]) put(T(plate([[cx + k * ww / 2, o.sill + 0.42], [cx + k * ww / 2, o.sill + 0.68], [cx + k * (ww / 2 - 0.09), o.sill + 0.6]][k > 0 ? 'slice' : 'reverse'](), [], -0.03)), M.plain);
    const c = Math.max(6, Math.round(ww / 0.071)), s = ww / c, m = Math.floor((o.apex - o.sill) / s); for (let a = 0; a < c; a++) for (let q = 0; q < m; q++) { const x = cx - ww / 2 + (a + 0.5) * s, yy = o.sill + (q + 0.5) * s; if (yy > o.spring && Math.abs(x - cx) > archAt(ww / 2, o.spring, o.apex, yy, 2.0) - 0.01) continue; const p = at(x, -0.07); knobs.push([p[0], yy, p[1], s]); } }
  for (let i = 0; i <= n; i++) { const p = at(-w / 2 + i * b, 0.03); posts.push([p[0], p[1]]); }
}
// round colonnette: vase foot, shaft with fine scales, a small head; height h
export const colonnette = (h, r = 0.055) => turned([[0, r * 1.7, 0], [0.05, r * 1.7, 0], [0.08, r * 0.8, 0], [0.2, r * 1.9, 0.12], [0.3, r * 1.1, 0], [0.34, r * 1.3, 0], [0.38, r, 0.12], [h - 0.26, r, 0.12], [h - 0.22, r * 1.4, 0], [h - 0.16, r * 1.1, 0], [h - 0.06, r * 1.9, 0.14], [h, r * 2, 0]], 32);
export function* finish(ctx, M, g, parts, posts, knobs, o) {
  for (const [m, l] of parts) { const e = new Mesh(join(l), m); g.add(e); } const d = new Object3D(), seen = new Set(), P = posts.filter(([u, v]) => { const k = `${u.toFixed(1)},${v.toFixed(1)}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const im = new InstancedMesh(colonnette(o.y1 - o.y0 - 0.02), M.silver, P.length); P.forEach(([u, v], i) => { d.position.set(u, o.y0, v); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); g.add(im); yield;
  // the knobs themselves, drawn only when one stands near
  const K = new InstancedMesh(new SphereGeometry(0.36, 7, 5), M.plain, knobs.length); knobs.forEach(([u, y, v, s], i) => { d.position.set(u, y, v); d.scale.setScalar(s); d.updateMatrix(); K.setMatrixAt(i, d.matrix); }); d.scale.setScalar(1); g.add(K); const c = o.at; g.traverse((q) => { q.userData.noCollide = true; }); g.userData.update = (u, v) => { K.visible = Math.hypot(u - c[0], v - c[1]) < o.near; }; K.visible = false;
}
// a gilt urn with a green enamelled belly and a bunch of flowers (hi84, hi85); y = 0 at its foot
export function urns(M, list, flowers = true) {
  const R = rng(41), d = new Object3D(), out = [], put = (q, m) => { const e = new InstancedMesh(q, m, list.length); list.forEach(([u, y, v, s], i) => { d.position.set(u, y, v); d.rotation.y = i * 1.3; d.scale.setScalar(s); d.updateMatrix(); e.setMatrixAt(i, d.matrix); }); e.userData.noCollide = true; out.push(e); };
  put(new LatheGeometry([[0.001, 0], [0.17, 0], [0.17, 0.03], [0.07, 0.08], [0.05, 0.18], [0.1, 0.22], [0.06, 0.25], [0.16, 0.34], [0.22, 0.48], [0.24, 0.62], [0.2, 0.72], [0.25, 0.76], [0.26, 0.8], [0.18, 0.78]].map(([r, y]) => new Vector2(r, y)), 24), M.gilt); put(new CylinderGeometry(0.236, 0.2, 0.2, 24, 1, true).translate(0, 0.54, 0), M.leafy);
  if (flowers) { const red = [], white = [], leaf = []; for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.27, y = 0.86 + 0.2 * Math.cos(r * 5) * (0.6 + 0.4 * R()); (i % 3 === 0 ? white : i % 3 === 1 ? red : leaf).push(new IcosahedronGeometry(i % 3 === 2 ? 0.05 : 0.062, 0).scale(1, i % 3 === 2 ? 0.4 : 0.8, 1).rotateY(a).translate(Math.cos(a) * r, y - (i % 3 === 2 ? 0.06 : 0), Math.sin(a) * r)); } put(join(red), M.petalRed); put(join(white), M.petalWhite); put(join(leaf), M.foliage); }
  return out;
}
export { box };
