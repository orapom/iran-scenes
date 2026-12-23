// From the collected masses, stones and tufts of the rooms to meshes; and one part of them alone, for the part viewer.
import { Group, Mesh, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color, MeshStandardMaterial } from 'three';
import { groundY as ground0 } from '../site.js';
import { Mass, cobble, block } from './walls.js';
import { rubbleMat } from './rubble-tex.js';
import { tuftGeometry, swayMat } from '../landscape.js';

export const cached = () => { const G = new Map(); return (x, z) => { const k = Math.round(x * 20) * 1000003 + Math.round(z * 20); let v = G.get(k); if (v === undefined) G.set(k, v = ground0(x, z)); return v; }; };
export function finish(B, G, stone, mat) {
  const w = new Mesh(B.geometry(), mat); w.name = 'rooms-walls'; w.castShadow = w.receiveShadow = true; G.add(w);
  const M = new Matrix4(), q = new Quaternion(), e = new Euler(), P = new Vector3(), S = new Vector3(), c = new Color(), near = (s) => Math.hypot(s[0] - 2, s[2]) < 26, loose = B.stones.filter((s) => !s[11]), set = B.stones.filter((s) => s[11]);
  for (const [det, L] of [['block', set], [1, loose.filter((s) => near(s) && s[3] > 0.17)], [0, loose.filter((s) => !(near(s) && s[3] > 0.17))]]   // (the small and the far ones a few faces only)
    ) for (let v = 0; v < 4; v++) { const l = L.filter((_, i) => i % 4 === v); if (!l.length) continue; const m = new InstancedMesh(det === 'block' ? block(v) : cobble(v + 3 + det * 5, det), stone, l.length); l.forEach(([x, y, z, sx, sy, sz, a, b, g, t, k], i) => { M.compose(P.set(x, y, z), q.setFromEuler(e.set(a, b, g)), S.set(sx, sy, sz)); m.setMatrixAt(i, M); m.setColorAt(i, k < 0.14 ? c.setRGB(t * 0.94, t * 0.74, t * 0.52) : k < 0.42 ? c.setRGB(t * 0.76, t * 0.7, t * 0.61) : c.setRGB(t * 0.98, t * 0.86, t * 0.7)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'rooms-stones'; G.add(m); }
  if (B.tufts.length) { const m = new InstancedMesh(tuftGeometry(B.rnd, 22, 0.05, 0.25, 0.0065, 0.2), swayMat(), B.tufts.length); B.tufts.forEach(([x, y, z, s, a, green], i) => { M.compose(P.set(x, y, z), q.setFromEuler(e.set(0, a, 0)), S.set(s, s * (0.75 + (i % 5) * 0.14), s)); m.setMatrixAt(i, M); c.setRGB(0.8, 0.68, 0.4); if (green) c.lerp(new Color(0.3, 0.4, 0.13), 0.8); m.setColorAt(i, c.multiplyScalar(0.8 + (i % 7) * 0.05)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'rooms-grass'; G.add(m); }
}
export const plain = () => new MeshStandardMaterial({ color: '#efe3ce', roughness: 0.93 });   // the loose stones' own when no scene lends one
export function alone(fn, ctx = {}) { const G = new Group(), B = new Mass(ctx.rng ? ctx.rng(2664) : Math.random, cached()), mat = rubbleMat(), stone = ctx.stone || plain(), g = fn(B, stone); if (g) G.add(g); finish(B, G, stone, mat); return G; }
