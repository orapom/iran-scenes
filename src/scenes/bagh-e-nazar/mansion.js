// The mansion (kushk) of the garden as the print of 1891 shows its front (kitlv-81838): two storeys of pale plaster under a flat mud roof
// with a thin eave and spouts, a small roof hut on the left; above, a middle bay of three tall windows and others beside it, a sunk
// panel over each; below, a wide pointed blind arch with the door in it, stacked openings at its sides, an arched bay to the right and a
// lower wing beyond. The back and sides are plain and the inside is not made: nothing is known of them, so the doors are shut.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { MANSION as B } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/mansion', name: { fa: 'کوشک باغ', en: 'Mansion of the garden (1891)' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 31, d: 11.5, h: 9.9 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 6000 },
};
const arch = (w, spring, top, n = 9) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([-w / 2 * (1 - Math.pow(t, 1.7)), spring + (top - spring) * Math.sin(t * Math.PI / 2) * (0.88 + 0.12 * t)]); } return [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };
// local frame: the front at z = 0 facing -z, x to the south-east; seen from the garden (looking +z) the right hand is -x
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), D = new Mould(), pl = '#d3c6a9', sh = '#b3a586', dk = '#241c14', wood = '#5b432c', X = (px) => -(px - 640) / 37, mid = 4.15, H = 8.1, w = 9;
  M.box(-w, w, -0.3, H, 0.02, B.d, pl, { top: false });
  // a recess: a sunk panel drawn as a frame standing 9 cm proud would be wrong, so the front is a skin with holes; openings [centre, width, y0, y1, kind]
  const O = []; const add = (a, b, y0, y1, k) => O.push([(X(a) + X(b)) / 2, Math.abs(X(a) - X(b)), y0, y1, k]);
  for (const [a, b] of [[352, 392], [416, 452], [500, 540], [574, 608], [624, 658], [673, 706], [738, 772], [850, 884], [918, 952]]) { add(a, b, 4.38, 6.28, a < 700 && a !== 416 ? 'mat' : 'win'); add(a - 1, b + 1, 6.52, 7.22, 'panel'); }
  for (const [a, b] of [[503, 540], [742, 772]]) { add(a, b, 1.35, 2.5, 'open'); add(a, b, 2.75, 3.95, 'open'); } add(352, 392, 1.2, 2.9, 'win');
  const skin = (x0, x1, y0, y1) => M.box(x0, x1, y0, y1, -0.16, 0.03, pl, { top: true, bottom: true }), xs = [...new Set([-w, w, ...O.flatMap((o) => [o[0] - o[1] / 2, o[0] + o[1] / 2]), 1.81, -1.81, -5.69, -7.31])].sort((a, b) => a - b), ys = [-0.3, 1.2, 1.35, 2.5, 2.75, 2.9, 3.95, 4.38, 6.28, 6.52, 7.22, H];
  for (let i = 0; i + 1 < xs.length; i++) { if (xs[i + 1] - xs[i] < 0.005) continue; const c = (xs[i] + xs[i + 1]) / 2; let run = null; for (let j = 0; j + 1 < ys.length; j++) { const q = (ys[j] + ys[j + 1]) / 2, hole = O.some((o) => Math.abs(c - o[0]) < o[1] / 2 && q > o[2] && q < o[3]) || (Math.abs(c) < 1.81 && q < 3.95) || (c < -5.69 && c > -7.31 && q < 3.95); if (!hole) run ??= ys[j]; if ((hole || j + 2 === ys.length) && run !== null) { skin(xs[i], xs[i + 1], run, hole ? ys[j] : ys[j + 1]); run = null; } } }
  for (const [c, W, y0, y1, k] of O) { if (k === 'panel') { D.box(c - W / 2, c + W / 2, y0, y1, -0.07, 0.03, sh); continue; } D.box(c - W / 2, c + W / 2, y0, y1, 0.0, 0.03, k === 'open' ? dk : k === 'mat' ? '#6f6557' : '#4a3a29');
    // a grey-brown mat let down before the window, in narrow upright strips, its foot a little uneven
    if (k === 'mat') { for (let i = 0; i < 9; i++) D.box(c - W / 2 + W * i / 9 + 0.006, c - W / 2 + W * (i + 1) / 9 - 0.006, y0 + 0.03 + 0.03 * Math.sin(i * 2.1 + c), y1, -0.05 - 0.008 * (i % 2), 0, i % 2 ? '#85796a' : '#7d7162', { bottom: true }); D.box(c - W / 2, c + W / 2, y1 - 0.06, y1, -0.08, 0, wood, { bottom: true }); } if (k === 'win') { for (let i = 1; i < 6; i++) D.box(c - W / 2 + W * i / 6 - 0.012, c - W / 2 + W * i / 6 + 0.012, y0, y1, -0.045, 0.0, wood); for (let j = 1; j < 9; j++) D.box(c - W / 2, c + W / 2, y0 + (y1 - y0) * j / 9 - 0.012, y0 + (y1 - y0) * j / 9 + 0.012, -0.045, 0.0, wood); for (const s of [-1, 1]) D.box(c + s * W / 2 - 0.05, c + s * W / 2 + 0.05, y0, y1, -0.07, 0, wood); } D.box(c - W / 2 - 0.06, c + W / 2 + 0.06, y0 - 0.09, y0, -0.2, 0, '#bfb192'); }
  // the blind arch with the door, and the arched bay to the right: the spandrels of the skin round a pointed head
  for (const [c, W, sp, top, back] of [[0, 3.62, 1.75, 3.7, sh], [-6.5, 1.62, 2.2, 3.55, dk]]) {
    const P = arch(W, sp, top); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; M.quad([c - a[0], a[1], -0.16], [c - b[0], b[1], -0.16], [c - b[0], 3.95, -0.16], [c - a[0], 3.95, -0.16], pl); M.quad([c - a[0], a[1], -0.16], [c - a[0], a[1], 0.02], [c - b[0], b[1], 0.02], [c - b[0], b[1], -0.16], '#a99b7e').quad([c - b[0], b[1], -0.16], [c - b[0], b[1], 0.02], [c - a[0], a[1], 0.02], [c - a[0], a[1], -0.16], '#a99b7e'); }
    for (const s of [-1, 1]) M.box(c + s * W / 2 - 0.03, c + s * W / 2 + 0.03, 0, sp, -0.16, 0.02, pl); D.quad([c + W / 2, 0, 0.0], [c - W / 2, 0, 0.0], [c - W / 2, top, 0.0], [c + W / 2, top, 0.0], back);
  }
  D.box(-0.5, 0.5, 0, 2.1, -0.05, 0.02, '#4b3623').box(-0.012, 0.012, 0, 2.1, -0.07, 0, '#1b130c').box(-0.6, 0.6, 2.1, 2.2, -0.08, 0, wood).box(-0.07, 0.07, 3.0, 3.25, -0.02, 0, dk); for (const s of [-1, 1]) { D.box(s * 0.25 - 0.17, s * 0.25 + 0.17, 0.2, 0.95, -0.065, 0, '#5c452e').box(s * 0.25 - 0.17, s * 0.25 + 0.17, 1.1, 1.95, -0.065, 0, '#5c452e').lathe(s * 0.1, -0.08, [[0.05, 1.0], [0.05, 1.03]], '#2b2723', 8); }
  M.box(-w - 0.03, w + 0.03, 4.12, 4.24, -0.24, 0, '#d2c5a8', { bottom: true }).box(-0.9, 0.9, -0.2, 0.16, -0.75, 0, '#a99b80');
  // roof: mud on brushwood, a thin eave, a low swell; spouts; the hut
  M.box(-w - 0.38, w + 0.38, H, H + 0.13, -0.52, B.d + 0.4, '#8c7a5c', { bottom: true }).box(-w - 0.3, w + 0.3, H + 0.12, H + 0.34, -0.42, B.d + 0.3, '#ab9674'); for (const x of [6.6, 2.1, -4.8]) D.box(x - 0.1, x + 0.1, H - 0.22, H + 0.02, -1.15, 0.1, '#c9bda2', { bottom: true });
  M.box(6.4, 7.9, H + 0.3, H + 1.35, 1.2, 2.6, pl).box(6.25, 8.05, H + 1.35, H + 1.47, 1.05, 2.75, '#a08b69', { bottom: true }); D.box(6.62, 7.68, H + 0.55, H + 1.2, 1.17, 1.22, dk);
  // the low wing on the right, the yard wall on the left
  M.box(-w - 7.2, -w, -0.3, 3.95, 1.2, 8, '#c2b497').box(-w - 7.5, -w, 3.95, 4.1, 0.9, 8.2, '#a08b69', { bottom: true }).box(w, w + 6, -0.3, 3.9, 2.4, 2.9, '#bcae90'); D.box(-w - 2.6, -w - 1.3, 0, 2.3, 1.16, 1.22, '#4b3623').box(-w - 1.96, -w - 1.94, 0, 2.3, 1.14, 1.2, '#1b130c').box(-w - 0.6, -w - 0.25, 1.1, 2.1, 1.16, 1.22, dk).box(-w - 4.2, -w - 3.7, 1.1, 2.1, 1.16, 1.22, dk).box(-w - 6, -w - 5.5, 1.1, 2.1, 1.16, 1.22, dk);
  const m = M.mesh(matt(S, 'mansion', { grain: 0.3, size: 5, stain: 0.14 }), { name: 'walls' }), d = D.mesh(matt(S, 'mansiontrim', { grain: 0.15, size: 1.2 }), { name: 'openings' }); G.add(m, d); G.position.set(B.x, 0, B.z);
  // two oil lamps: by the door and on the sill above
  const L = new Mould(); for (const [x, y, z] of [[0.95, 1.75, -0.3], [-1.2, 1.75, -0.3]]) L.lathe(x, z, [[0.05, y - 0.16], [0.075, y - 0.1], [0.06, y + 0.08], [0.02, y + 0.14]], '#f3e2b8', 8); const lm = matt(S, 'oil', { grain: 0, lamp: 0 }), k = lm.onBeforeCompile; lm.onBeforeCompile = (s, r) => { k(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.55, 0.18) * uLamp * (2.2 + 0.3 * sin(uTime * 9.0));\n#include <opaque_fragment>'); }; G.add(L.mesh(lm, { cast: false }));
  S.lamps.push({ x: B.x, z: B.z - 1.6, r: 11, k: 0.75 }, { x: B.x - 3, z: B.z - 6, r: 9, k: 0.25 }); G.userData.solids = [m, d]; return G;
}
