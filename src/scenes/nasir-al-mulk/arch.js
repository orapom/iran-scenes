// Shapes shared by the Nasir al-Mulk parts: the four-centred pointed arch of Shiraz Qajar building, walls with arched
// openings (extruded), arched tunnels and vaults, boxes, and a merge that keeps a mesh per material.
import { Shape, Path, ExtrudeGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, Vector2, Vector3, Matrix4, LatheGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { openingPts, headY } from './arch-profile.js';

export const meta = {
  id: 'nasir-al-mulk/arch', name: { fa: 'قوس جناغی', en: 'Pointed arch (shared shapes)' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 3, d: 0.6, h: 5 }, sources: ['NOTES.md#arches'], budget: { tris: 400 },
};

// the outline of a pointed arch of span w (centred on u = 0) springing at `spring` with apex at `crown`, from the
// left foot (y0) up and over to the right foot; n points per side. The four-centred head of ./arch-profile.js.
export function archPts(w, spring, crown, y0 = 0, n = 12) { return openingPts(w, spring, crown, y0, n); }
// a flat segmental head instead (the vestibule's inner arch, r32; the doors in the niches, r35)
export function segPts(w, spring, crown, y0 = 0, n = 12) { const h = crown - spring, r = (w * w / 4 + h * h) / (2 * h), a = Math.asin(w / 2 / r); return [[-w / 2, y0], ...Array.from({ length: 2 * n + 1 }, (_, i) => { const t = a * (i / n - 1); return [r * Math.sin(t), crown - r + r * Math.cos(t)]; }), [w / 2, y0]]; }
// the height of the intrados at u (|u| <= w/2)
export function archY(u, w, spring, crown) { return headY(u, w, spring, crown); }

// a wall in its own plane: u along it (0..len), y up (0..h), extruded `thick` toward +z (local). Openings:
// [{ u (centre), w, spring, crown, y0 = 0 }] pointed arches; [{ u, w, y0, y1, rect: true }] rectangles.
export function wallGeo(len, h, thick, openings = []) {
  const s = new Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len, h); s.lineTo(0, h); s.lineTo(0, 0);
  for (const o of openings) {
    const p = new Path();
    const pts = o.rect ? [[-o.w / 2, o.y0 ?? 0], [o.w / 2, o.y0 ?? 0], [o.w / 2, o.y1], [-o.w / 2, o.y1]]
      : archPts(o.w, o.spring, o.crown, o.y0 ?? 0).slice().reverse();
    // openings that reach the ground are cut a hair above it (a shape's hole may not touch its outline)
    pts.forEach(([u, y], i) => { const X = o.u + u, Y = Math.max(y, 0.002); i ? p.lineTo(X, Y) : p.moveTo(X, Y); });
    p.closePath(); s.holes.push(p);
  }
  const g = new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  return g;
}
// place a wall made by wallGeo: its start at (x, y, z), running along +x (dir 'x') or -z ('z') or the reverse
// ('-x', '+z'), its thickness behind the run's left-hand side ... simply: the matrix that maps local (u, y, t) to world
export function placeWall(g, { x = 0, y = 0, z = 0, dir = 'x' }) {
  // local: u = x, up = y, thickness = z; turn so that u runs along dir
  const rot = { x: 0, '-z': Math.PI / 2, '-x': Math.PI, z: -Math.PI / 2 }[dir];
  g.rotateY(rot); g.translate(x, y, z); return g;
}
// a pointed tunnel (barrel vault's underside or a passage cut) as a solid shell: the arch ring of thickness t
// extruded along local z for `len`
export function vaultGeo(w, spring, crown, len, t = 0.35, n = 14) {
  const inner = archPts(w, spring, crown, spring, n), outer = archPts(w + 2 * t, spring, crown + t, spring, n);
  const s = new Shape(); outer.forEach(([u, y], i) => (i ? s.lineTo(u, y) : s.moveTo(u, y)));
  for (let i = inner.length - 1; i >= 0; i--) s.lineTo(inner[i][0], inner[i][1]);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 1 });
}
// a half dome (semi-dome) of radius r over a niche, open toward local +z, its springing at y = 0, pointed profile
export function halfDomeGeo(r, rise, seg = 20) {
  const prof = []; const h = Math.max(rise, r * 0.5 + 1e-3), R = (h * h + r * r) / (2 * r);
  for (let i = 0; i <= 10; i++) { const t = Math.asin(h / R) * i / 10; prof.push(new Vector2(Math.max(r - (R - R * Math.cos(t)), 0.001), R * Math.sin(t))); }
  prof.push(new Vector2(0, h));
  const g = new LatheGeometry(prof, seg, Math.PI / 2, Math.PI);   // half: from +x through -z to -x (open to +z)
  return g;
}
export const box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y + h / 2, z);

