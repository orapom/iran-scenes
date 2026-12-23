// The eastern enlargement as it stood on 26 Sept 2025, the date of the satellite picture: an unfinished concrete frame of about 170 by 226 m
// (OpenStreetMap way 486835591) with tower cranes, begun in 2012. Seen from above only: outlines are the picture's (+/-3 m, its lean taken
// out by the height), HEIGHTS ARE ESTIMATES from the shadows (+/-40 %), and so are the columns under the decks (8 m apart, from the stubs that
// stand out of them). Whether work has gone on since is not known.
import { Group, Mesh, InstancedMesh, Object3D } from 'three';
import { K } from '../prophets-mosque/surface.js';
import { box, merge, drum } from '../prophets-mosque/kit.js';
export const meta = {
  id: 'medina/east-site', name: { fa: 'گسترش خاوری، اسکلت ناتمام (مهر ۱۴۰۴)', en: 'The eastern enlargement, an unfinished frame (Sept 2025)' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 180, d: 236, h: 62 }, sources: ['places/prophets-mosque/NOTES.md#east-site'], budget: { tris: 60000 },
};
// [x0, x1, z0, z1, top, stubs of the next storey?] as seen in the picture
const DECKS = [[397, 470, -419, -397, 15, 1], [397, 468, -372, -350, 15, 1], [418, 441, -397, -372, 15, 0], [395, 458, -345, -258, 6, 1], [342, 376, -330, -297, 5, 0], [376, 395, -338, -300, 6, 1], [458, 476, -322, -258, 8, 0], [476, 500, -322, -284, 10, 1], [490, 505, -297, -265, 8, 0],
  [478, 495, -263, -235, 5, 1], [342, 365, -283, -256, 3, 1], [455, 471, -250, -226, 9, 1], [371, 407, -225, -212, 11, 0], [369, 441, -212, -203, 7, 0], [441, 471, -223, -205, 7, 1], [407, 455, -250, -225, 4, 0], [342, 354, -404, -372, 2, 0]];
// the open frame of the north-west part, columns and beams over a pit
const FRAME = [355, 395, -421, -352, 12];
const CORES = [[433, -397], [460, -397], [435, -373], [459, -373]];   // round wells between the north-eastern decks
const CRANES = [[408, -346, 46, 10, 48, 1], [432, -388, 52, 80, 45, 0], [497, -357, 50, 88, 55, 0], [458, -316, 54, 265, 52, 0], [405, -291, 44, 275, 40, 1], [452, -287, 50, 195, 45, 0], [500, -266, 48, 262, 55, 0], [498, -314, 50, 85, 50, 0]];   // pivot as seen, height, bearing and length of the jib, red?
export const HOARDING = [[334, -205], [334, -432], [476, -430], [479, -346], [511, -339], [512, -262], [479, -200], [366, -196], [334, -205]];
const lean = (x, z, h) => [x - 0.49 * h, z + 0.065 * h];

