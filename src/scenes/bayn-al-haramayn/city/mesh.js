// Gathers walls, roofs and boxes into plain arrays for the town's one material (city/wall-material.js).
import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
export const BAY = 2.7, FLOOR = 3.3;
const tint = new Color(), top = new Color();

export function sheet() {
  const P = [], N = [], U = [], C = [], K = [], I = []; let n = 0;
  const v = (x, y, z, nx, ny, nz, u, w, c, k) => { P.push(x, y, z); N.push(nx, ny, nz); U.push(u, w); C.push(c.r, c.g, c.b); K.push(...k); return n++; };
  // a wall from a to b (the inside on its right when seen from above), y0 to y1
  const wall = (a, b, y0, y1, c, k, bays) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.05) return; const nx = -dz / L, nz = dx / L, u = bays ?? Math.max(1, Math.round(L / BAY));
    const q = [v(a[0], y0, a[1], nx, 0, nz, 0, y0 / FLOOR, c, k), v(b[0], y0, b[1], nx, 0, nz, u, y0 / FLOOR, c, k), v(b[0], y1, b[1], nx, 0, nz, u, y1 / FLOOR, c, k), v(a[0], y1, a[1], nx, 0, nz, 0, y1 / FLOOR, c, k)];
    I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  };
  const flat = (p, y, c, down) => { const k = [-1, 0, 0, 0], f = n; for (const [x, z] of p) v(x, y, z, 0, down ? -1 : 1, 0, 0, 0, c, k); for (const t of ShapeUtils.triangulateShape(p.map(([x, z]) => new Vector2(x, -z)), [])) down ? I.push(f + t[0], f + t[2], f + t[1]) : I.push(f + t[0], f + t[1], f + t[2]); };
  return {
    // a house on an outline given so that each wall's outside is on its left going round
    house(p, h, colour, roof, cells, parapet = 0.8) { tint.set(colour); top.set(roof); for (let i = 0; i < p.length; i++) wall(p[i], p[(i + 1) % p.length], -1, h + parapet, tint, cells(i)); flat(p, h, top); },
    // a box turned by yaw (its +x along (c, s)), w along, d across, from y0 to y1
    box(x, z, w, d, y0, y1, c, s, colour, k = [-1, 0, 0, 0], bays, under = false) {
      tint.set(colour); const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [x + (i * w * c) / 2 - (j * d * s) / 2, z + (i * w * s) / 2 + (j * d * c) / 2]);
      for (let i = 0; i < 4; i++) wall(q[i], q[(i + 1) % 4], y0, y1, tint, k, bays && (i & 1 ? 1 : bays)); flat(q, y1, tint); if (under) flat(q, y0, tint, true);
    },
    get tris() { return I.length / 3; },
    geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('cell', new Float32BufferAttribute(K, 4)); g.setIndex(I); return g; },
  };
}
// the packed outlines of town-data.js: [{ p: [[x, z], ...], bits }]
export function unpack(s) {
  const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), a = new Int16Array(b.buffer), out = []; let i = 0;
  while (i < a.length) { const n = a[i++], bits = a[i++] & 0xffff, p = []; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += a[i++]; z += a[i++]; p.push([x / 10, z / 10]); } out.push({ p, bits }); }
  return out;
}
export const pairs = (l) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i], l[2 * i + 1]]);
export const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
export const inside = (p, x, z) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
