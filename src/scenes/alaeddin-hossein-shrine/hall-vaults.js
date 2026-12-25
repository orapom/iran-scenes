// The great mirrored hall overhead, after the picture straight up (dh-hall-up; int2015-2). The middle aisle, 5.3 m wide (solved from that picture's own perspective: NOTES.md, row 36),
// is laid all over with folded fans of glass a hand's breadth wide, row upon row round a roundel, small dark blue stars between them; its first and fourth fields open in a black eight-sided
// shaft with a lamp box. On both sides of it, bay by bay, smooth domes of fine mosaic on low webs under a net, between broad flat ribs of flowered glass with stepped pale edges.
// Every capital hangs free; its foot is a round grille of white tracery before the dark.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4 } from 'three';
import { inside } from './inside.js';
import { SOUTH } from './inner-plan.js';
import { AISLE } from './hall-south-wall.js';
import { archAt } from '../../lib/shrine/arch.js';
import { Bag, box, quads } from './kit.js';
import { capital } from './inner-kit.js';
import { flames } from './crystal.js';
import { even, facetGeometry, fans } from './crisp-mirror.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-vaults', name: { fa: 'طاق‌های آینهٔ شبستان', en: "The hall's mirror vaults" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 48.4, d: 21.8, h: 5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-south-hall', 'reference photos dh-hall-up, int2015-2 (SOURCES.md)'],
  budget: { tris: 260000 },
};
const Q = { ...SOUTH, bz: (SOUTH.z0 - AISLE - SOUTH.z1) / SOUTH.nz }, RIB = 0.34, WIDE = 0.56, BEAM = 0.62, TAU = Math.PI * 2;
// height of an arch's underside at t (-1..1) between two capitals L apart
const under = (L, t) => { const hw = L / 2 - BEAM + 0.12, x = Math.min(1, Math.abs(t)) * L / 2; if (x >= hw) return Q.spring; let lo = Q.spring, hi = Q.apex; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; archAt(hw, Q.spring, Q.apex, m, 1.9) > x ? lo = m : hi = m; } return (lo + hi) / 2; };
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]);

