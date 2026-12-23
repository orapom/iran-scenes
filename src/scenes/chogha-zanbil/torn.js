// A face of the ziggurat's core where the facing has been torn off: solid courses of broken brick leaning back, every brick
// standing out or sunk by a different amount, with a ragged top (the two bands on the south-west, photo r51).
//   torn(m, { d0, y0, d1, y1, s0, s1 })   foot at distance d0 and height y0, top at d1, y1; s along the side
import { simplex2 } from './noise.js';
import { M, COURSE } from './mason.js';

const n = simplex2(9031), n2 = simplex2(77), clamp = (v) => Math.max(0, Math.min(1, v));
export function torn(m, { d0, y0, d1, y1, s0, s1, mud = 0.42, top, rough = 1, ledge = 0.3, ribs = 0, plain = false, back = 0 }) {   // top(s): an outline of its own; ribs: how far the old buttresses still show; plain: mostly whole brick
  const C = COURSE * 2, R = m.R, was = m.quiet, S = 0.3, nx = Math.max(2, Math.round((s1 - s0) / S)), ny = Math.max(2, Math.round((y1 - y0) / C)); m.quiet = true;
  const topAt = (s) => { if (top) return Math.min(y1, top(s) + n(s * 0.31, 3) * 0.22 + n(s * 1.3, 9) * 0.12); const end = Math.min(s - s0, s1 - s); return y1 - 0.45 + n(s * 0.17, 3) * 0.6 + n(s * 0.7, 9) * 0.18 - Math.max(0, 1 - end / 2.2) * 1.5; };
  // one slumped face: broad hollows and bulges, ledges where a course held, small bites; under it all it leans back
  const face = (s, y) => { const t = clamp((y - y0) / (y1 - y0)), p = (y + 0.35 * n(s * 0.12, 5)) / 0.95, f = p - Math.floor(p); return d0 + (d1 - d0) * t + rough * (0.42 * n(s * 0.21, y * 0.34) + 0.2 * n2(s * 0.75, y * 0.9)) + 0.09 * n(s * 2.3, y * 3.1) * (0.15 + 0.85 * rough) + ribs * (Math.abs(((s + 100) / 3.8) % 2 - 1) < 0.5 ? 1 : 0) * clamp(0.7 + n2(s * 0.3, y * 0.25)) + ledge * (0.5 - f) * clamp(0.6 + n2(s * 0.15, y * 0.2)); };
  const P = []; for (let j = 0; j <= ny; j++) { const r = []; for (let i = 0; i <= nx; i++) { const s = s0 + (s1 - s0) * i / nx, T = Math.max(y0 + 0.25, topAt(s)), y = Math.min(y0 - 0.15 + (y1 - y0 + 0.15) * j / ny, T), over = y0 + (y1 - y0) * j / ny > T; r.push([s, y, face(s, y) - (over ? Math.min(1.4, (y0 + (y1 - y0) * j / ny - T) * 1.6) : 0)]); } P.push(r); }
  const N = (i, j) => { const a = P[j][Math.max(0, i - 1)], b = P[j][Math.min(nx, i + 1)], c = P[Math.max(0, j - 1)][i], e = P[Math.min(ny, j + 1)][i], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...k) || 1; return k.map((q) => q / l); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], q = c.map(([a, b]) => P[b][a]), t = j / ny, wet = n(q[0][0] * 0.33 + 20, q[0][1] * 0.22) + 0.35 * n2(q[0][0] * 1.7, q[0][1] * 0.8) + 0.5 * (0.35 - t), hol = clamp((face(q[0][0], q[0][1]) - d0 - (d1 - d0) * t + 0.6) / 1.1);
    m.quad(q, c.map(([a, b]) => N(a, b)), q.map((v) => [v[0], v[1]]), { mat: wet > 0.62 - mud ? M.mud : plain && n(q[0][0] * 0.4 + 50, q[0][1] * 0.8) < 0.7 ? M.brick : M.torn, foot: y0 - 1, ao: 0.76 + 0.24 * hol, lamp: 0.45 });
  }
  // a face that stands free is a wall: its body behind the sheet, so that it is whole from the other side too
  if (back) { m.quiet = was; for (let s = s0; s < s1 - 0.01; s += 0.8) { const e = Math.min(s1, s + 0.8); m.box(s, e, y0, Math.max(y0 + 0.3, Math.min(topAt(s), topAt(e)) - 0.04), Math.min(d0, d1) - back, Math.min(d0, d1) - 0.3, { faces: 'NEWSt', mat: M.brick, foot: y0 - 1 }); } m.quiet = true; }
  // the few bricks that still stand out by themselves, most of them along the ledges and the broken top
  for (let k = 0; k < (s1 - s0) * (y1 - y0) * 1.1; k++) { const s = s0 + 0.5 + (s1 - s0 - 1) * R(), T = topAt(s), y = Math.min(T - C, y0 + Math.floor(R() ** 0.7 * (y1 - y0) / C) * C); if (y < y0) continue; const d = face(s, y + C / 2) + 0.03 + R() * R() * 0.2, w = 0.2 + R() * 0.2; m.box(s, s + w, y, y + C * 0.85, d - 0.5, d, { mat: M.brick, faces: 'EWSt', foot: y0 - 1, ao: 0.78 + 0.22 * R(), lamp: 0.45 }); }
  m.quiet = was;
}
