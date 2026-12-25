// The colours of the mallard's drake and duck, by place on the bird (px, py: the side photo of mallard.js) and feather by feather.
import { mix, ss } from '../paint.js';

const n = (x, y) => Math.sin(x * 0.09 + y * 0.05) * 3 + Math.sin(y * 0.21 - x * 0.07) * 2 + Math.sin(x * 0.31 + y * 0.27);
const ORANGE = '#e2692a';
const horn = (part, q, bill, claw = '#3b2a20') => {
  if (part === 'leg' || part === 'toe') return { c: mix(ORANGE, '#c9541f', 0.4 - 0.4 * (q.up || q.front || 0)), m: '#f09a5c' };
  if (part === 'web') return { c: mix('#cf5a22', '#b04a1c', q.v) };
  if (part === 'claw') return { c: claw };
  if (part === 'eye') return { c: '#54301d', m: '#2e1a10', k: 0.55 };
  if (part === 'nail') return { c: '#2b2723' };
  if (part === 'nostril') return { c: '#17130c' };
  if (part === 'bill') return { c: bill(q) };
  return null;
};

// ---- the drake
const HEAD = '#0f211c', RING = '#eeece6', BREAST = '#4a2c25', FLANK = '#b5aea6', BLACK = '#12151a', MANTLE = '#75675a';
const EDGE = [[600, 868], [640, 858], [690, 922], [740, 934], [775, 960], [805, 992], [840, 1030]];
const breastLine = (y) => { let i = 0; while (i < EDGE.length - 2 && y > EDGE[i + 1][0]) i++; const [a, b] = [EDGE[i], EDGE[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); };
const drakeAt = (part, q) => {
  const { px, py, up } = q, w = n(px, py), ring = py - (606 - 0.46 * (px - 842)) + w * 0.5;   // 0 at the upper edge of the white collar
  if (part === 'head' || ring < 0) return { c: mix(HEAD, '#0b1a18', 0.4 * ss(0.2, 0.9, up)), sheen: 1.02 + 0.94 * (part === 'head' ? ss(938, 898, px - (py - 430) * 0.15) * (1 - 0.55 * ss(0.75, 1, up)) : 1) };
  
  const br = px - breastLine(py) + w;
  if (br > -16 || (part === 'neck' && up > -2)) { const back = ss(0.55, 0.9, up); return { c: mix(mix(FLANK, BREAST, ss(-16, 14, br)), '#6d5a4c', back * 0.7), m: '#6d4636', k: 0.2, pat: 0 }; }
  if (px < 585 + w) return { c: up > -0.1 || px < 560 ? BLACK : mix(BLACK, FLANK, ss(560, 585, px)) };
  if (up > 0.15 && px < 700) return { c: mix(BLACK, '#8a7e72', ss(565, 665, px)) };
  if (up > 0.35) return { c: MANTLE, m: '#6b5f55', k: 0.4, wavy: 1 };
  return { c: mix(FLANK, '#e9e7e2', ss(640, 600, px) * 0.8 + ss(-0.6, -0.95, up) * 0.3), m: '#8a8580', k: 0.4, wavy: 1 };
};
export const drake = {
  skin(part, q) {
    const h = horn(part, q, (b) => mix(b.half < 0 ? '#cdb04a' : '#dcc466', '#c4b45c', ss(0.0, 0.25, 0.25 - b.u) * 0.8)); if (h) return h;
    if (part === 'lid') return { c: '#10231c' };
    if (part === 'thigh') return { c: FLANK };
    if (part === 'arm') return { c: q.up < -0.2 ? '#e7e5e0' : '#8b857e' };
    return drakeAt(part, q);
  },
  plume(key, q) {
    const { k } = q, GREY = '#8d867f', wavy = { pat: 1, mk: 0.42, m: '#8a837c' };
    switch (key) {
      case 'primary': return { c: '#7a7068', u: '#cdc9c3', tip: '#5b524b', t0: 0.75, soft: 0.15, under: 0.5, shaft: -0.1, edge: '#8b8177', ew: 0.0004, lap: 0.5 };
      case 'secondary': return k < 0.06 ? { c: GREY, u: '#dedbd6' } : { c: '#15131a', u: '#dad7d2', bar: '#2e3a9a', b0: 0.3, b1: 0.84, soft: 0.012, sheen: 2.98, tip: '#f1efea', t0: 0.93, under: 0.15, shaft: -0.2, lap: 0.8 };
      case 'pcov': return { c: '#81786f', u: '#e4e1dc', edge: '#a0968b', ew: 0.0005 };
      case 'greater': return { c: '#8f8880', u: '#e4e1dc', bar: '#f1efea', b0: 0.7, b1: 0.88, soft: 0.012, tip: '#15131a', t0: 0.88, under: 0 };
      case 'median': case 'lesser': return { c: mix('#8f8880', '#7f766d', q.i % 3 / 3), u: '#e9e6e1', edge: '#a39b92', ew: 0.0005 };
      case 'undercov': case 'undercov2': case 'axillar': return { c: '#f8f6f2', u: '#f8f6f2', lap: 0.45, shaft: -0.03 };
      case 'tertial': case 'scap3': case 'band': case 'scap2': case 'scap1': case 'mantle': case 'mantle2': case 'mantle3': return { c: '#b5aea6', u: '#cfcac3', under: 0, pat: 8, mk: 0.15, b1: 4, shaft: -0.1, lap: key.startsWith('mantle') ? 0.35 : 0.18 };   // (painted by place: ../real/coat.js)
      case 'scap3': return { c: mix('#d9d5cf', '#bdb4ab', k * 0.6), ...(k > 0.75 ? { pat: 5, mk: 0.6, m: '#4b3021' } : wavy), edge: '#e3dfd9', ew: 0.0004, shaft: -0.12, lap: 0.4 };
      case 'band': return { c: mix('#cbc4bc', '#b9aea4', k), pat: 5, mk: 1, m: mix('#54382a', '#3f281c', Math.sin(k * 3.1)), lap: 0.25, shaft: 0 };
      case 'scap2': return { c: mix('#cfc9c2', '#d8d3cd', k), ...wavy, mk: k < 0.25 ? 0.7 : 0.45, lap: 0.35 };
      case 'scap1': return { c: mix('#a39990', '#c6beb6', ss(0.0, 0.6, k)), ...wavy, lap: 0.6 };
      case 'mantle': return { c: mix('#82756a', '#968b80', k), tip: '#a89d92', t0: 0.62, soft: 0.34, pat: 1, mk: 0.6, m: '#5c5148', lap: 0.45 };
      case 'mantle2': return { c: mix('#6f6257', '#91867b', k), tip: '#8f8377', t0: 0.6, soft: 0.34, pat: 1, mk: 0.6, m: '#54483f', lap: 0.7 };
      case 'tail': { const a = Math.abs(k * 2 - 1); return { c: mix('#3a322b', '#f0eeea', ss(0.3, 0.55, a)), u: '#e9e7e2', pat: 6, mk: 0.35 * (1 - a), m: '#6f665e', edge: '#f4f2ee', ew: 0.0012 }; }
      case 'tailcov': return { c: '#0c1112', lap: 0, shaft: 0 };
      case 'undertail': return { c: '#0f1114', u: '#0f1114' };
      case 'collar': return { c: RING, u: RING, lap: 0 };
      case 'curl': return { c: '#0b1112', u: '#0b1112', lap: 0, shaft: 0 };
      default: return { c: '#b5aea6', u: '#b5aea6', pat: 8, mk: q.part === 'neck' ? 0.25 : 0.7, lap: q.px < 640 ? 0 : 0.08, shaft: 0 };
    }
  },
};

// ---- the duck
const DARK = '#3d2a20', BUFF = '#eac39c', PALE = '#eccaa6', WARM = '#c79a74';
const duckAt = (part, q) => {
  const { px, py, up } = q, w = n(px, py);
  if (part === 'head') return { c: py > 470 ? '#dcc4ab' : '#cbb299', m: '#4a392c', k: 0.42 };
  if (part === 'neck' && q.s > 12.2) {
    const crown = ss(424, 410, py + (px - 880) * 0.12 + w * 0.6) * ss(0.1, 0.5, up), eyeLine = Math.exp(-(((py - (429 - (px - 900) * 0.16)) / 5.5) ** 2)) * ss(822, 850, px) * ss(0.95, 0.6, Math.abs(up)), brow = Math.exp(-(((py - (412 - (px - 900) * 0.1)) / 5) ** 2));
    return { c: mix(mix('#cdb49b', '#d8bfa4', brow * 0.6), '#2c2018', Math.min(1, crown * 0.92 + eyeLine * 0.9)), m: '#5a4737', k: 0.3 };
  }
  if (part === 'neck') return { c: mix('#d2ab88', '#cbae94', ss(9.6, 12, q.s)), m: '#46352a', k: 0.55 };
  if (up > 0.45 && px < 760) return { c: '#33261d', m: '#8d7458', k: 0.25, dark: 1 };
  if (px < 590) return { c: mix('#c9b596', '#8c7254', ss(-0.2, 0.4, up)), m: DARK, k: 0.6 };
  return { c: mix(BUFF, WARM, ss(-0.4, 0.5, up) * 0.6), m: DARK, k: 0.72 };
};
export const duck = {
  skin(part, q) {
    const h = horn(part, q, (b) => (b.half < 0 ? '#d8812f' : mix('#d9822e', '#544c48', ss(0.0, 0.16, b.u) * ss(1.0, 0.7, b.u) * ss(-0.35, 0.15, b.up + 0.35 * Math.sin(b.u * 23 + b.lat * 3)) * 0.92))); if (h) return h;
    if (part === 'lid') return { c: '#5f4a37' };
    if (part === 'thigh') return { c: BUFF, m: DARK, k: 0.5 };
    if (part === 'arm') return { c: q.up < -0.2 ? '#e2dcd2' : '#75614e', m: '#a98f6e', k: 0.1 };
    const d = duckAt(part, q); return q.coarse && part !== 'head' && !d.dark ? { ...d, c: mix(d.c, d.m, 0.16), k: Math.min(1, d.k * 1.15) } : d;   // (further off no single feathers lie over the skin: it takes their mean)
  },
  plume(key, q) {
    const { k } = q, shell = (c, ew = 0.0017, loop = 0.85) => ({ c, u: '#b9a68c', edge: q.id % 3 ? PALE : BUFF, ew, pat: 2, mk: loop, m: '#b48f63', shaft: -0.1, lap: 0.7 });
    switch (key) {
      case 'primary': return { c: '#5f5045', u: '#c9c3ba', tip: '#4a3c33', t0: 0.75, soft: 0.15, under: 0.5, shaft: 0.35, edge: '#8d7a67', ew: 0.0006 };
      case 'secondary': return k < 0.06 ? { c: '#6a5848', u: '#dcd7cf' } : { c: '#15131a', u: '#d8d4cc', bar: '#2e3a9a', b0: 0.3, b1: 0.84, soft: 0.012, sheen: 2.98, tip: '#efece5', t0: 0.93, under: 0.15, shaft: -0.2, lap: 0.8 };
      case 'pcov': return { c: '#655547', u: '#e0dbd2', edge: '#9a856c', ew: 0.0006 };
      case 'greater': return { c: '#6f5d4c', u: '#e0dbd2', bar: '#efece5', b0: 0.7, b1: 0.88, soft: 0.012, tip: '#15131a', t0: 0.88, under: 0 };
      case 'median': case 'lesser': return { c: '#6d5b4a', u: '#e6e1d8', pat: 9, lap: 0.25, shaft: 0 };
      case 'scap1': case 'scap2': case 'scap3': case 'band': case 'mantle': case 'mantle2': case 'mantle3': return { c: '#4c392c', u: '#b9a68c', pat: 9, lap: 0.25, shaft: 0 };   // (painted by place: ../real/coat.js)
      case 'undercov': case 'undercov2': case 'axillar': return { c: '#e8e3da', u: '#e8e3da', pat: 6, mk: 0.12, m: '#8f7a62' };
      case 'tertial': return { c: mix('#4d3b2e', '#5d4a3a', k), u: '#a8967f', edge: '#c9b08c', ew: 0.0012, shaft: -0.3, lap: 0.8 };
      case 'tail': return { c: '#5f4b3a', u: '#d9ccb6', edge: '#d8c7ab', ew: 0.0017, pat: 2, mk: 0.7, m: '#d6c19f' };
      case 'tailcov': case 'undertail': return { ...shell(DARK, 0.0011), edge: '#c4a684', m: '#8f7355', mk: 0.45, u: '#d9c9ad', ...(key === 'undertail' ? { c: '#d9c9ad', edge: '#e2d5bd', pat: 6, mk: 0.8, m: DARK } : {}) };
      case 'collar': return { c: '#b89c78', u: '#b89c78', lap: 0 };
      case 'curl': return { c: DARK };
      default: { const b = duckAt(q.part, q), t = q.part === 'neck'; if (b.dark) return { c: b.c, u: b.c, edge: '#7a654d', ew: 0.0006 + 0.0005 * ((q.id * 0.618) % 1), lap: 0.7 }; if (t) { const f = ss(13.1, 11.2, q.s); return { c: mix(mix(b.c, '#e2bf9f', 0.3 * f), '#d8bfa6', 0.75 * ss(10.6, 13.0, q.s)), u: b.c, pat: 7, mk: 0.9 * ss(13.8, 10.6, q.s), m: b.m, lap: 0.4 * f }; }
        const breast = ss(860, 965, q.px) + 0.45 * (((q.id * 0.618) % 1) - 0.5), low = ss(-0.35, -0.85, q.up); if (breast <= 0.4 && low <= 0.4) return { c: '#5b4433', u: b.c, pat: 9, lap: 0.3, shaft: 0 };
        return { c: mix(b.c, '#d4ae88', low * 0.5), u: b.c, pat: 7, mk: 0.95 - 0.35 * low, m: DARK, lap: breast > 0.4 ? 0.3 : 0.5 }; }
    }
  },
};
