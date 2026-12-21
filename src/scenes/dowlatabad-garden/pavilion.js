// The hashti pavilion of Dowlatabad and its windcatcher, as the photos from the pool show them (refs x01/w01, c37,
// c21, c27, w47). An octagonal two-storey pavilion of buff kahgel over brick: a 17 m front face 10.6 m high with three
// bays: in the middle a great pointed arch to the ground holding the orsi (a sash window of wooden star lattice and
// coloured glass), and either side a pointed upper recess behind a lattice balustrade over a flat-topped dark porch;
// each bay framed by a thin raised border. Chamfered faces of 6 m carry one bay each between narrow blind arches; low
// arcaded wings run off behind. From the roof, 7 m behind the front, the windcatcher: an octagon 5.2 m across, a plain
// shaft with one small arched window to a moulded ring at 22.6 m, then the vent stage of tall pointed slots (two to a
// face, dark, with the partition blades inside), a crown of small niches and a cornice at 33.8 m; wooden poles stick
// out of its corners every metre or so, and where it meets the roof a little half-dome of lattice faces the garden.
//
// Frame: x east (right), y up, z toward the camera; the front face at z = ZF.
import {
  Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, CylinderGeometry, CircleGeometry, MeshBasicMaterial, LatheGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute,
  Mesh, Group, MeshStandardMaterial, InstancedMesh, Object3D, Color, Vector2, DoubleSide, CanvasTexture, SRGBColorSpace,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { kahgelTextures, KAH_M, latticeTexture } from './tex.js';
import { build as buildOrsi, persianArch, ORSI } from './orsi.js';
import { build as buildInterior } from './interior.js';

export const ZF = -46;                 // the front face
export const HB = 10.6;                // parapet top
export const TOWER = { x: 0, z: ZF - 7, r: 2.6, ring: 22.6, ventTop: 32.2, top: 33.8 };
const FW = 17, CH = 6, SIDE = 9;       // front face, chamfer and side face lengths

// points of a two-centred pointed arch (x from xa to xb, straight jambs from yb up to the springing)
export function archPts(xa, xb, yb, spring, seg = 10, sharp = 0.18) {
  const w = xb - xa, m = (xa + xb) / 2, c = sharp * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
export const archApex = (w, spring, sharp = 0.18) => spring + Math.sqrt((0.5 + sharp) ** 2 - sharp * sharp) * w;
const rect = (xa, xb, ya, yb) => [[xa, ya], [xa, yb], [xb, yb], [xb, ya]];   // clockwise, like archPts

// ------------------------------------------------------------------------------------------- face geometry helpers
// All built in a face's local frame (u along the face, y up, w out of the face) and then placed in the world.
const shapeOf = (pts) => { const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
const pathOf = (pts) => { const h = new Path(); h.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]); h.closePath(); return h; };

// finish a local geometry: AO colour (c), night glow (g) per vertex, then UVs and the move into the world
function finish(g, xf, ao = () => 1, glow = 0) {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, N = p.count;
  const uv = new Float32Array(N * 2), col = new Float32Array(N * 3), gl = new Float32Array(N);
  const tx = xf.nz, tz = -xf.nx, off = (xf.cx * 0.37 + xf.cz * 0.61);
  for (let i = 0; i < N; i++) {
    const u = p.getX(i), y = p.getY(i), w = p.getZ(i), nu = n.getX(i), ny = n.getY(i), nw = n.getZ(i);
    if (Math.abs(nw) > 0.6) { uv[i * 2] = (u + off) / KAH_M; uv[i * 2 + 1] = y / KAH_M; }
    else if (Math.abs(ny) > 0.6) { uv[i * 2] = (u + off) / KAH_M; uv[i * 2 + 1] = w / KAH_M; }
    else { uv[i * 2] = (w + u * 0.1 + off) / KAH_M; uv[i * 2 + 1] = y / KAH_M; }
    const c = ao(u, y, w); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c; gl[i] = typeof glow === 'function' ? glow(u, y, w) : glow;
    // into the world
    p.setXYZ(i, xf.cx + u * tx + w * xf.nx, y, xf.cz + u * tz + w * xf.nz);
    n.setXYZ(i, nu * tx + nw * xf.nx, ny, nu * tz + nw * xf.nz);
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aGlow', new Float32BufferAttribute(gl, 1));
  return g;
}
// a wall slab with holes, from w = 0 back to w = -D
function slab(outer, holes, D) {
  const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h));
  const g = new ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -D);
  return g.toNonIndexed();
}
// the inside of an opening: its walls from w0 back to w1 (normals inward), and a back plate at w1
function tube(pts, w0, w1, back = true) {
  const pos = [], nrm = [];
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    // two triangles, facing inward
    pos.push(ax, ay, w0, bx, by, w1, bx, by, w0, ax, ay, w0, ax, ay, w1, bx, by, w1);
    for (let k = 0; k < 6; k++) nrm.push(nx, ny, 0);
  }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
  // make sure every triangle faces along its normal (winding)
  fixWinding(g);
  if (!back) return g;
  const b = new ShapeGeometry(shapeOf(pts)); b.translate(0, 0, w1); b.deleteAttribute('uv');
  g = mergeGeometries([g, b.toNonIndexed()]);
  return g;
}
function fixWinding(g) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i += 3) {
    const ax = p.getX(i), ay = p.getY(i), az = p.getZ(i), bx = p.getX(i + 1) - ax, by = p.getY(i + 1) - ay, bz = p.getZ(i + 1) - az, cx = p.getX(i + 2) - ax, cy = p.getY(i + 2) - ay, cz = p.getZ(i + 2) - az;
    const fx = by * cz - bz * cy, fy = bz * cx - bx * cz, fz = bx * cy - by * cx;
    if (fx * n.getX(i) + fy * n.getY(i) + fz * n.getZ(i) < 0) {
      for (const k of [0, 1, 2]) { const t = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...t); break; }
    }
  }
}
const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
// a thin raised border round a rectangle (the bay frames)
const frameRect = (u0, u1, y0, y1, wdt = 0.15, proud = 0.12) => [box(u0, u1, y1 - wdt, y1, 0, proud), box(u0, u0 + wdt, y0, y1, 0, proud), box(u1 - wdt, u1, y0, y1, 0, proud)];

