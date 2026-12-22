// A face of the ziggurat's core where the facing has been torn off: solid courses of broken brick leaning back, every brick
// standing out or sunk by a different amount, with a ragged top (the two bands on the south-west, photo r51).
//   torn(m, { d0, y0, d1, y1, s0, s1 })   foot at distance d0 and height y0, top at d1, y1; s along the side
import { simplex2 } from './noise.js';
import { M, COURSE } from './mason.js';

const n = simplex2(9031);
export function torn(m, { d0, y0, d1, y1, s0, s1 }) {
  const C = COURSE * 2, rows = Math.round((y1 - y0) / C), R = m.R, was = m.quiet; m.quiet = true;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * C, t = r / rows; let s = s0 - R() * 0.3;
    while (s < s1) {
      const w = 0.26 + R() * 0.3, c = s + w / 2, end = Math.min(c - s0, s1 - c), top = y1 - 0.55 + n(c * 0.23, 3) * 0.55 - Math.max(0, 1 - end / 1.6) * 1.2;
      if (y < top && R() > 0.03) {
        const d = d0 + (d1 - d0) * (t + n(c * 0.35, y * 0.7) * 0.16) + R() * R() * 0.3, h = C * (0.8 + 0.25 * R());
        m.box(s, s + w - 0.03 * R(), y - 0.02, y + h, d - 1.1, d, { mat: M.brick, faces: 'EWSt', foot: y0 - 1, ao: 0.62 + 0.38 * R(), lamp: 0.45 });
      }
      s += w;
    }
  }
  m.quiet = was;
}
