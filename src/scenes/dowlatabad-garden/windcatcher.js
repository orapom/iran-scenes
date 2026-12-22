// The windcatcher (badgir), 33.8 m: an octagon 5.2 m across standing over its own chamber at the back of the pavilion. A
// plain shaft of pale kahgel with one small arched window, a shallow ogee panel and a band of brick relief under the
// ring at 22.8 m; the vent stage: on every face two deep channels between slender brick ribs, headed with cusped
// arches, a row of small cusped openings over them; a cornice of projecting brick courses (w04, c34, c20). Short poplar
// poles stand out of its corners every metre or so.
import { CylinderGeometry, Group, Mesh, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { rng } from '../../tex.js';
import { HB, TOWER } from './layout.js';
import { archPts, rect, box, slab, tube, edging, finish, merge, WORLD } from './geom.js';
import { litPatch } from './kahgel.js';
import { shared } from './context.js';

export const meta = {
  id: 'dowlatabad-garden/windcatcher', name: { fa: 'بادگیر', en: 'Windcatcher' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 5.6, d: 5.6, h: 33.8 }, sources: ['places/dowlatabad-garden/NOTES.md', 'refs w04, c34, c36, c20'], budget: { tris: 22000 },
};
// a channel's cusped head: straight jambs, two lobes and a point
const cusp = (c, w, y0, y1) => { const h = w / 2, k = w * 0.62; return [[c - h, y0], [c - h, y1 - k], [c - h * 1.02, y1 - k * 0.8], [c - h * 0.92, y1 - k * 0.62], [c - h * 0.72, y1 - k * 0.55], [c - h * 0.7, y1 - k * 0.36], [c - h * 0.5, y1 - k * 0.22], [c - h * 0.24, y1 - k * 0.18], [c, y1], [c + h * 0.24, y1 - k * 0.18], [c + h * 0.5, y1 - k * 0.22], [c + h * 0.7, y1 - k * 0.36], [c + h * 0.72, y1 - k * 0.55], [c + h * 0.92, y1 - k * 0.62], [c + h * 1.02, y1 - k * 0.8], [c + h, y1 - k], [c + h, y0]]; };
const ogee = (w, y0, y1, k) => [[-w / 2, y0], [-w / 2, y1 - k], [-w * 0.42, y1 - k * 0.55], [-w * 0.2, y1 - k * 0.42], [-w * 0.07, y1 - k * 0.2], [0, y1], [w * 0.07, y1 - k * 0.2], [w * 0.2, y1 - k * 0.42], [w * 0.42, y1 - k * 0.55], [w / 2, y1 - k], [w / 2, y0]];

export function build(ctx) {
  const { U, mat } = shared(ctx);
  const G = new Group(), P = [], { x: X, z: Z, r: R, ring: RG, ventTop: VT, top: TOP } = TOWER;
  const side = 2 * R * Math.tan(Math.PI / 8), h = side / 2;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, nx = Math.sin(a), nz = Math.cos(a), f = { cx: X + nx * R, cz: Z + nz * R, nx, nz };
    // ---- the shaft
    const og = ogee(1.74, HB, 20.9, 1.0), holes = [], win = archPts(-0.2, 0.2, 15.5, 16.2, 6, 0.2);
    if (k === 0) holes.push(win);
    P.push(finish(slab(rect(-h - 0.02, h + 0.02, HB - 1, RG), holes, 0.4), f, (u, y, w) => (w < -0.01 ? 0.7 : 1)));
    if (k === 0) P.push(finish(tube(win, 0, -0.35, { back: true }), f, 0.42), finish(edging(win, 0.07, 0.03), f, 1.05));
    P.push(finish(edging(og, 0.05, 0.03), f, 0.86), finish(box(-h, h, 20.98, 21.03, 0, 0.03), f, 1.05));
    // the band of brick relief under the ring: little raised lozenges in rows
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) P.push(finish(box(-h + 0.18 + i * 0.28 + (j % 2) * 0.12, -h + 0.32 + i * 0.28 + (j % 2) * 0.12, 21.35 + j * 0.27, 21.47 + j * 0.27, 0, 0.022), f, 0.94));
    // ---- the ring: three courses, each further out
    for (const [y0, y1, w] of [[RG - 0.34, RG - 0.22, 0.05], [RG - 0.22, RG - 0.1, 0.1], [RG - 0.1, RG + 0.04, 0.16]]) P.push(finish(box(-h - w * 0.42, h + w * 0.42, y0, y1, -0.2, w), f, (u, y, w2) => (y < y1 - 0.01 ? 0.72 : 1.05)));
    // ---- the vent stage: the wall with its channels, their depths, the ribs' brick faces, the crosspieces
    const cs = [-0.49, 0.49], cw = 0.7, ch = [];
    for (const c of cs) ch.push(cusp(c, cw, RG + 0.12, VT - 1.75), cusp(c, cw * 0.72, VT - 1.35, VT - 0.38));
    P.push(finish(slab(rect(-h - 0.02, h + 0.02, RG, VT), ch, 0.22), f, (u, y, w) => (w < -0.01 ? 0.6 : 1)));
    ch.forEach((p, i) => { const d = i % 2 ? 0.7 : 1.05; P.push(finish(tube(p, 0, -d, { back: true }), f, (u, y, w) => { const t = Math.min(1, -w / d), hy = (y - RG) / (VT - RG); return (0.78 - 0.44 * t) * (1 - 0.35 * hy); }, 0)); });
    for (const u of [-h + 0.07, 0, h - 0.07]) P.push(finish(box(u - 0.07, u + 0.07, RG + 0.04, VT, 0, 0.05), f, 1.08));
    for (const c of cs) for (let y = RG + 1.15; y < VT - 2.3; y += 1.18) P.push(finish(box(c - cw / 2, c + cw / 2, y, y + 0.055, -0.34, -0.27), f, 0.42));
    // ---- the cornice: ten thin courses of brick stepping out
    for (let j = 0; j < 10; j++) {
      const y = VT + j * 0.14, w = 0.02 + j * 0.03, W = h + w * 0.42; P.push(finish(box(-W, W, y, y + 0.14, -0.25, w), f, (u, yy) => (yy < y + 0.02 ? 0.55 : 1)));
      // every other course a row of brick teeth (w04)
      if (j % 2) for (let i = 0; i < 13; i++) { const u = -W + (i + 0.5) * 2 * W / 13; P.push(finish(box(u - 0.05, u + 0.05, y + 0.02, y + 0.12, w, w + 0.035), f, 0.95)); }
    }
    P.push(finish(box(-h - 0.14, h + 0.14, VT + 1.4, TOP - 0.2, -0.3, 0.33), f, (u, y) => (y < TOP - 0.3 ? 0.85 : 1.05)));
  }
  const cap = new CylinderGeometry(R + 0.2, R + 0.2, 0.1, 8); cap.rotateY(Math.PI / 8); cap.translate(X, TOP - 0.27, Z); P.push(finish(cap, WORLD, 1));
  const body = new Mesh(merge(P), mat); body.castShadow = body.receiveShadow = true; G.add(body);

  // ---- the poles, each a little crooked: from the corners, and a few from the faces of the vent stage
  const r = rng(551), L = [];
  for (let y = HB + 1.1, row = 0; y < TOP - 1.9; y += 0.98 + r() * 0.12, row++) for (let k = 0; k < 8; k++) {
    if ((k + row) % 2) continue;
    L.push({ a: (k + 0.5) * Math.PI / 4 + (r() - 0.5) * 0.14, y: y + (r() - 0.5) * 0.2, len: 0.7 + r() * 0.45, tilt: (r() - 0.35) * 0.22, rad: 0.034 + r() * 0.014 });
  }
  const pg = new CylinderGeometry(0.75, 1, 1, 6); pg.translate(0, 0.5, 0); pg.rotateZ(-Math.PI / 2);
  const pm = new MeshStandardMaterial({ color: 0x5f4c39, roughness: 0.95 }); litPatch(pm, U, 'pole', 0.35);
  const im = new InstancedMesh(pg, pm, L.length), o = new Object3D(), Rr = R / Math.cos(Math.PI / 8) - 0.5;
  L.forEach((p, i) => { o.position.set(X + Math.sin(p.a) * Rr, p.y, Z + Math.cos(p.a) * Rr); o.rotation.set(0, p.a - Math.PI / 2, p.tilt); o.scale.set(p.len + 0.5, p.rad, p.rad); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; G.add(im);
  G.userData.body = body; return G;
}
