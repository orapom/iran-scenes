// The church under the castle's court (d16): a low hall of three aisles sunk three metres into the ground, round columns with
// plain capitals, ribbed cross vaults, rubble walls, a floor of trodden red earth, a stair at the end with daylight falling in.
import { BufferGeometry, CylinderGeometry, BoxGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3, CatmullRomCurve3, TubeGeometry, PointLight, DoubleSide, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CHURCH, YC } from './site.js';

export const meta = {
  id: 'hormuz-island/castle-church', name: { fa: 'کلیسای قلعهٔ پرتغالی‌ها', en: 'The castle\'s church' }, kind: 'building', place: 'hormuz-island', made: 'code',
  size: { w: 28, d: 11.1, h: 4.6 }, sources: ['places/hormuz-island/NOTES.md#castle'], budget: { tris: 60000 },
};
// place a group whose x runs along the frame's u and z along its w
export function lay(g, R) { const [x0, z0] = [-R.n, -R.e]; g.position.set(x0, 0, z0); g.rotation.y = Math.atan2(R.a, -R.b); return g; }
// the vault over one bay: two pointed barrels crossing; x, z from -1 to 1
const lift = (t, k) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), k)));
export function crossVaults({ x0, z0, bx, bz, nx, nz, spring, rise, N = 14 }) {
  const pos = [], idx = [];
  for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
    const w = Array.isArray(bz) ? bz[b] : bz, zs = z0 + (Array.isArray(bz) ? bz.slice(0, b).reduce((s, v) => s + v, 0) : b * bz), k0 = pos.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const s = i / N * 2 - 1, t = j / N * 2 - 1; pos.push(x0 + (a + i / N) * bx, spring + rise * Math.max(lift(s, 1.75), lift(t, 1.75)), zs + w * j / N); }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = k0 + i * (N + 1) + j; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const strip = (g) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); return f; };
