// The court's outer arcades: about sixty iwans in two storeys (WikiShia counts 65 round the court), every bay instanced: a marble platform, a pointed
// lower iwan with a wooden door in its tiled back, a turquoise ledge, an upper iwan with a wooden window, white lamps round every arch, steps before some.
import { BoxGeometry, Group, InstancedMesh, Object3D } from 'three';
import { nicheGeometry } from '../../../lib/shrine/arch.js';
import { box } from '../front-geo.js';
import { archP, fit, join, plate, rectP, ribbon } from './geo.js';
import { make } from './mats.js';
import { arcades, H, LOWW, PITCH, UPW } from './plan.js';
import { NICHE } from './sheets.js';

export const meta = {
  id: 'bayn-al-haramayn/inside-iwans', name: { fa: 'ایوان‌های صحن', en: 'Iwans of the court' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 90, d: 99, h: 11.6 }, sources: ['refs ho04, ho08, ho96, ho97'], budget: { tris: 60000, textures: 3 } };

const D = 1.7, DU = 1.3;      // the iwans' depth (assumed: read by eye)
// an arched back wall with one of the three drawings of the niche sheet on it; y0 the sill
const back = (w, y0, spring, apex, z, k) => fit(plate(archP(0, w, y0, spring, apex), [], z), -NICHE.w / 2 - k * NICHE.w, y0, NICHE.w * NICHE.n, NICHE.h);

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), { bays } = arcades(); g.name = 'inside-iwans';
  const put = (geo, mat, name, list = bays, stretch = true) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((b, i) => { o.position.set(b.u, 0, b.v); o.rotation.set(0, b.ry, 0); o.scale.set(stretch ? b.w / PITCH * 1.001 : 1, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.userData.noCollide = true; g.add(m); return m; };
  const low = archP(0, LOWW, H.plat, ...H.low), up = archP(0, UPW, ...H.up), wide = bays.filter((b) => b.k % 9 > 5), plain = bays.filter((b) => b.k % 9 <= 5), stairs = plain.filter((b) => b.k % 2 === 0), nz = (q) => { for (const k of ['uv']) q.attributes[k].needsUpdate = true; return q; };
  put(fit(plate(rectP(-PITCH / 2, PITCH / 2, 0, H.band[1]), [low, up]), -PITCH / 2, 0, PITCH, H.band[1]), M.bay, 'fronts'); yield;
  // vaults and cheeks of the niches in a net of stars, their backs from the niche sheet
  const cave = (w, y0, s, a, d) => nz(nicheGeometry({ w, y0, spring: s, apex: a, d, back: false, pow: 1.9, n: 9 }));
  put(join([cave(LOWW, H.plat, ...H.low, D), cave(UPW, ...H.up, DU)]), M.shade, 'vaults');
  put(back(LOWW, H.plat, ...H.low, -D, 0), M.niche, 'doors', plain); put(back(LOWW, H.plat, ...H.low, -D, 1), M.niche, 'wooden-fronts', wide); put(back(UPW, ...H.up, -DU, 2), M.niche, 'windows'); yield;
  put(join([box(LOWW, 0.05, D, 0, H.plat - 0.024, -D / 2), box(UPW, 0.05, DU, 0, H.up[0] - 0.02, -DU / 2)]), M.pale, 'niche-floors');
  put(join([box(PITCH, 0.2, 0.34, 0, H.ledge, 0.17), box(PITCH, 0.05, 0.42, 0, H.ledge + 0.12, 0.2)]), M.turq, 'ledge');
  put(join([ribbon(low, 0.1, 0.05, 0.05), ribbon(up, 0.1, 0.05, 0.05)]), M.string, 'lamp-strings');
  put(join([0, 1, 2].map((i) => box(1.7, 0.25 * (3 - i), 0.32, 0, 0.125 * (3 - i), 0.16 + 0.32 * i))), M.pale, 'steps', stairs, false);
  g.userData.solids = [put(new BoxGeometry(PITCH, 2.6, 0.5).translate(0, 1.3, -0.25), M.pale, 'solid'), put(new BoxGeometry(1.7, 0.9, 0.98).translate(0, 0.45, 0.49), M.pale, 'step-solid', stairs, false)]; for (const m of g.userData.solids) { g.remove(m); m.userData.noCollide = false; }
  return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
