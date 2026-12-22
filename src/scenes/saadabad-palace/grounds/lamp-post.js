// The ornate cast-iron lamp posts by the White Palace and the main drive: a scrolled foot on a square plinth, a moulded
// collar, a tapering shaft with a winding of small gilt leaves, a ring of leaves under a hat, a milk-glass bowl hanging
// between two arms (white-palace-131, 167; lamps-furniture-001 ff). ~4 m (a child beside one in 131; 166 against the front).
// Places: 167 and 166 by their solved cameras; the rest along the drive as spaced in the photos.
import { InstancedMesh, Matrix4, Sprite, SpriteMaterial, AdditiveBlending, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import { Soup } from '../white-palace/geo.js';
import { materials, U } from '../white-palace/stone.js';
import { placed } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';
import { softGlow } from '../white-palace/lanterns.js';

export const meta = {
  id: 'saadabad-palace/lamp-post', name: { fa: 'چراغ پایه‌دار چدنی', en: 'Cast-iron lamp post' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.72, d: 0.72, h: 4.05 },
  sources: ['places/saadabad-palace/refs/white-palace (131, 166, 167)', 'places/saadabad-palace/refs/lamps-furniture'], budget: { tris: 3600 },
};
export const LAMPS = [[46.8, 8.6], [46.5, -21], [43, 29], [-2.4, 46.5], [-13.7, 45.6], [15.6, 46]];   // building frame
export function lampSoups() {
  const I = new Soup(), G = new Soup(), Au = new Soup(), s = 20;
  I.box(-0.27, 0, -0.27, 0.27, 0.12, 0.27, 'y'); I.lathe(0, 0, [[0.24, 0.12], [0.25, 0.2], [0.2, 0.26], [0.235, 0.36], [0.215, 0.5], [0.15, 0.58], [0.11, 0.62], [0.14, 0.66], [0.14, 0.7], [0.105, 0.74], [0.135, 0.85], [0.135, 0.95], [0.1, 1.02], [0.12, 1.06], [0.12, 1.1], [0.082, 1.16], [0.058, 2.78], [0.09, 2.81], [0.09, 2.85], [0.05, 2.88], [0.035, 2.95]], s);
  for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * 6.2832, f = (u, v, d) => [Math.cos(a) * u - Math.sin(a) * d, v, Math.sin(a) * u + Math.cos(a) * d], P = Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [0.2 + 0.09 * Math.sin(t * 3.14) + 0.02 * Math.cos(t * 9), 0.13 + 0.47 * t]; }); I.wire(f, P, 0.075, -0.05, 0.05); I.wire(f, Array.from({ length: 11 }, (_, k) => { const q = (k / 10) * 5; return [0.3 + 0.05 * Math.cos(q) * (1 - k / 14), 0.2 + 0.055 * Math.sin(q) * (1 - k / 14)]; }), 0.035, -0.035, 0.035); }
  // the arms round the bowl, the hat with its crown of leaves, the finial
  for (const k of [-1, 1]) I.wire((u, v, d) => [k * u, v, d], Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [0.03 + 0.25 * Math.sin(Math.min(1, t * 1.35) * 1.571) + 0.015 * Math.sin(t * 14), 2.9 + 0.56 * t]; }), 0.035, -0.012, 0.012);
  I.lathe(0, 0, [[0.27, 3.42], [0.335, 3.45], [0.33, 3.49], [0.24, 3.55], [0.13, 3.6], [0.09, 3.64], [0.12, 3.7], [0.12, 3.76], [0.06, 3.84], [0.075, 3.88], [0.03, 3.96], [0.0, 4.05]], s); I.lathe(0, 0, [[0.0, 3.43], [0.27, 3.42]], s);
  for (const [n, R, y, h] of [[16, 0.3, 3.5, 0.09], [9, 0.11, 3.72, 0.1]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, f = (u, v, d) => [Math.cos(a) * (R + d) - Math.sin(a) * u, v, Math.sin(a) * (R + d) + Math.cos(a) * u], w = (R * 2.6) / n; I.wire(f, [[-w * 0.5, y], [-w * 0.2, y + h * 0.7], [0, y + h], [w * 0.2, y + h * 0.7], [w * 0.5, y]], 0.022, -0.008, 0.008); }
  G.lathe(0, 0, [[0.0, 3.0], [0.07, 3.01], [0.135, 3.05], [0.175, 3.12], [0.19, 3.22], [0.195, 3.42]], s);
  for (let i = 0; i < 9; i++) { const y = 1.3 + i * 0.165, a = i * 1.15, r = 0.082 - (y - 1.16) * 0.0148, f = (u, v, d) => { const t = a + u / r; return [Math.cos(t) * (r + d), v, Math.sin(t) * (r + d)]; }; Au.wire(f, [[-0.045, y - 0.03], [0, y], [0.05, y + 0.045]], 0.028, 0, 0.014); }
  return { I, G, Au };
}
export function build(ctx) {
  const M = materials(), g = placed('lamp-post'), S = lampSoups(), at = ctx?.standalone ? [[0, 0, 0]] : LAMPS.map(([x, z]) => [x, localLevel(x, z), z]), m = new Matrix4();
  for (const [k, mat] of [['I', M.iron], ['G', M.lamp], ['Au', M.gilt]]) { const q = new InstancedMesh(S[k].geometry(), mat, at.length); at.forEach((p, i) => { m.makeRotationY(i * 0.9 + 1.2); m.setPosition(...p); q.setMatrixAt(i, m); }); q.castShadow = true; q.name = `lamp-${k}`; q.computeBoundingSphere(); g.add(q); }
  const mat = new SpriteMaterial({ map: softGlow(), color: 0xffd9a0, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }), sp = at.map(([x, y, z]) => { const s = new Sprite(mat); s.position.set(x, y + 3.2, z); s.scale.setScalar(2.0); s.visible = false; g.add(s); return s; });
  // the pool of light each throws on the paving
  const pm = new MeshBasicMaterial({ map: softGlow(), color: 0xd8a868, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), pg = new PlaneGeometry(13, 13).rotateX(-Math.PI / 2);
  for (const [x, y, z] of at) { const p = new Mesh(pg, pm); p.position.set(x, y + 0.045, z); p.userData.noCollide = true; p.visible = false; g.add(p); sp.push(p); }
  g.userData.applyColors = () => { const n = U.uNight.value; mat.opacity = 0.6 * n; pm.opacity = 0.2 * n; for (const s of sp) s.visible = n > 0.02; }; g.userData.solids = [g]; return g;
}
