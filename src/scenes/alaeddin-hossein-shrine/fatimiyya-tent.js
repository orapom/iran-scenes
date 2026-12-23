// The Fatimiyya tent (خیمهٔ فاطمیه) in the east court: a ring 16.6 m across inside a low stone rim, dark cloth hung round it, flags on its rim, trees and
// two laid paths within. Ring and place from satellite pictures; its name, the height of the cloth and the size as a whole confirmed by one who
// knows the place. No picture shows the cloth's pattern or the flags: so plain black cloth with narrow green and red edges, plain flags in black,
// green and red, no words on either, and no roof is claimed (NOTES.md, row 74).
import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Vector2 } from 'three';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { BED } from './precinct-plan.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/fatimiyya-tent', name: { fa: 'خیمهٔ فاطمیه', en: 'The Fatimiyya tent' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 16.7, d: 16.7, h: 2.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (row 74)', 'satellite pictures of 2022 and later (SOURCES.md)'], budget: { tris: 9000, textures: 1 },
};
// mourning cloth, 1.3 m a repeat: black, soft folds, a green and a red edge, a short fringe
export function tentCloth() {
  const W = 384, H = 256, [c, g] = canvas(W, H); g.fillStyle = '#17181b'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = i * 32, q = g.createLinearGradient(x, 0, x + 32, 0), k = 0.05 + 0.04 * Math.sin(i * 2.6); q.addColorStop(0, 'rgba(0,0,0,0.35)'); q.addColorStop(0.45, `rgba(210,214,224,${k})`); q.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = q; g.fillRect(x, 0, 32, H); }
  for (const [y, h, f] of [[14, 9, '#1f5a3c'], [26, 3, '#a59a6c'], [214, 3, '#a59a6c'], [220, 9, '#6d1f26']]) { g.fillStyle = f; g.fillRect(0, y, W, h); }
  g.fillStyle = '#26272b'; g.fillRect(0, 240, W, 16); g.strokeStyle = '#0c0c0e'; g.lineWidth = 1.5; for (let x = 0; x < W; x += 6) { g.beginPath(); g.moveTo(x, 240); g.lineTo(x, H); g.stroke(); } return tex(c);
}
export function tent(M, S, B) {   // S: what stands and stops one, B: thin things
  const { x, z, r } = BED, at = (a, q) => [x + Math.cos(a) * q, z + Math.sin(a) * q], ring = (L, n = 72) => new LatheGeometry(L.map(([a, b]) => new Vector2(a, b)), n).translate(x, 0, z);
  S.add(M.render, ring([[r - 0.42, 0], [r - 0.42, 0.62], [r, 0.62], [r + 0.03, 0.56], [r + 0.03, 0]])); S.add(M.gateStone, ring([[r - 0.02, 0], [r + 0.02, 0.5]])); S.add(M.sand, new CylinderGeometry(r - 0.4, r - 0.4, 0.44, 48).translate(x, 0.22, z));
  // within: a square path of stone, a small round step, broken brick at the north side (from above)
  for (const [a, b, c, d] of [[49.6, 54.4, -25.6, -25.2], [49.6, 54.4, -21.5, -21.1], [49.6, 50, -25.6, -21.1], [54, 54.4, -25.6, -21.1]]) S.add(M.gateStone, box(a, b, 0.4, 0.5, c, d)); S.add(M.gateStone, new CylinderGeometry(1.5, 1.6, 0.16, 24).translate(57.6, 0.5, -23)); S.add(M.gateStone, new CylinderGeometry(0.5, 0.6, 0.3, 16).translate(57.6, 0.68, -23));
  for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt(i / 46); S.add(M.redBrick, new BoxGeometry(0.34, 0.14, 0.22).rotateY(a * 3).translate(57.2 + Math.cos(a) * q * 2.6, 0.5 + (i % 3) * 0.05, -28.6 + Math.sin(a) * q * 1.5)); }
  // the cloth on the court's side, 0.88 m high, on thin posts
  const n = 60, a0 = 2.0, a1 = 5.6, L = []; for (let i = 0; i < n; i++) { const p = [i, i + 1].map((k) => a0 + (a1 - a0) * k / n), q = p.map((a, k) => at(a, r + 0.07 + 0.012 * Math.sin((i + k) * 1.9))), u = p.map((a) => (a - a0) * r / 1.3), m = (p[0] + p[1]) / 2; L.push([[q[1][0], 0.1, q[1][1]], [q[0][0], 0.1, q[0][1]], [q[0][0], 0.98, q[0][1]], [q[1][0], 0.98, q[1][1]], [Math.cos(m), 0, Math.sin(m)], [[u[1], 0], [u[0], 0], [u[0], 1], [u[1], 1]]]); }
  B.add(M.bedCloth, quads(L)); for (let i = 0; i <= 10; i++) { const [px, pz] = at(a0 + (a1 - a0) * i / 10, r + 0.03); B.add(M.iron, new CylinderGeometry(0.02, 0.02, 0.96, 6).translate(px, 0.5, pz)); }
  // plain flags on slim poles along the rim, hanging nearly still
  for (let i = 0; i < 9; i++) { const a = a0 + 0.2 + (a1 - a0 - 0.4) * i / 8, [px, pz] = at(a, r - 0.2), m = [M.clothBlack, M.clothGreen, M.clothBlack, M.clothRed][i % 4], t = a + 1.35 + 0.35 * Math.sin(i * 2.3), dx = Math.cos(t), dz = Math.sin(t), Q = [], N = 6, W = 0.62, H = 0.86, top = 2.82, P = (u, v) => { const f = 0.055 * Math.sin(u * 7 + i) * u + 0.02 * Math.sin(v * 5 + i) * u, s = u * W * 0.78; return [px + dx * s - dz * f, top - v * H - u * u * 0.3, pz + dz * s + dx * f]; };
    for (let j = 0; j < N; j++) for (let k = 0; k < 3; k++) { const [u0, u1, v0, v1] = [j / N, (j + 1) / N, k / 3, (k + 1) / 3], c = Math.cos((u0 + u1) * 3.5 + i) * 0.55; Q.push([P(u0, v1), P(u1, v1), P(u1, v0), P(u0, v0), [-dz - dx * c, 0.1, dx - dz * c], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]]); }
    B.add(m, quads(Q)); B.add(M.iron, new CylinderGeometry(0.014, 0.018, 2.3, 6).translate(px, 1.74, pz)); }
}
export function build(ctx) {
  const { M } = shared(ctx), S = new Bag('tent-solid'), B = new Bag('tent-thin'), G = new Group(); G.name = 'fatimiyya-tent'; tent(M, S, B); const s = S.group(); G.add(s, B.group(false)); G.userData.walls = [s]; return G;
}
