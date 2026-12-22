// The clock-tower complex south of the mosque, part by part as OpenStreetMap maps it (complex-plan.js; heights and outlines), dressed
// from photos (refs city-01..09, 22, 30, f01-865372): the arcaded base with its dark portal, four near towers with
// their crowns of pointed canopies, two outer ones under a flat cornice, the great shaft, its columned head, the
// green band, the clock stage with four dials, corner turrets and gilt domes, the glazed ball, the fluted spire and the
// crescent, 601 m. The band and the panels over the dials carry writing in reality: plain here.
import { Group, Mesh, InstancedMesh, Matrix4, Vector3, CircleGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Color } from 'three';
import { onWall, arch, voussoirs } from '../gates/kit.js';
import { hookNight, siteMats } from '../gates/materials.js';
import { CityKit, orient, offset } from './kit.js';
import { cityMaterial } from './material.js';
import { PARTS } from './complex-plan.js';

export const meta = {
  id: 'masjid-al-haram/clock-tower', name: { fa: 'برج ساعت و برج‌های پیرامونش', en: 'The clock tower and the towers round it' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 272, d: 297, h: 601 }, sources: ['places/masjid-al-haram/notes/city.md#clock-tower'], budget: { tris: 60000 },
};
const F = 'fronts', GOLD = '#e2a63a', BROWN = '#9a6a54', STONE = '#ecd9c2', C = [-326.8, 366.4], ANG = Math.atan2(36, 54);
const part = (id) => orient(PARTS[id][2]), DIAL = 447.5;
// the clock stage's own axes: u along its long side, v away from the mosque
const stage = new Matrix4().set(Math.cos(ANG), 0, -Math.sin(ANG), C[0], 0, 1, 0, 0, Math.sin(ANG), 0, Math.cos(ANG), C[1], 0, 0, 0, 1);
const FACES = [[0, -1, 24.1, 21], [0, 1, 24.1, 21], [-1, 0, 33.9, 18], [1, 0, 33.4, 18]];   // out along u, v; distance; the dial's radius

