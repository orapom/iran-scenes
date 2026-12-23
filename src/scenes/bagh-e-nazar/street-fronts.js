// How the garden meets the street at its two paved openings (aerial view: pale paving from the street's edge inwards at x -17..-11 and 58.6..65): a
// kerb of concrete lengths, one step up from the asphalt, steel posts against cars, and at the first a low seat wall along its side. That
// they are paved and open is seen; the posts and the seat are guesses (D).
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { YARDS } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/street-fronts', name: { fa: 'جلوخان‌های خیابان', en: 'Paved openings to the street' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 76, d: 2, h: 0.9 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 4000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), P = new Mould(), z = -91.75;
  for (const id of ['street-court-north', 'street-court-south']) {
    const { x0, x1, z1 } = YARDS.find((y) => y.id === id); for (let x = x0 - 0.1, i = 0; x < x1 + 0.05; x += 0.5, i++) M.box(x, x + 0.49, -0.3, 0.015, z - 0.15, z + 0.13, i % 2 ? '#a9a293' : '#b3ac9c');
    for (let i = 0; i < 4; i++) { const x = x0 + 0.75 + (x1 - x0 - 1.5) * i / 3; P.lathe(x, z + 0.75, [[0.085, -0.01], [0.085, 0.012], [0.05, 0.02], [0.05, 0.8], [0.047, 0.83], [0.03, 0.855], [0.001, 0.86]], '#7d8486', 14).lathe(x, z + 0.75, [[0.0515, 0.6], [0.0515, 0.72]], '#d0a326', 14); }
    // the inner kerb of the opening, painted once
    for (let zz = -90.6; zz < z1 - 0.4; zz += 0.5) for (const x of [x0 - 0.11, x1 + 0.11]) M.box(x - 0.06, x + 0.06, -0.3, 0.12, zz, zz + 0.485, Math.round(zz * 2) % 2 ? '#a8a799' : '#b4b09f');
  }
  M.box(-17.75, -17.3, -0.3, 0.42, -89.9, -84.1, '#b5aa95').box(-17.82, -17.23, 0.42, 0.49, -89.97, -84.03, '#c4baa6', { bottom: true });
  const m = M.mesh(matt(S, 'fronts', { grain: 0.35, size: 1.2, stain: 0.25 }), { name: 'kerbs' }), p = P.mesh(matt(S, 'bollards', { grain: 0.15, size: 0.4 }), { name: 'posts' }); G.add(m, p); G.userData.solids = [m, p]; return G;
}
