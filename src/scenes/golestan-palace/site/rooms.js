// What the halls of the main palace share: a bin of interior geometry laid on the interior atlas (one mesh for what is
// seen, one for what is walked on), chandeliers, and the palace's light list.
import { Group, Mesh, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry, CylinderGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, slab, plate, rect, pierce } from '../geo.js';
import { interiorMaterial, lay, tint } from './interior.js';
import { lathe } from './kit.js';
import { FLOOR1 } from './plan.js';

export const F1 = FLOOR1;
// the doors between the stair hall and the Salam Hall, d along the palace
export const DOOR = [-8.6, -6.3];
export const SAL = { s0: 2, s1: 45, d0: -21.5, d1: -0.8, mid: -11.15, half: 5.22, bay: 10.75, spring: 4.5 };
export const CHANDS = [0, 1, 2, 3].map((k) => [SAL.s0 + (k + 0.5) * SAL.bay, F1 + 5.0, SAL.mid]);
export const LIGHTS = [...CHANDS, [53.4, F1 + 3.6, -9], [53.4, F1 + 3.6, 1.7], [53.4, 3.2, -3]];
let mats = new WeakMap();
export const interior = (U) => { if (!mats.has(U)) mats.set(U, interiorMaterial(U, LIGHTS)); return mats.get(U); };

