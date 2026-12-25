// Daylight inside a palace, worked out from its own meshes: the place cut into small cubes (0.2 m), and from every point of a grid (0.4 m) rays in all directions: what they meet is the open sky, the ground outside, or a wall or
// floor, which gives back what the sun and the room throw on it (the light goes round four times). Kept as six-sided light at each point (an ambient cube), the sky's share and the thrown-back share apart, in one 3D texture.
// It takes the place of the one even dimness a room had (taSky, taDoors): so a shaft is bright toward the door and dark behind, the ceiling is lit from the sunlit floor, corners and the far wall are dark.
// Reckoned in a worker, once the place's meshes stand and again when the sun has moved; until it is there, and by night, the old light holds. Any place with a sun picture (sun-picture.js) gets it by one option there.
import { Data3DTexture, DataTexture, RedFormat, UnsignedByteType, HalfFloatType, RGBAFormat, LinearFilter, Vector3, Vector4 } from 'three';
import { TURN } from './frame.js';

// ------------------------------------------------------------------ the worker's side (sent there as text: it may use nothing from outside)
function solver() {
  const parts = new Map();
  const cut = (P, G) => { // triangles to cubes: a cube is full when enough surface lies in it (a rope or a leaf is not a wall); its normal is the mean of what lies in it
    const { o, n, f } = G, NX = n[0] * 2, NY = n[1] * 2, NZ = n[2] * 2, A = new Float32Array(NX * NY * NZ), N = new Float32Array(NX * NY * NZ * 3), c = Math.cos(G.turn), s = Math.sin(G.turn), v = new Float64Array(9), top = new Uint8Array(NX * NZ);   // top: where something solid goes on over the box (a wall higher than it): there no ray comes out into the sky
    for (const { p, x, M } of P) for (let q = 0; q < M.length; q += 16) { const L = x ? x.length : p.length / 3; for (let t = 0; t + 2 < L; t += 3) {
      for (let k = 0; k < 3; k++) { const i = (x ? x[t + k] : t + k) * 3, a = p[i], b = p[i + 1], d = p[i + 2], X = M[q] * a + M[q + 4] * b + M[q + 8] * d + M[q + 12], Y = M[q + 1] * a + M[q + 5] * b + M[q + 9] * d + M[q + 13], Z = M[q + 2] * a + M[q + 6] * b + M[q + 10] * d + M[q + 14];
        v[k * 3] = (X * c - Z * s - o[0]) / f; v[k * 3 + 1] = (Y - o[1]) / f; v[k * 3 + 2] = (X * s + Z * c - o[2]) / f; }
      if (Math.min(v[1], v[4], v[7]) > NY - 0.5 && (v[5] - v[2]) * (v[6] - v[0]) - (v[3] - v[0]) * (v[8] - v[2]) > 0.02) { const L2 = Math.max(Math.hypot(v[3] - v[0], v[5] - v[2]), Math.hypot(v[6] - v[0], v[8] - v[2]), Math.hypot(v[3] - v[6], v[5] - v[8])), m = Math.min(400, Math.ceil(L2 / 0.6) + 1); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const X = Math.floor(v[0] + ((v[3] - v[0]) * i + (v[6] - v[0]) * j) / m), Z = Math.floor(v[2] + ((v[5] - v[2]) * i + (v[8] - v[2]) * j) / m); if (X >= 0 && Z >= 0 && X < NX && Z < NZ) top[Z * NX + X] = 1; } continue; }
      if (Math.max(v[0], v[3], v[6]) < 0 || Math.min(v[0], v[3], v[6]) > NX || Math.max(v[1], v[4], v[7]) < 0 || Math.min(v[1], v[4], v[7]) > NY || Math.max(v[2], v[5], v[8]) < 0 || Math.min(v[2], v[5], v[8]) > NZ) continue;
      const ax = v[3] - v[0], ay = v[4] - v[1], az = v[5] - v[2], bx = v[6] - v[0], by = v[7] - v[1], bz = v[8] - v[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, ar = Math.hypot(nx, ny, nz) / 2; if (!(ar > 1e-9)) continue;
      const m = Math.min(400, Math.max(1, Math.ceil(Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(ax - bx, ay - by, az - bz)) / 0.6))), w = ar / (m * m), wn = 0.5 / (m * m);
      for (let i = 0; i < m; i++) for (let j = 0; j < 2 * (m - i) - 1; j++) { const up = j & 1, u = (i + (up ? 2 / 3 : 1 / 3)) / m, e = ((j >> 1) + (up ? 2 / 3 : 1 / 3)) / m, X = Math.floor(v[0] + ax * u + bx * e - nx / ar * 0.02), Y = Math.floor(v[1] + ay * u + by * e - ny / ar * 0.02), Z = Math.floor(v[2] + az * u + bz * e - nz / ar * 0.02);
        if (X < 0 || Y < 0 || Z < 0 || X >= NX || Y >= NY || Z >= NZ) continue; const g = (Z * NY + Y) * NX + X; A[g] += w; N[g * 3] += nx * wn; N[g * 3 + 1] += ny * wn; N[g * 3 + 2] += nz * wn; } } }
    // what stands on the floor, finer (0.08 m) than the field: where walls, bases, legs and chests meet it, less light comes to the floor: a narrow dark line along their feet and a wide soft shade beside what is high
    const e = 0.08, FX = Math.round(n[0] * G.h / e), FZ = Math.round(n[2] * G.h / e), lev = new Uint8Array(FX * FZ), LV = 6, yl = (k) => (G.floor + 0.07 + k * 0.1 - o[1]) / f, sc = f / e;
    for (const { p, x, M } of P) for (let q = 0; q < M.length; q += 16) { const L = x ? x.length : p.length / 3; for (let t = 0; t + 2 < L; t += 3) {
      let lo = 1e9, hi = -1e9; for (let k = 0; k < 3; k++) { const i = (x ? x[t + k] : t + k) * 3, a = p[i], b = p[i + 1], d = p[i + 2], X = M[q] * a + M[q + 4] * b + M[q + 8] * d + M[q + 12], Y = M[q + 1] * a + M[q + 5] * b + M[q + 9] * d + M[q + 13], Z = M[q + 2] * a + M[q + 6] * b + M[q + 10] * d + M[q + 14];
        v[k * 3] = (X * c - Z * s - o[0]) / f; const y = v[k * 3 + 1] = (Y - o[1]) / f; v[k * 3 + 2] = (X * s + Z * c - o[2]) / f; lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if (hi < yl(0) || lo > yl(LV - 1)) continue;
      for (let k = 0; k < LV; k++) { const y = yl(k); if (y < lo || y > hi) continue; const E = []; for (let i = 0; i < 3; i++) { const a = i * 3, b = ((i + 1) % 3) * 3; if ((v[a + 1] < y) !== (v[b + 1] < y)) { const w = (y - v[a + 1]) / (v[b + 1] - v[a + 1]); E.push((v[a] + (v[b] - v[a]) * w) * sc, (v[a + 2] + (v[b + 2] - v[a + 2]) * w) * sc); } } if (E.length < 4) continue;
        const m = Math.min(4000, Math.ceil(Math.max(Math.abs(E[2] - E[0]), Math.abs(E[3] - E[1])) * 1.5) + 1); for (let i = 0; i <= m; i++) { const X = Math.floor(E[0] + (E[2] - E[0]) * i / m), Z = Math.floor(E[1] + (E[3] - E[1]) * i / m); if (X >= 0 && Z >= 0 && X < FX && Z < FZ) lev[Z * FX + X] |= 1 << k; } } } }
    const D = new Float32Array(FX * FZ), W = new Float32Array(FX * FZ); for (let i = 0; i < D.length; i++) { D[i] = lev[i] ? 0 : 99; let b = lev[i], q = 0; while (b) { q += b & 1; b >>= 1; } W[i] = q / LV; }
    for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) { const i = z * FX + x; if (x) D[i] = Math.min(D[i], D[i - 1] + 1); if (z) { D[i] = Math.min(D[i], D[i - FX] + 1); if (x) D[i] = Math.min(D[i], D[i - FX - 1] + 1.4); if (x < FX - 1) D[i] = Math.min(D[i], D[i - FX + 1] + 1.4); } }
    for (let z = FZ - 1; z >= 0; z--) for (let x = FX - 1; x >= 0; x--) { const i = z * FX + x; if (x < FX - 1) D[i] = Math.min(D[i], D[i + 1] + 1); if (z < FZ - 1) { D[i] = Math.min(D[i], D[i + FX] + 1); if (x) D[i] = Math.min(D[i], D[i + FX - 1] + 1.4); if (x < FX - 1) D[i] = Math.min(D[i], D[i + FX + 1] + 1.4); } }
    let B = W; for (let pass = 0; pass < 2; pass++) for (const [st, ln, len, num] of [[1, FX, FX, FZ], [FX, 1, FZ, FX]]) { const R = new Float32Array(FX * FZ), r = 5; for (let l = 0; l < num; l++) { let a = 0; for (let k = 0; k < r && k < len; k++) a += B[l * ln + k * st]; for (let k = 0; k < len; k++) { if (k + r < len) a += B[l * ln + (k + r) * st]; if (k - r - 1 >= 0) a -= B[l * ln + (k - r - 1) * st]; R[l * ln + k * st] = a / (2 * r + 1); } } B = R; }
    const foot = new Uint8Array(FX * FZ); for (let i = 0; i < foot.length; i++) foot[i] = 255 * (1 - 0.5 * Math.exp(-Math.max(0, D[i] - 0.5) * e / 0.11)) * (1 - Math.min(0.42, B[i] * 3.2));
    const ids = []; for (let i = 0; i < A.length; i++) if (A[i] > 0.3) ids.push(i);
    const at = Int32Array.from(ids), nr = new Int8Array(at.length * 3); for (let k = 0; k < at.length; k++) { const i = at[k] * 3, l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l > 0.25 * A[at[k]]) for (let d = 0; d < 3; d++) nr[k * 3 + d] = Math.round(N[i + d] / l * 127); }
    return { at, nr, foot, top, FX, FZ };
  };
  const solve = (V, G) => {
    const { o, n, h, f, sun, sunE, floor, wallA, floorA, groundA, roof } = G, [nx, ny, nz] = n, NX = nx * 2, NY = ny * 2, NZ = nz * 2, top = V.top, vox = new Int32Array(NX * NY * NZ).fill(-1), { at, nr } = V, S = at.length;
    for (let k = 0; k < S; k++) vox[at[k]] = k; const fy = Math.round((floor - o[1]) / f);   // under the floor all is full
    const R = 128, SETS = 61, DD = [];   // each point has its own turn of the rays, and neighbours are then laid together: with one set for all, a door far off drew its own picture on the walls
    for (let q = 0; q < SETS; q++) { const D = [], u = (q * 0.618034) % 1, tl = Math.acos(1 - 2 * ((q + 0.5) / SETS)), az = u * 6.2832, sp = (q * 0.41421) % 1 * 6.2832, ct = Math.cos(tl), st = Math.sin(tl), ca = Math.cos(az), sa = Math.sin(az); for (let k = 0; k < R; k++) { const y = 1 - 2 * (k + 0.5) / R, r = Math.sqrt(1 - y * y), a = k * 2.399963 + sp, x0 = r * Math.cos(a), z0 = r * Math.sin(a), y1 = y * ct - x0 * st, x1 = y * st + x0 * ct; D.push([x1 * ca - z0 * sa, y1, x1 * sa + z0 * ca]); } DD.push(D); }
    const setOf = (p) => DD[((p * 2654435761) >>> 0) % SETS];
    const SKY = -1, OUT = -2, IN = -3, FLOOR = 1 << 28, hitP = [0, 0, 0];
    // walks from a point (in cubes) to the first full cube; gives its number, FLOOR + the floor's own cell, SKY or OUT (the ground outside)
    const walk = (x, y, z, dx, dy, dz) => { let X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ex = Math.abs(1 / dx), ey = Math.abs(1 / dy), ez = Math.abs(1 / dz); let tx = (sx > 0 ? X + 1 - x : x - X) * ex, ty = (sy > 0 ? Y + 1 - y : y - Y) * ey, tz = (sz > 0 ? Z + 1 - z : z - Z) * ez;
      for (;;) { if (tx < ty && tx < tz) { X += sx; tx += ex; if (X < 0 || X >= NX) { X -= sx; break; } } else if (ty < tz) { Y += sy; ty += ey; if (Y >= NY) return top[Z * NX + X] ? IN : SKY; if (Y < fy) { hitP[0] = X; hitP[2] = Z; return FLOOR; } } else { Z += sz; tz += ez; if (Z < 0 || Z >= NZ) { Z -= sz; break; } }
        const k = vox[(Z * NY + Y) * NX + X]; if (k >= 0) return k; }
      return top[Z * NX + X] ? IN : dy > 0.05 ? SKY : OUT; };
    const NP = nx * ny * nz, hit = new Int32Array(NP * R), good = new Uint8Array(NP);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (k * ny + j) * nx + i; if (j * 2 + 1 < fy) continue; let full = 0; for (let q = 0; q < 8; q++) if (vox[((k * 2 + (q >> 2)) * NY + j * 2 + ((q >> 1) & 1)) * NX + i * 2 + (q & 1)] >= 0) full++; if (full > 4) continue;
      let back = 0; const D = setOf(p); for (let r = 0; r < R; r++) { const d = D[r], q = walk(i * 2 + 1.001, j * 2 + 1.001, k * 2 + 1.001, d[0], d[1], d[2]); hit[p * R + r] = q === FLOOR ? FLOOR + hitP[2] * NX + hitP[0] : q; if (q >= 0 && q < FLOOR && nr[q * 3] * d[0] + nr[q * 3 + 1] * d[1] + nr[q * 3 + 2] * d[2] > 12 || q === IN) back++; }
      good[p] = back < R * 0.3 ? 1 : 0; }
    // what the sun throws on every full cube and on the floor
    const sunS = new Float32Array(S), sunF = new Float32Array(NX * NZ), up = sun[1] > 0.02; if (up) { const dx = sun[0], dy = sun[1], dz = sun[2];
      for (let k = 0; k < S; k++) { const g = at[k], X = g % NX, Y = Math.floor(g / NX) % NY, Z = Math.floor(g / NX / NY), a = nr[k * 3] / 127, b = nr[k * 3 + 1] / 127, c = nr[k * 3 + 2] / 127, l = a * dx + b * dy + c * dz; if (l <= 0.03) continue; const q = walk(X + 0.5 + a * 1.3, Y + 0.5 + b * 1.3, Z + 0.5 + c * 1.3, dx, dy, dz); if (q === SKY || q === OUT) sunS[k] = l * sunE; }
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const q = walk(x + 0.5, fy + 0.2, z + 0.5, dx, dy, dz); if (q === SKY || q === OUT) sunF[z * NX + x] = dy * sunE; } }
    const ground = groundA * (1 + (up ? sun[1] * sunE : 0)), sky6 = new Float32Array(NP * 6), bn6 = new Float32Array(NP * 6), W = 4 / R;
    const jr = Math.round((roof - o[1]) / h), spread = (F) => { // points inside walls take what their open neighbours have, so nothing dark leaks out of a wall
      let ok = good.slice(); for (let pass = 0; pass < 5; pass++) { const nx2 = ok.slice(); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (k * ny + j) * nx + i; if (ok[p]) continue; let c = 0; const a = [0, 0, 0, 0, 0, 0];
        for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const I = i + dx, J = j + dy, K = k + dz; if (I < 0 || J < 0 || K < 0 || I >= nx || J >= ny || K >= nz) continue; const g = (K * ny + J) * nx + I; if (!ok[g] || (j < jr) !== (J < jr)) continue; const w = 1 / (dx * dx + dy * dy + dz * dz) ** 2; c += w; for (let e = 0; e < 6; e++) a[e] += F[g * 6 + e] * w; }
        if (c) { for (let e = 0; e < 6; e++) F[p * 6 + e] = a[e] / c; nx2[p] = 1; } } ok = nx2; } };
    const tmp = new Float32Array(NP * 6), ways = [[1, nx, 0], [nx, ny, 1], [nx * ny, nz, 2]], calm = (F) => { for (let pass = 0; pass < 4; pass++) for (const [st, len, ax] of ways) { tmp.set(F);
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (k * ny + j) * nx + i; if (!good[p]) continue; const c = ax === 0 ? i : ax === 1 ? j : k, a = c > 0 && good[p - st] ? 1 : 0, b = c < len - 1 && good[p + st] ? 1 : 0, w = 1 / (2 + a + b); for (let e = 0; e < 6; e++) F[p * 6 + e] = (2 * tmp[p * 6 + e] + (a ? tmp[(p - st) * 6 + e] : 0) + (b ? tmp[(p + st) * 6 + e] : 0)) * w; } } };
    const outS = new Float32Array(S), outF = new Float32Array(NX * NZ), lit = (F, x, y, z, a, b, c) => { const i = Math.min(nx - 1, Math.max(0, x >> 1)), j = Math.min(ny - 1, Math.max(0, y >> 1)), k = Math.min(nz - 1, Math.max(0, z >> 1)), q = ((k * ny + j) * nx + i) * 6; return a * a * F[q + (a > 0 ? 0 : 1)] + b * b * F[q + (b > 0 ? 2 : 3)] + c * c * F[q + (c > 0 ? 4 : 5)]; };
    const add = (F, q, L, d) => { L *= W; d[0] > 0 ? (F[q] += L * d[0]) : (F[q + 1] -= L * d[0]); d[1] > 0 ? (F[q + 2] += L * d[1]) : (F[q + 3] -= L * d[1]); d[2] > 0 ? (F[q + 4] += L * d[2]) : (F[q + 5] -= L * d[2]); };
    for (let p = 0; p < NP; p++) if (good[p]) for (let r = 0, D = setOf(p); r < R; r++) if (hit[p * R + r] === SKY) add(sky6, p * 6, 1, D[r]); calm(sky6); spread(sky6);
    for (let turn = 0; turn < 5; turn++) {
      for (let k = 0; k < S; k++) { const g = at[k], X = g % NX, Y = Math.floor(g / NX) % NY, Z = Math.floor(g / NX / NY), a = nr[k * 3] / 127, b = nr[k * 3 + 1] / 127, c = nr[k * 3 + 2] / 127, x = Math.round(X + a * 2), y = Math.round(Y + b * 2), z = Math.round(Z + c * 2); outS[k] = wallA * (sunS[k] + (a || b || c ? lit(sky6, x, y, z, a, b, c) + lit(bn6, x, y, z, a, b, c) : 0.05)); }
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) outF[z * NX + x] = floorA * (sunF[z * NX + x] + lit(sky6, x, fy + 1, z, 0, 1, 0) + lit(bn6, x, fy + 1, z, 0, 1, 0));
      bn6.fill(0); for (let p = 0; p < NP; p++) if (good[p]) for (let r = 0, D = setOf(p); r < R; r++) { const q = hit[p * R + r]; if (q === SKY || q === IN) continue; add(bn6, p * 6, q === OUT ? ground : q >= FLOOR ? outF[q - FLOOR] : outS[q], D[r]); } calm(bn6); spread(bn6);
    }
    const T = new Float32Array(NP * 12), Q = NP * 4; for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = ((k * ny + j) * nx + i) * 6, q = ((j * nz) + k) * nx * 4 + i * 4;   // laid as x, z, y: three blocks up: the sky from the sides, thrown back from the sides, both from above and below
      T[q] = sky6[p]; T[q + 1] = sky6[p + 1]; T[q + 2] = sky6[p + 4]; T[q + 3] = sky6[p + 5]; T[Q + q] = bn6[p]; T[Q + q + 1] = bn6[p + 1]; T[Q + q + 2] = bn6[p + 4]; T[Q + q + 3] = bn6[p + 5]; T[2 * Q + q] = sky6[p + 2]; T[2 * Q + q + 1] = sky6[p + 3]; T[2 * Q + q + 2] = bn6[p + 2]; T[2 * Q + q + 3] = bn6[p + 3]; }
    return T;
  };
  // the light as half floats for the card (as three.js' DataUtils.toHalfFloat makes them, for 0 to 60), made here: on the page it stopped the picture
  const f1 = new Float32Array(1), b1 = new Uint32Array(f1.buffer), half = (T) => { const H = new Uint16Array(T.length); for (let i = 0; i < H.length; i++) { f1[0] = Math.min(T[i], 60); const b = b1[0], e = (b >> 23) - 112, m = b & 0x7fffff; H[i] = e > 0 ? (e << 10) | (m >> 13) : e < -10 ? 0 : (m | 0x800000) >> (14 - e); } return H; };
  onmessage = ({ data: m }) => {
    if (m.part) { if (!parts.has(m.id)) parts.set(m.id, []); parts.get(m.id).push(m.part); return; }
    const t0 = performance.now(); let V = m.V; if (!V) { V = cut(parts.get(m.id) || [], m.G); parts.delete(m.id); } const t1 = performance.now(), T = solve(V, m.G), H = half(T); postMessage({ id: m.id, T, H, V, fresh: !m.V, ms: [t1 - t0, performance.now() - t1] }, [T.buffer, H.buffer, ...new Set(Object.values(V).filter(ArrayBuffer.isView).map((a) => a.buffer))]);   // handed over, not copied
  };
}
// ------------------------------------------------------------------ the page's side
let worker = null, off = typeof Worker === 'undefined', timer = 0, ids = 0; const jobs = new Map(), queue = []; export const fieldStats = [];
const over = () => { worker?.terminate(); worker = null; };
function hire() { if (worker || off) return worker; try { worker = new Worker(URL.createObjectURL(new Blob([`(${solver.toString()})()`], { type: 'text/javascript' }))); } catch { off = true; return null; }
  worker.onerror = (e) => { console.warn('persepolis-site: no light field', e.message); off = true; over(); for (const f of jobs.values()) f(null); jobs.clear(); };
  worker.onmessage = ({ data: m }) => { const f = jobs.get(m.id); jobs.delete(m.id); fieldStats.push(m.ms); f?.(m); if (!jobs.size) { clearTimeout(timer); timer = setTimeout(() => { if (!jobs.size) over(); }, 20000); } }; return worker; }
