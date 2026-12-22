// The plaza's lamps: tall grey masts with four flat floodlights (p02, p24, p39), and the low globes on the garden fence (p39, p45). Their glow at night is
// additive points; no real lights. The number signs are plain plates.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, LineSegments, Matrix4, Points, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './mats.js';
import { HALLS, ROWS, RY, line, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/lamp', name: { fa: 'تیرهای چراغ', en: 'Lamp posts' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 2, d: 2, h: 13.4 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 30000 },
};

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), X = new Matrix4(), H = ROWS.mastH, h = ROWS.globeH, { u0, u1 } = HALLS[0]; g.name = 'lamps';
  const masts = [1, -1].flatMap((s) => line(u0, u1, ROWS.masts).map((u) => uv(u, s * ROWS.mast))), globes = [1, -1].flatMap((s) => line(u0, u1, ROWS.globeEvery).map((u) => uv(u, s * ROWS.globe)));
  const inst = (geo, mat, list, name, shadow = true) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([x, z], i) => m.setMatrixAt(i, X.makeTranslation(x, 0, z))); m.name = name; m.castShadow = shadow; m.userData.noCollide = true; g.add(m); };
  // the head: a flat six-sided ring with two lamps lying on it and two standing up, all lighting the plaza (p02)
  const pan = (w, t, l, k, up) => new BoxGeometry(w, t, l).translate(0, 0, l / 2).rotateX(up ? -1.05 : 0.12).translate(k * 0.21, up ? 0.06 : 0, up ? -0.35 : 0.12), ring = new TorusGeometry(0.5, 0.035, 4, 6).rotateX(Math.PI / 2).scale(1.3, 1, 1);
  const heads = (w, t, l) => mergeGeometries([1, -1].flatMap((k) => [pan(w, t, l, k, true), pan(w, t, l, k * 1.6, false)])).rotateY(0.25).translate(0, H, 0);
  inst(mergeGeometries([new CylinderGeometry(0.07, 0.13, H, 12).translate(0, H / 2, 0), new CylinderGeometry(0.2, 0.24, 0.35, 12).translate(0, 0.17, 0), ring.rotateY(0.25).translate(0, H - 0.05, 0), new BoxGeometry(1.2, 0.04, 0.04).rotateY(0.25).translate(0, H - 0.05, 0), heads(0.34, 0.07, 0.95), new BoxGeometry(0.16, 0.24, 0.12).translate(0, 4.6, 0.12)]), M.post, masts, 'masts');
  inst(heads(0.29, 0.02, 0.85).translate(0, -0.05, 0.02), M.mastLamp, masts, 'mast-lights', false);
  const turn = (geo) => geo.rotateY(Math.PI / 2 + RY); inst(turn(new BoxGeometry(0.98, 0.5, 0.02).translate(-0.17, 6.4, 0.09)), M.canopy, masts, 'sign-rims', false); inst(turn(new BoxGeometry(0.5, 0.44, 0.05).translate(-0.4, 6.4, 0.09)), M.signGreen, masts, 'signs-a', false); inst(turn(new BoxGeometry(0.42, 0.44, 0.05).translate(0.06, 6.4, 0.09)), M.signBlue, masts, 'signs-b', false);
  inst(new CylinderGeometry(0.035, 0.05, h, 8).translate(0, h / 2, 0), M.iron, globes, 'globe-posts', false);
  inst(new SphereGeometry(0.17, 14, 10).translate(0, h + 0.12, 0), M.lamp, globes, 'globes', false);
  const pts = (list, y, mat, name) => { const p = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(list.flatMap(([x, z]) => [x, y, z]), 3)), mat); p.name = name; p.userData.noCollide = true; g.add(p); };
  pts(masts, H + 0.1, M.halo, 'mast-halos'); pts(masts, H - 1, M.haze, 'mast-haze'); pts(globes, h + 0.12, M.haloWarm, 'globe-halos'); pts(PALM_GLOW(), 6.5, M.haloGreen, 'palm-glow');
  // lace of small lamps hanging along each row from mast to mast (p02); the strings across the plaza of p06 are festive and left out
  const W = [], B = [], U = line(u0, u1, ROWS.masts), pt = (a, b, sag, y, t) => { const u = a[0] + (b[0] - a[0]) * t, d = a[1] + (b[1] - a[1]) * t, [x, z] = uv(u, d); return [x, y - sag * 4 * t * (1 - t), z]; };
  const wire = (a, b, sag, y, n, bulbs) => { for (let i = 0; i < n; i++) W.push(...pt(a, b, sag, y, i / n), ...pt(a, b, sag, y, (i + 1) / n)); for (let i = 1; i < bulbs; i++) B.push(...pt(a, b, sag, y - 0.12, i / bulbs)); };
  U.forEach((u, i) => { if (i) for (const s of [1, -1]) { wire([U[i - 1], s * ROWS.mast], [u, s * ROWS.mast], 2.6, H - 0.9, 16, 40);
    for (let k = 1; k < 40; k++) { const [x, y, z] = pt([U[i - 1], s * ROWS.mast], [u, s * ROWS.mast], 2.6, H - 0.9, k / 40), n = 3 + (k * 7) % 5; W.push(x, y, z, x, y - 0.36 * n, z); for (let j = 1; j <= n; j++) B.push(x, y - 0.36 * j, z); } } });
  const wires = new LineSegments(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(W, 3)), M.wire); wires.name = 'wires'; wires.userData.noCollide = true; g.add(wires);
  const bulbs = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(B, 3)), M.bulb); bulbs.name = 'bulbs'; bulbs.userData.noCollide = true; g.add(bulbs);
  g.userData.posts = masts.map(([x, z]) => [x, z, 0.28]); return g;
}
// soft green air round the floodlit palms and ribs
const PALM_GLOW = () => [1, -1].flatMap((s) => line(HALLS[0].u0, HALLS[0].u1, 12).map((u) => uv(u, s * 21)));
