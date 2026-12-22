// Seeded 3D noise for the rock: value noise, its fbm, and cells (Worley). Plain arithmetic, the same in the bake and
// in the page.
const K1 = 0x27d4eb2d, K2 = 0x165667b1, K3 = 0x9e3779b1;
function hash(x, y, z) { let h = Math.imul(x, K1) ^ Math.imul(y, K2) ^ Math.imul(z, K3); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; }
export const h01 = (x, y, z) => hash(x, y, z) / 4294967296;

export function vn3(x, y, z) {   // -1 .. 1
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10);
  const a = h01(i, j, k), b = h01(i + 1, j, k), c = h01(i, j + 1, k), d = h01(i + 1, j + 1, k), e = h01(i, j, k + 1), f = h01(i + 1, j, k + 1), g = h01(i, j + 1, k + 1), h = h01(i + 1, j + 1, k + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (h - g) * u, m = p + (q - p) * v, n = r + (s - r) * v;
  return (m + (n - m) * w) * 2 - 1;
}
export function fbm3(x, y, z, oct) { let s = 0, a = 0.5; for (let i = 0; i < oct; i++) { s += a * vn3(x, y, z); x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 8.1; a *= 0.5; } return s; }

// cells: out = { edge: distance to the wall between the two nearest cells (0 at a crack), id: 0..1 of the nearest cell, dx, dy, dz: from its seed }
export const cell = { edge: 0, id: 0, id2: 0, dx: 0, dy: 0, dz: 0 };
export function worley(x, y, z, salt = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let d1 = 9, d2 = 9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0, id = 0;
  for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const h = hash(i + a + salt, j + b, k + c), px = a + (h & 1023) / 1023 - (x - i), py = b + ((h >>> 10) & 1023) / 1023 - (y - j), pz = c + ((h >>> 20) & 1023) / 1023 - (z - k), d = px * px + py * py + pz * pz;
    if (d < d1) { d2 = d1; bx = ax; by = ay; bz = az; d1 = d; ax = px; ay = py; az = pz; id = h; } else if (d < d2) { d2 = d; bx = px; by = py; bz = pz; }
  }
  const nx = bx - ax, ny = by - ay, nz = bz - az, l = Math.hypot(nx, ny, nz) || 1;
  cell.edge = ((ax + bx) * nx + (ay + by) * ny + (az + bz) * nz) / (2 * l);
  cell.id = Math.imul(id, K3) >>> 0; cell.id2 = ((cell.id >>> 8) & 1023) / 1023; cell.id = (cell.id & 255) / 255; cell.dx = -ax; cell.dy = -ay; cell.dz = -az;
  return cell;
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