export function room() {
  const seen = [], walk = [], over = [],   // over: ceilings and vaults, which never stop a walker
     raw = (g) => (g.index ? g.toNonIndexed() : g);
  const R = {
    add(...g) { seen.push(...g.map(raw)); return R; },
    vault(...g) { over.push(...g.map(raw)); return R; },
    // a box in one cell's plain colour; a floor box (walked on) with the tile or carpet laid in metres
    box(cell, ...b) { seen.push(tint(box(...b), cell)); return R; },
    floor(cell, m, xa, xb, ya, yb, za, zb) { walk.push(tint(box(xa, xb, ya, yb - 0.004, za, zb), 'white')); for (let x = xa; x < xb - 0.01; x += m[0]) for (let z = za; z < zb - 0.01; z += m[1]) { const w = Math.min(m[0], xb - x), d = Math.min(m[1], zb - z); walk.push(lay(plate(rect(0, w, 0, d), [], 0).rotateX(-Math.PI / 2).translate(x, yb, z + d), cell, (px, py, pz) => [(px - x) / m[0], (z + d - pz) / m[1]])); } return R; },
    // an upright panel w wide and h high on a cell, its lower left corner at (x, y, z), facing by turn a; an arched hole cut out
    panel(cell, x, y, z, w, h, a = 0, hole = null, uv = [0, 1, 0, 1]) { for (const q of hole?.length ? pierce(0, w, 0, h, hole) : [rect(0, w, 0, h)]) seen.push(lay(plate(q, [], 0), cell, (px, py) => [uv[0] + px / w * (uv[1] - uv[0]), uv[2] + py / h * (uv[3] - uv[2])]).rotateY(a).translate(x, y, z)); return R; },
    ceiling(cell, xa, xb, y, za, zb, uv = 1) { over.push(lay(plate(rect(0, xb - xa, 0, zb - za), [], 0), cell, (px, py) => [px / (xb - xa) * uv, py / (zb - za) * uv]).rotateX(Math.PI / 2).translate(xa, y, za)); return R; },
    // a rail of turned balusters with a hand-rail, from a to b ([x, y, z] at the foot)
    rail(a, b, cell = 'gold', step = 0.2) { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / step)); for (let k = 0; k <= n; k++) { const t = k / n; seen.push(tint(lathe([[0.05, 0], [0.05, 0.08], [0.02, 0.14], [0.05, 0.36], [0.02, 0.6], [0.035, 0.82], [0.03, 0.9]], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 7), cell)); }
      const L = Math.hypot(l, b[1] - a[1]), g = box(-L / 2, L / 2, -0.04, 0.05, -0.06, 0.06); g.rotateZ(Math.atan2(b[1] - a[1], l)).rotateY(-Math.atan2(b[2] - a[2], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.93, (a[2] + b[2]) / 2); seen.push(tint(g, 'wood')); return R; },
    // a gilt chair in red velvet, turned by a; a vase of the profile P
    chair(x, y, z, a, k = 1) { const p = (g, c) => seen.push(tint(g.rotateY(a).scale(k, k, k).translate(x, y, z), c)); p(box(-0.27, 0.27, 0.36, 0.48, -0.25, 0.25), 'red'); p(box(-0.29, 0.29, 0.3, 0.37, -0.27, 0.27), 'gold'); p(box(-0.24, 0.24, 0.55, 1.0, -0.27, -0.22), 'red'); p(box(-0.28, 0.28, 0.98, 1.06, -0.28, -0.21), 'gold'); for (const s of [-1, 1]) { p(box(s * 0.26 - 0.025, s * 0.26 + 0.025, 0, 1.0, -0.28, -0.22), 'gold'); p(box(s * 0.26 - 0.025, s * 0.26 + 0.025, 0, 0.36, 0.21, 0.26), 'gold'); p(box(s * 0.28 - 0.02, s * 0.28 + 0.02, 0.66, 0.7, -0.24, 0.16), 'gold'); p(box(s * 0.28 - 0.02, s * 0.28 + 0.02, 0.45, 0.68, 0.12, 0.16), 'gold'); } return R; },
    vase(x, y, z, h, cell = 'white') { const q = h / 2; seen.push(tint(lathe([[0, 0], [q * 0.42, 0], [q * 0.42, q * 0.12], [q * 0.16, q * 0.26]], x, y, z, 14), 'gold'), tint(lathe([[q * 0.16, q * 0.26], [q * 0.5, q * 0.75], [q * 0.58, q * 1.15], [q * 0.4, q * 1.5], [q * 0.24, q * 1.68]], x, y, z, 14), cell), tint(lathe([[q * 0.24, q * 1.68], [q * 0.24, q * 1.8], [q * 0.44, q * 2], [q * 0.38, q * 2], [0, q * 1.85]], x, y, z, 14), 'gold')); return R; },
    // a wall across an arch: outline and holes in the wall's own (x, y), laid on a cell of w x h metres
    arch(cell, pts, holes, depth, w, h, a, x, y, z) { seen.push(lay(slab(pts, holes, 0, depth), cell, (px, py) => [Math.min(1, Math.max(0, px / w)), Math.min(1, Math.max(0, py / h))]).rotateY(a).translate(x, y, z)); return R; },
    build(U) { const G = new Group(), M = interior(U); for (const [n, l] of [['seen', seen], ['floor', walk], ['over', over]]) { if (!l.length) continue; for (const g of l) for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); const m = new Mesh(mergeGeometries(l), M); m.name = n; m.userData.noCollide = n === 'over'; G.add(m); } return G; },
  };
  return R;
}
// a groined vault: cross arches from the four edges, domed a little in the middle; f gives the cell's u, v
export function groin(cell, xa, xb, za, zb, y0, rise, dome = 0.4, n = 20) {
  const P = [], N = [], uv = [], q = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1, a = Math.sqrt(Math.max(0, 1 - u * u)), b = Math.sqrt(Math.max(0, 1 - v * v)), m = Math.max(a, b), k = Math.max(0, 1 - (u * u + v * v)); return [xa + (u + 1) / 2 * (xb - xa), y0 + rise * m + dome * k * k, za + (v + 1) / 2 * (zb - za)]; };
  const nor = (i, j) => { const e = 0.25, a = q(Math.max(0, i - e), j), b = q(Math.min(n, i + e), j), c = q(i, Math.max(0, j - e)), d = q(i, Math.min(n, j + e)), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1, s = y > 0 ? -1 : 1; return [x / l * s, y / l * s, z / l * s]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(...q(i + a, j + b)); N.push(...nor(i + a, j + b)); uv.push((i + a) / n, (j + b) / n); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); let k = 0; lay(g, cell, () => { const o = [uv[k], uv[k + 1]]; k += 2; return o; }); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); return g;
}
// crystal chandeliers with candle lamps in three tiers: spots [x, y (the bowl), z, scale, y of the ceiling]
export function chandeliers(spots) {
  const glass = [lathe([[0, -0.75], [0.1, -0.72], [0.05, -0.6], [0.32, -0.4], [0.42, -0.2], [0.3, -0.05], [0.12, 0.1], [0.2, 0.3], [0.08, 0.5], [0.14, 0.75], [0.04, 0.95], [0, 1]], 0, 0, 0, 12)], flame = [];
  for (const [n, r, y] of [[16, 1.15, 0.05], [12, 0.8, 0.5], [7, 0.42, 0.9]]) for (let k = 0; k < n; k++) { const t = k / n * 6.2832, x = Math.cos(t) * r, z = Math.sin(t) * r;
    glass.push(new CylinderGeometry(0.018, 0.018, r, 4).rotateZ(Math.PI / 2).translate(r / 2, y - 0.04, 0).rotateY(-t).toNonIndexed(), new CylinderGeometry(0.075, 0.025, 0.08, 7).translate(x, y, z).toNonIndexed(), new CylinderGeometry(0.02, 0.02, 0.18, 5).translate(x, y + 0.12, z).toNonIndexed(), new CylinderGeometry(0.03, 0.004, 0.22, 4).translate(x, y - 0.16, z).toNonIndexed(), new CylinderGeometry(0.02, 0.004, 0.14, 4).translate(x * 0.75, y - 0.14, z * 0.75).toNonIndexed());
    flame.push(new SphereGeometry(0.035, 6, 5).scale(1, 1.9, 1).translate(x, y + 0.27, z).toNonIndexed()); }
  const o = new Object3D(), G = new Group(), inst = (g, m) => { const I = new InstancedMesh(g, m, spots.length); spots.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.userData.noCollide = true; I.frustumCulled = false; G.add(I); };
  inst(mergeGeometries(glass), new MeshBasicMaterial({ color: 0xe6dcc4, fog: false, transparent: true, opacity: 0.55 })); inst(mergeGeometries(flame), new MeshBasicMaterial({ color: 0xfff3d2, fog: false }));
  const rods = new Mesh(mergeGeometries(spots.map(([x, y, z, s, top]) => new CylinderGeometry(0.02, 0.02, top - y - s * 0.9, 5).translate(x, (top + y + s * 0.9) / 2, z).toNonIndexed())), new MeshBasicMaterial({ color: 0x4a4030, fog: false })); G.add(rods); return G;
}
