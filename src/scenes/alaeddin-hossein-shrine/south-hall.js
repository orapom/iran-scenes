// The south prayer hall from inside (photo int2015-2; plan in PLAN.md#inside): 48 x 23 m without a single column. Eleven by five
// bays of pointed mirror vaults spring from capitals that hang in the air, their ceiling fans under them; broad arches of
// star-cut glass run between them, and over each bay a web of kites closes to a small round cap. Wall piers on a carved
// dado of green-white marble, tall wooden doors with coloured fanlights along the north side, five windows at each end.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, SphereGeometry } from 'three';
import { inside } from './inside.js';
import { ALLEY, FLOOR, SOUTH } from './inner-plan.js';
import { archAt } from '../../lib/shrine/arch.js';
import { Bag, arch, box, face, quads, reveal } from './kit.js';
import { blind, capital, guard, place, prisms, rect, strip } from './inner-kit.js';
import { floor } from './tomb.js';

import { AISLE, build as southSide } from './hall-south-wall.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/south-hall', name: { fa: 'شبستان جنوبی از درون', en: 'The south prayer hall, inside' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 48.4, d: 23.5, h: 10.8 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#the-south-hall'],
  budget: { tris: 220000 },
};
const Q = { ...SOUTH, bz: (SOUTH.z0 - AISLE - SOUTH.z1) / SOUTH.nz }, RIB = 0.34, BEAM = 0.62;   // half-width of the arches between two capitals, half-size of a capital's head
// height of the arches' underside at t (-1..1) between two capitals
const under = (L, t) => { const hw = L / 2 - BEAM + 0.12, x = Math.abs(t) * L / 2; if (x >= hw) return Q.spring; let lo = Q.spring, hi = Q.apex; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; archAt(hw, Q.spring, Q.apex, m, 1.9) > x ? lo = m : hi = m; } return (lo + hi) / 2; };
// one arch along local x, length L, its underside and its two cheeks
function rib(S, M, L) {
  const n = 20, U = [], C = [], E = []; let s = 0; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n, x0 = a * L / 2, x1 = b * L / 2, y0 = under(L, a), y1 = under(L, b), l = Math.hypot(x1 - x0, y1 - y0), N = [(y1 - y0) / l, -(x1 - x0) / l, 0]; if (Math.abs((a + b) / 2) * L / 2 > L / 2 - BEAM + 0.1) continue;
    const q = (za, zb, d, V, w) => V.push([[x0, y0 + d, za], [x1, y1 + d, za], [x1, y1 + d, zb], [x0, y0 + d, zb], N, [[0, s], [0, s + l], [w, s + l], [w, s]]]), up = (z, e, d0, d1, V) => V.push([[x0, y0 + d0, z], [x1, y1 + d0, z], [x1, y1 + d1, z], [x0, y0 + d1, z], [0, 0, e], [[0, s], [0, s + l], [0.12, s + l], [0.12, s]]]);
    q(-RIB, RIB, 0, U, 1);   // the broad underside with its pattern
    // on each side three steps of bright glass, each a little higher and farther out, then the cheek up to the web (int2015-2)
    for (const e of [-1, 1]) { up(e * RIB, e, 0, 0.05, E); q(e * RIB, e * (RIB + 0.045), 0.05, E, 0.12); up(e * (RIB + 0.045), e, 0.05, 0.11, C); q(e * (RIB + 0.045), e * (RIB + 0.09), 0.11, E, 0.12); up(e * (RIB + 0.09), e, 0.11, 0.32, C); } s += l; }
  S.add(M.hRib, quads(U)); S.add(M.hGilt, quads(C)); S.add(M.hCame, quads(E));
}
// the web of one bay: from the arches' upper edges in to a ring, laid in rows of small glass, a net of pale raised strips over it, and the smooth cap
function web(S, M) {
  const X = Q.bx / 2 - RIB - 0.09, Z = Q.bz / 2 - RIB - 0.09, n = 40, m = 6, r = 1.12, yr = Q.apex + 0.5, TAU = Math.PI * 2;
  // the web as a surface: a round it (0..1), f from the arches (0) to the ring (1); the four points nearest the corners are drawn into them, so no gap shows beside a capital
  const cr = Math.round(Math.atan2(Z, X) / TAU * n), edgeAt = (i) => { i = ((i % n) + n) % n; const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); if (i === cr || i === n / 2 - cr || i === n / 2 + cr || i === n - cr) return [Math.sign(c) * X, Q.spring + 0.3, Math.sign(s) * Z]; const k = Math.min(X / Math.max(1e-6, Math.abs(c)), Z / Math.max(1e-6, Math.abs(s))), x = c * k, z = s * k, on = Math.abs(Math.abs(x) - X) < 1e-4; return [x, (on ? under(Q.bz, z / (Q.bz / 2)) : under(Q.bx, x / (Q.bx / 2))) + 0.3, z]; };
  const E = Array.from({ length: n }, (_, i) => edgeAt(i)), at = (a, f) => { const t = ((a % 1) + 1) % 1 * n, i = Math.floor(t), w = t - i, p = E[i % n], q = E[(i + 1) % n], x = p[0] + (q[0] - p[0]) * w, y = p[1] + (q[1] - p[1]) * w, z = p[2] + (q[2] - p[2]) * w, u = 1 - Math.pow(1 - f, 1.6); return [x + (Math.cos(a * TAU) * r - x) * f, y + (yr - y) * u, z + (Math.sin(a * TAU) * r - z) * f]; };
  const nor = (a, f) => { const e = 0.004, p = at(a - e, f), q = at(a + e, f), g = at(a, Math.max(0, f - e * 4)), h = at(a, Math.min(1, f + e * 4)), A = q.map((v, i) => v - p[i]), B = h.map((v, i) => v - g[i]), c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...c) || 1, d = c[1] > 0 ? -1 : 1; return c.map((v) => v / l * d); };
  const mesh = (N0, M0, P, Nn, uv) => { const V = [], N = [], U = []; for (let k = 0; k < M0; k++) for (let i = 0; i < N0; i++) for (const [a, b] of (i + k) % 2 ? [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]] : [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { V.push(...P(i + a, k + b)); N.push(...Nn(i + a, k + b)); U.push(...uv(i + a, k + b)); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g; };
  S.add(M.hRows, mesh(n, m, (i, k) => at(i / n, k / m), (i, k) => nor(i / n, k / m), (i, k) => [i / n * 12, k / m * 2.1]));
  // the net: twenty-four strips each way from the arches to the ring, crossing in lozenges, 3 cm wide, standing out of the glass
  const net = [], w = 0.017; for (let j = 0; j < 24; j++) for (const d of [-1, 1]) { const L = Array.from({ length: 9 }, (_, k) => { const f = k / 8 * 0.985, a = (j + 0.5) / 24 + d * f * 0.125; return [at(a, f), nor(a, f)]; }); for (let k = 0; k < 8; k++) { const [p, np] = L[k], [q, nq] = L[k + 1], t = q.map((v, i) => v - p[i]), l = Math.hypot(...t) || 1, side = (nn) => { const c = [t[1] * nn[2] - t[2] * nn[1], t[2] * nn[0] - t[0] * nn[2], t[0] * nn[1] - t[1] * nn[0]], e = Math.hypot(...c) || 1; return c.map((v) => v / e * w); }, s0 = side(np), s1 = side(nq), o = (v, nn, sd, e, h) => v.map((x, i) => x + nn[i] * h + sd[i] * e); 
      net.push([o(p, np, s0, -1, 0.022), o(q, nq, s1, -1, 0.022), o(q, nq, s1, 1, 0.022), o(p, np, s0, 1, 0.022), np, [[0, k * l], [0, k * l + l], [0.05, k * l + l], [0.05, k * l]]]); } }
  S.add(M.hCame, quads(net));
  // the cap: a smooth shallow bowl in rings of the same small pieces, a gilt line at its foot
  const H = 0.62, cap = (k) => { const t = k / 4 * Math.PI / 2; return [Math.max(0.01, Math.cos(t)) * (r - 0.03), yr + 0.05 + Math.sin(t) * H]; }; S.add(M.hRows, mesh(24, 4, (i, k) => { const [q, y] = cap(k), a = i / 24 * TAU; return [Math.cos(a) * q, y, Math.sin(a) * q]; }, (i, k) => { const t = k / 4 * Math.PI / 2, a = i / 24 * TAU, c = Math.cos(t) / r, s = Math.sin(t) / H, l = Math.hypot(c, s); return [-Math.cos(a) * c / l, -s / l, -Math.sin(a) * c / l]; }, (i, k) => [i / 24 * 6, k * 0.4]));
  const R = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, b = (i + 1) / 32 * TAU, p = (t, q, y) => [Math.cos(t) * q, y, Math.sin(t) * q]; R.push([p(a, r + 0.03, yr - 0.03), p(b, r + 0.03, yr - 0.03), p(b, r - 0.08, yr - 0.03), p(a, r - 0.08, yr - 0.03), [0, -1, 0], [[0, i * 0.22], [0, i * 0.22 + 0.22], [0.12, i * 0.22 + 0.22], [0.12, i * 0.22]]], [p(a, r - 0.08, yr - 0.03), p(b, r - 0.08, yr - 0.03), p(b, r - 0.08, yr + 0.06), p(a, r - 0.08, yr + 0.06), [-Math.cos(a), 0, -Math.sin(a)], [[0, i * 0.22], [0, i * 0.22 + 0.22], [0.1, i * 0.22 + 0.22], [0.1, i * 0.22]]]); } S.add(M.hCame, quads(R));
}
const inst = (S, at, G, name) => { const m = new Matrix4(); for (const [mat, L] of S.m) for (const mesh of new Bag().add(mat, L[0]).group(false).children) { const geo = L.length > 1 ? merged(L) : mesh.geometry, I = new InstancedMesh(geo, mat, at.length); at.forEach(([x, z, ry = 0], i) => I.setMatrixAt(i, m.makeRotationY(ry).setPosition(x, 0, z))); I.name = name; I.frustumCulled = false; I.userData.noCollide = true; G.add(I); } };
const merged = (L) => { const b = new Bag(), k = {}; for (const g of L) b.add(k, g); return b.group(false).children[0].geometry; };