// one arch along local x, length L, half width `hw`; its underside flowered glass, or fans
function rib(S, M, L, hw, plain) {
  const n = 20, U = [], C = [], E = [], G = []; let s = 0;
  for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n; if (Math.abs((a + b) / 2) * L / 2 > L / 2 - BEAM + 0.1) continue; const x0 = a * L / 2, x1 = b * L / 2, y0 = under(L, a), y1 = under(L, b), l = Math.hypot(x1 - x0, y1 - y0), N = [(y1 - y0) / l, -(x1 - x0) / l, 0];
    const q = (za, zb, d, V, w) => V.push([[x0, y0 + d, za], [x1, y1 + d, za], [x1, y1 + d, zb], [x0, y0 + d, zb], N, [[0, s], [0, s + l], [w, s + l], [w, s]]]), up = (z, e, d0, d1, V) => V.push([[x0, y0 + d0, z], [x1, y1 + d0, z], [x1, y1 + d1, z], [x0, y0 + d1, z], [0, 0, e], [[0, s], [0, s + l], [0.12, s + l], [0.12, s]]]);
    if (plain) q(-hw, hw, 0, U, 1); else q(-hw, hw, 0.12, G, 1);
    for (const e of [-1, 1]) { up(e * hw, e, 0, 0.05, E); q(e * hw, e * (hw + 0.045), 0.05, C, 0.12); up(e * (hw + 0.045), e, 0.05, 0.11, E); q(e * (hw + 0.045), e * (hw + 0.09), 0.11, E, 0.12); up(e * (hw + 0.09), e, 0.11, 0.32, E); } s += l; }
  if (plain) S.add(M.hRib, quads(U)); else S.add(M.hBack, quads(G)); S.add(M.hThread, quads(C)); S.add(M.hCame, quads(E));
}
function ribFans(L, hw) {
  const at = (a, f, d) => { const t = d * (1 - f), k = (L / 2 - BEAM + 0.1) / (L / 2); return [t * k * L / 2, under(L, t * k), (Math.max(0, Math.min(1, a)) - 0.5) * 2 * (hw - 0.02)]; }, T = [];
  for (const d of [-1, 1]) { const A = (a, f) => at(a, f, d), nor = (a, f) => { const p = at(0.5, Math.max(0, f - 0.02), d), q = at(0.5, Math.min(1, f + 0.02), d), v = norm(sub(q, p)); return v[0] > 0 ? [v[1], -v[0], 0] : [-v[1], v[0], 0]; }; const E = even(A, nor), m = Math.round(E.len / 0.3); T.push(...fans(E.at, E.nor, Array.from({ length: m }, (_, i) => [i / m, (i + 1.25) / m, Math.max(2, Math.round(hw * 2 / 0.36))]), { pleats: 6, deep: 0.07, fold: 0.03 })); }
  return facetGeometry(T, () => [0, -1, 0], 11);
}
// a bay's web as a surface from the arches' upper edges in to a ring of radius r; x0, x1: how far the web reaches each way from the middle of a bay bx wide
function surface(bx, x0, x1, r, yr, pw) {
  const Z = Q.bz / 2 - RIB - 0.09, n = 48, cx = (x1 - x0) / 2, X = (x0 + x1) / 2, cr = Math.round(Math.atan2(Z, X) / TAU * n), E = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); if (i === cr || i === n / 2 - cr || i === n / 2 + cr || i === n - cr) return [cx + Math.sign(c) * X, Q.spring + 0.3, Math.sign(s) * Z];
    const k = Math.min(X / Math.max(1e-6, Math.abs(c)), Z / Math.max(1e-6, Math.abs(s))), x = cx + c * k, z = s * k, on = Math.abs(Math.abs(x - cx) - X) < 1e-4; return [x, (on ? under(Q.bz, z / (Q.bz / 2)) : under(bx, x / (bx / 2))) + 0.3, z]; });
  const at = (a, f) => { const t = ((a % 1) + 1) % 1 * n, i = Math.floor(t), w = t - i, p = E[i % n], q = E[(i + 1) % n], P = p.map((v, j) => v + (q[j] - v) * w), u = 1 - Math.pow(1 - f, pw); return [P[0] + (cx + Math.cos(a * TAU) * r - P[0]) * f, P[1] + (yr - P[1]) * u, P[2] + (Math.sin(a * TAU) * r - P[2]) * f]; };
  const nor = (a, f) => { const e = 0.006, c = norm(cross(sub(at(a + e, f), at(a - e, f)), sub(at(a, Math.min(1, f + 0.03)), at(a, Math.max(0, f - 0.03))))); return c[1] > 0 ? c.map((v) => -v) : c; };
  return { at, nor, cx, n };
}
const grid = (n, m, P, N0, uv) => { const V = [], N = [], U = []; for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { V.push(...P(i + a, k + b)); N.push(...N0(i + a, k + b)); U.push(...uv(i + a, k + b)); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g; };
const ring = (S, m, cx, y, r0, r1, h, n = 40) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t, q, Y) => [cx + Math.cos(t) * q, Y, Math.sin(t) * q], l = r1 * TAU / n; L.push([p(a, r1, y), p(b, r1, y), p(b, r0, y), p(a, r0, y), [0, -1, 0], [[0, i * l], [0, i * l + l], [0.12, i * l + l], [0.12, i * l]]], [p(a, r0, y), p(b, r0, y), p(b, r0, y + h), p(a, r0, y + h), [-Math.cos(a), 0, -Math.sin(a)], [[0, i * l], [0, i * l + l], [0.1, i * l + l], [0.1, i * l]]]); } S.add(m, quads(L)); };
// a side bay: pendentives of plain rows under a net of thin raised lines, and a smooth dome nearly as wide as the bay
function domeBay(S, M, bx, h0, h1) {
  const x0 = bx / 2 - h0 - 0.09, x1 = bx / 2 - h1 - 0.09, r = Math.min((x0 + x1) / 2, Q.bz / 2 - RIB - 0.09) - 0.07, yr = Q.apex + 0.42, F = surface(bx, x0, x1, r, yr, 1.5), { at, nor, cx, n } = F, H = 0.86;
  S.add(M.hRows, grid(n, 6, (i, k) => at(i / n, k / 6), (i, k) => nor(i / n, k / 6), (i, k) => [i / n * 12, k / 6 * 1.6]));
  const net = [], w = 0.017; for (let j = 0; j < 16; j++) for (const d of [-1, 1]) { const L = Array.from({ length: 7 }, (_, k) => { const f = k / 6 * 0.98, a = (j + 0.5) / 16 + d * f * 0.1; return [at(a, f), nor(a, f)]; }); for (let k = 0; k < 6; k++) { const [p, np] = L[k], [q, nq] = L[k + 1], t = sub(q, p), l = Math.hypot(...t) || 1, s0 = norm(cross(t, np)).map((v) => v * w), s1 = norm(cross(t, nq)).map((v) => v * w), o = (v, nn, sd, e) => v.map((x, i) => x + nn[i] * 0.016 + sd[i] * e); net.push([o(p, np, s0, -1), o(q, nq, s1, -1), o(q, nq, s1, 1), o(p, np, s0, 1), np, [[0, k * l], [0, k * l + l], [0.05, k * l + l], [0.05, k * l]]]); } }
  S.add(M.hCame, quads(net)); ring(S, M.hCame, cx, yr - 0.03, r - 0.06, r + 0.02, 0.08);
  const cap = (k) => { const t = k / 8 * Math.PI / 2; return [Math.max(0.004, Math.cos(t)) * (r - 0.05), yr + 0.03 + Math.sin(t) * H, t]; }; S.add(M.hDome, grid(40, 8, (i, k) => { const [q, y] = cap(k), a = i / 40 * TAU; return [cx + Math.cos(a) * q, y, Math.sin(a) * q]; }, (i, k) => { const t = cap(k)[2], a = i / 40 * TAU; return norm([-Math.cos(a) * Math.cos(t) / r, -Math.sin(t) / H, -Math.sin(a) * Math.cos(t) / r]); }, (i, k) => { const [q, , t] = cap(k), a = i / 40 * TAU; void t; return [Math.cos(a) * (q + (8 - k) * 0.05), Math.sin(a) * (q + (8 - k) * 0.05)]; }));
}
// a field of the middle aisle: fans round a roundel, or round a black shaft
function fanBay(S, M, bx, shaft) {
  const x = bx / 2 - WIDE - 0.09, r = shaft ? 0.62 : 0.6, yr = Q.apex + (shaft ? 0.75 : 0.62), F0 = surface(bx, x, x, r, yr, 2.3), n = F0.n, { at, nor } = even(F0.at, F0.nor), T = fans(at, nor, [34, 33, 31, 28, 25, 22, 19, 16, 14].map((m, i) => [i / 9, Math.min(1, (i + 1.25) / 9), m]), { pleats: 7, deep: 0.085, fold: 0.036 });
  S.add(M.hBack, grid(n, 5, (i, k) => { const p = at(i / n, k / 5), q = nor(i / n, k / 5); return p.map((v, j) => v - q[j] * 0.12); }, (i, k) => nor(i / n, k / 5), (i, k) => [i / n * 12, k * 0.4]));
  // the small dark blue stars in the joints
  const star = []; for (const [f, m] of [[0.15, 17], [0.45, 14], [0.73, 10]]) for (let i = 0; i < m; i++) { const a = (i + 0.25) / m, p = at(a, f), q = nor(a, f), u = norm(cross(q, [0.3, 0.1, 0.9])), v = cross(q, u), c = p.map((e, j) => e + q[j] * 0.035), pt = (k) => { const A = k * TAU / 12, R = k % 2 ? 0.018 : 0.036; return c.map((e, j) => e + (u[j] * Math.cos(A) + v[j] * Math.sin(A)) * R); }; for (let k = 0; k < 12; k++) star.push([c, pt(k), pt(k + 1), pt(k + 1), q, [[0, 0], [1, 0], [1, 1], [1, 1]]]); } S.add(M.hStarBlue, quads(star));
  ring(S, M.hCame, 0, yr - 0.05, r - 0.1, r + 0.02, 0.1); ring(S, M.hThread, 0, yr - 0.065, r - 0.055, r - 0.035, 0.02);
  if (shaft) { S.add(M.black, new CylinderGeometry(r - 0.08, r - 0.08, 0.9, 8, 1, false).translate(0, yr + 0.5, 0)); S.add(M.hShaft, box(-0.14, 0.14, yr - 0.28, yr + 0.1, -0.2, 0.2)); S.add(M.hShaft, box(-0.02, 0.02, yr, yr + 0.5, -0.02, 0.02)); }
  else { const g = grid(24, 3, (i, k) => { const q = (1 - k / 3) * (r - 0.1), a = i / 24 * TAU; return [Math.cos(a) * q, yr + 0.02 + 0.04 * k / 3, Math.sin(a) * q]; }, () => [0, -1, 0], (i, k) => { const q = (1 - k / 3) * 0.5, a = i / 24 * TAU; return [0.5 + Math.cos(a) * q, 0.5 + Math.sin(a) * q]; }); S.add(M.hRound, g); }
  return facetGeometry(T, () => [0, -1, 0], 5);
}
const M4 = new Matrix4();
function inst(S, at, G, name) { for (const o of S.group(false).children) many(o.geometry, o.material, at, G, name); }
function many(geo, mat, at, G, name) { const I = new InstancedMesh(geo, mat, at.length); at.forEach(([x, z, ry = 0, sx = 1], i) => I.setMatrixAt(i, M4.makeRotationY(ry).scale({ x: sx, y: 1, z: 1 }).setPosition(x, 0, z))); I.name = name; I.frustumCulled = false; I.userData.noCollide = true; G.add(I); }

