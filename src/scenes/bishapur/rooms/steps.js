// The stone steps of the lane NE of the columns (plan 9; b010, b023: pale worn slabs between the low walls), at its foot and at its head.
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STEPS, xz, K } from './plan.js';
import { fbm } from '../site.js';

export const meta = { id: 'bishapur/rooms-steps', name: { fa: 'پله‌های سنگی کوچه', en: 'Stone steps of the lane' }, kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 8.1, d: 6.2, h: 2 }, sources: ['p2-plan9', 'b023'], budget: { tris: 3300 } };
export function steps(mat) {
  const L = []; for (const [a, b, w, n, y0, y1] of STEPS) for (let k = 0; k < n; k++) { let q = 0; const [ax, az] = xz(...a), [bx, bz] = xz(...b), l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, D = l / n, y = y0 + (y1 - y0) * (k + 1) / n; for (const f of [0.38, 0.27, 0.35]) { const W = w / K * f, g = new BoxGeometry(D + 0.16, 0.3, W - 0.02, 5, 2, 5), p = g.attributes.position, s = k * 7 + q * 5; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), e = (fbm(X * 4 + s, Z * 4 + Y * 3, 2) - 0.5) * 0.05, c = (q + f / 2 - 0.5) * w / K; p.setXYZ(i, ax + dx * (D * (k + 0.5) + X + e) - dz * (c + Z + e), y - 0.15 + Y + (Y > 0 ? e - 0.012 : 0), az + dz * (D * (k + 0.5) + X + e) + dx * (c + Z + e)); } g.deleteAttribute('uv'); g.computeVertexNormals(); L.push(g); q += f; } }
  const m = new Mesh(mergeGeometries(L), mat); m.castShadow = m.receiveShadow = true; m.name = 'lane-steps'; return m;
}
export function build(ctx = {}) { return steps(ctx.stone || new MeshStandardMaterial({ color: '#e6dac4', roughness: 0.93 })); }
