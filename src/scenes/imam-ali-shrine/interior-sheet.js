// The materials of the shrine's inside, from the close photos d08-d13, e01, e02, e08: green onyx slabs on the floor
// and dado, the blue mosaic tile of the drum and the inner dome, the cobalt bands with white scrolls (plain ones; those
// with confirmed verses are verse-bands.js), the white veined marble of the riwaqs,
// and the Persian carpets. Rooms are lit by their own lamps day and night, so these materials carry that light.
import { MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { islimi, arab, band as bandOf, shamsaPts } from '../../lib/shrine/ornament.js';
import { marblePaving } from '../../lib/shrine/marble.js';
import { dataTex } from '../../lib/shrine/textures.js';
import { script } from '../../lib/shrine/naskh.js';

export const meta = {
  id: 'imam-ali-shrine/interior-materials', name: { fa: 'مصالح درون حرم', en: 'Materials of the interior' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos d08-d13, e01, e02, e08 (SOURCES.md)'],
};

// polished stone in slabs (d08, e08, a08): a tiling sheet of n x n slabs, each cut from another part of the block: soft
// clouds from `cols` (dark to light) and thin branching veins in `rust`; o.flow: how far the clouds are drawn out into
// bands, as in onyx; o.vein: how strong the veins are
export function stone(S, n, seed, cols, rust, joint, o = {}) {
  const r = rng(seed), A = noise2(seed + 1, 64), B = noise2(seed + 2, 64), px = new Uint8Array(S * S * 4), c = cols.map((h) => new Color(h)), ru = new Color(rust), jc = new Color(joint), flow = o.flow ?? 1.6, fq = o.freq ?? 1, vk = o.vein ?? 0.6;
  const T = Array.from({ length: n * n }, () => { const a = r() * Math.PI; return [r() * 60, r() * 60, 0.88 + r() * 0.2, Math.cos(a), Math.sin(a)]; }), cell = S / n;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = Math.floor(x / cell), j = Math.floor(y / cell), [ox, oy, l, ca, sa] = T[j * n + i], fx = x / cell * fq, fy = y / cell * fq, u = (fx * ca + fy * sa) * 1.5 * flow + ox, v = (fy * ca - fx * sa) * 1.5 / flow + oy;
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
  const lit = (map, glow, o = {}) => { const m = new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color(o.tint ?? '#fff3e0'), emissiveIntensity: glow, roughness: o.rough ?? 0.25, metalness: o.metal ?? 0, envMap: S.env.room, envMapIntensity: (o.env ?? 0.8) * 0.45, side: o.side ?? 0 });
    // the lamps hang high: [y0, y1, light at y0, light at y1], dimmer toward the floor, and darkest in the angle at its foot
    if (o.grad) { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.0)).y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWy;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat gr = mix(${o.grad[2].toFixed(2)}, ${o.grad[3].toFixed(2)}, smoothstep(${o.grad[0].toFixed(2)}, ${o.grad[1].toFixed(2)}, abs(vWy))) * (0.6 + 0.4 * smoothstep(0.0, 0.35, abs(vWy))); totalEmissiveRadiance *= gr;`); }; m.customProgramCacheKey = () => 'lit-' + o.grad.join(); }
    return m; };
  const tile = (seed, f, w = 2, h = 2, px = 512) => { const P = tilePainter({ W: px * q, H: px * q * h / w, w, h, seed }); f(P); return P.texture(true); };
  lazy('onyx', () => { const t = stone(512 * q, 4, 611, ['#4c5538', '#646e48', '#828a60', '#a9ac88'], '#8a5c34', '#464c38', { flow: 1.5, vein: 1, freq: 1.8 }); t.repeat.set(1 / 2.4, 1 / 2.4); return lit(t, 0.4, { rough: 0.1, env: 1.3 }); });
  // the dado (d08, d09, d11): upright slabs of dark and lighter green onyx, rust-veined, within raised mouldings of `onyxL`
  lazy('onyxD', () => { const t = stone(512 * q, 3, 619, ['#35362c', '#42433a', '#505045', '#656355'], '#86694a', '#22231c', { flow: 1.5, vein: 0.5, freq: 2.1 }); t.repeat.set(0.42, 0.42); return lit(t, 0.5, { rough: 0.1, env: 1.3, grad: [0, 2.4, 0.6, 1.05] }); });
  lazy('onyxL', () => { const t = stone(256 * q, 2, 623, ['#46473d', '#56564a', '#6a695c'], '#86694a', '#35362c', { flow: 1.5, vein: 0.45, freq: 2 }); t.repeat.set(0.6, 0.6); return lit(t, 0.45, { rough: 0.12, env: 1.3, grad: [0, 2.4, 0.55, 1.05] }); });
  lazy('white', () => { const t = stone(512 * q, 4, 612, ['#c4bcae', '#dad4c9', '#ebe7df'], '#a06f38', '#b3a893', { vein: 0.75, flow: 1.8 }); t.repeat.set(1 / 4.4, 1 / 4.4); return lit(t, 0.27, { rough: 0.12, env: 1.4, grad: [0, 2.3, 0.4, 1.1] }); });
  // the clustered shafts of the riwaqs: honey onyx, strong rust veins (d02)
  lazy('shaft', () => { const t = stone(512 * q, 2, 624, ['#a08c70', '#c8b89c', '#e4dccb'], '#8a4c18', '#bfae90', { vein: 1, flow: 1.9, freq: 1.3 }); t.repeat.set(1, 1.6); return lit(t, 0.24, { rough: 0.1, env: 1.5, grad: [0, 3.2, 0.45, 1.15] }); });
  // the cobalt bands carry verses in reality; until each is confirmed word for word they carry close-set pale scrolls without letters,
  // as dense and as bright as the writing reads from across the room (d08, d11), between fine white and turquoise borders
  const plainBand = (P, w, h) => { arab(P, P.rect(0, 0, w, h), { ground: '#1d2c78', line: '#c9cbdc', line2: '#5468b4', cols: ['#d9d6cc', '#8f9fd2', '#d9d6cc'], heart: '#1d2c78', rep: h * 0.62, weight: 0.95, grid: false }); for (const y of [0, h - 0.045]) { P.fill(P.rect(0, y, w, y + 0.045), '#2f8f9e'); P.fill(P.rect(0, y ? y - 0.012 : 0.045, w, y ? y : 0.057), '#e6e0cc'); } };
  lazy('band', () => lit(tile(613, (P) => plainBand(P, 2, 0.5), 2, 0.5, 1024), 0.55));
  // the ring under the drum: the same cobalt with a chain of small yellow cartouches along each edge (d11)
  lazy('ring', () => lit(tile(625, (P) => { plainBand(P, 2, 0.8); for (const y of [0.1, 0.7]) for (let i = 0; i < 4; i++) { const x = 0.25 + i * 0.5, A = Array.from({ length: 28 }, (_, k) => { const a = k / 28 * 6.2832; return [x + Math.sign(Math.cos(a)) * 0.1 + Math.cos(a) * 0.06, y + Math.sin(a) * 0.05]; }); P.fill(P.rect(0, 0, 2, 0.8), '#d8a93a', A); P.outline(A, '#f0e4b8', 0.01); } }, 2, 0.8, 1024), 0.55));
  // the inner dome (d11, d13): close cobalt arabesque of thin gold and white stems, with fields of turquoise that end in points, one over
  // the joint of two below
  // one eighth of the way round and the full height: fields of turquoise low down, between them smaller ones, a pale star at the crown
  lazy('dome', () => lit(tile(614, (P) => { const F = P.rect(0, 0, 5.1, 9); arab(P, F, { ground: '#22397e', line: '#c8b27a', line2: '#4a78b0', cols: ['#e8dfc4', '#d8b04a', TILE.turqL], rep: 0.42, weight: 0.6, grid: false });
    const field = (x, y, rx, ry, n) => { const A = shamsaPts(x, y, rx, ry, n, 0.08); arab(P, F, { ground: '#2a7f98', line: '#cfdcd4', line2: '#1f6384', cols: ['#e8dfc4', '#22397e', '#d8b04a'], rep: 0.36, weight: 0.6, pts: A, grid: false }); P.outline(A, '#b9b48c', 0.018); };
    for (const x of [0, 5.1]) field(x, 1.9, 1.15, 1.35, 6); field(2.55, 1.0, 0.75, 0.7, 6); field(2.55, 3.9, 1.0, 1.15, 6); for (const x of [0, 5.1]) field(x, 5.6, 1.1, 0.8, 4); P.fill(P.rect(0, 8.1, 5.1, 9), '#c9d2d6'); }, 5.1, 9, 768), 0.6, { rough: 0.35, side: 1 }));
  lazy('drum', () => lit(tile(615, (P) => { P.fill(P.rect(0, 0, 1, 3.5), '#2f8f9e'); P.fill(P.rect(0.05, 0.06, 0.95, 3.44), '#d8b45a'); arab(P, P.rect(0.09, 0.11, 0.91, 3.39), { ground: '#22345f', line: '#d2ab4c', cols: ['#d8a83c', '#e8dfc4', TILE.turq], rep: 0.46, grid: false }); }, 1, 3.5, 384), 0.6, { rough: 0.35 }));
  // the cartouche in the lunettes: cobalt with a gold edge and gold scrolls (d11); the medallion on the corner walls: rings of
  // small cobalt tiles turned about a star, set in the glass (d08)
  lazy('cartouche', () => lit(tile(626, (P) => arab(P, P.rect(0, 0, 2, 2), { ground: '#2136a8', line: '#c9ab5a', cols: ['#d8c48a', '#3f5cc4', '#c9ab5a'], rep: 0.5, weight: 0.7, grid: false })), 0.6));
  lazy('medallion', () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256);
    // d08: rhombs of blue-inlaid mirror packed in rings about a star, tip to tip, each in a silver frame with a square fret in it
    const rh = (r, a, l, w) => { g.save(); g.rotate(a); g.translate(r, 0); for (const [k, col] of [[1.24, '#8f97a6'], [1.16, '#c9ced6'], [1, '#e6e8ea'], [0.86, '#4b69a0'], [0.62, '#b9c4d8'], [0.5, '#3f5c98'], [0.24, '#c9d2e0']]) { g.fillStyle = col; g.beginPath(); g.moveTo(-l * k, 0); g.lineTo(0, -w * k); g.lineTo(l * k, 0); g.lineTo(0, w * k); g.fill(); } g.restore(); };
    for (const [n, r, l, w, o] of [[8, 58, 48, 23, 0], [8, 106, 47, 40, 0.5], [16, 156, 44, 30, 0.25], [16, 205, 47, 39, 0.75]]) for (let i = 0; i < n; i++) rh(r, (i + o) / n * 6.2832, l, w);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = lit(t, 0.4, { metal: 0.35, env: 2 }); m.alphaTest = 0.5; return m; });
  lazy('sprayD', () => new MeshStandardMaterial({ color: '#4a5575', roughness: 0.4, emissive: '#4a5575', emissiveIntensity: 0.3 }));
  // the imposts over the riwaqs' capitals (d02): cobalt with white and gold scrolls between turquoise borders; each face bears a Divine
  // Name in reality, of which only two are known, so none is written
  lazy('frieze', () => lit(tile(627, (P) => { arab(P, P.rect(0, 0, 0.92, 0.4), { ground: '#1f2c9c', line: '#e8e6dc', line2: '#d79a3a', cols: ['#e8e6dc', '#e0a040', '#3f6fc0'], heart: '#1f2c9c', rep: 0.3, weight: 0.7, grid: false }); for (const y of [0, 0.35]) arab(P, P.rect(0, y, 0.92, y + 0.05), { ground: '#2f9ab0', line: '#e8e6dc', cols: ['#d79a3a', '#e8e6dc', '#1f2c9c'], rep: 0.075, grid: false }); }, 0.92, 0.4, 512), 0.5));
  // two of the imposts' Names, on neighbouring faces of one pier, as d02 shows them: «السلام» and «العزيز», white in a lobed cartouche
  lazy('names', () => lit(tile(629, (P) => { arab(P, P.rect(0, 0, 1.84, 0.4), { ground: '#1f2c9c', line: '#e8e6dc', line2: '#d79a3a', cols: ['#e8e6dc', '#e0a040', '#3f6fc0'], heart: '#1f2c9c', rep: 0.3, weight: 0.55, grid: false }); ['السلام', 'العزيز'].forEach((t, i) => { const c = 0.46 + i * 0.92, A = Array.from({ length: 60 }, (_, k) => { const a = k / 60 * 6.2832, q = 1 + 0.07 * Math.cos(a * 8); return [c + Math.cos(a) * 0.27 * q, 0.2 + Math.sin(a) * 0.145 * q]; }); P.fill(P.rect(0, 0, 1.84, 0.4), '#1b2790', A); P.outline(A, '#e0a040', 0.008); script(P.g, t, P.X(c - 0.21), P.Y(0.31), P.X(0.42), P.Y(0) - P.Y(0.22), { fill: '#f4f3ee', stretch: 1.5 }); }); for (const y of [0, 0.35]) arab(P, P.rect(0, y, 1.84, y + 0.05), { ground: '#2f9ab0', line: '#e8e6dc', cols: ['#d79a3a', '#e8e6dc', '#1f2c9c'], rep: 0.075, grid: false }); }, 1.84, 0.4, 1024), 0.5));
  // the long cartouches let into the marble (e08): navy with pale scrolls (their greetings are not drawn) in a teal border
  lazy('plaque', () => lit(tile(628, (P) => { P.fill(P.rect(0, 0, 2.4, 0.5), '#1f6f72'); arab(P, P.rect(0, 0, 2.4, 0.5), { ground: '#1f6f72', line: '#cfe0d2', cols: ['#d79a3a', '#cfe0d2', '#1c2650'], rep: 0.12, grid: false }); const A = [[0.12, 0.25], [0.2, 0.36], [0.34, 0.42], [2.06, 0.42], [2.2, 0.36], [2.28, 0.25], [2.2, 0.14], [2.06, 0.08], [0.34, 0.08], [0.2, 0.14]]; arab(P, P.rect(0, 0, 2.4, 0.5), { ground: '#1c2650', line: '#d9d8d0', line2: '#4a5a94', cols: ['#d9d8d0', '#6f80b8', '#d9d8d0'], rep: 0.24, weight: 0.9, pts: A, grid: false }); P.outline(A, '#e8e2d0', 0.02); }, 2.4, 0.5, 768), 0.5));
  // the riwaqs' floor (d05): white slabs parted by black inlay lines into squares of 3.6 m, highly polished
  lazy('floor', () => { const t = marblePaving(S, { size: phone ? 512 : 768, panel: 3.6, slab: [0.9, 0.9], strip: 0.16, base: [0.93, 0.91, 0.87], dark: [0.1, 0.1, 0.11], seed: 618 }).map.clone(); t.repeat.set(1 / 3.6, 1 / 3.6); t.needsUpdate = true; return lit(t, 0.2, { rough: 0.05, env: 2.0 }); });
  // dark red marble of the gates' dado (c10, c15); dark timber doors with carved panels (d09, d11)
  lazy('red', () => { const t = stone(512 * q, 3, 616, ['#4a1f1c', '#5e2a25', '#703630'], '#b08a78', '#3a1a18', { vein: 0.35 }); t.repeat.set(1 / 3, 1 / 3); return lit(t, 0.35, { rough: 0.2 }); });
  lazy('door', () => lit(tile(617, (P) => { P.fill(P.rect(0, 0, 1.2, 3), '#7a3c18'); for (const [a, b] of [[0.12, 0.95], [1.07, 1.9], [2.02, 2.88]]) for (const [l, r] of [[0.1, 0.57], [0.63, 1.1]]) { P.fill(P.rect(l, a, r, b), '#4a220c'); P.fill(P.rect(l + 0.02, a + 0.02, r - 0.02, b - 0.035), '#a4602c'); arab(P, P.rect(l + 0.05, a + 0.05, r - 0.05, b - 0.05), { ground: '#8a4a1e', line: '#c08044', cols: ['#d29a5a', '#a4602c', '#c08044'], heart: '#4a220c', rep: 0.37, grid: false }); } P.fill(P.rect(0, 0, 0.012, 3), '#2a1206'); P.fill(P.rect(1.188, 0, 1.2, 3), '#2a1206'); }, 1.2, 3), 0.36, { rough: 0.35, env: 0.6 }));
  // the tomb chamber's carpets as in d11: a grey-blue field of fine scrolls, dark brown borders
  lazy('rugBlue', () => lit(carpet(phone ? 512 : 1024, '#6f868c', '#33282a', '#76625a'), 0.3, { rough: 0.95, env: 0 }));
  lazy('rug', () => lit(carpet(phone ? 512 : 1024, '#1d2036', '#8e2f26', '#a83a2c'), 0.3, { rough: 0.95, env: 0 }));
  // rooms known from the plan only: bare lime plaster under their own lamps, mottled by the trowel, darker toward the floor and in the
  // corners; it takes little of the sun, which reaches these rooms only through their doors
  const lamplit = (t, tint, glow, o = {}) => { const m = lit(t, glow, { rough: 0.9, env: 0, side: 2, ...o }); m.color.set(tint).multiplyScalar(0.35); return m; };
  lazy('plaster', () => { const t = stone(256, 1, 631, ['#c9bfae', '#d9d1c2', '#e6e0d4'], '#b9ad98', '#d9d1c2', { flow: 1, vein: 0.1 }); t.repeat.set(1 / 5, 1 / 5); return lamplit(t, '#ffffff', 0.42, { grad: [0.3, 3.6, 0.55, 1.05] }); });
  lazy('ceiling', () => { const t = stone(256, 1, 632, ['#c4baa8', '#d5ccbd', '#e0d9cc'], '#b9ad98', '#d5ccbd', { flow: 1, vein: 0.1 }); t.repeat.set(1 / 5, 1 / 5); const m = lamplit(t, '#ffffff', 0.4); m.flatShading = true;
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance *= 0.62 + 0.5 * abs(wn.y) + 0.16 * wn.x + 0.1 * wn.z; }'); }; m.customProgramCacheKey = () => 'ali-ceiling'; return m; });   // facet by facet, so the folded vaults read
  // buff brick in courses, as the walls beside the timber window wall of photo d01
  lazy('brickIn', () => {   // 24 x 5.5 cm bricks, each its own tone and grain, in pale lime joints
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), R = rng(633), rows = 32, cols = 8, h = 1024 / rows, w = 1024 / cols; g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) { const t = rng(j * 97 + (i + cols) % cols)(), x = (i + (j % 2) / 2) * w; g.fillStyle = `rgb(${178 + t * 34 | 0},${150 + t * 32 | 0},${112 + t * 30 | 0})`; g.fillRect(x + 2.5, j * h + 3, w - 5, h - 6); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(90,62,36,0.10)' : 'rgba(240,226,200,0.10)'; g.fillRect(R() * 1024, R() * 1024, 2 + R() * 6, 1 + R() * 3); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; t.repeat.set(1 / 2.05, 1 / 2.05); return lamplit(t, '#ffffff', 0.42, { grad: [0.3, 4.2, 0.55, 1.0] }); });
  lazy('wood', () => new MeshStandardMaterial({ color: new Color('#7a3a14'), roughness: 0.45, emissive: new Color('#7a3a14'), emissiveIntensity: 0.35 }));
  return M;
}

export function build(ctx) { void ctx; return new MeshStandardMaterial({ map: carpet(256, '#1d2036', '#8e2f26', '#a83a2c') }); }
