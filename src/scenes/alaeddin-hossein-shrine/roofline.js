// What stands and hangs over the roofs: the greeting in red letters on its white frame along the front's edge (lit by
// night; the text is read letter by letter from photos c2015-minaret and c2017-1), the lines of small lamps from the
// balconies to the dome's top and, before the dome, from one minaret to the other, those over the court, the floodlights, a few air ducts.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Line, LineBasicMaterial, LineSegments, Mesh, Object3D, PlaneGeometry, SphereGeometry, Sprite } from 'three';
import { FRONT, MINARET, ROOF } from './plan.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { GREET } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/roofline', name: { fa: 'نوشتهٔ سلام و چراغ‌های آویز', en: 'The greeting in letters, the strings of lamps' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 28, d: 24, h: 18 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#over-the-roof', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 20000 },
};
export function build(ctx) {
  const { M, phone } = shared(ctx), G = new Group(), B = new Bag('roof-things'), z = 11.4; G.name = 'roofline';
  const w = 15.1, h = w * GREET.h / GREET.w, yl = 13.98, letters = new Mesh(new PlaneGeometry(w, h).translate(0, yl, z), M.neon); letters.name = 'greeting'; G.add(letters); const halo = new Mesh(new PlaneGeometry(w, h).translate(0, yl, z + 0.06), M.halo); halo.name = 'greeting-glow'; halo.userData.noCollide = true; const tip = new Sprite(M.tipGlow); tip.position.set(0.2, 33.85, 0.1); tip.scale.setScalar(2.2); tip.userData.noCollide = true; G.add(halo, tip);
  // thin pale posts in pairs and one thin rail behind the letters (c2015-minaret, bl07, c2017-1)
  B.add(M.steel, box(-w / 2, w / 2, yl - 0.32, yl - 0.295, z - 0.05, z - 0.025)); for (const x of [-7.2, -6.9, -3.6, -0.1, 3.8, 5.0, 7.0, 7.3]) { B.add(M.steel, box(x - 0.02, x + 0.02, 11.5, yl + 0.1, z - 0.06, z - 0.02)); if (Math.abs(x) > 3) B.add(M.steel, new CylinderGeometry(0.016, 0.016, 2.2, 5).rotateX(-0.5).translate(x, 12.95, z - 0.58)); }
  // floodlights on the eave and by the minarets
  for (const x of [-9.0, -8.35, 8.5, 9.1]) { B.add(M.dark, box(x - 0.2, x + 0.2, 11.98, 12.26, 11.7, 11.92)); B.add(M.dark, box(x - 0.03, x + 0.03, 11.6, 12.0, 11.75, 11.82)); }
  for (const [x0, x1, z0, z1, h] of [[-9.5, -7.4, -4, -1.5, 1.2], [8, 10.4, -5.5, -3.2, 1.3], [-12.5, -11.3, 2, 6, 0.6]]) B.add(M.concrete, box(x0, x1, ROOF, ROOF + h, z0, z1));
  G.add(B.group());
  // the strings: hanging lines with a lamp every 45 cm
  const P = [], L = [], Q = MINARET, B2 = new Bag('string-poles'), string = (a, b, sag, gap = 0.45) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) { L.push(...at(i / n), ...at((i + 1) / n)); if (i) P.push(at(i / n)); } };
  for (const s of [-1, 1]) string([s * (Q.x - 1.4), 22.9, Q.z - 0.8], [s * 0.8, 30.9, 0.4], 2.4);
  // three run on from minaret to minaret, before the dome, and hang lowest at its foot (c2015-dome, bl02)
  for (const [y, z1, sag] of [[22.9, -0.8, 3.5], [22.7, -0.5, 4.5], [22.5, -0.3, 5.1]]) string([-(Q.x - 1.4), y, Q.z + z1], [Q.x - 1.4, y, Q.z + z1], sag);
  // and over the court, from the front's eave to poles along the fence (mh-01, mh-05, mh-16, bl09; by night bl02, nd15): their number by
  // mh-05, their south ends D. Small bulbs close together: on bl08 the strings run from the eave across the written band and down over the court
  const nDome = P.length, N = phone ? 8 : 12; for (let i = 0; i < N; i++) { const f = (i + 0.5) / N * 2 - 1; string([f * 12.8, 11.62, 13.2], [f < 0 ? f * 13.6 - 1.5 : f * 8.6 + 0.6, 4.9, 33.4], 1.15 + 0.35 * Math.sin(i * 2.3), phone ? 0.7 : 0.45); }
  for (const x of [-15, -4.1, 8.7]) B2.add(M.iron, new CylinderGeometry(0.035, 0.045, 4.95, 8).translate(x, 2.47, 33.45)); L.push(-15, 4.9, 33.4, -4.1, 4.88, 33.4, -4.1, 4.88, 33.4, 8.7, 4.9, 33.4); G.add(B2.group());
  const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(L, 3)); const wire = new LineSegments(lg, new LineBasicMaterial({ color: '#4c4c4a', transparent: true, opacity: 0.6 })); wire.userData.noCollide = true; G.add(wire);
  const im = new InstancedMesh(new SphereGeometry(0.045, 8, 6).scale(1, 1.3, 1), M.bulb, nDome), o = new Object3D(); P.slice(0, nDome).forEach((p, i) => { o.position.set(p[0], p[1] - 0.085, p[2]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.userData.noCollide = true; G.add(im);
  { const q = P.slice(nDome), c = new InstancedMesh(new SphereGeometry(0.021, 5, 4), M.bulbC, q.length); q.forEach((p, i) => { o.scale.set(1, 1.35, 1); o.position.set(p[0], p[1] - 0.05, p[2]); o.updateMatrix(); c.setMatrixAt(i, o.matrix); }); c.name = 'court-bulbs'; c.userData.noCollide = true; G.add(c); }
  const caps = new InstancedMesh(new CylinderGeometry(0.018, 0.022, 0.06, 5), M.soffit, P.length); o.scale.setScalar(1); P.forEach((p, i) => { o.scale.setScalar(i < nDome ? 1 : 0.6); o.position.set(p[0], p[1] - (i < nDome ? 0.015 : 0.01), p[2]); o.updateMatrix(); caps.setMatrixAt(i, o.matrix); }); caps.name = 'bulb-sockets'; caps.userData.noCollide = true; G.add(caps);
  void Line; void FRONT; return G;
}
