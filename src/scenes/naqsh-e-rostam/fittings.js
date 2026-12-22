// Today's fittings: the low glass-topped sign boards along the walk, the wire fence, the paved terrace's shade roofs and
// benches, the tube scaffold up to Xerxes' tomb.
import { Object3D, MeshStandardMaterial, CylinderGeometry, BoxGeometry, Mesh, Group, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TOMBS } from './site.js';
import { hex as lin } from './util.js';
import { at } from './path.js';

export const meta = {
  id: 'naqsh-e-rostam/fittings', name: { fa: 'تابلوها، سایبان‌ها و داربست', en: 'Signs, shade roofs and scaffold' }, kind: 'prop', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 340, d: 110, h: 20 }, sources: ['NOTES.md#fittings'], budget: { tris: 14000 },
};
const colorize = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };
export function fittings(groundY, patch) {
  const grp = new Group(), parts = [], metal = [];
  // the glass sign boards: tilted panes on low steel frames before each relief and tomb
  const signs = []; for (const [s, k] of [[-211, 1], [-198, 1], [-47, 2], [-6, 2], [26, 4], [48, 2], [104, 2], [150, 1]]) for (let i = 0; i < k; i++) { const p = at(s + (i - (k - 1) / 2) * 2.1, s === 150 ? 14 : 20.5); signs.push([p.x, p.z, p.r]); }
  signs.push([-46, 63, 0], [-30, 64, 0]);
  for (const [x, z, ry] of signs) {
    const y = groundY(x, z);
    const pane = new BoxGeometry(1.6, 0.03, 1.0); pane.rotateX(0.42); pane.rotateY(ry); pane.translate(x, y + 0.62, z); parts.push(colorize(pane, lin(0x6f9a8e)));
    for (const dx of [-0.65, 0.65]) metal.push(colorize(new BoxGeometry(0.05, 0.6, 0.05).translate(x + dx * Math.cos(ry), y + 0.3, z - dx * Math.sin(ry)), lin(0x3d3e40)));
  }
  // the low wire fence along the walk at the foot of the rock: steel posts every 3 m, one strand
  let prev = null;
  for (let s = -70; s <= 118; s += 3) {
    const p = at(s, 13), y = groundY(p.x, p.z);
    metal.push(colorize(new BoxGeometry(0.04, 0.6, 0.04).translate(p.x, y + 0.3, p.z), lin(0x6a665e)));
    if ([-46, -4, 26, 47, 104].some((q) => Math.abs(s - 1.5 - q) < 3)) prev = null;   // open before the panels
    if (prev) { const dx = p.x - prev[0], dy = y - prev[1], dz = p.z - prev[2], L = Math.hypot(dx, dz), w = new BoxGeometry(L, 0.012, 0.012); w.rotateZ(Math.atan2(dy, L)); w.rotateY(-Math.atan2(dz, dx)); w.translate((p.x + prev[0]) / 2, (y + prev[1]) / 2 + 0.55, (p.z + prev[2]) / 2); metal.push(colorize(w, lin(0x7a766e))); }
    prev = [p.x, y, p.z];
  }
  // white shade awnings on four poles (one near the east end, one before the plaza's middle)
  for (const [x, z] of [[-3, 100], [28, 97], [148, 74]]) {
    const y = groundY(x, z);
    parts.push(colorize(new BoxGeometry(4.2, 0.06, 3.2).translate(x, y + 2.6, z), lin(0xe9e6de)));
    for (const dz of [-1.6, 1.6]) parts.push(colorize(new BoxGeometry(4.2, 0.32, 0.03).translate(x, y + 2.45, z + dz), lin(0xdedad0)));   // the hanging valance
    for (const dx of [-2.1, 2.1]) parts.push(colorize(new BoxGeometry(0.03, 0.32, 3.2).translate(x + dx, y + 2.45, z), lin(0xd4d0c6)));
    for (const [dx, dz] of [[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]]) metal.push(colorize(new CylinderGeometry(0.04, 0.04, 2.6, 5).translate(x + dx, y + 1.3, z + dz), lin(0x5a5a5a)));
  }
  // wooden benches and tables on the paved terrace
  for (const [x, z, a] of [[-3, 99, 0], [-7, 96, 1.57], [28, 98.5, 0], [24, 95, 0.1], [24.3, 101, 0], [29.5, 94.4, 0]]) { const y = groundY(x, z); parts.push(colorize(new BoxGeometry(1.9, 0.07, 0.5).rotateY(a).translate(x, y + 0.45, z), lin(0x7a5638))); for (const d of [-0.75, 0.75]) parts.push(colorize(new BoxGeometry(0.08, 0.45, 0.45).rotateY(a).translate(x + Math.cos(a) * d, y + 0.22, z - Math.sin(a) * d), lin(0x5d4029))); }
  // the scaffold on Xerxes' tomb: a lattice of tubes from the ground up past the bottom register
  const T = TOMBS.find((t) => t.scaffold);
  if (T) {
    const c = Math.cos(T.rot), s = Math.sin(T.rot), W = 6, D = 3.2, Hh = T.y + 10;
    const P = (u, y, w) => [T.x + c * u + s * (w + T.cut + 1.2), y, T.z - s * u + c * (w + T.cut + 1.2)];
    const tube = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); const g = new CylinderGeometry(0.035, 0.035, L, 4); g.translate(0, L / 2, 0); const o = new Object3D(); o.position.set(...a); o.lookAt(b[0], b[1], b[2]); o.rotateX(Math.PI / 2); o.updateMatrix(); g.applyMatrix4(o.matrix); metal.push(colorize(g, lin(0x8a8b8c))); };
    for (let u = -W; u <= W + 0.01; u += 2) for (const w of [0, D]) tube(P(u, groundY(...[P(u, 0, w)[0], P(u, 0, w)[2]]) - 0.1, w), P(u, Hh, w));
    for (let y = 2; y <= Hh; y += 2) { tube(P(-W, y, 0), P(W, y, 0)); tube(P(-W, y, D), P(W, y, D)); for (let u = -W; u <= W + 0.01; u += 4) tube(P(u, y, 0), P(u, y, D)); }
    for (let y = 2; y < Hh - 2; y += 4) tube(P(-W, y, D), P(W, y + 2, D));
    for (let y = 4; y <= Hh; y += 4) parts.push(colorize(new BoxGeometry(12, 0.05, 1.2).applyMatrix4(new Object3D().matrix).translate(0, 0, 0), lin(0x8d7a5a)).rotateY(T.rot).translate(...P(0, y, 1.6)));
  }
  grp.add(new Mesh(mergeGeometries(parts.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) {} return g.index ? g.toNonIndexed() : g; })), patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05 }), 'fit')));
  grp.add(new Mesh(mergeGeometries(metal.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.6 }), 'metal')));
  grp.children.forEach((m) => { m.castShadow = true; });
  return grp;
}

export const build = (ctx = {}) => fittings(ctx.groundY || (() => 0), ctx.patch || ((m) => m));
