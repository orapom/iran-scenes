// The gorge's ground close by: one sheet on a 2 m grid from the road to past relief VI, over both banks and up the first slopes, in the
// land's own material. Made in slices, so walking there never stops the picture. Where it lies the coarse rings of land lose their cells
// (their index is changed for a shorter one, and changed back when the visitor has gone).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group, Color, MeshStandardMaterial } from 'three';
import { groundY, fbm, bedCoord } from '../site.js';
import { groundLook } from '../landscape.js';
import { inHill } from '../fortress/plan.js';
import { rockN, rockS, floorY, sm, mix } from './plan.js';
import { inCrag } from './crag.js';

export const meta = {
  id: 'bishapur/gorge-ground', name: { fa: 'زمین تنگ چوگان', en: 'Tang-e Chogan: the ground' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 840, d: 580, h: 200 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'satellite picture z18', 'SRTM 1 arc-second'],
  budget: { tris: 250000 },
};
export const BOX = [540, 1420, -690, -84], STEP = 2;
const south = (x) => (x > 664 && x < 1004 ? BOX[3] : -110);   // by the fortress's hill its edge lies out of the walker's reach
// the corner W of the road stays the city's (its fine patches and the rampart lie there)
export const covers = (x, z, e = 0) => x > BOX[0] + e && x < BOX[1] - e && z > BOX[2] + e && z < south(x) - e && (x > 664 + e || z < -302 - e);

