// One bay's vault in unit size (x, z -0.5..0.5, heights in bay widths): pendentives from the four corners to a ring, a low drum and the painted dome; the arch between two
// columns, plain rose with softened edges (p2-raw06, p2-raw07: no gilding on them), and the plain field that closes a wide arch over two small ones.
import { BufferGeometry, BufferAttribute, Shape, Path, ShapeGeometry, Group, Mesh } from 'three';
import { O, tag, shade, oldSurface, dress } from './surface.js';
import { at, merge, extrude } from '../kit.js';
export const meta = {
  id: 'prophets-mosque/old-vault', name: { fa: 'گنبدچه و طاق‌های یک دهانه', en: 'Vault and arches of a bay' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 4.5, d: 4.5, h: 4.8 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 3000 },
};
export const RING = 0.41;
export function vault(look = 0, seg = 40, far = false) {   // far: fewer rings, for 24 m and more
  const v = [], u = [], k = [], id = [], y0 = (r) => Math.sqrt(Math.max(0, 0.5 - r * r)), Y = y0(RING); let n = 0;
  const L = (a) => { const s = 0.5 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), P = []; for (let j = 0; j <= 7; j += far ? 3.5 : 1) { const r = s + (RING - s) * (j / 7) ** 1.0; P.push([r, y0(r), 0, O.PEND + 0.30 * (1 - j / 7) * (s > 0.6 ? 1 : 0.5)]); }
    P.push([RING - 0.012, Y, 0.0, O.DOME + 0.12], [RING - 0.012, Y + 0.10, 0.10, O.DOME + 0.05]); for (let j = far ? 3 : 1; j <= 9; j += far ? 3 : 1) { const t = j / 9 * Math.PI / 2; P.push([(RING - 0.012) * Math.cos(t), Y + 0.10 + RING * 0.95 * Math.sin(t), 0.10 + 0.90 * j / 9, O.DOME]); } return P; };
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, P = L(a); n = P.length; for (const [r, y, w, kk] of P) { v.push(Math.sin(a) * r, y, Math.cos(a) * r); u.push((i / seg * 8) / 2, w); k.push(kk); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { if (j === (far ? 2 : 7)) continue; const a = i * n + j, b = a + n; id.push(a, b, a + 1, b, b + 1, a + 1); }
  let g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); g.setAttribute('aK', new BufferAttribute(new Float32Array(k), 1)); g.setIndex(id); g.computeVertexNormals(); g = g.toNonIndexed();
  // an eighth of the round to one half of the sheet: `look` picks the half
  const U = g.attributes.uv; for (let i = 0; i < U.count; i += 3) { const m = Math.min(U.getX(i), U.getX(i + 1), U.getX(i + 2)), f = Math.floor(m * 2 + 1e-4); for (let j = 0; j < 3; j++) { const t = U.getX(i + j) * 2 - f; U.setX(i + j, (look + 0.004 + 0.992 * t) / 2); } } return g;
}
export function arch(kind = O.PINK, seg = 18) {   // 1 m wide between the columns' middles, scaled by the span; 0.62 m thick
  const r = 0.40, sh = new Shape(), R = 0.502; sh.moveTo(-0.5, 0); sh.lineTo(-r, 0); sh.absarc(0, 0, r, Math.PI, 0, true); sh.lineTo(0.5, 0); if (kind === O.RED) { sh.lineTo(0.5, 0.75); sh.lineTo(-0.5, 0.75); } else sh.absarc(0, 0, R, 0, Math.PI, false); sh.lineTo(-0.5, 0);
  const b = 0.016, G = [at(extrude(sh, 0.56, kind, seg), 0, 0, -0.28)];
  // the edges: a narrow slanting strip instead of a knife edge
  for (const s of [-1, 1]) { const v = [], id = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI; for (const [q, z] of [[r, 0.28], [r + b, 0.31], [R, 0.31]]) v.push(Math.cos(a) * q, Math.sin(a) * q, s * z); } for (let i = 0; i < seg; i++) for (const j of [0, 1]) { const a = i * 3 + j, c = a + 3; id.push(a, c, a + 1, c, c + 1, a + 1); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setIndex(id); g.computeVertexNormals(); if (s < 0) { const n = g.attributes.normal; void n; } G.push(tag(g, kind)); }
  return shade(merge(G), (x, y) => (Math.hypot(x, y) > 0.47 ? 0.30 : 0.10 + 0.10 * Math.min(1, y * 2)));
}
// a field under an arch w wide and h high, left open for small arches [middle, width, height]
export function lunette(w, h, subs) { const s = new Shape(); s.moveTo(-w / 2, 0); s.absellipse(0, 0, w / 2, h, Math.PI, 0, true); s.lineTo(-w / 2, 0); for (const [c, a, b] of subs) { const p = new Path(); p.moveTo(c - a / 2, 0.001); p.lineTo(c + a / 2, 0.001); p.absellipse(c, 0.001, a / 2, b, 0, Math.PI, false); s.holes.push(p); } return tag(new ShapeGeometry(s, 24), O.PINK); }
// alone: a bay
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(), m = oldSurface(U), g = new Group(), w = 4.5, o = new Mesh(vault(0), m); o.scale.set(w, w, w); g.add(o); for (let i = 0; i < 4; i++) { const q = new Mesh(arch(), m); q.rotation.y = i * Math.PI / 2; q.position.set(Math.sin(i * Math.PI / 2) * w / 2, 0, Math.cos(i * Math.PI / 2) * w / 2); q.scale.set(w, w, 1); g.add(q); } dress(m); return partRoot(U, g); }
