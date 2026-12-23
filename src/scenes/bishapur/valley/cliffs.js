// The escarpment over the valley and the village path (mountain-from-below; satellite picture): one wall of limestone 80 to 150 m high from above the gorge to past the
// cave, standing over its slope of scree, with buttresses, clefts and beds. The 30 m elevation data has it as an even slope. Its foot and its edge are traced from the
// satellite picture, its height is the elevation data's own between the two; how it leans, its clefts and its beds are laid out by rule after the photo. Beside the cave's
// mouth the measured cliff of the cave itself stands (shapur-cave/cliff.js): there this one stands back and rises behind it.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshLambertMaterial } from 'three';
import { chunk, f3, n3 } from '../gorge/rock-form.js';
export const meta = {
  id: 'bishapur/valley-cliffs', name: { fa: 'دیوارهٔ صخره‌ای بالای دره', en: 'Escarpment over the valley' }, kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 2150, d: 560, h: 150 }, sources: ['places/bishapur/NOTES.md#the-valley-floor', 'mountain-from-below', 'satellite picture z17'], budget: { tris: 190000 },
};
// [foot x, z, edge x, z]
const LINE = [[2960, -3212, 2965, -3335], [3080, -3208, 3090, -3345], [3190, -3212, 3200, -3345], [3310, -3252, 3320, -3375], [3420, -3288, 3400, -3385], [3560, -3303, 3560, -3392], [3650, -3280, 3660, -3400], [3740, -3258, 3750, -3405], [3800, -3246, 3820, -3375], [3880, -3232, 3910, -3350], [3960, -3228, 3990, -3340], [4060, -3238, 4085, -3345], [4140, -3218, 4160, -3310], [4220, -3190, 4240, -3285], [4300, -3170, 4320, -3265], [4400, -3142, 4420, -3250], [4500, -3110, 4520, -3235], [4620, -3090, 4640, -3215], [4720, -3080, 4750, -3165], [4800, -3068, 4840, -3130], [4900, -3020, 4945, -3075], [5000, -2950, 5040, -2995], [5080, -2862, 5120, -2905], [5120, -2800, 5160, -2835]];
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const len = [0]; for (let i = 1; i < LINE.length; i++) len.push(len[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1])); const LONG = len[len.length - 1];
const at = (s) => { let i = 1; while (i < LINE.length - 1 && len[i] < s) i++; const t = Math.min(1, Math.max(0, (s - len[i - 1]) / (len[i] - len[i - 1]))), u = t * t * (3 - 2 * t) * 0.5 + t * 0.5; return LINE[i].map((v, k) => LINE[i - 1][k] + (v - LINE[i - 1][k]) * u); };
export const CAVE = [3872, 4118];      // the cave's own cliff stands between these (world x)
const own = (x) => sm(CAVE[0] - 95, CAVE[0] + 10, x) * (1 - sm(CAVE[1] - 10, CAVE[1] + 95, x));
export const band = (x, z) => { for (let i = 1; i < LINE.length; i++) { const a = LINE[i - 1], b = LINE[i]; if (x < a[0] || x >= b[0]) continue; const t = (x - a[0]) / (b[0] - a[0]), f = a[1] + (b[1] - a[1]) * t, e = a[3] + (b[3] - a[3]) * t; return own(x) < 0.5 && z < f + 3 && z > e - 6; } return false; };      // what no one walks on
export function* steps(land, mat) {      // land(x, z): the ground as it is drawn
  const NS = Math.round(LONG / 3.6), NV = 58, P = new Float32Array((NS + 1) * (NV + 1) * 3), U = new Float32Array((NS + 1) * (NV + 1) * 2), I = []; let time = performance.now();
  for (let i = 0; i <= NS; i++) {
    const s = i / NS * LONG, [f0, f1, e0, e1] = at(s), cv = own(f0), fx = f0 + (e0 - f0) * 0.74 * cv, fz = f1 + (e1 - f1) * 0.74 * cv, ex = e0, ez = e1 - 46 * cv, dx = ex - fx, dz = ez - fz, D = Math.hypot(dx, dz), nx = -dx / D, nz = -dz / D, end = sm(0, 120, s) * sm(LONG, LONG - 150, s), up = end, y0 = land(fx, fz), y1 = land(ex, ez), H = Math.max(10, y1 - y0) + 34 * cv * end;
    // buttresses and the clefts between them: wide ones that go from foot to edge, small ones here and there
    const wide = f3(s / 105, 3.1, 0.5, 2), cw = Math.abs(n3(s / 74, 8.2, 1.7) - 0.5) * 2, cn = Math.abs(n3(s / 27, 1.9, 4.4) - 0.5) * 2, cleft = (1 - sm(0, 0.16, cw)) * 15 + (1 - sm(0, 0.2, cn)) * 5.5, but = (wide - 0.5) * 34;
    for (let j = 0; j <= NV; j++) {
      // the way up: steep at once from the foot, a few ledges, then the top rounds off to the plateau
      const t = j / NV, rise = t < 0.84 ? t / 0.84 : 1, back = 0.40 * Math.pow(rise, 1.35) + (t > 0.84 ? 0.60 * sm(0.84, 1, t) : 0), round = 1 - Math.pow(1 - rise, 1.5) * 0.02, top = 0.93 + 0.07 * sm(0.84, 1, t), h = rise * round * top;
      const bx = fx + dx * back, bz = fz + dz * back, y = y0 - 4 + (H + 4 + 30 * up * Math.sin(Math.PI * Math.min(1, t * 1.0)) * (wide - 0.2)) * h, face = sm(0, 0.07, t) * (1 - sm(0.82, 1, t)) * up;
      // beds: hard ones stand out over soft ones; blocks have fallen from them
      const bed = (y + 0.13 * bx + 0.05 * bz + (n3(bx / 60, y / 50, bz / 60) - 0.5) * 9) / 12.5, bi = Math.floor(bed), bf = bed - bi, bh = n3(bi * 7.13, 2.2, 5.5), ledge = (sm(0.0, 0.18, bf) * (1 - sm(0.8, 1, bf)) - 0.5) * (2.2 + 4.6 * bh);
      let o = face * (but * (0.55 + 0.45 * (1 - t)) - cleft * (0.5 + 0.7 * sm(0.05, 0.4, t)) + ledge + chunk(bx, y * 0.8, bz, 11) * 3.0 + chunk(bx + 40, y, bz, 4.6) * 1.15 + 3); const k = (i * (NV + 1) + j) * 3;
      let x = bx + nx * o + (n3(s / 9, y / 9, 3) - 0.5) * 2 * face, z = bz + nz * o, q = y; const g = land(x, z); if (t > 0.9) q = q + (g + 0.5 - q) * sm(0.9, 1, t); q += (g - 3.5 - q) * (1 - Math.min(1, up * 1.6)); if (j === 0) q = g - 5; P[k] = x; P[k + 1] = q; P[k + 2] = z;
      if (i && j) { const a = (i - 1) * (NV + 1) + j - 1, b = a + 1, c = i * (NV + 1) + j - 1, d = c + 1; I.push(a, c, b, b, c, d); }
    } if (performance.now() - time > 6) { yield; time = performance.now(); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new Mesh(g, mat); m.name = 'valley-cliffs'; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; const G = new Group(); G.add(m); return G;
}
export function build() { const it = steps((x, z) => (z < -3200 ? 80 * sm(-3200, -3340, z) : 0), new MeshLambertMaterial({ color: 0xa08a6c, side: 2 })); for (;;) { const r = it.next(); if (r.done) return r.value; } }
