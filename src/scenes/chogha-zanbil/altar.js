// The round altars on the axes of the south-west, north-west and north-east gates: a drum of fired brick on two low round steps,
// with an arched niche let into the side away from the ziggurat (photo w32). Proportions from the photograph; the size of the
// drum follows from the site plan's circle. Whole, it is taken to end in a cornice with a flat top (inferred).
import { Mason, M } from './mason.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/altar', name: { fa: 'محراب گرد', en: 'Round altar' }, kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 7, d: 7, h: 2.7 }, sources: ['NOTES.md#courts'], budget: { tris: 2400 },
};
const R = 2.45, Y0 = 0.72, H = 2.0, NW = 0.56, NY = 1.62, DEEP = 0.5;   // drum, its foot and height; the niche: half its width, its crown, its depth
export function altar(m, x, z, now) {
  const top = Y0 + H + (now ? -0.12 : 0), was = m.mat; m.mat = M.brick;
  m.turned(x, z, [[3.5, 0], [3.5, 0.2], [3.2, 0.2], [3.2, Y0], [R - 0.05, Y0]], { seg: 48, hard: true });
  m.each((g, f) => { const [cx, cz] = [x, z]; g.fn(f, x - R, x + R, z - R, z + R, (a, b) => (Math.hypot(a - cx, b - cz) < R ? top : -1e9)); });
  // the drum, turned so that its niche (local +z) looks away from the ziggurat
  m.at(x, z, Math.abs(x) > Math.abs(z) ? (x > 0 ? -90 : 90) : z > 0 ? 0 : 180);
  const q = m.quiet; m.quiet = true; const a0 = Math.asin(NW / R), n = 44, P = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  const strip = (a, b, ya, yb, yc = ya) => { const [xa, za] = P(a, R), [xb, zb] = P(b, R); m.quad([[xa, ya, za], [xb, yc, zb], [xb, yb, zb], [xa, yb, za]], [[Math.sin(a), 0, Math.cos(a)], [Math.sin(b), 0, Math.cos(b)], [Math.sin(b), 0, Math.cos(b)], [Math.sin(a), 0, Math.cos(a)]], [[a * R, ya], [b * R, yc], [b * R, yb], [a * R, yb]], { foot: 0, lamp: now ? 0 : 0.8 }); };
  const arc = (s) => Y0 + NY - NW + Math.sqrt(Math.max(0, NW * NW - s * s));
  for (let i = 0; i < n; i++) { const a = a0 + (6.28319 - 2 * a0) * i / n, b = a0 + (6.28319 - 2 * a0) * (i + 1) / n; strip(a, b, Y0, now ? top - 0.1 * ((i * 7) % 3 === 0 ? 1 : 0) : top); }
  const K = 10, zf = (s) => Math.sqrt(R * R - s * s), zb = R - DEEP; for (let i = 0; i < K; i++) {   // over the niche, and its soffit
    const s0 = -NW * Math.cos(Math.PI * i / K), s1 = -NW * Math.cos(Math.PI * (i + 1) / K); strip(Math.asin(s0 / R), Math.asin(s1 / R), arc(s0), top, arc(s1));
    const am = Math.PI * (i + 0.5) / K; m.quad([[s0, arc(s0), zf(s0)], [s0, arc(s0), zb], [s1, arc(s1), zb], [s1, arc(s1), zf(s1)]], [Math.cos(am), -Math.sin(am), 0], [[0, s0], [DEEP, s0], [DEEP, s1], [0, s1]], { ao: 0.6 });
    m.quad([[s0, Y0, zb], [s1, Y0, zb], [s1, arc(s1), zb], [s0, arc(s0), zb]], [0, 0, 1], [[s0, Y0], [s1, Y0], [s1, arc(s1)], [s0, arc(s0)]], { ao: 0.72, foot: Y0 });
  }
  for (const g of [-1, 1]) m.box(g < 0 ? -NW - 0.1 : NW, g < 0 ? -NW : NW + 0.1, Y0, Y0 + NY - NW, zb, zf(NW) + 0.005, { faces: g < 0 ? 'E' : 'W', ao: 0.75, foot: Y0 });
  m.box(-NW, NW, Y0 - 0.1, Y0 + 0.05, zb, R, { faces: 'St', ao: 0.8 });
  m.back();
  if (now) m.turned(x, z, [[R - 0.04, top - 0.1], [R - 0.3, top + 0.02], [0, top + 0.05]], { seg: 40 }); else m.turned(x, z, [[R, top - 0.02], [R + 0.16, top], [R + 0.16, top + 0.22], [0, top + 0.22]], { seg: 48 });
  m.quiet = q; m.mat = was;
}
export function build() { const m = new Mason({}); altar(m, 0, 0.001, true); return m.mesh(masonry({ age: 1 })); }