export const XS = SOUTH.xs, ZS = Array.from({ length: Q.nz + 1 }, (_, i) => Q.z0 - AISLE - i * Q.bz);
export function build(ctx) {
  const { M, track } = inside(ctx), G = new Group(), P = Math.PI, xs = XS, zs = ZS, mid = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]) / 2), side = SOUTH.bs, c = 5, zm = zs.slice(0, -1).map((z) => z - Q.bz / 2); G.name = 'hall-vaults';
  { const S = new Bag(); domeBay(S, M, side, RIB, RIB); inst(S, mid.flatMap((x, i) => (Math.abs(i - c) > 1 ? zm.map((z) => [x, z]) : [])), G, 'domes'); }
  { const S = new Bag(); domeBay(S, M, side, WIDE, RIB); inst(S, zm.map((z) => [mid[c + 1], z]), G, 'domes'); inst(S, zm.map((z) => [mid[c - 1], z, P]), G, 'domes'); }
  for (const shaft of [false, true]) { const S = new Bag(), at = zm.map((z, j) => [0, z, 0, j]).filter((q) => (q[3] === 0 || q[3] === 3) === shaft).map(([x, z]) => [x, z]), g = fanBay(S, M, SOUTH.bx, shaft); inst(S, at, G, 'fields'); many(g, M.hFans, at, G, 'fields'); }
  { const S = new Bag(); rib(S, M, side, RIB, true); inst(S, mid.flatMap((x, i) => (i === c ? [] : zs.map((z) => [x, z]))), G, 'ribs'); }
  { const S = new Bag(); rib(S, M, Q.bz, RIB, true); inst(S, xs.flatMap((x, i) => (i === c || i === c + 1 ? [] : zm.map((z) => [x, z, P / 2]))), G, 'ribs'); }
  { const S = new Bag(), at = [xs[c], xs[c + 1]].flatMap((x) => zm.map((z) => [x, z, P / 2])); rib(S, M, Q.bz, WIDE, false); inst(S, at, G, 'ribs'); many(ribFans(Q.bz, WIDE), M.hRibFans, at, G, 'ribs'); }
  { const S = new Bag(), at = zs.map((z) => [0, z]); rib(S, M, SOUTH.bx, RIB, false); inst(S, at, G, 'ribs'); many(ribFans(SOUTH.bx, RIB), M.hRibFans, at, G, 'ribs'); }
  const inner = xs.slice(1, -1).flatMap((x) => zs.slice(1, -1).map((z) => [x, z])), rim = xs.flatMap((x, i) => zs.slice(1).filter((z, j) => i > 0 && i < Q.nx && j + 1 === Q.nz).map((z) => [x, z]));
  { const S = new Bag(); capital(S, M, BEAM + 0.08, 0.4, Q.cap[0], Q.cap[1], 2, 5, M.hFacet); S.add(M.hRib, box(-0.45, 0.45, Q.cap[1], Q.cap[1] + 0.36, -0.45, 0.45)); inst(S, [...inner, ...rim], G, 'capitals'); }
  { const S = new Bag(); S.add(M.hFacet, box(-WIDE - 0.02, WIDE + 0.02, Q.cap[1], Q.cap[1] + 0.3, -0.47, 0.47)); inst(S, zs.flatMap((z) => [[xs[c], z], [xs[c + 1], z]]), G, 'capitals'); }
  { const S = new Bag(), y = 4.35, r = Math.PI * 2 / 3; S.add(M.white, new CylinderGeometry(0.014, 0.014, Q.cap[0] - y - 0.1, 5).translate(0, (Q.cap[0] + y) / 2, 0)); S.add(M.white, new CylinderGeometry(0.1, 0.12, 0.13, 12).translate(0, y, 0)); S.add(M.white, new CylinderGeometry(0.05, 0.02, 0.12, 8).translate(0, Q.cap[0] - 0.1, 0)); for (let i = 0; i < 3; i++) S.add(M.white, new BoxGeometry(0.13, 0.008, 0.56).translate(0, y - 0.016, 0.4).rotateY(i * r)); inst(S, inner.map(([x, z], i) => [x, z, i * 0.7]), G, 'fans'); }
  { const S = new Bag(); S.add(M.bulb, new CylinderGeometry(0.045, 0.045, 0.16, 8).translate(0, 5.0, 0)); S.add(M.white, new CylinderGeometry(0.03, 0.05, 0.07, 8).translate(0, 5.11, 0)); S.add(M.black, new CylinderGeometry(0.004, 0.004, 0.62, 3).translate(0, 5.45, 0)); inst(S, inner.map(([x, z]) => [x + 0.5, z + 0.5]), G, 'bulbs');
    // lit, each stands in a white bloom (the prayers photographed there; dh-hall-bays); by day they are off (int2015-2)
    for (const [size, night] of [[1.7, '#dfe6ec'], [5.0, '#454c52']]) { const p = flames(inner.flatMap(([x, z]) => [x + 0.5, 4.98, z + 0.5]), '#000000', size); p.material.userData.pair = [new Color('#000000'), new Color(night)]; track(p.material); G.add(p); } }
  return G;
}
