// The mountain's foot where the tombs are cut (part 9): the slope behind the terrace, the spur and the plain down to the unfinished tomb, from the elevation data (tomb-dem.js), fitted to what is measured:
// the terrace's eastern edge, the floors of the tombs and the platform before the northern one, the natural rock over each facade. Beds of pale limestone breaking off in low steps, scree and dry grass
// between them, bushes in the cracks, the visitors' trodden ways up. The site's own land (ground.js, 5 to 30 m apart) is laid under it by fitLand(). Round each tomb the mesh is finer and
// ends in a clean edge at the cut's walls (tomb-face.js takes their tops from here). As built: the same mountain without the modern paths, the way up from the terrace a beaten one (A, low).
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, Color, MathUtils, IcosahedronGeometry, MeshStandardMaterial } from 'three';
import { TDEM } from './tomb-dem.js';
import { quarterUp } from './south-levels.js';
import { landH, groundMaterial } from './ground.js';
import { terraceGroup, topH, inside } from './frame.js';
import { vn, rnd } from './tachara-geo.js';
import { TOMB, PLAT, BUILD, PATHS, toTomb, fromTomb, cut, REG } from './tomb-plan.js';
import { ROCK } from './tomb-stone.js';
import { aroundSoil } from './around-soil.js';
import { inFort, topY } from './east-fort-ground.js';
import { faceAt } from './east-fort-plan.js';
import { CI, cisternY, nearCistern } from './cistern.js';
import { whole } from './slices.js';

