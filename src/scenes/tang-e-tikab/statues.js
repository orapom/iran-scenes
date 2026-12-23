// The painted statues of the county's animals, set up in 2022: a wild goat and two wild sheep on the ledges of the waterfall, a
// deer by the way; at the round pool two pelicans, two flamingos, two grey cranes and, where the channel comes in, a crocodile with its
// head thrown up (read so from its shape; no source names it) (tangetikabkazerun12.jpg, -14.jpg, -16.jpg, taleghani-park-of-kazerun-8.jpg).
import { Group } from 'three';
import { Kit, plain, groundY } from './kit.js';
import { POOL } from './site.js';
export const meta = {
  id: 'tang-e-tikab/statues', name: { fa: 'تندیس‌های جانوران', en: 'Animal statues' }, kind: 'statue', place: 'tang-e-tikab', made: 'code',
  size: { w: 23.1, d: 54.7, h: 9.5 }, sources: ['places/tang-e-tikab/NOTES.md#built-things', 'places/tang-e-tikab/research.md#modern-local-sources'], budget: { tris: 16000 },
};
// a hoofed animal looking along local -z... +x is its right; s: shoulder height; o: colours and horns
function hoofed(k, x, y, z, turn, o) {
  const s = o.s; k.at(x, y, z, turn).of(0); const V = (a, b, c, r, w) => [a * s, b * s, c * s, r * s, w];
  k.color(o.coat); k.tube([V(0, 0.80, 0.70, 0.03), V(0, 0.80, 0.64, 0.13, 0.95), V(0, 0.78, 0.50, 0.205, 0.86), V(0, 0.74, 0.28, 0.21, 0.88), V(0, 0.71, 0.02, 0.225, 0.92), V(0, 0.73, -0.24, 0.23, 0.82), V(0, 0.80, -0.44, 0.20, 0.72), V(0, 0.90, -0.56, 0.125, 0.75)], 14);
  const nk = o.neck; k.tube([V(0, 0.78, -0.38, 0.19, 0.7), V(0, 0.95, -0.52, 0.135, 0.78), V(0, nk - 0.08, -0.64, 0.10, 0.8), V(0, nk + 0.04, -0.70, 0.088, 0.85)], 12);
  k.tube([V(0, nk + 0.06, -0.64, 0.05), V(0, nk + 0.06, -0.72, 0.095, 0.82), V(0, nk + 0.02, -0.82, 0.078, 0.8), V(0, nk - 0.05, -0.95, 0.052, 0.85), V(0, nk - 0.08, -1.01, 0.038, 1), V(0, nk - 0.085, -1.03, 0.012)], 12);
  k.color(o.dark); k.tube([V(0, nk - 0.085, -1.0, 0.02, 1.5), V(0, nk - 0.09, -1.035, 0.012, 1.5)], 6); for (const e of [-1, 1]) k.tube([V(e * 0.068, nk + 0.065, -0.80, 0.013), V(e * 0.082, nk + 0.068, -0.80, 0.008)], 6);
  k.color(o.coat); for (const e of [-1, 1]) k.tube([V(e * 0.07, nk + 0.10, -0.68, 0.02), V(e * 0.16, nk + 0.12, -0.64, 0.035, 0.5), V(e * 0.23, nk + 0.10, -0.60, 0.006)], 6);
  for (const e of [-1, 1]) { // legs: shoulder, knee, fetlock, hoof; haunch, hock
    const a = o.step || 0; k.color(o.coat); k.tube([V(e * 0.10, 0.74, -0.34, 0.12, 0.6), V(e * 0.115, 0.52, -0.36, 0.062, 0.8)], 8); k.color(o.leg); k.tube([V(e * 0.115, 0.54, -0.36, 0.058, 0.85), V(e * 0.115, 0.34, -0.37 - a * e, 0.04), V(e * 0.115, 0.31, -0.37 - a * e, 0.042), V(e * 0.115, 0.10, -0.345 - a * e, 0.024), V(e * 0.115, 0.06, -0.355 - a * e, 0.034)], 8);
    k.color(o.coat); k.tube([V(e * 0.09, 0.76, 0.42, 0.17, 0.6), V(e * 0.115, 0.56, 0.46, 0.105, 0.65), V(e * 0.12, 0.42, 0.55, 0.05, 0.85)], 8); k.color(o.leg); k.tube([V(e * 0.12, 0.44, 0.545, 0.048), V(e * 0.12, 0.36, 0.59, 0.036), V(e * 0.12, 0.10, 0.53, 0.025), V(e * 0.12, 0.06, 0.52, 0.035)], 8);
    k.color('#1d1712'); k.tube([V(e * 0.115, 0.07, -0.36 - a * e, 0.034), V(e * 0.115, 0, -0.37 - a * e, 0.042)], 8); k.tube([V(e * 0.12, 0.07, 0.52, 0.034), V(e * 0.12, 0, 0.51, 0.042)], 8);
    k.color(o.horn); const H = []; const n = 14; for (let i = 0; i <= n; i++) { const t = i / n; let p; if (o.kind === 'goat') { const g = -0.35 + t * 2.35; p = [e * (0.035 + 0.13 * t), nk + 0.11 + Math.sin(g + 0.35) * 0.44 * (0.4 + 0.6 * t) + 0.10 * t, -0.70 + (1 - Math.cos(g + 0.35)) * 0.40]; } else if (o.kind === 'sheep') { const g = t * 4.6; p = [e * (0.045 + 0.13 * t + 0.05 * Math.sin(g)), nk + 0.10 + Math.sin(g + 0.35) * 0.155 - 0.07 * t, -0.69 + (1 - Math.cos(g + 0.15)) * 0.15 - 0.03 * t]; } else break; H.push(V(...p, (0.045 * (1 - t) ** 0.8 + 0.006) * (1 + (i % 2 ? 0.10 : -0.06)))); }
    if (H.length) k.tube(H, 7); else if (o.kind === 'deer') { const b = V(e * 0.035, nk + 0.12, -0.68, 0.02), q = (a2, b2, c2, r) => V(e * a2, nk + b2, -0.68 + c2, r); k.tube([b, q(0.12, 0.30, 0.10, 0.018), q(0.22, 0.50, 0.12, 0.014), q(0.20, 0.70, 0.02, 0.006)], 6); k.tube([q(0.06, 0.18, 0.04, 0.014), q(0.09, 0.27, -0.12, 0.005)], 5); k.tube([q(0.15, 0.36, 0.11, 0.013), q(0.20, 0.50, -0.05, 0.005)], 5); k.tube([q(0.21, 0.48, 0.12, 0.012), q(0.30, 0.62, 0.16, 0.005)], 5); }
  }
  k.color(o.dark); k.tube([V(0, 0.84, 0.66, 0.035), V(0, 0.74, 0.75, 0.02), V(0, 0.68, 0.75, 0.006)], 6); if (o.beard) k.tube([V(0, nk - 0.07, -0.86, 0.035, 0.5), V(0, nk - 0.22, -0.84, 0.006)], 6);
  k.tube([V(0, 0.98, -0.50, 0.03, 1.4), V(0, 0.985, -0.3, 0.022, 1.6), V(0, 0.955, 0.1, 0.02, 1.6), V(0, 0.975, 0.45, 0.02, 1.5), V(0, 0.92, 0.64, 0.008)], 6);
}
function pelican(k, x, y, z, turn, h = 1.05) {
  k.at(x, y, z, turn).of(0).color('#eee9e2'); const V = (a, b, c, r, w) => [a * h, b * h, c * h, r * h, w];
  k.tube([V(0, 0.36, 0.42, 0.01), V(0, 0.38, 0.32, 0.075, 1.2), V(0, 0.40, 0.12, 0.165, 1.05), V(0, 0.44, -0.08, 0.175, 0.98), V(0, 0.52, -0.22, 0.12, 0.95), V(0, 0.60, -0.27, 0.07)], 12);
  k.tube([V(0, 0.54, -0.23, 0.095), V(0, 0.66, -0.31, 0.058), V(0, 0.78, -0.27, 0.047), V(0, 0.90, -0.20, 0.045), V(0, 0.975, -0.215, 0.056), V(0, 0.985, -0.27, 0.05), V(0, 0.975, -0.31, 0.03)], 10);
  k.color('#e9b04c'); k.tube([V(0, 0.985, -0.29, 0.028, 1.3), V(0, 0.93, -0.50, 0.02, 1.7), V(0, 0.87, -0.72, 0.014, 1.6), V(0, 0.85, -0.75, 0.004)], 8); k.color('#e08a3c'); k.tube([V(0, 0.95, -0.27, 0.035), V(0, 0.86, -0.42, 0.055, 0.5), V(0, 0.84, -0.60, 0.025, 0.7), V(0, 0.86, -0.72, 0.004)], 8);
  for (const e of [-1, 1]) { k.color('#f4f1ec'); k.tube([V(e * 0.14, 0.50, -0.16, 0.05, 0.6), V(e * 0.165, 0.45, 0.05, 0.11, 0.35), V(e * 0.13, 0.41, 0.28, 0.06, 0.4), V(e * 0.08, 0.38, 0.44, 0.01)], 8); k.color('#2a2623'); k.tube([V(e * 0.125, 0.38, 0.22, 0.05, 0.4), V(e * 0.07, 0.35, 0.47, 0.008)], 6); k.color('#d98436'); k.tube([V(e * 0.06, 0.28, 0.02, 0.022), V(e * 0.06, 0.02, 0.0, 0.016)], 6); k.box(e * 0.06 * h, 0.012 * h, -0.05 * h, 0.09 * h, 0.02 * h, 0.13 * h); k.color('#151210'); k.tube([V(e * 0.043, 0.985, -0.25, 0.01), V(e * 0.053, 0.985, -0.25, 0.006)], 5); }
}
// a long-legged bird: flamingo (o.kind 'flamingo') or grey crane; h: height of the head
function wader(k, x, y, z, turn, o) {
  k.at(x, y, z, turn).of(0); const s = o.h, V = (a, b, c, r, w) => [a * s, b * s, c * s, r * s, w], F = o.kind === 'flamingo';
  k.color(o.body); k.tube([V(0, 0.55, 0.26, 0.008), V(0, 0.565, 0.19, 0.05, 1.1), V(0, 0.60, 0.07, 0.092, 0.95), V(0, 0.63, -0.05, 0.088, 0.9), V(0, 0.655, -0.13, 0.05)], 12);
  k.color(o.neck); k.tube((F ? [V(0, 0.64, -0.11, 0.045), V(0, 0.71, -0.19, 0.027), V(0, 0.80, -0.19, 0.022), V(0, 0.89, -0.13, 0.021), V(0, 0.965, -0.13, 0.022), V(0, 0.985, -0.19, 0.03), V(0, 0.955, -0.245, 0.024)] : [V(0, 0.64, -0.11, 0.045), V(0, 0.73, -0.17, 0.028), V(0, 0.84, -0.17, 0.021), V(0, 0.94, -0.165, 0.021), V(0, 0.975, -0.19, 0.03), V(0, 0.97, -0.235, 0.022)]), 10);
  k.color(o.bill); k.tube(F ? [V(0, 0.955, -0.24, 0.022), V(0, 0.915, -0.285, 0.02), V(0, 0.865, -0.285, 0.006)] : [V(0, 0.968, -0.235, 0.016), V(0, 0.95, -0.40, 0.004)], 7); if (F) { k.color('#1b1614'); k.tube([V(0, 0.89, -0.288, 0.017), V(0, 0.862, -0.284, 0.005)], 6); }
  for (const e of [-1, 1]) { k.color(o.wing); k.tube([V(e * 0.062, 0.645, -0.07, 0.03, 0.5), V(e * 0.082, 0.615, 0.05, 0.062, 0.3), V(e * 0.05, 0.565, 0.22, 0.03, 0.4), V(e * 0.02, 0.53, 0.31, 0.006)], 8); k.color(o.leg); k.tube([V(e * 0.035, 0.56, 0.03, 0.024), V(e * 0.035, 0.47, 0.03, 0.013), V(e * 0.035, 0.27, 0.045, 0.010), V(e * 0.035, 0.26, 0.045, 0.014), V(e * 0.035, 0.02, 0.02, 0.009)], 6); k.tube([V(e * 0.035, 0.012, 0.03, 0.012, 1.6), V(e * 0.035, 0.008, -0.07, 0.006, 3)], 5); k.color('#151210'); k.tube([V(e * 0.024, 0.985, -0.20, 0.006), V(e * 0.031, 0.985, -0.20, 0.003)], 5); }
}
function crocodile(k, x, y, z, turn) {
  k.at(x, y, z, turn).of(2).color('#5f5a4c');
  k.tube([[0.75, 0.05, 1.5, 0.02], [0.62, 0.09, 1.15, 0.07], [0.25, 0.13, 0.8, 0.13], [0, 0.18, 0.4, 0.2, 1.25], [0, 0.24, 0, 0.24, 1.2], [0, 0.42, -0.28, 0.21, 1.1], [0, 0.66, -0.42, 0.17, 1.05], [0, 0.84, -0.47, 0.15, 1.1]], 12);
  k.tube([[0, 0.82, -0.44, 0.14, 1.15], [0, 1.0, -0.52, 0.12, 1.15], [0, 1.2, -0.56, 0.085, 1.25], [0, 1.36, -0.57, 0.06, 1.3], [0, 1.41, -0.56, 0.02]], 10); k.tube([[0, 0.80, -0.52, 0.12, 1.1], [0, 0.86, -0.72, 0.09, 1.3], [0, 0.95, -0.94, 0.05, 1.4], [0, 0.97, -0.99, 0.015]], 10);
  k.color('#5a4338'); k.tube([[0, 0.88, -0.58, 0.075, 1.2], [0, 1.02, -0.68, 0.035, 1.4]], 8); k.color('#514c40'); for (let i = 0; i < 9; i++) { const t = i / 8; for (const e of [-0.06, 0.06]) k.tube([[e, 0.47 - 0.33 * t, -0.2 + t * 1.0, 0.03], [e, 0.53 - 0.33 * t, -0.16 + t * 1.0, 0.004]], 4, false); }
  for (const e of [-1, 1]) for (const [q, l] of [[-0.12, 1], [0.5, 0.9]]) { k.color('#5f5a4c'); k.tube([[e * 0.18, 0.2, q, 0.09], [e * 0.42 * l, 0.17, q - 0.06, 0.07], [e * 0.46 * l, 0.03, q - 0.14, 0.05], [e * 0.5 * l, 0.02, q - 0.3, 0.03, 1.8]], 7); }
}
export const SPOTS = { goat: [-50.4, -13.6], ram: [-52.4, -12.9], ewe: [-52.9, -15], deer: [-34, 13] };
export function build(ctx) {
  const k = new Kit(), S = SPOTS, Y = (p) => groundY(p[0], p[1]) - 0.03;
  hoofed(k, S.goat[0], Y(S.goat), S.goat[1], -1.25, { s: 1.0, neck: 1.22, coat: '#8f7657', leg: '#6b5138', dark: '#3a2a1e', horn: '#4c4034', kind: 'goat', beard: true });
  hoofed(k, S.ram[0], Y(S.ram), S.ram[1], 2.6, { s: 0.92, neck: 1.12, coat: '#7d5b3f', leg: '#d9ccb4', dark: '#4a3222', horn: '#6b5a45', kind: 'sheep' }); hoofed(k, S.ewe[0], Y(S.ewe), S.ewe[1], 2.1, { s: 0.85, neck: 1.12, coat: '#8d6d50', leg: '#d9ccb4', dark: '#5a4030', horn: '#6b5a45', kind: 'ewe' });
  hoofed(k, S.deer[0], Y(S.deer) + 0.12, S.deer[1], 1.9, { s: 1.0, neck: 1.28, coat: '#7a5638', leg: '#6b4c34', dark: '#33241a', horn: '#7a6650', kind: 'deer', step: 0.03 });
  const p = (a, d) => [POOL.x + Math.cos(a) * d, POOL.z + Math.sin(a) * d]; { const [x, z] = p(2.6, 6.4); pelican(k, x, POOL.y + 0.52, z, 0.6); pelican(k, x + 1.0, POOL.y + 0.45, z + 0.7, -0.5, 0.95); }
  { const [x, z] = p(0.49, 5.3), c = { kind: 'crane', h: 1.5, body: '#8f938f', neck: '#7d827f', wing: '#5d6362', bill: '#4f4a40', leg: '#3b3a36' }; wader(k, x, POOL.y + 0.42, z, 2.2, c); wader(k, x + 0.55, POOL.y + 0.40, z - 0.4, 2.0, { ...c, h: 1.42 }); }
  { const [x, z] = p(-1.43, 6.5), c = { kind: 'flamingo', h: 1.42, body: '#f3e6e2', neck: '#f1dfda', wing: '#df8f8a', bill: '#e2a49a', leg: '#d98a86' }; wader(k, x, POOL.y + 0.36, z, 1.4, c); wader(k, x + 0.5, POOL.y + 0.34, z + 0.35, 2.7, { ...c, h: 1.36 }); }
  { const [x, z] = p(-1.12, 7.0); crocodile(k, x - 0.5, POOL.y + 0.12, z, 0.25); }
  const g = new Group(); g.add(k.mesh(plain(ctx), 'statues')); return g;
}
