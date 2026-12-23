// The "fish" repeat (herati): a small flower in a lozenge, a round rosette, four curled leaves round it: the ground of the carpets of Tabriz, by hand and by machine.
// Two flowers and two rosettes make a repeat, set like a chessboard. fish(): a tile whose colours are renamed for each ground it lies on.
import { Chart } from './chart.js';
export const FISH = { ground: '#000001', leaf: '#000002', white: '#000003', heart: '#000004', heart2: '#000005', round: '#000006', ball: '#000007', stem: '#000008', tick: '#000009' };
// w, h: knots of a repeat; W, H: its millimetres. The quarter is drawn once and mirrored
export function fish(w, h, W, H, style = 'dark') {
  const c = new Chart(w, h, { mm: [w / W, h / H], colours: FISH, ground: 'ground' }), u = W / 100, v = H / 71.4;
  const at = (x, y, f) => { for (const [i, j] of [[0, 0], [1, 1]]) for (const X of [-1, 0, 1]) for (const Y of [-1, 0, 1]) c.at({ x: x + (i / 2 + X) * W, y: y + (j / 2 + Y) * H, sx: u, sy: v }, f); }, four = (f) => { for (const a of [1, -1]) for (const b of [1, -1]) f(a, b); };
  if (style === 'dark') {
    at(0, 0, () => { four((a, b) => { c.leaf([a * 8, b * 5], [a * 19.6, b * 11], 10, 'leaf', 0.55, a * b * 0.1); c.leaf([a * 17.6, b * 11], [a * 31, b * 18], 11, a * b > 0 ? 'ball' : 'leaf', 0.5, a * b * 0.12); c.disc(a * 14, b * 7.6, 1.5, 'white'); c.disc(a * 24, b * 13.6, 1.6, a * b > 0 ? 'white' : 'heart2'); c.leaf([a * 27, b * 6], [a * 35, b * 11], 4.6, 'stem'); c.leaf([a * 5, b * 15], [a * 13, b * 18.5], 4.4, 'tick'); }); for (const b of [1, -1]) { c.leaf([0, b * 12], [0, b * 22], 9, 'stem', 0.5); c.disc(0, b * 17, 1.4, 'tick'); } });
    at(0, H / 2, () => { for (const a of [1, -1]) { c.disc(a * 18.5, 0, 8.6, 'ground', 9.4); c.disc(a * 18.5, -3.6, 4.6, 'ball', 4); c.disc(a * 18.5, 4, 4.6, 'leaf', 3.8); c.disc(a * 22, 0, 2, 'white'); c.disc(a * 12.6, 0, 1.7, 'stem'); c.line([[a * 15, -5], [a * 18, 0], [a * 15, 5]], 1.4, 'tick'); }
      four((a, b) => { c.line([[a * 5, b * 11.5], [a * 10.5, b * 14.6], [a * 15, b * 12.5], [a * 14.5, b * 8.5]].map((p) => p), [3, 5.6, 5.6, 3.2], 'ground'); c.disc(a * 9.2, b * 9.8, 2.5, 'white'); c.disc(a * 17, b * 16.4, 2.4, 'white'); c.disc(a * 4.6, b * 14.6, 1.6, 'heart2'); });
      c.disc(0, 0, 8.4, 'ground'); c.petals(0, 0, 4, 3.4, 10.8, 6.4, 'round', 0); c.petals(0, 0, 4, 4, 10, 5, 'leaf', 45); c.petals(0, 0, 8, 7, 10, 2, 'white', 22.5); c.disc(0, 0, 3.6, 'round'); c.line([[-7, -4], [-3, -6.5]], 1.4, 'ground'); c.line([[7, 4], [3, 6.5]], 1.4, 'ground'); c.petals(0, 0, 6, 1.6, 4.6, 2, 'tick'); });
    at(0, 0, () => { for (const a of [1, -1]) { c.line([[a * 8, 0], [a * 19, 0]], 8, 'ground'); c.disc(a * 13, 0, 3.4, 'white'); c.disc(0, a * 9.6, 2.9, 'white'); }
      c.area([[-8.6, 0], [0, -7.6], [8.6, 0], [0, 7.6]], 'ground'); c.area([[-7.4, 0], [-3.5, -5], [3.5, -5], [7.4, 0], [3.5, 5], [-3.5, 5]], 'heart'); c.disc(0, 0, 2.2, 'heart2'); });
  } else {
    at(0, H / 2, () => { c.disc(0, 0, 9.6, 'tick', 9); c.disc(0, 0, 8.5, 'round', 8); c.petals(0, 0, 6, 5, 11, 6, 'round', 30); c.disc(0, 0, 2, 'heart2'); for (const a of [1, -1]) { c.disc(a * 17, 0, 5.6, 'ball', 6.4); c.line([[a * 11.4, -6], [a * 10.4, 0], [a * 11.4, 6]], 1.2, 'tick'); } });
    at(0, 0, () => { four((a, b) => { c.leaf([a * 7, b * 8], [a * 23, b * 15], 8, 'leaf', 0.5, a * b * 0.2); c.disc(a * 26, b * 8.6, 4.8, 'ball'); c.line([[a * 21.5, b * 13], [a * 24, b * 16], [a * 28, b * 15]], 1.3, 'tick'); c.disc(a * 13.5, b * 15.5, 1.6, 'white'); c.line([[a * 9, b * 7], [a * 15, b * 7.5], [a * 22, b * 12]], 1.3, 'tick'); c.disc(a * 33, b * 13, 1.6, 'white'); c.disc(a * 26, b * 8.6, 1.5, 'heart2'); });
      for (const b of [1, -1]) { c.disc(0, b * 15.6, 3.1, 'heart2'); c.disc(0, b * 15.2, 2.3, 'white', 2.6); c.line([[-5.5, b * 12], [-3.2, b * 10]], 1.2, 'tick'); c.line([[5.5, b * 12], [3.2, b * 10]], 1.2, 'tick'); }
      c.area([[-10.5, 0], [-5, -7], [5, -7], [10.5, 0], [5, 7], [-5, 7]], 'heart'); c.area([[-8.6, 0], [-4, -5.8], [4, -5.8], [8.6, 0], [4, 5.8], [-4, 5.8]], 'white'); c.disc(0, 0, 3.2, 'heart'); c.disc(0, 0, 1.2, 'tick'); });
    for (const s of [1, -1]) for (const v of [1, -1]) at(s * W / 4, v * H / 4, () => { c.petals(0, 0, 5, 1, 5.2, 3.6, 'white', v * 20); c.disc(0, 0, 1.7, 'heart'); c.line([[-7, 2], [-9.4, 5]], 1.2, 'tick'); c.line([[7, -2], [9.4, -5]], 1.2, 'tick'); });
  }
  return c;
}
