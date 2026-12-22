// Round the garden in 1891: fields, tracks and palm groves of the plain, and some way off to the north-east the old town, low, of earth,
// flat-roofed (all D: no plan or picture of this side was found; only that the garden then lay at the town's edge, in open country).
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/old-land', name: { fa: 'شهر کهنه از دور', en: 'The old town from afar' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 620, d: 260, h: 9 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 16000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), r = rng(1270);
  for (let i = 0; i < 520; i++) { const a = -0.95 + r() * 1.7, R = 300 + Math.pow(r(), 0.8) * 260, x = Math.sin(a) * R, z = -Math.cos(a) * R, w = 7 + r() * 9, d = 6 + r() * 8, h = 3 + (r() < 0.3 ? 3 : 0) + r() * 0.8, q = a + Math.floor(r() * 2) * 0.12, c = ['#b39a73', '#a98f68', '#bba27c', '#9f8761'][Math.floor(r() * 4)]; M.turned(x, z, q, w, d, -0.5, h, c); if (r() < 0.5) M.turned(x + (r() - 0.5) * w * 0.3, z, q, w * 0.4, d * 0.4, h, h + 2.2, c); M.turned(x, z, q, 0.9, d + 0.1, 0.2, 2, '#3a2d20').turned(x, z, q, w + 0.1, 0.9, 1.2, 2, '#3a2d20'); }
  for (const [x, z, h] of [[-60, -380, 13], [130, -420, 11]]) M.lathe(x, z, [[6, 0], [6, 6], [5.6, 7.2], [4.4, 9.4], [2.2, 11], [0.001, h - 1.4]], '#b9a27e', 16);
  G.add(M.mesh(matt(S, 'oldtown', { grain: 0.3, size: 9, stain: 0.2 }), { cast: false, receive: false, name: 'old-town' })); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
export function palms() { const r = rng(1271), L = []; for (let i = 0; i < 90; i++) { const a = r() * 6.283, R = 170 + r() * 260; L.push({ x: 10 + Math.sin(a) * R, z: 27 + Math.cos(a) * R, s: 0.75 + r() * 0.3 }); } return L; }
