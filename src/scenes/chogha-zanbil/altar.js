// The round altars on the axes of the south-west, north-west and north-east gates: a drum of fired brick on two low round steps,
// with an arched niche let into the side away from the ziggurat (photo w32). Proportions from the photograph; the size of the
// drum follows from the site plan's circle. Whole, it is taken to end in a cornice with a flat top (inferred).
import { Mason, M } from './mason.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/altar', name: { fa: 'محراب گرد', en: 'Round altar' }, kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 7, d: 7, h: 2.7 }, sources: ['NOTES.md#courts'], budget: { tris: 2400 },
};
const R = 2.45, Y0 = 0.72, LOW = 1.32, HIGH = 2.72, NW = 0.46, NY = 1.62, DEEP = 0.5;   // drum; the top of its foot, of its low and its high half; the arched niche: half its width, its crown, its depth
const D = Math.PI / 180, pol = (a, r) => [Math.sin(a * D) * r, Math.cos(a * D) * r];   // angles in degrees from the side that looks away from the ziggurat (+z) towards +x
export const turn = (x, z) => (Math.abs(x) > Math.abs(z) ? (x > 0 ? -90 : 90) : z > 0 ? 0 : 180);
// where the fire of the finished altar burns: on its low half, before the straight wall
export function hearthOf([x, z]) { const a = turn(x, z) * D, u = -0.95, v = -0.95; return [x + u * Math.cos(a) - v * Math.sin(a), LOW + 0.1, z + u * Math.sin(a) + v * Math.cos(a)]; }

// a solid over an outline of points in the order of rising angle: its sides (where `side(i)` allows) and its top as a fan about `c`
function block(m, P, y0, y1, o, side = () => true, c = [0, 0]) {
  let s = 0; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], nn = (p) => { const r = Math.hypot(...p); return a[2] || b[2] ? n : [p[0] / r, 0, p[1] / r]; };
    if (side(i)) m.quad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [nn(a), nn(b), nn(b), nn(a)], [[s, y0], [s + l, y0], [s + l, y1], [s, y1]], o); s += l;
    const C = [c[0], y1, c[1]]; m.quad([C, [a[0], y1, a[1]], [b[0], y1, b[1]], C], [0, 1, 0], [c, [a[0], a[1]], [b[0], b[1]], c], { ...o, foot: undefined }); }
}
const arcTo = (a, b, r) => { const n = Math.max(1, Math.round((b - a) / 7)); return Array.from({ length: n + 1 }, (_, i) => pol(a + (b - a) * i / n, r)); };
// a recess stepped back twice, open at the top (photo w37)
const notch = (c) => { const t = c * D, at = (s, d) => [Math.cos(t) * s + Math.sin(t) * d, -Math.sin(t) * s + Math.cos(t) * d, 1]; return [[-0.5, 2.4], [-0.5, 2.22], [-0.32, 2.22], [-0.32, 2.02], [0.32, 2.02], [0.32, 2.22], [0.5, 2.22], [0.5, 2.4]].map(([s, d]) => at(s, d)); };

