// The clock tower in the court's south-west (photos c2017-3, bl07, nd17, nd20, mh-01, mh-16, ap-tower): a white base, a shaft
// of four storeys in smooth, nearly white render, its paired arches closed by pierced green screens set back in the wall. Only
// the south face, to the square, has frames of patterned tile and a turquoise strip; the north and east faces are plain, a thin
// brick edge round each arch and a row of rose dentils under the clock. The west face is on no photo: taken as plain (D).
import { paintStrip } from './letters/tower-strip.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';
import { edge, hline, line } from './facade.js';
import { CLOCK } from './plan.js';
import { BASE } from './rooms-plan.js';
import { board } from './board.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/clock-tower', name: { fa: 'برج ساعت', en: 'The clock tower' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 11.5, d: 7.6, h: 23.1 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#round-the-court', 'reference photos c2017-3, bl07, nd17, mh-01, mh-16, ap-tower (SOURCES.md)'],
  budget: { tris: 16000 },
};
const place = (B, S, ry, x, z) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z)); };
// the green screen: round openings in a three-way net, small ones between them (cut out); one repeat 0.19 x 0.33 m
export const SCREEN = [0.19, 0.329];
export function towerSheet(kind) {
  if (kind === 'pierced') { const W = 128, H = 222, [c, g] = canvas(W, H); g.fillStyle = '#4fa585'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; const hole = (x, y, r) => { for (const X of [x - W, x, x + W]) for (const Y of [y - H, y, y + H]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.fill(); } }; for (const [x, y] of [[0, 0], [W / 2, H / 2]]) { hole(x, y, 40); hole(x, y + H / 3, 15); hole(x, y - H / 3, 15); } return tex(c); }
  if (kind === 'dial') { const [c, g] = canvas(256, 256); g.fillStyle = '#17181a'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#efede4'; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill(); g.fillStyle = '#1c1c1e'; for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * Math.PI * 2); const m = i % 5 === 0; g.fillRect(m ? -3 : -1.2, -108, m ? 6 : 2.4, m ? 10 : 7); g.restore(); } g.strokeStyle = '#1c1c1e'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 64, 0, 7); g.stroke(); g.font = '600 21px "Vazirmatn", "Geeza Pro", Tahoma, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['۱۲', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱'].forEach((n, i) => g.fillText(n, Math.sin(i / 6 * Math.PI) * 82, -Math.cos(i / 6 * Math.PI) * 82));   // Persian figures round an inner ring (ap-tower)
    for (const [a, l, w] of [[1.0, 56, 13], [2.7, 88, 8]]) { g.save(); g.rotate(a); g.fillRect(-w / 2, -l, w, l + 16); g.restore(); } g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); return tex(c, false); }
  if (kind === 'strip') { const [c, g] = canvas(2048, 436); paintStrip(g, 2048, 436, rng(19)); return tex(c, false); }
  if (kind === 'render') {   // smooth pale render, 4 m a repeat: faint clouds, thin rain streaks, no joints
    const N = 512, [c, g] = canvas(N, N), R = rng(88); g.fillStyle = '#f3efe4'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 90; i++) { const x = R() * N, y = R() * N, r = 30 + R() * 80, q = R() < 0.5 ? '255,255,250' : '196,186,166'; for (const X of [x - N, x, x + N]) for (const Y of [y - N, y, y + N]) { const G = g.createRadialGradient(X, Y, 0, X, Y, r); G.addColorStop(0, `rgba(${q},0.09)`); G.addColorStop(1, `rgba(${q},0)`); g.fillStyle = G; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,138,116,${0.02 + R() * 0.035})`; g.fillRect(R() * N, 0, 0.7 + R() * 2, N); }
    // slabs of pale stone, 1.33 x 0.8 m, each a shade of its own, fine rusty veins, thin joints (os1987)
    for (let j = 0; j < 5; j++) for (let i = -1; i < 3; i++) { const x = (i + (j % 2) * 0.5) * N / 3, y = j * N / 5, v = R(); g.fillStyle = `rgba(${v < 0.5 ? '255,252,246' : '206,190,166'},${0.1 + R() * 0.12})`; g.fillRect(x, y, N / 3, N / 5); g.fillStyle = 'rgba(120,106,88,0.42)'; g.fillRect(x, y, 1, N / 5); }
    for (let j = 0; j < 5; j++) { g.fillStyle = 'rgba(120,106,88,0.42)'; g.fillRect(0, j * N / 5, N, 1); } for (let i = 0; i < 34; i++) { let x = R() * N, y = R() * N; g.strokeStyle = `rgba(178,132,84,${0.12 + R() * 0.2})`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (R() - 0.5) * 12; y += (R() - 0.3) * 12; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(120,108,90,0.07)' : 'rgba(255,255,255,0.12)'; g.fillRect(R() * N, R() * N, 1.4, 1.4); } return tex(c); }
  // the two frames' tiles, measured on c2017-3 at 4160 px (430 px a metre)
  const st = (g, x, y, r, n, k, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a + i / n * Math.PI, q = i % 2 ? r * k : r; g.lineTo(x + Math.sin(t) * q, y - Math.cos(t) * q); } g.closePath(); }, hexa = (g, x, y, r) => { g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + Math.sin(a / 6 * 6.2832) * r, y - Math.cos(a / 6 * 6.2832) * r); g.fill(); };
  const stars = kind === 'stars', w = stars ? 0.52 : 0.2165, h = stars ? 0.42 : 0.25, Z = stars ? 1100 : 1700, [c, g] = canvas(w * Z, h * Z); g.scale(c.width / w, c.height / h);
  if (stars) {   // twelve-rayed yellow suns round a turquoise disc (every fourth one red), a ring of dark drops, white threads and small dark pieces between
    g.fillStyle = '#d8d0c6'; g.fillRect(0, 0, w, h); const P = []; for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) P.push([(i + (j & 1 ? 0.75 : 0.25)) * 0.26, (j + 0.5) * 0.21, (i + 4 + (j & 1)) % 2 === 0 && (j & 1)]);
    for (const [x, y] of P) for (const [a, b] of [[0.13, 0], [0.065, 0.105], [-0.065, 0.105], [0.13, 0.05], [0.13, -0.05], [0, 0.125], [0, -0.125]]) { g.fillStyle = b && a !== 0.13 ? '#3a2420' : '#7a3a26'; hexa(g, x + a, y + b, 0.0125); }
    for (const [x, y, red] of P) { for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI * 2; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#2b1c1c'; g.beginPath(); g.moveTo(0, -0.05); g.lineTo(0.0165, -0.08); g.lineTo(0.0125, -0.1); g.lineTo(-0.0125, -0.1); g.lineTo(-0.0165, -0.08); g.fill(); g.restore(); } g.fillStyle = '#4a2c22'; g.beginPath(); g.arc(x, y, 0.06, 0, 7); g.fill(); st(g, x, y, 0.077, 12, 0.5); g.fillStyle = '#dc9a34'; g.fill(); g.fillStyle = red ? '#8f4022' : '#52a894'; g.beginPath(); g.arc(x, y, 0.029, 0, 7); g.fill(); } }
  else {   // white six-pointed stars between small dark hexagons; larger ones in turquoise, dark red and rust by turns
    g.fillStyle = '#ece4e0'; g.fillRect(0, 0, w, h); const q = 0.125, dx = w / 2; for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) { const x = i * dx, y = (j + (i & 1 ? 0.5 : 0)) * q; g.fillStyle = '#35201f'; for (const [a, b] of [[0, 0.5], [0.5, 0.25], [0.5, -0.25]]) hexa(g, x + a * 2 * dx / 2, y + b * q, 0.0205); g.fillStyle = i & 1 ? (j & 1 ? '#a24a26' : '#5e2a28') : j & 1 ? '#6b3634' : '#5fae92'; hexa(g, x, y, 0.029); } }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
export function clockTower(B, M) {
  const Q = CLOCK, w = (Q.x1 - Q.x0) / 2, cx = (Q.x0 + Q.x1) / 2, cz = (Q.z0 + Q.z1) / 2, b = Q.base, h = Q.h;
  // the base: rendered in white, a red and white dentil band, black stone below, small arched windows
  // (hollow: its walls 0.4 m thick; toward the court a white door, mh-16; the room behind it is in rooms.js)
  { const dx = BASE.door, dw = 0.55, W4 = [[b.x0, b.x1, b.z1 - 0.3, b.z1, 0], [b.x0, b.x0 + 0.3, b.z0, b.z1, 0], [b.x1 - 0.3, b.x1, b.z0, b.z1, 0], [b.x0, dx - dw, b.z0, b.z0 + 0.3, 0], [dx + dw, b.x1, b.z0, b.z0 + 0.3, 0], [dx - dw, dx + dw, b.z0, b.z0 + 0.3, 2.5]]; for (const [x0, x1, z0, z1, y] of W4) B.add(M.towerBase, box(x0, x1, y, b.h, z0, z1)); { const e = 0.06; for (const [x0, x1, z0, z1] of [[b.x0 - e, cx - w + 0.5, b.z0 - e, b.z1 + e], [cx + w - 0.5, b.x1 + e, b.z0 - e, b.z1 + e], [cx - w + 0.5, cx + w - 0.5, b.z0 - e, cz - w + 0.5], [cx - w + 0.5, cx + w - 0.5, cz + w - 0.5, b.z1 + e]]) if (z1 > z0 && x1 > x0) B.add(M.towerBase, box(x0, x1, b.h - 0.12, b.h + 0.05, z0, z1)); }   // the flat roof of the base, open under the shaft
    const belt = (m, e, y0, y1, t) => { for (const [x0, x1, z0, z1] of [[b.x0 - e, b.x1 + e, b.z1 - t, b.z1 + e], [b.x0 - e, b.x0 + t, b.z0 - e, b.z1 + e], [b.x1 - t, b.x1 + e, b.z0 - e, b.z1 + e], [b.x0 - e, dx - dw - 0.12, b.z0 - e, b.z0 + t], [dx + dw + 0.12, b.x1 + e, b.z0 - e, b.z0 + t]]) B.add(m, box(x0, x1, y0, y1, z0, z1)); }; belt(M.basalt, 0.05, 0, 1.75, 0.02); belt(M.towerBase, 0.09, 1.75, 1.85, 0.02);
    for (const s of [-1, 1]) B.add(M.cabin, box(dx + s * (dw + 0.06) - 0.06, dx + s * (dw + 0.06) + 0.06, 0, 2.56, b.z0 - 0.06, b.z0 + 0.3)); B.add(M.cabin, box(dx - dw - 0.12, dx + dw + 0.12, 2.46, 2.58, b.z0 - 0.06, b.z0 + 0.3)); B.add(M.cabin, box(dx - dw, dx - dw + 0.05, 0.05, 2.4, b.z0 + 0.32, b.z0 + 1.36)); } 
  for (let x = b.x0 + 0.2; x < b.x1; x += 0.52) B.add(M.rose, box(x, x + 0.26, b.h - 0.85, b.h - 0.45, b.z1, b.z1 + 0.03)); for (let z = b.z0 + 0.2; z < b.z1; z += 0.52) B.add(M.rose, box(b.x1, b.x1 + 0.03, b.h - 0.85, b.h - 0.45, z, z + 0.26));
  for (const [x, ry, z] of [[-22.2, 0, b.z1], [b.x1, Math.PI / 2, 29]]) { const S = new Bag(), o = { x: 0, w: 1.15, y0: 2.1, spring: 2.95, apex: 3.6 }; S.add(M.glass, face(arch(o)).translate(0, 0, 0.02)); S.add(M.concrete, box(-0.7, 0.7, 1.95, 2.08, 0, 0.12)); for (const k of [-0.29, 0, 0.29]) S.add(M.cabin, box(k - 0.015, k + 0.015, 2.1, 3.4, 0.02, 0.05)); S.add(M.cabin, box(-0.57, 0.57, 2.7, 2.74, 0.02, 0.05)); place(B, S, ry, x, z); }
  // the shaft, its walls really open behind the screens; behind them a green light burns by night (bl01)
  { const e = w - 0.5; for (let s = 0; s < 4; s++) B.add(M.towerIn, face([[-e, b.h], [e, b.h], [e, h], [-e, h]]).translate(0, 0, e).rotateY(s * Math.PI / 2).translate(cx, 0, cz)); } B.add(M.cream, box(Q.x0 - 0.3, Q.x1 + 0.3, h, h + 0.12, Q.z0 - 0.3, Q.z1 + 0.3)); B.add(M.cream, box(Q.x0 - 0.16, Q.x1 + 0.16, h - 0.1, h, Q.z0 - 0.16, Q.z1 + 0.16));
  for (let s = 0; s < 4; s++) { const S = new Bag(), side = s !== 0, A = [], fw = 1.62, F = 0.09;
    for (let i = 0; i < 4; i++) { const y = 5.75 + i * 2.85, two = [-1, 1].map((k) => ({ x: k * (side ? 0.74 : 0.7), w: 0.86, y0: y + 0.12, spring: y + 1.3, apex: y + 1.92 })); A.push(...two); const tile = i % 2 ? M.starTile2 : M.hexTile;
      if (!side) { S.add(tile, face([[-fw, y - 0.05], [fw, y - 0.05], [fw, y + 2.35], [-fw, y + 2.35]], two.map((o) => arch(o))).translate(0, 0, 0.03)); hline(S, M, -fw - F, fw + F, y - 0.05 - F, y - 0.05, 0.08); hline(S, M, -fw - F, fw + F, y + 2.35, y + 2.35 + F, 0.08); for (const [p, q, t2, v] of [[-fw, fw, y - 0.05, y - 0.03], [-fw, fw, y + 2.33, y + 2.35], [-fw, -fw + 0.02, y - 0.05, y + 2.35], [fw - 0.02, fw, y - 0.05, y + 2.35]]) S.add(M.stripe, box(p, q, t2, v, 0.02, 0.042)); line(S, M, -fw - F, -fw, y - 0.05, y + 2.35); line(S, M, fw, fw + F, y - 0.05, y + 2.35); }
      for (const o of two) { if (side) { S.add(M.mold, moulding(arch(o), 0.09, 0.035)); S.add(M.mold, box(o.x - 0.52, o.x + 0.52, o.y0 - 0.09, o.y0, 0, 0.035)); } else edge(S, M, o); S.add(M.cream, reveal(arch(o), 0.03, -0.3)); for (const z of [-0.13, -0.17]) S.add(M.pierced, face(arch(o), [], { u0: o.x, su: SCREEN[0], sv: SCREEN[1] }).translate(0, 0, z)); } }
    S.add(M.cream, face([[-w, b.h], [w, b.h], [w, h], [-w, h]], A.map((o) => arch(o))));
    if (side) for (let i = 0; i < 8; i++) { const x = -1.75 + i * 0.5; S.add(M.rose, box(x - 0.1, x + 0.1, 17.05, 17.65, 0, 0.02)); } else { const f = 1.62, y0 = 17.04, y1 = 17.73; S.add(M.clockBand, face([[-f, y0], [f, y0], [f, y1], [-f, y1]], [], { u0: -f, su: 2 * f, v0: y0, sv: y1 - y0 }).translate(0, 0, 0.012)); hline(S, M, -f - F, f + F, y0 - F, y0, 0.05); hline(S, M, -f - F, f + F, y1, y1 + F, 0.05); line(S, M, -f - F, -f, y0, y1); line(S, M, f, f + F, y0, y1); }
    S.add(M.dark, box(-0.68, 0.68, 17.95, 19.31, 0, 0.05)); S.add(M.dial, face([[-0.64, 17.99], [0.64, 17.99], [0.64, 19.27], [-0.64, 19.27]], [], { u0: -0.64, v0: 17.99, su: 1.28, sv: 1.28 }).translate(0, 0, 0.06)); for (const [p, q, t, v] of [[-0.74, 0.74, 17.89, 17.95], [-0.74, 0.74, 19.31, 19.37], [-0.74, -0.68, 17.89, 19.37], [0.68, 0.74, 17.89, 19.37]]) S.add(M.cream, box(p, q, t, v, 0, 0.09));
    place(B, S, s * Math.PI / 2, cx + Math.sin(s * Math.PI / 2) * w, cz + Math.cos(s * Math.PI / 2) * w); }
  board(B, M);   // the sign box on the base
  // the room on top: walls leaning out, of boards that overlap a little between corner and middle posts, shut (bl07, nd17)
  const T = Q.top, y0 = h + 0.12, y1 = T - 0.22, r0 = w * 0.7, r1 = w * 0.86, R = (y) => r0 + (r1 - r0) * (y - y0) / (y1 - y0), n = 11, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], turn = (m, L) => { for (let s = 0; s < 4; s++) B.add(m, quads(L).rotateY(s * Math.PI / 2).translate(cx, 0, cz)); };
  turn(M.shade, [[[-r0 + 0.14, y0, r0 - 0.14], [r0 - 0.14, y0, r0 - 0.14], [r1 - 0.14, y1, r1 - 0.14], [-r1 + 0.14, y1, r1 - 0.14], [0, -0.1, 1], uv]]);
  for (let i = 0; i < n; i++) { const d = (y1 - y0) / n, a = y0 + i * d, o = R(a) + 0.035, q = R(a + d) - 0.008, t = a + d * 1.03; turn(M.louvre, [[[-o, a, o], [o, a, o], [q, t, q], [-q, t, q], [0, 0.8, 0.6], uv], [[-o, a - 0.035, o], [o, a - 0.035, o], [o, a, o], [-o, a, o], [0, 0, 1], uv], [[-o, a - 0.035, o], [o, a - 0.035, o], [q, t - 0.035, q], [-q, t - 0.035, q], [0, -0.8, -0.6], uv]]); }
  for (const f of [-1, 0, 1]) { const p = (y, e) => f * (R(y) - 0.02) + e, z = (y) => R(y) + 0.07; turn(M.louvre, [[[p(y0, -0.07), y0, z(y0)], [p(y0, 0.07), y0, z(y0)], [p(y1, 0.07), y1, z(y1)], [p(y1, -0.07), y1, z(y1)], [0, -0.1, 1], uv], ...[-0.07, 0.07].map((e) => [[p(y0, e), y0, z(y0)], [p(y0, e), y0, z(y0) - 0.15], [p(y1, e), y1, z(y1) - 0.15], [p(y1, e), y1, z(y1)], [Math.sign(e), 0, 0], uv])]); }
  // its roof: a wide boarded soffit rising to the edge, a dark fascia, a low hipped top
  const c = w * 1.2, e = T + 0.12; turn(M.soffit, [[[-r1, y1, r1], [r1, y1, r1], [c, T, c], [-c, T, c], [0, -1, 0.3], uv]]); turn(M.tin, [[[-c, T - 0.02, c], [c, T - 0.02, c], [c, e, c], [-c, e, c], [0, 0, 1], uv], [[-c, e, c], [c, e, c], [0.01, T + 0.62, 0], [-0.01, T + 0.62, 0], [0, 1, 0.3], uv]]);
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('clock-tower'); clockTower(B, M); return B.group(); }
