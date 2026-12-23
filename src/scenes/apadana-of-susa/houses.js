// The mud-brick houses of the Royal City about 500 BC, each one different: rooms round a court, roofs at several heights with
// low parapets, an upper room, a stair, a reed awning, doors and slits, jars. All inferred: courtyard houses are what the
// deep excavation of the Royal City found for the centuries before and after (NOTES.md#city).
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { Mesh, Group } from 'three';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/houses', name: { fa: 'خانه‌های خشتی', en: 'Mud-brick houses' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 17, d: 17, h: 7 }, sources: ['NOTES.md#city'], budget: { tris: 130000 } };
/** one house into the builders { wall, wood }; x, z its middle, a its turn (its door looks along local +z), W x D its plot, H the main roof */
export function house({ wall, wood }, x, y, z, a, W, D, H, s) {
  const c = Math.cos(a), n = Math.sin(a), at = (u, h, v) => [x + u * c + v * n, y + h, z - u * n + v * c], r = (k) => hash(s, k, 611), t = r(1), lime = r(21) > 0.8 ? 0.12 : 0, tone = [0.84 + t * 0.22 + lime, 0.84 + t * 0.21 + r(2) * 0.04 + lime * 1.2, 0.83 + t * 0.2 + r(2) * 0.06 + lime * 1.5];
  const Q = (g, p, q, m, w) => g.quad(at(...p), at(...q), at(...m), at(...w));
  const box = (g, u0, h0, v0, u1, h1, v1, top = true) => { Q(g, [u0, h0, v1], [u1, h0, v1], [u1, h1, v1], [u0, h1, v1]); Q(g, [u1, h0, v0], [u0, h0, v0], [u0, h1, v0], [u1, h1, v0]); Q(g, [u1, h0, v1], [u1, h0, v0], [u1, h1, v0], [u1, h1, v1]); Q(g, [u0, h0, v0], [u0, h0, v1], [u0, h1, v1], [u0, h1, v0]); if (top) Q(g, [u0, h1, v1], [u1, h1, v1], [u1, h1, v0], [u0, h1, v0]); };
  const tint = (q) => wall.tint(tone[0] * q, tone[1] * q, tone[2] * q);
  const room = (u0, v0, u1, v1, h, base = -1.6) => { const l = 0.34, d = 0.42; tint(0.94 + 0.1 * hash(u0 * 9 | 0, v0 * 9 | 0, s)); box(wall, u0, base, v0, u1, h, v1, false); tint(1.06); for (const [p, q, e, f] of [[u0, v0, u1, v0 + l], [u0, v1 - l, u1, v1], [u0, v0 + l, u0 + l, v1 - l], [u1 - l, v0 + l, u1, v1 - l]]) Q(wall, [p, h, f], [e, h, f], [e, h, q], [p, h, q]);
    tint(0.80); Q(wall, [u0 + l, h - d, v0 + l], [u1 - l, h - d, v0 + l], [u1 - l, h, v0 + l], [u0 + l, h, v0 + l]); Q(wall, [u1 - l, h - d, v1 - l], [u0 + l, h - d, v1 - l], [u0 + l, h, v1 - l], [u1 - l, h, v1 - l]); Q(wall, [u0 + l, h - d, v1 - l], [u0 + l, h - d, v0 + l], [u0 + l, h, v0 + l], [u0 + l, h, v1 - l]); Q(wall, [u1 - l, h - d, v0 + l], [u1 - l, h - d, v1 - l], [u1 - l, h, v1 - l], [u1 - l, h, v0 + l]); tint(0.9); Q(wall, [u0 + l, h - d, v1 - l], [u1 - l, h - d, v1 - l], [u1 - l, h - d, v0 + l], [u0 + l, h - d, v0 + l]); };
  const w = W / 2, d = D / 2, back = D * (0.27 + r(3) * 0.08), left = r(4) > 0.22 ? W * (0.2 + r(5) * 0.1) : 0, right = r(6) > 0.3 || !left ? W * (0.2 + r(7) * 0.1) : 0, front = r(8) > 0.4 ? D * (0.17 + r(9) * 0.06) : 0, hs = (k) => H * (0.72 + r(k) * 0.2), g0 = 0.05;
  room(-w + g0, -d + g0, w - g0, -d + back, H); if (left) room(-w + g0, -d + back, -w + left, d - g0 - front, hs(10)); if (right) room(w - right, -d + back, w - g0, d - g0 - front, hs(11)); const dx = (r(12) - 0.5) * W * 0.3, hf = front ? hs(13) : 2.3 + r(13) * 0.5;
  if (front) room(-w + g0, d - front, w - g0, d - g0, hf); else { tint(0.97); box(wall, -w + g0, -1.6, d - 0.5, w - g0, hf, d - g0); }
  if (!left) { tint(0.95); box(wall, -w + g0, -1.6, -d + back, -w + 0.5, 2.4, d - g0); } if (!right) { tint(0.95); box(wall, w - 0.5, -1.6, -d + back, w - g0, 2.4, d - g0); }
  if (r(14) > 0.52) { const q = r(15) > 0.5 ? 1 : -1, u = W * (0.24 + r(16) * 0.1); room(q > 0 ? w - g0 - u : -w + g0, -d + g0, q > 0 ? w - g0 : -w + g0 + u, -d + back, H + 2.2 + r(17) * 0.4, H - 0.5); const m = q * (w - u / 2); wall.tint(0.2, 0.16, 0.13); Q(wall, [m - 0.4, H - 0.42, -d + back + 0.012], [m + 0.4, H - 0.42, -d + back + 0.012], [m + 0.4, H + 1.3, -d + back + 0.012], [m - 0.4, H + 1.3, -d + back + 0.012]); }
  // the street door and the hall's door on the court, their lintels, slits high in the walls
  const door = (u, v, h, wd) => { wall.tint(0.16, 0.12, 0.10); Q(wall, [u - wd, -0.2, v + 0.012], [u + wd, -0.2, v + 0.012], [u + wd, h, v + 0.012], [u - wd, h, v + 0.012]); wood.tint(0.8, 0.7, 0.6); box(wood, u - wd - 0.22, h, v - 0.06, u + wd + 0.22, h + 0.16, v + 0.05); };
  door(dx, d - g0, 1.95, 0.5); door(-dx * 0.4, -d + back, 2.1, 0.6); wall.tint(0.2, 0.16, 0.13); for (let k = 0; k < 3; k++) { const u = -w + W * (0.2 + 0.3 * k), h = Math.min(H, hf) - 1.0; if (front && Math.abs(u - dx) > 1) Q(wall, [u - 0.12, h, d - g0 + 0.012], [u + 0.12, h, d - g0 + 0.012], [u + 0.12, h + 0.42, d - g0 + 0.012], [u - 0.12, h + 0.42, d - g0 + 0.012]); }
  wood.tint(0.7, 0.6, 0.5); for (let k = 0; k < 4; k++) { const u = -w + W * (0.14 + 0.24 * k); box(wood, u - 0.05, H - 0.72, -d + back, u + 0.05, H - 0.62, -d + back + 0.35); }   // ends of the roof poles
  const cu = right ? w - right : w - 0.5, cv = -d + back; if (r(18) > 0.35) { const L = Math.min(H * 1.05, D * 0.42), k = 6; tint(1); for (let q = 0; q < k; q++) box(wall, cu - 0.85, -1, cv + L * q / k, cu, (H - 0.3) * (k - q) / k, cv + L * (q + 1) / k); }   // the stair to the roof
  if (r(19) > 0.4) { const u0 = left ? -w + left : -w + 0.5, e = Math.min(u0 + 3 + r(20) * 2, cu - 1); wood.tint(1.05, 0.95, 0.72); Q(wood, [u0, 2.35, cv + 2.6], [e, 2.35, cv + 2.6], [e, 2.6, cv], [u0, 2.6, cv]); Q(wood, [u0, 2.33, cv], [e, 2.33, cv], [e, 2.33, cv + 2.6], [u0, 2.33, cv + 2.6]); wood.tint(0.7, 0.6, 0.5); box(wood, e - 0.12, -0.5, cv + 2.45, e, 2.35, cv + 2.57); }
}
export function build(env) { env = standalone(env, 'complete'); const G = new Group(), w = new Geo(), d = new Geo(); for (let k = 0; k < 4; k++) house({ wall: w, wood: d }, (k - 1.5) * 17, 0, 0, 0, 16.4, 17, 3.6 + k * 0.6, k + 3); G.add(new Mesh(w.build(), mud(env.u)), new Mesh(d.build(), surf(env.u, { tex: 'wood', tile: [1.2, 0.6] }))); return G; }
export const mud = (u) => surf(u, { tex: 'kahgel', tile: [2.6, 2.6], color: 0xfff8f0, stain: 0.5, far: true, streak: false });
