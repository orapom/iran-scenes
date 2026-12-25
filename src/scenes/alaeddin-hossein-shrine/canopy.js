// The canopy over the way in between the two cabins (photos bl07, nd22, nd15): a low gable of dark sheet, a lettered board across it (bl02, bl08), on a frame of
// square tube, its ridge running with the visitor's way, lamps under it, and the rails that part the queue below.
import { BoxGeometry, SphereGeometry } from 'three';
import { Bag, box, face, quads } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { draw } from '../../lib/script/ink.js';
import { nameLines } from './medallions.js';
import WORDS from './letters/canopy.js';
import SALAM from './letters/plate-salam.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/canopy', name: { fa: 'سایبان ورودی', en: 'The entrance canopy' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 8.4, d: 4.6, h: 3.8 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#court', 'reference photos bl07, nd22, nd15 (SOURCES.md)'],
  budget: { tris: 3000 },
};
// the board across the gable (bl02, bl08): its foot level, its top along the roof; white letters on deep blue, 17:80, a round mark and a
// leaf at each end, a small plate under the ridge: «سلام عليكم» in double lines, after os2122 (letters/plate-salam.draw)
export const BOARD = { y0: 2.72, y1: 3.86, w: 8.4 };
export function fasciaSheet(k = 1) {
  const W = Math.round(2048 * k), H = Math.round(W * (BOARD.y1 - BOARD.y0) / BOARD.w), z = W / BOARD.w, [c, g] = canvas(W, H); g.fillStyle = '#39484e'; g.fillRect(0, 0, W, H); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(8,24,34,0.5)'); q.addColorStop(1, 'rgba(90,110,120,0.16)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  draw(g, nameLines(WORDS), 'canopy', 0, H - 0.5874 * z, W, 0.5874 * z, { ink: '#dfe2e2' });   // the board's own line, drawn after os2095 (letters/canopy.draw)
  g.strokeStyle = g.fillStyle = '#dfe6e2'; g.lineWidth = 0.012 * z; g.strokeRect(-9, H - 0.035 * z, W + 18, 99);
  for (const s of [-1, 1]) { const x = W / 2 + s * (W / 2 - 0.42 * z), m = H - 0.27 * z; for (const r of [0.115, 0.085, 0.05]) { g.beginPath(); g.arc(x, m, r * z, 0, 7); g.stroke(); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * 0.05 * z, m + Math.sin(a) * 0.05 * z); g.lineTo(x + Math.cos(a) * 0.115 * z, m + Math.sin(a) * 0.115 * z); g.stroke(); } g.beginPath(); g.moveTo(x - s * 0.15 * z, m); g.quadraticCurveTo(x - s * 0.24 * z, m - 0.08 * z, x - s * 0.33 * z, m); g.quadraticCurveTo(x - s * 0.24 * z, m + 0.08 * z, x - s * 0.15 * z, m); g.stroke(); }
  { const x = W / 2 - 0.27 * z, y = H - 0.869 * z, a = 0.54 * z, b = 0.238 * z, q = g.createLinearGradient(0, y, 0, y + b), T = nameLines(SALAM); q.addColorStop(0, '#c3b096'); q.addColorStop(1, '#e0e3e1'); g.fillStyle = q; g.fillRect(x, y, a, b); draw(g, T, 'plate-salam', x, y, a, b, { ink: '#948c81' }); draw(g, T, 'plate-salam-in', x, y, a, b, { ink: '#c8c6bd' }); } return tex(c, false);
}
export const CANOPY = { x0: -12.6, x1: -4.2, z0: 33, z1: 37.6, eave: 3.02, ridge: 3.72 };
export function canopy(B, M) {
  const Q = CANOPY, m = (Q.x0 + Q.x1) / 2, hw = m - Q.x0, sl = (Q.ridge - Q.eave) / hw, an = Math.atan(sl), y = (x) => Q.ridge - Math.abs(x - m) * sl, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], T = 0.09;
  for (const [a, b, s] of [[Q.x0, m, -1], [m, Q.x1, 1]]) {
    B.add(M.tin, quads([[[a, y(a) + T, Q.z1], [b, y(b) + T, Q.z1], [b, y(b) + T, Q.z0], [a, y(a) + T, Q.z0], [s * sl, 1, 0], uv]])); B.add(M.under, quads([[[a, y(a), Q.z1], [b, y(b), Q.z1], [b, y(b), Q.z0], [a, y(a), Q.z0], [-s * sl, -1, 0], uv]]));
    for (const [z, n] of [[Q.z1, 1], [Q.z0, -1]]) B.add(M.soffit, quads([[[a, y(a) - 0.03, z], [b, y(b) - 0.03, z], [b, y(b) + T + 0.02, z], [a, y(a) + T + 0.02, z], [0, 0, n], uv]]));
    const x = s < 0 ? a : b; B.add(M.soffit, box(x - 0.02, x + 0.02, Q.eave - 0.05, Q.eave + T + 0.02, Q.z0, Q.z1)); }
  { const z = Q.z1 + 0.03, u = { u0: Q.x0, su: BOARD.w, v0: BOARD.y0, sv: BOARD.y1 - BOARD.y0 }, L = [[Q.x0, BOARD.y0], [Q.x1, BOARD.y0], [Q.x1, y(Q.x1) + T], [m, Q.ridge + T], [Q.x0, y(Q.x0) + T]]; B.add(M.fascia, face(L, [], u).translate(0, 0, z)); B.add(M.soffit, face(L).rotateY(Math.PI).translate(2 * m, 0, z - 0.02)); B.add(M.led, box(Q.x0 + 0.1, Q.x1 - 0.1, BOARD.y0 - 0.05, BOARD.y0 - 0.02, z - 0.06, z - 0.02)); for (const [a, b, s] of [[Q.x0, m, 1], [m, Q.x1, -1]]) B.add(M.cabin, new BoxGeometry((b - a) / Math.cos(an), 0.035, 0.05).rotateZ(s * an).translate((a + b) / 2, (Q.eave + Q.ridge) / 2 + T + 0.02, z)); }
  const tube = (x0, x1, y0, y1, z0, z1) => B.add(M.iron, box(x0, x1, y0, y1, z0, z1)), P = [Q.x0 + 1.05, m - 1.95, m + 1.95, Q.x1 - 0.85];
  // three trusses: tie beam, two rafters, king post and struts, on posts with foot plates
  for (const z of [Q.z0 + 0.35, (Q.z0 + Q.z1) / 2, Q.z1 - 0.3]) { tube(Q.x0 + 0.1, Q.x1 - 0.1, Q.eave - 0.1, Q.eave - 0.02, z - 0.03, z + 0.03); tube(m - 0.03, m + 0.03, Q.eave - 0.02, Q.ridge - 0.02, z - 0.03, z + 0.03); for (const s of [-1, 1]) { const l = hw / Math.cos(an); B.add(M.iron, new BoxGeometry(l, 0.06, 0.06).rotateZ(-s * an).translate(m + s * hw / 2, (Q.eave + Q.ridge) / 2 - 0.04, z)); B.add(M.iron, new BoxGeometry(1.35, 0.035, 0.035).rotateZ(s * 0.31).translate(m + s * 0.68, Q.eave + 0.2, z)); }
    if (z !== (Q.z0 + Q.z1) / 2) for (const x of P) { tube(x - 0.04, x + 0.04, 0, Q.eave - 0.1, z - 0.04, z + 0.04); tube(x - 0.1, x + 0.1, 0, 0.015, z - 0.1, z + 0.1); } }
  for (const f of [0.15, 0.4, 0.65, 0.9]) for (const s of [-1, 1]) { const x = m + s * hw * f; tube(x - 0.02, x + 0.02, y(x) - 0.05, y(x) - 0.01, Q.z0 + 0.05, Q.z1 - 0.05); }
  for (const x of [m - 1.9, m + 1.9]) { B.add(M.soffit, box(x - 0.62, x + 0.62, y(x) - 0.17, y(x) - 0.13, 35.2, 35.4)); B.add(M.led, box(x - 0.6, x + 0.6, y(x) - 0.2, y(x) - 0.17, 35.23, 35.37)); B.add(M.globe, new SphereGeometry(0.09, 10, 8).translate(x, y(x) - 0.2, Q.z1 - 0.12)); }
  // rails of upright bars: across the sides of the way in front, along it to the court
  const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.13), al = z0 === z1; for (const h of [0.12, 1.02]) al ? tube(x0, x1, h, h + 0.045, z0 - 0.022, z0 + 0.022) : tube(x0 - 0.022, x0 + 0.022, h, h + 0.045, z0, z1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, r = i % n ? 0.009 : 0.024; tube(x - r, x + r, i % n ? 0.14 : 0, 1.04, z - r, z + r); } };
  for (const [a, b] of [[P[0], P[1]], [P[2], P[3]]]) rail(a, Q.z1 - 0.3, b, Q.z1 - 0.3); for (const x of [P[1], P[2]]) rail(x, Q.z0 + 0.35, x, Q.z1 - 0.3);
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('canopy'); canopy(B, M); return B.group((m) => m !== M.led && m !== M.globe); }
