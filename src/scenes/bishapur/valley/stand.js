// Very many plants of one kind: those round the visitor leaf by leaf, those farther off as pictures of the same trees on cards (gorge/impostor.js), set out anew a little at
// a time as one moves. A place has always the same plant. Helper of orchard.js and scrub.js, no shape of its own.
import { BufferAttribute, Color, Group, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import { card, farMat, photograph } from '../gorge/impostor.js';
import { willowMat } from '../gorge/willow.js';
import { LEAFLIT, crownGeo } from '../landscape.js';
const o = new Object3D(), c = new Color(), blob0 = { g: null }, shade = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
let leaf = null;
// make(k): near model k (unit: 1 high, crown radius 1); wide, tall: metres of a plant of size 1; col: its leaves' colour; max: [near, far]
export function* stand({ name, make, wide, tall, col, max, reach, dry = 0 }) {
  const near = [make(0)]; yield; near.push(make(1)); yield; const shot = yield* photograph(near, wide / tall), G = new Group(), mat = (leaf ||= willowMat()), far = farMat(shot, LEAFLIT); G.name = name;
  // edges of the pictures as part of a pixel, not all or nothing (the canvas draws several samples a pixel)
  { const was = far.onBeforeCompile; far.alphaToCoverage = true; far.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('if (tc.a * (1.0 + lod * 0.32) < 0.42) discard;', 'float al = tc.a * (1.0 + lod * 0.22); al = clamp((al - 0.42) / max(fwidth(al), 0.02) + 0.5, 0.0, 1.0); if (al < 0.03) discard; diffuseColor.a = al;'); }; const key = far.customProgramCacheKey; far.customProgramCacheKey = () => key() + '-soft'; }
  if (!blob0.g) { let s = 7; blob0.g = crownGeo(() => (s = (s * 16807) % 2147483647) / 2147483647, 5, 0.8, 0.75, 0.75, 0); blob0.g.scale(0.5, 0.4, 0.5); blob0.g.translate(0, 0.58, 0); }
  const mesh = (g, m, n) => { const q = new InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; q.userData.noCollide = true; q.name = name; q.setColorAt(0, c.setRGB(1, 1, 1)); G.add(q); return q; };
  const N = near.map((g) => { const q = mesh(g, mat, max[0]); q.castShadow = q.receiveShadow = true; return q; }), F = [0, 1].map((k) => { const q = mesh(card(k), far, max[1]); q.receiveShadow = true; return q; }), S = mesh(blob0.g, shade, 900); S.castShadow = true;
  // q: [x, z, size, turn, tone, y]
  const put = (m, q, flat = 1) => { if (m.count >= m.instanceMatrix.count) return; const w = wide * q[2], h = tall * q[2] * (0.88 + 0.24 * ((q[3] * 7.7) % 1)); o.position.set(q[0], q[5] - 0.04, q[1]); o.rotation.set(0, q[3] * 6.283, 0); o.scale.set(w, h * flat, w); o.updateMatrix(); m.setMatrixAt(m.count, o.matrix); const d = dry * ((q[3] * 13.1) % 1); m.setColorAt(m.count++, c.setRGB(col[0] + d * 0.12, col[1] + d * 0.05, col[2] + d * 0.02).multiplyScalar(q[4])); };
  return { group: G,
    // lists: an iterable of arrays; laid out anew round (x, z)
    *set(lists, x, z) { const K = [[], []], A = [[], []], B = []; let t = performance.now(); for (const L of lists) { for (const q of L) { const d = Math.hypot(q[0] - x, q[1] - z), k = q[3] * 5 % 1 < 0.5 ? 0 : 1; if (d < reach[0]) K[k].push(q); else if (d < reach[1]) { A[k].push(q); if (d < 130) B.push(q); } } if (performance.now() - t > 3) { yield; t = performance.now(); } }
      for (let k = 0; k < 2; k++) { N[k].count = 0; for (const q of K[k]) put(N[k], q); F[k].count = 0; let i = 0; for (const q of A[k]) { put(F[k], q); if (!(++i & 2047)) yield; } } S.count = 0; for (const q of B) put(S, q); for (const m of [...N, ...F, S]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = m.count > 0; } } };
}
