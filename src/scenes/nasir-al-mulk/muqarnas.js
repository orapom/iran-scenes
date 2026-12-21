// A muqarnas hood (Nasir al-Mulk: the north iwan's rose-pink hood r19, r34, r35, r37; the south iwan's and the
// portal's, r23, r30, r31): over a rectangular iwan (w wide, d deep, open at the front, v = 0) tiers of small
// concave cells step inward and upward from the springing to the crown, each tier's cells hanging under the shelf of
// the tier above; at the top a narrow pointed vault closes the ridge. Each cell is tiled (haft-rangi, the colours set
// per cell: rose, cobalt, white, yellow, turquoise), its shelf banded.
import { Group, InstancedMesh, Matrix4, Vector3, Quaternion, Color, DoubleSide, Shape, ShapeGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { vaultGeo, archPts, Parts } from './arch.js';
import { triMat } from './mat/tri.js';
import { floralTexture, panelTexture } from './tex.js';

export const meta = {
  id: 'nasir-al-mulk/muqarnas', name: { fa: 'مقرنس', en: 'Muqarnas hood' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 7.6, d: 8.2, h: 3.4 }, sources: ['SOURCES.md r19 r23 r30 r31 r34 r35 r37', 'NOTES.md#muqarnas'],
  budget: { tris: 30000 },
};

const PAL = { pink: [[0.92, 0.62, 0.7], [0.82, 0.42, 0.55], [0.97, 0.92, 0.86], [0.95, 0.8, 0.42], [0.36, 0.5, 0.82]],
  blue: [[0.32, 0.5, 0.86], [0.2, 0.3, 0.7], [0.96, 0.94, 0.88], [0.95, 0.82, 0.38], [0.3, 0.72, 0.8]] };
const cache = {};
function mats(kind) {
  return cache[kind] ||= {
    cell: Object.assign(triMat(floralTexture(), 0.6, { key: 'muq-cell', roughness: 0.4, sky: 0.7 }), { side: DoubleSide }),
    shelf: Object.assign(triMat(panelTexture(), 0.8, { key: 'muq-shelf', roughness: 0.4, sky: 0.7 }), { side: DoubleSide }),
  };
}

// one cell: a concave niche r wide each side of its axis and h high, opening to +z, its mouth a pointed arch (low at
// the sides where it meets its neighbours, pointed at the middle); deep at the foot, it leans forward to nothing at
// the top, where it carries the shelf above; the triangles above the arch (the spandrels) are flat, in the front plane
export function nicheGeo(r, h, A = 12, T = 7) {
  const pos = [], idx = [], top = (a) => h * (0.58 + 0.42 * Math.pow(1 - Math.abs(a), 0.7));
  for (let j = 0; j <= T; j++) for (let i = 0; i <= A; i++) {
    const a = -1 + 2 * i / A, t = j / T;
    pos.push(a * r, t * top(a), -r * Math.sqrt(Math.max(1 - a * a, 0)) * Math.pow(1 - t, 0.55));
  }
  const W = A + 1;
  for (let j = 0; j < T; j++) for (let i = 0; i < A; i++) { const p = j * W + i; idx.push(p, p + 1, p + W, p + 1, p + W + 1, p + W); }
  const b = pos.length / 3;   // the spandrels: from the arch line up to h
  for (let i = 0; i <= A; i++) { const a = -1 + 2 * i / A; pos.push(a * r, top(a), 0, a * r, h, 0); }
  for (let i = 0; i < A; i++) { const p = b + 2 * i; idx.push(p, p + 2, p + 1, p + 2, p + 3, p + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// spec: { w, d, spring, crown, tiers, cell (size), palette: 'pink' | 'blue' }; local frame (u across, centred; y up;
// v from the front plane, inward)
export function build(ctx = {}, spec = {}) {
  const S = { w: 7.6, d: 8, spring: 5.2, crown: 8.6, tiers: 7, cell: 0.62, palette: 'pink', ...spec };
  const M = mats(S.palette), pal = PAL[S.palette], g = new Group(); g.name = 'muqarnas';
  const N = S.tiers, half = S.w / 2, rise = (S.crown - S.spring - 0.2) / N;
  const xf = [], cols = [], P = new Parts();
  const q = new Quaternion(), up = new Vector3(0, 1, 0), m = new Matrix4(), sc = new Vector3();
  for (let k = 0; k < N; k++) {
    const e = half * (k / N) * 0.96, y = S.spring + k * rise, r = Math.max(0.16, S.cell * (1 - 0.35 * k / N));
    const backV = S.d - e, side = half - e;
    // the path of this tier: up the left side (v from 0 to backV), across the back, down the right side
    const segs = [[[-side, 0], [-side, backV], [1, 0]], [[-side, backV], [side, backV], [0, -1]], [[side, backV], [side, 0], [-1, 0]]];
    for (const [[u0, v0], [u1, v1], [nu, nv]] of segs) {
      const len = Math.hypot(u1 - u0, v1 - v0); if (len < 0.05) continue;
      const n = Math.max(1, Math.round(len / (2 * r)));
      for (let i = 0; i < n; i++) {
        const t = Math.min(1, (i + 0.5 + (k % 2 ? 0.5 : 0)) / n); if (k % 2 && i === n - 1 && n > 1) continue;
        const u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t;
        // the cell opens toward the inside (nu, nv); lathe's open side is +z: turn +z onto (nu, nv)
        q.setFromAxisAngle(up, Math.atan2(nu, nv));
        sc.set(len / n / (2 * r) * 1.02, 1, 1);
        xf.push(new Matrix4().compose(new Vector3(u + nu * r * 0.92, y, v + nv * r * 0.92), q, sc));
        const h = Math.abs(Math.sin(k * 12.9 + i * 78.2)) % 1, ci = h < 0.5 ? 0 : h < 0.75 ? 2 : h < 0.88 ? 4 : h < 0.97 ? 1 : 3;
        cols.push(new Color(...pal[ci]));
      }
    }
    // the shelf over the tier: the U strip between this tier's line and the next one's, at the cells' tops
    const e2 = half * ((k + 1) / N) * 0.96, side2 = half - e2, back2 = S.d - e2, sh = new Shape();
    sh.moveTo(-side, 0); sh.lineTo(-side, backV); sh.lineTo(side, backV); sh.lineTo(side, 0);
    sh.lineTo(side2, 0); sh.lineTo(side2, back2); sh.lineTo(-side2, back2); sh.lineTo(-side2, 0); sh.closePath();
    const sg = new ShapeGeometry(sh); sg.rotateX(Math.PI / 2); sg.translate(0, y + rise, 0);   // facing down
    P.add(M.shelf, sg);
  }
  const cellG = nicheGeo(S.cell, rise * 1.01);
  // the cell's radius in the geometry is S.cell; scale each by its tier's size (rows above are smaller)
  const im = new InstancedMesh(cellG, M.cell, xf.length);
  const tmp = new Matrix4();
  xf.forEach((mx, i) => { const pos = new Vector3(), qq = new Quaternion(), s = new Vector3(); mx.decompose(pos, qq, s);
    const k = Math.round((pos.y - S.spring) / rise), r = Math.max(0.16, S.cell * (1 - 0.35 * k / N)) / S.cell;
    im.setMatrixAt(i, tmp.compose(pos, qq, new Vector3(s.x * r, 1, r))); im.setColorAt(i, cols[i]); });
  im.castShadow = true; im.receiveShadow = true; im.name = 'muqarnas-cells';
  // the ridge at the top: a narrow pointed vault along v
  const topW = Math.max(0.6, S.w * 0.04 * 2);
  P.add(M.shelf, vaultGeo(topW, S.crown - 0.35, S.crown, S.d, 0.2));
  // the backing shell over everything (so no light leaks between the cells)
  P.add(M.shelf, vaultGeo(S.w, S.spring, S.crown + 0.05, S.d, 0.3));
  // and its back end closed (the tube would otherwise open to the sky above the chamber's back wall)
  const cap = new Shape(); archPts(S.w + 0.6, S.spring, S.crown + 0.35, S.spring, 14).forEach(([u, y], i) => (i ? cap.lineTo(u, y) : cap.moveTo(u, y)));
  P.add(M.shelf, new ShapeGeometry(cap).translate(0, 0, S.d - 0.02));
  const rest = P.build('muqarnas-shelves');
  g.add(im, rest);
  return g;
}
