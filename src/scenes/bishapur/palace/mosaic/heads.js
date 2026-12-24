// The heads of the iwan's mosaic, 24 of which were found (report II, pp. 40-60, plates A, IX-XIV): each is drawn here anew from its description and plate: which way it turns, hair, beard, wreath, what lies beside it.
// Our own drawing with the brush of plain lines, not a tracing. A head is one unit high, its middle at 0, 0.
import { C } from './stones.js';

const TONE = { fair: [C.skin, C.blush, C.rose, C.brick], pale: ['#f1e2cc', '#e6cdb4', '#cfa88e', '#a3705a'], tan: ['#dfa583', '#cf8663', '#b0623f', '#7c3c2a'], ruddy: ['#d99782', '#bf6d5a', '#97443c', '#5f2a2c'] };
const HAIR = { dark: [C.brown, '#2b2022', C.tan], black: ['#2b2526', '#1f1c1e', C.grey], red: [C.garnet, '#4a1d1c', C.tan], chestnut: ['#7a4526', '#3f2417', C.ochre], white: ['#d5cfc0', '#8f8a82', '#f6f1e4'] };
export function head(g, x, y, s, o = {}) {
  const t = o.turn ?? 0, T = TONE[o.tone || 'fair'], [h0, h1, h2] = HAIR[o.hair || 'dark'], fx = t * 0.15, F = Math.abs(t);
  const el = (cx, cy, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, a, b, r, 0, 7); g.fill(); }, ln = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else if (pts.length === 4) g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  const lock = (pts, w = 0.13) => { ln(pts, h1, w); ln(pts, h0, w * 0.62); ln(pts, h2, w * 0.2); };
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  if (o.profile) { profile(); g.restore(); return; }
  // behind the face
  if (o.arrows) for (let i = 0; i < 6; i++) { const a = 0.36 + i * 0.075; ln([[a, 0.62], [a + 0.18, 0.2 + i * 0.045]], C.ochre, 0.035); el(a + 0.185, 0.19 + i * 0.045, 0.03, 0.05, C.grey, 0.4); }
  if (o.style === 'long') { el(0, -0.09, 0.4, 0.42, h1); el(0, -0.1, 0.36, 0.37, h0); for (const k of [-1, 1]) { const f = k * t > 0 ? 0.82 : 1.06; for (let i = 0; i < 5; i++) { const u = k * (0.36 + (i % 2) * 0.055) * f, v = -0.24 + i * 0.125; el(u, v, 0.088, 0.078, h1); el(u, v, 0.066, 0.054, h0); ln([[u - k * 0.03, v + 0.02], [u + k * 0.03, v + 0.035], [u + k * 0.035, v - 0.02]], h2, 0.028); } lock([[k * 0.37 * f, 0.32], [k * 0.52 * f, 0.4], [k * 0.3 * f, 0.47], [k * 0.44 * f, 0.58]], 0.085); } }
  else if (o.style === 'bald') for (const k of [-1, 1]) { const f = k * t > 0 ? 0.7 : 1.1; for (let i = 0; i < 4; i++) lock([[k * 0.24 * f, -0.26 + i * 0.07], [k * 0.38 * f, -0.24 + i * 0.09], [k * 0.36 * f, -0.1 + i * 0.09]], 0.09); }
  else { el(-t * 0.05, -0.12, 0.375, 0.385, h1); el(-t * 0.05, -0.13, 0.335, 0.34, h0); for (const k of [-1, 1]) if (k * t <= 0.3) lock([[k * 0.31, -0.18], [k * 0.45, 0.02], [k * 0.31, 0.16]], 0.13); }
  // ears
  for (const k of [-1, 1]) if (k * t < 0.35 && o.style !== 'long') { el(k * 0.3 - t * 0.02, 0.04, 0.06, 0.105, T[2]); el(k * 0.295 - t * 0.02, 0.04, 0.032, 0.07, T[0]); }
  // the face: lit from the left, the shade on its right cheek and under the brow
  const cx = t * 0.03, cw = 0.315 - F * 0.01; el(cx, 0.09, cw + 0.022, 0.405, T[3]); el(cx, 0.085, cw, 0.39, T[0]); g.save(); g.beginPath(); g.ellipse(cx, 0.085, cw, 0.39, 0, 0, 7); g.clip();
  el(cx + 0.25, 0.16, 0.14, 0.38, T[1]); el(cx + 0.31, 0.2, 0.1, 0.33, T[2]); el(cx - 0.02, 0.44, 0.14, 0.03, T[1]); el(cx - 0.32, 0.2, 0.05, 0.24, T[1]); el(cx, 0.5, 0.2, 0.08, T[1]); el(fx - 0.15, 0.15, 0.055, 0.045, T[1]); el(fx + 0.15, 0.16, 0.06, 0.05, T[2]);
  // hair over the brow
  if (o.style !== 'bald') { const L = o.low ?? 0.245; g.fillStyle = h1; g.beginPath(); g.moveTo(-0.5, -0.5); g.lineTo(0.5, -0.5); g.lineTo(0.5, -0.02); g.quadraticCurveTo(0.24 + cx, -L * 0.8, fx * 0.5, -L); g.quadraticCurveTo(-0.24 + cx, -L * 0.8, -0.5, -0.02); g.fill(); for (let i = -3; i <= 3; i++) ln([[i * 0.03, -0.4], [i * 0.075, -0.3], [i * 0.092 + cx, -L - 0.005 + Math.abs(i) * 0.016]], i % 2 ? h0 : h2, 0.035); if (o.style === 'turban') for (let i = 0; i < 5; i++) ln([[-0.36, -0.12 - i * 0.05], [fx, -0.25 - i * 0.045], [0.36, -0.12 - i * 0.05]], i % 2 ? C.red : '#2b2526', 0.05); }
  else { el(cx - 0.06, -0.2, 0.15, 0.08, '#fbf3e4'); for (const y0 of [-0.16, -0.115]) ln([[fx - 0.13, y0], [fx, y0 - 0.025], [fx + 0.13, y0]], T[1], 0.02); }
  g.restore();
  // eyes and brows
  const ink = '#33231f', bw = o.hair === 'white' ? '#5b5550' : o.hair === 'black' ? '#2f2a2b' : '#54321f';
  for (const k of [-1, 1]) { const f = k * t > 0 ? 1 - F * 0.2 : 1, ex = fx + k * 0.142 * f, ey = -0.005, lx = ex + (o.look ?? t) * 0.03;
    if (o.small) { el(ex, ey + 0.005, 0.062 * f, 0.04, '#f4ecdb'); el(lx, ey, 0.036, 0.05, '#241a18'); ln([[ex - 0.09 * f, ey - 0.09], [ex, ey - 0.12], [ex + 0.09 * f, ey - 0.09]], bw, 0.05); continue; }
    el(ex, ey + 0.06, 0.085 * f, 0.026, T[1]); el(ex, ey, 0.096 * f, 0.052, '#f8f1e2'); el(lx, ey - 0.002, 0.05, 0.054, C.tan); el(lx, ey - 0.002, 0.03, 0.036, '#1d1717'); ln([[ex - 0.1 * f, ey + 0.012], [ex, ey - 0.095], [ex + 0.104 * f, ey + 0.008]], ink, 0.036); ln([[ex - (k < 0 ? 0.12 : 0.085) * f, ey - 0.12 + (k < 0 ? 0.045 : 0)], [ex + 0.005 * k, ey - 0.195 - (o.arch ?? 0.01)], [ex + (k > 0 ? 0.12 : 0.085) * f, ey - 0.12 + (k > 0 ? 0.045 : 0)]], bw, 0.05); }
  // nose, mouth, chin
  const nx = fx + t * 0.045; ln([[fx + 0.035 + t * 0.012, -0.06], [nx + 0.04, 0.05], [nx + 0.055, 0.15]], T[2], 0.04); ln([[fx - 0.01 + t * 0.012, -0.05], [nx + 0.005, 0.12]], '#fbf1df', 0.028); ln([[nx - 0.06, 0.165], [nx, 0.2], [nx + 0.062, 0.165]], T[3], 0.034);
  const mx = fx * 0.95, my = 0.285; if (!o.beard) { ln([[mx - 0.09, my], [mx, my - (o.smile ? -0.02 : 0.02)], [mx + 0.09, my]], C.garnet, 0.04); if (!o.small) { ln([[mx - 0.05, my + 0.042], [mx + 0.055, my + 0.042]], C.rose, 0.036); ln([[mx - 0.03, my + 0.095], [mx + 0.045, my + 0.095]], T[2], 0.032); } if (o.chin) ln([[mx - 0.1, 0.42], [mx, 0.47], [mx + 0.12, 0.41]], T[2], 0.026); }
  else { const [b0, b1, b2] = HAIR[o.beard === true ? o.hair || 'dark' : o.beard]; el(cx + t * 0.02, 0.4, 0.27, 0.2, b1); g.fillStyle = b1; g.beginPath(); g.moveTo(cx - 0.29, 0.06); g.quadraticCurveTo(cx - 0.2, 0.24, mx - 0.1, 0.23); g.lineTo(mx + 0.1, 0.23); g.quadraticCurveTo(cx + 0.2, 0.24, cx + 0.29, 0.06); g.lineTo(cx + 0.27, 0.42); g.lineTo(cx - 0.27, 0.42); g.fill(); for (let i = -5; i <= 5; i++) { const a = i / 5; ln([[mx + a * 0.13, 0.31], [mx + a * 0.27, 0.42], [cx + a * 0.17, 0.585 - Math.abs(a) * 0.06]], i % 2 ? b0 : b2, 0.03); } ln([[cx - 0.27, 0.12], [cx - 0.22, 0.28], [cx - 0.21, 0.42]], b0, 0.035); ln([[cx + 0.27, 0.12], [cx + 0.23, 0.28], [cx + 0.21, 0.42]], b0, 0.035); el(mx, my + 0.015, 0.055, 0.02, C.red); ln([[mx - 0.15, my + 0.035], [mx - 0.06, my - 0.055], [mx, my - 0.035]], b0, 0.042); ln([[mx, my - 0.035], [mx + 0.06, my - 0.055], [mx + 0.15, my + 0.035]], b0, 0.042); }
  if (o.pearl) for (const k of [-1, 1]) if (k * t < 0.5) { el(k * 0.315, 0.17, 0.034, 0.042, C.grey); el(k * 0.315, 0.165, 0.024, 0.03, '#fbf7ec'); }
  wreath(); g.restore();

  function wreath() {
    const arc = (a) => [Math.sin(a) * 0.36 + cx * 0.4, -0.06 - Math.cos(a) * 0.27];
    if (o.crown === 'laurel') { ln([arc(-1.35), [0, -0.52], arc(1.35)], C.jade, 0.035); for (let i = -6; i <= 6; i++) { const a = i * 0.215, [px, py] = arc(a), k = i < 0 ? -1 : 1; for (const d of [-1, 1]) el(px + d * 0.012, py - d * 0.036, 0.078, 0.026, (i + d) % 3 ? C.leaf : C.jade, a * 0.6 + d * k * 0.55); } }
    if (o.crown === 'flowers' || o.crown === 'rich') { ln([arc(-1.1), [0, -0.44], arc(1.1)], C.gold, 0.085); ln([arc(-1.1), [0, -0.47], arc(1.1)], C.brown, 0.024); for (const k of [-1, 1]) { const [px, py] = arc(k * 1.08); for (let i = 0; i < 5; i++) el(px + Math.cos(i * 1.257) * 0.045, py + Math.sin(i * 1.257) * 0.045, 0.036, 0.036, i % 2 ? C.gold : C.rose); el(px, py, 0.026, 0.026, C.red); if (o.crown === 'rich') { for (let i = 0; i < 4; i++) { el(k * (0.36 + 0.03 * (i % 2)), -0.08 + i * 0.085, 0.05, 0.036, [C.gold, C.rose, C.tan, C.white][i], k * 0.5); el(k * 0.43, -0.03 + i * 0.09, 0.055, 0.02, C.green, k * 0.7); } for (let i = 0; i < 4; i++) el(k * (0.26 + i * 0.045), -0.36 - i * 0.012, 0.075, 0.022, i % 2 ? C.sky : C.leaf, -k * (0.5 + i * 0.3)); } } }
    if (o.crown === 'horns') { for (const k of [-1, 1]) { const P = (u) => [k * (0.04 + u * 0.55), -0.42 + Math.sin(u * 3.1) * 0.05 - u * u * 0.17]; for (let i = 0; i < 12; i++) { ln([P(i / 12), P((i + 1) / 12)], C.brown, 0.1 * (1 - i / 15)); ln([P(i / 12 + 0.02), P((i + 0.55) / 12)], i % 2 ? C.gold : C.tan, 0.066 * (1 - i / 15)); } ln([[k * 0.27, -0.06], [k * 0.42, 0.03], [k * 0.6, 0.02]], C.garnet, 0.085); ln([[k * 0.28, -0.07], [k * 0.42, 0.01], [k * 0.58, 0.01]], C.rose, 0.045); } }
    if (o.crown === 'small-horns') for (const k of [-1, 1]) ln([[k * 0.07, -0.44], [k * 0.13, -0.55], [k * 0.08, -0.62]], C.ochre, 0.06);
    if (o.crown === 'horns') for (let i = -4; i <= 4; i++) { const [px, py] = arc(i * 0.27); el(px, py + 0.03, 0.08, 0.022, i % 2 ? C.leaf : C.sky, i * 0.2 + (i < 0 ? -0.5 : 0.5)); }
  }
  function profile() {   // looking to the left
    if (t > 0) g.scale(-1, 1);
    el(0.13, -0.06, 0.38, 0.4, h1); el(0.14, -0.07, 0.34, 0.35, h0); for (let i = 0; i < 6; i++) ln([[-0.12 + i * 0.06, -0.38 + i * 0.015], [0.12 + i * 0.06, -0.24], [0.2 + i * 0.045, 0.12 + i * 0.03]], i % 2 ? h2 : h1, 0.035);
    if (o.style !== 'cap') lock([[0.36, 0.08], [0.46, 0.25], [0.3, 0.36]], 0.12);
    g.beginPath(); g.moveTo(-0.13, -0.24); g.quadraticCurveTo(-0.27, -0.17, -0.265, -0.04); g.lineTo(-0.36, 0.115); g.quadraticCurveTo(-0.35, 0.165, -0.265, 0.16); g.lineTo(-0.285, 0.23); g.lineTo(-0.255, 0.275); g.lineTo(-0.285, 0.325); g.quadraticCurveTo(-0.27, 0.47, -0.1, 0.46); g.quadraticCurveTo(0.12, 0.43, 0.16, 0.12); g.lineTo(0.12, -0.2); g.closePath(); g.fillStyle = T[0]; g.fill(); g.strokeStyle = T[3]; g.lineWidth = 0.03; g.stroke();
    el(0.02, 0.3, 0.11, 0.1, T[1]); ln([[-0.24, -0.1], [-0.15, -0.165], [-0.03, -0.1]], bwP(), 0.05); el(-0.15, -0.01, 0.065, 0.042, '#f4ecdb'); el(-0.18, -0.012, 0.032, 0.036, '#1d1717'); ln([[-0.235, -0.01], [-0.16, -0.075], [-0.07, 0.0]], '#33231f', 0.034); ln([[-0.27, 0.255], [-0.17, 0.262]], C.garnet, 0.034); ln([[-0.32, 0.15], [-0.25, 0.12]], T[3], 0.03);
    el(0.16, 0.06, 0.06, 0.1, T[2]); el(0.155, 0.06, 0.034, 0.066, T[0]);
    if (o.beard) { g.fillStyle = h1; g.beginPath(); g.moveTo(-0.29, 0.31); g.quadraticCurveTo(-0.34, 0.6, -0.05, 0.6); g.quadraticCurveTo(0.2, 0.52, 0.17, 0.12); g.quadraticCurveTo(0.04, 0.2, -0.05, 0.3); g.fill(); for (let i = 0; i < 6; i++) ln([[-0.25 + i * 0.06, 0.34 - i * 0.02], [-0.2 + i * 0.06, 0.46], [-0.13 + i * 0.05, 0.55 - i * 0.02]], i % 2 ? h2 : h0, 0.032); ln([[-0.31, 0.24], [-0.2, 0.2], [-0.1, 0.32]], h0, 0.05); }
    if (o.crown === 'laurel') for (let i = 0; i < 6; i++) el(-0.12 + i * 0.09, -0.3 + i * 0.03, 0.075, 0.026, i % 2 ? C.leaf : C.jade, 0.5);
  }
  function bwP() { return h1; }
}
export function poloStick(g, x, y, l) { for (const [c, w] of [[C.brown, 0.022], [C.gold, 0.011]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + 0.045); g.quadraticCurveTo(x - 0.012, y, x + 0.035, y - 0.002); g.quadraticCurveTo(x + l * 0.4, y - 0.002, x + l, y + 0.03); g.stroke(); } }

