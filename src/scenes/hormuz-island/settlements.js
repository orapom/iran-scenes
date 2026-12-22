// What people have built and what grows and lies on the ground, made only once a visitor leaves the opening view and comes
// near (a step a frame, so nothing stutters): the Portuguese castle with its church and cistern, the town, the harbour, the
// Majara domes, the red yard; plants and stones round the eye. Also what explore mode stands on and bumps into there.
import { Group, InstancedMesh, Object3D, Color, CylinderGeometry, SphereGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundAt, CHURCH, CISTERN, RAMP, inPoly, BOX } from './castle/site.js';
import { parts as castleParts, rooms } from './castle/castle.js';
import { stoneMaterial } from './castle/masonry.js';
import { lots, town } from './town/houses.js';
import { majara, inDome } from './town/majara.js';
import { harbour, quayAt } from './town/harbour.js';
import { yard } from './town/yard.js';
import { palm, plantMaterial } from './plants.js';
import { makeRoam } from './roam.js';
import { makePeople } from '../../lib/people.js';

export function settlements(ctx, K, paint, U, tex) {
  const group = new Group(); let R = null, night = 0, lastCol = null, roam = null, T = null; const crowds = [], ups = [];
  const need = () => { group.visible = true; if (!R) { R = rooms(U); group.add(R.church, R.cistern); group.updateMatrixWorld(true); if (lastCol) for (const k in R) R[k].userData.applyColors(lastCol, night); } return R; };
  const plots = () => T || (T = lots());
  const taken = (e, n) => (n > 5000 && (plots().hit(e, n, 1.5) || (e > BOX[0] - 5 && e < BOX[1] + 5 && n > BOX[2] - 5))) || inDome(e, n, 1) || (e > -8 && e < 112 && n > -8 && n < 34);
  const crowd = (o) => { const p = makePeople({ palette: 'beach', camera: ctx.camera, still: ctx.STILL, lod: { near: 10, far: 40 }, ground: (x, z) => groundAt(-z, -x) ?? K.land(x, z, undefined, 0.6), ...o }); crowds.push(p); if (lastCol) p.applyColors(lastCol, night); return p.group; };
  const poly = (L) => L.map(([e, n]) => [-n, -e]);
  // palms along the town's boulevards and by the castle pool; two minarets over the roofs
  const palms = () => { const P = []; for (let i = 0; i < 16; i++) P.push([-1470 + i * 6, 6655 - i * 13 + (i % 2) * 9]); for (let i = 0; i < 12; i++) P.push([-1108 + i * 7, 7262 + (i % 3) * 5 - i * 0.4]); for (let i = 0; i < 26; i++) P.push([-1250 + (i * 137) % 480, 6250 + (i * 211) % 820]);
    const Q = P.filter(([e, n]) => !plots().hit(e, n, 0.5) && (groundAt(e, n) === null)), m = new InstancedMesh(palm(5), plantMaterial(), Q.length), o = new Object3D(); Q.forEach(([e, n], i) => { o.position.set(-n, K.land(-n, -e), -e); o.rotation.y = i * 1.9; o.scale.setScalar(0.75 + (i * 7 % 5) * 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.computeBoundingSphere(); return m; };
  const minarets = () => { const g = mergeGeometries([new CylinderGeometry(1.15, 1.35, 15, 12).translate(0, 7, 0), new CylinderGeometry(1.75, 1.2, 0.9, 12).translate(0, 14.8, 0), new CylinderGeometry(0.75, 0.8, 3, 12).translate(0, 16.6, 0), new SphereGeometry(0.95, 14, 8).scale(1, 1.25, 1).translate(0, 18.5, 0)]), m = new InstancedMesh(g, new MeshStandardMaterial({ color: '#e0d3bb', roughness: 0.9 }), 2), o = new Object3D(); [[-941, 6962], [-1262, 6766]].forEach(([e, n], i) => { o.position.set(-n, K.land(-n, -e), -e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.computeBoundingSphere(); return m; };
  // e, n: the middle of each place; near: how close brings it out
  const SITES = [
    { e: 60, n: 10, near: 700, steps: () => [() => yard(K)] },
    { e: -1090, n: 7390, near: 2400, steps: () => [...castleParts(U), () => (need(), null), () => crowd({ count: 16, seed: 3, area: { poly: poly([[-1080, 7450], [-1064, 7380], [-1100, 7378], [-1122, 7440]]) } })] },
    { e: -1100, n: 6500, near: 3200, steps: () => [...town(K, plots(), U), palms, minarets, () => crowd({ count: 18, palette: 'city', seed: 8, area: { poly: poly([[-1062, 7180], [-1052, 7180], [-1130, 6600], [-1142, 6600]]) } })] },
    { e: -1850, n: 6560, near: 3000, steps: () => { const h = harbour(stoneMaterial(U, { bright: 0.8 })); ups.push(h.update); return h.steps; } },
    { e: -3605, n: 4140, near: 2600, steps: () => [() => majara(K, U)] },
  ];
  function update(eye, on, t, dt, camera) {
    if (!on) { group.visible = false; return false; }
    group.visible = true; let made = false;
    if (!roam) { roam = makeRoam(K, paint, U, tex, taken); group.add(roam.group); }
    const low = eye.y < K.demAt(eye.x, eye.z) + 260; roam.group.visible = low; if (low && roam.update(eye.x, eye.z)) made = true;
    for (const s of SITES) {
      const d = Math.hypot(-eye.z - s.e, -eye.x - s.n);
      if (d < s.near && !s.queue) { s.queue = s.steps(); s.g = new Group(); group.add(s.g); }
      if (s.queue?.length && !made) { const o = s.queue.shift()(); if (o) s.g.add(o); made = true; }
      if (s.g) s.g.visible = d < s.near * 1.6;
    }
    for (const u of ups) u(t); for (const c of crowds) if (c.group.visible) c.update(t, dt, camera);
    return made;
  }
  const quad = (R0, u0, u1, w0, w1) => [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => { const [e, n] = R0.at(u, w); return [-n, -e]; });
  const room = (id, F) => ({ id, ground: () => need()[id].userData.ground, solids: () => need()[id].userData.solids, bounds: quad(F, -F.stair + 0.2, F.L, -0.1, F.W + 0.1), cell: 0.1 });
  return {
    group, update, stats: () => roam?.stats(),
    height: (x, z) => groundAt(-z, -x) ?? quayAt(-z, -x),
    blocked: (x, z) => { const e = -z, n = -x; return (n > 5000 && n < 7260 && plots().hit(e, n)) || inDome(e, n) || !!roam?.blocked(x, z); },
    levels: [room('church', CHURCH), room('cistern', CISTERN)],
    applyColors(col, n) { night = n; lastCol = col; if (R) for (const k in R) R[k].userData.applyColors(col, n); for (const c of crowds) { c.group.visible = n < 0.5; c.applyColors(col, n); } },
  };
}
