// A pair of woven reed panniers (khorjin baskets) slung over the saddle, heaped with greens, straw, fruit or earth.
import { COL, mix } from '../tack.js';
import { saddle } from './saddle.js';
const FILL = { greens: [[0.1, 0.17, 0.045], [0.17, 0.24, 0.07]], straw: [[0.55, 0.41, 0.17], [0.65, 0.52, 0.25]], pomegranates: [[0.36, 0.05, 0.03], [0.5, 0.15, 0.06]], earth: [[0.2, 0.14, 0.09], [0.26, 0.19, 0.125]] };
export function build(G, B, lv, { fill = ['greens', 'straw'], size = 1, ...o } = {}) {
  saddle(G, B, lv, o); const n = lv > 1 ? 7 : lv ? 14 : 30, zc = (B.z0 + B.z1) / 2, y0 = B.y - 0.17 * size, H = 0.38 * size;
  [-1, 1].forEach((s, w) => {
    const X = s * (B.side + 0.02), P = [[0.001, 0], [0.15, 0], [0.172, 0.03], [0.19, 0.12], [0.2, 0.22], [0.207, 0.31], [0.222, 0.36], [0.225, 0.385], [0.205, 0.385], [0.19, 0.33]].map(([r, h]) => [r * size, h * size]);
    G.kind = 2; G.lathe(X, zc, y0, P, COL.reed, n, { sz: 1.28, sx: 0.9, tone: (t, i) => (i === 6 || i === 7 ? 0.75 : i % 2 ? 1 : 0.86) * (0.92 + 0.08 * Math.sin(t * 5 + s)) });
    const F = FILL[fill[w % fill.length]] || FILL.straw, lump = fill[w % fill.length] === 'pomegranates' ? 0.05 : 0.03; G.kind = 0;
    if (lv) G.lathe(X, zc, y0 + H * 0.9, [[0.2, 0], [0.16, 0.09], [0.08, 0.13], [0.001, 0.14]].map(([r, h]) => [r * size, h * size]), F[0], n, { sz: 1.28, sx: 0.9 });
    else if (lump === 0.05) { let q = 3; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.165, x = X + Math.cos(a) * d * 0.9, z = zc + Math.sin(a) * d * 1.28, r = 0.036 + R() * 0.01, y = y0 + H * 0.88 + 0.11 * (1 - (d / 0.175) ** 2); G.lathe(x, z, y, [[0.001, 0], [r * 0.75, r * 0.35], [r, r], [r * 0.72, r * 1.68], [r * 0.2, r * 2], [r * 0.24, r * 2.3]], mix(F[0], F[1], R()), 7); } }
    else {   // loose stalks and leaves over a heaped core
      G.sheet(7, 22, (u, v) => { const t = v * 6.28319, r = 0.2 * size * (1 - u), b = 1 + 0.12 * Math.sin(t * 5 + u * 9) + 0.08 * Math.sin(t * 11 - u * 13); return { p: [X + r * 0.9 * b * Math.cos(t), y0 + H * 0.9 + 0.15 * size * Math.sin(u * 1.57) * (0.86 + 0.2 * Math.sin(t * 4 + u * 7)), zc + r * 1.28 * b * Math.sin(t)], c: mix(F[0], F[1], 0.5 + 0.5 * Math.sin(t * 13 + u * 21)) }; }, { from: [X, y0 + H * 0.6, zc] });
      let q = 7 + w; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, green = fill[w % fill.length] === 'greens';
      for (let i = 0; i < 90; i++) { const a = R() * 6.283, d = Math.sqrt(R()), x = X + Math.cos(a) * d * 0.17 * size, z = zc + Math.sin(a) * d * 0.24 * size, y = y0 + H * 0.9 + 0.13 * (1 - d * d), l = 0.06 + R() * 0.09, bx = Math.cos(a) * (0.3 + d) + R() - 0.5, bz = Math.sin(a) * (0.3 + d) + R() - 0.5, up = 0.25 + R() * 0.8, w2 = green ? 0.012 : 0.003, nn = [bz, 0.4, -bx]; G.quad([x - bz * w2, y, z + bx * w2], [x + bz * w2, y, z - bx * w2], [x + bx * l + bz * w2 * 0.4, y + up * l, z + bz * l], [x + bx * l - bz * w2 * 0.4, y + up * l, z + bz * l], nn, mix(F[0], F[1], R())); }
    }
    G.kind = 3; if (lv < 2) for (const z of [zc - 0.15, zc + 0.15]) G.rope([[s * 0.02, B.y + B.h + 0.085, z], [s * B.a * 0.8, B.y + B.h * 0.75 + 0.05, z], [X - s * 0.17 * size, y0 + H, z], [X - s * 0.17 * size, y0 + H * 0.7, z]], 0.009, COL.rope, lv ? 3 : 5);
  });
}
