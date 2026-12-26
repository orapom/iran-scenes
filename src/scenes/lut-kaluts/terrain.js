// The land as a tree of square tiles: half-metre points near the eye, coarser and coarser out to 9 km. The tiles the
// set view sees are made at the start; the rest when the visitor turns or walks, a few a frame, the nearest first; a
// coarse tile stays until the finer ones that replace it are ready. Tile edges hang a skirt so no gap shows.
import { MeshStandardMaterial, PerspectiveCamera, BufferGeometry, BufferAttribute, Mesh, Group, Box3, Sphere, Vector3, Frustum, Matrix4 } from 'three';
import { through } from '../../through.js';

export const meta = {
  id: 'lut-kaluts/terrain', name: { fa: 'زمین لوت: کف شنی و دامنه‌های سیلتی', en: 'Land: sand floors and silt ramps' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  size: { w: 18000, d: 18000, h: 60 }, sources: ['places/lut-kaluts/NOTES.md#the-plan'], budget: { tris: 900000 },
};

const N = 48, W = N + 3, V = N + 1, ROOT = 9216, LEAF = 24;
let INDEX = null;
function index() {   // shared by all tiles: the grid, then the skirt round it
  if (INDEX) return INDEX; const ix = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * V + i, b = a + 1, c = a + V, d = c + 1; if ((i + j) & 1) ix.push(a, c, b, b, c, d); else ix.push(a, c, d, a, d, b); }
  const ring = []; for (let i = 0; i < N; i++) ring.push(i); for (let j = 0; j < N; j++) ring.push(j * V + N); for (let i = N; i > 0; i--) ring.push(N * V + i); for (let j = N; j > 0; j--) ring.push(j * V);
  for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length], c = V * V + k, d = V * V + (k + 1) % ring.length; ix.push(a, b, c, b, d, c); }
  INDEX = { attr: new BufferAttribute(new Uint16Array(ix), 1), ring }; return INDEX;
}

