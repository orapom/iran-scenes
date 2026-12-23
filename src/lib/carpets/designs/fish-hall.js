// The carpet of the great halls at the shrine of Sayyid Ala al-Din Husayn, Shiraz: 2.5 x 3.5 m, woven by machine, the "fish" design of Tabriz in beige, salmon and ivory with a dark oval.
// A quarter is drawn, the rest is its mirror. All places were read off a photo laid flat (README) as if it were 3 x 4 m: the units below are 1500 across and 2000 along the quarter (0.83 and 0.88 mm), from the carpet's corner, or from its middle where it says so.
import { Chart, run, scallops, smooth } from '../draw/chart.js';
import { fish } from '../draw/fish.js';
import { filler, flower, palmette, tendrils, wheel } from '../draw/border.js';

export const COLOURS = { salmon: '#bf9a6f', apricot: '#c1a47b', cream: '#c1b290', olive: '#b1a182', ivory: '#ccc1a9', dark: '#3a3036', black: '#332b30', brown: '#8b6b52', rust: '#94503a', red: '#7e3b36', yellow: '#cfb47c', orange: '#c08f5a', white: '#d8d2c0', pale: '#c4bfac', blue: '#94a0a4', deep: '#5a6064', rosy: '#b38f76', rose: '#a67f6c', rose2: '#cbb39f', pink: '#c5a98c', lilac: '#a49da4', green: '#8f8d70', tan: '#b7a586', grey: '#afaa97', ball: '#a89474' };
export const SIZE = [2.5, 3.5], KNOTS = [2100, 2800];
const SIDE = 448, END = 375, X = 1500, Y = 2000;

const at = (L) => L.map(([x, y]) => [X - x, Y - y]);                                          // from the middle to the corner's count
const OVAL = [[1110, 545], [1048, 655], [1001, 726], [961, 813], [924, 880], [875, 960], [815, 1033], [750, 1118], [675, 1240], [610, 1318], [545, 1390], [480, 1453], [415, 1520], [318, 1606], [235, 1680]];
const OLIVE = [[1110, 975], [1043, 1047], [999, 1103], [934, 1185], [859, 1257], [794, 1330], [745, 1400], [675, 1462], [621, 1535], [572, 1594], [500, 1680]], CORNER = [[1110, 1285], [1043, 1347], [999, 1405], [945, 1456], [886, 1525], [848, 1575], [821, 1614], [765, 1680]];
const DARK = [[958, 175], [956, 218], [934, 360], [891, 492], [826, 656], [757, 795], [664, 943], [556, 1098], [448, 1232], [307, 1366], [205, 1456], [150, 1494]];
const NOTCH_END = [[150, 1494], [107, 1508], [74, 1494], [66, 1465], [84, 1446], [104, 1450], [116, 1430], [112, 1398], [84, 1374], [44, 1376], [24, 1362], [0, 1336]], NOTCH_SIDE = [[770, 0], [796, 22], [806, 42], [842, 60], [852, 96], [874, 120], [905, 122], [922, 108], [944, 112], [960, 134], [958, 175]];
const MEDAL = [[541, 0], [538, 66], [522, 130], [480, 232], [420, 343], [350, 431], [253, 508], [167, 582], [80, 650], [24, 700], [0, 727]], RING2 = [[378, 0], [368, 70], [342, 140], [300, 225], [220, 345], [140, 418], [58, 474], [0, 506]], RING3 = [[218, 0], [207, 70], [172, 140], [112, 208], [50, 262], [0, 302]], RING4 = [[119, 0], [110, 40], [74, 84], [32, 118], [0, 140]];
const PENDANT = [[0, 786], [44, 790], [74, 812], [84, 850], [70, 886], [52, 912], [58, 936], [90, 944], [128, 938], [152, 962], [148, 996], [120, 1016], [118, 1040], [92, 1052], [84, 1078], [52, 1086], [36, 1112], [0, 1142]];

