// What people brought. Today: the site's own small things (information boards, posts with rope round the platforms, waymarks).
// The old city: the pilgrims' tents and reed huts by the south gate (the accounts of the place speak of tents and huts of
// reeds and branches, since hardly any houses were found), brick stacks and a kiln where building went on. Places inferred.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { solo } from './solo.js';
import { roped } from './visitors.js';
import { ALTARS } from './courts.js';
import { TRACK } from './plan.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'chogha-zanbil/camp', name: { fa: 'چادرها و کلبه‌های نیین', en: 'Tents and reed huts' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 6, d: 4, h: 3 }, sources: ['NOTES.md#camp'], budget: { tris: 30000 },
};
// a reed hut: an arched barrel of mats on bundles of reeds
function hut(m, L, w, len) { m.vault(0, len, 0, w, { rise: w * 1.15, k: 10, mat: M.reed, ao: 0.6 }); const K = 10; for (let i = 0; i < K; i++) { const a = Math.PI * i / K, b = Math.PI * (i + 1) / K, P = (t, x) => [x, Math.sin(t) * w * 1.15 + 0.03, -Math.cos(t) * (w + 0.03)], c = (a + b) / 2, N = [0, Math.sin(c), -Math.cos(c)]; m.quad([P(a, 0), P(b, 0), P(b, len), P(a, len)], N, [[a * w, 0], [b * w, 0], [b * w, len], [a * w, len]], { mat: M.reed }); m.quad([[len, 0, 0], P(a, len), P(b, len), [len, 0, 0]], [1, 0, 0], [[0, 0], [P(a, 0)[2], P(a, 0)[1]], [P(b, 0)[2], P(b, 0)[1]], [0, 0]], { mat: M.reed, ao: 0.8 }); m.quad([[len, 0, 0], P(b, len), P(a, len), [len, 0, 0]], [-1, 0, 0], [[0, 0], [P(b, 0)[2], P(b, 0)[1]], [P(a, 0)[2], P(a, 0)[1]], [0, 0]], { mat: M.reed, ao: 0.5 }); }
  for (let j = 0; j <= 4; j++) for (let i = 0; i < K; i++) { const a = Math.PI * i / K, b = Math.PI * (i + 1) / K, r = w + 0.1, x = len * j / 4, Q = (t, u) => [x + u, Math.sin(t) * r * 1.15, -Math.cos(t) * r], c = (a + b) / 2; m.quad([Q(a, -0.09), Q(b, -0.09), Q(b, 0.09), Q(a, 0.09)], [0, Math.sin(c), -Math.cos(c)], [[a, 0], [b, 0], [b, 0.2], [a, 0.2]], { mat: M.reed, ao: 0.7 }); }
  m.each((g, f) => { g.box(f, 0, len, -w - 0.1, -w + 0.15, 2); g.box(f, 0, len, w - 0.15, w + 0.1, 2); g.box(f, len - 0.1, len + 0.1, -w, w, 2); }); }
// a dark goat-hair tent: a sloping cloth on poles, open in front
function tent(m, w, d, h) { const y = [0.9, h, 0.7], z = [-d / 2, 0, d / 2]; for (let i = 0; i < 2; i++) { const a = [-w / 2, y[i], z[i]], b = [w / 2, y[i], z[i]], c = [w / 2, y[i + 1], z[i + 1]], e = [-w / 2, y[i + 1], z[i + 1]], s = i ? 1 : -1, N = [0, 0.85, s * 0.5]; m.quad(i ? [e, c, b, a] : [e, c, b, a], N, [[0, 0], [w, 0], [w, 3], [0, 3]], { mat: M.wood, ao: 1 }); m.quad([a, b, c, e], N.map((v) => -v), [[0, 0], [w, 0], [w, 3], [0, 3]], { mat: M.wood, ao: 0.45 }); }
  m.quad([[w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w / 2, 0.9, -d / 2], [w / 2, 0.9, -d / 2]], [0, 0, -1], [[0, 0], [w, 0], [w, 1], [0, 1]], { mat: M.reed }); m.quad([[-w / 2, 0, -d / 2 + 0.02], [w / 2, 0, -d / 2 + 0.02], [w / 2, 0.9, -d / 2 + 0.02], [-w / 2, 0.9, -d / 2 + 0.02]], [0, 0, 1], [[0, 0], [w, 0], [w, 1], [0, 1]], { mat: M.reed, ao: 0.4 });
  for (const x of [-w / 2 + 0.1, 0, w / 2 - 0.1]) m.box(x - 0.05, x + 0.05, 0, h, -0.05, 0.05, { mat: M.wood }); m.box(-w / 2 + 0.3, w / 2 - 0.3, 0, 0.06, -d / 2 + 0.2, 0.6, { mat: M.reed }); }