export function build(ctx) {
  const { M } = inside(ctx), G = new Group(), B = new Bag('hall-walls'), X = Q.x, z0 = Q.z0, z1 = Q.z1, P = Math.PI; G.name = 'south-hall';
  const xs = Array.from({ length: Q.nx + 1 }, (_, i) => -X + i * Q.bx), zs = Array.from({ length: Q.nz + 1 }, (_, i) => z0 - AISLE - i * Q.bz);
  // vaults, arches, capitals, fans
  { const S = new Bag(); web(S, M); const at = []; for (let i = 0; i < Q.nx; i++) for (let j = 0; j < Q.nz; j++) at.push([xs[i] + Q.bx / 2, zs[j] - Q.bz / 2]); inst(S, at, G, 'webs'); }
  { const S = new Bag(); rib(S, M, Q.bx); const at = []; for (let i = 0; i < Q.nx; i++) for (const z of zs) at.push([xs[i] + Q.bx / 2, z]); inst(S, at, G, 'ribs-x'); } { const S = new Bag(); rib(S, M, Q.bz); const at = []; for (const x of xs) for (let j = 0; j < Q.nz; j++) at.push([x, zs[j] - Q.bz / 2, P / 2]); inst(S, at, G, 'ribs-z'); }
  const inner = xs.slice(1, -1).flatMap((x) => zs.slice(1, -1).map((z) => [x, z])), rim = xs.flatMap((x, i) => zs.slice(1).filter((z, j0) => { const j = j0 + 1; return i === 0 || i === Q.nx || j === Q.nz; }).map((z) => [x, z]));
  { const S = new Bag(); capital(S, M, BEAM + 0.08, 0.4, Q.cap[0], Q.cap[1], 2, 5, M.hFacet); S.add(M.hRib, box(-0.45, 0.45, Q.cap[1], Q.cap[1] + 0.36, -0.45, 0.45));   // the block from which the ribs spring
    inst(S, [...inner, ...rim], G, 'capitals'); }
  { const S = new Bag(), y = 4.35; S.add(M.white, new CylinderGeometry(0.014, 0.014, Q.cap[0] - y - 0.1, 5).translate(0, (Q.cap[0] + y) / 2, 0)); S.add(M.white, new CylinderGeometry(0.1, 0.12, 0.13, 12).translate(0, y, 0)); S.add(M.white, new CylinderGeometry(0.05, 0.02, 0.12, 8).translate(0, Q.cap[0] - 0.1, 0)); for (let i = 0; i < 3; i++) S.add(M.white, box(-0.065, 0.065, y - 0.02, y - 0.012, 0.12, 0.68).rotateY(i * 2.0944)); inst(S, inner.map(([x, z], i) => [x, z, i * 0.7]), G, 'fans'); }
  { const S = new Bag(); S.add(M.bulb, new CylinderGeometry(0.045, 0.045, 0.16, 8).translate(0.0, 5.0, 0)); S.add(M.white, new CylinderGeometry(0.03, 0.05, 0.07, 8).translate(0, 5.11, 0)); S.add(M.black, new CylinderGeometry(0.004, 0.004, 0.62, 3).translate(0, 5.45, 0)); inst(S, inner.map(([x, z]) => [x + 0.5, z + 0.5]), G, 'bulbs'); }
  // the walls: up to the vaults, cut by doors and windows; local x along the wall
  const wall = (L, edges, holes, fill, o = {}) => { const S = new Bag(), top = Q.apex + 0.3; S.add(M.hStar, face(rect(-L / 2, L / 2, 0, top), holes.map((h) => arch({ y0: 0.001, ...h }, 14)))); for (const h of holes) { guard(S, M.hEdge, arch({ ...h, y0: h.y0 ?? 0 }, 14), 0.14, 0.06); if (!h.open) fill(S, h); else S.add(M.hNet, reveal(arch({ y0: 0, ...h }, 14), 0, -(h.open), false)); }
    const E = [...holes].filter((h) => !(h.y0 > 0.3)).sort((p, q) => p.x - q.x).map((h) => [h.x - h.w / 2 - 0.02, h.x + h.w / 2 + 0.02]); E.push([L / 2, L / 2]); let a = -L / 2; const sills = holes.filter((h) => h.y0 > 0.3); for (const [p, q] of E) { if (p - a > 0.05) { let c = a; for (const w of sills.filter((w) => w.x > a && w.x < p).sort((s, t) => s.x - t.x)) { dado(S, c, w.x - w.w / 2, Q.dado); dado(S, w.x - w.w / 2, w.x + w.w / 2, Math.min(Q.dado, w.y0)); c = w.x + w.w / 2; } dado(S, c, p, Q.dado); } a = q; }
    for (const [a, b] of o.gap ? [[-L / 2, -o.gap], [o.gap, L / 2]] : [[-L / 2, L / 2]]) { S.add(M.hEdge, strip(a, b, 4.72, 4.86, 0.03)); S.add(M.hScroll, face(rect(a, b, 4.86, 5.5)).translate(0, 0, 0.012)); S.add(M.hEdge, strip(a, b, 5.5, 5.64, 0.03)); S.add(M.hPlain, prisms(a, b, 5.64, 5.95, 0.02, 0.16, Math.round((b - a) / 0.3))); }
    for (const e of edges) if (!holes.some((h) => Math.abs(h.x - e) < h.w / 2 + 0.75)) { const w = 0.52, d = 0.42; S.add(M.hScroll, face(rect(e - w, e + w, Q.dado, Q.cap[0])).translate(0, 0, d)); for (const s of [-1, 1]) { S.add(M.hStar, quads([[[e + s * w, Q.dado, 0], [e + s * w, Q.dado, d], [e + s * w, Q.cap[0], d], [e + s * w, Q.cap[0], 0], [s, 0, 0], [[0, 0], [d, 0], [d, 3.85], [0, 3.85]]]])); S.add(M.hEdge, box(e + s * w - 0.04, e + s * w + 0.04, Q.dado, Q.cap[0], d - 0.03, d + 0.03)); } S.add(M.marble, box(e - w - 0.06, e + w + 0.06, 0, Q.dado - 0.12, 0, d + 0.06)); S.add(M.marble, box(e - w - 0.11, e + w + 0.11, Q.dado - 0.12, Q.dado, 0, d + 0.11)); S.add(M.marble, box(e - w - 0.1, e + w + 0.1, 0, 0.18, 0, d + 0.1)); S.add(M.onyx, box(e - w + 0.1, e + w - 0.1, 0.35, Q.dado - 0.3, d + 0.06, d + 0.075)); }
    for (const c of o.panels || []) blind(S, M.hScroll, M.hEdge, { x: c, w: 1.7, y0: 6.9, spring: 7.7, apex: 8.7 }, 0.1); return S; };
  const dado = (S, a, b, h) => { if (b - a < 0.04) return; S.add(M.marble, box(a, b, 0, h - 0.08, 0, 0.012)); S.add(M.marble, box(a, b, h - 0.08, h, 0, 0.035)); };
  const fan = (S, o, z, sp) => { S.add(M.fan, face(arch({ x: o.x, w: o.w, y0: sp, spring: Math.max(sp, o.spring), apex: o.apex }, 14), [], { u0: o.x - o.w / 2, v0: sp, su: o.w, sv: o.apex - sp }).translate(0, 0, z)); };
  const door = (S, o) => { const z = -0.32, sp = 2.35, w = o.w / 2; S.add(M.hPlain, reveal(arch({ ...o, y0: 0 }, 14), 0, z, false)); fan(S, o, z, sp); S.add(M.pane, face(rect(o.x - w, o.x + w, 0.8, sp), [], { u0: o.x - w, su: 0.32, v0: 0.8, sv: 0.52 }).translate(0, 0, z)); S.add(M.dark, box(o.x - w, o.x + w, 0, 0.8, z - 0.03, z + 0.05)); S.add(M.dark, box(o.x - w, o.x + w, sp - 0.07, sp + 0.07, z, z + 0.08)); for (const e of [-w + 0.05, -w / 2, 0, w / 2, w - 0.05]) S.add(M.dark, box(o.x + e - 0.05, o.x + e + 0.05, 0, sp, z, z + 0.07)); guard(S, M.dark, arch({ x: o.x, w: o.w - 0.2, y0: sp, spring: Math.max(sp, o.spring), apex: o.apex - 0.12 }, 14).map(([x, y]) => [x, y]), 0.1, -z - 0.24); for (const e of [-w * 0.75, -w * 0.25, w * 0.25, w * 0.75]) S.add(M.wood, box(o.x + e - w * 0.17, o.x + e + w * 0.17, 0.14, 0.66, z + 0.05, z + 0.065)); };
  const window = (S, o) => { const z = -0.3, sp = o.spring - 0.1; S.add(M.hPlain, reveal(arch(o, 14), 0, z)); fan(S, o, z, sp); S.add(M.pane, face(rect(o.x - o.w / 2, o.x + o.w / 2, o.y0, sp), [], { u0: o.x - o.w / 2, su: o.w / Math.max(2, Math.round(o.w / 0.36)), v0: o.y0, sv: 0.5 }).translate(0, 0, z)); S.add(M.dark, box(o.x - o.w / 2, o.x + o.w / 2, sp - 0.05, sp + 0.05, z, z + 0.06)); };
  const W = X * 2, D = z0 - z1, mid = xs.slice(0, -1).map((x) => x + Q.bx / 2);
  place(B, wall(W, xs, mid.map((x) => ({ x, w: 2.7, spring: 2.45, apex: 4.05, open: Math.abs(x) < 0.1 ? 0.5 : 0 })), door, { panels: mid }), 0, 0, z1);   // north: eleven doors, the middle one open
  for (const s of [-1, 1]) for (const k of [0, 1]) { const x = s * (1.29 - k * 0.05), z = z1 - 0.55 - k * 0.66; B.add(M.dark, box(x - 0.02, x + 0.02, 0.05, 2.35, z - 0.64, z)); B.add(M.wood, box(x - 0.026, x + 0.026, 0.2, 0.75, z - 0.56, z - 0.08)); } B.add(M.dark, box(-1.35, 1.35, 2.35, 2.45, z1 - 0.42, z1 - 0.32)); fan(B, { x: 0, w: 2.7, spring: 2.45, apex: 4.05 }, z1 - 0.37, 2.45);
  // the ends: west three wide doors with a small window on each side (int2015-2, v-574Ih-126), east two arches closed by dark curtains with a low stage
  // between them (v-574Ih-72, v-msi8ag9-36; what hangs over the stage changes with the day: left plain)
  const small = [-9.0, 9.0].map((x) => ({ x, w: 1.0, y0: 1.5, spring: 2.35, apex: 2.95 })), west = [...small, ...[-4.6, 0, 4.6].map((x) => ({ x, w: 2.4, spring: 2.5, apex: 3.8 }))], east = [...small, ...[-4.4, 4.4].map((x) => ({ x, w: 2.6, spring: 2.7, apex: 4.15, curtain: 1 }))];
  const end = (S, o) => { if (o.y0) return window(S, o); if (!o.curtain) return door(S, o); S.add(M.hPlain, reveal(arch({ ...o, y0: 0 }, 14), 0, -0.36, false)); S.add(M.black, face(arch({ ...o, y0: 0.001 }, 14)).translate(0, 0, -0.36)); for (let i = 0; i < 26; i++) { const x = o.x - o.w / 2 + (i + 0.5) * o.w / 26; S.add(M.black, new CylinderGeometry(0.045, 0.055, 2.75, 6).translate(x, 1.4, -0.3 + (i % 2) * 0.03)); } };
  for (const s of [-1, 1]) place(B, wall(D, zs.map((z) => (z - (z0 + z1) / 2) * s), s < 0 ? west : east, end, { panels: [-9.0, -4.5, 0, 4.5, 9.0] }), s > 0 ? -P / 2 : P / 2, s * X, (z0 + z1) / 2);
  { const c = (z0 + z1) / 2; B.add(M.carpet, box(X - 2.6, X - 0.1, 0.36, 0.42, c - 2.9, c + 2.9)); B.add(M.wood, box(X - 2.64, X - 0.06, 0, 0.36, c - 2.94, c + 2.94)); B.add(M.wood, box(X - 3.0, X - 2.64, 0, 0.18, c - 0.8, c + 0.8)); B.add(M.carved, box(X - 1.5, X - 1.1, 0.42, 1.5, c - 1.5, c - 0.95)); B.add(M.wood, box(X - 1.6, X - 1.02, 1.5, 1.56, c - 1.56, c - 0.89)); }
  // south: piers, brick and tile, the amber bay (hall-south-wall.js)
  G.add(southSide(ctx));
  // standing screens that part the men's and the women's places, in an L as in the photo; low tables by the doors
  const scr = []; for (let i = 0; i < 26; i++) scr.push([-6 + i * 0.66, -21.5, 0]); for (let i = 0; i < 12; i++) scr.push([-6.35, -21.9 - i * 0.66, P / 2]);
  for (const [x, z, ry] of scr) { const T = new Bag(); T.add(M.screen, face(rect(-0.31, 0.31, 0.14, 1.89), [], { u0: -0.31, su: 0.62, v0: 0.14, sv: 1.75 })); T.add(M.wood, box(-0.31, 0.31, 0.05, 0.2, -0.04, 0.04)); for (const e of [-0.26, 0.26]) T.add(M.wood, box(e - 0.03, e + 0.03, 0, 0.07, -0.22, 0.22)); place(B, T, ry, x, z); }
  for (const x of [8.9, 13.3]) { B.add(M.wood, box(x - 0.6, x + 0.6, 0.66, 0.72, -31.5, -31.0)); for (const a of [-0.52, 0.52]) for (const b of [-31.44, -31.06]) B.add(M.wood, box(x + a - 0.025, x + a + 0.025, 0, 0.66, b - 0.025, b + 0.025)); }
  B.add(M.black, box(-X - 0.3, X + 0.3, 10.95, 11.0, z1 - 0.3, z0 + 0.3));
  const F = new Bag('hall-floor'); F.add(M.carpet, floor(-X, X, z1, z0, FLOOR)); F.add(M.floor, box(-9, 9, -0.05, FLOOR + 0.006, z0 - 0.1, -8.4)); F.add(M.floor, box(-1.3, 1.3, -0.05, FLOOR + 0.006, z1 - 0.55, z1)); for (const s of [-1, 1]) F.add(M.floor, box(s * ALLEY.door.x - 1.2, s * ALLEY.door.x + 1.2, -0.05, FLOOR + 0.006, z0, -8.4));
  const fl = F.group(false), W0 = B.group(false); G.add(W0, fl); G.userData.floors = [fl]; return G;
}
