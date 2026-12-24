// The plain west and south of the terrace as built: the plan of its gardens, ditches, wall and houses, one list read by the ground's shader (plain-soil.js), the ditches, the trees and the houses. TERRACE FRAME, metres.
// Known (NOTES.md, "The plain as built"): next to the terrace no houses but gardens; a net of ditches and canals at right angles, turned as the terrace is; a long wall of packed mud on a stone foot about 600 m west; loose groups of mud-brick
// houses from about 500 m on, their outlines from the magnetic maps (read off the map of the 2018 paper, ±25 m); south of the terrace three or more canals and a hollow that held water. Ours: every single line of the net, what grew in each plot.
import { landH } from './ground.js';
import { groundAt } from './tomb-land.js';
import { rnd } from './tachara-geo.js';

export const XS = [-600, -528, -455, -385, -312, -236, -166, -98, -38], ZS = [-560, -480, -400, -330, -262, -200, -140, -72, -14, 14, 72, 140, 205, 270, 340, 404, 496, 560];
export const NX = XS.length - 1, NZ = ZS.length - 1, WALLX = -600, STEP = 7, WAY = 7;   // WAY: half the width of the open way to the stair
// 0 fruit trees, bare in winter; 1 evergreen trees; 2 beds in rows; 3 turned earth; 4 grass with a tree here and there; 5 the open way
const r0 = rnd(12.7);
export const KIND = Array.from({ length: NX * NZ }, (_, k) => { const i = k % NX, j = (k / NX) | 0, q = r0(), front = i === NX - 1 && ZS[j] >= -72 && ZS[j] < 72; if (ZS[j] === -14 || i === NX - 1 && ZS[j] >= 404) return 5; if (front) return ZS[j] < 0 ? 4 : 2; return q < 0.44 ? 0 : q < 0.56 ? 1 : q < 0.72 ? 2 : q < 0.82 ? 3 : 4; });
// groups of houses: [x, z, radius]
export const HAMLETS = [[-445, -357, 46], [-262, -440, 36], [-606, -380, 74], [-640, -203, 66], [-873, -169, 46], [-539, -641, 62], [-1055, -493, 100], [-1321, -533, 84], [-1493, 116, 64], [-1099, -179, 54], [-401, -1136, 42], [-760, -300, 40], [-930, -390, 50]];
export const inHamlet = (x, z, m = 0) => HAMLETS.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < (r + m) ** 2);
// the great building north-west of the terrace: about 80 x 120 m, a court of 34 x 25 m in its middle; its foundations known by magnetism only
export const NORTHHOUSE = [-173, -93, -698, -578];
export const landC = (x, z) => (x > 205 ? groundAt(x, z, true) : landH(x, z, true));
// ditches and canals: [half width of the water, points...]; the canals are the broad ones
export const DITCHES = [...XS.slice(1).flatMap((x, i) => { const w = i === 4 || i === 7 ? 1.1 : 0.42; return [[w, [x, -560], [x, -WAY - 3]], [w, [x, WAY + 3], [x, i > 5 ? 496 : 560]]]; }), ...ZS.filter((z) => Math.abs(z) !== 560).map((z) => [z === -262 ? 1.1 : 0.42, [-598, z], [-38, z]]),
  // the southern ones: the water of the drains and of the valley led off 40 and 50 to 60 m from the mouth, as the dig of 2012 found it, then ours
  [1.3, [242.6, 389.8], [237, 427], [140, 424], [112, 405], [-10, 398], [-38, 398]], [1.0, [262, 432], [236, 443], [140, 441], [114, 440]], [0.7, [236, 456], [140, 459], [60, 468], [-38, 471]]];
export const HOLLOW = { x: 72, z: 440, rx: 46, rz: 17 };
// the trees of a plot stand in rows: the shader lays their shade by the same rule
export const rows = (i, j) => { const w = XS[i + 1] - XS[i] - 6, d = ZS[j + 1] - ZS[j] - 6, nx = Math.round(w / STEP), nz = Math.round(d / STEP); return { nx, nz, sx: w / nx, sz: d / nz, x0: XS[i] + 3, z0: ZS[j] + 3 }; };
export const meta = {
  id: 'persepolis-site/plain-plan', name: { fa: 'نقشهٔ باغ‌های دشت', en: 'Plan of the plain\'s gardens' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 1500, d: 1700, h: 0.1 }, sources: ['places/persepolis-site/NOTES.md#the-plain-as-built'],
};
export async function build() { const { BoxGeometry, Mesh, MeshStandardMaterial, Group } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x4d5a4a }); for (const [w, ...P] of DITCHES) for (let k = 1; k < P.length; k++) { const [a, b] = P[k - 1], [c, d] = P[k], L = Math.hypot(c - a, d - b), o = new Mesh(new BoxGeometry(L, 0.2, w * 2 + 1), m); o.position.set((a + c) / 2, 0, (b + d) / 2); o.rotation.y = -Math.atan2(d - b, c - a); g.add(o); } return g; }
