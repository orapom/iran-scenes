// The shapes the mosque's parts share, each tagged with its material kind (surface.js): boxes, drums, turned profiles,
// arched panels and frames, ring and square corbelling of hanging cells (the muqarnas under every balcony), pierced
// stone parapets, iron rails, fluted caps, merlons and the gilded finials with their crescent.
import { BoxGeometry, CylinderGeometry, LatheGeometry, ExtrudeGeometry, TorusGeometry, ConeGeometry, BufferGeometry, BufferAttribute, Shape, Path, Vector2, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';

export const meta = {
  id: 'prophets-mosque/kit', name: { fa: 'قطعه‌های مشترک (مقرنس، نرده، قبه)', en: 'Shared shapes (corbels, parapets, finials)' },
  kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 5, d: 5, h: 4 },
  sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 12000 },
};

export const merge = (G) => mergeGeometries(G.flat(Infinity));
export function at(g, x = 0, y = 0, z = 0, ry = 0) { const m = new Matrix4().makeRotationY(ry); m.setPosition(x, y, z); return g.applyMatrix4(m); }
export const box = (w, h, d, x, y, z, k, ry = 0) => tag(at(new BoxGeometry(w, h, d), x, y, z, ry), k);   // y: the middle
export const slab = (w, d, y0, y1, k, x = 0, z = 0, ry = 0) => box(w, y1 - y0, d, x, (y0 + y1) / 2, z, k, ry);
export const drum = (r0, r1, y0, y1, seg, k, rot = 0, open = false) => {
  let g = at(new CylinderGeometry(r1, r0, y1 - y0, seg, 1, open), 0, (y0 + y1) / 2, 0, rot);
  if (seg <= 8) { g = g.toNonIndexed(); g.computeVertexNormals(); }   // polygons keep their edges
  return tag(g, k);
};
export const lathe = (P, seg, k) => tag(new LatheGeometry(P.map(([r, y]) => new Vector2(Math.max(r, 0.0005), y)), seg), k);

// how strongly floodlights wash a merged geometry at night, by height: [[y, 0..0.9], ...]; kept in the fraction of aK
export function lit(g, T) {
  const p = g.attributes.position, k = g.attributes.aK;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); let j = 0; while (j < T.length - 2 && y > T[j + 1][0]) j++; const [y0, a] = T[j], [y1, b] = T[j + 1]; k.setX(i, Math.floor(k.getX(i)) + Math.min(0.9, a + (b - a) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0))))); }
  return g;
}

// the outline of an arched opening w wide with its spring at sp above the foot; pt: how pointed (0 round)
export function archShape(w, sp, pt = 0, C = Shape) {
  const s = new C(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, sp);
  if (pt) { s.quadraticCurveTo(r, sp + r * (0.6 + pt * 0.25), 0, sp + r * (1 + pt)); s.quadraticCurveTo(-r, sp + r * (0.6 + pt * 0.25), -r, sp); }
  else s.absarc(0, sp, r, 0, Math.PI, false);
  s.lineTo(-r, 0); return s;
}
export const extrude = (s, d, k, seg = 8) => tag(new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg }), k);
export const panel = (w, sp, d, k, pt = 0, seg = 8) => extrude(archShape(w, sp, pt), d, k, seg);
// a frame round an arched opening, t wide
export function frame(w, sp, t, d, k, pt = 0, seg = 8) {
  const s = archShape(w + t * 2, sp, pt); s.holes.push(archShape(w, sp, pt, Path)); return extrude(s, d, k, seg);
}

