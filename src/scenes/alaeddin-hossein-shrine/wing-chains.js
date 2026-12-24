// The pilasters of the halls' short south faces, brick by brick: buff bricks standing in steps, on them chains of lozenges in small glazed squares, dark brown and turquoise, three great lozenges in every pilaster. West
// (os2282 and os2095 at full size): every great lozenge holds a piece of square Kufic in turquoise brick, nine in all, each different; traced square by square and compared by a second pair of eyes
// (reviews/2026-12-24-pass19-read-back-kufic.md); only the name of God in the middle of F is read for certain. Over the middle ones runs an iron tie, as in the photo (hall-wing.js); behind it one course of D is seen on no picture: only its two sure bricks are set. East (c2017-4 at 8320 px, 2017): two turquoise quatrefoils in their place.
import { Mesh, MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { box } from './kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/wing-chains', name: { fa: 'زنجیرهٔ لوزی و کوفی بنایی', en: 'Chains of lozenges with square Kufic' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  sources: ['photos os2282, os2095, c2017-4 (SOURCES.md)', "places/alaeddin-hossein-shrine/NOTES.md#the-halls-short-south-faces"],
};
export const PIECES = {   // as one sees them, from the upper left
  A: ['###.#.#.#', '#.#.#.#.#', '#.#...###', '..#.#...#', '#.#.#.###', '....#.#.#', '#.###.###', '........#', '#########'],
  B: ['#####..##', '....#....', '#.#.#.###', '#.......#', '#...#####', '#........', '#.###.#.#', '#.#.#.#.#', '###.#####'],
  I: ['####.####', '...#.#..#', '#..#.##.#', '........#', '#.###...#', '....#...#', '#####.###', '........#', '##.######'],
  C: ['#########', '#.#......', '###.#.#.#', '......#.#', '###.#.#.#', '..#...#..', '###.#####', '#.#.#...#', '#########'],
  D: ['#.#.#####', '....#...#', '###.###.#', '#.......#', '#.......#', '........#', '#.#.#.#.#', '#...#.#.#', '#########'],
  E: ['#.#.#####', '....#...#', '###.###.#', '#.......#', '#####.###', '........#', '#.#.###.#', '#...#.#.#', '#####.###'],
  F: ['..###.###..', '....###.#..', '..###.###..', '...........', '#.###.#.#.#', '#...#.#.#.#', '#.###.#.#.#', '#.#.#.#.#.#', '#.#######.#', '...........', '..###.###..', '..#.###....', '..###.###..'],
  G: ['..###.###..', '..#.#.#.#..', '..###.#.#..', '#...#.#.#..', '###.#.#.###', '..#.###.#.#', '###.....###', '#.#.###.#..', '###.#.#.###', '..#.#.#...#', '..#.#.###..', '..#.#.#.#..', '..###.###..'],
  H: ['.###...###.', '.#.......#.', '.#.##.##.#.', '.#.#...#.#.', '.####.####.', '##.......##', '.###...###.'],
};
export const WEST_CHAINS = [['F', 'G', 'H'], ['C', 'D', 'E'], ['A', 'B', 'I']];   // the pilasters from the shrine outward, each from above
const w = 0.85, h = 9.1, U = 0.0508, TEAL = '#5f9c98', DARK = '#2c2024';
function pilaster(g, x0, words, R) {
  const cy = [0.858, 0.5, 0.142].map((f) => f * h), mx = x0 + w / 2, b = 0.0475; g.fillStyle = '#8f7a50'; g.fillRect(x0, 0, w, h);
  const brick = (x, y, a, c) => { const v = 0.92 + R() * 0.15; g.fillStyle = `rgb(${217 * v | 0},${193 * v | 0},${140 * v | 0})`; g.fillRect(x + 0.004, y + 0.004, a - 0.008, c - 0.008); g.fillStyle = 'rgba(255,244,206,0.35)'; g.fillRect(x + 0.004, y + c - 0.014, a - 0.008, 0.01); };
  g.save(); g.beginPath(); g.rect(x0, 0, w, h); g.clip(); const nx = Math.ceil(w / b / 2);
  // level courses near the pilaster's axis inside the lozenges, upright bricks in steps beside them
  const wide = (y) => { let q = 0; for (const c of cy) { const d = Math.abs(y - c); q = Math.max(q, d < 0.1 ? 0.42 : d < 0.5 ? 0.42 * (0.5 - d) / 0.4 : d < 1.045 ? 0.265 * Math.max(0, 1 - Math.abs(d - 0.773) / 0.271) : 0); } return q; };
  for (let i = -nx; i < nx; i++) { const k = i < 0 ? -i - 1 : i, x = mx + i * b; for (let j = -2; j < h / (b * 4) + 3; j++) brick(x, j * b * 4 + (k % 4) * b, b, b * 4); }
  for (let j = 0; j < h / b; j++) { const y = j * b, q = Math.floor(wide(y + b / 2) / b) * b; if (q < b) continue; g.fillStyle = '#8f7a50'; g.fillRect(mx - q, y, 2 * q, b); for (let x = -q - (j % 2) * b * 1.5; x < q; x += b * 3) { const a = Math.max(-q, x), e = Math.min(q, x + b * 3); if (e - a > 0.012) brick(mx + a, y, e - a, b); } }
  const bead = (x, y, col, s = 0.0185) => { g.fillStyle = col; g.fillRect(x - s, y - s, 2 * s, 2 * s); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - s, y + s * 0.4, 2 * s, s * 0.5); }, run = (ax, ay, bx, by, col) => { const n = Math.max(1, Math.round(Math.abs(bx - ax) / b)); for (let i = 0; i <= n; i++) bead(mx + ax + (bx - ax) * i / n, ay + (by - ay) * i / n, col); }, four = (y, col) => { for (const [a, c] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) bead(mx + a * 0.034, y + c * 0.034, col); };
  cy.forEach((c, i) => { for (const s of [-1, 1]) { for (const e of [-1, 1]) { run(0, c + s * 0.5, e * 0.415, c + s * 0.1, DARK); run(e * 0.415, c + s * 0.1, e * 0.29, c, DARK); for (const t of [-1, 1]) run(0, c + s * (0.773 + t * 0.271), e * 0.265, c + s * 0.773, DARK); bead(mx + e * 0.17, c + s * 0.773, DARK); run(e * 0.415, c + s * 0.96, 0, c + s * 1.386, TEAL); for (const t of [-1, 1]) run(0, c + s * (1.638 + t * 0.25), e * 0.265, c + s * 1.638, TEAL); } four(c + s * 0.773, TEAL); four(c + s * 1.638, DARK); }
    if (words) { const P = PIECES[words[i]], n = P.length, m = P[0].length; P.forEach((l, j) => [...l].forEach((q, k) => { if (q !== '#') return; const x = mx + (k - m / 2) * U, y = c + (n / 2 - j - 1) * U, r = l[k + 1] === '#' ? U : U - 0.006, d = P[j + 1]?.[k] === '#' ? 0 : 0.006; g.fillStyle = TEAL; g.fillRect(x, y + d, r, U - d); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, y + U * 0.7, r, U * 0.12); })); } else for (const s of [-1, 1]) four(c + s * 0.1, TEAL); });
  for (const e of [-1, 1]) { g.fillStyle = TEAL; g.fillRect(mx + e * (w / 2 - 0.012) - 0.008, 0, 0.016, h); } g.restore();
}
export function chainSheet(west) { const px = 340, n = west ? 3 : 1, [c, g] = canvas(Math.round(w * px * n), Math.round(h * px)), R = rng(8); g.setTransform(px, 0, 0, -px, 0, h * px); for (let i = 0; i < n; i++) pilaster(g, i * w, west ? WEST_CHAINS[2 - i] : null, R); return tex(c, false); }
export function build() { return new Mesh(box(0, w * 3, 0, h, -0.05, 0), new MeshStandardMaterial({ map: (() => { const t = chainSheet(true); t.repeat.set(1 / (w * 3), 1 / h); return t; })(), roughness: 0.8 })); }
