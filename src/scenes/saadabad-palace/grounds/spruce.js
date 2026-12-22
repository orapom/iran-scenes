// The great spruce at the south-east of the forecourt, whose branches hang into the right of the classic photo
// (white-palace-167; also 037, 121): one tree, close to the eye, so it has real boughs: each bows down from the trunk and
// lifts at its tip; from it and from its side branches hang single twigs, round brushes of needles, in loose curtains; the ends' twigs point on and up. The crown starts above head height.
import { Mesh, Group, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';
import { TreeSoup } from './plane-tree.js';
import { placed } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/spruce', name: { fa: 'کاج نوئل کنار محوطه', en: 'The great spruce by the forecourt' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 10, d: 10, h: 17 },
  sources: ['places/saadabad-palace/refs/white-palace (037, 121, 167)'], budget: { tris: 120000 },
};
export const SPRUCE = { x: 48.9, z: 4.4, h: 17 };       // building frame: along 167's right edge, behind the lamp
export function spruceGeometry() {
  const r = rng(167), W = new TreeSoup(), L = new TreeSoup(), H = SPRUCE.h, V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0); W.limb(V(0, 0, 0), V(0, H * 0.98, 0), 0.3, 0.02, 10);
  // one twig: from p along d (its length), two crossed cards showing one of the texture's eight brushes; near the eye it reads as round
  const twig = (p, d, w, heart, b) => { const len = d.length(), o = p.clone().addScaledVector(d, 0.5), y = d.clone().multiplyScalar(-0.5), a = new Vector3().crossVectors(d, Math.abs(d.y) > len * 0.9 ? V(1, 0, 0) : UP).normalize(), c = new Vector3().crossVectors(d, a).normalize(), u0 = Math.floor(r() * 8) / 8; for (const k of [a, c]) { const n = L.u.length; L.card(o, k.multiplyScalar(w / 2), y, heart, [b, b, b * 0.94]); for (let i = n; i < L.u.length; i += 2) L.u[i] = u0 + (0.02 + 0.96 * L.u[i]) / 8; } };
  const N = 225, Y0 = 2.9;
  for (let i = 0; i < N; i++) {
    // a bough: out level, sagging in the middle, its end lifting; the lower ones long, the upper ones rising
    const t = (i + r() * 0.8) / N, y = Y0 + (H - Y0 - 0.4) * t, R = (4.7 * (1 - t) ** 0.7 + 0.3) * (0.62 + 0.46 * r()), a = i * 2.39996 + r() * 0.4, ca = Math.cos(a), sa = Math.sin(a), sag = (0.16 - 0.30 * t) * R * 0.5, lift = (r() - 0.45) * 0.42;
    const at = (s) => V(ca * R * s, y - sag * Math.sin(s * 2.6) + (0.16 * (0.5 + t) * s * s + lift * s) * R, sa * R * s), side = V(-sa, 0, ca), K = 4, heart = V(0, y - 1.6, 0);
    for (let k = 0; k < K; k++) W.limb(at(k / K), at((k + 1) / K), 0.045 * (1 - k / K) + 0.008, 0.045 * (1 - (k + 1) / K) + 0.006, 4);
    const dark = (s) => 0.16 + 0.84 * Math.min(1, Math.max(0, (s * R - R * 0.42) / (R * 0.5))) ** 1.3;   // deep shade inside the crown
    // twigs along a branch from p to q: most hang, some stand out to the sides, those near its end point on; q's own twig ends it
    const dress = (P, len, n, b0, b1, w) => { for (let k = 0; k < n; k++) { const s = (k + r() * 0.8) / n, p = P(s), fw = P(Math.min(1, s + 0.05)).sub(P(Math.max(0, s - 0.05))).normalize(), sd = new Vector3().crossVectors(fw, UP).normalize().multiplyScalar(k % 2 ? 1 : -1), end = s ** 3, h = r(), d = V(0, -1, 0).multiplyScalar((h < 0.62 ? 0.9 : 0.15) * (1 - end)).addScaledVector(sd, (h < 0.62 ? 0.25 : 0.85) * (0.6 + 0.6 * r())).addScaledVector(fw, 0.35 + 0.9 * end).add(V((r() - 0.5) * 0.4, (r() - 0.35) * 0.35, (r() - 0.5) * 0.4)).normalize(); twig(p, d.multiplyScalar(w * (3.2 + 3.4 * r()) * (1 - 0.25 * end)), w * (0.85 + 0.3 * r()), heart, (b0 + (b1 - b0) * s) * (0.72 + 0.5 * r())); } };
    const bough = (s) => at(0.12 + 0.88 * s); dress(bough, R, Math.round(R * 13), dark(0.2), 1, 0.052);
    const M = Math.round(3 + R * 3.6);
    for (let m = 0; m < M; m++) {
      const s = 0.18 + 0.78 * (m + r() * 0.6) / M, p = at(s), fw = at(Math.min(1, s + 0.06)).sub(at(s - 0.04)).normalize(), k = m % 2 ? 1 : -1, len = (0.25 + 1.0 * (1 - s) ** 0.7) * (0.7 + 0.6 * r()) * (0.55 + 0.45 * Math.min(1, R / 3)), dir = side.clone().multiplyScalar(k * 0.85).addScaledVector(fw, 0.62).add(V(0, 0.12 - 0.55 * r(), 0)).normalize(), e = p.clone().addScaledVector(dir, len), P = (q) => p.clone().lerp(e, q).add(V(0, -0.16 * len * Math.sin(q * 2.4), 0));
      W.limb(p, e.clone().add(V(0, -0.108 * len, 0)), 0.011, 0.005, 3); dress(P, len, Math.round(3 + len * 15), dark(s) * 0.8, dark(s + 0.15), 0.050);
    }
    const td = at(1).sub(at(0.84)).normalize(); twig(at(0.97), td.clone().multiplyScalar(0.3), 0.055, heart, 1); for (const k of [-1, 1]) twig(at(0.93), td.clone().addScaledVector(side, 0.55 * k).add(V(0, 0.2, 0)).normalize().multiplyScalar(0.24), 0.052, heart, 0.95);
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export function build(ctx) {
  const q = spruceGeometry(), g = placed('spruce'), t = new Group(), w = new Mesh(q.wood, barkMaterial('conifer')), l = new Mesh(q.leaf, leafMaterial('spruce')); w.castShadow = l.castShadow = l.receiveShadow = true;
  t.add(w, l); if (!ctx?.standalone) t.position.set(SPRUCE.x, localLevel(SPRUCE.x, SPRUCE.z) - 0.05, SPRUCE.z); t.rotation.y = 0.7; g.add(t); for (const m of [w, l]) m.userData.noCollide = true;
  g.userData.posts = [[SPRUCE.x, SPRUCE.z, 0.45]]; return g;
}
