// Who the pilgrims are: body, dress, colours, skin and hair of one person at a time, for every distance. The dress is the
// shared library's (src/lib/people/outfits.js); the mix is counted from the photos f01-327266, f07-889481, f04-070434
// and f07-162692 (notes/crowd.md): half of the men in ihram, the rest in robes, knee-long shirts, caps and wound head cloths, and ordinary light clothes; women in
// abayas, black first, then navy, brown and grey, or in white; a few coloured scarves.
import { PALETTES } from '../../../lib/people.js';

const P = PALETTES.haram, WHITE = ['#f6f5f1', '#f1f0eb', '#f8f7f3', '#ebe9e3', '#f3f1ea'], CAP = ['#f6f5f1', '#ffffff', '#e9e6df', '#f3f1ea', '#d9cfb8', '#55604f'];
const SKIN = ['#ecd0bd', '#e0b99c', '#d2a88b', '#c19376', '#b08468', '#9a7058', '#7f5a48', '#644639', '#4d372e', '#3c2b25'];
const SHOE = ['#3a2f27', '#2a2420', '#5a4636', '#1c1a18', '#6b5138'];
const KINDS = [   // [weight, outfit, bodies, colours of top, bottom, acc, acc2]
  [0.42, 'ihram', ['man', 'man', 'man', 'oldman'], WHITE, null, WHITE, WHITE],
  [0.10, 'thobe', ['man', 'man', 'oldman'], ['#f4f3ef', '#eeeeea', '#f1efe8', '#e6e2d8', '#d8cba8', '#c4d0dc', '#b8a88a', '#8f949a', '#8a7d66', '#cfc3a4'], null, WHITE, CAP],
  [0.03, 'thobeTurban', ['man', 'oldman', 'oldman'], ['#f4f3ef', '#e6e2d8', '#d8cba8', '#8f949a', '#cfc3a4'], null, WHITE, ['#f3f1ea', '#f6f5f1', '#e9e2d0', '#c9b48a', '#7d7f86', '#a34a3c', '#f1efe8']],
  [0.09, 'kameez', ['man', 'man', 'oldman'], ['#efece2', '#cbb892', '#b3a27c', '#a7b6c4', '#8f949a', '#d9d2bf', '#c79a6e', '#8a9a88', '#e9e9e6'], ['#efece2', '#d9d2bf', '#b3a27c', '#c9c9c4'], WHITE, CAP],
  [0.02, 'robe', ['oldman'], ['#e9e6de', '#d8d2c3'], null, ['#2d2620', '#4b3a2a', '#5e564b'], CAP],
  [0.19, 'chador', ['woman', 'woman', 'woman', 'oldwoman'], ['#141416', '#17171a', '#121315', '#1a191c', '#18181b', '#16171c', '#22262f', '#2b303b', '#39312b', '#4a4038', '#4a4a4d', '#2f3532', '#332a2d'], null, WHITE, WHITE],
  [0.10, 'chadorWhite', ['woman', 'woman', 'oldwoman'], ['#f4f3ef', '#efeee9', '#eceae5', '#f0ebe2', '#dfe3e8'], null, null, ['#efede8', '#e9e7e1', '#eeebe4']],
  [0.06, 'shirt', ['man', 'man', 'oldman'], ['#f0efea', '#e6e2d6', '#d9cdb4', '#b4c6d8', '#a3b59a', '#a3947e', '#7b8086', '#e9e9e6', '#7c5b52', '#67717d'], ['#2a2b2f', '#3b3a36', '#cfc7b4', '#e7e3d8', '#5b5245', '#4a4e57'], WHITE, WHITE],
  [0.03, 'manteau', ['woman'], ['#474c55', '#8c8378', '#c2baab', '#6a606a', '#e2ddd2', '#53594f'], ['#1d1e22', '#2b3140', '#3d3a36'], ['#e7e2d8', '#7d6d84', '#74867a', '#dcc0b4', '#8e5f70', '#c9d3dc', '#6a7a8c'], WHITE],
];
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const hex = (h) => parseInt(h.slice(1, 7), 16);

// one person; `tawaf`: the right shoulder bare (only there); `sex`: 'm' | 'f' to ask for one
export function person(r, { tawaf = false, sex = null } = {}) {
  let k; do { let x = r(); k = KINDS[0]; for (const q of KINDS) { x -= q[0]; if (x <= 0) { k = q; break; } } } while (sex && (sex === 'f') !== /woman/.test(k[2][0]));
  const body = pick(r, k[2]), f = /woman/.test(body), old = /^old/.test(body), top = pick(r, k[3]), skin = pick(r, SKIN);
  const outfit = k[1] === 'ihram' && (!tawaf || r() < 0.38) ? 'ihramCovered' : k[1], acc = k[5] ? pick(r, k[5]) : top;
  const shaved = !f && r() < (k[1] === 'ihram' ? 0.38 : 0.2), grey = old || r() < 0.1, g = r(), bare = r() < 0.55;   // what the hands do (material.js, GESTURE); barefoot on the marble, as most are
  return {
    body, outfit, scale: 0.93 + 0.13 * r() + (f ? 0 : 0.01), wide: 0.95 + 0.17 * r() * r(),
    hands: f ? 0 : /^ihram/.test(outfit) ? (g < 0.16 ? 1 : g < 0.27 ? 2 : g < 0.3 ? 3 : 0) : g < 0.09 ? 2 : g < 0.12 ? 3 : 0,
    c: [hex(skin), hex(pick(r, grey ? P.grey : P.hair)), hex(top), hex(k[4] ? pick(r, k[4]) : top), hex(bare ? skin : pick(r, SHOE)), hex(acc), hex(pick(r, k[6])), k[1] === 'chador' ? 0.62 : 0.86],
    p1: [!f && r() < 0.6 ? 0.3 + 0.7 * r() : 0.1 * r(), f ? 1 : shaved ? 0.05 + 0.2 * r() : old ? 0.3 + 0.6 * r() : 1, f ? 1 : 0, r()],
  };
}
