// The painted wall behind the statue's pool (shapur-1 to -4), on the line where the garden steps back: blue, 2.7 m high, higher from 4 m right of
// the middle on; its painting is mural/paint.js; at the right a black panel in a frame of rough grey render with the sculpted relief of a rider and
// those about his horse (relief.js). Built in the corner's own frame (layout.js, CORNER): x into the wall, z to the right of the onlooker.
import { Color, Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { painting, S0, S1, TOP } from './mural/paint.js';
import { build as relief } from './relief.js';
import { CORNER, MURAL as W, corner } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/mural', name: { fa: 'دیوار نقاشی کنار استخر', en: 'Painted wall by the pool' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 30.4, d: 0.4, h: 3.3 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 60000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), B = new Mould(), F = new Mould(), K = new Mould(), r = rng(72), blue = '#156da9', art = painting(S.phone ? 0.5 : 1), [p0, p1] = W.panel, X = -0.03;
  // the wall, its coping a little uneven; right of the panel plain blue (hidden by trees in every photo)
  B.box(0, 0.24, -0.3, W.h, W.z0, W.step, '#2a78a8').box(0, 0.24, -0.3, W.high, W.step, W.z1, '#2a78a8'); for (let z = W.z0; z < W.z1; z += 0.9) { const h = z + 0.45 < W.step ? W.h : W.high; B.box(-0.035, 0.27, h, h + 0.035 + 0.02 * r(), z, Math.min(z + 0.89, W.z1), r() < 0.5 ? '#9fb0b4' : '#b9beb8'); }
  B.quad([X, -0.1, p1 - 0.1], [X, -0.1, W.z1], [X, W.high, W.z1], [X, W.high, p1 - 0.1], blue);
  for (const { a, b, map } of art.parts) { const m = new Mould(), put = (s, e, h) => m.quad([X, 0, s], [X, 0, e], [X, h, e], [X, h, s], '#ffffff', [[(s - a) / (b - a), 0], [(e - a) / (b - a), 0], [(e - a) / (b - a), h / TOP], [(s - a) / (b - a), h / TOP]]); if (b <= W.step) put(a, b, W.h); else { put(a, W.step, W.h); put(W.step, b, W.high); }
    const q = m.mesh(matt(S, 'mural', { grain: 0.08, size: 1.6, stain: 0.08 }, { map, bumpMap: map, bumpScale: 0.9, color: new Color(1.32, 1.3, 1.26) }), { cast: false, name: 'painting' }); G.add(q); }
  // the frame of rough render, thrown on by hand, its inner edge ragged; the black field, level with the wall's face
  const Z = [p0, p0 + 0.2, p1 - 0.13, p1], n = 34, low = 0.42, top = 2.8, rag = (i, k) => 0.007 * Math.sin(i * 1.7 + k) + 0.006 * Math.sin(i * 4.1 + k * 2) + 0.01 * (Math.sin(i * 91.7 + k * 13) * 0.5), D = -0.085, Q = (z0, y0, z1, y1, z2, y2, z3, y3, c) => K.quad([D, y0, z0], [D, y1, z1], [D, y2, z2], [D, y3, z3], c, [[z0, y0], [z1, y1], [z2, y2], [z3, y3]]), g = '#a5a08f';
  F.quad([-0.036, low, Z[1] - 0.06], [-0.036, low, Z[2] + 0.06], [-0.036, top + 0.06, Z[2] + 0.06], [-0.036, top + 0.06, Z[1] - 0.06], '#0c0f13');
  for (let i = 0; i < n; i++) { const y = low + (top - low) * i / n, Y = low + (top - low) * (i + 1) / n, a = Z[1] + rag(i, 0), b = Z[1] + rag(i + 1, 0), c = Z[2] + rag(i, 3), d = Z[2] + rag(i + 1, 3); Q(Z[0], y, a, y, b, Y, Z[0], Y, g); Q(c, y, Z[3], y, Z[3], Y, d, Y, g); K.quad([D, y, a], [-0.03, y, a], [-0.03, Y, b], [D, Y, b], '#817c6d').quad([-0.03, y, c], [D, y, c], [D, Y, d], [-0.03, Y, d], '#817c6d');
    const z = Z[1] + (Z[2] - Z[1]) * i / n, e = Z[1] + (Z[2] - Z[1]) * (i + 1) / n, u = top + rag(i, 6), v = top + rag(i + 1, 6); Q(z, u, e, v, e, W.high - 0.04, z, W.high - 0.04, g); K.quad([D, u, z], [-0.03, u, z], [-0.03, v, e], [D, v, e], '#5c584d'); }
  Q(Z[0], top, Z[1], top, Z[1], W.high - 0.04, Z[0], W.high - 0.04, g); Q(Z[2], top, Z[3], top, Z[3], W.high - 0.04, Z[2], W.high - 0.04, g); K.quad([-0.03, low, Z[0]], [D, low, Z[0]], [D, W.high - 0.04, Z[0]], [-0.03, W.high - 0.04, Z[0]], '#8f8a79').quad([D, low, Z[3]], [-0.03, low, Z[3]], [-0.03, W.high - 0.04, Z[3]], [D, W.high - 0.04, Z[3]], '#8f8a79').quad([D, W.high - 0.04, Z[0]], [D, W.high - 0.04, Z[3]], [0, W.high - 0.04, Z[3]], [0, W.high - 0.04, Z[0]], '#b5b0a0');
  const b = B.mesh(matt(S, 'muralwall', { grain: 0.15, size: 1.5, stain: 0.2 }), { name: 'wall' }), k = K.mesh(matt(S, 'render', { grain: 0.5, size: 0.07 }), { name: 'frame' }), f = F.mesh(matt(S, 'blackfield', { grain: 0.35, size: 1.4 }), { cast: false, name: 'field' }); G.add(b, k, f);
  const R = relief(ctx); R.position.set(-0.036, 0, 0); R.rotation.y = -Math.PI / 2; G.add(R);
  for (const [a, c] of [[-5, -7], [-4, 7]]) { const [x, z] = corner(a, c); S.lamps.push({ x, z, r: 9, k: 0.5 }); }
  G.position.set(CORNER.x, 0, CORNER.z); G.rotation.y = CORNER.lean - Math.PI / 2; G.userData.solids = [b];
  const run = art.steps(); if (ctx.slow) G.userData.work = () => { const t = performance.now(); let q; do q = run.next(); while (!q.done && performance.now() - t < 5); return q.done; }; else for (const _ of run); return G;
}
