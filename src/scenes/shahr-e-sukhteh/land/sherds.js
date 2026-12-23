// The countless sherds: buff, red and grey pieces of thin-walled pots, some with a painted band, and small stones, lying
// on the ground round the visitor's feet (photos c2016-08, -09). They are strewn by place, so each lies where it lay.
import { BufferGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from './light.js';
import { litter } from './map.js';
import { rng } from '../../../tex.js';
export const meta = { id: 'shahr-e-sukhteh/sherds', name: { fa: 'تکه‌های سفال', en: 'Potsherds' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.09, d: 0.08, h: 0.02 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#sherds'], budget: { tris: 90000 } };
export function sherd(seed) {   // a broken piece of a curved wall, 6 mm thick, its painted bands in the vertex colours
  const r = rng(seed), K = 7, out = [], P = [], C = [], R = 1.6; for (let i = 0; i < K; i++) { const a = (i + r() * 0.6) / K * 6.283, q = 0.32 + r() * 0.25; out.push([Math.cos(a) * q, Math.sin(a) * q * 0.8]); }
  const y = (x) => Math.sqrt(R * R - x * x) - R + 0.07, tone = (z) => (seed % 3 === 0 && (Math.abs(z - 0.08) < 0.05 || Math.abs(z + 0.12) < 0.03) ? 0.16 : 1), T = 0.06;
  const v = (p, d, e = 1) => { P.push(p[0], y(p[0]) - d, p[1]); const t = tone(p[1]) * e; C.push(t, t, t); };
  for (let i = 0; i < K; i++) { const a = out[i], b = out[(i + 1) % K], m = (p, k) => [p[0] * k, p[1] * k]; for (const [q, d, f] of [[0.5, 0, 0], [0.5, T, 1]]) { const t = [[m(a, 0), m(b, q), m(a, q)], [m(a, q), m(b, q), m(b, 1)], [m(a, q), m(b, 1), m(a, 1)]]; for (const s of t) (f ? [s[0], s[2], s[1]] : s).forEach((p) => v(p, d)); } v(a, 0, 0.8); v(b, 0, 0.8); v(b, T, 0.8); v(a, 0, 0.8); v(b, T, 0.8); v(a, T, 0.8); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const TINT = ['#d9b67c', '#c9ab7c', '#e0c69a', '#b5795a', '#a86c50', '#9c8d76', '#c0a27c', '#d8c4a4', '#8a7a64'], STONE = ['#e4ddd0', '#978a78', '#a8967e', '#94705a', '#bcae96', '#85786a', '#b08a6c'];
const CLOD = ['#b89a72', '#a98b66', '#c2a57c', '#9c7f5c'];   // crumbs of the floors' own earth
export function sherds(G, { count = 2600, reach = 15, old = false } = {}) {
  const A = new Group(), kinds = [3, 4, 5, 9].map(sherd), mats = [bounced(new MeshLambertMaterial({ vertexColors: true })), bounced(new MeshLambertMaterial({ flatShading: true }))], per = Math.ceil(count / 8), o = new Object3D(), c = new Color(); A.name = 'sherds';
  const M = [...kinds.map((g) => new InstancedMesh(g, mats[0], per)), new InstancedMesh(new IcosahedronGeometry(0.5, 0), mats[1], per * 4)]; for (const m of M) { m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, c); A.add(m); } let last = null; const S = 1.5;
  function follow(eye, force) {
    if (!force && last && Math.hypot(eye.x - last.x, eye.z - last.z) < 1.8) return; last = { x: eye.x, z: eye.z }; const n = M.map(() => 0), i0 = Math.floor(eye.x / S), j0 = Math.floor(eye.z / S), K = Math.ceil(reach / S), rd = G.reader(eye.x - reach - S, eye.z - reach - S, eye.x + reach + S, eye.z + reach + S);
    const cells = []; for (let j = -K; j <= K; j++) for (let i = -K; i <= K; i++) { const d = Math.hypot(i, j) * S; if (d <= reach) cells.push([d, i0 + i, j0 + j]); } cells.sort((a, b) => a[0] - b[0]);
    const low = eye.y - G.height(eye.x, eye.z); if (low < 12) for (const [d, i, j] of cells) {
      const r = rng((i * 73856093) ^ (j * 19349663)), dens = (r() < 0.18 ? 2.2 : 0.8) * (old ? 1 : 0.35 + 1.6 * litter(i * S, j * S)), m = Math.round((d < 6 ? 14 : 5) * dens);
      for (let k = 0; k < m; k++) {
        const x = (i + r()) * S, z = (j + r()) * S, q = r(), w = r(), t = r(), u = r(), big = Math.pow(r(), 3), s = rd(x, z, true); if (s.coat > 0.35 && (w > 0.05 || q > 0.36) || s.way > 0.5 || s.y < 1.2 && w > 0.2) continue;
        const kind = q < 0.36 ? (w * 97 | 0) % 4 : 4, mesh = M[kind]; if (n[kind] >= mesh.instanceMatrix.count) continue; const size = kind < 4 ? 0.035 + big * 0.075 : 0.008 + big * 0.034;
        o.position.set(x, s.y + (kind < 4 ? 0.002 : size * 0.2), z); o.rotation.set((t - 0.5) * 0.6 + (kind < 4 && t > 0.7 ? Math.PI : 0), u * 6.28, (w - 0.5) * 0.6); o.scale.set(size, size * (kind < 4 ? 1 : 0.7), size * (0.8 + 0.4 * t)); o.updateMatrix(); mesh.setMatrixAt(n[kind], o.matrix);
        const L = kind < 4 ? TINT : s.raw > 0.5 && w > 0.12 ? CLOD : STONE; mesh.setColorAt(n[kind], c.set(L[(u * L.length) | 0]).multiplyScalar(0.8 + 0.35 * t)); n[kind]++;
      }
    }
    M.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  }
  return { group: A, follow };
}
export function build() { const m = new Mesh(sherd(3), new MeshLambertMaterial({ vertexColors: true, color: TINT[0] })); m.scale.setScalar(0.1); return m; }