const ss = MathUtils.smoothstep, mix = MathUtils.lerp;
const D8 = (() => { const b = atob(TDEM.b64), a = new Float32Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
const atD = (a, b) => D8[(b < 0 ? 0 : b > TDEM.nz - 1 ? TDEM.nz - 1 : b) * TDEM.nx + (a < 0 ? 0 : a > TDEM.nx - 1 ? TDEM.nx - 1 : a)], rowD = (i, b, f) => cr(atD(i - 1, b), atD(i, b), atD(i + 1, b), atD(i + 2, b), f);
const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
// the data's height in the scene (y): the terrace's level ties it in the north, the plain's in the south (the real plain falls 9 m on the way, the model's is level)
function demY(x, z) {
  const gx = Math.min(Math.max((x - TDEM.x0) / TDEM.d, 0), TDEM.nx - 1.001), gz = Math.min(Math.max((z - TDEM.z0) / TDEM.d, 0), TDEM.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), f = gx - i;
  return cr(rowD(i, j - 1, f), rowD(i, j, f), rowD(i, j + 1, f), rowD(i, j + 2, f), gz - j) - mix(36, 27, ss(z, 350, 650));
}
// the rock's natural surface over and beside each tomb, height over its portico's floor
// the slab over the carved register stands higher than the rock beside it, a metre thick (photographs)
const slab = (u, w) => 1.05 * (1 - ss(Math.abs(u), 5.7, 6.5)) * ss(w, -7, -1) * (1 - ss(w, 3, 6));
const OVER = {
  N: (u, w) => (w > 0 ? 17.3 - 0.55 * Math.min(w, 35) - 0.85 * Math.max(0, w - 35) : 17.3 - w * 0.1) + u * 0.045 + 1.6 * ss(u, 6, 16) * ss(w, 6, 20) - 1.5 * ss(-u, 9, 22) + slab(u, w),
  S: (u, w) => (w > 0 ? 17.0 - 0.45 * Math.min(w, 18) - 0.62 * Math.max(0, w - 18) : 17.0 - w * 0.22) - 0.03 * u + 1.2 * ss(-u, 8, 20) * ss(w, 2, 14) + slab(u, w),
  U: (u, w) => { const k = 8.8, hill = 7.0 * Math.exp(-((u * u) / 620 + (w + 5) * (w + 5) / (w < -5 ? 420 : 210))); return k - 1.4 + hill + Math.max(0, u - 3) * 0.42 * ss(w, 42, 4); },
};
const REACH = { N: [38, 78], S: [34, 70], U: [24, 52] }, MID = { N: [0, 16], S: [0, 12], U: [2, 6] };
const seg = (px, pz, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
// how far (x, z) lies from the nearest way, in its half-widths
const BOX = PATHS.map((q) => { const X = q.p.map((p) => p[0]), Z = q.p.map((p) => p[1]); return [Math.min(...X) - 6, Math.max(...X) + 6, Math.min(...Z) - 6, Math.max(...Z) + 6]; });
export function onPath(x, z) { let d = 9; PATHS.forEach((q, k) => { const b = BOX[k]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) return; for (let i = 1; i < q.p.length; i++) d = Math.min(d, seg(x, z, q.p[i - 1], q.p[i]) / (q.w * 0.5)); }); return d; }
const rect = (B, x, z) => { const c = Math.cos(B.turn), s = Math.sin(B.turn), a = x - B.at[0], b = z - B.at[1], u = a * c - b * s, v = a * s + b * c; return Math.max(B.box[0] - u, u - B.box[1], B.box[2] - v, v - B.box[3]); };
export const platX = (x, z) => x - PLAT.lean * (z - PLAT.z);        // the platform's walls lean with the satellite's lines
// how much this map holds at (x, z): 1 inside, dying out toward the site's own land
export function share(x, z) {
  const n = ss(z, 18, 62), e = 1 - ss(x, 478, 540), s = 1 - ss(z, 872, 918), w = z < 350 ? 1 : ss(x, mix(212, -38, ss(z, 520, 620)), mix(262, 18, ss(z, 520, 620)));
  return n * e * s * w;
}
// the smooth land, before its ledges
function lay(x, z, C = false) {
  let y = demY(x, z); const plain = landH(x, z, C), kP = ss(z, 330, 520) * (1 - ss(x, 300, 380));
  if (kP > 0) { const up = y + 11.7, k = Math.max(0, up - 2.2); y = mix(y, plain + k * k / (k + 2.5), kP); }   // on the plain the data's noise is dropped, what rises over it kept
  if (z < 420) { const edge = topH(Math.min(x, 285), Math.min(z, 340)), t = (1 - ss(z, 344, 420)) * (C ? ss(x, 256, 276) : 1); y = mix(y, Math.max(y, edge - 0.1 + 0.05 * Math.max(0, x - 272)), t); y = mix(y, edge + 0.03, t * (1 - ss(x, 271, 288))); }   // the terrace's own ground runs out into the slope
  if (C && x < 276 && z > 345) y = mix(y, plain, (1 - ss(x, 248, 276)) * ss(z, 345, 353) * (1 - ss(z, 505, 580)));   // as built the ground before the drains' mouth lies as low as the plain: the yard there is modern fill (drain-mouth.js), which ends by z 505; the hill south of it is natural
  for (const id of ['N', 'S', 'U']) { const [u, w] = toTomb(id, x, z), [mu, mw] = MID[id], d = Math.hypot(u - mu, w - mw); if (d > REACH[id][1]) continue; y = mix(TOMB[id].y0 + OVER[id](u, w), y, ss(d, ...REACH[id])); }
  // level ground: the platform and its foot, the two buildings' floors
  { const X = platX(x, z), dz = Math.max(118 - z, z - 158), on = 1 - ss(Math.max(PLAT.walls[3][0] + 1 - X, x - PLAT.east, dz + 4), 0, 10); y = mix(y, PLAT.walls[3][3] - 0.45, on); const west = (1 - ss(X, PLAT.walls[3][0] + 1.4, PLAT.walls[3][0] + 3)) * ss(X, 280, 292) * (1 - ss(dz, 0, 14)); y = mix(y, PLAT.foot + (X - 296.9) * 0.12, west); }
  { const [u, w] = toTomb('N', x, z), on = (1 - ss(Math.abs(u), 10.6, 13.5)) * ss(w, 33, 36.5) * ss(platX(x, z), PLAT.walls[3][0] + 2, PLAT.walls[3][0] + 4) * (1 - ss(w, 60, 62)); y = mix(y, PLAT.walls[3][3] - 0.45, on); }   // the court's mouth opens on the platform
  { const d = rect(BUILD.S, x, z); if (d < 15) y = mix(BUILD.S.y - 0.34, y, ss(d, 0.6, x < 402 ? 15 : 7)); }
  return y;
}
// bare rock (1) or earth and scree (0)
const bare = (x, z) => ss(0.62 * vn(x * 0.035, z * 0.035, 3.3) + 0.38 * vn(x * 0.13, z * 0.13, 7.1) + 0.16 * ss(x, 330, 420), 0.4, 0.56);
// by the cuts' edges the rock was trimmed: its ledges flatten out there
const calm = (x, z) => { let c = 1; for (const id of ['N', 'S']) { const [u, w] = toTomb(id, x, z); if (w < -6 || w > 44 || Math.abs(u) > 20) continue; const e = cut(id, Math.max(w, 2.4)), d = Math.max(e[0] - u, u - e[1], 2.4 - w); c = Math.min(c, 0.3 + 0.7 * ss(d, 0.5, 4.5)); } return c; };
// how much (x, z) belongs to that spur: round the pit, not over the carved face itself nor at the pit's mouth
const spurAt = (x, z) => { const [u, w] = toTomb('U', x, z), d = Math.hypot(u, (w - 8) * 0.85); if (d > 34) return 0; const c = pit(Math.max(-1, Math.min(27, w))), e = w > 27 ? w - 27 + 3 : Math.max(c[0] - u, u - c[1], -1.2 - w); return (1 - ss(d, 20, 34)) * ss(e, -0.4, 1.6); };
const HOUSE_Y = -11.0, rect2 = (x, z) => Math.hypot(Math.max(88.5 - x, x - 156, 0), Math.max(609.5 - z, z - 674.5, 0));
export function groundAt(x, z, C = false) {
  let y = lay(x, z, C); const k = share(x, z); if (k <= 0) return landH(x, z, C);
  const p = onPath(x, z), free = ss(p, 1.1, 3.4), X = platX(x, z), yard = Math.min(ss(rect(BUILD.S, x, z), 0, 4), X > 292 && x < 326 && z > 112 && z < 164 ? 0.12 : 1), spur = spurAt(x, z), hi = Math.max(ss(y, -8, 2), spur) * free * yard * calm(x, z);
  if (hi > 0.01) {
    const b = Math.max(bare(x, z), spur * 0.85) * hi, warp = 2.4 * vn(x * 0.05, z * 0.05, 1.1) + 0.7 * vn(x * 0.21, z * 0.21, 4.4);
    // the beds: treads that lie back, risers that break off, each run its own length
    const q = (y + warp * 1.5) / 1.75, f = q - Math.floor(q), amt = 0.35 + 0.65 * vn(x * 0.09, z * 0.09, Math.floor(q) * 3.1); y += b * amt * 1.55 * (ss(f, 0.34, 0.66) - f);
    y += b * (0.55 * (vn(x * 0.45, z * 0.45, 2.2) - 0.5) + 0.34 * (vn(x * 1.05, z * 1.05, 5.9) - 0.5)) + (1 - b) * hi * 0.22 * (vn(x * 0.4, z * 0.4, 8.8) - 0.5);
  }
  // on the unfinished tomb's low spur: knobs and gullies of broken rock, spoil from the cutting heaped on both sides of the pit
  if (spur > 0.01) y += spur * free * (1.1 * (vn(x * 0.16, z * 0.16, 4.7) - 0.5) + 0.75 * Math.max(0, vn(x * 0.33, z * 0.33, 8.1) - 0.45) + 0.3 * (vn(x * 0.9, z * 0.9, 2.6) - 0.5));
  if (C && x > 78 && x < 172 && z > 596 && z < 686) y = mix(HOUSE_Y, y, ss(rect2(x, z), 1.6, 9));   // as built the double-walled house stood on ground cut level (A): today its south-eastern corner lies under what has washed down the slope
  if (C) y += quarterUp(x, z);
  y -= (1 - ss(p, 0.5, 1.7)) * 0.05;                                   // the ways, trodden in
  return mix(landH(x, z, C), y, k);
}
// ------------------------------------------------------------------ the site's own land goes under this one
export const fitLand = whole(function* fitLand(land, front, C = false) {
  for (const o of all(land)) { const p = o.geometry?.attributes?.position; if (!p || o.isInstancedMesh || o.userData.fitT) continue; o.userData.fitT = true; const turned = o.parent?.name === 'near-land' || o.parent?.name === 'mountain-face', co = Math.cos(Math.PI * 21 / 180), S = Math.sin(Math.PI * 21 / 180); let n = 0;
    for (let i = 0; i < p.count; i++) { if ((i & 1023) === 1023) yield; let x = p.getX(i), z = p.getZ(i); if (!turned) { const a = x * co - z * S; z = x * S + z * co; x = a; } if (z < 14 || z > 920 || x < -40 || x > 542) continue;
      const k = share(x, z), E = x > 262 || z > 350; if (k <= 0 || !E || (z < 347 && inside(x, z) && x < 262)) continue; const y = p.getY(i), t = groundAt(x, z, C), low = 1.2 + 5 * ss(k, 0.02, 0.4); let q = t - low * Math.min(1, k * 14);
      // and well under the floors where the tombs are cut
      for (const id of ['N', 'S', 'U']) { const [u, w] = toTomb(id, x, z), m = COLLAR[id], far = turned ? 0 : 22; if (Math.abs(u) < 25 + far && w > -20 - far && w < (m.end ?? 27) + 14 + far) q = Math.min(q, TOMB[id].y0 + (id === 'U' ? 4.5 : TOMB[id].court - 4)); } p.setY(i, Math.min(y, q)); n++; }
    if (n) { p.needsUpdate = true; o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); yield; } }
  // the terrace's rough top east of the palaces
  for (const o of all(front)) { const p = o.geometry?.attributes?.position; if (!p || o.userData.fitT) continue; o.userData.fitT = true; let n = 0;
    for (let i = 0; i < p.count; i++) { if ((i & 2047) === 2047) yield; const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (x < 270.4 || z < 40 || z > 346 || y < -19) continue; const t = groundAt(x, z, C) - 0.5 - 0.9 * ss(x, 270.4, 276); if (y > t) { p.setY(i, t); n++; } }
    if (n) { p.needsUpdate = true; o.geometry.computeBoundingSphere(); yield; } }
});
const all = (o) => { const L = []; o?.traverse((m) => L.push(m)); return L; };
// ------------------------------------------------------------------ the mesh
class Land {
  constructor(C) { this.C = C; this.p = []; this.c = []; this.a = []; this.n = []; this.i = []; }
  // a patch: f(a, b) -> terrace x, z over a grid; normals from the height itself, so patches meet without a seam
  patch(f, na, nb, dy = null) {
    const b0 = this.p.length / 3, e = 0.45; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const [x, z] = f(i / na, j / nb), y = groundAt(x, z, this.C) + (dy ? dy(i / na, j / nb, x, z) : 0), nx = groundAt(x - e, z, this.C) - groundAt(x + e, z, this.C), nz = groundAt(x, z - e, this.C) - groundAt(x, z + e, this.C), l = Math.hypot(nx, 2 * e, nz);
      this.p.push(x, y, z); this.n.push(nx / l, 2 * e / l, nz / l); const m = 0.86 + 0.22 * vn(x * 0.06, z * 0.06, 9), w = vn(x * 0.03, z * 0.03, 5); this.c.push(0.335 * m + 0.02 * w, 0.272 * m, 0.2 * m); this.a.push(this.C ? 0 : 1 - ss(onPath(x, z), 0.7, 1.5), Math.max(bare(x, z) * ss(y, -9, 1), 0.85 * spurAt(x, z) * ss(vn(x * 0.21, z * 0.21, 3.3), 0.25, 0.5)), ss(share(x, z), 0.05, 0.75)); }
    const p = (k) => [this.p[k * 3], this.p[k * 3 + 2]]; const A = p(b0), B = p(b0 + na), D = p(b0 + (na + 1) * nb), up = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0;
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = b0 + j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; if (up) this.i.push(a, b, d, a, d, c); else this.i.push(a, d, b, a, c, d); }
  }
  build() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.setAttribute('aP', new Float32BufferAttribute(this.a, 3)); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