export const draw = (q) => run(steps(q));
export function* steps(q = 1) {   // in small steps, for a page that goes on drawing; q: 1 all knots, 0.5 half as many each way (phones)
  const w = Math.round(1050 * q), h = Math.round(1400 * q), mm = [w / X, h / Y], c = new Chart(w, h, { mm, colours: COLOURS, ground: 'ivory' }), z = c.zones(), O = [X, Y];
  const curve = (g, p, b) => at(p ? scallops(g, p, b) : smooth(g, false)), round = (p, first, last) => [...p, ...(last ? [last] : []), O, ...(first ? [first] : [])];
  // the grounds, one in the other
  const L3 = curve(CORNER, 92, 0.34), L2 = curve(OLIVE, 92, 0.34), L1 = curve(OVAL, 95, 0.3), D = [...at(smooth(NOTCH_SIDE, false)), ...curve(DARK, 50, 0.42), ...at(smooth(NOTCH_END, false))], M1 = curve(MEDAL, 88, 0.3), M2 = curve(RING2, 74, 0.28), M3 = curve(RING3, 60, 0.26), M4 = curve(RING4, 44, 0.2), P = at(smooth(PENDANT, false));
  z.rect(0, 0, X, Y, 1); for (const [p, k] of [[L3, 2], [L2, 3], [L1, 4]]) z.area(round(p, [390, Y], [X, 320]), k); z.area(round(D), 5); z.area(round(M1), 6); z.area([...P], 6); z.area(round(M2), 7); z.area(round(M3), 8); z.area(round(M4), 9);
  // the repeat, once for all, its colours changed from ground to ground
  const tw = Math.round(70 * q), th = Math.round(50 * q), F = fish(tw, th, 100, 71.4, 'dark'), G = fish(tw, th, 100, 71.4, 'pale'), ox = Math.round(w), oy = Math.round(h);
  const on = (g, o = {}) => ({ ground: g, leaf: 'tan', white: 'ivory', heart: 'rust', heart2: 'rosy', round: 'cream', ball: 'pink', stem: 'pink', tick: 'green', ...o });
  yield; const cream = [G, on('cream', { leaf: 'olive', heart: 'rosy', heart2: 'pink', round: 'tan', ball: 'pink', white: 'white', tick: 'green' })], olive = [G, on('olive', { heart: 'rose', heart2: 'rosy', round: 'cream', ball: 'rosy', white: 'ivory', tick: 'brown' })];
  yield* c.tiles(z.px, {
    1: [G, on('ivory', { leaf: 'pale', white: 'white', heart: 'orange', heart2: 'rosy', round: 'cream', ball: 'pink', tick: 'blue' })], 2: [G, on('apricot', { heart: 'rust', heart2: 'rosy', round: 'tan', ball: 'rosy', white: 'ivory', tick: 'brown' })], 3: olive, 4: cream,
    5: [F, { ground: 'dark', leaf: 'tan', white: 'white', heart: 'orange', heart2: 'yellow', round: 'grey', ball: 'ball', stem: 'pink', tick: 'brown' }],
    6: [G, on('apricot', { heart: 'rust', heart2: 'rosy', round: 'tan', ball: 'rosy', white: 'ivory', tick: 'brown' })], 7: olive, 8: cream, 9: [G, on('ivory', { leaf: 'pale', white: 'white', heart: 'orange', heart2: 'pink', round: 'cream', ball: 'rose2', tick: 'grey' })],
  }, ox, oy);
  // their edges: each a few lines of its own colours, on one side only
  const edge = (p, zone, lines) => c.within(z.px, zone, () => { for (const [d, col] of lines) c.line(p, d * 2, col); });
  edge(L3, 1, [[13.5, 'deep'], [12, 'cream'], [7, 'yellow'], [2, 'green']]); edge(L3, 2, [[6.5, 'white'], [1.6, 'green']]);
  yield; edge(L2, 2, [[8.6, 'brown'], [7.4, 'yellow'], [1.8, 'green']]); edge(L2, 3, [[10.6, 'deep'], [8.6, 'ivory'], [1.8, 'green']]);
  yield; edge(L1, 3, [[6.4, 'brown'], [4.6, 'rust']]); edge(L1, 4, [[9, 'pale'], [3.4, 'ivory']]);
  yield; edge(D, 4, [[27, 'pale'], [23, 'orange'], [20.5, 'cream']]);
  for (const [p, i] of [[M1, 6], [P, 6]]) { edge(p, 5, [[4, 'black']]); edge(p, i, [[9.4, 'brown'], [8.4, 'pale'], [5.6, 'blue'], [4, 'ivory']]); }
  yield; edge(M2, 6, [[7, 'ivory'], [3, 'brown']]); edge(M2, 7, [[7, 'blue'], [4, 'cream']]); edge(M3, 7, [[5, 'cream'], [2.5, 'green']]); edge(M3, 8, [[5, 'pale']]); edge(M4, 8, [[6, 'rosy'], [2.5, 'rust']]); edge(M4, 9, [[5, 'white']]);
  c.at({ x: X, y: Y - 757 }, () => { c.leaf([0, 34], [0, -34], 38, 'black', 0.5); c.leaf([0, 32], [0, -30], 28, 'orange', 0.5); c.disc(0, 0, 6, 'yellow'); c.disc(0, 22, 7, 'ivory'); c.disc(0, -24, 6, 'ivory'); });
  yield; yield* border(c, mm); return c;
}

