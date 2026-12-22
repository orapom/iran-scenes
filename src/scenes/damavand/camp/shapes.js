// Small building kit for the mountain huts: boxes, wall panels with openings and gable walls with textures laid on in
// metres, collected per material and merged.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';

export function kit() {
  const bins = new Map();
  const bin = (m) => { if (!bins.has(m)) bins.set(m, { p: [], n: [], u: [] }); return bins.get(m); };
  // a flat polygon (points in order, seen from outside), fanned; uv in metres by its main direction
  function poly(m, pts) {
    const b = bin(m); let nx = 0, ny = 0, nz = 0;   // the normal from the whole outline, so points in a row do no harm
    pts.forEach((a, i) => { const q = pts[(i + 1) % pts.length]; nx += (a[1] - q[1]) * (a[2] + q[2]); ny += (a[2] - q[2]) * (a[0] + q[0]); nz += (a[0] - q[0]) * (a[1] + q[1]); });
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz), uv = (v) => (Y > 0.6 ? [v[0], v[2]] : X > Z ? [v[2], v[1]] : [v[0], v[1]]);
    for (let i = 1; i + 1 < pts.length; i++) for (const v of [pts[0], pts[i], pts[i + 1]]) { b.p.push(...v); b.n.push(nx, ny, nz); b.u.push(...uv(v)); }
  }
  function box(m, x0, y0, z0, x1, y1, z1, skip = '') {
    if (!skip.includes('f')) poly(m, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    if (!skip.includes('b')) poly(m, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
    if (!skip.includes('r')) poly(m, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    if (!skip.includes('l')) poly(m, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    if (!skip.includes('t')) poly(m, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
    if (!skip.includes('d')) poly(m, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  }
  // a wall along x (axis 'x', from a to b at z = at) or along z, `t` thick, with openings [from, to, sill, head]
  function wall(m, axis, a, b, at, t, y0, y1, holes = []) {
    const put = (p, q, lo, hi) => { if (q - p < 0.01 || hi - lo < 0.01) return; if (axis === 'x') box(m, p, lo, at - t / 2, q, hi, at + t / 2); else box(m, at - t / 2, lo, p, at + t / 2, hi, q); };
    // openings one above another share their piers: gather them by their left edge
    const cols = new Map(); for (const h of holes) { if (!cols.has(h[0])) cols.set(h[0], []); cols.get(h[0]).push(h); }
    let k = a; for (const [p, l] of [...cols].sort((x, y) => x[0] - y[0])) { const q = l[0][1]; put(k, p, y0, y1); let y = y0; for (const [, , lo, hi] of l.sort((u, v) => u[2] - v[2])) { put(p, q, y, lo); y = hi; } put(p, q, y, y1); k = q; } put(k, b, y0, y1);
  }
  function meshes(add) {
    for (const [m, b] of bins) {
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new Float32BufferAttribute(b.u, 2));
      const o = new Mesh(g, m); o.renderOrder = m.transparent ? 2 : 0; add(o);
    }
  }
  return { poly, box, wall, meshes };
}
