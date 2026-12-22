// The great spruce at the south-east of the forecourt, whose branches hang into the right of the classic photo
// (white-palace-167; also 037, 121): one tree, close to the eye, so it has real boughs: each bows down from the trunk and
// lifts at its tip, close-set twigs hanging from it and from its side branches like combs; the crown starts above head height.
import { Mesh, Group, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';
import { TreeSoup } from './plane-tree.js';
import { placed } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/spruce', name: { fa: 'کاج نوئل کنار محوطه', en: 'The great spruce by the forecourt' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 10, d: 10, h: 17 },
  sources: ['places/saadabad-palace/refs/white-palace (037, 121, 167)'], budget: { tris: 48000 },
};
export const SPRUCE = { x: 48.9, z: 4.4, h: 17 };       // building frame: along 167's right edge, behind the lamp
const CELL = [[0.004, 0.496], [0.504, 0.996]];   // the texture's two cells: hanging comb, flat spray (foliage.js)
export function spruceGeometry() {
  const r = rng(167), W = new TreeSoup(), L = new TreeSoup(), H = SPRUCE.h, V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0); W.limb(V(0, 0, 0), V(0, H * 0.98, 0), 0.3, 0.02, 10);
  const card = (cell, o, X, Y, heart, b) => { const n = L.u.length; L.card(o, X, Y, heart, [b, b, b * 0.96]); const [u0, u1] = CELL[cell]; for (let i = n; i < L.u.length; i += 2) L.u[i] = u0 + (u1 - u0) * L.u[i]; };
  const N = 210, Y0 = 1.9;
  for (let i = 0; i < N; i++) {
    // a bough: out level, sagging in the middle, its end lifting; the lower ones long, the upper ones rising
    const t = (i + r() * 0.8) / N, y = Y0 + (H - Y0 - 0.4) * t, R = (4.7 * (1 - t) ** 0.7 + 0.3) * (0.62 + 0.46 * r()), a = i * 2.39996 + r() * 0.4, ca = Math.cos(a), sa = Math.sin(a), sag = (0.16 - 0.30 * t) * R * 0.5, lift = (r() - 0.45) * 0.42;
    const at = (s) => V(ca * R * s, y - sag * Math.sin(s * 2.6) + (0.16 * (0.5 + t) * s * s + lift * s) * R, sa * R * s), side = V(-sa, 0, ca), K = 4, heart = V(0, y - 1.6, 0);
    for (let k = 0; k < K; k++) W.limb(at(k / K), at((k + 1) / K), 0.045 * (1 - k / K) + 0.008, 0.045 * (1 - (k + 1) / K) + 0.006, 4);
    const dark = (s) => 0.16 + 0.84 * Math.min(1, Math.max(0, (s * R - R * 0.42) / (R * 0.5))) ** 1.3;   // deep shade inside the crown
    // the twigs hanging from the bough itself, then the side branches with theirs
    const comb = (p, q, h, b) => { const d = q.clone().sub(p), len = d.length(), o = p.clone().add(q).multiplyScalar(0.5), n = new Vector3().crossVectors(d, UP).normalize(), dn = UP.clone().addScaledVector(n, (r() - 0.5) * 1.5).normalize().multiplyScalar(h / 2); card(0, o.sub(dn), d.multiplyScalar(0.5 + 0.03 / len), dn, heart, b); };
    const Q = Math.max(3, Math.round(R * 2)); for (let k = 0; k < Q; k++) { const s = 0.14 + 0.82 * k / Q; comb(at(s), at(s + 0.86 / Q), (0.20 + 0.20 * r()) * (1 - 0.35 * s), dark(s) * (0.75 + 0.3 * r())); }
    const M = Math.round(4 + R * 3.4);
    for (let m = 0; m < M; m++) {
      const s = 0.22 + 0.76 * (m + r() * 0.6) / M, p = at(s), fw = at(Math.min(1, s + 0.06)).sub(at(s - 0.04)).normalize(), k = m % 2 ? 1 : -1, len = (0.30 + 0.85 * (1 - s) ** 0.7) * (0.75 + 0.45 * r()) * (0.55 + 0.45 * Math.min(1, R / 3)), dir = side.clone().multiplyScalar(k * 0.85).addScaledVector(fw, 0.62).add(V(0, 0.10 - 0.5 * r(), 0)).normalize(), e = p.clone().addScaledVector(dir, len), mid = p.clone().lerp(e, 0.5), b = dark(s + 0.12) * (0.65 + 0.45 * r()), h = (0.17 + 0.20 * r()) * (1 - 0.3 * s);
      comb(p, mid, h, b * 0.85); comb(mid, e, h * 0.8, b);
      card(1, p.clone().lerp(e, 0.55), dir.clone().multiplyScalar(len * 0.56), new Vector3().crossVectors(dir, UP).normalize().multiplyScalar(len * 0.24), heart, b);
    }
    // the bough's end, a brush seen from every side
    const td = at(1).sub(at(0.84)).normalize(), tip = at(0.95); card(1, tip, td.clone().multiplyScalar(0.34), side.clone().multiplyScalar(0.17), heart, 0.95); card(1, tip, td.multiplyScalar(0.34), V(0, 0.16, 0), heart, 0.9);
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export function build(ctx) {
  const q = spruceGeometry(), g = placed('spruce'), t = new Group(), w = new Mesh(q.wood, barkMaterial('conifer')), l = new Mesh(q.leaf, leafMaterial('spruce')); w.castShadow = l.castShadow = l.receiveShadow = true;
  t.add(w, l); if (!ctx?.standalone) t.position.set(SPRUCE.x, localLevel(SPRUCE.x, SPRUCE.z) - 0.05, SPRUCE.z); t.rotation.y = 0.7; g.add(t); for (const m of [w, l]) m.userData.noCollide = true;
  g.userData.posts = [[SPRUCE.x, SPRUCE.z, 0.45]]; return g;
}