// under the eastern fortification's own ground (east-fort-ground.js): well below its flat tops, and below the houses' floor where the curtains stand back
const under = (x, z, C) => { const g = groundAt(x, z, C), f = Math.max(faceAt(z, C), faceAt(z - 2.8, C), faceAt(z + 2.8, C)); return z > 205 && z < 318 && x < f + 1.9 ? -3.4 - g : Math.min(0, topY(x, z, g) - g - 0.9 * (1 - ss(x, 283, 287))); };
const underC = (x, z, C) => { const g = groundAt(x, z, C); return nearCistern(x, z) < 5.2 ? -14 : cisternY(x, z, g) - g - 0.7; };
export const COLLAR = { N: { u: [-28, 28], w: [-26, 62], end: 37 }, S: { u: [-26, 26], w: [-24, 47], end: 28.5 }, U: { u: [-22, 24], w: [-22, 36] } };
const inCollar = (x, z, m = 0) => { for (const id of ['N', 'S', 'U']) { const [u, w] = toTomb(id, x, z), k = COLLAR[id]; if (u > k.u[0] + m && u < k.u[1] - m && w > k.w[0] + m && w < k.w[1] - m) return true; } return false; };
// the edge of the unfinished tomb's quarry: [left, right] of the middle at w (tomb-quarry.js builds what is inside)
export const pit = (w) => [-(6.2 + 0.1 * w + 1.2 * ss(w, 6, 12)), 6.4 + 0.12 * w];
// is (x, z) over a tomb's cut (its sides m wider), where the slope's height is only a thought?
export const overCut = (x, z, m = 0.7) => { for (const i of ['N', 'S']) { const [u, w] = toTomb(i, x, z); if (w > 1.6 && w < COLLAR[i].end + 1) { const c = cut(i, w); if (u > c[0] - m && u < c[1] + m) return true; } else if (w > -2.5 && w <= 1.6 && Math.abs(u) < 11) return true; } const [u, w] = toTomb('U', x, z); if (w > -1.5 && w < 28) { const c = pit(w); if (u > c[0] - m && u < c[1] + m) return true; } return false; };
export const tombLand = whole(function* tombLand(era = 'today') {
  const C = era === 'complete', site = terraceGroup('tomb-land'), L = new Land(C), S = 2.7;
  // the slope in strips, leaving out what the finer meshes round the tombs cover
  const strip = function* (x0, x1, z0, z1, s) { const nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, sk = (i, j) => inCollar(x0 + (i + 0.5) * dx, z0 + (j + 0.5) * dz, s * 1.1);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx;) { if (!i && j % 8 === 7) yield; if (sk(i, j)) { i++; continue; } let e = i; while (e < nx && !sk(e, j) && e - i < 16) e++; const n = e - i; L.patch((a, b) => [x0 + (i + a * n) * dx, z0 + (j + b) * dz], n, 1, (a, b, x, z) => (inCollar(x, z, 0.2) ? -0.5 : inFort(x, z) ? under(x, z, C) : nearCistern(x, z) < CI.r ? underC(x, z, C) : 0)); i = e; } };
  yield;
  yield* strip(270.6, 470, 18, 349, S); yield* strip(205, 470, 349, 560, 3.4); yield* strip(470, 541, 18, 560, 6); yield* strip(-40, 200, 560, 920, 5); yield* strip(200, 541, 560, 920, 8);
  // round the tombs: behind and over the facade, left and right of the cut, before it
  for (const id of ['N', 'S']) { const k = COLLAR[id], P = (u, w) => { const q = fromTomb(id, u, 0, w); return [q[0], q[2]]; }, F = REG.out + 0.05, n = 0.85, [u0, u1] = k.u, [w0, w1] = k.w, nw = Math.ceil((k.end - F) / n), T = (s) => (a, b) => { const w = mix(F, k.end, b), c = cut(id, w)[s < 0 ? 0 : 1]; return s < 0 ? P(mix(u0, c, a), w) : P(mix(c, u1, a), w); };
    const cw = cut(id, F), ce = cut(id, k.end); L.patch((a, b) => P(mix(u0, cw[0], a), mix(w0, F, b)), 20, 32); L.patch((a, b) => P(mix(cw[0], cw[1], a), mix(w0, F, b)), 26, 34); L.patch((a, b) => P(mix(cw[1], u1, a), mix(w0, F, b)), 20, 32);
    yield; L.patch(T(-1), 20, nw); L.patch(T(1), 20, nw); const nf = Math.ceil((w1 - k.end) / 1.0); L.patch((a, b) => P(mix(u0, ce[0], a), mix(k.end, w1, b)), 18, nf); L.patch((a, b) => P(mix(ce[0], ce[1], a), mix(k.end, w1, b)), 22, nf); L.patch((a, b) => P(mix(ce[1], u1, a), mix(k.end, w1, b)), 18, nf); yield; }
  yield;
  { const id = 'U', k = COLLAR.U, P = (u, w) => { const q = fromTomb(id, u, 0, w); return [q[0], q[2]]; }, F = -1.0, E = 27, [u0, u1] = k.u, [w0, w1] = k.w, c0 = pit(F), ce = pit(E); L.patch((a, b) => P(mix(u0, c0[0], a), mix(w0, F, b)), 26, 34); L.patch((a, b) => P(mix(c0[0], c0[1], a), mix(w0, F, b)), 20, 34); L.patch((a, b) => P(mix(c0[1], u1, a), mix(w0, F, b)), 28, 34);
    for (const s of [0, 1]) L.patch((a, b) => { const w = mix(F, E, b), c = pit(w)[s]; return s ? P(mix(c, u1, a), w) : P(mix(u0, c, a), w); }, 28, 40); L.patch((a, b) => P(mix(u0, ce[0], a), mix(E, w1, b)), 26, 14); L.patch((a, b) => P(mix(ce[0], ce[1], a), mix(E, w1, b)), 26, 14); L.patch((a, b) => P(mix(ce[1], u1, a), mix(E, w1, b)), 26, 14); }
  yield;
  boulders(L, C);
  yield;
  const mat = C ? landMaterial(C) : aroundSoil(landMaterial(C), true), m = new Mesh(L.build(), mat); m.name = 'tomb-slope'; m.receiveShadow = false; ROCK.N.hook(m); site.add(m); site.userData.ground = m;
  yield;
  site.add(bushes(C)); return site;
});
// the site's soil and rock (ground.js) with what one sees standing on it: blocks parted by dark cracks, lichen, straw-yellow grass in the earth between, the ways pale and trodden
function landMaterial(C) {
  const m = groundMaterial('soil', C), prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.side = 0;
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aP; varying vec3 vP2;').replace('#include <project_vertex>', 'vP2 = aP;\n#include <project_vertex>');
    const a = sh.fragmentShader.replace('void main() {', `varying vec3 vP2;
      // the distance to the nearest joint of a pattern of blocks (cells of about 1), and the block's own number
      vec2 blocks(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(h2(i + g), h2(i + g + 7.7)); float d = length(g + o * 0.9 - f); if (d < a) { b = a; a = d; id = h2(i + g + 3.3); } else if (d < b) b = d; } return vec2(b - a, id); }
      void main() {`)
      .replace('diffuseColor.rgb = col;', `
      { float upK = clamp(Ng.y, 0.0, 1.0), nearK = 1.0 - smoothstep(0.012, 0.07, fw), rockP = clamp(vP2.y * 1.25 - 0.12 + smoothstep(0.12, 0.4, 1.0 - upK), 0.0, 1.0) * (1.0 - vP2.x);
        vec4 n1 = texture2D(nTex, tp * 0.19 + 0.2), n2 = mix(texture2D(nTex, tp * mat2(0.8, 0.6, -0.6, 0.8) * 0.83 + 0.5), vec4(0.5), smoothstep(0.02, 0.1, fw)), n3 = texture2D(nTex, tp * 3.7 + 0.1); n1 = mix(n1, texture2D(nTex, tp * mat2(0.91, 0.41, -0.41, 0.91) * 0.0173 + 0.4), smoothstep(0.03, 0.25, fw));
        vec4 w4 = textureLod(nTex, tp * mat2(0.77, 0.64, -0.64, 0.77) * 0.041 + 0.1, 1.7), w5 = texture2D(nTex, tp * mat2(0.64, -0.77, 0.77, 0.64) * 0.0113 + 0.6);
        // stone: pale grey buff, warmer where it broke lately, grey where it has long lain open
        vec3 st = mix(vec3(0.545, 0.455, 0.34), vec3(0.475, 0.41, 0.33), smoothstep(0.35, 0.65, n1.r * 0.6 + a.g * 0.4)); st = mix(st, vec3(0.5, 0.39, 0.27), 0.5 * smoothstep(0.58, 0.75, n1.b * 0.7 + n2.r * 0.3)); st *= 0.8 + 0.4 * n2.g; st *= 1.0 + (n3.r - 0.5) * 0.35 * nearK;
        st *= mix(0.62, 1.0, smoothstep(0.35, 0.8, upK));   // the risers weathered dark
        // blocks and slabs, longer along the slope: broken joints with shade in them, each block its own tone and lie
        vec2 tilt = vec2(0.0);
        if (fw < 0.5) { vec2 wp = w4.rg - 0.5, bp = tp * mat2(0.86, 0.5, -0.5, 0.86) + wp * 4.0 + (n2.rg - 0.5) * 0.5; vec2 b1 = blocks(bp * vec2(0.24, 0.47)), b2 = blocks(bp * vec2(0.9, 1.5) + 4.0); float open1 = smoothstep(0.46, 0.58, w4.b), f1 = 1.0 - smoothstep(0.06, 0.5, fw), f2 = 1.0 - smoothstep(0.025, 0.16, fw);
          float j1 = (1.0 - smoothstep(0.01, 0.05 + 0.1 * open1 + fw * 0.3, b1.x)) * open1 * f1, j2 = (1.0 - smoothstep(0.01, 0.07 + fw, b2.x)) * smoothstep(0.42, 0.56, w4.a) * f2;
          st *= 0.8 + 0.4 * b1.y; st *= 1.0 + (fract(b2.y * 7.3) - 0.5) * 0.22 * f2; st *= 1.0 - 0.52 * j1 - 0.45 * j2;
          tilt = (vec2(fract(b1.y * 57.3), fract(b1.y * 91.7)) - 0.5) * 0.75 * f1 + (vec2(fract(b2.y * 37.3), fract(b2.y * 71.7)) - 0.5) * 0.4 * f2; tilt *= rockP; }
        st = mix(st, st * 0.55, 0.6 * smoothstep(0.62, 0.8, n2.b * 0.5 + n3.g * 0.5) * nearK);
        // earth: reddish buff, small stones, straw-coloured grass
        vec2 b9; float g9; vec3 so = ggEarth(tp, fw, 0.25 + 0.45 * lw.g, 0.62, 0.15, b9, g9); gBump = b9 * (1.0 - rockP); so = mix(so, st, 0.75 * smoothstep(0.66, 0.72, n3.a) * nearK);
        vec3 path = vec3(0.56, 0.475, 0.375) * (0.9 + 0.2 * n2.r) * mix(1.0, g9, 0.6);
        vec3 gc = mix(mix(so, st, rockP), path, vP2.x * 0.85); col = mix(gc, col, max(smoothstep(60.0, 400.0, dist) * 0.3, 1.0 - vP2.z));
        rockK *= 1.0 - 0.8 * (1.0 - smoothstep(20.0, 160.0, dist)); rockNw = normalize(mix(Ng + vec3(n2.r - 0.5, 0.0, n2.b - 0.5) * 0.35 * nearK + vec3(tilt.x, 0.0, tilt.y), rockNw, rockK)); rockK = max(rockK, 0.95 * (1.0 - smoothstep(0.1, 0.6, fw))); }
      diffuseColor.rgb = col;`); if (!a.includes('vec2 blocks')) throw new Error('tomb-land: the ground shader has changed its shape'); sh.fragmentShader = a; };
  m.customProgramCacheKey = () => ck.call(m) + '-tombland'; return m;
}
// slabs and boulders that have broken off the beds and lie about on the slope: each a rough block, half sunk, thicker ones where the rock is bare
function boulders(L, C) {
  const r = rnd(7.9); let n = 0, tries = 0; while (n < 700 && tries++ < 8000) { const k = r(), id = k < 0.36 ? 'N' : k < 0.56 ? 'S' : k < 0.68 ? 'U' : null, q = id === 'U' ? fromTomb('U', (r() - 0.5) * 46, 0, -16 + r() * 46) : id ? fromTomb(id, (r() - 0.5) * 64, 0, -26 + r() * 84) : [285 + r() * 180, 0, 40 + r() * 480], x = q[0], z = q[2]; if (onPath(x, z) < 2.4 || rect(BUILD.S, x, z) < 2.5 || (platX(x, z) > 290 && x < 327 && z > 110 && z < 166) || (id === 'U' ? spurAt(x, z) < 0.5 : bare(x, z) < 0.25 + 0.4 * r())) continue;
    const s = (0.45 + 1.5 * r() ** 2.4) * (id === 'U' ? 0.6 : 1), a = r() * 6.3; let hole = false; for (const i of ['N', 'S']) { const [u, w] = toTomb(i, x, z); if (w > -2.4 && w < COLLAR[i].end + 3) { const c = cut(i, Math.max(w, 2.4)); if (u > c[0] - 1.6 * s - 0.6 && u < c[1] + 1.6 * s + 0.6) hole = true; } } if (hole) continue; n++;
    const y0 = groundAt(x, z, C), hx = s * (0.8 + 0.6 * r()), hz = s * (0.6 + 0.4 * r()), hy = s * (0.35 + 0.35 * r()), ca = Math.cos(a), sa = Math.sin(a), tl = (r() - 0.5) * 0.5, b0 = L.p.length / 3, N = 8, rows = [[-1, 0.92], [0.35, 1.0], [0.85, 0.82], [1, 0.42]], P = [];
    for (const [h, f] of rows) for (let i = 0; i <= N; i++) { const t = i % N / N * Math.PI * 2, sq = 1 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) ** 0.75, j = 0.82 + 0.36 * vn(i % N * 1.7 + n, h * 2, 3), X = Math.cos(t) * hx * sq * f * j, Z = Math.sin(t) * hz * sq * f * j, Y = h * hy + X * tl + 0.12 * s * (vn(i % N * 2.3, h * 3 + n, 1) - 0.5); P.push([x + X * ca + Z * sa, y0 + Y - 0.12 * s, z - X * sa + Z * ca]); }
    P.push([x, y0 + hy * 1.02 - 0.12 * s, z]); const add = (A, B, D) => { const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...m) || 1, i0 = L.p.length / 3, up = m[1] >= -1e-6 || true; void up; for (const V of [A, B, D]) { L.p.push(...V); L.n.push(m[0] / l, m[1] / l, m[2] / l); const t = 0.9 + 0.2 * vn(V[0], V[1], V[2]); L.c.push(0.335 * t, 0.272 * t, 0.2 * t); L.a.push(0, 1, 1); } L.i.push(i0, i0 + 1, i0 + 2); };
    for (let q9 = 0; q9 < rows.length - 1; q9++) for (let i = 0; i < N; i++) { const A = P[q9 * (N + 1) + i], B = P[q9 * (N + 1) + i + 1], D = P[(q9 + 1) * (N + 1) + i], E = P[(q9 + 1) * (N + 1) + i + 1]; add(A, D, B); add(B, D, E); } for (let i = 0; i < N; i++) add(P[3 * (N + 1) + i], P[P.length - 1], P[3 * (N + 1) + i + 1]); void b0; }
}
// low thorn cushions and dry tufts in the cracks and on the scree (photographs of the slope)
function bushes(C) {
  const r = rnd(C ? 5.9 : 5.3), g = new IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.7 + 0.55 * vn(x * 2.6 + 3, y * 2.6, z * 2.6); p.setXYZ(i, x * k, Math.max(-0.25, y * k * 0.72), z * k); } g.computeVertexNormals();
  const L = [], add = (x, z, s, t) => L.push([x, groundAt(x, z, C), z, s, t]); let n = 0;
  while (L.length < 1700 && n++ < 9000) { const near = r() < 0.45, id = near ? (r() < 0.55 ? 'N' : 'S') : null, q = near ? fromTomb(id, (r() - 0.5) * 60, 0, -24 + r() * 80) : [274 + r() * 180, 0, 30 + r() * 480], x = q[0], z = q[2]; if (onPath(x, z) < 1.7 || rect(BUILD.S, x, z) < 1.2 || (platX(x, z) > 293 && x < 326 && z > 113 && z < 163) || (x < 292 && r() < 0.6) || inFort(x, z) || nearCistern(x, z) < CI.r) continue; let hole = false; for (const i of ['N', 'S']) { const [u, w] = toTomb(i, x, z); if (w > 1.6 && w < COLLAR[i].end + 1) { const c = cut(i, w); if (u > c[0] - 0.7 && u < c[1] + 0.7) hole = true; } } if (hole || vn(x * 0.08, z * 0.08, 6) < 0.4) continue; add(x, z, 0.12 + r() * r() * 0.42, r()); }
  for (let k = 0; k < 260; k++) { const [x, , z] = fromTomb('U', (r() - 0.5) * 70, 0, -30 + r() * 80), [u, w] = toTomb('U', x, z), c = pit(w); if (w > 1.5 && w < 28 && u > c[0] - 0.6 && u < c[1] + 0.6) continue; if (Math.abs(u) < 7.5 && w > -1.6 && w < 2) continue; add(x, z, 0.1 + r() * r() * 0.35, r()); }
  // in patches of about 90 m, so that those far off or out of sight are left out of the frame (far.js)
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), o = new Object3D(), c = new Color(), all = new Group(), by = new Map(); all.name = 'tomb-bushes'; for (const q of L) { const k = `${Math.floor(q[0] / 90)} ${Math.floor(q[2] / 90)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(q); }
  for (const P of by.values()) { const m = new InstancedMesh(g, mat, P.length); P.forEach(([x, y, z, s, t], i) => { o.position.set(x, y + s * 0.12, z); o.rotation.set(0, t * 40, 0); o.scale.set(s * (0.9 + 0.5 * t), s * (0.8 + 0.4 * t), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, t < 0.6 ? c.setRGB(0.28 + 0.1 * t, 0.235 + 0.07 * t, 0.12) : c.setRGB(0.12, 0.135 + 0.02 * t, 0.07)); }); m.name = 'tomb-bushes'; m.userData.noCollide = true; m.computeBoundingSphere(); all.add(m); }
  return all;
}
export const meta = {
  id: 'persepolis-site/tomb-land', name: { fa: 'دامنهٔ کوه رحمت در پای آرامگاه‌ها', en: 'The mountain\'s foot at the tombs' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 500, d: 900, h: 80 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 130000 },
};
export function build(ctx = {}) { return tombLand(ctx.era); }

