// The arched relief panels on the back walls of two bench niches in the bath's changing hall: a flowering tree on a trellis with two
// grazing deer, one suckling a fawn, birds in the branches and a row of plants, cream on a dark ground (r0042, r0027; r0044 shows
// which walls). The niche heads are smooth vaults with painted bands (parts/bath-bands.js): the muqarnas hoods of step 11 were wrong.
import { Group, Mesh, MeshStandardMaterial, RedFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from '../materials/canvas.js';
import { archSheet, merge } from './window-kit.js';
import { basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/bath-relief', name: { fa: 'گچ‌بری گوزن و درخت', en: 'Deer and tree plaster relief' },
  kind: 'relief', place: 'arg-karim-khan', made: 'code', size: { w: 1.62, d: .02, h: 1.98 },
  sources: ['inventory #53: r0027 (doe and fawn, close), r0042 (the whole panel)', 'r0044 (its place)'], budget: { tris: 400 },
};
const HALL = [-30.7, 53.2], R = 3.25, FLOOR = -.9, ARCH = { w: 1.62, spring: 1.12, rise: .86 };
// side i of the octagon, `v` out from its middle: X along the wall, Z into the hall
const side = (i, v, y) => { const a = (180 + 45 * i) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return basis({ o: [HALL[0] - s * v, y, HALL[1] - c * v], a: [c, 0, -s], n: [s, 0, c] }); };

function panel() {
  const W = 760, H = 1000, g = canvas(W, H), b = canvas(W, H), r = rng(9701), n = noise2(9703, 32);             // 400 px a metre
  const PL = 'rgb(206,197,176)', both = (f) => { f(g, PL); f(b, '#d0d0d0'); };
  g.fillStyle = 'rgb(88,83,73)'; g.fillRect(0, 0, W, H); b.fillStyle = '#404040'; b.fillRect(0, 0, W, H);
  const flower = (x, y, s) => both((q, c) => { q.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + x; q.beginPath(); q.ellipse(x + s * .6 * Math.cos(a), y + s * .6 * Math.sin(a), s * .52, s * .34, a, 0, 7); q.fill(); } q.fillStyle = q === g ? 'rgb(88,83,73)' : '#404040'; q.beginPath(); q.arc(x, y, s * .2, 0, 7); q.fill(); });
  const leaf = (x, y, a, s) => both((q, c) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = c; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(s * .5, -s * .35, s, 0); q.quadraticCurveTo(s * .5, s * .35, 0, 0); q.fill(); q.restore(); });
  const line = (pts, w) => both((q, c) => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) q.lineTo(...pts[i]); q.stroke(); });
  // the tree: trunk, boughs, a crown packed with flowers
  for (let i = 0; i < 9; i++) { line([[330 + i * 12.5, 985], [364 + i * 4, 740]], 3); line([[380, 740], [330 + i * 12.5, 620]], 3); }
  line([[380, 640], [380, 90]], 7); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) line([[380, 600 - i * 58], [380 + s * (300 - 24 * i), 520 - i * 56]], 4);
  // flowers fill everything above the deer, in staggered rows; plants in a row below
  for (let j = 0; j < 23; j++) for (let i = 0; i < 24; i++) { const x = (i + (j % 2 ? .5 : 0) + .3 * (r() - .5)) * 33, y = 36 + j * 27 + 8 * (r() - .5); if (Math.abs(x - 380) < 95 && y > 560) continue; r() < .68 ? flower(x, y, 11 + 4 * r()) : leaf(x, y, r() * 6.3, 22); }
  for (let i = 0; i < 27; i++) { const x = 16 + i * 28, y = 830 + 34 * r(); if (Math.abs(x - 380) < 60) continue; line([[x, 1000], [x + 4 * (r() - .5), y]], 3.5); for (let k = 0; k < 4; k++) leaf(x, 960 - k * 26, k % 2 ? -.6 : -2.5, 20); r() < .5 ? flower(x, y - 8, 14) : leaf(x, y + 4, -1.57, 30); }
  // the trellis round the trunk
  line([[290, 850], [318, 610], [442, 610], [470, 850]], 7); line([[296, 780], [464, 780]], 7); for (const s of [-1, 1]) line([[380 + s * 60, 610], [380 + s * 20, 700], [380 + s * 72, 780]], 5);
  // a deer, facing the trunk; d = 1 looks right
  const deer = (x, y, d, s, fawn) => both((q, c) => { q.save(); q.translate(x, y); q.scale(d * s, s); q.fillStyle = q.strokeStyle = c; q.lineJoin = q.lineCap = 'round';
    q.beginPath(); q.moveTo(-88, -20); q.bezierCurveTo(-86, -62, -30, -58, 10, -56); q.bezierCurveTo(48, -56, 62, -40, 78, -12); q.lineTo(112, 34); q.lineTo(126, 56); q.lineTo(112, 62); q.lineTo(92, 44); q.lineTo(66, 16); q.bezierCurveTo(44, 26, 10, 16, -30, 18); q.bezierCurveTo(-60, 20, -88, 14, -88, -20); q.fill();
    q.lineWidth = 10; for (const [a, b1, c1] of [[-74, -84, -78], [-58, -50, -62], [40, 34, 44], [56, 62, 54]]) { q.beginPath(); q.moveTo(a, 6); q.lineTo(b1, 46); q.lineTo(c1, 88); q.stroke(); }
    q.lineWidth = 7; q.beginPath(); q.moveTo(-86, -28); q.lineTo(-102, 4); q.stroke(); q.beginPath(); q.moveTo(94, 22); q.lineTo(112, 6); q.moveTo(100, 28); q.lineTo(122, 16); q.stroke();
    if (fawn) { q.beginPath(); q.ellipse(-8, 44, 34, 13, .1, 0, 7); q.fill(); q.lineWidth = 6; for (const a of [-34, -20, 10, 22]) { q.beginPath(); q.moveTo(a, 48); q.lineTo(a - 4, 88); q.stroke(); } q.beginPath(); q.moveTo(22, 40); q.lineTo(34, 20); q.stroke(); q.beginPath(); q.ellipse(38, 16, 11, 6, -.5, 0, 7); q.fill(); }
    q.restore(); });
  deer(165, 745, 1, 1.02, true); deer(595, 745, -1, 1.02, false);
  for (const [x, y, d] of [[290, 470, 1], [470, 430, -1], [230, 330, 1], [530, 300, -1]]) both((q, c) => { q.save(); q.translate(x, y); q.scale(d, 1); q.fillStyle = c; q.beginPath(); q.ellipse(0, 0, 24, 12, -.2, 0, 7); q.fill(); q.beginPath(); q.arc(22, -13, 9, 0, 7); q.fill(); q.beginPath(); q.moveTo(-18, 2); q.lineTo(-48, 16); q.lineTo(-20, 10); q.fill(); q.beginPath(); q.moveTo(30, -14); q.lineTo(40, -11); q.lineTo(30, -9); q.fill(); q.restore(); });
  const im = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4, l = .9 + .16 * n(x / 30, y / 30) + .06 * (r() - .5); for (let c = 0; c < 3; c++) im.data[p + c] *= l; } g.putImageData(im, 0, 0);
  return new MeshStandardMaterial({ map: texture(g), bumpMap: texture(b, false, RedFormat), bumpScale: 4, roughness: 1 });
}

export function build(ctx, scene = false, M = {}) {
  const root = new Group(); root.name = 'Bath plasterwork'; const fin = (k, m) => (M.finish ? M.finish(k, m) : m), inner = archSheet(ARCH, 0, 0, 0, (x, y) => [x / ARCH.w + .5, y / 1.98]);
  // on the back walls of two facing bench niches, inside the frames of parts/bath-bands.js
  const at = scene ? [0, 4].map((i) => side(i, R + 1.32 - .115, FLOOR + 1.32)) : [basis({ o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] })];
  const m = new Mesh(merge(at.map((q) => inner.clone().applyMatrix4(q))), fin('bathDeer', panel())); m.name = 'deer relief'; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); return root;
}