export function makeTerrain(...a) { return through(makeTerrainSteps(...a)); }
export function* makeTerrainSteps(ground, material, { split = 1.9 } = {}) {
  const group = new Group(); const { attr, ring } = index(); yield; const o = {}; const H = new Float32Array(W * W); yield; group.name = 'land'; yield;
  const nodes = new Map(); yield; let made = 0; yield;
  function tile(x, z, s) {
    const c = s / N, nv = V * V + ring.length, pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), mt = new Uint8Array(nv * 4);
    let lo = 1e9, hi = -1e9;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const inn = i > 0 && j > 0 && i < W - 1 && j < W - 1, h = H[j * W + i] = ground(x + (i - 1) * c, z + (j - 1) * c, o, c);
      if (inn) { const k = (j - 1) * V + i - 1; pos[k * 3] = x + (i - 1) * c; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z + (j - 1) * c; mt[k * 4] = o.rock * 255; mt[k * 4 + 1] = Math.min(1, o.ledge) * 255; mt[k * 4 + 2] = Math.min(1, Math.max(0, o.salt)) * 255; mt[k * 4 + 3] = 0; if (h < lo) lo = h; if (h > hi) hi = h; }
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const q = (j + 1) * W + i + 1, dx = (H[q - 1] - H[q + 1]) / (2 * c), dz = (H[q - W] - H[q + W]) / (2 * c), l = 127 / Math.hypot(dx, 1, dz), k = (j * V + i) * 4; nor[k] = dx * l; nor[k + 1] = l; nor[k + 2] = dz * l; }
    const drop = Math.max(0.6, s * 0.03);
    ring.forEach((a, k) => { const b = V * V + k; pos[b * 3] = pos[a * 3]; pos[b * 3 + 1] = pos[a * 3 + 1] - drop; pos[b * 3 + 2] = pos[a * 3 + 2]; for (let e = 0; e < 4; e++) { nor[b * 4 + e] = nor[a * 4 + e]; mt[b * 4 + e] = mt[a * 4 + e]; } });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 4, true)); g.setAttribute('aMat', new BufferAttribute(mt, 4, true)); g.setIndex(attr);
    g.boundingBox = new Box3(new Vector3(x, lo - drop, z), new Vector3(x + s, hi, z + s)); g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere());
    const m = new Mesh(g, material); m.receiveShadow = true; m.castShadow = s < 400; m.visible = false; group.add(m); made++;
    return m;
  }
  const key = (x, z, s) => `${x},${z},${s}`; const box = new Box3(); const fr = new Frustum(); const pm = new Matrix4(); const eyeV = new Vector3(); yield;
  let want = []; let shown = new Set(); let clock = 0; let whole = false; yield;
  const node = (x, z, s) => nodes.get(key(x, z, s)); yield;
  function see(x, z, s) { box.min.set(x, -70, z); box.max.set(x + s, 110, z + s); return fr.intersectsBox(box); }
  // choose the tiles for this eye; what is missing goes on the wanted list, and its nearest made parent shows meanwhile
  function pick(x, z, s, out) {
    const dx = Math.max(x - eyeV.x, 0, eyeV.x - x - s), dz = Math.max(z - eyeV.z, 0, eyeV.z - z - s), d = Math.hypot(dx, dz, Math.max(0, eyeV.y - 30) * 0.8);
    if (!see(x, z, s)) { const n = node(x, z, s); if (n) { out.push(n); n.userData.t = clock; } return true; }
    if (s > LEAF && d < s * split) {
      const h = s / 2, sub = []; let ok = true;
      for (const [a, b] of [[x, z], [x + h, z], [x, z + h], [x + h, z + h]]) if (!pick(a, b, h, sub)) ok = false;
      if (ok) { out.push(...sub); return true; }
      const n = node(x, z, s); if (n) { out.push(n); n.userData.t = clock; return true; }
      if (!whole) want.push([d - s * 0.5 + (s < 100 ? 0 : -200), x, z, s]); return false;
    }
    const n = node(x, z, s); if (n) { out.push(n); n.userData.t = clock; return true; }
    want.push([d, x, z, s]); return false;
  }
  function update(camera, budget = 5, all = false) {
    clock++; camera.updateMatrixWorld(); eyeV.copy(camera.position); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    whole = all; let changed = false, t0 = performance.now();
    for (let pass = 0; pass < (all ? 12 : 1); pass++) {
      want = []; const out = [];
      for (const [x, z] of [[-ROOT, -ROOT], [0, -ROOT], [-ROOT, 0], [0, 0]]) pick(x, z, ROOT, out);
      const now = new Set(out); if (now.size !== shown.size || out.some((m) => !shown.has(m))) { for (const m of shown) m.visible = false; for (const m of now) m.visible = true; shown = now; changed = true; }
      if (!want.length) break;
      want.sort((a, b) => a[0] - b[0]);
      for (const [, x, z, s] of want) { const k = key(x, z, s); if (!nodes.has(k)) nodes.set(k, tile(x, z, s)); if (!all && performance.now() - t0 > budget) break; }
    }
    if (nodes.size > 900) for (const [k, m] of nodes) if (clock - m.userData.t > 600 && !shown.has(m)) { group.remove(m); m.geometry.dispose(); nodes.delete(k); }
    return changed;
  }
  return { group, update, stats: () => ({ tiles: nodes.size, shown: shown.size, made, wanted: want.length }) };
}

// alone, for the part viewer: one swelling tile
export function build() { const g = makeTerrain((x, z, o) => { o.rock = 1; o.ledge = o.salt = 0; return 3 * Math.sin(x * 0.02) * Math.cos(z * 0.015); }, new MeshStandardMaterial({ color: '#b08c70', roughness: 1 })); const c = new PerspectiveCamera(60, 1.5, 0.3, 3000); c.position.set(0, 60, 120); c.lookAt(0, 0, 0); g.update(c, 0, true); return g.group; }