// the drum is cut by a straight wall through its middle, at 45 degrees to the gate's axis: one half stands high, with arched niches outwards and to one side;
// the other is a low platform with a stepped recess towards the stair and one towards the other side (photos f73, w37 - printed the wrong way round -, w32, r01).
// `low`: the altar of photo r08, of which no more than the platform's height is left
export function altar(m, x, z, now, low = false) {
  const top = HIGH - (now ? 0.1 : 0), was = m.mat, o = { foot: 0, lamp: now ? 0 : 0.8 }; m.mat = M.brick;
  m.turned(x, z, [[3.5, 0], [3.5, 0.2], [3.2, 0.2], [3.2, Y0], [R - 0.5, Y0]], { seg: 48, hard: true });
  m.at(x, z, turn(x, z));
  m.each((g, f) => g.fn(f, -R, R, -R, R, (a, b) => (Math.hypot(a, b) < R ? (a + b > 0 && !low ? top : LOW) : -1e9)));
  const q = m.quiet; m.quiet = true;
  const L = [...arcTo(135, 168, R), ...notch(180), ...arcTo(192, 258, R), ...notch(270), ...arcTo(282, 315, R)]; block(m, L, Y0, LOW, o);
  if (low) block(m, [...arcTo(-45, -12, R), ...notch(0), ...arcTo(12, 78, R), ...notch(90), ...arcTo(102, 135, R)], Y0, LOW - 0.03, o);
  else {
    const a0 = Math.asin(NW / R) / D, H = [...arcTo(-45, -a0, R), ...arcTo(-a0, a0, R).slice(1), ...arcTo(a0, 90 - a0, R).slice(1), ...arcTo(90 - a0, 90 + a0, R).slice(1), ...arcTo(90 + a0, 135, R).slice(1)], ang = (p) => Math.atan2(p[0], p[1]) / D;
    block(m, H, Y0, top, o, (i) => { const c = (ang(H[i]) + ang(H[i + 1])) / 2; return Math.abs(c) > a0 && Math.abs(c - 90) > a0; });
    // the straight wall over the low half
    const [e, f] = [pol(-45, R), pol(135, R)], k = -Math.SQRT1_2; m.quad([[f[0], LOW - 0.05, f[1]], [e[0], LOW - 0.05, e[1]], [e[0], top, e[1]], [f[0], top, f[1]]], [k, 0, k], [[0, LOW], [2 * R, LOW], [2 * R, top], [0, top]], o);
    for (const d of [0, -90]) { m.at(0, 0, d); niche(m, top, o); m.back(); }
    if (!now) { m.quiet = true; const C = [...arcTo(-45, 135, R + 0.12), [-pol(-45, 0.09)[1] + pol(135, R + 0.12)[0], pol(135, R + 0.12)[1] - 0.09, 1], [pol(-45, R + 0.12)[0] - 0.09, pol(-45, R + 0.12)[1] - 0.09, 1], [...pol(-45, R + 0.12), 1]]; block(m, C, top, top + 0.2, o, undefined, [0.3, 0.3]);
      // its underside, a hand wide, round the arc and along the straight wall
      const under = (a, b, c, d) => m.quad([[a[0], top, a[1]], [b[0], top, b[1]], [c[0], top, c[1]], [d[0], top, d[1]]], [0, -1, 0], [[0, 0], [0.4, 0], [0.4, 0.12], [0, 0.12]], { ao: 0.76 }), I = arcTo(-45, 135, R - 0.03), O = arcTo(-45, 135, R + 0.12);
      for (let i = 0; i + 1 < I.length; i++) under(I[i], I[i + 1], O[i + 1], O[i]);
      const w0 = O[0], w1 = O[O.length - 1]; under([w1[0] + 0.06, w1[1] + 0.06], [w0[0] + 0.06, w0[1] + 0.06], C[C.length - 2], C[C.length - 3]); }
    else m.rag(-3.0, -2.35, Y0 - 0.02, Y0 + 0.42, 0.2, 1.1, { amp: 0.2, piece: 0.5 });   // a low remnant at the drum's foot (w32)
  }
  m.quiet = q; m.back(); m.mat = was;
}
// the arched niche in the high half, looking along +z, in a frame a finger's breadth proud of the drum (w32)
function niche(m, top, o) {
  const ys = Y0 + NY - NW, arc = (s) => ys + Math.sqrt(Math.max(0, NW * NW - s * s)), K = 10, zf = (s) => Math.sqrt(R * R - s * s), zb = R - DEEP;
  const strip = (a, b, ya, yb, yc) => { const p = (t, y) => [Math.sin(t) * R, y, Math.cos(t) * R], n = (t) => [Math.sin(t), 0, Math.cos(t)]; m.quad([p(a, ya), p(b, yc), p(b, yb), p(a, yb)], [n(a), n(b), n(b), n(a)], [[a * R, ya], [b * R, yc], [b * R, yb], [a * R, yb]], o); };
  for (let i = 0; i < K; i++) {
    const s0 = -NW * Math.cos(Math.PI * i / K), s1 = -NW * Math.cos(Math.PI * (i + 1) / K); strip(Math.asin(s0 / R), Math.asin(s1 / R), arc(s0), top, arc(s1));
    const am = Math.PI * (i + 0.5) / K; m.quad([[s0, arc(s0), zf(s0)], [s0, arc(s0), zb], [s1, arc(s1), zb], [s1, arc(s1), zf(s1)]], [Math.cos(am), -Math.sin(am), 0], [[0, s0], [DEEP, s0], [DEEP, s1], [0, s1]], { ao: 0.6 });
    m.quad([[s0, Y0, zb], [s1, Y0, zb], [s1, arc(s1), zb], [s0, arc(s0), zb]], [0, 0, 1], [[s0, Y0], [s1, Y0], [s1, arc(s1)], [s0, arc(s0)]], { ao: 0.72, foot: Y0 });
  }
  for (const g of [-1, 1]) m.box(g < 0 ? -NW - 0.1 : NW, g < 0 ? -NW : NW + 0.1, Y0, ys, zb, zf(NW) + 0.005, { faces: g < 0 ? 'E' : 'W', ao: 0.75, foot: Y0 });
  m.box(-NW, NW, Y0 - 0.1, Y0 + 0.05, zb, R, { faces: 'St', ao: 0.8 });
  const F = 0.21, r1 = R + 0.018, path = [[-1, 0, Y0], ...Array.from({ length: 13 }, (_, i) => [-Math.cos(Math.PI * i / 12), Math.sin(Math.PI * i / 12), ys]), [1, 0, Y0]], pt = ([c, s, y], w) => [c * (NW + w), y + s * (NW + w)], on = ([u, y], r) => { const a = u / R; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let i = 0; i + 1 < path.length; i++) { const a = pt(path[i], 0), b = pt(path[i + 1], 0), c = pt(path[i + 1], F), d = pt(path[i], F), mid = (a[0] + b[0]) / 2 / R; m.quad([on(d, r1), on(a, r1), on(b, r1), on(c, r1)], [Math.sin(mid), 0, Math.cos(mid)], [d, a, b, c], o);
    const n = [(c[0] + d[0]) / 2, i === 0 || i === path.length - 2 ? 0 : (c[1] + d[1]) / 2 - ys, 0], l = Math.hypot(...n); m.quad([on(d, R - 0.02), on(d, r1), on(c, r1), on(c, R - 0.02)], n.map((v) => v / l), [[0, d[1]], [0.07, d[1]], [0.07, c[1]], [0, c[1]]], { ao: 0.8 }); }
}
export function build() { const m = new Mason({}); altar(m, 0, 0.001, true); return m.mesh(masonry({ age: 1 })); }
