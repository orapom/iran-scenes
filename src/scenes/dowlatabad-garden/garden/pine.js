// The old Eldar pines (Pinus eldarica) of the garden: bare, kinked, reddish-grey trunks 18-25 m tall, forking high up
// into limbs that carry a broad crown of rounded, dense lobes with sky between them (w01, c36, c37). The two that frame
// the view and the tall rows either side of the long pool (c07, w10).
import { Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { newBag, drawPlants } from '../trees.js';

export const meta = {
  id: 'dowlatabad-garden/pine', name: { fa: 'کاج تهران (کاج الدار)', en: 'Eldar pine' }, kind: 'tree', place: 'dowlatabad-garden', made: 'code',
  size: { w: 11, d: 11, h: 22 }, sources: ['refs w01, c36, c37, c07, w10'], budget: { tris: 5000 },
};
// t: { x, z, h, lean: [x, z] a metre up, crown: its share of the height, rx: radius, dir: which way the crown leans (rad), lobes, lod }
export function grow(B, t, r, sun) {
  const R = (a, b) => a + r() * (b - a), h = t.h, wind = [0, h, r() * 6.28], q = t.lod || 1, tint = [0.33 + R(-0.05, 0.05), 0.38 + R(-0.04, 0.04), 0.17];
  const bark = [0.72 * R(0.9, 1.1), 0.52, 0.42], tr = h * 0.0135 * (t.girth || 1), segs = 7, lx = t.lean ? t.lean[0] : R(-0.06, 0.06), lz = t.lean ? t.lean[1] : R(-0.05, 0.05), P = [new Vector3(t.x, -0.3, t.z)];
  let ox = 0, oz = 0; const cr = t.crown || 0.5, rx = t.rx || h * 0.24, top = 1 - cr * 0.42;
  for (let k = 1; k <= segs; k++) { const f = k / segs; ox += R(-0.32, 0.32); oz += R(-0.2, 0.2); P.push(new Vector3(t.x + lx * h * f + ox * f, h * top * f, t.z + lz * h * f + oz * f)); }
  for (let k = 0; k < segs; k++) B.wood.push({ a: P[k], b: P[k + 1].clone().lerp(P[k], -0.03), r0: tr * (1 - 0.55 * k / segs), wind, col: bark });
  const along = (f) => { const k = Math.min(segs - 1, Math.floor(f * segs)); return P[k].clone().lerp(P[k + 1], f * segs - k); };
  const n = Math.round((t.lobes || 15) * (q < 1 ? 0.75 : 1)), d = new Vector3(), dir = t.dir ?? r() * 6.28, off = t.off || 0, L = [];
  for (let i = 0; i < n; i++) {   // lobes on a broad dome, wide at two thirds, round-topped, a few hanging lower
    const v = (i + 0.5) / n, a = i * 2.4 + R(-0.4, 0.4), rad = rx * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.abs(v - 0.38) / 0.66, 2))) * R(0.4, 1.1);
    const c = new Vector3(P[segs].x + Math.cos(a) * rad + Math.cos(dir) * off * rx, h * (1 - cr) + h * cr * (0.08 + 0.84 * v) + R(-0.4, 0.4), P[segs].z + Math.sin(a) * rad + Math.sin(dir) * off * rx); L.push({ c, s: rx * R(0.2, 0.42) * (1 - 0.2 * v) });
  }
  for (const { c, s } of L) {
    const st = along(Math.min(0.99, Math.max(0.52, (c.y - Math.hypot(c.x - t.x, c.z - t.z) * 0.55) / (h * top)))), m = st.clone().lerp(c, 0.55).add(new Vector3(R(-0.3, 0.3), -0.35, R(-0.3, 0.3)));
    B.wood.push({ a: st, b: m, r0: tr * 0.36, wind, col: bark }, { a: m, b: c, r0: tr * 0.22, wind, col: bark });
    const N = Math.round((14 + s * s * 10) * q);
    for (let k = 0; k < N; k++) {
      const u = R(-0.75, 1), a = r() * 6.28, w = Math.sqrt(1 - u * u), e = R(0.72, 1); d.set(Math.cos(a) * w, u, Math.sin(a) * w);
      const p = new Vector3(c.x + d.x * s * e, c.y + d.y * s * 0.5 * e, c.z + d.z * s * e), k2 = (0.5 + 0.5 * (u * 0.5 + 0.5)) * (0.6 + 0.5 * Math.max(0, d.dot(sun))) * R(0.8, 1.2);
      B.leaves.push({ p, s: R(0.8, 1.35) * (q < 1 ? 1.45 : 1), a: r() * 6.28, c: tint.map((x) => x * k2), center: new Vector3(c.x, c.y - s * 0.2, c.z), wind: [...wind, r()], needle: true });
    }
  }
}
export function build(ctx) { const B = newBag(); grow(B, { x: 0, z: 0, h: 22 }, rng(5), new Vector3(0.75, 0.6, 0.25)); return drawPlants(ctx, B); }