// gather geometries per material and make one mesh each
export class Parts {
  constructor() { this.g = new Map(); }
  add(mat, ...geos) { if (!this.g.has(mat)) this.g.set(mat, []); for (const g of geos) this.g.get(mat).push(g.index ? g.toNonIndexed() : g); return this; }
  build(name, { cast = true, receive = true } = {}) {
    const grp = new Group(); grp.name = name;
    for (const [mat, list] of this.g) {
      // (the uvs are kept only for the drawn panels, ./panel.js)
      for (const g of list) { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(k === 'uv' && mat.userData.panel)) g.deleteAttribute(k); if (!g.attributes.normal) g.computeVertexNormals(); }
      const m = new Mesh(mergeGeometries(list), mat); m.castShadow = cast; m.receiveShadow = receive; grp.add(m);
    }
    return grp;
  }
}
// a flat quad (two triangles) from four world points (for tile panels laid on walls)
export function quad(a, b, c, d) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g;
}

// one bay of a wall, u0..u1 along it, y0..y1 up, `thick` deep (local +z), with an optional pointed arch
// { u (centre), w, spring, crown } cut up from its foot: one outline (an inverted U), no holes
export function bayGeo(u0, u1, y0, y1, thick, a = null, n = 12) {
  const s = new Shape();
  if (!a) { s.moveTo(u0, y0); s.lineTo(u1, y0); s.lineTo(u1, y1); s.lineTo(u0, y1); s.closePath(); }
  else {
    const pts = (a.seg ? segPts : archPts)(a.w, a.spring, a.crown, 0, n);   // left foot .. right foot
    s.moveTo(u0, y0); s.lineTo(a.u - a.w / 2, y0);
    for (const [u, y] of pts.slice(1, -1)) s.lineTo(a.u + u, Math.max(y, y0));
    s.lineTo(a.u + a.w / 2, y0); s.lineTo(u1, y0); s.lineTo(u1, y1); s.lineTo(u0, y1); s.closePath();
  }
  return new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 1 });
}
// the same wall with a doorway, in three pieces (jamb, head, jamb), so that no triangle reaches from the floor over the
// opening: the explorer reads each triangle's whole height as solid (src/explore.js)
export function doorWall(u0, u1, y0, y1, thick, a) {
  const l = a.u - a.w / 2, r = a.u + a.w / 2, m = thick / 2;
  return [box(l - u0, y1 - y0, thick, (u0 + l) / 2, y0, m), box(u1 - r, y1 - y0, thick, (u1 + r) / 2, y0, m), bayGeo(l - 0.002, r + 0.002, a.spring, y1, thick, a)];
}
// the band round an arch: between the arch (w, spring, crown) and the same arch grown by b, from y0 up, `thick` deep
export function archBandGeo(a, b, thick, y0 = 0, n = 14) {
  const o = archPts(a.w + 2 * b, a.spring, a.crown + b, y0, n), i = archPts(a.w, a.spring, a.crown, y0, n), s = new Shape();
  o.forEach(([u, y], k) => (k ? s.lineTo(a.u + u, y) : s.moveTo(a.u + u, y)));
  for (let k = i.length - 1; k >= 0; k--) s.lineTo(a.u + i[k][0], i[k][1]);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 1 });
}
// a local frame for a range or an iwan: u along its face, y up, v away from the courtyard (dd, a world unit vector in
// xz); the origin (x, z) on the face. Right-handed, so faces keep their winding.
export function frameMatrix(x, z, dd, y = 0) {
  const D = new Vector3(dd[0], 0, dd[1]).normalize(), Y = new Vector3(0, 1, 0), X = new Vector3().crossVectors(Y, D);
  return new Matrix4().makeBasis(X, Y, D).setPosition(x, y, z);
}

// standalone: a 3 m bay of wall with one pointed arch
export function build() { return new Mesh(wallGeo(3, 5, 0.6, [{ u: 1.5, w: 2, spring: 2.6, crown: 3.9 }]), new MeshStandardMaterial({ color: 0xd8c4a0 })); }
