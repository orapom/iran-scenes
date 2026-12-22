// A log cabin of the terrace, from its plan: round logs crossing at the corners, arched windows with yellow muntins, a gable or
// lean-to roof of planks. Used by cabin-green.js and cabin-red.js.
import { Group } from 'three';
import { Kit, plain } from './kit.js';

// o: { x, y, z, turn, w, d, h, over, log, end, roof: { rise, off, colors, planks }, windows: [[side, along, up, w, h, arched]], door }
export function cabin(ctx, o) {
  const k = new Kit(), { w, d, h } = o, R = 0.135, n = Math.round(h / (R * 1.86)); k.at(o.x, o.y, o.z, o.turn);
  const seed = (i) => { const s = Math.sin(i * 91.7) * 4373.1; return s - Math.floor(s); };
  const cutAt = (side, y) => o.openings.filter((q) => q[0] === side && y > q[2] - 0.04 && y < q[2] + q[4] + 0.04).map((q) => [q[1] - q[3] / 2, q[1] + q[3] / 2]).sort((a, b) => a[0] - b[0]);
  const wall = (side, len, put) => { for (let i = 0; i < n; i++) { const y = R + i * R * 1.86 + (side > 1 ? R * 0.9 : 0), c = o.log[Math.floor(seed(i * 7 + side * 31) * o.log.length)]; if (side > 1 && i === n - 1) continue; let a = -len / 2 - 0.22; const e = len / 2 + 0.22, cuts = cutAt(side, y); for (const [p, q] of [...cuts, [e, e]]) { if (p - a > 0.05) { const r = R * (0.94 + 0.12 * seed(i * 3 + side)); k.of(1).color(c); k.tube([put(a, y, r), put((a + p) / 2, y + 0.012 * (seed(i + side * 9) - 0.5), r * 1.02), put(p, y, r * 0.98)], 9); } a = q; } } };
  wall(0, w, (s, y, r) => [s, y, -d / 2, r]); wall(1, w, (s, y, r) => [s, y, d / 2, r]); wall(2, d, (s, y, r) => [-w / 2, y, s, r]); wall(3, d, (s, y, r) => [w / 2, y, s, r]);
  // dark inside: a floor, a lining a hand behind the logs so no light comes through the joints
  k.of(0).color('#1d1511'); for (const [x, z, a, b] of [[0, -d / 2 + 0.1, w - 0.1, 0.03], [0, d / 2 - 0.1, w - 0.1, 0.03], [-w / 2 + 0.1, 0, 0.03, d - 0.1], [w / 2 - 0.1, 0, 0.03, d - 0.1]]) k.box(x, h / 2 - 0.05 + (o.openings.length ? 0 : 0), z, a, 0.02, b);
  k.color('#6a5b48').box(0, 0.04, 0, w - 0.1, 0.08, d - 0.1);
  const face = (side, s, y, out) => (side === 0 ? [s, y, -d / 2 - out] : side === 1 ? [s, y, d / 2 + out] : side === 2 ? [-w / 2 - out, y, s] : [w / 2 + out, y, s]);
  for (const [side, s, y, ow, oh, kind] of o.openings) {
    const T = side > 1 ? Math.PI / 2 : 0, bar = (u, v, a, b, c, out = 0.02) => { const p = face(side, u, v, out); k.box(p[0], p[1], p[2], a, b, c, T); };
    k.of(1).color('#5b3a24'); bar(s, y - 0.03, ow + 0.16, 0.08, 0.3); bar(s, y + oh + 0.03, ow + 0.16, 0.08, 0.3); bar(s - ow / 2, y + oh / 2, 0.08, oh, 0.3); bar(s + ow / 2, y + oh / 2, 0.08, oh, 0.3);
    if (kind === 'window') {
      k.of(0).color('#c79a4b'); for (const u of [-0.25, 0, 0.25]) bar(s + u * ow, y + oh * 0.34, 0.03, oh * 0.68, 0.04); for (const v of [0.02, 0.34, 0.68]) bar(s, y + oh * v, ow, 0.03, 0.04);
      { const N = 12, A = Array.from({ length: N + 1 }, (_, i) => { const m = Math.PI * i / N; return [...face(side, s + Math.cos(m) * ow * 0.46, y + oh * 0.68 + Math.sin(m) * oh * 0.28, 0.02), 0.02]; }); k.tube(A, 5, false); } for (const a of [0.8, 1.57, 2.34]) { const A = face(side, s, y + oh * 0.68, 0.02), B = face(side, s + Math.cos(a) * ow * 0.45, y + oh * 0.68 + Math.sin(a) * oh * 0.27, 0.02); k.tube([[...A, 0.013], [...B, 0.013]], 4, false); }
      k.of(9).color('#e9b765'); const p = face(side, s, y + oh * 0.5, -0.06); k.of(8).color('#2a2520').box(p[0], p[1], p[2], ow, oh, 0.01, T);
    } else { k.of(0).color('#17110d'); const p = face(side, s, y + oh * 0.5, -0.12); k.box(p[0], p[1], p[2], ow, oh, 0.02, T); if (kind === 'door') { k.of(1).color('#7a4a2a'); const q = face(side, s, y + oh * 0.5, -0.05); k.box(q[0], q[1], q[2], ow * 0.94, oh * 0.97, 0.05, T); } }
  }
  // the roof: ridge along x, set off from the middle; its boards laid down the slope
  const ov = o.over, r = o.roof, zr = r.off * d / 2, slope = (z) => (z <= zr ? h + r.rise * (z + d / 2) / (zr + d / 2) : h + r.rise * (d / 2 - z) / (d / 2 - zr || 1)), X0 = -w / 2 - ov, X1 = w / 2 + ov, m = Math.round((X1 - X0) / r.board);
  for (const s of [-1, 1]) {
    const e = s < 0 ? -d / 2 - ov : d / 2 + ov, y1 = s < 0 ? h - r.rise * ov / (zr + d / 2 || 1) : h - r.rise * ov / (d / 2 - zr || 1); if (Math.abs(e - zr) < ov + 0.05) continue;
    for (let i = 0; i < m; i++) { const a = X0 + (X1 - X0) * i / m, b = X0 + (X1 - X0) * (i + 0.94) / m, c = r.colors[Math.floor(seed(i * 5 + s) * r.colors.length)], j = 0.02 * seed(i * 13 + s), t = 0.06; k.of(r.kind ?? 1).color(c); const A = [a, slope(zr) + j + t, zr], B = [b, slope(zr) + j + t, zr], C = [b, y1 + j + t, e + s * 0.05 * seed(i)], D = [a, y1 + j + t, e + s * 0.05 * seed(i)]; k.quad(A, B, C, D, [a, 0], [b, 3]); if (s < 0) k.quad(B, A, D, C, [a, 0], [b, 3]); const lo = (p) => [p[0], p[1] - t - 0.03, p[2]]; k.color('#5a3a26'); k.quad(D, C, lo(C), lo(D)); k.quad(C, D, lo(D), lo(C)); k.quad(lo(A), lo(D), lo(C), lo(B)); k.quad(lo(B), lo(C), lo(D), lo(A)); }
    k.of(1).color('#4f3322'); for (const x of [X0 + 0.02, X1 - 0.02]) { k.tube([[x, slope(zr) - 0.04, zr, 0.07], [x, y1 - 0.04, e, 0.07]], 5); }
  }
  // moss and dry grass over the boards, in courses with ragged lower edges
  if (r.moss) for (const s of [-1, 1]) { const e = s < 0 ? -d / 2 - ov : d / 2 + ov, M = 11, at = (x, t) => { const z = zr + (e - zr) * t; return [x, slope(zr) + (h - r.rise * ov / (d / 2) - slope(zr)) * t + 0.075, z]; }; for (let q = 0; q < M; q++) for (let i = 0; i < 46; i++) { const a = X0 + (X1 - X0) * i / 46, b = X0 + (X1 - X0) * (i + 1.15) / 46, t0 = q / M, t1 = (q + 1.05 + 0.35 * seed(i * 3 + q * 47 + s)) / M, c = seed(i * 11 + q * 7 + s * 3); if (c < 0.12) continue; const A = at(a, t0), B = at(b, t0), C = at(b, Math.min(1.03, t1)), D = at(a, Math.min(1.03, t1 - 0.02)); for (const p of [C, D]) p[1] += 0.035 + 0.03 * c; k.of(2).color(['#a9ad74', '#bcbb84', '#989f63', '#c6c096', '#8f985c', '#b3ab80'][Math.floor(c * 6)]); s > 0 ? k.quad(A, D, C, B) : k.quad(B, C, D, A); const lo = (p) => [p[0], p[1] - 0.06, p[2]]; s > 0 ? k.quad(lo(D), lo(C), C, D) : k.quad(lo(C), lo(D), D, C); } }
  // the gables of upright boards
  for (const x of [-w / 2, w / 2]) { const N = Math.round(d / 0.22); for (let i = 0; i < N; i++) { const a = -d / 2 + d * i / N, b = a + d / N * 1.03, s = x < 0 ? -1 : 1; k.of(1).color(o.log[i % o.log.length]); const e = x + s * (0.05 + 0.012 * (i % 2)), q = [[e, h - 0.3, a], [e, h - 0.3, b], [e, slope(b) + 0.05, b], [e, slope(a) + 0.05, a]]; k.quad(...q); k.quad(q[1], q[0], q[3], q[2]); } }
  o.more?.(k, slope); const g = new Group(); g.add(k.mesh(plain(ctx), 'cabin')); return g;
}
