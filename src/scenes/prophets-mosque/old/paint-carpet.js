// The carpets of the old hall, woven in rows 1.3 m deep along the qibla wall (p2-muw03, p2-ott02, p2-ott03): a red field with a pale lobed medallion every 2.6 m and scattered flowers between
// two dark blue flowered borders with cream lines; and the sand and olive ones of the Rawdah (p2-raw03, p2-ott04, p2-raw05).
import { MeshStandardMaterial } from 'three';
import { haftRangUnit } from '../../../lib/shrine/haft-rang.js';
import { sheet, texture, rect, disc, poly, line } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-carpet', name: { fa: 'فرش‌های تالار کهن و روضه', en: 'Carpets of the old hall and the Rawdah' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 2.6, d: 1.3, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 2, textures: '2048x512' },
};
export function* carpetSheet() {
  const W = 1024, H = 512, g = sheet(W * 2, H);
  const C = [{ f: '#7d1420', f2: '#5e0d18', b: '#1a1b34', pale: '#c9ab8a', mid: '#a8453c', leaf: '#35425e', med: '#c2a484' }, { f: '#8d7f5a', f2: '#6f6545', b: '#4a4334', pale: '#cdbf9b', mid: '#8a5a44', leaf: '#4f5a3f', med: '#b9a77c' }];
  for (const k of [0, 1]) { const c = C[k]; g.save(); g.translate(k * W, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    const pal = (o) => ({ ground: o.g, isl: o.i, islIn: o.g, islIn2: c.mid, stem: c.leaf, rim: c.pale, petal: c.mid, petal2: c.leaf, heart: c.pale, leaf: c.leaf, leaf2: c.pale, line: c.f2 });
    const u = haftRangUnit(256, 0.62, { seed: 40 + k, pal: pal({ g: c.f, i: k ? c.leaf : c.leaf }) }); for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) g.drawImage(u, x * 256, y * 256, 256, 256); yield;
    // the medallion and its two pendants; half medallions at the joins
    for (const x of [W / 2]) for (const [s, col] of [[1, c.b], [0.93, c.pale], [0.84, k ? c.leaf : c.f2], [0.62, c.med], [0.42, c.mid], [0.2, c.pale]]) { const P = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 6.2832, m = 1 + 0.10 * Math.cos(a * 8) + 0.08 * Math.pow(Math.abs(Math.cos(a)), 12); P.push([x + Math.cos(a) * 150 * s * m, H / 2 + Math.sin(a) * 92 * s * m]); } poly(g, P, col); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; disc(g, W / 2 + Math.cos(a) * 108, H / 2 + Math.sin(a) * 66, 9, c.pale); disc(g, W / 2 + Math.cos(a) * 108, H / 2 + Math.sin(a) * 66, 4, c.mid); }
    for (const x of [0, W]) for (const [r, col] of [[64, c.b], [54, c.pale], [44, c.mid], [22, c.pale]]) poly(g, [[x - r * 1.3, H / 2], [x, H / 2 - r], [x + r * 1.3, H / 2], [x, H / 2 + r]], col);
    // borders at the row's two edges: a narrow, a broad flowered, a narrow stripe
    const b = haftRangUnit(128, 0.24, { seed: 50 + k, pal: { ...pal({ g: c.b, i: c.pale }), petal: c.mid, stem: c.pale, leaf: c.pale, line: c.b } }); for (const s of [0, 1]) { const Y = (y, h) => (s ? H - y - h : y); rect(g, 0, Y(0, 98), W, 98, c.b); for (let i = 0; i < 16; i++) g.drawImage(b, i * 64, Y(17, 64), 64, 64); for (const [y, h, q] of [[0, 5, c.f2], [5, 5, c.pale], [12, 3, c.mid], [84, 3, c.mid], [89, 5, c.pale], [96, 5, c.f2]]) rect(g, 0, Y(y, h), W, h, q); for (let i = 0; i < 64; i++) disc(g, (i + 0.5) * 16, Y(9, 4) + 2, 2.6, c.mid); }
    // knots: a fine grain, a little fading
    g.globalAlpha = 0.10; for (let y = 0; y < H; y += 3) rect(g, 0, y, W, 1, y % 2 ? '#000' : '#fff'); g.globalAlpha = 1; g.restore(); yield; }
  void line; return texture(g, { u: true, v: true, an: 12 });
}
// alone
export function build() { const it = carpetSheet(); let r; do r = it.next(); while (!r.done); return new MeshStandardMaterial({ map: r.value }); }
