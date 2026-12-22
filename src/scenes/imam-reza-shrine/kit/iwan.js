// An iwan of any of the courtyards: the framed pishtaq with its pointed arch, the vaulted recess with a stalactite
// hood, two storeys of niches on its walls, and (when it is a way through) the passage behind. Optional clock turret,
// drum-house loggia or a pair of flanking minarets. Local frame: the courtyard wall at z = 0, the court toward +z.
import { ConeGeometry, CylinderGeometry, Group, MeshStandardMaterial, SphereGeometry } from 'three';
import { muqarnasHood } from '../../../lib/shrine/muqarnas.js';
import { mats } from './mats.js';
import { bins, box, deep, planarUV, plate, reveal } from './geo.js';
import { starHood, sunMaterial } from './star-hood.js';
import { roofLamps } from './roof-lamps.js';
import { ribMaterial } from './ribs.js';
import { minaretInto } from './tower.js';
import { sheet } from './pishtaq.js';
import { goldSheet, vaultTex } from './gold-recess.js';
import { recessSheet } from './recess.js';
import { archPts, persianArch, rectPts } from '../paint.js';
export const meta = {
  id: 'imam-reza-shrine/iwan-kit', name: { fa: 'ایوان صحن‌ها', en: 'Courtyard iwan' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 14, d: 10, h: 18 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans'], budget: { tris: 30000 },
};
export const iwanShape = ({ w, h }) => { const aw = w * 0.64, sp = h * 0.5, rise = aw * 0.44; return { aw, sp, rise, apex: sp + rise }; };
export function iwan(ctx, I) {
  const K = mats(ctx), { w, h, d, look = 'tile', open } = I, S = iwanShape(I), { aw, sp, rise, apex } = S, B = bins(), G = new Group(), F = 0.6;
  const mk = look === 'gold' || look === 'abbasi' ? 'tile' : look === 'brick' ? 'pale' : look, front = sheet(K, look, I, S), rd = Math.max(1.6, Math.min(d - 1.2, aw * 0.62)), pw = Math.min(3.6, aw * 0.42), ph = Math.min(4.8, sp * 0.62);
  const ar = persianArch(-aw / 2, aw / 2, 0, sp, rise), uv = (g) => planarUV(g, -w / 2, w, h);
  B.add(front, deep(uv(plate(rectPts(-w / 2, w / 2, 0, h), [ar], F)), 0), reveal(ar.slice(1).concat([ar[0]]).reverse(), F, F - 0.7, (x, y) => [0.02, y / h]));
  // the masses beside, above and behind the recess
  const shell = K.brick; for (const s of [-1, 1]) { B.add(shell, box(s * w / 2, s * (aw / 2 + 0.02), 0, h, -d, F - 0.03)); const g = plate(rectPts(0, 1.5, 0, h), [], 0), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 1.5 * 1.4 / w, P.getY(i) / h); B.add(front, deep(g, 0).rotateY(s * Math.PI / 2).translate(s * (w / 2 + 0.02), 0, s > 0 ? F : F - 1.5)); }
  B.add(shell, box(-w / 2, w / 2, apex + 0.05, h, -d, F - 0.03), box(-aw / 2, aw / 2, ph + 1, apex + 0.06, -d, -rd - 0.05)); B.add(K.stone, box(-w / 2 - 0.12, w / 2 + 0.12, h, h + 0.25, F - 0.3, F + 0.12)); B.add(K.roofing, box(-w / 2 - 0.05, w / 2 + 0.05, h, h + 0.2, -d, F - 0.3));
  // the recess: side walls and back in bays of two storeys, the hood over them
  const bay = look === 'gold' ? K.gold : K.front(mk), st = sp * 0.86, wall = (x0, x1, pts) => { const n = Math.max(1, Math.round((x1 - x0) / 3)), g = plate(rectPts(x0, x1, 0, st + 0.3), pts || [], 0), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) - x0) / (x1 - x0) * n, P.getY(i) / (st + 0.3) * 0.96); return deep(g, 0.55); };
  const door = !open ? null : look === 'gold' ? rectPts(-pw / 2, pw / 2, 0, ph) : archPts(-pw / 2, pw / 2, 0, ph * 0.72, 8, 0.15); // the gold iwan's door is square-headed (photo emam-reza-2020)
  if (look === 'gold') { const one = (x0, x1, pts) => planarUV(plate(rectPts(x0, x1, 0, st + 0.3), pts || [], 0), x0, x1 - x0, st + 0.3), sd = goldSheet(K, rd + F, st + 0.3, null); B.add(goldSheet(K, aw, st + 0.3, [pw, ph]), one(-aw / 2, aw / 2, door && [door]).translate(0, 0, -rd)); B.add(sd, one(-F, rd).rotateY(Math.PI / 2).translate(-aw / 2, 0, 0), one(-rd, F).rotateY(-Math.PI / 2).translate(aw / 2, 0, 0)); }
  else B.add(recessSheet(K, look, aw, st + 0.3, [pw, ph * 0.72]), deep(planarUV(plate(rectPts(-aw / 2, aw / 2, 0, st + 0.3), door ? [door] : [], 0), -aw / 2, aw, st + 0.3), 0.55).translate(0, 0, -rd)), B.add(bay, wall(-F, rd, null).rotateY(Math.PI / 2).translate(-aw / 2, 0, 0), wall(-rd, F, null).rotateY(-Math.PI / 2).translate(aw / 2, 0, 0));
  // the gold iwan and the new courts' have a ribbed half-vault (photos), the others stalactites
  const star = look === 'gold' || look === 'pale' ? starHood({ W: aw, D: rd + F - 0.1, st, sp, rise: rise + 0.02 }) : null; if (star) { const put = (g) => g.translate(0, 0, F - 0.05), gold = look === 'gold'; B.add(ribMaterial(K, gold), put(star.ribs)); B.add(sunMaterial(K, gold), put(star.sun), put(star.stars)); if (gold) B.add(sunMaterial(K, gold), put(star.toranj)); }
  const hood = star ? star.skin : muqarnasHood({ W: aw, D: rd + F - 0.1, zs: sp, zt: apex + 0.02, start: st, tiers: Math.max(5, Math.round((apex - st) / 0.85)), cell: Math.max(0.8, aw / 11) }); hood.translate(0, 0, F - 0.05);
  const hm = K['hood-' + look] ||= look === 'gold' ? Object.assign(K.goldIn.clone(), { map: vaultTex(K), vertexColors: true, side: 2 }) : K.lit(new MeshStandardMaterial({ map: K.hoodTile(look), roughness: 0.45, vertexColors: true, side: 2 }), 0.4);
  if (!star) { const C = hood.attributes.color; for (let i = 0; i < C.array.length; i++) C.array[i] = C.array[i] ** 2.2;   // deeper shade between the tiers
    const P = hood.attributes.position, U = hood.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i) * 0.7) / 1.6, (P.getY(i) + P.getZ(i) * 0.4) / 1.6); }
  G.userData.hood = [hood, hm];
  // the way through: jambs, ceiling, floor lamps' light on plain plaster, and a framed arch on the far side
  if (open) {
    for (const s of [-1, 1]) B.add(shell, box(s * aw / 2, s * pw / 2, 0, ph + 1, -d, -rd - 0.03)); B.add(shell, box(-pw / 2, pw / 2, ph, ph + 1, -d, -rd - 0.03));
    const bw = Math.min(w, pw + 4), bh = ph + 3, q = plate(rectPts(-bw / 2, bw / 2, 0, bh), [door], 0).rotateY(Math.PI).translate(0, 0, -d - 0.04); planarUV(q, -bw / 2, bw, bh); B.add(front, deep(q, 0));
    for (const s of [-1, 1]) B.add(K.wood, box(s * pw / 2, s * (pw / 2 - 0.12), 0, ph * 0.72, -rd - 1.6, -rd - 0.1));
  } else { const q = archPts(-pw / 2, pw / 2, 0, ph * 0.7, 8, 0.15); B.add(K.wood, plate(q, [], -rd + 0.05)); }
  for (const s of [-1, 1]) B.add(K.lampGlass, new SphereGeometry(0.16, 8, 6).translate(s * aw * 0.3, sp * 0.6, -rd * 0.5));
  if (I.flank > 1) for (const s of [-1, 1]) { // the great wings of the Razavi iwans: one broad pointed arch in a tall frame (photo air5)
    const fw = I.flank, a = s * w / 2, b = s * (w / 2 + fw), x0 = Math.min(a, b), H2 = h * 0.52, S2 = { aw: fw * 0.5, sp: H2 * 0.48, rise: fw * 0.23 }, m2 = sheet(K, 'brick', { w: fw, h: H2 }, S2), q = persianArch(-S2.aw / 2, S2.aw / 2, 0, S2.sp, S2.rise), cx = (a + b) / 2;
    B.add(m2, deep(planarUV(plate(rectPts(-fw / 2, fw / 2, 0, H2), [q], 0), -fw / 2, fw, H2), 0).translate(cx, 0, 0.3), reveal(q.slice(1).concat([q[0]]).reverse(), 0.3, -3.2, (x, y) => [0.02, y / H2]).translate(cx, 0, 0));
    B.add(K.front('pale', true, 0), deep(planarUV(plate(q, [], 0), -S2.aw / 2 - 0.6, S2.aw + 1.2, S2.sp + S2.rise + 2.4), 1).translate(cx, 0, -3.2)); B.add(shell, box(x0, x0 + fw, 0, H2 - 0.02, -d * 0.5, -3.25), box(x0, cx - S2.aw / 2 - 0.02, 0, H2 - 0.02, -3.25, 0.27), box(cx + S2.aw / 2 + 0.02, x0 + fw, 0, H2 - 0.02, -3.25, 0.27), box(x0, x0 + fw, S2.sp + S2.rise + 0.05, H2 - 0.02, -3.25, 0.27)); B.add(K.stone, box(x0, x0 + fw, H2, H2 + 0.25, -0.2, 0.42)); B.add(K.roofing, box(x0, x0 + fw, H2 - 0.02, H2 + 0.1, -d * 0.5, -0.2)); }
  else if (I.flank) for (const s of [-1, 1]) { // the two-storey wings beside the new courts' iwans: a door bay below, a window above
    const a = s * w / 2, b = s * (w / 2 + 4.2), H2 = h * 0.72, g = plate(rectPts(Math.min(a, b), Math.max(a, b), 0, H2), [], F - 0.12), P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, (P.getX(i) - Math.min(a, b)) / 4.2, P.getY(i) / H2);
    B.add(K.front('pale', false, 1), deep(g, 0.4)); B.add(shell, box(a, b, 0, H2 - 0.02, -Math.min(d, 4), F - 0.16)); B.add(K.stone, box(a, b + s * 0.1, H2, H2 + 0.2, -Math.min(d, 4), F)); }
  if (I.clock) { // a square turret with a dial on each face under a small gilt dome
    const y = h + 0.2, z = -Math.min(3, d / 2); B.add(K.plaster, box(-2, 2, y, y + 5, z - 2, z + 2), box(-1.4, 1.4, y + 5, y + 7.4, z - 1.4, z + 1.4)); B.add(K.stone, box(-2.25, 2.25, y + 4.9, y + 5.15, z - 2.25, z + 2.25), box(-1.6, 1.6, y + 7.3, y + 7.5, z - 1.6, z + 1.6));
    for (let i = 0; i < 4; i++) B.add(K.dial, new CylinderGeometry(1.35, 1.35, 0.1, 32).rotateX(Math.PI / 2).translate(0, y + 2.8, 2.06).rotateY(i * Math.PI / 2).translate(0, 0, z));
    B.add(K.gold, new SphereGeometry(1.45, 24, 12, 0, 7, 0, Math.PI / 2).scale(1, 1.2, 1).translate(0, y + 7.5, z), new ConeGeometry(0.12, 1.6, 8).translate(0, y + 9.9, z));
  }
  if (I.drum) { // the Naqqareh-khaneh: a two-storey tiled loggia open on all sides
    const y = h + 0.2, z = -4.5, X = 5, Z = 3.6; for (let f = 0; f < 2; f++) { const yy = y + f * 3.7; B.add(K.stone, box(-X, X, yy + 3.2, yy + 3.7, z - Z, z + Z)); B.add(K.turquoise, box(-X - 0.1, X + 0.1, yy + 3.3, yy + 3.6, z - Z - 0.1, z + Z + 0.1)); for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) B.add(K.plaster, box(-X + i * 2.5 - 0.18 * (i ? 1 : 0), -X + i * 2.5 + 0.18 * (i < 4 ? 1 : 0) + (i ? 0 : 0.18), yy, yy + 3.2, z + s * Z - 0.18, z + s * Z + 0.18)); }
    B.add(K.turquoise, new ConeGeometry(1, 1.9, 4, 1).rotateY(Math.PI / 4).scale(X * 1.45, 1, Z * 1.45).translate(0, y + 8.3, z));
  }
  G.add(...B.mesh('iwan').children);
  const hb = bins(); hb.add(hm, hood); // the hood keeps its baked shade
  const { Mesh } = K.three; const hmesh = new Mesh(hood, hm); hmesh.receiveShadow = true; G.add(hmesh);
  if (look === 'pale') G.add(roofLamps(K, [-1, 1].map((s) => [s * (w / 2 - 0.9), h + 0.25, F - 0.3])));
  if (I.towers) for (const s of [-1, 1]) { const t = minaretInto(K, { r: w > 20 ? 3.4 : 1.5, foot: 0, top: I.towers, look: w > 20 ? 'razavi' : 'brick', }); t.position.set(s * (w / 2 + (w > 20 ? 7.2 : 1.7)), 0, w > 20 ? -8 : -2.2); G.add(t); }
  G.userData = {}; return G;
}
export function build(ctx) { return iwan(ctx, { w: 14, h: 18, d: 10, open: true, look: 'tile' }); }
