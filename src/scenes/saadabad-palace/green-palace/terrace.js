// The paved terrace round the Green Palace: long grey pavers on every side, half a metre lower before the garden front, the round turquoise pool with its stone rim on the entrance's axis, the
// four cast-iron lamps and strips of lawn beside it (green-palace-003, 021, 059, 118, 148, 185). The pool stands where two solved photos see it (±1.5 m); OpenStreetMap draws it 3 m nearer the door.
import { InstancedMesh, Matrix4, MeshStandardMaterial, Mesh, CircleGeometry, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { U } from '../white-palace/stone.js';
import { softGlow } from '../white-palace/lanterns.js';
import { Soup } from '../white-palace/geo.js';
import { materials } from './stone.js';
import { placed, AREA, localLevel, POOL, POSTS, OUTLINE } from './plan.js';
import { insidePoly } from '../height.js';
import { lampSoups } from '../grounds/lamp-post.js';

export const meta = {
  id: 'saadabad-palace/green-palace-terrace', name: { fa: 'محوطه و حوض کاخ سبز', en: 'Green Palace: terrace and pool' },
  kind: 'terrain', place: 'saadabad-palace', made: 'code', size: { w: 44, d: 61, h: 4.2 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace (003, 021, 059, 118, 148, 185)'], budget: { tris: 22000 },
};
export const lawnAt = (x, z) => Math.abs(x) > 9.4 && z > 17.6;
export function build() {
  const M = materials(), g = placed('green-palace-terrace'), p = new Soup(), l = new Soup(), k = new Soup(), w = new Soup(), s = 1, Y = (x, z) => localLevel(x, z) + 0.03; k.ao = 1;
  for (let x = AREA.x0; x < AREA.x1; x += s) for (let z = AREA.z0; z < AREA.z1; z += s) { const c = [x + s / 2, z + s / 2]; if (insidePoly(OUTLINE, ...c) && [[x, z], [x + s, z], [x + s, z + s], [x, z + s]].every((q) => insidePoly(OUTLINE, ...q))) continue; const S = lawnAt(...c) ? l : p, q = [[x, z + s], [x + s, z + s], [x + s, z], [x, z]]; let ao = 1; if (Math.min(...OUTLINE.map((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(c[0] - a[0] - dx * t, c[1] - a[1] - dz * t); })) < 1) ao = 0.82; S.ao = ao; S.quad(...q.map(([a, b]) => [a, Y(a, b), b]), q.map(([a, b]) => (S === l ? [a, b] : [b, a]))); }
  // the pool's rim and lining
  const R = POOL.r, n = 56; k.lathe(POOL.x, POOL.z, [[R + 0.42, 0], [R + 0.42, 0.2], [R + 0.38, 0.24], [R + 0.02, 0.24]], n); w.lathe(POOL.x, POOL.z, [[R + 0.02, 0.24], [R + 0.02, 0.0]], n); const water = new Mesh(new CircleGeometry(R + 0.03, n), new MeshStandardMaterial({ color: 0x55c9c4, roughness: 0.08, metalness: 0.02 })); water.rotation.x = -Math.PI / 2; water.position.set(POOL.x, 0.13, POOL.z); water.name = 'gp-pool-water'; water.receiveShadow = true;
  // kerbs of the lawns
  for (const q of [-1, 1]) { k.box(q > 0 ? 9.3 : -9.5, 0, 17.5, q > 0 ? 9.5 : -9.3, 0.13, AREA.z1); const a = q > 0 ? 9.5 : AREA.x0, b = q > 0 ? AREA.x1 : -9.5; k.box(a, 0, 17.5, b, 0.13, 17.7); }
  // the terrace's edge: a stone kerb reaching down into the ground
  const A = AREA, side = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2); for (let i = 0; i < n; i++) { const f = (t) => [x0 + ((x1 - x0) * t) / n, z0 + ((z1 - z0) * t) / n], [a, c] = f(i), [b, d] = f(i + 1), y = localLevel((a + b) / 2, (c + d) / 2) + 0.06; k.box(Math.min(a, b) - (z0 === z1 ? 0 : 0.15), y - 0.7, Math.min(c, d) - (x0 === x1 ? 0 : 0.15), Math.max(a, b) + (z0 === z1 ? 0 : 0.15), y, Math.max(c, d) + (x0 === x1 ? 0 : 0.15)); } }; side(A.x0, A.z0, A.x1, A.z0); side(A.x0, A.z0, A.x0, A.z1); side(A.x1, A.z0, A.x1, A.z1);
  const P = p.mesh(M.paver, 'gp-paving'), L = l.mesh(M.lawn, 'gp-lawn'); P.castShadow = L.castShadow = false; g.add(P, L, k.mesh(M.trim, 'gp-kerbs'), w.mesh(M.pool, 'gp-pool'), water); g.userData.ground = [P, L];
  const S = lampSoups(), m = new Matrix4(); for (const [key, mat] of [['I', M.iron], ['G', M.lamp], ['Au', M.gilt]]) { const q = new InstancedMesh(S[key].geometry(), mat, POSTS.length); POSTS.forEach(([x, z], i) => { m.makeRotationY(i * 0.9); m.setPosition(x, localLevel(x, z), z); q.setMatrixAt(i, m); }); q.castShadow = true; q.name = `gp-lamp-${key}`; q.computeBoundingSphere(); g.add(q); }
  const mat = new SpriteMaterial({ map: softGlow(), color: 0xffd9a0, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }), sp = POSTS.map(([x, z]) => { const s = new Sprite(mat); s.position.set(x, localLevel(x, z) + 3.2, z); s.scale.setScalar(2); s.visible = false; g.add(s); return s; }); g.userData.applyColors = () => { const n = U.uNight.value; mat.opacity = 0.6 * n; for (const s of sp) s.visible = n > 0.02; };
  return g;
}
