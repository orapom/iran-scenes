// The dome from inside (photo bl12): over the square's frieze a drum of sixteen tall arched panels in green-lit glass, four of
// them windows of star lattice (they are the arched windows of the eight-sided base outside), and a low sixteen-ribbed
// dome of cut mirror whose ribs cross in a star. The light iron frame of 1952 and the tiled outer dome stand over it.
import { BufferGeometry, Float32BufferAttribute, Group } from 'three';
import { inside } from './inside.js';
import { TOMB } from './inner-plan.js';
import { Bag, arch, face, moulding, quads, reveal } from './kit.js';
import { blind, guard, place, rect } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/inner-dome', name: { fa: 'گنبد از درون', en: 'The dome from inside' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 7.9, d: 7.9, h: 5.2 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber'],
  budget: { tris: 12000 },
};
const N = 16;
export function build(ctx) {
  const { M } = inside(ctx), Q = TOMB, B = new Bag('inner-dome'), y0 = Q.frieze[1], y1 = y0 + 0.42, y2 = Q.drum, r = Q.h - 0.02, w = 2 * r * Math.tan(Math.PI / N), R = r / Math.cos(Math.PI / N);
  const ring = (rad, y, o = 0) => Array.from({ length: N }, (_, i) => { const a = (i + 0.5 + o) / N * Math.PI * 2; return [Math.sin(a) * rad, y, Math.cos(a) * rad]; });
  // from the square to sixteen sides: flat webs of cut glass in the corners
  const P = [], U = [], tri = (a, b, c) => { P.push(...a, ...b, ...c); for (const p of [a, b, c]) U.push(p[0], p[2]); }, sq = ring(1, y0).map(([x, , z]) => { const k = Q.h / Math.max(Math.abs(x), Math.abs(z)); return [x * k, y0, z * k]; }), up = ring(R, y1);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = sq[i], b = sq[j], c = up[j], d = up[i]; if (Math.abs(Math.abs(a[0]) - Math.abs(b[0])) > 0.01 && Math.abs(a[0] - b[0]) > 0.01 && Math.abs(a[2] - b[2]) > 0.01) { const k = [Math.sign(a[0]) * Q.h, y0, Math.sign(a[2]) * Q.h]; tri(a, k, b); } tri(a, b, c); tri(a, c, d); }
  // the dome: rings of facets, each turned half a step on the one below, so that the ribs cross
  const prof = [[1, 0], [0.96, 0.3], [0.86, 0.56], [0.68, 0.78], [0.42, 0.93], [0.16, 0.985], [0.02, 1]], H = Q.top - y2, L = prof.map(([a, b], i) => ring(R * a, y2 + H * b, i % 2 / 2));
  for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, s = k % 2, a = L[k][i], b = L[k][j], c = L[k + 1][s ? j : i], d = L[k + 1][s ? i : (i + N - 1) % N]; if (s) { tri(b, a, c); tri(a, d, c); } else { tri(b, a, c); tri(a, d, c); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); B.add(M.gem, g);
  // dark ribs along the edges of the facets
  const rib = []; for (let k = 0; k < L.length - 2; k++) for (let i = 0; i < N; i++) for (const q of [i, (k % 2 ? i + 1 : i + N - 1) % N]) rib.push([L[k][i], L[k + 1][q]]);
  for (const [a, b] of rib) { const t = 0.03, l = Math.hypot(a[0], a[2]) || 1, nx = a[2] / l * t, nz = -a[0] / l * t, i = 0.985; B.add(M.black, quads([[[a[0] * i - nx, a[1] - 0.03, a[2] * i - nz], [b[0] * i - nx, b[1] - 0.03, b[2] * i - nz], [b[0] * i + nx, b[1] - 0.03, b[2] * i + nz], [a[0] * i + nx, a[1] - 0.03, a[2] * i + nz], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); }
  // two closed cornices, one round the square and one round the sixteen sides, each a band of cut glass between threads of gold, so that the frieze ends in one line (bl12)
  { const c = Q.h - 0.15, lie = (g, y) => g.rotateX(Math.PI / 2).translate(0, y, 0), sqr = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]], oct = (q) => ring(q, 0).map(([x, , z]) => [x, z]); for (const [P2, w2, y, d, m] of [[sqr(c), 0.15, y0 + 0.1, 0.1, M.edge], [sqr(c - 0.025), 0.03, y0 + 0.1, 0.125, M.gold], [oct(R - 0.13), 0.13, y1 + 0.09, 0.09, M.edge], [oct(R - 0.15), 0.025, y1 + 0.09, 0.11, M.gold]]) B.add(m, lie(moulding(P2, w2, d, true), y)); }
  // the panels of the drum
  for (let i = 0; i < N; i++) { const S = new Bag(), win = i % 4 === 0, o = { x: 0, w: w - 0.34, y0: y1 + 0.12, spring: y2 - 0.75, apex: y2 - 0.12 }; S.add(M.starG, face(rect(-w / 2, w / 2, y1, y2), win ? [arch(o)] : []));
    if (win) { S.add(M.lattice, face(arch(o), [], { su: 0.9, sv: 0.9 }).translate(0, 0, -0.25)); S.add(M.plain, reveal(arch(o), 0, -0.25)); guard(S, M.edge, arch(o), 0.08, 0.05); } else blind(S, i % 2 ? M.scrollG : M.gem, M.edge, o, 0.07);
    S.add(M.gold, face([[-w / 2 + 0.01, y2 - 0.7], [-w / 2 + 0.05, y2 - 0.7], [-w / 2 + 0.05, y2], [-w / 2 + 0.01, y2]]).translate(0, 0, 0.03)); const a = i / N * Math.PI * 2 + Math.PI; place(B, S, a - Math.PI, -Math.sin(a - Math.PI) * r, -Math.cos(a - Math.PI) * r); }
  const G = new Group(); G.name = 'inner-dome'; G.add(B.group(false)); return G;
}
