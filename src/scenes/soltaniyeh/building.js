// The mausoleum of Oljeitu at Soltaniyeh (1302-1312), built in geometry, its proportions measured off photos from the
// plain (the dome about 63% as wide as the octagon across its corners, as tall above the roof as the gallery storey
// and the visible lower storey together). An octagon about 38 m across its flats. The lower storey is a tall brick wall
// cut into shallow pointed blind arches; above it, set back a little, the gallery: three pointed arches a face (the
// middle one wider and taller) behind low parapet panels, opening onto a vaulted corridor that runs right round, the
// glazed tile surviving in the spandrels and the narrow frames; then the eroded muqarnas cornice (pointed corbels in
// two tiers, a tile frieze with much of its dark-blue glaze lost) and stepped brick courses up to the roof; a brick
// drum; and the great pointed dome sheathed in pale turquoise tile with a row of lobed medallions round its foot. At
// the eight corners of the roof stood eight slender minarets, now stumps of different heights with crumbling tops and
// patches of blue tile. Restoration scaffolding rings the foot of the dome and a ladder track climbs it.
// Everything is in metres, the building's base at y = 0 (the group is sunk into the excavated site), its centre at
// the origin, face 0 looking along +z.
import {
  BufferGeometry, Float32BufferAttribute, Shape, Path, ExtrudeGeometry, CylinderGeometry, BoxGeometry, LatheGeometry,
  Matrix4, Vector2, Vector3, InstancedMesh, Object3D, MeshStandardMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';

const T8 = Math.tan(Math.PI / 8), C8 = Math.cos(Math.PI / 8);
export const A = 19;            // apothem of the lower storey
export const HG = 15;           // the gallery floor
export const AG = 18.4;         // apothem of the gallery face (set back 0.6 m)
export const GT = 1.4, CORR = 3.4;   // gallery front wall thickness, corridor depth
export const ACORE = AG - GT - CORR;
export const HC = 22.3;         // the muqarnas cornice starts
export const HM = 24.1;         // the cornice's top, stepped courses above
export const HR = 25.3;         // the roof
export const SINK = 7;          // the excavated site's floor below the plain
// the dome: a brick drum from the roof to y0, the tile band y0..y1, then a pointed (two-centred, e = 0.5 r) profile
// squashed to height h
export const DOME = { r: 13.3, y0: 28.0, y1: 29.5, h: 16.2 };
DOME.top = DOME.y1 + DOME.h;
const DE = 0.62, DR = 1 + DE, DTOP = Math.acos(DE / DR), DHU = DR * Math.sin(DTOP);
// the dome's outline at fraction t (0 foot .. 1 apex) of the arc: [radius, height]
export function domeAt(t) { const th = DTOP * t; return [Math.max(0, (-DE + DR * Math.cos(th)) * DOME.r), DOME.y1 + DR * Math.sin(th) / DHU * DOME.h]; }

// ---------------------------------------------------------------- helpers
// planar UVs in metres from each triangle's own facing (walls: along the wall and up; floors: x and z)
export function worldUV(g, scale = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(ny) > 0.7) { uv[i * 2] = x * scale; uv[i * 2 + 1] = z * scale; }
    else { const l = Math.hypot(nx, nz) || 1; uv[i * 2] = (x * nz - z * nx) / l * scale; uv[i * 2 + 1] = y * scale; }
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}
const flat = (g) => { const h = g.index ? g.toNonIndexed() : g; if (h.attributes.uv) h.deleteAttribute('uv'); if (!h.attributes.normal) h.computeVertexNormals(); return h; };
const faceM = (k, ap) => new Matrix4().makeRotationY(k * Math.PI / 4).multiply(new Matrix4().makeTranslation(0, 0, ap));
const strip = (list) => list.map((g) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; });

