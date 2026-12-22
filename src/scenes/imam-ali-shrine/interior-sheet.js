// The materials of the shrine's inside, from the close photos d08-d13, e01, e02, e08: green onyx slabs on the floor
// and dado, the blue mosaic tile of the drum and the inner dome, the cobalt bands with white scrolls (the bands carry
// verses in reality; none is confirmed word for word, so no letters are drawn), the white veined marble of the riwaqs,
// and the Persian carpets. Rooms are lit by their own lamps day and night, so these materials carry that light.
import { MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { islimi, arab, band as bandOf } from '../../lib/shrine/ornament.js';
import { marblePaving } from '../../lib/shrine/marble.js';
import { dataTex } from '../../lib/shrine/textures.js';

export const meta = {
  id: 'imam-ali-shrine/interior-materials', name: { fa: 'مصالح درون حرم', en: 'Materials of the interior' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos d08-d13, e01, e02, e08 (SOURCES.md)'],
};

// polished stone in slabs (d08, e08, a08): a tiling sheet of n x n slabs, each cut from another part of the block: soft
// clouds from `cols` (dark to light) and thin branching veins in `rust`; o.flow: how far the clouds are drawn out into
// bands, as in onyx; o.vein: how strong the veins are
export function stone(S, n, seed, cols, rust, joint, o = {}) {
  const r = rng(seed), A = noise2(seed + 1, 64), B = noise2(seed + 2, 64), px = new Uint8Array(S * S * 4), c = cols.map((h) => new Color(h)), ru = new Color(rust), jc = new Color(joint), flow = o.flow ?? 1.6, vk = o.vein ?? 0.6;
  const T = Array.from({ length: n * n }, () => { const a = r() * Math.PI; return [r() * 60, r() * 60, 0.88 + r() * 0.2, Math.cos(a), Math.sin(a)]; }), cell = S / n;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = Math.floor(x / cell), j = Math.floor(y / cell), [ox, oy, l, ca, sa] = T[j * n + i], fx = x / cell, fy = y / cell, u = (fx * ca + fy * sa) * 1.5 * flow + ox, v = (fy * ca - fx * sa) * 1.5 / flow + oy;
    const w = fbm(A, u, v, 4), q = fbm(B, u * 0.9 + w * 1.6, v * 0.9 + w * 1.2, 5), m = Math.min(0.999, Math.max(0, (q - 0.3) * 2.4)) * (c.length - 1), k = Math.floor(m), f = m - k;
    const r1 = Math.abs(fbm(B, u * 0.8 + 20, v * 0.8 + w, 4) - 0.5), r2 = Math.abs(fbm(A, u * 1.7 + 9, v * 1.7 - w, 4) - 0.5), vein = Math.min(1, Math.max(0, 1 - r1 / 0.012) + 0.5 * Math.max(0, 1 - r2 / 0.008)) * vk * Math.min(1, Math.max(0, (w - 0.42) * 7));
    const jd = Math.min(x % cell, y % cell), jn = jd < 1.5 ? 0.6 : 0, at = (y * S + x) * 4, C0 = c[k], C1 = c[Math.min(k + 1, c.length - 1)];
    for (const [q2, z] of [['r', 0], ['g', 1], ['b', 2]]) { let a = (C0[q2] * (1 - f) + C1[q2] * f) * l; a = a * (1 - vein) + ru[q2] * vein; px[at + z] = Math.min(255, Math.pow(a * (1 - jn) + jc[q2] * jn, 1 / 2.2) * 255); } px[at + 3] = 255;
  }
  return dataTex(px, S, S, true);
}

// a Persian carpet: indigo field with a red medallion, floral scatter, a wide red border (d09)
export function carpet(px, field, border, medal) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * 1.5); const g = c.getContext('2d'), W = c.width, H = c.height;
  const unit = (o, rep) => { const t = islimi(Math.round(W * rep), o), p = g.createPattern(t, 'repeat'), k = W * rep / t.width; p.setTransform(new DOMMatrix([k, 0, 0, k, W / 2, H / 2])); return p; };
  const box = (m, col) => { g.fillStyle = col; g.fillRect(W * m, W * m, W * (1 - 2 * m), H - 2 * W * m); };
  box(0, border); box(0.012, unit({ ground: border, line: '#c9a878', cols: ['#d8c49a', '#3a4468', '#b06a50'], heart: '#2b2f4e' }, 0.1)); box(0.12, '#20243a'); box(0.128, '#c9a878'); box(0.134, unit({ ground: '#2b2f4e', line: '#c9a878', cols: ['#b06a50', '#8f9aa8', '#d8c49a'] }, 0.05)); box(0.165, '#c9a878');
  box(0.171, unit({ ground: field, line: '#a9977a', cols: ['#b4685a', '#8fa0a8', '#d2be96'], heart: '#c9a878', weight: 0.8 }, 0.17)); g.save(); const b = W * 0.171; g.beginPath(); g.rect(b, b, W - 2 * b, H - 2 * b); g.clip();
  const oval = (x, y, rx, ry, col, k = 16) => { const path = (s) => { g.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, q = s * (1 + 0.08 * Math.abs(Math.cos(a * k / 2)) + 0.16 * Math.pow(Math.abs(Math.sin(a)), 10)); g.lineTo(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } }; path(1.06); g.fillStyle = '#c9a878'; g.fill(); path(1); g.fillStyle = col; g.fill(); };
  if (medal) { const mp = unit({ ground: medal, line: '#d8c49a', cols: ['#2b2f4e', '#d8c49a', '#8fa0a8'], heart: '#2b2f4e' }, 0.12); oval(W / 2, H / 2, W * 0.19, H * 0.17, mp); oval(W / 2, H / 2, W * 0.08, H * 0.075, '#2b2f4e', 12); oval(W / 2, H / 2, W * 0.04, H * 0.035, '#d8c49a', 8); for (const [x, y] of [[b, b], [W - b, b], [b, H - b], [W - b, H - b]]) oval(x, y, W * 0.19, W * 0.19, mp); }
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
  lazy('onyx', () => { const t = stone(512 * q, 4, 611, ['#8b9c4c', '#a9b266', '#c4c988', '#dcdcae'], '#94602c', '#76824c', { flow: 1.25, vein: 0.7 }); t.repeat.set(1 / 2.4, 1 / 2.4); return lit(t, 0.55, { rough: 0.12, env: 1.1 }); });
  // the dado's darker onyx, cut in lozenges between frames (d08, d09)
  lazy('onyxD', () => { const t = stone(512 * q, 3, 619, ['#3c5228', '#577038', '#79904c', '#a0ad6c'], '#8a5a30', '#c0c090', { flow: 1.3, vein: 0.6 }); t.repeat.set(0.62, 0.62); t.rotation = Math.PI / 4; return lit(t, 0.5, { rough: 0.12, env: 1.1 }); });
  lazy('white', () => { const t = stone(512 * q, 4, 612, ['#d9d2c4', '#e9e4d9', '#f3efe7'], '#a07c4e', '#bdb6a8', { vein: 0.55 }); t.repeat.set(1 / 3.6, 1 / 3.6); return lit(t, 0.5, { rough: 0.15, env: 0.9 }); });
  lazy('band', () => lit(tile(613, (P) => bandOf(P, P.rect(0, 0, 2, 0.5), { ground: '#24358c', line: '#e9e6da', line2: '#8aa0dc', cols: ['#f1eee2', '#d9b45e', '#f1eee2'], rep: 0.25, weight: 1.4, guard: 0.05, gcol: '#3f9fae', gdot: '#e9e6da', grid: false }), 2, 0.5, 1024), 0.55));
  lazy('dome', () => lit(tile(614, (P) => arab(P, P.rect(0, 0, 2, 2), { ground: '#2a4690', line: '#c9ae62', line2: '#3f8fae', cols: ['#d8b04a', TILE.white, TILE.turqL], rep: 1.0, grid: false })), 0.6, { rough: 0.35, side: 1 }));
  lazy('drum', () => lit(tile(615, (P) => { P.fill(P.rect(0, 0, 1, 3.5), '#c9a040'); arab(P, P.rect(0.05, 0.08, 0.95, 3.42), { ground: '#22345f', line: '#d2ab4c', cols: ['#d8a83c', TILE.white, TILE.turq], rep: 0.6, grid: false }); }, 1, 3.5, 256), 0.6, { rough: 0.35 }));
  // the riwaqs' floor (d05): white slabs parted by black inlay lines into squares of 3.6 m, highly polished
  lazy('floor', () => { const t = marblePaving(S, { size: phone ? 512 : 768, panel: 3.6, slab: [0.9, 0.9], strip: 0.16, base: [0.93, 0.91, 0.87], dark: [0.1, 0.1, 0.11], seed: 618 }).map.clone(); t.repeat.set(1 / 3.6, 1 / 3.6); t.needsUpdate = true; return lit(t, 0.42, { rough: 0.06, env: 1.3 }); });
  // dark red marble of the gates' dado (c10, c15); dark timber doors with carved panels (d09, d11)
  lazy('red', () => { const t = stone(512 * q, 3, 616, ['#4a1f1c', '#5e2a25', '#703630'], '#b08a78', '#3a1a18', { vein: 0.35 }); t.repeat.set(1 / 3, 1 / 3); return lit(t, 0.35, { rough: 0.2 }); });
  lazy('door', () => lit(tile(617, (P) => { P.fill(P.rect(0, 0, 1.2, 3), '#7a3c16'); for (const [a, b] of [[0.12, 0.95], [1.07, 1.9], [2.02, 2.88]]) { P.fill(P.rect(0.12, a, 1.08, b), '#5a2a0e'); arab(P, P.rect(0.16, a + 0.04, 1.04, b - 0.04), { ground: '#8a4a1e', line: '#b9773a', cols: ['#c98a4a', '#a4602c', '#b9773a'], heart: '#5a2a0e', rep: 0.44, grid: false }); } }, 1.2, 3), 0.35, { rough: 0.4, env: 0.4 }));
  lazy('rug', () => lit(carpet(phone ? 512 : 1024, '#1d2036', '#8e2f26', '#a83a2c'), 0.3, { rough: 0.95, env: 0 }));
  lazy('wood', () => new MeshStandardMaterial({ color: new Color('#7a3a14'), roughness: 0.45, emissive: new Color('#7a3a14'), emissiveIntensity: 0.35 }));
  return M;
}

export function build(ctx) { void ctx; return new MeshStandardMaterial({ map: carpet(256, '#1d2036', '#8e2f26', '#a83a2c') }); }
