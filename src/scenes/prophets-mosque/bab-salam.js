// The gate house of Bab as-Salam (gate01, gate02, gate03, p2-sal02 from close; p2-sal01 and day04 for its size): two piers of tan ashlar on a rough
// stone foot that spreads to a dark plinth; between them a tall recess: a net of raised lozenges round a pointed field of plant relief, a gilded cornice,
// a green band and a gilded keystone over the round arch on carved consoles. Inside a vaulted porch: marble dado, green, blue and crimson tile, blue
// windows with white ribs, a ring chandelier, and the inner door under a gilded grille. The bands carry texts in truth; here they are plain scrolls.
import { Mesh, Shape, Path, TorusGeometry, SphereGeometry } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, archShape, frame, panel, lathe, merge } from './kit.js';
export const meta = {
  id: 'prophets-mosque/bab-salam', name: { fa: 'سردر باب‌السلام', en: 'Gate house of Bab as-Salam' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 11.6, d: 7.8, h: 19 }, sources: ['places/prophets-mosque/NOTES.md#bab-salam'], budget: { tris: 9000 },
};
export const SIZE = { w: 11.6, h: 19, d: 7.8, open: 4.4, sp: 6.0 };   // open: between the piers; sp: the arch's spring
// a course of stone that spreads downward by `out`: x is the pier's middle, w its width above
const spread = (x, w, y0, y1, o0, o1, k, d) => { const g = box(1, y1 - y0, 1, 0, (y0 + y1) / 2, 0, k), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const o = p.getY(i) < (y0 + y1) / 2 ? o0 : o1; p.setX(i, x + Math.sign(p.getX(i)) * (w / 2 + o * 0.45)); p.setZ(i, p.getZ(i) > 0 ? o : -d); } g.computeVertexNormals(); return g; };
export function babSalam() {   // facing +z, its front at z = 0, the porch running to -d
  const { w, h, d, open: o, sp } = SIZE, G = [], half = o / 2, pw = (w - o) / 2, r = half - 0.2;
  for (const s of [-1, 1]) { const x = s * (half + pw / 2);
    G.push(box(pw, h - 2.4, d, x, (h + 2.4) / 2, -d / 2, K.BRICK), spread(x, pw, 0, 0.5, 0.75, 0.55, K.GREY, d), spread(x, pw, 0.5, 2.1, 0.5, 0.22, K.ROUGH, d), spread(x, pw, 2.1, 2.5, 0.3, 0.12, K.GREY, d));
    G.push(at(tag(new SphereGeometry(0.2, 10, 7), K.CREAM), x, 5.4, 0.08), box(0.62, 0.5, 0.05, x, 2.95, 0.03, K.OCHRE), box(0.13, 1.15, 0.07, x + (s < 0 ? 0.08 : 0), 6.6, 0.05, K.GOLD)); if (s < 0) { const g = box(0.12, 0.42, 0.07, 0, 0, 0, K.GOLD); g.rotateZ(-0.8); G.push(at(g, x - 0.08, 7.04, 0.05)); }   // the door's number in both scripts
    // carved consoles under the arch, the slender strip beside the net
    for (let i = 0; i < 4; i++) G.push(box(0.34 - i * 0.02, 0.36, 0.36 + i * 0.12, s * (half - 0.15 + i * 0.02), 5.2 + i * 0.36, -0.1, K.CREAM)); G.push(box(0.16, 9.2, 0.2, s * (half + 0.06), 11.3, 0.02, K.CREAM)); }
  // the wall over the arch
  const sh = new Shape([[-half, sp], [half, sp], [half, 16.4], [-half, 16.4]].map(([x, y]) => ({ x, y }))); const hole = new Path(); hole.moveTo(-r, sp); hole.absarc(0, sp, r, Math.PI, 0, true); hole.lineTo(-r, sp); sh.holes.push(hole);
  G.push(at(extrude(sh, 0.8, K.CREAM, 16), 0, 0, -1.0), at(frame(2 * r - 0.02, 0.01, 0.2, 0.26, K.CREAM, 0, 18), 0, sp, -0.36));
  const net = new Shape([[-half + 0.1, 9.0], [half - 0.1, 9.0], [half - 0.1, 15.6], [-half + 0.1, 15.6]].map(([x, y]) => ({ x, y }))), tw = 1.62; const p = new Path(); p.moveTo(-tw, 9.0); p.lineTo(tw, 9.0); p.lineTo(tw, 11.6); p.quadraticCurveTo(tw, 13.1, 0, 14.0); p.quadraticCurveTo(-tw, 13.1, -tw, 11.6); p.lineTo(-tw, 9.0); net.holes.push(p);
  G.push(at(extrude(net, 0.16, K.DIAPER, 10), 0, 0, -0.2), at(frame(2 * tw, 2.6, 0.12, 0.26, K.CREAM, 0.48, 10), 0, 9.0, -0.2), at(extrude(archShape(2 * tw, 0.6, 0.48), 0.1, K.CARVED, 10), 0, 11.0, -0.24));
  G.push(at(tag(new TorusGeometry(0.42, 0.05, 6, 24), K.CREAM), 0, 12.35, -0.1), at(tag(new SphereGeometry(0.3, 14, 8).scale(1, 1, 0.3), K.GREENTILE), 0, 12.35, -0.12));
  G.push(box(2 * tw, 0.42, 0.42, 0, 10.75, -0.06, K.GOLD), box(2 * tw - 0.1, 0.12, 0.5, 0, 11.02, -0.05, K.GOLD), box(2 * tw - 0.1, 0.95, 0.12, 0, 9.98, -0.12, K.GREENTILE), box(2 * tw, 0.16, 0.24, 0, 9.42, -0.08, K.GOLD), box(0.42, 0.95, 0.24, 0, 8.72, -0.1, K.GOLD), box(0.26, 0.3, 0.2, 0, 8.15, -0.1, K.GOLD));
  for (let i = 0; i < 15; i++) G.push(box(0.17, 0.3, 0.3, -half + 0.2 + i * (o - 0.4) / 14, 15.8, -0.04, K.CREAM)); G.push(box(o + 0.3, 0.2, 0.5, 0, 16.05, -0.05, K.CREAM), box(o, h - 16.2, d, 0, (h + 16.2) / 2, -d / 2, K.BRICK));
  G.push(box(w + 0.3, 0.26, d + 0.3, 0, h - 0.9, -d / 2 + 0.05, K.TAN), box(w + 0.5, 0.3, d + 0.5, 0, h, -d / 2 + 0.05, K.CREAM), box(w, 0.1, d, 0, h - 0.02, -d / 2, K.ROOF));
  // the porch: walls with their bands, the blue vault, a chandelier, the inner door
  for (const s of [-1, 1]) for (const [y0, y1, k, t] of [[0, 0.35, K.GRANITE, 0.12], [0.35, 2.1, K.MARBLE, 0.08], [2.1, 2.55, K.GREENTILE, 0.1], [2.55, 2.75, K.BLUETILE, 0.1], [2.75, 3.4, K.GREENTILE, 0.1], [3.4, 3.8, K.BLUETILE, 0.1], [3.8, 4.5, K.GREENTILE, 0.1], [4.5, 4.62, K.CREAM, 0.22], [4.62, 5.4, K.CRIMSON, 0.12], [5.4, 5.6, K.CREAM, 0.26], [5.6, 8.4, K.BLUETILE, 0.06]]) G.push(box(t, y1 - y0, d - 1.9, s * (half - t / 2), (y0 + y1) / 2, -d / 2 - 0.35, k));
  const v = lathe([[2.9, 0], [2.75, 0.5], [2.3, 1.1], [1.4, 1.6], [0.02, 1.8]], 8, K.BLUETILE); { const q = v.attributes.position, n = v.attributes.normal; for (let i = 0; i < q.count; i += 3) { for (const a of [q, n]) for (const c of ['X', 'Y', 'Z']) { const x = a['get' + c](i + 1); a['set' + c](i + 1, a['get' + c](i + 2)); a['set' + c](i + 2, x); } } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } G.push(at(v, 0, 8.3, -d / 2 - 0.3, Math.PI / 8));   // seen from below
  G.push(box(0.05, 2.2, 0.05, 0, 9.0, -2.9, K.GOLD), at(lathe([[0.95, 0], [1.05, 0.05], [1.05, 0.28], [0.95, 0.32]], 20, K.GOLD), 0, 6.6, -2.9), at(lathe([[0.5, 0], [0.6, 0.05], [0.6, 0.24], [0.5, 0.28]], 16, K.GOLD), 0, 7.35, -2.9), at(lathe([[0.05, 0], [0.2, 0.2], [0.12, 0.6], [0.2, 1.0], [0.04, 1.3]], 10, K.GOLD), 0, 6.75, -2.9)); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; G.push(box(0.12, 0.36, 0.12, Math.sin(a) * 1.05, 7.0, Math.cos(a) * 1.05 - 2.9, K.LAMP)); }
  const iw = 3.0, isp = 4.3, wl = new Shape([[-half, 0], [half, 0], [half, 8.6], [-half, 8.6]].map(([x, y]) => ({ x, y }))); wl.holes.push(archShape(iw, isp, 0, Path)); G.push(at(extrude(wl, 0.6, K.CARVED, 14), 0, 0, -d + 0.3), at(frame(iw - 0.04, isp, 0.26, 0.16, K.CREAM, 0, 14), 0, 0, -d + 0.86));
  const gr = extrude(archShape(iw - 0.1, 0.05), 0.05, K.LATT2, 12); G.push(at(gr, 0, isp - 0.05, -d + 0.5), box(iw, 0.14, 0.2, 0, isp - 0.08, -d + 0.5, K.GOLD)); for (const s of [-1, 1]) G.push(box(0.1, isp - 0.15, 1.35, s * (iw / 2 + 0.02), isp / 2, -d - 0.45, K.WOOD), box(0.14, 3.2, 0.9, s * (iw / 2 + 0.02), 2.1, -d - 0.45, K.OCHRE));
  return merge(G);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(babSalam(), U.mat)); }