export function eastSite(mat) {
  const G = [], C = [], S = [], g = new Group(), o = new Object3D();
  for (const [a, b, c, d, h, next] of DECKS) { const [x0, z0] = lean(a, c, h), [x1, z1] = lean(b, d, h), w = x1 - x0, l = z1 - z0, nx = Math.max(1, Math.round(w / 8)), nz = Math.max(1, Math.round(l / 8)), floors = Math.max(1, Math.round(h / 5));
    for (let f = 1; f <= floors; f++) G.push(box(w, 0.45, l, (x0 + x1) / 2, h * f / floors - 0.22, (z0 + z1) / 2, K.CONCRETE)); if (next) for (const s of [-1, 1]) G.push(box(w, 0.9, 0.3, (x0 + x1) / 2, h - 0.65, s < 0 ? z0 + 0.15 : z1 - 0.15, K.CONCRETE), box(0.3, 0.9, l, s < 0 ? x0 + 0.15 : x1 - 0.15, h - 0.65, (z0 + z1) / 2, K.CONCRETE));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + 0.6 + (w - 1.2) * i / nx, z = z0 + 0.6 + (l - 1.2) * j / nz; C.push([x, z, h]); if (next) S.push([x, z, h, 0.8 + 1.3 * Math.abs(Math.sin(x * 3.1 + z * 1.7))]); } }
  { const [a, b, c, d, h] = FRAME, [x0, z0] = lean(a, c, h), [x1, z1] = lean(b, d, h); for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; for (let j = 0; j <= 8; j++) { const z = z0 + (z1 - z0) * j / 8; C.push([x, z, h]); if (i < 5 && (i + j) % 3) G.push(box((x1 - x0) / 5, 0.7, 0.5, x + (x1 - x0) / 10, h - 0.35, z, K.CONCRETE)); if (j < 8 && (i * 2 + j) % 4) G.push(box(0.5, 0.7, (z1 - z0) / 8, x, h - 0.35, z + (z1 - z0) / 16, K.CONCRETE)); if (i < 5 && j < 8 && (i * 3 + j) % 5 === 0) G.push(box((x1 - x0) / 5, 0.3, (z1 - z0) / 8, x + (x1 - x0) / 10, h * 0.5, z + (z1 - z0) / 16, K.CONCRETE)); } } }
  for (const [a, b] of CORES) { const [x, z] = lean(a, b, 18), q = drum(3.4, 3.4, 0, 18, 20, K.CONCRETE), r = drum(2.6, 2.6, 17.9, 18.05, 20, K.HOLE); q.translate(x, 0, z); r.translate(x, 0, z); G.push(q, r); }
  for (const [a, b, h, deg, l, red] of CRANES) { const [x, z] = lean(a, b, h), t = deg * Math.PI / 180, k = red ? K.CRIMSON : K.OCHRE, ry = Math.PI / 2 - t, ux = Math.sin(t), uz = -Math.cos(t), put = (w, hh, d, s, y, kk = k) => G.push(box(w, hh, d, x + ux * s, y, z + uz * s, kk, ry));
    for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.push(box(0.22, h, 0.22, x + e * 0.8, h / 2, z + f * 0.8, k)); for (let y = 1.5; y < h; y += 3) { G.push(box(1.8, 0.12, 0.12, x, y, z - 0.8, k), box(1.8, 0.12, 0.12, x, y, z + 0.8, k), box(0.12, 0.12, 1.8, x - 0.8, y, z, k), box(0.12, 0.12, 1.8, x + 0.8, y, z, k)); }
    put(l, 0.2, 0.2, l / 2, h + 2.2); for (const s of [-1, 1]) G.push(box(l, 0.2, 0.2, x + ux * l / 2 - uz * s * 0.7, h + 0.8, z + uz * l / 2 + ux * s * 0.7, k, ry)); for (let s = 1; s < l; s += 2.5) put(0.12, 1.4, 1.4, s, h + 1.5); put(15, 0.3, 1.5, -7.5, h + 0.9); put(3.2, 3, 1.8, -13, h - 0.6, K.CONCRETE); put(0.3, 8, 0.3, 0, h + 5); put(1.6, 2.2, 1.6, 1.6, h - 0.6, K.PANEL); G.push(box(5, 1.2, 5, x, 0.5, z, K.CONCRETE)); }
  HOARDING.slice(1).forEach(([a, b], i) => { const [x, z] = HOARDING[i], l = Math.hypot(a - x, b - z); G.push(box(l, 2.6, 0.12, (a + x) / 2, 1.25, (b + z) / 2, K.SLATE, Math.atan2(-(b - z), a - x))); });
  const main = new Mesh(merge(G), mat), mk = (L, w, y0) => { const im = new InstancedMesh(box(1, 1, 1, 0, 0.5, 0, K.CONCRETE), mat, L.length); L.forEach(([x, z, h, s], i) => { o.position.set(x, y0 ? h : -0.5, z); o.scale.set(w, y0 ? s : h + 0.4, w); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); return im; };
  g.add(main, mk(C, 0.8, 0), mk(S, 0.45, 1)); g.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData.noReflect = true; } }); return g;
}
import { partU, partRoot } from '../prophets-mosque/surface.js';
export function build() { const U = partU(), g = eastSite(U.mat); g.position.set(-425, 0, 315); const r = new Group(); r.add(g); return partRoot(U, r); }
