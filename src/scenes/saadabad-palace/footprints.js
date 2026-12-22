// Where every building of the complex stands, marked flat on its level pad (layout.js BUILDINGS, from OpenStreetMap;
// pads from height.js): a pale stone-grey plate on each footprint with a darker 0.6 m band round its edge, so the
// plan reads from the air and on the ground. Not stand-ins: no walls or volumes; each building replaces its plate
// when its own part is built (PLAN.md). The named ones (museums and palaces) are a little lighter than the others.
import { Shape, ShapeGeometry, Mesh, MeshStandardMaterial, Group, BufferGeometry, Float32BufferAttribute } from 'three';
import { BUILDINGS } from './layout.js';
import { padOf } from './height.js';

export const meta = {
  id: 'saadabad-palace/footprints', name: { fa: 'جای ساختمان‌ها', en: 'Building footprints' },
  kind: 'terrain', place: 'saadabad-palace', made: 'code',
  size: { w: 860, d: 1130, h: 110 },
  sources: ['places/saadabad-palace/NOTES.md#buildings', 'src/scenes/saadabad-palace/layout.js (BUILDINGS, OpenStreetMap)', 'places/saadabad-palace/refs/site-aerial'],
  budget: { tris: 4000 },
};

// buildings that stand already
const BUILT = ['white-palace', 'green-palace'];
const LIFT = 0.04, BAND = 0.6;
export function build(ctx = {}) {
  const g = new Group(); g.name = 'footprints';
  const named = new MeshStandardMaterial({ color: 0xcfc8b8, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const other = new MeshStandardMaterial({ color: 0xb4ada0, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const edge = new MeshStandardMaterial({ color: 0x5e5a52, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const only = ctx.only;   // optional: a list of building keys to mark (the rest left out)
  const band = [];
  for (const b of BUILDINGS) {
    if ((only && !only.includes(b.key)) || BUILT.includes(b.key)) continue;
    const pad = padOf(b);
    // the plate: x and -z in the shape's plane, turned flat (shape y = -z, so it faces up after rotation.x = -90°)
    const s = new Shape(b.poly.map(([x, z]) => ({ x, y: -z })));
    const geo = new ShapeGeometry(s); geo.rotateX(-Math.PI / 2); geo.translate(0, pad + LIFT, 0);
    const m = new Mesh(geo, b.key ? named : other); m.name = `footprint-${b.key || b.osm}`; m.receiveShadow = true;
    m.userData.building = b; g.add(m);
    // the band just inside the outline
    const P = b.poly, n = P.length, area = P.reduce((a, p, i) => a + p[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * p[1], 0), sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const [ax, az] = P[i], [bx, bz] = P[(i + 1) % n], L = Math.hypot(bx - ax, bz - az) || 1;
      const ix = (-(bz - az) / L) * sgn * BAND, iz = ((bx - ax) / L) * sgn * BAND, y = pad + LIFT + 0.01;
      band.push(ax, y, az, bx, y, bz, bx + ix, y, bz + iz, ax, y, az, bx + ix, y, bz + iz, ax + ix, y, az + iz);
    }
  }
  const bg = new BufferGeometry(); bg.setAttribute('position', new Float32BufferAttribute(band, 3)); bg.computeVertexNormals();
  const bm = new Mesh(bg, edge); bm.name = 'footprint-edges'; edge.side = 2; g.add(bm);
  return g;
}