// n points on a ring: round (poly 0) or a regular polygon of apothem-ish radius r (poly 4 = a square of half side r)
export function ring(n, r, poly = 0, rot = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!poly) { const a = rot + (i + 0.5) / n * Math.PI * 2; out.push([Math.sin(a) * r, Math.cos(a) * r, a]); continue; }
    const per = n / poly, f = Math.floor(i / per), t = ((i % per) + 0.5) / per - 0.5, a = rot + f * Math.PI * 2 / poly, L = 2 * r * Math.tan(Math.PI / poly);
    out.push([Math.sin(a) * r + Math.cos(a) * t * L, Math.cos(a) * r - Math.sin(a) * t * L, a]);
  }
  return out;
}
// the solid that a corbel tier sits on: a flared drum, round or polygonal (r: apothem)
const core = (r0, r1, y0, y1, poly, k, rot = 0) => poly ? drum(r0 / Math.cos(Math.PI / poly), r1 / Math.cos(Math.PI / poly), y0, y1, poly, k, rot + Math.PI / poly) : drum(r0, r1, y0, y1, 24, k, rot);

// corbelling: tiers of hanging pointed cells stepping out from r0 to r1 between y0 and y1 (tasnim16, dome01, min03)
export function muqarnas(r0, r1, y0, y1, n, poly = 0, k = K.CREAM, tiers = 3, rot = 0) {
  const G = [], h = (y1 - y0) / tiers;
  for (let t = 0; t < tiers; t++) {
    const ra = r0 + (r1 - r0) * (t / tiers), rb = r0 + (r1 - r0) * ((t + 1) / tiers), y = y0 + t * h;
    G.push(core(ra, ra + (rb - ra) * 0.35, y, y + h, poly, k, rot));
    const w = (poly ? 2 * rb * Math.tan(Math.PI / poly) * poly / n : 2 * Math.PI * rb / n);
    ring(n, ra + (rb - ra) * 0.45, poly, rot + (t % 2 && !poly ? Math.PI / n : 0)).forEach(([x, z, a], i) => {
      const g = new ConeGeometry(w * 0.62, h * 1.25, 4, 1, false, Math.PI / 4); g.rotateX(Math.PI); g.scale(1, 1, Math.min(1.1, (rb - ra) / w * 1.7));
      G.push(tag(at(g, x, y + h * (0.42 + (t % 2 === i % 2 ? 0 : 0.06)), z, a), k));
    });
    G.push(core(rb * 0.995, rb, y + h * 0.9, y + h, poly, k, rot));
  }
  return G;
}
// a pierced stone parapet: posts with ball heads and star-pierced slabs between them, on a moulded floor slab
export function parapet(r, y, h, n, poly = 0, k = K.CREAM, rot = 0) {
  const G = [core(r + 0.1, r + 0.1, y, y + 0.16, poly, k, rot), core(r + 0.04, r + 0.04, y + 0.16, y + 0.26, poly, k, rot)];
  const w = poly ? 2 * r * Math.tan(Math.PI / poly) * poly / n : 2 * Math.PI * r / n;
  for (const [x, z, a] of ring(n, r - 0.05, poly, rot)) {
    const p = new BoxGeometry(w * 0.99, h - 0.1, 0.1); G.push(tag(at(p, x, y + 0.26 + h / 2 - 0.05, z, a), K.PIERCE));
    G.push(tag(at(new BoxGeometry(w * 0.2, h, 0.17), x + Math.cos(a) * w / 2, y + 0.26 + h / 2, z - Math.sin(a) * w / 2, a), k));
    G.push(tag(at(new BoxGeometry(w * 1.02, 0.1, 0.19), x, y + 0.24 + h, z, a), k));
  }
  if (poly === 4) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    G.push(box(0.3, h + 0.35, 0.3, sx * (r - 0.05), y + 0.26 + h / 2 + 0.12, sz * (r - 0.05), k));
    G.push(tag(at(new LatheGeometry([[0.1, 0], [0.2, 0.12], [0.17, 0.27], [0.0, 0.42]].map(([a, b]) => new Vector2(a, b)), 8), sx * (r - 0.05), y + h + 0.68, sz * (r - 0.05)), k));
  }
  return G;
}
// a thin dark iron rail round a balcony (tasnim16, day09)
export function rail(r, y, h, n, seg = 16) {
  const G = [];
  for (const hh of [h, h * 0.52]) { const t = new TorusGeometry(r, 0.025, 4, seg * 2); t.rotateX(Math.PI / 2); G.push(tag(at(t, 0, y + hh, 0), K.IRON)); }
  for (const [x, z] of ring(n, r)) G.push(box(0.035, h, 0.035, x, y + h / 2, z, K.IRON));
  return G;
}
// a turned profile with round flutes: the caps of the old minarets, the gilded skirt under the dome's finial
export function fluted(P, n, amp, k, sub = 6) {
  const seg = n * sub, v = [], id = [], uv = [];
  P.forEach(([r, y], j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, f = r * (1 - amp + amp * Math.sqrt(Math.abs(Math.sin(a * n / 2)))); v.push(Math.sin(a) * f, y, Math.cos(a) * f); uv.push(i / seg, j / (P.length - 1)); } });
  for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(id); g.computeVertexNormals();
  return tag(g, k);
}
// openings round a shaft: dark arched windows with a raised stone frame
export function windows(n, r, y, w, sp, k = K.GLASS, rot = 0, pt = 0, fr = 0.09, poly = 0) {
  const G = [];
  for (const [x, z, a] of ring(n, r, poly, rot)) {
    G.push(at(panel(w, sp, 0.05, k, pt, 5), x, y, z, a));
    if (fr) G.push(at(frame(w, sp, fr, 0.1, K.CREAM, pt, 5), x, y, z, a));
  }
  return G;
}
// the stacked gilded balls and the crescent; the real ones open upward, a thin ring almost closed (dome01, day09)
export function finial(h, k = K.GOLD, balls = 3) {
  const P = [[0.02, 0]], bh = h * 0.7 / balls;
  for (let i = 0; i < balls; i++) { const y = i * bh, r = h * 0.075 * (1 - i * 0.17); P.push([h * 0.022, y + bh * 0.06], [r, y + bh * 0.3], [r * 1.02, y + bh * 0.42], [r * 0.6, y + bh * 0.62], [h * 0.02, y + bh * 0.72]); }
  P.push([h * 0.014, h * 0.72], [h * 0.012, h * 0.76]);
  const c = new TorusGeometry(h * 0.105, h * 0.017, 5, 20, Math.PI * 1.72); c.rotateZ(Math.PI * 0.64);
  return merge([lathe(P, 10, k), tag(at(c, 0, h * 0.875, 0), k)]);
}
// the leaf merlon of the parapets (dome01: a waisted foot and a five-lobed leaf ending in a point), w wide
export function merlon(w, h, d) {
  const s = new Shape(), p = [[0.5, 0], [0.5, 0.1], [0.3, 0.2], [0.27, 0.3], [0.5, 0.44], [0.5, 0.6], [0.36, 0.68], [0.33, 0.78], [0.14, 0.86], [0, 1]];
  s.moveTo(-w / 2, 0); for (const [x, y] of p) s.lineTo(x * w, y * h); for (const [x, y] of p.slice(0, -1).reverse()) s.lineTo(-x * w, y * h);
  const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
export function merlonRow(ax, az, bx, bz, y, k, w = 0.55, h = 0.75, gap = 0.7) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / gap)), ang = Math.atan2(-(bz - az), bx - ax), G = [], base = tag(merlon(w, h, 0.2), k);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; G.push(at(base.clone(), ax + (bx - ax) * t, y, az + (bz - az) * t, ang)); }
  return G;
}

// alone: a balcony with its corbels and parapet, a fluted cap and a finial
import { Mesh } from 'three';
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), G = [muqarnas(1.4, 2.2, 0, 1.3, 32, 4), parapet(2.2, 1.3, 1, 16, 4), fluted([[0.9, 1.4], [0.9, 2.8], [0.6, 3.5], [0.2, 3.8]], 18, 0.12, K.CREAM), at(finial(1.4), 0, 3.8, 0)];
  return partRoot(U, new Mesh(merge(G), U.mat));
}
