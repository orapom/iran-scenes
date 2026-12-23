// A mihrab of the old hall (p2-raw01, p2-raw03, p2-raw05, p2-raw08): a block of grey-white marble 2.5 m wide and 3.4 m high between two columns. North face: a round niche with a net of black and
// white stars, over it a gilded shell, round the arch two rings of lobed stones and white scrolls on black; a gilded cornice on brackets, an openwork gilded crest, a rose pyramid with a round
// blue field; leaning openwork struts at the corners. South face: plain marble on a step, over it a gilded plate between black and white strips. The verses on it are scrolls here.
import { Mesh, CylinderGeometry, SphereGeometry, Shape, Path, ShapeGeometry, ConeGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { O, tag, shade, mapUV, oldSurface, dress } from './old/surface.js';
import { FRONT, PART } from './old/cuts.js';
import { quad, gbox, metric } from './old/pieces.js';
import { at, box, merge, extrude } from './kit.js';
export const meta = {
  id: 'prophets-mosque/mihrab', name: { fa: 'محراب', en: 'A mihrab' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 2.9, d: 1.5, h: 5.4 }, sources: ['places/prophets-mosque/NOTES.md#mihrab'], budget: { tris: 5000 },
};
const { w: FW, h: FH, r: R, sp: SP } = FRONT;
// a leafy crest: a wavy outline, higher in the middle, pressed with scrolls
export function crest(w, h, k = O.GOLDR) { const s = new Shape(); s.moveTo(-w / 2, 0); const n = 44; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, e = Math.abs(t); s.lineTo(t * w / 2, h * (0.32 + 0.50 * Math.exp(-e * e * 9) + 0.16 * Math.max(0, 1 - Math.abs(e - 0.8) * 6)) + h * 0.10 * Math.abs(Math.sin(i * 1.05))); } s.lineTo(w / 2, 0); return metric(extrude(s, 0.05, k, 2), 1.5); }
// a leaning band of two interlaced gilded waves with leaves in their eyes, L long, going up
function openwork(L) { const G = [], n = Math.round(L / 0.36), p = L / n; for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= n * 6; i++) P.push(new Vector3(s * 0.115 * Math.sin(i / 6 * Math.PI), i * p / 6, s * 0.012)); G.push(tag(new TubeGeometry(new CatmullRomCurve3(P), n * 10, 0.017, 5), O.GOLD)); } for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const l = new SphereGeometry(0.05, 7, 5); l.scale(0.5, 1.5, 0.3); l.rotateZ(s * 0.7); G.push(tag(at(l, s * 0.035, (i + 0.5) * p + 0.01, 0), O.GOLD)); const k = new SphereGeometry(0.03, 6, 5); G.push(tag(at(k, s * 0.125, (i + 0.5) * p, 0), O.GOLD)); } return G; }
export function mihrab(x, z, { d = 1.1, roof = true, struts = true } = {}) {   // x, z: its middle; it opens to the north
  const G = [], f = d / 2, W = FW, uv = ([u0, v0, u1, v1]) => (px, py) => [u0 + (px / FW + 0.5) * (u1 - u0), v0 + py / FH * (v1 - v0)];   // built facing +z, turned at the end
  const face = new Shape(); face.moveTo(-W / 2, 0); face.lineTo(-R, 0); face.lineTo(-R, SP); face.absarc(0, SP, R, Math.PI, 0, true); face.lineTo(R, 0); face.lineTo(W / 2, 0); face.lineTo(W / 2, FH); face.lineTo(-W / 2, FH); face.lineTo(-W / 2, 0);
  G.push(at(mapUV(tag(new ShapeGeometry(face, 24), O.FRONT), uv(PART.front)), 0, 0, f));
  // the niche: a half drum, the star net from 0.95 m up, marble strips with small arches below, a gilded shell above
  const [n0, m0, n1, m1] = PART.net, drumOf = (y0, y1, k) => { const g = new CylinderGeometry(R, R, y1 - y0, 24, 1, true, Math.PI / 2, Math.PI); return at(tag(g, k), 0, (y0 + y1) / 2, f); };
  const net = drumOf(0.98, SP, O.FRONT), u = net.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, n0 + 0.002 + (n1 - n0 - 0.004) * u.getX(i), m0 + (m1 - m0) * u.getY(i)); G.push(net, shade(drumOf(0, 0.98, O.MARBLE), (a, y) => 0.35 - y * 0.2));
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 7, q = quad(0.115, 0.62, O.GREY, 0, 0.48, R - 0.012); q.rotateY(Math.PI); G.push(at(q, 0, 0, f, a)); }
  const dome = new SphereGeometry(R, 24, 8, Math.PI, Math.PI, 0, Math.PI / 2); G.push(shade(at(metric(tag(dome, O.GOLDR), 2), 0, SP, f), (a, y, c) => Math.min(0.4, (f - c) * 0.7)));
  for (const s of [-1, 1]) { const c = new CylinderGeometry(0.035, 0.035, SP - 0.24, 10); G.push(tag(at(c, s * (R + 0.02), SP / 2 + 0.02, f + 0.03), O.MARBLE), gbox(0.10, 0.09, 0.10, s * (R + 0.02), SP - 0.06, f + 0.03), box(0.10, 0.12, 0.10, s * (R + 0.02), 0.06, f + 0.03, O.MARBLE)); }
  // the block, its strapwork sides, its back
  for (const s of [-1, 1]) { G.push(box(0.02, FH, d, s * (W / 2 - 0.01), FH / 2, 0, O.MARBLE)); const q = quad(Math.min(0.86, d - 0.16), 1.55, O.FRONT, 0, 2.45, 0, PART.side); G.push(at(q, s * (W / 2 + 0.004), 0, 0, s * Math.PI / 2)); }
  const B = [box(W, FH, 0.02, 0, FH / 2, f - 0.01, O.MARBLE), quad(W - 0.1, 1.55, O.BLACK, 0, 2.45, f + 0.006), gbox(0.66, 1.52, 0.02, 0, 2.45, f + 0.01, O.GOLDR, 1.5)]; for (const s of [-1, 1]) for (const [a, w, k] of [[0.40, 0.05, O.MARBLE], [0.53, 0.05, O.MARBLE], [0.72, 0.18, O.MARBLE], [0.93, 0.05, O.MARBLE], [1.08, 0.12, O.MARBLE]]) B.push(quad(w, 1.45, k, s * a, 2.45, f + 0.012));
  B.push(box(W + 0.06, 0.10, 0.08, 0, 1.58, f + 0.02, O.MARBLE), box(W + 0.1, 0.32, 0.36, 0, 0.16, f + 0.16, O.MARBLE)); G.push(at(merge(B), 0, 0, 0, Math.PI));
  // the cornice: a moulding, a row of small brackets, a gilded top
  G.push(box(W + 0.10, 0.10, d + 0.10, 0, FH + 0.03, 0, O.MARBLE), gbox(W + 0.20, 0.09, d + 0.20, 0, FH + 0.12, 0), box(W + 0.40, 0.08, d + 0.40, 0, FH + 0.27, 0, O.PINK), gbox(W + 0.50, 0.09, d + 0.50, 0, FH + 0.34, 0));
  for (const [L, t, a] of [[W, f, 0], [W, f, Math.PI], [d, W / 2, Math.PI / 2], [d, W / 2, -Math.PI / 2]]) { const n = Math.round(L / 0.13); for (let i = 0; i < n; i++) G.push(at(box(0.055, 0.09, 0.13, (i + 0.5) * L / n - L / 2, FH + 0.205, t + 0.14, O.GOLD), 0, 0, 0, a)); }
  const y = FH + 0.38; for (const [L, t, a] of [[W, f, 0], [W, f, Math.PI], [d, W / 2, Math.PI / 2], [d, W / 2, -Math.PI / 2]]) G.push(at(crest(L + 0.36, L > 2 ? 0.50 : 0.36), 0, y, 0, a).applyMatrix4(shift(Math.sin(a) * (t + 0.13), Math.cos(a) * (t + 0.13))));
  if (roof) { const c = new ConeGeometry(1, 1, 4, 1, true, Math.PI / 4), p = at(tag(c, O.PINK), 0, 0.5, 0); p.scale((W + 0.1) * 0.7071, 1.62, (d + 0.1) * 0.7071); G.push(at(p, 0, y, 0), at(tag(new SphereGeometry(0.06, 10, 8), O.GOLD), 0, y + 1.64, 0));
    // on its two broad sides a brown field with a round blue plate in gilding, lettered in truth, plain here
    const lean = Math.atan2((d + 0.1) / 2, 1.62); for (const a of [0, Math.PI]) { const P = [], tri = new Shape(); tri.moveTo(-0.92, 0.16); tri.lineTo(0.92, 0.16); tri.lineTo(0, 1.50); tri.lineTo(-0.92, 0.16); const hole = new Path(); hole.absellipse(0, 0.60, 0.36, 0.40, 0, 7); tri.holes.push(hole); P.push(metric(tag(new ShapeGeometry(tri, 20), O.GOLDR), 1.6)); const e = new Shape(); e.absellipse(0, 0.60, 0.36, 0.40, 0, 7); P.push(tag(new ShapeGeometry(e, 28), O.BLUE)); const o = new Shape(); o.absellipse(0, 0.60, 0.37, 0.41, 0, 7); const h2 = new Path(); h2.absellipse(0, 0.60, 0.335, 0.375, 0, 7); o.holes.push(h2); P.push(extrude(o, 0.015, O.GOLD, 28)); const m = merge(P); m.rotateX(-lean); G.push(at(at(m, 0, 0, (d + 0.1) / 2 + 0.012), 0, y, 0, a)); } }
  if (struts) for (const s of [-1, 1]) { const e = box(0.05, 3.55, 0.07, 0.17, 1.75, 0, O.GOLD), m = merge([e, ...openwork(3.5)]); m.rotateY(s * Math.PI / 2); m.rotateX(-0.17); G.push(at(m, s * (W / 2 + 0.12), 0, f + 0.62)); }
  return at(merge(G), x, 0, z, Math.PI);
}
import { Matrix4 } from 'three';
function shift(x, z) { return new Matrix4().makeTranslation(x, 0, z); }
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(at(mihrab(0, 0), 0, 0, 0, Math.PI), dress(oldSurface(U)))); }