export function build({ stone } = {}) {
  const R = CHURCH, g = lay(new Group(), R), F = R.floor, t = R.t, W = R.W, L = R.L, plain = new MeshStandardMaterial({ color: '#a48c80', roughness: 0.95, side: DoubleSide });
  const wallM = stone || plain, inL = L - 2 * t, inW = W - 2 * t, spring = F + 2.15, rise = 1.55, side = 2.85, mid = inW - 2 * side, nb = 5, bx = inL / nb;
  const G = [], box = (w, h, d, x, y, z) => { const b = new BoxGeometry(w, h, d, Math.ceil(w), Math.ceil(h), Math.ceil(d)); b.translate(x, y, z); G.push(strip(b)); };
  // walls: long sides, the west end, and the east end round the door
  const hW = R.roof - F + 0.3, yW = F - 0.3 + hW / 2, dw = R.door[1] - R.door[0], dh = 2.2;
  box(L, hW, t, L / 2, yW, t / 2); box(L, hW, t, L / 2, yW, W - t / 2); box(t, hW, inW, L - t / 2, yW, W / 2);
  box(t, hW, R.door[0], t / 2, yW, R.door[0] / 2); box(t, hW, W - R.door[1], t / 2, yW, (W + R.door[1]) / 2); box(t, R.roof - F - dh, dw, t / 2, (R.roof + F + dh) / 2, W / 2);
  box(L + 0.3, 0.35, W + 0.3, L / 2, R.roof - 0.17, W / 2);                                             // the flat roof, a step above the court
  // the stairwell's side walls and its steps
  for (const z of [R.door[0] - 0.2, R.door[1] + 0.2]) box(R.stair, YC - F + 0.9, 0.4, -R.stair / 2, (YC + 0.5 + F - 0.4) / 2, z);
  const S = []; for (let i = 0; i < 17; i++) { const y = YC - 0.18 * i, u = -R.stair + (R.stair - 0.9) * (i + 0.5) / (( YC - F) / 0.18); if (y < F) break; S.push(strip(new BoxGeometry((R.stair - 0.9) / ((YC - F) / 0.18) + 0.02, 0.3, dw).translate(u, y - 0.24, W / 2))); }
  const walls = new Mesh(tint(mergeGeometries(G), 1), wallM); walls.castShadow = walls.receiveShadow = true;
  const floor = new Mesh(new BoxGeometry(L + 1, 0.2, W).translate(L / 2 - 0.5, F - 0.1, W / 2), new MeshStandardMaterial({ color: '#a0685c', roughness: 1 })); floor.receiveShadow = true;
  const V = new Mesh(crossVaults({ x0: t, z0: t, bx, bz: [side, mid, side], nx: nb, nz: 3, spring, rise }), plain); V.receiveShadow = true;
  // columns: a drum of two or three blocks, a ring, a flaring capital and its square slab; half columns against the walls
  const cs = [], rib = [];
  const colAt = (x, z) => { for (const [r0, r1, h, y] of [[0.36, 0.34, 1.75, 0], [0.4, 0.4, 0.08, 1.72], [0.46, 0.36, 0.24, 1.78]]) cs.push(strip(new CylinderGeometry(r0, r1, h, 20).translate(x, F + y + h / 2, z))); const s = new BoxGeometry(1.0, 0.14, 1.0).translate(x, F + 2.08, z); cs.push(strip(s)); };
  for (let i = 0; i <= nb; i++) for (const z of [t + side, W - t - side]) if (i > 0 && i < nb) colAt(t + i * bx, z);
  // ribs: along the bays' edges and diagonals
  const tube = (P, r) => rib.push(strip(new TubeGeometry(new CatmullRomCurve3(P), 14, r, 6)));
  const zs = [t, t + side, W - t - side, W - t];
  for (let i = 0; i <= nb; i++) for (let j = 0; j < 3; j++) { const x = Math.min(L - t - 0.05, Math.max(t + 0.05, t + i * bx)); tube(Array.from({ length: 13 }, (_, k) => { const s = k / 6 - 1; return new Vector3(x, spring + rise * lift(s, 1.75) - 0.04, zs[j] + (zs[j + 1] - zs[j]) * k / 12); }), 0.17); }
  for (const z of [zs[1], zs[2]]) for (let i = 0; i < nb; i++) tube(Array.from({ length: 13 }, (_, k) => new Vector3(t + (i + k / 12) * bx, spring + rise * lift(k / 6 - 1, 1.75) - 0.04, z)), 0.17);
  for (let i = 0; i < nb; i++) for (let j = 0; j < 3; j++) for (const d of [0, 1]) tube(Array.from({ length: 13 }, (_, k) => { const s = k / 6 - 1; return new Vector3(t + (i + k / 12) * bx, spring + rise * lift(s, 1.75) - 0.02, d ? zs[j + 1] - (zs[j + 1] - zs[j]) * k / 12 : zs[j] + (zs[j + 1] - zs[j]) * k / 12); }), 0.085);
  const cols = new Mesh(mergeGeometries(cs), plain), ribs = new Mesh(mergeGeometries(rib), plain); cols.castShadow = cols.receiveShadow = ribs.receiveShadow = true;
  const steps = new Mesh(tint(mergeGeometries(S), 1), wallM); steps.receiveShadow = true;
  g.add(walls, steps, floor, V, cols, ribs);
  g.userData.ground = [floor, steps]; g.userData.solids = [walls, cols];
  // little light gets in: everything under the roof is dimmed, and a lamp hangs in the nave
  const lamp = new PointLight('#fff0dc', 0, 26, 1.3); lamp.position.set(L * 0.55, F + 3.1, W / 2); g.add(lamp);
  g.userData.applyColors = (col, night) => { lamp.intensity = 17 + 5 * night; plain.color.set('#b39c8e').multiplyScalar(0.85 - 0.3 * night); floor.material.color.set('#b27f72').multiplyScalar(0.85 - 0.3 * night); };
  return g;
}
export function tint(g, c) { g.setAttribute('color', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(c), 3)); return g; }
