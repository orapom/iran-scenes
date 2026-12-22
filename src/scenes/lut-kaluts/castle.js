// One kalut's "castle": the steep, layered block of old lake silt that stands on the silt ramp. Built from its true
// outline (traced from above) as walls that can overhang: level beds that stand out or are eaten back, broad buttresses,
// a few deep clefts, an undercut at the foot, a crumbling rim, and a top that slopes away from the scarp, gullied and
// rounded, as the photos show (n03, n05, n28, w5, c21).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial } from 'three';
import { simplex2, fbm2, smooth } from './noise.js';

export const meta = {
  id: 'lut-kaluts/castle', name: { fa: 'کلوت، دژ گِلی باد‌تراش', en: 'Kalut (yardang castle)' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  size: { w: 78, d: 120, h: 24 }, sources: ['places/lut-kaluts/NOTES.md#the-castles'], budget: { tris: 120000 },
};

const n1 = simplex2(101), n2 = simplex2(113), n3 = simplex2(127), n4 = simplex2(139), n5 = simplex2(151);
// the beds are the same everywhere, level across the whole field: how far a bed at height y (over the viewpoint) stands
// out (+, hard) or is eaten back (-, soft), metres
const BED = Float32Array.from({ length: 1024 }, (_, i) => {
  const y = i * 0.1 - 20, a = n1(y * 0.42, 3.1), b = n2(y * 1.25, 8.7), c = n3(y * 3.1, 1.9);
  return 0.26 * a + 0.16 * Math.sign(b) * Math.pow(Math.abs(b), 0.6) + 0.045 * c;
});
export const bed = (y) => { const q = Math.min(1022, Math.max(0, (y + 20) * 10)), i = q | 0, f = q - i; return BED[i] * (1 - f) + BED[i + 1] * f; };

function smoothLoop(p, it) { for (let k = 0; k < it; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * 0.78 + b[0] * 0.22, a[1] * 0.78 + b[1] * 0.22], [a[0] * 0.22 + b[0] * 0.78, a[1] * 0.22 + b[1] * 0.78]); } p = q; } return p; }
function sdPoly(p, x, z) {   // > 0 inside
  let d = 1e12, c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0], az = p[j][1], ex = p[i][0] - ax, ez = p[i][1] - az, wx = x - ax, wz = z - az, t = Math.min(1, Math.max(0, (wx * ex + wz * ez) / (ex * ex + ez * ez || 1)));
    const u = wx - ex * t, v = wz - ez * t; d = Math.min(d, u * u + v * v);
    if ((p[i][1] > z) !== (az > z) && x < (ax - p[i][0]) * (z - p[i][1]) / (az - p[i][1]) + p[i][0]) c = !c;
  }
  return (c ? 1 : -1) * Math.sqrt(d);
}

// what stays the same at every level of detail: the outline, the foot, the shape of the top
export function castleShape(k, ground) {
  if (k.shape) return k.shape;
  let A = 0; const p0 = k.p; for (let i = 0; i < p0.length; i++) { const a = p0[i], b = p0[(i + 1) % p0.length]; A += a[0] * b[1] - b[0] * a[1]; }
  const P = smoothLoop(A < 0 ? p0.slice().reverse() : p0, 2);                                     // one turn for all: outward = (dz, -dx)
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const f = P.map(([x, z]) => ground(x, z)).sort((a, b) => a - b), foot = f.slice(0, Math.ceil(f.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(f.length / 2);
  const H = k.H, w = Math.min(x1 - x0, z1 - z0), lean = (0.18 + 0.32 * (0.5 + 0.5 * n1(k.i * 3.7, 1))) * smooth(6, 14, H), seed = k.i * 17.3;
  const cap = (x, z) => {
    const u = (z1 - z) / Math.max(8, z1 - z0);                                                     // 0 at the scarp facing up-wind, 1 at the back
    const s = sdPoly(P, x, z), dome = Math.min(1, Math.max(0, s) / Math.max(3, w * 0.34));
    let y = foot + H * (1 - lean * u) + H * 0.08 * (1 - (1 - dome) * (1 - dome)) - H * 0.02;
    y += fbm2(n2, x * 0.045 + seed, z * 0.045, 3) * Math.min(2.6, H * 0.13);
    const g = 1 - Math.abs(n3(x * 0.055 + seed, z * 0.03 - seed)); y -= g * g * g * g * g * Math.min(2.4, H * 0.14) * (0.4 + 0.6 * (1 - dome));   // gullies toward the rim
    // small ledges on the slope where beds crop out
    const q = y / 1.35, i = Math.floor(q), fr = q - i; y += (smooth(0.25, 0.75, fr) - fr) * 1.35 * 0.55 * smooth(-0.2, 0.4, n4(x * 0.03, z * 0.03 + seed));
    return Math.max(y, foot + Math.min(1.5, H * 0.3));
  };
  let per = 0; for (let i = 0; i < P.length; i++) per += Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]);
  return (k.shape = { P, x0, x1, z0, z1, foot, H, w, cap, per, seed, sd: (x, z) => sdPoly(P, x, z) });
}