const plain = () => new MeshStandardMaterial({ color: 0xa8977a, roughness: 0.95 });   // by itself, without the scene's land material
// in steps, so that index.js can rest between them
// the hill of the fortress lies in a sheet of its own, twice as fine (its edge on the coarse one's lines)
const FINE = [796, 1004, -338, -92], inFine = (x, z) => x > FINE[0] && x < FINE[1] && z > FINE[2] && z < FINE[3];
export function* steps(ctx = {}) { const G = new Group(); G.name = 'gorge-ground'; for (const o of [{ B: BOX, S: STEP, pad: 0 }, { B: FINE, S: 1, pad: 8 }]) for (const m of yield* sheet(ctx, o)) G.add(m); return G; }
function* sheet(ctx, { B, S: STEP, pad }) {
  const X0 = B[0] - pad * STEP, Z0 = B[2] - pad * STEP, K = Math.round(8 / STEP), nx = (B[1] - B[0]) / STEP + 1 + 2 * pad, nz = (B[3] - B[2]) / STEP + 1 + 2 * pad, H = new Float32Array(nx * nz); let t = performance.now();
  const slice = function* () { if (performance.now() - t > 7) { yield; t = performance.now(); } };
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const x = X0 + i * STEP, z = Z0 + j * STEP; let y = groundY(x, z);
    // under the cliffs' own sheets the ground keeps out of sight; at the edge it dips under the coarse land
    const dn = rockN(x, z).d, d = Math.max(dn, rockS(x, z).d), k = (dn === d ? sm(796, 810, x) : sm(880, 894, x)) * sm(1416, 1404, x), fl = floorY(x) - (z > -210 && x < 1090 ? 1.5 : 0); if (d > -0.75 && k > 0) y = mix(y, d < 0.3 ? Math.min(y, fl + 0.05) : d < 2.7 ? Math.min(y, fl - 0.35) : d < (d === dn ? 34 : inHill(x, z) ? 20.5 : 13) ? Math.min(y, fl - 3) : d === dn || !inHill(x, z) ? y - 9 * sm(33, 26, d) : mix(Math.min(y, fl - 3), y, sm(20.5, 23, d)), k);
    if (pad && inCrag(x, z)) y -= 7;   // under the crag's own rock
    H[j * nx + i] = covers(x, z, 6) ? y : y - 2.5 * (covers(x, z, 1) ? 0.15 : 1);
  } yield* slice(); }
  // on the fine sheet's rim every other point lies on the coarse one's straight line
  if (pad) { const x1 = nx - 1 - pad, z1 = nz - 1 - pad; for (const j of [pad, z1]) for (let i = pad + 1; i < x1; i += 2) H[j * nx + i] = (H[j * nx + i - 1] + H[j * nx + i + 1]) / 2; for (const i of [pad, x1]) for (let j = pad + 1; j < z1; j += 2) H[j * nx + i] = (H[(j - 1) * nx + i] + H[(j + 1) * nx + i]) / 2; }
  const pos = new Float32Array(nx * nz * 3), nor = pos.slice(), col = pos.slice(), rk = new Float32Array(nx * nz * 2), bed = new Float32Array(nx * nz), c = new Color(), at = (i, j) => H[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = X0 + i * STEP, z = Z0 + j * STEP, y = H[k], hx = (at(i + 1, j) - at(i - 1, j)) / (2 * STEP), hz = (at(i, j + 1) - at(i, j - 1)) / (2 * STEP), l = Math.hypot(hx, 1, hz);
    const curv = Math.max(-1, Math.min(1, ((at(i + K, j) + at(i - K, j) + at(i, j + K) + at(i, j - K)) / 4 - y) / 8 * 2.5)), L = groundLook(x, z, y, Math.min(1, Math.hypot(hx, hz)), curv, c);
    pos.set([x, y, z], k * 3); nor.set([-hx / l, 1 / l, -hz / l], k * 3); col.set([c.r, c.g, c.b], k * 3); if (pad) L.rock = 0; rk.set([L.rock, L.ao], k * 2);   // (the hill's rock is the cliffs' stuff; as earth it has no beds: their steps stood in it as rows of dashes)
     bed[k] = L.rock > 0.01 ? bedCoord(x, y, z) : 0;
  } yield* slice(); }
  // the beds of the bare mountain over the cliffs: ledges standing out of the face, dipping to the west on the N bank, each its own
  // thickness, dying out along the way (f148, f308). The face is so steep that they are moved outwards, not upwards
  const out = pos.slice(); for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const k = j * nx + i; if (rk[k * 2] < 0.3) continue; const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], n = rockN(x, z).d, d = Math.max(n, rockS(x, z).d), up = sm(22, 36, d) * (covers(x, z, 8) && !inHill(x, z) ? 1 : 0); if (up <= 0) continue;
    const gx = nor[k * 3], gz = nor[k * 3 + 2], l = Math.hypot(gx, gz), N = n > 0, b = (y - (N ? 0.28 : -0.28) * x) / 7.5 + (fbm(x * 0.012, z * 0.012 + y * 0.01, 2) - 0.5) * 1.6, f = b - Math.floor(b), w = sm(0.3, 0.56, fbm(x * 0.022 + Math.floor(b) * 3.7, z * 0.022, 2));
    const a = up * l * (((f < 0.86 ? (f / 0.86) ** 2 : (1 - f) / 0.14) - 0.4) * (N ? 4.6 : 3.8) * w + (fbm(x * 0.07 + y * 0.05, z * 0.07 - y * 0.06, 3) - 0.5) * (N ? 5 : 1.3)); if (l > 1e-3) { out[k * 3] += gx / l * a; out[k * 3 + 2] += gz / l * a; } rk[k * 2 + 1] = Math.min(1, Math.max(0.35, rk[k * 2 + 1] * (0.86 + a * 0.09)));
  } yield* slice(); }
  // the mountains' bare rock takes the cliffs' material (cliff-material.js), so the two run on into each other
  const idx = [], rocky = []; for (let j = pad; j < nz - 1 - pad; j++) for (let i = pad; i < nx - 1 - pad; i++) { const x = X0 + (i + 0.5) * STEP, z = Z0 + (j + 0.5) * STEP; if (!covers(x, z) || (!pad && inFine(x, z)) || (ctx.rock && rockN(x, z).d > 20)) continue; const a = j * nx + i, dS = pad ? rockS(x, z).d : 99, L = (pad && x > 893 && dS > 1 && dS < 80 ? dS < 45 + (fbm(x * 0.1, z * 0.1, 2) - 0.5) * 9 : rk[a * 2] + rk[(a + 1) * 2] + rk[(a + nx) * 2] + rk[(a + nx + 1) * 2] > 2.2) && ctx.rock ? rocky : idx;   // (the hill's river side all in the cliffs' stuff, which lays earth on what is level: cell by cell the join was a saw)
     L.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const P = new Float32BufferAttribute(pos, 3), N = new Float32BufferAttribute(nor, 3), g = new BufferGeometry(), h = new BufferGeometry(), n = nx * nz, one = (f, k = 1) => { const a = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) a[i * k + q] = f(i, q); return new Float32BufferAttribute(a, k); };
  g.setAttribute('position', P); g.setAttribute('normal', N); for (const [k, v, m] of [['aCol', col, 3], ['aRock', rk, 2], ['aBed', bed, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(idx, 1));
  h.setAttribute('position', new Float32BufferAttribute(out, 3)); h.setAttribute('color', one((i, q) => { const x = pos[i * 3], z = pos[i * 3 + 2]; return mix([0.5, 0.52, 0.62][q], 1, sm(6, 120, Math.min(x - BOX[0], BOX[1] - x, z - BOX[2], BOX[3] - z))); }, 3)); h.setAttribute('aS', one((i) => pos[i * 3] + pos[i * 3 + 2] * 0.6)); h.setAttribute('aB', one((i) => pos[i * 3 + 1] - 0.28 * pos[i * 3] * (pos[i * 3 + 2] < -330 ? 1 : -1))); h.setAttribute('aK', one(() => 0)); h.setAttribute('aO', one((i) => rk[i * 2 + 1])); h.setIndex(new Uint32BufferAttribute(rocky, 1)); h.computeVertexNormals();
  const O = []; for (const [q, m] of [[g, ctx.land || plain()], [h, ctx.rock]]) if (q.index.count) { const o = new Mesh(q, m); o.receiveShadow = o.castShadow = true; o.name = 'gorge-ground'; O.push(o); } return O;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }   // all at once
// the coarse rings without the cells the sheet covers: swap(true) while it is shown (on the rock the two lie farther apart: a broader overlap)
export function* cutter(meshes) {
  const L = []; for (const m of meshes) {
    const g = m.geometry, p = g.attributes.position, I = g.index, out = [];
    for (let t = 0; t < I.count; t += 3) { if (t % 6000 === 5997) yield; const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); if (covers((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3, rockN((p.getX(a) + p.getX(b)) / 2, (p.getZ(a) + p.getZ(b)) / 2).d > 30 ? 20 : 8)) continue; out.push(a, b, c); }
    if (out.length < I.count) L.push({ g, full: I, cut: new Uint32BufferAttribute(out, 1) }); yield;
  }
  return (on) => { for (const { g, full, cut } of L) g.setIndex(on ? cut : full); };
}
