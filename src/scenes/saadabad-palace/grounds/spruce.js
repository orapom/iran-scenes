// The great spruce at the south-east of the forecourt, whose branches hang into the right of the classic photo
// (white-palace-167; also 037, 121): one tree, close to the eye, so it has real boughs: each bows down from the trunk and
// lifts at its tip, with rows of needled twigs hanging from it on both sides.
import { Mesh, Group, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';
import { TreeSoup } from './plane-tree.js';
import { placed } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/spruce', name: { fa: 'کاج نوئل کنار محوطه', en: 'The great spruce by the forecourt' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 11, d: 11, h: 17 },
  sources: ['places/saadabad-palace/refs/white-palace (037, 121, 167)'], budget: { tris: 34000 },
};
export const SPRUCE = { x: 48.9, z: 4.4, h: 17 };       // building frame: along 167's right edge, behind the lamp
export function spruceGeometry() {
  const r = rng(167), W = new TreeSoup(), L = new TreeSoup(), H = SPRUCE.h, V = (x, y, z) => new Vector3(x, y, z); W.limb(V(0, 0, 0), V(0, H * 0.98, 0), 0.3, 0.02, 10);
  const N = 150;
  for (let i = 0; i < N; i++) {
    const t = (i + r() * 0.8) / N, y = 0.9 + (H - 1.2) * t, R = (5.3 * (1 - t) ** 0.8 + 0.3) * (0.72 + 0.42 * r()), a = i * 2.39996 + r() * 0.4, ca = Math.cos(a), sa = Math.sin(a), sag = (0.30 - 0.42 * t) * R * 0.55;
    const at = (s) => V(ca * R * s, y - sag * Math.sin(s * 2.4) + 0.10 * R * s * s * (0.4 + t), sa * R * s), side = V(-sa, 0, ca), K = 5;
    for (let k = 0; k < K; k++) W.limb(at(k / K), at((k + 1) / K), 0.05 * (1 - k / K) + 0.012, 0.05 * (1 - (k + 1) / K) + 0.008, 4);
    const M = Math.round(6 + R * 5), heart = V(0, y - 1.4, 0);
    for (let m = 0; m < M; m++) {
      const s = 0.2 + 0.8 * (m + r() * 0.7) / M, p = at(s), q = at(Math.min(1, s + 0.08)).sub(at(s - 0.05)).normalize(), k = m % 2 ? 1 : -1, len = (0.34 + 0.5 * (1 - s) ** 0.6) * (0.75 + 0.5 * r()) * (0.6 + 0.4 * Math.min(1, R / 3)), dir = side.clone().multiplyScalar(k * (0.75 + 0.3 * r())).addScaledVector(q, 0.65).add(V(0, -0.28 - 0.3 * r(), 0)).normalize(), b = (0.5 + 0.5 * r()) * (0.55 + 0.45 * s);
      const up = V(0, 1, 0), w = new Vector3().crossVectors(dir, up).normalize(), w2 = new Vector3().crossVectors(dir, w).normalize(), o = p.clone().addScaledVector(dir, len * 0.5);
      L.card(o, dir.clone().multiplyScalar(len * 0.55), w.multiplyScalar(len * 0.36), heart, [b, b, b]); L.card(o, dir.clone().multiplyScalar(len * 0.55), w2.multiplyScalar(len * 0.3), heart, [b * 0.85, b * 0.85, b * 0.85]);
    }
    const tip = at(0.93), td = at(1).sub(at(0.85)).normalize(); L.card(tip, td.clone().multiplyScalar(0.36), side.clone().multiplyScalar(0.2), heart, [1, 1, 1]); L.card(tip, td.multiplyScalar(0.36), V(0, 0.18, 0), heart, [0.9, 0.9, 0.9]);
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export function build(ctx) {
  const q = spruceGeometry(), g = placed('spruce'), t = new Group(), w = new Mesh(q.wood, barkMaterial('conifer')), l = new Mesh(q.leaf, leafMaterial('spruce')); w.castShadow = l.castShadow = l.receiveShadow = true;
  t.add(w, l); if (!ctx?.standalone) t.position.set(SPRUCE.x, localLevel(SPRUCE.x, SPRUCE.z) - 0.05, SPRUCE.z); t.rotation.y = 0.7; g.add(t); for (const m of [w, l]) m.userData.noCollide = true;
  g.userData.posts = [[SPRUCE.x, SPRUCE.z, 0.45]]; return g;
}
