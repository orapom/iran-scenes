// Cloth hung by its upper edge: a long banner on a bar, a printed cloth stretched between two posts, a great cloth over the front of an iwan. With the
// bar and its end knobs, or the cord along the edges and the ties at the corners.
import { BoxGeometry, Color, Group, MeshStandardMaterial, Mesh, BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Cloth } from '../cloth.js';
import { designOf } from './designs.js';
import { bar } from './pole.js';
import { ball } from './finials.js';

export const meta = {
  id: 'shared/hanging-banners', name: { fa: 'پرده و پارچهٔ آویخته', en: 'Hanging and stretched banners' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 8.6, d: 1.2, h: 4.2 }, budget: { tris: 60000 },
  sources: ['places/bayn-al-haramayn/SOURCES.md p24, p25 (printed cloths tied between the ribs, narrow ones on the posts)', 'places/imam-ali-shrine/SOURCES.md a01 (the great cloth over the iwan)'],
};
// hang: 'bar' (a bar through the upper hem, the rest free), 'spread' (a cord along the upper edge, the lower corners tied), 'frame' (held above and below:
// between two bars, or a great cloth lashed to a frame), 'corners' (only the two upper corners)
// at: the middle of the upper edge, one or many; turn: radians about y (one, or one for each). `ties`: metres of cord beyond each tied corner (0: none), or
// four points [x, y, z] in the banner's own frame (upper left, upper right, lower left, lower right) where the cords end
export function banner(ctx, { design = 'black', w = 1, h, at = [[0, 3, 0]], turn = 0, hang = 'bar', rod = { r: 0.014, over: 0.06, color: '#8f8a80', knob: true }, ties = hang === 'spread' || hang === 'corners' ? 0.5 : 0, foot = hang === 'bar' ? 0.12 : 0, look = {}, cloth = {}, near, still, wind, calm, slack } = {}) {
  const D = designOf(design, w, h), H = h || w / D.ratio, G = new Group(), P = []; G.name = 'banner'; const t = (i) => (Array.isArray(turn) ? turn[i] : turn);
  const c = new Cloth(ctx, { hang, w, h: H, foot, near, still, wind, calm, slack, name: 'banner', ...D.cloth, ...cloth, look: { ...D.look, hoist: 0, hem: 0.02, hemEnd: 0.02, ...look }, items: at.map((p, i) => ({ at: p, turn: t(i) })) });
  const put = (g, col, metal, rough, m) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, k = new Color(col), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([k.r, k.g, k.b], i * 3); q.setAttribute('color', new BufferAttribute(C, 3)); if (q.attributes.uv) q.deleteAttribute('uv'); P.push(q.rotateY(m.turn).translate(...m.at)); };
  at.forEach((p, i) => { const m = { at: p, turn: t(i) };
    if ((hang === 'bar' || hang === 'frame') && rod) for (const y of hang === 'frame' ? [0, -H * (1 - (slack ?? 0.012))] : [0]) { const e = w / 2 + rod.over; put(bar([-e, y, 0], [e, y, 0], rod.r, rod.r, 10), rod.color, 0, 0, m); if (rod.knob) for (const s of [-1, 1]) put(ball(rod.r * 1.7).rotateZ(-s * Math.PI / 2).translate(s * e, y, 0), rod.color, 0, 0, m); }
    if (ties) { const k = 1 - (slack ?? 0.012) * (hang === 'spread' ? 1 : 0), X = w / 2 * k, Y = -H * k, L = Array.isArray(ties) ? ties : [[-X - ties, ties * 0.08, 0], [X + ties, ties * 0.08, 0], [-X - ties * 0.8, Y - ties * 0.5, 0], [X + ties * 0.8, Y - ties * 0.5, 0]], C = [[-X, 0, 0], [X, 0, 0], [-X, Y, 0], [X, Y, 0]];
      C.forEach((q, j) => { if (L[j] && (j < 2 || hang === 'spread')) put(bar(q, L[j], 0.004, 0.004, 5), '#1d1c1a', 0, 0, m); }); if (hang === 'spread') put(bar(C[0], C[1], 0.0055, 0.0055, 5), '#1d1c1a', 0, 0, m); }
  });
  if (P.length) { const q = new Mesh(mergeGeometries(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, name: 'banner-rods' })); q.castShadow = true; q.name = 'banner-rods'; G.add(q); }
  G.add(c.object); G.userData.cloth = c; G.userData.materials = c.mats; G.userData.update = (a, b, cam) => c.update(a, b, cam); delete c.object.userData.update; return G;
}
export function build(ctx) {
  const G = new Group(), L = [banner(ctx, { design: 'green', w: 0.9, h: 3, at: [[-3.4, 4, 0]], wind: 1.2 }), banner(ctx, { design: 'black', w: 2.6, h: 1.1, at: [[-0.6, 3.6, 0]], hang: 'spread' }), banner(ctx, { design: 'red', w: 2.4, h: 2.6, at: [[2.9, 4, 0]], hang: 'frame' })];
  for (const [x, h] of [[-3.95, 4.05], [-2.45, 3.75], [1.25, 3.75]]) { const p = new Mesh(new BoxGeometry(0.05, h, 0.05).translate(x, h / 2, -0.06), new MeshStandardMaterial({ color: '#8a8478' })); G.add(p); } L.forEach((q) => G.add(q));
  return G;   // (each child brings its own update: partHooks finds them)
}
