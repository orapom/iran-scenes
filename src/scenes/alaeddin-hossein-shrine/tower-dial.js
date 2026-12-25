// The clock tower's dial (a near photo of the south side, SOURCES.md 3164-1): a white disc on clouded grey glass, held by dark bars that run out from its rim, one to each corner,
// a pair to either side and a short one above; an inner ring, twelve marks, Persian upright figures, dark hands with broad tails, rust under the hub; round it a white bevelled frame.
import { Path, Shape, ShapeGeometry, Vector2 } from 'three';
import { Bag, box, face, quads } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tower-dial', name: { fa: 'صفحهٔ ساعت برج', en: "The clock tower's dial" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.6, d: 0.16, h: 1.6 },
  sources: ['shrine channel 3164-1; os1987 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#pass-25'], budget: { tris: 60, textures: 1 },
};
export const DIAL = { w: 1.6, rim: 0.16, deep: 0.12 };
export function dialSheet(k = 1) {   // the opening inside the frame, 1.28 m square
  const N = Math.round(768 * k), [c, g] = canvas(N, N), R = rng(12), T = Math.PI * 2; g.fillStyle = '#6f6e6c'; g.fillRect(0, 0, N, N); for (let i = 0; i < 260; i++) { const x = R() * N, y = R() * N, r = (0.01 + R() * 0.09) * N; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${i % 2 ? '168,164,156' : '40,38,38'},0.16)`); q.addColorStop(1, 'rgba(90,90,90,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(30,30,32,0.35)'; g.lineWidth = 1; for (let i = 0; i < N; i += N / 96) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, N); g.moveTo(0, i); g.lineTo(N, i); g.stroke(); }
  g.translate(N / 2, N / 2); g.scale(N / 1.28, N / 1.28); g.strokeStyle = '#1b1a1c'; g.lineWidth = 0.024; for (const a of [45, 135, 225, 315]) { g.beginPath(); g.moveTo(Math.cos(a * T / 360) * 0.5, Math.sin(a * T / 360) * 0.5); g.lineTo(Math.cos(a * T / 360) * 0.92, Math.sin(a * T / 360) * 0.92); g.stroke(); } for (const s of [-1, 1]) for (const y of [-0.168, 0.168]) { g.beginPath(); g.moveTo(s * 0.5, y); g.lineTo(s * 0.66, y); g.stroke(); } g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0, -0.66); g.stroke();
  g.fillStyle = '#e6e5ea'; g.beginPath(); g.arc(0, 0, 0.576, 0, T); g.fill(); g.strokeStyle = '#26262a'; g.lineWidth = 0.011; g.stroke(); g.lineWidth = 0.021; g.beginPath(); g.arc(0, 0, 0.344, 0, T); g.stroke();
  g.fillStyle = '#1d1a20'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * T); g.fillRect(-0.012, -0.566, 0.024, 0.056); g.restore(); } g.font = '700 0.112px "Vazirmatn", "Geeza Pro", Tahoma, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['۱۲', '۱', '۲', '۳', '٤', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱'].forEach((n, i) => { g.save(); g.translate(Math.sin(i / 6 * Math.PI) * 0.45, -Math.cos(i / 6 * Math.PI) * 0.45); g.scale(1, 1); g.fillText(n, 0, 0.008); g.restore(); });
  { const q = g.createRadialGradient(0, 0.05, 0, 0, 0.05, 0.13); q.addColorStop(0, 'rgba(122,90,68,0.75)'); q.addColorStop(1, 'rgba(122,90,68,0)'); g.fillStyle = q; g.fillRect(-0.14, -0.1, 0.28, 0.32); }
  const hand = (turn, l, w, fat) => { g.save(); g.rotate(turn * T); g.fillStyle = '#343036'; g.beginPath(); g.moveTo(-0.03, 0.144); g.lineTo(0.03, 0.144); g.lineTo(0.014, 0); if (fat) g.lineTo(w / 2, -l * 0.62); else g.lineTo(w / 2, -l * 0.3); g.lineTo(0, -l); if (fat) g.lineTo(-w / 2, -l * 0.62); else g.lineTo(-w / 2, -l * 0.3); g.lineTo(-0.014, 0); g.fill(); g.restore(); }; hand((9 + 22 / 60) / 12, 0.352, 0.064, true); hand(22 / 60, 0.56, 0.034, false); g.fillStyle = '#26232a'; g.beginPath(); g.arc(0, 0, 0.036, 0, T); g.fill(); return tex(c, false);
}
// into the bag: face to +z, its middle at (x, y), the wall at z
export function dial(S, M, x, y, z = 0) {
  const a = DIAL.w / 2, b = a - DIAL.rim, i = b + 0.05, F = 0.11, sq = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]]; S.add(M.dial, face(sq(b).map(([p, q]) => [x + p, y + q]), [], { u0: x - b, su: 2 * b, v0: y - b, sv: 2 * b }).translate(0, 0, z + 0.012));
  const s = new Shape(sq(a).map(([p, q]) => new Vector2(p, q))); s.holes.push(new Path(sq(i).map(([p, q]) => new Vector2(p, q)))); S.add(M.dialRim, new ShapeGeometry(s).toNonIndexed().translate(x, y, z + F));
  for (let k = 0; k < 4; k++) { const [p0, q0] = sq(1)[k], [p1, q1] = sq(1)[(k + 1) % 4], n = [(p0 + p1) / 2, (q0 + q1) / 2], P = (r, e, d) => [x + (e ? p1 : p0) * r, y + (e ? q1 : q0) * r, z + d], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; S.add(M.dialRim, quads([[P(b, 0, 0.012), P(b, 1, 0.012), P(i, 1, F), P(i, 0, F), [-n[0] * 0.8, -n[1] * 0.8, 0.5], uv], [P(a, 0, F), P(a, 1, F), P(a, 1, 0), P(a, 0, 0), [n[0], n[1], 0], uv]])); }
}
export function build(ctx) { const { M } = shared(ctx), S = new Bag('tower-dial'); dial(S, M, 0, 0.8); S.add(M.cream, box(-1, 1, -0.2, 1.8, -0.1, 0)); return S.group(); }
