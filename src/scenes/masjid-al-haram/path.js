// The rounded rectangle that every ring round the mataf follows (the Ottoman arcade, the expansion, the outer halls):
// the court's outline (plan.js COURT) grown outward by `grow` metres. `frames(grow, step)` walks it anticlockwise
// and gives a frame every `step` metres: position, the outward normal, the tangent and the angle about y.
import { COURT } from './plan.js';


export function outline(grow) {
  const hx = COURT.hx + grow, hz = COURT.hz + grow, r = COURT.r + grow, cz = COURT.cz;
  const segs = [];   // straight runs and quarter arcs, in order
  const corners = [[hx - r, hz - r, 0], [-(hx - r), hz - r, 1], [-(hx - r), -(hz - r), 2], [hx - r, -(hz - r), 3]];
  // start at the middle of the +x side, go toward +z (anticlockwise seen from above with -z north is not needed here;
  // the order only has to be continuous)
  const pts = [];
  const N = 10;
  const arc = (cx, czz, a0) => { for (let i = 0; i <= N; i++) { const a = a0 + (Math.PI / 2) * i / N; pts.push([cx + r * Math.cos(a), czz + r * Math.sin(a) + cz]); } };
  pts.push([hx, cz]); arc(hx - r, hz - r, 0); arc(-(hx - r), hz - r, Math.PI / 2); arc(-(hx - r), -(hz - r), Math.PI); arc(hx - r, -(hz - r), Math.PI * 1.5); pts.push([hx, cz]);
  void segs; void corners;
  return pts;
}

export function frames(grow, step) {
  const pts = outline(grow), out = [];
  let acc = 0, carry = step / 2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0); if (len < 1e-6) continue;
    const tx = (x1 - x0) / len, tz = (z1 - z0) / len;
    while (carry <= len) {
      const x = x0 + tx * carry, z = z0 + tz * carry;
      // outward normal: the tangent turned to the outside (the path runs counter-clockwise in x-z with +z "up" on paper)
      const nx = tz, nz = -tx;
      out.push({ x, z, nx, nz, tx, tz, ry: Math.atan2(nx, nz), s: acc + carry });
      carry += step;
    }
    carry -= len; acc += len;
  }
  return out;
}

// the perimeter as a closed polygon (for floors and bounds)
export function polygon(grow) { return outline(grow).slice(0, -1); }