// the panels of heads, by the report's number, left to right as seen from the hall. `lost`: nothing of the panel was found, its heads are filled in by us after its neighbours
export const HEADS = {
  III: [{ turn: -0.7, style: 'long', crown: 'flowers', pearl: true }, { turn: 0.8, crown: 'laurel', tone: 'fair', smile: true, chin: true, stick: true, style: 'short' }, { turn: -0.12, style: 'long', crown: 'rich', arch: 0.03 }, { turn: 0.65, style: 'long', hair: 'red', beard: true, crown: 'horns', tone: 'tan', arrows: true, look: 0.9 }],
  VI: [{ turn: 0.6, style: 'bald', hair: 'red', beard: true, tone: 'ruddy', look: 1 }, { turn: -0.25, style: 'long', crown: 'laurel', look: 0 }, { turn: -0.6, hair: 'black', tone: 'pale', look: -1 }],
  IX: [{ profile: true, turn: -1, hair: 'dark', beard: true, tone: 'tan' }, { turn: 0.65, style: 'turban', hair: 'chestnut' }, { turn: -0.25, style: 'long', crown: 'flowers', tone: 'pale', chin: true }, { turn: 0.55, style: 'bald', hair: 'white', beard: 'white', tone: 'tan', look: 0.7 }],
  XI: [{ profile: true, turn: -1, hair: 'dark', style: 'long' }, { turn: 0.3, style: 'long', crown: 'flowers' }, { turn: -0.5, hair: 'chestnut' }, { turn: 0.5, style: 'bald', hair: 'white', beard: 'white' }],
  XII: [{ turn: -0.6, style: 'long', crown: 'flowers', pearl: true, chin: true }, { turn: 0.6, style: 'bald', hair: 'white', tone: 'ruddy', beard: 'white' }, { turn: 0.1, hair: 'black', crown: 'small-horns', beard: true, tone: 'tan' }, { turn: -0.4, style: 'long', crown: 'flowers' }],
  XIV: [{ profile: true, turn: 1, hair: 'dark', style: 'long' }, { turn: -0.25, style: 'turban', hair: 'red', chin: true, look: 0 }, { turn: -0.3, style: 'long', crown: 'flowers', chin: true }, { turn: -0.15, hair: 'red', crown: 'laurel', look: -1, chin: true }],
  XVII: [{ turn: -0.65, hair: 'red', low: 0.17 }, { turn: 0.5, style: 'bald', hair: 'white', beard: 'white', tone: 'ruddy', look: 0.2 }, { turn: 0.45, style: 'long', crown: 'flowers', chin: true, look: 0.2 }, { turn: 0.6, crown: 'laurel', hair: 'dark' }],
  lost4: [{ turn: -0.75, style: 'long', crown: 'flowers', pearl: true }, { profile: true, turn: 1, hair: 'black', beard: true, tone: 'tan' }, { turn: -0.3, style: 'long', crown: 'rich', chin: true }, { turn: 0.7, style: 'bald', hair: 'white', beard: 'white', tone: 'ruddy' }],
  lost3: [{ turn: 0.75, hair: 'chestnut', crown: 'laurel' }, { turn: -0.55, style: 'long', crown: 'flowers', pearl: true }, { profile: true, turn: -1, hair: 'red', beard: true, tone: 'tan' }],
};
export function headRow(g, w, h, key) { const L = HEADS[key], a = w / L.length, s0 = Math.min(h * 0.88, a * 0.98); L.forEach((o, i) => { const horns = o.crown === 'horns', s = s0 * (horns ? 0.84 : 1), x = (i + 0.5) * a, y = h * (horns ? 0.56 : 0.47); if (o.stick) poloStick(g, x - a * 0.52, y + s * 0.52, a * 1.1); head(g, x, y, s, o); }); }
