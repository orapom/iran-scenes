// The shelter over a deep dig of the eastern residential area: four small vaults of sheet and mud side by side on thin steel posts
// with a tie rail, open below (photos c2016-37, c2019-02). Where it stands is judged from the satellite image (C).
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { skin, build as material } from '../land/material.js';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/shelter', name: { fa: 'سایبان کاوش', en: 'Shelter over the dig' }, kind: 'building', place: 'shahr-e-sukhteh', made: 'code', size: { w: 7.2, d: 5, h: 2.4 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 4000 } };
const BAY = 1.8, N = 4, D = 5, T = 0.09;
export function shelter(mat) {
  const G = new Group(), P = [], I = [], K = 12, M = 10; G.name = 'shelter';
  const roof = (x, z, out) => 1.72 + 0.46 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (x + BAY * N / 2) / BAY % 1 || 0))), 0.7) + (out ? T : 0) + 0.02 * Math.sin(x * 5 + z * 3);
  for (const out of [1, 0]) for (let j = 0; j <= M; j++) for (let i = 0; i <= K * N; i++) { const x = (i / (K * N) - 0.5) * BAY * N, z = (j / M - 0.5) * D; P.push(x, roof(x, z, out), z); }
  const W = K * N + 1, H = (M + 1) * W; for (let o = 0; o < 2; o++) for (let j = 0; j < M; j++) for (let i = 0; i < W - 1; i++) { const a = o * H + j * W + i, b = a + 1, c = a + W, d = c + 1; if (o) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
  for (const j of [0, M]) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1; if (j) I.push(a, a + H, b, b, a + H, b + H); else I.push(a, b, a + H, b, b + H, a + H); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const r = new Mesh(skin(g), mat); r.castShadow = r.receiveShadow = true; G.add(r);
  const bars = []; for (let i = 0; i <= N; i++) for (const z of [-D / 2 + 0.1, 0, D / 2 - 0.1]) bars.push([(i - N / 2) * BAY, -0.05, z, 0.07, 3.6, 0.07]); for (const z of [-D / 2 + 0.1, D / 2 - 0.1]) bars.push([0, 1.6, z, BAY * N + 1.6, 0.05, 0.05]); for (let i = 0; i <= N; i++) bars.push([(i - N / 2) * BAY, 1.7, 0, 0.05, 0.05, D]);
  const m = new InstancedMesh(new BoxGeometry(1, 1, 1), bounced(new MeshLambertMaterial({ color: '#7b6f60' })), bars.length), o = new Object3D(); bars.forEach(([x, y, z, a, b, c], i) => { o.position.set(x, y, z); o.scale.set(a, b, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.computeBoundingSphere(); G.add(m); return G;
}
export function build(ctx) { return shelter(material(ctx)); }
