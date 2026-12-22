// Hijr Ismail (al-Hatim): the low semicircular wall of white marble on the Kaaba's north-west side, 1.31 m high and
// 1.5 m thick, its inner face 8.44 m from the Kaaba at the middle, open at both ends (about 2.3 m) beside the corners
// (plan.js, NOTES.md). Upright marble panels on a plinth, a dark skirting inside, a coping with rounded edges, and on it the
// three gilt lanterns (hijr-lantern.js) (arcades-14, -15, f01-213078).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, DoubleSide, MeshStandardMaterial } from 'three';
import { KAABA, HIJR } from './plan.js';
import { build as arcadeMats } from './arcade-mats.js';
import { build as lantern } from './hijr-lantern.js';

export const meta = {
  id: 'masjid-al-haram/hijr', name: { fa: 'حجر اسماعیل', en: 'Hijr Ismail (al-Hatim)' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 14.1, d: 10.6, h: 3.5 }, sources: ['places/masjid-al-haram/NOTES.md#hijr', 'places/masjid-al-haram/notes/arcades.md#hijr'], budget: { tris: 9000 },
};

// the centre line: a half-ellipse from one end (beside the north corner) round to the other (beside the west corner)
export function hijrLine(n = 56) {
  const A = KAABA.dx / 2 + HIJR.t / 2, z0 = -KAABA.dz / 2 - HIJR.gap, B = -(KAABA.dz / 2 + HIJR.reach + HIJR.t / 2) - z0;
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; pts.push([A * Math.cos(t), z0 + B * Math.sin(t)]); }
  // B is negative (the wall bulges to -z): z0 + B sin t runs from z0 out to the far side and back
  return pts;
}

export function build(M) {
  const G = new Group(); G.name = 'hijr';
  const N = 72, pts = hijrLine(N), T = HIJR.t / 2, H = HIJR.h;
  const off = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  // the cross-section [out from the middle, up], from the foot outside over the top to the foot inside: a plinth, upright
  // panels, a small moulding, and the coping, 8 cm proud with its edges rounded; the dark strip is the skirting inside
  const half = [[T, 0], [T, 0.14], [T - 0.03, 0.16], [T - 0.03, H - 0.2], [T - 0.01, H - 0.18], [T - 0.01, H - 0.14], [T + 0.06, H - 0.12], [T + 0.08, H - 0.07], [T + 0.06, H - 0.02], [T, H]];
  const sec = [...half, ...half.map(([d, y]) => [-d, y]).reverse()], up = [], dark = [];
  const at = (i, [d, y]) => [pts[i][0] + off[i][0] * d, y, pts[i][1] + off[i][1] * d], quad = (to, a, b, c, e) => to.push(...a, ...b, ...c, ...a, ...c, ...e);
  const O = Math.hypot(pts[N / 2][0] + off[N / 2][0], pts[N / 2][1] + off[N / 2][1]) > Math.hypot(...pts[N / 2]) ? 1 : -1;   // which side is the outside
  for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < N; i++) quad(k >= sec.length - 3 && O > 0 || k < 2 && O < 0 ? dark : up, at(i, sec[k]), at(i + 1, sec[k]), at(i + 1, sec[k + 1]), at(i, sec[k + 1]));
  for (const i of [0, N]) { const c = [pts[i][0], H / 2, pts[i][1]]; for (let k = 0; k < sec.length; k++) { const a = at(i, sec[k]), b = at(i, sec[(k + 1) % sec.length]); up.push(...c, ...(i ? b : a), ...(i ? a : b)); } }
  // joints between the panels: thin sunk lines, about 0.9 m apart on both faces
  const line = []; for (let i = 3; i < N; i += 3) for (const side of [1, -1]) { const t = [-off[i][1] * 0.006, off[i][0] * 0.006], d = side * (T - 0.027), p = (s, y) => { const q = at(i, [d, y]); return [q[0] + t[0] * s, y, q[2] + t[1] * s]; }; quad(line, p(-1, 0.17), p(1, 0.17), p(1, H - 0.21), p(-1, H - 0.21)); }
  const mesh = (pos, mat) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  // the wall's own marble: large panels, uv = metres along the curve and up (or across the coping)
  const wall = arcadeMats(M).hijr; wall.side = DoubleSide; const w = mesh(up, wall), p = w.geometry.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i) + KAABA.dz / 2 + HIJR.gap, p.getX(i)), top = p.getY(i) > H - 0.13; uv.set([a * 7.6, top ? 1.25 + (Math.hypot(p.getX(i), p.getZ(i) + KAABA.dz / 2 + HIJR.gap) - 5.4) * 0.35 : 0.04 + p.getY(i) * 0.9], i * 2); }
  w.geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  mesh([...dark, ...line], new MeshStandardMaterial({ color: 0x75726d, roughness: 0.5, side: DoubleSide })).castShadow = false;
  // the three lanterns: the middle of the curve and just inside each end
  G.add(lantern(M, [5, N / 2, N - 5].map((i) => [pts[i][0], H, pts[i][1]])));
  return G;
}
