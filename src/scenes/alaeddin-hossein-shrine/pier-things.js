// Lamps, windows and book shelves of the halls of square piers, each after its own picture: the tall lamp of rosy glass tulips (ls28, dh-pierhall-6), the timber windows under the ceiling (dh-hall-two, ls28), the long low
// shelf of prayer books and the tall narrow cases by the piers (dh-hall-two).
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { guard, rect } from './inner-kit.js';
import { inside } from './inside.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pier-things', name: { fa: 'لوستر لاله‌ای، پنجره‌ها و قفسه‌های تالار ستون‌ها', en: 'Tulip lamp, windows and shelves of the halls of piers' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.1, d: 2.1, h: 2.6 },
  sources: ['reference photos ls28, dh-pierhall-6, dh-hall-two (SOURCES.md)'], budget: { tris: 14000, textures: 2 },
};
const P = Math.PI, lathe = (L, n = 32) => new LatheGeometry(L.map(([r, y]) => new Vector2(r, y)), n);
// y: the lamp's lower rim; r: its radius. Seven rings of tulips on a cone as high as it is broad, under it a skirt of curling glass arms with drops, a dark dish with a pale glass in its middle, a bulb below
export function tulips(S, M, x, y, z, r, top) {
  const put = (m, g) => S.add(m, g.translate(x, y, z)), RING = [[1, 0.02, 24], [0.86, 0.26, 21], [0.71, 0.5, 18], [0.56, 0.74, 14], [0.42, 0.98, 11], [0.28, 1.22, 8], [0.14, 1.44, 5]];
  for (const [q, h, n] of RING) { const R = r * q, Y = h * r; put(M.brass, new TorusGeometry(R * 0.93, 0.009, 4, 36).rotateX(P / 2).translate(0, Y - 0.02, 0)); put(M.beadsW, lathe([[R * 0.93, Y - 0.02], [R * 0.86, Y + 0.13 * r]]));
    for (let i = 0; i < n; i++) { const a = (i + (q * 7 % 1)) / n * 2 * P, s = Math.sin(a) * R, c = Math.cos(a) * R; put(M.beadsW, new CylinderGeometry(0.05, 0.018, 0.1, 7, 1, true).translate(s, Y + 0.05, c)); put(M.tulip, new CylinderGeometry(0.066, 0.05, 0.065, 7, 1, true).translate(s, Y + 0.132, c)); put(M.candle, new SphereGeometry(0.021, 6, 5).scale(1, 2.6, 1).translate(s, Y + 0.09, c)); if (q > 0.5) put(M.beadsW, new CylinderGeometry(0.011, 0.002, 0.13, 4).translate(s, Y - 0.08, c)); } }
  for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * P, L = [[0.5, -0.12], [0.7, -0.24], [0.9, -0.18], [1.0, -0.02]]; for (let k = 0; k < 3; k++) { const [r0, h0] = L[k], [r1, h1] = L[k + 1], l = Math.hypot(r1 - r0, h1 - h0) * r, g = new CylinderGeometry(0.013, 0.013, l, 4, 1, true).rotateZ(-Math.atan2(r1 - r0, h1 - h0)).translate((r0 + r1) / 2 * r, (h0 + h1) / 2 * r, 0).rotateY(a); put(M.beadsW, g); } put(M.beadsW, new CylinderGeometry(0.014, 0.003, 0.15, 4).translate(Math.sin(a) * r * 0.86, -0.34 * r, Math.cos(a) * r * 0.86)); }
  put(M.black, lathe([[0.02, -0.17 * r], [0.52 * r, -0.17 * r], [0.54 * r, -0.08 * r]])); put(M.brass, new TorusGeometry(0.53 * r, 0.02, 5, 36).rotateX(P / 2).translate(0, -0.17 * r, 0)); put(M.lampDish, lathe([[0.02, -0.2 * r], [0.24 * r, -0.195 * r], [0.36 * r, -0.175 * r]], 28)); put(M.brass, lathe([[0.02, -0.4 * r], [0.05, -0.36 * r], [0.1 * r, -0.2 * r]], 12)); put(M.bulb, new SphereGeometry(0.075, 12, 8).translate(0, -0.4 * r - 0.08, 0));
  put(M.brass, new CylinderGeometry(0.014, 0.014, top - y - 1.5 * r, 5).translate(0, (top - y + 1.5 * r) / 2, 0));
}
// one window, o: { x, w, y0, spring, apex, round }; z: how deep it sits. A double frame of red-brown timber, two leaves of two by four panes, spokes in the head
export function timberWindow(S, M, o, z = -0.18) {
  const w = o.w / 2, sp = o.spring, bar = (x0, x1, y0, y1, d = 0.05) => S.add(M.windowWood, box(x0, x1, y0, y1, z, z + d)); S.add(M.pWall, reveal(arch(o, 12), 0, z)); S.add(M.pWin, face(rect(o.x - w, o.x + w, o.y0, sp), [], { u0: o.x - w, su: o.w, v0: o.y0, sv: sp - o.y0 }).translate(0, 0, z)); S.add(M.pFan, face(arch({ ...o, y0: sp }, 12), [], { u0: o.x - w, su: o.w, v0: sp, sv: w }).translate(0, 0, z));
  guard(S, M.windowWood, arch({ ...o, w: o.w - 0.16, y0: o.y0 + 0.08, apex: o.apex - 0.08 }, 12), 0.08, 0.09, true); guard(S, M.windowWood, arch({ ...o, w: o.w + 0.02, y0: o.y0 - 0.01, apex: o.apex + 0.01 }, 12), 0.045, 0.02, true); bar(o.x - w, o.x + w, sp - 0.045, sp + 0.045, 0.08); bar(o.x - 0.05, o.x + 0.05, o.y0, sp, 0.075); bar(o.x - w, o.x + w, o.y0 + 0.05, o.y0 + 0.15, 0.07); bar(o.x - w, o.x + w, sp - 0.13, sp - 0.04, 0.07);
  for (const e of [-1, 1]) { bar(o.x + e * (w - 0.1) - 0.03, o.x + e * (w - 0.1) + 0.03, o.y0, sp, 0.07); bar(o.x + e * (w * 0.5 - 0.015) - 0.011, o.x + e * (w * 0.5 - 0.015) + 0.011, o.y0, sp, 0.045); } for (let i = 1; i < 4; i++) { const y = o.y0 + 0.13 + i / 4 * (sp - o.y0 - 0.25); bar(o.x - w, o.x + w, y - 0.011, y + 0.011, 0.045); }
}
// its panes, two by four in each leaf: amber, pale and dusky ones as the light falls
export function windowPanes(k = 1) { const W = Math.round(256 * k), H = Math.round(470 * k), [c, g] = canvas(W, H), R = rng(12), C = ['#c99a34', '#b88a34', '#d6b45c', '#9a8a62', '#cfc296', '#a8843c']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * W / 4, y = j * H / 4; g.fillStyle = C[Math.floor(R() * C.length)]; g.fillRect(x, y, W / 4 + 1, H / 4 + 1); const q = g.createLinearGradient(x, y, x + W / 4, y + H / 4); q.addColorStop(0, `rgba(255,248,220,${0.1 + R() * 0.3})`); q.addColorStop(1, `rgba(40,26,8,${0.1 + R() * 0.3})`); g.fillStyle = q; g.fillRect(x, y, W / 4 + 1, H / 4 + 1); } return tex(c, false); }
// four boards of prayer books standing in sets, 1.2 m broad and 0.24 high each: cream, pale green and white backs, now and then a dark or red one, a gap, a book leaning
export function bookBacks(k = 1) {
  const W = Math.round(1024 * k), H = Math.round(820 * k), [c, g] = canvas(W, H), R = rng(44), h = H / 4, u = W / 1.2; g.fillStyle = '#20140c'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < 4; j++) { let x = 0.01; const y1 = (j + 1) * h; while (x < 1.17) { const n = 5 + Math.floor(R() * 12), q = R(), col = q < 0.4 ? '#d9d2b8' : q < 0.62 ? '#b9c3a2' : q < 0.8 ? '#e6e2d4' : q < 0.88 ? '#6a2430' : q < 0.95 ? '#2f4f5c' : '#7f8f58', w = 0.013 + R() * 0.012, t = (0.66 + R() * 0.24) * h; for (let i = 0; i < n && x < 1.18; i++) { const v = 0.82 + R() * 0.3; g.fillStyle = col; g.globalAlpha = 1; g.fillRect(x * u, y1 - t, w * u - 1, t); g.fillStyle = v > 1 ? `rgba(255,255,255,${(v - 1) * 0.5})` : `rgba(0,0,0,${(1 - v)})`; g.fillRect(x * u, y1 - t, w * u - 1, t); g.fillStyle = q < 0.8 ? 'rgba(90,70,40,0.55)' : 'rgba(220,190,110,0.7)'; g.fillRect(x * u, y1 - t * 0.82, w * u - 1, 2); g.fillRect(x * u, y1 - t * 0.3, w * u - 1, 2); g.fillRect((x + w * 0.35) * u, y1 - t * 0.7, w * u * 0.3, t * 0.28); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect((x + w) * u - 1.5, y1 - t, 1.5, t); x += w; } x += R() < 0.35 ? 0.03 + R() * 0.07 : 0.004; }
    const q = g.createLinearGradient(0, y1 - h, 0, y1); q.addColorStop(0, 'rgba(0,0,0,0.6)'); q.addColorStop(0.35, 'rgba(0,0,0,0.05)'); g.fillStyle = q; g.fillRect(0, y1 - h, W, h); } return tex(c);
}
export function shelves(S, M, w, h, rows = 4, bays = 3) {   // stands before a wall at z = 0
  const p = h / rows; for (let i = 0; i <= bays; i++) { const x = -w / 2 + i / bays * w; S.add(M.honey, box(x - 0.014, x + 0.014, 0.05, h, 0, 0.3)); } for (let j = 0; j <= rows; j++) S.add(M.honey, box(-w / 2 - 0.015, w / 2 + 0.015, 0.05 + j / rows * (h - 0.05) - 0.012, 0.05 + j / rows * (h - 0.05) + 0.012, 0, 0.31)); S.add(M.honey, box(-w / 2, w / 2, 0.05, h, 0, 0.015));
  for (let j = 0; j < rows; j++) { const a = 0.062 + j / rows * (h - 0.05); S.add(M.pBooks, face(rect(-w / 2 + 0.015, w / 2 - 0.015, a, a + p * 0.92), [], { u0: -w / 2 - j * 0.37, su: 1.2, v0: a - (j % 4) * p * 0.92, sv: 4 * p * 0.92 }).translate(0, 0, 0.24)); }
}
export function build(ctx) { const { M } = inside(ctx), B = new Bag('pier-things'), G = new Group(); tulips(B, M, 0, 0.9, 0, 0.95, 3.4); G.add(B.group(false)); return G; }
