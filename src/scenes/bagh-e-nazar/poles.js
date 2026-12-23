// The poles and wires of the side street (shapur-1, their places from the bearings in that panorama, NOTES.md): round steel poles along the near pavement, one
// with the arm of a street lamp, cross-arms with their insulators, sagging wires, two thick bundled cables lower down. Farther ones each way are guesses (D).
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/poles', name: { fa: 'تیرهای برق خیابان حافظ', en: 'Poles and wires of the side street' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 14, d: 130, h: 11.5 }, sources: ['places/bagh-e-nazar/NOTES.md#poles-and-wires-of-the-side-street'], budget: { tris: 6000 },
};
const POLES = [[108.4, -91, 9, 0], [110.5, -67, 11.5, 1], [110.6, -62, 9, 0], [111.5, -51.3, 9, 0], [113.6, -22, 9, 0], [116, 8, 9, 0], [118.6, 38, 9, 0]];
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), W = new Mould(), grey = '#7d7b74';
  const sag = (a, b, s, r, col) => { const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * s * t * (1 - t), a[2] + (b[2] - a[2]) * t, r]); } W.tube(P, 4, col); };
  POLES.forEach(([x, z, h, lamp]) => {
    M.lathe(x, z, [[0.2, -0.3], [0.2, 0.12], [0.115, 0.14], [0.1, h * 0.5], [0.07, h], [0.001, h + 0.02]], grey, 12); M.box(x - 0.13, x + 0.13, 2.5, 2.95, z - 0.2, z - 0.09, '#8f938f');
    if (lamp) { M.tube([[x, h - 2.4, z, 0.035], [x - 0.6, h - 1.75, z, 0.032], [x - 1.7, h - 1.5, z, 0.03]], 8, grey).box(x - 2.35, x - 1.65, h - 1.58, h - 1.44, z - 0.13, z + 0.13, '#a9aca8', { bottom: true }).box(x - 2.3, x - 1.8, h - 1.63, h - 1.58, z - 0.1, z + 0.1, '#e8e2cc', { bottom: true }); return; }
    M.box(x - 0.85, x + 0.85, h - 0.42, h - 0.33, z - 0.05, z + 0.05, '#6d6a62', { bottom: true }); for (const o of [-0.78, -0.28, 0.28, 0.78]) M.lathe(x + o, z, [[0.018, h - 0.33], [0.045, h - 0.27], [0.03, h - 0.24], [0.045, h - 0.2], [0.001, h - 0.17]], '#8a4a34', 8); M.tube([[x - 0.5, h - 0.4, z, 0.014], [x, h - 0.95, z, 0.014], [x + 0.5, h - 0.4, z, 0.014]], 5, '#6d6a62');
  });
  const L = POLES.filter((p) => !p[3]); for (let i = 0; i + 1 < L.length; i++) { const [x, z, h] = L[i], [X, Z, H] = L[i + 1], d = Math.hypot(X - x, Z - z), s = 0.0011 * d * d + 0.05; for (const o of [-0.78, -0.28, 0.28, 0.78]) sag([x + o, h - 0.17, z], [X + o, H - 0.17, Z], s * (1 + 0.12 * o), 0.007, '#2a2a29'); sag([x - 0.1, h - 1.3, z], [X - 0.1, H - 1.3, Z], s * 1.3, 0.022, '#1d1d1d'); sag([x - 0.12, h - 1.75, z], [X - 0.12, H - 1.6, Z], s * 1.6, 0.016, '#232323'); }
  // leads to the houses: to the buff block and over the street to the pale one
  sag([111.4, 7.3, -51.3], [105.6, 8.2, -36.8], 0.55, 0.011, '#1f1f1f'); sag([111.4, 7.6, -51.3], [130.5, 8.8, -31], 0.8, 0.011, '#1f1f1f'); sag([110.5, 9.2, -67], [110.6, 8.4, -62], 0.12, 0.011, '#1f1f1f');
  const m = M.mesh(matt(S, 'poles', { grain: 0.25, size: 0.9, stain: 0.3 }), { name: 'poles' }), w = W.mesh(matt(S, 'wires', { grain: 0, size: 1 }), { cast: false, name: 'wires' }); G.add(m, w); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
