// The glass block of North Shohada Street, still in its scaffolding (com-north-shohada-street-of-kazerun, -1; outline from the satellite image): two volumes of blue-green
// glass along the alley with an open slot between them, where the floors and white posts show; under the glass of the front volume a blunt corner clad in white stone;
// dark net over the street side, a sloping roof that catches what falls, sheet-metal hoarding. Heights are read from the photo against the corner building, about 1 m.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { en, front, sheet } from './north-kit.js';
export const meta = {
  id: 'kazerun-bazaar/glass-block', name: { fa: 'بلوک شیشه‌ای نیمه‌کاره', en: 'Unfinished glass block' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 23, d: 45, h: 17.8 }, sources: ['places/kazerun-bazaar/NOTES.md#north-shohada-street'], budget: { tris: 24000 },
};
const [S, E, NN, NW] = en([[-67.1, 179.4], [-50.6, 195.3], [-81, 226], [-97.4, 211]]), l = Math.hypot(NW[0] - S[0], NW[1] - S[1]), al = (u, d = 0) => { const r = [(NW[0] - S[0]) / l, (NW[1] - S[1]) / l]; return [S[0] + r[0] * u - r[1] * d, S[1] + r[1] * u + r[0] * d]; };   // al: u metres up the alley from the street corner, d into the building
export const OUTLINE = [S, E, NN, NW], YARD = [S, ...en([[-61, 173.2], [-44.5, 189.1]]), E];
const H = 17.6, MID = 11.6, LOW = 3.4, TEAL = [0.045, 0.135, 0.165], MUL = { col: [0.05, 0.09, 0.1] }, WH = { col: [0.72, 0.71, 0.67], lamp: 0.3 }, CON = { col: [0.5, 0.49, 0.46], lamp: 0.15, sky: 0.6 }, VOID = { col: [0.02, 0.02, 0.02], sky: 0.3 };
export function glassBlock(B) {
  const panes = (w, y0, y1, open = 0) => {   // panes of uneven tint between dark mullions; some are not in yet and the floors show behind
    const n = Math.max(1, Math.round(w.L / 1.5)), m = Math.max(1, Math.round((y1 - y0) / 1.75)), dy = (y1 - y0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const h = (i * 7 + j * 13 + n) % 23, a = i * w.L / n, b = (i + 1) * w.L / n, y = y0 + j * dy; if (h < open) { w.q('paint', a, y, b, y + dy, -0.8, VOID); w.bx('white', (a + b) / 2, y, b - a, 0.16, -0.8, -0.05, CON); } else w.q('body', a, y, b, y + dy, 0, { col: TEAL.map((v) => v * (0.7 + 0.75 * (h % 9) / 9)), lamp: 0.08 }); }
    for (let i = 0; i <= n; i++) w.bx('paint', i * w.L / n, y0, 0.06, y1 - y0, 0, 0.05, MUL); for (let j = 0; j <= m; j++) w.bx('paint', w.L / 2, y0 + j * dy - 0.03, w.L, 0.07, 0, 0.05, MUL);
  };
  const stone = (w, y0, y1) => { w.q('white', 0, y0, w.L, y1, 0, WH); for (let y = y0 + 0.62; y < y1; y += 0.62) w.bx('paint', w.L / 2, y, w.L, 0.018, 0, 0.007, { col: [0.42, 0.41, 0.38] }); };
  const G1 = 9.5, G2 = 13, G3 = 25, f = front(B, S, E), a1 = front(B, al(G1), S), a2 = front(B, al(G3), al(G2)), a3 = front(B, NW, al(G3)), c = 2.4, CA = al(c), CS = [S[0] + (E[0] - S[0]) / f.L * c, S[1] + (E[1] - S[1]) / f.L * c];
  // the front volume: glass above, below it white stone round a blunt corner, open at the foot
  panes(f, MID, H); panes(a1, MID, H); const b1 = front(B, al(G1), CA), b2 = front(B, CA, CS), b3 = front(B, CS, E); for (const w of [b1, b2, b3]) stone(w, LOW, MID); sheet(B, 'white', [CA, S, CS], MID, [0.6, 0.6, 0.57], 0.4, 0.3, true); B.of('paint').bar([...[CA[0], MID, CA[1]]], [CS[0], MID, CS[1]], 0.18, { col: [0.1, 0.35, 0.33], lamp: 0.3 });
  for (const w of [b1, b2, b3]) { w.q('paint', 0, -0.05, w.L, LOW, -0.5, VOID); w.bx('white', w.L / 2, LOW - 0.35, w.L, 0.35, -0.5, 0, CON); for (let u = 0.2; u < w.L; u += 3.6) w.bx('white', u, -0.05, 0.42, LOW, -0.45, 0, CON); }
  // the slot: floors on concrete posts, white uprights before them, darkness behind
  { const g = front(B, al(G2), al(G1)); g.q('paint', 0, 0, g.L, H, -3.4, VOID); for (const [p, q] of [[al(G1), al(G1, 3.4)], [al(G2, 3.4), al(G2)]]) { const w = front(B, p, q); w.q('white', 0, 0, w.L, H, 0, { ...CON, sky: 0.4 }); } for (const y of [LOW, 6.9, 10.4, 13.9, H - 0.3]) g.bx('white', g.L / 2, y - 0.3, g.L, 0.3, -3.4, -0.1, CON); for (const u of [0.15, 1.2, g.L - 0.15]) for (const [y, h] of [[4, 5.4], [11.3, 5.6]]) if (u !== 1.2 || y > 5) g.bx('white', u, y, 0.24, h, -0.1, 0.08, { col: [0.8, 0.8, 0.78], lamp: 0.3 }); }
  // the second volume and the long back part
  panes(a2, LOW, H - 0.4, 4); a2.q('paint', 0, -0.05, a2.L, LOW, -0.4, VOID); a2.bx('white', a2.L / 2, LOW - 0.3, a2.L, 0.3, -0.4, 0.02, CON); stone(a3, -0.05, H - 0.4); { const w = front(B, E, NN); stone(w, -0.05, MID); panes(w, MID, H); const k = front(B, NN, NW); stone(k, -0.05, H); }
  sheet(B, 'house', OUTLINE, H, [0.85, 0.75, 0.62]); { const k = front(B, al(14, 13), al(8, 13)); for (const [a, b] of [[al(8, 9), al(14, 9)], [al(14, 9), al(14, 14)], [al(14, 14), al(8, 14)], [al(8, 14), al(8, 9)]]) front(B, a, b).bx('white', Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, H, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.9, -0.1, 0.1, WH); }
  sheet(B, 'paver', YARD, 0.03, [0.75, 0.72, 0.68], 1, 0.4);
  scaffold(B, f, front(B, al(G3), S), f);
}
function scaffold(B, f, g, net) {   // rusty tubes in two rows, rising past the roof; net; the sloping roof over the pavement; the hoarding
  const RU = { col: [0.13, 0.07, 0.045], lamp: 0.2 }, K = B.of('metal');
  for (const w of [f, g]) {
    const n = Math.round(w.L / 2); for (let i = 0; i <= n; i++) for (const d of [0.35, 1.3]) K.bar(w.P(i * w.L / n, -0.05, d), w.P(i * w.L / n, 19.4 + ((i * 5 + (d > 1 ? 3 : 0)) % 4) * 0.75, d), 0.055, RU);
    for (let y = 1.9; y < 21; y += 1.9) { for (const d of [0.35, 1.3]) K.bar(w.P(-0.4, y, d), w.P(w.L + 0.4, y, d), 0.05, RU); for (let i = 0; i <= n; i += 2) K.bar(w.P(i * w.L / n, y, 0.35), w.P(i * w.L / n, y, 1.3), 0.045, RU); } for (let i = 0; i < n - 2; i += 3) K.bar(w.P(i * w.L / n, 1.9, 1.33), w.P((i + 2) * w.L / n, 5.7, 1.33), 0.045, RU);
  }
  const C = B.of('cloth'), NET = [0.025, 0.06, 0.05], hang = (w, N, u0, u1, M, y0, y1, top) => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { if ((i * 11 + j * 7) % 53 < 1) continue; const u = (k) => u0 + (u1 - u0) * k / N, y = (k, i) => y0 + (top(i / N) * (y1 - y0)) * k / M, d = (a, b) => 1.42 + 0.1 * Math.sin(a * 1.3 + b * 0.8) + 0.05 * Math.sin(a * 2.9), v = [w.P(u(i), y(j, i), d(i, j)), w.P(u(i + 1), y(j, i + 1), d(i + 1, j)), w.P(u(i + 1), y(j + 1, i + 1), d(i + 1, j + 1)), w.P(u(i), y(j + 1, i), d(i, j + 1))], o = { col: NET.map((q) => q * (0.86 + 0.16 * Math.sin(i * 1.3 + 0.4) + 0.1 * Math.sin(i * 2.9) + 0.07 * Math.sin(j * 0.9 + i * 0.2)) * (i % 9 === 8 ? 0.6 : 1)), lamp: 0.2 }; C.quad(...v, o); C.quad(...v.reverse(), o); } };
  hang(net, 26, 1.2, net.L - 0.4, 6, 3.4, 11.4, () => 1); hang(g, 9, g.L - 8.6, g.L - 1.6, 5, 3.6, 10.8, (t) => 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15) * 0.62));   // on the alley side a torn length hangs from one point
  for (let i = 0; i < Math.round(f.L); i++) { const e = 4.35 + 0.12 * Math.sin(i * 2.3), n = Math.round(f.L), a = i * f.L / n, b = a + 0.93 * f.L / n, q = [f.P(a, 3.35, 1.4), f.P(b, 3.35, 1.4), f.P(b, e, 3.7), f.P(a, e, 3.7)], o = { col: [0.32, 0.26, 0.18].map((v) => v * (0.7 + 0.5 * ((i * 5 % 7) / 7))), lamp: 0.2 }; B.of('wood').quad(...q, o); B.of('wood').quad(...q.reverse(), { ...o, sky: 0.4 }); if (i % 2 === 0) K.bar(f.P(a, 1.9, 1.35), f.P(a, e, 3.6), 0.05, RU); }
  const hoard = (p, q, d) => { const h = front(B, p, q), n = Math.round(h.L / 1.1); for (let i = 0; i < n; i++) if (i % 13 !== 6) h.bx('metal', (i + 0.5) * h.L / n, 0, h.L / n - 0.02, 2.05 + 0.12 * Math.sin(i * 3.1), d - 0.05, d, { col: [[0.62, 0.61, 0.54], [0.5, 0.5, 0.46], [0.66, 0.63, 0.53], [0.16, 0.25, 0.32]][i % 11 === 4 ? 3 : (i * 5) % 3], lamp: 0.2 }); }; hoard(YARD[1], YARD[2], -3.4); hoard(al(8, -1.7), [S[0] + 1.1, S[1] + 1.4], 0);
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); glassBlock(B); B.meshes(mats(ctx), g); g.position.set(70, 0, 195); o.add(g); return o; }
