// The memorial's kiosk: a square of four broad pointed arches in grey stone with a narrow panel across each corner,
// a white shell netted with dark lines closing over them to a ring, and a gilded dome of sixteen gores with a banded
// foot and a small finial. Sizes read off the long-lens photographs, scaled by its bearing width (NOTES.md, "Kiosk").
import { Kit } from './kit.js';
import { shared } from './shared.js';

export const meta = {
  id: 'pishkuh/kiosk', name: { fa: 'یادمان گنبد طلایی', en: 'Gold-domed memorial kiosk' }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 8.9, d: 8.9, h: 13.7 }, sources: ['places/pishkuh/NOTES.md#kiosk'], budget: { tris: 16000 },
};
const HS = 3.75, HW = 2.62, SP = 4.2, AP = 7.75, DEP = 0.75, PT = 4.75, R1 = 2.72;      // half the square, half an arch's width, springing, apex, depth, the corner panels' top, the ring
// half a pointed arch: from its foot at x = w up to the apex; k in 0..1
function arch(w, sp, ap, n = 16) {
  const P = [[w, 0], [w, sp]];
  for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t; P.push([q * q * q * w + 3 * q * q * t * w + 3 * q * t * t * w * 0.42, q * q * q * sp + 3 * q * q * t * (sp + (ap - sp) * 0.5) + 3 * q * t * t * (sp + (ap - sp) * 0.84) + t * t * t * ap]); }
  return P;
}
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(), full = (w, sp, ap) => { const a = arch(w, sp, ap); return [...a.map(([x, y]) => [x, y]), ...a.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };
  // the stepped floor
  const oct = (o) => { const a = HS + o, b = HW + o * 0.42; return [[a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b], [-b, -a], [b, -a]]; };
  const slab = (poly, y0, y1, m) => { K.flat(m, poly, y1); poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; K.face(m, [[q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]]]); }); };
  slab(oct(0.75), -0.2, 0.16, 'marble'); slab(oct(0.35), 0.16, 0.32, 'marble');
  const F = 0.32, out = full(HW, SP, AP), inn = full(HW - 0.46, SP - 0.05, AP - 0.62), oB = full(HW + 0.0, SP, AP), oC = full(HW - 0.08, SP, AP - 0.11), iB = full(HW - 0.38, SP, AP - 0.51);
  for (let s = 0; s < 4; s++) {
    const c = Math.cos(s * Math.PI / 2), n = Math.sin(s * Math.PI / 2), q = (x, y, z) => [x * c + z * n, y + F, -x * n + z * c];
    const strip = (m, A, B, za, zb, flip) => { for (let i = 0; i < A.length - 1; i++) { const p = [q(A[i][0], A[i][1], za), q(A[i + 1][0], A[i + 1][1], za), q(B[i + 1][0], B[i + 1][1], zb), q(B[i][0], B[i][1], zb)]; K.face(m, flip ? p.reverse() : p); } };
    strip('pier', out, inn, HS, HS); strip('pier', out, inn, HS - DEP, HS - DEP, true); strip('pier', inn, inn, HS, HS - DEP);            // front, back, soffit
    strip('pier', out, out, HS, HS - DEP, true);
    strip('line', oB, oC, HS + 0.02, HS + 0.02); strip('line', iB, inn, HS + 0.02, HS + 0.02);                                         // the dark lines at both edges
    // the corner panel between this arch and the next: a dark frame, a niche below, a board above (left plain)
    const ang = s * Math.PI / 2 + Math.PI / 4, px = Math.sin(ang), pz = Math.cos(ang), pd = (HS + HW) / Math.SQRT2, pw = (HS - HW) * Math.SQRT2;
    const pb = (m, u, y, d, w, h, t) => K.box(m, px * (pd + d) + pz * u, y + F, pz * (pd + d) - px * u, w, h, t, ang);
    for (const u of [-1, 1]) pb('dark', u * (pw / 2 - 0.08), 0, -0.14, 0.16, PT, 0.3);
    pb('dark', 0, PT - 0.16, -0.14, pw, 0.16, 0.3); pb('dark', 0, 2.45, -0.14, pw, 0.12, 0.26); pb('marble', 0, 0, -0.14, pw - 0.3, 0.7, 0.24);
    pb('boardWhite', 0, 2.57, -0.16, pw - 0.3, PT - 2.73, 0.12); pb('boardBlue', 0, 2.75, -0.08, pw - 0.62, 1.35, 0.04);
    for (const u of [-1, 1]) pb('pier', u * (pw / 2 - 0.27), 0.7, -0.16, 0.22, 1.35, 0.2); pb('pier', 0, 2.0, -0.16, pw - 0.3, 0.45, 0.2);
  }
  // the shell: from the arches' crests and the corner panels' tops, in to the ring under the dome
  const A = arch(HW, SP, AP).slice(1).filter((p) => p[1] >= PT || p[0] > HW - 0.05), bottom = [];
  const half = A.map(([x, y]) => [x, Math.max(y, PT)]);
  const side = [...half.map(([x, y]) => [-x, y]), ...half.slice(0, -1).reverse()];                                               // left foot, apex, right foot
  for (let s = 0; s < 4; s++) {
    const a0 = s * Math.PI / 2, c = Math.cos(a0), n = Math.sin(a0), foot = Math.atan2(HW, HS);
    for (const [x, y] of side) bottom.push({ x: x * c + (HS - 0.02) * n, z: -x * n + (HS - 0.02) * c, y, th: a0 + foot * (x / HW) });
    for (let k = 1; k < 6; k++) { const t = k / 6, xa = HW + (HS - HW) * t, za = HS - (HS - HW) * t; bottom.push({ x: xa * c + za * n, z: -xa * n + za * c, y: PT, th: a0 + foot + (Math.PI / 2 - 2 * foot) * t }); }
  }
  const nb = bottom.length, ns = 10, surf = (b, s, lift = 0) => { const h = 1 - Math.cos(s * Math.PI / 2), v = Math.sin(s * Math.PI / 2), ex = R1 * Math.sin(b.th), ez = R1 * Math.cos(b.th), y1 = 7.95 + 0.35 * Math.cos(2 * b.th) ** 2, r = Math.hypot(b.x, b.z); return [b.x + (ex - b.x) * h + b.x / r * lift, F + b.y + (y1 - b.y) * v + lift * 0.6, b.z + (ez - b.z) * h + b.z / r * lift]; };
  const P = [], I = [];
  for (let i = 0; i <= nb; i++) for (let k = 0; k <= ns; k++) P.push(...surf({ ...bottom[i % nb], th: bottom[i % nb].th }, k / ns));
  for (let i = 0; i < nb; i++) for (let k = 0; k < ns; k++) { const a = i * (ns + 1) + k, b = a + ns + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  K.mesh('shell', P, I);
  // its net of dark lines: from each corner panel's two edges, leaning in, crossing over the panel, and one beside each arch
  const at = (f) => { const i = ((f % nb) + nb) % nb, a = Math.floor(i), t = i - a, p = bottom[a], q = bottom[(a + 1) % nb]; let dt = q.th - p.th; if (dt < -3) dt += Math.PI * 2; return { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, y: p.y + (q.y - p.y) * t, th: p.th + dt * t }; };
  const line = (f, g, n = 14) => { const L = []; for (let i = 0; i <= n; i++) L.push(surf(at(f(i / n)), g(i / n), 0.035)); const Q = [], J = []; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], r = Math.hypot(p[0], p[2]) || 1, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], o = [p[0] / r * 0.7, 0.7, p[2] / r * 0.7]; let w = [d[1] * o[2] - d[2] * o[1], d[2] * o[0] - d[0] * o[2], d[0] * o[1] - d[1] * o[0]]; const l = Math.hypot(...w) || 1; w = w.map((v) => v / l * 0.05); Q.push(p[0] - w[0], p[1] - w[1], p[2] - w[2], p[0] + w[0], p[1] + w[1], p[2] + w[2]); if (i) { const k = i * 2; J.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); K.mesh('line', Q, J); };
  const m = nb / 4, S1 = side.length - 1;
  for (let s = 0; s < 4; s++) {
    const a = s * m + S1, b = (s + 1) * m, w = b - a;                                                                                // the panel's two edges
    line((t) => a + w * 1.55 * t, (t) => 0.02 + 0.98 * t); line((t) => b - w * 1.55 * t, (t) => 0.02 + 0.98 * t);
    line((t) => a - S1 * 0.30 * t * t, (t) => 0.05 + 0.95 * t); line((t) => b + S1 * 0.30 * t * t, (t) => 0.05 + 0.95 * t);
    line((t) => a - S1 * 0.30 + (w * 0.5 + S1 * 0.30) * t, (t) => 0.62 + 0.38 * t, 8); line((t) => b + S1 * 0.30 - (w * 0.5 + S1 * 0.30) * t, (t) => 0.62 + 0.38 * t, 8);
  }
  // the dome: sixteen flat gores, a darker band round its foot, seams
  const prof = (t) => { const y = 4.45 * t; return [t < 0.2 ? 2.72 + 0.06 * Math.sin(t / 0.2 * Math.PI / 2) : 2.78 * Math.pow(Math.max(0, 1 - Math.pow((t - 0.2) / 0.8, 1.75)), 0.78), 7.7 + F + y]; };
  const G = 16, T = 18, ring = (k, t) => { const [r, y] = prof(t), a = (k + 0.5) / G * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let k = 0; k < G; k++) for (let i = 0; i < T; i++) { const t0 = i / T, t1 = (i + 1) / T, a = ring(k, t0), b = ring(k + 1, t0), c = ring(k + 1, t1), d = ring(k, t1); K.face(i < 3 ? 'goldDark' : 'gold', i === T - 1 ? [a, b, c] : [a, b, c, d], 0.94 + 0.08 * ((k * 7) % 3) / 2); K.bar('goldDark', a, d, 0.022, 4); }
  const top = 12.15 + F; K.cyl('dark', 0, top - 0.1, 0, 0.05, 0.03, 0.7, 6); K.cyl('teal', 0, top + 0.45, 0, 0.05, 0.3, 0.4, 10, { cap: false }); K.cyl('boardWhite', 0, top + 0.85, 0, 0.38, 0.1, 0.14, 12);
  // under the shell: a white ceiling dish, and the low dark gravestones on the floor
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, b = (k + 1) / 24 * 6.2832, p = (t, r, y) => [Math.sin(t) * r, y + F, Math.cos(t) * r]; K.face('shell', [p(b, 2.7, 7.6), p(a, 2.7, 7.6), p(a, 1.4, 8.9), p(b, 1.4, 8.9)]); K.face('shell', [p(b, 1.4, 8.9), p(a, 1.4, 8.9), [0, 9.3 + F, 0]]); }
  for (let k = 0; k < 5; k++) { K.box('dark', -1.5 + k * 0.75, F, 0, 0.56, 0.22, 1.7, 0.0); K.box('marble', -1.5 + k * 0.75, F + 0.22, -0.6, 0.4, 0.05, 0.3); }
  const g = K.group(M); g.traverse((o) => { if (o.name === 'line') o.castShadow = false; });
  return g;
}
