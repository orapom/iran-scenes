// The eight minarets, or what is left of them, at the roof's corners. Four stand high, rebuilt in plain brick with
// upright grooves and a slit window (the pair on the north-west and those on the south); the north-east one is the best
// preserved, round, banded, with a flared cap; three are broken stumps, two with a skin of glazed plait still on.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, CylinderGeometry } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { HR, merge } from './plan.js';
import { shared } from './shared.js';
import { BRICK_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/minarets', name: { fa: 'مناره‌های هشت‌گانه', en: 'The eight minarets' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 38, d: 38, h: 14 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 44000 },
};
export const RM = 19.15;
// k counts from the corner right of the north face toward the west; heights above the roof, measured off the photos
export const MINARETS = [
  { h: 12.0, kind: 'ribbed' }, { h: 6.9, kind: 'ruin', tile: 0.42 }, { h: 13.2, kind: 'ribbed' }, { h: 12.6, kind: 'ribbed' },
  { h: 12.6, kind: 'ribbed' }, { h: 4.2, kind: 'ruin', tile: 0.1 }, { h: 13.5, kind: 'cap' }, { h: 6.6, kind: 'ruin', tile: 0.62 },
];
export const minaretXZ = (k) => { const t = (k + 0.5) * Math.PI / 4; return [Math.sin(t) * RM, Math.cos(t) * RM]; };

export function build(ctx) {
  const S = shared(ctx), r = rng(808), n = noise2(4040, 16), list = [], dark = [];
  const push = (pos, uv, tl) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aTile', new Float32BufferAttribute(tl, 1)); g.computeVertexNormals(); list.push(g); };
  for (let k = 0; k < 8; k++) {
    const Q = MINARETS[k], [cx, cz] = minaretXZ(k), h = Q.h, ruin = Q.kind === 'ruin' ? 1 : 0, rad = 1.17, SEG = Q.kind === 'ribbed' ? 120 : 72, ROWS = Math.round(h / (ruin ? 0.22 : 0.5)), ph = r() * 50, face = Math.atan2(cx, cz) + (k === 7 ? 0.35 : 0);
    const topAt = (a) => h - (ruin ? 1.5 * fbm(n, a / 6.283 * 5 + ph, ph, 3) + (Math.cos(a - face - 2.2) > 0.3 ? 1.1 : 0) : Q.kind === 'ribbed' ? 0.22 * Math.round(fbm(n, a / 6.283 * 8 + ph, ph, 2) * 2) : 0);
    const radAt = (a, y) => {
      let q = rad * (1 - 0.02 * y / h);
      if (Q.kind === 'ribbed' && y > 0.7) { const g = Math.abs(((a / 6.28319 * 10) % 1 + 1) % 1 - 0.5) * 2; q *= g < 0.14 ? 0.88 : 1 - 0.02 * (1 - g) * (1 - g); }
      if (Q.kind === 'cap') { const u = h - y; if (u < 1.1) q += u < 0.25 ? 0.14 : 0.24 * (1 - (u - 0.25) / 0.85); else { const b = (y % 3.1) / 3.1; if (b > 0.93) q += 0.06; else { q += (fbm(n, a / 6.283 * 7 + ph, y * 0.9, 3) - 0.5) * 0.16; const g = Math.abs(((a / 6.28319 * 12) % 1 + 1) % 1 - 0.5) * 2; if (g < 0.14) q -= 0.05; } } }
      if (ruin) { const e = fbm(n, a / 6.283 * 9 + ph, y * 0.8 + ph, 4) - 0.5, u = Math.max(0, 1 - (h - y) / 3.2); q += 0.12 * Math.max(0, 1 - y / 3) + e * 0.42 - u * u * 0.42 - (Math.floor(y / 0.44) % 2) * 0.03; if (Math.cos(a - face) > 0.62 && y < h - 1.3) q = Math.max(q, rad * 0.99); }
      return q;
    };
    const P = (i, j) => { const a = i / SEG * Math.PI * 2, y = Math.min(j / ROWS * h, topAt(a)), q = radAt(a, y); return [cx + Math.sin(a) * q, HR + y, cz + Math.cos(a) * q, a * rad, y, ruin && Q.tile ? Q.tile * 1.5 * Math.max(0, Math.min(1, (Math.cos(a - face) - 0.35) * 3)) * Math.min(1, Math.max(0, h - 1.0 - y)) : 0]; };
    const pos = [], uv = [], tl = [];
    const tri = (...v) => { for (const q of v) { pos.push(q[0], q[1], q[2]); uv.push(q[3] / BRICK_M, q[4] / BRICK_M); tl.push(q[5]); } };
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < SEG; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); tri(a, b, c); tri(a, c, d); }
    const c0 = [cx, HR + h - (ruin ? 1.6 : 0.45), cz, 0, h, 0];
    for (let i = 0; i < SEG; i++) tri(P(i, ROWS), P(i + 1, ROWS), c0);
    push(pos, uv, tl);
    // an octagonal foot and a slit window
    const b = new CylinderGeometry(1.36, 1.42, 0.7, 8, 1).toNonIndexed().translate(cx, HR + 0.3, cz), bp = b.attributes.position, bu = [], bt = [];
    for (let i = 0; i < bp.count; i++) { bu.push((bp.getX(i) + bp.getZ(i)) / BRICK_M, bp.getY(i) / BRICK_M); bt.push(0); }
    b.setAttribute('uv', new Float32BufferAttribute(bu, 2)); b.setAttribute('aTile', new Float32BufferAttribute(bt, 1)); list.push(b);
    if (!ruin) for (const a of [face, face + Math.PI, 0.1]) { const g = new CylinderGeometry(0.1, 0.1, 0.8, 4).translate(cx + Math.sin(a) * rad, HR + h * 0.58, cz + Math.cos(a) * rad); dark.push(g); }
  }
  const G = new Group(); G.name = meta.id;
  const g = mergeAll(list), m = new Mesh(g, S.mat.minaret); m.castShadow = m.receiveShadow = true; G.add(m, new Mesh(merge(dark), S.mat.dark));
  return G;
}
function mergeAll(list) {
  const out = {}; for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['aTile', 1]]) { const a = []; for (const g of list) { const q = g.attributes[k].array; for (let i = 0; i < q.length; i++) a.push(q[i]); } out[k] = new Float32BufferAttribute(a, s); }
  const g = new BufferGeometry(); for (const k of Object.keys(out)) g.setAttribute(k, out[k]); return g;
}