// a hearth: a ring of field stones about ash and charred wood
function hearth(m, x, z, R) { m.turned(x, z, [[0.4, 0.0], [0.36, 0.05], [0, 0.07]], { mat: M.bitumen, seg: 12 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * 0.3, s = 0.08 + R() * 0.05; m.at(x + Math.cos(a) * 0.46, z + Math.sin(a) * 0.46, R() * 90); m.box(-s, s, -0.05, s * 1.3, -s * 0.8, s * 0.8, { mat: M.raw, solid: false }); m.back(); }
  for (let i = 0; i < 3; i++) { m.at(x, z, i * 60 + R() * 20); m.box(-0.34, 0.3, 0.06 + i * 0.03, 0.12 + i * 0.03, -0.035, 0.035, { mat: M.wood, solid: false }); m.back(); } }
// what a family brought: a mat, jars, baskets, bundles tied in cloth; at the open side of its shelter (x0 outwards along -x)
function goods(m, R) { const q = m.quiet; m.quiet = true; const s = R() < 0.5 ? -1 : 1; m.box(-1.9, -0.5, 0, 0.03, -s * 0.2 - 0.6, -s * 0.2 + 0.6, { mat: M.reed }); jar(m, -0.45, s * 1.25, 0.34 + R() * 0.2); if (R() < 0.7) jar(m, -0.95, s * 1.5, 0.24 + R() * 0.12);
  for (let i = 0; i < 2 + R() * 2; i++) { const x = -0.5 - R() * 1.3, z = -s * (1.2 + R() * 0.7), r = 0.16 + R() * 0.12; if (R() < 0.5) m.turned(x, z, [[r * 0.8, 0], [r, r * 0.7], [r * 0.95, r * 1.3], [r * 0.8, r * 1.3], [r * 0.7, r * 0.9], [0, r * 0.9]], { mat: M.reed, seg: 14 }); else m.turned(x, z, [[r * 0.9, 0], [r * 1.25, r * 0.5], [r * 1.1, r * 1.1], [r * 0.4, r * 1.45], [r * 0.18, r * 1.55], [r * 0.3, r * 1.8], [0, r * 1.75]], { mat: R() < 0.4 ? M.cloth : M.plaster, seg: 12 }); }
  m.quiet = q; }
export function makeCamp(c) {
  const { L, era, feet, brick, R } = c, m = new Mason(feet, 60), G = new Group(); G.name = 'camp';
  if (era === 'today') {
    for (const [x, z, r] of [[6.5, 57.6, 0], [55.5, 6.8, -90], [-56.8, 6.5, 90], [-11.5, 66.5, 0], [92, 56, -40], [131, -150, 10], [-84, 98, 0], [118, 104, -50], [452, -205, 0], [600, -14, 0]]) { m.dy = L.height(x, z); m.at(x, z, r); m.box(-0.035, 0.035, -0.2, 0.95, -0.035, 0.035, { mat: M.wood, faces: 'EWSN' }); m.box(-0.4, 0.4, 0.9, 1.35, -0.02, 0.02, { mat: M.plaster }); m.back(); }
    const R2 = rng(808);
    // round the altars, open towards the ziggurat; along both sides of the path through the temenos and down to the gate
    for (const [x, z] of ALTARS) { const l = Math.hypot(x, z), a0 = Math.atan2(z, x), n = 7; roped(m, Array.from({ length: n }, (_, i) => { const a = a0 - 2.3 + 4.6 * i / (n - 1); return [x + Math.cos(a) * 5.1, z + Math.sin(a) * 5.1]; }), () => 0, R2); }
    { const step = 5, S = []; for (let i = 0; i + 1 < TRACK.length; i++) { const [a, b] = [TRACK[i], TRACK[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(l / step); for (let j = 0; j < k; j++) S.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
      for (const g of [-1, 1]) { let run = []; const out = () => { if (run.length > 1) roped(m, run, L.height, R2, [0.36, 0.78]); run = []; }; for (const [x, z, nx, nz] of S) { const px = x + nx * g * 2.9, pz = z + nz * g * 2.9; if (Math.hypot(px - 150, pz - 10) < 46 || Math.hypot(px - 250, pz + 90) < 40) run.push([px, pz]); else out(); } out(); } }
    const posts = [[62.4, -5], [66, -5], [69.6, -5], [73.2, -5], [76.8, -5]]; for (const g of [-1, 1]) posts.forEach(([x, z], i) => { m.dy = 0; m.box(x - 0.03, x + 0.03, 0, 0.8, g * z - 0.03, g * z + 0.03, { mat: M.wood, solid: false }); if (i) for (let k = 0; k < 6; k++) { const a = k / 6, b = (k + 1) / 6, s = (t) => 0.74 - 0.5 * t * (1 - t), x0 = posts[i - 1][0]; m.quad([[x0 + (x - x0) * a, s(a) - 0.012, g * z], [x0 + (x - x0) * b, s(b) - 0.012, g * z], [x0 + (x - x0) * b, s(b) + 0.012, g * z], [x0 + (x - x0) * a, s(a) + 0.012, g * z]], [0, 0.7, 0.7], [[0, 0], [1, 0], [1, 0.1], [0, 0.1]], { mat: M.reed }); } });
  } else {
    const put = []; for (let i = 0; i < 26; i++) { const x = 34 + (i % 7) * 13 + R() * 6 + (i % 2) * 5, z = 112 + Math.floor(i / 7) * 15 + R() * 5; if ((x > 128 && z > 108 && Math.abs(x - z) < 34) || x > 146 || put.some(([a, b]) => Math.hypot(a - x, b - z) < 9.5)) continue; put.push([x, z]); m.dy = L.height(x, z); m.at(x, z, R() * 40 - 20 + (i % 3) * 90); if (i % 3) hut(m, L, 1.5 + R() * 0.4, 4.4 + R() * 2); else tent(m, 5 + R() * 2, 3.6, 2.2); if (i % 3 === 0) m.at(0, 2.3, 90); goods(m, R); if (i % 3 === 0) m.back(); if (i % 2) { const h = i % 3 ? [-2.9, 0.4] : [0.4, 4.4], [hx, hz] = m.world(...h); hearth(m, ...h, R); (c.hearths ||= []).push([hx, m.dy, hz]); } m.back(); }
    for (const [x, z] of [[60, 108], [84, 124], [44, 126]]) { m.dy = L.height(x, z); hearth(m, x, z, R); (c.hearths ||= []).push([x, m.dy, z]); }
    for (let i = 0; i < 12; i++) { const x = 256 + (i % 4) * 5, z = 60 + Math.floor(i / 4) * 6; m.dy = L.height(x, z); m.rag(x, x + 3, -0.3, 0.8 + R() * 1.0, z, z + 1.6, { mat: i % 2 ? M.brick : M.raw, amp: 0.4 }); }   // brick stacks by the kiln
    m.dy = L.height(280, 90); m.turned(280, 90, [[3.4, -0.4], [3.2, 1.6], [2.4, 2.9], [1.0, 3.6], [0.9, 3.4], [0, 3.0]], { mat: M.raw, seg: 26 }); m.dy = 0;
  }
  m.dy = 0; G.add(m.mesh(brick, 'camp')); return G;
}
export function build() { return makeCamp(solo('complete')); }