// the mesh, `step` metres between points along the wall
export function castleGeometry(k, ground, step = 0.6) {
  const S = castleShape(k, ground), { P, H, seed, cap, per } = S, fine = step < 1, mid = step < 2;
  // points evenly along the outline, with outward directions eased round the corners
  const N = Math.max(12, Math.round(per / step)), px = new Float32Array(N), pz = new Float32Array(N), nx = new Float32Array(N), nz = new Float32Array(N);
  { let i = 0, acc = 0, a = P[0], b = P[1 % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k2 = 0; k2 < N; k2++) { const t = k2 * per / N; while (acc + L < t && i < P.length - 1) { acc += L; i++; a = P[i]; b = P[(i + 1) % P.length]; L = Math.hypot(b[0] - a[0], b[1] - a[1]); } const f = L ? Math.min(1, (t - acc) / L) : 0; px[k2] = a[0] + (b[0] - a[0]) * f; pz[k2] = a[1] + (b[1] - a[1]) * f; } }
  const w = Math.max(1, Math.round(1.6 / step));
  for (let i = 0; i < N; i++) { const a = (i + N - w) % N, b = (i + w) % N; const dx = px[b] - px[a], dz = pz[b] - pz[a], l = Math.hypot(dx, dz) || 1; nx[i] = dz / l; nz[i] = -dx / l; }
  const rows = Math.max(5, Math.min(64, Math.round(H * 1.25 / Math.max(0.34, step * 0.72)))), lip = fine ? [0.35, 0.9, 1.7, 2.8] : mid ? [0.8, 2.2, 3.6] : [1.5, 4.5];
  const R = rows + 1 + lip.length, pos = [], mat = [], idx = [];
  const foot = new Float32Array(N), rim = new Float32Array(N), but = new Float32Array(N), cl = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = px[i], z = pz[i];
    // broad buttresses, narrower ribs, and a few deep clefts (their noise is read on the ground, so they run straight up)
    but[i] = fbm2(n1, x * 0.055 + seed, z * 0.055, 2) * Math.min(3.0, H * 0.16) + (fine || mid ? n2(x * 0.21, z * 0.21 + seed) * Math.min(0.6, H * 0.05) : 0);
    const c = 1 - Math.abs(n4(x * 0.043 - seed, z * 0.043)), c2 = 1 - Math.abs(n5(x * 0.11, z * 0.11 + seed));
    cl[i] = smooth(0.93, 0.995, c) * smooth(-0.25, 0.15, n2(x * 0.017, z * 0.017 + seed)) * Math.min(3.8, H * 0.2) + smooth(0.95, 1, c2) * smooth(-0.1, 0.4, n1(x * 0.03, z * 0.03)) * Math.min(1.1, H * 0.07);
    foot[i] = ground(x + nx[i] * H * 0.16, z + nz[i] * H * 0.16) - 1.2 - step * 0.6;
    rim[i] = Math.max(foot[i] + 1.4, cap(x - nx[i] * 0.6, z - nz[i] * 0.6)) - cl[i] * 0.12 + (fine ? n3(x * 0.6, z * 0.6) * 0.22 : 0);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) {
    let x = px[i], z = pz[i], y, top = 0, off;
    const h = rim[i] - foot[i];
    if (j <= rows) {
      const v = j / rows; y = foot[i] + h * v;
      const over = y - foot[i] - 1.2;                                                              // height over the ground at the foot
      const b = bed(y + n1(x * 0.008, z * 0.008) * 0.5);
      const brk = 0.55 + 0.6 * n3(x * 0.09 + 5, z * 0.09 + y * 0.05);                              // a bed stands out here, is broken off there
      off = (1 - v) * H * 0.15 + but[i] * (1 - 0.45 * v) - cl[i] * smooth(0, 0.3, v + 0.12) * (1 - 0.7 * smooth(0.7, 1, v));
      off += n1(x * 0.07 + seed, z * 0.07 + y * 0.09) * Math.min(0.9, H * 0.06) * smooth(0, 0.25, v) * (1 - v * 0.5);   // slabs fallen away, not from top to bottom
      off += b * Math.min(1.25, H * 0.08) * brk * smooth(0, 0.12, v);
      if (mid) off += n2(x * 0.33 + y * 0.11, z * 0.33 + y * 0.61) * 0.20 + (fine ? n5(x * 0.9 + y * 0.7, z * 0.9 - y * 1.1) * 0.07 : 0);
      off -= Math.min(0.9, H * 0.06) * Math.exp(-over * over * 0.9) * smooth(-0.1, 0.5, n4(x * 0.05, z * 0.05 + 9));     // undercut by blown sand
      off -= smooth(0.9, 1, v) * smooth(0.9, 1, v) * Math.min(0.7, H * 0.05);                                    // the rim crumbles back
      off = Math.max(off, -S.w * 0.3);
      x += nx[i] * off; z += nz[i] * off;
    } else {
      let q = lip[j - rows - 1] + cl[i] * 0.7 + Math.min(0.7, H * 0.05) - but[i] * 0.65; const lim = Math.max(0, S.sd(px[i] - nx[i] * q, pz[i] - nz[i] * q)); q = Math.min(q, lim + 0.6 + q * 0.35);
      x -= nx[i] * q; z -= nz[i] * q; y = Math.max(cap(x, z), foot[i]) + 0.05; top = 1;
      if (j === rows + 1) y = Math.min(y, rim[i] + 0.5) * 0.5 + rim[i] * 0.5;
    }
    pos.push(x, y, z); mat.push(1, top, 0, j <= rows ? Math.min(1, Math.max(0, cl[i] * 0.3 - but[i] * 0.10 + (j < rows * 0.12 ? 0.25 : 0))) : 0);
  }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  // the top: a grid clipped to the outline, a little under the lip that laps over its edge
  const g = Math.max(step * 1.6, Math.max(S.x1 - S.x0, S.z1 - S.z0) / 110), gx = Math.ceil((S.x1 - S.x0) / g) + 1, gz = Math.ceil((S.z1 - S.z0) / g) + 1, at = new Int32Array(gx * gz).fill(-1);
  for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const x = S.x0 + i * g, z = S.z0 + j * g; if (S.sd(x, z) > 0.8 + step * 0.4) { at[j * gx + i] = pos.length / 3; pos.push(x, cap(x, z), z); mat.push(1, 1, 0, 0); } }
  for (let j = 0; j < gz - 1; j++) for (let i = 0; i < gx - 1; i++) { const a = at[j * gx + i], b = at[j * gx + i + 1], c = at[(j + 1) * gx + i], d = at[(j + 1) * gx + i + 1]; if (a >= 0 && b >= 0 && c >= 0) idx.push(a, c, b); if (b >= 0 && c >= 0 && d >= 0) idx.push(b, c, d); }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('aMat', new Float32BufferAttribute(mat, 4)); geo.setIndex(new Uint32BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  return geo;
}

// alone, for the part viewer: the big left castle on level ground
export function build() {
  const k = { i: 4, H: 19, p: [[34, 48], [52, 42], [60, 44], [72, 41], [86, 29], [104, 14], [97, 6], [80, 8], [72, 12], [74, 5], [92, 0], [95, -5], [101, -10], [94, -18], [72, -17], [86, -23], [92, -28], [86, -34], [72, -35], [60, -32], [78, -37], [82, -46], [76, -63], [68, -72], [60, -57], [52, -45], [40, -35], [34, -25], [28, -10], [31, 5], [31, 25]].map(([x, z]) => [x - 66, z + 12]) };
  return new Mesh(castleGeometry(k, () => 0, 0.7), new MeshStandardMaterial({ color: '#c49a78', roughness: 1 }));
}
