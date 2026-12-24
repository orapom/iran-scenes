// The Hadish's southern side (part 6): the balcony along the hall, 9.35 m above the harem's floor, and the two stairs that go down from its ends: thirty-one steps in stone to a landing
// at each corner of the palace, then a steep flight cut in the rock into the harem's corridors. The platform's face: two courses of fitted slabs over the
// dressed, cracked bedrock. South of it the terrace itself lies low: sinkTerrace() takes the site's rough terrace top and its outer wall down to that level.
import { Mesh } from 'three';
import { HD, PH, hadishGroup, yC, yF, yS, yL } from './hadish-plan.js';
import { SB, merlonT, rnd, vn } from './tachara-geo.js';
import { MathUtils } from 'three';
import { topH, southEdge } from './frame.js';
import { stone, soil, ground, casts, hook } from './hadish-stone.js';
import { courses } from './hadish-platform.js';

const ss = MathUtils.smoothstep, NS = 31, NL = 36;
// how far the terrace is taken down at terrace (x, z): all of it south of the palaces' edge, dying out toward the treasury
const share = (x, z) => ss(z, 294.2, 294.8) * (1 - ss(x, 126, 142));
export function sinkTerrace(front) {
  front.traverse((o) => { const p = o.geometry?.attributes?.position; if (!p || o.userData.sunk) return; o.userData.sunk = true; let n = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (y < -19) continue; const k = share(x, z), d = HD.cx + 28; if (z < 294.2) { if (x > d && x < d + 46 && z > HD.cz - 50 && y > yC - 0.3) { p.setY(i, Math.min(y, yC - 0.22)); n++; } continue; } if (k > 0) { p.setY(i, y - k * (topH(x, z) - yS + 0.35)); n++; } }
    if (n) { p.needsUpdate = true; if (o.geometry.attributes.color) o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); } });
}
// living rock dressed back: swelling, stepped along slanting cracks
export function rockFace(b, map, L, y0, top, r, { C = false, seed = 0, fin = 0.8, step = 0.42, slope = 0 } = {}) {
  const H = (x) => (typeof top === 'function' ? top(x) : top), nx = Math.ceil(L / step), ny = Math.max(2, Math.ceil((H(L / 2) - y0) / step));
  b.at(map); b.grid((s, t) => { const x = L * s, h = H(x), y = y0 + (h - y0) * t, w = 1.6 * (vn(x * 0.16 + seed, y * 0.2, 2) - 0.5) + 0.35 * (vn(x * 0.9, y * 0.9 + seed, 4) - 0.5), q = (x * 0.5 + y * 0.9) / 6.5 + w, k = Math.floor(q), c = q - k, d = 0.3 * (vn(k * 3.7 + seed, 1, 1) - 0.6) * Math.min(1, c * 9, (1 - c) * 9) + 0.75 * (vn(x * 0.27 + seed, y * 0.42, 5) - 0.62) + 0.26 * (vn(x * 1.1, y * 1.3 + seed, 8) - 0.5) + 0.05 * (vn(x * 3.3, y * 3.7, 3) - 0.5);
    return [x, y, (C ? 0.35 : 1) * d * (t === 1 ? 0.15 : 1) * Math.min(1, s * 12, (1 - s) * 12) + slope * (1 - t)]; }, nx, ny, [0, 0, 1], 0.45, fin); b.at((s, y, d) => [s, y, d]); void r;
}
export function hadishSouth(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-south'), b = new SB(), fl = new SB(), r = rnd(2.9), V = HD.edge, W = HD.W, a = 16.8, id = (s, y, d) => [s, y, d];
  const fy = (u) => yF - Math.max(0, Math.min(1, (Math.abs(u) - a) / (W - a))) * HD.land;   // the walked level along the edge
  // ---------------------------------------------------------------- the face: fitted slabs under the balcony, rock below
  courses(b, (x, y, d) => [-a + x, y, V + d], 2 * a, yF - 1.95, yF - 0.01, r, { C, hs: [0.85, 1.0], ls: [1.8, 4.2], fin: 0.3 });
  rockFace(b, (x, y, d) => [-W + x, y, V - 0.1 + d], 2 * W, yS - 0.5, (x) => Math.min(yF - 1.93, fy(x - W) - 0.35), r, { C, seed: 3 });
  for (const s of [-1, 1]) {
    const M = (x, y, d) => [s * (a + x), y, d], T = (W - a) / NS, R = HD.land / NS, bits = (x) => (C ? 0.64 : (s < 0 ? (x < 3.4 ? 0.12 : x < 7 ? 0.46 : 0.02) : x < 2 ? 0.3 : 0.02) + 0.1 * (vn(x * 1.4, s, 3) - 0.5));
    // the upper flight behind its parapet, the parapet's face going down with it
    b.at(M); for (let i = 0; i < NS; i++) { const lost = !C && s > 0 && i > 14 && vn(i, 2, 7) > 0.35, y = yF - (i + 1) * R; b.box(i * T, (i + 1) * T + 0.01, yL - 0.4, y - (lost ? 0.25 : 0), 16.02, V - 0.34, { id: r(), fin: C ? 0.1 : lost ? 1.4 : 0.5, skip: '-y' }); }
    const nx = C ? 31 : 60; b.grid((p, t) => { const x = (W - a) * p, y0 = fy(a + x) - 0.4; return [x, y0 + (bits(x) + 0.4) * t, V]; }, nx, 1, [0, 0, 1], 0.44, C ? 0 : 0.35); b.grid((p, t) => { const x = (W - a) * p; return [x, fy(a + x) + bits(x), V - 0.35 * t]; }, nx, 1, [0, 1, 0], 0.44, C ? 0 : 1.2); b.grid((p, t) => { const x = (W - a) * p, y0 = fy(a + x) - 0.15; return [x, y0 + (bits(x) + 0.15) * t, V - 0.35]; }, nx, 1, [0, 0, -1], 0.44, C ? 0 : 0.5);
    if (C) for (let i = 0; i < 18; i++) { const x = (i + 0.5) * (W - a) / 18; merlonT(b, x, fy(a + x) + 0.64, V - 0.1, { th: 0.155, scale: 1.2, id: i * 0.05 }); }
    // the palace's wall face beside it
    courses(b, (x, y, d) => [s > 0 ? W - x : -a - x, y, 16.02 + d], W - a, yL - 0.2, yF, r, { C, hs: [0.8, 1.1] });
    // the corner landing, three steps on toward the court of D or palace H, the rock-cut flight down
    const N = (x, y, d) => [s * (W + x), y, d]; b.at(N); b.box(-0.02, 2.11, yL - 0.5, yL, 15.7, V + 0.05, { id: 0.5, fin: C ? 0.1 : 0.7, skip: '-y' });
    for (let i = 0; i < 3; i++) { const y = yL + (i + 1) * (yC + 0.02 - yL) / 3; b.box(0.4, 1.74, yL - 0.4, y, 15.35 - i * 0.35 - (i === 2 ? 0.7 : 0), 15.7 - i * 0.35, { id: r(), fin: 0.6, skip: '-y' }); b.box(2.11 + i * 0.35, 2.46 + i * 0.35 + (i === 2 ? 0.5 : 0), yL - 0.4, y, 15.9, V - 0.35, { id: r(), fin: 0.6, skip: '-y' }); }
    b.box(-0.02, 0.4, yL - 0.4, yC + 0.02, 14.2, 15.7, { id: 0.6, fin: 1, skip: '-y' }); b.box(1.74, 2.2, yL - 0.4, yC + 0.02, 14.2, 15.7, { id: 0.6, fin: 1, skip: '-y' });
    const TL = 0.352, RL = (yL - yS) / NL; for (let i = 0; i < NL; i++) { const w = C ? 0 : 0.05 * vn(i * 1.3, s, 2); b.box(-0.24 + w, 2.24 - w, yS - 0.5, yL - (i + 1) * RL + (C ? 0 : -0.02 * vn(i, 4, s)), V + 0.05 + i * TL, V + 0.05 + (i + 1) * TL + 0.01, { id: r(), fin: C ? 0.3 : 0.9, skip: '-y' }); }
    // the rock left standing on both sides of it
    for (const [x0, x1, k] of [[-1.05, -0.26, 0.9], [2.26, 3.05, 0.75]]) for (let i = 0; i < 6; i++) { const v0 = V + 0.02 + i * 2.1, h = yL - (i + 0.2) * 6 * RL + k * (C ? 0.8 : 0.9 * vn(i * 2.1, x0, s + 5)); if (h > yS + 0.3) b.rock(x0, x1, yS - 0.4, h, v0, v0 + 2.5, { id: 0.45, fin: 1, amp: C ? 0.06 : 0.24, wear: 0.12, step: 0.4, seed: i * 3 + x0 + s, fq: 0.9 }); }
  }
  // ---------------------------------------------------------------- the balcony: its floor of slabs, the parapet
  b.at(id); for (let u = -a; u < a - 0.05;) { const L = Math.min(a - u, 1.1 + r() * 1.6), h = C ? 0 : 0.03 * (r() - 0.5); b.box(u + 0.006, u + L - 0.006, yF - 0.3, yF + h, 16.0, V - 0.005, { id: r(), fin: C ? 0.1 : 0.6, skip: '-y' }); b.box(u + 0.006, u + L - 0.006, yF - 0.3, yF + (C ? 0.004 : -0.02 + 0.03 * r()), 15.1, 16.0, { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }); u += L; }
  if (C) { b.box(-a, a, yF, yF + 0.645, V - 0.35, V - 0.002, { id: 0.45, skip: '-y' }); for (let i = 0; i < 56; i++) merlonT(b, -a + (i + 0.5) * a / 28, yF + 0.645, V - 0.09, { th: 0.155, scale: 1.25, id: i * 0.03 }); }
  else for (const [u, L] of [[-13.2, 1.1], [4.4, 1.9], [9.7, 0.9]]) b.rock(u, u + L, yF, yF + 0.45, V - 0.37, V - 0.02, { id: r(), fin: 0.9, amp: 0.05, wear: 0.05, step: 0.25, seed: u });
  // ---------------------------------------------------------------- palace H's and palace D's southern edges: a fitted wall, a rock scarp
  courses(b, (x, y, d) => [-71.9 + x, y, PH.edgeS + d], PH.u1 + 71.85, yS - 0.4, yC + 0.02, r, { C, hs: [0.8, 1.25], ls: [1.8, 4], fin: 0.35, back: 1.2, top: C ? null : (q) => (q > 8.5 && vn(q * 0.3, 9, 1) > 0.6 ? 0.4 : 0) });
  courses(b, (x, y, d) => [-72.15 - d, y, 12.6 + x], PH.edgeS - 12.6, yS - 0.4, yC + 0.02, r, { C, hs: [0.8, 1.25], fin: 0.35 });   // turned at the corner, where the terrace's outer wall steps down
  if (C) { b.box(-72.15, PH.edgeW, yC, yC + 0.65, PH.edgeS - 0.35, PH.edgeS - 0.003, { id: 0.4, skip: '-y' }); b.box(-72.15, -71.8, yC, yC + 0.65, 14.7, PH.edgeS - 0.35, { id: 0.5, skip: '-y' }); for (let i = 0; i < 5; i++) merlonT(b, -71.8 + i * 0.56, yC + 0.65, PH.edgeS - 0.1, { th: 0.16, scale: 1.25, id: 0.4 }); b.at((x, y, d) => [-72.05 + d, y, x]); for (let i = 0; i < 4; i++) merlonT(b, 15.0 + i * 0.56, yC + 0.65, 0, { th: 0.16, scale: 1.25, id: 0.4 }); b.at(id);   // round the corner
    b.box(PH.edgeW, PH.u1 - 1.0, yC, yC + 0.65, PH.edgeS - 0.35, PH.edgeS - 0.003, { id: 0.45, skip: '-y' }); for (let i = 0; i < 60; i++) merlonT(b, PH.edgeW + (i + 0.5) * (PH.u1 - 1 - PH.edgeW) / 60, yC + 0.65, PH.edgeS - 0.1, { th: 0.16, scale: 1.25, id: 0.4 }); }
  rockFace(b, (x, y, d) => [30.3 + x, y, V - 0.1 + d], 54, yS - 0.5, (x) => yC + 0.05 - (yC - yS) * ss(x, 44, 54), r, { C, seed: 17, slope: C ? 0.5 : 1.6, fin: 1 });
  // ---------------------------------------------------------------- the low ground: earth and dry grass today, trodden plaster as built
  fl.grid((p, q) => { const u = -66.6 + 139 * p, v = V - 1.9 + 46 * q; return [u, yS + (C ? 0 : 0.14 * (vn(u * 0.22, v * 0.22, 6) - 0.5) + 0.04 * (vn(u, v, 3) - 0.5)), Math.min(v, southEdge(u + HD.cx) - 0.4 - HD.cz)]; }, 90, C ? 12 : 30, [0, 1, 0], 0.5, 0);
  const m = new Mesh(b.build(), stone({ fresh: C, seed: 5.1, tint: [1.12, 1.03, 0.91] })), f = new Mesh(fl.build(), C ? ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : soil());
  m.name = 'hadish-south-stone'; f.name = 'hadish-south-ground'; casts(m); hook(m); hook(f); g.add(m, f); site.userData.tris = b.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-south', name: { fa: 'ایوان و پلکان‌های جنوبی هدیش', en: 'The Hadish\'s southern balcony and stairs' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 147, d: 32, h: 10 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return hadishSouth(ctx.era); }
