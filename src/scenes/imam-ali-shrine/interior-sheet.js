// The materials of the shrine's inside, from the close photos d08-d13, e01, e02, e08: green onyx slabs on the floor
// and dado, the blue mosaic tile of the drum and the inner dome, the cobalt bands with white scrolls (the bands carry
// verses in reality; none is confirmed word for word, so no letters are drawn), the white veined marble of the riwaqs,
// and the Persian carpets. Rooms are lit by their own lamps day and night, so these materials carry that light.
import { MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { dataTex } from '../../lib/shrine/textures.js';

export const meta = {
  id: 'imam-ali-shrine/interior-materials', name: { fa: 'مصالح درون حرم', en: 'Materials of the interior' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos d08-d13, e01, e02, e08 (SOURCES.md)'],
};

// polished stone in slabs: a tiling sheet n x n slabs; `cols` run dark to light, `rust` tints some veins
export function stone(S, n, seed, cols, rust, joint) {
  const r = rng(seed), A = noise2(seed + 1, 32), B = noise2(seed + 2, 64), px = new Uint8Array(S * S * 4), c = cols.map((h) => new Color(h)), ru = new Color(rust), jc = new Color(joint);
  const T = Array.from({ length: n * n }, () => [r() * 30, r() * 30, 0.86 + r() * 0.24]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = Math.floor(x / S * n), j = Math.floor(y / S * n), [ox, oy, l] = T[j * n + i], u = x / S * n * 2.2 + ox, v = y / S * n * 2.2 + oy;
    const w = fbm(A, u, v, 4), m = Math.min(0.999, Math.max(0, (fbm(B, u * 1.3 + w * 3, v * 1.3 - w * 2, 4) - 0.25) * 2)) * (c.length - 1), k = Math.floor(m), f = m - k;
    const vein = Math.pow(1 - Math.abs(Math.sin((w * 5 + u * 0.6) * 2.4)), 14), jd = Math.min(x % (S / n), y % (S / n)), jn = jd < 2 ? 0.7 : 0;
    const ch = (q) => { let a = (c[k][q] * (1 - f) + c[Math.min(k + 1, c.length - 1)][q] * f) * l; a = a * (1 - vein * 0.45) + ru[q] * vein * 0.45; return a * (1 - jn) + jc[q] * jn; };
    const o = (y * S + x) * 4; for (const [q, z] of [['r', 0], ['g', 1], ['b', 2]]) px[o + z] = Math.min(255, Math.pow(ch(q), 1 / 2.2) * 255); px[o + 3] = 255;
  }
  return dataTex(px, S, S, true);
}

// a Persian carpet: indigo field with a red medallion, floral scatter, a wide red border (d09)
export function carpet(px, field, border, medal) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * 1.5); const g = c.getContext('2d'), W = c.width, H = c.height, R = rng(17);
  const flowers = (x0, y0, x1, y1, n, cols, s) => { for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.fillStyle = cols[i % cols.length]; for (let k = 0; k < 5; k++) { const a = k * 1.257; g.beginPath(); g.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.62, 0, 7); g.fill(); } } };
  g.fillStyle = border; g.fillRect(0, 0, W, H); flowers(0, 0, W, H, 900 * px / 512, ['#c9a878', '#2b2f4e', '#8f3a30', '#6f7f86'], W * 0.005);
  g.fillStyle = '#20243a'; for (const [m, w] of [[0.02, 0.008], [0.13, 0.012]]) { g.fillRect(W * m, W * m, W * (1 - 2 * m), W * w); g.fillRect(W * m, H - W * (m + w), W * (1 - 2 * m), W * w); g.fillRect(W * m, W * m, W * w, H - 2 * W * m); g.fillRect(W * (1 - m - w), W * m, W * w, H - 2 * W * m); }
  const b = W * 0.15; g.fillStyle = field; g.fillRect(b, b, W - 2 * b, H - 2 * b); g.save(); g.beginPath(); g.rect(b, b, W - 2 * b, H - 2 * b); g.clip();
  flowers(b, b, W - b, H - b, 700 * px / 512, ['#b98f6a', '#9c4038', '#77878f', '#cbb79a'], W * 0.006);
  const oval = (rx, ry, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, k = 1 + 0.07 * Math.cos(a * 16); g.lineTo(W / 2 + Math.cos(a) * rx * k, H / 2 + Math.sin(a) * ry * k); } g.fill(); };
  if (medal) { oval(W * 0.17, H * 0.17, medal); oval(W * 0.1, H * 0.1, '#c9a878'); oval(W * 0.05, H * 0.05, field); g.fillStyle = medal; for (const [x, y] of [[b, b], [W - b, b], [b, H - b], [W - b, H - b]]) { g.beginPath(); g.arc(x, y, W * 0.16, 0, 7); g.fill(); } }
  g.restore();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = RepeatWrapping; return t;
}

