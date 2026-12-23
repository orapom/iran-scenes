// What hangs on and stands about the service building: the air-conditioner boxes on brackets high on the front, the down pipes and the cable
// (fawiki-garden), the two short spouts (commons-05), the blank blue panel between the windows, the white water tank in the yard (commons-04), the red bin on its
// bent stand (commons-04). On the roof two evaporative coolers: usual for such a house, not seen (D).
import { Group } from 'three';
import { shared } from '../context.js';
import { Mould } from '../geom.js';
import { BLOCKS } from '../layout.js';
import { stuff } from './materials.js';

export const meta = {
  id: 'bagh-e-nazar/service-fittings', name: { fa: 'کولرها، ناودان‌ها، منبع آب و سطل سرخ', en: 'Coolers, pipes, water tank and the red bin' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 36, d: 9, h: 5.6 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 9000 },
};
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), T = new Mould(), P = new Mould(), z = BLOCKS.middle.z1, pale = '#d3cdb9';
  // window units on brackets: a louvred box 0.7 x 0.5 x 0.55 with its fan's round grille to the side
  for (const [x, y] of [[23.9, 3.35], [27.6, 2.75], [31.2, 3.3]]) { T.box(x - 0.36, x + 0.36, y, y + 0.48, z, z + 0.52, pale, { bottom: true }); for (let i = 0; i < 9; i++) T.box(x - 0.32, x + 0.04, y + 0.05 + i * 0.043, y + 0.066 + i * 0.043, z + 0.52, z + 0.535, '#8d8a7e', { bottom: true }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) T.box(x + s * 0.363 - 0.004, x + s * 0.363 + 0.004, y + 0.08 + i * 0.1, y + 0.12 + i * 0.1, z + 0.08, z + 0.44, '#77756b'); for (const r of [0.05, 0.1, 0.145]) T.tube(Array.from({ length: 17 }, (_, i) => [x + 0.19 + Math.cos(i / 8 * Math.PI) * r, y + 0.24 + Math.sin(i / 8 * Math.PI) * r, z + 0.53, 0.004]), 4, '#77756b');
    for (const s of [-0.3, 0.3]) P.tube([[x + s, y - 0.01, z + 0.5, 0.012], [x + s, y - 0.01, z + 0.01, 0.012], [x + s, y - 0.4, z + 0.01, 0.012], [x + s, y - 0.01, z + 0.42, 0.012]], 5, '#6b6458'); T.tube([[x - 0.3, y + 0.02, z + 0.06, 0.008], [x - 0.34, y - 0.5, z + 0.03, 0.008], [x - 0.33, 0.3, z + 0.03, 0.008]], 5, '#b9b4a4'); }
  for (const [x, Z, h] of [[20.45, z, 4.4], [28.05, z, 4.4], [43.4, z, 4.4], [19.05, BLOCKS.north.z1, 4], [55.4, BLOCKS.wing.z1, 4]]) { P.tube([[x, h, Z - 0.05, 0.045], [x, h - 0.12, Z + 0.07, 0.045], [x, 0.25, Z + 0.07, 0.045], [x, 0.1, Z + 0.2, 0.045]], 8, '#b7b2a2'); for (const y of [0.9, 2.2, 3.5]) P.box(x - 0.07, x + 0.07, y, y + 0.03, Z, Z + 0.13, '#8e8a7c', { bottom: true }); }
  for (const x of [33.15, 34.2]) P.tube([[x, 1.79, z - 0.05, 0.022], [x, 1.76, z + 0.12, 0.022]], 7, '#5b5348');
  P.tube(Array.from({ length: 13 }, (_, i) => [20.5 + i * 1.9, 3.72 - 0.05 * Math.sin(i / 12 * Math.PI * 6) ** 2, z + 0.03, 0.007]), 4, '#3a3a38');
  // the panel: in the photograph a blue board stands here; what is on it cannot be read, so it stays plain
  T.box(38.55, 39.75, 2.35, 3.1, z + 0.03, z + 0.07, '#2f86b4', { bottom: true }); for (const [a, b, c, d] of [[38.53, 39.77, 3.08, 3.11], [38.53, 39.77, 2.33, 2.36], [38.53, 38.56, 2.33, 3.11], [39.74, 39.77, 2.33, 3.11]]) T.box(a, b, c, d, z + 0.03, z + 0.085, '#c3c5c2', { bottom: true });
  // the white tank on its stand
  { const x = 52.2, Z = -78.5; T.lathe(x, Z, [[0.6, 0.42], [0.62, 0.46], ...Array.from({ length: 7 }, (_, i) => [[0.62, 0.55 + i * 0.22], [0.6, 0.6 + i * 0.22], [0.62, 0.65 + i * 0.22]]).flat(), [0.58, 2.12], [0.3, 2.26], [0.21, 2.27]], '#dcdcd4', 28).lathe(x, Z, [[0.22, 2.26], [0.22, 2.34], [0.2, 2.36], [0.001, 2.37]], '#2b2c2c', 18); for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) P.box(x + a - 0.03, x + a + 0.03, 0, 0.42, Z + b - 0.03, Z + b + 0.03, '#6b6a62'); P.box(x - 0.55, x + 0.55, 0.36, 0.42, Z - 0.55, Z + 0.55, '#77756b', { bottom: true }).tube([[x - 0.6, 0.6, Z, 0.02], [x - 0.8, 0.6, Z, 0.02], [x - 0.8, 0.05, Z, 0.02], [x - 0.8, 0.05, -79.6, 0.02]], 6, '#a9a698'); }
  // the red bin: a drum hung low on a black strut that leans out and bends back in a beak, a black bag over its rim
  { const x = 49, Z = -73.45; T.lathe(x + 0.12, Z, [[0.001, 0.12], [0.15, 0.12], [0.16, 0.16], [0.185, 0.5], [0.19, 0.53], [0.17, 0.53], [0.001, 0.5]], '#c4170f', 20).lathe(x + 0.12, Z, [[0.2, 0.47], [0.215, 0.53], [0.2, 0.58], [0.13, 0.6], [0.05, 0.56], [0.001, 0.55]], '#191a1c', 14, { flute: 0.09 }); P.tube([[x - 0.1, -0.02, Z, 0.034], [x - 0.12, 0.35, Z, 0.034], [x - 0.04, 0.66, Z, 0.034], [x + 0.16, 0.99, Z, 0.034], [x + 0.13, 1.03, Z, 0.032], [x - 0.24, 0.96, Z, 0.012]], 8, '#17181a').box(x - 0.2, x + 0.1, 0, 0.03, Z - 0.09, Z + 0.09, '#17181a').box(x - 0.12, x + 0.02, 0.42, 0.46, Z - 0.03, Z + 0.03, '#17181a'); }
  for (const [x, Z] of [[25.5, -80], [41, -81.5]]) { const y = 4.18; T.box(x - 0.46, x + 0.46, y + 0.2, y + 1.15, Z - 0.46, Z + 0.46, '#c6c4b6', { bottom: true }); for (let i = 0; i < 8; i++) T.box(x - 0.47, x + 0.47, y + 0.34 + i * 0.09, y + 0.365 + i * 0.09, Z - 0.47, Z + 0.47, '#8f8d80', { bottom: true }); T.box(x + 0.46, x + 1.1, y + 0.05, y + 0.55, Z - 0.25, Z + 0.25, '#b2b0a4'); }
  const t = T.mesh(M.paint, { name: 'fittings' }), p = P.mesh(M.trim, { name: 'pipes' }); G.add(t, p); G.userData.solids = [t, p]; return G;
}
