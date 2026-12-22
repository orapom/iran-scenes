// The Kaaba's roof: white marble slabs behind a parapet 0.9 m high, the row of rings along it that hold the kiswa's
// ropes, the low cover over the stair, and the gold rain spout (mizab) through the parapet over the Hijr: 2.58 m long,
// 0.58 m of it in the wall, 0.25 m wide and 0.21 m high, open on top, with a row of small spikes and a hanging lip.
import { Group, Mesh, CylinderGeometry, TorusGeometry, BoxGeometry } from 'three';
import { BODY, ROOF, ROOM } from './dims.js';
import { asM } from './context.js';
import { sweepRect, box, merge, mat, instances } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-roof', name: { fa: 'بام کعبه و ناودان رحمت', en: 'The Kaaba roof and the mizab' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 10.2, d: 13.9, h: 1.2 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#roof'], budget: { tris: 13000 },
};

export function build(M) {
  M = asM(M);
  const G = new Group(); G.name = 'kaaba-roof';
  const ix = BODY.hx - ROOF.wall, iz = BODY.hz - ROOF.wall, h = BODY.h;
  const slab = new Mesh(merge([new BoxGeometry(ix * 2, 0.1, iz * 2).translate(0, ROOF.y - 0.05, 0), sweepRect([[0, ROOF.y], [0, h - 0.05], [-0.03, h - 0.02], [-0.1, h - 0.015]], ix, iz, { inward: true })]), M.marble);
  slab.receiveShadow = true; G.add(slab);
  // a second, unseen shell keeps the sun out of the room below
  const lid = new Mesh(new BoxGeometry(BODY.hx * 2 - 0.1, 0.1, BODY.hz * 2 - 0.1).translate(0, ROOF.y - 0.2, 0), M.dark); lid.castShadow = true; G.add(lid);
  const near = new Group(), rings = []; const nx = 14, nz = 17;
  for (const s of [-1, 1]) { for (let i = 0; i < nx; i++) rings.push(mat(-ix + ix * 2 * (i + 0.5) / nx, h - 0.17, s * (iz - 0.02), 0)); for (let i = 0; i < nz; i++) rings.push(mat(s * (ix - 0.02), h - 0.17, -iz + iz * 2 * (i + 0.5) / nz, Math.PI / 2)); }
  near.add(instances(new TorusGeometry(0.05, 0.012, 6, 14), M.brass, rings));
  // the cords from each ring up over the edge to the cloth
  near.add(instances(new CylinderGeometry(0.014, 0.014, 0.13, 5), M.dark, rings.map((m) => m.clone().multiply(mat(0, 0.075, 0)))));
  G.add(near); G.userData.near = near;
  const s = ROOM.stair, cx = (s.x0 + ROOM.hx) / 2, cz = (s.z1 - ROOM.hz) / 2;
  const cover = new Mesh(merge([box(1.5, 0.22, 1.2, cx, ROOF.y + 0.11, cz), box(1.6, 0.05, 1.3, cx, ROOF.y + 0.245, cz)]), M.marble); cover.castShadow = cover.receiveShadow = true; G.add(cover);
  // the mizab
  const z0 = -BODY.hz + 0.58, L = 2.58, y = ROOF.y + 0.03, W = 0.25, H = 0.21, t = 0.02, P = [];
  P.push(box(W, t, L, 0, y, z0 - L / 2)); for (const q of [-1, 1]) { P.push(box(t, H, L, q * (W / 2 - t / 2), y + H / 2, z0 - L / 2), box(t * 1.8, t * 1.4, L, q * (W / 2 - t / 2), y + H, z0 - L / 2), box(t * 1.6, t, L, q * (W / 2), y + 0.05, z0 - L / 2)); for (let i = 0; i < 14; i++) P.push(new CylinderGeometry(0.001, 0.007, 0.07, 5).translate(q * (W / 2 - t / 2), y + H + 0.045, z0 - 0.72 - i * 0.138)); }
  // the lip ("beard") hanging from its end, and the collar where it leaves the wall
  P.push(box(W, 0.2, t, 0, y - 0.09, z0 - L), box(W * 0.7, 0.08, t, 0, y - 0.22, z0 - L), box(W * 0.4, 0.05, t, 0, y - 0.28, z0 - L), box(W + 0.1, H + 0.1, 0.05, 0, y + H / 2 - 0.02, -BODY.hz - 0.09));
  const m = new Mesh(merge(P), M.gold); m.castShadow = true; G.add(m);
  return G;
}