// a pointed (two-centred) arch: half-width a, springing at y0, centres e*a in from the sides; returns points left→right
export function archPts(cx, y0, a, ef = 0.32, n = 12, bottom = null) {
  const e = a * ef, R = a + e, top = Math.acos(e / R), pts = [];
  if (bottom !== null) pts.push(new Vector2(cx - a, bottom));
  for (let i = 0; i <= n; i++) { const t = Math.PI - (Math.PI - top) * i / n; pts.push(new Vector2(cx + e + R * Math.cos(t), y0 + R * Math.sin(t))); }
  for (let i = n - 1; i >= 0; i--) { const t = Math.PI - (Math.PI - top) * i / n; pts.push(new Vector2(cx - e - R * Math.cos(t), y0 + R * Math.sin(t))); }
  if (bottom !== null) pts.push(new Vector2(cx + a, bottom));
  return pts;
}
export const archRise = (a, ef = 0.32) => { const e = a * ef, R = a + e; return Math.sqrt(R * R - e * e); };

// a slab of wall on one face: a w-wide rectangle from y0 to y1 with holes, extruded `depth` back from its front at
// z = 0, its two ends mitred to the octagon's corners
function slab(w, y0, y1, depth, holes, mitre = true) {
  const s = new Shape([new Vector2(-w / 2, y0), new Vector2(w / 2, y0), new Vector2(w / 2, y1), new Vector2(-w / 2, y1)]);
  for (const h of holes) s.holes.push(new Path(h));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -depth);
  if (mitre) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) > w / 2 - 1e-3) p.setX(i, Math.sign(x) * (w / 2 + p.getZ(i) * T8)); }
    g.computeVertexNormals();
  }
  return flat(g);
}
function plate(outer, holes, depth) {
  const s = new Shape(outer); for (const h of holes || []) s.holes.push(new Path(h));
  return flat(new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }));
}
// an octagonal prism (flat faces, face 0 toward +z) of apothem ap from y0 to y1
function prism(ap, y0, y1, sides = 8, caps = true) {
  const g = new CylinderGeometry(ap / Math.cos(Math.PI / sides), ap / Math.cos(Math.PI / sides), y1 - y0, sides, 1, !caps, Math.PI / sides);
  g.translate(0, (y0 + y1) / 2, 0);
  const h = g.toNonIndexed(); h.computeVertexNormals(); h.deleteAttribute('uv'); return h;
}
// a flat octagonal ring (floor or ceiling) between two apothems at height y, facing up (dir 1) or down (-1)
function ring(a0, a1, y, dir) {
  const pos = [];
  for (let k = 0; k < 8; k++) {
    const t0 = (k - 0.5) * Math.PI / 4, t1 = (k + 0.5) * Math.PI / 4, r0 = a0 / C8, r1 = a1 / C8;
    const P = (r, t) => [Math.sin(t) * r, y, Math.cos(t) * r];
    const a = P(r0, t0), b = P(r0, t1), c = P(r1, t1), d = P(r1, t0);
    if (dir > 0) pos.push(...a, ...b, ...c, ...a, ...c, ...d); else pos.push(...a, ...c, ...b, ...a, ...d, ...c);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const boxAt = (w, h, d, m) => flat(new BoxGeometry(w, h, d).applyMatrix4(m));

// the gallery arches on every face: [centre x, springing y, half-width]
export const GA = [[0, 18.3, 2.15], [-4.6, 19.1, 1.3], [4.6, 19.1, 1.3]];
const GEF = 0.3;

// ---------------------------------------------------------------- the masonry
export function buildingGeometry() {
  const r = rng(4242), R = (a, b) => a + r() * (b - a);
  const brick = [], inner = [], tile = [], tileDark = [], glow = [];
  const s = 2 * A * T8, sg = 2 * AG * T8;
  for (let k = 0; k < 8; k++) {
    const M = faceM(k, A), MG = faceM(k, AG), L = (m, x, y, z) => m.clone().multiply(new Matrix4().makeTranslation(x, y, z));
    // lower storey: a tall middle blind arch (the portal), two tiers of narrow ones each side, 0.5 m deep
    const holes = [archPts(0, 8.4, 2.4, 0.32, 14, 1.2)];
    for (const sx of [-1, 1]) { holes.push(archPts(sx * 5.0, 4.4, 1.2, 0.32, 10, 1.0)); holes.push(archPts(sx * 5.0, 10.6, 1.2, 0.32, 10, 7.0)); }
    brick.push(slab(s, 0, HG - 0.35, 0.5, holes).applyMatrix4(M));
    // a small grilled window at the back of some blind arches; a ledge along the top of the lower storey
    for (const sx of [-1, 1]) if (r() < 0.55) glow.push(plate(archPts(sx * 5.0, 2.6, 0.4, 0.32, 6, 1.6), null, 0.02).applyMatrix4(L(M, 0, 0, -0.49)));
    glow.push(plate(archPts(0, 3.0, 0.9, 0.32, 8, 1.2), null, 0.02).applyMatrix4(L(M, 0, 0, -0.49)));
    // gallery front wall: three pointed arches above parapet panels 1 m high
    const gh = GA.map(([cx, y0, a]) => archPts(cx, y0, a, GEF, 14, HG + 1.0));
    brick.push(slab(sg, HG, HC, GT, gh).applyMatrix4(MG));
    // the parapet panels, a little paler and set back
    for (const [cx, , a] of GA) brick.push(boxAt(2 * a - 0.1, 0.12, GT - 0.3, L(MG, cx, HG + 1.06, -GT / 2)));
    // tile in the spandrels (between the arch and its rectangular frame) and in narrow strips down the sides, some
    // of it lost; the glaze is set flush with the brick face
    for (const [cx, y0, a] of GA) {
      const top = y0 + archRise(a, GEF) + 0.45, x0 = cx - a - 0.38, x1 = cx + a + 0.38;
      const arc = archPts(cx, y0, a + 0.05, GEF, 12).reverse();
      // left and right spandrels separately, each may be partly fallen away (cut lower)
      const mid = Math.floor(arc.length / 2);
      for (const side of [-1, 1]) {
        if (r() < 0.12) continue;
        const cut = r() < 0.35 ? R(0.3, 0.75) : 1, yTop = y0 + (top - y0) * cut;
        const apexPt = cut === 1 ? [new Vector2(cx, top)] : [];
        const pts = side < 0
          ? [new Vector2(x0, y0), ...arc.slice(mid).reverse().filter((p) => p.y <= yTop), ...apexPt, new Vector2(x0, yTop)]
          : [new Vector2(x1, y0), new Vector2(x1, yTop), ...apexPt, ...arc.slice(0, mid + 1).reverse().filter((p) => p.y <= yTop)];
        if (pts.length >= 3) tile.push(plate(pts.map((p) => new Vector2(p.x, p.y)), null, 0.03).applyMatrix4(L(MG, 0, 0, -0.01)));
        // the side strip, down to where the glaze ends
        const y1 = y0 - R(0.2, 3.2);
        if (r() < 0.75) tile.push(boxAt(0.2, y0 - y1, 0.03, L(MG, side < 0 ? x0 + 0.1 : x1 - 0.1, (y0 + y1) / 2, 0.005)));
      }
      // the frame's top band, broken in places
      for (let x = x0; x < x1 - 0.1;) { const w = Math.min(x1 - x, R(0.5, 1.4)); if (r() < 0.8) tile.push(boxAt(w, 0.22, 0.03, L(MG, x + w / 2, top + 0.11, 0.005))); x += w; }
    }
    // the vault of the corridor behind: a pointed barrel along the face, springing 3.8 m above the floor
    {
      const z0 = -GT, z1 = -GT - CORR, span = CORR / 2, yS = HG + 3.8, len = 2 * (AG - GT - CORR / 2) * T8 + 1.2, pts = archPts(0, yS, span, 0.3, 10);
      const pos = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], za = (z0 + z1) / 2 + a.x, zb = (z0 + z1) / 2 + b.x;
        pos.push(-len / 2, a.y, za, len / 2, a.y, za, len / 2, b.y, zb, -len / 2, a.y, za, len / 2, b.y, zb, -len / 2, b.y, zb);
      }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const mt = Math.floor((pts.length - 1) / 2) * 6;
      if (g.attributes.normal.getY(mt) > 0) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { const t = p[i + 3 + j]; p[i + 3 + j] = p[i + 6 + j]; p[i + 6 + j] = t; } g.computeVertexNormals(); }
      inner.push(g.applyMatrix4(MG));
      // the corridor's back wall cut into shallow blind arches facing each opening
      const backH = GA.map(([cx, , a]) => archPts(cx * 0.82, HG + 2.6, a * 0.8, 0.3, 10, HG + 0.4));
      inner.push(slab(2 * ACORE * T8 + 0.2, HG, yS + span * 1.3, 0.25, backH, false).applyMatrix4(faceM(k, ACORE + 0.25)));
    }
    // the muqarnas cornice: two tiers of pointed corbels (triangular in plan, a point outward), eroded, some still
    // faced with dark-blue glaze, a frieze band above
    const corbel = (x, y, h, rad, proj, list) => {
      const g = new CylinderGeometry(rad, rad * 0.55, h, 3, 1);    // its first vertex points out (+z)
      list.push(flat(g.applyMatrix4(L(MG, x, y + h / 2, proj))));
    };
    const n1 = Math.round(sg / 0.78);
    for (let i = 0; i < n1; i++) {
      const x = -sg / 2 + (i + 0.5) * sg / n1;
      if (r() > 0.13) corbel(x + R(-0.05, 0.05), HC + 0.25, R(0.5, 0.62), R(0.26, 0.34), R(0.0, 0.08), r() < 0.1 ? tileDark : brick);
      if (i < n1 - 1 && r() > 0.18) corbel(x + sg / n1 / 2 + R(-0.05, 0.05), HC + 0.8, R(0.55, 0.7), R(0.34, 0.44), R(0.22, 0.34), r() < 0.12 ? tileDark : brick);
    }
    // the backing of the cornice and its base course
    brick.push(slab(sg, HC, HM, 0.6, [], true).applyMatrix4(MG));
    brick.push(boxAt(sg, 0.25, 0.25, L(MG, 0, HC + 0.12, 0.08)));
    // the frieze: segments of tile and of bare, eroded brick where the glaze fell
    for (let x = -sg / 2; x < sg / 2 - 0.05;) {
      const w = Math.min(sg / 2 - x, R(0.6, 2.2)), lost = r() < 0.3, d = lost ? R(0.45, 0.62) : 0.7;
      (lost ? brick : tileDark).push(boxAt(w, lost ? R(0.25, 0.35) : 0.32, d, L(MG, x + w / 2, HC + 1.55 + 0.16, d / 2)));
      x += w;
    }
    // stepped brick courses above, stepping back to the roof, their edges broken
    const courses = [[0.66, HM - 0.2, HM + 0.12], [0.52, HM + 0.12, HM + 0.42], [0.36, HM + 0.42, HM + 0.75], [0.18, HM + 0.75, HR]];
    for (const [proj, y0, y1] of courses) {
      for (let x = -sg / 2 - 0.4; x < sg / 2 + 0.4;) {
        const w = R(1.2, 3.2), p = proj - (r() < 0.15 ? R(0.05, 0.14) : R(0, 0.03)), h = (y1 - y0) - (r() < 0.12 ? R(0.03, 0.08) : 0);
        brick.push(boxAt(w, h, p + 0.4, L(MG, x + w / 2, y0 + h / 2, (p - 0.4) / 2)));
        x += w;
      }
    }
  }
  // the cores: behind the blind arches, the gallery's back wall, floor
  brick.push(prism(A - 0.5, 0, HG - 0.3));
  brick.push(prism(A + 0.12, HG - 0.42, HG - 0.25));                       // the ledge
  brick.push(prism(A - 0.02, HG - 0.3, HG));
  inner.push(prism(ACORE, HG, HC + 0.2, 8, false));
  inner.push(ring(ACORE, AG - GT + 0.05, HG + 0.001, 1));
  brick.push(prism(AG - 0.3, HG + 6.6, HC + 0.1, 8, false));               // above the vaults
  brick.push(prism(AG - 0.1, HR - 0.15, HR));                              // the roof
  // the drum at the dome's foot (16 sides)
  brick.push(prism(DOME.r + 0.05, HR - 0.1, DOME.y0, 16));
  brick.push(prism(DOME.r + 0.28, DOME.y0 - 0.35, DOME.y0 - 0.1, 16));
  // the annex on the south side: a lower block against face 4 (behind, off to the right in our view)
  {
    const M = faceM(3, A);
    const L = (x, z, ry) => M.clone().multiply(new Matrix4().makeTranslation(x, 0, z)).multiply(new Matrix4().makeRotationY(ry));
    const endH = [archPts(0, 8.6, 2.5, 0.32, 12, 1.2), archPts(-6.2, 7.2, 1.7, 0.32, 10, 1.2), archPts(6.2, 7.2, 1.7, 0.32, 10, 1.2)];
    brick.push(slab(19, 0, 13.5, 0.5, endH, false).applyMatrix4(L(0, 11.5, 0)));
    for (const sx of [-1, 1]) {
      const sideH = [archPts(-2.6, 7.6, 1.8, 0.32, 10, 1.2), archPts(2.6, 7.6, 1.8, 0.32, 10, 1.2)];
      brick.push(slab(12, 0, 13.5, 0.5, sideH, false).applyMatrix4(L(sx * 9.5, 5.5, sx * Math.PI / 2)));
    }
    brick.push(boxAt(18, 13.5, 11.4, M.clone().multiply(new Matrix4().makeTranslation(0, 6.75, 5.3))));
    brick.push(boxAt(19.6, 0.6, 12.6, M.clone().multiply(new Matrix4().makeTranslation(0, 13.7, 5.5))));
  }
  const merge = (list) => mergeGeometries(strip(list));
  return { brick: merge(brick), inner: merge(inner), tile: merge(tile), tileDark: merge(tileDark), glow: merge(glow) };
}

