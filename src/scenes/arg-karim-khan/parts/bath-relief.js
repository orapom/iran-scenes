// Plasterwork of the bath's octagonal changing hall: the muqarnas hoods in the heads of the four deep niches (r0044,
// r0042) and the arched relief panels between them: a flowering tree with two grazing deer, one suckling a fawn, birds in
// the branches, white on a dark ground, in a border of red and white diamonds (r0027, r0042).
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from '../materials/canvas.js';
import { limePlaster } from '../materials/lime-plaster.js';
import { archSheet, archBand, sheet, merge, shadeRelief } from './window-kit.js';
import { shahneshinGeometry } from './shahneshin.js';
import { basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/bath-relief', name: { fa: 'گچ‌بری گوزن و درخت', en: 'Deer and tree plaster relief' },
  kind: 'relief', place: 'arg-karim-khan', made: 'code', size: { w: 1.9, d: .04, h: 2.4 },
  sources: ['inventory #53: r0027 (doe and fawn, close), r0042 (the whole panel); #49: r0044, r0004 (niche heads)'], budget: { tris: 18000 },
};
const HALL = [-30.7, 53.2], R = 3.25, FLOOR = -.9, ARCH = { w: 1.7, spring: 1.35, rise: .95 };
// side i of the octagon, `v` out from its middle: X along the wall, Z into the hall
const side = (i, v, y) => { const a = (180 + 45 * i) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return basis({ o: [HALL[0] - s * v, y, HALL[1] - c * v], a: [c, 0, -s], n: [s, 0, c] }); };