// ------------------------------------------------------------------------------------------- the bays
// a "side" bay: upper pointed recess with a lattice balustrade, flat-topped porch below
const SB = { aw: 2.7, up0: 4.2, spring: 7.45, low0: 0.35, low1: 3.6, panel: 3.9, top: 9.7 };
function sideBay(c, out, opts = {}) {
  const aw = opts.aw || SB.aw, panel = opts.panel || SB.panel;
  const up = archPts(c - aw / 2, c + aw / 2, SB.up0, SB.spring, 10, opts.sharp ?? 0.18);
  const lo = rect(c - aw / 2, c + aw / 2, SB.low0, SB.low1);
  out.holes.push(up, lo);
  out.recess.push({ pts: up, d: 2.6, kind: 'up' }, { pts: lo, d: 2.6, kind: 'porch', lowRail: opts.lowRail });
  out.ribs.push(...frameRect(c - panel / 2, c + panel / 2, 0.35, SB.top));
  // the floor band between storeys inside the frame
  out.ribs.push(box(c - panel / 2 + 0.13, c + panel / 2 - 0.13, 3.75, 3.86, 0, 0.03));
  out.rails.push({ u0: c - aw / 2, u1: c + aw / 2, y0: SB.up0, y1: SB.up0 + 1.05, w: -0.12 });
  if (opts.lowRail) out.rails.push({ u0: c - aw / 2, u1: c + aw / 2, y0: SB.low0, y1: SB.low0 + 0.75, w: -0.12 });
}
// a narrow blind arch (a shallow niche), as at the corners of the chamfered faces
function blind(c, w, y0, y1, out) {
  const p = archPts(c - w / 2, c + w / 2, y0, y1 - w * 0.75, 8, 0.2);
  out.holes.push(p); out.recess.push({ pts: p, d: 0.16, kind: 'blind' });
}

function buildFace(L, H, layout) {
  const out = { holes: [], recess: [], ribs: [], rails: [], orsi: null };
  layout(out);
  return out;
}

