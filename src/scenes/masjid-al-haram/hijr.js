// Hijr Ismail (al-Hatim): the low semicircular wall of white marble on the Kaaba's north-west side, 1.31 m high and
// 1.5 m thick, its inner face 8.44 m from the Kaaba at the middle, open at both ends (about 2.3 m) beside the corners
// (plan.js, NOTES.md). Its top is rounded and a little darker from hands; a thin band runs round the top edge.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { KAABA, HIJR } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/hijr', name: { fa: 'حجر اسماعیل', en: 'Hijr Ismail (al-Hatim)' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 14.1, d: 10.6, h: 1.31 }, sources: ['places/masjid-al-haram/NOTES.md#hijr'], budget: { tris: 3000 },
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
  const pts = hijrLine(), T = HIJR.t / 2, H = HIJR.h, pos = [];
  const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  const off = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    return [-tz, tx];   // the normal
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], [n0x, n0z] = off[i], [n1x, n1z] = off[i + 1];
    const o0 = [x0 + n0x * T, z0 + n0z * T], o1 = [x1 + n1x * T, z1 + n1z * T], i0 = [x0 - n0x * T, z0 - n0z * T], i1 = [x1 - n1x * T, z1 - n1z * T];
    const r = 0.12;   // the rounded top edge
    quad([o0[0], 0, o0[1]], [o1[0], 0, o1[1]], [o1[0], H - r, o1[1]], [o0[0], H - r, o0[1]]);
    quad([i1[0], 0, i1[1]], [i0[0], 0, i0[1]], [i0[0], H - r, i0[1]], [i1[0], H - r, i1[1]]);
    const oi = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const a0 = oi(o0, i0, 0.08), a1 = oi(o1, i1, 0.08), b0 = oi(o0, i0, 0.92), b1 = oi(o1, i1, 0.92);
    quad([o0[0], H - r, o0[1]], [o1[0], H - r, o1[1]], [a1[0], H, a1[1]], [a0[0], H, a0[1]]);
    quad([a0[0], H, a0[1]], [a1[0], H, a1[1]], [b1[0], H, b1[1]], [b0[0], H, b0[1]]);
    quad([b0[0], H, b0[1]], [b1[0], H, b1[1]], [i1[0], H - r, i1[1]], [i0[0], H - r, i0[1]]);
  }
  // the two ends
  for (const i of [0, pts.length - 1]) {
    const [x, z] = pts[i], [nx, nz] = off[i], o = [x + nx * T, z + nz * T], n = [x - nx * T, z - nz * T];
    if (i === 0) quad([n[0], 0, n[1]], [o[0], 0, o[1]], [o[0], H, o[1]], [n[0], H, n[1]]);
    else quad([o[0], 0, o[1]], [n[0], 0, n[1]], [n[0], H, n[1]], [o[0], H, o[1]]);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const wall = new Mesh(g, M.marble); wall.castShadow = true; wall.receiveShadow = true; G.add(wall);
  return G;
}
