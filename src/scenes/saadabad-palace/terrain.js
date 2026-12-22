// The terrain of the Saadabad complex and its surroundings, from the elevation data (height.js): a 5 m mesh over the
// complex and ~250 m round it (x -720 … 870, z -1230 … 630), and a 150 m mesh beyond, 15 km across, reaching the
// Alborz crest to the north (Tochal, ~3900 m) and the city to the south. Building pads are level (height.js), the
// river's bed is cut in. Colours by land cover: inside the complex's outline the park floor (and its lawns), outside
// it the city, on the mountains bare dry slopes with rock and the winter snow above ~2900 m.
import { BufferGeometry, BufferAttribute, Float32BufferAttribute, Mesh, Group, Color } from 'three';
import { groundY, demHeight, insidePoly, distToPoly, padAt, riverDist } from './height.js';
import { BOUNDARY } from './layout.js';
import { greenGround } from './green-palace/plan.js';
import { palaceGround } from './white-palace/levels.js';
import { toLocal } from './white-palace/plan.js';
import { FAR, DATUM } from './dem.js';
import { groundMaterial } from './ground-material.js';

export const NEAR_BOX = { x0: -720, x1: 870, z0: -1230, z1: 630, step: 5 };

export const meta = {
  id: 'saadabad-palace/terrain', name: { fa: 'زمین و کوه‌های پیرامون', en: 'Terrain and the mountains round it' },
  kind: 'terrain', place: 'saadabad-palace', made: 'code',
  size: { w: 15000, d: 16500, h: 2470 },
  sources: ['places/saadabad-palace/NOTES.md#ground', 'places/saadabad-palace/SOURCES.md#other-sources', 'src/scenes/saadabad-palace/gen/ground-data.py'],
  budget: { tris: 250000 },
};

const C = {
  park: new Color(0x6a6f4c), litter: new Color(0x80705a), lawn: new Color(0x5f7434), city: new Color(0x9b958a),
  slope: new Color(0xa08c6c), rock: new Color(0x8a8378), snow: new Color(0xeef0f2), pad: new Color(0x8d8678), bed: new Color(0x6d675a),
};
const tmp = new Color();
function colourAt(x, z, y, slope, inPark, parkEdge) {
  const ys = y + DATUM;   // metres above sea level
  if (inPark) {
    tmp.copy(C.park).lerp(C.litter, 0.35 + 0.3 * Math.sin(x * 0.031 + z * 0.017) * Math.sin(z * 0.023 - x * 0.011));
    const [u, v] = toLocal(x, z), l = Math.max(0, 1 - Math.max(0, Math.abs(u + 6 + (v - 50) * 0.12) - 15) / 5) * (v > 44 && v < 135 ? 1 : 0); if (l) tmp.lerp(C.lawn, 0.9 * l);   // the lawn below the White Palace's garden
    const n = Math.min(1, Math.max(0, (-32 - v) / 4)) * Math.min(1, Math.max(0, (v + 125) / 40)) * Math.min(1, Math.max(0, (u + 70) / 20)) * Math.min(1, Math.max(0, (95 - u) / 25)); if (n) tmp.lerp(C.lawn, 0.92 * n);   // the grass bank north-east of the palace (131, 167)
    const p = padAt(x, z); if (p && p.w > 0.5) tmp.lerp(C.pad, 0.6);
    const r = riverDist(x, z); if (r < 3) tmp.lerp(C.bed, 1 - r / 3);
  } else {
    tmp.copy(C.city);
    if (ys > 1800) tmp.lerp(C.slope, Math.min(1, (ys - 1800) / 250));
    if (parkEdge < 25) tmp.lerp(C.park, 1 - parkEdge / 25);
  }
  if (slope > 0.6) tmp.lerp(C.rock, Math.min(1, (slope - 0.6) * 1.5));
  if (ys > 2750) tmp.lerp(C.snow, Math.min(1, (ys - 2750) / 350) * (slope > 1.2 ? 0.5 : 1));
  return tmp;
}

function nearMesh(mat) {
  const { x0, x1, z0, z1, step } = NEAR_BOX, nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * step, z = z0 + j * step, q = palaceGround(x, z), v = greenGround(x, z);
    H[j * nx + i] = groundY(x, z) - (q && q.d === 0 ? (q.inner > 7.2 ? 1.1 : 0.12) : v && v.d === 0 ? (v.inner > 7.2 ? 0.8 : 0.28) : 0);   // sunk under the fine ground round the White Palace (forecourt.js)
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = x0 + i * step, z = z0 + j * step, y = H[k];
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    const hx = H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)], hz = H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i];
    const slope = Math.hypot(hx, hz) / (2 * step);
    const inPark = insidePoly(BOUNDARY, x, z);
    const c = colourAt(x, z, y, slope, inPark, inPark ? 0 : distToPoly(BOUNDARY, x, z));
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let n = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    // split each cell along its flatter diagonal
    if (Math.abs(H[a] - H[d]) < Math.abs(H[b] - H[c])) { idx[n++] = a; idx[n++] = c; idx[n++] = d; idx[n++] = a; idx[n++] = d; idx[n++] = b; }
    else { idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d; }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(idx, 1));
  g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  const m = new Mesh(g, mat); m.name = 'terrain-near'; m.receiveShadow = true;
  return m;
}

function farMesh(mat) {
  const { x0, dx, nx, z0, dz, nz } = FAR, B = NEAR_BOX, M = 150;
  const pos = [], col = [], idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * dx, z = z0 + j * dz;
    const inNear = x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1;
    const y = demHeight(x, z) - (inNear ? 3 : 0);   // tucked under the near mesh where they overlap
    pos.push(x, y, z);
    const yl = demHeight(x + dx, z) - demHeight(x - dx, z), yz = demHeight(x, z + dz) - demHeight(x, z - dz);
    const c = colourAt(x, z, y, Math.hypot(yl, yz) / (2 * dx), false, insidePoly(BOUNDARY, x, z) ? 0 : 1e3);
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const qx0 = x0 + i * dx, qz0 = z0 + j * dz;
    if (qx0 > B.x0 + M && qx0 + dx < B.x1 - M && qz0 > B.z0 + M && qz0 + dz < B.z1 - M) continue;   // well inside the near mesh
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, d, a, d, b);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new Mesh(g, mat); m.name = 'terrain-far'; m.receiveShadow = false;
  return m;
}

export function build(ctx = {}) {
  const mat = ctx.groundMat || groundMaterial();
  const g = new Group(); g.name = 'terrain';
  const near = nearMesh(mat), farM = farMesh(mat);
  g.add(near, farM);
  g.userData.near = near; g.userData.far = farM;
  return g;
}
