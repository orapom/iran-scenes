// Arch outlines and the solids made from them, for iwans, arcades, doors and windows: the Persian pointed arch
// (two-centred, or four-centred when it is low), the frame round it, and a niche (a recess with its
// side walls, back wall and a pointed half-vault) built as one geometry.
//
//   archPts(x0, x1, spring, apex, n)     outline points [x, y] of an opening, from bottom left round to bottom right
//   archAt(hw, spring, apex, y)          half-width of that arch at height y
//   nicheGeometry({ w, spring, apex, d, n })   inside surfaces of a recess cut `d` back from the face plane z = 0
import { BufferGeometry, Float32BufferAttribute } from 'three';

// half-width of a pointed arch (half-span hw, springing at `spring`, apex at `apex`) at height y: two-centred when it is
// taller than its half-span; a lower one is drawn four-centred, as the wide Persian arches are (full shoulders, then
// nearly straight to the point); `pow` sets how sharp that low arch's point is (2.3 blunt, 1.8 sharp)
export function archAt(hw, spring, apex, y, pow = 2.3) {
  if (y <= spring) return hw;
  const H = apex - spring; if (y >= apex) return 0;
  if (H < hw * 1.12) return hw * (1 - Math.pow((y - spring) / H, pow));
  const c = Math.max(0, (H * H - hw * hw) / (2 * hw)), R = hw + c;
  return Math.max(0, -c + Math.sqrt(Math.max(0, R * R - (y - spring) * (y - spring))));
}

// outline of an arched opening: [x, y] points, bottom left → up the left jamb → over the arch → down → bottom right
export function archPts(x0, x1, y0, spring, apex, n = 12, pow = 2.3) {
  const hw = (x1 - x0) / 2, cx = (x0 + x1) / 2, P = [[x0, y0], [x0, spring]];
  for (let i = 1; i < n; i++) { const y = spring + (apex - spring) * Math.pow(i / n, 0.8); P.push([cx - archAt(hw, spring, apex, y, pow), y]); }
  P.push([cx, apex]);
  for (let i = n - 1; i >= 1; i--) { const y = spring + (apex - spring) * Math.pow(i / n, 0.8); P.push([cx + archAt(hw, spring, apex, y, pow), y]); }
  P.push([x1, spring], [x1, y0]);
  return P;
}

export const rectPts = (x0, x1, y0, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];

// The inside of a recess (iwan, niche, gallery bay) cut back d from the face plane z = 0 into -z: two side walls up to
// the springing, the pointed vault over them (its section the arch itself, running back), and the back wall closing
// it. Opening from y0. uv = metres (u across / along, v up). Returns a non-indexed geometry with normals.
export function nicheGeometry(o) {
  const w = o.w, hw = w / 2, s = o.spring, a = o.apex, d = o.d, y0 = o.y0 ?? 0, n = o.n ?? 10, back = o.back !== false, pow = o.pow ?? 2.3;
  const P = [], N = [], U = [];
  const quad = (p0, p1, p2, p3, nn, uv) => {   // wound to face its own normal
    const a = p1.map((v, i) => v - p0[i]), b = p2.map((v, i) => v - p0[i]), m = Array.isArray(nn[0]) ? nn[0] : nn, f = (a[1] * b[2] - a[2] * b[1]) * m[0] + (a[2] * b[0] - a[0] * b[2]) * m[1] + (a[0] * b[1] - a[1] * b[0]) * m[2];
    for (const k of f < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { P.push(...[p0, p1, p2, p3][k]); N.push(...(Array.isArray(nn[0]) ? nn[k] : nn)); U.push(...uv[k]); } };
  // side walls
  quad([-hw, y0, 0], [-hw, y0, -d], [-hw, s, -d], [-hw, s, 0], [1, 0, 0], [[0, y0], [d, y0], [d, s], [0, s]]);
  quad([hw, y0, -d], [hw, y0, 0], [hw, s, 0], [hw, s, -d], [-1, 0, 0], [[d, y0], [0, y0], [0, s], [d, s]]);
  // the vault: strips along the arch, running back from the face to the back wall
  const pts = [];
  for (let i = 0; i <= n; i++) { const y = s + (a - s) * Math.pow(i / n, 0.8); pts.push([-archAt(hw, s, a, y, pow), y]); }
  for (let i = n - 1; i >= 0; i--) { const y = s + (a - s) * Math.pow(i / n, 0.8); pts.push([archAt(hw, s, a, y, pow), y]); }
  let arc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, ya] = pts[i], [x1, yb] = pts[i + 1], L = Math.hypot(x1 - x0, yb - ya);
    let nx = -(yb - ya), ny = (x1 - x0); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    // inward (toward the opening's centre line, downward): flip when needed
    if (nx * (0 - (x0 + x1) / 2) + ny * (s - (ya + yb) / 2) < 0) { nx = -nx; ny = -ny; }
    quad([x0, ya, 0], [x1, yb, 0], [x1, yb, -d], [x0, ya, -d], [nx, ny, 0], [[arc, 0], [arc + L, 0], [arc + L, d], [arc, d]]);
    arc += L;
  }
  // back wall (the opening's shape)
  if (back) {
    const shape = archPts(-hw, hw, y0, s, a, n, pow);
    const cx = 0, cy = (y0 + s) / 2;
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i], q = shape[(i + 1) % shape.length];
      P.push(cx, cy, -d, q[0], q[1], -d, p[0], p[1], -d); for (let k = 0; k < 3; k++) N.push(0, 0, 1);
      U.push(cx + hw, cy, q[0] + hw, q[1], p[0] + hw, p[1]);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new Float32BufferAttribute(U, 2));
  return g;
}
