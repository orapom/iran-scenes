// Dimensions, plan and geometry helpers shared by every part of Si-o-se-pol.
// Bridge-local frame, metres: x = 0 at the south landing, running NORTH along -x (true bearing 6.5 deg); y = 0 the drawn
// waterline; z = 0 the upstream (west) face, +z toward the west, the downstream (east) face at z = -W.
// Sources: places/si-o-se-pol/NOTES.md (survey elevation, plan, photos).
import { Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, Matrix4, Vector3, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const W = 13.75;
export const LENGTH = 297.8;
// Halabian et al., fig. 1c, gives levels above the stone passage floor. The visualized river covers 0.45 m of it.
export const PASSAGE_FLOOR = -0.45;
export const PIER_LEDGE = 0.96;
export const FLOOR = PASSAGE_FLOOR + 5.0;
export const TOP = PASSAGE_FLOOR + 8.7;
export const APRON_OUT = 5.9;
export const WEIR = 7.8;                       // the stone apron reaches this far downstream, then drops over the weir
export const COPING = 0.16;
export const BODY = FLOOR - 0.30;
export const APEX = FLOOR + 3.12;
export const DIV_TOP = FLOOR + 2.16;
// gallery depth from the plan (2.7 m from face to deck): the face arch, the cell, the wall toward the deck
export const PANEL_D = 0.16, ARCH_D = 0.57, CELL_D = 2.16, BACK_D = 2.73;
export const RECESS = 0.16;                    // the square panel round each lower arch
export const MID = -W / 2;
export const CROSS = 2.35;                     // half width of the zone where the lower corridor crosses each vault
export const PLATFORM = 0.14;                  // the paved platforms of the corridor, just over the water

// The survey elevation shows a rise of about 2.45 m for a 5.7 m lower opening. Use a lower two-centred profile
// for the facades and reveals. arcUV uses the same curve for the courses of bricks around the openings.
export const ARCH_Y = 0.64;
export const ARCH_RISE = Math.sqrt(0.72 ** 2 - 0.22 ** 2) * ARCH_Y;
export function archPts(xa, xb, yb, spring, seg = 14) {
  const w = xb - xa, m = (xa + xb) / 2, c = 0.22 * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + ARCH_Y * r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + ARCH_Y * r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
export const shapeOf = (pts, S = new Shape()) => { S.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) S.lineTo(pts[i][0], pts[i][1]); S.closePath(); return S; };
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export function wall(x0, x1, y0, y1, holes, z0, depth) { // a slab from z0 back to z0 - depth, with holes through it
  const s = shapeOf(rect(x0, x1, y0, y1));
  for (const h of holes) s.holes.push(shapeOf(h, new Shape()));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.translate(0, 0, z0 - depth);
  return g;
}
export function prism(outline, z0, depth) { const g = new ExtrudeGeometry(shapeOf(outline), { depth, bevelEnabled: false, steps: 1, curveSegments: 1 }); g.translate(0, 0, z0 - depth); return g; }
export const box = (x0, x1, y0, y1, z0, z1) => { const g = new BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
// a half cylinder standing against the face, bulging toward +z (dir 1) or -z (dir -1)
export function halfCyl(cx, cz, r, y0, y1, dir = 1, seg = 18) {
  const g = new CylinderGeometry(r, r, y1 - y0, seg, 1, false, dir > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI);
  g.translate(cx, (y0 + y1) / 2, cz); return g;
}
// triangles from a list of points, every one turned to face away from `inside`
export function tris(list, inside) {
  const pos = [], ab = new Vector3(), ac = new Vector3(), n = new Vector3(), ctr = new Vector3();
  for (const [a, b, c] of list) {
    ab.subVectors(b, a); ac.subVectors(c, a); n.crossVectors(ab, ac); ctr.copy(a).add(b).add(c).divideScalar(3).sub(inside);
    const q = n.dot(ctr) >= 0 ? [a, b, c] : [a, c, b];
    for (const v of q) pos.push(v.x, v.y, v.z);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals();
  return g;
}
export const ni = (g) => (g.index ? g.toNonIndexed() : g);
// the same part on the downstream face: mirrored in z about the middle, triangles turned back the right way
export function mirror(g) {
  g = ni(g).clone(); g.applyMatrix4(new Matrix4().makeScale(1, 1, -1)); g.translate(0, 0, -W);
  for (const k of ['position', 'normal', 'uv']) {
    const a = g.attributes[k]; if (!a) continue; const s = a.itemSize, arr = a.array;
    for (let i = 0; i < a.count; i += 3) for (let j = 0; j < s; j++) { const t = arr[(i + 1) * s + j]; arr[(i + 1) * s + j] = arr[(i + 2) * s + j]; arr[(i + 2) * s + j] = t; }
  }
  return g;
}

// Fig. 4 (the comparative morphology study) locates the two compressed entrance spans. The rest use a typical bay
// dimension from the engineering survey. The total includes the solid masonry beyond the end openings.
export function layout() {
  const spans = [], piers = [];
  let x = -5.35;
  for (let i = 0; i < 33; i++) {
    const compressed = i === 2 || i === 31;
    const w = compressed ? 3.7 : 5.55;
    const apex = PASSAGE_FLOOR + (compressed ? 3.45 : 3.9);
    spans.push({ xa: x - w, xb: x, spring: apex - ARCH_RISE * w });
    x -= w;
    if (i < 32) {
      const p = i < 2 ? 3.7 : 3.4;
      piers.push({ xa: x - p, xb: x, c: x - p / 2, landing: i < 2, tower: i === 2 || i === 31 });
      x -= p;
    }
  }
  const end = -LENGTH;
  const towers = [-1.65, piers[2].c, piers[31].c, end + 1.65];
  return { spans, piers, end, towers };
}

// The height of a pointed arch of width w and rise `rise` at distance d from its axis.
export function archH(d, w, rise) {
  const c = 0.22 * w, r = w / 2 + c, top = Math.sqrt(r * r - c * c);
  return d >= w / 2 ? 0 : rise * Math.sqrt(Math.max(0, r * r - (Math.abs(d) + c) ** 2)) / top;
}

// Two gallery bays over each water opening and a third over each pier. The entrance drums occupy
// the pier bays at the gateway thresholds. Intermediate bays follow the varying span pitches.
export function bayList(L) {
  const piers = [L.towers[0], ...L.piers.map(p => p.c), L.towers.at(-1)];
  const bays = [];
  for (let i = 0; i < piers.length - 1; i++) {
    const a = piers[i], b = piers[i + 1];
    bays.push({ c: a, blind: L.piers[i - 1]?.tower || i === 0 || i === 2 });
    bays.push({ c: a + (b - a) / 3, blind: false }, { c: a + 2 * (b - a) / 3, blind: false });
  }
  bays.push({ c: piers.at(-1), blind: true });
  return bays.map(({ c, blind }, i) => {
    const pitch = Math.min((bays[i - 1]?.c ?? -0.2) - c, c - (bays[i + 1]?.c ?? L.end + 0.2));
    const w = pitch - 0.51;
    return { c, w, panel: pitch - 0.24, spring: APEX - ARCH_RISE * w, blind };
  });
}

// How each gallery bay meets the deck: 'blind' (solid, at the drums), 'open' (wide open, the first bay at either end), 'door' (a passage
// down to the floor, unlit), 'stair' (the steps to the lower corridor), 'room' (the pavilion), else 'niche' (walled up over a sill)
export const PAVILION_SPAN = 17, STAIR_PIER = 15;
export function deckKind(L, bays, i, upstream) {
  const b = bays[i];
  if (b.blind) return 'blind';
  const near = (c) => Math.abs(b.c - c) < 0.01;
  if (near(L.piers[STAIR_PIER].c)) return 'stair';
  if (upstream) {
    const s = L.spans[PAVILION_SPAN];
    if (b.c < s.xb + 3.5 && b.c > s.xa - 3.5) return Math.abs(b.c - (s.xa + s.xb) / 2) < 2 ? 'open' : 'room';
  }
  if (i === 1 || i === bays.length - 2) return 'open';
  return i % 6 === 4 ? 'door' : 'niche';
}

// ---- patches: surfaces made of quads that carry their own brick coordinates (metres), for masonry.js `fabric()`
// `mat` 1 brick, 0 stone; `glow` the night light on it; `ao` how much sky reaches it
export class Fabric {
  constructor() { this.p = []; this.uv = []; this.m = []; }
  quad(a, b, c, d, ua, ub, uc, ud, o = {}) {
    const g = (k, q) => (typeof o[k] === 'function' ? o[k](q) : o[k] ?? (k === 'mat' ? 1 : k === 'ao' ? 1 : 0));
    for (const [q, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { this.p.push(...q); this.uv.push(...u); this.m.push(g('mat', q), g('glow', q), g('ao', q)); }
  }
  // a surface f(i, j) -> { p: [x, y, z], uv: [u, v] } over a grid
  grid(nu, nv, f, o) {
    const R = []; for (let i = 0; i <= nu; i++) { R.push([]); for (let j = 0; j <= nv; j++) R[i].push(f(i / nu, j / nv)); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = R[i][j], b = R[i + 1][j], c = R[i + 1][j + 1], d = R[i][j + 1]; this.quad(a.p, b.p, c.p, d.p, a.uv, b.uv, c.uv, d.uv, o); }
  }
  // a box; `skip` leaves out faces: x0 x1 y0 y1 z0 z1
  box(x0, x1, y0, y1, z0, z1, o = {}, skip = '') {
    const X = [Math.min(x0, x1), Math.max(x0, x1)], Z = [Math.min(z0, z1), Math.max(z0, z1)], S = skip.split(' ');
    const f = (n, pts, uv) => { if (!S.includes(n)) this.quad(...pts, ...pts.map(uv), o); };
    f('x0', [[X[0], y0, Z[0]], [X[0], y0, Z[1]], [X[0], y1, Z[1]], [X[0], y1, Z[0]]], (q) => [q[2], q[1]]);
    f('x1', [[X[1], y0, Z[1]], [X[1], y0, Z[0]], [X[1], y1, Z[0]], [X[1], y1, Z[1]]], (q) => [q[2], q[1]]);
    f('z1', [[X[0], y0, Z[1]], [X[1], y0, Z[1]], [X[1], y1, Z[1]], [X[0], y1, Z[1]]], (q) => [q[0], q[1]]);
    f('z0', [[X[1], y0, Z[0]], [X[0], y0, Z[0]], [X[0], y1, Z[0]], [X[1], y1, Z[0]]], (q) => [q[0], q[1]]);
    f('y1', [[X[0], y1, Z[1]], [X[1], y1, Z[1]], [X[1], y1, Z[0]], [X[0], y1, Z[0]]], (q) => [q[0], q[2]]);
    f('y0', [[X[0], y0, Z[0]], [X[1], y0, Z[0]], [X[1], y0, Z[1]], [X[0], y0, Z[1]]], (q) => [q[0], q[2]]);
  }
  // an extruded or other ready geometry: brick coordinates from its faces' directions
  add(g, o = {}) {
    g = ni(g); const P = g.attributes.position, a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), e = new Vector3();
    const val = (k, q) => (typeof o[k] === 'function' ? o[k](q) : o[k] ?? (k === 'glow' ? 0 : 1));
    for (let i = 0; i < P.count; i += 3) {
      a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.subVectors(b, a).cross(e.subVectors(c, a));
      const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
      for (const v of [a, b, c]) { const q = [v.x, v.y, v.z]; this.p.push(...q); this.uv.push(...(z >= x && z >= y ? [v.x, v.y] : x >= y ? [v.z, v.y] : [v.x, v.z])); this.m.push(val('mat', q), val('glow', q), val('ao', q)); }
    }
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('uvm', new Float32BufferAttribute(this.uv, 2)); g.setAttribute('fab', new Float32BufferAttribute(this.m, 3));
    g.computeVertexNormals(); return g;
  }
}
export function mergeAll(list) {
  const all = list.map(ni);
  for (const g of all) if (!g.attributes.uv) g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return mergeGeometries(all);
}
