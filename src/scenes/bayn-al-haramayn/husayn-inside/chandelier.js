// The crystal chandeliers of the court (ho04, ho08, ho98): a fir-tree of seven rings of hanging drops round a glowing heart, 2.6 m across and 3.3 m
// tall on a thin gilt stem. All sixty-odd are instances; near the eye rings of cut drops and candle bulbs are added.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, MeshBasicMaterial, Object3D, OctahedronGeometry, Points, PointsMaterial, RepeatWrapping, SRGBColorSpace, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glowTexture, rng } from '../../../tex.js';
import { sheet } from '../front-tiles.js';
import { H, lampSpots } from './plan.js';
import { make } from './mats.js';

export const meta = { id: 'bayn-al-haramayn/inside-chandelier', name: { fa: 'لوستر صحن', en: 'Court chandelier' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 2.6, d: 2.6, h: 6 }, sources: ['refs ho04, ho08, ho98, ho99'], budget: { tris: 110000, textures: 2 } };

// [radius, height of its rim over the lowest point, length of the drops]
const RINGS = [[0.42, 0.42, 0.42], [0.95, 0.62, 0.5], [1.28, 0.95, 0.52], [1.08, 1.4, 0.46], [0.82, 1.82, 0.42], [0.56, 2.24, 0.4], [0.32, 2.64, 0.38]], BASE = 5.5;
const drops = () => sheet(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 16; i++) { const X = i * 16 + 8, n = 5; for (let k = 0; k < n; k++) { const v = R(), Y = 8 + k * 25; x.fillStyle = v < 0.25 ? '#c9ab78' : v < 0.55 ? '#f3e4c4' : '#fffcf4'; x.beginPath(); if (k === n - 1) { x.moveTo(X, Y - 10); x.lineTo(X + 7, Y + 6); x.lineTo(X, Y + 19); x.lineTo(X - 7, Y + 6); } else x.ellipse(X, Y, 5.5, 11, 0, 0, 7); x.fill(); } } });
const mass = () => sheet(256, 256, (x) => { x.fillStyle = '#c9a469'; x.fillRect(0, 0, 256, 256); const R = rng(9); for (let i = 0; i < 900; i++) { const v = R(); x.fillStyle = v < 0.2 ? '#8d6a38' : v < 0.55 ? '#ecd3a0' : v < 0.85 ? '#fff2d4' : '#ffffff'; x.beginPath(); x.ellipse(R() * 256, R() * 256, 2.6 + v * 2, 6 + v * 3, 0, 0, 7); x.fill(); } });
const tree = () => { const L = RINGS.map(([r, y, h]) => { const g = new CylinderGeometry(r, r * 0.93, h, 26, 1, true).translate(0, y - h / 2 + 0.14, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * Math.max(2, Math.round(r * 5))); return g.toNonIndexed(); }); return mergeGeometries(L); };
const heart = () => new LatheGeometry([[0.02, 0.1], [0.3, 0.16], [0.82, 0.5], [1.16, 0.86], [0.98, 1.3], [0.72, 1.75], [0.48, 2.2], [0.26, 2.6], [0.1, 3.0], [0.03, 3.3]].map(([r, y]) => new Vector2(r, y)), 20);

// at: [u, v, foot over the floor, scale across, scale up]
export function* hang(ctx, at) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), F = new Color('#ffedd2'); g.name = 'inside-chandeliers';
  const t = new CanvasTexture(drops()); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 8;
  t.needsUpdate = true; const glass = new MeshBasicMaterial({ map: t, color: F.clone().multiplyScalar(1.12), alphaTest: 0.42, side: DoubleSide, toneMapped: false }), m0 = new CanvasTexture(mass()), core = new MeshBasicMaterial({ map: m0, color: '#fff0d8', toneMapped: false }), bulb = new MeshBasicMaterial({ color: '#fffdf4', toneMapped: false });
  m0.colorSpace = SRGBColorSpace; m0.wrapS = m0.wrapT = RepeatWrapping; m0.repeat.set(5, 3); m0.anisotropy = 8;
  const put = (geo, mat, list = at, name = '') => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([u, v, y, k, h = k], i) => { o.position.set(u, y, v); o.rotation.y = i * 1.7; o.scale.set(k, h, k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; g.add(m); return m; };
  put(tree(), glass, at, 'drops'); put(heart(), core, at, 'hearts'); put(mergeGeometries([new CylinderGeometry(0.022, 0.022, H.ceil - BASE - 3.2, 5).translate(0, (H.ceil - BASE + 3.2) / 2, 0), new CylinderGeometry(0.1, 0.16, 0.2, 10).translate(0, 3.3, 0), new CylinderGeometry(0.24, 0.12, 0.12, 12).translate(0, H.ceil - BASE - 0.06, 0)]), M.gold, at, 'stems'); yield;
  // the fine parts: moved to the nearest eight as the visitor walks
  const cut = [], lamps = []; for (const [r, y, h] of RINGS) { const n = Math.round(r * 22); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; cut.push(new OctahedronGeometry(0.035).scale(1, 2, 1).translate(Math.cos(a) * r * 1.03, y - h + 0.12, Math.sin(a) * r * 1.03)); if (i % 2 === 0) lamps.push(new CylinderGeometry(0.012, 0.026, 0.13, 5).translate(Math.cos(a) * r * 0.9, y + 0.22, Math.sin(a) * r * 0.9)); } }
  const fine = [put(mergeGeometries(cut), new MeshBasicMaterial({ color: '#fff4df', toneMapped: false }), at.slice(0, 6), 'cut-drops'), put(mergeGeometries(lamps), bulb, at.slice(0, 6), 'candles')]; yield;
  const P = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(at.flatMap(([u, v, y, k, h = k]) => [u, y + 1.4 * h, v]), 3)), halo = new Points(P, new PointsMaterial({ map: glowTexture(), color: '#ffdca6', size: 6.5, transparent: true, opacity: 0.2, depthWrite: false, blending: AdditiveBlending })); halo.name = 'halos'; g.add(halo);
  g.traverse((q) => { q.userData.noCollide = true; }); let last = null;
  g.userData.update = (u, v) => { if (last && Math.hypot(u - last[0], v - last[1]) < 1) return; last = [u, v]; const L = at.map((p, i) => [Math.hypot(p[0] - u, p[1] - v), i]).sort((a, b) => a[0] - b[0]).slice(0, 6); for (const m of fine) { L.forEach(([, i], k) => { o.position.set(at[i][0], at[i][2], at[i][1]); o.rotation.y = i * 1.7; o.scale.set(at[i][3], at[i][4] ?? at[i][3], at[i][3]); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } };
  return g;
}
export function* steps(ctx) { return yield* hang(ctx, lampSpots()); }
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
