// The gilded head of a minaret over its columns (c2015-minaret, dh-minaret-east-up at 5472 px, court2007): everything is bent sheet in twelve flat gores with a standing seam at every edge. The hollow skirt
// of the eave with its thin dark rim, the low cap, a flat collar, the drawn-in neck, two rows of small prisms under the bulb, the bulb, three beads, a ball and the emblem of four crescents round an upright.
import { BufferGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, SphereGeometry, Vector2 } from 'three';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-cap', name: { fa: 'کلاهک گلدسته', en: "The minaret's gilded head" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.1, d: 5.1, h: 4.9 },
  sources: ['reference photos c2015-minaret, dh-minaret-east-up, court2007 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-minarets-gilded-head'], budget: { tris: 5200 },
};
const N = 12, STEP = Math.PI * 2 / N, HALF = STEP / 2;
// a profile [r, y] (r to the edges) bent round in flat gores: flat across, smooth along the profile; inside: seen from within or below
export function gores(prof, inside = false) {
  const P = [], M = [], U = [], n = prof.map((_, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], x = b[1] - a[1], y = -(b[0] - a[0]) * Math.cos(HALF), l = Math.hypot(x, y) || 1, s = inside ? -1 : 1; return [x / l * s, y / l * s]; });
  for (let i = 0; i < N; i++) { const m = i * STEP, at = (r, e) => [Math.sin(m + e * HALF) * r, Math.cos(m + e * HALF) * r];
    for (let j = 0; j + 1 < prof.length; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], [a, b, c, d] = [[r0, y0, -1, j], [r0, y0, 1, j], [r1, y1, 1, j + 1], [r1, y1, -1, j + 1]];
      for (const [r, y, e, k] of inside ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { const [x, z] = at(r, e); P.push(x, y, z); M.push(Math.sin(m) * n[k][0], n[k][1], Math.cos(m) * n[k][0]); U.push(e / 2 + 0.5, k); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(M, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
// the standing seams along the edges of the same profile: a small roof of two faces over each edge; out: how far it stands, w: half its breadth
export function seams(prof, out = 0.018, w = 0.011) {
  const P = [], M = [], U = [], n = prof.map((_, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], x = b[1] - a[1], y = -(b[0] - a[0]), l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  for (let i = 0; i < N; i++) { const a = (i + 0.5) * STEP, S = Math.sin(a), C = Math.cos(a), pt = (j, o, t) => { const r = prof[j][0] + n[j][0] * o, y = prof[j][1] + n[j][1] * o; return [S * r + C * t, y, C * r - S * t]; };
    for (let j = 0; j + 1 < prof.length; j++) for (const s of [-1, 1]) { const q = [pt(j, -0.004, s * w), pt(j, out, 0), pt(j + 1, out, 0), pt(j + 1, -0.004, s * w)]; for (const k of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { P.push(...q[k]); M.push(C * s, 0.2, -S * s); U.push(0, 0); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(M, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
const curve = (L, k = 4) => { const at = (i) => L[Math.max(0, Math.min(L.length - 1, i))], out = []; for (let i = 0; i + 1 < L.length; i++) for (let q = 0; q < k; q++) { const t = q / k, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } out.push(L.at(-1)); return out; };
// rows of small four-sided prisms standing on their points along the twelve sides
export function prisms(B, m, r, y, per, size, rows, step = 0) { const s = 2 * r * Math.sin(HALF), a = r * Math.cos(HALF); for (let i = 0; i < N; i++) for (let q = 0; q < rows; q++) for (let j = 0; j < per; j++) B.add(m, new CylinderGeometry(size * 0.62, size * 0.36, size, 4, 1).toNonIndexed().translate(((j + 0.5 + (q % 2) * 0.5) / per - 0.5) * s, y + size * (q + 0.5), a + q * step).rotateY(i * STEP)); }
// a column's head: three tiers of cut prisms, each turned against the one below, under a square slab; its foot at y - 0.43
export function capital(B, m, put, y) { for (const [r0, r1, h, d, t] of [[0.07, 0.1, 0.11, 0.43, 0], [0.085, 0.135, 0.11, 0.32, 1], [0.115, 0.185, 0.12, 0.21, 0]]) put(new CylinderGeometry(r1, r0, h, 4, 1, false, t ? Math.PI / 4 : 0).toNonIndexed().translate(0, y - d + h / 2, 0)); for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(new CylinderGeometry(0.062, 0.02, 0.12, 4, 1).toNonIndexed().translate(sx * 0.085, y - 0.17, sz * 0.085)); put(box(-0.145, 0.145, y - 0.1, y, -0.145, 0.145)); }
// the emblem, 0.44 m high: an upright with a pair of crescents on either side, cut from plate
function emblem() {
  const crescent = (R, r, cx, a0, a1) => { const s = new Shape(), n = 22; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } for (let i = n; i >= 0; i--) { const t = i / n, a = a0 + (a1 - a0) * t, k = r + (R - r) * Math.pow(Math.abs(2 * t - 1), 2.4); s.lineTo(Math.cos(a) * k + cx * (1 - Math.abs(2 * t - 1)), Math.sin(a) * k); } return s; }, blade = new Shape();
  for (const [x, y, i] of [[-0.012, -0.21, 0], [0.012, -0.21, 1], [0.02, 0.1, 1], [0.013, 0.19, 1], [0, 0.235, 1], [-0.013, 0.19, 1], [-0.02, 0.1, 1]]) blade[i ? 'lineTo' : 'moveTo'](x, y);
  const L = [blade, crescent(0.2, 0.165, 0, -1.25, 1.12), crescent(0.2, 0.165, 0, Math.PI - 1.12, Math.PI + 1.25)]; for (const s of [-1, 1]) { const c = crescent(0.17, 0.142, 0, -1.2, 1.15), q = new Shape(c.getPoints().map((p) => new Vector2(s * (p.x * 0.62 + 0.004), p.y * 0.98 + 0.004))); L.push(q); }
  return L.map((s) => new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -0.015));
}
export function head(B, M, rc, yc) {
  const Q = MINARET, g = M.gold;
  // the skirt: hollow from the prisms out to the rim, on top flat back to the cap; its rim a thin dark line
  const cove = curve([[rc + 0.13, yc + 0.27], [rc + 0.15, yc + 0.4], [rc + 0.23, yc + 0.56], [rc + 0.38, yc + 0.7], [rc + 0.56, yc + 0.79], [Q.re, Q.eave - 0.05]]); B.add(M.lanternEave, gores(cove, true)); B.add(M.lanternEave, seams(cove.map(([r, y]) => [r - 0.004, y - 0.006]), -0.016, 0.008));
  B.add(g, gores([[rc + 0.1, yc + 0.18], [rc + 0.16, yc + 0.21], [rc + 0.16, yc + 0.26], [rc + 0.12, yc + 0.275]])); B.add(M.soffit, gores([[Q.re, Q.eave - 0.055], [Q.re + 0.012, Q.eave - 0.05], [Q.re + 0.012, Q.eave + 0.005], [Q.re - 0.01, Q.eave + 0.012]])); B.add(g, gores([[Q.re - 0.01, Q.eave + 0.01], [1.66, Q.eave + 0.16]]));
  const cap = curve([[1.69, Q.eave + 0.13], [1.68, 26.42], [1.58, 26.72], [1.36, 26.98], [1.04, 27.18], [0.64, 27.29]], 3), neck = curve([[0.56, 27.36], [0.485, 27.42], [0.455, 27.52], [0.445, 27.7], [0.445, 27.9]], 3), bulb = curve([[0.455, 28.05], [0.53, 28.13], [0.56, 28.25], [0.54, 28.41], [0.45, 28.58], [0.3, 28.74], [0.15, 28.87], [0.045, 28.99]], 3);
  for (const p of [cap, neck, bulb]) { B.add(g, gores(p)); B.add(M.soffit, seams(p, 0.017, 0.0105)); } B.add(g, gores([[0.64, 27.28], [0.66, 27.29], [0.66, 27.33], [0.56, 27.365]])); B.add(g, gores([[0.445, 27.9], [0.5, 28.05], [0.455, 28.06]])); prisms(B, g, 0.475, 27.885, 3, 0.085, 2, 0.03);
  const y = 28.97; B.add(g, new CylinderGeometry(0.02, 0.03, 0.62, 8).translate(0, y + 0.27, 0)); for (const [r, h, k] of [[0.055, 0.07, 0.45], [0.05, 0.13, 0.45], [0.045, 0.19, 0.45]]) B.add(g, new SphereGeometry(r, 10, 6).scale(1, k, 1).translate(0, y + h, 0)); B.add(g, new SphereGeometry(0.075, 14, 10).translate(0, y + 0.3, 0)); for (const e of emblem()) B.add(g, e.translate(0, y + 0.62, 0));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('minaret-cap'); head(B, M, 1.86, 25.12); const G = B.group(); G.position.y = -25; return G; }
