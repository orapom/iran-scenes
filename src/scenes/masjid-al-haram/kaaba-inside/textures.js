// The Kaaba's textures, made in code: the kiswa's tone-on-tone chevron weave, the granite courses with their gilt
// joints, the gold door leaf, and the interior's marbles, wood and
// green cloth (whose weave() stays plain vine). The embroidery is in belt-tex.js and sitara-tex.js, the kiswa's own
// weave with its phrases in weave-tex.js.
import { CanvasTexture, SRGBColorSpace, NoColorSpace, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';
import { dataTex, normalTex } from '../tex.js';
import { vine, vineV, rosette, ring, leaf } from './ornament.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ctex = (c, srgb = true, rep = false) => { const t = new CanvasTexture(c); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = rep ? RepeatWrapping : ClampToEdgeWrapping; t.minFilter = LinearMipmapLinearFilter; return t; };
export const GOLD = '#dab468', SILVER = '#cfccc4', BLACK = '#08080a', GOLD_D = '#8c6420';

// one repeat (0.98 m square, the width of a kiswa piece) of the weave: zig-zag double lines, and between them bands
// filled with scrollwork, all in the same black, glossier (R) where the satin face shows. G = thread noise
export const WEAVE_M = 0.98;
export function weave(S = 1024) {
  const [c, g] = canvas(S, S), H = S / 2, dy = S * 0.26;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.strokeStyle = g.fillStyle = '#fff'; g.lineJoin = 'miter';
  for (let k = -2; k < 5; k++) {
    const y = k * H, zig = (o) => { g.beginPath(); g.moveTo(-S * 0.5, y + o - dy * 1); for (let i = -1; i <= 4; i++) g.lineTo(i * S / 2, y + o + (i % 2 ? dy : -dy) * 0.5); g.stroke(); };
    g.lineWidth = S * 0.012; zig(0); zig(S * 0.03);
    // the scrollwork sheared along each limb of the zig-zag
    for (let i = -1; i < 3; i++) for (const row of [0, 1]) {
      const sg = i % 2 ? -1 : 1, x0 = i * S / 2; g.save(); g.transform(1, sg * dy / (S / 2), 0, 1, x0, y + (sg > 0 ? -dy / 2 : dy / 2) + S * 0.06 + row * S * 0.21); vine(g, S * 0.02, 0, S * 0.46, S * 0.19, { seed: 3 + row, lw: 0.09 }); g.restore();
    }
  }
  const d = g.getImageData(0, 0, S, S).data, px = new Uint8Array(S * S * 4), n = noise2(91, 128);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; px[k] = d[k]; px[k + 1] = 128 + (n(x / S * 128, y / S * 128) - 0.5) * 120 + ((x + y) % 4 < 2 ? 24 : -24); px[k + 2] = 0; px[k + 3] = 255; }
  return dataTex(px, S, S);
}