// a wall whose middle is glazed and stands a little out of its stone corners
function bays(k, p, y0, y1, { corner = 0.28, min = 20, out = 0.9, tint = '#ffffff', lit = 0.2, top = 0, light = 'flood' } = {}) {
  const n = p.length; let s = 0;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, nx = -tz, nz = tx, at = (d, o, y) => [a[0] + tx * d + nx * o, y, a[1] + tz * d + nz * o];
    const run = (d0, d1, o, sheet, Y1) => { const w = Math.max(1, Math.round((d1 - d0) / 2.1)) * 2.1; k.set(sheet, light, lit); k.quad(F, at(d0, o, y0), at(d1, o, y0), at(d1, o, Y1), at(d0, o, Y1), tint, [[s, 0], [s + w, 0], [s + w, Y1 - y0], [s, Y1 - y0]]); s += w; };
    if (l < min) { run(0, l, 0, 'grid', y1); continue; }
    const c = Math.max(4.2, corner * l), Y = y1 - top; run(0, c, 0, 'grid', y1); run(l - c, l, 0, 'grid', y1); run(c, l - c, out, 'glass', Y); if (top) run(c, l - c, 0, 'grid', y1);
    k.set('plain', light, 0); for (const [d, q] of [[c, -1], [l - c, 1]]) { const A = at(d, 0, y0), B = at(d, out, y0), T = '#d9bd9f'; q < 0 ? k.quad(F, A, B, [B[0], Y, B[2]], [A[0], Y, A[2]], T) : k.quad(F, B, A, [A[0], Y, A[2]], [B[0], Y, B[2]], T); }
    k.quad(F, at(c, out, Y), at(l - c, out, Y), at(l - c, 0, Y), at(c, 0, Y), '#d9bd9f');
  }
}
// the crown of the four near towers: a deep bracketed cornice and canopies of dark metal hung between raked posts
function crown(k, p, y) {
  k.set('plain', 'flood', 0).band(p, [[0, y - 7], [0.6, y - 6.6], [0.6, y - 6], [0.2, y - 5.6]], STONE);
  k.set('arches', 'flood', 0.15).walls(p, y - 5.6, y - 1.6, '#e0c2a2', 2.1); k.set('plain', 'flood', 0).band(p, [[0.1, y - 1.8], [1.2, y - 1], [1.2, y - 0.4], [2.6, y], [2.6, y + 0.7], [0, y + 0.8]], [STONE, STONE, '#b8967a', STONE, STONE]);
  k.set('glass', 'flood', 0.3).walls(offset(p, -0.8), y + 0.6, y + 4.4, '#cfd8d2', 2.1);
  const n = p.length, inn = offset(p, -1), o1 = offset(p, 3.6), dk = '#5d6a6e';
  for (let i = 0; i < n; i++) {
    const a = inn[i], b = inn[(i + 1) % n], c = o1[i], d = o1[(i + 1) % n], l = Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]); if (l < 5) continue; const m = Math.max(1, Math.round(l / 9.5)), S = 6;
    const pt = (t, o) => { const g = Math.abs(((t * m) % 1) * 2 - 1), e = t * m % 1 === 0 ? 1 : g, X = (q, r) => q + (r - q) * t; return o ? [X(c[0], d[0]), y + 2.4 + 3.9 * Math.pow(e, 2.2), X(c[1], d[1])] : [X(a[0], b[0]), y + 5.4 + 1.5 * e, X(a[1], b[1])]; };
    k.set('plain', 'white', 0);
    for (let j = 0; j < m * S; j++) { const t = j / (m * S), u = (j + 1) / (m * S); k.quad(F, pt(t, 1), pt(u, 1), pt(u, 0), pt(t, 0), dk); k.quad(F, pt(u, 1), pt(t, 1), pt(t, 0), pt(u, 0), '#7c8586'); }
    for (let j = 0; j <= m; j++) { const t = j / m, A = [p[i][0] + (p[(i + 1) % n][0] - p[i][0]) * t, p[i][1] + (p[(i + 1) % n][1] - p[i][1]) * t], T = pt(t, 1), dx = T[0] - A[0], dz = T[2] - A[1], q = Math.hypot(dx, dz) || 1, wx = -dz / q * 0.22, wz = dx / q * 0.22, tip = [T[0] + dx * 0.22, T[1] + 1.3, T[2] + dz * 0.22]; for (const s of [1, -1]) k.quad(F, [A[0] + wx * s, y + 0.4, A[1] + wz * s], [A[0] - wx * s, y + 0.4, A[1] - wz * s], [tip[0] - wx * s * 0.3, tip[1], tip[2] - wz * s * 0.3], [tip[0] + wx * s * 0.3, tip[1], tip[2] + wz * s * 0.3], '#a7aaa4'); }
  }
  k.set('plain', 'dark', 0).roof(p, y + 0.7, '#d6d2c8'); k.roof(offset(p, -1), y + 5.2, '#e4e2dc');
}
function base(k) {
  const p = part(958867184), pr = (id, y0, y1, big) => { const q = part(id); k.set('grid', 'flood', 0.4).walls(q, y0, y1, '#ffffff', 2.1); k.set('plain', 'flood', 0).band(q, [[0, y1 - 1.2], [0.9, y1 - 0.4], [0.9, y1 + 0.3], [0, y1 + 0.5], [0, y1 + 1.6], [-0.6, y1 + 1.6], [-0.6, y1]], STONE).roof(q, y1 + 0.1); if (big) { k.set('arches', 'flood', 0.8).walls(offset(q, 0.3), y0, y0 + 12, '#fff2df', 4.2); } };
  k.seed(0.21).set('arches', 'flood', 0.85).walls(offset(p, 0.5), 0, 11.5, '#efe0cb', 4.2); k.set('plain', 'flood', 0).band(p, [[0.5, 11.2], [1.4, 11.6], [1.4, 12.5], [0, 13]], STONE);
  k.set('grid', 'flood', 0.4).walls(p, 12, 60.8, '#ffffff', 2.1); k.set('plain', 'flood', 0); for (const y of [29.5, 44]) k.band(p, [[0, y - 0.3], [0.7, y], [0.7, y + 0.7], [0, y + 1]], STONE); k.piers(p, 13, 60.8, 12.6, 1.3, 0.8, '#dfc3a4');
  k.band(p, [[0, 60.4], [1.1, 61], [1.1, 61.8], [0.1, 62.2]], STONE); k.set('arches', 'flood', 0.8).walls(p, 62, 72.4, '#ffffff', 4.2);
  k.set('plain', 'flood', 0).band(p, [[0, 72], [0.8, 72.6], [0.8, 73.3], [0.2, 73.8], [0.2, 77.6], [1.6, 79], [2.4, 79.4], [2.4, 80.4], [0, 80.6], [0, 81.8], [-0.7, 81.8], [-0.7, 80]], [STONE, STONE, STONE, '#dcc0a2', '#c8a888', STONE, STONE, STONE, STONE, STONE, STONE]).roof(p, 80.1, '#d9d3c6');
  pr(958867183, 0, 50, true); pr(958867182, 0, 67); pr(958867189, 0, 30, true); pr(958867181, 0, 51); pr(958867180, 0, 51);
  // the dark portal toward the plaza
  const q = part(958867187); k.set('grid', 'flood', 0.55).walls(q, 0, 55, '#7b8089', 2.1); k.set('plain', 'flood', 0).band(q, [[0, 53.6], [1, 54.4], [1, 55.4], [0, 55.8], [0, 57], [-0.7, 57], [-0.7, 55]], '#6f6d69').roof(q, 55.2, '#8c8880');
  let best = null; q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = (nx * 0.72 - nz * 0.69) * Math.min(1, l / 12); if (!best || s > best.s) best = { s, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, nx, nz, l }; });
  k.at(onWall(best.x, best.z, best.nx, best.nz)); const w = Math.min(11, best.l * 0.42);
  k.set('plain', 'flood', 0).box(F, -w * 0.78, w * 0.78, 0, 34, 0, 1.6, '#5f6266', 'bd'); k.set('glass', 'flood', 0.8).plate(F, arch(w, 0, 17, 26, 10), 1.68, '#9fb3ae'); k.set('plain', 'flood', 0); voussoirs(k, F, w, 17, 26, 1.3, 1.6, 0.7, ['#cbbd9f', '#4a4b4e'], 14, 0, 0);
  for (const s of [-1, 1]) k.box(F, s * w * 0.72 - 0.5, s * w * 0.72 + 0.5, 0, 34, 1.6, 2.5, '#66676a', 'bd'); k.set('arches', 'flood', 0.9); for (let i = -2; i <= 2; i++) k.plate(F, arch(w * 0.24, 36, 45, 48, 6).map(([u, y]) => [u + i * w * 0.32, y]), 0.2, '#b9b6ab'); k.at(null);
  // roof gardens' plant and stair heads on the base
  k.set('plain', 'dark', 0); for (const [x, z, a, b, h] of [[-262, 250, 14, 9, 5], [-290, 282, 22, 14, 6], [-300, 262, 12, 8, 4], [-255, 330, 10, 14, 5], [-282, 330, 12, 9, 4]]) k.block(x, z, a, b, 80, h, '#cdbfa9', -ANG);
}
function towers(k) {
  for (const [id, sd] of [[457669754, 0.31], [457669755, 0.47], [457669758, 0.62], [457669759, 0.83]]) {
    const [, y1, ] = PARTS[id], p = part(id); k.seed(sd); bays(k, p, 78, y1 - 6.6, { top: 11, lit: 0.17 }); k.set('plain', 'flood', 0).piers(p, 80, y1 - 7, 12.6, 1.1, 0.7, '#dcbfa1', 9);
    for (let y = 122; y < y1 - 30; y += 42) k.band(p, [[0, y - 0.3], [1.15, y], [1.15, y + 0.8], [0, y + 1.1]], STONE); crown(k, p, y1);
  }
  for (const [body, skirt, neck, cap, sd] of [[457669762, 457669762, 457669762, 457669762, 0.12], [457669764, 457669764, 457669764, 457669764, 0.55]]) {
    const p = part(body); k.seed(sd); bays(k, p, 50, 213, { lit: 0.17 }); k.set('plain', 'flood', 0).piers(p, 52, 213, 12.6, 1.1, 0.7, '#dcbfa1', 9); for (const y of [92, 134, 176]) k.band(p, [[0, y - 0.3], [1.15, y], [1.15, y + 0.8], [0, y + 1.1]], STONE);
    k.band(p, [[0, 212], [1.2, 213], [1.2, 214.4], [0.4, 215], [0.4, 218.4], [1.6, 219.4], [3.4, 221.2], [3.4, 222.4], [0, 222.6]], [STONE, STONE, STONE, '#cfae8f', '#b8967a', '#a98a70', STONE, STONE]); k.set('plain', 'flood', 0).walls(offset(p, -1.2), 222.4, 231, '#8d8d88', 6); k.band(offset(p, -1.2), [[0, 230.6], [0.8, 231], [0.8, 232], [-0.5, 232.2]], '#b7b2a6').roof(offset(p, -1.2), 231.6, '#d8d4ca');
    k.set('plain', 'dark', 0); const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); k.block(c[0], c[1], 16, 10, 231, 5, '#cfc6b6', 0.6);
  }
  const small = PARTS[457669763]; if (small) { const p = orient(small[2]); k.set('grid', 'flood', 0.25).walls(p, 0, 61, '#ffffff', 2.1); k.set('plain', 'flood', 0).band(p, [[0, 60], [0.8, 61], [0.8, 62], [-0.5, 62.4]], STONE).roof(p, 61.2); }
}
function shaft(k) {
  const p = part(958867174); k.seed(0.9); bays(k, p, 78, 356, { corner: 0.2, min: 16, lit: 0.16, out: 0.7 }); k.set('plain', 'flood', 0).piers(p, 80, 356, 8.4, 1.5, 1.3, '#d8b799', 6);
  for (const y of [150, 220, 290]) k.band(p, [[0, y - 0.3], [1.5, y], [1.5, y + 1], [0, y + 1.3]], '#dcbb9c');
  k.set('grid', 'flood', 0.3); for (const [id, a, b] of [[958867172, 355, 364], [958867173, 355, 372]]) { const q = part(id); k.set('grid', 'flood', 0.25).walls(q, a, b, '#e9cdb6', 2.1); k.set('plain', 'flood', 0).band(q, [[0, b - 1.2], [1, b - 0.4], [1, b + 0.4], [-0.6, b + 0.6]], '#dcb798').roof(q, b + 0.2); }
  // the head: tall windows between engaged columns, arches, a flare up to the band
  const h = part(958867166), a = part(958867165), b = part(958867164); k.set('glass', 'flood', 0.45).walls(h, 356, 389.4, '#b98f76', 4.2); k.set('plain', 'flood', 0).piers(h, 358, 391, 8.4, 2, 2, '#a97a60', 5);
  k.band(h, [[0, 388.2], [2.2, 389], [2.2, 390], [1, 390.4]], '#b98a6d'); k.set('arches', 'flood', 0.6).walls(a, 389.6, 399.4, '#c4937a', 5.6); k.set('plain', 'flood', 0).band(a, [[0, 399], [1, 399.8], [1, 400.6], [2.2, 401.4], [2.2, 402], [3.6, 403]], ['#a97a60', '#b98a6d', '#8f6552', '#a97a60', '#8f6552']);
  k.set('mosaic', 'green', 0).walls(offset(b, 0.1), 404.2, 415.3, '#3c8a48', 6); k.set('gilt', 'gilt', 0).band(b, [[0.2, 402.8], [0.9, 403], [0.9, 404.2], [0.1, 404.4]], '#fff'); k.band(b, [[0.1, 415.2], [0.9, 415.3], [0.9, 416.6], [-0.8, 416.8]], '#fff'); k.set('plain', 'flood', 0).roof(b, 416.6, '#a58872');
  k.set('arches', 'flood', 0.7).walls(part(958867171), 416.5, 426, '#a8755c', 3.6); k.set('plain', 'flood', 0).band(part(958867171), [[0, 425], [1, 425.6], [1, 426.6], [-1.4, 426.8]], BROWN);
  k.band(offset(b, -0.6), [[0, 416.6], [0, 418.4], [-0.6, 418.4], [-0.6, 416.6]], '#cdbba6');
}
function clock(k) {
  k.at(stage).seed(0.4); const box = (u0, u1, v0, v1, y0, y1, col) => k.box(F, u0, u1, y0, y1, v0, v1, col, 'd');
  k.set('flutes', 'flood', 0); box(-32, 31, -18.4, 18.4, 426, 474, '#fff'); box(-21, 20, -22.4, 22.4, 426, 471, '#fff');
  const at = (u, v) => stage.clone().multiply(new Matrix4().makeTranslation(u, 0, v));
  for (const u of [-28.2, 27.2]) for (const v of [-19.4, 19.4]) {   // the corner towers, their collars and gilt domes
    k.at(at(u, v)); k.set('flutes', 'flood', 0).box(F, -5.6, 5.6, 426, 491, -4.7, 4.7, '#fff', 'd'); k.set('plain', 'flood', 0); for (const y of [469, 489.6]) k.box(F, -6.1, 6.1, y, y + 1.6, -5.2, 5.2, '#a9806a', ''); const t = (p, col, light = 'flood') => k.set('plain', light, 0).turn(F, p, 12, { col, flat: false });
    t([[5.6, 491], [5.2, 493], [4.7, 495], [4.5, 495.2], [4.5, 498.4], [5, 498.8], [5, 499.4]], '#e8ddcc'); t([[4.8, 499.3], [5, 500.8], [4.6, 502.8], [3.4, 504.6], [1.6, 505.8], [0.6, 506.6], [0.9, 507.4], [0.5, 508.2], [0.7, 509.2], [0.25, 510], [0.05, 514]], GOLD, 'gilt');
  }
  for (const u of [-34.6, 33.6]) for (const v of [-26.8, 26.8]) { k.at(at(u, v)); k.set('plain', 'flood', 0).box(F, -3.2, 3.2, 416.5, 425.8, -3.2, 3.2, '#8a5f4b', 'd'); k.set('plain', 'gilt', 0).turn(F, [[2.4, 425.8], [2.7, 427], [2.6, 429.6], [1.9, 431.6], [0.8, 432.8], [0.3, 433.6], [0.05, 437]], 10, { col: GOLD, flat: false }); }
  FACES.forEach(([x, z, d, r], i) => {
    k.at(stage.clone().multiply(onWall(x * d, z * d, x, z))); const wide = i < 2, w = wide ? 21.6 : 18.4;
    k.set('gilt', 'gilt', 0).box(F, -w, w, 425.8, 469, -1.6, 0, '#fff', 'bd'); for (const [a, b, c, e] of [[-w, w, 426, 427.4], [-w, w, 467.6, 469.2], [-w, -w + 1.2, 427, 468], [w - 1.2, w, 427, 468]]) k.set('plain', 'gilt', 0).box(F, a, b, c, e, 0, 0.8, GOLD, 'b');
    k.set('dial', 'dial', 0).geo(F, new CircleGeometry(r, 48), '#fff', 0, DIAL, 0.5);
    // the panel over the dial, plain (it carries writing in reality), gilt edged
    const e = wide ? 1 : 0.84, sh = (g) => { const h = [[21, 469], [21, 474.6], [19.4, 477.6], [15.6, 479.4], [15, 483.2], [12, 486], [8.6, 490.2], [4.4, 493], [0, 494.8]].map(([a, y]) => [(a + g) * e, y + (y > 470 ? g : 0)]); return [...h.map(([a, y]) => [-a, y]), ...h.slice(0, -1).reverse()].reverse(); };
    k.set('plain', 'gilt', 0).plate(F, sh(0.8), -0.5, GOLD, [], 3); k.set('mosaic', 'green', 0).plate(F, sh(0).map(([a, y]) => [a * 0.97, Math.max(469.8, y - 0.4)]), -0.38, '#e9e6d6');
  });
  // the drum, the glazed ball in its gilt net, the fluted spire, the crescent
  k.at(at(-0.6, 0)); const T = (p, n, col, sheet, light, o = {}) => k.set(sheet, light, 0).turn(F, p, n, { col, rot: Math.PI / n, ...o }), G = '#4d777a';
  T([[23.4, 471], [22.6, 481], [22, 488], [21, 493]], 8, '#b98f78', 'plain', 'flood'); T([[21, 493], [21.6, 493.3], [15.4, 500], [14.2, 500.2]], 8, G, 'plain', 'white');
  const ball = [[13.4, 500], [12.8, 503.5], [14.4, 508], [15.2, 512.5], [14.2, 516.8], [11.6, 521], [9, 525.6], [7.6, 529], [7.6, 532]]; k.set('glass', 'white', 0.03).turn(F, ball, 16, { col: '#7fa9ad' });
  for (let i = 0; i < 16; i++) for (let j = 0; j < ball.length - 1; j++) for (const s of [0, 1, -1]) { if (s && j % 2 !== i % 2) continue; const a = i * Math.PI / 8 + Math.PI / 16, b = a + s * Math.PI / 8, P = (q, [r0, y], w) => [Math.sin(q) * (r0 + 0.28) + Math.cos(q) * w, y, Math.cos(q) * (r0 + 0.28) - Math.sin(q) * w]; k.set('plain', 'gilt', 0).quad(F, P(a, ball[j], -0.24), P(a, ball[j], 0.24), P(b, ball[j + 1], 0.24), P(b, ball[j + 1], -0.24), GOLD); }
  T([[7.6, 531.6], [9.2, 532.2], [9.2, 533.4], [6.6, 534]], 16, GOLD, 'plain', 'gilt'); T([[4.1, 533], [3.3, 545], [2.7, 560], [3, 568], [4.8, 572], [6.6, 573.4], [6.6, 574.6], [3.4, 577], [2, 578], [2.4, 579], [1.8, 580]], 12, '#c98f30', 'plain', 'gilt', { flat: false });
  const fin = [[7.6, 533], [6.4, 541], [5.2, 550], [4.5, 558], [4.6, 564], [5.6, 569], [7.4, 573]];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, s = Math.sin(a), c = Math.cos(a), P = (r, y, w) => [s * r + c * w, y, c * r - s * w]; for (let j = 0; j < fin.length - 1; j++) { const [r0, y0] = fin[j], [r1, y1] = fin[j + 1], w = 0.75; k.quad(F, P(r0, y0, -w), P(r0, y0, w), P(r1, y1, w), P(r1, y1, -w), GOLD); k.quad(F, P(r0, y0, w), P(1.5, y0, w), P(1.5, y1, w), P(r1, y1, w), '#d3972f'); k.quad(F, P(1.5, y0, -w), P(r0, y0, -w), P(r1, y1, -w), P(1.5, y1, -w), '#d3972f'); } }
  const cr = (t) => { const a = (125 + 290 * t) * Math.PI / 180, r = 9.6 - 0.9 * Math.sin(t * Math.PI), w = 0.12 + 2.3 * Math.pow(Math.sin(t * Math.PI), 0.8); return [a, r, w]; };
  k.set('plain', 'gilt', 0); for (let i = 0; i < 28; i++) for (let j = 0; j < 8; j++) { const P = (t, g) => { const [a, r, w] = cr(t), q = g * Math.PI / 4, R = r + Math.cos(q) * w; return [Math.cos(a) * R, 590.4 + Math.sin(a) * R, Math.sin(q) * w * 0.85]; }; k.quad(F, P(i / 28, j), P((i + 1) / 28, j), P((i + 1) / 28, j + 1), P(i / 28, j + 1), GOLD); }
  k.at(null);
}
// the hands: dark-edged white blades, turned to Mecca's time by userData.setTime(minutes since midnight)
function hands(g, face) {
  const p = [], c = [], q = (a, b, d, e, z, col) => { for (const v of [a, b, d, a, d, e]) { p.push(v[0], v[1], z); c.push(...col); } }, blade = (w, r, z, col) => { q([-w * 0.55, -r], [w * 0.55, -r], [w, 0.55], [-w, 0.55], z, col); q([-w, 0.55], [w, 0.55], [w * 0.35, 1], [-w * 0.35, 1], z, col); };
  blade(0.085, 0.26, 0, [0.03, 0.025, 0.02]); blade(0.048, 0.21, 0.012, [0.86, 0.85, 0.8]);
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setAttribute('color', new Float32BufferAttribute(c, 3)); b.setAttribute('normal', new Float32BufferAttribute(p.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  const m = new InstancedMesh(b, face, 8), t = new Matrix4(), s = new Vector3(); m.name = 'clock-hands';
  g.userData.setTime = (min) => { FACES.forEach(([x, z, d, r], i) => { for (const h of [0, 1]) { const a = h ? min % 60 / 60 : min % 720 / 720, L = r * (h ? 0.86 : 0.58); t.copy(stage).multiply(onWall(x * d, z * d, x, z)).multiply(new Matrix4().makeTranslation(0, DIAL, 1.0 + h * 0.5)).multiply(new Matrix4().makeRotationZ(-a * Math.PI * 2)).scale(s.set(h ? r * 0.75 : r * 0.95, L, 10)); m.setMatrixAt(i * 2 + h, t); } }); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); };
  g.add(m); g.userData.setTime(meccaMinutes());
}
// the page's own time where its address names one, else the time in Mecca now (UTC+3)
export function meccaMinutes() {
  const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search), t = /^(\d{1,2}):(\d{2})$/.exec(q?.get('time') || ''); if (t) return +t[1] * 60 + +t[2];
  const th = q?.get('theme'); if (th === 'night') return 22 * 60; if (th === 'day') return 12 * 60; const d = new Date(); return (d.getUTCHours() * 60 + d.getUTCMinutes() + 180) % 1440;
}
export function build(ctx) {
  const M = siteMats(ctx), g = new Group(), k = new CityKit(); g.name = 'clock-tower'; base(k); towers(k); shaft(k); clock(k);
  const m = new Mesh(k.geometry(F), cityMaterial(ctx)); m.castShadow = true; m.name = 'clock-tower:fronts'; g.add(m);
  const face = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new Color(0.8, 0.95, 0.85), emissiveIntensity: 0 }); g.userData.face = face; hands(g, face);
  if (ctx !== M) g.userData.applyColors = (col, night) => { face.emissiveIntensity = 0.9 * night; };
  return hookNight(g, ctx);
}