// ------------------------------------------------------------------------------------------- the pavilion
export function pavilion(U, noise) {
  const G = new Group();
  const kah = kahgelTextures(512, 401);
  const mat = kahgelMaterial(kah, U, noise);
  const parts = [], glassParts = [], rails = [], trim = [];
  const D = 0.55;   // wall slab depth

  // the octagon's faces: [centre x, centre z, normal x, normal z, length, layout]
  const s2 = Math.SQRT1_2;
  const chC = (s) => [s * (FW / 2 + CH * s2 / 2), ZF - CH * s2 / 2];
  const sideC = (s) => [s * (FW / 2 + CH * s2), ZF - CH * s2 - SIDE / 2];
  const faces = [
    { cx: 0, cz: ZF, nx: 0, nz: 1, L: FW, lay: (o) => {
      // three bays measured from the photos: side panels at -7.8..-3.9 (arch centre -5.95), centre -3.3..3.3
      sideBay(-5.95, o); sideBay(5.95, o);
      // the orsi's arch (c37): 6.1 m wide, springing at 6.6 m, apex 8.9 m, a blunt pointed (four-centred) head
      const cp = persianArch(-ORSI.w / 2, ORSI.w / 2, ORSI.base, ORSI.spring, ORSI.apex - ORSI.spring);
      o.holes.push(cp); o.recess.push({ pts: cp, d: 0.62, kind: 'orsi' }); o.orsi = true;
      o.ribs.push(...frameRect(-3.3, 3.3, 0.35, SB.top));
      // the spandrel roundels' borders: a thin second frame inside the centre panel's top
      o.ribs.push(box(-3.17, 3.17, 8.95, 9.04, 0, 0.025));
    } },
    ...[-1, 1].map((s) => { const [cx, cz] = chC(s); return { cx, cz, nx: s * s2, nz: s2, L: CH, lay: (o) => {
      sideBay(0, o, { aw: 2.3, panel: 3.5, sharp: 0.26, lowRail: true });
      blind(-2.35, 0.62, 4.4, 9.1, o); blind(2.35, 0.62, 4.4, 9.1, o); blind(-2.35, 0.62, 0.7, 3.4, o); blind(2.35, 0.62, 0.7, 3.4, o);
    } }; }),
    ...[-1, 1].map((s) => { const [cx, cz] = sideC(s); return { cx, cz, nx: s, nz: 0, L: SIDE, lay: (o) => { sideBay(-2.3, o, { aw: 2.4, panel: 3.6 }); sideBay(2.3, o, { aw: 2.4, panel: 3.6 }); } }; }),
    // the back half: plain (never seen, but it closes the form for shadows and the pool's mirror)
    ...[-1, 1].map((s) => ({ cx: s * (FW / 2 + CH * s2 / 2), cz: ZF - CH * s2 * 1.5 - SIDE, nx: s * s2, nz: -s2, L: CH, lay: () => {} })),
    { cx: 0, cz: ZF - CH * s2 * 2 - SIDE, nx: 0, nz: -1, L: FW, lay: () => {} },
  ];
  for (const f of faces) {
    const o = buildFace(f.L, HB, f.lay), xf = f;
    const outer = rect(-f.L / 2 - 0.02, f.L / 2 + 0.02, -0.3, HB - 0.4);
    // the wall: lit walls fade a little darker toward their foot (rising damp is in the shader)
    parts.push(finish(slab(outer, o.holes, D), xf, (u, y, w) => (w < -0.01 ? 0.78 : 1)));
    for (const r of o.recess) {
      const deep = r.d, isPorch = r.kind === 'porch';
      const ao = (u, y, w) => { const t = Math.min(1, Math.max(0, (-w - D) / Math.max(0.01, deep - D))); return r.kind === 'blind' ? 0.85 : isPorch ? 0.32 - 0.24 * t : r.kind === 'orsi' ? 0.7 : 0.4 - 0.3 * t; };
      if (r.kind === 'blind') parts.push(finish(tube(r.pts, 0, -r.d), xf, () => 0.82));
      else if (r.kind === 'orsi') parts.push(finish(tube(r.pts, -D, -r.d, false), xf, () => 0.66));
      else parts.push(finish(tube(r.pts, -D, -r.d), xf, ao, isPorch ? (u, y, w) => (w < -r.d + 0.05 ? 1 : 0.45) : (u, y, w) => (w < -r.d + 0.05 ? 0.35 : 0.12)));
      if (isPorch) {
        // a doorway in the porch's back wall: dark, a wooden door half open
        const [a, b] = [r.pts[0][0], r.pts[2][0]], c = (a + b) / 2;
        parts.push(finish(box(c - 0.55, c + 0.55, 0.35, 2.6, -r.d - 0.02, -r.d + 0.01), xf, () => 0.06, 0.6));
      }
    }
    if (o.ribs.length) trim.push(finish(mergeGeometries(o.ribs), xf, () => 1));
    for (const r of o.rails) rails.push({ ...r, xf });
    // cornice: a band proud of the wall under the parapet, and a thin moulding; the parapet's coping
    parts.push(finish(mergeGeometries([box(-f.L / 2 - 0.05, f.L / 2 + 0.05, HB - 0.55, HB - 0.1, -0.2, 0.07), box(-f.L / 2 - 0.08, f.L / 2 + 0.08, HB - 0.1, HB, -0.4, 0.1), box(-f.L / 2, f.L / 2, HB - 0.62, HB - 0.55, -0.2, 0.03)]), xf, (u, y) => (y < HB - 0.5 ? 0.9 : 1.05)));
  }
  // corner piers to close the joints between faces
  const corners = [[-FW / 2, ZF], [FW / 2, ZF], [-(FW / 2 + CH * s2), ZF - CH * s2], [FW / 2 + CH * s2, ZF - CH * s2], [-(FW / 2 + CH * s2), ZF - CH * s2 - SIDE], [FW / 2 + CH * s2, ZF - CH * s2 - SIDE], [-FW / 2, ZF - 2 * CH * s2 - SIDE], [FW / 2, ZF - 2 * CH * s2 - SIDE]];
  for (const [x, z] of corners) parts.push(finish(new CylinderGeometry(0.33, 0.33, HB - 0.1, 8).translate(0, (HB - 0.1) / 2 - 0.3, 0).toNonIndexed(), { cx: x, cz: z - 0.25, nx: 0, nz: 1 }, () => 1));
  // the roof slab (unseen) and the stone plinth all round
  // (open below: from inside the hall the windcatcher's shaft is seen rising through it)
  { const sx = FW / 2 + CH * s2 + 0.2, sz = (2 * CH * s2 + SIDE) / 2 / Math.cos(Math.PI / 8) + 0.2, cz = ZF - CH * s2 - SIDE / 2;
    const g = new CylinderGeometry(1, 1, 0.5, 8, 1, true); g.rotateY(Math.PI / 8); g.scale(sx, 1, sz); parts.push(finish(g.translate(0, HB - 0.5, cz).toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 0.9));
    const c = new CircleGeometry(1, 8, Math.PI / 8); c.rotateX(-Math.PI / 2); c.scale(sx, 1, sz); parts.push(finish(c.translate(0, HB - 0.25, cz).toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 0.9)); }

  const geo = mergeGeometries(parts);
  const body = new Mesh(geo, mat); body.castShadow = body.receiveShadow = true; G.add(body);
  // the bay frames: thin borders of pale lime plaster, near white against the buff kahgel (c34, c37)
  const trimMat = kahgelMaterial(kah, U, noise, 'dg-trim'); trimMat.color.setRGB(1.32, 1.3, 1.24);
  const tm = new Mesh(mergeGeometries(trim), trimMat); tm.castShadow = tm.receiveShadow = true; G.add(tm);

  // ---- the plinth (stone), the platform and step before the orsi
  const stoneMat = new MeshStandardMaterial({ color: 0xb7a58a, roughness: 0.8, metalness: 0, map: kah.map, normalMap: kah.normalMap });
  litPatch(stoneMat, U, 'plinth', 0.7);
  const pl = [];
  for (const f of faces.slice(0, 5)) {
    const g = box(-f.L / 2 - 0.1, f.L / 2 + 0.1, 0, 0.35, -0.3, 0.14);
    pl.push(finish(g, f, () => 1));
  }
  pl.push(finish(mergeGeometries([box(-3.4, 3.4, 0, 0.35, 0, 1.3), box(-3.0, 3.0, 0, 0.18, 1.3, 1.85)]), faces[0], () => 1));
  const plinth = new Mesh(mergeGeometries(pl), stoneMat); plinth.receiveShadow = plinth.castShadow = true; G.add(plinth); G.userData.plinth = plinth;

  // ---- balustrades: lattice panels with a top rail of plaster
  const lt = latticeTexture();
  const latMat = new MeshStandardMaterial({ map: lt, alphaTest: 0.5, side: DoubleSide, roughness: 0.95, metalness: 0, color: 0xf0e4d2 });
  litPatch(latMat, U, 'lattice', 1.0);
  const rg = rails.map((r) => finish(box(r.u0, r.u1, r.y1, r.y1 + 0.1, r.w - 0.1, r.w + 0.1), r.xf, () => 1));
  const latGeo = mergeGeometries(rails.map((r) => {
    const w = r.u1 - r.u0, h = r.y1 - r.y0, pg = new PlaneGeometry(w, h); pg.translate((r.u0 + r.u1) / 2, (r.y0 + r.y1) / 2, r.w);
    const g = finish(pg, r.xf, () => 1), u = g.attributes.uv;
    const base = new PlaneGeometry(w, h).toNonIndexed().attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, base.getX(i) * w / 0.6, base.getY(i) * h / 0.6);
    return g;
  }));
  const lat = new Mesh(latGeo, latMat); lat.castShadow = true; lat.receiveShadow = true; G.add(lat);
  const rail = new Mesh(mergeGeometries(rg), mat); rail.castShadow = true; G.add(rail);

  // ---- the orsi (orsi.js): lattice and coloured glass in a timber frame, set in the middle arch of the front
  {
    const O = buildOrsi({ U, litPatch }); O.group.position.set(0, 0, ZF); G.add(O.group);
    G.userData.orsiMat = O.glassMat;
    // explore: the middle lower sash is the door (w22 shows it open); the glass and timber let the walker through
    // there, and two hidden panels stand in for the side sashes and the lights above the door
    O.group.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });
    const bl = new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), m1 = ORSI.w / 6 + 0.07;
    for (const [a, b, y0, y1] of [[-ORSI.w / 2, -m1, ORSI.base, ORSI.apex], [m1, ORSI.w / 2, ORSI.base, ORSI.apex], [-m1, m1, ORSI.transom - 0.1, ORSI.apex]]) {
      const g = new BoxGeometry(b - a, y1 - y0, 0.1); g.translate((a + b) / 2, (y0 + y1) / 2, ZF - 0.6); G.add(new Mesh(g, bl));
    }
  }
  // ---- inside: the talar behind the orsi and the octagonal hall under the windcatcher (interior.js)
  {
    const I = buildInterior({ U, litPatch }); I.group.position.set(0, 0, ZF); G.add(I.group);
    G.userData.interior = I;
  }

  // ---- the low wings behind, left and right: an arcade of pointed arches, 6.5 m high
  {
    const wp = [];
    for (const s of [-1, 1]) {
      const xf = { cx: s * 18.5, cz: ZF - 10.5, nx: 0, nz: 1 }, L = 11, holes = [], rec = [], rb = [];
      for (let k = 0; k < 3; k++) { const c = -L / 2 + 2.2 + k * 3.3, a = archPts(c - 1.1, c + 1.1, 0.2, 3.6, 8, 0.2); holes.push(a); rec.push(a); rb.push(...frameRect(c - 1.5, c + 1.5, 0.2, 5.6, 0.1, 0.03)); }
      wp.push(finish(slab(rect(-L / 2, L / 2, -0.3, 6.3), holes, 0.5), xf, (u, y, w) => (w < -0.01 ? 0.75 : 0.97)));
      for (const a of rec) wp.push(finish(tube(a, -0.5, -2.2), xf, (u, y, w) => 0.62 + 0.2 * Math.max(0, 1 + w / 2.2), (u, y, w) => (w < -2.1 ? 0.9 : 0.3)));
      wp.push(finish(mergeGeometries(rb), xf, () => 1));
      wp.push(finish(mergeGeometries([box(-L / 2 - 0.05, L / 2 + 0.05, 6.0, 6.5, -0.3, 0.08), box(-L / 2, L / 2, 6.3, 6.5, -6, 0)]), xf, () => 0.95));
    }
    const wing = new Mesh(mergeGeometries(wp), mat); wing.castShadow = wing.receiveShadow = true; G.add(wing);
  }

  // ---- the garden's high perimeter walls of kahgel (seen far off between the trunks), with a rounded coping
  {
    const wp = [];
    const wall = (cx, cz, nx, nz, L, H = 5.5) => wp.push(finish(mergeGeometries([box(-L / 2, L / 2, -0.2, H, -0.7, 0), box(-L / 2, L / 2, H, H + 0.25, -0.6, -0.1)]), { cx, cz, nx, nz }, (u, y) => (y > H ? 0.95 : 0.9)));
    wall(0, -105, 0, 1, 140); wall(-68, -40, 1, 0, 140, 3.4); wall(68, -40, -1, 0, 140, 3.4);
    // buttress piers every 7 m along them
    for (let x = -67; x <= 67; x += 7) wp.push(finish(box(-0.4, 0.4, -0.2, 5.9, 0, 0.5), { cx: x, cz: -105, nx: 0, nz: 1 }, () => 0.95));
    for (const s of [-1, 1]) for (let z = -100; z < 25; z += 7) wp.push(finish(box(-0.4, 0.4, -0.2, 3.8, 0, 0.5), { cx: s * 68, cz: z, nx: -s, nz: 0 }, () => 0.95));
    const wm = new Mesh(mergeGeometries(wp), mat); wm.receiveShadow = true; G.add(wm);
  }

  // ---- the windcatcher
  const T = tower(U, mat, kah);
  G.add(T.group);
  return { group: G, mat, orsiMat: G.userData.orsiMat, poleMat: T.poleMat, plinth: G.userData.plinth, interior: G.userData.interior };
}

