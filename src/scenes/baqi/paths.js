// The paved ways: grey blocks laid on the ground along the centre lines of plan.js, edged with pale stone kerbs.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, InstancedMesh, BoxGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { PATHS, GATE, height, pathDist, inside, IMAMS } from './plan.js';
import { shared } from './soil.js';
import { whole } from '../medina/slices.js';
export const meta = {
  id: 'baqi/paths', name: { fa: 'راه‌های سنگ‌فرش', en: 'The paved paths' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 570, d: 400, h: 6 },
  sources: ['src/scenes/baqi/PLAN.md#22-paths-centre-lines-b-about-35-5-m-wide-grey-block-paving-pale-stone-kerb-about-03-m-high-c'], budget: { tris: 190000 },
};
export function build(ctx) { return whole(steps(ctx)); }
// what stands today where the map has the enclosure of Malik and Nafi (OpenStreetMap way 503769145): two small stone-edged graves, no wall
// (satellite picture of 26 Sept 2025). Whose they are is by attribution only.
function twoGraves(M) { const g = new Group(); for (const [x, z] of [[298.4, -31], [302.2, -32.8]]) { const y = height(x, z); for (const [a, b, w, d] of [[0, -0.55, 2.1, 0.18], [0, 0.55, 2.1, 0.18], [-1, 0, 0.18, 1.1], [1, 0, 0.18, 1.1]]) { const m = new Mesh(new BoxGeometry(w, 0.34, d), M.basalt); m.position.set(x + a, y + 0.08, z + b); m.castShadow = m.receiveShadow = true; g.add(m); } const h = new Mesh(new BoxGeometry(0.16, 0.42, 0.26), M.basalt); h.position.set(x - 0.8, y + 0.26, z); h.rotation.z = 0.1; h.castShadow = true; g.add(h); } return g; }
export function* steps(ctx) {
  const M = shared(ctx), V = [], I = [], K = [], y = (x, z) => height(x, z) + 0.05;
  const kerb = (x, z, a) => { if (x > GATE.x + 5 && pathDist(x, z) > -0.03 && inside(x, z) && Math.hypot(x - IMAMS.x, z - IMAMS.z) > 7.6) K.push([x, z, a]); };
  for (const { w, p } of PATHS) {
    const r = w / 2;
    for (const [i, [x, z]] of p.entries()) { yield;
      const c = V.length / 3; V.push(x, y(x, z), z); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; V.push(u, y(u, v), v); I.push(c, c + 1 + (k + 1) % 16, c + 1 + k); }
      const n = Math.ceil(2 * Math.PI * r / 0.8); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; kerb(x + Math.cos(a) * r, z + Math.sin(a) * r, -a - Math.PI / 2); }
      if (!i) continue;
      const [a, b] = p[i - 1], L = Math.hypot(x - a, z - b), ux = (x - a) / L, uz = (z - b) / L, m = Math.ceil(L / 2.5), s = V.length / 3;
      for (let k = 0; k <= m; k++) for (let e = -2; e <= 2; e++) { const t = k / m * L, q = e / 2 * r, u = a + ux * t - uz * q, v = b + uz * t + ux * q; V.push(u, y(u, v), v); }
      for (let k = 0; k < m; k++) for (let e = 0; e < 4; e++) { const o = s + k * 5 + e; I.push(o, o + 5, o + 1, o + 1, o + 5, o + 6); }
      for (let t = 0.4; t < L; t += 0.8) for (const q of [-r, r]) kerb(a + ux * t - uz * q, b + uz * t + ux * q, -Math.atan2(uz, ux));
    }
  }
  // at the gate the paving fills the opening and ends on a stone sill, flush with the court's marble
  const x0 = GATE.x - 0.3; for (let i = 0; i < V.length; i += 3) if (V[i] < x0) V[i] = x0;
  { const s = V.length / 3; for (const x of [x0, x0 + 2.5, x0 + 5]) for (const e of [-1, 1]) V.push(x, y(x, GATE.z), GATE.z + e * GATE.half); I.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4, s + 3, s + 5, s + 4); }
  const sill = new Mesh(new BoxGeometry(0.7, 0.2, GATE.half * 2).translate(GATE.x - 0.05, height(GATE.x, GATE.z) - 0.035, GATE.z), M.kerb); sill.receiveShadow = true;
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3));
  // every face up, whichever way its strip ran
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; if ((V[b + 2] - V[a + 2]) * (V[c] - V[a]) - (V[b] - V[a]) * (V[c + 2] - V[a + 2]) < 0) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; }
  g.setIndex(I); g.computeVertexNormals();
  const pave = new Mesh(g, M.paving); pave.receiveShadow = true;
  const block = new BoxGeometry(0.79, 0.5, 0.22), bp = block.attributes.position; for (let i = 0; i < bp.count; i++) if (bp.getY(i) > 0) bp.setZ(i, bp.getZ(i) * 0.6); block.computeVertexNormals();   // bevelled
  const k = new InstancedMesh(block, M.kerb, K.length), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1);
  K.forEach(([x, z, a], i) => k.setMatrixAt(i, m.compose(new Vector3(x, height(x, z) + 0.05, z), q.setFromAxisAngle(up, a), one)));
  k.receiveShadow = k.castShadow = true;
  const G = new Group(); G.add(pave, k, sill, twoGraves(M)); G.userData.pave = pave; return G;
}