// granite courses about half a metre high in gilt joints; a sheet is GRANITE_M wide and half as high. A = joint mask
export const GRANITE_M = 4;
export function granite(S = 1024) {
  const T = S / 2, r = rng(77), nA = noise2(5, 16), nB = noise2(6, 256), px = new Uint8Array(S * T * 4), h = new Float32Array(S * T), rows = 4, rh = T / rows;
  const R = Array.from({ length: rows }, (_, j) => { const b = [0]; let x = (j % 2 ? 0.1 : 0.17); while (x < 0.9) { b.push(x); x += 0.15 + r() * 0.12; } b.push(1); return b.map((v) => [v, 0.75 + r() * 0.5]); });
  for (let y = 0; y < T; y++) { const j = Math.min(rows - 1, Math.floor(y / rh)), fy = Math.min(y - j * rh, (j + 1) * rh - y);
    for (let x = 0; x < S; x++) {
      const u = x / S; let i = 0; while (i < R[j].length - 2 && u >= R[j][i + 1][0]) i++;
      const fx = Math.min(u - R[j][i][0], R[j][i + 1][0] - u) * S, d = Math.min(fx, fy) * GRANITE_M / S * 100, jm = Math.min(1, Math.max(0, (d - 1.5) / 0.8)), k = (y * S + x) * 4;
      const f = nB(u * 256, y / S * 256), m = fbm(nA, u * 16, y / S * 16, 4), L = (0.105 + (m - 0.5) * 0.09 + (f - 0.5) * 0.09) * R[j][i][1];
      const gold = 1 - jm; px[k] = 255 * (L * jm * 1.02 + gold * 0.60); px[k + 1] = 255 * (L * jm + gold * 0.44); px[k + 2] = 255 * (L * jm * 0.96 + gold * 0.20); px[k + 3] = 255 * jm;
      h[y * S + x] = -jm * 0.25 + (f - 0.5) * 0.5 * jm + (m - 0.5) * 1.2 * jm + Math.min(1, d / 6) * 0.4;
    } }
  return { map: dataTex(px, S, T, true), normalMap: dataTex(normalTex(h, S, 1.6, T), S, T) };
}

