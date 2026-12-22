// Round the Nasir al-Mulk Mosque: its own plain brick back to the alley beside the portal, the roofs there; the alleys and
// the houses of the old Gowd-e Arabān quarter as OpenStreetMap maps them (./quarter-data.js: true outlines, one or two
// storeys, plastered or brick, flat mud roofs), among them, to the east, the outline of the shrine beside the mosque
// (Emamzadeh Zanjiri; only its outline and a plain dome are given, it is not part of the mosque).
import { Group, Mesh, MeshStandardMaterial, Shape, ShapeGeometry, ExtrudeGeometry, Path, SphereGeometry, CylinderGeometry } from 'three';
import { box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import * as roof from './mat/roof.js';
import { glassPatch, lightUniforms } from './light.js';
import { BLOCKS } from './quarter-data.js';
import { ST } from './stair.js';   // (its well is left open in the flat roof)
import { HALL, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/surroundings', name: { fa: 'پیرامون: کوچه و خانه‌های محله', en: 'Surroundings: alleys and quarter' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 160, d: 160, h: 9 }, sources: ['NOTES.md#site', 'SOURCES.md o01 p02'], budget: { tris: 6000 },
};
const prism = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
export function build(ctx = {}) {
  const g = new Group(), U = lightUniforms(), mB = brick.build(), mR = roof.build(), y0 = SITE.CY.y, E = SITE.ENTRY, C = SITE.CY, H = SITE.RANGE_H;
  g.name = 'surroundings';
  const plaster = glassPatch(new MeshStandardMaterial({ color: 0xc9baa0, roughness: 0.95 }), U, { key: 'plaster', out: true });
  const ground = glassPatch(new MeshStandardMaterial({ color: 0xa39a8a, roughness: 0.95 }), U, { key: 'ground', out: true });
  // ---- the mosque's own back to the alley: the wall on both sides of the portal, the flat roof behind it
  const P = new Parts(), d = [-0.541, -0.841], ap = E.R * Math.cos(Math.PI / 6), k = 1.77;
  const pc = [E.hashti[0] - Math.cos(Math.PI / 6) * ap + E.n[0] * k, E.hashti[1] + 0.5 * ap + E.n[1] * k], e = (s) => [pc[0] + d[0] * s, pc[1] + d[1] * s];
  const wall = ([ax, az], [bx, bz], h, t = 0.5) => { const l = Math.hypot(bx - ax, bz - az); return box(l, h - y0, t, 0, y0, -t / 2).rotateY(-Math.atan2(bz - az, bx - ax)).translate((ax + bx) / 2, 0, (az + bz) / 2); };
  const A = [-HALL.END_X - 0.3, HALL.WALL_Y + HALL.T_BACK], B = e(-5.9), D = [-26.2, C.z1];
  P.add(mB, wall(B, A, H + 0.35), wall(e(-3.5), B, H + 0.35), wall(D, e(3.5), H + 0.35));
  P.add(mR, prism([A, B, e(-3.3), [e(-3.3)[0] + 0.9, e(-3.3)[1] - 0.6], [e(3.3)[0] + 0.9, e(3.3)[1] - 0.6], e(3.4), D, [ST.x0 - 0.3, C.z1], [ST.x0 - 0.3, ST.z1 + 0.3], [ST.x1 + 0.35, ST.z1 + 0.3], [ST.x1 + 0.35, C.z1], [-HALL.END_X - 0.3, C.z1]], H - 0.02, H + 0.08));
  const own = P.build('mosque-back');
  // ---- the land, with holes under the court (the pool's mirror looks up from under it) and none under the rooms
  const sh = new Shape().moveTo(-100, -95).lineTo(95, -95).lineTo(95, 70).lineTo(-100, 70).closePath();
  sh.holes.push(new Path().moveTo(C.x0, C.z0).lineTo(C.x0, C.z1).lineTo(C.x1, C.z1).lineTo(C.x1, C.z0).closePath());
  const lg = new ShapeGeometry(sh).rotateX(Math.PI / 2), ix = lg.getIndex().array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } lg.computeVertexNormals(); lg.translate(0, y0 - 0.005, 0);
  const land = new Mesh(lg, ground); land.receiveShadow = true; land.name = 'land';
  // ---- the houses
  const Q = new Parts(), rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  BLOCKS.forEach(([id, p], n) => {
    const shrine = id === '836745690', r = rnd(n + 1), h = shrine ? 5.2 : r < 0.62 ? 3.4 + r * 1.6 : 6.2 + (r - 0.62) * 4;
    Q.add(shrine || rnd(n + 60) < 0.45 ? mB : plaster, prism(p, y0, h)); Q.add(mR, prism(p, h, h + 0.06));
    if (shrine) { const cx = -37, cz = -40.5; Q.add(mB, new CylinderGeometry(3.1, 3.2, 1.9, 24).translate(cx, h + 0.9, cz), new SphereGeometry(3.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(cx, h + 1.8, cz)); }
  });
  g.add(own, land, Q.build('houses', { cast: false })); g.userData = { ground: [land], portal: pc }; return g;
}
