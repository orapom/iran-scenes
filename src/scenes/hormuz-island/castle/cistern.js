// The castle's cistern (d10, d12): a dim, plastered, vaulted tank inside the southern platform, two aisles divided by square
// piers with round arches, two small windows high in the end wall, reached by a stair from a little arched doorway on top.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PointLight, DoubleSide, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CISTERN, YC, BLOCKS } from './site.js';
import { lay, crossVaults } from './church.js';

export const meta = {
  id: 'hormuz-island/castle-cistern', name: { fa: 'آب‌انبار قلعه', en: 'The castle\'s cistern' }, kind: 'building', place: 'hormuz-island', made: 'code',
  size: { w: 27.6, d: 7, h: 9 }, sources: ['places/hormuz-island/NOTES.md#castle'], budget: { tris: 20000 },
};
const strip = (g) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); return f; };
export function build() {
  const R = CISTERN, g = lay(new Group(), R), F = R.floor, t = R.t, W = R.W, L = R.L, T = YC + BLOCKS.terrace.h, m = new MeshStandardMaterial({ color: '#8a8268', roughness: 0.9, side: DoubleSide });
  const G = [], P = [], S = [], box = (A, w, h, d, x, y, z) => A.push(strip(new BoxGeometry(w, h, d).translate(x, y, z)));
  const hW = R.roof - F + 0.4, y = F - 0.4 + hW / 2, dw = R.door[1] - R.door[0];
  box(G, L, hW, t, L / 2, y, t / 2); box(G, L, hW, t, L / 2, y, W - t / 2); box(G, t, hW, W, L - t / 2, y, W / 2);
  box(G, t, hW, R.door[0], t / 2, y, R.door[0] / 2); box(G, t, hW, W - R.door[1], t / 2, y, (W + R.door[1]) / 2); box(G, t, R.roof - F - 2.4, dw, t / 2, (R.roof + F + 2.4) / 2, W / 2);
  for (const z of [R.door[0] - 0.2, R.door[1] + 0.2]) box(G, R.stair, T - F + 0.4, 0.4, -R.stair / 2, (T + F) / 2, z);
  const n = Math.round((T - F) / 0.18), run = R.stair - 0.9; for (let i = 0; i < n; i++) box(S, run / n + 0.02, 0.35, dw, -R.stair + run * (i + 0.5) / n, T - 0.18 * i - 0.27, W / 2);
  // piers down the middle, and the arches between them
  const nb = 4, bx = (L - 2 * t) / nb, bz = (W - 2 * t) / 2, spring = F + 2.7, rise = 1.5;
  for (let i = 1; i < nb; i++) { box(P, 0.8, 2.75, 0.8, t + i * bx, F + 1.37, W / 2); box(P, 0.95, 0.16, 0.95, t + i * bx, F + 2.7, W / 2); }
  const walls = new Mesh(mergeGeometries(G), m), piers = new Mesh(mergeGeometries(P), m), steps = new Mesh(mergeGeometries(S), m), vault = new Mesh(crossVaults({ x0: t, z0: t, bx, bz, nx: nb, nz: 2, spring, rise, N: 12 }), m);
  const floor = new Mesh(new BoxGeometry(L + 0.8, 0.2, W).translate(L / 2 - 0.4, F - 0.1, W / 2), new MeshStandardMaterial({ color: '#7a6350', roughness: 0.8 }));
  // two little windows glow high in the far wall
  const win = new Mesh(mergeGeometries([-1, 1].map((s) => strip(new BoxGeometry(0.04, 0.5, 0.42).translate(L - t - 0.02, F + 3.1, W / 2 + s * 1.3)))), new MeshStandardMaterial({ color: '#000000', emissive: '#fff4dc', emissiveIntensity: 1 }));
  // the doorway on top of the platform: a whitewashed arch round the head of the stair
  const arch = new Mesh(mergeGeometries([strip(new TorusGeometry(1.0, 0.32, 8, 18, Math.PI).rotateY(Math.PI / 2).translate(-R.stair + 0.1, T + 1.35, W / 2)), strip(new BoxGeometry(0.64, 1.45, 0.62).translate(-R.stair + 0.1, T + 0.65, W / 2 - 1.05)), strip(new BoxGeometry(0.64, 1.45, 0.62).translate(-R.stair + 0.1, T + 0.65, W / 2 + 1.05))]), new MeshStandardMaterial({ color: '#cdb9a6', roughness: 0.95 }));
  for (const o of [walls, steps, piers, vault, arch]) o.castShadow = o.receiveShadow = true; floor.receiveShadow = true;
  const lamp = new PointLight('#f4ecc8', 13, 24, 1.3); lamp.position.set(L * 0.6, F + 2.9, W * 0.3);
  g.add(walls, steps, piers, vault, floor, win, arch, lamp);
  g.userData.ground = [floor, steps]; g.userData.solids = [walls, piers];
  g.userData.applyColors = (col, night) => { win.material.emissiveIntensity = 1 - 0.97 * night; m.color.set('#8a8268').multiplyScalar(0.95 - 0.3 * night); floor.material.color.set('#7a6350').multiplyScalar(0.9 - 0.3 * night); };
  return g;
}
