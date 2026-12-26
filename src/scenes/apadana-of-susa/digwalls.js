// The excavated mud-brick walls of the Royal City and the outer gate: flat worn tops that step down where bricks have gone,
// upright faces, blunt ends, and the rubble that has fallen from them.
import { Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, Euler, Color } from 'three';
import { Geo } from './geo.js';
import { fbm2 } from './land.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { inCells } from '../../lib/cells.js';
export const meta = { id: 'apadana-of-susa/dig-walls', name: { fa: 'دیوارهای خشتی کاوش', en: 'Excavated mud-brick walls' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 12, d: 0.9, h: 0.9 }, sources: ['NOTES.md#missing'], budget: { tris: 70000 } };
/** one wall from a to b, w thick and about h high, on the ground f(x, z) */
export function wallLine(g, a, b, w, h, f, s) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, S = -w / 2, E = L + w / 2, P = (t, d, y) => [a[0] + ux * t - uz * d, y, a[1] + uz * t + ux * d];
  // stretches of one height, each a few bricks long
  const cut = [S]; for (let k = 0; cut[cut.length - 1] < E - 1.3; k++) cut.push(Math.min(E, cut[cut.length - 1] + 1.1 + 2.4 * hash(k, s, 41))); cut[cut.length - 1] = E;
  const side = (t, q) => w / 2 + 0.10 * (fbm2(t * 0.9 + s * 7, q * 5, 42) - 0.5);
  for (let k = 0; k + 1 < cut.length; k++) {
    const t0 = cut[k], t1 = cut[k + 1], m = (t0 + t1) / 2, last = k === 0 || k + 2 === cut.length, c = P(m, 0, 0), fm = f(c[0], c[2]);
    const drop = hash(k, s, 43), top = fm + Math.max(0.18, Math.round(h * (drop < 0.16 ? 0.42 : 0.80 + 0.34 * hash(k, s, 44)) * (last ? 0.86 : 1) / 0.11) * 0.11), n = Math.max(1, Math.round((t1 - t0) / 0.6)), q = 0.93 + 0.14 * hash(k, s, 45); g.tint(q * 1.06, q * 1.05, q * 1.04);
    const R = Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / n, e = i === 0 || i === n ? 0.05 : 0, y = top + 0.05 * (fbm2(t * 1.3, s, 46) - 0.5), l = side(t, 1), r = side(t, 2), z0 = P(t, -l, 0), z1 = P(t, r, 0), f0 = f(z0[0], z0[2]), f1 = f(z1[0], z1[2]); return [P(t, -l - 0.16, f0 - 0.25), P(t, -l - 0.03, f0 + 0.10), P(t, -l + 0.03, y - 0.07 - e), P(t, -l + 0.12, y - e), P(t, r - 0.12, y - e), P(t, r - 0.03, y - 0.07 - e), P(t, r + 0.03, f1 + 0.10), P(t, r + 0.16, f1 - 0.25)]; });
    for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) g.quad(R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]);
    for (const [r, front] of [[R[0], 1], [R[n], 0]]) for (const c of [[r[0], r[1], r[6], r[7]], [r[1], r[2], r[5], r[6]], [r[2], r[3], r[4], r[5]]]) front ? g.quad(c[3], c[2], c[1], c[0]) : g.quad(...c);
  }
}
/** broken bricks and clods, thickest at the walls' feet */
export function rubble(env, lines, f, cap = 3000) {
  const g = new Geo(); g.tint(1, 1, 1); g.taper(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.13); const L = [];
  lines.forEach(([a, b, w], s) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l * 4.2); for (let k = 0; k < n; k++) { const r = (m) => hash(k, s, 50 + m); if (hash(Math.floor(k / 9), s, 49) < 0.35) continue; const t = r(1) * l, d = (r(2) < 0.5 ? -1 : 1) * (w / 2 + 0.05 + r(3) ** 2 * 1.5), z = 0.05 + 0.17 * r(4) ** 3; L.push([a[0] + (b[0] - a[0]) * t / l - (b[1] - a[1]) / l * d, a[1] + (b[1] - a[1]) * t / l + (b[0] - a[0]) / l * d, z, r(5), r(6)]); } });
  const st = Math.max(1, L.length / cap), n = Math.floor(L.length / st), m = new InstancedMesh(g.build(), surf(env.u, { tex: 'kahgel', tile: [0.9, 0.9], tri: true, stain: 0.3 }), n), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), S = new Vector3(), C = new Color();
  for (let k = 0; k < n; k++) { const [x, z, q, a, b] = L[Math.floor(k * st)]; m.setMatrixAt(k, M.compose(P.set(x, f(x, z) + q * 0.15, z), Q.setFromEuler(E.set(a * 0.7 - 0.35, a * 6.28, b * 0.7 - 0.35)), S.set(q * 1.5, q * (0.5 + 0.4 * b), q))); m.setColorAt(k, C.setRGB(0.9 + 0.3 * b, 0.88 + 0.26 * b, 0.84 + 0.22 * b)); }
  m.receiveShadow = true; m.userData.noCollide = true; m.name = 'dig-rubble'; return inCells(m, { pad: 0 });
}
export function build(env) { env = standalone(env, 'today'); const g = new Geo(), G = new Group(), f = () => 0; wallLine(g, [-6, 0], [6, 0], 0.8, 0.9, f, 3); wallLine(g, [2, 0], [2, 5], 0.6, 0.7, f, 4); const m = new Mesh(g.build(), surf(env.u, { tex: 'kahgel', tile: [1.6, 1.6], tex2: 'brick', tile2: [2.7, 1.36], face: true, side: 2 })); G.add(m, rubble(env, [[[-6, 0], [6, 0], 0.8], [[2, 0], [2, 5], 0.6]], f)); return G; }