// one gold leaf of the door (0.85 x 3.18 m) as height and colour; mirrored for the other. Laid out from kaaba-inside-27
export function doorLeaf() {
  const W = 512, H = 1904, [c, g] = canvas(W, H), [b, q] = canvas(W, H);
  q.fillStyle = '#555'; q.fillRect(0, 0, W, H); g.fillStyle = '#d9b06a'; g.fillRect(0, 0, W, H);
  const HI = '#fff', MID = '#a5a5a5', LO = '#1e1e1e';
  const orn = (fn) => { q.fillStyle = q.strokeStyle = MID; fn(q); g.fillStyle = g.strokeStyle = 'rgba(255,226,160,0.5)'; fn(g); };
  const rope = (fn, lw = 9) => { q.strokeStyle = HI; q.lineWidth = lw; fn(q); q.stroke(); g.strokeStyle = '#8b7a55'; g.lineWidth = lw; fn(g); g.stroke(); g.strokeStyle = 'rgba(235,225,200,0.6)'; g.lineWidth = lw * 0.3; fn(g); g.stroke(); };
  const sink = (x, y, w, h) => { q.fillStyle = LO; q.fillRect(x - 5, y - 5, w + 10, h + 10); q.fillStyle = '#555'; q.fillRect(x, y, w, h); g.fillStyle = 'rgba(80,52,18,0.55)'; g.fillRect(x - 5, y - 5, w + 10, 6); g.fillRect(x - 5, y - 5, 6, h + 10); };
  // the vine border all round, wider at the hinge side; the plain moulded meeting stile at the right
  orn((k) => { vineV(k, 6, 0, 78, H, { seed: 71, lw: 0.13 }); vineV(k, W - 70, 0, 40, H, { seed: 72, lw: 0.13 }); vine(k, 84, 6, W - 154, 66, { seed: 73, lw: 0.13 }); vine(k, 84, 1006, W - 154, 74, { seed: 74, lw: 0.13 }); vine(k, 84, H - 74, W - 154, 66, { seed: 75, lw: 0.13 }); });
  q.fillStyle = HI; q.fillRect(W - 26, 0, 22, H); for (const x of [88, W - 76]) { q.fillRect(x, 78, 6, 924); q.fillRect(x, 1086, 6, H - 1166); } for (const y of [78, 996, 1086, H - 86]) q.fillRect(88, y, W - 158, 6);
  const x0 = 98, w0 = W - 182;
  sink(x0, 90, w0, 900); sink(x0, 1098, w0, H - 1192);
  // the arched head: a small roundel and four fields widening downwards under a half arch
  orn((k) => vine(k, x0, 92, w0, 90, { seed: 76, rows: 2 }));
  rope((k) => { k.beginPath(); k.moveTo(x0 + 4, 470); k.bezierCurveTo(x0 + 6, 300, x0 + 120, 110, x0 + w0 - 4, 104); });
  rope((k) => { k.beginPath(); k.ellipse(x0 + w0 - 74, 150, 52, 32, 0, 0, 7); }, 7);
  [[190, 0.36], [262, 0.2], [334, 0.09], [406, 0.02]].forEach(([y, s], i) => { const fx = x0 + w0 * s; orn((k) => vine(k, fx + 22, y + 6, w0 * (1 - s) - 30, 46, { seed: 80 + i, lw: 0.12 })); rope((k) => { k.beginPath(); k.roundRect(fx + 4, y, w0 * (1 - s) + 30, 58, 29); }, 7); });
  // the upper square with its rayed roundel, and the field under it
  const round = (cy, r) => { orn((k) => vine(k, x0, cy - r - 50, w0, r * 2 + 100, { seed: cy, rows: 4 })); q.fillStyle = '#777'; q.beginPath(); q.arc(x0 + w0 / 2, cy, r, 0, 7); q.fill(); g.fillStyle = '#dcb46c'; g.beginPath(); g.arc(x0 + w0 / 2, cy, r, 0, 7); g.fill();
    orn((k) => { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; leaf(k, x0 + w0 / 2 + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, a, r * 0.44, 4); } rosette(k, x0 + w0 / 2, cy, r * 0.4, 8); }); rope((k) => { k.beginPath(); k.arc(x0 + w0 / 2, cy, r, 0, 7); }, 8); rope((k) => { k.beginPath(); k.arc(x0 + w0 / 2, cy, r * 0.46, 0, 7); }, 6); };
  round(662, 122); for (const y of [482, 842]) rope((k) => { k.beginPath(); k.moveTo(x0, y); k.lineTo(x0 + w0, y); }, 7);
  orn((k) => vine(k, x0 + 30, 872, w0 - 60, 84, { seed: 91, lw: 0.11 })); rope((k) => { k.beginPath(); k.roundRect(x0 + 8, 862, w0 - 16, 104, 52); }, 8);
  round(1290, 146); for (const y of [1500, 1800]) rope((k) => { k.beginPath(); k.moveTo(x0, y); k.lineTo(x0 + w0, y); }, 7);
  orn((k) => { vine(k, x0 + 50, 1520, w0 - 100, 50, { seed: 92, lw: 0.11 }); vine(k, x0 + 40, 1610, w0 - 80, 110, { seed: 93, rows: 2, lw: 0.1 }); vine(k, x0, 1742, w0, 48, { seed: 94, lw: 0.11 }); });
  rope((k) => { k.beginPath(); k.roundRect(x0 + 40, 1512, w0 - 40, 66, 33); }, 7); rope((k) => { k.beginPath(); k.roundRect(x0 + 6, 1592, w0 - 12, 138, 66); }, 8);
  // fine chasing over the plain gold
  const r = rng(5); for (let i = 0; i < 9000; i++) { const x = r() * W, y = r() * H, v = 70 + r() * 60 | 0; q.fillStyle = `rgba(${v},${v},${v},0.35)`; q.fillRect(x, y, 2, 2); }
  // the hollows are darker than the ridges: the height laid over the colour
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.6; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  return { map: ctex(c), bump: ctex(b, false) };
}

// the reveals round the door: gold sheet with five roundels a side and three over it: one square roundel tile
export function revealTile() {
  const S = 256, [c, g] = canvas(S, S), [b, q] = canvas(S, S); g.fillStyle = '#d6ab64'; g.fillRect(0, 0, S, S); q.fillStyle = '#555'; q.fillRect(0, 0, S, S);
  for (const k of [q, g]) { k.fillStyle = k.strokeStyle = k === q ? '#bbb' : '#ecc468'; rosette(k, S / 2, S / 2, S * 0.27, 8); k.strokeStyle = k === q ? '#fff' : '#8b7a55'; ring(k, S / 2, S / 2, S * 0.31, 8); }
  const r = rng(8); for (let i = 0; i < 4000; i++) { q.fillStyle = `rgba(${r() * 200 | 0},${r() * 200 | 0},80,0.15)`; q.fillRect(r() * S, r() * S, 2, 2); }
  return { map: ctex(c, true, true), bump: ctex(b, false, true) };
}