// the dome: a lathe of the pointed profile over the tile band; uv.x around, local height in the shader
export function domeGeometry() {
  const { r, y0, y1 } = DOME, pts = [];
  pts.push(new Vector2(r - 0.3, y0 - 0.02), new Vector2(r, y0));
  for (let y = y0 + 0.25; y < y1; y += 0.3) pts.push(new Vector2(r, y));
  const N = 72;
  for (let i = 0; i <= N; i++) { const [x, y] = domeAt(i / N); pts.push(new Vector2(x, y)); }
  return new LatheGeometry(pts, 160);
}

// the finial: a short bronze rod with balls
export function finialGeometry() {
  const t = DOME.top, list = [];
  list.push(new CylinderGeometry(0.07, 0.1, 2.6, 8).translate(0, t + 1.2, 0));
  for (const [y, rr] of [[0.35, 0.28], [1.0, 0.2], [1.6, 0.14]]) list.push(new CylinderGeometry(rr, rr, 0.3, 10).translate(0, t + y, 0));
  return mergeGeometries(list.map((g) => g.toNonIndexed()));
}

// the eight minarets at the roof's corners (height above the roof, how ruined): k counts round from the front-right
// corner. Measured off the classic photos: the front-left one a 6.5 m stump with blue tile and a rounded broken top,
// the front-right and back-left ones about 11 m, two short crumbled stubs.
export const MINARETS = [
  { h: 11.2, cap: false, ruin: 0.35, tile: 0.15 }, { h: 4.6, cap: false, ruin: 1, tile: 0.45 }, { h: 8.4, cap: true, ruin: 0.1, tile: 0.1 },
  { h: 9.5, cap: false, ruin: 0.4, tile: 0.1 }, { h: 3.0, cap: false, ruin: 1, tile: 0.3 }, { h: 10.2, cap: true, ruin: 0.15, tile: 0.1 },
  { h: 11.0, cap: true, ruin: 0.15, tile: 0.12 }, { h: 6.6, cap: false, ruin: 0.85, tile: 0.55 },
];
// geometry with uv = (metres round the shaft, metres up from the roof) and a per-vertex tile-patch amount in aTile
export function minaretGeometry() {
  const r = rng(808), n = noise2(4040, 16), list = [], rm = AG / C8 - 1.55;
  for (let k = 0; k < 8; k++) {
    const M = MINARETS[k], t = (k + 0.5) * Math.PI / 4, cx = Math.sin(t) * rm, cz = Math.cos(t) * rm, h = M.h, rad = 1.22 + r() * 0.12;
    const SEG = 28, ROWS = Math.max(4, Math.round(h / 0.35)), pos = [], uv = [], tl = [];
    const ph = r() * 50;
    // the broken top: its height round the shaft, lower where chunks have fallen; ruined stubs also lose skin lower down
    const topAt = (a) => h - (M.cap ? 0 : M.ruin * (0.4 + 1.6 * fbm(n, a / (Math.PI * 2) * 6 + ph, ph, 3)));
    const radAt = (a, y) => {
      const e = fbm(n, a / (Math.PI * 2) * 9 + ph, y * 0.7 + ph, 3) - 0.5;
      const decay = M.ruin * Math.max(0, 1 - (h - y) / (1.2 + 3.5 * M.ruin));   // crumbling toward the top
      return rad * (1 - 0.018 * (y / Math.max(h, 1))) * (1 + e * 0.05 * (0.3 + M.ruin)) - decay * (0.15 + 0.45 * Math.max(0, e + 0.2));
    };
    const P = (i, j) => {
      const a = i / SEG * Math.PI * 2, top = topAt(a), y = Math.min(j / ROWS * h, top);
      let rr = radAt(a, y);
      if (y >= top - 1e-3 && !M.cap) rr *= 0.94;
      return [cx + Math.sin(a) * rr, HR + y, cz + Math.cos(a) * rr, a * rad, y];
    };
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < SEG; i++) {
      const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      for (const id of [0, 1, 2, 0, 2, 3]) { const v = q[id]; pos.push(v[0], v[1], v[2]); uv.push(v[3] / 4, v[4] / 4); tl.push(M.tile); }
    }
    // the top: a rough cap of rubble (a fan to the middle, sunk a little)
    for (let i = 0; i < SEG; i++) {
      const a = P(i, ROWS), b = P(i + 1, ROWS), c = [cx, HR + Math.min(topAt(0), topAt(Math.PI)) - (M.cap ? 0.3 : 0.5), cz, 0, h];
      for (const v of [a, c, b]) { pos.push(v[0], v[1], v[2]); uv.push(v[3] / 4, v[4] / 4); tl.push(0); }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aTile', new Float32BufferAttribute(tl, 1));
    g.computeVertexNormals(); list.push(g);
    // ring mouldings on the taller ones and a cap where the top survives
    const ringAt = (y, rr, hh) => { const c = new CylinderGeometry(rr, rr, hh, 24, 1, true).toNonIndexed(); c.translate(cx, HR + y, cz); c.deleteAttribute('uv'); const u = new Float32Array(c.attributes.position.count * 2), tt = new Float32Array(c.attributes.position.count); for (let i = 0; i < u.length / 2; i++) { u[i * 2] = Math.atan2(c.attributes.position.getX(i) - cx, c.attributes.position.getZ(i) - cz) * rr / 4; u[i * 2 + 1] = y / 4; } c.setAttribute('uv', new Float32BufferAttribute(u, 2)); c.setAttribute('aTile', new Float32BufferAttribute(tt, 1)); list.push(c); };
    if (M.ruin < 0.5) for (let y = 4.2 + r(); y < h - 1.2; y += 3.8 + r()) ringAt(y, rad + 0.1, 0.3);
    if (M.cap) { ringAt(h - 0.35, rad + 0.18, 0.5); ringAt(h - 0.6, rad + 0.08, 0.25); }
    // the square base on the roof
    const b = new BoxGeometry(2.9, 1.0, 2.9).toNonIndexed(); b.applyMatrix4(new Matrix4().makeTranslation(cx, HR + 0.5, cz).multiply(new Matrix4().makeRotationY(t)));
    worldUV(b, 1 / 4); b.setAttribute('aTile', new Float32BufferAttribute(new Float32Array(b.attributes.position.count), 1)); list.push(b);
  }
  return mergeGeometries(list.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aTile'].includes(k)) g.deleteAttribute(k); return g; }));
}

// restoration scaffolding: a ring of tube-and-coupler round the dome's foot, a tower inside one gallery arch, and a
// ladder track up the dome. One instanced draw of thin bars.
export function scaffolding() {
  const bars = [], add = (a, b, w = 0.05) => bars.push([a, b, w]);
  const ringR = [DOME.r + 0.55, DOME.r + 1.45], levels = [HR, HR + 1.9, HR + 3.8, HR + 5.4];
  for (const rr of ringR) {
    const n = Math.round(2 * Math.PI * rr / 1.9);
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, t2 = (i + 1) / n * Math.PI * 2, P = (y, a = t) => new Vector3(Math.sin(a) * rr, y, Math.cos(a) * rr);
      add(P(HR), P(levels[3] + (i % 3 === 0 ? 1.2 : 0)));
      for (const y of levels.slice(1)) add(P(y), P(y, t2));
      if (i % 4 === 0) add(P(levels[0] + 0.1), P(levels[2], t2));   // braces
    }
  }
  for (let i = 0; i < 48; i++) { const t = i / 48 * Math.PI * 2; for (const y of [levels[1], levels[3]]) add(new Vector3(Math.sin(t) * ringR[0], y, Math.cos(t) * ringR[0]), new Vector3(Math.sin(t) * ringR[1], y, Math.cos(t) * ringR[1])); }
  // the ladder track up the dome, front-left: two rails following the profile, rungs between
  const az0 = -0.42, prof = (u) => { const [x, y] = domeAt(u); return [x + 0.25, y + 0.15]; };
  for (const da of [-0.025, 0.025]) for (let i = 0; i < 24; i++) {
    const [ra, ya] = prof(i / 24), [rb, yb] = prof((i + 1) / 24), a = az0 + da * 13 / Math.max(2, ra), b = az0 + da * 13 / Math.max(2, rb);
    add(new Vector3(Math.sin(a) * ra, ya, Math.cos(a) * ra), new Vector3(Math.sin(b) * rb, yb, Math.cos(b) * rb), 0.06);
  }
  for (let i = 0; i < 46; i++) { const [rr, yy] = prof(i / 46), d = 0.025 * 13 / Math.max(2, rr); add(new Vector3(Math.sin(az0 - d) * rr, yy, Math.cos(az0 - d) * rr), new Vector3(Math.sin(az0 + d) * rr, yy, Math.cos(az0 + d) * rr), 0.03); }
  // a scaffold tower in the right-hand arch of face 7 (front-left in our view)
  {
    const M = faceM(7, AG - GT - 0.4);
    for (const x of [3.8, 5.3]) for (const z of [0, -1.6]) add(new Vector3(x, HG, z).applyMatrix4(M), new Vector3(x, HG + 6.5, z).applyMatrix4(M));
    for (let y = HG + 1; y < HG + 6.5; y += 1.8) { add(new Vector3(3.8, y, 0).applyMatrix4(M), new Vector3(5.3, y, 0).applyMatrix4(M)); add(new Vector3(3.8, y, -1.6).applyMatrix4(M), new Vector3(5.3, y, -1.6).applyMatrix4(M)); }
  }
  // a railing along the ledge of the lower storey on the right, as in the photos
  {
    const M = faceM(1, A + 0.05);
    for (let x = -7.5; x <= 7.5; x += 1.5) add(new Vector3(x, HG, 0.1).applyMatrix4(M), new Vector3(x, HG + 1.0, 0.1).applyMatrix4(M), 0.04);
    for (const y of [HG + 0.5, HG + 1.0]) add(new Vector3(-7.5, y, 0.1).applyMatrix4(M), new Vector3(7.5, y, 0.1).applyMatrix4(M), 0.04);
  }
  const g = new BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  const m = new MeshStandardMaterial({ color: 0x8a8378, roughness: 0.6, metalness: 0.4 });
  const mesh = new InstancedMesh(g, m, bars.length), o = new Object3D(), up = new Vector3(0, 1, 0), d = new Vector3();
  bars.forEach(([a, b, w], i) => { d.subVectors(b, a); const l = d.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(w, l, w); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
  mesh.castShadow = true;
  return mesh;
}
