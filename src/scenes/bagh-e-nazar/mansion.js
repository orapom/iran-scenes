// The mansion (kushk) of the garden as the print of 1891 shows its front (kitlv-81838, read at 3840 pixels; NOTES.md, "The mansion's front, solved"):
// two storeys of pale uneven plaster, the front turned some 8 degrees from the garden's axis; an eave with a swelling mud roof that dips to three
// spouts, a small hut on it; above, eight tall windows in shallow bays, a sunk blank panel over each; below, a wide pointed blind arch with the
// door, stacked openings either side of it, an arched bay at the right and a lower wing beyond. Behind the openings lies a shallow dark depth and
// nothing more: no source tells of the rooms, nor of the back and sides, which are plain.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { MANSION as B } from './layout.js';
import { FRONT, ARCHES, BAYS, HOLES, SPOUTS, W0, W1, EAVE, plaster } from './mansion-front.js';

export const meta = {
  id: 'bagh-e-nazar/mansion', name: { fa: 'کوشک باغ', en: 'Mansion of the garden (1891)' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 30, d: 12, h: 9.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 16000 },
};
const PL = '#ebe3d2', REV = '#aaa393', DARK = '#17120d', SHUT = '#6b655a', WOOD = '#4d3d2c';
// nothing here is quite true: a slow wander of the lines, a few centimetres
const wx = (x, y) => 0.022 * Math.sin(y * 1.7 + x * 0.6) + 0.012 * Math.sin(y * 4.3 + x * 2.1), wy = (x, y) => 0.024 * Math.sin(x * 0.55 + 0.7) + 0.013 * Math.sin(x * 2.3 + y), wz = (x, y) => 0.02 * Math.sin(x * 0.8 + y * 0.5) + 0.012 * Math.sin(x * 2.7 - y * 1.9);
// the picture's order of corners, left to right, turned for x = -s
const Q = (m, a, b, c, d, col, t) => m.quad(b, a, d, c, col, t && [t[1], t[0], t[3], t[2]]);
// local frame: the front at z = 0 facing -z; s runs to the right as one looks at it, so x = -s
function front(M) {
  const P = (s, y, d) => [-(s + wx(s, y)), y + (y > 0.1 ? wy(s, y) : 0), d + wz(s, y)];
  const cut = (list) => [...new Set(list.map((v) => +v.toFixed(3)))].sort((a, b) => a - b), fill = (L) => L.flatMap((v, i) => { const e = L[i + 1]; if (e === undefined) return [v]; const n = Math.max(1, Math.round((e - v) / 0.55)); return Array.from({ length: n }, (_, k) => v + (e - v) * k / n); });
  const xs = fill(cut([W0, W1, ...FRONT.flatMap((r) => [r.s0, r.s1])])), ys = fill(cut([-0.3, EAVE, ...FRONT.flatMap((r) => [r.y0, r.y1])]));
  const at = (s, y) => { let d = { d: 0, c: PL }; if (s < W0 || s > W1) return { d: 0.6, c: PL }; for (const r of FRONT) if (s > r.s0 && s < r.s1 && y > r.y0 && y < r.y1) d = r; return d; };
  const D = xs.map((s, i) => ys.map((y, j) => (i + 1 < xs.length && j + 1 < ys.length ? at((s + xs[i + 1]) / 2, (y + ys[j + 1]) / 2) : null)));
  const uv = (a) => a.map(([s, y]) => [s, y]);
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
    const c = D[i][j], [a, b, y, Y] = [xs[i], xs[i + 1], ys[j], ys[j + 1]]; if (!c.skip) Q(M, P(b, y, c.d), P(a, y, c.d), P(a, Y, c.d), P(b, Y, c.d), c.c || PL, uv([[b, y], [a, y], [a, Y], [b, Y]]).map((q) => [q[0], c.dark ? -9 : q[1]]));
    const R = i + 2 < xs.length ? D[i + 1][j] : null, U = j + 2 < ys.length ? D[i][j + 1] : null;
    // the cheeks where two depths meet
    if (R && Math.abs(R.d - c.d) > 0.004) { const [lo, hi] = [Math.min(R.d, c.d), Math.max(R.d, c.d)], q = [P(b, y, lo), P(b, y, hi), P(b, Y, hi), P(b, Y, lo)], k = (hi > 0.3 ? '#7d776b' : REV), t = [[b, y], [b, y], [b, Y], [b, Y]]; if (R.d > c.d) Q(M, q[1], q[0], q[3], q[2], k, t); else Q(M, ...q, k, t); }
    if (U && Math.abs(U.d - c.d) > 0.004) { const [lo, hi] = [Math.min(U.d, c.d), Math.max(U.d, c.d)], q = [P(b, Y, lo), P(a, Y, lo), P(a, Y, hi), P(b, Y, hi)], t = [[b, Y], [a, Y], [a, Y], [b, Y]]; if (U.d > c.d) Q(M, ...q, '#cfc8b8', t); else Q(M, q[3], q[2], q[1], q[0], '#7f7a6e', t); }
  }
  // the heads of the arches: the wall round a pointed curve, and the curve's own depth
  for (const { c, half, top, d } of ARCHES) for (const s of [-1, 1]) for (let i = 0; i + 1 < half.length; i++) {
    const [h, y] = half[i], [H, Y] = half[i + 1], a = c + s * h, b = c + s * H, lip = 0.05, L = [P(a, y, lip), P(a, top, lip), P(b, top, lip), P(b, Y, lip)], t = [[a, y], [a, top], [b, top], [b, Y]]; if (s > 0) Q(M, L[0], L[3], L[2], L[1], PL, [t[0], t[3], t[2], t[1]]); else Q(M, L[3], L[0], L[1], L[2], PL, [t[3], t[0], t[1], t[2]]);
    const q = [P(a, y, lip), P(b, Y, lip), P(b, Y, d), P(a, y, d)], k = d > 0.5 ? '#8d877b' : '#a59f91'; Q(M, ...q, k, t); Q(M, q[1], q[0], q[3], q[2], k, t);
  }
  return P;
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), D = new Mould(), P = front(M), bar = (s0, s1, y0, y1, d0, d1, c) => { const a = P((s0 + s1) / 2, (y0 + y1) / 2, 0), ox = -a[0] - (s0 + s1) / 2, oy = a[1] - (y0 + y1) / 2; D.box(-(s1 + ox), -(s0 + ox), y0 + oy, y1 + oy, d0 + a[2], d1 + a[2], c, { bottom: true }); };
  // the body behind the front, plain
  Q(M, [-W0, -0.3, 0.02], [-W0, -0.3, B.d], [-W0, EAVE, B.d], [-W0, EAVE, 0.02], PL);
  Q(M, [-W1, -0.3, B.d], [-W1, -0.3, 0.02], [-W1, EAVE, 0.02], [-W1, EAVE, B.d], PL);
  Q(M, [-W0, -0.3, B.d], [-W1, -0.3, B.d], [-W1, EAVE, B.d], [-W0, EAVE, B.d], '#c8bca2');
  // the windows: closed ones behind dark boarded shutters or reed blinds in a thin frame, their boards uneven; two stand open, one leaf folded back
  for (const w of BAYS) {
    const { s0, s1, y0, y1, open } = w, W = s1 - s0, n = 7; for (const s of [s0, s1 - 0.045]) bar(s, s + 0.045, y0, y1, 0.13, 0.2, WOOD); bar(s0, s1, y1 - 0.05, y1, 0.13, 0.2, WOOD); bar(s0 - 0.04, s1 + 0.04, y0 - 0.05, y0, -0.02, 0.2, '#cdc1a6');
    const leaf = (a, b) => { for (let i = 0; i < n; i++) { const t = (b - a) / n, k = 0.92 + 0.13 * Math.sin(i * 5.3 + s0 * 7); bar(a + i * t + 0.004, a + (i + 1) * t - 0.004, y0 + 0.02 + 0.012 * Math.sin(i * 3 + s0), y1 - 0.05, 0.17 + 0.006 * (i % 2), 0.21, [0.135 * k, 0.123 * k, 0.1 * k]); } for (const y of [y0 + 0.3, (y0 + y1) / 2, y1 - 0.35]) bar(a, b, y, y + 0.05, 0.155, 0.18, SHUT); };
    if (!open) leaf(s0 + 0.045, s1 - 0.045); else { leaf(s0 + 0.045, s0 + W * 0.34); bar(s0 + W * 0.36, s0 + W * 0.4, y0, y1 - 0.05, 0.02, 0.2, '#a99f8a'); }
  }
  // the great arch's door: open, dark within, its pale worn frame, a stone sill; the vent over it
  bar(-0.56, -0.49, 0.32, 2.22, 0.12, 0.34, '#a59a82'); bar(0.44, 0.51, 0.32, 2.22, 0.12, 0.34, '#a59a82'); bar(-0.56, 0.51, 2.2, 2.28, 0.1, 0.34, '#4c4031'); bar(-0.66, 0.62, 0.1, 0.33, -0.12, 0.4, '#b7ab91'); bar(-0.62, 0.6, -0.2, 0.1, -0.4, 0.2, '#a4987d');
  for (const [s, y, w, h] of HOLES) bar(s - w / 2, s + w / 2, y - h / 2, y + h / 2, -0.004 + (Math.abs(s) < 0.2 && y < 4 ? 0.21 : 0), 0.24, DARK);
  // the eave: a thin pale board on short poles, over it the mud of the roof swelling between the spouts
  const E = 46, L = W1 - W0 + 0.6, dip = (s) => SPOUTS.reduce((m, [q]) => Math.min(m, 1 - 0.75 * Math.exp(-((s - q) ** 2) / 0.09)), 1), high = (s) => 0.2 + 0.13 * dip(s) * (1 + 0.5 * Math.sin(s * 0.9 + 1)) + 0.03 * Math.sin(s * 3.1);
  for (let i = 0; i < E; i++) { const a = W0 - 0.3 + L * i / E, b = W0 - 0.3 + L * (i + 1) / E, sag = (s) => EAVE - 0.02 - 0.05 * Math.sin((s - W0) * 0.55) * 0.6 - 0.05 * (1 - dip(s)), y = [sag(a), sag(b)], h = [high(a), high(b)], q = (s, Y, d) => [-s, Y, d];
    Q(M, q(b, y[1], -0.42), q(a, y[0], -0.42), q(a, y[0] + 0.12, -0.44), q(b, y[1] + 0.12, -0.44), '#c9c1ae', [[b, 20], [a, 20], [a, 20], [b, 20]]); Q(M, q(a, y[0], -0.42), q(b, y[1], -0.42), q(b, y[1], 0.05), q(a, y[0], 0.05), '#5f5a4f', [[a, 20], [b, 20], [b, 20], [a, 20]]);
    Q(M, q(b, y[1] + 0.12, -0.44), q(a, y[0] + 0.12, -0.44), q(a, y[0] + h[0] * 0.8, -0.3), q(b, y[1] + h[1] * 0.8, -0.3), '#9c8a6b'); Q(M, q(b, y[1] + h[1] * 0.8, -0.3), q(a, y[0] + h[0] * 0.8, -0.3), q(a, y[0] + h[0], 0.4), q(b, y[1] + h[1], 0.4), '#a39171'); Q(M, q(b, y[1] + h[1], 0.4), q(a, y[0] + h[0], 0.4), q(a, EAVE + 0.16, B.d + 0.3), q(b, EAVE + 0.16, B.d + 0.3), '#a6957a'); }
  for (const s of [W0 - 0.3, W1 + 0.3]) M.box(-s - 0.02, -s + 0.02, EAVE - 0.03, EAVE + 0.2, -0.42, B.d + 0.3, '#a59474', { bottom: true });
  for (const [s, len, w] of SPOUTS) { D.box(-s - w, -s + w, EAVE - 0.12, EAVE + 0.02, -0.4 - len, 0.1, '#d6ccb4', { bottom: true }); Q(D, [-s + w * 0.8, EAVE - 0.4 * (len + 0.3), -0.38 - len * 0.6], [-s - w * 0.8, EAVE - 0.4 * (len + 0.3), -0.38 - len * 0.6], [-s - w, EAVE - 0.05, -0.4 - len], [-s + w, EAVE - 0.05, -0.4 - len], '#dcd3bd'); }
  // the hut on the roof with its dark slatted opening
  { const [a, b, y, Y] = [-7.75, -6.34, EAVE + 0.1, 9.28], z = 0.75; for (const [p, q, r, s, d0, d1] of [[a, a + 0.28, y, Y, z, z + 1.5], [b - 0.2, b, y, Y, z, z + 1.5], [a, b, Y - 0.2, Y, z, z + 1.5], [a, b, y, 8.42, z, z + 1.5]]) M.box(-q, -p, r, s, d0, d1, '#c4b89d', { bottom: true }); M.box(-b, -a, y, Y, z + 1.3, z + 1.5, '#c4b89d'); D.box(-b + 0.15, -a - 0.2, y, Y - 0.15, z + 0.35, z + 0.4, DARK); for (let i = 0; i < 8; i++) D.box(-b + 0.15, -a - 0.2, 8.45 + i * 0.085, 8.475 + i * 0.085, z + 0.2, z + 0.3, '#54483a', { bottom: true }); M.box(-b - 0.05, -a + 0.05, Y, Y + 0.07, z - 0.08, z + 1.6, '#b0a283', { bottom: true }); }
  // the lower wing at the right (its top 3.9 m), whitened below; a yard wall at the left
  M.box(-W1 - 7.6, -W1, -0.3, 3.86, 0.55, 7.6, '#cfc4aa').box(-W1 - 7.8, -W1, 3.86, 4.0, 0.36, 7.8, '#a7967a', { bottom: true }).box(-W1 - 7.6, -W1, -0.3, 2.1, 0.5, 0.56, '#ddd5c3').box(-W0, -W0 + 6.5, -0.3, 3.95, 1.9, 2.4, '#c5b99e').box(-W0, -W0 + 6.6, 3.95, 4.08, 1.78, 2.52, '#a7967a', { bottom: true });
  for (const [s, w, y0, y1] of [[W1 + 1.45, 0.28, 1.05, 2.05], [W1 + 2.25, 0.78, 0, 2.05], [W1 + 2.45, 0.24, 2.2, 3.15], [W1 + 3.75, 0.42, 1.0, 2.02], [W1 + 5.6, 0.42, 1.0, 2.0]]) { D.box(-s - w / 2, -s + w / 2, y0, y1, 0.47, 0.52, DARK, { bottom: true }); D.box(-s - w / 2 - 0.05, -s + w / 2 + 0.05, y0 - 0.07, y0, 0.4, 0.55, '#b9ad92'); if (y1 - y0 > 1.5) for (let i = 0; i < 5; i++) D.box(-s - w / 2 + w * i / 5 + 0.006, -s - w / 2 + w * (i + 1) / 5 - 0.006, y0, y1 - 0.05, 0.455, 0.48, i % 2 ? '#4a3b2b' : '#554533'); }
  const m = M.mesh(plaster(S), { name: 'walls' }), d = D.mesh(matt(S, 'mansiontrim', { grain: 0.18, size: 0.9 }), { name: 'openings' }); G.add(m, d); G.position.set(B.x, 0, B.z); G.rotation.y = B.turn;
  // two oil lamps by the door: invented, the print shows daylight
  const O = new Mould(); for (const s of [-0.95, 0.95]) O.lathe(-s, 0.06, [[0.05, 1.59], [0.075, 1.65], [0.06, 1.83], [0.02, 1.89]], '#f3e2b8', 8); const lm = matt(S, 'oil', { grain: 0, lamp: 0 }), k = lm.onBeforeCompile; lm.onBeforeCompile = (s, r) => { k(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.55, 0.18) * uLamp * (2.2 + 0.3 * sin(uTime * 9.0));\n#include <opaque_fragment>'); }; G.add(O.mesh(lm, { cast: false }));
  S.lamps.push({ x: B.x, z: B.z - 1.6, r: 11, k: 0.75 }, { x: B.x - 3, z: B.z - 6, r: 9, k: 0.25 }); G.userData.solids = [m, d]; return G;
}