// The borders. t: millimetres in from the edge, as on the long side; the ends are narrower (375 for 448) and squeezed the same way. s: along the edge.
const WIDE = [138, 322], LINES = [[0, 2, 'brown'], [2, 5.4, 'ivory'], [5.4, 7.6, 'deep'], [7.6, 11, 'ivory'], [11, 12.4, 'brown'], [26, 27.6, 'red'], [27.6, 31.4, 'pink'], [31.4, 33, 'dark'], [48, 49.4, 'red'], [49.4, 53, 'ivory'], [53, 54.6, 'deep'], [54.6, 58, 'ivory'], [58, 59.5, 'dark'], [77, 80.2, 'ivory'], [80.2, 82.6, 'deep'], [82.6, 87, 'ivory'], [87, 88.5, 'deep'], [100, 101.5, 'red'], [101.5, 106, 'pink'], [106, 107.5, 'deep'], [121, 122.5, 'deep'], [122.5, 127, 'ivory'], [127, 129, 'deep'], [129, 133.4, 'ivory'], [133.4, 135, 'brown'], [135, 138, 'salmon']];
const tri = (s, p) => Math.abs(((s % p) + p) % p - p / 2) / (p / 2);                          // 1 at the ends of a repeat, 0 in its middle
function bead(t, a, b, s, p, [ground, one, two, eye]) { const v = (t - a) / (b - a) * 2 - 1, k = Math.floor(s / p), u = tri(s, p); if (u + Math.abs(v) * 0.62 < 0.86) return u < 0.2 && Math.abs(v) < 0.34 ? eye : (k & 1 ? two : one); return ground; }
function lozenge(t, a, b, s, p, [ground, one, eye]) { const v = Math.abs((t - a) / (b - a) * 2 - 1), u = tri(s, p), d = u + v; return d < 0.36 ? eye : d < 0.9 ? one : d > 1.55 ? eye : ground; }
function pods(t, a, b, s, p) { const v = (t - a) / (b - a), u = ((s % p) + p) % p / p, top = u < 0.7 ? Math.min(1, Math.min(u, 0.7 - u) / 0.14) : 0; if (u >= 0.7) { const q = Math.hypot((u - 0.85) / 0.13, (v - 0.5) / 0.46); return q < 0.4 ? 'orange' : q < 1 ? 'ivory' : 'rosy'; } const e = 0.12 + 0.76 * top; return Math.abs(v - e) < 0.13 ? (u < 0.12 || u > 0.58 ? 'red' : 'black') : v < e ? (Math.abs(v - 0.38) < 0.16 && Math.abs(u - 0.35) < 0.14 ? 'pale' : 'cream') : 'tan'; }
function guard(t, s, end, kx) {
  for (const [a, b, col] of LINES) if (t >= a && t < b) return end && (col === 'ivory' || col === 'pink') && (Math.floor(kx / 2) & 1) ? (t < 60 ? 'tan' : 'green') : col;       // on the ends the pale lines are broken: two knots pale, two dark
  if (t < 26) return lozenge(t, 13, 26, s, 13.5, ['tan', 'ivory', 'rosy']); if (t < 48) return bead(t, 33, 48, s, 17, ['rosy', 'cream', 'pink', 'orange']); if (t < 77) return pods(t, 59.5, 77, s, 76); if (t < 100) return bead(t, 88.5, 100, s, 25, ['green', 'pale', 'lilac', 'white']); return lozenge(t, 108, 121, s, 13.5, ['pink', 'ivory', 'rust']);
}
function* border(c, mm) {
  const { w, h } = c; for (let y = 0; y < h; y++) { const Yy = (y + 0.5) / mm[1]; for (let x = 0; x < w; x++) { const Xx = (x + 0.5) / mm[0]; if (Xx >= SIDE && Yy >= END) break;
    const end = Yy / END < Xx / SIDE, t = end ? Yy * SIDE / END : Xx, s = end ? X - Xx : Y - Yy; let col = 'salmon'; if (t < WIDE[0]) col = guard(t, s, end, end ? x : y); else if (t >= WIDE[1]) col = guard((SIDE - t) * 138 / 126, s, end, end ? x : y); c.px[y * w + x] = c.id(col); } if ((y & 15) === 15) yield; }
  const keep = new Uint8Array(w * h), K = COLOURS_OF; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const Xx = (x + 0.5) / mm[0], Yy = (y + 0.5) / mm[1]; if (Xx > SIDE && Yy > END) continue; const t = Yy / END < Xx / SIDE ? Yy * SIDE / END : Xx; keep[y * w + x] = t >= WIDE[0] && t < WIDE[1] ? 1 : 0; }
  const mid = (WIDE[0] + WIDE[1]) / 2, my = mid * END / SIDE;
  for (let i = -1; i < 13; i++) { yield; c.within(keep, 1, () => { if (i < 9) c.at({ x: 404 + 156.6 * i, y: my, sx: 1.05, sy: 0.96 }, () => unit(c, K, i)); c.at({ x: mid, y: 355 + 149.5 * i, turn: -90, flip: true, size: 1.05 }, () => unit(c, K, i)); }); }
  yield; c.within(keep, 1, () => {
    c.rect(WIDE[0], 0, 306, 270, 'salmon'); c.at({ x: 232, y: 192, turn: -45, size: 0.98 }, () => palmette(c, K, { arms: false }));                     // the corner: a palmette looking inward, two branches to the first wheels
    for (const [a, m] of [[1, false], [1, true]]) { void a; c.at({ x: 232, y: 192, turn: m ? -90 : 0, flip: m }, () => { const P = [[36, -22], [52, -34], [72, -42], [92, -58]]; c.line(P, [14, 16, 13, 5], K.ink); c.line(P, [10, 12, 9, 2], K.white); c.line(P.slice(0, 3), 2, K.blue); }); }
    for (const [x, y, r] of [[160, 128, 15], [166, 246, 13], [300, 126, 13], [292, 244, 16]]) c.at({ x, y }, () => flower(c, r, K, 7)); for (const [x, y] of [[196, 124], [160, 170], [250, 262], [268, 122]]) c.line([[x - 8, y], [x, y - 7], [x + 8, y], [x + 2, y + 6]], 2.4, K.cream);
  });
}
const COLOURS_OF = { ink: 'deep', brown: 'brown', white: 'ivory', blue: 'blue', rose: 'rosy', yellow: 'yellow', rust: 'rust', cream: 'cream', pale: 'pale', orange: 'orange', rosy: 'rosy', rose2: 'rose2' };
function unit(c, K, i) { filler(c, K, i); tendrils(c, K); const k = ((i % 4) + 4) % 4; if (k === 0) wheel(c, K); else if (k === 2) c.at({ flip: true }, () => wheel(c, K)); else if (k === 1) palmette(c, K); else c.at({ turn: 180 }, () => palmette(c, K, { rose: true })); }