// a chased gold band round a column: a running vine between two plain fillets
export function bandTile() {
  const W = 512, H = 128, [c, g] = canvas(W, H), [b, q] = canvas(W, H); g.fillStyle = '#d6ab64'; g.fillRect(0, 0, W, H); q.fillStyle = '#4a4a4a'; q.fillRect(0, 0, W, H);
  for (const k of [q, g]) { k.fillStyle = k.strokeStyle = k === q ? '#e0e0e0' : '#f0d494'; vine(k, 0, 18, W, H - 36, { seed: 15, lw: 0.1 }); k.fillRect(0, 6, W, 5); k.fillRect(0, H - 11, W, 5); }
  return { map: ctex(c, true, true), bump: ctex(b, false, true) };
}

// veined marble slabs, `metres` a sheet, cols x rows slabs; joints thin. ground and vein: [r, g, b] 0..1; A = roughness
export function marbleSheet({ S = 512, seed = 3, ground, vein, cols, rows, veins = 1, joint = 0.8, bond = true }) {
  const r = rng(seed), nA = noise2(seed, 8), nB = noise2(seed + 1, 32), nC = noise2(seed + 2, 128), px = new Uint8Array(S * S * 4);
  const t = Array.from({ length: rows * cols }, () => [r() * 9, r() * 9, 0.95 + r() * 0.06, r() * 3]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = y / S * rows, j = Math.floor(v), u = x / S * cols + (bond && j % 2 ? 0.5 : 0), i = Math.floor(u), q = t[j * cols + (i % cols)];
    const a = x / S, b = y / S, w = fbm(nA, a * 8 + q[0], b * 8 + q[1], 4), s = Math.sin((a * Math.cos(q[3]) + b * Math.sin(q[3])) * 11 + w * 11 + q[0]);
    const k1 = Math.pow(1 - Math.abs(s), 18) * veins, k2 = Math.max(0, fbm(nB, a * 32 + q[1], b * 32, 3) - 0.5) * 0.7 * veins, brk = Math.min(1, Math.max(0, (fbm(nB, a * 5 + q[1], b * 5 + q[0], 2) - 0.42) * 5)), m = Math.min(1, k1 * (0.12 + brk * 0.75) + k2);
    const jd = Math.min(u - i, 1 - u + i) / cols * S, je = Math.min(v - j, 1 - v + j) / rows * S, jm = Math.min(1, Math.min(jd, je) / 1.3), L = q[2] * (0.985 + (nC(a * 128, b * 128) - 0.5) * 0.05) * (joint + (1 - joint) * jm), k = (y * S + x) * 4;
    for (let c = 0; c < 3; c++) px[k + c] = Math.min(255, 255 * L * (ground[c] * (1 - m) + vein[c] * m)); px[k + 3] = 255 * (0.35 + (1 - jm) * 0.4);
  }
  return dataTex(px, S, S, true);
}
export function wood(S = 256) {
  const n = noise2(17, 8), f = noise2(18, 64), px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, g = fbm(n, u * 8, v * 1, 3), s = 0.5 + 0.5 * Math.sin(u * 95 + g * 26), p = f(u * 64, v * 4), L = 0.8 + s * 0.08 + p * 0.14, k = (y * S + x) * 4; px[k] = 255 * Math.min(1, L); px[k + 1] = 255 * Math.min(1, L * 0.96); px[k + 2] = 255 * Math.min(1, L * 0.92); px[k + 3] = 255; }
  return dataTex(px, S, S, true);
}
