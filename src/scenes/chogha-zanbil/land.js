// The land of Dur-Untash: the heights of the plain and the badlands towards the Dez from elevation data (dem.js), levelled
// where the holy city stands, with the sunken courts round the ziggurat, the gullies east of the temenos and, today, the low
// bank that is left of the outer wall. `land(x, z)` is what the visitor walks on and what the meshes are made from.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { DEM } from './dem.js';
import { simplex2, fbm2, ridged, billow, smooth } from './noise.js';
import { HOLLOW, BAYS, PLAIN, OUTER, TEMENOS, PADS, inside, nearest } from './plan.js';
import { groundMaterial } from './ground-material.js';
import { valley } from './river.js';
import { basin } from './basin.js';
import { gully, pieces } from './gully.js';
import { channel } from './channel.js';
import { ravines, bank as spoil, beyond } from './ravines.js';

export const meta = {
  id: 'chogha-zanbil/land', name: { fa: 'دشت و پستی‌وبلندی', en: 'The plain and the badlands' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 7200, d: 7200, h: 86 }, sources: ['NOTES.md#terrain'], budget: { tris: 160000 },
};

let grid = null;
function dem(x, z) {
  if (!grid) { const b = atob(DEM.b64), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); grid = new Int16Array(a.buffer); }
  const n = DEM.n, u = Math.min(n - 1.001, Math.max(0, (x - DEM.x0) / DEM.d)), v = Math.min(n - 1.001, Math.max(0, (z - DEM.z0) / DEM.d)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, F = f * f * (3 - 2 * f), H = g * g * (3 - 2 * g), q = (a, b) => grid[b * n + a];
  return ((q(i, j) * (1 - F) + q(i + 1, j) * F) * (1 - H) + (q(i, j + 1) * (1 - F) + q(i + 1, j + 1) * F) * H) / 10;
}
const a1 = simplex2(919), a2 = simplex2(920), a3 = simplex2(921);