const none = new Data3DTexture(new Uint8Array(4), 1, 1, 1); none.needsUpdate = true; const plain = new DataTexture(new Uint8Array([255]), 1, 1, RedFormat); plain.needsUpdate = true;
export const fieldUniforms = () => ({ lfT: { value: none }, lfF: { value: plain }, lfY: { value: 0 }, lfO: { value: new Vector3() }, lfN: { value: new Vector4(1, 1, 1, 1) }, lfK: { value: 0 }, lfE: { value: new Vector4(1, 0, 1, 0) }, lfW: { value: new Vector3(1, 0.86, 0.7) } });
// the field of the palace the visitor is in or next to: for what stands in many places with one material (people)
export const nowField = fieldUniforms();
// box: [x0, x1, y0, y1, z0, z1] terrace frame, metres; floor: its height; h: the grid's step; roof: the height of the ceiling (nothing is lent across it); eye: how light the room a visitor stands in shall look to an eye used to it (1: like the open air); warm: the colour of what the room throws back
export function lightField(u, { box, floor, roof = 1e3, h = 0.4, wallA = 0.6, floorA = 0.35, groundA = 0.5, eye = 0.68, most = 400, warm = [1.02, 0.9, 0.77] }) {
  const n = [Math.round((box[1] - box[0]) / h), Math.round((box[3] - box[2]) / h), Math.round((box[5] - box[4]) / h)], G = { o: [box[0], box[2], box[4]], n, h, f: h / 2, floor, roof, wallA, floorA, groundA, turn: TURN };
  // shows this field in the place's materials (a place may have several, one shown: the one the visitor is in or nearest to); away: how far off the visitor is
  const use = () => { u.lfO.value.set(box[0], box[2], box[4]); u.lfN.value.set(n[0], n[1], n[2], h); u.lfE.value.set(1, 0, 1, 0); u.lfW.value.set(...warm); u.lfT.value = tex || none; u.lfF.value = ftex || plain; u.lfY.value = floor; u.lfK.value = 0; };
  const away = (cam) => { const e = cam.matrixWorld.elements, X = e[12] * C - e[14] * S, Z = e[12] * S + e[14] * C; return Math.hypot(Math.max(box[0] - X, X - box[1], 0), Math.max(box[2] - e[13], e[13] - box[3], 0), Math.max(box[4] - Z, Z - box[5], 0)); };
  let V = null, tex = null, ftex = null, count = -1, since = 0, busy = false, scene = null; const last = new Vector3(), C = Math.cos(TURN), S = Math.sin(TURN);
  const send = (id, meshes) => { const step = () => { const w = hire(); if (!w) return; let room = 4e6; while (meshes.length && room > 0) { const [m, M] = meshes.pop(), a = m.position, p = a.array instanceof Float32Array && a.itemSize === 3 && !a.isInterleavedBufferAttribute ? a.array : Float32Array.from({ length: a.count * 3 }, (_, i) => (i % 3 ? i % 3 === 1 ? a.getY((i / 3) | 0) : a.getZ((i / 3) | 0) : a.getX(i / 3))); room -= p.byteLength; w.postMessage({ id, part: { p, x: m.index, M } }); }
    if (meshes.length) setTimeout(step, 16); else w.postMessage({ id, G }); }; step(); };
  // the light round a visitor's head, and the eye that gets used to it within a second or two: only for what this field lights
  let T = null, then = 0, near = false; const Q = n[0] * n[1] * n[2] * 4;
  const round = (X, Y, Z) => { const i = Math.floor((X - box[0]) / h), j = Math.floor((Y - box[2]) / h), k = Math.floor((Z - box[4]) / h); if (i < 3 || j < 0 || k < 3 || i >= n[0] - 3 || j >= n[1] || k >= n[2] - 3) return 0; let a = 0, c = 0;
    for (let q = -2; q <= 2; q += 2) for (let w = -2; w <= 2; w += 2) for (let v = 0; v < 2; v++) { const p = ((Math.min(n[1] - 1, j + v) * n[2] + k + q) * n[0] + i + w) * 4; let t = 0; for (let b = 0; b < 4; b++) t += T[p + b] + T[Q + p + b] + T[2 * Q + p + b] / 2; if (t > 0) { a += t; c += 6; } } return c ? Math.max(a / c, 1e-4) : 0; };
  // one who stands in the open before a shaded portico looks into it (a photographer sets his camera for it): the mean light (its logarithm) along three ways before the eyes, each as far as the first wall or column (what lies behind that does not count)
  let full = null; const before = (X, Y, Z, fx, fz) => { let sum = 0, c9 = 0; for (const t of [-0.28, 0, 0.28]) { const c = Math.cos(t), s = Math.sin(t), dx = fx * c - fz * s, dz = fx * s + fz * c; for (let d = h, q = 0; d <= 18 && q < 4; d += h * 0.7) { const x = X + dx * d, z = Z + dz * d, i = Math.floor((x - box[0]) / h), j = Math.floor((Y - box[2]) / h), k = Math.floor((z - box[4]) / h);
    if (i >= 0 && j >= 0 && k >= 0 && i < n[0] && j < n[1] && k < n[2] && full?.[(k * n[1] + j) * n[0] + i] > 2) break; if (d >= [5, 9, 13, 17.5][q]) { q++; c9++; const a = round(x, Y, z); if (a) sum += Math.min(0, Math.log(a)); } } } return c9 ? sum / c9 : 0; };
  // the visitor's own place counts half, what lies three and seven metres before the eyes the other half (in a doorway one looks into the hall)
  const see = (cam) => { const e = cam.matrixWorld.elements, X = e[12] * C - e[14] * S, Y = e[13], Z = e[12] * S + e[14] * C, l = Math.hypot(e[8], e[10]) || 1, fx = -(e[8] * C - e[10] * S) / l, fz = -(e[8] * S + e[10] * C) / l; let g = 1;
    if (T) { let sum = 0, w = 0; for (const [d, k] of [[0, 2], [3, 1], [7, 1]]) { const a = round(X + fx * d, Y, Z + fz * d); if (!a && !d) { sum = 3 * before(X, Y, Z, fx, fz); w = sum < -0.05 ? 3 : 0; break; } if (a) { sum += k * Math.log(a); w += k; } } if (w) { const a = Math.exp(sum / w); if (a < eye) g = Math.min(most, eye * (1 - a) / (a * (1 - eye))); } }
    const z = 1 + 1.8 * (1 - 1 / Math.sqrt(g));   // and a room fills the eye: its middle light is seen as light as sunlit things are outside
    near = X > box[0] && X < box[1] && Z > box[4] && Z < box[5];
    if (X > box[0] - 12 && X < box[1] + 12 && Z > box[4] - 12 && Z < box[5] + 12 && u.lfK.value) for (const q in nowField) nowField[q].value = u[q].value;
    const now = performance.now(), d = Math.min(1, (now - then) / 700); then = now; u.lfE.value.x *= (g / u.lfE.value.x) ** d; if (T) u.lfK.value = Math.min(1, u.lfK.value + d * 0.7); u.lfE.value.z += (z - u.lfE.value.z) * d; };
  // called each time the place is drawn: list() gives its meshes [[geometry, matrices]], num how many stand, dir the way to the sun
  const tick = (sc, num, list, dir, sunE) => {
    if (off || busy) return; const now = performance.now(); if (sc !== scene) { scene = sc; V = null; u.lfK.value = 0; T = null; count = -1; last.set(0, 0, 0); } if (num !== count) { count = num; since = now; V = null; return; }
    if (now - since < 1200 || (V && dir.dot(last) > 0.9988)) return; if (dir.y < 0.03 && V) return;
    busy = true; last.copy(dir); G.sun = [dir.x * C - dir.z * S, dir.y, dir.x * S + dir.z * C]; G.sunE = sunE; const id = ++ids, mine = sc, num0 = num; clearTimeout(timer);
    jobs.set(id, (m) => { busy = false; if (!m || mine !== scene) return; T = m.T; V = num0 === count ? m.V : null; if (V && (m.fresh || !full)) { full = new Uint8Array(n[0] * n[1] * n[2]); const NX = n[0] * 2, NY = n[1] * 2; for (const g of V.at) full[((Math.floor(g / NX / NY) >> 1) * n[1] + ((Math.floor(g / NX) % NY) >> 1)) * n[0] + ((g % NX) >> 1)]++; } if (V && (m.fresh || !ftex)) { ftex?.dispose(); ftex = new DataTexture(V.foot.slice(), V.FX, V.FZ, RedFormat, UnsignedByteType); ftex.minFilter = ftex.magFilter = LinearFilter; ftex.unpackAlignment = 1; ftex.needsUpdate = true; if (u.lfO.value.x === box[0] && u.lfO.value.z === box[4]) u.lfF.value = ftex; } { const old = tex; if (old) setTimeout(() => old.dispose(), 100); } tex = new Data3DTexture(m.H, n[0], n[2], n[1] * 3); tex.format = RGBAFormat; tex.type = HalfFloatType; tex.minFilter = tex.magFilter = LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; if (u.lfO.value.x === box[0] && u.lfO.value.z === box[4]) u.lfT.value = tex; });
    if (V) hire()?.postMessage({ id, V, G }, [...new Set(Object.values(V).filter(ArrayBuffer.isView).map((a) => a.buffer))]); else send(id, list());
  };
  if (globalThis.location && /debug/.test(location.search)) (globalThis.__lf ??= []).push({ box, get wait() { return near && performance.now() - then < 1500 && u.lfK.value < 1; } });   // for the test pictures: still to come
  return { tick, see, use, away };
}
// lightField(P, N): (the sky's light, light thrown back) there, 1 = the open sky on level ground; .z: 0 outside the box, 1 well inside
export const FIELD_GLSL = `
#ifndef PSS_FIELD
#define PSS_FIELD
  uniform highp sampler3D lfT; uniform vec3 lfO; uniform vec4 lfN; uniform float lfK; uniform vec4 lfE; uniform vec3 lfW; uniform sampler2D lfF; uniform float lfY;
  // light t as an eye used to this room sees it: the dark lifted, the open air as it is
  float fieldEye(float t) { return lfE.z * lfE.x / (1.0 + (lfE.x - 1.0) * min(t, 1.0)) * pow(clamp(t, 0.02, 1.0), -0.6 / lfE.x); }   // (the last factor: from the open air a shaded portico is dark, not black: the eye lifts it a little)
  // how much of the light is left at the feet of things: on the floor from the map of what stands there, on what rises from it a little darker low down
  float fieldFoot(vec3 P, vec3 N) {
    float h = P.y - lfY; if (h < -0.1 || h > 1.2) return 1.0; vec2 q = (vec2(P.x * ${Math.cos(TURN).toFixed(6)} - P.z * ${Math.sin(TURN).toFixed(6)}, P.x * ${Math.sin(TURN).toFixed(6)} + P.z * ${Math.cos(TURN).toFixed(6)}) - lfO.xz) / (lfN.xz * lfN.w);
    float up = smoothstep(0.5, 0.9, N.y) * (1.0 - smoothstep(0.08, 0.2, h)), side = 1.0 - (1.0 - smoothstep(0.3, 0.8, abs(N.y))) * (0.26 * exp(-max(h, 0.0) / 0.1) + 0.16 * exp(-max(h, 0.0) / 0.45)); return up > 0.0 ? mix(side, texture2D(lfF, q).r, up) : side; }
  vec3 fieldAt(vec3 P, vec3 N) {
    if (lfK <= 0.0) return vec3(0.0); vec3 q = vec3(P.x * ${Math.cos(TURN).toFixed(6)} - P.z * ${Math.sin(TURN).toFixed(6)}, P.y, P.x * ${Math.sin(TURN).toFixed(6)} + P.z * ${Math.cos(TURN).toFixed(6)}) - lfO, n = vec3(N.x * ${Math.cos(TURN).toFixed(6)} - N.z * ${Math.sin(TURN).toFixed(6)}, N.y, N.x * ${Math.sin(TURN).toFixed(6)} + N.z * ${Math.cos(TURN).toFixed(6)});
    vec3 g = q / lfN.w + n * 0.75, e = min(q / lfN.w, lfN.xyz - q / lfN.w); float k = clamp(min(e.x, min(e.y + 2.0, e.z)) * 0.5, 0.0, 1.0) * lfK; if (k <= 0.0) return vec3(0.0);
    vec2 s = g.xz / lfN.xz; float y = clamp(g.y, 0.5, lfN.y - 0.5), H = lfN.y * 3.0; vec4 a = texture(lfT, vec3(s, y / H)), b = texture(lfT, vec3(s, (y + lfN.y) / H)), c = texture(lfT, vec3(s, (y + 2.0 * lfN.y) / H)); vec3 w = n * n;
    vec4 v = vec4(n.x > 0.0 ? vec2(a.x, b.x) : vec2(a.y, b.y), n.z > 0.0 ? vec2(a.z, b.z) : vec2(a.w, b.w)); return vec3(w.x * v.xy + w.z * v.zw + w.y * (n.y > 0.0 ? c.xz : c.yw), k);
  }
#endif
`;
// after a material's own light (a person, a thing carried): the light of the room it is in, by day. k: how much
export const FIELD_LIT = `
  #if NUM_HEMI_LIGHTS > 0
  { vec3 fP = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, fN = normalize((vec4(normal, 0.0) * viewMatrix).xyz), fl = fieldAt(fP, fN); float t9 = max(fl.x + fl.y, 1e-3); vec3 up9 = hemisphereLights[0].skyColor;
    reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, material.diffuseColor * RECIPROCAL_PI * (up9 * fl.x + lfW * dot(up9, vec3(0.333)) * fl.y) * fieldEye(t9), fl.z * (1.0 - clamp(taNight, 0.0, 1.0))); }
  #endif`;
export const meta = {
  id: 'persepolis-site/light-field', name: { fa: 'روشنایی روز در درون کاخ‌ها', en: 'Daylight inside the palaces' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#contrast-by-size'],
};
