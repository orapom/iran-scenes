// What people brought. Today: the site's own small things (information boards, posts with rope round the platforms, waymarks).
// The old city: the pilgrims' tents and reed huts by the south gate (the accounts of the place speak of tents and huts of
// reeds and branches, since hardly any houses were found), brick stacks and a kiln where building went on. Places inferred.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { solo } from './solo.js';
import { YARDS, yard } from './camp-yard.js';
import { panel, roped } from './visitors.js';
import { ALTARS } from './courts.js';
import { TRACK } from './plan.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'chogha-zanbil/camp', name: { fa: 'چادرها و کلبه‌های نیین', en: 'Tents and reed huts' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 6, d: 4, h: 3 }, sources: ['NOTES.md#camp'], budget: { tris: 60000 },
};
// a reed hut: mats over arches of bundled reeds, thick as an arm, tied at every forearm's length; the mats overlap and their
// ends stand out unevenly. Built so in the marshes of this plain to this day; for the workmen's camp inferred.
const arc = (w, t, r = 0) => [Math.sin(t) * (w * 1.15 + r), -Math.cos(t) * (w + r)];
function bundle(m, w, x, R, r = 0.1) {   // one arch: a tube of six sides round the bend, pinched where it is tied
  const K = 18, S = 6, at = (i, j) => { const t = Math.PI * i / K, a = j / S * 6.283, q = r * (i % 3 === 0 ? 0.78 : 1), [y, z] = arc(w, t, 0.05 + Math.cos(a) * q); return [[x + Math.sin(a) * q, y, z], [Math.sin(a), Math.cos(a) * Math.sin(t), -Math.cos(a) * Math.cos(t)]]; };
  for (let i = 0; i < K; i++) for (let j = 0; j < S; j++) { const P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; m.quad(P.map((p) => p[0]), P.map((p) => p[1]), [[i * 0.3, j * 0.1], [i * 0.3 + 0.3, j * 0.1], [i * 0.3 + 0.3, j * 0.1 + 0.1], [i * 0.3, j * 0.1 + 0.1]], { mat: M.reed, ao: 0.86 }); }
}
function hut(m, L, w, len, R) {
  const K = 14, n = Math.max(3, Math.round(len / 1.25)), q = m.quiet; m.quiet = true;
  m.vault(0, len, 0, w, { rise: w * 1.15, k: 10, mat: M.reed, ao: 0.6 });
  for (let j = 0; j < n; j++) {                                  // mats, each a little above the last, sagging between the arches
    const x0 = len * j / n - (j ? 0.12 : 0.1 + R() * 0.12), x1 = len * (j + 1) / n + 0.05 + (j === n - 1 ? R() * 0.15 : 0), up = 0.02 + (j % 2) * 0.022;
    for (let i = 0; i < K; i++) for (let k = 0; k < 2; k++) { const P = [], N = [], T = [], a = Math.PI * i / K, b = Math.PI * (i + 1) / K, u = [x0 + (x1 - x0) * k / 2, x0 + (x1 - x0) * (k + 1) / 2]; for (const [t, x, mid] of [[a, u[0], k], [b, u[0], k], [b, u[1], 1 - k], [a, u[1], 1 - k]]) { const [y, z] = arc(w, t, up - mid * 0.05 * Math.sin(t)); P.push([x + (x === x0 || x === x1 ? 0.035 * Math.sin(t * 23 + j * 5) : 0), y, z]); N.push([0, Math.sin(t), -Math.cos(t)]); T.push([t * w, x + j * 0.37]); } m.quad(P, N, T, { mat: M.reed, ao: 0.9 + (j % 2) * 0.1 }); }
  }
  for (let j = 0; j <= n; j++) bundle(m, w, len * j / n, R, j === 0 || j === n ? 0.13 : 0.08);
  for (let i = 0; i < K; i++) { const a = Math.PI * i / K, b = Math.PI * (i + 1) / K, A = arc(w, a), B = arc(w, b); m.quad([[len, 0, 0], [len, ...A], [len, ...B], [len, 0, 0]], [1, 0, 0], [[0, 0], [A[1], A[0]], [B[1], B[0]], [0, 0]], { mat: M.reed, ao: 0.85 }); m.quad([[len, 0, 0], [len, ...B], [len, ...A], [len, 0, 0]], [-1, 0, 0], [[0, 0], [B[1], B[0]], [A[1], A[0]], [0, 0]], { mat: M.reed, ao: 0.5 }); }
  for (const z of [-0.45, 0.45]) m.turned(len + 0.1, z * w, [[0.12, 0], [0.1, 0.5], [0.12, 1], [0.09, 1.0 + w * 0.3], [0.13, 1.25 + w * 0.3], [0, 1.25 + w * 0.3]], { mat: M.reed, seg: 8 });   // two bundles hold the back wall
  m.quiet = q; m.each((g, f) => { g.box(f, 0, len, -w - 0.1, -w + 0.15, 2); g.box(f, 0, len, w - 0.15, w + 0.1, 2); g.box(f, len - 0.1, len + 0.1, -w, w, 2); });
}
// a dark goat-hair tent: a cloth that hangs in curves between its poles and is held by ropes; open in front
function tent(m, w, d, h, R) {
  const nx = 28, nz = 16, Y = (u, v) => { const ridge = v < 0.5 ? 0.9 + (h - 0.9) * v * 2 : h - (h - 0.95) * (v - 0.5) * 2, a = Math.abs(Math.sin(u * Math.PI * 2)), b = Math.sin(v * Math.PI * 2) ** 2; return ridge - 0.22 * a * (0.35 + 0.65 * Math.abs(v - 0.5) * 2) - 0.16 * b - 0.025 * Math.sin(u * 40 + v * 5) * Math.sin(v * Math.PI) - 0.018 * Math.sin(v * 31 + u * 9); };
  const P = (i, j) => { const u = i / nx, v = j / nz, e = 0.16 * Math.abs(Math.sin(u * Math.PI * 2)); return [(u - 0.5) * w * (1 - 0.05 * Math.sin(v * Math.PI)), Y(u, v), (v - 0.5) * (d - (Math.abs(v - 0.5) > 0.49 ? e : 0))]; };
  const N = (i, j) => { const a = P(Math.max(0, i - 1), j), b = P(Math.min(nx, i + 1), j), c = P(i, Math.max(0, j - 1)), e = P(i, Math.min(nz, j + 1)), n = [-(b[1] - a[1]) / (b[0] - a[0]), 1, -(e[1] - c[1]) / (e[2] - c[2])], l = Math.hypot(...n); return n.map((v) => v / l); };
  const q = m.quiet; m.quiet = true;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const C = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]], T = C.map(([a, b]) => [a / nx * w, b / nz * d]); m.quad(C.map((c) => P(...c)), C.map((c) => N(...c)), T, { mat: M.hair, ao: 1 }); const U = [...C].reverse(); m.quad(U.map((c) => P(...c)), U.map((c) => N(...c).map((v) => -v)), [...T].reverse(), { mat: M.hair, ao: 0.45 }); }
  for (let i = 0; i < nx; i++) { const a = P(i, 0), b = P(i + 1, 0), w0 = 0.05 * Math.sin(i * 2.1), w1 = 0.05 * Math.sin((i + 1) * 2.1); const Q = [[b[0], -0.02, b[2] + w1], [a[0], -0.02, a[2] + w0], a, b], T = [[b[0], 0], [a[0], 0], [a[0], 1], [b[0], 1]]; m.quad(Q, [0, 0, -1], T, { mat: M.reed }); m.quad([Q[1], Q[0], Q[3], Q[2]], [0, 0, 1], [T[1], T[0], T[3], T[2]], { mat: M.reed, ao: 0.45 }); }
  for (const u of [0, 0.5, 1]) { const x = (u - 0.5) * (w - 0.1); m.turned(x, 0, [[0.05, -0.05], [0.046, h * 0.5], [0.036, h + 0.14], [0, h + 0.15]], { mat: M.wood, seg: 9, solid: false }); m.turned(x, d / 2 - 0.065, [[0.04, -0.05], [0.032, 1.0], [0, 1.0]], { mat: M.wood, seg: 8, solid: false });
    for (const g of [-1, 1]) { const y0 = g < 0 ? 0.9 : 0.95, z0 = g * d / 2, z1 = g * (d / 2 + 1.3), r = 0.012; m.quad([[x - r, y0, z0], [x + r, y0, z0], [x + r, 0, z1], [x - r, 0, z1]], [0, 0.7, g * 0.7], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], { mat: M.reed }); m.quad([[x + r, y0, z0], [x - r, y0, z0], [x - r, 0, z1], [x + r, 0, z1]], [0, 0.7, g * 0.7], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], { mat: M.reed }); m.box(x - 0.03, x + 0.03, -0.1, 0.16, z1 - 0.03, z1 + 0.03, { mat: M.wood }); } }
  m.box(-w / 2 + 0.3, w / 2 - 0.3, 0, 0.06, -d / 2 + 0.2, 0.6, { mat: M.reed }); m.quiet = q;
  m.each((g, f) => g.box(f, -w / 2, w / 2, -d / 2 - 0.1, -d / 2 + 0.1, 1));
}
// a hearth: a ring of field stones about ash and charred wood
function hearth(m, x, z, R) { m.turned(x, z, [[0.4, 0.0], [0.36, 0.05], [0, 0.07]], { mat: M.bitumen, seg: 12 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * 0.3, s = 0.075 + R() * 0.045; m.turned(x + Math.cos(a) * 0.46, z + Math.sin(a) * 0.46, [[s * 0.9, -0.03], [s * 1.08, s * 0.4], [s * 0.9, s * 0.95], [s * 0.45, s * (1.2 + R() * 0.3)], [0, s * 1.35]], { mat: M.stone, solid: false, seg: 7 + Math.floor(R() * 3) }); }
  for (let i = 0; i < 3; i++) { m.at(x, z, i * 60 + R() * 20); m.box(-0.34, 0.3, 0.06 + i * 0.03, 0.12 + i * 0.03, -0.035, 0.035, { mat: M.wood, solid: false }); m.back(); } }
// what a family brought: a mat, jars, baskets, bundles tied in cloth; at the open side of its shelter (x0 outwards along -x)
function goods(m, R) { const q = m.quiet; m.quiet = true; const s = R() < 0.5 ? -1 : 1; m.box(-1.9, -0.5, 0, 0.03, -s * 0.2 - 0.6, -s * 0.2 + 0.6, { mat: M.reed }); jar(m, -0.45, s * 1.25, 0.34 + R() * 0.2); if (R() < 0.6) { const x = -1.1 - R() * 0.5, z = s * (2.0 + R() * 0.4); for (let i = 0; i < 9; i++) { const a = R() * 0.5 - 0.25, y = 0.05 + (i % 3) * 0.055, o = Math.floor(i / 3) * 0.09; m.at(x + o, z, a * 40); m.box(-0.03, 0.03, y - 0.03, y + 0.03, -0.45, 0.45, { mat: M.wood }); m.back(); } } if (R() < 0.7) jar(m, -0.95, s * 1.5, 0.24 + R() * 0.12);
  for (let i = 0; i < 2 + R() * 2; i++) { const x = -0.5 - R() * 1.3, z = -s * (1.2 + R() * 0.7), r = 0.16 + R() * 0.12; if (R() < 0.5) m.turned(x, z, [[r * 0.8, 0], [r, r * 0.7], [r * 0.95, r * 1.3], [r * 0.8, r * 1.3], [r * 0.7, r * 0.9], [0, r * 0.9]], { mat: M.reed, seg: 14 }); else m.turned(x, z, [[r * 0.9, 0], [r * 1.25, r * 0.5], [r * 1.1, r * 1.1], [r * 0.4, r * 1.45], [r * 0.18, r * 1.55], [r * 0.3, r * 1.8], [0, r * 1.75]], { mat: R() < 0.4 ? M.cloth : M.plaster, seg: 12 }); }
  m.quiet = q; }
export function makeCamp(c) {
  const { L, era, feet, brick, R } = c, m = new Mason(feet, 60), G = new Group(); G.name = 'camp';
  if (era === 'today') {
    for (const [x, z, r] of [[6.5, 57.6, 0], [55.5, 6.8, -90], [-56.8, 6.5, 90], [-4.4, 63.6, 0], [95, 50.5, -60], [131, -150, 10], [-84, 98, 0], [118, 104, -50], [452, -205, 0], [600, -14, 0]]) { m.dy = L.height(x, z); m.at(x, z, r); panel(m); m.back(); }
    const R2 = rng(808);
    // round the altars, open towards the ziggurat; along both sides of the path through the temenos and down to the gate
    for (const [x, z] of ALTARS) { const l = Math.hypot(x, z), a0 = Math.atan2(z, x), n = 7; roped(m, Array.from({ length: n }, (_, i) => { const a = a0 - 2.3 + 4.6 * i / (n - 1); return [x + Math.cos(a) * 5.1, z + Math.sin(a) * 5.1]; }), () => 0, R2); }
    { const step = 5, S = []; for (let i = 0; i + 1 < TRACK.length; i++) { const [a, b] = [TRACK[i], TRACK[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(l / step); for (let j = 0; j < k; j++) S.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
      for (const g of [-1, 1]) { let run = []; const out = () => { if (run.length > 1) roped(m, run, L.height, R2, [0.36, 0.78]); run = []; }; for (const [x, z, nx, nz] of S) { const px = x + nx * g * 2.9, pz = z + nz * g * 2.9; if (Math.hypot(px - 150, pz - 10) < 46 || Math.hypot(px - 250, pz + 90) < 40) run.push([px, pz]); else out(); } out(); } }
    const posts = [[62.4, -5], [66, -5], [69.6, -5], [73.2, -5], [76.8, -5]]; for (const g of [-1, 1]) posts.forEach(([x, z], i) => { m.dy = 0; m.box(x - 0.03, x + 0.03, 0, 0.8, g * z - 0.03, g * z + 0.03, { mat: M.wood, solid: false }); if (i) for (let k = 0; k < 6; k++) { const a = k / 6, b = (k + 1) / 6, s = (t) => 0.74 - 0.5 * t * (1 - t), x0 = posts[i - 1][0]; m.quad([[x0 + (x - x0) * a, s(a) - 0.012, g * z], [x0 + (x - x0) * b, s(b) - 0.012, g * z], [x0 + (x - x0) * b, s(b) + 0.012, g * z], [x0 + (x - x0) * a, s(a) + 0.012, g * z]], [0, 0.7, 0.7], [[0, 0], [1, 0], [1, 0.1], [0, 0.1]], { mat: M.reed }); } });
  } else {
    // families that came together camp together: three to five shelters open towards one yard (inferred)
    YARDS.forEach(([cx, cz, n], k) => {
      const a0 = R() * 6.28, y = L.height(cx, cz); m.dy = y; m.at(cx, cz, R() * 90); yard(m, R, k, L.height); hearth(m, 0, 0, R); m.back(); (c.hearths ||= []).push([cx, y, cz]); c.shelters ||= [];
      for (let i = 0; i < n; i++) {
        const a = a0 + i / n * 5.2 + (R() - 0.5) * 0.35, r = 6.2 + R() * 1.6, tented = (i + k) % 3 === 0, x = cx + Math.cos(a) * (r + (tented ? 1.6 : 0)), z = cz + Math.sin(a) * (r + (tented ? 1.6 : 0)), turn = a * 180 / Math.PI + (R() - 0.5) * 26;
        m.dy = L.height(x, z); m.at(x, z, turn + (tented ? 90 : 0));
        if (tented) { tent(m, 5 + R() * 2, 3.6, 2.2, R); m.at(0, 2.3, 90); m.dy = L.height(...m.world(-1.1, 0)) - 0.03; goods(m, R); m.back(); c.shelters.push([x, z, 3.4]); } else { const l = 3.8 + R() * 2.6; hut(m, L, 1.35 + R() * 0.5, l, R); m.dy = L.height(...m.world(-1.1, 0)) - 0.03; goods(m, R); c.shelters.push([...m.world(l / 2, 0), l / 2 + 1]); } m.back();
      }
    });
    for (const [x, z] of [[60, 108], [84, 124], [44, 126]]) { m.dy = L.height(x, z); hearth(m, x, z, R); (c.hearths ||= []).push([x, m.dy, z]); }
    for (let i = 0; i < 12; i++) { const x = 256 + (i % 4) * 5, z = 60 + Math.floor(i / 4) * 6; m.dy = L.height(x, z); m.rag(x, x + 3, -0.3, 0.8 + R() * 1.0, z, z + 1.6, { mat: i % 2 ? M.brick : M.raw, amp: 0.4 }); }   // brick stacks by the kiln
    m.dy = L.height(280, 90); m.turned(280, 90, [[3.4, -0.4], [3.2, 1.6], [2.4, 2.9], [1.0, 3.6], [0.9, 3.4], [0, 3.0]], { mat: M.raw, seg: 26 }); m.dy = 0;
  }
  m.dy = 0; G.add(m.mesh(brick, 'camp')); return G;
}
export function build() { return makeCamp(solo('complete')); }
