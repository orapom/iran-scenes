// The river's bed and banks at the gorge's mouth, between the city's reach (bank/plants.js, up to x 540) and the gorge's own growth (from x 640):
// cobbles and boulders on the gravel, reeds at the water's edge, willow and tamarisk behind them (f156, f138; the satellite picture's dark fringe E of
// the road bridge, bare gravel W of it).
import { Color, Group, MeshStandardMaterial, Object3D } from 'three';
import { groundY, fbm } from '../site.js';
import { rockGeo, swayMat, tuftGeometry } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { scatter } from '../palace/scatter.js';
import { done } from '../gorge/impostor.js';
import { THREAD, mix, nearest } from '../gorge/plan.js';
import { groveSteps, willowGeo } from '../gorge/willow.js';
import { ROADB, taken } from './plan.js';

export const meta = {
  id: 'bishapur/mouth-bank', name: { fa: 'سنگ، نی و گز کنار رود در دهانهٔ تنگ', en: 'Stones, reeds and tamarisk by the river at the gorge\'s mouth' }, kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 110, d: 100, h: 5 }, sources: ['f156', 'f138', 'sat-road-bridge'], budget: { tris: 220000 },
};
export async function mouthBank({ whole }, pause) {
  const G = new Group(), r = mulberry(4242), o = new Object3D(), c = new Color(), P = THREAD.filter((p) => p[0] > 495 && p[0] < 735), parts = [], groves = []; G.name = 'mouth-bank';
  const [ax, az] = ROADB.a, [bx, bz] = ROADB.b, l = Math.hypot(bx - ax, bz - az), under = (x, z) => !whole && Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l < 7;
  // a place e metres from the water's middle, on either side; W: how far the gravel reaches there
  const spot = () => { const i = Math.floor(r() * (P.length - 1)), t = r(), a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = r() < 0.5 ? -1 : 1, W = mix(a[s > 0 ? 2 : 3], b[s > 0 ? 2 : 3], t); return (e) => { const d = s * e(W), x = mix(a[0], b[0], t) + (b[1] - a[1]) / L * d, z = mix(a[1], b[1], t) - (b[0] - a[0]) / L * d; return x > 541 && x < 660 && !taken(x, z, whole, 0.3) ? [x, z, Math.abs(nearest(THREAD, x, z).d), W] : null; }; };
  const stones = [], grit = [], reeds = [], tam = [], will = [];
  for (let i = 0; i < 9000 && stones.length < 2600; i++) { const p = spot()((W) => 2 + r() * (W + 3)); if (!p || fbm(p[0] * 0.09, p[1] * 0.09 + 7, 2) < 0.36 + 0.2 * r()) continue; const s = 0.05 + Math.pow(r(), 3.4) * 0.42; stones.push([p[0], groundY(p[0], p[1]) + s * 0.12, p[1], s]); }
  for (let i = 0; i < 30000 && grit.length < 11000; i++) { const p = spot()((W) => 3 + r() * (W + 2)); if (p) grit.push([p[0], groundY(p[0], p[1]), p[1], 0.025 + Math.pow(r(), 2.4) * 0.085]); } await pause();
  for (let i = 0; i < 30000 && reeds.length < 5200; i++) { const p = spot()((W) => (r() < 0.6 ? 6.6 + r() * r() * 5 : W - 3 + r() * 10)); if (!p || p[2] < 6.2 || fbm(p[0] * 0.05 + 3, p[1] * 0.05, 2) + (r() - 0.5) * 0.12 + (p[0] < 590 ? -0.05 : 0.02) < 0.47) continue; reeds.push([p[0], groundY(p[0], p[1]), p[1], 0.65 + r() * 0.8, r()]); }
  for (let i = 0; i < 3000 && tam.length < 130; i++) { const p = spot()((W) => (r() < 0.35 ? 8 + r() * W * 0.7 : W + r() * 9)); if (!p || p[2] < 7.5 || under(p[0], p[1]) || fbm(p[0] * 0.035 + 8, p[1] * 0.035, 2) + (p[0] > 612 ? 0.08 : -0.03) < 0.48) continue; const b = r(); tam.push([p[0], p[1], 0.5 + b * 1.1, 1 + b * 2]); }
  for (let i = 0; i < 800 && will.length < 16; i++) { const p = spot()((W) => W + 3 + r() * 9); if (!p || under(p[0], p[1]) || (!whole && p[0] < 606) || will.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 5)) continue; const b = r(); will.push([p[0], p[1], 1.4 + b * 1.2, 3.4 + b * 3]); } await pause();
  const grow = async (L, tone, opt, sink) => { if (!L.length) return; const g = groveSteps(L.map(([x, z, w, h]) => { const b = 0.8 + r() * 0.4; return [x, groundY(x, z) - sink, z, w, h, ...tone().map((v) => v * b)]; }), opt); for (;;) { const q = g.next(); if (q.done) { groves.push(q.value); G.add(q.value); break; } await pause(); } };
  await grow(tam, () => (r() < 0.5 ? [0.26, 0.26, 0.16] : [0.235, 0.265, 0.165]), { seed: 179, cell: 30, range: 26, stretch: 0.75, make: (k) => willowGeo(k, { kind: 2, size: 0.13, twigs: 260, per: 9, stems: 9, low: 1 }), name: 'mouth-tamarisk' }, 0.12);
  await grow(will, () => [0.27, 0.32, 0.17], { seed: 191, cell: 40, range: 32, stretch: 0.6, make: (k) => willowGeo(k, { size: 0.07, twigs: 420, per: 12 }), name: 'mouth-willow' }, 0.1); done();
  const pebble = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }), rock = (y0, t) => ([x, y, z, s], i, m) => { o.position.set(x, y + s * y0, z); o.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o.scale.set(s * (1 + r() * 0.5), s * 0.75, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...t).multiplyScalar(0.55 + r() * 0.6)); };
  parts.push(scatter(stones, rockGeo(r, 1), pebble, rock(0, [1.12, 1.05, 0.92]), { cell: 24, range: 110, name: 'mouth-cobbles', shadow: true })); await pause(); parts.push(scatter(grit, rockGeo(r, 0), pebble, rock(0.2, [0.92, 0.87, 0.79]), { cell: 10, range: 20, name: 'mouth-gravel' })); await pause();
  parts.push(scatter(reeds, tuftGeometry(r, 22, 0.55, 1.15, 0.011, 0.2), swayMat(), ([x, y, z, s, k], i, m) => { o.position.set(x, y - 0.04, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s, s * (0.8 + r() * 0.5), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...(k < 0.55 ? [0.4, 0.48, 0.2] : k < 0.85 ? [0.62, 0.58, 0.3] : [0.95, 0.78, 0.42])).multiplyScalar(0.7 + r() * 0.5)); }, { cell: 16, range: 95, name: 'mouth-reeds' }));
  for (const p of parts) G.add(p); G.userData.near = (cam) => { for (const p of parts) p.userData.near(cam); for (const g of groves) g.userData.near(cam); }; return G;
}
export function build() { const G = new Group(); mouthBank({ whole: false }, () => Promise.resolve()).then((g) => { g.position.set(-600, -4, 455); G.add(g); g.userData.near({ position: { x: 600, y: 6, z: -455 } }); }); return G; }