// ------------------------------------------------------------------------------------------- the windcatcher
function tower(U, mat, kah) {
  const G = new Group(), parts = [], inner = [];
  const { x: TX, z: TZ, r: RA, ring: RING, ventTop: VT, top: TOP } = TOWER;
  const side = 2 * RA * Math.tan(Math.PI / 8);     // one face's width (2.15 m)
  const faceXf = (k, extra = 0) => { const a = k * Math.PI / 4; const nx = Math.sin(a), nz = Math.cos(a); return { cx: TX + nx * (RA + extra), cz: TZ + nz * (RA + extra), nx, nz }; };
  for (let k = 0; k < 8; k++) {
    const xf = faceXf(k);
    // the shaft: a plain wall from the roof to the ring, a shallow blind arch at its top, one small window on the front
    const holes = [], rec = [];
    const bl = archPts(-0.62, 0.62, 19.6, 21.5, 8, 0.2); holes.push(bl); rec.push([bl, 0.1]);
    if (k === 0) { const wdw = archPts(-0.2, 0.2, 15.6, 16.15, 6, 0.2); holes.push(wdw); rec.push([wdw, 0.45]); }
    parts.push(finish(slab(rect(-side / 2 - 0.02, side / 2 + 0.02, HB - 0.5, RING), holes, 0.4), xf, (u, y, w) => (w < -0.01 ? 0.75 : 1)));
    for (const [p, d] of rec) parts.push(finish(tube(p, 0, -d), xf, () => (d > 0.3 ? 0.25 : 0.82)));
    // corner ribs up the shaft (catch the light, sharpen the octagon)
    parts.push(finish(box(side / 2 - 0.1, side / 2 + 0.04, HB, RING, -0.05, 0.05), xf, () => 1));
    // the vent stage: two tall pointed slots per face between a corner pier and a middle rib
    const sw = 0.6, slots = [-0.47, 0.47].map((c) => archPts(c - sw / 2, c + sw / 2, RING + 0.55, VT - 1.35, 8, 0.25));
    parts.push(finish(slab(rect(-side / 2 - 0.02, side / 2 + 0.02, RING, VT), slots, 0.35), xf, (u, y, w) => (w < -0.01 ? 0.55 : 1)));
    // the slot's sill: a little sloping ledge
    for (const c of [-0.47, 0.47]) parts.push(finish(box(c - sw / 2, c + sw / 2, RING + 0.45, RING + 0.55, -0.35, 0.06), xf, () => 0.95));
    // the crosspieces: timber-and-brick bars across each slot every ~1.2 m, set back in the channel (w04, c34)
    for (const c of [-0.47, 0.47]) for (let y = RING + 1.7; y < VT - 2.2; y += 1.2) parts.push(finish(box(c - sw / 2, c + sw / 2, y, y + 0.09, -0.3, -0.18), xf, () => 0.55));
    // the crown: a band of three small pointed niches and the cornice
    const nich = [-0.62, 0, 0.62].map((c) => archPts(c - 0.2, c + 0.2, VT + 0.22, VT + 0.82, 6, 0.25));
    parts.push(finish(slab(rect(-side / 2 - 0.02, side / 2 + 0.02, VT, TOP - 0.45), nich, 0.3), xf, () => 1));
    for (const n of nich) parts.push(finish(tube(n, 0, -0.22), xf, () => 0.5));
    // the ring moulding and the cornice (a little proud, in steps)
    const sw2 = side / 2 + 0.1;
    parts.push(finish(mergeGeometries([box(-sw2, sw2, RING - 0.12, RING + 0.12, -0.2, 0.12), box(-sw2 + 0.04, sw2 - 0.04, RING - 0.2, RING - 0.12, -0.2, 0.06)]), xf, (u, y) => (y < RING - 0.11 ? 0.7 : 1.05)));
    parts.push(finish(mergeGeometries([box(-sw2 - 0.06, sw2 + 0.06, TOP - 0.45, TOP - 0.22, -0.25, 0.14), box(-sw2 - 0.1, sw2 + 0.1, TOP - 0.22, TOP, -0.3, 0.2), box(-sw2, sw2, VT - 0.08, VT + 0.06, -0.2, 0.06)]), xf, (u, y) => (y < TOP - 0.3 ? 0.8 : 1.05)));
  }
  // the inside of the vent stage: a dark core and the partition blades (seen through the slots, with light between)
  {
    const core = new CylinderGeometry(RA - 0.55, RA - 0.55, VT - RING, 8, 1, true); core.rotateY(Math.PI / 8); core.translate(TX, (RING + VT) / 2, TZ);
    const n = core.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), n.getY(i), -n.getZ(i));
    inner.push(finish(core.toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 0.16, 0.3));
    for (let k = 0; k < 4; k++) {
      const b = new BoxGeometry(2 * RA - 0.5, VT - RING, 0.12); b.rotateY(k * Math.PI / 4); b.translate(TX, (RING + VT) / 2, TZ);
      inner.push(finish(b.toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 0.24, 0.2));
    }
    const cap = new CylinderGeometry(RA + 0.1, RA + 0.1, 0.3, 8); cap.rotateY(Math.PI / 8); cap.translate(TX, TOP - 0.15, TZ); inner.push(finish(cap.toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 1));
  }
  // the corner piers of the octagon all the way up (they make the silhouette's edges)
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * Math.PI / 4, R2 = RA / Math.cos(Math.PI / 8) - 0.08;
    const c = new CylinderGeometry(0.17, 0.17, TOP - 0.45 - HB + 0.3, 6); c.translate(TX + Math.sin(a) * R2, (TOP - 0.45 + HB - 0.3) / 2, TZ + Math.cos(a) * R2);
    parts.push(finish(c.toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 1));
  }
  // the little lattice half-dome at the foot of the tower, toward the garden
  {
    const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const ang = t * Math.PI / 2; prof.push(new Vector2(Math.cos(ang) * 1.7, Math.sin(ang) * 1.6 + Math.pow(t, 6) * 0.45)); }
    prof.reverse();
    const lath = new LatheGeometry(prof, 20, -Math.PI / 2, Math.PI); lath.translate(TX, HB - 0.05, TZ + RA - 0.05);
    const dm = new Mesh(lath, latDomeMat(U)); dm.castShadow = true; G.add(dm);
    const inner2 = new LatheGeometry(prof.map((v) => new Vector2(v.x * 0.86, v.y * 0.86)), 16, -Math.PI / 2, Math.PI); inner2.translate(TX, HB - 0.05, TZ + RA - 0.05);
    inner.push(finish(inner2.toNonIndexed(), { cx: 0, cz: 0, nx: 0, nz: 1 }, () => 0.25, 0.8));
    // its rim: a pointed arch face round the front
    const rim = archPts(-1.75, 1.75, HB - 0.1, HB + 0.2, 10, 0.12);
    const rg = new ExtrudeGeometry(shapeOf(rim), { depth: 0.15, bevelEnabled: false }); rg.translate(0, 0, -0.08);
    const hole = archPts(-1.5, 1.5, HB - 0.1, HB + 0.25, 10, 0.12), s = shapeOf(rim); s.holes.push(pathOf(hole));
    const rg2 = new ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false });
    parts.push(finish(rg2.toNonIndexed(), { cx: TX, cz: TZ + RA - 0.05 + 0.02, nx: 0, nz: 1 }, () => 1));
  }
  const body = new Mesh(mergeGeometries(parts), mat); body.castShadow = body.receiveShadow = true; G.add(body);
  const im = new Mesh(mergeGeometries(inner), mat); im.receiveShadow = true; G.add(im);

  // ---- the wooden poles: through the corners, every ~1.1 m, staggered, each a little crooked
  const r = rng(551), poles = [];
  for (let y = HB + 0.9, row = 0; y < VT - 0.2; y += 1.08 + r() * 0.12, row++) {
    for (let k = 0; k < 8; k++) {
      if ((k + row) % 2) continue;
      const a = (k + 0.5) * Math.PI / 4 + (r() - 0.5) * 0.12, len = 0.9 + r() * 0.5;
      poles.push({ a, y: y + (r() - 0.5) * 0.15, len, tilt: (r() - 0.5) * 0.12, rad: 0.045 + r() * 0.02 });
    }
  }
  const pg = new CylinderGeometry(1, 1, 1, 5); pg.translate(0, 0.5, 0); pg.rotateZ(-Math.PI / 2);   // along +x from the origin
  const poleMat = new MeshStandardMaterial({ color: 0x6f5a44, roughness: 0.95, metalness: 0 });
  litPatch(poleMat, U, 'pole', 0.6);
  const pm = new InstancedMesh(pg, poleMat, poles.length), o = new Object3D(), Rr = RA / Math.cos(Math.PI / 8) - 0.6;
  poles.forEach((p, i) => {
    o.position.set(TX + Math.sin(p.a) * Rr, p.y, TZ + Math.cos(p.a) * Rr);
    o.rotation.set(0, p.a - Math.PI / 2, p.tilt); o.scale.set(p.len + 0.6, p.rad, p.rad); o.updateMatrix(); pm.setMatrixAt(i, o.matrix);
  });
  pm.castShadow = true; G.add(pm);
  return { group: G, poleMat };
}