function panel() {
  const W = 760, H = 1000, g = canvas(W, H), b = canvas(W, H), r = rng(9701), n = noise2(9703, 32);             // 400 px a metre
  const PL = 'rgb(226,214,192)', both = (f) => { f(g, PL); f(b, '#d0d0d0'); };
  g.fillStyle = 'rgb(84,78,70)'; g.fillRect(0, 0, W, H); b.fillStyle = '#404040'; b.fillRect(0, 0, W, H);
  const flower = (x, y, s) => both((q, c) => { q.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + x; q.beginPath(); q.ellipse(x + s * .6 * Math.cos(a), y + s * .6 * Math.sin(a), s * .52, s * .34, a, 0, 7); q.fill(); } q.fillStyle = q === g ? 'rgb(70,66,64)' : '#404040'; q.beginPath(); q.arc(x, y, s * .2, 0, 7); q.fill(); });
  const leaf = (x, y, a, s) => both((q, c) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = c; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(s * .5, -s * .35, s, 0); q.quadraticCurveTo(s * .5, s * .35, 0, 0); q.fill(); q.restore(); });
  const line = (pts, w) => both((q, c) => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) q.lineTo(...pts[i]); q.stroke(); });
  // the tree: trunk, boughs, a crown packed with flowers
  line([[380, 930], [380, 560]], 20); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) line([[380, 700 - i * 60], [380 + s * (90 + 24 * i), 640 - i * 72]], 8 - i * .6);
  for (let i = 0; i < 330; i++) { const x = r() * W, y = 60 + r() * 600, half = 330 * Math.sqrt(Math.max(0, y - 40) / 620) + 20; if (Math.abs(x - 380) > half) continue; r() < .62 ? flower(x, y, 12 + 7 * r()) : leaf(x, y, r() * 6.3, 26); }
  for (let i = 0; i < 90; i++) { const x = 40 + r() * (W - 80), y = 850 + r() * 90; line([[x, 950], [x + 6 * (r() - .5), y]], 3); r() < .5 ? flower(x, y - 6, 12) : leaf(x, y, -1.6 + r(), 24); }
  // a deer, facing the trunk; d = 1 looks right
  const deer = (x, y, d, s, fawn) => both((q, c) => { q.save(); q.translate(x, y); q.scale(d * s, s); q.fillStyle = q.strokeStyle = c; q.lineJoin = q.lineCap = 'round';
    q.beginPath(); q.moveTo(-88, -20); q.bezierCurveTo(-86, -62, -30, -58, 10, -56); q.bezierCurveTo(48, -56, 62, -40, 78, -12); q.lineTo(112, 34); q.lineTo(126, 56); q.lineTo(112, 62); q.lineTo(92, 44); q.lineTo(66, 16); q.bezierCurveTo(44, 26, 10, 16, -30, 18); q.bezierCurveTo(-60, 20, -88, 14, -88, -20); q.fill();
    q.lineWidth = 10; for (const [a, b1, c1] of [[-74, -84, -78], [-58, -50, -62], [40, 34, 44], [56, 62, 54]]) { q.beginPath(); q.moveTo(a, 6); q.lineTo(b1, 46); q.lineTo(c1, 88); q.stroke(); }
    q.lineWidth = 7; q.beginPath(); q.moveTo(-86, -28); q.lineTo(-102, 4); q.stroke(); q.beginPath(); q.moveTo(94, 22); q.lineTo(112, 6); q.moveTo(100, 28); q.lineTo(122, 16); q.stroke();
    if (fawn) { q.beginPath(); q.ellipse(-8, 44, 34, 13, .1, 0, 7); q.fill(); q.lineWidth = 6; for (const a of [-34, -20, 10, 22]) { q.beginPath(); q.moveTo(a, 48); q.lineTo(a - 4, 88); q.stroke(); } q.beginPath(); q.moveTo(22, 40); q.lineTo(34, 20); q.stroke(); q.beginPath(); q.ellipse(38, 16, 11, 6, -.5, 0, 7); q.fill(); }
    q.restore(); });
  deer(190, 780, 1, 1, true); deer(570, 780, -1, 1, false);
  for (const [x, y, d] of [[290, 470, 1], [470, 430, -1], [230, 330, 1], [530, 300, -1]]) both((q, c) => { q.save(); q.translate(x, y); q.scale(d, 1); q.fillStyle = c; q.beginPath(); q.ellipse(0, 0, 24, 12, -.2, 0, 7); q.fill(); q.beginPath(); q.arc(22, -13, 9, 0, 7); q.fill(); q.beginPath(); q.moveTo(-18, 2); q.lineTo(-48, 16); q.lineTo(-20, 10); q.fill(); q.beginPath(); q.moveTo(30, -14); q.lineTo(40, -11); q.lineTo(30, -9); q.fill(); q.restore(); });
  const im = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4, l = .9 + .16 * n(x / 30, y / 30) + .06 * (r() - .5); for (let c = 0; c < 3; c++) im.data[p + c] *= l; } g.putImageData(im, 0, 0);
  return new MeshStandardMaterial({ map: texture(g), bumpMap: texture(b, false), bumpScale: 4, roughness: 1 });
}
function diamonds() { const g = canvas(128, 64); g.fillStyle = 'rgb(228,216,194)'; g.fillRect(0, 0, 128, 64); for (const [x, c] of [[32, 'rgb(142,58,56)'], [96, 'rgb(66,62,62)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 27, 32); g.lineTo(x, 5); g.lineTo(x + 27, 32); g.lineTo(x, 59); g.fill(); } return new MeshStandardMaterial({ map: texture(g), roughness: 1 }); }

export function build(ctx, scene = false, M = {}) {
  const root = new Group(); root.name = 'Bath plasterwork'; const fin = (k, m) => (M.finish ? M.finish(k, m) : m), one = basis({ o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] });
  const at = scene ? [1, 7].map((i) => side(i, R - .055, FLOOR + 1.16)) : [one];
  const inner = archSheet(ARCH, 0, 0, 0, (x, y) => [x / 1.9 + .5, y / 2.5]);
  // the border: over the arch, down both sides and along the foot, `u` always along it
  const outer = { w: ARCH.w + .24, spring: ARCH.spring, rise: ARCH.rise + .12 }, swap = (g) => { const uv = g.attributes.uv; for (let i = 0; i < 6; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v * 6.6, u); } return g; };
  const foot = sheet(-ARCH.w / 2 - .12, -.12, ARCH.w / 2 + .12, 0, .006), fu = foot.attributes.uv; for (let i = 0; i < 6; i++) fu.setX(i, fu.getX(i) * 9);
  const frame = merge([archBand(outer, 0, .12, .006, .216), foot, ...[-1, 1].map((e) => swap(sheet(e * (ARCH.w / 2 + .06) - .06, 0, e * (ARCH.w / 2 + .06) + .06, ARCH.spring, .006)))]);
  const add = (l, mat, name, color) => { const m = new Mesh(merge(l, color), mat); m.name = name; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); };
  add(at.map((m) => inner.clone().applyMatrix4(m)), fin('bathDeer', panel()), 'deer relief'); add(at.map((m) => frame.clone().applyMatrix4(m)), fin('bathDiamond', diamonds()), 'diamond border');
  const W = 2 * R * Math.tan(Math.PI / 8), hoods = (scene ? [0, 2, 4, 6] : [0]).map((i) => { const d = i % 4 === 0 ? 1.32 : 1.91; return shadeRelief(shahneshinGeometry({ half: W / 2 - .06, depth: d - .14, y0: 0, top: 1.2, box: true, walls: false }), 1.1).applyMatrix4(scene ? side(i, R + .06, FLOOR + 2.74) : one.clone().setPosition(0, 0, -.4)); });
  add(hoods, M.limeRelief || Object.assign(limePlaster(), { vertexColors: true }), 'niche hoods', true);
  return root;
}
