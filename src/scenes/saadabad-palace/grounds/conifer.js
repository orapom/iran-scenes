// The park's dark conifers: cedars and spruces with level, slightly drooping sprays in tiers down to the ground
// (trees-023, 039; white-palace-037, 158, 264: 10-16 m).
import { Mesh, Group, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';
import { TreeSoup } from './plane-tree.js';

export const meta = {
  id: 'saadabad-palace/conifer', name: { fa: 'سرو و کاج نوئل', en: 'Cedar and spruce' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 8, d: 8, h: 14 },
  sources: ['places/saadabad-palace/refs/trees (023, 039)', 'places/saadabad-palace/refs/white-palace (037, 158, 167, 264)'], budget: { tris: 900 },
};
export function coniferGeometry(seed = 1, lod = 0) {
  const r = rng(seed * 131 + 7), W = new TreeSoup(), L = new TreeSoup(), H = 14, N = lod ? 34 : 190; W.limb(new Vector3(0, 0, 0), new Vector3(0, H * 0.97, 0), 0.24, 0.02, lod ? 5 : 8);
  for (let i = 0; i < N; i++) {
    const t = (i + r() * 0.8) / N, y = 0.7 + (H - 0.9) * t, R = (3.9 * (1 - t) ** 0.85 + 0.25) * (0.78 + 0.4 * r()), a = i * 2.39996 + r() * 0.5, droop = -0.28 + 0.55 * t + (r() - 0.5) * 0.2, out = new Vector3(Math.cos(a), droop, Math.sin(a)).normalize(), side = new Vector3(-Math.sin(a), (r() - 0.5) * 0.5, Math.cos(a)).normalize(), o = new Vector3(0, y, 0).addScaledVector(out, R * 0.52);
    const w = lod ? 1.15 : 0.62, b = 0.55 + 0.45 * r(), heart = new Vector3(0, y - 1.2, 0); L.card(o, out.clone().multiplyScalar(R * 0.5), side.multiplyScalar(Math.max(0.35, R * w * 0.62)), heart, [b, b, b]);
    if (!lod && i % 2) { const v = new Vector3().crossVectors(out, side).normalize().multiplyScalar(R * 0.2); L.card(o, out.clone().multiplyScalar(R * 0.46), v, heart, [b * 0.8, b * 0.8, b * 0.8]); }
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export const CONIFER_GREEN = [0x7f9378, 0x8a9b7f, 0x8fa59b, 0x76896c];
export function build() { const { wood, leaf } = coniferGeometry(1, 0), g = new Group(), m = new Mesh(wood, barkMaterial('conifer')), l = new Mesh(leaf, leafMaterial('conifer').clone()); l.material.color.set(CONIFER_GREEN[0]); m.castShadow = l.castShadow = true; g.add(m, l); return g; }
