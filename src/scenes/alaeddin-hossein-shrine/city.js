// The quarter round the shrine: every house at its true outline (OpenStreetMap, quarter-data.js), built by houses.js with
// parapets, courts and roof things; the big shopping building in the south-west; the
// mountains of Shiraz on the horizon. Heights are estimates (grade D); streets and houses in detail come in a later pass.
import { CAME, shaped } from './shapes.js';
import { sliced } from './slices.js';
import { BufferAttribute, BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { BLOCKS } from './quarter-data.js';
import { build as far2 } from './city-far.js';
import { build as mountains } from './mountains.js';
import { Houses, houseMaterial } from './houses.js';
import { tight } from './kit.js';
import { shared } from './context.js';
import { townGround } from './town-ground.js';
import { yardPools } from './night-pools.js';
import { HOUSES, REPLACED, inPoly } from './precinct-plan.js';
import { ROWS } from './shops-plan.js';
import { CORNER, LOW, RED, SHOPS, TAKEN, inStreet } from './lanes-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/city', name: { fa: 'محلهٔ آستانه و کوه‌ها', en: 'The Astaneh quarter and the mountains' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 9000, d: 9000, h: 500 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#surroundings', 'OpenStreetMap (ODbL), SOURCES.md'],
  budget: { tris: 120000 },
};
let QUARTER = null;
// The old quarter stands wall to wall (v-vwb408k-105.2): what the map, the picture and the rows left bare is filled with small houses, down to lanes 2 to 3 m wide. The free ground is found on
// a grid of half metres; no single one of these houses has a source (D).
function fillGaps(Q, known, clear) {
  const S = 464, k = 1.5, N = S * k, c = typeof document === 'undefined' ? new OffscreenCanvas(N, N) : document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), r = rng(61); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.setTransform(k, 0, 0, k, N / 2, N / 2); g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 2.6;
  for (const p of known) { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); g.fill(); g.stroke(); }
  const D = g.getImageData(0, 0, N, N).data, A = new Int32Array((N + 1) * (N + 1)); for (let j = 0; j < N; j++) for (let i = 0, row = 0; i < N; i++) { row += D[(j * N + i) * 4] < 128 ? 1 : 0; A[(j + 1) * (N + 1) + i + 1] = A[j * (N + 1) + i + 1] + row; }
  const taken = [], sum = (x, z, w, d) => { const a = Math.floor((x + S / 2) * k), b = Math.floor((z + S / 2) * k), e = Math.ceil((x + w + S / 2) * k), f = Math.ceil((z + d + S / 2) * k); return a < 0 || b < 0 || e > N || f > N ? 1 : A[f * (N + 1) + e] - A[b * (N + 1) + e] - A[f * (N + 1) + a] + A[b * (N + 1) + a]; };
  for (const [w0, d0, step] of [[12, 13, 4], [9, 10, 3], [6.5, 7.5, 2.5], [4.6, 5.4, 2]]) for (let z = -230; z < 218; z += step) for (let x = -230 + (z % 3); x < 220; x += step) { const w = w0 * (0.85 + r() * 0.3), d = d0 * (0.85 + r() * 0.3); if (sum(x, z, w, d) || taken.some(([a, b, e, f]) => x < e + 0.03 && x + w > a - 0.03 && z < f + 0.03 && z + d > b - 0.03)) continue; if (![[x, z], [x + w, z], [x + w, z + d], [x, z + d], [x + w / 2, z + d / 2]].every(([a, b]) => clear(a, b, 0))) continue;
    taken.push([x - (r() < 0.45 ? 1.3 : 0), z, x + w, z + d + (r() < 0.4 ? 1.6 : 0)]); Q.add([[x, z], [x + w, z + 0.02 * w], [x + w, z + d], [x, z + d]], { quiet: true }); }
}
// the houses, made once; their yards' trees are planted by yard-trees.js
export function quarter() {
  if (QUARTER) return QUARTER; const r = rng(5), Q = new Houses(r);
  // the mapped outlines and those the map lacks (read off the satellite picture); east of them, where neither map nor picture was traced, rows of
  // lots wall to wall, back to back between lanes, as the picture shows that side (no source for each)
  const more = HOUSES.map(([a, b, c, d, h]) => Object.assign([[a, c], [b, c], [b, d], [a, d]], { h })), q = rng(23), known = [...BLOCKS, ...more, ...[...ROWS, ...SHOPS].map((o) => o.poly), CORNER, LOW, RED];
  for (const p of [...BLOCKS.filter((_, i) => !REPLACED.includes(i) && !TAKEN.includes(i)), ...more]) Q.add(p, { h: p.h });
  const near = known.map((p) => { const X = p.map((e) => e[0]), Z = p.map((e) => e[1]); return { p, b: [Math.min(...X) - 4, Math.max(...X) + 4, Math.min(...Z) - 4, Math.max(...Z) + 4] }; }), free = (x, z, k) => near.every(({ p, b }) => x < b[0] || x > b[1] || z < b[2] || z > b[3] || (!inPoly(x, z, p) && p.every(([a, c], i) => { const [d, e] = p[(i + 1) % p.length], t = Math.min(1, Math.max(0, ((x - a) * (d - a) + (z - c) * (e - c)) / ((d - a) ** 2 + (e - c) ** 2 || 1))); return Math.hypot(x - a - (d - a) * t, z - c - (e - c) * t) > k; })));
  // left open: the precinct with its grounds, the shopping building's block, the streets
  const clear = (x, z, k = 2.6) => !(x > -66 && x < 121.5 && z > -136 && z < 35) && !(x > -150 && x < 63 && z > 20 && z < 132) && !(x > 72 && x < 93 && z < -130) && Math.abs(z - (x < 0 ? 120 - x * 0.1 : 110 + x * 0.12)) > 13 && !inStreet(x, z) && Math.abs(z - 18) > (x < -60 ? 8 : 0) && free(x, z, k);
  for (let z = -232, j = 0; z < 232; z += j++ % 2 ? 20.5 : 15.6) for (let x = -232 + q() * 6; x < 232;) { const w = 9 + q() * 7.5, bow = Math.sin(z / 60 + x / 90) * 3 + x * 0.03, d = 15.2; if (q() < 0.04) { x += 4; continue; } const L = [[x, z + bow], [x + w, z + bow + 0.03 * w], [x + w - 0.2, z + d + bow + 0.03 * w], [x - 0.2, z + d + bow]]; if ([...L, [x + w / 2, z + d / 2 + bow], [x + w / 2, z + bow], [x + w / 2, z + d + bow]].every(([a, b]) => clear(a, b))) { Q.lot(j % 2 ? [L[2], L[3], L[0], L[1]] : L, 0.26 + q() * 0.16); Q.lots.push(L); } x += w + 0.02; }
  fillGaps(Q, [...known, ...Q.lots], clear); return (QUARTER = Q);
}
// the quarter in squares of 116 m, each a mesh of its own, so that only those before the eye (and those not hidden by walls, cull.js) are drawn
function tiles(g) {
  const p = g.attributes.position.array, T = new Map(), n = p.length / 9; for (let t = 0; t < n; t++) { const q = (c) => Math.max(0, Math.min(3, Math.floor(((p[t * 9 + c] + p[t * 9 + 3 + c] + p[t * 9 + 6 + c]) / 3 + 232) / 116))), k = `${q(0)}${q(2)}`; (T.get(k) || T.set(k, []).get(k)).push(t); }
  return [...T].sort().map(([k, L]) => { const o = new BufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) { const w = a.itemSize * 3, b = new a.array.constructor(L.length * w); L.forEach((t, i) => b.set(a.array.subarray(t * w, t * w + w), i * w)); o.setAttribute(name, new BufferAttribute(b, a.itemSize, a.normalized)); } tight(o); o.computeBoundingSphere(); return [k, o]; });
}
// the houses in their squares, and where their trees stand: numbers alone (shapes.js)
export function shape(_, N, L) {
  const G = new Group(), Q = quarter(); for (const [k, g] of tiles(Q.geometry())) { const m = new Mesh(g, L.houses); m.castShadow = m.receiveShadow = true; m.name = `houses-${k}`; G.add(m); } G.userData.trees = Q.trees; return [G];
}
let TREES = null; export const trees = () => TREES ?? CAME.get('city')?.[0].u?.trees ?? quarter().trees;   // (asked for by yard-trees.js, which waits for the houses' answer)
export const build = sliced(function* (ctx) {
  const uLamp = { value: 0 }, [G] = shaped('city', shape, null, null, { houses: houseMaterial(uLamp) }); G.name = 'city'; TREES = G.userData.trees; yield;
  // the shopping building's roof lights: white pyramids in two rows (satellite picture)
  { const P = [], N = []; for (const [x, z] of [[-73, 53], [-73, 60.4], [-73, 67.8], [-73, 75.1], [-73, 82.4], [-73, 89.8], [-73, 97.1], [-81.4, 89.8], [-96.8, 89.8]]) { const s = 2.1, y = 9.25, t = [x, y + 1.5, z], c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [x + a, y, z + b]); for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], n = [[0, 0.8, -0.6], [0.6, 0.8, 0], [0, 0.8, 0.6], [-0.6, 0.8, 0]][i]; P.push(...b, ...a, ...t); N.push(...n, ...n, ...n); } } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); const k = new Mesh(g, new MeshStandardMaterial({ color: '#e4e4e0', roughness: 0.5 })); k.material.name = 'roof-lights'; k.name = 'roof-lights'; k.castShadow = true; k.userData.noCollide = true; G.add(k); }
  // beyond the mapped quarter: the flat city as plain blocks on its streets' grid, out to 1.6 km (city-far.js), and the valley floor
  yield; G.add(far2({ phone: ctx.phone, uLamp }));
  { const fl = new Mesh(new CircleGeometry(7000, 48).rotateX(-Math.PI / 2).translate(0, -0.4, 0), yardPools(townGround(), shared(ctx))); fl.userData.noCollide = true; G.add(fl); }
  yield; G.add(mountains()); yield;   // the real ones round the valley (mountains.js); until pass 18 ridges of our own
  G.userData.applyColors = (col, night, sky) => { uLamp.value = sky && typeof sky.sunAlt === 'number' ? Math.min(1, Math.max(0, (4 - sky.sunAlt) / 8)) : night; void ctx; }; return G;
});