function latDomeMat(U) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#c8a47c'; g.fillRect(0, 0, 256, 128);
  g.globalCompositeOperation = 'destination-out';
  // rows of small pointed openings, smaller toward the top
  for (let j = 0; j < 5; j++) {
    const n = 14 - j * 2, y = 14 + j * 22, h = 16 - j * 2;
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * 256 / n, w = 256 / n * 0.42; g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + h * 0.4); g.quadraticCurveTo(x - w / 2, y, x, y - 3); g.quadraticCurveTo(x + w / 2, y, x + w / 2, y + h * 0.4); g.lineTo(x + w / 2, y + h); g.fill(); }
  }
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const m = new MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: DoubleSide, roughness: 0.95, metalness: 0 });
  litPatch(m, U, 'dome', 1.0);
  return m;
}

// The kahgel walls: albedo and relief from the texture, AO from the vertex colour, and in the shader: big soft
// stains and darker repairs at the scale of metres, rain runs under every ledge, a damp, dusty band at the foot;
// by night the floodlights: warm fans thrown up from the ground at each pier, the porches and recesses lit warm from
// inside, the tower washed blue-violet (pink at its foot) as in the night photos.
function kahgelMaterial(kah, U, noise, key = 'dg-kahgel') {
  const m = new MeshStandardMaterial({ map: kah.map, normalMap: kah.normalMap, normalScale: new Vector2(0.8, 0.8), roughness: 0.92, metalness: 0, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol, uNight: U.uNight, tNoise: { value: noise }, uTower: { value: new Vector2(TOWER.x, TOWER.z) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow; varying vec3 vWq; varying vec3 vNw;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tNoise; uniform float uLamp, uNight; uniform vec3 uLampCol; uniform vec2 uTower; varying float vGlow; varying vec3 vWq; varying vec3 vNw; float gAO;')
      .replace('#include <color_fragment>', `
        gAO = vColor.r;
        {
          vec2 q = vec2(vWq.x + vWq.z, vWq.y);
          vec4 nz = texture2D(tNoise, q * 0.045);
          vec4 nf = texture2D(tNoise, q * 0.21);
          // broad tone: patches of older, greyer plaster and newer, pinker repairs
          diffuseColor.rgb *= 0.9 + 0.2 * nz.r;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.98, 0.93), smoothstep(0.55, 0.7, nz.g));
          // rain runs: thin vertical streaks hanging from the cornice and the ledges
          float col = texture2D(tNoise, vec2(q.x * 0.9, 0.5)).a;
          float run = smoothstep(0.58, 0.75, col) * (0.5 + 0.5 * nf.b);
          float under = smoothstep(${(HB - 3.5).toFixed(2)}, ${(HB - 0.6).toFixed(2)}, vWq.y) * step(vWq.y, ${(HB - 0.55).toFixed(2)});
          diffuseColor.rgb *= 1.0 - 0.16 * run * under;
          // damp and dust at the foot of the walls
          diffuseColor.rgb *= mix(vec3(0.86, 0.84, 0.82), vec3(1.0), smoothstep(0.2, 1.4 + 0.5 * nz.b, vWq.y));
        }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gAO; reflectedLight.directDiffuse *= mix(1.0, gAO, 0.5); reflectedLight.indirectSpecular *= gAO;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float dT = length(vWq.xz - uTower);
          float isTower = step(dT, 3.6) * step(10.7, vWq.y);
          // the pavilion: floods at the foot of the piers throw warm fans up the walls; the top edge catches less
          float px = fract((vWq.x + vWq.z * 0.4) / 4.2) - 0.5;
          float fan = exp(-px * px * 10.0) * exp(-max(vWq.y, 0.0) / 6.5);
          float flood = 0.2 + 0.85 * fan + 0.3 * exp(-max(vWq.y, 0.0) / 2.2) - 0.08 * smoothstep(8.0, 10.6, vWq.y);
          float dd = max(abs(vWq.x) - 15.0, 0.0) + max(${(ZF - 22).toFixed(1)} - vWq.z, 0.0);
          vec3 warm = uLampCol * flood * gAO * mix(0.07, 1.0, exp(-dd / 5.0));
          // inside the porches and recesses: lamps
          warm += vec3(1.0, 0.62, 0.3) * vGlow * 1.3;
          // the windcatcher: pink-violet low, blue-violet up the vent stage, brightest on the side toward the garden
          float hy = clamp((vWq.y - 10.6) / 23.0, 0.0, 1.0);
          vec3 tc = mix(vec3(0.78, 0.55, 1.0), vec3(0.3, 0.45, 1.35), smoothstep(0.15, 0.5, hy));
          float face = 0.55 + 0.45 * max(0.0, vNw.z);
          vec3 tw = tc * (0.55 + 0.5 * smoothstep(0.45, 0.85, hy)) * face * gAO + vec3(0.55, 0.7, 1.6) * vGlow * 1.6;
          // the floodlit kahgel reads pale cream-gold, not orange (w47): the lit colour is the albedo drawn toward its grey
          vec3 alb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))) * vec3(1.08, 1.0, 0.86), 0.45 * (1.0 - isTower));
          totalEmissiveRadiance += alb * mix(warm, tw, isTower) * uLamp * 1.05;
        }`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// warm night light on any standard material (more near the ground)
export function litPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.55 * k).toFixed(3)} * (0.35 + 0.9 * exp(-max(vWq.y, 0.0) / 5.0));`);
  };
  m.customProgramCacheKey = () => 'dg-lit-' + key;
}