// the basin of the royal quarter and, today, the south-western gully are drawn finer than the 8 m squares round them, which sink away under them
const FINE = [[528, 760, -352, -16], [-320, 120, -400, -232]], FINE_TODAY = [...FINE, [48, 360, 328, 568]];
const within = (F, x, z) => F.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3]);
export function makeLand(era) {
  const today = era !== 'complete', fines = today ? FINE_TODAY : FINE;
  const raw = (x, z) => {
    const r = Math.hypot(x, z), k = smooth(230, 560, r);
    // the plateau of the holy quarter; outwards the measured heights, cut finer than the data shows them
    let h = PLAIN + k * (dem(x, z) * 0.92 - 0.5);
    let wild = smooth(380, 900, r) + 0.7 * smooth(180, 300, -z - 0.15 * Math.abs(x)) * smooth(300, 60, Math.abs(x + 90));
    const city = r < 900 && r > 380 && inside(OUTER, x, z) ? smooth(0, 60, nearest(OUTER, x, z, true).d) : 0; wild *= 1 - 0.8 * city;   // (inside the city the ground is even but for its basin)
    if (wild > 0.01) { const g = ridged(a3, x * 0.0052, z * 0.0052, 5); h += Math.min(1.2, wild) * (g - 0.45) * 13; }
    // the badlands between the holy quarter and the river: round-backed clay hills with creased ravines (photo w36)
    const out = x > 120 && z < 60 && !inside(OUTER, x, z) ? nearest(OUTER, x, z, true).d : 0;
    const bad = Math.max(smooth(7, 42, out) * smooth(60, -60, z) * smooth(1400, 1000, x), smooth(10, 95, beyond(x, z)) * smooth(420, 250, x) * smooth(-900, -500, x), smooth(620, 1000, r)) * smooth(-1500, -1000, z) * smooth(500, -100, z) * (1 - city);
    if (bad > 0.01) { const wx = x + 26 * a1(x * 0.006, z * 0.006), wz = z + 26 * a2(x * 0.006, z * 0.006), b = billow(a1, wx * 0.0085, wz * 0.0068, 3, 2.2, 0.42);
      // long ravines side by side, running from the edge of the plateau down to the river, sharp above and below, and short gullies that come down to them on both sides (excavation plan, aerial view)
      const t = wx * 0.0185 + 0.95 * a3(wx * 0.004 + 7, wz * 0.0035), f = t - Math.floor(t), v = Math.abs(f - 0.5) * 2, dp = 0.7 + 0.45 * a2(Math.floor(t + 0.5) * 3.7, wz * 0.004), t2 = wz * 0.034 + 0.9 * v * (f > 0.5 ? 1 : -1) + 0.6 * a1(wx * 0.012, wz * 0.012), v2 = Math.abs(t2 - Math.floor(t2) - 0.5) * 2;
      h += bad * (b * 7 - 5 - (1 - v) * 15 * dp - (1 - v2) * 7 * (0.35 + 0.65 * v) * dp); }
    return valley(x, z, h);
  };
  const pads = PADS.map(([x, z, r]) => [x, z, r, raw(x, z)]);
  const land = (x, z, fine = true) => {
    let h = raw(x, z), even = 1;   // (no swells under the floors of the outlying buildings)
    for (const [px, pz, r, y] of pads) { const d = Math.hypot(x - px, z - pz); if (d < r * 1.7) { const w = smooth(r * 1.7, r * 0.9, d); h += (y - h) * w; even = Math.min(even, 1 - w); } }
    h -= basin(x, z) * (today ? 1 : 0.7); h -= ravines(x, z); if (today) h += spoil(x, z); if (today) h -= gully(x, z) + channel(x, z) + 0.85 * Math.exp(-(((x - 85) / 12) ** 2 + ((z - 50) / 11) ** 2));   // (the last: dug lower before the south doorway, where r27 and r41 show the ring wall at its full height)
   
    const c = Math.max(Math.abs(x), Math.abs(z));
    // small swells, and the diggers' low heaps on the south, over which the classic photograph looks
    h += fbm2(a2, x * 0.012, z * 0.012, 3) * 0.55 * smooth(95, 150, c) * even + fbm2(a1, x * 0.05, z * 0.05, 2) * 0.16 * even;
    if (today) h += 0.8 * Math.exp(-(((x - 150) / 26) ** 2 + ((z - 128) / 20) ** 2)) - 0.35 * Math.exp(-(((x - 128) / 20) ** 2 + ((z - 150) / 16) ** 2));
    if (fine) h += fbm2(a1, x * 0.31, z * 0.31, 3) * (today ? 0.075 : 0.04) * (0.25 + 0.75 * even);
    return h;
  };
  // what is left of the outer wall: a bank with an uneven crest (metres over the ground; photo of the far side in w36)
  const bank = (x, z, d) => { const k = Math.max(0.5, 2.5 + 1.3 * fbm2(a2, x * 0.02, z * 0.02 + 5, 3)), p = pieces(x, z), g = p === null ? 0 : smooth(2.2, 0.6, gully(x, z)); if (p !== null) return g * (Math.exp(-((d / 7) ** 2)) * k * 0.4 + p * smooth(5.4, 3.1, d + 0.7 * a1(x * 0.3, z * 0.3)) * (1.5 + 0.5 * a1(x * 0.11, z * 0.11))); return Math.exp(-((d / 5.2) ** 2)) * k * (1 + 0.16 * a1(x * 0.35, z * 0.35)) + 0.5 * Math.exp(-((d / 11) ** 2)); };
  // the ground as it is drawn: beyond the fine quarters it is a mesh of 8 m squares, and what stands there must stand on that mesh
  const pts = new Map(), pt = (i, j) => { const k = i * 4096 + j; let y = pts.get(k); if (y === undefined) pts.set(k, y = land(i * 8, j * 8)); return y; };
  const drawn = (x, z) => { const c = Math.max(Math.abs(x), Math.abs(z)); if (c < 240 || c > 904 || within(fines, x, z)) return land(x, z); const i = Math.floor(x / 8), j = Math.floor(z / 8), u = x / 8 - i, v = z / 8 - j; return u + v < 1 ? pt(i, j) * (1 - u - v) + pt(i + 1, j) * u + pt(i, j + 1) * v : pt(i + 1, j + 1) * (u + v - 1) + pt(i + 1, j) * (1 - v) + pt(i, j + 1) * (1 - u); };
  const height = (x, z) => { if (inHollow(x, z)) return 0; let h = drawn(x, z); if (today && Math.max(Math.abs(x), Math.abs(z)) > 200) { const o = nearest(OUTER, x, z, true); if (o.d < 18) h += bank(x, z, o.d); } return h; };
  return { era, fines, land, raw, height, level: (x, z) => land(x, z, false) };
}
const HB = [-104, 88, -88, 86];
export const inHollow = (x, z) => x > HB[0] && x < HB[1] && z > HB[2] && z < HB[3] && inside(HOLLOW, x, z);

