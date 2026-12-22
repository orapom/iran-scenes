// The Marble Throne (Takht-e Marmar) inside the iwan: a wide platform of pale yellow Yazd marble carried on carved
// standing figures (men and women, hands to the chest or raised), a carved edge band, little statuettes on posts at the
// corners and along the back, scrolled side panels and a raised back with a scrolled crest, a twisted post under the
// middle, and in front on the right two stepped blocks with pierced scroll panels and a lion lying beside them.
// From the photos refs/m02 (close, from the front right), refs/m09 and refs/m16 (through the iwan). Sizes are read from
// the photos against the 1.6 m visitors and the 9 m columns; the throne's own published measurements are not used.
//
// Frame: x across (east +), y up from the hall floor, z toward the garden (+); (0, 0, 0) is the middle of the front edge.
import { Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alone } from './alone.js';
import { litPatch } from './materials.js';
import { marbleTextures } from './tex.js';

export const meta = {
  id: 'golestan-palace/throne', name: { fa: 'تخت مرمر', en: 'Marble Throne' }, kind: 'statue', place: 'golestan-palace', made: 'code',
  size: { w: 5.1, d: 3.7, h: 1.9 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 9000 },
};

const W = 2.5, DEP = 2.5, DECK = 1.0, DT = 0.16;   // half width, depth, height of the deck's underside, deck thickness

// a standing figure turned on a lathe: feet, long skirt, waist, chest, shoulders, neck, head, a cushion cap on top
function figure(h) {
  const pr = [[0, 0], [0.13, 0], [0.13, 0.05], [0.115, 0.1], [0.14, 0.3], [0.15, 0.42], [0.115, 0.52], [0.125, 0.6],
    [0.15, 0.68], [0.155, 0.72], [0.07, 0.76], [0.06, 0.79], [0.085, 0.83], [0.09, 0.88], [0.075, 0.92], [0.12, 0.95], [0.12, 1.0], [0, 1.0]];
  const g = new LatheGeometry(pr.map(([x, y]) => new Vector2(x * h, y * h)), 10).toNonIndexed();
  // arms: one bent to the chest, one hanging
  const a1 = new CylinderGeometry(0.035 * h, 0.03 * h, 0.3 * h, 5); a1.rotateZ(0.5); a1.translate(0.1 * h, 0.6 * h, 0.06 * h);
  const a2 = new CylinderGeometry(0.035 * h, 0.03 * h, 0.32 * h, 5); a2.translate(-0.165 * h, 0.55 * h, 0);
  return mergeGeometries([g, a1.toNonIndexed(), a2.toNonIndexed()]);
}

const box = (xa, xb, ya, yb, za, zb) => new BoxGeometry(xb - xa, yb - ya, zb - za).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2).toNonIndexed();

function extrudeYZ(pts, x, t) { // a flat panel drawn in (z, y), t thick in x, centred on x
  const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) s.lineTo(a, b); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 }); g.rotateY(-Math.PI / 2); g.translate(x + t / 2, 0, 0); return g.toNonIndexed();
}
function extrudeXY(pts, z, t) {
  const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) s.lineTo(a, b); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, z - t / 2); return g.toNonIndexed();
}

export function throne(marble, patch) {
  const parts = [];
  const top = DECK + DT, zb = -DEP;
  // the deck and its carved edge band (a cornice of little arches: a thin lip over a deeper band)
  parts.push(box(-W, W, DECK, top, zb, 0));
  parts.push(box(-W - 0.06, W + 0.06, top - 0.05, top, zb - 0.06, 0.06));
  parts.push(box(-W + 0.04, W - 0.04, DECK - 0.1, DECK, zb + 0.04, -0.04));
  // the carrying figures: along the front, the back and the sides
  const fh = DECK - 0.1, fig = figure(fh);
  const spots = [];
  for (let k = 0; k < 7; k++) spots.push([-W + 0.25 + k * (2 * W - 0.5) / 6, -0.2]);
  for (const x of [-W + 0.25, -0.8, 0.8, W - 0.25]) spots.push([x, zb + 0.2]);
  for (const s of [-1, 1]) spots.push([s * (W - 0.2), zb / 2]);
  for (const [x, z] of spots) { const g = fig.clone(); g.rotateY(Math.atan2(x, z + DEP / 2) * 0.3); g.translate(x, 0, z); parts.push(g); }
  // the twisted post under the middle and the solid core
  { const c = new CylinderGeometry(0.17, 0.2, DECK - 0.1, 12, 6); const p = c.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = Math.atan2(p.getZ(i), p.getX(i)), f = 1 - 0.08 * (0.5 + 0.5 * Math.cos(4 * t - y * 14)); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    c.computeVertexNormals(); c.translate(0, (DECK - 0.1) / 2, zb / 2); parts.push(c.toNonIndexed()); }
  // the back: a low panel rising to a scrolled crest in the middle
  const back = [];
  for (let i = 0; i <= 24; i++) { const x = -W + 0.15 + (2 * W - 0.3) * i / 24, u = Math.abs(x) / W; back.push([x, top + 0.25 + 0.55 * Math.pow(Math.max(0, 1 - u * 1.3), 1.5) + 0.05 * Math.cos(i * 1.4)]); }
  parts.push(extrudeXY([[-W + 0.15, top], [W - 0.15, top], ...back.reverse()], zb + 0.12, 0.12));
  // the scrolled side panels: high at the back, curling down to the front
  for (const s of [-1, 1]) {
    const pts = [[zb + 0.05, top], [-0.25, top], [-0.25, top + 0.12], [-0.4, top + 0.2], [-0.6, top + 0.22], [-0.8, top + 0.28], [-1.2, top + 0.34], [zb + 0.6, top + 0.45], [zb + 0.3, top + 0.62], [zb + 0.12, top + 0.6], [zb + 0.05, top + 0.5]];
    parts.push(extrudeYZ(pts, s * (W - 0.1), 0.1));
  }
  // statuettes on posts: at the four corners and along the back
  const st = figure(0.34);
  for (const [x, z] of [[-W + 0.1, -0.1], [W - 0.1, -0.1], [-W + 0.1, zb + 0.1], [W - 0.1, zb + 0.1], [-1.3, zb + 0.12], [1.3, zb + 0.12], [-0.45, zb + 0.12], [0.45, zb + 0.12]]) {
    parts.push(box(x - 0.07, x + 0.07, top, top + 0.22, z - 0.07, z + 0.07));
    parts.push(st.clone().translate(x, top + 0.22, z));
  }
  // in front on the right: two stepped blocks with pierced scroll panels, a lion lying beside them
  parts.push(box(0.35, 1.35, 0, 0.62, 0, 0.55), box(0.35, 1.35, 0, 0.32, 0.55, 1.0));
  { const lion = [new SphereGeometry(0.22, 10, 8).scale(1.6, 0.85, 0.9).translate(0, 0.2, 0), new SphereGeometry(0.15, 10, 8).scale(1, 1.1, 1).translate(-0.33, 0.38, 0.04),
      new SphereGeometry(0.11, 8, 6).translate(-0.46, 0.36, 0.06), new CylinderGeometry(0.05, 0.05, 0.3, 6).rotateZ(1.4).translate(-0.4, 0.06, 0.12)];
    for (const g of lion) parts.push(g.translate(-0.25, 0, 0.75).toNonIndexed()); }
  const geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  const mat = new MeshStandardMaterial({ color: 0xfaf3e2, roughness: 0.3, metalness: 0, map: marble.map });
  if (patch) patch(mat);
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  return m;
}
export function build() { return alone((U) => throne(marbleTextures(512), (m) => litPatch(m, U, 'marble'))); }
