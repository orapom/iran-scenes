// The small motorcycle every lane has one of (koj-3, com-kazerunhistoricalbazaar): 125 cc, saddle cloth and side bags.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/motorbike', name: { fa: 'موتورسیکلت', en: 'Motorcycle' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.8, d: 1.95, h: 1.1 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 5000 },
};
export function draw(B, x, z, yaw, { sky = 0.85, lamp = 0.4, col = [0.03, 0.12, 0.3], stand = true } = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, d) => [x + a * c + d * s, y, z - a * s + d * c], p = B.of('paint'), m = B.of('metal'), L = { sky, lamp }, BL = [0.018, 0.018, 0.02], CH = [0.7, 0.7, 0.7];
  const wheel = (d) => {   // tyre, rim, spokes, hub
    const R = 0.29; p.sheet(28, 8, (u, v) => { const a = u * 6.2832, b = v * 6.2832, k = R - 0.045 + Math.cos(b) * 0.045; return { p: P(Math.sin(b) * 0.042, R + Math.sin(a) * k, d + Math.cos(a) * k), uv: [u, v], ...L }; }, { col: BL });
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832, k = R - 0.085; m.bar(P(0, R + Math.sin(a) * k, d + Math.cos(a) * k), P(0, R + Math.sin(b) * k, d + Math.cos(b) * k), 0.03, { col: CH, ...L }); if (i % 2) m.bar(P(0.03, R, d), P(0, R + Math.sin(a) * k, d + Math.cos(a) * k), 0.005, { col: CH, ...L }); }
    m.bar(P(-0.07, R, d), P(0.07, R, d), 0.09, { col: [0.5, 0.5, 0.5], ...L });
  };
  wheel(0.64); wheel(-0.62);
  const bar = (a, b, t, col2, k = p) => k.bar(P(...a), P(...b), t, { col: col2, ...L });
  for (const e of [-0.08, 0.08]) { bar([e, 0.29, 0.64], [e, 0.86, 0.4], 0.035, CH, m); bar([e, 0.29, -0.62], [e, 0.38, -0.12], 0.035, BL); bar([e, 0.36, -0.55], [e, 0.7, -0.4], 0.045, CH, m); bar([e, 0.4, -0.1], [e, 0.7, 0.34], 0.03, BL); }
  bar([0, 0.82, 0.4], [0, 0.62, -0.05], 0.05, BL); bar([0, 0.72, 0.36], [0, 0.3, 0.2], 0.045, BL); bar([0, 0.62, 0.0], [0, 0.66, -0.7], 0.04, BL);
  const blob = (k, a, y, d, w, h, l, col2) => { const o = P(a, y, d); B.of(k).sheet(12, 8, (u, v) => { const q = -u * 6.2832, e = (v - 0.5) * Math.PI, f = Math.sign(Math.sin(e)) * Math.pow(Math.abs(Math.sin(e)), 0.8), g2 = Math.pow(Math.cos(e), 0.6), X = Math.cos(q) * g2 * w / 2, Z = Math.sin(q) * g2 * l / 2; return { p: [o[0] + X * c + Z * s, y + f * h / 2, o[2] - X * s + Z * c], uv: [u, v], ...L }; }, { col: col2 }); };
  blob('paint', 0, 0.78, 0.16, 0.27, 0.22, 0.5, col); blob('metal', 0, 0.42, 0.08, 0.26, 0.26, 0.3, [0.4, 0.4, 0.4]); blob('metal', 0, 0.58, 0.14, 0.17, 0.2, 0.17, [0.35, 0.35, 0.35]); blob('paint', 0, 0.78, -0.34, 0.27, 0.12, 0.72, BL);
  blob('paint', 0, 0.9, 0.5, 0.18, 0.18, 0.14, BL); blob('metal', 0, 0.9, 0.56, 0.15, 0.15, 0.06, [0.8, 0.8, 0.78]); blob('paint', 0, 0.59, 0.66, 0.11, 0.05, 0.42, col); blob('paint', 0, 0.62, -0.72, 0.15, 0.1, 0.4, col); blob('paint', 0, 0.69, -0.9, 0.1, 0.07, 0.05, [0.5, 0.02, 0.02]);
  bar([-0.34, 1.02, 0.28], [-0.1, 0.96, 0.4], 0.026, CH, m); bar([0.34, 1.02, 0.28], [0.1, 0.96, 0.4], 0.026, CH, m); bar([-0.1, 0.96, 0.4], [0.1, 0.96, 0.4], 0.03, CH, m); for (const e of [-1, 1]) { bar([e * 0.38, 1.02, 0.25], [e * 0.27, 1.02, 0.31], 0.035, BL); bar([e * 0.28, 1.03, 0.32], [e * 0.36, 1.18, 0.34], 0.01, CH, m); blob('metal', e * 0.37, 1.2, 0.34, 0.11, 0.08, 0.02, [0.6, 0.6, 0.6]); }
  bar([0.13, 0.3, 0.05], [0.14, 0.34, -0.85], 0.07, CH, m); if (stand) bar([-0.12, 0.28, 0.0], [-0.28, 0.02, 0.06], 0.02, BL);
  for (const e of [-1, 1]) B.of('cloth').sheet(4, 5, (u, v) => ({ p: P(e * (0.05 + Math.min(v * 2, 1) * 0.12 + Math.sin(v * 3) * 0.05), 0.86 - v * 0.42, -0.62 + u * 0.36), uv: [u * 0.36, v * 0.4], ...L }), { col: [0.42, 0.38, 0.32], flip: e > 0 });
  return true;
}
export function build(ctx) { const B = new Bufs(); draw(B, 0, 0, 0); return B.meshes(mats(ctx), new Group()); }