// a square grid of the land with a hole in the middle; vertices near the courts' edge are drawn onto it, those inside sink
function patch(L, x0, x1, z0, z1, st, hole, sink, edge) {
  const nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), N = nx + 1, P = new Float32Array(N * (nz + 1) * 3), ix = [], down = [], under = new Set();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    let x = x0 + i * st, z = z0 + j * st, y; const q = (j * N + i) * 3;
    if (edge && x > HB[0] - 4 && x < HB[1] + 4 && z > HB[2] - 4 && z < HB[3] + 4) { const e = nearest(HOLLOW, x, z, true); if (e.d < st * 0.62) { x = e.x; z = e.z; y = L.land(x, z); } else if (inside(HOLLOW, x, z)) under.add(j * N + i); }
    if (edge && z > 72 && z < 77.2 && Object.values(BAYS).some(([a, b]) => x > a - 1 && x < b + 1)) under.add(j * N + i);   // (under the rooms in the ring wall and the masonry round them)
    y ??= L.land(x, z, st < 12);
    if (st === 8 && within(L.fines, x, z)) down.push(q);
    if (sink && (i === 0 || j === 0 || i === nx || j === nz)) y -= sink;
    P[q] = x; P[q + 1] = y; P[q + 2] = z;
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * st, z = z0 + (j + 0.5) * st; if (hole && x > hole[0] && x < hole[1] && z > hole[2] && z < hole[3]) continue;
    const q = j * N + i; if (edge && x > HB[0] - 4 && x < HB[1] + 4 && z > HB[2] - 4 && z < HB[3] + 4 && under.has(q) && under.has(q + 1) && under.has(q + N) && under.has(q + N + 1)) continue;
    ix.push(q, q + N, q + 1, q + 1, q + N, q + N + 1);
  }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(new Uint32BufferAttribute(ix, 1)); g.computeVertexNormals(); for (const q of down) P[q + 1] -= 5; for (const q of under) P[q * 3 + 1] = -8;   // (sunk after the normals, so that no dark line shows round the finer piece)
  // skirts along the outer edge and the hole's edge, so that no sky shows between a fine grid and a coarse one
  const Nn = g.attributes.normal.array, dp = [], dn = [], di = [], low = new Map(), dropped = (q) => { if (!low.has(q)) { low.set(q, N * (nz + 1) + dp.length / 3); dp.push(P[q * 3], P[q * 3 + 1] - st * 0.6, P[q * 3 + 2]); dn.push(Nn[q * 3], Nn[q * 3 + 1], Nn[q * 3 + 2]); } return low.get(q); };
  const wall = (a, b) => { const c = dropped(a), d = dropped(b); di.push(a, b, c, b, d, c, a, c, b, b, c, d); }, at = (i, j) => j * N + i;
  const rim = (i0, i1, j0, j1) => { for (let i = i0; i < i1; i++) { wall(at(i, j0), at(i + 1, j0)); wall(at(i, j1), at(i + 1, j1)); } for (let j = j0; j < j1; j++) { wall(at(i0, j), at(i0, j + 1)); wall(at(i1, j), at(i1, j + 1)); } };
  rim(0, nx, 0, nz); if (hole) { const a = Math.round((hole[0] - x0) / st - 0.001), b = Math.round((hole[1] - x0) / st), c = Math.round((hole[2] - z0) / st - 0.001), d = Math.round((hole[3] - z0) / st); rim(a, b, c, d); }
  const G = new BufferGeometry(), cat = (a, b) => { const r = new Float32Array(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  G.setAttribute('position', new Float32BufferAttribute(cat(P, dp), 3)); G.setAttribute('normal', new Float32BufferAttribute(cat(Nn, dn), 3)); const I = new Uint32Array(ix.length + di.length); I.set(ix); I.set(di, ix.length); G.setIndex(new Uint32BufferAttribute(I, 1)); G.computeBoundingSphere(); return G;
}
// the bank of the outer wall, a ribbon finer than the ground it lies on; `aBank` tells the material where its paler, stonier soil is
function bankMeshes(L) {
  const W = [-17, -12, -8.5, -6, -4, -2.4, -1, 0.4, 1.8, 3.2, 5, 7.2, 10, 13.5, 17], C = [], n = OUTER.length, nrm = OUTER.map((a, i) => { const b = OUTER[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l, l]; });
  const mit = nrm.map((b, i) => { const a = nrm[(i + n - 1) % n], x = a[0] + b[0], z = a[1] + b[1], q = 2 / (x * x + z * z); return [x * q, z * q]; });
  for (let i = 0; i < n; i++) { const a = OUTER[i], b = OUTER[(i + 1) % n], m = Math.max(1, Math.round(nrm[i][2] / 2.6)); for (let k = 0; k < m; k++) { const t = k / m, w = Math.max(0, 1 - t * nrm[i][2] / 22), w2 = Math.max(0, 1 - (1 - t) * nrm[i][2] / 22), d = [0, 1].map((e) => nrm[i][e] * (1 - w - w2) + mit[i][e] * w + mit[(i + 1) % n][e] * w2); C.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ...d]); } }
  const out = [], S = Math.ceil(C.length / 10), w = W.length;
  for (let s = 0; s < C.length; s += S) {
    const e = Math.min(C.length, s + S), P = [], B = [], ix = [];
    for (let i = s; i <= e; i++) { const [x0, z0, nx, nz] = C[i % C.length]; W.forEach((o, k) => { const x = x0 + nx * o, z = z0 + nz * o; P.push(x, L.height(x, z) + (k === 0 || k === w - 1 ? -0.35 : 0.04), z); B.push(Math.exp(-((o / 6.5) ** 2))); }); }
    for (let i = 0; i < e - s; i++) for (let k = 0; k < w - 1; k++) { const q = i * w + k; ix.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aBank', new Float32BufferAttribute(B, 1)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(w * 2 + 7) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } out.push(g);
  }
  return out;
}
export function* landMeshes(L, mat) {
  const G = new Group(); G.name = 'land'; const add = (g) => { const m = new Mesh(g, mat); m.receiveShadow = true; G.add(m); return m; };
  // (the near ground in four quarters, so that those behind the eye are not drawn)
  for (const [a, b] of [[-240, 0], [0, 240]]) for (const [c, d] of [[-240, 0], [0, 240]]) { add(patch(L, a, b, c, d, 2.4, null, 0, true)); yield; }
  add(patch(L, -912, 912, -912, 912, 8, [-232, 232, -232, 232], 0)); yield;
  for (const f of L.fines) { add(patch(L, ...f, f === FINE[0] && L.era !== 'complete' ? 2 : 8 / 3, null, 0)); yield; }
  add(patch(L, -3600, 3600, -3600, 3600, 75, [-900, 900, -900, 900], 0));
  if (L.era !== 'complete') { yield; bankMeshes(L).forEach(add); }
  // from there on the land lies flat to the edge of sight
  const n = 48, P = [], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a), k = 3560 / Math.max(Math.abs(c), Math.abs(s)); for (const [r, y] of [[k, -46], [9000, -34], [26000, -30]]) P.push(c * r, y, s * r); if (i < n) for (const o of [0, 1]) { const q = i * 3 + o; ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g).frustumCulled = false;
  return G;
}
export function build() { const L = makeLand('today'), it = landMeshes(L, groundMaterial({ era: 'today' })); let r; while (!(r = it.next()).done); return r.value; }
export { TEMENOS };