// the interior materials for a scene context; `S` is the shrine library's shared object
export function interior(S, phone) {
  const M = {}, q = phone ? 0.5 : 1;
  const lazy = (name, make) => Object.defineProperty(M, name, { get() { const v = make(); Object.defineProperty(M, name, { value: v }); return v; }, configurable: true, enumerable: true });
  // lit by the room's lamps: the map again as light, whatever the hour outside
  const lit = (map, glow, o = {}) => { const m = new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color(o.tint ?? '#ffeccf'), emissiveIntensity: glow, roughness: o.rough ?? 0.25, metalness: o.metal ?? 0, envMap: S.env.room, envMapIntensity: (o.env ?? 0.8) * 0.45, side: o.side ?? 0 }); return m; };
  const tile = (seed, f, w = 2, h = 2, px = 512) => { const P = tilePainter({ W: px * q, H: px * q * h / w, w, h, seed }); f(P); return P.texture(true); };
  lazy('onyx', () => { const t = stone(512 * q, 4, 611, ['#41562a', '#5f7538', '#83955a', '#a5ae78'], '#8a5a30', '#4d5a34'); t.repeat.set(1 / 2.4, 1 / 2.4); return lit(t, 0.55, { rough: 0.12, env: 1.1 }); });
  lazy('white', () => { const t = stone(512 * q, 4, 612, ['#cfcac0', '#e6e2d8', '#f2efe8'], '#a99a84', '#b9b4a8'); t.repeat.set(1 / 3.6, 1 / 3.6); return lit(t, 0.5, { rough: 0.15, env: 0.9 }); });
  lazy('band', () => lit(tile(613, (P) => { P.field(P.rect(0, 0, 2, 0.5), { ground: '#1d2c74', cols: [TILE.white, TILE.white, TILE.turqL], stem: TILE.white, scale: 0.25, weight: 2.4, grid: false }); P.fill(P.rect(0, 0, 2, 0.035), TILE.yellow); P.fill(P.rect(0, 0.465, 2, 0.5), TILE.yellow); }, 2, 0.5), 0.55));
  lazy('dome', () => lit(tile(614, (P) => P.field(P.rect(0, 0, 2, 2), { ground: '#233a86', cols: ['#d8b04a', TILE.white, TILE.turq], stem: '#c9ae62', scale: 0.4 })), 0.6, { rough: 0.35, side: 1 }));
  lazy('drum', () => lit(tile(615, (P) => { P.fill(P.rect(0, 0, 1, 3.5), '#c9a040'); P.field(P.rect(0.1, 0.1, 0.9, 3.4), { ground: '#1b2a55', cols: ['#cf9f3a', TILE.white, TILE.turq], stem: '#c4a14c', scale: 0.3 }); }, 1, 3.5, 256), 0.6, { rough: 0.35 }));
  lazy('rug', () => lit(carpet(phone ? 256 : 512, '#1d2036', '#8e2f26', '#a83a2c'), 0.3, { rough: 0.95, env: 0 }));
  lazy('wood', () => new MeshStandardMaterial({ color: new Color('#7a3a14'), roughness: 0.45, emissive: new Color('#7a3a14'), emissiveIntensity: 0.35 }));
  return M;
}

export function build(ctx) { void ctx; return new MeshStandardMaterial({ map: carpet(256, '#1d2036', '#8e2f26', '#a83a2c') }); }
